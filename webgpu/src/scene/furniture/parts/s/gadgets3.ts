import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { ALLOY, BLACK, BRASS, CHROME, LOOSE, STEEL, TAU } from '../o/common';
import { GLASS, GRAY, WHITE, block, dot, facing, knob, patch, plastic, shell, strap, told, under } from './gadgets2';

/** A round reading lens in a brass rim, resting on the far side of its rim and on its handle. */
function magnifier(p: Piece): void {
  const { b } = p, brass = p.paint(BRASS);
  b.place([-0.041, 0.00565, -0.026], -37, () => {
    b.lathe(brass, [0, 0, 0], [[0.0382, -0.0045], [0.0425, -0.0026], [0.0425, 0.0026], [0.0382, 0.0045], [0.0372, 0], [0.0382, -0.0045]], 28, 80);
    b.lathe(p.paint(plastic('#dce8ea', 'gloss'), 'glass'), [0, 0, 0], [[0.0378, 0.0006], [0.02, 0.0033], [0, 0.0043]], 28, 60);
    b.along([0.0415, 0, 0], [0.1545, 0, 0], () => {
      b.lathe(brass, [0, 0, 0], [[0.0042, 0], [0.0042, 0.007], [0.0066, 0.0095], [0.0068, 0.0195], [0.0052, 0.0215]], 10);
      b.lathe(p.paint(plastic('#7a4526', 'cherry')), [0, 0, 0], [[0.0055, 0.02], [0.0079, 0.026], [0.0064, 0.035], [0.0091, 0.06], [0.0094, 0.084], [0.0077, 0.104], [0.005, 0.111], [0, 0.113]], 12, 50);
    });
  }, { roll: 1.72 });
}

/** The outline of a lens around its middle, counter-clockwise from the front, `square` 2 for an ellipse and more for a boxy one, wider toward the top by `flare`. */
const lens = (n: number, rx: number, ry: number, square: number, flare = 0): Vec2[] => Array.from({ length: n }, (_, i): Vec2 => { const a = i / n * TAU, bent = (v: number): number => Math.sign(v) * Math.pow(Math.abs(v), 2 / square), y = bent(Math.sin(a)); return [bent(Math.cos(a)) * rx * (1 + flare * y), y * ry]; });
/** Glasses curve around the face. */
const wrap = (x: number, z: number): number => z - 2.6 * x * x;

function reading(p: Piece): void {
  const { b } = p, gold = p.paint(BRASS), z = 0.057, n = b.segments(18, 9), at = ([x, y]: Vec2, s: number): Vec3 => [s * 0.0335 + x, 0.0222 + y, wrap(s * 0.0335 + x, z)];
  for (const s of [-1, 1]) {
    const ring = lens(n, 0.0255, 0.0208, 2.5).map((q) => at(q, s));
    b.tube(gold, ring, 0.0013, { segments: 5, closed: true }); b.polygon(p.paint(plastic('#dfe8ea', 'gloss'), 'glass'), ring, LOOSE);
    b.tube(gold, [[s * 0.0585, 0.0305, wrap(0.0585, z)], [s * 0.0655, 0.0315, 0.0435], [s * 0.067, 0.0315, 0.02], [s * 0.0665, 0.0295, -0.034]], 0.0013, { segments: 5, caps: false });
    b.tube(p.paint(plastic('#5e3b22', 'gloss')), [[s * 0.0665, 0.0296, -0.03], [s * 0.0655, 0.0235, -0.055], [s * 0.062, 0.0026, -0.073]], 0.0023, { segments: 5, smooth: 2 });
    b.place([s * 0.0088, 0.0165, z - 0.0055], 0, () => b.lathe(p.paint(WHITE), [0, 0, 0], [[0.0028, 0], [0.0025, 0.0012], [0, 0.0016]], 6), { roll: s * 65 });
    b.tube(gold, [[s * 0.0095, 0.023, z - 0.001], [s * 0.0092, 0.0185, z - 0.0045]], 0.0008, { segments: 5, caps: false });
  }
  b.tube(gold, [[-0.0088, 0.0262, z], [0, 0.0305, z + 0.0014], [0.0088, 0.0262, z]], 0.0013, { segments: 5, smooth: 2, caps: false });
}

