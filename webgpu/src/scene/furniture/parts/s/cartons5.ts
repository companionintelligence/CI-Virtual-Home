import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { about, between, blend, LOOSE, pick, TAU, times } from '../c/common';
import { band, fine, paper, sheet } from './cartons2';

type Face = readonly [number, number, number];
/** A crate of pale slats nailed to four corner posts. Returns the height of its floor. */
function slatted(p: Piece, w: number, h: number, d: number, rows: number, at: Vec2 = [0, 0], bevel = 0.002): number {
  const { b } = p, t = 0.009, gap = 0.014, x = w / 2, z = d / 2, tall = (h - 0.01 - gap * (rows - 1)) / rows, nail = p.paint({ finish: 'steel', color: '#6b6a66' }), wood = (): Brush => p.paint({ finish: 'pine', color: blend('#d9bf95', p.random() < 0.5 ? '#b6936a' : '#efe2c8', p.random() * 0.4) });
  b.place([at[0], 0, at[1]], 0, () => {
    const post = wood(), in2 = t + 0.011;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(post, [sx * (x - in2) - 0.011, 0, sz * (z - in2) - 0.011], [sx * (x - in2) + 0.011, h - 0.006, sz * (z - in2) + 0.011], { ...LOOSE, upright: true, skip: ['B', sx > 0 ? 'E' : 'W', sz > 0 ? 'S' : 'N'] });
    for (let i = 0; i < rows; i++) {
      const y = 0.01 + i * (tall + gap), ease = { ...LOOSE, bevel: i === rows - 1 && fine(p) ? bevel : 0 };
      for (const s of [-1, 1]) {
        b.box(wood(), [-x, y, s > 0 ? z - t : -z], [x, y + tall + about(p, 0.001), s > 0 ? z : t - z], ease); b.box(wood(), [s > 0 ? x - t : -x, y, t - z + 0.0005], [s > 0 ? x : t - x, y + tall + about(p, 0.001), z - t - 0.0005], { ...ease, skip: ['N', 'S'] });
        for (const v of [0.3, 0.72]) b.quad(nail, [s * (x - 0.02) - 0.002, y + tall * v, z + 0.0006], [0.004, 0, 0], [0, 0.004, 0], { bake: false });
      }
    }
    for (let i = 0; i < 3; i++) b.quad(wood(), [t - x, 0.014, z - t - 0.004 - i * (d - 0.02) / 3], [w - 2 * t, 0, 0], [0, 0, 0.008 - (d - 0.02) / 3], { bake: false });
  });
  return 0.0145;
}

