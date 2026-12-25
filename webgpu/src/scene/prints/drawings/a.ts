import { tone } from '../color';
import type { Drawing } from '../drawings';
import type { DrawingName } from '../names';
import type { Point, Sheet } from '../sheet';

/** Hundredths of the square in the middle of the sheet: x, y, x, y. A curve runs through them; a minus before an x makes a corner there. */
type Marks = readonly number[];

const INK = '#4a4038', GOLD = '#e6b469', CRUST = '#cd9150', CREAM = '#f8ecd0', PASTA = '#f5d98f', WHITE = '#fbf8f1', SHADE = '#ddd8cc', YELLOW = '#f2cd62', AMBER = '#dba942', ORANGE = '#e99c55', RUST = '#cf7a3c', RED = '#d16850', BRICK = '#ac4d3c', PINK = '#ecb9ac', GREEN = '#9ab36f', MOSS = '#769257',
  BLUE = '#8ab7d6', DEEP = '#6294ba', SKY = '#d3e5ec', STEEL = '#bcc7c9', SLATE = '#8d9ca2', GRAY = '#c0bcb3', ASH = '#9c978e', WOOD = '#c08f5f', BARK = '#96683f', DARK = '#6d6058';

const far = (p: Point, q: Point): number => Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9;
function path(m: Marks, closed: boolean): Point[] {
  const n = m.length / 2, out: Point[] = [], at = (i: number): Point => { const k = (i + n) % n * 2; return [Math.abs(m[k]) / 100, m[k + 1] / 100]; }, bent = (i: number): boolean => m[i % n * 2] < 0 || (!closed && (i < 1 || i > n - 2));
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const q = at(i), r = at(i + 1), p = bent(i) ? q : at(i - 1), s = bent(i + 1) ? r : at(i + 2), l = far(q, r), u = l / far(p, r), v = l / far(q, s), steps = Math.ceil(l * 40) + 1;
    for (let k = 0; k < steps; k++) { const t = k / steps, on = (j: 0 | 1): number => { const d = r[j] - q[j], a = (r[j] - p[j]) * u, b = (s[j] - q[j]) * v; return q[j] + t * (a + t * (3 * d - 2 * a - b + t * (a + b - 2 * d))); }; out.push([on(0), on(1)]); }
  }
  return closed ? out : [...out, at(n - 1)];
}

/** Ink and watercolor. The paint lies a hair beside the lines. */
class Hand {
  constructor(readonly s: Sheet, /** How large the square is drawn. */ readonly k = 1) {}
  private way(m: Marks, closed: boolean, off: number, reach: number): Point[] { const { noise } = this.s; return path(m, closed).map(([x, y]) => [x + (noise.value(x * 5 + off, y * 5) - 0.5) * reach, y + (noise.value(x * 5, y * 5 + off) - 0.5) * reach]); }
  line(m: Marks, width = 1.9, color = INK, closed = false): void {
    const p = this.way(m, closed, 0, 0.014);
    // A long outline stays a little open where the pen lifts.
    this.s.pen(closed && p.length < 30 ? [...p, p[0], p[1]] : p, width / 100 / this.k, color, { taper: 0.3, uneven: Math.min(0.3, p.length / 160) });
    for (const [x, y] of [p[0], p[p.length - 1]]) this.s.dot(x, y, width * 0.0037 / this.k, color);
  }
  ring(m: Marks, width?: number, color?: string): void { this.line(m, width, color, true); }
  /** `dark` shows along the lower right, `side` wide. */
  tint(m: Marks, color: string, dark?: string, side = 4): void {
    const { s } = this, p = this.way(m, true, 40, 0.022);
    s.shape(p, dark ?? color, 1, true);
    if (dark) s.inside(p, () => { s.shape(p.map(([x, y]) => [x - side / 100, y - side / 125]), color, 1, true); }, true);
  }
  put(m: Marks, color: string, dark?: string, side?: number): void { this.tint(m, color, dark, side); this.ring(m); }
  /** A band with a line along both sides. */
  tube(m: Marks, width: number, color: string): void { this.s.line(this.way(m, false, 0, 0.014), (width / 100 + 0.036) / this.k, INK, 1, { sharp: true }); this.s.line(this.way(m, false, 9, 0.014), width / 100 / this.k, color, 1, { sharp: true }); }
  /** Crayon: to and fro inside an outline as rough as the filling. */
  wax(m: Marks, color: string): void {
    const { s } = this, p = this.way(m, true, 0, 0.02), rub = (q: Point[], width: number, wax: string): void => { s.brush(q, width, wax, { bristles: 6, dry: 0.05, streak: 0.06, alpha: 0.8, taper: 0.1 }); };
    s.shape(p, tone(color, 0.07), 1, true);
    s.inside(p, () => { for (let v = 0; v < 2; v += 0.031) rub([[v, 0], [v - 0.5 + s.about(0.02), 0.5], [v - 1, 1]], 0.026, tone(color, s.about(0.05))); }, true);
    rub([...p, p[0]], 0.02, INK);
  }
  /** The same marks once more, mirrored. */
  pair(m: Marks, color: string, dark?: string, side?: number): void { this.put(m, color, dark, side); this.put(flip(m), color, dark, side); }
  /** What `draw` does, turned about the middle and `k` times the size, its middle at (x, y) and its lines as wide as ever. */
  turn(angle: number, draw: (h: Hand) => void, k = 1, x = 50, y = 50): void { const { c } = this.s; c.save(); c.translate(x / 100, y / 100); c.rotate(angle); c.scale(k, k); c.translate(-0.5, -0.5); draw(new Hand(this.s, this.k * k)); c.restore(); }
}

