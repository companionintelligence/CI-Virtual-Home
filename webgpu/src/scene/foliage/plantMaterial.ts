import { CustomBlending, DoubleSide, MeshStandardNodeMaterial, OneFactor, OneMinusSrcAlphaFactor, PhysicalLightingModel, type LightsNode, type Node, type NodeBuilder, type Texture, type TextureNode, type WebGPURenderer, ZeroFactor } from 'three/webgpu';
import {
  Fn, If, attribute, cameraPosition, cameraViewMatrix, context, diffuseColor, float, int, interleavedGradientNoise, ivec2, max, mix, normalView, positionPrevious, positionView, positionViewDirection, positionWorld, renderGroup, screenCoordinate, select, sin, smoothstep, specularColor, specularColorBlended, specularF90, texture, textureLoad, time, uint, uniform,
  varyingProperty, vec2, vec3, vec4, vertexIndex,
} from 'three/tsl';
import type { Cutaway } from '../../rendering/tsl/cutaway';
import type { SkyUniforms } from '../../rendering/tsl/skyNode';
import type { WinterState } from '../../rendering/tsl/winterNode';
import type { TierFeatures } from '../../core/features';
import { breeze } from '../living/weather';
import { BLOOMING, DETAIL_LAYERS, FIRST_PICTURE, PICTURES } from './detail';
import { BANK, CARD, CLUSTER_VERTICES, LEAFY_U, LEAFY_V, SHEENS, SPACE, SPACE_MIN, SWAY_MAX, TEXELS_WIDE } from './meshlets';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>; type U = Node<'uint'>; type U4 = Node<'uvec4'>;
type LightInput = Parameters<PhysicalLightingModel['direct']>[0];

/** Texels that describe a plant: place and leaf color; turn, tone and bloom color; size and how far it is lifted off its place. */
export const PLANT_TEXELS = 3, PLANTS_WIDE = 512;
/** A color as one float: 8 bits a channel, square-root encoded. */
export const packColor = (c: readonly [number, number, number]): number => { const b = (v: number): number => Math.min(255, Math.max(0, Math.round(Math.sqrt(v) * 255))); return b(c[0]) + b(c[1]) * 256 + b(c[2]) * 65536; };
export const unpackColor = (v: F): V3 => { const c = vec3(v.mod(256), v.div(256).floor().mod(256), v.div(65536).floor()).div(255); return c.mul(c) as unknown as V3; };

let drawn = 0;
/** When plants were last drawn. A page at rest leaves out frames that three counts, so three's own step would tell less motion than there was. After a longer pause there is no picture left to go on from. */
const earlier = uniform(0).setGroup(renderGroup).onFrameUpdate(({ time: now }) => { const last = Math.max(drawn, now - 0.1); drawn = now; return last; }) as unknown as F;
/** Moves a point of a plant with the wind, and tells the passes that build on the last frame where it was then. */
export const swayed = (builder: NodeBuilder, still: V3, reach: F): V3 => {
  if ((builder as unknown as { needsPreviousData(): boolean }).needsPreviousData()) positionPrevious.assign(still.add(breeze(still, reach, earlier)));
  return still.add(breeze(still, reach, time as unknown as F)) as unknown as V3;
};

/**
 * How far the light of the open sky on plants goes toward white. Under a fixed white balance grass in the shade would turn teal; an eye, or
 * a camera that adapts, still sees it green.
 */
const ADAPTED = 0.8;
/** Light on a dense growth of leaves, and on ground that is covered by one. */
class GrowthLight extends PhysicalLightingModel {
  constructor(private readonly adapted: number) { super(); }

