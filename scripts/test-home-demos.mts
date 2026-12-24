// Integration test of the built five-home showcase. Use PORTAL_GL=egl on Linux with a compatible GPU.
// node --experimental-strip-types scripts/test-home-demos.mts [--shots path] [--house id] [--layout mobile|desktop|compact|landscape]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LAUNCH_ARGS, loadPlaywright, parseArgs, ROOT, serve } from './portal-lib.mts';
import { showcase } from '../assets/showcase.ts';
import { hubAlternatives, stories } from '../assets/story/uncloud.ts';

const args = parseArgs(process.argv.slice(2));
const dir = path.resolve(ROOT, args.dir || 'dist');
const layouts = { mobile: [390, 844], desktop: [1440, 900], compact: [320, 568], landscape: [844, 390] };
const gallery = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const links = Array.from(gallery.matchAll(/data-tour="([^"]+)"/g), m => m[1].replaceAll('&amp;', '&')).filter(link => link.includes('entry=gallery'));
assert.equal(links.length, showcase.length);
const shots = args.shots && path.resolve(args.shots);
if (shots) fs.mkdirSync(shots, { recursive: true });
const server = await serve(dir, '/ci-virtual-home/');
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ args: LAUNCH_ARGS });
let checks = 0, failures = 0;
try {
  for (const [layout, [width, height]] of Object.entries(layouts)) {
    if (args.layout && !args.layout.split(',').includes(layout)) continue;
    const touch = layout !== 'desktop', reduced = ['compact', 'landscape'].includes(layout);
    for (const url of links.map(rel => new URL(rel, server.url()))) {
      const id = url.searchParams.get('house')!;
      if (args.house && !args.house.split(',').includes(id)) continue;
      const entry = showcase.find(x => x.id === id)!;
      const story = stories[entry.id];
      // Cover organic, partial, fully tagged and stored campaigns within the same layout matrix.
      const defaults = { utm_source: 'homes.ci.computer', utm_medium: 'interactive', utm_campaign: 'uncloud', utm_content: id };
      const incoming: Record<string, string> = layout === 'desktop'
        ? { utm_source: 'social', utm_campaign: 'autumn & winter', utm_medium: 'paid', utm_content: 'cut-2', utm_term: 'demo', gclid: 'sample' }
        : layout === 'compact' ? { utm_source: 'newsletter' }
        : layout === 'landscape' ? { utm_campaign: 'previous visit', fbclid: 'stored' } : {};
      url.searchParams.set('utm_unknown', 'ignore');
      if (layout !== 'landscape') {
        for (const [key, value] of Object.entries(incoming)) url.searchParams.set(key, value);
        if (incoming.utm_source) url.searchParams.append('utm_source', 'duplicate');
      }
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch,
        reducedMotion: reduced ? 'reduce' : 'no-preference', colorScheme: reduced ? 'dark' : 'light' });
      page.setDefaultTimeout(15000);
      const errors: string[] = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error' || m.text().startsWith('story:')) errors.push(m.text().slice(0, 200)); });
      page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
      const loc = (selector: string) => page.locator(selector).first();
      const hit = async (selector: string) => { const l = loc(selector); if (touch) await l.tap(); else await l.click(); };
      const shot = async (name: string) => {
        if (shots) await page.screenshot({ timeout: 30000, path: path.join(shots, [layout, id, name].join('-') + '.png') });
      };
      const fits = async (selector: string) => {
        const box = await loc(selector).boundingBox();
        assert.ok(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1,
          selector + ' outside viewport ' + JSON.stringify(box));
        assert.ok(await loc(selector).evaluate(e => e.scrollWidth <= e.clientWidth + 1), selector + ' horizontal overflow');
      };
      try {
        if (layout === 'landscape') await page.addInitScript(tags => {
          sessionStorage.setItem('ci-campaign', JSON.stringify({ ...tags, unrelated: 'ignore' }));
        }, incoming);
        await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 90000 });
        await page.waitForSelector('.vh:not([data-presenting]) .st-try', { timeout: 90000 });
        await page.waitForTimeout(660);
        const initial = await page.evaluate(() => ({
          beat: document.querySelector<HTMLElement>('.vh')?.dataset.beat,
          target: document.querySelector<HTMLElement>('.st-demo-pin')?.dataset.target,
          visible: Math.round(performance.getEntriesByName('vh-feature-visible')[0]?.startTime),
          interior: document.documentElement.dataset.interior,
        }));
        await shot('entry');
        assert.equal(initial.beat, entry.beat);
        assert.equal(initial.interior, id);
        assert.ok(initial.target && initial.visible, JSON.stringify(initial));
        await fits('.st-try');
        await fits('.st-card');
        await fits('.st-uncloud-pair');
        assert.equal(await loc('.st-try').textContent(), story.action);
        assert.equal(await loc('.st-demo-pin').getAttribute('aria-label'), story.action);
        assert.equal(await loc('.st-uncloud-question').textContent(), story.question);
        const hook = loc('.st-uncloud-pair');
        assert.ok((await hook.textContent()).includes(story.alternative));
        assert.equal(await hook.locator('strong').textContent(), story.app);
        assert.equal(await hook.locator('b').textContent(), 'UnCloud');
        assert.equal(await loc('.st-try').getAttribute('aria-describedby'), await loc('.st-uncloud').getAttribute('id'));
        await fits('.st-demo-pin');
        await hit(touch ? '.st-demo-pin' : '.st-try');
        await page.waitForSelector('.st-demo');
        assert.equal(await loc('.vh').getAttribute('data-demo'), id);
        const shell = loc('.st-demo');
        const expectQuestion = async () => {
          assert.equal(await shell.getAttribute('data-uncloud'), 'question');
          assert.ok(!(await shell.textContent()).includes(story.payoff));
        };
        await expectQuestion();
        assert.ok((await shell.innerText()).includes(story.question));
        assert.equal(await shell.locator('a').count(), 5);
        assert.equal(await shell.locator('a[target="_blank"][rel~="noopener"][rel~="noreferrer"]').count(), 5);
        assert.equal(await shell.locator('.st-hub-get').innerText(), 'Get it on Hub');
        assert.equal(await shell.locator('.st-hub-get').getAttribute('href'), 'https://hub.ci.computer/store/' + story.slug);
        assert.equal(await loc('.st-uncloud-app').getAttribute('href'), 'https://hub.ci.computer/store/' + story.slug);
        assert.equal(await loc('.st-uncloud-alternatives').getAttribute('href'), hubAlternatives);
        assert.match(await loc('.st-uncloud-alternatives').textContent(), /UnCloud your life/);
        const shop = new URL(await loc('.st-uncloud-shop').getAttribute('href'));
        assert.equal(shop.origin + shop.pathname, id === 'seraphine'
          ? 'https://ci.computer/store/p/server-on-a-stick' : 'https://ci.computer/core');
        const firstOffer = loc('.st-demo-footer a');
        assert.equal((await firstOffer.textContent())!.trim().toLowerCase(), (id === 'seraphine'
          ? 'Explore Server on a Stick' : id === 'mesamariposa' ? 'Download Hub' : 'Shop Core').toLowerCase());
        assert.deepEqual([...shop.searchParams].sort(), Object.entries({ ...defaults, ...incoming }).sort());
        const download = new URL(await loc('.st-uncloud-download').getAttribute('href'));
        assert.equal(download.origin + download.pathname, 'https://ci.computer/download');
        assert.deepEqual([...download.searchParams].sort(), Object.entries({ ...defaults, ...incoming }).sort());
        await fits('.st-demo-top');
        await shot('question');
        switch (id) {
          case 'aurora': {
            const button = '.demo-aurora button';
            await hit(button);
            assert.equal(await loc(button).getAttribute('aria-pressed'), 'true');
            if (!reduced) await page.waitForFunction(() => /TV on/i.test(document.querySelector('.demo-aurora small')?.textContent || ''), undefined, {timeout: 20000});
            assert.match(await loc('.demo-aurora small').innerText(),/10%/);
            break;
          }
          case 'mesamariposa': {
            const slider = loc('.vinyl-in input');
            await slider.focus();
            await page.keyboard.press('ArrowRight');
            assert.equal(await slider.inputValue(), '0.1');
            await hit('.vinyl-controls button');
            await page.waitForSelector('.vinyl-head:not([hidden])');
            await hit('.vinyl-controls button');
            await hit('.vinyl-controls button:nth-child(2)');
            await page.waitForSelector('.vinyl-head:not([hidden])');
            await hit('.vinyl-controls button:nth-child(3)');
            assert.equal(await slider.inputValue(), '0');
            await hit('.vinyl-controls button:nth-child(3)');
            assert.equal(await slider.inputValue(), '0.1');
            break;
          }
          case 'studio-loft':
            for (const paper of ['Kraft', 'Linen']) {
              const button = '.ci-demo-loft button:has-text("' + paper + '")';
              await hit(button);
              assert.equal(await loc(button).getAttribute('aria-pressed'), 'true');
            }
            await loc('.ci-demo-loft button:has-text("Linen")').focus();
            await page.keyboard.press('ArrowLeft');
            await hit('.loft-comparison button');
            await hit('.loft-comparison button:nth-child(2)');
            assert.match(await loc('#loft-stock').innerText(), /Kraft.*Linen/);
            break;
          case 'seraphine': {
            const input = loc('.receipt-query input');
            assert.match(await loc('.receipt-path').innerText(), /John’s phone.*Family Hub.*Paperless-ngx/);
            await input.fill('xyz');
            assert.equal(await page.locator('.demo-receipts details').count(), 0);
            await expectQuestion();
            await hit('.receipt-query button');
            assert.equal(await page.locator('.demo-receipts details').count(), 3);
            assert.match((await page.locator('.demo-receipts details').allInnerTexts()).join(' '), /18 Oct 2026.*12 Sep 2025.*03 Apr 2024/s);
            break;
          }
          case 'lakecabin':
            assert.equal(await page.locator('.ci-demo-lake input').count(), reduced ? 0 : 1);
            if (!reduced) {
              await loc('.ci-demo-lake input').focus();
              await page.keyboard.press('End');
              assert.equal(await loc('.ci-demo-lake [data-step]').innerText(), '3 of 3');
              await page.keyboard.press('Home');
              await expectQuestion();
            }
            await hit('.ci-demo-lake [data-next]');
            await expectQuestion();
            await hit('.ci-demo-lake [data-next]');
            assert.equal(await loc('.ci-demo-lake-caption').isVisible(), false);
            assert.match(await loc('.st-uncloud-outcome').innerText(), /7:14 AM.*Core/);
            assert.ok((await shell.locator('[role="status"]').textContent()).includes(story.payoff));
            break;
        }
        await page.waitForTimeout(240);
        if (id === 'seraphine') await page.waitForFunction(() => document.querySelector('.st-demo')?.getAttribute('data-uncloud') === 'payoff');
        assert.equal(await shell.getAttribute('data-uncloud'), 'payoff');
        assert.equal(await loc('.st-uncloud-outcome').innerText(), story.payoff);
        await fits('.st-uncloud-outcome');
        await shot('active');
        await fits('.st-card');
        // All links must be reachable below the sticky header on short screens.
        for (const selector of ['.st-uncloud-shop', '.st-uncloud-download', '.st-uncloud-alternatives']) {
          const reachable = await loc(selector).evaluate((a: HTMLElement) => {
            a.scrollIntoView({ block: 'nearest' });
            const r = a.getBoundingClientRect();
            return r.height >= 44 && a.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          });
          assert.ok(reachable, selector + ' is obscured');
        }
        await shot('links');
        await hit('.st-demo-replay');
        await page.waitForFunction(() => {
          const v = document.querySelector<HTMLVideoElement>('.st-demo-movie video');
          return v && v.currentTime>0 && Math.abs(v.duration - 18) < 0.025;
        });
        assert.equal(await loc('.st-demo-movie video').getAttribute('src'), './portal/uncloud/'+id+'.mp4');
        await shot('replay');
        await hit('.st-demo-movie button');
        await page.waitForSelector('.st-demo-movie', {state:'detached'});
        assert.ok(await loc('.st-demo-replay').evaluate(e => e === document.activeElement));
        if (id === 'seraphine') {
          const input = loc('.receipt-query input');
          await input.fill('bench');
          await expectQuestion();
          await input.fill('tuning');
          await page.waitForFunction(() => document.querySelector('.st-demo')?.getAttribute('data-uncloud') === 'payoff');
          assert.equal(await shell.getAttribute('data-uncloud'), 'payoff');
          assert.ok((await shell.locator('[role="status"]').textContent()).includes(story.payoff));
          await input.fill('');
          await expectQuestion();
          assert.equal(await shell.locator('[role="status"]').textContent(), '');
        }
        if (id !== 'seraphine') {
          await hit('.st-demo-replay');
          await hit('.st-demo-movie button:last-child');
          await page.waitForSelector('.st-demo-movie', {state:'detached'});
          await expectQuestion();
        }
        assert.equal(await loc('.vh').getAttribute('data-beat'), entry.beat);
        if (touch) await hit('.st-demo-close');
        else await page.keyboard.press('Escape');
        await page.waitForSelector('.st-demo', { state: 'detached' });
        assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('st-try')), true);
        await hit('.st-look');
        await page.waitForTimeout(400);
        await fits('.vh-flybar');
        await hit('.st-map-btn');
        await page.waitForSelector('dialog.demo-map[open]');
        assert.equal(await page.locator('.st-demo').count(), 0);
        await fits('.demo-map');
        await shot('map');
        await page.keyboard.press('Escape');
        await page.waitForSelector('dialog.demo-map', { state: 'detached' });
        await hit('[data-act="exit-fly"]');
        await page.waitForSelector('.st-try');
        await hit('.st-try');
        await expectQuestion();
        if (id === 'aurora') assert.equal(await loc('.demo-aurora button').getAttribute('aria-pressed'), 'false');
        if (id === 'seraphine') assert.equal(await loc('.receipt-query input').inputValue(), '');
        if (id === 'mesamariposa') assert.equal(await loc('.vinyl-in input').inputValue(), '0');
        if (id === 'lakecabin') assert.equal(await loc('.ci-demo-lake [data-step]').innerText(), '1 of 3');
        if (id === 'studio-loft') assert.equal(await loc('.ci-demo-loft button').getAttribute('aria-pressed'), 'true');
        await page.evaluate(() => (window as any).__houseViewer.control.seek(0.025));
        await page.waitForSelector('.st-demo', { state: 'detached' });
        assert.deepEqual(errors, []);
        console.log(JSON.stringify({ id, layout, ...initial, result: 'passed' }));
      } catch (err) {
        failures++;
        const demoState = await page.evaluate(() => ({
          outcome: document.querySelector('.st-demo')?.getAttribute('data-uncloud'),
          openReceipts: Array.from(document.querySelectorAll<HTMLDetailsElement>('.demo-receipts details')).map(item => item.open),
        })).catch(() => null);
        console.error(layout, id, String(err).slice(0, 700), errors, demoState);
        await shot('failed').catch(() => {});
      } finally { checks++; await page.close(); }
    }
  }
} finally { await browser.close(); await server.close(); }
assert.ok(checks > 0, 'No matching home or layout');
console.log(checks + ' runs, ' + failures + ' failures');
if (failures) process.exitCode = 1;
