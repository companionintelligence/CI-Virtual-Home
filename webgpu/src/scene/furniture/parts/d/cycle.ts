import { type Brush, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, TAU, add, bar, blend, disc, limb, mirror, pick, rod } from './shapes';

const REAR: Vec3 = [0, 0.345, -0.525], FRONT: Vec3 = [0, 0.345, 0.535], CRANK: Vec3 = [0, 0.285, -0.085], R = 0.345, /** Where on the rear guard the reflector sits, in radians from straight ahead. */ TAIL = 2.62;

/** A spoked wheel standing across X, its hub at `at`. */
export function wheel(p: Piece, at: Vec3, r: number, { spokes = 18, tyre = 0.0175, rim = p.paint({ finish: 'aluminium' }), wide = 0.05, sides = '#c9a878' }: { spokes?: number; tyre?: number; rim?: Brush; /** Half the hub's length. */ wide?: number; /** Color of the tyre's side walls. */ sides?: string } = {}): void {
  const { b } = p, rubber = p.paint({ finish: 'rubber', color: '#232323' }), wall = p.paint({ finish: 'rubber', color: sides }), steel = p.paint({ finish: 'chrome' }), n = b.segments(48, 36), inner = r - tyre * 2 - 0.006;
  b.place(at, 0, () => {
    b.lathe(rubber, [0, 0, 0], [[r - tyre * 1.05, -tyre * 0.86], [r - tyre * 0.35, -tyre * 0.72], [r, 0], [r - tyre * 0.35, tyre * 0.72], [r - tyre * 1.05, tyre * 0.86]], n, 75);
    for (const s of [1, -1]) b.lathe(wall, [0, 0, 0], s > 0 ? [[r - tyre * 1.05, tyre * 0.86], [r - tyre * 1.9, tyre * 0.62]] : [[r - tyre * 1.9, -tyre * 0.62], [r - tyre * 1.05, -tyre * 0.86]], n);
    b.lathe(rim, [0, 0, 0], [[r - tyre * 1.9, tyre * 0.62], [inner - 0.003, tyre * 0.3], [inner - 0.003, -tyre * 0.3], [r - tyre * 1.9, -tyre * 0.62]], n, 30);
    rod(b, steel, [0, -wide, 0], [0, wide, 0], 0.0065, 7); rod(b, steel, [0, -wide * 0.62, 0], [0, wide * 0.62, 0], 0.015, 9, false);
    for (const y of [-wide * 0.6, wide * 0.6]) rod(b, steel, [0, y - 0.0015, 0], [0, y + 0.0015, 0], 0.026, 12);
    // Spokes leave the flanges at a tangent, left and right in turn.
    for (let i = 0; i < spokes; i++) {
      const a = i / spokes * TAU, side = i % 2 ? 1 : -1, slant = (i % 4 < 2 ? 1 : -1) * 1.25, from: Vec3 = [Math.cos(a + slant) * 0.022, side * wide * 0.6, Math.sin(a + slant) * 0.022];
      rod(b, steel, from, [Math.cos(a) * inner, 0, Math.sin(a) * inner], 0.0011, 5, false);
    }
  }, { roll: 90 });
}

/** A curved plate over a wheel, from one angle to another (radians from straight ahead, over the top). */
function mudguard(p: Piece, brush: Brush, hub: Vec3, r: number, from: number, to: number): void {
  const half = 0.024;
  for (const [side, lift] of [[1, 0], [-1, -0.0025]] as const) p.b.grid(brush, 2, 18, (u, v) => { const s = (2 * u - 1) * side, a = from + (to - from) * v, q = r + lift - 0.009 * s * s; return [hub[0] + s * half, hub[1] + Math.sin(a) * q, hub[2] + Math.cos(a) * q]; });
}

