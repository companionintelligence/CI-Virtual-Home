import { blend, tone } from '../color';
import type { Layout } from '../layouts';
import type { Point, Sheet } from '../sheet';

type Paint = string | CanvasGradient;
type Numbers = readonly number[];
const GRAY = '#8f9092', PALE = '#c9c9c4', DARK = '#55585c', MARKER = '#2a2c31', LEAD = '#6d6f73', RED = '#c2392b', GREEN = '#3a8c54', YELLOW = '#e9b93a', NAVY = '#1c2947', TAU = Math.PI * 2;

/** Points from a row of x and y, scaled and moved to (x, y). */
const at = (list: Numbers, x = 0, y = 0, kx = 1, ky = kx): Point[] => Array.from({ length: list.length / 2 }, (_, i): Point => [x + list[i * 2]! * kx, y + list[i * 2 + 1]! * ky]);
const bar = (s: Sheet, color: Paint, x: number, y: number, w: number, h: number, alpha = 1): void => { s.shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color, alpha, true); };
/** A shape with straight edges through a row of x and y. */
const cut = (s: Sheet, color: Paint, ...path: number[]): void => { s.shape(at(path), color, 1, true); };
const rule = (s: Sheet, color: string, width: number, ...path: number[]): void => { s.line(at(path), width, color, 1, { sharp: true }); };
const oval = (s: Sheet, color: Paint, x: number, y: number, rx: number, ry = rx, alpha = 1): void => { const { c } = s; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.globalAlpha = alpha; c.fillStyle = color; c.fill(); c.globalAlpha = 1; };
/** Lines of print, the last of several short. */
function print(s: Sheet, x: number, y: number, to: number, n = 1, step = 0.03, color = GRAY, width = 0.009): void {
  for (let i = 0; i < n; i++) for (let a = x, end = n > 1 && i === n - 1 ? x + (to - x) * s.between(0.35, 0.7) : to; a < end - width * 2;) {
    const e = Math.min(end, a + width * s.between(4, 11));
    s.line([[a, y + i * step], [e, y + i * step]], width, color); a = e + width * 1.9;
  }
}
/** A marker run round an oval, `turns` times. */
function ring(s: Sheet, x: number, y: number, rx: number, ry: number, color: string, width = 0.014, turns = 1.06): void {
  const from = s.between(-2.6, -1.9);
  s.pen(s.times(Math.round(turns * 20), (_, t): Point => { const a = from + t * turns * TAU, k = 1 + 0.05 * Math.sin(a * 0.5 + from) + s.about(0.012); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }), width, color, { taper: 0.3, uneven: 0.35 });
}
function arrow(s: Sheet, [x, y]: Point, [u, v]: Point, color: string, width: number, head: number): void {
  const a = Math.atan2(v - y, u - x);
  s.pen([[x, y], [(x + u) / 2 + s.about(width), (y + v) / 2 + s.about(width)], [u, v]], width, color, { taper: 0.1 });
  for (const t of [2.55, -2.55]) s.pen([[u, v], [u + Math.cos(a + t) * head * 0.5, v + Math.sin(a + t) * head * 0.5], [u + Math.cos(a + t) * head, v + Math.sin(a + t) * head]], width, color, { taper: 0.2 });
}
/** A box with round corners in one go of a marker. */
function drawnBox(s: Sheet, x: number, y: number, w: number, h: number, color: string, width: number, r = 0.05): void {
  const path: Point[] = [];
  for (const [cx, cy, from] of [[x + w - r, y + r, 3], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]] as const) for (const t of [0, 0.5, 1]) { const a = (from + t) * TAU / 4; path.push([cx + Math.cos(a) * r + s.about(0.006), cy + Math.sin(a) * r + s.about(0.006)]); }
  s.pen([...path, path[0]!, path[1]!], width, color, { taper: 0.1, uneven: 0.25 });
}
/** A street or cinema seat from the front: `x` its middle, `y` its foot, `k` its width. */
function seat(s: Sheet, x: number, y: number, k: number, color: string, dark: string): void {
  const block = (c: string, x0: number, y0: number, x1: number, y1: number, r: number): void => { const { c: g } = s; g.beginPath(); g.roundRect(x + x0 * k, y + y0 * k, (x1 - x0) * k, (y1 - y0) * k, r * k); g.fillStyle = c; g.fill(); };
  block(dark, -0.42, -0.2, 0.42, 0, 0.03);
  block(color, -0.36, -1.12, 0.36, -0.4, 0.16);
  block(dark, -0.36, -0.52, 0.36, -0.3, 0.05); block(color, -0.38, -0.5, 0.38, -0.26, 0.1);
  for (const side of [-0.42, 0.42]) { block(dark, side - 0.06, -0.55, side + 0.06, 0, 0.03); block(color, side - 0.09, -0.66, side + 0.09, -0.53, 0.06); }
}
/** A round festival tent: `paint` gets each stripe and its number; the last calls are the way in and the flag. */
function tent(x: number, y: number, k: number, paint: (path: Point[], stripe: number) => void): void {
  const n = 9, edge = (i: number, r: number, fall: number): Point => { const a = Math.PI * (1 - i / n); return [x + Math.cos(a) * r * k, y - 0.42 * k + Math.sin(a) * fall * k]; };
  for (let i = 0; i < n; i++) paint([edge(i, 0.5, 0.04), edge(i + 1, 0.5, 0.04), [edge(i + 1, 0.5, 0)[0], y + Math.sin(Math.PI * (i + 1) / n) * 0.05 * k], [edge(i, 0.5, 0)[0], y + Math.sin(Math.PI * i / n) * 0.05 * k]], i);
  for (let i = 0; i < n; i++) { const a = edge(i, 0.6, 0.07), e = edge(i + 1, 0.6, 0.07); paint([[x, y - 0.95 * k], [x + (a[0] - x) * 0.42, y - 0.68 * k], a, [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2 + 0.07 * k], e, [x + (e[0] - x) * 0.42, y - 0.68 * k]], i + 1); }
  paint([[x - 0.09 * k, y + 0.05 * k], [x - 0.05 * k, y - 0.3 * k], [x, y - 0.36 * k], [x + 0.05 * k, y - 0.3 * k], [x + 0.09 * k, y + 0.05 * k]], -1);
  paint([[x, y - 0.95 * k], [x, y - 1.16 * k], [x - 0.2 * k, y - 1.1 * k], [x, y - 1.04 * k]], -2);
}
/** What is left of folds: upright ones at `xs`, one across at half the height. */
const folded = (s: Sheet, xs: Numbers): void => { const { w, h } = s; for (const x of xs) { bar(s, s.fade([x - 0.07, 0], [x, 0], 'rgba(70,58,40,0)', 'rgba(70,58,40,0.13)'), x - 0.07, 0, 0.07, h); s.line([[x + 0.003, 0], [x + 0.003, h]], 0.005, '#fffaf0', 0.45); } bar(s, s.fade([0, h / 2], [0, h / 2 + 0.07], 'rgba(70,58,40,0.13)', 'rgba(70,58,40,0)'), 0, h / 2, w, 0.07); s.line([[0, h / 2 - 0.003], [w, h / 2 - 0.003]], 0.005, '#fffaf0', 0.45); };
const crescent = (s: Sheet, x: number, y: number, r: number): void => { s.shape([...s.times(12, (_, t): Point => [x + Math.cos(1.2 + t * 4) * r, y + Math.sin(1.2 + t * 4) * r]), ...s.times(9, (_, t): Point => [x + r * 0.42 + Math.cos(4.9 - t * 3.5) * r * 0.78, y - r * 0.1 + Math.sin(4.9 - t * 3.5) * r * 0.8])], '#f0cf5b', 1, true); };
const snowfall = (s: Sheet, n: number, r: number, to = s.h): void => { for (let i = 0; i < n; i++) s.dot(s.random() * s.w, s.random() * to, r * s.between(0.5, 1.2), '#f4f3ee', 0.92); };

