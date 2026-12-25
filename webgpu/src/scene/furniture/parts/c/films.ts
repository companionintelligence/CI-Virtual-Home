import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Film } from '../../../house/types';
import { blend } from '../../../prints/color';
import type { Piece } from '../../kit';
import { TAU, about, between, times } from './common';
import { lit, type Glass } from './lit';

type Tint = string | ((at: Vec2) => string);
const tint = (color: Tint, at: Vec2): string => (typeof color === 'string' ? color : color(at)), share = (from: number, to: number, v: number): number => Math.min(1, Math.max(0, (v - from) / (to - from)));

/** What of an outline lies between the sides, the foot and the top of the glass. */
const within = (points: readonly Vec2[], side: number): Vec2[] => ([[0, -side, 1], [0, side, -1], [1, 0, 1], [1, 1, -1]] as const).reduce<readonly Vec2[]>((own, [axis, edge, sign]) => own.flatMap((a, i): Vec2[] => {
  const c = own[(i + 1) % own.length]!, u = (a[axis] - edge) * sign, v = (c[axis] - edge) * sign, t = u / (u - v);
  return [...(u >= 0 ? [a] : []), ...(u >= 0 !== v >= 0 ? [[a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t] as Vec2] : [])];
}), points).filter(([x, y], i, all) => { const [u, v] = all[(i + 1) % all.length]!; return Math.hypot(u - x, v - y) > 5e-4; });
const apart = ([x, y]: Vec2, [ax, ay]: Vec2, [bx, by]: Vec2): number => { const t = share(0, 1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (Math.pow(bx - ax, 2) + Math.pow(by - ay, 2) || 1)); return Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t); };

/** Paints on a lit panel in shares of its height: x to the right from its middle, y up from its foot. */
function painter(p: Piece, glass: Glass) {
  const draw = lit(p, glass), side = glass.w / glass.h / 2;
  const shape = (points: readonly Vec2[], color: Tint, level = 0): void => { const own = within(points, side); if (own.length > 2) draw(own.map(([x, y]) => [(x + side) * glass.h, y * glass.h]), own.map((at) => tint(color, at)), level); };
  /** Between two lines of as many points, each with its own color. */
  const strip = (low: readonly Vec2[], high: readonly Vec2[], foot: Tint, color = foot, level = 0): void => {
    for (let i = 0; i + 1 < low.length; i++) { const [a, c, f, e] = [low[i]!, low[i + 1]!, high[i + 1]!, high[i]!]; shape([a, c, f, e], foot === color ? foot : (at) => { const up = apart(at, a, c), down = apart(at, e, f); return blend(tint(foot, at), tint(color, at), up / (up + down || 1)); }, level); }
  };
  return {
    side, shape, strip,
    /** A field right across, `n` patches wide and `m` high, whose color goes from place to place. */
    field: (y0: number, y1: number, color: Tint, { n = 1, m = 1, level = 0 }: { n?: number; m?: number; level?: number } = {}): void => {
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = (k: number): number => side * (2 * k / n - 1), y = (k: number): number => y0 + (y1 - y0) * k / m; shape([[x(i), y(j)], [x(i + 1), y(j)], [x(i + 1), y(j + 1)], [x(i), y(j + 1)]], color, level); }
    },
    /** A line that may be thicker at its end. */
    line: (path: readonly Vec2[], thick: number, color: Tint, level = 0, end = thick): void => {
      const n = path.length, edge = (sign: number): Vec2[] => path.map(([x, y], i) => { const [a, c] = [path[Math.max(0, i - 1)]!, path[Math.min(n - 1, i + 1)]!], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, r = (thick + (end - thick) * i / (n - 1)) / 2 * sign; return [x - (c[1] - a[1]) / l * r, y + (c[0] - a[0]) / l * r]; });
      strip(edge(-1), edge(1), color, color, level);
    },
    /** Ground up to a crest right across the picture. */
    rise: (y0: number, crest: (x: number) => number, foot: Tint, color: Tint, level = 0, n = 32): void => { const xs = times(n + 1, (_, t) => side * (2 * t - 1)); strip(xs.map((x): Vec2 => [x, y0]), xs.map((x): Vec2 => [x, Math.max(y0 + 1e-3, crest(x))]), foot, color, level); },
    oval: ([x, y]: Vec2, rx: number, ry: number, color: Tint, level = 0, n = 16): void => { shape(times(n, (i): Vec2 => [x + Math.cos(i / n * TAU) * rx, y + Math.sin(i / n * TAU) * ry]), color, level); },
    /** Light around a place that fades into what is behind it. */
    glow: (at: Vec2, rx: number, ry: number, color: string, behind: Tint, level = 0, n = 14): void => { const rim = times(n, (i): Vec2 => [at[0] + Math.cos(i / n * TAU) * rx, at[1] + Math.sin(i / n * TAU) * ry]); rim.forEach((q, i) => { shape([at, q, rim[(i + 1) % n]!], (v) => (v[0] === at[0] && v[1] === at[1] ? color : tint(behind, v)), level); }); },
  };
}
type Painter = ReturnType<typeof painter>;

