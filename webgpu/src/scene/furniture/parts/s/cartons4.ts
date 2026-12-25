import type { Brush, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { about, between, blend, LOOSE, slab, TAU, times } from '../c/common';
import { band, carton, closed, fine, paper, sheet, T, WITHIN } from './cartons2';
import { curled, leaf } from './common';

const GOLD = '#cda85a', ORIGIN: Vec3 = [0, 0, 0];
/** A round tin of dark red enamel with a thin gold rim, open on top. */
function tin(p: Piece, r: number, h: number): void {
  const { b } = p, n = 22;
  b.lathe(p.paint({ finish: 'gloss', color: '#74262a' }), ORIGIN, [[r, 0], [r, h - 0.005]], n);
  b.lathe(p.paint({ finish: 'brass', color: GOLD }), ORIGIN, [[r, h - 0.006], [r + 0.002, h - 0.003], [r - 0.002, h]], n, 80);
  b.lathe(p.paint({ finish: 'brushedSteel', color: '#b9b3a4' }), ORIGIN, [[r - 0.002, h], [r - 0.0025, 0.002], [0, 0.002]], n);
}

/** An oak box of index cards: colored tabs between them, one card drawn halfway out. */
function cardBox(p: Piece): void {
  const { b } = p, oak = p.paint({ finish: 'oak', color: '#b98f5c' }), w = 0.172, d = 0.27, h = 0.104, t = 0.009, x = w / 2, z = d / 2, edge = p.print('cartons:cards', ['#ebe1c8'], 5, 'paper'), cream = paper(p, '#ece3cd');
  b.box(oak, [-x, 0, z - t], [x, h * 0.86, z], { ...LOOSE, bevel: 0.0018 }); b.box(oak, [-x, 0, -z], [x, h, t - z], { ...LOOSE, bevel: 0.0018 });
  for (const k of [-1, 1]) b.box(oak, [k * (x - t / 2) - t / 2, 0, t - z - 0.0025], [k * (x - t / 2) + t / 2, h, z - t + 0.0025], { ...LOOSE, bevel: 0.0018, skip: ['N', 'B'] });
  b.box(p.paint({ finish: 'brass' }), [-0.031, 0.034, z], [0.031, 0.062, z + 0.0022], { ...LOOSE, bevel: 0.001 }); b.quad(cream, [-0.027, 0.038, z + 0.0026], [0.054, 0, 0], [0, 0.02, 0], { bake: false });
  const n = 9, step = (d - 2 * t - 0.012) / n, at = (i: number): number => z - t - 0.006 - i * step;
  for (let i = 0; i < n; i++) {
    const high = 0.101 + about(p, 0.002), back = i === 3 ? 0.008 : 0.0015, wide = w / 2 - t - 0.002, lean = 0.007;
    b.quad(cream, [-wide, 0.004, at(i)], [2 * wide, 0, 0], [0, high - 0.004, -lean], { bake: false }); b.quad(edge, [-wide, high, at(i) - lean], [2 * wide, 0, 0], [0, 0.0008, back - step], { bake: false });
    for (const k of [-1, 1]) b.quad(cream, [k * wide, 0.05, at(i) - lean - (k > 0 ? 0 : step - back)], [0, 0, -k * (step - back)], [0, high - 0.05, 0], { bake: false });
  }
  for (const [i, u, color] of [[0.6, -0.05, '#c9705c'], [2, 0.012, '#6f8f6a'], [4.4, -0.036, '#4f7393'], [5.5, 0.045, '#d3a04a'], [7, -0.004, '#c9705c'], [8.2, 0.05, '#6f8f6a']] as const) b.box(paper(p, color), [u - 0.016, 0.09, at(i) - 0.0085], [u + 0.016, 0.114, at(i) - 0.0065], { ...LOOSE, skip: ['B'] });
  b.place([0.006, 0.05, at(3) - 0.012], -3, () => { sheet(b, p.print('cartons:lines', ['#f1ead8'], 1.5, 'paper'), [-0.5, 0.5], [0, 1], (u, v) => [u * 0.142, v * 0.098, -0.004 * v]); sheet(b, cream, [0.5, -0.5], [0, 1], (u, v) => [u * 0.142, v * 0.098, -0.004 * v - 0.0008]); }, { roll: 4 });
}

/** A foam bed with round holes in it, a domed cover lying in each. */
function covers(p: Piece): void {
  const { b } = p, n = b.segments(14, 8), w = 0.292, d = 0.258, r = 0.052, top = 0.05, foam = p.paint({ finish: 'rubber', color: '#7b7e81' }), shell = p.paint(p.own('plastic', '#e4e2db')), circle = (cx: number, cz: number, y: number): Vec3[] => times(n, (i): Vec3 => [cx + Math.cos(i / n * TAU) * r, y, cz - Math.sin(i / n * TAU) * r]), spots = [[-0.069, -0.06], [0.069, -0.06], [-0.069, 0.06], [0.069, 0.06]] as const;
  carton(p, { w, h: 0.066, d, deep: 0.8, swell: 0.001 });
  const x = w / 2 - T, z = d / 2 - T;
  b.polygon(foam, [[-x, top, z], [x, top, z], [x, top, -z], [-x, top, -z]], { bake: false, holes: spots.map(([u, v]) => circle(u, v, top).reverse()) });
  for (const [cx, cz] of spots) {
    b.grid(foam, n / b.quality, 0.4, (u, v) => [cx + Math.cos(u * TAU) * r, top - 0.03 * v, cz - Math.sin(u * TAU) * r], { closed: true, shade: (_, v) => 0.6 - 0.35 * v });
    b.lathe(shell, [cx, 0.026, cz], [[0.0485, 0], [0.0475, 0.014], [0.037, 0.0315], [0.018, 0.0405], [0, 0.0425]], 12, 50);
  }
}

/** A flat parcel with a big label, and the courier's slips beside it. */
function posted(p: Piece): void {
  const { b } = p, h = 0.052;
  b.place([-0.035, 0, -0.03], 4, () => {
    const on = closed(p, 0.246, h, 0.178, { tape: 0.05, run: 0.03, dents: [[1, 1, 1, 0.006], [-1, 1, 1, 0.004]] });
    sheet(b, p.print('cartons:address', ['#f3f1ea'], 1.5, 'paper'), [-0.5, 0, 0.5], [0.5, 0, -0.5], (u, v) => { const q = on(0.022 + u * 0.144, 0.026 + v * 0.096); return [q[0], q[1] + 0.0014, q[2]]; });
  });
  for (const [x, z, turn, tone] of [[0.112, 0.082, -14, '#f0e3b4'], [0.092, 0.092, 9, '#f2efe4']] as const) b.place([x, tone === '#f2efe4' ? 0.0016 : 0.0006, z], turn, () => leaf(b, p.print('cartons:slip', [tone], 0.72, 'paper'), 0.072, 0.1, { rise: curled(0.012, 1, tone === '#f2efe4' ? 1 : -1, 0.5), columns: 4, rows: 4, back: paper(p, '#e4dfd0') }));
}

/** A strip of paper that has curled up, from its foot at the origin along -z. */
function receipt(p: Piece, front: Brush, back: Brush, w: number, long: number, bend: number): void {
  const { b } = p, n = fine(p) ? 6 : 3, vs = times(n + 1, (i) => i / n), at = (u: number, v: number, off: number): Vec3 => { const a = bend * v, k = long / bend; return [(u - 0.5) * w + v * v * 0.006, (1 - Math.cos(a)) * k + off * Math.cos(a) + 0.001, -Math.sin(a) * k + off * Math.sin(a)]; };
  sheet(b, front, [0, 1], vs, (u, v) => at(u, v, 0)); sheet(b, back, [1, 0], vs, (u, v) => at(u, v, -0.0006));
}
function receipts(p: Piece): void {
  const { b } = p, white = p.print('cartons:lines', ['#f1efe8'], 0.36, 'paper'), yellow = p.print('cartons:lines', ['#efe2a6'], 0.36, 'paper'), backs = [paper(p, '#e9e6de'), paper(p, '#e6d99e')] as const;
  b.place([-0.062, 0.0745, -0.092], 24, () => tin(p, 0.0725, 0.115), { pitch: 90 });
  for (const [x, y, z, turn, bend, long, k, pitch] of [[-0.045, 0.036, 0.004, 200, 2.2, 0.13, 0, -20], [-0.02, 0.048, 0.0, 160, 1.6, 0.12, 1, 0], [-0.01, 0.02, 0.066, 30, 3.4, 0.14, 0, 0], [0.05, 0.001, 0.062, 75, 2.2, 0.13, 1, 0], [-0.052, 0.001, 0.1, -40, 3.6, 0.15, 0, 0], [0.03, 0.026, 0.03, 120, 2.6, 0.14, 0, 8], [-0.004, 0.002, 0.112, 100, 1.5, 0.12, 1, 0], [0.09, 0.001, 0.098, 10, 3, 0.13, 0, 0], [0.056, 0.022, 0.082, -25, 3.7, 0.13, 0, -6], [-0.02, 0.066, -0.004, 185, 1.4, 0.1, 0, -30], [0.118, 0.001, 0.038, 140, 2.7, 0.11, 1, 0], [0.012, 0.04, 0.05, -70, 3.2, 0.12, 0, 0], [-0.03, 0.03, 0.056, 62, 2.9, 0.11, 1, 4]] as const) b.place([x, y, z], turn, () => receipt(p, k ? yellow : white, backs[k], between(p, 0.042, 0.05), long, bend), { pitch });
  for (const [x, z, turn, color] of [[0.108, 0.006, 28, '#bfd0bd'], [0.03, 0.114, -12, '#c3cfdc']] as const) b.place([x, 0.001, z], turn, () => bill(p, color));
}
/** A banknote folded once, its halves not quite shut. */
function bill(p: Piece, color: string): void {
  const { b } = p, front = p.print('cartons:bill', [color], 1.15, 'paper'), back = paper(p, blend(color, '#ffffff', 0.15));
  leaf(b, front, 0.074, 0.064, { rise: (u) => 0.0015 + 0.012 * Math.pow(u, 2), columns: 4, back }); leaf(b, front, 0.074, 0.064);
}

/** A cookie of coarse oats, golden with a darker rim. */
function cookie(p: Piece, at: Vec3, tilt: number): void {
  const { b } = p, r = 0.034, dough = p.paint({ finish: 'cork', color: '#bd8a50' }), oat = p.paint({ finish: 'paper', color: '#e0c592' }), n = b.segments(13, 8), wide = times(n, () => between(p, 0.94, 1.05));
  b.place(at, between(p, 0, 360), () => {
    sheet(b, dough, times(n, (i) => i), [[0.97, 0], [1.02, 0.006], [0.74, 0.0115], [0, 0.0118]] as const, (i, [k, y]) => [Math.cos(i / n * TAU) * r * k * wide[i]!, y + (k > 0 && k < 1 ? about(p, 0.0009) : 0), -Math.sin(i / n * TAU) * r * k * wide[i]!], { closed: true });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, far = r * 0.26 * Math.sqrt(i + 0.5); b.place([Math.cos(a) * far, 0.0122 - far * far * 1.6, Math.sin(a) * far], i * 77, () => b.polygon(oat, times(4, (k): Vec3 => [Math.cos(k / 4 * TAU) * 0.0046, 0.0009, -Math.sin(k / 4 * TAU) * 0.0028]), { bake: false }), { pitch: about(p, 14) }); }
  }, { pitch: tilt });
}
function cookies(p: Piece): void {
  const { b } = p, r = 0.08, k = r + 0.0035;
  b.place([-0.08, 0, -0.045], 0, () => {
    tin(p, r, 0.05);
    const n = b.segments(24, 12) & ~1;
    sheet(b, paper(p, '#ece5d4'), times(n, (i) => i), [[r - 0.004, 0.041], [r - 0.012, 0.004], [0, 0.0035]] as const, (i, [q, y]) => { const f = q * (i % 2 && q > 0.075 ? 0.965 : 1); return [Math.cos(i / n * TAU) * f, y, -Math.sin(i / n * TAU) * f]; }, { closed: true, shade: (_, [, y]) => 0.72 + 5 * y });
    cookie(p, [-0.024, 0.0055, -0.014], 4); cookie(p, [0.024, 0.013, -0.03], 14);
  });
  b.place([0.082, 0, 0.058], 0, () => { b.lathe(p.paint({ finish: 'brass', color: GOLD }), ORIGIN, [[k, 0], [k + 0.0014, 0.002], [k, 0.0045]], 20, 80); b.lathe(p.paint({ finish: 'gloss', color: '#74262a' }), ORIGIN, [[k, 0.0045], [k, 0.013], [k - 0.004, 0.0165], [k - 0.018, 0.0165], [k - 0.021, 0.0185], [0, 0.0195]], 20, 30); });
}