/** Leaves around a stem: how many, how far they reach, how steeply they rise and the turn of the first; `wide` at their middle. */
type Whorl = readonly [count: number, far: number, up: number, turn: number, wide: number];
const HABITS: readonly { colors: readonly string[]; near: readonly Whorl[]; far: readonly Whorl[] }[] = [
  { colors: ['#8fa98c', '#7c9a86', '#8a8f9a', '#a08a94'], near: [[7, 1, 0.28, 0, 0.42], [5, 0.72, 0.62, 0.4, 0.56], [3, 0.42, 1.05, 0.2, 0.8]], far: [[5, 1, 0.35, 0, 0.6], [3, 0.6, 0.8, 0.4, 0.8]] },
  { colors: ['#6f936a', '#5f8468', '#7d9560'], near: [[6, 1, 0.62, 0, 0.2], [5, 1.05, 0.95, 0.4, 0.2], [4, 0.95, 1.25, 0.2, 0.2]], far: [[4, 1.05, 0.75, 0, 0.3], [3, 1, 1.15, 0.4, 0.3]] },
  { colors: ['#9aa877', '#7f9a72', '#b09a7c'], near: [[8, 0.8, 0.12, 0, 0.4], [5, 0.62, 0.5, 0.5, 0.5], [3, 0.4, 1, 0.2, 0.7]], far: [[5, 0.8, 0.25, 0, 0.55], [3, 0.5, 0.8, 0.4, 0.7]] },
];
function succulent(p: Piece, i: number): void {
  const { b } = p, h = 0.068, { colors, near, far } = HABITS[i * 2 % 5 % 3]!, color = pick(p, colors), pot = pick(p, ['#b5694a', '#a65f45', '#b87a58', '#cfc7b8']), points: Vec3[] = [], faces: Face[] = [], reach = between(p, 0.05, 0.057);
  b.lathe(p.paint({ finish: 'terracotta', color: pot }), [0, 0, 0], fine(p) ? [[0.028, 0], [0.036, h - 0.015], [0.0398, h - 0.0135], [0.0345, h]] : [[0.028, 0], [0.0395, h], [0.034, h]], 8, 30); b.lathe(p.paint({ finish: 'soil' }), [0, h - 0.005, 0], [[0.0345, 0], [0, 0.003]], 7);
  for (const [n, out, up, turn, wide] of fine(p) ? near : far) for (let k = 0; k < n; k++) {
    const a = (k + turn) / n * TAU, long = reach * out * between(p, 0.92, 1.08), w = reach * wide * (0.6 + 0.4 * out) / 2, on = (t: number, side: number, lift: number): Vec3 => { const q = long * t * Math.cos(up); return [Math.cos(a) * q - Math.sin(a) * side, h + 0.001 + long * t * Math.sin(up) + lift + 0.012 * t * t, -Math.sin(a) * q - Math.cos(a) * side]; }, m = points.length;
    points.push(on(0.04, 0, 0), on(0.58, -w, 0.0045), on(0.58, w, 0.0045), on(0.55, 0, -0.0025), on(1, 0, 0.004)); faces.push([m, m + 1, m + 3], [m, m + 3, m + 2], [m + 1, m + 4, m + 3], [m + 3, m + 4, m + 2]);
  }
  b.mesh(p.paint({ finish: 'leaf', color: blend(color, '#d9b8b4', p.random() * 0.25) }, 'thin'), points, faces, 70);
}
function nursery(p: Piece): void {
  const { b } = p, floor = slatted(p, 0.54, 0.088, 0.4, 2, [0, 0], 0), stick = p.paint({ finish: 'pine', color: '#d8c09a' }), white = paper(p, '#efece2');
  for (let i = 0; i < 11; i++) b.place([-0.186 + (i % 4) * 0.124 + about(p, 0.005), floor, -0.122 + Math.floor(i / 4) * 0.122 + about(p, 0.005)], 0, () => {
    b.place([0, 0, 0], between(p, 0, 360), () => succulent(p, i));
    b.place([0.027, 0.06, 0.008], between(p, -16, 16), () => { b.quad(stick, [-0.0024, 0, 0], [0.0048, 0, 0], [0, 0.046, 0], { bake: false }); b.box(white, [-0.0145, 0.034, 0.0004], [0.0145, 0.058, 0.002], { ...LOOSE, skip: ['B', 'N', 'E', 'W'] }); }, { pitch: -9, roll: about(p, 8) - 6 });
  });
}

