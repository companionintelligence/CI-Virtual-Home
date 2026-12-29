// Run after portal:build. --live checks the short links including the Pages redirects.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { hubAlternatives } from '../assets/story/uncloud.ts';
import { LAUNCH_ARGS, loadPlaywright, parseArgs, ROOT, serve, stubGoogleFonts } from './portal-lib.mts';

const args = parseArgs(process.argv.slice(2));
const dist = path.resolve(ROOT, args.dir || 'dist');
const data = JSON.parse(fs.readFileSync(path.join(dist, 'story/episodes.json'), 'utf8'));
const routes = fs.readFileSync(path.join(dist, '_redirects'), 'utf8').trim().split('\n').filter(line => line.includes('utm_source=uncloud&')).map(line => {
  const [from, to, status] = line.split(' ');
  const url = new URL(to, 'https://homes.ci.computer');
  const id = url.searchParams.get('utm_content')!;
  const film = data[id];
  assert.equal(status, '302');
  assert.equal(from, '/s/' + film.app);
  assert.equal(url.pathname, '/room-creator');
  for (const field of ['family', 'house', 'beat']) assert.equal(url.searchParams.get(field), film[field]);
  if (film.number !== 1) assert.ok(film.shots.includes(film.beat));
  return { id, film, from, to };
});
assert.equal(new Set(routes.map(r => r.from)).size, 50);
assert.equal(new Set(routes.map(r => r.id)).size, 50);
const server = args.live ? null : await serve(dist);
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ args: LAUNCH_ARGS });
const jobs = routes.filter(r => !args.apps || args.apps.split(',').includes(r.film.app));
assert.ok(jobs.length);
let failures = 0;
async function worker() {
  while (jobs.length) {
    const { id, film, from, to } = jobs.shift()!;
    const phone = args.layout ? args.layout === 'mobile' : film.number % 2 === 0;
    const viewport = phone ? { width: 390, height: 844 } : { width: 1366, height: 820 };
    const page = await browser.newPage({ viewport, hasTouch: phone, isMobile: phone, reducedMotion: 'reduce' });
    page.setDefaultTimeout(12000);
    await page.addInitScript(() => {
      const copy = (url: string) => { document.documentElement.dataset.shared = url; };
      Object.defineProperty(navigator, 'share', { value: async (data: { url: string }) => copy(data.url) });
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (url: string) => copy(url) } });
    });
    const errors: string[] = [];
    page.on('pageerror', (e: Error) => errors.push(e.message));
    if (server) await stubGoogleFonts(page, server.origin);
    page.on('request', (request: { url(): string }) => {
      const { hostname } = new URL(request.url());
      if (/(^|\.)(?:googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|cloudflareinsights\.com)$/.test(hostname))
        errors.push('Unexpected analytics request to ' + hostname);
    });
    try {
      const url = server ? server.url(from) : 'https://homes.ci.computer' + from;
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      const featured = film.number === 1;
      const button = page.locator(featured ? '.st-try' : '.st-episode-next').first();
      await button.waitFor({ timeout: 40000 });
      assert.equal(await page.locator('.vh').first().getAttribute('data-beat'), film.beat);
      assert.equal(await page.locator('.vh').first().getAttribute('data-film'), film.app);
      assert.equal(new URL(page.url()).searchParams.get('entry'), 'gallery');
      if (args.reload) {
        await page.reload({ waitUntil: 'domcontentloaded' });
        await button.waitFor({ timeout: 40000 });
      }
      await page.locator('.vh [data-act="share"]').first().click();
      assert.equal(await page.locator('html').getAttribute('data-shared'), new URL(from, page.url()).href);
      if (args.shots) await page.screenshot({ path: path.join(args.shots, id + '.jpg') });
      if (!featured) {
        assert.equal(await page.locator('[data-episode]').getAttribute('data-episode'), id);
        assert.equal(await page.locator('.st-episode').getAttribute('data-app'), film.app);
        assert.equal(await page.locator('.st-demo-pin').count(), 0);
      }
      for (let i = 0; i < (featured ? 1 : 3); i++) {
        if (phone) await button.tap(); else await button.click();
      }
      if (featured) {
        const click = (s: string) => page.locator(s).first().click();
        switch (film.house) {
          case 'lakecabin':
            await click('.ci-demo-lake [data-next]');
            await click('.ci-demo-lake [data-next]');
            break;
          case 'mesamariposa': await page.locator('.vinyl-in input').first().press('ArrowRight'); break;
          case 'studio-loft': await click('.ci-demo-loft button:has-text("Kraft")'); break;
          case 'aurora': await click('.demo-aurora button'); break;
          case 'seraphine': await click('.receipt-query button'); break;
        }
      }
      const cta = page.locator(featured ? '.st-demo-footer a' : '.st-episode-cta').first();
      await cta.waitFor();
      const compare = page.locator('.st-uncloud-alternatives');
      assert.equal(await compare.getAttribute('href'), hubAlternatives);
      assert.ok(await compare.isVisible());
      const target = new URL(await cta.getAttribute('href'));
      assert.equal(target.origin + target.pathname, film.url);
      assert.equal(target.searchParams.get('utm_content'), id);
      if (!featured) {
        assert.equal(await page.locator('.st-episode-result p').textContent(), film.payoff);
        await page.locator('.st-episode-reset').click();
        await button.waitFor();
      }
      assert.deepEqual(errors, []);
      console.log('PASS', id, phone ? 'mobile' : 'desktop');
    } catch (e) {
      failures++;
      console.error('FAIL', id, errors, String(e).slice(0, 480), page.url());
      if (args.shots) await page.screenshot({ path: path.join(args.shots, 'fail-' + id + '.jpg') }).catch(() => {});
    } finally { await page.close(); }
  }
}
try { await Promise.all([worker(), worker()]); }
finally { await browser.close(); await server?.close(); }
if (failures) process.exitCode = 1;
