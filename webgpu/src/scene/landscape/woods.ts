import { PlaneNoise, seeded } from '../noise';
import type { LotPlan } from '../plan';
import { countryOf } from './country';
import { COLUMNS, placeOf, ROWS, type Rim } from './farLand';
import { woodland } from './lotGround';
import { plotsOf } from './plots';

/** Metres from the home up to which woods stand as trees. Past that they are drawn on the ground. */
export const TREES_TO = 600;
/** Metres over which they thin out before. */
const THINNING = 130;
/** Metres from the home to the first ring of trees, and from tree to tree: as close as crowns allow, and farther apart where a tree is small in the picture. */
const FIRST = 44, CLOSEST = 7.6, FARTHEST = 17, WIDER = 0.029;
/** Where fields are parted, trees stand in the hedges between them: past so many metres from the home, and so many times fewer by themselves out in a field. */
const HEDGED = 70, FIELD = 0.16;
/** How dense woods are where young trees begin to grow at their edge, the share of places on open land where one stands by itself, or a grown one does, and how small the youngest are. */
const EDGE = 0.03, LONE = 0.022, YOUNG = -1.2,
  /** How many times as many stand where they have come up in copses. */ COPSE = 6;

/**
 * Trees along the crests of hills, which are seen against the sky or against what lies behind them: a wood that is drawn on the ground would end there in a smooth line. Metres from the
 * home between which they stand, how high its eyes are, how dense a wood is where they begin and where they close, how many places on open crests have one, and metres from one to the next.
 */
const CREST = { from: TREES_TO - 60, to: 1150, eye: 7, wood: [0.1, 0.42], lone: 0.035, apart: 6.5 } as const;

/**
 * One of them. `pick`, 0 to 1, says which of the kinds it is; `share` how large, from 0 for the smallest of those that are grown to 1 for the
 * largest, and below 0 for the young ones that close the edge of the woods down to the ground; `needles` where the stand is of conifers;
 * `green`, 0 to 1, the color of its stand, from blue to olive.
 */
export interface WoodTree { x: number; z: number; needles: boolean; pick: number; share: number; green: number }

const within = (v: number): number => Math.min(0.999, Math.max(0, v));

