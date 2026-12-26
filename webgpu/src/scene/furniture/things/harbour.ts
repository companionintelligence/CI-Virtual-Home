import { length, lerp, subtract, type Surface, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import type { Builders } from './index';
import { between, jitter, pick } from '../parts/d/shapes';
import { blend, board, BRASS, cell, CHROME as CHROMED, cloth, cord, enamel, frame, front, IRON, LOOSE, lying, num, outward, paint, paper, patch, RUBBER, rubbed, screw, sideways, STEEL, str, TAU, texts, wheel, wood, words } from './make';

// What a retired crane driver, a man who draws every visitor and a child with a radio have about them.

const LEATHER = (color: string): Surface => ({ finish: 'leather', color }), GLASS: Surface = { finish: 'gloss', color: '#dfe9e8' };

/** A wheelchair that is ridden all day: light tubes, big wheels that lean in a little, a low back, a net behind it with an oil can. It looks to its front. */
function wheelchair(p: Piece): void {
  const { b, w, h, d } = p, tube = enamel(str(p.item.color, '#2f5f7a')), seat = 0.48, r = 0.3, half = w / 2 - 0.09, back = -d / 2 + 0.17, axle = back + 0.12, toe = d / 2 - 0.06, t = 0.0125;
  for (const s of [-1, 1]) {
    const x = s * (half - 0.05);
    b.tube(p.paint(tube), [[x, h - 0.05, back - 0.05], [x, seat, back], [x, seat - 0.02, back + 0.38], [x * 0.93, seat - 0.12, back + 0.52], [x * 0.8, 0.14, toe - 0.05]], t, { segments: 9, smooth: 4 });
    b.tube(p.paint(tube), [[x, seat - 0.02, axle], [x, r, axle], [x, 0.2, back + 0.36], [x, seat - 0.02, back + 0.4]], t * 0.9, { segments: 8, smooth: 3 });
    b.cylinder(p.paint(RUBBER), [x, h - 0.052, back - 0.05], [x, h - 0.052, back - 0.15], 0.016, { segments: 10 });
    // The big wheel, and the ring one pushes.
    b.place([s * (half + 0.035), r, axle], 0, () => { sideways(b, [0, 0, 0], () => { wheel(p, r, { rim: 0.022, wide: 0.026, hub: 0.022, spokes: 18, surface: { finish: 'rubber', color: '#26282a' }, spoke: 0.0013 }); b.lathe(p.paint(STEEL), [0, 0, 0], [[r - 0.024, 0.011], [r - 0.036, 0.009], [r - 0.036, -0.009], [r - 0.024, -0.011]], 48); b.tube(p.paint(STEEL), Array.from({ length: 36 }, (_, i): Vec3 => [Math.cos(i / 36 * TAU) * (r - 0.03), s * 0.038, Math.sin(i / 36 * TAU) * (r - 0.03)]), 0.008, { segments: 7, closed: true }); }); }, { roll: s * 2.5 });
    b.place([s * (half - 0.06), 0.062, back + 0.46], 0, () => { sideways(b, [0, 0, 0], () => wheel(p, 0.062, { rim: 0.02, wide: 0.026, hub: 0.014, spokes: 5, surface: { finish: 'rubber', color: '#2b2d2f' } })); b.tube(p.paint(STEEL), [[s * 0.02, 0, 0], [s * 0.02, 0.07, 0.01], [0, 0.1, 0.03], [0, seat - 0.115, 0.03]], 0.008, { segments: 7 }); });
    board(p, paint('#1f2224'), [x - 0.022, seat + 0.17, back + 0.03], [x + 0.022, seat + 0.195, back + 0.3], 0.01);
    b.tube(p.paint(tube), [[x, seat + 0.17, back + 0.27], [x, seat - 0.02, back + 0.3]], t * 0.8, { segments: 7 });
  }
  b.cylinder(p.paint(tube), [-half, r, axle], [half, r, axle], 0.013, { segments: 10 });
  b.roundedBox(p.paint(cloth('#2a2d30', 'canvas')), [-half + 0.05, seat - 0.02, back + 0.01], [half - 0.05, seat + 0.05, back + 0.43], 0.022, { puff: 0.012 });
  b.place([0, seat + 0.05, back - 0.012], 0, () => b.roundedBox(p.paint(cloth('#2a2d30', 'canvas')), [-half + 0.055, 0, -0.015], [half - 0.055, 0.33, 0.012], 0.012), { pitch: -6 });
  for (const s of [-1, 1]) b.place([s * 0.085, 0.13, toe - 0.05], 0, () => board(p, STEEL, [-0.075, -0.004, -0.07], [0.075, 0.004, 0.1], 0.004), { pitch: -8 });
  // Behind the back: a net, and in it a can with a long spout.
  b.box(p.paint(cloth('#3a4a45', 'canvas')), [-0.15, seat + 0.04, back - 0.12], [0.15, seat + 0.17, back - 0.04], { bevel: 0.02 });
  b.lathe(p.paint(enamel('#8c2f2a')), [0.05, seat + 0.15, back - 0.08], [[0.034, 0], [0.034, 0.05], [0.012, 0.09], [0.004, 0.1]], 20); cord(p, [[0.05, seat + 0.245, back - 0.08], [0.02, seat + 0.32, back - 0.085], [-0.05, seat + 0.36, back - 0.09]], 0.003, BRASS);
}

/** The seat out of a crane's cab on a base of planks, with a walking stick in an umbrella stand on either hand: her levers. */
function cabSeat(p: Piece): void {
  const { b, w, d } = p, skin = LEATHER(str(p.item.color, '#3f5b48')), worn = blend(str(p.item.color, '#3f5b48'), '#a08a63', 0.45), half = 0.25;
  for (let i = 0; i < 4; i++) board(p, wood('#a27b52', 'pine'), [-0.32, 0.075, -d / 2 + 0.03 + i * 0.165], [0.32, 0.1, -d / 2 + 0.187 + i * 0.165]);
  for (const s of [-1, 1]) board(p, wood('#8b6743', 'pine'), [s * 0.25 - 0.035, 0, -d / 2 + 0.03], [s * 0.25 + 0.035, 0.075, d / 2 - 0.03]);
  const z = -0.06; b.lathe(p.paint(IRON), [0, 0.1, z], [[0.15, 0], [0.15, 0.012], [0.055, 0.03], [0.045, 0.24], [0.13, 0.26], [0.13, 0.275]], 28);
  b.roundedBox(p.paint(skin), [-half, 0.375, z - 0.22], [half, 0.48, z + 0.25], 0.045, { puff: 0.018 });
  b.place([0, 0.46, z - 0.2], 0, () => { b.roundedBox(p.paint(skin), [-half + 0.01, 0, -0.05], [half - 0.01, 0.56, 0.045], 0.045, { puff: 0.02 }); for (const x of [-0.12, 0, 0.12]) b.cylinder(p.paint(LEATHER(blend(str(p.item.color, '#3f5b48'), '#000000', 0.35))), [x, 0.06, 0.063], [x, 0.5, 0.063], 0.0022, { segments: 5 }); rubbed(p, LEATHER(worn), [0.03, 0.3, 0.0665], [0.1, 0, 0], [0, 0.09, 0], { ground: worn }); }, { pitch: -9 });
  rubbed(p, LEATHER(worn), [0, 0.4985, z + 0.05], [0.13, 0, 0], [0, 0, -0.11], { ground: worn });
  // The two levers.
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.115), zs = d / 2 - 0.2, lean = s * 1.5 + jitter(p, 2);
    b.lathe(p.paint(s < 0 ? BRASS : enamel('#3d4a50')), [x, 0, zs], [[0.09, 0], [0.095, 0.01], [0.085, 0.03], [0.1, 0.44], [0.106, 0.455], [0.098, 0.455], [0.082, 0.03], [0, 0.03]], 30);
    b.place([x, 0.03, zs], 0, () => { b.cylinder(p.paint(wood(s < 0 ? '#6b4326' : '#2f2620', 'walnut')), [0, 0, 0], [0, 0.82, 0], 0.0105, { top: 0.0125, segments: 12 }); cord(p, [[0, 0.8, 0], [0, 0.875, 0], [0, 0.91, 0.03], [0, 0.905, 0.075], [0, 0.87, 0.095]], 0.0135, wood(s < 0 ? '#6b4326' : '#2f2620', 'walnut')); b.cylinder(p.paint(STEEL), [0, 0.77, 0], [0, 0.795, 0], 0.0145, { segments: 12 }); }, { roll: -lean, pitch: 4 });
  }
}

