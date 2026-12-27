import { describe, expect, it } from 'vitest';
import { HELD, landHeight, naturalGround, STREET_LEVEL, streetHeight, type LandSpec } from '../src/scene/landscape/land';
import { lotHeight } from '../src/scene/landscape/lotGround';

/** A lot 30 metres wide and 40 deep that falls 6 metres from the street in the south to the garden's end. */
const slope: LandSpec = { heights: [[-15, 20, 0], [15, 20, 0.4], [-15, -20, -6], [15, -20, -5.6], [0, 0, -3]], uneven: 0 };
const lying = { w: 30, d: 40, street: 'S', grade: -0.15, land: slope } as const;

describe('land', () => {
  it('is level without a word about it', () => {
    const y = landHeight({ ...lying, land: undefined }), of = { seed: 7, w: 30, d: 40, street: 'S' as const, grade: -0.15, context: 'suburb' as const, cuts: [] }, before = lotHeight(of);
    for (const [x, z] of [[0, 0], [14, -19], [3, 25]] as const) { expect(y(x, z)).toBe(-0.15); expect(before(x, z)).toBeCloseTo(-0.15, 9); }
  });
  it('comes close to the heights it is given and runs on with their fall', () => {
    const y = naturalGround(lying);
    for (const [x, z, h] of slope.heights) expect(y(x, z)).toBeCloseTo(h, 1);
    expect(y(0, -10)).toBeLessThan(y(0, 0));
    expect(y(0, -30)).toBeLessThan(-6);
    // It levels off before it has gone far.
    expect(y(0, -400)).toBeGreaterThan(-24);
    expect(y(0, -400) - y(0, -500)).toBeCloseTo(0, 1);
  });
  it('never jumps', () => {
    const y = landHeight({ ...lying, land: { ...slope, mounds: [{ at: [6, -8], r: 5, h: 1.2 }], pads: [{ rect: { x: -6, z: -4, w: 12, d: 10 }, y: -1.5 }] } });
    for (let x = -60; x < 60; x += 0.25) for (const z of [-30, -12.3, 0, 9.7, 19, 30]) expect(Math.abs(y(x + 0.25, z) - y(x, z)), `at ${x}, ${z}`).toBeLessThan(0.65);
  });
  it('makes pads level, easing out or held by a wall', () => {
    const rect = { x: -6, z: -4, w: 12, d: 10 }, soft = landHeight({ ...lying, land: { ...slope, pads: [{ rect, y: -1.5, soft: 2 }] } }), held = landHeight({ ...lying, land: { ...slope, pads: [{ rect, y: -1.5, wall: {} }] } }), natural = naturalGround(lying);
    for (const y of [soft, held]) for (const [x, z] of [[-5.9, -3.9], [0, 0], [5.9, 5.9]] as const) expect(y(x, z)).toBeCloseTo(-1.5, 6);
    // Ground is worked out every half metre and led through in curves: what is left of that is less than a grain of sand.
    expect(held(0, -4 - HELD - 0.01)).toBeCloseTo(natural(0, -4 - HELD - 0.01), 3);
    expect(soft(0, -5)).toBeGreaterThan(natural(0, -5));
    expect(soft(0, -5)).toBeLessThan(-1.5);
  });
  it('stays within millimetres of the ground it stands for', () => {
    const land = { ...slope, uneven: 0.3, mounds: [{ at: [6, -8] as [number, number], r: 4, h: 0.8 }] }, exact = naturalGround({ ...lying, land, street: null }), y = landHeight({ ...lying, land, street: null });
    for (let x = -30; x < 30; x += 0.37) for (let z = -30; z < 30; z += 0.41) expect(Math.abs(y(x, z) - exact(x, z)), `at ${x}, ${z}`).toBeLessThan(0.005);
  });
  it('keeps the street level across and lets it climb', () => {
    const land = { ...slope, street: { y: 0.2, climb: 0.05 } }, y = landHeight({ ...lying, land }), road = streetHeight({ ...lying, land });
    expect(road(0)).toBeCloseTo(0.2, 9);
    expect(road(40)).toBeCloseTo(2.2, 9);
    for (const x of [-60, 0, 25]) for (const z of [20.01, 24, 20 + STREET_LEVEL - 0.01]) expect(y(x, z)).toBeCloseTo(road(x), 3);
  });
});
