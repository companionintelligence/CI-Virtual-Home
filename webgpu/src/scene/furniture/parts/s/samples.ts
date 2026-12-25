import { curve, type Brush, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { Shop } from '../a/shape';
import { outward, slab } from '../b/shapes';
import { LOOSE, TAU, about, between, blend, times } from '../c/common';
import { BRASS, roundRect } from '../o/common';
import { curled, leaf, pencil } from './common';
import { BLANK, SILVER, look, museum, plate, rim, upright } from './samples2';
import { media, records } from './samples3';

const KRAFT: Surface = { finish: 'paper', color: '#b58d60' }, OAK: Surface = { finish: 'oak', color: '#b98c5a' };
/** A flat card lying in the current frame, its picture on top. */
const card = (p: Piece, face: Brush, w: number, d: number, t: number, edge: Surface = BLANK): void => { p.b.prism(face, [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]], 0, t, { sides: p.paint(edge), bake: false }); };
/** What an ink of this color is printed with: some colors are metals. */
function inkOf(color: string): Surface {
  const n = Number.parseInt(color.slice(1), 16), [r, g, c] = [n >> 16, n >> 8 & 255, n & 255];
  return Math.max(r, g, c) - Math.min(r, g, c) < 20 && r > 150 ? { finish: 'brushedSteel', color } : Math.abs(r - g - 68) < 25 && Math.abs(g - c - 50) < 25 ? { finish: 'copper', color: blend(color, '#e08a58', 0.5) } : { finish: 'plastic', color };
}
/** Which of the nine papers lie in the fan, from the lowest to the uppermost. */
const ORDER = [1, 4, 5, 6, 3, 7, 2, 8, 0], EACH = 14;
function papers(p: Piece): void {
  const { b } = p, k = new Shop(p), w = 0.1, d = 0.145, t = 0.0009, c = b.segments(2, 1), r = b.segments(3, 2), n = 2 * (c + r), ink = p.paint(inkOf(p.item.color ?? '#b5713c')), edge = p.paint({ finish: 'paper', color: '#cbbfa6' });
  const walk = (s: number): Vec2 => { const q = s * n; return q <= c ? [q / c, 0] : q <= c + r ? [1, (q - c) / r] : q <= 2 * c + r ? [1 - (q - c - r) / c, 1] : [0, 1 - (q - 2 * c - r) / r]; };
  ORDER.forEach((cell, i) => {
    // Each lies on the ones before it with its left side and on the table with its right.
    const face = p.print('samples:papers', ['#ffffff'], w / d, cell === 2 ? 'wool' : cell === 4 ? 'linen' : 'paper'), curl = i === 8 ? 0.03 : 0, at = (u: number, v: number, off = 0): Vec3 => [(u - 0.5) * w, i * t * (1 - v) + v * (1 - u) * 2.3 * t + t + curl * Math.max(0, u - 0.5) * Math.max(0, v - 0.34) + off, -v * d];
    b.place([about(p, 0.003), 0, 0.053 + about(p, 0.003)], 4 * EACH - i * EACH + about(p, 1.8), () => {
      k.sheet(face, c, 3, (u, v) => at(u, v), { uv: (u, v) => [(cell % 3 + u) / 3, (Math.floor(cell / 3) + v) / 3], exact: true });
      b.grid(edge, n / b.quality, 1 / b.quality, (s, y) => { const [u, v] = walk(s); return at(u, v, (y - 1) * t * 0.9); });
      const [q0, q1, q2] = [at(0.055, 0.8, 0.0004), at(0.285, 0.8, 0.0004), at(0.055, 0.955, 0.0004)];
      b.quad(ink, q0, [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]], [q2[0] - q0[0], q2[1] - q0[1], q2[2] - q0[2]], { bake: false });
    });
  });
  k.done();
}

