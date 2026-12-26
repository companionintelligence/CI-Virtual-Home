import { tone } from '../color';
import type { Drawing } from '../drawings';
import type { DrawingName } from '../names';
import { smoothed, type Point, type Sheet } from '../sheet';

const INK = '#4a4038', WHITE = '#fbf8f0', RED = '#cf6353', ORANGE = '#e2985a', RUST = '#dd8a3e', YELLOW = '#f0c964', PINK = '#e899a8', GREEN = '#9ab872', MOSS = '#729460', BLUE = '#7dabc8', FROST = '#a9c9d8', SKY = '#cde0e7', BROWN = '#b78a64', DARK = '#6d5b50', GRAY = '#a5b2ba';

/** x and y in turn, in hundredths of the square in the middle of the sheet. */
type Run = readonly number[];
/** One run is a smooth closed curve. Several meet in corners, each going on from where the last one ended. */
type Path = Run | readonly Run[];

/** How large the part being drawn is, so that its lines come out as wide as all others. */
let size = 1;

/** A closed curve stays a little open at its end. */
const strokes = (path: Path): Point[][] => {
  const loop = typeof path[0] === 'number', runs = (loop ? [path] : path) as readonly Run[];
  let end: Point[] = [];
  return runs.map((run) => {
    const points = [...end, ...run.flatMap((x, i): Point[] => (i % 2 ? [] : [[x, run[i + 1]]]))], [a, b] = points as [Point, Point];
    end = points.slice(-1);
    return points.length === 2 ? [0, 0.25, 0.5, 0.75, 1].map((t): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) : smoothed(points, 6, loop);
  });
};
/** Each run in one stroke of the pen, the long ones less even. */
const ink = (s: Sheet, path: Path, width = 1.9, color = INK, taper = 0.4): void => {
  for (const stroke of strokes(path)) {
    const long = stroke.reduce((sum, [x, y], i) => sum + (i ? Math.hypot(x - stroke[i - 1][0], y - stroke[i - 1][1]) : 0), 0) * size;
    s.pen(stroke, width / size, color, { taper, uneven: Math.min(0.4, long / 150) * Math.min(1, 2 / width) });
    for (const [x, y] of [stroke[0], stroke.at(-1)!]) s.dot(x, y, width / size * (0.5 - taper * 0.38), color);
  }
};
/** Flat color that wanders off the outline by a hair, a little darker where it dried along its rim. `side`: how wide a darker tone shows at its lower right, below 0 at its upper left. */
const wash = (s: Sheet, path: Path, color: string, side = 0): void => {
  const o = s.random() * 90, off = (u: number, v: number): number => (s.noise.value(u * 0.07 * size + o, v * 0.07 * size) - 0.4) * 2.2 / size, area = strokes(path).flat().map(([x, y]): Point => [x + off(x, y), y + off(y, x)]);
  s.shape(area, tone(color, side && -0.07), 1, true);
  s.inside(area, () => {
    if (side) s.shape(area.map(([x, y]): Point => [x - side, y - side * 0.7]), color, 1, true);
    s.line(area, 5 / size, tone(color, -0.06), 0.35, { closed: true, sharp: true });
  }, true);
};
const both = (s: Sheet, path: Path, color: string, side?: number): void => { wash(s, path, color, side); ink(s, path); };
/** A stem, a tail, a pole: a band of color between two ink lines. */
const tube = (s: Sheet, path: Path, width: number, color: string): void => { ink(s, path, width + 3.4, INK, 0); ink(s, path, width, color, 0); };
/** On a circle, at a share of a turn clockwise from the right. */
const on = (x: number, y: number, r: number, t: number, ry = r): [number, number] => [x + Math.cos(t * 2 * Math.PI) * r, y + Math.sin(t * 2 * Math.PI) * ry];
const arc = (x: number, y: number, r: number, from: number, to: number, ry = r, n = 9): number[] => Array.from({ length: n }, (_, i) => on(x, y, r, from + (to - from) * i / (n - 1), ry)).flat();
const oval = (x: number, y: number, r: number, ry = r): number[] => arc(x, y, r, 0.6, 1.5, ry, 10);
/** Straight sides from corner to corner and back. */
const corners = (...run: Run): Run[] => [...run, run[0], run[1]].flatMap((x, i, all) => (i % 2 ? [] : [[x, all[i + 1]]]));
const box = (x: number, y: number, w: number, h: number): Run[] => corners(x, y, x + w, y, x + w, y + h, x, y + h);
const put = (s: Sheet, x: number, y: number, k: number, turn: number, paint: () => void): void => {
  s.c.save(); s.c.translate(x, y); s.c.rotate(turn); s.c.scale(k, k); size *= k;
  paint();
  size /= k; s.c.restore();
};
/** As it is, and mirrored about `x`. */
const twice = (s: Sheet, x: number, paint: () => void): void => { paint(); s.c.save(); s.c.translate(x * 2, 0); s.c.scale(-1, 1); paint(); s.c.restore(); };
/** A pointed leaf from its foot to its tip, `wide` to each side, with its rib. */
const leaf = (s: Sheet, x: number, y: number, u: number, v: number, wide: number, color: string): void => {
  const l = Math.hypot(u - x, v - y), at = (t: number, k: number): number[] => [x + (u - x) * t - (v - y) / l * k, y + (v - y) * t + (u - x) / l * k];
  both(s, [[x, y, ...at(0.3, wide), ...at(0.65, wide * 0.85), u, v], [...at(0.65, -wide * 0.85), ...at(0.3, -wide), x, y]], color);
  ink(s, [[x, y, ...at(0.7, 0)]], 1.3);
};
const arrow = (s: Sheet, run: Run, color: string): void => {
  const [a, b, x, y] = run.slice(-4) as [number, number, number, number], q = Math.atan2(y - b, x - a), tip = (turn: number): number[] => [x - Math.cos(q + turn) * 9, y - Math.sin(q + turn) * 9];
  ink(s, [run], 3.2, color, 0.1); ink(s, [[...tip(0.6), x, y], tip(-0.6)], 3.2, color, 0.1);
};
/** A sun with `n` rays from one share of a turn to another. */
const shine = (s: Sheet, x: number, y: number, r: number, from: number, to: number, n: number): void => { both(s, oval(x, y, r), YELLOW, 3); for (let i = 0; i < n; i++) { const t = from + (to - from) * i / (n - 1); ink(s, [on(x, y, r + 3.7, t), on(x, y, r + 7.7, t)], 2.2, RUST); } };
const cloud = (s: Sheet, x: number, y: number, k: number, color: string): void => { put(s, x, y, k, 0, () => { both(s, [arc(-17, 2, 8.5, 0.25, 0.77), arc(-4, -6, 12, 0.505, 0.935), arc(12, -2, 10, 0.668, 0.963), arc(20, 3, 7.5, 0.786, 1.25), [-17, 10.5]], color, 3); }); };
const tree = (s: Sheet, x: number, y: number): void => { ink(s, [[x, y], [x, y - 8]], 2.4); both(s, oval(x, y - 12, 5, 6.5), MOSS, 2.5); };
const dots = (s: Sheet, run: Run, r: number, color: string): void => { for (let i = 0; i < run.length; i += 2) s.dot(run[i], run[i + 1], r, color); };
const drawn = (paint: Drawing): Drawing => (s) => { s.c.save(); s.c.translate(s.w / 2 - 0.5, s.h / 2 - 0.5); s.c.scale(0.01, 0.01); paint(s); s.c.restore(); };

