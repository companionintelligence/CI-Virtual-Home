import { lab, rgb, tone } from '../color';
import { DRAWN, type Drawing } from '../drawings';
import type { Layout } from '../layouts';
import type { DrawingName } from '../names';
import type { Point, Sheet } from '../sheet';
import { box, photo, PHOTOS, SHOTS, type Shot } from './books2';

const GRAY = '#8b9096', LEAD = '#74777b', DARK = '#4c4a47', WHITE = '#f5f2ea';
interface Area { x: number; y: number; w: number; h: number }

/** A line of print too small to read: words of thin gray. */
function typed(s: Sheet, x: number, y: number, to: number, size = 0.0075, color = GRAY): void {
  for (let at = x; at < to - size * 2;) { const l = Math.min(to - at, size * s.between(4, 11)); s.line([[at, y], [at + l, y]], size, color, 0.9); at += l + size * 2.4; }
}
/** Handwriting that nobody can read: loops and arches, some of them tall and some below the line. */
function written(s: Sheet, x: number, y: number, to: number, size = 0.022, color = LEAD, width = 0.0052): void {
  const step = size * 0.66;
  for (let at = x; at < to - size;) {
    const n = 2 + Math.floor(s.random() * 6), tall = s.times(n, () => { const q = s.random(); return q < 0.2 ? 1.5 : q < 0.28 ? -0.8 : s.between(0.55, 0.75); });
    s.line(s.times(n * 6 + 1, (i): Point => { const k = i / 6, a = k * Math.PI * 2, h = tall[Math.min(n - 1, Math.floor(k))]!, up = h * size * (1 - Math.cos(a)) / 2; return [at + k * step + Math.sin(a) * step * (h > 1 ? 0.42 : 0.2) + up * 0.28, y - up]; }), width, color, 0.9);
    at += n * step + size * 0.7;
  }
}
/** The cut edges of a book's leaves, on the lowest tenth of its picture. */
function edges(s: Sheet, leaf = '#e4dcc9', gap = '#a99d84', n = 9): void {
  const { w, h } = s; s.shape(box(-0.1, h * 0.9, w + 0.2, h * 0.2), leaf, 1, true);
  s.times(n, (i) => { const y = h * (0.907 + i * 0.0972 / n); s.line([[-0.1, y], [w + 0.1, y + s.about(0.002)]], 0.0042, gap, s.between(0.35, 0.85)); });
}
/** Sets a drawing into the page pixel by pixel: as soft pencil that the paper shines through, or its dark lines alone, in the color `foil`. Its area is moved to whole pixels, or its half covered rim would count as lines. */
function inset(s: Sheet, { x, y, w, h }: Area, drawing: Drawing, foil?: string): void {
  const { c } = s, m = c.getTransform(), at = [m.e + x * m.a, m.f + y * m.d, w * m.a, h * m.d].map(Math.round) as [number, number, number, number], under = c.getImageData(...at).data, ink = foil && rgb(lab(foil));
  const area: Area = { x: (at[0] - m.e) / m.a, y: (at[1] - m.f) / m.d, w: at[2] / m.a, h: at[3] / m.d };
  if (ink) s.shape(box(area.x, area.y, area.w, area.h), '#ffffff', 1, true);
  s.within(area, drawing);
  const made = c.getImageData(...at), { data } = made;
  for (let i = 0; i < data.length; i += 4) {
    const light = data[i]! * 0.3 + data[i + 1]! * 0.59 + data[i + 2]! * 0.11, k = ink ? Math.min(1, Math.max(0, (190 - light) / 80)) : 0.72 + 0.26 * s.random();
    for (let j = i; j < i + 3; j++) data[j] = under[j]! + ((ink ? ink[j - i]! : 58 + 0.77 * (data[j]! * 0.62 + light * 0.38)) - under[j]!) * k;
  }
  c.putImageData(made, at[0], at[1]);
}