/** Naval binoculars on a jointed bracket of brass, screwed to the frame of a window at the eyes of somebody who sits. */
function quayGlasses(p: Piece): void {
  const { b, w, h, d } = p, z0 = -d / 2, y = h * 0.42, mid: Vec3 = [w * 0.1, y, d / 2 - 0.12], skin = LEATHER('#1f2322'), black = enamel('#202425');
  board(p, BRASS, [-w / 2, 0.01, z0], [-w / 2 + 0.05, h - 0.02, z0 + 0.007], 0.002); for (const v of [0.03, h - 0.04]) screw(p, [-w / 2 + 0.025, v, z0 + 0.007], 0.006);
  const elbow: Vec3 = [-w / 2 + 0.03, y - 0.05, z0 + 0.12];
  b.tube(p.paint(BRASS), [[-w / 2 + 0.025, y - 0.05, z0 + 0.004], elbow], 0.009, { segments: 10 }); b.tube(p.paint(BRASS), [elbow, [mid[0], y - 0.05, mid[2]]], 0.008, { segments: 10 });
  for (const [q, r] of [[elbow, 0.017], [[mid[0], y - 0.05, mid[2]], 0.015]] as const) b.cylinder(p.paint(BRASS), [q[0], q[1] - 0.018, q[2]], [q[0], q[1] + 0.02, q[2]], r, { segments: 18 });
  const eye = d / 2, long = 0.17;
  for (const s of [-1, 1]) {
    // The eyepieces look into the room, the wide ends out of it.
    outward(b, [mid[0] + s * 0.034, y + 0.02, eye - long - 0.02], () => {
      b.lathe(p.paint(black), [0, 0, 0], [[0, 0.004], [0.026, 0.004], [0.03, 0], [0.031, 0.02], [0.027, 0.026]], 26); b.lathe(p.paint(skin), [0, 0, 0], [[0.027, 0.026], [0.026, 0.08], [0.031, 0.09], [0.031, 0.128]], 26);
      b.lathe(p.paint(BRASS), [0, 0, 0], [[0.031, 0.128], [0.02, 0.134], [0.0175, 0.15]], 24); b.lathe(p.paint(RUBBER), [0, 0, 0], [[0.0175, 0.15], [0.021, 0.153], [0.022, long + 0.02], [0.016, long + 0.02], [0.013, long + 0.01], [0, long + 0.01]], 24);
    });
  }
  // The bridge between the two barrels sits on a pin of the bracket.
  board(p, black, [mid[0] - 0.034, y + 0.01, eye - 0.12], [mid[0] + 0.034, y + 0.028, eye - 0.07], 0.005); b.cylinder(p.paint(BRASS), [mid[0], y - 0.034, eye - 0.108], [mid[0], y + 0.012, eye - 0.108], 0.0075, { segments: 12 }); outward(b, [mid[0], y + 0.026, eye - 0.115], () => b.cylinder(p.paint(BRASS), [0, 0, 0], [0, 0.04, 0], 0.011, { segments: 18 }));
}

/** Two radios in leather cases side by side on their charger: a scratched letter on one, another and a dolphin on the other. */
function twoRadios(p: Piece): void {
  const { b, w, h, d } = p, yellow = str(p.item.color, '#d9a520'), said = texts(p.item.text, ['A', 'P']);
  b.roundedBox(p.paint(paint('#2a2c2d')), [-w / 2, 0, -d / 2], [w / 2, 0.03, d / 2], 0.012); for (const s of [-1, 1]) b.cylinder(p.paint(enamel('#7fe08a')), [s * w / 4, 0.026, d / 2 - 0.012], [s * w / 4, 0.0315, d / 2 - 0.012], 0.0026, { segments: 8 });
  [-1, 1].forEach((s, i) => b.place([s * w / 4, 0.026, -0.004], jitter(p, 3), () => {
    b.roundedBox(p.paint(LEATHER('#8a5a34')), [-0.034, 0, -0.022], [0.034, 0.1, 0.024], 0.007); b.roundedBox(p.paint(enamel(yellow)), [-0.031, 0.08, -0.019], [0.031, 0.142, 0.021], 0.006);
    for (let k = 0; k < 5; k++) b.box(p.paint(paint('#1d1f20')), [-0.02, 0.107 + k * 0.006, 0.0205], [0.02, 0.1095 + k * 0.006, 0.0217], LOOSE);
    b.box(p.paint(paint('#c04232')), [-0.0355, 0.086, -0.006], [-0.03, 0.116, 0.01], { bevel: 0.002 });
    b.cylinder(p.paint(RUBBER), [-0.019, 0.14, -0.004], [-0.019, h - 0.027, -0.008], 0.0055, { top: 0.0035, segments: 10 }); b.cylinder(p.paint(paint('#1d1f20')), [0.016, 0.14, 0], [0.016, 0.155, 0], 0.009, { segments: 14 });
    front(b, words(p, 'ink', said[i % said.length] ?? '', ['#8a5a34', '#f0dcb4'], 1), [0, 0.05, 0.0246], 0.04, 0.04);
    cord(p, [[-0.034, 0.09, 0], [-0.052, 0.05, 0.012], [-0.045, 0.012, 0.03], [-0.02, 0.006, 0.036], [0.034, 0.02, 0.028]], 0.003, LEATHER('#6e4526'));
  }));
}

/** An enamel cup, dented by lessons, its handle to +X. */
function cup(p: Piece, color: string, tea = false, r = 0.041, h = 0.078): void {
  const { b } = p;
  b.lathe(p.paint(enamel(color)), [0, 0, 0], [[r * 0.8, 0], [r * 0.93, 0.004], [r * 0.98, h * 0.5], [r, h - 0.002]], 26); b.tube(p.paint(enamel('#22365c')), Array.from({ length: 24 }, (_, i): Vec3 => [Math.cos(i / 24 * TAU) * r, h - 0.001, Math.sin(i / 24 * TAU) * r]), 0.0016, { segments: 5, closed: true });
  b.lathe(p.paint(enamel('#efede4')), [0, 0, 0], [[r - 0.001, h - 0.002], [r * 0.95, h * 0.5], [r * 0.88, 0.006], [0, 0.005]], 26); if (tea) b.lathe(p.paint(enamel('#7a4520')), [0, h * 0.84, 0], [[r * 0.965, 0], [0, 0]], 24);
  cord(p, [[r * 0.97, h * 0.86, 0], [r + 0.022, h * 0.84, 0], [r + 0.027, h * 0.5, 0], [r + 0.014, h * 0.22, 0], [r * 0.95, h * 0.24, 0]], 0.0036, enamel(color));
}

