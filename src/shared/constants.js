(function initConstants(root) {
  'use strict';

  const STORAGE_KEY = 'ticktalkState';
  const SCHEMA_VERSION = 1;
  const OVERDUE_GRACE_MS = 120000;
  const HISTORY_LIMIT = 100;
  const COMPLETION_LIMIT = 120;
  const NOTIFICATION_LIMIT = 40;
  const SNOOZE_LIMIT = 50;
  const SPONSOR_URL = 'https://cainiao-coupons.biggemedtech.com/';
  const COLORS = Object.freeze(['coral', 'green', 'blue', 'yellow', 'purple']);
  const CHANNEL_KEYS = Object.freeze(['voice', 'tone', 'notify']);
  const REMINDER_TYPES = Object.freeze(['once', 'daily', 'weekdays', 'weekly', 'interval']);

  function createDefaultState(nowInput) {
    const now = Number.isFinite(Number(nowInput)) ? Number(nowInput) : Date.now();
    return {
      schemaVersion: SCHEMA_VERSION,
      onboardingComplete: false,
      settings: {
        language: 'zh_CN',
        timeFormat: '24',
        showSeconds: true,
        voice: {
          voiceURI: '',
          rate: 1,
          pitch: 1,
          volume: 0.8
        },
        quietHours: {
          enabled: true,
          start: '22:30',
          end: '07:30',
          days: [0, 1, 2, 3, 4, 5, 6],
          weekendAllDay: false
        },
        display: {
          showDate: true
        }
      },
      schedule: {
        enabled: true,
        intervalMinutes: 30,
        alignment: 'clock',
        anchorAt: now,
        weekdays: [1, 2, 3, 4, 5],
        start: '08:00',
        end: '22:00',
        messageMode: 'phrase',
        template: '现在是 {time}，站起来活动一下，看看远处。',
        channels: {
          voice: true,
          tone: true,
          notify: true
        },
        respectQuiet: true,
        fallbackOnVoiceFailure: true,
        nextFireAt: null
      },
      reminders: [],
      snoozes: [],
      history: [],
      completions: {},
      runtime: {
        nextEvent: null,
        lastFireAt: null,
        lastOutcome: null,
        activeMute: null,
        notifications: {}
      }
    };
  }

  const api = Object.freeze({
    STORAGE_KEY,
    SCHEMA_VERSION,
    OVERDUE_GRACE_MS,
    HISTORY_LIMIT,
    COMPLETION_LIMIT,
    NOTIFICATION_LIMIT,
    SNOOZE_LIMIT,
    SPONSOR_URL,
    COLORS,
    CHANNEL_KEYS,
    REMINDER_TYPES,
    createDefaultState
  });

  root.TickTalk = root.TickTalk || {};
  root.TickTalk.Constants = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
