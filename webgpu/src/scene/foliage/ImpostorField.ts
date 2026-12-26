import { BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Sphere, Vector3, type Camera, type LightsNode, type Node, type NodeBuilder, type Texture, type WebGPURenderer } from 'three/webgpu';
import {
  Fn, attribute, cameraPosition, cameraViewMatrix, cos, cross, float, floor, fract, int, interleavedGradientNoise, max, mix, normalize, positionGeometry, positionPrevious, positionWorld, screenCoordinate, select, sin, smoothstep, sub, texture, varying, vec2, vec3, vec4,
} from 'three/tsl';
import type { TierFeatures } from '../../core/features';
import type { SkyUniforms } from '../../rendering/tsl/skyNode';
import type { WinterState } from '../../rendering/tsl/winterNode';
import { ResourceScope, type Disposable } from '../../core/ResourceScope';
import { DETAIL_LAYER, SHADE_LAYER } from '../../rendering/layers';
import { DETAIL_LAYERS } from './detail';
import { ATLAS, blossoms, frameOf, huesOf, isPictured, type Pictured, type Rgb } from './impostorAtlas';
import { amongLeaves, coverOf, coverSamples, LeafMaterial, packColor, preparesOcclusion, restless, unpackColor } from './plantMaterial';
import type { LandLie } from '../landscape/landLie';
import type { HomePlan } from '../plan';
import { recast, SHADELESS, type Standing } from './PlantField';
import { speciesInfo } from './species';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;

/** Pictures of some species, a layer each: brightness and outline, normals above hues. Whoever asked for them disposes them. */
export interface Pictures { bright: Texture; normal: Texture }
export interface ImpostorAtlas extends Disposable {
  /** Fetches the pictures that a home shows and that are not here yet. Its plants can be built once they are. */
  load(plan: HomePlan): Promise<void>;
  pictures(species: readonly Pictured[]): Pictures;
}

/** Whether a plant is shown as a picture from afar: all that have no model, and trees. Shrubs near a home stay models until they are too small to see. */
export const hasPicture = ({ species }: Pick<Standing, 'species'>, distant: boolean): boolean => isPictured(species) && (distant || speciesInfo(species).kind === 'tree');

/** Pictures of plants on upright cards that turn to the camera, lit by the same sun and sky as the models. */
export class ImpostorField implements Disposable {
  readonly mesh: Mesh<InstancedBufferGeometry>;
  /** The plants that have no model, turned to the light: for shadow maps only. */
  readonly shade: Mesh<InstancedBufferGeometry>;
  private readonly scope = new ResourceScope();
  private readonly tints: InstancedBufferAttribute;
  private readonly places: InstancedBufferAttribute;
  private readonly states: InstancedBufferAttribute;
  /** Heights of the middles of the pictures while nothing is lifted. */
  private readonly rest: Float32Array;
  private readonly slots: Int32Array;
  /** The slot of the first plant that also has a model; one without has moved. */
  private readonly first: number;
  private stirred = false;
  private readonly lights: LightsNode;

