import { describe, expect, it } from 'vitest';
import { Relief } from '../src/navigation/Relief';
import { WalkSpace } from '../src/navigation/WalkSpace';
import type { Aabb, Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { Walkable } from '../src/scene/plan';
import { landHeight, type LandSpec } from '../src/scene/landscape/land';

const LOT = { x: -15, z: -12, w: 30, d: 24 }, tan = (degrees: number): number => Math.tan(degrees * Math.PI / 180);
const lot = (land: (x: number, z: number) => number, more: { walkable?: Walkable[]; colliders?: Aabb[] } = {}): WalkSpace => new WalkSpace({ colliders: more.colliders ?? [], walkable: [{ rect: LOT, y: 0, ground: true }, ...(more.walkable ?? [])], land });
const landOf = (land: LandSpec): ((x: number, z: number) => number) => landHeight({ w: LOT.w, d: LOT.d, street: null, grade: 0, land: { uneven: 0, ...land } });
const ramp = (degrees: number) => (x: number): number => x * tan(degrees);
/** A terrace 1.2 m up behind a wall along z = 0, on ground that is level. */
const terrace = landOf({ heights: [[0, 0, 0]], pads: [{ rect: { x: -15, z: -12, w: 30, d: 12 }, y: 1.2, wall: {} }] });

describe('the ground of a lot', () => {
  const rough = (x: number, z: number): number => Math.sin(x * 0.7) * 0.6 + Math.cos(z * 0.5) * 0.5 + (x > 5 && z > 2 ? -2 : 0), relief = new Relief(rough, LOT);

  it('is asked for on a grid and keeps to the ground itself, also at a wall', () => {
    for (let i = 0; i < 4000; i++) { const x = LOT.x + (i * 0.618 % 1) * LOT.w, z = LOT.z + (i * 0.7549 % 1) * LOT.d; expect(Math.abs(relief.at(x, z) - rough(x, z))).toBeLessThan(0.03); }
    expect(relief.at(5.01, 5)).toBeCloseTo(rough(5.01, 5), 2); expect(relief.at(4.99, 5)).toBeCloseTo(rough(4.99, 5), 2);
  });

  it('stops rays from above and from below where they reach it, and at the face of a wall', () => {
    for (let i = 0; i < 500; i++) {
      const a = i * 2.4, eye: Vec3 = [Math.cos(i) * 9, 4, Math.sin(i * 1.7) * 8], down = 0.1 + (i % 10) / 11, flat = Math.sqrt(1 - down * down), d: Vec3 = [Math.cos(a) * flat, -down, Math.sin(a) * flat], far = relief.meets(eye, d, 100);
      // On the way it never goes under the ground by more than the grid is off, and there it is at the ground, or at the wall.
      const over = (t: number): number => eye[1] + d[1] * t - rough(eye[0] + d[0] * t, eye[2] + d[2] * t), inside = (t: number): boolean => Math.abs(eye[0] + d[0] * t) < 15 && Math.abs(eye[2] + d[2] * t) < 12;
      for (let t = 0; t < Math.min(far, 40) - 0.01 && inside(t); t += 0.004) expect(over(t)).toBeGreaterThan(-0.04);
      if (far < Infinity && inside(far)) { expect(over(far - 0.02)).toBeGreaterThan(-0.04); expect(over(far + 0.05)).toBeLessThan(0.04); }
    }
    expect(relief.meets([10, rough(10, 6) + 1, 6], [-1, 0, 0], 20)).toBeCloseTo(5, 1);
    expect(relief.meets([0, -5, 0], [0, 1, 0], 20)).toBeCloseTo(5 + rough(0, 0), 1);
  }, 60_000);
});

describe('walking on slopes', () => {
  it.each([5, 15, 25, 33])('goes up and down %i degrees, with the feet on the ground', (degrees) => {
    const space = lot(ramp(degrees)), low: Vec3 = [-6, -6 * tan(degrees), 0], high: Vec3 = [6, 6 * tan(degrees), 1];
    expect(space.path(low, high)!.length).toBeLessThanOrEqual(3);
    let at = low;
    for (let i = 0; i < 200; i++) { at = space.move(at, 0.06, 0); expect(at[1]).toBeCloseTo(at[0] * tan(degrees), 2); }
    expect(at[0]).toBeCloseTo(6, 3);
    const [nx, ny] = space.normal(0, 0, 0); expect(Math.atan2(-nx, ny) * 180 / Math.PI).toBeCloseTo(degrees, 1);
  });

  it('stops before a bank that is too steep, and goes on along it', () => {
    const bank = (x: number, z: number): number => Math.min(2.5, Math.max(0, x - z * 0.3)) * tan(42), space = lot(bank);
    let at: Vec3 = [-4, 0, 0];
    for (let i = 0; i < 100; i++) at = space.move(at, 0.08, 0);
    expect(at[1]).toBeLessThan(0.5); expect(Math.abs(at[2])).toBeGreaterThan(1);
    const way = space.path([-4, 0, 0], [8, bank(8, 0), 0]); expect(way![way!.length - 1]![1]).toBeLessThan(0.5);
    expect(space.landing([1.2, bank(1.2, 0), 0])).toBeNull();
  });

  it('has a way around a knoll that is too steep, and into a hollow with one gentle side', () => {
    const knoll = lot((x, z) => 3 * Math.max(0, 1 - Math.hypot(x, z) / 3)), way = knoll.path([-8, 0, 0], [8, 0, 0])!;
    expect(way.length).toBeGreaterThan(2); expect(way.every(([, y]) => y < 0.5)).toBe(true);
    const hollow = (x: number, z: number): number => -2 * Math.max(0, Math.min(1, (5 - Math.hypot(x, z)) / (x < 0 ? 4 : 1.2))), space = lot(hollow), down = space.path([8, 0, 0], [0, -2, 0])!;
    expect(down[down.length - 1]![1]).toBeCloseTo(-2, 1); expect(down.some(([x]) => x < 0)).toBe(true);
  });

  it('goes up a wall by its steps only, and down it nowhere else', () => {
    const steps: Walkable = { rect: { x: 4, z: 0, w: 1.4, d: 2 }, y: 1.2, rise: { axis: 'z', y1: 0 } }, solids: Aabb[] = Array.from({ length: 7 }, (_, i) => ({ min: [4, 0, i * 0.28], max: [5.4, 1.2 - i * 0.17, (i + 1) * 0.28] }));
    const without = lot(terrace), space = lot(terrace, { walkable: [steps], colliders: solids });
    expect(without.path([0, 0, 5], [0, 1.2, -5])!.at(-1)![1]).toBeLessThan(0.1);
    const way = space.path([0, 0, 5], [0, 1.2, -5])!;
    expect(way.at(-1)).toEqual([0, expect.closeTo(1.2, 2), -5]); expect(way.some(([x, , z]) => x > 3.9 && x < 5.5 && z > -0.5 && z < 2.5)).toBe(true);
    let at: Vec3 = [0, 1.2, -3];
    for (let i = 0; i < 60; i++) at = space.move(at, 0, 0.1);
    expect(at[1]).toBeCloseTo(1.2, 2); expect(at[2]).toBeLessThan(0);
    // Not beside the steps either, where the wall is near them.
    for (const x of [3.8, 5.6]) { at = [x, 1.2, -1]; for (let i = 0; i < 60; i++) at = space.move(at, 0, 0.1); expect(at[1] > 0.9 || (at[0] > 3.9 && at[0] < 5.5)).toBe(true); }
  });

  it('leaves steps in a bank that runs askew to them, and is not caught where their edge ends and level ground begins', () => {
    const caught: string[] = [];
    for (const slope of [0.8, 1, 1.4]) for (const turn of [10, 15, 25, 30]) for (const high of [1, 1.8]) {
      const s = Math.sin(turn * Math.PI / 180), c = Math.cos(turn * Math.PI / 180), long = high * 1.6, land = (x: number, z: number): number => Math.min(high, Math.max(0, -(z * c + x * s) * slope));
      const space = lot(land, { walkable: [{ rect: { x: -0.65, z: -long, w: 1.3, d: long }, y: high, rise: { axis: 'z', y1: 0 } }] });
      for (const x of [-6, -2, 2, 6]) {
        const way = space.path([0, high, -long - 1], [x, land(x, 1.2), 1.2])!;
        let at = way[0]!;
        // Sixty times a second, at the pace of a visitor.
        for (const to of way.slice(1)) for (let i = 0, d = Infinity; i < 600 && (d = Math.hypot(to[0] - at[0], to[2] - at[2])) > 0.02; i++) { const k = Math.min(0.04, d) / d; at = space.move(at, (to[0] - at[0]) * k, (to[2] - at[2]) * k); }
        const end = way.at(-1)!;
        if (Math.hypot(end[0] - at[0], end[2] - at[2]) > 0.1) caught.push(`a bank of 1 in ${(1 / slope).toFixed(1)} at ${turn} degrees, ${high} m high, on the way to ${x}: at ${at.map((v) => v.toFixed(2)).join(', ')}`);
      }
    }
    expect(caught).toEqual([]);
  }, 60_000);

  it('starts and ends steps on ground that slopes', () => {
    const land = (x: number, z: number): number => x * 0.12 + z * 0.2, deck: Walkable = { rect: { x: -4, z: -6, w: 8, d: 4 }, y: 0.7 }, flight: Walkable = { rect: { x: -0.7, z: -2, w: 1.4, d: 1.4 }, y: 0.7, rise: { axis: 'z', y1: -0.1 } }, space = lot(land, { walkable: [deck, flight] });
    expect(space.path([0, 1, 5], [0, 0.7, -4])!.at(-1)).toEqual([0, expect.closeTo(0.7, 3), -4]);
  });

  it('knows the ground under a high deck and the deck above it', () => {
    const space = lot(ramp(10), { walkable: [{ rect: { x: -8, z: -3, w: 6, d: 6 }, y: 1.4 }] });
    expect(space.floorsAt(-5, 0).sort((a, b) => a - b)).toEqual([expect.closeTo(-5 * tan(10), 2), 1.4]);
    // Where nobody fits under it there is only the deck.
    expect(space.floorsAt(-2.1, 0)).toEqual([1.4]);
  });

  it('keeps out of a pond and stops rays at its surface', () => {
    const land = (x: number, z: number): number => Math.min(0, Math.hypot(x, z) - 5) * 1, space = new WalkSpace({ colliders: [], walkable: [{ rect: LOT, y: 0, ground: true }], land, waters: [{ outline: [[-5, -5], [5, -5], [5, 5], [-5, 5]], surface: -0.4 }] });
    expect(space.floorsAt(0, 0)).toEqual([]);
    const hit = space.raycast([0, 2, 0], [0, -1, 0])!; expect(hit.point[1]).toBeCloseTo(-0.4, 5); expect(hit.floor).toBe(false);
  });

  it('joins a lot to a sidewalk that climbs along it', () => {
    const land = (x: number): number => x * 0.08, space = lot(land, { walkable: [{ rect: { x: -40, z: 12.3, w: 80, d: 1.5 }, y: -40 * 0.08 + 0.1, rise: { axis: 'x', y1: 40 * 0.08 + 0.1 } }] });
    expect(space.path([10, 0.8, 0], [-10, -0.7, 13])!.at(-1)![2]).toBeGreaterThan(12.3);
  });

  it('is quick', () => {
    const land = landOf({ heights: [[-15, -12, 3], [15, -12, 2], [0, 12, -3]], uneven: 0.2 }), space = lot(land), from = performance.now(), count = space.grid.count, net = performance.now() - from;
    const asked = performance.now(); for (let i = 0; i < 200000; i++) space.floorsAt((i * 0.618 % 1) * 28 - 14, (i * 0.7549 % 1) * 22 - 11);
    console.log(`net of ${count} places on a slope: ${net.toFixed(0)} ms; a floor: ${((performance.now() - asked) / 200).toFixed(2)} us`);
    expect(count).toBeGreaterThan(15000);
  });
});
