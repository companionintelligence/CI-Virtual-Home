import { ClampToEdgeWrapping, DataTexture, FloatType, LinearFilter, NearestFilter, NodeMaterial, QuadMesh, RedFormat, RenderTarget3D, RGBAFormat, UnsignedByteType, type Node, type WebGPURenderer } from 'three/webgpu';
import { Fn, Loop, array, exp, float, floor, fract, int, ivec2, log, max, textureLoad, texture3D, uniform, uv, vec3, vec4 } from 'three/tsl';
import { seeded } from '../../scene/noise';

type F = Node<'float'>; type V3 = Node<'vec3'>;
interface Bubble { x: number; y: number; z: number; r: number }

/** The kinds of cumulus: how tall against their radius, how many columns of rising air and how wide each. Broad ones come first, torn shreds last. */
const KINDS = [
  { tall: 0.5, columns: 13, wide: 0.2 }, { tall: 0.62, columns: 11, wide: 0.22 }, { tall: 0.42, columns: 14, wide: 0.19 }, { tall: 0.56, columns: 12, wide: 0.21 },
  { tall: 0.98, columns: 7, wide: 0.27 }, { tall: 0.8, columns: 8, wide: 0.25 }, { tall: 0.9, columns: 6, wide: 0.29 },
  { tall: 0.42, columns: 8, wide: 0.22 }, { tall: 0.5, columns: 6, wide: 0.26 }, { tall: 0.36, columns: 9, wide: 0.2 },
  { tall: 0.34, columns: 5, wide: 0.17 }, { tall: 0.3, columns: 6, wide: 0.15 },
] as const;
export const SHAPES = KINDS.length;
/** Which kinds a cloud of some radius in metres may be. */
export const kindsFor = (radius: number): readonly [first: number, count: number] => (radius > 820 ? [0, 4] : radius > 430 ? [1, 7] : radius > 230 ? [6, 5] : [9, 3]);
/** Distances are kept up to this share of the radius on either side of the surface. */
const REACH = 0.25;
const ACROSS = 4, SHARPNESS = 90;

/** Smaller bubbles all over the outside of larger ones, the way a rising cloud boils. */
function boil(parents: readonly Bubble[], count: number, size: number, random: () => number): Bubble[] {
  const grown: Bubble[] = [];
  for (const parent of parents) {
    const ways: [number, number, number][] = [];
    for (let tries = 0; ways.length < count && tries < count * 8; tries++) {
      const y = 1 - random() * 1.4, turn = random() * 2 * Math.PI, level = Math.sqrt(Math.max(0, 1 - y * y)), way: [number, number, number] = [Math.cos(turn) * level, y, Math.sin(turn) * level];
      if (ways.some((w) => w[0] * way[0] + w[1] * way[1] + w[2] * way[2] > 1 - size * size * 0.9)) continue;
      ways.push(way);
      const r = parent.r * size * (0.7 + random() * 0.6), out = parent.r * (0.72 + random() * 0.24), x = parent.x + way[0] * out, up = parent.y + way[1] * out, z = parent.z + way[2] * out;
      if (up > -r * 0.4 && !parents.some((p) => p !== parent && Math.hypot(x - p.x, up - p.y, z - p.z) < p.r - r * 0.5)) grown.push({ x, y: up, z, r });
    }
  }
  return grown;
}

/** One cloud inside a circle of radius 1: columns of warm air rising from the common flat base at y = 0 to a few summits, each covered in bubbles of three sizes. */
function cumulus({ tall, columns, wide }: (typeof KINDS)[number], seed: number): Bubble[] {
  const random = seeded(seed), broad = 0.52 + random() * 0.34, trunks: Bubble[] = [], summits = Array.from({ length: 1 + Math.floor(random() * 2.6) }, (_, i) => ({ x: (random() - 0.5) * 1.1, z: (random() - 0.5) * 0.9 * broad, high: i === 0 ? 1 : 0.5 + random() * 0.4 }));
  for (let i = 0; i < columns; i++) {
    const turn = (i * 0.381966 + random() * 0.12) * 2 * Math.PI, out = Math.sqrt((i + random() * 0.6) / columns) * 0.86, x = Math.cos(turn) * out, z = Math.sin(turn) * out * broad;
    const under = Math.max(...summits.map((s) => s.high * Math.exp(-(((x - s.x) / 0.46) ** 2) - ((z - s.z) / 0.4) ** 2))), r = wide * (0.72 + 0.6 * random()) * (1 - 0.3 * out), top = Math.max(r * 0.25, tall * (0.16 + 0.84 * under) * (0.72 + 0.28 * random()) - r * 0.7);
    for (let y = r * 0.15; ; y += r * 0.7) {
      const at = Math.min(y, top), share = at / Math.max(top, 1e-3);
      trunks.push({ x: x + (random() - 0.5) * r * 0.5, y: at, z: z + (random() - 0.5) * r * 0.5, r: r * (1.08 - 0.3 * share) });
      if (y >= top) break;
    }
  }
  const middle = boil(trunks, 9, 0.48, random), all = [...trunks, ...middle, ...boil(middle, 8, 0.44, random)];
  const scale = 0.95 / Math.max(...all.map(({ x, z, r }) => Math.hypot(x, z) + r));
  return all.map(({ x, y, z, r }) => ({ x: x * scale, y: y * scale, z: z * scale, r: r * scale }));
}

