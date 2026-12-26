import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { outward } from '../b/shapes';
import { rod, TAU } from '../d/shapes';
import { BLACK, board, BRASS, LOOSE, post, STEEL, timber, vary } from '../o/common';
import { beam, block, fine, lines, patch, spot, stroke } from './floorgear2';

/** A board of maple on a stand like a low easel, oiled to the middle: that half shines. */
function halfFinished(p: Piece): void {
  const { b } = p, raw = p.paint({ finish: 'plywood', color: p.item.color ?? '#dfcdaa' }), satin = p.paint({ finish: 'cherry', color: '#d3ac75' }), wood = p.paint({ finish: 'oak', color: '#7f5d3f' }), cut = p.paint({ finish: 'plywood', color: '#e6d5b4' }), w = 0.24, h = 0.79, t = 0.028, e = 0.004;
  b.place([0, 0.1, 0.112], 0, () => {
    b.box(raw, [-w, 0, -t], [e, h, 0], { bevel: e, skip: ['E'], upright: true }); b.box(satin, [-e, 0, -t], [w, h, 0], { bevel: e, skip: ['W'], upright: true });
    b.polygon(satin, [[0.004, e, 0.0005], [0.004, h - e, 0.0005], ...Array.from({ length: 13 }, (_, i): Vec3 => [vary(p.random, -0.012, 0.007), h - e - (h - 2 * e) * i / 12, 0.0005])], { upright: true, bake: false });
  }, { pitch: -13.5 });
  for (const s of [-1, 1]) {
    const x = s * 0.15;
    b.box(wood, [x - 0.016, 0, -0.235], [x + 0.016, 0.034, 0.17], { bevel: 0.004 }); beam(b, wood, [x, 0.03, 0.098], [x, 0.44, 0], 0.03, 0.02, [0, 0.24, 1]); beam(b, wood, [x, 0.4, -0.004], [x, 0.03, -0.205], 0.026, 0.018, [0, 0.4, -1]);
  }
  b.box(wood, [-0.21, 0.07, 0.066], [0.21, 0.099, 0.148], { bevel: 0.004 }); block(b, wood, [-0.21, 0.094, 0.13], [0.21, 0.115, 0.148], 0.004); block(b, wood, [-0.15, 0.3, 0.004], [0.15, 0.335, 0.018]);
  b.place([-0.065, 0, 0.205], 14, () => b.box(cut, [-0.046, 0, -0.027], [0.046, 0.028, 0.027], { bevel: 0.0015 })); b.place([0.062, 0, 0.2], -24, () => b.box(cut, [-0.031, 0, -0.026], [0.031, 0.028, 0.026], { bevel: 0.0015 }));
}

/** A turned pull on something that faces +Z. */
const knob = (p: Piece, at: Vec3, r: number): void => outward(p.b, at, () => p.b.lathe(p.paint(BRASS), [0, 0, 0], [[r * 0.5, 0], [r * 0.42, r * 0.65], [r, r * 1.2], [r * 0.9, r * 1.75], [0, r * 1.95]], 9, 50));