/** A posy of roses from above: a cushion as lumpy as the flowers painted on it, over a collar of paper. */
function posy(p: Piece, at: Vec3, r: number, top: Brush, collar: Brush): void {
  const { b } = p, n = fine(p) ? 6 : 4, heads: readonly Vec2[] = [[0, 0], ...times(6, (i): Vec2 => { const a = (i + 0.3) / 6 * TAU; return [Math.cos(a) * 0.6, Math.sin(a) * 0.6]; })];
  b.place(at, between(p, 0, 360), () => {
    b.grid(top, n / b.quality, n / b.quality, (u, v) => { const x = u * 2 - 1, z = 1 - v * 2, X = x * Math.sqrt(1 - z * z / 2), Z = z * Math.sqrt(1 - x * x / 2), far = Math.min(1, X * X + Z * Z); return [X * r, 0.05 * Math.sqrt(1 - far * 0.86) + heads.reduce((s, [q, w]) => Math.max(s, 0.011 * (1 - (Math.pow(X - q, 2) + Math.pow(Z - w, 2)) / 0.12)), 0), Z * r]; });
    b.lathe(collar, [0, 0, 0], [[r * 0.5, -0.06], [r * 0.99, 0.02]], 9);
  });
}
function posies(p: Piece): void {
  const { b } = p, floor = slatted(p, 0.54, 0.15, 0.4, 3), tops = [['#d98a9b', '#efe4dc'], ['#efe4dc', '#e0a3ae']].map(([a, c]) => p.print('cartons:posy', ['#4f6b3f', a!, c!, '#6f8f58'], 1, 'cotton')), collar = paper(p, '#e9dfcb'), petal = ['#e3a4b0', '#f0e6df'].map((color) => p.paint({ finish: 'cotton', color }, 'thin'));
  for (let i = 0; i < 12; i++) posy(p, [-0.19 + (i % 4) * 0.1265 + about(p, 0.004), 0.118 + about(p, 0.006), -0.124 + Math.floor(i / 4) * 0.124 + about(p, 0.004)], 0.066, tops[(i + (i >> 2)) % 2]!, collar);
  b.box(p.paint({ finish: 'leaf', color: '#3f5536' }), [-0.25, floor, -0.18], [0.25, 0.09, 0.18], { ...LOOSE, skip: ['B', 'N', 'S', 'E', 'W'] });
  for (const [i, [x, y, z]] of ([[-0.127, 0.128, -0.06], [0, 0.132, 0.064], [0.13, 0.13, -0.06], [-0.13, 0.126, 0.066], [0.1, 0.152, 0.197], [-0.16, 0.1515, 0.1965], [0.265, 0.152, 0.05]] as const).entries()) b.place([x, y, z], between(p, 0, 360), () => b.grid(petal[i % 2]!, 2, 1, (u, v) => [(u - 0.5) * 0.026 * (0.6 + 0.4 * v), 0.006 * Math.pow(2 * u - 1, 2), (0.5 - v) * 0.022]), { pitch: about(p, 20) });
}