  /** Plants before `distant` also exist as models: they start out hidden, and cameras inside a room never see their pictures. `detail` is the one of the models. */
  constructor(plants: readonly Standing[], private readonly distant: number, atlas: ImpostorAtlas, { detail, sky, lights, features, winter = null, hills = null }: { detail: Texture; sky: SkyUniforms; lights: LightsNode; features: TierFeatures; winter?: WinterState | null; /** What shades the far ones. */ hills?: LandLie | null }) {
    // The far ones come first, so that leaving out the others only takes a smaller count.
    const pictured = plants.map((_, i) => i).filter((i) => hasPicture(plants[i]!, i >= distant)), order = [...pictured.filter((i) => i >= distant), ...pictured.filter((i) => i < distant)], far = order.filter((i) => i >= distant).length;
    this.first = far; this.lights = lights;
    const species = [...new Set(order.map((i) => plants[i]!.species as Pictured))], pictures = atlas.pictures(species);
    this.scope.own(pictures.bright); this.scope.own(pictures.normal);
    const places = new Float32Array(order.length * 4), states = new Float32Array(order.length * 4), tints = new Float32Array(order.length * 4), hues = new Float32Array(order.length * 4), lies = new Float32Array(order.length * 2).fill(-1);
    this.slots = new Int32Array(plants.length).fill(-1);
    order.forEach((i, slot) => {
      const p = plants[i]!, info = speciesInfo(p.species), tall = p.height / info.height, { across, up, middle, room } = frameOf(p.species), [wood, crown, fruit] = huesOf(p.species as Pictured, p.leaf, p.bloom), pack = (c: Rgb, by: Rgb = [1, 1, 1]): number => packColor([c[0] * by[0] * p.tone, c[1] * by[1] * p.tone, c[2] * by[2] * p.tone]);
      places.set([p.x, p.y + middle * tall, p.z, p.yaw], slot * 4);
      states.set([species.indexOf(p.species as Pictured), across * p.spread, up * tall, middle * room * tall], slot * 4);
      tints.set([...crown.map((v) => v * p.tone), i < distant ? 0 : 1], slot * 4);
      hues.set([pack(wood), pack(fruit), pack(crown, blossoms(p.species) ? PASSED.petals : PASSED.leaves), STRANDS[p.species as Pictured] ?? 1], slot * 4);
      if (hills && i >= distant) lies.set(hills.place(p.x, p.z), slot * 2);
      this.slots[i] = slot;
    });
    hills?.plant(plants.slice(distant).flatMap((p) => { if (!hasPicture(p, true)) return []; const { across, up, middle } = frameOf(p.species as Pictured), tall = p.height / speciesInfo(p.species).height; return [{ x: p.x, z: p.z, middle: middle * tall, high: up * tall, wide: across * p.spread, bare: p.species.startsWith('bare-') }]; }));
    this.rest = Float32Array.from(order, (_, slot) => places[slot * 4 + 1]!);
    const cards = (name: string, count: number, material: LeafMaterial, layer: number, place: InstancedBufferAttribute, state: InstancedBufferAttribute): Mesh<InstancedBufferGeometry> => {
      const geometry = this.scope.own(new InstancedBufferGeometry()), mesh = new Mesh(geometry, this.scope.own(material));
      geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
      geometry.setIndex([0, 1, 2, 0, 2, 3]);
      geometry.instanceCount = count;
      geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
      geometry.setAttribute('place', place);
      geometry.setAttribute('state', state);
      mesh.name = name; mesh.frustumCulled = false; mesh.raycast = () => undefined;
      mesh.layers.set(layer);
      return mesh;
    };
    // Shadows stay where they are whatever is lifted, so they have numbers of their own.
    this.shade = cards('impostors.shade', far, shadeMaterial(pictures, sky), SHADE_LAYER, new InstancedBufferAttribute(places.slice(0, Math.max(1, far) * 4), 4), new InstancedBufferAttribute(states.slice(0, Math.max(1, far) * 4), 4));
    // Where the shade has a height, the pictures have how much of the plant is there.
    order.forEach((_, slot) => { states[slot * 4 + 3] = 1; });
    this.mesh = cards('impostors', order.length, impostorMaterial(pictures, detail, sky, lights, features.screenSpace === null, winter, hills), DETAIL_LAYER, this.places = new InstancedBufferAttribute(places, 4), this.states = new InstancedBufferAttribute(states, 4));
    this.shade.castShadow = true;
    const { geometry } = this.mesh;
    geometry.setAttribute('tint', this.tints = new InstancedBufferAttribute(tints, 4));
    geometry.setAttribute('hues', new InstancedBufferAttribute(hues, 4));
    if (hills) geometry.setAttribute('lie', new InstancedBufferAttribute(lies, 2));
    this.mesh.onBeforeRender = (renderer, _scene, camera: Camera) => { geometry.instanceCount = camera.parent?.type === 'CubeCamera' ? far : preparesOcclusion(renderer as unknown as WebGPURenderer, features) ? 0 : order.length; };
  }

  /** Shows `shares` (0-1) of the pictures of the plants that also have models. */
  show(shares: Float32Array): void {
    for (let i = 0; i < this.distant; i++) if (this.slots[i]! >= 0) this.tints.setW(this.slots[i]!, shares[i]!);
    this.send(this.tints);
  }

  /** Lifts a plant off its place by some metres and leaves a share of it. */
  move(i: number, lift: number, there: number): void {
    const slot = this.slots[i]!;
    if (slot < 0) return;
    this.places.setY(slot, this.rest[slot]! + lift); this.states.setW(slot, there);
    if (i >= this.distant) {
      this.stirred = true;
      // A shadow without width is none.
      const shades = this.shade.geometry.getAttribute('state') as InstancedBufferAttribute, wide = there < SHADELESS ? 0 : this.states.getY(slot);
      if (shades.getY(slot) !== wide) { shades.setY(slot, wide); shades.needsUpdate = true; recast(this.lights); }
    }
    this.send(this.places, this.stirred); this.send(this.states, this.stirred);
  }

