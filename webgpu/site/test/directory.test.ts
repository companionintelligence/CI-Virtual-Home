// The short links are printed in the films and shared: an app's story must stay where the published site has it (published-stories.json, taken from
// homes.ci.computer/story/directory.json on 23 December 2026). A new app adds a line; a changed one breaks a link someone has.
import { describe, expect, test } from 'vitest';
import published from '../data/published-stories.json' with { type: 'json' };
import { appStories, offices, questionsIn, sceneStories, stationNames, storiesIn } from '../data/directory.ts';
import { homes } from '../data/homes.ts';
import { lifeAt, shownLives } from '../data/lives.ts';
import { shortLinks } from '../render.ts';
import { pages } from './pages.ts';

describe('the app stories', () => {
  test('are where the published site has them', () => {
    const wanted = published as Record<string, string>;
    expect(appStories.map(s => s.id).sort()).toEqual(Object.keys(wanted).sort());
    for (const s of appStories) {
      const life = lifeAt(s.place), link = shortLinks.get(`/s/${s.id}`)!;
      // Where the place shows its life now, the link leads into the same home: to the scene with the app, or in at the door.
      expect(life ? s.place : `${s.place}/${s.beat}`, s.id).toBe(life ? wanted[s.id].split('/')[0] : wanted[s.id]);
      expect(link, s.id).toContain(s.place);
      if (life) expect([s.loose ? null : s.id, new URL(link, 'https://x.test').searchParams.get('beat')], s.id).toEqual(s.loose ? [null, null] : [life.scenes.find(x => x.id === s.beat)!.app, s.beat]);
    }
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
  test('are told by a scene wherever somebody of a shown life has the app', () => {
    const there = new Set(shownLives.flatMap(l => (homes.some(h => h.id === l.place) ? l.scenes.flatMap(s => s.app ?? []) : []))), page = pages.get('apps')!;
    expect([...sceneStories.keys()].sort()).toEqual([...there].filter(id => appStories.some(s => s.id === id)).sort());
    for (const s of sceneStories.values()) {
      const scene = lifeAt(s.place)!.scenes.find(x => x.id === s.beat)!, card = page.slice(page.indexOf(`data-app="${s.id}"`)).split('</li>')[0];
      expect([scene.app, s.hook], s.id).toEqual([s.id, scene.title]);
      expect(card, s.id).toContain(`href="./family/${s.family}#b-${s.beat}"`);
    }
    // A question that was written for a home with another family leads to no room there.
    for (const s of appStories.filter(s => s.loose && !sceneStories.has(s.id))) expect(page.slice(page.indexOf(`data-app="${s.id}"`)).split('</li>')[0], s.id).toContain('data-place=""');
  });
  test('give every home and every office something to ask', () => {
    for (const place of [...homes.map(h => h.id), ...offices.map(o => o.id)]) {
      expect(storiesIn(place).length, place).toBeGreaterThan(0);
      if (!lifeAt(place)) expect(questionsIn(place)[0]?.hook, place).toMatch(/\?$/);
    }
  });
});