const flip = (m: Marks): number[] => m.map((v, i) => (i % 2 ? v : v < 0 ? -100 - v : 100 - v));
/** `k` times the size, what was at the middle now at (x, y). */
const moved = (m: Marks, x: number, y: number, k: number): number[] => m.map((v, i) => (i % 2 ? y + (v - 50) * k : Math.sign(v) * (x + (Math.abs(v) - 50) * k)));
const oval = (x: number, y: number, r: number, ry = r): number[] => Array.from({ length: 16 }, (_, i) => { const a = (i >> 1) * 0.7854 - 2; return i % 2 ? y + Math.sin(a) * ry : x + Math.cos(a) * r; });
const box = (x: number, y: number, w: number, h: number): number[] => [-x, y, -x - w, y, -x - w, y + h, -x, y + h];
/** A box with round corners. */
const pad = (x: number, y: number, w: number, h: number, r: number): number[] => Array.from({ length: 24 }, (_, i) => { const n = Math.floor(i / 6), a = ((i >> 1) - n - 2) * 0.7854; return i % 2 ? y + (n % 3 ? h - r : r) + Math.sin(a) * r : x + (n < 2 ? w - r : r) + Math.cos(a) * r; });
/** From its stalk at (x, y) out along `a`, widest `at` of the way. */
const leaf = (x: number, y: number, a: number, long: number, wide: number, at = 0.45): number[] => { const c = Math.cos(a), d = Math.sin(a), on = (u: number, v: number): Point => [x + c * u * long - d * v * wide, y + d * u * long + c * v * wide], [u, v] = on(1, 0); return [-x, y, ...on(at, 0.5), -u, v, ...on(at, -0.5)]; };
const wheel = (h: Hand, x: number, y: number, r: number): void => { h.put(oval(x, y, r), DARK); h.put(oval(x, y, r * 0.45), SHADE); };
const FLAME = [46, 78, 30, 72, 21, 56, 28, 40, -31, 25, 39, 34, 45, 22, -53, 4, 59, 21, 72, 37, 79, 56, 70, 72, 54, 78];
const piano = (h: Hand): void => {
  for (const [x, y, low] of [[20, 58, 90], [54, 68, 93], [79, 58, 76]]) h.line([x, y, x, y + 9, x, low], 4);
  h.put([-19, 41, -47, 9, 62, 6, 70, 7, 80, 11, 82, 18, 73, 26, -68, 28], WOOD, BARK);
  h.put([-19, 41, -68, 28, 84, 31, 89, 35, 86, 40, 79, 45, 78, 50, -59, 56], GOLD);
  h.put([-59, 56, 78, 50, 79, 45, 86, 40, -89, 35, -89, 48, 80, 59, 78, 64, -59, 70], BARK); h.put([-19, 41, -59, 56, -59, 70, -19, 55], BARK);
  h.put([-11, 53, -20, 50, -59, 65, -51, 68], WHITE);
  // A piano on a stage is too small for its keys.
  if (h.k === 1) for (let i = 0; i < 7; i++) h.line([18 + i * 5.2, 53 + i * 2, 20.5 + i * 5.2, 52.2 + i * 2, 23 + i * 5.2, 51.4 + i * 2], 2.4);
  h.put([-11, 53, -51, 68, -51, 74, -11, 59], BARK); h.line([70, 52, 63, 32, 56, 13], 2);
};

