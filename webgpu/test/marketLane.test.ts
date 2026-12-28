import { expect, it } from 'vitest';
import { Ray, Vector3 } from 'three/webgpu';
import { Site } from '../src/navigation/Site';
import { EYE } from '../src/navigation/visitor';
import { deck, view, type District } from '../src/harbour/layout';
import { laneStops, laneHost } from '../src/harbour/marketLane';
import { waterfront } from '../src/harbour/waterfront';
import { createGround } from '../src/scene/terrain';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';

it.each(['village', 'city'] as const)(
  'walks the %s market lane and reaches each workbench from the plaza',
  (district: District) => {
    const plan = waterfront(district, 2);
    const site = new Site(plan, createGround(plan.ground));
    site.ways.prepare();
    expect(plan.bounds.min[0]).toBeLessThan(-80);
    expect(plan.plants.filter((p) => p.x < -56 && p.species === 'olive').length).toBeGreaterThanOrEqual(6);
    expect(plan.batches.every((batch) => batch.positions.every(Number.isFinite))).toBe(true);
    const plaza: Vec3 = [-45, deck, -2];
    const route = (a: Vec3, b: Vec3, label: string) => {
      const trip = site.ways.find(a, b);
      expect(trip?.reached, label).toBe(true);
      const end = trip!.at(trip!.length).at;
      expect(Math.hypot(end[0] - b[0], end[1] - b[1], end[2] - b[2]), label).toBeLessThan(0.03);
      for (let step = 0; step < trip!.length; step += 0.18) {
        const [x, y, z] = trip!.at(step).at;
        if (x < -56) {
          expect(site.space.canStand(x, z, y), label).toBe(true);
          expect(y).toBeCloseTo(deck, 3);
        }
      }
    };
    const keys = Object.keys(laneStops) as (keyof typeof laneStops)[];
    for (const [index, key] of keys.entries()) {
      const { feet, target } = laneStops[key],
        [x, y, z] = feet;
      expect(site.space.canStand(x, z, y), key).toBe(true);
      const entry: Vec3 = [x, deck, -2];
      expect(site.space.clear(entry, feet), key + ' entrance').toBe(true);
      expect(site.space.blocked(target[0], target[2], deck), key + ' furniture').toBe(true);
      const eye: Vec3 = [x, y + EYE, z];
      const dy = target[1] - eye[1],
        dz = target[2] - z,
        range = Math.hypot(dy, dz);
      expect(site.space.raycast(eye, [0, dy / range, dz / range], range - 0.24), key + ' sightline').toBeNull();
      const host = laneHost(key);
      expect(site.space.canStand(host[0], host[2], deck), key + ' host').toBe(true);
      route(plaza, host, key + ' host route');
      route(host, feet, key + ' handoff');
      const aisle = { shed: 2.84, garden: 2.07, charts: 2.55, bakery: 2.88 }[key];
      for (const side of [-1, 1]) {
        route(feet, [x + side * aisle, deck, target[2]], key + ' side aisle');
      }
      route(plaza, feet, key);
      route(feet, laneStops[keys[(index + 1) % keys.length]].feet, key + ' to next shop');
      route(feet, view('screen'), key + ' return');
    }
    expect(site.space.canStand(-81.84, -2, deck)).toBe(false);

    // Check the skiff mesh from the visitor’s eye.
    // At the festival's wider framing a tray directly on the thwarts was
    // hidden behind the gunwale. Both paper choices must be visible.
    const [x, y, z] = laneStops.shed.feet;
    const visitor = new Vector3(x, y + EYE, z - 0.8);
    for (const offset of [-0.29, 0.26]) {
      const paper = new Vector3(x + offset, deck + 1.282, 4.49);
      const ray = new Ray(visitor, paper.clone().sub(visitor).normalize());
      const a = new Vector3(),
        b = new Vector3(),
        c = new Vector3(),
        hit = new Vector3();
      let first = Infinity;
      for (const { positions, indices, bounds } of plan.batches) {
        if (bounds.min[0] > x + 1 || bounds.max[0] < x - 1 || bounds.max[2] < visitor.z || bounds.min[2] > paper.z) continue;
        for (let k = 0; k < indices.length; k += 3) {
          a.fromArray(positions, indices[k] * 3);
          b.fromArray(positions, indices[k + 1] * 3);
          c.fromArray(positions, indices[k + 2] * 3);
          if (ray.intersectTriangle(a, b, c, false, hit)) first = Math.min(first, visitor.distanceTo(hit));
        }
      }
      expect(Math.abs(first - visitor.distanceTo(paper)), offset < 0 ? 'letter' : 'ticket').toBeLessThan(0.025);
    }
  },
  60000,
);
