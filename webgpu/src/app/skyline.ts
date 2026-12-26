import type { HomePlan } from '../scene/plan';

/** How high one has to stand, in degrees over the horizon, to see a storey of a home over what is around it: by storey, then by direction, in steps of `TURN` degrees from south toward east. */
export type Skyline = readonly (readonly number[])[];
export const TURN = 30;
const WAYS = 360 / TURN;
/** Metres from the middle of the home beyond which nothing hides it, how large a piece has to be to hide something, and how far the home's own eaves, balconies and porches reach. */
const FAR = 45, LARGE = 1.2, OWN = 2.2;
/** Metres over its floor from which on a room is worth seeing. */
const LOW = 1;
/** The width of a home in strips, and how many of them have to be in sight. */
const STRIPS = 16, SEEN = 12;

/** Looks around a home once for all the views from above. One sees past a tree, but not through a house. */
export function skylineOf({ batches, storeys }: Pick<HomePlan, 'batches' | 'storeys'>): Skyline {
  const own = storeys.flatMap((s) => s.outline), x0 = Math.min(...own.map((r) => r.x)) - OWN, x1 = Math.max(...own.map((r) => r.x + r.w)) + OWN, z0 = Math.min(...own.map((r) => r.z)) - OWN, z1 = Math.max(...own.map((r) => r.z + r.d)) + OWN;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, floors = storeys.map((s) => s.floor + LOW), least = floors[0]! + 1, corners: number[] = [];
  for (const { level, kind, positions: p, indices } of batches) {
    if (level !== -1 || kind !== 'surface') continue;
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i]! * 3, b = indices[i + 1]! * 3, c = indices[i + 2]! * 3;
      if (p[a + 1]! < least && p[b + 1]! < least && p[c + 1]! < least) continue;
      if (Math.max(Math.abs(p[a]! - p[b]!), Math.abs(p[b]! - p[c]!), Math.abs(p[c]! - p[a]!)) + Math.max(Math.abs(p[a + 2]! - p[b + 2]!), Math.abs(p[b + 2]! - p[c + 2]!), Math.abs(p[c + 2]! - p[a + 2]!)) < LARGE) continue;
      corners.push(p[a]!, p[a + 1]!, p[a + 2]!, p[b]!, p[b + 1]!, p[b + 2]!, p[c]!, p[c + 1]!, p[c + 2]!);
    }
  }
  const slopes = floors.map(() => new Float64Array(STRIPS)), rise = new Float64Array(floors.length), out = floors.map((): number[] => []);
  for (let way = 0; way < WAYS; way++) {
    const turn = way * TURN * Math.PI / 180, s = Math.sin(turn), c = Math.cos(turn), half = (Math.abs(c) * (x1 - x0) + Math.abs(s) * (z1 - z0)) / 2 - OWN;
    slopes.forEach((strips) => strips.fill(0));
    for (let i = 0; i < corners.length; i += 9) {
      let from = Infinity, to = -Infinity, hides = false;
      rise.fill(0);
      for (let n = i; n < i + 9; n += 3) {
        const x = corners[n]!, y = corners[n + 1]!, z = corners[n + 2]!, across = (x - cx) * c - (z - cz) * s, away = (x - cx) * s + (z - cz) * c;
        from = Math.min(from, across); to = Math.max(to, across);
        if (away < 1 || away > FAR || (x > x0 && x < x1 && z > z0 && z < z1)) continue;
        hides = true;
        for (let k = 0; k < floors.length; k++) rise[k] = Math.max(rise[k]!, (y - floors[k]!) / away);
      }
      if (!hides || from >= half || to <= -half) continue;
      const last = Math.min(STRIPS - 1, Math.floor((to + half) / (2 * half) * STRIPS));
      for (let n = Math.max(0, Math.floor((from + half) / (2 * half) * STRIPS)); n <= last; n++) for (let k = 0; k < floors.length; k++) slopes[k]![n] = Math.max(slopes[k]![n]!, rise[k]!);
    }
    slopes.forEach((strips, k) => { out[k]!.push(Math.round(Math.atan(strips.sort()[SEEN - 1]!) * 180 / Math.PI)); });
  }
  return out;
}

/** Degrees one has to look down at a storey from a direction, itself in degrees from south toward east. */
export const riseOf = (skyline: Skyline, storey: number, direction: number): number => skyline[storey]?.[((Math.round(direction / TURN) % WAYS) + WAYS) % WAYS] ?? 0;