  /** Hands numbers to the GPU: of the plants that have models, which come last, or of `all`, which around a lot are thousands. */
  private send(numbers: InstancedBufferAttribute, all = false): void {
    numbers.clearUpdateRanges();
    if (!all) numbers.addUpdateRange(this.first * 4, numbers.array.length - this.first * 4);
    numbers.needsUpdate = true;
  }

  dispose(): void { this.scope.dispose(); }
}

/** Texels of a picture that the pattern of leaves spans which it gets up close. */
const LEAVES = 36;
/** How far that pattern is drawn out into hanging strands, 1 for plain leaves. Fronds are large enough to do without. */
const STRANDS: Partial<Record<Pictured, number>> = { willow: 1.9, 'weeping-cherry': 1.9, palm: 0, 'wind-palm': 0, 'fan-palm': 0, 'bare-oak': 0, 'bare-linden': 0, 'bare-birch': 0, 'bare-apple': 0, 'bare-viburnum': 0 };
/** The light that leaves and petals let through, against their own color. */
const PASSED = { leaves: [0.5, 0.54, 0.18], petals: [0.4, 0.4, 0.4] } as const satisfies Record<string, Rgb>;
/** What of that light comes through the crown of a far tree, which is seen as a whole. */
const DENSE = 0.45;
/** Share of the way from one picture to the next over which they blend. */
const DISSOLVE = 0.18;
/** Where in a sheet its pictures lie: how much of its width and height they take, and how far down they begin. */
interface Part { wide: number; high: number; from: number }
const { normals: N, hues: H } = ATLAS, WHOLE: Part = { wide: 1, high: 1, from: 0 }, NORMALS: Part = { wide: N / H, high: N / (N + H), from: 0 }, HUES: Part = { wide: 1, high: H / (N + H), from: N / (N + H) };
/**
 * A card that faces `toward`, the way from its plant to whoever looks at it, `tall` metres from its middle to its top. `read` looks up what shows the plant from there, in the mip for
 * `wide` times as many texels a pixel; `facing` reads the normals, turned as the plant stands, and the hue.
 */