const squared: Layout = (s, drawing) => {
  for (let i = 1; i < 54; i++) { const at = i * 0.025; s.line([[at, -0.1], [at, 1.1]], 0.0035, '#bccfd9', 0.7); if (at < 1) s.line([[-0.1, at], [s.w + 0.1, at]], 0.0035, '#bccfd9', 0.7); }
  if (drawing) inset(s, { x: s.w / 2 - 0.5, y: 0.01, w: 0.96, h: 0.96 }, drawing);
};
/** A spread of a notebook: a drawing or notes, and a list with two of its lines struck through. */
const notes: Layout = (s, drawing) => {
  const half = s.w / 2; edges(s);
  if (drawing) { inset(s, { x: 0.03, y: 0.06, w: 0.6, h: 0.6 }, drawing); written(s, 0.12, 0.77, 0.46); } else s.times(10, (i) => { written(s, 0.07, 0.12 + i * 0.075, i % 4 === 3 ? 0.32 : s.between(0.5, 0.6)); });
  s.times(9, (i) => { const y = 0.13 + i * 0.081, to = half + s.between(0.34, 0.58); written(s, half + 0.09, y, to); if (i === 2 || i === 5) s.pen([[half + 0.075, y - 0.004], [half + 0.3, y - 0.012], [to + 0.02, y - 0.006]], 0.0075, DARK, { taper: 0.3 }); });
};
/** A spread of a printed book. */
const text: Layout = (s, drawing) => {
  const half = s.w / 2, column = (x: number, marked: readonly number[]): void => s.times(18, (i) => { const y = 0.085 + i * 0.0435, ends = i % 6 === 5, from = i % 6 === 0 ? x + 0.03 : x, to = ends ? x + s.between(0.2, 0.4) : x + 0.55; if (marked.includes(i)) s.shape(s.cut(from - 0.012, y - 0.018, to - from + 0.024, 0.036, 0.004), '#f1da5c', 0.85); typed(s, from, y, to, 0.0085, '#7c8085'); }) as unknown as void;
  edges(s); if (drawing) s.within({ x: 0.03, y: 0.075, w: 0.65, h: 0.75 }, drawing); else column(0.075, [8, 9, 10]); column(half + 0.075, drawing ? [] : [2, 3]);
};
/** The front board of a book bound in the first color, stamped in the second. */
const cover: Layout = (s, drawing) => {
  const cream = s.ink(1, '#ebe2cb'), h = s.h * 0.9; edges(s);
  for (const [by, width] of [[0.085, 0.009], [0.108, 0.005]] as const) s.line(box(by, by, 1 - 2 * by, h - 2 * by), width, cream, 0.9, { closed: true, sharp: true });
  if (drawing) inset(s, { x: 0.15, y: h / 2 - 0.35, w: 0.7, h: 0.7 }, drawing, cream);
};
/** What stands in a wooden block: a drawing over two lines. */
const card: Layout = (s, drawing) => { const m = s.w / 2; if (drawing) s.within({ x: m - 0.36, y: 0.035, w: 0.72, h: 0.72 }, drawing); for (const [y, r] of [[0.785, 0.32], [0.85, 0.22]] as const) s.line([[m - r, y], [m + r, y]], 0.0085, GRAY, 0.9); };

