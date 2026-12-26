import { add, cross, dot, scale, subtract, unit, type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { pick } from './fillers';
import { clamp, ease, level, oval, ripple, type Shop } from './shape';

/** Half-width and half-depth of the body, and how far below the hook, as shares of the length from the shoulders down. */
const CUT: readonly (readonly [number, number, number])[] = [[0.034, 0.02, 0], [0.056, 0.034, 0.02], [0.098, 0.044, 0.05], [0.14, 0.05, 0.092], [0.162, 0.055, 0.16], [0.162, 0.06, 0.29], [0.156, 0.061, 0.42], [0.168, 0.066, 0.6], [0.184, 0.072, 0.81], [0.2, 0.078, 1]];
/** A sleeve from inside the shoulder down past the side of the body: its middle, and its half-width and half-depth. The elbow bends it forward, and empty cloth hangs in at the wrist. */
const SLEEVE: readonly (readonly [number, number, number, number, number])[] = [[0.092, -0.074, 0.002, 0.016, 0.012], [0.122, -0.092, 0.005, 0.034, 0.028], [0.146, -0.128, 0.009, 0.043, 0.034], [0.161, -0.18, 0.014, 0.045, 0.034], [0.172, -0.265, 0.021, 0.043, 0.031], [0.177, -0.345, 0.03, 0.04, 0.032], [0.178, -0.41, 0.036, 0.044, 0.034], [0.174, -0.51, 0.043, 0.044, 0.029], [0.168, -0.62, 0.049, 0.046, 0.029]];
/** The same for cloth that hangs by the loop at its neck: all its weight pulls there, so the shoulders fall away steeply and the sleeves drop before the seams at the sides. */
const LOOSE_CUT: typeof CUT = [[0.03, 0.018, 0], [0.05, 0.034, 0.02], [0.076, 0.048, 0.05], [0.112, 0.058, 0.1], [0.138, 0.064, 0.165], [0.147, 0.066, 0.28], [0.15, 0.066, 0.42], [0.158, 0.068, 0.6], [0.17, 0.071, 0.81], [0.182, 0.074, 1]];
const LOOSE_SLEEVE: typeof SLEEVE = [[0.08, -0.07, 0.006, 0.012, 0.014], [0.092, -0.105, 0.014, 0.028, 0.027], [0.108, -0.15, 0.021, 0.037, 0.033], [0.129, -0.215, 0.027, 0.043, 0.035], [0.144, -0.29, 0.03, 0.044, 0.033], [0.154, -0.36, 0.035, 0.041, 0.034], [0.156, -0.43, 0.042, 0.044, 0.033], [0.153, -0.53, 0.05, 0.043, 0.029], [0.148, -0.64, 0.054, 0.044, 0.029]];
export interface GarmentOptions { length: number; random: () => number; /** Shares of the usual width and depth. */ wide?: number; deep?: number; look?: 'coat' | 'robe'; trim?: Brush; /** Colors, from the top down. */ buttons?: readonly string[]; /** Hung by its loop and heavy: steep shoulders, deep folds, a front with an edge. */ loose?: boolean }
/** A coat or robe hanging by its collar from a hook at the origin, its front to +Z. Returns the ring of its cloth at a share of its length, and a point of its front, for what is sewn onto it. */
export function garment(k: Shop, cloth: Brush, { length, random, wide = 1, deep = 1, look = 'coat', trim = cloth, buttons: sewn, loose = false }: GarmentOptions): { ring: (t: number, scale?: number, up?: number) => Vec3[]; face: (x: number, down: number) => Vec3 } {
  const body = loose ? LOOSE_CUT : CUT, arm = loose ? LOOSE_SLEEVE : SLEEVE, fine = k.b.quality >= 0.75, buttons = sewn ?? ['#2a221c', '#2a221c', '#2a221c'], n = k.b.segments(fine ? (loose ? 46 : 30) : 18, 12), deepest = loose ? 0.027 : 0.019, phase = random() * 6, robe = look === 'robe', rows = fine ? body : body.filter((_, i) => i !== 5 && i !== 8), small = loose ? Math.min(1, wide) : 1, top = 0.2 * small, drop = (t: number): number => (t < 0.2 ? t * small : top + (t - 0.2) * (length - top) / 0.8), share = (down: number): number => (down < top ? down / small : 0.2 + (down - top) * 0.8 / (length - top));
  const cut = (t: number): readonly [number, number] => { let i = 1; while (i < body.length - 1 && body[i]![2] < t) i++; const [w0, d0, t0] = body[i - 1]!, [w1, d1, t1] = body[i]!, q = clamp((t - t0) / (t1 - t0)), tied = robe ? 1 - 0.1 * Math.exp(-(Math.pow((t - 0.42) / 0.09, 2))) : 1; return [(w0 + (w1 - w0) * q) * wide * tied, (d0 + (d1 - d0) * q) * deep * tied]; };
  // Cloth held at one point falls in folds that begin under the shoulders and deepen on the way down; a belt gathers them.
  const fold = (a: number, t: number): number => (0.62 * Math.sin(a * 5 + phase + 0.8 * Math.sin(t * 3.1 + phase)) + 0.38 * Math.sin(a * 9 - phase * 2 + t * 2)) * (ease(0.12, 0.95, t) + (robe ? 0.35 * Math.exp(-(Math.pow((t - 0.45) / 0.12, 2))) : 0)), forward = (t: number): number => 0.012 * ease(0, 0.3, t), front = (t: number): number => cut(t)[1] + forward(t);
  const shade = new Map<string, number>(), ring = (t: number, scale = 1, up = 0): Vec3[] => Array.from({ length: n }, (_, i) => {
    const a = -i / n * 2 * Math.PI, [w, d] = cut(t), x = Math.cos(a), z = Math.sin(a), f = fold(a, t), q: Vec3 = [x * (w + 0.009 * f) * scale, -drop(t) + up, z * (d + deepest * f) * scale + forward(t)];
    // One side of the front lies over the other.
    shade.set(q.join(), (1 - 0.34 * Math.max(0, -f)) * (z > 0 && t > 0.1 ? 0.62 + 0.38 * ease(0.003, 0.014, Math.abs(q[0] - 0.012)) : 1) * (0.84 + 0.16 * ease(-0.05, 0.04, q[2])));
    return q;
  });
  const dim = (q: Vec3): number => shade.get(q.join()) ?? 1, face = (x: number, down: number): Vec3 => { const t = share(down), [w, d] = cut(t), a = Math.acos(clamp(x / w, -1, 1)), f = fold(a, t); return [x, -down, Math.sin(a) * (d + deepest * f) + forward(t)]; };
  k.loft(cloth, [ring(0, 0.8, -0.03), ...rows.map(([, , t]) => ring(t)), ...(fine ? [ring(1, 0.94, 0.004), ring(1, 0.9, 0.05)] : [])], { along: true, dim, first: 'hard', last: 'hard', tone: [0.35, 0.8, 0.8, 0.95, ...rows.slice(3).map(() => 1), 0.6, 0.25] });
  for (const s of [-1, 1]) {
    const m = k.b.segments(fine ? 14 : 9, 5), long = Math.min(1, length * 0.7 / 0.62), stops = fine ? arm : arm.filter((_, i) => i % 2 === 0), place = stops.map(([x, y, z]): Vec3 => [s * x * wide, loose ? (Math.max(y, -0.2) + Math.min(0, y + 0.2) * Math.min(1, length / small * 0.95)) * small : y * (y < -0.2 ? long : 1), z * deep]);
    const loop = (j: number, scale = 1, up = 0): Vec3[] => {
      const [, , , w0, d0] = stops[j]!, w = w0 * small, d = d0 * small, last = j === stops.length - 1, c = place[j]!, along = unit(subtract(place[Math.min(stops.length - 1, j + 1)]!, place[Math.max(0, j - 1)]!)), side = unit(cross([0, 0, 1], along)), over = cross(along, side);
      return Array.from({ length: m }, (_, i) => { const a = i / m * 2 * Math.PI, crease = 1 + (j > 1 ? 0.07 : 0) * Math.sin(a * 3 + j * 0.9 + phase + s) + (j > 2 ? 0.05 : 0) * Math.sin(a * 2 - j * 0.7 + phase), wide2 = (last && robe ? w * 1.2 : w) * Math.cos(a) * crease * scale, deep2 = d * Math.sin(a) * crease * scale * deep; return add(c, [side[0] * wide2 + over[0] * deep2, side[1] * wide2 + over[1] * deep2 + up, side[2] * wide2 + over[2] * deep2]); });
    };
    const end = stops.length - 1;
    k.loft(cloth, [...stops.map((_, j) => loop(j)), ...(fine ? [loop(end, 0.88, 0.003), loop(end, 0.8, 0.04)] : [])], { along: true, last: 'hard', tone: [0.5, 0.88, ...stops.slice(2).map((_, j) => (fine && j === 3 ? 0.86 : 1)), 0.55, 0.2] });
    // The collar folds over the shoulders and runs down either side of the opening.
    const foot = robe ? 0.4 : 0.27, side = robe ? 0.042 : loose ? 0.074 * small : 0.052, lies = (t: number): number => front(t) + 0.0035;
    k.bar(trim, [[s * 0.012, 0.002, -0.022], [s * 0.052 * wide, -0.02 * small, -0.004], [s * 0.056 * wide, -0.06 * small, lies(0.06) * 0.86], ...(loose && !robe ? [add(face(s * 0.046 * small, 0.15 * small), [0, 0, 0.004]), add(face(s * 0.036 * small + 0.003, 0.22 * small), [0, 0, 0.006]), add(face(s * 0.014 * small + 0.018, 0.305 * small), [0, 0, 0.0065])] : [[s * 0.038, -0.15, lies(0.15) * 0.985], [s * 0.022 + 0.004, -0.27, lies(0.27)]] as Vec3[]), ...(robe ? [[s * 0.006 + 0.008, -drop(foot), lies(foot) + 0.002] as Vec3] : [])], side, 0.009, { up: [0, 0.25, 1], smooth: 1, bevel: 0.003, taper: (t) => (robe ? 1 : 1 - 0.72 * t) });
  }
  const waist = drop(0.42), [bw, bd] = cut(0.42), before = front(0.42);
  if (robe) {
    const m = k.b.segments(20, 12), band = (by: number, y: number): Vec3[] => Array.from({ length: m }, (_, i) => { const a = -i / m * 2 * Math.PI; return [Math.cos(a) * (bw + 0.008 + by), y - waist + 0.004 * Math.sin(a * 3), Math.sin(a) * (bd + 0.01 + by) + forward(0.42)]; });
    k.loft(trim, [band(-0.004, 0.02), band(0.003, 0.014), band(0.003, -0.014), band(-0.004, -0.02)], { tone: [0.6, 1, 1, 0.6] });
    for (const [x, l] of [[0.008, 0.29], [0.052, 0.36]] as const) k.bar(trim, [[0.03, -waist, before + 0.016], [x, -waist - 0.05, before + 0.026], [x + 0.006, -waist - l, front(0.75) + 0.02]], 0.034, 0.005, { up: [0, 0, 1], smooth: 1 });
    k.turned(trim, [0.03, -waist - 0.014, before + 0.017], [[0.006, 0], [0.02, 0.008], [0.016, 0.024], [0.004, 0.028]], { segments: 8 });
  } else {
    for (let i = 0; i < buttons.length; i++) { const down = (loose ? 0.33 * small : 0.31) + i * (buttons.length > 3 ? 0.36 / buttons.length : 0.12), t = share(down); k.at(loose ? add(face(0.022, down), [0, 0, 0.0065]) : [0.022, -down, front(t) + 0.006 + (sewn ? deepest * fold(Math.acos(0.022 / cut(t)[0]), t) : 0)], () => k.turned(k.paint({ finish: 'plastic', color: buttons[i]! }), [0, 0, 0], [[0.0085, 0], [0.0085, 0.002], [0.006, 0.003]], { segments: loose ? 16 : 8 }), { pitch: 90 }); }
    if (loose) k.bar(cloth, Array.from({ length: 12 }, (_, i): Vec3 => { const [x, y, z] = face(0.022, 0.29 * small + (length - 0.29 * small - 0.005) * i / 11); return [x, y, z + 0.002]; }), 0.046, 0.005, { up: [0, 0, 1], bevel: 0.0018 });
    for (const s of [-1, 1]) k.at(loose ? add(face(s * 0.085 * wide, waist + 0.1), [0, 0, 0.003]) : [s * 0.092 * wide, -waist - 0.1, before + 0.002], () => k.brick(cloth, [-0.05 * small, -0.021, -0.003], [0.05 * small, 0.02, 0.0028], { skip: 'N', bevel: 0.0015, dim: ([, y]) => (y > 0 ? 0.72 : 1) }), { roll: s * 6, turn: s * 26 });
  }
  return { ring, face };
}
/** A brimmed hat hung by its crown, its top toward +Z. */
export function hat(k: Shop, brush: Brush, band: Brush, r = 0.145): void {
  const n = k.b.segments(24, 14), c = r * 0.6;
  k.turned(brush, [0, 0, 0], [[c * 0.35, 0.086], [c * 0.86, 0.072], [c * 0.95, 0.006], [r * 0.98, 0.0], [r, 0.004], [r * 0.98, 0.007], [c * 1.02, 0.01], [c * 0.98, 0.03], [c * 0.9, 0.082], [c * 0.72, 0.1], [c * 0.3, 0.093]], { segments: n, along: false, first: 'soft', last: 'soft' });
  k.turned(band, [0, 0, 0], [[c * 1.035, 0.012], [c * 1.015, 0.034]], { segments: n, along: false, last: null });
}
/** A canvas bag hanging from a hook at the origin by both its handles, which are of `webbing`. */
export function tote(k: Shop, brush: Brush, webbing: Brush, random: () => number, w = 0.34, h = 0.36): void {
  const wave = ripple(random, 0.2), top = 0.235, hold = 0.24, lean = (random() - 0.5) * 0.03, n = k.b.segments(24, 14), pull = (x: number): number => Math.exp(-(Math.pow((Math.abs(x) / w - hold) / 0.085, 2)));
  // The handles draw the rim up and gather the cloth under them; lower down it hangs full and closes in a seam.
  const cloth = (a: number, t: number, out = 0): Vec3 => {
    const c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.pow(Math.abs(c), 0.8) * (w / 2 * (0.95 + 0.05 * ease(0, 0.4, t)) - 0.016 * Math.pow(ease(0.9, 1, t), 2)), up = pull(x), deep = 0.011 + 0.02 * ease(0, 0.6, t) - 0.028 * Math.pow(ease(0.62, 1, t), 1.5);
    const y = -top + 0.013 * up * (1 - t) - 0.01 * (1 - up) * (1 - t) - h * t - 0.007 * Math.pow(t, 4) * Math.cos(x / w * Math.PI) + lean * x * t, folds = (0.011 * up * Math.pow(1 - t, 1.3) + 0.007 * wave(x, y * 0.22) * (0.35 + 0.65 * t) * (1 - ease(0.8, 1, t))) * Math.min(1, Math.abs(s) * 2.2);
    return [x, y, Math.sign(s) * (Math.pow(Math.abs(s), 0.8) * deep * (s < 0 ? 0.6 : 1) + out * Math.min(1, Math.abs(s) * 3)) + folds];
  };
  const ring = (t: number, out = 0): Vec3[] => Array.from({ length: n }, (_, i) => cloth(-(i + 0.5) / n * 2 * Math.PI, t, out)), seam = ([x]: Vec3): number => 0.8 + 0.2 * ease(w * 0.49, w * 0.455, Math.abs(x));
  k.loft(brush, [ring(0.1, -0.003), ring(0.004, -0.002), ring(0, 0.0015), ring(0.085, 0.0018), ring(0.09, 0), ...[0.22, 0.4, 0.58, 0.76, 0.89, 0.97, 1].map((t) => ring(t))], { along: true, dim: seam, last: 'hard', tone: [0.3, 0.6, 1, 0.92, 0.72, 1, 1, 1, 0.98, 0.95, 0.88, 0.7] });
  for (const side of [1, -1] as const) {
    // A strap lies flat on the cloth where it is sewn on, and turns on its way up to lie across the hook.
    const a = Math.acos(Math.pow(hold * 2, 1.25)), sewn = (s: number, t: number): Vec3 => { const [x, y, z] = cloth(side * (s > 0 ? a : Math.PI - a), t, 0.004); return [x, y, z]; }, at = side * 0.0125, half = (s: number): (readonly [Vec3, number])[] => { const [x, y, z] = sewn(s, 0); return [[sewn(s, 0.15), 0], [sewn(s, 0.08), 0], [[x, y + 0.004, z], 0], [[x * 0.8, y * 0.76, z * 0.8 + at * 0.2], 0.2], [[x * 0.5, y * 0.42, z * 0.4 + at * 0.6], 0.55], [[x * 0.22, y * 0.13, at], 0.88], [[s * 0.0085, -0.004, at], 1]]; };
    const path = [...half(-1), [[0, 0.0065, at], 1] as const, ...half(1).reverse()], rings = path.map(([p, turned], i): Vec3[] => {
      const before = path[Math.max(0, i - 1)]![0], after = path[Math.min(path.length - 1, i + 1)]![0], along = unit(subtract(after, before)), q = turned * Math.PI / 2, wish: Vec3 = [Math.cos(q), 0, Math.sin(q) * (i < path.length / 2 ? 1 : -1)], flat = i < path.length / 2 ? 1 : -1, across = unit(subtract(wish, scale(along, dot(wish, along)))), thick = scale(cross(across, along), flat);
      return ([[0.012, 0], [0.0108, 0.0016], [-0.0108, 0.0016], [-0.012, 0], [-0.0108, -0.0016], [0.0108, -0.0016]] as const).map(([u, v]) => add(p, add(scale(across, u * flat), scale(thick, v))));
    });
    k.loft(webbing, rings, { along: true, first: 'hard', last: 'hard' });
  }
}
/** A scarf thrown over a hook at the origin, both ends hanging. `over` is how far a coat under it holds it off. */
export function scarf(k: Shop, brush: Brush, random: () => number, length = 0.62, over = 0): void {
  const wave = ripple(random, 0.2);
  for (const [s, l] of [[1, length], [-1, length * 0.86]] as const) {
    const side = (back: number) => (u: number, v: number): Vec3 => { const y = -l * (1 - v), t = Math.min(1, -y / 0.16), wide = 0.05 + 0.07 * t, x = (u - 0.5) * wide; return [x + s * 0.034 * t, y + 0.02 * (1 - t), 0.03 - back + 0.016 * Math.cos(u * 11 + s) * (1 - 0.4 * t) + s * 0.012 * t + wave(x, y) * 0.006 + over * Math.sin(Math.min(1, -y / 0.17) * Math.PI / 2)]; }, dim = ([, y]: Vec3): number => (Math.abs(y + l - 0.05) < 0.02 ? 0.7 : 1);
    k.sheet(brush, 6, 7, side(0), { dim }); k.sheet(brush, 6, 4, (u, v) => side(0.005)(1 - u, v), { dim });
    for (let i = 0; i < 7; i++) { const x = s * 0.034 + (i / 6 - 0.5) * 0.112; k.rod(brush, [[x, -l + 0.004, 0.03 + s * 0.012 + over], [x + (random() - 0.5) * 0.012, -l - 0.05, 0.03 + s * 0.012 + over]], 0.0028, { segments: 4, ends: null }); }
  }
}
/** A furled umbrella standing on its tip at the origin and leaning by `lean` degrees toward `turn`. */
export function umbrella(k: Shop, at: Vec3, turn: number, lean: number, cloth: Brush, handle: Brush, tip: Brush, h = 0.92): void {
  const n = 16, star = (r: number, y: number, deep: number): Vec3[] => level(Array.from({ length: n }, (_, i): Vec2 => { const a = i / n * 2 * Math.PI, q = r * (i % 2 ? 1 - deep : 1); return [q * Math.cos(a + y * 1.6), -q * Math.sin(a + y * 1.6)]; }), y);
  k.at(at, () => {
    k.loft(cloth, [star(0.007, 0.07, 0), star(0.017, 0.16, 0.3), star(0.027, 0.36, 0.36), star(0.03, 0.56, 0.36), star(0.016, 0.62, 0.2), star(0.021, 0.645, 0.25)], { along: true, last: 'soft' });
    k.rod(cloth, level(oval(0.026, 0.026, 10), 0.6), 0.004, { segments: 4, closed: true }); k.rod(tip, [[0, 0, 0], [0, 0.09, 0]], 0.004, { segments: 6 }); k.rod(tip, [[0, 0.63, 0], [0, h - 0.12, 0]], 0.0055, { segments: 6 });
    k.rod(handle, [[0, h - 0.13, 0], [0, h - 0.045, 0], [0.012, h - 0.012, 0], [0.04, h, 0], [0.068, h - 0.014, 0], [0.076, h - 0.05, 0]], 0.0095, { segments: 7, smooth: 1, ends: 'soft' });
  }, { turn, pitch: lean });
}
/** Clothes on hangers along a rail that runs from `x0` to `x1` at height `y`. */
export function wardrobeRail(k: Shop, p: Piece, x0: number, x1: number, y: number, z: number, deep: number): void {
  const { random, palette } = p, metal = k.paint(palette.metal), colors = ['#e6dfd1', '#3b4450', '#8d7a63', '#c7b49a', '#5a6257', palette.accent, '#2b2a2c', palette.fabric2.color ?? '#a89a84'];
  k.rod(metal, [[x0, y, z], [x1, y, z]], 0.012, { segments: 9, ends: null });
  let x = x0 + 0.05 + random() * 0.03;
  while (x < x1 - 0.045) {
    const color = pick(colors, random), t = 0.012 + random() * 0.01, long = 0.62 + random() * 0.38, hw = deep / 2 * (0.86 + random() * 0.1), cloth = k.paint({ finish: random() < 0.6 ? 'cotton' : 'wool', color }), fine = k.b.quality >= 0.75, n = fine ? 16 : 10, turn = (random() - 0.5) * 12, sway = random() * 6;
    k.rod(metal, [[x, y - 0.075, z], [x, y - 0.03, z], [x, y - 0.012, z + 0.012], [x, y + 0.012, z + 0.006], [x, y + 0.013, z - 0.008]], 0.0016, { segments: 4, ends: null });
    k.at([x, y - 0.066, z], () => {
      // From the shoulders of the hanger down the cloth hangs in folds, and its hem runs a little uneven.
      const cut = [[0.03, 0], [0.09, 0.022], [hw * 0.98, 0.075], [hw, 0.2], ...(fine ? [[hw * 0.94, long * 0.4]] : []), [hw * 0.92, long * 0.6], ...(fine ? [[hw * 0.95, long * 0.82]] : []), [hw * 0.98, long]] as [number, number][], deepest = cut.length - 1;
      k.loft(cloth, cut.map(([w, d], j) => Array.from({ length: n }, (_, i): Vec3 => { const a = -i / n * 2 * Math.PI, fall = Math.max(0, j - 2) / (deepest - 2); return [Math.sin(a) * (t + (0.003 + 0.011 * fall) * Math.sin(i * 2.4 + sway + fall)), -d - (j === deepest ? 0.008 * Math.sin(i * 1.3 + sway) : 0), Math.cos(a) * w]; })), { along: true, last: 'hard', dim: ([, , q]) => 0.86 + 0.14 * ease(0.2, 0.9, q / hw), tone: [0.8, 0.9, 1, ...cut.slice(3, -1).map(() => 0.96), 0.82] });
      if (fine && long < 0.84) k.loft(cloth, ([[hw * 0.86, 0.072, 0.012, 0.022], [hw * 0.97, 0.15, 0.021, 0.042], [hw * 0.96, 0.34, 0.019, 0.04], [hw * 0.98, 0.45, 0.022, 0.043], [hw * 0.95, 0.6, 0.021, 0.04]] as const).map(([c, d, rx, rz], j) => Array.from({ length: 8 }, (_, i): Vec3 => { const a = -i / 8 * 2 * Math.PI; return [Math.sin(a) * rx * (1 + 0.16 * Math.sin(i * 2.1 + j * 1.4 + sway)) + t * 0.7, -d - 0.02 * Math.sin(a) * (j === 4 ? 1 : 0), c + Math.cos(a) * rz]; })), { along: true, last: 'hard', tone: [0.7, 1, 0.92, 1, 0.8] });
    }, { turn });
    x += 0.05 + random() * 0.035;
  }
  k.block([x0, y - 0.85, z - deep / 2], [x1, y - 0.1, z + deep / 2 - 0.03]);
}
