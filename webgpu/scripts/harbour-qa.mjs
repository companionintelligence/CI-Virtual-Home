// Run a real walkthrough against a local dev server or built preview.
// pnpm exec node scripts/harbour-qa.mjs http://127.0.0.1:5199/tour city phone
import './help.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const [address = 'http://127.0.0.1:5199/tour', district = 'village', device = 'desktop'] = process.argv.slice(2);
const url = new URL(address);
assert(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname));
assert(['city', 'village'].includes(district));
url.searchParams.set('harbour', district);
const size = { desktop: [1360, 800], tablet: [1024, 768], phone: [412, 854] };
const [width, height] = size[device],
  touch = device !== 'desktop';
const pictures = process.env.QUAY_PICTURES;
if (pictures) await mkdir(pictures, { recursive: true });
const browser = await chromium.launch({
  executablePath: chromium.executablePath(),
  args: process.env.QUAY_CHROME_FLAGS?.split(' '),
});
const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('response', (res) => {
  if (res.url().includes('/opencompanion/') && !res.ok()) errors.push(res.status() + ' ' + res.url());
});
const shot = async (name) => {
  if (pictures) await page.screenshot({ path: join(pictures, district + '-' + device + '-' + name + '.jpg'), quality: 94 });
};
const overlay = page.locator('.quay');
const btn = (id) => overlay.locator('[data-act="' + id + '"]');
const use = async (locator) => {
  if (touch) await locator.tap();
  else await locator.click();
};
const press = async (id) => use(btn(id));
const expand = async () => {
  if (await overlay.evaluate((n) => n.classList.contains('compact'))) await press('toggle');
};
const ready = async () => {
  await page.waitForSelector('html[data-live] .quay', { timeout: 100000 });
  await page.waitForTimeout(2900);
};
try {
  await page.goto(url.href, { waitUntil: 'domcontentloaded' });
  await ready();
  await shot('arrival');
  if (touch) {
    await page.locator('.nav-stick').waitFor({ state: 'visible' });
    // Body centre of the visitor's left-hand companion at the studio landing.
    await page.touchscreen.tap(Math.round(width * (device === 'phone' ? 0.26 : 0.37)), Math.round(height * 0.515));
    await overlay.locator('input:visible').waitFor({ timeout: 6000 });
    assert.match(await overlay.locator('h2').innerText(), /Rose|Liv/);
    await press('tab:Story');
  }
  await expand();
  await press('start');
  await page.waitForFunction(() => document.querySelector('.quay progress').value > 0.26, null, { timeout: 40000 });
  await shot('exchange');
  await btn('choose:0').waitFor({ timeout: 85000 });
  await press('choose:0');
  assert.match(await overlay.innerText(), /2 \/ 5/);
  await press('tab:People');
  await press('select:rose');
  if (process.env.QUAY_CHAT === '1') await press('server');
  const send = async (text) => {
    await overlay.locator('input').fill(text);
    await use(overlay.locator('form button'));
    await page.waitForFunction(
      () => !document.querySelector('.quay form button').disabled && !document.querySelector('.quay input').value
    );
    // The composer is sticky on phones. A successful reply can arrive entirely behind it.
    assert(await overlay.evaluate((card) => {
      const node = card.querySelector('.quay-output').firstChild;
      const start = node.textContent.indexOf('\nRose · ');
      if (start < 0) return false;
      const line = document.createRange();
      line.setStart(node, start + 1);
      line.setEnd(node, start + 5);
      const rect = line.getBoundingClientRect();
      return rect.top >= card.querySelector('.quay-head').getBoundingClientRect().bottom &&
        rect.bottom <= Math.min(card.getBoundingClientRect().bottom, card.querySelector('form').getBoundingClientRect().top);
    }), 'Rose’s answer should be visible without a swipe');
    return overlay.locator('.quay-output').innerText();
  };
  await send('Remember that I repair the lighthouse lenses before sunrise.');
  const reply = await send('Which job did I tell you about?');
  if (touch && process.env.QUAY_CHAT !== '1') await send('I was on the far side of the harbour when we met, ' +
    'watching the last of the boats unload their catch at the market and the families at the pier light their lanterns. ' +
    'It was nearly dark when we finished talking. Can you remind me what I said I do before sunrise?');
  console.log(reply);
  if (process.env.QUAY_CHAT === '1') assert.match(reply, /Local AI/);
  await shot('reply');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await ready();
  await expand();
  assert.match(await overlay.innerText(), /2 \/ 5/);
  await press('tab:People');
  await press('select:rose');
  await press('tab:Memory');
  const note = overlay.locator('article').filter({ hasText: 'I repair the lighthouse lenses before sunrise.' }).last();
  await use(note.locator('[data-act^="forget:"]'));
  assert.doesNotMatch(await overlay.innerText(), /I repair the lighthouse lenses/);
  await press('tab:Places');
  for (const id of ['pier', 'inside', 'go:market', 'go:screen', 'go:yard']) {
    await press(id);
    await page.waitForTimeout(1150);
    await shot(id.replace(':', '-'));
    await expand();
  }
  assert.deepEqual(errors, []);
  console.log(district, device, 'passed');
} finally {
  await browser.close();
}
