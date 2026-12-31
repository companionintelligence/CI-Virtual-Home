// Run from webgpu with node test/guideAI.browser.mjs. No installed AI, running
// server, credentials or external network. The only hosts are test fixtures.
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'vite';
import { chromium } from 'playwright';
import { storyChoice } from '../src/people/storyChoices.ts';

const root = resolve(import.meta.dirname, '..');
const files = await readdir(resolve(root, 'public/companions'));
const guides = files.filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
assert.equal(guides.length, 44);
const [bundle] = await build({
  root, configFile: false, logLevel: 'error', publicDir: false,
  build: { write: false, lib: { entry: resolve(root, 'src/harbour/guideAI.ts'), formats: ['es'] } },
});
const origin = 'https://homes.example.test';
const address = kind => 'https://fixture.example.test' + (kind === 'ollama' ? '/api/chat' : '/v1/chat/completions');
const headers = { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'Content-Type, Authorization', 'access-control-allow-methods': 'POST' };
const token = 'synthetic-qa-only';
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND', '--no-proxy-server'] });
try {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(8000);
  const issues = [];
  let expected, calls = 0;
  page.on('pageerror', e => issues.push(e.message));
  await page.route('**/*', async route => {
    const request = route.request(), url = request.url();
    const refuse = reason => { issues.push(reason); return route.abort(); };
    if (url === origin + '/') return route.fulfill({
      contentType: 'text/html', body: '<main></main><script type="module">import {mountGuideAI} from "/guide.js";window.mount=mountGuideAI</script>',
    });
    if (url === origin + '/guide.js') return route.fulfill({ contentType: 'text/javascript', body: bundle.output[0].code });
    if (!expected || url !== address(expected.kind)) return refuse('Unexpected destination or unapproved request');
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const { kind, messages, reply } = expected;
    expected = undefined;
    calls++;
    const body = request.postDataJSON(), outgoing = await request.allHeaders();
    if (request.method() !== 'POST' || outgoing.cookie || outgoing.referer ||
        outgoing.authorization !== (kind === 'ollama' ? undefined : 'Bearer ' + token)) return refuse('Unexpected headers');
    if (body.model !== 'fixture' || body.stream !== false || body.tools ||
        JSON.stringify(body.messages) !== JSON.stringify(messages) ||
        /synthetic-qa-only|unpublished/i.test(request.postData())) return refuse('Unreviewed model data');
    const message = { role: 'assistant', content: reply };
    return route.fulfill({ headers, json: kind === 'ollama' ? { message } : { choices: [{ message }] } });
  });
  await page.goto(origin);
  const action = name => page.getByRole('button', { name, exact: true });
  const mount = async place => {
    await page.evaluate(({ place, question }) => {
      window.dispose?.();
      window.dispose = window.mount(document.querySelector('main'), {
        place, question, name: 'Unpublished profile', role: 'Unpublished role',
        selected: 'Unpublished choice', transcript: 'Unpublished conversation',
      });
    }, { place, question: storyChoice(place).question });
    assert.equal(await page.locator('input[type=password]').inputValue(), '');
    assert.equal(await page.locator('input[type=text]').inputValue(), '');
  };
  async function preview(place, kind) {
    await mount(place);
    const password = page.locator('input[type=password]');
    await password.fill(token);
    await page.locator('select').selectOption(kind);
    assert.equal(await password.inputValue(), '');
    await password.fill(token);
    await page.locator('input[type=url]').fill(address(kind));
    assert.equal(await password.inputValue(), '');
    await page.locator('input[type=text]').fill('fixture');
    if (kind === 'openai') await password.fill(token);
    await action('Review request').click();
    await action('Send once').waitFor();
    const actions = page.getByRole('group', { name: 'Send this request?' });
    assert.deepEqual(await actions.locator('button').allTextContents(), ['Keep this offline', 'Send once']);
    const [system, question] = await page.locator('strong + p').allTextContents();
    assert.equal(question, storyChoice(place).question);
    assert(system?.includes('fictional guide'));
    assert(!(await page.locator('main').innerText()).includes(token));
    assert.equal(await page.locator('form').count(), 0);
    return [{ role: 'system', content: system }, { role: 'user', content: question }];
  }
  await preview(guides[0], 'openai');
  await action('Keep this offline').click();
  await page.locator('.guide-ai').waitFor({ state: 'detached' });
  assert.equal(calls, 0);
  for (const [index, place] of guides.entries()) {
    const kind = index % 2 ? 'ollama' : 'openai';
    const messages = await preview(place, kind);
    assert.equal(calls, index);
    const reply = index === 0 ? 'This stays between us.' : '<b>One fictional variation.</b>';
    expected = { kind, messages, reply };
    await action('Send once').click();
    await page.getByText('AI variation', { exact: true }).waitFor();
    assert.equal(expected, undefined);
    assert.equal(calls, index + 1);
    assert.equal(await action('Send once').count(), 0);
    const result = page.locator('.guide-ai [role=status]');
    if (index === 0) assert.match(await result.innerText(), /Reply withheld/);
    else assert.equal(await result.innerText(), reply);
    assert.equal(await result.locator('b').count(), 0);
  }
  await preview(guides[0], 'openai');
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  await page.locator('.guide-ai').waitFor({ state: 'detached' });
  assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
  assert.equal(calls, guides.length);
  assert.deepEqual(issues, []);
  console.log('44 guide previews matched 44 intercepted model requests. No external services contacted.');
} finally {
  await browser.close();
}
