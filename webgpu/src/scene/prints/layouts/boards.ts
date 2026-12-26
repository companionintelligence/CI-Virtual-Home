import { blend, tone } from '../color';
import type { Layout } from '../layouts';
import type { Point, Sheet } from '../sheet';
import { leaf } from '../styles';

type Painter = (s: Sheet) => void;
/** How one stroke of a figure is laid down. Closed ones are filled. */
type Hand = (s: Sheet, path: readonly Point[], color: string, closed: boolean, sharp: boolean) => void;

const GRAY = '#8b9096', LEAD = '#66686c', INK: Record<string, string> = { k: '#3b3733', w: '#f4efe2', s: '#9aa0a4', r: '#c4432f', o: '#e58a34', y: '#edc13f', g: '#4d8f4b', b: '#3c77ac', n: '#8a5f3c', p: '#7c62a8', t: '#c9a46c' };
/** Figures in a box 100 wide, y down. A stroke is its ink and its kind (f, F filled, l, L a line, capitals with sharp corners; o a disc, c a ring: middle, radius, second radius), then its points. */
const FIGURES = {
  castle: 'nF 31 92 31 50 37 50 37 57 44 57 44 50 56 50 56 57 63 57 63 50 69 50 69 92|sF 8 92 8 30 14 30 14 37 18 37 18 30 24 30 24 37 28 37 28 30 34 30 34 92|sF 66 92 66 30 72 30 72 37 76 37 76 30 82 30 82 37 86 37 86 30 92 30 92 92|kF 42 92 42 76 45 70 50 67 55 70 58 76 58 92|kL 21 50 21 60|kL 79 50 79 60|kL 21 30 21 10|rF 21 9 36 14 21 19|kL 79 30 79 10|rF 79 9 94 14 79 19',
  whale: 'bf 5 60 9 42 26 31 48 31 66 43 78 47 83 36 76 22 88 27 100 17 98 33 92 43 90 58 78 71 55 79 28 79 10 72|wf 9 68 28 71 52 71 74 66 62 75 40 78 20 76|kl 7 61 18 65 27 60|ko 25 52 2.4|bf 44 62 52 66 54 78 42 72|bl 32 28 32 17 24 9|bl 32 17 41 9',
  clock: 'kL 28 80 18 95|kL 72 80 82 95|ro 27 14 12 10|ro 73 14 12 10|kL 50 14 50 6|bo 50 52 39|wo 50 52 31|kL 50 25 50 30|kL 50 74 50 79|kL 23 52 28 52|kL 72 52 77 52|kL 50 52 50 33|kL 50 52 65 60|ro 50 52 3',
  daffodil: 'gl 50 97 48 76 50 40|gf 49 96 34 74 24 40 40 62|gf 51 96 66 78 74 52 60 70|yf 50 34 40 20 50 5 60 20|yf 50 34 57 18 75 20 67 36|yf 50 34 67 33 75 49 57 50|yf 50 34 60 48 50 63 40 48|yf 50 34 43 50 25 49 33 33|yf 50 34 33 36 25 20 43 18|oo 50 34 12|yo 50 34 6',
  engine: 'so 30 16 6|so 41 10 8|so 57 7 10 6|kF 24 48 21 28 38 28 35 48|yo 49 45 6|rF 17 70 17 46 60 46 60 24 92 24 92 70|wF 67 31 84 31 84 46 67 46|kF 56 24 56 19 96 19 96 24|kF 17 66 5 83 20 83|ko 30 77 9|ko 50 77 9|ko 76 74 13|yo 30 77 3|yo 50 77 3|yo 76 74 4|kL 30 77 76 77|nL 0 88 100 88',
  owl: 'nl 4 93 50 91 96 94|nF 27 22 23 3 42 13|nF 73 22 77 3 58 13|nf 50 10 74 18 80 45 74 78 50 91 26 78 20 45 26 18|tf 50 52 64 60 62 79 50 86 38 79 36 60|kl 25 44 27 62 37 78|kl 75 44 73 62 63 78|wo 38 33 12|wo 62 33 12|ko 38 33 5|ko 62 33 5|oF 45 43 55 43 50 54|kl 45 66 50 69 55 66|kl 45 75 50 78 55 75|oL 42 89 42 96|oL 58 89 58 96',
  dragon: 'oF 96 52 99 30 86 3 80 15 67 12 68 26 55 27 60 40 50 45 72 58|gF 86 70 88 95 101 95 97 66|gF 44 72 42 95 55 95 58 72|oF 10 72 -5 58 -3 86|gf 5 74 18 77 30 70 42 58 58 51 76 52 87 44 94 28 103 15 118 13 131 21 129 29 114 31 109 42 105 58 96 71 80 79 58 80 38 80 20 86|yf 56 78 82 77 98 66 90 64 70 70|yF 25 73 25 60 34 67|yF 40 59 41 45 51 54|oF 86 56 82 30 60 2 57 17 41 15 43 31 27 33 34 45 24 54 46 58 60 66|rl 80 58 70 30 60 4|rl 76 60 60 34 42 17|rl 72 62 52 46 29 34|wo 112 21 4|ko 113 21 2|rF 131 22 145 14 141 23 148 29 131 28',
  pyramid: 'kF 3 90 48 12 97 90|kL 48 12 66 90|kL 14 71 62 71 85 71|kL 25 52 57 52 73 52|kL 36 33 53 33 61 33|kL 32 71 32 90|kL 48 71 48 90|kL 42 52 42 71',
  temple: 'kF 4 86 96 86 96 93 4 93|kF 10 79 90 79 90 86 10 86|kF 14 41 23 41 23 79 14 79|kF 30 41 39 41 39 79 30 79|kF 46 41 55 41 55 79 46 79|kF 62 41 71 41 71 79 62 79|kF 78 41 87 41 87 79 78 79|kF 9 32 91 32 91 41 9 41|kF 5 32 50 10 95 32',
  ship: 'kL 34 74 34 10|kL 64 74 64 14|kL 88 70 102 58|kf 17 18 34 16 52 18 54 40 35 38 15 40|kf 14 43 35 41 55 43 57 66 35 63 12 66|kf 58 24 66 22 80 24 83 44 68 42 57 44|kf 58 47 68 45 84 47 87 66 70 63 58 66|kF 4 70 94 70 84 90 16 90|kL 34 10 46 7|kl 0 93 20 90 40 94 60 90 80 94 100 91',
} as const;

const WAVING = 'kl 29 52 19 62 21 74|kl 71 46 84 36 86 20|ko 86 17 4|kl 94 10 98 17 95 25|kL 42 66 42 84|kL 58 66 58 84|ko 39 86 7 3.5|ko 61 86 7 3.5', RUNNING = 'kl 30 52 16 50 14 36|ko 14 33 4|kl 70 50 82 56 92 47|ko 94 45 4|kl 42 66 28 74 15 66|ko 13 67 3.5 7|kl 58 66 72 74 68 90|ko 73 92 7 3.5|kL -5 44 4 44|kL -6 55 1 55', CARRYING = 'kl 29 52 19 62 22 74|kl 71 50 80 48 89 45|kl 81 58 83 46 90 43 97 46 99 58|kF 77 64 84 56 96 56 103 64|wF 80 64 100 64 98 82 82 82|kF 78 82 102 82 102 87 78 87|yf 90 67 94 74 90 79 86 74|yL 108 60 115 56|yL 107 72 115 73|yL 72 60 66 57|yL 73 72 66 73|kL 42 66 42 84|kL 58 66 58 84|ko 39 86 7 3.5|ko 61 86 7 3.5', BODY = '|kL 50 24 50 13|ko 50 10 3.5|wo 50 46 23|wo 50 40 15 9|ko 44 40 2.4|ko 56 40 2.4|kl 40 58 50 61 60 58';

