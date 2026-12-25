import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { PieceSet } from '../../kit';
import { slab, squareLeg, timber } from './joinery';
import { clamp, ease, level, made, ripple, roundRect, spread, type Shop } from './shape';
import { cloth, cord, corners, cushion, foot } from './upholstery';

/** A tufted top: cloth pulled down at buttons `step` apart, over a frame `t` thick whose bottom is at `y`. */
function tufted(k: Shop, brush: Brush, w: number, d: number, y: number, t: number, step: number): void {
  const nx = Math.max(1, Math.round(w / step)), nz = Math.max(1, Math.round(d / step)), dx = w / nx, dz = d / nz, cols = nx * 5, rows = nz * 5, r = 0.035;
  const top = (u: number, v: number): Vec3 => {
    // The border of the sheet follows the round corners of the frame.
    const a = u * 2 - 1, c = 1 - v * 2, x = a * w / 2, z = c * d / 2, cx = Math.max(0, Math.abs(x) - (w / 2 - r)), cz = Math.max(0, Math.abs(z) - (d / 2 - r)), far = Math.hypot(cx, cz), pull = far > r ? r / far : 1;
    const px = Math.abs(x) - cx + cx * pull, pz = Math.abs(z) - cz + cz * pull, edge = Math.min(w / 2 - Math.abs(x), d / 2 - Math.abs(z)), i = (x + w / 2) / dx - 0.5, j = (z + d / 2) / dz - 0.5, fi = i - Math.round(i), fj = j - Math.round(j), hole = Math.exp(-(fi * fi + fj * fj) / 0.022), fold = Math.exp(-Math.min(Math.abs(fi), Math.abs(fj)) / 0.05) * (1 - hole) * clamp(1 - Math.hypot(fi, fj) * 1.1);
    return [Math.sign(x) * px, y + t + 0.034 * ease(0, 0.09, edge) - (0.03 * hole + 0.006 * fold) * ease(0, 0.05, edge), Math.sign(z) * pz];
  };
  k.sheet(brush, cols, rows, top, { dim: ([x, , z]) => { const i = (x + w / 2) / dx - 0.5, j = (z + d / 2) / dz - 0.5; return 1 - 0.45 * Math.exp(-(Math.pow(i - Math.round(i), 2) + Math.pow(j - Math.round(j), 2)) / 0.012); } });
  const nu = k.b.segments(cols, 1), nv = k.b.segments(rows, 1), rim: Vec2[] = [...spread(nu + 1, 0, 1).slice(0, -1).map((u): Vec2 => [u, 0]), ...spread(nv + 1, 0, 1).slice(0, -1).map((v): Vec2 => [1, v]), ...spread(nu + 1, 1, 0).slice(0, -1).map((u): Vec2 => [u, 1]), ...spread(nv + 1, 1, 0).slice(0, -1).map((v): Vec2 => [0, v])], edge = rim.map(([u, v]) => top(u, v));
  const at = (by: number, h: number): Vec3[] => edge.map(([x, , z]) => [x * (1 - by / w * 2), h, z * (1 - by / d * 2)]);
  k.loft(brush, [at(0.004, y), at(-0.002, y + t * 0.45), at(0, y + t)], { tone: [0.8, 1, 0.8] });
  cord(k, brush, at(-0.002, y + t), 0.005);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.turned(brush, [-w / 2 + dx * (i + 0.5), y + t + 0.002, -d / 2 + dz * (j + 0.5)], [[0.013, 0], [0.01, 0.005]], { segments: 7 });
  k.block([-w / 2 + 0.01, y, -d / 2 + 0.01], [w / 2 - 0.01, y + t - 0.005, d / 2 - 0.01], true);
}

const ottoman = made((k, p) => {
  const { w, d, h, palette } = p, cover = k.paint(cloth(p, palette.style === 'industrial' || palette.style === 'craftsman' ? 'leather' : 'linen')), wood = k.paint(palette.wood), low = 0.11;
  tufted(k, cover, w, d, low, h - low - 0.034, 0.2);
  for (const [x, z] of corners(w, d, 0.07)) foot(k, wood, 'taper', x, z, low + 0.004, 0.012);
});

/** Half the height and share of the width of a soft body resting on the floor, by `t` from -1 at the floor to 1 at its top. */
const slump = (t: number, base: number): readonly [number, number] => (t < 0 ? [0.5 - 0.5 * Math.pow(Math.cos((1 + t) * Math.PI / 2), 1.5) * 0.96, base + (1 - base) * Math.pow(Math.sin((1 + t) * Math.PI / 2), 0.8)] : [0.5 + 0.5 * Math.pow(Math.sin(t * Math.PI / 2), 0.92), Math.pow(Math.cos(t * Math.PI / 2), 0.62)]);

