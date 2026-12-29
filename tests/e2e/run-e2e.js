'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');

async function main() {
  const root = path.resolve(__dirname, '../..');
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    viewport: { width: 1280, height: 850 },
    args: ['--disable-extensions-except=' + root, '--load-extension=' + root]
  });
  const errors = [];
  context.on('weberror', (e) => {
    errors.push(String(e.error()));
    console.error(e.error());
  });
  context.setDefaultTimeout(6000);
  try {
    const worker = context.serviceWorkers()[0] || (await context.waitForEvent('serviceworker'));
    const base = new URL(worker.url()).host;
    const p =
      context.pages().find((page) => page.url().includes('#onboard')) ||
      (await context.waitForEvent('page', { predicate: (page) => page.url().includes('#onboard') }));
    const input = (k) => p.locator('[data-input="' + k + '"]');
    const click = (k) =>
      p
        .locator('[data-action="' + k + '"]')
        .first()
        .click();
    const go = async (k) => {
      await p.locator('nav [data-route="' + k + '"]').click();
      await p.waitForURL('**#' + k);
      await p.locator('#options-content .card').first().waitFor();
    };
    const state = () => p.evaluate(async () => (await chrome.storage.local.get('ticktalkState')).ticktalkState);
    const confirm = () => p.locator('[data-dialog-confirm]').click();
    const saved = () => p.waitForFunction(() => !window.TickTalk.OptionApp.ui.pageDirty);
    await input('intervalMinutes').fill('37');
    await click('continue');
    await input('start').fill('21:15');
    await click('continue');
    await input('voiceURI').waitFor();
    await click('continue');
    await p.waitForURL('**#overview');
    assert.equal((await state()).schedule.intervalMinutes, 37);
    assert.equal((await state()).settings.quietHours.start, '21:15');
    await go('schedule');
    await input('intervalMinutes').fill('17');
    await p.locator('nav [data-route="reminders"]').click();
    await p.locator('[data-dialog-cancel]').click();
    await click('save');
    await saved();
    assert.equal((await state()).schedule.intervalMinutes, 17);
    await go('reminders');
    await input('title').fill('Tea <break>');
    await input('type').selectOption('weekly');
    await click('add');
    await input('times.1').fill('15:10');
    await click('save');
    await saved();
    await click('edit');
    assert.deepEqual((await state()).reminders[0].times, ['09:00', '15:10']);
    await go('quiet');
    await click('mute');
    await click('recover');
    await p.waitForFunction(() => !window.TickTalk.OptionApp.state.runtime.activeMute);
    await go('voice');
    await input('volume').press('ArrowLeft');
    await click('save');
    await saved();
    await go('display');
    await input('language').selectOption('en');
    await click('save');
    await saved();
    await go('data');
    const [download] = await Promise.all([p.waitForEvent('download'), click('export')]);
    const buffer = await fs.readFile(await download.path());
    await click('reset');
    await confirm();
    await p.waitForFunction(() => !window.TickTalk.OptionApp.state.reminders.length);
    assert.equal((await state()).settings.language, 'zh_CN');
    await p.locator('#import-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer });
    await confirm();
    await p.waitForFunction(() => window.TickTalk.OptionApp.state.reminders.length === 1);
    await p.reload();
    await p.locator('#options-content .card').first().waitFor();
    assert.equal((await state()).reminders[0].title, 'Tea <break>');
    assert.equal((await state()).settings.language, 'en');
    // Keep delivery silent while exercising the real scheduler and deduplication.
    const outcomes = await worker.evaluate(async () => {
      const { ticktalkState: s } = await chrome.storage.local.get('ticktalkState');
      const now = Date.now();
      const due = now - (now % 60000);
      const date = new Date(due);
      s.runtime.activeMute = { until: now + 600000, startedAt: now, kind: 'minutes' };
      s.schedule.enabled = false;
      s.reminders = ['first', 'second'].map((id) => ({
        ...s.reminders[0],
        id,
        type: 'daily',
        times: [date.toTimeString().slice(0, 5)]
      }));
      s.runtime.nextEvent = self.TickTalk.Time.findNextEvent(s, due - 1);
      await chrome.storage.local.set({ ticktalkState: s });
      return due;
    });
    await p.evaluate(async () => {
      for (let i = 0; i < 2; i++) await chrome.runtime.sendMessage({ type: 'GET_STATE' });
    });
    const entries = (await state()).history.filter((h) => h.firedAt === outcomes);
    assert.deepEqual(
      entries.map((h) => h.outcome),
      ['skipped_quiet', 'skipped_quiet']
    );
    assert.equal(new Set(entries.map((h) => h.eventId)).size, 2);
    for (const width of [1280, 390]) {
      await p.setViewportSize({ width, height: 850 });
      for (const route of ['overview', 'schedule', 'reminders', 'voice', 'quiet', 'display', 'data']) {
        await go(route);
        if (process.env.TICKTALK_SCREENSHOTS && width === 1280) {
          await p.screenshot({ path: path.join(process.env.TICKTALK_SCREENSHOTS, route + '.png') });
        }
        const overflow = await p.evaluate(() =>
          ['body', '.options-main', '#options-content'].filter((s) => {
            const el = document.querySelector(s);
            return el.scrollWidth > el.clientWidth + 2;
          })
        );
        assert.deepEqual(overflow, [], route + ' at ' + width);
      }
    }
    await p.goto('chrome-extension://' + base + '/src/popup/popup.html');
    await p.locator('[data-hash="overview"]').waitFor();
    assert.deepEqual(errors, []);
    console.log('Extension UI and persistence checks passed');
  } catch (error) {
    for (const page of context.pages())
      console.log(
        page.url(),
        await page.evaluate(() => [
          document.querySelector('#tt-toast')?.textContent,
          Array.from(document.querySelectorAll(':invalid'), (e) => [e.outerHTML, e.validationMessage])
        ])
      );
    throw error;
  } finally {
    await context.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
