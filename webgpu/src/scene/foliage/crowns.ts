import type { Vec3 } from '../geometry/MeshBuilder';
import type { Plant } from '../plan';
import { speciesFor, speciesInfo } from './species';

/** What of a plant is in a camera's way: its crown, taken for an ellipsoid. */
export interface Growth { x: number; z: number; /** Middle and half sizes of its crown. */ y: number; rx: number; ry: number; tree: boolean; foot: number; trunk: number; /** Its branches hang or stand down to the ground. */ low: boolean }

/** Where the crown of a tree sits on it and how tall that is, as shares of its height, for those that differ from a shade tree. */
const CROWNS: Readonly<Record<string, readonly [middle: number, half: number]>> = { willow: [0.52, 0.48], 'weeping-cherry': [0.52, 0.48], spruce: [0.5, 0.5], cypress: [0.5, 0.5], palm: [0.9, 0.16], 'fan-palm': [0.88, 0.16], 'wind-palm': [0.8, 0.22], 'old-oak': [0.73, 0.27] };
/** Lower plants hide nothing from someone who stands. */
const LEAST = 0.6;

/** The crowns of all plants worth looking out for. */
export function growthOf(plants: readonly Plant[], ground: (x: number, z: number) => number): Growth[] {
  return plants.flatMap((p): Growth[] => {
    if (p.height < LEAST) return [];
    const name = speciesFor(p.species) ?? 'viburnum', info = speciesInfo(name), foot = p.y ?? ground(p.x, p.z), rx = info.spread * (p.spread ?? (info.kind === 'hedge' ? 1 : p.height / info.height)) / 2, tree = info.kind === 'tree', [middle, half] = CROWNS[name] ?? (tree ? [0.62, 0.38] : [0.5, 0.5]);
    return [{ x: p.x, z: p.z, rx, tree, foot, trunk: tree ? 0.03 * p.height : 0, y: foot + p.height * middle, ry: p.height * half, low: tree && middle <= half + 0.05 }];
  });
}

/** How far along a ray it enters the crown of a plant, or null. */
export function crossing(g: Growth, from: Vec3, d: Vec3): number | null {
  const x = (from[0] - g.x) / g.rx, y = (from[1] - g.y) / g.ry, z = (from[2] - g.z) / g.rx, dx = d[0] / g.rx, dy = d[1] / g.ry, dz = d[2] / g.rx, a = dx * dx + dy * dy + dz * dz, b = x * dx + y * dy + z * dz, root = b * b - a * (x * x + y * y + z * z - 1);
  return root < 0 || b > 0 ? null : Math.max(0.3, (-b - Math.sqrt(root)) / a);
}

/** How far along a ray it meets the trunk under a tree's crown, or null. */
function trunkAt(g: Growth, from: Vec3, d: Vec3): number | null {
  if (!g.trunk) return null;
  const x = from[0] - g.x, z = from[2] - g.z, a = d[0] ** 2 + d[2] ** 2, b = x * d[0] + z * d[2], root = b * b - a * (x * x + z * z - g.trunk ** 2), t = root < 0 || b > 0 ? null : (-b - Math.sqrt(root)) / a, y = t === null ? 0 : from[1] + d[1] * t;
  return t === null || y < g.foot || y > g.y ? null : Math.max(0.3, t);
}
/** How far along a ray a plant is in the way, with its leaves or with its trunk. */
export function blocking(g: Growth, from: Vec3, d: Vec3): number | null {
  const leaves = crossing(g, from, d), trunk = trunkAt(g, from, d);
  return leaves === null ? trunk : trunk === null ? leaves : Math.min(leaves, trunk);
}

/** Whether a camera would stand in leaves, or against a trunk. */
export const overgrown = (growth: readonly Growth[], [x, y, z]: Vec3): boolean =>
  growth.some((g) => (g.low && Math.hypot(x - g.x, z - g.z) < g.rx + 0.7) || ((x - g.x) / (g.rx + 0.35)) ** 2 + ((y - g.y) / (g.ry + 0.25)) ** 2 + ((z - g.z) / (g.rx + 0.35)) ** 2 < 1 || (g.tree && Math.hypot(x - g.x, z - g.z) < 0.7));
