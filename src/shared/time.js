(function initTime(root) {
  'use strict';

  const Constants = root.TickTalk && root.TickTalk.Constants
    ? root.TickTalk.Constants
    : (typeof require === 'function' ? require('./constants.js') : null);

  const DAY_MS = 24 * 60 * 60 * 1000;
  const MINUTE_MS = 60 * 1000;

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function clamp(value, min, max) {
    const num = Number(value);
    if (!Number.isFinite(num)) return min;
    return Math.min(max, Math.max(min, num));
  }

  function isValidTimeString(value) {
    if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) return false;
    const [h, m] = value.split(':').map(Number);
    return h >= 0 && h <= 23 && m >= 0 && m <= 59;
  }

  function toMinutes(value) {
    if (!isValidTimeString(value)) return 0;
    const [h, m] = value.split(':').map(Number);
    return h * 60 + m;
  }

  function fromMinutes(total) {
    const normalized = ((Math.round(total) % 1440) + 1440) % 1440;
    return pad2(Math.floor(normalized / 60)) + ':' + pad2(normalized % 60);
  }

  function toDate(value) {
    if (value instanceof Date) return new Date(value.getTime());
    if (typeof value === 'number' && Number.isFinite(value)) return new Date(value);
    if (typeof value === 'string' && value.trim()) {
      const parsed = new Date(value);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }

  function toTimestamp(value) {
    return toDate(value).getTime();
  }

  function dateKey(dateInput) {
    const date = toDate(dateInput);
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function parseDateKey(key) {
    if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
    const [y, m, d] = key.split('-').map(Number);
    const date = new Date(y, m - 1, d, 0, 0, 0, 0);
    if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
    return date;
  }

  function localDateTime(dateOrKey, timeString) {
    const base = typeof dateOrKey === 'string' ? parseDateKey(dateOrKey) : toDate(dateOrKey);
    if (!base || !isValidTimeString(timeString)) return null;
    const [h, m] = timeString.split(':').map(Number);
    return new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, m, 0, 0);
  }

  function startOfDay(dateInput) {
    const date = toDate(dateInput);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
  }

  function endOfDay(dateInput) {
    const date = toDate(dateInput);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 0, 0, 0, 0);
  }

  function addDays(dateInput, days) {
    const date = toDate(dateInput);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + Number(days || 0), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
  }

  function dayStartPlusMinutes(dateInput, totalMinutes) {
    const date = toDate(dateInput);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, totalMinutes, 0, 0);
  }

  function weekdayMon(dateInput) {
    const day = toDate(dateInput).getDay();
    return day === 0 ? 7 : day;
  }

  function weekdayName(dateInput, locale, short) {
    const day = toDate(dateInput).getDay();
    if (locale === 'zh_CN') return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][day];
    return short ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day] : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day];
  }

  function monthName(monthIndex, locale) {
    if (locale === 'zh_CN') return String(monthIndex + 1);
    return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][monthIndex];
  }

  function formatLongDate(dateInput, locale) {
    const date = toDate(dateInput);
    if (locale === 'zh_CN') return date.getMonth() + 1 + '月' + date.getDate() + '日';
    return monthName(date.getMonth(), locale) + ' ' + date.getDate();
  }

  function formatLongDateWithWeekday(dateInput, locale) {
    return formatLongDate(dateInput, locale) + ' · ' + weekdayName(dateInput, locale, true);
  }

  function periodKey(dateInput) {
    const hour = toDate(dateInput).getHours();
    if (hour < 5) return 'night';
    if (hour < 9) return 'morning';
    if (hour < 12) return 'forenoon';
    if (hour < 14) return 'noon';
    if (hour < 18) return 'afternoon';
    if (hour < 23) return 'evening';
    return 'night';
  }

  function periodLabel(dateInput, locale) {
    const key = periodKey(dateInput);
    const zh = { night: '凌晨', morning: '早上', forenoon: '上午', noon: '中午', afternoon: '下午', evening: '晚上' };
    const en = { night: 'at night', morning: 'in the morning', forenoon: 'in the morning', noon: 'at noon', afternoon: 'in the afternoon', evening: 'in the evening' };
    return (locale === 'zh_CN' ? zh : en)[key] || '';
  }

  function formatTimeLabel(dateInput, settings, locale) {
    const date = toDate(dateInput);
    const timeFormat = settings && settings.timeFormat === '12' ? '12' : '24';
    const minute = pad2(date.getMinutes());
    if (timeFormat === '24') return pad2(date.getHours()) + ':' + minute;
    const suffix = date.getHours() < 12 ? (locale === 'zh_CN' ? '上午' : 'AM') : (locale === 'zh_CN' ? '下午' : 'PM');
    let hour = date.getHours() % 12;
    if (hour === 0) hour = 12;
    return suffix + (locale === 'zh_CN' ? ' ' : ' ') + hour + ':' + minute;
  }

  function formatClockParts(dateInput, settings, locale) {
    const date = toDate(dateInput);
    const twelve = settings && settings.timeFormat === '12';
    const rawHour = date.getHours();
    let hour = twelve ? rawHour % 12 || 12 : rawHour;
    return {
      hour: twelve ? String(hour) : pad2(hour),
      minute: pad2(date.getMinutes()),
      second: pad2(date.getSeconds()),
      suffix: twelve ? (rawHour < 12 ? (locale === 'zh_CN' ? '上午' : 'AM') : (locale === 'zh_CN' ? '下午' : 'PM')) : ''
    };
  }

  function substituteTemplate(template, dateInput, locale) {
    const date = toDate(dateInput);
    const values = {
      time: formatTimeLabel(date, { timeFormat: '24' }, 'zh_CN'),
      period: periodLabel(date, locale),
      date: locale === 'zh_CN'
        ? (date.getMonth() + 1) + '月' + date.getDate() + '日'
        : formatLongDate(date, locale),
      weekday: weekdayName(date, locale, false)
    };
    const source = typeof template === 'string' && template.trim() ? template : '{time}';
    return source.replace(/\{(time|period|date|weekday)\}/g, function replace(match, key) {
      return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : match;
    });
  }

  function windowForDate(dayInput, start, end) {
    const day = startOfDay(dayInput);
    const startMinutes = toMinutes(start);
    const endMinutes = toMinutes(end);
    let ws;
    let we;
    if (startMinutes === endMinutes) {
      ws = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0, 0);
      we = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, 0, 0, 0, 0);
    } else if (startMinutes < endMinutes) {
      ws = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(startMinutes / 60), startMinutes % 60, 0, 0);
      we = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(endMinutes / 60), endMinutes % 60, 0, 0);
    } else {
      ws = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(startMinutes / 60), startMinutes % 60, 0, 0);
      we = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, Math.floor(endMinutes / 60), endMinutes % 60, 0, 0);
    }
    return { start: ws, end: we, startMinutes, endMinutes };
  }

  function sanitizeWeekdayList(list, fallback) {
    if (!Array.isArray(list)) return fallback.slice();
    const unique = Array.from(new Set(list.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 7))).sort((a, b) => a - b);
    return unique.length ? unique : fallback.slice();
  }

  function nextPeriodicFire(schedule, nowInput) {
    if (!schedule || !schedule.enabled) return null;
    const interval = clamp(Math.round(Number(schedule.intervalMinutes) || 30), 1, 720);
    const weekdays = sanitizeWeekdayList(schedule.weekdays, [1, 2, 3, 4, 5]);
    const now = toDate(nowInput);
    const nowMs = now.getTime();
    const start = isValidTimeString(schedule.start) ? schedule.start : '00:00';
    const end = isValidTimeString(schedule.end) ? schedule.end : '23:59';
    const alignment = schedule.alignment === 'fromEnabled' ? 'fromEnabled' : 'clock';
    const anchorMs = Number.isFinite(Number(schedule.anchorAt)) ? Number(schedule.anchorAt) : nowMs;
    const stepMs = interval * MINUTE_MS;
    const firstDay = addDays(startOfDay(now), -1);

    for (let offset = 0; offset <= 15; offset += 1) {
      const day = addDays(firstDay, offset);
      if (!weekdays.includes(weekdayMon(day))) continue;
      const win = windowForDate(day, start, end);
      const wsMs = win.start.getTime();
      const weMs = win.end.getTime();
      if (weMs <= nowMs) continue;

      if (alignment === 'clock') {
        let firstMinute = Math.ceil(win.startMinutes / interval) * interval;
        if (win.startMinutes === win.endMinutes) firstMinute = 0;
        for (let minute = firstMinute; minute < 1440 + win.endMinutes || (!(win.startMinutes > win.endMinutes) && minute < win.endMinutes); minute += interval) {
          const candidate = dayStartPlusMinutes(day, minute);
          const candidateMs = candidate.getTime();
          if (candidateMs < wsMs) continue;
          if (candidateMs >= weMs) break;
          if (candidateMs > nowMs) return candidateMs;
        }
      } else {
        let candidateMs = anchorMs + Math.ceil((wsMs - anchorMs) / stepMs) * stepMs;
        if (candidateMs < wsMs) candidateMs += stepMs;
        for (; candidateMs < weMs; candidateMs += stepMs) {
          if (candidateMs > nowMs) return candidateMs;
        }
      }
    }
    return null;
  }

  function sanitizeTimeList(times, fallback) {
    const source = Array.isArray(times) ? times : [];
    const unique = Array.from(new Set(source.filter(isValidTimeString))).sort();
    return unique.length ? unique : [isValidTimeString(fallback) ? fallback : '09:00'];
  }

  function reminderWindowAt(reminder, day) {
    return windowForDate(day, reminder.start || '00:00', reminder.end || '23:59');
  }

  function computeNextReminderAfter(reminder, cursorMs) {
    if (!reminder || reminder.enabled === false || !reminder.id) return null;
    const now = new Date(cursorMs);
    const type = Constants.REMINDER_TYPES.includes(reminder.type) ? reminder.type : 'daily';

    if (type === 'once') {
      const times = sanitizeTimeList(reminder.times, '09:00');
      let best = null;
      for (const time of times) {
        const candidate = localDateTime(reminder.date || dateKey(now), time);
        if (candidate && candidate.getTime() > cursorMs && (best === null || candidate.getTime() < best)) best = candidate.getTime();
      }
      if (best === null) return null;
      return { kind: 'reminder', id: 'rem:' + reminder.id + ':' + best, reminderId: reminder.id, at: best, occurrenceKey: dateKey(best) + '-' + fromMinutes(new Date(best).getHours() * 60 + new Date(best).getMinutes()) };
    }

    if (type === 'interval') {
      const interval = clamp(Math.round(Number(reminder.intervalMinutes) || 30), 1, 720);
      const baseDay = addDays(startOfDay(now), -1);
      for (let offset = 0; offset <= 8; offset += 1) {
        const day = addDays(baseDay, offset);
        const win = reminderWindowAt(reminder, day);
        const wsMs = win.start.getTime();
        const weMs = win.end.getTime();
        if (weMs <= cursorMs) continue;
        let candidate = wsMs + Math.ceil((cursorMs + 1 - wsMs) / (interval * MINUTE_MS)) * interval * MINUTE_MS;
        if (candidate < wsMs) candidate = wsMs;
        if (candidate < weMs) {
          return { kind: 'reminder', id: 'rem:' + reminder.id + ':' + candidate, reminderId: reminder.id, at: candidate, occurrenceKey: dateKey(candidate) + '-' + fromMinutes(new Date(candidate).getHours() * 60 + new Date(candidate).getMinutes()) };
        }
      }
      return null;
    }

    const times = sanitizeTimeList(reminder.times, '09:00');
    let weekdays;
    if (type === 'daily') weekdays = [1, 2, 3, 4, 5, 6, 7];
    else if (type === 'weekdays') weekdays = sanitizeWeekdayList(reminder.weekdays && reminder.weekdays.length ? reminder.weekdays : [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]);
    else weekdays = sanitizeWeekdayList(reminder.weekdays, [weekdayMon(now)]);

    const baseDay = startOfDay(now);
    for (let offset = 0; offset <= 8; offset += 1) {
      const day = addDays(baseDay, offset);
      if (!weekdays.includes(weekdayMon(day))) continue;
      for (const time of times) {
        const candidate = localDateTime(day, time);
        if (candidate && candidate.getTime() > cursorMs) {
          const at = candidate.getTime();
          return { kind: 'reminder', id: 'rem:' + reminder.id + ':' + at, reminderId: reminder.id, at, occurrenceKey: dateKey(at) + '-' + time };
        }
      }
    }
    return null;
  }

  function computeNextReminderEvent(reminder, nowInput, excludeIds) {
    const exclude = excludeIds instanceof Set ? excludeIds : new Set();
    let cursor = toTimestamp(nowInput);
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const event = computeNextReminderAfter(reminder, cursor);
      if (!event) return null;
      if (!exclude.has(event.id)) return event;
      cursor = event.at;
    }
    return null;
  }

  function listReminderOccurrences(reminder, fromInput, toInput, limit) {
    const from = toTimestamp(fromInput);
    const to = toTimestamp(toInput);
    const max = clamp(limit || 32, 1, 200);
    const out = [];
    let cursor = from - 1;
    for (let i = 0; i < max; i += 1) {
      const event = computeNextReminderAfter(reminder, cursor);
      if (!event || event.at >= to) break;
      if (event.at >= from) out.push(event);
      cursor = event.at;
    }
    return out;
  }

  function getSnoozeEvent(snooze) {
    if (!snooze || !snooze.id || !Number.isFinite(Number(snooze.dueAt))) return null;
    return {
      kind: 'snooze',
      id: 'snooze:' + snooze.id,
      reminderId: snooze.reminderId || null,
      at: Number(snooze.dueAt),
      occurrenceKey: 'snooze-' + snooze.id,
      snoozeId: snooze.id
    };
  }

  function findNextEvent(state, nowInput, excludeIds) {
    const exclude = excludeIds instanceof Set ? excludeIds : new Set();
    const nowMs = toTimestamp(nowInput);
    const candidates = [];
    const schedule = state && state.schedule;
    if (schedule && schedule.enabled) {
      let at = Number(schedule.nextFireAt) || null;
      const currentId = at ? 'schedule:' + at : null;
      if (!at || at <= nowMs || exclude.has(currentId)) at = nextPeriodicFire(schedule, new Date(nowMs));
      if (at) {
        const id = 'schedule:' + at;
        if (!exclude.has(id)) {
          const date = new Date(at);
          candidates.push({ kind: 'schedule', id, at, occurrenceKey: dateKey(date) + '-' + fromMinutes(date.getHours() * 60 + date.getMinutes()) });
        }
      }
    }
    for (const reminder of (state && state.reminders) || []) {
      const event = computeNextReminderEvent(reminder, nowMs, exclude);
      if (event) candidates.push(event);
    }
    for (const snooze of (state && state.snoozes) || []) {
      const event = getSnoozeEvent(snooze);
      if (event && event.at > nowMs && !exclude.has(event.id)) candidates.push(event);
    }
    if (!candidates.length) return null;
    candidates.sort(function byTime(a, b) {
      if (a.at !== b.at) return a.at - b.at;
      const rank = { schedule: 0, reminder: 1, snooze: 2 };
      return (rank[a.kind] || 9) - (rank[b.kind] || 9);
    });
    return candidates[0];
  }

  function quietWindows(quietHours, aroundInput) {
    if (!quietHours || !quietHours.enabled) return [];
    const around = toDate(aroundInput);
    const days = Array.isArray(quietHours.days) ? quietHours.days.map(Number).filter((n) => n >= 0 && n <= 6) : [];
    const windows = [];
    for (let offset = -1; offset <= 9; offset += 1) {
      const day = addDays(startOfDay(around), offset);
      if (quietHours.weekendAllDay && (day.getDay() === 0 || day.getDay() === 6)) {
        windows.push({ start: day.getTime(), end: addDays(day, 1).getTime() });
        continue;
      }
      if (!days.includes(day.getDay())) continue;
      const win = windowForDate(day, quietHours.start || '22:30', quietHours.end || '07:30');
      windows.push({ start: win.start.getTime(), end: win.end.getTime() });
    }
    windows.sort((a, b) => a.start - b.start);
    const merged = [];
    for (const win of windows) {
      const last = merged[merged.length - 1];
      if (last && win.start <= last.end) last.end = Math.max(last.end, win.end);
      else merged.push({ ...win });
    }
    return merged;
  }

  function quietHoursEndAt(quietHours, nowInput) {
    if (!quietHours || !quietHours.enabled) return null;
    const nowMs = toTimestamp(nowInput);
    const containing = quietWindows(quietHours, nowInput).filter((win) => win.start <= nowMs && nowMs < win.end);
    if (!containing.length) return null;
    return Math.max.apply(null, containing.map((win) => win.end));
  }

  function getQuietStatus(state, nowInput) {
    const nowMs = toTimestamp(nowInput);
    const runtime = state && state.runtime ? state.runtime : {};
    const mute = runtime.activeMute && Number(runtime.activeMute.until) > nowMs ? runtime.activeMute : null;
    const quietUntil = quietHoursEndAt(state && state.settings ? state.settings.quietHours : null, nowMs);
    if (mute) {
      const until = Math.max(Number(mute.until), quietUntil || 0);
      return {
        quiet: true,
        reason: quietUntil && quietUntil > Number(mute.until) ? 'mute_and_quiet_hours' : 'mute',
        until,
        muteUntil: Number(mute.until),
        quietUntil: quietUntil || null
      };
    }
    if (quietUntil) {
      return { quiet: true, reason: 'quiet_hours', until: quietUntil, muteUntil: null, quietUntil };
    }
    return { quiet: false, reason: null, until: null, muteUntil: null, quietUntil: null };
  }

  function computeMuteUntil(kind, nowInput, minutes) {
    const now = toDate(nowInput);
    const nowMs = now.getTime();
    if (kind === 'minutes') return nowMs + clamp(Number(minutes) || 60, 1, 1440) * MINUTE_MS;
    if (kind === 'morning') {
      let target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0, 0, 0);
      if (target.getTime() <= nowMs) target = addDays(target, 1);
      return target.getTime();
    }
    if (kind === 'until' && Number.isFinite(Number(minutes))) return Math.max(nowMs + 1000, Number(minutes));
    return nowMs + 60 * MINUTE_MS;
  }

  function formatCountdown(msInput, locale) {
    const ms = Math.max(0, Number(msInput) || 0);
    const totalSeconds = Math.ceil(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) return hours + ':' + pad2(minutes) + ':' + pad2(seconds);
    return pad2(minutes) + ':' + pad2(seconds);
  }

  function durationText(msInput, locale) {
    const ms = Math.max(0, Number(msInput) || 0);
    const totalMinutes = Math.ceil(ms / MINUTE_MS);
    if (totalMinutes < 1) return locale === 'zh_CN' ? '不到 1 分钟' : 'less than 1 min';
    if (totalMinutes < 60) return locale === 'zh_CN' ? totalMinutes + ' 分钟' : totalMinutes + ' min';
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (!minutes) return locale === 'zh_CN' ? hours + ' 小时' : hours + ' hr';
    return locale === 'zh_CN' ? hours + ' 小时 ' + minutes + ' 分钟' : hours + ' hr ' + minutes + ' min';
  }

  function relativeDayTime(timestamp, nowInput, locale) {
    const target = toDate(timestamp);
    const now = toDate(nowInput);
    const dayDiff = Math.round((startOfDay(target).getTime() - startOfDay(now).getTime()) / DAY_MS);
    const time = formatTimeLabel(target, { timeFormat: '24' }, locale);
    if (locale === 'zh_CN') {
      if (dayDiff === 0) return '今天 ' + time;
      if (dayDiff === 1) return '明天 ' + time;
      if (dayDiff === -1) return '昨天 ' + time;
      return formatLongDate(target, locale) + ' ' + time;
    }
    if (dayDiff === 0) return 'Today ' + time;
    if (dayDiff === 1) return 'Tomorrow ' + time;
    if (dayDiff === -1) return 'Yesterday ' + time;
    return formatLongDate(target, locale) + ' ' + time;
  }

  function hashString(value) {
    let hash = 2166136261;
    const text = String(value || '');
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  const api = Object.freeze({
    DAY_MS,
    MINUTE_MS,
    pad2,
    clamp,
    isValidTimeString,
    toMinutes,
    fromMinutes,
    toDate,
    toTimestamp,
    dateKey,
    parseDateKey,
    localDateTime,
    startOfDay,
    endOfDay,
    addDays,
    weekdayMon,
    weekdayName,
    formatLongDate,
    formatLongDateWithWeekday,
    periodKey,
    periodLabel,
    formatTimeLabel,
    formatClockParts,
    substituteTemplate,
    windowForDate,
    nextPeriodicFire,
    computeNextReminderAfter,
    computeNextReminderEvent,
    listReminderOccurrences,
    getSnoozeEvent,
    findNextEvent,
    quietWindows,
    quietHoursEndAt,
    getQuietStatus,
    computeMuteUntil,
    formatCountdown,
    durationText,
    relativeDayTime,
    hashString
  });

  root.TickTalk = root.TickTalk || {};
  root.TickTalk.Time = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
