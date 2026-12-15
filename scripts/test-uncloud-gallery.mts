// Native film playback, lazy loading, keyboard and touch on a sub-path.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LAUNCH_ARGS, loadPlaywright, parseArgs, ROOT, serve } from './portal-lib.mts';
import { showcase } from '../assets/showcase.ts';

const args = parseArgs(process.argv.slice(2));
const dir = path.resolve(ROOT, args.dir || 'dist');
if (args.shots) fs.mkdirSync(args.shots, { recursive: true });
const server = await serve(dir, '/ci-virtual-home/');
try {
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ args: LAUNCH_ARGS });
  try {
    for (const [width, height] of [[1440, 900], [390, 844], [320, 568], [844, 390]]) {
      const touch = width !== 1440;
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
      const requests: string[] = [], errors: string[] = [];
      page.on('pageerror', err => errors.push(err.message));
      page.on('request', req => { if (req.resourceType() === 'media') requests.push(req.url()); });
      page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
      const hit = (s: string) => touch ? page.tap(s) : page.click(s);
      const snap = async (state: string) => {
        if (args.shots) await page.screenshot({ path: path.join(args.shots, width + '-' + state + '.png') });
      };
      await page.goto(server.url());
      await page.waitForSelector('html[data-gallery="ready"]');
      assert.deepEqual(requests, []);
      for (const { id, slug, beat } of showcase) {
        const start = requests.length;
        await hit('.home-card[data-id="' + id + '"] a');
        await page.waitForSelector('#watch-story');
        assert.equal(requests.length, start, 'Opening a card fetched a video');
        await page.locator('#detail-image').evaluate((image: HTMLImageElement) => image.decode());
        if (id === 'aurora') await snap('detail');
        await hit('#watch-story');
        await page.waitForFunction(() => {
          const video = document.querySelector('video')!;
          return !video.paused && video.currentTime > 0 && video.videoWidth === 540 && video.videoHeight === 960;
        });
        assert.ok(requests.length > start);
        assert.ok(requests.slice(start).every(url => url.endsWith('/portal/uncloud/' + id + '.mp4')));
        const cta = await page.locator('#story-tour').getAttribute('href');
        assert.equal(cta, await page.locator('#detail-tour').getAttribute('href'));
        assert.ok(cta.includes('family=' + slug + '&beat=' + beat));
        for (const s of ['#story-player', '#story-player video', '#story-tour', '#story-player button']) {
          const box = await page.locator(s).boundingBox();
          assert.ok(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1, s + ' outside viewport at ' + width);
        }
        if (id === 'aurora') await snap('player');
        if (touch) await hit('#story-player button');
        else await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('video')!.hasAttribute('src'));
        assert.ok(await page.isVisible('#home-dialog'));
        assert.ok(await page.evaluate(() => document.querySelector('video')!.paused));
        await hit('#home-dialog button.dialog-close');
        await page.waitForSelector('#home-dialog', { state: 'hidden' });
        console.log(width, id, 'passed');
      }
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally { await browser.close(); }
} finally { await server.close(); }