/** An open tin with a knife across its rim, and what the color looks like on card. */
function paint(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#c98a3a', ink = p.paint({ finish: 'gloss', color }), tin = p.paint(SILVER), h = 0.05, x = -0.082, z = -0.034;
  b.place([x, 0, z], 0, () => {
    b.lathe(tin, [0, 0, 0], [[0.044, 0], [0.0468, 0.0015], [0.0455, 0.005]], 18); b.lathe(p.paint({ finish: 'paper', color: '#ebe4d3' }), [0, 0, 0], [[0.0455, 0.005], [0.0455, 0.045]], 18); b.lathe(ink, [0, 0, 0], [[0.0459, 0.014], [0.0459, 0.03]], 18);
    b.lathe(tin, [0, 0, 0], [[0.0455, 0.045], [0.0475, 0.0475], [0.0452, h], [0.0425, h - 0.002], [0.0425, 0.041]], 18, 40);
    b.lathe(ink, [0, 0, 0], [[0.0428, 0.0425], [0.03, 0.0408], [0, 0.0425]], 18, 60);
    // Where the knife was wiped the color ran down outside.
    b.place([0.008, 0, 0.0462], 10, () => { b.ellipsoid(ink, [0, h - 0.004, -0.001], [0.0075, 0.006, 0.0035], { segments: 7 }); b.ellipsoid(ink, [0.001, h - 0.016, -0.0005], [0.0035, 0.012, 0.0022], { segments: 6 }); });
    b.place([0.004, h, 0.012], -62, () => {
      const steel = p.paint({ finish: 'chrome', color: '#b9bdc0' });
      b.prism(steel, [[-0.062, 0.004], [-0.055, 0.0085], [-0.03, 0.0105], [0.012, 0.007], [0.034, 0.0032], [0.034, -0.0032], [0.012, -0.007], [-0.03, -0.0105], [-0.055, -0.0085], [-0.062, -0.004]], 0.0004, 0.0016, { bake: false });
      b.prism(ink, [[-0.064, 0.003], [-0.052, 0.0098], [-0.032, 0.0085], [-0.018, 0.0104], [-0.006, 0.003], [-0.012, -0.004], [-0.03, -0.0118], [-0.055, -0.009]], 0.001, 0.0036, { bake: false });
      b.tube(steel, [[0.03, 0.0012, 0], [0.044, 0.0095, 0], [0.056, 0.0105, 0]], 0.0028, { segments: 6, caps: false });
      b.along([0.052, 0.0105, 0], [0.142, 0.0065, 0], (l) => { b.lathe(p.paint(BRASS), [0, 0, 0], [[0.0046, 0], [0.0052, 0.011]], 8); b.lathe(p.paint({ finish: 'cherry', color: '#7d452a' }), [0, 0, 0], [[0.0058, 0.011], [0.0066, 0.03], [0.0092, l * 0.72], [0.008, l * 0.94], [0, l]], 8, 50); });
    });
  });
  b.place([0.062, 0, -0.056], 0, () => { b.lathe(tin, [0, 0, 0], [[0.0478, 0], [0.0478, 0.0075], [0.045, 0.009], [0.0425, 0.0068], [0, 0.0068]], 18, 40); });
  // The card leans on the lid.
  b.place([0.078, 0.0004, 0.096], -4, () => b.place([0, 0, -0.056], 0, () => { card(p, p.print('samples:strokes', ['#e4e5e2', color], 0.15 / 0.112, 'paper'), 0.15, 0.112, 0.0012); }), { pitch: 5.4 });
}

/** Four ribbons on a card, the roll of the last one behind. Their print holds four colors side by side, each from shade below to sheen above. */
function ribbons(p: Piece): void {
  const { b } = p, k = new Shop(p), own = p.item.color ?? '#6b7a3a', satin = p.print('samples:satin', [own], 1, 'wax'), w = 0.036, long = 0.112;
  const band = (i: number, nu: number, nv: number, at: (u: number, v: number) => Vec3, lit: (u: number, v: number) => number): void => { k.sheet(satin, nu, nv, at, { uv: (u, v) => [(i + 0.06 + 0.88 * u) / 4, 0.5 + 0.48 * Math.cos(lit(u, v))], exact: true }); };
  b.place([0, 0, 0.047], 0, () => { card(p, p.paint({ finish: 'paper', color: '#8b8f92' }), 0.3, 0.122, 0.0016, { finish: 'paper', color: '#a3a6a8' }); });
  times(4, (i) => b.place([(i - 1.5) * 0.069 + about(p, 0.002), 0.0016, 0.047], about(p, 3.5), () => {
    const a = between(p, 0, TAU), wave = between(p, 0.0036, 0.0055), sway = about(p, 0.005), cut = about(p, 0.006), turns = between(p, 1.6, 2.3) * TAU, phase = (u: number, v: number): number => v * turns + a + (u - 0.5) * 0.9;
    band(i, b.segments(2, 1), 14, (u, v) => { const y = 0.5 + 0.5 * Math.sin(phase(u, v)); return [(u - 0.5) * w + sway * Math.sin(v * 3 - 1), 0.0008 + wave * y * y * Math.min(1, 6 * v, 6 - 6 * v), (0.5 - v) * long + (v > 0.99 || v < 0.01 ? (u - 0.5) * cut * 2 : 0)]; }, (u, v) => phase(u, v) - 0.5);
  }));
  const r = 0.046, coil = p.print('samples:coil', [own], 1, 'plastic'), face = 0.036, n = 22;
  b.place([0.05, r, -0.075], -28, () => {
    band(3, 1, n, (u, v) => { const a = v * TAU; return [Math.cos(a) * r, -Math.sin(a) * r, u * face]; }, (_, v) => 2 * (v * TAU + 2.2));
    outward(b, [0, 0, 0], () => {
      for (const s of [0, 1]) b.place([0, s * face, 0], 0, () => { b.prism(coil, rim(b.segments(n), () => r), 0, 0.0002, { sides: null, bake: false }); }, { roll: s ? 0 : 180 });
      b.lathe(p.paint(KRAFT), [0, 0, 0], [[0.0165, face], [0.0165, face + 0.0012], [0.0145, face + 0.0012], [0.0145, face]], 14); b.lathe(p.paint({ finish: 'paper', color: '#3a3026' }), [0, 0, 0], [[0.0145, face + 0.0005], [0, face + 0.0005]], 14);
    });
    // Its loose end runs down to the table.
    band(3, 1, 10, (u, v) => { const a = v * 1.9 - 0.35, free = Math.max(0, v - 0.55) / 0.45; return [Math.sin(a) * (r + 0.0012) + free * 0.034, Math.max(0.0012 - r, Math.cos(a) * (r + 0.0012) - free * 0.006), u * face]; }, (_, v) => 2.4 * v - 0.6);
  });
  k.done();
}

