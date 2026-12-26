import { DoubleSide, MeshStandardNodeMaterial, PhysicalLightingModel, type LightsNode, type Node, type NodeBuilder, type Texture } from 'three/webgpu';
import { attribute, float, Fn, max, mix, normalView, normalViewGeometry, positionView, positionViewDirection, select, smoothstep, specularColor, specularColorBlended, texture, uv, varying, vec3 } from 'three/tsl';
import type { TierFeatures } from '../core/features';
import type { HomeMaterials } from '../scene/HomeMaterials';
import { modelLights } from '../scene/models/modelMaterial';
import { coverOf, coverSamples, restless, type LeafMaterial } from '../scene/foliage/plantMaterial';

type F = Node<'float'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;
type Light = { addAssign(v: unknown): void };

/** How far around the edge of its shadow a face still gets sunlight, and what of it comes back out of skin there: red travels farthest. */
const WRAP = 0.32, THROUGH = [1, 0.32, 0.16] as const;
/** What leaves shade on a body leaves on the light around it. Cloth is bright enough by itself; a sleeve against the light has a pale rim of fibers. */
const FUZZ = 0.35;

/** Light enters skin and comes out beside where it fell, which softens the edge of a shadow on a face and turns it red. */
class FigureLight extends PhysicalLightingModel {
  constructor(private readonly skin: F, private readonly albedo: V3) { super(); }

  override direct(input: Parameters<PhysicalLightingModel['direct']>[0], builder: NodeBuilder): void {
    const { lightDirection, lightColor, reflectedLight } = input as unknown as { lightDirection: V3; lightColor: V3; reflectedLight: { directDiffuse: Light } };
    const level = normalView.dot(lightDirection), wrapped = level.add(WRAP).div(1 + WRAP).max(0), more = wrapped.mul(wrapped).sub(level.max(0)).max(0);
    reflectedLight.directDiffuse.addAssign(this.albedo.mul(vec3(...THROUGH)).mul(lightColor).mul(more.mul(this.skin).div(Math.PI)));
    super.direct(input, builder);
  }
}

class FigureMaterial extends MeshStandardNodeMaterial {
  skin: F = float(0) as unknown as F;
  albedo: V3 = vec3(0) as unknown as V3;
  /** How much of the light around finds its way to a place on the body. */
  open: F = float(1) as unknown as F;
  /** What of its mirror image is left: hair of many small leaves has none, each would shine like a scrap of metal. */
  gleam: F = float(1) as unknown as F;
  override setupLightingModel(): PhysicalLightingModel { return new FigureLight(this.skin, this.albedo); }
  /** Under a chin, in a sleeve and in the corner of an eye there is little to mirror. */
  override setupSpecular(): void {
    super.setupSpecular();
    const seen = smoothstep(0.1, 0.75, this.open).mul(this.gleam).toVar();
    specularColor.assign(specularColor.rgb.mul(seen)); specularColorBlended.assign(specularColorBlended.rgb.mul(seen));
  }
  // The zone lights bring the ambient light, so the scene's own environment must stay out.
  override setupEnvironment(): null { return null; }
}

export interface Pictures { color: Texture; /** Slope in red and green, roughness in blue; for strands of hair how much of them is there. */ detail: Texture }

