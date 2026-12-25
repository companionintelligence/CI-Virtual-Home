import { add, length, scale, subtract, type Brush, type MeshBuilder, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, TAU, blend, rounded, slab, times } from '../c/common';
import { mirror } from '../d/shapes';

/** Runs the look an item asks for with its `n`, which counts from 1. */
export const nth = (p: Piece, looks: readonly ((p: Piece) => void)[]): void => looks[(typeof p.item.n === 'number' ? p.item.n - 1 : 0) % looks.length]!(p);
/** As many steps for a grid on every device. */
export const steps = (b: MeshBuilder, n: number): number => n / b.quality;
/** Whether curves are fine on this device. */
export const fine = (p: Piece): boolean => p.b.quality > 0.7;

/** A rounded edge, where one is seen. */
export const edge = (p: Piece, r: number): number => (fine(p) ? r : 0);

/** A place on a page or a label: meters right and up from its middle, and above it. */
export type On = (x: number, y: number, lift: number) => Vec3;
export const lying: On = (x, y, lift) => [x, lift, -y];
const upright: On = (x, y, lift) => [x, y, lift];

/**
 * A picture of flat shapes, one over the other, split by `|`: `o color x y rx ry turn` an oval, `p color x y x y ...` an outline, `l color width x y x y ...` a line and
 * `f color x y r` a flower of five petals. Millimeters, times `k`. A shape lies as high as the shapes under it demand.
 */
export function picture(p: Piece, on: On, shapes: string, k = 1): void {
  const { b } = p, laid: [x0: number, y0: number, x1: number, y1: number, layer: number][] = [];
  for (const shape of shapes.split('|')) {
    const [kind, color, ...rest] = shape.trim().split(' '), n = rest.map(Number), ink = p.paint({ finish: 'paper', color: `#${color}` }), wide = kind === 'l' ? n.shift()! : 0, [x, y, r] = n as [number, number, number], round = kind === 'o' ? 12 : kind === 'f' ? 15 : 0, tilt = (n[4] ?? 0) * Math.PI / 180, c = Math.cos(tilt), s = Math.sin(tilt);
    const path: Vec2[] = round ? times(round, (i) => { const a = i / round * TAU, q = kind === 'f' && i % 3 === 0 ? 0.45 : 1, u = Math.cos(a) * r * q, v = Math.sin(a) * (kind === 'o' ? n[3] ?? r : r) * q; return [x + u * c - v * s, y + u * s + v * c]; }) : times(n.length >> 1, (j) => [n[j * 2]!, n[j * 2 + 1]!]);
    const xs = path.map((q) => q[0]), ys = path.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), layer = 1 + laid.reduce((top, q) => (q[0] < x1 && q[2] > x0 && q[1] < y1 + wide && q[3] > y0 - wide ? Math.max(top, q[4]) : top), 0), m = path.length;
    laid.push([x0, y0, x1, y1, layer]);
    const put = (u: number, v: number): Vec3 => on(u * k / 1000, v * k / 1000, 0.0003 + layer * 0.00014);
    if (wide) { b.grid(ink, steps(b, m - 1), steps(b, 1), (u, v) => { const j = Math.round(u * (m - 1)), q = path[j]!, from = path[Math.max(0, j - 1)]!, to = path[Math.min(m - 1, j + 1)]!, dx = to[0] - from[0], dy = to[1] - from[1], o = (v - 0.5) * wide / (Math.hypot(dx, dy) || 1); return put(q[0] - dy * o, q[1] + dx * o); }); continue; }
    const flat = (path.reduce((sum, q, j) => { const to = path[(j + 1) % m]!; return sum + q[0] * to[1] - to[0] * q[1]; }, 0) > 0 ? path : [...path].reverse()).map((q) => put(...q)), middle = scale(flat.reduce((sum, q) => add(sum, q), [0, 0, 0] as Vec3), 1 / m);
    // On a tin or a swelling page an oval bends with what it lies on.
    if (round && length(subtract(put(x, y), middle)) > 0.0002) b.grid(ink, steps(b, round), steps(b, 1), (u, v) => (v ? put(x, y) : flat[Math.round(u * round) % round]!), { closed: true }); else b.polygon(ink, flat, LOOSE);
  }
}
/** Printed text: gray rows from the upper left corner, `lengths` in millimeters. */
export const rows = (x: number, y: number, step: number, lengths: readonly number[], color = '8f949a', wide = 1.6): string => lengths.map((l, i) => `l ${color} ${wide} ${x} ${y - i * step} ${x + l} ${y - i * step}`).join('|');

