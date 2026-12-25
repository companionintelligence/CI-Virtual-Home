import type { Surface, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { INK, LOOSE, TAU, about, blend, slab, timber } from './common';

const RUBBER: Surface = { finish: 'rubber', color: '#1c1c1d' };

/** A belt-driven turntable: a wooden plinth on soft feet, a machined platter, a record, and the arm resting on it. */
export function recordPlayer(p: Piece): void {
  const { b, w, d, item, palette } = p, wood = p.paint(item.color ? timber(item.color) : palette.wood), steel = p.paint({ finish: 'aluminium' }), black = p.paint({ finish: 'blackMetal' }), foot = 0.014, top = foot + 0.05, x = -w * 0.095, z = 0.01, r = Math.min(0.15, d * 0.42);
  slab(b, wood, [0, 0], w, d, 0.012, foot, top, { ease: 0.004, corners: 4 });
  b.box(p.paint(INK), [-w / 2 + 0.01, foot - 0.004, -d / 2 + 0.01], [w / 2 - 0.01, foot + 0.001, d / 2 - 0.01], { ...LOOSE, skip: ['T'] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.lathe(steel, [sx * (w / 2 - 0.05), 0, sz * (d / 2 - 0.045)], [[0.018, 0], [0.021, 0.002], [0.021, 0.012]], 16, 40);
  // Platter, mat, and a record whose playing surface shines between its dull bands.
  b.lathe(steel, [x, top, z], [[r - 0.012, 0.003], [r - 0.004, 0.004], [r - 0.002, 0.007], [r - 0.002, 0.016], [r - 0.004, 0.018], [0, 0.018]], 48, 40);
  const vinyl = p.paint({ finish: 'gloss', color: '#131314' }), grooves = p.paint({ finish: 'plastic', color: '#1a1a1c' }), label = p.paint({ finish: 'paper', color: palette.accent }), y = top + 0.018;
  b.lathe(vinyl, [x, y, z], [[r - 0.002, 0], [r, 0.0012], [r - 0.002, 0.0024], [r * 0.955, 0.0024]], 48, 60);
  for (const [a, c, brush] of [[0.955, 0.76, grooves], [0.76, 0.745, vinyl], [0.745, 0.56, grooves], [0.56, 0.545, vinyl], [0.545, 0.4, grooves], [0.4, 0.34, vinyl], [0.34, 0.03, label]] as const) b.lathe(brush, [x, y, z], [[r * a, 0.0024], [r * c, 0.0024]], 48);
  b.lathe(p.paint({ finish: 'paper', color: blend(palette.accent, '#f3ead8', 0.75) }), [x, y, z], [[r * 0.19, 0.0028], [r * 0.03, 0.0028]], 24); b.lathe(steel, [x, y, z], [[0.0036, 0.002], [0.0036, 0.009], [0.002, 0.012], [0, 0.012]], 8);
  // The arm: a gimbal on its base, a straight tube, the headshell angled to the groove, the weight behind.
  const px = w / 2 - 0.066, pz = -d / 2 + 0.072, lift = top + 0.05, tip: Vec3 = [x + r * 0.62, y + 0.012, z + r * 0.52], dir = Math.atan2(tip[0] - px, tip[2] - pz), on = (far: number, up = lift): Vec3 => [px + Math.sin(dir) * far, up, pz + Math.cos(dir) * far], long = Math.hypot(tip[0] - px, tip[2] - pz);
  b.lathe(black, [px, top, pz], [[0.034, 0], [0.034, 0.005], [0.031, 0.008], [0.017, 0.01], [0.015, 0.034], [0.013, 0.036], [0, 0.036]], 28, 40); b.lathe(steel, [px, top + 0.036, pz], [[0.008, 0], [0.008, 0.02], [0.006, 0.022], [0, 0.022]], 14);
  b.tube(steel, [on(-0.05), on(0.02), on(long - 0.045, lift - 0.012), on(long - 0.02, tip[1] + 0.004)], 0.0044, { segments: 9 });
  b.cylinder(black, on(-0.072), on(-0.038), 0.0145, { segments: 20, bevel: 0.002 }); b.cylinder(steel, on(-0.0385), on(-0.032), 0.012, { segments: 20, bevel: 0.0015 });
  b.place([tip[0], tip[1], tip[2]], dir / TAU * 360 + 20, () => { b.box(black, [-0.008, -0.0015, -0.026], [0.008, 0.0035, 0.014], { ...LOOSE, bevel: 0.0015 }); b.box(p.paint({ finish: 'plastic', color: blend(palette.accent, '#1b1b1c', 0.4) }), [-0.0065, -0.0095, -0.01], [0.0065, -0.0015, 0.011], LOOSE); b.tube(steel, [[0.008, 0.001, 0.004], [0.017, 0.003, 0.007]], 0.0012, { segments: 5 }); });
  // The arm rest beside it, a start lever and a speed dial.
  b.lathe(black, [px + 0.012, top, pz + 0.1], [[0.006, 0], [0.005, 0.034], [0.008, 0.036], [0.008, 0.041], [0, 0.041]], 10);
  b.lathe(steel, [w / 2 - 0.045, top, d / 2 - 0.05], [[0.0165, 0], [0.0165, 0.009], [0.015, 0.011], [0, 0.011]], 24, 40); b.box(black, [w / 2 - 0.0462, top + 0.0108, d / 2 - 0.065], [w / 2 - 0.0438, top + 0.0116, d / 2 - 0.053], LOOSE);
  b.lathe(black, [w / 2 - 0.095, top, d / 2 - 0.05], [[0.01, 0], [0.01, 0.004], [0.0085, 0.0055], [0, 0.0055]], 18, 40);
  b.occluder([-w / 2, foot, -d / 2], [w / 2, top, d / 2]);
}

/** One bookshelf speaker standing on y = 0: a veneered box, a dark front, a cone in its surround and a dome above it. */
export function speaker(p: Piece, w: number, h: number, d: number, box: Surface, cone: string): void {
  const { b } = p, front = p.paint({ finish: 'plastic', color: '#232426' }), ring = p.paint({ finish: 'aluminium' }), rubber = p.paint(RUBBER);
  b.box(p.paint(box), [-w / 2, 0.006, -d / 2], [w / 2, h, d / 2 - 0.014], { bevel: 0.003 }); b.box(front, [-w / 2 + 0.002, 0.008, d / 2 - 0.014], [w / 2 - 0.002, h - 0.002, d / 2 - 0.002], { bevel: 0.004, skip: ['N'], bake: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.lathe(rubber, [sx * (w / 2 - 0.02), 0, sz * (d / 2 - 0.025)], [[0.009, 0], [0.008, 0.007]], 8);
  const disc = (y: number, build: () => void): void => { b.place([0, y, d / 2 - 0.002], 0, build, { pitch: 90 }); }, r = w * 0.385, s = Math.min(0.026, w * 0.15);
  disc(h * 0.36, () => {
    b.lathe(ring, [0, 0, 0], [[r + 0.005, 0], [r + 0.0045, 0.0025], [r + 0.0005, 0.003], [r, 0]], 36, 50);
    b.lathe(rubber, [0, 0, 0], [[r, 0.0005], [r * 0.97, 0.004], [r * 0.9, 0.0055], [r * 0.83, 0.003], [r * 0.81, -0.002]], 36, 70);
    b.lathe(p.paint({ finish: 'paper', color: cone }), [0, 0, 0], [[r * 0.82, -0.001], [r * 0.32, -0.018]], 36); b.lathe(p.paint({ finish: 'plastic', color: blend(cone, '#0f0f10', 0.45) }), [0, 0, 0], [[r * 0.33, -0.018], [r * 0.24, -0.011], [r * 0.12, -0.0075], [0, -0.0065]], 24, 70);
  });
  disc(h * 0.79, () => { b.lathe(ring, [0, 0, 0], [[s + 0.012, 0], [s + 0.011, 0.002], [s + 0.002, 0.001], [s * 0.6, -0.004]], 28, 50); b.lathe(p.paint({ finish: 'canvas', color: '#3a3b3e' }), [0, 0, 0], [[s * 0.62, -0.004], [s * 0.5, 0.002], [s * 0.28, 0.0055], [0, 0.0068]], 20, 70); });
  b.occluder([-w / 2, 0, -d / 2], [w / 2, h, d / 2]);
}
/** A stereo pair, each turned a little toward the listener; `hung` ones are held off the wall by a bracket. */
export function speakers(p: Piece): void {
  const { b, w, h, d, item, palette } = p, hung = item.hung === true, wide = Math.min(0.18, w * 0.16), deep = Math.min(d, 0.21) - (hung ? 0.04 : 0), box = item.color ? timber(item.color) : palette.wood;
  for (const s of [-1, 1]) {
    const x = s * (w - wide) / 2;
    b.place([x, 0, hung ? 0.03 : -0.008], -s * 9, () => { speaker(p, wide, h, deep, box, '#33353a'); });
    if (hung) for (const [half, y0, y1, z0, z1] of [[0.032, 0.32, 0.62, -d / 2, -d / 2 + 0.006], [0.012, 0.43, 0.51, -d / 2 + 0.006, 0.03 - deep / 2 + 0.01]] as const) b.box(p.paint({ finish: 'blackMetal' }), [x - half, h * y0, z0], [x + half, h * y1, z1], { ...LOOSE, bevel: 0.0015 });
  }
}

/** A brass-bound refractor on a wooden tripod, raised toward the sky. */
export function telescope(p: Piece): void {
  const { b, h, item, palette } = p, k = h / 1.69, wood = p.paint(item.color ? timber(item.color) : palette.wood), brass = p.paint({ finish: 'brass' }), dark = p.paint({ finish: 'blackMetal' }), hub = 1.13 * k, spread = 0.33 * k;
  b.lathe(brass, [0, hub, 0], [[0.02, -0.05], [0.045, -0.045], [0.048, -0.012], [0.04, -0.004], [0.026, 0], [0.022, 0.03], [0.03, 0.034], [0.03, 0.046], [0.018, 0.05], [0, 0.05]], 24, 40);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + TAU / 12, s = Math.sin(a), c = Math.cos(a), out: Vec3 = [s, 0, c], at = (t: number, side: number): Vec3 => { const r = 0.05 * k + (spread - 0.05 * k) * t, y = hub - 0.02 - (hub - 0.05) * t; return [s * r + c * side, y, c * r - s * side]; };
    // Two slim rails down to a clamp, one leg sliding between them.
    for (const side of [-0.021, 0.021]) b.sweep(wood, [[-0.0075, -0.011], [-0.0075, 0.011], [0.0075, 0.011], [0.0075, -0.011]], [at(0, side), at(0.6, side)], { up: out });
    b.sweep(wood, [[-0.0125, -0.01], [-0.0125, 0.01], [0.0125, 0.01], [0.0125, -0.01]], [at(0.3, 0), at(0.985, 0)], { up: out });
    b.along(at(0.57, 0), at(0.61, 0), (l) => { b.box(brass, [-0.034, 0, -0.016], [0.034, l, 0.016], { ...LOOSE, bevel: 0.003 }); });
    const [kx, ky, kz] = at(0.59, 0); b.cylinder(brass, [kx + s * 0.014, ky, kz + c * 0.014], [kx + s * 0.036, ky, kz + c * 0.036], 0.011, { segments: 10 });
    b.cylinder(brass, at(0.985, 0), at(1.03, 0), 0.009, { top: 0.002, segments: 8 });
    // The spreader.
    const [sx, sy, sz] = at(0.5, 0); b.tube(brass, [[s * 0.012, sy - 0.02, c * 0.012], [sx * 0.94, sy, sz * 0.94]], 0.004, { segments: 6 });
  }
  b.lathe(brass, [0, hub - 0.02 - (hub - 0.05) * 0.5 - 0.02, 0], [[0, -0.006], [0.018, -0.006], [0.02, 0], [0.018, 0.006], [0, 0.006]], 14);
  // The tube swings on a yoke; +Y runs out of its front end inside `place`.
  const pivot = hub + 0.13 * k, tilt = item.tilt === undefined ? 62 + about(p, 4) : 90 + item.tilt;
  for (const s of [-1, 1]) b.box(brass, [s * 0.062 - 0.005, hub + 0.036, -0.014], [s * 0.062 + 0.005, pivot + 0.018, 0.014], { ...LOOSE, bevel: 0.002 });
  b.box(brass, [-0.067, hub + 0.036, -0.016], [0.067, hub + 0.048, 0.016], { ...LOOSE, bevel: 0.002 }); for (const s of [-1, 1]) b.cylinder(brass, [s * 0.058, pivot, 0], [s * 0.084, pivot, 0], 0.013, { segments: 14 });
  b.place([0, pivot, 0], 0, () => {
    const r = 0.044 * k, front = 0.62 * k, back = -0.4 * k, shell = p.paint({ finish: 'gloss', color: '#1f2a30' });
    b.lathe(shell, [0, 0, 0], [[r, back], [r, front - 0.12 * k]], 28); b.lathe(shell, [0, 0, 0], [[r * 1.2, front - 0.115 * k], [r * 1.2, front - 0.008]], 28);
    for (const [y, q, t] of [[back, 1, 0.022], [-0.055, 1, 0.02], [0.035, 1, 0.02], [front - 0.13 * k, 1.12, 0.018], [front - 0.012, 1.2, 0.014]] as const) b.lathe(brass, [0, y, 0], [[r * q - 0.001, 0], [r * q + 0.004, 0.002], [r * q + 0.004, t - 0.002], [r * q - 0.001, t]], 28, 40);
    b.lathe(p.paint(INK), [0, front - 0.004, 0], [[r * 1.2, 0.003], [r * 1.12, 0.003], [r * 1.08, -0.03]], 28, 40); b.lathe(p.paint({ finish: 'steel', color: '#2c3d4a' }, 'mirror'), [0, front - 0.034, 0], [[r * 1.09, 0], [r * 0.5, 0.004], [0, 0.0055]], 24, 80);
    // Focuser, star diagonal and eyepiece, then the finder on its two rings.
    b.lathe(brass, [0, back, 0], [[0, -0.13], [0.017, -0.13], [0.017, -0.06], [0.024, -0.056], [0.024, -0.02], [r * 0.98, -0.004], [r * 0.98, 0.002]], 24, 40);
    b.cylinder(dark, [0.022, back - 0.036, 0], [0.046, back - 0.036, 0], 0.011, { segments: 12 }); b.cylinder(dark, [-0.022, back - 0.036, 0], [-0.046, back - 0.036, 0], 0.011, { segments: 12 });
    b.box(dark, [-0.017, back - 0.165, -0.017], [0.017, back - 0.128, 0.017], { ...LOOSE, bevel: 0.003 }); b.cylinder(dark, [0, back - 0.148, -0.014], [0, back - 0.148, -0.062], 0.015, { segments: 16 }); b.cylinder(brass, [0, back - 0.148, -0.03], [0, back - 0.148, -0.038], 0.0165, { segments: 16 });
    b.cylinder(brass, [0.02, back + 0.03, -r - 0.026], [0.02, back + 0.24, -r - 0.026], 0.0115, { segments: 14 }); for (const y of [back + 0.07, back + 0.19]) b.box(brass, [0.0155, y - 0.005, -r - 0.02], [0.0245, y + 0.005, -r * 0.8], LOOSE);
  }, { pitch: tilt });
}
