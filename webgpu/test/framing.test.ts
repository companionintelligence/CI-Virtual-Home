import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import stills from '../scripts/stills.json';
import { APART, lensTan, ROOF_APART, VIEWS, type Shot, type View } from '../src/scene/framing';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';
import { coastalHillside } from '../src/scene/homes/coastalHillside';
import { OFFICES } from '../src/scene/office';
import { APART as OPENED_APART, ROOF_APART as OPENED_ROOF_APART } from '../src/scene/OpenHome';
import type { HomePlan } from '../src/scene/plan';
import { planPlace } from '../src/scene/planPlace';
import { LIGHTING_PRESETS, type LightingPreset } from '../src/scene/SkyAndLightingSystem';
import { photographerOf } from './support/photographer';

type Still = Shot & { weather: LightingPreset; hour?: number; t?: number; ev?: number; bright?: number; storey?: number; lights?: boolean };
type Chosen = Record<Exclude<View, 'apart'>, Still> & { apart?: Still };
const chosen = stills as unknown as Record<string, Chosen>, folder = join(import.meta.dirname, '../public/homes');
const homes = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => f.replace('.json', '')), offices = OFFICES.map(({ id }) => id);

function planOf(id: string): HomePlan {
  const file = join(folder, `${id}.json`), options = { texelsPerMetre: 2 };
  const planned = planPlace(id === coastalHillside.id ? { kind: 'coastal', options } : existsSync(file) ? { kind: 'house', source: JSON.parse(readFileSync(file, 'utf8')), options } : { kind: 'office', source: id, options });
  if (!planned.ok) throw new Error(planned.message);
  return planned.plan;
}
const indoors = (plan: HomePlan, eye: Vec3): boolean => plan.rooms.some(({ indoor, box: { min, max } }) => indoor && eye.every((v, i) => v > min[i]! && v < max[i]!));

it('has the pictures of every home and office, and for eight homes one with room for floors that part', () => {
  expect(Object.keys(chosen).sort()).toEqual([...homes, ...offices, coastalHillside.id].sort());
  for (const [id, { apart: _, ...own }] of Object.entries(chosen)) expect(Object.keys(own).sort(), id).toEqual(['above', 'inside', 'tall', 'wide']);
  expect(Object.values(chosen).filter(({ apart }) => apart)).toHaveLength(8);
});

it('takes them by day or in golden light, with a lens for rooms, and a longer one from above', () => {
  for (const [id, own] of Object.entries(chosen)) for (const [view, { weather, hour = LIGHTING_PRESETS[weather].weather.hour, lens, ev = 0 }] of Object.entries(own)) {
    expect(weather, `${id} ${view}`).not.toBe('blue-hour');
    expect(hour, `${id} ${view}`).toBeGreaterThanOrEqual(8); expect(hour, `${id} ${view}`).toBeLessThanOrEqual(17);
    const far = view === 'above' || view === 'apart';
    expect(lens, `${id} ${view}`).toBeGreaterThanOrEqual(far ? 45 : 24); expect(lens, `${id} ${view}`).toBeLessThanOrEqual(far ? 45 : 35);
    expect(Math.abs(ev), `${id} ${view}`).toBeLessThanOrEqual(0.7);
  }
});

it('measures a lens by what it takes in', () => {
  // 24 mm on 36 x 24 film: 36 mm across a wide picture, and 24 mm across an upright one, for which the camera is turned.
  expect(lensTan(24, 16 / 9) * 16 / 9).toBeCloseTo(18 / 24, 9);
  expect(lensTan(24, 3 / 4) * 3 / 4).toBeCloseTo(12 / 24, 9);
  expect(lensTan(48, 1.5)).toBeCloseTo(lensTan(24, 1.5) / 2, 9);
});

it.each(Object.keys(chosen))('shows %s from where a person can stand, with nothing before the lens and something to see', { timeout: 60_000 }, (id) => {
  const plan = planOf(id), eyes = photographerOf(plan), own = chosen[id]!;
  expect((Object.entries(own) as [View, Still][]).flatMap(([view, still]) => { const [w, h] = VIEWS[view]; return eyes.inspect(still, w / h).faults.map((f) => `${view}: ${f}`); })).toEqual([]);
  expect(indoors(plan, own.wide.eye), 'the wide one is taken outside').toBe(false);
  expect(indoors(plan, own.inside.eye), 'the one inside is taken in a room').toBe(true);
  // The light of a room differs by where one looks, so a picture there has a brightness of its own; outside the meter is right but for a part of a stop.
  for (const [view, { eye, ev, bright }] of Object.entries(own)) {
    if (indoors(plan, eye)) { expect(bright, view).toBeGreaterThan(0.35); expect(bright, view).toBeLessThan(0.72); expect(ev, view).toBeUndefined(); } else expect(bright, view).toBeUndefined();
  }
});

