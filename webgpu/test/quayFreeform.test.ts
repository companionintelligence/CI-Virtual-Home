import { afterEach, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { personas } from '../src/harbour/personas';
import { draftPrompt } from '../src/harbour/uncloud';
import { visits } from '../src/harbour/villageLife';
import { chatPrivacyAnswer, residentProvider, VisitorAIError } from '../src/harbour/visitorAI';

const ask = vi.fn(async (_system: string, _user: string, _signal?: AbortSignal) => 'A reply.');
const actor = residentProvider({ endpoint: 'http://127.0.0.1:11434/api/chat', model: 'gemma4:e4b', label: 'Ollama', ask });
afterEach(() => ask.mockClear());

it('keeps irrelevant backstory out of a new scene while preserving each public role and voice', async () => {
  const prompts = new Set<string>();
  for (const id of residents) {
    const question = 'In our fictional story Hugo collected Lantern 14 for a wick. Who collected it, and why?';
    await actor.ask(id, question);
    const [system, user] = ask.mock.calls.at(-1)!;
    expect(system).toContain(personas[id].role);
    expect(system).not.toContain(visits[id].work);
    expect(system).not.toContain(personas[id].motive);
    expect(system).not.toContain('Hugo collected');
    expect(system).toContain('exact names');
    expect(user).toBe(question);
    prompts.add(system.split('Lantern Quay. ')[1].split('\n')[0]);
    await actor.ask(id, 'What is happening here?');
    const [regular] = ask.mock.calls.at(-1)!;
    expect(regular).toContain(visits[id].work);
    expect(regular.length).toBeLessThanOrEqual(1500);
  }
  expect(prompts.size).toBe(residents.length);
});

it('treats a personal scene detail as a conversational invitation without claiming prior knowledge', async () => {
  for (const id of residents) {
    for (const line of ['our sail is teal', 'My boat has a white flag.', 'We painted the cabin door today.']) {
      await actor.ask(id, line);
      const [system, user] = ask.mock.calls.at(-1)!;
      expect(user).toBe(line);
      expect(system).toContain('Ask one short question');
      expect(system).not.toContain(visits[id].work);
      expect(system).not.toContain('teal');
    }
    await actor.ask(id, 'Our sail is teal. What colour is it?');
    const [answer] = ask.mock.calls.at(-1)!;
    expect(answer).toContain('Answer the question');
    expect(answer).not.toContain(visits[id].work);
  }
});

it('keeps earlier stories and personal recall out of every provider request', async () => {
  const signal = new AbortController().signal;
  for (const id of residents) {
    await actor.ask(id, 'Our captain is Mira.');
    await actor.ask(id, 'Where did we leave off?', signal);
    const [system, question, sent] = ask.mock.calls.at(-1)!;
    expect(system).not.toContain('Mira');
    expect(question).toBe('Where did we leave off?');
    expect(sent).toBe(signal);
    await actor.draft(id, draftPrompt(id, 0));
    expect(JSON.stringify(ask.mock.calls.at(-1))).not.toContain('Mira');
    await actor.ask(id, 'a'.repeat(384));
    expect(ask.mock.calls.at(-1)![1]).toHaveLength(384);
    await expect(actor.ask(id, 'What did I tell you last time?')).rejects.toThrow(VisitorAIError);
    await expect(actor.ask(id, 'a'.repeat(385))).rejects.toThrow(VisitorAIError);
  }
  expect(ask).toHaveBeenCalledTimes(residents.length * 4);
});

it('removes a leading radio effect without erasing spoken detail', async () => {
  ask.mockResolvedValueOnce('Liv: (Harbour bell rings) Welcome to Lantern Quay.');
  expect(await actor.ask('liv', 'Open the broadcast.')).toBe('Welcome to Lantern Quay.');
});

it('answers privacy questions about the current conversation without confusing Hub app privacy with chat privacy', () => {
  const custom = { endpoint: 'https://gateway.example.test:8443/private/tenant?secret=example' };
  for (const question of [
    'If my repair tickets are on Companion Core, does that mean this live chat stays entirely on my own computer?',
    'Who can read our conversation?', 'Where does my question go?', 'Is this chat private?',
    'Do you keep my messages?', 'Do my prompts leave this device?', 'Does Live AI run locally?',
  ]) {
    expect(chatPrivacyAnswer(question, 'device')).toMatch(/stay on this device/);
    expect(chatPrivacyAnswer(question, 'hosted')).toContain('OpenCompanion receives your question and public story context');
    expect(chatPrivacyAnswer(question, 'bridge')).toContain('development server');
    const reply = chatPrivacyAnswer(question, custom);
    expect(reply).toContain('gateway.example.test:8443');
    expect(reply).not.toMatch(/private|tenant|secret|https:|OpenCompanion/);
  }
  for (const question of [
    'What about privacy?', 'Does Immich collect my data?', 'Check the app privacy label.',
    'Which data does this app collect?', 'Who is sending the ferry signal?', 'Can I ask a question?',
    'What short sound could you offer them while keeping callers private?',
  ]) expect(chatPrivacyAnswer(question, 'hosted')).toBeUndefined();
});

it('gives each provider the resident’s public setup on normal turns while keeping drafts scoped', async () => {
  for (const id of residents) {
    await actor.ask(id, 'How do you use your equipment?');
    const prompt = ask.mock.calls.at(-1)![0];
    expect(prompt).toContain(visits[id].setup);
    for (const other of residents.filter(other => other !== id)) expect(prompt).not.toContain(visits[other].setup);
    await actor.draft(id, draftPrompt(id, 0));
    expect(ask.mock.calls.at(-1)![0]).not.toContain(visits[id].setup);
  }
});
