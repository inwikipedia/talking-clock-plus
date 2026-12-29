'use strict';

importScripts(
  '../shared/constants.js',
  '../shared/time.js',
  '../shared/state.js',
  '../shared/i18n.js'
);

const Constants = self.TickTalk.Constants;
const Time = self.TickTalk.Time;
const State = self.TickTalk.State;
const I18n = self.TickTalk.I18n;

const TICK_ALARM = 'ticktalk-tick';
const NEXT_ALARM = 'ticktalk-next';
const RECOVER_ALARM = 'ticktalk-recover';

let operationQueue = Promise.resolve();

function enqueue(task) {
  const next = operationQueue.then(task, task);
  operationQueue = next.catch(function ignoreQueueError() {});
  return next;
}

function storageSet(value) {
  return new Promise(function setPromise(resolve, reject) {
    chrome.storage.local.set(value, function onSet() {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message));
      else resolve();
    });
  });
}

function getAlarm(name) {
  return new Promise(function alarmPromise(resolve) {
    chrome.alarms.get(name, function onGet(alarm) { resolve(alarm || null); });
  });
}

function clearAlarm(name) {
  return new Promise(function clearPromise(resolve) {
    chrome.alarms.clear(name, function onClear() { resolve(); });
  });
}

function clearAllNotifications() {
  return new Promise(function clearNotifications(resolve) {
    if (!chrome.notifications || !chrome.notifications.getAll) {
      resolve();
      return;
    }
    chrome.notifications.getAll(function onAll(all) {
      const ids = Object.keys(all || {});
      if (!ids.length) {
        resolve();
        return;
      }
      let remaining = ids.length;
      ids.forEach(function removeOne(id) {
        chrome.notifications.clear(id, function onCleared() {
          remaining -= 1;
          if (remaining <= 0) resolve();
        });
      });
    });
  });
}

function clearOneNotification(id) {
  return new Promise(function clearOne(resolve) {
    if (!id || !chrome.notifications || !chrome.notifications.clear) {
      resolve();
      return;
    }
    chrome.notifications.clear(id, function onCleared() { resolve(); });
  });
}

function getNotificationPermission() {
  return new Promise(function permissionPromise(resolve) {
    if (!chrome.notifications || !chrome.notifications.getPermissionLevel) {
      resolve('denied');
      return;
    }
    chrome.notifications.getPermissionLevel(function onLevel(level) {
      resolve(level === 'granted' ? 'granted' : 'denied');
    });
  });
}

function createNotification(id, options) {
  return new Promise(function notificationPromise(resolve) {
    chrome.notifications.create(id, options, function onCreate(notificationId) {
      const error = chrome.runtime.lastError;
      if (error) resolve({ ok: false, error: error.message });
      else resolve({ ok: true, id: notificationId || id });
    });
  });
}

function offscreenSend(payload) {
  return new Promise(function sendPromise(resolve) {
    chrome.runtime.sendMessage(payload, function onResponse(response) {
      const error = chrome.runtime.lastError;
      if (error) resolve({ ok: false, error: error.message });
      else resolve(response || { ok: false, error: 'empty_offscreen_response' });
    });
  });
}

function hasOffscreenDocument() {
  return new Promise(function hasPromise(resolve) {
    if (!chrome.offscreen || !chrome.offscreen.hasDocument) {
      resolve(false);
      return;
    }
    chrome.offscreen.hasDocument(function onHas(hasDocument) {
      resolve(Boolean(hasDocument));
    });
  });
}

async function ensureOffscreenDocument() {
  if (!chrome.offscreen || typeof chrome.offscreen.createDocument !== 'function') {
    throw new Error('offscreen_unavailable');
  }
  if (await hasOffscreenDocument()) return;
  await new Promise(function createPromise(resolve, reject) {
    chrome.offscreen.createDocument({
      url: 'src/offscreen/offscreen.html',
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'Play local speech and reminder tones selected by the user.'
    }, function onCreate() {
      const error = chrome.runtime.lastError;
      if (error && !/single offscreen/i.test(error.message)) reject(new Error(error.message));
      else resolve();
    });
  });
}

function localDateStamp(timestamp) {
  return Time.dateKey(new Date(timestamp)).replace(/-/g, '');
}

function currentLocale(state) {
  return I18n.resolveLocale(state && state.settings && state.settings.language, self.navigator ? self.navigator.language : '', '');
}

function completionSet(state) {
  return new Set(Object.keys(state.completions || {}));
}

function projectNext(state, cursorMs) {
  const cursor = Number(cursorMs) || Date.now();
  const reference = new Date(cursor);
  state.schedule.nextFireAt = state.schedule.enabled ? Time.nextPeriodicFire(state.schedule, reference) : null;
  state.runtime.nextEvent = Time.findNextEvent(state, reference, completionSet(state)) || null;
  return state.runtime.nextEvent;
}