const line = (s: Sheet, color: string, width: number, ...points: readonly Point[]): void => { s.line(points, width, color); };
/** Colored drawings on small cards, each in a square. */
const SIMPLE: readonly Shot[] = [
  (s) => { s.line(s.round(0.27, 0.5, 0.17), 0.085, '#c8952c', 1, { closed: true }); line(s, '#c8952c', 0.085, [0.44, 0.5], [0.92, 0.5]); for (const x of [0.76, 0.9]) line(s, '#c8952c', 0.08, [x, 0.5], [x, 0.66]); },
  (s) => { for (const x of [0.36, 0.5, 0.64]) line(s, '#a9afb3', 0.03, [x, 0.34], [x + 0.04, 0.26], [x - 0.03, 0.18], [x + 0.02, 0.08]); s.shape([[0.08, 0.46], [0.92, 0.46], [0.8, 0.76], [0.62, 0.88], [0.38, 0.88], [0.2, 0.76]], '#4f83a6'); s.shape(s.round(0.5, 0.47, 0.42, { ry: 0.085 }), '#dfe7ea'); s.shape(s.round(0.5, 0.475, 0.36, { ry: 0.06 }), '#d98236'); for (const x of [0.34, 0.52, 0.64]) s.dot(x, 0.475, 0.025, '#6f9a4a'); },
  (s) => { s.shape([[0.66, 0.5], [0.95, 0.27], [0.89, 0.5], [0.95, 0.73]], '#d0702c'); s.shape([[0.05, 0.52], [0.25, 0.32], [0.52, 0.3], [0.75, 0.5], [0.52, 0.7], [0.25, 0.71]], '#e58f3e'); s.shape([[0.38, 0.32], [0.5, 0.15], [0.6, 0.34]], '#d0702c'); line(s, '#a9531d', 0.022, [0.3, 0.37], [0.35, 0.5], [0.3, 0.66]); s.dot(0.18, 0.47, 0.034, '#2b2b2b'); },
  (s) => { line(s, '#5a4636', 0.04, [0.5, 0.05], [0.5, 0.5], [0.5, 0.82], [0.44, 0.92], [0.35, 0.86]); s.shape([...s.times(25, (_, t): Point => [0.5 - 0.45 * Math.cos(t * Math.PI), 0.53 - 0.43 * Math.sin(t * Math.PI)]), ...s.times(31, (_, t): Point => [0.95 - 0.9 * t, 0.53 - 0.06 * Math.abs(Math.sin(t * 3 * Math.PI))])], '#c4473d', 1, true); for (const e of [-1, 1]) line(s, '#8f2c26', 0.018, [0.5, 0.1], [0.5 + e * 0.115, 0.28], [0.5 + e * 0.15, 0.52]); },
  (s) => { s.shape([[0.14, 0.86], [0.12, 0.5], [0.36, 0.2], [0.88, 0.1], [0.84, 0.56], [0.52, 0.84]], '#6b9b4e'); line(s, '#3f6a2f', 0.03, [0.07, 0.94], [0.4, 0.58], [0.8, 0.18]); for (const [x, y] of [[0.32, 0.67], [0.48, 0.5], [0.62, 0.36]] as const) { line(s, '#3f6a2f', 0.016, [x, y], [x + 0.02, y - 0.2]); line(s, '#3f6a2f', 0.016, [x, y], [x + 0.2, y - 0.01]); } },
  (s) => { line(s, '#5a4636', 0.035, [0.47, 0.08], [0.47, 0.66]); s.shape([[0.51, 0.1], [0.51, 0.58], [0.88, 0.58]], '#e5b43e', 1, true); s.shape([[0.42, 0.18], [0.42, 0.58], [0.14, 0.58]], '#f0e3c2', 1, true); s.shape([[0.08, 0.65], [0.94, 0.65], [0.78, 0.86], [0.24, 0.86]], '#a5563a', 1, true); line(s, '#4f83a6', 0.035, [0.02, 0.92], [0.18, 0.88], [0.34, 0.93], [0.5, 0.88], [0.66, 0.93], [0.82, 0.88], [0.98, 0.92]); },
  (s) => { s.shape([[0.05, 0.5], [0.95, 0.5], [0.82, 0.78], [0.18, 0.78]], '#9fb0b8', 1, true); s.shape(s.round(0.5, 0.5, 0.46, { ry: 0.2 }), '#c98a3e'); s.shape(s.round(0.5, 0.48, 0.38, { ry: 0.15 }), '#a8322f'); s.inside(s.round(0.5, 0.48, 0.38, { ry: 0.15 }), () => { for (let i = -3; i < 4; i++) { line(s, '#e2ac5c', 0.045, [0.5 + i * 0.16 - 0.2, 0.25], [0.5 + i * 0.16 + 0.2, 0.7]); line(s, '#e2ac5c', 0.045, [0.5 + i * 0.16 + 0.2, 0.25], [0.5 + i * 0.16 - 0.2, 0.7]); } }); },
];
/** Cells of one size, `columns` to a row. */
const cells = (columns: number, rows: number, paint: (s: Sheet, i: number) => void): Layout => (s) => { const w = s.w / columns, h = s.h / rows; for (let i = 0; i < columns * rows; i++) s.within({ x: i % columns * w, y: Math.floor(i / columns) * h, w, h }, (q) => { paint(q, i); }); };
const NOTE = ['#f0db83', '#eab6bd', '#b4cfdd'] as const, STRIPE = ['#b9473c', '#2f6f86', '#d19a35', '#4f7a55', '#7a5a86'] as const;

