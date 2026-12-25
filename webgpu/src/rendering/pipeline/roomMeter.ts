import type { Aabb, Vec3 } from '../../scene/geometry/MeshBuilder';

/** Directions a room is measured in from its middle; each has the same share of what lies around. */
export const CELLS = 64;
/** Turn between one direction and the next, which spreads them evenly. */
export const GOLDEN = 2.399963;
/** Cosines of the angles off the line of sight where things start to count less, and where they hardly count. */
const MIDDLE = 0.87, MARGIN = 0.5;
/** What everything behind the viewer still counts, and how close a wall may come, squared metres. */
const BEHIND = 0.04, CLOSE = 0.25;

export function cellDirection(i: number): Vec3 {
  const y = 1 - (i + 0.5) * 2 / CELLS, flat = Math.sqrt(1 - y * y), turn = i * GOLDEN;
  return [flat * Math.cos(turn), y, flat * Math.sin(turn)];
}

/**
 * How bright a room looks from any place in it. Its probe measures it from the middle only, so each direction it looked in stands for the patch of wall, floor or window it met;
 * from elsewhere that patch is seen at another angle and size.
 */
export class RoomMeter {
  private readonly points = new Float32Array(CELLS * 3);
  private readonly areas = new Float32Array(CELLS);
  private readonly axes = new Uint8Array(CELLS);

  constructor(private readonly box: Aabb, middle: Vec3) {
    for (let i = 0; i < CELLS; i++) {
      const d = cellDirection(i);
      let far = Infinity, axis = 0;
      for (let k = 0; k < 3; k++) { const t = ((d[k]! > 0 ? box.max[k]! : box.min[k]!) - middle[k]!) / (d[k]! || 1e-9); if (t < far) { far = t; axis = k; } }
      far = Math.max(far, 0.1);
      for (let k = 0; k < 3; k++) this.points[i * 3 + k] = middle[k]! + d[k]! * far;
      this.areas[i] = far * far / Math.max(Math.abs(d[axis]!), 1e-3);
      this.axes[i] = axis;
    }
  }

  /** The mean of what was measured, `values` holding one per direction: as seen by an eye that looks `toward` something, by one that looks all around, or from the middle. */
  mean(values: ArrayLike<number>, eye: Vec3 | null = null, toward: Vec3 | null = null): number {
    let sum = 0, total = 0;
    // Walls are kept at arm's length, or the nearest patch would be all that counts.
    const at = eye && ([0, 1, 2].map((k) => { const lo = this.box.min[k]! + 0.3, hi = this.box.max[k]! - 0.3; return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, eye[k]!)); }) as unknown as Vec3);
    for (let i = 0; i < CELLS; i++) {
      let weight = 1;
      if (at) {
        const x = this.points[i * 3]! - at[0], y = this.points[i * 3 + 1]! - at[1], z = this.points[i * 3 + 2]! - at[2], far2 = Math.max(CLOSE, x * x + y * y + z * z), far = Math.sqrt(far2);
        weight = this.areas[i]! * Math.abs([x, y, z][this.axes[i]!]!) / far / far2;
        if (toward) { const t = Math.min(1, Math.max(0, ((x * toward[0] + y * toward[1] + z * toward[2]) / far - MARGIN) / (MIDDLE - MARGIN))); weight *= BEHIND + t * t * (3 - 2 * t); }
      }
      sum += values[i]! * weight; total += weight;
    }
    return sum / Math.max(total, 1e-9);
  }
}
