import type { Node, TextureNode } from 'three/webgpu';
import { Break, If, Loop, float, max, normalViewGeometry, positionViewDirection, smoothstep, vec2 } from 'three/tsl';

export interface ParallaxOptions {
  /** Height samples, 4-6. */
  parallaxSteps: number;
  /** Metres at which the effect has fully faded out. */
  parallaxFadeEnd: number;
}

export interface ParallaxSurface {
  /** An array whose alpha is the height, 1 at the face; how many texels it has across; and the layer to read. */
  relief: TextureNode; texels: number; layer: Node<'int'>;
  /** Where to start, in texture repeats, and the screen derivatives of that coordinate. */
  at: Node<'vec2'>; dx: Node<'vec2'>; dy: Node<'vec2'>;
  /** The surface frame from screen derivatives of the position: see finishSurface. */
  across: Node<'vec3'>; along: Node<'vec3'>; area: Node<'float'>;
  /** Metres to the eye. */
  away: Node<'float'>;
  /** Relief in metres. */
  depth: Node<'float'>;
}

/**
 * Steep parallax mapping with one interpolated refinement: how far, in repeats, the visible point lies from the surface point.
 * The ray is each eye's own, so relief has true stereo depth. Call it inside a branch that skips flat finishes and far surfaces.
 */
export function parallaxShift({ relief, texels, layer, at, dx, dy, across, along, area, away, depth }: ParallaxSurface, { parallaxSteps, parallaxFadeEnd }: ParallaxOptions): Node<'vec2'> {
  // Heights come from a blurred mip: a wall that rises over a few texels meets the ray cleanly, where a sheer one leaves steps.
  const level = max(dx.dot(dx), dy.dot(dy)).max(1e-12).log2().mul(0.5).add(Math.log2(texels) + 0.5).max(1.6).toVar();
  const read = (place: Node<'vec2'>): Node<'float'> => relief.sample(place).depth(layer).level(level).a as unknown as Node<'float'>;
  const fade = float(1).sub(smoothstep(parallaxFadeEnd * 0.6, parallaxFadeEnd, away));
  // Limiting the slope keeps grazing views from smearing across several joints.
  const view = positionViewDirection, reach = depth.mul(fade).div(view.dot(normalViewGeometry).max(0.25)).div(area.abs().max(1e-12)).mul(area.sign()).toVar();
  const part = 1 / parallaxSteps, slide = dx.mul(view.dot(across)).add(dy.mul(view.dot(along))).mul(reach).mul(part).toVar();
  const shift = vec2(0).toVar(), ray = float(1).toVar(), before = float(0).toVar(), surface = read(at).toVar();
  Loop(parallaxSteps, () => {
    If(surface.greaterThanEqual(ray), () => { Break(); });
    before.assign(ray.sub(surface));
    shift.subAssign(slide);
    ray.subAssign(part);
    surface.assign(read(at.add(shift) as unknown as Node<'vec2'>));
  });
  const past = surface.sub(ray).max(0);
  return shift.add(slide.mul(past.div(past.add(before).max(1e-4)))) as unknown as Node<'vec2'>;
}
