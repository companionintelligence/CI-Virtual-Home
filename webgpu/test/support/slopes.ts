import { PIECES } from '../../src/scene/furniture/registry';
import { SPECIES, type SpeciesName } from '../../src/scene/foliage/species';
import { plotOf, type HomePlan } from '../../src/scene/plan';
import { lineDistance } from '../../src/scene/house/site/shapes';
import { insideOutline } from '../../src/scene/landscape/outline';
import { createGround } from '../../src/scene/terrain';
import { Solid } from './inspect';

type Vec3 = readonly [number, number, number];
/** Something that does not go with the ground it is on. `by` says how much, in metres. */
export interface Misfit { kind: 'earth in a room' | 'gap under a wall' | 'in the air' | 'buried'; what: string; at: Vec3; by: number }

interface Box { x: number; z: number; w: number; d: number }
/** What a check needs to know of a house file. */
interface Footprints { levels: readonly { footprint: readonly Box[]; stands?: string | undefined }[] }

const within = (r: Box, x: number, z: number, by = 0): boolean => x > r.x - by && x < r.x + r.w + by && z > r.z - by && z < r.z + r.d + by;
/** How deep something may sink into the ground, and how far it may stand off it, before one sees it. */
const SUNK = 0.12, OFF = 0.08, /** How far above it the bars may be that a lamp or a basket hangs from. */ HANGS = 3.5;
/** Metres between the places looked at along a wall, and how far outside it one stands. */
const APART = 0.3, OUT = 0.6;

/** Compares a home with the ground under it: rooms full of earth, light under the walls, and things in the garden that float or are buried. */
export function misfitsOf(plan: HomePlan, { levels }: Footprints, solid = new Solid(plan)): Misfit[] {
  const ground = createGround(plan.ground), found: Misfit[] = [];
  earthIn(plan, ground, found);
  underWalls(plan, levels.filter((l) => l.stands !== 'posts' && l.stands !== 'piles').flatMap((l) => l.footprint), ground, solid, found);
  inGarden(plan, ground, solid, found);
  return found;
}

function earthIn({ rooms, walkable }: HomePlan, ground: (x: number, z: number) => number, found: Misfit[]): void {
  for (const { name, indoor, box: { min, max } } of rooms) {
    if (!indoor) continue;
    let worst: Misfit | null = null;
    for (let x = min[0] + 0.3; x < max[0] - 0.2; x += 0.5) for (let z = min[2] + 0.3; z < max[2] - 0.2; z += 0.5) {
      const by = ground(x, z) - min[1];
      // Only where the room has a floor: its box may hold more than the room.
      if (by > 0.01 && by > (worst?.by ?? 0) && walkable.some((w) => !w.rise && Math.abs(w.y - min[1]) < 0.3 && within(w.rect, x, z))) worst = { kind: 'earth in a room', what: name, at: [x, min[1], z], by };
    }
    if (worst) found.push(worst);
  }
}

