import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { lightnessOf } from '../../../house/surfaces';
import type { Piece, PieceSet } from '../../kit';
import { TAU, beads, body, clear, filling, lip, looks, mix, onto, round, spoon, strewn, times, uneven, wire } from './food2';
import { boards } from './food3';
import { bowls, pots } from './food4';
import { produce } from './food5';

const CORK = '#c69c6d', WOOD = '#bf935f', STEEL = '#c0c4c6', FOIL = '#a9aeb2', TWINE = '#cdb891';
const shades = (color: string): string[] => [color, mix(color, '#5b3f22', 0.2), mix(color, '#fff4dc', 0.24)];

/** A storage jar with a wide mouth. */
function storage(p: Piece, [x, z]: Vec2, r: number, h: number, inside: boolean): void {
  const n = inside ? 16 : 20;
  p.b.lathe(clear(p), [x, 0, z], [[r - 4, 0], [r, 5], [r, h * 0.82], [r - 8, h * 0.93], [r - 7, h]], n, 60);
  if (inside) p.b.lathe(clear(p), [x, 0, z], [[r - 10, h], [r - 3.5, h * 0.8], [r - 3.5, 9]], n, 60);
  lip(p, [x, h + 0.3, z], r - 7, 3, n); lip(p, [x, 5, z], r + 0.2, 3, n);
}

