import { LinearFilter, NodeMaterial, QuadMesh, RenderTarget3D, RepeatWrapping, UnsignedByteType, type Node, type WebGPURenderer } from 'three/webgpu';
import { Fn, Loop, dot, float, floor, min, mix, mod, uint, uniform, uv, uvec3, vec3, vec4 } from 'three/tsl';

type F = Node<'float'>; type V3 = Node<'vec3'>;
type U3 = Node<'uvec3'> & Record<'x' | 'y' | 'z', Node<'uint'> & { addAssign(value: Node): void }>;

/** Three random numbers per cell, from 0 to 1 (Jarzynski and Olano's pcg3d). */
export const random3 = Fn(([cell]: [V3]) => {
  const v = uvec3(cell).mul(uint(1664525)).add(uint(1013904223)).toVar() as unknown as U3 & { bitXorAssign(value: Node): void; shiftRight(by: Node): Node };
  const stir = (): void => { v.x.addAssign(v.y.mul(v.z)); v.y.addAssign(v.z.mul(v.x)); v.z.addAssign(v.x.mul(v.y)); };
  stir();
  v.bitXorAssign(v.shiftRight(uvec3(16, 16, 16)));
  stir();
  return vec3(v.shiftRight(uvec3(8, 8, 8)) as unknown as Node<'uvec3'>).div(16_777_216);
});

/** Squared distance to the nearest of one point per cell, 0 to 1: round bumps that meet in sharp creases. Repeats after `cells`. */
const bumps = Fn(([at, cells, seed]: [V3, F, F]) => {
  const p = at.mul(cells).toVar(), cell = floor(p).toVar(), nearest = float(1).toVar();
  (Loop as unknown as (...nested: unknown[]) => void)(3, 3, 3, ({ i, j, k }: Record<'i' | 'j' | 'k', Node<'int'>>) => {
    const next = vec3(i, j, k).sub(1).toVar(), away = (random3(mod(cell.add(next).add(cells), cells).add(vec3(seed, 0, 0))) as unknown as V3).add(next).add(cell).sub(p).toVar();
    nearest.assign(min(nearest, dot(away, away)));
  });
  return nearest;
});

/** Gradient noise around 0 that repeats after `cells`. */
const swell = Fn(([at, cells, seed]: [V3, F, F]) => {
  const p = at.mul(cells).toVar(), cell = floor(p).toVar(), f = p.sub(cell).toVar(), w = f.mul(f).mul(f).mul(f.mul(f.mul(6).sub(15)).add(10)).toVar();
  const corner = (x: number, y: number, z: number): F => dot((random3(mod(cell.add(vec3(x, y, z)), cells).add(vec3(seed, 0, 0))) as unknown as V3).mul(2).sub(1), f.sub(vec3(x, y, z))) as unknown as F;
  const row = (y: number, z: number): F => mix(corner(0, y, z), corner(1, y, z), w.x) as unknown as F, face = (z: number): F => mix(row(0, z), row(1, z), w.y) as unknown as F;
  return mix(face(0), face(1), w.z);
});

/**
 * Noise in a cube that repeats on every side. Red: the creases between billows of 4, 8 and 16 to a side, each half as deep as the last. Green: the same for 16 and 32.
 * Blue: soft swells of 3, 6 and 12 to a side. Alpha: swells of 9, 18 and 36.
 */
export function createCloudNoise(renderer: WebGPURenderer, size: number): RenderTarget3D {
  const target = new RenderTarget3D(size, size, size, { type: UnsignedByteType, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, depthBuffer: false, generateMipmaps: false });
  target.texture.name = 'clouds.noise';
  (target.texture as unknown as { wrapR: number }).wrapR = RepeatWrapping;
  const slice = uniform(0), material = new NodeMaterial(), quad = new QuadMesh(material);
  material.fragmentNode = Fn(() => {
    const at = vec3(uv(), slice).toVar() as unknown as V3;
    const crease = (cells: number, seed: number): F => bumps(at, float(cells) as unknown as F, float(seed) as unknown as F) as unknown as F, soft = (cells: number, seed: number): F => swell(at, float(cells) as unknown as F, float(seed) as unknown as F) as unknown as F;
    return vec4(
      crease(4, 0).mul(0.57).add(crease(8, 100).mul(0.29)).add(crease(16, 200).mul(0.14)), crease(16, 300).mul(0.66).add(crease(32, 400).mul(0.34)),
      soft(3, 500).add(soft(6, 600).mul(0.5)).add(soft(12, 700).mul(0.25)).mul(0.75).add(0.5).clamp(0, 1), soft(9, 800).add(soft(18, 900).mul(0.5)).add(soft(36, 1000).mul(0.25)).mul(0.75).add(0.5).clamp(0, 1),
    );
  })();
  const previous = renderer.getRenderTarget();
  try {
    for (let z = 0; z < size; z++) {
      slice.value = (z + 0.5) / size;
      renderer.setRenderTarget(target, z);
      quad.render(renderer);
    }
  } finally {
    renderer.setRenderTarget(previous);
    material.dispose();
  }
  return target;
}
