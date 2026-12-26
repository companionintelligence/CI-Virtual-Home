import { add, cross, lerp, scale, subtract, unit, type Brush, type MeshBuilder, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { about, between, TAU, times } from '../c/common';

/** Corrugated board: how thick it is, and its colors outside and in. */
export const T = 0.004, KRAFT = '#b08f6a', WITHIN = '#b99a76';
export const paper = (p: Piece, color: string, kind?: 'thin'): Brush => p.paint({ finish: 'paper', color }, kind);
const cutEdge = (p: Piece): Brush => p.print('cartons:flute', ['#c9ab85', '#4a3525'], 9, 'paper');
const RAD = Math.PI / 180;

/** A grid whose columns and rows stand where the lists say, as many of them on every device. */
export function sheet<U, V>(b: MeshBuilder, brush: Brush, us: readonly U[], vs: readonly V[], at: (u: U, v: V) => Vec3, { closed = false, shade }: { closed?: boolean; shade?: (u: U, v: V) => number } = {}): void {
  const n = us.length - (closed ? 0 : 1), m = vs.length - 1, u = (t: number): U => us[Math.round(t * n) % us.length]!, v = (t: number): V => vs[Math.round(t * m)]!;
  b.grid(brush, n / b.quality, m / b.quality, (s, t) => at(u(s), v(t)), { closed, ...(shade && { shade: (s: number, t: number) => shade(u(s), v(t)) }) });
}

/** Whether there is room for what only shows from close by. */
export const fine = (p: Piece): boolean => p.b.quality > 0.7;
/** A band of cloth, tape or paper through points, `side` half its width across. Seen from both sides when its brush is. */
export function band(p: Piece, brush: Brush, path: readonly Vec3[], side: Vec3 | ((i: number) => Vec3)): void {
  const across = typeof side === 'function' ? side : () => side;
  sheet(p.b, brush, [-1, 1], times(path.length, (i) => i), (s, i) => add(path[i]!, scale(across(i), s)));
}
/** A half-round cord lying on things: every point comes with the direction that leads away from them. */
export function cord(p: Piece, brush: Brush, path: readonly (readonly [at: Vec3, out: Vec3])[], r: number): void {
  const n = path.length;
  sheet(p.b, brush, [-1, 0, 1], times(n, (i) => i), (s, i) => { const [at, away] = path[i]!, out = unit(away), side = unit(cross(subtract(path[Math.min(n - 1, i + 1)]![0], path[Math.max(0, i - 1)]![0]), out)); return add(at, add(scale(side, s * r), scale(out, s ? 0 : r * 1.7))); });
}

/** Lays pictures of the cut edge along a line; `down` crosses the board and the edge faces the line x down. */
function edging(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, down: Vec3): void {
  const n = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) / 0.05));
  for (let i = 0; i < n; i++) { const a = lerp(from, to, i / n), c = lerp(from, to, (i + 1) / n); b.grid(brush, 0.4, 0.4, (u, v) => add(lerp(a, c, u), scale(down, v))); }
}