const almostEmpty = (p: Piece): void => {
  const { b, item: { color = '#eadfb8' } } = p, x = -40, z = -22, grain: Vec3 = [4.4, 1.8, 2.5], bits = shades(color);
  storage(p, [x, z], 46, 206, true);
  // The lid lies on its head, its plug up.
  b.lathe(p.paint({ finish: 'cork', color: CORK }), [55, 0, -12], [[40, 0], [41, 13], [35, 13.6], [32, 26], [0, 26.5]], 15, 40);
  const top = filling(p, 'cork', color, [x, 0, z], 42, 23, { low: 8, wild: 2, tilt: 6, fine: 0.8, columns: 16 });
  beads(p, 'wax', bits, strewn(p, 14, 36, [x, z], top), grain, 25);
  // The scoop: a trough open to the left, on a short handle.
  b.place([-6, 0, 46], 10, () => {
    const open = [[-32, 19], [-6, 18], [10, 15], [16, 5]] as const;
    const wood = p.paint({ finish: 'oak', color: WOOD }), n = b.segments(10, 8), wall = (v: number, a: number, less: number): Vec3 => { const [px, r] = open[Math.round(v * 3)]!; return [px, 19 + Math.sin(a) * (r - less), -Math.cos(a) * (r - less)]; };
    b.grid(wood, n / b.quality, 3 / b.quality, (u, v) => { const i = Math.round(u * n); return wall(v, Math.PI * (1 + Math.min(1, Math.max(0, (i - 2) / (n - 4)))), i % n ? 0 : 3); });
    b.grid(wood, 5, 3 / b.quality, (u, v) => wall(v, Math.PI * (2 - u), 3));
    body(p, 'oak', WOOD, [[14, 14, 0, 6], [50, 15, 0, 6.5], [58, 15, 0, 5], [59, 15, 0, 0]], { columns: 6 });
    beads(p, 'wax', bits, strewn(p, 7, 12, [-18, 0], () => 5), grain, 25);
  });
  beads(p, 'wax', bits, [[-58, 0, 52], [-49, 0, 60], [-66, 0, 43], [-55, 0, 38]], grain, 0);
};
const full = (p: Piece): void => {
  const { b, item: { color = '#e07a3a' } } = p, r = 60, h = 206, fill = lightnessOf(color) < 0.4 ? 'soil' : 'cork';
  storage(p, [0, 0], r, h, false);
  b.lathe(p.paint({ finish: 'cork', color: CORK }), [0, h - 9, 0], [[r - 11, 0], [r - 10, 10], [r - 3, 10.5], [r - 2, 22], [r - 5, 25], [0, 25]], 20, 40);
  round(p, fill, color, [[r - 5, 5], [r - 2.5, 9], [r - 2.5, h * 0.81], [r - 10, h * 0.9], [r - 12, h * 0.9 + 1]], { columns: 20, fine: 0.7 });
  onto(p, 'paper', '#efe6d0', [0, 0], r + 0.7, 8, 1, (u, v) => [(u - 0.5) * 74, 62 + v * 56]);
};
const honey = (p: Piece): void => {
  const { b } = p, at: Vec3 = [-26, 0, -6], [x, , z] = at, r = 46, ripple = uneven(p, 0.05, 7), twine = p.paint({ finish: 'canvas', color: TWINE });
  b.lathe(clear(p), at, [[r - 7, 0], [r, 7], [r, 70], [r - 6, 84]], 16, 60);
  round(p, 'gloss', '#b8690f', [[r - 9, 3], [r - 2.5, 9], [r - 2.5, 72]], { at, columns: 14, colors: ['#8a430a', '#a9580d', '#dc9a32'] });
  round(p, 'cotton', '#b3392f', [[57, 71], [51, 80], [41.5, 90], [42.5, 98], [38, 102.5], [0, 104]], { at, columns: 20, form: (a, j) => 1 + (j < 2 ? ripple(a) * (2 - j) : 0), lift: (a, j) => (j === 0 ? ripple(a * 2) * 40 : 0), print: p.print('rug-check', ['#f0ebe0', '#b3392f', '#b3392f', '#b3392f'], 1, 'cotton') });
  b.lathe(twine, at, [[42.6, 87.5], [44.6, 90], [42.6, 92.5]], 14, 100);
  for (const s of [-1, 1]) { wire(p, twine, [[x, 90, z + 45], [x + s * 10, 95, z + 47], [x + s * 14, 88, z + 46], [x, 89, z + 46]], 1.1); wire(p, twine, [[x, 90, z + 46], [x + s * 4, 80, z + 52], [x + s * 7, 69, z + 55]], 1); }
  onto(p, 'paper', '#f1e8d2', [x, z], r + 0.7, 6, 1, (u, v) => [(u - 0.5) * 56, 17 + v * 44]);
  // The skep: straw ropes one above the other, narrower toward the top.
  onto(p, 'canvas', '#d9a441', [x, z], r + 1.2, 3, 9, (u, v) => [(u - 0.5) * 38 * Math.sqrt(1 - Math.pow(v * 0.96, 3)), 22 + v * 32], { color: (_, v) => (Math.round(v * 9) % 2 ? '#e0ad4b' : '#8f5f1d') });
  onto(p, 'paper', '#3a2716', [x, z], r + 1.6, 2, 2, (u, v) => [(u - 0.5) * 9 * Math.sqrt(1 - Math.pow(v * 0.95, 2)), 22 + v * 9]);
  b.along([38, 13.2, 34], [66, 4.4, -52], (long) => b.lathe(p.paint({ finish: 'oak', color: WOOD }), [0, 0, 0], [[0, 0], [9, 2], [12, 8], [5.5, 10], [12.5, 15], [5.5, 18], [12, 23], [5.5, 26], [3.4, 34], [3.4, long], [0, long + 1]], 7, 30));
};
const pickles = (p: Piece): void => {
  const { b, random } = p, z = -26, r = 41, disc = (color: string, k: number, h: number, sides = b.segments(8, 6)): void => b.polygon(p.paint({ finish: 'gloss', color }), times(sides, (i): Vec3 => { const a = i / sides * TAU; return [Math.cos(a) * k, h, -Math.sin(a) * k]; }), { bake: false });
  const slice = (radish: boolean): void => { if (radish) disc('#efebe2', 14.5, 0.6); else { disc('#47742c', 17, 0); disc('#d3df9f', 14.6, 0.5); if (b.quality > 0.7) disc('#b9cc7c', 7.4, 0.9, 5); } };
  for (const x of [-46, 46]) {
    const at: Vec3 = [x, 0, z];
    b.lathe(clear(p), at, [[r - 1, 0], [r, 116], [r - 5, 126], [r - 5, 137]], 12, 60); lip(p, [x, 137, z], r - 4.6, 3, 12);
    round(p, 'gloss', '#a9b878', [[r - 8, 4], [r - 8, 104], [0, 106]], { at, columns: 8, colors: ['#7f8f4c', '#a3b36c', '#b9c58a'] });
    b.lathe(p.paint({ finish: 'rubber', color: '#c9683a' }), at, [[r - 3.4, 124], [r - 3, 130]], 12, 100);
    // Slices press against the glass row above row, two lie on top.
    times(9, (i) => {
      const row = Math.floor(i / 3), a = (i % 3 - 1 + (row % 2) * 0.4) * 0.76 - 0.2 + (random() - 0.5) * 0.16, c = r - 3.2 - (i % 2) * 1.5;
      b.place([x + Math.sin(a) * c, 21 + row * 34 + random() * 4, z + Math.cos(a) * c], a * 360 / TAU, () => slice((i + (x > 0 ? 1 : 0)) % 4 === 1), { pitch: 82 + random() * 10 });
    });
    b.place([x + 9, 108, z + 8], 0, () => slice(false), { pitch: 9, roll: 12 }); b.place([x - 13, 109, z - 6], 0, () => slice(true), { pitch: 14 });
  }
  const at: Vec3 = [-4, 0, 40];
  b.lathe(p.paint({ finish: 'oak', color: '#a97a49' }), at, [[15, 0], [26, 9], [29, 22], [25, 21]], 11, 50);
  const top = filling(p, 'sand', '#e9e6df', at, 26, 19, { bulge: 8, columns: 11 });
  beads(p, 'gloss', ['#f0eee8', '#dddcd8'], [...strewn(p, 6, 20, [-4, 40], top), [32, 0, 52], [27, 0, 60]], [2.6, 2, 2.3]);
};

