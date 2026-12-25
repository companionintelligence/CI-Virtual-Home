import { blend, css, tone } from '../color';
import type { Layout } from '../layouts';
import type { Point, Sheet } from '../sheet';

/** Paints what a photograph shows, 1.5 wide and 1 high. */
export type Shot = (s: Sheet) => void;
type Two = readonly [string, string];

export const box = (x: number, y: number, w: number, h: number): Point[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** A soft spot of light or shade. */
function spot({ c }: Sheet, x: number, y: number, rx: number, ry: number, color: string, alpha = 1): void {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  [1, 0.5, 0].forEach((k, i) => { g.addColorStop(i / 2, css(color, alpha * k)); });
  c.save(); c.translate(x, y); c.scale(rx, ry); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}
/** The sky down to `y`, and what lies under it from there. */
const sky = (s: Sheet, y: number, ...tones: readonly string[]): void => { s.fill(s.fade([0, 0], [0, y], ...tones)); };
const land = (s: Sheet, y: number, ...tones: readonly string[]): void => { s.shape(box(-0.1, y, s.w + 0.2, 1.2 - y), s.fade([0, y], [0, 1], ...tones), 1, true); };
/** All under a wavering line: a far shore, hills, a hedge. */
const ridge = (s: Sheet, y: number, high: number, rough: number, color: string, alpha = 1): void => { s.shape([[-0.1, 1.2], ...s.times(48, (_, t): Point => [t * (s.w + 0.2) - 0.1, y - high * s.noise.fbm(t * rough + 9 * high, 40 * y, 3)]), [s.w + 0.1, 1.2]], color, alpha, true); };
/** Dabs all over a strip, larger toward the viewer: grass, ripples, sand. */
function strewn(s: Sheet, n: number, [y0, y1]: readonly [number, number], colors: readonly string[], long: number, wide: number, turn = 0, alpha = 0.6): void {
  for (let i = 0; i < n; i++) { const t = s.random(), k = 0.2 + 0.8 * t; s.dab(s.random() * s.w, y0 + (y1 - y0) * t, long * k, wide * k, turn + s.about(0.3), s.pick(colors), alpha); }
}
/** Leaves or petals crowded into an oval, dark below and light above. */
function clump(s: Sheet, n: number, [x, y]: Point, rx: number, ry: number, dark: string, light: string, size: number): void {
  for (let i = 0; i < n; i++) { const a = s.random() * 7, r = Math.sqrt(s.random()), v = Math.sin(a) * r; s.dab(x + Math.cos(a) * r * rx, y + v * ry, size * s.between(0.7, 1.3), size * 0.6, s.random() * 3, blend(dark, light, Math.min(1, Math.max(0, 0.5 - v * 0.5 + s.about(0.35)))), 0.9); }
}
const grass = (s: Sheet, y: number, far = '#8fa86a', near = '#5d7f42'): void => { land(s, y, far, near); strewn(s, 260, [y, 1.02], [tone(near, 0.07), tone(near, -0.07), far], 0.05, 0.008, 1.5, 0.5); };
const sand = (s: Sheet, y: number): void => { land(s, y, '#e6d8b8', '#d3bd92'); strewn(s, 160, [y, 1.02], ['#c4ab7c', '#efe4ca'], 0.12, 0.012, 0, 0.35); };
const water = (s: Sheet, y: number, [far, near]: Two): void => { land(s, y, far, near); strewn(s, 150, [y, 1.02], [tone(far, 0.05), tone(near, -0.05), tone(far, 0.12)], 0.22, 0.009, 0, 0.4); };

const fog: Shot = (s) => { sky(s, 0.5, '#b7c3c9', '#e3e7e5'); ridge(s, 0.52, 0.34, 5, '#a9b7bc', 0.6); ridge(s, 0.52, 0.19, 11, '#73868d', 0.75); water(s, 0.5, ['#cbd4d6', '#8295a0']); spot(s, 1, 0.56, 0.7, 0.12, '#71848b', 0.5); spot(s, 0.6, 0.49, 1.2, 0.09, '#eef0ee', 0.95); };
/** Planks running out over water, narrower toward the horizon. */
const jetty = (plank: string, above: Two, below: Two, wet = 0): Shot => (s) => {
  const at = (k: number): [number, number, number] => { const q = 1 / (1 + k * 0.3); return [0.98 - 0.3 * q, 0.44 + 0.66 * q, 0.4 * q]; };
  sky(s, 0.44, ...above); ridge(s, 0.45, 0.16, 6, blend(below[1], '#33423a', 0.5), 0.8); water(s, 0.44, below);
  const [x0, y0, r0] = at(0), [x1, y1, r1] = at(18); s.shape([[x0 - r0 - 0.05, y0 + 0.1], [x0 + r0 + 0.09, y0 + 0.1], [x1 + r1, y1 + 0.012], [x1 - r1, y1 + 0.012]], '#20292b', 0.55, true);
  for (let k = 18; k >= 0; k--) { const [x, y, r] = at(k), [u, v, q] = at(k + 1); s.shape([[x - r, y], [x + r, y], [u + q, v], [u - q, v]], tone(plank, s.about(0.07)), 1, true); s.line([[x - r, y], [x + r, y]], 0.022 * r / 0.4 + 0.002, '#2b2520', 0.7); if (wet) s.shape([[x - r * 0.7, y], [x + r * 0.1, y], [u + q * 0.1, v], [u - q * 0.7, v]], above[1], wet * s.random(), true); }
  for (const k of [12, 7, 3.6, 1.6]) for (const e of [-1, 1]) { const [x, y, r] = at(k); s.line([[x + e * r, y + 0.12 * r], [x + e * r, y - 0.62 * r]], 0.15 * r, tone(plank, -0.14), 1); s.line([[x + e * r - 0.03 * r, y], [x + e * r - 0.03 * r, y - 0.6 * r]], 0.045 * r, tone(plank, 0.08), 0.8); }
};
const reeds: Shot = (s) => {
  sky(s, 1, '#e9c58b', '#f6e2b0', '#c79a5b', '#5f4a2c'); spot(s, 1, 0.42, 0.75, 0.6, '#fff6da', 1); strewn(s, 70, [0.62, 1], ['#ffefc4', '#f0cc85'], 0.18, 0.012, 0, 0.6);
  for (let i = 0; i < 54; i++) { const x = s.random() * 1.6 - 0.05, h = s.between(0.4, 0.92), bend = s.about(0.16), c = s.pick(['#3a2f1a', '#5a4622', '#2c2616']); s.pen([[x, 1.05], [x + bend * 0.3, 1 - h * 0.5], [x + bend, 1 - h]], 0.014, c, { taper: 0.6 }); if (i % 3 === 0) s.dab(x + bend, 1.03 - h, 0.13, 0.03, 1.5 + bend, '#2a1e10', 1); }
};
const willow: Shot = (s) => {
  sky(s, 0.6, '#bfd6e2', '#eaf0e6'); ridge(s, 0.6, 0.2, 8, '#8aa06c'); grass(s, 0.56, '#9db36c', '#6f8f48'); s.shape(s.round(0.75, 0.88, 0.85, { ry: 0.17 }), '#7f9a92'); strewn(s, 60, [0.78, 1], ['#a9bdb0', '#5d7a62'], 0.2, 0.01, 0, 0.5);
  s.shape([[0.86, 0.72], [0.9, 0.35], [0.98, 0.35], [1.02, 0.72]], '#5b4a36'); clump(s, 260, [0.92, 0.3], 0.46, 0.24, '#54753a', '#b2c574', 0.05);
  for (let i = 0; i < 190; i++) { const u = s.about(1), x = 0.92 + u * 0.5, y = 0.12 + u * u * 0.22 + s.random() * 0.14, l = s.between(0.25, 0.5); s.line([[x, y], [x + u * 0.05, y + l * 0.6], [x + u * 0.04 + s.about(0.02), Math.min(0.84, y + l)]], 0.008, s.pick(['#5f8040', '#8daa56', '#b7ca7c', '#476a34']), 0.75); }
};
const evening: Shot = (s) => { sky(s, 0.9, '#39486f', '#7c678f', '#d9836f', '#f4b777', '#f9dba0'); for (let i = 0; i < 16; i++) s.dab(s.random() * 1.5, s.between(0.1, 0.66), s.between(0.4, 1), s.between(0.02, 0.05), s.about(0.08), s.pick(['#f2a083', '#b9708b', '#6a5a86']), 0.4); spot(s, 0.5, 0.84, 0.6, 0.16, '#fff0c0', 0.9); ridge(s, 0.92, 0.14, 7, '#262431'); };
/** An open boat of planks, its bow to the left. */
const rowboat = (hull: string, ground: (s: Sheet) => void, still = 0.3): Shot => (s) => {
  ground(s); spot(s, 0.75, 0.8, 0.62, 0.13, '#1c2426', 0.6);
  const rim: Point[] = [[0.2, 0.4], [0.55, 0.46], [0.95, 0.46], [1.25, 0.42]], keel: Point[] = [[1.2, 0.62], [0.95, 0.78], [0.55, 0.79], [0.34, 0.64]];
  if (still) s.shape([...rim.map(([x, y]): Point => [x, 1.5 - y]), ...keel.map(([x, y]): Point => [x, 1.52 - y])], hull, still);
  s.shape([[0.2, 0.4], [0.55, 0.35], [0.95, 0.35], [1.25, 0.42], [0.95, 0.52], [0.55, 0.52]], '#4a3a2a'); for (const [x, w] of [[0.5, 0.09], [0.74, 0.1], [1, 0.09]] as const) s.shape(box(x, 0.38, w, 0.12), '#b08f63', 1, true);
  s.shape([...rim, ...keel], hull); for (const k of [0.3, 0.6]) s.line(rim.map(([x, y], i): Point => [x + (keel[3 - i]![0] - x) * k, y + (keel[3 - i]![1] - y) * k]), 0.008, tone(hull, -0.16), 0.8);
  s.line(rim, 0.026, tone(hull, 0.12)); s.line([[0.2, 0.4], [0.55, 0.355], [0.95, 0.355], [1.25, 0.42]], 0.018, tone(hull, 0.06)); s.line([[0.62, 0.34], [1.4, 0.6]], 0.02, '#c3a273'); s.dab(1.4, 0.605, 0.18, 0.05, 0.33, '#b08f63', 1);
};
const sea: Shot = (s) => { sky(s, 0.36, '#8fbcd8', '#dfeaec'); water(s, 0.36, ['#6ba3bd', '#1f5d80']); strewn(s, 60, [0.42, 1], ['#e8f1f1', '#cfe2e6'], 0.2, 0.014, 0, 0.7); };
const shore: Shot = (s) => { s.fill(s.fade([0, 0], [0.4, 1], '#efe5cd', '#d9c59b')); s.times(15, (i) => { const y = i * 0.075, o = s.about(0.3), at = (d: number): Point[] => s.times(9, (_, t): Point => [t * 1.6 - 0.05, y + d + 0.035 * Math.sin(t * 7 + i * 0.8 + o)]); s.line(at(0), 0.026, '#c4ab7e', 0.4); s.line(at(-0.024), 0.02, '#fbf4e2', 0.5); }); for (const [x, y] of [[0.5, 0.62], [1.08, 0.36]] as const) { spot(s, x + 0.03, y + 0.03, 0.12, 0.05, '#6b5a3c', 0.6); s.shape(s.round(x, y, 0.06, { ry: 0.045 }), '#f6ece0'); s.line([[x - 0.04, y + 0.01], [x, y - 0.03], [x + 0.045, y + 0.01]], 0.008, '#c9a58c'); } };
const parasol: Shot = (s) => {
  sky(s, 0.42, '#8fbfdc', '#e0ecee'); water(s, 0.42, ['#79b0c4', '#3f88a4']); s.shape([[-0.1, 0.62], [0.7, 0.57], [1.6, 0.6], [1.6, 1.2], [-0.1, 1.2]], '#e3d3ae'); strewn(s, 90, [0.62, 1], ['#c9b283', '#f1e7cf'], 0.12, 0.012, 0, 0.4); spot(s, 1.05, 0.88, 0.42, 0.07, '#6b5a3c', 0.7);
  s.line([[0.72, 0.2], [0.86, 0.88]], 0.02, '#e9e4d8'); const rim = (t: number): Point => [0.2 + t * 0.98, 0.5 - 0.2 * t - 0.09 * Math.sin(Math.PI * t) + (1 - Math.abs(((t * 8) % 1) * 2 - 1)) * 0.028], top: Point = [0.66, 0.1];
  for (let i = 0; i < 8; i++) s.shape([top, ...[0, 0.5, 1].map((k) => { const [x, y] = rim((i + k) / 8), q: Point = [(x + top[0]) / 2 + (x - top[0]) * 0.22, (y + top[1]) / 2 - 0.05]; return k === 0 ? [q, [x, y] as Point] : k === 1 ? [[x, y] as Point, q] : [[x, y] as Point]; }).flat()], tone(i % 2 ? '#f3ecdf' : '#c4473d', -0.02 * Math.abs(i - 3)), 1, true);
};
const dunes: Shot = (s) => { sky(s, 0.6, '#9cc4dc', '#e6eeec'); ridge(s, 0.62, 0.2, 3, '#ddcca4'); ridge(s, 0.8, 0.18, 2, '#e9dcbd'); for (let i = 0; i < 120; i++) { const x = s.random() ** 0.7 * 1.5, y = 0.98 - x * 0.22 + s.about(0.1), b = s.about(0.2) + 0.08; s.pen([[x, y], [x + b * 0.3, y - 0.14], [x + b, y - s.between(0.2, 0.34)]], 0.01, s.pick(['#7f8b55', '#a7a76c', '#5f7046']), { taper: 0.7 }); } };
const ferry: Shot = (s) => {
  sky(s, 0.56, '#93bfd9', '#e4edee'); water(s, 0.56, ['#6ea5bd', '#2a6c8c']); ridge(s, 0.57, 0, 1, '#6ea5bd', 0); spot(s, 0.8, 0.74, 0.7, 0.07, '#17455c', 0.6);
  s.shape([[0.14, 0.5], [1.34, 0.46], [1.24, 0.7], [0.26, 0.7]], '#f2f0ea', 1, true); s.shape([[0.23, 0.645], [1.262, 0.645], [1.24, 0.7], [0.26, 0.7]], '#2f5877', 1, true); s.shape(box(0.36, 0.38, 0.84, 0.11), '#e7e6e1', 1, true); s.shape(box(0.46, 0.28, 0.6, 0.1), '#f4f2ed', 1, true); s.shape(box(0.52, 0.2, 0.2, 0.09), '#e9e8e3', 1, true); s.shape([[0.86, 0.29], [0.88, 0.1], [1, 0.1], [1.02, 0.29]], '#c4473d', 1, true); s.shape(box(0.876, 0.1, 0.127, 0.04), '#2b3440', 1, true);
  for (let i = 0; i < 13; i++) { if (i < 12) s.dot(0.42 + i * 0.066, 0.43, 0.016, '#35506a'); if (i < 9) s.shape(box(0.49 + i * 0.063, 0.31, 0.04, 0.03), '#4a6377', 1, true); s.dot(0.32 + i * 0.072, 0.555, 0.013, '#4a6377'); } s.shape(box(0.53, 0.225, 0.18, 0.03), '#35506a', 1, true); strewn(s, 26, [0.7, 0.78], ['#f4f7f6'], 0.3, 0.02, 0, 0.8);
};
const lake: Shot = (s) => { sky(s, 0.5, '#8fb7d2', '#e8eee8'); ridge(s, 0.56, 0.5, 3, '#8ea9b4'); ridge(s, 0.56, 0.34, 4, '#6b8d7c'); s.shape([[-0.1, 0.3], [0.3, 0.44], [0.62, 0.56], [-0.1, 0.6]], '#4d7350'); s.shape([[1.6, 0.24], [1.2, 0.42], [0.86, 0.56], [1.6, 0.6]], '#5d8258'); water(s, 0.55, ['#a9c6d0', '#4b7f96']); spot(s, 0.1, 0.62, 0.55, 0.14, '#3f6350', 0.7); spot(s, 1.45, 0.62, 0.55, 0.14, '#4a7050', 0.7); };

/** Potted plants on a sill, out of focus behind. */
const indoors = (s: Sheet, wall: string, pot: string, x = 0.75, r = 0.19): void => { s.fill(s.fade([0, 0], [1.5, 1], tone(wall, 0.06), tone(wall, -0.06))); spot(s, 0.3, 0.2, 0.6, 0.6, '#fffaf0', 0.6); land(s, 0.86, '#c9ae88', '#b8986d'); spot(s, x + 0.08, 0.93, r * 2, 0.06, '#4a3823', 0.6); s.shape([[x - r, 0.62], [x + r, 0.62], [x + r * 0.76, 0.93], [x - r * 0.76, 0.93]], s.fade([x - r, 0], [x + r, 0], tone(pot, 0.06), tone(pot, -0.14)), 1, true); s.shape(box(x - r * 1.08, 0.6, r * 2.16, 0.075), s.fade([x - r, 0], [x + r, 0], tone(pot, 0.1), tone(pot, -0.1)), 1, true); };
const aloe = (k: number): Shot => (s) => {
  const x = [0.75, 0.62, 0.9][k]!, big = [1, 1.18, 0.9][k]!; indoors(s, ['#dcd8cb', '#c9d3d2', '#e3d9c6'][k]!, ['#b9704a', '#e4ddcf', '#8f9a94'][k]!, x);
  for (const i of [0, 12, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 6]) { const a = (i - 6) * 0.2 + s.about(0.06), l = (0.56 - Math.abs(i - 6) * 0.026) * big, at = (t: number, off: number): Point => { const q = a * (0.55 + 0.6 * t); return [x + (i - 6) * 0.012 + Math.sin(q) * l * t + Math.cos(q) * off, 0.62 - Math.cos(q) * l * t + Math.sin(q) * off]; }; s.shape([at(0, -0.036), at(0.5, -0.03), at(1, 0), at(0.5, 0.03), at(0, 0.036)], tone('#5f8a5c', s.about(0.08))); s.pen([at(0.05, -0.018), at(0.5, -0.016), at(0.95, 0)], 0.02, '#a9c398', { alpha: 0.7 }); }
};
const jade = (k: number): Shot => (s) => {
  const x = [0.8, 0.7, 0.75][k]!; indoors(s, ['#e4ddcf', '#d3d6cd', '#cfd8de'][k]!, ['#5d7480', '#b9704a', '#e6dfd0'][k]!, x);
  const twig = (from: Point, a: number, l: number, deep: number): void => { const to: Point = [from[0] + Math.sin(a) * l, from[1] - Math.cos(a) * l]; s.pen([from, to], 0.012 + deep * 0.012, '#7d6547', { taper: 0.2 }); if (deep > 0) for (const e of [-1, 0.15, 1]) twig(to, a + e * s.between(0.4, 0.7), l * s.between(0.6, 0.85), deep - 1); else for (let i = 0; i < 5; i++) { const q = a + (i - 2) * 0.75, u = to[0] + Math.sin(q) * 0.04, v = to[1] - Math.cos(q) * 0.04; s.dab(u, v, 0.082, 0.056, q - 1.57, tone('#4f7a45', s.about(0.1)), 1); s.dab(u - 0.008, v - 0.01, 0.045, 0.02, q - 1.57, '#a8c48c', 0.6); } };
  for (const e of [-0.45, 0, 0.45]) twig([x + e * 0.1, 0.62], e + s.about(0.1), 0.17 + 0.03 * k, 2);
};
const peony = (k: number): Shot => (s) => {
  const x = [0.75, 0.6, 0.92][k]!, y = [0.46, 0.5, 0.42][k]!, r = [0.36, 0.42, 0.3][k]!; s.fill(s.fade([0, 0], [1.5, 1], '#7c9a68', '#3f5c3a')); for (let i = 0; i < 26; i++) spot(s, s.random() * 1.5, s.random(), 0.22, 0.2, s.pick(['#a9c18c', '#33502f', '#6f9060', '#d8dcb0']), 0.6);
  for (const a of [0.5, 2.3, 4, 5.4]) { const at = (t: number, off: number): Point => [x + Math.cos(a) * r * t - Math.sin(a) * off, y + Math.sin(a) * r * t + Math.cos(a) * off]; s.shape([at(0.7, -0.05), at(1.25, -0.1), at(1.7, 0), at(1.25, 0.1), at(0.7, 0.05)], '#4c7440'); s.line([at(0.7, 0), at(1.6, 0)], 0.008, '#9cb984', 0.7); }
  for (const [ring, n] of [[1, 11], [0.8, 10], [0.62, 9], [0.44, 7], [0.26, 5]] as const) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + ring * 9, q = r * ring * 0.62, p = r * (0.24 + 0.2 * ring); s.dab(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.88 + 0.012, p * 1.7, p * 1.35, a, '#b8577a', 0.35); s.dab(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.88, p * 1.6, p * 1.25, a, blend('#f4c6d3', '#d8708f', (1 - ring) * 0.9 + s.about(0.16)), 1); }
  clump(s, 14, [x, y], r * 0.12, r * 0.1, '#d9a441', '#f0d27a', 0.03);
};