/** Full cups on strings as long as a man, from butcher's hooks over a beam: whoever learns to stop a load learns it with tea. */
function stringCups(p: Piece): void {
  const { b, w, h } = p, n = Math.max(1, Math.round(num(p.item.n, 3))), color = str(p.item.color, '#2f5f8a');
  for (let i = 0; i < n; i++) {
    const x = n > 1 ? (i - (n - 1) / 2) * (w - 0.14) / (n - 1) : 0, sway = i === n - 1 ? 3.2 : jitter(p, 0.6);
    b.place([x, h - 0.012, 0], 0, () => {
      cord(p, [[0, 0.005, 0.03], [0, 0.012, 0], [0, -0.02, -0.02], [0, -0.07, 0], [0, -0.1, 0.016], [0, -0.115, 0], [0, -0.1, -0.012]], 0.0035, STEEL); const foot = -h + 0.03;
      b.tube(p.paint(cloth('#d8c9a4', 'canvas')), [[0, -0.11, 0], [0, foot + 0.17, 0]], 0.0022, { segments: 5 }); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; b.tube(p.paint(cloth('#d8c9a4', 'canvas')), [[0, foot + 0.17, 0], [Math.cos(a) * 0.042, foot + 0.076, Math.sin(a) * 0.042]], 0.0015, { segments: 4 }); }
      b.place([0, foot, 0], 40 + i * 50, () => cup(p, color, true));
    }, { roll: sway });
  }
}

/** An egg timer: colored sand between two bulbs in a brass frame, on a small shelf with two rings worn into it. */
function eggTimer(p: Piece): void {
  const { b, w, h, d } = p, sand = enamel(str(p.item.color, '#2f6ea5')), base = 0.045, y0 = base, H = h - base, run = num(p.item.run, 0.4), r = 0.026;
  board(p, wood('#7d5b3c'), [-w / 2, base - 0.022, -d / 2], [w / 2, base, d / 2], 0.003); for (const s of [-1, 1]) b.prism(p.paint(wood('#7d5b3c')), [[s * w * 0.36 - 0.007, -d / 2], [s * w * 0.36 + 0.007, -d / 2], [s * w * 0.36 + 0.007, d * 0.2], [s * w * 0.36 - 0.007, d * 0.2]], 0, base - 0.022, { bottom: true });
  for (const x of [0.055, 0.068]) b.tube(p.paint(wood('#5d4029')), Array.from({ length: 24 }, (_, i): Vec3 => [x - 0.02 + Math.cos(i / 24 * TAU) * 0.032, base + 0.0002, 0.012 + Math.sin(i / 24 * TAU) * 0.032]), 0.0009, { segments: 4, closed: true });
  b.place([-w * 0.14, y0, 0], 20, () => {
    for (const v of [0, H - 0.008]) b.cylinder(p.paint(BRASS), [0, v, 0], [0, v + 0.008, 0], 0.036, { segments: 30, bevel: 0.002 });
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.5; b.cylinder(p.paint(BRASS), [Math.cos(a) * 0.031, 0.008, Math.sin(a) * 0.031], [Math.cos(a) * 0.031, H - 0.008, Math.sin(a) * 0.031], 0.0026, { segments: 8 }); }
    const m = H / 2, bulb = (s: number): [number, number][] => [[0.0022, m + s * 0.001], [r * 0.5, m + s * m * 0.28], [r * 0.95, m + s * m * 0.55], [r, m + s * m * 0.72], [r * 0.8, m + s * (m - 0.012)], [0, m + s * (m - 0.009)]];
    b.lathe(b.batch(p.zone, GLASS, 'glass', false), [0, 0, 0], [...bulb(-1).reverse(), ...bulb(1)], 24);
    b.lathe(p.paint(sand), [0, 0, 0], [[r * 0.76, 0.0125], [r * 0.93, m * 0.3], [r * 0.6, m * (0.3 + run * 0.35)], [0, m * (0.42 + run * 0.4)]], 22); b.lathe(p.paint(sand), [0, 0, 0], [[0.0018, m + 0.002], [r * 0.48, m * 1.29], [r * 0.8, m * (1.29 + (1 - run) * 0.25)], [0, m * (1.24 + (1 - run) * 0.2)]], 22); b.cylinder(p.paint(sand), [0, m * 0.6, 0], [0, m, 0], 0.0008, { segments: 5 });
  });
}

const GRADES = ['6H', '5H', '4H', '3H', '2H', 'H', 'F', 'HB', 'B', '2B', '3B', '4B', '5B', '6B'];
/** Jam jars of pencils in a row, from as hard as a nail to as soft as soot, each with its grade in white paint. `gap` [from, to] leaves room in the row, in metres from its left end. */
function pencilJars(p: Piece): void {
  const { b, w, h } = p, said = texts(p.item.text, GRADES), n = Math.max(1, Math.round(num(p.item.n, said.length))), hole = Array.isArray(p.item.gap) ? p.item.gap.map(Number) : [0, 0], free = hole[1]! - hole[0]!, step = (w - free) / n, r = Math.min(0.036, step * 0.44), high = 0.1, sheet = words(p, 'paint', Array.from({ length: n }, (_, i) => said[i % said.length]!), ['#5b615f', '#f3f1ea'], 1.6, { columns: 7 }), rows = Math.ceil(n / 7);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * step, x = (u > hole[0]! ? u + free : u) - w / 2;
    b.place([x, 0, jitter(p, 0.006)], jitter(p, 8), () => {
      b.lathe(b.batch(p.zone, GLASS, 'glass', false), [0, 0, 0], [[0, 0.001], [r * 0.9, 0.001], [r, 0.008], [r, high - 0.022], [r * 0.86, high - 0.012], [r * 0.88, high]], 22); front(b, sheet, [0, high * 0.42, r + 0.0008], r * 1.1, r * 0.7, cell(i, 7, rows));
      for (let k = 0, m = 5 + Math.floor(p.random() * 4); k < m; k++) {
        const a = k / m * TAU + p.random(), lean = r * 0.66, long = between(p, 0.55, 1) * (h - 0.012), foot: Vec3 = [-Math.cos(a) * lean * 0.6, 0.004, -Math.sin(a) * lean * 0.6], q = (t: number): Vec3 => [foot[0] + Math.cos(a) * lean * 1.5 * t, foot[1] + long * 0.97 * t, foot[2] + Math.sin(a) * lean * 1.5 * t], tone = pick(p, ['#2f5d50', '#3a4a66', '#9b2f27', '#b98a2f', '#2b2b2b', '#3a4a66']);
        b.cylinder(p.paint(enamel(tone)), q(0), q(0.86), 0.0036, { segments: 6, bevel: 0 }); b.cylinder(p.paint(wood('#d9b98c', 'pine')), q(0.86), q(0.97), 0.0036, { top: 0.001, segments: 6, bevel: 0 }); b.cylinder(p.paint(IRON), q(0.965), q(1), 0.0011, { top: 0.0003, segments: 5, bevel: 0 });
      }
    });
  }
}

