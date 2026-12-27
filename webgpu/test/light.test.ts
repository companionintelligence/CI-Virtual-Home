import { gunzipSync, gzipSync } from 'node:zlib';
import { DataUtils } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bakeLight, type Baked } from '../scripts/light/bake';
import { fitCorners, placesWithin, type Within } from '../scripts/light/fit';
import { packLight } from '../scripts/light/pack';
import { DAY, DECK, FIRE, LAMPS, PARTS, SUN } from '../scripts/light/scene';
import { CELLS, cellOf, deckAt, skiesAt } from '../scripts/light/sky';
import { Writer } from '../scripts/light/writer';
import { MODELS, Reader } from '../src/light/coder';
import type { LightHeader } from '../src/light/file';
import { layoutOf } from '../src/light/layout';
import { loadLight, readLight, readPlanesPlain, unpackLight, type LightField } from '../src/light/LightField';
import { blendOf, plainMixer, type Lights } from '../src/light/mixer';
import type { Rgb } from '../src/scene/atmosphere';
import { mixLight, NOT_COMPUTED } from '../src/scene/HomeMaterials';
import { mixerFast, readPlanesFast } from '../src/wasm/fastLight';
import { cross, MeshBuilder, unit, type Surface, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { packBatches, type Glazing, type PackedBatch, type HomePlan, type Luminaire, type LuminaireKind, type PlanRoom } from '../src/scene/plan';

/** An absolute paint of half white gives back half of all light. */
const half: Surface = { finish: 'plaster', color: '#bcbcbc' }, black: Surface = { finish: 'plaster', color: '#000000' };
const lamp = (kind: LuminaireKind, position: Vec3, lumens: number): Luminaire => ({ zone: 'room', kind, position, lumens, facing: [0, -1, 0] });

/** A plan that holds only what the test builds, on a bare square lot. */
function plan(build: (b: MeshBuilder) => void, luminaires: Luminaire[] = [], { grade = -0.5, side = 8, rooms = [], glazing = [] }: { grade?: number; side?: number; rooms?: PlanRoom[]; glazing?: Glazing[] } = {}): HomePlan {
  const b = new MeshBuilder();
  build(b);
  const box = { min: [-side / 2, -1, -side / 2], max: [side / 2, 4, side / 2] } as const;
  return {
    id: 'test', name: 'Test', seed: 1, ...packBatches(b, rooms, { luminaires }), storeys: [], rooms, openings: [], luminaires, glazing, colliders: [], occluders: b.occluders, walkable: [], waters: [], plants: [], grass: [],
    ground: { kind: 'lot', seed: 1, w: side, d: side, cover: 'gravel', context: 'desert', street: null, grade, cuts: [] }, items: [], anchors: [], bounds: { min: [...box.min], max: [...box.max] }, viewpoint: { eye: [0, 1, 8], target: [0, 1, 0] },
  };
}

/** The inner sides of a box, facing in: floor, ceiling, north, south unless that side is `open`, west and east. */
function hollow(b: MeshBuilder, zone: string, surface: Surface, [x0, y0, z0]: Vec3, [x1, y1, z1]: Vec3, { open = false, floor = surface } = {}): void {
  const brush = b.batch(zone, surface), w = x1 - x0, h = y1 - y0, d = z1 - z0;
  b.quad(b.batch(zone, floor), [x0, y0, z1], [w, 0, 0], [0, 0, -d]);
  b.quad(brush, [x0, y1, z0], [w, 0, 0], [0, 0, d]);
  b.quad(brush, [x0, y0, z0], [w, 0, 0], [0, h, 0]);
  if (!open) b.quad(brush, [x1, y0, z1], [-w, 0, 0], [0, h, 0]);
  b.quad(brush, [x0, y0, z1], [0, 0, -d], [0, h, 0]);
  b.quad(brush, [x1, y0, z0], [0, 0, d], [0, h, 0]);
}

/** Every texel with its place, the area it stands for and its light. */
function* texels({ scene: { texels: points, width, slots, at }, texels: light }: Baked): Generator<{ at: Vec3; area: number; light: Float32Array }> {
  for (let c = 1; c < slots.length / 4; c++) {
    const [x, y, w, h] = slots.subarray(c * 4, c * 4 + 4) as unknown as [number, number, number, number], place = (i: number, j: number): Vec3 => { const p = points[(y + j) * width + x + i]!; return [at[p * 3]!, at[p * 3 + 1]!, at[p * 3 + 2]!]; };
    // Texels on an edge are held a little inside of it, so the spacing is taken from the others.
    const a = place(1, 1), side = (p: Vec3): number => Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]), one = side(place(w - 2, 1)) * side(place(1, h - 2)) / ((w - 3) * (h - 3));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) yield { at: place(i, j), area: one * (i === 0 || i === w - 1 ? 0.5 : 1) * (j === 0 || j === h - 1 ? 0.5 : 1), light: light.subarray(((y + j) * width + x + i) * PARTS, ((y + j) * width + x + i + 1) * PARTS) };
  }
}
const flux = (baked: Baked, part: number): number => { let sum = 0; for (const t of texels(baked)) sum += t.light[part]! * t.area; return sum; };

