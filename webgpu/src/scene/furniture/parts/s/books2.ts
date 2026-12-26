import { add, cross, curve, scale, subtract, unit, type Brush, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import { triangulate } from '../../../geometry/triangulate';
import type { Piece, PieceSet } from '../../kit';
import { clamp, made, oval, roundRect, type Shop } from '../a/shape';
import { hardback } from '../c/books';
import { LOOSE, TAU, about, between, times } from '../c/common';
import { pen, pencil, type Rise } from './common';

export const paper = (color: string): Surface => ({ finish: 'paper', color });
export const linen = (color: string): Surface => ({ finish: 'linen', color });
const STEEL: Surface = { finish: 'steel' }, WHITE = '#f3f1ea';
/** Which of `count` looks is meant. */
const nth = ({ item: { n } }: Piece, count: number): number => (typeof n === 'number' && n >= 1 && n <= count ? n : 1);

/** Left, bottom, width and height of a part of a picture, in shares of it. */
export type Patch = readonly [number, number, number, number];
/** One of the even cells of a picture, counted from its upper left. */
const cell = (i: number, columns: number, rows: number): Patch => [i % columns / columns, 1 - (Math.floor(i / columns) + 1) / rows, 1 / columns, 1 / rows];
interface Lay { y?: number; turn?: number; columns?: number; rows?: number; rise?: Rise; back?: string }
/** A sheet, card or print lying with its middle at [x, z], its picture up. Its plain back throws its shadow and shows where it curls. */
export function laid(k: Shop, front: Brush, [s, t, ds, dt]: Patch, w: number, d: number, [x, z]: Vec2, { y = 0, turn = 0, columns = 1, rows = 1, rise = () => 0, back = '#e4e0d5' }: Lay = {}): void {
  const at = (u: number, v: number, under: number): Vec3 => [(u - 0.5) * w, rise(u, v) + 0.0009 - under, (0.5 - v) * d];
  k.at([x, y, z], () => {
    k.sheet(front, columns, rows, (u, v) => at(u, v, 0), front.slot < 0 ? {} : { uv: (u, v) => [s + ds * u, t + dt * v] });
    k.sheet(k.paint(paper(back)), columns, rows, (u, v) => at(1 - u, v, 0.0006));
  }, { turn });
}
const blank = (k: Shop, color: string, w: number, d: number, at: Vec2, lay: Lay = {}): void => { laid(k, k.paint(paper(color)), [0, 0, 1, 1], w, d, at, { back: color, ...lay }); };
/** Paper that springs up at both ends, and by `slope` more at its left, where it lies on another. */
const bowed = (high: number, slope = 0, across = false): Rise => (u, v) => high * Math.pow(2 * (across ? v : u) - 1, 2) + slope * (1 - u);

/** A flat band of cloth along a soft curve; `across` is the way its width runs, 0-1 along it, or level where it lies. */
export function band(k: Shop, brush: Brush, path: readonly Vec3[], w: number, across?: Vec3 | ((t: number) => Vec3), spans = 3): void {
  const line = curve(path, k.b.segments(spans, 1)), n = line.length - 1;
  k.sheet(brush, n, 1, (u, v) => { const i = Math.round(u * n), side = typeof across === 'function' ? across(u) : across ?? unit(cross([0, 1, 0], subtract(line[Math.min(n, i + 1)]!, line[Math.max(0, i - 1)]!))); return add(line[i]!, scale(side, (v - 0.5) * w)); }, { exact: true });
}
/** Card of any outline [x, z] with holes, a picture's `patch` over its whole width and depth, on edges of its own color. */
function punched(k: Shop, front: Brush, [s, t, ds, dt]: Patch, edge: string, outline: readonly Vec2[], holes: readonly (readonly Vec2[])[], y: number, thick: number): void {
  const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]), x0 = Math.min(...xs), z1 = Math.max(...zs), w = Math.max(...xs) - x0, d = z1 - Math.min(...zs), all = [...outline, ...holes.flat()];
  k.b.prism(k.paint(paper(edge)), outline, y, y + thick, { holes, top: false, bake: false });
  k.mesh(front, all.map(([x, z]): Vec3 => [x, y + thick, z]), all.map(([x, z]): Vec2 => [s + ds * (x - x0) / w, t + dt * (z1 - z) / d]), all.map(() => 0), triangulate(outline, holes).flatMap(([a, b, c]) => [a, c, b]));
}

/** What an open book's picture shows below its two pages: the cut edges of the leaves, on this share of its height. */
const EDGE = 0.1;
interface Open { /** Fold to fore edge. */ half: number; deep: number; /** Of one half. */ thick: number; y?: number; /** Width of the two pages in the picture. */ share?: number; /** How far the upper leaf of each side stands off at its front corner. */ loose?: readonly [number, number]; plain?: string; bow?: number }
/** Height of an open book's page over its boards, `t` from the fold to the fore edge. */
export const bulge = (t: number, thick: number, bow: number): number => thick * (0.3 + 0.7 * (1 - Math.exp(-t * bow))) * (1 - 0.16 * t * t);
/** The two halves of a book lying open: bowed pages that carry a picture of the whole spread, on blocks of leaves whose fore edges slope away. */
export function spread(k: Shop, picture: Brush, { half, deep, thick, y = 0, share = 1, loose = [0, 0], plain = '#eee8d8', bow = 13 }: Open): void {
  const top = half - thick * 0.45, z = deep / 2, leafed = k.paint(paper(plain)), shade = ([x]: Vec3): number => 1 - 0.42 * Math.exp(-Math.abs(x) / 0.006);
  for (const side of [-1, 1] as const) {
    const at = (u: number): Vec2 => { const t = Math.pow(side > 0 ? u : 1 - u, 1.5); return [side * top * t, y + bulge(t, thick, bow)]; }, across = (x: number): number => share * (0.5 + x / top / 2), lift = loose[side > 0 ? 1 : 0];
    const page = (u: number, v: number, up: number): Vec3 => { const [x, h] = at(u), t = Math.abs(x) / top; return [x, h + up * Math.pow(Math.max(0, t - 0.25), 2) * (1.25 - 0.6 * v) + (up ? 0.0006 : 0), (0.5 - v) * deep]; };
    k.sheet(picture, 8, lift ? 3 : 1, (u, v) => page(u, v, lift), { dim: shade, uv: (u, v) => [across(at(u)[0]), EDGE + (1 - EDGE) * v] });
    if (lift) { k.sheet(leafed, 8, 3, (u, v) => { const [a, h, c] = page(1 - u, v, lift); return [a, h - 0.0004, c]; }); k.sheet(leafed, 8, 1, (u, v) => page(u, v, 0), { dim: shade }); }
    for (const f of [1, -1]) k.sheet(picture, 8, 1, (u, v) => { const [x, h] = at(f > 0 ? u : 1 - u), t = Math.abs(x) / top; return [x + side * (1 - v) * thick * 0.45 * t, y + (h - y) * v, f * z]; }, { uv: (u, v) => [u * share, EDGE * 0.96 * v] });
    k.sheet(picture, 1, 1, (u, v) => { const h = at(side > 0 ? 1 : 0)[1]; return [side * (half - (half - top) * v), y + (h - y) * v, side * (0.5 - u) * deep]; }, { uv: (u, v) => [u * share, EDGE * 0.96 * v] });
  }
}
/** Cloth boards under an open book, a little larger than its leaves. */
export function boards(k: Shop, color: string, half: number, deep: number, { lap = 0.003, t = 0.0026 }: { lap?: number; t?: number } = {}): void {
  k.b.box(k.paint(linen(color)), [-half - lap, 0, -deep / 2 - lap], [half + lap, t, deep / 2 + lap], { ...LOOSE, bevel: 0.0009, skip: ['B'] }); k.b.occluder([-half, 0, -deep / 2], [half, 0.012, deep / 2]);
}
/** A pile of sheets a little out of line, `n` bundles thick. */
function ream(k: Shop, [x0, y0, z0]: Vec3, [x1, y1, z1]: Vec3, n: number, skew = 0.0012, color = '#ece7da'): void {
  const t = (y1 - y0) / n, tones = [color, '#e0dacb', '#f0ece1'];
  for (let i = 0; i < n; i++) { const a = about(k.p, skew), c = about(k.p, skew); k.b.box(k.paint(paper(tones[i % 3]!)), [x0 + a, y0 + i * t, z0 + c], [x1 + a, y0 + (i + 1) * t, z1 + c], { ...LOOSE, skip: ['B'] }); }
}

