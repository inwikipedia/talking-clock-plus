(function initOptions() {
  'use strict';

  const Constants = window.TickTalk.Constants;
  const Time = window.TickTalk.Time;
  const I18n = window.TickTalk.I18n;
  const Icons = window.TickTalk.Icons;
  const UI = window.TickTalk.UI;
  const Pages = window.TickTalk.OptionPages || {};
  window.TickTalk.OptionPages = Pages;

  const ROUTES = ['overview', 'schedule', 'reminders', 'voice', 'quiet', 'display', 'data', 'onboard'];
  const appRoot = document.getElementById('options-app');
  const dialogRoot = document.getElementById('dialog-root');
  const importInput = document.getElementById('import-file');

  let state = null;
  let meta = { notificationPermission: 'unknown', version: '1.0.0', now: Date.now() };
  let locale = 'zh_CN';
  let route = 'overview';
  let dialogHandler = null;
  let dialogCancelHandler = null;
  let routeGuardBusy = false;
  let renderTimer = null;
  let toastTimer = null;

  const ui = {
    reminderFilter: 'all',
    reminderSearch: '',
    selectedReminderId: null,
    reminderDraft: null,
    reminderDirty: false,
    pageDirty: false,
    historyExpanded: false,
    voices: null,
    voicesLoaded: false,
    voicesError: null,
    voiceText: '',
    voiceBusy: false,
    statusMessage: null,
    pendingImportText: ''
  };

  function t(key, vars) { return UI.t(locale, key, vars); }
  function esc(value) { return UI.escapeHtml(value); }
  function icon(name, size, cls) { return Icons.icon(name, size, cls); }

  function friendlyError(error) {
    const raw = String(error && error.message ? error.message : error || '');
    const map = {
      offscreen_unavailable: 'offscreenUnavailable',
      voice_unsupported: 'voiceUnsupported',
      voice_no_voice: 'voiceNoVoice',
      notification_permission_denied: 'notificationPermissionDenied',
      reminder_not_found: 'selectReminderHint'
    };
    if (map[raw]) return t(map[raw]);
    return raw || t('toastFailed');
  }

  function normalizeRoute(hash) {
    const name = String(hash || '').replace(/^#/, '').split('?')[0];
    return ROUTES.includes(name) ? name : 'overview';
  }

  function setRoute(next, fromHash) {
    route = ROUTES.includes(next) ? next : 'overview';
    if (!fromHash && location.hash.replace(/^#/, '') !== route) {
      history.replaceState(null, '', '#' + route);
    }
    render();
  }

  function navigate(next) { requestRoute(next, false); }

  function requestRoute(next, fromHash) {
    const target = ROUTES.includes(next) ? next : 'overview';
    if (target === route) return;
    if (!ui.pageDirty) {
      setRoute(target, fromHash);
      return;
    }
    if (routeGuardBusy) return;
    const previous = route;
    if (fromHash) history.replaceState(null, '', '#' + previous);
    openDialog({
      title: t('unsavedTitle'),
      message: t('unsavedMessage'),
      cancelLabel: t('keepEditing'),
      confirmLabel: t('discardChanges'),
      tone: 'danger',
      onCancel: function restoreRouteHash() {
        history.replaceState(null, '', '#' + previous);
      },
      onConfirm: function discardAndNavigate() {
        const page = Pages[previous];
        if (page && typeof page.discard === 'function') page.discard(App);
        ui.pageDirty = false;
        ui.reminderDirty = false;
        routeGuardBusy = true;
        try {
          setRoute(target, false);
        } finally {
          routeGuardBusy = false;
        }
      }
    });
  }

  function isTyping() {
    const active = document.activeElement;
    if (!active) return false;
    const tag = active.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable;
  }

  function showToast(message, tone) {
    let node = document.getElementById('tt-toast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'tt-toast';
      node.className = 'tt-toast';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.className = 'tt-toast show ' + (tone || 'success');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.className = 'tt-toast ' + (tone || 'success'); }, 3000);
  }

  function toast(key, tone, vars) {
    const message = Object.prototype.hasOwnProperty.call(I18n.dictionaries.zh_CN, key) ? t(key, vars) : String(key);
    showToast(message, tone || 'success');
  }

  async function run(button, task) {
    if (button) {
      if (button.disabled) return null;
      button.disabled = true;
    }
    try {
      return await task();
    } catch (error) {
      showToast(friendlyError(error), 'error');
      return null;
    } finally {
      if (button && button.isConnected) button.disabled = false;
    }
  }

  async function send(message) {
    const response = await UI.sendMessage(message);
    if (response && response.state) applyState(response.state, { silent: true });
    return response;
  }

  function applyState(nextState, options) {
    if (!nextState) return;
    const opts = options || {};
    state = nextState;
    locale = UI.getUiLocale(state.settings);
    if (!opts.silent && route !== 'reminders') ui.reminderDirty = false;
    if (ui.selectedReminderId && !(state.reminders || []).some(function (r) { return r.id === ui.selectedReminderId; })) {
      ui.selectedReminderId = null;
      ui.reminderDraft = null;
      ui.reminderDirty = false;
    }
  }

  async function refreshState(options) {
    const opts = options || {};
    try {
      const response = await UI.sendMessage({ type: 'GET_STATE' });
      const previousLocale = locale;
      applyState(response.state, { silent: true });
      meta = Object.assign({}, meta, response.meta || {});
      if (!opts.noRender && !ui.pageDirty && (!opts.silent || previousLocale !== locale || !isTyping())) render();
    } catch (error) {
      if (!state) appRoot.innerHTML = '<div class="options-loading">' + esc(friendlyError(error)) + '</div>';
    }
  }

  function navItems() {
    const enabledCount = (state && state.reminders ? state.reminders.filter(function (r) { return r.enabled; }).length : 0);
    const items = [
      ['overview', 'navOverview', 'activity', ''],
      ['schedule', 'navSchedule', 'clock', ''],
      ['reminders', 'navReminders', 'list', String(enabledCount)],
      ['voice', 'navVoice', 'volume', ''],
      ['quiet', 'navQuiet', 'moon', ''],
      ['display', 'navDisplay', 'monitor', ''],
      ['data', 'navData', 'database', '']
    ];
    return items.map(function (item) {
      return '<a class="nav-item' + (route === item[0] ? ' active' : '') + '" href="#' + item[0] + '" data-route="' + item[0] + '">' +
        icon(item[2], 18) + '<span>' + esc(t(item[1])) + '</span>' +
        (item[3] ? '<span class="nav-badge">' + esc(item[3]) + '</span>' : '') + '</a>';
    }).join('');
  }

  function renderShell() {
    const sideSponsor = UI.sponsorSidebarHtml(locale);
    appRoot.innerHTML =
      '<div class="options-screen">' +
        '<aside class="sidebar">' +
          '<a class="brand" href="#overview" data-route="overview" aria-label="' + esc(t('appName')) + '">' + UI.brandHtml(locale) + '</a>' +
          '<nav class="nav-group" aria-label="' + esc(t('navCaption')) + '"><div class="nav-caption">' + esc(t('navCaption')) + '</div>' + navItems() + '</nav>' +
          '<a class="mobile-sponsor" href="' + Constants.SPONSOR_URL + '" target="_blank" rel="noopener noreferrer" data-sponsor-link="options-mobile" aria-label="' + esc(t('sponsorPopupLabel')) + '">' + icon('heart', 11) + esc(t('sponsorShort')) + ' · ' + esc(t('sponsorBadge')) + '</a>' +
          '<div class="sidebar-bottom">' +
            sideSponsor +
            '<div class="local-card"><div class="local-card-top"><i class="dot"></i>' + esc(t('sidebarLocalTitle')) + '</div><p>' + esc(t('sidebarLocalDesc')) + '</p><div class="tiny-icons"><span class="tiny-chip">' + icon('shield', 11) + esc(t('sidebarZeroTrack')) + '</span><span class="tiny-chip">' + icon('lock', 11) + esc(t('sidebarLocalStore')) + '</span></div></div>' +
            '<div class="version">' + esc(t('sidebarVersion', { version: meta.version || '1.0.0' })) + '</div>' +
          '</div>' +
        '</aside>' +
        '<main class="options-main"><header class="page-head" id="page-head"></header><div class="options-content" id="options-content"></div></main>' +
      '</div>';
  }

  function render() {
    if (!state) return;
    document.documentElement.lang = locale === 'zh_CN' ? 'zh-CN' : 'en';
    document.title = t('appName') + ' · ' + t(route === 'onboard' ? 'onboardCta' : 'nav' + route.charAt(0).toUpperCase() + route.slice(1));
    renderShell();
    const head = document.getElementById('page-head');
    const content = document.getElementById('options-content');
    const page = Pages[route];
    if (!page) {
      head.innerHTML = '<div class="page-title"><h1>' + esc(t('overviewTitle')) + '</h1></div>';
      content.innerHTML = '';
      return;
    }
    const view = page.render(App) || {};
    head.innerHTML =
      '<div class="page-title"><h1>' + esc(view.title || '') + '</h1>' +
      (view.subtitle ? '<p>' + esc(view.subtitle) + '</p>' : '') + '</div>' +
      '<div class="page-actions">' + (view.actions || '') + '</div>';
    content.innerHTML = view.content || '';
    if (typeof page.after === 'function') page.after(content, App);
    tickLive();
  }

  function rerender(options) {
    const opts = options || {};
    if (opts.keepScroll) {
      const main = document.querySelector('.options-main');
      const top = main ? main.scrollTop : 0;
      render();
      document.querySelector('.options-main').scrollTop = top;
    } else {
      render();
    }
  }

  function scheduleRender(delay) {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(function () { render(); }, delay || 0);
  }

  function openDialog(options) {
    dialogHandler = options.onConfirm || null;
    dialogCancelHandler = options.onCancel || null;
    const tone = options.tone === 'danger' ? 'danger' : '';
    dialogRoot.innerHTML =
      '<div class="dialog-backdrop" data-dialog-backdrop>' +
        '<div class="dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialog-title">' +
          '<div class="dialog-icon ' + tone + '">' + icon(options.tone === 'danger' ? 'warning' : (options.icon || 'info'), 20) + '</div>' +
          '<h2 id="dialog-title">' + esc(options.title || '') + '</h2>' +
          '<p>' + esc(options.message || '') + '</p>' +
          '<div class="dialog-actions">' +
            '<button class="btn" type="button" data-dialog-cancel>' + esc(options.cancelLabel || t('cancel')) + '</button>' +
            '<button class="btn ' + (options.tone === 'danger' ? 'danger solid' : 'primary') + '" type="button" data-dialog-confirm>' + esc(options.confirmLabel || t('confirm')) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    const focus = dialogRoot.querySelector('[data-dialog-confirm]');
    if (focus) focus.focus();
  }

  function closeDialog(runCancel) {
    const cancelHandler = dialogCancelHandler;
    dialogHandler = null;
    dialogCancelHandler = null;
    dialogRoot.innerHTML = '';
    if (runCancel && cancelHandler) cancelHandler();
  }

  function tickLive() {
    const page = Pages[route];
    if (!page || typeof page.tick !== 'function') return;
    const content = document.getElementById('options-content');
    if (content) page.tick(content, App, Date.now());
  }

  async function handleClick(event) {
    if (event.target.closest('[data-dialog-cancel]')) { closeDialog(true); return; }
    const backdrop = event.target.closest('[data-dialog-backdrop]');
    if (backdrop && event.target === backdrop) { closeDialog(true); return; }
    if (event.target.closest('[data-dialog-confirm]')) {
      const handler = dialogHandler;
      closeDialog(false);
      if (handler) await run(null, handler);
      return;
    }
    const routeEl = event.target.closest('a[data-route]');
    if (routeEl) {
      event.preventDefault();
      requestRoute(routeEl.getAttribute('data-route'), false);
      return;
    }
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const page = Pages[route];
    if (page && typeof page.click === 'function') {
      await page.click(actionEl.getAttribute('data-action'), actionEl, event, App);
    }
  }

  function handleChange(event) {
    const target = event.target.closest('[data-change]');
    if (!target) return;
    const page = Pages[route];
    if (page && typeof page.change === 'function') {
      page.change(target.getAttribute('data-change'), target, event, App);
    }
  }

  function handleInput(event) {
    const target = event.target.closest('[data-input]');
    if (!target) return;
    const page = Pages[route];
    if (page && typeof page.input === 'function') {
      page.input(target.getAttribute('data-input'), target, event, App);
    }
  }

  const App = {
    get state() { return state; },
    get meta() { return meta; },
    get locale() { return locale; },
    get route() { return route; },
    get ui() { return ui; },
    get Constants() { return Constants; },
    get Time() { return Time; },
    get UI() { return UI; },
    get Icons() { return Icons; },
    t: t,
    esc: esc,
    icon: icon,
    toast: toast,
    send: send,
    run: run,
    rerender: rerender,
    scheduleRender: scheduleRender,
    refreshState: refreshState,
    applyState: applyState,
    navigate: navigate,
    openDialog: openDialog,
    closeDialog: closeDialog,
    friendlyError: friendlyError,
    isTyping: isTyping,
    tickLive: tickLive,
    showToast: showToast
  };
  window.TickTalk.OptionApp = App;

  document.addEventListener('click', handleClick);
  document.addEventListener('change', handleChange);
  document.addEventListener('input', handleInput);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && dialogRoot.innerHTML) closeDialog(true);
  });

  window.addEventListener('hashchange', function () {
    const next = normalizeRoute(location.hash);
    if (next !== route) requestRoute(next, true);
  });

  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener(function (changes, area) {
      if (area !== 'local' || !changes[Constants.STORAGE_KEY] || !changes[Constants.STORAGE_KEY].newValue) return;
      if (ui.pageDirty || isTyping()) return;
      const previousLocale = locale;
      applyState(changes[Constants.STORAGE_KEY].newValue, { silent: true });
      if (!ui.pageDirty && (!isTyping() || previousLocale !== locale)) render();
    });
  }

  route = normalizeRoute(location.hash);
  refreshState({ noRender: false });
  setInterval(function () {
    if (!state || dialogRoot.innerHTML || isTyping()) return;
    tickLive();
  }, 1000);
  setInterval(function () {
    if (!state || dialogRoot.innerHTML || isTyping() || ui.pageDirty) return;
    refreshState({ silent: true, noRender: false });
  }, 30000);

  if (importInput) {
    importInput.addEventListener('change', async function () {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      try {
        ui.pendingImportText = await file.text();
        const dataPage = Pages.data;
        if (dataPage && dataPage.confirmImport) await dataPage.confirmImport(App);
        else if (route !== 'data') navigate('data');
      } catch (error) {
        showToast(friendlyError(error), 'error');
      } finally {
        importInput.value = '';
      }
    });
  }
})();
