import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, TAU, about, between, blend, times } from '../c/common';
import { pencil } from './common';
import { OAK, PALE, WALNUT, arc, blocks, cut, hues, isFine, round, strip, type Make } from './models2';

const ASH: Surface = { finish: 'whiteOak', color: '#d8c19c' }, BIRCH: Surface = { finish: 'whiteOak', color: '#dfc79d' }, KRAFT: Surface = { finish: 'paper', color: '#a67c52' }, SIDES = ['N', 'S', 'E', 'W', 'T', 'B'] as const;
/** The same wood where it was cut across. */
const ends = ({ finish, color }: Surface): Surface => ({ finish, color: blend(color!, '#3b2412', 0.34) });

/** A sharp-edged board with its grain along x, y or z (0, 1, 2) and end grain where that stops. It has no underside. */
function plank(p: Piece, wood: Surface, min: Vec3, max: Vec3, along: 0 | 1 | 2): void {
  const { b } = p, face = (surface: Surface, faces: string, upright: boolean): void => { b.box(p.paint(surface), min, max, { ...LOOSE, upright, skip: SIDES.filter((f) => !faces.includes(f)) }); };
  if (along === 0) { face(wood, 'NST', false); face(ends(wood), 'EW', true); } else if (along === 1) { face(wood, 'NSEW', true); face(ends(wood), 'T', false); } else { face(wood, 'EW', false); face(wood, 'T', true); face(ends(wood), 'NS', true); }
}
/** What the saw left around [x, z]: flakes, most of them close together in two places. */
function sawdust(p: Piece, x: number, z: number, wide: number, deep: number, n = 34): void {
  const { b, random } = p, hue = hues(p), fine = isFine(b), tones = ['#e6d2ab', '#d3b685'].map((color) => hue('whiteOak', color)), spot = (k: number): Vec2 => { const a = random() * TAU, q = random() * k; return [Math.cos(a) * q, Math.sin(a) * q]; }, heaps = [spot(0.8), spot(0.8)];
  for (let i = 0; i < (fine ? n : n / 3); i++) { const [hx, hz] = heaps[i % 2]!, [u, v] = spot(i % 4 ? 0.02 : 0.05), s = between(p, 0.0012, 0.0021), t = random() * TAU; b.polygon(tones[i % 3 ? 0 : 1]!, times(3, (k): Vec3 => [x + hx * wide + u + Math.cos(t + k * 2.1) * s, 0.0004 + (k + i % 3) * 0.0004, z + hz * deep + v * 0.6 - Math.sin(t + k * 2.1) * s * 1.4]), { bake: false }); }
}
/** A curl of veneer or of a plane's shaving, standing on its edge or lying. */
function curl(p: Piece, wood: Surface, wide: number, r: number, turns: number): void {
  p.b.grid(p.paint(wood, 'thin'), 7 * turns, 1, (u, v) => { const a = u * turns * TAU, q = r * (1 - u * 0.45); return [Math.sin(a) * q, r - Math.cos(a) * q, (v - 0.5) * wide]; });
}

