import { blend, tone } from '../color';
import type { Layout } from '../layouts';
import type { Point, Sheet } from '../sheet';

const GRAY = '#8b9096', TAU = Math.PI * 2, EVEN = { taper: 0, uneven: 0.05 } as const;
const rule = (s: Sheet, from: Point, to: Point, width = 0.009, color = GRAY): void => { s.pen([from, to], width, color, EVEN); };
/** `n` lines of gray text from `y` down, ragged on the right, the last one short. */
const text = (s: Sheet, x0: number, x1: number, y: number, n: number, gap: number, width = 0.009): void => { s.times(n, (i) => { rule(s, [x0, y + i * gap], [x0 + (x1 - x0) * (n > 1 && i === n - 1 ? 0.55 : s.between(0.86, 1)), y + i * gap], width); }); };
const frame = (s: Sheet, x: number, y: number, w: number, h: number, width = 0.007, color = GRAY): void => { s.line([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], width, color, 1, { closed: true, sharp: true }); };
/** A leaf or petal from `a` to `b`, `wide` across at the share `at` of its length and bowed to one side. */
function lobe([ax, ay]: Point, [bx, by]: Point, wide: number, at = 0.55, bow = 0): Point[] {
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, k = Math.log(0.5) / Math.log(at), side = (sign: number, t: number): Point => { const o = (sign * wide / 2 * Math.sin(Math.PI * Math.min(0.999, t) ** k) ** 0.8 + bow * Math.sin(Math.PI * t)) / l; return [ax + dx * t - dy * o, ay + dy * t + dx * o]; };
  return [...[0, 0.12, 0.3, 0.5, 0.7, 0.88, 1].map((t) => side(1, t)), ...[0.88, 0.7, 0.5, 0.3, 0.12].map((t) => side(-1, t))];
}

/** The cut edge of corrugated board: two liners and the wave between them. */
const flute: Layout = (s) => {
  const { w } = s, waves = Math.round(w / 1.8), liner = s.ink(0, '#c4a47e');
  s.fill(s.ink(1, '#4a3525'));
  s.line(s.times(waves * 8 + 1, (i, t): Point => [t * w, 0.5 + 0.32 * Math.sin(i / 8 * TAU)]), 0.18, tone(liner, -0.03));
  for (const y of [0.05, 0.95]) s.line([[0, y], [w, y]], 0.24, liner);
};