/** Handwriting in rows as long as `lengths` says, in meters: words with a ragged upper edge. */
export function written(p: Piece, on: On, x: number, y: number, step: number, lengths: readonly number[], color = '#4b5566', size = 0.0034): void {
  const { b } = p, ink = p.paint({ finish: 'paper', color }), n = fine(p) ? 4 : 2;
  lengths.forEach((long, i) => {
    for (let at = x, k = i; at < x + long - 0.004; k++) {
      const from = at, word = Math.min(x + long - at, 0.009 + p.random() * 0.013), low = y - i * step + (p.random() - 0.5) * 0.0008; at += word + 0.0035;
      b.grid(ink, steps(b, n), steps(b, 1), (u, v) => on(from + u * word, low + (v - 0.5) * size * (v ? [0.6, 1.5, 0.5, 1.1, 0.7][(Math.round(u * n) + k) % 5]! : 0.8), 0.0006));
    }
  });
}

/** Where a page stops swelling. */
const FOLD = 0.016;
interface Pages { /** How far the pages swell beside the fold. */ thick?: number; page?: string; /** Paints one page, 0-1 across it from the left and up it. */ tile?: { brush: Brush; across: number; up: number } }
/** A bound book lying open, `w` over both pages, its cloth cover showing around them. Returns where things on the pages lie. */
export function openBook(p: Piece, w: number, d: number, cover: string, { thick = 0.0085, page = '#efebdf', tile }: Pages = {}): On {
  // The pages swell beside the fold and lie flat from there on.
  const { b } = p, half = w / 2, low = 0.0026, paper = p.paint({ finish: 'paper', color: page }), KNOTS = fine(p) ? [0, 0.004, 0.0095, FOLD, half] : [0, 0.007, FOLD, half], n = KNOTS.length - 1;
  const high = (x: number): number => { const a = Math.abs(x); return low + 0.001 + thick * (a < FOLD ? Math.sin(a / FOLD * Math.PI / 2) : 1 - 0.42 * (a - FOLD) / (half - FOLD)); }, on: On = (x, y, lift) => [x, high(x) + lift, -y];
  b.box(p.paint({ finish: 'linen', color: cover }), [-half - 0.003, 0, -d / 2 - 0.003], [half + 0.003, low, d / 2 + 0.003], { ...LOOSE, bevel: 0.0008, skip: ['B'] });
  for (const s of [-1, 1]) {
    const across = (u: number): number => s * KNOTS[Math.round((s > 0 ? u : 1 - u) * n)]!;
    if (tile) { for (let i = 0; i < tile.across; i++) for (let j = 0; j < tile.up; j++) b.grid(tile.brush, steps(b, i === (s > 0 ? 0 : tile.across - 1) ? 3 : 1), steps(b, 1), (u, v) => on(half * ((i + u) / tile.across + (s - 1) / 2), d * ((j + v) / tile.up - 0.5), 0)); }
    else b.grid(paper, steps(b, n), steps(b, 1), (u, v) => on(across(u), d * (v - 0.5), 0));
    for (const f of [-1, 1]) b.grid(paper, steps(b, n), steps(b, 1), (u, v) => { const x = across(f > 0 ? u : 1 - u); return [x, low + (high(x) - low) * v, f * d / 2]; }, { shade: () => 0.8 });
    b.quad(paper, [s * half, low, s * d / 2], [0, 0, -s * d], [0, high(half) - low, 0], { bake: false });
  }
  b.occluder([-half, 0, -d / 2], [half, low + thick * 0.8, d / 2]);
  return on;
}
/** An open notebook with squared pages. */
export const notebook = (p: Piece, w: number, d: number, cover: string): On => openBook(p, w, d, cover, { thick: 0.0055, tile: { brush: p.print('paper-grid', ['#f1eee2', '#6d8db4'], 4 / 7, 'paper'), across: 5, up: Math.round(d / (w / 40 * 7)) } });

/** A phone lying face up on y = 0, its top toward -z: dark glass in a thin metal frame. */
export function phone(p: Piece, shell = '#a9adb0', w = 0.074, d = 0.154): void {
  const { b } = p;
  slab(b, p.paint({ finish: 'aluminium', color: shell }), [0, 0], w, d, 0.011, 0, 0.0082, { ease: 0.0016, corners: 3 });
  b.prism(p.paint({ finish: 'gloss', color: '#131b29' }), rounded(w - 0.004, d - 0.004, 0.0095, b.segments(3, 2)), 0.0082, 0.0086, { sides: null, bake: false });
  b.occluder([-w / 2, 0, -d / 2], [w / 2, 0.008, d / 2]);
}