const park = (s: Sheet, y = 0.5): void => { sky(s, y, '#a5cbe0', '#e6efe8'); for (let i = 0; i < 9; i++) { const x = i * 0.19 + s.about(0.05), top = s.between(0.12, 0.2); s.shape(s.round(x, y - 0.08, 0.15, { ry: top, wobble: 0.12 }), '#5b7a48'); clump(s, 70, [x, y - 0.1], 0.16, top, '#46653a', '#93ad68', 0.034); } grass(s, y); };
const rail = (s: Sheet, color: string, width: number, ...points: readonly Point[]): void => { s.line(points, width, tone(color, -0.1), 1, { sharp: true }); s.line(points.map(([x, y]): Point => [x - width * 0.2, y - width * 0.15]), width * 0.4, tone(color, 0.12), 0.9, { sharp: true }); };
const goal = (x: number, y: number, ringed = false): Shot => (s) => {
  park(s, 0.44); s.shape([[0.55, 1.05], [0.75, 1.05], [1.1, 0.5], [1.075, 0.5]], '#f1f0e8', 0.95, true);
  // Posts and bar seen along the line, the net slanting away behind them.
  for (let i = 0; i <= 9; i++) { const t = i / 9; s.line([[0.86 + 0.2 * t, 0.16 + 0.07 * t], [1.32 + 0.09 * t, 0.86 - 0.29 * t]], 0.006, '#eef0ea', 0.75); s.line([[0.86 + 0.46 * t, 0.16 + 0.7 * t], [1.06 + 0.35 * t, 0.23 + 0.34 * t]], 0.005, '#eef0ea', 0.7); s.line([[0.86 + 0.46 * t, 0.16 + 0.7 * t], [0.86, 0.16 + 0.72 * t]], 0.005, '#eef0ea', 0.55); }
  s.line([[1.06, 0.23], [1.06, 0.57]], 0.018, '#dcdcd4'); s.line([[0.86, 0.16], [1.06, 0.23]], 0.024, '#f4f3ec'); s.line([[0.86, 0.15], [0.86, 0.88]], 0.034, '#f7f6f0'); s.line([[0.87, 0.16], [0.87, 0.88]], 0.01, '#a9aca6', 0.8);
  const r = 0.066; spot(s, x + 0.03, y + r, 0.13, 0.03, '#22301a', 0.8); s.shape(s.round(x, y, r), s.glow([x - 0.02, y - 0.025], 0.01, r * 1.1, '#ffffff', '#b9bcb8')); for (const [u, v] of [[0, 0], [0.045, -0.03], [-0.045, -0.02], [0.02, 0.05], [-0.03, 0.045]] as const) s.dot(x + u, y + v, 0.015, '#2b2d30');
  if (ringed) s.pen([...s.round(x, y, 0.17, { wobble: 0.05 }), [x + 0.17, y - 0.03]], 0.03, '#cf3a30', { taper: 0.2 });
};
const slide: Shot = (s) => {
  park(s); sand(s, 0.66); spot(s, 0.85, 0.9, 0.6, 0.07, '#5a4a30', 0.6);
  for (const x of [0, 0.13]) rail(s, '#8c9aa3', 0.022, [0.24 + x, 0.92], [0.42 + x, 0.2]); for (let i = 1; i < 7; i++) rail(s, '#8c9aa3', 0.018, [0.24 + 0.18 * i / 8, 0.92 - 0.72 * i / 8], [0.37 + 0.18 * i / 8, 0.92 - 0.72 * i / 8]); rail(s, '#8c9aa3', 0.02, [0.68, 0.36], [0.7, 0.9]);
  const way: Point[] = [[0.5, 0.31], [0.66, 0.35], [0.9, 0.62], [1.1, 0.83], [1.34, 0.86]]; s.line(way, 0.13, '#9d2a24'); s.line(way.map(([x, y]): Point => [x + 0.012, y - 0.02]), 0.09, '#d0473b'); s.line(way.map(([x, y]): Point => [x + 0.02, y - 0.045]), 0.022, '#f0988a', 0.9);
};
const swings: Shot = (s) => {
  park(s); spot(s, 0.55, 0.86, 0.5, 0.05, '#33451f', 0.5); for (const x of [0.2, 1.3]) { rail(s, '#a8703f', 0.034, [x - 0.12, 0.94], [x, 0.14]); rail(s, '#a8703f', 0.034, [x + 0.12, 0.82], [x, 0.14]); } rail(s, '#b57c49', 0.042, [0.14, 0.15], [1.36, 0.15]);
  for (const [x, lean] of [[0.46, 0.02], [0.9, 0.09]] as const) { for (const q of [0, 0.2]) s.line([[x + q, 0.16], [x + q + lean, 0.7 - lean * 0.3]], 0.009, '#4b4640'); s.shape([[x + lean - 0.03, 0.69 - lean * 0.3], [x + lean + 0.23, 0.69 - lean * 0.3], [x + lean + 0.25, 0.74 - lean * 0.3], [x + lean - 0.02, 0.74 - lean * 0.3]], '#2f6f9c', 1, true); }
};
const sandbox: Shot = (s) => {
  park(s, 0.34); const o: Point[] = [[0.42, 0.46], [1.14, 0.46], [1.4, 0.92], [0.12, 0.92]], i: Point[] = [[0.48, 0.51], [1.08, 0.51], [1.27, 0.84], [0.25, 0.84]];
  s.shape(o.map(([x, y]): Point => [x, y + 0.05]), '#5e4227', 1, true); s.shape(o, '#c08d56', 1, true); s.shape(i, '#e2cfa3', 1, true); s.inside(i, () => { s.shape([[0.2, 0.5], [1.3, 0.5], [1.3, 0.56], [0.2, 0.58]], '#8a6f47', 0.6, true); strewn(s, 90, [0.52, 0.86], ['#cbb380', '#f2e6c8'], 0.09, 0.02, 0, 0.5); clump(s, 40, [0.62, 0.7], 0.12, 0.06, '#c2a873', '#f0e2bf', 0.05); }, true);
  spot(s, 0.98, 0.78, 0.14, 0.03, '#6b5530', 0.7); s.shape([[0.86, 0.6], [1.04, 0.6], [1.01, 0.78], [0.89, 0.78]], '#d0473b', 1, true); s.shape(s.round(0.95, 0.6, 0.09, { ry: 0.026 }), '#8f2a24'); s.line([[0.87, 0.6], [0.95, 0.48], [1.03, 0.6]], 0.01, '#f0ece0'); rail(s, '#2f77a8', 0.02, [0.7, 0.8], [0.5, 0.62]); s.dab(0.73, 0.82, 0.13, 0.08, 0.7, '#2f77a8', 1);
};
const seesaw: Shot = (s) => { park(s); spot(s, 0.75, 0.86, 0.6, 0.06, '#33451f', 0.6); s.shape([[0.62, 0.86], [0.75, 0.55], [0.88, 0.86]], '#2f6f9c', 1, true); s.shape([[0.12, 0.74], [1.36, 0.36], [1.38, 0.41], [0.14, 0.8]], '#d9a33a', 1, true); s.line([[0.13, 0.79], [1.37, 0.4]], 0.018, '#8f6420', 0.8); for (const [x, y] of [[0.36, 0.675], [1.14, 0.435]] as const) { rail(s, '#c4473d', 0.022, [x, y], [x + 0.01, y - 0.14]); rail(s, '#c4473d', 0.022, [x - 0.06, y - 0.12], [x + 0.08, y - 0.155]); } s.dot(0.75, 0.585, 0.03, '#d8dcde'); };
const climber: Shot = (s) => {
  park(s, 0.56); spot(s, 0.75, 0.88, 0.75, 0.08, '#33451f', 0.6); const at = (a: number, u: number): Point => { const r = Math.cos(u); return [0.75 + Math.cos(a) * r * 0.6, 0.86 - Math.sin(u) * 0.7 + Math.sin(a) * r * 0.09]; }, colors = ['#c4473d', '#d9a33a', '#2f6f9c', '#5d8a4a'];
  for (const back of [true, false]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.2; if (Math.sin(a) < 0 !== back) continue; const c = tone(colors[i % 4]!, back ? 0.07 : 0); rail(s, c, back ? 0.012 : 0.02, ...s.times(7, (_, t) => at(a, t * 1.57))); for (const [k, u] of [0.42, 0.84, 1.2].entries()) rail(s, tone(colors[k]!, back ? 0.07 : 0), back ? 0.012 : 0.02, at(a, u), at(a + Math.PI / 6, u)); }
};