/** A pile of drawing boards as high as a child, one for every week, straight as a wall against a brass rule. The same child looks up from the top one. */
function weeklyPile(p: Piece): void {
  const { b, w, h, d } = p, thick = 0.011, n = Math.max(1, Math.floor(h / thick)), x1 = w / 2 - 0.016;
  for (let i = 0; i < n; i++) { const e = jitter(p, 0.0022), g = jitter(p, 0.003), tone = blend('#a3a19a', '#77766f', p.random()); b.box(p.paint(paper(tone)), [-w / 2 + 0.004 + e, i * thick, -d / 2 + 0.004 + g], [x1, (i + 1) * thick - 0.0009, d / 2 - 0.004 + g], { bevel: 0.0008, bake: i % 6 === 0 }); }
  lying(b, b.print(p.zone, { name: 'faces:4x3', colors: ['#b7b6af', '#2e2e2e'], aspect: 4 * 0.165 / (3 * 0.225), seed: 311 }, 'paper'), [-0.006, n * thick + 0.0006, 0], (d - 0.03) * 0.73, d - 0.03, cell(5, 4, 3));
  board(p, BRASS, [x1 + 0.002, 0, -0.02], [x1 + 0.006, h * 0.985, 0.02], 0.0008); for (let k = 1; k < h / 0.1; k++) b.box(p.paint(IRON), [x1 + 0.0055, k * 0.1, -0.02], [x1 + 0.0064, k * 0.1 + 0.0012, k % 5 ? -0.004 : 0.012], LOOSE);
}

/** A war that lasts for six weeks: a door on trestles with a coast painted on it, two fleets of wooden pegs, and a slip that asks not to be dusted. Knees go under it. */
function warBoard(p: Piece): void {
  const { b, w, h, d } = p, top = h - 0.035, sea = '#5c8290', land = enamel('#b9a878'), edge = wood('#8a6a48');
  for (const s of [-1, 1]) b.place([s * (w / 2 - 0.26), 0, 0], 0, () => { for (const z of [-1, 1]) for (const x of [-1, 1]) b.tube(p.paint(wood('#b08a5c', 'pine')), [[x * 0.16, 0, z * (d / 2 - 0.09)], [x * 0.04, top - 0.03, z * (d / 2 - 0.15)]], 0.017, { segments: 6 }); for (const x of [-0.03, 0.03]) board(p, wood('#b08a5c', 'pine'), [x - 0.02, top - 0.07, -d / 2 + 0.08], [x + 0.02, top, d / 2 - 0.08]); });
  board(p, edge, [-w / 2, top, -d / 2], [w / 2, h - 0.0015, d / 2], 0.004); b.quad(p.paint(enamel(sea)), [-w / 2 + 0.02, h - 0.001, d / 2 - 0.02], [w - 0.04, 0, 0], [0, 0, -d + 0.04]);
  // The coast runs along the back with a harbour mouth in it; two islands lie before it.
  const coast: [number, number][] = [[-w / 2 + 0.021, -d / 2 + 0.021]]; const m = 34; const shore: [number, number][] = Array.from({ length: m + 1 }, (_, i): [number, number] => { const t = i / m, x = -w / 2 + 0.021 + (w - 0.042) * t, bay = Math.exp(-Math.pow((t - 0.62) / 0.05, 2)) * 0.2; return [x, -d / 2 + 0.05 + d * (0.23 + 0.05 * Math.sin(t * 9) + 0.025 * Math.sin(t * 23 + 1) - bay)]; });
  b.prism(p.paint(land), [...shore.reverse(), ...coast, [w / 2 - 0.021, -d / 2 + 0.021]], h - 0.001, h + 0.001);
  for (const [x, z, r] of [[-w * 0.24, d * 0.2, 0.085], [w * 0.14, d * 0.1, 0.05], [w * 0.36, d * 0.27, 0.07]] as const) b.prism(p.paint(land), Array.from({ length: 18 }, (_, i): [number, number] => { const a = -i / 18 * TAU, q = r * (1 + 0.2 * Math.sin(a * 2 + x * 9) + 0.12 * Math.sin(a * 5)); return [x + Math.cos(a) * q * 1.5, z + Math.sin(a) * q]; }), h - 0.001, h + 0.001);
  for (let i = 1; i < 10; i++) b.box(p.paint(enamel(blend(sea, '#ffffff', 0.25))), [-w / 2 + i * w / 10 - 0.0006, h - 0.001, -d / 2 + 0.021], [-w / 2 + i * w / 10 + 0.0006, h - 0.0005, d / 2 - 0.021], LOOSE);
  const peg = (x: number, z: number, color: string, big: boolean): void => b.place([x, h - 0.001, z], jitter(p, 60), () => { b.box(p.paint(paint(color)), [-(big ? 0.032 : 0.021), 0, -0.008], [big ? 0.032 : 0.021, 0.013, 0.008], { bevel: 0.003 }); b.cylinder(p.paint(paint(color)), [0, 0.012, 0], [0, big ? 0.05 : 0.036, 0], 0.0045, { segments: 9 }); if (big) b.cylinder(p.paint(paint(color)), [0.016, 0.012, 0], [0.016, 0.034, 0], 0.004, { segments: 9 }); });
  for (let i = 0; i < 9; i++) peg(-w * 0.4 + (i % 5) * 0.11 + jitter(p, 0.03), d * (0.02 + Math.floor(i / 5) * 0.11) + jitter(p, 0.02), '#a63a2c', i % 4 === 0); for (let i = 0; i < 8; i++) peg(w * 0.12 + (i % 4) * 0.12 + jitter(p, 0.03), d * (-0.06 + Math.floor(i / 4) * 0.22) + jitter(p, 0.02), '#2c4a6b', i % 4 === 1);
  b.place([w / 2 - 0.17, h + 0.0014, d / 2 - 0.09], -7, () => { b.box(p.paint(paper('#efe8d2')), [-0.1, -0.001, -0.045], [0.1, 0, 0.045], LOOSE); lying(b, words(p, 'ink', str(p.item.text, 'At war.\nPlease do\nnot dust'), ['#efe8d2', '#23324a'], 2), [0, 0.0004, 0], 0.18, 0.08); });
}

/** An oak threshold, hollowed by two hundred years of boots, screwed to a wall as a shelf, with enamel cups stacked where it is lowest, every handle to the right. */
function thresholdShelf(p: Piece): void {
  const { b, w, h, d } = p, oak = wood(str(p.item.color, '#7a5836')), y0 = 0.1, thick = 0.065, dip = 0.034, n = Math.max(0, Math.round(num(p.item.n, 12))), top = (x: number): number => y0 + thick - dip * Math.exp(-Math.pow(x / (w * 0.2), 2)), m = b.segments(28, 12);
  // Its long section is the hollow; drawn as an upright slab that is laid along the wall.
  b.place([0, 0, -d / 2], 0, () => b.prism(p.paint(oak), [...Array.from({ length: m + 1 }, (_, i): [number, number] => { const x = w / 2 - i / m * w; return [x, -top(x)]; }), [-w / 2, -y0], [w / 2, -y0]], 0, d, { bottom: true }), { pitch: 90 });
  for (const s of [-1, 1]) { board(p, IRON, [s * w * 0.36 - 0.012, y0 - 0.09, -d / 2], [s * w * 0.36 + 0.012, y0, -d / 2 + 0.005], 0.001); board(p, IRON, [s * w * 0.36 - 0.012, y0 - 0.005, -d / 2], [s * w * 0.36 + 0.012, y0, d / 2 - 0.04], 0.001); cord(p, [[s * w * 0.36, y0 - 0.08, -d / 2 + 0.006], [s * w * 0.36, y0 - 0.05, 0], [s * w * 0.36, y0 - 0.004, d / 2 - 0.05]], 0.0045, IRON); }
  const color = str(p.item.cups, '#2f5f8a'), stacks = 4; for (let i = 0; i < n; i++) { const k = i % stacks, x = (k - (stacks - 1) / 2) * 0.118, level = Math.floor(i / stacks); if (top(x) + 0.078 + level * 0.03 > h) continue; b.place([x, top(x) + 0.0005 + level * 0.03, 0.004 + jitter(p, 0.002)], jitter(p, 4), () => cup(p, color, false, 0.041 - level * 0.0006)); }
}

