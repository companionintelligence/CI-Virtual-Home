import type { Vec2 } from '../geometry/MeshBuilder';
import type { GrassPatch } from '../plan';

/**
 * Grass has no list of blades. The ground is divided into tiles, and everything a blade is (where it stands, how tall it is, which way it
 * bends) is a hash of its tile and its number, worked out in the vertex shader. A blade is therefore the same whenever its tile is seen.
 */

/** Integer hash by Chris Wellons (lowbias32, public domain). The shader runs the same steps. */
export function hashU(x: number): number {
  x = Math.imul(x ^ x >>> 16, 0x7feb352d);
  x = Math.imul(x ^ x >>> 15, 0x846ca68b);
  return (x ^ x >>> 16) >>> 0;
}
export const hashF = (x: number): number => (hashU(x) & 0xffffff) / 0x1000000;
export const cellKey = (x: number, z: number, seed: number): number => hashU(Math.imul(x, 73856093) + Math.imul(z, 19349663) ^ seed);
/** Seed of the noise that both blades and ground read, so that a dry patch is dry in both. */
export const PATCH_SEED = 0x5bd1e995;
const lattice = (x: number, z: number): number => hashF(cellKey(x, z, PATCH_SEED));
const patchNoise = (x: number, z: number): number => {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), a = lattice(ix, iz), b = lattice(ix + 1, iz), c = lattice(ix, iz + 1), d = lattice(ix + 1, iz + 1);
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
};
/** How a lawn varies from place to place, 0-1: dry where it is high. */
export const patchiness = (x: number, z: number): number => patchNoise(x * 0.42, z * 0.42) * 0.62 + patchNoise(x * 1.7 + 11.3, z * 1.7 + 11.3) * 0.38;

/** How a lawn is laid out and thins out with distance. Lengths are metres. */
export interface Sward {
  /** Side of a tile. */ tile: number; /** Blades of one instance. */ chunk: number;
  /** Blades on a square metre close by. */ density: number; /** Width of a blade at its foot. */ width: number;
  /** Distance up to which all blades are there, and at which the last is gone. */ full: number; reach: number;
  /** Distance up to which blades bend in steps instead of standing as single triangles. */ near: number; /** Rows of a near blade and of a far one. */ rows: readonly [number, number];
}
/** `density` is the tier's share. Fewer blades are wider, so the ground is covered alike. */
export const sward = (density: number): Sward => ({ tile: 1, chunk: 64, density: 5000 * density ** 0.85, width: 0.0042 * (1.6 / density) ** 0.35, full: 2.5, reach: 6.5 + 6 * density, near: 3.2, rows: [2, 1] });

/**
 * How tall grass is laid out: in tufts, each a fan of fine blades close by. From `near` on a tuft is a picture of one on a card, which
 * keeps its blades as fine as they are; the last of those is gone at `reach`.
 */
export interface Tufts { tile: number; /** Tufts on a tile, and blades of a tuft. */ count: number; blades: number; /** Blades of one instance, and cards of one. */ chunk: number; cards: number; rows: number; full: number; near: number; reach: number }
export const tufts = (density: number): Tufts => ({ tile: 1.6, count: 24, blades: 4 * Math.round(3 + 10 * density ** 0.6), chunk: 32, cards: 8, rows: 4, full: 2.2 + density, near: 2.6 + 4.6 * density ** 0.8, reach: 14 + 28 * density ** 0.6 });
/** Distances over which blades give way to cards, as shares of `near`. Cards come first, so there is never less grass in between. */
export const HANDOVER = { blades: [0.68, 1], cards: [0.55, 0.85] } as const;
/** Share of `reach` from which on tufts leave one by one, the last-numbered first. */
export const LEAVING = 0.45;
/** Instances of blades and of cards that a tile needs whose nearest point is this far away. `full` may be less than usual where the budget is short, and then cards take over sooner. */
export const tuftsAt = (t: Tufts, full: number, distance: number): [blades: number, cards: number] => {
  const { tile, count, blades, chunk, cards, reach } = t, near = t.near * Math.min(1, full / t.full), thin = Math.min(1, full / Math.max(distance, 1e-3)) ** 2, left = Math.min(1, (reach - distance) / (reach * (1 - LEAVING)) * (1 + SHRINK));
  return [distance >= near ? 0 : Math.ceil(count * blades * Math.min(1, thin * (1 + SHRINK)) / chunk), left <= 0 || distance + tile * 1.5 < near * HANDOVER.cards[0] ? 0 : Math.ceil(count * left / cards)];
};

