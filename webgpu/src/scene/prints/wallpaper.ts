import { blend, tone } from './color';
import type { Point, Sheet } from './sheet';
import { leaf } from './styles';

type Painter = (s: Sheet) => void;

/** Draws the same thing on every neighboring tile too, so whatever crosses an edge comes in on the other side. */
const tiled = (s: Sheet, draw: () => void): void => { for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { s.c.save(); s.c.translate(dx * s.w, dy * s.h); draw(); s.c.restore(); } };
const quiet = (s: Sheet): void => { s.surface = { tooth: 0.3, pigment: 0, impasto: 0 }; };

const stripe: Painter = (s) => {
  const [paper, a] = s.inks, n = Math.max(2, Math.round(s.w * 5)), wide = s.w / n; s.fill(paper);
  for (let i = 0; i < n; i++) { const x = i * wide; s.shape([[x + wide * 0.27, -0.05], [x + wide * 0.73, -0.05], [x + wide * 0.73, s.h + 0.05], [x + wide * 0.27, s.h + 0.05]], a, 1, true); for (const k of [0.17, 0.83]) s.line([[x + wide * k, -0.05], [x + wide * k, s.h + 0.05]], wide * 0.028, a); }
  quiet(s);
};

const dot: Painter = (s) => {
  const [paper, a, b] = s.inks, n = Math.max(2, Math.round(s.w * 6)), m = Math.max(2, Math.round(s.h * 3)) * 2, spots: [number, number, number, string][] = []; s.fill(paper);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) spots.push([(i + (j % 2) * 0.5) * s.w / n, j * s.h / m, s.between(0.0165, 0.0195), (i + j * 2) % 5 === 0 ? b : a]);
  tiled(s, () => { for (const [x, y, r, color] of spots) s.dot(x, y, r, color); }); quiet(s);
};

const grid: Painter = (s) => {
  const [paper, a] = s.inks, n = Math.max(2, Math.round(s.w * 4)), m = Math.max(2, Math.round(s.h * 4)); s.fill(paper);
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * s.w / n; s.line([[x, -0.05], [x, s.h + 0.05]], 0.0056, a, 0.9); s.line([[x + 0.0155, -0.05], [x + 0.0155, s.h + 0.05]], 0.0022, a, 0.7); }
  for (let j = 0; j < m; j++) { const y = (j + 0.5) * s.h / m; s.line([[-0.05, y], [s.w + 0.05, y]], 0.0056, a, 0.9); s.line([[-0.05, y + 0.0155], [s.w + 0.05, y + 0.0155]], 0.0022, a, 0.7); }
  quiet(s);
};

/** Trailing stems with leaves, buds and small flowers, block-printed in three inks. */
const botanical: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, columns = Math.max(1, Math.round(w * 2)), stem = blend(b, dark, 0.22), shapes: (() => void)[] = []; s.fill(paper);
  for (let i = 0; i < columns; i++) {
    const x0 = (i + 0.5) * w / columns, sway = w / columns * 0.17, phase = i * Math.PI, at = (t: number): Point => [x0 + Math.sin(t * 2 * Math.PI + phase) * sway, h * (1 - t)], path = s.times(33, (_, t): Point => at(t)); shapes.push(() => { s.line(path, 0.0066, stem); });
    const n = 14; for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, p = at(t), q = at(t + 0.01), up = Math.atan2(q[1] - p[1], q[0] - p[0]), side = k % 2 ? 1 : -1, d = up + side * s.between(0.75, 1.05);
      if (k % 7 === 3) { const l = 0.105, tip: Point = [p[0] + Math.cos(d) * l, p[1] + Math.sin(d) * l], r = 0.037, o = s.random() * 6; shapes.push(() => { s.line([p, [p[0] + Math.cos(d - side * 0.3) * l * 0.55, p[1] + Math.sin(d - side * 0.3) * l * 0.55], tip], 0.0048, stem); for (let j = 0; j < 6; j++) { const e = o + j * Math.PI / 3; s.dab(tip[0] + Math.cos(e) * r * 0.58, tip[1] + Math.sin(e) * r * 0.58, r * 0.98, r * 0.62, e, a, 1); s.line([[tip[0] + Math.cos(e) * r * 0.3, tip[1] + Math.sin(e) * r * 0.3], [tip[0] + Math.cos(e) * r * 0.82, tip[1] + Math.sin(e) * r * 0.82]], 0.0024, paper, 0.75); } s.dot(...tip, r * 0.27, c); }); }
      else { const l = s.between(0.085, 0.125), { outline, rib } = leaf(...p, d, l, l * 0.4, { bend: -side * 0.6 }), color = k % 3 ? b : tone(blend(b, c, 0.3), 0.02); shapes.push(() => { s.shape(outline, color); s.line(rib, 0.0023, paper, 0.8); for (let j = 2; j < 9; j += 2) for (const o of [-1, 1]) { const r = rib[j]!; s.line([r, [r[0] + Math.cos(d + o * 0.75) * l * 0.16, r[1] + Math.sin(d + o * 0.75) * l * 0.16]], 0.0015, paper, 0.65); } }); }
      if (k % 7 === 6) { const l = 0.085, tip: Point = [p[0] + Math.cos(d + side * 0.8) * l, p[1] + Math.sin(d + side * 0.8) * l]; shapes.push(() => { s.line([p, tip], 0.0034, stem); s.dab(...tip, 0.027, 0.0185, d + side * 0.8, a, 1); }); }
    }
  }
  tiled(s, () => { for (const draw of shapes) draw(); }); quiet(s);
};

export const WALLPAPERS: Record<string, Painter> = { 'paper-plain': quiet, 'paper-stripe': stripe, 'paper-dot': dot, 'paper-grid': grid, 'paper-botanical': botanical };
