import { afterEach, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { Festival, festival } from '../src/harbour/festival';
import { personas } from '../src/harbour/personas';
import { VillageLife, visits } from '../src/harbour/villageLife';

afterEach(() => vi.unstubAllGlobals());

it('gives each neighbour one visitor and one address in a walk around the quay', () => {
  const seen = new Set<string>();
  let id: (typeof residents)[number] = 'nell';
  for (const _ of residents) {
    const person: (typeof personas)[keyof typeof personas] = personas[id];
    expect(person.aside.toLowerCase()).toContain(person.confidant);
    expect(person.quote.length).toBeLessThan(90);
    expect(person.motive.length).toBeLessThan(110);
    expect(Math.max(person.aside.length, person.reply.length)).toBeLessThan(100);
    expect(new Set(person.choices).size).toBe(2);
    expect(new Set(person.outcomes).size).toBe(2);
    expect(person.choices.every((c) => c.length <= 26)).toBe(true);
    expect(person.outcomes.every((c) => c.length <= 95)).toBe(true);
    seen.add(id);
    id = person.confidant;
  }
  expect(id).toBe('nell');
  expect(seen).toEqual(new Set(residents));
});

it('answers the six work prompts offline, including a second question in different words', async () => {
  const post = vi.fn();
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  const examples = {
    nell: ['What are you baking?', /lemon buns|oat cakes/i],
    rose: ['Who moved the case?', /slipway.+blue awning/i],
    felix: ['Can we read the letter?', /repair ticket/i],
    hugo: ['Which colour should I try?', /amber.+sea green|sea green.+amber/i],
    nadia: ['Which route is level?', /market road/i],
    liv: ['What should we play first?', /bell|countdown/i],
  } as const;
  for (const id of residents) {
    const [another, evidence] = examples[id];
    const visit = visits[id];
    for (const question of [visit.question, another]) {
      const reply = await life.chat(id, question, { hour: 15 }, undefined, visit.name);
      expect(reply.source).toBe('local');
      expect(reply.text, id).toMatch(evidence);
      expect(life.memories(id).some(m => m.kind === 'conversation')).toBe(false);
    }
    const followUp = await life.chat(id, 'Why?', { hour: 15 }, undefined, visit.name);
    expect(followUp.text.toLowerCase()).toContain(personas[id].confidant);
    expect(followUp.text).not.toMatch(evidence);
  }
  expect(post).not.toHaveBeenCalled();
});

it('uses only the written route and public ticket answers, even with AI enabled', async () => {
  vi.stubGlobal('location', { origin: 'https://homes.ci.computer' });
  const post = vi.fn(async () => Response.json({ id: 'nadia', text: 'Use the flooded stairs and ticket 822.' }));
  vi.stubGlobal('fetch', post);
  for (const options of [{ hosted: true }, { endpoint: '/api/harbour/chat' }, {}]) {
    for (const id of ['nadia', 'felix'] as const) {
      const life = new VillageLife(null);
      const visit = visits[id];
      const reply = await life.chat(id, visit.question, { ...options, hour: 15 });
      expect(reply).toEqual({ source: 'local', text: visit.answer });
      expect(reply.text).toMatch(id === 'nadia' ? /level market road/ : /repair ticket.*letter sealed/);
      expect(reply.text).not.toMatch(/822|flooded stairs/);
      expect(life.memories(id).some(m => m.kind === 'conversation')).toBe(false);
    }
  }
  expect(post).not.toHaveBeenCalled();
});

it('declines personal note requests locally with any provider, including SDK command variants', async () => {
  vi.stubGlobal('location', { origin: 'https://homes.ci.computer' });
  const post = vi.fn();
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  const questions = [
    'Remember that my letter is called Zinnia.', 'My name is Zinnia.', 'Call   me Zinnia.',
    'I  prefer Zinnia.', 'What did I tell you about my letter?', 'Do you remember my letter?',
  ];
  for (const options of [{ hosted: true }, { endpoint: '/api/harbour/chat' }, {}]) {
    for (const text of questions) {
      const reply = await life.chat('felix', text, { hour: 12, ...options }, undefined, visits.felix.name);
      expect(reply.source, text).toBe('local');
      expect(reply.text, text).toMatch(/don’t save/i);
      expect(reply.text).not.toMatch(/Zinnia|ticket/);
    }
  }
  expect(post).not.toHaveBeenCalled();
  expect(life.memories('felix')).toEqual([]);
  const ctl = new AbortController();
  ctl.abort();
  await expect(
    async () => life.chat('felix', visits.felix.question, { hour: 12, signal: ctl.signal })
  ).rejects.toMatchObject({ name: 'AbortError' });
});

it('recognises each decision in the next chapter while keeping clues and chat requests independent of it', async () => {
  const trail = new Festival();
  const deliveries: string[] = [];
  vi.stubGlobal('location', { origin: 'https://homes.ci.computer' });
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    const payload = JSON.parse(String(init.body));
    const scene = payload.memories.find((row: { text: string }) => row.text.includes('Last Ferry'));
    expect(scene.text).toContain(personas[payload.id as keyof typeof personas].motive);
    expect(scene.text.length).toBeLessThanOrEqual(450);
    deliveries.push(JSON.stringify([payload.memories, payload.history]));
    return Response.json({ id: payload.id, text: 'I have a moment.' });
  });
  for (let step = 0; step <= festival.length; step++) {
    const lines = new Set<string>();
    const clues = new Set<string>();
    for (const choice of [0, 1] as const) {
      const life = new VillageLife(null);
      trail.choices = Array(step).fill(0);
      if (step) trail.choices[step - 1] = choice;
      lines.add(trail.line());
      const id = trail.current.host;
      const venue = visits[id].name;
      const clue = await life.chat(id, 'Give me a clue about the festival.', { hour: 16 }, trail, venue);
      clues.add(clue.text);
      const answer = await life.chat(id, 'What do you look forward to tonight?', { hour: 16, hosted: true }, trail, venue);
      expect(answer.source).toBe('hosted');
    }
    expect(lines.size).toBe(step ? 2 : 1);
    expect(clues.size).toBe(1);
    expect(deliveries.at(-2)).toEqual(deliveries.at(-1));
  }
});