/** Three drawers, the middle one jammed askew half way out. */
function stuckCabinet(p: Piece): void {
  const { b } = p, oak = p.paint(timber(p, { finish: 'oak', color: '#b48a56' })), inside = p.paint({ finish: 'pine', color: '#c3a271' }), w = 0.19, h = 0.5, back = -0.135, face = 0.12, each = 0.14, y0 = 0.052;
  b.place([0.004, 0, -0.058], -18, () => {
    for (const s of [-1, 1]) b.box(oak, [Math.min(s * w, s * w - s * 0.018), 0, back], [Math.max(s * w, s * w - s * 0.018), h - 0.018, face], { bevel: 0.002, upright: true });
    b.box(oak, [-w - 0.008, h - 0.02, back - 0.002], [w + 0.008, h, face + 0.028], { bevel: 0.004 }); b.box(oak, [-w + 0.018, 0.03, back], [w - 0.018, 0.048, face], { skip: ['E', 'W'] }); b.box(inside, [-w + 0.018, 0.04, back], [w - 0.018, h - 0.02, back + 0.006], LOOSE); b.box(oak, [-w + 0.018, 0, face - 0.02], [w - 0.018, 0.032, face - 0.008], LOOSE);
    for (const i of [1, 2]) b.box(oak, [-w + 0.018, y0 + i * (each + 0.004) - 0.012, back + 0.006], [w - 0.018, y0 + i * (each + 0.004) - 0.004, face - 0.002], LOOSE);
    for (const i of [0, 1, 2]) {
      const open = i === 1;
      b.place([open ? 0.006 : 0, y0 + i * (each + 0.004) + each / 2, face + (open ? 0.112 : 0)], open ? 5.5 : 0, () => {
        b.box(oak, [-w + 0.021, -each / 2 + 0.002, 0], [w - 0.021, each / 2 - 0.004, 0.018], { bevel: 0.003 }); knob(p, [0, 0, 0.018], 0.0135);
        if (!open) return;
        for (const s of [-1, 1]) b.box(inside, [s * (w - 0.034) - 0.005, -0.056, -0.21], [s * (w - 0.034) + 0.005, 0.045, 0.002], { bevel: 0.0015 });
        b.box(inside, [-w + 0.036, -0.055, -0.21], [w - 0.036, -0.047, 0.002], { skip: ['B'] }); b.box(inside, [-w + 0.036, -0.05, -0.21], [w - 0.036, 0.042, -0.2], LOOSE);
      }, { roll: open ? 3.4 : 0 });
    }
    b.place([w + 0.0012, 0.395, 0.02], 90, () => { b.grid(p.paint({ finish: 'paper', color: '#e7c95c' }), 1, 4, (u, v) => [(u - 0.5) * 0.08, (v - 1) * 0.08, 0.012 * Math.pow(1 - v, 3)]); lines(p, -0.028, -0.024, 0.055, 3, 0.012, 0.0036, '#8a7a3e'); }, { roll: 4 });
  });
}

/** Six drawers for cards on turned legs, one pulled out. */
function cardCabinet(p: Piece): void {
  const { b } = p, oak = p.paint(timber(p, { finish: 'oak', color: '#a97f4c' })), brass = p.paint(BRASS), dark = p.paint({ finish: 'oak', color: '#5d4530' }), card = (color: string) => p.paint({ finish: 'paper', color }), w = 0.205, foot = 0.23, h = 0.7, back = -0.24, face = 0.05, W = 0.092, H = 0.142;
  for (const x of [-1, 1]) for (const z of [back + 0.03, face - 0.03]) b.lathe(oak, [x * (w - 0.03), 0, z], [[0.009, 0], [0.0165, 0.15], [0.011, 0.166], [0.019, 0.18], [0.019, foot]], 9, 36);
  for (const s of [-1, 1]) b.box(oak, [Math.min(s * w, s * (w - 0.016)), foot - 0.004, back], [Math.max(s * w, s * (w - 0.016)), h - 0.016, face], { bevel: fine(b) ? 0.002 : 0, upright: true });
  b.box(oak, [-w - 0.012, h - 0.018, back - 0.004], [w + 0.012, h, face + 0.016], { bevel: 0.005 }); b.box(oak, [-w - 0.005, foot - 0.012, back], [w + 0.005, foot + 0.012, face + 0.008], { bevel: fine(b) ? 0.004 : 0 }); b.box(dark, [-w + 0.014, foot, back], [w - 0.014, h - 0.016, back + 0.008], LOOSE);
  b.box(oak, [-0.005, foot + 0.01, back + 0.008], [0.005, h - 0.018, face - 0.002], LOOSE); for (const j of [1, 2]) b.box(oak, [-w + 0.014, foot + 0.008 + j * (H + 0.004), back + 0.008], [w - 0.014, foot + 0.0125 + j * (H + 0.004), face - 0.002], LOOSE);
  for (let i = 0; i < 6; i++) b.place([(i % 2 - 0.5) * 0.19, foot + 0.013 + Math.floor(i / 2) * (H + 0.004), face + (i === 3 ? 0.165 : 0)], 0, () => {
    b.box(oak, [-W + 0.0015, 0.0015, -0.006], [W - 0.0015, H - 0.0015, 0.013], { bevel: fine(b) ? 0.0025 : 0 }); knob(p, [0, 0.046, 0.013], 0.0118);
    b.box(brass, [-0.037, 0.081, 0.012], [0.037, 0.123, 0.0155], { ...LOOSE, skip: ['N'] }); patch(b, card('#ece2c8'), -0.0315, 0.0865, 0.063, 0.031, 0.0159);
    if (i !== 3) return;
    for (const s of [-1, 1]) b.box(oak, [s * (W - 0.012) - 0.004, 0.006, -0.25], [s * (W - 0.012) + 0.004, 0.098, -0.005], LOOSE);
    b.box(oak, [-W + 0.012, 0.006, -0.25], [W - 0.012, 0.012, -0.005], LOOSE);
    const n = fine(b) ? 17 : 7;
    for (let k = 0; k < n; k++) { const z = -0.012 - k * 0.16 / n, tab = k % 4 === 2; b.box(card(tab ? '#d9c08c' : k % 2 ? '#ece2c8' : '#e2d6b8'), [-0.071, 0.012, z - 0.122 / n], [0.071, (tab ? 0.118 : 0.106) + vary(p.random, 0, 0.0025), z], { ...LOOSE, skip: ['B'] }); }
  });
}

