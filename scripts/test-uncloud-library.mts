// @check-house skip — requires the separately rendered local release, run with the film library directory
// Verify real offline media playback, pagination and filtering without a web server.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LAUNCH_ARGS, loadPlaywright } from './portal-lib.mts';

if (!process.argv[2]) throw Error('Specify an assembled film library');
const out = path.resolve(process.argv[2]);
const audit = JSON.parse(fs.readFileSync(path.join(out, 'audit.json'), 'utf8'));
assert.ok(audit.ok && !audit.partial && audit.count === 50 && audit.files.length === 50);
const seconds = audit.checks.duration_s ?? 12; // Legacy audits predate duration_s.
assert.ok(seconds === 12 || seconds === 18);
if (seconds === 18) {
  assert.equal(audit.checks.fps, 30);
  assert.equal(audit.checks.frames, 540);
  assert.deepEqual(audit.checks.story_seconds, [0, 9]);
  assert.deepEqual(audit.checks.product_seconds, [9, 12]);
  assert.deepEqual(audit.checks.credits_seconds, [12, 18]);
}
const stories = JSON.parse(fs.readFileSync(path.join(out, 'stories.json'), 'utf8'));
assert.equal(stories.length, 50);
const screening = path.join(out, 'review.html');
const expected = stories.map(story => {
  const key = [story.house, String(story.number).padStart(2, '0'), story.app].join('-');
  const file = key + '.mp4';
  const audited = audit.files.find(item => item.file === file);
  assert.equal(audited?.video.frames, seconds * 30, file);
  assert.equal(Number(audited.video.duration), seconds, file);
  const master = fs.readFileSync(path.join(out, 'films', file));
  assert.equal(createHash('sha256').update(master).digest('hex'), audited.sha256, file);
  const caption = 'captions/' + key + '.vtt';
  let track = '';
  if (seconds === 18 || audited.captions) {
    assert.equal(audited.captions?.file, caption);
    const bytes = fs.readFileSync(path.join(out, caption));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), audited.captions.sha256);
    track = bytes.toString('base64');
  }
  return { movie: 'films/' + file, cta: story.cta, url: story.url, track };
});
fs.mkdirSync(path.join(out, 'checks'), {recursive:true});
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ args: LAUNCH_ARGS });
try {
  for (const [width, height] of [[1440,900], [390,844], [320,568], [844,390]]) {
    const touch = width < 1000;
    const page = await browser.newPage({ viewport: {width,height}, hasTouch:touch, isMobile:touch });
    const errors:string[]=[];
    page.on('pageerror', err => errors.push(err.message));
    page.on('requestfailed', req => {
      if (req.resourceType() !== 'media') errors.push(req.url());
    });
    const hit = (s:string) => touch ? page.tap(s) : page.click(s);
    page.setDefaultTimeout(8000);
    const screenshot = async (mode:string) => {
      await page.screenshot({path:path.join(out,'checks','library-'+width+'-'+mode+'.jpg')});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    for (const file of ['index','table']) {
      await page.goto(pathToFileURL(path.join(out, file+'.html')).href);
      await page.waitForSelector('.watch');
      const links:string[] = await page.evaluate(() => Array.from(document.links, a => a.href));
      for (const link of links.filter(l => l.startsWith('file:'))) assert(fs.existsSync(fileURLToPath(link)),link);
      assert.equal(await page.locator('tbody tr:visible').count(),50);
      assert.equal(await page.locator('table.gallery').count(),Number(file==='index'));
      assert.ok((await page.locator('.intro p').textContent()).includes(seconds + ' seconds each'));
      assert.deepEqual(await page.locator('tbody tr').evaluateAll(rows => rows.map(row => ({
        movie: row.querySelector('.watch').getAttribute('href'),
        cta: row.querySelector('.cta span').textContent,
        url: row.querySelector('.cta').getAttribute('href'),
        track: row.getAttribute('data-captions'),
      }))), expected);
      await screenshot(file);
    }
    await hit('#grid');
    await page.selectOption('#home','lakecabin');
    assert.equal(await page.locator('tbody tr:visible').count(),10);
    await page.fill('#query','immich');
    assert.equal(await page.locator('tbody tr:visible').count(),1);
    await hit('#playAll');
    await page.waitForFunction(() => {
      const v=document.querySelector('video')!;
      return v.videoWidth===1080 && v.videoHeight===1920 && v.currentTime>0 && v.src.endsWith('immich.mp4');
    });
    await screenshot('movie');
    await hit('#close');
    await page.fill('#query','');
    await page.selectOption('#home','');
    await hit('#playAll');
    for (let i=0; i<(width===1440?50:5); ++i) {
      if (i) await hit('#next');
      await page.waitForFunction(({index, seconds}) => {
        const v=document.querySelector('video')!;
        const link = document.querySelectorAll<HTMLAnchorElement>('.watch')[index];
        return v.currentSrc===link.href && v.readyState>=2 && v.currentTime>0 &&
          v.videoWidth===1080 && v.videoHeight===1920 && Math.abs(v.duration-seconds)<=1024/48000+0.001;
      }, {index:i, seconds});
      assert.equal(await page.locator('#cta span').textContent(), expected[i].cta);
      assert.equal(await page.locator('#cta').getAttribute('href'), expected[i].url);
      const track = page.locator('video track');
      assert.equal(await track.count(), Number(!!expected[i].track));
      if (expected[i].track) {
        assert.equal(await track.getAttribute('src'), 'data:text/vtt;base64,' + expected[i].track);
        await track.evaluate((el:HTMLTrackElement) => { el.track.mode = 'hidden'; });
        await page.waitForFunction(() => document.querySelector<HTMLTrackElement>('video track')?.readyState === 2);
        const cues = await track.evaluate((el:HTMLTrackElement) => el.track.cues?.length);
        const entry = audit.files.find(item => 'films/' + item.file === expected[i].movie);
        assert.ok(cues > 0);
        assert.equal(cues, entry.captions.cues);
      }
    }
    await hit('#close');
    if (fs.existsSync(screening)) {
      const inventory = JSON.parse(fs.readFileSync(path.join(out, 'checks/catalog.json'), 'utf8'));
      await page.goto(pathToFileURL(screening).href);
      const cuts = page.locator('#list button');
      assert.equal(await cuts.count(), 50);
      await screenshot('screening');
      for (const [filter,n] of [['claims',inventory.nameChecks],['caveats',inventory.caveatChecks],['feature',5]]) {
        await page.selectOption('select', filter);
        assert.equal(await cuts.count(), n);
      }
      await page.fill('input', 'aurora');
      await hit('#list button');
      for (const name of ['clean','music-effects','variants','auditions','']) {
        await hit('[data-edition="'+name+'"]');
        await page.waitForFunction(edition => {
          const v = document.querySelector('video')!;
          return v.currentSrc.endsWith('/'+(edition ? edition+'/' : '')+'films/aurora-01-home-assistant.mp4') &&
            v.readyState >= 2 && v.currentTime > 0;
        }, name);
        assert.equal(await page.getAttribute('#cta','href'),'https://ci.computer/core');
      }
      await page.fill('input','paperless');
      await hit('#list button');
      assert.equal(await page.getAttribute('#cta','href'),'https://ci.computer/store/p/server-on-a-stick');
      assert.equal(await page.locator('[data-edition]').count(),4);
    }
    assert.deepEqual(errors, []);
    console.log(width, 'verified');
    await page.close();
  }
} finally {
  await browser.close();
}
