// Measures every control of every page on a phone, upright and on its side, and fails if a finger has less than 44 px of it either way: node site/scripts/targets.mjs [--at=<address of a running site>]
// It measures what answers a touch, in whole pixels, not the box that is drawn. A link inside a sentence is as tall as its line and is left out. It needs Playwright's Chromium.
import '../../scripts/help.mjs';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const LEAST = 44, SCREENS = [[320, 568], [390, 844], [844, 390], [820, 1180], [1440, 960]], AT_ONCE = 12, app = resolve(import.meta.dirname, '../..');
const VIEWS = [['/'], ['/?type=home'], ['/?type=office'], ['/', null], ['/map'], ['/map', '[data-region="city"]'], ['/map?type=office'], ['/map?type=home']];

const at = process.argv.find(a => a.startsWith('--at='))?.slice(5), port = 5900 + Math.floor(Math.random() * 90), folder = mkdtempSync(resolve(tmpdir(), 'targets-'));
process.on('exit', () => rmSync(folder, { recursive: true, force: true }));
const server = at ? null : await createServer({ root: app, cacheDir: folder, server: { port, hmr: false, watch: null }, logLevel: 'silent' });
await server?.listen();
const origin = at ?? `http://localhost:${port}`, browser = await chromium.launch({ channel: 'chromium' });

/** Runs in the page: each control in a part of it, and how far from its middle it still answers. */
function measure(part) {
  const root = document.querySelector(part), letters = text => text.replace(/[^\p{L}]+/gu, ' ').trim();
  const inSentence = (a) => {
    let block = a;
    while (getComputedStyle(block).display === 'inline') block = block.parentElement;
    return block !== a && letters([...block.querySelectorAll('a')].reduce((text, link) => text.replace(link.textContent, ' '), block.textContent)).split(' ').length > 2;
  };
  return [...root?.querySelectorAll('a[href], button, select, summary, input:not([type=hidden]), label:has(input)') ?? []].flatMap((e) => {
    if (e.matches('.skip, label input') || !e.checkVisibility({ visibilityProperty: true }) || getComputedStyle(e).pointerEvents === 'none' || (e.matches('label') && !e.querySelector('input').checkVisibility()) || inSentence(e)) return [];
    // The map pans on keyboard focus and uses transforms instead of scrollbars.
    if (e.closest('.map-plane')) e.focus({ preventScroll: true });
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const box = [...e.getClientRects()].find(r => r.width && r.height);
    if (!box) return [];
    const x = box.left + box.width / 2, y = box.top + box.height / 2, answers = (dx, dy) => e.contains(document.elementFromPoint(x + dx, y + dy));
    const reach = (dx, dy) => { let n = 0; for (const step of [4, 1]) while (n < 44 && answers(dx * (n + step), dy * (n + step))) n += step; return n; }, across = (dx, dy) => (answers(0, 0) ? reach(-dx, -dy) + reach(dx, dy) + 1 : 0);
    return { what: `${e.parentElement.className || e.parentElement.tagName.toLowerCase()} > ${e.className || e.tagName.toLowerCase()}`, text: letters(e.getAttribute('aria-label') ?? e.textContent).slice(0, 40), wide: across(1, 0), high: across(0, 1) };
  });
}