type Head = 'poppy' | 'cornflower' | 'daisy' | 'rose';
/** Petal and eye colors, petals, how deep the notches between them are, how deep the cup and its radius. */
const HEADS: Record<Head, readonly [color: string, eye: string, petals: number, notch: number, cup: number, r: number]> = {
  poppy: ['#b5341f', '#2d2622', 5, 0.86, 0.5, 0.027], cornflower: ['#4d6cb0', '#3a4a86', 7, 0.55, 0.4, 0.019], daisy: ['#efece2', '#d9a93c', 8, 0.68, 0.12, 0.021], rose: ['#dc93a2', '#bd6a7e', 5, 0.92, 0.95, 0.017],
};
function bloom(p: Piece, kind: Head, at: Vec3, out: Vec3): void {
  const { b } = p, near = fine(p), [color, eye, petals, notch, cup, r] = HEADS[kind], n = petals * (near ? 2 : 1), dark = p.paint({ finish: 'cotton', color: eye }), points: Vec3[] = [[0, -r * cup * 0.4, 0], ...times(n, (i): Vec3 => { const a = i / n * TAU, dip = i % 2 && n > petals, k = r * (dip ? notch : between(p, 0.94, 1.08)); return [Math.cos(a) * k, r * cup * (dip ? 0.52 : 0.7), -Math.sin(a) * k]; })];
  b.along(at, [at[0] + out[0], at[1] + out[1], at[2] + out[2]], () => {
    b.mesh(p.paint({ finish: 'cotton', color: blend(color, '#ffffff', p.random() * 0.12) }, 'thin'), points, times(n, (i): Face => [0, i + 1, (i + 1) % n + 1]), 80);
    const k = r * (kind === 'rose' ? 0.6 : 0.4), y = r * cup * (kind === 'rose' ? 0.35 : 0) + 0.0016;
    b.polygon(dark, times(near ? 6 : 4, (i): Vec3 => [Math.cos(i / (near ? 6 : 4) * TAU) * k, y, -Math.sin(i / (near ? 6 : 4) * TAU) * k]), { bake: false });
  });
}
/** A jar of garden flowers with a cream ribbon around its neck, on the last one still untied. Its stems and the water are a picture on the glass. */
function jarOf(p: Piece, at: Vec3, main: Head, loose = false): void {
  const { b } = p, near = fine(p), leaf = p.paint({ finish: 'leaf', color: '#7c9660' }, 'thin'), stem = p.paint({ finish: 'leaf', color: '#64804f' }, 'thin'), cream = p.paint({ finish: 'cotton', color: '#ebe2cb' }), soft = p.paint({ finish: 'cotton', color: '#ebe2cb' }, 'thin'), all: readonly Head[] = ['poppy', 'cornflower', 'daisy', 'rose'], n = near ? (loose ? 6 : 5) : 4, foot = loose ? 0 : 0.028;
  b.place(at, loose ? 0 : about(p, 40), () => {
    b.grid(p.print('cartons:stems', ['#aebfb2'], 0.214 / (0.068 - foot), 'gloss'), 9, 0.4, (u, v) => [Math.cos(u * TAU) * 0.034, foot + v * (0.068 - foot), -Math.sin(u * TAU) * 0.034], { closed: true, shade: (_, v) => 0.62 + 0.38 * v });
    b.lathe(p.paint({ finish: 'steel', color: '#c3d8d2' }, 'glass'), [0, 0, 0], [[0.034, 0.068], [0.0275, 0.083], ...(loose ? [[0.0275, 0.096] as const] : [])], 9, 60);
    if (near && loose) b.lathe(p.paint({ finish: 'gloss', color: '#d5e0dd' }), [0, 0, 0], [[0.0288, 0.095], [0.0262, 0.0972]], 9);
    b.polygon(p.paint({ finish: 'leaf', color: '#4c6640' }), times(7, (i): Vec3 => [Math.cos(i / 7 * TAU) * 0.0265, 0.088, -Math.sin(i / 7 * TAU) * 0.0265]), { bake: false });
    b.lathe(cream, [0, 0.0815, 0], [[0.0292, 0], [0.0288, 0.0095]], 9, 80);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + about(p, 0.3), k = i === 0 ? 0.1 : 0.55 + 0.45 * p.random(), x = Math.cos(a) * 0.036 * k, z = -Math.sin(a) * 0.036 * k, y = 0.137 + 0.026 * (1 - k) + about(p, 0.008);
      bloom(p, i % 3 === 0 ? main : pick(p, all), [x * 1.15, y, z * 1.15], [x, 0.03, z]);
      band(p, stem, [[x * 0.3, 0.086, z * 0.3], [x * 1.1, y, z * 1.1]], [Math.cos(a * 3) * 0.0015, 0, Math.sin(a * 3) * 0.0015]);
    }
    if (near) for (let i = 0; i < 2; i++) { const a = i * 2.6 + 0.5, on = (turn: number, r: number, y: number): Vec3 => [Math.cos(a + turn) * r, y, -Math.sin(a + turn) * r]; b.mesh(leaf, [on(0, 0.012, 0.102), on(0.25, 0.038, 0.124), on(0, 0.058, 0.13), on(-0.25, 0.038, 0.124)], [[0, 3, 2], [0, 2, 1]]); }
    if (loose) for (const path of [[[0.012, 0.086, 0.0275], [0.024, 0.066, 0.037], [0.03, 0.03, 0.042], [0.036, 0.004, 0.046], [0.062, 0.002, 0.05], [0.086, 0.004, 0.036]], [[0.004, 0.086, 0.0285], [-0.004, 0.062, 0.036], [-0.012, 0.02, 0.04], [-0.02, 0.003, 0.046], [-0.044, 0.002, 0.044]]] as const) band(p, soft, path, (i) => (i < 3 ? [0.0045, 0.001, -0.001] : [0.0012, 0, 0.0045]));
    else b.mesh(soft, [[0, 0.086, 0.03], [0.017, 0.094, 0.034], [0.018, 0.081, 0.036], [-0.017, 0.094, 0.034], [-0.018, 0.081, 0.036]], [[0, 2, 1], [0, 3, 4]]);
  });
}
function jars(p: Piece): void {
  const floor = slatted(p, 0.42, 0.105, 0.25, 2, [0, -0.075], 0), kinds: readonly Head[] = ['poppy', 'daisy', 'cornflower', 'rose', 'cornflower', 'poppy', 'daisy'];
  kinds.forEach((kind, i) => { jarOf(p, [i < 4 ? -0.144 + i * 0.096 : -0.098 + (i - 4) * 0.098, floor + 0.012, i < 4 ? -0.128 : -0.03], kind); });
  jarOf(p, [0.05, 0, 0.13], 'rose', true);
}

