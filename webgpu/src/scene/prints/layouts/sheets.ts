import { blend, tone } from '../color';
import { DRAWN } from '../drawings';
import type { Layout } from '../layouts';
import type { DrawingName } from '../names';
import type { Point, Sheet } from '../sheet';

const GRAY = '#8b9096', PALE = '#c6cacd', DARK = '#575c63', LEAD = '#5f6268', RED = '#bb2b1d', BLUE = '#2b67b2', GREEN = '#318a49', YELLOW = '#fccd18', AMBER = '#e59020', INK = '#4a3f38', TAU = Math.PI * 2;

const rule = (s: Sheet, x0: number, y0: number, x1: number, y1: number, size = 0.005, color = PALE): void => { s.line([[x0, y0], [x1, y1]], size, color); };
const box = (x: number, y: number, w: number, h: number): Point[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const block = (s: Sheet, x: number, y: number, w: number, h: number, color: string, alpha = 1): void => { s.shape(box(x, y, w, h), color, alpha, true); };
const frame = (s: Sheet, x: number, y: number, w: number, h: number, size = 0.005, color = GRAY): void => { s.line(box(x, y, w, h), size, color, 1, { closed: true, sharp: true }); };
function grid(s: Sheet, x: number, y: number, w: number, h: number, columns: number, rows: number, size = 0.005, color = PALE): void {
  for (let i = 0; i <= columns; i++) rule(s, x + w * i / columns, y, x + w * i / columns, y + h, size, color);
  for (let i = 0; i <= rows; i++) rule(s, x, y + h * i / rows, x + w, y + h * i / rows, size, color);
}

/** `n` lines of words without letters, the last one short. */
function text(s: Sheet, x: number, y: number, w: number, n = 1, { gap = 0.034, size = 0.011, color = GRAY, last = 0.55 }: { gap?: number; size?: number; color?: string; last?: number } = {}): void {
  for (let i = 0; i < n; i++) for (let a = x, end = x + w * (n === 1 ? 1 : i === n - 1 ? last : s.between(0.92, 1)); a < end - size * 2;) {
    const b = Math.min(end, a + s.between(2.6, 8) * size);
    rule(s, a + size / 2, y + i * gap, Math.max(a + size * 0.6, b - size), y + i * gap, size, color);
    a = b;
  }
}
/** Words in somebody's hand, not to be read. */
function hand(s: Sheet, x: number, y: number, w: number, color = LEAD, size = 0.007, tall = 0.012): void {
  for (let a = x; a < x + w - tall;) {
    const b = Math.min(x + w, a + s.between(3, 8) * tall), n = Math.max(4, Math.round((b - a) / tall * 2.4));
    s.line(s.times(n, (i, t): Point => [a + (b - a) * t, y + (i % 2 ? 1 : -1) * tall * s.between(0.15, 0.7)]), size, color, 0.9);
    a = b + tall;
  }
}
/** A loop drawn by hand, its ends passing each other. */
function ring(s: Sheet, x: number, y: number, rx: number, ry = rx, color = RED, size = 0.012): void {
  const o = s.between(3.6, 4.4);
  s.pen(s.times(30, (_, t): Point => { const a = o - t * 6.9, k = 0.97 + 0.07 * t + 0.025 * Math.sin(a * 2 + o); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }), size, color, { alpha: 0.9, taper: 0.35, uneven: 0.5 });
}
function arrow(s: Sheet, path: readonly Point[], color = LEAD, size = 0.011, head = 0.045): void {
  const [x, y] = path.at(-1)!, [u, v] = path.at(-2)!, a = Math.atan2(y - v, x - u);
  s.pen(path, size, color, { alpha: 0.9, taper: 0.2, uneven: 0.4 });
  for (const side of [2.6, -2.6]) s.pen([[x, y], [x + Math.cos(a + side) * head, y + Math.sin(a + side) * head]], size, color, { alpha: 0.9, taper: 0.2 });
}
const tick = (s: Sheet, x: number, y: number, size: number, color: string, line = 0.012): void => { s.pen([[x - size * 0.45, y], [x - size * 0.12, y + size * 0.4], [x + size * 0.55, y - size * 0.55]], line, color, { alpha: 0.95, taper: 0.2 }); };
/** A field filled in with a colored pencil, back and forth. */
function shade(s: Sheet, outline: readonly Point[], color: string, alpha = 0.8, step = 0.012): void {
  const xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys), slope = (x1 - x0) * 0.55;
  s.shape(outline, color, 0.5 * alpha);
  s.inside(outline, () => { for (let y = Math.min(...ys); y < y1 + slope; y += step) s.pen([[x0 - 0.01, y + s.about(0.004)], [x1 + 0.01, y - slope + s.about(0.004)]], step * 1.05, color, { alpha: 0.62 * alpha, taper: 0, uneven: 0.7 }); });
}

/** Line drawings on a field of 24 by 24. */
const ICONS = {
  bicycle: 'M1.5 16a4 4 0 1 0 8 0a4 4 0 1 0-8 0M14.5 16a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5.5 16L9.6 9.6H16.8L11.4 16ZM11.4 16L9.2 7.8M7.4 7.8H11M18.5 16L16.2 6.6H18.8',
  cargo: 'M1.5 16a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5.5 16L9.6 9.6H15.4L11.4 16ZM11.4 16L9.2 7.8M7.4 7.8H11M16 13L14.4 6.2H17M11.4 16L14 17.8H30.6L34.4 17M34.4 17L32.6 11M31.4 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M17.4 16.8L16.6 8.2H32.4L30.6 16.8ZM17 12H31.6',
  ticket: 'M2 7H22V10a2 2 0 0 0 0 4V17H2V14a2 2 0 0 0 0-4ZM16 7.5V9M16 11V13M16 15V16.5M5 10.4H12.5M5 13.6H10',
  ball: 'M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M12 8.4L15.4 10.9L14.1 14.9H9.9L8.6 10.9ZM12 8.4V3.5M15.4 10.9L20 9.3M14.1 14.9L17 18.8M9.9 14.9L7 18.8M8.6 10.9L4 9.3',
  milk: 'M9.4 2.5H14.6V7C14.6 9.4 17.4 10 17.4 13.4V21.5H6.6V13.4C6.6 10 9.4 9.4 9.4 7ZM9.4 5H14.6M6.6 14.5H17.4',
  pizza: 'M2.5 7C8.4 3 15.6 3 21.5 7L12 21.5ZM4.4 9.6C9.4 6.4 14.6 6.4 19.6 9.6M8.2 11.2a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M12.4 13.8a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0',
  star: 'M12 2L14.9 9H22.4L16.4 13.6L18.6 21L12 16.6L5.4 21L7.6 13.6L1.6 9H9.1Z',
  anchor: 'M9.7 4.4a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M12 6.7V21.4M7.6 10H16.4M3.6 13.6C3.8 18.6 7.4 21.4 12 21.4S20.2 18.6 20.4 13.6M3.6 13.6L1.8 17M3.6 13.6L6.8 16M20.4 13.6L22.2 17M20.4 13.6L17.2 16',
  bus: 'M2 6.5H16.5V10.5H20.5L22 13V17.5H2ZM4.4 8.6H7.4V11.4H4.4ZM9 8.6H12V11.4H9ZM13.4 8.6H15.4V11.4H13.4M4.4 17.5a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0M15.4 17.5a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0',
  tooth: 'M12 6.4C9 3.4 4 4.6 4.4 9.6C4.6 13 6.4 14 7 17.4C7.4 20.4 9.4 21.4 10 18.4C10.4 16 11 15 12 15S13.6 16 14 18.4C14.6 21.4 16.6 20.4 17 17.4C17.6 14 19.4 13 19.6 9.6C20 4.6 15 3.4 12 6.4Z',
  plant: 'M7 15H17L15.6 21.5H8.4ZM12 15V7M12 11C8 11.4 5.4 9 5 5.4C9 5 11.6 7 12 11M12 9.4C12.2 5.4 14.4 3 18.6 2.8C18.8 7 16.4 9.4 12 9.4',
} as const;
function icon(s: Sheet, name: keyof typeof ICONS, x: number, y: number, size: number, color: string, { line = 0.008, fill = '', turn = 0 }: { line?: number; fill?: string; turn?: number } = {}): void {
  const { c } = s, path = new Path2D(ICONS[name]);
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(size / 24, size / 24); c.translate(-12, -12);
  if (fill) { c.fillStyle = fill; c.fill(path); }
  c.strokeStyle = color; c.lineWidth = line * 24 / size; c.stroke(path); c.restore();
}