/** A hand's length of steel rope, bound at both ends with copper wire, black with grease and very heavy. */
function ropeEnd(p: Piece): void {
  const { b, w, h } = p, r = h / 2, lay = r * 0.42, steel = p.paint({ finish: 'brushedSteel', color: '#4d4f4f' });
  sideways(b, [-w / 2, r, 0], () => { for (let k = 0; k < 6; k++) b.tube(steel, Array.from({ length: 19 }, (_, i): Vec3 => { const t = i / 18, a = k / 6 * TAU + t * 4.2; return [Math.cos(a) * (r - lay), t * w, Math.sin(a) * (r - lay)]; }), lay, { segments: 7 }); for (const at of [0.012, w - 0.034]) for (let i = 0; i < 7; i++) b.tube(p.paint({ finish: 'copper' }), Array.from({ length: 20 }, (_, q): Vec3 => [Math.cos(q / 20 * TAU) * (r - 0.0008), at + i * 0.0034, Math.sin(q / 20 * TAU) * (r - 0.0008)]), 0.0017, { segments: 5, closed: true }); });
}

/** Flat and yellow, tied with a cord that has a cork on it: what goes to sea and must not get wet. It hangs from a hook. */
function oilskinParcel(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, y1 = h - 0.1, skin = enamel(str(p.item.color, '#d8a726'));
  outward(b, [0, h - 0.02, z], () => b.cylinder(p.paint(BRASS), [0, 0, 0], [0, 0.035, 0], 0.0045, { segments: 10 })); cord(p, [[-0.04, y1 - 0.005, z + 0.03], [-0.008, h - 0.02, z + 0.026], [0.008, h - 0.02, z + 0.026], [0.04, y1 - 0.005, z + 0.03]], 0.0022, cloth('#e6dcc0', 'canvas'));
  b.roundedBox(p.paint(skin), [-w / 2, 0, z + 0.004], [w / 2, y1, d / 2 - 0.004], 0.014, { puff: 0.004 }); b.box(p.paint(enamel(blend(str(p.item.color, '#d8a726'), '#6b4a10', 0.16))), [-w / 2 + 0.006, y1 * 0.6, d / 2 - 0.0045], [w / 2 - 0.006, y1 * 0.61, d / 2 - 0.001], LOOSE);
  for (const [a, c] of [[[-w / 2, y1 * 0.72], [w / 2, y1 * 0.72]], [[w * 0.24, 0.002], [w * 0.24, y1]]] as const) b.tube(p.paint(cloth('#e6dcc0', 'canvas')), [[a[0], a[1], d / 2 - 0.0005], [c[0], c[1], d / 2 - 0.0005]], 0.0022, { segments: 5 });
  b.cylinder(p.paint(wood('#c09a6b', 'pine')), [w * 0.24, y1 * 0.72 - 0.05, d / 2 - 0.002], [w * 0.24, y1 * 0.72 - 0.018, d / 2 - 0.002], 0.011, { top: 0.013, segments: 14 }); front(b, words(p, 'ink', str(p.item.text, 'Wilfred. Faces.\nDo not get wet'), [str(p.item.color, '#d8a726'), '#22262b'], 1.8, { finish: 'gloss' }), [-w * 0.13, y1 * 0.34, d / 2 + 0.0018], w * 0.62, w * 0.34);
}

/** A shower without an edge: a drain in the floor, a seat of slats that folds up against the wall, rails to hold on to, a hand shower one reaches sitting. `screen` puts glass on one side. */
function levelShower(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, rail = CHROMED, slat = wood('#b98d5c'), seat = 0.48, sx = -w * 0.1, screen = str(p.item.screen, 'right');
  // The floor falls to a channel; only its cover shows.
  board(p, STEEL, [-w / 2 + 0.12, 0, z + 0.05], [w / 2 - 0.12, 0.004, z + 0.115], 0.001); for (let x = -w / 2 + 0.15; x < w / 2 - 0.16; x += 0.03) b.box(p.paint(IRON), [x, 0.0038, z + 0.066], [x + 0.016, 0.0044, z + 0.099], LOOSE);
  for (let i = 0; i < 5; i++) board(p, slat, [sx - 0.21, seat - 0.022, z + 0.045 + i * 0.075], [sx + 0.21, seat, z + 0.108 + i * 0.075], 0.005);
  for (const s of [-1, 1]) { const x = sx + s * 0.17; b.tube(p.paint(rail), [[x, seat - 0.2, z + 0.004], [x, seat - 0.035, z + 0.36]], 0.0095, { segments: 9 }); b.tube(p.paint(rail), [[x, seat - 0.032, z + 0.004], [x, seat - 0.032, z + 0.4]], 0.0095, { segments: 9 }); }
  const hold = (from: Vec3, to: Vec3): void => { b.tube(p.paint(rail), [[from[0], from[1], z + 0.003], [from[0], from[1], z + 0.045], lerp(from, to, 0.03 / length(subtract(to, from))), lerp(to, from, 0.03 / length(subtract(to, from))), [to[0], to[1], z + 0.045], [to[0], to[1], z + 0.003]], 0.0155, { segments: 12 }); for (const q of [from, to]) outward(b, [q[0], q[1], z], () => b.cylinder(p.paint(rail), [0, 0, 0], [0, 0.008, 0], 0.036, { segments: 22 })); };
  hold([sx - 0.3, 0.78, z + 0.075], [sx - 0.3, 1.45, z + 0.075]); hold([sx + 0.3, 0.8, z + 0.075], [sx + 0.62, 0.8, z + 0.075]);
  // Mixer, riser and a hand shower that comes down to whoever sits.
  const mx = sx + 0.46; b.cylinder(p.paint(rail), [mx - 0.13, 1.05, z + 0.05], [mx + 0.13, 1.05, z + 0.05], 0.021, { segments: 18 }); for (const s of [-1, 1]) { b.cylinder(p.paint(rail), [mx + s * 0.13, 1.05, z + 0.05], [mx + s * 0.175, 1.05, z + 0.05], 0.025, { segments: 18 }); b.cylinder(p.paint(rail), [mx + s * 0.075, 1.05, z + 0.002], [mx + s * 0.075, 1.05, z + 0.05], 0.014, { segments: 12 }); }
  b.cylinder(p.paint(rail), [mx, 1.2, z + 0.05], [mx, Math.min(2.05, h - 0.05), z + 0.05], 0.0105, { segments: 12 }); for (const y of [1.22, Math.min(2.03, h - 0.07)]) b.cylinder(p.paint(rail), [mx, y, z + 0.002], [mx, y, z + 0.05], 0.012, { segments: 10 });
  const hy = 1.5; b.tube(p.paint(rail), [[mx, hy, z + 0.055], [mx, hy + 0.16, z + 0.15]], 0.0125, { segments: 10 }); b.place([mx, hy + 0.18, z + 0.165], 0, () => b.lathe(p.paint(rail), [0, 0, 0], [[0, 0.014], [0.03, 0.012], [0.052, -0.006], [0.05, -0.014], [0, -0.014]], 28), { pitch: 60 });
  cord(p, [[mx, hy, z + 0.06], [mx + 0.04, hy - 0.2, z + 0.1], [mx + 0.09, 0.92, z + 0.12], [mx + 0.08, 0.72, z + 0.12], [mx + 0.03, 0.66, z + 0.11], [mx - 0.02, 0.74, z + 0.1], [mx - 0.02, 0.92, z + 0.08], [mx, 1.03, z + 0.05]], 0.0065, rail);
  if (screen !== 'none') { const x = (screen === 'left' ? -1 : 1) * (w / 2 - 0.008); b.box(b.batch(p.zone, GLASS, 'glass', false), [x - 0.004, 0.012, z + 0.004], [x + 0.004, Math.min(2, h - 0.05), d / 2 - 0.12], { bevel: 0.001 }); board(p, rail, [x - 0.008, 0, z], [x + 0.008, Math.min(2, h - 0.05), z + 0.014], 0.001); }
}