/** Prints of one size, each as [cell, x, z, turn]; `slope` lets each lie with its left edge on the one before. */
function strewn(k: Shop, picture: Brush, columns: number, rows: number, w: number, d: number, places: readonly (readonly [number, number, number, number])[], { curl = 0.004, slope = 0, step = 0, detail = 4 } = {}): void {
  for (const [n, [i, x, z, turn]] of places.entries()) laid(k, picture, cell(i, columns, rows), w, d, [x + about(k.p, 0.002), z + about(k.p, 0.002)], { y: n * step, turn: turn + about(k.p, 1.5), columns: detail, rows: Math.max(1, detail - 2), rise: bowed(slope ? curl : curl * between(k.p, 0.4, 1), slope, slope > 0), back: WHITE });
}
const photos = (p: Piece, name: string, columns: number, rows: number, aspect = 1.5): Brush => p.print(`books:${name}`, ['#f2f0e9'], aspect * columns / rows, 'plastic');
/** A baby's knitted sock on its side, six centimeters long; made larger and shrunk, so its stitches are as fine as they should be. */
function sock(k: Shop, at: Vec3, turn: number, side: 1 | -1): void {
  const line: readonly (readonly [x: number, z: number, half: number, high: number])[] = [[0, 0, 0.0108, 0.0036], [0, 0.0045, 0.0118, 0.0044], [0, 0.007, 0.0104, 0.0042], [0, 0.019, 0.0104, 0.0044], [0.0028, 0.0305, 0.0142, 0.0054], [0.0155, 0.04, 0.0122, 0.0054], [0.029, 0.0435, 0.0106, 0.005], [0.04, 0.044, 0.0082, 0.0042], [0.0455, 0.0442, 0.003, 0.002]], n = k.b.segments(10, 6), big = 4.2;
  k.b.place(at, turn, () => {
    k.loft(k.paint({ finish: 'knit', color: '#efcb63' }), line.map(([x, z, r, h], i) => { const [ax, az] = line[Math.max(0, i - 1)]!, [cx, cz] = line[Math.min(8, i + 1)]!, l = Math.hypot(cx - ax, cz - az), dx = (cx - ax) / l, dz = (cz - az) / l; return times(n, (j): Vec3 => { const q = j / n * TAU, o = r * Math.cos(q); return [side * (x + dz * o) * big, (0.0053 + h * Math.sin(q)) * big, (z - dx * o) * big]; }); }), { first: 'soft', last: 'soft', tone: [0.6, 1, 0.72] });
  }, { scale: 1 / big });
}
const star = (r: number): Vec2[] => times(10, (i) => { const a = i / 10 * TAU, q = i % 2 ? r * 0.45 : r; return [Math.sin(a) * q, -Math.cos(a) * q]; });

const PHOTOS: readonly ((k: Shop, p: Piece) => void)[] = [
  (k, p) => { const x = 0.131; strewn(k, photos(p, 'lakeside', 3, 2), 3, 2, 0.126, 0.084, [[0, -x, -0.094, 1], [1, 0, -0.096, -1], [2, x, -0.093, 0.5], [3, -x, 0, -1], [4, 0, -0.002, 1.5], [5, 0.118, 0.082, -9]]); },
  (k, p) => {
    const { b } = p, picture = photos(p, 'seaside', 4, 2), w = 0.134, d = 0.0893;
    strewn(k, picture, 4, 2, w, d, times(6, (i): [number, number, number, number] => { const a = (i - 2.5) * 0.42, r = 0.152 + (i % 2) * 0.016; return [i, r * Math.sin(a) * 0.83, 0.102 - r * Math.cos(a), -a * 38]; }), { slope: 0.003, curl: 0.0005, step: 0.0006 });
    // The last one leans on the inner corners of the fan, its near edge on the table.
    k.at([0.004, 0, 0.051], () => { laid(k, picture, cell(6, 4, 2), w, d, [0, 0], { columns: 4, rows: 2, rise: (u, v) => 0.0108 * v + 0.0015 * Math.pow(2 * u - 1, 2), back: WHITE }); b.place([w / 2 - 0.0065, 0.0122, -d / 2 + 0.007], 12, () => { b.prism(p.paint({ finish: 'brass', color: '#d9a93a' }), star(0.0078), 0, 0.0009, { bake: false }); }, { pitch: 6.9 }); }, { turn: 4 });
  },
  (k, p) => { const picture = photos(p, 'plants', 3, 3), out = [2, 0, 1]; strewn(k, picture, 3, 3, 0.106, 0.0707, times(9, (i): [number, number, number, number] => { const r = Math.floor(i / 3), c = i % 3, pulled = out[r] === c; return [i, (c - 1) * 0.126, -0.102 + r * 0.092 + (pulled ? 0.019 : 0), pulled ? -4 : 0]; }), { detail: 3 }); },
  (k, p) => { strewn(k, photos(p, 'goal', 2, 2), 2, 2, 0.15, 0.1, [[0, -0.08, -0.056, 1], [1, 0.081, -0.054, -1.5], [2, -0.079, 0.055, -1], [3, 0.082, 0.057, 2]]); },
  (k, p) => { strewn(k, photos(p, 'playground', 3, 2), 3, 2, 0.114, 0.076, times(5, (i): [number, number, number, number] => [i, (i - 2) * 0.0705, i % 2 ? 0.04 : -0.034, [3, -4, 2, -3, 5][i]!]), { slope: 0.003, curl: 0.0005, step: 0.0006 }); },
  (k, p) => { strewn(k, photos(p, 'socks', 4, 2), 4, 2, 0.092, 0.0613, times(8, (i): [number, number, number, number] => [i, (i % 4 - 1.5) * 0.098, i < 4 ? -0.066 : 0.008, 0]), { detail: 2, curl: 0.003 }); sock(k, [0.141, 0.0012, 0.032], 24, 1); sock(k, [0.108, 0.0012, 0.027], -6, 1); },
  (k, p) => { laid(k, photos(p, 'bouquets', 4, 3, 1.125), [0, 0, 1, 1], 0.168, 0.126, [0, 0], { turn: 3, columns: 5, rows: 3, rise: bowed(0.006), back: WHITE }); },
  (k, p) => {
    const picture = p.print('books:postcards', ['#f2f0e9'], 0.75, 'paper');
    laid(k, picture, cell(1, 1, 2), 0.148, 0.099, [0.088, -0.03], { turn: -7, columns: 4, rows: 2, rise: bowed(0.004), back: WHITE }); laid(k, picture, cell(0, 1, 2), 0.148, 0.099, [-0.066, 0.02], { turn: 5, y: 0.0012, columns: 4, rows: 2, rise: bowed(0.002), back: '#7fa0ae' }); pen(p, [-0.008, 0.066], 28, '#2f5597', { y: 0.0032 });
  },
];