/** Two small knitted socks on a blanket of its own kind each time. */
const socks = (k: number): Shot => (s) => {
  const [a, b] = ([['#7f98a8', '#b9c8d0'], ['#e8e2d4', '#c9beaa'], ['#a8687a', '#d9aab4'], ['#6f8a6a', '#b4c5a6'], ['#efe9dd', '#6b8fa8'], ['#8a7f98', '#c4bcd0'], ['#c98f6a', '#efd9c2'], ['#5b6f86', '#e4ded0']] as const)[k]!, n = k % 4; s.fill(s.fade([0, 0], [1.5, 1], tone(a, 0.05), tone(a, -0.05)));
  s.times(12, (i) => { const y = i * 0.092; if (n !== 2) s.line(s.times(7, (_, t): Point => [t * 1.6 - 0.05, y + 0.012 * Math.sin(t * 9 + i)]), n === 1 ? 0.012 : 0.04, b, n === 3 ? 0.45 : 0.8); if (n === 3) s.line([[i * 0.14, -0.05], [i * 0.14 + 0.03, 1.05]], 0.05, b, 0.45); if (n === 2) s.times(17, (j) => { s.dot(j * 0.1 + (i % 2) * 0.05, y, 0.017, b); }); });
  const turn = [0.1, -0.4, 0.5, 0, -0.2, 0.8, 0.3, -0.6][k]!; for (const e of [-1, 1]) { const x = 0.75 + e * 0.17, q = turn + e * 0.12, at = (u: number, v: number): Point => [x + u * Math.cos(q) - v * Math.sin(q), 0.5 + u * Math.sin(q) + v * Math.cos(q)], out = [at(-0.09, -0.3), at(0.08, -0.3), at(0.09, 0), at(0.2, 0.13), at(0.22, 0.25), at(0.1, 0.29), at(-0.06, 0.2), at(-0.1, 0.05)]; spot(s, x + 0.05, 0.56, 0.26, 0.34, '#2a2420', 0.45); s.shape(out, '#e2b63c'); s.inside(out, () => { for (let i = 0; i < 22; i++) s.line([at(-0.2, -0.3 + i * 0.03), at(0.3, -0.28 + i * 0.03)], 0.01, i < 5 ? '#f7e39a' : '#b98a22', 0.55); spot(s, ...at(-0.03, -0.1), 0.12, 0.3, '#fdf0b8', 0.5); }); }
};
const bouquet = (k: number): Shot => (s) => {
  const wall = ['#d9d4c8', '#b9c4c6', '#e6dccb', '#8f9a94', '#cfc0b4', '#dfe2de'][k % 6]!, tones = [['#c4473d', '#e8a08f'], ['#efe6d6', '#d9c7a0'], ['#d9829c', '#f3cdd6'], ['#7d6aa8', '#c3b5d9'], ['#e0a53a', '#f4dc94'], ['#d9704a', '#f2c0a0']][(k * 5 + 2) % 6]!; s.fill(s.fade([0, 0], [1.5, 1], tone(wall, 0.05), tone(wall, -0.08))); spot(s, 0.85, 0.9, 0.4, 0.1, '#3a322a', 0.4);
  s.shape([[0.5, 0.5], [1, 0.5], [0.84, 0.98], [0.68, 0.98]], ['#cbb48f', '#efe9de', '#8fa58a'][k % 3]!, 1, true); s.line([[0.66, 0.78], [0.86, 0.78]], 0.03, tones[0]!); clump(s, 60, [0.75, 0.42], 0.38, 0.3, '#3f5f38', '#8fae74', 0.1); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.075 * Math.sqrt(i) * 0.95, x = 0.75 + Math.cos(a) * r * 1.1, y = 0.4 + Math.sin(a) * r * 0.85; s.dot(x, y, 0.075, tone(tones[i % 2]!, -0.12)); s.dot(x - 0.008, y - 0.01, 0.062, tones[i % 2]!); s.dot(x - 0.01, y - 0.012, 0.024, tone(tones[i % 2]!, -0.1)); }
};