/** Notebooks of twelve years side by side, their cloth spines faded, the first drawn halfway up. */
function years(p: Piece): void {
  const { b } = p, floor = slatted(p, 0.54, 0.15, 0.27, 3), cream = paper(p, '#e2d6ba'), colors = ['#8c4a44', '#5f7487', '#a88a4e', '#6f7f63', '#7a5a6b', '#b07a55', '#4f6a72', '#97886f', '#8a5d3f', '#6a6f8c', '#a3625a', '#58705c'];
  let x = -0.236;
  for (const [i, color] of colors.entries()) {
    const thick = between(p, 0.03, 0.041), tall = between(p, 0.205, 0.236), deep = 0.165, half = thick / 2 - 0.001, front = 0.09 + about(p, 0.005), board = paper(p, blend(color, i % 2 ? '#2f2c2a' : '#8d8577', 0.45)), cloth = p.paint({ finish: 'linen', color: blend(color, '#cfc6b4', between(p, 0.1, 0.34)) });
    b.place([x + thick / 2, floor + (i === 0 ? 0.098 : 0), front], about(p, 1.6), () => {
      for (const s of [-1, 1]) b.box(board, [s > 0 ? half - 0.003 : -half, 0, -deep], [s > 0 ? half : 0.003 - half, tall, -0.004], { ...LOOSE, skip: ['B', 'S'] });
      b.quad(cream, [0.003 - half, tall - 0.005, -0.004], [2 * half - 0.006, 0, 0], [0, 0, 0.008 - deep], { bake: false });
      sheet(b, cloth, [-1, -0.94, -0.4, 0.4, 0.94, 1], [0, 0.012, tall - 0.01, tall + 0.001], (u, y) => [u * (half + 0.0012), y, Math.abs(u) === 1 ? -0.02 : 0.0055 * (1 - u * u) + (y > 0.012 && y < tall - 0.002 ? 0 : -0.0012)]);
      b.quad(paper(p, '#e9e2cf'), [-half * 0.62, tall * 0.7, 0.0068], [half * 1.24, 0, 0], [0, 0.026, 0], { bake: false });
    }, { roll: i === 0 ? 3 : about(p, 1.2) });
    x += thick + 0.0015;
  }
}

