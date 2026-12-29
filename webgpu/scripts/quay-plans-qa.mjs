// Walk through all six Lantern Quay plans by mouse and by touch.
// From webgpu, run node scripts/quay-plans-qa.mjs [dist] [--webkit] against a Vite build.
// Set QUAY_PLAN_SCREENSHOT or QUAY_PLAN_PHONE_SCREENSHOT to save Rose’s handoff.
// Each run uses fresh guest profiles and locally routed assets. No live services or credentials.
import './help.mjs';
import assert from 'node:assert/strict';
import { realpath } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { profiles, residents } from '@opencompanion/harbour';
import { chromium, webkit } from 'playwright';

const args = process.argv.slice(2);
const useWebKit = args.includes('--webkit');
// Linux WebKit may use a software GPU. Keep the CSS viewport and touch targets
// at full size, with fewer framebuffer pixels and time for the real walk cycle.
const software = useWebKit && process.platform === 'linux';
const build = await realpath(args.find(arg => arg !== '--webkit') ?? 'dist');
await realpath(resolve(build, 'tour.html'));
const homes = 'https://homes.ci.computer';

// Keep the expected pairings independent of the in-game plan lookup.
const plans = {
  rose: ['Nell', 'A wave for Nell', 'Film studio'],
  nell: ['Hugo', 'Supper after closing', 'Woodland cinema'],
  hugo: ['Nadia', 'The seed library', 'Woodland cinema'],
  nadia: ['Liv', 'A minute off air', 'Broadcast yard'],
  liv: ['Felix', 'The other side', 'Record shop'],
  felix: ['Rose', 'A face without a name', 'Film studio'],
};
assert.deepEqual(Object.keys(plans).sort(), [...residents].sort());