/** A shared drawing in small, its middle at (x, y). */
const small = (s: Sheet, name: DrawingName, x: number, y: number, size: number): void => { const paint = DRAWN[name]; if (paint) s.within({ x: x - size / 2, y: y - size / 2, w: size, h: size }, paint); };

/** How smooth paper takes ink. */
const COATED = { tooth: 0.08, pigment: 0.12, impasto: 0 };

// Pages of a fan.

/** A typed page with one line marked over in yellow; `again` is the same page with a few words changed by hand. */
const page = (again: boolean): Layout => (s) => {
  text(s, 0.13, 0.13, 0.42, 1, { size: 0.022, color: DARK }); text(s, 0.13, 0.19, 0.24, 2, { gap: 0.03 }); text(s, 0.68, 0.13, 0.19);
  s.brush([[0.1, 0.594], [0.5, 0.59], [0.9, 0.595]], 0.062, YELLOW, { bristles: 18, dry: 0, alpha: 0.95, taper: 0, streak: 0.02 });
  for (const [y, n] of [[0.32, 5], [0.526, 5], [0.732, 7], [1.004, 4]] as const) text(s, 0.13, y, 0.74, n, { color: '#767b81' });
  if (again) { s.pen([[0.3, 0.8], [0.5, 0.802]], 0.008, LEAD); hand(s, 0.32, 0.776, 0.16); tick(s, 0.07, 0.6, 0.05, LEAD); }
  hand(s, 0.13, 1.23, 0.2, '#3d4f78', 0.008, 0.02);
};
/** A letter that was folded twice, with the marks of its folds. */
const letter = (ringed: boolean): Layout => (s) => {
  for (const y of [s.h / 3, s.h * 2 / 3]) { rule(s, 0, y, 1, y, 0.012, '#dfdbd1'); rule(s, 0, y + 0.007, 1, y + 0.007, 0.004, '#fbfaf6'); }
  s.shape(s.round(0.17, 0.12, 0.045), BLUE, 0.7); text(s, 0.25, 0.105, 0.24, 1, { size: 0.016, color: DARK }); text(s, 0.25, 0.14, 0.16);
  text(s, 0.12, 0.25, 0.26, 3, { gap: 0.032 }); text(s, 0.66, 0.25, 0.2);
  text(s, 0.12, 0.4, 0.76, 4); text(s, 0.12, 0.58, 0.76, 5, { last: 0.8 });
  text(s, 0.12, 0.81, 0.3, 1, { size: 0.014, color: DARK });
  if (ringed) ring(s, 0.27, 0.81, 0.2, 0.052);
  text(s, 0.12, 0.9, 0.76, 4); hand(s, 0.12, 1.12, 0.26, '#3d4f78', 0.009, 0.026); text(s, 0.12, 1.2, 0.2);
};

const WALL = '#7b8087';
const wall = (s: Sheet, points: readonly Point[], closed = false, size = 0.026): void => { s.line(points, size, WALL, 1, { sharp: true, closed }); };
/** An opening in a wall from (x, y), `r` long in the direction `a`, with its leaf standing open to one side. */
function door(s: Sheet, x: number, y: number, r: number, a: number, side = 1): void {
  const at = (q: number, k = r): Point => [x + Math.cos(a + side * q) * k, y + Math.sin(a + side * q) * k];
  s.line([at(0, 0.014), at(0, r - 0.014)], 0.034, s.inks[0]); s.line([[x, y], at(TAU / 4)], 0.009, GRAY); s.line(s.times(9, (_, t) => at(t * TAU / 4)), 0.005, GRAY);
}
const pane = (s: Sheet, x0: number, y0: number, x1: number, y1: number): void => { s.line([[x0, y0], [x1, y1]], 0.02, s.inks[0]); s.line([[x0, y0], [x1, y1]], 0.006, GRAY); };
/** A round table and its chairs, from above. */
function table(s: Sheet, x: number, y: number, r: number, chairs = 4, color = GRAY): void {
  for (let i = 0; i < chairs; i++) { const a = (i + 0.5) / chairs * TAU; s.line(s.round(x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45, r * 0.32, { wobble: 0 }), 0.006, color, 1, { closed: true }); }
  s.line(s.round(x, y, r, { wobble: 0 }), 0.007, color, 1, { closed: true });
}
function bed(s: Sheet, x: number, y: number, w: number, h: number): void {
  frame(s, x, y, w, h, 0.007); rule(s, x, y + h * 0.36, x + w, y + h * 0.36, 0.006, GRAY);
  for (const k of w > 0.22 ? [0.08, 0.54] : [0.16]) s.line(box(x + w * k, y + h * 0.07, w * (w > 0.22 ? 0.38 : 0.68), h * 0.2), 0.006, GRAY, 1, { closed: true });
}
/** One room with its stairs, table and copier; `anew` has a chair and a lamp drawn over the copier's corner. */
const room = (anew: boolean): Layout => (s) => {
  text(s, 0.1, 0.09, 0.3, 1, { size: 0.015, color: DARK }); text(s, 0.66, 0.09, 0.24);
  wall(s, box(0.1, 0.16, 0.8, 1.06), true); pane(s, 0.28, 0.16, 0.56, 0.16); pane(s, 0.1, 0.42, 0.1, 0.66); door(s, 0.62, 1.22, 0.17, 0, -1);
  for (let i = 0; i < 9; i++) rule(s, 0.115, 0.86 + i * 0.038, 0.34, 0.86 + i * 0.038, 0.006, GRAY);
  rule(s, 0.34, 0.86, 0.34, 1.2, 0.008, GRAY); arrow(s, [[0.23, 1.15], [0.23, 0.9]], GRAY, 0.006, 0.03);
  table(s, 0.42, 0.6, 0.11, 6);
  if (!anew) { frame(s, 0.67, 0.2, 0.19, 0.17, 0.008); rule(s, 0.67, 0.25, 0.86, 0.25, 0.006, GRAY); frame(s, 0.7, 0.4, 0.13, 0.06, 0.006); return; }
  s.line(box(0.67, 0.2, 0.19, 0.17), 0.006, PALE, 0.7, { closed: true, sharp: true });
  shade(s, s.round(0.665, 0.42, 0.062), YELLOW, 1); s.pen(s.round(0.665, 0.42, 0.064, { wobble: 0.04 }), 0.011, AMBER);
  const seat = s.cut(0.695, 0.2, 0.165, 0.16, 0.012); shade(s, seat, GREEN, 0.75); s.line([...seat, seat[0]!], 0.012, tone(GREEN, -0.08)); s.pen([[0.72, 0.35], [0.722, 0.245], [0.835, 0.24], [0.838, 0.35]], 0.011, tone(GREEN, -0.08));
};

