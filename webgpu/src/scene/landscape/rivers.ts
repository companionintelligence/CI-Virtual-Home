import { runWater } from '../../wasm/fastRivers';
import { through } from '../../wasm/rivers';

/** What rivers are to make a land of. Places are in metres from the middle: `a` runs along the first axis of the grid, `b` along the second. */
export interface Ground {
  /** Metres from the middle to the edge. */ reach: number;
  /** How fast the land rises there against what water takes away, in metres: with twice as much, hills are twice as high. */ lift(a: number, b: number): number;
  /** Height at which the land is held: a valley's floor, the bed of a lake. Null where rivers are free to shape it. Without any the edge is held at 0. */ held(a: number, b: number): number | null;
  /** The steepest a slope may stand before it slides, in metres per metre. */ stands(a: number, b: number): number;
  /** How soft its forms are there: 0 for bare rock, 1 for deep soil. */ soft(a: number, b: number): number;
  seed: number;
}

/** Cells along one side, coarse to fine, how often water runs over each, and how often its soil creeps then. Valleys find their places on the coarse one; the finer ones branch them. */
const GRIDS = [[72, 32, 3], [144, 8, 6], [288, 3, 12]] as const;
/** A cell at the edge is 4.5 times larger than in the middle, where people stand: K = arcosh 4.5, and its sinh. Written out, as no browser rounds its own curves like another. */
const K = 2.1846437916051085, SPREAD = 4.3874821936960595;

/** Heights that rivers have shaped, on a grid whose cells grow outward. */
export class Relief {
  /** How steep each cell is, in metres per metre. */
  private steep: Float32Array | null = null;
  constructor(readonly n: number, readonly reach: number, readonly heights: Float32Array) {}

  /** Worked out when somebody asks: of the coarser grids nobody does. */
  private leaning(): Float32Array {
    const { n, reach, heights } = this, at = Array.from({ length: n }, (_, i) => placeOf(i, n, reach)), steep = new Float32Array(n * n);
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const o = j * n + i; steep[o] = Math.hypot((heights[o + 1]! - heights[o - 1]!) / (at[i + 1]! - at[i - 1]!), (heights[o + n]! - heights[o - n]!) / (at[j + 1]! - at[j - 1]!)); }
    return steep;
  }

  /** Where a place lies on the grid, in cells. */
  cell(v: number): number { return cellOf(v, this.n, this.reach); }
  at(a: number, b: number): number { return this.through(this.cell(a), this.cell(b)); }
  steepness(a: number, b: number): number { return this.even(this.steep ??= this.leaning(), this.cell(a), this.cell(b)); }

  /** Straight between the four corners of a cell. */
  private even(of: Float32Array, u: number, v: number): number {
    const { n } = this, i = Math.min(n - 2, Math.max(0, Math.floor(u))), j = Math.min(n - 2, Math.max(0, Math.floor(v))), s = Math.min(1, Math.max(0, u - i)), t = Math.min(1, Math.max(0, v - j)), o = j * n + i;
    return (of[o]! * (1 - s) + of[o + 1]! * s) * (1 - t) + (of[o + n]! * (1 - s) + of[o + n + 1]! * s) * t;
  }

  /** The height at a place that is given in cells: through the corners, without an edge at any of them. */
  through(u: number, v: number): number { return through(this.heights, this.n, u, v); }
}

/** Where the cells of a grid lie, in metres from its middle, and back. */
const placeOf = (i: number, n: number, reach: number): number => Math.sinh(K * (2 * i / (n - 1) - 1)) / SPREAD * reach;
const cellOf = (v: number, n: number, reach: number): number => { const t = v / reach * SPREAD; return (Math.log(t + Math.sqrt(t * t + 1)) / K + 1) / 2 * (n - 1); };

/**
 * Lets rivers shape a land: it rises everywhere, and water takes away more the more of it runs together, so valleys branch, spurs reach down
 * between them, and slopes too steep to stand slide. The order in which it is worked out, downstream first, is that of Braun and Willett (2013).
 */
export function shapedByRivers(ground: Ground): Relief {
  const { reach, seed } = ground, n = GRIDS[GRIDS.length - 1]![0];
  return new Relief(n, reach, runWater(GRIDS, seed, ({ n, at, wide, cells, held, h, rises, steep, soft }, before) => {
    for (let i = 0; i < n; i++) { at[i] = placeOf(i, n, reach); cells[i] = before ? cellOf(at[i]!, before, reach) : 0; }
    for (let i = 0; i < n; i++) wide[i] = (at[Math.min(n - 1, i + 1)]! - at[Math.max(0, i - 1)]!) / 2;
    for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) {
      const a = at[i]!, b = at[j]!, floor = ground.held(a, b);
      held[o] = floor === null ? 0 : 1;
      if (floor === null) { rises[o] = ground.lift(a, b); steep[o] = ground.stands(a, b); soft[o] = ground.soft(a, b); } else h[o] = floor;
    }
  }));
}
