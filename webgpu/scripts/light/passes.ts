import { DAY, DECK, HOURS, LAMP_SIZE, LAMPS, PARTS, SUN, WINDOW, type Scene } from './scene';
import { enter, layOut, type Hall } from './rays';
import { CELLS, SIZE, skiesAt } from './sky';
import { obstacleLists } from './tracer';

export interface Effort {
  /** Rays a point keeps for all bounces, and how often light bounces along them. */ kept: number; bounces: number;
  /** Rays of its last look around. */ last: number;
}
/** What the passes read and write, as views of the memory that all threads share. */
export interface Work {
  scene: Scene; hall: Hall;
  /** Per point: rays that met the back of something or stopped at once, of 255. Later 255 for points that take their light from a neighbor. */ blind: Uint8Array;
  /** Per point: rays that ended within an arm's length, of 255. */ closed: Uint8Array;
  /** The point whose light is read for a point: its own, or a neighbor's. */ stand: Int32Array; /** Where each point is, which starts as `scene.at`. */ place: Float32Array;
  /** Light straight from its sources, and where the bounces start from. */ direct: Float32Array; light: Float32Array;
  /** Light gathered in the last look, and how far off it may be: for day and lamps as gray, then for the other parts. */ out: Float32Array; noise: Float32Array;
  /** Per point: sums of the ways that daylight and lamplight came from, weighted by their light. */ ways: Float32Array;
}
export const PASSES = ['look', 'shine', 'bounce', 'gather'] as const;
export type Pass = (typeof PASSES)[number];
export const WAYS = 6, NOISES = 12;

const GOLDEN = 2.399963229728653;
/** Of 32 shares of the rays of a point, at least this many are spread over its whole view; the rest is aimed at windows. */
const SHARES = 32, EVENLY = 16;
/** Rays spread evenly over a hemisphere, as the kernel takes them: how far out on its level disc, and the way there; once for each number of shares. They follow each other from near to near. */
function spirals(count: number): number[] {
  return Array.from({ length: SHARES - EVENLY + 1 }, (_, more) => {
    const many = count / SHARES * (EVENLY + more);
    return Array.from({ length: count }, (__, i) => {
      const turn = i * GOLDEN, r = Math.sqrt(i / many) * 8, x = Math.floor(r * Math.cos(turn) + 8), y = Math.floor(r * Math.sin(turn) + 8);
      return { ray: [i, Math.cos(turn), Math.sin(turn), 0], key: i < many ? x * 16 + (x & 1 ? 15 - y : y) : Infinity };
    }).sort((a, b) => a.key - b.key || 0).flatMap(({ ray }) => ray);
  }).flat();
}

/** Bytes that compiled code can reach, less some for the home itself, and those that a point takes besides its rays. */
const REACH = 4.0e9, POINT = 560;
/** Rays that so many points can keep at most: a home among a whole block of others has too many points for all of them. */
const roomFor = (points: number): number => Math.max(SHARES, Math.floor((REACH / Math.max(1, points) - POINT) / 4 / SHARES) * SHARES);
export function prepare(scene: Scene, effort: Effort, threads: number): Work {
  const n = scene.points, [kept, last] = [Math.min(effort.kept, roomFor(n)), effort.last].map((rays) => Math.ceil(rays / SHARES) * SHARES) as [number, number], { open, sky, unseen, suns, albedo, glow, grid } = scene, skies = skiesAt(HOURS), one = open * PARTS, light = n * PARTS * 4;
  // Light a point gives back, in the order of the parts, then what it gives off.
  const skin = new Float32Array(n * PARTS);
  for (let p = 0, o = 0; p < n; p++, o += PARTS) {
    const r = albedo[p * 3]!, g = albedo[p * 3 + 1]!, b = albedo[p * 3 + 2]!;
    skin.set([r, g, b, r, g, b, 0.45 * r + 0.5 * g + 0.05 * b, 0.2126 * r + 0.7152 * g + 0.0722 * b, 0, 0, 0, glow[p * 3]!, glow[p * 3 + 1]!, glow[p * 3 + 2]!], o);
  }
  const hall = layOut({
    ...obstacleLists(scene), places: scene.places, at: scene.at, facing: scene.facing, marks: scene.marks, skin, texels: scene.texels, lamps: scene.lamps, suns, curves: scene.curves, kinds: scene.kinds,
    ends: n * kept * 4, blind: n, stand: Int32Array.from({ length: n }, (_, p) => p), direct: light, light0: light, light1: light, out: light, noise: n * NOISES * 4, ways: n * WAYS * 4,
    keptRays: Float32Array.from(spirals(kept)), lastRays: Float32Array.from(spirals(last)), windows: scene.windows, aims: n * 32, closed: n,
  }, { width: scene.width, columns: grid.columns, rows: grid.rows, x: grid.x, z: grid.z, step: grid.step, ground: scene.ground, crowned: scene.crowned, open, sky, unseen, lampCount: scene.lamps.length / LAMP_SIZE, windowCount: scene.windows.length / WINDOW, kept, last, around: SIZE.around, up: SIZE.up }, threads);
  const floats = (name: 'direct' | 'light0' | 'out' | 'noise' | 'ways', size: number): Float32Array => new Float32Array(hall.memory.buffer, hall.places[name], n * size), direct = floats('direct', PARTS);
  // Level ground in the open, and the sky.
  direct.fill(1, one + DAY, one + LAMPS); direct[one + DECK] = 1;
  for (let h = 0; h < HOURS.length; h++) direct[one + SUN + h] = Math.max(0, suns[h * 3 + 1]!);
  for (let c = 0; c < CELLS; c++) { const o = (sky + c) * PARTS; direct.set(skies.clear.subarray(c * 3, c * 3 + 3), o + DAY); direct[o + DECK] = skies.deck[c]!; for (let h = 0; h < HOURS.length; h++) direct[o + SUN + h] = skies.hours[h * CELLS + c]!; }
  return { scene, hall, blind: new Uint8Array(hall.memory.buffer, hall.places.blind, n), closed: new Uint8Array(hall.memory.buffer, hall.places.closed, n), stand: new Int32Array(hall.memory.buffer, hall.places.stand, n), place: new Float32Array(hall.memory.buffer, hall.places.at, n * 3), direct, light: floats('light0', PARTS), out: floats('out', PARTS), noise: floats('noise', NOISES), ways: floats('ways', WAYS) };
}

/** Works through ranges of points on one thread. */
export function baker(hall: Hall, thread: number): (pass: Pass, from: number, to: number, turn: number) => void {
  const kernel = enter(hall, thread);
  return (pass, from, to, turn) => kernel.run(PASSES.indexOf(pass), from, to, turn);
}
