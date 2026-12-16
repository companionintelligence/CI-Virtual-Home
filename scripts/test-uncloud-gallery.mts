// Native film playback, lazy loading, keyboard and touch on a sub-path.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LAUNCH_ARGS, loadPlaywright, parseArgs, ROOT, serve } from './portal-lib.mts';
import { showcase } from '../assets/showcase.ts';
import { hubAlternatives, stories } from '../assets/story/uncloud.ts';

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
      assert.ok(await page.locator('#header-compare').isVisible());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (width === 390) {
        const samples = page.locator('.home-card[data-sample]');
        for (const card of await samples.all()) {
          const { sample, alternative } = await card.evaluate((el: HTMLElement) => el.dataset);
          await card.locator('.home-tile').click();
          assert.equal(await page.locator('#detail-app').getAttribute('href'), 'https://hub.ci.computer/store/' + sample);
          assert.equal(await page.locator('#detail-alternative').textContent(), alternative ? 'Alternative to ' + alternative : '');
          assert.equal(await page.locator('#detail-compare').getAttribute('href'), hubAlternatives);
          await page.locator('#home-dialog').evaluate((el: HTMLDialogElement) => el.close());
        }
        console.log(await samples.count(), 'additional gallery samples checked');
      }
      for (const { id, slug, beat } of showcase) {
        const start = requests.length;
        await hit('.home-card[data-id="' + id + '"] a');
        await page.waitForSelector('#watch-story');
        const { person, app, slug: appId, alternative } = stories[id];
        assert.equal(await page.locator('#detail-app').getAttribute('href'), 'https://hub.ci.computer/store/' + appId);
        assert.ok((await page.locator('#detail-alternative').textContent()).includes(alternative));
        assert.match(await page.locator('.detail-cost').textContent(), /Free on Hub.*Hardware.*cost extra/);
        for (const target of ['header', 'detail', 'video']) {
          const anchor = page.locator('#' + target + '-compare');
          assert.equal(await anchor.getAttribute('href'), hubAlternatives);
          assert.equal(await anchor.getAttribute('rel'), 'noopener noreferrer');
        }
        const label = `See how ${person} uses ${app}`;
        const tour = page.getByRole('link', { name: label, exact: true });
        assert.equal((await tour.textContent())?.trim(), label);
        assert.ok(await tour.evaluate(el => el.scrollWidth <= el.clientWidth && el.closest('dialog')!.scrollWidth <= innerWidth));
        assert.equal(requests.length, start, 'Opening a card fetched a video');
        await page.locator('#detail-image').evaluate((image: HTMLImageElement) => image.decode());
        if (height > width) assert.ok(await page.locator('#detail-compare').evaluate(
          a => a.getBoundingClientRect().bottom <= innerHeight), id + ' comparison below the fold at ' + width);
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
        for (const s of ['#story-player', '#story-player video', '#story-tour', '#video-compare', '#story-player button']) {
          const box = await page.locator(s).boundingBox();
          assert.ok(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1, s + ' outside viewport at ' + width);
        }
        if (id === 'aurora') await snap('player');
        // The local server streams the MP4 without byte ranges. Speed through to a real ended event.
        await page.locator('video').evaluate((video: HTMLVideoElement) => { video.playbackRate = 16; });
        await page.getByRole('button', { name: 'Replay' }).waitFor();
        for (const selector of ['#story-tour', '#video-compare', '.story-actions button']) {
          const box = await page.locator(selector).boundingBox();
          assert.ok(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1,
            selector + ' outside ended player at ' + width);
        }
        if (id === 'aurora') await snap('ended');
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
