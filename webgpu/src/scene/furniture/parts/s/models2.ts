import { curve, subtract, unit, type BatchKind, type BoxOptions, type Brush, type Finish, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, TAU, times } from '../c/common';

export type Make = (p: Piece) => void;
/** Builds the variant that an item asks for, the first when it names none. */
export const oneOf = (makes: readonly Make[]) => (p: Piece): void => { (makes[(typeof p.item.n === 'number' ? p.item.n : 1) - 1] ?? makes[0]!)(p); };

export const CARD: Surface = { finish: 'paper', color: '#ebe7de' }, BOARD: Surface = { finish: 'paper', color: '#a2a4a1' }, LEAD: Surface = { finish: 'paper', color: '#6d7074' }, PANE: Surface = { finish: 'gloss', color: '#56666e' };
export const PALE: Surface = { finish: 'whiteOak', color: '#d2b083' }, OAK: Surface = { finish: 'oak', color: '#b98a55' }, WALNUT: Surface = { finish: 'walnut', color: '#6a4932' };
/** Devices that round off edges and draw what is only seen up close. */
export const isFine = (b: MeshBuilder): boolean => b.quality > 0.7;

/** Paints with one finish in one color, for short. */
export const hues = (p: Piece) => (finish: Finish, color?: string, kind?: BatchKind): Brush => p.paint({ finish, color }, kind);
/** Blocks without undersides: the middle of the foot of each, then its size. */
export function blocks(b: MeshBuilder, brush: Brush, rows: readonly (readonly [x: number, y: number, z: number, w: number, h: number, d: number])[], { bevel = 0, ...options }: BoxOptions = {}): void {
  const e = isFine(b) ? bevel : 0, skip = options.skip ?? ['B'];
  // Without its underside a bevelled box would end above its foot.
  for (const [x, y, z, w, h, d] of rows) b.box(brush, [x - w / 2, skip.includes('B') ? y - e : y, z - d / 2], [x + w / 2, y + h, z + d / 2], { ...LOOSE, ...options, skip, bevel: e });
}
/** A board cut to an outline of [x, y] points, standing up with its back at `z0` and its face at `z1`. Its foot stays open. */
export function cut(b: MeshBuilder, brush: Brush, outline: readonly Vec2[], z0: number, z1: number, { holes = [], sides = brush, back = true }: { holes?: readonly (readonly Vec2[])[]; sides?: Brush; back?: boolean } = {}): void {
  const [ring, ...inner] = [outline, ...holes].map((loop) => (loop.reduce((sum, [x, y], i) => { const [u, v] = loop[(i + 1) % loop.length]!; return sum + x * v - u * y; }, 0) > 0 ? [...loop] : [...loop].reverse())) as [Vec2[], ...Vec2[][]];
  const at = (loop: readonly Vec2[], z: number): Vec3[] => loop.map(([x, y]): Vec3 => [x, y, z]), foot = Math.min(...ring.map((q) => q[1])) + 1e-4;
  b.polygon(brush, at(ring, z1), { bake: false, holes: inner.map((h) => at(h, z1)) });
  if (back) b.polygon(brush, at([...ring].reverse(), z0), { bake: false, holes: inner.map((h) => at([...h].reverse(), z0)) });
  for (const loop of [ring, ...inner.map((h) => [...h].reverse())]) loop.forEach(([x, y], i) => { const [u, v] = loop[(i + 1) % loop.length]!; if (Math.hypot(u - x, v - y) > 1e-4 && Math.max(y, v) > foot) b.quad(sides, [x, y, z0], [u - x, v - y, 0], [0, 0, z1 - z0], LOOSE); });
}
/** A round bead looking along +z. */
export function bead(b: MeshBuilder, brush: Brush, at: Vec3, r: number): void { b.place(at, 0, () => { b.lathe(brush, [0, 0, 0], [[r, 0], [0, r * 0.8]], 7); }, { pitch: 90 }); }
export const rect = (x0: number, y0: number, x1: number, y1: number): Vec2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** Points along part of a circle, in degrees, both ends included. */
export const arc = (cx: number, cy: number, r: number, from: number, to: number, n: number): Vec2[] => times(n + 1, (i): Vec2 => { const a = (from + (to - from) * i / n) / 360 * TAU; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
export const round = (cx: number, cy: number, r: number, n: number): Vec2[] => arc(cx, cy, r, 0, 360, n).slice(1);

/** A flat strip along [x, z] points at the height `y`, bent softly through them. */
export function strip(b: MeshBuilder, brush: Brush, path: readonly Vec2[], width: number | ((t: number) => number), y: number, spans = 3): void {
  const at = curve(path.map(([x, z]): Vec3 => [x, y, z]), b.segments(spans, 1)), n = at.length - 1;
  b.grid(brush, n / b.quality, 1 / b.quality, (u, v) => {
    const i = Math.round(u * n), p = at[i]!, d = unit(subtract(at[Math.min(n, i + 1)]!, at[Math.max(0, i - 1)]!)), k = (typeof width === 'number' ? width : width(u)) * (Math.round(v) - 0.5);
    return [p[0] + d[2] * k, y, p[2] - d[0] * k];
  });
}
/** A drawn arrow, its tip at the last point. */
export function arrow(b: MeshBuilder, brush: Brush, path: readonly Vec2[], y: number, size = 0.007): void {
  const [x, z] = path[path.length - 1]!, [u, v] = path[path.length - 2]!, l = Math.hypot(x - u, z - v), [dx, dz] = [(x - u) / l * size, (z - v) / l * size];
  strip(b, brush, [...path.slice(0, -1), [x - dx, z - dz]], 0.002, y, 3);
  b.polygon(brush, [[x, y, z], [x - dx * 1.5 + dz * 0.75, y, z - dz * 1.5 - dx * 0.75], [x - dx * 1.5 - dz * 0.75, y, z - dz * 1.5 + dx * 0.75]], { bake: false });
}
/** A wall with arches open at its foot, from [0, 0] to [w, h]. */
export function arcade(w: number, h: number, n: number, pier: number, steps: number): Vec2[] {
  const each = (w - pier) / n, r = (each - pier) / 2, spring = h * 0.8 - r;
  return [[0, 0], ...times(n, (i) => { const x = pier + r + i * each; return [[x - r, 0], ...arc(x, spring, r, 180, 0, steps), [x + r, 0]] as Vec2[]; }).flat(), [w, 0], [w, h], [0, h]];
}
export function pyramid(b: MeshBuilder, brush: Brush, [x, y, z]: Vec3, w: number, h: number, d = w): void {
  b.mesh(brush, [[x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], [x, y + h, z]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], 10);
}

/** A tree of green paper: three cut shapes slotted into one another. */
export function paperTree(p: Piece, [x, y, z]: Vec3, h: number): void {
  const { b } = p, hue = hues(p), green = hue('paper', '#6f9a5c', 'thin'), half = [[0.024, 0], [0.024, 0.3], [0.17, 0.34], [0.28, 0.46], [0.31, 0.62], [0.25, 0.8], [0.13, 0.94]] as const, n = isFine(b) ? 3 : 2;
  for (let i = 0; i < n; i++) b.place([x, y, z], 20 + i * 180 / n, () => { b.polygon(green, [...half.map(([u, v]): Vec3 => [u * h, v * h, 0]), [0, h, 0], ...[...half].reverse().map(([u, v]): Vec3 => [-u * h, v * h, 0])], { bake: false }); });
}
/** A round open pavilion of white card with eight posts, `r` its base. */
export function pavilion(p: Piece, r: number, h: number): void {
  const { b } = p, card = p.paint(CARD), t = r * 0.07, n = isFine(b) ? 36 : 36 * 0.7;
  b.lathe(card, [0, 0, 0], [[r, 0], [r, t - 0.0006], [r - 0.0006, t], [0, t]], n, 60);
  b.lathe(p.paint(BOARD), [0, 0, 0], [[r * 0.62, t], [r * 0.62, t + 0.001], [0, t + 0.001]], n * 0.7, 60);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, x = Math.cos(a) * r * 0.86, z = Math.sin(a) * r * 0.86; b.cylinder(card, [x, t, z], [x, h - t, z], r * 0.03, { segments: 6, bevel: 0, caps: false }); }
  b.lathe(card, [0, h - t, 0], [[0, 0], [r * 1.02, 0], [r * 1.02, t * 0.75], [r * 1.01, t * 0.8], [0, t]], n, 60);
}
/** A waist-high painted stand with a white label set on its front edge. */
export function pedestal(p: Piece, w: number, h: number, d: number, color: string, label = true): void {
  const { b } = p, hue = hues(p), body = hue('paint', color);
  b.box(body, [-w / 2 + 0.012, 0, -d / 2 + 0.012], [w / 2 - 0.012, 0.03, d / 2 - 0.012], { ...LOOSE, skip: ['T', 'B'] });
  b.box(body, [-w / 2, 0.03, -d / 2], [w / 2, h, d / 2], { bevel: 0.0025, skip: ['B'] });
  if (label) b.place([w * 0.24, h, d / 2 - 0.03], 0, () => { blocks(b, hue('gloss', '#e9e6de'), [[0, 0, 0, 0.11, 0.05, 0.004]], { bevel: 0.001 }); }, { pitch: -28 });
}