/** A basin on brackets so low that a small child reaches it, now full of brushes. */
function lowBasin(p: Piece): void {
  const { b, w, h, d } = p, white: Surface = { finish: 'gloss', color: str(p.item.color, '#f1efe8') }, top = Math.min(0.55, h - 0.14), z = -d / 2;
  b.roundedBox(p.paint(white), [-w / 2, top - 0.03, z], [w / 2, top, d / 2], 0.014); b.roundedBox(p.paint(white), [-w / 2 + 0.03, top - 0.13, z + 0.01], [w / 2 - 0.03, top - 0.02, d / 2 - 0.03], 0.045);
  b.lathe(p.paint({ finish: 'gloss', color: '#d5d6d1' }), [0, top + 0.0006, 0.015], [[Math.min(w * 0.4, d * 0.36), 0], [0, 0]], 30); b.cylinder(p.paint(CHROMED), [0, top, 0.015], [0, top + 0.0025, 0.015], 0.016, { segments: 16 });
  cord(p, [[0, top, z + 0.035], [0, top + 0.085, z + 0.035], [0, top + 0.105, z + 0.06], [0, top + 0.09, z + 0.11]], 0.0085, CHROMED); for (const s of [-1, 1]) b.cylinder(p.paint(CHROMED), [s * 0.075, top, z + 0.035], [s * 0.075, top + 0.035, z + 0.035], 0.013, { segments: 14 });
  cord(p, [[0, top - 0.13, 0.01], [0, top - 0.22, 0.01], [0, top - 0.24, -0.03], [0, top - 0.24, z + 0.002]], 0.016, CHROMED);
  for (let i = 0; i < 9; i++) { const x = -w * 0.17 + i * w * 0.042, lean = jitter(p, 0.05); b.cylinder(p.paint(wood(pick(p, ['#c79a62', '#8a5a34', '#2f5d50']))), [x, top + 0.004, 0.06 + jitter(p, 0.012)], [x + lean, top + 0.012 + between(p, 0, 0.012), -0.075], 0.0036, { segments: 6 }); }
}

/** Mugs in a row, each with a name on it, all their handles to the right. */
function namedMugs(p: Piece): void {
  const { b, w } = p, said = texts(p.item.text, ['Mark', 'Luke', 'John']), n = said.length, r = 0.04, high = 0.092, tone = str(p.item.color, '#e8e2d2'), sheet = words(p, 'paint', [...said], [tone, '#2c4a6b'], 1.7, { columns: n, finish: 'gloss' });
  said.forEach((_, i) => b.place([(i - (n - 1) / 2) * (w / n), 0, 0], jitter(p, 5), () => {
    b.lathe(p.paint(enamel(tone)), [0, 0, 0], [[r * 0.86, 0], [r * 0.97, 0.004], [r, 0.012], [r, high - 0.003], [r * 0.96, high], [r * 0.92, high - 0.003], [r * 0.9, 0.008], [0, 0.007]], 30); cord(p, [[r * 0.97, high * 0.82, 0], [r + 0.024, high * 0.78, 0], [r + 0.027, high * 0.42, 0], [r * 0.97, high * 0.24, 0]], 0.0052, enamel(tone));
    // The name bends with the mug.
    const [u0, v0, u1, v1] = cell(i, n, 1), k = 9, half = 0.72; for (let c = 0; c < k; c++) { const a = -half + c / k * 2 * half, e = -half + (c + 1) / k * 2 * half, q = r + 0.0006, x0 = Math.sin(a) * q, x1 = Math.sin(e) * q, z0 = Math.cos(a) * q, z1 = Math.cos(e) * q; patch(b, sheet, [x0, high * 0.32, z0], [x1 - x0, 0, z1 - z0], [0, high * 0.36, 0], [u0 + (u1 - u0) * c / k, v0, u0 + (u1 - u0) * (c + 1) / k, v1]); }
  }));
}

/** How a dishwasher is loaded by somebody who loaded ships: a drawing from the side in a plastic sleeve, taped to its door. */
function stowagePlan(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, ink = p.paint(paint('#2c4a6b')), red = p.paint(paint('#b8402f')), line = (x0: number, y0: number, x1: number, y1: number, brush = ink): void => b.box(brush, [Math.min(x0, x1) - 0.0008, Math.min(y0, y1) - 0.0008, z + 0.0016], [Math.max(x0, x1) + 0.0008, Math.max(y0, y1) + 0.0008, z + 0.002], LOOSE);
  b.box(p.paint(paper('#f0ecdf')), [-w / 2, 0, z + 0.0006], [w / 2, h, z + 0.0016], LOOSE); const x = w * 0.4, y0 = h * 0.12, y1 = h * 0.74;
  for (const q of [[-x, y0, x, y0], [-x, y1, x, y1], [-x, y0, -x, y1], [x, y0, x, y1], [-x, h * 0.42, x, h * 0.42]] as const) line(...q);
  for (let i = 0; i < 7; i++) { const u = -x * 0.86 + i * x * 0.24; line(u, y0 + h * 0.03, u, y0 + h * 0.2); if (i % 2 === 0) { line(u, h * 0.45, u, h * 0.54, red); line(u + x * 0.16, h * 0.45, u + x * 0.16, h * 0.54, red); line(u, h * 0.54, u + x * 0.16, h * 0.54, red); } } line(-x, h * 0.62, x, h * 0.62);
  front(b, words(p, 'ink', str(p.item.text, 'Heavy below'), ['#f0ecdf', '#23324a'], 5), [0, h * 0.86, z + 0.0021], w * 0.8, h * 0.13); for (const s of [-1, 1]) b.place([s * w * 0.46, h - 0.004, z + 0.0024], 0, () => b.box(p.paint(enamel('#d9c56a')), [-0.016, -0.007, 0], [0.016, 0.007, 0.0006], LOOSE), { roll: s * -38 });
}