export function bicycle(p: Piece): void {
  const { b, palette } = p, tint = p.item.color ?? pick(p, [palette.accent, '#2f4a3d', '#2c3e57', '#7a2b2a', '#26282a', '#d8d0bd', '#3f6f74']), paint = p.paint({ finish: 'gloss', color: tint }), steel = p.paint({ finish: 'chrome' }), black = p.paint({ finish: 'plastic', color: '#1f1f20' }), hide = p.paint({ finish: 'leather', color: '#7c4a2a' }), tube = (points: Vec3[], r: number, brush = paint, segments = 9, smooth = 0): void => b.tube(brush, points, r, { segments, ...(smooth ? { smooth } : {}), caps: false });
  const head0: Vec3 = [0, 0.655, 0.408], head1: Vec3 = [0, 0.835, 0.352], seat: Vec3 = [0, 0.785, -0.252], seatTop: Vec3 = [0, 0.905, -0.293];
  // Resting on its stand, it leans a little to its left.
  b.place([0, 0, 0], 0, () => {
    wheel(p, REAR, R, { wide: 0.062 }); wheel(p, FRONT, R);
    // Frame: a diamond with lugs, and the fork's gentle forward rake.
    rod(b, paint, head0, head1, 0.0185, 12); tube([add(head1, [0, -0.022, 0.006]), add(seat, [0, -0.02, 0.006])], 0.014); tube([add(head0, [0, 0.022, -0.006]), CRANK], 0.0155); tube([CRANK, seat], 0.0145);
    rod(b, paint, [-0.034, CRANK[1], CRANK[2]], [0.034, CRANK[1], CRANK[2]], 0.0205, 12);
    mirror((s) => {
      tube([add(CRANK, [s * 0.016, 0, -0.012]), [s * 0.05, 0.312, -0.3], add(REAR, [s * 0.058, 0, 0])], 0.0085, paint, 7, 2); tube([add(seat, [s * 0.014, -0.03, 0]), add(REAR, [s * 0.058, 0.004, 0])], 0.0065, paint, 7);
      tube([add(head0, [s * 0.038, -0.03, 0.01]), [s * 0.044, 0.5, 0.462], [s * 0.047, 0.41, 0.497], add(FRONT, [s * 0.048, 0, 0])], 0.0095, paint, 8, 2);
      bar(b, steel, add(REAR, [s * 0.058, 0.02, 0]), add(REAR, [s * 0.058, -0.02, -0.004]), 0.005, 0.03); rod(b, steel, add(FRONT, [s * 0.05, 0, 0]), add(FRONT, [s * 0.062, 0, 0]), 0.009, 7);
    });
    b.box(paint, [-0.045, 0.622, 0.4], [0.045, 0.642, 0.43], { bevel: 0.006, ...LOOSE });
    mudguard(p, paint, REAR, R + 0.022, 0.42, 2.95); mudguard(p, paint, FRONT, R + 0.022, 0.62, 2.62);
    for (const [hub, a] of [[REAR, 2.5], [FRONT, 2.35]] as const) mirror((s) => tube([add(hub, [s * 0.052, 0, 0]), add(hub, [s * 0.024, Math.sin(a) * (R + 0.02), Math.cos(a) * (R + 0.02)])], 0.002, steel, 5));
    // Seat post, sprung saddle.
    rod(b, steel, seat, seatTop, 0.0125, 9, false); limb(b, hide, [{ at: [0, 0.947, -0.415], wide: 0.062, deep: 0.016 }, { at: [0, 0.95, -0.37], wide: 0.082, deep: 0.026 }, { at: [0, 0.943, -0.3], wide: 0.055, deep: 0.024 }, { at: [0, 0.944, -0.23], wide: 0.024, deep: 0.02 }, { at: [0, 0.94, -0.165], wide: 0.018, deep: 0.015 }], { segments: 14 });
    mirror((s) => { b.tube(steel, Array.from({ length: 11 }, (_, i): Vec3 => { const a = i / 10 * TAU * 2; return [s * 0.045 + Math.cos(a) * 0.011, 0.895 + i / 10 * 0.034, -0.375 + Math.sin(a) * 0.011]; }), 0.0025, { segments: 5, caps: false }); tube([[s * 0.045, 0.893, -0.375], [s * 0.02, 0.902, -0.3], [s * 0.008, 0.922, -0.18]], 0.003, steel, 5); });
    // Swept-back bars with leather grips, a stem, bell and lamp.
    rod(b, steel, head1, [0, 0.92, 0.325], 0.0125, 9); rod(b, steel, [0, 0.918, 0.322], [0, 0.945, 0.385], 0.0115, 9);
    tube([[-0.268, 0.972, 0.17], [-0.255, 0.972, 0.27], [-0.18, 0.962, 0.355], [0, 0.948, 0.388], [0.18, 0.962, 0.355], [0.255, 0.972, 0.27], [0.268, 0.972, 0.17]], 0.0105, steel, 8, 2);
    mirror((s) => { limb(b, hide, [{ at: [s * 0.2685, 0.972, 0.16], wide: 0.0165, deep: 0.0165 }, { at: [s * 0.2645, 0.972, 0.205], wide: 0.0145, deep: 0.0145 }, { at: [s * 0.2585, 0.972, 0.266], wide: 0.0155, deep: 0.0155 }], { segments: 10, spans: 1, rings: 1, dome: 0.4 }); b.tube(black, [[s * 0.247, 0.965, 0.3], [s * 0.252, 0.944, 0.285], [s * 0.263, 0.938, 0.2]], 0.0045, { segments: 6 }); });
    b.ellipsoid(steel, [-0.15, 0.982, 0.355], [0.021, 0.015, 0.021], { segments: 10 }); b.tube(black, [[0.24, 0.955, 0.31], [0.12, 0.9, 0.44], [0.02, 0.78, 0.44], [0.012, 0.68, 0.43]], 0.0025, { segments: 5, smooth: 3, caps: false });
    bar(b, steel, [0, 0.861, 0.336], [0, 0.86, 0.41], 0.02, 0.005); b.place([0, 0.86, 0.405], 0, () => { b.lathe(steel, [0, 0, 0], [[0, 0], [0.018, 0.004], [0.032, 0.026], [0.034, 0.048], [0.031, 0.052]], 14, 45); disc(b, p.paint({ finish: 'gloss', color: '#e9e4d2' }), [0, 0.05, 0], 0.031, 0.006, 14); }, { pitch: 90 });
    // A reflector riveted to the tail of the rear guard.
    b.place([0, REAR[1] + Math.sin(TAIL) * (R + 0.021), REAR[2] + Math.cos(TAIL) * (R + 0.021)], 0, () => { b.box(black, [-0.024, 0, -0.019], [0.024, 0.007, 0.019], { bevel: 0.003, ...LOOSE }); b.box(p.paint({ finish: 'gloss', color: '#a3231d' }), [-0.021, 0.006, -0.016], [0.021, 0.014, 0.016], { bevel: 0.004, ...LOOSE }); }, { pitch: 90 - TAIL * 180 / Math.PI });
    // Rear rack.
    mirror((s) => { tube([[s * 0.055, 0.735, -0.33], [s * 0.055, 0.738, -0.76], [s * 0.02, 0.738, -0.79]], 0.005, steel, 6, 2); tube([[s * 0.055, 0.737, -0.6], add(REAR, [s * 0.062, 0.01, 0])], 0.004, steel, 6); }); for (const z of [-0.4, -0.52, -0.64, -0.76]) tube([[-0.055, 0.738, z], [0.055, 0.738, z]], 0.0035, steel, 6);
    // Drive: chainring, cranks, pedals, sprocket, chain and its guard.
    const ringX = 0.044;
    b.place([ringX, CRANK[1], CRANK[2]], 0, () => { b.lathe(steel, [0, -0.0015, 0], [[0.066, 0.003], [0.066, 0], [0.087, 0], [0.087, 0.003], [0.066, 0.003]], 24, 30); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; bar(b, steel, [Math.cos(a) * 0.012, 0, Math.sin(a) * 0.012], [Math.cos(a) * 0.067, 0, Math.sin(a) * 0.067], 0.012, 0.004, { bevel: 0 }); } }, { roll: 90 });
    b.place([ringX, REAR[1], REAR[2]], 0, () => b.lathe(steel, [0, -0.0015, 0], [[0, 0], [0.037, 0], [0.037, 0.003], [0, 0.003]], 16, 30), { roll: 90 });
    const chain: Vec3[] = [];
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; chain.push([ringX, CRANK[1] + Math.sin(a) * 0.088, CRANK[2] + Math.cos(a) * 0.088]); }
    for (let i = 0; i <= 6; i++) { const a = Math.PI / 2 + i / 6 * Math.PI; chain.push([ringX, REAR[1] + Math.sin(a) * 0.039, REAR[2] + Math.cos(a) * 0.039]); }
    b.tube(p.paint({ finish: 'steel', color: '#5a5550' }), chain, 0.0042, { segments: 5, closed: true });
    mirror((s) => { const down = s > 0 ? -1 : 1, foot: Vec3 = [s * 0.075, CRANK[1] + down * 0.155, CRANK[2] - down * 0.06]; bar(b, steel, [s * 0.06, CRANK[1], CRANK[2]], [s * 0.066, foot[1], foot[2]], 0.012, 0.018, { bevel: 0.003 }); rod(b, steel, [s * 0.03, CRANK[1], CRANK[2]], [s * 0.066, CRANK[1], CRANK[2]], 0.011, 8); b.box(black, [Math.min(s * 0.075, s * 0.16), foot[1] - 0.012, foot[2] - 0.036], [Math.max(s * 0.075, s * 0.16), foot[1] + 0.012, foot[2] + 0.036], { bevel: 0.004, ...LOOSE }); });
    rod(b, steel, [-0.035, 0.262, -0.17], [-0.13, 0.022, -0.13], 0.0075, 7);
    b.box(p.paint({ finish: 'gloss', color: blend(tint, '#ffffff', 0.7) }), [-0.0205, 0.71, 0.394], [0.0205, 0.752, 0.404], { bevel: 0.002, ...LOOSE });
  }, { roll: 5 });
}
