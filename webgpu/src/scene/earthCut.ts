import type { HomeCut } from './OpenHome';
import type { Rect } from './schema/HomeSpec';
import { insideOutline } from './landscape/outline';
import type { GroundCut } from './plan';
import type { Storey } from './walls';

/** Metres between the places at which the cut is worked out. */
const CELL = 0.25;
/** Metres under the floor of a storey to which the hill before its rooms is taken away. */
const UNDER = 0.12;
/** How steeply the cut rises away from the rooms, as metres up for each metre out, and metres that it goes out at most. */
const RISE = 0.5, WIDEST = 9;
/** Metres from the middle of an outside wall to its outer face, up to which the hill is dug away for the storey itself. */
const WALL = 0.23;
/** Metres under a storey at which its ground still belongs to the cut: a storey that was dug into the hill lies over a hole. */
const HOLE = 0.6;
/** Metres of earth, more or less, that are told apart: past that it only counts that there is some. */
export const TOLD = 0.3;
/** Metres past the end of the cut to which nothing stays that stood on the ground, so that no garden wall is left there with half its stones. */
const BESIDE = 0.4;
/** Metres of earth that may be taken from under something before it has lost its ground: a patio level with the floor stays, although the cut runs a little lower along the wall. */
const SHAVED = 0.12;
/** What lies less deep under the hill than this is not worth a cut. */
const LEAST = 0.2;

/** How far a home is open: its south, east, north and west side, from 0 to 1, the highest storey on show, and the plane that cuts it with the way it cuts. */
export interface Opening { sides: readonly [number, number, number, number]; top: number; plane?: { axis: HomeCut['axis']; at: number; flip: boolean } | null }

/**
 * The hill around the rooms of a home that is opened. A storey that lies in the hill can only be looked into where the earth before it is gone, so it is cut away as in the
 * model of an architect: down to the floor before the rooms, and rising from there until it meets the ground as it lies. On the sides that stay closed nothing is taken, and
 * neither is what a plane leaves standing: there the earth ends upright, like the home beside it.
 */
export class EarthCut {
  /** North-west corner of the grid, metres between its places each way, and how many there are. */
  readonly x0: number; readonly z0: number; readonly dx: number; readonly dz: number; readonly columns: number; readonly rows: number;
  /** Heights of the ground as it lies, and of what is left of it. */
  readonly tops: Float32Array;
  readonly left: Float32Array;
  /** Metres of earth taken away at each place, up to `TOLD`; below 0 where none is. */
  readonly taken: Float32Array;
  /** 1 where the land itself has a hole, under a garden stair for example: what stood in it may be gone. */
  readonly open: Uint8Array;
  /** 1 where so much earth is taken that nothing stands there any more. */
  private readonly bare: Uint8Array;
  /** Counts the cuts there have been. */
  revision = 0;
  private known = '';

  private constructor(private readonly parts: readonly { storey: number; base: number; x0: number; z0: number; x1: number; z1: number }[], { x, z, w, d }: Rect, private readonly ground: (x: number, z: number) => number, holes: readonly GroundCut[]) {
    this.x0 = x; this.z0 = z; this.columns = Math.max(2, Math.ceil(w / CELL) + 1); this.rows = Math.max(2, Math.ceil(d / CELL) + 1);
    this.dx = w / (this.columns - 1); this.dz = d / (this.rows - 1);
    const count = this.columns * this.rows;
    this.tops = new Float32Array(count); this.left = new Float32Array(count); this.taken = new Float32Array(count); this.open = new Uint8Array(count); this.bare = new Uint8Array(count);
    for (let j = 0, i = 0; j < this.rows; j++) for (let k = 0; k < this.columns; k++, i++) {
      const px = x + k * this.dx, pz = z + j * this.dz;
      this.tops[i] = ground(px, pz);
      if (holes.some(({ outline }) => insideOutline(outline, px, pz))) this.open[i] = 1;
    }
  }

