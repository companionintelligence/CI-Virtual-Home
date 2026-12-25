import { PlaneNoise } from '../noise';
import { atLight, blend, lightness, tone } from './color';
import { leaf } from './styles';
import type { Point, Sheet } from './sheet';

/** cut: knotted pile, brushed one way here and there. flat: weft-faced weave in ribs. loop: hand-tufted, plump. hide: short hair. */
export type Pile = 'cut' | 'flat' | 'loop' | 'hide';
export interface Rug { pile: Pile; paint(s: Sheet): void }

const box = (s: Sheet, i: number): Point[] => [[i, i], [s.w - i, i], [s.w - i, s.h - i], [i, s.h - i]];
/** A band that follows the rug's edge, from `inset` inward. */
function band(s: Sheet, inset: number, width: number, color: string): void {
  if (s.disc) s.line(s.round(s.w / 2, s.h / 2, s.w / 2 - inset - width / 2, { wobble: 0, points: 72 }), width * 1.02, color, 1, { closed: true });
  else { s.c.save(); s.c.lineJoin = 'miter'; s.line(box(s, inset + width / 2), width * 1.02, color, 1, { closed: true, sharp: true }); s.c.restore(); }
}
/** Places motifs along the edge at `inset`, about `step` apart and evenly, with one on every corner. */
function along(s: Sheet, inset: number, step: number, draw: (x: number, y: number, angle: number, i: number, corner: boolean) => void): void {
  if (s.disc) { const r = s.w / 2 - inset, n = Math.max(8, Math.round(2 * Math.PI * r / step / 2) * 2); for (let i = 0; i < n; i++) { const q = i / n * 2 * Math.PI; draw(s.w / 2 + Math.cos(q) * r, s.h / 2 + Math.sin(q) * r, q + Math.PI / 2, i, false); } return; }
  const c = box(s, inset); let i = 0;
  c.forEach((p, k) => { const q = c[(k + 1) % 4]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(2, Math.round(l / step / 2) * 2), a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (let j = 0; j < n; j++) draw(p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n, a, i++, j === 0); });
}
const diamond = (x: number, y: number, rx: number, ry: number): Point[] => [[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]];
/** A diamond whose sides climb in steps, as a flat weave has to. */
const stepped = (x: number, y: number, rx: number, ry: number, steps: number): Point[] => {
  const out: Point[] = [], quarter = (sx: number, sy: number, back: boolean): void => { const part: Point[] = []; for (let i = 0; i < steps; i++) part.push([x + sx * rx * i / steps, y + sy * ry * (1 - i / steps)], [x + sx * rx * (i + 1) / steps, y + sy * ry * (1 - i / steps)]); out.push(...(back ? part.reverse() : part)); };
  quarter(1, -1, false); quarter(1, 1, true); quarter(-1, 1, false); quarter(-1, -1, true);
  return out;
};
const inkOf = (s: Sheet): { base: string; c1: string; c2: string; c3: string; line: string; pale: string } => {
  const base = s.ink(0, '#e6dccb'), c1 = s.ink(1, '#8a5a44'), c2 = s.ink(2, '#4f6a6d'), c3 = s.ink(3, blend(c1, c2, 0.5)), darkest = [c1, c2, c3, base].sort((p, q) => lightness(p) - lightness(q))[0]!, lightest = [c1, c2, c3, base].sort((p, q) => lightness(q) - lightness(p))[0]!;
  return { base, c1, c2, c3, line: blend(atLight(darkest, Math.min(0.32, lightness(darkest))), '#2b211c', 0.4), pale: blend(lightest, '#f3ead9', 0.45) };
};

/** A small woven flower: petals about a heart, sized `r`. */
function floret(s: Sheet, x: number, y: number, r: number, petals: number, color: string, heart: string, ring?: string): void {
  if (ring) s.dot(x, y, r * 1.22, ring);
  for (let i = 0; i < petals; i++) { const q = i / petals * 2 * Math.PI + 0.3; s.dab(x + Math.cos(q) * r * 0.58, y + Math.sin(q) * r * 0.58, r * 0.92, r * 0.62, q, color, 1); }
  s.dot(x, y, r * 0.34, heart);
}
/** A closed outline with `lobes` rounded lobes, longer one way than the other. */
const lobed = (s: Sheet, x: number, y: number, rx: number, ry: number, lobes: number, deep: number): Point[] => s.times(lobes * 10, (i): Point => { const q = i / (lobes * 10) * 2 * Math.PI, k = 1 - deep * (1 - Math.abs(Math.sin(q * lobes / 2)) ** 0.62); return [x + Math.cos(q) * rx * k, y + Math.sin(q) * ry * k]; });

