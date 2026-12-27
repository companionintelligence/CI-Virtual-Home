import { Color, DataTexture, FloatType, LightsNode, NearestFilter, NodeUtils, RGBAFormat, Vector3, Vector4, type DirectionalLight, type LightingNode, type Node, type NodeBuilder, type Texture } from 'three/webgpu';
import {
  Fn, If, Loop, attribute, cameraPosition, cameraViewMatrix, cameraWorldMatrix, cross, dot, exp, faceDirection, float, int, ivec2, ivec3, length, luminance as luminanceOf, max, metalness, mix, normalView, normalViewGeometry, normalWorld, normalize, positionViewDirection, positionWorld, reflect, roughness, smoothstep, sqrt, textureLoad,
  toneMappingExposure, uniform, varying, vec3, vec4,
} from 'three/tsl';
import { LIGHT_SCALE } from '../../core/photometry';
import type { Disposable } from '../../core/ResourceScope';
import { MOST_MADE_UP } from '../../core/shade';
import { finishIndex } from '../materials/finishes';
import type { Finish } from '../../scene/geometry/MeshBuilder';
import { FINISH_BITS } from '../../scene/walls';
import { openShade, roomDepth, roomsHeld, whiteBalance } from '../toneMapping';
import { asShown, boxProjected, readProbe, type ProbeBox, type ProbeMaps, type RoomProbe } from './bpcemNode';

type F = Node<'float'>; type I = Node<'int'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;
type Point = readonly [number, number, number];
interface Indexed<T extends Node> { element(index: I): T & { assign(value: Node): void } }
type Each = (names: Record<string, I>) => void;
const luminance = (color: V3): F => (luminanceOf as unknown as (color: V3) => F)(color);
/** A counted loop whose index has a name of its own, so loops can nest. */
const each = (name: string, end: I, body: (index: I) => void): void => { (Loop as unknown as (options: object, body: Each) => void)({ start: int(0), end, type: 'int', condition: '<', name }, (names) => { body(names[name]!); }); };

export type LampKind = 'round' | 'down' | 'fire';
/** A light inside one zone. `color` is in scene candela, `reach` the distance it fades to nothing at. */
export interface ZoneLamp { zone: number; kind: LampKind; position: Point; color: Color; direction: Point; reach: number }
export interface ZoneBox { min: Point; max: Point; capture: Point; indoor: boolean; /** Its lamps burn by day too. */ lamplit?: boolean }
/** `normal` is level and points from the first zone toward the second. */
export interface ZonePortal { zones: readonly [number, number]; center: Point; normal: Point; halfWidth: number; halfHeight: number }

/** The index of everything under the open sky; it is also the most a surface's six bits can hold. */
export const OPEN_SKY = 63;
export const LAMPS_PER_ZONE = 12;
const PORTALS_PER_ZONE = 12, PORTAL_AT = 4, LAMP_AT = PORTAL_AT + PORTALS_PER_ZONE * 2, SETTINGS_AT = LAMP_AT + LAMPS_PER_ZONE * 3, HELD_AT = SETTINGS_AT + 1, COLUMNS = HELD_AT + 1, ROWS = OPEN_SKY + 1;
/** Metres on either side of a doorway over which one room's light gives way to the next one's. */
const BLEND_METRES = 0.9;
/** Light that reaches even the narrowest gap in a room, as a share of what fills the room. */
const LEAST_LIGHT = 0.08;
/** How a mirrored window loses its blue: the share it loses at most, from how many times white on, how much faster than its blue outgrows its red, and how bright the gray is that takes its place. */
const PALE = { share: 0.85, white: 0.3, cold: 3, level: 0.75 } as const;
/** How far colored light in a room is taken for white by day. Walls, lawns and the sky stain everything near them; eyes see the thing and not the stain, and photographers take it out. */
const CALMED = 0.3;
/** Bits of the number that vertices pass on beside the zone: in the open, in a room lit by day, under clear lacquer, brushed one way. */
const NATURE = { open: OPEN_SKY + 1, lamplit: (OPEN_SKY + 1) * 2, coated: (OPEN_SKY + 1) * 4, brushed: (OPEN_SKY + 1) * 8 } as const;
/** Lacquer is polished: the paint under it scatters, and over it lies one clear mirror image. Where that is too much to work out, the paint is a little smoother instead. */
const COAT = { roughness: 0.05, alone: 0.45 };
/** Steel is brushed level, so what it mirrors is drawn out up and down. Three images along that way, each sharper than the metal is rough, stand for the streak: how far they tilt, how sharp they are and what they weigh. */
const BRUSH = { tilt: 0.2, sharp: 0.62, side: 0.29 };
/** From where on the light on what is in a room is eased, and what it never passes. A white sheet in the light that the camera is set for is at 0.66. */
const GLARE = { from: 1.15, most: 1.85 };
/** From where on the light in a room by day falls off more than it does, how much more, and what is left of it at least: never so little that a corner looks dirty. */
const DEPTH = { from: 0.9, share: 0.6, least: 0.62 };
/** Metres before a house at which what its windows mirror is a picture of the sky as well as of the street. */
const BEFORE = 10;
/** Metres around a room within which a pane is in one of its walls, and past the middle of a doorway within which it is still that doorway. */
const WALL = 0.5;
const KIND: Record<LampKind, number> = { round: 0, down: 1, fire: 2 };
/** Radius of the glowing bed of a fire, squared: close by it lights like an area, not a point. */
const FIRE_SPREAD = 0.3;
/** Radius squared within which the light of something that floats by does not grow any more, and how soft a rough surface mirrors it. */
const FLOATER = { near: 0.035, blur: 0.55 };