function gift(p: Piece): void {
  const { b } = p, wrap = p.paint(p.own('paper', '#a9c4da')), pale = p.paint({ finish: 'paper', color: blend(p.item.color ?? '#a9c4da', '#ffffff', 0.14) }), ribbon = p.paint({ finish: 'cotton', color: '#e0b23c' }), loose = p.paint({ finish: 'cotton', color: '#e0b23c' }, 'thin'), w = 0.27, h = 0.066, d = 0.2, x = w / 2, z = d / 2, k = 0.0145, e = 0.0012;
  b.place([0, 0, -0.02], 0, () => {
    slab(b, wrap, [0, 0], w, d, 0.003, 0, h, { ease: 0.002, corners: 1 });
    // The wrapping turned up over each short side in a pointed flap, and its long edge taped on top.
    for (const s of [-1, 1]) b.polygon(pale, [[z - 0.004, 0.001], [0.004 - z, 0.001], [-0.024, h * 0.7], [0.024, h * 0.7]].map(([q, y]): Vec3 => [s * (x + 0.0014), y!, s * q!]), { bake: false });
    for (const [cx, turn, half, out] of [[0.03, 0, z, 0], [0, 90, x, e * 0.4]] as const) b.place([cx, 0, 0], turn, () => sheet(b, ribbon, [-k, k], [[0, half + e], [h - 0.002, half + e], [h + e + out, half - 0.002], [h + e + out, 0.002 - half], [h - 0.002, -half - e], [0, -half - e]] as const, (u, [y, v]) => [u, y, v]));
    b.place([0.03, h + 0.002, 0], 18, () => {
      const n = fine(p) ? 11 : 6;
      for (const [turn, long, high] of [[12, 0.066, 0.036], [192, 0.066, 0.036], [-52, 0.048, 0.03], [128, 0.048, 0.03]] as const) b.place(ORIGIN, turn, () => band(p, loose, times(n, (_, t): Vec3 => { const a = t * TAU; return [long * Math.pow(0.5 - 0.5 * Math.cos(a), 0.85), 0.009 + high * (0.27 * (1 - Math.cos(a)) + 0.42 * Math.sin(a)), 0]; }), (i) => [0, 0, k * (0.45 + 0.55 * Math.sin(i / (n - 1) * Math.PI))]));
      for (const [turn, long] of [[60, 0.078], [-118, 0.072]] as const) b.place(ORIGIN, turn, () => { b.mesh(loose, ([[0, 0.012, -0.007], [0, 0.012, 0.007], [long * 0.45, 0.007, -k], [long * 0.45, 0.007, k], [long, 0.002, -k], [long, 0.003, k], [long - 0.009, 0.002, 0]]), [[0, 1, 3], [0, 3, 2], [2, 6, 4], [2, 3, 6], [3, 5, 6]], 60); });
      slab(b, ribbon, [0, 0], 0.024, 0.022, 0.006, 0.001, 0.021, { ease: 0.005, corners: 1 });
    });
  });
  b.place([-0.07, 0.0006, 0.088], 9, () => leaf(b, paper(p, '#f2efe6'), 0.085, 0.055, { rise: curled(0.003, -1, -1, 0.4), columns: 3, rows: 2, back: paper(p, '#e6e2d6') }));
}

