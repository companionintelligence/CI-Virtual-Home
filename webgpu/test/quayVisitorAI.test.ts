import { afterEach, expect, it, vi } from 'vitest';
import { profiles, residents } from '@opencompanion/harbour';
import { personas } from '../src/harbour/personas';
import { draftPrompt, draftWarning, jobs } from '../src/harbour/uncloud';
import { visits } from '../src/harbour/villageLife';
import { createChatProvider } from '../packages/opencompanion-worlds';
import { createVisitorAI, isNotebookQuestion, VisitorAIError, type VisitorAIConfig } from '../src/harbour/visitorAI';

const ollama = { kind: 'ollama', model: 'llama3.2:3b', endpoint: 'http://127.0.0.1:11434/api/chat' } as const;
const compatible = {
  kind: 'openai', endpoint: 'https://gateway.example.test/v1/chat/completions', model: 'team/harbour-7b',
  token: 'disposable.key-123',
} as const;
const request = vi.fn<typeof fetch>();
function mockFetch() {
  vi.stubGlobal('fetch', request);
  return request;
}
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  request.mockReset();
});

it('makes no connections until asked and never stores the key in settings, browser storage or request bodies', async () => {
  const setItem = vi.fn();
  vi.stubGlobal('sessionStorage', { setItem });
  vi.stubGlobal('localStorage', { setItem });
  mockFetch().mockResolvedValueOnce(Response.json({ choices: [{ message: { content: 'Rose: A little to the left.' } }] }));
  const setup = { ...compatible };
  const provider = createVisitorAI(setup);
  expect(request).not.toHaveBeenCalled();
  expect(JSON.stringify(provider)).not.toContain(compatible.token);
  expect(JSON.stringify(createChatProvider(setup))).not.toContain(compatible.token);
  expect(Object.isFrozen(provider)).toBe(true);
  Object.assign(setup, { endpoint: 'https://elsewhere.example.test/v1/chat/completions', token: 'changed' });
  expect(await provider.ask('rose', '  Where is the hook? ')).toBe('A little to the left.');
  expect(setItem).not.toHaveBeenCalled();
  expect(request).toHaveBeenCalledOnce();
  const [destination, init] = request.mock.calls[0];
  expect(destination).toBe(compatible.endpoint);
  expect(init).toMatchObject({
    credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', cache: 'no-store',
    mode: 'cors', method: 'POST', signal: expect.any(AbortSignal),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + compatible.token },
  });
  expect(init!.body).not.toContain(compatible.token);
  expect(JSON.parse(String(init!.body))).toEqual({
    model: compatible.model, stream: false, max_tokens: 360,
    messages: [{ role: 'system', content: expect.stringContaining(visits.rose.work) }, { role: 'user', content: 'Where is the hook?' }],
  });
});

it('refuses to forward the two fixed work answers from a direct adapter call', async () => {
  mockFetch();
  for (const config of [ollama, compatible]) {
    const provider = createVisitorAI(config);
    for (const id of ['nadia', 'felix'] as const) {
      await expect(provider.ask(id, ' ' + visits[id].question + ' ')).rejects.toThrow(VisitorAIError);
    }
  }
  expect(request).not.toHaveBeenCalled();
});

it('sends just the chosen resident’s public facts and current question to Ollama', async () => {
  const getItem = vi.fn(() => 'private notebook');
  vi.stubGlobal('localStorage', { getItem });
  mockFetch().mockImplementation(async () => Response.json({ message: { content: 'Yes.' } }));
  const provider = createVisitorAI(ollama);
  for (const id of residents) {
    const question = id === 'felix' || id === 'nadia' ? 'What makes you smile at ' + visits[id].name + '?' : visits[id].question;
    expect(await provider.ask(id, question)).toBe('Yes.');
    const [destination, init] = request.mock.calls.at(-1)!;
    expect(destination).toBe(ollama.endpoint);
    expect(init!.headers).toEqual({ 'Content-Type': 'application/json' });
    const payload = JSON.parse(String(init!.body));
    expect(payload).toEqual({
      model: ollama.model, stream: false, think: false, options: { num_predict: 120, temperature: 0.58 },
      messages: [{ role: 'system', content: expect.any(String) }, { role: 'user', content: question }],
    });
    const system = payload.messages[0].content;
    for (const fact of [profiles[id].name, personas[id].role, personas[id].motive, visits[id].work]) expect(system).toContain(fact);
    for (const other of residents.filter(r => r !== id)) expect(init!.body).not.toContain(visits[other].question);
  }
  expect(request).toHaveBeenCalledTimes(residents.length);
  expect(getItem).not.toHaveBeenCalled();
});