const medallion = (s: Sheet): void => {
  const { base, c1, c2, c3, line, pale } = inkOf(s), { w, h } = s, x = w / 2, y = h / 2, tall = h > w, field = blend(base, pale, 0.12), deep = lightness(c1) < 0.62 ? c1 : tone(c1, -0.16);
  s.fill(field);
  const inner = 0.215, L = tall ? h : w, S = tall ? w : h, place = (u: number, v: number): Point => (tall ? [x + v, y + u] : [x + u, y + v]);
  // Vines wander over the field, a flower wherever they turn.
  for (let i = -9; i <= 9; i++) for (let j = -6; j <= 6; j++) {
    const px = x + (i + (j % 2 ? 0.5 : 0)) * 0.108, py = y + j * 0.096; if (px < 0.12 || px > w - 0.12 || py < 0.12 || py > h - 0.12) continue;
    const k = (i * 3 + j * 5 + 90) % 4; for (const o of [-1, 1]) s.line([[px, py], [px + o * 0.027, py - 0.02], [px + o * 0.054, py + 0.004], [px + o * 0.054, py + 0.048]], 0.0048, blend(c2, field, 0.25), 1);
    for (const o of [-1, 1]) { const { outline } = leaf(px + o * 0.012, py - 0.006, o > 0 ? -0.9 : Math.PI + 0.9, 0.037, 0.016, { steps: 5 }); s.shape(outline, blend(c2, field, 0.15)); }
    floret(s, px, py, k === 0 ? 0.0215 : 0.0165, k === 0 ? 6 : 5, [c1, c3, c2, blend(c1, c3, 0.5)][k]!, pale, k === 0 ? line : undefined);
  }
  if (!s.disc) for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) {
    const cx = sx ? w : 0, cy = sy ? h : 0, q0 = Math.atan2(sy ? -1 : 1, sx ? -1 : 1), r = 0.47, arc = (k: number): Point[] => [[cx, cy], ...s.times(50, (_, t): Point => { const q = q0 + (t - 0.5) * Math.PI / 2, d = r * k * (1 - 0.13 * (1 - Math.abs(Math.sin(t * Math.PI * 5)) ** 0.6)) * (tall === Math.abs(Math.sin(q)) > 0.707 ? 1.12 : 0.98); return [cx + Math.cos(q) * d, cy + Math.sin(q) * d]; })];
    s.shape(arc(1.05), line, 1, true); s.shape(arc(1.02), c3, 1, true); s.shape(arc(0.965), deep, 1, true);
    for (const [d, o, k] of [[0.32, 0, 0.03], [0.385, 0.42, 0.017], [0.385, -0.42, 0.017], [0.27, 0.35, 0.015], [0.27, -0.35, 0.015]] as const) floret(s, cx + Math.cos(q0 + o) * d, cy + Math.sin(q0 + o) * d, k, k > 0.02 ? 8 : 5, k > 0.02 ? pale : c3, k > 0.02 ? c2 : pale);
  }
  const rx = Math.min(L * 0.27, S * 0.42), ry = S * 0.27, at = (k: number, lobes = 16, d = 0.11): Point[] => (tall ? lobed(s, x, y, ry * k, rx * k, lobes, d) : lobed(s, x, y, rx * k, ry * k, lobes, d));
  for (const o of [-1, 1]) { const [px, py] = place(o * rx * 1.2, 0); s.line([place(o * rx * 0.95, 0), place(o * rx * 1.33, 0)], 0.017, line); for (const [k, color] of [[0.062, line], [0.055, c3], [0.04, deep]] as const) s.shape(lobed(s, px, py, k * (tall ? 0.72 : 1), k * (tall ? 1 : 0.72), 8, 0.2), color, 1, true); floret(s, px, py, 0.017, 6, pale, c1); }
  for (const [k, color] of [[1.06, line], [1.03, pale], [0.985, line], [0.965, deep], [0.7, line], [0.68, c3], [0.56, line], [0.54, field], [0.33, line], [0.31, deep]] as const) s.shape(at(k), color, 1, true);
  for (let i = 0; i < 16; i++) { const q = (i + 0.5) / 16 * 2 * Math.PI, [ax, ay] = tall ? [ry, rx] : [rx, ry]; floret(s, x + Math.cos(q) * ax * 0.79, y + Math.sin(q) * ay * 0.79, i % 2 ? 0.0185 : 0.0145, 5, i % 2 ? pale : c3, i % 2 ? c1 : pale); if (i % 2 === 0) floret(s, x + Math.cos(q) * ax * 0.435, y + Math.sin(q) * ay * 0.435, 0.0165, 6, c1, pale, line); }
  floret(s, x, y, 0.047, 10, pale, c2); floret(s, x, y, 0.025, 8, c3, pale);
  if (s.disc) band(s, 0, inner * 0.78, deep);
  for (const [i, k, color] of [[0, 0.019, line], [0.017, 0.014, c3], [0.031, 0.005, line], [0.036, 0.094, deep], [0.13, 0.005, line], [0.135, 0.017, pale], [0.152, 0.005, line]] as const) band(s, i, k, color);
  along(s, 0.143, 0.022, (px, py, _, i) => { s.dot(px, py, 0.0052, i % 2 ? c1 : c2); });
  along(s, 0.083, 0.105, (px, py, q, i) => { const cos = Math.cos(q), sin = Math.sin(q), P = (u: number, v: number): Point => [px + cos * u - sin * v, py + sin * u + cos * v], o = i % 2 ? 1 : -1; s.line([P(0, o * 0.006), P(0.026, o * 0.03), P(0.052, 0), P(0.078, -o * 0.03), P(0.105, -o * 0.006)], 0.0052, c3); for (const [u, v, turn] of [[0.035, o * 0.018, 0.9 * o], [0.07, -o * 0.018, -2.2 * o]] as const) { const { outline } = leaf(...P(u, v), q + turn, 0.034, 0.014, { steps: 5 }); s.shape(outline, blend(c2, pale, 0.3)); } floret(s, px, py, i % 2 ? 0.0225 : 0.0305, i % 2 ? 6 : 8, i % 2 ? c3 : pale, i % 2 ? pale : c1, i % 2 ? undefined : line); });
};

