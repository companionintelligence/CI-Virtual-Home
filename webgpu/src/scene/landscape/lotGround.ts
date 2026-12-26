import { PlaneNoise } from '../noise';
import type { LotPlan } from '../plan';
import { countryOf, type Country } from './country';
import { ease, landHeight, NEARBY, OUT, STREET_LEVEL, STREET_REACH } from './land';
import { boundsOf, distanceToOutline, OutlineField, reaching } from './outline';

export { STREET_LEVEL, STREET_REACH };

/** Noise folded at its middle into a ridge, 0 to 1, whose crest is `round`ed. */
const ridge = (v: number, round: number): number => 1 - (Math.hypot(2 * v - 1, round) - round);
/** Heights in metres. The shoulder starts beyond the built neighbourhood.
 * City blocks extend well beyond the immediate street and need a wider apron. */
const RELIEF: Record<LotPlan['context'], { roll: number; shoulder: number; apron: number; hills: number; from: number; to: number }> = {
  city:       { roll: 0,   shoulder: 26, apron: 210, hills: 118, from: 280, to: 890 },
  suburb:     { roll: 0.5, shoulder: 17, apron: 64,  hills: 100, from: 165, to: 790 },
  waterfront: { roll: 0.5, shoulder: 32, apron: 58,  hills: 155, from: 145, to: 785 },
  rural:      { roll: 2.2, shoulder: 28, apron: 40,  hills: 176, from: 118, to: 830 },
  forest:     { roll: 2.6, shoulder: 35, apron: 33,  hills: 202, from: 105, to: 800 },
  desert:     { roll: 1.6, shoulder: 28, apron: 62,  hills: 172, from: 160, to: 865 },
  hillside:   { roll: 1,   shoulder: 26, apron: 45,  hills: 155, from: 140, to: 840 },
};
/** Metres from open water over which hills rise to their full height. */
const FORESHORE = 280, STRIDE = 32;

/**
 * The land of a lot: level on the lot and along its street, or lying as its file says; rolling beyond, hills toward the horizon. Pools, ponds,
 * cellars, the street and open water are dug out of it.
 */
