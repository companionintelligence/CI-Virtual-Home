import { Color, DataTexture, DoubleSide, FrontSide, LinearFilter, RedFormat, Vector2, Vector4, type Node, type NodeFrame, type NodeMaterial } from 'three/webgpu';
import { Fn, abs, attribute, cameraProjectionMatrix, cameraViewMatrix, dFdx, dFdy, dot, float, frameId, frontFacing, int, interleavedGradientNoise, length, luminance, max, min, mix, output, positionView, positionWorld, screenCoordinate, select, texture, toneMappingExposure, uniform, uniformArray, vec2, vec3, vec4 } from 'three/tsl';
import { BUILDINGS, FINISH_BITS, OUT, WALL_SIDE } from '../../scene/walls';
import { coverSamples } from '../../scene/foliage/plantMaterial';
import type { LeafMaterial } from '../../scene/foliage/plantMaterial';

type F = Node<'float'>; type I = Node<'int'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;

/** One slice of an opened home: what lies between two heights, and how it is shown. Every mesh of it holds the same one in `userData.slice`. */
export interface Slice {
  readonly low: number; readonly high: number; /** Of the storey in it; walls sink to a height above this. */ readonly floor: number;
  /** Metres it floats above its place. */ lift: number; /** 1 solid, 0 gone. */ shown: number; /** Its outside walls follow `Cutaway.walls`. */ sunk: boolean;
  /** A lower wall may run on past the storey above it, and parts where that storey ends. `row`: the first of the two of that storey in `Cutaway.covers`; `within`: this slice has what is part of it, or else what is not. */
  readonly above?: { readonly row: number; readonly floor: number; readonly within: boolean };
}
/** Lower than anything: the slice that starts here also holds what stands around the home. */
export const GROUND = -1000;
/** A height no wall reaches. */
const NEVER = 1000;
/** Metres around the edge of a storey that `Cutaway.covers` tells apart, and its places along one side. */
export const COVER_SPAN = 2, COVER_PLACES = 96;
/** Metres past the middle of its outside walls that a storey still holds; over its floor that is so much more in front of them, for a bay or a canopy. */
export const WALL_EDGE = 0.35, STANDS_OUT = 0.75, OVER_FLOOR = 0.1;
/** Metres farther that a wall sinks where no floor of its storey meets it, as in front of a hall two storeys high: enough to leave nothing hanging there. */
const NO_FLOOR = 0.75;

/** How bright rooms seen from outside are drawn unchanged, and what they never pass, where a white wall in the midday sun is 0.7. */
const HELD_FROM = 0.5, HELD_AT = 0.95;

/** For a home of one storey. */
function emptyCover(): DataTexture {
  const map = new DataTexture(new Uint8Array(COVER_PLACES * COVER_PLACES), COVER_PLACES, COVER_PLACES, RedFormat);
  map.minFilter = map.magFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}

const ofSlice = <T extends { value: unknown }>(node: T, read: (slice: Slice, value: T['value']) => void): T =>
  (node as unknown as { onObjectUpdate(update: (frame: NodeFrame, self: T) => void): T }).onObjectUpdate(({ object }, self) => { const slice = object?.userData.slice as Slice | undefined; if (slice) read(slice, self.value); });

/**
 * Shows a home opened, without a second copy of it: every slice draws the same buffers, moves them as a whole, and leaves out what lies above or below it, walls that have
 * sunk, and what a plane has cut off. Light is still worked out where things really stand, under their own roof. Where a wall or a cupboard has been cut, its hollow inside is
 * painted in one flat color, which looks like a solid cut from every side and needs no extra geometry.
 */