/** A single drawing in a black frame: one face in pencil, and in the corner the number of a file. */
function filedPortrait(p: Piece): void {
  const { b, w, h, d } = p, wide = 0.022, iw = w - wide * 2, ih = h - wide * 2, z = -d / 2, pw = iw * 0.74, ph = Math.min(ih * 0.78, pw * 1.36);
  frame(p, enamel(str(p.item.color, '#1b1c1d')), [0, h / 2, z], iw, ih, { wide, deep: d * 0.9 }); b.box(p.paint(paper('#ece8db')), [-iw / 2, wide, z + 0.003], [iw / 2, h - wide, z + 0.0055], LOOSE); const y = h / 2 + ih * 0.03;
  b.box(p.paint(paper('#c9c4b2')), [-pw / 2 - 0.004, y - ph / 2 - 0.004, z + 0.0055], [pw / 2 + 0.004, y + ph / 2 + 0.004, z + 0.007], LOOSE); front(b, b.print(p.zone, { name: 'faces:4x3', colors: ['#c4bfae', '#2e2e2e'], aspect: 4 * 0.165 / (3 * 0.225), seed: 57 }, 'paper'), [0, y, z + 0.0074], pw, ph, cell(Math.floor(num(p.item.variant, 2)) % 12, 4, 3));
  front(b, words(p, 'ink', str(p.item.text, 'File 6114'), ['#ece8db', '#5b2a22'], 5), [iw * 0.22, wide + ih * 0.055, z + 0.006], iw * 0.46, iw * 0.092);
}

/** A bench off the deck of a ferry: slats on frames of iron, a back that leans, and the life jackets still under it. `color` of the wood, `frame` of the iron, `text` on the back, `jackets` false for none. */
function ferryBench(p: Piece): void {
  const { b, w, h, d, item } = p, slat = wood(str(item.color, '#a5682f'), 'oak'), iron = enamel(str(item.frame, '#e6dcc0')), seat = 0.44, back = -d / 2, near = d / 2, n = Math.max(2, Math.round(w / 1.15) + 1), xs = Array.from({ length: n }, (_, i) => -w / 2 + 0.12 + (w - 0.24) * i / (n - 1)), end = w / 2;
  for (const x of xs) {
    b.tube(p.paint(iron), [[x, 0, back + 0.09], [x, seat - 0.05, back + 0.15], [x, h - 0.02, back + 0.035]], 0.016, { segments: 8, smooth: 3 }); b.tube(p.paint(iron), [[x, 0, near - 0.05], [x, seat * 0.55, near - 0.11], [x, seat - 0.035, near - 0.05]], 0.016, { segments: 8, smooth: 3 });
    board(p, iron, [x - 0.02, seat - 0.05, back + 0.12], [x + 0.02, seat - 0.024, near - 0.02], 0.004); board(p, iron, [x - 0.012, 0.13, back + 0.09], [x + 0.012, 0.15, near - 0.07], 0.003);
  }
  // People feel for a seat every 5 cm (people/places.ts): no gap between two slats may lie on such a point, or nobody can sit here.
  for (let i = 0; i < 5; i++) { const z = near - 0.023 - i * 0.083; board(p, slat, [-end, seat - 0.024 - (i === 0 ? 0.004 : 0), z - 0.072], [end, seat - (i === 0 ? 0.004 : 0), z], 0.005); }
  b.place([0, seat + 0.07, back + 0.145], 0, () => {
    for (let i = 0; i < 4; i++) board(p, slat, [-end, i * 0.098, -0.002], [end, i * 0.098 + 0.084, 0.02], 0.005);
    front(b, words(p, 'stencil+airy', str(item.text, 'Life jackets under seat'), [str(item.color, '#a5682f'), blend(str(item.color, '#a5682f'), '#f4ead2', 0.75)], 12, { finish: 'plaster' }), [0, 0.336, 0.0205], 0.82, 0.068);
  }, { pitch: -13 });
  for (const x of [xs[0]!, xs[n - 1]!]) b.tube(p.paint(iron), [[x, seat + 0.2, back + 0.1], [x, seat + 0.215, near - 0.12], [x, seat - 0.03, near - 0.05]], 0.013, { segments: 7, smooth: 3 });
  for (const z of [back + 0.16, back + 0.3, near - 0.14]) board(p, slat, [xs[0]!, 0.15, z - 0.03], [xs[n - 1]!, 0.162, z + 0.03], 0.003);
  if (item.jackets !== false) for (let i = 0; i < n - 1; i++) for (const s of [-1, 1]) { const x = (xs[i]! + xs[i + 1]!) / 2 + s * (w - 0.24) / (n - 1) * 0.235, half = Math.min(0.225, (w - 0.24) / (n - 1) * 0.2); b.place([x, 0.163, back + 0.3], jitter(p, 5), () => { b.roundedBox(p.paint(cloth(blend('#d9622b', '#b8471f', p.random() * 0.6), 'canvas')), [-half, 0, -0.17], [half, 0.12, 0.17], 0.034, { puff: 0.014 }); for (const e of [-0.5, 0.5]) board(p, cloth('#2b2d30', 'canvas'), [half * e - 0.016, 0.004, -0.174], [half * e + 0.016, 0.126, 0.174], 0.004); }); }
}

