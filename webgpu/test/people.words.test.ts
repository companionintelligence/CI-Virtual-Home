import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Vector3 } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { charactersOf } from '../src/people/character';
import { before, CRUISE, Flight } from '../src/people/Flight';
import { hoursOf, wholeDay, type Life } from '../src/people/lives';
import { MOODS, OrbMotion, type OrbState } from '../src/people/orbMotion';
import type { Words } from '../src/people/words';
import { APPS, appOf } from '../src/player/demos/xr/apps';
import { bearings, stacked } from '../src/player/demos/xr/landmarks';
import { inSight } from '../src/player/demos/xr/scan';
import { nameOf } from '../src/player/demos/xr/things';

const root = join(import.meta.dirname, '../public'), read = <T>(file: string): T => JSON.parse(readFileSync(join(root, file), 'utf8')) as T;
const all = readdirSync(join(root, 'companions')).map((f) => read<Words>(`companions/${f}`));

describe('what companions say', () => {
  it('is written, checked and up to date', () => { expect(() => execFileSync('node', ['--no-warnings', join(import.meta.dirname, '../scripts/build-companions.mjs'), '--check'], { stdio: 'pipe' })).not.toThrow(); });
  it('is there for every home and office that tells a story, says that it is software and that its replies are written beforehand', () => {
    const told = readdirSync(join(root, 'stories')).filter((f) => f !== 'index.json').map((f) => read<{ place: string }>(`stories/${f}`).place);
    expect(new Set(all.map((w) => w.place))).toEqual(new Set(told));
    for (const w of all) {
      expect(w.scripted).toMatch(/written beforehand/i);
      expect(w.self).toMatch(/I am software/);
      if (w.kind === 'home') expect(w.label).toBe('Fictional family. Real software.');
      else {
        expect(w.kind).toBe('office');
        expect(w.label).toBeUndefined();
        expect(JSON.stringify(w)).not.toContain('Fictional company. Real software.');
      }
      expect(w.companions.length).toBeGreaterThan(0);
      for (const c of w.companions) { expect(c.greeting).toContain(c.name); expect(c.greeting).toContain(c.person.name); expect(c.round.stops).toHaveLength(3); expect(new Set(c.round.stops.map((s) => s.line)).size).toBe(3); }
    }
  });
});

