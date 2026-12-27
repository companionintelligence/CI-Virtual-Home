import { DataTexture, NearestFilter, RedFormat, RepeatWrapping, UnsignedByteType, type Node, type TextureNode } from 'three/webgpu';
import { Fn, float, int, max, screenCoordinate, toneMappingExposure, uv, vec2, vec4 } from 'three/tsl';
import { seeded } from '../../scene/noise';

type F = Node<'float'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;

/** Pixels along each side of the grain before it repeats. */
export const GRAIN_SIZE = 64;
/** Share of the light that a wide lens loses in its corners; how much a pixel differs from what it should be; how much light crosses over from a bright pixel to the ones beside it, and from how many times white on. */
const CORNERS = 0.17, GRAIN = 0.02, SPILL = { share: 0.22, from: 1.2, most: 6 } as const;

/** Numbers from 0 to 255, each as often as any other, that differ from their neighbours as much as they can: fine and even, without clumps. The same every time. */
export function grainPixels(size = GRAIN_SIZE): Uint8Array<ArrayBuffer> {
  const count = size * size, random = seeded(977), near = [1, 4, 6, 4, 1].map((v) => v / 16), order = Array.from({ length: count }, (_, i) => i);
  let values = Float32Array.from({ length: count }, () => random());
  const blurred = (from: Float32Array, dx: number, dy: number): Float32Array => Float32Array.from(from, (_, i) => { const x = i % size, y = Math.floor(i / size); let sum = 0; for (let k = -2; k <= 2; k++) sum += near[k + 2]! * from[((y + dy * k + size) % size) * size + (x + dx * k + size) % size]!; return sum; });
  for (let round = 0; round < 10; round++) {
    // Whatever is alike over a few pixels is taken out, and then all values are spread evenly again.
    const wide = blurred(blurred(values, 1, 0), 0, 1), sharp = values.map((v, i) => v - wide[i]!);
    order.sort((a, b) => sharp[a]! - sharp[b]! || a - b);
    values = new Float32Array(count);
    order.forEach((i, rank) => { values[i] = rank / (count - 1); });
  }
  return Uint8Array.from(values, (v) => Math.min(255, Math.floor(v * 256)));
}

export function grainTexture(): DataTexture {
  const made = new DataTexture(grainPixels(), GRAIN_SIZE, GRAIN_SIZE, RedFormat, UnsignedByteType);
  made.name = 'grain'; made.magFilter = made.minFilter = NearestFilter; made.wrapS = made.wrapT = RepeatWrapping; made.needsUpdate = true;
  return made;
}

/**
 * What a camera adds to a picture: a little less light in the corners, bright edges that spill over by a pixel, and grain, most of it in the middle tones. The grain stands
 * still. It is far too fine to be seen as such, and if it changed with every frame the picture would never rest. `picture` is light before it is developed, `sharp` the texture it comes from.
 */
export const throughLens = (picture: V4, sharp: TextureNode, grain: TextureNode): V4 => Fn(() => {
  const exposure = toneMappingExposure as unknown as F, seen = picture.toVar(), pixel = vec2(sharp.size(int(0)) as unknown as Node<'vec2'>).reciprocal().mul(0.8).toVar();
  const beside = ([[1, 0.4], [-0.4, 1], [-1, -0.4], [0.4, -1]] as const).map(([x, y]) => sharp.sample(uv().add(pixel.mul(vec2(x, y)))).rgb.mul(exposure).min(SPILL.most)).reduce((sum, c) => sum.add(c) as never).mul(0.25) as unknown as V3;
  const light = seen.rgb.mul(exposure).toVar();
  light.addAssign(max(beside.sub(max(light, SPILL.from)), 0).mul(SPILL.share));
  const off = uv().sub(0.5).mul(2).toVar();
  light.mulAssign(float(1).sub(off.dot(off).mul(CORNERS / 2)));
  const rough = grain.sample(screenCoordinate.xy.div(GRAIN_SIZE)).r.sub(0.5).mul(2 * GRAIN);
  light.mulAssign(rough.div(light.dot(vec4(0.2126, 0.7152, 0.0722, 0).xyz).mul(0.8).add(1)).add(1));
  return vec4(light.div(exposure), seen.a);
})() as unknown as V4;
