import { PlaneNoise, seeded } from '../scene/noise';

/** What one grid of a land is made of, told before water runs over it. Its cells grow outward from the middle. */
export interface Grid {
  /** Cells along one side. */ n: number;
  /** For each along a side: its place and its width in metres, and where it lies on the grid before, in cells of that one. */ at: Float64Array; wide: Float64Array; cells: Float64Array;
  /** For each cell: 1 where its height is held, as water leaves the land there, and else 0; and the height it is held at. */ held: Uint8Array; h: Float64Array;
  /** For each that is not held: how much it rises against the water, the steepest it stands before it slides, and how soft it is, from 0 for bare rock to 1 for deep soil. */ rises: Float64Array; steep: Float64Array; soft: Float64Array;
}
/** Tells what a grid is made of. The grid before it has `before` cells along one side; the first has none before it. */
export type Tell = (grid: Grid, before: number) => void;
/** From coarse to fine: cells along one side, how often water runs over them, and how often their soil creeps then. */
export type Steps = readonly (readonly [n: number, rounds: number, creeps: number])[];

/** The least that a river falls, in metres per metre. */
const LEAST = 0.004;
/** Share of the balance between lift and water that one round brings. */
const ROUND = 1.6;

/** The height at a place that is given in cells of a grid of `n` by `n`: through its corners, without an edge at any of them. */
export function through(of: Float32Array, n: number, u: number, v: number): number {
  const i = Math.min(n - 3, Math.max(1, Math.floor(u))), j = Math.min(n - 3, Math.max(1, Math.floor(v))), s = Math.min(1, Math.max(0, u - i)), t = Math.min(1, Math.max(0, v - j));
  const s0 = ((2 - s) * s - 1) * s / 2, s1 = ((3 * s - 5) * s * s + 2) / 2, s2 = ((4 - 3 * s) * s + 1) * s / 2, s3 = (s - 1) * s * s / 2, row = (o: number): number => of[o - 1]! * s0 + of[o]! * s1 + of[o + 1]! * s2 + of[o + 2]! * s3, o = j * n + i;
  return row(o - n) * ((2 - t) * t - 1) * t / 2 + row(o) * ((3 * t - 5) * t * t + 2) / 2 + row(o + n) * ((4 - 3 * t) * t + 1) * t / 2 + row(o + 2 * n) * (t - 1) * t * t / 2;
}

/** A grid with everything that water needs to know: beside what it was told, square metres of each cell, how readily it takes water in, and its rock and soil, no two of them the same. */
interface Land { n: number; at: Float64Array; h: Float64Array; held: Uint8Array; lift: Float32Array; stands: Float32Array; soil: Float32Array; area: Float32Array; tilt: Float32Array }

/** Lets water shape a land on one grid after another, and returns the heights of the last. `fastRivers.ts` does the same in WebAssembly, to the last bit. */
export function flowPlain(steps: Steps, seed: number, tell: Tell): Float32Array {
  const noise = new PlaneNoise(seed), random = seeded(seed);
  let last = new Float32Array(0), before = 0;
  for (const [n, rounds, creeps] of steps) {
    const count = n * n, along = (): Float64Array => new Float64Array(n), each = (): Float64Array => new Float64Array(count), grid: Grid = { n, at: along(), wide: along(), cells: along(), held: new Uint8Array(count), h: each(), rises: each(), steep: each(), soft: each() };
    tell(grid, before);
    const land = laid(grid, last, before, noise, random);
    run(land, rounds);
    for (let k = 0; k < creeps; k++) creep(land);
    last = Float32Array.from(land.h); before = n;
  }
  return last;
}

/** Brings the heights over from the grid before. No two places are of the same rock: without that, rivers would run along the grid. */
function laid({ n, at, wide, cells, held, h, rises, steep, soft }: Grid, last: Float32Array, before: number, noise: PlaneNoise, random: () => number): Land {
  const count = n * n, each = (): Float32Array => new Float32Array(count), lift = each(), stands = each(), soil = each(), area = each(), tilt = each();
  for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) {
    area[o] = wide[i]! * wide[j]!;
    if (held[o]) continue;
    const a = at[i]!, b = at[j]!;
    lift[o] = rises[o]! * (0.5 + noise.value(a / 610 + 3, b / 610) * 0.65 + noise.value(a / 170, b / 170 + 40) * 0.35);
    stands[o] = steep[o]! * (0.8 + random() * 0.4);
    soil[o] = soft[o]! * 0.5;
    h[o] = (before ? through(last, before, cells[i]!, cells[j]!) : 60 * noise.fbm(a / 1400, b / 1400 + 9, 3)) + random() * Math.min(wide[i]!, wide[j]!) * (before ? 0.07 : 0.3);
  }
  // With nothing to hold it, the land is held along its edge.
  if (!held.includes(1)) for (let i = 0; i < n; i++) for (const o of [i, count - 1 - i, i * n, i * n + n - 1]) { held[o] = 1; h[o] = 0; }
  for (let o = 0; o < count; o++) tilt[o] = 0.7 + random() * 0.6;
  return { n, at, h, held, lift, stands, soil, area, tilt };
}