function cardNode({ bright, normal }: Pictures, toward: V3, tall: F): { position: V3; uv: V2; read(wide?: number): V4; facing(): V4 } {
  const place = attribute<'vec4'>('place', 'vec4'), state = attribute<'vec4'>('state', 'vec4'), sight = normalize(toward), across = normalize(cross(vec3(0, 1, 0), sight)), upward = cross(sight, across);
  const position = place.xyz.add(across.mul(positionGeometry.x.mul(state.y))).add(upward.mul(positionGeometry.y.mul(tall))) as unknown as V3, uv = positionGeometry.xy.mul(vec2(0.5, -0.5)).add(0.5).toVarying('vCard');
  // Which picture shows the plant best, and near the border to the next one also that one: worked out once per plant.
  const [low, high] = ATLAS.tilts, around = ATLAS.headings * 2, turned = fract(toward.x.atan(toward.z).sub(place.w).div(2 * Math.PI)).mul(around).add(0.5), raised = sight.y.asin().mul(180 / Math.PI).sub(low).div(high - low).clamp(0, 1);
  const into = fract(turned), sideways = into.min(into.oneMinus()), upright = raised.sub(0.5).abs(), h = floor(turned), t = floor(raised.add(0.5)), beside = sideways.lessThan(upright);
  const views = varying(vec4(h.mod(around), t, select(beside, vec2(h.add(select(into.lessThan(0.5), around - 1, 1)).mod(around), t), vec2(h.mod(around), t.oneMinus())))).add(0.5).floor(), first = views.xy, second = views.zw;
  const about = varying(vec4(sub(DISSOLVE / 2, sideways.min(upright)).div(DISSOLVE).max(0), state.x, cos(place.w), sin(place.w))), share = about.x, blends = share.greaterThan(0.001), layer = about.y.add(0.5).toInt();
  const size = vec2(ATLAS.headings, ATLAS.tilts.length), scaled = uv.div(size), dx = scaled.dFdx(), dy = scaled.dFdy(), behind = (view: V2): F => view.x.greaterThanEqual(ATLAS.headings).select(float(1), float(0)) as unknown as F;
  const look = (map: Texture, view: V2, wide: number, { wide: w, high, from }: Part = WHOLE): V4 => (texture(map, vec2(view.x.mod(ATLAS.headings).add(mix(uv.x, uv.x.oneMinus(), behind(view))), view.y.add(uv.y)).div(size).mul(vec2(w, high)).add(vec2(0, from))) as unknown as { depth(layer: unknown): { grad(dx: unknown, dy: unknown): V4 } }).depth(layer).grad(dx.mul(vec2(w, high).mul(wide)), dy.mul(vec2(w, high).mul(wide)));
  const blend = (at: (view: V2) => V4): V4 => { const one = at(first as unknown as V2).toVar(); return select(blends, mix(one, at(second as unknown as V2), share), one).toVar() as unknown as V4; };
  const faces = (view: V2): V4 => {
    // From behind, what faced the one who pictured it faces away from there.
    const flat = look(normal, view, 1, NORMALS), p = vec2(flat.r, flat.a).mul(2).sub(1).mul(ATLAS.reach).toVar(), r = p.dot(p).toVar(), n = vec3(p.x.mul(2), r.oneMinus(), p.y.mul(2)).div(r.add(1));
    const angle = view.x.mod(ATLAS.headings).mul(2 * Math.PI / around), ahead = vec3(sin(angle), 0, cos(angle)), v = n.sub(ahead.mul(n.dot(ahead).mul(2)).mul(behind(view))).toVar();
    return vec4(v.x.mul(about.z).add(v.z.mul(about.w)), v.y, v.z.mul(about.z).sub(v.x.mul(about.w)), look(normal, view, 1, HUES).r) as unknown as V4;
  };
  return { position, uv: uv as unknown as V2, read: (wide = 1) => blend((view) => look(bright, view, wide)), facing: () => blend(faces) };
}

/** What a card casts: the outline of the plant as the light sees it. From higher up than its pictures were taken a plant looks as low as it is wide. */
function shadeMaterial(pictures: Pictures, sky: SkyUniforms): LeafMaterial {
  const material = new LeafMaterial({ side: DoubleSide }), light = sky.lightDirection as unknown as V3, state = attribute<'vec4'>('state', 'vec4'), top = ATLAS.tilts[1] * Math.PI / 180, seen = (sine: F, cosine: F): F => state.w.mul(cosine).add(state.y.mul(sine)) as unknown as F;
  const sine = light.y.clamp(0, 1), lower = seen(sine as unknown as F, sine.mul(sine).oneMinus().max(0).sqrt() as unknown as F).div(seen(float(Math.sin(top)) as unknown as F, float(Math.cos(top)) as unknown as F));
  const { position, read } = cardNode(pictures, light, state.z.mul(sine.greaterThan(Math.sin(top)).select(lower, float(1))) as unknown as F);
  material.name = 'plants.impostors.shade';
  material.positionNode = position;
  material.maskNode = read().a.greaterThan(0.42) as unknown as typeof material.maskNode;
  return material;
}

