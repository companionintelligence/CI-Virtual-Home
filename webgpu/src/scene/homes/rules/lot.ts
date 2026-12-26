import type { Vec2 } from '../../geometry/MeshBuilder';
import type { SiteItem } from '../../house/types';
import type { Rect } from '../../schema/HomeSpec';
import { landHeight } from '../../landscape/land';
import { OUTWARD, sum, type Place } from './place';

const heights = new WeakMap<object, (x: number, z: number) => number>();
/** Height of the lot at a place, before anything is dug or built. */
export function groundOf({ ground }: Pick<Place, 'ground'>): (x: number, z: number) => number {
  let known = heights.get(ground);
  if (!known) heights.set(ground, known = ground.kind === 'lot' ? landHeight(ground) : (_x, z) => -Math.max(0, z - 12) * ground.slope);
  return known;
}
export const site = (place: Place): readonly SiteItem[] => (place.house?.spec.site ?? []).filter((s) => s.enabled !== false);
export const siteOf = (place: Place, ...types: string[]): SiteItem[] => site(place).filter((s) => types.includes(s.type));
/** The ground that a terrace, a deck or a drive covers, as an upright box. */
export function plotOf(s: SiteItem): Rect | null {
  if (s.poly) { const xs = s.poly.map((p) => p[0]!), zs = s.poly.map((p) => p[1]!), x = Math.min(...xs), z = Math.min(...zs); return { x, z, w: Math.max(...xs) - x, d: Math.max(...zs) - z }; }
  if (!s.at) return null;
  const turned = Math.round((s.rot ?? 0) / 90) % 2 !== 0, w = (turned ? s.d : s.w) ?? 3, d = (turned ? s.w : s.d) ?? 3;
  return { x: s.at[0]! - w / 2, z: s.at[1]! - d / 2, w, d };
}
/** The points of a thing of the garden that is drawn along a line. */
export const lineOf = (s: SiteItem): Vec2[] => (s.path ?? (s.from && s.to ? [s.from, s.to] : s.at ? [s.at] : [])).map((p) => [p[0]!, p[1]!]);
export const along = (line: readonly Vec2[]): number => sum(line.slice(1).map((p, i) => Math.hypot(p[0] - line[i]![0], p[1] - line[i]![1])));
/** Metres from a point to a line of points. */
export function off(line: readonly Vec2[], [x, z]: Vec2): number {
  if (line.length === 1) return Math.hypot(line[0]![0] - x, line[0]![1] - z);
  return Math.min(...line.slice(1).map(([bx, bz], i) => { const [ax, az] = line[i]!, dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); }));
}
/** Whether a closed line of points goes around a point. */
export const inRing = (ring: readonly Vec2[], [x, z]: Vec2): boolean => { let odd = false; ring.forEach(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]!; if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) odd = !odd; }); return odd; };
/** Metres that a point lies before the front of the home, toward the street. */
export const before = ({ bounds: b, street }: Place, [x, z]: Vec2): number => (street === 'S' ? z - b.z - b.d : street === 'N' ? b.z - z : street === 'E' ? x - b.x - b.w : street === 'W' ? b.x - x : 0);
/** The middle of the edge of the lot at the street, or `aside` metres beside it. */
export function curb(place: Place, aside: number): Vec2 {
  const { ground, street } = place, [ox, oz] = OUTWARD[street ?? 'S'], [w, d] = ground.kind === 'lot' ? [ground.w, ground.d] : [ground.plot.w, ground.plot.d];
  return [ox * w / 2 + (ox === 0 ? aside : 0), oz * d / 2 + (oz === 0 ? aside : 0)];
}
export const trees = (place: Place): Place['plants'][number][] => place.plants.filter((p) => p.height > 3.2);