/** Weights and directions around the normal (y) that cover its hemisphere in cones, and the roughness whose lobe is as wide as one cone. */
const CONES: Record<3 | 6, { roughness: number; cones: readonly (readonly [number, number, number, number])[] }> = {
  6: { roughness: 0.5, cones: [[0, 1, 0, 0.25], [0, 0.5, 0.866, 0.15], [0.8236, 0.5, 0.2676, 0.15], [0.509, 0.5, -0.7006, 0.15], [-0.509, 0.5, -0.7006, 0.15], [-0.8236, 0.5, 0.2676, 0.15]] },
  3: { roughness: 0.68, cones: [[0, 0.7071, 0.7071, 1 / 3], [0.6124, 0.7071, -0.3536, 1 / 3], [-0.6124, 0.7071, -0.3536, 1 / 3]] },
};

/** A recessed downlight's candela over the angle from its axis: a bright core, a soft shoulder, and the sharp cutoff behind the baffle that draws scallops on a wall. */
export const downlightCurve = (cosine: number): number => {
  const t = Math.max(0, 1 - cosine), squared = 2 * t * (1 + t / 6) * 3282.8, edge = Math.min(1, Math.max(0, (52 - Math.sqrt(squared)) / 14));
  return (0.72 * Math.exp(-squared / 441) + 0.28 * cosine) * edge * edge * (3 - 2 * edge);
};
const downlight = (cosine: F): F => {
  const t = cosine.oneMinus().max(0).toVar(), squared = t.mul(2 * 3282.8).mul(t.div(6).add(1)).toVar(), edge = float(52).sub(sqrt(squared)).div(14).clamp(0, 1).toVar();
  return exp(squared.div(-441)).mul(0.72).add(cosine.mul(0.28)).mul(edge).mul(edge).mul(edge.mul(-2).add(3)) as unknown as F;
};
/** Lumens a downlight gives for one candela along its axis. */
export const DOWNLIGHT_LUMENS = Array.from({ length: 512 }, (_, i) => (i + 0.5) / 512 * Math.PI / 2).reduce((sum, tilt) => sum + downlightCurve(Math.cos(tilt)) * 2 * Math.PI * Math.sin(tilt) * Math.PI / 1024, 0);

export interface ZoneLightOptions {
  /** A mirror image that takes the place of the probe on polished floors. */ mirror?: { over(room: V3, roughness: F, walls: { min: V4; max: V4 }): V3 } | null;
  /** A looking glass: like a pane it shows one room, clear, and never the next one's over it. */ glass?: boolean;
  /** A round body: it takes its soft light in one even reading, for a few cones that turn with it would draw every window on it as a star. */ even?: boolean;
  /** Glass: lamps barely mark it, and it mirrors the room on this side of it, see `mirroredRoom`. */ pane?: boolean;
  /** Share of the lamplight that furniture and walls let through to the surface. */ reached?: F | null;
  /** Light computed beforehand, which takes the place of the lamps and of the soft light read from the probes. */ baked?: BakedLight | null;
  /** Where the surface stands in the closed home, when it is drawn elsewhere: its light is that of its own place. */ place?: V3 | null;
  /** The share of the sun's own rays that count, or how each color of them does. */ sunshine?: F | V3 | null;
  /** How bright daylight is shown (see `windowFilm`), for the image of it that a surface mirrors. */ film?: F | null;
}

/** What reaches a surface, in lux on its own plane: `light` holds everything but the sun's own rays and fires as color, and fires in w; `bent` the direction most of it comes from, from 0 to 1 per axis, and in w how much of it. */
export interface BakedLight { light: V4; bent: V4; fire: V3 }

