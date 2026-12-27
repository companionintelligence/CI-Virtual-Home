import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { fitted } from '../../fittings';
import { outward } from './shapes';

/** A pipe that rises from `at`, arches forward (+Z) and ends pointing down, `reach` ahead of its foot. */
export function arch([x, y, z]: Vec3, high: number, reach: number, drop: number, steps = 7): Vec3[] {
  const r = reach / 2, out: Vec3[] = [[x, y, z]];
  for (let i = 0; i <= steps; i++) { const a = Math.PI * i / steps; out.push([x, y + high - r + r * Math.sin(a), z + r - r * Math.cos(a)]); }
  out.push([x, y + high - r - drop, z + reach]);
  return out;
}

const CLASSIC = new Set<Piece['palette']['style']>(['farmhouse', 'cottage', 'mediterranean', 'craftsman']);
export const classic = (p: Piece): boolean => CLASSIC.has(p.palette.style);

/** Four spokes and a white button: the handle of an old-fashioned tap, turned a little out of true. */
export function crossHandle(b: MeshBuilder, metal: Brush, white: Brush, at: Vec3, turn: number): void {
  b.place(at, turn, () => {
    for (const [x, z] of [[1, 0], [0, 1]] as const) b.cylinder(metal, [-x * 0.028, 0.006, -z * 0.028], [x * 0.028, 0.006, z * 0.028], 0.0045, { segments: 6, bevel: 0.0015 });
    b.lathe(metal, [0, 0, 0], [[0.008, -0.012], [0.012, 0], [0.012, 0.011], [0.008, 0.014]], 10);
    b.lathe(white, [0, 0, 0], [[0.008, 0.0135], [0.0065, 0.016], [0, 0.017]], 10);
  });
}

/** One tap on a pillar: a flange, a body with a waist, a short spout that looks down, and a handle of four spokes over its packing nut. A red or a blue dot says which water it is. */
function pillar(p: Piece, metal: Brush, [x, y, z]: Vec3, high: number, reach: number, hot: boolean, turn: number): void {
  const { b } = p, china = p.palette.fittings !== undefined && fitted(p.palette.fittings).grip === 'china', k = high / 0.12, n = b.quality < 0.75 ? 10 : 14;
  b.lathe(metal, [x, y, z], [[0.0235, 0], [0.0235, 0.003], [0.0165, 0.007], [0.0125, 0.012], [0.0115, 0.03 * k], [0.0165, 0.04 * k], [0.0178, 0.05 * k], [0.0178, 0.066 * k], [0.0145, 0.072 * k], [0.0145, 0.08 * k], [0.0095, 0.083 * k], [0.0052, 0.085 * k], [0.0052, 0.1 * k]], n);
  b.tube(metal, [[x, y + 0.055 * k, z + 0.012], [x, y + 0.061 * k, z + reach * 0.55], [x, y + 0.057 * k, z + reach * 0.85], [x, y + 0.045 * k, z + reach], [x, y + 0.034 * k, z + reach]], 0.0092, { segments: b.quality < 0.75 ? 7 : 9, smooth: 2, taper: (t) => 1.12 - 0.12 * t });
  b.lathe(metal, [x, y + 0.03 * k, z + reach], [[0.0072, 0.001], [0.0082, 0], [0.0108, 0.001], [0.0108, 0.007], [0.0092, 0.009]], n);
  const white = p.paint({ finish: 'porcelain', color: '#f4f2ec' }), arm = china ? white : metal;
  b.place([x, y + 0.104 * k, z], turn, () => {
    b.lathe(metal, [0, 0, 0], [[0.0085, -0.006], [0.011, -0.003], [0.011, 0.007], [0.0085, 0.0095]], n);
    for (let i = 0; i < 4; i++) b.place([0, 0.002, 0], i * 90, () => b.along([0.008, 0, 0], [0.0315, 0, 0], (l) => b.lathe(arm, [0, 0, 0], [[0.0042, 0], [0.004, l * 0.45], [0.0064, l * 0.8], [0.0058, l * 0.95], [0, l]], 7)));
    b.lathe(white, [0, 0, 0], [[0.0078, 0.009], [0.007, 0.0112], [0, 0.0118]], 10); b.lathe(p.paint({ finish: 'gloss', color: hot ? '#b23a30' : '#2f5f93' }), [0, 0.0114, 0], [[0.0034, 0], [0, 0.0009]], 8);
  });
}
/** Taps of a plain range: two pillars, `spread` apart, or a small mixer as it comes out of a cardboard box. Says whether there is such a range. */
function plain(p: Piece, metal: Brush, at: Vec3, reach: number, spread: number, kitchen: boolean): boolean {
  if (!p.palette.fittings) return false;
  const { b } = p, [x, y, z] = at;
  if (fitted(p.palette.fittings).taps === 'pillars') { for (const s of [-1, 1]) pillar(p, metal, [x + s * spread, y, z], kitchen ? 0.165 : 0.115, reach * (kitchen ? 0.72 : 0.66), s < 0, 12 + s * 21); return true; }
  const tall = kitchen ? 0.085 : 0.07, out = kitchen ? reach : reach * 0.82, n = b.quality < 0.75 ? 10 : 16;
  b.lathe(metal, at, [[0.0255, 0], [0.0255, 0.003], [0.0235, 0.006], [0.0225, 0.012], [0.0215, tall], [0.0225, tall + 0.002]], n);
  if (kitchen) { b.tube(metal, [[x, y + tall * 0.72, z + 0.014], [x, y + tall * 0.95, z + out * 0.4], [x, y + tall * 1.32, z + out * 0.84], [x, y + tall * 1.28, z + out * 0.97], [x, y + tall * 1.02, z + out]], 0.0092, { segments: 9, smooth: 2 }); b.lathe(metal, [x, y + tall * 0.9, z + out], [[0.008, 0.001], [0.0118, 0], [0.0118, 0.012], [0.0095, 0.014]], n); }
  else { b.tube(metal, [[x, y + tall * 0.5, z + 0.012], [x, y + tall * 0.62, z + out * 0.55], [x, y + tall * 0.62, z + out * 0.88], [x, y + tall * 0.42, z + out]], 0.0115, { segments: 9, smooth: 2, taper: (t) => 1.15 - 0.2 * t }); b.lathe(metal, [x, y + tall * 0.3, z + out], [[0.0075, 0.001], [0.0112, 0], [0.0112, 0.009], [0.009, 0.011]], n); }
  // The lever, with a mark of red and blue at its root.
  b.place([x, y + tall + 0.003, z], 9, () => {
    b.lathe(metal, [0, 0, 0], [[0.0222, 0], [0.0228, 0.003], [0.0228, 0.017], [0.02, 0.024], [0.012, 0.028], [0, 0.029]], n); b.tube(metal, [[0, 0.019, 0.012], [0, 0.026, 0.04], [0, 0.038, 0.084]], 0.0062, { segments: 7, taper: (t) => 1.35 - 0.35 * t });
    for (const s of [-1, 1]) b.box(p.paint({ finish: 'gloss', color: s < 0 ? '#b23a30' : '#2f5f93' }), [s < 0 ? -0.004 : 0, 0.0095, 0.0216], [s < 0 ? 0 : 0.004, 0.0135, 0.0232], { bevel: 0, occlude: false, bake: false });
  }, { pitch: -4 });
  return true;
}