async function walk(browser, phone) {
  const device = phone ? 'phone' : 'desktop';
  const context = await browser.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: software ? 0.5 : 1,
    isMobile: phone, hasTouch: phone, serviceWorkers: 'block',
  });
  const errors = [];
  const failedFiles = new Set();
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    // WebKit intercepts the locally generated scene worker, too.
    if (url.protocol === 'blob:' && url.origin === homes) return route.continue();
    if (url.origin !== homes || request.method() !== 'GET' ||
        url.pathname.startsWith('/api/') || url.pathname.includes('harbour-turn')) {
      errors.push('Unexpected request ' + request.method() + ' ' + url.origin + url.pathname);
      return route.abort();
    }
    const path = url.pathname === '/tour' ? '/tour.html' : decodeURIComponent(url.pathname);
    const file = await realpath(resolve(build, '.' + path)).catch(() => null);
    if (!file?.startsWith(build + sep)) {
      failedFiles.add(path);
      return route.abort();
    }
    return route.fulfill({ path: file });
  });

  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(software ? 90000 : 30000);
  const panel = page.locator('html[data-live] .quay');
  const button = id => panel.locator('[data-act="' + id + '"]').first();
  const press = id => phone ? button(id).tap() : button(id).click();
  const checkFraming = async () => {
    assert(await panel.evaluate(el => {
      const box = el.getBoundingClientRect();
      return box.bottom <= innerHeight * .44 || box.right <= innerWidth * .35;
    }), 'Plan covers the handoff on ' + device);
    const leave = await button('leave-plan').boundingBox();
    const box = await panel.boundingBox();
    assert(leave && box && leave.y >= box.y && leave.y + leave.height <= box.y + box.height + 1 &&
      (!phone || leave.height >= 44), 'Leave plan is clipped or too small on ' + device);
  };
  const ready = async () => {
    await panel.waitFor({ timeout: 180000 });
    if (await panel.evaluate(el => el.classList.contains('compact'))) await press('toggle');
  };
  const openPlan = async id => {
    await press('tab:People');
    await press('select:' + id);
    await press('plan');
    await button('watch-plan').waitFor();
  };
  let stage = 'Loading village', roseProgress;
  try {
    await page.goto(homes + '/tour?harbour=village&q=0&renderer=webgl#meet-rose', {
      waitUntil: 'domcontentloaded', timeout: 60000,
    });
    await ready();
    for (const [id, [friend, goal, place]] of Object.entries(plans)) {
      const name = profiles[id].name;
      stage = name + ' plan';
      await openPlan(id);
      assert.equal(await panel.locator('h2').innerText(), name + ' & ' + friend);
      const text = await panel.innerText();
      const counter = /Work together · ([0-3]) \/ 3/.exec(text);
      assert(counter, 'Missing progress for ' + name);
      assert(text.includes(goal) && text.includes(place), 'Wrong goal or workplace for ' + name);
      assert.doesNotMatch(text, /undefined|NaN|\[object Object\]/);
      assert(await panel.evaluate(el =>
        document.documentElement.scrollWidth <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1
      ), 'Plan overflows on ' + device);

      stage = name + ' visit';
      await press('watch-plan');
      await button('leave-plan').waitFor();
      assert.match(await panel.innerText(), /On the way|At work/);
      await checkFraming();
      // Watch one project through a real meeting and work cycle. All other
      // visits exercise cancellation without waiting for another whole cycle.
      if (id === 'rose') {
        roseProgress = 'Work together · ' + (Number(counter[1]) + 1) + ' / 3';
        stage = 'Rose and Nell meet';
        await panel.filter({ hasText: 'Lifting the film frame' }).waitFor({ timeout: software ? 480000 : 120000 });
        const leave = await button('leave-plan').elementHandle();
        console.log('Rose and Nell met at the workbench');
        stage = 'Rose passes the frame';
        await panel.filter({ hasText: 'Passing it across' }).waitFor();
        await checkFraming();
        // Replacing this control between animation phases can drop an in-flight click or tap.
        assert(await button('leave-plan').evaluate((current, previous) => current === previous, leave),
          'Leave plan was replaced during the handoff');
        await leave.dispose();
        const shot = phone ? process.env.QUAY_PLAN_PHONE_SCREENSHOT : process.env.QUAY_PLAN_SCREENSHOT;
        if (shot) await page.screenshot({ path: shot });
        stage = 'Rose and Nell finish';
        await panel.filter({ hasText: roseProgress }).waitFor({ timeout: software ? 480000 : 120000 });
        await button('watch-plan').waitFor();
        console.log('Rose and Nell completed a work cycle');
      } else {
        await press('leave-plan');
        await button('watch-plan').waitFor();
        assert((await panel.innerText()).includes(counter[0]), 'Cancelling changed progress for ' + name);
      }
      assert.deepEqual(errors, []);
      console.log(device, name, '&', friend, '·', goal);
    }
    if (!phone) {
      stage = 'Restore Rose’s project';
      await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
      await ready();
      await openPlan('rose');
      const restored = await panel.innerText();
      assert(restored.includes(roseProgress), 'Progress lost on reload');
      assert(restored.includes('Comparing memories'), 'Relationship lost on reload');
      assert(restored.includes('Hold this against the lamp'), 'Missing follow-up on reload');
      assert.deepEqual(errors, []);
      console.log('Rose and Nell’s project progress survived reload');
    }
  } catch (error) {
    console.error('Plan walkthrough failed', {
      device, stage, errors: errors.slice(0, 3), failedFiles: [...failedFiles].slice(0, 8),
      screen: (await page.locator('body').innerText({ timeout: 3000 }).catch(() => '')).slice(-800),
    });
    throw error;
  } finally {
    await context.close();
  }
}

const browser = useWebKit ? await webkit.launch() : await chromium.launch({
  executablePath: chromium.executablePath(),
  args: [
    ...(process.env.QUAY_CHROME_FLAGS?.split(' ') ?? []),
    '--host-resolver-rules=MAP * ~NOTFOUND',
    '--no-proxy-server',
  ],
});
try {
  console.log('Checking resident plans with', useWebKit ? 'WebKit' : 'Chromium', browser.version());
  await walk(browser, false);
  await walk(browser, true);
} finally {
  await browser.close();
}