/** A director's chair: side frames joined by crossed legs, canvas between them, papers and a clapperboard on the seat. */
function setChair(p: Piece): void {
  const { b } = p, wood = p.paint(timber(p, { finish: 'oak', color: '#a5743f' })), canvas = p.paint({ finish: 'canvas', color: '#d8c9a6' }), X = 0.25, Z = 0.16, seat = 0.45;
  for (const s of [-1, 1]) {
    b.box(wood, [s * X - 0.016, 0, -0.215], [s * X + 0.016, 0.03, 0.215], { bevel: fine(b) ? 0.005 : 0 }); b.box(wood, [s * X - 0.026, 0.632, -0.2], [s * X + 0.026, 0.652, 0.215], { bevel: 0.006 });
    for (const z of [-Z, Z]) { post(b, wood, [s * X, 0.028, z], [s * X, 0.634, z], 0.026); beam(b, wood, [-s * 0.236, 0.05, z + s * 0.012], [s * 0.228, seat - 0.02, z + s * 0.012], 0.013, 0.027, [-s * 0.4, 0.46, 0]); }
    post(b, wood, [s * X, 0.65, -Z], [s * X, 0.885, -Z - 0.035], 0.026, 0.022); rod(b, wood, [s * 0.227, seat - 0.008, -0.19], [s * 0.227, seat - 0.008, 0.19], 0.0125, 8); rod(b, p.paint(STEEL), [-0.004, 0.24, s * Z - 0.022], [-0.004, 0.24, s * Z + 0.022], 0.006, 8);
  }
  // Seat and back are double cloth, sewn round what carries them.
  const sag = (x: number): number => seat + 0.006 - 0.021 * Math.cos(x / 0.24 * Math.PI / 2), bow = (x: number): number => 0.018 * Math.cos(x / 0.266 * Math.PI / 2), deep = (x: number): number => 0.0145 * Math.min(1, 0.25 + Math.pow(Math.abs(x) / 0.25, 6));
  for (const k of [1, -1]) {
    b.grid(canvas, 10, 3, (u, v) => { const x = k * (u - 0.5) * 0.482; return [x, sag(x) - (k > 0 ? 0 : 0.005), 0.178 - 0.356 * v]; }); b.grid(canvas, 1, 10, (u, v) => { const x = -k * (v - 0.5) * 0.482; return [x, sag(x) - 0.005 + 0.005 * u, k * 0.178]; });
    b.grid(canvas, 10, 3, (u, v) => { const x = k * (u - 0.5) * 0.532; return [x, 0.695 + 0.175 * v, -0.156 - 0.026 * v - bow(x) + k * deep(x)]; }); b.grid(canvas, 10, 1, (u, v) => { const x = (u - 0.5) * 0.532; return [x, k > 0 ? 0.87 : 0.695, -0.156 - (k > 0 ? 0.026 : 0) - bow(x) + k * deep(x) * (1 - 2 * v)]; });
  }
  // Flat things lie on their backs here: their fronts face +Z.
  const flat = (x: number, z: number, turn: number, build: () => void): void => b.place([x, seat - 0.006, z], turn, build, { pitch: -87.5 }), rule = p.paint({ finish: 'plastic', color: '#6e7274' }), pale = p.paint({ finish: 'paint', color: '#e2ddcf' }), black = p.paint(BLACK);
  for (const k of [0, 1]) flat(-0.115 + k * 0.004, 0.02, 12 + k * 2.5, () => { b.grid(p.paint({ finish: 'paper', color: '#f0ebdf' }), 2, 5, (u, v) => [(u - 0.5) * 0.17, (v - 0.5) * 0.24, 0.0015 + k * 0.0016 + 0.012 * k * Math.max(0, u - v - 0.3)]); if (k) { lines(p, -0.066, 0.086, 0.128, 9, 0.02, 0.0042); b.box(p.paint(STEEL), [-0.074, 0.104, 0.003], [-0.062, 0.106, 0.005], LOOSE); } });
  flat(0.095, 0.012, -11, () => {
    const w = 0.115;
    b.box(p.paint({ finish: 'plastic', color: '#26292b' }), [-w, -0.09, 0.001], [w, 0.066, 0.01], { bevel: 0.0015 }); for (const y of [0.016, -0.03]) patch(b, rule, -w + 0.008, y, 2 * w - 0.016, 0.0022, 0.0106); patch(b, rule, -0.0011, -0.03, 0.0022, 0.046, 0.0106);
    for (const [y, turn] of [[0.068, 0], [0.092, 9]] as const) b.place([-w, y, 0], 0, () => {
      block(b, pale, [0, 0, 0], [2 * w, 0.022, 0.013], 0.0012);
      for (let i = 0; i < 6; i++) { const x = 0.006 + i * 0.038, d = turn ? 0.008 : -0.008, on = (q: number, y1: number): Vec3 => [Math.min(2 * w - 0.001, Math.max(0.001, x + q)), y1, 0.0134]; b.polygon(black, [on(0.016 - d, 0.0008), on(0.034 - d, 0.0008), on(0.034 + d, 0.0212), on(0.016 + d, 0.0212)], { bake: false }); }
    }, { roll: turn });
    for (const y of [0.079, 0.1]) spot(b, p.paint(BRASS), -w + 0.012, y, 0.004, 0.0142, 8);
  });
}

