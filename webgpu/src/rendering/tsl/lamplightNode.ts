import { CustomBlending, DstColorFactor, MeshBasicNodeMaterial, OneFactor, ZeroFactor, type Node } from 'three/webgpu';
import { attribute, float, luminance, max, toneMappingExposure, uv, varying, vec3 } from 'three/tsl';
import { LIGHT_SCALE } from '../../core/photometry';
import { OPEN_SHADE } from '../../core/shade';
import { SPREAD, WHITE_LUX } from '../../scene/house/site/lamplight';
import { openShade } from '../toneMapping';

/** Lamplight of 2700 K beside the blue light of the evening sky, as shares of how bright each is. */
const WARMTH = [2.1, 1.05, 0.42] as const;
/** How many times as bright as the sky a lamp may make the ground right under it. Late in the evening it would be hundreds of times, and eyes used to the dark make far less of that. */
const MOST = 60;

/** How bright white paper under a lamp gets in the picture at most, as a multiple of what the picture shows as white: a camera set for the evening would have it burn out. */
const WHITE = 0.9;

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
  // A lamp is held back as a whole: were each color held back by itself, it would stop at a distance of its own, and rings of all colors would lie around the lamp.
  const over = lux.mul(lamps).mul(OPEN_SHADE).div(openShade.x.max(1e-6)).toVar(), held = float(MOST).div(max(over.x, max(over.y, over.z)).max(1e-6)).min(1);
  const falling = lux.mul(lamps).mul(fall).mul(held).toVar(), shown = luminance(falling as unknown as Node<'vec3'>).mul(toneMappingExposure as unknown as Node<'float'>).div(Math.PI);
  material.colorNode = falling.div(shown.div(WHITE).add(1)).mul(vec3(...WARMTH)).mul(OPEN_SHADE).div(openShade.x.max(1e-6));
  return material;
}
