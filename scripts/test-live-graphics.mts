// @check-house skip — full gallery and Playwright Chromium required.
// node --experimental-strip-types scripts/test-live-graphics.mts [--places aurora,garage-lab] [--workers 2] [--shots test/qa/graphics]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { Directory } from '../assets/story/app-stories.ts';
import { LAUNCH_ARGS, loadPlaywright, parseArgs, serve, stubGoogleFonts } from './portal-lib.mts';

const args = parseArgs(process.argv.slice(2));
const dir = path.resolve(args.dir || 'dist');
const { places }: Directory = JSON.parse(fs.readFileSync(path.join(dir, 'story/directory.json'), 'utf8'));
const gallery = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const selected = args.places?.split(',');
const jobs = places.filter(p => !selected || selected.includes(p.id)).flatMap(place => {
  const card = gallery.match(new RegExp('<li class="home-card" data-id="' + place.id + '"[^>]*>'))?.[0];
  const sample = card?.match(/data-sample="([^"]+)"/)?.[1];
  const tour = card?.match(/data-tour="([^"]+)"/)?.[1].replaceAll('&amp;', '&');
  const url = place.work ? 'workplace?space=' + place.id : sample ? 's/' + sample : tour;
  assert.ok(url, 'No gallery route for ' + place.id);
  return [false, true].map(phone => ({ place, phone, url }));
});
assert.ok(jobs.length && (!selected || jobs.length === selected.length * 2), 'Check --places');
if (args.shots) fs.mkdirSync(args.shots, { recursive: true });
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ args: LAUNCH_ARGS });
const server = await serve(dir);
let failures = 0;
async function worker() {
  while (jobs.length) {
    const { place, phone, url } = jobs.shift()!;
    const key = place.id + (phone ? '-phone' : '-desktop');
    const viewport = phone ? { width: 390, height: 844 } : { width: 1200, height: 750 };
    const page = await browser.newPage({ viewport, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => {
      if (m.type() === 'error' || /WebGL: INVALID|GL_INVALID|shader error|Framebuffer is incomplete/i.test(m.text()))
        errors.push(m.text().slice(0, 500));
    });
    try {
      await stubGoogleFonts(page, server.origin);
      if (args.cpu) await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
      await page.goto(server.url(url), { waitUntil: 'domcontentloaded', timeout: 90000 });
      await page.waitForSelector(place.work ? '.wp-pin' : '.vh:not([data-presenting]) .st-card:not([hidden]) .st-look', { timeout: 90000 });
      if (!place.work) await page.waitForFunction(() => !!(window as any).__houseViewer?.sky, null, { timeout: 25000 });
      await page.evaluate(() => document.fonts.ready);
      const state = await page.evaluate(work => {
        const canvas = document.querySelector<HTMLCanvasElement>(work ? '.ci-workplace canvas' : '#viewport-box canvas');
        const gl = canvas?.getContext('webgl2');
        const stats = (window as any).__houseViewer;
        return {
          ready: !!gl && !gl.isContextLost() && !!gl.drawingBufferWidth && !!gl.drawingBufferHeight,
          fits: document.documentElement.scrollWidth <= innerWidth + 1,
          pins: document.querySelectorAll('.wp-pin').length,
          house: (window as any).__houseDebug?.().house.id,
          sky: stats?.sky, finish: stats?.finish, materials: stats?.litMaterials,
        };
      }, place.work);
      assert.ok(state.ready && state.fits, JSON.stringify(state));
      if (place.work) assert.equal(state.pins, 4);
      else {
        assert.equal(state.house, place.id);
        assert.ok(state.materials > 0);
        assert.ok(['direct','depth'].includes(state.finish));
        assert.ok((args.cpu ? ['cpu'] : ['cpu','webgpu']).includes(state.sky));
      }
      if (args.shots) await page.screenshot({ path: path.join(args.shots, key + '.jpg'), quality: 92 });
      assert.deepEqual(errors, []);
      console.log('PASS', key, state.sky || 'office', state.finish || '');
    } catch (error) {
      failures++;
      console.error('FAIL', key, error, errors);
    } finally {
      await page.close();
    }
  }
}
try {
  const workers = Number(args.workers || 2);
  assert.ok(Number.isInteger(workers) && workers > 0 && workers <= jobs.length);
  await Promise.all(Array.from({ length: workers }, worker));
} finally {
  await browser.close();
  await server.close();
}
if (failures) process.exitCode = 1;