let count = 0;
const small = new Set();
async function look([width, height], [address, press]) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true, javaScriptEnabled: press !== null });
  const where = `${width}x${height} ${address}${press === null ? ' without a script' : press ? ' after ' + press : ''}`;
  await page.goto(origin + address);
  if (press !== null) {
    await page.waitForSelector('.filter');
    if (press) await page.locator(press).press('Enter');
    await page.keyboard.press('Tab');
    await page.evaluate(() => document.fonts.ready);
  }
  if (address === '/' && press === undefined) {
    const toolbar = page.locator('.toolbar');
    assert.ok(await toolbar.evaluate(el => el.scrollWidth <= el.clientWidth), where + ' toolbar overflows');
    assert.ok(await toolbar.evaluate(el => {
      const views = el.querySelector('nav').getBoundingClientRect();
      const tools = el.querySelector('.tools').getBoundingClientRect();
      return tools.top < views.bottom && tools.left >= views.right;
    }), where + ' controls left the view switch row');
    const find = toolbar.getByRole('button', { name: 'Find a place', exact: true });
    const filter = toolbar.getByRole('combobox', { name: 'Filter places' });
    if (width < 721) {
      assert.equal(await find.innerText(), 'Find');
      assert.equal(await toolbar.locator('.filter .tool-caption').innerText(), 'Filter');
      await filter.selectOption('home');
      assert.equal(await toolbar.locator('.filter .tool-caption').innerText(), 'Homes');
      await filter.selectOption('');
    }
    await find.press('Enter');
    assert.ok(await page.getByRole('searchbox').evaluate(el => el === document.activeElement));
    await toolbar.getByRole('button', { name: 'Close search' }).press('Enter');
    assert.ok(await find.isVisible());
  }
  const found = await page.evaluate(measure, 'body');
  if (!found.length) small.add(`${where}  nothing to press`);
  for (const { what, text, wide, high } of found) if (wide < LEAST || high < LEAST) small.add(`${where}  ${wide} x ${high}  ${what} "${text}"`);
  count += found.length;
  await page.close();
}
// Exercise a real document navigation, without paying for WebGL or relying
// on a cached copy of the previous page to remember its place.
async function checkReturn() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.route('**/tour?*', route => route.fulfill({ contentType: 'text/html', body: '<main>Tour</main>' }));
  async function visit(link) {
    await link.tap();
    await page.waitForURL('**/tour?*');
    await page.goBack();
    await page.waitForSelector('.filter');
  }
  await page.goto(origin + '/map');
  await page.waitForSelector('.filter');
  const area = name => page.locator('[data-region="' + name + '"]');
  await page.locator('[data-zoom="in"]').tap();
  await page.locator('.map-window').press('ArrowRight');
  const camera = () => page.locator('[data-sheet="county"]').evaluate(e => e.getBoundingClientRect().x);
  const countyX = await camera();
  await area('city').tap();
  await area('county').tap();
  assert.ok(Math.abs(await camera() - countyX) < 1, 'Switching areas must restore the pan and zoom');
  await page.locator('#find').tap();
  // Lowmere is also a substring of Hollowmere in the other area.
  await page.locator('#find-place').fill('lowmere');
  assert.deepEqual(await page.locator('.map-count').allTextContents(), ['0', '1']);
  assert.equal(await page.locator('.place-marker:visible').getAttribute('data-location'), 'starter18k');
  await page.locator('#find-place').fill('mere');
  assert.ok(await page.locator('.tile:not([hidden])').count() > 1);
  await page.locator('#find-place').fill('Dunmere');
  await page.selectOption('#kind', 'office');
  assert.deepEqual(await page.locator('.map-count').allTextContents(), ['0', '3']);
  const seen = new Set();
  for (let n = 0; n < 3; n++) {
    await page.locator('#next-match').tap();
    const name = page.locator('[data-result] span');
    const box = await name.boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= 390, 'A place name should fit after advancing');
    seen.add(await name.innerText());
  }
  assert.equal(seen.size, 3);
  await page.selectOption('#kind', '');
  await page.locator('#find').tap();
  await area('city').tap();
  await visit(page.locator('[data-location="corner-penthouse"]'));
  assert.equal(await page.locator('[data-region="city"]').getAttribute('aria-pressed'), 'true');
  await page.locator('#gallery-link').tap();
  const last = page.locator('.tile').last();
  const scroll = () => page.locator('#gallery-view').evaluate(el => el.scrollTop);
  await last.scrollIntoViewIfNeeded();
  const before = await scroll();
  await visit(last);
  assert.ok(before > 0 && Math.abs(before - await scroll()) < 3, 'Back should restore the gallery position');
  await page.close();
}
try {
  await checkReturn();
  const views = SCREENS.flatMap(size => VIEWS.map(view => [size, view]));
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let next; (next = views.shift());) await look(...next); }));
} finally { await browser.close(); await server?.close(); }
for (const line of [...small].sort()) console.log(line);
console.log(`${count} controls on ${VIEWS.length} views at ${SCREENS.length} sizes measured, ${small.size} too small`);
process.exitCode = small.size ? 1 : 0;