/** `n` points around a square of the side `w`, the first at its front left. */
const around = (n: number, w: number): Vec2[] => times(n, (i) => { const s = Math.floor(i * 4 / n), f = i * 4 / n - s - 0.5; return s === 0 ? [f * w, w / 2] : s === 1 ? [w / 2, -f * w] : s === 2 ? [-f * w, -w / 2] : [-w / 2, f * w]; });
/** A square of stone, sawn on top and broken with a chisel all around. */
function stone(p: Piece, surface: Surface, w: number, h: number, chip = 0.0045): void {
  const { b } = p, n = 4 * b.segments(6, 3), base = around(n, w), ring = (y: number, sag: number, least: number, most: number): Vec3[] => base.map(([x, z]) => { const q = 1 - between(p, least, most) * 2 / w; return [x * q, y - sag * p.random(), z * q]; });
  const top = ring(h, 0, 0.0025, 0.006), at: Vec3[] = [...ring(0, 0, 0.001, 0.004), ...ring(h * 0.5, h * 0.25, 0, chip), ...ring(h * 0.93, h * 0.2, 0, chip * 0.8), ...top], faces: [number, number, number][] = [];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const o of [0, n, 2 * n]) faces.push([o + i, o + j, o + n + j], [o + i, o + n + j, o + n + i]); }
  b.mesh(p.paint(surface), at, faces, 9); b.polygon(p.paint(surface), top, { bake: false });
}
function stones(p: Piece): void {
  const { b } = p, k = new Shop(p), w = 0.212, h = 0.064, d = 0.1;
  b.place([0.004, 0, -0.056], 3, () => {
    // A stock brick: soft corners, a print of its burnt and pitted skin over each side.
    const skin = p.print('samples:brick', ['#b98d4c'], w / h, 'stucco'), lump = times(24, () => p.random()), bump = (i: number): number => (lump[(i * 7) % 24]! - 0.5) * 0.0022;
    const side = (o: Vec3, du: Vec3, dv: Vec3, seed: number, part: readonly [number, number, number, number]): void => { k.sheet(skin, 6, 2, (u, v) => { const e = Math.min(u, 1 - u, v, 1 - v) < 0.01 ? 1 : 0, wave = e ? 0 : bump(Math.round(u * 6) + Math.round(v * 2) * 5 + seed); const out: Vec3 = [(du[1] * dv[2] - du[2] * dv[1]), (du[2] * dv[0] - du[0] * dv[2]), (du[0] * dv[1] - du[1] * dv[0])], l = Math.hypot(...out); return [0, 1, 2].map((a) => o[a]! + du[a]! * u + dv[a]! * v + out[a]! / l * (wave + (e ? 0 : 0.0016))) as unknown as Vec3; }, { uv: (u, v) => [part[0] + (part[2] - part[0]) * u, part[1] + (part[3] - part[1]) * v], exact: true }); };
    const x = w / 2, z = d / 2;
    side([-x, 0, z], [w, 0, 0], [0, h, 0], 0, [0, 0, 1, 1]); side([x, 0, z], [0, 0, -d], [0, h, 0], 11, [0.1, 0, 0.6, 1]); side([-x, 0, -z], [0, 0, d], [0, h, 0], 17, [0.4, 0, 0.9, 1]); side([x, 0, -z], [-w, 0, 0], [0, h, 0], 3, [0, 0, 1, 1]);
    // Its bed side has a frog, pressed in by the mold.
    const ring = (e: number, y: number): Vec3[] => [[-x + e, y, z - e], [x - e, y, z - e], [x - e, y, e - z], [e - x, y, e - z]], beds = [ring(0, h), ring(0.004, h + 0.0014), ring(0.025, h + 0.0014), ring(0.025, h + 0.0014), ring(0.034, h - 0.006), ring(0.034, h - 0.006)], at = beds.flat(), faces = [0, 4, 12].flatMap((o) => [0, 1, 2, 3].flatMap((i) => { const j = (i + 1) % 4; return [o + i, o + j, o + 4 + j, o + i, o + 4 + j, o + 4 + i]; }));
    k.mesh(skin, at, at.map(([u, , v]): Vec2 => [0.5 + u / w, 0.5 - v / d]), at.map((_, i) => i), [...faces, 20, 21, 22, 20, 22, 23]);
  });
  k.done();
  b.place([-0.112, 0, 0.058], 7, () => { stone(p, { finish: 'concrete', color: '#cda766' }, 0.084, 0.02); });
  b.place([-0.006, 0, 0.056], -11, () => { stone(p, { finish: 'concrete', color: '#535c64' }, 0.083, 0.016); });
  b.place([0.108, 0, 0.054], 14, () => { stone(p, { finish: 'stucco', color: '#a5573c' }, 0.086, 0.021); });
}