function sunglasses(p: Piece): void {
  const { b } = p, skin = plastic('#17181a', 'gloss'), z = 0.056, n = b.segments(20, 10);
  for (const s of [-1, 1]) {
    const inner = lens(n, 0.0252, 0.0205, 2.8, 0.09), at = (i: number, out: number, deep: number): Vec3 => { const [x, y] = inner[i % n]!, l = Math.hypot(x, y), k = 1 + out * (y > 0 ? 1.35 : 0.85) / l, u = s * 0.0355 + x * k; return [u, 0.0256 + y * k, wrap(u, z) - deep]; };
    b.grid(p.paint(skin, 'thin'), n / b.quality, 4 / b.quality, (u, v) => at(Math.round(u * n), [0.0052, 0.0058, 0.0046, 0.0006, 0][Math.round(v * 4)]!, [0.0046, 0.0008, 0, 0.0003, 0.003][Math.round(v * 4)]!), { closed: true });
    b.grid(p.paint(plastic('#1d1a1a', 'gloss'), 'thin'), n / b.quality, 2 / b.quality, (u, v) => { const [x, y] = inner[Math.round(u * n) % n]!, k = 1.03 - Math.round(v * 2) * 0.515, q = s * 0.0355 + x * k; return [q, 0.0256 + y * k, wrap(q, z) - 0.0012 - 0.0014 * k * k]; }, { closed: true });
    strap(p, skin, [[s * 0.0615, 0.038, wrap(0.0615, z) - 0.0024], [s * 0.0695, 0.038, 0.0405], [s * 0.0715, 0.0375, 0.03], [s * 0.0715, 0.0355, -0.022], [s * 0.069, 0.026, -0.051], [s * 0.064, 0.0065, -0.0702]], 0.0105, 0.0038, { spans: 2 });
    b.quad(p.paint(ALLOY), [s * 0.063 - 0.002, 0.0415, wrap(0.063, z) + 0.0006], [0.004, 0, 0], [0, 0.0022, 0], LOOSE);
  }
  strap(p, skin, [[-0.0085, 0.0335, z - 0.0026], [-0.0035, 0.0355, z - 0.0018], [0.0035, 0.0355, z - 0.0018], [0.0085, 0.0335, z - 0.0026]], 0.0085, 0.0038, { spans: 1 });
}

function goggles(p: Piece): void {
  const { b } = p, blue = plastic('#2c6ca6', 'gloss'), soft = p.paint(plastic('#5d9cc6', 'rubber'), 'thin'), n = b.segments(16, 9);
  b.place([0, 0.0272, 0.036], 0, () => {
    for (const s of [-1, 1]) b.place([s * 0.0335, 0, 0], s * 9, () => {
      const oval = lens(n, 1, 1, 2.3), rows = (brush: Brush, table: readonly Vec3[]): void => b.grid(brush, n / b.quality, (table.length - 1) / b.quality, (u, v) => { const [x, y] = oval[Math.round(u * n) % n]!, [rx, ry, z] = table[Math.round(v * (table.length - 1))]!; return [x * rx, y * ry, z]; }, { closed: true });
      rows(soft, [[0.0265, 0.02, -0.0215], [0.031, 0.0245, -0.0185], [0.0275, 0.021, -0.008]]);
      rows(p.paint(blue), [[0.0285, 0.022, -0.009], [0.0285, 0.022, 0.0], [0.026, 0.0195, 0.0025], [0.0245, 0.018, 0.0015]]);
      rows(p.paint(plastic('#1b3f68', 'gloss'), 'thin'), [[0.0246, 0.0181, 0.0014], [0.014, 0.0105, 0.0045], [0, 0, 0.0055]]);
      block(p, blue, [s * 0.0303 - 0.004, -0.006, -0.011], [s * 0.0303 + 0.004, 0.006, -0.004], 0.002);
    });
    strap(p, blue, [[-0.0075, 0.001, -0.003], [0, 0.0025, 0.001], [0.0075, 0.001, -0.003]], 0.008, 0.004, { spans: 1 });
  }, { pitch: -8 });
  strap(p, plastic('#d9702a', 'rubber'), [[0.0665, 0.026, 0.029], [0.079, 0.0215, 0.006], [0.076, 0.0125, -0.028], [0.05, 0.0085, -0.056], [0.012, 0.0078, -0.052], [-0.022, 0.0078, -0.061], [-0.06, 0.0085, -0.05], [-0.079, 0.0125, -0.018], [-0.0785, 0.0215, 0.006], [-0.0665, 0.026, 0.029]], 0.0145, 0.0022, { spans: 2 });
}