/** 1: corners to choose a frame by. */
const corners: Make = (p) => {
  const { b } = p, hue = hues(p), long = 0.04, w = 0.012, raw = hue('pine', '#c9a068');
  const looks: readonly Surface[] = [OAK, WALNUT, { finish: 'paintedWood', color: '#2c2b2a' }, { finish: 'paintedWood', color: '#e4e0d5' }, { finish: 'aluminium', color: '#b9bbbb' }, { finish: 'brass', color: '#c39a4a' }];
  const shapes: readonly (readonly Vec2[])[] = [
    [[-w, 0.005], [-w, 0.009], [-0.004, 0.011], [0.002, 0.018], [w - 0.002, 0.018], [w, 0.016], [w, 0], [-0.006, 0], [-0.006, 0.005]],
    [[-w, 0.005], [-w, 0.013], [-w + 0.002, 0.015], [w - 0.002, 0.015], [w, 0.013], [w, 0], [-0.006, 0], [-0.006, 0.005]],
    [[-w, 0.005], [-w, 0.018], [-0.008, 0.019], [0.002, 0.011], [w - 0.004, 0.009], [w, 0.011], [w, 0], [-0.006, 0], [-0.006, 0.005]],
  ];
  looks.forEach((look, i) => { b.place([(i % 3 - 1) * 0.124 + about(p, 0.004), 0, i < 3 ? 0.004 : 0.096], about(p, 6), () => {
    const shape = shapes[i % 3]!, path: Vec3[] = [[long, 0, -long], [-long, 0, -long], [-long, 0, long]];
    b.sweep(p.paint(look), shape, path, { caps: false });
    b.polygon(raw, shape.map(([x, y]): Vec3 => [long, y, -long - x]).reverse(), { bake: false }); b.polygon(raw, shape.map(([x, y]): Vec3 => [-long - x, y, long]), { bake: false });
  }); });
  b.place([0, 0.0014, -0.098], 0, () => {
    const W = 0.125, H = 0.078, s = 0.0125; b.sweep(p.paint(PALE), [[-s, -0.004], [-s, 0.005], [-0.008, 0.009], [s - 0.0015, 0.009], [s, 0.0075], [s, -0.009], [-0.004, -0.009], [-0.004, -0.004]], [[-W, s, 0], [W, s, 0], [W, s + 2 * H - 0.01, 0], [-W, s + 2 * H - 0.01, 0]], { closed: true, up: [0, 0, 1] });
  }, { pitch: -9 });
  for (const s of [-1, 1]) b.place([s * 0.1262, 0, -0.106], 90, () => { cut(b, p.paint(PALE), [[0, 0], [0.028, 0], [0, 0.07]], -0.004, 0.004); }); sawdust(p, 0.03, 0.055, 0.07, 0.04);
};

/** 2: boards sorted and strapped. */
const strapped: Make = (p) => {
  const { b } = p, hue = hues(p), lift = 0.0016, cotton = hue('canvas', '#cfc4ab'), glue = hue('whiteOak', '#8c6a43');
  const rows = [[0.376, 0.018, 0.2, true], [0.36, 0.022, 0.162, false], [0.366, 0.015, 0.128, true], [0.34, 0.024, 0.092, false]] as const; let y = lift;
  rows.forEach(([w, h, d, ply], i) => { b.place([about(p, 0.004), y, 0], about(p, 0.7), () => {
    if (!ply) { plank(p, { ...ASH, color: i === 1 ? '#d2b98f' : '#dcc8a6' }, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], 0); return; }
    b.box(p.paint(BIRCH), [-w / 2, 0, -d / 2], [w / 2, h, d / 2], { ...LOOSE, skip: ['B'] });
    for (let k = 1; k < 6; k += 2) { const v = h * k / 6 - 0.0007; for (const s of [-1, 1]) { b.quad(glue, [-s * w / 2, v, s * (d / 2 + 0.0003)], [s * w, 0, 0], [0, h / 6, 0], LOOSE); b.quad(glue, [s * (w / 2 + 0.0003), v, s * d / 2], [0, 0, -s * d], [0, h / 6, 0], LOOSE); } }
  }); y += h; });
  const front = 0.1008, t = y, hull: Vec3[] = [[0, lift, front], [0, lift, -front], [0, lift + 0.018, -front], [0, t, -0.0468], [0, t, 0.0468], [0, lift + 0.018, front]];
  for (const x of [-0.105, 0.108]) b.place([x, 0, 0], about(p, 1.5), () => { b.sweep(cotton, [[0, -0.011], [0, 0.011], [lift, 0.011], [lift, -0.011]], hull, { closed: true, up: [1, 0, 0] }); b.place([0, t + lift, 0.018], 0, () => { blocks(b, hue('brushedSteel', '#a3a5a4'), [[0, 0, -0.006, 0.03, 0.004, 0.016]], { bevel: 0.001 }); blocks(b, cotton, [[0, 0, 0.018, 0.021, 0.0014, 0.034]]); }); });
  const string = hue('cotton', '#b99f74'); b.tube(string, [[0.1, t + 0.002, -0.01], [0.075, t + 0.005, 0.002], [0.05, t + 0.002, 0.012], [0.034, t + 0.0025, 0.012]], 0.0012, { segments: 5, smooth: 2, caps: false });
  b.place([0, t + 0.0008, 0.012], -9, () => { b.prism(hue('paper', '#ede7d8'), [[-0.05, -0.022], [0.028, -0.022], [0.04, -0.011], [0.04, 0.011], [0.028, 0.022], [-0.05, 0.022]], 0, 0.0012, { bake: false }); b.polygon(hue('paper', '#a5784a'), round(0.032, 0, 0.0042, 8).map(([x, z]): Vec3 => [x, 0.0016, -z]), { bake: false }); });
  sawdust(p, 0.02, 0.116, 0.13, 0.01);
};