async function ensureWatchdogAlarm() {
  const existing = await getAlarm(TICK_ALARM);
  if (!existing) chrome.alarms.create(TICK_ALARM, { delayInMinutes: 1, periodInMinutes: 1 });
}

async function syncAlarms(state, nowInput) {
  const now = Number(nowInput) || Date.now();
  await ensureWatchdogAlarm();
  const nextEvent = state && state.runtime ? state.runtime.nextEvent : null;
  if (nextEvent && Number(nextEvent.at) > 0) chrome.alarms.create(NEXT_ALARM, { when: Math.max(now + 250, Number(nextEvent.at)) });
  else await clearAlarm(NEXT_ALARM);
  const activeMute = state && state.runtime ? state.runtime.activeMute : null;
  if (activeMute && Number(activeMute.until) > now) chrome.alarms.create(RECOVER_ALARM, { when: Math.max(now + 250, Number(activeMute.until)) });
  else await clearAlarm(RECOVER_ALARM);
}

async function loadNormalizedState(nowInput) {
  const loaded = await State.loadState(chrome.storage.local, Number(nowInput) || Date.now());
  return loaded.state;
}

async function saveNormalizedState(state) {
  await storageSet({ [Constants.STORAGE_KEY]: state });
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function renderEventText(state, event, descriptor, at) {
  const locale = currentLocale(state);
  const date = new Date(at);
  if (event.kind === 'schedule') {
    if (state.schedule.messageMode === 'time') {
      return I18n.translate(locale, 'invalidToneText', { time: Time.formatTimeLabel(date, { timeFormat: '24' }, locale) });
    }
    return Time.substituteTemplate(state.schedule.template, date, locale);
  }
  if (event.kind === 'snooze') {
    const template = descriptor.template || descriptor.message || I18n.translate(locale, 'defaultReminderMessage');
    return Time.substituteTemplate(template, date, locale);
  }
  if (event.kind === 'reminder') return Time.substituteTemplate(descriptor.message || I18n.translate(locale, 'defaultReminderMessage'), date, locale);
  return descriptor.text || '';
}

function describeEvent(state, event) {
  const locale = currentLocale(state);
  if (event.kind === 'schedule') {
    return {
      kind: 'schedule', title: I18n.translate(locale, 'periodicTitle'), template: state.schedule.template,
      channels: clone(state.schedule.channels), fallbackOnVoiceFailure: state.schedule.fallbackOnVoiceFailure !== false,
      allowDuringQuiet: false, respectQuiet: state.schedule.respectQuiet !== false, snoozeMinutes: 10
    };
  }
  if (event.kind === 'reminder') {
    const reminder = (state.reminders || []).find(function findReminder(item) { return item.id === event.reminderId; });
    if (!reminder) return null;
    return {
      kind: 'reminder', reminderId: reminder.id, title: reminder.title, template: reminder.message,
      channels: clone(reminder.channels), fallbackOnVoiceFailure: true, allowDuringQuiet: reminder.allowDuringQuiet === true,
      respectQuiet: true, snoozeMinutes: reminder.snoozeMinutes || 10
    };
  }
  if (event.kind === 'snooze') {
    const snooze = (state.snoozes || []).find(function findSnooze(item) { return item.id === event.snoozeId; });
    if (!snooze) return null;
    return {
      kind: 'snooze', reminderId: snooze.reminderId || null, snoozeId: snooze.id,
      title: snooze.title || I18n.translate(locale, 'reminderDefaultTitle'),
      template: snooze.template || snooze.message, message: snooze.message || '',
      channels: clone(snooze.channels), fallbackOnVoiceFailure: snooze.fallbackOnVoiceFailure !== false,
      allowDuringQuiet: snooze.allowDuringQuiet === true, respectQuiet: snooze.respectQuiet !== false,
      snoozeMinutes: snooze.snoozeMinutes || 10
    };
  }
  return {
    kind: event.kind || 'test', title: event.title || I18n.translate(locale, 'testAnnouncementTitle'),
    template: event.template || '', text: event.text || '', channels: clone(event.channels || state.schedule.channels),
    fallbackOnVoiceFailure: event.fallbackOnVoiceFailure !== false, allowDuringQuiet: event.allowDuringQuiet === true,
    respectQuiet: event.respectQuiet !== false, snoozeMinutes: event.snoozeMinutes || 10
  };
}

function quietBlock(state, descriptor, now) {
  const status = Time.getQuietStatus(state, now);
  if (!status.quiet) return null;
  const temporaryMute = Boolean(status.muteUntil && status.muteUntil > now);
  if (temporaryMute) return { reason: status.reason || 'mute', until: status.muteUntil, status };
  if (descriptor.respectQuiet && !descriptor.allowDuringQuiet) return { reason: status.reason || 'quiet_hours', until: status.quietUntil || status.until, status };
  return null;
}

function removeDueSnooze(state, event) {
  if (!event || event.kind !== 'snooze' || !event.snoozeId) return;
  state.snoozes = (state.snoozes || []).filter(function keep(item) { return item.id !== event.snoozeId; });
}

function addHistory(state, entry) {
  State.pushHistory(state, Object.assign({ id: State.createId('hist'), recordedAt: Date.now() }, entry));
}

function logQuietSkip(state, event, descriptor, block, now, eventId) {
  const entry = {
    eventId: eventId || event.id, kind: descriptor.kind, triggerKind: descriptor.kind, title: descriptor.title,
    firedAt: Number(event.at) || now, recordedAt: now, outcome: 'skipped_quiet', reason: block.reason,
    quietUntil: block.until || null, channels: clone(descriptor.channels), attempts: 0, details: []
  };
  addHistory(state, entry);
  state.runtime.lastFireAt = Number(event.at) || now;
  state.runtime.lastOutcome = 'skipped_quiet';
  State.markCompletion(state, entry.eventId, now);
  removeDueSnooze(state, event);
  if (event.kind === 'schedule') state.schedule.nextFireAt = null;
  return entry;
}

function logMissed(state, event, descriptor, now, eventId) {
  const entry = {
    eventId: eventId || event.id, kind: descriptor.kind, triggerKind: descriptor.kind, title: descriptor.title,
    firedAt: Number(event.at) || now, recordedAt: now, outcome: 'missed', reason: 'overdue',
    overdueMs: Math.max(0, now - Number(event.at || now)), channels: clone(descriptor.channels), attempts: 0, details: []
  };
  addHistory(state, entry);
  state.runtime.lastFireAt = Number(event.at) || now;
  state.runtime.lastOutcome = 'missed';
  State.markCompletion(state, entry.eventId, now);
  removeDueSnooze(state, event);
  if (event.kind === 'schedule') state.schedule.nextFireAt = null;
  return entry;
}

function normalizeChannels(channels) {
  return { voice: Boolean(channels && channels.voice), tone: Boolean(channels && channels.tone), notify: Boolean(channels && channels.notify) };
}

async function attemptVoice(state, text, override) {
  const settings = state.settings.voice || {};
  const voice = override || settings;
  try { await ensureOffscreenDocument(); } catch (error) { return { ok: false, error: error.message || 'offscreen_unavailable' }; }
  return offscreenSend({
    target: 'offscreen', type: 'SPEAK', text, voiceURI: voice.voiceURI || '',
    rate: voice.rate, pitch: voice.pitch, volume: voice.volume
  });
}

async function attemptTone(state) {
  try { await ensureOffscreenDocument(); } catch (error) { return { ok: false, error: error.message || 'offscreen_unavailable' }; }
  return offscreenSend({
    target: 'offscreen', type: 'PLAY_TONE', volume: state.settings.voice ? state.settings.voice.volume : 0.7
  });
}

async function attemptNotification(state, notificationId, event, descriptor, text, eventId, now) {
  const permission = await getNotificationPermission();
  if (permission !== 'granted') return { ok: false, error: 'notification_permission_denied' };
  const locale = currentLocale(state);
  const snoozeMinutes = descriptor.snoozeMinutes || 10;
  const options = {
    type: 'basic', iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
    title: descriptor.title || I18n.translate(locale, 'appName'), message: String(text || '').slice(0, 500),
    priority: 2, requireInteraction: false, silent: false,
    buttons: [{ title: I18n.translate(locale, 'notifyDone') }, { title: I18n.translate(locale, 'notifySnooze', { minutes: snoozeMinutes }) }]
  };
  const created = await createNotification(notificationId, options);
  if (!created.ok) return created;
  state.runtime.notifications[created.id || notificationId] = {
    eventId, kind: descriptor.kind, reminderId: descriptor.reminderId || null, snoozeId: descriptor.snoozeId || null,
    title: descriptor.title || '', message: descriptor.template || descriptor.message || text || '',
    channels: clone(descriptor.channels), snoozeMinutes, allowDuringQuiet: descriptor.allowDuringQuiet === true,
    respectQuiet: descriptor.respectQuiet !== false, fallbackOnVoiceFailure: descriptor.fallbackOnVoiceFailure !== false, createdAt: now
  };
  State.trimNotifications(state, now);
  return created;
}

async function deliverChannels(state, event, descriptor, text, eventId, now) {
  const channels = normalizeChannels(descriptor.channels);
  const attempts = [];
  const errors = [];
  if (!channels.voice && !channels.tone && !channels.notify) {
    return { outcome: 'skipped_channels', channels, attempts, errors: ['no_channels'], anySuccess: false };
  }

  let voiceResult = null;
  let voiceFailed = false;
  if (channels.voice) {
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      voiceResult = await attemptVoice(state, text);
      attempts.push({ channel: 'voice', attempt, ok: Boolean(voiceResult && voiceResult.ok), error: voiceResult && voiceResult.error ? voiceResult.error : null });
      if (voiceResult && voiceResult.ok) break;
    }
    if (!voiceResult || !voiceResult.ok) {
      voiceFailed = true;
      errors.push('voice:' + ((voiceResult && voiceResult.error) || 'failed'));
    }
  }

  const fallback = voiceFailed && descriptor.fallbackOnVoiceFailure !== false;
  const toneRequested = channels.tone || fallback;
  const notifyRequested = channels.notify || fallback;
  let toneOk = false;
  let notifyOk = false;

  if (toneRequested) {
    const toneResult = await attemptTone(state);
    toneOk = Boolean(toneResult && toneResult.ok);
    attempts.push({ channel: 'tone', attempt: 1, ok: toneOk, error: toneResult && toneResult.error ? toneResult.error : null });
    if (!toneOk) errors.push('tone:' + ((toneResult && toneResult.error) || 'failed'));
  }

  if (notifyRequested) {
    const notificationId = 'tt-' + Time.hashString(eventId + ':' + now) + '-' + now.toString(36);
    const notifyResult = await attemptNotification(state, notificationId, event, descriptor, text, eventId, now);
    notifyOk = Boolean(notifyResult && notifyResult.ok);
    attempts.push({ channel: 'notify', attempt: 1, ok: notifyOk, error: notifyResult && notifyResult.error ? notifyResult.error : null });
    if (!notifyOk) errors.push('notify:' + ((notifyResult && notifyResult.error) || 'failed'));
  }

  const voiceOk = Boolean(voiceResult && voiceResult.ok);
  const anySuccess = voiceOk || toneOk || notifyOk;
  let outcome;
  if (!anySuccess) outcome = 'failed';
  else if (voiceFailed || (fallback && !voiceOk)) outcome = 'fallback';
  else outcome = 'success';
  return { outcome, channels, attempts, errors, anySuccess };
}