/** Lines keep their corners when a brush follows them, though it rounds every point it passes. */
const crisp = (path: readonly Point[], closed: boolean): Point[] => path.flatMap((p, i) => { const q = path[(i + 1) % path.length]!, to = (t: number): Point => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return i === path.length - 1 && !closed ? [p] : [p, to(0.04), to(0.96)]; });
const outline = (path: readonly Point[], closed: boolean, sharp: boolean): readonly Point[] => { const all = sharp ? crisp(path, closed) : path; return closed ? [...all, all[0]!, all[1]!] : all; };

const flat: Hand = (s, path, color, closed, sharp) => { if (closed) s.shape(path, color, 1, sharp); else s.line(path, 0.014, color, 1, { sharp }); };
const pencil = (width = 0.009, lead = LEAD): Hand => (s, path, _, closed, sharp) => {
  if (closed) s.shape(path, s.ink(0, '#f6f3ea'), 1, sharp);
  for (const off of [0, 0.003]) s.pen(outline(path, closed, sharp).map(([x, y]): Point => [x + s.about(off), y + s.about(off)]), width, lead, { taper: 0.25, uneven: 0.5, alpha: 0.8 });
};
/** Wax scribbled to and fro inside thick outlines. */
const crayon = (width = 0.024): Hand => (s, path, color, closed, sharp) => {
  const wax = (line: readonly Point[], c: string, w: number): void => { s.brush(line.map(([x, y]): Point => [x + s.about(0.004), y + s.about(0.004)]), w, c, { bristles: 6, dry: 0.04, streak: 0.05, alpha: 0.85, taper: 0.1 }); };
  if (closed) {
    const xs = path.map((q) => q[0]), ys = path.map((q) => q[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.hypot(Math.max(...xs) - x, Math.max(...ys) - y), a = 0.5 + s.about(0.5), c = Math.cos(a), n = Math.sin(a);
    s.shape(path, s.ink(0, '#f6f0e0'), 1, sharp);
    s.inside(path, () => { for (let v = -r, k = 1; v < r; v += width * s.between(0.7, 1.15), k = -k) wax([-r * k, 0, r * k].map((u): Point => [x + u * c - v * n, y + u * n + v * c]), tone(color, s.about(0.05)), width * 1.1); }, sharp);
  }
  wax(outline(path, closed, sharp), closed ? tone(color, -0.13) : color, width * 0.85);
};
const poster: Hand = (s, path, color, closed, sharp) => { if (closed) s.gouache(path, color, s.about(1), { width: 0.075, streak: 0.06, sharp }); else s.brush(outline(path, false, sharp), 0.036, color, { bristles: 14, dry: 0.15, streak: 0.07, alpha: 0.95, taper: 0.2 }); };
const chalk = (s: Sheet, path: readonly Point[], width: number, color = '#e8e6dc'): void => { for (const k of [1, 0.55]) s.brush(path, width * k, color, { bristles: 9, dry: 0.35, streak: 0.08, alpha: 0.5, taper: 0.15 }); };

function draw(s: Sheet, figure: string, x: number, y: number, k: number, hand: Hand, inks: Record<string, string> = INK): void {
  for (const stroke of figure.split('|')) {
    const [head = '', ...rest] = stroke.split(' '), n = rest.map((v) => Number(v) / 100 * k), kind = head[1]!, ring = kind === 'c' || kind === 'o', path = ring ? s.round(x + n[0]!, y + n[1]!, n[2]!, { ry: n[3] ?? n[2]!, points: 22 }) : s.times(n.length / 2, (i): Point => [x + n[i * 2]!, y + n[i * 2 + 1]!]);
    hand(s, kind === 'c' ? [...path, path[0]!] : path, inks[head[0]!]!, 'fFo'.includes(kind), kind === kind.toUpperCase());
  }
}
/** Lines of text too small to read, from `y` down, the last one short. */
function text(s: Sheet, x0: number, x1: number, y: number, n: number, gap: number, width = 0.009, color = GRAY): void { s.times(n, (i) => { s.line([[x0, y + i * gap], [i === n - 1 && n > 1 ? x0 + (x1 - x0) * 0.55 : x1 - s.random() * (x1 - x0) * 0.06, y + i * gap]], width, color); }); }
/** A tent with a scalloped edge, striped in two colors, its peak at (x, y). */
function tent(s: Sheet, x: number, y: number, k: number, hand: Hand, a: string, c: string, dark: string, n = 8): void {
  const eave = y + 0.42 * k, foot = y + k, at = (i: number, wide: number): number => x + (i / n - 0.5) * wide * k;
  for (let i = 0; i < n; i++) {
    const color = i % 2 ? c : a;
    hand(s, [[at(i, 0.96), eave], [at(i + 1, 0.96), eave], [at(i + 1, 0.96), foot], [at(i, 0.96), foot]], tone(color, -0.05), true, true);
    hand(s, [[x, y], [at(i + 1, 1.16), eave], [at(i + 0.8, 1.16), eave + 0.055 * k], [at(i + 0.2, 1.16), eave + 0.055 * k], [at(i, 1.16), eave]], color, true, true);
  }
  hand(s, [[x, eave + 0.09 * k], [x + 0.13 * k, foot], [x - 0.13 * k, foot]], dark, true, true);
  hand(s, [[x, y], [x, y - 0.17 * k]], dark, false, true); hand(s, [[x, y - 0.18 * k], [x + 0.17 * k, y - 0.125 * k], [x, y - 0.07 * k]], a, true, true);
}
const wavy = (s: Sheet, y: number, tall: number, long: number, phase = 0): Point[] => [...s.times(34, (_, t): Point => [-0.05 + t * (s.w + 0.1), y - tall * Math.sin((t * s.w / long + phase) * 2 * Math.PI)]), [s.w + 0.05, s.h + 0.05], [-0.05, s.h + 0.05]];

const card = (figure: string): Layout => (s) => { const k = Math.min(s.w, s.h) * 0.84; draw(s, figure, (s.w - k) / 2, (s.h - k) / 2, k, crayon()); s.surface = { tooth: 0.7, pigment: 0.6, impasto: 0 }; };
const robot = (pose: string, ring?: string, x = 0.12): Layout => (s) => {
  if (ring) crayon(0.026)(s, s.round(0.5, 0.71, 0.42, { ry: 0.55, wobble: 0.05 }).flatMap((p, i, all) => (i === all.length - 1 ? [p, all[0]!, all[1]!, all[2]!] : [p])), ring, false, false);
  draw(s, pose + BODY, x, 0.33, 0.76, pencil(0.016, '#3f4146')); s.pen([[0.18, 1.03], [0.5, 1.025], [0.84, 1.035]], 0.008, LEAD, { alpha: 0.5 }); s.surface = { tooth: 0.8, pigment: 0.4, impasto: 0 };
};
const painting = (ground: string, paint: Painter): Layout => (s) => { s.within({ x: 0.035, y: 0.035, w: s.w - 0.07, h: s.h - 0.07 }, (q) => { q.gouache(q.cut(-0.02, -0.02, q.w + 0.04, q.h + 0.04, 0.02), ground, 0.05, { width: 0.13, streak: 0.05 }); paint(q); }); s.surface = { tooth: 0.5, pigment: 0.5, impasto: 0.85 }; };
/** A flat print or a photo within its white margin. */
const mounted = (m: number, paint: Painter, foot = m): Layout => (s) => { s.within({ x: m, y: m, w: s.w - 2 * m, h: s.h - m - foot }, paint); s.surface = { tooth: 0.35, pigment: 0.25, impasto: 0 }; };

const seating: Layout = (s) => {
  const { w, h } = s, thin = (path: readonly Point[], width = 0.0055, color = '#807d78'): void => { s.line(path, width, color, 1, { sharp: true }); };
  for (const [m, width] of [[0.045, 0.005], [0.06, 0.009]] as const) s.line([[m, m], [w - m, m], [w - m, h - m], [m, h - m]], width, '#a39a86', 1, { closed: true, sharp: true });
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const l = leaf(0.5 + k * (0.05 + i * 0.045), 0.185 - 0.004 * i * (5 - i), k > 0 ? (i % 2 ? 0.55 : -0.55) : Math.PI + (i % 2 ? 0.55 : -0.55), 0.06, 0.026); s.shape(l.outline, '#8b9a80'); }
  s.line([[0.2, 0.185], [0.5, 0.165], [0.8, 0.185]], 0.005, '#8b9a80'); s.line([[0.3, 0.26], [0.7, 0.26]], 0.012, '#9a948a');
  for (let i = 0; i < 9; i++) {
    const x = 0.205 + (i % 3) * 0.295, y = 0.45 + Math.floor(i / 3) * 0.33, n = 8;
    s.line(s.round(x, y, 0.074, { wobble: 0 }), 0.0065, '#75726d', 1, { closed: true });
    for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * 2 * Math.PI, c = Math.cos(a), q = Math.sin(a), r = 0.107, e = 0.02; thin([[x + c * r - q * e, y + q * r + c * e], [x + c * r + q * e, y + q * r - c * e]], 0.013); }
    if (i === 1 || i === 5) s.layer(s.round(x + 0.012, y - 0.008, 0.043, { wobble: 0 }), '#c23a2c', 0.004); else thin([[x - 0.03, y], [x + 0.03, y]], 0.006);
  }
};