/** 3: dovetails, tails of oak between pins of walnut. */
const dovetails: Make = (p) => {
  const { b } = p, gold: Surface = { finish: 'oak', color: '#c2904f' }, dark: Surface = { finish: 'walnut', color: '#5f412b' }, L = 0.2, H = 0.168, t = 0.02, s = 0.0055, tails: readonly Vec2[] = [[0.012, 0.052], [0.064, 0.104], [0.116, 0.156]];
  b.place([0, 0, 0.09], -42, () => {
    const oak = p.paint(gold), nut = p.paint(dark), oakEnd = p.paint(ends(gold)), nutEnd = p.paint(ends(dark)), A = (points: readonly Vec2[], brush: Brush): void => { b.polygon(brush, points.map(([x, y]): Vec3 => [x, y, 0]), { bake: false }); };
    A([[-L, 0], [-t, 0], ...tails.flatMap(([a, c]): Vec2[] => [[-t, a + s], [0, a], [0, c], [-t, c - s]]), [-t, H], [-L, H]], oak);
    const gaps = times(4, (i): readonly [number, number] => [i ? tails[i - 1]![1] : 0, i < 3 ? tails[i]![0] : H]);
    gaps.forEach(([a, c], i) => { const lo = i ? a - s : a, hi = i < 3 ? c + s : c; A([[-t, lo], [0, a], [0, c], [-t, hi]], nutEnd); b.quad(nut, [0, a, 0], [0, 0, -t], [0, c - a, 0], LOOSE); });
    for (const [a, c] of tails) b.quad(oakEnd, [0, a, 0], [0, 0, -t], [0, c - a, 0], { ...LOOSE, upright: true });
    b.quad(nut, [0, 0, -t], [0, 0, t - L], [0, H, 0], LOOSE);
    b.quad(oak, [-t, 0, -t], [t - L, 0, 0], [0, H, 0], LOOSE); b.quad(nut, [-t, 0, -L], [0, 0, L - t], [0, H, 0], LOOSE);
    b.quad(oak, [-L, H, 0], [L - t, 0, 0], [0, 0, -t], LOOSE); b.quad(nut, [-t, H, 0], [t, 0, 0], [0, 0, -L], { ...LOOSE, upright: true });
    b.quad(oakEnd, [-L, 0, -t], [0, 0, t], [0, H, 0], { ...LOOSE, upright: true }); b.quad(nutEnd, [0, 0, -L], [-t, 0, 0], [0, H, 0], { ...LOOSE, upright: true });
  });
  pencil(p, [-0.085, 0.1], 14, '#3f6f86', { length: 0.15 }); sawdust(p, 0.02, 0.105, 0.11, 0.01); b.place([0.12, 0, 0.09], 30, () => { curl(p, ASH, 0.012, 0.011, 1.6); });
};

