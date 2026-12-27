import type { Brush, Surface, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { SHAPES, blade, type LeafShape, type Sheet } from '../d/plants';
import { varied } from '../d/shapes';
import { EASED, LOOSE, TAU, pick, vary } from './common';

/** Petals and hearts. */
type Tones = readonly [string, string];
type Kind = 'rose' | 'peony' | 'tulip' | 'daisy' | 'spire' | 'hydrangea' | 'mist' | 'greens';
export interface Variety { kind: Kind; tones: Tones }
/** What a florist has in. */
export const VARIETIES: readonly Variety[] = ([
  ['rose', '#efc3b6', '#dd9a8c'], ['peony', '#f3cdd2', '#e08d9b'], ['tulip', '#e9b23d', '#cf8a26'], ['spire', '#6f82c0', '#8f9ed4'], ['rose', '#f3ead9', '#e6d5b2'], ['daisy', '#f6f3ea', '#d9a52e'], ['hydrangea', '#92a9d2', '#6f86b8'], ['rose', '#b5304a', '#861e34'], ['greens', '#86a08a', '#6d8a74'], ['tulip', '#d4506c', '#a8324e'],
  ['mist', '#f7f5ee', '#7c9468'], ['daisy', '#e8893f', '#5a3a22'], ['spire', '#eca08c', '#f3c9b2'], ['peony', '#f7f0ea', '#efdcd3'], ['hydrangea', '#dfe3c8', '#b9c59a'], ['rose', '#f0a276', '#dc774c'], ['tulip', '#f4eee2', '#dfe0bf'], ['daisy', '#e59bb4', '#7e5230'], ['peony', '#cc5a7c', '#a5385a'], ['spire', '#a78fc4', '#c4b2da'],
] as const).map(([kind, petal, heart]) => ({ kind, tones: [petal, heart] as const }));

/** A ring of a head's skin: radius and height in head radii, and the light that reaches it. Lips and the folds between them alternate from the stem to the heart. */
type Ring = readonly [number, number, number];
/** One closed skin over whorls of petals: smooth over each petal, creased at the lips and in the folds. */
function whorled(p: Piece, brush: Brush, r: number, rings: readonly Ring[], petals: number, columns: number, wave = 0.1, lift = -0.06): void {
  const { b } = p, spin = p.random() * TAU, last = rings.length - 1, step = (k: number): [number, number] => [rings[k]![0] - rings[k - 1]![0], rings[k]![1] - rings[k - 1]![1]];
  for (let k = 1, from = 0; k <= last; k++) {
    if (k < last) { const [q, y] = step(k), [next, rise] = step(k + 1); if (q * next + y * rise > 0.5 * Math.hypot(q, y) * Math.hypot(next, rise)) continue; }
    const first = from, rows = k - first, ring = (v: number): number => first + Math.round(v * rows); from = k;
    b.grid(brush, columns, rows / b.quality, (u, v) => { const i = ring(v), a = u * TAU, [q, y] = rings[i]!, c = q && Math.cos(petals * a + spin + Math.floor(i / 2 + 0.5) * 2.4); return [Math.cos(a) * q * r * (1 + wave * c), y * r * (1 + lift * c), -Math.sin(a) * q * r * (1 + wave * c)]; }, { closed: true, shade: (_, v) => rings[ring(v)]![2] });
  }
}
/** One tiny floret of a flower that has many, facing `out`. */
function floret(p: Piece, brush: Brush, at: Vec3, out: Vec3, size: number): void {
  const { b } = p, a = p.random() * TAU; b.along(at, [at[0] + out[0], at[1] + out[1], at[2] + out[2]], () => b.polygon(brush, Array.from({ length: 4 }, (_, i): Vec3 => [Math.cos(a - i * TAU / 4) * size, 0, Math.sin(a - i * TAU / 4) * size]), LOOSE));
}
/** A floret with its petals apart, four round ones or five pointed ones, cupped a little. */
function petalled(p: Piece, brush: Brush, at: Vec3, out: Vec3, size: number, petals: 4 | 5): void {
  const { b } = p, a = p.random() * TAU, on = (turn: number, q: number, y: number): Vec3 => [Math.cos(a - turn) * size * q, y * size, Math.sin(a - turn) * size * q], rim = Array.from({ length: petals }, (_, i) => { const m = i * TAU / petals; return [...(petals === 4 ? [on(m - 0.36, 0.98, 0.1), on(m + 0.36, 1, 0.06)] : [on(m, 1.12, 0.14)]), on(m + Math.PI / petals, petals === 4 ? 0.46 : 0.56, -0.14)]; }).flat();
  b.along(at, [at[0] + out[0], at[1] + out[1], at[2] + out[2]], () => b.polygon(brush, [[0, 0, 0], ...rim, rim[0]!], LOOSE));
}
const petal = (p: Piece, color: string, range = 0.05): Brush => p.paint({ finish: 'leaf', color: varied(p, color, range) });

/** A head standing on y = 0. The `fine` ones are for bouquets, the others for buckets seen by the dozen; `close` ones are round even from an arm's length. */
type Detail = boolean | 'close';
function head(p: Piece, { kind, tones: [outer, inner] }: Variety, r: number, fine: Detail): void {
  const { b, random } = p, whorls = (_: Piece, brush: Brush, size: number, rings: readonly Ring[], petals: number, columns: number, wave?: number, lift?: number): void => whorled(p, brush, size, rings, petals, fine === 'close' ? columns * 3 : columns, wave, lift), skin = petal(p, outer), heart = petal(p, inner);
  switch (kind) {
    case 'rose':
      whorls(p, skin, r, fine ? [[0.2, -0.1, 0.4], [0.92, 0.26, 0.75], [1.05, 0.62, 1], [0.72, 0.5, 0.35]] : [[0.3, -0.05, 0.35], [1, 0.52, 1], [0.62, 0.48, 0.35]], 3, fine ? 11 : 9);
      whorls(p, heart, r, fine ? [[0.72, 0.42, 0.4], [0.82, 0.92, 1], [0.54, 0.82, 0.4], [0.5, 1.1, 1], [0.24, 0.98, 0.4], [0, 1.1, 0.8]] : [[0.68, 0.4, 0.4], [0.64, 1, 1], [0, 0.86, 0.45]], 3, 9); return;
    case 'peony':
      whorls(p, skin, r, fine ? [[0.2, -0.1, 0.4], [0.9, 0.12, 0.7], [1.08, 0.5, 1], [0.8, 0.46, 0.4], [0.94, 0.78, 1], [0.7, 0.72, 0.4]] : [[0.3, -0.05, 0.35], [1, 0.42, 1], [0.74, 0.5, 0.4]], fine ? 5 : 4, fine ? 15 : 12, 0.12);
      whorls(p, heart, r, fine ? [[0.72, 0.6, 0.4], [0.78, 1, 1], [0.56, 0.96, 0.45], [0.52, 1.2, 1], [0.24, 1.1, 0.5], [0, 1.24, 0.9]] : [[0.8, 0.44, 0.4], [0.8, 0.94, 1], [0.42, 0.94, 0.5], [0, 1.16, 0.95]], fine ? 4 : 3, fine ? 12 : 9, 0.14); return;
    case 'tulip':
      whorls(p, skin, r, fine ? [[0.3, 0, 0.5], [0.9, 0.36, 0.75], [1.04, 1, 0.95], [0.9, 1.65, 1], [0.66, 2, 1]] : [[0.34, 0, 0.5], [1, 0.72, 0.9], [0.68, 1.85, 1]], 3, fine ? 12 : 6, 0.08, 0.1);
      whorls(p, heart, r, [[0.62, 1.5, 0.55], [0.4, 1.92, 0.9], [0, 1.4, 0.25]], 3, 6, 0.08, 0.1); return;
    case 'daisy': {
      const n = fine ? 15 : 10, first = random() * TAU;
      for (let i = 0; i < n; i++) { const a = first + i / n * TAU, w = TAU / n * 0.46, tip = r * (0.92 + random() * 0.12), dip = r * (0.02 + random() * 0.1), on = (q: number, turn: number, y: number): Vec3 => [Math.cos(a + turn) * q, y, -Math.sin(a + turn) * q]; b.polygon(skin, [on(r * 0.2, -w, 0), on(tip * 0.62, -w, r * 0.12), on(tip * 0.93, -w * 0.62, r * 0.1 - dip), on(tip, 0, r * 0.08 - dip), on(tip * 0.93, w * 0.62, r * 0.1 - dip), on(tip * 0.62, w, r * 0.12), on(r * 0.2, w, 0)], LOOSE); }
      b.lathe(p.paint({ finish: 'velvet', color: inner }), [0, 0, 0], [[r * 0.32, r * 0.05], [r * 0.24, r * 0.2], [0, r * 0.24]], fine ? 12 : 6); return;
    }
    case 'spire': {
      const tall = r * 8, green = p.paint({ finish: 'leaf', color: '#7d9560' }), n = fine ? 30 : 17;
      b.lathe(green, [0, 0, 0], [[r * 0.2, 0], [r * 0.5, tall * 0.08], [r * 0.34, tall * 0.8], [0, tall]], 5);
      for (let i = 0; i < n; i++) { const t = i / n, a = i * 2.39996, s = r * (1.05 - 0.72 * t), y = tall * (0.02 + 0.86 * t), c = Math.cos(a), z = Math.sin(a); petalled(p, i % 3 ? skin : heart, [c * s * 0.66, y, z * s * 0.66], [c, 0.35, z], s * 0.7, 5); }
      return;
    }
    case 'hydrangea': {
      const n = fine ? 64 : 38, tints = [skin, petal(p, outer, 0.1), petal(p, inner, 0.06)], tip = (): number => (random() - 0.5) * 0.8;
      whorls(p, p.paint({ finish: 'leaf', color: inner }), r, [[0.3, -0.12, 0.15], [0.76, 0.2, 0.3], [0.82, 0.58, 0.4], [0.55, 0.94, 0.4], [0, 1.08, 0.4]], 4, 8, 0.05);
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = i * 2.39996, y = 1.12 - 1.05 * t, q = Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.52) / 0.74, 2))), out: Vec3 = [Math.cos(a) * q, (y - 0.42) * 1.1, Math.sin(a) * q]; const deep = 0.9 + random() * 0.14; petalled(p, tints[i % 3]!, [out[0] * r * deep, (0.45 + (y - 0.45) * deep) * r, out[2] * r * deep], [out[0] + tip(), out[1] + tip(), out[2] + tip()], r * (fine ? 0.2 : 0.265), 4); }
      return;
    }
    case 'mist': {
      const n = fine ? 34 : 18, twig = p.paint({ finish: 'leaf', color: inner });
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + random(); b.tube(twig, [[0, -r * 0.4, 0], [Math.cos(a) * r * 0.55, r * 0.75, Math.sin(a) * r * 0.55]], 0.0012, { segments: 3, caps: false }); }
      for (let i = 0; i < n; i++) { const a = i * 2.39996, t = (i + 0.5) / n, q = Math.sqrt(t) * (0.8 + random() * 0.3), out: Vec3 = [Math.cos(a) * q, 0.4 + random() * 0.6, Math.sin(a) * q]; floret(p, skin, [out[0] * r, r * (1.05 - 0.75 * t * t + vary(random, 0, 0.14)), out[2] * r], out, 0.0045 + random() * 0.002); }
      return;
    }
    case 'greens':
      for (let i = 0, n = fine ? 8 : 5; i < n; i++) { const t = i / (n - 1); for (const s of i === n - 1 ? [0] : [1, -1]) leaf(p, i % 2 ? skin : heart, { at: [0, (t - 0.55) * r * 5, 0], heading: i * 1.7 + (s < 0 ? Math.PI : 0), tilt: s === 0 ? 0.2 : 1.05, length: r * (1.15 - 0.4 * t), droop: 0.3, width: r * (1 - 0.35 * t), shape: SHAPES.round }); }
  }
}