const wayfinder: Layout = (s) => {
  const { w, h } = s, pale = '#e4e8e2', x0 = 0.13, x1 = w - 0.13, y0 = 0.98, y1 = h - 0.52, a = w / 2 - 0.09, c = w / 2 + 0.09, wall = (path: readonly Point[], width = 0.014): void => { s.line(path, width, pale, 1, { sharp: true }); };
  s.fill(s.fade([0, 0], [0, h], tone(s.ink(0, '#2d4a50'), 0.012), tone(s.ink(0, '#2d4a50'), -0.012)));
  s.shape([[0.5, 0.17], [0.76, 0.45], [0.59, 0.45], [0.59, 0.76], [0.41, 0.76], [0.41, 0.45], [0.24, 0.45]], '#f1f0e9', 1, true);
  wall([[a, y1], [x0, y1], [x0, y0], [x1, y0], [x1, y1], [c, y1]], 0.02);
  for (const [k, side] of [[a, -1], [c, 1]] as const) for (let i = 0; i < 3; i++) {
    // Each room has a gap for its door, and the door's swing.
    const top = y0 + (y1 - y0) * i / 3, low = y0 + (y1 - y0) * (i + 1) / 3, door = top + (low - top) * 0.36, r = 0.12;
    wall([[k, top], [k, door]]); wall([[k, door + r], [k, low]]); if (i > 0) wall([[k, top], [side < 0 ? x0 : x1, top]]);
    wall([[k, door], [k + side * r, door]], 0.007); s.line(s.times(9, (_, t): Point => [k + side * r * Math.cos(t * Math.PI / 2), door + r * Math.sin(t * Math.PI / 2)]), 0.006, pale, 0.8);
  }
  text(s, x0, 0.7, h - 0.34, 3, 0.08, 0.018, '#9fb1b0');
};

const loop: Layout = (s) => {
  const marker = (path: readonly Point[], width: number, color: string): void => { s.brush(path, width, color, { bristles: 12, dry: 0.05, streak: 0.025, alpha: 0.9, taper: 0.05 }); }, dark = '#3a4250', red = '#c43a2c', green = '#3f8f52', y = 0.5, tall = 0.17;
  marker([[0.09, 0.2], [0.3, 0.19], [0.52, 0.2]], 0.02, '#8f959b'); marker([[0.09, 0.27], [0.24, 0.265], [0.38, 0.27]], 0.013, '#a9adb1');
  for (let i = 0; i < 4; i++) {
    const x = 0.075 + i * 0.231, color = i === 3 ? red : dark, box = s.cut(x, y, 0.155, tall, 0.007);
    if (i === 3) for (let k = 0; k < 9; k++) s.inside(box, () => { marker([[x - 0.02, y + k * 0.034], [x + 0.18, y + k * 0.034 - 0.12]], 0.026, tone(red, 0.05)); });
    marker(outline([box[0]!, box[3]!, box[6]!, box[9]!], true, true), 0.0135, color); if (i < 3) { text(s, x + 0.03, x + 0.125, y + 0.06, 2, 0.045, 0.01, '#9ba0a5'); const q = x + 0.166; marker([[q, y + 0.086], [q + 0.052, y + 0.085]], 0.012, dark); marker(crisp([[q + 0.03, y + 0.06], [q + 0.055, y + 0.085], [q + 0.03, y + 0.112]], false), 0.012, dark); }
  }
  marker([[0.845, y + 0.2], [0.83, 0.86], [0.66, 1.0], [0.42, 1.0], [0.21, 0.92], [0.155, 0.76]], 0.042, green); marker(crisp([[0.075, 0.83], [0.15, 0.715], [0.245, 0.815]], false), 0.042, green);
  s.surface = { tooth: 0.4, pigment: 0.5, impasto: 0 };
};

/** A board that has been wiped many times. */
const wiped = (s: Sheet): void => { for (let i = 0; i < 26; i++) { const x = s.random() * s.w, y = s.random() * s.h; s.brush([[x - 0.3, y + s.about(0.1)], [x, y], [x + 0.3, y + s.about(0.1)]], 0.14, '#b9bdb6', { bristles: 14, dry: 0.5, alpha: 0.035, taper: 0.6 }); } };
const nib: Layout = (s) => {
  const a = 2.2, c = Math.cos(a), n = Math.sin(a), at = (u: number, v: number): Point => [0.33 + 0.92 * (-u * c - v * n), 0.84 + 0.92 * (-u * n + v * c)], line = (path: readonly [number, number][], width = 0.017, sharp = false): void => { const p = path.map(([u, v]) => at(u, v)); chalk(s, sharp ? crisp(p, false) : p, width); };
  wiped(s);
  // The nib with its slit and its hole, then the ferrule and the holder.
  line([[0, -0.028], [0.12, -0.07], [0.24, -0.082], [0.34, -0.06]]); line([[0, 0.028], [0.12, 0.07], [0.24, 0.082], [0.34, 0.06]]); line([[0, -0.034], [0, 0.034]], 0.024, true); line([[0.01, 0], [0.2, 0]], 0.009); line(s.round(0.225, 0, 0.022, { wobble: 0 }).concat([[0.247, 0]]) as [number, number][], 0.011);
  line([[0.34, -0.07], [0.34, 0.07], [0.43, 0.066], [0.43, -0.066], [0.34, -0.07]], 0.015, true); line([[0.385, -0.066], [0.385, 0.066]], 0.01, true); line([[0.43, -0.05], [0.6, -0.062], [0.95, -0.03], [0.99, 0], [0.95, 0.03], [0.6, 0.062], [0.43, 0.05]]);
  for (let i = 0; i < 9; i++) line([[0.47 + i * 0.05, 0.02], [0.51 + i * 0.05, 0.048 - i * 0.002]], 0.012);
  chalk(s, [[0.33, 0.86], [0.2, 0.95], [0.12, 1.09], [0.2, 1.2], [0.4, 1.17], [0.56, 1.03], [0.57, 0.92], [0.47, 0.93], [0.46, 1.07], [0.57, 1.2], [0.73, 1.2], [0.9, 1.1]], 0.024);
  s.surface = { tooth: 0.9, pigment: 0.5, impasto: 0 };
};

const shell: Layout = (s) => {
  const blue = s.ink(1, '#3a76a8'), x = 0.55, y = s.h * 0.47, white = tone(s.ink(0, '#f1efe8'), 0), grow = 0.176, at = (a: number, k = 1): Point => { const r = 0.4 * Math.exp(grow * (a - 6.5 * Math.PI)) * k; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }, turn = (from: number, to: number, k = 1, n = 60): Point[] => s.times(n, (_, t) => at(from + (to - from) * t, k)), end = 6.72 * Math.PI, last = end - 2 * Math.PI;
  s.gouache([...turn(last, end), [at(end)[0] + 0.05, at(end)[1] - 0.05], at(end, 0.6), at(last)], blue, 0.9, { width: 0.09, streak: 0.03, sharp: true });
  // Each whorl is parted from the next by the bare board, and ribbed.
  for (let a = last - 1.2 * Math.PI, i = 0; a < end - 0.25; a += 0.21, i++) s.pen([at(a, 0.62), at(a + 0.13, 0.8), at(a + 0.1, 0.965)], 0.008 + 0.0045 * (a - last), white, { taper: 0.7, uneven: 0.2 });
  s.pen(turn(1.6 * Math.PI, end, 0.58, 90), 0.02, white, { taper: 0.2, uneven: 0.15 });
  s.surface = { tooth: 0.3, pigment: 0.5, impasto: 0.35 };
};

