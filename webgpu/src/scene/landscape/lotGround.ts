import type { Vec2 } from '../geometry/MeshBuilder';
import { PlaneNoise } from '../noise';
import type { LotPlan } from '../plan';
import { distanceToOutline, OutlineField } from './outline';

const ease = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Noise folded at its middle into a ridge, 0 to 1, whose crest is `round`ed. */
const ridge = (v: number, round: number): number => 1 - (Math.hypot(2 * v - 1, round) - round);
/** How far the open land rolls near the lot, and how high the country rises toward the horizon and where, in metres. */
const RELIEF: Readonly<Record<LotPlan['context'], { roll: number; hills: number; from: number; to: number }>> = {
  suburb: { roll: 0.5, hills: 52, from: 190, to: 900 }, city: { roll: 0, hills: 38, from: 320, to: 1100 }, waterfront: { roll: 0.5, hills: 92, from: 170, to: 900 }, rural: { roll: 2.2, hills: 104, from: 130, to: 1000 },
  forest: { roll: 2.6, hills: 122, from: 90, to: 800 }, desert: { roll: 1.6, hills: 130, from: 200, to: 900 }, hillside: { roll: 1, hills: 128, from: 120, to: 800 },
};
/** Metres from open water over which hills rise to their full height. */
const FORESHORE = 280, STRIDE = 32;
const OUT: Readonly<Record<'N' | 'S' | 'E' | 'W' | 'none', Vec2>> = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0], none: [0, 0] };
/** Width of the strip along the street that stays level for it, with the front gardens on both sides. */
export const STREET_LEVEL = 15;
/** How far to each side of the lot the street runs before the land closes over it. */
export const STREET_REACH = 290;

/**
 * The land of a lot: level on the lot and along its street, rolling beyond, hills toward the horizon. Pools, ponds, cellars, the street
 * and open water are dug out of it.
 */
export function lotHeight(plan: Pick<LotPlan, 'w' | 'd' | 'grade' | 'street' | 'context' | 'cuts'>): (x: number, z: number) => number {
  const { grade, w, d, street, context } = plan, seed = Math.round(w * 7 + d * 13), { roll, hills, from, to } = RELIEF[context], broad = new PlaneNoise(seed + 5), fine = new PlaneNoise(seed + 11), front = (street === 'S' || street === 'N' ? d : w) / 2, out = street ? OUT[street] : OUT.none;
  /** Ranges of hills, 0 to about 1.3: crests that wind across the land, with spurs and gullies down their sides. */
  const ranges = (x: number, z: number): number => {
    const u = x + 130 * broad.value(x / 210 + 7.3, z / 210), v = z + 130 * broad.value(x / 210, z / 210 + 31.7), crest = ridge(broad.fbm(u / 460, v / 460, 2), 0.24), spur = ridge(fine.fbm(u / 150, v / 150, 2), 0.3);
    return 0.1 + crest * crest * (0.6 + 0.4 * spur * spur) + 0.22 * broad.fbm(x / 330, z / 330, 2);
  };
  /** Table mountains with cliffs over long aprons of scree, fluted where water runs down them. */
  const mesas = (x: number, z: number): number => {
    const flute = ridge(fine.fbm(x / 62, z / 62, 2), 0.05), whole = broad.fbm(x / 330, z / 330, 4), lift = whole - 0.035 * flute * flute * (1 - ease(0.575, 0.6, whole));
    return ease(0.43, 0.49, lift) * 0.42 + ease(0.36, 0.45, lift) * 0.24 + ease(0.555, 0.585, lift) * 0.5 + ease(0.5, 0.57, lift) * 0.12 + lift * 0.22 + 0.02 * (fine.fbm(x / 34, z / 34, 2) - 0.5);
  };
  // How far inland a point lies changes slowly: it is worked out every few steps of a grid and taken from there.
  const shores = plan.cuts.filter((c) => c.water).map(({ outline }) => outline), known = new Map<number, number>(), away = (i: number, j: number): number => {
    let v = known.get(i * 65536 + j);
    if (v === undefined) known.set(i * 65536 + j, v = Math.min(...shores.map((o) => distanceToOutline(o, i * STRIDE, j * STRIDE))));
    return v;
  };
  const inland = (x: number, z: number): number => {
    if (shores.length === 0) return 1;
    const u = x / STRIDE, v = z / STRIDE, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j;
    return ease(0, FORESHORE, (away(i, j) * (1 - s) + away(i + 1, j) * s) * (1 - t) + (away(i, j + 1) * (1 - s) + away(i + 1, j + 1) * s) * t);
  };
  const cuts = plan.cuts.map((cut) => { const xs = cut.outline.map((p) => p[0]), zs = cut.outline.map((p) => p[1]), m = Math.max(0, cut.bank) + 0.01; return { ...cut, edge: new OutlineField(cut.outline, Math.abs(cut.bank) + 0.01), x0: Math.min(...xs) - m, x1: Math.max(...xs) + m, z0: Math.min(...zs) - m, z1: Math.max(...zs) + m }; });
  return (x, z) => {
    let y = grade;
    const lot = Math.hypot(Math.max(Math.abs(x) - w / 2, 0), Math.max(Math.abs(z) - d / 2, 0)), beyond = street ? x * out[0] + z * out[1] - front : -Infinity, along = Math.abs(x * out[1] + z * out[0]), road = street ? Math.max(-beyond, beyond - STREET_LEVEL, along - STREET_REACH, 0) : Infinity, clear = Math.min(lot, road);
    if (clear > 3) {
      const far = Math.hypot(x, z);
      y += (fine.fbm(x / 38, z / 38, 3) - 0.5) * 2 * roll * ease(3, 45, clear);
      if (far > from) y += hills * ease(from, to, far) * (context === 'desert' ? mesas(x, z) : ranges(x, z)) * ease(0, 130, road) * inland(x, z);
      // On a hillside the ground climbs from behind the lot.
      if (context === 'hillside') { const behind = -beyond - 2 * front - 4; if (behind > 0) y += 26 * ease(0, 64, behind) * (0.85 + 0.4 * broad.fbm(x / 70, z / 70, 2)) + Math.max(0, behind - 40) * 0.16; }
    }
    for (const { edge, y: bed, bank, x0, x1, z0, z1 } of cuts) {
      if (bed >= y || x < x0 || x > x1 || z < z0 || z > z1) continue;
      const wide = Math.abs(bank), s = edge.at(x, z) + (bank < 0 ? wide : 0);
      // Beside a straight cut the ground keeps its height up to the very edge.
      if (s <= 0 && (wide > 0 || s < -0.002)) y = bed; else if (s < wide) y = Math.min(y, bed + (y - bed) * ease(0, wide, s));
    }
    return y;
  };
}