/** Light of an even patch of sky, seen from a level floor: the share of what the whole sky would give on open ground, after Lambert. */
function view(from: Vec3, corners: readonly Vec3[]): number {
  const rays = corners.map((c) => unit([c[0] - from[0], c[1] - from[1], c[2] - from[2]]));
  return Math.abs(rays.reduce((sum, r, i) => { const s = rays[(i + 1) % rays.length]!; return sum + Math.acos(Math.min(1, r[0] * s[0] + r[1] * s[1] + r[2] * s[2])) * unit(cross(r, s))[1]; }, 0)) / (2 * Math.PI);
}

const effort = { kept: 48, bounces: 12, last: 192 }, once = { kept: 16, bounces: 1, last: 32 };

const number = (h: number): number => (h === 0 ? 0 : (1 + (h & 1023) / 1024) * 2 ** ((h >> 10) - 15));
/** Mean color of the light on one chart. */
function colorOf({ map }: LightField, { width, slots }: HomePlan['atlas'], chart: number): Rgb {
  const [x, y, w, h] = slots.subarray(chart * 4, chart * 4 + 4) as unknown as [number, number, number, number], sum: [number, number, number] = [0, 0, 0];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let k = 0; k < 3; k++) sum[k]! += number(map[((y + j) * width + x + i) * 4 + k]!) / (w * h);
  return sum;
}

describe('a closed room of half white', () => {
  // Every lumen lands on a wall, half of it leaves again, and so on: twice what the lamp gives, whatever the shape of the room.
  it.each<[LuminaireKind, Vec3]>([['pendant', [1, 1.4, 1.2]], ['shade', [2, 1.1, 1]], ['dome', [1.5, 1.8, 1.5]], ['downlight', [2.2, 2.35, 1.3]]])('gives back all the light of a %s', async (kind, position) => {
    const baked = await bakeLight(plan((b) => { hollow(b, 'room', half, [0, 0, 0], [4, 2.4, 3]); }, [lamp(kind, position, 1000)]), effort);
    expect(Math.abs(flux(baked, LAMPS) / 2000 - 1)).toBeLessThan(0.015);
    expect(flux(baked, DAY)).toBe(0);
    expect(flux(baked, FIRE)).toBe(0);
    for (const { light } of texels(baked)) for (let h = SUN; h < PARTS; h++) expect(light[h]).toBe(0);
  }, 60_000);
});