/** A leaf painted on both sides. */
function leaf(p: Piece, brush: Brush, { width, shape, ...on }: Sheet & { width: number; shape: LeafShape }): void {
  const { b } = p, put = blade(b, brush, { ...on, width, shape, columns: 1, rows: 3, depth: 0.5 }); b.grid(brush, 1, 3, (u, v) => put((u - 0.5) * width * shape(v), v, -0.0006), { shade: (_, v) => 0.35 + 0.4 * v });
}

/** Head radius, heads in a bucket 0.3 m across, how far they lean out, and the leaves below them. */
const GROWTH: Record<Kind, { r: number; n: number; lean: number; bare: number; leaf: LeafShape; long: number; wide: number; green: string }> = {
  rose: { r: 0.03, n: 14, lean: 0.6, bare: 0, leaf: SHAPES.oval, long: 0.088, wide: 0.054, green: '#4f6f42' }, peony: { r: 0.046, n: 8, lean: 0.7, bare: 0, leaf: SHAPES.lance, long: 0.125, wide: 0.05, green: '#4a6a3e' },
  tulip: { r: 0.0205, n: 16, lean: 0.38, bare: 0.3, leaf: SHAPES.strap, long: 0.2, wide: 0.032, green: '#7b9a6c' }, daisy: { r: 0.034, n: 12, lean: 0.55, bare: 0, leaf: SHAPES.lance, long: 0.115, wide: 0.036, green: '#5f7f4a' },
  spire: { r: 0.0235, n: 11, lean: 0.3, bare: 0.15, leaf: SHAPES.lance, long: 0.14, wide: 0.026, green: '#6c8a54' }, hydrangea: { r: 0.074, n: 5, lean: 0.6, bare: 0, leaf: SHAPES.oval, long: 0.15, wide: 0.1, green: '#48693c' },
  mist: { r: 0.05, n: 9, lean: 0.45, bare: 0.3, leaf: SHAPES.lance, long: 0.06, wide: 0.008, green: '#7c9468' }, greens: { r: 0.034, n: 11, lean: 0.5, bare: 0.2, leaf: SHAPES.round, long: 0.05, wide: 0.044, green: '#7d9880' },
};

