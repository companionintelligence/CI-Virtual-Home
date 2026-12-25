import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { triangulate } from '../../../geometry/triangulate';
import { DRAWINGS } from '../../../prints/names';
import type { Piece, PieceSet } from '../../kit';
import { clamp, inset, made, type Shop } from '../a/shape';
import { LOOSE, about, pick } from '../c/common';
import { PAPERS, band, boards, bulge, laid, linen, paper, spread } from './books2';
import { pencil } from './common';

const RIBBON = '#a8322c', CLOTHS = ['#3f5a6b', '#7a3e36', '#55624a', '#3b3f47', '#8a6a42'] as const;
/** The drawing a page carries, as the end of its picture's name. */
const drawn = ({ item: { n } }: Piece): string => (typeof n === 'number' && DRAWINGS[n - 1] ? `/${DRAWINGS[n - 1]!}` : '');

/** Squared paper with a corner that will not lie down, a pencil across the opposite one. */
function sketch(k: Shop, p: Piece): void {
  const w = 0.268, d = 0.197;
  laid(k, p.print(`books:squared${drawn(p)}`, ['#f6f4ee'], w / d, 'paper'), [0, 0, 1, 1], w, d, [-0.002, -0.001], { turn: about(p, 1), columns: 8, rows: 6, rise: (u, v) => 0.011 * Math.pow(clamp((v - u + 0.1) / 1.1), 3) + 0.0035 * Math.pow(clamp((u + v - 1.5) / 0.5), 2) + 0.0008 * Math.pow(Math.sin(u * 5), 2) });
  pencil(p, [0.086, 0.06], 36, pick(p, ['#3e5f86', '#4a4d52', '#8a3b32', '#c59a33']), { y: 0.0014, length: 0.126 });
}

function notebook(k: Shop, p: Piece): void {
  const { b } = p, half = 0.148, deep = 0.208, thick = 0.0072, y = 0.0024;
  boards(k, p.item.color ?? pick(p, CLOTHS), half, deep, { t: y }); spread(k, p.print(`books:notes${drawn(p)}`, ['#f3efe2'], 2 * half * 0.9 / deep, 'paper'), { half, deep, thick, y, loose: [0.003, 0.0075] });
  for (const [i, color] of ['#c4553f', '#d9ab3f', '#3f8580'].entries()) { const z = -0.078 + i * 0.031, at = y + 0.0052 - i * 0.0012; b.box(p.paint(paper(color)), [half - 0.014, at, z], [half + 0.0085, at + 0.0009, z + 0.021], { ...LOOSE, bevel: 0.0004 }); }
  pencil(p, [0.0012, 0.012], 88, '#c8962f', { y: y + 0.0034, length: 0.15 });
}

function openBook(k: Shop, p: Piece): void {
  const half = 0.141, deep = 0.18, thick = 0.0215, y = 0.0026, bow = 13, z = deep / 2;
  boards(k, p.item.color ?? pick(p, CLOTHS), half, deep, { lap: 0.004 }); spread(k, p.print(`books:text${drawn(p)}`, ['#f1ebda'], 2 * half * 0.9 / deep, 'paper'), { half, deep, thick, y, bow, loose: [0, 0.0055] });
  // The ribbon lies in the fold, a little up the right page, and drops over the tail of the book.
  const on = (x: number): number => y + bulge(x / half, thick, bow) + 0.0004;
  band(k, k.paint({ finish: 'cotton', color: RIBBON }, 'thin'), [[0.0108, on(0.0108), -z], [0.0116, on(0.0116), -0.03], [0.0104, on(0.0104), 0.03], [0.0112, on(0.0112) + 0.0003, z - 0.002], [0.0113, on(0.0112) + 0.0003, z + 0.001], [0.0117, on(0.0112) - 0.0035, z + 0.0042], [0.0126, 0.006, z + 0.0062], [0.0145, 0.0009, z + 0.0085]], 0.0058, (t) => (t < 0.65 ? [0.887, 0.461, 0] : [1, 0, 0]), 2);
}