const kilim = (s: Sheet): void => {
  const { base, c1, c2, c3, line, pale } = inkOf(s), { w, h } = s, rows = Math.max(3, Math.round(h * 4.5)), tall = h / rows, across = Math.max(3, Math.round(w * 3)), wide = w / across, set = [c1, c2, c3, blend(c1, line, 0.35)];
  s.fill(base);
  for (let j = 0; j < rows; j++) {
    const y0 = j * tall, y = y0 + tall / 2, ground = j % 2 ? blend(base, pale, 0.4) : tone(base, -0.05), one = set[j % 4]!, two = set[(j + 1) % 4]!, three = set[(j + 2) % 4]!;
    s.shape([[0, y0], [w, y0], [w, y0 + tall], [0, y0 + tall]], ground, 1, true);
    if (j % 3 === 2) {
      // A row of hooked zigzags between the diamonds.
      for (let k = 0; k < 4; k++) { const n = across * 4, up = (i: number): number => (i % 2 ? 0.2 : -0.2) * tall; s.c.lineJoin = 'miter'; s.line(s.times(n + 3, (i): Point => [(i - 1) * w / n, y + up(i) + (k - 1.5) * tall * 0.15]), tall * 0.075, [one, line, two, three][k]!, 1, { sharp: true }); }
    } else for (let i = -1; i <= across; i++) { const x = (i + (j % 2 ? 1 : 0.5)) * wide; for (const [k, color] of [[1, line], [0.93, one], [0.66, pale], [0.56, two], [0.3, line], [0.22, three]] as const) s.shape(stepped(x, y, wide * 0.5 * k, tall * 0.37 * k, k > 0.5 ? 7 : 4), color, 1, true); for (const o of [-1, 1]) s.shape(stepped(x + wide / 2, y + o * tall * 0.29, wide * 0.095, tall * 0.09, 3), three, 1, true); }
    for (const [t, k, color] of [[0, 0.02, line], [0.02, 0.05, two], [0.07, 0.02, pale]] as const) for (const flip of [0, 1]) s.shape([[0, y0 + (flip ? tall * (1 - t - k) : tall * t)], [w, y0 + (flip ? tall * (1 - t - k) : tall * t)], [w, y0 + (flip ? tall * (1 - t) : tall * (t + k))], [0, y0 + (flip ? tall * (1 - t) : tall * (t + k))]], color, 1, true);
    for (let i = 0; i < across * 6; i++) { const x = (i + 0.5) * w / across / 6, r = w / across / 13; for (const flip of [0, 1]) { const yy = flip ? y0 + tall * 0.91 : y0 + tall * 0.09; s.shape([[x - r, yy], [x + r, yy], [x, yy + (flip ? -1 : 1) * r * 1.5]], i % 2 ? one : line, 1, true); } }
  }
  for (const [i, k, color] of [[0, 0.032, c1], [0.032, 0.007, line]] as const) band(s, i, k, color);
};

/** Lines a weaver draws by eye: nearly straight, never quite. */
const drawn = (s: Sheet, from: Point, to: Point, width: number, color: string, sway = 0.011): void => { const n = 9, o = s.random() * 90, dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy) || 1; s.line(s.times(n + 1, (_, t): Point => { const k = (s.noise.fbm(o + t * l * 4, o, 2) - 0.5) * 2 * sway; return [from[0] + dx * t - dy / l * k, from[1] + dy * t + dx / l * k]; }), width, color); };