/** Boats before a row of houses, as newspapers print a photograph. */
function harbor(s: Sheet, x: number, y: number, w: number, h: number): void {
  s.within({ x, y, w, h }, (t) => {
    const sea = t.h * 0.6; t.fill(t.fade([0, 0], [0, sea], '#b4b7b7', '#dcdcda'));
    for (let a = 0, i = 0; a < t.w; i++) { const b = t.between(0.12, 0.2), high = t.h * t.between(0.2, 0.34), eave = sea - high; t.shape([[a, sea], [a, eave], [a + b / 2, eave - 0.07], [a + b, eave], [a + b, sea]], ['#8f9191', '#747777', '#c9c9c6', '#5f6263'][i % 4]!, 1, true); for (const k of [0.3, 0.6]) block(t, a + b * k, eave + high * 0.3, b * 0.14, high * 0.2, '#45484a'); a += b; }
    block(t, 0, sea, t.w, t.h, '#83888a'); rule(t, 0, sea, t.w, sea, 0.03, '#4f5253');
    for (let i = 0; i < 46; i++) { const q = t.random(), u = t.random() * t.w, v = sea + 0.04 + q * t.h * 0.4; rule(t, u, v, u + 0.05 + q * 0.14, v, 0.008, t.pick(['#a9adad', '#62676a', '#c3c5c4'])); }
    for (const [u, k] of [[t.w * 0.3, 0.17], [t.w * 0.66, 0.135]] as const) { const v = sea + t.h * k; t.shape([[u - k, v - k * 0.3], [u + k * 1.15, v - k * 0.4], [u + k * 0.8, v + 0.03], [u - k * 0.75, v + 0.03]], '#33373a'); rule(t, u, v, u, v - k * 3, 0.011, '#3c4043'); t.shape([[u - 0.012, v - k * 2.7], [u - 0.012, v - 0.09], [u - k * 0.8, v - 0.1]], '#e4e3df'); }
  });
}
/** The front of a folded newspaper: a dark band of a title, a gray picture and narrow columns. */
const news = (left: boolean): Layout => (s) => {
  const { w } = s, m = 0.06, columns = 5, step = (w - m * 2 + 0.03) / columns, a = left ? 0 : 2;
  for (const [x, l] of [[0.24, 0.3], [0.58, 0.16], [0.78, 0.34]] as const) block(s, x * w / 1.32, 0.055, l * w / 1.32, 0.085, '#3f4143');
  for (const y of [0.17, 0.182]) rule(s, m, y, w - m, y, 0.005, '#6d6f70');
  text(s, m + a * step, 0.225, step * 3 - 0.05, 2, { gap: 0.05, size: 0.026, color: '#4b4d4f', last: 0.7 });
  harbor(s, m + a * step, 0.31, step * 3 - 0.03, 0.4);
  for (let i = 0; i < columns; i++) { const under = i >= a && i < a + 3, y = under ? 0.745 : 0.22; text(s, m + i * step, y, step - 0.03, Math.floor((0.95 - y) / 0.021), { gap: 0.021, size: 0.0085, color: '#808284' }); }
  s.surface = { tooth: 0.7, pigment: 0.4, impasto: 0 };
};

const bill: Layout = (s) => {
  const color = s.ink(1, BLUE);
  block(s, 0.1, 0.1, 0.16, 0.12, color, 0.85); text(s, 0.32, 0.13, 0.4, 2, { size: 0.024, gap: 0.06, color: DARK });
  text(s, 0.1, 0.34, 0.45, 3, { gap: 0.055, size: 0.018 });
  for (let i = 0; i < 7; i++) { const y = 0.58 + i * 0.085; text(s, 0.1, y, s.between(0.3, 0.5), 1, { size: 0.018 }); text(s, 0.74, y, 0.16, 1, { size: 0.018 }); rule(s, 0.1, y + 0.04, 0.9, y + 0.04, 0.006); }
  block(s, 0.5, 1.2, 0.4, 0.1, color, 0.25); text(s, 0.68, 1.25, 0.2, 1, { size: 0.03, color: DARK });
  for (let x = 0; x < 1; x += 0.05) rule(s, x, 1.42, x + 0.025, 1.42, 0.007, GRAY);
  text(s, 0.1, 1.52, 0.5, 3, { gap: 0.06, size: 0.018 });
};

/** White houses on a hill, a bay with a boat, an orange tree. */
const VIEWS: readonly ((t: Sheet, h: number) => void)[] = [
  (t, h) => {
    t.shape([[-0.1, h], [-0.1, 0.62], [0.3, 0.4], [0.7, 0.34], [1.1, 0.5], [1.1, h]], '#8d9a6c'); t.shape(t.round(0.57, 0.24, 0.05, { wobble: 0 }), '#3f79a6');
    for (let i = -1; i < 36; i++) {
      const w = i < 0 ? 0.1 : t.between(0.15, 0.24), high = i < 0 ? 0.2 : t.between(0.12, 0.2), row = Math.floor(i / 6), x = i < 0 ? 0.52 : -0.08 + (i % 6) * 0.2 + (row % 2) * 0.09 + t.about(0.03), y = i < 0 ? 0.24 : 0.5 + row * 0.125 + Math.abs(x - 0.55) * 0.22;
      if (i > 0 && i % 3 === 0) t.shape([[x - 0.012, y], [x + w * 0.36, y - 0.05], [x + w + 0.012, y]], '#c0714a', 1, true);
      for (const [u, v, a, b, color] of [[0, 0, 1, 1, '#f4f0e6'], [0.72, 0, 0.28, 1, '#cdd3da'], [0.16, 0.3, 0.16, 0.28, '#4f6f8a'], [0.46, 0.4, 0.15, 0.6, i % 2 ? '#3f79a6' : '#7a6a5c']] as const) block(t, x + w * u, y + high * v, w * a, high * b, color);
    }
    for (let i = 0; i < 60; i++) t.dot(t.random() * 0.36, h - t.random() ** 2 * 0.24, 0.018, t.pick(['#c2467c', '#d96a97', '#5c7a45']));
  },
  (t, h) => {
    t.shape(box(-0.1, h * 0.4, 1.2, h), t.fade([0, h * 0.4], [0, h * 0.9], '#2b75a4', '#58bfc0'), 1, true); t.shape([[-0.1, h * 0.44], [-0.1, 0.3], [0.16, 0.34], [0.34, h * 0.4], [0.4, h * 0.44]], '#7e8a5e'); t.shape([[1.1, h * 0.52], [1.1, 0.24], [0.86, 0.32], [0.7, h * 0.42], [0.62, h * 0.47]], '#8f8a5c');
    const shore: Point[] = [[-0.1, h * 0.86], [0.3, h * 0.9], [0.8, h * 0.8], [1.1, h * 0.82]]; t.shape([...shore, [1.1, h * 1.1], [-0.1, h * 1.1]], '#e8d5a6'); t.pen(shore, 0.022, '#f3f6f1', { taper: 0 });
    t.shape([[0.35, h * 0.68], [0.6, h * 0.68], [0.55, h * 0.73], [0.4, h * 0.73]], '#d8efe9', 0.5); t.shape([[0.29, h * 0.62], [0.67, h * 0.61], [0.6, h * 0.67], [0.35, h * 0.67]], '#f4f1e8'); rule(t, 0.47, h * 0.62, 0.47, h * 0.28, 0.014, '#6d5a48'); t.shape([[0.49, h * 0.3], [0.49, h * 0.595], [0.68, h * 0.59]], '#f6f3ea', 1, true); t.shape([[0.455, h * 0.33], [0.455, h * 0.595], [0.32, h * 0.6]], '#dfe3e0', 1, true);
  },
  (t, h) => {
    block(t, 0, h * 0.66, 1, h, '#efe7d6'); block(t, 0, h * 0.655, 1, 0.03, '#c0714a'); block(t, 0, h * 0.9, 1, h, '#c79a6d'); t.pen([[0.5, h * 0.95], [0.49, h * 0.75], [0.53, h * 0.5]], 0.075, '#6d5140', { taper: 0.1 });
    for (let i = 0; i < 277; i++) {
      const fruit = i > 259, a = i * 2.4, q = Math.sqrt(fruit ? (i - 259.4) / 17 : t.random()) * (fruit ? 0.37 : 0.42), x = 0.5 + Math.cos(a) * q, y = h * 0.37 + Math.sin(a) * q;
      if (fruit) { t.dot(x, y, 0.042, '#e27a1c'); t.dot(x - 0.012, y - 0.014, 0.018, '#f7ac4c', 0.9); } else t.dab(x, y, 0.1, 0.05, t.random() * 3, t.pick(y > h * 0.42 ? ['#2f5a34', '#26492c', '#3c6b3a'] : ['#4d8044', '#3c6b3a', '#6a9a4e']));
    }
  },
];
const brochure: Layout = (s) => {
  const p = s.w / 3;
  VIEWS.forEach((view, i) => {
    const x = p * i + 0.05; s.within({ x: p * i, y: 0, w: p, h: 0.72 }, (t) => { t.fill(t.fade([0, 0], [0, t.h * 0.5], '#3f83bf', '#a9d0e2')); view(t, t.h); });
    block(s, x, 0.765, p * (0.62 - i * 0.12), 0.035, '#33688c'); text(s, x, 0.845, p - 0.1, 4, { gap: 0.032, size: 0.01 });
  });
  s.surface = COATED;
};

