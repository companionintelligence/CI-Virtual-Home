import { PlaneNoise, seeded } from '../noise';
import type { LotPlan } from '../plan';
import { woodland } from './lotGround';

/** Metres from the home up to which woods stand as trees. Past that they are drawn on the ground. */
export const TREES_TO = 600;
/** Metres over which they thin out before. */
const THINNING = 130;
/** Metres from the home to the first ring of trees, and from tree to tree: as close as crowns allow, and farther apart where a tree is small in the picture. */
const FIRST = 44, CLOSEST = 7.6, FARTHEST = 17, WIDER = 0.029;
/** How dense woods are where young trees begin to grow at their edge, the share of places on open land where one stands by itself, or a grown one does, and how small the youngest are. */
const EDGE = 0.03, LONE = 0.022, YOUNG = -1.2;

/**
 * One of them. `pick`, 0 to 1, says which of the kinds it is; `share` how large, from 0 for the smallest of those that are grown to 1 for the
 * largest, and below 0 for the young ones that close the edge of the woods down to the ground; `needles` where the stand is of conifers;
 * `green`, 0 to 1, the color of its stand, from blue to olive.
 */
export interface WoodTree { x: number; z: number; needles: boolean; pick: number; share: number; green: number }

const within = (v: number): number => Math.min(0.999, Math.max(0, v));

/** The trees of the woods around a lot, the nearest first. `apart` 1 sets them as close as they grow. */
export function woodTrees(plan: LotPlan, seed: number, apart: number): WoodTree[] {
  if (plan.context === 'city' || plan.context === 'desert') return [];
  const { density, open } = woodland(plan), stands = new PlaneNoise(seed + 23), random = seeded(seed + 211), out: WoodTree[] = [];
  for (let ring = FIRST; ring < TREES_TO;) {
    const gap = Math.min(FARTHEST, Math.max(CLOSEST, ring * WIDER)) * apart, count = Math.floor(2 * Math.PI * ring / gap), turn = random() * 2 * Math.PI, left = Math.min(1, (TREES_TO - ring) / THINNING);
    for (let k = 0; k < count; k++) {
      const angle = turn + (k + (random() - 0.5) * 1.1) / count * 2 * Math.PI, far = ring + (random() - 0.5) * (1.15 + (1 - left)) * gap, x = Math.cos(angle) * far, z = Math.sin(angle) * far, chance = random(), one = random(), size = random(), wood = density(x, z);
      if (chance >= left) continue;
      // Neighbours are of one age and mostly of one kind: that of the seed trees they came from.
      const age = stands.fbm(x / 64 + 40, z / 64, 2), kin = stands.fbm(x / 46, z / 46 + 70, 2), share = within((age - 0.5) * 1.5 + 0.42 + (size - 0.5) * 0.85) ** 1.25, pick = within((kin - 0.5) * 2.6 + 0.5 + (one - 0.5) * 0.62), green = within((stands.fbm(x / 58 + 90, z / 58 + 15, 2) - 0.5) * 2.8 + 0.5);
      if (wood > 0.16 + size * 0.3) out.push({ x, z, needles: stands.fbm(x / 120, z / 120, 3) + one * 0.16 > 0.6, pick, share, green });
      else if (wood > EDGE ? one < 0.86 : one < LONE * 2.2 * ring / 260 && open(x, z)) out.push({ x, z, needles: false, pick, share: wood > EDGE || one > LONE * 0.8 ? YOUNG * (1 - size * 0.62) : size, green });
    }
    ring += gap * 0.87;
  }
  return out;
}
