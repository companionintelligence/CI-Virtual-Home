import { PlaneNoise, seeded } from '../noise';

/** Fine structure too small for geometry: leaf veins, each kind of bark, the dense small leaves of a clipped plant, and what smooth bark and skin have. */
export const DETAIL_LAYERS = { leaf: 0, fissured: 1, banded: 2, ringed: 3, plain: 4, foliage: 5 } as const;
/**
 * Pictures of twigs with their leaves, of a round head of small flowers, of a single one, of a tuft of grass, of a piece of a palm frond, of a leaf shaped like a fan and of a twig in winter, cut out of the air by their alpha. A tree's
 * crown is made of cards that show one, so its leaves keep their real size and outline at any distance; the second version of each has more and smaller leaves, for the larger cards of the
 * coarser levels. The tuft belongs to the lawn.
 */
export const PICTURES = ['lobed', 'heart', 'palmate', 'oval', 'blossom', 'strand', 'sprig', 'garland', 'spire', 'plume', 'brush', 'head', 'flower', 'tuft', 'frond', 'fan', 'bare'] as const;
export type Picture = (typeof PICTURES)[number];
/** Those that have the color of the plant's blooms. */
export const BLOOMING: ReadonlySet<Picture> = new Set(['blossom', 'garland', 'spire', 'head', 'flower']);
export const FIRST_PICTURE = 6;
export const LAYERS = FIRST_PICTURE + PICTURES.length * 2, SIZE = 256;
export const pictureLayer = (picture: Picture, far: boolean): number => FIRST_PICTURE + PICTURES.indexOf(picture) * 2 + (far ? 1 : 0);

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const byte = (x: number): number => Math.min(255, Math.max(0, Math.round(x * 255)));

/** What a pattern sets for a point: brightness around 1, height, and streaks of a petal or how much light gets into bark. */
interface Texel { tone: number; height: number; extra: number }
type Pattern = (u: number, v: number, out: Texel) => void;
type Grid = (u: number, v: number) => number;

/** Value noise of `px` by `py` cells that repeats at the edges. */
const tiling = (noise: PlaneNoise, px: number, py: number): Grid => {
  const table = Float32Array.from({ length: px * py }, (_, i) => noise.value(i % px, Math.floor(i / px)));
  return (u, v) => {
    const x = u * px, y = v * py, ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), i = (ix % px + px) % px, k = (i + 1) % px, j = (iy % py + py) % py * px, l = (j + px) % (px * py);
    return (table[j + i]! * (1 - sx) + table[j + k]! * sx) * (1 - sy) + (table[l + i]! * (1 - sx) + table[l + k]! * sx) * sy;
  };
};

const leaf = (noise: PlaneNoise): Pattern => {
  const fine = tiling(noise, 24, 48), narrow = tiling(noise, 34, 2), wide = tiling(noise, 15, 3);
  return (u, v, out) => {
    const side = Math.abs(u - 0.5) * 2, rib = 1 - smooth(0.02, 0.07 - 0.04 * v, side), run = (v * 1.05 - side * 0.2) * 9 + 0.35, near = Math.abs(run - Math.round(run)), vein = (1 - smooth(0.03, 0.13, near)) * smooth(0, 0.08, v) * (1 - side * 0.6);
    out.tone = 0.95 + 0.42 * rib + 0.2 * vein * (1 - rib) + (fine(u, v) - 0.5) * 0.16; out.height = -0.9 * rib - 0.5 * vein; out.extra = 0.86 + 0.26 * (narrow(u, v) * 0.6 + wide(u + 0.027, v) * 0.4);
  };
};
/** Long rough plates side by side, cracked across here and there. The furrows between them are wide and deep where they run up the trunk; they meet and part again. */
const fissured = (noise: PlaneNoise): Pattern => {
  const COLUMNS = 12, ROWS = 3, STRETCH = 4.2, long = COLUMNS / ROWS, plates = Array.from({ length: COLUMNS * ROWS }, (_, k) => { const i = k % COLUMNS, j = Math.floor(k / COLUMNS), any = (n: number): number => noise.value(i * 3 + n * 40 + 7, j * 5 + n * 9 + 2); return { x: i + 0.5 + (any(0) - 0.5) * 0.7, y: (j + 0.5 + (i % 2 - 0.5) * 0.5 + (any(1) - 0.5) * 0.8) * long, tone: any(2) - 0.5 }; });
  const wander = tiling(noise, 6, 4), ragged = tiling(noise, 24, 17), depths = tiling(noise, 9, 6), fibers = tiling(noise, 72, 13), flakes = tiling(noise, 44, 27), slow = tiling(noise, 4, 3), dust = tiling(noise, 100, 80);
  return (u, v, out) => {
    const rag = ragged(u, v), flake = flakes(u, v), fiber = fibers(u, v), speck = dust(u, v), x = u * COLUMNS + (wander(u, v) - 0.5) * 1.3 + (rag - 0.5) * 0.5 + (flake - 0.5) * 0.26, y = v * COLUMNS + (wander(u + 0.31, v) - 0.5) * 1.4 + (rag - 0.5) * 0.5;
    // The two plates whose middles are nearest, with the measure stretched up the trunk, and how far it is to the line between them.
    const near = (Math.floor(x) + COLUMNS * 2) % COLUMNS, sites: { dx: number; dy: number; d: number; tone: number }[] = [];
    for (let k = -2; k <= 2; k++) for (let j = 0; j < ROWS; j++) {
      const p = plates[j * COLUMNS + (near + k + COLUMNS) % COLUMNS]!, i = Math.floor(x) + k, dx = p.x + i - (near + k + COLUMNS) % COLUMNS - x; let dy = p.y - y; dy -= Math.round(dy / COLUMNS) * COLUMNS;
      sites.push({ dx, dy, d: dx * dx + (dy / STRETCH) ** 2, tone: p.tone });
    }
    sites.sort((a, b) => a.d - b.d);
    const own = sites[0]!; let ridge = 1;
    for (let k = 1; k < 5; k++) {
      const other = sites[k]!, gx = other.dx - own.dx, gy = (other.dy - own.dy) / STRETCH ** 2, steep = Math.hypot(gx, gy), off = (other.d - own.d) / (2 * steep), across = Math.abs(gy) / steep, deep = depths(u + k * 0.13, v);
      ridge = Math.min(ridge, 1 - (1 - 0.5 * across) * (0.45 + 0.55 * deep) * (1 - Math.min(1, off / ((0.2 + 0.32 * deep) * (1 - 0.55 * across)))) ** 1.25);
    }
    out.tone = (0.3 + 0.72 * ridge) * (1 + own.tone * 0.2 * ridge) * (1 + (fiber - 0.5) * 0.4 + (speck - 0.5) * 0.22 + (flake - 0.5) * 0.3 + (slow(u, v) - 0.5) * 0.18);
    out.height = ridge * 5.5 + fiber * 1.5 + flake * 1.7 + speck * 0.35; out.extra = 0.32 + 0.68 * ridge;
  };
};
/** White bark with dark dashes across it and black scars where branches were, which show from across a garden. */
const banded = (noise: PlaneNoise): Pattern => {
  const dashes = tiling(noise, 6, 38), where = tiling(noise, 5, 9), scars = tiling(noise, 4, 5), ragged = tiling(noise, 21, 17), films = tiling(noise, 9, 30);
  return (u, v, out) => {
    const dash = smooth(0.64, 0.74, dashes(u, v)) * smooth(0.35, 0.6, where(u + 0.06, v)), scar = smooth(0.64, 0.71, scars(u + 0.175, v) * 0.72 + ragged(u, v) * 0.28), film = films(u, v);
    out.tone = (1.02 - 0.12 * film) * (1 - 0.82 * dash) * (1 - 0.9 * scar); out.height = -dash * 0.8 + scar * 1.4 + film * 0.4; out.extra = 1 - 0.3 * Math.max(dash, scar);
  };
};
/** The rings that fallen fronds leave. */
const ringed = (noise: PlaneNoise): Pattern => {
  const waves = tiling(noise, 5, 3), fine = tiling(noise, 36, 20);
  return (u, v, out) => {
    const y = v * 6 + (waves(u, v) - 0.5) * 0.6, t = y - Math.floor(y), lip = smooth(0, 0.16, t) * (1 - 0.55 * t), grain = fine(u, v);
    out.tone = 0.62 + 0.42 * lip + (grain - 0.5) * 0.34; out.height = lip * 4 + grain * 0.5; out.extra = 0.55 + 0.45 * smooth(0, 0.2, t);
  };
};