/** The one material of a figure: skin, eyes, cloth, leather and hair, lit like everything of the home that no light on file knows of. `open`: for the opened home, which cuts it like everything else. */
export function figureMaterial({ color, detail }: Pictures, materials: HomeMaterials, features: TierFeatures, open: boolean, lights: LightsNode = modelLights(materials, open), /** Hair of many small leaves. */ leaves = false): MeshStandardNodeMaterial {
  const { zones, cutaway } = materials, material = new FigureMaterial({ side: DoubleSide, metalness: 0 }), shade = varying(attribute<'vec4'>('shade', 'vec4')) as unknown as V4, at = uv();
  material.name = `figure${open ? '/open' : ''}`;
  const seen = (texture(detail, at) as unknown as V4).toVar(), hair = shade.z.greaterThan(0.5), skin = shade.y.mul(select(hair, float(0), float(1))).toVar() as unknown as F, eye = smoothstep(0.4, 0.9, shade.w).toVar() as unknown as F;
  const rim = normalView.dot(positionViewDirection).abs().oneMinus().toVar(), ao = shade.x.toVar() as unknown as F, plain = (texture(color, at) as unknown as V4).rgb;
  // Fibers that stand off cloth catch light from behind; skin and eyes have none.
  const fuzz = rim.pow(4).mul(FUZZ).mul(skin.oneMinus()).mul(eye.oneMinus());
  // The whites of eyes in the source are as bright as paper. Lids shade them.
  const albedo = plain.mul(mix(float(1), float(0.8), eye)).mul(fuzz.add(1)).toVar() as unknown as V3;
  // The scalp under them is painted dark on the head, in the upper right quarter of the picture.
  const matt = leaves ? max(select(hair, float(1), float(0)), smoothstep(0.03, 0.07, plain.dot(vec3(0.21, 0.72, 0.07))).oneMinus().mul(select(at.x.greaterThan(0.5).and(at.y.lessThan(0.42)), float(1), float(0)))).toVar() : null;
  material.colorNode = albedo;
  material.albedo = albedo; material.skin = skin; material.open = ao; if (matt) material.gleam = mix(float(1), float(0.12), matt) as unknown as F;
  material.normalNode = Fn(() => {
    // The tangent frame comes from the picture itself: how place and pattern change from one pixel to the next.
    // A lock of hair is a leaf that is seen from either side, and its normals may point either way. Lit by its back it would be a dark patch with straight edges.
    const leaf = normalViewGeometry.mul(select(normalViewGeometry.dot(positionViewDirection).lessThan(0), float(-1), float(1))), n = select(hair, leaf.add(positionViewDirection.mul(0.35)).normalize(), normalView).toVar(), px = positionView.dFdx().toVar(), py = positionView.dFdy().toVar(), ax = at.dFdx().toVar(), ay = at.dFdy().toVar(), across = py.cross(n), along = n.cross(px);
    const t = across.mul(ax.x).add(along.mul(ay.x)).toVar(), b = across.mul(ax.y).add(along.mul(ay.y)).toVar(), scale = max(t.dot(t), b.dot(b)).max(1e-20).inverseSqrt();
    const slope = seen.xy.mul(2).sub(1).mul(select(hair, float(0), float(1))).mul(eye.oneMinus()).toVar();
    return n.add(t.mul(slope.x).sub(b.mul(slope.y)).mul(scale)).normalize();
  })() as unknown as typeof material.normalNode;
  material.roughnessNode = (matt ? mix(seen.z, float(0.95), matt) : select(hair, float(0.5), seen.z)).clamp(0.08, 1) as unknown as typeof material.roughnessNode;
  // Skin passes on part of what shade takes away, and a fold is never as dark as a crack in stone.
  material.aoNode = mix(ao, ao.sqrt(), max(skin.mul(0.7), select(hair, float(1), float(0)))).mul(mix(float(1), float(0.75), eye)) as unknown as typeof material.aoNode;
  material.lightsNode = lights;
  material.userData.outdoors = zones.outdoors;
  if (open) {
    cutaway.open(material, { samples: features.screenSpace ? 1 : 4, solid: false });
    material.userData.raised = cutaway.raised(zones.own, zones.metered, false);
  }
  // Strands thin out toward their ends, and somebody who comes out of a light or goes back into it is there by a share: samples of a pixel where it has several, and else noise that the temporal pass averages.
  const shown = varying((attribute<'vec4'>('paint', 'vec4') as unknown as V4).x) as unknown as F, strand = select(hair, coverOf(seen.x as unknown as F, 0.42), float(1)).mul(shown).toVar() as unknown as F, before = material.maskNode as unknown as Node<'bool'> | null, there = features.screenSpace ? strand.greaterThan(restless().mul(0.98).add(0.01)) : strand.greaterThan(0.04);
  material.maskNode = (before ? before.and(there) : there) as unknown as typeof material.maskNode;
  if (!features.screenSpace) coverSamples(material as unknown as LeafMaterial, before && material.opacityNode ? (material.opacityNode as unknown as F).mul(strand) as unknown as F : strand);
  return material;
}