const CARDS: readonly ((k: Shop, p: Piece) => void)[] = [
  (k, p) => {
    const picture = p.print('books:seven', ['#f4f1e8'], 1.545, 'paper'), w = 0.088, d = 0.1139, x = 0.1;
    for (const [i, u, z, turn] of [[0, -1.5 * x, -0.036, -4], [1, -0.5 * x, -0.071, 1], [2, 0.5 * x, -0.069, -1], [3, 1.5 * x, -0.072, 2], [4, -0.5 * x, 0.056, -1.5], [5, 0.5 * x, 0.058, 1.5], [6, 1.5 * x, 0.055, -1]] as const) laid(k, picture, cell(i, 4, 2), w, d, [u, z], { turn: turn + about(p, 1.2), columns: 3, rows: 2, rise: bowed(between(p, 0.0015, 0.004), 0, i % 2 > 0) });
  },
  (k, p) => {
    const { b } = p, picture = p.print('books:quiz', ['#efe4c8'], 1.43, 'paper'), w = 0.12, d = 0.0839;
    k.at([-0.03, 0, -0.082], () => { for (let i = 0; i < 9; i++) b.place([about(p, 0.0012), i * 0.0017, about(p, 0.0012)], about(p, 0.8), () => { b.box(p.paint(paper(i % 2 ? '#d9ceb2' : '#ece1c6')), [-w / 2, 0, -d / 2], [w / 2, 0.0014, d / 2], { ...LOOSE, skip: ['B'] }); }); laid(k, picture, cell(0, 2, 2), w, d, [0, 0], { y: 0.0151, columns: 3, rows: 2, rise: bowed(0.0015), back: '#e6dabd' }); b.occluder([-w / 2, 0, -d / 2], [w / 2, 0.016, d / 2]); }, { turn: 2 });
    for (const [i, x, z, turn] of [[1, -0.134, 0.052, 5], [2, -0.006, 0.066, -3], [3, 0.125, 0.05, 4]] as const) laid(k, picture, cell(i, 2, 2), w, d, [x, z], { turn, columns: 3, rows: 2, rise: bowed(0.003), back: '#e6dabd' });
    pencil(p, [0.1, -0.06], 62, '#3a6ea5');
  },
  (k, p) => {
    const picture = p.print('books:jotted', ['#f0db83'], 1.667, 'paper'), w = 0.098, d = 0.0588;
    // The cells run yellow, pink, blue, then from pink, then from blue.
    const places: [number, number, number][] = [[0, 0.02, -0.108], [1, -0.13, -0.034], [2, 0, -0.036], [5, 0.132, -0.03], [3, -0.127, 0.033], [4, 0.004, 0.036], [7, 0.128, 0.039], [6, -0.133, 0.1], [8, 0, 0.106]];
    for (const [i, x, z] of places) laid(k, picture, cell(i, 3, 3), w, d, [x, z], { turn: about(p, 4) + (i ? 0 : 5), columns: 3, rows: 2, rise: bowed(between(p, 0.001, 0.0035)), back: '#ddd6c2' });
  },
];