  override indirect(builder: NodeBuilder): void {
    const { irradiance } = builder.context as unknown as { irradiance: V3 & { assign(v: unknown): void } };
    if (this.adapted > 0) irradiance.assign(mix(irradiance, vec3(irradiance.dot(vec3(0.2126, 0.7152, 0.0722))), this.adapted));
    super.indirect(builder);
  }
}
/** For a material that takes no contact shadows. They are searched for in the picture's depth, where a leaf with the sun behind it finds only itself, and ground under grass every blade. */
const noContact = (): NonNullable<MeshStandardNodeMaterial['contextNode']> => context({ shadowLight: null }) as unknown as NonNullable<MeshStandardNodeMaterial['contextNode']>;
/** The dark that the picture's depth lays around things blots a lawn farther off, whose blades are as fine as its steps: less of it counts there. */
export const softenOcclusion = (material: MeshStandardNodeMaterial): void => {
  const setup = material.setupAmbientOcclusion;
  material.setupAmbientOcclusion = (builder) => { const around = builder.context as { ao?: F }; if (around.ao) around.ao = mix(around.ao, float(1), smoothstep(1.5, 7, positionView.z.negate()).mul(0.75)) as unknown as F; return setup.call(material, builder); };
};
/** Lights ground as the blades on it are lit. */
export const lightAsGrowth = (material: MeshStandardNodeMaterial): void => { material.setupLightingModel = () => new GrowthLight(ADAPTED); material.contextNode = noContact(); softenOcclusion(material); };

/**
 * What the sun and the sky leave among the leaves of a crown, handed on from one to the next: a small, yellowish green share of the light on open ground, which also
 * reaches those that neither can see. Shaded leaves are dark green by it, not black.
 */
export const amongLeaves = ({ groundLuminance }: SkyUniforms): V3 => vec3(0.24, 0.34, 0.3).mul(groundLuminance) as unknown as V3;

/** Leaves pass on part of the sun that strikes their far side, shadows included. */
class LeafLight extends GrowthLight {
  constructor(private readonly passed: V3, private readonly around: V3 | null, adapted: number, private readonly hills: LeafMaterial['hills']) { super(adapted); }

  override indirect(builder: NodeBuilder): void {
    if (this.around) (builder.context as unknown as { reflectedLight: { directDiffuse: V3 & { addAssign(v: unknown): void } } }).reflectedLight.directDiffuse.addAssign(diffuseColor.rgb.mul(this.hills ? this.around.mul(this.hills.sky) : this.around));
    super.indirect(builder);
  }

  override direct(light: LightInput, builder: NodeBuilder): void {
    const input = this.hills ? { ...light, lightColor: (light as unknown as { lightColor: V3 }).lightColor.mul(this.hills.sun) } as unknown as LightInput : light;
    const { lightDirection, lightColor, reflectedLight } = input as unknown as { lightDirection: V3; lightColor: V3; reflectedLight: { directDiffuse: V3 & { addAssign(v: unknown): void } } };
    reflectedLight.directDiffuse.addAssign(this.passed.mul(lightColor).mul(normalView.dot(lightDirection).negate().add(0.12).max(0)).div(Math.PI));
    super.direct(input, builder);
  }
}
export class LeafMaterial extends MeshStandardNodeMaterial {
  /** Color of the light that comes through. */
  passed: V3 = vec3(0) as unknown as V3;
  /** Whether it grows outdoors, see `ADAPTED`. */
  grown = false;
  /** Light among the leaves, see `amongLeaves`. */
  around: V3 | null = null;
  /** The shares of the sun and of the sky that the hills around leave it. */
  hills: { sun: F; sky: F } | null = null;
  /** Whether it is left out of the pass that finds the ambient occlusion of tier 1, which then only knows what is behind it. */
  unknown = false;
  /** How much of the sky its gloss finds to mirror. */
  open: F = float(1) as unknown as F;
  override contextNode = noContact();
  override setupAmbientOcclusion(builder: NodeBuilder): ReturnType<MeshStandardNodeMaterial['setupAmbientOcclusion']> {
    if (this.unknown) (builder.context as { ao?: F }).ao = float(1) as unknown as F;
    return super.setupAmbientOcclusion(builder);
  }
  override setupLightingModel(): PhysicalLightingModel { return new LeafLight(this.passed, this.around, this.grown ? ADAPTED : 0, this.hills); }
  /** The normals of a crown follow its surface, so with the sun behind it some turn away from the viewer: there is no gloss to see on that side, and little at the rim. */
  override setupSpecular(): void {
    super.setupSpecular();
    if (!this.grown) return;
    const seen = smoothstep(0, 0.5, normalView.dot(positionViewDirection)).mul(this.open).toVar();
    specularColor.assign(specularColor.rgb.mul(seen)); specularColorBlended.assign(specularColorBlended.rgb.mul(seen)); specularF90.assign(seen.mul(0.4));
  }
}