/** Parts of what hangs on an outlined wall: rounds `[x, y, radius]` and bars `[x, y, width, height]`, measured down from the hook, in metres. */
type Hung = { round?: readonly (readonly [number, number, number])[]; bar?: readonly (readonly [number, number, number, number])[]; wide: number; look: Surface; deep: number };
const DARK_IRON: Surface = { finish: 'blackMetal', color: '#2b2c2e' }, BEECH: Surface = wood('#c19a63', 'pine'), ZINC: Surface = { finish: 'brushedSteel', color: '#b4b6b4' };
const HUNG: Readonly<Record<string, Hung>> = {
  pan: { bar: [[0, 0.1, 0.028, 0.2]], round: [[0, 0.32, 0.128]], wide: 0.27, look: DARK_IRON, deep: 0.045 }, 'small-pan': { bar: [[0, 0.075, 0.022, 0.15]], round: [[0, 0.235, 0.09]], wide: 0.2, look: DARK_IRON, deep: 0.04 }, ladle: { bar: [[0, 0.14, 0.013, 0.28]], round: [[0, 0.315, 0.046]], wide: 0.11, look: ZINC, deep: 0.05 },
  sieve: { bar: [[0, 0.07, 0.02, 0.14]], round: [[0, 0.24, 0.1]], wide: 0.22, look: ZINC, deep: 0.03 }, lid: { round: [[0, 0.115, 0.11]], wide: 0.24, look: enamel('#2f5f8a'), deep: 0.018 }, spoon: { bar: [[0, 0.12, 0.014, 0.24]], round: [[0, 0.265, 0.03]], wide: 0.085, look: BEECH, deep: 0.014 },
  board: { bar: [[0, 0.21, 0.2, 0.34], [0, 0.03, 0.05, 0.06]], wide: 0.23, look: BEECH, deep: 0.02 }, string: { round: [[0, 0.085, 0.048]], bar: [[0, 0.02, 0.006, 0.04]], wide: 0.13, look: cloth('#cdb98a', 'canvas'), deep: 0.07 }, torch: { bar: [[0, 0.12, 0.04, 0.17]], round: [[0, 0.04, 0.032]], wide: 0.1, look: enamel('#b5432e'), deep: 0.045 },
  rope: { round: [[0, 0.16, 0.13]], wide: 0.29, look: cloth('#c9b184', 'canvas'), deep: 0.045 }, key: { round: [[0, 0.02, 0.019]], bar: [[0, 0.065, 0.01, 0.06], [0.009, 0.088, 0.016, 0.013]], wide: 0.075, look: BRASS, deep: 0.006 }, hammer: { bar: [[0, 0.17, 0.028, 0.27], [0, 0.03, 0.12, 0.034]], wide: 0.15, look: BEECH, deep: 0.028 },
  saw: { bar: [[0, 0.07, 0.11, 0.12], [0.012, 0.31, 0.085, 0.36]], wide: 0.14, look: ZINC, deep: 0.012 }, wrench: { bar: [[0, 0.13, 0.024, 0.2]], round: [[0, 0.02, 0.026], [0, 0.245, 0.028]], wide: 0.09, look: ZINC, deep: 0.014 }, cap: { round: [[0, 0.09, 0.095]], bar: [[0, 0.17, 0.17, 0.028]], wide: 0.22, look: cloth('#26313c'), deep: 0.07 },
  flask: { bar: [[0, 0.17, 0.078, 0.2], [0, 0.045, 0.045, 0.05]], wide: 0.12, look: enamel('#4a6a55'), deep: 0.075 }, umbrella: { bar: [[0, 0.38, 0.055, 0.5], [0, 0.09, 0.014, 0.12], [0, 0.66, 0.008, 0.07]], round: [[0, 0.025, 0.02]], wide: 0.1, look: cloth('#2c2f38'), deep: 0.05 }, bag: { bar: [[0, 0.36, 0.3, 0.32], [-0.07, 0.12, 0.022, 0.2], [0.07, 0.12, 0.022, 0.2]], wide: 0.34, look: cloth('#8a7a58', 'canvas'), deep: 0.07 },
  clarinet: { bar: [[0, 0.32, 0.027, 0.56]], round: [[0, 0.625, 0.033]], wide: 0.1, look: { finish: 'gloss', color: '#1d1d1f' }, deep: 0.03 }, gap: { wide: 0.12, look: ZINC, deep: 0.01 },
};
/** Hooks in a row, and behind each the painted outline of what belongs on it. `holds` is a list of names from HUNG; those in `gone` show only their outline; `gap` leaves room for a thing of its own. `color` of the outlines. */
function outlineWall(p: Piece): void {
  const { b, w, h, d, item } = p, names = texts(item.holds, ['pan', 'small-pan', 'sieve', 'ladle', 'gap', 'string', 'spoon', 'lid']), gone = texts(item.gone, []), line = p.paint(paint(str(item.color, '#b5432e'))), z = -d / 2, rim = 0.0095, free = (w - names.reduce((sum, n) => sum + (HUNG[n]?.wide ?? 0), 0)) / names.length, disc = (x: number, y: number, r: number, at: number): Vec3[] => Array.from({ length: 20 }, (_, i): Vec3 => [x + r * Math.cos(i / 20 * TAU), y + r * Math.sin(i / 20 * TAU), at]);
  let x = -w / 2;
  names.forEach((name, i) => {
    const t = HUNG[name]; if (!t) throw new Error(`outline-wall: ${name} is not one of ${Object.keys(HUNG).join(', ')}`);
    x += free / 2 + t.wide / 2; const at = x, top = h - 0.02; x += t.wide / 2 + free / 2; if (name === 'gap') return;
    // What is painted lies in thin layers, one for each part, so that none fights another.
    [...(t.round ?? []).map(([u, v, r]) => disc(at + u, top - v, r + rim, 0)), ...(t.bar ?? []).map(([u, v, bw, bh]): Vec3[] => [[at + u - bw / 2 - rim, top - v - bh / 2 - rim, 0], [at + u + bw / 2 + rim, top - v - bh / 2 - rim, 0], [at + u + bw / 2 + rim, top - v + bh / 2 + rim, 0], [at + u - bw / 2 - rim, top - v + bh / 2 + rim, 0]])].forEach((shape, k) => b.polygon(line, shape.map(([a, c]): Vec3 => [a, c, z + 0.0006 + k * 0.0005]), { bake: false }));
    outward(b, [at, top + 0.004, z], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[0.011, 0], [0.008, 0.003], [0.0035, 0.006], [0.0035, 0.024], [0.006, 0.027], [0, 0.029]], 10));
    const hoopOf = (y: number, r: number, thick: number): void => { b.tube(surface, Array.from({ length: 22 }, (_, k): Vec3 => [r * Math.cos(k / 22 * TAU), y, r * Math.sin(k / 22 * TAU)]), thick, { segments: 7, closed: true }); }, absent = gone.includes(name) || gone.includes(String(i + 1)), from = z + 0.004, surface = p.paint(t.look);
    if (absent) { const inner = p.paint(paint('#efe9d8')); [...(t.round ?? []).map(([u, v, r]) => disc(at + u, top - v, r, 0)), ...(t.bar ?? []).map(([u, v, bw, bh]): Vec3[] => [[at + u - bw / 2, top - v - bh / 2, 0], [at + u + bw / 2, top - v - bh / 2, 0], [at + u + bw / 2, top - v + bh / 2, 0], [at + u - bw / 2, top - v + bh / 2, 0]])].forEach((shape, k) => b.polygon(inner, shape.map(([a, c]): Vec3 => [a, c, z + 0.003 + k * 0.0005]), { bake: false })); return; }
    for (const [u, v, r] of t.round ?? []) outward(b, [at + u, top - v, from], () => { if (name === 'rope') for (let k = 0; k < 3; k++) hoopOf(0.012 + k * 0.012, r - 0.012 - k * 0.004, 0.0085); else if (name === 'sieve') { hoopOf(0.012, r - 0.007, 0.007); b.lathe(surface, [0, 0.01, 0], [[r - 0.008, 0], [r * 0.7, 0.016], [0, 0.024]], 24); } else if (name === 'string') b.lathe(surface, [0, 0, 0], [[r * 0.35, 0], [r, r * 0.7], [r, r], [r * 0.6, r * 1.5], [0, r * 1.62]], 18); else b.lathe(surface, [0, 0, 0], [[r * 0.94, 0], [r, 0.006], [r * 0.9, t.deep * 0.8], [r * 0.5, t.deep], [0, t.deep]], 26); });
    for (const [u, v, bw, bh] of t.bar ?? []) b.box(surface, [at + u - bw / 2, top - v - bh / 2, from], [at + u + bw / 2, top - v + bh / 2, from + Math.min(t.deep, name === 'torch' ? 0.04 : 0.014)], { bevel: Math.min(0.004, bw * 0.3), occlude: false });
    if (name === 'lid') outward(b, [at, top - 0.115, from + 0.018], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[0.006, 0], [0.006, 0.01], [0.013, 0.014], [0.013, 0.022], [0, 0.026]], 12)); if (name === 'hammer') b.box(p.paint(DARK_IRON), [at - 0.06, top - 0.047, from + 0.001], [at + 0.06, top - 0.013, from + 0.03], { bevel: 0.004, occlude: false });
  });
}

export const kinds: Builders = {
  'ferry-bench': ferryBench, 'outline-wall': outlineWall,
  wheelchair, 'cab-seat': cabSeat, 'quay-glasses': quayGlasses, 'two-radios': twoRadios, 'string-cups': stringCups, 'egg-timer': eggTimer, 'pencil-jars': pencilJars, 'weekly-pile': weeklyPile, 'war-board': warBoard, 'threshold-shelf': thresholdShelf, 'rope-end': ropeEnd, 'oilskin-parcel': oilskinParcel, 'level-shower': levelShower, 'low-basin': lowBasin, 'named-mugs': namedMugs, 'stowage-plan': stowagePlan, 'filed-portrait': filedPortrait,
};