/** A knitted ball sat flat, its ribs drawn in to a button on top. */
const pouf = made((k, p) => {
  const { w, h, random } = p, cover = k.paint(p.own('knit', p.palette.fabric2.color ?? '#d9c8ad')), n = k.b.segments(30, 18), wave = ripple(random, 0.4), r = w / 2 - 0.006, squash = 1 + (random() - 0.5) * 0.04;
  k.loft(cover, [-1, -0.8, -0.5, -0.2, 0.05, 0.28, 0.48, 0.66, 0.82, 0.93, 0.985].map((t) => {
    const [up, wide] = slump(t, 0.8), y = (t <= -1 ? 0 : h * up) - 0.018 * ease(0.8, 0.985, t);
    return Array.from({ length: n }, (_, i): Vec3 => { const a = i / n * 2 * Math.PI, out = r * wide + wave(Math.cos(a) * 0.3, y + Math.sin(a) * 0.3) * 0.007 * (1 - Math.abs(t)); return [out * Math.cos(a) * squash, y, -out * Math.sin(a) / squash]; });
  }), { last: 'soft', tone: [0.6, 0.85, 1, 1, 1, 1, 1, 1, 0.95, 0.85, 0.7] });
  k.turned(cover, [0, h - 0.02, 0], [[0.026, 0], [0.024, 0.009], [0.012, 0.014]], { segments: 10 });
  k.block([-r * 0.8, 0.004, -r * 0.8], [r * 0.8, h * 0.8, r * 0.8], true);
});

/** A sack of beads that has been sat in: a hollow in front, a peak behind. */
const beanbag = (slouch: number) => made((k, p) => {
  const { w, d, h, random } = p, cover = k.paint(cloth(p, slouch > 0.5 ? 'canvas' : 'linen')), gores = 6, n = gores * k.b.segments(6, 3), wave = ripple(random, 0.22), fine = ripple(random, 0.1), shade = new Map<string, number>();
  const point = (t: number, a: number): Vec3 => {
    const [share, wide] = slump(t, 0.88), x = Math.cos(a), z = -Math.sin(a), up = Math.max(0, t + 0.2) / 1.2, hollow = Math.exp(-(Math.pow((x * wide) / 0.5, 2) + Math.pow((z * wide - 0.18) / 0.42, 2))), loose = 1 - Math.max(0, -t);
    const crease = (0.012 * fine(a * 0.16, t * 0.2) + 0.02 * wave(x * 0.3, share * h + z * 0.3)) * (0.3 + 0.7 * loose), seam = 1 - 0.02 * Math.exp(-(Math.pow(Math.sin(a * gores / 2) / 0.14, 2))), y = t <= -1 ? 0 : h * share;
    return [x * ((w / 2 - 0.014) * wide * seam + crease), Math.max(0, y - hollow * h * (0.2 + 0.22 * slouch) * up + crease * 0.5 * up), z * ((d / 2 - 0.014) * wide * seam + crease) - d * 0.17 * up * up * (0.5 + slouch)];
  };
  // The gores meet in seams that lie a little deeper than the cloth between them.
  k.loft(cover, [-1, -0.82, -0.55, -0.25, 0.02, 0.24, 0.42, 0.58, 0.72, 0.85, 0.96].map((t) => Array.from({ length: n }, (_, i) => { const q = point(t, i / n * 2 * Math.PI); shade.set(q.join(), i * gores % n === 0 ? 0.68 : 1); return q; })), { last: 'soft', along: true, tone: [0.55, 0.85, 1], dim: (q) => shade.get(q.join()) ?? 1 });
  k.block([-w * 0.4, 0.004, -d * 0.4], [w * 0.4, h * 0.42, d * 0.4], true); k.block([-w * 0.22, h * 0.4, -d * 0.36], [w * 0.22, h * 0.74, -d * 0.16]);
});

const floorCushion = made((k, p) => {
  const { w, d, h, random } = p, cover = k.paint(cloth(p, 'canvas')), t = h * 0.78;
  k.at([0, 0.012, 0], () => cushion(k, cover, w, d, t, { random, welt: cover, crown: h * 0.24, sag: 0.02, r: 0.07, bottom: true }));
  cord(k, cover, level(roundRect(w - 0.02, d - 0.02, 0.07, 2, [4, 4]), 0.022));
  k.bar(cover, [[-0.07, t * 0.55, d / 2 + 0.008], [-0.045, t * 0.55, d / 2 + 0.026], [0.045, t * 0.55, d / 2 + 0.026], [0.07, t * 0.55, d / 2 + 0.008]], 0.028, 0.004, { up: [0, 0, 1], smooth: 1 });
});

