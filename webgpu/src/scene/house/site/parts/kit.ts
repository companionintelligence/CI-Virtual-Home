import { PART, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3, type Zone } from '../../../geometry/MeshBuilder';
import { blend, lightnessOf, woodFinish } from '../../surfaces';
import type { Garden } from '../garden';
import type { Outline } from '../shapes';

/** For what is too slight to shade its surroundings. */
export const LOOSE = { bake: false, occlude: false } as const;
/** The turn, in degrees, that lays local +X along a line. */
export const alongLine = (from: Vec2, to: Vec2): number => Math.atan2(-(to[1] - from[1]), to[0] - from[0]) * 180 / Math.PI;
/** Whether a color is one that wood has; a purer orange or red is paint. */
export const isWood = (color: string): boolean => { const n = parseInt(color.slice(1), 16), [r, g, b] = [n >> 16 & 255, n >> 8 & 255, n & 255]; return r - b > 24 && r >= g && (r - b) / r < 0.72 && r - g < 75 && lightnessOf(color) < 0.72; };
/** What bars, posts and frames of a color are made of: timber where the color is one of wood, otherwise coated metal. */
export const framed = (color: string): Surface => (isWood(color) ? { finish: woodFinish(color), color } : lightnessOf(color) > 0.5 ? { finish: 'gloss', color } : { finish: 'blackMetal', color });
/** What a painted or bare board of a color is made of. */
export const boarded = (color: string): Surface => (isWood(color) ? { finish: woodFinish(color), color } : { finish: 'paintedWood', color });

/** Metres from the walls within which a roof in the garden belongs to the house, and comes off with its roofs when the home is opened. */
const BESIDE = 0.6;
/** Builds the roof of something in the garden. */
export function lidded(g: Garden, outline: Outline, build: () => void): void {
  const { b, house } = g, { part } = b;
  if (house.levels.some((l) => l.spec.footprint.some((r) => outline.some(([x, z]) => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.z - z, 0, z - r.z - r.d)) < BESIDE)))) b.part = PART.lid;
  build(); b.part = part;
}

/** Three brushes of nearly one color, so that boards, bricks or stones laid side by side differ as real ones do. */
export function mixed(b: MeshBuilder, zone: Zone, surface: Surface & { color: string }, random: () => number, spread = 0.09): () => Brush {
  const tones = [0, spread, -spread].map((k) => b.batch(zone, { ...surface, color: blend(surface.color, k >= 0 ? '#f0dfc2' : '#1d150e', Math.abs(k)) }));
  return () => tones[Math.floor(random() * 3)]!;
}

