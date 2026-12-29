import { describe, expect, it } from 'vitest';
import { view } from '../src/harbour/layout';
import { stepTurn, walkStep } from '../src/harbour/locomotion';
import { waterfront } from '../src/harbour/waterfront';
import { Site } from '../src/navigation/Site';
import { WalkSpace } from '../src/navigation/WalkSpace';
import { Way } from '../src/navigation/Ways';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';
import { createGround } from '../src/scene/terrain';

const floor = new WalkSpace({
  colliders: [],
  walkable: [{ rect: { x: -8, z: -8, w: 16, d: 16 }, y: 0 }],
});
function walker(id: string, way: Way) {
  const { at: feet, yaw } = way.at(0);
  return { id, feet, yaw: yaw + Math.PI, metres: 0, speed: 0, walk: { way, progress: 0 } };
}
const route = (...points: Vec3[]) => new Way(floor, points, true);

describe('Lantern Quay resident walking', () => {
  it('anticipates a right-angle bend without cutting through the inside corner', () => {
    const p = walker('rose', route([0, 0, 0], [0, 0, 2], [2, 0, 2]));
    const start = p.yaw;
    for (let i = 0; i < 180 && p.metres < 1.72; i++) walkStep(p, 1 / 60, 1.36, []);
    expect(p.yaw - start).toBeGreaterThan(0.06);
    expect(p.feet[0]).toBe(0);
    for (let i = 0; i < 120 && p.metres < 2.4; i++) walkStep(p, 1 / 60, 1.36, []);
    expect(p.feet[2]).toBe(2);
    expect(p.yaw - start).toBeCloseTo(Math.PI / 2, 1);
  });

  it('accelerates, brakes and continues the stride from the last route, even after a suspended frame', () => {
    const p = walker('liv', route([0, 0, 0], [0, 0, 4]));
    p.metres = 10;
    walkStep(p, 8, 1.56, []);
    expect(p.speed).toBeGreaterThan(0);
    expect(p.speed).toBeLessThan(0.3);
    expect(p.metres).toBeLessThan(10.1);
    for (let i = 0; i < 60; i++) walkStep(p, 1 / 60, 1.56, []);
    expect(p.speed).toBeCloseTo(1);
    for (let i = 0; i < 180 && p.feet[2] < 3.9; i++) walkStep(p, 1 / 60, 1.56, []);
    expect(p.speed).toBeLessThan(0.6);
    for (let i = 0; i < 60; i++) walkStep(p, 1 / 60, 1.56, []);
    expect(p.feet).toEqual([0, 0, 4]);
    expect(p.metres).toBeCloseTo(14);
    expect(p.walk).toBeUndefined();
  });

  it('settles into conversation by turning the short way across north with no extra stride', () => {
    const p = { id: 'nell', yaw: Math.PI - 0.1, feet: [0, 0, 0] as Vec3, speed: 1, metres: 2 };
    stepTurn(p, 0, 0);
    expect(p.speed).toBe(1);
    stepTurn(p, 0.04, -Math.PI + 0.1);
    expect(p.yaw).toBeGreaterThan(Math.PI - 0.1);
    expect(p.yaw).toBeLessThan(Math.PI + 0.1);
    expect(p.speed).toBeGreaterThan(0);
    for (let i = 0; i < 50; i++) stepTurn(p, 0.02, -Math.PI + 0.1);
    expect(p.speed).toBeCloseTo(0);
    expect(p.metres).toBe(2);
  });

  it.each([30, 90])('gives way at a crossing and both arrive at %i Hz', hz => {
    const a = walker('rose', route([-3, 0, 0], [3, 0, 0]));
    const b = walker('hugo', route([0, 0, -3], [0, 0, 3]));
    const people = hz === 30 ? [a, b] : [b, a];
    let closest = Infinity;
    for (let tick = 0; tick < hz * 8; tick++) {
      for (const p of people) walkStep(p, 1 / hz, 1.4, people.values());
      closest = Math.min(closest, Math.hypot(a.feet[0], b.feet[2]));
    }
    expect(closest).toBeGreaterThan(0.58);
    expect(people.every(p => !p.walk)).toBe(true);
  });

  it('pivots before walking backwards and avoids deadlock in a single shared lane', () => {
    const a = walker('rose', route([-2, 0, 0], [2, 0, 0]));
    const b = walker('nell', route([2, 0, 0], [-2, 0, 0]));
    a.yaw += Math.PI;
    walkStep(a, 0.1, 1.36, [b]);
    expect(a.metres).toBe(0);
    for (let i = 0; i < 180; i++) {
      walkStep(a, 1 / 30, 1.36, [b]);
      walkStep(b, 1 / 30, 1.61, [a]);
      expect(a.feet[2]).toBe(0);
      expect(b.feet[2]).toBe(0);
    }
    expect(a.walk).toBeUndefined();
    expect(b.walk).toBeUndefined();
  });

  it('slows a faster follower, but ignores pedestrians on another storey', () => {
    const leader = walker('hugo', route([0, 0, -2], [0, 0, 4]));
    const follower = walker('nell', route([0, 0, -3], [0, 0, 3]));
    let gap = Infinity;
    for (let tick = 0; tick < 420; tick++) {
      walkStep(leader, 1 / 60, 1.21, [follower]);
      walkStep(follower, 1 / 60, 1.61, [leader]);
      gap = Math.min(gap, leader.feet[2] - follower.feet[2]);
    }
    expect(gap).toBeGreaterThan(0.65);
    expect(follower.walk).toBeUndefined();
    const upstairs = walker('liv', route([0, 0, -2], [0, 0, 4]));
    upstairs.feet = [0, 3, -2];
    const below = walker('felix', route([0, 0, -3], [0, 0, 3]));
    for (let i = 0; i < 60; i++) walkStep(below, 1 / 60, 1.27, [upstairs]);
    expect(below.speed).toBeCloseTo(1);
  });

  it.each(['village', 'city'] as const)('stays grounded on a real %s route', district => {
    const plan = waterfront(district, 2);
    const site = new Site(plan, createGround(plan.ground));
    const way = site.ways.find(view('home'), view('studio'))!;
    const p = walker('nadia', way);
    for (let i = 0; p.walk && i < 1800; i++) {
      walkStep(p, 1 / 30, 1.45, []);
      expect(p.feet).toEqual(way.at(p.metres).at);
    }
    expect(p.walk).toBeUndefined();
    expect(p.metres).toBeCloseTo(way.length);
  });
});