describe('daylight', () => {
  it('comes through an opening as wide as it is seen', async () => {
    // A black room without its south side, so that only the sky lights it.
    const baked = await bakeLight(plan((b) => { hollow(b, 'room', black, [0, 0, 0], [4, 2.4, 5], { open: true }); }), { ...once, last: 512 }), rows = 12, columns = 16;
    // The sky is not even, so the opening is taken in small patches, each as bright as the sky in its middle.
    const patches = Array.from({ length: rows * columns }, (_, i): Vec3 => [i % columns / columns * 4, Math.floor(i / columns) / rows * 2.4, 5]);
    const through = (at: Vec3): number => patches.reduce((sum, [x, y, z]) => { const w = 4 / columns, h = 2.4 / rows, far = Math.hypot(x + w / 2 - at[0], y + h / 2 - at[1], z - at[2]); return sum + view(at, [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]]) * deckAt((y + h / 2 - at[1]) / far); }, 0);
    let worst = 0, sum = 0, all = 0;
    for (const { at, area, light } of texels(baked)) {
      if (at[1] > 0.01 || at[2] > 4.2) continue;
      const right = through(at);
      worst = Math.max(worst, Math.abs(light[DECK]! / right - 1)); sum += light[DECK]! * area; all += right * area;
    }
    expect(sum / all).toBeCloseTo(1, 1.7);
    expect(worst).toBeLessThan(0.15);
  }, 60_000);

  it('is 1 on open ground, and what level ground throws back on a wall', async () => {
    const baked = await bakeLight(plan((b) => { b.quad(b.batch('yard', half), [-1, 0, 0], [2, 0, 0], [0, 2, 0]); }, [], { side: 20 }), effort), { grid, ground } = baked, far = ((grid.rows >> 3) * grid.columns + (grid.columns >> 3)) * PARTS;
    for (const part of [DAY, DAY + 1, DAY + 2, DECK]) expect(ground[far + part]).toBeCloseTo(1, 1);
    const middle = [...texels(baked)].find((t) => Math.abs(t.at[0]) < 0.1 && Math.abs(t.at[1] - 1) < 0.1)!;
    // Two fifths of an overcast sky's light, more of a clear one's, which is brighter toward the horizon, and the ground's color from the lower half.
    expect(middle.light[DECK]).toBeGreaterThan(0.45);
    expect(middle.light[DECK]).toBeLessThan(0.75);
    expect(middle.light[DAY]! - middle.light[DECK]!).toBeGreaterThan(0.25);
  }, 60_000);
});

it('keeps the light on top of a bed apart from that on the ground below it', async () => {
  const bed = Array.from({ length: 25 }, (_, i) => ({ species: 'viburnum', x: i % 5 * 0.8 - 1.6, z: Math.floor(i / 5) * 0.8 - 1.6, height: 1.2, turn: 0, tone: 1 }));
  const wall = plan((b) => { b.box(b.batch('yard', half), [-4, -0.5, 2.6], [4, 5, 2.9]); }, [], { side: 16 }), { grid, ground, scene } = await bakeLight({ ...wall, plants: bed }, { ...once, last: 512 });
  const at = (field: number, x: number, z: number): number => ground[((field * grid.rows + Math.round((z - grid.z) / grid.step)) * grid.columns + Math.round((x - grid.x) / grid.step)) * PARTS + DECK]!;
  expect(ground.length).toBe(grid.columns * grid.rows * 2 * PARTS);
  expect(at(0, 0, 0)).toBeLessThan(0.25);
  expect(at(1, 0, 0)).toBeGreaterThan(0.6);
  // The wall takes half of the sky from the last row, but no more.
  expect(at(1, 0, 1.6)).toBeLessThan(at(1, 0, -1.6) - 0.1);
  expect(at(1, 0, 1.6)).toBeGreaterThan(0.3);
  // A lawn far from any plant keeps its own light, and the field of the plants goes on from the bed's edge.
  expect(at(0, -6, -6)).toBeGreaterThan(0.9);
  expect(scene.canopy.some((p) => p < 0)).toBe(true);
  expect(at(1, -6, -6)).toBeGreaterThan(0.3);
}, 60_000);

it('lights a rail in the open, though its ends lie in posts among other things', async () => {
  const home = plan((b) => {
    const wood = b.batch('yard', half), bar = (r: number): void => { b.sweep(wood, [[r, -r], [-r, -r], [-r, r], [r, r]], [[-1, 0.97, 0], [1, 0.97, 0]]); };
    // A thin core inside the rail, and posts with a plate over the rail's ends.
    bar(0.03); bar(0.01);
    for (const x of [-1, 1]) { b.box(wood, [x - 0.05, -0.5, -0.05], [x + 0.05, 1.1, 0.05]); b.box(wood, [x - 0.045, 1.06, -0.045], [x + 0.045, 1.08, 0.045]); }
  }, [], { side: 16 }), baked = await bakeLight(home, { ...once, last: 512 }), tops: number[] = [];
  home.batches.forEach(({ positions, normals }, b) => {
    for (let v = 0; v < positions.length / 3; v++) if (Math.abs(positions[v * 3 + 1]! - 1) < 1e-4 && normals[v * 4 + 1]! > 32000 && baked.scene.vertices[b]![v]! >= 0) tops.push(baked.vertices[b]![v * PARTS + DECK]!);
  });
  expect(tops.length).toBeGreaterThan(3);
  for (const light of tops) expect(light).toBeGreaterThan(0.7);
}, 60_000);

