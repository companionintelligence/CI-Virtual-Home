import { NodeMaterial, Vector2, type Node } from 'three/webgpu';
import { Fn, outputStruct, struct, uniform, uv, vec4 } from 'three/tsl';
import type { FamilyName, FinishSpec } from '../finishes';
import { mineral } from './mineral';
import { assign, inCells, uniformsFor, type F, type Family, type V2, type V3, type Value } from './noise';
import { profile } from './profile';
import { scatter } from './scatter';
import { timber } from './timber';
import { weave } from './weave';

const FAMILIES: Record<FamilyName, Family<Record<string, Value>>> = { mineral, timber, weave, scatter, profile } as never;
export const FAMILY_NAMES = Object.keys(FAMILIES) as FamilyName[];

const Sample = struct({ albedo: 'vec3', height: 'float', roughness: 'float', take: 'float' }, 'PatternSample');

/** Draws any finish of one family over a target: albedo and how much paint takes, then height and roughness. */
export interface PatternPainter { readonly material: NodeMaterial; set(spec: FinishSpec): void }

export function createPainter(name: FamilyName): PatternPainter {
  const family = FAMILIES[name], u = uniformsFor(family.defaults), size = uniform(new Vector2(1, 1)), depth = uniform(1), material = new NodeMaterial();
  const sample = Fn(() => Sample({ ...family.build(uv().toVar() as unknown as V2, u, size as unknown as V2, depth as unknown as F) } as never))() as unknown as { get(name: string): Node };
  material.name = `pattern.${name}`;
  material.fragmentNode = outputStruct(vec4(sample.get('albedo') as V3, sample.get('take') as F), vec4(sample.get('height') as F, sample.get('roughness') as F, 0, 1));
  return {
    material,
    set(spec): void {
      size.value.set(...spec.size);
      depth.value = spec.depth;
      assign(u, inCells(family, spec.look as Record<string, Value>, spec.size));
    },
  };
}