async function processEvent(state, event, now) {
  const firedAt = Number(event.at) || now;
  const descriptor = describeEvent(state, event);
  if (!descriptor) {
    State.markCompletion(state, event.id, now);
    state.runtime.nextEvent = null;
    return null;
  }
  if (now - firedAt > Constants.OVERDUE_GRACE_MS) {
    const missed = logMissed(state, event, descriptor, now, event.id);
    state.runtime.nextEvent = null;
    return missed;
  }
  const block = quietBlock(state, descriptor, now);
  if (block) {
    const skipped = logQuietSkip(state, event, descriptor, block, now, event.id);
    state.runtime.nextEvent = null;
    return skipped;
  }

  const text = renderEventText(state, event, descriptor, firedAt);
  const delivery = await deliverChannels(state, event, descriptor, text, event.id, now);
  const entry = {
    eventId: event.id, kind: descriptor.kind, triggerKind: descriptor.kind, title: descriptor.title,
    text, firedAt, recordedAt: now, outcome: delivery.outcome, channels: delivery.channels,
    attempts: delivery.attempts.length, details: delivery.attempts, error: delivery.errors.length ? delivery.errors.join('; ') : null
  };
  addHistory(state, entry);
  state.runtime.lastFireAt = firedAt;
  state.runtime.lastOutcome = delivery.outcome;
  state.runtime.nextEvent = null;
  State.markCompletion(state, event.id, now);
  removeDueSnooze(state, event);
  if (event.kind === 'schedule') state.schedule.nextFireAt = null;
  return entry;
}

