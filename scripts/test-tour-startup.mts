#!/usr/bin/env -S node --experimental-strip-types
// Run against a built portal. Times are ms from navigation to DOM changes or renderer return, except switchMs (from click).
// node --experimental-strip-types scripts/test-tour-startup.mts [--dir dist] [--house aurora] [--tod dusk|night]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LAUNCH_ARGS, loadPlaywright, parseArgs, ROOT, serve } from './portal-lib.mts';

const args = parseArgs(process.argv.slice(2));
const dir = path.resolve(ROOT, args.dir || 'dist');
const gallery = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const hour = args.tod || 'day';
assert.ok(['day', 'golden', 'dusk', 'night'].includes(hour));

// Observe the main scene from before animate() starts, including draws before house:ready.
function observe() {
  const w = window as any;
  const m = w.__tourStartup = { earlyDraws: 0, frames: [] as any[], readyMs: 0, controlMs: 0 };
  const now = () => Math.round(performance.now());
  new MutationObserver((_, observer) => {
    if (!m.readyMs && document.documentElement?.dataset.viewer === 'ready') m.readyMs = now();
    if (!m.controlMs && document.querySelector('.st-look')) m.controlMs = now();
    if (m.readyMs && m.controlMs) observer.disconnect();
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-viewer'] });
  Object.defineProperty(w, '__houseDebug', { configurable: true, set(debug) {
    Object.defineProperty(w, '__houseDebug', { configurable: true, writable: true, value: debug });
    const { scene, renderer } = debug();
    const render = renderer.render.bind(renderer);
    renderer.render = (target: any, ...rest: any[]) => {
      const result = render(target, ...rest);
      if (target !== scene) return result;
      if (!w.__houseViewer) m.earlyDraws++;
      const preset = w.__houseLighting.preset;
      if (m.frames.at(-1)?.preset !== preset) {
        const ms = now();
        let total = 0, lit = 0;
        scene.traverse((o: any) => {
          if (o.userData.fixtureLight) { total++; if (o.visible && o.intensity > 0) lit++; }
        });
        m.frames.push({ preset, ms, total, lit, held: w.__houseLightsHeld() });
      }
      return result;
    };
  } });
}

const { chromium } = await loadPlaywright();
const server = await serve(dir, '/ci-virtual-home/');
try {
  const tours = Array.from(gallery.matchAll(/data-tour="([^"]+)"/g), m => new URL(m[1].replaceAll('&amp;', '&'), server.url()))
    .filter(u => u.searchParams.get('entry') === 'gallery' && (!args.house || u.searchParams.get('house') === args.house));
  assert.ok(tours.length, 'No matching featured gallery tour');
  for (const url of tours) {
    if (args.tod) url.searchParams.set('tod', hour);
    const house = url.searchParams.get('house'), beat = url.searchParams.get('beat');
    const browser = await chromium.launch({ args: LAUNCH_ARGS });
    try {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
      page.setDefaultTimeout(90000);
      const errors: string[] = [];
      page.on('pageerror', (e: Error) => errors.push(e.message));
      await page.addInitScript(observe);
      await page.goto(url.href, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.documentElement.dataset.viewer === 'ready' &&
        document.querySelector<HTMLElement>('.st-look')?.offsetWidth && (window as any).__tourStartup.frames.length);
      const next = hour === 'day' ? 'dusk' : 'day';
      const entry = await page.evaluate((next: string) => {
        const w = window as any;
        const beat = document.querySelector<HTMLElement>('.vh')?.dataset.beat;
        const warmed = !!w.__houseFixturesWarm();
        const chip = document.querySelector<HTMLButtonElement>(`.vh-chip[data-tod="${next}"]`)!;
        const clickMs = Math.round(performance.now());
        chip.click();
        return { clickMs, beat, warmed };
      }, next);
      await page.waitForFunction(() => (window as any).__tourStartup.frames.length > 1);
      const stats = await page.evaluate(() => (window as any).__tourStartup);
      const { earlyDraws, frames } = stats;
      console.log(JSON.stringify({ house, ...entry, ...stats, switchMs: frames[1].ms - entry.clickMs, errors }));
      assert.deepEqual(errors, []);
      assert.equal(earlyDraws, 0, 'Editor drew before the player mounted');
      assert.equal(entry.beat, beat);
      assert.equal(entry.warmed, false, 'Unexpected fixture prewarm during startup');
      assert.deepEqual(frames.map(f => f.preset), [hour, next]);
      for (const f of frames) {
        assert.ok(f.total > 0 && !f.held, 'Room lights missing or held at draw time');
        assert.equal(f.lit, f.preset === 'day' ? 0 : f.total);
      }
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
