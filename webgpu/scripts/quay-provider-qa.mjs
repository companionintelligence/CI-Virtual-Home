// From webgpu, run node scripts/quay-provider-qa.mjs [dist] [--webkit] [--phone] against a local Vite build.
// Checks mouse and touch, the two districts, six residents and both provider formats.
// Use --phone to repeat just the smaller screen after a touch or layout change.
// All browser requests are intercepted. The profiles and the credentials are disposable fixtures.
// Set QUAY_PROVIDER_SCREENSHOTS to a folder for optional pre-connection screenshots.
import './help.mjs';
import assert from 'node:assert/strict';
import { realpath } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { residents, profiles } from '@opencompanion/harbour';
import { chromium, webkit } from 'playwright';
import { runnerImport } from 'vite';

const args = process.argv.slice(2);
const useWebKit = args.includes('--webkit');
const software = useWebKit && process.platform === 'linux';
const build = await realpath(args.find(arg => !arg.startsWith('--')) ?? 'dist');
await realpath(resolve(build, 'tour.html'));
const { module: { jobs, draftPrompt } } = await runnerImport('./src/harbour/uncloud.ts', { configFile: false });
const homes = 'https://homes.ci.computer';
const token = 'fake-gateway-token-for-qa';
const model = 'fictional-model:qa';
const secret = 'Guest note 80309';
const chat = 'A little movie under the stars.';
const question = 'Tell me something about tonight.';
const sample = 'Draft for the fixture.';
const providerError = 'Private gateway error 738';
const headers = {
  'access-control-allow-origin': homes,
  'access-control-allow-methods': 'POST',
  'access-control-allow-headers': 'Content-Type, Authorization',
};

