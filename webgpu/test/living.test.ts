import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BufferAttribute, BufferGeometry, Mesh, Vector3 } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { mayRest } from '../src/app/idle';
import { availableEffects, resolveFeatures, withoutEffects } from '../src/core/features';
import { flicker } from '../src/scene/HomeGenerator';
import { Journey } from '../src/scene/journey';
import { DRIFTING, outOf, QUADS, sourcesOf } from '../src/scene/living/Drift';
import { swings, weathersides } from '../src/scene/living/Life';
import { handAt, leanAt, Movers } from '../src/scene/living/Movers';
import { shelterOver, shelterSteps } from '../src/scene/living/shelter';
import { cooking, gustAt, heating } from '../src/scene/living/weather';
import type { HomePlan } from '../src/scene/plan';
import { planPlace } from '../src/scene/planPlace';
import { LIGHTING_PRESETS } from '../src/scene/SkyAndLightingSystem';

const folder = join(import.meta.dirname, '../public/homes');
const planned = (id: string): HomePlan => { const made = planPlace({ kind: 'house', source: JSON.parse(readFileSync(join(folder, `${id}.json`), 'utf8')), options: {} }); if (!made.ok) throw new Error(made.message); return made.plan; };
const homes = ['aurora', 'seraphine', 'mediterranean'].map(planned);
/** How often a second something turns from more to less. */
const beats = (of: (t: number) => number, seconds = 60): number => { let count = 0; for (let t = 0.01; t < seconds; t += 0.01) if (of(t) > of(t - 0.01) && of(t) >= of(t + 0.01)) count++; return count / seconds; };

describe('what a home says about its life', () => {
  it('is kept for every home that has a cup, a clock or a curtain', () => {
    expect(readdirSync(folder).length).toBeGreaterThan(homes.length);
    for (const { id, living } of homes) { expect(living!.marks.length, id).toBeGreaterThan(0); expect(living!.moves.length, id).toBeGreaterThan(0); }
    expect(homes.every(({ living }) => living!.sways.length > 0)).toBe(true);
    // A fountain with three rims.
    expect(homes[2]!.living!.marks.filter((m) => m.kind === 'spray')).toHaveLength(3);
  });

  it('follows what turns into the packed batches: no triangle has a corner that moves and one that stays', () => {
    for (const { id, living, batches } of homes) for (const { kind, corners, pivot } of living!.moves) for (const { batch, from, to } of corners) {
      const { indices, positions } = batches[batch]!;
      let own = 0;
      for (let t = 0; t < indices.length; t += 3) { const inside = [0, 1, 2].filter((k) => indices[t + k]! >= from && indices[t + k]! < to).length; expect(inside % 3, `${id} ${kind}`).toBe(0); own += inside / 3; }
      // What was taken away again while the home was furnished has no triangles left.
      if (own === 0) continue;
      for (let i = from; i < to; i++) expect(Math.hypot(positions[i * 3]! - pivot[0], positions[i * 3 + 1]! - pivot[1], positions[i * 3 + 2]! - pivot[2]), `${id} ${kind}`).toBeLessThan(1.2);
    }
  });

  it('hangs cloth from its head, which stays where it is', () => {
    const home = homes[1]!, { batch, from, to } = home.living!.sways[0]!.corners[0]!, { positions } = home.batches[batch]!, swing = swings(home, batch, positions.length / 3, positions)!, at = [...Array(to - from).keys()].map((i) => ({ y: positions[(from + i) * 3 + 1]!, far: swing.getX(from + i) })).sort((p, q) => p.y - q.y);
    expect(at.at(-1)!.far).toBeCloseTo(0, 5);
    expect(at[0]!.far).toBeGreaterThan(0.003);
    expect(at[0]!.far).toBeLessThanOrEqual(0.02);
  });

  it('finds the same sources every time, and knows how to draw each', () => {
    for (const home of homes) { const sources = sourcesOf(home); expect(sourcesOf(home)).toEqual(sources); for (const { kind, at } of sources) { expect(DRIFTING).toContain(kind); expect(at.every(Number.isFinite)).toBe(true); } }
    expect(QUADS[1]).toBeLessThan(QUADS[2]);
  });
});