/** A red and white lighthouse on its rock, 1 by 1.5. */
function lighthouse(s: Sheet, night = false): void {
  const wide = (y: number): number => 0.075 + (y - 0.5) * 0.075, sky = night ? ['#16264a', '#2b4a72', '#5f7f98'] : ['#8fb4c6', '#c4d6d4', '#f0e2c6'], x = 0.52;
  s.fill(s.fade([0, 0], [0, 1.1], ...sky));
  if (night) for (const side of [-1, 1]) cut(s, s.fade([x, 0.42], [x + side * 0.6, 0.42], 'rgba(246,220,140,0.75)', 'rgba(246,220,140,0)'), x, 0.42, x + side * 0.62, 0.3, x + side * 0.62, 0.56);
  else for (const [cx, cy, k] of [[0.2, 0.3, 0.2], [0.82, 0.62, 0.17], [0.74, 0.16, 0.12]] as const) for (const o of [-0.7, 0, 0.6]) oval(s, '#f3efe4', cx + o * k, cy + Math.abs(o) * k * 0.12, k * (0.62 - Math.abs(o) * 0.25), k * (0.24 - Math.abs(o) * 0.1), 0.85);
  bar(s, s.fade([0, 1.03], [0, 1.5], ...(night ? ['#1f3f60', '#122844'] : ['#5b93a8', '#2f6179'])), 0, 1.03, 1, 0.5);
  s.times(9, (_, t) => { const y = 1.06 + t * 0.4, a = s.between(0, 0.6); s.line([[a, y], [a + 0.12, y - 0.008], [a + s.between(0.25, 0.4), y]], 0.007, night ? '#5f86a3' : '#b9d3d6', 0.7); });
  s.shape(at([0.12, 1.32, 0.16, 1.2, 0.27, 1.16, 0.33, 1.05, 0.46, 1.0, 0.62, 1.01, 0.72, 1.08, 0.84, 1.14, 0.9, 1.25, 0.96, 1.33, 0.7, 1.38, 0.4, 1.37]), night ? '#2c3540' : '#6d6a66', 1, true);
  s.shape(at([0.33, 1.05, 0.46, 1.0, 0.5, 1.1, 0.42, 1.24, 0.27, 1.16]), night ? '#3c4753' : '#918b82', 1, true); s.shape(at([0.62, 1.01, 0.72, 1.08, 0.7, 1.22, 0.58, 1.13]), night ? '#364250' : '#837d75', 1, true);
  s.line(at([0.08, 1.35, 0.25, 1.32, 0.42, 1.375, 0.62, 1.36, 0.8, 1.385, 0.98, 1.34]), 0.022, night ? '#9fb7c4' : '#f1f0e8', 0.85);
  for (let i = 0; i < 6; i++) { const a = 0.5 + i * 0.09, e = a + 0.0905; cut(s, i % 2 ? '#f1ebdd' : '#c23f2f', x - wide(a), a, x + wide(a), a, x + wide(e), e, x - wide(e), e); }
  cut(s, s.fade([x - 0.1, 0], [x + 0.11, 0], 'rgba(255,250,235,0.2)', 'rgba(30,26,40,0)', 'rgba(30,26,40,0.42)'), x - wide(0.5), 0.5, x + wide(0.5), 0.5, x + wide(1.04), 1.04, x - wide(1.04), 1.04);
  for (const y of [0.64, 0.82]) bar(s, night ? '#f2cf66' : '#39444e', x - 0.014, y, 0.028, 0.045);
  s.shape(at([-0.026, 1.04, -0.026, 0.975, 0, 0.955, 0.026, 0.975, 0.026, 1.04], x), '#3a3f46', 1, true);
  bar(s, '#363d46', x - 0.105, 0.487, 0.21, 0.018); for (const o of [-0.1, -0.05, 0, 0.05, 0.1]) rule(s, '#363d46', 0.006, x + o, 0.49, x + o, 0.445); rule(s, '#363d46', 0.007, x - 0.1, 0.446, x + 0.1, 0.446);
  bar(s, '#f4d777', x - 0.046, 0.385, 0.092, 0.104); for (const o of [-0.046, 0, 0.046]) rule(s, '#363d46', 0.008, x + o, 0.385, x + o, 0.488);
  s.shape(at([-0.062, 0.39, -0.045, 0.345, 0, 0.318, 0.045, 0.345, 0.062, 0.39], x), '#b43a2c', 1, true); rule(s, '#363d46', 0.008, x, 0.32, x, 0.28);
}

/** An arcade round a paved court; the light of the first color falls from the upper left, the shade is the second. */
function court(s: Sheet, light: string, shade: string): void {
  const { w, h } = s, y = h * 0.6, n = Math.max(3, Math.round(w * 4)), step = w / n, wall = blend(light, '#f4e6cf', 0.45), dark = blend(shade, light, 0.14), foot = h * 1.02;
  s.fill(s.fade([0, 0], [0, h * 0.3], blend(light, '#a9c1cf', 0.55), light));
  bar(s, wall, 0, h * 0.13, w, y - h * 0.13); bar(s, tone(wall, -0.07), 0, h * 0.13, w, h * 0.022); bar(s, tone(wall, -0.12), 0, h * 0.152, w, 0.006);
  bar(s, s.fade([0, y], [0, foot], blend(light, shade, 0.22), blend(light, '#f4dfb8', 0.35)), 0, y, w, foot - y);
  // Joints of the paving run to a point on the skyline.
  for (let i = -9; i <= 9; i++) rule(s, blend(light, shade, 0.42), 0.005, w / 2 + i * step * 0.5, y, w / 2 + i * step * 1.7, foot);
  for (const t of [0.05, 0.13, 0.25, 0.42, 0.66]) rule(s, blend(light, shade, 0.42), 0.005, 0, y + (foot - y) * t, w, y + (foot - y) * t);
  for (let i = 0; i < n; i++) {
    const x = i * step, r = step * 0.37, top = h * 0.24 + r;
    // What shows through an arch: the far wall in shade, with a small lit door.
    s.shape([[x + step / 2 - r, y], ...s.times(11, (_, t): Point => [x + step / 2 - Math.cos(t * Math.PI) * r, top - Math.sin(t * Math.PI) * r]), [x + step / 2 + r, y]], s.fade([0, h * 0.2], [0, y], tone(dark, -0.05), dark), 1, true);
    cut(s, blend(dark, light, 0.32), x + step / 2 - r, y, x + step / 2 - r, y - r * 0.5, x + step / 2 + r * 0.35, y);
  }
  for (let i = 0; i <= n; i++) {
    const x = i * step, r = step * 0.12;
    cut(s, blend(shade, light, 0.12), x - r, y, x + r, y, x + r * 3 + step * 1.15, foot, x - r * 1.2 + step * 0.9, foot);
    bar(s, s.fade([x - r, 0], [x + r, 0], tone(wall, 0.05), blend(wall, shade, 0.25), blend(wall, shade, 0.62)), x - r, h * 0.24 + step * 0.36, r * 2, y - h * 0.24 - step * 0.36);
    for (const [v, k] of [[h * 0.24 + step * 0.33, 1.5], [y - h * 0.02, 1.35]] as const) bar(s, s.fade([x - r * k, 0], [x + r * k, 0], tone(wall, 0.06), blend(wall, shade, 0.5)), x - r * k, v, r * k * 2, h * 0.02);
  }
}

/** Shores of the lands, in degrees east and north. */
const LANDS: readonly Numbers[] = [
  [-168, 66, -156, 71, -128, 70, -108, 68, -95, 71, -82, 68, -94, 60, -93, 57, -82, 55, -80, 51, -77, 57, -78, 62, -70, 60, -62, 57, -56, 52, -66, 50, -61, 46, -70, 43, -76, 36, -81, 31, -80, 26, -84, 30, -95, 29, -97, 22, -91, 18, -87, 21, -88, 16, -83, 11, -77, 8, -83, 8, -94, 16, -105, 20, -113, 31, -109, 23, -117, 32, -124, 41, -124, 48, -134, 58, -150, 60, -163, 55, -158, 59, -166, 62],
  [-77, 8, -72, 12, -62, 10, -51, 4, -50, 0, -35, -6, -39, -14, -41, -22, -48, -27, -57, -36, -65, -42, -68, -54, -75, -50, -73, -38, -70, -19, -81, -5, -78, 2],
  [-6, 35, 10, 37, 11, 33, 20, 31, 32, 31, 37, 21, 43, 12, 51, 12, 41, -2, 40, -15, 35, -20, 32, -28, 27, -34, 18, -34, 12, -17, 13, -8, 9, 4, -8, 4, -17, 14, -16, 22, -10, 31],
  [-9, 37, -9, 43, -2, 43, -4, 48, 4, 52, 8, 57, 11, 54, 20, 54, 24, 59, 29, 60, 22, 61, 25, 65, 17, 62, 16, 56, 12, 56, 6, 58, 5, 62, 15, 69, 28, 71, 41, 67, 34, 66, 45, 68, 68, 69, 70, 73, 81, 73, 104, 77, 130, 72, 160, 70, 180, 69, 178, 63, 163, 59, 157, 51, 156, 58, 162, 62, 142, 59, 136, 54, 141, 51, 131, 43, 128, 39, 129, 35, 125, 38, 118, 39, 122, 31, 117, 23, 107, 20, 109, 12, 105, 9, 101, 13, 104, 1, 98, 10, 95, 16, 88, 22, 80, 14, 77, 8, 72, 21, 57, 25, 49, 30, 56, 26, 59, 22, 45, 13, 35, 28, 35, 36, 27, 37, 27, 41, 41, 41, 38, 46, 31, 46, 28, 42, 23, 40, 22, 37, 14, 45, 18, 40, 16, 38, 9, 44, 3, 43, -2, 37],
  [-5, 50, 1, 51, 0, 53, -2, 56, -3, 59, -6, 57, -3, 54, -5, 52, -3, 51], [-6, 52, -10, 52, -9, 55, -6, 55], [-22, 64, -14, 65, -17, 67, -23, 66], [-44, 60, -41, 65, -22, 71, -18, 77, -30, 82, -60, 81, -69, 76, -54, 70],
  [131, 32, 140, 35, 145, 43, 141, 45, 139, 38, 132, 34], [44, -25, 47, -25, 50, -15, 44, -17], [114, -22, 129, -13, 136, -12, 140, -18, 142, -11, 153, -26, 150, -38, 141, -38, 131, -32, 116, -35], [167, -46, 172, -43, 175, -38, 173, -35, 178, -38, 171, -46],
  [109, 1, 117, 6, 116, -4, 110, -3], [95, 5, 105, -5, 103, -5], [131, -1, 150, -10, 138, -8], [120, 18, 126, 7, 122, 9], [-85, 22, -75, 20, -80, 23], [-80, 73, -63, 66, -74, 65, -88, 72], [-122, 75, -100, 74, -85, 76, -70, 82, -95, 79],
];
const north = (lat: number): number => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));