/** A seat of a cinema in a thick frame, on card of the first color. */
const ticket = (s: Sheet, paper: string, ink: string): void => {
  s.fill(paper); const { w } = s; s.line(box(0.09, 0.11, w - 0.52, 0.78), 0.05, ink, 1, { closed: true, sharp: true }); s.times(12, (i) => { s.dot(w - 0.33, 0.05 + i * 0.082, 0.014, tone(paper, -0.25)); });
  const x = (w - 0.34) / 2; s.shape(s.cut(x - 0.15, 0.22, 0.3, 0.32, 0.02), ink); s.shape(s.cut(x - 0.17, 0.56, 0.34, 0.12, 0.01), ink); for (const e of [-1, 1]) s.shape(s.cut(x + e * 0.215 - 0.035, 0.45, 0.07, 0.31, 0.006), ink); line(s, paper, 0.016, [x - 0.1, 0.3], [x - 0.1, 0.5]); line(s, paper, 0.016, [x + 0.1, 0.3], [x + 0.1, 0.5]);
};
const boarding = cells(1, 5, (s, i) => {
  const { w } = s, c = STRIPE[i]!; s.fill(tone('#efe9da', s.about(0.02))); s.shape(box(-0.1, 0, w + 0.2, 0.2), c, 1, true); s.times(16, (k) => { s.dot(w * 0.72, 0.24 + k * 0.05, 0.011, '#a79f8d'); });
  for (const [x, to] of [[0.62, w * 0.66], [w * 0.76, w - 0.1]] as const) s.times(4, (k) => { typed(s, x, 0.38 + k * 0.14, k % 2 ? to : x + (to - x) * 0.6, 0.026); }); plane(s, 0.33, 0.58, 0.24, c);
});
/** A small airplane from above, climbing to the right. */
const plane = (s: Sheet, x: number, y: number, r: number, color: string): void => { for (const part of [[[-0.9, -0.1], [0.75, -0.12], [1, 0], [0.75, 0.12], [-0.9, 0.1]], [[0.25, 0], [-0.25, -0.95], [-0.48, -0.95], [-0.2, 0], [-0.48, 0.95], [-0.25, 0.95]], [[-0.62, 0], [-0.92, -0.38], [-1.05, -0.38], [-0.92, 0], [-1.05, 0.38], [-0.92, 0.38]]] as const) s.shape(part.map(([u, v]): Point => [x + (u * 0.92 + v * 0.39) * r, y + (v * 0.92 - u * 0.39) * r]), color, 1, true); };

