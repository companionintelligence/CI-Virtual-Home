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

it('passes only the selected speaker’s recent conversation and public facts into hosted turns', async () => {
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
  const opts = { hosted: true, hour: 13 };
  const answer = await life.chat('felix', 'Where was it?', opts, trail);
  expect(answer.source).toBe('hosted');
  await life.chat('felix', 'And then?', opts, trail);
  const [, init] = post.mock.calls[1];
  expect(init.credentials).toBe('omit');
  const sent = JSON.parse(String(init.body));
  expect(sent.question).toBe('And then?');
  expect(sent.history.join()).toContain('Where was it?');
  expect(
    sent.memories.some((m: { kind: string; text: string }) => m.kind === 'witness' && m.text.includes('brass'))
  ).toBe(true);
  expect(JSON.stringify(sent)).toContain('Violet');
  expect(JSON.stringify(sent)).not.toContain('ONLY LIV');
  expect(life.memories('felix').map((m) => m.kind)).not.toContain('witness');
  life.reset();
  expect(life.memories('felix')).toEqual([]);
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
    expect(life.memories(id)[0].text).toContain(addr);
  }
});

it('keeps the branch-dependent line out of the next chat history', async () => {
  const strings = [];
  for (const choice of [0, 1] as const) {
    const life = new VillageLife(null);
    const trail = new Festival();
    trail.choices = [choice];
    await life.chat('rose', 'Where are you?', { hour: 15 }, trail, 'Film studio');
    strings.push(life.memories('rose')[0].text);
  }
  expect(strings[0]).toBe(strings[1]);
});
