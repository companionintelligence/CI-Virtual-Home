// Check the published Lantern Quay with a temporary WebKit guest. No sign-in or model calls.
// From webgpu, run pnpm exec playwright install webkit and then node scripts/quay-smoke.mjs [desktop|phone].
// Use QUAY_SOFTWARE=1 on software renderers for lower pixel density and longer waits at the same CSS dimensions.
import './help.mjs';
import { quayControls } from './quay-controls.mjs';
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
  const { panel, button, activate, reveal, press, ready: openPanel, checkPrivacy } = quayControls(page, phone);
  const visit = async (id) => {
    await press('tab:People');
    await press('select:' + id);
  };
  const chat = panel.locator('.quay-output');
  const ready = async () => {
    await openPanel(software ? 180000 : 120000);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Page overflows');
  };

  console.log('Opening the live village in WebKit', mode);
  await page.goto(origin + '/tour?harbour=village', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await ready();
  await checkPrivacy();
  console.log('WebKit', browser.version(), mode, '· Guest entry');
  for (const id of people) {
    await visit(id);
    assert.equal(await (await reveal('server')).innerText(), 'Use live AI');
    await panel.locator('form input').fill('My test boat is Quay-' + id + '.');
    await activate(panel.locator('form button'));
    await chat.filter({ hasText: 'Written reply' }).waitFor();
    assert((await chat.innerText()).includes('Quay-' + id));
    await checkPrivacy('Quay-' + id);
    console.log(id, '· guest reply');
  }

  await press('tab:Village');
  for (let i = 0; i < 8; i++) {
    if (i > 0 || await button('chapter').isVisible()) await press('chapter');
    const key = 'festival:' + i + '-' + (i % 2);
    const decision = await button(key).innerText();
    await press(key);
    console.log(i + 1, decision);
  }
  await reveal('fresh');
  console.log('Reloading the completed festival');
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
  await ready();
  await reveal('fresh');
  for (const id of people) {
    await visit(id);
    await checkPrivacy(...people.map(name => 'Quay-' + name));
    assert(!(await chat.innerText()).includes('Quay-' + id));
  }
  assert.deepEqual(errors, []);
  console.log('Passed · six transient guest chats and eight festival decisions checked across reload');
} finally {
  await browser.close();
}
