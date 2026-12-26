import { curve, subtract, type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { TAU, times } from '../c/common';
import { LEVEL, block, both, inMillimetres, stuffed, wire, type Stop } from './toys2';

const web = (p: Piece, color: string): Brush => p.paint({ finish: 'canvas', color }, 'thin'), BRASS = { finish: 'brass', color: '#c39a4a' } as const;
const ramp = (v: number, from: number, to: number): number => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
/** A flat band of cloth along a soft curve, `wide` in the direction `across`. */
function ribbon({ b }: Piece, brush: Brush, path: readonly Vec3[], wide: number, across: Vec3 = [0, 0, 1], spans = 2): void {
  const line = curve(path, b.quality > 0.7 ? spans : 1), n = line.length - 1;
  b.grid(brush, 1 / b.quality, n / b.quality, (u, v) => { const q = line[Math.round(v * n)]!, k = (u - 0.5) * wide; return [q[0] + across[0] * k, Math.max(0.8, q[1] + across[1] * k), q[2] + across[2] * k]; });
}

/** Ribs run from the brow over the crown to the neck; its front is toward +z. */
function helmet(p: Piece): void {
  const { b } = p, shell = p.paint(p.own('gloss', '#e9e8e2')), foam = p.paint({ finish: 'rubber', color: '#2b2c2e' }), black = web(p, '#26272a');
  /** `side` in degrees from the crown to the rim, `along` 0-1 from the front to the back, `deep` below the outside. */
  const at = (side: number, along: number, deep: number): Vec3 => { const a = along * Math.PI, s = Math.pow(Math.sin(a), 0.8), l = side * Math.PI / 180, r = 1 - deep / 100, low = 13 + 17 * Math.pow(s, 3) * Math.pow(Math.abs(side) / 90, 2); return [90 * s * Math.sin(l) * r, low + 112 * s * Math.pow(Math.cos(l), 0.86) * r * (1 - 0.14 * along), 120 * Math.cos(a) * r]; }, open = (t: number): number => ramp(Math.sin(t * Math.PI), 0.4, 0.75);
  b.place([0, 0, -16], -24, () => {
    b.grid(foam, 7, 6, (u, v) => at(-84 + 168 * u, 0.04 + 0.92 * v, 14));
    // Long vents open between the ribs and close toward both ends.
    for (const middle of [-52, -26, 0, 26, 52]) b.grid(shell, 4 / b.quality, 9, (u, v) => { const k = Math.round(u * 4), t = 0.03 + 0.94 * v, o = open(t), half = 13 - 6.5 * o; return at(middle + [-half, 2 - half, 0, half - 2, half][k]!, t, k % 4 ? (k === 2 ? 0 : 1) : 14 * o + 1); });
    both((s) => {
      b.grid(shell, 3 / b.quality, 9, (u, v) => { const k = Math.round(s > 0 ? u * 3 : 3 - u * 3), t = 0.03 + 0.94 * v, o = open(t); return at(s * [65 + 7 * o, 76, 89, 89][k]!, t, [1 + 12 * o, 0, 1, 16][k]!); });
      ribbon(p, black, [[s * 80, 38, 30], [s * 86, 14, 36], [s * 72, 1.4, 70], [s * 24, 1.4, 112]], 13, [0, 0.3, 1]); ribbon(p, black, [[s * 82, 34, -34], [s * 91, 12, 6], [s * 78, 1.6, 58]], 13, [0, 0.3, 1]);
    });
    block(b, foam, [-22, 0.4, 104], [18, 8, 122], 2);
    // A lanyard loop thrown over the brow; its two ends meet in a clip on the table.
    const orange = web(p, '#d9762a'); both((s) => ribbon(p, orange, [[s * 3 - 8, 126, 14], ...[0.3, 0.2, 0.11, 0.05].map((t, i): Vec3 => { const q = at(s * (7 + 5 * i) - 6, t, -2.2); return q; }), [s * 6 + 28, 1.2, 128], [s * 3 + 46, 1.2, 133]], 11, [0.95, 0, s * 0.3], 1));
    b.place([44, 3, 134], 70, () => wire(b, p.paint({ finish: 'brushedSteel' }), times(7, (i): Vec3 => [7 * Math.cos(i / 7 * TAU), 0, 11 + 11 * Math.sin(i / 7 * TAU)]), 1.8, { ...LEVEL, closed: true }));
  });
}

/** Pressed plastic with a broad ridge and two narrow ones from front to back. */
function hardHat(p: Piece): void {
  const { b } = p, white = p.paint({ finish: 'plastic', color: '#e8e6dd' }), gray = web(p, '#85888a');
  const COLUMNS = [[-90, 0], [-70, 0], [-46, 0], [-41, 4], [-29, 4], [-24, 0], [-12, 0], [-8, 6], [8, 6], [12, 0], [24, 0], [29, 4], [41, 4], [46, 0], [70, 0], [90, 0]] as const, n = COLUMNS.length - 1;
  b.place([0, 0, -14], -22, () => {
    b.grid(white, n / b.quality, 13, (u, v) => { const [side, ridge] = COLUMNS[Math.round(u * n)]!, a = (1 - Math.cos(v * Math.PI)) * Math.PI / 2, s = Math.pow(Math.max(0, Math.sin(a)), 0.62), l = side * Math.PI / 180, out = 1 + ridge * ramp(s, 0.45, 0.8) / 100; return [94 * s * Math.sign(l) * Math.pow(Math.abs(Math.sin(l)), 0.85) * out, 11 + 112 * s * Math.pow(Math.max(0, Math.cos(l)), 0.75) * out, 113 * Math.cos(a) * out]; });
    b.grid(white, 26, 3 / b.quality, (u, v) => { const a = u * TAU, front = Math.pow(Math.max(0, -Math.sin(a)), 1.5), k = Math.round(v * 3), wide = [-3, 9 + 27 * front, 11 + 28 * front, -2][k]!, y = [15, 1 + 2 * front, 6 + 2 * front, 22][k]!; return [(94 + wide * 0.85) * Math.cos(a), y, -(113 + wide) * Math.sin(a)]; }, { closed: true });
    both((s) => ribbon(p, gray, [[s * 86, 14, 34], [s * 103, 3, 52], [s * 96, 1.4, 96], [s * 50, 1.4, 134], [s * 4, 1.4, 138]], 12, [0.2 * s, 0.1, 1])); block(b, p.paint({ finish: 'plastic', color: '#4e5254' }), [-16, 0.4, 130], [16, 5, 146], 1.5);
  });
}

function usherCap(p: Piece): void {
  const { b } = p, cloth = p.paint(p.own('wool', '#b3202c')), gold = p.paint({ finish: 'wool', color: '#c79a3c' }), brass = p.paint(BRASS);
  const cord = (r: number, y: number, thick: number): void => b.lathe(gold, [0, y, 0], [[r - 1, -thick], [r + thick * 0.9, 0], [r - 1, thick]], 24, 120);
  b.place([0, 0, 0], -20, () => {
    b.lathe(cloth, [0, 0, 0], [[82, 0], [84, 2], [84, 40], [86, 72], [83, 78], [48, 81], [0, 80]], 24, 60); cord(83.5, 8, 4.4); cord(83.6, 17, 3); cord(85.4, 73, 4);
    b.lathe(cloth, [0, 80, 0], [[9, 0], [7, 5], [0, 7]], 9, 80);
    both((s) => b.place([84 * Math.sin(s * 0.8), 30, 84 * Math.cos(0.8)], s * 0.8 * 360 / TAU, () => b.lathe(brass, [0, 0, 0], [[7, 0], [5.5, 4], [0, 5.5]], 9, 70), { pitch: 90 }));
    wire(b, gold, times(9, (_, t): Vec3 => { const a = (t - 0.5) * 1.6; return [88 * Math.sin(a), 30 - 9 * Math.cos((t - 0.5) * Math.PI), 88 * Math.cos(a)]; }), 3.4, { ...LEVEL, sides: 4 });
  });
}

/** One half of the mask's outline, from the middle of the brow around the cheek and back up the nose. */
const EDGE: readonly Vec2[] = [[0, 46], [24, 55], [52, 54], [80, 42], [95, 18], [86, -12], [64, -33], [38, -37], [22, -30], [12, -30], [0, -34], [0, -18], [0, -2], [0, 14], [0, 28], [0, 38]];
/** Papier-mache, lying on its back with its hooked nose up and its chin to the viewer. */
function halfMask(p: Piece): void {
  const { b } = p, paste = p.paint({ finish: 'plaster', color: '#e5d8ba' }), gold = p.paint({ finish: 'brass', color: '#a98a4a' }), silk = p.paint({ finish: 'cotton', color: '#232125' }, 'thin'), n = EDGE.length;
  const spot = (x: number, y: number, up = 0): Vec3 => [x, 8 + 50 * (1 - Math.pow(x / 104, 2)) + 8 * Math.exp(-(Math.pow((y - 30) / 11, 2))) * Math.exp(-(Math.pow(x / 58, 2))) - 0.005 * Math.pow(y - 8, 2) + 1.2 * Math.sin(x * 0.13) * Math.sin(y * 0.17) + up, -y];
  b.place([0, 0, 2], -12, () => {
    both((s) => {
      const ring = (brush: Brush, rows: readonly (readonly [number, number])[]): void => b.grid(brush, n, (rows.length - 1) / b.quality, (u, v) => { const i = Math.round((s > 0 ? 1 - u : u) * n) % n, [t, up] = rows[Math.round(v * (rows.length - 1))]!, a = Math.PI / 2 + 0.25 - i / n * TAU, hx = 44 + 25 * Math.cos(a), hy = 8 + 12.5 * Math.sin(a) + 4 * Math.cos(a), [ex, ey] = EDGE[i]!; return spot(s * (hx + (ex - hx) * t), hy + (ey - hy) * t, up); }, { closed: true });
      ring(paste, b.quality > 0.7 ? [[1, -6], [1, 0], [0.62, 0.5], [0.14, 0]] : [[1, 0], [0.14, 0]]); ring(gold, [[0.2, -0.4], [0.12, 1.8], [0, -5]]);
      // Brush strokes: a brow, a curl on the temple and two drops on the cheek.
      for (const [wide, line] of [[6, [[7, 28], [22, 36], [44, 40], [66, 34], [84, 20]]], [4.4, [[28, 48], [50, 49], [72, 42]]], [5, [[54, -13], [68, -11], [79, -1], [85, 12]]], [4.4, [[28, -15], [42, -25], [60, -26]]]] as const) {
        const path = curve(line.map(([x, y]): Vec3 => [x, y, 0]), 2), m = path.length - 1;
        b.grid(gold, 1 / b.quality, m, (u, v) => { const t = v * m, i = Math.min(m - 1, Math.floor(t)), q = path[i]!, [dx, dy] = subtract(path[i + 1]!, q), l = Math.hypot(dx, dy), k = (0.5 - u) * s * wide * Math.sin(Math.PI * (0.06 + 0.88 * v)); return spot(s * (q[0] + dx * (t - i) - dy / l * k), q[1] + dy * (t - i) + dx / l * k, 1.1); });
      }
      ribbon(p, silk, [[s * 88, 14, -12], [s * 108, 3, -4], [s * 117, 1.2, 28], [s * 105, 1.2, 62], [s * 108, 1.2, 100]], 11, [0.9, 0.05, 0.3], 3);
    });
    stuffed(p, paste, [[0, 56, -20, 7, 5], [0, 66, -2, 9.5, 9], [0, 76, 16, 12, 13], [0, 79, 34, 13.5, 14], [0, 68, 49, 11, 11], [0, 50, 53, 5, 6]] as Stop[], { across: [1, 0, 0], columns: 10, ends: [0, 1] });
  });
}

function handbell(p: Piece): void {
  const { b } = p, brass = p.paint(BRASS);
  b.lathe(brass, [0, 0, 0], [[36, 0], [41, 1], [41, 4], [36, 13], [31.4, 25], [32.4, 26.4], [30.4, 28], [26.5, 48], [22, 58], [9, 64], [8, 69], [0, 70]], 22, 50);
  b.lathe(p.paint({ finish: 'walnut', color: '#4e3222' }), [0, 0, 0], [[6, 69], [8.5, 72], [6, 78], [7.5, 92], [11, 110], [11.5, 124], [7, 134], [9.5, 139], [9.5, 146], [5, 152], [0, 153]], 12, 60);
}

/** Four bars on strips of felt, each shorter than the one before. */
function chime(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'walnut', color: '#4b3021' }), brass = p.paint(BRASS), felt = p.paint({ finish: 'velvet', color: '#8c3d32' }), pin = p.paint({ finish: 'blackMetal' });
  b.place([0, 0, -26], -12, () => {
    block(b, wood, [-128, 0, -46], [128, 36, 46], 3); both((s) => block(b, felt, [-118, 35, s * 24 - 5], [118, 41, s * 24 + 5], 1.5, ['B', 'E', 'W']));
    for (let i = 0; i < 4; i++) { const x = -87 + i * 58, half = 43 - i * 5; block(b, brass, [x - 20, 41, -half], [x + 20, 49, half], 2.4); both((s) => b.lathe(pin, [x, 48.5, s * 24], [[4.6, 0], [4.2, 3], [0, 4.4]], 7, 60)); }
  });
  b.place([-2, 11, 60], 12, () => { b.along([104, -6, 0], [-66, 0, 0], () => b.lathe(p.paint({ finish: 'wax', color: '#c69a62' }), [0, 0, 0], [[0, 0], [5, 1], [5.5, 30], [3.4, 60], [3, 170]], 8, 60)); b.ellipsoid(p.paint({ finish: 'fur', color: '#d8ccb2' }), [-73, 1, 0], [15, 12, 12], { segments: 10 }); });
}

