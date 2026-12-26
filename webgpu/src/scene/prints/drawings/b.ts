import { tone } from '../color';
import type { Drawing } from '../drawings';
import type { DrawingName } from '../names';
import { smoothed, type Point, type Sheet } from '../sheet';

const INK = '#4a4038', RED = '#d0674d', WINE = '#9a413b', SUN = '#f3cd63', GOLD = '#dba94c', AMBER = '#c08a3c', LEAF = '#a3bf80', MOSS = '#74966a', SKY = '#c3dde4', SEA = '#6f9fb9', PINK = '#efaeab', PINE = '#efd2a6', OAK = '#ddb482', BARK = '#a87850', STONE = '#ddd6c8', SLATE = '#98a2a8', CREAM = '#fbf4e4', DARK = '#6d6056', MARK = '#cb4433';
const { PI, abs, ceil, cos, max, min, sin, hypot, atan2 } = Math;

/** x, y, x, y and so on, in a square of 100 by 100 in the middle of the sheet. In a curve a minus before an x makes a corner there. */
type Marks = readonly number[];
/** The sheet being drawn on. */
let s: Sheet;

/** Where a hand goes that means to follow the marks. */
function way(m: Marks, straight: boolean, closed = false, reach = 1.3): Point[] {
  const n = m.length / 2, o = s.random() * 90, out: Point[] = [], at = (i: number): Point => { const k = (i + n) % n * 2; return [abs(m[k]), m[k + 1]]; }, stops = (i: number): boolean => straight || m[i % n * 2] < 0 || (!closed && i % (n - 1) === 0);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const q = at(i), r = at(i + 1), k = ceil(hypot(r[0] - q[0], r[1] - q[1]) / 3) + 1; out.push(...smoothed([stops(i) ? q : at(i - 1), q, r, stops(i + 1) ? r : at(i + 2)], k).slice(k, 2 * k)); }
  if (!closed) out.push(at(n - 1));
  return out.map(([x, y]) => [x + (s.noise.value(x * 0.06 + o, y * 0.06) - 0.5) * reach, y + (s.noise.value(x * 0.06, y * 0.06 + o) - 0.5) * reach]);
}
const pen = (p: readonly Point[], width = 1.8, color = INK): void => { s.pen(p, width, color, { taper: 0.35, uneven: min(0.3, p.length / 130) }); };
const line = (...ms: readonly Marks[]): void => { for (const m of ms) pen(way(m, true)); };
const stroke = (color: string, width: number, ...ms: readonly Marks[]): void => { for (const m of ms) pen(way(m, false), width, color); };
/** Flat color that misses its outline by a hair, with one darker tone as wide as `side` along the lower right. */
const tint = (color: string, m: Marks, straight = true, side = 0): void => {
  const p = way(m, straight, true, 2.2);
  s.shape(p, side ? tone(color, -0.075) : color, 1, true);
  if (side) s.inside(p, () => { s.shape(p.map(([x, y]): Point => [x - side, y - side * 0.8]), color, 1, true); }, true);
};
/** Painted, and drawn round in a line that does not always close. */
const drawn = (color: string, m: Marks, straight: boolean): void => {
  const p = way(m, straight, true), k = ceil(s.random() * p.length), [w, h] = [0, 1].map((j) => { const v = p.map((q) => q[j]); return max(...v) - min(...v); });
  if (color) tint(color, m, straight, min(3, w * 0.12, h * 0.12));
  pen([...p.slice(k), ...p.slice(0, p.length < 25 || s.random() < 0.4 ? k + 1 : k)], 1.9);
};
const area = (color: string, ...ms: readonly Marks[]): void => { for (const m of ms) drawn(color, m, true); };
const blob = (color: string, ...ms: readonly Marks[]): void => { for (const m of ms) drawn(color, m, false); };
const box = (color: string, x: number, y: number, w: number, h: number): void => { area(color, [x,y, x + w,y, x + w,y + h, x,y + h]); };
const round = (x: number, y: number, r: number, ry = r): number[] => s.times(10, (i) => i * PI / 5).flatMap((a) => [x + cos(a) * r, y + sin(a) * ry]);
const oval = (color: string, x: number, y: number, r: number, ry?: number): void => { blob(color, round(x, y, r, ry)); };
/** The same few points `n` times about a middle, each a share of the way to the next time and a distance; below 0 it is a corner. */
const spun = (x: number, y: number, n: number, ...points: readonly Point[]): number[] => s.times(n, (i) => i).flatMap((i) => points.flatMap(([t, r]) => { const a = (i + t) / n * 2 * PI - PI / 2; return [(x + cos(a) * abs(r)) * (r < 0 ? -1 : 1), y + sin(a) * abs(r)]; }));
/** Leaves or petals in `n` round lobes. */
const lobes = (color: string, x: number, y: number, r: number, n: number, notch = 0.85): void => { const o = s.random(); blob(color, spun(x, y, n, [o, -r * notch], [o + 0.28, r], [o + 0.72, r])); };
const flowers = (color: string, r: number, ...at: readonly Marks[]): void => { for (const [x, y] of at) { lobes(color, x, y, r, 5, 0.5); s.dot(x, y, r * 0.28, GOLD); } };
/** From its foot at (x, y) out along `a`. */
const leaf = (color: string, x: number, y: number, a: number, long: number, wide = long * 0.3): void => { const c = cos(a) * long, d = sin(a) * long, u = -sin(a) * wide, v = cos(a) * wide; blob(color, [-x,y, x + c * 0.4 + u,y + d * 0.4 + v, -x - c,y + d, x + c * 0.4 - u,y + d * 0.4 - v]); };
/** `n` short strokes about a middle. */
const rays = (color: string, x: number, y: number, n: number, from: number, to: number, flat = 1): void => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; stroke(color, 2.3, [x + cos(a) * from,y + sin(a) * from * flat, x + cos(a) * to,y + sin(a) * to * flat]); } };
/** Small waves, each from its left end. */
const ripples = (...at: readonly Marks[]): void => { stroke(SEA, 2, ...at.map(([x, y]) => [x,y, x + 5,y - 3, x + 10,y, x + 15,y - 3])); };
/** A window or a door with a round head. */
const arch = (color: string, x: number, y: number, w: number, h: number): void => { blob(color, [-x,y + h, x,y + w * 0.5, x + w / 2,y, x + w,y + w * 0.5, -x - w,y + h]); };
/** Round things with a line along both sides, running into each other. Gives what paints them once more. */
const tube = (color: string, width: number, ms: readonly Marks[], closed = false): (() => void) => {
  const ways = ms.map((m) => way(m, false, closed)), draw = (): void => { for (const [w, c] of [[width, INK], [width - 3.4, color]] as const) for (const p of ways) s.line(p, w, c, 1, { closed, sharp: true }); };
  draw(); return draw;
};
/** What lies between two edges, parted into `n` by lines from one to the other. With `other` every second part has that color and there are no lines. */
const split = (color: string, n: number, [a, b, c, d]: Marks, [e, f, g, h]: Marks, other = ''): void => {
  const at = (t: number): number[] => [a + (c - a) * t,b + (d - b) * t, e + (g - e) * t,f + (h - f) * t], edge = [a,b, c,d, g,h, e,f];
  if (other) { tint(color, edge); for (let i = 0; i < n; i += 2) { const [x, y, u, v] = at((i + 1) / n); tint(other, [...at(i / n), u,v, x,y]); } }
  area(other ? '' : color, edge);
  if (!other) for (let i = 1; i < n; i++) line(at(i / n));
};
const arrow = (color: string, m: Marks, both = false): void => {
  const p = way(m, false); pen(p, 2.3, color);
  for (const q of both ? [p, [...p].reverse()] : [p]) { const [[u, v], [x, y]] = [q[q.length - 3], q[q.length - 1]], a = atan2(v - y, u - x); stroke(color, 2.3, [x + cos(a - 0.6) * 7,y + sin(a - 0.6) * 7, -x,y, x + cos(a + 0.6) * 7,y + sin(a + 0.6) * 7]); }
};
/** Somebody ringed this: once round and a little further. */
const ring = (color: string, x: number, y: number, r: number, ry = r): void => { pen(s.times(20, (_, t): Point => { const a = t * 7.1 - 2, k = 0.95 + 0.12 * t; return [x + cos(a) * r * k, y + sin(a) * ry * k]; }), 2.4, color); };
/** What is drawn meanwhile is turned about a point. */
const turned = (a: number, x: number, y: number, draw: () => void): void => { const { c } = s; c.save(); c.translate(x, y); c.rotate(a); c.translate(-x, -y); draw(); c.restore(); };