/** Round seats, each with three legs let into its rim so that another fits over it. */
function nestedStools(p: Piece): void {
  const { b } = p, R = 0.117, H = 0.37, r = 0.0105, stool = (wood: Brush, end: Brush, at: Vec3, turn: number): void => b.place(at, turn, () => {
    b.lathe(wood, [0, 0, 0], [[0, H - 0.024], [R - 0.008, H - 0.024], [R, H - 0.016], [R, H - 0.006], [R - 0.006, H], [0, H]], 20, 40);
    for (const i of [0, 1, 2]) { const a = i / 3 * TAU, out = (y: number): Vec3 => { const q = R + (H - y) * 0.07; return [Math.sin(a) * q, y, Math.cos(a) * q]; }; b.lathe(end, out(H - 0.004), [[r, 0.0002], [0, 0.0016]], 8); b.cylinder(wood, out(0.001), out(H - 0.004), r * 0.82, { top: r, segments: 8, bevel: 0, caps: false }); }
  });
  const golden = p.paint(timber(p, { finish: 'oak', color: '#bf8e4d' })), plug = p.paint({ finish: 'oak', color: '#9c7038' });
  for (let i = 0; i < 4; i++) stool(golden, plug, [-0.142 + vary(p.random, 0, 0.002), i * 0.092, 0], 8 + i * 25);
  stool(p.paint({ finish: 'whiteOak', color: '#e6dac1' }), p.paint({ finish: 'whiteOak', color: '#cdbd9e' }), [0.158, 0, 0.012], 180);
}

/** A bookcase that lacks one shelf; the board for it leans on its side. */
function shelfGap(p: Piece): void {
  const { b } = p, ash = p.paint(timber(p, { finish: 'whiteOak', color: '#dccbab' })), pin = p.paint(STEEL), hole = p.paint({ finish: 'plastic', color: '#4a4034' }), x0 = -0.295, x1 = 0.205, h = 0.94, d = 0.13, t = 0.018;
  for (const x of [x0, x1 - t]) b.box(ash, [x, 0, -d], [x + t, h, d], { bevel: 0.0025, upright: true });
  for (const y of [0.06, 0.238, 0.594, 0.772, h - t]) b.box(ash, [x0 + t, y, -d + 0.002], [x1 - t, y + t, d - 0.003], { bevel: 0.002, skip: ['E', 'W'] });
  b.box(ash, [x0 + t, 0, d - 0.03], [x1 - t, 0.06, d - 0.014], { skip: ['E', 'W', 'T'] }); for (const y of [0.078, h - t - 0.055]) b.box(ash, [x0 + t, y, -d + 0.002], [x1 - t, y + 0.055, -d + 0.014], { skip: ['E', 'W'] });
  // Pins wait at the height where the shelf is missing, holes above and below them.
  for (const z of [-0.08, 0.085]) for (const [x, s] of [[x0 + t, 1], [x1 - t, -1]] as const) { rod(b, pin, [x - s * 0.002, 0.411, z], [x + s * 0.012, 0.411, z], 0.0042, 7); for (let i = 0; i < 9; i++) if (i !== 4) b.quad(hole, [x + s * 0.0006, 0.315 + i * 0.024, z + s * 0.0022], [0, 0, -s * 0.0044], [0, 0.0044, 0], { bake: false }); }
  b.place([x1 + 0.05, 0, 0.012], 3, () => b.box(ash, [-t / 2, 0.001, -d + 0.008], [t / 2, 0.463, d - 0.008], { bevel: 0.002, upright: true }), { roll: 3.6 });
}