/** A shipping label: sender, postage, address and bars, all of it gray lines. */
const label: Layout = (s) => {
  const { w } = s, bar = '#7d8288';
  frame(s, 0.05, 0.05, w - 0.1, 0.9);
  for (const y of [0.32, 0.69]) rule(s, [0.05, y], [w - 0.05, y], 0.008);
  text(s, 0.1, 0.56, 0.115, 4, 0.052, 0.009); frame(s, w - 0.42, 0.1, 0.31, 0.17); text(s, w - 0.38, w - 0.15, 0.145, 3, 0.042, 0.008);
  text(s, 0.16, w * 0.62, 0.41, 4, 0.068, 0.02);
  for (let x = 0.15; x < w - 0.17;) { const thick = s.pick([0.007, 0.007, 0.012, 0.018]); s.line([[x, 0.74], [x, 0.9]], thick, bar, 1, { sharp: true }); x += thick + s.pick([0.009, 0.013, 0.02]); }
};
/** Four short lines, the last one ringed in red pencil. */
const address: Layout = (s) => {
  frame(s, 0.05, 0.05, s.w - 0.1, 0.9, 0.008);
  [0.62, 0.8, 0.54, 0.46].forEach((long, i) => { rule(s, [0.3, 0.2 + i * 0.19], [0.3 + long, 0.2 + i * 0.19], 0.032); });
  s.pen(s.times(17, (_, t): Point => [0.53 + Math.cos(t * 6.9 - 2) * (0.34 + t * 0.02), 0.775 + Math.sin(t * 6.9 - 2) * (0.085 + t * 0.012)]), 0.02, '#b9473c', { taper: 0.3, uneven: 0.6 });
};
/** The cover of a quick-start guide: the small computer and its cable in outline over three short steps. */
const guide: Layout = (s) => {
  const { w, h } = s, wide = w > 1.2, y = h * (wide ? 0.46 : 0.29), bend = 0.02;
  rule(s, [0.13, 0.15], [0.6, 0.15], 0.026); rule(s, [0.13, 0.22], [0.42, 0.22], 0.011);
  s.line([[0.17, y + bend], [0.17 + bend, y], [0.65 - bend, y], [0.65, y + bend], [0.65, y + 0.2 - bend], [0.65 - bend, y + 0.2], [0.17 + bend, y + 0.2], [0.17, y + 0.2 - bend]], 0.012, GRAY, 1, { closed: true, sharp: true });
  s.line([[0.17 + bend, y], [0.25, y - 0.07], [0.57, y - 0.07], [0.65 - bend, y]], 0.01, GRAY, 1, { sharp: true });
  for (const x of [0.24, 0.58]) rule(s, [x - 0.025, y + 0.212], [x + 0.025, y + 0.212], 0.014);
  s.line(s.round(0.58, y + 0.1, 0.018, { wobble: 0 }), 0.008, GRAY, 1, { closed: true });
  s.line([[0.65, y + 0.15], [0.74, y + 0.16], [0.79, y + 0.09], [0.85, y + 0.02]], 0.011, GRAY); s.line([[0.82, y - 0.005], [0.875, y + 0.045], [0.91, y], [0.86, y - 0.05]], 0.01, GRAY, 1, { closed: true, sharp: true });
  for (let k = 0; k < 3; k++) { const x = wide ? 0.84 : 0, at = wide ? 0.42 + k * 0.155 : h * 0.63 + k * 0.145; s.line(s.round(0.185 + x, at, 0.035, { wobble: 0.004 }), 0.009, GRAY, 1, { closed: true }); text(s, 0.27 + x, wide ? w - 0.09 : 0.86, at - 0.022, 2, 0.045, 0.011); }
};
/** A list with a box before each line; `ticks` lines from the third on are ticked in green. */
const list = (ticks: number): Layout => (s) => {
  const { w, h } = s, rows = 8, gap = (h - 0.42) / rows;
  rule(s, [0.1, 0.12], [0.46, 0.12], 0.024); frame(s, w - 0.34, 0.07, 0.24, 0.1); rule(s, [0.1, 0.24], [w - 0.1, 0.24], 0.008);
  s.times(rows, (i) => {
    const y = 0.34 + i * gap;
    frame(s, 0.1, y - 0.028, 0.055, 0.055, 0.008); text(s, 0.21, w - 0.28, y, 1, 0, 0.011); rule(s, [w - 0.2, y], [w - 0.1, y], 0.011);
    if (i > 1 && i < 2 + ticks) s.pen([[0.09, y - 0.012], [0.122, y + 0.026], [0.2, y - 0.07]], 0.022, '#3d8b4d', { taper: 0.4, uneven: 0.2 });
  });
};
/** Nothing but text, for slips, tags and spines. */
const lines: Layout = (s) => { text(s, 0.12, s.w - 0.12, 0.2, Math.max(2, Math.floor((s.h - 0.25) / 0.2)), 0.2, 0.034); };
/** A banknote without any print but a border and an oval. */
const bill: Layout = (s) => { const { w } = s, line = tone(s.ink(0, '#c9d6c4'), -0.13); frame(s, 0.07, 0.07, w - 0.14, 0.86, 0.022, line); s.shape(s.round(w * 0.5, 0.5, 0.24, { ry: 0.3, wobble: 0 }), line, 0.55); for (const x of [0.2, w - 0.2]) s.line(s.round(x, 0.5, 0.07, { wobble: 0 }), 0.018, line, 1, { closed: true }); };

