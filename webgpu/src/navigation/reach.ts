import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan } from '../scene/plan';
import { CELL } from './NavGrid';
import type { Site } from './Site';
import { EYE } from './visitor';
import { heightOf } from './WalkSpace';

/** A part of a home that nobody can walk to from its front door. */
export interface Shut { kind: 'room' | 'terrace' | 'garden'; /** The room, or the room or side of the lot it lies by. */ name: string; /** Its middle, on the floor. */ at: Vec3; /** Square metres. */ size: number }

/** Square metres of terrace and of garden that are worth a walk, and the share of a room's floor that can be walked to at least: a bed may well part it in two. */
const TERRACE = 1.5, GARDEN = 6, OPEN = 1 / 3;

/** Walks from the front door over all of the net: which of its places are reached, whose each of them is, and how much of every room there is and is open. */
function walk(plan: Pick<HomePlan, 'rooms' | 'viewpoint'>, site: Site) {
  const { grid } = site.space, door = site.arrival(plan.viewpoint.eye), start = grid.closest([door.x, door.y - EYE, door.z], 1.2), reached = new Uint8Array(grid.count);
  if (start < 0) throw new Error('There is nowhere to stand behind the front door');
  const flood = (from: number): number[] => { const all = [from]; reached[from] = 1; for (let i = 0; i < all.length; i++) grid.beside(all[i]!, (n) => { if (!reached[n]) { reached[n] = 1; all.push(n); } }); return all; };
  flood(start);
  const rooms = plan.rooms.filter((r) => r.indoor), within = ([x, y, z]: Vec3): number => rooms.findIndex(({ box: { min, max } }) => x > min[0] && x < max[0] && z > min[2] && z < max[2] && y > min[1] - 0.1 && y < max[1] - 0.1);
  const sums = rooms.map(() => ({ all: 0, open: 0, at: [0, 0, 0] as [number, number, number] })), owner = Int16Array.from({ length: grid.count }, (_, i) => within(grid.place(i)));
  owner.forEach((r, i) => { const sum = sums[r]; if (!sum) return; sum.all++; if (reached[i]) sum.open++; else grid.place(i).forEach((v, a) => { sum.at[a]! += v; }); });
  return { grid, reached, flood, rooms, owner, sums };
}

/** The rooms, terraces, decks and parts of the garden that nobody gets to from the front door, the largest first. */
export function shutOff(plan: Pick<HomePlan, 'rooms' | 'viewpoint'>, site: Site): Shut[] {
  const { grid, reached, flood, rooms, owner, sums } = walk(plan, site), { roomy } = grid.net, out: Shut[] = [];
  sums.forEach(({ all, open, at }, r) => { const left = all - open; if (all > 0 && open < all * OPEN) out.push({ kind: 'room', name: rooms[r]!.name, at: at.map((v) => v / left) as unknown as Vec3, size: left * CELL ** 2 }); });
  // The hollow under a storey that is walled down to the ground belongs to nobody's walk, nor does the hole that is dug for garden steps: they are solid and fill it.
  const { ground } = site.plan, holes = ground && 'cuts' in ground ? ground.cuts.filter((c) => c.bank === 0) : [], steps = site.plan.walkable.filter((w) => w.rise), filled = ([x, y, z]: Vec3): boolean => holes.some((c) => Math.abs(c.y - y) < 0.05) && steps.some((w) => x > w.rect.x && x < w.rect.x + w.rect.w && z > w.rect.z && z < w.rect.z + w.rect.d && heightOf(w, x, z) > y + 1);
  const under = ([x, y, z]: Vec3): boolean => filled([x, y, z]) || rooms.some(({ box: { min, max } }) => min[1] > y + 1 && x > min[0] && x < max[0] && z > min[2] && z < max[2]);
  for (let i = 0; i < grid.count; i++) {
    if (reached[i]) continue;
    const part = flood(i).filter((n) => owner[n]! < 0 && !under(grid.place(n)));
    if (part.length === 0) continue;
    const garden = part.filter((n) => roomy[n] === 2).length * 2 > part.length, size = part.length * CELL ** 2, middle = part.reduce((sum, n) => { const p = grid.place(n); return [sum[0] + p[0] / part.length, 0, sum[2] + p[2] / part.length] as Vec3; }, [0, 0, 0] as Vec3);
    if (size < (garden ? GARDEN : TERRACE)) continue;
    // The place in it nearest to its middle: a strip around a home has its middle indoors.
    const at = part.map((n) => grid.place(n)).reduce((a, b) => (Math.hypot(b[0] - middle[0], b[2] - middle[2]) < Math.hypot(a[0] - middle[0], a[2] - middle[2]) ? b : a));
    const away = ({ box: { min, max } }: (typeof rooms)[number]): number => Math.hypot(Math.max(min[0] - at[0], 0, at[0] - max[0]), Math.max(min[2] - at[2], 0, at[2] - max[2])) + Math.abs(min[1] - at[1]) * 0.5;
    out.push({ kind: garden ? 'garden' : 'terrace', name: garden ? sideOf(at) : `by ${rooms.reduce((a, b) => (away(b) < away(a) ? b : a), rooms[0]!)?.name}`, at, size });
  }
  return out.sort((a, b) => b.size - a.size);
}

const sideOf = ([x, , z]: Vec3): string => (Math.abs(x) > Math.abs(z) ? (x > 0 ? 'east' : 'west') : z > 0 ? 'south' : 'north');

/** The same of its rooms, in sentences for whoever designs them: a storey in one, where nobody comes to any room of it, and else room by room. `storeys` names the storeys. */
export function shutRooms(plan: Pick<HomePlan, 'rooms' | 'viewpoint'>, site: Site, storeys: readonly string[]): string[] {
  // The flats of the neighbors are shut, as they should be.
  const { rooms, sums } = walk(plan, site), lost = storeys.map((_, level) => { const its = rooms.flatMap((r, i) => (r.level === level && r.whose !== 'others' ? [sums[i]!] : [])); return its.length > 0 && its.every(({ open }) => open === 0); });
  return [
    ...storeys.filter((_, level) => lost[level]).map((name) => `nobody can walk to the storey ${name}: no stair, ladder or lift from the front door ends in it, or something stands before it`),
    ...rooms.flatMap((r, i) => { const { all, open } = sums[i]!; return !lost[r.level] && r.whose !== 'others' && all > 0 && open < all * OPEN ? [`nobody can walk to ${open === 0 ? '' : `more than ${Math.round(100 * open / all)} % of `}${r.name} (${storeys[r.level] ?? r.level}): look at its door, and at what stands behind it`] : []; }),
  ];
}