/** A box of washing powder tipped over, its flaps open, before it a clear scoop with the last of the powder. */
function detergent(p: Piece): void {
  const { b } = p, blue = '#4a7fb6', suds = p.print('cartons:suds', [blue], 1.35, 'paper'), side = paper(p, '#4577aa'), bare = paper(p, WITHIN), long = 0.2, h = 0.074, d = 0.15, x = long / 2, z = d / 2, t = 0.0025, dim = { shade: (u: number) => 0.32 + 0.5 * Math.max(0, u + 0.5) };
  b.place([-0.05, 0, -0.03], -34, () => {
    b.quad(suds, [-x, h, z], [long, 0, 0], [0, 0, -d], { bake: false }); b.quad(suds, [-x, 0, z], [long, 0, 0], [0, h, 0], { bake: false }); b.quad(side, [x, 0, -z], [-long, 0, 0], [0, h, 0], { bake: false }); b.quad(side, [-x, 0, -z], [0, 0, d], [0, h, 0], { bake: false });
    const us = [-0.5, 0, 0.5], X = (u: number): number => u * long + (u < 0 ? t : 0);
    sheet(b, bare, us, [z - t, t - z], (u, v) => [X(u), t, v], dim); sheet(b, bare, us, [t - z, z - t], (u, v) => [X(u), h - t, v], dim); sheet(b, bare, us, [t, h - t], (u, v) => [X(u), v, t - z], dim); sheet(b, bare, us, [h - t, t], (u, v) => [X(u), v, z - t], dim);
    sheet(b, bare, [z, -z], [0, h], (v, y) => [t - x, y, v], { shade: () => 0.3 });
    for (const [y, dy, w0] of [[0, 0, d], [h, 1, d]] as const) { const tip: Vec3 = [x + (dy ? 0.034 : 0.05), dy ? h + 0.034 : 0.001, 0], from = (s: number): Vec3 => [x, y, s * w0 / 2], to = (s: number): Vec3 => [tip[0], tip[1], s * (w0 / 2 - 0.004)]; const face = (flip: boolean): readonly Vec3[] => (flip ? [from(1), from(-1), to(-1), to(1)] : [from(1), to(1), to(-1), from(-1)]); b.polygon(dy ? side : bare, face(false), { bake: false }); b.polygon(dy ? bare : side, face(true).map(([a, c, e]): Vec3 => [a, c - (dy ? 0.0012 : -0.0002), e]), { bake: false }); }
    for (const s of [-1, 1]) { const pts: Vec3[] = [[x, 0.003, s * z], [x, h - 0.003, s * z], [x + 0.03, h - 0.012, s * (z + 0.026)], [x + 0.03, 0.01, s * (z + 0.026)]]; b.polygon(s > 0 ? bare : side, pts, { bake: false }); b.polygon(s > 0 ? side : bare, [...pts].reverse().map(([a, c, e]): Vec3 => [a, c, e + (s > 0 ? 0.0012 : 0.0012)]), { bake: false }); }
  });
  b.place([0.09, 0, 0.094], 196, () => {
    const clear = p.paint({ finish: 'steel', color: '#dfeaf0' }, 'glass'), lip = p.paint({ finish: 'gloss', color: '#cfdde4' }), r = 0.027, tall = 0.036;
    b.lathe(clear, ORIGIN, [[r * 0.9, 0], [r, tall]], 14); b.lathe(lip, ORIGIN, [[r, tall - 0.0012], [r + 0.0016, tall], [r - 0.0014, tall + 0.0006]], 14, 80); b.lathe(lip, ORIGIN, [[r * 0.93, 0], [r * 0.9, 0.0022]], 14);
    slab(b, clear, [r + 0.034, 0], 0.07, 0.017, 0.006, tall - 0.004, tall - 0.0005, { ease: 0.0008, corners: 2 }); for (const s of [-1, 1]) b.box(lip, [r, tall - 0.007, s * 0.0085 - 0.001], [r + 0.066, tall + 0.0006, s * 0.0085 + 0.001], { ...LOOSE, skip: ['B'] });
    b.lathe(p.paint({ finish: 'sand', color: '#e9ecec' }), [0, 0.0015, 0], [[r * 0.88, 0], [r * 0.8, 0.0085], [r * 0.3, 0.0145], [0, 0.015]], 10, 80);
  });
}