/** What is seen between the stems of a full bunch: depth. */
const DEPTH: Surface = { finish: 'leaf', color: '#2c3c22' };
/** Paper around a bunch: its radius at the foot and at the rim, and how high the rim is. */
export interface Wrap { low: number; wide: number; high: number }
/** One kind of flower standing in a neck of radius `neck` at the origin and opening to a dome of radius `spread` and `tall` high. Inside a wrap everything keeps clear of the paper. */
export function bunch(p: Piece, variety: Variety, neck: number, spread: number, tall: number, wrap: Wrap | null = null, detail: Detail = false): void {
  const within = (y: number): number => (wrap ? wrap.low + (wrap.wide - wrap.low) * Math.pow(Math.min(1, y / wrap.high), 1.2) - 0.013 : Infinity);
  const { b, random } = p, { r, n: full, lean, bare, leaf: shape, long, wide, green } = GROWTH[variety.kind], share = Math.max(0.6, b.quality), n = Math.max(3, Math.round(full * Math.pow(spread / 0.15, 2) * share)), size = r / Math.sqrt(share), stem = p.paint({ finish: 'leaf', color: varied(p, green, 0.06) }), leaves = [0, 1, 2].map(() => petal(p, green, 0.1)), turn = random() * TAU, own = variety.kind === 'spire' ? size * 8 : variety.kind === 'greens' ? size * 2.2 : size, high = tall - own, strap = shape === SHAPES.strap;
  b.lathe(p.paint(DEPTH), [0, 0, 0], bare > 0 ? [[neck * 0.8, high * 0.08], [neck * 0.7, high * 0.16], [0, high * 0.2]] : [[neck * 0.8, 0], [neck * 0.8, high * 0.12], [neck * 0.6, high * 0.26], [0, high * 0.34]], 7);
  for (let i = 0; i < n; i++) {
    const a = turn + i * 2.39996, out = Math.sqrt((i + 0.35) / n), x = Math.cos(a), z = Math.sin(a), y = high * (1 - (wrap ? 0.16 : 0.3) * out * out) * vary(random, 1, wrap ? 0.02 : 0.05), q = Math.min((spread - size * 0.6) * out, within(y) - size), at: Vec3 = [x * q, y, z * q];
    b.tube(stem, [[x * neck * out * 0.85, 0, z * neck * out * 0.85], [at[0] * 0.95, y + 0.002, at[2] * 0.95]], 0.0022, { segments: 3, caps: false });
    b.along(at, [at[0] + x * out * lean, at[1] + 1, at[2] + z * out * lean], () => head(p, variety, size * vary(random, 1, 0.1), detail));
  }
  for (let i = 0, m = Math.round((strap ? 12 : bare > 0 ? 18 : 32) * share); i < m; i++) {
    const a = turn + i * 2.39996 + vary(random, 0, 0.3), t = (i + 0.5) / m, y = high * (strap ? 0.02 + 0.2 * t : 0.04 + 0.68 * t); if (wrap && y < wrap.high * 0.86) continue;
    const q = strap ? neck * 0.8 : neck * 0.86 + (spread * 0.62 - neck * 0.86) * Math.min(1, t * 1.4);
    leaf(p, leaves[i % 3]!, { at: [Math.sin(a) * q, y, Math.cos(a) * q], heading: a, tilt: (strap ? 0.24 : 0.18) + random() * 0.4, length: long * vary(random, 1, 0.2), droop: (strap ? 0.5 : 0.7) + random() * 0.7, width: wide * vary(random, 1, 0.12), shape });
  }
}

