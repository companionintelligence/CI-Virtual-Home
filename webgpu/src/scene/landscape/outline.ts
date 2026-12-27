import type { Vec2 } from '../geometry/MeshBuilder';

/** Whether a point lies inside a closed outline of [x, z] corners. */
export function insideOutline(outline: readonly Vec2[], x: number, z: number): boolean {
  const count = outline.length;
  if (count === 0) return false;
  let inside = false, last = outline[count - 1]!, over = last[1] > z;
  // Asked for by the hundred thousand: each corner is looked at once, and carried on to the next edge.
  for (let i = 0; i < count; i++) {
    const p = outline[i]!, is = p[1] > z;
    if (is !== over) { over = is; if (x < (last[0] - p[0]) * (z - p[1]) / (last[1] - p[1]) + p[0]) inside = !inside; }
    last = p;
  }
  return inside;
}

/** A square this much larger than that of the nearest distance so far belongs to a longer one, however either was rounded: its root need not be drawn. */
const SURELY = 1 + 1e-12;
/** Metres to a closed outline, negative inside. */
export function distanceToOutline(outline: readonly Vec2[], x: number, z: number): number {
  const count = outline.length;
  let nearest = Infinity, least = Infinity, last = outline[count - 1]!;
  for (let i = 0; i < count; i++) {
    const p = outline[i]!, ax = last[0], az = last[1], dx = p[0] - ax, dz = p[1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), ex = x - ax - dx * t, ez = z - az - dz * t;
    last = p;
    if (ex * ex + ez * ez > least) continue;
    nearest = Math.min(nearest, Math.hypot(ex, ez)); least = nearest * nearest * SURELY;
  }
  return insideOutline(outline, x, z) ? -nearest : nearest;
}

/** A square of an outline's surroundings. `edges` holds those within reach, eight numbers each: both ends, the step between them, the square of its length, and 1 where the middle of the square lies to its right. */
interface Cell { key: number; edges: Float64Array; /** Its middle, or a point beside it, and whether that lies inside. */ x: number; z: number; inside: boolean }
const NUMBERS = 8;
/** Metres that an outline keeps from a cell which is to lie inside it as a whole. */
const ASIDE = 0.01;
/** Distances to one outline for many points: exact up to `reach` metres from its edge, and past that only the side a point lies on. */
export class OutlineField {
  private readonly cells = new Map<number, Cell>();
  /** The square asked for last: the next point mostly lies in it as well. */
  private last: Cell | null = null;
  /** `size` is that of its cells: small ones are worth it where one outline is asked for again and again, and change no distance. With `outside`, nobody asks how deep inside a place lies, only that it does. */
  constructor(private readonly outline: readonly Vec2[], private readonly reach: number, private readonly size = Math.max(24, reach * 2), private readonly outside = false) {}

  /** Metres to the outline, negative inside it; infinite out of reach, and with `outside` in any cell that lies inside as a whole. */
  at(x: number, z: number): number {
    const { size } = this, i = Math.floor(x / size), j = Math.floor(z / size), key = i * 65536 + j;
    let cell = this.last;
    if (cell === null || cell.key !== key) cell = this.last = this.cells.get(key) ?? this.open(key, i, j);
    const { edges } = cell, count = edges.length, mx = cell.x - x, mz = cell.z - z;
    let { inside } = cell, least = Infinity, again = false, nx = 0, nz = 0;
    for (let k = 0; k < count; k += NUMBERS) {
      const px = x - edges[k]!, pz = z - edges[k + 1]!, dx = edges[k + 4]!, dz = edges[k + 5]!, t = Math.min(1, Math.max(0, (px * dx + pz * dz) / edges[k + 6]!)), ex = px - dx * t, ez = pz - dz * t, square = ex * ex + ez * ez;
      if (square < least) { again = least <= square * SURELY; least = square; nx = ex; nz = ez; } else if (square <= least * SURELY) again = true;
      // An edge between the point and the middle of its cell parts inside from outside.
      if (pz * mx - px * mz > 0 !== (edges[k + 2]! - x) * mz - (edges[k + 3]! - z) * mx > 0 && px * dz - pz * dx > 0 !== edges[k + 7]! > 0) inside = !inside;
    }
    let nearest = count === 0 ? Infinity : Math.hypot(nx, nz);
    // At a corner two edges are equally far: of what rounding leaves of their distances the shorter counts.
    if (again) for (let k = 0; k < count; k += NUMBERS) {
      const px = x - edges[k]!, pz = z - edges[k + 1]!, dx = edges[k + 4]!, dz = edges[k + 5]!, t = Math.min(1, Math.max(0, (px * dx + pz * dz) / edges[k + 6]!)), ex = px - dx * t, ez = pz - dz * t;
      if (ex * ex + ez * ez <= least * SURELY) nearest = Math.min(nearest, Math.hypot(ex, ez));
    }
    if (nearest > this.reach) nearest = Infinity;
    return inside ? -nearest : nearest;
  }

