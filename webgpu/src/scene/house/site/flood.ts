import type { Vec2 } from '../../geometry/MeshBuilder';
import type { Rect } from '../../schema/HomeSpec';

/** Metres between the places that are looked at, how far around the lot they lie, and how high ground may rise over the water and still belong to its shore: a bank higher than that keeps out what is behind it. */
const STEP = 0.5, AROUND = 12.5, SHORE = 0.6;

/** A lake that comes up over a lot, wherever it can get from its shore over land that lies low enough. */
export interface Flood { readonly level: number; /** Whether water stands here, or would if the ground were up to `up` metres lower; that is asked of the shore, a hand's breadth over the water. */ at(x: number, z: number, up?: number): boolean }

/** Where the water gets to that begins along `shores`. Land behind a bank stays dry however low it lies, as gardens behind a dike do. */
export function floodOf(level: number, ground: (x: number, z: number) => number, lot: Rect, shores: readonly (readonly Vec2[])[]): Flood {
  const x0 = lot.x - AROUND, z0 = lot.z - AROUND, nx = Math.ceil((lot.w + AROUND * 2) / STEP) + 1, nz = Math.ceil((lot.d + AROUND * 2) / STEP) + 1, seen = new Uint8Array(nx * nz), near: number[] = [];
  const reach = (i: number, j: number): void => { if (i < 0 || j < 0 || i >= nx || j >= nz || seen[j * nx + i]) return; const low = ground(x0 + i * STEP, z0 + j * STEP) < level + SHORE; seen[j * nx + i] = low ? 2 : 1; if (low) near.push(j * nx + i); };
  for (const line of shores) for (let k = 1; k < line.length; k++) {
    const [a, b] = [line[k - 1]!, line[k]!], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP));
    if (Math.max(a[0], b[0]) < x0 || Math.min(a[0], b[0]) > x0 + nx * STEP || Math.max(a[1], b[1]) < z0 || Math.min(a[1], b[1]) > z0 + nz * STEP) continue;
    for (let q = 0; q <= n; q++) reach(Math.round((a[0] + (b[0] - a[0]) * q / n - x0) / STEP), Math.round((a[1] + (b[1] - a[1]) * q / n - z0) / STEP));
  }
  for (let k = 0; k < near.length; k++) { const i = near[k]! % nx, j = (near[k]! - i) / nx; reach(i - 1, j); reach(i + 1, j); reach(i, j - 1); reach(i, j + 1); }
  return {
    level,
    at(x, z, up = 0) {
      const u = (x - x0) / STEP, v = (z - z0) / STEP, i = Math.floor(u), j = Math.floor(v);
      if (i < 0 || j < 0 || i + 1 >= nx || j + 1 >= nz) return false;
      return (seen[j * nx + i] === 2 || seen[j * nx + i + 1] === 2 || seen[(j + 1) * nx + i] === 2 || seen[(j + 1) * nx + i + 1] === 2) && ground(x, z) < level + up;
    },
  };
}
