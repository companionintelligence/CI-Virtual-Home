import type { Node, TextureNode } from 'three/webgpu';
import { Fn, If, float, length, luminance, max, mix, normalize, pow, toneMappingExposure, vec2, vec3 } from 'three/tsl';
import { whiteBalance } from '../toneMapping';
import { octaUv } from './octahedral';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;

/** The filtered probes of a home: one octahedral map per layer, rougher with every mip. */
export interface ProbeMaps { map: TextureNode; lastMip: F; /** Texels along each side of the sharpest. */ size: F }
/** A probe that shaders can read directly: light arriving along `direction`, blurred for a surface of roughness `level`. */
export interface RoomProbe { radiance(direction: V3, level: F): V3 }

/** Mips spend their steps on the smooth end, where a change of roughness shows most. */
export const mipOfRoughness = (roughness: F, lastMip: F): F => pow(roughness.clamp(0, 1), 0.8).mul(lastMip) as unknown as F;
export const roughnessOfMip = (mip: number, lastMip: number): number => (mip / lastMip) ** 1.25;

export const readProbe = ({ map, lastMip }: ProbeMaps, layer: F, direction: V3, roughness: F): V3 => {
  const sampled = (map.sample(octaUv(direction)) as unknown as { depth(layer: unknown): TextureNode }).depth(layer.toInt());
  return (sampled.level(mipOfRoughness(roughness, lastMip)) as unknown as { rgb: V3 }).rgb;
};

/** The sharpest map through a cubic filter. Glass shows its texels larger than pixels, and read as usual every slanting edge in them would have teeth. */
const readSmooth = ({ map, size }: ProbeMaps, layer: F, direction: V3): V3 => {
  const at = octaUv(direction).mul(size).sub(0.5).toVar(), cell = at.floor().toVar(), f = at.sub(cell).toVar(), g = f.oneMinus().toVar(), cube = (v: V2): V2 => v.mul(v).mul(v) as unknown as V2;
  const first = cube(g as unknown as V2).div(6).toVar(), last = cube(f as unknown as V2).div(6).toVar(), second = f.mul(f).mul(f.mul(0.5).sub(1)).add(2 / 3).toVar(), low = first.add(second).toVar(), high = low.oneMinus().toVar();
  const from = cell.sub(0.5).add(second.div(low)).div(size).toVar(), to = cell.add(1.5).add(last.div(high)).div(size).toVar();
  const read = (x: F, y: F): V3 => (map.sample(vec2(x, y) as unknown as V2) as unknown as { depth(layer: unknown): { level(level: F): { rgb: V3 } } }).depth(layer.toInt()).level(float(0) as unknown as F).rgb;
  return read(from.x, from.y).mul(low.x.mul(low.y)).add(read(to.x, from.y).mul(high.x.mul(low.y))).add(read(from.x, to.y).mul(low.x.mul(high.y))).add(read(to.x, to.y).mul(high.x.mul(high.y))) as unknown as V3;
};

/**
 * Mirrored light as a picture shows it. What outshines its white is held back as the view through the windows is (`film`, 1 for not at all), and is soon as white as the
 * picture has it: the blue of the sky would lie on a varnished floor like spilled ink. Only `glass` has the sky as blue as the window does.
 */
export const asShown = (light: V3, film: F, glass = false): V3 => Fn(() => {
  const seen = light.toVar(), level = max(max(seen.x, seen.y), seen.z).mul(toneMappingExposure as unknown as F).max(1).toVar(), held = seen.mul(mix(float(1), level, film).div(level)).toVar();
  return glass ? held : mix((luminance as unknown as (color: V3) => F)(held as unknown as V3).div(whiteBalance as unknown as V3), held, level.mul(level).mul(level).reciprocal());
})() as unknown as V3;

/** A room's probe: `min.w` is its layer, `capture` the point it was taken from. */
export interface ProbeBox { min: V4; max: V4; capture: V4 }

/**
 * Light a room sends to `position` along `direction`, for a lobe as wide as `roughness` makes it. The ray is followed to the room's walls and
 * the probe is read toward the point it meets. A wall that is nearer than it was to the probe fills less of the lobe, so it is read sharper, down to
 * the share `sharpest` of its angle. `glass`: what is smooth shows the room as sharp as the probe has it.
 */
export const boxProjected = (maps: ProbeMaps, box: ProbeBox, position: V3, direction: V3, roughness: F, { sharpest = 0.12, glass = false }: { sharpest?: number; glass?: boolean } = {}): V3 => {
  // Axis-aligned rays are held off zero, so no distance becomes 0 / 0.
  const safe = direction.greaterThanEqual(0).select(direction.max(1e-5), direction.min(-1e-5)).toVar();
  // Around a surface that stands outside, like a deck of the garden under a roof, the room reaches on as far as it stands out. With a wall right behind it, its mirror image would be cut in two.
  const high = position.sub(box.max.xyz).max(0).mul(2).add(box.max.xyz), low = position.sub(box.min.xyz).min(0).mul(2).add(box.min.xyz);
  const walls = safe.greaterThan(0).select(high, low).sub(position).div(safe).toVar(), distance = walls.x.min(walls.y).min(walls.z).max(1e-3).toVar();
  const seen = vec3(position.add(direction.mul(distance)).sub(box.capture.xyz)).toVar(), away = length(seen).max(1e-3) as unknown as F;
  const sharper = distance.div(away).clamp(sharpest, 1).sqrt(), layer = box.min.w as unknown as F, toward = normalize(seen.add(direction.mul(1e-4))) as unknown as V3, blurred = (): V3 => readProbe(maps, layer, toward, roughness.mul(sharper) as unknown as F);
  if (!glass) return blurred();
  return Fn(() => {
    const found = vec3(0).toVar();
    If(roughness.lessThan(SMOOTH), () => { found.assign(readSmooth(maps, layer, toward)); }).Else(() => { found.assign(blurred()); });
    return found;
  })() as unknown as V3;
};
/** Roughness below which glass is clear, and not etched. */
const SMOOTH = 0.1;