/** A kitchen tap on a worktop: `high` to the top of its arch, `reach` forward to the outlet. */
export function kitchenTap(p: Piece, metal: Brush, [x, y, z]: Vec3, high = 0.32, reach = 0.19): void {
  const { b } = p; if (plain(p, metal, [x, y, z], reach, 0.09, true)) return;
  if (classic(p)) {
    const white = p.paint({ finish: 'porcelain', color: '#f4f2ec' }), post: Vec2[] = [[0.024, 0], [0.024, 0.005], [0.014, 0.012], [0.011, 0.03], [0.0145, 0.052], [0.0125, 0.07]];
    for (const s of [-1, 1]) { b.lathe(metal, [x + s * 0.1, y, z], post, 12); crossHandle(b, metal, white, [x + s * 0.1, y + 0.082, z], 20 + s * 24); }
    b.tube(metal, [[x - 0.1, y + 0.05, z], [x + 0.1, y + 0.05, z]], 0.0085, { segments: 8, caps: false });
    b.lathe(metal, [x, y + 0.036, z], [[0.008, 0], [0.016, 0.006], [0.016, 0.024], [0.0105, 0.034]], 12);
    b.tube(metal, arch([x, y + 0.06, z], high - 0.06, reach, 0.02, b.segments(12, 7)), 0.0095, { segments: b.quality < 0.75 ? 8 : 10 });
    return;
  }
  b.lathe(metal, [x, y, z], [[0.025, 0], [0.025, 0.005], [0.0195, 0.007], [0.0185, 0.075], [0.0125, 0.082]], 14);
  b.tube(metal, arch([x, y + 0.07, z], high - 0.07, reach, 0.02, b.segments(12, 7)), 0.0115, { segments: b.quality < 0.75 ? 9 : 11, caps: false });
  const low = y + high - reach / 2 - 0.02;
  b.lathe(metal, [x, low - 0.055, z + reach], [[0, 0], [0.011, 0], [0.0145, 0.003], [0.0135, 0.05], [0.0115, 0.056]], 12);
  b.cylinder(metal, [x + 0.012, y + 0.045, z], [x + 0.042, y + 0.045, z], 0.0125, { segments: 10 });
  b.tube(metal, [[x + 0.036, y + 0.05, z], [x + 0.05, y + 0.078, z + 0.012], [x + 0.058, y + 0.108, z + 0.03]], 0.0045, { segments: 6 });
}