/** A cinema ticket whose sides are bitten where its stub tears off, with one round punch hole in the stub. */
function ticket(k: Shop, picture: Brush, i: number, w: number, [x, z]: Vec2, turn: number, y: number): void {
  const d = w / 2.235, tear = w * 0.355, r = d * 0.06, bite = (at: number, sign: number): Vec2[] => times(4, (j): Vec2 => { const a = Math.PI * j / 3; return [at - sign * Math.cos(a) * r, sign * (d / 2 - Math.sin(a) * r)]; }), punch = oval(d * 0.085, d * 0.085, 9).map(([u, v]): Vec2 => [w * 0.43 + u, v]);
  k.at([x, y, z], () => { punched(k, picture, cell(i, 1, 2), i ? '#a5403a' : '#e2d6bb', [[-w / 2, d / 2], ...bite(tear, 1), [w / 2, d / 2], [w / 2, -d / 2], ...bite(tear, -1), [-w / 2, -d / 2]], [punch], 0, 0.0009); }, { turn });
}
const TICKETS: readonly ((k: Shop, p: Piece) => void)[] = [
  (k, p) => { const picture = p.print('books:cinema', ['#f0e6d0'], 1.1175, 'paper'); ticket(k, picture, 0, 0.196, [-0.03, -0.044], 4, 0); ticket(k, picture, 1, 0.112, [-0.072, 0.06], -9, 0); ticket(k, picture, 0, 0.112, [0.066, 0.052], 13, 0); },
  (k, p) => {
    const { b } = p, w = 0.062, d = 0.096, teal = k.paint({ finish: 'cotton', color: '#2f8583' }, 'thin'), shell = k.paint({ finish: 'gloss', color: '#e9e7e1' }), front = p.print('books:badge', ['#eceae4'], (w - 0.005) / (d - 0.017), 'plastic'), body = roundRect(w, d, 0.006, 3), slot = roundRect(0.014, 0.0035, 0.0017, 2).map(([x, z]): Vec2 => [x, z - d / 2 + 0.0065]);
    k.at([-0.064, 0, 0.044], () => {
      b.prism(shell, body, 0, 0.0022, { holes: [slot], bake: false }); laid(k, front, [0, 0, 1, 1], w - 0.005, d - 0.017, [0, 0.0055], { y: 0.0018 });
      b.box(p.paint(STEEL), [-0.0052, 0.0024, -d / 2 - 0.02], [0.0052, 0.0052, -d / 2 + 0.0085], { ...LOOSE, bevel: 0.0012, skip: ['B'] }); b.cylinder(p.paint(STEEL), [-0.0085, 0.0035, -d / 2 - 0.022], [0.0085, 0.0035, -d / 2 - 0.022], 0.0021, { segments: 7 });
      band(k, teal, [[0, 0.0048, -d / 2 - 0.021], [0.002, 0.006, -d / 2 - 0.036], [0.026, 0.005, -0.112], [0.09, 0.0012, -0.121], [0.166, 0.0015, -0.09], [0.187, 0.001, -0.022], [0.15, 0.0015, 0.036], [0.088, 0.004, 0.03], [0.062, 0.0075, -0.03], [0.047, 0.004, -0.078], [0.012, 0.0062, -0.09], [-0.001, 0.0075, -d / 2 - 0.034], [-0.001, 0.0056, -d / 2 - 0.021]], 0.0125, undefined, 6);
      b.box(p.paint(paper('#256a69')), [-0.0075, 0.0022, -d / 2 - 0.041], [0.0075, 0.0086, -d / 2 - 0.029], { ...LOOSE, bevel: 0.0014, skip: ['B'] });
    }, { turn: 12 });
  },
  (k, p) => {
    const { b } = p, picture = p.print('books:boarding', ['#efe9da'], 0.5, 'paper'), w = 0.17, d = 0.068;
    for (let i = 0; i < 5; i++) { const a = (i - 2) * 13; k.at([-0.085, 0, 0.066], () => { laid(k, picture, cell(i, 1, 5), w, d, [w / 2 - 0.02 + (i % 2) * 0.006, -0.022], { columns: 5, rows: 2, y: i * 0.0011, rise: (u) => 0.0025 * Math.pow(clamp((u - 0.55) / 0.45), 2), back: '#dcd5c3' }); }, { turn: 28 - a }); }
    b.tube(p.paint({ finish: 'rubber', color: '#b98a55' }), times(11, (i): Vec3 => { const a = i / 11 * TAU; return [-0.095 + Math.cos(a) * 0.026 * (1 + 0.16 * Math.sin(3 * a)), 0.0011, -0.055 + Math.sin(a) * 0.017 * (1 + 0.2 * Math.cos(2 * a))]; }), 0.0011, { segments: 5, closed: true, smooth: 2 });
  },
  (k, p) => {
    const { b } = p, color = p.item.color ?? '#6a4fa3', enamel = p.paint({ finish: 'gloss', color }), rim = p.paint({ finish: 'brass' }), step = 0.0242, r = 0.0108;
    laid(k, p.print('books:arrow', ['#f4f2ea'], 0.274 / 0.194, 'paper'), [0, 0, 1, 1], 0.274, 0.194, [0, 0], { columns: 4, rows: 3, rise: (u, v) => 0.005 * Math.pow(clamp((u - 0.7) / 0.3), 2) * clamp((0.4 - v) / 0.4) });
    for (let i = 0; i < 11; i++) { const at: Vec3 = [(i - 5) * step + about(p, 0.0006), 0.001, (i === 9 ? 0.024 : -0.049) + about(p, 0.0006)]; b.lathe(rim, at, [[r, 0], [r - 0.0009, 0.0024]], 11, 40); b.lathe(enamel, at, [[r - 0.0013, 0.0022], [r * 0.6, 0.0031], [0, 0.0034]], 11, 60); }
  },
  (k, p) => {
    const { b } = p, picture = p.print('books:tags', ['#d9bd86'], 1, 'paper'), w = 0.13, d = 0.065, body: Vec2[] = [[w / 2, d / 2], [w / 2, -d / 2], [-w / 2 + 0.016, -d / 2], [-w / 2, -d / 2 + 0.018], [-w / 2, d / 2 - 0.018], [-w / 2 + 0.016, d / 2]], hole = oval(0.0032, 0.0032, p.b.segments(8, 5)).map(([x, z]): Vec2 => [x - w / 2 + 0.013, z]), string = p.paint({ finish: 'cotton', color: '#ece8dd' });
    for (let i = 0; i < 5; i++) k.at([-0.055, i * 0.0011, 0.05], () => { k.at([0.052, 0, -0.012], () => {
      const sway = about(p, 0.008); punched(k, picture, cell(i === 4 ? 0 : 1, 1, 2), '#c9ab72', body, [hole], 0, 0.0009); b.prism(p.paint(paper('#b4713f')), oval(0.0072, 0.0072, p.b.segments(10, 6)).map(([x, z]): Vec2 => [x - w / 2 + 0.013, z]), 0.0009, 0.0013, { holes: [hole], bake: false, sides: null });
      k.rod(string, [[0.0125, 0.0018, 0.0004], [-0.008, 0.0022, 0.0062], [-0.038, 0.0016, 0.007], [-0.047, 0.0016, -0.003], [-0.018, 0.0022, -0.0066]].map(([x, y, z], i): Vec3 => [x! - w / 2, y!, z! + (i > 1 && i < 4 ? sway : 0)]), 0.0009, { segments: 4, smooth: 2, closed: true });
    }); }, { turn: 66 - i * 17 });
  },
];

