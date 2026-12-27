import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Site } from '../src/navigation/Site';
import { doorstep, placesOf } from '../src/people/places';
import { framed } from '../src/people/framing';
import { fitting, spotsOf } from '../src/people/Spots';
import { Walker, type Gap } from '../src/people/Walker';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { Words } from '../src/people/words';
import { namedPlaces, storyPlaces } from '../src/player/places';
import { fitToMetric } from '../src/scene/house/metric';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { OFFICES, planOffice } from '../src/scene/office';
import type { HomePlan } from '../src/scene/plan';

const folder = join(import.meta.dirname, '../public/homes'), WALKS = Number(process.env.WALKS ?? 24), STEP = 1 / 30;
const plans: [string, () => HomePlan][] = [
  ...readdirSync(folder).filter((f) => f !== 'index.json').map((f): [string, () => HomePlan] => [f.slice(0, -5), () => planHouse(JSON.parse(readFileSync(join(folder, f), 'utf8')) as HouseSpec, { texelsPerMetre: 2 })]),
  ...OFFICES.map(({ id }): [string, () => HomePlan] => [id, () => planOffice(id)]),
];

const [part, parts] = (process.env.SHARD ?? '0/1').split('/').map(Number) as [number, number];

describe.each(plans.filter((_, i) => i % parts === part))('%s', (_id, make) => {
  const plan = make(), { space } = new Site(plan, () => 0), from = doorstep(plan, space)!, places = placesOf(plan, space, from), rooms = new Map(plan.rooms.map((r) => [r.id, r]));
  const gaps: Gap[] = plan.openings.filter((o) => o.halfWidth < 0.75).map((o) => ({ at: [o.center[0], space.floorBelow(o.center[0], o.center[2], o.center[1]) ?? 0, o.center[2]], half: o.halfWidth }));

  const away = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[2] - b[2]) + Math.abs(a[1] - b[1]);

  it('has its Companion Core set up where its stories look for it', () => {
    // Without one the player cannot open the place at all: it would say so, and show nothing.
    const spots = OFFICES.some((o) => o.id === _id) ? namedPlaces(plan) : storyPlaces(fitToMetric(JSON.parse(readFileSync(join(folder, `${_id}.json`), 'utf8')) as HouseSpec), plan), core = spots.filter((p) => p.type === 'core' && !p.outdoors);
    // The Core itself, not only the point that its file gives it.
    expect(core.filter(({ body }) => body && body.max[1] > body.min[1])).toHaveLength(1);
  });
  it('has places to be at, all of them on foot from the front door', () => {
    expect(from).not.toBeNull();
    expect(new Set(places.map((p) => p.id)).size).toBe(places.length);
    for (const use of ['sit', 'window', 'open'] as const) expect(places.some((p) => p.use === use), use).toBe(true);
    expect(places.some((p) => p.use === 'counter' || p.use === 'sink' || p.use === 'desk'), 'something to work at').toBe(true);
    for (const p of places) {
      expect(space.canStand(p.approach[0], p.approach[2], p.approach[1]), p.id).toBe(true);
      expect(space.path(from, p.approach), p.id).not.toBeNull();
      expect(Math.hypot(p.at[0] - p.approach[0], p.at[2] - p.approach[2]), p.id).toBeLessThan(1.25);
      if (p.kind === 'seat') { expect(p.height, p.id).toBeGreaterThan(0.3); expect(p.height, p.id).toBeLessThan(0.86); }
      expect(rooms.get(p.room)!.name, p.id).not.toMatch(/bath|toilet|shower/i);
    }
  }, 60_000);

  it('has a place for every stop of every companion that is seen whole, with room for whoever listens', () => {
    const words = JSON.parse(readFileSync(join(folder, `../companions/${_id}.json`), 'utf8')) as Words, site = new Site(plan, () => 0), spots = spotsOf(plan, places), plain = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    for (const c of words.companions) for (const stop of c.round.stops) {
      const same = plan.rooms.filter((r) => c.room && plain(r.name) === plain(c.room)), own = (same.find((r) => r.level === Number(c.level?.replace(/\D/g, ''))) ?? same[0])?.id ?? null;
      const list = stop.core ? spots.filter((s) => s.thing === 'core') : [...fitting(spots, { room: own, uses: stop.uses, things: stop.things }), ...fitting(spots, { uses: ['living', 'kitchen', 'dining', 'work', 'hall', 'other'] })].filter((s) => s.kind === 'stand' && s.thing !== 'core');
      const seen = list.slice(0, 12).map((s) => framed(s, space, (at) => site.roomAt(at)?.id === s.room)).find((f) => f !== null);
      if (stop.core && !seen) continue;
      expect(seen, `${c.name}: ${stop.title}`).toBeTruthy();
      const far = Math.hypot(seen!.feet[0] - seen!.place.at[0], seen!.feet[2] - seen!.place.at[2]);
      expect(far).toBeGreaterThan(1.5); expect(far).toBeLessThan(3.1);
      expect(space.path(from, seen!.feet), `${c.name}: ${stop.title}`).not.toBeNull();
    }
  });

  it('walks around a visitor where the room has space for that', () => {
    let round = 0, asked = 0;
    const missed: string[] = [];
    for (const to of places.filter((_, i) => i % 3 === 1)) {
      const way = space.path(from, to.approach)!, middle = way[Math.floor(way.length / 2)]!;
      if (away(middle, from) < 1.6 || away(middle, to.approach) < 1.6) continue;
      // Free for a metre and a half on both sides.
      if (![0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].every((i) => { const a = i * Math.PI / 6; return [0.8, 1.2, 1.5].every((r) => space.canStand(middle[0] + Math.sin(a) * r, middle[2] + Math.cos(a) * r, middle[1])); })) continue;
      const walker = new Walker(space, from, 0, gaps);
      asked++;
      walker.go(to.approach);
      for (let n = 0; walker.moving && n < 3000; n++) walker.update(STEP, [{ at: middle, visitor: true }]);
      if (walker.state === 'there') round++; else missed.push(to.id);
      // And one who steps in its way when it is already close, nearer than it would come by itself.
      const other = new Walker(space, from, 0, gaps);
      let there = false;
      asked++;
      other.go(to.approach);
      for (let n = 0; other.moving && n < 3000; n++) other.update(STEP, (there ||= away(other.at, middle) < 0.78) ? [{ at: middle, visitor: true }] : []);
      if (other.state === 'there') round++; else missed.push(`${to.id}, close`);
    }
    expect(round, missed.join(', ')).toBe(asked);
  });

  it('takes the last centimetres to every seat, however few they are', () => {
    for (const p of places.filter((o) => o.kind === 'seat')) for (const before of [0.4, 0.43, 0.46]) {
      const a = p.turn * Math.PI / 180, feet: Vec3 = [p.at[0] + Math.sin(a) * before, p.approach[1], p.at[2] + Math.cos(a) * before], walker = new Walker(space, p.approach, 0, gaps);
      for (const by of [1, 0.02, 0.016, 0.004]) {
        walker.place([feet[0] + by * (p.approach[0] - feet[0]), feet[1], feet[2] + by * (p.approach[2] - feet[2])], a);
        walker.dock(feet, a, true);
        for (let n = 0; walker.moving && n < 300; n++) walker.update(STEP);
        expect(Math.hypot(walker.at[0] - feet[0], walker.at[2] - feet[2]), p.id).toBeLessThan(0.015);
      }
    }
  });

  it('is walked through at random without going through anything', () => {
    let seed = 11;
    const next = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, walker = new Walker(space, from, 0, gaps);
    let inside = 0, where = '', stuck = '', highest = from[1], lowest = from[1];
    for (let k = 0; k < WALKS; k++) {
      const to = places[Math.floor(next() * places.length)]!;
      if (!walker.go(to.approach)) { stuck ||= `${to.id}: no way`; continue; }
      let n = 0;
      while (walker.moving && n++ < 3600) { walker.update(STEP); const { at } = walker; if (space.blocked(at[0], at[2], space.floorAt(at[0], at[2], at[1]) ?? at[1], 0.18)) { inside++; where ||= `${to.id} at ${at.map((v) => v.toFixed(2)).join(', ')}`; } }
      const [x, , z] = walker.at;
      if (Math.hypot(x - to.approach[0], z - to.approach[2]) > 0.12) stuck ||= `${to.id}: stopped at ${walker.at.map((v) => v.toFixed(2)).join(', ')}`;
      highest = Math.max(highest, walker.at[1]); lowest = Math.min(lowest, walker.at[1]);
    }
    expect(stuck).toBe(''); expect(inside, where).toBe(0);
    // Every storey that has a place was walked on, so every stair between them was climbed and gone down.
    if (WALKS >= places.length * 3) { expect(highest).toBeGreaterThan(Math.max(...places.map((p) => p.approach[1])) - 0.5); expect(lowest).toBeLessThan(Math.min(...places.map((p) => p.approach[1])) + 0.5); }
  }, 120_000);
});