/** A point on a flap: `u` across it 0-1, `s` metres from its crease, `off` its outer face; -T lies on the inner one. */
export type OnFlap = (u: number, s: number, off?: number) => Vec3;
/** A flap of corrugated board hinged along x. The outer face of its wall is z = 0 and ends at y = 0; it bends outward by `lean` degrees at the crease, and its corners are a little crushed. */
export function flap(p: Piece, w: number, long: number, lean: number): OnFlap {
  const { b } = p, bow = fine(p) ? 6 : 0, c = 0.004 + lean * 0.00007, e = 0.03 / w, angle = (s: number): number => RAD * (lean * Math.min(1, Math.max(0, s / c)) + bow * Math.pow(s / long, 2));
  const at: OnFlap = (u, s, off = 0) => {
    let y = 0, z = 0;
    for (const [from, to] of s > c ? [[0, c], [c, s]] as const : [[0, s]] as const) for (let i = 0; i < 6; i++) { const a = angle(from + (to - from) * (i + 0.5) / 6); y += Math.cos(a) * (to - from) / 6; z += Math.sin(a) * (to - from) / 6; }
    const a = angle(s);
    return [(u - 0.5) * w, y - Math.sin(a) * off, z + Math.cos(a) * off];
  };
  const worn = times(2, () => [between(p, 0.002, 0.008), about(p, 0.005)] as const), us = fine(p) ? [0, e, 1 - e, 1] : [0, 1], over = lean > 60, ss = over ? (fine(p) ? [0, c / 2, c, long * 0.6, long] : [0, c / 2, c, long]) : fine(p) ? [0, c, long] : [0, long], hidden = over ? [0, 1] : us;
  const spot: OnFlap = (u, s, off = 0) => { const [short, up] = s === long && u % 1 === 0 ? worn[u]! : [0, 0]; return at(u, s - short, off + up); };
  const out = paper(p, KRAFT), light = (_: number, s: number): number => 0.8 + 0.2 * s / long;
  sheet(b, out, hidden, ss, (u, s) => spot(u, s)); sheet(b, paper(p, WITHIN), [...us].reverse(), ss, (u, s) => spot(u, s, -T), { shade: light });
  sheet(b, out, [0, -T], ss, (off, s) => spot(1, s, off)); sheet(b, out, [-T, 0], ss, (off, s) => spot(0, s, off));
  const cut = cutEdge(p);
  for (let i = 0; i + 1 < us.length; i++) { const a = spot(us[i]!, long), under = spot(us[i]!, long, -T); edging(b, cut, a, spot(us[i + 1]!, long), [0, under[1] - a[1], under[2] - a[2]]); }
  return at;
}

/** The four sides of a box in the order front, right, behind, left: the turn that brings its wall to face +z, how wide it is and how far out. */
export const SIDES = (w: number, d: number): readonly (readonly [turn: number, wide: number, out: number])[] => [[0, w, d / 2], [90, d, w / 2], [180, w, d / 2], [270, d, w / 2]];
/** Around a box, counter-clockwise from above and from the right: its creased corners, and the middle of each side `out` farther. */
const creased = (x: number, z: number, out = 0, r = 0.005): readonly Vec2[] => [[x, z - r], [x + out, 0], [x, r - z], [x - r, -z], [0, -z - out], [r - x, -z], [-x, r - z], [-x - out, 0], [-x, z - r], [r - x, z], [0, z + out], [x - r, z]];
export interface Carton { w: number; h: number; d: number; /** Length and lean of the flap in front, right, behind and left. */ flaps?: readonly (readonly [long: number, lean: number])[]; /** How dark it is at the bottom, 0-1. */ deep?: number; swell?: number; color?: string; inside?: string }
/** An open carton: walls that swell a little, a floor, and its flaps. `onto` gets each flap in turn, in the flap's own frame. */
export function carton(p: Piece, { w, h, d, flaps = [], deep = 0.5, swell = 0.0025, color = KRAFT, inside = WITHIN }: Carton, onto?: (side: number, on: OnFlap) => void): void {
  const { b } = p, x = w / 2, z = d / 2, rim = Math.min(0.006, h * 0.2), crease = flaps.length ? 0.0015 : 0, corners = times(12, (i) => i).filter((i) => fine(p) || i % 3 !== 1);
  const skin: readonly (readonly [y: number, ring: readonly Vec2[]])[] = [[0, creased(x - 0.0015, z - 0.0015)], [h * 0.45, creased(x, z, swell)], [h - rim, creased(x, z)], [h, creased(x - crease, z - crease)], [h, creased(x - T, z - T)]];
  sheet(b, paper(p, color), corners, fine(p) ? skin : skin.filter((_, i) => i !== 1), (i, [y, ring]) => [ring[i]![0], y, ring[i]![1]], { closed: true });
  const dim = paper(p, inside), floor = Math.min(T, h / 3);
  for (const [i, [turn, wide, out]] of SIDES(w, d).entries()) b.place([0, h, 0], turn, () => {
    sheet(b, dim, [0.5, -0.5], fine(p) && deep < 0.6 ? [floor - h, (floor - h) * 0.45, 0] : [floor - h, 0], (u, y) => [u * (wide - 2 * T), y, out - T], { shade: (_, y) => 1 - (1 - deep) * Math.pow(-y / h, 0.7) });
    const f = flaps[i];
    if (f) b.place([0, -0.0005, out - crease], 0, () => { const on = flap(p, wide - 0.014, f[0], f[1]); onto?.(i, on); });
  });
  sheet(b, dim, [-0.5, 0, 0.5], [0.5, -0.5], (u, v) => [u * (w - 2 * T), floor, v * (d - 2 * T)], { shade: () => deep });
}