const contract = (s: Sheet): void => { s.fill('#f6f4ec'); const { w, h } = s; s.line([[w * 0.28, 0.13], [w * 0.72, 0.13]], 0.02, GRAY); s.times(16, (i) => { typed(s, 0.12, 0.24 + i * 0.052, i % 5 === 4 ? w * 0.5 : w - 0.12); }); s.line([[w * 0.5, h - 0.13], [w - 0.13, h - 0.13]], 0.006, GRAY); written(s, w * 0.53, h - 0.145, w - 0.24, 0.075, '#33507a', 0.0075); s.pen([[w * 0.52, h - 0.11], [w * 0.75, h - 0.135], [w * 0.97, h - 0.17]], 0.008, '#33507a', { taper: 0.6 }); };
const certificate = (s: Sheet): void => { s.fill('#f4efdf'); const { w } = s; for (const [by, width] of [[0.06, 0.022], [0.1, 0.007]] as const) s.line(box(by, by, w - 2 * by, 1 - 2 * by), width, '#8a7440', 0.9, { closed: true, sharp: true }); s.line([[w * 0.3, 0.27], [w * 0.7, 0.27]], 0.035, '#6d7276'); s.times(4, (i) => { typed(s, w * (0.2 + 0.03 * i), 0.42 + i * 0.09, w * (0.8 - 0.03 * i), 0.011); }); s.dot(w * 0.78, 0.76, 0.075, '#a8472f'); s.dot(w * 0.78, 0.76, 0.05, '#c26a4c'); s.line([[w * 0.2, 0.8], [w * 0.48, 0.8]], 0.008, GRAY); };
const receipt = (s: Sheet): void => { s.fill('#f3f1ec'); s.line([[0.3, 0.17], [0.7, 0.17]], 0.04, GRAY); for (let y = 0.4; y < s.h - 0.5; y += 0.13) { typed(s, 0.12, y, s.between(0.4, 0.62), 0.024); typed(s, 0.74, y, 0.89, 0.024); } line(s, GRAY, 0.014, [0.12, s.h - 0.42], [0.88, s.h - 0.42]); typed(s, 0.55, s.h - 0.3, 0.89, 0.035, '#6d7276'); };
const page = (s: Sheet): void => { s.fill('#f5f3ea'); const { w, h } = s; s.line([[0.12, 0.13], [w * 0.55, 0.13]], 0.022, '#7b8085'); for (let y = 0.24, i = 0; y < h - 0.14; y += 0.05, i++) if (i % 7 !== 6) typed(s, 0.12, y, i % 7 === 5 ? w * 0.6 : w - 0.12); };
/** Papers of different sizes on one picture whose shorter side is `side` metres; each place is given in metres. */
const papers = (side: number, ...all: readonly (readonly [number, number, number, number, (s: Sheet) => void])[]): Layout => (s) => { for (const [x, y, w, h, paint] of all) s.within({ x: x / side, y: y / side, w: w / side, h: h / side }, paint); };
/** A plan of a flat: walls, doors with the way they swing, windows and the larger furniture. */
const plan = (s: Sheet): void => {
  s.fill('#f6f4ec'); const x = 0.14, y = 0.3, w = s.w - 0.28, h = 0.86, ink = '#5c6469', wall = (...p: readonly Point[]): void => { s.line(p, 0.024, ink, 1, { sharp: true }); }, thin = (...p: readonly Point[]): void => { s.line(p, 0.0075, ink, 0.8, { sharp: true }); };
  s.line([[x, 0.15], [x + 0.36, 0.15]], 0.02, GRAY); s.line(box(x, y, w, h), 0.03, ink, 1, { closed: true, sharp: true }); wall([x + w * 0.55, y], [x + w * 0.55, y + h * 0.4]); wall([x, y + h * 0.52], [x + w * 0.34, y + h * 0.52]); wall([x + w * 0.55, y + h * 0.58], [x + w * 0.55, y + h]); wall([x + w * 0.72, y + h * 0.58], [x + w, y + h * 0.58]);
  for (const [u, v] of [[0.55, 0.4], [0.34, 0.52]] as const) { const a = x + w * u, b = y + h * v; thin([a, b], [a + 0.13, b + 0.02]); s.line(s.times(7, (_, t): Point => [a + Math.cos(t * 1.57) * 0.13, b + Math.sin(t * 1.57) * 0.13]), 0.006, ink, 0.7); }
  for (const [u, v, p, q] of [[0.06, 0.05, 0.3, 0.16], [0.64, 0.07, 0.3, 0.22], [0.08, 0.72, 0.34, 0.14], [0.66, 0.68, 0.24, 0.2]] as const) s.line(box(x + w * u, y + h * v, w * p, h * q), 0.0075, ink, 0.7, { closed: true, sharp: true }); thin([x + w * 0.64, y + h * 0.14], [x + w * 0.94, y + h * 0.14]); for (const [u, v] of [[0.2, 0], [0.75, 0], [0.25, 1]] as const) s.line([[x + w * u - 0.07, y + h * v], [x + w * u + 0.07, y + h * v]], 0.014, '#f6f4ec'); s.times(3, (i) => { typed(s, x, 1.28 + i * 0.06, x + w * [1, 0.86, 0.5][i]!, 0.01); });
};
const TOLD: readonly DrawingName[] = ['boiler', 'tap', 'router', 'lantern'];
const manual: Layout = (s) => {
  const half = s.w / 2; s.within({ x: half, y: 0, w: half, h: s.h }, plan); s.within({ x: 0, y: 0, w: half, h: s.h }, (q) => { q.fill('#f6f4ec'); TOLD.forEach((name, i) => { const y = 0.09 + i * 0.34, draw = DRAWN[name]; if (draw) q.within({ x: 0.08, y, w: 0.29, h: 0.29 }, draw); q.times(5, (k) => { typed(q, 0.45, y + 0.05 + k * 0.05, k === 4 ? 0.66 : 0.9, 0.009); }); }); });
};
const house: Layout = (s) => {
  const { w } = s, m = w / 2, ink = '#5a6166', L = (width: number, ...p: readonly Point[]): void => { s.pen(p.map(([x, y]): Point => [m + x, y]), width, ink, { taper: 0.3 }); }; s.c.translate(0, -0.09);
  L(0.016, [-0.27, 0.52], [-0.27, 0.86]); L(0.016, [0.27, 0.52], [0.27, 0.86]); L(0.016, [-0.38, 0.86], [0.4, 0.86]); L(0.018, [-0.33, 0.55], [0, 0.27]); L(0.018, [0, 0.27], [0.33, 0.55]); L(0.013, [0.15, 0.4], [0.15, 0.27]); L(0.013, [0.15, 0.27], [0.21, 0.27]); L(0.013, [0.21, 0.27], [0.21, 0.45]); for (const x of [-0.18, 0.09]) { s.line(box(m + x, 0.6, 0.11, 0.11), 0.011, ink, 1, { closed: true, sharp: true }); L(0.007, [x + 0.055, 0.6], [x + 0.055, 0.71]); L(0.007, [x, 0.655], [x + 0.11, 0.655]); } s.line([[m - 0.045, 0.86], [m - 0.045, 0.67], [m + 0.045, 0.67], [m + 0.045, 0.86]], 0.012, ink, 1, { sharp: true }); s.line(s.round(m, 0.45, 0.045), 0.01, ink, 1, { closed: true });
  s.line([[m - 0.25, 1.02], [m + 0.25, 1.02]], 0.012, GRAY); s.line([[m - 0.15, 1.08], [m + 0.15, 1.08]], 0.01, GRAY);
};