/** Where a camera at `eye` shows a point in metres: +Z runs away from it, and it looks `down` by so many degrees through a `lens` whose focal length is in heights of the picture. */
function camera(eye: Vec3, down: number, lens: number) {
  const c = Math.cos(down * TAU / 360), s = Math.sin(down * TAU / 360), depth = ([, y, z]: Vec3): number => (z - eye[2]) * c - (y - eye[1]) * s;
  return { at: (q: Vec3): Vec2 => [lens * (q[0] - eye[0]) / depth(q), 0.5 + lens * ((q[2] - eye[2]) * s + (q[1] - eye[1]) * c) / depth(q)], /** How large a metre is there. */ size: (q: Vec3): number => lens / depth(q), horizon: 0.5 + lens * s / c };
}

/** Lumpy like the crowns of trees seen from far away. */
function crowns(p: Piece, base: number, high: number, wide: number): (x: number) => number {
  const o = p.random() * 9;
  return (x) => base + high * (0.5 + 0.22 * Math.abs(Math.sin(x / wide + o)) + 0.2 * Math.abs(Math.sin(x / wide * 2.7 + o * 3)) + 0.12 * Math.abs(Math.sin(x / wide * 6.1 + o)) + 0.2 * Math.sin(x * 1.9 + o));
}
/** A summer cloud: round heads in the sun, and a flat foot that is lost in the haze. */
function cloud(p: Piece, { strip }: Painter, [x, y]: Vec2, wide: number, sky: Tint): void {
  const n = 34, heads = times(7, (_, t) => { const r = wide * (0.075 + 0.085 * Math.pow(Math.sin(Math.PI * t), 0.8) * between(p, 0.75, 1.15)); return [(t - 0.5) * (wide - 2 * r), r * between(p, 0.15, 0.6) * Math.sin(Math.PI * t) + r * 0.1, r] as const; });
  const tall = times(n + 1, (_, t) => { const u = (t - 0.5) * wide; return Math.max(0, ...heads.map(([c, up, r]) => (Math.abs(u - c) < r ? up + Math.sqrt(r * r - Math.pow(u - c, 2)) * 0.9 : 0))); }), row = (k: number): Vec2[] => tall.map((v, i) => [x + (i / n - 0.5) * wide, y + v * k]);
  const pale = (at: Vec2): string => blend(tint(sky, at), '#f1f6fa', 0.8); strip(row(0), row(0.5), sky, pale, 1); strip(row(0.5), row(1), pale, '#ffffff', 1);
}
/** Ripples: strokes a little lighter or darker than the water, larger toward the viewer. `bright` tells how much the sun plays on a place. */
function ripples(p: Piece, { side, shape }: Painter, horizon: number, count: number, water: (at: Vec2) => string, bright: (at: Vec2) => number = () => 0.2): void {
  for (let i = 0; i < count; i++) {
    const y = horizon * (1 - Math.pow((i + p.random()) / count, 1.5) * 0.97) - 0.01, x = about(p, side * 0.97), k = 0.03 + (horizon - y) * 0.9, long = k * between(p, 0.08, 0.26), high = k * between(p, 0.005, 0.012), sun = p.random() < bright([x, y]), color = blend(water([x, y]), sun ? '#ffffff' : i % 2 ? '#d5f3ff' : '#06386f', sun ? 0.85 : i % 2 ? 0.3 : 0.22);
    shape([[x - long, y], [x - long * 0.2, y - high], [x + long, y + high * 0.3], [x + long * 0.1, y + high]], color, 1);
  }
}

