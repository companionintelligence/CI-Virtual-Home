// Check the published Lantern Quay with a temporary WebKit guest. No sign-in or model calls.
// From webgpu, run pnpm exec playwright install webkit and then node scripts/quay-smoke.mjs [desktop|phone].
// Use QUAY_SOFTWARE=1 on software renderers for lower pixel density and longer waits at the same CSS dimensions.
import './help.mjs';
import assert from 'node:assert/strict';
import { webkit } from 'playwright';

const [mode = 'desktop'] = process.argv.slice(2);
assert(['desktop', 'phone'].includes(mode), 'Expected desktop or phone');
const phone = mode === 'phone';
const software = process.env.QUAY_SOFTWARE === '1';
const origin = 'https://homes.ci.computer';
const people = ['rose', 'liv', 'felix', 'nadia', 'nell', 'hugo'];
const browser = await webkit.launch();
try {
  const context = await browser.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: software ? 0.5 : 1,
    hasTouch: phone,
    isMobile: phone,
    serviceWorkers: 'block',
  });
  const errors = [];
  // A smoke test needs static files only. Never contact a visitor's appliance or send a chat.
  await context.route('**/*', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname.includes('harbour-turn') || url.pathname.startsWith('/api/')) {
      errors.push('Unexpected API request to ' + url.pathname);
      return route.abort();
    }
    if (url.origin !== origin || !['GET', 'HEAD'].includes(request.method())) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(software ? 90000 : 20000);
  page.on('pageerror', (e) => errors.push(e.message));
  const panel = page.locator('html[data-live] .quay');
  const button = (id) => panel.locator('[data-act="' + id + '"]').first();
  const activate = (target) => phone ? target.tap() : target.click();
  const press = (id) => activate(button(id));
  const visit = async (id) => {
    await press('tab:People');
    await press('select:' + id);
  };
  const chat = panel.locator('.quay-output');
  const ready = async () => {
    await panel.waitFor({ timeout: software ? 180000 : 120000 });
    if (await panel.evaluate((el) => el.classList.contains('compact'))) await press('toggle');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Page overflows');
  };

  console.log('Opening the live village in WebKit', mode);
  await page.goto(origin + '/tour?harbour=village#sync', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await ready();
  await button('sync:connect').waitFor();
  console.log('WebKit', browser.version(), mode, '· Sync entry available');
  for (const id of people) {
    await visit(id);
    assert.equal(await button('server').innerText(), 'Use live AI');
    await panel.locator('form input').fill('My test boat is Quay-' + id + '.');
    await activate(panel.locator('form button'));
    await button('read-last').waitFor();
    console.log(id, '· chat recorded');
  }

  await press('tab:Village');
  const decisions = [];
  for (const [i, id] of ['nell', 'rose', 'felix', 'hugo', 'nadia', 'nell', 'liv', 'rose'].entries()) {
    if (i > 0 || await button('chapter').isVisible()) await press('chapter');
    const key = 'festival:' + i + '-' + (i % 2);
    decisions.push({ id, text: await button(key).innerText() });
    await press(key);
    console.log(id, decisions[i].text);
  }
  await button('fresh').waitFor();
  console.log('Reloading the completed festival');
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
  await ready();
  await button('fresh').waitFor();
  for (const id of people) {
    await visit(id);
    await press('read-last');
    const saved = await chat.innerText();
    for (const other of people) assert.equal(saved.includes('Quay-' + other), id === other, id + ' chat');
    await press('recall-choices');
    const recap = await chat.innerText();
    assert.match(recap, /Familiar face/);
    for (const decision of decisions) assert.equal(recap.includes(decision.text), id === decision.id, decision.text);
    console.log(id, '· chat, decisions and relationship restored');
  }
  assert.deepEqual(errors, []);
  console.log('Passed · six guest conversations and eight festival decisions survived reload');
} finally {
  await browser.close();
}