/** Raised letters as a printer sees them, turned over: [x, up] on a block one unit high, and what is cut out of them. */
const TYPE: readonly (readonly [readonly Vec2[], (readonly Vec2[])?])[] = [
  [[[0.34, 0.12], [0.34, 0.24], [0.24, 0.24], [0.24, 0.76], [0.34, 0.76], [0.34, 0.88], [-0.12, 0.88], [-0.26, 0.82], [-0.32, 0.68], [-0.27, 0.54], [-0.14, 0.47], [-0.3, 0.22], [-0.36, 0.12], [-0.2, 0.12], [-0.02, 0.45], [0.08, 0.45], [0.08, 0.24], [0, 0.24], [0, 0.12]], [[0.08, 0.57], [0.08, 0.76], [-0.08, 0.76], [-0.16, 0.67], [-0.08, 0.57]]],
  [[[0.32, 0.12], [0.32, 0.24], [0.22, 0.24], [0.22, 0.76], [0.32, 0.76], [0.32, 0.88], [-0.32, 0.88], [-0.32, 0.64], [-0.22, 0.64], [-0.18, 0.76], [0.06, 0.76], [0.06, 0.57], [-0.12, 0.57], [-0.12, 0.45], [0.06, 0.45], [0.06, 0.24], [-0.2, 0.24], [-0.24, 0.36], [-0.34, 0.36], [-0.34, 0.12]]],
  [[[0.35, 0.12], [0.35, 0.23], [0.26, 0.23], [0.26, 0.77], [0.35, 0.77], [0.35, 0.88], [0, 0.88], [0, 0.77], [0.08, 0.77], [0.08, 0.54], [-0.13, 0.77], [-0.07, 0.77], [-0.07, 0.88], [-0.36, 0.88], [-0.36, 0.77], [-0.3, 0.77], [-0.12, 0.57], [-0.32, 0.23], [-0.38, 0.23], [-0.38, 0.12], [-0.1, 0.12], [-0.1, 0.23], [-0.15, 0.23], [-0.01, 0.46], [0.08, 0.4], [0.08, 0.23], [0, 0.23], [0, 0.12]]],
];
function letterpress(p: Piece): void {
  const { b } = p, h = 0.084, w = 0.07, t = 0.023, black = p.paint({ finish: 'plastic', color: '#1b191a' });
  TYPE.forEach(([shape, hole], i) => b.place([-0.106 + i * 0.09 + about(p, 0.003), 0, -0.06 + about(p, 0.006)], about(p, 7), () => {
    b.box(p.paint({ finish: 'pine', color: ['#8f6238', '#a3733f', '#7f5532'][i]! }), [-w / 2, 0, -t / 2], [w / 2, h, t / 2], { ...LOOSE, bevel: 0.0014, skip: ['B'], upright: true });
    const size = (points: readonly Vec2[]): Vec2[] => upright(points.map(([x, y]): Vec2 => [x * h * 0.94, y * h]));
    outward(b, [0, 0, t / 2], () => { b.prism(black, size(shape), 0, 0.0032, { bake: false, ...(hole && { holes: [size(hole)] }) }); });
  }));
  b.place([-0.032, 0.0006, 0.05], 2.5, () => { leaf(b, p.print('samples:leaves', ['#b58d60'], 3.9, 'paper'), 0.25, 0.064, { rise: curled(0.007, 1, 1, 0.75), columns: 5, rows: 3 }); });
  b.place([0.13, 0, 0.056], 18, () => {
    const oak = p.paint(OAK);
    b.box(p.paint({ finish: 'rubber', color: '#7c3b31' }), [-0.017, 0, -0.012], [0.017, 0.004, 0.012], { ...LOOSE, skip: ['B', 'T'] }); b.box(oak, [-0.019, 0.004, -0.014], [0.019, 0.018, 0.014], { ...LOOSE, bevel: 0.0015, skip: ['B'] });
    b.lathe(oak, [0, 0, 0], [[0.0085, 0.018], [0.006, 0.024], [0.0052, 0.034], [0.0105, 0.05], [0.0125, 0.061], [0.0095, 0.071], [0, 0.075]], 11, 60);
  });
}