/** Whether what is drawn now only prepares the ambient occlusion of tier 1. Leaves are too fine for its few samples, and drawing them twice costs more than it shows. */
export const preparesOcclusion = (renderer: WebGPURenderer, { screenSpace }: TierFeatures): boolean => screenSpace === null && renderer.getMRT()?.has('emissive') === false;

export interface PlantSource {
  /** Packed vertices, `TEXELS_WIDE` across. */ vertices: Texture; /** `PLANT_TEXELS` per plant. */ plants: Texture; detail: Texture; sky: SkyUniforms; lights: LightsNode;
  /** Light on the relief of veins, bark and clipped leaves. Without it, twigs still have some. */ fine: boolean; /** The picture has several samples a pixel, which smooth the outline of leaves on cards. */ smooth: boolean;
  /** Cuts the home open, with what stands on it. */ cut?: Cut | undefined; /** Snow and frost on it. */ winter?: WinterState | null | undefined;
}
/** Says which side of the home a plane has cut off. */
export type Cut = Pick<Cutaway, 'region' | 'plane' | 'cutting'>;
/** `solid` keeps early depth tests; `masked` has holes: twigs on cards, and the few plants that are changing their level; `shade` only casts shadows. */
export type PlantPass = 'solid' | 'masked' | 'shade';
/** Second number of a pick: how much of the plant is there, 0 to 255, and these flags. `THIN`: that is all there is of it, rather than a step from one level to the next. `HUNG`: it stands on the home. */
export const FADED = 255, GOING = 256, COARSE = 512, THIN = 1024, HUNG = 2048;
/** Kinds of surface from this one on are pictures, near and far versions in turn. */
const PICTURE_KIND = 8;
/** Kinds above this one are twigs in winter, thin strokes that a small picture would lose. */
const LEAFLESS = PICTURE_KIND + PICTURES.indexOf('bare') * 2 - 0.5;