/** Hardly any relief: fine streaks along the stem and a slow change of tone. */
const plain = (noise: PlaneNoise): Pattern => {
  const streaks = tiling(noise, 40, 6), fine = tiling(noise, 60, 60), slow = tiling(noise, 5, 3);
  return (u, v, out) => { const grain = fine(u, v), streak = streaks(u, v); out.tone = 1 + (streak - 0.5) * 0.2 + (grain - 0.5) * 0.14 + (slow(u, v) - 0.5) * 0.22; out.height = streak * 0.5 + grain * 0.35; out.extra = 1; };
};

/** Leaves of a hedge laid over each other, seen from outside; gaps between them are deep and dark. */
function foliage(tone: Float32Array, height: Float32Array, extra: Float32Array): void {
  const random = seeded(61), depth = new Float32Array(SIZE * SIZE).fill(-1), wrap = (v: number): number => (v % SIZE + SIZE) % SIZE;
  tone.fill(0.35); height.fill(0);
  for (let i = 0; i < 1500; i++) {
    // The later a leaf comes, the nearer it lies to the surface.
    const lift = i / 1500, cx = random() * SIZE, cy = random() * SIZE, a = random() * 2 * Math.PI, long = 9 + random() * 4, wide = long * (0.46 + random() * 0.12), c = Math.cos(a), s = Math.sin(a), own = 0.62 + 0.4 * lift + random() * 0.3, tip = (random() - 0.35) * 0.34, roll = (random() - 0.5) * 0.4;
    for (let y = -Math.ceil(long); y <= long; y++) for (let x = -Math.ceil(long); x <= long; x++) {
      const u = (x * c + y * s) / long, v = (y * c - x * s) / wide, edge = (1 - u * u) * (1 - 0.25 * u);
      if (Math.abs(u) >= 1 || Math.abs(v) >= edge) continue;
      const o = wrap(Math.floor(cy) + y) * SIZE + wrap(Math.floor(cx) + x), rib = Math.abs(v) < 0.1 ? 1 : 0;
      depth[o] = lift; height[o] = lift * 3 + u * long * tip + v * wide * roll + (1 - Math.abs(v) / edge) * 0.9 - rib * 0.3; tone[o] = own * (1 + rib * 0.2 + Math.abs(v) * 0.06);
    }
  }
  let sum = 0;
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const o = y * SIZE + x;
    let near = 0;
    for (const [dx, dy] of [[-6, 0], [6, 0], [0, -6], [0, 6], [-4, -4], [4, -4], [-4, 4], [4, 4]] as const) near += depth[wrap(y + dy) * SIZE + wrap(x + dx)]!;
    extra[o] = 1 - Math.min(0.8, Math.max(0, near / 8 - depth[o]! + 0.04) * 1.5);
    sum += tone[o]! * (0.4 + 0.6 * extra[o]!);
  }
  const mean = sum / tone.length;
  for (let o = 0; o < tone.length; o++) tone[o]! /= mean;
}

