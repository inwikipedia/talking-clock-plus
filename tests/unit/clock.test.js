'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Constants = require('../../src/shared/constants');
const Time = require('../../src/shared/time');
const State = require('../../src/shared/state');
const { dictionaries } = require('../../src/shared/i18n');
const at = (day, h, m) => new Date(2026, 11, day, h, m).getTime();

test('clock alignment and enabled-time alignment', () => {
  const schedule = Constants.createDefaultState(at(28, 9, 7)).schedule;
  assert.equal(Time.nextPeriodicFire(schedule, at(28, 9, 7)), at(28, 9, 30));
  schedule.alignment = 'fromEnabled';
  assert.equal(Time.nextPeriodicFire(schedule, at(28, 9, 7)), at(28, 9, 37));
  schedule.enabled = false;
  assert.equal(Time.nextPeriodicFire(schedule, at(28, 9, 7)), null);
});

test('overnight quiet hours and temporary mute', () => {
  const state = Constants.createDefaultState();
  state.settings.quietHours.days = [1];
  assert.equal(Time.getQuietStatus(state, at(29, 1, 0)).until, at(29, 7, 30));
  state.runtime.activeMute = { until: at(29, 10, 0) };
  assert.equal(Time.getQuietStatus(state, at(29, 1, 0)).until, at(29, 10, 0));
  assert.equal(Time.getQuietStatus(state, at(29, 10, 0)).quiet, false);
});

test('weekly times are sorted, deduplicated and skipped after completion', () => {
  const r = State.sanitizeReminder(
    { type: 'weekly', weekdays: [1], times: ['15:10', '09:00', '15:10'] },
    0,
    Date.now()
  );
  const events = Time.listReminderOccurrences(r, at(28, 0, 0), at(29, 0, 0));
  assert.deepEqual(
    events.map((e) => e.at),
    [at(28, 9, 0), at(28, 15, 10)]
  );
  assert.equal(Time.computeNextReminderEvent(r, at(28, 0, 0), new Set([events[0].id])).at, at(28, 15, 10));
});

test('backup retains settings but omits temporary mute and notification IDs', () => {
  const state = Constants.createDefaultState();
  state.runtime.activeMute = { until: Date.now() + 1000 };
  state.runtime.notifications.secret = { createdAt: Date.now() };
  state.schedule.intervalMinutes = 17;
  const copy = State.parseBackup(State.buildBackup(state));
  assert.deepEqual(copy.runtime.notifications, {});
  assert.equal(copy.runtime.activeMute, null);
  assert.equal(copy.schedule.intervalMinutes, 17);
  assert.throws(() => State.parseBackup('{}'), /invalid_backup/);
});

test('both languages contain the same keys', () => {
  assert.deepEqual(Object.keys(dictionaries.zh_CN).sort(), Object.keys(dictionaries.en).sort());
});