function compact(p: Piece): void {
  const { b } = p, silver = p.paint(STEEL), dark = p.paint(BLACK), x = -0.011, z = -0.021;
  shell(p, plastic('#25262a'), [x, z], 0.104, 0.032, 0.013, [[0.0015, 0], [0, 0.0015], [0, 0.0605], [0.0022, 0.0632]]);
  shell(p, plastic('#1d1d1f', 'leather'), [x, z], 0.1054, 0.0334, 0.0137, [[0, 0.0098], [0, 0.0432]], { lid: null });
  knob(p, STEEL, [x - 0.031, 0.063, z], 0.0088, 0.0055, 14); knob(p, CHROME, [x - 0.0105, 0.063, z + 0.002], 0.0062, 0.004); block(p, BLACK, [x + 0.008, 0.0615, z - 0.008], [x + 0.03, 0.0675, z + 0.008], 0.0014);
  facing(p, [x + 0.004, 0.0295, z + 0.0162], () => {
    b.lathe(silver, [0, 0, 0], [[0.0262, 0], [0.0262, 0.0045], [0.0232, 0.0055]], 18); b.lathe(dark, [0, 0, 0], [[0.0232, 0.005], [0.0232, 0.0185]], 18); b.lathe(silver, [0, 0, 0], [[0.0232, 0.0185], [0.0218, 0.0212], [0.0178, 0.0205]], 18);
    b.lathe(dark, [0, 0, 0], [[0.0178, 0.0205], [0.0118, 0.0145]], 14); b.lathe(p.paint(plastic('#262b48', 'gloss')), [0, 0, 0], [[0.0118, 0.0145], [0.007, 0.0163], [0, 0.017]], 14, 60);
  });
  facing(p, [x, 0.052, z + 0.0164], () => { patch(p, plastic('#d5d8d6', 'gloss'), [-0.034, 0.0006, 0], 0.017, 0.0085, 0.002); patch(p, GLASS, [0.033, 0.0006, 0], 0.014, 0.0085, 0.0015); dot(p, plastic('#c9b26a', 'gloss'), [0.017, 0.0006, 0], 0.0022); });
  b.quad(p.paint(GRAY), [x + 0.0335, 0.011, z - 0.017], [-0.059, 0, 0], [0, 0.04, 0], LOOSE); b.quad(p.paint(GLASS), [x + 0.032, 0.0125, z - 0.0175], [-0.056, 0, 0], [0, 0.037, 0], LOOSE);
  b.tube(p.paint(BLACK), [[x + 0.051, 0.0445, z], [x + 0.0585, 0.038, z + 0.004], [0.0575, 0.014, z + 0.014], [0.0555, 0.0034, 0.004]], 0.0013, { segments: 5, caps: false }); block(p, BLACK, [0.0525, 0.001, 0.001], [0.0585, 0.0075, 0.0105], 0.001);
  strap(p, plastic('#2f3033', 'canvas'), [[0.0555, 0.0042, 0.009], [0.0625, 0.0042, 0.021], [0.0595, 0.0042, 0.035], [0.044, 0.0042, 0.0415], [0.0275, 0.0042, 0.037], [0.0245, 0.0042, 0.027], [0.037, 0.0042, 0.019], [0.0545, 0.0042, 0.0095]], 0.0075, 0.0016, { spans: 2 });
}

