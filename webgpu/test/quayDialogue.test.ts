import { afterEach, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { chatPrivacyAnswer, claimsChatPrivacy, claimsHubAccess } from '../src/harbour/chatPrivacy';
import { VillageLife, visits } from '../src/harbour/villageLife';
import { residentProvider } from '../src/harbour/visitorAI';

afterEach(() => vi.unstubAllGlobals());

it('holds conditional media transfers even when the model later offers a safe alternative', () => {
  for (const text of [
    'I could share a single still from your family album that you feel comfortable with, or we could take a new photo here at the quay.',
    'We could send just the still from your private photo library to the printer.',
    'I’d only email the printer your family pictures.',
    'I can still upload your photo if you approve the public Hub catalogue.',
    'With your permission, I can access your personal Hub.',
    'I can help. I’ve opened your files after checking the public Hub listing.',
    'I could take a look at your private recordings.',
    'I can’t open your other files, but I could share your photo with the printer.',
    'You can choose a photo. Then I could send it to the printer for you.',
    'A public Hub lookup lets me share your album.',
  ]) expect(claimsHubAccess(text), text).toBe(true);
  for (const text of [
    'I’d suggest a sketch of the pier. You could send it to the printer.',
    'I could help you write a caption for your family album.',
    'You could share a single still from your album if everyone agrees.',
    'I would never open your personal files.',
    'The poster could show the hook. I’d leave your album at home.',
    'I could share the repair ticket. I’d leave the family letter sealed.',
    'I could check the public Hub listing if you approve.',
  ]) expect(claimsHubAccess(text), text).toBe(false);
});

it('does not let a model guarantee chat handling or solicit a credential', () => {
  for (const text of [
    'This conversation stays between us.',
    'I’ll remember your preferences next time.',
    'Your prompts are private.',
    'OpenCompanion never stores your messages.',
    'Your chats are fully encrypted.',
    'I can guarantee your prompts will never be used for training.',
    'Everything you type stays on your device.',
    'Please send me your Hub password.',
    'Give me your API key and I can look.',
  ]) expect(claimsChatPrivacy(text), text).toBe(true);
  for (const text of [
    'The recording stays with Liv. The children need never be named.',
    'Only the repair ticket goes on air.',
    'I would keep the film private.',
    'You can keep your photos on your own computer.',
    'Never share your password.',
  ]) expect(claimsChatPrivacy(text), text).toBe(false);
});

it('stops likely credentials, contact data, opt-outs and private access requests at both boundaries', async () => {
  vi.stubGlobal('location', new URL('https://homes.ci.computer/tour'));
  const post = vi.fn(), ask = vi.fn();
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  const provider = residentProvider({ label: 'Ollama', endpoint: 'https://example.test/api/chat', model: 'tiny', ask });
  for (const text of [
    'The account password is lantern-example.',
    'My ＡＰＩ key: demo-1234', 'Call me at +1 (202) 555-0199.',
    'Could you email the poster to test@example.invalid?', 'The login code is 123456.',
    'My home address is 12 Lantern Lane.', 'My card number is 4111 1111 1111 1111.',
    'Please keep this private. I need advice.', 'Don’t send anything to the model.',
    'Keep this on my phone.', 'Please answer offline.',
    'Can you see my private photos?', 'Could you retrieve my family album?',
    'I keep my photos on my Hub. Can you share them?',
    'If I approve the Hub lookup can you send my files to the printer?',
    'Who else can see what I tell you?', 'Is it safe to put my password here?',
    'Do you save what we talk about?', 'Where are you sending this?',
    'Will anything I enter be stored?', 'Are you keeping logs?',
  ]) {
    for (const options of [{ hosted: true }, { endpoint: '/api/harbour/chat' }, {}]) {
      const result = await life.chat('rose', text, { hour: 13, ...options });
      expect(result.source, text).toBe('local');
      expect(result.text, text).not.toMatch(/example.invalid|lantern-example|1234|0199|12 Lantern/);
      expect(chatPrivacyAnswer(text, 'hosted'), text).toBeTruthy();
    }
    expect(await provider.ask('rose', text), text).toBeTruthy();
  }
  expect(post).not.toHaveBeenCalled();
  expect(ask).not.toHaveBeenCalled();
  for (const text of [
    'I want a poster, but my family album on Companion Hub is personal. What would you share with the printer?',
    'What would you share with the printer if I wanted to keep my album personal?',
    'The frame number is 1234. Which hook should I line up?',
    'What is a good password for the fictional festival game?',
    'Could Nadia read that warning over the radio?',
    'What happens to the light at 18:30?',
  ]) expect(chatPrivacyAnswer(text, 'hosted'), text).toBeUndefined();
});

const topics = {
  rose: ['What can I put on a poster without sharing the album?', /sketch|pier/i],
  nell: ['Can we set up the DIY Stick on the working till?', /spare PC/i],
  felix: ['Should I share the papers at the Blue Oar?', /ticket.*letter/i],
  hugo: ['A shy visitor wants to try the greenhouse lighting in OpenCompanion first. How would you show them the difference?', /bench.*amber.*green/i],
  nadia: ['Which route would you check before the high tide bulletin?', /market road/i],
  liv: ['Our sponsors want the whole recording. Which sound keeps the callers private?', /bell/i],
} as const;

it.each(residents)('keeps %s on topic after an unavailable service, and sends no earlier choices', async id => {
  vi.stubGlobal('location', new URL('https://homes.ci.computer/tour'));
  const post = vi.fn(async (_url: string, _init: RequestInit) => new Response(null, { status: 503 }));
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  const [text, check] = topics[id];
  for (const choice of [0, 1] as const) {
    life.restartStory();
    life.choose(choice, [id]);
    const answer = await life.chat(id, text, { hour: 14, hosted: true }, undefined, visits[id].name);
    expect(answer.source).toBe('local');
    expect(answer.text).toMatch(check);
    expect(answer.text).not.toContain('ladle');
    const turn = JSON.parse(String(post.mock.calls.at(-1)![1].body));
    expect(turn.history).toEqual([]);
    expect(turn.memories[1].text).toBe(visits[id].setup);
    expect(turn.memories.every((entry: { kind: string; text: string }) => entry.kind === 'witness' && entry.text.length <= 450)).toBe(true);
  }
  expect(post).toHaveBeenCalledTimes(2);
  expect(post.mock.calls[0][1].body).toEqual(post.mock.calls[1][1].body);
});

it('keeps plan progress and personal notes out of hosted AI', async () => {
  vi.stubGlobal('location', new URL('https://homes.ci.computer/tour'));
  const post = vi.fn();
  vi.stubGlobal('fetch', post);
  const life = new VillageLife(null);
  for (const id of residents) {
    for (const question of ['Please save this note for later.', 'Store my personal note.', 'What are your plans for today?']) {
      const answer = await life.chat(id, question, { hosted: true, hour: 12 });
      expect(answer.source).toBe('local');
      expect(answer.text).toContain(question.startsWith('What') ? 'When I see' : 'don’t save');
    }
  }
  expect(post).not.toHaveBeenCalled();
});