/** A blue iris with its sword leaves on cream paper. */
const iris: Layout = (s) => {
  const { h } = s, blue = s.ink(1, '#5a6fae'), deep = tone(blue, -0.14), leaf = '#748f5c', foot = h * 0.88;
  frame(s, 0.05, 0.05, 0.9, h - 0.1, 0.005, '#b9b19c');
  for (const [x, y, wide, bow] of [[0.24, 0.5, 0.07, 0.03], [0.8, 0.56, 0.065, -0.04], [0.36, 0.72, 0.06, 0.02], [0.67, 0.68, 0.06, -0.01]] as const) {
    const blade = lobe([0.5 + (x - 0.5) * 0.18, foot], [x, h * y], wide, 0.4, bow);
    s.wash(blade, tone(leaf, s.about(0.05)), { strength: 0.85, bleed: 0.004, rim: 0.4 }); s.line([blade[0]!, blade[6]!], 0.004, tone(leaf, -0.14), 0.5);
  }
  s.pen([[0.5, foot], [0.505, h * 0.62], [0.5, h * 0.4]], 0.028, tone(leaf, -0.04), EVEN);
  s.wash(lobe([0.505, h * 0.6], [0.6, h * 0.46], 0.05, 0.6), deep, { strength: 0.8, bleed: 0.004 });
  const c: Point = [0.5, h * 0.33], petal = (dx: number, dy: number, wide: number, at: number, bow: number, color: string, beard: boolean): void => {
    const to: Point = [c[0] + dx, c[1] + dy], shape = lobe(c, to, wide, at, bow);
    s.wash(shape, color, { strength: 0.88, bleed: 0.007, rim: 0.4 });
    s.inside(shape, () => { for (let k = -4; k <= 4; k++) s.pen([c, [c[0] + dx * 0.55 - dy * (k * 0.07 + bow * 1.6), c[1] + dy * 0.55 + dx * (k * 0.07 + bow * 1.6)], [to[0] - dy * k * 0.12, to[1] + dx * k * 0.12]], 0.005, deep, { alpha: 0.5 }); });
    if (beard) s.pen([[c[0] + dx * 0.05, c[1] + dy * 0.05], [c[0] + dx * 0.45 - dy * bow, c[1] + dy * 0.45 + dx * bow]], 0.032, '#dfae3f', { taper: 0.6, uneven: 0.4 });
  };
  petal(-0.17, -0.3, 0.22, 0.6, 0.05, tone(blue, 0.09), false); petal(0.17, -0.3, 0.22, 0.6, -0.05, tone(blue, 0.09), false); petal(0.01, -0.26, 0.17, 0.6, 0, tone(blue, 0.13), false);
  petal(-0.34, 0.16, 0.24, 0.68, -0.07, blue, true); petal(0.34, 0.16, 0.24, 0.68, 0.07, blue, true); petal(0.01, 0.33, 0.26, 0.66, 0, tone(blue, -0.03), true);
  rule(s, [0.36, h * 0.935], [0.64, h * 0.935], 0.008, '#9a937f');
};
/** Sheets of small pictures behind the first: a stem with paired leaves and a flower. */
const herb: Layout = (s) => {
  const { h } = s, leaf = '#7f9466', bloom = s.ink(1, '#c98468');
  frame(s, 0.05, 0.05, 0.9, h - 0.1, 0.005, '#b9b19c'); s.pen([[0.5, h * 0.9], [0.47, h * 0.6], [0.52, h * 0.26]], 0.018, leaf);
  s.times(7, (i, t) => { for (const k of [-1, 1]) s.wash(lobe([0.49, h * (0.82 - t * 0.45)], [0.49 + k * (0.34 - t * 0.17), h * (0.74 - t * 0.47)], 0.1 - t * 0.04), tone(leaf, s.about(0.06)), { strength: 0.8, bleed: 0.004, layers: 6 }); return i; });
  s.times(8, (i) => { const a = i / 8 * TAU; s.wash(lobe([0.52, h * 0.2], [0.52 + Math.cos(a) * 0.17, h * 0.2 + Math.sin(a) * 0.17], 0.12, 0.65), bloom, { strength: 0.8, bleed: 0.004, layers: 6 }); });
  s.dot(0.52, h * 0.2, 0.035, '#d8ac48');
};
/** A book jacket laid out flat: two flaps, back, spine and front under one pattern of fern fronds. */
const jacket: Layout = (s) => {
  const { w } = s, dark = s.ink(1, '#4c7347'), light = s.ink(2, '#8aa571'), folds = [0.17, 0.465, 0.535, 0.83].map((t) => t * w);
  for (let row = 0; row < 3; row++) for (let i = -1; i < 9; i++) {
    const x = (i + (row % 2) * 0.5) * w / 8 + s.about(0.02), y = 0.42 + row * 0.34, a = -1.35 + (i % 2) * 0.5 + s.about(0.12), long = 0.44, color = (i + row) % 3 ? dark : light;
    const at = (t: number): Point => [x + Math.cos(a + t * 0.5) * long * t, y + Math.sin(a + t * 0.5) * long * t];
    s.pen([at(0), at(0.5), at(1)], 0.01, color, { taper: 0.5 });
    for (let k = 1; k < 11; k++) for (const side of [-1, 1]) { const t = k / 11, p = at(t), q = a + t * 0.9 + side * 1.05, l = 0.11 * Math.sin(Math.PI * (0.16 + t * 0.84)) + 0.012; s.shape(lobe(p, [p[0] + Math.cos(q) * l, p[1] + Math.sin(q) * l], l * 0.4, 0.4), tone(color, s.about(0.05))); }
  }
  s.shape([[folds[1]!, 0], [folds[2]!, 0], [folds[2]!, 1], [folds[1]!, 1]], dark, 0.88, true); s.shape([[w * 0.61, 0.34], [w * 0.755, 0.34], [w * 0.755, 0.6], [w * 0.61, 0.6]], s.ink(0, '#eef0e2'), 1, true);
  for (const y of [0.42, 0.51]) rule(s, [w * 0.635, y], [w * (y < 0.5 ? 0.73 : 0.7), y], 0.02);
  for (const x of folds) { s.line([[x, 0], [x, 1]], 0.008, '#2c3a2a', 0.35); s.line([[x + 0.006, 0], [x + 0.006, 1]], 0.005, '#ffffff', 0.4); }
};
/** Marbled paper: drops of color drawn into fine arches by a comb, and the arches into swirls. */
const marbled: Layout = (s) => {
  const { w, h } = s, inks = [s.ink(0, '#e9dcc2'), s.ink(1, '#a8553f'), s.ink(2, '#4f6c80'), s.ink(3, '#d3a75c')], rows = 72;
  for (let i = -14; i < rows + 6; i++) {
    const y = i / rows * h, color = inks[(i + 14) % 7 === 0 ? 3 : (i + 14) % 4]!, broken = s.random() * 9;
    s.line(s.times(161, (_, t): Point => { const x = t * (w + 0.4) - 0.2, f = s.noise.fbm(x * 1.5, y * 1.5, 2) - 0.5, g = s.noise.fbm(x * 1.7 + 7, y * 1.7, 2) - 0.5; return [x + g * 0.3, y + f * 0.42 + 0.042 * Math.abs(Math.sin((x + f * 0.1) / 0.072 * Math.PI)) ** 1.4]; }), h / rows * (0.75 + 0.7 * s.noise.fbm(broken, i, 1)), tone(color, s.about(0.05)), 0.95);
  }
};
/** Stems in a jar of water, seen through its glass. */
const stems: Layout = (s) => {
  const { w } = s, pale = s.ink(0, '#aebfb2'), level = 0.28, n = Math.round(w * 9);
  s.fill(s.fade([0, 0], [0, 1], tone(pale, 0.06), pale, tone(pale, -0.1))); s.shape([[0, level], [w, level], [w, 1.05], [0, 1.05]], tone(pale, -0.12), 0.6, true);
  s.times(n, (i) => { const x = (i + s.random()) / n * w, lean = s.about(0.4), green = tone(s.pick(['#5d7d4c', '#73925b', '#4c6a42']), s.about(0.05)); s.pen([[x, -0.05], [x + lean * level, level]], 0.034, green, EVEN); s.pen([[x + lean * level + 0.03, level], [x + lean, 1.03]], 0.046, tone(green, -0.03), EVEN); });
  s.line([[0, level], [w, level]], 0.022, '#e3ebe4', 0.7); for (const x of [0.1, 0.42, 0.76]) s.line([[x * w, 0.05], [x * w, 0.95]], 0.06, '#eef3ee', 0.35, { sharp: true });
};
/** A small steaming cup over two lines of gray. */
const cup: Layout = (s) => {
  const { h } = s, brown = s.ink(1, '#6d4a34'), y = h * 0.42;
  frame(s, 0.07, 0.07, 0.86, h - 0.14, 0.012, tone(brown, 0.25)); s.line([[0.68, y + 0.05], [0.8, y + 0.04], [0.8, y + 0.15], [0.65, y + 0.17]], 0.028, brown);
  s.shape([[0.3, y], [0.7, y], [0.67, y + 0.16], [0.58, y + 0.24], [0.42, y + 0.24], [0.33, y + 0.16]], brown); s.shape(s.round(0.5, y, 0.2, { ry: 0.035, wobble: 0 }), tone(brown, 0.2)); s.shape(s.round(0.5, y + 0.27, 0.27, { ry: 0.022, wobble: 0 }), brown);
  for (const x of [0.41, 0.5, 0.59]) s.pen([[x, y - 0.06], [x + 0.03, y - 0.13], [x - 0.02, y - 0.2], [x + 0.02, y - 0.27]], 0.024, tone(brown, 0.12), { taper: 0.8 });
  rule(s, [0.24, h * 0.76], [0.76, h * 0.76], 0.026); rule(s, [0.34, h * 0.84], [0.66, h * 0.84], 0.018);
};
/** White bubbles rising on a plain color. */
const suds: Layout = (s) => {
  const { w, h } = s;
  s.times(46, (i, t) => { const r = i < 5 ? s.between(0.11, 0.16) : s.between(0.025, 0.085), x = s.random() * w, y = h * (1.02 - t ** 1.4 * 0.85) + s.about(0.1); s.dot(x, y, r, '#f2f5f5', i < 5 ? 0.96 : 0.9); s.dot(x + r * 0.12, y + r * 0.14, r * 0.8, blend(s.ink(0, '#3f78b5'), '#f2f5f5', 0.72), 0.85); s.dot(x - r * 0.35, y - r * 0.38, r * 0.2, '#fbfcfb'); });
};