/** A white rowboat on bright blue water, its oars laid in. */
function rowboat(p: Piece, glass: Glass): void {
  const paint = painter(p, glass), { shape, strip, line, rise, field } = paint, { at, size, horizon } = camera([0, 1.9, 0], 9.5, 1.62), n = 18;
  const sky = ([, y]: Vec2): string => blend('#d8eefa', '#5aaae8', Math.pow(share(horizon, 1, y), 0.7)), water = ([, y]: Vec2): string => (y > horizon * 0.72 ? blend('#2f9ce6', '#9adbf5', share(horizon * 0.72, horizon, y)) : blend('#0b58ad', '#2f9ce6', share(0, horizon * 0.72, y)));
  field(horizon - 0.02, 1, sky, { m: 4 }); cloud(p, paint, [-0.5, 0.905], 0.42, sky); cloud(p, paint, [0.58, 0.89], 0.3, sky);
  rise(horizon - 0.01, crowns(p, horizon, 0.075, 0.13), '#9cc2ae', '#5b8f66', 2, 60); rise(horizon - 0.016, () => horizon + 0.004, '#efe3bd', '#f7efd2', 3, 1);
  field(0, horizon - 0.012, water, { m: 6 }); ripples(p, paint, horizon, 190, water, ([x, y]) => 0.08 + 0.75 * Math.exp(-(Math.pow((x + 0.45) / 0.16, 2))) * share(0, 0.3, y));
  // The hull by its rail, its waterline and what is inside, from the stern on the left to the bow.
  const q = 0.32, mid: Vec2 = [0.05, 6.1], long = 4.3, wide = (t: number): number => 0.74 * (t > 0.42 ? 1 - Math.pow((t - 0.42) / 0.58, 2.3) : 1 - 0.24 * Math.pow((0.42 - t) / 0.42, 2)), high = (t: number): number => 0.42 + (t > 0.35 ? 0.27 * Math.pow((t - 0.35) / 0.65, 2) : 0.07 * Math.pow((0.35 - t) / 0.35, 2));
  const hull = (t: number, over: number, y: number, along = t): Vec3 => { const s = (along - 0.5) * long, d = wide(t) * over; return [mid[0] + Math.cos(q) * s - Math.sin(q) * d, y, mid[1] + Math.sin(q) * s + Math.cos(q) * d]; };
  const curve = (over: number, y: (t: number) => number, along = (t: number): number => t, from = 0, to = 1): Vec2[] => times(n + 1, (_, k) => { const t = from + (to - from) * k; return at(hull(t, over, y(t), along(t))); }), near = curve(-1, high), far = curve(1, high), foot = curve(-0.66, () => 0, (t) => 0.02 + t * 0.925), k = size(hull(0.5, 0, 0));
  // Its mirror image, broken by the ripples.
  const mirrored = curve(-1, (t) => -high(t) * 0.8), pale = (v: Vec2): string => blend(water(v), '#e4f4fd', 0.62);
  strip(mirrored, foot, water, pale, 2);
  for (let i = 0; i < 22; i++) { const j = i * 7 % (n - 1), [x, y] = mirrored[1 + j]!, r = between(p, 0.03, 0.09), v = y + between(p, 0.01, 0.1); shape([[x - r, v], [x, v - 0.004], [x + r, v + 0.001], [x, v + 0.005]], i % 3 ? water([x, v]) : pale([x, v]), 3); }
  strip(near, far, '#5f3517', '#c98a4b', 4);
  // The transom from within, boards on the floor, frames against the far side, seats.
  shape([at(hull(0, -1, high(0))), at(hull(0, 1, high(0))), at(hull(0.03, 0.7, 0.12)), at(hull(0.03, -0.55, 0.12))], '#b67a40', 5); strip(curve(-0.35, () => 0.12, undefined, 0.06, 0.8), curve(0.5, () => 0.12, undefined, 0.06, 0.8), '#7d4f28', '#96643a', 5);
  for (const t of [0.12, 0.24, 0.36, 0.5, 0.62, 0.74, 0.85]) line([at(hull(t, 0.98, high(t) - 0.02)), at(hull(t, 0.72, 0.2)), at(hull(t, 0.45, 0.13))], k * 0.035, '#8d5626', 6);
  for (const t of [0.1, 0.4, 0.66]) { const y = high(t) - 0.13; shape([at(hull(t, -0.93, y)), at(hull(t, 0.93, y)), at(hull(t + 0.085, 0.93, y)), at(hull(t + 0.085, -0.93, y))], '#e0ab69', 7); line([at(hull(t, -0.93, y - 0.02)), at(hull(t, 0.93, y - 0.02))], k * 0.04, '#9a6330', 7); }
  // The oars lie across the seats, their blades in the bow.
  for (const [o, e] of [[-0.42, 0.3], [0.3, -0.42]] as const) { const a = hull(0.08, o, high(0.1) - 0.03), c = hull(0.78, e * 0.9, high(0.8) + 0.02), tip: Vec3 = [c[0] + (c[0] - a[0]) * 0.17, c[1] + 0.03, c[2] + (c[2] - a[2]) * 0.17]; line([at(a), at(c)], k * 0.042, '#f2d19a', 9); line([at(c), at(tip)], k * 0.05, '#f9e6c1', 9, k * 0.13); }
  strip(foot, near, '#b3cce0', '#ffffff', 10);
  for (const y of [0.36, 0.68]) line(curve(-0.66 - 0.34 * y, (t) => high(t) * y, (t) => t + (0.02 - t * 0.075) * (1 - y)), k * 0.012, '#a9bfd2', 11);
  line(foot, k * 0.05, '#2f6f9f', 11); line(far, k * 0.045, '#a5662f', 8); line(near, k * 0.062, '#9b5c28', 12); line([near[0]!, far[0]!], k * 0.055, '#a5662f', 12); line(near.map(([x, y]): Vec2 => [x, y + k * 0.016]), k * 0.014, '#e2a765', 13);
  for (const s of [-1, 1]) { const [x, y] = at(hull(0.46, s, high(0.46) + 0.05)); line([[x, y - k * 0.05], [x, y + k * 0.05]], k * 0.05, '#4d5a64', 13); }
}