const HIDES = ['#c09058', '#ad7a45', '#96552a', '#82441f', '#5c3a26', '#46301f', '#2c2623', '#1f1c1b'] as const;
function leather(p: Piece): void {
  const { b } = p, brass = p.paint(BRASS), hide = (color: string): Brush => p.paint({ finish: 'leather', color }), n = HIDES.length, fine = b.quality === 1;
  b.place([-0.076, 0, 0.066], 0, () => {
    const ring = 0.017, links = b.segments(12, 7);
    HIDES.forEach((color, i) => b.place([0, 0.0006 + i * 0.0017, 0], 62 - i * 118 / (n - 1) + about(p, 2), () => { b.prism(hide(color), (fine ? roundRect(0.047, 0.078, 0.005, 1) : around(4, 0.047).map(([x, z]): Vec2 => [x, z * 1.66])).map(([x, z]): Vec2 => [x, z - 0.0475]), 0, 0.0022, { bake: false }); }));
    b.tube(brass, times(links, (i): Vec3 => { const a = i / links * TAU; return [Math.cos(a) * ring, 0.0135 - Math.sin(a) * 0.0085 + 0.001, -Math.sin(a) * ring]; }), 0.0016, { segments: 5, closed: true });
  });
  // The strap stands on its edge, wound nearly twice, its buckle in front.
  const turns = 1.8, path = curve([...times(15, (_, t): Vec3 => { const a = (1 - t) * turns * TAU - 1.45, r = 0.024 + 0.03 * Math.pow(t, 1.2) + 0.002 * Math.sin(a * 2); return [0.098 + Math.cos(a) * r, 0, -0.034 - Math.sin(a) * r]; }), [0.074, 0, 0.034], [0.043, 0, 0.05], [0.02, 0, 0.068]], fine ? 3 : 1, false), last = path.length - 1, tall = 0.021, t = 0.0013, end = path[last]!;
  const wall = (x0: number, y0: number, x1: number, y1: number): void => { b.grid(hide('#ad7842'), 1 / b.quality, last / b.quality, (u, v) => { const i = Math.round(v * last), [x, , z] = path[i]!, q = path[Math.max(0, i - 1)]!, s = path[Math.min(last, i + 1)]!, dx = s[0] - q[0], dz = s[2] - q[2], l = Math.hypot(dx, dz), o = x0 + (x1 - x0) * u; return [x - dz / l * o, y0 + (y1 - y0) * u, z + dx / l * o]; }); };
  wall(-t, 0, -t, tall); wall(-t, tall, t, tall); wall(t, tall, t, 0);
  b.place([end[0] - 0.013, tall / 2, end[2] + 0.01], 38, () => {
    outward(b, [0, 0.003, -0.0015], () => { b.prism(brass, roundRect(0.03, 0.0268, 0.006, 2), 0, 0.003, { holes: [roundRect(0.021, 0.018, 0.003, 1)], bake: false }); });
    b.tube(brass, [[0.012, 0, 0.002], [-0.013, 0, 0.0035]], 0.0014, { segments: 5 }); b.box(hide('#96652f'), [0.013, -tall / 2, -0.002], [0.027, tall / 2, 0.004], { ...LOOSE, skip: ['B'] });
  });
}