const article: Layout = (s) => {
  text(s, 0.1, 0.12, 0.8, 2, { gap: 0.06, size: 0.03, color: DARK, last: 0.6 }); harbor(s, 0.1, 0.25, 0.8, 0.5);
  for (const x of [0.1, 0.52]) text(s, x, 0.81, 0.38, 15, { gap: 0.034 });
  s.line([[0.05, 0.075], [0.12, 0.05]], 0.014, '#8f9499'); s.line([[0.052, 0.072], [0.118, 0.047]], 0.005, '#e6e9ea');
};

/** The wrapper of a book spread out: flap, back, spine with its anchor, front, flap. */
const jacket = (down: boolean): Layout => (s) => {
  const { w } = s, a = w * 0.17, b = w * 0.465, c = w * 0.535, d = w * 0.83, sea = '#2f6273', cream = '#ece2c8';
  s.fill(sea); s.shape([[c, 0.62], ...s.times(12, (i, t): Point => [c + (d - c) * t, 0.62 + (i % 2 ? 0.03 : -0.01)]), [d, 1.05], [c, 1.05]], '#234c5b');
  s.dot(c + (d - c) * 0.68, 0.46, 0.09, '#e7a75a'); for (let i = 0; i < 4; i++) s.pen(s.times(13, (k, t): Point => [c + 0.02 + (d - c - 0.04) * t, 0.68 + i * 0.075 + (k % 2 ? 0.014 : -0.014)]), 0.012, '#7fb0b6', { taper: 0.4 });
  block(s, c + 0.05, 0.12, d - c - 0.1, 0.075, cream); block(s, c + 0.05, 0.225, (d - c) * 0.5, 0.05, cream); block(s, c + 0.05, 0.9, (d - c) * 0.4, 0.028, cream);
  text(s, a + 0.06, 0.16, b - a - 0.12, 9, { gap: 0.05, size: 0.013, color: '#b9cfd0' }); block(s, b - 0.21, 0.76, 0.15, 0.13, cream);
  block(s, b, 0, c - b, 1, '#1f4654'); for (const x of [b, c]) rule(s, x, 0, x, 1, 0.006, '#173945');
  block(s, (b + c) / 2 - 0.022, 0.42, 0.044, 0.42, cream); icon(s, 'anchor', (b + c) / 2, 0.19, 0.17, cream, { line: 0.015, turn: down ? Math.PI : 0 });
  for (const x of [0, d]) { block(s, x, 0, a, 1, '#e6dfcc'); text(s, x + 0.045, 0.14, a - 0.09, 13, { gap: 0.05, size: 0.012 }); rule(s, x || a, 0, x || a, 1, 0.006, '#b8b19e'); }
  s.surface = COATED;
};

/** A flyer between its crop marks; on the `over` one the sky runs past them and the title has sunk onto the tent. */
const flyer = (over: boolean): Layout => (s) => {
  const x = 0.15, y = 0.17, w = 0.7, h = s.h - 0.34, out = over ? 0.085 : 0, bar = y + h * (over ? 0.52 : 0.1);
  s.shape(box(x - out, y - out, w + out * 2, h + out), s.fade([0, y], [0, y + h * 0.8], '#4d99d0', '#bfe0ee'), 1, true); block(s, x, y + h * 0.67, w, h * 0.33, '#7da860'); small(s, 'tent', x + w / 2, y + h * 0.6, 0.7);
  block(s, x + 0.07, bar, w - 0.14, 0.115, '#2f3a4c'); if (!over) block(s, x + 0.2, bar + 0.15, w - 0.4, 0.035, '#2f3a4c');
  for (const [u, k] of [[x, -1], [x + w, 1]] as const) for (const [v, l] of [[y, -1], [y + h, 1]] as const) { rule(s, u + k * 0.025, v, u + k * 0.1, v, 0.007, '#26282b'); rule(s, u, v + l * 0.025, u, v + l * 0.1, 0.007, '#26282b'); }
  s.surface = COATED;
};

const head: Layout = (s, drawing) => {
  if (drawing) s.within({ x: 0.24, y: 0.06, w: 0.52, h: 0.42 }, drawing);
  text(s, 0.12, 0.56, 0.32, 1, { size: 0.02, color: DARK }); text(s, 0.12, 0.64, 0.76, 6); text(s, 0.12, 0.89, 0.76, 5); hand(s, 0.12, 1.14, 0.26, '#3d4f78', 0.009, 0.026);
};
const form: Layout = (s, drawing) => {
  if (drawing) s.within({ x: 0.1, y: 0.06, w: 0.52, h: 0.42 }, drawing);
  for (let i = 0; i < 6; i++) frame(s, 0.1 + i * 0.135, 0.54, 0.105, 0.105, 0.009, GRAY);
  text(s, 0.1, 0.74, 0.78, 5);
  for (let i = 0; i < 4; i++) { frame(s, 0.1, 0.96 + i * 0.085, 0.045, 0.045, 0.007); rule(s, 0.18, 1 + i * 0.085, 0.88, 1 + i * 0.085, 0.006, GRAY); }
};