export class Cutaway {
  /** Metres above their storey's floor that the outside walls on the south, east, north and west reach. */
  readonly walls = uniform(new Vector4(NEVER, NEVER, NEVER, NEVER));
  /** The same for walls between rooms. */
  readonly partitions = uniform(NEVER);
  /** West, north, east and south end of the home: around it nothing is cut. */
  readonly region = uniform(new Vector4());
  /** Leaves what lies on the side its normal (xyz) points away from; w is its distance from the origin. */
  readonly plane = uniform(new Vector4(0, 0, 0, 1));
  /** 1 while the plane cuts. */
  readonly cutting = uniform(0);
  /** The color of a cut, as it shall look on the screen. */
  readonly face = uniform(new Color('#0a222e'));
  /** 0 shows rooms as bright as they are from outside, 1 as a camera set for each of them would. */
  readonly glow = uniform(0);
  /** The camera's exposure value, against which each room's own is held. */
  readonly exposure = uniform(12);
  /** The room picked out, -1 for none, and how far the others step back, 0 to 1. */
  readonly room = uniform(-1, 'int');
  readonly focus = uniform(0);
  /** How far each place is from what a storey covers, two squares a storey from the second up, for under and over its floor: 0.5 on its edge, more inside, by `COVER_SPAN`. */
  readonly covers = texture(emptyCover());
  /** North-west corner of the hill that is cut away around the home, and 1 over its width and its depth: 0 where there is none. The last square of `covers` says how far the earth is gone there, above 0.5 where it is. */
  readonly dug = uniform(new Vector4());
  /** Metres that each building around the lot has gone down into the ground to make way; below 0 once it throws no shadow any more. */
  readonly sunk = Array.from({ length: BUILDINGS }, () => 0);
  private readonly depths = uniformArray(this.sunk, 'float');
  /** What `covers` holds without a home. */
  readonly noCover = this.covers.value;
  private readonly rows = uniform(1).onRenderUpdate((_, self) => { self.value = (this.covers.value.image as { height: number }).height / COVER_PLACES; });
  private readonly slice = ofSlice(uniform(new Vector4(GROUND, NEVER, 0, 1)), (s, v) => { (v as Vector4).set(s.low, s.high, s.lift, s.shown); });
  private readonly base = ofSlice(uniform(new Vector2()), (s, v) => { (v as Vector2).set(s.floor, s.sunk ? 1 : 0); });
  private readonly above = ofSlice(uniform(new Vector4()), ({ above }, v) => { if (above) (v as Vector4).set(above.within ? 1 : -1, above.row, above.floor, 0); else (v as Vector4).set(0, 0, 0, 0); });
  /** Where a surface stands in the closed home. */
  readonly place = positionWorld.sub(vec3(0, this.slice.z, 0)) as unknown as V3;
  /** Which wall a surface is part of. */
  private readonly side: I;
  /** Whether a surface of the closed home still throws a shadow: once a plane cuts the home, the sun falls into the open side, and it falls on the ground of a building that has made way. */
  readonly standing: Node<'bool'>;

  constructor() {
    const packed = attribute<'vec4'>('normal', 'vec4').w.mul(32767).round().toInt() as unknown as { shiftRight(n: number): I };
    // Where bones bend a normal, its fourth number arrives as 1, which no wall has: figures are part of none.
    this.side = select((packed as unknown as I).equal(32767), int(0), packed.shiftRight(FINISH_BITS)) as unknown as I;
    const p = positionWorld as unknown as V3;
    this.standing = this.cutting.lessThan(0.5).or(this.within(p).not()).or(dot(this.plane.xyz, p).lessThan(this.plane.w)).and(this.depth().greaterThanEqual(0)) as unknown as Node<'bool'>;
  }

  /** What `sunk` holds for the building that a surface is part of, 0 for all else. */
  private depth(): F {
    const building = this.side.sub(WALL_SIDE.building);
    return select(building.greaterThanEqual(0), (this.depths as unknown as { element(index: unknown): F }).element(max(building as unknown as F, int(0) as unknown as F)), float(0)) as unknown as F;
  }

  /** Whether something is part of the home, or stands or lies in it, rather than of a building close beside it. */
  private inHome(p: V3): Node<'bool'> { return this.within(p).and(this.side.lessThan(WALL_SIDE.building)) as unknown as Node<'bool'>; }

  /** Whether a place lies in the home, as seen from above. */
  private within(p: V3): Node<'bool'> {
    const { region } = this;
    return p.x.greaterThan(region.x).and(p.z.greaterThan(region.y)).and(p.x.lessThan(region.z)).and(p.z.lessThan(region.w)) as unknown as Node<'bool'>;
  }