/** One flap of a card folder from its fold at x = 0 out to `side` w, its outer corners rounded; `tab` stands out at the edge. */
function flap(k: Shop, color: string, w: number, d: number, side: 1 | -1, tab = 0): void {
  const r = 0.012, z = d / 2, arc = (cx: number, cz: number, from: number): Vec2[] => times(4, (i): Vec2 => { const a = from + i / 3 * Math.PI / 2; return [cx + Math.sin(a) * r, cz - Math.cos(a) * r]; });
  const out: Vec2[] = [[0, -z], ...arc(w - r, -z + r, 0), ...(tab ? [[w, -z + 0.05], [w + tab, -z + 0.056], [w + tab, -z + 0.112], [w, -z + 0.118]] as Vec2[] : []), ...arc(w - r, z - r, Math.PI / 2), [0, z]];
  k.b.prism(k.paint(paper(color)), out.map(([x, q]): Vec2 => [x * side, q]), 0, 0.0013, { bake: false, bottom: true });
}
/** An open card folder, its left flap not quite down, with the crease of its fold. */
function opened(k: Shop, color: string, w = 0.2, d = 0.292): void {
  k.at([0.006, 0, 0], () => { flap(k, color, w - 0.008, d, 1, 0.009); }); k.at([-0.006, 0.0004, 0], () => { flap(k, color, w - 0.004, d, -1); }, { roll: -2.6 });
  k.sheet(k.paint(paper(color)), 4, 1, (u, v) => [-0.0062 + 0.0124 * u, 0.0013 + 0.0016 * Math.sin(u * Math.PI), (0.5 - v) * d], { dim: ([x]) => (Math.abs(x) > 0.005 ? 0.55 : 1), exact: true });
}
const staple = (k: Shop, at: Vec3, turn: number): void => { k.b.place(at, turn, () => { k.b.box(k.paint(STEEL), [-0.0065, 0, -0.0008], [0.0065, 0.0009, 0.0008], LOOSE); }); };
/** A black spring clip over the far edge of papers, its steel arms laid back. */
function clip(k: Shop, [x, y, z]: Vec3, w = 0.032): void {
  const { b } = k; b.place([x, y, z], 0, () => { b.sweep(k.paint({ finish: 'plastic', color: '#22242a' }), [[-0.012, -0.004], [-0.0125, 0.0066], [-0.011, 0.0075], [0.0045, 0.0016], [0.0045, 0.0006], [-0.004, -0.004]], [[-w / 2, 0, 0], [w / 2, 0, 0]]); b.tube(k.paint(STEEL), [[-0.007, 0.0026, 0.004], [-0.0095, 0.004, 0.018], [0, 0.0046, 0.026], [0.0095, 0.004, 0.018], [0.007, 0.0026, 0.004]], 0.001, { segments: 5, smooth: 2, caps: false }); });
}
const FOLDERS: readonly ((k: Shop, p: Piece) => void)[] = [
  (k, p) => {
    const picture = p.print('books:papers', ['#f6f4ec'], 0.47 / 0.27, 'paper'), W = 0.47; opened(k, p.item.color ?? '#4a76a3');
    for (const [i, turn] of [-1.6, 0.8].entries()) blank(k, ['#dcd8cc', '#e9e6dc'][i]!, 0.186, 0.264, [0.094, -0.004], { y: 0.0014 + i * 0.0007, turn: turn - 4 });
    laid(k, picture, [0, 0, 0.19 / W, 1], 0.186, 0.264, [0.095, -0.004], { y: 0.0028, turn: -4, columns: 5, rows: 6, rise: (u, v) => 0.014 * Math.pow(clamp((u + 1 - v - 1.15) / 0.85), 2) }); staple(k, [0.02, 0.0042, -0.118], 38);
    // The other two follow what they lie on: the left flap as it rises, then the contract's edge.
    const on = (w: number, d: number, [x]: Vec2, turn: number, more: Rise): Lay => { const c = Math.cos(turn * TAU / 360), q = Math.sin(turn * TAU / 360); return { turn, columns: 6, rows: 6, rise: (u, v) => { const at = x + (u - 0.5) * w * c + (0.5 - v) * d * q; return 0.0021 + 0.0454 * Math.max(0, -0.006 - at) + 0.0026 * clamp((at + 0.045) / 0.05) + more(u, v); } }; };
    const [m, n]: Vec2[] = [[-0.064, -0.05], [-0.046, 0.036]]; laid(k, picture, [0.26 / W, 1 - 0.15 / 0.27, 0.21 / W, 0.15 / 0.27], 0.2, 0.143, m!, on(0.2, 0.143, m!, 6, (u, v) => 0.0035 * Math.pow(clamp((v + 0.3 - u) / 1.3), 2)));
    laid(k, picture, [0.19 / W, 1 - 0.2 / 0.27, 0.07 / W, 0.2 / 0.27], 0.07, 0.2, n!, on(0.07, 0.2, n!, -15, (_, v) => 0.0026 + 0.011 * Math.pow(clamp((v - 0.72) / 0.28), 2) + 0.008 * Math.pow(clamp((0.25 - v) / 0.25), 2)));
  },
  (k, p) => {
    const { b } = p, shell = p.paint({ finish: 'plastic', color: '#e3e1db' }), d = 0.29, w = 0.18, e = 0.262, steel = p.paint({ finish: 'brushedSteel' }), picture = p.print('books:manual', ['#f6f4ec'], 2 * w / e, 'paper');
    b.box(shell, [-0.207, 0, -d / 2], [-0.027, 0.0032, d / 2], { ...LOOSE, bevel: 0.0011, skip: ['B'] }); b.box(shell, [0.027, 0, -d / 2], [0.207, 0.0032, d / 2], { ...LOOSE, bevel: 0.0011, skip: ['B'] }); b.box(shell, [-0.0258, 0, -d / 2], [0.0258, 0.003, d / 2], { ...LOOSE, bevel: 0.0011, skip: ['B'] });
    b.box(steel, [-0.011, 0.003, -0.128], [0.011, 0.0062, 0.128], { ...LOOSE, bevel: 0.0012, skip: ['B'] });
    for (const side of [-1, 1] as const) { const x = side * (0.0135 + w / 2), s = side < 0 ? 0 : 0.5, rise: Rise = (u, v) => { const t = side < 0 ? 1 - u : u; return 0.0045 * Math.exp(-t * 7) + 0.004 * Math.pow(clamp((t - 0.7) / 0.3), 2) * (1 - v); }; ream(k, [x - w / 2, 0.0033, -e / 2], [x + w / 2, side < 0 ? 0.0085 : 0.0125, e / 2], side < 0 ? 3 : 5); laid(k, picture, [s, 0, 0.5, 1], w, e, [x, 0], { y: side < 0 ? 0.0086 : 0.0126, columns: 7, rows: 3, rise }); }
    for (const z of [-0.088, 0, 0.088]) { b.tube(p.paint(STEEL), times(8, (i): Vec3 => { const a = Math.PI * i / 7; return [Math.cos(a) * 0.0235, 0.0085 + Math.sin(a) * 0.017, z]; }), 0.0017, { segments: 6 }); for (const s of [-1, 1]) b.cylinder(p.paint(paper('#4b4a48')), [s * 0.0232, s < 0 ? 0.0128 : 0.0166, z], [s * 0.0232, s < 0 ? 0.0136 : 0.0174, z], 0.0032, { segments: 8, bevel: 0 }); }
    pencil(p, [0.0005, 0.03], 91, '#d9a62e', { y: 0.0062, length: 0.15 }); b.occluder([-0.2, 0, -d / 2], [0.2, 0.012, d / 2]);
  },
  (k, p) => {
    const { b } = p, shell = p.paint({ finish: 'plastic', color: '#e6e4de' }), w = 0.272, d = 0.29, h = 0.066, x0 = -w / 2, t = 0.0032;
    for (const y of [0, h - t]) b.box(shell, [x0 + 0.004, y, -d / 2], [w / 2, y + t, d / 2], { ...LOOSE, bevel: 0.0011 });
    k.sheet(shell, 6, 1, (u, v) => { const a = Math.PI * (u - 0.5), c = Math.cos(a); return [x0 + 0.006 - 0.006 * Math.min(1, c * 3), h / 2 + Math.sin(a) * h / 2, (v - 0.5) * d]; }); k.sheet(shell, 1, 1, (u, v) => [x0 + 0.0052, t + (h - 2 * t) * u, (0.5 - v) * d]);
    ream(k, [x0 + 0.02, t, -d / 2 + 0.012], [w / 2 - 0.011, h - t - 0.004, d / 2 - 0.012], 9); b.occluder([x0, 0, -d / 2], [w / 2, h, d / 2]);
    laid(k, p.print('books:house', ['#efede7'], (w - 0.02) / (d - 0.014), 'plastic'), [0, 0, 1, 1], w - 0.02, d - 0.014, [0.004, 0], { y: h - 0.0002, back: '#dcdad3' });
    for (const [i, color] of ['#c4553f', '#d9a03a', '#6f9a58', '#3f8b8b', '#4c74a6', '#8a5f96'].entries()) { const z = -0.112 + i * 0.0445, y = 0.052 - i * 0.0072; b.box(p.paint(paper(color)), [w / 2 - 0.016, y, z - 0.0185], [w / 2 + 0.0085, y + 0.0011, z + 0.0185], { ...LOOSE, bevel: 0.0005 }); }
    for (const z of [-0.09, 0.09]) b.tube(p.paint(STEEL), [[x0 + 0.03, 0.02, z], [x0 + 0.03, h - 0.013, z]], 0.0016, { segments: 5 });
  },
  (k, p) => {
    const { b } = p, color = p.item.color ?? '#2f4a3c', w = 0.33, d = 0.24, tape = k.paint({ finish: 'cotton', color: '#d8cfb8' }, 'thin');
    let y = 0;
    for (let i = 0; i < 3; i++) {
      const thick = [0.025, 0.021, 0.018][i]!, card = p.paint(paper(color));
      b.place([about(p, 0.003), y, about(p, 0.003)], about(p, 1), () => {
        ream(k, [-w / 2 + 0.006, 0.0015, -d / 2 + 0.006], [w / 2 - 0.006, thick - 0.0015, d / 2 - 0.004], 4, 0.0016); for (const at of [0, thick - 0.0015]) b.box(card, [-w / 2, at, -d / 2], [w / 2, at + 0.0015, d / 2], { ...LOOSE, bevel: 0.0005 });
        b.grid(card, 1 / b.quality, 6, (u, v) => { const a = Math.PI * (v - 0.5); return [w / 2 - w * u, thick / 2 + Math.sin(a) * (thick / 2 - 0.0004), -d / 2 - Math.cos(a) * 0.004]; });
        b.box(p.paint(paper('#efece3')), [-0.115 + i * 0.075, thick * 0.55, d / 2 - 0.02], [-0.07 + i * 0.075, thick * 0.55 + 0.001, d / 2 + 0.011], LOOSE);
      });
      y += thick + 0.0004;
    }
    b.occluder([-w / 2, 0, -d / 2], [w / 2, y, d / 2]); const x = 0.052, z = d / 2 + 0.0045, up: Vec3 = [1, 0, 0];
    band(k, tape, [[x, y + 0.0012, 0.02], [x, y + 0.0012, z - 0.012], [x, y - 0.001, z], [x, y / 2, z + 0.0014], [x, 0.0012, z]], 0.012, up); band(k, tape, [[x, 0.0012, -z - 0.001], [x, y / 2, -z - 0.002], [x, y - 0.001, -z], [x, y + 0.0012, -z + 0.013], [x, y + 0.0012, 0.02]], 0.012, up);
    k.at([x, y, 0.022], () => { b.box(p.paint({ finish: 'cotton', color: '#cfc5ab' }), [-0.007, 0, -0.006], [0.007, 0.0072, 0.006], { ...LOOSE, bevel: 0.0024 }); for (const s of [-1, 1]) { band(k, tape, [[0, 0.004, 0], [s * 0.02, 0.013, -0.009], [s * 0.04, 0.011, -0.013], [s * 0.043, 0.0035, -0.011], [s * 0.02, 0.0022, -0.002], [0, 0.003, 0]], 0.0105, [0.25, 0, 0.97]); band(k, tape, [[0, 0.003, 0.002], [s * 0.016, 0.0055, 0.018], [s * 0.026, 0.0012, 0.038], [s * 0.034, 0.0012, 0.054]], 0.0105); } });
  },
  (k, p) => {
    const picture = p.print('books:brief', ['#f5f3ea'], 0.43 / 0.27, 'paper'), W = 0.43; opened(k, p.item.color ?? '#8b9094');
    k.at([-0.1, 0.0062, -0.002], () => { blank(k, '#e2dfd4', 0.182, 0.259, [0.001, 0.001], { turn: 1.4 }); laid(k, picture, [0, 0, 0.19 / W, 1], 0.182, 0.259, [0, 0], { y: 0.0011, turn: 0.6, columns: 4, rows: 6, rise: (u, v) => 0.009 * Math.pow(clamp((0.35 - v) / 0.35), 2) * (1 - 0.6 * u) }); clip(k, [0, 0.0014, -0.13]); }, { roll: -2.6 });
    for (let i = 0; i < 5; i++) { const [s, t, ds, dt] = cell(i, 2, 3); k.at([0.018, 0.0014 + i * 0.0008, 0.004], () => { laid(k, picture, [(0.19 + 0.24 * s) / W, 1 - 0.24 / 0.27 * (1 - t), 0.24 * ds / W, 0.24 / 0.27 * dt], 0.115, 0.0767, [0.106, 0], { columns: 4, rows: 2, rise: (u) => 0.0025 * Math.pow(clamp((u - 0.6) / 0.4), 2), back: WHITE }); }, { turn: 37 - i * 18.5 + about(p, 2) }); }
  },
];