/** Its thumb lever sticks out toward the viewer. */
function bikeBell(p: Piece): void {
  const { b } = p, chrome = p.paint({ finish: 'chrome' }), steel = p.paint({ finish: 'steel', color: '#9a9c9d' }), black = p.paint({ finish: 'plastic', color: '#2a2b2d' });
  b.lathe(black, [0, 0, 0], [[27, 0], [30, 2], [30, 13], [33, 16], [33, 20], [0, 20]], 18); b.lathe(chrome, [0, 0, 0], [[37, 19.5], [40, 19], [40.6, 22], [39.8, 30], [36, 41.5], [28, 51], [16.5, 57], [9, 58.8]], 24, 50);
  b.lathe(chrome, [0, 0, 0], [[9, 58.6], [8.4, 61.6], [5, 63.6], [0, 64.2]], 10, 34);
  b.place([0, 0, 0], -52, () => { block(b, steel, [24, 7, -8], [40, 13, 8], 1.2); stuffed(p, steel, [[36, 10, 0, 6, 1.7], [50, 11, 0, 7, 1.7], [64, 16, 0, 10.5, 2], [75, 26, 0, 9.5, 2]], { columns: 8, spans: 2, dome: 2.4, ends: [0, 2] }); });
}

/** Lies from the front left to the back right, its foot still in the case. */
function recorder(p: Piece): void {
  const { b } = p, cream = p.paint({ finish: 'plastic', color: '#e6dabd' }), brown = p.paint({ finish: 'plastic', color: '#5a3a28' }), cloth = p.paint({ finish: 'canvas', color: '#456a8f' }), dark = p.paint({ finish: 'plastic', color: '#2a221c' });
  b.place([4, 0, 0], 26, () => {
    b.along([-104, 13.5, 0], [60, 13, 0], () => b.lathe(cream, [0, 0, 0], [[12, 0], [12, 46], [14, 47], [14, 56], [10.8, 57], [10, 164]], 13, 50));
    b.grid(brown, 11, 5 / b.quality, (u, v) => { const a = -u * TAU, k = Math.round(v * 5), x = [-157, -155, -146, -130, -114, -102][k]!, r = [0, 5, 8, 11.5, 12.8, 12.8][k]!, under = Math.max(0, -Math.sin(a)) * 0.35 * Math.max(0, (-114 - x) / 44); return [x, 13.5 + r * Math.sin(a) * (1 - under), r * Math.cos(a)]; }, { closed: true });
    b.quad(dark, [-89, 25.9, 4], [9, 0, 0], [0, 0, -8], { bake: false }); b.polygon(cream, [[-80, 22.4, 4.5], [-65, 26, 4.5], [-65, 26, -4.5], [-80, 22.4, -4.5]], { bake: false });
    for (const x of [-32, -14, 4]) b.lathe(dark, [x, 23.9, 0], [[3, 0], [0, 0.6]], 7);
    // The case has slipped halfway down, and creases there; its empty end lies flat.
    const CASE = [[26, 13, 10, 12.4, 0.2], [9, 18, 14, 14.5, 0.8], [13, 19.6, 15, 15, 1], [28, 17.4, 13.6, 14, 0.78], [44, 18.6, 14, 14.4, 1], [62, 17, 12.4, 12.8, 0.8], [90, 19, 8, 8.2, 1], [122, 19, 5, 5.2, 1], [142, 16, 3.4, 3.6, 0.95], [145, 0.1, 0.1, 3, 0.9]] as const;
    for (const [from, to] of [[0, 1], [1, 9]] as const) { const row = (v: number): typeof CASE[number] => CASE[from + Math.round(v * (to - from))]!; b.grid(cloth, 14, (to - from) / b.quality, (u, v) => { const [x, w, h, y] = row(v), a = -u * TAU, wave = 1 + 0.06 * Math.sin(3 * a + x * 0.13); return [x, Math.max(0, y + h * wave * Math.sin(a)), w * wave * Math.cos(a)]; }, { closed: true, shade: (_, v) => row(v)[4] }); }
    wire(b, p.paint({ finish: 'cotton', color: '#d9d2c0' }), curve([[12, 6, 19], [8, 1.4, 28], [16, 1.4, 40], [2, 1.4, 50], [-10, 1.4, 44]], 3), 1.5, LEVEL);
  });
}