export function lotHeight(plan: Pick<LotPlan, 'seed' | 'w' | 'd' | 'grade' | 'street' | 'context' | 'cuts' | 'land'>, country: Country | null = countryOf(plan)): (x: number, z: number) => number {
  const { grade, w, d, street, context } = plan, seed = Math.round(w * 7 + d * 13), { roll, shoulder, apron, hills, from, to } = RELIEF[context], broad = new PlaneNoise(seed + 5), fine = new PlaneNoise(seed + 11), front = (street === 'S' || street === 'N' ? d : w) / 2, out = street ? OUT[street] : OUT.none;
  // Preserve garden-scale variation. Broader folds follow the place rather
  // than the size of the plot (neighbouring streets need not all look alike).
  const folds = new PlaneNoise(plan.seed);
  const foothills = (x: number, z: number): number => {
    const bend = folds.value(x / 155, z / 155) - 0.5;
    const spine = ridge(folds.value(x / 114 + bend, z / 152 - bend), 0.13);
    const hollow = folds.value((x + z) / 64, (z - x) / 92);
    const shoulder = spine * spine * (0.46 + 0.54 * hollow);
    // Soft benches and a sharper cap in dry country.
    return context === 'desert' ? shoulder * 0.54 + ease(0.44, 0.62, shoulder) * 0.46 : shoulder;
  };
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
  /** The hills around a level lot. */
  const relief = (x: number, z: number, y: number): number => {
    const lot = Math.hypot(Math.max(Math.abs(x) - w / 2, 0), Math.max(Math.abs(z) - d / 2, 0)), beyond = street ? x * out[0] + z * out[1] - front : -Infinity, along = Math.abs(x * out[1] + z * out[0]), road = street ? Math.max(-beyond, beyond - STREET_LEVEL, along - STREET_REACH, 0) : Infinity, clear = Math.min(lot, road);
    if (clear > 3) {
      const far = Math.hypot(x, z);
      y += (fine.fbm(x / 38, z / 38, 3) - 0.5) * 2 * roll * ease(3, 45, clear);
      if (far > apron && clear > 28) {
        const dry = inland(x, z);
        const rise = ease(apron, apron + 96, far) * (1 - ease(245, 545, far));
        // Keep the far bank low enough to meet the water, with a second
        // ridgeline behind it. Both masks go to zero on the road.
        if (rise > 0) y += shoulder * rise * ease(28, 94, clear) * Math.sqrt(dry) * foothills(x, z);
        if (far > from) {
          const massif = context === 'desert' ? mesas(x, z) : ranges(x, z);
          const saddle = 0.64 + 0.65 * folds.value(x / 280 + 2.3, z / 280);
          // Cut branching gullies into the far ridge. Keep the coarse
          // silhouette, concentrating relief along the spurs. The fold
          // bends with the hillside so the channels do not form a grid.
          let relief = 1;
          if (far > 305) {
            const course = x + 104*folds.value(x/238, z/224);
            const side = z - course*0.31 + 52*folds.value(x/117, z/108);
            const gully = ridge(fine.value(course/94, side/157), 0.06);
            const shoulder = ridge(folds.value(course/190, side/249), 0.09);
            const cut = context === 'desert' ? 0.17 : 0.31;
            relief += ease(305, 565, far) * (0.36*shoulder*shoulder - cut*Math.pow(gully, 4));
          }
          y += hills * ease(from, to, far) * massif * saddle * relief * ease(0, 152, road) * dry;
        }
      }
      // On a hillside the ground climbs from behind the lot.
      if (context === 'hillside') { const behind = street ? -beyond - 2 * front - 4 : -z - d / 2 - 4; if (behind > 0) y += 26 * ease(0, 64, behind) * (0.85 + 0.4 * broad.fbm(x / 70, z / 70, 2)) + Math.max(0, behind - 40) * 0.16; }
    }
    return y;
  };
  // How deep a place lies inside a cut counts only where its bank reaches inward.
  const cuts = reaching(plan.cuts.map((cut) => { const wide = Math.abs(cut.bank); return { ...cut, ...boundsOf(cut.outline, Math.max(0, cut.bank) + 0.01), edge: plan.land ? new OutlineField(cut.outline, wide + 0.01, NEARBY, cut.bank >= 0) : new OutlineField(cut.outline, wide + 0.01, undefined, cut.bank >= 0) }; }), NEARBY);
  const lies = plan.land ? landHeight(plan, country?.ground) : null;
  return (x, z) => {
    let y = lies ? lies(x, z) : grade;
    if (!country) y = relief(x, z, y);
    const near = cuts(x, z);
    for (let k = 0; k < near.length; k++) {
      const { edge, y: low, fall, bank, west, east, north, south } = near[k]!;
      if (x < west || x > east || z < north || z > south) continue;
      const bed = fall ? low + fall[0] * x + fall[1] * z : low;
      if (bed >= y) continue;
      const wide = Math.abs(bank), s = edge.at(x, z) + (bank < 0 ? wide : 0);
      // Beside a straight cut the ground keeps its height up to the very edge.
      if (s <= 0 && (wide > 0 || s < -0.002)) y = bed; else if (s < wide) y = Math.min(y, bed + (y - bed) * ease(0, wide, s));
    }
    return y;
  };
}

/** Metres from open water within which no tree of the country stands. */
const SHORE = 6;
/** Woods beyond a lot: how dense they are at a point, 0 to 1, with none near it, on its street or by the water, and whether single trees may stand there. A city has none and a desert neither. */
export function woodland(plan: Pick<LotPlan, 'seed' | 'w' | 'd' | 'street' | 'context' | 'cuts' | 'grade' | 'land'>): { density(x: number, z: number): number; open(x: number, z: number): boolean } {
  const { w, d, street, context, cuts } = plan, country = countryOf(plan);
  if (country) {
    const { density, open } = countryWoods(country, lotHeight(plan), Math.hypot(w, d) / 2), sunk = cuts.filter((c) => c.water).map((c) => new OutlineField(c.outline, SHORE)), dry = (x: number, z: number): boolean => sunk.every((o) => o.at(x, z) >= SHORE - 0.01);
    return { density: (x, z) => { const v = density(x, z); return v > 0 && dry(x, z) ? v : 0; }, open: (x, z) => open(x, z) && dry(x, z) };
  }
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

/** The woods of a country that has a shape. */
function countryWoods({ made, level, river, road, woods, clears, free, treeless }: Country, ground: (x: number, z: number) => number, half: number): ReturnType<typeof woodland> {
  const STEP = 5, slope = (x: number, z: number, y: number): [number, number] => [(ground(x + STEP, z) - y) / STEP, (ground(x, z + STEP) - y) / STEP];
  return {
    density: (x, z) => { if (treeless(x, z)) return 0; const y = ground(x, z); return woods(x, z, y, ...slope(x, z, y)); },
    open: (x, z) => {
      if (made.kind === 'canyon' || Math.hypot(x, z) < half + 34 || road(x, z) < 30 || !free(x, z)) return false;
      const y = ground(x, z);
      return clears(x, z, y, 8) && (level === null || y > level + 0.8) && (!river || Math.abs(river(x, z)) > 14) && Math.hypot(...slope(x, z, y)) < 0.6;
    },
  };
}