/** An open album: thick leaves on cloth boards, their pages painted by `name`. */
function album(k: Shop, name: string, leaf: string, cloth: string, { loose = 0 }: { loose?: number } = {}): Brush {
  // The picture is as wide as the two pages, 1.308 times its height, and a column more for prints that lie loose.
  const share = 1.308 / (1.308 + loose), picture = k.p.print(`books:${name}`, [leaf], 1.308 + loose, 'paper'), half = 0.219, deep = 0.3;
  boards(k, cloth, half, deep, { lap: 0.006, t: 0.0034 }); spread(k, picture, { half, deep, thick: 0.015, y: 0.0034, share, bow: 16, loose: [0, 0.006], plain: leaf });
  return picture;
}
const ALBUMS: readonly ((k: Shop, p: Piece) => void)[] = [
  (k) => { const share = 1.668, picture = album(k, 'black', '#2b2a2b', '#4a3a35', { loose: 0.36 }); laid(k, picture, [1.308 / share, 1 - 0.2592, 0.36 / share, 0.2592], 0.12, 0.0864, [0.118, 0.062], { y: 0.0215, turn: -11, columns: 4, rows: 2, rise: bowed(0.004), back: '#ddd6c6' }); },
  (k, p) => {
    const { b } = p; for (const [x, z, y, turn] of [[0.119, 0.009, 0.0075, -3.5], [-0.114, 0.006, 0.0095, 2.6]] as const) blank(k, '#d5c5a2', 0.205, 0.292, [x, z], { y, turn }); album(k, 'wedding', '#e0d0b0', '#e2d6bd');
    b.box(p.paint(linen('#a99b80')), [-0.013, 0.0004, 0.147], [0.013, 0.0042, 0.158], LOOSE); for (let i = 0; i < 6; i++) { const x = -0.01 + i * 0.004; band(k, k.paint(linen('#d8caad'), 'thin'), [[x, 0.0042, 0.15], [x + about(p, 0.001), 0.0052, 0.1575], [x + about(p, 0.003), 0.003, 0.1615]], 0.0022, [1, 0, 0], 1); }
  },
  (k) => { album(k, 'summer', '#e6dabf', '#7d9a8c'); },
];

