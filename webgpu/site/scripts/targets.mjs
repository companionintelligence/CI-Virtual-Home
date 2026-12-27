// Measures every control of every page on a phone, upright and on its side, and fails if a finger has less than 44 px of it either way: node site/scripts/targets.mjs [--at=<address of a running site>]
// It measures what answers a touch, in whole pixels, not the box that is drawn. A link inside a sentence is as tall as its line and is left out. It needs Playwright's Chromium.
import '../../scripts/help.mjs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer, runnerImport } from 'vite';

const LEAST = 44, SCREENS = [[390, 844], [844, 390]], AT_ONCE = 12, app = resolve(import.meta.dirname, '../..');
const load = async file => (await runnerImport(join(app, 'site', file), { configFile: false, root: app, logLevel: 'error' })).module;
const { routes } = await load('render.ts'), { offices, storiesIn } = await load('data/directory.ts');
/** Every office as it opens, and with a story told at each of its desks. */
const work = offices.flatMap(({ id }) => ['', ...new Map(storiesIn(id).map(s => [s.beat, `&app=${s.id}`])).values()].map(app => `/workplace?space=${id}${app}`));
/** An address. Then what to press there and the part to measure after that, or null for the page as it is without a script. With neither, the whole page is measured, all its lists open, and then its home in each state. */
const VIEWS = [...routes.filter(r => r !== 'room-creator').map(r => [`/${r}`]), ...work.map(a => [a]), ...['/', '/workplace', '/room-creator'].map(a => [a, null]),
  ['/apps', '#story-list a[data-story]', 'dialog[open]'], ['/', 'a[data-zoom]', 'dialog[open]'], ['/', '.film-play', 'dialog[open]']];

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
    // A control that lets a touch through is worked by what is around it: the sun's track, a row of the ledger.
    if (e.matches('.skip, label input') || !e.checkVisibility({ visibilityProperty: true }) || getComputedStyle(e).pointerEvents === 'none' || (e.matches('label') && !e.querySelector('input').checkVisibility()) || inSentence(e)) return [];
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
async function look([width, height], [address, press, then]) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true, javaScriptEnabled: press !== null });
  const where = `${width}x${height} ${address}${press === null ? ' without a script' : press ? ` after ${press}` : ''}`;
  const note = async (part, state = '') => {
    const found = await page.evaluate(measure, part);
    // A wide header has no menu, and the page for old addresses has no header.
    if (!found.length && part !== '.bar-more') small.add(`${where}${state}  nothing to press`);
    for (const { what, text, wide, high } of found) if (wide < LEAST || high < LEAST) small.add(`${where}${state}  ${wide} x ${high}  ${what} "${text}"`);
    count += found.length;
  };
  await page.goto(origin + address);
  // The story of an app in the address comes a moment after its page.
  if (address.includes('&app=')) await page.waitForSelector('.desk-story a');
  if (press) {
    await page.locator(press).locator('visible=true').first().click();
    await page.waitForSelector(then);
    await page.waitForTimeout(500);
    await note(then);
  } else {
    // The menu lies over the page: it is measured first, and then shut.
    for (const part of ['.bar-more', 'body']) {
      await page.evaluate((part) => { for (const d of document.querySelectorAll('details')) d.open = d.matches('.bar-more') ? part === '.bar-more' : true; }, part);
      await page.waitForTimeout(200);
      await note(part);
    }
    for (const [state, key] of press === null ? [] : (await page.locator('.toy-keys label').all()).entries()) if (state) {
      await key.click();
      await page.waitForFunction(state => Number(document.querySelector('.toy').style.getPropertyValue('--p')) === state, state);
      // The names come in after the home has opened.
      await page.waitForTimeout(500);
      await note('.toy', state === 1 ? ', its home without a roof' : ', its floors apart');
    }
  }
  await page.close();
}
try {
  const views = SCREENS.flatMap(size => VIEWS.map(view => [size, view]));
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let next; (next = views.shift());) await look(...next); }));
} finally { await browser.close(); await server?.close(); }
for (const line of [...small].sort()) console.log(line);
console.log(`${count} controls on ${VIEWS.length} views at ${SCREENS.length} sizes measured, ${small.size} too small`);
process.exitCode = small.size ? 1 : 0;