  /** Metres to the nearest cut; nothing is left where it falls below 0. `sinking`: metres more that walls sink. */
  private left(sinking: number): F {
    return Fn(() => {
      const p = this.place.toVar(), { slice, base, walls, plane, above } = this, side = this.side.toVar(), { none, south, east, north, partition, lid, ground } = WALL_SIDE;
      const outside = select(side.equal(south), walls.x, select(side.equal(east), walls.y, select(side.equal(north), walls.z, walls.w))), reach = select(side.equal(partition), this.partitions, outside).sub(sinking);
      const isWall = side.greaterThan(none).and(side.lessThan(WALL_SIDE.within)), over = select(p.y.greaterThan(above.z.add(OVER_FLOOR)), float(1), float(0)).toVar() as unknown as F, at = this.behind(p as unknown as V3, side as unknown as I, over).toVar() as unknown as V2;
      const bare = isWall.and(above.x.greaterThan(0.5)).and(this.away(at, float(0) as unknown as F).greaterThan(WALL_EDGE));
      const top = base.x.add(select(side.notEqual(none).and(base.y.greaterThan(0.5)), reach.sub(select(bare, float(NO_FLOOR), float(0))), float(NEVER)));
      // Roofs and ceilings were sorted out as a whole.
      const height = select(side.equal(lid), float(NEVER), min(p.y.sub(slice.x), min(slice.y, top).sub(p.y)));
      // A lower wall that runs on past the storey over it is another slice's from there on.
      const parted = select(isWall.and(above.x.notEqual(0)), float(WALL_EDGE).sub(this.away(at, over)).mul(above.x), float(NEVER));
      // What stands around the home, or before it on the ground, goes with the earth under it.
      const around = select(slice.x.lessThan(GROUND / 2), this.stands(p as unknown as V3), float(1)).toVar();
      // What lies on the ground runs on past the home as the ground does, and ends where that is cut away.
      return select(side.equal(ground), around, select(this.inHome(p as unknown as V3), min(select(side.equal(none), around, float(NEVER)), min(height, min(parted, plane.w.sub(dot(plane.xyz, p))))), select(slice.x.lessThan(GROUND / 2).and(side.lessThan(WALL_SIDE.building)), around, select(slice.x.lessThan(GROUND / 2), float(1), float(-1)))));
    })() as unknown as F;
  }

  /** 1 where there is earth to stand on, and -1 where that has been cut away. */
  private stands(p: V3): F {
    const { dug, covers, rows } = this, at = p.xz.sub(dug.xy).mul(dug.zw).toVar(), inside = at.x.greaterThan(0).and(at.y.greaterThan(0)).and(at.x.lessThan(1)).and(at.y.lessThan(1)), edge = 0.5 / COVER_PLACES;
    const gone = covers.sample(vec2(at.x, rows.sub(1).add(at.y.clamp(edge, 1 - edge)).div(rows))).level(float(0)).r.greaterThan(0.6);
    return select(inside.and(dug.z.greaterThan(0)).and(gone), float(-1), float(1)) as unknown as F;
  }

  /** Where to look a wall up in `covers`: at its foot, or, for what is over the floor, as far behind it as a bay may stand out. From 0 to 1 across the home. */
  private behind(p: V3, side: I, over: F): V2 {
    const { region } = this, out = OUT.reduce<Node<'vec2'>>((other, [x, z], i) => select(side.equal(i + 1), vec2(x, z), other) as unknown as Node<'vec2'>, vec2(0) as unknown as Node<'vec2'>);
    return p.xz.sub(out.mul(over).mul(STANDS_OUT)).sub(region.xy).div(region.zw.sub(region.xy)).clamp(0.5 / COVER_PLACES, 1 - 0.5 / COVER_PLACES) as unknown as V2;
  }

  /** Metres from there to where the walls of the slice's upper storey end, below 0 inside them: `over` 0 for what is under its floor, 1 for what is over it. */
  private away(at: V2, over: F): F {
    const { above, covers, rows } = this;
    return float(0.5).sub(covers.sample(vec2(at.x, above.y.add(over).add(at.y).div(rows))).level(float(0)).r).mul(2 * COVER_SPAN) as unknown as F;
  }

