import { expect, it } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { VillageLife } from '../src/harbour/villageLife';
import { questionWithContext } from '../src/harbour/visitorAI';
import { followUp, excerpts, nextQuestion } from '../src/harbour/recap';

it.each(residents)('reviews only %s’s own turn and decision, with no notes or other residents', id => {
  const life = new VillageLife(null);
  life.remember(id, 'private notebook secret');
  for (const other of residents) if (id !== other) life.recordTurn(other, 'another secret', 'different secret');
  expect(excerpts(life, id, [], 'Tell me more')).toEqual([]);
  life.recordTurn(id, 'I brought pears', 'For the ferry?');
  life.connectWith(id);
  const [turn, decision] = excerpts(life, id, ['Use amber'], nextQuestion[id]);
  expect(turn.text).toContain('pears');
  expect(turn.text).toContain('Just met');
  expect(turn.text).not.toContain('amber');
  expect(decision.text).toContain('Use amber');
  expect(decision.text).not.toContain('pears');
  expect(JSON.stringify([turn, decision])).not.toContain('secret');
  life.forget(id, life.memories(id).find(m => m.kind === 'note')!.id);
  expect(excerpts(life, id, [], 'Tell me more')).toEqual([]);
});

it('ranks matching history and previews only what fits on the wire', () => {
  const life = new VillageLife(null);
  life.recordTurn('rose', 'Three blue kayaks', 'Interesting!');
  life.recordTurn('rose', 'Turnips', 'Fresh ones?');
  const question = 'What about the kayaks?';
  expect(excerpts(life, 'rose', [], question)[0].text).toContain('kayaks');
  expect(excerpts(life, 'rose', [], 'Go on')[0].text).toContain('Turnips');
  life.recordTurn('rose', 'A brass case '.repeat(28), '🔦"'.repeat(120));
  const [preview] = excerpts(life, 'rose', [], question + ' A brass case');
  expect(questionWithContext(question + ' A brass case', preview.text).length).toBeLessThanOrEqual(384);
  expect(preview.text).toContain('…');
  expect(excerpts(life, 'rose', [], 'x'.repeat(380))).toEqual([]);
});
it('identifies ordinary follow-ups without treating every new question as one', () => {
  for (const text of ['Tell me more.', 'And then?', 'What about that plan?', 'What did we decide?', 'Where did we leave off?', 'Can we continue?', 'Why?', 'What happened next?'])
    expect(followUp(text), text).toBe(true);
  for (const text of ['Your favourite song?', 'Who is visiting today?', 'Start fresh', 'Can we continue without the old chat?'])
    expect(followUp(text), text).toBe(false);
});

it('keeps notebook recall and repeated private notes out of candidate excerpts', () => {
  const life = new VillageLife(null);
  life.remember('rose', 'Name of the boat');
  life.recordTurn('rose', 'What did I tell you last time?', 'Name of the boat');
  life.recordTurn('rose', 'Where were we?', 'Name of the boat and some change');
  expect(excerpts(life, 'rose', [], 'Tell me more.')).toEqual([]);
  expect(followUp('What colour was our sail?')).toBe(true);
});