describe('parts that turn', () => {
  it('show the time of the scene', () => {
    expect(handAt('hour', 15, 0)).toBeCloseTo(0.25); expect(handAt('minute', 10.7, 0)).toBeCloseTo(0.7); expect(handAt('second', 0, 75.9)).toBeCloseTo(0.25);
  });

  it('are left as they were planned when the home goes', () => {
    const positions = new Float32Array([0, 0, 0, 0, 1, 0, 1, 0, 0]), normals = new Int8Array([0, 0, 127, 5, 0, 0, 127, 5, 0, 0, 127, 5]), geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(positions, 3)).setAttribute('normal', new BufferAttribute(normals, 4, true));
    const movers = new Movers([{ kind: 'hour', pivot: [0, 0, 0], axis: [0, 0, -1], rest: 0, zone: 'a', when: 0, corners: [{ batch: 0, from: 1, to: 2 }] }], [new Mesh(geometry)]), moment = { t: 0, viewer: new Vector3(0, 0, 2), pace: new Vector3(), calm: false };
    movers.update({ ...moment, hour: 3 });
    expect([...positions.slice(3, 6)].map((v) => Math.round(v * 1000) / 1000 + 0)).toEqual([1, 0, 0]);
    expect([...positions.slice(6)]).toEqual([1, 0, 0]);
    expect(normals[7]).toBe(5);
    movers.dispose();
    expect([...positions.slice(3, 6)].map((v) => Math.round(v * 1000) / 1000 + 0)).toEqual([0, 1, 0]);
  });

  it('puts a candle out by day, however far away one looks from, and lights it again at dusk', () => {
    const positions = new Float32Array([0, 1, 0, 0.1, 1, 0, 0, 1.2, 0]), normals = new Int8Array(12), geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(positions, 3)).setAttribute('normal', new BufferAttribute(normals, 4, true));
    const movers = new Movers([{ kind: 'flame', pivot: [0, 1, 0], axis: [0, 1, 0], rest: 0, zone: 'a', when: 0, corners: [{ batch: 0, from: 0, to: 3 }] }], [new Mesh(geometry)]), moment = { t: 0, hour: 12, viewer: new Vector3(0, 0, 40), pace: new Vector3(), calm: true };
    movers.update({ ...moment, burning: 0 });
    expect([...positions]).toEqual([0, 1, 0, 0, 1, 0, 0, 1, 0]);
    movers.update({ ...moment, burning: 1 });
    expect(positions[7]).toBeCloseTo(1.2); expect(positions[3]).toBeCloseTo(0.1);
  });

  it('leans a flame away from whoever walks past, and never lays it flat', () => {
    const still = new Vector3(), at = [0, 1, 0] as const, mean = (pace: Vector3, viewer: Vector3): number => { let sum = 0; for (let t = 0; t < 60; t += 0.1) sum += leanAt(at, { t, viewer, pace })[0]; return sum / 600; };
    expect(Math.abs(mean(still, new Vector3(1, 1.6, 0)))).toBeLessThan(0.02);
    expect(mean(new Vector3(1.4, 0, 0), new Vector3(1, 1.6, 0))).toBeGreaterThan(0.2);
    expect(Math.abs(mean(new Vector3(1.4, 0, 0), new Vector3(9, 1.6, 0)))).toBeLessThan(0.02);
    expect(leanAt(at, { t: 0, viewer: new Vector3(0, 1.6, 0), pace: new Vector3(40, 0, 0) })[0]).toBeLessThanOrEqual(0.7);
  });
});