/** Woods beyond a lot: how dense they are at a point, 0 to 1, with none near it, on its street or by the water, and whether single trees may stand there. A city has none and a desert neither. */
export function woodland({ w, d, street, context, cuts }: Pick<LotPlan, 'w' | 'd' | 'street' | 'context' | 'cuts'>): { density(x: number, z: number): number; open(x: number, z: number): boolean } {
  const noise = new PlaneNoise(Math.round(w * 11 + d * 5)), out = street ? OUT[street] : OUT.none, front = (street === 'S' || street === 'N' ? d : w) / 2, fields = context === 'rural' || context === 'hillside', from = context === 'forest' ? 46 : fields ? 95 : 112, waters = cuts.filter((c) => c.water).map(({ outline }) => ({ edge: new OutlineField(outline, 22), west: Math.min(...outline.map((p) => p[0])) - 22, east: Math.max(...outline.map((p) => p[0])) + 22, north: Math.min(...outline.map((p) => p[1])) - 22, south: Math.max(...outline.map((p) => p[1])) + 22 }));
  if (context === 'city' || context === 'desert') return { density: () => 0, open: () => false };
  /** Metres to the street, and how far a point is from the water, 0 in it to 1. */
  const road = (x: number, z: number): number => { const beyond = x * out[0] + z * out[1] - front, along = Math.abs(x * out[1] + z * out[0]); return street ? Math.max(-beyond, beyond - STREET_LEVEL, along - STREET_REACH) : Infinity; };
  const dry = (x: number, z: number): number => { let v = 1; for (const { edge, west, east, north, south } of waters) if (x > west && x < east && z > north && z < south) v *= ease(5, 22, edge.at(x, z)); return v; };
  return {
    density: (x, z) => {
      const far = Math.hypot(x, z);
      if (far < from) return 0;
      const v = ease(from, from + 40, far) * ease(fields ? 0.5 : 0.36, fields ? 0.56 : 0.44, noise.fbm(x / 150, z / 150, 3) + (fields ? 0.17 : 0.12) * ease(300, 800, far)) * ease(14, 34, road(x, z));
      return v > 0 ? v * dry(x, z) : 0;
    },
    open: (x, z) => Math.hypot(x, z) > from + 20 && road(x, z) > 30 && dry(x, z) > 0.5,
  };
}
