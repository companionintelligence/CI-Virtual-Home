// @check-house skip — requires the separately rendered local release, run with the film library directory
// Verify real offline media playback, pagination and filtering without a web server.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LAUNCH_ARGS, loadPlaywright } from './portal-lib.mts';

if (!process.argv[2]) throw Error('Specify an assembled film library');
const out = path.resolve(process.argv[2]);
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
      await page.waitForFunction(index => {
        const v=document.querySelector('video')!;
        const link = document.querySelectorAll<HTMLAnchorElement>('.watch')[index];
        return v.currentSrc===link.href && v.readyState>=2 && v.currentTime>0 && v.duration===12;
      }, i);
    }
    await hit('#close');
    assert.deepEqual(errors, []);
    console.log(width, 'verified');
    await page.close();
  }
} finally {
  await browser.close();
}
