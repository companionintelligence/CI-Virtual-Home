import { CustomBlending, DoubleSide, OneFactor, OneMinusSrcAlphaFactor, ZeroFactor, type Material, type Node, type NodeBuilder } from 'three/webgpu';
import { Fn, emissive, vec4 } from 'three/tsl';

/**
 * Makes a material for what floats in the air: its color is laid over the picture as it is and its opacity takes away what lies behind. It leaves the glow of lamps behind it alone.
 * Where frames are gathered (`gathered`), whatever is in one frame alone would count for a twentieth and never be seen: raindrops, sparks, dust, the tips of flames. So the opacity
 * is noted down in the picture's fourth number, and `steadyPicture` takes such places as they are now. `light`: it only adds light, and its opacity says no more than how fresh it is.
 */
export function airy<T extends Material>(material: T, { gathered, light = false }: { gathered: boolean; light?: boolean }): T {
  Object.assign(material, { side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: light ? OneFactor : OneMinusSrcAlphaFactor, blendSrcAlpha: gathered || light ? ZeroFactor : null, blendDstAlpha: gathered ? OneMinusSrcAlphaFactor : light ? OneFactor : null });
  material.userData.airy = true;
  return material;
}

/** What a surface sends out by itself, for the passes that let lamps glow. */
export const glowing = Fn((builder: NodeBuilder) => ((builder.material as Material | null)?.userData.airy ? vec4(0) : vec4(emissive, 1)))() as unknown as Node<'vec4'>;