export interface Closed { /** Width of the paper tape, and how far it runs down both ends. */ tape: number; run: number; /** Crushed corners: right or left, top or bottom, front or back, and how deep. */ dents?: readonly (readonly [x: 1 | -1, y: 0 | 1, z: 1 | -1, deep: number])[]; color?: string }
/** A carton shut with paper tape: two flaps that meet in the middle, swollen walls and crushed corners. Returns what finds the points of its top. */
export function closed(p: Piece, w: number, h: number, d: number, { tape, run, dents = [], color = KRAFT }: Closed): (x: number, z: number) => Vec3 {
  const { b } = p, x = w / 2, z = d / 2, r = Math.min(0.006, h * 0.12), near = r + 0.007, swell = Math.min(0.004, h * 0.03), kraft = paper(p, color);
  const worn = ([px, py, pz]: Vec3): Vec3 => {
    const a = px / x, c = pz / z, up = py / h, on = (t: number): number => Math.max(0, 1 - t * t), q: [number, number, number] = [px + Math.sign(px) * (Math.abs(a) > 0.97 ? swell * on(c) * on(up * 2 - 1) : 0), py + (up > 0.97 ? swell * 0.5 * on(a) * on(Math.abs(c) * 2 - 1) : 0), pz + Math.sign(pz) * (Math.abs(c) > 0.97 ? swell * on(a) * on(up * 2 - 1) : 0)];
    for (const [sx, sy, sz, deep] of dents) { const far = Math.hypot(px - sx * x, py - sy * h, pz - sz * z) / (deep * 2.6), k = deep * Math.exp(-far * far); q[0] -= sx * k * 0.6; q[1] -= (sy * 2 - 1) * k * (sy ? 0.75 : 0.3); q[2] -= sz * k * 0.6; }
    return q;
  };
  const side = (half: number): number[] => [half - r, half - near, 0, near - half, r - half], ring = (inset: number): Vec2[] => [...side(z).map((s): Vec2 => [x - inset, s]), ...side(x).map((s): Vec2 => [s, inset - z]), ...side(z).map((s): Vec2 => [inset - x, -s]), ...side(x).map((s): Vec2 => [-s, z - inset])];
  const rows: readonly (readonly [y: number, ring: readonly Vec2[]])[] = [[0, ring(0.0015)], [r, ring(0)], [near, ring(0)], [h * 0.5, ring(0)], [h - near, ring(0)], [h - r, ring(0)], [h - 0.001, ring(0.002)]].filter(([y], i, all) => i === 0 || ((y as number) > (all[i - 1]![0] as number) && (fine(p) || i % 2 === 1 || i === 6))) as never;
  sheet(b, kraft, times(20, (i) => i), rows, (i, [y, at]) => worn([at[i]![0], y > h - r && i % 10 < 5 ? h - T - 0.0005 : y, at[i]![1]]), { closed: true });
  const across = [0.0015 - x, near - x, 0, x - near, x - 0.0015], cut = cutEdge(p);
  for (const s of [1, -1]) {
    const top = (u: number, v: number): Vec3 => worn([u * s, h - 0.001 * (v > 0.99 ? 1 : 0), v * (z - 0.002) * s]);
    sheet(b, kraft, across, [1, 0.72, 0.2, 0], top);
    for (const e of [1, -1]) { const u = e * s * (x - 0.0015), v = e * s > 0 ? 0 : 1; edging(b, cut, top(u, v), top(u, 1 - v), [0, -T, 0]); }
  }
  const half = tape / 2, strip: readonly (readonly [x: number, y: number, end: number])[] = [[-x, h - run, 1], [-x, h - run * 0.5, 0], [-x, h - T, 0], [0.002 - x, h, 0], [near - x, h, 0], [0, h, 0], [x - near, h, 0], [x - 0.002, h, 0], [x, h - T, 0], [x, h - run * 0.5, 0], [x, h - run, 1]], torn = times(10, () => about(p, 0.004));
  sheet(b, paper(p, '#9f7a52'), strip.map((_, i) => i), [half, half * 0.45, 0, -half * 0.5, -half], (i, v) => {
    const [px, py, end] = strip[i]!, q = worn([px, py + end * torn[Math.round((v / half + 1) * 2) + (px > 0 ? 5 : 0)]!, v]), lift = 0.0008;
    return [q[0] + (py < h - 0.001 ? Math.sign(px) * lift : 0), q[1] + (py > h - T - 0.001 ? lift : 0) - (v === 0 && py >= h ? 0.0007 : 0), q[2]];
  });
  return (px, pz) => worn([px, h, pz]);
}