const show: Layout = (s) => {
  const { w, h } = s, brushy: Hand = (q, path, color, closed, sharp) => { if (closed) q.gouache(path, color, 1.4, { width: 0.05, streak: 0.03, sharp }); else q.line(path, 0.014, color); };
  tent(s, w / 2, 0.24, 0.56, brushy, '#c4573f', '#efe7d3', '#333b42');
  for (let i = 0; i < 12; i++) { const x = 0.1 + i * (w - 0.2) / 12; s.gouache(s.cut(x + 0.009, h * 0.7, (w - 0.2) / 12 - 0.018, h * 0.17, 0.002), '#4d8fc4', 1.57, { width: 0.03, streak: 0.03, sharp: true }); }
  s.surface = { tooth: 0.3, pigment: 0.4, impasto: 0.3 };
};

const fields: Layout = (s) => {
  const { w, h } = s, cw = w / 5, ch = h / 2;
  for (let i = 1; i < 5; i++) s.line([[i * cw, 0.03], [i * cw, h - 0.03]], 0.008, '#7f8a94', 1, { sharp: true }); s.line([[0.03, ch], [w - 0.03, ch]], 0.008, '#7f8a94', 1, { sharp: true });
  for (let i = 0; i < 9; i++) { const x = (i % 5) * cw, y = Math.floor(i / 5) * ch; const x0 = x + cw * 0.19, x1 = x + cw * s.between(0.7, 0.82), q = y + ch * 0.5, t = s.about(0.012); s.shape([[x0, q - 0.042], [x1, q - 0.042 + t], [x1 + s.about(0.008), q + 0.044 + t], [x0 + s.about(0.008), q + 0.044]], '#858a90', 1, true); }
  s.brush([...s.round(4.5 * cw, 1.5 * ch, cw * 0.43, { ry: ch * 0.4, wobble: 0.03 }), [4.93 * cw, 1.53 * ch]], 0.022, '#dd7a26', { bristles: 10, dry: 0.05, streak: 0.03, alpha: 0.92, taper: 0.05 });
};

const boat: Painter = (s) => {
  const { h } = s, red = '#bd3a2b', y = h * 0.62;
  s.fill('#d5dfda'); for (const [x, q, k] of [[0.72, 0.17, 0.2], [0.2, 0.3, 0.15]] as const) for (const [dx, r] of [[-0.7, 0.3], [0, 0.45], [0.65, 0.34]] as const) s.shape(s.round(x + dx * k, h * q, r * k, { wobble: 0 }), '#efede3');
  s.shape(wavy(s, y - 0.06, 0.012, 0.5), '#4a86ad');
  s.shape([[0.46, 0.2], [0.49, 0.2], [0.49, y], [0.46, y]], '#4b3a30', 1, true); s.shape([[0.5, 0.24], [0.58, 0.42], [0.8, y - 0.17], [0.5, y - 0.15]], red); s.shape([[0.5, 0.24], [0.8, y - 0.17], [0.5, y - 0.15]], red, 1, true); s.shape([[0.45, 0.32], [0.45, y - 0.15], [0.17, y - 0.17]], '#f1e8d4', 1, true);
  s.shape([[0.1, y - 0.12], [0.88, y - 0.12], [0.76, y + 0.08], [0.24, y + 0.08]], red, 1, true); s.shape([[0.12, y - 0.09], [0.863, y - 0.09], [0.85, y - 0.065], [0.137, y - 0.065]], '#f1e8d4', 1, true);
  for (const [k, color] of [[0.02, '#357099'], [0.2, '#285b85'], [0.4, '#1f4a70']] as const) s.shape(wavy(s, y + k, 0.022, 0.42, k * 3), color);
  for (let i = 0; i < 5; i++) { const q = y + 0.075 + i * 0.05, r = 0.24 - i * 0.035; s.line([[0.5 - r + s.about(0.03), q], [0.5, q + 0.008], [0.5 + r * 0.8, q]], 0.014, i % 2 ? '#8fb3c8' : red, 0.9); }
};

const gull: Painter = (s) => {
  const { h } = s, ink = s.ink(1, '#1f2c4c'), paper = '#ecdfc3', y = h * 0.6;
  s.fill(paper);
  // Post, with rope around it, standing in still water.
  s.shape([[0.33, y], [0.63, y], [0.645, h], [0.315, h]], ink, 1, true); s.shape(s.round(0.48, y, 0.165, { ry: 0.035, wobble: 0.004 }), ink); s.line(s.round(0.48, y, 0.12, { ry: 0.02, wobble: 0.002 }), 0.007, paper, 1, { closed: true });
  for (const x of [0.37, 0.43, 0.47, 0.54, 0.59]) s.pen([[x, y + 0.06 + s.random() * 0.05], [x + 0.006, y + 0.25], [x - 0.004, h * 0.98]], 0.007, paper, { taper: 0.9, uneven: 0.6 });
  for (let i = 0; i < 3; i++) { s.line([[0.3, y + 0.165 + i * 0.036], [0.48, y + 0.19 + i * 0.036], [0.66, y + 0.16 + i * 0.036]], 0.036, ink); s.line([[0.31, y + 0.148 + i * 0.036], [0.48, y + 0.173 + i * 0.036], [0.65, y + 0.143 + i * 0.036]], 0.007, paper); }
  for (let i = 0; i < 9; i++) for (const k of [-1, 1]) { const q = h * 0.87 + i * 0.026, l = s.between(0.08, 0.26); s.pen([[k < 0 ? s.between(0.0, 0.05) : 1 - l - s.random() * 0.05, q], [k < 0 ? l : 1, q + 0.002]], 0.009, ink, { taper: 0.6 }); }
  // The bird: legs, body, folded wing, head and beak.
  for (const x of [0.44, 0.52]) { s.line([[x + 0.02, y - 0.14], [x, y - 0.02]], 0.014, ink); s.line([[x - 0.05, y - 0.012], [x + 0.01, y - 0.018]], 0.013, ink); }
  const body: Point[] = [[0.2, y - 0.6], [0.26, y - 0.665], [0.345, y - 0.655], [0.4, y - 0.575], [0.42, y - 0.5], [0.55, y - 0.43], [0.74, y - 0.3], [0.86, y - 0.21], [0.76, y - 0.165], [0.62, y - 0.12], [0.48, y - 0.1], [0.34, y - 0.15], [0.25, y - 0.27], [0.235, y - 0.42], [0.25, y - 0.52]];
  s.shape(body, paper); s.line(body, 0.017, ink, 1, { closed: true });
  s.shape([[0.225, y - 0.625], [0.1, y - 0.6], [0.05, y - 0.565], [0.055, y - 0.53], [0.09, y - 0.545], [0.225, y - 0.55]], ink, 1, true); s.line([[0.085, y - 0.575], [0.22, y - 0.588]], 0.006, paper); s.dot(0.285, y - 0.6, 0.017, ink);
  s.shape([[0.42, y - 0.47], [0.54, y - 0.43], [0.72, y - 0.32], [0.84, y - 0.235], [1.0, y - 0.13], [0.84, y - 0.165], [0.66, y - 0.185], [0.48, y - 0.22], [0.39, y - 0.32], [0.385, y - 0.42]], ink);
  for (const [a, c] of [[0, 0.1], [0.055, 0.17], [0.11, 0.24]] as const) s.pen([[0.44 + a, y - 0.37 + a * 0.35], [0.56 + a, y - 0.3 + a * 0.3], [0.7 + c, y - 0.2 + a * 0.05]], 0.011, paper, { taper: 0.75 });
};