/** A lake between wooded hills on a summer day, seen from the end of a jetty. */
function lake(p: Piece, glass: Glass): void {
  const paint = painter(p, glass), { side, shape, line, rise, field } = paint, { at, size, horizon } = camera([0.7, 2.1, 0], 6, 1.35);
  const sky = ([, y]: Vec2): string => blend('#e2f1f8', '#3f92dc', Math.pow(share(horizon, 1, y), 0.75)), water = ([, y]: Vec2): string => blend('#0f4d7c', y > horizon * 0.6 ? blend('#2c86bd', '#a6d6ea', share(horizon * 0.6, horizon, y)) : '#2c86bd', share(0, horizon * 0.6, y));
  field(horizon - 0.01, 1, sky, { m: 5 }); cloud(p, paint, [0.4, 0.83], 0.56, sky); cloud(p, paint, [-0.42, 0.9], 0.34, sky);
  const far = (x: number): number => horizon + 0.13 + 0.07 * Math.sin(x * 2.1 + 0.6) + 0.03 * Math.sin(x * 5.3), mid = (x: number): number => horizon + 0.045 + 0.1 * Math.pow(share(0.05, 1.05, x), 1.3) + 0.075 * share(-0.15, -1, x) + 0.012 * Math.sin(x * 9);
  rise(horizon - 0.005, far, '#b5cfdc', '#7a9fbd', 2, 30); rise(horizon - 0.005, mid, '#7fae8c', '#4c8259', 3, 40);
  const shore = crowns(p, horizon, 0.045, 0.09); rise(horizon - 0.006, shore, '#29553a', '#3f7a48', 4, 70);
  // The woods in the water, and then the open lake.
  field(0, horizon - 0.004, water, { m: 6 }); rise(horizon - 0.075, () => horizon - 0.004, water, '#3d7a68', 1, 1); ripples(p, paint, horizon, 210, water, ([x, y]) => 0.05 + 0.8 * Math.exp(-(Math.pow((x - 0.34) / 0.13, 2))) * share(0.05, 0.3, y));
  // A small sail far out.
  const boat = at([4.4, 0, 34]), k = size([4.4, 0, 34]); shape([[boat[0], boat[1] + k * 0.5], [boat[0] + k * 1.9, boat[1] + k * 0.7], [boat[0] + k * 0.1, boat[1] + k * 5.4]], '#ffffff', 6); shape([[boat[0] - k * 0.1, boat[1] + k * 0.5], [boat[0] - k * 1.5, boat[1] + k * 0.6], [boat[0], boat[1] + k * 4.6]], '#e4edf3', 6); shape([[boat[0] - k * 1.7, boat[1] + k * 0.45], [boat[0] + k * 2, boat[1] + k * 0.45], [boat[0] + k * 1.5, boat[1] - k * 0.15], [boat[0] - k * 1.2, boat[1] - k * 0.15]], '#c4473a', 7);
  // The jetty: gray boards across, posts beside them, a red towel at its end.
  const x0 = -1.5, x1 = 0.1, y = 0.55, from = 1.5, to = 7.4, count = 26, z = (i: number): number => from + (to - from) * i / count;
  shape([at([x0, y, from]), at([x1, y, from]), at([x1, y, to]), at([x0, y, to])], '#5d4c3d', 8); shape([at([x1, 0, from]), at([x1, 0, to]), at([x1, y, to]), at([x1, y, from])], ([, v]) => blend('#20384a', '#4a3c31', share(0, 0.4, v)), 8);
  for (let i = 0; i < count; i++) { const a = z(i) + 0.012, c = z(i + 1) - 0.012, tone = blend('#b39b7f', p.random() < 0.5 ? '#d9c6a8' : '#94806a', between(p, 0.1, 0.75)); shape([at([x0, y, a]), at([x1, y, a]), at([x1, y, c]), at([x0, y, c])], tone, 9); }
  for (const [u, v] of [[x1, 7.3], [x0, 7.3], [x1, 4.6], [x0, 4.6], [x1, 2.9]] as const) { const r = size([u, y, v]) * 0.17; line([at([u, -0.1, v]), at([u, y + 0.34, v])], r, '#6d5947', 10); const [hx, hy] = at([u, y + 0.34, v]); shape([[hx - r / 2, hy], [hx + r / 2, hy], [hx + r / 2, hy + r * 0.22], [hx - r / 2, hy + r * 0.22]], '#d3c1a6', 11); }
  const towel = (a: number, c: number, color: string, level: number): void => { shape([at([-1.3, y + 0.02, a]), at([-0.55, y + 0.02, a]), at([-0.55, y + 0.02, c]), at([-1.3, y + 0.02, c])], color, level); }; towel(5.1, 6.7, '#d8432f', 10); for (const v of [5.35, 5.85, 6.35]) towel(v, v + 0.16, '#fbf3e4', 11);
  if (side > 0.9) shape([[side, 0.93], [side - 0.05, 0.9], [side - 0.2, 0.955], [side - 0.12, 1], [side, 1]], '#2f6d3a', 5);
}