/** The trees of the woods around a lot, the nearest first. `apart` 1 sets them as close as they grow. `far` is the land around it, without which no crest has trees of its own. */
export function woodTrees(plan: LotPlan, seed: number, apart: number, far: Crested | null = null): WoodTree[] {
  if (!plan.land?.country && (plan.context === 'city' || plan.context === 'desert')) return [];
  const country = countryOf(plan), plots = country && plotsOf(country), alone = LONE * (plots ? FIELD : 1), { density, open } = woodland(plan), stands = new PlaneNoise(seed + 23), random = seeded(seed + 211), out: WoodTree[] = [];
  for (let ring = FIRST; ring < TREES_TO;) {
    const gap = Math.min(FARTHEST, Math.max(CLOSEST, ring * WIDER)) * apart, count = Math.floor(2 * Math.PI * ring / gap), turn = random() * 2 * Math.PI, left = Math.min(1, (TREES_TO - ring) / THINNING);
    for (let k = 0; k < count; k++) {
      const angle = turn + (k + (random() - 0.5) * 1.1) / count * 2 * Math.PI, far = ring + (random() - 0.5) * (1.15 + (1 - left)) * gap, x = Math.cos(angle) * far, z = Math.sin(angle) * far, chance = random(), one = random(), size = random();
      if (chance >= left) continue;
      const wood = density(x, z);
      // Neighbours are of one age and mostly of one kind: that of the seed trees they came from.
      const age = stands.fbm(x / 64 + 40, z / 64, 2), kin = stands.fbm(x / 46, z / 46 + 70, 2), share = Math.pow(within((age - 0.5) * 1.5 + 0.42 + (size - 0.5) * 0.85), 1.25), pick = within((kin - 0.5) * 2.6 + 0.5 + (one - 0.5) * 0.62), green = within((stands.fbm(x / 58 + 90, z / 58 + 15, 2) - 0.5) * 2.8 + 0.5);
      if (wood > 0.16 + size * 0.3) out.push({ x, z, needles: stands.fbm(x / 120, z / 120, 3) + one * 0.16 > 0.6, pick, share, green });
      else if (wood > EDGE ? one < 0.86 : one < alone * 2.2 * ring / 260 * (0.5 + COPSE * within((stands.fbm(x / 62 + 11, z / 62 + 33, 2) - 0.52) * 7)) && open(x, z)) out.push({ x, z, needles: false, pick, share: wood > EDGE || one > alone * 0.8 ? YOUNG * (1 - size * 0.62) : size, green });
    }
    ring += gap * 0.87;
  }
  for (const { x, z, size, kind } of plots?.trees(TREES_TO) ?? []) {
    if (Math.hypot(x, z) < HEDGED || density(x, z) > EDGE || !open(x, z)) continue;
    const kin = stands.fbm(x / 46, z / 46 + 70, 2);
    out.push({ x, z, needles: false, pick: within((kin - 0.5) * 1.8 + 0.5 + (kind - 0.5) * 0.7), share: size * size * 1.45 - 0.4, green: within((stands.fbm(x / 58 + 90, z / 58 + 15, 2) - 0.5) * 2.8 + 0.5) });
  }
  if (country && far && country.made.kind !== 'canyon') for (const { x, z, wood } of crests(far, country.base + CREST.eye)) {
    const chance = random(), one = random(), size = random(), full = within((wood - CREST.wood[0]) / (CREST.wood[1] - CREST.wood[0]));
    if (chance > (full > 0 ? 0.25 + 0.65 * full : CREST.lone) || (full <= 0 && !open(x, z))) continue;
    out.push({ x, z, needles: stands.fbm(x / 120, z / 120, 3) + one * 0.16 > 0.6, pick: within((stands.fbm(x / 46, z / 46 + 70, 2) - 0.5) * 2.6 + 0.5 + (one - 0.5) * 0.62), share: size * (0.35 + 0.65 * full), green: within((stands.fbm(x / 58 + 90, z / 58 + 15, 2) - 0.5) * 2.8 + 0.5) });
  }
  return out;
}

/** The land beyond a lot as `farLand` hands it over, and how far it goes. */
export interface Crested { far: { shape: Float32Array; high: Float32Array; rim: Rim; start: number }; reach: number }
/** Places along the crests that eyes at height `eye` over the middle of the lot see before something farther away, with the share of trees there. */
function crests({ far, reach }: Crested, eye: number): { x: number; z: number; wood: number }[] {
  const out: { x: number; z: number; wood: number }[] = [], wide = COLUMNS + 1, on = { rim: far.rim, start: far.start, reach };
  for (let i = 0; i < COLUMNS; i++) {
    let highest = -Infinity;
    for (let j = 0; j < ROWS; j++) {
      const [x, z] = placeOf(i, j, on), r = Math.hypot(x, z), o = j * wide + i, up = (far.high[o]! - eye) / r;
      if (r > CREST.to) break;
      const [bx, bz] = placeOf(i, j + 1, on), beyond = (far.high[o + wide]! - eye) / Math.hypot(bx, bz);
      if (r > CREST.from && up > highest && beyond < up) {
        // Between this column and the next as many as have room.
        const [nx, nz] = placeOf(i + 1, j, on), gap = Math.hypot(nx - x, nz - z), many = Math.max(1, Math.round(gap / CREST.apart));
        for (let k = 0; k < many; k++) { const t = (k + 0.5) / many; out.push({ x: x + (nx - x) * t, z: z + (nz - z) * t, wood: far.shape[o * 4 + 2]! * (1 - t) + far.shape[(o + 1) * 4 + 2]! * t }); }
      }
      highest = Math.max(highest, up);
    }
  }
  return out;
}