async function processDueEvents(nowInput) {
  const now = Number(nowInput) || Date.now();
  const state = await loadNormalizedState(now);
  let processed = 0;
  while (processed < 12) {
    const event = state.runtime.nextEvent;
    if (!event || Number(event.at) > now) break;
    await processEvent(state, event, now);
    processed += 1;
    // Include other reminders at the same instant. Completed IDs are excluded.
    projectNext(state, Math.max(Number(event.at), now - Constants.OVERDUE_GRACE_MS) - 1);
  }
  if (state.runtime.activeMute && Number(state.runtime.activeMute.until) <= now) state.runtime.activeMute = null;
  if (!state.runtime.nextEvent || state.runtime.nextEvent.at > now) projectNext(state, now);
  State.trimNotifications(state, now);
  await saveNormalizedState(state);
  await syncAlarms(state, now);
  return state;
}

async function calibrateAndSave(state, now) {
  if (state.runtime.activeMute && Number(state.runtime.activeMute.until) <= now) state.runtime.activeMute = null;
  projectNext(state, now);
  State.trimNotifications(state, now);
  await saveNormalizedState(state);
  await syncAlarms(state, now);
  return state;
}

async function withState(mutator, options) {
  const opts = options || {};
  return enqueue(async function runWithState() {
    const now = Number(opts.now) || Date.now();
    const current = await loadNormalizedState(now);
    const result = await mutator(current, now);
    const state = State.normalizeState(current, now);
    await calibrateAndSave(state, now);
    return { state, result };
  });
}

