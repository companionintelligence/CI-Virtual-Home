// Measures every control of every kind of page on a phone, upright and on its side, and fails if a finger has less than 44 px of it either way: node site/scripts/targets.mjs [--at=<address of a running site>]
// It measures what answers a touch, not the box that is drawn. A link inside a sentence is as tall as its line and is left out. It needs Playwright's Chromium.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const LEAST = 44, SCREENS = [[390, 844], [844, 390]];
/** An address. Then what to press there and the part to measure after that, or null for the page as it is without a script. With neither, the whole page is measured, all its lists open. */
const VIEWS = [['/'], ['/apps'], ['/s/activepieces'], ['/homes/seraphine'], ['/homes/garden-flat'], ['/family/brennan'], ['/404'], ['/', null], ['/room-creator', null],
  ['/apps', '#story-list a[data-story]', 'dialog[open]'], ['/', 'a[data-zoom]', 'dialog[open]'], ['/', '.film-play', 'dialog[open]'],
  ...['/', '/homes/aurora', '/family/halvorsen'].flatMap(address => [1, 2].map(n => [address, `.toy-keys label:nth-of-type(${n + 1})`, `.toy[data-at='${n}']`]))];

const at = process.argv.find(a => a.startsWith('--at='))?.slice(5), port = 5900 + Math.floor(Math.random() * 90), folder = mkdtempSync(resolve(tmpdir(), 'targets-'));
process.on('exit', () => rmSync(folder, { recursive: true, force: true }));
const server = at ? null : await createServer({ root: resolve(import.meta.dirname, '../..'), cacheDir: folder, server: { port, hmr: false, watch: null }, logLevel: 'silent' });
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
  return [...root.querySelectorAll('a[href], button, select, summary, input:not([type=hidden]), label:has(input)')].flatMap((e) => {
    // A control that lets a touch through is worked by what is around it: the sun's track, a row of the ledger.
    if (e.matches('.skip, label input') || !e.checkVisibility({ visibilityProperty: true }) || getComputedStyle(e).pointerEvents === 'none' || (e.matches('label') && !e.querySelector('input').checkVisibility()) || inSentence(e)) return [];
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const box = [...e.getClientRects()].find(r => r.width && r.height);
    if (!box) return [];
    const x = box.left + box.width / 2, y = box.top + box.height / 2, answers = (dx, dy) => e.contains(document.elementFromPoint(x + dx, y + dy));
    const reach = (dx, dy) => { let n = answers(dx * 20, dy * 20) ? 20 : 0; while (n < 60 && answers(dx * (n + 1), dy * (n + 1))) n++; return n; }, across = (dx, dy) => (answers(0, 0) ? reach(-dx, -dy) + reach(dx, dy) + 1 : 0);
    return { what: `${e.parentElement.className || e.parentElement.tagName.toLowerCase()} > ${e.className || e.tagName.toLowerCase()}`, text: letters(e.getAttribute('aria-label') ?? e.textContent).slice(0, 40), wide: across(1, 0), high: across(0, 1) };
  });
}

let count = 0;
const small = new Set();
try {
  for (const [width, height] of SCREENS) for (const [address, press, then = 'body'] of VIEWS) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true, javaScriptEnabled: press !== null }), found = [];
    await page.goto(origin + address);
    if (press) { await page.locator(press).locator('visible=true').first().click(); await page.waitForSelector(then); await page.waitForTimeout(500); }
    // The menu lies over the page: it is measured first, and then shut.
    for (const part of press === undefined ? ['.bar-more', 'body'] : [then]) {
      await page.evaluate((part) => { for (const d of document.querySelectorAll('details')) d.open = d.matches('.bar-more') ? part === '.bar-more' : true; }, part);
      await page.waitForTimeout(200);
      found.push(...await page.evaluate(measure, part));
    }
    const where = `${width}x${height} ${address}${press === null ? ' without a script' : press ? ` after ${press}` : ''}`;
    if (!found.length) small.add(`${where}  nothing to press`);
    for (const { what, text, wide, high } of found) if (wide < LEAST || high < LEAST) small.add(`${where}  ${wide} x ${high}  ${what} "${text}"`);
    count += found.length;
    await page.close();
  }
} finally { await browser.close(); await server?.close(); }
for (const line of small) console.log(line);
console.log(`${count} controls measured, ${small.size} too small`);
process.exitCode = small.size ? 1 : 0;