/** A stall under a striped awning, its foot at (x, y) and `k` wide. */
function stall(s: Sheet, x: number, y: number, k: number, color: string, lean: number): void {
  const n = 7, up = y - k * 0.95, low = y - k * 0.62;
  bar(s, s.fade([0, low], [0, y], '#f0a95a', '#a85a35'), x + k * 0.05, low, k * 0.9, k * 0.4);
  for (let i = 0; i < 9; i++) s.dot(x + k * (0.12 + i * 0.095), y - k * 0.265 - (i % 2) * k * 0.03, k * 0.05, ['#c4472f', '#e0a63c', '#6f8f4a'][i % 3]!);
  bar(s, '#6b4030', x + k * 0.03, y - k * 0.25, k * 0.94, k * 0.25); for (const t of [0.34, 0.66]) rule(s, '#4b2b26', 0.005, x + k * t, y - k * 0.25, x + k * t, y);
  for (const t of [0.03, 0.95]) bar(s, '#2a2230', x + k * t, low, k * 0.025, y - low);
  for (let i = 0; i < n; i++) {
    const a = x - k * 0.06 + i / n * k * 1.12, e = a + k * 1.12 / n + 0.001, u = x + k * lean + i / n * k * 0.9;
    s.shape([[u, up], [u + k * 0.9 / n + 0.001, up], [e, low], [(a + e) / 2 + k * 0.045, low + k * 0.075], [(a + e) / 2 - k * 0.045, low + k * 0.075], [a, low]], i % 2 ? '#f0e3c8' : color, 1, true);
  }
}
const FIGURE = [0.46, 0.25, 0.3, 0.22, 0.13, 0.02, 0.05, 0.06, 0.2, 0.32, 0.36, 0.42, 0.37, 0.58, 0.28, 0.74, 0.08, 0.92, 0, 1.2, 0.1, 1.23, 0.21, 1.0, 0.45, 0.86, 0.66, 1.0, 0.92, 1.14, 1, 1.06, 0.78, 0.84, 0.63, 0.66, 0.57, 0.54, 0.62, 0.42, 0.84, 0.38, 1.02, 0.18, 0.95, 0.12, 0.76, 0.25, 0.56, 0.26];
const HEART = [0, -0.18, 0.14, -0.4, 0.4, -0.42, 0.52, -0.16, 0.38, 0.14, 0, 0.5, -0.38, 0.14, -0.52, -0.16, -0.4, -0.42, -0.14, -0.4];

/** Photographs: a soft backdrop, and the light from the upper left. */
const backdrop = (s: Sheet, from: string, to: string, table: string): void => { s.surface = { tooth: 0.12, pigment: 0.1, impasto: 0 }; s.fill(s.fade([0, 0], [s.w, 0.7], from, to)); bar(s, s.fade([0, 0.66], [0, 1], table, tone(table, -0.12)), 0, 0.66, s.w, 0.4); };
const blurred = (s: Sheet, r: number, paint: () => void): void => { const { c } = s; c.filter = `blur(${r * s.px[1]}px)`; paint(); c.filter = 'none'; };
const SHADOW = 'rgba(30,20,12,0.42)';

const PHOTOS: Record<string, Layout> = {
  wheel: (s) => {
    const x = s.w / 2; backdrop(s, '#6f5b45', '#3f3226', '#94683f');
    blurred(s, 0.03, () => { oval(s, SHADOW, x + 0.08, 0.8, 0.52, 0.12); });
    const side = s.fade([x - 0.46, 0], [x + 0.46, 0], '#e6b04a', '#d39331', '#8d5519');
    oval(s, side, x, 0.72, 0.46, 0.15); bar(s, side, x - 0.46, 0.42, 0.92, 0.3); oval(s, s.fade([x - 0.4, 0.3], [x + 0.4, 0.5], '#f6d98c', '#e2ac4d'), x, 0.42, 0.46, 0.15);
    s.line(s.round(x, 0.42, 0.43, { ry: 0.135, wobble: 0.002 }), 0.01, '#b97f2c', 0.6, { closed: true }); for (const y of [0.52, 0.63]) s.line(s.times(9, (_, t): Point => [x - 0.45 + t * 0.9, y + Math.sin(t * Math.PI) * 0.14]), 0.008, '#8d5a1e', 0.45);
  },
  goat: (s) => {
    const { w } = s; s.surface = { tooth: 0.12, pigment: 0.1, impasto: 0 }; s.fill(s.fade([0, 0], [0, 1], '#bcd0d6', '#d9dcc4', '#7f9a4f', '#5f7d38'));
    blurred(s, 0.05, () => { for (const [a, r] of [[0.1, 0.22], [0.45, 0.16], [1.2, 0.26]] as const) oval(s, '#6d8752', a, 0.38, r, r * 0.8); });
    for (let i = 0; i < 90; i++) { const a = s.random() * w, y = s.between(0.72, 1); s.line([[a, y], [a + s.about(0.02), y - 0.06]], 0.007, s.pick(['#87a452', '#4f6c2e', '#9db866']), 0.8); }
    const coat = s.fade([0, 0.36], [0, 0.7], '#f4efe3', '#c4b8a2');
    for (const [a, l] of [[0.5, 0.2], [0.6, 0.22], [0.9, 0.2], [0.99, 0.22]] as const) { s.shape(at([a, 0.6, a + 0.075, 0.6, a + 0.055, 0.7 + l * 0.9, a + 0.01, 0.7 + l * 0.9]), a === 0.5 || a === 0.9 ? '#a99d89' : '#e3dac7', 1, true); bar(s, '#4a4038', a + 0.008, 0.69 + l * 0.9, 0.05, 0.025); }
    s.shape(at([0.44, 0.42, 0.62, 0.4, 0.85, 0.41, 1.04, 0.38, 1.1, 0.5, 1.05, 0.63, 0.8, 0.68, 0.55, 0.66, 0.45, 0.58]), coat);
    s.shape(at([1.0, 0.42, 1.05, 0.26, 1.13, 0.18, 1.2, 0.24, 1.16, 0.42, 1.1, 0.54]), '#efe8d9'); s.shape(at([1.06, 0.17, 1.17, 0.14, 1.32, 0.27, 1.31, 0.33, 1.18, 0.31, 1.09, 0.26]), '#f6f1e6'); s.shape(at([1.22, 0.32, 1.27, 0.33, 1.23, 0.45]), '#e6ddca');
    s.pen(at([1.1, 0.16, 1.04, 0.05, 0.94, 0.03]), 0.03, '#6b5d4c', { taper: 0.6 }); s.pen(at([1.13, 0.15, 1.09, 0.03, 1.0, 0]), 0.03, '#7f705c', { taper: 0.6 }); s.shape(at([1.07, 0.19, 0.95, 0.2, 0.93, 0.25, 1.04, 0.25]), '#d9cdb8'); s.dot(1.19, 0.215, 0.012, '#2a231d'); s.pen(at([0.45, 0.44, 0.38, 0.38, 0.37, 0.46]), 0.045, '#e9e1d0');
  },
  can: (s) => {
    const x = s.w / 2, metal = s.fade([x - 0.24, 0], [x + 0.24, 0], '#8d9396', '#e7eaea', '#a9afb1', '#5c6367'); backdrop(s, '#8a7a62', '#5c4c3b', '#7a6248');
    blurred(s, 0.012, () => { for (let i = 0; i < 9; i++) bar(s, i % 2 ? '#75644e' : '#8b795f', i * 0.16, 0, 0.152, 0.66); }); blurred(s, 0.03, () => { oval(s, SHADOW, x + 0.1, 0.9, 0.34, 0.07); });
    s.shape(at([-0.24, 0.9, -0.24, 0.44, -0.2, 0.36, -0.11, 0.27, -0.11, 0.2, 0.11, 0.2, 0.11, 0.27, 0.2, 0.36, 0.24, 0.44, 0.24, 0.9, 0.12, 0.93, -0.12, 0.93], x), metal, 1, true);
    oval(s, metal, x, 0.9, 0.24, 0.045); s.shape(at([-0.15, 0.2, -0.14, 0.13, -0.06, 0.09, 0.06, 0.09, 0.14, 0.13, 0.15, 0.2], x), metal, 1, true); oval(s, '#d3d8d9', x, 0.105, 0.075, 0.018);
    for (const y of [0.46, 0.82]) s.line(s.times(9, (_, t): Point => [x - 0.24 + t * 0.48, y + Math.sin(t * Math.PI) * 0.035]), 0.014, '#6d7477', 0.8);
    for (const side of [-1, 1]) s.pen(at([side * 0.13, 0.25, side * 0.29, 0.26, side * 0.27, 0.42, side * 0.21, 0.42], x), 0.028, side < 0 ? '#c9cfd0' : '#666d71', { taper: 0.1 });
  },
  meadow: (s) => {
    const { w } = s; s.surface = { tooth: 0.12, pigment: 0.1, impasto: 0 }; s.fill(s.fade([0, 0], [0, 0.55], '#7fb0cf', '#dfe9e6'));
    blurred(s, 0.012, () => { for (const [a, y, r] of [[0.35, 0.16, 0.14], [0.5, 0.18, 0.1], [1.05, 0.26, 0.12]] as const) oval(s, '#f7f6f0', a, y, r, r * 0.35); s.shape([[0, 0.6], [0, 0.44], [0.3, 0.36], [0.62, 0.45], [0.95, 0.33], [w, 0.42], [w, 0.6]], '#8fa9a0'); });
    s.shape([[-0.1, 1.1], [-0.1, 0.58], [0.4, 0.5], [0.9, 0.55], [w + 0.1, 0.48], [w + 0.1, 1.1]], s.fade([0, 0.5], [0, 1], '#a4b95c', '#5f8436'));
    for (const [a, r] of [[1.05, 0.13], [1.14, 0.1], [0.99, 0.09]] as const) oval(s, s.fade([a - r, 0.3], [a + r, 0.5], '#6f9146', '#38552a'), a, 0.4, r, r * 1.1); bar(s, '#5a4330', 1.05, 0.48, 0.025, 0.09);
    for (let i = 0; i < 170; i++) { const y = 0.6 + s.random() ** 0.8 * 0.4, r = (y - 0.5) * 0.034; s.dot(s.random() * w, y, r, s.pick(['#f6f2e4', '#efc93f', '#d8613f', '#f6f2e4', '#7a9a45']), 0.95); }
  },
  barn: (s) => {
    const { w } = s; s.surface = { tooth: 0.12, pigment: 0.1, impasto: 0 }; s.fill(s.fade([0, 0], [0, 0.7], '#8eb8d0', '#e6e8dc'));
    blurred(s, 0.02, () => { s.shape([[0, 0.7], [0, 0.55], [0.4, 0.5], [w, 0.56], [w, 0.72]], '#7d9a63'); }); bar(s, s.fade([0, 0.68], [0, 1], '#8ea852', '#5c7a37'), 0, 0.68, w, 0.4);
    cut(s, '#7c2c22', 0.78, 0.44, 1.2, 0.4, 1.2, 0.74, 0.78, 0.82); cut(s, '#4d4a4c', 0.6, 0.12, 1.08, 0.13, 1.2, 0.24, 1.24, 0.42, 0.84, 0.46, 0.78, 0.26);
    cut(s, '#b23c2b', 0.24, 0.82, 0.24, 0.45, 0.33, 0.26, 0.52, 0.12, 0.7, 0.26, 0.8, 0.45, 0.8, 0.82); s.line(at([0.2, 0.47, 0.32, 0.255, 0.52, 0.105, 0.71, 0.255, 0.84, 0.47]), 0.022, '#f1ece0', 1, { sharp: true });
    for (let i = 1; i < 8; i++) rule(s, '#96301f', 0.005, 0.24 + i * 0.07, 0.82, 0.24 + i * 0.07, 0.42);
    bar(s, '#8f2f22', 0.38, 0.5, 0.28, 0.32); for (const a of [0.38, 0.52]) { s.line(at([a, 0.5, a + 0.14, 0.5, a + 0.14, 0.82, a, 0.82]), 0.014, '#f1ece0', 1, { closed: true, sharp: true }); rule(s, '#f1ece0', 0.012, a, 0.5, a + 0.14, 0.82); rule(s, '#f1ece0', 0.012, a + 0.14, 0.5, a, 0.82); }
    bar(s, '#2e2a2c', 0.46, 0.27, 0.12, 0.12); s.line(at([0.46, 0.27, 0.58, 0.27, 0.58, 0.39, 0.46, 0.39]), 0.012, '#f1ece0', 1, { closed: true, sharp: true });
  },
  wedge: (s) => {
    backdrop(s, '#5d6a63', '#39423f', '#a97d50'); blurred(s, 0.03, () => { cut(s, SHADOW, 0.2, 0.82, 1.2, 0.72, 1.28, 0.8, 0.4, 0.96); });
    cut(s, s.fade([0.2, 0.3], [1.1, 0.5], '#f9e3a0', '#efc868'), 0.18, 0.5, 0.92, 0.24, 1.18, 0.38); cut(s, s.fade([0.2, 0], [1.2, 0], '#f3cd6c', '#e0a840'), 0.18, 0.5, 1.18, 0.38, 1.18, 0.72, 0.18, 0.86); cut(s, '#b8752a', 1.18, 0.38, 0.92, 0.24, 1.21, 0.36, 1.21, 0.71, 1.18, 0.72);
    for (const [a, y, r] of [[0.36, 0.64, 0.045], [0.55, 0.74, 0.06], [0.72, 0.54, 0.05], [0.9, 0.67, 0.066], [1.06, 0.5, 0.036], [1.08, 0.65, 0.024], [0.48, 0.56, 0.026]] as const) { oval(s, '#a9701f', a, y, r, r * 0.9); oval(s, '#d49b3c', a + r * 0.18, y + r * 0.2, r * 0.76, r * 0.66); }
    for (const [a, y, r] of [[0.72, 0.37, 0.05], [0.95, 0.35, 0.034]] as const) oval(s, '#cd9438', a, y, r, r * 0.42);
  },
};

