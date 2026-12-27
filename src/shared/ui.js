(function initUi(root) {
  'use strict';

  const Constants = root.TickTalk.Constants;
  const Time = root.TickTalk.Time;
  const I18n = root.TickTalk.I18n;
  const Icons = root.TickTalk.Icons;

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function qs(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function qsa(selector, scope) {
    return Array.from((scope || document).querySelectorAll(selector));
  }

  function getUiLocale(settings) {
    let chromeLanguage = '';
    try {
      if (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getUILanguage === 'function') chromeLanguage = chrome.i18n.getUILanguage();
    } catch (_) {}
    return I18n.resolveLocale(settings && settings.language, typeof navigator !== 'undefined' ? navigator.language : '', chromeLanguage);
  }

  function t(locale, key, vars) {
    return I18n.translate(locale, key, vars);
  }

  function brandHtml(locale, options) {
    const opts = options || {};
    const name = locale === 'zh_CN' ? '时语' : 'TickTalk';
    const sub = opts.compact ? '' : '<span class="brand-en">TICKTALK</span>';
    return '<div class="brand"><span class="brand-mark">' + Icons.brandMark() + '</span><span class="brand-copy"><span class="brand-name">' + escapeHtml(name) + '</span>' + sub + '</span></div>';
  }

  function sponsorPopupHtml(locale) {
    return '<a class="sponsor-popup" href="' + Constants.SPONSOR_URL + '" target="_blank" rel="noopener noreferrer" data-sponsor-link="popup" aria-label="' + escapeHtml(t(locale, 'sponsorPopupLabel')) + '">' +
      '<span class="sponsor-icon">' + Icons.icon('heart', 15) + '</span>' +
      '<span class="sponsor-popup-copy"><b><em>' + escapeHtml(t(locale, 'sponsorBadge')) + '</em>' + escapeHtml(t(locale, 'sponsorTitle')) + '</b><small>' + escapeHtml(locale === 'zh_CN' ? '明确赞助 · 点击后打开独立网站' : 'Clearly labelled sponsor · opens an independent site') + '</small></span>' +
      '<span class="sponsor-arrow">' + Icons.icon('external', 15) + '</span>' +
      '</a>';
  }

  function sponsorSidebarHtml(locale) {
    return '<a class="sidebar-sponsor" href="' + Constants.SPONSOR_URL + '" target="_blank" rel="noopener noreferrer" data-sponsor-link="options">' +
      '<span class="sidebar-sponsor-top"><span class="sponsor-badge">' + Icons.icon('heart', 11) + escapeHtml(t(locale, 'sponsorBadge')) + '</span>' + Icons.icon('external', 13) + '</span>' +
      '<b>' + escapeHtml(t(locale, 'sponsorSidebarTitle')) + ' · ' + escapeHtml(t(locale, 'sponsorTitle')) + '</b>' +
      '<span>' + escapeHtml(t(locale, 'sponsorSidebarDesc')) + '</span>' +
      '<small>' + escapeHtml(t(locale, 'sponsorDisclosure')) + '</small>' +
      '</a>';
  }

  function sponsorInlineHtml(locale) {
    return '<a class="sponsor-inline" href="' + Constants.SPONSOR_URL + '" target="_blank" rel="noopener noreferrer" data-sponsor-link="onboarding">' +
      '<span class="sponsor-badge">' + Icons.icon('heart', 11) + escapeHtml(t(locale, 'sponsorBadge')) + '</span>' +
      '<span>' + escapeHtml(t(locale, 'sponsorTitle')) + '</span>' +
      '<small>' + escapeHtml(t(locale, 'sponsorDisclosure')) + '</small>' +
      Icons.icon('external', 13) +
      '</a>';
  }

  function showToast(message, tone) {
    if (typeof document === 'undefined') return;
    let node = document.getElementById('tt-toast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'tt-toast';
      node.className = 'tt-toast';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      document.body.appendChild(node);
    }
    node.className = 'tt-toast show ' + (tone || 'success');
    node.textContent = message;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function hideToast() {
      node.className = 'tt-toast ' + (tone || 'success');
    }, 2800);
  }

  async function sendMessage(message) {
    if (typeof chrome === 'undefined' || !chrome.runtime || typeof chrome.runtime.sendMessage !== 'function') {
      throw new Error('Extension runtime is unavailable');
    }
    const response = await chrome.runtime.sendMessage(message);
    if (response && response.ok === false) throw new Error(response.error || 'Request failed');
    return response;
  }

  function timeText(timestamp, settings, locale) {
    return Time.formatTimeLabel(new Date(timestamp), settings || { timeFormat: '24' }, locale);
  }

  function relativeShort(timestamp, nowInput, locale) {
    const nowMs = Number(nowInput) || Date.now();
    const diff = Number(timestamp) - nowMs;
    if (diff <= 0) return locale === 'zh_CN' ? '即将' : 'Due';
    if (diff < 60 * 60 * 1000) {
      const minutes = Math.max(1, Math.round(diff / 60000));
      return locale === 'zh_CN' ? minutes + ' 分钟后' : 'in ' + minutes + ' min';
    }
    if (diff < 24 * 60 * 60 * 1000) {
      const hours = Math.round(diff / 3600000);
      return locale === 'zh_CN' ? hours + ' 小时后' : 'in ' + hours + ' hr';
    }
    return Time.relativeDayTime(timestamp, nowMs, locale);
  }

  function channelList(channels, locale) {
    const labels = [];
    if (channels && channels.voice) labels.push(t(locale, 'channelVoice'));
    if (channels && channels.tone) labels.push(t(locale, 'channelTone'));
    if (channels && channels.notify) labels.push(t(locale, 'channelNotify'));
    return labels.length ? labels.join(' + ') : t(locale, 'channelsNone');
  }

  function channelChips(channels, locale) {
    const items = [];
    if (channels && channels.voice) items.push(Icons.icon('volume', 11) + t(locale, 'channelVoice'));
    if (channels && channels.tone) items.push(Icons.icon('bell', 11) + t(locale, 'channelTone'));
    if (channels && channels.notify) items.push(Icons.icon('message', 11) + t(locale, 'channelNotify'));
    if (!items.length) return '<span class="meta-chip">' + escapeHtml(t(locale, 'channelsNone')) + '</span>';
    return items.map(function wrap(item) { return '<span class="meta-chip">' + item + '</span>'; }).join('');
  }

  function outcomeLabel(outcome, locale) {
    const map = {
      success: 'outcomeSuccess',
      fallback: 'outcomeFallback',
      skipped_quiet: 'outcomeSkippedQuiet',
      missed: 'outcomeMissed',
      failed: 'outcomeFailed',
      skipped_channels: 'outcomeSkippedChannels',
      completed: 'outcomeCompleted'
    };
    return t(locale, map[outcome] || 'outcomeFailed');
  }

  function outcomeTone(outcome) {
    if (outcome === 'success' || outcome === 'completed') return 'good';
    if (outcome === 'fallback') return 'warn';
    if (outcome === 'skipped_quiet' || outcome === 'missed' || outcome === 'skipped_channels') return 'neutral';
    return 'bad';
  }

  function openOptionsHash(hash) {
    const url = chrome.runtime.getURL('src/options/options.html' + (hash ? '#' + hash : ''));
    if (chrome.tabs && typeof chrome.tabs.create === 'function') {
      chrome.tabs.create({ url });
    } else if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    }
  }

  function optionList(items, selected) {
    return items.map(function option(item) {
      return '<option value="' + escapeHtml(item.value) + '"' + (String(item.value) === String(selected) ? ' selected' : '') + '>' + escapeHtml(item.label) + '</option>';
    }).join('');
  }

  const api = Object.freeze({
    escapeHtml,
    qs,
    qsa,
    getUiLocale,
    t,
    brandHtml,
    sponsorPopupHtml,
    sponsorSidebarHtml,
    sponsorInlineHtml,
    showToast,
    sendMessage,
    timeText,
    relativeShort,
    channelList,
    channelChips,
    outcomeLabel,
    outcomeTone,
    openOptionsHash,
    optionList
  });

  root.TickTalk = root.TickTalk || {};
  root.TickTalk.UI = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
