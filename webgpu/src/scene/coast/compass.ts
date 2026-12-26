/** Metres around the home in which all land is drawn, whichever way one looks. */
export const NEAR = 64;
const SECTORS = 90, STEP = 2 * Math.PI / SECTORS;
/** Half the width of a triangle beyond NEAR as seen from the home, at most, in radians. */
const WIDE = 0.03;

/** Land in an order that lets each camera draw one stretch of it. */
export interface Compass {
  /** What lies near: the low triangles first, and where the high ones begin. */ near: Uint32Array<ArrayBuffer>; nearHigh: number;
  /** What lies beyond, sorted by its bearing from the home: twice over, so that a stretch may pass west, and then the high triangles alone in the same way. */ far: Uint32Array<ArrayBuffer>;
  /** Where each sector of the two rounds begins, among all triangles and among the high ones. */ all: Uint32Array; high: Uint32Array;
}

/** Sorts triangles; high ones reach over `low`. */
export function sortByBearing(positions: ArrayLike<number>, triangles: ArrayLike<number>, low: number): Compass {
  const near: number[] = [], nearHigh: number[] = [], sectors = Array.from({ length: SECTORS }, (): number[] => []), highs = Array.from({ length: SECTORS }, (): number[] => []);
  for (let t = 0; t < triangles.length; t += 3) {
    const corners = [triangles[t]!, triangles[t + 1]!, triangles[t + 2]!] as const, [xs, ys, zs] = [0, 1, 2].map((k) => corners.map((v) => positions[v * 3 + k]!)) as [number[], number[], number[]], raised = Math.max(...ys) >= low;
    if (corners.some((_, i) => Math.hypot(xs[i]!, zs[i]!) < NEAR)) { (raised ? nearHigh : near).push(...corners); continue; }
    const sector = Math.min(SECTORS - 1, Math.floor((Math.atan2(zs[0]! + zs[1]! + zs[2]!, xs[0]! + xs[1]! + xs[2]!) + Math.PI) / STEP));
    sectors[sector]!.push(...corners); if (raised) highs[sector]!.push(...corners);
  }
  const far = new Uint32Array(2 * [...sectors, ...highs].reduce((sum, s) => sum + s.length, 0));
  let at = 0;
  const rounds = (list: readonly number[][]): Uint32Array => { const starts = new Uint32Array(SECTORS * 2 + 1); for (let i = 0; i < SECTORS * 2; i++) { starts[i] = at; far.set(list[i % SECTORS]!, at); at += list[i % SECTORS]!.length; } starts[SECTORS * 2] = at; return starts; };
  return { near: new Uint32Array([...near, ...nearHigh]), nearHigh: near.length, far, all: rounds(sectors), high: rounds(highs) };
}

/** The first index and the number of indices that a camera needs of a round of sectors. `world` and `lens` are the elements of its two matrices. */
export function stretch(starts: Uint32Array, world: ArrayLike<number>, lens: ArrayLike<number>): readonly [number, number] {
  const whole = [starts[0]!, starts[SECTORS]! - starts[0]!] as const, off = Math.hypot(world[12]!, world[14]!);
  if (lens[11] !== -1 || off >= NEAR) return whole;
  const [left, right] = [-1, 1].map((s) => (s + lens[8]!) / lens[0]!) as [number, number], [bottom, top] = [-1, 1].map((s) => (s + lens[9]!) / lens[5]!) as [number, number];
  // Who sees the zenith or the ground below sees every bearing.
  for (const s of [-1, 1]) { const deep = -s * world[9]!, x = s * world[1]! / deep, y = s * world[5]! / deep; if (deep > 0 && x >= left && x <= right && y >= bottom && y <= top) return whole; }
  const ahead = Math.atan2(-world[10]!, -world[8]!);
  let from = 0, to = 0;
  for (const x of [left, right]) for (const y of [bottom, top]) {
    const turn = Math.atan2(x * world[2]! + y * world[6]! - world[10]!, x * world[0]! + y * world[4]! - world[8]!) - ahead, own = turn - 2 * Math.PI * Math.round(turn / (2 * Math.PI));
    from = Math.min(from, own); to = Math.max(to, own);
  }
  // Away from the middle of the home, land that is near is seen in another direction than from there.
  const slack = Math.asin(off / NEAR) + WIDE, first = Math.floor((ahead + from - slack + Math.PI) / STEP), count = Math.ceil((ahead + to + slack + Math.PI) / STEP) - first, sector = ((first % SECTORS) + SECTORS) % SECTORS;
  return count >= SECTORS ? whole : [starts[sector]!, starts[sector + count]! - starts[sector]!];
}