/** 4: a leaf let into maple. */
const inlay: Make = (p) => {
  const { b } = p, hue = hues(p), maple: Surface = { finish: 'whiteOak', color: '#dfc9a6' }, half = 0.122, h = 0.018, walnut = [p.paint(WALNUT), p.paint({ ...WALNUT, color: '#5a3d29' })], rest = 0.03, lean = Math.asin(rest / (2 * half));
  plank(p, OAK, [-0.1, 0, -0.122], [0.1, rest, -0.1], 0);
  b.place([-0.05, 0.0005, 0.122], 0, () => {
    b.place([0, 0, -half], 0, () => { b.box(p.paint(maple), [-half, 0, -half], [half, h, half], { ...LOOSE, bevel: 0.001 }); });
    const y = h + 0.0004, spine = (t: number): Vec2 => { const k = t * 0.215 - 0.107; return [k * 0.72 + 0.016 * Math.sin(t * 3), -half - k * 0.72 + 0.01 * Math.sin(t * 3)]; }, wide = (t: number): number => (t <= 0 || t >= 1 ? 0 : 0.058 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.8));
    const edge = (t: number, s: number): Vec3 => { const [x, z] = spine(Math.min(1, t)), k = wide(Math.min(1, t)) * s * 0.7071; return [x + k, y, z + k]; }, mid = (t: number, s: number): Vec3 => { const [x, z] = spine(Math.min(1, t)); return [x + s * 0.0008, y, z + s * 0.0008]; };
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i / 6 + 0.007, c = (i + 1) / 6 - 0.007, ahead = (t: number): Vec3 => edge(t + 0.2 * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (1 - t * 0.4), s), points = i < 5 ? [mid(a, s), ...(i ? [ahead(a)] : []), ahead((a + c) / 2), ahead(c), mid(c, s)] : [mid(a, s), ahead(a), ahead(a + 0.04), edge(1, s)]; b.polygon(walnut[(i + (s > 0 ? 1 : 0)) % 2]!, s > 0 ? points : points.reverse(), { bake: false, upright: s > 0 }); }
    const [x0, z0] = spine(0); strip(b, walnut[1]!, [[x0, z0], [x0 - 0.012, z0 + 0.008], [x0 - 0.02, z0 + 0.02]], 0.003, y, 2);
    b.place([half - 0.022, h, -2 * half + 0.026], 40, () => { curl(p, WALNUT, 0.034, 0.0165, 1.6); });
  }, { pitch: lean / TAU * 360 });
  b.place([0.128, 0, 0.03], 78, () => {
    b.place([0, 0.0095, 0], 0, () => { b.along([-0.06, 0, 0], [0.03, 0, 0], () => { b.lathe(hue('cherry', '#8f5232'), [0, 0, 0], [[0, 0], [0.007, 0.002], [0.0092, 0.02], [0.0085, 0.05], [0.0062, 0.078], [0.0062, 0.08]], 10, 60); b.lathe(hue('brass'), [0, 0.08, 0], [[0.0068, 0], [0.0068, 0.014], [0.004, 0.0145]], 10, 40); }); });
    b.prism(hue('brushedSteel'), [[0.034, -0.004], [0.066, -0.004], [0.075, 0.0055], [0.034, 0.0055]], 0.0085, 0.0102, { bake: false, bottom: true });
  });
  sawdust(p, 0.145, 0.095, 0.02, 0.01);
};

/** 5: stool tops in a rack, like plates. */
const stoolTops: Make = (p) => {
  const { b } = p, hue = hues(p), r = 0.0745, t = 0.015, gap = 0.043, y = 0.016 + r, blue = hue('paper', '#4a78a8');
  b.place([0, 0, 0], 48, () => {
    // The tops face +z here, the first of them in front.
    for (let i = 0; i < 6; i++) {
      const z = (2.5 - i) * gap, n = isFine(b) ? i ? 18 : 22 : i ? 10 : 14, lip = i ? 0.001 : 0.002, wood = { ...OAK, color: blend('#c49a62', i % 2 ? '#8f6234' : '#e0c090', 0.12 + 0.1 * (i % 3)) }, ring = (q: number, at: number): Vec3[] => round(0, y, q, n).map(([u, v]): Vec3 => [u, v, at]);
      b.polygon(p.paint(wood), ring(r - lip, z + t / 2), { bake: false }); b.polygon(p.paint(wood), ring(r, z - t / 2).reverse(), { bake: false });
      b.place([0, y, z - t / 2], 0, () => { b.lathe(p.paint(ends(wood)), [0, 0, 0], i ? [[r, 0], [r - lip, t]] : [[r, 0], [r, t - lip], [r - lip, t]], n / b.quality, 30); }, { pitch: 90 });
      if (i < 4) { const w = 0.013, q = r + 0.0008; for (const turn of [0, 180]) b.place([0, 0, z], turn, () => { b.quad(blue, [-w, y - r * 0.55, t / 2 + 0.0006], [2 * w, 0, 0], [0, r * 1.55 - 0.001, 0], LOOSE); }); b.quad(blue, [-w, y + q - 0.0008, z + t / 2 + 0.0006], [2 * w, 0, 0], [0, 0, -t - 0.0012], LOOSE); }
    }
    const pine: Surface = { ...PALE, color: '#cfae80' }, long = 6 * gap + 0.004;
    for (const s of [-1, 1]) { plank(p, pine, [s * 0.046 - 0.007, 0.006, -long / 2], [s * 0.046 + 0.007, 0.022, long / 2], 2); for (let i = 0; i < 7; i += isFine(b) ? 1 : 2) { const z = (3 - i) * gap; if (Math.abs(z) < long / 2) plank(p, pine, [s * 0.046 - 0.004, 0.022, z - 0.004], [s * 0.046 + 0.004, 0.064, z + 0.004], 1); } plank(p, pine, [-0.062, 0, s * (long / 2 - 0.024) - 0.008], [0.062, 0.006, s * (long / 2 - 0.024) + 0.008], 0); }
  });
  sawdust(p, -0.06, 0.1, 0.05, 0.015, 21);
};

