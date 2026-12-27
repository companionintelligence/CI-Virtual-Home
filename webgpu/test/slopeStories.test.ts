import { describe, expect, it } from 'vitest';
import { storyPlaces } from '../src/player/places';
import { fitToMetric } from '../src/scene/house/metric';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { landHeight } from '../src/scene/landscape/land';
import { createGround } from '../src/scene/terrain';
import { hall } from './fixtures/parts/hall';
import { walkout } from './fixtures/slopes/walkout';

/** Where the stories of a home on a slope are told: its ground lies up to four metres under the street. */
describe('stories on a slope', () => {
  const bed = [9.6, 2], low = [-1, -13], plan = planHouse({ ...walkout, stage: [
    { id: 'bed', at: `bed@${bed.join()},0`, set: [{ thing: 'laundry-basket' }] },
    { id: 'lawn', at: `lawn@${low.join()},0`, set: [{ thing: 'laundry-basket' }] },
  ] }), ground = createGround(plan.ground), places = storyPlaces(fitToMetric(walkout), plan), of = (type: string) => places.filter((p) => p.type === type), middle = ({ min, max }: { min: readonly number[]; max: readonly number[] }): [number, number] => [(min[0]! + max[0]!) / 2, (min[2]! + max[2]!) / 2];
  it.each(['bed', 'lawn'])('sets things down on the ground at the %s', (stop) => {
    const [basket] = plan.staged![stop]!;
    expect(basket, plan.problems.join('; ')).toBeDefined();
    const [x, z] = middle(basket!.box);
    expect(Math.abs(basket!.box.min[1] - ground(x, z)), `${basket!.box.min[1]} over ${ground(x, z)}`).toBeLessThan(0.12);
  });
  it('looks at beds, benches, plants and the street where they lie', () => {
    const land = plan.ground.kind === 'lot' ? landHeight(plan.ground) : null;
    for (const type of ['bed', 'street', 'garden-bench']) for (const { box } of of(type)) expect(Math.abs(box.min[1] - land!(...middle(box))), type).toBeLessThan(0.12);
    expect(of('bed').length * of('street').length * of('garden-bench').length).toBeGreaterThan(0);
    const plants = places.filter((p) => p.type.startsWith('*'));
    expect(plants.length).toBeGreaterThan(0);
    // A group on a bank reaches from its lowest to its highest plant.
    for (const { type, box } of plants) { const [x, z] = middle(box); expect(box.min[1] - land!(x, z), type).toBeLessThan(0.2); expect(land!(x, z) - box.min[1], type).toBeLessThan(1); }
  });
});

describe('buttresses on a slope', () => {
  it('go down to the ground before their wall', () => {
    const { w, d } = hall.lot, sloping: HouseSpec = { ...structuredClone(hall), lot: { ...hall.lot, land: { heights: [[-w / 2, d / 2, 0], [w / 2, d / 2, 0], [-w / 2, -d / 2, -2.4], [w / 2, -d / 2, -2.4]], uneven: 0 } } };
    const plan = planHouse(sloping), ground = createGround(plan.ground), piers = plan.colliders.filter((c) => c.min[0] > 4.3 && c.min[0] < 4.5 && c.max[0] > 5);
    expect(piers.length).toBeGreaterThan(3);
    for (const { min, max } of piers) for (const z of [min[2], max[2]]) expect(min[1], `at ${z.toFixed(2)}`).toBeLessThan(ground(max[0], z) + 0.05);
  });
});