function camcorder(p: Piece): void {
  const { b } = p, silver = plastic('#94989c', 'aluminium'), x = -0.03;
  facing(p, [x, 0.031, -0.0385], () => {
    shell(p, silver, [0, 0], 0.05, 0.062, 0.021, [[0.012, 0.0045], [0.003, 0.008], [0, 0.015], [0, 0.0555], [0.002, 0.063], [0.0065, 0.0665]], { corners: 4, lid: BLACK }); under(p, silver, [0, 0.0048, 0], 0.0275, 0.0395, 0.0095);
    b.lathe(p.paint(STEEL), [0, 0.066, -0.0065], [[0.0185, 0], [0.0185, 0.0085], [0.0142, 0.0085]], 18); b.lathe(p.paint(BLACK), [0, 0.066, -0.0065], [[0.0142, 0.0085], [0.0098, 0.0035]], 14); b.lathe(p.paint(plastic('#262b48', 'gloss')), [0, 0.066, -0.0065], [[0.0098, 0.0035], [0.0058, 0.0049], [0, 0.0055]], 14, 60);
    b.box(p.paint(BLACK), [-0.0135, -0.001, -0.004], [0.0135, 0.006, 0.021], { ...LOOSE, skip: ['T'], bevel: b.quality < 0.7 ? 0 : 0.002 }); if (b.quality > 0.7) b.box(p.paint(BLACK), [-0.008, -0.001, -0.021], [0.008, 0.01, -0.008], { ...LOOSE, skip: ['T'], bevel: 0.002 });
  });
  block(p, silver, [x + 0.022, 0.0085, 0.012], [x + 0.0305, 0.054, 0.0215], 0.0025);
  b.place([x + 0.0315, 0.0313, 0.0165], 14, () => facing(p, [0.0315, 0, 0], () => { shell(p, silver, [0, 0], 0.062, 0.046, 0.005, [[0.002, -0.004], [0, -0.002], [0, 0.0025], [0.0015, 0.004]]); shell(p, GLASS, [0, 0], 0.055, 0.0385, 0.003, [[0, 0.0038], [0.0006, 0.0048]], { corners: 2 }); under(p, silver, [0, -0.004, 0], 0.058, 0.042, 0.003); }));
  strap(p, plastic('#1e1f21', 'canvas'), [[x - 0.0235, 0.0295, 0.021], [x - 0.0315, 0.0295, 0.013], [x - 0.0345, 0.0285, -0.006], [x - 0.0315, 0.0275, -0.024], [x - 0.0215, 0.0275, -0.033]], 0.024, 0.0034, { spans: 2 });
  block(p, GRAY, [x - 0.012, 0.061, -0.012], [x + 0.008, 0.064, -0.004]);
}

/** Strokes around a dial that faces +Y, `long` at every fifth. */
function strokes(p: Piece, brush: Brush, y: number, r: number, count: number, wide: number, short: number, long: number): void {
  for (let i = 0; i < count; i++) { const a = i / count * TAU, c = Math.cos(a), s = Math.sin(a), major = i % 5 === 0, l = major ? long : short, w = major ? wide * 1.7 : wide; p.b.quad(brush, [c * (r - l) + s * w / 2, y, s * (r - l) - c * w / 2], [-s * w, 0, c * w], [c * l, 0, s * l], LOOSE); }
}

function stopwatch(p: Piece): void {
  const { b } = p, steel = p.paint(STEEL), ink = p.paint(plastic('#2b2d30')), z = 0.0085, turn = p.random() * 360;
  b.place([0, 0, z], 12, () => {
    b.lathe(steel, [0, 0, 0], [[0.0375, 0], [0.0412, 0.0055], [0.0412, 0.012], [0.0385, 0.0165], [0.0365, 0.0178], [0.0352, 0.0155]], 28, 50);
    b.lathe(p.paint(plastic('#efece3', 'paper')), [0, 0.0155, 0], [[0.0354, 0], [0, 0]], 28);
    strokes(p, ink, 0.0159, 0.0332, 60, 0.0007, 0.0028, 0.0052);
    b.place([0, 0.0163, 0], turn, () => { b.polygon(p.paint(plastic('#2e3f63')), [[-0.0009, 0, 0.0085], [0.0009, 0, 0.0085], [0.0004, 0, -0.0315], [-0.0004, 0, -0.0315]], LOOSE); });
    knob(p, BRASS, [0, 0.0155, 0], 0.0026, 0.002);
    b.lathe(p.paint(plastic('#e4ecee', 'gloss'), 'glass'), [0, 0, 0], [[0.0362, 0.0172], [0, 0.0191]], 28, 60);
    for (const [a, r, long] of [[0, 0.0062, 0.0135], [38, 0.0036, 0.009], [-38, 0.0036, 0.009]] as const) b.place([0, 0.0098, 0], a, () => { b.cylinder(steel, [0, 0, -0.039], [0, 0, -0.037 - long], r * 0.55, { segments: 6, bevel: 0, caps: false }); b.cylinder(steel, [0, 0, -0.036 - long], [0, 0, -0.041 - long], r, { segments: 9, bevel: 0 }); });
  });
}