/** Texels by their first layer. They are drawn once a session, here or in the nursery's worker. */
export const drawn = new Map<number, Uint8Array>();
/** Everything but the pictures: r = tone (halved), gb = slope of the surface along u and v, a = `extra` (halved). */
export function surfaceTexels(): Uint8Array {
  const known = drawn.get(0);
  if (known) return known;
  const noise = new PlaneNoise(271), n = SIZE * SIZE, out = new Uint8Array(n * 4 * FIRST_PICTURE), tone = new Float32Array(n), height = new Float32Array(n), extra = new Float32Array(n), texel: Texel = { tone: 1, height: 0, extra: 1 };
  [leaf, fissured, banded, ringed, plain, null].forEach((kind, layer) => {
    if (kind) { const pattern = kind(noise); for (let o = 0; o < n; o++) { pattern((o % SIZE + 0.5) / SIZE, (Math.floor(o / SIZE) + 0.5) / SIZE, texel); tone[o] = texel.tone; height[o] = texel.height; extra[o] = texel.extra; } } else foliage(tone, height, extra);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const o = y * SIZE + x, to = (layer * n + o) * 4, row = y * SIZE;
      out[to] = byte(tone[o]! / 2);
      out[to + 1] = byte(0.5 + (height[row + (x + 1) % SIZE]! - height[row + (x + SIZE - 1) % SIZE]!) * 0.25); out[to + 2] = byte(0.5 + (height[(y + 1) % SIZE * SIZE + x]! - height[(y + SIZE - 1) % SIZE * SIZE + x]!) * 0.25);
      out[to + 3] = byte(extra[o]! / 2);
    }
  });
  drawn.set(0, out);
  return out;
}

/**
 * The outline of a leaf as how far a point lies inside it: `u` runs along it from 0 to 1, `v` across in the same measure and never beyond
 * `half`. Its blade begins where its `stalk` ends, and has so many side `veins`; `rib` tells how far a point lies beside the nearest rib.
 */
interface Edge { half: number; stalk: number; veins: number; inside(u: number, v: number): number; rib?(u: number, v: number): number }
const even = (half: number, at: (u: number) => number): Edge => ({ half, stalk: 0, veins: 0, inside: (u, v) => at(u) - Math.abs(v) }), saw = (u: number, n: number): number => u * n - Math.floor(u * n);
/** A blade on a stalk. `at` is its half width along the blade, 0 at its foot and 1 at its tip. */
const blade = (half: number, stalk: number, veins: number, at: (s: number, v: number) => number): Edge => ({ half, stalk, veins, inside: (u, v) => Math.max(u < stalk + 0.04 ? 0.011 - Math.abs(v) : -1, at((u - stalk) / (1 - stalk), v) - Math.abs(v)) });
/** Direction and length of the points of a palmate leaf, and how long its stalk is. */
const POINTS = [[0, 0.9], [0.68, 0.8], [-0.7, 0.78], [1.36, 0.52], [-1.4, 0.5]].map(([a, long]) => ({ c: Math.cos(a!), s: Math.sin(a!), long: long! })), HAND = 0.16;
/** How far a point lies inside the nearest of them, and beside its rib. */
const pointed = (u: number, v: number): [depth: number, beside: number] => {
  const best: [number, number] = [u < HAND + 0.03 ? 0.01 - Math.abs(v) : -1, v];
  for (const { c, s, long } of POINTS) {
    const p = u - HAND, reach = long * (1 - HAND) * 1.08, t = (p * c + v * s) / reach, beside = v * c - p * s;
    if (t <= 0 || t >= 1) continue;
    const depth = reach * (0.2 * Math.sin(Math.PI * Math.min(1, 0.22 + 0.78 * t ** 0.9)) ** 0.9 + 0.008 * saw(t, 7)) - Math.abs(beside);
    if (depth > best[0]) { best[0] = depth; best[1] = beside; }
  }
  return best;
};
const OVAL = blade(0.25, 0.09, 6, (s) => (s < 0 ? -1 : 0.222 * Math.sin(Math.PI * s ** 0.88) ** 0.9 * (1 - 0.22 * s ** 5) + 0.004 * saw(s, 16))), PETAL = even(0.45, (u) => 0.44 * Math.sin(Math.PI * Math.min(1, 0.05 + u * 0.88)) ** 0.62 - (u > 0.9 ? (u - 0.9) * 1.4 : 0));
/** A broad petal of a hydrangea: four of them make a floret with rounded corners. */
const QUARTER = even(0.52, (u) => 0.5 * Math.sin(Math.PI * Math.min(1, 0.02 + u * 0.72)) ** 0.75 * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.62) / 0.38) ** 2)));
/** A blossom that has not opened yet. */
const BUD = even(0.3, (u) => 0.29 * Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.94) ** 0.8) ** 0.8);
/** Per picture: its leaf, and how long one is as a share of the near version; in the far one it is `FAR` of that. Needles would be thinner than a texel, and leaves would close up to a mat, so theirs shrink less. */
const FAR = 0.42, FAR_NEEDLES = 0.62, FAR_LEAVES = 0.7, LEAFED: ReadonlySet<Picture> = new Set(['heart', 'lobed', 'palmate', 'oval']);
/** How far a frond's rib runs up its picture; from there on only the last leaflets reach. And where in its picture a fan's stalk ends. */
export const RIB = 0.72, HUB = 0.32;
const DRAWN: Record<Exclude<Picture, 'tuft'>, { edge: Edge; share: number }> = {
  head: { edge: PETAL, share: 0.07 }, garland: { edge: PETAL, share: 0.09 }, spire: { edge: PETAL, share: 0.07 }, flower: { edge: even(0.17, (u) => 0.145 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.66)) ** 0.7 * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.8) / 0.2) ** 2))), share: 0.38 },
  plume: { edge: even(0.09, (u) => 0.08 * Math.min(1, 6 * u) * (1 - u * u) ** 0.7), share: 0.1 },
  brush: { edge: even(0.02, (u) => 0.0135 * Math.min(1, 9 * u) * (1 - u) ** 0.35), share: 0.3 },
  frond: { edge: even(0.019, (u) => 0.0175 * Math.min(1, 0.4 + 5 * u) * (1 - u ** 2.4) ** 0.8), share: 0.5 },
  // Segments that have grown together up to their middle.
  fan: { edge: even(0.056, (u) => (u < 0.5 ? 0.108 * u : 0.054 * (1 - ((u - 0.5) / 0.5) ** 1.4) ** 0.95)), share: 0.62 },
  // Its buds.
  bare: { edge: even(0.2, (u) => 0.19 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.9) ** 0.8)), share: 0.022 },
  sprig: { edge: even(0.13, (u) => 0.118 * Math.sin(Math.PI * u ** 0.9) ** 0.85), share: 0.155 },
  oval: { edge: OVAL, share: 0.14 }, blossom: { edge: OVAL, share: 0.13 }, strand: { edge: even(0.11, (u) => 0.1 * Math.sin(Math.PI * u ** 0.8)), share: 0.2 },
  // Round lobes reach back on both sides of the stalk, and the tip is drawn out.
  heart: { share: 0.14, edge: blade(0.38, 0.22, 5, (s, v) => (s < -0.13 || Math.abs(v) < (0.02 - s) * 0.5 ? -1 : 0.355 * Math.sin(Math.PI * Math.min(1, (s + 0.13) / 1.13) ** 0.6) ** 0.72 * (1 - 0.38 * Math.max(0, s) ** 3) + 0.007 * saw(s, 12))) },
  // Widest past its middle, with round lobes that point forward and do not quite face each other.
  lobed: { share: 0.155, edge: blade(0.31, 0.07, 5, (s, v) => (s < 0 ? -1 : 0.3 * Math.sin(Math.PI * (0.07 + 0.88 * s ** 1.2)) ** 0.85 * (0.5 + 0.5 * Math.abs(Math.sin(Math.PI * ((s - Math.abs(v) * 0.5) * 4.7 + (v > 0 ? 0.12 : 0.34)))) ** 0.6))) },
  palmate: { share: 0.15, edge: { half: 0.6, stalk: HAND, veins: 0, inside: (u, v) => pointed(u, v)[0], rib: (u, v) => pointed(u, v)[1] } },
};
/** How long the leaf of a picture is as a share of the card that shows its near version. */
export const leafShare = (picture: Exclude<Picture, 'tuft'>): number => DRAWN[picture].share;