const ART: Partial<Record<DrawingName, (h: Hand) => void>> = {
  'bread': (h) => {
    for (const [x, y] of [[50, 29], [27, 69], [73, 70]]) {
      h.put([x - 23, y + 9, x - 20, y - 9, x - 8, y - 20, x + 8, y - 20, x + 20, y - 9, x + 23, y + 9, x + 15, y + 18, x - 15, y + 18], GOLD, CRUST);
      for (const d of [-11, 0, 11]) h.put(leaf(x + d - 4, y + (d ? 6 : 3), -1.2 + d * 0.01, 17, 7), CREAM);
    }
  },
  'wheat': (h) => {
    h.ring(oval(50, 50, 44), 1.8, BARK); h.put([-47, 86, 33, 80, -20, 58, 37, 68], PASTA); h.put([-48, 82, 63, 74, -77, 52, 58, 64], PASTA); h.line([46, 90, 49, 76, 50, 30], 2.4);
    h.put(leaf(50, 29, -1.57, 19, 9), GOLD, CRUST, 3); for (let i = 4; i >= 0; i--) for (const d of [-1, 1]) h.put(leaf(50 + d, 69 - i * 9, -1.57 + d * 0.66, 19, 9), GOLD, CRUST, 3);
  },
  'pot': (h) => {
    const m = [17, 55, 6, 54, 5, 65, 19, 68]; h.tube(m, 3.4, BRICK); h.tube(flip(m), 3.4, BRICK);
    h.put([-15, 49, 15, 68, 27, 87, 50, 92, 73, 87, 85, 68, -85, 49], RED, BRICK, 6); h.put(oval(50, 49, 35, 8), GOLD);
    for (const x of [32, 50, 68]) h.line([x + 3, 37, x - 4, 31, x, 23, x + 4, 15, x - 3, 8], 2.4, SLATE);
  },
  'spaghetti': (h) => {
    h.put(oval(50, 67, 45, 23), WHITE, SHADE); h.ring(oval(50, 65, 37, 16), 1.5, SLATE);
    h.tint([18, 66, 25, 47, 40, 34, 58, 33, 74, 46, 81, 65, 66, 76, 35, 76], AMBER);
    for (const m of [[20, 68, 26, 50, 42, 37, 60, 37, 74, 49, 81, 67], [22, 60, 38, 46, 56, 44, 72, 60], [26, 74, 34, 58, 50, 52, 66, 57, 76, 72], [36, 78, 26, 64, 33, 46, 48, 41, 60, 49, 56, 62, 43, 63, 40, 54], [66, 78, 74, 62, 66, 46, 52, 36, 38, 41], [30, 69, 44, 60, 60, 66, 70, 74], [28, 77, 44, 69, 58, 72, 70, 78]]) h.tube(m, 2.6, PASTA);
    h.put([76, 62, 87, 64, 92, 75, 87, 88, 75, 91, 63, 88, 58, 76, 64, 65], RED, BRICK); for (let i = 0; i < 5; i++) h.put(leaf(75, 68, i * 1.257 + 0.4, 9, 5), GREEN);
    h.put(leaf(51, 42, -2.5, 28, 16), GREEN, MOSS, 3); h.put(leaf(51, 42, -0.8, 27, 16), GREEN, MOSS, 3); h.line([51, 42, 42, 35, 33, 28], 1.5); h.line([51, 42, 59, 34, 66, 26], 1.5);
  },
  'cake': (h) => {
    h.put([-45, 80, 47, 87, -34, 94, 50, 96, -66, 94, 53, 87, -55, 80], SKY, BLUE); h.put(oval(50, 78, 45, 7), SKY, BLUE);
    for (const [y, k, low] of [[52, 1, 74], [28, 0.62, 48]]) {
      const r = 32 * k; h.put([r - 50, y, r - 50, low, 50 - r * 0.6, low + r * 0.14, 50 + r * 0.6, low + r * 0.14, -50 - r, low, -50 - r, y], CREAM, GOLD);
      h.put(moved([-18, 50, 19, 58, 24, 59, 28, 55, 33, 57, 36, 64, 41, 63, 44, 57, 52, 57, 56, 63, 62, 64, 65, 57, 71, 55, 75, 60, 80, 58, -82, 50, 70, 45, 50, 44, 30, 45], 50, y, k), PINK);
    }
    h.put(oval(50, 18, 6), RED, BRICK, 2.5); h.line([51, 12, 53, 7, 58, 4]);
  },
  'fish': (h) => {
    h.put(oval(50, 50, 46, 35), WHITE, SHADE); h.ring(oval(50, 49, 38, 27), 1.6, BLUE);
    h.put([-41, 36, 50, 26, -64, 30, -62, 42], DEEP); h.put([12, 50, 25, 38, 45, 33, 63, 40, -74, 48, -90, 35, 84, 50, -90, 66, -74, 54, 63, 62, 45, 68, 25, 63], BLUE, DEEP);
    h.line([35, 37, 40, 50, 35, 64]); for (const x of [48, 57, 66]) h.line([x, 43, x + 4, 50, x, 57], 1.7); h.tint(oval(25, 47, 2.8), INK);
    h.put([-55, 71, -81, 68, 79, 78, 70, 82, 60, 79], YELLOW); h.line([68, 70, 65, 73, 63, 76], 1.4); h.line([69, 70, 71, 73, 73, 76], 1.4);
  },
  'vegetables': (h) => {
    h.wax([-29, 21, 27, 11, -34, 7, 36, 12, -39, 21], MOSS); h.wax(oval(34, 42, 29, 25), ORANGE); for (const r of [17, 6]) h.ring(oval(34, 42, r, 25), 1.8, RUST);
    for (const [x, y, a] of [[80, 43, 1.62], [66, 47, 1.95]]) {
      for (const d of [-0.5, 0.42, 0]) h.wax(leaf(x, y, a + 3.05 + d, 31, 9, 0.6), GREEN);
      h.wax(leaf(x, y - 4, a, 52, 17, 0.14), '#e88442'); for (const u of [15, 26]) { const p = x + Math.cos(a) * u, q = y + Math.sin(a) * u; h.line([p - 6, q - 3, p - 3, q - 1.5, p, q - 1], 1.6, RUST); }
    }
    for (const [x, y] of [[17, 80], [42, 82]]) { h.wax(leaf(x, y - 9, -0.5, 14, 7), GREEN); h.wax(oval(x, y, 12, 11.5), '#f5b765'); h.line([x + 1, y - 11, x - 5, y - 4, x - 3, y + 5], 1.8, RUST); }
  },
  'drop': (h) => { h.put([-50, 5, 41, 24, 25, 48, 20, 68, 30, 87, 50, 95, 70, 87, 80, 68, 75, 48, 59, 24], BLUE, DEEP, 8); h.line([31, 60, 31, 70, 35, 79, 42, 85], 5, WHITE); },
  'tap': (h) => {
    h.put(box(40, 24, 10, 20), STEEL); h.put(pad(22, 11, 46, 12, 5), RED, BRICK, 2);
    h.put([-11, 42, 34, 42, 39, 37, 52, 37, 57, 42, 75, 43, 88, 54, -90, 72, -74, 72, 72, 62, 58, 59, 52, 63, 39, 63, 34, 59, -11, 59], STEEL, SLATE); h.put(pad(6, 33, 8, 35, 3), STEEL, SLATE, 2);
    h.put([-82, 77, 75, 88, 82, 95, 89, 88], BLUE, DEEP, 3);
  },
  'flame': (h) => {
    h.put(FLAME, BLUE, DEEP, 6); h.put([50, 78, 38, 70, 40, 55, -51, 38, 61, 55, 62, 70], SKY);
    h.put([-36, 84, -64, 84, -59, 95, -41, 95], SLATE); h.put(pad(26, 77, 48, 8, 3), STEEL, SLATE, 2);
  },
  'boiler': (h) => {
    for (const [x, color] of [[30, ORANGE], [46, BLUE], [62, ORANGE]] as const) { h.put(box(x - 3, 70, 6, 25), color); h.put(box(x - 5, 79, 10, 6), STEEL); }
    h.put([-18, 13, -28, 6, -84, 6, -74, 13], WHITE); h.put([-74, 13, -84, 6, -84, 65, -74, 73], SHADE); h.put(box(18, 13, 56, 60), WHITE);
    h.line([18, 54, 46, 54, 74, 54]); h.put(oval(32, 64, 5.5), SKY); h.line([32, 64, 34, 62, 35, 61], 1.4); for (const x of [49, 61]) h.put(oval(x, 64, 3.5), RED);
    h.put(moved(FLAME, 46, 36, 0.4), ORANGE);
  },
  'pump': (h) => {
    h.put(box(5, 45, 90, 17), STEEL, SLATE); for (const x of [15, 77]) h.put(pad(x, 34, 8, 39, 2), STEEL, SLATE, 2);
    h.put(pad(36, 9, 28, 22, 3), DARK); h.tint(oval(50, 17, 3), GREEN); h.put(oval(50, 53, 30), RED, BRICK, 6); h.put(oval(50, 53, 19), STEEL, SLATE, 3);
    for (let i = 0; i < 6; i++) { const at = (r: number, a: number): Point => [50 + Math.cos(i * 1.047 + a) * r, 53 + Math.sin(i * 1.047 + a) * r]; h.line([...at(5, 0), ...at(11, 0.2), ...at(16, 0.75)], 2.2); }
    h.put(oval(50, 53, 5), DARK);
  },
  'router': (h) => {
    h.pair([-24, 50, -18, 12, 21, 9, -24, 12, -31, 50], DARK);
    h.put([-6, 66, -19, 48, -81, 48, -94, 66], WHITE); h.put([-6, 66, -94, 66, -93, 82, -7, 82], SHADE, GRAY);
    for (const x of [20, 31, 42, 53]) h.tint(oval(x, 74, 2.8), x < 50 ? DEEP : MOSS);
  },
  'wifi': (h) => {
    for (const r of [22, 40, 58]) h.tube(Array.from({ length: 14 }, (_, i) => { const a = -2.36 + (i >> 1) * 0.262; return i % 2 ? 82 + Math.sin(a) * r : 50 + Math.cos(a) * r; }), 7.5, BLUE);
    h.put(oval(50, 82, 7), BLUE);
  },
  'guitar': (h) => { h.turn(0.72, (g) => {
    g.put([50, 44, 60, 46, 65, 54, 62, 64, 68, 73, 71, 84, 63, 95, 50, 98, 37, 95, 29, 84, 32, 73, 38, 64, 35, 54, 40, 46], GOLD, CRUST);
    g.put(oval(50, 65, 6.5), DARK); g.put(box(46.5, 2, 7, 57), BARK); g.put(box(41, 82, 18, 5), BARK); g.line([48.5, 58, 48.5, 70, 48.5, 82], 1.3); g.line([51.5, 58, 51.5, 70, 51.5, 82], 1.3);
    for (const y of [-7, 0]) g.line([41, y, 50, y, 59, y], 3); g.put([-44, -12, -56, -12, -54, 4, -46, 4], WOOD);
  }, 0.92, 47, 53); },
  'piano': piano,
  'recorder': (h) => { h.turn(0.785, (g) => {
    g.put([-46, -9, -51, -9, 56, 4, -56, 22, -44, 22], WOOD, BARK, 2); g.put(box(44, 22, 12, 68), GOLD, CRUST, 2.5); g.put([-44, 90, -56, 90, 55, 99, -59, 109, -41, 109, 45, 99], WOOD, BARK, 2);
    g.put(box(42.5, 19, 15, 6), CREAM); g.put(box(42.5, 87, 15, 6), CREAM); g.tint(box(47, 6, 6, 6), INK); for (let i = 0; i < 7; i++) g.tint(oval(50, 33 + i * 8, 2.3), INK);
  }, 0.95, 51, 49); },
  'stage': (h) => {
    h.put(box(10, 14, 80, 62), CREAM); h.put([-10, 70, -90, 70, -96, 80, -4, 80], WOOD); h.put(box(4, 80, 92, 13), BARK); h.turn(0, piano, 0.42, 50, 57);
    h.pair([-8, 14, -34, 14, 28, 36, 18, 50, 23, 64, -25, 77, -8, 77], RED, BRICK); for (const m of [[17, 24, 18, 36, 12, 47], [15, 56, 17, 66, 16, 75]]) { h.line(m, 1.6); h.line(flip(m), 1.6); }
    h.put([-5, 7, -95, 7, -95, 20, 84, 26, -73, 20, 61, 26, -50, 20, 39, 26, -27, 20, 16, 26, -5, 20], RED);
  },
  'headphones': (h) => {
    h.tube([15, 62, 16, 38, 30, 17, 50, 10, 70, 17, 84, 38, 85, 62], 6, SLATE);
    h.pair(pad(21, 46, 13, 44, 6), PINK); h.pair(pad(6, 49, 18, 38, 7), SLATE, DARK, 3);
  },
  'pencil': (h) => {
    h.put([-5, 28, 28, 24, -50, 31, 72, 24, -95, 28, -95, 88, 72, 84, -50, 92, 28, 84, -5, 88], DEEP); h.pair([-8, 25, 30, 20, -50, 28, -50, 88, 30, 80, -8, 85], WHITE);
    for (const y of [38, 49, 60, 71]) { const m = [14, y, 30, y - 3, 44, y + 2]; h.line(m, 1.4, SLATE); h.line(flip(m), 1.4, SLATE); }
    h.turn(0.85, (g) => { g.put([-45, 74, -50, 93, -55, 74], CREAM); g.tint([-48, 86, -50, 93, -52, 86], INK); g.put(box(45, 12, 10, 63), YELLOW, AMBER, 3.5); g.put(box(45, 12, 10, 6), STEEL); g.put([-45, 12, 45, 5, 50, 3, 55, 5, -55, 12], PINK); });
  },
  'ink-dots': (h) => { const { c } = h.s; c.save(); c.globalCompositeOperation = 'multiply'; for (const [x, y, color] of [[33, 33, '#5cbada'], [67, 33, '#dc6ba3'], [33, 67, '#f6d654'], [67, 67, '#5a524c']] as const) h.tint(oval(x, y, 27), color); c.restore(); },
  'magnifier': (h) => {
    h.tube([54, 25, 59, 30, 64, 34], 4, WOOD); h.put(oval(46, 18, 13.5), SKY);
    h.put([31, 41, 69, 41, 74, 45, 74, 55, 69, 59, -52, 59, -44, 66, -43, 59, 31, 59, 26, 55, 26, 45], YELLOW); for (const x of [39, 50, 61]) h.tint(oval(x, 50, 2), INK);
    h.put(Array.from({ length: 64 }, (_, i) => { const a = ((i >> 1) + 0.5) * 0.19635, r = i % 8 < 4 ? 13.5 : 10; return i % 2 ? 82.5 + Math.sin(a) * r : -50 - Math.cos(a) * r; }), STEEL); h.put(oval(50, 82.5, 4), WHITE);
  },
  'month': (h) => {
    for (let i = 2; i < 33; i++) h.tint(box(6.5 + i % 7 * 13, 20 + Math.floor(i / 7) * 13, 9, 9), i % 7 > 4 ? ASH : GRAY);
    h.line([58, 43, 54, 51, 60, 59, 69, 58, 73, 50, 67, 42, 57, 44], 2.6, RED);
  },
  'bars': (h) => { [30, 46, 38, 62, 52, 80, 70].forEach((tall, i) => { h.put(box(7.5 + i * 12.6, 89 - tall, 9, tall), BLUE, DEEP, 2.5); }); h.line([4, 89, 50, 89, 96, 89], 2.4); },
  'branches': (h) => {
    const m = [25, 50, 30, 32, 38, 23, 54, 23, 61, 32, 66, 50]; h.line([10, 50, 18, 50, 25, 50], 3); h.line([66, 50, 75, 50, 85, 50], 3); h.line(m, 3); h.line(m.map((v, i) => (i % 2 ? 100 - v : v)), 3);
    for (const [x, y] of [[11, 50], [27, 50], [37, 23], [55, 23], [46, 77], [65, 50], [85, 50]]) h.put(oval(x, y, 6), ORANGE);
    h.ring(oval(85, 50, 10.5), 2.6, MOSS);
  },
  'web-page': (h) => {
    h.put(pad(6, 10, 88, 80, 4), WHITE); h.line([6, 22, 50, 22, 94, 22]); for (const x of [13, 19, 25]) h.tint(oval(x, 16, 2), ORANGE);
    h.put(box(14, 29, 72, 19), SKY); [72, 66, 40].forEach((w, i) => { h.line([14, 55 + i * 6, 30, 55 + i * 6, 14 + w, 55 + i * 6], 2.2, SLATE); }); h.put(box(14, 73, 33, 11), YELLOW); h.put(box(53, 73, 33, 11), YELLOW);
  },
  'buttons': (h) => {
    for (const [y, w, tall, r] of [[14, 40, 17, 7], [43, 88, 38, 15]]) {
      h.put(pad(6, y + r * 0.35, w, tall, r), AMBER); h.put(pad(6, y, w, tall, r), YELLOW);
      // Dashes stand for the words on it, as in a letter; two alone would look like eyes.
      for (const [from, to] of [[0.14, 0.42], [0.51, 0.58], [0.67, 0.86]]) h.line([6 + w * from, y + tall / 2, 6 + w * (from + to) / 2, y + tall / 2, 6 + w * to, y + tall / 2], 1.3 + tall * 0.05);
    }
  },
  'phone': (h) => {
    h.put(pad(26, 5, 48, 90, 7), WHITE); h.line([45, 11, 50, 11, 55, 11], 2); h.put(box(33, 19, 14, 13), SKY); h.put(box(53, 19, 14, 13), SKY); h.put(box(33, 38, 34, 9), CREAM);
    h.line([-33, 54, -33, 84, 67, 84]); h.line([-36, 79, -44, 71, -51, 74, -66, 56], 3, MOSS);
  },
  'three-circles': (h) => { for (const x of [19, 50]) h.put(oval(x, 50, 14), ORANGE); h.tint([-81, 36, 71, 40, 67, 50, 71, 60, -81, 64], ORANGE); h.ring(oval(81, 50, 14)); },
  'bus': (h) => {
    h.put([-4, 79, 5, 52, 13, 30, 25, 21, 37, 29, 48, 48, -60, 79], GREEN); h.put([-42, 79, 53, 52, 64, 35, 77, 27, 88, 36, 95, 56, -96, 79], MOSS); h.tint(box(4, 78, 92, 15), GRAY); h.line([4, 78, 50, 78, 96, 78]); h.line([4, 93, 50, 93, 96, 93]); for (const x of [8, 42, 82]) h.line([x, 88, x + 5, 88, x + 10, 88], 2, WHITE);
    h.put([-15, 46, 74, 46, 82, 50, 86, 65, -86, 79, -15, 79], RED, BRICK); h.put(box(20, 51, 46, 11), SKY); h.put([-71, 51, 78, 52, -82, 66, -71, 66], SKY); for (const x of [31, 43, 55]) h.line([x, 51, x, 56, x, 62]);
    wheel(h, 30, 79, 8); wheel(h, 70, 79, 8);
  },
  'car': (h) => {
    h.put([5, 66, 5, 54, 11, 47, 21, 31, 32, 26, 54, 26, 64, 31, 74, 46, 89, 50, 95, 58, -95, 70, -6, 70], RED, BRICK); h.put([-18, 47, 26, 34, 34, 31, -45, 31, -45, 47], SKY); h.put([-49, 31, 55, 31, 61, 35, -69, 47, -49, 47], SKY);
    h.line([47, 47, 47, 58, 47, 69]); h.line([51, 53, 55, 53, 58, 53], 2.2); h.tint(oval(91, 56, 3), YELLOW); wheel(h, 25, 70, 10); wheel(h, 76, 70, 10);
  },
  'van': (h) => {
    h.put([-5, 26, -62, 24, 72, 28, 82, 47, 92, 52, 95, 60, -95, 74, -5, 74], CREAM, GOLD); h.put([-65, 31, 70, 32, -78, 47, -65, 47], SKY); h.tint(box(6, 55, 54, 6), ORANGE); h.line([60, 25, 60, 50, 60, 74]);
    h.line([65, 54, 68, 54, 71, 54], 2.2); h.tint(oval(91, 58, 3), YELLOW); wheel(h, 24, 74, 10); wheel(h, 77, 74, 10);
  },
};

export const DRAWN: Partial<Record<DrawingName, Drawing>> = Object.fromEntries(Object.entries(ART).map(([name, draw]) => [name, (s: Sheet) => { s.c.save(); s.c.translate((s.w - 1) / 2, (s.h - 1) / 2); draw(new Hand(s)); s.c.restore(); }]));