/** A photo with a white border: a blue lake under hills, with a jetty or a rowboat on it. */
const lake = (what?: 'jetty' | 'rowboat'): Layout => (s) => {
  const { w, h } = s;
  s.within({ x: 0.06, y: 0.06, w: w - 0.12, h: h - 0.12 }, (q) => {
    const far = q.h * 0.4, water = '#4d86ad';
    q.fill(q.fade([0, 0], [0, far], '#8fb9d6', '#dbe6e6')); q.shape([[-0.1, far], [0, far - 0.13], [q.w * 0.25, far - 0.22], [q.w * 0.5, far - 0.1], [q.w * 0.75, far - 0.19], [q.w + 0.1, far - 0.08], [q.w + 0.1, far + 0.02], [-0.1, far + 0.02]], '#6f8f86'); q.shape([[-0.1, far + 0.01], [0, far - 0.05], [q.w * 0.3, far - 0.03], [q.w * 0.7, far - 0.07], [q.w + 0.1, far - 0.02], [q.w + 0.1, far + 0.02]], '#48664f');
    q.shape([[-0.1, far], [q.w + 0.1, far], [q.w + 0.1, q.h + 0.1], [-0.1, q.h + 0.1]], q.fade([0, far], [0, q.h], '#8db7ca', water, '#2f6187'), 1, true);
    q.times(34, (_, t) => { const y = far + 0.02 + t * t * (q.h - far), x = q.random() * q.w, l = 0.05 + t * 0.16; q.line([[x - l, y], [x + l, y + 0.004]], 0.004 + t * 0.008, t > 0.5 ? '#c3dbe2' : '#dcebec', 0.4); });
    if (what === 'jetty') { const end = far + 0.09; q.shape([[q.w * 0.3, q.h + 0.05], [q.w * 0.8, q.h + 0.05], [q.w * 0.57, end], [q.w * 0.49, end]], '#a98a68', 1, true); q.times(12, (_, t) => { const k = t ** 1.8, y = end + (q.h - end) * k; q.line([[q.w * (0.49 - 0.19 * k), y], [q.w * (0.57 + 0.23 * k), y]], 0.004 + k * 0.014, '#6d543c', 0.8, { sharp: true }); }); for (const k of [0.02, 0.2, 0.6]) for (const x of [0.485 - 0.2 * k, 0.575 + 0.24 * k]) q.line([[q.w * x, end + (q.h - end) * k + 0.03], [q.w * x, end + (q.h - end) * k - 0.05 - k * 0.12]], 0.012 + k * 0.05, '#5d4733', 1); }
    if (what === 'rowboat') { const y = q.h * 0.66, x = q.w * 0.5; q.shape(q.round(x, y + 0.12, 0.36, { ry: 0.035 }), '#23506f', 0.5); q.shape([[x - 0.36, y - 0.06], [x - 0.27, y + 0.09], [x + 0.25, y + 0.09], [x + 0.37, y - 0.07], [x + 0.2, y - 0.01], [x - 0.2, y - 0.01]], '#b0523c'); q.shape([[x - 0.36, y - 0.065], [x - 0.18, y - 0.03], [x + 0.18, y - 0.03], [x + 0.37, y - 0.075], [x + 0.19, y + 0.012], [x - 0.19, y + 0.012]], '#e9dcc4'); q.pen([[x - 0.06, y - 0.04], [x + 0.2, y + 0.12], [x + 0.34, y + 0.17]], 0.018, '#8a6a49', EVEN); }
  });
};