/** Old prints: `gray` takes that much of the color away, and `veil` lies over what is left. */
const old = (shot: Shot, gray: number, veil: string, thick: number): Shot => (s) => { shot(s); const { c } = s; c.globalCompositeOperation = 'saturation'; s.fill('#808080', gray); c.globalCompositeOperation = 'source-over'; s.fill(veil, thick); };
const veranda: Shot = (s) => {
  sky(s, 0.6, '#aebbc4', '#eef0ee'); for (let i = 0; i < 7; i++) clump(s, 30, [i * 0.25, 0.42], 0.2, 0.22, '#3b4a38', '#8b9a80', 0.08); grass(s, 0.7, '#a4ad94', '#6f7a60'); s.shape([[0.7, 0.74], [0.86, 0.74], [1.02, 1.05], [0.6, 1.05]], '#cfccc2', 1, true);
  s.shape(box(0.36, 0.3, 0.8, 0.4), '#e9e6dc', 1, true); s.times(9, (i) => { s.line([[0.36, 0.33 + i * 0.036], [1.16, 0.33 + i * 0.036]], 0.005, '#b9b6ac'); }); s.shape([[0.3, 0.32], [0.48, 0.1], [1.04, 0.1], [1.22, 0.32]], '#4d4f52', 1, true); for (const x of [0.52, 0.86]) { s.shape([[x - 0.03, 0.27], [x + 0.07, 0.13], [x + 0.17, 0.27]], '#6a6c6e', 1, true); s.shape(box(x + 0.02, 0.2, 0.1, 0.08), '#30363a', 1, true); }
  s.shape(box(0.32, 0.45, 0.88, 0.25), '#4a4d4c', 0.75, true); for (const x of [0.4, 0.56, 0.92, 1.06]) s.shape(box(x, 0.49, 0.09, 0.14), '#cfd6d8', 0.8, true); s.shape(box(0.73, 0.48, 0.1, 0.22), '#7a6a58', 1, true); s.shape([[0.26, 0.45], [0.34, 0.38], [1.18, 0.38], [1.26, 0.45]], '#5c5f62', 1, true); for (let i = 0; i < 6; i++) rail(s, '#f2f0e8', 0.022, [0.31 + i * 0.18, 0.46], [0.31 + i * 0.18, 0.71]); s.shape(box(0.27, 0.69, 0.98, 0.035), '#d9d6cc', 1, true); for (const [a, c] of [[0.31, 0.67], [0.85, 1.21]] as const) s.line([[a, 0.61], [c, 0.61]], 0.012, '#f2f0e8');
};
const palmRoad: Shot = (s) => {
  sky(s, 0.62, '#a9b8c2', '#f0f1ee'); land(s, 0.6, '#a8ab98', '#83866f'); s.shape([[0.72, 0.6], [0.78, 0.6], [1.45, 1.05], [0.05, 1.05]], '#8b8d8e', 1, true); for (let i = 0; i < 6; i++) { const q = 0.6 + 0.44 * ((i + 0.3) / 6) ** 2, r = 0.6 + 0.44 * ((i + 0.75) / 6) ** 2; s.line([[0.75, q], [0.75, r]], 0.004 + 0.02 * (i / 6) ** 1.5, '#e9e8e2'); }
  for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { const q = (i + 1) / 6, z = q * q, x = 0.75 + e * (0.06 + 0.62 * z), y = 0.6 + 0.24 * z, h = 0.1 + 0.62 * z, top: Point = [x + e * 0.03 * z, y - h]; s.pen([[x, y], [x + e * 0.03 * z, y - h * 0.5], top], 0.05 * z + 0.006, '#4b463c', { taper: 0.2 }); for (let j = 0; j < 9; j++) { const a = j * 0.698 + 0.3, l = 0.05 + 0.25 * z; s.pen([top, [top[0] + Math.cos(a) * l * 0.6, top[1] + Math.sin(a) * l * 0.3 - l * 0.16], [top[0] + Math.cos(a) * l, top[1] + Math.sin(a) * l * 0.45 + l * 0.14]], 0.012 + 0.045 * z, tone('#3c4636', s.about(0.06)), { taper: 0.9 }); } spot(s, x, y, 0.16 * z + 0.02, 0.03 * z + 0.004, '#2a2c26', 0.6); }
};
const cityBus: Shot = (s) => {
  sky(s, 0.7, '#c9cfd2', '#ebebe6'); for (const [x, w, y, c] of [[-0.05, 0.36, 0.06, '#a3a19b'], [0.31, 0.3, 0.2, '#c2bfb7'], [0.61, 0.42, 0, '#8f8e8a'], [1.03, 0.55, 0.14, '#b3b0a8']] as const) { s.shape(box(x, y, w, 0.74), c, 1, true); for (let i = 0; i < 24; i++) s.shape(box(x + 0.04 + (i % 4) * (w - 0.06) / 4, y + 0.06 + Math.floor(i / 4) * 0.1, 0.04, 0.055), tone(c, -0.18), 0.8, true); } land(s, 0.76, '#8d8d8a', '#6c6c6a');
  spot(s, 0.76, 0.88, 0.7, 0.05, '#1c1c1c', 0.9); s.shape([[0.14, 0.32], [0.19, 0.24], [1.3, 0.24], [1.36, 0.34], [1.37, 0.84], [0.13, 0.84]], '#e6e4dc', 1, true); s.shape(box(0.13, 0.6, 1.24, 0.24), '#5f6f7a', 1, true); s.line([[0.13, 0.6], [1.37, 0.6]], 0.014, '#f7f6f0'); for (let i = 0; i < 7; i++) s.shape(box(0.32 + i * 0.148, 0.33, 0.126, 0.19), s.fade([0, 0.33], [0, 0.52], '#39444a', '#6d7a80'), 1, true); s.shape(box(0.155, 0.33, 0.13, 0.44), '#4a555b', 1, true); s.line([[0.22, 0.33], [0.22, 0.77]], 0.01, '#e6e4dc');
  for (const x of [0.42, 1.1]) { s.dot(x, 0.84, 0.098, '#1f2122'); s.dot(x, 0.84, 0.05, '#b9bcbd'); s.dot(x, 0.84, 0.018, '#55585a'); } s.dot(1.335, 0.7, 0.024, '#f6f3e2');
};
const garland: Shot = (s) => { s.fill(s.fade([0, 0], [1.5, 1], '#efe6d6', '#d9cbb6')); spot(s, 0.75, 0.62, 0.9, 0.2, '#a08e76', 0.4); for (let i = 0; i < 230; i++) { const t = s.random() * 1.04 - 0.02, y = 0.22 + 1.5 * t * (1 - t) + s.about(0.09), x = 0.06 + t * 1.38 + s.about(0.05), k = i / 230; if (k < 0.55) s.dab(x, y, 0.1, 0.04, s.random() * 3, s.pick(['#5f7a4e', '#8a9f6c', '#43603c']), 0.95); else { const c = s.pick(['#e3a5a8', '#f4ead8', '#d9776f', '#efc989']); s.dot(x, y, 0.045, tone(c, -0.12)); s.dot(x - 0.005, y - 0.006, 0.036, c); s.dot(x, y, 0.012, '#c08a3c'); } } for (const x of [0.07, 1.43]) { s.shape([[x - 0.05, 0.2], [x + 0.05, 0.2], [x + 0.03, 0.78], [x - 0.07, 0.72]], '#f7f0e2'); s.dot(x, 0.2, 0.06, '#f7f0e2'); } };
const weddingCar: Shot = (s) => {
  park(s, 0.4); land(s, 0.68, '#b8b2a6', '#98928a'); spot(s, 0.75, 0.92, 0.7, 0.07, '#1f1c1a', 0.9); const p = '#e9e3d3';
  s.shape([[0.42, 0.42], [0.52, 0.14], [0.98, 0.14], [1.08, 0.42]], tone(p, -0.03)); s.shape([[0.48, 0.41], [0.555, 0.2], [0.945, 0.2], [1.02, 0.41]], s.fade([0.5, 0.2], [1, 0.42], '#9db0ba', '#4c5a62'), 1, true); s.shape([[0.2, 0.6], [0.28, 0.44], [0.5, 0.4], [1, 0.4], [1.22, 0.44], [1.3, 0.6], [1.3, 0.84], [0.2, 0.84]], s.fade([0, 0.4], [0, 0.84], tone(p, 0.05), tone(p, -0.14))); s.shape([[0.5, 0.42], [1, 0.42], [1.06, 0.62], [0.44, 0.62]], tone(p, 0.03));
  for (const x of [0.33, 1.17]) { s.dot(x, 0.62, 0.075, '#b9b9b2'); s.dot(x, 0.62, 0.058, '#f7f4e6'); s.shape(box(x - 0.09, 0.84, 0.16, 0.09), '#232323', 1, true); } s.shape(box(0.55, 0.62, 0.4, 0.12), '#4b4d4f', 1, true); s.times(7, (i) => { s.line([[0.58 + i * 0.057, 0.63], [0.58 + i * 0.057, 0.73]], 0.012, '#c9c9c4'); }); s.line([[0.18, 0.8], [1.32, 0.8]], 0.04, '#c4c4be');
  for (const x of [0.48, 1.02]) s.line([[x, 0.2], [x + (0.75 - x) * 0.25, 0.42], [0.75, 0.64]], 0.024, '#d98a96'); for (const e of [-1, 1]) s.dab(0.75 + e * 0.06, 0.63, 0.12, 0.07, e * 0.4, '#e3a0aa', 1); s.dot(0.75, 0.63, 0.022, '#c06f7e');
};
const tiers: Shot = (s) => {
  s.fill(s.fade([0, 0], [1.5, 1], '#b9a48c', '#8a7560')); for (let i = 0; i < 12; i++) spot(s, s.random() * 1.5, s.random() * 0.6, 0.12, 0.12, '#f3dfb4', 0.5); land(s, 0.84, '#efe8dc', '#d6ccbc'); spot(s, 0.75, 0.9, 0.55, 0.05, '#6b5a48', 0.6); s.shape(s.round(0.75, 0.87, 0.42, { ry: 0.045 }), '#d8d3c6');
  for (const [r, y, h] of [[0.34, 0.86, 0.24], [0.245, 0.62, 0.21], [0.15, 0.41, 0.18]] as const) { s.shape(box(0.75 - r, y - h, r * 2, h), s.fade([0.75 - r, 0], [0.75 + r, 0], '#f7f0e4', '#cfc3b0'), 1, true); s.shape(s.round(0.75, y - h, r, { ry: r * 0.12 }), '#fbf6ec'); s.times(Math.round(r * 44), (_, t) => { s.dot(0.75 - r + t * r * 2, y - 0.015, 0.018, '#fffaf0'); }); for (let i = 0; i < 5; i++) { const x = 0.75 - r * 0.9 + i * r * 0.2, v = y - h + 0.02 + i * h * 0.13; s.dot(x, v, 0.036, '#c9808c'); s.dot(x - 0.006, v - 0.006, 0.022, '#eab8be'); s.dab(x + 0.035, v + 0.016, 0.05, 0.02, 0.7, '#7d9264', 1); } }
  s.dot(0.71, 0.2, 0.045, '#d98a96'); s.dot(0.79, 0.2, 0.045, '#eab8be'); s.dot(0.75, 0.165, 0.042, '#f4d9d6');
};
const bands: Shot = (s) => { s.fill(s.fade([0, 0], [1.5, 1], '#f3ebe0', '#cdbfae')); for (let i = 0; i < 7; i++) s.brush([[-0.1, 0.1 + i * 0.16], [0.6, 0.2 + i * 0.15 + s.about(0.08)], [1.6, i * 0.17]], 0.1, i % 2 ? '#fbf6ee' : '#c3b3a0', { alpha: 0.25 }); for (const [x, y, r] of [[0.6, 0.52, 0.27], [0.9, 0.5, 0.23]] as const) { const o = s.round(x, y, r, { ry: r * 0.72, wobble: 0 }), all = { closed: true }; spot(s, x + 0.05, y + r * 0.6, r * 1.3, r * 0.5, '#6e5a44', 0.45); s.line(o, 0.066, '#8a6420', 1, all); s.line(o.map(([u, v]): Point => [u - 0.004, v - 0.008]), 0.046, '#d3a344', 1, all); s.line(o.map(([u, v]): Point => [u - 0.006, v - 0.016]), 0.013, '#fbeab8', 0.95, all); } };
const sunHat: Shot = (s) => { s.fill('#7f9a5a'); grass(s, 0, '#8fa865', '#6d8b48'); spot(s, 0.8, 0.62, 0.62, 0.36, '#2c3a1c', 0.7); s.shape(s.round(0.75, 0.55, 0.5, { ry: 0.32, wobble: 0.04 }), '#e2c48a'); for (let i = 1; i < 6; i++) s.line(s.round(0.75, 0.55, 0.5 - i * 0.045, { ry: 0.32 - i * 0.03 }), 0.007, '#b8945a', 0.7, { closed: true }); s.shape(s.round(0.77, 0.5, 0.25, { ry: 0.19 }), '#8c6f3e', 0.5); s.shape(s.round(0.75, 0.44, 0.23, { ry: 0.18 }), '#ecd29c'); for (let i = 1; i < 4; i++) s.line(s.round(0.75, 0.43, 0.23 - i * 0.055, { ry: 0.18 - i * 0.045 }), 0.007, '#b8945a', 0.7, { closed: true }); s.line(s.times(12, (_, t): Point => [0.75 + Math.cos(t * 3.4 - 0.13) * 0.235, 0.46 + Math.sin(t * 3.4 - 0.13) * 0.18]), 0.05, '#c86f72'); s.dab(0.98, 0.52, 0.17, 0.06, 0.8, '#d98a8a', 1); s.dab(1, 0.46, 0.15, 0.06, -0.3, '#c86f72', 1); };
const wading: Shot = (s) => { grass(s, 0, '#8fa865', '#64833f'); spot(s, 0.8, 0.68, 0.72, 0.36, '#2c3a1c', 0.6); s.shape(s.round(0.75, 0.58, 0.62, { ry: 0.36 }), '#3f86b0'); s.shape(s.round(0.75, 0.54, 0.62, { ry: 0.35 }), '#6fb1d3'); s.shape(s.round(0.75, 0.52, 0.6, { ry: 0.33 }), '#eef2ee'); s.shape(s.round(0.75, 0.53, 0.53, { ry: 0.28 }), '#4f97bd'); const o = s.round(0.75, 0.56, 0.5, { ry: 0.25 }); s.inside(o, () => { s.fill(s.fade([0, 0.3], [0, 0.8], '#9ed2e2', '#6bb4d0')); for (let i = 0; i < 26; i++) s.line(s.round(s.random() * 1.5, s.random(), 0.09, { ry: 0.035, wobble: 0.2 }), 0.008, '#e9f7f8', 0.7, { closed: true }); }); s.dot(0.98, 0.5, 0.07, '#e0b23a'); s.dot(0.96, 0.48, 0.03, '#f8e2a0'); s.dot(0.52, 0.62, 0.055, '#c4473d'); };
const berries: Shot = (s) => { s.fill('#e6dccb'); s.times(9, (i) => { s.line([[i * 0.19, -0.1], [i * 0.19, 1.1]], 0.05, '#8fa9b8', 0.4); s.line([[-0.1, i * 0.19], [1.6, i * 0.19]], 0.05, '#8fa9b8', 0.4); }); spot(s, 0.82, 0.62, 0.6, 0.46, '#4a3c2c', 0.6); s.shape(s.round(0.75, 0.52, 0.5, { ry: 0.44 }), '#f4f1ea'); s.shape(s.round(0.75, 0.52, 0.45, { ry: 0.39 }), '#d3cdc0'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.076 * Math.sqrt(26 - i), x = 0.75 + Math.cos(a) * r, y = 0.51 + Math.sin(a) * r * 0.84, q = a * 1.7, at = (u: number, v: number): Point => [x + u * Math.cos(q) - v * Math.sin(q), y + u * Math.sin(q) + v * Math.cos(q)]; s.shape([at(-0.07, -0.05), at(0, -0.07), at(0.07, -0.05), at(0.05, 0.04), at(0, 0.1), at(-0.05, 0.04)], s.pick(['#c22d2b', '#d03c33', '#ad2226'])); for (const [u, v] of [[-0.03, -0.02], [0.03, -0.01], [0, 0.03]] as const) s.dot(...at(u, v), 0.006, '#f0cf8a'); s.dab(...at(-0.02, -0.02), 0.05, 0.02, q, '#ee8f82', 0.6); for (const e of [-0.6, 0, 0.6]) s.dab(...at(e * 0.05, -0.065), 0.055, 0.022, q + 1.57 + e, '#5a8a3c', 1); } };
const pail: Shot = (s) => { sky(s, 0.3, '#8fc0da', '#dcebec'); water(s, 0.24, ['#7fb6c8', '#5fa2b8']); sand(s, 0.42); spot(s, 0.95, 0.86, 0.45, 0.08, '#6b5530', 0.7); s.shape([[0.5, 0.36], [1, 0.36], [0.92, 0.86], [0.58, 0.86]], s.fade([0.5, 0], [1, 0], '#f3cf52', '#c08f1c'), 1, true); s.shape(s.round(0.75, 0.86, 0.17, { ry: 0.035 }), '#c08f1c'); s.shape(s.round(0.75, 0.36, 0.25, { ry: 0.065 }), '#f7dc74'); s.shape(s.round(0.75, 0.365, 0.215, { ry: 0.048 }), '#9a7016'); s.line([[0.51, 0.37], [0.5, 0.58], [0.75, 0.68], [1, 0.58], [0.99, 0.37]], 0.018, '#f4f0e4'); rail(s, '#c4473d', 0.03, [1.3, 0.9], [1.12, 0.55]); s.dab(1.33, 0.93, 0.18, 0.11, 1.1, '#c4473d', 1); };
const kiteSky: Shot = (s) => { sky(s, 1, '#4f93c6', '#a9d0e6'); for (const [x, y, r] of [[0.3, 0.76, 0.2], [1.2, 0.84, 0.26], [1.35, 0.2, 0.12]] as const) for (let i = 0; i < 9; i++) spot(s, x + s.about(r), y + s.about(r * 0.3), r * 0.7, r * 0.4, '#ffffff', 0.5); const p: Point[] = [[0.8, 0.1], [1.02, 0.34], [0.72, 0.7], [0.56, 0.28]], m: Point = [0.77, 0.32]; ['#d0473b', '#e8b13c', '#d0473b', '#f0e6d2'].forEach((c, i) => { s.shape([p[i]!, p[(i + 1) % 4]!, m], c, 1, true); }); s.line([p[0]!, p[2]!], 0.008, '#5b3a24'); s.line([p[1]!, p[3]!], 0.008, '#5b3a24'); const t: Point[] = [[0.72, 0.7], [0.62, 0.8], [0.7, 0.9], [0.58, 1.02]]; s.line(t, 0.008, '#f4f0e4'); for (const [x, y] of [[0.65, 0.77], [0.68, 0.87]] as const) for (const e of [-1, 1]) s.dab(x + e * 0.03, y, 0.06, 0.035, e * 0.5, '#e8b13c', 1); };
const sandals: Shot = (s) => { s.fill('#a8845a'); s.times(7, (i) => { s.shape(box(-0.1, i * 0.16, 1.7, 0.15), tone('#b08c62', s.about(0.07)), 1, true); s.line([[-0.1, i * 0.16 + 0.155], [1.6, i * 0.16 + 0.155]], 0.014, '#54391f'); }); for (const e of [-1, 1]) { const q = e * 0.14 - 0.08, x = 0.75 + e * 0.2, at = (u: number, v: number): Point => [x + u * Math.cos(q) - v * Math.sin(q), 0.5 + u * Math.sin(q) + v * Math.cos(q)], sole = [at(-0.12, -0.2), at(0.02, -0.33), at(0.14, -0.2), at(0.11, 0.05), at(0.11, 0.24), at(0, 0.33), at(-0.1, 0.24), at(-0.09, 0.05)]; spot(s, x + 0.05, 0.56, 0.24, 0.44, '#2a1c10', 0.7); s.shape(sole.map(([u, v]): Point => [u + 0.012, v + 0.016]), '#5b4030'); s.shape(sole, '#d8b487'); s.line([at(-0.13, -0.12), at(0, -0.2), at(0.14, -0.12)], 0.09, '#4f8fae'); s.line([at(-0.12, 0.02), at(0, -0.06), at(0.13, 0.02)], 0.055, '#4f8fae'); s.line([at(-0.1, 0.2), at(0, 0.12), at(0.12, 0.2)], 0.05, '#4f8fae'); s.dot(...at(0.1, 0.17), 0.02, '#e9e4d2'); s.line([at(-0.12, -0.14), at(0, -0.225), at(0.12, -0.14)], 0.014, '#a9d0e0', 0.8); } };
/** A bare sandy yard within brick walls, one tree in it, looked at from five sides. */
const yard = (k: number): Shot => (s) => {
  const [x, h, corner, near] = ([[0.95, 0.5, 0.4, 1], [0.45, 0.44, 1.12, 1.15], [0.75, 0.56, 0.12, 0.8], [1.15, 0.4, 0.8, 1.3], [0.3, 0.52, 1.35, 0.9]] as const)[k]!, wall = '#a86a4e';
  sky(s, 0.5, '#a9c6d8', '#e4e8e2'); s.shape([[-0.1, 0.16], [corner, 0.26], [1.6, 0.18], [1.6, h + 0.12], [corner, h], [-0.1, h + 0.14]], wall, 1, true); s.inside([[-0.1, 0.16], [corner, 0.26], [corner, h], [-0.1, h + 0.14]], () => { s.fill('#7a4a38', 0.35); }, true);
  for (let r = 0; r < 13; r++) { const t = r / 12, a = 0.16 + (h - 0.02) * t, b = 0.26 + (h - 0.26) * t, c = 0.18 + (h - 0.06) * t; s.line([[-0.1, a], [corner, b], [1.6, c]], 0.005, '#d9b8a2', 0.6, { sharp: true }); for (let i = 0; i < 14; i++) { const u = i * 0.12 + (r % 2) * 0.06 - 0.05, on = u < corner ? a + (b - a) * (u + 0.1) / (corner + 0.1) : b + (c - b) * (u - corner) / (1.6 - corner); s.shape(box(u, on + 0.004, 0.1, 0.022), tone(wall, s.about(0.12)), 0.6, true); } } s.line([[-0.1, 0.155], [corner, 0.255], [1.6, 0.175]], 0.026, '#c9b8a4', 1, { sharp: true });
  s.shape([[-0.1, h + 0.14], [corner, h], [1.6, h + 0.12], [1.6, 1.2], [-0.1, 1.2]], s.fade([0, h], [0, 1], '#e0cda6', '#cdb383'), 1, true); strewn(s, 90, [h + 0.14, 1], ['#b89c6a', '#efe2c2'], 0.12, 0.014, 0, 0.4); const y = h + 0.2; spot(s, x + 0.18, y + 0.02, 0.42 * near, 0.06, '#5b4a30', 0.75); s.pen([[x, y + 0.02], [x + 0.02, y - 0.16 * near], [x - 0.01, y - 0.34 * near]], 0.05 * near, '#5d4a38', { taper: 0.1 }); for (const e of [-1, 1]) s.pen([[x, y - 0.24 * near], [x + e * 0.12 * near, y - 0.4 * near]], 0.026 * near, '#5d4a38'); for (const [u, v] of [[-0.14, -0.4], [0.14, -0.42], [0, -0.54], [0, -0.38]] as const) clump(s, 42, [x + u * near, y + v * near], 0.15 * near, 0.12 * near, '#40592f', '#9fb56a', 0.06);
};