describe('the character of a companion', () => {
  it('keeps every guide visually distinct from the actors sharing its home or office', () => {
    const models = read<{ bodies: Record<string, { files: { full: string; light: string } }> }>('people/bodies.json').bodies;
    for (const { place, companions } of all) {
      const { residents } = read<{ residents: { body: string }[] }>(`acts/${place}.json`);
      const used = new Set(residents.map(r => r.body));
      for (const { name, body } of companions) {
        expect(used.has(body!), `${place} / ${name}`).toBe(false);
        used.add(body!);
        const model = models[body!]!;
        for (const file of [model.files.full, model.files.light]) expect(readFileSync(join(root, 'people', file)).toString('ascii', 0, 4)).toBe('glTF');
      }
    }
  });
  it('opens with a short detail unique to that guide and that household', () => {
    const greetings = all.flatMap(w => w.companions.map(c => c.greeting));
    expect(new Set(greetings).size).toBe(greetings.length);
    expect(Math.max(...greetings.map(line => line.length))).toBeLessThanOrEqual(95);
  });
  it('belongs to its name, and two of one household are never mistaken for each other', () => {
    for (const w of all) {
      const names = w.companions.map((c) => c.name), cast = charactersOf(names);
      expect(charactersOf(names).map((c) => c.hue)).toEqual(cast.map((c) => c.hue));
      cast.forEach((a, i) => cast.slice(i + 1).forEach((b) => expect(Math.abs((a.hue - b.hue + 540) % 360 - 180), `${w.place}: ${a.name} and ${b.name}`).toBeGreaterThanOrEqual(40)));
      for (const { colors } of cast) for (const c of Object.values(colors)) for (const v of c.toArray()) expect(v).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('the motion of a light', () => {
  const habits = { tempo: 1, bob: 0.015, seed: 3 };
  it('comes to rest when nothing happens, from every state, and wakes again', () => {
    for (const state of Object.keys(MOODS) as OrbState[]) {
      const motion = new OrbMotion(habits);
      motion.poke();
      for (let i = 0; i < 60; i++) motion.step({ state, settled: false, still: false }, 1 / 60);
      let frames = 0;
      while (motion.step({ state: state === 'speaking' ? 'listening' : state, settled: true, still: false }, 1 / 60).moving && frames < 900) frames++;
      expect(frames, state).toBeLessThan(480);
      expect(motion.step({ state, settled: false, still: false }, 1 / 60).moving).toBe(true);
    }
  });
  it('does not float, grow or send out rings where less motion is asked for', () => {
    const motion = new OrbMotion(habits);
    for (let i = 0; i < 600; i++) { const f = motion.step({ state: 'speaking', settled: false, still: true }, 1 / 60); expect([f.lift, f.drift, f.rings.length]).toEqual([0, 0, 0]); expect(f.scale).toBeLessThan(1.05); }
  });
});

describe('a flight', () => {
  const way = [[0, 0, 0], [4, 0, 0], [4, 0, 5]] as const;
  it('goes along the way at the height of a chest, and ends where it is to hang', () => {
    const f = new Flight(way, [0, 1.2, 0], [4.2, 0.9, 5.2]);
    let seconds = 0, last = [...f.at];
    while (!f.done && seconds < 60) {
      f.step(1 / 60); seconds += 1 / 60;
      expect(Math.hypot(f.at[0] - last[0]!, f.at[1] - last[1]!, f.at[2] - last[2]!) * 60, 'never darts').toBeLessThan(1.6);
      last = [...f.at];
    }
    expect(f.done).toBe(true);
    expect(Math.hypot(f.at[0] - 4.2, f.at[1] - 0.9, f.at[2] - 5.2)).toBeLessThan(0.02);
    expect(CRUISE).toBeGreaterThan(1);
  });
  it('waits for whoever stays behind, and goes on when they come', () => {
    const f = new Flight(way, [0, 1.2, 0], [4, 1, 5]);
    for (let i = 0; i < 240; i++) f.step(1 / 60, 5);
    const waited = f.left;
    expect(waited).toBeGreaterThan(8);
    for (let i = 0; i < 240; i++) f.step(1 / 60, 1);
    expect(f.left).toBeLessThan(waited - 3);
  });
  it('has the visitor stop where the thing can be seen', () => { const p = before(way, [4, 1, 5.3], 2)!; expect(Math.hypot(p[0] - 4, p[2] - 5.3)).toBeCloseTo(2, 0); });
});

describe('a day from a life', () => {
  const life: Life = {
    people: [{ id: 'ada', companion: { name: 'Fern' } }, { id: 'kit', companion: null }], home: { rooms: [{ id: 'kitchen', name: 'Kitchen' }, { id: 'office', name: 'Tack room office' }, { id: 'bedroom', name: 'Bedroom' }] }, things: [{ id: 'oak', thing: 'A long table of oak' }],
    hours: { weekday: [
      { from: '07:00', to: '07:30', who: ['ada', 'kit'], room: 'kitchen', at: 'oak', doing: 'Eat.' }, { from: '07:30', to: '08:00', who: ['ada'], room: 'bedroom', at: 'the bed', doing: 'Dresses.' },
      { from: '08:00', to: '12:00', who: ['ada'], room: 'office', at: 'the desk', doing: 'Writes a list.' }, { from: '12:00', to: '18:00', who: ['ada'], room: 'away', at: 'town', doing: 'Shops.' },
    ] },
  };
  it('keeps to the rooms where others may come in, and fills the rest', () => {
    const lived = hoursOf(life, 'Fern');
    expect(lived.map((h) => [h.from, h.to, h.use, h.thing, h.doing])).toEqual([[7, 7.5, 'kitchen', 'table', 'idle'], [8, 12, 'work', 'desk', 'type']]);
    expect(hoursOf(life, 'Nobody')).toEqual([]);
    const day = wholeDay(lived, 'home', 0, null, (name) => (name === 'Kitchen' ? 'l1.2' : null));
    expect(day[0]!.from).toBe(0); expect(day.at(-1)!.to).toBe(24);
    day.slice(1).forEach((h, i) => expect(h.from).toBeCloseTo(day[i]!.to, 6));
    expect(day.find((h) => h.from === 7)).toMatchObject({ room: 'l1.2', uses: ['kitchen', 'living', 'dining'] });
  });
});

describe('the company’s own apps', () => {
  it('have an honest status and an address, and are offered only when they can run', () => {
    expect(new Set(APPS.map((a) => a.id)).size).toBe(APPS.length);
    for (const a of APPS) { expect(a.status).toMatch(/\.$/); expect(a.checked).toMatch(/^\d{4}-\d\d-\d\d$/); expect(a.href).toMatch(/^https:\/\/ci\.computer\//); expect(`${a.title} ${a.about} ${a.status}`).not.toMatch(/[–—!]|\bbeta\b/i); }
    expect(APPS.filter((a) => a.load).map((a) => a.id)).toEqual(['scan', 'avatar']);
    expect(appOf('scan')!.app).toBe('Companion Scan'); expect(appOf('nothing')).toBeNull();
  });
  it('gives no tag to what belongs to children', () => { for (const type of ['kids-desk', 'toy-box', 'crib']) expect(nameOf({ type })).toBeNull(); expect(nameOf({ type: 'floor-lamp' })).toBe('Lamp'); });
  it('sees a thing only when nothing stands before it', () => {
    const eye = new Vector3(0, 1.6, 0), at = new Vector3(0, 1, -4);
    expect(inSight(at, [0.4, 1, 0.4], eye, () => null)).toBe(true);
    expect(inSight(at, [0.4, 1, 0.4], eye, () => 2)).toBe(false);
    expect(inSight(at, [0.4, 1, 0.4], eye, (_, __, far) => far - 0.2)).toBe(true);
    expect(inSight(new Vector3(0, 1, -30), [0.4, 1, 0.4], eye, () => null)).toBe(false);
  });
});

describe('a compass', () => {
  const marks = [{ id: 'a', name: 'North Hill', kind: 'hill', about: '', at: [0, 120, -2400] }, { id: 'b', name: 'Mill Lake', kind: 'lake', about: '', at: [600, 0, 0] }, { id: 'c', name: 'Mill', kind: 'town', about: '', at: [606, 0, 5] }] as const;
  it('knows the way and the distance to a landmark', () => {
    const [north, east] = bearings(marks, [0, 1.6, 0]);
    expect(north).toMatchObject({ way: 'north', far: '2.4 km' }); expect(north!.degrees).toBeCloseTo(0, 1); expect(north!.rise).toBeGreaterThan(2);
    expect(east).toMatchObject({ way: 'east', far: '600 m' });
  });
  it('raises labels that would lie over each other', () => { const rows = stacked(bearings(marks, [0, 1.6, 0]), () => 10); expect(rows.get('b')).not.toBe(rows.get('c')); });
});
