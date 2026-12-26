import type { Brush, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { ALLOY, BLACK, BRASS, EASED, LOOSE, PAPER, STEEL, TAU, bar, pad, painted, pick, timber, vary } from './common';

/** Mitred frame around a panel `w` by `h`, centered on the origin, its back on the wall at z. */
export function frame(p: Piece, brush: Brush, w: number, h: number, wide: number, deep: number, z: number, round = 0.004): void {
  const x = w / 2, y = h / 2, e = Math.min(round, deep / 3, wide / 3);
  // The path runs along the outer edge, so the section lies toward the middle.
  p.b.sweep(brush, [[-wide, 0], [-wide, deep - e], [-wide + e, deep], [-e, deep], [0, deep - e], [0, 0]], [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]], { closed: true, up: [0, 0, 1] });
}
const disc = (c: readonly [number, number], r: number, z: number, from = 0, to = TAU, n = 20): Vec3[] => { const full = to - from > TAU - 1e-6, pts = Array.from({ length: n + (full ? 0 : 1) }, (_, i): Vec3 => { const a = from + (to - from) * i / n; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z]; }); return pts; };

/** An abstract printed sheet, centered on the origin and facing +Z: big flat shapes, no words. */
export function poster(p: Piece, w: number, h: number, colors: readonly string[], kind = Math.floor(p.random() * 6)): void {
  const { b, random } = p, ink = (i: number): Brush => p.paint({ finish: 'paper', color: colors[i % colors.length]! }), x = w / 2, y = h / 2, o = { bake: false } as const, z = 0.0022, m = Math.min(w, h);
  b.quad(p.paint({ finish: 'paper', color: colors[0]! }), [-x, -y, 0.001], [w, 0, 0], [0, h, 0], o);
  const block = (i: number, x0: number, y0: number, x1: number, y1: number, lift = z): void => b.quad(ink(i), [x0, y0, lift], [x1 - x0, 0, 0], [0, y1 - y0, 0], o);
  if (kind === 0) { b.polygon(ink(1), disc([w * 0.08, h * 0.12], m * 0.33, z), o); b.polygon(ink(2), disc([-w * 0.12, -h * 0.14], m * 0.24, z + 0.0012), o); block(3, -x + w * 0.1, -y + h * 0.07, x - w * 0.1, -y + h * 0.1); }
  else if (kind === 1) for (let i = 0; i < 6; i++) block(1 + i % 3, -x + w * 0.1, -y + h * (0.1 + i * 0.135), -x + w * (0.35 + 0.55 * random()), -y + h * (0.1 + i * 0.135) + h * 0.095);
  else if (kind === 2) for (let i = 0; i < 4; i++) { const r = m * (0.44 - i * 0.1); b.polygon(ink(1 + i), disc([0, -h * 0.12], r, z + i * 0.001, 0, Math.PI, 16), o); }
  else if (kind === 3) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const cx = -x + w * (0.17 + i * 0.22), cy = -y + h * (0.14 + j * 0.18), s = m * 0.09, a = Math.floor(random() * 4) * Math.PI / 2; b.polygon(ink(1 + (i * 2 + j) % 3), disc([cx, cy], s, z, a, a + Math.PI, 8), o); }
  else if (kind === 4) { block(1, -x + w * 0.09, 0, x - w * 0.09, y - h * 0.07); b.polygon(ink(2), [[-x + w * 0.09, 0, z + 0.001], [w * 0.05, 0, z + 0.001], [-w * 0.08, h * 0.24, z + 0.001]], o); b.polygon(ink(3), [[-w * 0.05, 0, z + 0.002], [x - w * 0.09, 0, z + 0.002], [w * 0.17, h * 0.33, z + 0.002]], o); for (let i = 0; i < 3; i++) block(3, -x + w * 0.09, -h * (0.12 + i * 0.07), -x + w * (0.75 - i * 0.14), -h * (0.1 + i * 0.07)); }
  else { block(1, -x, -y, 0, y); b.polygon(ink(0), disc([0, h * 0.08], m * 0.3, z + 0.001, Math.PI / 2, Math.PI * 1.5, 14), o); b.polygon(ink(2), disc([0, h * 0.08], m * 0.3, z + 0.001, -Math.PI / 2, Math.PI / 2, 14), o); }
}

