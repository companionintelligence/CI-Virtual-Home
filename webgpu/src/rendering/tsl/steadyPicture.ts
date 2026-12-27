import { Vector4, type Camera, type Node, type NodeBuilder, type NodeMaterial, type TextureNode } from 'three/webgpu';
import { Fn, If, float, ivec2, max, mix, safeHalfFloat, smoothstep, sqrt, toneMappingExposure, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import TRAANode from 'three/addons/tsl/display/TRAANode.js';

type F = Node<'float'>; type V2 = Node<'vec2'>; type I2 = Node<'ivec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>; type Truth = Node<'bool'>;
type Texels = TextureNode & { load(at: I2): V4; size(level?: number): Node };
/** The parts of three's pass that a resolve of its own reads. */
interface Pass { _resolveMaterial: NodeMaterial; _historyTextureNode: TextureNode; _cameraNearFar: V2; _reprojection: { getPreviousDepth(at: V2, nearFar: V2): F } }

/** The share of a frame in the picture: while nothing moves, and when things move by a pixel or more. */
const FRESH = [0.05, 0.1] as const;
/** What a frame leaves of the memory of how unlike a pixel's surroundings were, likewise. At rest it outlasts the shifts the camera goes through. */
const KEPT = [0.97, 0.8] as const;
/** The same once what made them so is gone, known by its speed: a swaying plant would leave a trail on the wall behind it. */
const LEFT = 0.5;
/** Pixels a frame up to which a place counts as at rest, and from which on its memory counts for nothing. */
const REST = [0.1, 0.6] as const;
/** Steps of a speed of a pixel a frame in the memory, and by how many two speeds differ at least that are not one thing's. */
const STEPS = 64, OTHER = 1.5;
/** Differences of depth, from 0 at the lens to 1 at the horizon, that make an edge, and that mean something else stood here a frame ago. */
const EDGE = 0.001, UNCOVERED = 0.0005;

/**
 * Where something without a surface floats through the picture, like a companion's light: its middle in the picture (0 to 1 from the top left), its radius as a share of the height, and how much it
 * moves, 0 to 1. The depths and speeds of a frame know nothing of it, so what was gathered there would trail behind it. It is soft by itself and does without most of that.
 */
export const floating = [0, 1, 2].map(() => uniform(new Vector4()));
/** The share of a frame in the picture of such a thing, and around how many of its radii. */
const AFLOAT = { fresh: 0.55, around: 2.6 } as const;

const strongest = (c: V3): F => max(max(c.x, c.y), c.z) as unknown as F;
const exposure = toneMappingExposure as unknown as F;
/** Light as the eye weighs it on the screen, from 0 to 1. An edge between a window and its frame, averaged as light, would be all window but for its last step. */
const squeeze = (c: V3): V3 => { const e = c.mul(exposure).toVar() as unknown as V3; return e.div(strongest(e).add(1)) as unknown as V3; };
const release = (c: V3): V3 => c.div(strongest(c).oneMinus().max(1e-3).mul(exposure)) as unknown as V3;

/**
 * Gathers frames, for each of which the camera is shifted by part of a pixel, into a picture without stair steps. What was gathered counts only as far as the surroundings
 * of a pixel allow, or things would leave trails. A thread thinner than a pixel is in few of the frames, though, and would be struck out again in all others, so every pixel
 * remembers for a while how unlike its surroundings were, and the speed of what stood out: one number, with the speed's step before the point.
 * What floats in the air, see `airy`, is shown as it is in this frame and never remembered.
 */
class SteadyPictureNode extends TRAANode {
  static get type(): string { return 'SteadyPictureNode'; }

  override setup(builder: NodeBuilder): Node {
    const shown = super.setup(builder) as Node, pass = this as unknown as Pass;
    pass._resolveMaterial.fragmentNode = this.resolved(pass, (builder.renderer as unknown as { reversedDepthBuffer: boolean }).reversedDepthBuffer);
    return shown;
  }

  private resolved({ _historyTextureNode: history, _cameraNearFar: nearFar, _reprojection: past }: Pass, reversed: boolean): V4 {
    const beauty = this.beautyNode as unknown as Texels, depth = this.depthNode as unknown as Texels, motion = this.velocityNode as unknown as Texels;
    return Fn(() => {
      const here = uv().toVar() as unknown as V2, size = vec2(beauty.size() as unknown as V2).toVar() as unknown as V2, cell = ivec2(here.mul(size)).toVar() as unknown as I2, last = ivec2(size).sub(1).toVar();
      const now = vec3(0).toVar(), mean = vec3(0).toVar(), square = vec3(0).toVar(), live = float(0).toVar(), near = float(2).toVar(), far = float(-1).toVar(), leads = ivec2(cell).toVar();
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
        const at = (cell.add(ivec2(x, y)) as unknown as V2).clamp(ivec2(0) as unknown as V2, last as unknown as V2).toVar() as unknown as I2, raw = depth.load(at).r, away = (reversed ? raw.oneMinus() : raw).toVar(), found = (safeHalfFloat as unknown as (c: V4) => V4)(beauty.load(at)).toVar(), color = squeeze(found.rgb as unknown as V3).toVar();
        live.assign(max(live, found.a.oneMinus()));
        if (x === 0 && y === 0) now.assign(color);
        mean.addAssign(color.div(9)); square.addAssign(color.mul(color).div(9));
        // The nearest thing around a pixel tells how it moves, so that an edge takes along what lies beside it.
        If(away.lessThan(near) as unknown as Truth, () => { near.assign(away); leads.assign(at); });
        far.assign(max(far, away));
      }
      const from = here.sub(motion.load(leads as unknown as I2).xy.mul(vec2(0.5, -0.5))).toVar() as unknown as V2, moved = here.sub(from).mul(size).length().min(1).toVar() as unknown as F;
      const inside = from.greaterThanEqual(0).all().and(from.lessThanEqual(1).all()), known = inside.and(far.sub(near).greaterThan(EDGE).or(near.sub(past.getPreviousDepth(from, nearFar)).lessThan(UNCOVERED)));
      const before = this.readSharp(history, from, size, moved).toVar(), varied = sqrt(square.sub(mean.mul(mean)).max(0)).toVar() as unknown as V3;
      const speed = moved.min(REST[1]).mul(STEPS).floor().toVar(), other = before.a.floor().toVar(), stays = other.sub(speed).abs().lessThan(OTHER);
      const memory = known.select(before.a.sub(other).mul(stays.select(mix(float(KEPT[0]), float(KEPT[1]), moved), float(LEFT))), float(0)).mul(live.oneMinus()).toVar() as unknown as F & { mulAssign(by: Node): void }, stands = strongest(varied).mul(live.oneMinus()).toVar();
      const afloat = float(0).toVar();
      for (const spot of floating) afloat.assign(max(afloat, smoothstep(AFLOAT.around, 1, here.sub(spot.xy).mul(vec2(size.x.div(size.y), 1)).length().div(spot.z.max(1e-4))).mul(spot.w)));
      memory.mulAssign(afloat.oneMinus());
      const off = before.rgb.sub(mean).toVar(), allowed = max(varied, vec3(memory.mul(smoothstep(REST[1], REST[0], moved)))), over = strongest(off.abs().div(allowed.add(1e-5)) as unknown as V3).max(1), kept = mean.add(off.div(over));
      const color = mix(kept, now, known.select(max(mix(float(FRESH[0]), float(FRESH[1]), moved), afloat.mul(AFLOAT.fresh)), float(1)).max(live));
      return vec4(release(color as unknown as V3), stands.greaterThan(memory).select(speed.add(stands.min(0.5)), other.add(memory)));
    })() as unknown as V4;
  }

  /** What was gathered at a place between pixels, through a filter that does not blur it a little more with every frame (Catmull and Rom's, in five reads). In w is the memory of the pixel there. */
  private readSharp(history: TextureNode, at: V2, size: V2, moved: F): V4 {
    const read = (x: F, y: F): V4 => { const found = history.sample(vec2(x, y).div(size) as unknown as V2).toVar() as unknown as V4; return vec4(squeeze(found.rgb as unknown as V3), found.a) as unknown as V4; };
    return Fn(() => {
      const place = at.mul(size).toVar(), middle = place.sub(0.5).floor().add(0.5).toVar(), f = place.sub(middle).toVar(), found = vec4(0).toVar();
      If(moved.lessThan(0.01) as unknown as Truth, () => { found.assign(read(place.x as unknown as F, place.y as unknown as F)); }).Else(() => {
        const first = f.mul(f.mul(f.mul(-0.5).add(1)).sub(0.5)).toVar(), fourth = f.mul(f).mul(f.sub(1)).mul(0.5).toVar(), third = f.mul(f.mul(f.mul(-1.5).add(2)).add(0.5)).toVar(), both = first.add(fourth).oneMinus().toVar();
        const a = middle.sub(1).toVar(), b = middle.add(third.div(both)).toVar(), c = middle.add(2).toVar(), center = read(b.x as unknown as F, b.y as unknown as F).toVar();
        const around = read(b.x as unknown as F, a.y as unknown as F).mul(both.x.mul(first.y)).add(read(a.x as unknown as F, b.y as unknown as F).mul(first.x.mul(both.y))).add(read(c.x as unknown as F, b.y as unknown as F).mul(fourth.x.mul(both.y))).add(read(b.x as unknown as F, c.y as unknown as F).mul(both.x.mul(fourth.y)));
        const share = both.x.mul(both.y).toVar(), total = share.add(both.x.mul(first.y.add(fourth.y))).add(both.y.mul(first.x.add(fourth.x)));
        found.assign(vec4(center.rgb.mul(share).add(around.rgb).div(total).clamp(0, 0.999), (history as Texels).load(ivec2(place) as unknown as I2).a));
      });
      return found;
    })() as unknown as V4;
  }
}

export const steadyPicture = (beauty: TextureNode, depth: TextureNode, motion: TextureNode, camera: Camera): SteadyPictureNode => new SteadyPictureNode(beauty, depth, motion, camera);