/** Round labels on their sheet; the missing one sits on a small bag. */
function labels(p: Piece): void {
  const { b } = p, k = new Shop(p), sheet = p.print('samples:labels', ['#e9ebe9'], 0.205 / 0.14, 'paper'), kraft = p.paint(KRAFT), card = p.paint({ finish: 'paper', color: '#d5d8d6' });
  b.place([-0.058, 0.0006, 0.035], 4, () => { leaf(b, sheet, 0.205, 0.14, { rise: curled(0.012, 1, -1, 0.7), columns: 6, rows: 5, back: card }); });
  b.place([0.098, 0, -0.04], -13, () => {
    const x = 0.04, z = 0.024, y = 0.08, low = 0.014, pinch = 0.012;
    // Filled at its foot, flat at its folded top, its narrow sides pressed in.
    b.mesh(kraft, [[-x, 0, z - 0.003], [x, 0, z - 0.003], [x, 0, 0.003 - z], [-x, 0, 0.003 - z], [-x - 0.001, low, z], [x + 0.001, low, z], [x + 0.001, low, -z], [-x - 0.001, low, -z], [-x, y, 0.003], [x, y, 0.003], [x, y, -0.003], [-x, y, -0.003], [x - pinch, 0.045, 0], [-x + pinch, 0.045, 0]],
      [[0, 1, 5], [0, 5, 4], [4, 5, 9], [4, 9, 8], [2, 3, 7], [2, 7, 6], [6, 7, 11], [6, 11, 10], [1, 2, 6], [1, 6, 5], [5, 6, 12], [5, 12, 9], [6, 10, 12], [9, 12, 10], [3, 0, 4], [3, 4, 7], [7, 4, 13], [4, 8, 13], [11, 7, 13], [8, 11, 13]], 24);
    b.place([0, y - 0.002, 0.0005], 0, () => { b.box(kraft, [-x - 0.0012, -0.012, 0.002], [x + 0.0012, 0.007, 0.0052], { ...LOOSE, bevel: 0.001 }); b.box(kraft, [-x, -0.001, -0.0025], [x, 0.0066, 0.0024], LOOSE); }, { pitch: 5 });
    // The label that was peeled off is the first of the sheet, pressed on by hand.
    const wide = 0.205 / 0.14, r = 0.205, s = 0.0235, n = b.segments(20, 10), at = times(n, (i): Vec2 => [Math.cos(i / n * TAU), Math.sin(i / n * TAU)]);
    b.place([0.001, 0.0425, z - (0.0425 - low) * (z - 0.003) / (y - low) + 0.0004], 0, () => b.place([0, 0, 0], 0, () => { k.mesh(sheet, at.map(([u, v]): Vec3 => [u * s, v * s, 0]), at.map(([u, v]): Vec2 => [0.2 + u * r / wide, 0.73 + v * r]), at.map(() => 0), times(n - 2, (i) => [0, i + 1, i + 2]).flat()); }, { roll: 5 }), { pitch: -Math.atan2(z - 0.003, y - low) * 360 / TAU });
  });
  k.done();
}

/** One picture in three inks, each on a film of its own. */
function films(p: Piece): void {
  const { b } = p, glass = p.paint({ finish: 'gloss', color: '#dfe7e8' }, 'glass'), brim = p.paint({ finish: 'gloss', color: '#cfd9da' }), w = 0.222, d = 0.152, mark = p.paint({ finish: 'plastic', color: '#3a3f44' });
  const flat = (brush: Brush, points: readonly Vec2[], holes: readonly (readonly Vec2[])[] = []): void => { const up = (list: readonly Vec2[]): Vec3[] => list.map(([x, y]) => [x, 0.0006, -y]); b.polygon(brush, up(points), { bake: false, ...(holes.length && { holes: holes.map(up) }) }); }, rect = (x: number, y: number, a: number, h: number): Vec2[] => [[x, y], [x + a, y], [x + a, y + h], [x, y + h]];
  const inks: readonly (() => void)[] = [
    () => { flat(p.paint({ finish: 'plastic', color: '#c1402d' }), upright(rim(4 * b.segments(6, 3), () => 0.034, [0.03, -0.028]))); },
    () => { flat(p.paint({ finish: 'plastic', color: '#cf9437' }), [[-0.078, -0.046], [0.072, -0.046], [0.072, 0.004], [0.072, 0.026], [0.034, 0.006], [0.034, 0.026], [-0.004, 0.006], [-0.004, 0.026], [-0.042, 0.006], [-0.042, 0.026], [-0.078, 0.008]]); },
    () => {
      const blue = p.paint({ finish: 'plastic', color: '#2b5688' }), line = 0.0021;
      for (let i = 0; i < 4; i++) flat(blue, rect(-0.07 + i * 0.036, -0.022, 0.022, 0.017), i < 2 ? [rect(-0.07 + i * 0.036 + 0.0098, -0.0195, line, 0.012).reverse()] : []);
      flat(blue, rect(-0.03, -0.046, 0.02, 0.018)); flat(blue, rect(-0.082, -0.048, 0.158, line)); flat(blue, rect(-0.08, -0.046, line, 0.054)); flat(blue, rect(0.072, -0.046, line, 0.072));
      for (let i = 0; i < 4; i++) { const x = 0.073 - i * 0.038, low = i === 3 ? -0.041 : x - 0.038; flat(blue, [[low, 0.006], [low, 0.0036], [x, 0.0246], [x, 0.027]]); if (i) flat(blue, rect(x - 0.0005, 0.006, line, 0.021)); }
    },
  ];
  inks.forEach((draw, i) => b.place([(i - 1) * -0.043, 0.0004 + i * 0.0016, (i - 1) * 0.023], about(p, 1.5) + (1 - i) * 2, () => {
    const x = w / 2, z = d / 2;
    b.prism(brim, [[-x, z], [x, z], [x, -z], [-x, -z]], 0, 0.0007, { sides: brim, holes: [[[-x + 0.0016, z - 0.0016], [x - 0.0016, z - 0.0016], [x - 0.0016, -z + 0.0016], [-x + 0.0016, -z + 0.0016]]], bake: false });
    b.place([0, 0.0003, 0], 0, () => { draw(); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { flat(mark, rect(sx * 0.098 - 0.005, sz * 0.065 - 0.001, 0.01, 0.002)); flat(mark, rect(sx * 0.098 - 0.001, sz * 0.065 - 0.005, 0.002, 0.01)); } });
    b.quad(glass, [-x, 0.0012, z], [w, 0, 0], [0, 0, -d], { bake: false });
  }));
}