async function manualBroadcast(state, eventSpec, now) {
  const descriptor = describeEvent(state, { kind: eventSpec.kind || 'test', ...eventSpec });
  if (!descriptor) throw new Error('event_unavailable');
  const block = quietBlock(state, descriptor, now);
  if (block) {
    const skipped = logQuietSkip(state, { id: eventSpec.id, at: now, kind: descriptor.kind }, descriptor, block, now, eventSpec.id);
    return { outcome: 'skipped_quiet', reason: block.reason, until: block.until, history: skipped };
  }
  const text = descriptor.text || renderEventText(state, { kind: descriptor.kind }, descriptor, now);
  const delivery = await deliverChannels(state, { id: eventSpec.id, at: now }, descriptor, text, eventSpec.id, now);
  const entry = {
    eventId: eventSpec.id, kind: descriptor.kind, triggerKind: descriptor.kind, title: descriptor.title,
    text, firedAt: now, recordedAt: now, outcome: delivery.outcome, channels: delivery.channels,
    attempts: delivery.attempts.length, details: delivery.attempts, error: delivery.errors.length ? delivery.errors.join('; ') : null
  };
  addHistory(state, entry);
  state.runtime.lastFireAt = now;
  state.runtime.lastOutcome = delivery.outcome;
  State.markCompletion(state, eventSpec.id, now);
  return { outcome: delivery.outcome, channels: delivery.channels, attempts: delivery.attempts, errors: delivery.errors, history: entry };
}

function mergeSettings(current, incoming) {
  const next = clone(current || {});
  const source = State.isObject(incoming) ? incoming : {};
  if (typeof source.language === 'string' && ['auto', 'zh_CN', 'en'].includes(source.language)) next.language = source.language;
  if (['12', '24'].includes(source.timeFormat)) next.timeFormat = source.timeFormat;
  if (typeof source.showSeconds === 'boolean') next.showSeconds = source.showSeconds;
  if (State.isObject(source.voice)) next.voice = Object.assign({}, next.voice, source.voice);
  if (State.isObject(source.quietHours)) next.quietHours = Object.assign({}, next.quietHours, source.quietHours);
  if (State.isObject(source.display)) next.display = Object.assign({}, next.display, source.display);
  return next;
}

function mergeSchedule(current, incoming, now) {
  const next = Object.assign({}, clone(current || {}), State.isObject(incoming) ? clone(incoming) : {});
  if (State.isObject(incoming) && State.isObject(incoming.channels)) next.channels = Object.assign({}, current.channels, incoming.channels);
  if (next.alignment === 'fromEnabled') {
    if (!Number.isFinite(Number(next.anchorAt)) || !current || current.alignment !== 'fromEnabled' || current.intervalMinutes !== next.intervalMinutes || !current.enabled) next.anchorAt = now;
  } else if (!Number.isFinite(Number(next.anchorAt))) next.anchorAt = now;
  return next;
}

function eventInfoForCompletion(state, message, now) {
  const eventId = String(message.eventId || '');
  const kind = message.kind || (eventId.startsWith('schedule:') ? 'schedule' : eventId.startsWith('rem:') ? 'reminder' : eventId.startsWith('snooze:') ? 'snooze' : 'test');
  let title = message.title || '';
  let channels = message.channels || null;
  let reminderId = null;
  let snoozeId = null;
  if (kind === 'reminder') {
    const parts = eventId.split(':');
    reminderId = parts[1] || message.reminderId || null;
    const reminder = (state.reminders || []).find(function find(item) { return item.id === reminderId; });
    if (reminder) { title = title || reminder.title; channels = channels || reminder.channels; }
  } else if (kind === 'snooze') {
    snoozeId = eventId.slice('snooze:'.length) || message.snoozeId || null;
    const snooze = (state.snoozes || []).find(function find(item) { return item.id === snoozeId; });
    if (snooze) { title = title || snooze.title; channels = channels || snooze.channels; }
  } else if (kind === 'schedule') {
    title = title || I18n.translate(currentLocale(state), 'periodicTitle');
    channels = channels || state.schedule.channels;
  }
  return {
    eventId, kind, reminderId, snoozeId,
    title: title || I18n.translate(currentLocale(state), 'testAnnouncementTitle'),
    channels: channels || state.schedule.channels, at: Number(message.at) || now
  };
}