it('lets every point of a wall see the tree before it', async () => {
  // It stands in the afternoon sun; neighbors on the wall see it from almost the same place.
  const home = plan((b) => { b.quad(b.batch('yard', half), [-1.5, 0, 0], [3, 0, 0], [0, 2.4, 0]); }, [], { side: 16 }), baked = await bakeLight({ ...home, plants: [{ species: 'oak', x: 0, z: 5, height: 5, turn: 0, tone: 1 }] }, { ...once, last: 512 });
  const { slots, width } = home.atlas, [x, y, w, h] = slots.subarray(4, 8) as unknown as [number, number, number, number], sun = (i: number, j: number): number => baked.texels[((y + j) * width + x + i) * PARTS + SUN + 6]!;
  let off = 0, all = 0;
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const around = (sun(i - 1, j) + sun(i + 1, j) + sun(i, j - 1) + sun(i, j + 1)) / 4; off += Math.abs(sun(i, j) - around); all += around; }
  expect(all).toBeGreaterThan(0);
  expect(off / all).toBeLessThan(0.01);
}, 60_000);

describe('the sky', () => {
  it('lights open ground alike in every weather and at every hour', () => {
    const { clear, deck, hours } = skiesAt([9, 16.9]), sums = new Float64Array(6), n = 400;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      // Evenly spread over the level ground's view of it.
      const r = Math.sqrt((i + 0.5) / n), a = (j + 0.5) / n * 2 * Math.PI, c = cellOf(r * Math.cos(a), Math.sqrt(1 - r * r), r * Math.sin(a));
      [clear[c * 3]!, clear[c * 3 + 1]!, clear[c * 3 + 2]!, deck[c]!, 1 + hours[c]!, 1 + hours[CELLS + c]!].forEach((v, k) => { sums[k]! += v / (n * n); });
    }
    for (const sum of sums) expect(sum).toBeCloseTo(1, 2);
  });

  it('is brighter around the sun', () => {
    // At nine it stands in the southeast, 26 degrees up.
    const { hours } = skiesAt([9, 12, 16]), toward = cellOf(0.68, 0.44, 0.58), away = cellOf(-0.68, 0.44, -0.58);
    expect(hours[toward]!).toBeGreaterThan(0.05);
    expect(hours[away]!).toBeLessThan(hours[toward]! / 4);
  });
});

describe('a red floor', () => {
  // The sun stands high enough at that hour to stop on the floor, 2.7 m into a room that is open to the south.
  const hour = 12.8, sky: Rgb = [1e4, 1e4, 1e4], sun: Rgb = [8e4, 8e4, 8e4], none: Rgb = [0, 0, 0], NORTH = 3;
  it.each([['daylight', { sky, sun: none }], ['what the sun throws around', { sky: none, sun }]])('reddens a wall that the sun does not reach, by %s', async (_, shining) => {
    const [gray, red] = await Promise.all([half, { finish: 'paint', color: '#c81e14' } satisfies Surface].map(async (floor) => {
      const home = plan((b) => { hollow(b, 'room', half, [-1.5, 0, -2], [1.5, 2.4, 2], { open: true, floor }); }), field = readLight(packLight(home, await bakeLight(home, { kept: 32, bounces: 5, last: 128 })), home)!;
      field.mix({ ...shining, hour, lamps: 0 });
      return colorOf(field, home.atlas, NORTH);
    }));
    expect(red![1]).toBeGreaterThan(0);
    expect(red![0] / red![1]).toBeGreaterThan(gray![0] / gray![1] * 1.15);
  }, 60_000);
});

