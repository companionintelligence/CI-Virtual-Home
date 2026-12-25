import type { Vec2 } from '../geometry/MeshBuilder';

/** Whether a point lies inside a closed outline of [x, z] corners. */
export function insideOutline(outline: readonly Vec2[], x: number, z: number): boolean {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, az] = outline[i]!, [bx, bz] = outline[j]!;
    if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
  }
  return inside;
}

/** Metres to a closed outline, negative inside. */
export function distanceToOutline(outline: readonly Vec2[], x: number, z: number): number {
  let nearest = Infinity;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, az] = outline[j]!, [bx, bz] = outline[i]!, dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    nearest = Math.min(nearest, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return insideOutline(outline, x, z) ? -nearest : nearest;
}

interface Cell { edges: readonly number[]; /** Its middle, or a point beside it, and whether that lies inside. */ x: number; z: number; inside: boolean }
/** Distances to one outline for many points: exact up to `reach` metres from its edge, and past that only the side a point lies on. */
export class OutlineField {
  private readonly cells = new Map<number, Cell>();
  private readonly size: number;
  constructor(private readonly outline: readonly Vec2[], private readonly reach: number) { this.size = Math.max(24, reach * 2); }

  /** Metres to the outline, negative inside it; infinite out of reach. */
  at(x: number, z: number): number {
    const { outline, reach, size } = this, i = Math.floor(x / size), j = Math.floor(z / size), key = i * 65536 + j, cell = this.cells.get(key) ?? this.open(key, i, j);
    let nearest = Infinity, { inside } = cell;
    const { x: cx, z: cz } = cell, side = (px: number, pz: number): boolean => (px - x) * (cz - z) - (pz - z) * (cx - x) > 0;
    for (const k of cell.edges) {
      const [ax, az] = outline[k]!, [bx, bz] = outline[(k + 1) % outline.length]!, dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      nearest = Math.min(nearest, Math.hypot(x - ax - dx * t, z - az - dz * t));
      // An edge between the point and the middle of its cell parts inside from outside.
      if (side(ax, az) !== side(bx, bz) && (x - ax) * dz - (z - az) * dx > 0 !== (cx - ax) * dz - (cz - az) * dx > 0) inside = !inside;
    }
    if (nearest > reach) nearest = Infinity;
    return inside ? -nearest : nearest;
  }

  private open(key: number, i: number, j: number): Cell {
    const { outline, reach, size } = this, x0 = i * size - reach, x1 = (i + 1) * size + reach, z0 = j * size - reach, z1 = (j + 1) * size + reach, edges: number[] = [], x = (i + 0.5071) * size, z = (j + 0.4937) * size;
    outline.forEach((p, k) => { const q = outline[(k + 1) % outline.length]!; if (Math.min(p[0], q[0]) <= x1 && Math.max(p[0], q[0]) >= x0 && Math.min(p[1], q[1]) <= z1 && Math.max(p[1], q[1]) >= z0) edges.push(k); });
    const cell = { edges, x, z, inside: insideOutline(outline, x, z) };
    this.cells.set(key, cell);
    return cell;
  }
}

export const outlineArea = (outline: readonly Vec2[]): number => outline.reduce((sum, p, i) => { const q = outline[(i + 1) % outline.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
export const outlineOf = (r: { x: number; z: number; w: number; d: number }): Vec2[] => [[r.x, r.z], [r.x + r.w, r.z], [r.x + r.w, r.z + r.d], [r.x, r.z + r.d]];