  /** The cut that a home needs on its lot, or null where no storey lies in the hill. */
  static of(storeys: readonly Storey[], lot: Rect, ground: (x: number, z: number) => number, cuts: readonly GroundCut[] = []): EarthCut | null {
    const parts = storeys.flatMap(({ floor, outline }, storey) => outline.map((r) => ({ storey, base: floor - UNDER, x0: r.x - WALL, z0: r.z - WALL, x1: r.x + r.w + WALL, z1: r.z + r.d + WALL })));
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const p of parts) for (let z = Math.max(lot.z, p.z0 - WIDEST); z <= Math.min(lot.z + lot.d, p.z1 + WIDEST); z += CELL * 2) for (let x = Math.max(lot.x, p.x0 - WIDEST); x <= Math.min(lot.x + lot.w, p.x1 + WIDEST); x += CELL * 2) {
      const out = Math.max(p.x0 - x, x - p.x1, p.z0 - z, z - p.z1, 0);
      if (ground(x, z) - p.base - out * RISE > LEAST) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    }
    if (x0 > x1) return null;
    // The land may have a hole under garden steps. They go as a whole, so all of it belongs to the cut that takes them.
    const holes = cuts.filter(({ bank, water }) => bank === 0 && !water);
    for (const { outline } of holes) {
      const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]), [w, e, n, s] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
      if (w < x1 && e > x0 && n < z1 && s > z0) { x0 = Math.min(x0, w); x1 = Math.max(x1, e); z0 = Math.min(z0, n); z1 = Math.max(z1, s); }
    }
    // All rooms belong to it, so that a plane finds the earth beside each of them, and nothing past the lot: that is not the home's to dig.
    for (const p of parts) { x0 = Math.min(x0, p.x0); x1 = Math.max(x1, p.x1); z0 = Math.min(z0, p.z0); z1 = Math.max(z1, p.z1); }
    x0 = Math.max(lot.x, x0 - 1); z0 = Math.max(lot.z, z0 - 1); x1 = Math.min(lot.x + lot.w, x1 + 1); z1 = Math.min(lot.z + lot.d, z1 + 1);
    return new EarthCut(parts, { x: x0, z: z0, w: x1 - x0, d: z1 - z0 }, ground, holes);
  }

  get x1(): number { return this.x0 + this.dx * (this.columns - 1); }
  get z1(): number { return this.z0 + this.dz * (this.rows - 1); }

  /** Works the cut out anew. Returns whether it is another one than before. */
  dig(opening: Opening): boolean {
    const { sides, top, plane } = opening, now = [...sides.map((s) => s.toFixed(3)), top, plane ? `${plane.axis}${plane.at.toFixed(3)}${plane.flip}` : ''].join();
    if (now === this.known) return false;
    this.known = now;
    this.revision++;
    for (let j = 0, i = 0; j < this.rows; j++) for (let k = 0; k < this.columns; k++, i++) {
      const high = this.tops[i]!, { y, inside } = this.floor(this.x0 + k * this.dx, this.z0 + j * this.dz, opening);
      // Under the rooms the land may have a hole. The cut closes it.
      const hole = inside && high > y - HOLE;
      this.left[i] = Math.min(y, high);
      this.taken[i] = hole ? TOLD : Math.min(TOLD, Math.max(-TOLD, high - y));
      this.bare[i] = high - y > SHAVED ? 1 : 0;
    }
    return true;
  }

  /** The height of the ground at a place while the home is open so far: cut, or as it lies. */
  at(x: number, z: number, opening: Opening): number {
    const high = this.ground(x, z);
    return x < this.x0 || z < this.z0 || x > this.x1 || z > this.z1 || !beyond(opening, x, z) ? high : Math.min(high, this.floor(x, z, opening).y);
  }

  /** Whether something that stands at a place has lost the ground under it, or stands so close to where that ends that it would be cut in two. */
  gone(x: number, z: number, opening: Opening, beside = BESIDE): boolean {
    if (x < this.x0 || z < this.z0 || x > this.x1 || z > this.z1 || !beyond(opening, x, z)) return false;
    const near = (px: number, pz: number): boolean => { const k = Math.round((px - this.x0) / this.dx), j = Math.round((pz - this.z0) / this.dz); return k >= 0 && j >= 0 && k < this.columns && j < this.rows && this.bare[j * this.columns + k]! > 0; };
    return near(x, z) || (beside > 0 && (near(x - beside, z) || near(x + beside, z) || near(x, z - beside) || near(x, z + beside)));
  }

  /** How high the cut is at a place, whatever the ground there, and whether that is under the rooms. A plane that goes across x or z is not looked at. */
  floor(x: number, z: number, { sides: [south, east, north, west], top, plane }: Opening): { y: number; inside: boolean } {
    const level = plane?.axis === 'y' ? plane.at : -Infinity;
    let y = Infinity, inside = false;
    for (const p of this.parts) {
      if (p.storey > top || p.base > level && level > -Infinity) continue;
      const s = z - p.z1, e = x - p.x1, n = p.z0 - z, w = p.x0 - x;
      if (s <= 0 && e <= 0 && n <= 0 && w <= 0) { inside = true; y = Math.min(y, p.base); continue; }
      // A side that is closed has its earth right behind the wall. A level cut leaves the walls standing up to itself, and the earth outside with them.
      const up = Math.max(s > 0 ? s / Math.max(1e-4, south) : 0, e > 0 ? e / Math.max(1e-4, east) : 0, n > 0 ? n / Math.max(1e-4, north) : 0, w > 0 ? w / Math.max(1e-4, west) : 0) * RISE;
      y = Math.min(y, Math.max(p.base, level) + up);
    }
    return { y, inside };
  }
}

/** Whether a place lies on the side of an upright plane that is gone; everywhere where none cuts. */
export function beyond({ plane }: Opening, x: number, z: number): boolean {
  if (!plane || plane.axis === 'y') return true;
  const v = plane.axis === 'x' ? x : z;
  return plane.flip ? v < plane.at : v > plane.at;
}