function createSnoozeFromNotification(state, info, now) {
  const existing = info && info.message ? info : null;
  const minutes = State.clampInt(existing && existing.snoozeMinutes, 1, 120, 10);
  const dueAt = now + minutes * 60 * 1000;
  const id = State.createId('snooze');
  const snooze = {
    id, reminderId: existing && existing.reminderId ? existing.reminderId : null, createdAt: now, dueAt,
    title: existing && existing.title ? existing.title : I18n.translate(currentLocale(state), 'reminderDefaultTitle'),
    message: existing && existing.message ? existing.message : I18n.translate(currentLocale(state), 'defaultReminderMessage'),
    template: existing && existing.message ? existing.message : '', channels: clone(existing && existing.channels ? existing.channels : state.schedule.channels),
    snoozeMinutes: minutes, allowDuringQuiet: Boolean(existing && existing.allowDuringQuiet),
    respectQuiet: existing ? existing.respectQuiet !== false : true,
    fallbackOnVoiceFailure: existing ? existing.fallbackOnVoiceFailure !== false : true
  };
  state.snoozes.unshift(snooze);
  State.sanitizeSnoozeList(state);
  return snooze;
}

async function getVoicesFromOffscreen() {
  await ensureOffscreenDocument();
  return offscreenSend({ target: 'offscreen', type: 'GET_VOICES' });
}

