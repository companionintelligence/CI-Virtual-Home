import { add, cross, dot, scale, subtract, unit, type Brush, type Face, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { loft as rings } from '../b/shapes';
import { LOOSE, TAU, blend, times } from '../c/common';
import { cushion } from '../d/shapes';
import { board } from '../o/common';
import { LEVEL, block, both, inMillimetres, snail, wire } from './toys2';

const wax = (p: Piece, color: string): Brush => p.paint({ finish: 'paintedWood', color }), card = (p: Piece, color: string): Brush => p.paint({ finish: 'paper', color });
const about = (p: Piece, by: number): number => (p.random() * 2 - 1) * by;

/** A toddler's leather shoe, its toe toward +z. */
function babyShoe(p: Piece): void {
  const { b } = p, leather = (color: string): Brush => p.paint({ finish: 'leather', color }), lace = p.paint({ finish: 'cotton', color: '#d9c9a6' });
  rings(b, leather('#4a3222'), [{ y: 0, x: 24.5, z: 57, n: 2.3 }, { y: 6, x: 25, z: 57.5, n: 2.3 }], 10);
  rings(b, leather('#7d5133'), ([[6, 24, 56, 0, 1], [20, 24.5, 55, -1, 1], [32, 21.5, 44, -11, 1], [43, 18, 30, -25, 1], [58, 18, 27, -28, 1], [42, 15, 24, -27, 0.4], [14, 0.1, 0.1, -20, 0.12]] as const).map(([y, x, z, cz, light]) => ({ y, x, z, cz, light, n: 2.3 })), 10);
  for (const i of [0, 1]) wire(b, lace, [[-15, 32 + i * 7, 12 - i * 7], [0, 38.5 + i * 7, 14 - i * 7], [15, 32 + i * 7, 12 - i * 7]], 1.8, LEVEL);
}
/** Pushed toward +x by a rail at its back; a few blocks ride along. */
function pushCart(p: Piece): void {
  const { b } = p, pine = p.paint({ finish: 'pine', color: '#d2ab77' }), red = wax(p, '#b23a2c'), rubber = p.paint({ finish: 'rubber', color: '#35332f' });
  b.place([2, 0, -58], -24, () => {
    block(b, pine, [-150, 62, -105], [150, 72, 105], 2); both((s) => block(b, pine, [-150, 71, s * 99 - 6], [150, 132, s * 99 + 6], 3)); for (const x of [-144, 144]) block(b, pine, [x - 6, 71, -93], [x + 6, 132, 93], 3);
    both((s) => {
      wire(b, pine, [[s * 104, 50, -118], [s * 104, 50, 118]], 12, { ...LEVEL, sides: 6 });
      for (const x of [-104, 104]) b.place([x, 48, s * 118], s > 0 ? 0 : 180, () => { b.lathe(rubber, [0, 0, 0], [[41, -10], [47, -8], [47, 8], [41, 10]], 16, 60); b.lathe(pine, [0, 0, 0], [[41, 9], [0, 10]], 16); b.lathe(pine, [0, 0, 0], [[0, -9], [41, -9]], 10); b.lathe(red, [0, 0, 0], [[10, 9], [8, 16], [0, 17]], 8); }, { pitch: 90 });
      b.place([-142, 70, s * 112], 0, () => b.box(pine, [-15, -10, -7], [15, 400, 7], { ...LOOSE, bevel: 4, upright: true, skip: ['B', 'T'] }), { roll: 11 });
    });
    b.cylinder(red, [-216, 452, -142], [-216, 452, 142], 13, { segments: 12, bevel: 4 }); wire(b, pine, [[-177, 250, -106], [-177, 250, 106]], 8, { ...LEVEL, sides: 6 });
    for (const [x, y, z, turn, w, h, d, color] of [[-96, 72, -40, 12, 46, 46, 46, '#4b7494'], [-34, 72, 34, -20, 46, 46, 46, '#d9a63c'], [-90, 72, 48, 30, 40, 40, 40, '#c4573a'], [34, 72, -34, 8, 90, 42, 42, '#6b8d55'], [92, 72, 44, -14, 42, 42, 42, '#c99a68'], [-38, 72, -34, 40, 36, 74, 36, '#e3d8bf'], [32, 114, -34, 24, 40, 40, 40, '#c4573a']] as const) b.place([x, y, z], turn, () => block(b, wax(p, color), [-w / 2, 0, -d / 2], [w / 2, h, d / 2], 3));
    b.lathe(wax(p, '#8a6f9c'), [40, 72, 42], [[20, 0], [20, 43], [17, 46], [0, 46]], 12);
  });
  b.place([-52, 0, 210], 98, () => babyShoe(p)); b.place([72, 0, 230], 84, () => babyShoe(p));
}

/** Tin sides of red and white wedges between two hoops, and a skin with two sticks on it. */
function drum(p: Piece): void {
  const { b } = p, r = 128, h = 168, n = 13, tin = (color: string): Brush => p.paint({ finish: 'gloss', color }), hoop = tin('#d8a944'), stick = p.paint({ finish: 'wax', color: '#c79a63' });
  const wedge = (brush: Brush, i: number, up: boolean): void => b.grid(brush, 3, 3, (u, v) => { const wide = up ? 1 - v : v, a = (i + (up ? 0 : 0.5) + 0.5 + (u - 0.5) * wide) / n * TAU, y = 12 + (h - 24) * v; return [r * Math.cos(a), y, -r * Math.sin(a)]; });
  for (let i = 0; i < n; i++) { wedge(tin('#b3372b'), i, true); wedge(tin('#e9e1cf'), i, false); }
  for (const y of [0, h - 18]) b.lathe(hoop, [0, y, 0], [[r - 2, 0], [r + 5, 1.5], [r + 6, 9], [r + 5, 16.5], [r - 3, 18]], 32, 60);
  b.lathe(p.paint({ finish: 'canvas', color: '#e3d6b8' }), [0, h - 4, 0], [[r - 2, 0], [r - 26, 1], [0, 1.4]], 28);
  for (const [x, z, turn, lift] of [[4, 6, 28, 0], [-8, 14, -24, 9]] as const) b.place([x, h + 8.5 + lift * 0.5, z], turn, () => b.along([-128, 0, 0], [124, 0, 0], () => b.lathe(stick, [0, 0, 0], [[0, 0], [6, 2], [6.5, 20], [5.5, 160], [3.8, 222], [3.8, 230], [8.5, 239], [8, 249], [0, 254]], 9, 70)), { roll: lift ? 2.4 : 0 });
}

/** Twelve black and twenty white panels, each drawn in along its seams. */
function ball(p: Piece): void {
  const { b } = p, r = 110, g = (1 + Math.sqrt(5)) / 2, tips = [-1, 1].flatMap((s) => [-g, g].flatMap((t): Vec3[] => [[0, s, t], [s, t, 0], [t, 0, s]])).map(unit), near = Math.cos(1.2);
  const next = tips.map((a) => tips.filter((c) => c !== a && dot(a, c) > near)), whites = ['#dcd4c3', '#c9bea8', '#e2dccd'].map((color) => p.paint({ finish: 'leather', color })), black = p.paint({ finish: 'leather', color: '#2c2a28' });
  const around = (axis: Vec3, points: Vec3[]): Vec3[] => { const x = unit(subtract(points[0]!, scale(axis, dot(points[0]!, axis)))), y = cross(axis, x); return points.map((q) => ({ q, a: Math.atan2(dot(q, y), dot(q, x)) })).sort((s, t) => s.a - t.a).map(({ q }) => q); };
  const panel = (brush: Brush, corners: readonly Vec3[]): void => {
    const n = corners.length, middle = unit(corners.reduce<Vec3>((sum, c) => add(sum, c), [0, 0, 0])), dirt = p.random();
    b.grid(brush, n * 2, 2 / b.quality, (u, v) => { const k = Math.round(u * n * 100) / 100 % n, i = Math.floor(k), on = add(scale(corners[i]!, 1 + i - k), scale(corners[(i + 1) % n]!, k - i)), t = [0, 0.16, 1][Math.round(v * 2)]!; return scale(unit(add(scale(on, 1 - t), scale(middle, t))), v < 0.25 ? r - 2.4 : r); }, { closed: true, shade: (u, v) => (v < 0.25 ? 0.34 : 0.82 + 0.18 * Math.sin(u * TAU + dirt * 9) * dirt) });
  };
  const third = (a: Vec3, c: Vec3): Vec3 => scale(add(scale(a, 2), c), 1 / 3);
  b.place([0, r, 0], 20, () => {
    tips.forEach((a, i) => { panel(black, around(a, next[i]!.map((c) => third(a, c)))); next[i]!.forEach((c) => next[i]!.forEach((d) => { if (tips.indexOf(c) > i && tips.indexOf(d) > tips.indexOf(c) && dot(c, d) > near) panel(whites[Math.floor(p.random() * 3)]!, around(unit(add(a, add(c, d))), [third(a, c), third(c, a), third(c, d), third(d, c), third(d, a), third(a, d)])); })); });
  }, { pitch: 24, roll: 12 });
  // Blades of dry grass cling to it and lift off at their tips.
  const straw = p.paint({ finish: 'leaf', color: '#a08340' }, 'thin');
  for (const [turn, high, long, bend] of [[0.5, 0.62, 84, 16], [0.95, 0.5, 70, -14], [0.1, 0.2, 62, 12], [2.2, 0.3, 76, 14], [-0.6, 0.8, 58, 10], [1.5, 0.45, 52, -10], [-1.4, 0.4, 66, 12]] as const) {
    const c = Math.cos(high), n: Vec3 = [c * Math.sin(turn), Math.sin(high), c * Math.cos(turn)], side = unit(cross([0, 1, 0], n)), rise = cross(n, side);
    b.grid(straw, 1, 5, (u, v) => { const s = (v - 0.4) * long, wide = (u - 0.5) * 4.8 * (1 - v * 0.9); return add(scale(unit(add(scale(n, r), add(scale(side, s * 0.8 + wide * 0.6), scale(rise, s * 0.6 - wide * 0.8 + bend * v * v)))), r + 1.2 + 14 * Math.pow(v, 3)), [0, r, 0]); });
  }
}

/** Blocks glued into a dragon, neck and head toward +x: [x, y, z] in blocks. */
const GREEN = [[-7, 0, 0], [-6, 0, 0], [-5, 0, 0], [-5, 1, 0], [-4, 1, 0], [-3, 1, 0], [-2, 1, 0], [-1, 1, 0], [0, 1, 0], [1, 1, 0], [-2, 2, 0], [-1, 2, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [2, 3, 0], [3, 3, 0], [3, 4, 0], [3, 5, 0], [4, 5, 0], [5, 5, 0], [-2, 0, -1], [-2, 0, 1], [1, 0, -1], [1, 0, 1], [-2, 1, -1], [-2, 1, 1], [1, 1, -1], [1, 1, 1]] as const;
const WING = [[-1, 3, 1], [0, 3, 1], [-2, 3, 1], [-1, 4, 2], [-2, 4, 2], [-2, 5, 3]] as const, SIDES = [['E', 1, 0, 0], ['W', -1, 0, 0], ['T', 0, 1, 0], ['B', 0, -1, 0], ['S', 0, 0, 1], ['N', 0, 0, -1]] as const;
function dragon(p: Piece): void {
  const { b } = p, c = 27, h = c / 2, tone = (): string => ['#5b8449', '#50783f', '#688f54'][Math.floor(p.random() * 3)]!, dark = card(p, '#2c2a22');
  const cells = [...GREEN.map(([x, y, z]) => ({ x, y, z, color: tone() })), ...[1, -1].flatMap((s) => WING.map(([x, y, z]) => ({ x, y, z: s * z, color: '#d07a33' })))], taken = new Set(cells.map(({ x, y, z }) => `${x},${y},${z}`)), full = (x: number, y: number, z: number): boolean => taken.has(`${x},${y},${z}`);
  b.place([10, 0, -16], -22, () => {
    for (const { x, y, z, color } of cells) {
      const o: Vec3 = [x * c, y * c, z * c];
      block(b, wax(p, color), [o[0] - h, o[1], o[2] - h], [o[0] + h, o[1] + c, o[2] + h], 2, SIDES.filter(([, dx, dy, dz]) => full(x + dx, y + dy, z + dz) || (y === 0 && dy < 0)).map(([name]) => name));
      // Something dark behind the joints, where the softened edges of two blocks meet.
      if (b.quality > 0.7) for (const [dx, dy, dz, ends] of [[1, 0, 0, ['E', 'W']], [0, 1, 0, ['T', 'B']], [0, 0, 1, ['N', 'S']]] as const) if (full(x + dx, y + dy, z + dz)) { const m: Vec3 = [o[0] + dx * h, o[1] + h + dy * h, o[2] + dz * h], k: Vec3 = [dx ? 3 : h - 2.6, dy ? 3 : h - 2.6, dz ? 3 : h - 2.6]; b.box(dark, subtract(m, k), add(m, k), { ...LOOSE, skip: ends as readonly Face[] }); }
    }
    both((s) => b.place([4.3 * c, 5.62 * c, s * (h + 0.3)], s > 0 ? 0 : 180, () => { b.lathe(wax(p, '#ece4d0'), [0, 0, 0], [[5.5, 0], [0, 0.3]], 9); b.lathe(wax(p, '#22201d'), [0, 0.4, 0], [[2.8, 0], [0, 0.3]], 7); }, { pitch: 90 }));
  });
  for (const [x, z, turn] of [[142, 74, 30], [96, 108, -14]] as const) b.place([x, 0, z], turn, () => block(b, wax(p, tone()), [-h, 0, -h], [h, c, h], 2));
}

function piano(p: Piece): void {
  const { b } = p, red = p.paint({ finish: 'gloss', color: '#a83226' }), ivory = p.paint({ finish: 'plastic', color: '#ebe4d2' }), black = p.paint({ finish: 'gloss', color: '#232122' }), gold = p.paint({ finish: 'brass' }), w = 271 / 11;
  b.place([0, 0, 0], -14, () => {
    block(b, red, [-150, 0, -100], [150, 262, -4], 3); block(b, red, [-157, 262, -106], [157, 274, 4], 3, []); block(b, red, [-150, 96, -5], [150, 114, 96], 3, ['N']); block(b, red, [-70, 160, -4], [70, 166, 14], 2, ['N']);
    both((s) => { block(b, red, [s * 143 - 7, 113, -5], [s * 143 + 7, 142, 92], 3, ['B', 'N']); block(b, red, [s * 140 - 9, 0, 74], [s * 140 + 9, 97, 92], 2, ['B', 'T']); block(b, red, [s * 140 - 8, 0, -5], [s * 140 + 8, 14, 75], 2, ['B', 'N', 'S']); });
    block(b, red, [-136, 113, 82], [136, 124, 91], 2, ['B', 'E', 'W']); b.quad(p.paint({ finish: 'velvet', color: '#6f2a2a' }), [-136, 128, 2], [272, 0, 0], [0, 0, -6], { bake: false });
    for (let i = 0; i < 11; i++) { const x = -135.5 + i * w; block(b, ivory, [x + 0.5, 114, 0], [x + w - 0.5, (i === 6 ? 127 : 130) + about(p, 0.4), 81], 1.4, ['B', 'N']); }
    for (const i of [0, 1, 3, 4, 5, 7, 8]) { const x = -135.5 + (i + 1) * w; block(b, black, [x - 7, 129, 0], [x + 7, 138, 50], 1.6, ['B', 'N']); }
    for (const [x0, y0, x1, y1] of [[-132, 156, 132, 158], [-132, 246, 132, 248], [-132, 158, -130, 246], [130, 158, 132, 246], [-132, 24, 132, 26], [-132, 84, 132, 86]] as const) b.quad(gold, [x0, y0, -3.6], [x1 - x0, 0, 0], [0, y1 - y0, 0], { bake: false });
    // Five frames of film, curling where they were cut.
    b.place([-8, 274.4, -50], 7, () => {
      const rise = (x: number): number => 20 * Math.pow(Math.max(0, Math.abs(x) / 95 - 0.35), 2) + 0.6, flat = (color: string, x: number, z0: number, z1: number): void => b.grid(p.paint({ finish: 'gloss', color }), 2 / b.quality, 1, (u, v) => { const q = x - 16.5 + 33 * u; return [q, rise(q) + 0.5, z1 + (z0 - z1) * v]; });
      b.grid(p.paint({ finish: 'gloss', color: '#3a2a20' }, 'thin'), 14, 1, (u, v) => { const x = -95 + 190 * u; return [x, rise(x), 17.5 - 35 * v]; });
      ['#b98a52', '#8fa3a0', '#c9a06a', '#7f8f78', '#a87858'].forEach((color, i) => { const x = -76 + i * 38, z = 1 + (i % 3) * 2; flat(blend(color, '#f3e3c4', 0.35), x, -11, z); flat(blend(color, '#3a2a20', 0.45), x, z, 11); });
      const hole = card(p, '#c8a284'); if (b.quality > 0.7) for (let i = 0; i < 20; i++) both((s) => { const x = -90.2 + i * 9.5; b.quad(hole, [x - 1.6, rise(x) + 0.4, s * 14.4 + 1.2], [3.2, 0, 0], [0, 0, -2.4], { bake: false }); });
      b.grid(p.paint({ finish: 'wax', color: '#e2b62f' }), 16, 1, (u, v) => { const a = u * TAU, k = 1 + 0.05 * Math.sin(3 * a + 1), x = 38 + (21 - 2.6 * v) * k * Math.cos(a); return [x, rise(x) + 0.9, -(16.5 - 2.6 * v) * k * Math.sin(a)]; }, { closed: true });
    });
  });
}

/** One side of a puzzle piece from `a` to `c`, without its end; its knob stands out to the right of travel for `way` 1. */
const knob = ([ax, az]: Vec2, [cx, cz]: Vec2, way: number, fine: boolean): Vec2[] => (way ? fine ? [[0, 0], [0.4, 0], [0.33, 0.21], [0.67, 0.21], [0.6, 0]] as const : [[0, 0], [0.34, 0], [0.5, 0.24], [0.66, 0]] as const : [[0, 0]] as const).map(([t, o]) => [ax + (cx - ax) * t - (cz - az) * o * way, az + (cz - az) * t + (cx - ax) * o * way]);
/** Joined pieces in each row, from the left; the picture's top row comes first. */
const JOINED = [4, 3, 5, 8, 8];
function jigsaw(p: Piece): void {
  const { b } = p, near = b.quality > 0.7, e = 44, wide = 8, deep = 5, ink = (color: string): Brush => p.paint({ finish: 'gloss', color }), edge = card(p, '#a9957a'), way = (i: number, j: number, k: number): number => ((i * 7 + j * 5 + k * 3) % 4 < 2 ? 1 : -1), done = (i: number, j: number): boolean => i >= 0 && i < (JOINED[j] ?? 0), at = (i: number, j: number): Vec2 => [i * e, j * e];
  /** Sides 0 to 3 of a piece are its back, left, front and right, so that it is followed counter-clockwise. */
  const side = (i: number, j: number, k: number): Vec2[] => { const c = [at(i + 1, j), at(i, j), at(i, j + 1), at(i + 1, j + 1)]; return knob(c[k]!, c[(k + 1) % 4]!, k === 0 ? (j ? way(i, j, 0) : 0) : k === 1 ? (i ? way(i, j, 1) : 0) : k === 2 ? (j < deep - 1 ? -way(i, j + 1, 0) : 0) : i < wide - 1 ? -way(i + 1, j, 1) : 0, near); };
  block(b, p.paint({ finish: 'plywood', color: '#cdb081' }), [-289, 0, -138], [103, 6, 122], 1.5);
  b.place([-269, 6, -118], 0, () => {
    // Around all that is joined, counter-clockwise from the back right corner of the top row.
    const rim: Vec2[] = [], STEP = [[0, -1], [-1, 0], [0, 1], [1, 0]] as const;
    let i = JOINED[0]! - 1, j = 0, k = 0;
    do { rim.push(...side(i, j, k)); const [ax, ay] = STEP[(k + 1) % 4]!, [bx, by] = STEP[k]!; if (!done(i + ax, j + ay)) k = (k + 1) % 4; else if (done(i + ax + bx, j + ay + by)) { i += ax + bx; j += ay + by; k = (k + 3) % 4; } else { i += ax; j += ay; } } while (!(i === JOINED[0]! - 1 && j === 0 && k === 0) && rim.length < 300);
    let up = near ? 4 : 1;
    b.prism(ink('#93b7c4'), rim, 0, up, { sides: near ? edge : null, bake: false });
    const layer = (color: string, points: readonly Vec2[]): void => { up += 0.12; b.prism(ink(color), points, 0, up, { sides: null, bake: false }); }, round = (color: string, x: number, z: number, r: number, many: number, squash = 1): void => { const n = b.segments(many, 6); layer(color, times(n, (q): Vec2 => [x + r * Math.cos(q / n * TAU), z + r * squash * Math.sin(q / n * TAU)])); };
    round('#e3b944', 150, 24, 13, 12); round('#e6e6dc', 44, 26, 20, 10, 0.4); round('#e6e6dc', 58, 21, 14, 10, 0.55);
    layer('#7f9c54', [[0, 220], [352, 220], [352, 147], [290, 151], [228, 146], [196, 128], [150, 112], [100, 108], [50, 114], [0, 126]]);
    layer('#6a8746', [[0, 178], [90, 158], [200, 172], [352, 184], [352, 194], [200, 184], [90, 172], [0, 194]]); layer('#92ad62', [[0, 212], [120, 190], [250, 200], [352, 210], [352, 220], [0, 220]]);
    layer('#3b3a38', [[104, 62], [109, 62], [109, 84], [104, 84]]); layer('#b5382c', [[42, 104], [42, 84], [50, 80], [54, 52], [84, 52], [88, 80], [124, 82], [126, 104]]); layer('#cfe0dc', [[58, 58], [80, 58], [83, 78], [56, 78]]);
    for (const [x, z, r] of [[58, 102, 21], [114, 109, 13]] as const) { round('#2f2d2b', x, z, r, 14); round('#dca83a', x, z, r * 0.45, 9); }
    // The cuts between them.
    const cut = ink('#4f5a4c');
    JOINED.forEach((n, y) => { for (let x = 0; x < n; x++) for (const q of [0, 1]) if (done(x + STEP[q]![0], y + STEP[q]![1])) { const line = near ? side(x, y, q) : [side(x, y, q)[0]!], last = side(x, y, q + 1)[0]!; [...line, last].reduce((from, to) => { const l = Math.hypot(to[0] - from[0], to[1] - from[1]), n: Vec3 = [(to[1] - from[1]) / l * 0.7, 0, -(to[0] - from[0]) / l * 0.7]; b.polygon(cut, [[from[0] + n[0], up + 0.2, from[1] + n[2]], [to[0] + n[0], up + 0.2, to[1] + n[2]], [to[0] - n[0], up + 0.2, to[1] - n[2]], [from[0] - n[0], up + 0.2, from[1] - n[2]]], { bake: false }); return to; }); } });
  });
  const spare = JOINED.flatMap((n, y) => times(wide - n, (q): Vec2 => [n + q, y]));
  spare.forEach(([i, j], q) => b.place([144 + (q % 3) * 58 + about(p, 5), 0, -138 + Math.floor(q / 3) * 74 + about(p, 8)], p.random() * 360, () => { const shift = ([x, z]: Vec2): Vec2 => [x - (i + 0.5) * e, z - (j + 0.5) * e]; b.prism(ink(q % 5 === 1 ? '#a9c6ce' : '#93b7c4'), [0, 1, 2, 3].flatMap((k) => side(i, j, k)).map(shift), 0, 4, { sides: edge, bake: false }); if (q % 4 === 2) b.prism(ink('#e6e6dc'), [[-22, -6], [-22, 8], [6, 9], [15, 1], [2, -8]], 0, 4.2, { sides: null, bake: false }); }));
}

/** A tower of parcel cardboard whose four gutters send a marble from side to side; a flag marks every turn. */
function marbleRun(p: Piece): void {
  const { b } = p, brown = card(p, '#a48a68'), pale = card(p, '#bda380'), tape = card(p, '#ddcfa8'), stick = p.paint({ finish: 'wax', color: '#d9bd8c' }), gutter: Vec2[] = [[-24, 0], [-24, 25], [-21, 25], [-21, 3], [21, 3], [21, 25], [24, 25], [24, 0]];
  b.place([-14, 0, -88], -10, () => {
    block(b, brown, [-172, 0, -86], [172, 5, 86], 1);
    for (const x of [-138, 138]) { both((s) => block(b, brown, [x - 12, 4, s * 48 - 12], [x + 12, 520, s * 48 + 12], 1.5)); block(b, pale, [x - 8, 498, -37], [x + 8, 512, 37], 1, ['N', 'S']); }
    both((s) => block(b, pale, [-126, 500, s * 48 - 3], [126, 514, s * 48 + 3], 1, ['E', 'W']));
    ['#c0553b', '#d3a23a', '#4d7fa3', '#6d9455'].forEach((color, i) => {
      const s = i % 2 ? -1 : 1, y = 440 - i * 108, end = -s * 146;
      b.sweep(i % 2 ? brown : pale, gutter, [[s * 152, y, 0], [-s * 112, y - 70, 0]]); block(b, brown, [end - 2, y - 88, -30], [end + 2, y - 22, 30], 0.8);
      // Strips across the posts carry it, stuck on with tape.
      for (const [x, at] of [[s * 138, y - 1], [-s * 138, y - 80]] as const) { block(b, pale, [x - 7, at - 9, -38], [x + 7, at - 1, 38], 1, ['N', 'S']); const slip = about(p, 0.16); b.quad(tape, [x - 12.5, at - 16 + about(p, 3), 60.5], [25, 25 * slip, 0], [-17 * slip, 17, 0], { bake: false }); }
      b.cylinder(stick, [end, y - 60, 61.5], [end, y + 26, 63], 2, { segments: 5, bevel: 0 });
      b.grid(p.paint({ finish: 'paper', color }, 'thin'), 4, 1, (u, v) => [end - s * 60 * u, y + 24 - 17 * u - (40 - 33 * u) * v, 63 + 5 * Math.sin(u * 5 + i)]);
    });
  });
  b.place([96, 0, 172], 10, () => {
    const lid = card(p, '#6d8797'), inside = card(p, '#c7b390'), W = 118, D = 72, h = 30, wall = (brush: Brush, sx: number, sz: number, tx: number, tz: number, k0: number, y0: number, k1: number, y1: number): void => b.polygon(brush, [[sx * (W - k0), y0, sz * (D - k0)], [tx * (W - k0), y0, tz * (D - k0)], [tx * (W - k1), y1, tz * (D - k1)], [sx * (W - k1), y1, sz * (D - k1)]], { bake: false });
    for (const [sx, sz, tx, tz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]] as const) { wall(lid, sx, sz, tx, tz, 0, 0, 0, h); wall(lid, sx, sz, tx, tz, 0, h, 3, h); wall(inside, sx, sz, tx, tz, 3, h, 3, 2); }
    b.quad(inside, [-W, 2, D], [2 * W, 0, 0], [0, 0, -2 * D], { bake: false });
    for (const [color, x, z] of [['#4f7f6c', -70, 20], ['#b5623a', -46, 34], ['#54799c', -58, -18], ['#c9a03c', 22, 8], ['#7a5b86', 48, -36], ['#8fa5a0', 84, 40]] as const) b.ellipsoid(p.paint({ finish: 'gloss', color }), [x, 13, z], [11, 11, 11], { segments: 10 });
  });
}

/** Lies across a floor cushion, with a phone put down beside it. */
function bigSnail(p: Piece): void {
  const { b } = p;
  cushion(b, p.paint({ finish: 'canvas', color: '#d3a63c' }), [-285, 0, -205], [165, 74, 205], { radius: 34, corner: 62, crown: 16, whole: false }); b.place([-52, 82, 6], -24, () => snail(p, { body: '#76884f', stripes: ['#cf7d3e', '#e8dcc2'], size: 300 }));
  b.place([232, 0, 84], 16, () => { board(b, p.paint({ finish: 'gloss', color: '#34383c' }), [0, 0], 76, 158, 11, 0, 8.4, { ease: 1.6, corners: 3, bottom: false, bake: false }); board(b, p.paint({ finish: 'gloss', color: '#101316' }), [0, 0], 72, 154, 9, 8.2, 8.7, { ease: 0.2, corners: 3, bottom: false, bake: false }); });
}

const FLOOR = [pushCart, drum, ball, dragon, piano, (p: Piece) => p.b.place([0, 0, 0], 0, () => jigsaw(p), { scale: 0.97 }), marbleRun, bigSnail];
export const floorToy = (p: Piece): void => { const i = (Number(p.item.n) || 1) - 1; inMillimetres(p, () => FLOOR[i]!(p), 2); };
