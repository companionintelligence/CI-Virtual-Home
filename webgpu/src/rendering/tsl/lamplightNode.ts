import { CustomBlending, DstColorFactor, MeshBasicNodeMaterial, OneFactor, ZeroFactor, type Node } from 'three/webgpu';
import { attribute, uv, varying, vec3 } from 'three/tsl';
import { LIGHT_SCALE } from '../../core/photometry';
import { OPEN_SHADE } from '../../core/shade';
import { SPREAD, WHITE_LUX } from '../../scene/house/site/lamplight';
import { openShade } from '../toneMapping';

/** Lamplight of 2700 K beside the blue light of the evening sky, as shares of how bright each is. */
const WARMTH = [2.1, 1.05, 0.42] as const;

/**
 * Light of the lamps along a street, laid over what they shine on. It multiplies what has been drawn there, so paving, grass and brick keep their own color and grain, by
 * how much brighter the lamp is than the sky. All of them are one draw, and by day there is nothing to see.
 */
export function lamplightMaterial(lamps: Node<'float'>): MeshBasicNodeMaterial {
  const material = new MeshBasicNodeMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
    blending: CustomBlending, blendSrc: DstColorFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
  });
  const away = uv().dot(uv()).toVar(), stored = attribute<'vec4'>('paint', 'vec4'), lux = varying(stored.rgb.mul(stored.rgb).mul(4 * WHITE_LUX * LIGHT_SCALE));
  const fall = away.add(1).pow(-1.5).mul(away.div(SPREAD ** 2).oneMinus().max(0).pow(2));
  material.colorNode = lux.mul(vec3(...WARMTH)).mul(fall).mul(lamps).mul(OPEN_SHADE).div(openShade.x.max(1e-6)).min(24);
  return material;
}