describe('manners', () => {
  const plan = planHouse(JSON.parse(readFileSync(join(folder, 'cocoon.json'), 'utf8')) as HouseSpec, { texelsPerMetre: 2 }), { space } = new Site(plan, () => 0), from = doorstep(plan, space)!, places = placesOf(plan, space, from).filter((p) => p.use === 'open');
  const gaps: Gap[] = plan.openings.filter((o) => o.halfWidth < 0.75).map((o) => ({ at: [o.center[0], space.floorBelow(o.center[0], o.center[2], o.center[1]) ?? 0, o.center[2]], half: o.halfWidth })), gapped = gaps.filter((g) => space.canStand(g.at[0], g.at[2], g.at[1]));
  const apart = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[2] - b[2]) + Math.abs(a[1] - b[1]);

  it('never walks up to a visitor who stands in the way, and gets past or gives up', () => {
    for (const to of places.slice(1)) {
      const way = space.path(from, to.approach)!, middle = way[Math.floor(way.length / 2)]!, walker = new Walker(space, from, 0, gaps);
      if (apart(middle, from) < 1.6) continue;
      walker.go(to.approach);
      let least = Infinity, n = 0;
      while (walker.moving && n++ < 3000) { walker.update(STEP, [{ at: middle, visitor: true }]); least = Math.min(least, apart(walker.at, middle)); }
      expect(walker.moving, to.id).toBe(false);
      // He stands close to where the way ends, or it goes around him.
      expect(least, to.id).toBeGreaterThan(0.95);
    }
  });

  it('goes through a doorway one at a time, and both arrive', () => {
    for (const gap of gapped) {
      const sides = places.map((p) => ({ p, far: apart(p.approach, gap.at) })).filter(({ far }) => far > 1.2 && far < 5).sort((a, b) => a.far - b.far).map(({ p }) => p), first = sides[0], second = sides.find((p) => first && p.room !== first.room);
      if (!first || !second) continue;
      const a = new Walker(space, first.approach, 0, gaps), b = new Walker(space, second.approach, 0, gaps);
      a.go(second.approach); b.go(first.approach);
      let least = Infinity, n = 0;
      while ((a.moving || b.moving) && n++ < 3000) { a.update(STEP, [{ at: b.at, visitor: false }]); b.update(STEP, [{ at: a.at, visitor: false }]); least = Math.min(least, apart(a.at, b.at)); }
      expect(n, first.id + second.id).toBeLessThan(3000); expect(least, first.id + second.id).toBeGreaterThan(0.4);
    }
  });

  it('makes room for a visitor who comes close', () => {
    for (const p of places) {
      const walker = new Walker(space, p.approach, 0, gaps), visitor: Vec3 = [p.approach[0] + 0.5, p.approach[1], p.approach[2]], to = walker.aside(visitor);
      if (!to) continue;
      walker.dock(to, 0);
      for (let n = 0; walker.moving && n < 600; n++) walker.update(STEP, [{ at: visitor, visitor: true }]);
      expect(apart(walker.at, visitor), p.id).toBeGreaterThan(0.9);
    }
  });
});
