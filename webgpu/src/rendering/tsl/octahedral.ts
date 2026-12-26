import type { Node } from 'three/webgpu';
import { abs, normalize, vec2, vec3 } from 'three/tsl';

type V2 = Node<'vec2'>; type V3 = Node<'vec3'>;

/** Share of a map's side, on each edge, that repeats what lies across that edge. It is the same at every mip, so one trilinear read never meets a seam. */
const GUTTER = 1 / 16;
/** The smallest mip whose gutter is still a whole texel. */
export const SMALLEST_MIP = 1 / GUTTER;

const signs = (v: V2): V2 => v.greaterThanEqual(0).select(vec2(1), vec2(-1)) as unknown as V2;
const fold = (v: V2): V2 => abs(v.yx).oneMinus().mul(signs(v)) as unknown as V2;

/** Where a direction lies on the unfolded octahedron: straight up in the middle, the horizon on the diamond, straight down in the corners. */
export const octaUv = (direction: V3): V2 => {
  const at = direction.xz.div(abs(direction.x).add(abs(direction.y)).add(abs(direction.z))).toVar();
  return direction.y.greaterThanEqual(0).select(at, fold(at as unknown as V2)).mul(0.5 - GUTTER).add(0.5) as unknown as V2;
};

/** The direction at any point of the whole square, gutter included. */
export const octaDirection = (at: V2): V3 => {
  const e = at.sub(0.5).div(0.5 - GUTTER).toVar();
  // Past an edge the map goes on with the other half of the same edge.
  const x = abs(e.x).greaterThan(1).select(vec2(signs(e as unknown as V2).x.mul(abs(e.x).sub(2).negate()), e.y.negate()), e).toVar();
  const p = abs(x.y).greaterThan(1).select(vec2(x.x.negate(), signs(x as unknown as V2).y.mul(abs(x.y).sub(2).negate())), x).toVar();
  const up = abs(p.x).add(abs(p.y)).oneMinus().toVar(), flat = up.greaterThanEqual(0).select(p, fold(p as unknown as V2)).toVar();
  return normalize(vec3(flat.x, up, flat.y)) as unknown as V3;
};
