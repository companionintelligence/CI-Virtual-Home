import { Vector3, type DirectionalLight, type Node, type PerspectiveCamera, type TextureNode } from 'three/webgpu';
import { Break, Fn, If, Loop, dot, float, frameId, getNormalFromDepth, getScreenPositionAndDepth, getViewPosition, int, interleavedGradientNoise, isBackgroundDepth, max, min, mix, screenCoordinate, smoothstep, uniform, uv, vec2, vec3 } from 'three/tsl';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type Truth = Node<'bool'>;

export interface ContactShadowOptions {
  /** Metres over which things shade each other. */ maxDistance: number;
  /** How thick everything is taken to be, in metres: only its near side is known. */ thickness: number;
  /** Whether frames are gathered, so that each may march from elsewhere. */ gathered: boolean;
}

/** Metres by which something has to stand out from a surface to shade it. */
const STANDS_OUT = 0.003;
/** Pixels as wide as this share of the thickness are the first that see less of it, and those as wide as the second see nothing. */
const COARSE = [0.4, 0.7] as const;

/**
 * The sun kept off a surface by small things on it, for which the shadow map is too coarse: a short march from each pixel toward the sun, through the depth of the picture. 1 in the sun.
 * What lies in the plane of the surface never counts. The depth is that of whole pixels, and in grazing sun the ray rises from a wall by less than it changes from one to the next.
 */
export function contactShadow(depth: TextureNode, camera: PerspectiveCamera, sun: DirectionalLight, { maxDistance, thickness, gathered }: ContactShadowOptions): F {
  const unproject = uniform(camera.projectionMatrixInverse), project = uniform(camera.projectionMatrix), size = vec2((depth as unknown as { size(level: number): V2 }).size(0));
  const direction = new Vector3(), toSun = uniform(direction).onRenderUpdate(() => direction.subVectors(sun.position, sun.target.position).transformDirection(camera.matrixWorldInverse));
  const tall = uniform(1).onRenderUpdate(() => 2 * camera.projectionMatrixInverse.elements[5]!);
  const positionAt = (at: V2, raw: F): V3 => getViewPosition(at, raw, unproject) as unknown as V3;
  return Fn(() => {
    const here = uv().toVar() as unknown as V2, raw = depth.sample(here).r.toVar() as unknown as F, start = positionAt(here, raw).toVar() as unknown as V3, lit = float(1).toVar();
    const pixel = tall.div(size.y).mul(start.z.negate()), fine = smoothstep(COARSE[0], COARSE[1], pixel.div(thickness)).oneMinus().toVar();
    If(isBackgroundDepth(raw).not().and(fine.greaterThan(0)) as unknown as Truth, () => {
      const plane = getNormalFromDepth(here, depth.value as never, unproject).toVar() as unknown as V3;
      const from = vec3(here, raw).toVar(), end = getScreenPositionAndDepth(start.add(toSun.mul(maxDistance)), project).toVar() as unknown as V3, across = end.xy.sub(here).mul(size).abs();
      const steps = int(max(across.x, across.y).mul(0.5)).toVar(), early = interleavedGradientNoise(gathered ? screenCoordinate.xy.add(float(frameId as unknown as F).mod(32).mul(5.588238)) : screenCoordinate.xy).add(0.5).toVar();
      If(dot(plane, toSun).greaterThan(0) as unknown as Truth, () => {
        Loop(steps, ({ i }: { i: Node<'int'> }) => {
          const share = float(i).add(early).div(float(steps)).toVar(), at = mix(from, end, share).toVar();
          If(share.greaterThan(1).or(min(at.x, at.y).lessThan(0)).or(max(at.x, at.y).greaterThan(1)) as unknown as Truth, () => { Break(); });
          const cell = at.xy.mul(size).floor().add(0.5).div(size).toVar() as unknown as V2, there = positionAt(cell, depth.sample(cell).r as unknown as F).toVar(), before = there.z.sub(positionAt(at.xy as unknown as V2, at.z as unknown as F).z).toVar();
          If(before.greaterThan(0).and(before.lessThan(thickness)).and(dot(there.sub(start), plane).greaterThan(STANDS_OUT)) as unknown as Truth, () => { lit.assign(fine.oneMinus()); Break(); });
        });
      });
    });
    return lit;
  })() as unknown as F;
}