/** A way through a wall, or a window in it, in the wall's own measure: x along it, y up from its foot. */
export interface Cut { at: number; w: number; sill: number; head: number; arch?: 'round' | 'segmental' | 'moon' | undefined }
const ARC = 18;
/** The edge of a cut from the foot of its left jamb over its head to the foot of the right one. */
export function edgeOf({ at, w, sill, head, arch }: Cut, segments = ARC): Vec2[] {
  const h = w / 2, line = (rise: number): Vec2[] => {
    // The circle through both springings and the crown.
    const r = (h * h + rise * rise) / (2 * rise), y = head - r, a = Math.asin(Math.min(1, h / r)), wide = rise > h - 1e-6 ? Math.PI / 2 : a;
    return Array.from({ length: segments + 1 }, (_, k): Vec2 => { const t = -wide + 2 * wide * k / segments; return [at + r * Math.sin(t), y + r * Math.cos(t)]; });
  };
  if (arch === 'moon') {
    // A full circle, cut off at its threshold.
    const r = w / 2, y = head - r, low = Math.min(1, Math.max(-1, (sill - y) / r)), from = Math.PI - Math.acos(-low);
    return Array.from({ length: 2 * segments + 1 }, (_, k): Vec2 => { const t = -from + 2 * from * k / (2 * segments); return [at + r * Math.sin(t), y + r * Math.cos(t)]; });
  }
  const top = arch === 'round' ? line(Math.min(h, head - sill)) : arch === 'segmental' ? line(Math.min(w * 0.16, head - sill)) : [[at - h, head], [at + h, head]] as Vec2[];
  return [...(top[0]![1] > sill + 1e-4 ? [[at - h, sill] as Vec2] : []), ...top, ...(top.at(-1)![1] > sill + 1e-4 ? [[at + h, sill] as Vec2] : [])];
}
/** Height of a cut's head over a place along the wall. */
export function headAt(cut: Cut, x: number): number {
  const line = edgeOf(cut);
  for (let k = 0; k + 1 < line.length; k++) { const [x0, y0] = line[k]!, [x1, y1] = line[k + 1]!; if (x1 > x0 + 1e-6 && x >= x0 - 1e-6 && x <= x1 + 1e-6) return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
  return cut.head;
}

/** A solid wall in local space, from x = 0 to `long` and y = `low` to `high` around z = 0, with ways and windows through it. It hides light and stops people where it stands. */
export function pierced(b: MeshBuilder, brush: Brush, long: number, low: number, high: number, thick: number, cuts: readonly Cut[], { reveal = brush, inside = brush, ends = [true, true], top = false, collide = true, bake = true }: { reveal?: Brush; /** Of its face toward -z. */ inside?: Brush; ends?: readonly [boolean, boolean]; top?: boolean; collide?: boolean; bake?: boolean } = {}): void {
  const t = thick / 2, open = [...cuts].sort((p, q) => p.at - q.at), through = open.filter((c) => c.sill <= low + 0.4), holes = open.filter((c) => !through.includes(c)).map((c) => edgeOf(c));
  const foot = through.flatMap((c) => { const e = edgeOf(c); return [[e[0]![0], low] as Vec2, ...e.filter((_, k) => k > 0 || e[0]![1] > low + 1e-4), [e.at(-1)![0], low] as Vec2]; });
  const face: Vec2[] = [[0, low], ...foot, [long, low], [long, high], [0, high]], front = (z: number): Vec3[] => face.map(([x, y]) => [x, y, z]);
  const tidy = (p: Vec3[]): Vec3[] => p.filter((q, k) => { const o = p[(k + 1) % p.length]!; return Math.hypot(q[0] - o[0], q[1] - o[1]) > 1e-5; });
  b.polygon(brush, tidy(front(t)), { bake, holes: holes.map((h) => h.map(([x, y]): Vec3 => [x, y, t]).reverse()) });
  b.polygon(inside, tidy(front(-t)).reverse(), { bake, holes: holes.map((h) => h.map(([x, y]): Vec3 => [x, y, -t])) });
  // The depth of the wall inside its openings, with courses that lie level on its jambs.
  // An arch leaves the blocks below that hide light, so its own light is not baked.
  const inner = (line: readonly Vec2[], closed: boolean, arched: boolean): void => { for (let k = 0; k < (closed ? line.length : line.length - 1); k++) { const [x0, y0] = line[k]!, [x1, y1] = line[(k + 1) % line.length]!; if (Math.hypot(x1 - x0, y1 - y0) > 1e-4) b.quad(reveal, [x0, y0, -t], [x1 - x0, y1 - y0, 0], [0, 0, thick], { bake: bake && !arched, upright: Math.abs(y1 - y0) > Math.abs(x1 - x0) }); } };
  for (const c of through) { const e = edgeOf(c); inner([[e[0]![0], low], ...e, [e.at(-1)![0], low]], false, c.arch !== undefined); }
  for (const h of holes) inner(h, true, h.length > 5);
  if (ends[0]) b.quad(brush, [0, low, -t], [0, 0, thick], [0, high - low, 0], { bake });
  if (ends[1]) b.quad(brush, [long, low, t], [0, 0, -thick], [0, high - low, 0], { bake });
  if (top) b.quad(brush, [0, high, t], [long, 0, 0], [0, 0, -thick], { bake: false });
  const block = (x0: number, x1: number, y0: number, y1: number, stops: boolean): void => { if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return; b.occluder([x0, y0, -t], [x1, y1, t]); if (stops && collide) b.collider([x0, y0, -t], [x1, y1, t]); };
  let from = 0;
  for (const c of open) { block(from, c.at - c.w / 2, low, high, true); block(c.at - c.w / 2, c.at + c.w / 2, c.head, high, c.head < low + 2.2); block(c.at - c.w / 2, c.at + c.w / 2, low, c.sill, true); from = c.at + c.w / 2; }
  block(from, long, low, high, true);
}

/** Bricks on end, or cut stones, set around the head of a way through a wall, a finger proud of both its faces. */
export function voussoirs(b: MeshBuilder, zone: Zone, brush: () => Brush, cut: Cut, thick: number, { deep = 0.215, wide = 0.075, proud = 0.008, joint = 0.008 }: { deep?: number; wide?: number; proud?: number; joint?: number } = {}): void {
  if (!cut.arch) {
    // Straight over a square head: a course of soldiers that reaches past the jambs.
    const x0 = cut.at - cut.w / 2 - deep * 0.5, l = cut.w + deep, n = Math.max(1, Math.round(l / wide));
    for (let k = 0; k < n; k++) b.box(brush(), [x0 + l * k / n + joint / 2, cut.head - 0.001, -thick / 2 - proud], [x0 + l * (k + 1) / n - joint / 2, cut.head + deep, thick / 2 + proud], { ...LOOSE, bevel: 0.003 });
    return;
  }
  const arc = edgeOf(cut, 48).filter(([, y]) => y > cut.sill + 1e-3), h = cut.w / 2, rise = cut.arch === 'round' || cut.arch === 'moon' ? h : cut.w * 0.16, r = (h * h + rise * rise) / (2 * rise), cy = cut.head - r;
  const angle = ([x, y]: Vec2): number => Math.atan2(x - cut.at, y - cy), a0 = angle(arc[0]!), a1 = angle(arc.at(-1)!), n = Math.max(3, Math.round((a1 - a0) * r / wide) | 1), t = thick / 2 + proud, slack = joint / 2 / r;
  // Mortar shows between them.
  const lime = b.batch(zone, { finish: 'concrete', color: '#b5aa97' }, 'surface', false), m = t - proud * 0.5;
  for (let k = 0; k < n; k++) for (const s of [m, -m]) {
    const [p, q] = (s > 0 ? [k, k + 1] : [k + 1, k]).map((v) => a0 + (a1 - a0) * v / n) as [number, number], at = (a: number, d: number): Vec3 => [cut.at + Math.sin(a) * d, cy + Math.cos(a) * d, s];
    b.polygon(lime, [at(p, r), at(q, r), at(q, r + deep - 0.004), at(p, r + deep - 0.004)], { bake: false });
  }
  // From below as well: the wall behind a stone arch begins higher than its stones, and the joints were slits of daylight.
  for (let k = 0; k < n; k++) { const [p, q] = [k, k + 1].map((v) => a0 + (a1 - a0) * v / n) as [number, number], at = (a: number, z: number): Vec3 => [cut.at + Math.sin(a) * (r + 0.004), cy + Math.cos(a) * (r + 0.004), z]; b.polygon(lime, [at(q, m), at(p, m), at(p, -m), at(q, -m)], { bake: false }); }
  for (let k = 0; k < n; k++) {
    const p = a0 + (a1 - a0) * k / n + slack, q = a0 + (a1 - a0) * (k + 1) / n - slack, at = (a: number, d: number, z: number): Vec3 => [cut.at + Math.sin(a) * d, cy + Math.cos(a) * d, z], o = r + deep, c = brush();
    b.polygon(c, [at(p, r, t), at(q, r, t), at(q, o, t), at(p, o, t)], { bake: false, upright: true });
    b.polygon(c, [at(q, r, -t), at(p, r, -t), at(p, o, -t), at(q, o, -t)], { bake: false, upright: true });
    for (const s of [t, -t + proud + 0.001]) b.polygon(c, [at(p, o, s), at(q, o, s), at(q, o, s - proud - 0.001), at(p, o, s - proud - 0.001)], { bake: false });
    b.polygon(c, [at(q, r, t), at(p, r, t), at(p, r, -t), at(q, r, -t)], { bake: false });
  }
}
