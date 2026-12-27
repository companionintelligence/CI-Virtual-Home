import { DataUtils } from 'three';
import { describe, expect, it } from 'vitest';
import { bakeLight, type Baked } from '../scripts/light/bake';
import { packLight } from '../scripts/light/pack';
import { DAY, DECK, PARTS } from '../scripts/light/scene';
import { fingerprint, isSame } from '../src/light/file';
import { readLight, type LightField } from '../src/light/LightField';
import { MeshBuilder, type Surface } from '../src/scene/geometry/MeshBuilder';
import { GroundLight } from '../src/scene/GroundLight';
import type { LandSpec } from '../src/scene/landscape/land';
import { packBatches, type HomePlan } from '../src/scene/plan';
import { createGround } from '../src/scene/terrain';

const SIDE = 20, half: Surface = { finish: 'plaster', color: '#bcbcbc' }, effort = { kept: 32, bounces: 3, last: 384 };
/** Falls 10 m from the north of the lot to its south, 27 degrees, and goes on like that a little way. */
const SLOPE: LandSpec = { uneven: 0, heights: [[-10, -10, 5], [10, -10, 5], [0, 10, -5]] };

function plan(build: (b: MeshBuilder) => void, land?: LandSpec): HomePlan {
  const b = new MeshBuilder();
  build(b);
  return {
    id: 'test', name: 'Test', seed: 1, ...packBatches(b, [], { luminaires: [] }), storeys: [], rooms: [], openings: [], luminaires: [], glazing: [], colliders: [], occluders: b.occluders, walkable: [], waters: [], plants: [], grass: [],
    ground: { kind: 'lot', seed: 1, w: SIDE, d: SIDE, cover: 'forest', context: 'forest', street: null, grade: 0, cuts: [], ...(land ? { land } : {}) }, items: [], anchors: [], bounds: { min: [-10, -6, -10], max: [10, 8, 10] }, viewpoint: { eye: [0, 1, 8], target: [0, 1, 0] },
  };
}
/** Two boards, 1 m from the ground at their middle: one faces up the hill, the other down. */
const boards = (y: number) => (b: MeshBuilder): void => { const brush = b.batch('yard', half); b.quad(brush, [1, y, -0.01], [-2, 0, 0], [0, 1, 0]); b.quad(brush, [-1, y, 0.01], [2, 0, 0], [0, 1, 0]); };
const onGround = ({ ground, grid }: Baked, x: number, z: number, part: number): number => ground[(Math.round((z - grid.z) / grid.step) * grid.columns + Math.round((x - grid.x) / grid.step)) * PARTS + part]!;
/** Mean light on what faces north or south. */
function facing({ scene: { facing: n, texels: points }, texels }: Baked, z: 1 | -1, part: number): number {
  let sum = 0, count = 0;
  points.forEach((p, i) => { if (p >= 0 && n[p * 3 + 2]! * z > 0.9) { sum += texels[i * PARTS + part]!; count++; } });
  return sum / count;
}

describe('light on a slope', () => {
  it('falls on the ground as it lies, and is never lost to the ground itself', async () => {
    const baked = await bakeLight(plan(boards(1), SLOPE), effort), { scene } = baked;
    const i = scene.ground + Math.round((-6 - baked.grid.z) / baked.grid.step) * baked.grid.columns + Math.round((-6 - baked.grid.x) / baked.grid.step);
    expect(scene.facing[i * 3 + 1]!).toBeCloseTo(Math.cos(Math.atan(0.5)), 1); expect(scene.facing[i * 3 + 2]!).toBeGreaterThan(0.3);
    // A slope that looks up at most of the sky gets most of its light.
    for (const [x, z] of [[-6, -6], [6, 5], [-7, 3]] as const) { expect(onGround(baked, x, z, DECK)).toBeGreaterThan(0.75); expect(onGround(baked, x, z, DECK)).toBeLessThan(1.1); }
  }, 60_000);

  it('is less for what looks at the hill than for what looks away from it, and the same on level ground', async () => {
    const hill = await bakeLight(plan(boards(0.2), SLOPE), effort), level = await bakeLight(plan(boards(0.2)), effort);
    expect(facing(hill, -1, DECK)).toBeLessThan(facing(hill, 1, DECK) * 0.85);
    expect(facing(level, -1, DECK) / facing(level, 1, DECK)).toBeCloseTo(1, 1);
    expect(facing(hill, -1, DAY)).toBeGreaterThan(0.1);
  }, 60_000);

  it('does not reach what lies in the ground', async () => {
    // A board 3 m down in the hill, and one of the same size in the open.
    const baked = await bakeLight(plan((b) => { const brush = b.batch('yard', half); b.quad(brush, [-1, -3, 0], [2, 0, 0], [0, 1, 0]); b.quad(brush, [5, 2, 0], [2, 0, 0], [0, 1, 0]); }, SLOPE), effort), { scene, texels } = baked;
    let buried = 0, open = 0;
    scene.texels.forEach((p, i) => { if (p < 0) return; const light = texels[i * PARTS + DECK]!; if (scene.at[p * 3 + 1]! < 0) buried = Math.max(buried, light); else open = Math.max(open, light); });
    expect(buried).toBeLessThan(0.02); expect(open).toBeGreaterThan(0.3);
  }, 60_000);
});

