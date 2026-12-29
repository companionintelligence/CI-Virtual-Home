// Run node scripts/quay-pair-qa.mjs [dist] [--webkit] against a local production build.
// Uses the real loopback pairing page and disposable browser profiles. Homes and
// Ollama are intercepted. No accounts, installed models or remote hosts needed.
import './help.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { realpath } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';

const args = process.argv.slice(2);
const useWebKit = args.includes('--webkit');
const build = await realpath(args.find(arg => !arg.startsWith('--')) ?? 'dist');
await realpath(resolve(build, 'tour.html'));
const homes = 'https://homes.ci.computer';
const local = 'http://127.0.0.1:41886';
const endpoint = 'http://127.0.0.1:11434/api/chat';
const model = 'gemma3:1b';
const secret = 'Private guest note 4136';
const first = 'Give the fictional festival a name.';
const reply = 'The evening of the silver gull.';
const second = 'Suggest a colour for the festival banner.';
const late = 'This cancelled answer must never be shown.';

async function walk(browser, stop) {
  const district = stop ? 'village' : 'city';
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 820 } });
  context.setDefaultTimeout(30000);
  const helper = await context.newPage();
  const errors = [], calls = [], lookups = [];
  const release = Promise.withResolvers();
  let expected;
  context.on('weberror', error => errors.push(error.error().message));
  await context.routeWebSocket('**/*', socket => {
    errors.push('Unexpected WebSocket');
    return socket.close();
  });
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    const reject = message => { errors.push(message); return route.abort(); };
    if (url.protocol === 'blob:' && url.origin === homes) return route.continue();
    if (url.origin === local && request.method() === 'GET') return route.continue();
    if (url.href === endpoint) {
      const headers = {
        'access-control-allow-origin': local,
        'access-control-allow-headers': 'Content-Type',
        'access-control-allow-methods': 'POST',
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      if (request.frame().page() !== helper || request.method() !== 'POST' || !expected)
        return reject('Unapproved model request');
      const turn = expected;
      expected = undefined;
      const sent = await request.allHeaders();
      if (sent.authorization || sent.cookie || sent.referer) return reject('Unexpected model credentials or referrer');
      calls.push(request.postDataJSON());
      if (turn === second) await release.promise;
      return route.fulfill({ headers, json: { message: { role: 'assistant', content: turn === first ? reply : late } } });
    }
    if (url.origin !== homes || request.method() !== 'GET' || url.pathname.startsWith('/api/'))
      return reject('Unexpected request to ' + url.origin + url.pathname);
    if (url.pathname.startsWith('/quay-tools/')) {
      const sent = await request.allHeaders();
      if (url.search || sent.cookie || sent.authorization || sent.referer) return reject('Unexpected data in Hub request');
      lookups.push(url.pathname);
    }
    const path = url.pathname === '/tour' ? '/tour.html' : decodeURIComponent(url.pathname);
    const file = await realpath(resolve(build, '.' + path)).catch(() => null);
    if (!file?.startsWith(build + sep)) return reject('Missing file ' + path);
    return route.fulfill({ path: file });
  });
  const verify = question => {
    assert.deepEqual(errors, []);
    const data = calls.at(-1);
    assert.equal(data.model, model);
    assert.equal(data.stream, false);
    assert.deepEqual(data.messages, [
      { role: 'system', content: data.messages[0].content },
      { role: 'user', content: question },
    ]);
    assert.match(data.messages[0].content, /Rose/);
    for (const word of [secret, reply, 'Hub snapshot', ...(question === second ? [first] : [])])
      assert(!JSON.stringify(data).includes(word), 'Previous chat, notes or lookup shared with Ollama');
  };
  try {
    await helper.goto(local);
    assert(await helper.locator('#stop').isDisabled());
    const [page] = await Promise.all([
      helper.waitForEvent('popup'),
      helper.getByText(stop ? 'Open village' : 'Open port', { exact: true }).click(),
    ]);
    await page.waitForURL(url => url.origin === homes && url.searchParams.get('harbour') === district);
    const panel = page.locator('html[data-live] .quay');
    const output = panel.locator('.quay-output');
    const button = id => panel.locator('[data-act="' + id + '"]').first();
    const press = id => button(id).click();
    const send = async text => {
      await panel.locator('input[aria-label="Speak or leave a memory"]').fill(text);
      await panel.locator('form:not(.quay-provider) button').click();
    };
    const storage = target => target.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
    await panel.waitFor({ timeout: 120000 });
    if (await panel.evaluate(el => el.classList.contains('compact'))) await press('toggle');
    await press('tab:People');
    await press('select:rose');
    await press('tab:Memory');
    await send(secret);
    assert((await storage(page)).includes(secret));
    await press('tab:Talk');
    await press('tab:Provider');
    const pair = panel.getByRole('button', { name: 'Pair local Ollama' });
    await pair.waitFor();
    assert.equal(await button('provider-off').count(), 0);
    await helper.getByRole('status').filter({ hasText: 'Waiting' }).waitFor();
    await pair.click();
    await helper.getByRole('status').filter({ hasText: 'Paired with Lantern Quay' }).waitFor();
    await button('provider-off').waitFor();
    assert.equal(await button('server').count(), 0);
    await send('What did I tell you last time?');
    await output.filter({ hasText: secret }).waitFor();
    assert.equal(calls.length, 0);
    assert.deepEqual(errors, []);

    expected = first;
    await send(first);
    await output.filter({ hasText: reply }).waitFor();
    verify(first);
    await press('uncloud');
    await press('hub:privacy');
    await press('hub-close');
    await press('hub:privacy');
    assert.deepEqual(lookups, []);
    await panel.getByRole('button', { name: 'Allow once' }).click();
    await panel.getByText(/Hub snapshot · /).waitFor();
    assert.deepEqual(lookups, ['/quay-tools/immich-privacy.json']);
    assert.equal(calls.length, 1);
    await press('hub-close');
    await press('tab:Talk');

    // Revoke while the model is still working. The stale answer must not
    // replace the last completed conversation or reach the guest notebook.
    expected = second;
    await Promise.all([helper.waitForRequest(r => r.url() === endpoint && r.method() === 'POST'), send(second)]);
    if (stop) await helper.getByText('Stop sharing', { exact: true }).click();
    else await press('provider-off');
    await button('tab:Provider').waitFor();
    await helper.getByRole('status').filter({ hasText: 'Sharing stopped' }).waitFor();
    release.resolve();
    verify(second);
    await press('read-last');
    await output.filter({ hasText: reply }).waitFor();
    await send('Which flag should I choose?');
    await button('read-last').waitFor();
    assert.equal(calls.length, 2);
    assert.equal(await button('provider-off').count(), 0);
    const saved = await storage(page);
    for (const word of [late, second, model, endpoint]) assert(!saved.includes(word), 'Cancelled turn or connection saved');
    assert(!(await panel.innerText()).includes(late));
    assert.equal(await storage(helper), '[{},{}]');
    assert.deepEqual(errors, []);
    console.log('Passed', district, 'pairing, chat isolation, Hub consent and cancellation by', stop ? 'helper' : 'Homes');
  } catch (error) {
    console.error(district, 'pairing failed', { errors, requests: calls.length, lookups,
      helper: await helper.getByRole('status').innerText({ timeout: 1000 }).catch(() => 'Unavailable') });
    throw error;
  } finally {
    release.resolve();
    await context.close();
  }
}

const child = spawn(process.execPath, [fileURLToPath(new URL('./quay-ollama-pair.mjs', import.meta.url)), model], {
  env: { ...process.env, QUAY_OLLAMA_PORT: '11434' }, stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  await new Promise((ready, reject) => {
    const timer = setTimeout(() => reject(new Error('Pairing page did not start')), 10000);
    child.once('error', reject);
    child.once('exit', () => { clearTimeout(timer); reject(new Error('Pairing page exited')); });
    child.stdout.on('data', bytes => {
      if (String(bytes).includes(local)) { clearTimeout(timer); ready(); }
    });
  });
  browser = useWebKit ? await webkit.launch() : await chromium.launch({
    executablePath: chromium.executablePath(),
    args: [...(process.env.QUAY_CHROME_FLAGS?.split(' ') ?? []), '--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE 127.0.0.1', '--no-proxy-server'],
  });
  await walk(browser, true);
  await walk(browser, false);
} finally {
  child.kill();
  await browser?.close();
}
