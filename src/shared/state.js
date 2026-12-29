(function initState(root) {
  'use strict';

  const Constants = root.TickTalk && root.TickTalk.Constants
    ? root.TickTalk.Constants
    : (typeof require === 'function' ? require('./constants.js') : null);
  const Time = root.TickTalk && root.TickTalk.Time
    ? root.TickTalk.Time
    : (typeof require === 'function' ? require('./time.js') : null);

  function isObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  }

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function clampInt(value, min, max, fallback) {
    const num = Math.round(Number(value));
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function clampNumber(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function bool(value, fallback) {
    return typeof value === 'boolean' ? value : fallback;
  }

  function stringValue(value, fallback, maxLength) {
    if (typeof value !== 'string') return fallback;
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    return maxLength ? trimmed.slice(0, maxLength) : trimmed;
  }

  function uniqueInts(list, min, max, fallback) {
    if (!Array.isArray(list)) return fallback.slice();
    const unique = Array.from(new Set(list.map(Number).filter((n) => Number.isInteger(n) && n >= min && n <= max))).sort((a, b) => a - b);
    return unique.length ? unique : fallback.slice();
  }

  function sanitizeTimes(list, fallback) {
    const source = Array.isArray(list) ? list : [];
    const unique = Array.from(new Set(source.filter(Time.isValidTimeString))).sort();
    return unique.length ? unique : fallback.slice();
  }

  function createId(prefix) {
    const randomPart = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    return (prefix || 'id') + '-' + randomPart;
  }

  function sanitizeChannels(raw, fallback) {
    const source = isObject(raw) ? raw : {};
    const base = fallback || { voice: true, tone: true, notify: true };
    return {
      voice: bool(source.voice, base.voice),
      tone: bool(source.tone, base.tone),
      notify: bool(source.notify, base.notify)
    };
  }

  function sanitizeNotificationMap(raw) {
    if (!isObject(raw)) return {};
    const entries = Object.entries(raw)
      .filter(([key, value]) => typeof key === 'string' && isObject(value) && Number.isFinite(Number(value.createdAt)))
      .sort((a, b) => Number(b[1].createdAt) - Number(a[1].createdAt))
      .slice(0, Constants.NOTIFICATION_LIMIT);
    const out = {};
    for (const [key, value] of entries) out[key.slice(0, 160)] = deepClone(value);
    return out;
  }

  function sanitizeSnooze(raw, now) {
    if (!isObject(raw)) return null;
    const dueAt = Number(raw.dueAt);
    if (!Number.isFinite(dueAt)) return null;
    const channels = sanitizeChannels(raw.channels);
    return {
      id: stringValue(raw.id, createId('snooze'), 100),
      reminderId: raw.reminderId ? stringValue(raw.reminderId, '', 100) : null,
      createdAt: Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : now,
      dueAt,
      title: stringValue(raw.title, '', 120),
      message: stringValue(raw.message, '', 500),
      template: stringValue(raw.template, '', 500),
      channels,
      snoozeMinutes: clampInt(raw.snoozeMinutes, 1, 120, 10),
      allowDuringQuiet: bool(raw.allowDuringQuiet, false),
      respectQuiet: bool(raw.respectQuiet, true),
      fallbackOnVoiceFailure: bool(raw.fallbackOnVoiceFailure, true)
    };
  }

  function sanitizeReminder(raw, index, now) {
    const source = isObject(raw) ? raw : {};
    const defaultTimes = ['09:00'];
    const type = Constants.REMINDER_TYPES.includes(source.type) ? source.type : 'daily';
    return {
      id: stringValue(source.id, createId('rem'), 100),
      title: stringValue(source.title, '提醒', 80),
      message: stringValue(source.message, '{time} 的提醒', 500),
      type,
      date: Time.parseDateKey(source.date) ? source.date : Time.dateKey(now),
      times: sanitizeTimes(source.times, defaultTimes),
      weekdays: uniqueInts(source.weekdays, 1, 7, type === 'weekdays' ? [1, 2, 3, 4, 5] : [Time.weekdayMon(now)]),
      intervalMinutes: clampInt(source.intervalMinutes, 1, 720, 30),
      start: Time.isValidTimeString(source.start) ? source.start : '09:00',
      end: Time.isValidTimeString(source.end) ? source.end : '18:00',
      channels: sanitizeChannels(source.channels),
      snoozeMinutes: clampInt(source.snoozeMinutes, 1, 120, 10),
      allowDuringQuiet: bool(source.allowDuringQuiet, false),
      enabled: bool(source.enabled, true),
      color: Constants.COLORS.includes(source.color) ? source.color : Constants.COLORS[index % Constants.COLORS.length],
      createdAt: Number.isFinite(Number(source.createdAt)) ? Number(source.createdAt) : now,
      updatedAt: Number.isFinite(Number(source.updatedAt)) ? Number(source.updatedAt) : now
    };
  }

  function sanitizeHistoryEntry(raw) {
    if (!isObject(raw)) return null;
    const out = deepClone(raw);
    if (!out.id) out.id = createId('hist');
    if (!out.firedAt) out.firedAt = Date.now();
    return out;
  }

  function sanitizeNextEvent(raw) {
    if (!isObject(raw)) return null;
    const at = Number(raw.at);
    if (!Number.isFinite(at) || !raw.id || !raw.kind) return null;
    return {
      kind: stringValue(raw.kind, 'reminder', 20),
      id: stringValue(raw.id, '', 180),
      at,
      occurrenceKey: stringValue(raw.occurrenceKey, '', 100),
      reminderId: raw.reminderId ? stringValue(raw.reminderId, '', 100) : null,
      snoozeId: raw.snoozeId ? stringValue(raw.snoozeId, '', 100) : null
    };
  }

  function migrateLegacy(raw, now) {
    if (!isObject(raw)) return {};
    const migrated = deepClone(raw);
    if (raw.version && !raw.schemaVersion) migrated.schemaVersion = Constants.SCHEMA_VERSION;
    if (raw.language && !isObject(raw.settings)) migrated.settings = { ...(isObject(raw.settings) ? raw.settings : {}), language: raw.language };
    if (raw.quietHours && !isObject(raw.settings)) migrated.settings = { ...(isObject(raw.settings) ? raw.settings : {}), quietHours: raw.quietHours };
    if (isObject(migrated.schedule) && migrated.schedule.interval && !migrated.schedule.intervalMinutes) {
      migrated.schedule.intervalMinutes = migrated.schedule.interval;
      delete migrated.schedule.interval;
    }
    return migrated;
  }

  function normalizeState(rawInput, nowInput) {
    const now = Number.isFinite(Number(nowInput)) ? Number(nowInput) : Date.now();
    const defaults = Constants.createDefaultState(now);
    const migrated = migrateLegacy(rawInput, now);
    const source = isObject(migrated) ? migrated : {};
    const settingsRaw = isObject(source.settings) ? source.settings : {};
    const voiceRaw = isObject(settingsRaw.voice) ? settingsRaw.voice : {};
    const quietRaw = isObject(settingsRaw.quietHours) ? settingsRaw.quietHours : {};
    const displayRaw = isObject(settingsRaw.display) ? settingsRaw.display : {};
    const scheduleRaw = isObject(source.schedule) ? source.schedule : {};
    const runtimeRaw = isObject(source.runtime) ? source.runtime : {};

    const state = {
      schemaVersion: Constants.SCHEMA_VERSION,
      onboardingComplete: bool(source.onboardingComplete, defaults.onboardingComplete),
      settings: {
        language: ['auto', 'zh_CN', 'en'].includes(settingsRaw.language) ? settingsRaw.language : defaults.settings.language,
        timeFormat: settingsRaw.timeFormat === '12' ? '12' : '24',
        showSeconds: bool(settingsRaw.showSeconds, defaults.settings.showSeconds),
        voice: {
          voiceURI: typeof voiceRaw.voiceURI === 'string' ? voiceRaw.voiceURI.slice(0, 300) : '',
          rate: clampNumber(voiceRaw.rate, 0.5, 2, defaults.settings.voice.rate),
          pitch: clampNumber(voiceRaw.pitch, 0, 2, defaults.settings.voice.pitch),
          volume: clampNumber(voiceRaw.volume, 0, 1, defaults.settings.voice.volume)
        },
        quietHours: {
          enabled: bool(quietRaw.enabled, defaults.settings.quietHours.enabled),
          start: Time.isValidTimeString(quietRaw.start) ? quietRaw.start : defaults.settings.quietHours.start,
          end: Time.isValidTimeString(quietRaw.end) ? quietRaw.end : defaults.settings.quietHours.end,
          days: uniqueInts(quietRaw.days, 0, 6, defaults.settings.quietHours.days),
          weekendAllDay: bool(quietRaw.weekendAllDay, defaults.settings.quietHours.weekendAllDay)
        },
        display: {
          showDate: bool(displayRaw.showDate, defaults.settings.display.showDate)
        }
      },
      schedule: {
        enabled: bool(scheduleRaw.enabled, defaults.schedule.enabled),
        intervalMinutes: clampInt(scheduleRaw.intervalMinutes, 1, 720, defaults.schedule.intervalMinutes),
        alignment: scheduleRaw.alignment === 'fromEnabled' ? 'fromEnabled' : 'clock',
        anchorAt: Number.isFinite(Number(scheduleRaw.anchorAt)) ? Number(scheduleRaw.anchorAt) : now,
        weekdays: uniqueInts(scheduleRaw.weekdays, 1, 7, defaults.schedule.weekdays),
        start: Time.isValidTimeString(scheduleRaw.start) ? scheduleRaw.start : defaults.schedule.start,
        end: Time.isValidTimeString(scheduleRaw.end) ? scheduleRaw.end : defaults.schedule.end,
        messageMode: scheduleRaw.messageMode === 'time' ? 'time' : 'phrase',
        template: stringValue(scheduleRaw.template, defaults.schedule.template, 500),
        channels: sanitizeChannels(scheduleRaw.channels, defaults.schedule.channels),
        respectQuiet: bool(scheduleRaw.respectQuiet, defaults.schedule.respectQuiet),
        fallbackOnVoiceFailure: bool(scheduleRaw.fallbackOnVoiceFailure, defaults.schedule.fallbackOnVoiceFailure),
        nextFireAt: Number.isFinite(Number(scheduleRaw.nextFireAt)) ? Number(scheduleRaw.nextFireAt) : null
      },
      reminders: [],
      snoozes: [],
      history: [],
      completions: {},
      runtime: {
        nextEvent: sanitizeNextEvent(runtimeRaw.nextEvent),
        lastFireAt: Number.isFinite(Number(runtimeRaw.lastFireAt)) ? Number(runtimeRaw.lastFireAt) : null,
        lastOutcome: runtimeRaw.lastOutcome ? stringValue(runtimeRaw.lastOutcome, '', 40) : null,
        activeMute: isObject(runtimeRaw.activeMute) && Number.isFinite(Number(runtimeRaw.activeMute.until)) && Number(runtimeRaw.activeMute.until) > 0
          ? {
              startedAt: Number.isFinite(Number(runtimeRaw.activeMute.startedAt)) ? Number(runtimeRaw.activeMute.startedAt) : now,
              until: Number(runtimeRaw.activeMute.until),
              kind: stringValue(runtimeRaw.activeMute.kind, 'minutes', 30)
            }
          : null,
        notifications: sanitizeNotificationMap(runtimeRaw.notifications)
      }
    };

    if (Array.isArray(source.reminders)) {
      state.reminders = source.reminders.slice(0, 100).map((item, index) => sanitizeReminder(item, index, now));
    }
    if (Array.isArray(source.snoozes)) {
      state.snoozes = source.snoozes.slice(0, Constants.SNOOZE_LIMIT).map((item) => sanitizeSnooze(item, now)).filter(Boolean);
    }
    if (Array.isArray(source.history)) {
      state.history = source.history.slice(0, Constants.HISTORY_LIMIT).map(sanitizeHistoryEntry).filter(Boolean);
    }
    if (isObject(source.completions)) {
      const entries = Object.entries(source.completions)
        .filter(([, value]) => Number.isFinite(Number(value)))
        .sort((a, b) => Number(b[1]) - Number(a[1]))
        .slice(0, Constants.COMPLETION_LIMIT);
      for (const [key, value] of entries) state.completions[String(key).slice(0, 200)] = Number(value);
    }

    return state;
  }

  function pushHistory(state, entry) {
    if (!state || !Array.isArray(state.history)) return;
    state.history.unshift(deepClone(entry));
    if (state.history.length > Constants.HISTORY_LIMIT) state.history.length = Constants.HISTORY_LIMIT;
  }

  function markCompletion(state, eventId, timestamp) {
    if (!state || !isObject(state.completions) || !eventId) return;
    state.completions[String(eventId).slice(0, 200)] = Number(timestamp) || Date.now();
    const entries = Object.entries(state.completions).sort((a, b) => Number(b[1]) - Number(a[1]));
    const trimmed = entries.slice(0, Constants.COMPLETION_LIMIT);
    state.completions = {};
    for (const [key, value] of trimmed) state.completions[key] = Number(value);
  }

  function sanitizeSnoozeList(state) {
    if (!state || !Array.isArray(state.snoozes)) return;
    state.snoozes = state.snoozes.slice(0, Constants.SNOOZE_LIMIT);
  }

  function trimNotifications(state, now) {
    if (!state || !state.runtime || !isObject(state.runtime.notifications)) return;
    const cutoff = (Number(now) || Date.now()) - 24 * 60 * 60 * 1000;
    const entries = Object.entries(state.runtime.notifications)
      .filter(([, item]) => Number(item.createdAt) >= cutoff)
      .sort((a, b) => Number(b[1].createdAt) - Number(a[1].createdAt))
      .slice(0, Constants.NOTIFICATION_LIMIT);
    const out = {};
    for (const [key, value] of entries) out[key] = value;
    state.runtime.notifications = out;
  }

  function buildBackup(state) {
    const copy = deepClone(state);
    if (copy.runtime) {
      delete copy.runtime.notifications;
      copy.runtime.activeMute = null;
      copy.runtime.nextEvent = null;
    }
    return JSON.stringify({
      app: 'ticktalk',
      exportedAt: new Date().toISOString(),
      schemaVersion: Constants.SCHEMA_VERSION,
      state: copy
    }, null, 2);
  }

  function parseBackup(text, nowInput) {
    const parsed = JSON.parse(text);
    const raw = parsed && parsed.app === 'ticktalk' && isObject(parsed.state) ? parsed.state : parsed;
    if (!isObject(raw) || !isObject(raw.settings) || !isObject(raw.schedule) || !Array.isArray(raw.reminders)) {
      throw new Error('invalid_backup');
    }
    return normalizeState(raw, nowInput);
  }

  async function loadState(storage, nowInput) {
    const now = Number.isFinite(Number(nowInput)) ? Number(nowInput) : Date.now();
    const result = await storage.get(Constants.STORAGE_KEY);
    const raw = result ? result[Constants.STORAGE_KEY] : undefined;
    const state = normalizeState(raw, now);
    const migrated = !raw || !isObject(raw) || raw.schemaVersion !== Constants.SCHEMA_VERSION;
    return { state, migrated };
  }

  async function saveState(storage, state) {
    await storage.set({ [Constants.STORAGE_KEY]: state });
  }

  const api = Object.freeze({
    isObject,
    deepClone,
    clampInt,
    clampNumber,
    createId,
    sanitizeChannels,
    sanitizeReminder,
    normalizeState,
    pushHistory,
    markCompletion,
    sanitizeSnoozeList,
    trimNotifications,
    buildBackup,
    parseBackup,
    loadState,
    saveState
  });

  root.TickTalk = root.TickTalk || {};
  root.TickTalk.State = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