/** Where a tangent frame around every direction has to break somewhere, it breaks here: a direction no wall, floor or ceiling faces. */
const POLE = [[0.7071, 0, -0.7071], [-0.4082, 0.8165, -0.4082], [0.5774, 0.5774, 0.5774]] as const;
/** A vector across `normal` that turns smoothly with it, so grain in a surface never makes its light jump. */
const tangentOf = (normal: V3): V3 => {
  const [a, b, c] = POLE.map((axis) => vec3(...axis)) as unknown as [V3, V3, V3], x = dot(a, normal).toVar(), y = dot(b, normal), k = dot(c, normal).add(1).max(1e-4).reciprocal();
  return normalize(a.mul(x.mul(x).mul(k).oneMinus()).sub(b.mul(x.mul(y).mul(k))).sub(c.mul(x))) as unknown as V3;
};

/** Lights a surface with its own zone's probe and lamps, and with the sun. The zone comes from the surface's vertices, so one material serves a whole home. */
class ZoneLightsNode extends LightsNode {
  static get type(): string { return 'ZoneLightsNode'; }
  constructor(private readonly zones: ZoneLighting, private readonly options: ZoneLightOptions) { super(); }

  /** Two of these with the same sun still write different shaders. */
  override customCacheKey(): number { return NodeUtils.hash((LightsNode.prototype as unknown as { customCacheKey(): number }).customCacheKey.call(this), this.id); }

  override setupLights(builder: NodeBuilder, lightNodes: LightingNode[]): void {
    if (this.options.place) (builder.context as { shadowPositionWorld?: V3 }).shadowPositionWorld = this.options.place;
    // Glass gets no shadow, so in a room it would gleam in a sun that the walls keep out.
    const sunshine = this.options.pane ? this.zones.outdoors : this.options.sunshine;
    if (sunshine) {
      super.setupLights(builder, lightNodes);
      const { directDiffuse, directSpecular } = (builder.context as unknown as LightContext).reflectedLight as unknown as Record<'directDiffuse' | 'directSpecular', V3 & { mulAssign(by: F): void }>;
      const share = sunshine.toVar() as unknown as F;
      directDiffuse.mulAssign(share); directSpecular.mulAssign(share);
    }
    this.zones.shade(builder, this, this.options);
    if (!sunshine) super.setupLights(builder, lightNodes);
  }
}

interface LightContext { radiance: V3; irradiance: V3; reflectedLight: { directDiffuse: V3; directSpecular: V3; indirectSpecular: V3 } }

/**
 * What a home's surfaces need to know about their surroundings, as one small texture: a row per zone with its box, its probe, its doorways and its lamps.
 * Shaders read the row of their own zone, and near a doorway the next zone's too, so walls stop light and no material belongs to a room.
 */
export class ZoneLighting implements Disposable {
  /** Level of everything that burns, 1 at rest. */
  readonly fireLevel = uniform(1);
  /**
   * One small light that floats through the rooms: a companion's. `light` is as bright as the picture shows it, whatever the camera is set to, so that a hand beside it takes on its color at noon as well
   * as at night. It lights its own room and, in a doorway, the next: `rooms` holds the two zones and how much of it each gets. A `reach` of 0 turns it off.
   */
  readonly floater = { place: uniform(new Vector3()), light: uniform(new Color(0, 0, 0)), shine: uniform(new Color(0, 0, 0)), reach: uniform(0), size: uniform(0.07), rooms: uniform(new Vector4(OPEN_SKY, OPEN_SKY, 1, 0)) };
  private readonly data = new Float32Array(COLUMNS * ROWS * 4);
  private readonly table: DataTexture;
  /** 1 on surfaces of the zones outdoors. */
  readonly outdoors: F;
  /** The zone of the room the viewer is in; `OPEN_SKY` outdoors. */
  readonly viewer = uniform(OPEN_SKY, 'int');
  /** The zone a surface belongs to. */
  readonly own: I;
  /** Level of the lamps in the surface's room. */
  readonly lamps: F;
  private readonly coated: Node<'bool'>;
  private readonly brushed: Node<'bool'>;
  /** What a camera in the surface's room would be set to: its white balance (rgb) against the one in use, and its exposure value (a), 0 outdoors and until it was measured. */
  readonly metered: V4;

