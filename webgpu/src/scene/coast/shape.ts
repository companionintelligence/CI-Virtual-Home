import { PlaneNoise } from '../noise';
import type { HillsidePlan } from '../plan';
import type { Rect } from '../schema/HomeSpec';

/** A stretch of the shore that stands out to sea, or with a negative `reach` a bay cut into the land. */
export interface Cape { /** Metres east of the home. */ at: number; reach: number; /** Half its width at half its reach. */ width: number; /** Height of its cliffs. */ height: number }
/** A shore running west to east with the sea to its south. */
export interface CoastPlan { /** Metres from the home to the edge of the cliffs below it. */ shore: number; capes: Cape[] }

export const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const distance = (r: Rect, x: number, z: number): number => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.z - z, 0, z - r.z - r.d));

/** A drive or a path, by the line along its middle. */
export interface Way { line: readonly (readonly [number, number])[]; width: number }
/** Metres from a place to the edge of a way; negative on it. */
export const beside = ({ line, width }: Way, x: number, z: number): number => {
  let least = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1]!, [bx, bz] = line[i]!, dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    least = Math.min(least, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return least - width / 2;
};

/** How far the coast is worked out on either side of the home, and the spacing of the tables that hold it. */
export const COAST_REACH = 1400;
const STEP = 2, COUNT = COAST_REACH * 2 / STEP + 1;

export interface Coast {
  readonly seaLevel: number;
  /** z of the cliffs' upper edge. */ rim(x: number): number;
  /** dz/dx of the edge, without its smallest bends. */ lean(x: number): number;
  /** Height of the edge over the sea. */ cliff(x: number): number;
  /** 1 in a bay with a beach, 0 at the rocky end of a cape. */ cove(x: number): number;
  /** Metres from the edge to the foot of the cliff, and from there to the water. */ run(x: number): number; beach(x: number): number;
  /** Metres to the edge, square to it; negative beyond it. */ inland(x: number, z: number): number;
  /** Height of the hill, as if it went on level past its edge. */ land(x: number, z: number): number;
  /** Height of the ground as it is: hill, cliff, beach and the bed of the sea. */ ground(x: number, z: number): number;
}

/** Height of the top of a beach over the water. */
export const BERM = 2.4;

const known = new WeakMap<HillsidePlan, Coast>();
/** The shape of the land around a home on a hillside above the sea. */
export function coastOf(plan: HillsidePlan): Coast {
  const made = known.get(plan) ?? shape(plan);
  known.set(plan, made);
  return made;
}

