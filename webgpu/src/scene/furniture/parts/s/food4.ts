import type { Finish, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { TAU, beads, between, body, clear, filling, fork, knife, lip, looks, mix, round, spoon, spots, strewn, times, uneven, wire, type Stop } from './food2';
import { egg } from './food3';

const STEEL = '#c0c4c6', WOOD = '#bf935f', WHITE = '#e9e6de', BLUE = '#24365e';

/** A bowl, turned: outside from its foot up, a rim in a color of its own, and as much of the inside as shows above what fills it to `level`. */
function bowl(p: Piece, at: Vec3, r: number, h: number, { out = WHITE, rim = BLUE, inside = out, foot = r * 0.5, level = 0, columns = 22, finish = 'porcelain' }: { out?: string | undefined; rim?: string; inside?: string; foot?: number; level?: number; columns?: number; finish?: Finish } = {}): void {
  const { b } = p, wall = (k: number): number => foot + (r - foot) * Math.pow(Math.sin(k * Math.PI / 2), 0.8), turn = (color: string, line: readonly Vec2[]): void => b.lathe(p.paint({ finish, color }), at, line, columns, 60);
  turn(out, [[foot, 0], [wall(0.36), h * 0.32], [r + 1, h - 3.4]]); turn(rim, [[r + 1, h - 3.4], [r - 2.4, h + 0.4]]);
  turn(inside, level > 0 ? [[r - 2.4, h + 0.4], [wall(level / h) - 3, level - 4]] : [[r - 2.4, h + 0.4], [wall(0.4) - 3, h * 0.36], [foot * 0.9, 6], [0, 5]]);
}
const plate = (p: Piece, at: Vec3, r: number, columns = 20, color = WHITE): void => p.b.lathe(p.paint({ finish: 'porcelain', color }), at, [[r * 0.6, 0], [r, 15], [r - 1.6, 16.8], [r * 0.7, 7], [0, 6]], columns, 14);

const chickpeas = (p: Piece): void => {
  const { b, item: { color = '#e6cd94' } } = p, r = 116, h = 84;
  bowl(p, [0, 0, 0], r, h, { level: 72, columns: 24 });
  const top = filling(p, 'cork', color, [0, 0, 0], 109, 71, { bulge: 17, wild: 3, fine: 0.33, columns: 24 });
  beads(p, 'wax', [color, mix(color, '#8a6636', 0.12), mix(color, '#fff6e0', 0.2)], strewn(p, 30, 102, [0, 0], (x, z) => top(x, z) - 1), [8.8, 5, 8], 9, 'pebble');
  b.place([34, 92, -24], 150, () => spoon(p, 'oak', WOOD, 168, 24, { thick: 5.2, high: 13 }), { roll: 24 });
};
const popcorn = (p: Piece): void => {
  const { random } = p, x = -14, z = -10, white = ['#f7efd8', '#f6e9c4', '#f7efd8', '#efd28a'], lumps = uneven(p, 6, 5);
  bowl(p, [x, 0, z], 118, 82, { rim: '#3a5f94', level: 74, columns: 20 });
  round(p, 'cork', '#eedcae', [[110, 72], [88, 92], [46, 106], [0, 110]], { at: [x, 0, z], columns: 16, over: true, fine: 0.5, lift: (a, j) => (j % 3 ? lumps(a, j * 2) : 0), colors: ['#c49d58', '#e6cb8e', '#ecd9a6', '#e8d198'] });
  // Each is two lumps burst out of one another, knobbly all over.
  const puff = ([px, py, pz]: Vec3, k: number, tilt: number): void => beads(p, 'cork', [white[Math.floor(random() * 4)]!, white[Math.floor(random() * 3)]!], times(2, (i): Vec3 => { const a = i * 2.6 + px; return [px + Math.cos(a) * 7 * k, py + i * 2, pz + Math.sin(a) * 7 * k]; }), [11 * k, 12 * k, 10 * k], tilt, 'pebble', { foot: '#b8761c', fine: 0.7 });
  for (const at of strewn(p, 20, 97, [x, z], (px, pz) => 106 - Math.pow(Math.hypot(px - x, pz - z) / 100, 2) * 26)) puff(at, between(p, 1.1, 1.5), 22);
  for (const [px, pz] of [[122, 44], [96, 102], [128, 84]] as const) puff([px, 0, pz], 0.95, 0);
};
const toast = (p: Piece): void => {
  const { b } = p, bumps = uneven(p, 0.02), burnt = uneven(p, 1, 3), slice = (a: number): number => { const c = Math.cos(a), s = Math.sin(a), n = Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), 0.2); return (1 + (s > 0.3 ? 0.09 * Math.abs(c) : -0.03) - (s > 0.8 ? 0.05 * (1 - Math.abs(c) * 3) : 0)) / n + bumps(a); };
  plate(p, [-18, 0, 0], 112);
  for (const [x, y, z, turn, roll] of [[-52, 8, 4, 12, 0], [8, 18, -6, -16, -12]] as const) b.place([x, y, z], turn, () => {
    round(p, 'plaster', '#c58f4c', [[42, 0], [43.5, 4], [42.5, 12.4], [35, 13.4], [0, 13]], { columns: 20, over: true, form: slice, colors: (a, j) => (j < 2 ? '#8a5226' : j === 2 ? '#74401a' : mix('#d3a058', '#8a5324', Math.max(0, burnt(a, j * 3)) * 0.8)) });
    round(p, 'gloss', '#eccb62', [[29, 12.6], [26, 14.4], [0, 14.8]], { at: [2, 0, 1], columns: 13, form: (a) => 1 + burnt(a + 2) * 0.24, colors: ['#d3a246', '#e8c766', '#efd57e'] });
    b.box(p.paint({ finish: 'wax', color: '#f0dc92' }), [-9, 14, -7], [8, 20.5, 6], { bevel: 2, bake: false, skip: ['B'], occlude: false });
  }, { roll });
  b.place([104, 0, 104], 82, () => knife(p, 208, 19, 'steel', STEEL, 0.46));
};
const dinner = (p: Piece): void => {
  const { b } = p, x = -34, brown = uneven(p, 1, 3), knob = uneven(p, 0.09);
  plate(p, [x, 0, 0], 112, 18, '#e6e3da');
  const roast = (stops: readonly Stop[], columns: number): void => body(p, 'leather', '#b06a2a', stops, { columns, fine: 2, form: (a, j) => 1 + knob(a, j), colors: (a, j) => mix('#cf8a3c', '#6b3210', 0.35 + brown(a, j * 1.6) * 0.8), floor: 6.5 });
  roast([[x - 78, 20, -34, 4], [x - 70, 24, -36, 19], [x - 48, 28, -36, 28], [x - 22, 27, -30, 25], [x + 2, 22, -22, 13], [x + 18, 18.5, -16, 6.5]], 10);
  body(p, 'wax', '#e6d8bd', [[x + 16, 19, -17, 5], [x + 38, 17, -8, 4.6], [x + 45, 17.5, -10, 7.5], [x + 50, 17, -5, 0]], { columns: 6 });
  roast([[x - 72, 14, 22, 0], [x - 64, 18, 20, 18], [x - 40, 22, 16, 24], [x - 18, 17, 14, 17], [x - 8, 12, 13, 0]], 8);
  for (const [px, pz, r, turn] of [[-30, 62, 20, 20], [8, 70, 18, 70], [-64, 58, 17, 130]] as const) b.place([x + px, 6, pz], turn, () => round(p, 'wax', '#d9a441', [[r * 0.8, 0], [r, r * 0.55], [r * 0.7, r * 1.2], [0, r * 1.36]], { columns: 8, form: (a) => (1 + knob(a)) * (1 + 0.22 * Math.abs(Math.cos(a))), colors: (a, j) => mix('#e0b355', '#a9641f', 0.3 + brown(a + r, j * 2) * 0.8) }));
  const heap: Vec3 = [x + 56, 0, 34];
  round(p, 'cork', '#7ba345', [[31, 7], [26, 13], [13, 18], [0, 19]], { at: heap, columns: 11, over: true, fine: 0.62, form: (a) => 1 + knob(a) });
  beads(p, 'wax', ['#6d9a3a', '#83ae4c', '#5c8730'], times(b.segments(6), (i): Vec3 => { const a = 1.4 + i * 0.8, k = i < 5 ? between(p, 36, 42) : 16, px = heap[0] + Math.cos(a) * k, pz = heap[2] + Math.sin(a) * k; return [px, i < 5 ? 6 + Math.max(0, Math.hypot(px - x, pz) - 78) * 0.31 : 14.4, pz]; }), [4.8, 7, 4.6], 10, 'pebble');
  b.place([94, 0, 98], 90, () => fork(p, 196)); b.place([126, 0, 98], 90, () => knife(p, 210, 19, 'steel', STEEL, 0.46));
};
const bananas = (p: Piece): void => {
  const { b } = p, wide = [3.6, 4.4, 12, 17.5, 19, 18.6, 15.5, 8, 3.4, 0], bend = (i: number): number => (Math.min(i, 8) / 8 - 0.52) * 2.2;
  bowl(p, [0, 0, 0], 130, 58, { out: '#3d6a92', rim: '#27466a', inside: '#4a7aa3', foot: 62, columns: 22 });
  for (const [turn, x, z, pitch] of [[14, -6, 24, 12], [-6, 2, -22, -16]] as const) b.place([x, 26, z], turn, () => {
    const tone = uneven(p, 1, 3);
    body(p, 'wax', '#e2b93b', wide.map((w, i): Stop => [Math.sin(bend(i)) * 96, 78 - Math.cos(bend(i)) * 77, 0, w, 1.02]), { columns: 9, form: (a) => 1 + 0.045 * Math.cos(5 * a), colors: (a, j) => (j < 1 || j > 7 ? '#4b3218' : j === 1 ? '#8f8a3a' : mix(j === 2 || j === 7 ? '#c9ae3e' : '#e6c044', '#a87a2a', Math.max(0, tone(a, j * 2.7)) * 0.6)) });
    // Ripe, it shows brown spots of every size.
    spots(p, 'wax', '#4a2a12', '#a5752c', times(b.segments(13), (i) => {
      const t = 2.4 + (i * 0.618 % 1) * 4.4, c = bend(t), w = (wide[Math.floor(t)]! + (wide[Math.ceil(t)]! - wide[Math.floor(t)]!) * (t % 1)) * 0.985, q = between(p, -0.35, 1) * (i % 2 ? 1 : -1) + Math.PI / 2 * (pitch > 0 ? 0.8 : 1.2), up: Vec3 = [-Math.sin(c) * Math.sin(q), Math.cos(c) * Math.sin(q), Math.cos(q)];
      return [[Math.sin(c) * 96 + up[0] * w, 78 - Math.cos(c) * 77 + up[1] * w, up[2] * w], up, between(p, 1.8, 5.4)];
    }));
  }, { pitch });
};
const batter = (p: Piece): void => {
  const { b } = p, x = -22, z = -14, steel = p.paint({ finish: 'steel', color: STEEL }), ripple = uneven(p, 1);
  bowl(p, [x, 0, z], 112, 104, { out: '#e0d3b6', rim: '#cdb98f', inside: '#e8ddc4', level: 72, columns: 21, finish: 'ceramic' });
  round(p, 'gloss', '#ecd793', [[102, 70], [70, 74], [34, 71], [0, 75]], { at: [x, 0, z], columns: 21, lift: (a, j) => (j < 3 ? Math.sin(a + j * 1.4) * 2 + ripple(a, j) : 0), colors: ['#dfc470', '#f0dca2', '#e3c878', '#f0dda6'] });
  // The whisk leans, its wires in the batter.
  b.place([x + 8, 66, z - 4], 0, () => {
    times(b.segments(8), (i, _, a = i / b.segments(8) * TAU) => wire(p, steel, ([[30, 0], [32, 28], [20, 60], [5, 86]] as const).map(([q, y]): Vec3 => [Math.cos(a) * q, y, Math.sin(a) * q]), 1.2));
    body(p, 'brushedSteel', STEEL, [[0, 80, 0, 6.5], [0, 92, 0, 7], [0, 104, 0, 7]], { columns: 7 }); body(p, 'steel', STEEL, [[0, 88, 0, 6], [0, 96, 0, 7.4], [0, 128, 0, 8], [0, 132, 0, 0]], { columns: 7 });
  }, { roll: -32, pitch: 6, scale: 0.8 });
  egg(p, [104, 0, 72], '#b97f58', 8); b.place([66, 22.3, 101], 40, () => egg(p, [0, -28, 0], '#a86d47', 8), { pitch: 86 });
};
const lentilSoup = (p: Piece): void => {
  const { b } = p, blue = '#4d6f8f', glaze = { out: blue, rim: '#35506b', inside: '#5d80a0', finish: 'ceramic' as const }, x = 26, z = 42, r = 78, swirl = uneven(p, 1.2, 3);
  bowl(p, [x, 0, z], r, 62, { ...glaze, level: 48, columns: 18 });
  round(p, 'gloss', '#d79a2b', [[72.5, 47], [44, 48], [0, 48.4]], { at: [x, 0, z], columns: 18, over: true, lift: (a, j) => (j === 1 ? swirl(a, j) : 0), colors: (a, j) => mix('#dca23a', '#b9741c', 0.3 + swirl(a, j * 3) * 0.4) });
  beads(p, 'wax', ['#c9851f', '#e6b75a', '#5f8436'], strewn(p, 13, 60, [x, z], () => 47.6), [4.4, 2, 4.4], 10);
  b.place([x + 24, 46, z + 4], 28, () => spoon(p, 'steel', STEEL, 140, 15, { columns: 8, thick: 2.6, high: 6 }), { roll: 24 });
  // Three empty ones, each sunk into the last.
  for (const [i, level] of [20, 20, 0].entries()) bowl(p, [-66 + i * 3, i * 24, -48 - i * 2], r, 62, { ...glaze, level, columns: 14 });
};
const dishes = (p: Piece): void => {
  const { b, random } = p, x = -52, z = 8, china = (i: number) => p.paint({ finish: 'porcelain', color: i % 2 ? '#c6d0d3' : WHITE }), dull = '#a4a9ac';
  for (const [i, dx, dz] of [[0, 0, 0], [1, 9, -5], [2, -7, 6], [3, 6, 1]] as const) b.place([x + dx, i * 10.4, z + dz], random() * 90, () => b.lathe(china(i), [0, 0, 0], i === 3 ? [[66, 4], [88, 13.4], [62, 6], [0, 5]] : [[56, 0], [88, 13.4], [34, 3]], i === 3 ? 17 : 13, 14), { pitch: between(p, -1.4, 1.4), roll: between(p, -1.4, 1.4) });
  beads(p, 'cork', ['#a8703a', '#c99656', '#8a5426'], strewn(p, 8, 56, [x, z], () => 37.4), [3.8, 1.8, 3], 12, 'flat');
  b.place([x - 74, 44, z + 34], 24, () => knife(p, 176, 17, 'steel', dull, 0.46), { roll: -2 });
  for (const [dx, dz, turn] of [[-34, -14, 8], [-28, 12, -10]] as const) b.place([x + dx, 38, z + dz], turn, () => spoon(p, 'steel', dull, 132, 14, { columns: 7, thick: 2.6, high: 6 }));
  for (const [gx, gz, level] of [[70, -62, 26], [112, 8, 16]] as const) { const at: Vec3 = [gx, 0, gz]; b.lathe(clear(p), at, [[25, 0], [31, 100]], 10); lip(p, [gx, 100.2, gz], 31, 2, 10); b.lathe(p.paint({ finish: 'gloss', color: '#e39a26' }), at, [[24.4, 4], [25.6, level], [0, level - 1]], 10, 50); }
  const at: Vec3 = [70, 0, 84], jag = uneven(p, 4, 6);
  b.lathe(china(1), at, [[21, 0], [9, 9], [24, 28], [25, 40]], 10, 40);
  round(p, 'porcelain', '#c08a62', [[23, 38], [20, 53]], { at, columns: 11, lift: (a, j) => jag(a) * j }); round(p, 'plaster', '#efe9dc', [[20, 53], [17, 32], [0, 26]], { at, columns: 11, lift: (a, j) => (j ? 0 : jag(a)), colors: ['#ece5d6', '#b4965a', '#80653a'] });
};
const spices = (p: Piece): void => {
  const { b } = p, x = -34, z = -12, tin = p.paint({ finish: 'steel', color: '#a9aeb1' }), cup = p.paint({ finish: 'steel', color: '#c2c7c9' }), powders = ['#c97a1f', '#d9a521', '#a83222', '#6b4224', '#c4551f', '#b98a3a', '#8a2c1c'];
  b.lathe(tin, [x, 0, z], [[95, 0], [96, 46], [98, 48], [94, 48.6], [92, 6], [0, 6]], 18, 50);
  times(7, (i) => {
    const a = i / 6 * TAU + 0.3, k = i === 6 ? 0 : 61, at: Vec3 = [x + Math.cos(a) * k, 7, z + Math.sin(a) * k];
    b.lathe(cup, at, [[27, 10], [28, 32], [25.6, 22]], 9, 90);
    round(p, 'sand', powders[i]!, [[26, 23.5], [0, between(p, 29, 34)]], { at, columns: 9, over: true });
  });
  b.place([44, 1, 92], 14, () => { b.lathe(cup, [0, 0, 0], [[9, 0], [17, 9]], 9); body(p, 'steel', STEEL, [[16, 8, 0, 5, 0.3], [84, 4, 0, 6, 0.3], [87, 4, 0, 0]], { columns: 5 }); round(p, 'sand', '#dba11d', [[16, 8.6], [10, 14], [0, 16]], { columns: 9, over: true }); });
  const at: Vec3 = [104, 0, 10];
  b.lathe(clear(p), at, [[18, 0], [31, 14], [38, 40]], 13, 60); lip(p, [104, 40.4, 10], 38, 2.4, 13);
  round(p, 'cork', '#d2673a', [[20, 4], [32, 26], [0, 32]], { at, columns: 13, fine: 0.8 });
  beads(p, 'wax', ['#d9713f', '#c95c30', '#e08a58'], strewn(p, 8, 24, [104, 10], () => 28.5), [3.6, 2, 3.6], 25);
};