const trellis = (s: Sheet): void => {
  const { base, c1, c2, c3 } = inkOf(s), { w, h } = s, n = Math.max(2, Math.round(w * 2.6)), rx = w / n / 2, m = Math.max(2, Math.round(h / (rx * 2.7))), ry = h / m / 2, ink = lightness(base) > 0.6 && lightness(c1) > 0.66 ? tone(c1, -0.22) : c1;
  s.fill(base);
  for (let i = -m - 1; i <= n + m + 1; i++) for (const side of [-1, 1]) {
    const x = side > 0 ? (i - m) * rx * 2 : i * rx * 2 + (0), from: Point = [x, 0], to: Point = [x + side * m * rx * 2, h]; drawn(s, from, to, 0.0175, ink); drawn(s, [from[0] + 0.036, 0], [to[0] + 0.036, h], 0.0068, blend(ink, base, 0.3));
  }
  for (let j = 0; j <= 2 * m; j++) for (let i = 0; i <= n; i++) {
    const x = (i + (j % 2 ? 0 : 0.5)) * rx * 2 + 0.018, y = j * ry, kind = Math.floor(s.random() * 6), k = rx * 0.27, color = s.pick([ink, c2, c3]);
    if (kind === 0) { drawn(s, [x - k, y - k], [x + k, y + k], 0.0095, color); drawn(s, [x + k, y - k], [x - k, y + k], 0.0095, color); }
    else if (kind === 1) for (const q of [0.95, 0.5]) s.line(diamond(x, y, k * q, k * 1.3 * q), 0.0095, color, 1, { closed: true, sharp: true });
    else if (kind === 2) for (const o of [-1, 0, 1]) s.shape(diamond(x, y + o * k * 0.95, k * 0.3, k * 0.36), color, 1, true);
    else if (kind === 3) for (const o of [-1, 0, 1]) drawn(s, [x - k, y + o * k * 0.6], [x + k, y + o * k * 0.6], 0.0085, color);
  }
};

const play = (s: Sheet): void => {
  const { base, c1, c2, c3, pale } = inkOf(s), { w, h } = s, grass = blend(base, '#a9b77a', 0.45), road = '#6f7478', white = '#efeadb', wood = '#9a6b45', roofs = [c1, c2, c3, '#d59a4a'];
  s.fill(grass);
  for (let i = 0; i < 40; i++) s.shape(s.round(w * s.random(), h * s.random(), s.between(0.03, 0.08), { wobble: 0.3 }), tone(grass, s.about(0.03)), 0.6);
  band(s, 0, 0.03, c1); band(s, 0.03, 0.01, pale);
  const m = 0.175, mx = w * 0.56, loop: Point[] = [[m + 0.1, m], [w - m - 0.1, m], [w - m, m + 0.1], [w - m, h - m - 0.1], [w - m - 0.1, h - m], [m + 0.1, h - m], [m, h - m - 0.1], [m, m + 0.1]], cross: Point[] = [[mx, m], [mx - 0.03, h * 0.36], [mx + 0.03, h * 0.64], [mx, h - m]];
  for (const [k, color] of [[0.128, white], [0.113, road]] as const) { s.line(loop, k, color, 1, { closed: true }); s.line(cross, k, color); }
  s.c.save(); s.c.setLineDash([0.036, 0.03]); s.line(loop, 0.0072, white, 1, { closed: true }); s.line(cross.slice(0), 0.0072, white); s.c.restore();
  for (const [x, y, upright] of [[mx - 0.13, m, true], [w - m, h * 0.5, false], [mx + 0.13, h - m, true], [m, h * 0.42, false]] as const) for (let k = -2; k < 3; k++) s.shape(upright ? [[x - 0.03, y + k * 0.021 - 0.0055], [x + 0.03, y + k * 0.021 - 0.0055], [x + 0.03, y + k * 0.021 + 0.0055], [x - 0.03, y + k * 0.021 + 0.0055]] : [[x + k * 0.021 - 0.0055, y - 0.03], [x + k * 0.021 + 0.0055, y - 0.03], [x + k * 0.021 + 0.0055, y + 0.03], [x + k * 0.021 - 0.0055, y + 0.03]], white, 1, true);
  const house = (x: number, y: number, k: number, i: number): void => { s.shape([[x - k, y], [x - k, y - k * 1.1], [x + k, y - k * 1.1], [x + k, y]], i % 2 ? pale : '#e8d3ac', 1, true); s.shape([[x - k * 1.25, y - k * 1.05], [x, y - k * 2.05], [x + k * 1.25, y - k * 1.05]], roofs[i % 4]!, 1, true); s.shape([[x - k * 0.24, y], [x - k * 0.24, y - k * 0.62], [x + k * 0.24, y - k * 0.62], [x + k * 0.24, y]], wood, 1, true); for (const o of [-0.62, 0.62]) s.shape([[x + (o - 0.18) * k, y - k * 0.5], [x + (o - 0.18) * k, y - k * 0.86], [x + (o + 0.18) * k, y - k * 0.86], [x + (o + 0.18) * k, y - k * 0.5]], '#9cc3cf', 1, true); };
  const tree = (x: number, y: number, k: number): void => { s.line([[x, y], [x, y - k]], k * 0.3, wood); s.dot(x, y - k * 1.55, k * 0.82, '#6d8f4e'); s.dot(x - k * 0.24, y - k * 1.8, k * 0.3, '#86a862'); };
  // A pond with ducks, a hopscotch, a row of houses and a few cars.
  const px = (m + mx) / 2 - 0.02, py = h * 0.5; s.shape(s.round(px, py + 0.07, Math.min(0.17, (mx - m) * 0.3), { ry: 0.085, wobble: 0.14 }), blend(c2, '#7fb4c4', 0.7)); s.line(s.round(px, py + 0.07, Math.min(0.14, (mx - m) * 0.25), { ry: 0.062, wobble: 0.1 }), 0.005, white, 0.7, { closed: true }); for (const o of [-0.05, 0.045]) { s.dab(px + o, py + 0.07, 0.036, 0.022, 0, '#f4f0e4', 1); s.dot(px + o + 0.014, py + 0.056, 0.0095, '#f4f0e4'); s.dab(px + o + 0.026, py + 0.057, 0.011, 0.006, 0, '#e3a03c', 1); }
  house(px - 0.09, py - 0.045, 0.042, 0); house(px + 0.075, py - 0.05, 0.048, 1); tree(px - 0.005, py - 0.05, 0.032);
  const qx = (mx + w - m) / 2 + 0.005, q = Math.min(0.066, (w - m - mx) * 0.17); [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [-0.5, 4], [0.5, 4]].forEach(([u, v], i) => { const x = qx + u! * q, y = h * 0.69 - v! * q; s.shape([[x - q / 2, y - q / 2], [x + q / 2, y - q / 2], [x + q / 2, y + q / 2], [x - q / 2, y + q / 2]], white, 1, true); s.shape([[x - q * 0.43, y - q * 0.43], [x + q * 0.43, y - q * 0.43], [x + q * 0.43, y + q * 0.43], [x - q * 0.43, y + q * 0.43]], [c1, c2, c3][i % 3]!, 1, true); });
  const car = (x: number, y: number, turn: number, color: string): void => { s.c.save(); s.c.translate(x, y); s.c.rotate(turn); s.shape([[-0.034, -0.016], [0.034, -0.016], [0.036, 0], [0.034, 0.016], [-0.034, 0.016]], color); s.shape([[-0.016, -0.0125], [0.012, -0.0125], [0.012, 0.0125], [-0.016, 0.0125]], '#cfe0e4', 1, true); s.shape([[-0.009, -0.0125], [0.005, -0.0125], [0.005, 0.0125], [-0.009, 0.0125]], tone(color, 0.06), 1, true); s.c.restore(); }; car(w * 0.36, m + 0.027, 0, c1); car(w - m + 0.027, h * 0.32, 1.57, '#d59a4a'); car(w * 0.3, h - m - 0.027, 3.14, c2); car(mx + 0.045, h * 0.66, 1.5, c3);
  for (const [x, y] of [[0.075, 0.1], [0.075, h * 0.6], [w - 0.075, h * 0.3], [w - 0.08, h * 0.82], [w * 0.3, h - 0.045], [w * 0.72, 0.095], [w * 0.88, 0.1], [w * 0.62, h - 0.045], [qx - 0.13, h * 0.4], [qx + 0.12, h * 0.75]] as const) tree(x, y, 0.025);
};