  constructor(private readonly maps: ProbeMaps, private readonly sun: DirectionalLight, private readonly lampLevel: F, private readonly cones: 1 | 3 | 6) {
    this.table = new DataTexture(this.data, COLUMNS, ROWS, RGBAFormat, FloatType);
    this.table.name = 'zones';
    this.table.magFilter = this.table.minFilter = NearestFilter;
    // One number for both: phones pass at most sixteen values from vertices to pixels, and finishes need most of them.
    const surface = varying(Fn(() => {
      const zone = attribute<'vec4'>('paint', 'vec4').w.mul(255).add(0.5).toInt().bitAnd(OPEN_SKY).toVar() as unknown as I;
      const nature = this.read(zone, 3).w.toVar();
      const finish = attribute<'vec4'>('normal', 'vec4').w.mul(32767).round().toInt().bitAnd((1 << FINISH_BITS) - 1).toVar(), one = (name: Finish, bit: number): I => finish.equal(finishIndex(name)).select(int(bit), int(0)) as unknown as I;
      return zone.add(nature.greaterThan(0.5).select(int(NATURE.open), nature.lessThan(-0.5).select(int(NATURE.lamplit), int(0)))).add(one('lacquer', NATURE.coated)).add(one('brushedSteel', NATURE.brushed));
    })()) as unknown as I;
    this.own = surface.bitAnd(OPEN_SKY) as unknown as I;
    this.outdoors = surface.bitAnd(NATURE.open).greaterThan(0).select(float(1), float(0)) as unknown as F;
    this.coated = surface.bitAnd(NATURE.coated).greaterThan(0) as unknown as Node<'bool'>;
    this.brushed = surface.bitAnd(NATURE.brushed).greaterThan(0) as unknown as Node<'bool'>;
    this.lamps = surface.bitAnd(NATURE.lamplit).greaterThan(0).select(float(1), lampLevel) as unknown as F;
    this.metered = this.read(this.own, SETTINGS_AT) as unknown as V4;
    this.load([], [], []);
  }

  /** Describes a new home. Every probe reads the sky's until it has been captured. */
  load(boxes: readonly ZoneBox[], portals: readonly ZonePortal[], lamps: readonly ZoneLamp[]): void {
    this.data.fill(0);
    const put = (zone: number, column: number, ...values: number[]): void => { this.data.set(values, (zone * COLUMNS + column) * 4); };
    for (let zone = 0; zone < ROWS; zone++) {
      const box = boxes[zone] ?? { min: [-500, -50, -500], max: [500, 500, 500], capture: [0, 1.7, 0], indoor: false }, here = lamps.filter((lamp) => lamp.zone === zone).slice(0, LAMPS_PER_ZONE);
      const doors = portals.flatMap(({ zones: [a, b], center, normal: [x, y, z], halfWidth, halfHeight }) => (a === zone ? [{ center, out: [x, y, z] as const, halfWidth, halfHeight, next: b }] : b === zone ? [{ center, out: [-x, -y, -z] as const, halfWidth, halfHeight, next: a }] : []))
        .sort((p, q) => q.halfWidth - p.halfWidth).slice(0, PORTALS_PER_ZONE);
      put(zone, 0, ...box.min, 0); put(zone, 1, ...box.max, doors.length); put(zone, 2, ...box.capture, here.length); put(zone, 3, 1, 1, 1, box.indoor ? (box.lamplit ? -1 : 0) : 1); put(zone, SETTINGS_AT, 1, 1, 1, 0); put(zone, HELD_AT, box.indoor ? 1 : 0);
      doors.forEach((door, i) => { const [x, , z] = door.out; put(zone, PORTAL_AT + i * 2, ...door.center, door.halfWidth, x, door.halfHeight, z, door.next); });
      here.forEach((lamp, i) => { put(zone, LAMP_AT + i * 3, ...lamp.position, lamp.reach, lamp.color.r, lamp.color.g, lamp.color.b, KIND[lamp.kind], ...lamp.direction, 0); });
    }
    this.table.needsUpdate = true;
  }

  /** Points a zone at a captured layer, scaled by `gain` while the light has changed and the capture has not. */
  setProbe(zone: number, layer: number, gain: readonly [number, number, number]): void {
    const at = zone * COLUMNS * 4;
    this.data[at + 3] = layer;
    this.data.set(gain, at + 12);
    this.table.needsUpdate = true;
  }

  /** Has a room's lamps burn at every hour, or only when all others do. */
  keepLit(zone: number, always: boolean): void {
    const at = (zone * COLUMNS + 3) * 4 + 3, value = always ? -1 : 0;
    if (this.data[at] === value) return;
    this.data[at] = value;
    this.table.needsUpdate = true;
  }

  /** Shows only this share of a room's light, 1 for all of it: see `ExposureController.heldBack`. */
  hold(zone: number, share: number): void {
    const at = (zone * COLUMNS + HELD_AT) * 4, now = this.data[at]!;
    if (now === share || (share < 1 && Math.abs(now / share - 1) < 0.01)) return;
    this.data[at] = share;
    this.table.needsUpdate = true;
  }

  /** Notes what a camera in a room would be set to: gains against the white balance in use, and its exposure value. */
  meter(zone: number, gains: readonly [number, number, number], ev: number): void {
    const at = (zone * COLUMNS + SETTINGS_AT) * 4, next = [...gains, ev];
    if (next.every((value, i) => Math.abs(this.data[at + i]! - value) < 0.01)) return;
    this.data.set(next, at);
    this.table.needsUpdate = true;
  }

  /** The lights of every surface whose `paint` attribute names its zone. */
  lights(options: ZoneLightOptions = {}): LightsNode { return new ZoneLightsNode(this, options).setLights([this.sun]); }