/** Cork in a wooden frame with notes and prints pinned over it, centered on the origin. */
function cork(p: Piece): void {
  const { b, w, h, d, random, palette } = p, back = -d / 2, face = back + 0.016, bar_ = 0.026;
  b.box(p.paint({ finish: 'cork', color: '#b98c5c' }), [-w / 2 + 0.012, -h / 2 + 0.012, back], [w / 2 - 0.012, h / 2 - 0.012, face], { skip: ['N'], occlude: false });
  frame(p, p.paint(timber(p, { finish: 'oak', color: '#b48a5a' })), w, h, bar_, Math.min(0.03, d * 0.7), back);
  const papers = ['#f2f0e9', '#f2f0e9', '#f3e08a', '#f0c0a8', '#c4dbe4', '#d5e0c0', palette.accent], pins = ['#c33b32', '#e4b23c', '#3d6f9a', '#efeeea'], columns = Math.max(2, Math.round(w / 0.17)), rows = Math.max(2, Math.round(h / 0.2)), cw = (w - 0.09) / columns, ch = (h - 0.09) / rows;
  for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) {
    if (random() < 0.22) continue;
    const nw = Math.min(cw * 1.05, 0.075 + random() * 0.075), nh = Math.min(ch * 1.05, 0.08 + random() * 0.08), x = -w / 2 + 0.045 + (i + 0.5) * cw + vary(random, 0, 0.02), y = -h / 2 + 0.045 + (j + 0.5) * ch + vary(random, 0, 0.02), color = pick(random, papers), curl = 0.006 + random() * 0.01;
    b.place([x, y, face + 0.002 + (i + j) % 2 * 0.002], 0, () => {
      b.grid(p.paint({ finish: 'paper', color }), 1, 3, (u, v) => [(u - 0.5) * nw, (v - 0.5) * nh, curl * Math.pow(1 - v, 2)]);
      if (random() < 0.5) for (let k = 0; k < 3; k++) b.box(p.paint({ finish: 'paper', color: '#5f6468' }), [-nw * 0.36, nh * (0.18 - k * 0.16), curl * Math.pow(0.35 + k * 0.1, 2) + 0.0006], [nw * (0.1 + random() * 0.26), nh * (0.2 - k * 0.16), curl * Math.pow(0.35 + k * 0.1, 2) + 0.0014], { ...LOOSE, skip: ['N', 'E', 'W', 'T', 'B'] });
      b.place([0, nh / 2 - 0.012, 0.001], 0, () => b.lathe(p.paint({ finish: 'gloss', color: pick(random, pins) }), [0, 0, 0], [[0.0035, 0], [0.0032, 0.007], [0.0055, 0.0085], [0.0055, 0.011], [0, 0.012]], 8), { pitch: 90 });
    }, { roll: vary(random, 0, 5) });
  }
}