/** One picture as RGBA texels, the foot of its twig at the middle of its lower edge: r = tone (halved), gb = slope, a = coverage. */
export function pictureTexels(name: Picture, far: boolean): Uint8Array {
  const layer = pictureLayer(name, far), known = drawn.get(layer);
  if (known) return known;
  const random = seeded(layer * 977 + 5), n = SIZE * SIZE, covered = new Float32Array(n), outline = new Float32Array(n), tone = new Float32Array(n), slopeX = new Float32Array(n), slopeY = new Float32Array(n), span = (a: number, b: number): number => a + (b - a) * random(), size = !far ? 1 : name === 'plume' || name === 'brush' ? FAR_NEEDLES : LEAFED.has(name) ? FAR_LEAVES : FAR, RIM = 0.13;
  /**
   * Lays a leaf over what is there, its foot at (x, y), turned `a` from straight up. It is kept short of the edge of the picture. Its blade
   * rises from the rib, bulges between the side veins and turns down at the margin. The alpha falls off over a few texels, so that the
   * outline stays smooth where the picture is seen larger than it is. A plain one lies flat, is `round` like a twig, or a `petal` that turns down along its margin.
   */
  const lay = ({ half, stalk, veins, inside, rib: beside }: Edge, x: number, y: number, a: number, wanted: number, own: number, plain: boolean | 'round' | 'petal' = false, slope: readonly [number, number] = [0, 0]): void => {
    const c = Math.cos(a), s = Math.sin(a), w = half * Math.abs(c), h = half * Math.abs(s), long = Math.min(wanted, (x - 0.01) / (Math.max(0, -s) + w), (0.99 - x) / (Math.max(0, s) + w), c < 0 ? (y - 0.01) / (h - c) : Infinity, (0.99 - y) / (Math.max(0, c) + h));
    if (long < wanted * 0.5) return;
    const pitch = span(-0.55, 0.4), roll = span(-0.5, 0.5), clamp = (v: number): number => Math.min(SIZE - 1, Math.max(0, Math.round(v * SIZE))), reach = (half + RIM) * long, sharp = long * SIZE, soft = half * sharp > 5 ? 3 : 1, step = veins > 0 ? sharp * (1 - stalk) / veins : 0, ribbed = Math.min(1, Math.max(0, step / 3 - 1));
    const x0 = clamp(x + Math.min(0, s * long) - reach), x1 = clamp(x + Math.max(0, s * long) + reach), y0 = clamp(y + Math.min(0, c * long) - reach), y1 = clamp(y + Math.max(0, c * long) + reach);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = (i + 0.5) / SIZE - x, dy = (j + 0.5) / SIZE - y, u = (dx * s + dy * c) / long, v = (dx * c - dy * s) / long;
      if (u <= 0 || u >= 1 || Math.abs(v) > half + RIM) continue;
      const depth = inside(u, v), o = j * SIZE + i, k = Math.min(1, depth * sharp + 0.5), near = Math.min(1, depth * sharp / soft + 0.5), under = covered[o]!;
      if (k <= 0) { if (depth > -RIM && under > 0) tone[o]! *= 1 - 0.34 * (1 + depth / RIM) ** 2; if (near <= 0 || under > 0) continue; }
      const along = (u - stalk) / (1 - stalk), apart = beside ? beside(u, v) : v, off = Math.abs(apart), side = Math.max(-1, Math.min(1, apart * sharp)), t = off / (off + Math.max(depth, 1e-3)), run = (along - off * 0.8) * veins + 0.4, from = run - Math.round(run), rib = plain ? 0 : Math.max(0, 1 - off * sharp / 1.15), vein = plain || along < 0.05 ? 0 : ribbed * Math.max(0, 1 - Math.abs(from) * step / 0.95) * (1 - 0.7 * t), bulge = plain ? 0 : ribbed * 0.2 * Math.sin(2 * Math.PI * from);
      const across = plain === 'round' ? Math.max(-1, Math.min(1, v / Math.max(1e-4, Math.abs(v) + depth))) * 0.9 : plain === 'petal' ? roll * 0.5 + v / half * 0.6 : plain ? roll : roll + side * (0.5 * (1 - t) ** 1.5 + 0.05 - 0.45 * t ** 3 - 0.6 * bulge), up = plain === 'petal' ? pitch * 0.5 + (u - 0.45) * 0.8 : plain ? pitch : pitch - 0.5 * (along - 0.35) + 0.8 * bulge, over = k <= 0 ? 1 : k / Math.max(1e-6, k + under * (1 - k));
      tone[o]! += (own * (plain === 'petal' ? 0.5 + 0.62 * u ** 0.7 : 0.88 + 0.2 * u) * (1 + 0.3 * rib + 0.15 * vein * (1 - rib)) - tone[o]!) * over; slopeX[o]! += (slope[0] + across * c + up * s - slopeX[o]!) * over; slopeY[o]! += (slope[1] + up * c - across * s - slopeY[o]!) * over;
      if (k > 0) covered[o]! += (1 - under) * k;
      outline[o] = Math.max(outline[o]!, near);
    }
  };
  /** A round bunch of `count` blossoms, the outer ones first, seen aslant and in the shade of those that lie over them. It is lighter by `up` toward the tip of its twig. */
  const bunch = (cx: number, cy: number, r: number, wide: number, count: number, from: number, own: number, up: number): void => {
    for (let f = 0; f < count; f++) {
      const out = Math.sqrt(1 - (f + 0.5) / count), b = f * 2.399963 + from, dx = Math.cos(b) * out, dy = Math.sin(b) * out, slope = [-dx * 0.75, -dy * 0.75] as const, half = wide * (1 - 0.2 * out), light = own * span(0.88, 1.1) * (1.08 - 0.42 * out + up * dy), turn = random() * 6.28;
      for (let p = 0; p < 5; p++) lay(PETAL, cx + dx * r, cy + dy * r, turn + p * 2 * Math.PI / 5 + span(-0.1, 0.1), half * span(0.9, 1.1), light * span(0.92, 1.08), 'petal', slope);
      lay({ half: 0.5, stalk: 0, veins: 0, inside: (u, v) => 0.5 - Math.hypot(u - 0.5, v) }, cx + dx * r, cy + dy * r - half * 0.16, 0, half * 0.32, light * 0.5, true, slope);
    }
  };
  /** A twig with leaves on both sides and one at its end. Later ones lie on top and in the light, which `order` says from 0 to 1. */
  const dressed = (kind: Exclude<Picture, 'tuft'>, x: number, y: number, a: number, long: number, leaves: number, order: number, bare = 0.12): void => {
    const { edge, share } = DRAWN[kind], thick = 0.0042 * size, blooms = kind === 'blossom', count = blooms ? Math.ceil(leaves / 2.4) : leaves;
    lay({ half: thick / long, stalk: 0, veins: 0, inside: (u, v) => thick * (1 - 0.7 * u) / long - Math.abs(v) }, x, y, a, long, blooms ? 0.56 : 0.42, 'round');
    for (let i = 0; i <= count; i++) {
      const last = i === count, t = last ? 1 : bare + (1 - bare) * (i + 0.5) / count, px = x + Math.sin(a) * long * t, py = y + Math.cos(a) * long * t, side = i % 2 ? 1 : -1, own = LEAFED.has(kind) ? span(0.8, 1.2) * (0.46 + 0.7 * order + 0.14 * t) : span(0.68, 1.32) * (0.66 + 0.44 * order + 0.16 * t);
      // Leaves of an olive stand in pairs, and some show their silver underside.
      if (kind === 'sprig') { for (const s of last ? [0] : [1, -1]) lay(edge, px, py, a + s * span(0.35, 0.85) + (last ? span(-0.2, 0.2) : 0), share * size * span(0.75, 1.15), random() < 0.28 ? 1.65 * span(0.9, 1.1) : own * 0.86); continue; }
      if (!blooms) { lay(edge, px, py, a + (last ? span(-0.2, 0.2) : side * (kind === 'strand' ? span(0.25, 0.6) : kind === 'plume' ? span(0.35, 1) : span(0.6, 1.25))), share * (kind === 'plume' ? 0.6 : 1) * size * span(0.78, 1.12), own); continue; }
      // Bunches of blossoms on short spurs, with air between one and the next.
      const r = (far ? 0.024 : 0.04) * span(0.8, 1.2);
      if (random() < 0.25) lay(edge, px, py, a - side * span(0.5, 1), share * size, 0.5);
      bunch(px + (last ? 0 : side * Math.cos(a) * r), py - (last ? 0 : side * Math.sin(a) * r), r, r * 0.72, 7, i, 0.62 + 0.36 * own, 0.2);
    }
  };
  const texels = new Float32Array(name === 'tuft' ? n : 0), touched: number[] = [];
  /** A blade of grass that turns by `curl` on its way up from (x, 0). */
  const straw = (x: number, y: number, a: number, curl: number, long: number, wide: number, own: number, pointed = 0.9): void => {
    const steps = Math.ceil(long * SIZE), roll = span(-0.5, 0.5);
    for (let i = 0, px = x, py = y; i <= steps; i++) {
      const t = i / steps, turn = a + curl * t, half = wide / 2 * SIZE * (1 - pointed * t ** 1.6), cx = px * SIZE - 0.5, cy = py * SIZE - 0.5;
      for (let j = Math.max(0, Math.ceil(cy - half - 1)); j <= Math.min(SIZE - 1, cy + half + 1); j++) for (let k = Math.max(0, Math.ceil(cx - half - 1)); k <= Math.min(SIZE - 1, cx + half + 1); k++) {
        const o = j * SIZE + k, share = Math.min(1, half * 1.15 - Math.hypot(k - cx, j - cy) + 0.5);
        if (share <= 0) continue;
        if (texels[o] === 0) touched.push(o);
        if (share > texels[o]!) texels[o] = share;
      }
      px += Math.sin(turn) * long / steps; py += Math.cos(turn) * long / steps;
    }
    for (const o of touched) {
      const k = texels[o]!, over = k / Math.max(1e-6, k + covered[o]! * (1 - k));
      tone[o]! += (own * (0.62 + 0.55 * Math.min(1, o / n * 1.5)) - tone[o]!) * over; slopeX[o]! += (roll - slopeX[o]!) * over; covered[o]! += (1 - covered[o]!) * k; outline[o] = covered[o]!; texels[o] = 0;
    }
    touched.length = 0;
  };
  if (name === 'tuft') {
    // Fine blades arch out from one root; the near version has a few seed heads above them.
    const leaves = far ? 88 : 70, heads = far ? 0 : 3;
    for (let i = 0; i < leaves + heads; i++) {
      const order = i / (leaves + heads), side = random() < 0.5 ? -1 : 1, x = 0.5 + span(-0.06, 0.06), own = span(0.7, 1.3) * (0.6 + 0.55 * order);
      if (heads === 0 || i % Math.ceil(leaves / heads) !== 11) {
        const a = side * 0.62 * random() ** 1.4, curl = side * span(0, 1.5) * (random() < 0.2 ? -0.4 : 1), long = span(0.4, 0.78), swing = Math.abs(a + curl * 0.5);
        straw(x, 0, a, curl, Math.min(long, 0.44 / Math.max(0.1, Math.sin(Math.min(1.5, swing)))), span(0.005, 0.0085), own);
        continue;
      }
      const a = side * span(0.02, 0.24), curl = side * span(-0.1, 0.3), long = span(0.78, 0.94);
      straw(x, 0, a, curl, long, 0.0042, own * 1.1, 0.4);
      // An open head: short awns on both sides of the stalk, wider below than at the tip.
      for (let q = 0; q < 17; q++) { const f = q / 17, t = 0.72 + 0.28 * f, turn = a + curl * t, mid = a + curl * t / 2; straw(x + Math.sin(mid) * long * t, Math.cos(mid) * long * t, turn + (q % 2 ? 1 : -1) * span(0.25, 0.95) * (1 - f * 0.6), (q % 2 ? 1 : -1) * 0.6, 0.062 * (1.05 - f * 0.65) * span(0.6, 1.15), 0.0052, own * span(0.75, 1.15), 0.8); }
    }
  } else if (name === 'strand') for (let i = 0, strands = far ? 10 : 5; i < strands; i++) dressed(name, (i + 0.5) / strands + span(-0.03, 0.03), 0.01, span(-0.04, 0.04), span(0.7, 0.94), far ? 24 : 9, random(), 0);
  else if (name === 'sprig') {
    // Long thin shoots that fan out loosely, each on its own, with air between them.
    for (let i = 0, shoots = far ? 13 : 5; i < shoots; i++) { const k = (i * 0.618 + 0.31) % 1, long = span(0.62, 0.86) * (1 - Math.abs(k - 0.5) * 0.55); dressed(name, 0.5 + (k - 0.5) * 0.16, 0.01 + 0.26 * random() * Math.abs(k - 0.5) * 2, (k - 0.5) * 1.75 + span(-0.12, 0.12), long, Math.round((far ? 20 : 8) * long / 0.8), (i + 0.5) / shoots, 0.2); }
  } else if (name === 'plume') {
    // Shoots of a conifer, needles all around them: side shoots point forward along a long one, in a row on either side like the teeth of a comb. On the far one they stand further apart, or they would run together into the shape of a leaf.
    const arms = far ? 19 : 16;
    for (let i = 0; i < arms; i++) { const t = 0.05 + 0.87 * (i + span(0, 0.35)) / arms; dressed(name, 0.5, t * 0.88, (i % 2 ? 1 : -1) * span(0.78, 0.98), 0.56 * (1 - t) ** 0.8 * span(0.78, 1.08) + 0.05, Math.round((far ? 104 : 62) * (1 - t * 0.75)), 0.3 + 0.7 * random(), 0.02); }
    dressed(name, 0.5, 0.01, span(-0.04, 0.04), 0.92, far ? 130 : 88, 1, 0.02);
  } else if (name === 'spire') {
    // Slim spikes stand side by side. Open florets grow around each stem, those behind it in its shade, and grow smaller toward the tip, which only has buds.
    const stems = 4, florets = far ? 26 : 38;
    for (let i = 0; i < stems; i++) {
      const x = 0.14 + 0.72 * ((i * 2) % stems + (i > 1 ? 1 : 0)) / (stems - 1) + span(-0.03, 0.03), a = (x - 0.5) * 0.22 + span(-0.04, 0.04), from = span(0.03, 0.16), long = (i === 1 ? 0.97 : span(0.72, 0.92)) - from, own = span(0.84, 1.1), at = (t: number, off: number): [number, number] => [x + Math.sin(a) * long * t + Math.cos(a) * off, from + Math.cos(a) * long * t - Math.sin(a) * off];
      lay({ half: 0.004 / (from + long), stalk: 0, veins: 0, inside: (u, v) => 0.004 * (1 - 0.6 * u) / (from + long) - Math.abs(v) }, x - Math.sin(a) * from, 0.01, a, from + long * 0.98, 0.36, 'round');
      for (const front of [false, true]) for (let j = 0; j < florets; j++) {
        const b = j * 2.399963 + i, t = 0.84 * (j + 0.5) / florets;
        if (Math.cos(b) > 0 !== front) continue;
        const slim = (1 - t) ** 0.6, [cx, cy] = at(t, Math.sin(b) * 0.058 * slim), half = 0.042 * slim * span(0.88, 1.12), light = own * (front ? span(0.92, 1.16) : 0.6), turn = random() * 6.28;
        for (let p = 0; p < 5; p++) lay(PETAL, cx, cy, turn + p * 2 * Math.PI / 5, half * span(0.88, 1.1), light * span(0.92, 1.08), 'petal', [Math.sin(b) * 0.7, 0.15]);
        lay({ half: 0.5, stalk: 0, veins: 0, inside: (u, v) => 0.5 - Math.hypot(u - 0.5, v) }, cx, cy - half * 0.16, 0, half * 0.32, light * 0.5, true);
      }
      for (let k = 0; k < 9; k++) { const t = 0.82 + 0.18 * k / 8; lay(BUD, ...at(t, 0), a + (k === 8 ? 0 : k % 2 ? 0.7 : -0.7), 0.036 * (1.25 - t) / 0.43, own * span(0.62, 0.84), 'petal'); }
    }
  } else if (name === 'garland') {
    // Racemes hang one before the other from different heights, those behind in the shade of the ones before them. Each is round where it begins, and its clusters of small blossoms grow smaller and closer toward the tip, where only buds are left.
    const hanging = far ? 13 : 5, clusters = far ? 11 : 8, width = DRAWN.garland.share * (far ? size : 0.82);
    for (let i = 0; i < hanging; i++) {
      const front = i / (hanging - 1), x = 0.07 + 0.86 * ((i * 0.618 + 0.2) % 1), from = 0.01 + 0.34 * random() ** 1.3, a = span(-0.09, 0.09), long = (0.97 - from) * span(0.62, 1), own = (0.6 + 0.5 * front) * span(0.9, 1.1), thick = 0.004 * size;
      lay({ half: thick / long, stalk: 0, veins: 0, inside: (u, v) => thick * (1 - 0.6 * u) / long - Math.abs(v) }, x, from, a, long, 0.36, 'round');
      for (let k = 0; k < clusters; k++) {
        const t = 0.03 + 0.97 * (1 - (1 - (k + span(0.2, 0.8)) / clusters) ** 1.2), full = Math.min(1, 0.5 + t * 4) * (1 - 0.62 * t), cx = x + Math.sin(a) * long * t + (k % 2 ? 1 : -1) * span(0.12, 0.34) * width, cy = from + Math.cos(a) * long * t, r = width * full * span(0.8, 1.15), count = Math.round(3 + 5 * full);
        bunch(cx, cy, r, width / 2 * (0.7 + 0.4 * full), count, k, own * span(0.86, 1.12), -0.14);
      }
      for (let k = 0; k < 6; k++) { const t = 0.88 + 0.12 * k / 5; lay(BUD, x + Math.sin(a) * long * t, from + Math.cos(a) * long * t, a + (k === 5 ? 0 : k % 2 ? 0.7 : -0.7), width * span(0.36, 0.5), own * span(0.6, 0.8), 'petal'); }
    }
  } else if (name === 'head') {
    // A dome of florets, those at its rim first and seen aslant, each a little darker toward its eye. Between them one looks into the dark.
    lay({ half: 0.5, stalk: 0, veins: 0, inside: (u, v) => 0.43 - Math.hypot(u - 0.5, v) }, 0.5, 0.06, 0, 0.88, 0.2, true);
    for (let i = 0, count = 46; i < count; i++) {
      const out = Math.sqrt(1 - (i + 0.5) / count), a = i * 2.399963, up = Math.sqrt(1 - out * out), x = 0.5 + Math.cos(a) * out * 0.395, y = 0.5 + Math.sin(a) * out * 0.395, turn = random() * 6.28, own = span(0.76, 1.2) * (0.62 + 0.3 * up + 0.42 * (y - 0.08)), r = 0.098 * (0.76 + 0.24 * up), slope = [(0.5 - x) * 1.6, (0.5 - y) * 1.6] as const;
      for (let p = 0; p < 4; p++) lay(QUARTER, x, y, turn + p * Math.PI / 2 + span(-0.12, 0.12), r * span(0.9, 1.08), own * span(0.86, 1.1), 'petal', slope);
      lay({ half: 0.5, stalk: 0, veins: 0, inside: (u, v) => 0.5 - Math.hypot(u - 0.5, v) }, x, y - r * 0.12, 0, r * 0.24, own * 0.4, true, slope);
    }
  } else if (name === 'flower') {
    // Two rings of petals that part before their tips, the lower one in the shade of the upper, around a dark eye.
    for (const [count, from, reach, own] of [[13, 0.09, 0.4, 0.74], [12, 0.06, 0.35, 1.12]] as const) for (let i = 0; i < count; i++) { const a = (i + span(-0.16, 0.16)) / count * 2 * Math.PI + reach; lay(DRAWN.flower.edge, 0.5 + Math.sin(a) * from, 0.5 + Math.cos(a) * from, a, reach * span(0.86, 1.06), own * span(0.84, 1.1), 'petal'); }
    lay({ half: 0.5, stalk: 0, veins: 0, inside: (u, v) => 0.5 - Math.hypot(u - 0.5, v) }, 0.5, 0.405, 0, 0.19, 0.4, true);
    for (let i = 0; i < 40; i++) { const r = 0.085 * Math.sqrt((i + 0.5) / 40), a = i * 2.399963; lay({ half: 0.5, stalk: 0, veins: 0, inside: (u, v) => 0.5 - Math.hypot(u - 0.5, v) }, 0.5 + Math.cos(a) * r, 0.492 + Math.sin(a) * r, 0, 0.017, span(0.3, 0.62), 'petal'); }
  } else if (name === 'brush') {
    // Shoots of a pine: long needles stand off the upper part of each, bent toward its tip.
    const shoots = far ? 7 : 4;
    for (let i = 0; i < shoots; i++) {
      const last = i === shoots - 1, k = last ? 0.5 : (i * 0.618 + 0.2) % 1, long = (last ? 0.72 : span(0.42, 0.6)) * (far ? 1.1 : 1), a = (k - 0.5) * 1.9, y = last ? 0.01 : 0.02 + 0.3 * (1 - Math.abs(k - 0.5) * 2), order = i / Math.max(1, shoots - 1), needles = far ? 70 : 64;
      lay({ half: 0.012, stalk: 0, veins: 0, inside: (u, v) => 0.0095 * size * (1 - 0.5 * u) - Math.abs(v) }, 0.5, y, a, long, 0.55, 'round');
      for (let j = 0; j < needles; j++) { const t = 0.34 + 0.66 * j / needles; lay(DRAWN.brush.edge, 0.5 + Math.sin(a) * long * t, y + Math.cos(a) * long * t, a + (j % 2 ? 1 : -1) * span(0.12, 1.15) * (1.15 - t * 0.6), DRAWN.brush.share * size * span(0.72, 1.1), span(0.66, 1.3) * (0.62 + 0.3 * order + 0.22 * t), true); }
    }
  } else if (name === 'frond') {
    // Narrow leaflets on both sides of a rib point ahead, each on its own, with air between them.
    for (let i = 0, pairs = far ? 18 : 20; i < pairs; i++) for (const side of i % 2 ? [1, -1] : [-1, 1]) lay(DRAWN.frond.edge, 0.5, RIB * (i + 0.5 + side * 0.14) / pairs, side * span(0.84, 1.04), DRAWN.frond.share * span(0.9, 1.06), span(0.7, 1.26), true);
    lay({ half: 0.02, stalk: 0, veins: 0, inside: (u, v) => 0.011 * (1 - 0.35 * u) - Math.abs(v) }, 0.5, 0, 0, RIB + 0.03, 1.12, 'round');
  } else if (name === 'bare') {
    // A twig in winter: it forks and forks again, each shoot thinner than the last and bent a little at every bud.
    const grow = (x: number, y: number, a: number, long: number, thick: number, order: number): void => {
      const joints = Math.max(2, Math.round(long * 11));
      for (let i = 0, turn = a, px = x, py = y; i < joints; i++) {
        const step = long / joints, wide = thick * (1 - 0.62 * i / joints), side = i % 2 ? 1 : -1, light = span(0.74, 1.24) * (order === 0 ? 0.92 : 1.02);
        lay({ half: wide / step, stalk: 0, veins: 0, inside: (_, v) => wide / step - Math.abs(v) }, px, py, turn, step * 1.04, light, 'round');
        px += Math.sin(turn) * step; py += Math.cos(turn) * step;
        if (order < (far ? 3 : 2) && i > 0 && i < joints - 1) grow(px, py, turn + side * span(0.5, 0.95), (long - step * i) * span(0.42, 0.68), wide * 0.68, order + 1);
        else if (order > 0) lay(DRAWN.bare.edge, px, py, turn + side * 0.6, DRAWN.bare.share * span(0.8, 1.2), light * 0.8, 'round');
        turn += side * span(0.02, 0.2) - (turn - a) * 0.35;
      }
    };
    grow(0.5, 0.004, span(-0.06, 0.06), 0.93, far ? 0.0072 : 0.0078, 0);
  } else if (name === 'fan') {
    // Folded segments radiate from the end of a stalk, those behind it first; from their middle on they are split.
    const rays = far ? 21 : 23;
    lay(even(0.03, () => 0.03), 0.5, 0, 0, HUB, 1, 'round');
    for (let i = 0; i < rays; i++) { const f = Math.ceil(i / 2) * (i % 2 ? 1 : -1) / ((rays - 1) / 2), b = f * 2.2; lay(DRAWN.fan.edge, 0.5, HUB, b + span(-0.03, 0.03), DRAWN.fan.share * (0.72 + 0.28 * Math.cos(b * 0.8)) * span(0.94, 1.03), (i % 4 < 2 ? 0.84 : 1.1) * span(0.92, 1.08), true); }
    lay({ half: 0.5, stalk: 0, veins: 0, inside: (u, v) => 0.5 - Math.hypot(u - 0.5, v) }, 0.5, HUB - 0.02, 0, 0.045, 1, true);
  } else {
    // Side twigs first, so the middle one lies over their feet. Each carries smaller ones, so that its leaves come in bunches with air between them, and lies in the light or in the shade of the next.
    const arms = far ? 6 : 5, long = 0.86;
    for (let i = 0; i < arms; i++) {
      const t = 0.07 + 0.76 * (i + span(0, 0.4)) / arms, a = (i % 2 ? 1 : -1) * span(0.66, 1.1), reach = span(0.42, 0.56) * (1 - t * 0.6), order = i / arms * 0.55 + random() * 0.5, twigs = far ? 3 : 2;
      for (let k = 0; k < twigs; k++) { const f = 0.3 + 0.62 * k / (twigs - 1); dressed(name, 0.5 + Math.sin(a) * reach * f, t * long + Math.cos(a) * reach * f, a + (k % 2 ? 1 : -1) * span(0.55, 1), reach * span(0.26, 0.4) * (1.1 - f * 0.4), far ? 3 : 2, order * 0.8 + 0.2 * random(), 0.25); }
      dressed(name, 0.5, t * long, a, reach, Math.round((far ? 7 : 5) * (1 - t * 0.45)), order, 0.3);
    }
    for (let k = 0, twigs = far ? 4 : 3; k < twigs; k++) { const f = 0.46 + 0.48 * k / (twigs - 1); dressed(name, 0.5, long * f, (k % 2 ? 1 : -1) * span(0.5, 0.95), span(0.13, 0.2), 3, 0.5 + 0.5 * random(), 0.25); }
    dressed(name, 0.5, 0.01, span(-0.05, 0.05), long, far ? 11 : 8, 1, 0.3);
  }
  let sum = 0, weight = 0;
  for (let o = 0; o < n; o++) { sum += tone[o]! * covered[o]!; weight += covered[o]!; }
  const mean = sum / weight, out = new Uint8Array(n * 4);
  // Air has the mean tone, or it would show as a rim around every leaf.
  for (let o = 0; o < n; o++) { const k = outline[o]!; if (k > 0) { out[o * 4] = byte(tone[o]! / mean / 2); out[o * 4 + 1] = byte(0.5 + slopeX[o]! * 0.5); out[o * 4 + 2] = byte(0.5 + slopeY[o]! * 0.5); out[o * 4 + 3] = byte(k); } else out.set([128, 128, 128, 0], o * 4); }
  drawn.set(layer, out);
  return out;
}