const milk = (p: Piece): void => {
  const { b } = p, x = -26, z = -14, at: Vec3 = [x, 0, z], crimp = uneven(p, 0.08, 9), dent = uneven(p, 1.6);
  b.lathe(clear(p), at, [[36, 0], [40, 5], [40, 138], [33, 172], [20.5, 206], [18.5, 238], [22, 241], [22, 248]], 16, 60);
  b.lathe(clear(p), at, [[17, 247], [18, 206], [30, 170], [36.6, 136], [36.6, 10]], 16, 60);
  lip(p, [x, 248.6, z], 21.8, 5); lip(p, [x, 5, z], 40.2, 4);
  // It clings to the glass a little higher than it stands.
  b.lathe(p.paint({ finish: 'gloss', color: '#f0ece2' }), at, [[34, 6], [36.4, 9], [36.4, 43], [34, 40.6], [0, 40.4]], 16, 50);
  b.place([58, 0, 26], 20, () => round(p, 'aluminium', FOIL, [[27, 0], [22.5, 11], [20, 12.5], [12, 11], [0, 11.6]], { columns: 22, form: (a, j) => 1 + crimp(a) * [1.4, 0.4, 0, 0, 0][j]!, lift: (a, j) => (j > 1 && j < 4 ? dent(a, j) * 0.6 : 0) }));
};
const yogurt = (p: Piece): void => {
  const { b } = p, tub = p.paint({ finish: 'plastic', color: '#ece9e2' }), side: Vec2[] = [[33, 0], [43, 97], [46.5, 98.5], [46.5, 101]], crimp = uneven(p, 0.03, 9), dent = uneven(p, 1, 3);
  const foil = (r: number): void => round(p, 'aluminium', FOIL, [[r, -3], [r, 0.6], [r * 0.88, 0], [r * 0.4, 0], [0, 0.4]], { columns: 18, form: (a, j) => 1 + (j < 2 ? crimp(a) : 0), lift: (a, j) => (j > 1 && j < 4 ? dent(a, j * 2) : 0) });
  b.lathe(tub, [-62, 0, -20], side, 17, 60); b.place([-62, 102, -20], 0, () => foil(48));
  b.lathe(tub, [40, 0, -26], [...side, [42, 101], [38.8, 66]], 17, 60);
  round(p, 'gloss', '#f3f0e8', [[39.8, 74], [26, 78], [13, 73], [0, 80]], { at: [40, 0, -26], columns: 14, lift: (a, j) => (j < 3 ? Math.sin(a + j) * 2.4 : 0) });
  // Its bowl is half sunk, its handle leans on the rim.
  b.place([30, 84, -22], 8, () => spoon(p, 'steel', '#aeb3b6', 122, 14, { columns: 8, thick: 3, high: 7 }), { roll: 50 });
  // Peeled off, the lid keeps its bend and its tab.
  b.place([14, 3, 34], 25, () => { foil(42); b.mesh(p.paint({ finish: 'aluminium', color: FOIL }), [[38, 0.4, -8], [38, 0.4, 8], [57, 6, 5], [57, 6, -5]], [[0, 1, 2], [0, 2, 3]]); });
};
const oil = (p: Piece): void => {
  const { b } = p, steel = p.paint({ finish: 'brushedSteel', color: STEEL }), at: Vec3 = [0, 0, 0];
  b.lathe(clear(p), at, [[32, 0], [35, 5], [35, 138], [27, 172], [14, 198], [13, 226], [16.5, 228], [16.5, 236]], 16, 60);
  b.lathe(clear(p), at, [[11.6, 236], [11.4, 198], [32, 136], [32, 8]], 16, 60);
  lip(p, [0, 236.3, 0], 16.5, 4.5); lip(p, [0, 5, 0], 35.2, 4);
  // Light gathers low in the oil and leaves a dark line where it meets the glass.
  round(p, 'gloss', '#c4921d', [[31, 5.5], [34.2, 9], [34.2, 24], [34.2, 33], [31, 31], [0, 30.6]], { columns: 16, colors: ['#e9c04a', '#dba92c', '#b9810f', '#80590a', '#d9ad3a', '#b98312'] });
  b.lathe(p.paint({ finish: 'rubber', color: '#2b2a28' }), at, [[11, 222], [11, 237], [14.5, 237.5], [14.5, 243], [0, 245]], 12, 40);
  body(p, 'brushedSteel', STEEL, [[0, 243, 0, 7], [0, 252, 0, 6], [2.5, 260, 0, 5], [10, 268.5, 0, 4.2], [22, 273, 0, 3.6], [22.6, 273.2, 0, 0]], { columns: 8, colors: [STEEL, STEEL, STEEL, STEEL, STEEL, '#3a3c3e'] });
  wire(p, steel, [[-5, 244, 0], [-8, 254, 0], [-8, 262, 0]], 1.8);
};
const descaler = (p: Piece): void => {
  const { b } = p, at: Vec3 = [-62, 0, 0], jug: Vec3 = [42, 0, -4], spout = (a: number, h: number): number => 1 + (h > 100 ? 0.24 : 0) * Math.exp(-(Math.pow((a - Math.PI) / 0.3, 2))), grip: Vec3[] = [[91, 118, -4], [105, 121, -4], [114, 111, -4], [114, 94, -4], [105, 58, -4], [87, 44, -4]];
  b.lathe(p.paint({ finish: 'plastic', color: '#e9e8e3' }), at, [[27, 0], [28, 104], [23, 118], [12, 126], [12, 131]], 16, 50);
  b.lathe(p.paint({ finish: 'plastic', color: '#3f77ad' }), at, [[14.5, 130], [14.5, 152], [12.5, 154], [0, 154]], 13, 50);
  onto(p, 'gloss', '#3f82c4', [-62, 0], 28.6, 4, 7, (u, v) => [(u - 0.5) * 28 * (v < 0.36 ? Math.sqrt(1 - Math.pow((0.36 - v) / 0.36, 2)) : Math.pow(Math.cos((v - 0.36) / 0.64 * Math.PI / 2), 1.25)), 34 + v * 46]);
  for (const [color, kind, rings] of [['#e4ece9', 'glass', [[42, 0], [45, 4], [53, 140]]], ['#e4ece9', 'glass', [[49.6, 140], [42, 8]]], ['#c3d3cc', 'surface', [[53.2, 139.6], [49.6, 140.4]]]] as const) round(p, 'gloss', color, rings, { at: jug, columns: 18, form: (a, j) => spout(a, rings[j]![1]), kind });
  b.tube(clear(p), grip, 5, { segments: 6, caps: false }); wire(p, p.paint({ finish: 'gloss', color: '#c3d3cc' }), grip, 2);
  b.lathe(clear(p, '#a9c4cc'), jug, [[41, 9], [45, 72], [0, 72]], 18, 50); lip(p, [42, 72.3, -4], 45.8, 1.8, 18, '#dbe6e6');
  times(6, (k) => onto(p, 'gloss', '#b8453a', [42, -4], 46 + (24 + k * 16) * 0.055, 2, 1, (u, v) => [(u - 0.5) * (k % 2 ? 22 : 12) + 14, 24 + k * 16 + v * 1.8]));
};
const ice = (p: Piece): void => {
  const { b } = p, at: Vec3 = [0, 0, 0];
  b.lathe(clear(p), at, [[31, 0], [34, 3], [39, 190], [38.4, 192], [36.6, 190], [31.4, 16], [0, 13]], 20, 60);
  lip(p, [0, 192.2, 0], 38.6, 2.4, 20); lip(p, [0, 12, 0], 32, 6, 20, '#cfdcd7');
  b.lathe(clear(p, '#a9c4cc'), at, [[31.2, 17], [35.4, 150], [0, 150]], 20, 50); lip(p, [0, 150.3, 0], 35.8, 1.8, 20, '#dbe6e6');
  b.place([2, 141, 1], 28, () => {
    b.box(clear(p), [-21, -21, -21], [21, 21, 21], { bevel: 5, bake: false, occlude: false });
    b.box(p.paint({ finish: 'gloss', color: '#e6eff2' }, 'frosted'), [-19.6, -19.6, -19.6], [19.6, 19.6, 19.6], { bevel: 6, bake: false, occlude: false });
  }, { pitch: 14, roll: 17 });
};

export const food: PieceSet = {
  jar: { size: [0.2, 0.24, 0.14], mount: 'top', build: looks([almostEmpty, full, honey, pickles]) },
  bottle: { size: [0.24, 0.28, 0.16], mount: 'top', build: looks([milk, yogurt, oil, descaler, ice]) },
  ...boards, ...bowls, ...pots, ...produce,
};