it('leaves the dark behind a cupboard there, however the texels of the wall lie', async () => {
  const baked = await bakeLight(plan((b) => {
    hollow(b, 'room', half, [0, 0, 0], [4, 2.5, 4]);
    b.box(b.batch('room', half), [1.4, 0, 0.02], [2.6, 1.6, 0.6]);
  }, [lamp('pendant', [2, 1.8, 2.4], 5000)], { grade: -2 }), { kept: 128, bounces: 3, last: 256 }), wall = [...texels(baked)].filter(({ at: [x, y, z] }) => z < 0.01 && x > 0.2 && x < 3.8 && y > 0.2 && y < 2.3);
  const behind = wall.filter(({ at: [x, y] }) => x > 1.4 && x < 2.6 && y < 1.6), beside = wall.filter((t) => !behind.includes(t)), least = (some: typeof wall): number => Math.min(...some.map(({ light }) => light[LAMPS]!));
  expect(behind.length).toBeGreaterThan(20);
  expect(least(behind)).toBeGreaterThan(least(beside) * 0.7);
}, 60_000);

it('keeps light on its own side of a wall', async () => {
  const baked = await bakeLight(plan((b) => {
    const wall = b.batch('room', half);
    // Two rooms of boxes that only touch each other.
    for (const x of [0, 2.1]) { b.box(wall, [x, -0.2, 0], [x + 2, 0, 2]); b.box(wall, [x, 2.4, 0], [x + 2, 2.6, 2]); b.box(wall, [x, 0, -0.1], [x + 2, 2.4, 0]); b.box(wall, [x, 0, 2], [x + 2, 2.4, 2.1]); }
    for (const x of [-0.1, 2, 4.1]) b.box(wall, [x, -0.2, -0.1], [x + 0.1, 2.6, 2.1]);
  }, [lamp('pendant', [1, 1.5, 1], 5000)], { grade: -2 }), { kept: 32, bounces: 4, last: 256 });
  let lit = 0, dark = 0;
  for (const { at: [x, y, z], light } of texels(baked)) {
    if (y < 0.001 || y > 2.399 || z < 0.001 || z > 1.999) continue;
    if (x > 0.05 && x < 1.95) lit = Math.max(lit, light[LAMPS]!);
    if (x > 2.15 && x < 4.05) dark = Math.max(dark, light[LAMPS]!, light[DAY]!, light[SUN + 3]!);
  }
  expect(lit).toBeGreaterThan(500);
  expect(dark).toBeLessThan(lit / 5000);
}, 60_000);