/** Parts of a bicycle laid out on paper. */
function bicycle(p: Piece): void {
  const { b } = p, silver = p.paint({ finish: 'brushedSteel', color: '#bcc0c3' }), black = p.paint({ finish: 'blackMetal' }), rubber = p.paint({ finish: 'rubber', color: '#2a2b2e' }), brass = p.paint(BRASS), teeth = b.segments(22, 10), cogs = 2 * b.segments(7, 4), r = 0.071;
  b.place([-0.06, 0, 0.002], 2, () => { card(p, p.paint({ finish: 'paper', color: '#eceae3' }), 0.212, 0.204, 0.0006); });
  b.place([-0.088, 0.0008, 0.012], 11, () => {
    const edge = times(teeth * 3, (i): Vec2 => { const a = (Math.floor(i / 3) + [0, 0.34, 0.66][i % 3]!) / teeth * TAU, q = i % 3 ? r * 0.915 : r; return [Math.cos(a) * q, -Math.sin(a) * q]; }), windows = times(5, (i): Vec2[] => { const a = i / 5 * TAU, at = (t: number, q: number): Vec2 => [Math.cos(a + t) * r * q, -Math.sin(a + t) * r * q]; return [at(-0.42, 0.79), at(0, 0.82), at(0.42, 0.79), at(0.3, 0.46), at(-0.3, 0.46)]; });
    b.prism(silver, edge, 0, 0.0034, { holes: [...windows, rim(8, () => r * 0.17)], sides: null, bake: false }); b.prism(silver, edge, 0, 0.0034, { top: false, bake: false });
    for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * TAU; b.prism(p.paint({ finish: 'blackMetal' }), rim(4, () => 0.0042, [Math.cos(a) * r * 0.66, -Math.sin(a) * r * 0.66]), 0, 0.0042, { sides: null, bake: false }); }
  });
  b.place([0.016, 0.0008, -0.05], -24, () => {
    // Two small wheels in a cage under a jointed arm.
    const wheel = (at: Vec2): void => { b.prism(black, rim(cogs, (i) => (i % 2 ? 0.0098 : 0.0132), at), 0.003, 0.0068, { bake: false }); b.prism(p.paint(SILVER), rim(6, () => 0.005, at), 0.0068, 0.0074, { sides: null, bake: false }); };
    b.prism(silver, [[-0.0125, 0.034], [-0.006, 0.044], [0.006, 0.044], [0.0115, 0.034], [0.01, -0.008], [0.004, -0.016], [-0.006, -0.016], [-0.0115, -0.006]], 0, 0.0024, { bake: false }); wheel([-0.0005, 0.031]); wheel([0, -0.002]);
    b.prism(black, [[-0.01, -0.016], [0.011, -0.013], [0.014, -0.03], [0.004, -0.038], [-0.008, -0.034]], 0, 0.014, { bake: false }); b.place([0.012, 0, -0.027], -38, () => { b.box(p.paint(SILVER), [0, 0.004, -0.006], [0.03, 0.011, 0.006], { ...LOOSE, skip: ['B'] }); b.prism(black, rim(7, () => 0.0095, [0.034, 0]), 0, 0.014, { bake: false }); });
  }, { scale: 1.12 });
  // Each tube is rolled up, two windings side by side with a furrow between.
  for (const [x, z, q, a] of [[0.112, -0.052, 1, 0.6], [0.108, 0.053, 1.07, 4.1]] as const) {
    const rows: readonly Vec2[] = [[0.0475, 0.002], [0.045, 0.0125], [0.0355, 0.0095], [0.028, 0.0135], [0.0215, 0.002]], out = 0.041 * q, at: Vec3 = [x + Math.cos(a) * out, 0.012, z - Math.sin(a) * out * 0.9];
    b.grid(rubber, 14, 4, (u, v) => { const [w, y] = rows[Math.round(v * 4)]!, t = u * TAU, wave = 1 + 0.05 * Math.sin(t * 2 + x * 50) + 0.03 * Math.sin(t * 3 + a); return [x + Math.cos(t) * w * q * wave, y * (y > 0.005 ? 1 + 0.12 * Math.sin(t * 2.0 + a) : 1), z - Math.sin(t) * w * q * wave * 0.9]; }, { closed: true });
    b.cylinder(brass, at, [at[0] + Math.cos(a) * 0.004, 0.032, at[2] - Math.sin(a) * 0.004], 0.0032, { segments: 5, bevel: 0, caps: false }); b.cylinder(black, [at[0] + Math.cos(a) * 0.004, 0.032, at[2] - Math.sin(a) * 0.004], [at[0] + Math.cos(a) * 0.005, 0.04, at[2] - Math.sin(a) * 0.005], 0.004, { segments: 5, bevel: 0 });
  }
}