it('asks for the selected task instead of giving a small model a quoted title to repeat', () => {
  for (const id of residents) {
    for (const scope of [0, 1] as const) {
      expect(draftPrompt(id, scope)).not.toContain(jobs[id].task);
      expect(draftPrompt(id, scope)).toContain(jobs[id].views[scope].input);
      expect(draftPrompt(id, scope).length).toBeLessThanOrEqual(384);
    }
  }
  expect(draftPrompt('liv', 0)).not.toMatch(/seconds|rings/i);
  expect(draftPrompt('liv', 1)).toContain('seconds');
  expect(draftPrompt('nell', 0)).not.toMatch(/tray/i);
  expect(draftPrompt('nell', 1)).toContain('tray');
});

it('keeps the selected facts intact across twelve short drafts', () => {
  const drafts = {
    rose: ['A lonely lantern on the empty pier.', 'Meet us at the pier for the ferry at dusk.'],
    nell: ['Pack eight buns for the eight deckhands.', 'Bake two trays and pack eight buns for the eight deckhands. Keep four as spares.'],
    felix: ['Lantern 14 has new glass.', 'Hugo collected Lantern 14 for a wick.'],
    hugo: ['Try the amber lamp in the nursery.', 'Try sea green against the amber pier.'],
    nadia: ['At high tide, avoid the lower steps.', 'High tide covers the steps. The market road stays dry.'],
    liv: ['Play “Harbour bell”.', 'Harbour bell — three rings in seven seconds. Ten seconds on air.'],
  };
  for (const id of residents) {
    for (const scope of [0, 1] as const) {
      const prompt = draftPrompt(id, scope);
      expect(draftWarning(id, prompt, drafts[id][scope])).toBeUndefined();
      const warning = draftWarning(id, prompt, 'Unrelated question');
      expect(warning).toContain(jobs[id].views[scope].input);
      expect(warning).not.toContain(jobs[id].withheld);
      expect(warning).not.toContain('Unrelated question');
    }
  }
});

it('holds observed model errors, extra quantities and wider-scope claims for review', () => {
  for (const [id, scope, reply] of [
    ['nell', 1, 'Bake four full trays to pack eighteen buns.'],
    ['nell', 1, 'Bake two trays and pack eight buns. Pack 12 buns instead.'],
    ['nell', 1, 'Bake two trays, pack eight buns, then pack twelve buns.'],
    ['nell', 0, 'Pack eight buns for the deckhands, for each deckhand.'],
    ['nell', 0, 'Pack eight buns for the deckhands on trays.'],
    ['nadia', 0, 'Avoid the lower steps at high tide. Try the market road.'],
    ['nadia', 0, 'Visitors must avoid the lower steps at high tide because they are currently underwater.'],
    ['nadia', 1, 'High tide covers the steps right now. The market road stays dry.'],
    ['nadia', 1, 'High tide covers the steps.'],
    ['hugo', 1, 'Amber lamps cast a warm glow on the weathered wood.'],
    ['hugo', 1, 'Do not try sea green against the amber pier.'],
    ['felix', 0, 'Lantern 14. New glass fitted. Hugo collected it for a wick.'],
    ['rose', 0, 'A lantern on an empty pier at dusk.'],
    ['liv', 0, 'Play Harbour bell for seven seconds.'],
  ] as const) {
    expect(draftWarning(id, draftPrompt(id, scope), reply), reply).toContain('Draft held');
  }
  expect(draftWarning('rose', draftPrompt('liv', 0), 'Harbour bell.')).toContain('Choose an example');
});

