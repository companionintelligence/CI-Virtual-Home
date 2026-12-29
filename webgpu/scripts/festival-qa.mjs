// node scripts/festival-qa.mjs phone http://127.0.0.1:4173
import './help.mjs';
import { quayControls } from './quay-controls.mjs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const P = process.env.QUAY_PICTURES;
if (P) await mkdir(P, { recursive: true });
const [mode = 'desktop', base = 'http://127.0.0.1:4173'] = process.argv.slice(2);
assert(['desktop', 'phone', 'tablet'].includes(mode));
assert(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname));
const mobile = mode !== 'desktop';
let browser, page;
(async () => {
  browser = await chromium.launch({
    executablePath: chromium.executablePath(),
    args: process.env.QUAY_CHROME_FLAGS?.split(' '),
  });
  page = await browser.newPage({
    viewport:
      mode === 'phone'
        ? { width: 412, height: 854 }
        : mobile
          ? { width: 1024, height: 768 }
          : { width: 1440, height: 900 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.stack || e).slice(0, 340)));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push('http ' + r.status() + ' ' + r.url().split('?')[0]);
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log('error', msg.text().slice(0, 160));
  });
  const snap = async (name) => {
    if (P) await page.screenshot({ path: P + '/' + mode + '-' + name + '.jpg', quality: 90, timeout: 21000 });
  };
  const { panel: card, button: btn, reveal, press: act } = quayControls(page, mobile);
  await page.goto(base + '/village', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1');
  assert.match(await page.locator('meta[property="og:image"]').getAttribute('content'), /\/lantern-quay\.jpg$/);
  await snap('guide');
  const entrance = page.locator('a[href$="#festival"]').first();
  console.log('entrance', await entrance.getAttribute('href'));
  await entrance.click({ timeout: 10000 });
  await page.waitForSelector('html[data-live] .quay', { timeout: 125000 });
  await page.waitForSelector('.quay [data-act="festival:0-0"]', { timeout: 39000 });
  if (mode === 'phone') {
    const rect = await card.boundingBox();
    assert(rect.y + rect.height < 854 / 2, 'Keep the speaker visible in portrait');
  }
  await snap('market');
  console.log('READY', await card.innerText());
  const hub = { 'product:hub': /Immich/, 'product:mealie': /Mealie/ };
  const demos = {
    0: hub,
    1: { 'frame:1': /blue awning/i },
    2: { 'product:core': /repair ticket/i, 'product:letter': /addressed to Nell/i },
    3: { 'tint:1': /sea green/i },
    5: { 'product:stick': /spare PC/i, 'product:shop': /till/i },
    7: hub,
    finale: hub,
  };
  const tryDemo = async (index) => {
    await act('demo');
    if (index === 1) assert.match(await card.locator('.quay-print').getAttribute('aria-label'), /Earlier/);
    for (const [action, outcome] of Object.entries(demos[index])) {
      await act(action);
      assert.match(await card.locator('.quay-output').innerText(), outcome, action);
    }
    if (index === 1) assert.match(await card.locator('.quay-print').getAttribute('aria-label'), /Later/);
    await snap('try' + index);
    await act('demo');
  };
  for (let i = 0; i < 8; i++) {
    const n = mobile ? 1 : 0;
    const choice = 'festival:' + i + '-' + n;
    await btn(choice).waitFor({ timeout: 35000 });
    if (demos[i]) await tryDemo(i);
    const t = await card.locator('h2').innerText();
    assert((await card.locator('.quay-links a').count()) >= 2);
    await act(choice);
    console.log('STEP', i, t, (await card.locator('.quay-output').innerText()).slice(0, 90));
    if (i < 7) await act('chapter');
  }
  await reveal('fresh');
  assert((await card.innerText()).includes(mobile ? 'sea green' : 'amber'));
  assert.equal(await btn('postcard').count(), mobile ? 0 : 1);
  const jpg = card.locator('a[download]');
  assert.equal(await jpg.count(), mobile ? 0 : 1);
  if (!mobile) {
    const [save] = await Promise.all([page.waitForEvent('download'), jpg.click()]);
    assert.equal(save.suggestedFilename(), 'Lantern-Quay.jpg');
    assert.equal(await save.failure(), null);
  }
  await snap('ending');
  await tryDemo('finale');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await reveal('fresh', { timeout: 120000 });
  assert((await card.innerText()).includes(mobile ? 'oat cakes' : 'lemon buns'));
  await act('fresh');
  await act('fresh');
  await btn('festival:0-0').waitFor({ timeout: 30000 });
  const focused = (locator) => locator.evaluate((el) => el === document.activeElement);
  if (mobile) {
    await act('select:nell');
    assert(!(await focused(card.locator('input'))), 'A tap should not summon the software keyboard');
  } else {
    await (await reveal('select:nell')).press('Enter');
    assert(await focused(card.locator('input')), 'Start typing after selecting a speaker');
    await page.keyboard.press('Escape');
    assert.equal(await btn('toggle').getAttribute('aria-expanded'), 'false');
    assert(await focused(btn('toggle')), 'Keep keyboard focus on the collapsed panel');
    await page.keyboard.press('Enter');
    await (await reveal('uncloud')).press('Enter');
    await (await reveal('tab:Talk')).press('Enter');
    assert(await focused(card.locator('input')), 'Resume typing in chat');
  }
  await act('festival-news');
  assert.match(await card.locator('.quay-output').innerText(), /lantern/);
  await act('chapter');
  await btn('festival:0-0').waitFor();
  await act('tab:Places');
  await act('lane:shed');
  await page.waitForTimeout(1600);
  await snap('shed');
  if ((await btn('toggle').getAttribute('aria-expanded')) === 'false') await act('toggle');
  await act('tab:Story');
  console.log('STORY', (await card.innerText()).slice(0, 140));
  assert.deepEqual(errors, []);
  console.log('PASS', mode);
})()
  .catch(async (e) => {
    console.error(e.message.slice(0, 390));
    if (page) {
      console.log((await page.locator('body').innerText()).slice(0, 410));
      if (P) await page.screenshot({ path: P + '/error-' + mode + '.jpg', quality: 80 }).catch(() => {});
    }
    process.exitCode = 1;
  })
  .finally(() => browser?.close());
