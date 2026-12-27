import { describe, expect, it } from 'vitest';
import type { Aabb, Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { Walkable } from '../src/scene/plan';
import { landHeight, type LandSpec } from '../src/scene/landscape/land';
import { WalkSpace } from '../src/navigation/WalkSpace';
import { Ways } from '../src/navigation/Ways';

const LOT = { x: -12, z: -12, w: 24, d: 24 };
const landOf = (land: LandSpec): ((x: number, z: number) => number) => landHeight({ w: LOT.w, d: LOT.d, street: null, grade: 0, land: { uneven: 0, ...land } });
const block = (x0: number, z0: number, x1: number, z1: number, y0 = -4, y1 = 6): Aabb => ({ min: [x0, y0, z0], max: [x1, y1, z1] });
/** A hillside that falls 3 m to the north, with a storey in it and one over that, joined by a stair, a door to the garden below and one to the street above. */
function hillside(): WalkSpace {
  const land = landOf({ heights: [[0, 8, 0], [0, 4, 0], [0, -4, -3], [0, -9, -3]], pads: [{ rect: { x: -5.2, z: -4.2, w: 10.4, d: 8.4 }, y: -3.4, soft: 0.05 }] });
  const walkable: Walkable[] = [
    { rect: LOT, y: 0, ground: true }, { rect: { x: -5, z: -4, w: 10, d: 8 }, y: -3 }, { rect: { x: -5, z: -4, w: 6, d: 8 }, y: 0 }, { rect: { x: 1, z: 2, w: 4, d: 2 }, y: 0 }, { rect: { x: 1, z: -2, w: 1.2, d: 4 }, y: -3, rise: { axis: 'z', y1: 0 } },
    { rect: { x: -1, z: 4, w: 1, d: 0.6 }, y: 0 }, { rect: { x: -1, z: -4.6, w: 1, d: 0.7 }, y: -3 },
  ];
  const wall = (x0: number, z0: number, x1: number, z1: number, door: [number, number] | null, y0: number, y1: number): Aabb[] => (door ? [block(x0, z0, door[0], z1, y0, y1), block(door[1], z0, x1, z1, y0, y1)] : [block(x0, z0, x1, z1, y0, y1)]);
  return new WalkSpace({ walkable, land, colliders: [...wall(-5.2, 4, 5.2, 4.2, [-1, 0], 0, 3), ...wall(-5.2, 4, 5.2, 4.2, null, -3, 0), ...wall(-5.2, -4.2, 5.2, -4, null, 0, 3), ...wall(-5.2, -4.2, 5.2, -4, [-1, 0], -3, -0.1), ...wall(-5.2, -4, -5, 4, null, -3, 3), ...wall(5, -4, 5.2, 4, null, -3, 3)] });
}

describe('ways on foot', () => {
  it('lead through doors, down a stair and out onto the slope, with the floor along them', () => {
    const space = hillside(), ways = new Ways(space), way = ways.find([-0.5, 0, 9], [-0.5, -3, -9])!;
    expect(way.reached).toBe(true); expect(way.points[0]).toEqual([-0.5, 0, 9]); expect(way.points.at(-1)![2]).toBeCloseTo(-9, 5);
    let stairs = 0, steps = 0, last = way.at(0);
    for (let d = 0; d <= way.length; d += 0.05) {
      const { at: [x, y, z], normal, stairs: on, yaw } = way.at(d);
      // Smooth but for the step at a door sill.
      if (Math.abs(y - last.at[1]) > 0.12) { steps++; expect(Math.abs(y - last.at[1])).toBeLessThan(0.3); }
      expect(Math.hypot(x - last.at[0], z - last.at[2])).toBeLessThan(0.0501);
      expect(space.floorAt(x, z, y, 0.01)).not.toBeNull(); expect(space.blocked(x, z, y, 0.24)).toBe(false);
      expect(Math.hypot(...normal)).toBeCloseTo(1, 6); expect(normal[1]).toBeGreaterThan(0.75); expect(Number.isFinite(yaw)).toBe(true);
      if (on) stairs++;
      last = way.at(d);
    }
    expect(steps).toBeLessThanOrEqual(2); expect(stairs * 0.05).toBeGreaterThan(3); expect(way.at(1e9).at[2]).toBeCloseTo(-9, 5);
  });

  it('tell apart the storeys that lie over each other', () => {
    const ways = new Ways(hillside()), down = ways.find([-3, 0, 0], [-3, -3, 0])!;
    expect(down.length).toBeGreaterThan(8); expect(down.at(0).at[1]).toBe(0); expect(down.at(down.length).at[1]).toBe(-3);
  });

  it('go only where a body of the given width fits', () => {
    // Two gaps in a wall: a narrow one straight ahead, and a wide one off to the side.
    const space = new WalkSpace({ walkable: [{ rect: LOT, y: 0 }], colliders: [block(-12, -0.1, -0.35, 0.1), block(0.35, -0.1, 7, 0.1), block(8.2, -0.1, 12, 0.1)] }), ways = new Ways(space);
    const slim = ways.find([0, 0, 4], [0, 0, -4])!, wide = ways.find([0, 0, 4], [0, 0, -4], 0.4)!;
    expect(slim.length).toBeLessThan(8.3); expect(wide.length).toBeGreaterThan(12); expect(wide.reached).toBe(true);
    for (let d = 0; d < wide.length; d += 0.05) { const { at: [x, y, z] } = wide.at(d); expect(space.blocked(x, z, y, 0.38)).toBe(false); }
    expect(ways.find([0, 0, 4], [0, 0, -4], 0.8)).toBeNull();
    expect(ways.stand([1, 0, 0.3], 0.4)![2]).toBeGreaterThan(0.45);
  });

  it('go around a bank and say when they end short of the goal', () => {
    const bank = (x: number, z: number): number => (Math.abs(x) < 6 ? Math.min(2, Math.max(0, 1 - z) * 1.2) : Math.min(2, Math.max(0, 6 - z) * 0.17)), space = new WalkSpace({ walkable: [{ rect: LOT, y: 0, ground: true }], land: bank, colliders: [] }), ways = new Ways(space), up = ways.find([0, 0, 6], [0, 2, -4])!;
    expect(up.reached).toBe(true); expect(up.length).toBeGreaterThan(14);
    for (let d = 0; d < up.length; d += 0.1) { const { at: [x, y, z] } = up.at(d); expect(y).toBeCloseTo(bank(x, z), 1); }
    const island = new WalkSpace({ walkable: [{ rect: { x: 0, z: 0, w: 4, d: 4 }, y: 0 }, { rect: { x: 6, z: 0, w: 4, d: 4 }, y: 0 }], colliders: [] }), short = new Ways(island).find([1, 0, 1], [9, 0, 1])!;
    expect(short.reached).toBe(false); expect(short.points.at(-1)![0]).toBeGreaterThan(3.5);
    expect(new Ways(island).find([-9, 0, -9], [1, 0, 1])).toBeNull();
  });

  it('are as short as those of a visitor, straight, and quick to ask for', () => {
    const space = hillside(), ways = new Ways(space), { grid } = space, length = (p: readonly Vec3[]): number => p.reduce((sum, [x, , z], i) => (i > 0 ? sum + Math.hypot(x - p[i - 1]![0], z - p[i - 1]![2]) : 0), 0);
    for (let i = 0; i < 60; i++) {
      const a = grid.place((i * 7919) % grid.count), b = grid.place((i * 104729 + 31) % grid.count), way = ways.find(a, b), own = space.path(a, b);
      expect(way === null).toBe(own === null);
      if (!way || !own) continue;
      if (way.reached) expect(way.length).toBeLessThan(length(own) * 1.12 + 0.3);
      for (let k = 1; k < way.points.length; k++) expect(space.clear(way.points[k - 1]!, way.points[k]!, 0.24)).toBe(true);
    }
    const times = Array.from({ length: 300 }, (_, i) => { const a = grid.place((i * 7919) % grid.count), b = grid.place((i * 104729 + 31) % grid.count), start = performance.now(); ways.find(a, b); return performance.now() - start; }).sort((a, b) => a - b);
    expect(times[150]).toBeLessThan(1);
  });

  it('can be got ready in small pieces', () => {
    const ways = new Ways(hillside());
    let turns = 0;
    while (!ways.prepare(1) && turns < 5000) turns++;
    expect(turns).toBeGreaterThan(2); expect(ways.find([-0.5, 0, 9], [-3, 0, 0])!.reached).toBe(true);
  });
});
