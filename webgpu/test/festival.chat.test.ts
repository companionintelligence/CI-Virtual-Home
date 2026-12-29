import { afterEach, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { Festival } from '../src/harbour/festival';
import { VillageLife, briefing, visits } from '../src/harbour/villageLife';

afterEach(() => vi.unstubAllGlobals());

it('covers all residents without sending the visitor’s branch or spoiling future chapters', () => {
  const trail = new Festival();
  expect(Object.keys(visits).sort()).toEqual([...residents].sort());
  for (const id of residents) {
    expect(briefing(id, trail)).not.toContain('wick');
    for (let step = 0; step <= 8; step++) {
      trail.choices = Array(step).fill(0);
      const facts = briefing(id, trail);
      expect(facts.length).toBeLessThanOrEqual(450);
      expect(facts).toContain('Last Ferry');
      trail.choices = Array(step).fill(1);
      expect(briefing(id, trail)).toBe(facts);
    }
    trail.choices = [];
  }
});

it('grounds casual visits in the film and the papers the visitor can actually see', () => {
  expect(briefing('rose')).toMatch(/brass case.*slipway.*blue awning/);
  expect(briefing('rose')).toContain('Neither frame shows who moved it');
  expect(briefing('felix')).toMatch(/only paper.*read.*repair ticket/i);
  expect(briefing('felix')).toContain('Nell’s sealed letter');
});

it('sends public facts and the current question without the previous turn, visitor notes or private progress', async () => {
  vi.stubGlobal('location', { origin: 'https://homes.ci.computer' });
  const post = vi.fn(async (_url: string, init: RequestInit) =>
    Response.json({ id: JSON.parse(String(init.body)).id, text: 'I will meet you by the awning.' })
  );
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  const trail = new Festival();
  trail.choices = [0, 1];
  life.remember('liv', 'ONLY LIV KNOWS');
  life.remember('felix', 'My skiff is named Violet.');
  life.recordMilestone('felix', 'Keep this project private.');
  const opts = { hosted: true, hour: 13 };
  const answer = await life.chat('felix', 'Where was it?', opts, trail);
  expect(answer.source).toBe('hosted');
  await life.chat('felix', 'And then?', opts, trail);
  const [, init] = post.mock.calls[1];
  expect(init.credentials).toBe('omit');
  const sent = JSON.parse(String(init.body));
  expect(sent.question).toBe('And then?');
  expect(sent.history).toEqual([]);
  expect(
    sent.memories.some((m: { kind: string; text: string }) => m.kind === 'witness' && m.text.includes('brass'))
  ).toBe(true);
  expect(JSON.stringify(sent)).not.toMatch(/Where was it|meet you by the awning|Violet|ONLY LIV|project private/);
  expect(life.memories('felix').map((m) => m.kind)).not.toContain('witness');
  life.reset();
  expect(life.memories('felix')).toEqual([]);
});

it('builds each local model request without personal notes or the previous exchange', async () => {
  vi.stubGlobal('location', new URL('https://homes.ci.computer/tour'));
  const post = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({ choices: [{ message: { content: 'We could film the blue sail.' } }] })
  );
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  life.remember('rose', 'My skiff is named Violet.');
  life.recordMilestone('rose', 'Private workshop step');
  const options = { endpoint: '/api/harbour/chat', hour: 10 };
  expect((await life.chat('rose', 'What would make a good opening shot?', options)).source).toBe('server');
  expect((await life.chat('rose', 'And then?', options)).source).toBe('server');
  expect(post).toHaveBeenCalledTimes(2);
  const payload = String(post.mock.calls[1][1].body);
  expect(payload).toContain('And then?');
  expect(payload).not.toMatch(/Violet|opening shot|blue sail|Private workshop step/);
});

it('keeps remote calls opt-in, labels written fallbacks and drops replies when the visitor leaves', async () => {
  const life = new VillageLife(null);
  const trail = new Festival();
  vi.stubGlobal('location', { origin: 'https://homes.ci.computer' });
  const post = vi.fn(async () => new Response(null, { status: 503 }));
  vi.stubGlobal('fetch', post);
  await life.chat('nell', 'Where are we?', { hour: 8 }, trail);
  expect(post).not.toHaveBeenCalled();
  const result = await life.chat('nell', 'What next?', { hour: 8, hosted: true }, trail);
  expect(result.source).toBe('local');
  expect(post).toHaveBeenCalledOnce();
  const initial = life.memories('rose');
  const ctl = new AbortController();
  const pending = life.chat('rose', 'Meet now?', { hour: 8, hosted: true, signal: ctl.signal }, trail);
  const during = life.memories('rose');
  ctl.abort();
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  expect(during).toEqual(initial);
  expect(life.memories('rose')).toEqual(initial);
});

it('uses the visit instead of the regular shift when asked about work and whereabouts', async () => {
  const life = new VillageLife(null);
  for (const id of residents) {
    const addr = visits[id].name;
    const reply = await life.chat(
      id,
      'What is your plan for the pier?',
      { hour: 11, place: 'home' },
      undefined,
      addr
    );
    expect(reply.text).toContain(addr);
    expect(life.memories(id).some(m => m.kind === 'conversation')).toBe(false);
  }
});

it('gives the same directions on either branch without saving the exchange', async () => {
  const strings = [];
  for (const choice of [0, 1] as const) {
    const life = new VillageLife(null);
    const trail = new Festival();
    trail.choices = [choice];
    const answer = await life.chat('rose', 'Where are you?', { hour: 15 }, trail, 'Film studio');
    expect(answer.text).toContain('Film studio');
    strings.push(answer.text);
    expect(life.memories('rose').some(m => m.kind === 'conversation')).toBe(false);
  }
  expect(strings[0]).toBe(strings[1]);
});

it('sends the chosen resident’s setup as a separate temporary fact on both transports', async () => {
  vi.stubGlobal('location', new URL('https://homes.ci.computer/tour'));
  const post = vi.fn(async (_url: string, init: RequestInit) =>
    Response.json({ id: JSON.parse(String(init.body)).id, text: 'Here.', choices: [{ message: { content: 'Here.' } }] }));
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  for (const id of residents) {
    const initial = life.memories(id);
    await life.chat(id, 'What do you use at work?', { hosted: true, hour: 9 });
    const turn = JSON.parse(String(post.mock.calls.at(-1)![1].body));
    expect(turn.history).toEqual([]);
    expect(turn.memories[0].text).toContain('Last Ferry');
    expect(turn.memories[1]).toEqual({ kind: 'witness', text: visits[id].setup });
    expect(visits[id].setup.length).toBeLessThanOrEqual(450);
    await life.chat(id, 'Why?', { endpoint: '/api/harbour/chat', hour: 9 });
    const local = String(post.mock.calls.at(-1)![1].body);
    expect(local).toContain(visits[id].setup);
    expect(local).not.toContain('What do you use at work?');
    expect(life.memories(id)).toEqual(initial);
  }
});
