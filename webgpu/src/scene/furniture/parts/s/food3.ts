import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { skin } from '../b/shapes';
import { TAU, beads, between, board, cloth, dyed, facets, knife, looks, mix, round, spots, strewn, times, tray, uneven, wire, type Stop } from './food2';

const KRAFT = '#b08a5c', PULP = '#8f918d';

/** An egg on its blunt end, 57 high. */
export const egg = (p: Piece, at: Vec3, color = '#b97f58', columns = 8): void => {
  const spots = uneven(p, 1, 5);
  round(p, 'porcelain', color, [[0, 0], [14, 4], [22, 22], [18.5, 42], [10, 53], [0, 57]], { at, columns, colors: (a, j) => mix(color, '#8f5836', Math.max(0, spots(a, j * 2)) * 0.5) });
};
/** An eighth of an apple, 64 long: its cut side up, its skin toward the front. */
function appleSlice(p: Piece, at: Vec3, turn: number, pitch: number): void {
  const { b } = p, r = 32, n = b.segments(6, 4), spot = (i: number, q: number): Vec3 => { const a = Math.PI * i / n; return [-Math.cos(a) * r, -Math.sin(a) * r * Math.sin(q), Math.sin(a) * r * Math.cos(q)]; };
  b.place(at, turn, () => {
    dyed(p, 'gloss', '#b5342b', (brush) => b.grid(brush, n / b.quality, 2, (u, v) => spot(Math.round(u * n), (1 - v) * 0.8)), { color: (u) => mix('#b5342b', '#d0a03c', Math.abs(u - 0.5) * 1.5) });
    b.polygon(p.paint({ finish: 'wax', color: '#f0e4bd' }), times(n + 1, (i) => spot(i, 0)), { bake: false });
    b.polygon(p.paint({ finish: 'wax', color: '#dcc48a' }), [[-9, 0.4, 0], [0, 0.4, 8], [9, 0.4, 0]], { bake: false });
    beads(p, 'gloss', ['#4a2c18'], [[-3, 0.4, 3.4], [4, 0.4, 3]], [3, 1.6, 1.6], 0);
  }, { pitch });
}