const works: Painter = (s) => {
  const { h } = s, y = h * 0.6, foot = h * 0.86, ochre = '#c8943c', deep = '#a5752c', blue = '#3e74a4';
  s.fill('#ecdcb9'); s.shape(s.round(0.62, h * 0.24, 0.235, { wobble: 0 }), '#cb4331');
  s.shape([[0.1, y - 0.36], [0.17, y - 0.36], [0.18, y], [0.09, y]], deep, 1, true);
  for (let i = 0; i < 4; i++) { const x = 0.05 + i * 0.225; s.shape([[x, y + 0.01], [x, y - 0.17], [x + 0.225, y], [x + 0.225, y + 0.01]], ochre, 1, true); s.shape([[x, y - 0.17], [x + 0.225, y], [x + 0.225, y - 0.018], [x, y - 0.195]], '#7c5422', 1, true); s.shape([[x + 0.018, y - 0.11], [x + 0.05, y - 0.086], [x + 0.05, y - 0.02], [x + 0.018, y - 0.02]], blue, 1, true); }
  s.shape([[0.05, y], [0.95, y], [0.95, foot], [0.05, foot]], ochre, 1, true); s.shape([[0.05, y + 0.012], [0.95, y + 0.012], [0.95, y + 0.03], [0.05, y + 0.03]], deep, 1, true);
  for (let i = 0; i < 5; i++) { const x = 0.095 + i * 0.172, gate = i === 3, top = y + 0.075, low = gate ? foot : foot - 0.11; s.shape([[x, top], [x + 0.125, top], [x + 0.125, low], [x, low]], gate ? '#6b4a26' : blue, 1, true); if (!gate) { for (const k of [1, 2]) s.line([[x + k * 0.0417, top], [x + k * 0.0417, low]], 0.008, '#ecdcb9', 1, { sharp: true }); s.line([[x, (top + low) / 2], [x + 0.125, (top + low) / 2]], 0.008, '#ecdcb9', 1, { sharp: true }); } else for (const k of [0.25, 0.5, 0.75]) s.line([[x, top + (low - top) * k], [x + 0.125, top + (low - top) * k]], 0.006, deep, 1, { sharp: true }); }
  s.shape([[-0.05, foot], [1.05, foot], [1.05, h + 0.05], [-0.05, h + 0.05]], '#6a4d31', 1, true); s.shape([[-0.05, foot + 0.09], [1.05, foot + 0.05], [1.05, foot + 0.075], [-0.05, foot + 0.12]], '#b98a4a', 1, true);
};

const viaduct: Painter = (s) => {
  const { h } = s, cream = '#ede2c8', deck = (x: number): number => h * 0.5 + 0.34 * (x - 0.42) ** 2, ground = h * 0.62, clock: Point = [0.76, h * 0.175], r = 0.165;
  s.fill('#1f2739'); for (let i = 0; i < 60; i++) s.dot(s.random(), s.random() * ground, s.between(0.002, 0.005), cream, 0.8);
  // The Earth in the ring of a station clock, twelve marks around it.
  s.dot(...clock, r + 0.045, cream); s.dot(...clock, r + 0.012, '#26304a'); s.dot(...clock, r, '#3b7fb8');
  s.inside(s.round(...clock, r, { wobble: 0 }), () => { for (const [x, y, a, c, t] of [[-0.07, -0.05, 0.075, 0.05, 0.5], [0.06, 0.05, 0.06, 0.075, 0.3], [-0.05, 0.11, 0.05, 0.03, 0]] as const) s.shape(s.round(clock[0] + x, clock[1] + y, a, { ry: c, wobble: 0.25, turn: t }), '#6f9b6b'); for (const [x, y, l] of [[-0.09, -0.105, 0.1], [0.045, -0.06, 0.08], [-0.1, 0.03, 0.07], [0.0, 0.1, 0.12]] as const) s.pen([[clock[0] + x, clock[1] + y], [clock[0] + x + l / 2, clock[1] + y + 0.012], [clock[0] + x + l, clock[1] + y - 0.004]], 0.019, '#dfeaf0', { alpha: 0.85 }); });
  for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI, c = Math.cos(a), n = Math.sin(a); s.line([[clock[0] + c * (r + 0.018), clock[1] + n * (r + 0.018)], [clock[0] + c * (r + 0.04), clock[1] + n * (r + 0.04)]], i % 3 ? 0.007 : 0.014, '#26304a'); }
  s.line([clock, [clock[0] + 0.062, clock[1] - 0.115]], 0.013, '#26304a'); s.line([clock, [clock[0] - 0.078, clock[1] - 0.03]], 0.02, '#26304a'); s.dot(...clock, 0.017, '#26304a');
  s.shape([[-0.05, ground + 0.02], [0.3, ground - 0.03], [0.7, ground - 0.02], [1.05, ground + 0.03], [1.05, h + 0.1], [-0.05, h + 0.1]], '#8d9095');
  s.shape(s.round(0.5, h * 0.8, 0.47, { ry: 0.215, wobble: 0.03 }), '#b9bbbb'); s.shape(s.round(0.5, h * 0.808, 0.435, { ry: 0.185, wobble: 0.03 }), '#54585f'); s.shape(s.round(0.52, h * 0.83, 0.34, { ry: 0.125, wobble: 0.03 }), '#6c7077');
  for (const [x, y, q] of [[0.1, 0.94, 0.07], [0.88, 0.95, 0.09], [0.06, 0.68, 0.04]] as const) { s.shape(s.round(x, h * y, q, { ry: q * 0.4 }), '#b9bbbb'); s.shape(s.round(x + 0.005, h * y + 0.006, q * 0.8, { ry: q * 0.28 }), '#6c7077'); }
  const n = 7, span = 1.12 / n, pier = 0.022;
  for (let i = 0; i < n; i++) { const x = -0.06 + i * span, e = x + span, low = h * (0.8 + 0.09 * Math.sin(Math.PI * Math.min(1, Math.max(0, x + span / 2)))) - 0.02, top = (deck(x) + deck(e)) / 2 + 0.05; s.shape([[x, deck(x)], [e, deck(e)], [e, low], [e - pier, low], ...s.times(9, (_, t): Point => [x + span / 2 + Math.cos(Math.PI * t) * (span / 2 - pier), top + (span / 2 - pier) * (1 - Math.sin(Math.PI * t))]), [x + pier, low], [x, low]], i % 2 ? '#c8c1b0' : '#cec7b6', 1, true); }
  s.line(s.times(20, (_, t): Point => [-0.06 + t * 1.12, deck(-0.06 + t * 1.12)]), 0.02, '#a49d8d');
  for (let i = 0; i < 4; i++) {
    const x = 0.1 + i * 0.185, e = x + 0.172, y0 = deck(x) - 0.014, y1 = deck(e) - 0.014, at = (u: number, v: number): Point => [x + (e - x) * u + (y1 - y0) * v, y0 + (y1 - y0) * u - 0.088 * v];
    s.shape(i === 3 ? [at(0, 0), at(1.12, 0), at(1.08, 0.45), at(0.86, 1), at(0, 1)] : [at(0, 0), at(1, 0), at(1, 0.94), at(0.94, 1), at(0.06, 1), at(0, 0.94)], cream, 1, true); s.shape([at(0, 0.18), at(1, 0.18), at(1, 0.3), at(0, 0.3)], '#b5503c', 1, true); for (let k = 0; k < 4; k++) s.shape([at(0.1 + k * 0.21, 0.48), at(0.25 + k * 0.21, 0.48), at(0.25 + k * 0.21, 0.8), at(0.1 + k * 0.21, 0.8)], '#33425c', 1, true);
  }
};