/** Its spine to the left, its front board up. The picture shows that board over a strip of cut leaves. */
function closedBook(k: Shop, p: Piece): void {
  const { b } = p, color = p.item.color ?? '#5d6f45', T = 0.031, t = 0.003, z = 0.1125, x1 = 0.077, x0 = -0.062, back = -0.0765, w = x1 - x0, cloth = p.paint(linen(color)), [picture, leaves] = (['linen', 'paper'] as const).map((finish) => p.print(`books:cover${drawn(p)}`, [color, '#ebe2cb'], 0.9 * w / (2 * z), finish)) as [Brush, Brush];
  for (const at of [0, T - t]) b.box(cloth, [x0, at, -z], [x1, at + t, z], { ...LOOSE, bevel: 0.0011 });
  k.sheet(picture, 1, 1, (u, v) => [x0 + 0.0009 + (w - 0.0018) * u, T + 0.0002, (0.5 - v) * (2 * z - 0.0018)], { uv: (u, v) => [u, 0.1 + 0.9 * v] });
  const half: Vec2[] = [[x0 + 0.001, T - 0.0002], [x0 - 0.0014, T - 0.0017], [x0 - 0.004, T - 0.0018], [x0 - 0.0066, T - 0.0005], [x0 - 0.0102, T - 0.0035], [back + 0.0008, T * 0.72], [back, T / 2]], round = [...half.map(([x, y]): Vec2 => [x, T - y]), ...half.slice(0, -1).reverse()], n = round.length - 1;
  k.sheet(cloth, 1, n, (u, v) => { const [x, y] = round[Math.round(v * n)]!; return [x, y, (u - 0.5) * 2 * z]; }, { dim: ([x, y]) => (x > x0 - 0.005 && x < x0 && y > T / 2 ? 0.72 : 1) });
  // Its inner side shows at both ends, where the boards stand out over the leaves.
  k.sheet(cloth, 1, 1, (u, v) => [x0 + 0.001, 0.0002 + (T - 0.0004) * u, (v - 0.5) * 2 * z], { dim: () => 0.6 });
  for (const s of [-1, 1]) b.mesh(cloth, round.map(([x, y]): Vec3 => [x, y, s * z]), triangulate(round).map(([i, j, l]): readonly [number, number, number] => (s > 0 ? [i, j, l] : [i, l, j])));
  const e = z - 0.0035, far = x1 - 0.004, near = x0 - 0.003, dim = ([, y]: Vec3): number => 0.72 + 0.28 * clamp((T - t - y) / 0.004), uv = (u: number, v: number): Vec2 => [u, 0.004 + 0.09 * v];
  for (const s of [-1, 1]) k.sheet(leaves, 1, 2, (u, v) => [s > 0 ? near + (far - near) * u : far - (far - near) * u, t + (T - 2 * t) * v, s * e], { uv, dim }); k.sheet(leaves, 1, 2, (u, v) => [far, t + (T - 2 * t) * v, (0.5 - u) * 2 * e], { uv, dim });
  band(k, k.paint({ finish: 'cotton', color: RIBBON }, 'thin'), [[0.018, T * 0.52, e - 0.004], [0.0185, T * 0.52, e + 0.003], [0.0195, T * 0.42, z + 0.0032], [0.0215, 0.007, z + 0.0055], [0.025, 0.0009, z + 0.009]], 0.0062, [1, 0, 0], 3); b.occluder([back, 0, -z], [x1, T, z]);
}

/** A card of thick stock leaning back a little in the slot of a wooden block. */
function standingCard(k: Shop, p: Piece): void {
  const lean = 8, wide = 0.104, h = 0.0225, e = 0.0016, a = 0.0235, g = 0.0016, slope = Math.tan(lean * Math.PI / 180), mid = 0.0035, foot = 0.0125, at = (y: number, off: number): Vec2 => [mid - (y - foot) * slope + off, y];
  const outline: Vec2[] = [[-a, e], [-a, h - e], [-a + e, h], at(h, -g - 0.0009), at(h - 0.0009, -g), at(foot, -g), at(foot, g), at(h - 0.0009, g), at(h, g + 0.0009), [a - e, h], [a, h - e], [a, e], [a - e, 0], [-a + e, 0]], small = inset(outline, 0.0011), beech = p.paint({ finish: 'whiteOak', color: '#d2a878' });
  k.loft(beech, ([[-wide / 2, small], [-wide / 2 + 0.0013, outline], [wide / 2 - 0.0013, outline], [wide / 2, small]] as const).map(([x, ring]) => ring.map(([z, y]): Vec3 => [x, y, z])), { along: true, dim: ([, y, z]) => (y < h - 0.003 && y > 0.004 && Math.abs(z) < 0.012 ? 0.35 : 1) });
  for (const s of [-1, 1]) k.mesh(beech, small.map(([z, y]): Vec3 => [s * wide / 2, y, z]), small, small.map(() => 0), triangulate(small).flatMap(([i, j, l]) => (s < 0 ? [i, j, l] : [i, l, j])));
  const w = 0.15, tall = 0.139, t = 0.0008, stock = p.paint(paper('#e9dfc6')), bent = about(p, 0.0016), bow = (u: number): number => bent * Math.pow(2 * u - 1, 2);
  k.at([0, foot, mid], () => {
    k.sheet(p.print(`books:card${drawn(p)}`, ['#f1e8d0'], w / tall, 'paper'), 6, 1, (u, v) => [(u - 0.5) * w, v * tall, bow(u) + t], { uv: (u, v) => [u, v] }); k.sheet(stock, 6, 1, (u, v) => [(0.5 - u) * w, v * tall, bow(1 - u) - t]);
    k.sheet(stock, 6, 1, (u, v) => [(u - 0.5) * w, tall, bow(u) + t * (1 - 2 * v)]); for (const s of [-1, 1]) { k.sheet(stock, 1, 1, (u, v) => [s * w / 2, v * tall, bow(1) + s * t * (1 - 2 * u)]); }
    k.sheet(stock, 6, 1, (u, v) => [(u - 0.5) * w, 0, bow(u) - t * (1 - 2 * v)]);
  }, { pitch: -lean });
  p.b.occluder([-wide / 2, 0, -a], [wide / 2, h, a]);
}

export const books: PieceSet = {
  'standing-card': { size: [0.17, 0.16, 0.09], mount: 'top', build: made(standingCard) },
  sketch: { size: [0.28, 0.015, 0.21], mount: 'top', build: made(sketch) },
  'open-book': { size: [0.3, 0.035, 0.2], mount: 'top', build: made(openBook) },
  notebook: { size: [0.32, 0.025, 0.22], mount: 'top', build: made(notebook) },
  'closed-book': { size: [0.17, 0.035, 0.24], mount: 'top', build: made(closedBook) },
  ...PAPERS,
};
