import { curve, length, subtract, unit, type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import { blend } from '../../../house/surfaces';
import type { Piece, PieceSet } from '../../kit';
import { shell } from './easyChairs';
import { drape } from '../b/shapes';
import { spun, squareLeg, timber } from './joinery';
import { ease, level, made, oval, roundRect, spread, type Shop } from './shape';
import { cloth, cord, corners, cushion, number, pad } from './upholstery';

/** A wooden seat: an outline of [x, z] with round edges and a hollow to sit in. */
function dished(k: Shop, brush: Brush, y: number, t: number, outline: (scale: number) => readonly Vec2[], hollow: (x: number, z: number) => number): void {
  const ring = (s: number, at: number, dip = 0): Vec3[] => outline(s).map(([x, z]): Vec3 => [x, at - dip * hollow(x, z), z]);
  k.loft(brush, [ring(0.86, y - t), ring(0.985, y - t * 0.55), ring(1, y - t * 0.3), ring(0.985, y - 0.002), ring(0.93, y, 0.4), ring(0.68, y, 1), ring(0.34, y, 1)], { flat: 3, last: 'soft', tone: [0.8, 1, 1, 1, 1, 0.97, 0.95] });
  const xs = outline(1).map((q) => q[0]), zs = outline(1).map((q) => q[1]);
  k.block([Math.min(...xs) * 0.85, y - t * 0.8, Math.min(...zs) * 0.85], [Math.max(...xs) * 0.85, y - t * 0.3, Math.max(...zs) * 0.85], true);
}
/** A thin board bent around the sitter's back, `rise` higher in its middle. */
function slat(k: Shop, brush: Brush, half: number, y: number, high: number, z: number, bow: number, { t = 0.011, rise = 0, spans = 5 }: { t?: number; rise?: number; spans?: number } = {}): void {
  k.loft(brush, spread(k.b.segments(spans, 3) + 1, -1, 1).map((u): Vec3[] => {
    const x = u * half, c = z - bow * (1 - u * u), top = y + high + rise * (1 - u * u), e = 0.0025;
    return [[x, y, c + t / 2 - e], [x, y + e, c + t / 2], [x, top - e, c + t / 2], [x, top, c + t / 2 - e], [x, top, c - t / 2], [x, y, c - t / 2]];
  }), { along: true, first: 'hard', last: 'hard' });
}

const bentwood = made((k, p) => {
  const { h } = p, color = p.item.color ?? p.palette.wood.color ?? '#6b4a34', wood = k.paint(timber(p)), y = 0.46, r = 0.2, side = (points: readonly Vec3[]): Vec3[] => points.map(([x, a, z]): Vec3 => [-x, a, z]).reverse();
  const outer: Vec3[] = [[0.182, 0, -0.232], [0.172, 0.25, -0.186], [0.166, y, -0.142], [0.178, 0.66, -0.176], [0.172, h - 0.12, -0.203], [0.135, h - 0.045, -0.219], [0.072, h - 0.011, -0.228]], inner: Vec3[] = [[0.102, y - 0.01, -0.166], [0.115, 0.62, -0.183], [0.092, h - 0.17, -0.206], [0.046, h - 0.115, -0.214]];
  k.rod(wood, [...outer, [0, h - 0.004, -0.23], ...side(outer)], 0.0145, { smooth: 2, segments: 7 });
  k.rod(wood, [...inner, [0, h - 0.1, -0.216], ...side(inner)], 0.0095, { smooth: 2, segments: 5, ends: null });
  for (const s of [-1, 1]) k.rod(wood, [[s * 0.178, 0, 0.196], [s * 0.158, 0.24, 0.166], [s * 0.132, y - 0.01, 0.138]], (t) => 0.0105 + 0.0075 * t, { smooth: 1, segments: 7 });
  // A hoop braces the legs, screwed to the inside of all four.
  k.rod(wood, level(oval(0.2068, 0.2068, k.b.segments(24, 14)), 0.32).map(([x, a, z]): Vec3 => [x, a, z - 0.0196]), 0.0085, { segments: 5, closed: true });
  const n = k.b.segments(24, 12), ring = (by: number, at: number): Vec3[] => level(oval(r - by, (r - by) * 1.03, n), at);
  k.loft(wood, [ring(0.006, y - 0.018), ring(0, y - 0.012), ring(0, y + 0.006), ring(0.006, y + 0.012), ring(0.031, y + 0.012), ring(0.034, y + 0.006)]);
  k.loft(k.paint({ finish: 'wicker', color: blend(color, '#dcbf8a', 0.8) }), [ring(0.033, y + 0.008), ring(0.085, y + 0.003), ring(0.14, y - 0.001)], { flat: 0, last: 'soft', inside: true });
  k.block([-0.17, y - 0.015, -0.17], [0.17, y, 0.17], true);
});

/** A seat of twisted rush, each side's strands meeting its neighbor's on the diagonals. */
function rush(k: Shop, brush: Brush, front: number, back: number, d: number, y: number): void {
  const c: Vec2[] = [[-front / 2, d / 2], [front / 2, d / 2], [back / 2, -d / 2], [-back / 2, -d / 2]], rows = [[0, -0.034], [-0.004, -0.02], [0.01, 0.001], [0.35, 0.002], [0.72, -0.004], [1, -0.012]] as const, n = k.b.segments(4, 2);
  for (let s = 0; s < 4; s++) {
    const a = c[s]!, e = c[(s + 1) % 4]!, at: Vec3[] = [], uv: Vec2[] = [], faces: number[] = [], shade: number[] = [], size = Math.hypot(e[0] - a[0], e[1] - a[1]);
    rows.forEach(([t, dy], j) => { for (let i = 0; i <= n; i++) { const u = i / n, x = (a[0] + (e[0] - a[0]) * u) * (1 - t), z = (a[1] + (e[1] - a[1]) * u) * (1 - t); at.push([x, y + dy - (i % n === 0 && j > 1 ? 0.004 : 0), z]); uv.push([t * d / 2 + dy, u * size]); shade.push(j === 0 ? 0.6 : i % n === 0 ? 0.74 : 1); if (i > 0 && j > 0) { const q = at.length - 1, r = q - n - 1; faces.push(r - 1, r, q, r - 1, q, q - 1); } } });
    k.mesh(brush, at, uv, at.map((_, i) => i), faces, shade);
  }
  k.block([-back / 2, y - 0.035, -d / 2], [back / 2, y - 0.012, d / 2], true);
}

const ladderback = made((k, p) => {
  const { h } = p, wood = k.paint(timber(p)), color = p.item.color ?? p.palette.wood.color ?? '#6b4a34', y = 0.465, xb = 0.176, xf = 0.203, zf = 0.19, zb = -0.17, lean = (a: number): number => zb - 0.09 * Math.max(0, a - y) + 0.03 * Math.max(0, y - a) / y * -1;
  for (const s of [-1, 1]) {
    k.rod(wood, [[s * xb, 0, lean(0)], [s * xb, y, lean(y)], [s * (xb + 0.006), 0.75, lean(0.75) + 0.004], [s * (xb + 0.012), h - 0.045, lean(h - 0.045)]], (t) => 0.0135 + 0.004 * Math.sin(t * Math.PI), { segments: 7, smooth: 1, ends: null });
    k.at([s * (xb + 0.012), h - 0.05, lean(h - 0.05)], () => k.turned(wood, [0, 0, 0], [[0.0135, 0], [0.009, 0.008], [0.0165, 0.02], [0.0155, 0.034], [0.006, 0.047]], { segments: 10 }), { pitch: -7 });
    spun(k, wood, [s * xf, 0, zf], [s * xf, y - 0.004, zf], [[0.011, 0], [0.0155, 0.09], [0.018, 0.4], [0.0165, 0.8], [0.018, 0.99], [0.015, 1]], 7, 'soft');
  }
  const rung = (a: Vec3, c: Vec3, r = 0.009): void => k.rod(wood, [a, [(a[0] + c[0]) / 2, a[1], (a[2] + c[2]) / 2], c], (t) => r * (0.72 + 0.4 * Math.sin(t * Math.PI)), { segments: 5, ends: null });
  for (const a of [0.13, 0.29]) { rung([-xf, a, zf], [xf, a, zf], 0.0105); for (const s of [-1, 1]) rung([s * xf, a + 0.045, zf], [s * xb, a + 0.045, lean(a)]); }
  rung([-xb, 0.24, lean(0.24)], [xb, 0.24, lean(0.24)]);
  [0.58, 0.7, 0.82, 0.935].forEach((a, i) => slat(k, wood, xb + 0.004, a * (h / 1.02) - 0.028, 0.044 + i * 0.004, lean(a) + 0.004, 0.015, { rise: 0.012, spans: 4 }));
  rush(k, k.paint({ finish: 'wicker', color: blend(color, '#d6b98c', 0.72) }), 0.43, 0.37, 0.39, y + 0.006);
  wrap(k, p, [h - 0.03, lean(h - 0.06) + 0.004], 0.09, 0.17);
});

const shellChair = made((k, p) => {
  const { h, w, palette } = p, body = k.paint(p.own('plastic', palette.fabric2.color ?? '#e8e6e0')), wood = k.paint(palette.wood.finish === 'ebony' || palette.wood.finish === 'paintedWood' ? { finish: 'whiteOak' } : palette.wood), wire = k.paint({ finish: 'blackMetal' }), y = 0.43;
  // One curve from the front lip under the sitter and up the back. Its sides curl toward the sitter and its outline has round corners.
  const H = h - y, spine = curve(([[-0.022, 0.223], [0.004, 0.208], [0.012, 0.16], [0.002, 0.07], [-0.008, -0.02], [0.006, -0.1], [H * 0.13, -0.152], [H * 0.34, -0.178], [H * 0.66, -0.198], [H, -0.222]] as Vec2[]).map(([a, z]): Vec3 => [0, y + a, z]), 5);
  const run = [0]; spine.forEach((q, i) => { if (i > 0) run.push(run[i - 1]! + length(subtract(q, spine[i - 1]!))); });
  const total = run[run.length - 1]!, between = (a: number, e: number, t: number): number => a + (e - a) * t, corner = (c: number, n: number): number => 1 - Math.pow(1 - Math.pow(Math.abs(c * 0.985), n), 1 / n), rows = [0, 0.03, 0.075, 0.14, 0.23, 0.32, 0.4, 0.46, 0.51, 0.56, 0.61, 0.67, 0.75, 0.84, 0.93, 1];
  shell(k, body, 14, rows.length - 1, (u, v) => {
    const c = Math.sin((u - 0.5) * Math.PI), j = Math.min(rows.length - 2, Math.floor(v * (rows.length - 1))), t = between(rows[j]!, rows[j + 1]!, v * (rows.length - 1) - j), from = 0.06 * corner(c, 4), s = from + (total - 0.13 * corner(c, 2.4) - from) * t, q = s / total;
    const on = (g: number): Vec3 => { let i = 0; while (i < spine.length - 2 && run[i + 1]! < g) i++; const a = spine[i]!, e = spine[i + 1]!, m = (g - run[i]!) / (run[i + 1]! - run[i]!); return [0, between(a[1], e[1], m), between(a[2], e[2], m)]; };
    // The curl leans over a stretch of the curve wider than itself, so the bend does not fold it.
    const at = on(s), [, ty, tz] = unit(subtract(on(Math.min(total, s + 0.1)), on(Math.max(0, s - 0.1))));
    const wide = w / 0.48 * (0.236 - 0.02 * Math.pow(Math.max(0, 1 - q / 0.35), 2) - 0.046 * ease(0.42, 1, q)), curl = (0.025 + 0.05 * Math.sin(Math.PI * Math.pow(q, 0.85))) * Math.pow(Math.abs(c), 2.3);
    return [c * wide, at[1] - tz * curl, at[2] + ty * curl];
  }, 0.006);
  const top = y - 0.018, at = (x: number, z: number, t: number): Vec3 => [x * (1 - 0.58 * t), top * t, z * (1 - 0.58 * t)];
  for (const [x, z] of corners(0.42, 0.4, 0, 0)) { k.rod(wood, [[x, 0, z], at(x, z, 1)], (t) => 0.009 + 0.0055 * t, { segments: 7 }); k.turned(wire, at(x, z, 1), [[0.013, 0], [0.019, 0.007], [0.02, 0.018]], { segments: 8 }); }
  for (const s of [-1, 1]) for (const [a, c] of [[at(0.21, s * 0.2, 0.42), at(-0.21, s * 0.2, 0.94)], [at(-0.21, s * 0.2, 0.42), at(0.21, s * 0.2, 0.94)], [at(s * 0.21, 0.2, 0.42), at(s * 0.21, -0.2, 0.94)], [at(s * 0.21, -0.2, 0.42), at(s * 0.21, 0.2, 0.94)]] as const) k.rod(wire, [a, c], 0.0032, { segments: 5, ends: null });
  for (const s of [-1, 1]) k.brick(wire, [-0.1, top - 0.003, s * 0.083 - 0.011], [0.1, top + 0.002, s * 0.083 + 0.011], { bevel: 0.001 });
  k.block([-0.19, y - 0.012, -0.17], [0.19, y - 0.002, 0.18], true);
});

const dining = made((k, p) => {
  const { w, d, h, palette, item, random } = p, bare = item.style === 'wood', color = item.color, wood = k.paint(bare ? timber(p) : palette.wood), y = 0.455, xf = w / 2 - 0.028, zf = d / 2 - 0.03, zb = -d / 2 + 0.075, back = (a: number): number => zb - 0.02 * Math.max(0, 1 - a / y) - 0.16 * Math.max(0, a - y), curved = ['farmhouse', 'cottage', 'tropical', 'mediterranean'].includes(palette.style);
  for (const s of [-1, 1]) {
    squareLeg(k, wood, s * xf, zf, y - 0.02, 0.036, 0.01);
    k.bar(wood, [[s * (xf - 0.004), 0, back(0) - 0.028], [s * xf, y * 0.6, back(y * 0.6)], [s * xf, y, back(y)], [s * xf, (y + h) / 2, back((y + h) / 2) + 0.004], [s * xf, h - (bare ? 0.012 : 0.03), back(h)]], 0.024, 0.036, { up: [0, 0, 1], smooth: 1, ends: 'hard' });
    k.brick(wood, [s * xf - 0.009, y - 0.085, back(y)], [s * xf + 0.009, y - 0.02, zf - 0.012], { bevel: 0.0015, skip: 'NS' });
  }
  k.brick(wood, [-xf + 0.012, y - 0.085, zf - 0.006], [xf - 0.012, y - 0.02, zf + 0.012], { bevel: 0.0015, skip: 'EW' }); k.brick(wood, [-xf + 0.012, y - 0.085, back(y) - 0.009], [xf - 0.012, y - 0.02, back(y) + 0.009], { bevel: 0.0015, skip: 'EW' });
  if (bare) {
    for (let i = 0; i < 5; i++) { const z0 = back(y) + 0.022, step = (zf + 0.018 - z0) / 5; k.brick(wood, [-w / 2 + 0.004, y - 0.02, z0 + step * i + 0.004], [w / 2 - 0.004, y - 0.002, z0 + step * (i + 1) - 0.004], { bevel: 0.003 }); }
    k.block([-w / 2 + 0.03, y - 0.03, back(y)], [w / 2 - 0.03, y - 0.012, zf], true);
    if (curved) {
      slat(k, wood, xf, h - 0.075, 0.062, back(h - 0.05), 0.024, { rise: 0.014, t: 0.016 });
      for (const s of [-1, 1]) k.bar(wood, spread(5, 0, 1).map((t): Vec3 => { const a = y + 0.09 + (h - y - 0.15) * t; return [s * (-xf + 0.02 + (2 * xf - 0.04) * t), a, back(a) - 0.016 * Math.sin(t * Math.PI) + s * 0.004]; }), 0.026, 0.009, { up: [0, 0, 1] });
      slat(k, wood, xf, y + 0.06, 0.034, back(y + 0.07), 0.006, { t: 0.014, spans: 3 });
    } else for (const [a, high] of [[0.56, 0.04], [0.68, 0.04], [h - 0.09, 0.075]] as const) slat(k, wood, xf, a, high, back(a + high / 2), 0.026, { rise: 0.004, t: 0.013, spans: 4 });
    return;
  }
  const seat = k.paint(color ? { finish: 'linen', color } : palette.fabric2);
  k.at([0, y - 0.022, (back(y) + zf) / 2 + 0.018], () => cushion(k, seat, w - 0.008, zf - back(y) + 0.02, 0.04, { random, welt: seat, crown: 0.026, r: 0.03 }));
  k.at([0, y + 0.075, back(y + 0.075) + 0.006], () => pad(k, seat, [-xf + 0.013, 0, -0.022], [xf - 0.013, h - y - 0.085, 0.024], { r: 0.012, edge: 0.018, crown: 0.004, open: false, warp: ([x, a, z]) => [x, a, z - 0.022 * (1 - Math.pow(x / xf, 2)) + 0.008 * Math.sin(a / (h - y) * 3)] }), { pitch: -9 });
  slat(k, wood, xf + 0.012, h - 0.022, 0.02, back(h) + 0.002, 0.024, { t: 0.034, rise: 0.003 });
});

const windsor = made((k, p) => {
  const { h } = p, wood = k.paint(timber(p)), y = 0.45, H = h - y - 0.006, lean = (a: number): number => -0.155 - 0.2 * (a - y);
  const plan = (s: number): Vec2[] => roundRect(0.46 * s, 0.42 * s, 0.11 * s, 4, [2, 2]).map(([x, z]): Vec2 => [x * (1 - 0.12 * ease(0.05, -0.21, z)), z + 0.005]);
  dished(k, wood, y, 0.044, plan, (x, z) => 0.016 * (1 - 0.75 * Math.exp(-(Math.pow(x / 0.05, 2))) * ease(0, 0.16, z)));
  const hoop = (t: number): Vec3 => { const a = t * Math.PI, c = Math.cos(a), s = Math.sin(a), rise = y - 0.01 + (H + 0.01) * Math.pow(Math.abs(s), 0.55); return [-Math.sign(c) * (0.198 * Math.pow(Math.abs(c), 0.62) - 0.026 * Math.pow(1 - Math.max(0, rise - y) / H, 2)), rise, lean(rise)]; };
  k.rod(wood, spread(k.b.segments(20, 12) + 1, 0, 1).map(hoop), 0.0112, { segments: 7, ends: null });
  for (const u of spread(7, -1, 1)) {
    const x = u * 0.15, c = Math.pow(Math.min(0.999, Math.abs(x) / 0.198), 1 / 0.62), top = y + (H - 0.004) * Math.pow(Math.sqrt(1 - c * c), 0.55);
    k.rod(wood, [[u * 0.118, y - 0.006, lean(y) + 0.012], [u * 0.132, y + 0.13, lean(y + 0.13) + 0.006], [x, top, lean(top)]], (t) => 0.0052 + 0.003 * Math.sin(Math.min(1, t * 1.6) * Math.PI), { segments: 5, ends: null });
  }
  const leg: readonly Vec2[] = [[0.0095, 0], [0.0155, 0.17], [0.0125, 0.25], [0.0175, 0.29], [0.0205, 0.55], [0.014, 0.72], [0.02, 0.76], [0.0135, 0.82], [0.013, 1]], foot = ([x, z]: Vec2): readonly [Vec3, Vec3] => [[x, 0, z], [x * 0.66, y - 0.03, z * 0.66]];
  const feet: Vec2[] = [[-0.225, 0.215], [0.225, 0.215], [-0.215, -0.235], [0.215, -0.235]];
  for (const f of feet) { const [a, c] = foot(f); spun(k, wood, a, c, leg, 7); }
  const mid = ([x, z]: Vec2, t = 0.38): Vec3 => [x * (1 - 0.34 * t), (y - 0.03) * t, z * (1 - 0.34 * t)], swell: readonly Vec2[] = [[0.0065, 0], [0.013, 0.5], [0.0065, 1]];
  spun(k, wood, mid(feet[2]!), mid(feet[0]!), swell, 6); spun(k, wood, mid(feet[3]!), mid(feet[1]!), swell, 6); spun(k, wood, [-0.195, mid(feet[0]!)[1], -0.008], [0.195, mid(feet[0]!)[1], -0.008], swell, 6);
});

/** A round padded seat with piping, its top at `y + t`. */
export function roundSeat(k: Shop, brush: Brush, x: number, y: number, z: number, r: number, t: number, welt: Brush | null = brush): void {
  const n = k.b.segments(30, 18), ring = (by: number, a: number): Vec3[] => level(oval(r - by, r - by, n), a).map(([u, v, c]): Vec3 => [u + x, v + y, c + z]);
  k.loft(brush, [ring(0.012, 0), ring(0.001, t * 0.22), ring(-0.002, t * 0.55), ring(0.004, t * 0.8), ring(0.02, t * 0.94), ring(r * 0.45, t * 1.08), ring(r * 0.78, t * 1.1)], { flat: 4, first: 'hard', last: 'soft', tone: [0.7, 1, 0.9, 1, 1, 1, 0.96] });
  if (welt) cord(k, welt, ring(-0.002, t * 0.66), 0.0035);
  k.block([x - r * 0.85, y, z - r * 0.85], [x + r * 0.85, y + t * 0.8, z + r * 0.85], true);
}

const barStool = made((k, p) => {
  const { palette, item } = p, seat = number(item.h) ?? 0.72, cover = k.paint(p.own(['industrial', 'craftsman', 'modern', 'mid-century'].includes(palette.style) ? 'leather' : 'linen', palette.fabric2.color ?? '#7a6a58')), metal = k.paint(palette.metal);
  k.turned(metal, [0, 0, 0], [[0.196, 0], [0.2, 0.004], [0.198, 0.009], [0.12, 0.017], [0.04, 0.024], [0.03, 0.04]], { segments: 24, along: false, last: null });
  k.turned(metal, [0, 0.03, 0], [[0.03, 0], [0.03, (seat - 0.07) * 0.5], [0.0225, (seat - 0.07) * 0.505], [0.0225, seat - 0.09], [0.07, seat - 0.078], [0.07, seat - 0.066]], { segments: 10 });
  // Whoever sits high rests the feet on a ring.
  if (seat > 0.55) {
    k.rod(metal, level(oval(0.155, 0.155, k.b.segments(28, 14)), 0.26), 0.0095, { segments: 6, closed: true });
    for (const a of [0.5, 2.6, 4.7]) k.rod(metal, [[Math.cos(a) * 0.026, 0.262, Math.sin(a) * 0.026], [Math.cos(a) * 0.155, 0.26, Math.sin(a) * 0.155]], 0.006, { segments: 5, ends: null });
  }
  roundSeat(k, cover, 0, seat - 0.035, 0, 0.19, 0.062);
  for (const s of [-1, 1]) k.bar(metal, [[s * 0.1, seat - 0.03, -0.1], [s * 0.1, seat - 0.02, -0.196], [s * 0.1, seat + 0.03, -0.206], [s * 0.1, seat + 0.13, -0.2]], 0.02, 0.006, { up: [0, 1, 0.25] });
  const bend = 0.2; k.at([0, seat + 0.09, 0], () => pad(k, cover, [-0.185, 0, -0.018], [0.185, 0.125, 0.018], { r: 0.012, edge: 0.017, crown: 0.002, open: false, step: 0.06, warp: ([x, y, z]) => { const a = x / bend; return [Math.sin(a) * (bend - z), y, -Math.cos(a) * (bend - z)]; } }));
});

const woodStool = made((k, p) => {
  const wood = k.paint(timber(p)), y = number(p.item.h) ?? 0.7;
  dished(k, wood, y, 0.036, (s) => oval(0.17 * s, 0.17 * s, k.b.segments(24, 12)), () => 0.012);
  for (const [x, z] of corners(0.34, 0.34, 0.008)) spun(k, wood, [x, 0, z], [x * 0.62, y - 0.03, z * 0.62], [[0.012, 0], [0.0165, 0.3], [0.0165, 0.62], [0.012, 1]], 8);
  const at = (x: number, z: number, t: number): Vec3 => [x * 0.162 * (1 - 0.38 * t), (y - 0.03) * t, z * 0.162 * (1 - 0.38 * t)];
  for (const [a, c, t] of [[[-1, 1], [1, 1], 0.32], [[-1, -1], [1, -1], 0.4], [[-1, -1], [-1, 1], 0.5], [[1, -1], [1, 1], 0.5]] as const) spun(k, wood, at(a[0], a[1], t), at(c[0], c[1], t), [[0.007, 0], [0.011, 0.5], [0.007, 1]], 6);
});

const saddleStool = made((k, p) => {
  const { palette, random } = p, hide = k.paint(p.own('leather', '#8a5a34')), metal = k.paint(palette.metal), y = number(p.item.h) ?? 0.72, w = 0.36, d = 0.23, warp = ([x, a, z]: Vec3): Vec3 => [x, a + 0.05 * Math.pow(x / w * 2, 2) - 0.022 * Math.pow(z / d * 2, 2) * (1 - Math.pow(x / w * 2, 2)), z];
  k.at([0, y - 0.045, 0], () => cushion(k, hide, w, d, 0.036, { random, welt: hide, crown: 0.02, r: 0.07, warp, bottom: true }));
  for (const [x, z] of corners(w, 0.32, 0.005)) k.rod(metal, [[x, 0, z], [x * 0.74, y - 0.036 + 0.018, z * 0.5]], 0.0085, { segments: 6 });
  const t = 0.34, a = [x4(1, 1, t), x4(1, -1, t), x4(-1, -1, t), x4(-1, 1, t)]; k.rod(metal, a, 0.007, { segments: 6, closed: true });
  function x4(sx: number, sz: number, s: number): Vec3 { return [sx * (w / 2 - 0.005) * (1 - 0.26 * s), (y - 0.02) * s, sz * 0.155 * (1 - 0.5 * s)]; }
});

const vanityStool = made((k, p) => {
  const { h, palette } = p, metal = k.paint(palette.metal), cover = k.paint(cloth({ ...p, palette: { ...palette, fabric: { finish: 'velvet', color: palette.fabric2.color } } } as Piece, 'velvet')), r = 0.19;
  roundSeat(k, cover, 0, h - 0.1, 0, r, 0.092);
  k.turned(metal, [0, h - 0.112, 0], [[r - 0.012, 0], [r - 0.006, 0.003], [r - 0.006, 0.013]], { segments: 24, along: false, first: 'hard' });
  for (const [x, z] of corners(0.35, 0.35, 0)) k.rod(metal, [[x, 0, z], [x * 0.72, h - 0.105, z * 0.72]], (t) => 0.006 + 0.0035 * t, { segments: 7 });
  k.rod(metal, level(oval(0.2, 0.2, k.b.segments(28, 14)), 0.12), 0.0045, { segments: 5, closed: true });
});

/** Now and then somebody left a wrap over the back of a chair, whose top is at `[y, z]` and which leans by `lean` metres a metre. */
function wrap(k: Shop, p: Piece, [y, z]: Vec2, lean: number, half: number): void {
  const { b, random } = p, chance = random(), front = 0.2 + random() * 0.09, behind = 0.34 + random() * 0.12, width = half * (1.1 + random() * 0.35), color = [p.palette.accent, '#59636c', '#b9a88c', '#efe7d8'][Math.floor(random() * 4)]!, r = 0.019;
  if (chance > 0.09 || !p.zone.startsWith('l') || b.quality < 0.75) return;
  k.at([(random() - 0.5) * (half * 1.9 - width), 0, 0], () => drape(b, k.paint({ finish: random() < 0.5 ? 'wool' : 'knit', color }), {
    path: [[y - front, z + lean * front + r + 0.014], [y - front * 0.5, z + lean * front * 0.5 + r + 0.007], [y - 0.012, z + r + 0.001], [y + r * 0.72, z + r * 0.7], [y + r, z], [y + r * 0.72, z - r * 0.7], [y - 0.014, z - r], [y - behind * 0.5, z - r - 0.012], [y - behind, z - r - 0.008]],
    width, thickness: 0.01, folds: 0.015, waves: 1.9, phase: random() * 6, gather: 0.86, columns: 14, band: { brush: k.paint({ finish: 'linen', color: blend(color, '#2b2622', 0.35) }), up: 0.03, wide: 0.022 },
  }), { roll: (random() - 0.5) * 7 });
}

export const chairs: PieceSet = {
  'bentwood-chair': { size: [0.42, 0.9, 0.47], build: bentwood },
  'ladderback-chair': { size: [0.46, 1.02, 0.46], build: ladderback },
  'shell-chair': { size: [0.48, 0.79, 0.45], build: shellChair },
  'dining-chair': { size: [0.45, 0.9, 0.5], build: dining },
  'windsor-chair': { size: [0.51, 0.95, 0.53], build: windsor },
  'bar-stool': { size: [0.4, 0.93, 0.4], build: barStool },
  'wood-stool': { size: [0.34, 0.74, 0.34], build: woodStool },
  'saddle-stool': { size: [0.38, 0.76, 0.34], build: saddleStool },
  'vanity-stool': { size: [0.39, 0.45, 0.4], build: vanityStool },
};