const organic = (s: Sheet): void => {
  const { base, c1, c2, c3, line, pale } = inkOf(s), { w, h } = s, blob = (x: number, y: number, r: number, ry: number, wild: number, color: string): Point[] => { const o = s.random() * 6, turn = s.about(1), n = 7, out = s.times(n, (i): Point => { const q = o + i / n * 2 * Math.PI, k = 1 + s.about(wild), u = Math.cos(q) * r * k, v = Math.sin(q) * ry * k; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]; }); s.shape(out, color); return out; };
  s.fill(base); const flip = s.random() < 0.5, X = (t: number): number => w * (flip ? 1 - t : t);
  blob(X(0.74), h * 0.26, 0.5, 0.36, 0.28, blend(base, c2, 0.24)); const a = blob(X(0.27), h * 0.36, 0.33, 0.27, 0.25, c1), b = blob(X(0.45), h * 0.68, 0.36, 0.2, 0.3, blend(c2, base, 0.08)); s.inside(a, () => { s.shape(b, blend(c1, c2, 0.55)); }); blob(X(0.82), h * 0.74, 0.17, 0.23, 0.3, c3); blob(X(0.66), h * 0.2, 0.12, 0.09, 0.3, pale);
  for (let k = 0; k < 4; k++) s.line([[X(-0.05), h * (0.83 + k * 0.034)], [X(0.22), h * (0.76 + k * 0.034)], [X(0.4), h * (0.92 + k * 0.03)], [X(0.72), h * (0.88 + k * 0.034)], [X(1.05), h * (0.98 + k * 0.034)]], 0.0092, line); s.line(s.round(X(0.78), h * 0.42, 0.13, { ry: 0.12, wobble: 0.06 }), 0.021, c1, 1, { closed: true });
};