// One large diagram on a sheet lying lengthwise, about 1.41 by 1.

const title = (s: Sheet): void => { text(s, 0.07, 0.055, 0.3, 1, { size: 0.014, color: DARK }); };
const seats: Layout = (s) => {
  const color = s.ink(1, '#9a9fa5'), pale = blend('#f6f4ee', color, 0.35), dark = tone(color, -0.1), at = (r: number, a: number): Point => [s.w / 2 + Math.sin(a) * r, Math.cos(a) * r - 1.6];
  s.line(s.times(11, (_, t) => at(1.69, t * 0.52 - 0.26)), 0.024, DARK); s.shape([at(1.71, -0.25), at(1.71, 0.25), at(1.84, 0.33), at(1.84, -0.33)], PALE, 0.35, true);
  for (let row = 0; row < 6; row++) for (const side of [-1, 1]) for (let i = 0; i < 8; i++) {
    const r = 1.91 + row * 0.116, a = side * (0.05 + (i + 0.5) * 0.074) / r, put = (u: number, v: number): Point => at(r + v, a + u / r), seat = [put(-0.027, -0.024), put(0.027, -0.024), put(0.027, 0.024), put(-0.027, 0.024)];
    if (row !== 3 || side < 0 || i < 6) s.shape(seat, pale); s.line(seat, 0.006, dark, 1, { closed: true }); s.line([put(-0.028, 0.034), put(0.028, 0.034)], 0.013, dark);
  }
  ring(s, ...at(1.91 + 3 * 0.116, 0.568 / 2.258), 0.108, 0.084, RED, 0.018);
};
const lamp = (s: Sheet, x: number, y: number): void => { s.dot(x, y, 0.062, YELLOW, 0.35); s.dot(x, y, 0.036, '#f5c531'); s.line(s.round(x, y, 0.036, { wobble: 0 }), 0.006, AMBER, 1, { closed: true }); };
const rooms: Layout = (s) => {
  title(s); wall(s, box(0.09, 0.13, 1.23, 0.76), true); wall(s, [[0.73, 0.13], [0.73, 0.89]]);
  pane(s, 0.24, 0.13, 0.54, 0.13); pane(s, 0.9, 0.13, 1.16, 0.13); pane(s, 1.32, 0.42, 1.32, 0.7); door(s, 0.73, 0.52, 0.17, TAU / 4, -1); door(s, 0.2, 0.89, 0.17, 0, -1);
  table(s, 0.33, 0.4, 0.1); bed(s, 0.48, 0.55, 0.19, 0.31); bed(s, 0.98, 0.17, 0.28, 0.3); table(s, 1.1, 0.7, 0.085); frame(s, 0.77, 0.17, 0.14, 0.08, 0.006); frame(s, 0.12, 0.17, 0.08, 0.2, 0.006);
  for (const [x, y] of [[0.33, 0.4], [0.62, 0.2], [0.42, 0.8], [0.93, 0.33], [1.1, 0.7]] as const) lamp(s, x, y);
  arrow(s, [[0.67, 0.24], [0.8, 0.4], [0.83, 0.6], [0.96, 0.69]], RED, 0.013, 0.055); ring(s, 1.1, 0.7, 0.1, 0.095, RED, 0.013);
};
const peak: Layout = (s) => {
  title(s); grid(s, 0.12, 0.12, 1.2, 0.76, 12, 8, 0.005, '#dadddf'); rule(s, 0.12, 0.12, 0.12, 0.88, 0.008, GRAY); rule(s, 0.12, 0.88, 1.32, 0.88, 0.008, GRAY);
  for (let i = 0; i < 5; i++) { rule(s, 0.06, 0.12 + i * 0.19, 0.09, 0.12 + i * 0.19, 0.009, GRAY); rule(s, 0.15 + i * 0.27, 0.93, 0.2 + i * 0.27, 0.93, 0.009, GRAY); }
  const wander = (y: number, i: number, x: number): Point => [x, y + (s.noise.fbm(x * 7 + i * 9, i * 3.1, 2) - 0.5) * 0.09];
  for (const [i, color] of [BLUE, GREEN, '#8d78ad'].entries()) s.line(s.times(34, (_, t) => wander(0.79 - i * 0.055, i, 0.12 + t * 1.2)), 0.01, color);
  s.line([...s.times(19, (_, t) => wander(0.62, 5, 0.12 + t * 0.62)), [0.79, 0.52], [0.84, 0.33], [0.885, 0.19], [0.92, 0.34], [0.965, 0.54], ...s.times(9, (_, t) => wander(0.63, 5, 1.02 + t * 0.3))], 0.014, '#e8812b');
  ring(s, 0.885, 0.24, 0.095, 0.12, RED, 0.013);
};
const columns: Layout = (s) => {
  title(s); block(s, 0.09, 0.11, 1.23, 0.07, '#e3e6e8');
  for (let r = 0; r < 14; r++) { const y = 0.145 + r * 0.058; if (r) rule(s, 0.09, y + 0.029, 1.32, y + 0.029, 0.005); for (let i = 0; i < 5; i++) text(s, 0.12 + i * 0.247, y, r ? s.between(0.08, 0.17) : 0.13, 1, { size: r ? 0.012 : 0.017, color: r ? GRAY : DARK }); }
  ring(s, 0.435, 0.53, 0.128, 0.45, RED, 0.014);
};
const bars: Layout = (s) => {
  title(s); rule(s, 0.24, 0.1, 0.24, 0.92, 0.007, GRAY);
  for (let i = 0; i < 12; i++) { const y = 0.135 + i * 0.068, long = i === 7 ? 0.95 : s.between(0.12, 0.2); text(s, 0.08, y, s.between(0.08, 0.13)); block(s, 0.245, y - 0.014, long, 0.028, i === 7 ? '#787e85' : '#a3a8ad'); }
  ring(s, 0.76, 0.611, 0.55, 0.062, RED, 0.014);
};
const RAIN = [0.2, 0.31, 0.13, 0.26, 0.72, 0.22, 0.16] as const;
/** Seven days of rain from (x, 0.88) up. */
function rain(s: Sheet, x: number, w: number, high: number, dots = false): void {
  const step = w / 7, at = (i: number): Point => [x + (i + 0.5) * step, 0.86 - RAIN[i]! * high];
  for (let i = 0; i < 6; i++) rule(s, x, 0.86 - i * 0.14, x + w, 0.86 - i * 0.14, 0.005, '#dadddf');
  if (dots) s.line(RAIN.map((_, i) => at(i)), 0.007, '#7fa6d3', 1, { sharp: true });
  RAIN.forEach((_, i) => { const [u, v] = at(i); if (dots) s.dot(u, v, 0.021, BLUE); else { block(s, u - step * 0.31, v, step * 0.62, 0.86 - v, BLUE, 0.9); } rule(s, u - step * 0.2, 0.92, u + step * 0.2, 0.92, 0.011, GRAY); });
  rule(s, x, 0.86, x + w, 0.86, 0.008, GRAY); rule(s, x, 0.12, x, 0.86, 0.008, GRAY);
}
/** A cloud with three drops. */
function cloud(s: Sheet, x: number, y: number): void {
  s.line([[x - 0.08, y], [x - 0.09, y - 0.04], [x - 0.05, y - 0.05], [x - 0.02, y - 0.09], [x + 0.03, y - 0.075], [x + 0.05, y - 0.045], [x + 0.09, y - 0.035], [x + 0.08, y]], 0.009, GRAY, 1, { closed: true });
  for (const u of [-0.045, 0, 0.045]) s.shape([[x + u, y + 0.025], [x + u + 0.013, y + 0.055], [x + u, y + 0.068], [x + u - 0.013, y + 0.055]], BLUE);
}
const wet: Layout = (s) => { title(s); rain(s, 0.13, 1.18, 0.98); cloud(s, 0.27, 0.26); ring(s, 0.13 + 1.18 / 7 * 4.5, 0.5, 0.105, 0.43, RED, 0.014); };
const twice: Layout = (s) => { title(s); rain(s, 0.09, 0.56, 0.9); rain(s, 0.77, 0.56, 0.9, true); cloud(s, 0.21, 0.24); cloud(s, 0.89, 0.24); };
const land: Layout = (s) => {
  const { w } = s; block(s, 0.05, 0.05, w - 0.1, 0.9, '#d3e2bf');
  s.inside(box(0.05, 0.05, w - 0.1, 0.9), () => {
    for (const [x, y, r, k] of [[0.2, 0.2, 0.24, 0.7], [0.62, 0.84, 0.26, 0.6], [1.26, 0.72, 0.2, 1.2]] as const) { s.shape(s.round(x, y, r, { ry: r * k, wobble: 0.3 }), '#b3cd9c'); for (const q of [0.45, 0.72]) s.line(s.round(x, y, r * q, { ry: r * k * q, wobble: 0.3 }), 0.005, '#94b27e', 1, { closed: true }); }
    for (const road of [[[0, 0.62], [0.36, 0.55], [0.58, 0.34], [0.7, 0]], [[0.36, 0.55], [0.52, 0.8], [0.46, 1.1]], [[0.98, 0], [1.08, 0.4], [1.5, 0.52]]] as Point[][]) { s.line(road, 0.026, '#b9bcb4'); s.line(road, 0.017, '#fbfaf4'); }
    const river: Point[] = [[0, 0.86], [0.2, 0.74], [0.34, 0.8], [0.5, 0.66], [0.7, 0.62], [0.8, 0.42], [0.72, 0.24], [0.92, 0.12], [1.02, 0]]; s.line(river, 0.052, '#5f97c6'); s.line(river, 0.038, '#86b8dd');
    const lake = s.round(1.02, 0.67, 0.16, { ry: 0.12, wobble: 0.22 }); s.shape(lake, '#86b8dd'); s.line(lake, 0.007, '#5f97c6', 1, { closed: true });
    for (let i = 0; i < 26; i++) block(s, 0.38 + s.random() * 0.24, 0.36 + s.random() * 0.2, 0.024, 0.02, '#a08f80');
  }, true);
  const way: Point[] = [[0.42, 0.47], [0.56, 0.5], [0.66, 0.53], [0.78, 0.52], [0.9, 0.48], [1.06, 0.5], [1.22, 0.58], [1.24, 0.72], [1.13, 0.83], [0.98, 0.85], [0.84, 0.77]];
  s.c.setLineDash([0.034, 0.026]); s.line(way, 0.015, RED); s.c.setLineDash([]); ring(s, 0.8, 0.735, 0.06, 0.055, RED, 0.013); frame(s, 0.05, 0.05, w - 0.1, 0.9, 0.007);
};
const yard: Layout = (s) => {
  title(s); wall(s, box(0.12, 0.13, 1.17, 0.74), true, 0.034); s.line(box(0.12, 0.13, 1.17, 0.74), 0.018, '#c9cccf', 1, { closed: true, sharp: true });
  for (let i = 1; i < 9; i++) rule(s, 0.12 + i * 0.13, 0.16, 0.12 + i * 0.13, 0.84, 0.004, '#e2e4e4');
  for (const [x, y] of [[0.3, 0.33], [0.55, 0.62], [0.72, 0.31], [0.98, 0.6], [1.12, 0.31]] as const) {
    s.shape(s.round(x, y, 0.095, { wobble: 0.05 }), '#cfe0c4', 0.8); s.line(s.times(28, (i): Point => { const a = i / 28 * TAU, r = i % 2 ? 0.1 : 0.088; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), 0.007, '#7f9477', 1, { closed: true }); s.dot(x, y, 0.012, '#7f9477');
  }
  s.line([[0.6, 0.87], [0.88, 0.87]], 0.044, s.inks[0]); door(s, 0.585, 0.87, 0.15, 0, -1); door(s, 0.895, 0.87, 0.15, TAU / 2, 1); ring(s, 0.74, 0.83, 0.23, 0.13, RED, 0.014);
};
const sound: Layout = (s) => {
  title(s); rule(s, 0.06, 0.52, 1.35, 0.52, 0.005, GRAY);
  for (let i = 0, n = 118; i < n; i++) { const t = i / (n - 1), x = 0.07 + t * 1.27, near = Math.abs(t - 0.52), swell = 0.03 + 0.1 * s.noise.fbm(t * 9, 4, 2) * (0.5 + 0.5 * Math.abs(Math.sin(t * 17))), a = near < 0.026 ? 0.38 * (1 - near * 24) * s.between(0.75, 1) + 0.05 : swell * s.between(0.55, 1.2); rule(s, x, 0.52 - a, x, 0.52 + a * s.between(0.8, 1.05), 0.0068, BLUE); }
  for (let i = 0; i < 9; i++) rule(s, 0.07 + i * 0.158, 0.93, 0.07 + i * 0.158, i % 2 ? 0.945 : 0.96, 0.006, GRAY);
  ring(s, 0.73, 0.52, 0.09, 0.42, RED, 0.014);
};
const tiles: Layout = (s) => {
  title(s); s.line(box(0.08, 0.14, 0.88, 0.72), 0.011, DARK, 1, { closed: true, sharp: true });
  rule(s, 0.3, 0.5, 0.74, 0.5, 0.008, GRAY); for (const [x, u] of [[0.08, 0.3], [0.96, 0.74]] as const) for (const y of [0.14, 0.86]) rule(s, x, y, u, 0.5, 0.008, GRAY);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const sunny = r === 1 && i === 4, x = 0.155 + i * 0.123, y = 0.185 + r * 0.128; block(s, x, y, 0.112, 0.117, sunny ? '#f8d02e' : '#bcd3e8', sunny ? 1 : 0.86); frame(s, x, y, 0.112, 0.117, 0.006, sunny ? '#c99a1c' : '#86a8c8'); }
  for (let i = 0; i < 11; i++) { const y = 0.16 + i * 0.068; block(s, 1.04, y - 0.022, 0.3, 0.05, i % 2 ? '#eceeee' : '#dcdfe1'); text(s, 1.055, y + 0.002, 0.1); text(s, 1.24, y + 0.002, 0.08); }
  ring(s, 0.703, 0.371, 0.098, 0.1, RED, 0.014);
};
const rack: Layout = (s) => {
  const y = 0.66, posts = [0.05, 0.415, 0.78, 1.365], bike = '#6f747b'; title(s);
  for (const x of posts) { s.line([[x - 0.02, y], [x - 0.02, y - 0.13], [x, y - 0.152], [x + 0.02, y - 0.13], [x + 0.02, y]], 0.011, '#a3a8ad'); rule(s, x, y + 0.04, x, y + 0.18, 0.005, GRAY); }
  s.line([[0.03, y - 0.012], [1.385, y - 0.012]], 0.013, '#a3a8ad'); rule(s, 0.03, y + 0.008, 1.385, y + 0.008, 0.006, GRAY);
  for (const [name, x] of [['bicycle', 0.232], ['bicycle', 0.597], ['cargo', 0.965]] as const) icon(s, name, x, y - 0.122, 0.345, bike, { line: 0.0095 });
  posts.slice(1).forEach((to, i) => { const from = posts[i]!, wide = i === 2; for (const [a, b] of [[from, to], [to, from]] as const) arrow(s, [[(a + b) / 2, y + 0.12], [b + (a - b) * 0.03, y + 0.12]], wide ? RED : GRAY, wide ? 0.015 : 0.006, wide ? 0.05 : 0.026); });
};