it('isolates all twelve example briefs from the public backstory, wider view and withheld details', async () => {
  mockFetch().mockImplementation(async () => Response.json({ message: { content: 'A line.' } }));
  const provider = createVisitorAI(ollama);
  for (const id of residents) {
    for (const scope of [0, 1] as const) {
      const prompt = draftPrompt(id, scope);
      expect(await provider.draft(id, prompt)).toBe('A line.');
      const body = String(request.mock.calls.at(-1)![1]!.body);
      const messages = JSON.parse(body).messages;
      expect(messages).toEqual([
        { role: 'system', content: expect.stringContaining(profiles[id].name + ', ' + personas[id].role) },
        { role: 'user', content: prompt },
      ]);
      for (const excluded of [visits[id].work, personas[id].motive, jobs[id].withheld])
        expect(body).not.toContain(excluded);
      for (const view of jobs[id].views) expect(messages[0].content).not.toContain(view.input);
      if (scope === 0) expect(body).not.toContain(jobs[id].views[1].input);
      if (id === 'nadia' && scope === 0) expect(body).not.toMatch(/market road/i);
    }
  }
  await expect(provider.draft('rose', draftPrompt('liv', 1))).rejects.toThrow(VisitorAIError);
  await expect(provider.draft('liv', 'Send a private note.')).rejects.toThrow(VisitorAIError);
  expect(request).toHaveBeenCalledTimes(12);
});

it('keeps compatibility settings generic even when a gateway shares an Ollama port', async () => {
  mockFetch().mockImplementation(async () => Response.json({ choices: [{ message: { content: 'Yes.' } }] }));
  for (const host of ['http://127.0.0.1:11434', 'http://localhost:1234', 'https://other.example.test:11434']) {
    const config = { kind: 'openai', model: 'qwen3.5:4b', endpoint: host + '/v1/chat/completions' } as const;
    expect(await createVisitorAI(config).ask('liv', 'More music?')).toBe('Yes.');
    const body = JSON.parse(String(request.mock.calls.at(-1)![1]!.body));
    expect(body).not.toHaveProperty('reasoning_effort');
    expect(body).not.toHaveProperty('think');
    expect(body.max_tokens).toBe(360);
  }
});

it('explains rejected Ollama settings and exhausted reasoning budgets without exposing errors or retrying', async () => {
  mockFetch().mockResolvedValueOnce(new Response('unsupported think flag', { status: 400 }))
    .mockResolvedValueOnce(Response.json({ choices: [{ finish_reason: 'length', message: { content: '', reasoning: 'private' } }] }));
  await expect(createVisitorAI(ollama).ask('liv', 'Hello?')).rejects.toThrow(/turning off thinking/);
  await expect(createVisitorAI(compatible).ask('liv', 'Hello?')).rejects.toThrow(/reply limit/);
  expect(request).toHaveBeenCalledTimes(2);
});

it('lets another world choose its own public prompt without importing Lantern Quay', async () => {
  mockFetch().mockResolvedValueOnce(Response.json({ message: { content: 'I light the lamp.' } }));
  const actor = createChatProvider(ollama);
  for (const invalid of [' ', 'a'.repeat(1501)])
    await expect(actor.ask(invalid, 'Who lights the lamp?')).rejects.toThrow(VisitorAIError);
  const system = 'You are a lighthouse keeper.', question = 'Who lights the lamp?';
  expect(await actor.ask(system, question)).toBe('I light the lamp.');
  expect(request).toHaveBeenCalledOnce();
  expect(JSON.parse(String(request.mock.calls[0][1]!.body)).messages).toEqual([
    { role: 'system', content: system }, { role: 'user', content: question },
  ]);
});

it('accepts loopback and secure custom gateways and normalises a trailing slash', () => {
  for (const base of ['http://localhost:11434', 'http://[::1]:11434', 'https://ai.example.test/ollama', 'https://ai.example.test:9443'])
    expect(createVisitorAI({ ...ollama, endpoint: base + '/api/chat/' }).endpoint).toBe(base + '/api/chat');
});