const hide = (s: Sheet): void => {
  const { base, c3 } = inkOf(s), { w, h } = s, ground = blend(base, '#f2e9da', 0.55), dark = blend(atLight(c3, 0.32, 0.8), '#3a281d', 0.55), tall = h >= w;
  s.fill(ground);
  // Patches come in rough pairs either side of the spine, their edges broken up by the hair.
  const rims: Point[][] = [], hairs = (x: number, y: number): number => (tall ? Math.PI / 2 + (x / w - 0.5) * 1.5 : (y / h - 0.5) * 1.5), patch = (x: number, y: number, r: number): void => {
    const o = s.random() * 9, turn = s.about(1.2), n = r > 0.04 ? 72 : 20;
    rims.push(s.times(n, (i): Point => { const q = i / n * 2 * Math.PI, k = r * (0.62 + 0.8 * s.noise.fbm(o + Math.cos(q) * 1.4, o + Math.sin(q) * 1.4, 4)), u = Math.cos(q) * k * 1.25, v = Math.sin(q) * k * 0.85; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]; }));
  }, within = (rim: readonly Point[], x: number, y: number): boolean => rim.reduce((odd, [ax, ay], i) => { const [bx, by] = rim[(i + 1) % rim.length]!; return (ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay) ? !odd : odd; }, false);
  for (let i = 0; i < 6; i++) { const u = (i + s.between(0.25, 0.75)) / 6, v = s.between(0.12, 0.34), r = s.between(0.075, 0.19); for (const o of [-1, 1]) if (s.random() < 0.86) { const p = u + s.about(0.05), q = 0.5 + o * (v + s.about(0.06)); patch(tall ? w * q : w * p, tall ? h * p : h * q, r * s.between(0.75, 1.15)); } }
  for (let i = 0; i < 26; i++) patch(w * s.random(), h * s.random(), s.between(0.008, 0.026));
  for (const rim of rims) s.shape(rim, dark, 1, true);
  for (const rim of rims) for (const [px, py] of rim) if (!rims.some((other) => other !== rim && within(other, px, py))) for (let k = 0, near = rim.length > 20 ? 1 : 0.4; k < 9 * near; k++) {
    const qx = px + s.about(0.007 * near), qy = py + s.about(0.007 * near), l = s.between(0.004, 0.011) * (near + 1) / 2, q = hairs(px, py) + s.about(0.7); s.line([[qx, qy], [qx + Math.cos(q) * l, qy + Math.sin(q) * l]], 0.0022, s.random() < 0.55 ? dark : ground, 0.55);
  }
  const spine = (t: number, o: number): Point => (tall ? [w / 2 + o + 0.02 * Math.sin(t * 4), h * t] : [w * t, h / 2 + o + 0.02 * Math.sin(t * 4)]); for (let i = 0; i < 900; i++) { const t = s.random(), p = spine(t, s.about(0.05)); const q = hairs(...p) + s.about(0.4); s.line([p, [p[0] + Math.cos(q) * 0.014, p[1] + Math.sin(q) * 0.014]], 0.0024, tone(ground, -0.05), 0.35); }
};

