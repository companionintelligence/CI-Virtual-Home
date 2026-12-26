import { DRAWN } from '../drawings';
import type { Layout } from '../layouts';
import type { DrawingName } from '../names';
import type { Point, Sheet } from '../sheet';

const GRAY = '#83898f', DARK = '#54595f', FAINT = '#afb5ba', LEAD = '#5a5e63', RED = '#c02c20', BLUE = '#24479c', GREEN = '#2a8040', ORANGE = '#e27c18', NAVY = '#33405e', PURPLE = '#6b4a8e';

const rect = (x: number, y: number, w: number, h = w): Point[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const patch = (s: Sheet, area: readonly Point[], color: string): void => { s.shape(area, color, 1, true); };
const frame = (s: Sheet, area: readonly Point[], width = 0.006, color = DARK): void => { s.line(area, width, color, 1, { closed: true, sharp: true }); };
const rule = (s: Sheet, y: number, x = 0.08, to = 0.92, color = FAINT, width = 0.005): void => { s.line([[x, y], [to, y]], width, color); };
const rules = (s: Sheet, from: number, step: number): void => { for (let y = from; y < s.h; y += step) rule(s, y, 0, 1, '#bccdd8'); };
/** A line of print from `x` to `to`: words of thin gray. */
function words(s: Sheet, x: number, y: number, to: number, size = 0.009, color = GRAY): void {
  for (let a = x; a < to - size * 2;) { const e = a + size * s.between(2.5, 8.5), b = to - e < size * 4.5 ? to : e; s.line([[a, y], [b, y]], size, color); a = b + size * 2; }
}
/** Lines of print below each other, the last one short. Returns where the next would be. */
function block(s: Sheet, y: number, n: number, { x = 0.12, to = 0.88, step = 0.046, last = 0.55 } = {}): number {
  for (let i = 0; i < n; i++) words(s, x, y + i * step, i === n - 1 ? x + (to - x) * last : to);
  return y + n * step;
}
/** Blocks of print with a gap between them. */
const blocks = (s: Sheet, y: number, ...counts: readonly number[]): number => counts.reduce((at, n) => block(s, at, n) + 0.05, y);
const title = (s: Sheet, y: number, to = 0.5, x = 0.12): void => { words(s, x, y, to, 0.018, DARK); };
/** Quick handwriting from `x` to `to`, `size` high. */
function hand(s: Sheet, x: number, y: number, to: number, size: number, color: string): void {
  for (let a = x; a < to - size; a += size * 0.55) {
    const end = Math.min(to, a + size * s.between(2, 5)), p: Point[] = [];
    for (let i = 0; a < end; i++, a += size * s.between(0.2, 0.36)) p.push([a + (i % 2) * size * 0.14, y - size * (i % 2 ? s.between(0.4, s.random() < 0.28 ? 1.1 : 0.6) : s.random() < 0.12 ? -0.4 : s.about(0.08))]);
    s.pen(p, size * 0.2, color, { taper: 0.25, uneven: 0.5 });
  }
}
const strike = (s: Sheet, x: number, y: number, to: number, color: string, width = 0.01): void => { s.pen([x, (x + to) / 2, to].map((a): Point => [a, y + s.about(width)]), width, color, { taper: 0.3 }); };
const tick = (s: Sheet, x: number, y: number, k: number, color = GREEN, width = k * 0.2): void => { s.pen([[x, y], [x + k * 0.34, y + k * 0.36], [x + k, y - k * 0.7]], width, color, { taper: 0.35 }); };
/** A ring drawn by hand, a little past its start. */
const ring = (s: Sheet, x: number, y: number, rx: number, ry: number, color = RED, width = 0.012): void => { s.pen(s.times(15, (i): Point => { const a = i * 0.47 - 2, k = 1 + i * 0.006 + s.about(0.04); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }), width, color, { taper: 0.3, uneven: 0.6 }); };
/** A stroke of a yellow marker over a line of print, laid before it. */
const mark = (s: Sheet, x: number, y: number, to: number): void => { const lean = 0.008, h = 0.024; patch(s, [[x + lean, y - h + s.about(0.004)], [to + lean, y - h + s.about(0.004)], [to - lean, y + h], [x - lean, y + h]], '#f4da08'); };
/** An arrow along a path, its point at the end. */
function arrow(s: Sheet, path: readonly Point[], color: string, width: number, head: number): void {
  const [x, y] = path.at(-1)!, [px, py] = path.at(-2)!, a = Math.atan2(y - py, x - px);
  s.pen(path, width, color, { taper: 0 }); s.line([-2.55, 0, 2.55].map((t): Point => (t ? [x + Math.cos(a + t) * head, y + Math.sin(a + t) * head] : [x, y])), width, color, 1, { sharp: true });
}
const SCRAWL: readonly Point[] = [[0, 0], [0.13, -0.5], [0.2, -0.6], [0.15, 0.05], [0.08, 0.28], [0.27, -0.14], [0.35, 0.03], [0.42, -0.2], [0.49, 0.03], [0.57, -0.16], [0.65, 0.02], [0.82, -0.08], [1, -0.2]];
/** A signature, in another hand every time. */
const sign = (s: Sheet, x: number, y: number, k: number): void => { const bend = s.between(0.65, 1.5), tall = s.between(0.4, 1); s.pen(SCRAWL.map(([u, v], i): Point => [x + (u ** bend + s.about(0.06)) * k, y + (v * (i < 5 ? tall : 1.55 - tall / 2) + s.about(0.08)) * k]), 0.009, BLUE, { taper: 0.4, uneven: 0.5 }); };
/** Shade that runs out from a sharp fold at `y` down to `to`. */
const shade = (s: Sheet, y: number, to: number, dark: number): void => { s.shape(rect(0, y, s.w, to - y), s.fade([0, y], [0, to], `rgba(84,76,62,${dark})`, 'rgba(84,76,62,0)'), 1, true); };
/** A ruled table with a short stroke in every cell. `edges`: the places of its upright lines. */
function table(s: Sheet, y: number, rows: number, step: number, edges: readonly number[]): void {
  const x = edges[0]!, to = edges.at(-1)!;
  patch(s, rect(x, y, to - x, step), '#e2e4e4');
  for (let i = 0; i <= rows; i++) rule(s, y + i * step, x, to);
  edges.forEach((e, j) => {
    s.line([[e, y], [e, y + rows * step]], 0.005, FAINT);
    if (j > 0) for (let i = 0; i < rows; i++) { const a = edges[j - 1]! + 0.02; words(s, a, y + (i + 0.5) * step, a + (e - a - 0.02) * s.between(0.4, 0.95), 0.01, i ? GRAY : DARK); }
  });
}
/** Program code: a short line for each digit, which tells its indent. */
const code = (s: Sheet, y: number, indents: string): void => { [...indents].forEach((d, i) => { const x = 0.12 + Number(d) * 0.065; if (d !== ' ') words(s, x, y + i * 0.054, x + 0.14 + i * 37 % 11 * 0.026, 0.01, i % 5 ? GRAY : DARK); }); };
/** A small beetle seen from above, its head to the right. */
function beetle(s: Sheet, x: number, y: number, k: number): void {
  const at = (u: number, v: number): Point => [x + u * k, y + v * k];
  s.line(s.round(x, y, k, { ry: k * 0.68 }), 0.009, RED, 1, { closed: true }); s.line([at(-1, 0), at(1, 0)], 0.007, RED); s.shape(s.round(x + k * 1.22, y, k * 0.34), RED);
  for (const e of [-1, 1]) {
    for (const u of [-0.55, 0.05, 0.6]) s.line([at(u, e * 0.6), at(u * 1.25, e), at(u * 1.6 - 0.05, e * 1.3)], 0.008, RED);
    s.line([at(1.45, e * 0.15), at(1.95, e * 0.5)], 0.006, RED); for (const u of [-0.35, 0.4]) s.dot(...at(u, e * 0.32), k * 0.12, RED);
  }
}

/** Folded in a zigzag: a valley, which keeps the light out, and below it a worn ridge. */
const letter: Layout = (s, drawing) => {
  const y = drawing ? 0.57 : 0.51, wide = { x: 0.13, to: 0.87, step: 0.058 }, [valley, ridge] = [s.h / 3, s.h * 2 / 3];
  shade(s, valley, valley - 0.13, 0.17); shade(s, valley, valley + 0.2, 0.24); shade(s, ridge, ridge + 0.3, 0.13); rule(s, valley, 0, s.w, '#b9b3a6', 0.006); rule(s, ridge, 0, s.w, '#fffdf7', 0.006);
  if (drawing) s.within({ x: 0.27, y: 0.03, w: 0.46, h: 0.46 }, drawing); else { title(s, 0.13, 0.44, 0.13); block(s, 0.24, 3, { x: 0.13, to: 0.4, step: 0.04 }); }
  block(s, y, 4, wide); block(s, y + 0.286, 3, wide); sign(s, 0.15, y + 0.66, 0.32);
};
/** Six ruled rows with their sums, and the boxed total that somebody ringed. */
const bill: Layout = (s, drawing) => {
  if (drawing) s.within({ x: 0.07, y: 0.04, w: 0.34, h: 0.34 }, drawing); else { title(s, 0.13, 0.42, 0.1); block(s, 0.22, 3, { x: 0.1, to: 0.36, step: 0.042 }); }
  block(s, 0.12, 3, { x: 0.62, to: 0.92, last: 0.7 }); rule(s, 0.45, 0.08, 0.92, DARK, 0.009);
  for (let i = 0; i < 6; i++) { const y = 0.505 + i * 0.086; words(s, 0.1, y, s.between(0.34, 0.6)); words(s, 0.82, y, 0.9, 0.013, DARK); rule(s, y + 0.043); }
  const total = rect(0.6, 1.07, 0.32, 0.09); patch(s, total, '#e9eaea'); frame(s, total, 0.008); words(s, 0.63, 1.115, 0.71); words(s, 0.76, 1.115, 0.89, 0.02, '#3f4348'); ring(s, 0.755, 1.115, 0.2, 0.092);
};

/** The pages of `typed-page`, by number. */
const TYPED: readonly Layout[] = [
  (s) => { title(s, 0.27); const y = blocks(s, 0.37, 7) - 0.02; table(s, y, 5, 0.062, [0.12, 0.44, 0.6, 0.74, 0.88]); block(s, y + 0.38, 6); },
  (s) => { code(s, 0.16, '01122321 011223332 1100'); ring(s, 0.28, 0.754, 0.13, 0.043, RED, 0.011); beetle(s, 0.69, 0.77, 0.066); },
  (s) => { title(s, 0.14, 0.42); const y = block(s, 0.24, 5) + 0.075; words(s, 0.12, y, 0.88, 0.017); strike(s, 0.1, y, 0.9, BLUE); hand(s, 0.13, y - 0.032, 0.87, 0.044, BLUE); blocks(s, y + 0.07, 6, 5); },
  (s) => {
    title(s, 0.2); const y = block(s, 0.3, 5) + 0.3;
    for (const [i, h] of [0.07, 0.055, 0.075, 0.06, 0.28, 0.07, 0.06].entries()) patch(s, s.cut(0.17 + i * 0.097, y - h, 0.066, h, 0.001), h > 0.1 ? ORANGE : '#a9adb1');
    rule(s, y, 0.13, 0.87, DARK, 0.007); blocks(s, y + 0.08, 5, 4);
  },
  (s) => { for (let i = 0; i < 16; i++) { const y = 0.16 + i * 0.072; words(s, 0.1, y, i % 6 === 5 ? 0.5 : 0.82); if (i < 6) tick(s, 0.875, y - 0.004, 0.06, LEAD); } },
  (s) => { words(s, 0.4, 0.16, 0.62, 0.024, DARK); strike(s, 0.37, 0.163, 0.65, RED); hand(s, 0.68, 0.182, 0.95, 0.07, RED); block(s, 0.3, 3, { to: 0.42 }); blocks(s, 0.5, 6, 5, 4); },
  (s) => { title(s, 0.15); blocks(s, 0.25, 7, 6); words(s, 0.12, 0.98, 0.4, 0.011, DARK); ring(s, 0.26, 0.98, 0.21, 0.055); for (const x of [0.12, 0.55]) { rule(s, 1.27, x, x + 0.34); sign(s, x + 0.02, 1.235, 0.3); } },
  (s) => { for (const y of [0.296, 0.694, 0.752]) mark(s, 0.105, y, 0.895); for (let i = 0; i < 18; i++) words(s, 0.12, 0.18 + i * 0.058 + Math.floor(i / 6) * 0.05, i % 6 === 5 ? 0.52 : 0.88); },
  (s) => { for (let i = 0; i < 8; i++) { const y = 0.2 + i * 0.13; frame(s, rect(0.12, y - 0.028, 0.056), 0.007); words(s, 0.24, y, 0.44 + i * 5 % 7 * 0.06, 0.011); if (i === 3 || i === 6) s.dot(0.148, y, 0.021, RED); else if (i < 6) tick(s, 0.122, y - 0.006, 0.075); } },
  (s) => { code(s, 0.2, '0112233 0122321 01110'); tick(s, 0.5, 1.24, 0.17, GREEN, 0.024); s.dot(0.919, 0.079, 0.019, '#5a4632'); },
  (s) => {
    rules(s, 0.15, 0.0445); s.line([[0.13, 0], [0.13, s.h]], 0.005, '#dfaaa4');
    for (let i = 0; i < 12; i++) { const y = 0.19 + i * 0.089 + Math.floor(i / 4) * 0.044, to = 0.52 + i * 5 % 7 * 0.045; hand(s, 0.18, y, to, 0.046, PURPLE); if (i === 3 || i === 11) strike(s, 0.16, y - 0.012, to + 0.02, PURPLE); }
  },
  (s) => { title(s, 0.14, 0.46); for (let y = 0.26; y < 1.1; y += 0.27) for (const x of [0.08, 0.57]) { const near = x < 0.5 ? 0.437 : 0.56; block(s, y, 5, { x, to: x + 0.35, step: 0.042, last: 0.6 }); s.pen([[near, y - 0.014], [near + s.about(0.006), y + 0.08], [near, y + 0.175]], 0.008, LEAD); if (near > 0.5) s.pen([[0.44, y + 0.075], [0.5, y + 0.066 + s.about(0.02)], [near, y + 0.075]], 0.011, LEAD, { taper: 0 }); } },
  (s) => {
    const road: Point[] = [[0.06, 0.98], [0.22, 0.95], [0.3, 0.84], [0.19, 0.74], [0.3, 0.64], [0.44, 0.72], [0.55, 0.68], [0.54, 0.57], [0.68, 0.51], [0.95, 0.43]], map = rect(0.1, 0.29, 0.8, 0.76), shore = road.map(([x, y], i): Point => [x + 0.075, y + 0.085 + i % 2 * 0.03]);
    title(s, 0.14); block(s, 0.21, 2);
    s.inside(map, () => { s.fill('#e9e6da'); s.shape([[0, 1.3], ...shore, [1.2, 0.5], [1.2, 1.3]], '#c5d6e0'); s.line(shore, 0.007, '#93abba'); s.line(road, 0.044, '#6b7177'); s.line(road, 0.026, '#c3c7ca'); }, true);
    frame(s, map, 0.006, GRAY); for (const x of [0.62, 0.73, 0.84]) arrow(s, [[x + 0.05, 0.665 - x * 0.4], [x - 0.02, 0.76 - x * 0.41]], BLUE, 0.015, 0.046);
    block(s, 1.12, 5);
  },
  (s) => { for (const [i, to] of [0.42, 0.88, 0.84, 0.88, 0.6].entries()) hand(s, 0.13, 0.2 + i * 0.1, to, 0.052, '#2b3350'); },
  (s) => {
    // The room with its stage and door, and ten tables with their chairs.
    for (const o of [0, 0.022]) frame(s, rect(0.1 + o, 0.26 + o, 0.8 - 2 * o, 0.98 - 2 * o)); frame(s, rect(0.3, 0.3, 0.4, 0.07));
    patch(s, rect(0.45, 1.2, 0.12, 0.06), s.ink(0, '#fff')); s.line([[0.57, 1.23], [0.57, 1.11]], 0.006, GRAY); s.line(s.times(8, (_, t): Point => [0.57 - Math.sin(t * Math.PI / 2) * 0.12, 1.23 - Math.cos(t * Math.PI / 2) * 0.12]), 0.006, FAINT);
    for (let i = 0; i < 10; i++) { const k = i % 5, two = k > 2, x = two ? k * 0.28 - 0.48 : 0.24 + k * 0.26, y = 0.48 + Math.floor(i / 5) * 0.37 + (two ? 0.185 : 0); for (let c = -1; c < 6; c++) s.line(c < 0 ? s.round(x, y, 0.052, { wobble: 0 }) : s.round(x + Math.cos(c * 1.047 + i) * 0.075, y + Math.sin(c * 1.047 + i) * 0.075, 0.013, { points: 8 }), 0.006, c < 0 ? DARK : GRAY, 1, { closed: true }); }
  },
];

/** A till's narrow strip: `rows` of goods with their prices, the sum and a bar code. The width is 1. */
function strip(s: Sheet, rows: number): (row: number) => number {
  const y = (i: number): number => 0.62 + i * 0.135;
  words(s, 0.24, 0.2, 0.76, 0.055, DARK); for (const [i, to] of [0.7, 0.64].entries()) words(s, 1 - to, 0.33 + i * 0.09, to, 0.026);
  for (let i = 0; i < rows; i++) { words(s, 0.17, y(i), s.between(0.42, 0.66), 0.028); words(s, 0.77, y(i), 0.92, 0.03, DARK); }
  for (const v of [y(0) - 0.09, y(rows) - 0.05]) for (let x = 0.08; x < 0.92; x += 0.05) rule(s, v, x, x + 0.022, GRAY, 0.012);
  words(s, 0.17, y(rows + 0.4), 0.4, 0.045, DARK); words(s, 0.68, y(rows + 0.4), 0.92, 0.05, '#44484d');
  for (let x = 0.22; x < 0.78; x += s.between(0.022, 0.05)) s.line([[x, y(rows + 1.6)], [x, y(rows + 2.8)]], s.between(0.008, 0.024), DARK);
  return y;
}

const ROWS: readonly DrawingName[] = ['pot', 'lantern', 'fish', 'guitar', 'tulip', 'van', 'cat', 'sailboat', 'compass', 'bicycle'];
export const LAYOUTS: Record<string, Layout> = {
  letter, bill, ...Object.fromEntries(TYPED.map((paint, i) => [`typed-${i + 1}`, paint])),
  receipt: (s) => { strip(s, 7); }, 'receipt-long': (s) => { const y = strip(s, 13); for (const i of [1, 2, 4, 7, 8, 11]) tick(s, 0.03, y(i), 0.1, BLUE, 0.024); ring(s, 0.54, y(5), 0.44, 0.085, BLUE, 0.022); },
  // The pages of `notepad`.
  list: (s) => { rules(s, 0.31, 0.079); for (const [i, l] of [0.44, 0.6, 0.38, 0.66, 0.34, 0.5].entries()) { const y = 0.46 + i * 0.158; hand(s, 0.13, y, 0.13 + l, 0.085, LEAD); if (i === 3) strike(s, 0.09, y - 0.03, 0.18 + l, LEAD, 0.018); } },
  tasks: (s) => { rules(s, 0.29, 0.0745); for (let i = 0; i < 7; i++) { const y = 0.36 + i * 0.149; frame(s, rect(0.1, y - 0.075, 0.08), 0.01); hand(s, 0.25, y, 0.5 + i * 3 % 5 * 0.08, 0.07, LEAD); if (i !== 3 && i < 6) tick(s, 0.105, y - 0.045, 0.115); } },
  quick: (s) => {
    for (let i = 0; i < 13; i++) s.dot(0.096 + i * 0.0723, 0.066, 0.016, '#4b4540');
    for (let i = 0; i < 12; i++) {
      const y = 0.26 + i * 0.138; hand(s, i === 7 || i === 8 ? 0.34 : 0.2, y, 0.62 + i * 5 % 7 * 0.05, 0.09, NAVY);
      if (i === 1 || i === 5 || i === 10) { s.pen([[0.055, y - 0.09], [0.09, y - 0.135], [0.145, y - 0.1], [0.122, y - 0.045], [0.1, y - 0.02], [0.1, y + 0.005]], 0.026, ORANGE, { taper: 0.1 }); s.dot(0.1, y + 0.052, 0.017, ORANGE); }
    }
    arrow(s, [[0.9, 0.44], [0.955, 0.62], [0.95, 0.82], [0.87, 0.98]], NAVY, 0.017, 0.075); arrow(s, [[0.1, 1.17], [0.2, 1.22], [0.31, 1.31]], NAVY, 0.017, 0.07);
  },
  struck: (s) => { for (let i = 0; i < 10; i++) { const y = 0.16 + i * 0.081, to = 0.48 + i * 5 % 7 * 0.055; hand(s, 0.12, y, to, 0.05, '#55524a'); strike(s, 0.09, y - 0.018, to + 0.04, '#3763b0', 0.014); } },
  novel: (s) => { const y = (i: number): number => 0.15 + i * 0.062; for (const [i, x, to] of [[4, 0.4, 0.915], [5, 0.145, 0.915], [6, 0.145, 0.6], [14, 0.145, 0.915], [15, 0.145, 0.615]] as const) mark(s, x, y(i), to); for (let i = 0; i < 23; i++) words(s, i % 8 ? 0.16 : 0.21, y(i), i % 8 === 7 ? 0.6 : 0.9, 0.011); },
  // The sheets under the clip of `clipboard`.
  checks: (s) => {
    for (const [i, name] of ROWS.entries()) {
      const y = 0.2 + i * 0.116, draw = DRAWN[name]; frame(s, rect(0.09, y - 0.028, 0.056), 0.007); if (draw) s.within({ x: 0.19, y: y - 0.052, w: 0.104, h: 0.104 }, draw); words(s, 0.35, y, 0.6 + i * 5 % 7 * 0.045, 0.011);
      if (i === 6) for (const e of [-1, 1]) s.line([[0.085, y - 0.035 * e], [0.155, y + 0.035 * e]], 0.014, RED); else if (i < 8) tick(s, 0.092, y - 0.006, 0.08);
    }
  },
  rows: (s) => {
    title(s, 0.12, 0.44); table(s, 0.19, 12, 0.067, [0.07, 0.38, 0.54, 0.69, 0.83]);
    for (const [x, y] of [[0.38, 0.4915], [0.54, 0.7595]] as const) { words(s, x + 0.02, y, x + 0.12, 0.018); strike(s, x + 0.005, y, x + 0.14, BLUE); hand(s, 0.85, y + 0.02, 0.98, 0.05, BLUE); }
    for (const [i, to] of [0.62, 0.72, 0.5].entries()) hand(s, 0.1, 1.1 + i * 0.09, to, 0.048, BLUE);
  },
};