describe('light at the corners of large faces', () => {
  // A square of four faces around a middle: 0 to 3 are its corners, 4 is the middle, and 5 on are places within, three a face.
  const faces = [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], places = [[2 / 3, 1 / 6, 1 / 6], [1 / 6, 2 / 3, 1 / 6], [1 / 6, 1 / 6, 2 / 3]], up = Float32Array.from({ length: 15 }, (_, i) => (i % 3 === 1 ? 1 : 0));
  const within: Within = { from: 5, count: 12, corners: Int32Array.from(faces.flatMap((f) => places.flatMap(() => f))), shares: Float32Array.from(faces.flatMap(() => places.flat())), areas: new Float32Array(12).fill(0.01) };
  const near = [[1, 3, 4], [0, 2, 4], [1, 3, 4], [0, 2, 4], [0, 1, 2, 3]], meshes = { starts: Uint32Array.from(near.reduce((all, n) => [...all, all.at(-1)! + n.length], [0])), near: Uint32Array.from(near.flat()) };
  const shown = (light: Float32Array): number => { let sum = 0; for (let s = 0; s < 36; s++) sum += light[within.corners[s]!]! * within.shares[s]! / 12; return sum; };

  it('leaves alone what is right already', () => {
    const light = Float32Array.from([1, 2, 3, 2, 2, ...faces.flatMap((f) => places.map((p) => p.reduce((sum, share, i) => sum + share * [1, 2, 3, 2, 2][f[i]!]!, 0)))]), before = light.slice();
    fitCorners(within, meshes, light, 1, () => 1, up);
    light.forEach((v, i) => expect(Math.abs(v - before[i]!)).toBeLessThan(0.12));
  });

  it('keeps a dark seam from lying across the whole face, and nothing gets darker or brighter than what is around it', () => {
    const light = Float32Array.from([0, 0, 0, 0, 1, ...new Array<number>(12).fill(1)]);
    expect(shown(light)).toBeLessThan(0.4);
    fitCorners(within, meshes, light, 1, () => 1, up);
    expect(shown(light)).toBeGreaterThan(0.85);
    light.forEach((v) => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); });
  });

  it('carries on evenly from face to face, so that none of them shows as a wedge', () => {
    // A fan of 16 faces around a middle, as on a plate, with a shadow across it whose noise differs from face to face.
    const n = 16, turn = (i: number): [number, number] => [Math.cos(i / n * 2 * Math.PI) * 0.12, Math.sin(i / n * 2 * Math.PI) * 0.12], rim = Array.from({ length: n }, (_, i) => turn(i)), points = [[0, 0] as [number, number], ...rim];
    const positions = Float32Array.from(points.flatMap(([x, z]) => [x, 0, z])), normals = Int16Array.from(points.flatMap(() => [0, 32767, 0, 0])), indices = Uint32Array.from(rim.flatMap((_, i) => [0, 1 + (i + 1) % n, 1 + i])), at: Vec3[] = [];
    const found = placesWithin([{ kind: 'surface', positions, normals, indices } as unknown as PackedBatch], [Int32Array.from(points, (_, i) => i)], (_b, _v, p) => { at.push(p); return n + at.length; });
    expect(found.weights).toHaveLength(n);
    const true_ = (x: number): number => 1 + x * 4, light = Float32Array.from([...points.map(([x]) => true_(x)), ...at.map(([x], i) => true_(x) + (Math.floor(i / 3) % 2 ? 0.2 : -0.2))]), next = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? rim.map((__, k) => k + 1) : [0, 1 + i % n, 1 + (i + n - 2) % n]));
    const joined = { starts: Uint32Array.from(next.reduce((all, list) => [...all, all.at(-1)! + list.length], [0])), near: Uint32Array.from(next.flat()) }, level = Float32Array.from({ length: (n + 1) * 3 }, (_, i) => (i % 3 === 1 ? 1 : 0));
    fitCorners(found, joined, light, 1, () => 1, level);
    rim.forEach(([x], i) => expect(Math.abs(light[i + 1]! - true_(x)), `${i}`).toBeLessThan(0.08));
  });

  it('does not let what nobody sees darken what is seen', () => {
    const light = Float32Array.from([1, 1, 1, 1, 1, 0, 0, 0, ...new Array<number>(9).fill(1)]);
    fitCorners(within, meshes, light, 1, (p) => (p >= 5 && p < 8 ? 0 : 1), up);
    for (let p = 0; p < 5; p++) expect(light[p]).toBeCloseTo(1, 5);
  });
});

describe('the coder', () => {
  it('gives back numbers of every size', () => {
    // Mostly small ones, as in a real file, with a model for each kind.
    const numbers = Array.from({ length: 20_000 }, (_, i) => { const a = Math.imul(i + 1, 0x9e3779b1) >>> 0, size = a % 97 === 0 ? 30_000 : a % 11 === 0 ? 40 : a % 3 === 0 ? 2 : 0; return Math.imul(i + 7, 0x85ebca6b) % (size + 1); });
    const writer = new Writer(), model = (i: number): number => (numbers[i - 1] ? 1 : 0) + i % 7 * 3;
    numbers.forEach((v, i) => { writer.number(model(i), v); });
    const file = writer.finish(), reader = new Reader(file);
    expect(numbers.every((v, i) => reader.number(model(i), 0) === v)).toBe(true);
    expect(file.length).toBeLessThan(numbers.length);
  });

  it('spends next to nothing on what is always the same', () => {
    const writer = new Writer();
    for (let i = 0; i < 100_000; i++) writer.number(MODELS - 1, 0);
    expect(writer.finish().length).toBeLessThan(200);
  });
});