export const RUGS: Record<string, Rug> = {
  'rug-solid': { pile: 'cut', paint(s) { const { base } = inkOf(s); s.fill(base); band(s, 0, 0.012, tone(base, -0.06)); } },
  'rug-border': { pile: 'cut', paint(s) {
    const { base, c1, c2, line } = inkOf(s), step = 0.05; s.fill(base);
    for (let x = -s.h; x < s.w + s.h; x += step) for (const o of [-1, 1]) s.line([[x, 0], [x + o * s.h * 0.5, s.h]], 0.0052, tone(base, lightness(base) > 0.5 ? -0.032 : 0.04), 0.8);
    band(s, 0, 0.17, base); for (const [i, k, color] of [[0, 0.01, line], [0.01, 0.062, c1], [0.084, 0.013, c2], [0.128, 0.022, c1], [0.156, 0.006, c2]] as const) band(s, i, k, color);
    along(s, 0.041, 0.05, (x, y, q) => { s.c.save(); s.c.translate(x, y); s.c.rotate(q); s.line([[-0.011, 0.013], [0, -0.013], [0.011, 0.013]], 0.0055, blend(base, c1, 0.22), 1, { sharp: true }); s.c.restore(); });
  } },
  'rug-stripe': { pile: 'flat', paint(s) {
    const { base, c1, c2, c3, line } = inkOf(s), half: [number, string][] = [[5, base], [2, c1], [0.7, base], [0.7, c1], [4, base], [0.7, c2], [1.6, base], [3.4, c2], [1.6, base], [0.7, c2], [3, base], [1, c3], [0.7, line], [1, c3], [3, base], [0.6, c1]], repeats = Math.max(1, Math.round(s.h * 1.05)), run = [...half, ...[...half].reverse()], unit = s.h / repeats / run.reduce((n, [k]) => n + k, 0); s.fill(base);
    let y = 0; for (let r = 0; r < repeats; r++) for (const [k, color] of run) { if (color !== base) s.shape([[-0.02, y], [s.w + 0.02, y], [s.w + 0.02, y + k * unit], [-0.02, y + k * unit]], color, 1, true); y += k * unit; }
    for (const x of [0, s.w - 0.01]) s.shape([[x, 0], [x + 0.01, 0], [x + 0.01, s.h], [x, s.h]], c1, 0.6, true);
  } },
  'rug-check': { pile: 'flat', paint(s) {
    const { base, c1, c2 } = inkOf(s), n = Math.max(3, Math.round(s.w * 5)), m = Math.max(3, Math.round(s.h * 5)), cw = s.w / n, ch = s.h / m, half = blend(base, c1, 0.52); s.fill(base);
    for (let i = 0; i < n; i++) s.shape([[(i + 0.25) * cw, 0], [(i + 0.75) * cw, 0], [(i + 0.75) * cw, s.h], [(i + 0.25) * cw, s.h]], half, 1, true);
    for (let j = 0; j < m; j++) { s.shape([[0, (j + 0.25) * ch], [s.w, (j + 0.25) * ch], [s.w, (j + 0.75) * ch], [0, (j + 0.75) * ch]], half, 1, true); for (let i = 0; i < n; i++) s.shape([[(i + 0.25) * cw, (j + 0.25) * ch], [(i + 0.75) * cw, (j + 0.25) * ch], [(i + 0.75) * cw, (j + 0.75) * ch], [(i + 0.25) * cw, (j + 0.75) * ch]], tone(c1, -0.03), 1, true); }
    for (let i = 0; i <= n; i++) s.line([[i * cw, 0], [i * cw, s.h]], 0.0062, c2, 0.85); for (let j = 0; j <= m; j++) s.line([[0, j * ch], [s.w, j * ch]], 0.0062, c2, 0.85); band(s, 0, 0.022, c1);
  } },
  'rug-diamond': { pile: 'loop', paint: trellis }, 'rug-kilim': { pile: 'flat', paint: kilim }, 'rug-medallion': { pile: 'cut', paint: medallion },
  'rug-dots': { pile: 'loop', paint(s) {
    const { base, c1, c2 } = inkOf(s), n = Math.max(3, Math.round(s.w * 5.5)), m = Math.max(3, Math.round(s.h * 6)); s.fill(base);
    for (let i = 0; i <= n; i++) for (let j = -1; j <= m; j++) { const x = (i + 0.0) * s.w / n + s.about(0.007), y = (j + (i % 2 ? 1 : 0.5)) * s.h / m + s.about(0.007); s.shape(s.round(x, y, s.between(0.029, 0.036), { ry: s.between(0.028, 0.036), wobble: 0.08 }), s.random() < 0.12 ? c2 : c1); }
  } },
  'rug-play': { pile: 'loop', paint: play }, 'rug-abstract': { pile: 'loop', paint: organic },
  'rug-flatweave': { pile: 'flat', paint(s) {
    const { base, c1, c2, c3, pale } = inkOf(s), { w, h } = s, tall = h > w, L = tall ? h : w, S = tall ? w : h, R = (u0: number, v0: number, u1: number, v1: number): Point[] => (tall ? [[v0, u0], [v1, u0], [v1, u1], [v0, u1]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]), bar = (u: number, k: number, color: string): void => { for (const x of [u, L - u - k]) s.shape(R(x, 0, x + k, S), color, 1, true); }; s.fill(base);
    for (const [u, k, color] of [[0, 0.045, c1], [0.058, 0.012, c2], [0.084, 0.078, c2], [0.176, 0.012, c1], [0.2, 0.008, c3]] as const) bar(u, k, color);
    const n = Math.round(S / 0.085); for (let i = 0; i < n; i++) for (const u of [0.123, L - 0.123]) { const [x, y] = tall ? [(i + 0.5) * S / n, u] : [u, (i + 0.5) * S / n]; s.shape(stepped(x, y, 0.031, 0.031, 3), pale, 1, true); s.shape(stepped(x, y, 0.013, 0.013, 2), c1, 1, true); }
    for (const [d, k, color] of [[-0.05, 0.1, c2], [-0.085, 0.012, c1], [0.073, 0.012, c1]] as const) s.shape(R(L / 2 + d, 0, L / 2 + d + k, S), color, 1, true); for (let i = 0; i < n; i++) { const [x, y] = tall ? [(i + 0.5) * S / n, L / 2] : [L / 2, (i + 0.5) * S / n]; s.shape(stepped(x, y, 0.034, 0.034, 4), pale, 1, true); s.shape(stepped(x, y, 0.017, 0.017, 2), c3, 1, true); }
    const rows = Math.max(1, Math.round((L / 2 - 0.33) / 0.1)); for (let r = 0; r < rows; r++) for (let i = 0; i <= n; i++) for (const o of [-1, 1]) { const u = L / 2 + o * (0.13 + (r + 0.5) * (L / 2 - 0.35) / rows), v = (i + (r % 2 ? 0.5 : 0)) * S / n, k = 0.0125, [x, y] = tall ? [v, u] : [u, v]; s.shape([[x - k, y - k / 3], [x + k, y - k / 3], [x + k, y + k / 3], [x - k, y + k / 3]], c1, 0.9, true); s.shape([[x - k / 3, y - k], [x + k / 3, y - k], [x + k / 3, y + k], [x - k / 3, y + k]], c1, 0.9, true); }
  } },
  'rug-hide': { pile: 'hide', paint: hide },
};