const frond: Painter = (s) => {
  const { h } = s, rib = (t: number): Point => [0.5 + 0.07 * Math.sin(t * 3.4 + 0.4) - 0.04, h * (0.965 - 0.92 * t)], n = 30;
  s.fill('#ebe6d3'); s.pen(s.times(24, (_, t) => rib(t)), 0.022, '#335f3a', { taper: 0.45, uneven: 0.1 });
  for (let i = 0; i < n; i++) for (const k of [-1, 1]) {
    const t = 0.13 + 0.86 * (i + (k > 0 ? 0.35 : 0)) / n, [x, y] = rib(t), long = 0.43 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) ** 0.8 + 0.015, a = k > 0 ? -0.32 - t * 0.35 : Math.PI + 0.32 + t * 0.35, color = k > 0 ? '#3f7f49' : '#4f9156', stalk = leaf(x, y, a, long, 0.02, { bend: -k * 0.35 }).rib;
    // A leaflet on either side at every step along the finger.
    for (let j = 0; j < stalk.length - 1; j++) for (const c of [-1, 1]) { const q = stalk[j]!, e = stalk[j + 1]!, d = Math.atan2(e[1] - q[1], e[0] - q[0]); for (const f of [0, 0.5]) { const u = (j + f) / stalk.length; s.shape(leaf(q[0] + (e[0] - q[0]) * f, q[1] + (e[1] - q[1]) * f, d + c * 1.05, (0.052 * (1 - u) + 0.008) * (0.45 + long * 1.3), 0.017, { steps: 4 }).outline, tone(color, s.about(0.02))); } }
    s.line(stalk, 0.006, '#335f3a');
  }
};

const whale: Painter = (s) => {
  const { h, c } = s, sea = s.ink(1, '#1d3557');
  s.fill(sea); for (let i = 0; i < 5; i++) s.shape([[0.1 + i * 0.2, -0.05], [0.2 + i * 0.2, -0.05], [i * 0.27, h], [-0.22 + i * 0.27, h]], tone(sea, 0.05), 0.55, true);
  c.save(); c.translate(0.02, h * 0.3); c.rotate(0.1); c.scale(0.96, 1.12); draw(s, FIGURES.whale.split('|').slice(0, 5).join('|'), 0, -0.08, 1, flat, { b: '#eeebe0', w: '#cfd8da', k: '#26364f' }); for (let i = 0; i < 6; i++) s.line([[0.1 + i * 0.012, 0.6 + i * 0.016], [0.3, 0.635 + i * 0.014], [0.52 - i * 0.02, 0.625 + i * 0.013]], 0.005, '#8ea3b1'); c.restore();
  for (const [x, y, r] of [[0.16, 0.18, 0.03], [0.24, 0.12, 0.02], [0.13, 0.1, 0.014], [0.3, 0.2, 0.012]] as const) s.line(s.round(x, h * y, r, { wobble: 0 }), 0.007, '#9fb6c6', 1, { closed: true });
  for (const [k, color] of [[0.8, tone(sea, 0.045)], [0.88, tone(sea, -0.035)]] as const) s.shape(wavy(s, h * k, 0.045, 0.8, k * 2), color);
  for (let i = 0; i < 9; i++) { const x = 0.06 + i * 0.115 + s.about(0.03), t = s.between(0.12, 0.3); s.pen([[x, h * 0.99], [x + 0.02, h * 0.99 - t / 2], [x + s.about(0.04), h * 0.99 - t]], 0.02, tone(sea, 0.1), { taper: 0.8 }); }
};

