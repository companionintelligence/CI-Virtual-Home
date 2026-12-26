import { describe, expect, it } from 'vitest';
import { WalkSpace } from '../src/navigation/WalkSpace';
import { planHouse } from '../src/scene/house/planHouse';
import type { BalconyFeature, HouseSpec } from '../src/scene/house/types';
import { gates } from './fixtures/parts/gates';
import { Solid } from './support/inspect';

const shut = (): HouseSpec => { const s = structuredClone(gates); delete (s.features![0] as { gates?: BalconyFeature['gates'] }).gates; return s; };
describe('ways out of a terrace', () => {
  const open = planHouse(gates), closed = planHouse(shut());
  it('open its rail and the parapet of the roof under it, and only there', () => {
    expect(open.problems).toEqual([]);
    /** What stands in the way of somebody's knees who walks east off the roof. */
    const inTheWay = (solid: Solid, z: number): boolean => solid.cast([2.6, 3.15, z], [1, 0, 0], 0.7).length > 0, [a, c] = [new Solid(open), new Solid(closed)];
    expect(inTheWay(a, 2.6)).toBe(false); expect(inTheWay(a, 1.4)).toBe(true); expect(inTheWay(a, 3.7)).toBe(true); expect(inTheWay(c, 2.6)).toBe(true);
  });
  it('let people walk from the terrace to what lies beside it', () => {
    /** How far east somebody comes who wants to go over to the deck. */
    const reached = (plan: typeof open): number => new WalkSpace(plan).path([0, 2.86, 2], [5, 2.86, 2.6])!.at(-1)![0];
    expect(reached(open)).toBeCloseTo(5, 1); expect(reached(closed)).toBeLessThan(3.1);
  });
});
describe('the roof a terrace lies on', () => {
  const lit = structuredClone(gates); Object.assign(lit.roofs![1]!, { skylights: [{ at: [-1.5, 2.2], w: 0.9, d: 0.9 }] });
  it('keeps its light open, and people walk around the glass', () => {
    const plan = planHouse(lit), solid = new Solid(plan), above = (x: number): string => { const hit = solid.cast([x, 4.2, 2.2], [0, -1, 0])[0]!; return solid.kind(hit.triangle); };
    expect(plan.problems).toEqual([]); expect(above(-1.5)).toBe('glass'); expect(above(0)).not.toBe('glass');
    const way = new WalkSpace(plan).path([-2.7, 2.86, 2.2], [-0.3, 2.86, 2.2])!; expect(way.at(-1)![0]).toBeCloseTo(-0.3, 1); expect(way.some(([, , z]) => Math.abs(z - 2.2) > 0.5)).toBe(true);
  });
  it('carries nothing where the design wants it bare', () => {
    const bare = structuredClone(gates); Object.assign(bare.roofs![0]!, { bare: true });
    /** How many of some lines close over the upper roof meet something. */
    const things = (spec: HouseSpec): number => { const solid = new Solid(planHouse(spec)); return Array.from({ length: 80 }, (_, i) => solid.cast([-2.9, 5.55, -3.9 + i * 0.0475], [1, 0, 0], 5.8).length).filter((n) => n > 0).length; };
    expect(things(gates)).toBeGreaterThan(0); expect(things(bare)).toBe(0);
  });
});
describe('a door with a round light', () => {
  const seen = (at: [number, number]): string => { const solid = new Solid(planHouse(gates)), hit = solid.cast([at[0], at[1], 5], [0, 0, -1])[0]!; return solid.kind(hit.triangle) === 'glass' ? 'glass' : solid.finish(hit.triangle); };
  it('has glass in a brass ring, and is plain and solid around it', () => {
    expect(seen([0.02, 1.53])).toBe('glass'); expect(seen([0.165, 1.52])).toBe('brass'); expect(seen([0.3, 1.52])).toBe('paintedWood'); expect(seen([0.02, 0.8])).toBe('paintedWood');
  });
});