/** Share of the blades that stand at a distance. Those left are wider by the root of what went, so each stays as wide on screen. */
export const shareAt = ({ full, reach }: Sward, distance: number): number => { const thin = Math.min(1, full / Math.max(distance, 1e-3)) ** 2, end = Math.min(1, Math.max(0, (reach - distance) / (reach * 0.45))); return thin * end; };
export const bladesOf = ({ tile, density, chunk }: Sward): number => Math.ceil(density * tile * tile / chunk) * chunk;
/** Blades on their way out, as a share of those that stand: each shrinks into the ground instead of vanishing. */
export const SHRINK = 0.35;
/** The least of `full` that a short budget leaves, and how much wider than usual its blades get at most. */
export const LEAST = 0.12, WIDEST = 2.5;
/** Instances a tile needs when its nearest point is this far away. */
export const chunksAt = (s: Sward, distance: number): number => Math.ceil(bladesOf(s) * Math.min(1, shareAt(s, distance) * (1 + SHRINK)) / s.chunk);

/** Where grass grows, as an image: whether it does, the height of the ground, the height of the blades, and their kind with half their density as the fraction. */
export interface GrassMask { x: number; z: number; /** Metres of a texel. */ texel: number; w: number; h: number; data: Float32Array }
export const KINDS = { lawn: 0, meadow: 1, ornamental: 2, reed: 3 } as const satisfies Record<GrassPatch['kind'], number>;

/** Share of each texel inside an outline, by the length of thin strips across it. */
function cover(outline: readonly Vec2[], { x, z, texel, w, h }: GrassMask): { x0: number; z0: number; w: number; h: number; share: Float32Array } {
  const xs = outline.map((p) => (p[0] - x) / texel), zs = outline.map((p) => (p[1] - z) / texel), x0 = Math.max(0, Math.floor(Math.min(...xs)) - 2), x1 = Math.min(w, Math.ceil(Math.max(...xs)) + 2), z0 = Math.max(0, Math.floor(Math.min(...zs)) - 2), z1 = Math.min(h, Math.ceil(Math.max(...zs)) + 2), wide = Math.max(0, x1 - x0), high = Math.max(0, z1 - z0), share = new Float32Array(wide * high), STRIPS = 4;
  for (let j = 0; j < high * STRIPS; j++) {
    const line = z0 + (j + 0.5) / STRIPS, row = Math.floor(j / STRIPS) * wide, cuts: number[] = [];
    for (let i = 0, k = outline.length - 1; i < outline.length; k = i++) if (zs[i]! > line !== zs[k]! > line) cuts.push(xs[k]! + (line - zs[k]!) / (zs[i]! - zs[k]!) * (xs[i]! - xs[k]!));
    cuts.sort((a, b) => a - b);
    for (let c = 0; c + 1 < cuts.length; c += 2) {
      const a = Math.max(0, cuts[c]! - x0), b = Math.min(wide, cuts[c + 1]! - x0);
      for (let i = Math.floor(a); i < b; i++) share[row + i]! += (Math.min(b, i + 1) - Math.max(a, i)) / STRIPS;
    }
  }
  return { x0, z0, w: wide, h: high, share };
}
/** The mask of some patches, at most `most` texels along a side, with edges about 10 cm soft. `ground` gives the height where a patch names none. */
export function grassMask(patches: readonly GrassPatch[], ground: (x: number, z: number) => number, most: number, around: { x: number; z: number; reach: number }): GrassMask {
  const points = patches.flatMap((p) => p.outline), clamp = (v: number, c: number): number => Math.min(c + around.reach, Math.max(c - around.reach, v));
  const x0 = clamp(Math.min(...points.map((p) => p[0])), around.x) - 0.3, x1 = clamp(Math.max(...points.map((p) => p[0])), around.x) + 0.3, z0 = clamp(Math.min(...points.map((p) => p[1])), around.z) - 0.3, z1 = clamp(Math.max(...points.map((p) => p[1])), around.z) + 0.3;
  const texel = Math.max(0.07, Math.max(x1 - x0, z1 - z0) / most), w = Math.max(2, Math.ceil((x1 - x0) / texel)), h = Math.max(2, Math.ceil((z1 - z0) / texel)), mask: GrassMask = { x: x0, z: z0, texel, w, h, data: new Float32Array(w * h * 4) }, { data } = mask;
  for (const { outline, holes, y, height, density, kind } of patches) {
    const area = cover(outline, mask);
    if (area.w === 0 || area.h === 0) continue;
    for (const hole of holes) {
      const cut = cover(hole, mask);
      for (let j = Math.max(cut.z0, area.z0); j < Math.min(cut.z0 + cut.h, area.z0 + area.h); j++) for (let i = Math.max(cut.x0, area.x0); i < Math.min(cut.x0 + cut.w, area.x0 + area.w); i++) area.share[(j - area.z0) * area.w + i - area.x0]! *= 1 - Math.min(1, cut.share[(j - cut.z0) * cut.w + i - cut.x0]!);
    }
    // The ground is smooth: its height is taken every 40 cm and read off between.
    const step = Math.max(1, Math.round(0.4 / texel)), gw = Math.ceil(area.w / step) + 1, heights = y === undefined ? Float32Array.from({ length: gw * (Math.ceil(area.h / step) + 1) }, (_, n) => ground(x0 + (area.x0 + n % gw * step + 0.5) * texel, z0 + (area.z0 + Math.floor(n / gw) * step + 0.5) * texel)) : null;
    const at = (i: number, j: number): number => { if (!heights) return y!; const u = i / step, v = j / step, a = Math.floor(u), b = Math.floor(v), o = b * gw + a, s = u - a, t = v - b; return (heights[o]! * (1 - s) + heights[o + 1]! * s) * (1 - t) + (heights[o + gw]! * (1 - s) + heights[o + gw + 1]! * s) * t; };
    for (let j = 0; j < area.h; j++) for (let i = 0; i < area.w; i++) {
      const share = Math.min(1, area.share[j * area.w + i]!), o = ((j + area.z0) * w + i + area.x0) * 4;
      // All but the share reaches a little past the edge, where blades still read it.
      if (share > data[o]! || data[o + 2] === 0) { data[o] = Math.max(share, data[o]!); data[o + 1] = at(i, j); data[o + 2] = height; data[o + 3] = KINDS[kind] + Math.min(0.99, density / 2); }
    }
  }
  soften(mask, Math.max(1, Math.round(0.05 / texel)));
  return mask;
}
/** Blurs how much grass there is, `times` texels each way. */
function soften({ data, w, h }: GrassMask, times: number): void {
  const line = new Float32Array(Math.max(w, h) + 2);
  for (let t = 0; t < times; t++) for (const [count, length, stride, step] of [[h, w, w, 1], [w, h, 1, w]] as const) for (let c = 0; c < count; c++) {
    for (let i = 0; i < length; i++) line[i + 1] = data[(c * stride + i * step) * 4]!;
    line[0] = 0; line[length + 1] = 0;
    for (let i = 0; i < length; i++) data[(c * stride + i * step) * 4] = line[i]! * 0.25 + line[i + 1]! * 0.5 + line[i + 2]! * 0.25;
  }
}

