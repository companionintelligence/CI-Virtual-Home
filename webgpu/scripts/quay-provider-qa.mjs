// From webgpu, run node scripts/quay-provider-qa.mjs [dist] [--webkit] [--phone] against a local Vite build.
// Checks mouse and touch, the two districts, six residents and both provider formats.
// Use --phone to repeat just the smaller screen after a touch or layout change.
// All browser requests are intercepted. The profiles and the credentials are disposable fixtures.
// Set QUAY_PROVIDER_SCREENSHOTS to a folder for optional pre-connection screenshots.
import './help.mjs';
import { quayControls } from './quay-controls.mjs';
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
const secret = 'I brought a boat named Quay-80309.';
const chat = 'A little movie under the stars.';
const question = 'Tell me something about tonight.';
const followUp = 'Tell me more.';
const followUpReply = 'One more detail about the night sky.';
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
  // A tab left open across the upgrade must not attempt an account restore.
  // The route guard above rejects any such request, including a preflight.
  await page.addInitScript(() => {
    sessionStorage.setItem('lantern-quay:tab:1', JSON.stringify({
      origin: 'https://memory.example.test', token: 'x'.repeat(43), expiresAt: Date.now() + 600000,
    }));
  });
  const { panel, button, activate: click, reveal, press, ready, skip, checkPrivacy } = quayControls(page, phone);
  const output = panel.locator('.quay-output');
  const picture = async name => {
    if (process.env.QUAY_PROVIDER_SCREENSHOTS) await page.screenshot({
      path: resolve(process.env.QUAY_PROVIDER_SCREENSHOTS, [name, device, useWebKit ? 'webkit' : 'chromium'].join('-') + '.png'),
    });
  };
  const fits = async () => {
    assert(await panel.evaluate(el =>
      document.documentElement.scrollWidth <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1
    ), 'Panel overflows on ' + device);
  };
  const send = async text => {
    await panel.locator('input[aria-label="Talk to a neighbour"]').fill(text);
    await click(panel.locator('form:not(.quay-provider) button'));
  };
  const checkInPanel = async target => {
    if (!phone) return;
    assert(await target.evaluate(el => {
      const box = el.getBoundingClientRect(), pane = el.closest('.quay').getBoundingClientRect();
      const centre = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return box.top >= pane.top && box.bottom <= pane.bottom && el.contains(centre);
    }), 'Clipped or covered on touch screen: ' + target);
  };
  const privacyQuestions = [
    'If my repair tickets are on Companion Core, does that mean this live chat stays entirely on my own computer?',
    'Will what I type be used to train a model?',
    'How long do you retain my messages?',
    'Is this chat encrypted end to end?',
  ];
  const privacyReply = async destination => {
    const before = [requests.length, lookups.length];
    for (const prompt of privacyQuestions) {
      await send(prompt);
      await output.filter({ hasText: prompt }).filter({ hasText: destination }).waitFor();
      await checkInPanel(panel.locator('h2:has(.quay-speaker)'));
      const reply = await output.innerText();
      assert.match(reply, /Answered here · No message sent/);
      assert(!reply.includes(endpoint) && !reply.includes(token));
    }
    assert.deepEqual([requests.length, lookups.length], before);
    assert.deepEqual(errors, []);
  };
  const inspectStorage = () => checkPrivacy(
    ...privacyQuestions, secret, question, chat, followUp, followUpReply, sample, token, model, endpoint, providerError,
    'Draft one line', 'How much does Immich cost?',
  );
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
    await reveal('provider-off');
    assert((await panel.innerText()).includes(model));
    assert.equal(await button('server').count(), 0, 'Hosted and custom AI both enabled');
  };
  try {
    const path = '/tour?harbour=' + district + '&q=0&renderer=webgl';
    await page.goto(homes + path + (phone ? '#uncloud-rose' : ''), {
      waitUntil: 'domcontentloaded', timeout: 60000,
    });
    await panel.waitFor({ state: 'attached', timeout: 180000 });
    if (phone) {
      assert(!(await skip.isVisible()), 'Guide blocked a direct link');
    } else {
      stage = 'first visit';
      const guide = page.locator('.quay-guide');
      await guide.waitFor();
      await picture('welcome');
      await click(guide.locator('[data-act="guide:people"]'));
      for (const id of residents) assert(await guide.locator('[data-act="guide:meet:' + id + '"]').isVisible());
      await click(guide.locator('[data-act="guide:meet:rose"]'));
      await guide.waitFor({ state: 'hidden' });
      assert.match(await panel.locator('h2').innerText(), /Rose/);
      await press('uncloud');
    }
    stage = 'private preview';
    await press('scope:0');
    assert((await panel.innerText()).includes(jobs.rose.views[0].draft));
    assert.equal(await button('draft').count(), 0);
    await picture('private-example');
    await press('tab:Talk');
    await privacyReply('Questions stay on this device');
    await send(secret);
    await output.filter({ hasText: 'Written reply' }).waitFor();
    await inspectStorage();
    stage = 'hosted to custom';
    const field = panel.locator('input[aria-label="Talk to a neighbour"]');
    await field.fill('Unsent in local mode');
    await press('server');
    assert.equal(await field.inputValue(), '', 'A local draft must never cross a provider change');
    await checkInPanel(field);
    const settings = panel.getByRole('button', { name: 'Voice and AI settings' });
    await checkInPanel(settings);
    await click(settings);
    await checkInPanel(button('server'));
    await press('toggle');
    assert(!(await field.isVisible()));
    await press('toggle');
    await checkInPanel(field);
    assert.equal(await button('server').getAttribute('aria-pressed'), 'true');
    stage = 'local privacy reply while hosted chat is on';
    await privacyReply('OpenCompanion receives your question and public story context');
    const privateText = 'My password is NEVER-SEND-8217';
    await send(privateText);
    await output.filter({hasText:'Answered here · No message sent'}).waitFor();
    assert(!(await panel.innerText()).includes('NEVER-SEND-8217'));
    await checkPrivacy(privateText);
    await send('Remember that ' + secret);
    await output.filter({ hasText: 'I don’t save personal notes or chats.' }).waitFor();
    assert.doesNotMatch(await output.innerText(), /Live AI unavailable/);
    assert(!(await output.innerText()).includes(secret));
    assert.match(await output.innerText(), /Answered here/);
    await inspectStorage();
    assert.deepEqual(errors, []);
    stage = 'hosted to custom';
    await choose();
    assert.equal(requests.length, 0);
    assert.deepEqual(errors, []);
    console.log(device, district, 'local preview and AI selection passed');
    for (const id of residents) {
      const job = jobs[id];
      stage = id + ' setup';
      await press('tab:People');
      await press('select:' + id);
      if (id === 'felix') await privacyReply(new URL(endpoint).host);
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
        await checkInPanel(button('hub-close'));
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
        // must never appear in a later request or in browser storage.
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
    expected = { reply: chat };
    await send(question);
    await output.filter({ hasText: chat }).waitFor();
    verify(question, 'rose');
    await inspectStorage();
    stage = 'independent follow-up';
    const events = requests.length;
    expected = { reply: followUpReply };
    await send(followUp);
    await output.filter({ hasText: followUpReply }).waitFor();
    verify(followUp, 'rose');
    assert(!JSON.stringify(requests.at(-1)).includes(question), 'Previous question in the next request');
    assert.equal(requests.length, events + 1);
    await inspectStorage();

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
    await inspectStorage();

    stage = 'claim of private file access';
    const unsupported = phone
      ? "I can share a single still from your family album that I've already selected for the festival poster, if you approve the public catalogue lookup, that is."
      : 'I fetched your private files from Hub.';
    expected = { reply: unsupported };
    await send(followUp);
    await output.filter({ hasText: 'AI reply withheld' }).waitFor();
    const warning = await output.innerText();
    assert(warning.includes('I can’t open accounts') && warning.includes('public listing') && warning.includes('pier sketch') && !warning.includes(unsupported));
    assert.equal(lookups.length, hits + 1);
    verify(followUp, 'rose');

    stage = 'provider failure';
    expected = { error: true };
    await send(followUp);
    await output.filter({ hasText: 'Access denied' }).waitFor();
    verify(followUp, 'rose');
    assert.equal(await panel.locator('input[aria-label="Talk to a neighbour"]').inputValue(), 'Tell me more.');
    assert(!(await panel.innerText()).includes(providerError));
    await inspectStorage();
    stage = 'disconnect';
    await press('provider-off');
    assert.equal(await panel.locator('input[aria-label="Talk to a neighbour"]').inputValue(), '');
    assert.equal(await button('server').getAttribute('aria-pressed'), 'false');
    assert(!(await panel.innerText()).includes(model));
    await choose();
    stage = 'explicit local-only request';
    const beforeOptOut = [requests.length, lookups.length];
    await send('Do not send the following question to the AI.');
    await output.filter({ hasText: 'Live AI is off' }).waitFor();
    assert.equal(await button('provider-off').count(), 0);
    assert.equal(await button('server').getAttribute('aria-pressed'), 'false');
    await send('Tell me about tonight.');
    await output.filter({ hasText: /Written reply|On-device AI/ }).waitFor();
    assert.deepEqual([requests.length, lookups.length], beforeOptOut);
    await choose();
    stage = 'restoring a page from the back-forward cache';
    await field.fill('Private unsent draft');
    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    assert.equal(await field.inputValue(), '');
    assert.equal(await button('provider-off').count(), 0);
    assert.equal(await button('server').getAttribute('aria-pressed'), 'false');
    assert(!(await panel.innerText()).includes(model));
    await choose();
    stage = 'reload with provider enabled';
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
    await panel.waitFor({ state: 'attached', timeout: 180000 });
    if (!phone) assert(!(await skip.isVisible()), 'A completed guide reopened on reload');
    await ready();
    await press('tab:People');
    await press('select:rose');
    assert.equal(await button('server').getAttribute('aria-pressed'), 'false');
    assert.equal(await button('provider-off').count(), 0);
    assert(!(await panel.innerText()).includes(followUpReply));
    await inspectStorage();
    assert.equal(requests.length, residents.length * 2 + 5);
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