/** Two rounded shapes under a curved line of light: a printed abstract. */
const abstract: Layout = (s) => {
  const { h } = s, m = 0.09;
  s.surface = { tooth: 0.5, pigment: 0.4, impasto: 0 };
  s.within({ x: m, y: m, w: s.w - 2 * m, h: h - 2.4 * m }, (t) => {
    t.fill('#ece3d0'); const { h: H } = t;
    t.gouache(at([-0.1, 0.3, 0.2, 0.12, 0.55, 0.2, 0.68, 0.5, 0.5, 0.8, 0.1, 0.86, -0.1, 0.7]), '#31567f', 0.5); t.gouache(at([0.42, 0.62, 0.72, 0.5, 1.1, 0.6, 1.1, H - 0.18, 0.74, H - 0.1, 0.44, H - 0.36]), '#8ba08a', -0.4);
    t.gouache(at([0.1, H - 0.42, 0.34, H - 0.56, 0.56, H - 0.4, 0.5, H - 0.16, 0.24, H - 0.09, 0.08, H - 0.22]), '#c98f35', 0.9); t.gouache(t.round(0.76, 0.24, 0.13), '#c98f35', 0.2);
    t.pen(at([0.04, H - 0.06, 0.3, H * 0.62, 0.62, H * 0.44, 0.96, 0.06]), 0.022, '#2b3440', { taper: 0.5 });
  });
};
/** Upper left corner and side of the square that is taken out of the tall lighthouse. */
const CROP = [0.12, 0.24, 0.8] as const;
/** The three tools over the hooks of the key board, in marker on a square card. */
const TOOLS: Record<string, Layout> = {
  roller: (s) => { s.line(at([0.2, 0.2, 0.74, 0.2, 0.74, 0.4, 0.2, 0.4]), 0.034, MARKER, 1, { closed: true }); bar(s, '#6c7278', 0.24, 0.235, 0.46, 0.13); s.pen(at([0.76, 0.3, 0.86, 0.3, 0.86, 0.52, 0.5, 0.54, 0.48, 0.64]), 0.032, MARKER, { taper: 0.1 }); s.line(at([0.44, 0.64, 0.53, 0.64, 0.54, 0.88, 0.43, 0.88]), 0.034, MARKER, 1, { closed: true }); },
  clipboard: (s) => { s.line(at([0.24, 0.2, 0.76, 0.2, 0.76, 0.88, 0.24, 0.88]), 0.036, MARKER, 1, { closed: true, sharp: true }); s.shape(at([0.38, 0.13, 0.62, 0.13, 0.62, 0.26, 0.38, 0.26]), MARKER, 1, true); for (const y of [0.42, 0.55, 0.68]) s.pen(at([0.34, y, 0.5, y, 0.66, y]), 0.026, '#6c7278'); },
  brush: (s) => { s.c.save(); s.c.translate(0.5, 0.5); s.c.rotate(0.6); s.line(at([-0.045, -0.42, 0.045, -0.42, 0.06, 0.06, -0.06, 0.06]), 0.03, MARKER, 1, { closed: true }); bar(s, '#6c7278', -0.09, 0.07, 0.18, 0.1); s.shape(at([-0.1, 0.18, 0.1, 0.18, 0.11, 0.32, 0.02, 0.46, -0.08, 0.34]), MARKER); s.c.restore(); },
};