const PICTURES: Partial<Record<DrawingName, () => void>> = {
  train: () => {
    for (const x of [18, 68]) { box(SLATE, x, 18, 5, 32); stroke(INK, 1.8, [x - 10,20, x - 3,24, x,35], [x + 15,20, x + 8,24, x + 5,35]); }
    area(SLATE, [13,6, 78,6, 90,19, 3,19]); oval(CREAM, 45, 33, 8.5); line([45,19, 45,25], [45,28, 45,33, 49,35]);
    for (const x of [16, 32, 66, 82]) oval(SLATE, x, 84, 5.5);
    blob(RED, [-4,81, -4,49, 40,48, 76,48, 89,55, 96,70, -96,81]); tint(CREAM, [5,70, 94,70, 95,75, 5,75]);
    for (const x of [10, 26, 42]) box(SKY, x, 54, 11, 12);
    box(SKY, 58, 54, 11, 27); area(SKY, [76,54, 84,55, 90,66, 76,66]); line([3,91, 97,91]);
  },
  bicycle: () => {
    for (const x of [24, 76]) { rays(INK, x, 73, 5, 2, 18); tube(DARK, 5, [round(x, 73, 19)], true); }
    tube(SEA, 5.4, [[24,73, 41,51], [41,51, 67,49], [67,49, 47,73], [47,73, 24,73], [39,45, 47,73], [66,42, 76,73]]);
    blob(BARK, [30,42, 38,41, 47,42, 42,46, 33,46]); oval(BARK, 47, 73, 4.5); stroke(INK, 2.6, [57,41, 62,37, 67,40, 75,36], [47,73, -54,82, 60,82]);
    stroke(BARK, 2.8, [3,4, 20,12, 46,12, 70,22, 90,20], [46,12, 60,6, 72,7]); leaf(LEAF, 30, 13, 1, 11); leaf(LEAF, 80, 22, 1.2, 11); leaf(LEAF, 57, 17, 1.7, 11);
    flowers(PINK, 6.5, [17,11], [42,10], [73,9], [68,22], [89,19]);
  },
  airplane: () => {
    area(STONE, [13,79, 87,79, 97,95, 3,95]); for (const x of [18, 40, 62]) tint(CREAM, [x,85, x + 12,85, x + 13,89, x,89]);
    turned(0.24, 50, 42, () => {
      line([80,48, 80,57], [50,48, 50,62]); oval(DARK, 80, 57, 3.6); oval(DARK, 50, 62, 3.6);
      area(RED, [7,14, 17,14, 32,34, 12,37]); blob(CREAM, [6,34, 30,31, 72,31, 88,36, 96,43, 90,49, 70,51, 34,49, 14,41]);
      oval(STONE, 57, 56, 7, 4.5); area(RED, [3,35, 17,37, 15,42, 2,41], [42,43, 60,43, 40,70, 29,70]); area(SEA, [80,35, 88,37, 90,41, 80,41]);
      for (let x = 32; x < 78; x += 8) s.dot(x, 38, 1.8, SEA);
    });
  },
  rowboat: () => {
    tint(SKY, round(50, 73, 47, 20), false);
    const oar = (x: number, y: number, u: number, v: number): void => { tube(OAK, 5.4, [[x,y, u,v]]); turned(atan2(v - y, u - x), u, v, () => { blob(OAK, [-u,v - 3, u + 16,v - 5, u + 20,v, u + 16,v + 5, -u,v + 3]); }); };
    oar(62, 46, 36, 22); blob(BARK, [-5,46, 28,40, 60,38, -96,33, 78,50, 50,57, 22,55]); area(OAK, [28,41, 37,40, 40,57, 29,56], [62,38, 71,37, 74,52, 63,55]);
    blob(RED, [-5,46, 22,55, 50,58, 78,51, -96,33, 90,57, 77,72, 48,76, 20,72, 9,61]); stroke(INK, 1.8, [8,57, 24,64, 50,67, 78,61, 93,47]);
    oar(60, 50, 38, 79); ripples([9,81], [62,85], [77,77]);
  },
  sailboat: () => {
    tube(BARK, 5, [[47,6, 47,72]]); area(SEA, [49,5, 64,10, 49,15]);
    blob(RED, [-51,18, 70,38, -83,63, 66,65, -51,64], [-8,71, 50,72, -92,69, 82,89, 20,89]); blob(CREAM, [-43,14, -43,64, 28,65, -13,63, 31,40]); stroke(INK, 1.8, [12,77, 50,78, 88,75]);
    for (const [y, color] of [[85, SEA], [92, SKY]] as const) blob(color, [-3,97, ...s.times(6, (i) => i * 16 + 3 + y % 2 * 3).flatMap((x) => [x,y + 3, x + 8,y - 3]), 97,y + 3, -97,97]);
  },
  shop: () => {
    box(CREAM, 9, 10, 82, 82); box(MOSS, 6, 8, 88, 14); box(SKY, 15, 54, 42, 24); box(MOSS, 65, 51, 20, 41); box(SKY, 69, 56, 12, 16); s.dot(69, 79, 1.8, GOLD);
    for (const x of [24, 36, 48]) oval(GOLD, x, 73, 6, 5);
    split(CREAM, 9, [12,22, 88,22], [4,41, 96,41], RED); split('', 9, [12,22, 88,22], [4,41, 96,41]);
    for (let i = 0, x = 4; i < 9; i++, x += 10.2) blob(i % 2 ? CREAM : RED, [-x,41, x + 2,46, x + 8.2,46, -x - 10.2,41]);
    line([3,92, 97,92]);
  },
  hall: () => {
    box(CREAM, 40, 18, 20, 23); arch(DARK, 43, 22, 14, 19); blob(SUN, [-45,37, 47,33, 48,28, 52,28, 53,33, -55,37]); area(RED, [35,19, 50,4, 65,19]);
    box(CREAM, 8, 58, 84, 33); split(RED, 8, [16,38, 84,38], [3,60, 97,60]); for (const x of [15, 29, 62, 76]) arch(SKY, x, 66, 9, 16);
    arch(BARK, 42, 67, 16, 24); line([50,69, 50,90], [3,91, 97,91]);
  },
  bridge: () => {
    blob(SKY, [-42,44, -58,44, 66,60, 82,80, -84,95, 50,96, -16,95, 24,80, 36,60]); ripples([42,64], [54,76], [32,83], [58,90]);
    blob(LEAF, [-3,62, 16,57, 32,56, 30,70, 22,82, -13,95, -4,94], [-97,62, 84,57, 68,56, 72,70, 80,82, -87,95, -96,94]);
    tube(OAK, 5.4, [16, 29, 43, 57, 71, 84].map((x) => { const y = (x - 50) ** 2 / 110; return [x,25 + y, x,42 + y]; }));
    tube(OAK, 5.4, [[6,40, 28,26, 50,20, 72,26, 94,40]]); tube(OAK, 9.5, [[6,60, 27,46, 50,41, 73,46, 94,60]]);
  },
  courtyard: () => {
    tint(PINE, [6,6, 94,6, 94,94, 6,94]); tint(CREAM, [32,6, 94,6, 94,68, 68,68, 68,32, 32,32]); tint(LEAF, [32,32, 68,32, 68,68, 32,68]);
    stroke(INK, 4.4, [38,93, -7,93, -7,7, -93,7, -93,93, 56,93], [44,32, -32,32, 32,56], [32,68, -68,68, 68,44], [58,32, 68,32], [7,32, 18,32], [68,7, 68,18], [93,68, 82,68], [32,93, 32,82]);
    stroke(SKY, 2, [18,7, 42,7], [93,20, 93,44], [7,48, 7,72]); stroke(INK, 1.8, [38,93, -38,76, 51,81, 56,93]); lobes(MOSS, 50, 50, 14, 10); s.dot(50, 50, 2.4, INK);
  },
  'garage-door': () => {
    area(CREAM, [11,35, 50,13, 89,35, 89,88, 11,88]); tube(SLATE, 8, [[7,38, -50,12, 93,38]]); box(DARK, 18, 43, 64, 45);
    turned(0.13, 19, 43, () => { split(MOSS, 3, [19,42, 19,79], [80,42, 80,79]); for (let i = 0; i < 9; i++) { const x = 23 + i % 3 * 19, y = 45 + (i / 3 | 0) * 12.3; tint(LEAF, [x,y, x + 15.5,y, x + 15.5,y + 7, x,y + 7]); } });
    line([5,88, 95,88]); ring(MARK, 76, 86, 12, 10);
  },
  'garden-wall': () => {
    lobes(MOSS, 20, 28, 16, 8); for (const [x, y] of [[44, 19], [56, 27], [69, 17]]) { stroke(MOSS, 2.2, [x,y, x + 1,44]); leaf(LEAF, x, 38, -0.6, 10); leaf(LEAF, x, 37, -2.5, 10); flowers(PINK, 7.5, [x,y]); }
    split(STONE, 3, [6,48, 6,72], [76,48, 76,72]); for (const x of [4, 29, 54]) box(STONE, x, 41, 24, 7);
    for (const [x, y] of [[22, 48], [44, 48], [60, 48], [14, 56], [33, 56], [53, 56], [68, 56], [25, 64], [41, 64], [62, 64]]) line([x,y, x,y + 8]);
    stroke(MOSS, 2.2, [9,73, 8,64], [13,73, 13,60], [17,73, 18,65], [66,73, 65,63], [70,73, 71,60]); arrow(MARK, [6,86, 77,86], true); arrow(MARK, [91,41, 91,72], true);
  },
  'arched-door': () => {
    blob(STONE, [-12,94, 12,44, 24,16, 50,4, 76,16, 88,44, -88,94]); blob(DARK, [-24,94, 24,46, 32,26, 50,16, 68,26, 76,46, -76,94]);
    line([12,44, 24,46], [12,69, 24,69], [21,19, 32,27], [50,4, 50,16], [79,19, 68,27], [88,44, 76,46], [88,69, 76,69]);
    blob(BARK, [-24,94, 24,46, 32,24, 44,17, 55,26, 60,46, -60,98]); line([36,21, 36,95], [48,19, 48,96]);
    tube(SLATE, 5.4, [[24,48, 51,48], [24,80, 52,82]]); tube(SLATE, 4.6, [round(54, 66, 3, 4)], true); ring(MARK, 27, 80, 12, 10);
  },
  'window-bench': () => {
    box(CREAM, 21, 4, 58, 40); box(SKY, 26, 9, 48, 30); stroke(INK, 3, [50,9, 50,39], [26,24, 74,24]); box(CREAM, 16, 42, 68, 6); split(CREAM, 3, [11,84, 89,84], [11,96, 89,96]);
    area(PINE, [15,58, 85,58, 91,70, 9,70]); area(OAK, [9,70, 91,70, 96,82, 4,82]); area(BARK, [4,82, 96,82, 96,87, 4,87]);
    blob(PINK, [-15,48, 24,49, -34,46, 34,56, -37,64, 28,66, -18,68, 18,58]); arrow(MARK, [56,59, 56,81], true);
  },
  skylights: () => {
    rays(GOLD, 17, 16, 8, 10.5, 13.5); oval(SUN, 17, 16, 7.5); box(CREAM, 4, 46, 92, 42); box(SLATE, 3, 40, 94, 6);
    for (let x = 13; x < 90; x += 17.5) { tint('#fbe6a0', [x - 5,40, x + 5,40, x + 12,87, x + 2,87]); stroke(SUN, 2.6, [x - 2,49, x + 1,68], [x + 3,49, x + 6,68]); blob(SKY, [-x + 7,41, x - 6,32, x,29, x + 6,32, -x - 7,41]); }
    line([32,79, 32,87], [68,79, 68,87]); box(BARK, 24, 76, 52, 4); box(BARK, 3, 87, 94, 5);
  },
  roof: () => {
    area(CREAM, [8,46, 50,72, 50,84, 8,57]); area(STONE, [92,46, 50,72, 50,84, 92,57]); area(BARK, [17,55, 24,59, 24,66, 17,62], [32,64, 39,68, 39,75, 32,71], [67,64, 76,58, 76,67, 67,73]);
    area(LEAF, [33,43, 50,32, 67,43, 50,54]); lobes(MOSS, 50, 43, 8, 8);
    split(WINE, 3, [20,33, 50,14], [35,43, 50,33]); split(RED, 3, [80,33, 50,14], [65,43, 50,33]); split(RED, 5, [5,44, 50,73], [20,33, 50,52]); split(WINE, 5, [95,44, 50,73], [80,33, 50,52]);
  },
  shelter: () => {
    split(SKY, 3, [13,28, 67,28], [13,74, 67,74]); stroke(INK, 2.6, [26,68, 26,88], [54,68, 54,88]); box(RED, 19, 49, 42, 7); box(RED, 17, 63, 46, 7);
    box(SLATE, 9, 26, 5, 62); box(SLATE, 66, 26, 5, 62); box(SLATE, 3, 16, 74, 11); tube(SLATE, 5, [[89,30, 89,88]]); oval(SUN, 89, 24, 8.5); line([3,89, 97,89]);
  },
  'flower-arch': () => {
    tube(OAK, 7, [[20,94, 20,50, 28,28, 50,18, 72,28, 80,50, 80,94]]);
    for (let i = 0; i < 12; i++) { const k = i < 6 ? -1 : 1; leaf(i % 2 ? LEAF : MOSS, 50 + k * 30, 49 + i % 6 * 8, PI / 2 + k * (i % 2 ? 1.1 : -1.1), 16, 5); }
    flowers(PINK, 9.8, [19,41], [38,15], [67,17], [81,42]); flowers(RED, 9.8, [25,26], [53,13], [77,28]);
  },
  tent: () => {
    line([50,3, 50,12]); area(RED, [50,3, 63,6, 50,10]);
    split(CREAM, 7, [16,38, 84,38], [20,66, 80,66], RED); area(DARK, [50,42, 58,66, 42,66]); split(CREAM, 7, [49,11, 51,11], [10,40, 90,40], RED);
    for (const x of [4, 36, 68]) { leaf(MOSS, x + 6, 85, -2, 14, 4.5); leaf(MOSS, x + 22, 85, -1.1, 14, 4.5); leaf(LEAF, x + 14, 85, -1.6, 14, 4.5); split(OAK, 2, [x,83, x,95], [x + 28,83, x + 28,95]); }
  },
  'marble-run': () => {
    box(PINE, 18, 6, 5, 86); box(PINE, 77, 6, 5, 86); box(BARK, 8, 91, 84, 6);
    for (const [i, color] of [RED, SUN, SEA, LEAF].entries()) { const y = 17 + i * 19, k = i % 2 ? -1 : 1, x = 50 + k * 33; area(color, [x,y - 4, x + k * 14,y + 2, x,y + 8]); tube(OAK, 6.4, [[50 - k * 26,y, 50 + k * 21,y + 11]]); }
    oval(SEA, 40, 14, 4.5); oval(RED, 49, 36, 4.5); oval(SUN, 58, 55, 4.5);
  },
  windmill: () => {
    blob('#f6e7b0', [-90,3, 79,5, 73,14, 78,23, -90,25, 84,20, 82,14, 84,8]); tint(SKY, [3,91, 97,91, 96,98, 4,98]); ripples([12,97], [44,97], [74,97]);
    blob(LEAF, [-3,92, 14,83, 32,80, 70,80, 88,83, -97,92]); area(OAK, [37,42, 55,42, 62,82, 30,82]); blob(BARK, [-34,44, 37,33, 46,29, 55,33, -58,44]); arch(BARK, 41, 68, 10, 14); box(CREAM, 43, 52, 6, 7);
    for (let i = 0; i < 4; i++) turned(0.36 + i * PI / 2, 46, 38, () => { split(CREAM, 3, [55,39, 81,39], [55,47, 81,47]); stroke(INK, 2.6, [46,38, 83,38]); });
    s.dot(46, 38, 3.2, INK);
  },
  'old-street': () => {
    area(RED, [4,91, 4,32, 9,32, 9,25, 12,25, 12,18, 20,18, 20,25, 23,25, 23,32, 28,32, 28,91]); blob(CREAM, [-28,91, -28,36, 34,30, 35,20, -39,13, 43,20, 44,30, -50,36, -50,91]);
    area(SEA, [50,91, 50,30, 62,8, 74,30, 74,91]); area(SUN, [74,91, 74,38, 78,38, 78,28, 92,28, 92,38, 96,38, 96,91]);
    for (const x of [8, 31, 54, 77]) { for (const y of [40, 57]) { box(SKY, x, y, 7, 10); box(SKY, x + 9, y, 7, 10); } arch(BARK, x, 73, 8, 18); box(SKY, x + 11, 75, 6, 8); }
    line([3,91, 97,91]);
  },
  chest: () => {
    box(BARK, 30, 84, 8, 10); box(BARK, 84, 84, 8, 10); box(OAK, 27, 32, 68, 54); area(OAK, [31,22, 91,22, 97,32, 25,32]);
    for (const y of [37, 53, 69]) { box(PINE, 32, y, 58, 13); oval(BARK, 46, y + 6.5, 2.4); oval(BARK, 76, y + 6.5, 2.4); }
    arrow(MARK, [4,8, 6,34, 18,53, 39,60]);
  },
  'corner-joint': () => {
    area(PINE, [50,51, 6,26, 22,17, 66,42]); area('#c0905f', [66,42, 94,26, 78,17, 50,33]); area(BARK, [50,51, 94,26, 94,58, 50,83]);
    area(OAK, [50,51, 6,26, 6,58, 50,83], [50,51, 66,42, 66,53, 50,62], [50,72, 66,63, 66,74, 50,83]); area('#c0905f', [34,53, 50,62, 50,72, 34,63]); oval(BARK, 50, 42, 3.4, 2.4);
  },
  'wave-handle': () => {
    area(DARK, [15,22, 85,22, 94,36, 6,36]); area(OAK, [15,22, 6,36, 12,36, 19,27, 81,27, 88,36, 94,36, 85,22]); box(OAK, 3, 36, 94, 42); box(PINE, 10, 43, 80, 28);
    oval(SEA, 19, 57, 6.5); oval(SEA, 81, 57, 6.5); tube(SEA, 8.5, [[19,57, 27,51, 36,51, 50,57, 64,63, 73,63, 81,57]]);
  },
  strap: () => {
    turned(-0.3, 50, 50, () => {
      blob(BARK, [-4,40, -88,40, 94,43, -99,50, 94,57, -88,60, -4,60]); for (const x of [11, 71, 80, 89]) s.dot(x, 50, 2, INK);
      tube(GOLD, 7, [[36,34, 58,34, 63,39, 63,61, 58,66, 36,66, 31,61, 31,39]], true); tube(GOLD, 6.4, [[32,50, 64,50]]); box(BARK, 18, 38, 9, 24);
    });
    ring('#4583b8', 47, 51, 28);
  },
  hinge: () => {
    for (const x of [6, 58]) { box(GOLD, x, 15, 36, 70); for (const y of [32, 68]) { oval(AMBER, x + 18, y, 8); s.dot(x + 18, y, 4, INK); } }
    oval(GOLD, 50, 6, 5, 3); oval(GOLD, 50, 94, 5, 3); for (let i = 0; i < 5; i++) box(i % 2 ? GOLD : SUN, 42, 8 + i * 16.8, 16, 16.8);
  },
  gear: () => {
    area(SLATE, spun(50, 35, 8, [-0.34, 25], [-0.22, 32], [0.22, 32], [0.34, 25])); oval(CREAM, 50, 35, 18); area(SUN, [54,20, 41,38, 49,38, 46,51, 60,32, 51,32]);
    blob(WINE, spun(50, 83, 7, [0, 11.4], [0.5, 13.4])); oval('#b0544d', 50, 83, 7);
  },
  lantern: () => {
    line([50,2, 50,14]); area(BARK, [44,13, 56,13, 62,21, 38,21]); stroke(RED, 2.4, [46,87, 46,97], [50,87, 50,97], [54,87, 54,97]);
    area(GOLD, [30,21, 40,23, 32,46, 13,42], [68,46, 87,42, 87,62, 68,67], [32,67, 68,67, 59,87, 41,87]); area(SUN, [40,23, 60,23, 68,46, 32,46], [13,62, 32,67, 41,87, 32,85]);
    area(AMBER, [60,23, 70,21, 87,42, 68,46], [13,42, 32,46, 32,67, 13,62], [68,67, 87,62, 68,85, 59,87]); area('#fbe9b4', [32,46, 68,46, 68,67, 32,67]);
  },
  sundial: () => {
    blob(STONE, [-39,56, 44,70, -37,88, -63,88, 56,70, -61,56]); box(STONE, 29, 86, 42, 9); oval(STONE, 50, 47, 45, 17); oval(CREAM, 50, 42, 45, 17);
    rays(INK, 50, 42, 18, 33, 39, 0.37); tint(SLATE, [36,48, 62,37, 82,47]); area(GOLD, [34,48, 62,37, 62,6]); area(BARK, [62,6, 66,8, 66,38, 62,37]);
  },
  compass: () => {
    tube(GOLD, 5, [round(46, 11, 5.5)], true); box(GOLD, 40, 14, 12, 7); oval(GOLD, 46, 57, 39); oval(CREAM, 46, 57, 30); rays(INK, 46, 57, 4, 21, 27);
    area(RED, [61,35, 51,60, 41,54]); area(SLATE, [31,79, 51,60, 41,54]); s.dot(46, 57, 2.6, INK); area(SUN, spun(85, 17, 5, [0, 12], [0.5, 5.5]));
  },
  planter: () => {
    leaf(MOSS, 21, 71, -2.5, 22); leaf(LEAF, 21, 71, -0.65, 22); leaf(LEAF, 21, 71, -1.55, 30); area(RED, [8,72, 34,72, 30,95, 12,95]); box(RED, 5, 68, 32, 7);
    box(SLATE, 46, 26, 8, 20); oval(CREAM, 50, 16, 12); blob(SEA, [-50,8, 55,17, 50,22, 45,17]); blob(BARK, [-34,52, 42,44, 58,44, -66,52]);
    arrow(SEA, [15,38, 20,24, 34,16]); arrow(SEA, [66,16, 79,22, 84,38]); line([59,61, 59,94, 97,94]); stroke(RED, 3.2, [63,88, 72,84, 80,73, 87,69, 96,57]);
  },
  rings: () => {
    const left = tube(GOLD, 11, [round(36, 57, 26, 28)], true); tube(SUN, 11, [round(64, 45, 26, 28)], true); s.inside([[46, 60], [74, 60], [74, 88], [46, 88]], left, true);
  },
};

export const DRAWN = Object.fromEntries(Object.entries(PICTURES).map(([name, paint]): [string, Drawing] => [name, (sheet) => { const { c, w, h } = s = sheet; c.save(); c.translate(w / 2 - 0.475, h / 2 - 0.475); c.scale(0.0095, 0.0095); paint(); c.restore(); }])) as Partial<Record<DrawingName, Drawing>>;