/** Upholstery run in channels over a wooden frame. */
const cushionedBench = made((k, p) => {
  const { w, d, h, palette } = p, cover = k.paint(cloth(p, 'linen')), wood = k.paint(palette.wood), t = 0.085, y = h - t - 0.012, count = Math.max(5, Math.round(w / 0.13)), step = (w - 0.02) / count, rings: Vec3[][] = [], tone: number[] = [];
  const ring = (x: number, by: number): Vec3[] => roundRect(d - 0.012 - 2 * by, t - by, 0.026, k.b.segments(2, 1), [3, 1]).map(([a, c]): Vec3 => [x, y + (t - by) / 2 - c + 0.012 * (c < 0 ? 1 - Math.pow(a / d * 2, 2) : 0) * (1 - by * 40), a]);
  for (let i = 0; i < count; i++) for (const [s, by] of [[0.02, 0.013], [0.18, 0.003], [0.5, 0], [0.82, 0.003]] as const) { rings.push(ring(-w / 2 + 0.01 + step * (i + s), by)); tone.push(by > 0.01 ? 0.5 : 1); }
  rings.push(ring(w / 2 - 0.01, 0.013)); tone.push(0.8);
  k.loft(cover, rings, { first: 'soft', last: 'soft', tone });
  for (const z of [-d / 2 + 0.018, d / 2 - 0.018]) k.brick(wood, [-w / 2 + 0.05, y - 0.055, z - 0.011], [w / 2 - 0.05, y, z + 0.011], { bevel: 0.003, skip: 'EW' });
  for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) k.brick(wood, [x - 0.011, y - 0.055, -d / 2 + 0.05], [x + 0.011, y, d / 2 - 0.05], { bevel: 0.003, skip: 'NS' });
  for (const [x, z] of corners(w, d, 0.03)) squareLeg(k, wood, x, z, y, 0.046, 0.016);
  k.block([-w / 2 + 0.02, y - 0.03, -d / 2 + 0.02], [w / 2 - 0.02, h - 0.02, d / 2 - 0.02], true);
});

/** A thick plank with a waney front edge on two bent steel frames. */
const bench = made((k, p) => {
  const { w, d, h, palette, random } = p, wood = k.paint(timber(p)), metal = k.paint(palette.metal.finish === 'brass' ? { finish: 'blackMetal' } : palette.metal), wave = ripple(random, 0.7), t = 0.045, n = Math.max(8, Math.round(w / 0.14));
  const edge = (z: number, s: number): Vec2[] => spread(n + 1, -s * w / 2, s * w / 2).map((x): Vec2 => [x, z + Math.sign(z) * (wave(x, z) * 0.011 - 0.006)]);
  slab(k, wood, [...edge(d / 2, 1).slice(1), ...edge(-d / 2, -1).slice(1)].map(([x, z]): Vec2 => [x, z]), h - t, h, { edge: 0.007, under: 0.009, room: true, bottom: true });
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - Math.min(0.3, w * 0.18)), a = d / 2 - 0.05;
    k.bar(metal, [[x, h - t - 0.004, a], [x + s * 0.02, 0.0045, a - 0.01], [x + s * 0.02, 0.0045, -a + 0.01], [x, h - t - 0.004, -a]], 0.009, 0.06, { up: [1, 0, 0], bevel: 0.0015 });
    k.brick(metal, [x - 0.035, h - t - 0.006, -a - 0.005], [x + 0.035, h - t, a + 0.005], { bevel: 0.001 });
  }
});

export const floorSeats: PieceSet = {
  ottoman: { size: [0.7, 0.43, 0.5], build: ottoman },
  pouf: { size: [0.54, 0.38, 0.55], build: pouf },
  beanbag: { size: [0.82, 0.53, 0.84], build: beanbag(0.3) },
  'bean-bag': { size: [0.82, 0.58, 0.8], build: beanbag(0.9) },
  'floor-cushion': { size: [0.68, 0.18, 0.68], build: floorCushion },
  'cushioned-bench': { size: [1.2, 0.48, 0.4], build: cushionedBench },
  bench: { size: [1.8, 0.48, 0.5], build: bench },
};