/** Draws clusters of the shared pool: every instance is one cluster of one plant, given by the attribute `pick`. */
export function plantMaterial({ vertices, plants, detail, sky, lights, fine, smooth: soft, cut, winter }: PlantSource, pass: PlantPass): MeshStandardNodeMaterial {
  const material = new LeafMaterial({ side: DoubleSide, metalness: 0 }), masked = pass !== 'solid', paint = varyingProperty('vec4', 'vPaint') as unknown as V4, facing = varyingProperty('vec4', 'vFacing') as unknown as V4, spot = varyingProperty('vec4', 'vSpot') as unknown as V4, fade = varyingProperty('vec2', 'vFade') as unknown as V2;
  material.name = `plants.${pass}`;
  material.grown = true; material.unknown = soft; material.around = amongLeaves(sky);
  const load = (map: Texture, at: unknown): TextureNode => textureLoad(map, at as V2) as unknown as TextureNode, spotOf = (x: unknown, y: unknown): unknown => ivec2(int(x as U), int(y as U));

  material.positionNode = Fn((builder: NodeBuilder) => {
    const pick = attribute<'uvec2'>('pick', 'uvec2'), first = pick.x.bitAnd(0xffff).mul(CLUSTER_VERTICES), plant = pick.x.shiftRight(16);
    const id = first.add(uint(vertexIndex)).toVar(), w = (load(vertices, spotOf(id.mod(TEXELS_WIDE), id.div(TEXELS_WIDE))) as unknown as U4).toVar();
    const column = plant.mod(PLANTS_WIDE).mul(PLANT_TEXELS), row = plant.div(PLANTS_WIDE), info = (i: number): V4 => (load(plants, spotOf(column.add(i), row)) as unknown as V4).toVar() as unknown as V4;
    const place = info(0), turn = info(1), size = info(2), part = (word: U, shift: number, mask: number): F => float(word.shiftRight(shift).bitAnd(mask)) as unknown as F;
    const local = vec3(part(w.x, 0, 0xffff), part(w.x, 16, 0xffff), part(w.y, 0, 0xffff)).mul(SPACE / 65535).add(vec3(...SPACE_MIN)).mul(size.xyz).toVar();
    const spin = (v: V3): V3 => vec3(v.x.mul(turn.x).add(v.z.mul(turn.y)), v.y, v.z.mul(turn.x).sub(v.x.mul(turn.y))) as unknown as V3;
    const still = place.xyz.add(spin(local as unknown as V3)).toVar();
    if (pass !== 'shade') still.y.addAssign(size.w);
    const through = part(w.w, 5, 7).toVar(), role = w.w.bitAnd(3).toVar(), card = role.equal(uint(3)).and(through.greaterThan(CARD - 0.5)).toVar(), picture = through.sub(CARD).add(part(w.w, 3, 3).mul(BANK)).toVar(), across = part(w.w, 16, 255).div(127.5).sub(1), along = part(w.w, 24, 255).div(255).toVar();
    // Leaves are kind 0 and petals 1; from 2 on come the kinds of bark, then smooth skin (6), the leafy one (7) and the pictures, which cards show from the tip of the twig down.
    const kind = select(card, picture.mul(2).add(PICTURE_KIND).add(select(pick.y.bitAnd(COARSE).notEqual(uint(0)), float(1), float(0))), select(role.equal(uint(0)), through.add(2), select(role.equal(uint(3)), through.add(6), select(role.equal(uint(1)), float(0), float(1)))));
    spot.assign(vec4(across, select(card, along.oneMinus(), along), kind, select(card, part(w.w, 2, 1).mul(SHEENS[1] - SHEENS[0]).add(SHEENS[0]), part(w.w, 2, 7).div(7))));
    // The sun falls into the side of a home that a plane has cut off, and past what stood there.
    if (pass === 'shade') return cut ? select(pick.y.bitAnd(HUNG).notEqual(uint(0)).and(cutOff(cut, place.xyz as unknown as V3)), place.xyz, still) : still;
    const ox = part(w.y, 16, 255).div(127.5).sub(1).toVar(), oz = part(w.y, 24, 255).div(127.5).sub(1).toVar(), oy = float(1).sub(ox.abs()).sub(oz.abs()).toVar(), under = oy.negate().max(0).toVar();
    const n = vec3(ox.add(select(ox.lessThan(0), under, under.negate())), oy, oz.add(select(oz.lessThan(0), under, under.negate()))).div(size.xyz);
    const own = vec3(part(w.z, 0, 255), part(w.z, 8, 255), part(w.z, 16, 255)).div(255).toVar(), color = own.mul(own).toVar(), blooming = [...BLOOMING].map((name) => card.and(picture.equal(float(PICTURES.indexOf(name))))).reduce((any, one) => any.or(one), role.equal(uint(2)));
    If(blooming, () => { color.mulAssign(unpackColor(turn.w as unknown as F).mul(4)); }).ElseIf(role.notEqual(uint(0)), () => { color.mulAssign(unpackColor(place.w as unknown as F).mul(4)); });
    // Growth is lusher here and sparser there, over a few hand's breadths, whatever the plant.
    const lush = sin(still.x.mul(5.3).add(sin(still.z.mul(3.9)).mul(1.4))).mul(sin(still.z.mul(4.7).add(sin(still.y.mul(5.1)).mul(1.6)))).add(sin(still.y.mul(6.7).add(still.x.mul(2.9)).sub(still.z.mul(3.1))).mul(0.6)), green = role.equal(uint(1)).or(role.equal(uint(3)));
    paint.assign(vec4(color.mul(turn.z).mul(select(green, lush.mul(0.095).add(1), float(1))), part(w.w, 8, 255).div(255)));
    facing.assign(vec4(cameraViewMatrix.mul(vec4(spin(n.normalize() as unknown as V3), 0)).xyz, select(card, float(0.62), select(role.equal(uint(0)), float(0), through.div(7)))));
    const share = float(pick.y.bitAnd(FADED)).div(FADED);
    fade.assign(vec2(select(pick.y.bitAnd(THIN).notEqual(uint(0)), share.add(2), share.mul(select(pick.y.bitAnd(GOING).notEqual(uint(0)), float(-1), float(1)))), size.w));
    const reach = part(w.z, 24, 255).mul(SWAY_MAX / 255).mul(size.y).toVar();
    return swayed(builder, still as unknown as V3, reach as unknown as F);
  })() as unknown as V3;

  const kind = spot.z.add(0.5).floor().toVar(), card = kind.greaterThan(PICTURE_KIND - 0.5), solid = kind.greaterThan(1.5).and(card.not()), leafy = kind.equal(float(7)), smooth = kind.equal(float(6)).or(kind.equal(float(2))), distance = cameraPosition.sub(positionWorld).length();
  const at = select(leafy, vec2(spot.x.mul(LEAFY_U), spot.y.mul(LEAFY_V)), select(solid, vec2(spot.x.mul(1.5), spot.y.mul(32)), vec2(spot.x.mul(0.5).add(0.5), spot.y))), layer = select(leafy, float(DETAIL_LAYERS.foliage), select(kind.greaterThan(2.5).and(kind.lessThan(5.5)), kind.sub(2), select(solid, float(DETAIL_LAYERS.plain), select(card, kind.sub(PICTURE_KIND - FIRST_PICTURE), float(DETAIL_LAYERS.leaf)))));
  // The rim of a leaf is a few texels wide already, so twigs are read one size sharper than usual.
  const seen = (texture(detail, at) as unknown as { depth(layer: unknown): { bias(b: unknown): V4 & { toVar(): V4 } } }).depth(layer.toInt()).bias(select(card, float(-1), float(0))).toVar();
  // A twig seen from the edge of its card would show its leaves as streaks; there it gives way to the ones that face the viewer, half a leaf at a time, as each leans its own way.
  const ahead = smoothstep(0.28, 0.32, positionView.dFdx().cross(positionView.dFdy()).normalize().dot(positionView.normalize()).abs().add(seen.y.add(seen.z).sub(1).mul(0.16)));
  // Where a leaf is smaller than two texels a picture averages it with air, which thins it out; it gets back what it lost.
  const smaller = max(at.dFdx().length(), at.dFdy().length()).mul(256).max(1).log2().toVar(), open = select(card, coverOf(seen.a.mul(smaller.sub(2.5).max(0).mul(0.2).add(1)).mul(winter ? select(kind.greaterThan(LEAFLESS), smaller.mul(0.75).add(1), float(1)) : 1) as unknown as F).mul(pass === 'shade' ? float(1) : select(kind.lessThan(PICTURE_KIND + PICTURES.indexOf('head') * 2), ahead, float(1))), float(1));
  if (pass === 'shade') { material.maskNode = open.greaterThan(0.5) as unknown as typeof material.maskNode; return material; }
  const picture = kind.sub(PICTURE_KIND).mul(0.5).floor(), floral = [...BLOOMING].map((name) => picture.equal(float(PICTURES.indexOf(name)))).reduce((any, one) => any.or(one), kind.equal(float(1)));
  // Where several leaves share a pixel the picture has only their mean, and a crown would fall into flat patches: the contrast that is left counts for more there.
  const leafed = card.and(floral.not()), bolder = select(leafed, smaller.min(4).mul(0.36).add(1), float(1)).toVar(), tone = select(kind.equal(float(1)), seen.a.mul(2), select(card, seen.r.mul(2).sub(1).mul(bolder).add(1).max(0.42), seen.r.mul(2)));
  const albedo = within(paint).rgb.mul(tone).toVar();
  material.colorNode = albedo;
  let snowed: F | null = null;
  const plain = facing.xyz.normalize();
  material.normalNode = fine ? Fn(() => {
    // The tangent frame comes from the picture itself: how place and pattern change from one pixel to the next.
    const n = plain.toVar(), px = positionView.dFdx().toVar(), py = positionView.dFdy().toVar(), ax = at.dFdx().toVar(), ay = at.dFdy().toVar(), across = py.cross(n), along = n.cross(px);
    const t = across.mul(ax.x).add(along.mul(ay.x)).toVar(), b = across.mul(ax.y).add(along.mul(ay.y)).toVar(), scale = max(t.dot(t), b.dot(b)).max(1e-20).inverseSqrt();
    const slope = seen.yz.mul(2).sub(1).mul(select(leafy, float(1.1), select(solid, select(smooth, float(0.6), float(2.2)), select(card, bolder.mul(1.7), float(0.9)))));
    return n.sub(t.mul(slope.x).add(b.mul(slope.y)).mul(scale)).normalize();
  // The leaves of a twig lie every way, so any frame will do for them.
  })() as unknown as V3 : plain.add(select(card, vec3(seen.yz.mul(2).sub(1).mul(bolder).mul(1.4), 0), vec3(0))).normalize() as unknown as V3;
  if (winter) {
    // Wood carries it along its upper side, a twig where its shoots are lit from above, and leaves in winter hold a good deal of it.
    const share = winter.onLeaves((material.normalNode as unknown as V3).dot(cameraViewMatrix.mul(vec4(0, 1, 0, 0)).xyz).add(select(card, tone.sub(1).mul(0.35).add(select(kind.greaterThan(LEAFLESS), float(0), float(0.26))), float(0))) as unknown as F).toVar() as unknown as F;
    material.colorNode = winter.blanched(albedo as unknown as V3, share);
    // Nothing shines through wood.
    snowed = share.oneMinus().mul(select(kind.greaterThan(LEAFLESS), float(0), float(1))) as unknown as F;
  }
  // Gloss that no longer resolves would sparkle, so it broadens with distance, and the small curved leaves on a card have a satin one.
  material.roughnessNode = mix(float(0.88), select(card, float(0.54), float(0.32)), spot.w.clamp(0, 1)).add(distance.mul(0.012)).min(0.9);
  // Leaves far inside a crown still see some of the sky between the others.
  material.aoNode = select(solid.and(leafy.not()), within(paint).a, within(paint).a.pow(0.75)).mul(select(solid.and(kind.notEqual(float(6))), seen.a.mul(2).min(1), float(1)));
  material.passed = albedo.mul(select(floral, vec3(1), vec3(1.25, 1.35, 0.45))).mul(within(facing).w.mul(1.25)).mul(snowed ?? 1) as unknown as V3;
  // Looked up a little toward the light: the shadow map holds larger leaves than the ones drawn, and each would shade itself.
  // On an opened home, where the plant really stands.
  material.receivedShadowPositionNode = positionWorld.add(sky.lightDirection.mul(select(solid.and(leafy.not()), float(0.02), float(0.1)))).sub(vec3(0, fade.y, 0));
  material.lightsNode = lights;
  if (!masked) return material;
  // Twigs right before the lens give way, or one would look at the strokes they are drawn with.
  const clear = select(card, smoothstep(0.38, 0.52, distance), float(1)).toVar();
  const grain = interleavedGradientNoise(screenCoordinate.xy), thin = fade.x.greaterThan(1.5), cover = open.mul(clear).mul(select(thin, fade.x.sub(2), float(1))).toVar() as unknown as F;
  const level = thin.or(select(fade.x.lessThan(0), grain.greaterThanEqual(fade.x.negate()), grain.lessThan(fade.x)));
  material.maskNode = (soft ? cover.greaterThan(0.04) : open.greaterThan(0.5).and(thin.not().and(clear.equal(1)).or(restless().lessThan(cover)))).and(level) as unknown as typeof material.maskNode;
  if (soft) coverSamples(material, cover);
  return material;
}