// Plans of a week or a month.

const FILLS = [BLUE, GREEN, AMBER] as const;
/** A week in seven columns, the fourth one empty. */
const week: Layout = (s) => {
  const x = 0.1, y = 0.17, w = s.w - 0.17, h = 0.76, c = w / 7;
  for (let i = 0; i < 9; i++) { rule(s, x, y + h * i / 8, x + w, y + h * i / 8, 0.005, '#dcdfe0'); if (i < 8) rule(s, 0.045, y + h * i / 8 + 0.03, 0.08, y + h * i / 8 + 0.03, 0.009, GRAY); }
  for (let i = 0; i <= 7; i++) rule(s, x + c * i, 0.09, x + c * i, y + h, 0.006, '#b2b7bb'); rule(s, x, y, x + w, y, 0.008, GRAY);
  for (let i = 0; i < 7; i++) rule(s, x + c * (i + 0.28), 0.13, x + c * (i + 0.72), 0.13, 0.014, DARK);
  for (const [i, from, to, k] of [[0, 0.02, 0.42, 0], [0, 0.5, 0.86, 1], [1, 0.13, 0.62, 2], [2, 0.03, 0.3, 1], [2, 0.42, 0.88, 0], [4, 0.02, 0.36, 2], [4, 0.46, 0.8, 1], [5, 0.12, 0.74, 0], [6, 0.26, 0.6, 2]] as const) { const cell = s.cut(x + c * i + 0.014, y + h * from, c - 0.028, h * (to - from), 0.006); shade(s, cell, FILLS[k]!, 0.95); s.line([...cell, cell[0]!], 0.007, tone(FILLS[k]!, -0.1), 0.8); }
  ring(s, x + c * 3.5, y + h * 0.5, c * 0.6, h * 0.54, RED, 0.015); arrow(s, [[x + c * 2.6, y + h * 0.62], [x + c * 3.05, y + h * 0.52], [x + c * 3.56, y + h * 0.56]], '#45484d', 0.014, 0.06);
};
/** Two open pages of a planner, four days on the left one and three on the right. */
const diary: Layout = (s) => {
  const { w } = s, m = w / 2;
  for (const [x, n] of [[0.04, 4], [m + 0.07, 3]] as const) {
    const wide = m - 0.11, c = wide / n; rule(s, x, 0.15, x + wide, 0.15, 0.007, GRAY);
    for (let i = 0; i <= n; i++) rule(s, x + c * i, 0.06, x + c * i, 0.95, 0.006, '#b2b7bb');
    for (let r = 1; r < 13; r++) rule(s, x, 0.15 + r * 0.0615, x + wide, 0.15 + r * 0.0615, 0.0045, '#d9dcde');
    for (let i = 0; i < n; i++) { rule(s, x + c * (i + 0.3), 0.105, x + c * (i + 0.7), 0.105, 0.013, DARK); for (let r = 0; r < 12; r++) if (s.random() < 0.4) hand(s, x + c * i + 0.016, 0.182 + r * 0.0615, c * s.between(0.45, 0.82), s.pick([LEAD, LEAD, '#3f6ca5', '#a8503f']), 0.0075, 0.013); }
  }
  for (let i = 0; i < 15; i++) for (const k of [-1, 1]) s.dot(m + k * 0.036, 0.05 + i * 0.0645, 0.011, '#5c5a55');
};
const strip: Layout = (s) => {
  const c = (s.w - 0.24) / 7, at = (i: number): number => 0.12 + c * i;
  for (let i = 0; i < 7; i++) { const cell = s.cut(at(i) + 0.03, 0.34, c - 0.06, 0.42, 0.025); if (i === 1 || i === 4) shade(s, cell, BLUE, 1, 0.032); s.line([...cell, cell[0]!], 0.018, LEAD); hand(s, at(i) + 0.08, 0.88, c - 0.2, LEAD, 0.016, 0.028); }
  ring(s, at(2.5), 0.55, c * 0.55, 0.32, GREEN, 0.03); arrow(s, [[at(2.3), 0.24], [at(1.5), 0.1], [at(0.6), 0.27]], GREEN, 0.028, 0.1);
};
/** A month of five weeks; returns the middle of a day. */
function month(s: Sheet, x: number, y: number, w: number, h: number, color = '#b4b9bd', size = 0.006): (day: number) => Point {
  const c = w / 7, r = h / 5, at = (day: number): Point => [x + c * (day % 7 + 0.5), y + r * (Math.floor(day / 7) + 0.5)];
  grid(s, x, y, w, h, 7, 5, size, color);
  for (let i = 0; i < 35; i++) { const [u, v] = at(i); if (i < 32) rule(s, u - c * 0.38, v - r * 0.33, u - c * 0.24, v - r * 0.33, size * 1.6, GRAY); if (i < 7) rule(s, u - c * 0.2, y - 0.03, u + c * 0.2, y - 0.03, size * 1.8, DARK); }
  return at;
}
const parcels: Layout = (s) => {
  const w = s.w - 0.14, at = month(s, 0.07, 0.16, w, 0.77), coral = '#e0674f', plum = '#8a55a5'; text(s, 0.07, 0.07, 0.3, 1, { size: 0.02, color: DARK });
  for (const day of [8, 17, 26]) { const [x, y] = at(day), q = s.cut(x - 0.05, y - 0.024, 0.1, 0.07, 0.004); shade(s, q, coral, 0.55); s.line([...q, q[0]!], 0.009, coral); s.line([[x, y - 0.024], [x, y + 0.046]], 0.009, coral); s.line([[x, y - 0.024], [x - 0.028, y - 0.05], [x - 0.012, y - 0.054], [x, y - 0.024], [x + 0.012, y - 0.054], [x + 0.028, y - 0.05], [x, y - 0.024]], 0.007, coral); }
  for (const day of [4, 19, 29]) ring(s, ...at(day), 0.077, 0.066, plum, 0.012);
  const [x, y] = at(23); shade(s, s.cut(x - w / 14 + 0.012, y - 0.066, w / 7 - 0.024, 0.132, 0.005), BLUE, 1);
};
const days: Layout = (s) => {
  const w = s.w - 0.12, c = w / 7; grid(s, 0.06, 0.18, w, 0.74, 7, 1, 0.007, '#b2b7bb'); text(s, 0.06, 0.06, 0.34, 1, { size: 0.02, color: DARK });
  for (const [i, name] of (['bicycle', 'ticket', 'tent', 'fish', 'cake', 'train', 'ball'] as const).entries()) {
    const x = 0.06 + c * (i + 0.5); rule(s, x - c * 0.22, 0.135, x + c * 0.22, 0.135, 0.014, DARK); if (name === 'ticket' || name === 'ball') icon(s, name, x, 0.38, 0.15, INK, { line: 0.005, fill: name === 'ball' ? '#f1ece0' : '#efb94a' }); else small(s, name, x, 0.38, 0.175);
    for (let k = 0; k < 2; k++) hand(s, x - c * 0.36, 0.6 + k * 0.075, c * (0.7 - k * 0.2), LEAD, 0.007, 0.014);
  }
};