type Points = readonly (readonly [number, number])[];
/** Seven days ruled in marker pen: strokes and small pictures stand for what is planned on each, and the fourth is wiped to a gray smear. */
function week(random: () => number, w: number, high: number, stroke: (color: string, path: Points, thick?: number, lift?: number) => void, patch: (color: string, corners: Points, lift: number) => void): void {
  const pens = ['#2b62b8', '#c8372d', '#2f8a4a', '#d9731a', '#7a45a8', '#1a8791', '#bd3c84'], left = -w / 2 + 0.045, step = (w - 0.09) / 7, top = high / 2 - 0.045, foot = -high / 2 + 0.04, head = top - 0.075, gone = 3, off = (by: number): number => (random() * 2 - 1) * by;
  const ring = (x: number, y: number, r: number, n = 11): [number, number][] => Array.from({ length: n + 1 }, (_, i): [number, number] => [x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r * 0.94]);
  for (let i = 0; i <= 7; i++) { const x = left + i * step; stroke(pens[i % 7]!, [[x + off(0.002), top], [x + off(0.002), (top + foot) / 2], [x + off(0.002), foot]], 0.0023); }
  stroke('#24272c', [[left, head + off(0.002)], [0, head + off(0.002)], [-left, head + off(0.002)]], 0.0023, 1);
  // Lines of writing in black or in the day's color, a ball, a star, or something done; one day a week is freer.
  const plans = [[3, 0, 4], [2, 0, 3], [4, 2], [], [3, 1, 4], [0, 3, 1], [1, 3]] as const;
  for (const [i, plan] of plans.entries()) {
    const x = left + (i + 0.5) * step, pen = pens[i]!, k = step * 0.3; if (i === gone) continue;
    stroke(pen, [[x - k, head + 0.036 + off(0.003)], [x + k, head + 0.036 + off(0.003)]], 0.005);
    for (const [j, kind] of plan.entries()) {
      const y = head - 0.075 - j * (head - foot - 0.05) / 3;
      if (kind === 0) for (const r of [0.021, 0.005]) stroke(pen, ring(x, y, r), 0.0019);
      else if (kind === 1) stroke(pen, Array.from({ length: 11 }, (_, q): [number, number] => { const a = q / 10 * 6.283 + 1.571, r = q % 2 ? 0.0105 : 0.026; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), 0.0018);
      else if (kind === 2) { stroke('#2f8a4a', [[x - k * 0.8, y], [x - k * 0.25, y - 0.019], [x + k * 0.75, y + 0.024]], 0.0028); }
      else for (let q = 0; q < 3; q++) stroke(kind === 3 ? '#33373d' : pen, [[x - k * 1.1, y + 0.017 - q * 0.017 + off(0.0015)], [x + k * (q === 2 ? 0.1 : 1.05) + off(0.008), y + 0.017 - q * 0.017 + off(0.0015)]], 0.0018);
    }
  }
  // A sleeve went over it in a slight arc, and took a stretch of the lines beside it along.
  const x = left + (gone + 0.5) * step, rows = 21, tall = top - foot - 0.02, gray = (v: number): string => { const c = Math.round(240 - 100 * Math.min(1, v)); return `#${[c, c + 2, c + 5].map((q) => q.toString(16).padStart(2, '0')).join('')}`; };
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1), y = top - 0.012 - t * tall, dark = 0.62 + 0.14 * Math.sin(t * 9 + 1) + off(0.06), ends = [t > 0.22 && t < 0.62 ? 0.62 : 0.47, t > 0.4 && t < 0.86 ? 0.61 : 0.47].map((q) => step * (q + off(0.035))) as [number, number], at = (q: number): [number, number] => [x + q * (q < 0 ? ends[0] : ends[1]), y + 0.009 * (1 - q * q) - q * 0.006];
    for (let i = 0; i < 6; i++) { const u = i / 3 - 1, r = tall / (rows - 1) * 0.54, [a, c] = [at(u), at(u + 1 / 3)]; patch(gray(dark * (0.22 + 0.78 * Math.pow(1 - Math.abs(u + 1 / 6), 0.6))), [[a[0], a[1] - r], [c[0], c[1] - r], [c[0], c[1] + r], [a[0], a[1] + r]], 2 + j % 2); }
    if (j % 2) { const from = -0.75 + random() * 0.6, to = Math.min(0.8, from + 0.4 + random()); stroke(gray(dark + (j % 4 === 1 ? 0.22 : -0.24)), [at(from), at((from + to) / 2), at(to)], 0.0012, 4); }
  }
  for (const [u, v, long, color] of [[-0.3, 0.16, 0.022, '#8f9db5'], [0.18, 0.02, 0.03, '#b08f8c'], [-0.12, -0.14, 0.026, '#8f9db5']] as const) stroke(color, [[x + u * step, v * high], [x + u * step + long, v * high + 0.004]], 0.0019, 4);
}

