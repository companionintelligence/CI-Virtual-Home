// Check the published site for unwanted network requests in a disposable guest profile.
// From webgpu run node scripts/quay-privacy-qa.mjs [--phone]. No accounts or model are used.
import './help.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = 'https://homes.ci.computer';
const phone = process.argv.includes('--phone');
const browser = await chromium.launch({
  executablePath: chromium.executablePath(),
  args: process.env.QUAY_CHROME_FLAGS?.split(' ').filter(Boolean),
});
const unexpected = new Set();
try {
  const context = await browser.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: phone, hasTouch: phone, serviceWorkers: 'block',
  });
  // Observe network attempts, including late beacons on page hide. Do not
  // stub trackers, or include query parameters or request bodies in reports.
  context.on('request', request => {
    const url = new URL(request.url());
    if (url.protocol === 'data:' || url.protocol === 'blob:') return;
    if (url.origin !== origin || url.pathname.startsWith('/cdn-cgi/rum') || url.pathname.startsWith('/cdn-cgi/zaraz'))
      unexpected.add(url.origin === origin ? url.pathname : url.hostname);
  });
  const page = await context.newPage();
  for (const route of ['/', '/village', '/apps?scope=alternatives', '/tour?harbour=village', '/tour?harbour=city']) {
    const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded', timeout: 90000 });
    assert.equal(response.status(), 200, route);
    const headers = response.headers();
    assert.match(headers['cache-control'] ?? '', /\bno-transform\b/i, route);
    assert.match(headers['content-security-policy'] ?? '', /script-src-elem 'self' 'unsafe-inline' blob:(?:;|$)/, route);
    const markup = await response.text();
    assert.doesNotMatch(markup, /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|cloudflareinsights\.com|data-cf-beacon|\bgtag\s*\(/i, route);
    if (route.startsWith('/tour')) {
      const panel = page.locator('html[data-live] .quay');
      await panel.waitFor({ timeout: 120000 });
      const press = async key => {
        const target = panel.locator('[data-act="' + key + '"]').first();
        await (phone ? target.tap() : target.click());
      };
      if (await panel.evaluate(el => el.classList.contains('compact'))) await press('toggle');
      await press('tab:People');
      await press('select:rose');
      await press('uncloud');
      await press('hub:privacy');
      await press('hub-close');
    } else {
      await page.waitForLoadState('load', { timeout: 60000 });
    }
    console.log(phone ? 'phone' : 'desktop', route, 'checked');
  }
  await page.goto('about:blank');
  const cookies = await context.cookies();
  assert.equal(cookies.some(c => /^(_ga|_gid|_gat|_gcl|_dc_gtm)(_|$)/i.test(c.name)), false, 'Unexpected analytics cookie');
  await context.close();
  assert.deepEqual([...unexpected], [], 'Unrequested third-party or measurement traffic');
  console.log('Passed · no third-party requests, analytics tags or known analytics cookies');
} finally {
  await browser.close();
}