  /** One zone's probe, for shaders that sample it themselves. */
  probe(zone: number): RoomProbe {
    return {
      radiance: (direction, level) => Fn(() => {
        const row = int(zone), box = this.box(row), gain = this.read(row, 3);
        return boxProjected(this.maps, box, positionWorld as unknown as V3, normalize(direction).toVar() as unknown as V3, level).mul(gain.xyz);
      })() as unknown as V3,
    };
  }

  /** The probe of one zone as an envNode, for a material that is lit by three's own lights. */
  environment(zone: number): V3 {
    const probe = this.probe(zone);
    return Fn((_inputs: unknown, builder: NodeBuilder) => {
      const context = builder.context as unknown as { getUV(node: unknown, builder: unknown): V3; getTextureLevel(node: unknown): F };
      return probe.radiance(context.getUV(null, builder), context.getTextureLevel(null));
    })() as unknown as V3;
  }

  /** Adds probe and lamp light to the lighting being built. */
  shade(builder: NodeBuilder, lights: LightsNode, { mirror = null, glass = false, pane = false, even = false, reached = null, baked = null, place = null, film = null }: ZoneLightOptions): void {
    const { radiance, irradiance, reflectedLight } = builder.context as unknown as LightContext;
    // Declared here, or their first use would put them inside a loop.
    for (const total of [radiance, irradiance, reflectedLight.directDiffuse, reflectedLight.directSpecular, reflectedLight.indirectSpecular]) (total as unknown as { toStack(): void }).toStack();
    const shaded = Fn(() => {
      const position = (place ? place.toVar() : positionWorld) as unknown as V3, own = pane ? this.mirroredRoom(position).toVar() as unknown as I : this.own;
      const zones = ivec3(own, 0, 0).toVar() as unknown as Indexed<I>, shares = vec3(1, 0, 0).toVar() as unknown as Indexed<F>, count = int(1).toVar(), total = float(1).toVar(), kept = this.read(own, HELD_AT).x.toVar(), shown = kept.toVar();
      if (!glass && !pane) each('door', this.read(own, 1).w.toInt() as unknown as I, (door) => {
        const at = this.read(own, door.mul(2).add(PORTAL_AT) as unknown as I).toVar(), out = this.read(own, door.mul(2).add(PORTAL_AT + 1) as unknown as I).toVar();
        const offset = position.sub(at.xyz).toVar(), way = out.xyz.mul(vec3(1, 0, 1)).toVar(), depth = dot(offset, way).toVar(), side = length(offset.sub(way.mul(depth)).mul(vec3(1, 0, 1))), beyond = (reach: F, off: F): F => smoothstep(reach, reach.add(BLEND_METRES), off) as unknown as F;
        // Nothing of the hall shows on the wall two storeys above its door, nor on a fence that stands in line with it behind the house.
        const weight = smoothstep(-BLEND_METRES, 0, depth).mul(beyond(float(WALL) as unknown as F, depth as unknown as F).oneMinus()).mul(beyond(at.w as unknown as F, side as unknown as F).oneMinus()).mul(beyond(out.y as unknown as F, offset.y.abs() as unknown as F).oneMinus()).mul(0.5).toVar();
        // Half and half in the plane of the doorway, where the next room's surfaces meet it at the same value.
        If(weight.greaterThan(0.002).and(count.lessThan(3)), () => {
          const share = weight.div(weight.oneMinus()).toVar();
          zones.element(count as unknown as I).assign(out.w.toInt());
          shares.element(count as unknown as I).assign(share);
          total.addAssign(share);
          count.addAssign(1);
          // What is held back changes as smoothly from room to room. The open has nothing there.
          const next = this.read(out.w.toInt() as unknown as I, HELD_AT).x.toVar();
          shown.addAssign(share.mul(next.greaterThan(0).select(next, kept)));
        });
      });
      const holding = mix(float(1), kept.greaterThan(0).select(shown.div(total), float(1)), roomsHeld).toVar();
      const normal = normalize(normalWorld).toVar(), plane = normalize((normalViewGeometry as unknown as V3).transformDirection(cameraWorldMatrix).mul(faceDirection)).toVar(), across = tangentOf(plane as unknown as V3).toVar(), along = cross(plane, across).toVar(), unshaded = (reached ?? float(1)).toVar();
      const bounced = reflect(pane && !place ? this.fromStreet(own) : positionViewDirection.negate(), normalView), solid = !glass && !pane, fine = solid && this.cones > 1, rough = (solid && !fine ? this.coated.select(roughness.mul(COAT.alone), roughness) : roughness) as unknown as F;
      // Rough lobes lean toward the normal.
      const mirrored = normalize(rough.mul(rough).mul(rough).mul(rough).mix(bounced, normalView)).transformDirection(cameraWorldMatrix).toVar();
      const around = vec3(0).toVar(), clear = vec3(0).toVar();
      /** The way the brushing draws an image out: up along the surface, or away from the viewer where it lies level. */
      const drawn = (): V3 => normalize(vec3(0, 1, 0).sub(plane.mul(plane.y)).add(mirrored.mul(vec3(1, 0, 1)).mul(plane.y.abs().mul(0.5))).add(1e-4)).mul(BRUSH.tilt).toVar() as unknown as V3;
      const blur = (fine ? rough.mul(this.brushed.select(float(BRUSH.sharp), float(1))).toVar() : rough) as unknown as F, middle = fine ? this.brushed.select(float(1 - 2 * BRUSH.side), float(1)) : float(1);
      const way = vec3(0).toVar(), images = this.brushed.select(int(3), this.coated.select(int(2), int(1)));
      if (fine) If(this.brushed, () => { way.assign(drawn()); });
      each('near', count as unknown as I, (near) => {
        const zone = zones.element(near).toVar() as unknown as I, share = shares.element(near).div(total).toVar(), box = this.box(zone), nature = this.read(zone, 3).toVar(), gain = nature.xyz.mul(share).toVar();
        const image = (toward: V3, blur: F): V3 => boxProjected(this.maps, box, position, toward, blur, { glass: glass || pane }).mul(gain) as unknown as V3;
        if (!fine) radiance.addAssign(image(mirrored as unknown as V3, blur));
        // One image for nearly everything, three for what is brushed and two for what is lacquered, all by the same few lines: written out one after another they would make every surface dearer.
        else each('lobe', images as unknown as I, (lobe) => {
          const first = lobe.equal(int(0)).toVar(), lacquer = first.not().and(this.brushed.not()).toVar(), side = first.select(float(0), lobe.equal(int(1)).select(float(-1), float(1)));
          const found = image(lacquer.select(bounced.transformDirection(cameraWorldMatrix), normalize(mirrored.add(way.mul(side)))) as unknown as V3, lacquer.select(float(COAT.roughness), blur) as unknown as F).toVar();
          If(lacquer, () => { clear.addAssign(found); }).Else(() => { radiance.addAssign(found.mul(first.select(middle, float(BRUSH.side)))); });
        });
        if (baked) { around.addAssign(readProbe(this.maps, box.min.w as unknown as F, normal as unknown as V3, float(1) as unknown as F).mul(gain)); return; }
        const lifted = position.add(plane.mul(0.08)).toVar() as unknown as V3, soft = vec3(0).toVar();
        if (this.cones === 1 || even) soft.assign(readProbe(this.maps, box.min.w as unknown as F, normal as unknown as V3, float(1) as unknown as F));
        // A window fills more of the view of the wall beside it than of the far one, so each cone follows its own ray to the walls. The cones stand on the plane of the
        // surface, and its grain only weighs them: turned with the grain they would meet the edge of a window in one pixel and miss it in the next.
        else for (const [x, y, z, weight] of CONES[this.cones].cones) {
          const direction = across.mul(x).add(plane.mul(y)).add(along.mul(z)).toVar() as unknown as V3, turned = dot(direction, normal).max(0).mul(weight / y);
          soft.addAssign(boxProjected(this.maps, box, lifted, direction, float(CONES[this.cones].roughness) as unknown as F, { sharpest: 0.6 }).mul(turned));
        }
        irradiance.addAssign(soft.mul(gain).mul(Math.PI));
        if (!pane) each('lamp', box.capture.w.toInt() as unknown as I, (lamp) => {
          const place = this.read(zone, lamp.mul(3).add(LAMP_AT) as unknown as I).toVar(), glow = this.read(zone, lamp.mul(3).add(LAMP_AT + 1) as unknown as I).toVar(), aim = this.read(zone, lamp.mul(3).add(LAMP_AT + 2) as unknown as I);
          const ray = place.xyz.sub(position).toVar(), squared = dot(ray, ray).max(1e-4).toVar(), toLamp = ray.div(sqrt(squared)).toVar(), cosine = dot(toLamp, aim.xyz).negate().toVar();
          const edge = squared.div(place.w.mul(place.w)).toVar(), window = edge.mul(edge).oneMinus().clamp(0, 1), fire = glow.w.greaterThan(1.5).toVar();
          const beam = fire.select(cosine.max(0), glow.w.greaterThan(0.5).select(downlight(cosine as unknown as F), float(1)));
          const strength = beam.mul(window).mul(window).div(squared.add(fire.select(float(FIRE_SPREAD), float(0.01)))).mul(fire.select(this.fireLevel, nature.w.lessThan(-0.5).select(float(1), this.lampLevel))).mul(share).mul(unshaded).mul(holding).toVar();
          If((strength.greaterThan(1e-5) as unknown as Node<'bool'>).and(dot(normal, toLamp).greaterThan(0)), () => {
            lights.setupDirectLight(builder, lights, { lightDirection: cameraViewMatrix.mul(vec4(toLamp, 0)).xyz as unknown as Node, lightColor: glow.rgb.mul(strength) as unknown as Node });
          });
        });
      });
      /** Makes up for deep shade in the open, see `openShade`. */
      const seen = (light: V3): V3 => light.mul(mix(1, openShade.x.div(luminance(light).max(1e-5)).sqrt().clamp(1, MOST_MADE_UP), openShade.y.mul(this.outdoors))) as unknown as V3;
      if (baked) {
        const { light, bent, fire } = baked, falls = light.toVar(), lean = bent.toVar(), from = normalize(lean.xyz.sub(0.5)).toVar(), level = dot(plane, from).toVar();
        // Grain and seams turn toward or away from where the light comes from.
        const relief = level.greaterThan(0.08).select(mix(float(1), dot(normal, from).max(0).div(level).min(2), lean.w), float(1));
        const arriving = seen(falls.rgb.add(fire.mul(falls.w.max(0)).mul(this.fireLevel)).mul(LIGHT_SCALE).toVar() as unknown as V3).mul(relief).toVar() as unknown as V3;
        // No ray finds its way under a cushion or behind a cornice, yet nothing in a lit room is as black as a hole.
        const usual = around.mul(Math.PI * LEAST_LIGHT).toVar();
        arriving.addAssign(usual.mul(luminance(arriving).div(luminance(usual as unknown as V3).max(1e-6)).clamp(0, 1).oneMinus()).mul(this.outdoors.oneMinus()));
        // Streets and the houses next door stand in the open, and nothing was computed for them.
        If(falls.w.lessThan(-0.5), () => { arriving.assign(around.mul(Math.PI)); });
        irradiance.addAssign(arriving);
        // A probe knows the middle of the room; a rough surface in a dark corner or beside a lamp reflects what arrives there.
        const local = luminance(arriving).div(luminance(around as unknown as V3).mul(Math.PI).max(1e-6)).clamp(0, 3);
        radiance.mulAssign(mix(float(1), local, smoothstep(0.08, 0.5, rough)));
        // While the first probes are captured, metal in a room without one yet shows an even mirror image of the light that arrives, not the sky's.
        If(this.read(own, 0).w.lessThan(0.5).and(this.read(own, 3).w.lessThan(0.5)), () => { radiance.assign(arriving.div(Math.PI)); });
      } else if (!pane) irradiance.assign(seen(irradiance));
      irradiance.mulAssign(holding);
      radiance.mulAssign(holding);
      if (film && !pane) {
        const balanced = irradiance.mul(whiteBalance as unknown as V3).toVar();
        irradiance.assign(mix(balanced, vec3(luminance(balanced as unknown as V3)), openShade.y.mul(CALMED).mul(this.outdoors.oneMinus())).div(whiteBalance as unknown as V3));
      }
      // Between pale walls light is thrown back and forth until all of them look alike. Eyes and photographs still tell the end of a room from its window.
      if (film && !pane) {
        const level = luminance(irradiance).mul(toneMappingExposure as unknown as F).div(Math.PI);
        irradiance.mulAssign(mix(float(1), level.div(DEPTH.from).max(1e-4).pow(DEPTH.share).clamp(DEPTH.least, 1), roomDepth.mul(this.outdoors.oneMinus())));
      }
      // Around a window and in the shaft of one in the roof there is many times the light that a camera is set for. Eyes still make out the shapes there.
      if (film && !pane) {
        const level = luminance(irradiance).mul(toneMappingExposure as unknown as F).div(Math.PI).toVar(), over = level.sub(GLARE.from).max(0).toVar();
        irradiance.mulAssign(mix(level.min(GLARE.from).add(over.div(over.div(GLARE.most - GLARE.from).add(1))).div(level.max(1e-5)), 1, this.outdoors));
      }
      // A probe holds windows and patches of sun as bright as they are. What outshines the white of the picture is mirrored as it is shown.
      if (film) radiance.assign(asShown(radiance, film, glass || pane));
      // Under a film as thin as lacquer all of this stays in place, and the clear image comes on top.
      if (fine) If(this.coated, () => { reflectedLight.indirectSpecular.addAssign((film ? asShown(clear as unknown as V3, film) : clear).mul(normalView.dot(positionViewDirection).abs().clamp(0, 1).oneMinus().pow(5).mul(0.96).add(0.04))); });
      if (mirror) radiance.assign(mirror.over(radiance, rough, this.box(own)));
      if (!place) this.float(position, normal as unknown as V3, mirrored as unknown as V3, rough, pane ? own : this.own, { radiance, irradiance: glass || pane ? null : irradiance });
      // That whitens what is burnt out. A window at dusk is not, and yet its blue would stain a floor or a table violet in a picture that has its white from lamps.
      if (film && !glass && !pane) {
        const balanced = radiance.mul(whiteBalance as unknown as V3).toVar(), level = max(max(balanced.x, balanced.y), balanced.z).toVar(), cold = balanced.z.sub(balanced.x).div(level.max(1e-6)).mul(PALE.cold).clamp(0, 1), bright = level.mul(toneMappingExposure as unknown as F).div(PALE.white).clamp(0, 1);
        radiance.assign(mix(radiance, vec3(level.mul(PALE.level)).div(whiteBalance as unknown as V3), cold.mul(bright).mul(PALE.share).mul(this.outdoors.oneMinus()).mul((metalness as unknown as F).oneMinus())));
      }
    }, 'void');
    (shaded as unknown as () => void)();
  }