/** A florist's mixture around a few large heads: it stands in a neck of radius `neck` at the origin. `wrapped` in paper it shows no leaves below, and every bloom stands over the rim. */
export function mixture(p: Piece, neck: number, spread: number, tall: number, wrapped = false): void {
  const { b, random } = p, of = (kind: Kind): Variety => pick(random, VARIETIES.filter((v) => v.kind === kind)), large = of('peony'), second = of('rose'), small = of('daisy'), stem = p.paint({ finish: 'leaf', color: '#6c8a54' }), mist = of('mist'), spire = of('spire'), greens = of('greens'), turn = random() * TAU, k = spread / 0.15;
  const heads: readonly [Variety, number][] = [[large, 0.05], [second, 0.034], [small, 0.032], [second, 0.032], [large, 0.046], [mist, 0.044], [second, 0.034], [large, 0.047], [small, 0.033], [second, 0.033], [mist, 0.046], [large, 0.046], [second, 0.031], [small, 0.031], [second, 0.034], [mist, 0.045], [large, 0.044], [second, 0.033]];
  b.lathe(p.paint(DEPTH), [0, 0, 0], [[neck * 0.6, 0], [spread * 0.26, tall * 0.28], [spread * 0.3, tall * 0.44], [0, tall * 0.54]], 9);
  const stand = (variety: Variety, r: number, a: number, out: number, y: number, lean: number): void => { const x = Math.cos(a), z = Math.sin(a), far = out * spread * 0.9, at: Vec3 = [x * far, y, z * far]; b.tube(stem, [[x * neck * 0.6 * out, 0, z * neck * 0.6 * out], [at[0] * 0.72, y * 0.6, at[2] * 0.72], at], 0.0024, { segments: 4, caps: false }); b.along(at, [at[0] + x * out * lean, at[1] + 1, at[2] + z * out * lean], () => head(p, variety, r * k, true)); };
  heads.forEach(([variety, r], i) => { const out = Math.sqrt((i + 0.3) / heads.length); stand(variety, r, turn + i * 2.39996, out, tall * (0.86 - (wrapped ? 0.16 : 0.44) * out * out) * vary(random, 1, 0.03), 1.1); });
  for (let i = 0; i < 4; i++) stand(spire, 0.0165, turn + 1 + i * 2.39996, 0.5 + 0.08 * i, tall * (0.78 - 0.04 * i), 0.5);
  for (let i = 0; i < 7; i++) stand(greens, 0.024, turn + 0.5 + i * TAU / 7, 0.85, tall * vary(random, wrapped ? 0.76 : 0.52, 0.1), wrapped ? 0.6 : 1);
  const leaves = [0, 1, 2].map(() => petal(p, '#4f6f42', 0.1)); for (let i = wrapped ? 34 : 0; i < 34; i++) { const a = turn + i * 2.39996, t = i / 34, q = neck * 0.7 + (spread * 0.6 - neck * 0.7) * t; leaf(p, leaves[i % 3]!, { at: [Math.sin(a) * q, tall * (0.06 + 0.42 * t), Math.cos(a) * q], heading: a, tilt: 0.35 + random() * 0.4, length: 0.095 * k * vary(random, 1, 0.2), droop: 0.7 + random() * 0.6, width: 0.05 * k, shape: SHAPES.oval }); }
}
/** A single head at `at` that faces along `out`. */
export function blossom(p: Piece, variety: Variety, at: Vec3, out: Vec3, r: number): void { p.b.along(at, [at[0] + out[0], at[1] + out[1], at[2] + out[2]], () => head(p, variety, r, true)); }