const BUBBLES = KINDS.map((kind, shape) => cumulus(kind, shape * 7919 + 13));
/** How high each shape reaches, with a margin. */
const HEIGHTS = BUBBLES.map((bubbles) => Math.max(...bubbles.map(({ y, r }) => y + r)) * 1.04 + 0.02);
const perShape = (values: number[]) => (shape: Node): F => (array(values.map((v) => float(v))) as unknown as { element(index: Node): F }).element(shape);
const heightOf = perShape(HEIGHTS), countOf = perShape(BUBBLES.map(({ length }) => length));

/** The shapes as distances to their surface, side by side in one volume of `size` texels each way and half that in height. */
export function createCloudShapes(renderer: WebGPURenderer, size: number): RenderTarget3D {
  const levels = size / 2, most = Math.max(...BUBBLES.map(({ length }) => length)), target = new RenderTarget3D(size * ACROSS, size * SHAPES / ACROSS, levels, { type: UnsignedByteType, format: RedFormat, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping, depthBuffer: false, generateMipmaps: false });
  target.texture.name = 'clouds.shapes';
  const data = new Float32Array(most * SHAPES * 4);
  BUBBLES.forEach((bubbles, shape) => bubbles.forEach(({ x, y, z, r }, i) => data.set([x, y, z, r], (shape * most + i) * 4)));
  const list = new DataTexture(data, most, SHAPES, RGBAFormat, FloatType, undefined, undefined, undefined, NearestFilter, NearestFilter);
  list.needsUpdate = true;
  const level = uniform(0), material = new NodeMaterial(), quad = new QuadMesh(material);
  material.fragmentNode = Fn(() => {
    const at = uv().mul(vec3(ACROSS, SHAPES / ACROSS, 0).xy).toVar(), tile = floor(at).toVar(), shape = int(tile.x.add(tile.y.mul(ACROSS)).add(0.5)).toVar(), plan = fract(at).mul(2).sub(1).toVar(), p = vec3(plan.x, level.mul(heightOf(shape)), plan.y).toVar(), sum = float(0).toVar();
    Loop(int(countOf(shape)), ({ i }: { i: Node<'int'> }) => {
      const bubble = textureLoad(list, ivec2(i, shape));
      sum.addAssign(exp(bubble.w.sub(p.sub(bubble.xyz).length()).mul(SHARPNESS)));
    });
    return vec4(log(max(sum, 1e-30)).div(-SHARPNESS * REACH * 2).add(0.5).clamp(0, 1), 0, 0, 1);
  })();
  const previous = renderer.getRenderTarget();
  try {
    for (let z = 0; z < levels; z++) {
      level.value = (z + 0.5) / levels;
      renderer.setRenderTarget(target, z);
      quad.render(renderer);
    }
  } finally {
    renderer.setRenderTarget(previous);
    material.dispose();
    list.dispose();
  }
  return target;
}

/** Distance to the surface of a shape at a place in its own space, negative inside, in radii. */
export const shapeDistance = (shapes: RenderTarget3D, shape: F, p: V3): F => {
  const inset = 1 / (shapes.width / ACROSS), plan = p.xz.mul(0.5).add(0.5).clamp(inset, 1 - inset), tile = vec3(shape.mod(ACROSS), floor(shape.div(ACROSS)), 0).xy;
  return (texture3D(shapes.texture as never, vec3(plan.add(tile).div(vec3(ACROSS, SHAPES / ACROSS, 1).xy), p.y.div(heightOf(int(shape))))).level(0 as never) as unknown as { x: F }).x.sub(0.5).mul(2 * REACH) as unknown as F;
};