/** A ball of crumpled paper, its facets pushed in and out. */
export function crumple(p: Piece, brush: Brush, [cx, cy, cz]: Vec3, [x, y, z]: Vec3, around = 8): void {
  const { b } = p, n = b.segments(around, 5), m = Math.max(3, n >> 1), points: Vec3[] = [], faces: [number, number, number][] = [], turn = p.random() * TAU;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = turn + (i + (j % 2) / 2) / n * TAU, e = (0.22 + 0.7 * j / (m - 1)) * Math.PI, k = between(p, 0.72, 1.12); points.push([cx + Math.cos(a) * Math.sin(e) * x * k, cy - Math.cos(e) * y * k, cz - Math.sin(a) * Math.sin(e) * z * k]); }
  for (let j = 0; j + 1 < m; j++) for (let i = 0; i < n; i++) { const q = j * n + i, r = j * n + (i + 1) % n, o = j % 2; faces.push(...(o ? [[q, r, r + n], [q, r + n, q + n]] as const : [[q, r, q + n], [r, r + n, q + n]] as const).map((f): [number, number, number] => [...f])); }
  points.push([cx, cy + y * between(p, 0.75, 1), cz]);
  for (let i = 0; i < n; i++) faces.push([(m - 1) * n + i, (m - 1) * n + (i + 1) % n, m * n]);
  b.mesh(brush, points, faces, 26);
}

/** Half a bow seen from above: a loop and, behind the knot, its tail. */
const BOW: readonly Vec2[] = [[0, 0], [0.013, -0.007], [0.025, -0.0085], [0.031, -0.001], [0.025, 0.0075], [0.012, 0.005], [-0.002, 0.0015], [-0.012, 0.009], [-0.02, 0.019]];
/** White string around a bundle that stands on y = 0, crossing on top in a bow. */
export function tied(p: Piece, w: number, h: number, d: number, color = '#e9e4d6'): void {
  const string = p.paint({ finish: 'cotton', color }), r = 0.0015, x = w / 2, z = d / 2;
  cord(p, string, [[[-x, 0, 0], [-1, 0, 0]], [[-x, h, 0], [-1, 1, 0]], [[x, h, 0], [1, 1, 0]], [[x, 0, 0], [1, 0, 0]]], r); cord(p, string, [[[0, 0, z], [0, 0, 1]], [[0, h, z], [0, 1, 1]], [[0, h, -z], [0, 1, -1]]], r);
  if (fine(p)) for (const k of [-1, 1]) cord(p, string, BOW.map(([u, v], i) => [[k * u, h + 0.0022 + 0.0042 * Math.sin(Math.min(1, i / 6) * Math.PI), k * v], [0, 1, 0]]), r);
}

/** A blank paper tag with clipped corners lying on y = 0, its string end at the origin and its other end toward -x. */
export function tag(p: Piece, long = 0.06, wide = 0.03, color = '#eae3d1'): void {
  const { b } = p, c = wide * 0.28, e = 0.0016, x = wide / 2;
  b.prism(paper(p, color), [[0.004, x - c], [0.004, c - x], [-c, -x], [-long, -x], [-long, x], [-c, x]], 0.0005, 0.0005 + e, { bake: false });
  b.lathe(p.paint({ finish: 'brass' }), [-0.007, 0.0021, 0], [[0.0036, 0], [0.0014, 0.0007]], 8);
}
/** String through points, thick enough to be seen. */
export const string = (p: Piece, path: readonly Vec3[], color = '#d8cbae', r = 0.0011): void => { p.b.tube(p.paint({ finish: 'cotton', color }), path, r, { segments: 5, caps: false, smooth: 2 }); };
