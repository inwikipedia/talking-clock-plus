(function () {
  'use strict';
  const { Time, UI, Constants, Icons } = window.TickTalk;
  const pages = (window.TickTalk.OptionPages = {});
  const app = () => window.TickTalk.OptionApp;
  const esc = UI.escapeHtml;
  const t = (key, vars) => app().t(key, vars);
  const label = (key, vars) => esc(t(key, vars));
  const time = (at) => UI.timeText(at, app().state.settings, app().locale);
  const when = (at) => Time.relativeDayTime(at, Date.now(), app().locale);
  const cap = (key) => key[0].toUpperCase() + key.slice(1);
  const btn = (action, key, cls = '', value = '') =>
    `<button type="button" class="btn ${cls}" data-action="${action}" data-value="${esc(value)}">${label(key)}</button>`;
  const link = (route, key) => `<a class="inline-link" href="#${route}" data-route="${route}">${label(key)}</a>`;
  const card = (title, body) =>
    `<section class="card settings-card form-stack"><h2>${label(title)}</h2>${body}</section>`;
  const grid = (left, right) =>
    `<div class="settings-grid">${left}<div class="settings-aside">${right}</div></div>`;
  const hint = (key) => `<p class="hint">${label(key)}</p>`;
  const save = () => btn('save', 'saveChanges', 'primary');
  let draft,
    owner,
    step = 1;
  function discard() {
    draft = owner = null;
    app().ui.pageDirty = false;
    step = 1;
  }
  function field(key, html) {
    return `<label class="tt-field"><span>${label(key)}</span>${html}</label>`;
  }
  function input(name, key, type = 'text', attrs = '') {
    return field(
      key,
      `<input class="field-input" type="${type}" data-input="${name}" value="${esc(name.split('.').reduce((obj, k) => obj[k], draft))}" required ${attrs}>`
    );
  }
  function select(name, key, options) {
    return field(
      key,
      `<select class="field-select" data-input="${name}">${UI.optionList(
        options.map(([value, k]) => ({ value, label: t(k) })),
        draft[name]
      )}</select>`
    );
  }
  function check(name, key, checked = draft[name]) {
    return `<label class="tt-check"><input type="checkbox" data-input="${name}" ${checked ? 'checked' : ''}>${label(key)}</label>`;
  }
  function message(name, key) {
    return (
      field(
        key,
        `<textarea class="field-textarea" data-input="${name}" maxlength="500" required>${esc(name.split('.').reduce((obj, k) => obj[k], draft))}</textarea>`
      ) + hint('templateHelp')
    );
  }
  function days(name) {
    return `<div class="tt-days">${[1, 2, 3, 4, 5, 6, 7]
      .map((day) => {
        const value = name === 'days' ? day % 7 : day;
        return `<label><input type="checkbox" data-input="${name}" value="${value}" ${draft[name].includes(value) ? 'checked' : ''}><span>${Time.weekdayName(new Date(2024, 0, day), app().locale, true)}</span></label>`;
      })
      .join('')}</div>`;
  }
  function channels() {
    return (
      '<div class="row wrap">' +
      Constants.CHANNEL_KEYS.map((k) => check('channels.' + k, 'channel' + cap(k), draft.channels[k])).join('') +
      '</div>'
    );
  }
  const windowFields = () =>
    '<div class="form-grid">' +
    input('start', 'windowStart', 'time') +
    input('end', 'windowEnd', 'time') +
    '</div>';
  const interval = () => input('intervalMinutes', 'intervalNMinutes', 'number', 'min="1" max="720"');
  function validate() {
    const invalid = document.querySelector('#options-content [data-input]:invalid');
    if (invalid) {
      invalid.reportValidity();
      return false;
    }
    if ((draft.days || draft.weekdays)?.length === 0 && (owner !== 'reminders' || draft.type === 'weekly')) {
      app().toast('errorReminderWeekday', 'error');
      return false;
    }
    if (draft.channels && !Object.values(draft.channels).some(Boolean)) {
      app().toast('errorReminderChannels', 'error');
      return false;
    }
    for (const key of ['title', 'message', 'template']) {
      if (draft[key] != null && !draft[key].trim() && draft.messageMode !== 'time') {
        app().toast(key === 'title' ? 'errorReminderTitle' : 'errorReminderMessage', 'error');
        return false;
      }
    }
    return true;
  }
  function edit(name, el, event, a) {
    if (name === 'search') {
      a.ui.reminderSearch = el.value;
      document.querySelector('#library').innerHTML = library(a);
      return;
    }
    if (name === 'phrase') {
      a.ui.voiceText = el.value;
      return;
    }
    if (name === 'days' || name === 'weekdays') {
      draft[name] = Array.from(document.querySelectorAll('[data-input="' + name + '"]:checked'), (node) =>
        Number(node.value)
      );
    } else {
      const [group, sub] = name.split('.');
      const obj = sub ? draft[group] : draft;
      obj[sub || group] =
        el.type === 'checkbox' ? el.checked : ['number', 'range'].includes(el.type) ? el.valueAsNumber : el.value;
      if (el.type === 'range') el.nextElementSibling.textContent = el.value;
    }
    a.ui.pageDirty = true;
    if (['type', 'messageMode'].includes(name)) a.rerender({ keepScroll: true });
    else a.tickLive();
  }
  async function commit(message, success = 'toastSaved') {
    const a = app();
    const route = a.route;
    const response = await a.send(message);
    if (route === a.route) {
      if (response.reminder) a.ui.selectedReminderId = response.reminder.id;
      discard();
      a.rerender();
    }
    a.toast(success);
  }
  function confirm(title, message, onConfirm) {
    app().openDialog({ title: t(title), message, tone: 'danger', onConfirm });
  }
  function register(route, initial, view, action, tick, after) {
    pages[route] = {
      render(a) {
        if (owner !== route || !a.ui.pageDirty) {
          owner = route;
          draft = structuredClone(initial(a));
        }
        return { title: t(route + 'Title'), subtitle: t(route + 'Subtitle'), ...view(a) };
      },
      input: edit,
      discard,
      tick,
      after,
      click(name, el, event, a) {
        return a.run(el, () => action(name, el.dataset.value, a));
      }
    };
  }
  function quietPanel(a) {
    const q = Time.getQuietStatus(a.state, Date.now());
    return (
      '<p class="quiet-readout">' +
      (q.quiet ? label('quietStatusActive', { time: when(q.until) }) : label('quietStatusIdle')) +
      '</p>' +
      '<div class="row wrap">' +
      btn('mute', 'mute30', '', '30') +
      btn('mute', 'mute1hShort', '', '60') +
      btn('mute', 'muteMorning', '', 'morning') +
      (q.muteUntil ? btn('recover', 'recoverNow', 'primary') : '') +
      '</div>'
    );
  }
  async function mute(name, value, a) {
    if (value === 'custom') {
      const el = document.querySelector('#minutes');
      if (!el.reportValidity()) return;
      value = el.value;
    }
    const result = await a.send(
      name === 'recover'
        ? { type: 'UNMUTE' }
        : { type: 'MUTE', kind: value === 'morning' ? 'morning' : 'minutes', minutes: Number(value) }
    );
    a.rerender();
    a.toast(result.activeMute ? 'quietApplied' : 'quietRecovered', 'success', {
      time: result.activeMute && when(result.activeMute.until)
    });
  }
  async function test(message, a) {
    const { result } = await a.send(message);
    if (message.type === 'TEST_VOICE')
      return a.toast(result.ok ? 'voiceTestOk' : 'voiceTestFailed', result.ok ? 'success' : 'error');
    a.showToast(UI.outcomeLabel(result.outcome, a.locale), result.outcome === 'success' ? 'success' : 'warn');
  }
  function upcoming(a) {
    const now = Date.now();
    const end = Time.addDays(Time.startOfDay(now), 1);
    return a.state.reminders
      .flatMap((r) => Time.listReminderOccurrences(r, now, end, 8).map((e) => ({ ...e, title: r.title })))
      .concat(
        a.state.snoozes
          .filter((s) => s.dueAt >= now && s.dueAt < end)
          .map((s) => ({ at: s.dueAt, title: s.title, id: 'snooze:' + s.id }))
      )
      .filter((e) => !a.state.completions[e.id])
      .sort((x, y) => x.at - y.at);
  }
  register(
    'overview',
    () => ({}),
    (a) => {
      const { schedule: s, runtime: r, onboardingComplete } = a.state;
      const now = Date.now();
      const next = s.nextFireAt;
      const items = upcoming(a).slice(0, 6);
      const status = Time.getQuietStatus(a.state, now).quiet ? 'muted' : s.enabled ? 'running' : 'scheduleOff';
      const hero = `<section class="card tt-hero"><div class="eyebrow">${Icons.icon('clock', 16)} ${label('nextPeriodic')}</div>
      <div class="next-time">${next ? esc(time(next)) : '—'}</div><div class="next-sub">${next ? esc(when(next)) : label('noNext')} <b id="countdown"></b></div>
      <div class="row wrap"><span class="dark-chip">${label('intervalEvery', { count: s.intervalMinutes })}</span>${esc(UI.channelList(s.channels, a.locale))}</div>
      <p>${r.lastFireAt ? label('lastFire', { time: when(r.lastFireAt), outcome: UI.outcomeLabel(r.lastOutcome, a.locale) }) : label('lastFireNone')}</p></section>`;
      const health = card(
        'statusTitle',
        [
          ['statusScheduler', s.enabled ? 'active' : 'inactive'],
          ['statusNotify', a.meta.notificationPermission === 'granted' ? 'notifyOn' : 'notifyOff'],
          ['fallbackTitle', s.fallbackOnVoiceFailure ? 'active' : 'inactive']
        ]
          .map(([k, v]) => '<div class="tt-line">' + label(k) + '<b>' + label(v) + '</b></div>')
          .join('') + link('data', 'viewDiagnostics')
      );
      const list = card(
        'todayRemindersTitle',
        items
          .map((e) => '<div class="tt-line"><b>' + esc(time(e.at)) + '</b>' + esc(e.title) + '</div>')
          .join('') || hint('noTodayTitle')
      );
      return {
        subtitle: t('overviewSubtitle', {
          date: Time.formatLongDateWithWeekday(now, a.locale),
          period: Time.periodLabel(now, a.locale),
          status: t(status)
        }),
        actions:
          (!onboardingComplete ? link('onboard', 'onboardCta') : '') + btn('test', 'testReminder', 'primary'),
        content: grid(
          '<div class="form-stack">' + hero + list + link('reminders', 'viewAll') + '</div>',
          health + card('quietCardTitle', quietPanel(a) + link('quiet', 'manageQuiet'))
        )
      };
    },
    (name, value, a) => (name === 'test' ? test({ type: 'SPEAK_NOW' }, a) : mute(name, value, a)),
    (root, a, now) => {
      const at = a.state.schedule.nextFireAt;
      root.querySelector('#countdown').textContent = at ? Time.formatCountdown(at - now, a.locale) : '';
    }
  );

  function scheduleText(a) {
    return Time.substituteTemplate(
      draft.messageMode === 'time' ? t('invalidToneText') : draft.template,
      Date.now(),
      a.locale
    );
  }
  register(
    'schedule',
    (a) => a.state.schedule,
    () => ({
      actions: save(),
      content: grid(
        card(
          'timeRules',
          check('enabled', 'navSchedule') +
            interval() +
            hint('intervalHint') +
            select('alignment', 'alignment', [
              ['clock', 'alignClock'],
              ['fromEnabled', 'alignFromNow']
            ]) +
            label('activeDays') +
            days('weekdays') +
            windowFields() +
            hint('crossMidnightHint') +
            '<strong id="next"></strong>'
        ),
        card(
          'messageTitle',
          select('messageMode', 'messageTitle', [
            ['time', 'onlyTime'],
            ['phrase', 'timeAndPhrase']
          ]) +
            (draft.messageMode === 'phrase' ? message('template', 'reminderMessage') : '') +
            channels() +
            check('respectQuiet', 'respectQuietTitle') +
            check('fallbackOnVoiceFailure', 'fallbackTitle') +
            '<div class="info-banner" id="sample"></div>' +
            btn('test', 'testVoice')
        )
      )
    }),
    (name, value, a) => {
      if (!validate()) return;
      return name === 'test'
        ? test({ type: 'TEST_VOICE', text: scheduleText(a) }, a)
        : commit({ type: 'SAVE_SCHEDULE', schedule: draft });
    },
    (root, a, now) => {
      const s = { ...draft };
      if (
        s.alignment !== a.state.schedule.alignment ||
        s.intervalMinutes !== a.state.schedule.intervalMinutes ||
        !a.state.schedule.enabled
      )
        s.anchorAt = now;
      const next = s.enabled && s.weekdays.length && s.start && s.end && Time.nextPeriodicFire(s, now);
      root.querySelector('#next').textContent = next
        ? t('nextAt', { time: when(next), countdown: Time.formatCountdown(next - now, a.locale) })
        : t('nextAtNone');
      root.querySelector('#sample').textContent = scheduleText(a);
    }
  );

  function newReminder(a) {
    return {
      title: '',
      type: 'daily',
      times: ['09:00'],
      date: Time.dateKey(Date.now()),
      weekdays: [1, 2, 3, 4, 5],
      start: '09:00',
      end: '18:00',
      intervalMinutes: 30,
      channels: { voice: true, tone: true, notify: true },
      message: a.t('defaultReminderMessage'),
      color: 'green',
      enabled: true,
      allowDuringQuiet: false,
      snoozeMinutes: 10
    };
  }
  function library(a) {
    const now = Date.now();
    const today = Time.startOfDay(now);
    const filter = a.ui.reminderFilter;
    return (
      a.state.reminders
        .filter((r) => {
          if (!r.title.toLowerCase().includes(a.ui.reminderSearch.trim().toLowerCase())) return false;
          if (filter === 'today') return Time.listReminderOccurrences(r, today, Time.addDays(today, 1), 1).length;
          return filter === 'all' || r.enabled === (filter === 'enabled');
        })
        .map((r) => {
          const next = Time.computeNextReminderEvent(r, now, new Set(Object.keys(a.state.completions)));
          return `<div class="reminder-card ${draft.id === r.id ? 'selected' : ''}">
        <span class="accent ${r.color}"></span><button class="tt-item" data-action="edit" data-value="${esc(r.id)}">
        <b>${esc(r.title)}</b><small>${label('repeat' + cap(r.type))} · ${next ? esc(when(next.at)) : label(r.enabled ? 'noNext' : 'disabled')}</small></button>
        ${btn('toggle', r.enabled ? 'enabled' : 'disabled', 'small', r.id)}</div>`;
        })
        .join('') || hint(a.state.reminders.length ? 'noSearchResults' : 'noRemindersDesc')
    );
  }
  function reminderFields() {
    if (draft.type === 'interval') return interval() + windowFields();
    const extra =
      draft.type === 'once' ? input('date', 'dateLabel', 'date') : draft.type === 'weekly' ? days('weekdays') : '';
    return (
      extra +
      draft.times
        .map(
          (_, i) =>
            '<div class="row">' +
            input('times.' + i, 'reminderTimes', 'time') +
            (draft.times.length > 1 ? btn('remove', 'delete', 'small', i) : '') +
            '</div>'
        )
        .join('') +
      btn('add', 'addTime', 'small')
    );
  }
  register(
    'reminders',
    (a) => a.state.reminders.find((r) => r.id === a.ui.selectedReminderId) || newReminder(a),
    (a) => {
      const all = a.state.reminders;
      const next = all
        .map((r) => Time.computeNextReminderEvent(r, Date.now(), new Set(Object.keys(a.state.completions))))
        .filter(Boolean)
        .sort((x, y) => x.at - y.at)[0];
      const filters = ['all', 'today', 'enabled', 'disabled']
        .map((k) => btn('filter', 'filter' + cap(k), a.ui.reminderFilter === k ? 'small primary' : 'small', k))
        .join('');
      return {
        subtitle: t('remindersSubtitle', {
          total: all.length,
          enabled: all.filter((r) => r.enabled).length,
          next: next
            ? t('remindersNextMeta', {
                time: when(next.at),
                relative: UI.relativeShort(next.at, Date.now(), a.locale)
              })
            : t('remindersNoNext')
        }),
        actions: btn('new', 'newReminder', 'primary'),
        content: grid(
          card(
            'navReminders',
            '<div class="row wrap">' +
              filters +
              '</div><input type="search" class="field-input" data-input="search" placeholder="' +
              label('searchPlaceholder') +
              '" value="' +
              esc(a.ui.reminderSearch) +
              '"><div class="form-stack" id="library">' +
              library(a) +
              '</div>'
          ),
          card(
            draft.id ? 'editorEdit' : 'editorCreate',
            input('title', 'reminderName', 'text', 'maxlength="80"') +
              check('enabled', 'enabled') +
              select(
                'type',
                'repeat',
                Constants.REMINDER_TYPES.map((k) => [k, 'repeat' + cap(k)])
              ) +
              reminderFields() +
              message('message', 'reminderMessage') +
              channels() +
              input('snoozeMinutes', 'snoozeLabel', 'number', 'min="1" max="120"') +
              check('allowDuringQuiet', 'allowQuietTitle') +
              '<div class="row wrap">' +
              label('colorLabel') +
              Constants.COLORS.map(
                (c) =>
                  `<input type="radio" name="color" aria-label="${c}" data-input="color" value="${c}" class="color-dot ${c}" ${draft.color === c ? 'checked' : ''}>`
              ).join('') +
              '</div>' +
              '<div class="row wrap">' +
              btn('save', 'saveReminder', 'primary') +
              btn('test', 'testReminder') +
              (draft.id ? btn('delete', 'deleteReminder', 'danger') : '') +
              '</div>'
          )
        )
      };
    },
    (name, value, a) => {
      if (name === 'edit' || name === 'new') {
        const open = () => {
          discard();
          a.ui.selectedReminderId = value || null;
          a.rerender();
          document.querySelector('[data-input="title"]').focus();
        };
        if (a.ui.pageDirty) return confirm('unsavedTitle', t('unsavedMessage'), open);
        return open();
      }
      if (name === 'filter') {
        a.ui.reminderFilter = value;
        return a.rerender();
      }
      if (name === 'toggle') {
        if (draft.id === value && a.ui.pageDirty) {
          draft.enabled = !draft.enabled;
          return a.rerender();
        }
        return a.send({ type: 'TOGGLE_REMINDER', id: value }).then(() => a.rerender());
      }
      if (name === 'delete') {
        const id = draft.id;
        return confirm('deleteReminder', t('confirmDeleteReminder', { title: draft.title }), () =>
          commit({ type: 'DELETE_REMINDER', id }, 'reminderDeleted')
        );
      }
      if (name === 'add' || name === 'remove') {
        if (name === 'add') draft.times.push('');
        else draft.times.splice(Number(value), 1);
        a.ui.pageDirty = true;
        return a.rerender({ keepScroll: true });
      }
      if (!validate()) return;
      const reminder = { ...draft };
      if (reminder.type === 'weekdays') reminder.weekdays = [1, 2, 3, 4, 5];
      if (name === 'test') return test({ type: 'TEST_REMINDER', reminder }, a);
      if (
        reminder.type === 'once' &&
        reminder.enabled &&
        !Time.computeNextReminderAfter({ ...reminder, id: 'check' }, Date.now())
      )
        return a.toast('errorReminderDate', 'error');
      return commit({ type: 'SAVE_REMINDER', reminder }, 'reminderSaved');
    }
  );

  function quietFields() {
    return (
      check('enabled', 'fixedQuiet') +
      windowFields() +
      hint('crossMidnightHint') +
      label('quietDays') +
      days('days') +
      check('weekendAllDay', 'weekendAllDay') +
      hint('quietSkipExplain')
    );
  }
  register(
    'quiet',
    (a) => a.state.settings.quietHours,
    (a) => ({
      actions: save(),
      content: grid(
        card('fixedQuiet', quietFields()),
        card(
          'tempMute',
          quietPanel(a) +
            field(
              'customMinutes',
              '<input type="number" id="minutes" class="field-input" min="1" max="1440" value="45" required>'
            ) +
            btn('mute', 'applyMute', '', 'custom') +
            hint('quietRecoveryNote')
        )
      )
    }),
    (name, value, a) =>
      name === 'save'
        ? validate() && commit({ type: 'UPDATE_QUIET', quietHours: draft }, 'quietSaved')
        : mute(name, value, a)
  );

  function language() {
    return (
      select('language', 'language', [
        ['auto', 'langAuto'],
        ['zh_CN', 'langZh'],
        ['en', 'langEn']
      ]) +
      select('timeFormat', 'timeFormat', [
        ['24', 'h24'],
        ['12', 'h12']
      ])
    );
  }
  register(
    'display',
    (a) => {
      const { language, timeFormat, showSeconds, display } = a.state.settings;
      return { language, timeFormat, showSeconds, showDate: display.showDate };
    },
    () => ({
      actions: save(),
      content: grid(
        card('onboardInterface', language() + check('showSeconds', 'showSeconds') + check('showDate', 'showDate')),
        '<section class="card tt-hero">' +
          label('displayPreview') +
          '<div class="preview-clock"></div><div class="preview-date"></div></section>'
      )
    }),
    () => {
      const { language, timeFormat, showSeconds, showDate } = draft;
      return commit(
        { type: 'UPDATE_DISPLAY', language, timeFormat, showSeconds, display: { showDate } },
        'displaySaved'
      );
    },
    (root, a, now) => {
      const locale = UI.getUiLocale(draft);
      const p = Time.formatClockParts(now, draft, locale);
      root.querySelector('.preview-clock').textContent =
        p.suffix + ' ' + p.hour + ':' + p.minute + (draft.showSeconds ? ':' + p.second : '');
      root.querySelector('.preview-date').textContent = draft.showDate
        ? Time.formatLongDateWithWeekday(now, locale)
        : '';
    }
  );

  function voiceFields(a) {
    const options = [{ value: '', label: t('voiceAuto') }].concat(
      (a.ui.voices || []).map((v) => ({ value: v.voiceURI, label: v.name + ' · ' + v.lang }))
    );
    if (!options.some((o) => o.value === draft.voiceURI))
      options.push({ value: draft.voiceURI, label: draft.voiceURI });
    return (
      field(
        'voiceSelect',
        '<select class="field-select" data-input="voiceURI">' +
          UI.optionList(options, draft.voiceURI) +
          '</select>'
      ) +
      hint(a.ui.voicesLoaded && !a.ui.voices?.length ? 'voicesEmpty' : 'voiceSelectHint') +
      btn('reload', 'voiceReload') +
      ['rate', 'pitch', 'volume']
        .map((k) =>
          field(
            'voice' + cap(k),
            `<div class="range-row"><input class="range" type="range" min="${k === 'rate' ? 0.5 : 0}" max="${k === 'volume' ? 1 : 2}" step="0.05" data-input="${k}" value="${draft[k]}"><output class="range-value">${draft[k]}</output></div>`
          )
        )
        .join('') +
      hint('voiceVolumeNote') +
      field(
        'testPhrase',
        '<textarea data-input="phrase" class="field-textarea">' +
          esc(a.ui.voiceText || t('testPhraseDefault')) +
          '</textarea>'
      ) +
      btn('test', 'testVoiceNow')
    );
  }
  async function scan(a) {
    a.ui.voicesLoaded = true;
    try {
      a.ui.voices = (await a.send({ type: 'GET_VOICES' })).voices;
    } catch {
      a.ui.voices = [];
    }
    if (document.querySelector('[data-input="voiceURI"]')) a.rerender({ keepScroll: true });
  }
  function loadVoices(root, a) {
    if (!a.ui.voicesLoaded && root.querySelector('[data-input="voiceURI"]')) scan(a);
  }
  function voiceAction(name, value, a) {
    if (name === 'reload') return scan(a);
    if (name === 'test')
      return test({ type: 'TEST_VOICE', voice: draft, text: a.ui.voiceText || t('testPhraseDefault') }, a);
    return commit({ type: 'UPDATE_VOICE', voice: draft });
  }
  register(
    'voice',
    (a) => a.state.settings.voice,
    (a) => ({
      actions: save(),
      content: grid(
        card('voiceEngineTitle', voiceFields(a)),
        card(
          'privacyTitle',
          hint('voicePrivacyNote') + hint('onboardNotifyPermission') + link('data', 'viewDiagnostics')
        )
      )
    }),
    voiceAction,
    null,
    loadVoices
  );

  function history(a) {
    const records = a.state.history;
    return (
      records
        .slice(0, a.ui.historyExpanded ? records.length : 6)
        .map(
          (h) =>
            `<article class="history-item"><div class="tt-line"><b>${esc(h.title)}</b>${esc(UI.outcomeLabel(h.outcome, a.locale))}</div>
        <div class="history-meta">${esc(when(h.firedAt))} · ${label('historyAttempts', { count: Number(h.attempts) || 0 })}</div>
        ${h.error ? '<p class="history-error">' + esc(h.error) + '</p>' : ''}</article>`
        )
        .join('') +
        (records.length > 6 ? btn('expand', a.ui.historyExpanded ? 'historyCollapse' : 'historyExpand') : '') ||
      hint('noHistory')
    );
  }
  register(
    'data',
    () => ({}),
    (a) => ({
      content: grid(
        card('diagnosticsTitle', history(a) + btn('clear', 'clearHistory', 'danger')),
        card(
          'localFirstTitle',
          hint('localFirstDesc') +
            btn('export', 'exportData', 'primary') +
            hint('exportDesc') +
            btn('import', 'importData') +
            hint('importDesc') +
            btn('reset', 'resetDefaults', 'danger')
        ) +
          card(
            'privacyTitle',
            [
              'privacyLocal',
              'privacyStorage',
              'privacyNotify',
              'privacyOffscreen',
              'privacyHosts',
              'privacySponsor'
            ]
              .map(hint)
              .join('')
          )
      )
    }),
    async (name, value, a) => {
      if (name === 'expand') {
        a.ui.historyExpanded = !a.ui.historyExpanded;
        return a.rerender({ keepScroll: true });
      }
      if (name === 'clear')
        return confirm('clearHistory', t('clearHistoryConfirm'), () =>
          commit({ type: 'CLEAR_HISTORY' }, 'clearHistoryDone')
        );
      if (name === 'reset')
        return confirm('resetDefaults', t('resetConfirm'), () => commit({ type: 'RESET_DATA' }, 'resetSuccess'));
      if (name === 'import') return document.querySelector('#import-file').click();
      if (name === 'export') {
        const { text, filename } = await a.send({ type: 'EXPORT_DATA' });
        const anchor = document.createElement('a');
        anchor.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        anchor.download = filename;
        anchor.click();
        setTimeout(() => URL.revokeObjectURL(anchor.href), 10000);
        a.toast('toastExport');
      }
    }
  );
  pages.data.confirmImport = (a) => {
    const text = a.ui.pendingImportText;
    a.ui.pendingImportText = '';
    confirm('importData', t('importDesc'), async () => {
      try {
        await commit({ type: 'IMPORT_DATA', text }, 'importSuccess');
      } catch {
        a.toast('importError', 'error');
      }
    });
  };

  let setup;
  function setupStep() {
    return step === 1 ? setup.cadence : step === 2 ? setup.quietHours : setup.voice;
  }
  register(
    'onboard',
    (a) => {
      const { settings: s, schedule } = a.state;
      setup = {
        cadence: {
          language: s.language,
          timeFormat: s.timeFormat,
          intervalMinutes: schedule.intervalMinutes,
          enabled: true
        },
        quietHours: s.quietHours,
        voice: s.voice
      };
      return setupStep();
    },
    (a) => ({
      title: t('onboardStep' + step + 'Title'),
      subtitle: t('stepCount', { current: step, total: 3 }),
      content: grid(
        card(
          'onboardStep' + step + 'Title',
          hint('onboardStep' + step + 'Desc') +
            (step === 1
              ? language() + check('enabled', 'navSchedule') + interval()
              : step === 2
                ? quietFields()
                : voiceFields(a)) +
            '<div class="row wrap">' +
            (step > 1 ? btn('back', 'back') : '') +
            btn('continue', step === 3 ? 'finish' : 'continue', 'primary') +
            btn('skip', 'skip') +
            '</div>'
        ),
        card(
          'onboardCapabilitiesTitle',
          hint('onboardCapabilitySchedule') +
            hint('onboardCapabilityClosed') +
            hint('onboardCapabilityVolume') +
            hint('onboardNotifyPermission')
        )
      )
    }),
    async (name, value, a) => {
      if (name === 'test' || name === 'reload') return voiceAction(name, value, a);
      if (name === 'continue' && !validate()) return;
      if (name === 'skip' || (step === 3 && name === 'continue')) {
        setup.voice = draft;
        const { language, timeFormat, intervalMinutes, enabled } = setup.cadence;
        await a.send(
          name === 'skip'
            ? { type: 'COMPLETE_ONBOARDING' }
            : {
                type: 'COMPLETE_ONBOARDING',
                settings: { language, timeFormat, quietHours: setup.quietHours, voice: setup.voice },
                schedule: { intervalMinutes, enabled }
              }
        );
        discard();
        return a.navigate('overview');
      }
      setup[['', 'cadence', 'quietHours', 'voice'][step]] = draft;
      step += name === 'back' ? -1 : 1;
      draft = structuredClone(setupStep());
      a.ui.pageDirty = true;
      a.rerender();
    },
    null,
    loadVoices
  );
})();