it('ground beside a storey in the hill takes neither the height nor the dark of the hole under it', async () => {
  const home = plan((b) => { b.box(b.batch('yard', half), [-3, -3.5, -3], [3, 3, 3]); }, SLOPE), hole = { outline: [[-2.9, -2.9], [2.9, -2.9], [2.9, 2.9], [-2.9, 2.9]] as [number, number][], y: -4, bank: 0 }, dug = { ...home, ground: { ...home.ground, cuts: [hole] } as HomePlan['ground'] };
  const baked = await bakeLight(dug, { ...effort, bounces: 1 }), { grid, scene } = baked, i = (x: number, z: number): number => Math.round((z - grid.z) / grid.step) * grid.columns + Math.round((x - grid.x) / grid.step);
  expect(scene.built[i(0, 0)]).toBe(1); expect(scene.built[i(4, 0)]).toBe(0);
  // Just inside of the hole's edge stands what is just outside of it.
  expect(onGround(baked, 2.5, 0, DECK)).toBeCloseTo(onGround(baked, 3, 0, DECK), 1); expect(onGround(baked, 2.75, 0, DECK)).toBeGreaterThan(0.2);
}, 60_000);

describe('a light file', () => {
  it('belongs to the land it was worked out for', async () => {
    const home = plan(boards(1), SLOPE), file = packLight(home, await bakeLight(home, { kept: 32, bounces: 1, last: 32 }));
    expect(readLight(file, home)).not.toBeNull();
    const on = (land: LandSpec): HomePlan => ({ ...home, ground: { ...home.ground, land } as HomePlan['ground'] });
    expect(readLight(file, on({ ...SLOPE, mounds: [{ at: [5, 5], r: 3, h: 0.5 }] }))).toBeNull();
    expect(readLight(file, on({ ...SLOPE, heights: SLOPE.heights!.map(([x, z, y]) => [x, z, y * 1.05]) as LandSpec['heights'] }))).toBeNull();
    expect(readLight(file, plan(boards(1)))).toBeNull();
  }, 60_000);

  it('of a level lot is told by the same numbers as before', () => {
    const home = plan(boards(1)), { atlas, batches } = home;
    expect(fingerprint(home)).toHaveLength(5 + batches.length * 5); expect(atlas.width).toBeGreaterThan(0);
    expect(isSame(fingerprint(home), fingerprint(plan(boards(1))))).toBe(true);
  });
});

it('open ground on a slope is as bright as the open sky makes it', () => {
  // Every place gets what a slope of 27 degrees sees of an even sky and of the land below it.
  const height = createGround(plan(boards(1), SLOPE).ground), up = Math.cos(Math.atan(0.5)), seen = (1 + up) / 2 + (1 - up) / 2 * 0.2, columns = 41, rows = 82, map = new Uint16Array(columns * rows * 4);
  for (let i = 0; i < map.length; i += 4) for (let k = 0; k < 3; k++) map[i + k] = DataUtils.toHalfFloat(1000 * (i < map.length / 2 ? seen : 1));
  const share = (lies: boolean): number => {
    const light = new GroundLight();
    light.load({ ground: { x: -5, z: -5, step: 0.25, columns, rows: 41, map } } as unknown as LightField, height, lies ? () => false : null);
    light.mixed([1000, 1000, 1000], [0, 0, 0]);
    const { data } = (light as unknown as { light: { data: Uint16Array } }).light, value = DataUtils.fromHalfFloat(data[(20 * columns + 20) * 4]!);
    light.dispose();
    return value;
  };
  expect(share(true)).toBeCloseTo(1, 1); expect(share(true) / share(false)).toBeCloseTo(1 / seen, 2);
});

it('the ground under a building that makes way has the light of the ground beside it', () => {
  const columns = 41, rows = 41, map = new Uint16Array(columns * rows * 2 * 4), at = (k: number, j: number): number => j * columns + k, under = (k: number, j: number): boolean => k >= 10 && k <= 20 && j >= 10 && j <= 20;
  for (let j = 0; j < rows; j++) for (let k = 0; k < columns; k++) for (let c = 0; c < 3; c++) map[at(k, j) * 4 + c] = DataUtils.toHalfFloat(under(k, j) || (k > 30 && j > 30) ? 0 : 1000);
  const light = new GroundLight(), share = (k: number, j: number): number => DataUtils.fromHalfFloat((light as unknown as { light: { data: Uint16Array } }).light.data[at(k, j) * 4]!);
  light.load({ ground: { x: 0, z: 0, step: 1, columns, rows, map } } as unknown as LightField, () => 0);
  light.mixed([1000, 1000, 1000], [0, 0, 0]);
  expect(share(15, 15)).toBe(0);
  light.clear([{ min: [9.5, 0, 9.5], max: [20.5, 8, 20.5] }]);
  expect(share(15, 15)).toBeCloseTo(share(2, 2), 3);
  // Dark ground that belongs to nothing that made way stays dark, and the building puts its own dark back when it returns.
  expect(share(35, 35)).toBe(0);
  light.clear([]);
  expect(share(15, 15)).toBe(0);
  light.dispose();
});