/** An open album: photographs on its pages, held by corners where `corner` names their color, and in the column at the right the prints that lie loose. The border goes on last: it hides the hard rim that many strokes leave along a slanting edge. */
const album = (leaf: string, places: readonly (readonly [number, number, number, number, Shot | null])[], corner: string | null, loose: readonly Shot[], more?: (s: Sheet) => void): Layout => (s) => {
  s.surface = { tooth: 0.2, pigment: 0.1, impasto: 0 }; s.fill(leaf); edges(s, leaf, tone(leaf, leaf < '#8' ? 0.14 : -0.16), 5);
  for (const [x, y, w, turn, shot] of places) { const { c } = s, h = w * 0.72, e = 0.016; c.save(); c.translate(x, y); c.rotate(turn); if (shot) { s.shape(box(-w / 2 + 0.005, -h / 2 + 0.007, w, h), '#000000', 0.24, true); photo(s, { x: -w / 2 + e / 2, y: -h / 2 + e / 2, w: w - e, h: h - e }, shot); s.line(box(-w / 2 + e / 2, -h / 2 + e / 2, w - e, h - e), e, WHITE, 1, { closed: true, sharp: true }); } if (corner) for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) s.shape([[i * w / 2 + i * 0.007, j * h / 2 + j * 0.007], [i * (w / 2 - 0.05), j * h / 2 + j * 0.007], [i * w / 2 + i * 0.007, j * (h / 2 - 0.05)]], corner, 1, true); c.restore(); }
  more?.(s); const x = 1.308; loose.forEach((shot, i) => { s.within({ x, y: i * 0.3, w: s.w - x, h: (s.w - x) * 0.72 }, (q) => { q.fill(WHITE); photo(q, { x: 0.05, y: 0.05, w: q.w - 0.1, h: q.h - 0.1 }, shot); }); });
};
const daisy = (s: Sheet): void => { s.pen([[1.17, 0.3], [1.19, 0.22], [1.17, 0.12]], 0.008, '#8a9466'); for (let i = 0; i < 13; i++) { const a = i * 0.483; s.dab(1.17 + Math.cos(a) * 0.04, 0.105 + Math.sin(a) * 0.04, 0.052, 0.018, a, '#fbf6e6', 1); } s.dot(1.17, 0.105, 0.02, '#c99a35'); };
const postcard = (s: Sheet): void => { s.fill('#f1ead9'); const { w } = s, blue = '#3f5f96'; line(s, '#b9b09c', 0.008, [w * 0.52, 0.1], [w * 0.52, 0.9]); s.times(8, (i) => { written(s, 0.07, 0.17 + i * 0.098, i === 7 ? 0.4 : w * 0.46, 0.034, blue, 0.009); }); s.times(3, (i) => { written(s, w * 0.58, 0.54 + i * 0.13, w * [0.9, 0.84, 0.76][i]!, 0.034, blue, 0.009); }); s.shape(box(w - 0.25, 0.07, 0.18, 0.22), '#b9463c', 1, true); s.line(box(w - 0.235, 0.085, 0.15, 0.19), 0.008, '#efd9c8', 0.9, { closed: true, sharp: true }); s.dot(w - 0.16, 0.18, 0.045, '#e0a795'); s.line(s.round(w - 0.3, 0.22, 0.09), 0.009, '#6f6a62', 0.6, { closed: true }); s.times(3, (i) => { s.line([[w - 0.52, 0.16 + i * 0.05], [w - 0.46, 0.145 + i * 0.05], [w - 0.4, 0.165 + i * 0.05]], 0.008, '#6f6a62', 0.55); }); };