async function handleMessage(message) {
  const type = message && message.type;
  if (!type) return { ok: false, error: 'missing_message_type' };

  if (type === 'GET_STATE') {
    return enqueue(async function getStateTask() {
      const now = Date.now();
      const state = await processDueEvents(now);
      return {
        ok: true, state,
        meta: { notificationPermission: await getNotificationPermission(), version: chrome.runtime.getManifest().version, now }
      };
    });
  }

  if (type === 'SAVE_SCHEDULE') {
    const task = await withState(async function saveSchedule(state, now) {
      state.schedule = mergeSchedule(state.schedule, message.schedule, now);
      state.schedule.nextFireAt = null;
      return state;
    });
    return { ok: true, state: task.state };
  }

  if (type === 'SAVE_SETTINGS') {
    const task = await withState(async function saveSettings(state) {
      state.settings = mergeSettings(state.settings, message.settings);
      return state;
    });
    return { ok: true, state: task.state };
  }

  if (type === 'UPDATE_VOICE') {
    const task = await withState(async function updateVoice(state) {
      state.settings.voice = Object.assign({}, state.settings.voice, message.voice || {});
      return state;
    });
    return { ok: true, state: task.state };
  }

  if (type === 'UPDATE_DISPLAY') {
    const task = await withState(async function updateDisplay(state) {
      if (message.display) state.settings.display = Object.assign({}, state.settings.display, message.display);
      if (message.language) state.settings.language = message.language;
      if (message.timeFormat) state.settings.timeFormat = message.timeFormat;
      if (typeof message.showSeconds === 'boolean') state.settings.showSeconds = message.showSeconds;
      return state;
    });
    return { ok: true, state: task.state };
  }

  if (type === 'UPDATE_QUIET') {
    const task = await withState(async function updateQuiet(state) {
      if (message.quietHours) state.settings.quietHours = Object.assign({}, state.settings.quietHours, message.quietHours);
      if (message.language) state.settings.language = message.language;
      return state;
    });
    return { ok: true, state: task.state };
  }

  if (type === 'SAVE_REMINDER') {
    const task = await withState(async function saveReminder(state, now) {
      const raw = Object.assign({}, message.reminder || {});
      const existingIndex = (state.reminders || []).findIndex(function find(item) { return item.id === raw.id; });
      const normalized = State.sanitizeReminder(raw, Math.max(0, existingIndex), now);
      if (existingIndex >= 0) {
        normalized.createdAt = state.reminders[existingIndex].createdAt || now;
        normalized.updatedAt = now;
        state.reminders[existingIndex] = normalized;
      } else {
        normalized.createdAt = normalized.createdAt || now;
        normalized.updatedAt = now;
        state.reminders.unshift(normalized);
      }
      return normalized;
    });
    return { ok: true, state: task.state, reminder: task.result };
  }

  if (type === 'DELETE_REMINDER') {
    const task = await withState(async function deleteReminder(state) {
      const id = String(message.id || '');
      state.reminders = (state.reminders || []).filter(function keep(item) { return item.id !== id; });
      return id;
    });
    return { ok: true, state: task.state };
  }

  if (type === 'TOGGLE_REMINDER') {
    const task = await withState(async function toggleReminder(state) {
      const id = String(message.id || '');
      const reminder = (state.reminders || []).find(function find(item) { return item.id === id; });
      if (!reminder) throw new Error('reminder_not_found');
      reminder.enabled = typeof message.enabled === 'boolean' ? message.enabled : !reminder.enabled;
      reminder.updatedAt = Date.now();
      return reminder;
    });
    return { ok: true, state: task.state };
  }

  if (type === 'COMPLETE_OCCURRENCE') {
    const task = await withState(async function completeOccurrence(state, now) {
      const info = eventInfoForCompletion(state, message, now);
      if (!info.eventId) throw new Error('missing_event_id');
      addHistory(state, {
        eventId: info.eventId, kind: info.kind, triggerKind: info.kind, title: info.title,
        firedAt: info.at, recordedAt: now, completedAt: now, outcome: 'completed',
        channels: info.channels, attempts: 0, details: []
      });
      State.markCompletion(state, info.eventId, now);
      if (info.kind === 'snooze' && info.snoozeId) state.snoozes = (state.snoozes || []).filter(function keep(item) { return item.id !== info.snoozeId; });
      state.runtime.lastOutcome = 'completed';
      return info;
    });
    return { ok: true, state: task.state };
  }

  if (type === 'MUTE') {
    const task = await withState(async function mute(state, now) {
      let until;
      if (message.kind === 'minutes') until = Time.computeMuteUntil('minutes', now, message.minutes || 60);
      else if (message.kind === 'morning') until = Time.computeMuteUntil('morning', now);
      else if (message.kind === 'until') until = Time.computeMuteUntil('until', now, message.until);
      else until = Time.computeMuteUntil('minutes', now, 60);
      state.runtime.activeMute = { startedAt: now, until, kind: message.kind || 'minutes' };
      return state.runtime.activeMute;
    });
    return { ok: true, state: task.state, activeMute: task.result };
  }

  if (type === 'UNMUTE') {
    const task = await withState(async function unmute(state) {
      state.runtime.activeMute = null;
      return true;
    });
    return { ok: true, state: task.state };
  }

  if (type === 'SPEAK_NOW') {
    const task = await withState(async function speakNow(state, now) {
      const locale = currentLocale(state);
      const eventSpec = {
        id: 'test:speak:' + now, kind: 'test',
        text: state.schedule.messageMode === 'time'
          ? I18n.translate(locale, 'invalidToneText', { time: Time.formatTimeLabel(new Date(now), { timeFormat: '24' }, locale) })
          : Time.substituteTemplate(state.schedule.template, new Date(now), locale),
        title: I18n.translate(locale, 'periodicTitle'), channels: state.schedule.channels,
        respectQuiet: state.schedule.respectQuiet !== false, fallbackOnVoiceFailure: state.schedule.fallbackOnVoiceFailure !== false
      };
      return manualBroadcast(state, eventSpec, now);
    });
    return { ok: true, state: task.state, result: task.result };
  }

  if (type === 'TEST_REMINDER') {
    const task = await withState(async function testReminder(state, now) {
      let reminder = null;
      if (message.reminder) reminder = State.sanitizeReminder(Object.assign({ id: 'preview-' + now }, message.reminder), 0, now);
      else if (message.id) reminder = (state.reminders || []).find(function find(item) { return item.id === message.id; });
      if (!reminder) throw new Error('reminder_not_found');
      const locale = currentLocale(state);
      const eventSpec = {
        id: 'test:reminder:' + now, kind: 'test',
        text: Time.substituteTemplate(reminder.message || I18n.translate(locale, 'defaultReminderMessage'), new Date(now), locale),
        title: reminder.title || I18n.translate(locale, 'reminderDefaultTitle'), channels: reminder.channels,
        allowDuringQuiet: reminder.allowDuringQuiet === true, respectQuiet: true,
        snoozeMinutes: reminder.snoozeMinutes || 10, fallbackOnVoiceFailure: true
      };
      return manualBroadcast(state, eventSpec, now);
    });
    return { ok: true, state: task.state, result: task.result };
  }

  if (type === 'TEST_VOICE') {
    return enqueue(async function testVoiceTask() {
      const state = await loadNormalizedState(Date.now());
      const locale = currentLocale(state);
      const text = String(message.text || '').trim().slice(0, 1000) || I18n.translate(locale, 'testAnnouncementText', {
        time: Time.formatTimeLabel(new Date(), { timeFormat: '24' }, locale)
      });
      const override = message.voice ? Object.assign({}, state.settings.voice, message.voice) : null;
      const result = await attemptVoice(state, text, override);
      return { ok: true, result };
    });
  }

  if (type === 'GET_VOICES') {
    return enqueue(async function getVoicesTask() {
      try {
        const response = await getVoicesFromOffscreen();
        if (!response || response.ok === false) return { ok: false, error: (response && response.error) || 'voices_unavailable' };
        return { ok: true, voices: response.voices || [] };
      } catch (error) {
        return { ok: false, error: error.message || 'offscreen_unavailable' };
      }
    });
  }

  if (type === 'EXPORT_DATA') {
    return enqueue(async function exportTask() {
      const now = Date.now();
      const state = await loadNormalizedState(now);
      return { ok: true, text: State.buildBackup(state), filename: 'ticktalk-backup-' + localDateStamp(now) + '.json' };
    });
  }

  if (type === 'IMPORT_DATA') {
    const task = await withState(async function importTask(state, now) {
      const imported = State.parseBackup(String(message.text || ''), now);
      imported.onboardingComplete = true;
      Object.assign(state, imported);
    });
    return { ok: true, state: task.state };
  }

  if (type === 'CLEAR_HISTORY') {
    const task = await withState(async function clearTask(state) {
      state.history = [];
      state.runtime.lastFireAt = null;
      state.runtime.lastOutcome = null;
      state.runtime.notifications = {};
      return true;
    });
    await clearAllNotifications();
    return { ok: true, state: task.state };
  }

  if (type === 'RESET_DATA') {
    const task = await withState(async function resetTask(state, now) {
      Object.assign(state, Constants.createDefaultState(now));
    });
    await clearAllNotifications();
    return { ok: true, state: task.state };
  }

  if (type === 'COMPLETE_ONBOARDING') {
    const task = await withState(async function completeOnboarding(state, now) {
      if (message.settings) state.settings = mergeSettings(state.settings, message.settings);
      if (message.schedule) state.schedule = mergeSchedule(state.schedule, message.schedule, now);
      state.onboardingComplete = true;
      return state;
    });
    return { ok: true, state: task.state };
  }

  return { ok: false, error: 'unknown_message_type' };
}