  dispose(): void { this.table.dispose(); }

  /** What one room looks like from `position` along `direction`, for a thing that hangs in it and is no surface of its own. */
  seen(zone: I, position: V3, direction: V3, rough: number): V3 { return boxProjected(this.maps, this.box(zone), position, direction, float(rough) as unknown as F).mul(this.read(zone, 3).xyz) as unknown as V3; }

  /** The light of what floats by, and its image in whatever is polished: a ball that the mirrored ray meets, passes close by or misses. */
  private float(position: V3, normal: V3, mirrored: V3, rough: F, own: I, { radiance, irradiance }: { radiance: V3; irradiance: V3 | null }): void {
    const { place, light, shine, reach, size, rooms } = this.floater;
    If(reach.greaterThan(0), () => {
      const ray = place.sub(position).toVar(), squared = dot(ray, ray).toVar(), at = float(own).toVar(), share = at.sub(rooms.x).abs().lessThan(0.5).select(rooms.z, at.sub(rooms.y).abs().lessThan(0.5).select(rooms.w, float(0))).mul(roomsHeld).toVar();
      const shown = share.div((toneMappingExposure as unknown as F).max(1e-9)).toVar(), end = squared.div(reach.mul(reach)).oneMinus().clamp(0, 1);
      if (irradiance) irradiance.addAssign((light as unknown as V3).div(whiteBalance as unknown as V3).mul((dot(normal, ray) as unknown as F).div(sqrt(squared.max(1e-6))).add(0.12).max(0).div(squared.add(FLOATER.near)).mul(end).mul(end).mul(shown)));
      const along = dot(ray, mirrored).toVar(), ball = size.mul(size).toVar(), soft = ball.add(rough.mul(rough).mul(FLOATER.blur).mul(along.max(0)).pow(2)).toVar();
      radiance.addAssign((shine as unknown as V3).div(whiteBalance as unknown as V3).mul((exp(squared.sub(along.mul(along)).max(0).div(soft).negate()) as unknown as F).mul(ball.div(soft)).mul(along.greaterThan(0).select(shown, float(0)))));
    });
  }