/** Over-ear headphones lying on their side, the band toward -z: 0.19 wide, 0.075 high. */
export function headphones(p: Piece, color: string): void {
  const { b } = p, shell = p.paint({ finish: 'plastic', color }), soft = p.paint({ finish: 'leather', color: blend(color, '#241f1d', 0.22) }), n = 12;
  mirror((s) => {
    b.place([s * 0.071, 0.037, 0.042], 0, () => {
      b.lathe(shell, [0, 0, 0], [[0.036, -0.004], [0.037, 0.006], [0.0305, 0.0155], [0, 0.0185]], n);
      b.lathe(soft, [0, 0, 0], [[0, -0.009], [0.018, -0.0115], [0.026, -0.021], [0.036, -0.014], [0.036, -0.004]], n);
    }, { roll: -90 * s });
    b.box(shell, [s * 0.079 - 0.0035, 0.029, -0.026], [s * 0.079 + 0.0035, 0.047, 0.03], LOOSE);
  });
  b.grid(soft, 6, 10, (u, v) => { const t = u * TAU, a = v * Math.PI, s = Math.sin(a), r = 0.0062 * Math.cos(t), tall = 0.0095 + 0.006 * Math.sqrt(s); return [Math.cos(a) * (0.079 + r), 0.038 - 0.0215 * s - tall * Math.sin(t), -0.018 - s * (0.082 + r)]; }, { closed: true });
  mirror((s) => b.occluder([s * 0.072 - 0.014, 0, 0.024], [s * 0.072 + 0.014, 0.05, 0.058]));
}

/** A flat band along a path, `side` across it: ribbons, straps, string. Its front faces the path's direction x `side`. */
export function band(b: MeshBuilder, brush: Brush, path: readonly Vec3[], width: number, side: Vec3 | ((t: number) => Vec3), taper: (t: number) => number = () => 1): void {
  const n = path.length - 1;
  b.grid(brush, steps(b, n), steps(b, 1), (u, v) => { const i = Math.round(u * n); return add(path[i]!, scale(typeof side === 'function' ? side(i / n) : side, (v - 0.5) * width * taper(i / n))); });
}
/** Woven stripes: each is its own strip of the surface that `at` gives. */
export function striped(p: Piece, colors: readonly string[], n: number, columns: number, down: number, at: (u: number, v: number) => Vec3, { finish = 'cotton', shade }: { finish?: 'cotton' | 'canvas'; shade?: (u: number, v: number) => number } = {}): void {
  const { b } = p, inks = colors.map((color) => p.paint({ finish, color }));
  for (let i = 0; i < n; i++) b.grid(inks[i % inks.length]!, steps(b, columns), steps(b, down), (u, v) => at((i + u) / n, v), shade ? { shade: (u, v) => shade((i + u) / n, v) } : {});
}

/** A blank tag of brown card that hangs from the origin in the x-y plane, seen from both sides. */
export function tag(p: Piece, w = 0.034, h = 0.066, both = true): void {
  const { b } = p, c = w * 0.26;
  b.polygon(p.paint({ finish: 'paper', color: '#a27745' }, 'thin'), [[-w / 2, -h, 0], [w / 2, -h, 0], [w / 2, -c, 0], [w / 2 - c, 0.007, 0], [c - w / 2, 0.007, 0], [-w / 2, -c, 0]], LOOSE);
  for (const turn of both ? [0, 180] : [0]) b.place([0, 0, 0], turn, () => picture(p, upright, 'o e6dcc4 0 -1 4.5|o 4a3a2a 0 -1 2'));
}
/** String or cord. */
export const cord = (p: Piece, path: readonly Vec3[], r = 0.0013, color = '#cbb890'): void => { p.b.tube(p.paint({ finish: 'cotton', color }), path, r, { segments: 5, caps: false }); };
/** A roll of paper from its foot to its head, where one looks into it. */
export function rolled(p: Piece, from: Vec3, to: Vec3, r: number, color = '#ece7da'): void {
  const { b } = p, paper = p.paint({ finish: 'paper', color });
  b.along(from, to, (long) => { b.lathe(paper, [0, 0, 0], [[r, 0], [r, long], [r * 0.86, long]], 12); b.lathe(p.paint({ finish: 'paper', color: blend(color, '#2a241c', 0.62) }), [0, long - 0.0004, 0], [[r * 0.86, 0], [0, -0.004]], 12); });
}