/** One can stands on its open end, the other lies with its open end to the viewer. */
function tinPhones(p: Piece): void {
  const { b } = p, tin = p.paint({ finish: 'brushedSteel', color: '#b5b5b0' }), string = p.paint({ finish: 'cotton', color: '#ece6d6' }), r = 33, h = 90, side: Vec2[] = [[r + 1.5, 0], [r, 3.6], [r, 38], [r - 1.6, 41], [r, 44]];
  b.lathe(tin, [-90, 0, -26], [...side, [r, h - 3.6], [r + 1.5, h], [r - 2, h - 1], [0, h - 3]], 16, 50);
  b.place([84, r + 1.3, 24], 26, () => b.along([0, 0, -44], [0, 0, 46], () => b.lathe(tin, [0, 0, 0], [[0, 2], ...side, [r, h - 1], [r - 1, h], [r - 1, 5], [0, 5.5]], 16, 50)));
  wire(b, string, curve([[-90, h - 3, -26], [-63, h + 3, -6], [-52, 46, 3], [-42, 1.6, 40], [-6, 1.6, 66], [22, 1.6, 40], [10, 1.6, 0], [30, 1.6, -34], [65, r + 1, -16]], 3).map(([x, y, z]): Vec3 => [x, Math.max(1.6, y), z]), 1.6, LEVEL); b.ellipsoid(string, [-90, h - 2, -26], [3.6, 3, 3.6], { segments: 5 });
}

const HEADGEAR = [helmet, hardHat, usherCap, halfMask], BELLS = [handbell, chime, bikeBell, recorder, tinPhones], nth = (p: Piece): number => (Number(p.item.n) || 1) - 1;
export const headgear = (p: Piece): void => inMillimetres(p, () => HEADGEAR[nth(p)]!(p), 3);
export const bell = (p: Piece): void => inMillimetres(p, () => BELLS[nth(p)]!(p), 3);