  /**
   * How the eye meets a window, in view space. From across the street or from above, a window would mirror little but the road and the foot of the houses over there. So it
   * shows what it shows to someone who stands before the house: the sky and the tops of the trees upstairs, the street below. `zone` is the garden, whose light is taken at eye level.
   */
  private fromStreet(zone: I): V3 {
    const ray = positionWorld.sub(cameraPosition).toVar(), out = smoothstep(0.35, 0.1, normalWorld.y.abs()).mul(this.read(zone, 3).w.greaterThan(0.5).select(float(1), float(0))).toVar();
    const high = cameraPosition.y.sub(this.read(zone, 2).y).max(0).mul(out), near = mix(float(1), float(BEFORE).div(length(ray.xz).max(BEFORE)), out);
    return normalize(cameraViewMatrix.mul(vec4(ray.x.mul(near), ray.y.add(high), ray.z.mul(near), 0)).xyz) as unknown as V3;
  }

  /** The room that a pane mirrors: around the viewer's room that one, whatever lies on the other side. Elsewhere its own, or for a window, which belongs to the garden, the viewer's again. */
  private mirroredRoom(position: V3): I {
    const { viewer, own } = this, around = position.greaterThan(this.read(viewer, 0).xyz.sub(WALL)).all().and(position.lessThan(this.read(viewer, 1).xyz.add(WALL)).all());
    return viewer.lessThan(OPEN_SKY).and(around.or(this.read(own, 3).w.greaterThan(0.5))).select(viewer, own) as unknown as I;
  }

  private read(zone: I, column: I | number): V4 { return textureLoad(this.table as Texture, ivec2(typeof column === 'number' ? int(column) : column, zone)) as unknown as V4; }
  private box(zone: I): ProbeBox { return { min: this.read(zone, 0).toVar() as unknown as V4, max: this.read(zone, 1).toVar() as unknown as V4, capture: this.read(zone, 2).toVar() as unknown as V4 }; }
}