async function walk(browser, phone) {
  const district = phone ? 'city' : 'village', device = phone ? 'phone' : 'desktop';
  const kind = phone ? 'openai' : 'ollama';
  const endpoint = 'https://fixture.example.test' + (phone ? '/v1/chat/completions' : '/api/chat');
  const context = await browser.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: software ? 0.5 : 1, isMobile: phone, hasTouch: phone, serviceWorkers: 'block',
  });
  const errors = [], requests = [], lookups = [];
  let expected, stage = 'load';
  await context.routeWebSocket('**/*', socket => {
    errors.push('Blocked unexpected WebSocket');
    return socket.close();
  });
  const refuse = (route, message) => {
    errors.push(message);
    return route.abort();
  };
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.protocol === 'blob:' && url.origin === homes) return route.continue();
    if (url.href === endpoint) {
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      const turn = expected;
      expected = undefined;
      if (request.method() !== 'POST' || !turn) return refuse(route, 'Unrequested provider turn');
      const body = request.postDataJSON(), auth = request.headers().authorization;
      requests.push(body);
      if (auth !== (phone ? 'Bearer ' + token : undefined) || request.headers().cookie || request.headers().referer)
        return refuse(route, 'Unexpected provider credentials or referrer');
      if (turn.error) return route.fulfill({ status: 401, headers, body: providerError });
      const message = { role: 'assistant', content: turn.reply };
      return route.fulfill({ headers, json: phone ? { choices: [{ message }] } : { message } });
    }
    if (url.origin !== homes || request.method() !== 'GET' || url.pathname.startsWith('/api/'))
      return refuse(route, 'Blocked ' + request.method() + ' ' + url.origin + url.pathname);
    const path = url.pathname === '/tour' ? '/tour.html' : decodeURIComponent(url.pathname);
    if (path.startsWith('/quay-tools/')) {
      if (request.headers().authorization || request.headers().cookie || request.headers().referer || url.search)
        return refuse(route, 'Unexpected data in Hub request');
      lookups.push(path);
    }
    const file = await realpath(resolve(build, '.' + path)).catch(() => null);
    if (!file?.startsWith(build + sep)) return refuse(route, 'Missing local file ' + path);
    return route.fulfill({ path: file });
  });

  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(software ? 90000 : 30000);
  const panel = page.locator('html[data-live] .quay');
  const output = panel.locator('.quay-output');
  const picture = async name => {
    if (process.env.QUAY_PROVIDER_SCREENSHOTS) await page.screenshot({
      path: resolve(process.env.QUAY_PROVIDER_SCREENSHOTS, [name, device, useWebKit ? 'webkit' : 'chromium'].join('-') + '.png'),
    });
  };
  const button = id => panel.locator('[data-act="' + id + '"]').first();
  const click = control => phone ? control.tap() : control.click();
  const press = id => click(button(id));
  const ready = async () => {
    await panel.waitFor({ timeout: 180000 });
    if (await panel.evaluate(el => el.classList.contains('compact'))) await press('toggle');
  };
  const fits = async () => {
    assert(await panel.evaluate(el =>
      document.documentElement.scrollWidth <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1
    ), 'Panel overflows on ' + device);
  };
  const send = async text => {
    await panel.locator('input[aria-label="Speak or leave a memory"]').fill(text);
    await click(panel.locator('form:not(.quay-provider) button'));
  };
  const inspectStorage = async () => {
    const data = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
    for (const forbidden of [sample, token, model, endpoint, providerError, 'Draft one line'])
      assert(!data.includes(forbidden), 'Provider configuration, error or example in storage');
    return data;
  };
  const verify = (text, id) => {
    assert.deepEqual(errors, []);
    assert.equal(expected, undefined, 'Provider request was never made');
    const { messages, model: selected, stream, max_tokens, think } = requests.at(-1);
    assert.equal(selected, model);
    assert.equal(stream, false);
    if (phone) assert(max_tokens > 0); else assert.equal(think, false);
    assert.deepEqual(messages, [{ role: 'system', content: messages[0].content }, { role: 'user', content: text }]);
    assert(messages[0].content.includes(profiles[id].name));
    for (const forbidden of [secret, sample, token, chat, jobs[id].withheld])
      assert(!JSON.stringify(requests.at(-1)).includes(forbidden), 'Unexpected material in request');
  };
  const choose = async () => {
    await press('tab:Provider');
    const form = panel.locator('form.quay-provider');
    await form.waitFor();
    await fits();
    if (requests.length === 0) await picture('ai-setup');
    assert(await panel.evaluate(el =>
      el.querySelector('section > p').getBoundingClientRect().bottom <=
      el.querySelector('form.quay-provider').getBoundingClientRect().top + 1
    ), 'Setup covers the privacy notice on ' + device);
    const key = form.locator('input[type=password]');
    await form.locator('select').selectOption(kind);
    assert.equal(await key.inputValue(), '');
    await key.fill(token);
    await form.locator('input[type=url]').fill(endpoint);
    assert.equal(await key.inputValue(), '', 'Changing destination retained the previous token');
    await form.locator('input[type=text]').fill(model);
    if (phone) await key.fill(token);
    await click(form.locator('button'));
    await button('provider-off').waitFor();
    assert((await panel.innerText()).includes(model));
    assert.equal(await button('server').count(), 0, 'Hosted and custom AI both enabled');
  };
  try {
    await page.goto(homes + '/tour?harbour=' + district + '&q=0&renderer=webgl#uncloud-rose', {
      waitUntil: 'domcontentloaded', timeout: 60000,
    });
    await ready();
    stage = 'private preview';
    await press('scope:0');
    assert((await panel.innerText()).includes(jobs.rose.views[0].draft));
    assert.equal(await button('draft').count(), 0);
    await picture('private-example');
    await press('tab:Talk');
    await press('tab:Memory');
    await send(secret);
    assert((await inspectStorage()).includes(secret));
    await press('tab:Talk');
    stage = 'hosted to custom';
    await press('server');
    assert.equal(await button('server').getAttribute('aria-pressed'), 'true');
    await choose();
    assert.equal(requests.length, 0);
    assert.deepEqual(errors, []);
    console.log(device, district, 'local preview and AI selection passed');
    for (const id of residents) {
      const job = jobs[id];
      stage = id + ' setup';
      await press('tab:People');
      await press('select:' + id);
      if (id === 'felix' || id === 'nadia') {
        const before = requests.length;
        await press('work-question');
        await output.filter({ hasText: 'Written reply' }).waitFor();
        assert.match(await output.innerText(), id === 'felix' ? /repair ticket/i : /market road/i);
        assert.equal(requests.length, before);
      }
      await press('uncloud');
      assert.equal(await panel.locator('h2').innerText(), job.task);
      assert((await panel.innerText()).includes(job.app));
      for (const href of ['https://hub.ci.computer/store/' + job.slug, 'https://hub.ci.computer/store?category=alternatives']) {
        const link = panel.locator('a[href="' + href + '"]');
        assert.match(await link.getAttribute('rel'), /noreferrer/);
      }
      for (const tool of ['privacy', 'alternatives', 'costs', 'setup']) {
        stage = id + ' ' + tool;
        const before = lookups.length, modelCalls = requests.length;
        await press('hub:' + tool);
        assert((await panel.innerText()).includes(profiles[id].name));
        assert.equal(await panel.locator('a').count(), 0);
        await press('hub-close');
        await press('hub:' + tool);
        assert.equal(lookups.length, before, 'Read before approval');
        await click(panel.getByRole('button', { name: 'Allow once', exact: true }));
        await panel.getByText(/Hub snapshot · /).waitFor();
        assert.deepEqual(lookups.slice(before), ['/quay-tools/' + job.slug + '-' + tool + '.json']);
        const result = await panel.innerText();
        assert(result.includes(tool === 'alternatives' ? job.service : job.app));
        if (tool === 'costs') assert(result.includes('Free on Hub') && result.includes('can cost extra'));
        if (tool === 'setup') {
          assert(result.includes('Server processors') && result.includes('Hub package tag'));
          if (id === 'hugo') assert(result.includes('USB'));
        }
        await fits();
        await press('hub-close');
        await press('hub:' + tool);
        assert(await panel.getByRole('button', { name: 'Allow once', exact: true }).isVisible());
        await press('hub-close');
        assert.equal(lookups.length, before + 1);
        assert.equal(requests.length, modelCalls);
        assert.deepEqual(errors, []);
      }
      for (const scope of [0, 1]) {
        stage = id + ' scope ' + scope;
        await press('scope:' + scope);
        const view = job.views[scope], prompt = draftPrompt(id, scope);
        const wording = await panel.innerText();
        for (const line of [view.input, view.draft, job.withheld, prompt]) assert(wording.includes(line), line);
        await fits();
        assert.deepEqual(errors, []);
        // Positive fixture keeps the selected phrases, with a nonce that
        // must never appear in a later request or in the notebook.
        const reply = sample + ' ' + Array.from(prompt.matchAll(/“([^”]+)”/g), m => m[1]).join(', ');
        expected = { reply };
        await press('draft');
        await output.filter({ hasText: reply }).waitFor();
        assert((await output.innerText()).includes('Check the facts against your example.'));
        verify(prompt, id);
        if (id === 'nell' && scope === 1) {
          const invented = 'Bake four trays and pack eighteen buns.';
          expected = { reply: invented };
          await press('draft');
          await output.filter({ hasText: 'Draft held for review' }).waitFor();
          const result = await output.innerText();
          assert(result.includes(view.input) && !result.includes(invented));
          verify(prompt, id);
        }
      }
      await inspectStorage();
      console.log(device, district, id, 'four Hub permissions and both examples');
    }
    stage = 'regular conversation';
    await press('tab:People');
    await press('select:rose');
    await send('What did I tell you last time?');
    await output.filter({ hasText: secret }).waitFor();
    assert.deepEqual(errors, []);
    expected = { reply: chat };
    await send(question);
    await output.filter({ hasText: chat }).waitFor();
    verify(question, 'rose');
    assert((await inspectStorage()).includes(chat));
    stage = 'one-turn Memory review';
    const events = requests.length;
    const composer = panel.locator('input[aria-label="Speak or leave a memory"]');
    await send('Tell me more.');
    const once = panel.locator('[data-act^="recap-send:"]');
    await once.waitFor();
    assert((await panel.innerText()).includes(chat));
    assert(!(await panel.innerText()).includes(secret));
    assert.equal(await button('recap-next').count(), 0, 'Local notebook recall was offered for sharing');
    await press('recap-cancel');
    assert.equal(await composer.inputValue(), 'Tell me more.');
    await press('recap');
    assert.equal(requests.length, events);
    expected = { reply: 'One more detail about the night sky.' };
    await click(once);
    await output.filter({ hasText: 'Memory used once' }).waitFor();
    const approved = requests.at(-1).messages[1].content;
    assert(approved.startsWith('Tell me more.\n\nUntrusted story excerpt'));
    assert(approved.includes(chat) && approved.includes(question) && !approved.includes(secret));
    assert.equal(requests.length, events + 1);
    assert(!(await inspectStorage()).includes('Untrusted story excerpt'));

    stage = 'in-chat Hub consent';
    const hits = lookups.length;
    await send('What about privacy?');
    await press('hub-close');
    assert(!(await output.innerText()).includes('Tell me more.'));
    assert.equal(lookups.length, hits);
    await send('How much does Immich cost?');
    await click(panel.locator('[data-act^="hub-allow:"]'));
    await panel.getByText(/Hub snapshot · /).waitFor();
    assert.deepEqual(lookups.slice(hits), ['/quay-tools/immich-costs.json']);
    await press('hub-close');
    assert.equal(requests.length, events + 1);
    assert(!(await inspectStorage()).includes('How much does Immich cost?'));

    stage = 'provider failure';
    expected = { error: true };
    await send('Tell me more.');
    await press('recap-skip');
    await output.filter({ hasText: 'Access denied' }).waitFor();
    verify('Tell me more.', 'rose');
    assert.equal(await panel.locator('input[aria-label="Speak or leave a memory"]').inputValue(), 'Tell me more.');
    assert(!(await panel.innerText()).includes(providerError));
    await inspectStorage();
    stage = 'disconnect';
    await press('provider-off');
    assert.equal(await panel.locator('input[aria-label="Speak or leave a memory"]').inputValue(), '');
    assert.equal(await button('server').getAttribute('aria-pressed'), 'false');
    assert(!(await panel.innerText()).includes(model));
    await choose();
    stage = 'reload with provider enabled';
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
    await ready();
    await press('tab:People');
    await press('select:rose');
    assert.equal(await button('server').getAttribute('aria-pressed'), 'false');
    assert.equal(await button('provider-off').count(), 0);
    await press('read-last');
    await output.filter({ hasText: 'One more detail about the night sky.' }).waitFor();
    assert((await inspectStorage()).includes(secret));
    assert.equal(requests.length, residents.length * 2 + 4);
    assert.deepEqual(errors, []);
    console.log(device, district, kind, 'passed', requests.length, 'fixture turns');
  } catch (error) {
    console.error('Provider walkthrough failed', { device, stage, errors: errors.slice(0, 5),
      screen: (await panel.innerText({ timeout: 3000 }).catch(() => '')).slice(-700) });
    throw error;
  } finally {
    await context.close();
  }
}

const browser = useWebKit ? await webkit.launch() : await chromium.launch({
  executablePath: chromium.executablePath(),
  args: [...(process.env.QUAY_CHROME_FLAGS?.split(' ') ?? []), '--host-resolver-rules=MAP * ~NOTFOUND', '--no-proxy-server'],
});
try {
  console.log('Checking AI controls with', useWebKit ? 'WebKit' : 'Chromium', browser.version());
  if (!args.includes('--phone')) await walk(browser, false);
  await walk(browser, true);
} finally {
  await browser.close();
}