/** What a writing board's tray takes of its height. */
const TRAY = 0.014;
/** An enamel board in an aluminium frame, centered on the origin, with a few pen strokes, a tray, pens and an eraser. Dark boards read as chalkboards. */
function writingBoard(p: Piece): void {
  const { b, w, h, d, item, random, palette } = p, back = -d / 2, face = back + 0.014, dark = typeof item.color === 'string' && Number.parseInt(item.color.slice(1, 3), 16) < 90, high = h - TRAY;
  b.box(p.paint(dark ? { finish: 'plaster', color: item.color } : { finish: 'gloss', color: item.color ?? '#f1f2f0' }), [-w / 2 + 0.008, -high / 2 + 0.008, back], [w / 2 - 0.008, high / 2 - 0.008, face], { skip: ['N'], occlude: false });
  frame(p, p.paint(dark ? { finish: 'oak', color: '#a9814f' } : ALLOY), w, high, dark ? 0.028 : 0.018, 0.022, back, 0.005);
  const patch = (color: string, corners: Points, lift: number): void => { b.polygon(p.paint({ finish: 'paper', color }), corners.map(([x, y]): Vec3 => [x, y, face + 0.0022 + lift * 0.0003]), { bake: false }); };
  const inks = dark ? ['#e9e6dc', '#e9e6dc', '#d9b9a4'] : ['#27405c', '#b23a30', palette.accent, '#2f6a4d'], small = w < 0.7, s = Math.min(w, high), stroke = (color: string, path: readonly (readonly [number, number])[], thick = dark ? 0.0045 : 0.003, lift = 0): void => { for (let i = 1; i < path.length; i++) { const [x0, y0] = path[i - 1]!, [x1, y1] = path[i]!, l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * thick, ny = (x1 - x0) / l * thick; patch(color, [[x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny], [x0 + nx, y0 + ny]], lift); } };
  // Handwriting reads as a wavering line from here.
  const scrawl = (color: string, x: number, y: number, long: number): void => stroke(color, Array.from({ length: Math.max(4, Math.round(long / 0.016)) }, (_, i) => [x + i * 0.016, y + (i % 2 === 0 ? 0.008 : -0.006) * (0.5 + random())]), dark ? 0.0025 : 0.0016);
  if (item.picture === 'week') week(random, w, high, stroke, patch);
  else if (small) for (let i = 0; i < 4; i++) scrawl(inks[i % inks.length]!, -w * 0.32, high * (0.28 - i * 0.16), w * (0.4 + random() * 0.22));
  else {
    scrawl(inks[0]!, -w * 0.42, high * 0.36, w * 0.26); for (let i = 0; i < 4; i++) scrawl(inks[i === 2 ? 1 : 0]!, -w * 0.4, high * (0.2 - i * 0.12), w * (0.14 + random() * 0.12));
    const cx = w * 0.16, cy = high * 0.04, k = s * 0.13, box = (x: number, y: number, bw: number, bh: number, color: string): void => stroke(color, [[x - bw, y - bh], [x + bw, y - bh + 0.004], [x + bw - 0.004, y + bh], [x - bw + 0.003, y + bh - 0.003], [x - bw, y - bh]]);
    box(cx - k * 1.5, cy + k, k * 0.75, k * 0.45, inks[0]!); box(cx + k * 1.4, cy + k * 1.2, k * 0.7, k * 0.42, inks[2 % inks.length]!); box(cx, cy - k * 1.1, k * 0.9, k * 0.5, inks[1]!);
    stroke(inks[0]!, [[cx - k * 0.7, cy + k], [cx + k * 0.65, cy + k * 1.15]]); stroke(inks[0]!, [[cx + k * 1.3, cy + k * 0.75], [cx + k * 0.6, cy - k * 0.55]]); stroke(inks[0]!, [[cx - k * 1.4, cy + k * 0.5], [cx - k * 0.5, cy - k * 0.6]]);
  }
  const y = -high / 2 - 0.004, tw = small ? w * 0.8 : w * 0.62, tray = p.paint(dark ? { finish: 'oak', color: '#a9814f' } : ALLOY);
  b.box(tray, [-tw / 2, y - 0.006, back], [tw / 2, y, back + d], { ...LOOSE, bevel: 0.0015 }); b.box(tray, [-tw / 2, y, back + d - 0.004], [tw / 2, y + 0.01, back + d], { ...LOOSE, bevel: 0.0015 });
  if (dark) { for (let i = 0; i < 3; i++) b.cylinder(p.paint({ finish: 'plaster', color: inks[i]! }), [-0.1 + i * 0.075, y + 0.005, back + d * 0.6], [-0.04 + i * 0.07, y + 0.005, back + d * 0.58], 0.005, { segments: 8 }); return; }
  for (const [i, ink] of inks.slice(0, 3).entries()) { const x = -tw * 0.36 + i * 0.15; b.cylinder(p.paint({ finish: 'plastic', color: '#eceae5' }), [x, y + 0.009, back + d * 0.6], [x + 0.088, y + 0.009, back + d * 0.6 + 0.003], 0.0085, { segments: 8 }); b.cylinder(p.paint({ finish: 'plastic', color: ink }), [x + 0.088, y + 0.009, back + d * 0.6 + 0.003], [x + 0.13, y + 0.009, back + d * 0.6 + 0.005], 0.0092, { segments: 8 }); }
  b.box(p.paint(BLACK), [tw * 0.3, y + 0.013, back + 0.018], [tw * 0.3 + 0.11, y + 0.034, back + d - 0.006], { ...LOOSE, bevel: 0.004 }); b.box(p.paint({ finish: 'wool', color: '#7f8487' }), [tw * 0.3 + 0.002, y, back + 0.02], [tw * 0.3 + 0.108, y + 0.013, back + d - 0.008], LOOSE);
}