const route: Layout = (s) => {
  const { h } = s, line = (path: readonly Point[], width: number, color: string): void => { s.line(path, width, color); };
  s.within({ x: 0.08, y: 0.1, w: 0.84, h: h - 0.32 }, (q) => {
    q.shape([[-0.1, 0.28], [0.25, 0.36], [0.5, 0.3], [0.8, 0.44], [1.1, 0.4], [1.1, 0.49], [0.8, 0.53], [0.5, 0.39], [0.25, 0.45], [-0.1, 0.37]], '#bcd0da');
    for (let i = 0; i < 7; i++) { const y = 0.07 + i * 0.185; line(q.times(6, (_, t): Point => [t * 1.1 - 0.05, y + q.about(0.03) + 0.05 * Math.sin(t * 5 + i)]), i % 3 === 1 ? 0.012 : 0.006, '#a3a8ac'); }
    for (let i = 0; i < 7; i++) { const x = 0.06 + i * 0.15; line(q.times(6, (_, t): Point => [x + q.about(0.025) + 0.05 * Math.sin(t * 4 + i * 2), t * 1.5 - 0.05]), i % 3 === 0 ? 0.011 : 0.006, '#a3a8ac'); }
    const way: Point[] = [[0.12, 1.12], [0.24, 0.9], [0.46, 0.82], [0.52, 0.6], [0.7, 0.46], [0.74, 0.24], [0.9, 0.1]]; line(way, 0.024, s.ink(1, '#c4492f')); for (const i of [0, 2, 4, 6]) { q.dot(...way[i]!, 0.028, s.ink(1, '#c4492f')); q.dot(...way[i]!, 0.014, '#fbf8f0'); }
  });
  s.line([[0.08, 0.1], [0.92, 0.1], [0.92, h - 0.22], [0.08, h - 0.22]], 0.007, GRAY, 1, { closed: true, sharp: true }); text(s, 0.08, 0.6, h - 0.14, 2, 0.045);
};
const marked: Layout = (s) => {
  const { h } = s, gap = 0.052;
  s.line([[0.12, 0.13], [0.56, 0.13]], 0.024, '#777c82'); text(s, 0.12, 0.88, 0.215, 2, gap, 0.012);
  for (const y of [0.4, 0.86]) { for (let i = 0; i < 7; i++) s.brush([[0.105, y + i * gap], [i === 6 ? 0.56 : 0.895, y + i * gap + s.about(0.006)]], 0.048, '#f3d84e', { bristles: 9, dry: 0.03, streak: 0.02, alpha: 0.75, taper: 0 }); text(s, 0.12, 0.88, y, 7, gap, 0.013, '#80858a'); }
  text(s, 0.12, 0.88, h - 0.12, 1, gap, 0.008);
};
/** Script that nobody can read, on ruled paper. */
const written: Layout = (s) => {
  const { w, h } = s, ink = s.ink(1, '#34466e'), gap = 0.073;
  s.line([[0.13, 0], [0.13, h]], 0.005, '#d99a90');
  for (let y = 0.17, k = 0; y < h - 0.05; y += gap, k++) {
    s.line([[0, y], [w, y]], 0.005, '#b4c6d6');
    for (let x = 0.16, end = k % 6 === 5 ? 0.55 : w - 0.07; k < 15 && x < end - 0.04;) { const long = Math.min(end - x, s.between(0.05, 0.17)), n = Math.max(6, Math.round(long / 0.0075)), tall = s.times(n, () => (s.random() < 0.16 ? 2.3 : 1)); s.line(s.times(n, (i, t): Point => [x + t * long + (i % 2 ? 0.004 : -0.002), y - 0.006 - (i % 2 ? 0.019 * tall[i]! * s.between(0.75, 1.1) : 0)]), 0.0058, ink, 0.88); x += long + s.between(0.018, 0.03); }
  }
};
const news: Layout = (s) => {
  const { w, h } = s, ink = '#77756f';
  for (const x of [0, w / 2]) {
    const x0 = x + 0.05, x1 = x + w / 2 - 0.05, cw = (x1 - x0) / 3; s.line([[x0, 0.06], [x1, 0.06]], 0.006, ink); s.line([[x0 + 0.01, 0.115], [x1 - (x ? 0.2 : 0.05), 0.115]], 0.042, '#5f5d58', 0.85, { sharp: true }); s.line([[x0, 0.17], [x1, 0.17]], 0.005, ink);
    for (let i = 0; i < 3; i++) { const from = x0 + i * cw + 0.008, to = from + cw - 0.022, photo = (i === (x ? 0 : 1)); if (photo) { s.shape([[from, 0.21], [to + (x ? cw : 0), 0.21], [to + (x ? cw : 0), 0.45], [from, 0.45]], '#a5a29a', 1, true); s.shape([[from, 0.45], [from + 0.05, 0.36], [from + 0.1, 0.4], [to, 0.33], [to, 0.45]], '#817e77'); } for (let y = photo || (x && i === 1) ? 0.49 : 0.215; y < h - 0.06; y += 0.0205) if (s.random() > 0.05) s.line([[from, y], [to - (s.random() < 0.12 ? cw * 0.4 : 0), y]], 0.0085, ink, 0.55); }
  }
};
const garden: Layout = (s) => {
  const { w } = s, wood = crayon(0.012), river: Point[] = [[-0.05, 0.2], [0.3, 0.24], [0.62, 0.13], [0.98, 0.17], [1.3, 0.08], [w + 0.05, 0.13], [w + 0.05, 0.3], [1.32, 0.23], [0.98, 0.33], [0.64, 0.28], [0.3, 0.4], [-0.05, 0.36]], path: Point[] = [[0.12, 1.05], [0.2, 0.86], [0.44, 0.8], [0.62, 0.62], [0.6, 0.45], [0.82, 0.38], [1.02, 0.52], [1.04, 0.74], [1.26, 0.86], [1.5, 0.76], [w + 0.05, 0.8]];
  wood(s, river, '#4d8fbe', true, false); for (const k of [0.35, 0.65]) s.pen(river.slice(0, 6).map(([x, y], i): Point => [x, y + (river[11 - i]![1] - y) * k]), 0.008, '#2f6c9c', { uneven: 0.7 });
  s.brush(path, 0.085, '#d8b06a', { bristles: 20, dry: 0.2, streak: 0.06, alpha: 0.6, taper: 0 }); for (const k of [-0.045, 0.045]) s.pen(path.map(([x, y], i): Point => { const q = path[Math.min(i + 1, 10)]!, p = path[Math.max(0, i - 1)]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [x - (q[1] - p[1]) / l * k, y + (q[0] - p[0]) / l * k]; }), 0.009, '#8a6236', { uneven: 0.6 });
  for (const [x, y, r, color] of [[0.34, 0.6, 0.14, '#c8482f'], [0.83, 0.62, 0.15, '#e0a02c'], [1.31, 0.52, 0.16, '#8c5aa8']] as const) { wood(s, s.round(x, y, r), '#6fa35a', true, false); s.line(s.round(x, y, r + 0.017), 0.008, '#5b4a34', 0.8, { closed: true }); for (let i = 0; i < 26; i++) { const a = s.random() * 7, q = Math.sqrt(s.random()) * r * 0.82; s.dab(x + Math.cos(a) * q, y + Math.sin(a) * q, 0.028, 0.02, a, tone(color, s.about(0.08)), 0.95); } }
  for (const [x, y] of [[0.08, 0.55], [0.13, 0.72], [1.5, 0.5], [1.52, 0.62], [0.6, 0.93], [0.72, 0.9]] as const) wood(s, s.round(x, y, 0.045, { wobble: 0.3 }), '#4f7f46', true, false);
  s.surface = { tooth: 0.85, pigment: 0.6, impasto: 0 };
};
const score: Layout = (s) => {
  const { w } = s; s.line([[0.08, 0.13], [0.5, 0.13]], 0.024, '#8a8f94');
  for (let i = 0; i < 6; i++) { const y = 0.29 + i * 0.125; s.line([[0.08, y + 0.05], [w - 0.08, y + 0.05]], 0.0055, '#b9bcbd'); s.line([[0.08, y], [0.08 + s.between(0.25, 0.42), y]], 0.013, GRAY); for (let k = 0; k < 4; k++) if ((i * 3 + k * 5) % 7 !== 2) { const x = w * 0.5 + k * w * 0.125; s.pen(crisp([[x, y - 0.012], [x + 0.022, y + 0.018], [x + 0.068, y - 0.05]], false), 0.017, '#3f8f4e', { taper: 0.2 }); } }
  for (let k = 0; k < 5; k++) s.line([[w * (0.475 + k * 0.125), 0.2], [w * (0.475 + k * 0.125), 0.965]], 0.005, '#c9cbcb');
};
const blocks = (n: number): Painter => (s) => {
  const { w, h } = s, k = 0.19, foot = h * 0.88, colors = ['#c1493a', '#3f78a8', '#e0ae3c', '#4f9560', '#d9803a', '#7d63a0'];
  s.fill(s.fade([0, 0], [w, h * 0.7], '#e2dccf', '#c9c1b2')); s.shape([[0, h * 0.74], [w, h * 0.74], [w, h], [0, h]], s.fade([0, h * 0.74], [0, h], '#a9825a', '#c79f72'), 1, true); for (let i = 1; i < 4; i++) s.line([[0, h * (0.74 + i * 0.075)], [w, h * (0.74 + i * 0.075)]], 0.005, '#8f6b47', 0.7);
  s.shape(s.round(w / 2 + 0.17, foot + 0.005, 0.26, { ry: 0.035 }), s.glow([w / 2 + 0.14, foot], 0.01, 0.27, 'rgba(50,34,22,0.6)', 'rgba(50,34,22,0)'));
  for (let i = 0; i < n; i++) {
    const x = w / 2 - k / 2 - 0.03 + s.about(0.016), y = foot - (i + 1) * k, color = colors[i % 6]!, e = 0.05;
    s.shape([[x + k, y], [x + k + e, y - e * 0.7], [x + k + e, y + k - e * 0.7], [x + k, y + k]], tone(color, -0.13), 1, true); s.shape([[x, y], [x + e, y - e * 0.7], [x + k + e, y - e * 0.7], [x + k, y]], tone(color, 0.09), 1, true);
    s.shape([[x, y], [x + k, y], [x + k, y + k], [x, y + k]], s.fade([x, y], [x + k, y + k], tone(color, 0.04), tone(color, -0.03)), 1, true); s.line([[x + 0.025, y + 0.025], [x + k - 0.025, y + 0.025], [x + k - 0.025, y + k - 0.025], [x + 0.025, y + k - 0.025]], 0.006, tone(color, 0.09), 0.7, { closed: true, sharp: true });
  }
};
const statement: Layout = (s) => { const { w, h } = s; s.line([[0.1, 0.12], [0.34, 0.12]], 0.05, '#a9afb4', 1, { sharp: true }); text(s, 0.62, w - 0.1, 0.105, 3, 0.036, 0.01); text(s, 0.1, 0.46, 0.27, 3, 0.036, 0.01); for (let i = 0; i < 9; i++) { const y = 0.47 + i * 0.066; s.line([[0.1, y + 0.03], [w - 0.1, y + 0.03]], 0.005, '#c3c6c8'); s.line([[0.1, y], [s.between(0.35, 0.58), y]], 0.011, GRAY); s.line([[w - 0.24, y], [w - 0.1, y]], 0.011, GRAY); } s.line([[w - 0.36, h - 0.27], [w - 0.1, h - 0.27]], 0.026, '#777c82', 1, { sharp: true }); text(s, 0.1, w - 0.1, h - 0.13, 2, 0.034, 0.007); };
const proof: Layout = (s) => {
  const { w, h } = s, m = 0.1, black = '#2c2a28';
  s.within({ x: m, y: m, w: w - 2 * m, h: h - 2 * m }, (q) => { q.fill('#f0e2c2'); q.shape(q.round(q.w * 0.5, 0.42, 0.29, { wobble: 0 }), '#e57f2b'); for (const [y, color] of [[0.5, '#84b4cb'], [0.67, '#3f86b0'], [0.84, '#215a88']] as const) q.shape(wavy(q, y, 0.062, 0.72, y * 1.7), color); });
  for (const x of [m, w - m]) for (const y of [m, h - m]) { const a = x < w / 2 ? -1 : 1, c = y < h / 2 ? -1 : 1; s.line([[x + a * 0.014, y], [x + a * 0.078, y]], 0.006, black); s.line([[x, y + c * 0.014], [x, y + c * 0.078]], 0.006, black); }
  for (const [x, y] of [[w / 2, m / 2], [w / 2, h - m / 2]] as const) { s.line(s.round(x, y, 0.016, { wobble: 0 }), 0.005, black, 1, { closed: true }); s.line([[x - 0.028, y], [x + 0.028, y]], 0.005, black); s.line([[x, y - 0.028], [x, y + 0.028]], 0.005, black); }
  s.surface = { tooth: 0.3, pigment: 0.2, impasto: 0 };
};
const timeline: Layout = (s) => {
  const { w } = s, y = 0.83, five = [FIGURES.pyramid, FIGURES.temple, FIGURES.castle, FIGURES.ship, FIGURES.engine];
  s.pen(s.times(30, (_, t): Point => [0.12 + t * (w - 0.24), y + s.about(0.006)]), 0.02, LEAD, { taper: 0.1 });
  for (let i = 0; i < 41; i++) { const x = 0.16 + i * (w - 0.32) / 40, long = i % 8 === 4 ? 0.075 : 0.035; s.pen([[x, y - long], [x + s.about(0.004), y + long]], 0.013, LEAD, { taper: 0.2 }); }
  five.forEach((figure, i) => { draw(s, figure, 0.16 + (i + 0.5) * (w - 0.32) / 5 - 0.3, 0.1, 0.6, pencil(0.0165, '#54565b')); }); s.surface = { tooth: 0.8, pigment: 0.4, impasto: 0 };
};
const lavender = (size: number): Painter => (s) => {
  const { w, h } = s, foot = h * 0.8, x0 = w / 2;
  s.fill(s.fade([0, 0], [0, h], '#8fa07a', '#71855c', '#8b7b5f', '#a08c6c')); for (let i = 0; i < 90; i++) { const y = s.random() * h; s.dot(s.random() * w, y, s.between(0.03, 0.09), y < h * 0.58 ? s.pick(['#7f9468', '#5f7a4e', '#9dae84', '#c4c79c']) : s.pick(['#9a8666', '#85714f', '#ad9a78']), 0.16); }
  s.shape(s.round(x0 + 0.05 * size, foot, 0.46 * size, { ry: 0.07 * size }), s.glow([x0, foot], 0.02, 0.5 * size, 'rgba(34,30,20,0.7)', 'rgba(34,30,20,0)'));
  const n = Math.round(60 + 150 * size);
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + s.about(1.45), l = 0.3 * size * s.between(0.5, 1); s.pen([[x0 + s.about(0.1 * size), foot], [x0 + Math.cos(a) * l * 0.6, foot + Math.sin(a) * l * 0.62], [x0 + Math.cos(a) * l * 1.25, foot + Math.sin(a) * l]], 0.011, s.pick(['#6f8465', '#8a9c7c', '#566b50', '#a3b092']), { taper: 0.8 }); }
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n - 0.5) * 2.5 + s.about(0.12), l = 0.64 * size * s.between(0.62, 1), c = Math.cos(a), q = Math.sin(a), x = x0 + c * l * 0.78, y = foot + q * l; s.line([[x0 + c * l * 0.3, foot + q * l * 0.45], [x, y]], 0.005, '#7f9270', 0.8);
    for (let k = 0; k < 7; k++) { const t = k * 0.017 * (0.6 + 0.5 * size); s.dab(x + c * t + s.about(0.005), y + q * t, 0.024 * (1 - k * 0.07), 0.017, a, s.pick(['#7a5fae', '#6a4f9e', '#9479c4', '#5a4390', '#a78fd0']), 0.95); }
  }
};
const lined: Layout = (s) => {
  const { w, h } = s, m = 0.06; s.line([[m, m], [w - m, m], [w - m, h - m], [m, h - m]], 0.009, GRAY, 1, { closed: true, sharp: true });
  for (let i = 1; i < 12; i++) s.line([[m + i * (w - 2 * m) / 12, m + (i % 3 ? 0.1 : 0)], [m + i * (w - 2 * m) / 12, h - m - (i % 4 ? 0.14 : 0)]], i % 3 ? 0.006 : 0.01, GRAY); for (let i = 1; i < 9; i++) s.line([[m + (i % 2 ? 0 : 0.12), m + i * (h - 2 * m) / 9], [w - m, m + i * (h - 2 * m) / 9]], 0.006, GRAY);
};
const note: Layout = (s) => { const { w, h } = s, a = s.ink(1, GRAY); s.line([[0.1, 0.15], [w * 0.58, 0.15]], 0.05, tone(blend(a, GRAY, 0.35), 0), 0.95); text(s, 0.1, w - 0.1, 0.32, Math.floor((h - 0.38) / 0.13), 0.13, 0.024, '#a0a4a8'); };
const scale: Layout = (s) => { const { w, h } = s, n = Math.round(w / h * 5); for (let i = 1; i < n; i++) s.line([[i * w / n, 0], [i * w / n, i % 10 ? (i % 5 ? 0.3 : 0.45) : 0.72]], i % 5 ? 0.028 : 0.045, s.ink(1, '#4a4843'), 0.9); };
const tag: Layout = (s) => { s.line(s.round(0.5, 0.13, 0.05, { wobble: 0 }), 0.022, '#b09a72', 1, { closed: true }); s.line([[0.16, 0.42], [0.7, 0.42]], 0.05, '#8f9499'); text(s, 0.16, 0.84, 0.62, 4, 0.16, 0.026); };

