import type { Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { teak } from './garden';
import { LOOSE, TAU, add, around, bar, between, disc, leg, limb, mirror, ring, spread } from './shapes';

/** A steel chain: links turned a quarter each time. */
function chain(p: Piece, from: Vec3, to: Vec3): void {
  const steel = p.paint({ finish: 'chrome' });
  p.b.along(from, to, (l) => { const n = Math.round(l / 0.036); for (let i = 0; i < n; i++) p.b.place([0, (i + 0.5) * l / n, 0], i % 2 ? 90 : 0, () => { for (const s of [1, -1]) p.b.box(steel, [s * 0.0065 - 0.002, -l / n * 0.62, -0.002], [s * 0.0065 + 0.002, l / n * 0.62, 0.002], { ...LOOSE, skip: ['T', 'B'] }); }); });
}

export function swingSet(p: Piece): void {
  const { b, w, h } = p, wood = p.paint(teak(p)), steel = p.paint({ finish: 'brushedSteel' }), a = w / 2, beam = h - 0.055;
  b.box(wood, [-a, beam - 0.055, -0.045], [a, beam + 0.055, 0.045], { bevel: 0.007 });
  mirror((s) => {
    for (const z of [1, -1]) { leg(b, wood, [s * (a - 0.06), 0, z * 0.8], [s * (a - 0.13), beam - 0.03, z * 0.03], 0.085, 0.085, { soft: 0.008 }); b.box(steel, [s * (a - 0.06) - 0.05, 0, z * 0.8 - 0.05], [s * (a - 0.06) + 0.05, 0.09, z * 0.8 + 0.05], { bevel: 0.003, ...LOOSE }); }
    bar(b, wood, [s * (a - 0.087), 0.78, -0.53], [s * (a - 0.087), 0.78, 0.53], 0.075, 0.045, { bevel: 0.006 });
    b.box(steel, [s * (a - 0.13) - 0.052, beam - 0.17, -0.09], [s * (a - 0.13) + 0.052, beam - 0.05, 0.09], { bevel: 0.004, ...LOOSE });
    for (const z of [0.5, -0.5]) b.cylinder(steel, [s * (a - 0.03), 0.78, z], [s * (a - 0.14), 0.78, z], 0.011, { segments: 6 });
  });
  for (const [i, x] of [-w / 4, w / 4].entries()) {
    // One hangs still, the other was just left.
    b.place([x, beam - 0.06, 0], 0, () => {
      const long = beam - 0.06 - 0.44, seat = p.paint({ finish: 'rubber', color: '#2b3a4a' });
      mirror((s) => { b.tube(steel, ring([s * 0.23, -0.02, 0], 0.017, [0, 1, 0], [0, 0, 1], 10), 0.004, { segments: 5, closed: true }); chain(p, [s * 0.23, -0.035, 0], [s * 0.23, -long + 0.03, 0]); b.tube(p.paint({ finish: 'plastic', color: '#3f8f6b' }), [[s * 0.23, -long * 0.62, 0], [s * 0.23, -long * 0.94, 0]], 0.0135, { segments: 8 }); });
      b.grid(seat, 10, 3, (u, v) => { const q = 2 * u - 1; return [q * 0.232, -long + 0.05 * q * q, 0.08 - 0.16 * v]; }); b.grid(seat, 10, 3, (u, v) => { const q = 1 - 2 * u; return [q * 0.232, -long - 0.012 + 0.05 * q * q, 0.08 - 0.16 * v]; });
      for (const z of [1, -1]) b.grid(seat, 10, 1, (u, v) => { const q = (2 * u - 1) * z; return [q * 0.232, -long - 0.012 + 0.012 * v + 0.05 * q * q, z * 0.08]; });
    }, { pitch: i ? -9 : 2 });
  }
}

export function monkeyBars(p: Piece): void {
  const { b, w, h, d } = p, wood = p.paint(teak(p)), yellow = p.paint({ finish: 'gloss', color: '#e8b92c' }), steel = p.paint({ finish: 'brushedSteel' }), x = w / 2 - 0.1, z = d / 2 - 0.06, top = h - 0.06, half = 0.4;
  mirror((s) => {
    for (const q of [1, -1]) { leg(b, wood, [s * x, 0, q * z], [s * x, top + 0.02, q * half], 0.11, 0.11, { soft: 0.01, caps: true }); b.box(steel, [s * x - 0.062, 0, q * z - 0.062], [s * x + 0.062, 0.07, q * z + 0.062], { bevel: 0.003, ...LOOSE }); }
    b.box(wood, [-w / 2, top - 0.06, s * half - 0.03], [w / 2, top + 0.06, s * half + 0.03], { bevel: 0.007 });
    // Ladder rungs at each end.
    for (const y of [0.38, 0.76, 1.14, 1.52]) { const q = z + (half - z) * y / top; b.cylinder(yellow, [s * x, y, -q], [s * x, y, q], 0.018, { segments: 9, caps: false }); }
  });
  for (const q of spread(-x + 0.36, x - 0.36, 8)) b.cylinder(yellow, [q, top - 0.02, -half], [q, top - 0.02, half], 0.0175, { segments: 10, caps: false });
}

export function sandbox(p: Piece): void {
  const { b, w, d } = p, wood = p.paint(teak(p)), sand = p.paint({ finish: 'sand' }), a = w / 2, c = d / 2, y = 0.25, t = 0.045, wet = p.paint({ finish: 'sand', color: '#b39a72' });
  for (const [i, h0] of [0, 0.122].entries()) { mirror((s) => { b.box(wood, [-a + 0.03, h0 + 0.003, s > 0 ? c - t - 0.03 : -c + 0.03], [a - 0.03, h0 + 0.12, s > 0 ? c - 0.03 : -c + t + 0.03], { bevel: 0.005, occlude: i === 0 }); b.box(wood, [s > 0 ? a - t - 0.03 : -a + 0.03, h0 + 0.003, -c + t + 0.03], [s > 0 ? a - 0.03 : -a + t + 0.03, h0 + 0.12, c - t - 0.03], { bevel: 0.005, occlude: i === 0 }); }); }
  // Seats along the rim, mitred at the corners.
  for (let i = 0; i < 4; i++) { const long = i % 2 ? c : a, off = i % 2 ? a : c; b.place([0, y - 0.008, 0], i * 90, () => b.prism(wood, [[-long, off], [long, off], [long - 0.17, off - 0.17], [-long + 0.17, off - 0.17]], 0, 0.028)); }
  const hill = (x: number, z: number): number => 0.155 + 0.02 * Math.sin(x * 5 + 1) * Math.cos(z * 6) + 0.06 * Math.exp(-(Math.pow(x + 0.25, 2) + Math.pow(z + 0.2, 2)) / 0.045) + 0.008 * Math.sin(x * 23) * Math.sin(z * 19), ia = a - t - 0.03, ic = c - t - 0.03;
  b.grid(sand, 14, 14, (u, v) => { const x = (2 * u - 1) * ia, z = (1 - 2 * v) * ic; return [x, hill(x, z), z]; });
  // A castle of four bucket towers, a bucket, a spade, a ball and moulds.
  for (const [x, z] of [[-0.36, -0.3], [-0.14, -0.32], [-0.34, -0.1], [-0.13, -0.12]] as const) { const f = hill(x, z) - 0.015; b.lathe(wet, [x, f, z], [[0.062, 0], [0.05, 0.09], [0.046, 0.094], [0.044, 0.084], [0, 0.084]], 14, 40); for (let i = 0; i < 5; i++) { const o = add(around(i / 5 * TAU, 0.045, f + 0.088), [x, 0, z]); b.box(wet, add(o, [-0.009, 0, -0.009]), add(o, [0.009, 0.018, 0.009]), LOOSE); } }
  const pail = p.paint({ finish: 'plastic', color: '#d8442f' }, 'thin'), blue = p.paint({ finish: 'plastic', color: '#2f6fb3' }), at: Vec3 = [0.28, hill(0.28, 0.16) - 0.012, 0.16];
  b.lathe(pail, at, [[0, 0.002], [0.055, 0.002], [0.074, 0.135], [0.08, 0.138], [0.08, 0.145]], 18, 40); b.tube(p.paint({ finish: 'plastic', color: '#f0c33c' }), Array.from({ length: 9 }, (_, i): Vec3 => { const q = i / 8 * Math.PI; return add(at, [Math.cos(q) * 0.078, 0.135 - Math.sin(q) * 0.03, Math.sin(q) * 0.078]); }), 0.0035, { segments: 6 }); b.lathe(sand, add(at, [0, 0.1, 0]), [[0.067, 0], [0.03, 0.02], [0, 0.024]], 14, 60);
  b.place([0.02, hill(0.02, 0.3) + 0.012, 0.3], 58, () => { b.cylinder(blue, [0, 0, 0], [0, 0.17, 0], 0.009, { segments: 8 }); b.tube(blue, ([[-0.013, 0.166], [-0.031, 0.18], [-0.031, 0.2], [-0.018, 0.212], [0.018, 0.212], [0.031, 0.2], [0.031, 0.18], [0.013, 0.166]] as const).map(([x, y]): Vec3 => [x, y, 0]), 0.0065, { segments: 6, closed: true }); b.grid(p.paint({ finish: 'plastic', color: '#2f6fb3' }, 'thin'), 5, 4, (u, v) => { const s = u * 2 - 1; return [s * 0.042 * (v < 0.2 ? 0.7 + v * 1.5 : 1), -v * 0.12, 0.012 * (1 - s * s) - 0.004]; }); }, { pitch: 84 });
  b.ellipsoid(p.paint({ finish: 'gloss', color: '#e8b530' }), [0.4, hill(0.4, -0.3) + 0.075, -0.3], [0.088, 0.088, 0.088], { segments: 18 });
  for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; disc(b, p.paint({ finish: 'plastic', color: '#46a06a' }), [0.46 + Math.cos(q) * 0.022, hill(0.46, 0.4) + 0.006, 0.4 + Math.sin(q) * 0.022], 0.017, 0.012, 8); }
}