/** Knots along a rug's shorter side, and how far each keeps to one color: a flat weave steps from thread to thread, while the yarn of a pile leans over its neighbors and blurs the line. */
const KNOTS: Record<Pile, readonly [number, number]> = { cut: [290, 0.55], flat: [250, 1], loop: [210, 0.35], hide: [1, 1] };

/** Ties the drawing into a rug, knot by knot, with yarn that varies from row to row and pile that leans one way or the other. Turns the picture the right way up. */
export function weave(from: Uint8ClampedArray, out: Uint8ClampedArray, size: number, w: number, h: number, pile: Pile, seed: number): void {
  const noise = new PlaneNoise(seed + 77), kx = w / size, ky = h / size, [n, hold] = KNOTS[pile], wide = pile === 'flat' ? 2.6 : 1, plump = pile === 'loop' ? 0.13 : pile === 'flat' ? 0.1 : 0.055;
  // Slow unevenness on a coarse grid, read back smoothly.
  const G = 64, slow = new Float32Array((G + 1) * (G + 1)); for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const x = i / G * w, y = j / G * h; slow[j * (G + 1) + i] = (noise.fbm(x * 3.2, y * 3.2, 3) - 0.5) * 0.11 + (noise.fbm(x * 11, y * 11 + 40, 2) - 0.5) * 0.07; }
  const rows = Math.ceil(h * n) + 1, dye = Float32Array.from({ length: rows }, (_, j) => (noise.fbm(j / n * 7, 9.5, 3) - 0.5) * 0.12 + (noise.value(j * 0.37, 71) - 0.5) * 0.05), hash = (i: number, j: number): number => { let k = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(seed + 1, 1274126177); k = Math.imul(k ^ (k >>> 13), 1103515245); return ((k ^ (k >>> 16)) >>> 0) / 4294967296; };
  for (let y = 0; y < size; y++) {
    const row = (size - 1 - y) * size * 4, py = (y + 0.5) * ky, gy = y / size * G, g0 = Math.floor(gy), gt = gy - g0;
    for (let x = 0; x < size; x++) {
      const px = (x + 0.5) * kx, gx = x / size * G, h0 = Math.floor(gx), ht = gx - h0, a = g0 * (G + 1) + h0, soft = (slow[a]! * (1 - ht) + slow[a + 1]! * ht) * (1 - gt) + (slow[a + G + 1]! * (1 - ht) + slow[a + G + 2]! * ht) * gt, o = row + x * 4;
      let light = 1 + soft, source: number;
      if (pile === 'hide') { const along = (px / w - 0.5) * 1.5, u = px * Math.cos(along) + py * Math.sin(along), v = -px * Math.sin(along) + py * Math.cos(along), tall = h >= w; light += (noise.value((tall ? px - py * along * 0.4 : py - px * (py / h - 0.5) * 0.6) * 560, (tall ? v + u * 0.02 : px) * 95) - 0.5) * 0.07; source = (y * size + x) * 4; }
      else {
        const j = Math.floor(py * n), shift = pile === 'flat' ? (j % 2) * 0.5 : pile === 'loop' ? hash(j, 5) : 0, i = Math.floor(px * n / wide + shift), u = px * n / wide + shift - i - 0.5, v = py * n - j - 0.5, cx = Math.min(size - 1, Math.max(0, Math.floor((px + ((i + 0.5 - shift) * wide / n - px) * hold) / kx))), cy = Math.min(size - 1, Math.floor((py + ((j + 0.5) / n - py) * hold) / ky));
        light += dye[Math.min(rows - 1, j)]! + (hash(i, j) - 0.5) * (pile === 'loop' ? 0.17 : 0.12) + plump * (0.55 - 4 * (pile === 'flat' ? v * v : (u * u + v * v) * 0.8));
        source = (cy * size + cx) * 4;
      }
      out[o] = from[source]! * light; out[o + 1] = from[source + 1]! * light; out[o + 2] = from[source + 2]! * light * (1 - soft * 0.12); out[o + 3] = 255;
    }
  }
}
