import { DataTexture, FloatType, NearestFilter, RedFormat, Vector2, type Node } from 'three/webgpu';
import { ivec2, textureLoad, uniform } from 'three/tsl';
import type { BatchKind } from '../geometry/MeshBuilder';
import type { HomePlan } from '../plan';

type F = Node<'float'>; type V2 = Node<'vec2'>;

/** Texels along each side, and metres across one. */
const WIDE = 256, STEP = 0.25;
/** Corners looked at in one step. */
const PART = 6000;
const SOLID = new Set<BatchKind>(['surface', 'floor', 'glass', 'frosted', 'thin', 'print']);

export interface Shelter { heights: Float32Array<ArrayBuffer>; corner: [number, number] }

/** The height at which rain is stopped, on a grid over a home and its lot: a roof, an awning, a table, or the ground. */
export function shelterOver(...home: Parameters<typeof shelterSteps>): Shelter {
  const steps = shelterSteps(...home);
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

/** The same in steps of about a millisecond, for a page that wants to answer between them. */
export function* shelterSteps(plan: Pick<HomePlan, 'batches' | 'bounds'>, ground: (x: number, z: number) => number, wide = WIDE, step = STEP): Generator<void, Shelter> {
  const { min, max } = plan.bounds, corner: [number, number] = [(min[0] + max[0] - wide * step) / 2, (min[2] + max[2] - wide * step) / 2], heights = new Float32Array(wide * wide);
  for (let j = 0; j < wide; j++) {
    for (let i = 0; i < wide; i++) heights[j * wide + i] = ground(corner[0] + (i + 0.5) * step, corner[1] + (j + 0.5) * step);
    yield;
  }
  for (const { kind, small, positions: p, indices } of plan.batches) {
    if (small || !SOLID.has(kind)) continue;
    for (let t = 0; t < indices.length; t += 3) {
      if (t % PART === 0) yield;
      const [a, b, c] = [indices[t]! * 3, indices[t + 1]! * 3, indices[t + 2]! * 3] as [number, number, number], x = (i: number): number => (p[i]! - corner[0]) / step - 0.5, z = (i: number): number => (p[i + 2]! - corner[1]) / step - 0.5;
      const [ax, az, bx, bz, cx, cz] = [x(a), z(a), x(b), z(b), x(c), z(c)], area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
      if (Math.abs(area) < 1e-6) continue;
      const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), i1 = Math.min(wide - 1, Math.floor(Math.max(ax, bx, cx))), j0 = Math.max(0, Math.ceil(Math.min(az, bz, cz))), j1 = Math.min(wide - 1, Math.floor(Math.max(az, bz, cz)));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const u = ((bx - i) * (cz - j) - (bz - j) * (cx - i)) / area, v = ((cx - i) * (az - j) - (cz - j) * (ax - i)) / area, w = 1 - u - v;
        if (u < -0.001 || v < -0.001 || w < -0.001) continue;
        const y = u * p[a + 1]! + v * p[b + 1]! + w * p[c + 1]!, at = j * wide + i;
        if (y > heights[at]!) heights[at] = y;
      }
    }
  }
  return { heights, corner };
}

const map = new DataTexture(new Float32Array(WIDE * WIDE), WIDE, WIDE, RedFormat, FloatType);
map.minFilter = map.magFilter = NearestFilter;
const corner = uniform(new Vector2());

/** Works the shelter of a home out, in steps, for the shaders that ask `stoppedAt`. */
export function* shelter(plan: HomePlan, ground: (x: number, z: number) => number): Generator<void, void> {
  const own = yield* shelterSteps(plan, ground);
  (map.image.data as Float32Array).set(own.heights);
  map.needsUpdate = true;
  corner.value.set(...own.corner);
}

/** The height at which rain is stopped over a place. For vertex shaders: fragment shaders of a home have no texture to spare. */
export const stoppedAt = (at: V2): F => (textureLoad(map, ivec2(at.sub(corner).div(STEP).floor().clamp(0, WIDE - 1)) as unknown as Node<'ivec2'>) as unknown as { x: F }).x;