/** The bare frame of a greenhouse on a lawn, its timber still raw. */
function greenhouse(p: Piece, glass: Glass): void {
  const paint = painter(p, glass), { shape, line, rise, field } = paint, { at, size, horizon } = camera([0, 1.65, 0], 3.5, 1.25);
  const sky = ([, y]: Vec2): string => blend('#eaf4fa', '#74b4e6', share(horizon, 1, y)); field(horizon, 1, sky, { m: 3 }); cloud(p, paint, [0.45, 0.86], 0.5, sky); cloud(p, paint, [-0.6, 0.78], 0.36, sky);
  rise(horizon - 0.02, crowns(p, horizon, 0.17, 0.2), '#4d7a45', '#79a65c', 2, 56); rise(horizon - 0.03, crowns(p, horizon - 0.02, 0.075, 0.11), '#2f5d33', '#4c8443', 3, 70);
  const lawn = ([x, y]: Vec2): string => blend('#3f7f2c', '#8fc45a', share(0, horizon, y) * 0.85 + 0.06 * Math.sin(x * 5)); field(0, horizon - 0.022, lawn, { n: 8, m: 5, level: 4 });
  for (let i = 0; i < 5; i++) { const x = -6.6 + i * 2.9; shape([at([x, 0, 2.2]), at([x + 1.45, 0, 2.2]), at([x + 1.45, 0, 24]), at([x, 0, 24])], (v) => blend(lawn(v), '#c3e07f', 0.2), 5); }
  for (let i = 0; i < 90; i++) { const x = about(p, 4.5), z = between(p, 2.6, 9), [u, v] = at([x, 0, z]), r = size([x, 0, z]) * 0.05; shape([[u - r * 0.35, v], [u + r * 0.35, v], [u + about(p, r), v + r]], blend(lawn([u, v]), i % 2 ? '#d6ec92' : '#2c5f22', 0.4), 6); }
  // 2.4 m wide and 3.6 m long, turned toward the viewer.
  const q = 0.62, mid: Vec2 = [-0.05, 7.3], place = (x: number, y: number, z: number): Vec3 => [mid[0] + Math.cos(q) * x + Math.sin(q) * z, y, mid[1] - Math.sin(q) * x + Math.cos(q) * z], W = 1.25, L = 1.9, eaves = 1.75, ridge = 2.7, base = 0.12;
  const beam = (a: Vec3, c: Vec3, thick: number, color: string, level: number): void => { const [u, v] = [at(a), at(c)], k = size(a) * thick, e = size(c) * thick; line([u, v], k, color, level, e); const steep = Math.abs(v[1] - u[1]) > Math.abs(v[0] - u[0]), by: Vec2 = steep ? [k * 0.33, 0] : [0, -k * 0.33]; line([[u[0] + by[0], u[1] + by[1]], [v[0] + by[0], v[1] + by[1]]], k * 0.34, blend(color, '#7d5a34', 0.55), level, e * 0.34); };
  const pine = ['#efcf96', '#e6c084', '#f4d9a6'], tone = (i: number): string => pine[i % 3]!;
  // Its shadow on the grass, a bed of gravel, then the frame from the back to the front.
  const shade = (x: number, y: number, z: number): Vec2 => { const [a, h, c] = place(x, y, z); return at([a + h * 0.85, 0, c + h * 0.3]); }, dark = (v: Vec2): string => blend(lawn(v), '#1d3f1b', 0.5);
  for (const z of [-L, -L / 3, L / 3, L]) { for (const s of [-1, 1]) line([shade(s * W, 0, z), shade(s * W, eaves, z), shade(0, ridge, z)], size(place(0, 0, z)) * 0.085, dark, 7); }
  for (const s of [-1, 1]) line([shade(s * W, eaves, -L), shade(s * W, eaves, L)], size(place(0, 0, 0)) * 0.085, dark, 7); line([shade(0, ridge, -L), shade(0, ridge, L)], size(place(0, 0, 0)) * 0.085, dark, 7);
  shape([[-W, -L], [W, -L], [W, L], [-W, L]].map(([x, z]) => at(place(x!, 0, z!))), '#b9ab93', 8);
  const posts = times(5, (_, t) => L - 2 * L * t); let level = 9;
  beam(place(-W, base, L), place(W, base, L), 0.12, tone(0), level); beam(place(-W, base, -L), place(-W, base, L), 0.12, tone(1), level);
  for (const [i, z] of posts.entries()) {
    const last = i === posts.length - 1; beam(place(-W, 0, z), place(-W, eaves, z), 0.09, tone(i), ++level); beam(place(W, 0, z), place(W, eaves, z), 0.09, tone(i + 1), level);
    if (last) { beam(place(-W, eaves, -L), place(-W, eaves, L), 0.1, tone(0), ++level); beam(place(0, ridge, -L), place(0, ridge, L), 0.11, tone(2), ++level); beam(place(W, base, -L), place(W, base, L), 0.12, tone(1), ++level); beam(place(W, eaves, -L), place(W, eaves, L), 0.1, tone(0), ++level); beam(place(W, eaves * 0.53, -L), place(W, eaves * 0.53, L), 0.07, tone(1), level); }
    for (const s of [-1, 1]) beam(place(s * W, eaves, z), place(0, ridge, z), 0.085, tone(i + (s > 0 ? 2 : 0)), ++level);
    if (i === 0 || last) { beam(place(-W, eaves, z), place(W, eaves, z), 0.085, tone(1), ++level); for (const x of [-0.42, 0.42]) beam(place(x, 0, z), place(x, last ? 1.95 : eaves, z), 0.08, tone(2), ++level); if (last) { beam(place(-0.42, 1.95, z), place(0.42, 1.95, z), 0.08, tone(0), ++level); beam(place(-W, base, z), place(-0.42, base, z), 0.12, tone(2), level); beam(place(0.42, base, z), place(W, base, z), 0.12, tone(2), level); } }
  }
  // Boards that wait beside it, on two blocks.
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = -3.55 + j * 0.2 + i * 0.03, y = 0.1 + i * 0.06, z0 = 4.9 + j * 0.07; shape([at([x, y, z0]), at([x + 0.18, y, z0]), at([x + 0.18, y + 0.05, z0]), at([x, y + 0.05, z0])], '#c79a5e', level + 1 + i); shape([at([x, y + 0.05, z0]), at([x + 0.18, y + 0.05, z0]), at([x + 0.18, y + 0.05, z0 + 2.4]), at([x, y + 0.05, z0 + 2.4])], tone(i + j), level + 1 + i); }
}

