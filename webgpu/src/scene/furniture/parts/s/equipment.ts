import { add, lerp, scale, subtract, unit, cross, curve, type Brush, type MeshBuilder, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { loft as shell, slab } from '../b/shapes';
import { limb, loft } from '../d/shapes';
import { ALLOY, BLACK, CHROME, LOOSE, RUBBER, STEEL, TAU, board, roundRect, vary } from '../o/common';
import { cable, coiled, fine, hardware, knobbly, line, mark, plate, rag, rod, strap, tone, turned, variants, wires, writing, type Build } from './equipment2';
import { boiler, gauge, workshopGear } from './equipment3';

const GLASS = '#14191b', GREEN = '#7be0a0';
/** Paper, a little uneven, lying in a frame whose +y faces out of it; the top of the page is toward -z. */
const page = (b: MeshBuilder, brush: Brush, w: number, d: number, rise: (u: number, v: number) => number, columns = 5, rows = 5): void => b.grid(brush, columns, rows, (u, v) => [(u - 0.5) * w, rise(u, v), (0.5 - v) * d]);

const laptops: Build = (p) => {
  const { b, random } = p, silver = tone(p, '#b7babc', 'aluminium'), black = tone(p, '#2b2c2f'), dark = p.paint(BLACK), raw = tone(p, '#8d9092'), corners = 3;
  b.place([-0.004, 0, 0.004], 2.5, () => {
    const w = 0.338, d = 0.24;
    b.prism(dark, roundRect(w - 0.03, d - 0.03, 0.01, 1), 0, 0.003, { top: false, bake: false });
    board(b, silver, [0, 0], w, d, 0.013, 0.0022, 0.0102, { ease: 0.0024, corners }); b.prism(dark, roundRect(w - 0.004, d - 0.004, 0.012, 2), 0.01, 0.0116, { top: false, bake: false });
    board(b, silver, [0, 0], w, d, 0.013, 0.0114, 0.0172, { ease: 0.0022, corners, bottom: false });
    b.box(dark, [-0.031, 0.0096, d / 2 - 0.002], [0.031, 0.0112, d / 2 + 0.0003], LOOSE);
    for (const [z, l, m] of [[-0.085, 0.009, dark], [-0.066, 0.012, dark], [-0.046, 0.012, dark]] as const) for (const s of [-1, 1]) b.quad(m, [s * (w / 2 + 0.0004), 0.0046, z - s * l / 2 * -1], [0, 0, -s * l], [0, 0.0032, 0], LOOSE);
  });
  b.place([0.014, 0.0172, -0.005], -11, () => {
    const w = 0.298, d = 0.214, x = w / 2, z = d / 2, y = 0.026, top = 0.0385, r = 0.007, ease = fine(b) ? 0.0022 : 0.001;
    board(b, black, [0, 0], w, d, r, 0.0005, y - 0.0015, { ease: 0.003, corners: 2 }); b.prism(dark, roundRect(w - 0.005, d - 0.005, r, 1), y - 0.002, y + 0.001, { top: false, bake: false });
    // The lid has lost its front right corner; cracks run on from the break.
    const jagged: Vec2[] = [[x - 0.05, z], [x - 0.043, z - 0.011], [x - 0.031, z - 0.0085], [x - 0.026, z - 0.0215], [x - 0.013, z - 0.0205], [x - 0.0095, z - 0.035], [x, z - 0.041]];
    slab(b, black, [...roundRect(w, d, r, 2).slice(0, 9), ...jagged], y, top, { bevel: ease });
    const at = ([a, c]: Vec2, up = top + 0.0003): Vec3 => [a, up, c], break_ = jagged.map(([a, c]): Vec2 => [a - 0.0016, c - 0.0012]);
    line(b, raw, break_.map((q) => at(q)), 0.0034); b.box(raw, [x - 0.056, y, z - 0.044], [x - 0.004, y + 0.0035, z - 0.004], LOOSE); b.box(tone(p, '#b9a15e', 'brass'), [x - 0.026, y + 0.003, z - 0.02], [x - 0.012, y + 0.006, z - 0.008], LOOSE);
    for (const [from, a, l] of [[1, 148, 0.082], [3, 128, 0.12], [5, 104, 0.07]] as const) { let q = jagged[from]!; line(b, raw, [q, ...Array.from({ length: 4 }, (_, i): Vec2 => { const [cx, cz] = turned(vary(random, a, 26), l / 4); return (q = [q[0] + cx, q[1] + cz], i, q); })].map((v) => at(v)), 0.0019); }
    // Latch, speaker slots and the seam of the drive bay along the front, ports on the side.
    for (const [cx, l, h, c] of [[-0.06, 0.026, 0.005, dark], [0, 0.05, 0.0022, dark], [0.062, 0.03, 0.003, raw], [-0.115, 0.036, 0.0022, dark]] as const) b.quad(c, [cx - l / 2, 0.0135 - h / 2, z + 0.0004], [l, 0, 0], [0, h, 0], LOOSE);
    for (const s of [-1, 1]) for (const [cz, l, h] of [[0.055, 0.075, 0.009], [-0.03, 0.014, 0.006], [-0.054, 0.014, 0.006], [-0.082, 0.02, 0.011]] as const) b.quad(l > 0.05 ? raw : dark, [s * (x + 0.0004), 0.013 - h / 2, cz + s * l / 2], [0, 0, -s * l], [0, l > 0.05 ? 0.0022 : h, 0], LOOSE);
    // Paint rubbed off along the edges.
    line(b, raw, [at([-x + 0.02, z - 0.0012], top - 0.0004), at([-0.02, z - 0.001], top - 0.0004)], 0.002); line(b, raw, [at([-x + 0.0014, -0.03], top - 0.0004), at([-x + 0.0012, z - 0.02], top - 0.0004)], 0.002);
  });
};

/** A round knob on a front, with a white line to where it points. */
function knob(p: Piece, [x, y, z]: Vec3, r: number, turn: number, color: string): void {
  const { b } = p;
  b.place([x, y, z], 0, () => b.place([0, 0, 0], turn, () => { b.lathe(tone(p, color), [0, 0, 0], [[r, 0], [r * 0.91, 0.0145], [r * 0.79, 0.0165], [0, 0.0165]], 14, 50); mark(b, tone(p, '#d8d8d2'), 0, -r * 0.45, 0.0022, r * 0.55, 0.0168); }), { pitch: 90 });
}

const scope: Build = (p) => {
  const { b } = p, body = tone(p, p.item.color ?? '#9a9e9d'), panel = tone(p, '#b4b7b4'), dark = tone(p, '#33373a'), steel = p.paint(STEEL), black = tone(p, '#222325', 'rubber'), X = 0.166, z = -0.012, y0 = 0.014, y1 = 0.178, n = fine(b);
  b.box(body, [-X, y0, -0.146], [X, y1, z - 0.006], { bevel: n ? 0.007 : 0 });
  plate(b, panel, roundRect(X * 2 + 0.006, y1 - y0 + 0.006, 0.01, n ? 2 : 1).map(([a, c]): Vec2 => [a, (y0 + y1) / 2 - c]), z - 0.016, z, 0.003);
  for (const x of [-0.13, 0.13]) for (const q of [-0.125, -0.035]) b.box(p.paint(RUBBER), [x - 0.012, 0, q - 0.012], [x + 0.012, y0 + 0.002, q + 0.012], { ...LOOSE, skip: ['T', 'B'] });
  const sx = -0.066, sy = 0.105;
  plate(b, dark, roundRect(0.178, 0.126, 0.007, 1).map(([a, c]): Vec2 => [sx + a, sy - c]), z - 0.002, z + 0.004, 0.0015); plate(b, tone(p, GLASS, 'gloss'), roundRect(0.156, 0.104, 0.006, 1).map(([a, c]): Vec2 => [sx + a, sy - c]), z + 0.002, z + 0.0046);
  line(b, tone(p, '#6fd694', 'gloss', 'led'), Array.from({ length: n ? 33 : 21 }, (_, i): Vec3 => { const t = i / (n ? 32 : 20); return [sx - 0.076 + t * 0.152, sy + 0.031 * Math.sin(t * TAU * 2.5 + 0.5), z + 0.0052]; }), 0.0026, [0, 0, 1]);
  for (const [x, y, turn] of [[0.063, 0.14, 30], [0.121, 0.14, -50], [0.063, 0.093, 110], [0.121, 0.093, -15]] as const) knob(p, [x, y, z], 0.0168, turn, '#41464a');
  for (let i = 0; i < 6; i++) { const x = sx - 0.079 + i * 0.027; if (n) b.box(dark, [x, 0.0235, z - 0.001], [x + 0.017, 0.0315, z + 0.003], { ...LOOSE, skip: ['N', 'B'] }); else b.quad(dark, [x, 0.0235, z + 0.0012], [0.017, 0, 0], [0, 0.008, 0], LOOSE); }
  // Handle folded back over the top, and slots for its warmth.
  b.sweep(dark, strap(b, 0.024, 0.007), [[-X - 0.005, 0.115, -0.085], [-X - 0.005, 0.2, -0.085], [-X + 0.012, 0.217, -0.085], [X - 0.012, 0.217, -0.085], [X + 0.005, 0.2, -0.085], [X + 0.005, 0.115, -0.085]].map(([a, h, c]): Vec3 => [a!, h!, c!]), { up: [0, 0, 1] });
  for (const s of [-1, 1]) for (let i = 0; i < (n ? 5 : 3); i++) b.quad(dark, [s * (X + 0.0004), 0.045 + i * 0.011, -0.06 + s * 0.028], [0, 0, -s * 0.056], [0, 0.004, 0], LOOSE);
  // Two probe leads leave their sockets and lie coiled before it.
  for (const [i, x, cx, start] of [[0, 0.07, 0.088, 0.9], [1, 0.115, -0.09, 0.4]] as const) {
    b.place([x, 0.045, z], 0, () => { b.lathe(steel, [0, 0, 0], n ? [[0.0108, 0], [0.0108, 0.003], [0.0084, 0.005], [0.0092, 0.02], [0.006, 0.021]] : [[0.0108, 0], [0.0092, 0.005], [0.0092, 0.02], [0.006, 0.021]], 9, 30); b.lathe(black, [0, 0, 0], [[0.006, 0.021], [0.0036, 0.036]], 7); }, { pitch: 90 });
    const ring = coiled(p, [cx, 0, 0.078], 0.048, n ? 2 : 1.5, 0.0024, start * TAU), first = ring[0]!, last = ring.at(-1)!, tipX = i ? -0.03 : 0.15, tipZ = i ? 0.132 : 0.118;
    cable(b, black, [[x, 0.044, z + 0.034], [x + (i ? -0.012 : 0.004), 0.03, z + 0.05], [lerp([x, 0, 0], first, 0.55)[0], 0.0035, i ? 0.052 : 0.05], ...ring, [(last[0] + tipX) / 2, 0.011, (last[2] + tipZ) / 2 + 0.012], [tipX - 0.004, 0.006, tipZ + 0.004]].map(([a, h, c]): Vec3 => [a!, Math.max(h!, 0.0024), Math.min(0.146, c!)]), 0.0024);
    b.along([tipX - 0.004, 0.0062, tipZ + 0.004], [tipX + (i ? 0.066 : 0.05), 0.0118, tipZ - (i ? 0.012 : 0.056)], (l) => { b.lathe(black, [0, 0, 0], [[0.0036, 0], [0.006, l * 0.12], [0.006, l * 0.56], [0.0096, l * 0.61], [0.0028, l * 0.9]], 7, 30); rod(b, steel, [0, l * 0.88, 0], [0, l, 0], 0.0016, 5); });
  }
};

/** A cord wound like a spring around `path`, as a band that shows from both sides. */
function sprung(b: MeshBuilder, brush: Brush, path: readonly Vec3[], turns: number, r: number, w: number): void {
  const line = curve(path, 8), n = b.segments(turns * 9, turns * 6), at = (t: number): { c: Vec3; x: Vec3; y: Vec3 } => { const k = Math.min(line.length - 2, Math.floor(t * (line.length - 1))), f = t * (line.length - 1) - k, along = unit(subtract(line[k + 1]!, line[k]!)), x = unit(cross(along, [0, 1, 0.01])); return { c: lerp(line[k]!, line[k + 1]!, f), x, y: cross(x, along) }; };
  b.grid(brush, n / b.quality, 1, (u, v) => { const { c, x, y } = at(Math.min(0.9999, Math.max(0, u + (v - 0.5) * w))), a = u * turns * TAU; return add(c, add(scale(x, Math.cos(a) * r), scale(y, Math.sin(a) * r))); });
}

const telephone: Build = (p) => {
  const { b } = p, shellColor = tone(p, p.item.color ?? '#43474b'), dark = tone(p, '#2c2f32'), keyColor = tone(p, '#6a6f73'), n = fine(b), w = 0.205, d = 0.222, low = 0.02, high = 0.066, slope = Math.atan((high - low) / d) * 360 / TAU, x0 = -0.022;
  b.place([x0, 0, -0.012], 9, () => {
    const outline = roundRect(w, d, 0.018, n ? 3 : 1), up = (z: number, k = 0): number => low + (d / 2 - z) / d * (high - low) - k, ring = (inset: number, y: (z: number) => number): Vec3[] => outline.map(([x, z]): Vec3 => { const kx = 1 - inset * 2 / w, kz = 1 - inset * 2 / d; return [x * kx, y(z * kz), z * kz]; });
    loft(b, shellColor, [ring(0.003, () => 0), ring(0, () => 0.004), ring(0, (z) => up(z, 0.006)), ring(0.005, (z) => up(z))], { end: true }); b.occluder([-w / 2, 0, -d / 2], [w / 2, 0.03, d / 2]);
    b.place([0, (low + high) / 2, 0], 0, () => {
      // Keys, a line of blank plates above them and the light.
      b.box(dark, [-0.008, -0.002, -0.032], [0.09, 0.0012, 0.088], { ...LOOSE, bevel: 0.001 });
      for (let i = 0; i < 12; i++) { const x = 0.0125 + (i % 3) * 0.0285, z = -0.0145 + Math.floor(i / 3) * 0.0265; b.box(keyColor, [x - 0.0108, 0, z - 0.0085], [x + 0.0108, 0.0068, z + 0.0085], { ...LOOSE, bevel: n ? 0.0022 : 0, skip: ['B'] }); }
      for (let i = 0; i < 4; i++) mark(b, tone(p, '#a7abaa', 'paper'), 0.041, -0.088 + i * 0.0115, 0.082, 0.0076, 0.0006);
      b.lathe(tone(p, GREEN, 'gloss', 'led'), [0.08, 0.0002, -0.045], [[0.004, 0], [0.0028, 0.0014], [0, 0.0018]], 8);
      // Cradle and handset, its ends turned down into two wells.
      for (const z of [-0.075, 0.075]) b.prism(dark, roundRect(0.058, 0.062, 0.02, n ? 3 : 1).map(([x, q]): Vec2 => [x - 0.06, q + z]), -0.002, 0.004, { bake: false });
      limb(b, shellColor, [{ at: [-0.06, 0.013, -0.1], wide: 0.02, deep: 0.011 }, { at: [-0.06, 0.0165, -0.078], wide: 0.0265, deep: 0.0165 }, { at: [-0.06, 0.027, -0.053], wide: 0.0235, deep: 0.0125 }, { at: [-0.06, 0.0355, 0], wide: 0.018, deep: 0.0095 }, { at: [-0.06, 0.027, 0.053], wide: 0.0235, deep: 0.0125 }, { at: [-0.06, 0.0165, 0.078], wide: 0.0265, deep: 0.0165 }, { at: [-0.06, 0.013, 0.1], wide: 0.02, deep: 0.011 }], { segments: 12, spans: n ? 2 : 1, dome: 0.5, rings: 1, square: 0.72 });
    }, { pitch: slope });
    sprung(b, tone(p, '#303336', 'plastic', 'thin'), [[-0.06, 0.03, 0.105], [-0.068, 0.012, 0.135], [-0.1, 0.0068, 0.128], [-0.124, 0.0068, 0.07], [-0.12, 0.0068, 0.0], [-0.102, 0.013, -0.052]], n ? 22 : 15, 0.0062, n ? 0.024 : 0.034);
  });
  // The slip lies half under its front edge, one corner up.
  const paper = tone(p, '#ebe7dc', 'paper', 'thin'), ink = tone(p, '#8b8d8c', 'paper');
  b.place([0.126, 0.0012, 0.068], -14, () => {
    page(b, paper, 0.108, 0.148, (u, v) => 0.022 * Math.pow(Math.max(0, u - 0.45 + (0.5 - v) - 0.35), 1.6) * 2.6, 6, 6);
    writing(p, ink, [-0.042, 0.0009, -0.012], 0.06, 5, 0.0095); b.quad(ink, [0.014, 0.0009, -0.03], [0.03, 0, 0], [0, 0, -0.018], LOOSE); mark(b, tone(p, '#b9473a', 'paper'), -0.024, -0.034, 0.036, 0.007, 0.0009);
  });
};

/** A printed form in the current frame: a frame of thin lines, rows of writing and a few boxes to fill in. */
function form(p: Piece, ink: Brush, w: number, y: number, from: number, to: number): void {
  const { b } = p, x = -w / 2 + 0.016, rows = Math.floor((to - from) / 0.0125);
  for (let i = 0; i < rows; i++) { const z = from + i * 0.0125, k = i % 4; if (k === 3) mark(b, ink, 0, z, w - 0.032, 0.002, y); else { const l = (w - 0.06) * (0.3 + 0.28 * p.random()); mark(b, ink, x + l / 2, z, l, 0.0024, y); if (k < 2) mark(b, ink, w * 0.2, z, w * 0.2 + 0.02 * k, 0.0024, y); } }
}

const scanner: Build = (p) => {
  const { b, random } = p, white = tone(p, p.item.color ?? '#dedcd5'), gray = tone(p, '#a9adad'), dark = p.paint(BLACK), ink = tone(p, '#9a9d9d', 'paper'), n = fine(b), W = 0.292, X = W / 2;
  // The body: one rounded side view from end to end, its ends eased.
  const side: Vec2[] = [[-0.052, 0], [-0.056, 0.006], [-0.056, 0.07], [-0.05, 0.092], [-0.026, 0.1], [0.014, 0.096], [0.026, 0.086], [0.05, 0.04], [0.056, 0.012], [0.052, 0]], cz = -0.022, mid: Vec2 = [0, 0.045], ring = (x: number, k: number): Vec3[] => side.map(([z, y]): Vec3 => [x, Math.max(0, mid[1] + (y - mid[1]) * k), cz + (z - mid[0]) * k]);
  loft(b, white, [ring(-X, 0.9), ring(-X + 0.004, 0.975), ring(-X + 0.012, 1), ring(X - 0.012, 1), ring(X - 0.004, 0.975), ring(X, 0.9)], { start: true, end: true, crease: 38 }); b.occluder([-X, 0, cz - 0.05], [X, 0.08, cz + 0.05]);
  // The seam of its lid, the slot below and two buttons on the slope.
  b.place([0, 0.063, cz + 0.0382], 0, () => {
    b.quad(gray, [-X + 0.013, 0.0172, 0.0006], [W - 0.026, 0, 0], [0, 0.0022, 0], LOOSE);
    for (const [x, r, c] of [[0.108, 0.0088, '#8fa7b8'], [0.082, 0.0055, '#8b8f90']] as const) b.place([x, -0.002, 0], 0, () => b.lathe(tone(p, c, 'gloss'), [0, 0, 0], [[r, 0], [r * 0.92, 0.0018], [0, 0.0022]], 12), { pitch: 90 });
  }, { pitch: -27.5 });
  b.box(dark, [-0.12, 0.013, cz + 0.045], [0.12, 0.027, cz + 0.0575], LOOSE);
  // The rest stands behind it, with two guides that hold the forms.
  b.place([0, 0.088, cz - 0.026], 0, () => {
    board(b, white, [0, -0.095], 0.246, 0.208, 0.014, -0.0065, 0, { ease: 0.002, corners: 2 });
    for (const s of [-1, 1]) b.box(gray, [s * 0.112 - 0.004, 0, -0.06], [s * 0.112 + 0.004, 0.015, 0.008], { ...LOOSE, bevel: 0.0015 });
    for (let i = 0; i < 3; i++) b.place([vary(random, 0, 0.004), 0.0016 + i * 0.0034, -0.084 - (2 - i) * 0.0055], vary(random, 0, 1.1), () => { page(b, tone(p, ['#e6e2d6', '#ece9df', '#f0ede4'][i]!, 'paper', 'thin'), 0.198, 0.212, (u, v) => 0.0015 * Math.sin(u * 3 + i) * v + 0.024 * Math.pow(Math.max(0, v - 0.55), 2) * (i === 2 ? 1 : 0.4), 4, 5); if (i === 2) form(p, ink, 0.198, 0.0042, -0.08, 0.09); });
  }, { pitch: 72 });
  // Its tray, and the form that has come out onto it.
  b.place([0, 0, 0.086], 0, () => { board(b, white, [0, 0], 0.25, 0.108, 0.01, 0, 0.008, { ease: 0.0025, corners: 2, bottom: false }); board(b, gray, [0, 0.0], 0.226, 0.09, 0.006, 0.007, 0.0086, { ease: 0.0006, corners: 1, bottom: false, bake: false }); });
  b.place([0.004, 0.0098, 0.084], -2.5, () => { page(b, tone(p, '#efece3', 'paper', 'thin'), 0.198, 0.122, (u, v) => 0.0035 + 0.003 * v * v + 0.0008 * Math.sin(u * 4), 4, 5); form(p, ink, 0.198, 0.0062, -0.03, 0.055); });
  if (n) for (let i = 0; i < 3; i++) b.box(dark, [-X + 0.022 + i * 0.012, 0.0004, cz + 0.05], [-X + 0.028 + i * 0.012, 0.003, cz + 0.054], LOOSE);
};

const handlebar: Build = (p) => {
  const { b } = p, oak = tone(p, '#b48a58', 'oak'), alu = tone(p, '#3a3e42', 'aluminium'), rubber = p.paint(RUBBER), black = p.paint(BLACK), n = fine(b), y = 0.172;
  board(b, oak, [0, -0.012], 0.19, 0.15, 0.014, 0, 0.02, { ease: 0.004, corners: 3, bottom: false });
  b.box(oak, [-0.021, 0.019, -0.05], [0.021, y - 0.012, -0.008], { bevel: 0.004 }); b.box(oak, [-0.046, 0.019, -0.052], [0.046, 0.045, -0.006], { bevel: 0.004 });
  const path: Vec3[] = [[-0.12, y + 0.006, -0.044], [-0.05, y, -0.028], [0.05, y, -0.028], [0.12, y + 0.006, -0.044]];
  b.tube(alu, path, 0.0112, { segments: 9, smooth: 2, caps: false }); b.cylinder(alu, [-0.027, y, -0.028], [0.027, y, -0.028], 0.0185, { segments: 10, bevel: 0.003 });
  for (const s of [-1, 1]) {
    const outer: Vec3 = [s * 0.2065, y + 0.004, -0.0765], inner: Vec3 = [s * 0.102, y + 0.0058, -0.038], count = n ? 6 : 3;
    // Grips ribbed around, with a collar at each end; the levers' clamps sit inside them.
    b.along(outer, inner, (l) => b.lathe(rubber, [0, 0, 0], [[0, 0], [0.0172, 0], [0.0182, 0.007], ...Array.from({ length: count }, (_, i): Vec2[] => { const a = 0.01 + (l - 0.02) * i / count, c = (l - 0.02) / count; return [[0.0146, a], [0.0168, a + c * 0.45]]; }).flat(), [0.0182, l - 0.007], [0.0178, l], [0.0115, l]], n ? 10 : 14, 34));
    b.along([s * 0.098, y + 0.0055, -0.0375], [s * 0.078, y + 0.004, -0.0325], (l) => rod(b, black, [0, 0, 0], [0, l, 0], 0.0155, 9));
    b.tube(alu, [[s * 0.087, y + 0.002, -0.018], [s * 0.104, y - 0.004, 0.012], [s * 0.14, y - 0.01, 0.01], [s * 0.19, y - 0.013, -0.016]], 0.0058, { segments: 5, smooth: 2 });
  }
  // The display leans back a little on its clamp, the leaf on the case below its glass.
  b.box(black, [-0.018, y + 0.006, -0.03], [0.018, y + 0.03, -0.004], { ...LOOSE, bevel: n ? 0.003 : 0 });
  b.place([0, y + 0.03, 0.006], 0, () => {
    slab(b, tone(p, '#303437'), roundRect(0.1, 0.1, 0.017, n ? 4 : 2), -0.01, 0.009, { bevel: 0.004, bottom: true });
    b.prism(tone(p, '#0f1314', 'gloss'), roundRect(0.086, 0.057, 0.008, n ? 3 : 1).map(([x, z]): Vec2 => [x, z - 0.0145]), 0.008, 0.0098, { bake: false });
    b.place([0.0015, 0, 0.0315], 26, () => {
      const half = (s: 1 | -1): Vec3[] => Array.from({ length: 8 }, (_, i): Vec3 => { const t = i / 7; return [(t - 0.5) * 0.034, 0.0096, s * 0.0102 * Math.sin(Math.PI * Math.pow(t, 0.8))]; });
      b.polygon(tone(p, '#46a04d', 'leaf'), [...half(1), ...half(-1).reverse().slice(1, -1)], { bake: false }); mark(b, tone(p, '#1f5a2b', 'leaf'), -0.003, 0, 0.034, 0.002, 0.0099);
    });
  }, { pitch: 64 });
};

const computers: Build = (p) => {
  const { b } = p, n = fine(b), body = tone(p, p.item.color ?? '#8f9496', 'aluminium'), face = tone(p, '#5b6064'), dark = p.paint(BLACK), white = tone(p, '#e3e0d7'), W = 0.07, H = 0.196, D = 0.17;
  const X = [-0.066, 0.07], socket = (x: number): Vec3 => [x + 0.004, 0.052, D / 2 - 0.02];
  X.forEach((x, k) => b.place([x, 0, -0.02], k ? -2 : 2, () => {
    b.box(p.paint(RUBBER), [-W / 2 + 0.008, 0, -D / 2 + 0.01], [W / 2 - 0.008, 0.005, D / 2 - 0.01], LOOSE);
    shell(b, body, [[-0.0, 0.93], [0.004, 1]].flatMap(([y, s]) => [{ y: 0.004 + y!, x: W / 2 * s!, z: D / 2 * (0.95 + 0.05 * s!), n: 9 }]).concat([{ y: H - 0.006, x: W / 2, z: D / 2, n: 9 }, { y: H - 0.0015, x: W / 2 * 0.965, z: D / 2 * 0.985, n: 9 }, { y: H, x: W / 2 * 0.88, z: D / 2 * 0.95, n: 9 }, { y: H, x: 0.0005, z: 0.0005, n: 2 }]), 28);
    plate(b, face, roundRect(W - 0.014, H - 0.022, 0.008, n ? 3 : 1).map(([a, c]): Vec2 => [a, H / 2 + 0.002 - c]), D / 2 - 0.004, D / 2 + 0.0012, 0.0008);
    for (const [y, w, h] of [[0.052, 0.013, 0.0066], [0.072, 0.0145, 0.0066], [0.0865, 0.0145, 0.0066]] as const) b.quad(dark, [0.004 - w / 2, y - h / 2, D / 2 + 0.0016], [w, 0, 0], [0, h, 0], LOOSE);
    b.place([0.004, H - 0.032, D / 2 + 0.0012], 0, () => { b.lathe(body, [0, 0, 0], [[0.0085, 0], [0.008, 0.0014], [0, 0.0014]], 14); b.lathe(tone(p, '#dfe8ea', 'gloss', 'led'), [0, 0, 0.0155], [[0.0021, 0], [0, 0.0006]], 6); }, { pitch: 90 });
    for (let i = 0; i < (n ? 11 : 6); i++) { const t = i / (n ? 10 : 5); b.quad(dark, [-W / 2 * 0.62, 0.108 + t * 0.036, D / 2 + 0.0016], [W * 0.3 + 0.022, 0, 0], [0, 0.002, 0], LOOSE); }
    for (const s of [-1, 1]) for (let i = 0; i < (n ? 9 : 5); i++) b.quad(dark, [s * (W / 2 + 0.0002), 0.03 + i * (n ? 0.0095 : 0.017), s * 0.045], [0, 0, -s * 0.09], [0, 0.0032, 0], LOOSE);
    b.occluder([-W / 2, 0, -D / 2], [W / 2, H, D / 2]);
  }));
  const [l, r] = X.map(socket) as [Vec3, Vec3], out = 0.004;
  for (const [at, s] of [[l, 1], [r, -1]] as const) b.place([at[0], at[1], at[2] + out - 0.002], s * 2, () => { b.box(white, [-0.0062, -0.0042, 0], [0.0062, 0.0042, 0.019], { ...LOOSE, bevel: n ? 0.0015 : 0 }); b.cylinder(white, [0, 0, 0.019], [0, 0, 0.027], 0.0036, { top: 0.0028, segments: 7, bevel: 0 }); });
  cable(b, white, [[l[0], l[1], l[2] + 0.026], [l[0] + 0.006, l[1] - 0.01, l[2] + 0.045], [l[0] + 0.036, 0.008, l[2] + 0.062], [(l[0] + r[0]) / 2, 0.0034, l[2] + 0.07], [r[0] - 0.036, 0.008, r[2] + 0.062], [r[0] - 0.006, r[1] - 0.01, r[2] + 0.045], [r[0], r[1], r[2] + 0.026]], 0.0028, n ? 4 : 5);
};

const windMeter: Build = (p) => {
  const { b } = p, shellColor = tone(p, p.item.color ?? '#d9b23c'), black = p.paint(BLACK), steel = p.paint(STEEL), soft = tone(p, '#34383b', 'rubber'), n = fine(b);
  b.lathe(soft, [0, 0, 0], [[0.052, 0], [0.054, 0.004], [0.05, 0.011], [0.02, 0.0155], [0.0155, 0.024]], 24, 50); b.occluder([-0.035, 0, -0.035], [0.035, 0.012, 0.035]);
  // A flat body that swells at the hand, dark glass above two blank keys.
  const at = (y: number, x: number, z: number, m = 4): { y: number; x: number; z: number; n: number } => ({ y, x, z, n: m });
  shell(b, soft, [at(0.02, 0.018, 0.0115), at(0.028, 0.0225, 0.0145), at(0.07, 0.0225, 0.015), at(0.0985, 0.0262, 0.0155)], 20);
  shell(b, shellColor, [at(0.0985, 0.0262, 0.0156), at(0.112, 0.0285, 0.0158), at(0.158, 0.0285, 0.0158), at(0.17, 0.025, 0.0145), at(0.177, 0.0125, 0.0095, 3)], 20);
  plate(b, black, roundRect(0.046, 0.041, 0.006, n ? 3 : 1).map(([x, z]): Vec2 => [x, 0.139 - z]), 0.0145, 0.0172, 0.001); plate(b, tone(p, GLASS, 'gloss'), roundRect(0.039, 0.033, 0.004, 1).map(([x, z]): Vec2 => [x, 0.139 - z]), 0.016, 0.0176);
  for (const x of [-0.0105, 0.0105]) b.box(tone(p, '#7d8386', 'rubber'), [x - 0.007, 0.0835, 0.012], [x + 0.007, 0.0925, 0.0172], { ...LOOSE, bevel: 0.002 });
  for (let i = 0; i < 4; i++) b.box(black, [-0.015, 0.036 + i * 0.0095, 0.012], [0.015, 0.0395 + i * 0.0095, 0.0163], { ...LOOSE, skip: ['N'] });
  // Three half spheres on their arms, each open the way the next one turns from.
  rod(b, steel, [0, 0.174, 0], [0, 0.216, 0], 0.0042, 8); b.lathe(black, [0, 0.212, 0], [[0.0085, 0], [0.0115, 0.002], [0.0115, 0.014], [0.0085, 0.018], [0, 0.019]], 12);
  const cup = tone(p, '#2c2e31', 'gloss', 'thin');
  for (let i = 0; i < 3; i++) b.place([0, 0.2215, 0], i * 120 + 24, () => {
    rod(b, steel, [0.009, 0, 0], [0.05, 0, 0], 0.0026, 6);
    b.place([0.063, 0, 0.004], 0, () => b.lathe(cup, [0, 0, 0], n ? [[0, -0.0205], [0.0105, -0.018], [0.0185, -0.0095], [0.0212, 0.0008]] : [[0, -0.0205], [0.015, -0.0145], [0.0212, 0.0006]], 14, 80), { pitch: 90 });
  });
};

/** How the steering unit is turned on its cloth, in degrees. */
const TURN = 38;
const steering: Build = (p) => {
  const { b } = p, alloy = p.paint(ALLOY), steel = p.paint(STEEL), black = tone(p, '#26282b'), n = fine(b), top = rag(p, tone(p, '#969a9b', 'cotton'), [0, 0.004], 0.4, 0.272, { turn: -4, layers: 2, thick: 0.0065 }), r = 0.058, w = 0.046, y = top + r - 0.0015, crown = y + 0.082;
  b.place([-0.07, 0, -0.012], TURN, () => {
    if (n) b.place([0, y, 0], 0, () => {
      // Seen from close by: two rows of separate blocks on a smooth tire, a dished hub on both sides.
      const rubber = p.paint(RUBBER), base = r * 0.9, hub = r * 0.56;
      b.place([0, 0, 0], 0, () => b.lathe(rubber, [0, -w / 2, 0], [[hub, 0.002], [base * 0.9, 0], [base, 0.005], [base, w - 0.005], [base * 0.9, w], [hub, w - 0.002]], 17, 40), { roll: 90 });
      for (let i = 0; i < 24; i++) b.place([(i % 2 - 0.5) * 0.0235, 0, 0], 0, () => b.box(rubber, [-0.0098, base - 0.002, -0.0084], [0.0098, r, 0.0084], { ...LOOSE, skip: ['B'] }), { pitch: i * 15 });
      for (const s of [90, -90]) b.place([0, 0, 0], 0, () => b.lathe(steel, [0, w * 0.4, 0], [[hub * 1.04, 0], [hub * 0.8, w * 0.03], [hub * 0.4, -w * 0.09], [0, w * 0.1]], 13, 30), { roll: s });
    }); else knobbly(p, [0, y, 0], r, w, steel);
    for (const s of [-1, 1]) {
      const x = s * 0.0345;
      b.place([x, 0, 0], 90, () => plate(b, alloy, [[-0.0125, y - 0.012], [-0.006, y - 0.0175], [0.006, y - 0.0175], [0.0125, y - 0.012], [0.0165, crown], [-0.0165, crown]], -0.0024, 0.0024, 0, true));
      b.place([x + s * 0.0024, y, 0], 0, () => b.lathe(steel, [0, 0, 0], [[0.0105, 0], [0.0105, 0.0055], [0.0085, 0.0075], [0.0045, 0.0075], [0.0045, 0.012], [0, 0.0125]], 6, 20), { roll: -s * 90 });
      for (const z of [-0.0095, 0.0095]) b.lathe(steel, [x * 0.72, crown + 0.0052, z], [[0.0042, 0], [0.0042, 0.0028], [0, 0.0036]], 8);
    }
    b.box(alloy, [-0.0369, crown - 0.0006, -0.02], [0.0369, crown + 0.0052, 0.02], { ...LOOSE, bevel: n ? 0.0012 : 0 });
    // The motor that turns it: a flange, a ribbed can and a cap where the wires come out.
    b.lathe(steel, [0, crown + 0.005, 0], [[0.0225, 0], [0.0225, 0.005], [0.014, 0.0055]], 14); b.lathe(black, [0, crown + 0.0095, 0], [[0.0202, 0], [0.0202, 0.008], [0.0215, 0.0095], [0.0215, 0.05], [0.0178, 0.0548], [0, 0.0556]], 14, 40); rod(b, steel, [0, crown + 0.064, 0], [0, crown + 0.07, 0], 0.0075, 8);
    b.box(black, [0.015, crown + 0.03, -0.008], [0.0265, crown + 0.044, 0.008], LOOSE);
  });
  const [cx, cz] = turned(TURN, 0.026), exit: Vec3 = [-0.07 + cx, crown + 0.037, -0.012 + cz];
  wires(p, [exit, [exit[0] + 0.034, exit[1] + 0.012, exit[2] - 0.014], [0.05, top + 0.062, -0.028], [0.078, top + 0.008, 0.002], [0.112, top + 0.0055, 0.018], [0.135, top + 0.0058, 0.048]], -58, 0.0024);
};

const buttons: Build = (p) => {
  const { b } = p, walnut = tone(p, p.item.color ?? '#77553c', 'walnut'), n = fine(b), w = 0.4, d = 0.17, low = 0.026, high = 0.086, slope = Math.atan((high - low) / d) * 360 / TAU, dark = p.paint(BLACK), white = tone(p, '#e4e1d8', 'paint');
  // A wedge on edge: its side view runs the length of the board.
  const side: Vec2[] = [[-d / 2, 0], [-d / 2, high - 0.003], [-d / 2 + 0.003, high], [d / 2 - 0.003, low], [d / 2, low - 0.004], [d / 2, 0]], ring = (x: number, k: number): Vec3[] => side.map(([z, y]): Vec3 => [x, Math.max(0, y - k), z - Math.sign(z) * k]);
  loft(b, walnut, [ring(-w / 2, 0.003), ring(-w / 2 + 0.003, 0), ring(w / 2 - 0.003, 0), ring(w / 2, 0.003)], { start: true, end: true, crease: 30 }); b.occluder([-w / 2, 0, -d / 2], [w / 2, 0.045, d / 2]);
  b.place([0, (low + high) / 2 + 0.0002, 0], 0, () => {
    for (const [i, color] of ['#9da2a4', '#dfb23a', '#b9382d'].entries()) {
      const x = (i - 1) * 0.132;
      b.lathe(tone(p, '#2e3134', 'gloss'), [x, 0, 0], [[0.0435, 0], [0.0415, 0.0065], [0.036, 0.0085], [0.0355, 0.004]], n ? 26 : 28, 40);
      b.lathe(tone(p, color, 'gloss'), [x, 0, 0], [[0.0345, 0.003], [0.034, 0.0165], [0.0275, 0.0228], [0, 0.0268]], n ? 26 : 28, 50);
    }
    for (const x of [-0.066, 0.066]) { mark(b, white, x - 0.0045, 0, 0.021, 0.0032, 0.0006); b.polygon(white, [[x + 0.0155, 0.0006, 0], [x + 0.0035, 0.0006, -0.0075], [x + 0.0065, 0.0006, 0], [x + 0.0035, 0.0006, 0.0075]], { bake: false }); }
    for (const x of [-1, 1]) for (const z of [-0.07, 0.07]) b.lathe(p.paint(STEEL), [x * (w / 2 - 0.013), 0, z], [[0.0045, 0], [0.0036, 0.0014], [0, 0.0018]], 8);
  }, { pitch: slope });
  b.tube(dark, [[0.08, 0.02, -d / 2 + 0.004], [0.084, 0.012, -d / 2 - 0.02], [0.11, 0.0035, -d / 2 - 0.04], [0.15, 0.0035, -d / 2 - 0.05]], 0.0035, { segments: 6, smooth: 3 });
};

const gauges: Build = (p) => {
  const { b } = p, oak = tone(p, '#9c6f45', 'oak'), brass = p.paint({ finish: 'brass', color: '#b9924e' }), r = 0.0815, n = fine(b);
  board(b, oak, [0, 0.005], 0.386, 0.125, 0.012, 0, 0.022, { ease: 0.004, corners: 3, bottom: false }); b.occluder([-0.17, 0, -0.05], [0.17, 0.02, 0.06]);
  b.place([0, 0.02, -0.012], 0, () => {
    // An upright board with two round shoulders carries them.
    const arc = n ? 15 : 7, lobe = (cx: number): Vec2[] => Array.from({ length: arc + 1 }, (_, i): Vec2 => { const a = Math.PI * i / arc; return [cx + Math.cos(a) * 0.093, 0.108 + Math.sin(a) * 0.093]; });
    plate(b, oak, [[0.186, 0], ...lobe(0.0935), ...lobe(-0.0935).map(([x, y], i): Vec2 => [i === 0 ? 0 : x, i === 0 ? 0.118 : y]), [-0.186, 0]], -0.0125, 0.0085, 0.003);
    for (const [x, at] of [[-0.0935, 0.75], [0.0935, 0.09]] as const) b.place([x, 0.106, 0.0085], 0, () => gauge(p, r, at, { rim: brass, ticks: n ? 20 : 10 }), { pitch: 90 });
  }, { pitch: -9 });
};

const batteries: Build = (p) => {
  const { b } = p, n = fine(b), dark = tone(p, '#232527'), label = tone(p, '#e6e3da', 'paper'), chrome = p.paint(CHROME), H = 0.206, W = 0.074, D = 0.212;
  for (const [i, color, x, z, turn] of [[0, '#34373a', -0.104, 0.002, 4], [1, '#9a9fa1', 0.002, -0.004, -1], [2, '#4c8558', 0.107, 0.004, -5]] as const) b.place([x, 0, z], turn, () => {
    const body = tone(p, color), side = roundRect(D, H, 0.02, n ? 3 : 2).map(([a, c]): Vec2 => [a, H / 2 - c]), ring = (q: number, k: number): Vec3[] => side.map(([a, y]): Vec3 => [q, H / 2 + (y - H / 2) * (1 - k * 2 / H), a * (1 - k * 2 / D)]);
    // Two half shells with a dark seam around, like the cover of a book.
    loft(b, body, [ring(-W / 2, 0.007), ring(-W / 2 + 0.0055, 0), ring(W / 2 - 0.0055, 0), ring(W / 2, 0.007)].map((r) => [...r].reverse()), { start: true, end: true, crease: 50 }); b.occluder([-W / 2, 0, -D / 2], [W / 2, H, D / 2]);
    b.quad(dark, [-0.0215, H - 0.0385, D / 2 + 0.0004], [0.044, 0, 0], [0, 0.0085, 0], LOOSE); b.quad(dark, [-0.0014, H + 0.0004, D / 2 - 0.02], [0.0028, 0, 0], [0, 0, -D + 0.04], LOOSE);
    b.sweep(i ? dark : tone(p, '#54585b'), strap(b, 0.026, 0.0095), [[0, H - 0.004, -0.072], [0, H + 0.022, -0.06], [0, H + 0.0305, -0.042], [0, H + 0.0305, 0.042], [0, H + 0.022, 0.06], [0, H - 0.004, 0.072]], { up: [1, 0, 0] });
    if (i < 2) b.quad(label, [-0.027, 0.086, D / 2 + 0.0009], [0.054, 0, 0], [0, 0.066, 0], LOOSE);
    // Lock, contacts and the row of charge lights on the narrow front.
    b.box(dark, [-0.022, 0.022, D / 2 - 0.002], [0.022, 0.056, D / 2 + 0.0024], { ...LOOSE, bevel: n ? 0.0015 : 0 });
    for (let k = 0; k < 4; k++) b.quad(tone(p, '#c49a4c', 'brass'), [-0.0155 + k * 0.0085, 0.028, D / 2 + 0.0027], [0.0045, 0, 0], [0, 0.011, 0], LOOSE);
    b.place([0, 0.0485, D / 2 + 0.0024], 0, () => { b.lathe(chrome, [0, 0, 0], [[0.0052, 0], [0.0048, 0.0014], [0, 0.0016]], 9); mark(b, dark, 0, 0, 0.002, 0.005, 0.0019); }, { pitch: 90 });
    for (let k = 0; k < 4; k++) b.quad(tone(p, k < 3 ? GREEN : '#4c5250', 'gloss', k < 3 ? 'led' : 'surface'), [-0.0175 + k * 0.0096, H - 0.036, D / 2 + 0.0008], [0.006, 0, 0], [0, 0.0035, 0], LOOSE);
  });
};

export const equipment: PieceSet = {
  'desk-device': { size: [0.42, 0.3, 0.3], mount: 'top', build: variants([laptops, scope, telephone, scanner, handlebar, computers, windMeter, steering, buttons, gauges, batteries]) },
  'workshop-gear': { size: [0.62, 1.2, 0.5], mount: 'floor', build: workshopGear },
  'wall-boiler': { size: [0.44, 0.76, 0.34], mount: 'wall', mountY: 1.0, build: boiler },
  hardware: { size: [0.36, 0.14, 0.26], mount: 'top', build: hardware },
};