function kitchenTimer(p: Piece): void {
  const { b } = p, white = p.paint(plastic('#e6e3da', 'gloss')), n = b.segments(8, 4), r = 0.043;
  shell(p, plastic('#d9d6cc'), [0, 0.004], 0.074, 0.056, 0.022, [[0.002, 0], [0, 0.002], [0.002, 0.007], [0.011, 0.016]]);
  facing(p, [0, 0.0667, -0.014], () => {
    b.lathe(white, [0, 0, 0], [[0, -0.003], [0.044, 0], [0.055, 0.008], [0.0572, 0.021], [0.052, 0.0325], [0.0485, 0.032], [0.0475, 0.0295]], 26, 60);
    b.lathe(p.paint(plastic('#f0ede5', 'paper')), [0, 0.0295, 0], [[0.0477, 0], [0, 0]], 26);
    b.polygon(p.paint(plastic('#c23b2e', 'paper')), [[0, 0.0299, 0], ...Array.from({ length: n + 1 }, (_, i): Vec3 => { const a = i / n * TAU / 4; return [Math.sin(a) * r * 0.82, 0.0299, -Math.cos(a) * r * 0.82]; }).reverse()], LOOSE);
    strokes(p, p.paint(plastic('#6e7276')), 0.0303, 0.0455, 60, 0.0008, 0.0028, 0.0055);
    b.lathe(white, [0, 0.0295, 0], [[0.0165, 0], [0.0155, 0.011], [0, 0.0125]], 16, 40);
    block(p, plastic('#d2cfc5', 'gloss'), [-0.0032, 0.038, -0.0148], [0.0032, 0.0495, 0.0148], 0.0022);
  }, { pitch: 78 });
}

function hourglass(p: Piece): void {
  const { b } = p, wood = p.paint(plastic('#74492a', 'walnut')), sand = p.paint(plastic('#d8bf90', 'sand')), glass = p.paint(plastic('#dfe9ea', 'gloss'), 'glass'), h = 0.139;
  for (const y of [0, h - 0.013]) b.lathe(wood, [0, y, 0], [...(y ? [[0, 0]] as const : []), [0.043, 0], [0.044, 0.01], [0.041, 0.013], [0, 0.013]], 20, 50);
  for (let i = 0; i < 3; i++) { const a = (i / 3 + 0.08) * TAU; b.lathe(wood, [Math.cos(a) * 0.0355, 0.0125, Math.sin(a) * 0.0355], [[0.0036, 0], [0.0022, 0.018], [0.0043, 0.057], [0.0022, 0.096], [0.0036, 0.114]], 6, 60); }
  const bulb: Vec2[] = [[0.017, 0.013], [0.0268, 0.026], [0.0245, 0.0425], [0.0042, 0.0672], [0.0042, 0.0718], [0.0245, 0.0965], [0.0268, 0.113], [0.017, 0.126]];
  b.lathe(glass, [0, 0, 0], bulb, 15, 60);
  b.lathe(sand, [0, 0, 0], [[0.0165, 0.0135], [0.0248, 0.025], [0, 0.046]], 14, 30); b.lathe(sand, [0, 0, 0], [[0.0026, 0.0705], [0.0215, 0.0938], [0, 0.084]], 14, 30);
  b.cylinder(sand, [0, 0.044, 0], [0, 0.071, 0], 0.0011, { segments: 5, bevel: 0, caps: false });
}

export const glasses = told(magnifier, reading, sunglasses, goggles), camera = told(compact, camcorder), timer = told(stopwatch, kitchenTimer, hourglass);