/** `smooth`: the picture has several samples a pixel. */
function impostorMaterial(pictures: Pictures, detail: Texture, sky: SkyUniforms, lights: LightsNode, smooth: boolean, winter: WinterState | null, hills: LandLie | null): LeafMaterial {
  const lie = hills && attribute<'vec2'>('lie', 'vec2');
  const material = new LeafMaterial({ side: DoubleSide, roughness: 0.8, metalness: 0 }), tint = varying(attribute<'vec4'>('tint', 'vec4')), state = attribute<'vec4'>('state', 'vec4'), hues = attribute<'vec4'>('hues', 'vec4'), place = attribute<'vec4'>('place', 'vec4');
  const wood = varying(vec4(unpackColor(hues.x as unknown as F), state.w)), fruit = varying(vec4(unpackColor(hues.y as unknown as F), hues.w.greaterThan(0).select(float(1), float(0)))), through = varying(unpackColor(hues.z as unknown as F)), there = wood.w;
  const card = cardNode(pictures, cameraPosition.sub(place.xyz) as unknown as V3, state.z as unknown as F), picture = card.read(), faces = card.facing(), hue = faces.w.mul(2).toVar();
  material.name = 'plants.impostors';
  material.grown = true; material.unknown = smooth; material.around = amongLeaves(sky);
  // A card that turns to the camera stands where it stood a frame ago. Without that, outlines are not smoothed over time and fray into bright steps.
  material.positionNode = Fn((builder: NodeBuilder) => { if ((builder as unknown as { needsPreviousData(): boolean }).needsPreviousData()) positionPrevious.assign(card.position); return card.position; })() as unknown as V3;
  // Up close a texel covers several pixels. There the crown gets a pattern of leaves, which also cuts its outline.
  const step = card.uv.fwidth().mul(ATLAS.cell), near = smoothstep(0.55, 1.1, max(step.x, step.y)).oneMinus().mul(smoothstep(0.3, 0.8, hue)).mul(fruit.w).toVar(), close = near.greaterThan(0);
  const drawn = hues.w.max(0.1), at = varying(positionGeometry.xy.mul(state.yz).div(state.y.mul(state.z).sqrt()).mul(ATLAS.cell / LEAVES / 2).mul(vec2(drawn, drawn.reciprocal())).add(fract(place.xz))), leafy = (texture(detail, at) as unknown as { depth(layer: unknown): V4 }).depth(int(DETAIL_LAYERS.foliage)).toVar(), fine = leafy.r.mul(2).mul(leafy.a.mul(1.2).add(0.4)).sub(1).mul(1.8).clamp(-0.8, 1).mul(near).toVar();
  const bright = picture.r.mul(ATLAS.brightest).mul(fine.add(1)).toVar();
  material.colorNode = mix(mix(wood.rgb, tint.rgb, hue.clamp(0, 1)), fruit.rgb, hue.sub(1).clamp(0, 1)).mul(bright);
  material.passed = through.mul(bright).mul(hue.clamp(0, 1)).mul(hills ? select(lie!.x.lessThan(0), float(1), float(DENSE)) : 1) as unknown as V3;
  // Coverage thins in small mips; a lower threshold there keeps far trees from evaporating.
  const farness = smoothstep(40, 260, cameraPosition.sub(positionWorld).length());
  // Bare twigs are thinner than a texel and cover only a part of it.
  const edge = winter ? select(hues.w.greaterThan(0), sub(0.42, farness.mul(0.24)), sub(0.17, farness.mul(0.06))) : sub(0.42, farness.mul(0.24)), around = mix(picture.a, select(close, card.read(3).a, float(1)), near).toVar(), alpha = around.add(fine.mul(around).mul(around.oneMinus()).mul(4)) as unknown as F, shown = interleavedGradientNoise(screenCoordinate.xy).greaterThanEqual(float(1).sub(tint.w)), cover = coverOf(alpha, edge as unknown as F).mul(there.min(1)).toVar() as unknown as F;
  material.maskNode = shown.and(smooth ? cover.greaterThan(0.04) : alpha.greaterThan(edge).and(there.greaterThanEqual(1).or(restless().lessThan(there)))) as unknown as typeof material.maskNode;
  if (smooth) coverSamples(material, cover);
  // What light does not reach does not mirror the sky either.
  material.open = picture.r.mul(3.4).sub(0.15).clamp(0, 1).mul(hue.clamp(0, 1)) as unknown as F;
  material.normalNode = cameraViewMatrix.mul(vec4(faces.xyz, 0)).xyz.normalize().add(vec3(leafy.yz.mul(2).sub(1).mul(near.mul(2.5)), 0)).normalize();
  if (hills) {
    // One share of light for the whole tree: its hill is far larger than it.
    const light = hills.light(lie as unknown as V2, place.y as unknown as F, cameraPosition.xz.sub(place.xz).length() as unknown as F), open = varying(select(lie!.x.lessThan(0), vec2(1), vec2(light.sun, light.sky)));
    material.hills = { sun: open.x as unknown as F, sky: open.y as unknown as F };
    material.aoNode = open.y as unknown as typeof material.aoNode;
  }
  if (winter) {
    const share = winter.onLeaves(faces.y.add(bright.sub(0.8).mul(0.3)) as unknown as F).toVar() as unknown as F;
    material.colorNode = winter.blanched(material.colorNode as unknown as V3, share); material.passed = material.passed.mul(share.oneMinus()) as unknown as V3;
  }
  material.lightsNode = lights;
  return material;
}