function photos(p: Piece): void {
  const { b } = p, r = 0.086, names = ['lake', 'jetty', 'rowboat'] as const, prints = names.map((name) => p.print(`cartons:${name}`, ['#f2efe7'], 1.36, 'gloss')), back = paper(p, '#e8e4da'), w = 0.106, d = 0.078;
  b.place([-0.035, 0, -0.058], 0, () => {
    tin(p, r, 0.058);
    for (let i = 0; i < 9; i++) b.place([about(p, 0.012), 0.034 + i * 0.0036, about(p, 0.012)], i * 67 + about(p, 20), () => leaf(b, prints[i % 3]!, w, d, { back }), { pitch: about(p, 13) + (i > 6 ? 12 : 0), roll: about(p, 11) });
  });
  for (const [i, x, z, turn] of [[0, -0.105, 0.092, 7], [1, 0.012, 0.102, -5], [2, 0.112, 0.07, 12]] as const) b.place([x, 0.0008, z], turn, () => leaf(b, prints[i]!, w, d, { rise: curled(0.006, i ? 1 : -1, i === 1 ? 1 : -1, 0.55), columns: 4, rows: 3, back }));
}

const SMALL: readonly ((p: Piece) => void)[] = [cardBox, covers, posted, receipts, cookies, gift, detergent, photos];
export const smallBox = (p: Piece): void => { (SMALL[Number(p.item.n ?? 1) - 1] ?? cardBox)(p); };