/** A fox beside two planters at night, in the gray of a camera that sees by its own infrared light. */
function fox(p: Piece, glass: Glass): void {
  const { shape, line, field, strip, glow } = painter(p, glass), { at, size } = camera([0, 2.3, 0], 25, 2.08);
  /** Its light falls off toward the edges. */
  const night = (gray: number) => ([x, y]: Vec2): string => { const v = Math.round(255 * Math.min(0.99, gray * (0.5 + 0.62 * Math.exp(-(Math.pow(x / 0.9, 2)) - (Math.pow((y - 0.42) / 0.6, 2)))))).toString(16).padStart(2, '0'); return `#${v}${v}${v}`; };
  field(0, 1, night(0.44), { n: 14, m: 8 });
  // Boards of a fence, and the joints of the paving.
  const back = 6.2, foot = at([0, 0, back])[1]; field(foot, 1, night(0.36), { n: 14, m: 4, level: 1 });
  for (let i = -9; i <= 9; i++) { const [x] = at([i * 0.42, 0, back]), [u] = at([i * 0.42, 2.4, back]); line(times(4, (_, t): Vec2 => [x + (u - x) * t, foot + (1 - foot) * t]), 0.008, night(0.13), 2); line(times(4, (_, t): Vec2 => [x + 0.008 + (u - x) * t, foot + (1 - foot) * t]), 0.005, night(0.42), 2); }
  for (const y of [0.45, 1.65]) line(times(9, (_, t) => at([-4 + 8 * t, y, back])), 0.024, night(0.34), 3); line(times(9, (_, t) => at([-4 + 8 * t, 0, back])), 0.02, night(0.12), 3);
  for (let i = -6; i <= 6; i++) line([2.2, 3.2, 4.2, 5.2, back].map((z) => at([i * 0.62 + 0.2, 0, z])), 0.0055, night(0.25), 1); for (let z = 2.4; z < back; z += 0.62) line(times(9, (_, t) => at([-4 + 8 * t, 0, z])), 0.0055, night(0.25), 1);
  // A planter: its shadow, its side and front with a rim, soil, and lavender that gives back much of the light.
  const planter = (x: number, z: number, w: number, d: number, h: number, level: number): void => {
    const box = (x0: number, x1: number, y0: number, y1: number, z0: number, gray: number, over: number): void => { shape([at([x0, y0, z0]), at([x1, y0, z0]), at([x1, y1, z0]), at([x0, y1, z0])], night(gray), level + over); }, inner = x > 0 ? x : x + w;
    shape([at([x - 0.1, 0, z - 0.12]), at([x + w + 0.12, 0, z - 0.12]), at([x + w + 0.12, 0, z + d]), at([x - 0.1, 0, z + d])], night(0.14), level); shape([at([inner, 0, z]), at([inner, 0, z + d]), at([inner, h, z + d]), at([inner, h, z])], night(0.4), level + 1);
    box(x, x + w, 0, h, z, 0.55, 2); for (const t of [0.33, 0.66]) box(x, x + w, h * t - 0.006, h * t + 0.006, z, 0.36, 3); box(x - 0.03, x + w + 0.03, h - 0.05, h + 0.015, z - 0.02, 0.7, 4); shape([at([x - 0.03, h, z - 0.02]), at([x + w + 0.03, h, z - 0.02]), at([x + w + 0.03, h, z + d]), at([x - 0.03, h, z + d])], night(0.2), level + 2);
    for (let i = 0; i < 46; i++) { const u = x + w * between(p, 0.02, 0.98), v = z + d * (1 - i / 46), lean = (u - x - w / 2) * 0.7 + about(p, 0.12), tall = between(p, 0.24, 0.5), a = at([u, h, v]), c = at([u + lean, h + tall, v]), k = size([u, h, v]), g = between(p, 0.4, 0.75); line([a, [(a[0] + c[0]) / 2 - lean * k * 0.12, (a[1] + c[1]) / 2], c], k * 0.022, night(g * 0.8), level + 5 + i % 5, k * 0.008); line([[c[0] - lean * k * 0.16, c[1] - k * 0.09], c], k * 0.034, night(g), level + 6 + i % 5, k * 0.014); }
  };
  planter(-1.6, 4.6, 1.05, 0.42, 0.4, 4); planter(0.86, 3.75, 1.02, 0.42, 0.42, 4);
  // The fox by its outline in metres from below its rump, its nose to the right.
  const [x0, y0] = at([-0.34, 0, 3.6]), k = size([-0.1, 0.2, 3.6]) * 1.24, on = (points: readonly number[]): Vec2[] => times(points.length / 2, (i): Vec2 => [x0 + points[i * 2]! * k, y0 + points[i * 2 + 1]! * k]), part = (level: number, gray: Tint, ...points: number[]): void => { shape(on(points), gray, level); };
  const coat = (low: number, high: number) => (v: Vec2): string => night(low + (high - low) * share(y0 + 0.17 * k, y0 + 0.37 * k, v[1]))(v), sock = (gray: number) => (v: Vec2): string => night(0.14 + (gray - 0.14) * share(y0 + 0.07 * k, y0 + 0.22 * k, v[1]))(v);
  strip(on([-0.36, -0.02, 0, -0.035, 0.4, -0.035, 0.82, -0.02]), on([-0.36, -0.01, 0, 0.03, 0.4, 0.03, 0.82, -0.005]), night(0.12), night(0.12), 14);
  part(15, sock(0.55), 0.46, 0.22, 0.52, 0.23, 0.525, 0.15, 0.53, 0.08, 0.545, 0.03, 0.58, 0.014, 0.578, 0.002, 0.52, 0.002, 0.503, 0.09, 0.485, 0.16); part(15, sock(0.55), 0.02, 0.23, 0.08, 0.22, 0.045, 0.16, 0, 0.125, 0.002, 0.06, 0.008, 0.03, 0.045, 0.013, 0.043, 0.002, -0.02, 0.002, -0.032, 0.06, -0.045, 0.125, -0.01, 0.17);
  part(16, coat(0.5, 0.92), 0.02, 0.35, -0.08, 0.338, -0.19, 0.295, -0.3, 0.232, -0.395, 0.158, -0.44, 0.112, -0.4, 0.088, -0.3, 0.092, -0.2, 0.14, -0.1, 0.205, -0.01, 0.262); part(17, night(0.99), -0.31, 0.226, -0.395, 0.158, -0.44, 0.112, -0.4, 0.088, -0.315, 0.091, -0.335, 0.15);
  part(17, night(0.55), 0.58, 0.395, 0.605, 0.472, 0.636, 0.39); part(18, coat(0.56, 1.06), -0.02, 0.27, -0.012, 0.33, 0.05, 0.364, 0.17, 0.374, 0.3, 0.367, 0.42, 0.378, 0.5, 0.388, 0.57, 0.386, 0.57, 0.28, 0.5, 0.215, 0.43, 0.175, 0.3, 0.187, 0.18, 0.208, 0.1, 0.212, 0.02, 0.215);
  part(19, sock(0.8), 0.405, 0.24, 0.478, 0.245, 0.466, 0.16, 0.452, 0.085, 0.452, 0.03, 0.487, 0.012, 0.485, 0, 0.425, 0, 0.421, 0.09, 0.414, 0.16); part(19, sock(0.84), -0.018, 0.3, 0.06, 0.338, 0.135, 0.3, 0.142, 0.235, 0.1, 0.18, 0.062, 0.135, 0.068, 0.07, 0.075, 0.028, 0.113, 0.012, 0.11, 0, 0.045, 0, 0.034, 0.07, 0.018, 0.13, 0.03, 0.175, -0.022, 0.23);
  part(20, night(0.97), 0.5, 0.215, 0.555, 0.262, 0.585, 0.29, 0.535, 0.315, 0.478, 0.275, 0.45, 0.206); part(20, night(1), 0.54, 0.39, 0.565, 0.478, 0.608, 0.404, 0.642, 0.392, 0.677, 0.365, 0.742, 0.326, 0.787, 0.299, 0.783, 0.284, 0.74, 0.278, 0.67, 0.274, 0.6, 0.26, 0.55, 0.288); part(21, night(0.3), 0.556, 0.402, 0.568, 0.455, 0.594, 0.404);
  part(21, night(1.05), 0.6, 0.26, 0.67, 0.274, 0.74, 0.278, 0.783, 0.285, 0.735, 0.303, 0.672, 0.32, 0.622, 0.322, 0.582, 0.298); part(22, night(0.08), 0.77, 0.304, 0.787, 0.299, 0.784, 0.285, 0.768, 0.286);
  const eye = on([0.668, 0.342])[0]!; glow(eye, k * 0.026, k * 0.024, '#ffffff', night(1), 22, 10); shape(on([0.658, 0.338, 0.668, 0.334, 0.678, 0.341, 0.668, 0.35]), '#ffffff', 23);
}