/** Roses from above, set close: one in the middle and a ring of `around`. White ones stand between the pink. */
const posy: Layout = (s) => {
  const pink = s.ink(1, '#d98a9b'), white = s.ink(2, '#efe4dc'), green = s.ink(3, '#5f7d4c'), rose = (x: number, y: number, r: number, color: string): void => {
    s.dot(x + 0.008, y + 0.014, r * 1.06, '#2c3a22', 0.45);
    for (let k = 0; k < 5; k++) { const size = r * (1 - k * 0.19), turn = s.random() * TAU; s.times(5, (i) => { const a = turn + i / 5 * TAU; s.shape(s.round(x + Math.cos(a) * size * 0.32, y + Math.sin(a) * size * 0.32, size * 0.68, { wobble: 0.03, points: 14 }), tone(color, -0.02 - k * 0.035 + (i % 2) * 0.03), 0.95); }); s.line(s.round(x, y, size * 0.9, { wobble: 0.06, points: 14 }), 0.008, tone(color, -0.13), 0.4, { closed: true }); }
    s.pen(s.times(9, (_, t): Point => [x + Math.cos(t * 8) * r * 0.16 * (1 - t), y + Math.sin(t * 8) * r * 0.16 * (1 - t)]), 0.012, tone(color, -0.22));
  };
  s.fill(tone(green, -0.12));
  s.times(18, (i) => { const a = i / 18 * TAU; s.shape(lobe([0.5 + Math.cos(a) * 0.2, 0.5 + Math.sin(a) * 0.2], [0.5 + Math.cos(a) * 0.56, 0.5 + Math.sin(a) * 0.56], 0.17), tone(green, s.about(0.1))); });
  s.times(6, (i) => { const a = (i + 0.3) / 6 * TAU; rose(0.5 + Math.cos(a) * 0.3, 0.5 + Math.sin(a) * 0.3, 0.165, i % 2 ? white : tone(pink, s.about(0.05))); });
  rose(0.5, 0.5, 0.18, pink);
};
/** Copper and silver coins lying over one another. */
const coins: Layout = (s) => { const { w, h } = s; s.fill('#5c4a3c'); s.times(Math.round(w * h * 60), () => { const x = s.random() * w, y = s.random() * h, r = s.between(0.1, 0.13), color = s.random() < 0.5 ? '#b0744a' : '#b9b8b2'; s.dot(x + 0.008, y + 0.014, r * 1.04, '#2a211b', 0.55); s.dot(x, y, r, tone(color, s.about(0.07))); s.line(s.round(x, y, r * 0.84, { wobble: 0, points: 20 }), 0.008, tone(color, -0.13), 0.8, { closed: true }); s.line(s.round(x, y, r * 0.95, { wobble: 0, points: 20 }), 0.007, tone(color, 0.11), 0.7, { closed: true }); }); };
/** The crust of a round loaf from above: scored crosswise, dusted with flour. */
const crust: Layout = (s) => {
  const { w, h } = s, brown = s.ink(0, '#a5672f');
  s.times(260, () => { s.dot(s.random() * w, s.random() * h, s.between(0.01, 0.06), tone(brown, s.about(0.1)), 0.3); });
  for (const [a, b] of [[[0.2, 0.36], [0.82, 0.42]], [[0.18, 0.62], [0.8, 0.68]], [[0.38, 0.18], [0.36, 0.84]], [[0.64, 0.16], [0.64, 0.86]]] as const) { s.pen([a, [(a[0] + b[0]) / 2 + 0.02, (a[1] + b[1]) / 2 - 0.02], b], 0.075, '#dcb27a', { taper: 0.8, uneven: 0.5 }); s.pen([a, b], 0.02, tone(brown, -0.16), { alpha: 0.7 }); }
  s.times(900, () => { const x = s.random() * w, y = s.random() * h; if (s.noise.fbm(x * 5, y * 5, 2) > 0.47) s.dot(x, y, s.between(0.003, 0.016), '#f1e8d8', s.between(0.25, 0.7)); });
};
/** Shredded paper in a heap. */
const shreds: Layout = (s) => { const { w, h } = s, pale = s.ink(0, '#e6dabb'), deep = s.ink(1, '#cdbb93'); s.fill(tone(deep, -0.24)); s.times(Math.round(w * h * 420), (i, t) => { const x = s.random() * w, y = s.random() * h, a = s.random() * TAU, l = s.between(0.05, 0.12), c = s.about(0.05); s.pen([[x, y], [x + Math.cos(a) * l - Math.sin(a) * c, y + Math.sin(a) * l + Math.cos(a) * c], [x + Math.cos(a) * l * 2, y + Math.sin(a) * l * 2]], 0.013, tone(i % 2 ? pale : deep, -0.2 + 0.24 * t + s.about(0.05)), EVEN); }); };
/** Woven checks: bands of one color crossing on cloth. */
const check: Layout = (s) => { const { w, h } = s, step = 0.125, color = s.ink(1, '#b0483f'); for (let x = 0; x < w; x += step * 2) s.shape([[x, 0], [x + step, 0], [x + step, h], [x, h]], color, 0.55, true); for (let y = 0; y < h; y += step * 2) s.shape([[0, y], [w, y], [w, y + step], [0, y + step]], color, 0.55, true); };
/** The upper edges of cards standing close behind one another. */
const cards: Layout = (s) => { const { w, h } = s; for (let y = 0; y < h;) { const wide = s.between(0.012, 0.03); s.line([[0, y], [w, y + s.about(0.006)]], wide, tone(s.ink(0, '#ece2c9'), s.about(0.05))); s.line([[0, y + wide * 0.6], [w, y + wide * 0.6]], 0.006, '#8c7c60', s.between(0.35, 0.8)); y += wide; } };
/** Gift wrap: rows of dots on a plain color. */
const dots: Layout = (s) => { const { w, h } = s, n = 7; for (let j = 0; j <= h * n; j++) for (let i = 0; i <= w * n; i++) s.dot((i + (j % 2) * 0.5) / n, j / n, 0.03, s.ink(1, '#f1e7d6'), 0.95); };

export const LAYOUTS: Record<string, Layout> = { flute, label, address, guide, slip: list(0), packed: list(4), lines, bill, iris, herb, jacket, marbled, stems, cup, suds, lake: lake(), jetty: lake('jetty'), rowboat: lake('rowboat'), posy, coins, crust, shreds, check, cards, dots };