chrome.runtime.onMessage.addListener(function onMessage(message, sender, sendResponse) {
  if (!message || message.target === 'offscreen') return false;
  handleMessage(message).then(function respond(response) {
    sendResponse(response);
  }).catch(function respondError(error) {
    sendResponse({ ok: false, error: error && error.message ? error.message : String(error) });
  });
  return true;
});

chrome.alarms.onAlarm.addListener(function onAlarm(alarm) {
  if (!alarm || !alarm.name) return;
  if (alarm.name === TICK_ALARM || alarm.name === NEXT_ALARM) {
    enqueue(() => processDueEvents(Date.now())).catch(function logError(error) { console.error('[TickTalk] alarm processing failed', error); });
  } else if (alarm.name === RECOVER_ALARM) {
    withState(async function recover(state, now) {
      if (state.runtime.activeMute && Number(state.runtime.activeMute.until) <= now) state.runtime.activeMute = null;
      return state;
    }).catch(function logError(error) { console.error('[TickTalk] mute recovery failed', error); });
  }
});

chrome.notifications.onButtonClicked.addListener(function onButton(notificationId, buttonIndex) {
  enqueue(async function handleNotificationButton() {
    const now = Date.now();
    const state = await loadNormalizedState(now);
    const info = state.runtime.notifications ? state.runtime.notifications[notificationId] : null;
    if (!info) {
      await clearOneNotification(notificationId);
      return;
    }
    if (buttonIndex === 0) {
      addHistory(state, {
        eventId: info.eventId || ('notification:' + notificationId), kind: info.kind || 'reminder',
        triggerKind: info.kind || 'reminder', title: info.title || I18n.translate(currentLocale(state), 'reminderDefaultTitle'),
        firedAt: Number(info.createdAt) || now, recordedAt: now, completedAt: now, outcome: 'completed',
        channels: info.channels || state.schedule.channels, attempts: 0, details: []
      });
      State.markCompletion(state, info.eventId || ('notification:' + notificationId), now);
      state.runtime.lastOutcome = 'completed';
    } else if (buttonIndex === 1) {
      createSnoozeFromNotification(state, info, now);
    }
    delete state.runtime.notifications[notificationId];
    await clearOneNotification(notificationId);
    await calibrateAndSave(state, now);
  }).catch(function logError(error) { console.error('[TickTalk] notification button failed', error); });
});

chrome.notifications.onClicked.addListener(function onNotificationClicked() {
  chrome.runtime.openOptionsPage(function openDone() {});
});

chrome.notifications.onClosed.addListener(function onNotificationClosed(notificationId) {
  enqueue(async function handleClosed() {
    const now = Date.now();
    const state = await loadNormalizedState(now);
    if (state.runtime.notifications && state.runtime.notifications[notificationId]) {
      delete state.runtime.notifications[notificationId];
      await calibrateAndSave(state, now);
    }
  }).catch(function logError(error) { console.error('[TickTalk] notification cleanup failed', error); });
});

async function initialize(reason) {
  await enqueue(async function initializeTask() {
    const now = Date.now();
    const loaded = await State.loadState(chrome.storage.local, now);
    let state = loaded.state;
    if (reason === 'install' && !state.onboardingComplete) state.schedule.enabled = false;
    await saveNormalizedState(state);
    await ensureWatchdogAlarm();
    await processDueEvents(now);
    if (reason === 'install' && !state.onboardingComplete) {
      await chrome.tabs.create({url: chrome.runtime.getURL('src/options/options.html#onboard')});
    }
  });
}

chrome.runtime.onInstalled.addListener(function onInstalled(details) {
  initialize(details && details.reason ? details.reason : 'install').catch(function logError(error) {
    console.error('[TickTalk] install initialization failed', error);
  });
});

chrome.runtime.onStartup.addListener(function onStartup() {
  initialize('startup').catch(function logError(error) {
    console.error('[TickTalk] startup initialization failed', error);
  });
});
