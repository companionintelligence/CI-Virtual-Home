import { describe, expect, it } from 'vitest';
import { captionsOf, sentencesOf, wordsIn } from '../../scripts/lives/captions';
import { choose, tell, type TellOptions } from '../../scripts/lives/tell';
import { lives, type Life } from '../../site/data/lives';
import { captionAt, secondsOf } from '../../src/life/pace';
import { HOURS, presentAt } from '../../src/life/present';
import { Director } from '../../src/player/Director';
import type { StoryPlace } from '../../src/player/places';

const all = [...lives.values()], cardoso = lives.get('cardoso')!;
/** A home that has a room for every room of a life and a place for every thing in it, except those left out. */
function homeFor(life: Life, without: readonly string[] = []): StoryPlace[] {
  const place = (type: string, zone: string | null, x: number, named = true): StoryPlace => ({ type, zone, room: zone, level: 0, outdoors: zone === null, facing: null, box: { min: [x, 0, 0], max: [x + 1, 1, 1] }, ...(named && { named: true as const }) });
  const at = new Map<string, Set<string>>();
  for (const { id, room } of life.things) at.set(id, new Set([room]));
  for (const { at: thing, room } of life.scenes) at.get(thing)!.add(room);
  let x = 0;
  // A room without things has a point of its own, as docs/DESIGN.md asks for.
  const bare = life.home.rooms.filter((r) => !life.things.some((t) => t.room === r.id && !t.carried));
  return [...life.home.rooms.map((r) => place('room', `z-${r.id}`, x += 2, false)), ...bare.map((r) => place(r.id, `z-${r.id}`, x += 2)), ...[...at].flatMap(([thing, rooms]) => [...rooms].filter((r) => !without.includes(thing) && !without.includes(`${thing}|${r}`)).map((r) => place(thing, r === 'garden' ? null : `z-${r}`, x += 2)))];
}
const options = (places: StoryPlace[], more: Partial<TellOptions> = {}): TellOptions => ({ places, placeName: 'A home', page: 'family/x', app: (id, name) => ({ id, name }), print: (id) => id, ...more });

describe('captions', () => {
  it('cut a scene only between sentences and leave out nothing', () => {
    for (const life of all) for (const { id, happens } of life.scenes) {
      const parts = captionsOf(happens), whole = happens.replace(/\s+/g, ' ').trim();
      expect(parts.join(' '), `${life.slug}/${id}`).toBe(whole);
      expect(parts.length, `${life.slug}/${id}`).toBeLessThanOrEqual(5);
      for (const p of parts) expect(wordsIn(p) <= 34 || sentencesOf(p).length === 1, `${life.slug}/${id}: ${p}`).toBe(true);
    }
  });
  it('know what is not the end of a sentence', () => {
    expect(sentencesOf('Mr. Prendergast nods. “Is it yours?” he says. Nobody knows.')).toEqual(['Mr. Prendergast nods.', '“Is it yours?” he says.', 'Nobody knows.']);
  });
  it('stay up long enough to be read, one after the other', () => {
    const told = { kind: 'scene' as const, captions: [{ text: 'one two three four five six seven' }, { text: 'and the rest' }] };
    expect(captionAt(told, 0)).toBe(0);
    expect(captionAt(told, secondsOf(told) - 0.1)).toBe(1);
    expect(secondsOf(told)).toBeGreaterThan(4);
  });
});