/** A run of posters, proofs and color chips held on a cork-lined wall by steel strips. */
function pinupWall(p: Piece): void {
  const { b, w, h, random, palette } = p, z = -p.d / 2, sets = [['#f3efe4', '#d9492f', '#1f3f57', '#e9b23a'], ['#1f3f57', '#f1c55c', '#e4673f', '#f3efe4'], ['#f2d9c9', '#2f6f73', '#e0592f', '#1c2b3a'], ['#e9b23a', '#1c2b3a', '#d9492f', '#f3efe4'], ['#dfe7e2', '#1f7f78', '#f08a4b', '#253746'], ['#f3efe4', palette.accent, '#1c2b3a', '#e9b23a']];
  b.box(p.paint({ finish: 'wool', color: '#8d8b84' }), [-w / 2, 0, z], [w / 2, h, z + 0.018], { bevel: 0.003, skip: ['N'], occlude: false });
  const n = Math.max(2, Math.round(w / 0.86)), step = w / n;
  for (let i = 0; i < n; i++) {
    const big = i % 3 !== 2, pw = big ? 0.59 : 0.42, ph = big ? 0.84 : 0.594, cx = -w / 2 + (i + 0.5) * step, cy = h - 0.12 - ph / 2;
    b.place([cx, cy, z + 0.022], 0, () => { poster(p, pw, ph, sets[i % sets.length]!, i % 6); for (const s of [-1, 1]) b.cylinder(p.paint(STEEL), [s * pw * 0.44, ph / 2 - 0.02, 0], [s * pw * 0.44, ph / 2 - 0.02, 0.006], 0.006, { segments: 8, bevel: 0.001 }); }, { roll: vary(random, 0, 0.8) });
    const low = cy - ph / 2 - 0.07;
    if (low - 0.15 > 0.05) { const k = big ? 4 : 3; for (let j = 0; j < k; j++) b.place([cx - pw / 2 + (j + 0.5) * pw / k, low - 0.09 + vary(random, 0, 0.012), z + 0.021], 0, () => poster(p, pw / k - 0.02, 0.17, [pick(random, ['#f3efe4', '#ece4d2']), ...sets[(i + j + 1) % sets.length]!.slice(1)], Math.floor(random() * 6)), { roll: vary(random, 0, 1.5) }); }
  }
  for (let i = 0; i < 12; i++) b.quad(p.paint({ finish: 'paper', color: sets[i % 6]![1 + i % 3]! }), [-w / 2 + 0.1 + i * 0.075, 0.06, z + 0.0205], [0.068, 0, 0], [0, 0.11, 0], { bake: false });
}

/** A framed print behind a white mount, centered on the origin. */
function framedPoster(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, colors = Array.isArray(item.colors) ? item.colors as string[] : ['#f1e6cf', '#c8412f', '#20394b', '#e7ac38'];
  frame(p, p.paint(item.frame === 'brass' ? BRASS : item.frame === 'oak' ? { finish: 'oak', color: '#b48a5a' } : { finish: 'ebony', color: '#26211d' }), w, h, 0.022, 0.026, z);
  const mount = item.mount === false ? 0.02 : 0.07; b.quad(p.paint(PAPER), [-w / 2 + 0.018, -h / 2 + 0.018, z + 0.012], [w - 0.036, 0, 0], [0, h - 0.036, 0], { bake: false });
  b.place([0, 0, z + 0.0125], 0, () => poster(p, w - 0.036 - mount * 2, h - 0.036 - mount * 2, colors, typeof item.variant === 'number' ? item.variant : undefined));
}