const stew = (p: Piece): void => {
  const { b, item: { color = '#4c6b3a' } } = p, x = -62, z = 4, r = 98, h = 122, n = 25, coat = p.paint({ finish: 'gloss', color: '#28416b' }), rim = p.paint({ finish: 'gloss', color: '#1b2233' }), pale = p.paint({ finish: 'gloss', color: '#d9d9d4' });
  b.lathe(coat, [x, 0, z], [[r - 10, 0], [r, 8], [r + 1, h - 3]], n, 50); b.lathe(rim, [x, 0, z], [[r + 1, h - 3], [r - 3, h + 0.6]], n); b.lathe(pale, [x, 0, z], [[r - 3, h], [r - 4, h - 50]], n);
  const shade = uneven(p, 1, 3), top = filling(p, 'gloss', color, [x, 0, z], r - 4, h - 47, { wild: 2.4, bulge: 4, columns: n, colors: (a, j) => mix(color, shade(a, j * 2) > 0 ? '#fff0cf' : '#23160a', Math.abs(shade(a, j * 2)) * 0.26) });
  beads(p, 'wax', [mix(color, '#1c2a10', 0.3), mix(color, '#f0e3b8', 0.4), mix(color, '#c98a3a', 0.4)], strewn(p, 11, r - 16, [x, z], top), [10, 4.4, 6.4], 20, 'pebble');
  for (const s of [-1, 1]) b.tube(coat, times(4, (i): Vec3 => { const a = [-0.36, -0.2, 0.2, 0.36][i]!, out = i % 3 ? 19 : -1; return [x + s * (Math.cos(a) * r + out), h - 24 + (i % 3 ? 2 : 0), z + Math.sin(a) * r]; }), 4.3, { segments: 5, caps: false });
  b.place([x + 69, h + 0.8, z + 56], 150, () => spoon(p, 'oak', WOOD, 226, 23, { thick: 5.4, high: 12 }), { roll: -1.4 });
  // The lid stands on its edge behind the right handle, tilted against the pot.
  b.place([x + 146, 0, z - 74], 34, () => b.place([0, r + 2, 0], 0, () => { b.lathe(coat, [0, 0, 0], [[r + 2, 0], [r + 2, 5], [r * 0.62, 16], [0, 22]], 22, 40); b.lathe(rim, [0, 0, 0], [[7, 20], [14, 32], [11, 37], [0, 38]], 9, 50); b.lathe(pale, [0, 0, 0], [[0, 12], [r + 2, 0]], 18); }, { roll: -90 }), { roll: 24 });
};
const pancake = (p: Piece): void => {
  const { b } = p, x = -52, iron = p.paint({ finish: 'blackMetal', color: '#2a2a2b' }), edge = uneven(p, 0.035), brown = uneven(p, 1, 5), blister = uneven(p, 1.2, 4);
  b.lathe(p.paint({ finish: 'oak', color: '#b07f4a' }), [x, 0, 0], [[114, 0], [114, 13.4], [111, 16], [84, 16]], 24, 40);
  b.lathe(iron, [x, 16, 0], [[84, 0], [102, 40], [103, 42.4], [98, 42], [86, 8], [76, 7]], 24, 40);
  round(p, 'plaster', '#c98a3f', [[78, 7.5], [79, 13], [72, 16], [56, 16], [0, 16.4]], { at: [x, 16, 0], columns: 24, over: true, form: (a) => 1 + edge(a), lift: (a, j) => (j === 2 || j === 3 ? blister(a, j) * 0.7 : 0), colors: (a, j) => (j < 2 ? '#ecd09a' : j === 2 ? '#dcab5f' : j === 4 ? '#bd7a33' : mix('#c88a40', '#9d5c22', 0.4 + brown(a) * 0.6)) });
  spots(p, 'plaster', '#8a4a1b', '#bd7a33', strewn(p, 11, 54, [x, 0], () => 32.4).map((at) => [at, [0, 1, 0], between(p, 7, 17)]));
  body(p, 'blackMetal', '#2a2a2b', [[x + 92, 46, 0, 20, 0.36], [x + 116, 52, 0, 12, 0.5], [x + 170, 60, 0, 11, 0.52], [x + 214, 63, 0, 14, 0.44], [x + 228, 62, 0, 12, 0.4], [x + 231, 62, 0, 0]], { columns: 9 });
};

export const bowls: PieceSet = {
  'food-bowl': { size: [0.3, 0.17, 0.26], mount: 'top', build: looks([chickpeas, popcorn, toast, dinner, bananas, batter, lentilSoup, dishes, spices]) },
};
export const pots: PieceSet = {
  'cooking-pot': { size: [0.36, 0.18, 0.28], mount: 'top', build: looks([stew, pancake]) },
};
