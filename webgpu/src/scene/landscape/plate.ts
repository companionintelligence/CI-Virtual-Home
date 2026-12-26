import { BufferAttribute, BufferGeometry } from 'three/webgpu';
import type { Rect } from '../schema/HomeSpec';

/** Metres the sides of the plate go down below the lowest ground at its edge, and how near a corner has to lie to that edge. */
const THICK = 0.7, NEAR = 1e-3;

type Point = [number, number, number];

/** The cut sides and the underside of a home's own land, for its ground to lie on: a plate that carries the home where the land around it is left out. `lot`: the triangles of its ground. It goes below `lowest` everywhere. */
export function plateSides(positions: ArrayLike<number>, lot: ArrayLike<number>, { x: west, z: north, w, d }: Rect, lowest = Infinity): BufferGeometry {
  // Each side with the way out of the land, and what runs along it to the right of whoever looks at it from outside.
  const sides = ([[0, 1, north + d], [1, 0, west + w], [0, -1, -north], [-1, 0, -west]] as const).map(([x, z, far]) => ({ x, z, far, pieces: [] as [Point, Point][] })), corner = (v: number): Point => [positions[v * 3]!, positions[v * 3 + 1]!, positions[v * 3 + 2]!];
  let foot = Infinity;
  for (let i = 0; i < lot.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = corner(lot[i + k]!), b = corner(lot[i + (k + 1) % 3]!), side = sides.find(({ x, z, far }) => Math.abs(a[0] * x + a[2] * z - far) < NEAR && Math.abs(b[0] * x + b[2] * z - far) < NEAR);
    if (!side) continue;
    const along = ([x, , z]: Point): number => x * side.z - z * side.x;
    side.pieces.push(along(a) < along(b) ? [a, b] : [b, a]);
    foot = Math.min(foot, a[1], b[1]);
  }
  const geometry = new BufferGeometry(), at: number[] = [], out: number[] = [], indices: number[] = [];
  if (foot === Infinity) return geometry;
  foot = Math.min(foot, lowest) - THICK;
  const add = (corners: readonly Point[], normal: Point): void => { const first = at.length / 3; for (const p of corners) { at.push(...p); out.push(...normal); } indices.push(first, first + 1, first + 2, first, first + 2, first + 3); };
  for (const { x, z, pieces } of sides) {
    const along = ([px, , pz]: Point): number => px * z - pz * x, wall = (a: Point, b: Point): void => add([[a[0], foot, a[2]], [b[0], foot, b[2]], b, a], [x, 0, z]);
    pieces.sort(([p], [q]) => along(p) - along(q)).forEach(([a, b], i) => {
      wall(a, b);
      // Where something stands in the edge of the lot its ground has a hole, but the plate has none.
      const next = pieces[i + 1]?.[0];
      if (next && along(next) - along(b) > NEAR) wall(b, next);
    });
  }
  add([[west, foot, north], [west + w, foot, north], [west + w, foot, north + d], [west, foot, north + d]], [0, -1, 0]);
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(out), 3));
  geometry.setIndex(indices);
  return geometry;
}
