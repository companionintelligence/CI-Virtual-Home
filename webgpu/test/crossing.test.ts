import { describe, expect, it } from 'vitest';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { crossing } from './fixtures/parts/crossing';
import { Solid } from './support/inspect';

type Item = { type: string; from?: [number, number]; to?: [number, number]; at?: [number, number]; path?: [number, number][]; n?: number };
const changed = (type: string, change: (item: Item) => void): HouseSpec => { const s = structuredClone(crossing); change((s.site as unknown as Item[]).find((i) => i.type === type)!); return s; };
const without = (type: string): HouseSpec => { const s = structuredClone(crossing); s.site = (s.site as unknown as Item[]).filter((i) => i.type !== type) as never; return s; };
const plan = planHouse(crossing), solid = new Solid(plan);
/** The highest point of what is drawn over the ground in a part of the garden; 0 where nothing is. */
const highest = (p: typeof plan, [w, n, e, s]: readonly [number, number, number, number]): number => p.batches.reduce((top, { positions: v }) => { for (let i = 0; i < v.length; i += 3) if (v[i]! > w && v[i]! < e && v[i + 2]! > n && v[i + 2]! < s && v[i + 1]! < 3) top = Math.max(top, v[i + 1]!); return top; }, 0);

describe('a bridge in the view', () => {
  it('carries its road high over the water, and stands on two pylons', () => {
    expect(plan.problems).toEqual([]);
    const over = (x: number): number => { const hit = solid.cast([x, 60, -24], [0, -1, 0])[0]!; return 60 - hit.t; };
    // Its road is highest in the middle; the water of the dock lies below the ground.
    expect(over(0)).toBeGreaterThan(over(-50)); expect(over(0)).toBeGreaterThan(9); expect(over(0)).toBeLessThan(15);
    // The two legs of a pylon lean together until they stand a hand's breadth apart.
    const top = solid.cast([-60 + 120 * 0.32, 60, -24.75], [0, -1, 0])[0]!; expect(60 - top.t).toBeGreaterThan(22);
  });
  it('is few triangles, and in nobody\'s way', () => {
    const bare = planHouse(without('high-bridge')), triangles = (p: typeof plan): number => p.batches.reduce((n, b) => n + b.indices.length / 3, 0);
    expect(triangles(plan) - triangles(bare)).toBeLessThan(6000); expect(plan.colliders.length).toBe(bare.colliders.length);
  });
  it('says so when it is too short or crosses no water', () => {
    expect(planHouse(changed('high-bridge', (b) => { b.from = [-10, -24]; b.to = [10, -24]; })).problems.join()).toMatch(/20 m long/);
    expect(planHouse(changed('high-bridge', (b) => { b.from = [-60, 40]; b.to = [60, 40]; })).problems.join()).toMatch(/crosses no water/);
  });
});
describe('what is still going to be built', () => {
  it('has a string on pegs around it, and bars that stand out of the concrete', () => {
    const string = [-14.3, 9.2, -8.7, 12.8] as const, bars = [8, 9.1, 9.2, 9.7] as const;
    expect(highest(plan, string)).toBeGreaterThan(0.12); expect(highest(plan, string)).toBeLessThan(0.75); expect(highest(planHouse(without('string-line')), string)).toBeLessThan(0.1);
    expect(highest(plan, bars)).toBeCloseTo(1.1, 0); expect(highest(planHouse(without('starter-bars')), bars)).toBeLessThan(0.1);
  });
});
