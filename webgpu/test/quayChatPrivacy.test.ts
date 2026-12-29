import { afterEach, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { claimsHubAccess } from '../src/harbour/chatPrivacy';
import { hubQuestions } from '../src/harbour/hubConversation';
import { chatPrivacyAnswer, residentProvider } from '../src/harbour/visitorAI';
import { VillageLife, visits } from '../src/harbour/villageLife';

afterEach(() => vi.unstubAllGlobals());

const questions = [
  'Do you train on what I say?', 'Are our chats used for training?', 'Will this improve your model?',
  'Does OpenCompanion retain my input?', 'How long are messages kept?', 'What is your retention policy?',
  'Does my data go to an LLM?', 'Is this used to fine-tune an AI?', 'Who can review what I type?',
  'Is everything I write encrypted in transit?', 'Is the transcript end-to-end encrypted?',
  'Do you log this?', 'Will you share my data?', 'Who can see my prompt history?',
  'do you use my messages to train models', 'Are my chats anonymous?', 'Is this confidential?',
  'Can we talk in private?', 'Does this stay between us?', 'Where does this message go?',
  'Can I delete my conversations?', 'Can you erase what I typed?', 'Could this be used to train you?',
  'How do I opt out of model training?', 'Does this chat use E2EE?', 'Is this being recorded?',
  'Are you using my text for AI training?', 'Who has access to this chat log?',
  'what happens to what i type', 'Are my replies\nretained?', 'Do you train on my ＰＲＯＭＰＴＳ?',
  'Will you be keeping a copy of this?', 'How long do you keep this?', 'Is this saved anywhere?',
  'Does OpenCompanion use my data?', 'Will this be logged?', 'Do you learn from me?',
  'Are you using this for improving AI?', 'Can you train on this?', 'Do you send my information anywhere?',
  'Are you going to keep what I wrote?', 'Will this appear in training sets?', 'encrypted?',
  'Do you keep anything I write?', 'Is my data retained?', 'How long is data stored here?',
  'What gets sent to OpenCompanion?', 'Do you save anything?', 'Does this leave my browser?',
  'Do you use this for model improvement?', 'Who else sees what I send?', 'Are the replies encrypted?',
  'This is just between us, right?', 'Do not send this to the AI.', 'Who gets the data I type here?',
  'Will this stay on my computer?', 'Does this stay on the device?', 'Does it leave my phone?',
  'Will this go to the cloud?', 'Is this kept local?', 'Can anyone read this?', 'Who else sees this?',
  'Do you train on my input?', 'Are my words public?', 'Is my personal information used for training?',
  'Do you learn from this?', 'Are my messages tracked for analytics?', 'What happens to my data?',
  'What is your privacy policy?', 'Do other people see my messages?', 'Will anyone read this conversation?',
  'Does this stay local?', 'Are you going to send this to a server?', 'Where is my data stored?',
  'do u save this chat', 'data retention?', 'end‑to‑end encryption?', 'tls?', 'is this secure?',
];

it.each(questions)('answers “%s” on device for every destination', text => {
  expect(chatPrivacyAnswer(text, 'device')).toContain('stay on this device');
  expect(chatPrivacyAnswer(text, 'hosted')).toContain('OpenCompanion receives');
  expect(chatPrivacyAnswer(text, 'bridge')).toContain('development server');
  expect(chatPrivacyAnswer(text, { endpoint: 'https://example.test/api/chat' })).toContain('example.test');
});

it('describes the connection without promising provider privacy or echoing private URL components', () => {
  const input = 'Is the chat encrypted? How long are messages retained and are they used to train AI?';
  const cloud = chatPrivacyAnswer(input, 'hosted');
  expect(cloud).toContain('HTTPS');
  expect(cloud).toMatch(/can’t verify.*end-to-end encryption.*retention.*training/);
  const gateway = chatPrivacyAnswer(input, { endpoint: 'https://example.test:8080/special?api=secret' });
  expect(gateway).toContain('example.test:8080');
  expect(gateway).toContain('HTTPS');
  expect(gateway).not.toMatch(/special|secret|OpenCompanion/);
  expect(chatPrivacyAnswer(input, { endpoint: 'http://127.0.0.1:11434/api/chat' })).toContain('plain HTTP');
  expect(chatPrivacyAnswer(input, 'device')).not.toContain('provider');
});

it('keeps the ordinary story, resident work and public Hub catalogue on their own paths', () => {
  for (const id of residents) {
    for (const text of [
      ...hubQuestions(id).map(q => q.question), visits[id].question,
      'Do we take a train to the ferry?', 'Who is training the baker?', 'Are you training the baker?', 'Is this recording safe to play?',
      'Will the crew keep my place?', 'Can you see the steps in this story?',
      'Will you keep this letter private?', 'Will this photo stay on my computer?',
      'Is this a private letter?', 'Who can read this ticket?', 'Does that train stay local?', 'Where can you show me this lamp?',
      'Which place would you visit on a train?', 'Who trains you at the studio?', 'Who rehearses in private?', 'The photo stays on my Hub.',
      'Give me a ferry intro that keeps the children anonymous.', 'What is your work routine?',
    ]) expect(chatPrivacyAnswer(text, 'hosted'), text).toBeUndefined();
  }
});

it('blocks private turns at both provider boundaries even if a caller skips the panel', async () => {
  const connection = { label: 'Ollama' as const, endpoint: 'https://example.test/api/chat', model: 'tiny', ask: vi.fn() };
  const post = vi.fn();
  vi.stubGlobal('location', new URL('https://homes.ci.computer/tour'));
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  const provider = residentProvider(connection);
  for (const id of residents) {
    const initial = life.memories(id);
    for (const text of ['Will my prompts train the model?', 'Does this chat use encryption?', 'Do you keep a transcript?']) {
      for (const [options, source] of [
        [{ hosted: true }, 'OpenCompanion'], [{ endpoint: '/api/harbour/chat' }, 'development server'], [{}, 'on this device'],
      ] as const) {
        expect(await life.chat(id, text, { hour: 14, ...options })).toMatchObject({ source: 'local', text: expect.stringContaining(source) });
      }
      expect(await provider.ask(id, text)).toContain('example.test');
    }
    expect(life.memories(id)).toEqual(initial);
  }
  expect(connection.ask).not.toHaveBeenCalled();
  expect(post).not.toHaveBeenCalled();
});

it('holds unsupported Hub access claims while keeping story details, limitations and visitor actions', () => {
  for (const reply of [
    'I can pull that clip from my Hub.',
    'I’ve just retrieved your family recordings from Companion Hub.',
    'I can open your private files.',
    'We downloaded the album from the Hub for you.',
    'I accessed your Hub account.',
    'I checked your private files already.',
  ]) expect(claimsHubAccess(reply), reply).toBe(true);
  for (const reply of [
    'I keep the family album on Companion Hub.',
    'I can help you choose a recording.',
    'I can’t open your private files.',
    'You can download a copy from your own Hub.',
    'I picked up a repair ticket from the boat shed.',
    'I can check the public Hub listing if you approve.',
    'I can share the repair ticket and leave the letter sealed.',
    'I would only share the ten-second cue.',
    'I can share the poster. My Hub keeps the rest private.',
  ]) expect(claimsHubAccess(reply), reply).toBe(false);
});

it('never treats a catalogue check as permission to share visitor files', () => {
  for (const reply of [
    "I can share a single still from your family album that I've already selected for the festival poster, if you approve the public catalogue lookup, that is.",
    'I can fetch your private files with a public lookup.',
    'I can share one still from your family album if you approve a public catalogue lookup.',
    'We’ll send your photos to the printer.',
    'I’ve selected a track from your private recordings.',
    'I can open your album once you check the public listing.',
  ]) expect(claimsHubAccess(reply), reply).toBe(true);
  for (const reply of [
    'I can’t share your family album.',
    'You can share one still from your family album.',
    'I can share an idea for your family album.',
    'I can share the poster and leave your family album alone.',
    'I can share a still from our festival album.',
    'I can check the public listing for your photo app.',
  ]) expect(claimsHubAccess(reply), reply).toBe(false);
});

it('grounds dialogue in real tool limits for hosted, development and custom providers', async () => {
  vi.stubGlobal('location', new URL('https://homes.ci.computer/tour'));
  const post = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({ id: 'liv', text: 'Listen for the bell.', choices: [{ message: { content: 'Listen for the bell.' } }] }));
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  const question = 'Give me a short opening line for the show.';
  for (const options of [{ hosted: true }, { endpoint: '/api/harbour/chat' }]) {
    await life.chat('liv', question, { hour: 18, ...options });
    expect(String(post.mock.calls.at(-1)![1].body)).toContain('cannot access Hub accounts');
  }
  const ask = vi.fn(async (_system: string, _user: string) => 'Listen for the bell.');
  await residentProvider({ label: 'Ollama', endpoint: 'http://127.0.0.1:11434/api/chat', model: 'tiny', ask }).ask('liv', question);
  expect(ask.mock.calls[0][0]).toContain('cannot access Hub accounts');
});