/** A projection screen on a dark masked frame, between gathered curtains on a brass rod. */
function projectionScreen(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, side = Math.min(0.62, w * 0.14), sw = w - side * 2 - 0.1, sh = Math.min(h - 0.32, sw * 0.6), y0 = h - 0.24 - sh, cloth = p.paint({ finish: 'velvet', color: item.color ?? '#8a2531' }), brass = p.paint(BRASS);
  b.box(p.paint({ finish: 'velvet', color: '#151517' }), [-sw / 2 - 0.05, y0 - 0.05, z + 0.03], [sw / 2 + 0.05, y0 + sh + 0.05, z + 0.055], EASED);
  // A still of hills at dusk, in broad flat tones.
  const tones = ['#f2c79a', '#e39a78', '#b56a66', '#71455a', '#33283f'], wave = (k: number, u: number): number => (k === 0 ? 1 : k > 4 ? 0 : 0.8 - k * 0.17 + 0.07 * Math.sin(u * 5 + k * 1.7) + 0.03 * Math.sin(u * 13 + k * 4));
  for (let k = 0; k < 5; k++) { const line = (j: number): Vec3[] => Array.from({ length: 13 }, (_, i) => [-sw / 2 + sw * i / 12, y0 + sh * Math.max(0, wave(j, i / 12)), z + 0.057]); b.polygon(p.paint({ finish: 'paper', color: tones[k]! }, 'screen'), [...line(k + 1), ...line(k).reverse()], { bake: false }); }
  b.polygon(p.paint({ finish: 'paper', color: '#fdeccb' }, 'screen'), disc([sw * 0.2, y0 + sh * 0.78], sh * 0.075, z + 0.0592), { bake: false });
  const rod = h - 0.09, out = z + 0.13;
  b.cylinder(brass, [-w / 2 + 0.03, rod, out], [w / 2 - 0.03, rod, out], 0.017, { segments: 10 }); for (const s of [-1, 1]) { b.ellipsoid(brass, [s * (w / 2 - 0.02), rod, out], [0.034, 0.034, 0.034], { segments: 12 }); b.tube(brass, [[s * (w / 2 - 0.12), rod, z], [s * (w / 2 - 0.12), rod, out]], 0.011, { segments: 6 }); }
  for (const s of [-1, 1]) {
    // Deep folds, drawn in to a tie at waist height; both edges turn back to the wall.
    const x0 = s * (w / 2 - 0.06), folds = 7, rows = b.segments(14, 10) / b.quality, fold = (t: number, v: number): Vec3 => { const y = 0.02 + v * (rod - 0.05), waist = Math.exp(-(Math.pow((y - 0.95) / 0.34, 2))); return [x0 - s * side * (1 - 0.5 * waist) * (1 - t), y, out - 0.012 + 0.05 * (1 - 0.35 * waist) * Math.sin(t * folds * TAU) * (0.55 + 0.45 * Math.sin(y * 1.3 + t * 9))]; };
    b.grid(cloth, b.segments(folds * 6, folds * 4) / b.quality, rows, (u, v) => fold(s > 0 ? u : 1 - u, v));
    for (const e of [0, 1]) b.grid(cloth, 1 / b.quality, rows, (u, v) => { const [x, y, front] = fold(s > 0 ? e : 1 - e, v), k = e ? 1 - u : u; return [x, y, z + 0.056 + (front - z - 0.056) * k]; });
    b.tube(brass, Array.from({ length: 12 }, (_, i): Vec3 => { const a = TAU * i / 12; return [x0 - s * side * 0.25 + Math.cos(a) * side * 0.29, 0.95 + 0.02 * Math.cos(a) * s, out - 0.012 + Math.sin(a) * 0.06]; }), 0.009, { segments: 6, closed: true, smooth: 2 });
    for (let i = 0; i < 6; i++) b.tube(brass, Array.from({ length: 8 }, (_, k): Vec3 => [x0 - s * side * (0.06 + i * 0.17), rod + Math.sin(TAU * k / 8) * 0.026 - 0.006, out + Math.cos(TAU * k / 8) * 0.026]), 0.003, { segments: 5, closed: true });
  }
  b.occluder([-sw / 2, y0, z], [sw / 2, y0 + sh, z + 0.055]);
}