const COLORS = ['#b23a2c', '#d98a2b', '#e0b83c', '#4d7f4b', '#2f5f8c', '#6b4a7c'] as const;
function pencils(p: Piece): void {
  const { b } = p, oak = p.paint(OAK), w = 0.194, d = 0.0785;
  b.place([0, 0, 0], 3, () => {
    slab(b, oak, roundRect(0.246, 0.128, 0.009, b.segments(3, 1)), 0, 0.021, { bevel: 0.0022, holes: [[[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]]] });
    b.quad(oak, [-w / 2, 0.0105, d / 2], [w, 0, 0], [0, 0, -d]);
    for (const [x, z, turn, l] of [[0, d / 2, 180, w], [0, -d / 2, 0, w], [w / 2, 0, -90, d], [-w / 2, 0, 90, d]] as const) b.place([x, 0.0105, z], turn, () => { b.quad(oak, [-l / 2, 0, 0], [l, 0, 0], [0, 0.0105, 0], { bake: false }); });
    COLORS.forEach((color, i) => b.place([about(p, 0.005), 0.0107, (i - 2.5) * 0.0129], about(p, 0.5), () => { pencil(p, [0, 0], 0, color, { length: 0.112 }); }, { scale: 1.6 }));
  });
}

const ARROW: readonly Vec2[] = [[-0.5, 0], [-0.08, 0.36], [-0.08, 0.14], [0.5, 0.14], [0.5, -0.14], [-0.08, -0.14], [-0.08, -0.36]];
/** Painted plates of a way sign in a slotted block. */
function signs(p: Piece): void {
  const { b } = p, white = p.paint({ finish: 'plastic', color: '#efece4' }), w = 0.09, h = 0.082, back = 9, dark = p.paint({ finish: 'oak', color: '#5a4028' });
  b.box(p.paint(OAK), [-0.16, 0, -0.036], [0.16, 0.028, 0.036], { ...LOOSE, bevel: 0.003, skip: ['B'] });
  [['#2f5b45', 0], ['#2b4467', -90], ['#9c4530', 180]].forEach(([color, turn], i) => b.place([(i - 1) * 0.102, 0.0282, 0], 0, () => {
    b.quad(dark, [-w / 2 - 0.002, 0, 0.0045], [w + 0.004, 0, 0], [0, 0, -0.009], { bake: false });
    b.place([0, -0.008, 0], 0, () => outward(b, [0, h / 2, -0.0015], () => {
      const enamel = p.paint({ finish: 'paint', color: color as string });
      plate(b, enamel, p.paint({ finish: 'aluminium', color: '#b9bcbe' }), roundRect(w, h, 0.007, 2), 0, 0.003); b.place([0, 0, 0], 0, () => { b.prism(p.paint({ finish: 'aluminium', color: '#9a9ea0' }), roundRect(w, h, 0.007, 2), -0.0001, 0, { sides: null, bake: false }); }, { roll: 180 });
      b.place([0, 0.0034, -0.0105], turn as number, () => { b.polygon(white, ARROW.map(([x, z]): Vec3 => [x * 0.056, 0, -z * 0.056]).reverse(), { bake: false }); }); b.quad(white, [-0.033, 0.0034, 0.0265], [0.066, 0, 0], [0, 0, -0.0028], { bake: false });
    }), { pitch: -back });
  }));
}

const SAMPLES: readonly ((p: Piece) => void)[] = [papers, paint, ribbons, stones, letterpress, leather, labels, films, bicycle, pencils, signs];
export const samples: PieceSet = {
  'material-samples': { size: [0.34, 0.1, 0.22], mount: 'top', build: (p) => { (SAMPLES[look(p) - 1] ?? papers)(p); } },
  'museum-piece': { size: [0.32, 0.24, 0.22], mount: 'top', build: museum },
  'record-sleeves': { size: [0.44, 0.015, 0.34], mount: 'top', build: records },
  'disc-cases': { size: [0.32, 0.18, 0.22], mount: 'top', build: media },
};