describe('a life told in its home', () => {
  it('has the object first, every scene at its thing, and about five minutes to walk', () => {
    for (const life of all) {
      const { story, missing } = tell(life, options(homeFor(life))), { beats } = story;
      expect(missing, life.slug).toEqual([]);
      expect(beats[0]!.id).toBe('object');
      expect(new Set(beats.map((b) => b.id)).size, life.slug).toBe(beats.length);
      expect(beats.filter((b) => b.told!.kind === 'scene').map((b) => b.id)).toEqual(life.scenes.map((s) => s.id));
      for (const s of life.scenes) expect(beats.find((b) => b.id === s.id)!.anchor).toEqual({ role: s.at });
      const seconds = beats.filter((b) => !b.aside).reduce((sum, b) => sum + secondsOf(b.told!), 0);
      expect(seconds, life.slug).toBeGreaterThan(170);
      expect(seconds, life.slug).toBeLessThan(290);
      expect(story.life!.things.length, life.slug).toBe(life.things.length);
    }
  });
  it('lets every companion talk once, with its person', () => {
    for (const life of all) {
      const { story } = tell(life, options(homeFor(life))), talks = story.beats.filter((b) => b.told!.kind === 'talk');
      expect(talks.map((b) => b.person).sort(), life.slug).toEqual(life.people.filter((p) => p.companion?.dialogue.length).map((p) => p.id).sort());
      for (const { told } of talks) for (const c of told!.captions) expect(c.by && c.text, life.slug).toBeTruthy();
    }
  });
  it('says by name what the design has no place for, and leaves the stop out', () => {
    const { story, missing } = tell(cardoso, options(homeFor(cardoso, ['six-jars', 'bus-map'])));
    expect(missing.some((m) => m.startsWith('six-jars in ') && m.includes('shoes-and-stamps'))).toBe(true);
    expect(missing.some((m) => m.includes('only to be looked at: bus-map'))).toBe(true);
    expect(story.beats.some((b) => b.id === 'shoes-and-stamps')).toBe(false);
    expect(story.life!.things.some((t) => t.id === 'bus-map')).toBe(false);
  });
  it('spreads the walk over the year, from its first scene or near it to its last', () => {
    for (const life of all) {
      const ids = life.scenes.map((s) => s.id), walk = choose(life, life.scenes.map((scene) => ({ scene, zone: scene.room }))), at = walk.map((id) => ids.indexOf(id));
      expect(walk.length).toBe(Math.min(7, ids.length));
      expect(at, life.slug).toEqual([...at].sort((a, b) => a - b));
      expect(at[0]!, life.slug).toBeLessThan(3);
      expect(at[at.length - 1]!, life.slug).toBeGreaterThan(ids.length - 4);
    }
  });
  it('can be walked by person: the walk of one goes through what is passed by otherwise', () => {
    const { story } = tell(cardoso, options(homeFor(cardoso))), director = new Director(story, null, false), whole = director.stops;
    expect(whole).toEqual(story.beats.flatMap((b, i) => (b.aside ? [] : [i])));
    const own = story.beats.flatMap((b, i) => (b.told!.people?.includes('Leo') ? [i] : []));
    director.follow(new Set(own));
    expect(director.stops).toEqual(own);
    expect(own.some((i) => story.beats[i]!.aside)).toBe(true);
    director.start(own[0]!); director.next();
    expect(director.state.index).toBe(own[1]);
    director.follow(null);
    expect(director.stops).toEqual(whole);
  });
});

describe('who is where', () => {
  it('knows everybody once at every hour of the day', () => {
    for (const life of all) {
      const { story } = tell(life, options(homeFor(life)));
      for (const { id } of story.life!.days) for (let hour = life.kind === 'family' ? 7 : 9; hour < (life.kind === 'family' ? 22 : 17); hour += 0.5) {
        const here = presentAt(story.life!, id, hour), who = here.flatMap((p) => p.who);
        expect(new Set(who).size, `${life.slug} ${id} ${hour}`).toBe(who.length);
        if (life.kind === 'family') expect([...who].sort(), `${life.slug} ${id} ${hour}`).toEqual(life.people.map((p) => p.id).sort());
      }
    }
    expect(HOURS.from).toBeLessThan(HOURS.to);
  });
  it('has somebody stand at the thing they are at', () => {
    const { story } = tell(cardoso, options(homeFor(cardoso))), row = story.life!.days[0]!.hours.find((h) => h.thing && h.room !== 'away')!;
    const here = presentAt(story.life!, 'weekday', row.from + 0.01, (thing) => (thing === row.thing ? [1, 2, 3] : null));
    expect(here.find((p) => p.hour === row)?.at).toEqual([1, 2, 3]);
  });
});
