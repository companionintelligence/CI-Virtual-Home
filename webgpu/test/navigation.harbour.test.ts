import { createHarbourCast, HANDOFF_SECONDS, type Place } from '@opencompanion/harbour';
import { Group } from 'three/webgpu';
import { beforeAll, describe, expect, it } from 'vitest';
import { deck, stations, stops, view } from '../src/harbour/layout';
import { waterfront } from '../src/harbour/waterfront';
import { eyeOf, lookingAt } from '../src/navigation/pose';
import { Site } from '../src/navigation/Site';
import { EYE } from '../src/navigation/visitor';
import { coastMesh } from '../src/scene/coast/mesh';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';
import { createGround } from '../src/scene/terrain';

describe.each(['village', 'city'] as const)('Lantern Quay · %s', (district) => {
  let site: Site;
  const places = Object.keys(stops) as Place[];
  beforeAll(() => {
    const plan = waterfront(district, 2);
    site = new Site(plan, createGround(plan.ground));
  });

  it.each([0.5, 1])('keeps cliff faces and beach rocks below the paving at terrain quality %s', (quality) => {
    const ground = site.plan.ground;
    if (ground?.kind !== 'hillside') throw new Error('Missing coastal plan');
    const { positions: p, order: { near } } = coastMesh(ground, quality);
    // A large cliff triangle can straddle an entire path without a single corner on it.
    for (const { rect: { x, z, w, d }, y, rise } of site.plan.walkable) {
      let highest = -Infinity;
      for (let i = 0; i < near.length; i += 3) {
        const a = near[i]! * 3, b = near[i + 1]! * 3, c = near[i + 2]! * 3;
        if (Math.min(p[a]!, p[b]!, p[c]!) > x + w || Math.max(p[a]!, p[b]!, p[c]!) < x) continue;
        if (Math.min(p[a + 2]!, p[b + 2]!, p[c + 2]!) > z + d || Math.max(p[a + 2]!, p[b + 2]!, p[c + 2]!) < z) continue;
        highest = Math.max(highest, p[a + 1]!, p[b + 1]!, p[c + 1]!);
      }
      expect(highest, `paving at ${x}, ${z}`).toBeLessThan(Math.min(y, rise?.y1 ?? y) - 0.01);
    }
  });

  it('lands on the same deck on screen and in a headset and walks between every visit point', () => {
    for (const place of places) {
      const at = view(place), [x, y, z] = at;
      expect(site.space.landing(at, 0.8), place).toEqual(at);
      expect(site.stage(lookingAt([x, y + EYE, z], stops[place]))?.feet, place).toEqual(at);
      for (const next of places) if (next !== place) {
        expect(site.space.path(at, view(next))?.at(-1), `${place} to ${next} on foot`).toEqual(view(next));
        expect(site.ways.find(at, view(next))?.reached, `${place} to ${next}`).toBe(true);
      }
    }
  });

  it('connects the piers and both shop interiors to the original rooms via the west steps', () => {
    const rooms = site.plan.rooms.filter((r) => r.indoor);
    expect(rooms.some((r) => r.id === 'great-room')).toBe(true);
    for (const room of rooms) {
      const at = site.footing(eyeOf(site.within(room)!))!;
      expect(site.ways.find(stops.home, at)?.reached, room.id).toBe(true);
    }
    for (const target of [[-46, deck, 28], [-26, deck, 28], [-26, deck, -14], [-38, deck, -14]] as Vec3[]) {
      expect(site.ways.find(stops.home, target)?.reached, target.join(', ')).toBe(true);
    }
  });

  it('brings both actors in and out of each handoff and keeps their feet clear during the exchange', () => {
    const cast = createHarbourCast(new Group(), '');
    try {
      const arrivals: Vec3[] = [stops.home, stops.market], departures: Vec3[] = [stops.home, stops.market];
      for (const place of stations) {
        const [x, y, z] = stops[place];
        const bench = cast.bench(place === 'shop' ? 'tin' : 'reel', { x, y, z, yaw: 0 });
        for (const m of bench.marks(0)) arrivals.push([m.x, m.y, m.z]);
        for (const m of bench.marks(HANDOFF_SECONDS)) departures.push([m.x, m.y, m.z]);
        for (let t = 0; t <= HANDOFF_SECONDS; t += 0.25) {
          for (const m of bench.marks(t)) {
            expect(site.space.floorAt(m.x, m.z, m.y), place).toBeCloseTo(m.y);
            expect(site.space.buried(m.x, m.y + 0.1, m.z, 0.05), `${place} at ${t}s`).toBe(false);
          }
        }
      }
      for (const from of departures) for (const to of arrivals) if (from !== to) {
        expect(site.ways.find(from, to)?.reached, `${from.join(', ')} to ${to.join(', ')}`).toBe(true);
      }
    } finally { cast.dispose(); }
  });
});