/** Sitting and looking at you. */
const fox = (s: Sheet, scarf: boolean): void => {
  both(s, [[60, 90, 82, 93, 95, 76, 90, 50], [81, 58, 77, 70, 64, 72, 60, 90]], ORANGE, 4); both(s, [[90, 50, 95, 62, 94, 73], [87, 67, 80, 70], [81, 58, 90, 50]], WHITE);
  both(s, [[38, 50, 30, 68, 28, 92], [72, 92], [70, 68, 62, 50, 38, 50]], ORANGE, 4); wash(s, [[40, 56, 60, 56], [58, 72, 50, 80], [42, 72, 40, 56]], WHITE);
  twice(s, 50, () => { both(s, [[35, 78, 34, 93], [47, 93], [47, 78, 35, 78]], DARK); });
  both(s, [[26, 28], [22, 4], [40, 15], [50, 13, 60, 15], [78, 4], [74, 28], [82, 40], [68, 48, 57, 57, 50, 59, 43, 57, 32, 48, 18, 40], [26, 28]], ORANGE);
  twice(s, 50, () => { both(s, [[18, 40, 32, 48, 43, 57, 50, 59], [47, 48, 40, 38, 30, 36, 18, 40]], WHITE); wash(s, corners(26, 22, 26, 10, 36, 17), DARK); s.dot(38, 33, 2.8, INK); });
  s.dot(50, 57, 3.8, INK);
  if (scarf) { both(s, [[55, 66], [57, 90], [68, 88], [67, 64], [55, 66]], RED); both(s, [[31, 53, 42, 62, 50, 63, 58, 62, 69, 53], [72, 62, 60, 70, 50, 72, 40, 70, 28, 62], [31, 53]], RED); }
};
const snow = (s: Sheet, flakes: Run): void => { const top = [3, 92, 14, 85, 32, 88, 52, 85, 74, 88, 88, 84, 97, 92]; wash(s, [top, [76, 98, 24, 98, 3, 92]], '#eaf2f4', -4); ink(s, [top]); dots(s, flakes, 2.2, FROST); };

