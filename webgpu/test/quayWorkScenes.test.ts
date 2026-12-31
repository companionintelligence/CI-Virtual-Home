import { afterEach, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { VillageLife, visits } from '../src/harbour/villageLife';
import { startsWorkScene, workScenes, chooseLine } from '../src/harbour/workScenes';
import { presets } from '../src/harbour/providerForm';
import { createVisitorAI } from '../src/harbour/visitorAI';

afterEach(() => vi.unstubAllGlobals());

it('keeps twelve routes to 24 distinct endings playable without a model', () => {
  const endings = new Set<string>();
  for (const id of residents) {
    const scene = workScenes[id];
    expect(scene.branches).toHaveLength(2);
    for (const [i, branch] of scene.branches.entries()) {
      expect(chooseLine(scene.branches, branch.label + '!')).toBe(i);
      expect(branch.options).toHaveLength(2);
      expect(branch.line).toContain('?');
      for (const [n, option] of branch.options.entries()) {
        expect(chooseLine(branch.options, option.label)).toBe(n);
        expect(option.label.length).toBeLessThanOrEqual(24);
        expect(option.line.length).toBeLessThan(165);
        endings.add(option.line);
      }
    }
    expect(chooseLine(scene.branches, 'Do not send the first one')).toBeUndefined();
    expect(chooseLine(scene.branches, 'second')).toBe(1);
    expect(chooseLine(scene.branches, '1')).toBe(0);
  }
  expect(endings.size).toBe(24);
});

it.each(residents)('offers %s a specific job and a use for spare lanterns on this device', async id => {
  const post = vi.fn();
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  const scene = workScenes[id];
  for (const text of ['How can I help?', 'What should we do next?', 'Can we help out?']) {
    expect(startsWorkScene(text)).toBe(true);
    expect(await life.chat(id, text, { hour: 10 })).toEqual({ source: 'local', text: scene.offer });
  }
  for (const text of ['What could we do with three spare lanterns by our quiet pier?', 'I brought some extra lanterns!']) {
    expect(await life.chat(id, text, { hour: 9 })).toEqual({ source: 'local', text: scene.spares });
  }
  expect((await life.chat(id, 'Hello!', { hour: 8 })).text).toBe(visits[id].welcome);
  expect((await life.chat(id, 'Who are you?', { hour: 8 })).text.toLowerCase()).toContain(visits[id].name.toLowerCase());
  expect((await life.chat(id, 'Why?', { hour: 8 })).text).toBe(visits[id].why);
  expect(startsWorkScene('How can I help with the recording?')).toBe(false);
  expect(startsWorkScene('Can we help? Keep this offline.')).toBe(false);
  expect(post).not.toHaveBeenCalled();
});

it('understands short replies only when they identify a displayed choice', () => {
  for (const [id, a, b] of [
    ['rose', 'the hook', 'the awning please'],
    ['felix', 'ticket', 'protect the letter'],
    ['nell', 'lemon buns', 'oat cakes'],
    ['hugo', 'I’d like amber', 'sea green please'],
    ['nadia', 'Market road', 'the warning'],
    ['liv', 'bell', 'a countdown'],
  ] as const) {
    const options = workScenes[id].branches;
    expect(chooseLine(options, a)).toBe(0);
    expect(chooseLine(options, b)).toBe(1);
    expect(chooseLine(options, 'What about ' + a + '?')).toBeUndefined();
    expect(chooseLine(options, 'I changed my mind')).toBeUndefined();
  }
});

it('configures local examples without discovery or network traffic', () => {
  const post = vi.fn();
  vi.stubGlobal('fetch', post);
  expect(presets.map(p => p.id)).toEqual(['ollama', 'lmstudio', 'llamacpp', 'openai']);
  for (const preset of presets) {
    if (preset.id === 'openai') {
      expect(preset.endpoint).toBe('');
      continue;
    }
    const ai = createVisitorAI({ kind: preset.kind, model: 'demo-1', endpoint: preset.endpoint });
    expect(new URL(ai.endpoint).hostname).toBe('127.0.0.1');
    expect(ai.endpoint.endsWith(preset.kind === 'ollama' ? '/api/chat' : '/v1/chat/completions')).toBe(true);
  }
  expect(post).not.toHaveBeenCalled();
});

it('gives Liv an unpublished cue and speaks the line when a visitor asks for an intro', async () => {
  vi.stubGlobal('location', new URL('https://homes.ci.computer/tour'));
  const post = vi.fn(async (_url: string, _options: RequestInit) => new Response(null, { status: 503 }));
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  const request = 'Give me a ten-second ferry intro that keeps the children anonymous.';
  const onAir = await life.chat('liv', request, { hour: 16, hosted: true });
  expect(onAir.text).toMatch(/^“Last ferry,.*bell/i);
  expect(onAir.source).toBe('local');
  const context = JSON.parse(String(post.mock.calls[0][1].body)).memories;
  expect(context[1].text).toContain('unpublished');
  expect(context[3].text).toContain('Last ferry');
  const sound = await life.chat('liv', 'Which sound would you offer the sponsors instead of the callers?', { hour: 16 });
  expect(sound.text).toBe(visits.liv.advice);
});
