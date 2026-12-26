import { describe, expect, it } from 'vitest';
import { Shade, shadeIn, type Daylight } from '../src/app/ShadeMeter';
import { madeUp, MOST_MADE_UP, OPEN_SHADE } from '../src/core/shade';
import { Site, type NavigablePlan } from '../src/navigation/Site';
import type { Aabb } from '../src/scene/geometry/MeshBuilder';
import type { Plant } from '../src/scene/plan';

/** Level ground with nothing on it but what a test puts there. */
const place = (colliders: Aabb[], plants: Plant[] = []): Site => new Site({
  id: 'place', rooms: [], openings: [], waters: [], walkable: [], colliders, plants, bounds: { min: [-20, 0, -20], max: [20, 8, 20] }, viewpoint: { eye: [0, 1.6, 8], target: [0, 1, 0] },
} as unknown as NavigablePlan, () => 0);
/** A roof on nothing, 3 m up, which the sun in the south reaches under by less than a metre; `back` closes its north side. */
const porch = (deep: number, back = false): Aabb[] => [{ min: [-6, 3, -deep], max: [6, 3.2, 0] }, ...(back ? [{ min: [-6, 0, -deep - 0.2], max: [6, 3.2, -deep] } as Aabb] : [])];
const noon: Daylight = { sun: [0, 0.96, 0.28], beam: 78_000, sky: 14_000 }, lens = { tan: 0.45, aspect: 1.6 }, oak: Plant = { species: 'oak', x: 0, z: 0, height: 9, turn: 0, tone: 1 };
/** Looks north and down at the place before the camera. */
const facing = (z: number, x = 0) => ({ x, y: 1.6, z, yaw: 0, pitch: -0.45 });

describe('deep shade', () => {
  it('is made up for the more, the deeper it is, and never beyond the lighter shade beside it', () => {
    const shares = Array.from({ length: 80 }, (_, i) => 1.3 * 0.93 ** i), shown = shares.map((s) => s * madeUp(s));
    shown.slice(1).forEach((s, i) => { expect(s).toBeLessThan(shown[i]!); expect(madeUp(shares[i + 1]!)).toBeGreaterThanOrEqual(madeUp(shares[i]!)); });
  });
  it('leaves open shade and all that is lighter as it is, and total darkness dark', () => {
    for (const share of [1, 1.0001, 3, 1000]) expect(madeUp(share)).toBe(1);
    expect(madeUp(0)).toBe(MOST_MADE_UP);
    expect(madeUp(0.999)).toBeCloseTo(1, 2);
    expect(madeUp(0.1, 0)).toBe(1);
  });
  it('shows a table under a deep porch not two stops below open shade', () => {
    // A thirtieth of the light on the lawn.
    const share = 1 / 30 / OPEN_SHADE;
    expect(Math.log2(share * madeUp(share))).toBeGreaterThan(-1.5);
    expect(Math.log2(share)).toBeLessThan(-2.4);
  });
});

describe('the light that arrives at a place', () => {
  it('is all of the sky on open ground, and less the deeper it lies under a roof', () => {
    expect(new Shade(place([])).open([0, 0.05, 0])).toBeCloseTo(1, 9);
    const [edge, middle] = [-0.5, -4].map((z) => new Shade(place(porch(8))).open([0, 0.05, z])) as [number, number];
    expect(edge).toBeLessThan(0.8);
    expect(middle).toBeLessThan(edge);
    expect(new Shade(place(porch(3, true))).open([0, 0.05, -1.5])).toBeLessThan(new Shade(place(porch(3))).open([0, 0.05, -1.5]) + 1e-9);
  });
  it('is thinned by a crown as by its leaves, and not by a flower or a trunk', () => {
    const under = new Shade(place([], [oak])), up: [number, number, number] = [0, 1, 0];
    expect(under.arrives([0, 0.05, 0], up)).toBeGreaterThan(0.02);
    expect(under.arrives([0, 0.05, 0], up)).toBeLessThan(0.3);
    expect(under.arrives([12, 0.05, 0], up)).toBe(1);
    // From within the crown there is less of it to pass, and from above it nothing.
    expect(under.arrives([0, 5.6, 0], up)).toBeGreaterThan(under.arrives([0, 0.05, 0], up));
    expect(under.arrives([0, 9.5, 0], up)).toBe(1);
    expect(new Shade(place([], [{ ...oak, species: 'lavender', height: 0.5 }])).arrives([0, 0.05, 0], up)).toBe(1);
  });
});

describe('a camera in the open', () => {
  it('is not opened up in the sun, wherever it looks', () => {
    for (const yaw of [0, 1, 2, 3, 4, 5, 6]) expect(shadeIn(place([]), { ...facing(3), yaw }, lens, noon)).toBeCloseTo(0, 9);
  });
  it('is under a tree as well as under a roof', () => {
    const tree = shadeIn(place([], [oak]), facing(1), lens, noon), roof = shadeIn(place(porch(9)), facing(-2), lens, noon);
    expect(tree).toBeGreaterThan(0.7);
    expect(roof).toBeGreaterThan(0.7);
    for (const stops of [tree, roof]) expect(stops).toBeLessThanOrEqual(1.8);
  });
  it('goes by what is in the middle of its picture', () => {
    // The same shade of a wall, before the camera and at the edge of what it sees.
    const wall: Aabb = { min: [-1.2, 2.4, -3.5], max: [1.2, 2.5, 1] }, ahead = shadeIn(place([wall]), facing(2.5), lens, noon), aside = shadeIn(place([wall]), facing(2.5, 2.4), lens, noon);
    expect(ahead).toBeGreaterThan(aside * 1.5);
  });
});