/** 6: one line of grain across three drawer fronts. */
const fronts: Make = (p) => {
  const { b } = p, hue = hues(p), w = 0.118, d = 0.156, h = 0.018, step = 0.131, rest = 0.052, lean = Math.asin(rest / d), wood = (i: number): Surface => ({ ...OAK, color: ['#c79a60', '#c4965b', '#ca9e65'][i]! });
  plank(p, WALNUT, [-0.185, 0, -0.082], [0.185, rest - 0.002, -0.066], 0);
  b.place([0, 0.0002, 0.074], 0, () => {
    const line = (x: number, k: number): number => -d * 0.47 + k + (0.021 - Math.abs(k) * 0.12) * Math.sin(x * 19 + 0.6) + 0.007 * Math.sin(x * 43 + 1);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * step; plank(p, wood(i), [x - w / 2, 0, -d], [x + w / 2, h, 0], 0);
      for (const [k, wide, color] of [[0, 0.0055, '#5b3a1e'], [0.0085, 0.0018, '#8d6235'], [-0.0085, 0.002, '#875c31'], [0.02, 0.0014, '#a0733f'], [-0.021, 0.0015, '#9c6f3c'], [-0.036, 0.0012, '#a67a45']] as const) if (isFine(b) || Math.abs(k) < 0.01) strip(b, hue('oak', color), times(k ? 5 : 9, (_, t): Vec2 => { const u = x + (t - 0.5) * w; return [u, line(u, k)]; }), (t) => wide * (0.75 + 0.45 * Math.sin((x + t * w) * 31 + k * 300)), h + 0.0004, 1);
      b.lathe(p.paint(WALNUT), [x, h, -d * 0.78], [[0.0055, 0], [0.005, 0.007], [0.0095, 0.013], [0.008, 0.018], [0, 0.019]], 10, 50);
    }
  }, { pitch: lean / TAU * 360 });
  sawdust(p, 0, 0.105, 0.13, 0.01);
};

/** 7: bent shelves with card between them. */
const shelves: Make = (p) => {
  const { b } = p, R = 0.34, wide = 0.05, h = 0.021, gap = 0.0062, reach = 31, kraft = p.paint(KRAFT), path = arc(0, 0, R, 90 + reach, 90 - reach, b.segments(12, 6)).map(([x, y]): Vec3 => [x, 0, R * 0.93 - y]);
  for (let i = 0; i < 4; i++) {
    const y = i * (h + gap), wood: Surface = { ...ASH, color: ['#d6bf99', '#dac5a2', '#d3ba92', '#dbc7a5'][i]! }, first = path[0]!, last = path[path.length - 1]!, side = (q: Vec3, k: number, up: number): Vec3 => { const l = Math.hypot(q[0], q[2] - R * 0.93); return [q[0] + q[0] / l * k, up, q[2] + (q[2] - R * 0.93) / l * k]; };
    b.sweep(p.paint(wood), [[-wide, y], [-wide, y + h], [wide, y + h], [wide, y]], path, { caps: false });
    for (const [q, s] of [[first, 1], [last, -1]] as const) { const points = [side(q, wide, y), side(q, -wide, y), side(q, -wide, y + h), side(q, wide, y + h)]; b.polygon(p.paint(ends(wood)), s > 0 ? points : points.reverse(), { bake: false }); }
    if (i < 3) b.place([0.004 * (i - 1), y + h, -0.001], i * 3 - 3, () => { b.sweep(kraft, [[-0.03, 0.0002], [-0.03, 0.0015], [0.034, 0.0024], [0.0365, 0.0031], [0.034, 0.0038], [-0.03, 0.0047], [-0.03, 0.006], [0.036, 0.006], [0.041, 0.0031], [0.036, 0.0002]], [[-0.021, 0, 0], [0.021, 0, 0]]); });
  }
  sawdust(p, 0.02, 0.1, 0.12, 0.02);
};

export const woodSamples: readonly Make[] = [corners, strapped, dovetails, inlay, stoolTops, fronts, shelves];