/** One home for all that looks for cameras: getting to know it takes seconds. */
let known: { plan: HomePlan; eyes: ReturnType<typeof photographerOf> } | undefined;
const starter = (): NonNullable<typeof known> => { if (!known) { const plan = planOf('starter18k'); known = { plan, eyes: photographerOf(plan) }; } return known; };

it.each([['in rooms', 'inside', true], ['outside', 'wide', false]] as const)('proposes cameras %s that pass its own inspection, no two alike', { timeout: 120_000 }, (_, view, inside) => {
  const { plan, eyes } = starter(), shots = eyes.propose(view, 4), [w, h] = VIEWS[view];
  expect(shots.flatMap((s) => eyes.inspect(s, w / h).faults)).toEqual([]);
  expect(new Set(shots.map(({ eye, yaw }) => `${eye} ${yaw}`)).size).toBe(4);
  for (const { eye, room, hour } of shots) { expect(room !== null).toBe(inside); expect(indoors(plan, eye)).toBe(inside); expect(hour).toBeGreaterThanOrEqual(8); expect(hour).toBeLessThanOrEqual(17); }
});

it('draws the outline of a closed home around its roofs and under its lowest floor', { timeout: 60_000 }, () => {
  const plan = planOf('aurora'), eyes = photographerOf(plan), [w, h] = VIEWS.apart, shot = eyes.propose('apart', 1)[0]!, { top, foot, wall, storeys, lifts } = eyes.shapeOf(shot, w / h), [left, high, right, low] = eyes.frameOf(shot, w / h);
  for (const line of [top, foot]) for (let i = 1; i < line.length; i++) expect(line[i]![0]).toBeGreaterThan(line[i - 1]![0]);
  // Over any point of the foot runs the line over the roofs.
  const over = (x: number): number => { const i = top.findIndex(([at]) => at >= x), [a, b] = [top[Math.max(0, i - 1)]!, top[i]!]; return a === b ? a[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  for (const [x, y] of foot) expect(over(x)).toBeLessThanOrEqual(y + 1e-9);
  for (const [x, y] of [...top, ...foot]) { expect(x).toBeGreaterThan(left - 0.03); expect(x).toBeLessThan(right + 0.03); expect(y).toBeGreaterThan(high - 0.03); expect(y).toBeLessThan(low + 0.03); }
  expect(storeys).toHaveLength(plan.storeys.length);
  // A storey lies over the one below it, and the walls end between the foot and the ridge.
  const middles = storeys.map((line) => line.reduce((sum, [, y]) => sum + y / line.length, 0));
  expect([...middles].sort((a, b) => b - a)).toEqual(middles);
  expect(wall).toBeGreaterThan(0.05); expect(wall).toBeLessThan(low - high);
  // The lowest storey stays; the others rise, and grow a little as they come nearer to the camera.
  expect(lifts).toHaveLength(storeys.length + 1);
  expect(lifts[0]).toEqual([0, 0, 1]);
  for (let i = 1; i < lifts.length; i++) { expect(lifts[i]![1]).toBeLessThan(lifts[i - 1]![1] - 0.05); expect(lifts[i]![2]).toBeGreaterThan(lifts[i - 1]![2]); expect(lifts[i]![2]).toBeLessThan(1.6); }
});

it('lifts floors as far as an opened home does', () => { expect([APART, ROOF_APART]).toEqual([OPENED_APART, OPENED_ROOF_APART]); });

it('looks at a home from above, whole in the picture, and leaves room for its floors one above the other', { timeout: 60_000 }, () => {
  const { eyes } = starter(), [w, h] = VIEWS.above, near = eyes.propose('above', 1)[0]!, far = eyes.propose('apart', 1)[0]!;
  const size = ([left, top, right, low]: readonly number[]): number => Math.max(right! - left!, low! - top!), inside = (frame: readonly number[]): boolean => frame.every((v) => v > 0 && v < 1);
  expect([near, far].flatMap((shot) => eyes.inspect(shot, w / h).faults)).toEqual([]);
  expect(size(eyes.frameOf(near, w / h))).toBeCloseTo(0.76, 2);
  expect(size(eyes.frameOf(far, w / h, eyes.raised))).toBeCloseTo(0.9, 2);
  expect(inside(eyes.frameOf(near, w / h)) && inside(eyes.frameOf(far, w / h, eyes.raised))).toBe(true);
});
