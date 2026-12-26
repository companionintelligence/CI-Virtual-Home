// The short links are printed in the films and shared: an app's story must stay where the published site has it (published-stories.json, taken from
// homes.ci.computer/story/directory.json on 23 December 2026). A new app adds a line; a changed one breaks a link someone has.
import { describe, expect, test } from 'vitest';
import published from './published-stories.json' with { type: 'json' };
import { appStories, offices, questionsIn, stationNames, storiesIn } from '../data/directory.ts';
import { homes } from '../data/homes.ts';

describe('the app stories', () => {
  test('are where the published site has them', () => {
    expect(Object.fromEntries(appStories.map(s => [s.id, `${s.place}/${s.beat}`]))).toEqual(published);
  });
  test('stop at a moment the tour has, or at a desk of an office', () => {
    for (const s of appStories) {
      if (!s.family) { expect(offices.some(o => o.id === s.place), s.id).toBe(true); expect(s.beat in stationNames, s.id).toBe(true); continue; }
      const home = homes.find(h => h.id === s.place)!;
      expect(home.family.slug, s.id).toBe(s.family);
      expect(home.family.file.beats.some(b => b.id === s.beat), `${s.id} ${s.beat}`).toBe(true);
    }
  });
  test('are complete', () => {
    for (const s of appStories) for (const key of ['name', 'hook', 'action', 'outcome', 'tip', 'room'] as const) expect(s[key], `${s.id} ${key}`).toBeTruthy();
    expect(appStories.filter(s => s.film)).toHaveLength(50);
  });
  test('give every home and every office something to ask', () => {
    for (const place of [...homes.map(h => h.id), ...offices.map(o => o.id)]) {
      expect(storiesIn(place).length, place).toBeGreaterThan(0);
      expect(questionsIn(place)[0]?.hook, place).toMatch(/\?$/);
    }
  });
});