/** A florist's zinc bucket on y = 0 with a rolled rim and two ribs. */
export function pail(p: Piece, r: number, h: number, skin: Surface = { finish: 'brushedSteel', color: '#9fa6a5' }): void {
  const { b } = p; b.lathe(p.paint(skin), [0, 0, 0], [[r * 0.74, 0], [r * 0.93, h * 0.74], [r * 0.955, h * 0.76], [r * 0.975, h - 0.012], [r * 1.01, h - 0.006], [r * 0.98, h], [r * 0.9, h - 0.05]], 13); b.lathe(p.paint({ finish: 'gloss', color: '#1f2a22' }), [0, h - 0.05, 0], [[r * 0.9, 0], [0, 0]], 7);
}
/** A sheet of paper folded around a bunch, open at the top. */
export function sleeve(p: Piece, low: number, wide: number, y0: number, y1: number, color: string, close = false): void {
  const { b, random } = p, n = close ? 48 : 15, m = close ? 7 : 2, paper = p.paint({ finish: 'paper', color }), turn = random() * TAU, at = (u: number, v: number, thick: number): Vec3 => { const a = u * TAU, q = low + (wide - low) * Math.pow(v, 1.2) - thick + 0.05 * wide * v * Math.sin(5 * a + turn); return [Math.cos(a) * q, y0 + (y1 - y0) * v * (1 + 0.08 * v * Math.sin(3 * a + turn)), -Math.sin(a) * q]; };
  b.grid(paper, n, m, (u, v) => at(u, v, 0), { closed: true }); b.grid(paper, n, m, (u, v) => at(1 - u, v, 0.0015), { closed: true, shade: (_, v) => 0.25 + 0.6 * v });
}
/** A blank price card on a stick, leaning back a little. */
export function card(p: Piece, at: Vec3): void {
  const { b, random } = p; b.place(at, vary(random, 0, 10), () => { b.box(p.paint({ finish: 'pine', color: '#caa572' }), [-0.002, -0.09, -0.002], [0.002, 0.03, 0.002], LOOSE); b.box(p.paint({ finish: 'paper', color: '#2f3432' }), [-0.034, 0, 0.002], [0.034, 0.046, 0.005], { ...LOOSE, ...EASED, bevel: 0.001 }); b.quad(p.paint({ finish: 'paper', color: '#e9e5da' }), [-0.02, 0.019, 0.0056], [0.04, 0, 0], [0, 0.006, 0], LOOSE); }, { pitch: -12 });
}
