import { float, floor, fract, fwidth, hash, mx_noise_float, smoothstep, uv, vec2 } from 'three/tsl';
import type { F } from '../materials/patterns';

/** Metres between the paths that drops may take down a pane. */
const PATH = 0.031;

/**
 * How milky a cold pane is: wet and white at its foot, clear where the damp ends, with paths where drops ran down and took the mist along.
 * `uv` holds the metres along the pane and the share of the mist's height.
 */
export function mistOnGlass(): F {
  const at = uv(), x = at.x, y = at.y, edge = mx_noise_float(vec2(x.mul(2.1), 3.7)).mul(0.16).add(mx_noise_float(vec2(x.mul(9), y.mul(3))).mul(0.07));
  const thick = smoothstep(0.06, 1, y.add(edge)).oneMinus().pow(1.35).mul(smoothstep(0.72, 1, y).oneMinus()), grain = mx_noise_float(vec2(x.mul(240), y.mul(150))).mul(0.16).add(0.92);
  const path = floor(x.div(PATH)), wander = mx_noise_float(vec2(path.mul(1.7), y.mul(5))).mul(0.34), off = fract(x.div(PATH)).sub(0.5).add(wander).abs();
  // A path starts where a drop grew heavy and ends where it stopped. From afar they are too fine to see one by one.
  const from = hash(path.add(91)).mul(0.5).add(0.38), to = hash(path.add(53)).mul(0.3), ran = smoothstep(from.sub(0.06), from, y).oneMinus().mul(smoothstep(to, to.add(0.02), y)), taken = hash(path.add(17)).greaterThan(0.72).select(float(1), float(0));
  const dry = smoothstep(0.07, 0.15, off).oneMinus().mul(ran).mul(taken).mul(smoothstep(0.1, 0.32, fwidth(x).div(PATH)).oneMinus());
  return thick.mul(grain).mul(dry.mul(0.86).oneMinus()).clamp(0, 1) as unknown as F;
}
