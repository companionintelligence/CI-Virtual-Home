// Verify recovery of a remembered Lantern Quay session against a local build and a fake Memory service.
// From webgpu, run pnpm exec playwright install chromium webkit, then pnpm run qa:quay.
// For an existing build, run node scripts/quay-recovery-qa.mjs [dist] [--webkit].
// No production traffic, existing browser profile or real credentials are used.
import './help.mjs';
import assert from 'node:assert/strict';
import { realpath } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { HarbourLife, residents } from '@opencompanion/harbour';
import { chromium, webkit } from 'playwright';

const args = process.argv.slice(2);
const useWebKit = args.includes('--webkit');
const build = await realpath(args.find(arg => arg !== '--webkit') ?? 'dist');
await realpath(resolve(build, 'tour.html'));
const homes = 'https://homes.ci.computer';
const memory = 'https://memory.example.test';
const endpoint = memory + '/api/authenticate/lantern-quay/sync';
const tabKey = 'lantern-quay:tab:1';
const lifeKey = 'opencompanion.lantern-quay.life.v1';
const guestNote = 'Guest notebook: sea glass';
const accountNote = 'Account notebook: coral';
const token = 'x'.repeat(43);

// Exercise the browser's real cross-origin MessageChannel with a local
// stand-in for Memory's approval page. Only an explicit click issues a grant.
const approval = `<!doctype html><button disabled>Allow Lantern Quay</button>
<script>
const allow = document.querySelector('button');
window.addEventListener('message', e => {
  if (e.source !== window.opener || e.origin !== '${homes}' ||
      e.data !== 'ci.quay.connect.v1' || e.ports.length !== 1) return;
  const port = e.ports[0];
  port.onmessage = ({ data }) => {
    if (data === 'ci.quay.received.v1') window.close();
  };
  allow.disabled = false;
  allow.onclick = () => {
    allow.disabled = true;
    port.postMessage({ type: 'ci.quay.granted.v1', token: '${token}', expiresAt: Date.now() + 600000 });
  };
});
window.opener.postMessage('ci.quay.ready.v1', '${homes}');
</script>`;

function notebook(note) {
  const data = new Map();
  const life = new HarbourLife({
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  });
  // Once the visitor explicitly returns to guest mode the simulation runs
  // during popup approval. Share both opening stories in advance so an
  // ordinary greeting cannot change the byte-for-byte guest comparison.
  if (note === guestNote) {
    for (const speaker of ['rose', 'hugo']) {
      for (const listener of residents) {
        for (let story = 0; story < 2; story++) life.meet(speaker, listener);
      }
    }
    for (const a of residents) for (const b of residents) assert.equal(life.meet(a, b), undefined);
  }
  life.remember('rose', note);
  life.recordTurn('rose', 'What is the title?', note);
  return data.get(lifeKey);
}

const guest = {
  [lifeKey]: notebook(guestNote),
  'lantern-quay.festival.v1': '[1]',
  'lantern-quay:encounters:1': '{"hugo":0}',
  'lantern-quay:relationships:1': '{"rose":1}',
};
const checkpoint = {
  version: 1,
  life: notebook(accountNote),
  festival: '[0]',
  encounters: null,
  relationships: Object.fromEntries(residents.map(id => [id, id === 'rose' ? 2 : 0])),
  bookmark: { district: 'village', view: 'workplace', resident: 'rose' },
};

