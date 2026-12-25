import type { Node } from 'three/webgpu';
import { exp2, log2, toneMappingExposure } from 'three/tsl';
import { whiteBalance } from '../rendering/toneMapping';

type V3 = Node<'vec3'>;

/**
 * The light that ends up as this sRGB color once the picture has been exposed and developed, so that panels look as they were
 * drawn, at noon and at night. It undoes the curve of the photographic tone mapping, within one percent for muted colors.
 */
export function displayed(color: V3): V3 {
  const d = color.clamp(0.01, 0.97).toVar() as unknown as V3, odds = d.div(d.negate().add(1.03) as unknown as V3) as unknown as V3;
  const stops = d.mul(2.8268).add(d.mul(d).mul(d).mul(0.923)).add(log2(odds).mul(0.6806)).sub(3.8339) as unknown as V3;
  return exp2(stops).div(toneMappingExposure as unknown as Node<'float'>).div(whiteBalance as unknown as V3) as unknown as V3;
}