const each = (n: number, of: (k: number) => Shot): Shot[] => Array.from({ length: n }, (_, k) => of(k));
const PLANK = '#a58a68', graySea: Two = ['#a3b3b8', '#566c76'];
const lakeJetty = jetty(PLANK, ['#a9c6d8', '#e9ede4'], ['#9dbac4', '#48707f']), oldBoat = rowboat('#8a7358', (s) => { sky(s, 0.3, '#c5d0cf', '#dfe3da'); ridge(s, 0.3, 0.2, 8, '#6d806a', 0.9); water(s, 0.26, ['#a4b3ac', '#5c716c']); });

/** Photographs on one sheet, `columns` to a row, each within its white border. `mark` goes over one of them, in shares of its cell. */
const contact = (columns: number, shots: readonly Shot[], border = 0.045, paper = '#f2f0e9', mark?: (s: Sheet, i: number) => void): Layout => (s) => {
  const w = s.w / columns, h = s.h / Math.ceil(shots.length / columns); s.surface = { tooth: 0.08, pigment: 0, impasto: 0 };
  shots.forEach((shot, i) => { s.within({ x: i % columns * w, y: Math.floor(i / columns) * h, w, h }, (q) => { q.fill(paper); photo(q, { x: border, y: border, w: q.w - 2 * border, h: q.h - 2 * border }, shot); mark?.(q, i); }); });
};
/** One photograph in its frame: the light falls off a little toward its corners. */
export function photo(s: Sheet, at: { x: number; y: number; w: number; h: number }, shot: Shot): void {
  s.within(at, (r) => { r.c.save(); r.c.translate(r.w / 2 - 0.75, 0); shot(r); r.c.restore(); r.fill(r.glow([r.w / 2, 0.45], 0.4, 1.05, 'rgba(255,250,240,0.06)', 'rgba(24,20,28,0.2)')); });
}

