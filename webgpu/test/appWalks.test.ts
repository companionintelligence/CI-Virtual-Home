import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { startCard } from '../src/player/cards';
import { openPage } from './support/page';
import { Director } from '../src/player/Director';
import { stopFor, type Story, type StoryIndex } from '../src/player/story';

const fixture = <T>(name: string): T => JSON.parse(readFileSync(join(import.meta.dirname, '../public/stories', name + '.json'), 'utf8'));
const stories = fixture<StoryIndex>('index').places.map(p => fixture<Story>(p.story));

it('gives every place its own question or challenge and a distinct ending', () => {
  expect(new Set(stories.map(s => s.tagline)).size).toBe(stories.length);
  expect(new Set(stories.map(s => s.closing)).size).toBe(stories.length);
  for (const story of stories) {
    expect(story.tagline.length, story.place).toBeLessThanOrEqual(story.life ? 165 : 70);
    expect(story.closing.trim(), story.place).not.toBe('');
  }
});

it('keeps individual entrances, activities and direct links when shortening an app tour', () => {
  for (const story of stories.filter(s => !s.life)) {
    const indices = new Director(story, null, false).stops;
    const stops = indices.map(i => story.beats[i]!);
    expect(indices[0], story.place).toBe(0);
    expect(stops.length, story.place).toBeLessThan(story.beats.length);
    expect(stops.length, story.place).toBeLessThanOrEqual(story.kind === 'family' ? 15 : 8);
    if (story.kind === 'family') expect(stops.at(-1)?.id).toBe('outro-street');
    for (const person of story.people ?? []) {
      if (person.start) expect(stops.some(b => b.id === person.start), person.name).toBe(true);
    }
    for (const [i, beat] of story.beats.entries()) {
      if (beat.activity || beat.wakes) expect(indices).toContain(i);
      expect(stopFor(story, { beat: beat.id })).toBe(i);
    }
  }
});

afterEach(() => vi.unstubAllGlobals());

it('opens every tour with a story and leaves only actions in the button row', () => {
  openPage();
  for (const story of stories) {
    const actions = { start: vi.fn(), startWith: vi.fn(), look: vi.fn(), meet: vi.fn(), watch: vi.fn() };
    const card = startCard(story, null, actions);
    expect(card.querySelector('h2')!.textContent).toBe(story.life ? story.title : story.tagline);
    expect(card.querySelector('.card-length')!.textContent).toBe(`${story.beats.filter(b => !b.aside).length} stops`);
    expect(card.textContent).not.toMatch(/About the team|Curatory’s new sign|Scenes are written for this site|Companion Core is drawn as a stylised illustration/);
    if (story.kind === 'office') {
      expect(card.querySelector('.about-story')).toBeNull();
      expect(card.querySelector('.fiction')).toBeNull();
    }
    const buttons = card.querySelector('.card-actions')!;
    expect(buttons.querySelector('.card-length')).toBeNull();
    expect(buttons.querySelector('.primary')!.textContent).toBe(story.life ? 'Start the year' : 'Start tour');
    const explore = Array.from(buttons.querySelectorAll('button')).find(b => b.textContent === 'Explore');
    explore!.click();
    expect(actions.look).toHaveBeenCalledOnce();
  }
});

it('counts a linked extra once and excludes prior stops', () => {
  openPage();
  const story = stories.find(s => s.place === 'startup-loft')!;
  const actions = { start: vi.fn(), startWith: vi.fn(), look: vi.fn(), meet: vi.fn() };
  const last = story.beats.at(-1)!;
  expect(last.aside).toBe(true);
  const card = startCard(story, last, actions);
  expect(card.querySelector('h2')!.textContent).toBe(last.title);
  expect(card.querySelector('.card-length')!.textContent).toBe('1 stop');
  expect(card.querySelector('.primary')!.textContent).toBe('Start here');
});
