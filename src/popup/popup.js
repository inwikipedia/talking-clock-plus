(function initPopup() {
  'use strict';

  const app = document.getElementById('app');
  const Constants = window.TickTalk.Constants;
  const Time = window.TickTalk.Time;
  const I18n = window.TickTalk.I18n;
  const Icons = window.TickTalk.Icons;
  const UI = window.TickTalk.UI;

  let state = null;
  let meta = { notificationPermission: 'granted', version: '1.0.0' };
  let locale = 'zh_CN';
  let currentEvents = [];
  let loading = false;

  function esc(value) { return UI.escapeHtml(value); }

  function quietReasonLabel(reason) {
    if (reason === 'mute_and_quiet_hours') return UI.t(locale, 'reasonMuteQuiet');
    if (reason === 'quiet_hours') return UI.t(locale, 'reasonQuietHours');
    return UI.t(locale, 'reasonMute');
  }

  function friendlyError(error) {
    const raw = String(error && error.message ? error.message : error || '');
    const map = {
      offscreen_unavailable: 'offscreenUnavailable',
      voice_unsupported: 'voiceUnsupported',
      voice_no_voice: 'voiceNoVoice',
      notification_permission_denied: 'notificationPermissionDenied'
    };
    if (map[raw]) return UI.t(locale, map[raw]);
    return UI.t(locale, 'toastFailed');
  }

  function collectTodayEvents(nowMs) {
    const start = Time.startOfDay(nowMs).getTime();
    const end = Time.endOfDay(nowMs).getTime();
    const events = [];
    const completions = state.completions || {};
    for (const reminder of state.reminders || []) {
      if (!reminder.enabled) continue;
      const occurrences = Time.listReminderOccurrences(reminder, start, end, 48);
      for (const occurrence of occurrences) {
        if (occurrence.at < nowMs - 60000) continue;
        if (completions[occurrence.id]) continue;
        events.push(Object.assign({}, occurrence, {
          title: reminder.title,
          channels: reminder.channels,
          color: reminder.color || 'coral'
        }));
      }
    }
    for (const snooze of state.snoozes || []) {
      if (Number(snooze.dueAt) < start || Number(snooze.dueAt) >= end) continue;
      if (Number(snooze.dueAt) < nowMs - 60000) continue;
      const event = Time.getSnoozeEvent(snooze);
      if (!event || (state.completions || {})[event.id]) continue;
      events.push(Object.assign({}, event, {
        title: snooze.title || UI.t(locale, 'reminderDefaultTitle'),
        channels: snooze.channels,
        color: 'green'
      }));
    }
    events.sort(function sortEvents(a, b) { return a.at - b.at; });
    return events;
  }

  function renderHero(now) {
    const quiet = Time.getQuietStatus(state, now.getTime());
    const temporaryMute = Boolean(quiet.muteUntil && quiet.muteUntil > now.getTime());
    const clock = Time.formatClockParts(now, state.settings, locale);
    const dateText = state.settings.display.showDate ? Time.formatLongDateWithWeekday(now, locale) : '';
    const nextAt = state.schedule.enabled ? Time.nextPeriodicFire(state.schedule, now) : null;
    const periodNow = now.getHours() >= 6 && now.getHours() < 19;
    const seconds = state.settings.showSeconds ? '<span class="sec">:' + clock.second + '</span>' : '';
    const suffix = clock.suffix ? '<span class="clock-suffix">' + esc(clock.suffix) + '</span>' : '';
    const timeHtml = '<div class="clock-time">' + suffix + esc(clock.hour) + ':' + esc(clock.minute) + seconds + '</div>';

    if (quiet.quiet) {
      const recoveryText = quiet.reason === 'mute'
        ? UI.t(locale, 'muteRecovery', { time: UI.timeText(quiet.until, state.settings, locale) })
        : quiet.reason === 'mute_and_quiet_hours'
          ? UI.t(locale, 'mutedQuietPlus', { time: UI.timeText(quiet.until, state.settings, locale) })
          : UI.t(locale, 'quietNow', { time: UI.timeText(quiet.until, state.settings, locale) });
      const actions = temporaryMute
        ? '<button class="quick-btn recover" data-action="unmute">' + Icons.icon('volume', 16) + esc(UI.t(locale, 'recoverNow')) + '</button>' +
          '<button class="quick-btn" data-action="mute-1h">' + Icons.icon('pause', 16) + esc(UI.t(locale, 'extend1h')) + '</button>'
        : '<button class="quick-btn recover" data-action="open-options" data-hash="quiet">' + Icons.icon('sliders', 16) + esc(UI.t(locale, 'manageQuiet')) + '</button>' +
          '<button class="quick-btn" data-action="mute-1h">' + Icons.icon('pause', 16) + esc(UI.t(locale, 'mute1h')) + '</button>';
      return '<section class="popup-hero quiet">' +
        '<div class="hero-top"><span class="hero-kicker">' + esc(UI.t(locale, 'now')) + ' · ' + esc(UI.t(locale, 'muted')) + '</span><span class="hero-chip">' + esc(quietReasonLabel(quiet.reason)) + '</span></div>' +
        '<div class="hero-clock-row"><div class="clock-wrap">' + timeHtml + (dateText ? '<div class="clock-date">' + esc(dateText) + '</div>' : '') + '</div><div class="hero-symbol">' + Icons.icon('moon', 26) + '</div></div>' +
        '<div class="hero-strip"><div class="quiet-strip-copy"><b>' + esc(recoveryText) + '</b><span>' + esc(UI.t(locale, 'quietDuring')) + '</span></div><div class="strip-value num">' + esc(Time.formatCountdown(quiet.until - now.getTime(), locale)) + '</div></div>' +
        '</section><div class="quick-actions quiet">' + actions + '</div>';
    }

    const chip = nextAt
      ? UI.t(locale, 'nextChime') + ' · ' + UI.t(locale, 'intervalEvery', { count: state.schedule.intervalMinutes })
      : UI.t(locale, 'scheduleOff');
    const stripLeft = nextAt
      ? '<div><div class="strip-label">' + esc(UI.t(locale, 'nextChime')) + '</div><div class="strip-value">' + esc(UI.timeText(nextAt, state.settings, locale)) + '</div></div>' +
        '<div style="text-align:right"><div class="strip-label">' + esc(UI.t(locale, 'remaining')) + '</div><div class="strip-value num">' + esc(Time.formatCountdown(nextAt - now.getTime(), locale)) + '</div></div>'
      : '<div><div class="strip-label">' + esc(UI.t(locale, 'nextChime')) + '</div><div class="strip-value">' + esc(UI.t(locale, 'noNext')) + '</div></div><span class="hero-chip">' + esc(UI.t(locale, 'scheduleOff')) + '</span>';

    return '<section class="popup-hero active">' +
      '<div class="hero-top"><span class="hero-kicker">' + esc(UI.t(locale, 'now')) + '</span><span class="hero-chip" title="' + esc(chip) + '">' + esc(chip) + '</span></div>' +
      '<div class="hero-clock-row"><div class="clock-wrap">' + timeHtml + (dateText ? '<div class="clock-date">' + esc(dateText) + '</div>' : '') + '</div><div class="hero-symbol">' + Icons.icon(periodNow ? 'sun' : 'moon', 26) + '</div></div>' +
      '<div class="hero-strip">' + stripLeft + '</div></section>' +
      '<div class="quick-actions"><button class="quick-btn primary" data-action="speak-now">' + Icons.icon('volume', 16) + esc(UI.t(locale, 'speakNow')) + '</button>' +
      '<button class="quick-btn" data-action="mute-1h">' + Icons.icon('pause', 16) + esc(UI.t(locale, 'mute1h')) + '</button></div>';
  }

  function renderReminders(now) {
    currentEvents = collectTodayEvents(now.getTime());
    const pending = currentEvents.length;
    let rows;
    if (!pending) {
      rows = '<div class="empty-reminders"><span class="empty-icon">' + Icons.icon('coffee', 16) + '</span><div><b>' + esc(UI.t(locale, 'noTodayTitle')) + '</b><span>' + esc(UI.t(locale, 'noTodayDesc')) + '</span></div></div>';
    } else {
      rows = currentEvents.slice(0, 2).map(function rowFor(event) {
        return '<div class="reminder-row" data-event-id="' + esc(event.id) + '">' +
          '<div class="reminder-time"><b>' + esc(UI.timeText(event.at, state.settings, locale)) + '</b><span>' + esc(UI.relativeShort(event.at, now.getTime(), locale)) + '</span></div>' +
          '<i class="reminder-color ' + esc(event.color || 'coral') + '"></i>' +
          '<div class="reminder-copy"><b>' + esc(event.title || UI.t(locale, 'reminderDefaultTitle')) + '</b><span>' + esc(UI.channelList(event.channels, locale)) + '</span></div>' +
          '<button class="check-ring" data-action="complete" data-event-id="' + esc(event.id) + '" title="' + esc(UI.t(locale, 'statusDone')) + '" aria-label="' + esc(UI.t(locale, 'statusDone')) + '">' + Icons.icon('check', 13) + '</button></div>';
      }).join('');
    }
    const countText = pending ? UI.t(locale, 'pendingCount', { count: pending }) : UI.t(locale, 'allGood');
    return '<div class="section-head"><h3>' + esc(UI.t(locale, 'todayReminders')) + '<span>' + esc(countText) + '</span></h3>' +
      '<button class="section-link" data-action="open-options" data-hash="reminders">' + esc(UI.t(locale, 'viewAll')) + Icons.icon('chevronRight', 12) + '</button></div>' +
      '<div class="reminder-list">' + rows + '</div>';
  }

  function renderFooter() {
    const voiceText = state.schedule.fallbackOnVoiceFailure !== false ? UI.t(locale, 'voiceFallback') : UI.t(locale, 'voiceOk');
    const notifyText = meta.notificationPermission === 'denied' ? UI.t(locale, 'notifyOff') : UI.t(locale, 'notifyOn');
    return '<footer class="popup-footer">' +
      '<span class="footer-status"><i class="dot"></i>' + esc(voiceText) + '</span><i class="footer-sep"></i>' +
      '<span class="footer-status">' + Icons.icon('bell', 11) + esc(notifyText) + '</span><i class="footer-sep"></i>' +
      '<span class="footer-status">' + Icons.icon('shield', 11) + esc(UI.t(locale, 'localOnly')) + '</span></footer>';
  }

  function render() {
    if (!state) {
      app.innerHTML = '<div style="display:grid;place-items:center;height:540px;color:var(--muted);font-size:13px">' + esc(UI.t(locale, 'loading')) + '</div>';
      return;
    }
    const now = new Date();
    const quiet = Time.getQuietStatus(state, now.getTime());
    const pill = quiet.quiet
      ? '<span class="pill warn"><i class="dot warn"></i>' + esc(UI.t(locale, 'muted')) + '</span>'
      : '<span class="pill good"><i class="dot"></i>' + esc(UI.t(locale, 'running')) + '</span>';
    app.innerHTML =
      '<header class="popup-topbar">' + UI.brandHtml(locale) +
      '<div class="popup-top-actions">' + pill + '<button class="icon-btn" data-action="open-options" data-hash="overview" aria-label="' + esc(UI.t(locale, 'navOverview')) + '">' + Icons.icon('gear', 18) + '</button></div></header>' +
      renderHero(now) +
      renderReminders(now) +
      UI.sponsorPopupHtml(locale) +
      renderFooter();
  }

  async function refreshState() {
    try {
      const response = await UI.sendMessage({ type: 'GET_STATE' });
      state = response.state;
      meta = response.meta || meta;
      locale = UI.getUiLocale(state.settings);
      render();
    } catch (error) {
      if (!state) {
        app.innerHTML = '<div style="padding:30px;color:#8B4A43;font-size:13px">' + esc(friendlyError(error)) + '</div>';
      }
    }
  }

  function applyNewState(nextState) {
    if (!nextState) return;
    state = nextState;
    locale = UI.getUiLocale(state.settings);
    render();
  }

  async function handleAction(action, button) {
    if (loading) return;
    loading = true;
    if (button) button.disabled = true;
    try {
      if (action === 'open-options') {
        UI.openOptionsHash(button && button.getAttribute('data-hash'));
        window.close();
        return;
      }
      if (action === 'speak-now') {
        const response = await UI.sendMessage({ type: 'SPEAK_NOW' });
        applyNewState(response.state);
        const result = response.result || {};
        if (result.outcome === 'success') UI.showToast(UI.t(locale, 'toastAnnounced'), 'success');
        else if (result.outcome === 'fallback') UI.showToast(UI.t(locale, 'outcomeFallback'), 'warn');
        else if (result.outcome === 'skipped_quiet') UI.showToast(UI.t(locale, 'quietSkippedReason', { reason: quietReasonLabel(result.reason), time: UI.timeText(result.until || Date.now(), state.settings, locale) }), 'warn');
        else if (result.outcome === 'skipped_channels') UI.showToast(UI.t(locale, 'channelsNone'), 'warn');
        else UI.showToast(UI.t(locale, 'toastAnnounceFailed'), 'error');
        return;
      }
      if (action === 'mute-1h') {
        const response = await UI.sendMessage({ type: 'MUTE', kind: 'minutes', minutes: 60 });
        applyNewState(response.state);
        UI.showToast(UI.t(locale, 'toastMuted', { time: UI.timeText(response.state.runtime.activeMute.until, state.settings, locale) }), 'success');
        return;
      }
      if (action === 'unmute') {
        const response = await UI.sendMessage({ type: 'UNMUTE' });
        applyNewState(response.state);
        UI.showToast(UI.t(locale, 'toastRecovered'), 'success');
        return;
      }
      if (action === 'complete') {
        const eventId = button && button.getAttribute('data-event-id');
        const event = currentEvents.find(function find(item) { return item.id === eventId; });
        if (!event) return;
        const response = await UI.sendMessage({
          type: 'COMPLETE_OCCURRENCE', eventId: event.id, kind: event.kind, at: event.at,
          title: event.title, channels: event.channels
        });
        applyNewState(response.state);
        UI.showToast(UI.t(locale, 'outcomeCompleted'), 'success');
      }
    } catch (error) {
      UI.showToast(friendlyError(error), 'error');
    } finally {
      loading = false;
      if (button && button.isConnected) button.disabled = false;
    }
  }

  document.addEventListener('click', function onClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    handleAction(button.getAttribute('data-action'), button);
  });

  chrome.storage.onChanged.addListener(function onStorageChanged(changes, area) {
    if (area !== 'local' || !changes[Constants.STORAGE_KEY] || !changes[Constants.STORAGE_KEY].newValue) return;
    applyNewState(changes[Constants.STORAGE_KEY].newValue);
  });

  refreshState();
  setInterval(render, 1000);
  setInterval(refreshState, 30000);
})();