/** One leg is short; a block of oak makes up for it. */
function proppedTable(p: Piece): void {
  const { b } = p, dark = p.paint(timber(p, { finish: 'walnut', color: '#4b3223' })), a = 0.185, h = 0.56, up = 0.046;
  board(b, dark, [0, 0], 0.44, 0.44, 0.012, h - 0.02, h, { ease: 0.004, corners: 3 });
  for (const s of [-1, 1]) { block(b, dark, [-a, h - 0.075, s * a - 0.008], [a, h - 0.019, s * a + 0.008], 0.002); block(b, dark, [s * a - 0.008, h - 0.075, -a], [s * a + 0.008, h - 0.019, a], 0.002); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const y = x < 0 && z > 0 ? up : 0, q = a + 0.006; post(b, dark, [x * q, y, z * q], [x * a, h - 0.019, z * a], 0.019, 0.032); b.box(dark, [x * q - 0.0085, y + 0.0005, z * q - 0.0085], [x * q + 0.0085, y + 0.004, z * q + 0.0085], LOOSE); }
  b.place([-a - 0.004, 0, a + 0.004], 17, () => b.box(p.paint({ finish: 'whiteOak', color: '#d8bf94' }), [-0.034, 0, -0.027], [0.034, up, 0.027], { bevel: 0.003 }));
}

/** A stool cut down: raw wood at its feet, the three ends lying in front of it. */
function sawnStool(p: Piece): void {
  const { b } = p, wood = p.paint(timber(p, { finish: 'oak', color: '#8a5a33' })), raw = p.paint({ finish: 'whiteOak', color: '#ead8b2' }), year = p.paint({ finish: 'pine', color: '#c4a26c' }), R = 0.165, H = 0.3, z0 = -0.045, plain = { segments: 12, bevel: 0 }, open = { ...plain, caps: false };
  b.lathe(wood, [0, 0, z0], [[0, H - 0.03], [R - 0.012, H - 0.03], [R, H - 0.018], [R, H - 0.008], [R - 0.008, H - 0.001], [R * 0.7, H - 0.004], [0, H - 0.007]], 30, 40);
  for (const i of [0, 1, 2]) {
    const a = (i + 0.5) / 3 * TAU, out = (y: number): Vec3 => { const q = R - 0.05 + (H - y) * 0.2; return [Math.sin(a) * q, y, z0 + Math.cos(a) * q]; };
    b.cylinder(wood, out(0.024), out(H * 0.5), 0.0145, { ...open, top: 0.019 }); b.cylinder(wood, out(H * 0.5), out(H - 0.02), 0.019, { ...open, top: 0.015 }); b.cylinder(raw, out(0.003), out(0.0245), 0.0132, { ...plain, top: 0.0145 });
    b.place([(i - 1) * 0.066 + vary(p.random, 0, 0.006), 0.0138, 0.2], vary(p.random, 0, 14), () => {
      b.cylinder(wood, [0, 0, -0.027], [0, 0, 0.022], 0.0134, { ...plain, top: 0.0138 }); b.cylinder(raw, [0, 0, 0.0215], [0, 0, 0.0245], 0.0137, { ...plain, top: 0.013 });
      for (const r of [0.0045, 0.0085]) stroke(b, year, Array.from({ length: 8 }, (_, k): Vec2 => [Math.cos(k / 8 * TAU) * r + 0.001, Math.sin(k / 8 * TAU) * r]), 0.0011, 0.0247, { closed: true });
    });
  }
}

export const furniture = [halfFinished, stuckCabinet, cardCabinet, setChair, nestedStools, shelfGap, proppedTable, sawnStool] as const;
