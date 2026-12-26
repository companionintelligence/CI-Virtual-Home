import { describe, expect, it } from 'vitest';
import { lakecabin } from '../src/scene/homes/lakecabin';
import { planHouse, type HousePlan } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { flaws } from './support/flaws';

const spec = ((lakecabin as { spec?: HouseSpec }).spec ?? lakecabin) as HouseSpec, plan = planHouse(spec);
/** Lowest corner of everything within a rectangle of the lot. */
const lowest = (p: HousePlan, [w, n, e, s]: readonly [number, number, number, number]): number => {
  let low = Infinity;
  for (const { positions: q } of p.batches) for (let i = 0; i < q.length; i += 3) if (q[i]! > w && q[i]! < e && q[i + 2]! > n && q[i + 2]! < s) low = Math.min(low, q[i + 1]!);
  return low;
};

describe('a station in a lake', () => {
  it('has a floor over the water and piles down into the bed', () => {
    expect(lowest(plan, [-3.9, 9, 3.9, 12])).toBeLessThan(-2.6);
  });
  it('leaves the bed of the lake as it is under it', () => { expect((spec.lot.land?.pads ?? []).filter(({ rect: r }) => r && r.x < 0 && r.x + r.w > 0 && r.z < 10 && r.z + r.d > 10)).toEqual([]); });
  it('carries its walks on piles as well', () => { expect(lowest(plan, [4.4, 13, 6.8, 17])).toBeLessThan(-2.4); });
  it('is walked from the bank to the jetty without a step', () => {
    const at = (x: number, z: number): number => Math.max(...plan.walkable.filter(({ rect: r }) => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d).map((w) => w.y));
    for (const [x, z] of [[4.8, -6], [4.8, 3.1], [0, 3.1], [-4.6, 3.1], [-6, 1.6], [5.6, 16], [5.6, 22]] as const) expect(Math.abs(at(x, z))).toBeLessThan(0.03);
  });
  it('says that its lot is open, and gets no fence', () => {
    const closed = planHouse({ ...spec, lot: { ...spec.lot, open: false } } as HouseSpec), size = (p: HousePlan): number => p.batches.reduce((n, b) => n + b.positions.length, 0);
    expect(size(plan)).not.toBe(size(closed));
  });
  it('ends in a window that comes to a point', () => {
    expect(plan.bounds.max[2]).toBeGreaterThan(17.6 + 1.4);
  });
  it('is drawn without broken triangles', () => { expect(plan.batches.reduce((n, b) => n + flaws(b), 0)).toBe(0); });
});