function shape({ seed, slope, seaLevel, hills, brow, level, paved, pads, dug, coast: { shore, capes } }: HillsidePlan): Coast {
  const noise = new PlaneNoise(seed), odd = new PlaneNoise(seed + 71), around = [...level, ...paved.map((p) => p.rect)];
  const swell = (c: Cape, x: number): number => Math.exp(-Math.LN2 * Math.pow(Math.abs((x - c.at) / c.width), 1.7));
  /** Where the level ground around the home ends, at any x. */
  const ledge = (x: number): number => {
    const i = brow.findIndex((p) => p[0] >= x);
    if (i <= 0) return brow[i < 0 ? brow.length - 1 : 0]![1];
    const [x0, z0] = brow[i - 1]!, [x1, z1] = brow[i]!;
    return mix(z0, z1, smooth(x0, x1, x));
  };
  const natural = (x: number, z: number): number => {
    const south = Math.max(0, z - ledge(x)), eased = smooth(0, 14, south), north = Math.max(0, -z - 9);
    return -0.18 - south * mix(0.35, 1, eased) * slope + north * 0.09 * smooth(0, 30, north);
  };

  const rims = new Float32Array(COUNT), leans = new Float32Array(COUNT), cliffs = new Float32Array(COUNT), coves = new Float32Array(COUNT), base = natural(0, shore) - seaLevel;
  for (let i = 0; i < COUNT; i++) {
    const x = i * STEP - COAST_REACH, far = smooth(30, 220, Math.abs(x)), out = capes.reduce((sum, c) => sum + c.reach * swell(c, x), 0);
    rims[i] = shore + out + (noise.fbm(x / 150, 3.7, 3) - 0.5) * 60 * far + (noise.fbm(x / 34, 9.1, 3) - 0.5) * mix(9, 22, far);
    cliffs[i] = Math.max(4, base + capes.reduce((sum, c) => sum + (c.height - base) * Math.pow(swell(c, x), 0.6), 0) + (noise.fbm(x / 64, 21.3, 3) - 0.5) * 12);
    coves[i] = smooth(16, -10, out + (noise.fbm(x / 90, 33.9, 2) - 0.5) * 46);
  }
  for (let i = 0; i < COUNT; i++) { const a = Math.max(0, i - 5), b = Math.min(COUNT - 1, i + 5); leans[i] = (rims[b]! - rims[a]!) / ((b - a) * STEP); }
  // Seen from far inland, only the broad course of the shore tells how near it is.
  const courses = new Float32Array(COUNT), bends = new Float32Array(COUNT), broad = Math.round(75 / STEP);
  for (let i = 0; i < COUNT; i++) { let sum = 0, many = 0; for (let k = -broad; k <= broad; k += 3) { const w = 1 + Math.cos(k / broad * Math.PI); sum += rims[Math.min(COUNT - 1, Math.max(0, i + k))]! * w; many += w; } courses[i] = sum / many; }
  for (let i = 0; i < COUNT; i++) { const a = Math.max(0, i - broad), b = Math.min(COUNT - 1, i + broad); bends[i] = (courses[b]! - courses[a]!) / ((b - a) * STEP); }
  const read = (table: Float32Array) => (x: number): number => { const at = Math.min(COUNT - 1.001, Math.max(0, (x + COAST_REACH) / STEP)), i = Math.floor(at); return mix(table[i]!, table[i + 1]!, at - i); };
  const rim = read(rims), lean = read(leans), course = read(courses), bend = read(bends), cliff = read(cliffs), cove = read(coves), run = (x: number): number => 2.5 + cliff(x) * 0.42, beach = (x: number): number => mix(5, 21, cove(x));
  const inland = (x: number, z: number): number => (rim(x) - z) / Math.hypot(1, lean(x));

  const land = (x: number, z: number): number => {
    const near = around.reduce((least, r) => Math.min(least, distance(r, x, z)), Infinity), wild = smooth(48, 170, near);
    let y = 0;
    if (wild < 1) y = natural(x, z) + ((noise.fbm(x / 9, z / 9, 3) - 0.5) * 1.1 + (odd.fbm(x / 31, z / 31, 2) - 0.5) * 3) * smooth(4, 26, near);
    if (wild > 0) {
      // Spurs run down to the water with ravines between them, and the hills behind them grow with the distance from the home.
      const in_ = Math.max(0, mix(inland(x, z), (course(x) - z) / Math.hypot(1, bend(x)), smooth(15, 110, inland(x, z)))), foot = seaLevel + cliff(x), side = smooth(220, 900, Math.abs(x)), top = hills * (1 + 2.6 * side) * (0.62 + 0.76 * noise.fbm(x / 390 + 5, z / 390, 2)), relief = Math.max(18, top - foot);
      const spur = Math.abs(noise.fbm(x / 120 + z / 900, z / 420 + 11, 3) - 0.5) * 2, cut = (1 - smooth(0, 0.42, spur)) * Math.min(34, 2.5 + in_ * 0.17);
      const range = foot + relief * (1 - Math.exp(-0.4 * in_ / relief)) - cut + (odd.fbm(x / 46, z / 46, 4) - 0.5) * Math.min(16, 3 + in_ * 0.06);
      y = mix(y, range, wild);
    }
    return y;
  };

  const ground = (x: number, z: number): number => {
    const out = -inland(x, z);
    let y = land(x, z);
    if (out > 0) {
      const over = run(x), sand = beach(x), foot = seaLevel + BERM;
      y = out < over ? mix(y, Math.min(y, foot), Math.pow(out / over, 1.3)) : out < over + sand ? foot - (BERM + 0.45) * (out - over) / sand : Math.max(seaLevel - 14, seaLevel - 0.45 - (out - over - sand) * 0.075);
    }
    for (const { rect, y: at, soft } of pads) { const d = distance(rect, x, z); if (d < soft) y = mix(at, y, smooth(0, soft, d)); }
    for (const { rect, y: limit } of dug) { const d = distance(rect, x, z); if (d < 1.2) y = Math.min(y, limit + smooth(0.05, 1.2, d) * 0.45); }
    return y;
  };
  return { seaLevel, rim, lean, cliff, cove, run, beach, inland, land, ground };
}