/** Runs water over the land so many times. */
function run(land: Land, rounds: number): void {
  const { n, at, h, lift, stands, held, area, tilt } = land, count = n * n, to = new Int32Array(count), order = new Int32Array(count), flow = new Float32Array(count), head = new Int32Array(count), next = new Int32Array(count), away = new Float32Array(count);
  // One over the metres to the next cell along either axis, and across to the next row on both sides.
  const along = Float32Array.from({ length: n }, (_, i) => (i + 1 < n ? 1 / (at[i + 1]! - at[i]!) : 0)), slant = new Float32Array(count);
  for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) slant[j * n + i] = 1 / Math.hypot(at[i + 1]! - at[i]!, at[j + 1]! - at[j]!);
  flood(land, to);
  for (let o = 0; o < count; o++) { const r = to[o]!; if (r !== o) away[o] = 1 / Math.hypot(at[o % n]! - at[r % n]!, at[(o / n) | 0]! - at[(r / n) | 0]!); }
  for (let round = 0; round < rounds; round++) {
    // Every cell drains into the neighbour that lies steepest below it. After the first round none lies in a hollow any more.
    if (round > 0) for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) {
      if (held[o]) continue;
      const y = h[o]!, west = i > 0, east = i + 1 < n;
      let steepest = 0, best = to[o]!, far = away[o]!;
      const look = (k: number, per: number): void => { const s = (y - h[k]!) * per * tilt[k]!; if (s > steepest) { steepest = s; best = k; far = per; } };
      if (west) look(o - 1, along[i - 1]!);
      if (east) look(o + 1, along[i]!);
      if (j > 0) { look(o - n, along[j - 1]!); if (west) look(o - n - 1, slant[o - n - 1]!); if (east) look(o - n + 1, slant[o - n]!); }
      if (j + 1 < n) { look(o + n, along[j]!); if (west) look(o + n - 1, slant[o - 1]!); if (east) look(o + n + 1, slant[o]!); }
      to[o] = best; away[o] = far;
    }
    // Whoever drains into a cell comes after it: first all that drain nowhere, then those that drain into them, each in the order of their numbers.
    head.fill(-1);
    let end = 0;
    for (let o = count - 1; o >= 0; o--) { const r = to[o]!; if (r !== o) { next[o] = head[r]!; head[r] = o; } }
    for (let o = 0; o < count; o++) if (to[o] === o) order[end++] = o;
    for (let k = 0; k < end; k++) for (let c = head[order[k]!]!; c >= 0; c = next[c]!) order[end++] = c;
    flow.set(area);
    for (let k = end - 1; k >= 0; k--) { const o = order[k]!, r = to[o]!; if (r !== o) flow[r]! += flow[o]!; }
    for (let k = 0; k < end; k++) {
      const o = order[k]!, r = to[o]!;
      if (r === o) continue;
      const f = ROUND * Math.sqrt(flow[o]!) * away[o]!, low = h[r]!;
      // Hollows fill up: were one left, the water in it would go round in a circle.
      h[o] = Math.min(Math.max((h[o]! + ROUND * lift[o]! + f * low) / (1 + f), low + LEAST / away[o]!), low + stands[o]! / away[o]!);
    }
  }
}

/** Heights that are told apart while water finds its way out. */
const STEPS = 2048;
/** Finds a way out for the water of every cell, over the lowest rim where it lies in a hollow. */
function flood({ n, h, held }: Land, to: Int32Array): void {
  const count = n * n, heads = new Int32Array(STEPS).fill(-1), next = new Int32Array(count), seen = new Uint8Array(count);
  let least = Infinity, most = -Infinity;
  for (let o = 0; o < count; o++) { if (h[o]! < least) least = h[o]!; if (h[o]! > most) most = h[o]!; }
  const per = (STEPS - 1) / Math.max(1e-6, most - least), put = (o: number, at: number): void => { next[o] = heads[at]!; heads[at] = o; };
  for (let o = 0; o < count; o++) if (held[o]) { seen[o] = 1; to[o] = o; put(o, Math.floor((h[o]! - least) * per)); }
  for (let s = 0; s < STEPS; s++) for (let o = heads[s]!; o >= 0; o = heads[s]!) {
    heads[s] = next[o]!;
    const i = o % n, j = (o / n) | 0;
    for (let q = Math.max(0, j - 1); q <= Math.min(n - 1, j + 1); q++) for (let p = Math.max(0, i - 1); p <= Math.min(n - 1, i + 1); p++) {
      const k = q * n + p;
      if (seen[k]) continue;
      seen[k] = 1; to[k] = o; put(k, Math.max(s, Math.floor((h[k]! - least) * per)));
    }
  }
}

/** Creep of the soil: every cell moves toward the mean of its neighbours, as far as its soil lets it. */
function creep({ n, h, soil }: Land): void {
  const old = h.slice();
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const o = j * n + i, k = soil[o]!; if (k > 0) h[o] = old[o]! * (1 - k) + (old[o - 1]! + old[o + 1]! + old[o - n]! + old[o + n]!) * 0.25 * k; }
}