/** Looks at the foot of every outside wall from close by. Under a floor that hangs nothing is met at any height, and that is as it should be. */
function underWalls({ rooms, openings }: HomePlan, plans: readonly Box[], ground: (x: number, z: number) => number, solid: Solid, found: Misfit[]): void {
  const floors = rooms.filter((r) => r.indoor);
  for (const r of plans) for (const [ax, az, bx, bz, nx, nz] of [[r.x, r.z, r.x + r.w, r.z, 0, -1], [r.x, r.z + r.d, r.x + r.w, r.z + r.d, 0, 1], [r.x, r.z, r.x, r.z + r.d, -1, 0], [r.x + r.w, r.z, r.x + r.w, r.z + r.d, 1, 0]] as const) {
    const long = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round((long - 0.4) / APART));
    for (let i = 0; i <= n; i++) {
      const t = (0.2 + (long - 0.4) * i / n) / long, x = ax + (bx - ax) * t, z = az + (bz - az) * t, ox = x + nx * (0.22 + OUT), oz = z + nz * (0.22 + OUT);
      if (plans.some((o) => within(o, x + nx * 0.4, z + nz * 0.4))) continue;
      if (openings.some(({ center: c, normal: m, halfWidth }) => Math.abs((x - c[0]) * m[0] + (z - c[2]) * m[2]) < 0.5 && Math.hypot(x - c[0], z - c[2]) < halfWidth + 0.35)) continue;
      const foot = ground(x + nx * 0.3, z + nz * 0.3), floor = Math.min(...floors.filter(({ box: { min, max } }) => x - nx * 0.4 > min[0] - 0.1 && x - nx * 0.4 < max[0] + 0.1 && z - nz * 0.4 > min[2] - 0.1 && z - nz * 0.4 < max[2] + 0.1).map((o) => o.box.min[1]));
      const met = (y: number): boolean => solid.cast([ox, y, oz], [-nx, 0, -nz], OUT + 0.5).some((h) => h.front);
      if (!Number.isFinite(floor) || met(foot + 0.02)) continue;
      let y = foot + 0.02;
      while (y < floor + 0.6 && !met(y)) y += 0.04;
      if (y - foot > 0.05 && y < floor - 0.35 || floor - foot < 0.5) found.push({ kind: 'gap under a wall', what: `the wall facing ${nz < 0 ? 'north' : nz > 0 ? 'south' : nx < 0 ? 'west' : 'east'}`, at: [x, foot, z], by: y - foot });
    }
  }
}

/** Small things that are tied to a plant or a string, and so stand on nothing. */
const HUNG: ReadonlySet<string> = new Set(['pod-label']);
/** What stands on the lot. The land around it, plants in ponds and climbers on their trellis are not looked at. */
function inGarden({ rooms, items, plants, walkable, waters, ground: land }: HomePlan, ground: (x: number, z: number) => number, solid: Solid, found: Misfit[]): void {
  const plot = plotOf(land), outdoors = new Set(rooms.filter((r) => !r.indoor).map((r) => r.id));
  /** Whether something is there that carries it: a floor, a pot, or a wall `beside` it. What stands on a table has no wall to hang from, and its own sides are none: a kettle once hung four metres over a yard unseen. */
  const carried = (x: number, y: number, z: number, beside = true): boolean => walkable.some((w) => !w.ground && within(w.rect, x, z, 0.05) && Math.abs(w.y - y) < 0.12) || solid.cast([x, y + 0.03, z], [0, -1, 0], 0.12).length > 0 || (beside && ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([dx, dz]) => solid.cast([x, y + 0.05, z], [dx, 0, dz], 0.4).length > 0));
  for (const { type, zone, at: [x, y, z] } of items) {
    if (!outdoors.has(zone)) continue;
    const by = y - ground(x, z);
    if (by < -SUNK) found.push({ kind: 'buried', what: type, at: [x, y, z], by: -by });
    // What is made for a ceiling hangs from whatever is above it, as from the bars of a glasshouse.
    else if (by > OFF && !carried(x, y, z, PIECES[type]?.mount !== 'top' || HUNG.has(type)) && !(PIECES[type]?.mount === 'ceiling' && solid.cast([x, y + 0.03, z], [0, 1, 0], HANGS).length > 0)) found.push({ kind: 'in the air', what: type, at: [x, y, z], by });
  }
  for (const { species, x, y, z, held } of plants) {
    if (held) continue;
    if (y === undefined || held || !within(plot, x, z) || SPECIES[species as SpeciesName]?.kind === 'climber' || waters.some((w) => insideOutline(w.outline, x, z) || lineDistance(x, z, w.outline, true) < 0.6)) continue;
    const by = y - ground(x, z);
    if (by < -SUNK) found.push({ kind: 'buried', what: species, at: [x, y, z], by: -by });
    else if (by > OFF && !carried(x, y, z)) found.push({ kind: 'in the air', what: species, at: [x, y, z], by });
  }
}