export const DRAWN: Partial<Record<DrawingName, Drawing>> = {
  'tulip': drawn((s) => {
    const heads = [[24, 44, -0.5], [40, 34, -0.2], [60, 33, 0.18], [76, 43, 0.5], [50, 52, 0]] as const;
    for (const [x, y] of heads) { tube(s, [[x, y, (x + 50) / 2, 62, 50, 77]], 2, GREEN); tube(s, [[50, 77, 50 + (50 - x) * 0.4, 93]], 2, GREEN); }
    twice(s, 50, () => { leaf(s, 47, 78, 8, 62, 7, MOSS); });
    for (const [x, y, turn] of heads) put(s, x, y, 1, turn, () => { both(s, [[0, 0, -10, -4, -12, -14, -8, -25], [-4, -18], [0, -27], [4, -18], [8, -25, 12, -14, 10, -4, 0, 0]], '#d97b91'); both(s, [[0, 0, -7, -6, -6, -15, 0, -22], [6, -15, 7, -6, 0, 0]], PINK, 2); });
    tube(s, [[43, 77, 50, 79, 57, 77]], 3.5, YELLOW);
  }),
  'columbine': drawn((s) => {
    twice(s, 50, () => { put(s, 46, 88, 0.76, -1, () => { both(s, [[0, 0, -8, 0, -14, -7, -5, -11], [-7, -19, 0, -23, 7, -19, 5, -11], [14, -7, 8, 0, 0, 0]], GREEN); }); });
    for (const [x, y, u, v, color, bell] of [[24, 15, 46, 40, '#7f96d2', '#e4e8f6'], [65, 14, 60, 40, PINK, '#fbe6e6'], [43, 50, 53, 68, WHITE, '#f6e6b0'], [79, 50, 64, 70, YELLOW, '#fcf0c0']] as const) {
      ink(s, [[51, 95, u, v, (u + x) / 2, y - 6, x, y]], 2.8, MOSS, 0);
      put(s, x, y, 0.92, 0, () => {
        twice(s, 0, () => { both(s, [[0, 12, 5, 4, 10, -1, 8, -9], [3, -9, 4, -3, 0, 5]], color); leaf(s, 2, 9, 20, 15, 5, color); });
        for (const u of [-4, 0, 4]) { ink(s, [[u, 22, u * 1.5, 33]], 1.5, '#d9a53c'); s.dot(u * 1.5, 33, 2, '#d9a53c'); }
        both(s, [[-9, 8, -11, 17, -8, 26], [-3, 23, 0, 28], [3, 23, 8, 26], [11, 17, 9, 8, 0, 5, -9, 8]], bell); leaf(s, 0, 5, 0, 24, 5, color);
      });
    }
  }),
  'seedlings': drawn((s) => {
    for (const [x, y] of [[25, 38], [75, 31]] as const) {
      tube(s, [[x, 54, x + 1, y]], 2, GREEN); leaf(s, x, y, x - 18, y - 7, 6, GREEN); leaf(s, x, y, x + 18, y - 9, 6, GREEN); if (x > 50) leaf(s, x, 46, 89, 42, 4, MOSS);
      both(s, corners(x - 13, 56, x + 13, 56, x + 9, 82, x - 9, 82), '#cf8a63', 4); both(s, box(x - 16, 50, 32, 8), '#cf8a63');
    }
    arrow(s, [32, 16, 42, 9, 56, 8, 69, 16], BLUE); arrow(s, [68, 88, 58, 94, 44, 95, 31, 88], BLUE);
  }),
  'fern': drawn((s) => {
    const spiral = (x: number, y: number, r: number, turns: number): number[] => Array.from({ length: 28 }, (_, i) => { const t = i >> 1, k = t / 13, a = Math.PI + k * turns * 2 * Math.PI, q = r * (1 - k * 0.92); return i % 2 ? y + Math.sin(a) * q : x + Math.cos(a) * q; });
    for (let i = 0; i < 9; i++) both(s, oval(...on(28, 32, 21, 0.52 + i * 0.07), 3.6), MOSS);
    tube(s, [[26, 93, 15, 72, 10, 48, ...spiral(28, 32, 18, 2.1)]], 4.5, GREEN);
    for (let i = 0; i < 6; i++) { const t = i / 6, x = 61 + 7 * t, y = 82 - t * 46, l = 25 * (1 - t * 0.6); leaf(s, x, y, x - l, y - 11, 4, MOSS); leaf(s, x, y, x + l, y - 8, 4, MOSS); }
    tube(s, [[59, 93, 61, 80, 64, 58, 68, 36, ...spiral(81, 21, 12, 1.6)]], 3, GREEN);
  }),
  'cat': drawn((s) => {
    const stripe = '#c77a3d';
    tube(s, [[66, 90, 84, 88, 92, 76, 86, 62, 91, 52]], 7, ORANGE);
    both(s, [[36, 46, 27, 64, 24, 82, 28, 94], [50, 95, 72, 94], [76, 82, 73, 64, 64, 46], [36, 46]], ORANGE, 4);
    wash(s, [50, 50, 40, 58, 41, 72, 50, 80, 59, 72, 60, 58], WHITE);
    both(s, [[23, 30], [24, 5], [39, 13], [50, 11, 61, 13], [76, 5], [77, 30], [79, 40, 68, 52, 50, 55, 32, 52, 21, 40, 23, 30]], ORANGE);
    wash(s, [50, 36, 41, 40, 41, 48, 50, 50, 59, 48, 59, 40], WHITE);
    twice(s, 50, () => {
      for (const y of [62, 70, 78]) ink(s, [[27, y, 36, y + 2]], 2.8, stripe);
      ink(s, [[42, 72, 41, 86]]); both(s, oval(41, 91, 8, 5), WHITE); wash(s, corners(28, 24, 28, 11, 37, 16), PINK); s.dot(38, 32, 3, INK); for (const y of [40, 49]) ink(s, [[35, 44 + (y - 44) * 0.3, 16, y]], 1.4);
      ink(s, [[44, 13, 44, 22]], 2.8, stripe); ink(s, [[50, 41, 48, 46, 43, 45]], 1.7);
    });
    both(s, corners(47, 38, 53, 38, 50, 42), PINK);
  }),
  'fox': drawn((s) => { fox(s, false); snow(s, [8, 14, 11, 50, 15, 70, 92, 10, 92, 34, 50, 4, 5, 32]); }),
  'fox-scarf': drawn((s) => { [-7.5, 41.5].forEach((x, i) => { put(s, x, 27, 0.58, 0, () => { fox(s, i > 0); }); }); s.c.translate(0, -8); snow(s, [4, 30, 49, 24, 97, 40, 26, 18, 76, 18, 50, 46]); }),
  'bee': drawn((s) => {
    for (let i = 0; i < 6; i++) { both(s, corners(...arc(...on(50, 50, 30.5, (i + 0.5) / 6), 16, 0, 5 / 6, 16, 6)), i % 2 ? YELLOW : '#f7dfa0'); }
    put(s, 50, 50, 1, 0.6, () => {
      twice(s, 0, () => { for (const [y, v] of [[-10, -18], [-4, -2], [2, 12]] as const) ink(s, [[6, y, 14, y, 17, v]]); ink(s, [[2, -20, 4, -27, 9, -30]]); });
      twice(s, 0, () => { both(s, [2, -4, 14, 2, 22, 12, 17, 18, 8, 12], '#e9f0f1'); both(s, [2, -8, 16, -14, 30, -10, 31, -1, 18, 2], '#e9f0f1'); });
      wash(s, oval(0, 12, 9.5, 15), ORANGE); for (const [y, u] of [[5, 7], [13, 8], [21, 5.5]] as const) ink(s, [[-u, y, 0, y + 2, u, y]], 3.6, INK, 0); ink(s, oval(0, 12, 9.5, 15));
      both(s, oval(0, -17, 6, 5), DARK); both(s, oval(0, -7, 9, 8), '#c98f4e', 2);
    });
  }),
  'heron': drawn((s) => {
    tube(s, [[62, 60, 73, 74], [58, 80]], 1.2, RUST); tube(s, [[57, 60, 56, 93]], 1.2, RUST); ink(s, [[46, 95, 56, 93, 64, 95]], 2.4);
    tube(s, [[52, 50, 42, 43, 37, 35, 44, 27, 45, 18, 37, 13]], 5, WHITE);
    both(s, [[42, 46, 52, 36, 70, 44, 95, 74], [78, 70, 60, 66, 46, 58, 42, 46]], GRAY); both(s, [[54, 46, 70, 50, 91, 72], [70, 66, 56, 56, 54, 46]], '#7f92a1');
    both(s, [[33, 9], [5, 17], [33, 17]], YELLOW); both(s, oval(37, 13, 7, 5.5), WHITE); ink(s, [[36, 8, 46, 8, 59, 15]], 3.2); s.dot(35, 12, 1.7, INK);
    for (const [x, y, l] of [[66, 90, 22], [24, 90, 18]] as const) ink(s, [[x, y, x + l / 2, y + 1.5, x + l, y]], 2, BLUE);
  }),
  'otter': drawn((s) => {
    wash(s, oval(50, 74, 48, 14), SKY);
    for (const x of [80, 90]) { both(s, oval(x, 54, 6, 11), BROWN, 2); for (const u of [-2, 2]) ink(s, [[x + u, 45], [x + u * 0.8, 51]], 1.6); }
    both(s, [30, 62, 36, 51, 54, 47, 72, 50, 86, 60, 92, 74, 60, 84, 34, 80], BROWN, 4); wash(s, [38, 58, 54, 51, 70, 54, 80, 62, 60, 66, 40, 66], '#efdcbf');
    put(s, 61, 34, 1, -0.1, () => { both(s, [[-18, -16], [-13, -13, 0, -15, 13, -13, 18, -16], [15, -10, 17, 0, 15, 10, 18, 15], [13, 13, 0, 15, -13, 13, -18, 15], [-15, 10, -17, 0, -15, -10, -18, -16]], RED, 4); for (const x of [-1, 1]) for (const y of [-1, 1]) ink(s, [[x * 11, y * 9], [x * 5, y * 4]], 1.6); s.dot(0, 0, 2.4, INK); });
    tube(s, [[38, 62, 42, 54, 50, 44]], 5, BROWN);
    for (const x of [7, 39]) both(s, oval(x, 40, 4), BROWN); both(s, oval(23, 47, 18, 15), BROWN);
    wash(s, [23, 46, 14, 44, 8, 51, 14, 59, 23, 61, 32, 59, 38, 51, 32, 44], '#efdcbf'); twice(s, 23, () => { ink(s, [[12, 43, 15, 45, 18, 43]], 2.2); for (const y of [50, 57]) ink(s, [[13, y * 0.4 + 32, 1, y]], 1.4); ink(s, [[23, 50, 22, 55, 17, 54]], 1.7); }); both(s, oval(23, 49, 4, 2.6), INK);
    wash(s, [[3, 74, 14, 71, 26, 74, 38, 71, 50, 74, 62, 71, 74, 74, 86, 71, 97, 74], [90, 86, 50, 89, 10, 86, 3, 74]], SKY);
    for (const [x, y] of [[8, 74], [36, 74], [64, 74], [22, 82], [70, 82]] as const) ink(s, [[x, y, x + 4, y - 2, x + 8, y, x + 12, y - 2]], 2, BLUE);
  }),
  'dinosaur': drawn((s) => {
    for (const x of [40, 62]) both(s, [[x, 66], [x + 1, 89], [x + 10, 89], [x + 11, 66]], MOSS);
    both(s, [[78, 6, 90, 7, 96, 15, 91, 22, 82, 23, 76, 32, 76, 46, 77, 60, 75, 72], [75, 94], [62, 94], [60, 76, 48, 78, 40, 76], [39, 94], [26, 94], [24, 74, 12, 68, 4, 44], [14, 55, 26, 52, 40, 42, 54, 40, 63, 27, 67, 11, 78, 6]], GREEN, 4);
    for (const [x, y, r] of [[36, 54, 4], [48, 50, 5], [58, 57, 3.5], [66, 42, 3], [24, 62, 3]] as const) wash(s, oval(x, y, r), MOSS);
    s.dot(81, 13, 2.2, INK); ink(s, [[94, 18, 87, 18]], 1.6);
  }),
  'sun': drawn((s) => {
    wash(s, box(48, 46, 43, 42), '#f7eed8'); wash(s, corners(49, 53, 89, 62, 89, 87, 72, 87, 49, 69), '#f8dc8c');
    for (const [x, y] of [[88, 64], [88, 77], [77, 86]] as const) for (let t = 0.32; t < 1; t += 0.13) ink(s, [[21 + (x - 21) * t, 48 + (y - 48) * t, 21 + (x - 21) * (t + 0.07), 48 + (y - 48) * (t + 0.07)]], 2, RUST, 0);
    ink(s, [[48, 52], [48, 70]], 1.8, BLUE); both(s, box(45, 45, 6, 7), BROWN); both(s, box(45, 70, 6, 18), BROWN); both(s, box(88, 45, 6, 43), BROWN); ink(s, [[5, 89, 50, 88, 96, 89]]);
    both(s, box(78, 16, 8, 20), '#cf8a63'); both(s, corners(40, 46, 69, 17, 97, 46), RED);
    shine(s, 21, 48, 11, 0.2, 0.9, 8);
  }),
  'moon': drawn((s) => { put(s, 50, 50, 1, -0.35, () => { both(s, [arc(4, 0, 45, 0.17, 0.83), arc(31, 0, 40, 0.726, 0.274)], YELLOW, 5); }); }),
  'moons': drawn((s) => {
    for (let i = 0; i < 8; i++) {
      const [x, y] = on(50, 50, 34, (i + 2) / 8), k = i > 4 ? -1 : 1, r = 11.8;
      wash(s, oval(x, y, r), '#76869a'); if (i) wash(s, [arc(x, y, r * k, 0.75, 1.25, r), arc(x, y, r * k * Math.cos(i * Math.PI / 4), 0.25, -0.25, r)], YELLOW); ink(s, oval(x, y, r));
    }
  }),
  'rain-cycle': drawn((s) => {
    both(s, [[8, 82, 16, 66, 30, 52, 44, 64, 58, 82], [8, 82]], GREEN, 4);
    both(s, [[50, 74, 55, 69, 61, 73, 67, 69, 73, 73, 79, 69, 85, 73, 93, 70], [94, 84], [50, 84], [50, 74]], BLUE); ink(s, [[62, 79, 67, 77, 72, 79, 77, 77, 82, 79]], 1.8, SKY);
    for (const x of [30, 41, 52]) ink(s, [[x, 36, x - 6, 49]], 2.6, BLUE);
    cloud(s, 42, 21, 0.9, WHITE);
    arrow(s, [88, 62, 93, 46, 90, 30, 77, 20], RED); arrow(s, [15, 20, 8, 31, 6, 44, 10, 57], RED); arrow(s, [28, 90, 42, 95, 56, 95, 70, 90], RED);
  }),
  'wave': drawn((s) => {
    both(s, oval(23, 20, 12), '#f6edcd', 3);
    both(s, [[65, 40, 54, 48, 52, 62, 61, 78, 76, 86, 91, 86], [90, 68, 81, 50, 65, 40]], BLUE); ink(s, [[61, 52, 61, 66, 72, 78]], 2.4, SKY); ink(s, [[70, 54, 72, 66, 81, 76]], 2.4, SKY);
    both(s, [[8, 84, 19, 78, 28, 64, 36, 46, 47, 31, 63, 23, 78, 24, 88, 34], [94, 42, 91, 53, 85, 51], [84, 60, 75, 60, 75, 51], [70, 56, 63, 53, 66, 44], [56, 46, 52, 58, 56, 72, 65, 82, 78, 85, 92, 84], [92, 93, 50, 95, 8, 93, 8, 84]], WHITE);
    for (const k of [0, 1, 2]) ink(s, [[20 + k * 11, 85, 35 + k * 6, 64, 44 + k * 4, 46 + k * 2, 57 + k * 5, 34 + k]], 2.6, FROST);
  }),
  'hills': drawn((s) => {
    both(s, [[14, 82, 24, 50, 43, 27, 61, 30, 76, 52, 88, 82], [14, 82]], '#bcd29c', 5); tree(s, 47, 27); both(s, [[4, 86, 11, 66, 25, 53, 42, 59, 58, 86], [4, 86]], GREEN, 5); both(s, [[36, 86, 51, 64, 69, 52, 85, 60, 96, 86], [36, 86]], '#82a56a', 5);
    tree(s, 19, 79); tree(s, 31, 75); tree(s, 77, 77);
  }),
  'river': drawn((s) => {
    const land = [7, 32, 16, 18, 38, 20, 62, 15, 84, 18, 95, 34, 92, 56, 96, 78, 84, 93, 60, 94, 36, 92, 14, 94, 4, 78, 8, 54];
    wash(s, land, GREEN); wash(s, [[60, 40, 78, 33, 94, 36], [92, 60], [70, 62, 60, 40]], '#d3d794'); wash(s, [[7, 44, 24, 42, 40, 60], [30, 78, 5, 76]], '#82a56a');
    for (const x of [73, 80, 87]) ink(s, [[x, 40, x + 1, 56]], 1.6, GREEN);
    const left = [50, 17, 64, 24, 66, 30, 50, 36, 34, 43, 40, 52, 60, 59, 62, 69, 44, 77, 28, 87, 32, 92], right = [54, 88, 66, 83, 80, 73, 79, 60, 62, 50, 50, 44, 60, 40, 78, 32, 73, 22, 56, 16];
    wash(s, [left, [58, 93], right], BLUE); ink(s, [left]); ink(s, [[58, 93, ...right]]);
    ink(s, land); for (const [x, y] of [[19, 43], [31, 39], [17, 87], [85, 87]] as const) tree(s, x, y);
  }),
  'volcano': drawn((s) => {
    cloud(s, 52, 17, 0.72, '#c9cbc8');
    [1, 0.78, 0.56, 0.36].forEach((k, i) => { const X = (x: number): number => 50 + x * k; both(s, [[X(-46), 88, X(-28), 72, X(-17), 50, 40 + i * 1.5, 30], [60 - i * 1.5, 30], [X(17), 50, X(28), 72, X(46), 88], [X(-46), 88]], i % 2 ? '#d3ad86' : '#a07f68'); });
    twice(s, 50, () => { ink(s, [[46, 30, 39, 38, 36, 50]], 3.4, RUST); });
    both(s, [[46, 29, 47, 60, 44, 76], [30, 84, 34, 93, 50, 95, 66, 93, 70, 84, 56, 76], [53, 60, 54, 29], [46, 29]], '#ec8c42');
  }),
  'balloons': drawn((s) => {
    for (const [x, y, color] of [[24, 34, BLUE], [76, 36, YELLOW], [50, 26, RED]] as const) { ink(s, [[x, y + 24, (x + 50) / 2 + 3, 72, 50, 95]], 1.6); both(s, corners(x, y + 20, x - 3, y + 26, x + 3, y + 26), color); both(s, [x - 15, y + 6, x - 16, y - 11, x, y - 21, x + 16, y - 11, x + 15, y + 6, x, y + 21], color, 4); ink(s, [[x - 10, y - 4, x - 8, y - 11, x - 3, y - 15]], 2.6, WHITE); }
  }),
  'kite': drawn((s) => {
    ink(s, [[38, 64, 24, 61, 13, 67, 22, 76, 34, 81, 28, 90, 8, 88]], 2.6, '#cdb98f', 0);
    const kite = corners(87, 5, 92, 42, 38, 64, 50, 8); wash(s, kite, RED); wash(s, corners(87, 5, 69, 26, 50, 8), '#e3897a'); wash(s, corners(92, 42, 69, 26, 38, 64), '#e3897a'); ink(s, kite); ink(s, [[87, 5], [38, 64]]); ink(s, [[50, 8], [92, 42]]);
    for (const [x, y, turn] of [[21, 62, -0.2], [21, 76, 0.5], [23, 90, 0]] as const) put(s, x, y, 1, turn, () => { both(s, corners(-6, -5, 6, 5, 6, -5, -6, 5), YELLOW); });
  }),
  'tooth': drawn((s) => { ink(s, [50, 15, 68, 7, 87, 16, 90, 38, 80, 58, 76, 84, 68, 94, 60, 82, 50, 62, 40, 82, 32, 94, 24, 84, 20, 58, 10, 38, 13, 16, 32, 7], 3.6, '#5c92bf'); ink(s, [[22, 34, 22, 24, 30, 18]], 2.8, '#9cc0da'); }),
  'table': drawn((s) => {
    const round = (paint: () => void): void => { for (let i = 0; i < 4; i++) put(s, 50, 50, 1, i * Math.PI / 2, paint); };
    round(() => { both(s, [[-12, -34], [-14, -44, 0, -46, 14, -44], [12, -34], [-12, -34]], BLUE); });
    both(s, oval(50, 50, 37), '#dcae7a', 3);
    round(() => { both(s, oval(0, -23, 9.5), WHITE); ink(s, oval(0, -23, 5.5), 1.3); ink(s, [[14, -29, 14, -17]], 2.2); ink(s, [[-14, -24, -14, -17]]); ink(s, [[-16, -30, -16, -25, -12, -25, -12, -30]], 1.5); });
  }),
  'seats': drawn((s) => {
    shine(s, 50, 21, 9, 0.5, 1, 9);
    const row = (y: number, n: number, step: number, k: number): void => { for (let i = 0; i < n; i++) { const q = i - (n - 1) / 2; put(s, 50 + q * step, y + q * q * 2.6, k, q * 0.07, () => {
      both(s, [[-9, 6], [-9, -10, -7, -15, 0, -16, 7, -15, 9, -10], [9, 6], [-9, 6]], RED); both(s, [-8, 5, 0, 4, 8, 5, 9, 10, 7, 14, 0, 15, -7, 14, -9, 10], '#b05247'); twice(s, 0, () => { tube(s, [[11, 1], [11, 13]], 1.6, BROWN); });
    }); } };
    row(47, 5, 18.4, 0.8); row(76, 4, 23, 1);
  }),
  'molecule': drawn((s) => {
    const balls = [[34, 56, 12.5, '#7f8c99'], [60, 42, 12.5, '#7f8c99'], [82, 60, 11.5, RED], [88, 85, 8, WHITE], [50, 14, 8, WHITE], [77, 18, 8, WHITE], [12, 43, 8, WHITE], [20, 82, 8, WHITE], [46, 85, 8, WHITE]] as const;
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [0, 6], [0, 7], [0, 8]] as const) tube(s, [[balls[i][0], balls[i][1]], [balls[j][0], balls[j][1]]], 3, '#ddd0b8');
    for (const [x, y, r, color] of balls) { both(s, oval(x, y, r), color, 2.5); ink(s, [arc(x, y, r * 0.55, 0.55, 0.72)], 2.2, tone(color, 0.12)); }
  }),
  'figure': drawn((s) => {
    for (const x of [30, 50, 70]) tube(s, [[50, 84], [x, 93]], 1.4, BROWN); tube(s, [[50, 26], [50, 40]], 1.6, BROWN);
    both(s, [[42, 34, 30, 40, 24, 62, 17, 88], [34, 84, 50, 89, 66, 84, 83, 88], [76, 62, 70, 40, 58, 34], [42, 34]], '#93719a', 5); for (const [x, u] of [[44, 37], [50, 51], [56, 65]] as const) ink(s, [[x, 42, (x + u) / 2, 62, u, 82]], 1.7);
    both(s, [40, 34, 50, 31, 60, 34, 58, 39, 50, 41, 42, 39], YELLOW);
    both(s, [[38, 24], [41, 6, 50, 4, 60, 6], [62, 24], [38, 24]], '#66616b', 3); both(s, oval(50, 25, 21, 4.5), '#66616b'); ink(s, [[38, 19, 50, 21, 62, 19]], 3.4, RED);
    both(s, [[60, 20, 66, 9, 78, 3, 93, 6], [87, 10], [89, 14, 80, 16], [82, 20, 70, 24, 60, 20]], RUST); ink(s, [[60, 20, 72, 13, 86, 8]], 1.5);
  }),
  'canopy': drawn((s) => {
    both(s, corners(6, 16, 62, 16, 62, 90, 6, 90), '#eee0c8', 4); both(s, box(18, 48, 26, 42), BROWN); both(s, box(23, 53, 16, 18), SKY); s.dot(39, 76, 2, INK); ink(s, [[4, 91, 50, 90, 96, 91]]);
    tube(s, [[89, 40], [89, 90]], 2, GRAY);
    both(s, [[8, 42, 32, 28, 64, 24, 95, 34], [95, 43], [64, 33, 32, 37, 8, 51], [8, 42]], GRAY); wash(s, [[56, 24, 66, 24, 78, 27], [78, 37], [66, 34, 56, 33], [56, 24]], '#f3b27c'); ink(s, [[56, 24, 66, 24, 78, 27], [78, 37], [66, 34, 56, 33]], 3, '#e67f2e');
  }),
  'ampersand': drawn((s) => {
    for (const run of [[90, 91, 66, 71, 42, 43, 34, 23, 46, 9, 60, 20, 52, 37, 26, 54, 12, 74, 28, 91, 54, 85, 72, 66, 80, 44.5], [68, 46, 80, 44, 91, 45]]) {
      const line = smoothed(strokes([run])[0], 3), [u, v] = [5.6, -3.2];
      line.forEach(([x, y], i) => { const [p, q] = line[i + 3] ?? line.at(-1)!; s.shape([[x - u, y - v], [x + u, y + v], [p + u, q + v], [p - u, q - v]], '#2b2725', 1, true); });
    }
  }),
  'rising-line': drawn((s) => {
    for (let i = 0; i < 6; i++) { const t = 10 + i * 16; ink(s, [[8, t], [94, t]], 1.3, '#c3d0d4', 0); ink(s, [[t, 6], [t, 92]], 1.3, '#c3d0d4', 0); }
    ink(s, [[10, 6], [10, 90], [95, 90]], 2.1);
    ink(s, Array.from({ length: 16 }, (_, i): Run => [12 + (i + 1 >> 1) * 10.2, 82 - (i >> 1) * 10]), 3.8, '#4f86b5', 0);
  }),
  'trim-line': drawn((s) => {
    const sky = box(7, 7, 86, 86); s.shape(strokes(sky).flat(), '#a9d0e4', 1, true); ink(s, sky, 1.3, '#d23c32', 0); cloud(s, 24, 72, 0.4, WHITE); cloud(s, 79, 26, 0.36, WHITE);
    both(s, [50, 14, 70, 22, 74, 42, 62, 60, 50, 64, 38, 60, 26, 42, 30, 22], RED); twice(s, 50, () => { both(s, [[50, 14, 34, 26, 35, 46, 45, 63], [50, 64], [46, 40, 50, 14]], YELLOW); ink(s, [[40, 61], [44, 76]], 1.6); });
    both(s, corners(43, 75, 57, 75, 56, 86, 44, 86), BROWN);
  }),
};
