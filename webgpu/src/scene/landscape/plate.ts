import { BufferAttribute, BufferGeometry, type MeshStandardNodeMaterial } from 'three/webgpu';
import { attribute, float, mix, mx_noise_float, positionLocal, smoothstep, vec3 } from 'three/tsl';
import type { Rect } from '../schema/HomeSpec';

/** Metres the sides of the plate go down below the lowest ground at its edge, and how near a corner has to lie to that edge. */
const THICK = 0.7, NEAR = 1e-3;

type Point = [number, number, number];

/** The cut sides and the underside of a home's own land, for its ground to lie on: a plate that carries the home where the land around it is left out. `lot`: the triangles of its ground. It goes below `lowest` everywhere, by `thick`. With `layered` its corners say how far they lie under the ground, for `strata`. */
export function plateSides(positions: ArrayLike<number>, lot: ArrayLike<number>, { x: west, z: north, w, d }: Rect, lowest = Infinity, thick = THICK, layered = false): BufferGeometry {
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
  foot = Math.min(foot, lowest) - thick;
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
  // Two corners along its foot and two along the ground for each piece of a side; the underside, last, is all rock.
  if (layered) geometry.setAttribute('under', new BufferAttribute(Float32Array.from({ length: at.length / 3 }, (_, i) => (i >= at.length / 3 - 4 ? 9 : i % 4 === 0 ? at[(i + 3) * 3 + 1]! - at[i * 3 + 1]! : i % 4 === 1 ? at[(i + 1) * 3 + 1]! - at[i * 3 + 1]! : 0)), 1));
  geometry.setIndex(indices);
  return geometry;
}

/** Metres that a plate is thick under land that is not level, so that its rock shows. */
export const DEEP = 1.7;
/** Colors the cut sides of a plate as the ground would show there: a dark line of topsoil, soil with stones in it, and rock in beds below. */
export function strata(material: MeshStandardNodeMaterial, [light, dark]: readonly [readonly [number, number, number], readonly [number, number, number]]): void {
  const p = positionLocal, along = p.x.add(p.z), under = attribute<'float'>('under', 'float'), noise = (x: number, y: number, seed: number) => mx_noise_float(vec3(along.div(x), p.y.div(y), seed));
  const deep = under.add(noise(2.6, 40, 1).mul(0.16)).add(noise(0.5, 4, 2).mul(0.05)).toVar(), stones = smoothstep(0.32, 0.42, noise(0.16, 0.1, 3)).mul(smoothstep(0.3, 0.6, deep));
  const soil = mix(vec3(0.052, 0.036, 0.023), mix(vec3(0.2, 0.128, 0.072), vec3(0.3, 0.255, 0.2), stones), smoothstep(0.2, 0.27, deep));
  // Beds of rock lie level however the ground above them falls, with a dark joint between two.
  const bed = p.y.div(0.42).add(noise(9, 40, 4).mul(0.7)).toVar(), joint = smoothstep(0.1, 0.03, bed.fract().sub(0.5).abs()), rock = mix(vec3(...dark), vec3(...light), noise(14, 0.32, 5).mul(0.8).add(noise(0.6, 0.2, 6).mul(0.35)).add(0.55).clamp(0, 1)).mul(joint.mul(-0.35).add(1));
  material.colorNode = mix(soil, rock, smoothstep(0.86, 0.94, deep.add(noise(1.1, 1.1, 7).mul(0.14)))) as unknown as typeof material.colorNode;
  material.roughnessNode = float(0.93) as unknown as typeof material.roughnessNode;
}