/** A tile with grass on it. `y0`-`y1` is the range of its ground. */
export interface Tile { x: number; z: number; y0: number; y1: number; tall: number }
export function tilesOf({ x, z, texel, w, h, data }: GrassMask, tile: number): Tile[] {
  const tiles = new Map<number, Tile>();
  for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) {
    const o = (j * w + i) * 4;
    if (data[o]! < 0.02) continue;
    const tx = Math.floor((x + (i + 0.5) * texel) / tile), tz = Math.floor((z + (j + 0.5) * texel) / tile), key = (tx + 8192) * 16384 + tz, y = data[o + 1]!, known = tiles.get(key);
    if (known) { known.y0 = Math.min(known.y0, y); known.y1 = Math.max(known.y1, y); known.tall = Math.max(known.tall, data[o + 2]!); } else tiles.set(key, { x: tx, z: tz, y0: y, y1: y, tall: data[o + 2]! });
  }
  return [...tiles.values()];
}

/** Where blade or tuft `k` of a tile stands. Any first few are spread evenly over it, though never in rows: each is off its place by up to half of what lies between them. */
export function standsAt(s: { tile: number }, x: number, z: number, k: number, seed: number): Vec2 {
  const tile = cellKey(x, z, seed), key = hashU(tile ^ Math.imul(k, 0x9e3779b1)), apart = 0.9 / Math.sqrt(k + 1), fract = (v: number): number => v - Math.floor(v);
  return [(x + fract(k * SPREAD[0] + hashF(tile + 1) + (hashF(key + 1) - 0.5) * apart)) * s.tile, (z + fract(k * SPREAD[1] + hashF(tile + 2) + (hashF(key + 2) - 0.5) * apart)) * s.tile];
}
/** Steps of a sequence that fills a square evenly (the plastic number's). */
export const SPREAD = [0.7548776662, 0.569840291] as const;