it('rejects ambiguous addresses, mismatched APIs, credentials in URLs, cloud Ollama models and invalid headers before any fetch', () => {
  mockFetch();
  const invalid: Partial<VisitorAIConfig>[] = [
    ...['http://192.168.1.5', 'http://localhost.example.test', 'http://localhost.', 'http://127.0.0.2', 'http://127.1',
      'https://Alice:password@ai.test','https://@ai.test', 'https://ai.test/%40', 'https://ai.test/a/..', 'https://ai.test\\@wrong',
      'https://ai.test/#', 'https://ai.test/?token=x', 'https://ai.test:99999', 'file://ai.test', '//ai.test', 'data:', 'https://ai.test\n']
      .map(host => ({ endpoint: host + '/api/chat' })),
    ...['?', '#', '?key=x', '#key', '/abc'].map(s => ({ endpoint: ollama.endpoint + s })),
    { kind: 'openai' }, { endpoint: compatible.endpoint },
    { model: '' }, { model: 'x'.repeat(161) }, { model: 'model:cloud' }, { model: 'model-cloud:latest' },
    { model: 'model\nextra' }, { token: 'key\r\nInjected: data' }, { token: 'Bearer key' },
    { token: compatible.token, model: compatible.token }, { token: compatible.token, endpoint: 'https://ai.test/' + compatible.token + '/api/chat' },
  ];
  for (const input of invalid) expect(() => createVisitorAI({ ...ollama, ...input })).toThrow(VisitorAIError);
  expect(request).not.toHaveBeenCalled();
});

it('does not send note commands, direct recall, the bearer key or invalid questions', async () => {
  mockFetch();
  const provider = createVisitorAI(compatible);
  for (const question of [' Remember that my dog is Blue', 'please remember a secret', 'what did I say?', 'my name is Ada',
    'my memory', 'Call me Ada', 'I prefer blue', 'What was my name?', 'What happened last visit?']) {
    expect(isNotebookQuestion(question)).toBe(true);
    await expect(provider.ask('rose', question)).rejects.toThrow(VisitorAIError);
  }
  for (const question of ['', '  ', 'x'.repeat(385), 'Here is ' + compatible.token])
    await expect(provider.ask('liv', question)).rejects.toThrow(VisitorAIError);
  expect(request).not.toHaveBeenCalled();
});

it('keeps sound effects out of the spoken conversation and preserves ordinary asides', async () => {
  const provider = createVisitorAI(ollama);
  for (const text of ['Liv: (Sound of the harbour bell) Last ferry!', '[SFX: Bell] Liv: Last ferry!', '(At noon) Last ferry!']) {
    mockFetch().mockResolvedValueOnce(Response.json({ message: { content: text } }));
    expect(await provider.ask('liv', 'Open the broadcast.')).toBe(text.startsWith('(At') ? text : 'Last ferry!');
  }
});

it('bounds plain speech and discards private reasoning and speaker labels', async () => {
  const provider = createVisitorAI(ollama);
  mockFetch().mockResolvedValueOnce(Response.json({ message: { content: ' <think>Private.\n</think> Liv:  Back\non air.  ' } }))
    .mockResolvedValueOnce(Response.json({ message: { content: 'long '.repeat(90) } }));
  expect(await provider.ask('liv', 'How did the show go?')).toBe('Back on air.');
  const answer = await provider.ask('liv', 'Encore?');
  expect(answer.endsWith('…')).toBe(true);
  expect(answer.length).toBeLessThanOrEqual(384);
});

it('limits decoded bytes and handles split UTF-8 characters', async () => {
  const provider = createVisitorAI(ollama);
  const bytes = new TextEncoder().encode(JSON.stringify({ message: { content: '🍞' } }));
  const cancelled = vi.fn();
  mockFetch().mockResolvedValueOnce(new Response(new ReadableStream({
    start(ctrl) { for (const byte of bytes) ctrl.enqueue(new Uint8Array([byte])); ctrl.close(); },
  }))).mockResolvedValueOnce(new Response(new ReadableStream({
    start(ctrl) { ctrl.enqueue(new Uint8Array(65536)); ctrl.enqueue(new Uint8Array(1)); },
    cancel: cancelled,
  })));
  expect(await provider.ask('nell', 'More bread?')).toBe('🍞');
  await expect(provider.ask('nell', 'More bread?')).rejects.toThrow(VisitorAIError);
  expect(cancelled).toHaveBeenCalledOnce();
});

