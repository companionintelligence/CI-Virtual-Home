import { describe, expect, it } from 'vitest';
import { onestory } from '../src/scene/homes/onestory';
import { flowerycottage } from '../src/scene/homes/flowerycottage';
import { buildHouse, planHouse } from '../src/scene/house/planHouse';
import { floodOf } from '../src/scene/house/site/flood';
import type { HouseSpec } from '../src/scene/house/types';
import { openWaterView } from '../src/scene/landscape/around';
import type { LotPlan } from '../src/scene/plan';
import { riverbank } from './fixtures/parts/riverbank';

const LOT = { x: -10, z: -10, w: 20, d: 20 }, SHORE = [[[-30, 10.8], [30, 10.8]]] as const;
describe('water beside a lot', () => {
  it('comes up over land that falls into it, as far as that lies lower', () => {
    const lake = floodOf(-1, (_x, z) => -z * 0.2, LOT, SHORE);
    expect(lake.at(0, 8)).toBe(true); expect(lake.at(0, 4)).toBe(false); expect(lake.at(-14, 9)).toBe(true);
    // Asked with some height to spare, it says where the shore still is.
    expect(lake.at(0, 4.5, 0.18)).toBe(true); expect(lake.at(0, 0, 0.18)).toBe(false);
  });
  it('leaves a garden behind a bank dry, however low that lies', () => {
    const bank = (_x: number, z: number): number => (z > 4 && z < 9 ? 1.4 : z >= 9 ? -0.5 : -0.6), river = floodOf(0.5, bank, LOT, SHORE);
    expect(river.at(0, 9.8)).toBe(true); expect(river.at(0, 6)).toBe(false); expect(river.at(0, 0)).toBe(false); expect(river.at(0, 0, 0.5)).toBe(false);
    // Through a gap in the bank it gets there after all.
    expect(floodOf(0.5, (x, z) => (Math.abs(x) < 1.5 ? -0.6 : bank(x, z)), LOT, SHORE).at(-6, 0)).toBe(true);
  });
  it('carries the places of stories that lie on it, and no others', () => {
    const named = (design: unknown, points: readonly (readonly [number, number])[]): number[] => {
      const { spec } = design as { spec: HouseSpec }, id = (k: number): string => `place-${k}`, house = buildHouse({ ...spec, places: points.map((at, k) => ({ id: id(k), level: spec.levels[0]!.id, room: 'Garden', at, y: 1, turn: 0 })) } as HouseSpec, 0.1);
      return points.map((_, k) => house.anchors.find((o) => o.id === id(k))!.at[1]);
    };
    // The garden behind the river bank lies lower than the river, and dry.
    const behind = named(onestory, [[0, -1]])[0]!; expect(behind).toBeGreaterThan(0.6); expect(behind).toBeLessThan(1.1);
    const afloat = named(flowerycottage, [[-2.4, -14.8]])[0]!; expect(afloat).toBeCloseTo(((flowerycottage as unknown as { spec: { lot: { water: { y: number } } } }).spec.lot.water.y) + 1, 3);
  }, 120_000);
  it('is nowhere on a lot that lies over it', () => { expect(floodOf(-3, () => 0, LOT, SHORE).at(0, 9.9)).toBe(false); });
  it('takes what it mirrors from a place where no sail fills the view', () => {
    const far = (home: HouseSpec): number => { const ground = planHouse(home, { quality: 0.1 }).ground, { capture } = openWaterView(ground)!; expect(ground.kind).toBe('lot'); return Math.min(...(ground as LotPlan).afloat!.map(({ at }) => Math.hypot(capture[0] - at[0], capture[2] - at[1]))); };
    expect(far(riverbank)).toBeGreaterThan(15); expect(far((onestory as unknown as { spec: HouseSpec }).spec)).toBeGreaterThan(15);
  }, 120_000);
});
