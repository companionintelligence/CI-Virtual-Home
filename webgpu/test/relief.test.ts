import { expect, it } from 'vitest';
import { lotHeight, STREET_LEVEL, STREET_REACH } from '../src/scene/landscape/lotGround';
import type { LotPlan } from '../src/scene/plan';

const contexts: LotPlan['context'][] = ['city', 'suburb', 'forest', 'rural', 'waterfront', 'desert', 'hillside'];
const lot: LotPlan = { kind: 'lot', context: 'rural', cover: 'meadow', seed: 732, w: 30, d: 38, street: 'S', grade: 2.4, cuts: [] };

it.each(contexts)('keeps %s foundations and streets level with hills at several distances', context => {
  const height = lotHeight({ ...lot, context });
  for (let x = -15; x <= 15; x++) for (let z = -19; z <= 19; z++) expect(height(x, z)).toBe(lot.grade);
  for (let x = -STREET_REACH; x <= STREET_REACH; x += 5) for (const offset of [0, 4, STREET_LEVEL]) expect(height(x, 19 + offset)).toBe(lot.grade);
  const skyline = (d: number) => Array.from({ length: 60 }, (_, i) => height(Math.cos(i) * d, Math.sin(i) * d) - lot.grade);
  const middle = skyline(context === 'city' ? 320 : 160);
  expect(Math.max(...middle) - Math.min(...middle)).toBeGreaterThan(5);
  expect(Math.max(...skyline(800))).toBeGreaterThan(65);
});

it('has finite hills without a street, and distinct ridges on lots of the same size', () => {
  const plan = { ...lot, street: null, context: 'hillside' } as const;
  const section = (seed: number) => Array.from({ length: 100 }, (_, i) => lotHeight({ ...plan, seed })(0, -i * 9));
  expect(section(1).every(Number.isFinite)).toBe(true);
  expect(section(1)).toEqual(section(1));
  expect(section(1)).not.toEqual(section(2));
});

it('retains a lake bed through the entire foothill belt and honors the bank cut', () => {
  const lake = lotHeight({ ...lot, cuts: [{ outline: [[-500, -300], [500, -300], [500, -25], [-500, -25]], bank: -5, y: 0, water: { edge: 'bank', level: 1 } }] });
  for (let x = -490; x <= 490; x += 10) expect(lake(x, -265)).toBe(0);
  expect(lake(0, -25)).toBeCloseTo(lot.grade, 1);
});