/** An open box without its lid: four walls `t` thick on a bottom, the side walls let into the others past the broken edges of both. */
function crate(k: Shop, wall: Brush, [x, z]: Vec2, w: number, h: number, d: number, t: number, bevel = 0.0015): void {
  const { b } = k, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
  for (const [a, c] of [[z0, z0 + t], [z1 - t, z1]] as const) b.box(wall, [x0, 0, a], [x1, h, c], { bevel, skip: ['B'] }); for (const [a, c] of [[x0, x0 + t], [x1 - t, x1]] as const) b.box(wall, [a, 0, z0 + t - 2 * bevel], [c, h, z1 - t + 2 * bevel], { bevel, skip: ['B', 'N', 'S'] }); b.box(wall, [x0 + t, 0, z0 + t], [x1 - t, t, z1 - t], { ...LOOSE, skip: ['B', 'N', 'S', 'E', 'W'] });
}
/** Card folders standing one behind the other from `z0` to `z1`, their tops at about `h`, leaning a little. */
function files(k: Shop, x: number, w: number, z0: number, z1: number, y: number, h: number, colors: readonly string[], n: number, each?: (z: number, top: number, i: number) => void): void {
  const { b, p } = k, step = (z1 - z0) / n;
  for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * step, top = h - between(p, 0, 0.018), t = step * between(p, 0.45, 0.75), color = colors[(i * 3 + 1) % colors.length]!; b.place([x + about(p, 0.004), y, z], about(p, 0.6), () => { b.box(p.paint(paper(color)), [-w / 2, 0, -t / 2], [w / 2, top - y, t / 2], { ...LOOSE, skip: ['B'] }); b.box(p.paint(paper('#e9e4d6')), [-w / 2 + 0.006, top - y - 0.02, -t * 0.28], [w / 2 - 0.006, top - y + 0.0022, t * 0.28], { ...LOOSE, skip: ['B'] }); }, { pitch: about(p, 1.6) }); each?.(z, top, i); }
}
/** A book lying open on its face: two flat boards and a rounded spine over the leaves, which rise into the spine. */
function facedown(k: Shop, color: string, w: number, d: number): void {
  const cloth = k.paint(linen(color)), leaves = k.paint(paper('#e9e1cd')), t = 0.0024, e = d / 2 - 0.003, high = 0.016 - t;
  // From the middle of the spine out to the fore edge: how far, the height of the cloth and that of the lowest leaf.
  const half = [[0, 0.035, 0.0205], [0.055, 0.0346, 0.0185], [0.1, 0.033, 0.0145], [0.13, 0.0306, 0.0115], [0.17, 0.0316, 0.0085], [0.45, 0.0263, 0.0012], [0.75, 0.0207, 0.0003], [1, 0.016, 0.0003]] as const;
  const at = (u: number): Vec3 => { const i = Math.round(u * 14) - 7, [x, top, low] = half[Math.abs(i)]!; return [Math.sign(i) * x * w, top, low]; }, inner = (x: number, v: number): number => Math.sign(x) * Math.min(Math.abs(x), w - 0.007 + 0.003 * v);
  k.sheet(cloth, 14, 1, (u, v) => { const [x, top] = at(u); return [x, top, (0.5 - v) * d]; }, { exact: true, dim: ([, h]) => (h > 0.0304 && h < 0.031 ? 0.7 : 1) }); k.sheet(cloth, 14, 1, (u, v) => { const [x, top] = at(u); return [x, top - t, (v - 0.5) * d]; }, { exact: true });
  k.sheet(leaves, 14, 1, (u, v) => { const [x, , low] = at(u); return [inner(x, 0), low, (v - 0.5) * 2 * e]; }, { exact: true });
  for (const s of [-1, 1]) {
    const side = (u: number): Vec3 => at(s > 0 ? u : 1 - u);
    k.sheet(cloth, 14, 1, (u, v) => { const [x, top] = side(u); return [x, top - t * (1 - v), s * d / 2]; }, { exact: true }); k.sheet(cloth, 1, 1, (u, v) => [s * w, high + t * u, s * (v - 0.5) * d]);
    k.sheet(leaves, 14, 1, (u, v) => { const [x, top, low] = side(u); return [inner(x, v), low + (top - t - low) * v, s * e]; }, { exact: true, dim: ([x, h]) => (Math.abs(x) < 0.012 ? 0.72 : h > 0.004 ? 0.88 : 1) }); k.sheet(leaves, 1, 1, (u, v) => [inner(s * w, u), 0.0003 + (high - 0.0003) * u, s * (v - 0.5) * 2 * e]);
  }
}
const MUTED = ['#a8573f', '#c8a355', '#6f8a6d', '#5d7c93', '#b9a88c', '#8f5a62', '#7f8a90'] as const;
const FLOOR: readonly ((k: Shop, p: Piece) => void)[] = [
  (k, p) => {
    const { b } = p, w = 0.4, d = 0.32, h = 0.255, gray = p.paint({ finish: 'paper', color: '#8d9091' }); crate(k, gray, [0, 0], w, h, d, 0.004);
    for (const [y, color] of [[0.19, '#3c3e40'], [0.19, '#c9c9c4']] as const) { const r = color === '#c9c9c4' ? 0.0205 : 0.0165; b.cylinder(p.paint(r > 0.02 ? STEEL : paper(color)), [0, y, d / 2 - 0.001], [0, y, d / 2 + (r > 0.02 ? 0.0016 : 0.0021)], r, { segments: 14, bevel: 0.0008 }); }
    b.box(p.paint(paper('#e6e1d3')), [-0.07, 0.075, d / 2], [0.07, 0.135, d / 2 + 0.0012], LOOSE); for (let i = 0; i < 3; i++) b.box(p.paint(paper('#9aa0a3')), [-0.055, 0.12 - i * 0.015, d / 2 + 0.0012], [0.05 - i * 0.022, 0.1235 - i * 0.015, d / 2 + 0.0018], LOOSE);
    files(k, 0, w - 0.03, -d / 2 + 0.012, d / 2 - 0.02, 0.004, h + 0.022, MUTED, 13); b.place([0.03, 0.12, 0.034], 0, () => { const sheet = p.print('books:invoice', ['#f5f3ea'], 0.19 / 0.2625, 'paper'); k.sheet(sheet, 4, 5, (u, v) => [(u - 0.5) * 0.19, v * 0.2625, 0.004 * Math.sin(u * 3) - 0.01 * v * v], { uv: (u, v) => [u, v] }); k.sheet(k.paint(paper('#e8e5db')), 4, 5, (u, v) => [(0.5 - u) * 0.19, v * 0.2625, 0.004 * Math.sin((1 - u) * 3) - 0.01 * v * v - 0.0005]); }, { roll: -3 });
  },
  (k, p) => {
    const { b } = p, tape = k.paint({ finish: 'cotton', color: '#e0d8c4' }, 'thin');
    for (const [s, cloth] of [[-1, '#7e2f2f'], [1, '#3f5d45']] as const) {
      const x = s * 0.103; b.place([x, 0, about(p, 0.006)], s * 1.2, () => {
        const h = 0.27, d = 0.31; crate(k, p.paint(linen(cloth)), [0, 0], 0.198, h, d, 0.005, 0.002); b.box(p.paint({ finish: 'brass' }), [-0.03, 0.17, d / 2], [0.03, 0.202, d / 2 + 0.0016], LOOSE); b.box(p.paint(paper('#e9e2cf')), [-0.026, 0.174, d / 2 + 0.0016], [0.026, 0.198, d / 2 + 0.0021], LOOSE);
        files(k, 0, 0.176, -d / 2 + 0.014, d / 2 - 0.014, 0.005, h + 0.03, ['#c9b48c', '#b8c0b4', '#d3c3a4', '#a9b3bd', '#c7a48d'], 7, (z, top, i) => { const at = 0.03 * ((i % 3) - 1); band(k, tape, [[at, top - 0.05, z + 0.012], [at, top + 0.002, z + 0.0105], [at, top + 0.0045, z], [at, top + 0.002, z - 0.0105], [at, top - 0.05, z - 0.012]], 0.011, [1, 0, 0], 2); if (i % 2 === 0) for (const e of [-1, 1]) band(k, tape, [[at, top + 0.005, z], [at + e * 0.018, top + 0.013, z + 0.004], [at + e * 0.026, top + 0.004, z + 0.008], [at, top + 0.0045, z]], 0.007, [0, 0.3, 1], 2); });
      });
    }
  },
  (k, p) => {
    const { b } = p, colors = ['#2f4a5c', '#b5673f', '#e0d6c0', '#5f7a5a', '#8d3b36', '#cfa24a', '#3d3f46', '#7f94a3'], slips = ['#e0b43c', '#d9775f', '#6fa38a', '#7f9fc4'];
    let y = 0;
    for (let i = 0; i < 8; i++) { const thick = [0.05, 0.046, 0.042, 0.047, 0.038, 0.04, 0.034, 0.036][i]!, long = 0.255 - i * 0.006; b.place([about(p, 0.012), y, about(p, 0.01)], about(p, 7) + (i % 3 === 1 ? 6 : 0), () => { hardback(p, { long, deep: 0.185 - i * 0.004, thick, color: colors[i]!, dress: [0, 2, 1, 3, 1, 2, 0, 1][i]! }); if (i % 2) for (const s of [0, 1, 2]) { const x = (i % 4 > 1 ? -1 : 1) * long / 2, y = thick * (0.3 + 0.2 * s), z = -0.055 + 0.042 * s + about(p, 0.008); b.box(p.paint(paper(slips[(i + s) % 4]!)), [Math.min(x * 0.8, x * 1.13), y, z], [Math.max(x * 0.8, x * 1.13), y + 0.0009, z + 0.013], LOOSE); } }); y += thick + 0.0004; }
    b.occluder([-0.12, 0, -0.085], [0.12, y, 0.085]);
    k.at([0.004, y, 0], () => { facedown(k, '#74506b', 0.108, 0.172); }, { turn: 14 });
  },
  (k, p) => {
    const { b } = p, w = 0.36, h = 0.12, d = 0.172, z = -0.08, gray = p.paint({ finish: 'paper', color: '#94979a' }); crate(k, gray, [0, z], w, h, d, 0.003);
    const lane = 0.166; for (const s of [-1, 1]) { const x = s * 0.0875; for (let i = 0; i < 20; i++) { const q = z - d / 2 + 0.01 + i * 0.0078, divider = i % 5 === 2, top = divider ? h + 0.021 : h + 0.003 + about(p, 0.0025), color = divider ? ['#c4705a', '#d9b04f', '#6f9a86', '#6d8fb0'][(i + (s > 0 ? 7 : 0)) % 4]! : ['#ece8de', '#d8d3c6', '#f1eee6'][i % 3]!; b.place([x + about(p, 0.0016), 0.003, q], 0, () => { b.box(p.paint(paper(color)), [-lane / 2 + 0.004, 0, -0.0012], [lane / 2 - 0.004, top - 0.003, divider ? 0.0004 : 0.0036], { ...LOOSE, skip: ['B'] }); }, { pitch: -4 + about(p, 1.2) }); } } b.box(gray, [-0.0015, 0.003, z - d / 2 + 0.003], [0.0015, h - 0.012, z + d / 2 - 0.003], LOOSE);
    const picture = photos(p, 'shores', 1, 2); for (const [i, x, turn] of [[0, -0.092, 6], [1, 0.094, -5]] as const) k.at([x, 0, 0.098], () => { ream(k, [-0.0742, 0, -0.0492], [0.0742, 0.0115, 0.0492], 6, 0.0018, '#efece3'); laid(k, picture, cell(i, 1, 2), 0.15, 0.1, [0.0005, 0], { y: 0.0115, turn: 1.5, columns: 4, rows: 2, rise: bowed(0.003), back: WHITE }); b.occluder([-0.074, 0, -0.049], [0.074, 0.012, 0.049]); }, { turn });
  },
  (k, p) => {
    const { b } = p, w = 0.42, h = 0.105, d = 0.2, wood = p.paint({ finish: 'pine', color: '#d2ab78' }); crate(k, wood, [0, 0], w, h, d, 0.0095, 0.0015); for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0.022, 0.082]) b.cylinder(p.paint({ finish: 'brass' }), [x * (w / 2 - 0.0048), y, z * d / 2], [x * (w / 2 - 0.0048), y, z * (d / 2 + 0.0007)], 0.0026, { segments: 7, bevel: 0 });
    for (const [i, color] of ['#e6e3d9', '#c9b48c'].entries()) b.place([-w / 2 + 0.0332 + i * 0.0245, 0.105 + i * 0.0006, -0.004 - i * 0.007], 0, () => { hardback(p, { long: 0.19 - i * 0.008, deep: 0.152, thick: 0.0215, color, dress: 1 - i }); }, { roll: 90 + i * 4 });
  },
];

/** The papers, prints, cards, folders and boxes of this group. */
export const PAPERS: PieceSet = {
  'card-rows': { size: [0.42, 0.03, 0.28], mount: 'top', build: made((k, p) => { CARDS[nth(p, 3) - 1]!(k, p); }) },
  folder: { size: [0.42, 0.1, 0.3], mount: 'top', build: made((k, p) => { FOLDERS[nth(p, 5) - 1]!(k, p); }) },
  'photo-prints': { size: [0.4, 0.015, 0.3], mount: 'top', build: made((k, p) => { PHOTOS[nth(p, 8) - 1]!(k, p); }) },
  tickets: { size: [0.28, 0.02, 0.2], mount: 'top', build: made((k, p) => { TICKETS[nth(p, 5) - 1]!(k, p); }) },
  'photo-album': { size: [0.46, 0.045, 0.32], mount: 'top', build: made((k, p) => { ALBUMS[nth(p, 3) - 1]!(k, p); }) },
  'floor-files': { size: [0.42, 0.4, 0.34], build: made((k, p) => { FLOOR[nth(p, 5) - 1]!(k, p); }) },
};
