import type { Brush, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { SHAPES, blade, sheet, type LeafShape } from '../d/plants';
import { TAU, about, between, blend, pick, times } from './common';
import type { Mouth } from './vessels';

/** What a vase holds: branches in leaf or blossom, or dried stems. */
export type Spray = 'eucalyptus' | 'olive' | 'blossom' | 'beech' | 'dried';

interface Leafy { shape: LeafShape; long: number; wide: number; every: number; tilt: number; droop: number; colors: readonly string[]; bark: string }
const LEAVES: Record<'eucalyptus' | 'olive' | 'beech', Leafy> = {
  eucalyptus: { shape: SHAPES.round, long: 0.04, wide: 0.036, every: 0.034, tilt: 1.15, droop: 0.25, colors: ['#8ba394', '#7b9486', '#99ab97'], bark: '#8a6a56' },
  olive: { shape: SHAPES.lance, long: 0.058, wide: 0.014, every: 0.026, tilt: 0.95, droop: 0.2, colors: ['#75855c', '#8b9670', '#64744f'], bark: '#7c6d56' },
  beech: { shape: SHAPES.oval, long: 0.062, wide: 0.036, every: 0.042, tilt: 1.1, droop: 0.45, colors: ['#6f8a45', '#83984f', '#5d7a3e'], bark: '#5d4a38' },
};

/** Stems standing in `mouth` that spread to about `reach` above it and `out` to the sides. */
export function spray(p: Piece, kind: Spray, { at, r }: Mouth, reach: number, out: number, count = 3): void {
  const { b } = p, turn = p.random() * TAU;
  for (let i = 0; i < count; i++) {
    const heading = turn + i / count * TAU + about(p, 0.35), length = reach * between(p, 0.78, 1.05) + 0.05, droop = between(p, 0.25, 0.6), tilt = Math.max(0.03, Math.asin(Math.min(0.75, out * between(p, 0.6, 1) / length)) - droop * 0.4), foot: Vec3 = [at[0] - Math.sin(heading) * r * 0.5, at[1] - 0.05, at[2] - Math.cos(heading) * r * 0.5];
    const put = sheet({ at: foot, heading, tilt, length, droop }), bend = about(p, 0.012), on = (t: number): Vec3 => { const [x, y, z] = put(0, t), s = Math.sin(t * 7 + i * 2) * bend * t; return [x + Math.cos(heading) * s, y, z - Math.sin(heading) * s]; };
    const stem = (color: string, radius: number, tip: number): void => { b.tube(p.paint({ finish: 'bark', color }), times(5, (_, t) => on(t)), radius, { segments: 5, caps: false, taper: (t) => 1 - (1 - tip) * t }); };
    if (kind === 'dried') { seedHead(p, on, heading, stem); continue; }
    if (kind === 'blossom') { blossoms(p, on, heading, length, stem); continue; }
    const { shape, long, wide, every, tilt: open, droop: hang, colors, bark } = LEAVES[kind], brushes = colors.map((color) => p.paint({ finish: 'leaf', color }, 'thin')), n = Math.max(3, Math.floor(length * 0.68 / every));
    stem(bark, 0.0024, 0.45);
    for (let k = 0; k < n; k++) {
      const t = 0.32 + 0.66 * (k / (n - 1)), side = k % 2 ? 1 : -1, size = (1 - 0.4 * Math.max(0, t - 0.5)) * between(p, 0.82, 1.12), end = k === n - 1;
      for (const s of kind === 'eucalyptus' && !end ? [1, -1] : [side]) blade(b, brushes[(k + i) % 3]!, { at: on(t), heading: heading + (end ? 0 : s * between(p, 1.1, 1.8) + (kind === 'eucalyptus' && k % 2 ? 0.9 : 0)), tilt: end ? tilt + droop : open + about(p, 0.25), length: long * size, width: wide * size, shape, droop: hang, fold: 0.2, rows: kind === 'olive' ? 3 : 6, depth: 0.75 });
    }
  }
}
type Stem = (color: string, radius: number, tip: number) => void;

/** Dried stems: bunny tails, poppy pods, or lunaria's paper coins. */
function seedHead(p: Piece, on: (t: number) => Vec3, heading: number, stem: Stem): void {
  const { b } = p, kind = Math.floor(p.random() * 3), top = on(1), before = on(0.94), straw = pick(p, ['#c9b083', '#bda274', '#d3bd93']);
  stem(straw, 0.0017, 0.6);
  if (kind === 0) { const wool = p.paint({ finish: 'fur', color: '#e4d6b8' }); b.along(before, top, (l) => b.ellipsoid(wool, [0, l * 0.9, 0], [0.012, 0.024, 0.012], { segments: 9 })); return; }
  if (kind === 1) { const pod = p.paint({ finish: 'bark', color: '#9b8a6a' }); b.along(before, top, (l) => b.lathe(pod, [0, l, 0], [[0.002, -0.004], [0.011, 0.005], [0.014, 0.015], [0.0105, 0.025], [0.0125, 0.0275], [0.0115, 0.03], [0, 0.0285]], 10, 60)); return; }
  const paper = p.paint({ finish: 'paper', color: '#ece4d0' }, 'thin');
  for (let k = 0; k < 6; k++) { const t = 0.55 + k * 0.085; blade(b, paper, { at: on(t), heading: heading + (k % 2 ? 1.3 : -1.4) + about(p, 0.4), tilt: 0.75 + about(p, 0.3), length: 0.036, width: 0.03, shape: SHAPES.round, droop: 0.15, columns: 1, rows: 3, depth: 0.9 }); }
}

/** A forced twig of quince or cherry: open blossoms and buds along bare wood. */
function blossoms(p: Piece, on: (t: number) => Vec3, heading: number, length: number, stem: Stem): void {
  const { b } = p, petal = p.paint({ finish: 'leaf', color: pick(p, ['#f3dcd6', '#f7efe6', '#efc6bf']) }, 'thin'), bud = p.paint({ finish: 'leaf', color: '#d99a92' }), heart = p.paint({ finish: 'wax', color: '#c9a040' }), wood = p.paint({ finish: 'bark', color: '#4b3a30' });
  stem('#4b3a30', 0.0034, 0.4);
  const n = Math.round(length / 0.055);
  for (let k = 0; k < n; k++) {
    const t = 0.34 + 0.64 * k / (n - 1), [x, y, z] = on(t), a = heading + k * 2.4 + about(p, 0.4), l = k < n * 0.6 ? between(p, 0.012, 0.045) : 0.006, tip: Vec3 = [x + Math.sin(a) * l, y + l * 0.7 + 0.004, z + Math.cos(a) * l];
    if (l > 0.015) b.tube(wood, [[x, y, z], tip], 0.0016, { segments: 5, caps: false });
    if (k % 3 === 2) { b.ellipsoid(bud, tip, [0.0055, 0.0075, 0.0055], { segments: 7 }); continue; }
    const open = between(p, 0.95, 1.3), size = between(p, 0.014, 0.018), first = p.random() * TAU;
    b.place(tip, a / TAU * 360, () => { for (let q = 0; q < 5; q++) blade(b, petal, { at: [0, 0, 0], heading: first + q / 5 * TAU, tilt: open, length: size, width: size * 0.98, shape: SHAPES.paddle, droop: -0.4, columns: 1, rows: 2, depth: 0.85 }); b.ellipsoid(heart, [0, 0.0025, 0], [0.0035, 0.0032, 0.0035], { segments: 6 }); }, { pitch: 50 });
  }
}

export type Bloom = 'peony' | 'daisy' | 'tulip';
/** A flower's head standing on local y = 0, `r` its radius. */
export function bloom(p: Piece, kind: Bloom, r: number, colors: readonly [string, string]): void {
  const { b } = p, thin = (color: string): Brush => p.paint({ finish: 'leaf', color }, 'thin'), outer = thin(colors[0]), inner = thin(colors[1]), first = p.random() * TAU;
  const whorl = (brush: Brush, n: number, tilt: number, droop: number, length: number, width: number, y: number, shape: LeafShape, turn: number, depth: number, columns = 2): void => { for (let i = 0; i < n; i++) blade(b, brush, { at: [0, y, 0], heading: first + turn + i / n * TAU + about(p, 0.07), tilt: tilt + about(p, 0.08), length: length * between(p, 0.92, 1.06), width, shape, droop, fold: 0.28, columns, rows: 2, depth }); };
  if (kind === 'daisy') { whorl(outer, 13, 1.25, 0.25, r, r * 0.4, 0, SHAPES.strap, 0, 0.8, 1); b.ellipsoid(p.paint({ finish: 'velvet', color: '#c99a2e' }), [0, 0.002, 0], [r * 0.27, r * 0.17, r * 0.27], { segments: 9, from: 0.4 }); return; }
  if (kind === 'tulip') { whorl(outer, 3, 0.55, -0.62, r * 1.75, r * 1.35, 0, SHAPES.oval, 0, 0.7); whorl(inner, 3, 0.45, -0.5, r * 1.7, r * 1.3, 0.001, SHAPES.oval, 1.05, 0.55); return; }
  whorl(outer, 6, 1.5, -0.75, r * 1.06, r * 1.15, -0.002, SHAPES.paddle, 0, 0.72); whorl(outer, 6, 1.1, -0.95, r * 0.92, r * 0.98, 0.002, SHAPES.paddle, 0.5, 0.66); whorl(inner, 5, 0.75, -0.95, r * 0.78, r * 0.8, 0.004, SHAPES.paddle, 0.2, 0.6);
  b.ellipsoid(inner, [0, r * 0.32, 0], [r * 0.3, r * 0.34, r * 0.3], { segments: 7 });
}

/** A loose bunch: round heads in the middle, leaves over the rim. */
export function bunch(p: Piece, { at, r }: Mouth, reach: number, out: number): void {
  const { b } = p, kind = pick<Bloom>(p, ['peony', 'peony', 'daisy', 'tulip']), sets: Record<Bloom, readonly (readonly [string, string])[]> = {
    peony: [['#f3dfd8', '#e9b9ae'], ['#f6f0e4', '#f0dcc2'], ['#e9a58f', '#d97d68'], ['#e8c06a', '#dca243']], daisy: [['#f8f5ec', '#f8f5ec'], ['#f1d9dc', '#f1d9dc']], tulip: [['#e4b04a', '#e9c06a'], ['#d9705c', '#e08a72'], ['#efe6da', '#f4eee2'], ['#b98aa0', '#c79db0']],
  }, colors = pick(p, sets[kind]), n = kind === 'peony' ? 5 : kind === 'daisy' ? 8 : 7, head = kind === 'peony' ? 0.043 : kind === 'daisy' ? 0.026 : 0.022, green = pick(p, ['#6f8a52', '#7d9560', '#5f7d4c']), stem = p.paint({ finish: 'leaf', color: green }), turn = p.random() * TAU;
  for (let i = 0; i < n; i++) {
    const middle = i === 0, heading = turn + i * 2.4, far = middle ? 0.1 : (0.55 + 0.45 * ((i % 3) / 2)) * (out - head), length = (reach - head * 0.6) * (middle ? 1 : between(p, 0.72, 0.96)) + 0.04, droop = middle ? 0.15 : between(p, 0.35, 0.6), tilt = Math.max(0.02, Math.asin(Math.min(0.85, far / length)) - droop * 0.45);
    const put = sheet({ at: [at[0] - Math.sin(heading) * r * 0.4, at[1] - 0.04, at[2] - Math.cos(heading) * r * 0.4], heading, tilt, length, droop }), points = times(5, (_, t) => put(0, t));
    b.tube(stem, points, 0.0022, { segments: 5, caps: false });
    b.along(points[3]!, points[4]!, (l) => b.place([0, l, 0], 0, () => { bloom(p, kind, head * between(p, 0.86, 1.08), colors); }));
    if (i % 2 === 0 && kind !== 'daisy') blade(b, p.paint({ finish: 'leaf', color: blend(green, '#3f5a34', p.random() * 0.4) }, 'thin'), { at: put(0, 0.5), heading: heading + pick(p, [1.2, -1.2]), tilt: 0.7, length: kind === 'tulip' ? 0.12 : 0.07, width: 0.026, shape: SHAPES.lance, droop: 0.8, fold: 0.25, rows: 4, depth: 0.7 });
  }
  for (let i = 0; i < 6; i++) blade(b, p.paint({ finish: 'leaf', color: blend(green, '#33502f', 0.15 + p.random() * 0.35) }, 'thin'), { at: [at[0] + Math.sin(turn + i * 1.05) * r * 0.7, at[1] - 0.004, at[2] + Math.cos(turn + i * 1.05) * r * 0.7], heading: turn + i * 1.05 + about(p, 0.2), tilt: between(p, 0.5, 0.9), length: between(p, 0.06, 0.085), width: 0.036, shape: SHAPES.oval, droop: between(p, 0.6, 1), fold: 0.2, rows: 3, depth: 0.55 });
}

/** A panicle of pampas grass: silky strands that rise along its stem round a soft core, longest at its foot, and bow outward at their ends. */
export function plume(p: Piece, foot: Vec3, heading: number, tilt: number, length: number, color: string): void {
  const { b } = p, put = sheet({ at: foot, heading, tilt, length, droop: 0.55 }), head = 0.46, on = (t: number): Vec3 => put(0, t), long = length * (1 - head), hair = [blend(color, '#8f7650', 0.2), color, blend(color, '#fffaf0', 0.35)].map((tone) => p.paint({ finish: 'wool', color: tone }, 'thin')), half = (v: number): number => long * 0.075 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.88 + 0.1)), 0.8);
  b.tube(p.paint({ finish: 'bamboo', color: '#c7ab74' }), times(6, (_, t) => on(t * 0.96)), 0.0028, { segments: 5, caps: false, taper: (t) => 1 - 0.6 * t });
  b.grid(hair[0]!, 6, 5, (u, v) => { const a = u * TAU, r = v === 1 ? 0 : half(v) * 0.55; return put(Math.cos(a) * r, head + (1 - head) * v * 0.97, Math.sin(a) * r); }, { closed: true, shade: (_, v) => 0.5 + 0.3 * v });
  const n = Math.round(b.segments(72, 40));
  for (let i = 0; i < n; i++) {
    const v = (i + p.random()) / n, t = head + (1 - head) * v * 0.98, a = i * 2.39996, at = on(t), ahead = on(Math.min(1, t + 0.03)), way = [ahead[0] - at[0], ahead[1] - at[1], ahead[2] - at[2]] as const, l = Math.hypot(...way) || 1, open = between(p, 0.12, 0.42) + 0.12 * (1 - v), side = put(Math.cos(a) * 0.01, t, Math.sin(a) * 0.01).map((q, k) => (q - at[k]!) * 100);
    const [x, y, z] = way.map((q, k) => q / l * Math.cos(open) + side[k]! * Math.sin(open)) as [number, number, number];
    blade(b, hair[i % 7 === 0 ? 0 : i % 3 ? 1 : 2]!, { at, heading: Math.atan2(x, z), tilt: Math.acos(Math.min(1, Math.max(-1, y))), length: long * between(p, 0.2, 0.33) * (1 - 0.5 * v), width: 0.0094, shape: SHAPES.needle, droop: between(p, 0.35, 0.95), columns: 1, rows: 2, depth: 0.72 });
  }
}