  /** How much brighter a room is drawn than it is. */
  private brighter(settings: V4): F { return select(settings.w.greaterThan(0), this.exposure.sub(settings.w).max(0).mul(this.glow).exp2(), float(1)) as unknown as F; }

  /**
   * Draws the light from a room as that room's own camera would show it: `settings` holds that camera's white balance and its exposure value. Without `burns` what is far
   * brighter than the room, like the shaft below a skylight, stays short of plain white.
   */
  raised(zone: I, settings: V4, burns: boolean): (light: V3) => V3 {
    return (light) => Fn(() => {
      const own = settings.toVar(), others = select(zone.equal(this.room), float(1), float(0.3)), shown = light.mul(mix(vec3(1), own.xyz, this.glow)).mul(this.brighter(own as unknown as V4)).toVar();
      if (!burns) {
        const seen = luminance(shown).mul(toneMappingExposure as unknown as F).max(1e-6).toVar(), room = HELD_AT - HELD_FROM, held = seen.sub(HELD_FROM).max(0).div(-room).exp().oneMinus().mul(room).add(seen.min(HELD_FROM));
        shown.mulAssign(select(own.w.greaterThan(0), mix(float(1), held.div(seen), this.glow), float(1)));
      }
      return shown.mul(mix(float(1), others, this.focus));
    })() as unknown as V3;
  }

  /** The share of the sun's rays that count in a room, so that a patch of sun is as bright in there as on the lawn and does not burn out. */
  sunshine(settings: V4): F { return float(1).div(this.brighter(settings)) as unknown as F; }

  /**
   * Makes a material leave out what is cut away. `samples`: how many each pixel has; with more than one, cuts have smooth edges. `solid`: things made of it are closed
   * bodies, whose inside shows as a cut face. `sinking`: metres they go down farther than the walls they hang on.
   */
  open(material: NodeMaterial, { samples, solid, sinking = 0 }: { samples: number; solid: boolean; sinking?: number }): void {
    const { slice } = this, left = this.left(sinking).toVar() as unknown as F, noise = interleavedGradientNoise(screenCoordinate.xy.add(float(frameId as unknown as F).mod(32).mul(5.588238)));
    const there = slice.w.greaterThanEqual(1).or(slice.w.greaterThan(noise));
    // A building goes down as a whole, in the picture alone: it is lit as it stands, and nothing more has to be passed on to work that out.
    material.vertexNode = cameraProjectionMatrix.mul(vec4(positionView.sub(cameraViewMatrix.mul(vec4(0, abs(this.depth()), 0, 0)).xyz), 1)) as unknown as typeof material.vertexNode;
    if (samples > 1 && !material.transparent) {
      const cover = Fn(() => { const p = this.place, pixel = max(length(dFdx(p)), length(dFdy(p))).max(1e-5); return left.div(pixel).add(0.5).clamp(0, 1); })().toVar() as unknown as F;
      material.maskNode = cover.greaterThan(0).and(there) as unknown as typeof material.maskNode;
      coverSamples(material as unknown as LeafMaterial, cover);
    } else material.maskNode = left.greaterThan(0).and(there) as unknown as typeof material.maskNode;
    if (material.transparent || material.side === DoubleSide) return;
    if (!solid) { material.side = FrontSide; return; }
    material.side = DoubleSide;
    // Around the home nothing is cut, and backs would show through what lies against them.
    material.maskNode = (material.maskNode as unknown as Node<'bool'>).and(frontFacing.or(this.inHome(this.place))) as unknown as typeof material.maskNode;
    // Furniture that has its back to a sunken wall shows that back; only a wall or a plane cuts. One color whatever the camera is set to.
    const whole = frontFacing.or(this.side.equal(WALL_SIDE.none).and(this.cutting.lessThan(0.5).or(this.within(this.place).not())));
    material.outputNode = select(whole, output, vec4(this.face.div((toneMappingExposure as unknown as F).max(1e-9)), output.a)) as unknown as V4;
  }
}