describe('the weather', () => {
  it('blows in gusts that travel', () => {
    for (let t = 0; t < 60; t += 0.37) expect(Math.abs(gustAt(3, 5, t) - 0.5)).toBeLessThanOrEqual(0.42);
    expect(gustAt(0.9 / 0.21, 0, 1)).toBeCloseTo(gustAt(0, 0, 0));
  });

  it('has rain in one preset alone, and lets it come and go on the way there', () => {
    expect(Object.entries(LIGHTING_PRESETS).filter(([, { weather }]) => weather.rain).map(([name]) => name)).toEqual(['rainy-afternoon']);
    const way = new Journey(LIGHTING_PRESETS['bright-midday'].weather, LIGHTING_PRESETS['rainy-afternoon'].weather), rain: number[] = [];
    while (!way.done) rain.push(way.advance(0.1).rain ?? 0);
    expect(rain[0]).toBeLessThan(0.2);
    expect(rain).toEqual([...rain].sort((a, b) => a - b));
    expect(rain.at(-1)).toBe(LIGHTING_PRESETS['rainy-afternoon'].weather.rain);
  });

  it('is stopped by a roof and by the ground beside it', () => {
    const roof = { kind: 'surface', small: false, positions: new Float32Array([-2, 3, -2, 2, 3, -2, 2, 3, 2, -2, 3, 2]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) };
    const { heights, corner } = shelterOver({ batches: [roof, { ...roof, small: true, positions: roof.positions.map((v) => v * 3) }], bounds: { min: [-4, 0, -4], max: [4, 3, 4] } } as unknown as HomePlan, () => 0.5, 32, 0.25), at = (x: number, z: number): number => heights[Math.floor((z - corner[1]) / 0.25) * 32 + Math.floor((x - corner[0]) / 0.25)]!;
    expect(at(0, 0)).toBeCloseTo(3); expect(at(1.8, -1.8)).toBeCloseTo(3); expect(at(3, 0)).toBe(0.5);
  });

  it('finds what stops the rain in small steps, with the same result', () => {
    const home = homes[1]!, steps = shelterSteps(home, () => 0, 64, 1); let count = 0, step = steps.next();
    while (!step.done) { count++; step = steps.next(); }
    expect(count).toBeGreaterThan(64);
    expect(step.value).toEqual(shelterOver(home, () => 0, 64, 1));
  });

  it('comes to the outer side of windows, to both sides of a railing and to no glass in a room', () => {
    const pane = (x: number, turned = false): number[] => (turned ? [x, 1, 1, x, 1, 2, x, 2, 1] : [x, 1, 1, x, 2, 1, x, 1, 2]), glass = (positions: number[]) => [...weathersides({ glazing: [], rooms: [{ indoor: true, box: { min: [0, 0, 0], max: [4, 3, 4] } }] } as unknown as HomePlan, { positions: new Float32Array(positions), indices: new Uint32Array([0, 1, 2]) }).array];
    expect(glass(pane(4.1))).toEqual([1, 1, 1]); expect(glass(pane(4.1, true))).toEqual([-1, -1, -1]);
    expect(glass(pane(8))).toEqual([2, 2, 2]); expect(glass(pane(2))).toEqual([0, 0, 0]);
  });

  it('keeps moths out of the rooms', () => {
    const room = { min: [0, 0, 0], max: [4, 3, 4] } as const;
    expect(outOf([room], [4.1, 2, 2])).toEqual([4.75, 2, 2]); expect(outOf([room], [2, 2, -0.05])).toEqual([2, 2, -0.75]); expect(outOf([room], [6, 2, 2])).toEqual([6, 2, 2]);
  });

  it('cooks at mealtimes and heats in the evening', () => {
    expect(cooking(18.2)).toBeGreaterThan(cooking(15.5)); expect(cooking(3)).toBeGreaterThan(0.3); expect(heating(19, 0)).toBeGreaterThan(0.9); expect(heating(13, 0)).toBe(0); expect(heating(13, 1)).toBeGreaterThan(0.5);
    expect(heating(13, 0, true)).toBeGreaterThan(0.5); expect(heating(19, 0, true)).toBe(heating(19, 0));
  });

  it('lets no fire flicker faster than three times a second', () => { expect(beats(flicker)).toBeLessThan(3); });
});

describe('what it may cost', () => {
  it('is nothing on the lowest quality and in a headset, and can be switched off', () => {
    const plain = { presenting: false, mobile: false };
    expect([0, 1, 2].map((tier) => resolveFeatures(tier as 0 | 1 | 2, plain).living)).toEqual([0, 1, 2]);
    expect(resolveFeatures(2, { presenting: true, mobile: false }).living).toBe(0);
    expect(resolveFeatures(2, { presenting: false, mobile: true }).living).toBe(1);
    expect(availableEffects(resolveFeatures(0, plain))).not.toContain('living');
    expect(withoutEffects(resolveFeatures(2, plain), new Set(['living'])).living).toBe(0);
  });

  it('is nothing on a phone that nobody has touched for a while', () => {
    const phone = { mobile: true, headset: false };
    expect(mayRest(phone, 10)).toBe(false); expect(mayRest(phone, 60)).toBe(true); expect(mayRest({ mobile: false, headset: false }, 600)).toBe(false); expect(mayRest({ mobile: true, headset: true }, 600)).toBe(false);
  });
});