describe('the file', () => {
  const build = (b: MeshBuilder): void => { hollow(b, 'room', half, [0, 0, 0], [4, 2.4, 3], { open: true }); b.cylinder(b.batch('room', half), [1, 0, 1], [1, 0.7, 1], 0.3); };
  afterEach(() => { vi.unstubAllGlobals(); });

  it('is the same every time, and gives back what was baked', async () => {
    const home = plan(build, [lamp('pendant', [2, 1.5, 1.5], 800), { ...lamp('fire', [3.5, 0.3, 0.2], 400), facing: [0, 0, 1] }]), baked = await bakeLight(home, effort), file = packLight(home, baked), again = packLight(home, await bakeLight(home, effort));
    expect(Buffer.compare(file, again)).toBe(0);
    const field = readLight(file, home)!, bytes = new Map<number, number>();
    field.mix({ sky: [0, 0, 0], sun: [0, 0, 0], hour: 12, lamps: 1 });
    for (const [i, v] of new Uint16Array([0x3c00, 0x4000, 0x4200]).entries()) bytes.set(v, i + 1);
    const { width, slots } = home.atlas;
    let off = 0, all = 0;
    for (let i = slots[5]! * width + slots[4]!, n = 0; n < slots[6]!; n++, i++) { const right = baked.texels[i * PARTS + LAMPS]!; off += Math.abs(number(field.map[i * 4]!) - right); all += right; }
    expect(off / all).toBeLessThan(0.03);
    expect(field.map.some((v, i) => i % 4 === 3 && v > 0)).toBe(true);
    // The cylinder has no chart of its own on its round side.
    expect(field.vertices[0]!.some((v) => v > 0)).toBe(true);
  }, 60_000);

  it('leaves what stands in the open to the sky, however often the light changes', async () => {
    const home = plan(build, [lamp('pendant', [2, 1.5, 1.5], 800)]), field = readLight(packLight(home, await bakeLight(home, once)), home)!, { width, slots } = home.atlas, [x, y, w, h] = slots as unknown as [number, number, number, number];
    for (const hour of [12, 17.5, 21]) {
      mixLight(field, slots, { sky: [9e3, 1e4, 1.2e4], sun: [8e4, 7e4, 6e4], hour, lamps: 1 });
      const alphas = Array.from({ length: w * h }, (_, i) => field.map[((y + Math.floor(i / w)) * width + x + i % w) * 4 + 3]!);
      expect(new Set(alphas)).toEqual(new Set([DataUtils.toHalfFloat(NOT_COMPUTED)]));
    }
  }, 60_000);

  /** The room of before, which has a window, and a store without one behind it. */
  const twoRooms = (): HomePlan => {
    const room = (id: string, x: number): PlanRoom => ({ id, name: id, indoor: true, level: 0, box: { min: [x, 0, 0], max: [x + 4, 2.4, 3] }, capture: [x + 2, 1.5, 1.5] });
    return plan((b) => { build(b); hollow(b, 'store', half, [5, 0, 0], [9, 2.4, 3], {}); b.cylinder(b.batch('store', half), [6, 0, 1], [6, 0.7, 1], 0.3); }, [lamp('pendant', [2, 1.5, 1.5], 800), { ...lamp('fire', [3.5, 0.3, 0.2], 400), facing: [0, 0, 1] }, { ...lamp('pendant', [7, 1.5, 1.5], 800), zone: 'store' }],
      { side: 20, rooms: [room('room', 0), room('store', 5)], glazing: [{ center: [2, 1.2, 3], width: 4, height: 2.4, outward: [0, 0, 1], zone: 'room' }] });
  };

  it('leaves the lamps on by day where no daylight comes', async () => {
    const home = twoRooms(), field = readLight(packLight(home, await bakeLight(home, once)), home)!, noon = { sky: [9e3, 1e4, 1.2e4], sun: [8e4, 7e4, 6e4], hour: 12 } as const, seen = (lamps: number) => { field.mix({ ...noon, lamps }); return { map: field.map.slice(), bent: field.bent.slice(), vertices: field.vertices.map((v) => v.slice()) }; };
    const off = seen(0), on = seen(1), at = (batch: number, v: number): number => { const { occlusion } = home.batches[batch]!, { width, height } = home.atlas; return Math.floor(occlusion[v * 2 + 1]! / 65535 * height) * width + Math.floor(occlusion[v * 2]! / 65535 * width); };
    let lit = 0, dim = 0;
    home.batches.forEach(({ ranges, indices }, b) => {
      for (const { zone, start, count } of ranges) for (const v of indices.subarray(start, start + count)) {
        const own = off.vertices[b]!.some((l, i) => i >> 2 === v && l > 0), [x, y] = own ? [off.vertices[b]!.subarray(v * 4, v * 4 + 3), on.vertices[b]!.subarray(v * 4, v * 4 + 3)] : [off.map.subarray(at(b, v) * 4, at(b, v) * 4 + 3), on.map.subarray(at(b, v) * 4, at(b, v) * 4 + 3)];
        if (zone === 1) { expect([...x]).toEqual([...y]); expect(x[1]).toBeGreaterThan(0); lit++; } else if (zone === 0 && y[1]! > x[1]!) dim++;
      }
    });
    expect(lit).toBeGreaterThan(100);
    expect(dim).toBeGreaterThan(100);
  }, 60_000);

  it('reads and mixes alike in WebAssembly and without it', async () => {
    const home = twoRooms(), file = packLight(home, await bakeLight(home, once)), unpacked = unpackLight(file, home)!, { header, planes } = unpacked, { width, height } = home.atlas;
    const body = file.subarray(4 + new DataView(file.buffer).getUint32(0, true)), layout = layoutOf(home), plain = readPlanesPlain(body, layout, header), fast = readPlanesFast(body, layout, header)!;
    expect(plain.length).toBe(header.planes.length);
    expect(fast.map((p, i) => Buffer.compare(new Uint8Array(p.buffer), new Uint8Array(plain[i]!.buffer)))).toEqual(planes.map(() => 0));
    const empty = (): Lights => ({ width, map: new Uint16Array(width * height * 4), bent: new Uint8Array(width * height * 4).fill(128), vertices: home.batches.map((b) => new Uint16Array(b.positions.length / 3 * 4)), ground: new Uint16Array(header.grid.columns * header.grid.rows * 4) }), a = empty(), b = empty(), one = plainMixer(unpacked, a), other = mixerFast(unpacked, b)!;
    for (const state of [{ sky: [9e3, 1e4, 1.2e4], clear: 0.7, sun: [8e4, 7e4, 6e4], hour: 10.2, lamps: 0.4 }, { sky: [2e4, 2e4, 2e4], clear: 0, sun: [0, 0, 0], hour: 9, lamps: 0 }, { sky: [0, 0, 0], sun: [0, 0, 0], hour: 22, lamps: 1 }] as const) {
      const blend = blendOf(header, state);
      one(blend); other(blend);
      let worst = 0, turned = 0;
      for (const [x, y] of [[a.map, b.map], [a.ground, b.ground], ...a.vertices.map((v, i) => [v, b.vertices[i]!] as const)] as const) x.forEach((v, i) => { worst = Math.max(worst, Math.abs(number(v) - number(y[i]!)) / (number(v) + 1)); });
      a.bent.forEach((v, i) => { turned = Math.max(turned, Math.abs(v - b.bent[i]!)); });
      expect(worst).toBeLessThan(1 / 255);
      expect(turned).toBeLessThanOrEqual(1);
    }
  }, 60_000);

  it('is refused when it is damaged', async () => {
    const home = plan(build, [lamp('pendant', [2, 1.5, 1.5], 800)]), file = packLight(home, await bakeLight(home, once)), start = 4 + new DataView(file.buffer).getUint32(0, true);
    for (const place of [0.02, 0.3, 0.7]) { const broken = file.slice(); broken[start + Math.floor((file.length - start) * place)]! ^= 0x5a; expect(readLight(broken, home)).toBeNull(); }
    expect(readLight(file.subarray(0, file.length >> 1), home)).toBeNull();
    const header = JSON.parse(new TextDecoder().decode(file.subarray(4, start))) as LightHeader, older = new TextEncoder().encode(JSON.stringify({ ...header, version: 3 })), old = new Uint8Array(4 + older.length);
    new DataView(old.buffer).setUint32(0, older.length, true); old.set(older, 4);
    expect(readLight(old, home)).toBeNull();
  }, 60_000);

  it('is refused by a home that has changed', async () => {
    const home = plan(build), file = packLight(home, await bakeLight(home, once)), moved = plan((b) => { build(b); b.box(b.batch('room', half), [2, 0, 2], [2.5, 0.5, 2.5]); });
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(gzipSync(file))));
    expect(await loadLight('light', home)).not.toBeNull();
    expect(await loadLight('light', moved)).toBeNull();
    expect(gunzipSync(gzipSync(file)).equals(file)).toBe(true);
  }, 60_000);
});
