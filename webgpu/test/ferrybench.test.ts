import { describe, expect, it } from 'vitest';
import { seatsOf } from '../src/people/places';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { gates } from './fixtures/parts/gates';

describe('a bench off a ferry', () => {
  it('has room for as many as it is long, whichever way it stands', () => {
    for (const [bench, many] of [[{}, 5], [{ rot: 90 }, 5], [{ w: 1.6, jackets: false }, 2]] as const) {
      const spec: HouseSpec = structuredClone(gates); spec.levels[0]!.rooms![0]!.items = [{ type: 'ferry-bench', at: [0, -1], ...bench }] as never;
      const plan = planHouse(spec), item = plan.items.find((i) => i.type === 'ferry-bench')!, found = seatsOf(item, plan.rooms.findIndex((r) => r.id === item.zone), plan.batches);
      expect(plan.problems).toEqual([]); expect(found).toHaveLength(many);
      for (const { y } of found) { expect(y).toBeGreaterThan(0.4); expect(y).toBeLessThan(0.48); }
    }
  });
});