  private open(key: number, i: number, j: number): Cell {
    const { outline, reach, size } = this, x0 = i * size, x1 = x0 + size, z0 = j * size, z1 = z0 + size, edges: number[] = [], x = (i + 0.5071) * size, z = (j + 0.4937) * size, inside = insideOutline(outline, x, z);
    let whole = true;
    outline.forEach((p, k) => {
      const q = outline[(k + 1) % outline.length]!, dx = q[0] - p[0], dz = q[1] - p[1], west = Math.min(p[0], q[0]), east = Math.max(p[0], q[0]), north = Math.min(p[1], q[1]), south = Math.max(p[1], q[1]);
      if (!(west <= x1 + reach && east >= x0 - reach && north <= z1 + reach && south >= z0 - reach)) return;
      if (west <= x1 + ASIDE && east >= x0 - ASIDE && north <= z1 + ASIDE && south >= z0 - ASIDE) whole = false;
      edges.push(p[0], p[1], q[0], q[1], dx, dz, dx * dx + dz * dz || 1, (x - p[0]) * dz - (z - p[1]) * dx > 0 ? 1 : 0);
    });
    const cell = { key, edges: Float64Array.from(this.outside && whole && inside ? [] : edges), x, z, inside };
    this.cells.set(key, cell);
    return cell;
  }
}

/** Metres within which something lies on the ground. */
export interface Bounds { west: number; east: number; north: number; south: number }
export const boundsOf = (outline: readonly Vec2[], over: number): Bounds => ({ west: Math.min(...outline.map((p) => p[0])) - over, east: Math.max(...outline.map((p) => p[0])) + over, north: Math.min(...outline.map((p) => p[1])) - over, south: Math.max(...outline.map((p) => p[1])) + over });
/** Which of many things may lie at a place, in their order. Most places have none: which ones reach into a square of the ground is found out once, `size` metres across. */
export function reaching<T extends Bounds>(all: readonly T[], size: number): (x: number, z: number) => readonly T[] {
  const squares = new Map<number, readonly T[]>(), none: readonly T[] = [], west = Math.min(...all.map((p) => p.west)), east = Math.max(...all.map((p) => p.east)), north = Math.min(...all.map((p) => p.north)), south = Math.max(...all.map((p) => p.south));
  let last = NaN, own = none;
  return (x, z) => {
    if (!(x >= west && x <= east && z >= north && z <= south)) return none;
    const i = Math.floor(x / size), j = Math.floor(z / size), key = i * 65536 + j;
    if (key === last) return own;
    last = key;
    const known = squares.get(key);
    if (known) return own = known;
    squares.set(key, own = all.filter((p) => p.west <= (i + 1) * size && p.east >= i * size && p.north <= (j + 1) * size && p.south >= j * size));
    return own;
  };
}

export const outlineArea = (outline: readonly Vec2[]): number => outline.reduce((sum, p, i) => { const q = outline[(i + 1) % outline.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
export const outlineOf = (r: { x: number; z: number; w: number; d: number }): Vec2[] => [[r.x, r.z], [r.x + r.w, r.z], [r.x + r.w, r.z + r.d], [r.x, r.z + r.d]];
