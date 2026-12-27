import { MeshPhysicalNodeMaterial, MeshStandardNodeMaterial, type LightsNode, type Material, type MeshPhysicalMaterial, type MeshStandardMaterial } from 'three/webgpu';
import { materialEmissive, mix, vec3 } from 'three/tsl';
import type { TierFeatures } from '../../core/features';
import type { F, V3 } from '../../rendering/materials/patterns';
import { windowFilm, windowLight } from '../../rendering/toneMapping';
import { upTo, type HomeMaterials } from '../HomeMaterials';

/** How bright a surface shines whose file says that it gives light at full strength: nits, as bright as a screen, and how far above white that may be in the picture. */
const SHINES = 400, MOST = 3;
/** What a material keeps as its own when it takes over the numbers and pictures of another. */
const OWN = new Set(['uuid', 'type', 'version', 'userData', 'name', 'side']);

/** The lights of a home for things that its light on file knows nothing of: the probe and the lamps of the room they stand in, and the sun. */
export function modelLights({ zones, cutaway }: HomeMaterials, open: boolean): LightsNode {
  const film = open ? null : mix(windowFilm, 1, zones.outdoors) as unknown as F;
  return zones.lights({ place: open ? cutaway.place : null, film, sunshine: film ? mix(windowLight, vec3(1), zones.outdoors) as unknown as V3 : cutaway.sunshine(zones.metered) });
}

/** A material of a glTF file as one of this home's: its own colors and pictures, lit by the room it stands in. `open`: for the opened home, which cuts it like everything else. */
export function modelMaterial(source: Material, materials: HomeMaterials, features: TierFeatures, lights: LightsNode, open: boolean): MeshStandardNodeMaterial {
  const { zones, cutaway } = materials, from = source as MeshPhysicalMaterial & Record<string, unknown>;
  // Lacquer, velvet and the like cost another round of lighting, which phones do without.
  const material = (from.isMeshPhysicalMaterial && features.diffuseCones > 1 ? new MeshPhysicalNodeMaterial() : new MeshStandardNodeMaterial()) as MeshStandardNodeMaterial & Record<string, unknown>;
  for (const key of Object.keys(material)) if (!OWN.has(key) && key in from) material[key] = from[key];
  material.name = `model:${source.name || 'plain'}${open ? '/open' : ''}`;
  material.side = source.side;
  // A material without light of its own in the file is drawn as a matte one: here everything is lit.
  if (!(source as MeshStandardMaterial).isMeshStandardMaterial) { material.roughness = 1; material.metalness = 0; }
  if (from.emissive && from.emissiveIntensity > 0 && Math.max(from.emissive.r, from.emissive.g, from.emissive.b) > 0) material.emissiveNode = (materialEmissive as unknown as V3).mul(upTo(SHINES, MOST));
  // Light that is bent on its way through glass would take a second picture of the room. A thin tinted pane does not.
  if ((from.transmission ?? 0) > 0) { material.transparent = true; material.opacity = Math.min(from.opacity, 1 - 0.8 * from.transmission); material.depthWrite = false; if ('transmission' in material) material.transmission = 0; }
  material.lightsNode = lights;
  // The zone lights bring the ambient light, so the scene's own environment must stay out.
  (material as unknown as { setupEnvironment(): null }).setupEnvironment = () => null;
  material.userData.outdoors = zones.outdoors;
  if (open) {
    cutaway.open(material, { samples: features.screenSpace ? 1 : 4, solid: false });
    if (!material.transparent) material.userData.raised = cutaway.raised(zones.own, zones.metered, false);
  } else if (!material.transparent) material.maskShadowNode = cutaway.standing as unknown as MeshStandardNodeMaterial['maskShadowNode'];
  return material;
}