// What hangs.

const hanging = (drawn: boolean): Layout => (s) => {
  const { h } = s, soft = s.ink(1, '#8fb0ae'); block(s, -0.05, -0.05, 1.1, 0.27, soft); text(s, 0.36, 0.125, 0.28, 1, { size: 0.03, color: tone(soft, 0.2) }); s.dot(0.5, 0.045, 0.016, '#4a4d50');
  const at = month(s, 0.07, 0.36, 0.86, h - 0.46, '#aeb3b7', 0.0055);
  if (!drawn) { const [x, y] = at(15), k = 0.05; for (const q of [-1, 1]) s.pen([[x - k, y - k * q], [x + k, y + k * q]], 0.015, RED, { taper: 0.2 }); ring(s, ...at(20), 0.072, 0.075, RED, 0.014); return; }
  icon(s, 'bus', at(15)[0], at(15)[1] + 0.01, 0.105, '#8a6a1a', { fill: '#f0b92e', line: 0.006 }); icon(s, 'tooth', at(17)[0], at(17)[1] + 0.012, 0.09, BLUE, { line: 0.009 }); icon(s, 'plant', at(19)[0], at(19)[1] + 0.008, 0.1, '#3d7a45', { fill: '#6fae68', line: 0.006 }); ring(s, 0.5, at(14)[1], 0.455, 0.095, LEAD, 0.011);
};
const list: Layout = (s) => {
  for (let i = 0; i < 9; i++) {
    const y = 0.46 + i * 0.24, last = i === 8; frame(s, 0.11, y - 0.05, 0.1, 0.1, 0.015, last ? '#2f9a4c' : GRAY);
    hand(s, 0.29, y, last ? 0.5 : s.between(0.3, 0.48), last ? '#2f9a4c' : LEAD, last ? 0.026 : 0.016, last ? 0.046 : 0.036); if (i % 3 === 0) tick(s, 0.165, y - 0.015, 0.12, LEAD, 0.02);
    if (i === 3) icon(s, 'milk', 0.845, y - 0.04, 0.3, BLUE, { line: 0.018 });
  }
};
const visit: Layout = (s) => {
  const h = s.h, at = month(s, 0.07, 0.29, 0.86, h - 0.38, '#aeb3b7', 0.006), [x, y] = at(19), c = 0.86 / 7, r = (h - 0.38) / 5; text(s, 0.07, 0.15, 0.36, 1, { size: 0.026, color: DARK });
  shade(s, s.cut(x - c / 2 + 0.01, y - r / 2 + 0.01, c - 0.02, r - 0.02, 0.004), '#f2c42c', 1.1); const [u, v] = at(18); tick(s, u, v + 0.03, 0.085, BLUE, 0.018);
  arrow(s, [[x, y - 0.03], [(x + u) / 2, y - r * 0.55], [u + 0.012, v - 0.035]], BLUE, 0.014, 0.045);
};
const meals: Layout = (s) => {
  const top = 0.2, r = (s.h - top - 0.07) / 7; text(s, 0.09, 0.11, 0.4, 1, { size: 0.026, color: DARK }); grid(s, 0.07, top, 0.86, r * 7, 1, 7, 0.006, '#aeb3b7'); rule(s, 0.27, top, 0.27, top + r * 7, 0.006, '#aeb3b7');
  for (const [i, name] of (['spaghetti', 'fish', 'vegetables', 'pot', 'bread', 'pizza', 'cake'] as const).entries()) { const y = top + r * (i + 0.5); rule(s, 0.12, y, 0.21, y, 0.016, DARK); if (name === 'pizza') icon(s, name, 0.41, y, r * 0.8, INK, { line: 0.0045, fill: '#f0c25c' }); else small(s, name, 0.41, y, r); hand(s, 0.56, y, s.between(0.16, 0.26), LEAD, 0.008, 0.018); }
  arrow(s, [[0.82, top + r * 3.45], [0.9, top + r * 3.95], [0.83, top + r * 4.5]], '#45484d', 0.015, 0.055);
};
const stars: Layout = (s) => {
  const x = 0.08, y = 0.26, c = 0.12, r = (s.h - y - 0.1) / 6, off = (): number => s.about(0.006); hand(s, 0.1, 0.14, 0.5, BLUE, 0.014, 0.03);
  for (let i = 0; i < 8; i++) { s.pen([[x + c * i + off(), y], [x + c * i + off(), y + r * 6]], 0.009, LEAD, { taper: 0.1 }); if (i < 7) s.pen([[x, y + r * i + off()], [x + c * 7, y + r * i + off()]], 0.009, LEAD, { taper: 0.1 }); }
  for (let i = 0; i < 27; i++) if (i < 24 || i === 26) icon(s, 'star', x + c * (i % 7 + 0.5) + off() * 2, y + r * (Math.floor(i / 7) + 0.5) + off() * 2, 0.112, '#ad7a18', { line: 0.004, fill: '#f3c136', turn: s.about(0.5) });
};
const card = (done: boolean): Layout => (s) => { text(s, 0.14, 0.2, 0.5, 1, { size: 0.04, color: DARK }); text(s, 0.14, 0.42, 0.72, done ? 3 : 4, { gap: 0.14, size: 0.026 }); if (done) tick(s, 0.76, s.h - 0.24, 0.24, '#3a9a50', 0.05); };
const dots: Layout = (s) => { for (const [y, n] of [[0.42, 8], [0.68, 6]] as const) for (let i = 0; i < n; i++) s.dot(0.16 + i * 0.145, y, 0.045, '#26272a'); s.surface = { tooth: 0.6, pigment: 0.8, impasto: 0 }; };
const note: Layout = (s, drawing) => {
  if (drawing) s.within({ x: 0.18, y: 0.16, w: 0.64, h: 0.62 }, drawing);
  s.times(5, (i) => { hand(s, 0.14, 0.88 + i * 0.102, i === 4 ? 0.4 : s.between(0.62, 0.72), GRAY, 0.008, 0.016); }); ring(s, 0.36, 1.084, 0.27, 0.045, RED, 0.012);
};
const sticky: Layout = (s) => { for (let i = 0; i < 3; i++) hand(s, 0.16, 0.36 + i * 0.2, i === 2 ? 0.36 : 0.64, LEAD, 0.026, 0.05); };

export const LAYOUTS: Record<string, Layout> = {
  page: page(false), 'page-again': page(true), letter: letter(false), 'letter-ringed': letter(true), room: room(false), 'room-anew': room(true), news: news(true), 'news-other': news(false), bill, brochure, article,
  jacket: jacket(false), 'jacket-down': jacket(true), flyer: flyer(false), 'flyer-over': flyer(true), head, form, seats, rooms, peak, columns, bars, wet, land, yard, sound, tiles, rack, twice,
  week, diary, strip, parcels, days, hanging: hanging(false), 'hanging-drawn': hanging(true), list, visit, meals, stars, card: card(false), 'card-done': card(true), dots, note, sticky,
};