export const LAYOUTS: Record<string, Layout> = {
  seating, wayfinder, loop, nib, shell, show, fields, route, marked, written, news, garden, score, statement, proof, timeline, lined, note, scale, tag,
  'robot-wave': robot(WAVING), 'robot-run': robot(RUNNING, '#d2542e'), 'robot-lantern': robot(CARRYING, undefined, 0.05),
  boat: mounted(0.075, boat), gull: mounted(0.075, gull), works: mounted(0.075, works), viaduct: mounted(0.075, viaduct), frond: mounted(0.09, frond), whale: mounted(0.075, whale),
  ...Object.fromEntries((['castle', 'whale', 'clock', 'daffodil', 'engine', 'owl'] as const).map((name) => [`wax-${name}`, card(FIGURES[name])])),
  'paint-dragon': painting('#e9e6d6', (s) => { draw(s, FIGURES.dragon, s.w / 2 - 0.62, 0.05, 0.88, poster); }),
  'paint-whale': painting('#bfe0e4', (s) => { s.gouache(wavy(s, 0.72, 0.03, 0.4), '#5fa3bd', 0, { width: 0.09, streak: 0.06 }); draw(s, FIGURES.whale, s.w / 2 - 0.5, -0.02, 0.98, poster, { ...INK, b: '#2f66a8' }); }),
  'paint-sun': painting('#a9d3e6', (s) => { const x = s.w / 2; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + 0.1; poster(s, [[x + Math.cos(a) * 0.29, 0.5 + Math.sin(a) * 0.29], [x + Math.cos(a) * 0.36, 0.5 + Math.sin(a) * 0.36], [x + Math.cos(a + 0.06) * 0.45, 0.5 + Math.sin(a + 0.06) * 0.45]], i % 2 ? '#e8912c' : '#efbe2e', false, false); } poster(s, s.round(x, 0.5, 0.235, { wobble: 0.04 }), '#f1c12f', true, false); s.brush(s.times(16, (_, t): Point => [x + Math.cos(t * 9) * (0.03 + t * 0.14), 0.5 + Math.sin(t * 9) * (0.03 + t * 0.14)]), 0.035, '#e8912c', { bristles: 12, dry: 0.2, alpha: 0.8 }); s.gouache(wavy(s, 0.95, 0.02, 0.5), '#5a9a50', 0, { width: 0.08 }); }),
  'paint-tent': painting('#cfe4ea', (s) => { s.gouache(wavy(s, 0.84, 0.02, 0.9), '#5f9c52', 0.05, { width: 0.09, streak: 0.06 }); tent(s, s.w / 2, 0.23, 0.68, poster, '#c23d30', '#f3ecda', '#3b3f58', 7); }),
  ...Object.fromEntries([2, 3, 4, 5, 6].map((n) => [`blocks-${n}`, mounted(0.06, blocks(n))])), ...Object.fromEntries([0.3, 0.6, 1].map((size, i) => [`lavender-${i + 1}`, mounted(0.06, lavender(size))])),
};