const VASES: readonly (readonly Vec2[])[] = [[[0.024, 0], [0.029, 0.03], [0.012, 0.062], [0.0095, 0.095], [0.0145, 0.108]], [[0.02, 0], [0.022, 0.05], [0.011, 0.072], [0.011, 0.1], [0.014, 0.106]], [[0.018, 0], [0.032, 0.022], [0.0115, 0.05], [0.0095, 0.105], [0.013, 0.112]]];
/** Bud vases bedded in shredded paper, two rolled runners and a reel of ribbon. */
function table(p: Piece): void {
  const { b } = p, shred = ['#efe6cf', '#e2d5b6'].map((color) => p.paint({ finish: 'paper', color }, 'thin')), linen = p.paint({ finish: 'linen', color: '#e6d5ab' }), pink = p.paint({ finish: 'cotton', color: '#c98f97' }), white = paper(p, '#ebe5d6'), n = fine(p) ? 54 : 26, k = 0.026, l = 0.25, r = 0.045, lip = p.paint({ finish: 'gloss', color: '#d9e4e0' });
  slatted(p, 0.54, 0.13, 0.4, 3);
  b.grid(p.print('cartons:shreds', ['#e6dabb', '#cdbb93'], 1.38, 'paper'), 9, 6, (u, v) => [(u - 0.5) * 0.51, 0.072 + 0.01 * Math.sin(u * 23 + v * 9) + 0.009 * Math.sin(v * 19 - u * 7), (0.5 - v) * 0.37]);
  for (let i = 0; i < n; i++) { const x = between(p, -0.235, i % 3 ? 0.09 : 0.23), z = between(p, -0.17, 0.17), a = p.random() * TAU, far = between(p, 0.018, 0.036), y = 0.08 + about(p, 0.008), dx = Math.cos(a) * far, dz = Math.sin(a) * far; band(p, shred[i % 2]!, [[x - dx, y, z - dz], [x + dz * 0.4, y + between(p, 0.008, 0.02), z - dx * 0.4], [x + dx, y + about(p, 0.005), z + dz]], [Math.sin(a) * -0.0024, 0, Math.cos(a) * 0.0024]); }
  for (const [i, [x, z]] of ([[-0.2, -0.118], [-0.118, -0.128], [-0.035, -0.112], [-0.205, -0.012], [-0.118, -0.03], [-0.03, -0.004]] as const).entries()) b.place([x, 0.068, z], i * 50, () => { const form = VASES[i % 3]!, [w, y] = form[4]!; b.lathe(p.paint({ finish: 'steel', color: ['#7fae9f', '#8fb0c8', '#c9a965'][i % 3]! }, 'frosted'), [0, 0, 0], form, 8, 60); b.lathe(lip, [0, y, 0], [[w + 0.0008, -0.0008], [w - 0.0022, 0.0012]], 8); }, { roll: about(p, 8), pitch: about(p, 8) });
  for (const [z, x] of [[0.092, -0.1], [0.148, -0.085]] as const) b.place([x, 0.104, z], 2, () => b.along([-l / 2, 0, 0], [l / 2, 0, 0], () => { b.lathe(linen, [0, 0, 0], fine(p) ? [[0, 0.002], [k * 0.45, 0.006], [k * 0.93, 0], [k, 0.004], [k, l - 0.004], [k * 0.93, l], [k * 0.45, l - 0.006], [0, l - 0.002]] : [[0, 0.004], [k, 0], [k, l], [0, l - 0.004]], 10, 40); }));
  b.place([0.155, 0.088, 0.03], 0, () => { b.lathe(white, [0, 0, 0], [[r, 0], [r, 0.003]], 15); b.lathe(pink, [0, 0.003, 0], [[r * 0.92, 0], [r * 0.92, 0.026]], 15); b.lathe(white, [0, 0.029, 0], [[r, 0], [r, 0.003], [0.013, 0.0032], [0.012, -0.012]], 15, 30); band(p, p.paint({ finish: 'cotton', color: '#c98f97' }, 'thin'), [[-0.02, 0.016, r * 0.9], [0.012, 0.016, r * 0.96], [0.04, 0.015, r * 1.06], [0.058, 0.01, r * 1.35], [0.05, 0.006, r * 1.8]], [0, 0.0125, 0]); }, { pitch: -9, roll: -6 });
}

const CRATES: readonly ((p: Piece) => void)[] = [nursery, posies, jars, years, table];
export const crate = (p: Piece): void => { (CRATES[Number(p.item.n ?? 1) - 1] ?? nursery)(p); };