/** A basin's tap: a single lever, tall enough for its bowl, or a pair of cross handles beside a spout. */
export function basinTap(p: Piece, metal: Brush, [x, y, z]: Vec3, high = 0.15, reach = 0.12, spread = 0.09): void {
  const { b } = p; if (plain(p, metal, [x, y, z], reach, spread, false)) return;
  if (classic(p)) {
    const white = p.paint({ finish: 'porcelain', color: '#f4f2ec' });
    for (const s of [-1, 1]) { b.lathe(metal, [x + s * spread, y, z], [[0.021, 0], [0.02, 0.005], [0.011, 0.014], [0.009, 0.03]], 12); crossHandle(b, metal, white, [x + s * spread, y + 0.042, z], 15 + s * 30); }
    b.lathe(metal, [x, y, z], [[0.023, 0], [0.022, 0.006], [0.0135, 0.016], [0.012, 0.03]], 12);
    b.tube(metal, arch([x, y + 0.02, z], high, reach, 0.006, b.segments(12, 6)), 0.0095, { segments: b.quality < 0.75 ? 8 : 10 });
    return;
  }
  b.lathe(metal, [x, y, z], [[0.026, 0], [0.026, 0.004], [0.022, 0.006], [0.0205, high * 0.86], [0.019, high * 0.9], [0, high * 0.9]], 14);
  b.tube(metal, [[x, y + high * 0.68, z + 0.012], [x, y + high * 0.72, z + reach * 0.62], [x, y + high * 0.7, z + reach * 0.86], [x, y + high * 0.6, z + reach]], 0.0105, { segments: 8, smooth: 3 });
  b.place([x, y + high * 0.9, z], 0, () => { b.lathe(metal, [0, 0, 0], [[0.019, 0.001], [0.0195, 0.014], [0.016, 0.02], [0, 0.021]], 12); b.tube(metal, [[0, 0.012, 0], [0, 0.024, 0.035], [0, 0.034, 0.075]], 0.005, { segments: 6, taper: (t) => 1.15 - 0.4 * t }); }, { pitch: -8 });
}

/** A plughole: a raised ring round a dark, slightly domed strainer. */
export function drain(p: Piece, metal: Brush, at: Vec3, r = 0.035): void {
  p.b.lathe(metal, at, [[r, 0], [r * 0.96, 0.002], [r * 0.8, 0.0025], [r * 0.72, 0.0005]], 14);
  p.b.lathe(p.paint({ finish: 'steel', color: '#2b2c2e' }), at, [[r * 0.73, 0.0008], [r * 0.4, 0.0022], [0, 0.0026]], 12);
}

/** A round bar held off a wall whose face is at `wall`, on a rosette near each end. */
export function wallBar(b: MeshBuilder, metal: Brush, x0: number, x1: number, y: number, z: number, wall: number, r = 0.009): void {
  b.cylinder(metal, [x0, y, z], [x1, y, z], r, { segments: 10, bevel: 0.002 });
  for (const x of [x0 + 0.03, x1 - 0.03]) {
    outward(b, [x, y, wall], () => b.lathe(metal, [0, 0, 0], [[0.022, 0], [0.022, 0.005], [0.018, 0.008], [0.008, 0.01]], 14));
    b.tube(metal, [[x, y, wall + 0.006], [x, y, z]], r * 0.85, { segments: 8, caps: false });
  }
}

/** A mixer on a wall (facing +Z) with a valve at each end, and the pipe stubs it hangs on. */
export function barMixer(b: MeshBuilder, metal: Brush, [x, y, z]: Vec3, wide = 0.28): void {
  b.cylinder(metal, [x - wide / 2, y, z + 0.055], [x + wide / 2, y, z + 0.055], 0.021, { segments: 14 });
  for (const s of [-1, 1]) {
    outward(b, [x + s * wide * 0.27, y, z], () => b.lathe(metal, [0, 0, 0], [[0.031, 0], [0.03, 0.007], [0.013, 0.012], [0.013, 0.04]], 14));
    b.cylinder(metal, [x + s * (wide / 2 + 0.002), y, z + 0.055], [x + s * (wide / 2 + 0.04), y, z + 0.055], 0.0225, { segments: 14, bevel: 0.003 });
  }
}