/** Whether a plane has cut off the side of a home where something stands. */
export const cutOff = ({ region, plane, cutting }: Cut, at: V3): Node<'bool'> => cutting.greaterThan(0.5).and(at.x.greaterThan(region.x)).and(at.z.greaterThan(region.y)).and(at.x.lessThan(region.z)).and(at.z.lessThan(region.w)).and(plane.xyz.dot(at).greaterThan(plane.w)) as unknown as Node<'bool'>;
/** Noise that is another one in every frame, for the temporal pass to average. */
export const restless = (): F => interleavedGradientNoise(screenCoordinate.xy.add(time.mul(60).floor().mod(64).mul(5.588238))) as unknown as F;

/** Keeps what vertices hand on to its range: where a leaf covers only a corner of a pixel, the pixel's middle lies outside of it and would get far more. */
export const within = (value: V4): V4 => value.clamp(0, 1) as unknown as V4;

/** Share of a pixel inside the outline that a picture's alpha draws where it crosses `edge`. */
export const coverOf = (alpha: F, edge: F | number = 0.5): F => { const a = alpha.toVar(); return a.sub(edge).div(a.fwidth().max(0.02)).add(0.5).clamp(0, 1).toVar() as unknown as F; };
/** Lets that share pick how many samples of the pixel are drawn. The picture itself stays opaque. */
export function coverSamples(material: LeafMaterial, cover: F): void {
  material.opacityNode = cover;
  material.alphaToCoverage = true;
  material.blending = CustomBlending;
  material.blendSrc = OneFactor; material.blendDst = ZeroFactor; material.blendSrcAlpha = OneFactor; material.blendDstAlpha = OneMinusSrcAlphaFactor;
}
