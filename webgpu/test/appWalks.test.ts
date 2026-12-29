import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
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