/** A canvas half painted: a broad blue wash over the drawing of a shore. */
function canvas(p: Piece, glass: Glass): void {
  const { side, shape, line, field, strip, oval } = painter(p, glass);
  // The studio behind it: a pale wall in window light, a wooden floor, a shelf with jars.
  field(0.16, 1, ([x, y]) => blend('#a89a88', '#efe7da', share(-side, side * 0.4, -x) * 0.5 + share(0.1, 1, y) * 0.35 + 0.1), { n: 6, m: 3 }); field(0, 0.16, ([x, y]) => blend('#6b4b34', '#a97e58', share(-side, side, -x) * 0.7 + y), { n: 6, m: 2, level: 1 }); shape([[-side, 0.155], [side, 0.155], [side, 0.18], [-side, 0.18]], '#e9e0d2', 2);
  shape([[-side, 0.98], [-side + 0.18, 0.9], [-side + 0.18, 0.44], [-side, 0.4]], '#fdf6e6', 2);
  // The easel, then the canvas with its lit edge.
  for (const s of [-1, 1]) line([[s * 0.13, 1], [s * 0.36, 0.02]], 0.036, s < 0 ? '#c79a68' : '#9d7347', 3); line([[0, 1], [0, 0.03]], 0.05, '#b1845a', 3); shape([[-0.5, 0.145], [0.5, 0.145], [0.5, 0.19], [-0.5, 0.19]], '#c79b69', 12); shape([[-0.5, 0.128], [0.5, 0.128], [0.5, 0.145], [-0.5, 0.145]], '#8a6239', 12);
  const x0 = -0.585, x1 = 0.585, y0 = 0.19, y1 = 0.945; shape([[x0 + 0.02, y0 - 0.015], [x1 + 0.03, y0 - 0.015], [x1 + 0.03, y1 - 0.03], [x0 + 0.02, y1 - 0.03]], '#8d7c69', 4); shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ([x, y]) => blend('#e6ddcc', '#fffdf6', share(x1, x0, x) * 0.6 + share(y0, y1, y) * 0.4), 5); shape([[x1, y0], [x1 + 0.012, y0 + 0.006], [x1 + 0.012, y1 - 0.006], [x1, y1]], '#c3b7a3', 5);
  // What is drawn on it in charcoal.
  const wave = (y: number, a: number, f: number, o: number, from = x0 + 0.05, to = x1 - 0.05): Vec2[] => times(22, (_, t) => { const x = from + (to - from) * t; return [x, y + a * Math.sin(x * f + o)]; });
  line(wave(0.485, 0.004, 9, 0), 0.0045, '#8f8678', 6); line(wave(0.415, 0.03, 4.4, 1.1), 0.005, '#978d7e', 6); line(wave(0.33, 0.04, 3.4, 2.6), 0.005, '#978d7e', 6); line(wave(0.262, 0.022, 5.2, 0.4), 0.0045, '#a2988a', 6); for (const [x, y, r] of [[0.28, 0.4, 0.05], [0.36, 0.385, 0.035]] as const) line(times(13, (_, t): Vec2 => [x + Math.cos(t * TAU) * r, y + Math.sin(t * TAU) * r * 0.6]), 0.004, '#978d7e', 6);
  // The wash: pulls of a wide brush, darker where two of them lie on each other, their ends drawn out by single hairs.
  const deep = ([x, y]: Vec2): string => blend(blend('#8cc6ea', '#2b69b1', share(0.52, 0.9, y)), '#e3f0f8', 0.16 * Math.pow(Math.sin(x * 7 + y * 31), 2) + 0.22 * share(0.05, 0.6, x));
  for (const [i, [y, from, to]] of ([[0.862, -0.5, 0.45], [0.782, -0.52, 0.5], [0.702, -0.49, 0.42], [0.622, -0.52, 0.3], [0.545, -0.47, 0.04]] as const).entries()) {
    const bow = about(p, 0.01), at = (x: number, v: number): Vec2 => [x, y + v + bow * Math.sin(share(from, to, x) * Math.PI)], row = (v: number): Vec2[] => times(13, (_, t) => at(from + (to - from) * t, v));
    strip(row(-0.05), row(0.05), deep, deep, 7 + i);
    for (let j = 0; j < 9; j++) { const v = (j / 8 - 0.5) * 0.086, c = deep([to, y + v]), far = between(p, 0.02, 0.13), back = between(p, 0.004, 0.03); line([at(to - 0.004, v), at(Math.min(0.565, to + far), v + about(p, 0.003))], 0.0105, c, 7 + i, 0.004); line([at(from + 0.004, v), at(from - back, v)], 0.011, deep([from, y + v]), 7 + i, 0.006); }
    for (let j = 0; j < 5; j++) { const v = about(p, 0.042), a = between(p, from, to - 0.25), c = Math.min(to, a + between(p, 0.2, 0.6)); line(times(6, (_, t) => at(a + (c - a) * t, v)), between(p, 0.003, 0.008), (q) => blend(deep(q), j % 2 ? '#1c4f94' : '#eaf5fb', j % 2 ? 0.28 : 0.3), 8 + i); }
    if (i) line(times(9, (_, t) => at(from + 0.01 + (to - from - 0.02) * t, 0.04)), 0.018, (q) => blend(deep(q), '#1c4f94', 0.3), 8 + i, 0.012);
  }
  for (let i = 0; i < 5; i++) { const x = between(p, -0.45, 0.2), y = 0.525; line([[x, y], [x + 0.002, y - between(p, 0.03, 0.09)]], 0.007, '#8cc6ea', 12, 0.004); }
  // Jars, a rag and brushes on a stool to the right.
  if (side < 0.85) return;
  const u = Math.min(side - 0.13, 0.78); shape([[u - 0.12, 0.27], [u + 0.13, 0.27], [u + 0.13, 0.295], [u - 0.12, 0.295]], '#8d6a48', 13); for (const s of [-1, 1]) line([[u + s * 0.09, 0.27], [u + s * 0.12, 0]], 0.02, '#74553a', 13);
  for (const [x, w, h, color] of [[-0.06, 0.075, 0.1, '#5d9ccf'], [0.055, 0.07, 0.085, '#e7ded0']] as const) { shape([[u + x - w / 2, 0.295], [u + x + w / 2, 0.295], [u + x + w / 2, 0.295 + h], [u + x - w / 2, 0.295 + h]], ([, y]) => blend(color, '#f7f4ee', share(0.295, 0.295 + h, y) * 0.5), 15); oval([u + x, 0.295 + h], w / 2, 0.01, '#dfe9ee', 16, 10); }
  for (const [x, lean, h, color] of [[-0.075, -0.05, 0.19, '#a8743f'], [-0.06, 0, 0.23, '#3c5f86'], [-0.045, 0.045, 0.2, '#8f3b2e']] as const) { line([[u + x, 0.37], [u + x + lean, 0.37 + h]], 0.009, color, 14); line([[u + x + lean, 0.37 + h], [u + x + lean * 1.2, 0.42 + h]], 0.018, '#2f5f98', 14, 0.006); }
  strip([[-0.45, 0.19], [-0.3, 0.19]], [[-0.45, 0.192], [-0.3, 0.192]], '#c79b69', '#c79b69', 13);
}

export const FILMS: Readonly<Record<Film, (p: Piece, glass: Glass) => void>> = { rowboat, fox, canvas, lake, greenhouse };