async function check(browser, retry) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const panel = page.locator('html[data-live] .quay');
  const button = id => panel.locator('[data-act="' + id + '"]').first();
  const errors = [];
  let online = false, erased = false, revision = 5, loads = 0, disconnected = false;
  let current = checkpoint;
  let lostAck = false;
  let checkedAfterLoss = false;
  const verifyLostAck = Promise.withResolvers();
  const failures = new Set();
  page.on('requestfailed', r => {
    const url = new URL(r.url());
    if (url.origin === homes) failures.add(url.pathname);
  });
  const firstLoad = Promise.withResolvers();
  page.on('pageerror', error => errors.push(error.message));

  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.protocol === 'blob:' && url.origin === homes) return route.continue();
    if (url.href === memory + '/lantern-quay' && request.method() === 'GET')
      return route.fulfill({ contentType: 'text/html', body: approval });
    if (url.href === endpoint) {
      const headers = {
        'access-control-allow-origin': homes,
        'access-control-allow-headers': 'Content-Type, Authorization',
        'access-control-allow-methods': 'POST',
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      if (request.method() !== 'POST' || request.headers().authorization !== 'Quay ' + token)
        return route.fulfill({ status: 401, headers });
      const data = request.postDataJSON();
      const { op } = data;
      if (op === 'load') {
        if (++loads === 1) await firstLoad.promise;
        // A slow device can reach the automatic refresh interval before Retry is pressed.
        if (!online) return route.fulfill({ status: 503, headers, body: '' });
        if (lostAck) {
          checkedAfterLoss = true;
          await verifyLostAck.promise;
        }
        return route.fulfill({ headers, json: { revision, checkpoint: erased ? null : current } });
      }
      if (op === 'disconnect') {
        disconnected = true;
        return online ? route.fulfill({ headers, json: {} }) : route.abort();
      }
      // Autonomous residents can produce new gossip while a slow renderer is drawing the account UI.
      if (op === 'save' && online && !erased && data.revision === revision &&
          data.checkpoint.life.includes(accountNote) && !data.checkpoint.life.includes(guestNote)) {
        current = data.checkpoint;
        // On the first switch to Nell, commit successfully but drop the acknowledgement.
        if (retry && !lostAck && current.bookmark.resident === 'nell') {
          revision++;
          lostAck = true;
          return route.fulfill({ status: 504, headers, body: '' });
        }
        return route.fulfill({ headers, json: { revision: ++revision } });
      }
      errors.push('Unexpected Memory operation: ' + op);
      return route.abort();
    }

    if (url.origin !== homes || request.method() !== 'GET') return route.abort();
    if (url.pathname === '/fixture') return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' });
    const path = url.pathname === '/tour' ? '/tour.html' : decodeURIComponent(url.pathname);
    const file = await realpath(resolve(build, '.' + path)).catch(() => null);
    if (!file?.startsWith(build + sep)) return route.abort();
    return route.fulfill({ path: file });
  });

  const guestIntact = async () => {
    const actual = await page.evaluate(keys =>
      Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), Object.keys(guest));
    assert.deepEqual(actual, guest);
  };
  const protectedPanel = async stage => {
    for (const id of ['tab:People', 'select:rose', 'tab:Memory']) {
      if (await button(id).isVisible() && await button(id).isEnabled()) await button(id).click();
    }
    // Exercise a real submit if the guard regresses. This profile contains only fixture data.
    if (await panel.locator('form input').isVisible() && await panel.locator('form input').isEditable()) {
      await panel.locator('form input').fill('Must never reach the guest profile');
      await panel.locator('form button').click();
    }
    await guestIntact();
    assert.match(await panel.innerText(), /Companion Memory/, stage + ': escaped the Sync panel');
    assert(!await button('resume-view').isVisible(), stage + ': guest story exposed');
    assert(!await panel.locator('form input').isVisible(), stage + ': guest input exposed');
  };

  try {
    await page.goto(homes + '/fixture');
    await page.evaluate(({ tabKey, guest, token, memory }) => {
      for (const [key, value] of Object.entries(guest)) localStorage.setItem(key, value);
      sessionStorage.setItem(tabKey, JSON.stringify({ origin: memory, token, expiresAt: Date.now() + 600000 }));
    }, { tabKey, guest, token, memory });
    await Promise.all([
      page.waitForRequest(r => r.url() === endpoint && r.method() === 'POST', { timeout: 180000 }),
      page.goto(homes + '/tour?harbour=village&q=0&renderer=webgl#meet-rose', { waitUntil: 'domcontentloaded', timeout: 60000 }),
      panel.waitFor({ timeout: 180000 }),
    ]);
    console.log('Checking a delayed restore' + (retry ? ' before retry' : ' before disconnect'));
    await protectedPanel('Waiting for Memory');
    firstLoad.resolve();
    await button('sync:check').waitFor();
    await protectedPanel('Offline');
    if (retry) {
      await button('sync:check').focus();
      online = true;
      await page.keyboard.press('Enter');
      await panel.locator('.quay-output').filter({ hasText: accountNote }).waitFor();
      await button('tab:Memory').click();
      const text = await panel.innerText();
      assert(text.includes(accountNote) && text.includes('Familiar face') && !text.includes(guestNote));
      await guestIntact();
      await button('tab:People').click();
      // Wait for the read itself. A slow renderer can miss the brief retry label.
      await Promise.all([
        page.waitForRequest(r => lostAck && r.url() === endpoint &&
          r.method() === 'POST' && r.postDataJSON().op === 'load'),
        button('select:nell').click(),
      ]);
      verifyLostAck.resolve();
      await panel.getByText('Saved to Memory', { exact: true }).waitFor();
      assert(lostAck && checkedAfterLoss && current.bookmark.resident === 'nell');
      await guestIntact();
      console.log('Passed: changing residents recovered a lost save response without a second write');
      await button('tab:Sync').click();
      await button('sync:check').focus();
      erased = true;
      revision++;
      await page.keyboard.press('Enter');
    } else {
      await button('sync:disconnect').click();
    }
    await button('sync:connect').waitFor();
    if (retry) assert.match(await panel.innerText(), /erased on another device/);
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), tabKey), null);
    await guestIntact();
    await button('tab:People').click();
    await button('select:rose').click();
    await button('tab:Memory').click();
    const text = await panel.innerText();
    assert(text.includes(guestNote) && !text.includes(accountNote));
    assert(disconnected && loads >= (retry ? 3 : 1));
    if (!retry) {
      online = true;
      await button('tab:Sync').click();
      await panel.locator('.quay-address input').fill(memory);
      const [popup] = await Promise.all([page.waitForEvent('popup'), button('sync:connect').click()]);
      popup.on('pageerror', error => errors.push(error.message));
      const before = loads;
      const allow = popup.getByRole('button', { name: 'Allow Lantern Quay' });
      await allow.waitFor();
      await Promise.all([popup.waitForEvent('close'), allow.click()]);
      await button('sync:resume').waitFor();
      assert.equal(await page.evaluate(key => sessionStorage.getItem(key), tabKey), null);
      await button('sync:resume').click();
      await panel.locator('.quay-output').filter({ hasText: accountNote }).waitFor();
      assert(loads >= before + 2, 'Resume must revalidate the offered account');
      assert(await page.evaluate(key => !!sessionStorage.getItem(key), tabKey));
      await guestIntact();
      console.log('Passed: cross-origin approval, acknowledgement and explicit resume');
    }
    assert.deepEqual(errors, []);
    console.log('Passed: slow and offline restore, then ' + (retry ? 'retry and remote erase' : 'disconnect to guest'));
  } catch (error) {
    console.error('Recovery check failed', {
      loads, online, erased, disconnected,
      failedFiles: [...failures].slice(0, 8), errors: errors.slice(0, 3),
      screen: (await page.locator('body').innerText({ timeout: 3000 }).catch(() => '')).slice(-450),
    });
    throw error;
  } finally {
    firstLoad.resolve();
    verifyLostAck.resolve();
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
  console.log('Testing remembered grant recovery with', useWebKit ? 'WebKit' : 'Chromium', browser.version());
  await check(browser, true);
  await check(browser, false);
} finally {
  await browser.close();
}