/** Tools on a slotted steel panel: spanners in order of size, screwdrivers, hammers, saws and pliers, each on its own hook. */
function toolWall(p: Piece): void {
  const { b, w, h, d, item, random, palette } = p, z = -d / 2, panel = p.paint(item.color ? painted(item.color) : painted('#d3d0c6')), face = z + 0.02, steel = p.paint(STEEL), dark = p.paint(BLACK), wood = p.paint({ finish: 'oak', color: '#b78b57' }), grips = [palette.accent, '#c8452f', '#27507a', '#e0a92f'];
  const boards = Math.max(1, Math.round(w / 1.2)), bw = w / boards;
  for (let i = 0; i < boards; i++) {
    const x = -w / 2 + i * bw; b.box(panel, [x + 0.004, 0, z + 0.006], [x + bw - 0.004, h, face], { bevel: 0.004, skip: ['N'], occlude: false });
    if (b.quality > 0.7) for (let r = 1; r * 0.09 < h; r++) for (let c = 1; c * 0.09 < bw - 0.03; c++) b.quad(dark, [x + c * 0.09 - 0.0045, r * 0.09 - 0.0045, face + 0.0006], [0.009, 0, 0], [0, 0.009, 0], { bake: false });
  }
  const hook = (x: number, y: number): void => b.tube(steel, [[x, y, face], [x, y, face + 0.034], [x, y + 0.012, face + 0.038]], 0.0028, { segments: 4, caps: false });
  const spanner = (x: number, y: number, l: number): void => { hook(x, y); b.place([x, y - l / 2 + 0.01, face + 0.022], 0, () => { const k = l * 0.115; b.box(steel, [-k * 0.42, -l / 2 + k, -0.003], [k * 0.42, l / 2 - k, 0.003], LOOSE); for (const s of [-1, 1]) b.place([0, s * (l / 2 - k * 0.8), -0.004], 0, () => b.lathe(steel, [0, 0, 0], [[k * 0.55, 0], [k, 0], [k, 0.008], [k * 0.55, 0.008], [k * 0.55, 0]], 9, 30), { pitch: 90 }); }, { roll: vary(random, 0, 2) }); };
  const driver = (x: number, y: number, l: number, color: string): void => { b.cylinder(p.paint({ finish: 'plastic', color }), [x, y, face + 0.024], [x, y + 0.1, face + 0.024], 0.0125, { top: 0.0145, segments: 8, bevel: 0 }); b.cylinder(steel, [x, y - l, face + 0.024], [x, y, face + 0.024], 0.0032, { segments: 6, bevel: 0 }); b.box(steel, [x - 0.02, y - 0.004, face], [x + 0.02, y - 0.001, face + 0.04], LOOSE); };
  const hammer = (x: number, y: number): void => { for (const s of [-1, 1]) hook(x + s * 0.022, y - 0.02); b.tube(wood, [[x, y - 0.3, face + 0.024], [x, y - 0.12, face + 0.024], [x, y + 0.015, face + 0.024]], 0.0125, { segments: 8, taper: (t) => 1.05 - 0.3 * Math.sin(Math.PI * t) }); b.cylinder(steel, [x - 0.052, y, face + 0.024], [x + 0.03, y, face + 0.024], 0.0135, { segments: 8, bevel: 0 }); b.box(steel, [x + 0.028, y - 0.011, face + 0.013], [x + 0.068, y + 0.011, face + 0.035], { ...LOOSE, bevel: 0.006 }); };
  const saw = (x: number, y: number): void => { hook(x + 0.03, y + 0.02); b.polygon(steel, [[x + 0.04, y - 0.05, face + 0.014], [x + 0.46, y - 0.03, face + 0.014], [x + 0.46, y + 0.012, face + 0.014], [x + 0.04, y + 0.058, face + 0.014]], { bake: false }); pad(b, wood, [x, y + 0.004, face + 0.016], [0.11, 0.13, 0.024], { corner: 3, columns: 10, rows: 5 }); pad(b, dark, [x + 0.004, y + 0.004, face + 0.024], [0.034, 0.068, 0.012], { corner: 2.6, columns: 8, rows: 4 }); };
  const pliers = (x: number, y: number, color: string): void => { hook(x, y - 0.01); for (const s of [-1, 1]) { b.tube(p.paint({ finish: 'rubber', color }), [[x + s * 0.004, y - 0.02, face + 0.02], [x + s * 0.024, y - 0.07, face + 0.02], [x + s * 0.015, y - 0.14, face + 0.02]], 0.0065, { segments: 6, smooth: 2 }); b.tube(steel, [[x - s * 0.004, y - 0.015, face + 0.02], [x + s * 0.006, y + 0.045, face + 0.02]], 0.0065, { segments: 6, taper: (t) => 1 - 0.6 * t }); } };
  const top = h - 0.13;
  let x = -w / 2 + 0.1;
  for (let i = 0; x < -w / 2 + w * 0.36; i++) { spanner(x, top, 0.3 - i * 0.018); x += 0.062; if (i > 9) break; }
  for (let i = 0; x + 0.06 < -w / 2 + w * 0.62; i++) { driver(x + 0.05, top - 0.1, 0.11 + (i % 3) * 0.03, grips[i % grips.length]!); x += 0.06; if (i > 9) break; }
  for (; x + 0.16 < w / 2 - 0.06; x += 0.16) hammer(x + 0.12, top);
  const low = h * 0.42; x = -w / 2 + 0.14;
  for (let i = 0; i < 2 && x + 0.56 < w / 2; i++) { saw(x, low + 0.02 - i * 0.02); x += 0.62; }
  for (let i = 0; x < w / 2 - 0.55 && i < 5; i++) { pliers(x, low + 0.08, grips[(i + 1) % grips.length]!); x += 0.1; }
  // Clamps hang on a bar at the end.
  if (x < w / 2 - 0.2) { bar(b, steel, [x, low + 0.13, face + 0.04], [w / 2 - 0.08, low + 0.13, face + 0.04], 0.012); for (const q of [x + 0.02, w / 2 - 0.1]) hook(q, low + 0.122); for (let c = x + 0.05; c < w / 2 - 0.1; c += 0.1) { b.box(steel, [c - 0.004, low - 0.26, face + 0.028], [c + 0.004, low + 0.13, face + 0.052], LOOSE); for (const y of [low + 0.1, low - 0.12]) b.box(p.paint(painted('#c8452f')), [c - 0.011, y - 0.012, face + 0.03], [c + 0.011, y + 0.012, face + 0.13], { ...LOOSE, bevel: 0.004 }); b.cylinder(wood, [c, low - 0.13, face + 0.11], [c, low - 0.25, face + 0.11], 0.012, { segments: 7, bevel: 0 }); } }
  if (h > 1.05) for (let i = 0, bx = -w / 2 + 0.12; bx < w / 2 - 0.1; bx += 0.125, i++) binAt(p, [bx, 0.06, face], pick(random, ['#c8452f', '#27507a', '#e0a92f', '#4d5154']));
}
/** An open-fronted parts bin hooked onto a panel. */
function binAt(p: Piece, [x, y, z]: Vec3, color: string): void {
  const { b } = p, skin = p.paint({ finish: 'plastic', color }), w = 0.052, d = 0.12, h = 0.07;
  b.place([x, y, z], 0, () => { for (const s of [-1, 1]) b.polygon(skin, (s > 0 ? [[w, 0, 0], [w, 0, d], [w, h * 0.45, d], [w, h, d * 0.4], [w, h, 0]].reverse() : [[-w, 0, 0], [-w, 0, d], [-w, h * 0.45, d], [-w, h, d * 0.4], [-w, h, 0]]) as unknown as Vec3[], { bake: false }); for (const s of [-1, 1]) b.polygon(skin, (s < 0 ? [[w - 0.003, 0, 0], [w - 0.003, 0, d], [w - 0.003, h * 0.45, d], [w - 0.003, h, d * 0.4], [w - 0.003, h, 0]] : [[-w + 0.003, 0, 0], [-w + 0.003, 0, d], [-w + 0.003, h * 0.45, d], [-w + 0.003, h, d * 0.4], [-w + 0.003, h, 0]].reverse()) as unknown as Vec3[], { bake: false }); b.box(skin, [-w, 0, 0], [w, 0.003, d], LOOSE); b.box(skin, [-w, 0, d - 0.003], [w, h * 0.45, d], LOOSE); b.box(p.paint({ finish: 'gravel', color: pick(p.random, ['#8b8e90', '#a58b52', '#3f4346']) }), [-w + 0.004, 0.003, 0.002], [w - 0.004, h * 0.36, d - 0.004], { ...LOOSE, skip: ['B', 'N', 'S', 'E', 'W'] }); });
}

/** Lifts what is drawn around its middle onto its lower edge, `below` of which hangs under it. */
const raised = (build: (p: Piece) => void, below = 0) => (p: Piece): void => p.b.place([0, (p.h + below) / 2, 0], 0, () => build(p));

export const boards: PieceSet = {
  'pin-board': { size: [0.9, 0.6, 0.04], mount: 'wall', mountY: 1.22, build: raised(cork) },
  whiteboard: { size: [1.2, 0.92, 0.07], mount: 'wall', mountY: 1.06, build: raised(writingBoard, TRAY) },
  'pinup-wall': { size: [4.2, 1.7, 0.05], mount: 'wall', mountY: 0.85, build: pinupWall },
  'framed-poster': { size: [0.62, 0.87, 0.04], mount: 'wall', mountY: 1.12, build: raised(framedPoster) },
  'projection-screen': { size: [4.3, 2.9, 0.4], mount: 'wall', mountY: 0.02, build: projectionScreen },
  'tool-wall': { size: [2.4, 1.2, 0.2], mount: 'wall', mountY: 1.05, build: toolWall },
};


