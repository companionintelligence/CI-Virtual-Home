import { speciesInfo, type SpeciesName } from '../../foliage/species';
import type { Vec2 } from '../../geometry/MeshBuilder';
import type { World } from './world';

/** Metres from the middle of a garden within which its light may be taken. */
const REACH = 9;

/**
 * A garden and the walls along it are lit by what one point in it sees. Each point moves to where the sky is open: out of crowns, hedges and
 * walls, and out of the house next door. Call it when everything on the lot has grown.
 */
export function openCaptures(world: World): void {
  const { g } = world, { house, b } = g, crowns: { x: number; z: number; r: number }[] = [];
  for (const { species, x, z, y, height, spread } of house.plants) {
    const { kind, height: usual, spread: wide } = speciesInfo(species as SpeciesName);
    if ((kind === 'tree' || kind === 'shrub' || kind === 'hedge') && (y ?? house.landAt(x, z)) + height > house.landAt(x, z) + 1.1) crowns.push({ x, z, r: wide * (spread ?? height / usual) / 2 });
  }
  const walls = [...house.levels.flatMap((l) => l.spec.footprint.filter((r) => g.above(l.floor, r) < 2.5).map((r) => ({ ...r, by: 1.4 }))), ...world.built.map((r) => ({ ...r, by: 1 })), ...b.colliders.filter((c) => { const y = house.landAt((c.min[0] + c.max[0]) / 2, (c.min[2] + c.max[2]) / 2); return c.max[1] > y + 1.2 && c.min[1] < y + 2.6; }).map(({ min, max }) => ({ x: min[0], z: min[2], w: max[0] - min[0], d: max[2] - min[2], by: 0.5 }))];
  /** How much of the sky is hidden from a point, roughly: beside a crown as wide as it is far away, 1. */
  const hidden = ([x, z]: Vec2): number => {
    if (walls.some((r) => x > r.x - r.by && x < r.x + r.w + r.by && z > r.z - r.by && z < r.z + r.d + r.by)) return Infinity;
    let sum = 0;
    for (const c of crowns) { const away = Math.hypot(c.x - x, c.z - z), clear = away - c.r; if (away < 14) sum += clear < 0.4 ? 9 - clear : Math.pow(c.r / away, 2); }
    return sum;
  };
  for (const yard of house.zones) {
    if (!yard.id.startsWith('yard')) continue;
    const { box: { min, max }, capture: [cx, , cz] } = yard;
    let best: { at: Vec2; cost: number } | null = null;
    for (let d = 0; d <= REACH; d += 0.75) for (let k = 0, n = Math.max(1, Math.round(d * 7)); k < n; k++) {
      const a = k / n * 2 * Math.PI, at: Vec2 = [cx + Math.cos(a) * d, cz + Math.sin(a) * d];
      if (at[0] < min[0] || at[0] > max[0] || at[1] < min[2] || at[1] > max[2]) continue;
      const cost = hidden(at) + d * 0.09;
      if (cost < (best?.cost ?? Infinity)) best = { at, cost };
    }
    if (best) yard.capture = [best.at[0], g.standAt(best.at[0], best.at[1]) + 1.7, best.at[1]];
  }
}