export const LAYOUTS: Record<string, Layout> = {
  squared, notes, text, cover, card, manual, house, ...PHOTOS,
  seven: cells(4, 2, (s, i) => { s.within({ x: 0.13, y: 0.11, w: 0.74, h: 0.74 }, SIMPLE[i % 7]!); line(s, GRAY, 0.02, [0.18, 1.02], [0.82, 1.02]); if ([0, 2, 3, 5].includes(i)) s.pen([[0.7, 1.12], [0.77, 1.21], [0.92, 1.04]], 0.035, '#4c8f52', { taper: 0.4 }); }),
  quiz: cells(2, 2, (s, i) => { if (i > 0) { s.times(3, (k) => { typed(s, 0.16, 0.3 + k * 0.19, s.w * [0.85, 0.7, 0.45][(k + i) % 3]!, 0.026); }); return; } const m = s.w / 2; s.line([[m - 0.17, 0.33], [m - 0.1, 0.16], [m + 0.06, 0.13], [m + 0.18, 0.26], [m + 0.14, 0.41], [m, 0.52], [m - 0.01, 0.66]], 0.085, '#3a6ea5'); s.dot(m - 0.01, 0.83, 0.055, '#3a6ea5'); }),
  jotted: cells(3, 3, (s, i) => { s.fill(tone(NOTE[(i + Math.floor(i / 3)) % 3]!, s.about(0.015))); written(s, 0.14, 0.42, s.w * 0.85, 0.09, LEAD, 0.022); written(s, 0.14, 0.7, s.w * s.between(0.5, 0.7), 0.09, LEAD, 0.022); }),
  cinema: cells(1, 2, (s, i) => { if (i) ticket(s, '#b5443b', '#f0e6d0'); else ticket(s, '#f0e6d0', '#b5443b'); }), boarding,
  badge: (s) => { s.fill('#eceae4'); s.shape(box(-0.1, -0.1, 1.2, 0.36), '#3f8a8a', 1, true); s.shape(s.cut(0.27, 0.42, 0.46, 0.5, 0.003), '#b3b7ba'); s.line([[0.25, 1.08], [0.75, 1.08]], 0.035, '#7b8085'); s.line([[0.33, 1.2], [0.67, 1.2]], 0.022, GRAY); s.line([[0.38, 1.29], [0.62, 1.29]], 0.022, GRAY); },
  arrow: (s) => { const { w } = s, red = '#c4463c', x = w / 2 + 4 * 0.1247; s.pen([[x + 0.012, 0.545], [x + 0.045, 0.48], [x + 0.036, 0.4], [x + 0.004, 0.335]], 0.013, red, { taper: 0.2 }); for (const [u, v] of [[0, 0.395], [0.06, 0.365]] as const) s.pen([[x + 0.002, 0.33], [x + u, v]], 0.012, red, { taper: 0.3 }); },
  tags: cells(1, 2, (s, i) => { const { w } = s, ink = '#4a3f33'; s.line(box(0, 0, w, 1), 0.035, '#a98c56', 0.9, { closed: true, sharp: true }); if (i) { typed(s, 0.5, 0.4, w - 0.25, 0.03, '#8f7f62'); typed(s, 0.5, 0.62, w * 0.7, 0.03, '#8f7f62'); return; } const a: Point = [w * 0.46, 0.63], c: Point = [w * 0.78, 0.63], b: Point = [w * 0.58, 0.63], d: Point = [w * 0.54, 0.38], e: Point = [w * 0.72, 0.38]; for (const [x, y] of [a, c]) { s.line(s.round(x, y, 0.19), 0.028, ink, 1, { closed: true }); s.dot(x, y, 0.024, ink); } for (const p of [[a, d, e, b, a], [d, b], [c, e, [w * 0.71, 0.27], [w * 0.755, 0.25]], [[w * 0.505, 0.33], [w * 0.565, 0.33]]] as const) s.line(p, 0.03, i ? ink : '#a5443a', 1, { sharp: true }); }),
  papers: papers(0.27, [0, 0, 0.19, 0.27, contract], [0.19, 0, 0.07, 0.2, receipt], [0.26, 0, 0.21, 0.15, certificate]),
  brief: papers(0.27, [0, 0, 0.19, 0.27, page], [0.19, 0, 0.24, 0.24, (s) => { PHOTOS.yard!(s, null); }]),
  invoice: (s) => { const { w } = s; page(s); s.shape(box(0, 0, w, 0.2), '#f5f3ea', 1, true); s.shape(box(0.12, 0.1, 0.16, 0.08), '#a9b6bd', 1, true); s.times(3, (i) => { typed(s, w - 0.42, 0.1 + i * 0.045, w - 0.12); }); s.line(box(0.12, 0.5, w - 0.24, 0.44), 0.008, GRAY, 1, { closed: true, sharp: true }); s.line([[w - 0.32, 0.5], [w - 0.32, 0.94]], 0.007, GRAY); },
  postcards: papers(0.15, [0, 0, 0.15, 0.1, postcard], [0, 0.1, 0.15, 0.1, (s) => { PHOTOS.hills!(s, null); }]),
  black: album('#2b2a2b', [[0.31, 0.24, 0.46, -0.02, SHOTS.veranda], [0.33, 0.65, 0.45, 0.015, SHOTS.palms], [0.98, 0.25, 0.4, 0.01, null]], '#ece8de', [SHOTS.bus]),
  wedding: album('#e0d0b0', [[0.3, 0.24, 0.45, -0.03, SHOTS.garland], [0.34, 0.65, 0.47, 0.02, SHOTS.car], [1, 0.25, 0.46, 0.02, SHOTS.cake], [0.97, 0.66, 0.43, -0.02, SHOTS.rings]], null, []),
  summer: album('#e6dabf', [[0.215, 0.19, 0.35, -0.05, SHOTS.hat], [0.43, 0.45, 0.36, 0.03, SHOTS.pool], [0.21, 0.71, 0.35, 0.04, SHOTS.berries], [0.9, 0.19, 0.35, 0.03, SHOTS.pail], [1.1, 0.45, 0.36, -0.04, SHOTS.kite], [0.9, 0.71, 0.35, 0.02, SHOTS.sandals]], null, [], daisy),
};
