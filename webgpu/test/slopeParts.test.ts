import { describe, expect, it } from 'vitest';
import { FINISHES } from '../src/rendering/materials/finishes';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { planHouse } from '../src/scene/house/planHouse';
import { earthworks } from '../src/scene/house/site/earthworks';
import { climbOf, treadAt } from '../src/scene/house/site/gardenStairs';
import type { Entry } from '../src/scene/house/site/garden';
import { taut } from '../src/scene/house/site/shapes';
import type { HouseSpec } from '../src/scene/house/types';
import { heightAlong } from '../src/scene/landscape/land';
import { finishPart } from '../src/scene/walls';
import { knoll } from './fixtures/slopes/knoll';
import { uphill } from './fixtures/slopes/uphill';
import { flaws } from './support/flaws';
import { Solid } from './support/inspect';

const wavy = (x: number, z: number): number => Math.sin(x * 0.8) * 0.5 + z * 0.1;

describe('laying things over the ground', () => {
  const laid = (ground: (x: number, z: number) => number, slack?: number) => {
    const b = new MeshBuilder(1), brush = b.batch('sky' as never, { finish: 'concrete' }, 'surface', false);
    b.drape(ground, () => b.box(brush, [0, 0, 0], [8, 0.1, 2]), slack);
    return brush.batch;
  };
  it('raises every corner by the ground under it, and divides long faces where the ground bends', () => {
    const { positions: p, vertices, indexCount } = laid(wavy);
    expect(indexCount).toBeGreaterThan(36);
    for (let i = 0; i < vertices; i++) { const over = p[i * 3 + 1]! - wavy(p[i * 3]!, p[i * 3 + 2]!); expect(over).toBeGreaterThan(-0.02); expect(over).toBeLessThan(0.12); }
  });
  it('divides nothing on an even slope, nor where it is told not to', () => {
    expect(laid((x) => x * 0.2).indexCount).toBe(36);
    expect(laid(wavy, Infinity).indexCount).toBe(36);
  });
});

describe('heights', () => {
  it('follow a line with heights, level across it', () => {
    const at = heightAlong([[0, 0, 0], [10, 0, 2], [10, 10, 2]]);
    expect(at(5, 3)).toBeCloseTo(1); expect(at(5, -3)).toBeCloseTo(1); expect(at(12, 6)).toBeCloseTo(2); expect(at(-4, 0)).toBeCloseTo(0);
  });
  it('are drawn straight along the top of a wall, and never fall below the ground it holds', () => {
    const points = Array.from({ length: 21 }, (_, i) => ({ s: i * 0.5, y: i * 0.1 + Math.sin(i * 1.7) * 0.06 })), line = taut(points), bends = line.slice(1, -1).filter((y, i) => Math.abs(line[i]! + line[i + 2]! - 2 * y) > 1e-6).length;
    line.forEach((y, i) => { expect(y).toBeGreaterThanOrEqual(points[i]!.y - 1e-6); expect(y - points[i]!.y).toBeLessThan(0.3); });
    expect(bends).toBeLessThan(6);
  });
});

describe('garden stairs', () => {
  const entry = { item: { type: 'steps' }, i: 0 } as unknown as Entry, climb = (rise: number, long: number) => climbOf(entry, [0, 0], [long, 0], 1, 1 + rise, 1.4);
  it.each([[0.5, 3], [1.6, 4], [3.2, 9], [4, 14], [0.3, 1]])('climb %f m in %f m with even risers that a foot likes', (rise, long) => {
    const made = climb(rise, long);
    if (typeof made === 'string') throw new Error(made);
    expect(made.riser).toBeGreaterThan(0.09); expect(made.riser).toBeLessThan(0.19);
    expect(made.parts[0]!.s0).toBe(0); expect(made.parts.at(-1)!.s1).toBeCloseTo(long); expect(made.parts.at(-1)!.y1).toBeCloseTo(1 + rise);
    // Nobody climbs more than a dozen steps without a landing.
    for (const p of made.parts) expect(p.n).toBeLessThanOrEqual(12);
    for (let s = 0; s < long; s += 0.1) expect(treadAt(made, s + 0.1)).toBeGreaterThanOrEqual(treadAt(made, s) - 1e-9);
  });
  it('say so where there is no room for them', () => { expect(climb(3, 2)).toMatch(/needs/); });
  it('start at the lower place, whichever is named first', () => { const made = climbOf(entry, [0, 0], [6, 0], 2, 0, 1.4); expect(typeof made !== 'string' && [made.foot[0], made.y0, made.y1]).toEqual([6, 0, 2]); });
});

