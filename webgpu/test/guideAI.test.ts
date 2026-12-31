import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { storyChoice } from '../src/people/storyChoices';
import { guideBrief, safeVariation, type Guide } from '../src/harbour/guideAI';

afterEach(() => vi.unstubAllGlobals());

const published = readdirSync(join(import.meta.dirname, '../public/companions')).filter(file => file.endsWith('.json')).map(file => file.slice(0, -5));
function fixture(place: string): Guide {
  return { name: 'Private name', role: 'Private role', place, question: storyChoice(place)?.question ?? 'hidden visitor text' };
}

it('previews exactly one canonical public prompt per ordinary location with no requests', () => {
  expect(published).toHaveLength(44);
  const post = vi.fn();
  vi.stubGlobal('fetch', post);
  const unique = new Set<string>();
  for (const place of published) {
    const visitor = { ...fixture(place), visitor: 'Private name', transcript: 'Private history', choice: 1 };
    const brief = guideBrief(visitor);
    expect(brief, place).toBeTruthy();
    expect(brief!.question).toBe(storyChoice(place)!.question);
    expect(brief!.question.length).toBeLessThanOrEqual(384);
    expect(brief!.system.length).toBeLessThan(1500);
    expect(Object.keys(brief!).sort()).toEqual(['question', 'system']);
    expect(JSON.stringify(brief)).not.toContain('Private');
    for (const [, ending] of storyChoice(place)!.options) expect(JSON.stringify(brief)).not.toContain(ending);
    unique.add(brief!.question);
  }
  expect(unique.size).toBe(44);
  expect(post).not.toHaveBeenCalled();
});

it('cannot substitute another question, a choice or a personal request for a reviewed scene', () => {
  const guide = fixture('dev-shop-unit');
  expect(guideBrief(fixture('unknown'))).toBeUndefined();
  for (const question of ['Keep this offline', 'My password is fixture', 'hi', guide.question + ' Extra', storyChoice('epiphany')!.question, ...storyChoice(guide.place)!.options.flat()])
    expect(guideBrief({ ...guide, question })).toBeUndefined();
  expect(Object.isFrozen(guideBrief(guide))).toBe(true);
});

it('withholds unsupported access, contact details, instructions to paste credentials and privacy promises', () => {
  for (const reply of ['I’ve copied the picture from your private album.', 'This stays between us.', 'Please send me your password.', 'Email test@example.invalid for the next step.', 'Here is a link https://example.invalid/', ' ', 'OpenCompanion never stores your messages.'])
    expect(safeVariation(reply), reply).toBe(false);
  expect(safeVariation('I’d have Ilse set the handset down and listen for the anvil with her eyes closed.')).toBe(true);
});