/** A cloth sling between two posts. */
export function hammock(p: Piece): void {
  const { b, w, h, d } = p, post = p.paint({ finish: 'whiteOak', color: '#9a7650' }), cloth = p.paint(p.item.color ? { finish: 'canvas', color: p.item.color } : { ...p.palette.fabric2, finish: 'canvas' }, 'thin'), stripe = p.paint({ finish: 'canvas', color: p.item.color ? '#f4efe4' : p.palette.accent }, 'thin'), cord = p.paint({ finish: 'cotton', color: '#d8cbb0' }), steel = p.paint({ finish: 'brushedSteel' }), x = w / 2 - 0.1, half = 1.12, hook = h - 0.16, ends = 0.98, sag = 0.44;
  mirror((s) => { b.box(post, [s * x - 0.05, 0, -0.05], [s * x + 0.05, h, 0.05], { bevel: 0.008, upright: true }); b.lathe(p.paint({ finish: 'blackMetal' }), [s * x, 0, 0], [[0.1, 0], [0.1, 0.008], [0.076, 0.012]], 14, 40); b.tube(steel, ring([s * (x - 0.075), hook, 0], 0.022, [1, 0, 0], [0, 1, 0], 10), 0.0055, { segments: 6, closed: true }); b.cylinder(steel, [s * (x - 0.05), hook, 0], [s * (x - 0.03), hook, 0], 0.012, { segments: 8 }); });
  // Cloth: slack along its length, and rising toward both hems.
  const on = (u: number, v: number): Vec3 => { const q = 2 * u - 1, r = 1 - 2 * v, belly = 1 - q * q, wide = d / 2 * (0.62 + 0.38 * Math.sqrt(belly)); return [q * half, ends - (ends - sag) * Math.pow(belly, 0.9) + 0.2 * r * r * (0.35 + belly) + 0.006 * Math.sin(q * 21) * (1 - belly), r * wide]; }, bands = 9;
  for (let i = 0; i < bands; i++) b.grid(i % 2 ? stripe : cloth, 18, 2, (u, v) => on(u, (i + v) / bands));
  mirror((s) => {
    const u = s > 0 ? 1 : 0, ringAt: Vec3 = [s * (x - 0.097), hook, 0], hem = Array.from({ length: 9 }, (_, i) => on(u, i / 8));
    b.tube(post, [add(on(u, 0), [0, 0, 0.04]), ...hem, add(on(u, 1), [0, 0, -0.04])], 0.014, { segments: 7 });
    for (let i = 0; i < 9; i++) b.tube(cord, [hem[i]!, add(ringAt, [-s * 0.12, -0.05, (4 - i) * 0.008]), ringAt], 0.0035, { segments: 5, caps: false });
  });
  for (const v of [0, 1]) for (let i = 0; i < 30; i++) { const o = on(0.1 + 0.8 * (i + 0.5) / 30, v); b.cylinder(cord, o, add(o, [0, -between(p, 0.055, 0.08), (v ? -1 : 1) * 0.012]), 0.0035, { segments: 5, caps: false }); }
  const o = on(0.16, 0.5), brush = p.paint({ ...p.palette.fabric, finish: 'canvas' });
  b.place([o[0], o[1] + 0.02, 0], 0, () => limb(b, brush, [{ at: [0, 0.05, -0.25], wide: 0.1, deep: 0.036 }, { at: [0, 0.045, 0], wide: 0.13, deep: 0.055 }, { at: [0, 0.05, 0.25], wide: 0.1, deep: 0.036 }], { segments: 14, dome: 0.6 }), { roll: -28 });
}