describe('earthworks', () => {
  const drive = uphill.site!.find((o) => o.type === 'driveway')!;
  it('leave a level lot alone', () => { const { land: _, ...lot } = knoll.lot; expect(earthworks({ ...knoll, lot } as HouseSpec)).toBeUndefined(); });
  it('make patios level and give a drive a bed of its own, after the pads of the designer', () => {
    const own = uphill.lot.land!.pads ?? [], spec = { ...uphill, site: [{ type: 'patio', at: [9.5, -9], w: 4, d: 3 }, drive] } as unknown as HouseSpec, pads = earthworks(spec)!.pads!;
    expect(pads.at(-1)!.along!.length).toBeGreaterThan(2);
    expect(pads.length).toBeGreaterThan(own.length + 1);
    for (const p of own) expect(pads).toContainEqual(p);
  });
  it('lay nothing round a terrace that lies wholly on ground a designer has made level, or his wall would be buried', () => {
    // A pool lies lower beside it, and the bank down to that pool has eaten into one corner of the terrace.
    const walled = { rect: { x: -8, z: -9, w: 14, d: 5 }, y: -0.05, wall: { kind: 'dry-stone' } }, low = { rect: { x: 6.7, z: -8, w: 4, d: 5 }, y: -0.7, soft: 1.2 };
    const land = { heights: [[-15, -15, -1.5], [15, -15, -1.5], [-15, 0, -0.1], [15, 0, -0.1], [-15, 15, 0], [15, 15, 0]], uneven: 0, pads: [walled, low] };
    const laid = (w: number): unknown[] => [...earthworks({ ...knoll, lot: { ...knoll.lot, land }, site: [{ type: 'patio', at: [-1, -6.5], w, d: 4.2 }] } as unknown as HouseSpec)!.pads!];
    expect(laid(13.2)).toEqual([walled, low]);
    expect(laid(15.6).length).toBe(3);
  });
});

describe('a wall that holds the ground', () => {
  it('lies in the open, also where it leans back, and not in the dark of its own solid', () => {
    const land = { heights: [[-15, -15, -1.4], [15, -15, -1.4], [-15, -8, -1.3], [15, -8, -1.3], [-15, 0, -0.1], [15, 0, -0.1], [-15, 15, 0], [15, 15, 0]], uneven: 0, pads: [{ rect: { x: -9, z: -11, w: 18, d: 22 }, y: -0.13, wall: { kind: 'dry-stone' } }] };
    const { batches, atlas } = planHouse({ ...knoll, lot: { ...knoll.lot, land }, site: [] } as unknown as HouseSpec), open: number[] = [];
    for (const { indices, normals, occlusion } of batches) for (let i = 0; i < indices.length; i += 3) {
      const at = [0, 1, 2].map((k) => indices[i + k]!), uv = at.map((v) => [occlusion[v * 2]! / 65535 * atlas.width, occlusion[v * 2 + 1]! / 65535 * atlas.height]), [a, c, d] = uv as [number[], number[], number[]];
      if (FINISHES[finishPart(normals[at[0]! * 4 + 3]!)] !== 'fieldstone' || Math.abs((c[0]! - a[0]!) * (d[1]! - a[1]!) - (d[0]! - a[0]!) * (c[1]! - a[1]!)) < 2) continue;
      for (let u = 0.05; u < 1; u += 0.1) for (let v = 0.05; v < 1 - u; v += 0.1) { const on = (k: number): number => Math.floor(a[k]! + (c[k]! - a[k]!) * u + (d[k]! - a[k]!) * v); open.push(atlas.data[(on(1) * atlas.width + on(0)) * 2]!); }
    }
    expect(open.length).toBeGreaterThan(200);
    expect(open.filter((v) => v > 200).length / open.length).toBeGreaterThan(0.85);
    expect(open.filter((v) => v < 20).length).toBe(0);
  });
});

describe('what a designer may ask for on a slope', () => {
  const uphillWith = (surface: string) => planHouse({ ...uphill, site: uphill.site!.map((o) => (o.type === 'driveway' ? { ...o, surface, color: undefined } : o)) } as HouseSpec, { texelsPerMetre: 1 });
  it.each(['strips', 'setts', 'asphalt', 'gravel', 'concrete'])('a drive of %s', (surface) => {
    const plan = uphillWith(surface);
    expect(plan.problems).toEqual([]);
    expect(plan.batches.reduce((sum, b) => sum + flaws(b), 0)).toBe(0);
  });
  it('a rockery, whose stones lie in its bed', () => {
    const bed = { type: 'bed', poly: [[8, -6], [12, -6], [12, 0], [8, 0]], plants: 'mediterranean' }, stones = (item: object): number => { const solid = new Solid(planHouse({ ...uphill, site: [item] } as unknown as HouseSpec, { texelsPerMetre: 1 })); let n = 0; for (let i = 0; i < solid.zone.length; i++) if (solid.finish(i) === 'rock') n++; return n; };
    expect(stones({ ...bed, rocks: true })).toBeGreaterThan(stones(bed) + 200);
  });
  it('no drive that a car cannot climb', () => {
    const steep = { ...uphill, lot: { ...uphill.lot, land: { ...uphill.lot.land!, pads: [], street: { y: -7 } } } } as HouseSpec;
    expect(planHouse(steep, { texelsPerMetre: 1 }).problems.join('\n')).toMatch(/drive climbs 1 in/);
  });
});