/** Every photograph an album or a page takes one by one. */
export const SHOTS = {
  veranda: old(veranda, 1, '#d8cdb8', 0.1), palms: old(palmRoad, 1, '#d8cdb8', 0.1), bus: old(cityBus, 1, '#d8cdb8', 0.1), garland: old(garland, 0.45, '#e9c9a0', 0.28), car: old(weddingCar, 0.45, '#e9c9a0', 0.28), cake: old(tiers, 0.45, '#e9c9a0', 0.28), rings: old(bands, 0.45, '#e9c9a0', 0.28),
  hat: sunHat, pool: wading, berries, pail, kite: kiteSky, sandals,
} as const satisfies Record<string, Shot>;

export const PHOTOS: Record<string, Layout> = {
  lakeside: contact(3, [fog, lakeJetty, reeds, willow, evening, oldBoat], undefined, undefined, (s, i) => { if (i === 5) { s.dot(1.3, 0.16, 0.085, '#3f8f55'); s.dot(1.28, 0.14, 0.05, '#6fb37c', 0.5); } }),
  seaside: contact(4, [sea, shore, parasol, rowboat('#bf4238', (s) => { sky(s, 0.3, '#9cc4d8', '#e2ebe8'); water(s, 0.24, ['#84b0be', '#5d93a6']); sand(s, 0.44); }, 0), jetty('#6f655a', ['#8d9ba3', '#c9cfd0'], graySea, 0.5), dunes, ferry]),
  plants: contact(3, [aloe(0), aloe(1), aloe(2), jade(0), jade(1), jade(2), peony(0), peony(1), peony(2)]),
  goal: contact(2, [goal(0.2, 0.86), goal(0.42, 0.84), goal(0.66, 0.82), goal(1.06, 0.76, true)]),
  playground: contact(3, [slide, swings, sandbox, seesaw, climber]),
  socks: contact(4, each(8, socks)),
  bouquets: contact(4, each(12, bouquet), 0.06),
  yard: contact(2, each(5, yard)),
  shores: contact(1, [lakeJetty, fog]),
  hills: contact(1, [lake]),
};