it('fails closed on malformed or untrusted data, provider errors and network failures without retry or leaking error text', async () => {
  mockFetch();
  const provider = createVisitorAI(compatible);
  for (const failure of [
    async () => { throw new Error(compatible.token); },
    ...[301, 401, 403, 404, 429, 500].map(status => async () => new Response(compatible.token, { status })),
    async () => new Response('not JSON'), async () => new Response(null),
    async () => Response.json({ message: { content: 'wrong format' } }),
    ...['', 'Rose:', 13, null, {}, '<THINK>unfinished', 'My token was ' + compatible.token].map(content =>
      async () => Response.json({ choices: [{ message: { content } }] })),
  ]) {
    request.mockClear().mockImplementationOnce(failure);
    const result = provider.ask('rose', 'More film?');
    await expect(result).rejects.toThrow(VisitorAIError);
    await expect(result).rejects.not.toThrow(compatible.token);
    expect(request).toHaveBeenCalledOnce();
    expect(request.mock.calls[0][0]).toBe(compatible.endpoint);
  }
});

it('cancels before and during a turn, discarding late replies even from a transport that ignores abort', async () => {
  const controller = new AbortController(), provider = createVisitorAI(ollama);
  mockFetch().mockImplementationOnce(async () => {
    controller.abort('private reason');
    return Response.json({ message: { content: 'Too late.' } });
  });
  for (let i = 0; i < 2; ++i) {
    await expect(provider.ask('hugo', 'Ready?', controller.signal)).rejects.toMatchObject({ name: 'AbortError', message: 'Cancelled' });
  }
  expect(request).toHaveBeenCalledOnce();
  expect(request.mock.calls[0][1]!.signal!.aborted).toBe(true);
});

it.each(['local tab', 'granted', 'denied'])('distinguishes a cold model from a stalled permission check (%s)', async state => {
  vi.useFakeTimers();
  vi.stubGlobal('location', { hostname: state === 'local tab' ? '127.0.0.1' : 'homes.ci.computer' });
  const query = vi.fn(async () => ({ state }));
  vi.stubGlobal('navigator', { permissions: { query } });
  mockFetch().mockImplementationOnce((_, init) => new Promise((_, reject) => {
    init!.signal!.addEventListener('abort', () => reject(Error('cancelled')));
  }));
  const provider = createVisitorAI(ollama);
  expect(query).not.toHaveBeenCalled();
  const result = expect(provider.ask('rose', 'Film?')).rejects.toThrow(
    state === 'denied' ? /local network permission/i : /timed out/i);
  await vi.advanceTimersByTimeAsync(100);
  expect(request.mock.calls[0][1]!.signal!.aborted).toBe(state === 'denied');
  if (state !== 'denied') {
    await vi.advanceTimersByTimeAsync(30000);
    expect(request.mock.calls[0][1]!.signal!.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(60000);
  }
  await result;
  expect(request).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
});

it('aborts a stalled request after 30 seconds and removes the parent listener', async () => {
  vi.useFakeTimers();
  const parent = new AbortController();
  const remove = vi.spyOn(parent.signal, 'removeEventListener');
  mockFetch().mockImplementationOnce((_, init) => new Promise((_, reject) => {
    init!.signal!.addEventListener('abort', () => reject(Error('internal details')));
  }));
  const result = expect(createVisitorAI(ollama).ask('hugo', 'Ready?', parent.signal)).rejects.toThrow(/timed out.*local network permission/i);
  await vi.advanceTimersByTimeAsync(30000);
  await result;
  expect(remove).toHaveBeenCalledWith('abort', expect.any(Function));
  expect(vi.getTimerCount()).toBe(0);
});