const PAINTED: Record<string, Layout> = {
  ...PHOTOS, ...TOOLS, abstract,
  // Large sheets on the wall.
  planner: (s) => {
    const { w } = s, X = (i: number): number => w * (0.03 + 0.188 * i), Y = (j: number): number => 0.13 + 0.14 * j;
    for (let i = 0; i < 5; i++) { print(s, X(i) + 0.05, 0.08, X(i) + 0.05 + s.between(0.12, 0.18), 1, 0, DARK, 0.018); for (let j = 0; j < 6; j++) print(s, X(i) + 0.014, Y(j) + 0.02, X(i) + 0.05, 1, 0, PALE, 0.007); }
    for (let i = 0; i <= 5; i++) rule(s, GRAY, 0.007, X(i), 0.045, X(i), Y(6)); for (let j = -1; j <= 6; j++) rule(s, GRAY, j === 0 ? 0.012 : 0.007, X(0), j < 0 ? 0.045 : Y(j), X(5), j < 0 ? 0.045 : Y(j));
    ring(s, X(3) + w * 0.094, Y(3) + 0.07, w * 0.093, 0.076, GREEN, 0.019, 1.12);
  },
  chart: (s) => {
    const { w } = s, x0 = 0.1, x1 = w - 0.07, y0 = 0.86, shape = (t: number): number => 0.07 + 0.02 * Math.sin(t * 21) + (t < 0.36 ? 0 : t < 0.56 ? 0.68 * Math.sin((t - 0.36) / 0.2 * Math.PI / 2) ** 2.2 : t < 0.74 ? 0.62 * Math.cos((t - 0.56) / 0.18 * Math.PI / 2) ** 1.7 + 0.06 : 0.06), curve = (late: number): Point[] => s.times(70, (_, t): Point => [x0 + t * (x1 - x0), y0 - shape(Math.max(0, t - late))]);
    for (let i = 0; i <= 24; i++) rule(s, i % 4 ? '#dde4e4' : '#bfccce', 0.005, x0 + i / 24 * (x1 - x0), 0.14, x0 + i / 24 * (x1 - x0), y0); for (let j = 0; j <= 12; j++) rule(s, j % 4 ? '#dde4e4' : '#bfccce', 0.005, x0, y0 - j * 0.06, x1, y0 - j * 0.06);
    rule(s, DARK, 0.011, x0, 0.13, x0, y0, x1, y0); print(s, x0, 0.07, x0 + 0.42, 1, 0, DARK, 0.018); for (let i = 0; i <= 6; i++) print(s, x0 + i / 6 * (x1 - x0) - 0.03, 0.905, x0 + i / 6 * (x1 - x0) + 0.03); for (let j = 0; j <= 3; j++) print(s, 0.04, y0 - j * 0.24, 0.082);
    const late = curve(0.13); let run = 0; late.forEach((p, i) => { const q = late[i + 1]; if (!q) return; const far = Math.hypot(q[0] - p[0], q[1] - p[1]); for (; run < far; run += 0.034) s.dot(p[0] + (q[0] - p[0]) * run / far, p[1] + (q[1] - p[1]) * run / far, 0.0088, '#83868a'); run -= far; });
    s.line(curve(0), 0.021, RED); rule(s, RED, 0.017, w - 0.52, 0.055, w - 0.43, 0.055); print(s, w - 0.4, 0.055, w - 0.26); for (let i = 0; i < 4; i++) s.dot(w - 0.51 + i * 0.026, 0.095, 0.0075, '#83868a'); print(s, w - 0.4, 0.095, w - 0.29);
  },
  /** With a second color, a paragraph ringed in it. The picture block is laid over the empty field. */
  proof: (s) => {
    const { h } = s; print(s, 0.09, 0.075, 0.42, 1, 0, DARK, 0.034); bar(s, '#dcd9d0', 0.08, 0.13, 0.84, 0.5);
    for (const x of [0.08, 0.53]) for (const [y, n] of [[0.7, 6], [0.96, 5], [1.18, 7]] as const) print(s, x, y, x + 0.39, n, 0.037, GRAY, 0.013); print(s, 0.44, h - 0.04, 0.56);
    if (s.colors[1]) ring(s, 0.73, 1.045, 0.25, 0.13, s.colors[1], 0.022, 1.1);
  },
  boxes: (s) => {
    for (const x of [0.09, 0.59, 1.09]) { drawnBox(s, x, 0.1, 0.37, 0.24, MARKER, 0.02); print(s, x + 0.07, 0.185, x + 0.29, 2, 0.06, GRAY, 0.014); arrow(s, [x + 0.185, 0.365], [0.775 + (x - 0.59) * 0.42, 0.615], MARKER, 0.019, 0.055); }
    drawnBox(s, 0.42, 0.64, 0.71, 0.27, MARKER, 0.022, 0.06); print(s, 0.53, 0.73, 1.02, 3, 0.055, GRAY, 0.014); ring(s, 0.775, 0.22, 0.245, 0.175, RED, 0.019, 2.12);
  },
  /** Parts lay their stickers over these: roof, stair, tables. */
  plans: (s) => {
    const line = (...p: number[]): void => { rule(s, MARKER, 0.008, ...p); }, thin = (...p: number[]): void => { rule(s, GRAY, 0.005, ...p); };
    for (const x of [0.52, 1.035]) rule(s, PALE, 0.005, x, 0.08, x, 0.92); for (const x of [0.08, 0.59, 1.1]) print(s, x, 0.88, x + 0.26, 2, 0.035, GRAY, 0.011);
    // A hipped roof with a wing and a chimney.
    line(0.07, 0.18, 0.46, 0.18, 0.46, 0.52, 0.31, 0.52, 0.31, 0.74, 0.07, 0.74, 0.07, 0.18); line(0.07, 0.18, 0.19, 0.35, 0.34, 0.35, 0.46, 0.18); line(0.46, 0.52, 0.34, 0.35); line(0.19, 0.35, 0.19, 0.62, 0.07, 0.74); line(0.19, 0.62, 0.31, 0.74); line(0.19, 0.35, 0.31, 0.52);
    for (let i = 1; i < 9; i++) thin(0.07 + i * 0.043, 0.185, 0.07 + i * 0.043, 0.185 + Math.min(i, 9 - i, 3.7) * 0.042); bar(s, '#d8d6cf', 0.37, 0.4, 0.045, 0.055); line(0.37, 0.4, 0.415, 0.4, 0.415, 0.455, 0.37, 0.455, 0.37, 0.4); thin(0.07, 0.12, 0.46, 0.12); for (const x of [0.07, 0.46]) thin(x - 0.012, 0.132, x + 0.012, 0.108);
    // A stair in section with its rail.
    const n = 9, step = (i: number): Point => [0.62 + i * 0.036, 0.74 - i * 0.05]; bar(s, '#d8d6cf', 0.57, 0.74, 0.42, 0.028); line(0.57, 0.74, 0.99, 0.74); line(...s.times(n, (i) => [...step(i), step(i)[0], step(i + 1)[1]]).flat(), 0.99, step(n)[1]); line(0.655, 0.74, 0.944, 0.33, 0.99, 0.33); bar(s, '#d8d6cf', 0.944, 0.29, 0.046, 0.04);
    for (let i = 0; i < n; i += 2) thin(step(i)[0] + 0.018, step(i + 1)[1], step(i)[0] + 0.018, step(i + 1)[1] - 0.15); line(0.63, 0.54, 0.93, 0.125, 0.99, 0.125); thin(0.57, 0.74, 0.57, 0.29); for (const y of [0.74, 0.29]) thin(0.558, y + 0.012, 0.582, y - 0.012);
    // Round tables with their chairs, from above.
    line(1.09, 0.16, 1.49, 0.16, 1.49, 0.76, 1.09, 0.76, 1.09, 0.62); line(1.09, 0.5, 1.09, 0.16); s.line(s.times(8, (_, t): Point => [1.09 + Math.sin(t * 1.57) * 0.12, 0.62 - Math.cos(t * 1.57) * 0.12]), 0.005, GRAY); thin(1.09, 0.62, 1.21, 0.62);
    for (const [x, y] of [[1.2, 0.28], [1.39, 0.3], [1.29, 0.46], [1.4, 0.64], [1.2, 0.69]] as const) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + x * 9; s.line(s.round(x + Math.cos(a) * 0.068, y + Math.sin(a) * 0.068, 0.017, { wobble: 0 }), 0.005, GRAY, 1, { closed: true }); } s.dot(x, y, 0.047, '#f4f1e8'); s.line(s.round(x, y, 0.046, { wobble: 0.002 }), 0.008, MARKER, 1, { closed: true }); }
  },
  park: (s) => {
    const { w } = s, lawn = '#c3cf9f', ink = '#5a5247', tree = (x: number, y: number, k: number): void => { bar(s, '#8a6a4a', x - k * 0.08, y - k * 0.4, k * 0.16, k * 0.4); s.shape(s.round(x, y - k * 0.75, k * 0.45, { wobble: 0.03 }), '#7f9c5b'); s.shape(s.round(x - k * 0.1, y - k * 0.85, k * 0.24, { wobble: 0.03 }), '#98b06c'); };
    s.surface.pigment = 0.6;
    s.shape(at([0.06, 0.12, 0.5, 0.07, 0.72, 0.2, 0.62, 0.5, 0.3, 0.56, 0.08, 0.48]), lawn); s.shape(at([0.86, 0.1, 1.48, 0.08, 1.5, 0.46, 1.2, 0.54, 0.88, 0.4]), lawn); s.shape(at([0.36, 0.7, 0.8, 0.58, 1.18, 0.68, 1.5, 0.62, 1.49, 0.93, 0.36, 0.94]), '#cfd7ac'); s.line([[0.03, 0.035], [w - 0.03, 0.035], [w - 0.03, 0.965], [0.03, 0.965]], 0.008, '#a39678', 1, { closed: true, sharp: true });
    s.line(at([0.17, 0.8, 0.34, 0.62, 0.7, 0.55, 0.8, 0.3, 0.92, 0.5, 1.22, 0.6, 1.32, 0.78]), 0.075, '#ece0c2');
    const path = at([0.2, 0.8, 0.35, 0.625, 0.56, 0.6, 0.72, 0.52, 0.79, 0.37, 0.86, 0.45, 0.98, 0.56, 1.18, 0.6, 1.27, 0.7]), { c } = s; c.save(); c.lineCap = 'butt'; c.setLineDash([0.05, 0.03]); s.line(path, 0.024, '#df7a26'); c.restore();
    // Bandstand, fountain, gate and tent.
    const roof = (c0: string, ...p: number[]): void => { cut(s, c0, ...p); }; oval(s, '#d9cbb0', 0.31, 0.45, 0.16, 0.04); bar(s, '#e9ddc6', 0.17, 0.4, 0.28, 0.05); for (let i = 0; i < 6; i++) bar(s, '#f5efe0', 0.18 + i * 0.05, 0.25, 0.014, 0.16); roof('#b5533c', 0.14, 0.27, 0.31, 0.13, 0.48, 0.27); roof('#8f3d2d', 0.31, 0.13, 0.39, 0.27, 0.48, 0.27); roof('#c9694f', 0.23, 0.27, 0.31, 0.13, 0.31, 0.27); s.dot(0.31, 0.12, 0.015, ink);
    oval(s, '#cfc6b4', 0.79, 0.27, 0.115, 0.045); oval(s, '#7fb0c4', 0.79, 0.262, 0.095, 0.033); bar(s, '#b8ae9c', 0.782, 0.16, 0.016, 0.1); oval(s, '#cfc6b4', 0.79, 0.165, 0.045, 0.014); for (const d of [-0.075, -0.04, 0.04, 0.075]) s.pen([[0.79, 0.13], [0.79 + d * 0.6, 0.095], [0.79 + d, d * d > 0.002 ? 0.24 : 0.17]], 0.012, '#7fb0c4');
    s.times(7, (i) => { tree(1.02 + i * 0.066, 0.36 - (i % 2) * 0.012, 0.15); }); for (const [x, y] of [[0.52, 0.2], [0.6, 0.28], [0.6, 0.84], [0.74, 0.9], [0.92, 0.83]] as const) tree(x, y, 0.13);
    for (const x of [0.08, 0.24]) { bar(s, '#a8977c', x, 0.7, 0.036, 0.2); s.dot(x + 0.018, 0.69, 0.024, '#a8977c'); } s.line(s.times(9, (_, t): Point => [0.116 + t * 0.124, 0.77 - Math.sin(t * Math.PI) * 0.07]), 0.011, ink); for (let i = 1; i < 6; i++) rule(s, ink, 0.007, 0.116 + i * 0.0207, 0.77 - Math.sin(i / 6 * Math.PI) * 0.07, 0.116 + i * 0.0207, 0.9); rule(s, ink, 0.009, 0.116, 0.84, 0.24, 0.84);
    tent(1.3, 0.88, 0.27, (p, i) => { s.shape(p, i === -1 ? '#5d3a33' : i === -2 ? '#df7a26' : i % 2 ? '#f3e8d0' : '#c4503c', 1, true); }); folded(s, [w * 0.25, w * 0.5, w * 0.75]);
  },
  /** The stub begins at 0.735 of the width; its holes are cut out of the card. */
  ticket: (s) => {
    const { w } = s, x = w * 0.735, m = (x + w) / 2, faded = '#b5564a'; s.surface = { tooth: 0.5, pigment: 0.5, impasto: 0 };
    s.line(at([0.09, 0.09, x - 0.08, 0.09, x - 0.08, 0.91, 0.09, 0.91]), 0.016, faded, 1, { closed: true, sharp: true }); s.line(at([0.125, 0.125, x - 0.115, 0.125, x - 0.115, 0.875, 0.125, 0.875]), 0.007, faded, 1, { closed: true, sharp: true });
    bar(s, faded, 0.2, 0.2, 0.36, 0.6); s.dot(0.38, 0.5, 0.135, '#f0e4c8'); s.dot(0.38, 0.5, 0.028, faded); for (let i = 0; i < 5; i++) s.dot(0.38 + Math.cos(i * TAU / 5 - 1.57) * 0.08, 0.5 + Math.sin(i * TAU / 5 - 1.57) * 0.08, 0.031, faded);
    bar(s, '#8b8780', 0.68, 0.27, 0.78, 0.12); bar(s, '#8b8780', 0.68, 0.45, 0.5, 0.075); print(s, 0.68, 0.64, 1.42, 3, 0.07, '#a9a49a', 0.018);
    seat(s, m, 0.5, 0.27, '#b8382c', '#7d231c'); bar(s, '#77746e', m - 0.17, 0.62, 0.34, 0.075); bar(s, '#77746e', m - 0.17, 0.745, 0.15, 0.075); ring(s, m - 0.095, 0.782, 0.13, 0.085, '#cf3327', 0.017, 1.12);
  },
  world: (s) => {
    const { w } = s, k = (w - 0.08) / 366, y = (lat: number): number => 0.06 + (north(83) - north(lat)) * k * 50.5, lands = LANDS.map((l) => Array.from({ length: l.length / 2 }, (_, i): Point => [0.045 + (l[i * 2]! + 174) * k, y(l[i * 2 + 1]!)]));
    s.surface.pigment = 0.55; bar(s, '#dcdedb', 0.035, 0.035, w - 0.07, 0.83);
    for (let i = 1; i < 12; i++) rule(s, '#cdd0cd', 0.005, 0.035 + i / 12 * (w - 0.07), 0.035, 0.035 + i / 12 * (w - 0.07), 0.865); for (const l of [60, 30, 0, -30]) rule(s, '#cdd0cd', 0.005, 0.035, y(l), w - 0.035, y(l));
    for (const l of lands) s.line(l, 0.016, '#c9c6b8', 1, { closed: true }); lands.forEach((l, i) => { s.shape(l, ['#d9c49a', '#cdb68c', '#e0cda6', '#d3bd92', '#d6bf90'][i % 5]!); s.line(l, 0.005, '#a8987a', 1, { closed: true }); });
    s.line([[0.035, 0.035], [w - 0.035, 0.035], [w - 0.035, 0.865], [0.035, 0.865]], 0.009, '#8d8a80', 1, { closed: true, sharp: true }); print(s, 0.05, 0.92, 0.4, 1, 0, DARK, 0.018); print(s, w - 0.5, 0.92, w - 0.05);
  },
  /** Fields for six prints, a strip of words under the first three, an empty one under the others, ringed. */
  prints: (s) => {
    for (const x of [0.105, 0.6, 1.09]) { print(s, x, 0.405, x + 0.33, 2, 0.034, DARK, 0.012); s.line(at([x - 0.01, 0.865, x + 0.36, 0.865, x + 0.36, 0.945, x - 0.01, 0.945]), 0.005, PALE, 1, { closed: true, sharp: true }); ring(s, x + 0.175, 0.905, 0.2, 0.058, RED, 0.014, 1.08); }
  },
  table: (s) => {
    const { w } = s, x = [0.06, 0.29, 0.5, 0.71, 0.92, 1.13, 1.4], top = 0.12, step = 0.0585, rows = 14; print(s, 0.11, 0.065, 0.55, 1, 0, DARK, 0.02);
    bar(s, '#d5dadb', x[0]!, top, x[6]! - x[0]!, step); for (let j = 2; j < rows; j += 2) bar(s, '#eceae4', x[0]!, top + j * step, x[6]! - x[0]!, step);
    for (let j = 0; j < rows; j++) for (let i = 0; i < 6; i++) print(s, x[i]! + 0.016, top + (j + 0.5) * step, i === 5 ? (j > 4 && j < 10 ? w - s.between(0.02, 0.05) : x[5]! + s.between(0.16, 0.25)) : x[i]! + s.between(0.09, 0.185), 1, 0, j ? GRAY : DARK, 0.012);
    for (let i = 1; i < 6; i++) rule(s, PALE, 0.006, x[i]!, top, x[i]!, top + rows * step); rule(s, GRAY, 0.007, x[0]!, top + step, x[6]!, top + step); s.line(at([x[0]!, top, x[6]!, top, x[6]!, top + rows * step, x[0]!, top + rows * step]), 0.011, DARK, 1, { closed: true, sharp: true });
    ring(s, 1.43, top + 7.5 * step, 0.105, 0.195, '#e27a22', 0.02, 1.1);
  },
  // Posters.
  market: (s) => {
    const { h } = s, clock = (a: number, long: number, width: number): void => { rule(s, NAVY, width, 0.5 - Math.sin(a) * long * 0.18, 0.33 + Math.cos(a) * long * 0.18, 0.5 + Math.sin(a) * long, 0.33 - Math.cos(a) * long); };
    s.fill(s.fade([0, 0], [0, h], '#131d38', '#24365f', '#3d4c74')); s.dot(0.5, 0.33, 0.245, '#d9a861'); s.dot(0.5, 0.33, 0.225, '#f3e6c8');
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = i % 3 ? 0.185 : 0.17; rule(s, NAVY, i % 3 ? 0.009 : 0.018, 0.5 + Math.sin(a) * r, 0.33 - Math.cos(a) * r, 0.5 + Math.sin(a) * 0.205, 0.33 - Math.cos(a) * 0.205); } clock(TAU * 8 / 12, 0.105, 0.026); clock(0, 0.16, 0.017); s.dot(0.5, 0.33, 0.018, '#c4502f');
    cut(s, '#0f1830', 0, h, 0, 0.5, 0.09, 0.4, 0.19, 0.5, 0.19, 0.62, 0.27, 0.56, 0.35, 0.64, 0.35, 0.86, 0.65, 0.86, 0.65, 0.66, 0.73, 0.59, 0.81, 0.66, 0.81, 0.52, 0.9, 0.43, 1, 0.52, 1, h); for (const [x, y] of [[0.05, 0.56], [0.12, 0.56], [0.05, 0.68], [0.27, 0.68], [0.73, 0.7], [0.87, 0.58], [0.94, 0.7], [0.87, 0.7]] as const) bar(s, '#e9b25e', x - 0.016, y, 0.032, 0.05);
    cut(s, s.fade([0, 0.84], [0, h], '#7a6a72', '#41476a'), 0.35, 0.84, 0.65, 0.84, 1.1, h, -0.1, h);
    for (const [x, y, k, c, lean] of [[0.3, 0.92, 0.15, '#b9432f', 0.08], [0.55, 0.92, 0.15, '#2f7a74', 0.02], [0.13, 1.02, 0.24, '#2f7a74', 0.08], [0.64, 1.02, 0.24, '#b9432f', 0.02], [-0.1, 1.18, 0.4, '#b9432f', 0.1], [0.7, 1.18, 0.4, '#d38a35', 0]] as const) stall(s, x, y, k, c, lean);
    for (const [y0, y1, dip, n, r] of [[0.6, 0.64, 0.07, 6, 0.026], [0.73, 0.68, 0.1, 5, 0.034]] as const) {
      const cord = (t: number): Point => [t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * dip]; s.line(s.times(14, (_, t) => cord(t)), 0.007, '#0a1024');
      s.times(n, (i) => { const [x, y] = cord((i + 0.5) / n); oval(s, s.glow([x, y + r * 1.3], r, r * 2.8, 'rgba(255,176,96,0.55)', 'rgba(255,176,96,0)'), x, y + r * 1.3, r * 2.8); oval(s, '#f7b066', x, y + r * 1.3, r, r * 1.2); oval(s, '#ffd9a0', x, y + r * 1.4, r * 0.5, r * 0.8); bar(s, '#5d3424', x - r * 0.4, y - r * 0.05, r * 0.8, r * 0.28); });
    }
    bar(s, '#f0b271', 0.08, 1.225, 0.62, 0.045);
  },
  warehouse: (s) => {
    s.fill('#efe4cc'); s.dot(0.66, 0.34, 0.235, '#c43d2a'); const n = 4, x0 = 0.08, k = 0.84 / n;
    for (let i = 0; i < n; i++) { const x = x0 + i * k; cut(s, '#cf9436', x, 0.66, x, 0.4, x + k, 0.54, x + k, 0.66); cut(s, '#35608c', x + 0.012, 0.525, x + 0.012, 0.425, x + 0.058, 0.4585, x + 0.058, 0.525); cut(s, '#a9721f', x, 0.4, x + k, 0.54, x + k, 0.556, x, 0.416); }
    bar(s, '#cf9436', x0, 0.55, 0.84, 0.33); bar(s, '#b57d26', x0, 0.86, 0.84, 0.02); for (let i = 0; i < 6; i++) { if (i === 3) continue; const x = x0 + 0.045 + i * 0.132; bar(s, '#35608c', x, 0.62, 0.09, 0.115); rule(s, '#e6c98d', 0.008, x + 0.045, 0.62, x + 0.045, 0.735); rule(s, '#e6c98d', 0.008, x, 0.677, x + 0.09, 0.677); }
    bar(s, '#7a4a22', x0 + 0.425, 0.65, 0.13, 0.21); for (let i = 1; i < 5; i++) rule(s, '#935c2d', 0.006, x0 + 0.425, 0.65 + i * 0.042, x0 + 0.555, 0.65 + i * 0.042); bar(s, '#d9c8a4', 0, 0.88, 1, 0.014); bar(s, '#1f3354', 0.08, 0.97, 0.84, 0.1); bar(s, '#1f3354', 0.08, 1.11, 0.56, 0.1);
  },
  snow: (s) => {
    s.fill(s.fade([0, 0], [0, 0.9], '#5d7fa0', '#a9bfcd')); s.shape(at([-0.1, 1.0, -0.1, 0.7, 0.2, 0.62, 0.55, 0.7, 0.85, 0.6, 1.1, 0.68, 1.1, 1.0]), '#c9d6dc'); s.shape(at([-0.1, 1.05, -0.1, 0.84, 0.3, 0.79, 0.7, 0.82, 1.1, 0.77, 1.1, 1.05]), '#eef0ee');
    for (const [x, y, k] of [[0.13, 0.8, 0.3], [0.88, 0.79, 0.36]] as const) for (let i = 0; i < 3; i++) { cut(s, '#2f5a5c', x, y - k * (1 - i * 0.24), x + k * (0.16 + i * 0.07), y - k * (0.52 - i * 0.23), x - k * (0.16 + i * 0.07), y - k * (0.52 - i * 0.23)); cut(s, '#eef0ee', x, y - k * (1 - i * 0.24), x + k * (0.07 + i * 0.03), y - k * (0.79 - i * 0.235), x - k * (0.07 + i * 0.03), y - k * (0.79 - i * 0.235)); }
    bar(s, '#2e5f94', 0.29, 0.5, 0.42, 0.32); cut(s, '#264f7e', 0.27, 0.51, 0.5, 0.3, 0.73, 0.51); s.shape(at([0.23, 0.53, 0.25, 0.47, 0.48, 0.25, 0.52, 0.25, 0.75, 0.47, 0.77, 0.53, 0.72, 0.53, 0.5, 0.33, 0.28, 0.53]), '#f4f4f0', 1, true); bar(s, '#8a4636', 0.6, 0.24, 0.055, 0.15); bar(s, '#f4f4f0', 0.592, 0.228, 0.071, 0.022);
    for (const [x, y, w, h] of [[0.335, 0.585, 0.09, 0.11], [0.575, 0.585, 0.09, 0.11], [0.462, 0.4, 0.076, 0.075]] as const) { s.dot(x + w / 2, y + h / 2, 0.11, s.glow([x + w / 2, y + h / 2], 0.02, 0.11, 'rgba(255,214,110,0.55)', 'rgba(255,214,110,0)') as unknown as string); bar(s, '#f6cf5e', x, y, w, h); rule(s, '#24486f', 0.009, x + w / 2, y, x + w / 2, y + h); rule(s, '#24486f', 0.009, x, y + h / 2, x + w, y + h / 2); }
    bar(s, '#1c3658', 0.458, 0.62, 0.084, 0.2); s.dot(0.527, 0.725, 0.008, YELLOW); s.shape(at([-0.1, 1.4, -0.1, 0.86, 0.25, 0.82, 0.6, 0.835, 1.1, 0.82, 1.1, 1.4]), '#f4f3ee'); snowfall(s, 90, 0.012, 0.95); bar(s, '#1f3a63', 0.08, 1.0, 0.84, 0.115); for (const [y, w] of [[1.175, 0.62], [1.235, 0.44]] as const) bar(s, '#a2a5a7', 0.08, y, w, 0.02);
  },
  dancers: (s) => {
    s.fill('#efe6d2'); s.layer(s.round(0.5, 0.34, 0.27, { wobble: 0.02 }), '#ecbb34', 0.01);
    for (const [x, y, k, c, m] of [[0.06, 0.58, 0.46, '#c23f2e', 1], [0.94, 0.54, 0.47, '#2f5d92', -1]] as const) { s.layer(at(FIGURE, x, y, k * m, k), c, 0.01); s.layer(s.round(x + k * m * 0.5, y + k * 0.12, k * 0.085, { ry: k * 0.1, wobble: 0.015 }), c, 0.01); }
    s.layer(s.cut(0.1, 1.2, 0.36, 0.035), '#2c3440', 0.006);
  },
  /** With a second color painted, without one a pencil draft. */
  festival: (s) => {
    const { h } = s, full = s.colors.length > 1, y = 1.06;
    if (full) { s.fill(s.fade([0, 0], [0, h], '#4f9aa6', '#a8cfc4')); s.dot(0.76, 0.24, 0.135, '#f0bd38'); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; rule(s, '#f0bd38', 0.018, 0.76 + Math.cos(a) * 0.162, 0.24 + Math.sin(a) * 0.162, 0.76 + Math.cos(a) * 0.198, 0.24 + Math.sin(a) * 0.198); } s.shape([[-0.1, h + 0.1], [-0.1, 1.02], [0.5, 0.97], [1.1, 1.03], [1.1, h + 0.1]], '#5f8f4a'); bar(s, '#1f3a4f', 0.1, 1.23, 0.8, 0.075); }
    else { s.line(s.round(0.76, 0.24, 0.135), 0.006, LEAD, 0.7, { closed: true }); s.line(at([-0.05, 1.03, 0.5, 0.98, 1.05, 1.04]), 0.006, LEAD, 0.7); for (const v of [1.23, 1.305]) s.pen(at([0.09, v, 0.5, v + 0.003, 0.91, v]), 0.007, LEAD); for (const x of [0.1, 0.9]) s.pen(at([x, 1.22, x, 1.27, x, 1.315]), 0.007, LEAD); s.pen(at([0.5, 0.1, 0.5, 0.6, 0.5, 1.15]), 0.005, '#a7a9ab'); }
    tent(0.5, y, 0.72, (p, i) => { if (full) s.shape(p, i === -1 ? '#4a2c3a' : i === -2 ? '#f0bd38' : i % 2 ? '#f5ead2' : '#c8442f', 1, i !== -2); else for (const o of [0, 0.006]) s.pen([...p, p[0]!].map(([a, b]): Point => [a + o + s.about(0.004), b + s.about(0.004)]), 0.0075, LEAD, { alpha: 0.8, taper: 0.4 }); });
  },
  /** An arcaded court in the light of the second color with the shade of the third. A fourth asks for bars beneath. */
  court: (s) => { const m = 0.05, foot = s.colors[3] ? 0.2 : m; s.within({ x: m, y: m, w: s.w - 2 * m, h: s.h - m - foot }, (t) => { court(t, s.ink(1, '#e9b466'), s.ink(2, '#5a4560')); }); if (s.colors[3]) bar(s, s.colors[3], m, s.h - 0.15, 0.6, 0.075); },
  'film-tower': (s) => { s.within({ x: 0, y: s.h - 1.5, w: 1, h: 1.5 }, (t) => { lighthouse(t, true); }); crescent(s, 0.16, 0.16, 0.075); bar(s, '#e8dfc8', 0.1, s.h - 0.13, 0.5, 0.05); },
  'film-balloon': (s) => {
    const { h } = s; s.fill(s.fade([0, 0], [0, h], '#2c6a78', '#8fb5ab', '#e8d9b4')); for (const [x, y, w] of [[-0.02, 1.08, 0.22], [0.2, 0.98, 0.16], [0.36, 1.12, 0.26], [0.62, 1.03, 0.18], [0.8, 1.1, 0.24]] as const) { cut(s, '#25434f', x, h, x, y, x + w / 2, y - 0.09, x + w, y, x + w, h); bar(s, '#e8c36a', x + w * 0.4, y + 0.06, 0.03, 0.045); }
    s.pen(at([0.52, 0.76, 0.5, 0.86, 0.55, 0.94, 0.51, 1.04]), 0.008, '#24333c'); s.shape(at([0.52, 0.15, 0.68, 0.2, 0.77, 0.36, 0.74, 0.54, 0.6, 0.7, 0.52, 0.745, 0.44, 0.7, 0.3, 0.54, 0.27, 0.36, 0.36, 0.2]), s.glow([0.42, 0.3], 0.02, 0.5, '#e8604a', '#c1301f', '#8a1f18')); cut(s, '#8a1f18', 0.5, 0.735, 0.54, 0.735, 0.555, 0.775, 0.485, 0.775); oval(s, '#f3a794', 0.4, 0.3, 0.035, 0.065, 0.8); crescent(s, 0.15, 0.15, 0.07); bar(s, '#e8dfc8', 0.1, h - 0.13, 0.42, 0.05);
  },
  'film-train': (s) => {
    const { h } = s, x = 0.5; s.fill(s.fade([0, 0], [0, 0.9], '#22304f', '#6f84a0')); s.shape(at([-0.1, 1, -0.1, 0.6, 0.18, 0.44, 0.42, 0.62, 0.7, 0.4, 1.1, 0.6, 1.1, 1]), '#9fb1c1'); bar(s, '#e6ebec', 0, 0.86, 1, h);
    for (const [a, y, r] of [[0.47, 0.24, 0.07], [0.56, 0.16, 0.085], [0.68, 0.09, 0.1]] as const) s.dot(a, y, r, '#cfd6da', 0.9); cut(s, '#7d8d9c', x - 0.13, 0.96, x + 0.13, 0.96, x + 0.34, h, x - 0.34, h); for (const d of [-1, 1]) cut(s, '#2f3a48', x + d * 0.1, 0.96, x + d * 0.12, 0.96, x + d * 0.27, h, x + d * 0.22, h); for (const t of [0.03, 0.1, 0.2, 0.33]) bar(s, '#4a4746', x - 0.12 - t * 0.6, 0.98 + t, 0.24 + t * 1.2, 0.014 + t * 0.04);
    cut(s, '#1f262f', x - 0.24, 0.94, x - 0.24, 0.42, x + 0.24, 0.42, x + 0.24, 0.94); bar(s, '#b7392b', x - 0.27, 0.84, 0.54, 0.085); for (const d of [-0.18, 0.18]) { s.dot(x + d, 0.882, 0.045, '#1b2028'); s.dot(x + d, 0.882, 0.028, '#7d8894'); } bar(s, '#1b2028', x - 0.05, 0.27, 0.1, 0.13); bar(s, '#1b2028', x - 0.07, 0.255, 0.14, 0.03);
    s.dot(x, 0.6, 0.205, '#343e4b'); s.dot(x, 0.6, 0.178, '#222932'); s.line(s.round(x, 0.6, 0.12, { wobble: 0 }), 0.01, '#4d5967', 1, { closed: true }); s.dot(x, 0.56, 0.16, s.glow([x, 0.56], 0.03, 0.16, 'rgba(255,220,130,0.7)', 'rgba(255,220,130,0)') as unknown as string); s.dot(x, 0.56, 0.055, '#f9e3a0'); snowfall(s, 70, 0.013); crescent(s, 0.15, 0.15, 0.07); bar(s, '#1f262f', 0.1, h - 0.13, 0.5, 0.05);
  },
  hearts: (s) => {
    const { w } = s, k = 1 / 11, n = Math.round(w / k), tile = (x: number, y: number, i: number): void => { const c = i % 2 ? '#2f66a3' : '#5b93bf'; s.shape(s.cut(x + 0.006, y + 0.006, k - 0.012, k - 0.012, 0.003), c, 0.95); if (i % 2) s.shape([[x + k / 2, y + 0.02], [x + k - 0.02, y + k / 2], [x + k / 2, y + k - 0.02], [x + 0.02, y + k / 2]], '#e4ecec', 0.9, true); else s.dot(x + k / 2, y + k / 2, 0.016, '#f1f0e8'); };
    s.surface = { tooth: 0.5, pigment: 0.8, impasto: 0 }; for (let i = 0; i < n; i++) for (const j of [0, 10]) tile(i * w / n, j * k, i + j); for (let j = 1; j < 10; j++) for (const i of [0, n - 1]) tile(i * w / n, j * k, i + j);
    s.gouache(at(HEART, w * 0.225, 0.515, 0.35), '#c33a30', 0.6); s.gouache(at(HEART, w * 0.775, 0.515, 0.35), '#3f8a56', 0.6); s.gouache(s.round(w / 2, 0.5, 0.135), YELLOW, 0.3); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; s.pen([[w / 2 + Math.cos(a) * 0.165, 0.5 + Math.sin(a) * 0.165], [w / 2 + Math.cos(a) * 0.193, 0.5 + Math.sin(a) * 0.193], [w / 2 + Math.cos(a) * 0.222, 0.5 + Math.sin(a) * 0.222]], 0.026, YELLOW, { taper: 0.4 }); }
  },
  cinema: (s) => {
    s.fill('#f0e3c6'); s.dot(0.5, 0.4, 0.25, '#eab42f'); bar(s, '#33475a', 0, 0.92, 1, 0.045); for (const [i, k] of [[0, 0.22], [1, 0.22], [2, 0.22], [3, 0.22]] as const) seat(s, 0.14 + i * 0.24, 0.93, k, '#bf3527', '#7f2119');
    bar(s, '#2b2f3a', 0.09, 1.03, 0.95, 0.115); bar(s, '#8b8d92', 0.09, 1.19, 0.4, 0.022); s.pen(at([0.955, 0.975, 0.925, 0.985, 0.92, 1.085, 0.925, 1.19, 0.958, 1.2]), 0.016, '#d2392c', { taper: 0.2 }); s.pen(at([0.8, 1.24, 0.86, 1.225, 0.905, 1.2]), 0.013, '#d2392c');
  },
  seaside: (s) => {
    const { w } = s; s.fill(s.fade([0, 0], [0, 0.5], '#8dbccc', '#e6e6d2')); s.dot(0.3, 0.24, 0.1, '#f0c24a'); bar(s, s.fade([0, 0.46], [0, 0.76], '#2f7c94', '#64acae'), 0, 0.46, w, 0.3); s.shape([[0, 1.05], [0, 0.78], [w * 0.4, 0.7], [w, 0.76], [w, 1.05]], '#e2c68f'); s.line([[0, 0.78], [w * 0.4, 0.7], [w, 0.76]], 0.02, '#f4f2e6');
    cut(s, '#f4f0e4', 0.62, 0.46, 0.62, 0.2, 0.78, 0.46); cut(s, '#8c3f2c', 0.52, 0.48, 0.82, 0.48, 0.76, 0.54, 0.57, 0.54); const x = w - 0.4, y = 0.62; rule(s, '#5d4a3a', 0.018, x, y - 0.18, x + 0.05, 0.95); for (let i = 0; i < 6; i++) { const a = Math.PI * (1 - i / 6), e = Math.PI * (1 - (i + 1) / 6); cut(s, i % 2 ? '#f4eddb' : '#c9432f', x, y - 0.24, x + Math.cos(a) * 0.26, y - Math.sin(a) * 0.05, x + Math.cos(e) * 0.26, y - Math.sin(e) * 0.05); }
  },
  // Cards and plans of the boards.
  /** With a second color ticked off in it. */
  card: (s, drawing) => {
    if (drawing) s.within({ x: s.w * 0.08, y: 0.05, w: s.w * 0.84, h: 0.74 }, drawing); s.fill(s.inks[0], 0.26); print(s, 0.12, 0.87, 0.12 + s.w * 0.45, 1, 0, GRAY, 0.024);
    if (s.colors[1]) s.pen(at([-0.13, -0.1, -0.05, 0.02, 0.14, -0.24], s.w - 0.2, 0.92), 0.06, s.colors[1], { taper: 0.25 });
  },
  workshop: (s) => {
    const { w } = s, x0 = 0.1, x1 = w - 0.1, y0 = 0.12, y1 = 0.88, wall = (...p: number[]): void => { rule(s, '#4a4d52', 0.03, ...p); }, bench = (x: number, y: number, bw: number, bh: number): void => { bar(s, '#dcbf90', x, y, bw, bh); s.line(at([x, y, x + bw, y, x + bw, y + bh, x, y + bh]), 0.009, MARKER, 1, { closed: true, sharp: true }); };
    for (let i = 1; i < 18; i++) rule(s, '#e2e4e0', 0.005, x0 + i * 0.075, y0, x0 + i * 0.075, y1); for (let j = 1; j < 10; j++) rule(s, '#e2e4e0', 0.005, x0, y0 + j * 0.076, x1, y0 + j * 0.076);
    wall(x0 + 0.3, y1, x0, y1, x0, y0, x1, y0, x1, y1, x0 + 0.52, y1); for (const x of [0.42, 0.86]) { bar(s, '#f4f1e8', x, y0 - 0.02, 0.24, 0.04); s.line(at([x, y0 - 0.013, x + 0.24, y0 - 0.013, x + 0.24, y0 + 0.013, x, y0 + 0.013]), 0.006, '#4a4d52', 1, { closed: true, sharp: true }); }
    rule(s, MARKER, 0.009, x0 + 0.3, y1, x0 + 0.3, y1 - 0.22); s.line(s.times(9, (_, t): Point => [x0 + 0.3 + Math.sin(t * 1.57) * 0.22, y1 - Math.cos(t * 1.57) * 0.22]), 0.005, GRAY); rule(s, '#4a4d52', 0.02, x1 - 0.2, y1, x1 - 0.2, y1 - 0.24); rule(s, '#4a4d52', 0.02, x1 - 0.2, y1 - 0.38, x1 - 0.2, y1 - 0.46, x1, y1 - 0.46);
    bench(x0 + 0.08, 0.2, 0.19, 0.42); bench(0.52, 0.26, 0.46, 0.17); bench(0.6, 0.58, 0.34, 0.17); for (const [x, y] of [[x0 + 0.34, 0.42], [0.75, 0.5], [0.77, 0.8]] as const) { s.dot(x, y, 0.036, '#e9e6dc'); s.line(s.round(x, y, 0.036, { wobble: 0 }), 0.007, GRAY, 1, { closed: true }); } bar(s, '#8b9095', x0 + 0.24, 0.25, 0.05, 0.06); bar(s, '#8b9095', 0.9, 0.4, 0.06, 0.05); print(s, x0, 0.95, x0 + 0.4, 1, 0, GRAY, 0.012);
  },
  curve: (s) => { for (let i = 1; i < 5; i++) rule(s, '#d9dedd', 0.008, 0.16, 0.14 + i * 0.14, s.w - 0.1, 0.14 + i * 0.14); rule(s, MARKER, 0.02, 0.16, 0.12, 0.16, 0.84, s.w - 0.1, 0.84); s.line(at([0.18, 0.74, 0.4, 0.66, 0.6, 0.7, 0.8, 0.42, 1.0, 0.36, 1.2, 0.2], 0, 0, s.w / 1.34, 1), 0.034, '#35679a'); },
  // Prints that stand on a shelf.
  tower: (s) => { const m = 0.06, k = 1 - 2 * m; s.within({ x: m, y: m, w: k, h: k * 1.5 }, lighthouse); const [x, y, q] = CROP.map((v) => v * k) as [number, number, number], o = 0.03; for (const [a, b, c, d] of [[-o, 0, q + o, 0], [0, -o, 0, q + o], [-o, q, q + o, q], [q, -o, q, q + o]] as const) for (const j of [0, 0.004]) s.pen([[m + x + a, m + y + b + j], [m + x + (a + c) / 2 + j, m + y + (b + d) / 2], [m + x + c, m + y + d]], 0.0085, '#565960', { alpha: 0.8, taper: 0.3 }); },
  'tower-square': (s) => { const m = 0.1; s.within({ x: m, y: m, w: 1 - 2 * m, h: 1 - 2 * m }, (t) => { const [x, y, q] = CROP; t.within({ x: -x / q, y: -y / q, w: 1 / q, h: 1.5 / q }, lighthouse); }); },
};
/** Print lies deeper on paper than on a screen: every color but the paper's gains by being laid on twice. */
const twice = (s: Sheet): void => { const { c } = s; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.5; c.drawImage(c.canvas, 0, 0); c.restore(); };
export const LAYOUTS: Record<string, Layout> = Object.fromEntries(Object.entries(PAINTED).map(([name, paint]): [string, Layout] => [name, (s, drawing) => { paint(s, drawing); twice(s); }]));