const lunch = (p: Piece): void => {
  const { b } = p, z = 24, wave = uneven(p, 1, 5), crumb = p.paint({ finish: 'cork', color: '#ead9b4' }), crust = p.paint({ finish: 'cork', color: '#a56d34' }), steel = '#c3c7c9';
  tray(p, 'brushedSteel', steel, [[176, 112, 22, 0], [186, 122, 26, 6], [186, 122, 26, 50], [191, 127, 28, 52.5], [185, 121, 26, 53], [181, 117, 24, 6]], { at: [-20, 0, z], corners: 3 });
  b.place([-20, 0, -72], 0, () => tray(p, 'brushedSteel', steel, [[193, 129, 28, 0], [193, 129, 28, 9], [180, 116, 24, 12]], { at: [0, 0, -64.5], corners: 3 }), { pitch: 73 });
  // Half a sandwich, its cut side up, in paper.
  b.place([-62, 6, z], 4, () => {
    for (const s of [-1, 1]) { b.box(crumb, [-41, 6, s * 14.5 - 8], [41, 57, s * 14.5 + 8], { skip: ['B'], bake: false }); for (const e of [-1, 1]) b.box(crust, [e * 43 - 2.5, 4, s * 14.5 - 8.6], [e * 43 + 2.5, 56, s * 14.5 + 8.6], { skip: ['B'], bake: false }); }
    dyed(p, 'leaf', '#7da345', (brush) => b.grid(brush, 14, 1, (u, v) => [(u - 0.5) * 88, 34 + v * (26 + wave(u * 9) * 4), 4.6 + (Math.round(u * 14) % 2 ? 2.4 : -1.4) * v]), { kind: 'thin', color: (_, v) => (v > 0.5 ? '#9dbb5c' : '#6d963a') });
    b.box(p.paint({ finish: 'wax', color: '#e3b345' }), [-42, 20, -1.2], [42, 58.5, 2], { bake: false, skip: ['B'] }); b.box(p.paint({ finish: 'wax', color: '#c9766a' }), [-40, 20, -5.6], [41, 58, -1.8], { bake: false, skip: ['B'] });
    b.grid(p.paint({ finish: 'paper', color: '#e9e6de' }, 'thin'), 18, 2, (u, v) => { const a = u * TAU, e = (c: number): number => Math.sign(c) * Math.pow(Math.abs(c), 0.3); return [e(Math.cos(a)) * (49 + v * 2), v * (44 + wave(a) * 9), -e(Math.sin(a)) * (25 + v * 3 + wave(a, 2) * 1.5)]; }, { closed: true });
  });
  for (const [i, turn] of [10, -6, 7, -12].entries()) appleSlice(p, [30 + (i % 2) * 5, 33 - i, z - 50 + i * 24], turn, -24);
};
const chapatis = (p: Piece): void => {
  const { b, random } = p, pear = (a: number): number => 1 + 0.42 * Math.pow(Math.max(0, Math.cos(a)), 3), hang = uneven(p, 1), tan = '#dfbf8d';
  board(p, [-52, 0, 0], 270, 196);
  for (const [x, y, z, r, pitch] of [[-114, 16, -26, 68, 0], [-74, 19.6, 24, 66, -2.4]] as const) {
    const edge = uneven(p, 0.03), puffy = uneven(p, 1.2);
    b.place([x, y, z], random() * 60, () => {
      round(p, 'plaster', tan, [[r, 0], [r, 2.4], [r * 0.84, 4], [r * 0.45, 4.4], [0, 4.2]], { columns: 14, over: true, form: (a) => 1 + edge(a), lift: (a, j) => (j > 1 && j < 4 ? puffy(a, j * 2) : 0), colors: ['#c0935a', '#cfa76c', tan, tan, tan] });
      spots(p, 'plaster', '#96602f', tan, strewn(p, 9, r * 0.86, [0, 0], (q, s) => 4.6 + puffy(Math.atan2(-s, q), 5) * 0.6).map((at, i) => [at, [0, 1, 0], i % 3 ? between(p, 7, 12) : between(p, 14, 20)] as const));
    }, { pitch });
  }
  b.place([42, 16, -52], -28, () => {
    round(p, 'leather', '#2f3a22', [[20, 0], [28.4, 22.5]], { columns: 11, form: pear, fine: 2 });
    round(p, 'gloss', '#c8cc72', [[28.4, 22.5], [26, 23], [15, 22.6], [11, 17]], { columns: 11, form: pear, colors: ['#5f7f2c', '#a9b94f', '#dcd98a', '#d3cf7c'] });
    b.ellipsoid(p.paint({ finish: 'gloss', color: '#7a4a26' }), [0, 20, 0], [13, 13, 13], { segments: 7, from: 0.45 });
  });
  times(b.segments(4, 3), (i) => b.place([13 + i * 16, 18 + i * 0.6, 44 - i * 2], 90 + random() * 9, () => round(p, 'gloss', '#c23b28', [[25, 0], [24.4, 4], [15, 4.2], [0, 4.4]], {
    columns: 8, colors: (a, j) => (j < 1 ? '#a82a1c' : j === 1 ? '#cf4a30' : j === 3 ? '#d8674a' : Math.round(a / TAU * 8) % 2 ? '#d9583a' : '#e2a25c'),
  }), { pitch: -14 }));
  b.place([132, 0, 4], -6, () => { tray(p, 'linen', '#e7e0d0', [[102, 178, 8, 0], [102, 178, 8, 8.6]], { corners: 1, floor: false }); cloth(p, p.print('rug-stripe', ['#efe9dc', '#5f8a5a', '#5f8a5a'], 1, 'linen'), [-1, 8, 1], 97, 172, 9, hang); });
};
const dumplings = (p: Piece): void => {
  const { b } = p, dough = '#ead9b6', edge = uneven(p, 0.14), n = b.segments(7);
  board(p, [-26, 0, -8], 300, 214, 16, '#b28350');
  round(p, 'plaster', '#ddd0b8', [[118, 0], [92, 0], [0, 0]], { at: [-50, 16.4, -26], columns: 16, form: (a) => (1 + edge(a)) / Math.hypot(Math.cos(a), 1.45 * Math.sin(a)), colors: ['#b98d5d', '#dccfb6', '#e2d7c0'] });
  times(8, (i) => b.place([-138 + (i % 4) * 59 + between(p, -3, 3), 16, (i < 4 ? -66 : -4) + between(p, -3, 3)], between(p, -12, 12), () => dyed(p, 'wax', dough, (brush) => b.grid(brush, 4 / b.quality, 7, (u, v) => {
    // From the back over a crest, which counts twice and so stays sharp, to the front.
    const t = (v - 0.5) * 1.7, k = Math.sqrt(1 - Math.pow(2 * v - 1, 2) * 0.93), row = 4 - Math.round(u * 4), pleat = Math.round(v * n) % 2 ? 1 : -1, crest = -1 + pleat * 2.4 * k, high = 13 + 13 * k + pleat * 1.2, out = [15 * k, 15 * k, crest, crest, -13 * k][row]!, y = [0, 11 * k + 1, high, high, 0][row]!, r = 33 + out;
    return [Math.sin(t) * r, y, (Math.cos(t) - 0.86) * r + out * 0.1];
  }), { color: (u, v) => (u > 0.1 && u < 0.6 ? (Math.round(v * n) % 2 ? '#f0e4c8' : '#c9b184') : dough) })));
  for (const [x, y, z] of [[52, 16, 62], [82, 17, 70], [96, 18, 40]] as const) round(p, 'wax', '#e6d4ad', [[37, 0], [34.5, 2], [0, 2.2]], { at: [x, y, z], columns: 14, colors: ['#a98d5c', '#eadbb8', '#e3d0a6'], form: (a) => 1 + edge(a + x) * 0.2 });
  b.along([-116, 32, 66], [22, 32, 78], (long) => b.lathe(p.paint({ finish: 'oak', color: '#c08f58' }), [0, -20, 0], [[0, 0], [7, 3], [6, 18], [16, 20.5], [16, long + 19.5], [6, long + 22], [7, long + 37], [0, long + 40]], 9, 45));
};
const squash = (p: Piece): void => {
  const { b, random } = p, line: Vec2[] = [[-108, 4], [-104, 18], [-76, 27], [0, 32], [32, 43], [62, 47], [88, 38], [103, 16], [106, 2]], n = line.length - 1, orange = p.paint({ finish: 'wax', color: '#e6973a' });
  const cut = [-1, -0.93, -0.62, -0.42, 0.42, 0.62, 0.93, 1], deep = [0, 0, 0, 0, -9, -13, -10, 0, 0];
  board(p, [0, 0, 0], 372, 236, 16, '#a9794a');
  for (const [x, z, turn, k] of [[-22, -58, 5, 1], [-34, 34, -7, 0.97]] as const) b.place([x, 16, z], turn, () => {
    dyed(p, 'wax', '#d8ae78', (brush) => b.grid(brush, 6, n, (u, v) => { const a = Math.PI * (1 + u), [px, w] = line[Math.round(v * n)]!; return [px, 45 + Math.sin(a) * w * 0.95, -Math.cos(a) * w]; }), { color: (u) => (u === 0 || u === 1 ? '#c99f66' : '#d8ae78') });
    dyed(p, 'wax', '#e8953a', (brush) => b.grid(brush, b.segments(7, 5) / b.quality, n, (u, v) => { const c = cut[Math.round(u * 7)]!, j = Math.round(v * n), [px, w] = line[j]!; return [px, 45 + (Math.abs(c) < 0.5 ? deep[j]! : 0), c * w]; }), {
      color: (u, v) => { const c = Math.abs(cut[Math.round(u * 7)]!), j = Math.round(v * n); return c === 1 ? '#cfa35e' : c < 0.5 && deep[j]! < 0 ? '#b8601a' : c < 0.7 && j > 2 && j < 8 ? '#dc8426' : '#ea9d41'; },
    });
    beads(p, 'wax', ['#ead9aa', '#dcc48a', '#f0e2ba'], times(b.segments(13), (i) => [36 + (i % 4) * 13 + random() * 5, 35 + random() * 2, -16 + Math.floor(i / 4) * 11 + random() * 6]), [7.4, 1.4, 4.4], 20, 'flat');
  }, { scale: k });
  for (const [x, z, y] of [[118, 26, 16], [140, 40, 16], [116, 52, 16], [144, 66, 16], [128, 44, 33]] as const) b.place([x, y, z], random() * 90, () => b.box(orange, [-9, 0, -9], [9, 17, 9], { skip: ['B'], bake: false }));
  b.place([172, 16, 96], 174, () => knife(p, 235, 38, 'oak', '#4a3324'));
};
const mackerel = (p: Piece): void => {
  const { b } = p, line: Stop[] = [[0, 0, 88, 2], [0, 0, 78, 9], [0, 0, 58, 15], [0, 0, 30, 17], [0, 0, 2, 16], [0, 0, -26, 13], [0, 0, -50, 8], [0, 0, -70, 4]], n = line.length - 1, tape = ['#c23a30', '#e0b23a', '#4c8a4a'];
  tray(p, 'plastic', '#e6e5e0', [[352, 224, 22, 0], [368, 240, 29, 21], [362, 234, 27, 22], [350, 222, 21, 4]]);
  times(3, (i) => b.place([(i - 1) * 113, 4, 0], between(p, -2, 2), () => {
    for (const s of [-1, 1]) b.place([s * 21 - 2, 9, between(p, -4, 4)], s * 2 + between(p, -3, 3), () => {
      const flank = (u: number, z: number, w: number, up = 0): Vec3 => [-Math.cos(Math.PI * u) * w, Math.max(-8, Math.sin(Math.PI * u) * w * 0.8 - 5) + up, z];
      dyed(p, 'gloss', '#9fb0b8', (brush) => b.grid(brush, 4, n, (u, v) => { const [, , z, w] = line[Math.round(v * n)]!; return flank(u, z, w); }), { color: (u, v) => (v === 0 ? '#6b7a80' : u < 0.2 ? '#c3cacc' : u < 0.4 ? '#e0e4e3' : u < 0.6 ? '#93b4bd' : u < 0.9 ? '#3a7084' : '#1d3b48') });
      // Dark bars cross its back.
      if (b.quality > 0.7) for (const [z, w] of [[50, 15.4], [38, 16.5], [24, 16.8], [10, 16.3], [-4, 15.4], [-18, 13.7], [-32, 11.8]] as const) b.polygon(p.paint({ finish: 'gloss', color: '#16303c' }), [flank(0.5, z + 5, w, 0.5), flank(0.5, z + 1, w, 0.5), flank(0.75, z - 4, w, 0.6), flank(0.75, z + 1, w, 0.6)], { bake: false });
      b.mesh(p.paint({ finish: 'gloss', color: '#54707c' }, 'thin'), [[-4, -3, -68], [4, -3, -68], [-15, -4, -98], [0, -3, -84], [15, -4, -98]], [[0, 1, 3], [0, 3, 2], [1, 4, 3]]);
      beads(p, 'gloss', ['#16191b'], [[-5, 2.4, 71]], [3, 2, 3], 0);
    });
    // The bag clings to them and is folded over at its mouth.
    const crease = uneven(p, 1.4, 3);
    b.grid(p.paint({ finish: 'gloss', color: '#dfe6e6' }, 'glass'), 3, 4, (u, v) => { const x = (u - 0.5) * 2, z = (v - 0.5) * 2; return [x * 50, 1 + 19 * (1 - Math.pow(x, 4)) * (1 - Math.pow(z, 4)) + crease(u * 5 + v * 4) * (1 - x * x), -z * 104]; });
    tray(p, 'gloss', '#d3dad9', [[106, 212, 2, 0.6], [103, 208, 2, 1.6]], { corners: 1, floor: false }); b.quad(p.paint({ finish: 'gloss', color: '#d9dcd9' }), [-50, 2, -97], [100, 0, 0], [0, 0, -8], { bake: false });
    b.grid(p.paint({ finish: 'plastic', color: tape[i]! }), 4, 1, (u, v) => { const x = (u - 0.5) * 2; return [x * 53, 1.8 + 19.6 * (1 - Math.pow(x, 4)), 18 - v * 17]; });
  }));
};
const carton = (p: Piece): void => {
  const { b } = p, at: Vec3 = [0, 0, 46], w = 268, d = 112, rough = uneven(p, 1.2), k = b.quality > 0.7 ? 1 : 2, nx = 20 / k, nz = 8 / k, deep = [[50, 36, 32, 36], [36, 18, 14, 18], [32, 14, 11, 14], [36, 18, 14, 18]];
  tray(p, 'paper', PULP, [[w - 26, d - 22, 18, 0], [w, d, 14, 43], [w + 5, d + 5, 14, 44], [w - 2, d - 2, 12, 45]], { at, floor: false });
  dyed(p, 'paper', PULP, (brush) => b.grid(brush, nx / b.quality, nz / b.quality, (u, v) => {
    const i = Math.round(u * nx) * k, j = Math.round(v * nz) * k;
    return [at[0] + (u - 0.5) * (w - 2), i % 20 === 0 || j % 8 === 0 ? 45 : deep[j % 4]![i % 4]! + rough(u * 9 + v * 5), at[2] - (v - 0.5) * (d - 2)];
  }), { color: (u, v) => { const i = Math.round(u * nx) * k % 4, j = Math.round(v * nz) * k % 4; return i === 0 && j === 0 ? '#a3a5a0' : i === 2 && j === 2 ? '#6f716e' : PULP; } });
  egg(p, [-w * 0.2, 12, 46 + d / 4], '#b97f58', 12);
  b.place([0, 45, -12], 0, () => tray(p, 'paper', PULP, [[w - 12, d - 12, 18, -32], [w + 2, d + 2, 14, -1], [w - 3, d - 3, 13, 0], [w - 14, d - 14, 18, -30]], { at: [0, 0, -d / 2], under: true }), { pitch: 52 });
};
/** Part of a cheese, between two directions. */
function cheese(p: Piece, r: number, h: number, from: number, to: number): void {
  const { b } = p, n = Math.max(3, Math.round((to - from) / TAU * 26)), sag = uneven(p, 1.2), line: Vec2[] = [[r - 4, 0], [r, 5], [r + 1, h * 0.5], [r, h - 5], [r - 5, h], [0, h]], m = line.length - 1;
  dyed(p, 'wax', '#dfc06a', (brush) => b.grid(brush, n, m / b.quality, (u, v) => { const a = from + (to - from) * u, [k, y] = line[Math.round(v * m)]!; return [Math.cos(a) * k, y + (v > 0.7 && v < 1 ? sag(a) : 0), -Math.sin(a) * k]; }), { color: (u, v) => mix(v > 0.7 ? '#e6cb7c' : '#dab75c', '#b98f3c', v === 1 ? 0 : Math.max(0, sag(u * 14, v * 9)) * 0.4) });
  const paste = p.paint({ finish: 'wax', color: '#f0dfa6' }), rind = p.paint({ finish: 'wax', color: '#d3ad52' }), dark = p.paint({ finish: 'wax', color: '#cdb066' });
  for (const [a, back] of [[from, 1], [to, -1]] as const) {
    const face = (points: readonly Vec2[], out: number): Vec3[] => (back < 0 ? [...points].reverse() : points).map(([k, y]) => [Math.cos(a) * k + Math.sin(a) * out * back, y, -Math.sin(a) * k + Math.cos(a) * out * back]);
    b.polygon(rind, face([[0, 0], ...line.slice(0, -1), [0, h]], 0), { bake: false });
    b.polygon(paste, face([[0, 2.4], [r - 6, 2.4], [r - 3, h * 0.5], [r - 6, h - 3], [0, h - 3]], 0.4), { bake: false });
    for (const [k, y, q] of [[0.3, 0.62, 3.4], [0.55, 0.3, 4], [0.72, 0.66, 2.6], [0.2, 0.25, 2.2], [0.47, 0.76, 2]] as const) b.polygon(dark, face(times(b.segments(6), (_, t): Vec2 => { const c = t * TAU * 5 / 6; return [r * k + Math.cos(c) * q * 1.25, h * y + Math.sin(c) * q]; }), 0.8), { bake: false });
  }
}
const wheel = (p: Piece): void => {
  const { b } = p;
  board(p, [0, 0, 0], 300, 214, 16, '#9c6d41');
  b.place([-42, 16, -22], 0, () => cheese(p, 78, 56, -0.62, TAU - 1.52));
  b.place([34, 16, 44], 38, () => cheese(p, 78, 56, -0.42, 0.42));
  beads(p, 'wax', ['#f0dfa6', '#e2c987'], strewn(p, 6, 46, [40, 78], () => 16), [4, 2.4, 3], 10);
};
const loaf = (p: Piece): void => {
  const { b } = p, x = -34, z = -12, n = b.segments(24), r = 92, knobbly = uneven(p, 0.025), rings: Vec2[] = [[r * 0.72, 0], [r * 0.95, 9], [r, 26], [r * 0.93, 46], [r * 0.74, 62], [r * 0.44, 72], [r * 0.16, 76], [0, 77]], wires = p.paint({ finish: 'steel', color: '#b6babd' });
  // Columns crowd around the four cuts, which stay narrow, sunken, pale and floured between dark ears.
  const way = (u: number): number => { const k = Math.round(u * n) % (n / 4); return k === 0 ? 0 : k === 1 || k === n / 4 - 1 ? 1 : 2; }, flour = uneven(p, 1, 3);
  dyed(p, 'plaster', '#a8672f', (brush) => skin(b, brush, 24, rings.length, (u, j) => { const a = u * TAU - Math.sin(u * TAU * 4) * 0.19, [k, y] = rings[j]!, s = k * (1 + knobbly(a)); return [x + Math.cos(a) * s, 24 + y + (j < 3 ? 0 : [[0, 0, 0, -3, -9, -11, -8, -6], [0, 0, 0, 1, 3, 3, 1, -6], [0, 0, 0, 0, 0, 0, 0, -6]][way(u)]![j]!), z - Math.sin(a) * s]; }), {
    color: (u, v) => { const j = Math.round(v * 7), dust = Math.max(0, flour(u * TAU, j * 1.7)); return j > 6 ? '#ead8b2' : j > 2 && way(u) === 0 ? '#efe0bf' : mix(j < 2 ? '#c08a4c' : way(u) === 1 && j > 3 ? '#85481d' : '#a9682f', '#ecdfc6', dust * 0.8); },
  });
  const y = 21, wide = 113, deep = 95, c = 14;
  b.place([-20, 0, 0], 0, () => {
    wire(p, wires, [[wide, y, -deep + c], [wide, y, deep - c], [wide - c, y, deep], [c - wide, y, deep], [-wide, y, deep - c], [-wide, y, c - deep], [c - wide, y, -deep], [wide - c, y, -deep]], 2.4, true);
    times(b.segments(11), (_, t) => { const q = (t * 2 - 1) * (wide - c); wire(p, wires, [[q, y + 1.5, -deep], [q, y + 1.5, deep]], 1.5); });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) wire(p, wires, [[sx * (wide - 3), y, sz * (deep - 10)], [sx * (wide + 1), 1, sz * (deep - 6)]], 2.4);
  });
  // The mitt, fingers under the rack: quilted, with a thumb and a bound cuff.
  b.place([102, 0, 50], -32, () => {
    const pad = (at: Vec3, turn: number, long: number, wide: number, columns: number, rows: number): void => b.place(at, turn, () => {
      const n = b.segments(columns, 3), m = b.segments(rows, 3), puffed = (k: number): boolean => (k % (n + 1) + Math.floor(k / (n + 1))) % 2 === 1;
      // Cells split along their seams, so every raised point stands in a diamond.
      facets(p, 'cotton', times((n + 1) * (m + 1), (k): Vec3 => {
        const u = k % (n + 1) / n, v = Math.floor(k / (n + 1)) / m, a = Math.PI / 2 * Math.min(1, 0.12 + v * 2), s = Math.PI * (u - 0.5);
        return [(v < 0.44 ? wide * (1 - Math.cos(a)) : wide + (long - wide) * (v - 0.44) / 0.56) - long / 2, u % 1 && v ? 15 * Math.pow(Math.cos(s), 0.5) * Math.pow(Math.sin(a), 0.5) + (puffed(k) ? 1.8 : -1.6) : 1, Math.sin(s) * wide * Math.sin(a)];
      }), times(n * m, (k) => Math.floor(k / n) * (n + 1) + k % n).flatMap((q): [number, number, number][] => { const [r, s, t] = [q + 1, q + n + 2, q + n + 1]; return puffed(q) ? [[q, r, t], [r, s, t]] : [[q, r, s], [q, s, t]]; }), (k) => (puffed(k) ? '#6a8ca3' : '#34506a'));
    });
    pad([0, 0, 0], 0, 128, 42, 6, 8); pad([18, 0, 50], 50, 72, 18, 4, 4);
    tray(p, 'cotton', '#e2d8c4', [[15, 90, 3, 0], [16, 91, 4, 15], [10, 85, 3, 19]], { at: [68, 0, 0], corners: 1 });
  });
};
const tins = (p: Piece): void => {
  const { b } = p, r = 84;
  for (const s of [-1, 1]) b.place([s * 94, 0, s * 10], s * 8, () => {
    const wall = p.paint({ finish: 'brushedSteel', color: s < 0 ? '#b4b8bb' : '#a7abaf' }), steel = p.paint({ finish: 'steel', color: '#a3a8ab' }), crinkle = uneven(p, 1, 7), n = b.segments(26);
    b.lathe(steel, [0, 0, 0], [[r + 5, 0], [r + 5, 6], [r, 6.5]], 20, 40); b.lathe(wall, [0, 0, 0], [[r, 6.5], [r + 1, 65]], 20); b.lathe(steel, [0, 0, 0], [[r + 1, 65], [r - 3.4, 66.4]], 20);
    round(p, 'paper', '#dcc7a2', [[r - 6, 94], [r - 4.4, 66], [r - 9, 12], [0, 6.4]], { columns: 26, kind: 'thin', form: (a, j) => 1 + (j % 2 ? 0 : crinkle(a, j) * (j ? 0.035 : 0.06) + (Math.round(a / TAU * n) % 2 ? 0.02 : -0.02)), lift: (a, j) => (j === 0 ? crinkle(a * 1.3) * 12 : j === 3 ? 0 : crinkle(a, j) * 2) });
    // The buckle: a plate, and a lever folded back on it.
    b.place([Math.sin(0.4 * s) * r, 0, Math.cos(0.4 * s) * r], 23 * s, () => { b.box(steel, [-18, 22, -2], [18, 48, 2.6], { bake: false, skip: ['N'] }); b.box(steel, [-6, 28, 2.6], [22, 42, 8], { bevel: 1.6, bake: false, skip: ['N'] }); });
  });
};
const cans = (p: Piece): void => {
  const { b } = p, red = p.paint({ finish: 'gloss', color: '#b03428' }), cream = p.paint({ finish: 'gloss', color: '#e9dcc0' }), tin = p.paint({ finish: 'steel', color: '#b9bdbf' }), r = 32.5, o: Vec3 = [0, 0, 0];
  tray(p, 'paper', KRAFT, [[206, 140, 5, 0], [208, 142, 5, 36], [205, 139, 4, 36.2], [203, 137, 4, 3]], { corners: 1 });
  times(5, (i) => b.place([(i % 3 - 1) * 67.5, 3, i < 3 ? -34 : 34], 0, () => { b.lathe(red, o, [[r, i < 3 ? 26 : 30], [r, 46]], 11); b.lathe(cream, o, [[r, 46], [r, 74]], 11); b.lathe(red, o, [[r, 74], [r, 101], [27, 111]], 11, 60); b.lathe(tin, o, [[27.2, 113.4], [24.6, 111], [0, 111]], 11, 60); }));
};

export const boards: PieceSet = {
  'food-board': { size: [0.38, 0.14, 0.26], mount: 'top', build: looks([lunch, chapatis, dumplings, squash, mackerel, carton, wheel, loaf, tins, cans]) },
};
