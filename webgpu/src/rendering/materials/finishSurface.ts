import { InterpolationSamplingMode, InterpolationSamplingType, type Node, type TextureNode } from 'three/webgpu';
import { Fn, If, cross, dFdx, dFdy, exp2, float, floor, fract, int, ivec2, log2, max, mix, min, negateOnBackSide, normalViewGeometry, normalWorldGeometry, normalize, positionView, sin, struct, textureLoad, uv as surfaceUv, varying, vec2, vec3, vec4 } from 'three/tsl';
import { parallaxShift } from '../tsl/parallaxUvNode';
import type { FinishAtlas } from './FinishAtlas';
import { WHITE, YIELD } from './finishes';
import { ramp, rand, type F, type V2, type V3, type V4 } from './patterns/noise';

export type { V4 };

export interface FinishInputs {
  /** Place in FINISHES. Read in the vertex stage, so a vertex attribute works. */
  finish: Node<'int'> | number;
  /** Where on the surface, in metres. The mesh's own `uv` when left out. */
  uv?: V2;
  /** The `paint` vertex attribute (see packTint in MeshBuilder), read in the vertex stage. The finish keeps its own color when left out. */
  paint?: V4;
  /** Where the weather gets at it: 1 out of doors, and metres above the ground, read in the vertex stage. Without this everything is as new. */
  weather?: { outdoors: F; above: F };
}

export interface FinishNodes {
  /** Linear albedo, darker where its own relief shuts out the sky. */
  color: V3;
  roughness: F;
  metalness: F;
  /** Shading normal in view space, for `normalNode`. */
  normal: V3;
  /** Share of the light on its far side that a thin sheet of it lets through. */
  through: F;
}

export interface FinishQuality { /** 0 leaves the relief flat. */ parallaxSteps: number; parallaxFadeEnd: number; /** Reads of what the weather leaves: 1, or 2 with the traces of hands and finer runs. */ wear?: 1 | 2 }

const Surface = struct({ color: 'vec3', roughness: 'float', normal: 'vec3' }, 'FinishSurface');

const flat = <T>(node: Node<T>): Node<T> => varying(node).setInterpolation(InterpolationSamplingType.FLAT, InterpolationSamplingMode.EITHER) as unknown as Node<T>;
/** Metres within which the relief shows a second time, finer. */
const NEAR = 2.5;
/** Units laid at random melt into their average from where a pixel spans the first share of one to where it spans the second, by reading the texture this many times coarser. */
const MELT = [0.42, 0.95] as const, MELTED = 9, /** How much sooner units melt into their course than courses into the wall. */ COURSE = 1.9;
/** Where else in the texture of melted units to look: tiles along, whole courses up. */
const OTHERS = [[0.37, 3], [0.71, 5]] as const;
/** No paint, stain or fabric reflects less than this share of the light, however black it looks. */
const BLACK = 0.032;
const floored = (color: V3): V3 => color.mul(color).add(BLACK * BLACK).sqrt() as unknown as V3;

/** The color a finish takes on when it is given one; `kept` in finishes.ts is the same for the planner. */
const kept = (color: V3, vivid: F): V3 => {
  const light = color.dot(vec3(0.2126, 0.7152, 0.0722)), high = max(color.r, color.g, color.b), low = min(color.r, color.g, color.b), own = high.sub(low).div(high.max(1e-4)), least = own.sub(vivid).mul(YIELD).add(vivid);
  const k = own.greaterThan(vivid).select(least.mul(light).div(high.sub(low).sub(least.mul(high.sub(light))).max(1e-5)), 1), over = light.sub(WHITE.from).max(0), room = WHITE.most - WHITE.from, dim = over.greaterThan(0).select(over.div(over.add(room)).mul(room).add(WHITE.from).div(light.max(1e-4)), 1);
  return mix(vec3(light), color, k).mul(dim) as unknown as V3;
};

/** Metres that one read of the weather spans, and the finer one, against the tile of 2.4. */
const SPREAD = [2.7, 0.61] as const;
/** What splashes up from the ground, and what grows where a wall stays damp: linear albedos. */
const SOILED = [0.17, 0.145, 0.11] as const, GREEN = [0.12, 0.135, 0.07] as const, MOSS = [0.1, 0.115, 0.05] as const;

/**
 * Any finish, chosen per vertex: two texture reads, a third within arm's reach of plain matter, and the height samples of parallax on relief within its reach.
 * The table is read in the vertex stage. Some phones pass on no more than 15 values from there, so this takes four: constants ride along with the coordinates and
 * the paint. Gradients are taken once up front, since the reads happen inside branches.
 */
export function finishSurface(atlas: FinishAtlas, quality: FinishQuality, { finish, uv, paint, weather }: FinishInputs): FinishNodes {
  const place = int(finish as Node<'int'>), row = (column: number): V4 => textureLoad(atlas.table, ivec2(int(column), place)) as unknown as V4;
  const absolute = paint?.w.mul(255).greaterThan(63.5), [large, small] = atlas.classes, own = row(1), mean = row(2), more = row(3);
  const metalness = absolute ? own.y.mul(absolute.select(mean.w.oneMinus(), 1)) : own.y;
  const where = flat(row(0)), body = flat(vec4(own.x, metalness, own.zw) as unknown as V4);
  const above = weather?.above ?? float(0);
  /** Coordinates in metres, sheen with the roughness gained from afar, metres above the ground. */
  const spot = (uv ? vec4(uv, flat(vec2(more.x, above))) : varying(vec4(surfaceUv(), more.x, above))) as unknown as V4;
  // An absolute color stands for the finish's average, so a wall painted #c9bfae averages to #c9bfae whatever it is made of. The slow drift of tone is the fourth, with what rain and hands leave.
  const tint = varying(vec4(paint && absolute ? absolute.select(kept(paint.rgb.mul(paint.rgb).mul(4) as unknown as V3, more.w as unknown as F).mul(mean.rgb), paint.rgb.mul(paint.rgb).mul(4)) : vec3(1), more.y)) as unknown as V4;
  const result = Fn(() => {
    const sheen = floor(spot.z).div(200), far = fract(spot.z).sub(0.25), leaves = int(tint.w).toVar(), wander = fract(tint.w).sub(0.25);
    const coord = spot.xy.mul(where.xy).toVar(), dx = dFdx(coord).toVar(), dy = dFdy(coord).toVar(), blur = max(dx.dot(dx), dy.dot(dy)).sqrt().toVar();
    // The gradient of any function on the surface follows from its screen derivatives (Mikkelsen 2010), which needs no tangents.
    const px = dFdx(positionView).toVar(), py = dFdy(positionView).toVar(), facing = normalize(negateOnBackSide(normalViewGeometry)).toVar();
    const across = cross(py, facing).toVar(), along = cross(facing, px).toVar(), area = px.dot(across).toVar();
    const layer = int(where.z.abs().sub(0.5)).toVar(), isLarge = where.z.greaterThan(0).toVar();
    const at = vec2(coord).toVar(), away = positionView.length().toVar(), tone = float(0).toVar(), soft = vec2(1).toVar();
    If(body.z.greaterThan(0), () => {
      // Every place on a wall shows a unit of the texture picked at random, so nothing repeats. The seams fall in the joints.
      const packed = int(body.z).toVar(), field = (from: number, bits: number): F => float(packed.shiftRight(int(from)).bitAnd(int(2 ** bits - 1))) as unknown as F;
      const wide = field(0, 5).toVar(), high = field(5, 5).toVar(), shift = field(10, 6).toVar(), y = coord.y.mul(high).toVar(), course = floor(y).toVar(), dice = rand(vec2(course.add(4096), 7) as unknown as V2, 5);
      const x = coord.x.mul(max(wide, 1)).add(shift.greaterThan(62.5).select(dice.x, fract(course.mul(shift).div(64).add(1e-4)))).toVar(), column = wide.greaterThan(0).select(floor(x), 0).toVar();
      const pick = rand(vec2(column.add(4096), course.add(4096)) as unknown as V2, 3).toVar();
      at.assign(vec2(x.sub(column).add(floor(pick.x.mul(wide))).div(max(wide, 1)), y.sub(course).add(floor(pick.y.mul(high))).div(high)));
      // How many units a pixel spans, across and up. Picked one by one they cannot be filtered: smaller than a pixel they would flicker in slanting streaks, so there they melt into their
      // average. Each way on its own: along a wall seen at a slant the courses still show where the units in them no longer do. In courses of a few pixels the units already melt into
      // the course they lie in, or the odd dark one would draw a scratch across the wall.
      const spans = vec2(vec2(dx.x, dy.x).length().mul(wide), vec2(dx.y, dy.y).length().mul(high)).toVar(), melted = (span: Node<'float'>): F => ramp(MELT[0], MELT[1], span as unknown as F).mul(MELTED - 1).add(1) as unknown as F;
      soft.assign(vec2(melted(max(spans.x, spans.y.mul(COURSE)) as unknown as Node<'float'>), melted(spans.y)));
      // They differ in tone, less and less as they shrink to a few pixels.
      tone.assign(pick.z.sub(0.5).mul(field(16, 8)).div(1000).mul(ramp(0.5, 0.15, max(spans.x, spans.y) as unknown as F)));
      // Roofing is laid from mixed bundles and shades the course below each edge. A single course is thinner than a pixel from the street: there two or four of them show as one, so that its rows never vanish.
      If(body.w.lessThan(0), () => {
        const level = log2(spans.y.mul(4)).max(0).toVar(), whole = floor(level).toVar();
        const rows = (up: Node<'float'>): F => {
          const tall = exp2(up).toVar(), at = y.div(tall).toVar(), band = floor(at).add(4096).toVar(), own = rand(vec2(band, up) as unknown as V2, 9).toVar(), along = spot.x.div(tall.mul(0.4)).add(own.x.mul(9)).add(4096).toVar(), run = floor(along).toVar();
          const here = rand(vec2(run, band) as unknown as V2, 10).x, next = rand(vec2(run.add(1), band) as unknown as V2, 10).x;
          return mix(here, next, ramp(0.42, 0.58, fract(along) as unknown as F)).sub(0.5).add(own.y.sub(0.5).mul(0.6)).sub(ramp(0.6, 0.92, fract(at) as unknown as F).mul(up.min(1)).mul(1.3)) as unknown as F;
        };
        // Rain draws it out down the slope, and over metres one part weathers more than another.
        const { x: across, y: down } = spot, streaks = sin(across.mul(4.3).add(sin(across.mul(1.7).add(down.mul(0.35))).mul(2.2))).mul(0.12).add(sin(across.mul(0.83).add(down.mul(0.61)).add(1.3)).mul(sin(down.mul(0.9).sub(across.mul(0.31)))).mul(0.3));
        tone.addAssign(mix(rows(whole), rows(whole.add(1)), ramp(0.15, 0.85, level.sub(whole) as unknown as F)).add(streaks).mul(body.w.negate()));
      });
    });
    if (quality.parallaxSteps > 0) If(body.x.greaterThan(0).and(away.lessThan(quality.parallaxFadeEnd)), () => {
      at.addAssign(parallaxShift({ relief: large.relief, texels: large.texels, layer, at: at as unknown as V2, dx, dy, across, along, area, away, depth: body.x }, quality));
    });
    const face = vec4(0).toVar(), relief = vec4(0).toVar();
    const read = (color: TextureNode, map: TextureNode): void => { face.assign(color.sample(at).depth(layer).grad(dx.mul(soft), dy.mul(soft))); relief.assign(map.sample(at).depth(layer).grad(dx.mul(soft), dy.mul(soft))); };
    If(isLarge, () => { read(large.color, large.relief); }).Else(() => { read(small.color, small.relief); });
    // Where units have melted a pixel stands for several of them, and other courses of the texture join in: the odd dark one would smear along the wall.
    If(soft.x.greaterThan(1.5), () => {
      const others = (color: TextureNode): V4 => OTHERS.map(([u, v]) => color.sample(at.add(vec2(u, float(v).div(max(float(int(body.z).shiftRight(int(5)).bitAnd(int(31))), 1))))).depth(layer).grad(dx.mul(soft), dy.mul(soft)) as unknown as V4).reduce((sum, c) => sum.add(c) as unknown as V4), sum = vec4(0).toVar();
      If(isLarge, () => { sum.assign(others(large.color)); }).Else(() => { sum.assign(others(small.color)); });
      face.assign(mix(face, face.add(sum).div(1 + OTHERS.length), ramp(1.5, 4.5, soft.x as unknown as F)));
    });
    const slope = relief.xy.mul(2).sub(1).toVar(), finer = float(1).toVar();
    If(body.w.greaterThan(0).and(away.lessThan(NEAR)), () => {
      const extra = small.relief.sample(at.mul(body.w)).depth(layer).grad(dx.mul(body.w), dy.mul(body.w)).toVar(), weight = ramp(NEAR, NEAR * 0.3, away as unknown as F).toVar();
      slope.addAssign(extra.xy.mul(2).sub(1).mul(weight).mul(0.6));
      finer.addAssign(extra.w.sub(0.85).mul(weight).mul(0.25));
    });
    slope.mulAssign(where.w.div(where.xy));
    const rise = across.mul(slope.dot(dx)).add(along.mul(slope.dot(dy))).div(area.abs().max(1e-12)).mul(area.sign());
    // Over metres the whole surface drifts a little.
    const { x, y } = spot, drift = sin(x.mul(0.9).add(sin(y.mul(0.7).add(0.3)).mul(1.7))).mul(sin(y.mul(1.3).add(sin(x.mul(0.53).add(1.1)).mul(1.9)))).mul(wander).toVar();
    const normal = normalize(facing.sub(rise)).toVar();
    // Fibers that stand up catch light at grazing angles, and swallow it seen from above.
    const rim = positionView.normalize().dot(facing).abs().oneMinus().toVar(), nap = rim.mul(rim).mul(1.6).sub(0.4).mul(sheen).add(1);
    const shade = vec3(tone.mul(1.25), tone, tone.mul(0.7)).add(1).mul(drift.add(1)).mul(finer).mul(nap);
    const color = face.rgb.mul(mix(vec3(1), tint.rgb, face.a)).mul(shade).toVar(), rough = relief.z.add(drift.mul(0.4)).add(far.mul(ramp(0.04, 0.4, blur as unknown as F))).toVar();
    if (weather) {
      const layer = int(atlas.weather), read = (scale: number): V4 => { const k = 1 / (2.4 * scale); return small.relief.sample(spot.xy.mul(k)).depth(layer).grad(dx.div(where.xy).mul(k), dy.div(where.xy).mul(k)) as unknown as V4; };
      const rain = float(leaves.bitAnd(int(15))).div(15).toVar();
      If(weather.outdoors.greaterThan(0.5).and(rain.greaterThan(0)), () => {
        // Patches a stride across and the runs of water between them; what hangs or stands upright shows its runs, what lies flat only patches.
        const wide = read(SPREAD[0]).toVar(), up = normalWorldGeometry.y.toVar(), upright = up.abs().oneMinus().toVar(), patch = wide.z.sub(0.5).toVar(), run = ramp(0.52, 0.9, wide.w as unknown as F).mul(upright).toVar();
        if ((quality.wear ?? 1) > 1) { const near = read(SPREAD[1]).toVar(); patch.addAssign(near.z.sub(0.5).mul(0.45)); run.addAssign(ramp(0.6, 0.95, near.w as unknown as F).mul(upright).mul(0.3)); }
        color.mulAssign(patch.mul(0.2).sub(run.mul(0.075)).mul(rain).add(1));
        rough.addAssign(patch.mul(0.2).mul(rain));
        // Rain throws soil up a wall, less with every hand's breadth, and where it stays damp something green gets hold.
        const splash = spot.w.max(0).div(patch.mul(0.36).add(0.17).max(0.05)).negate().exp().mul(upright).mul(rain).toVar();
        color.assign(mix(color, vec3(...SOILED), splash.mul(0.4)));
        const damp = normalWorldGeometry.z.negate().max(0).mul(0.6).add(0.25).mul(ramp(0.02, 0.3, patch as unknown as F)).mul(splash.sqrt().mul(upright).add(up.max(0).mul(0.35))).mul(rain);
        color.assign(mix(color, vec3(...GREEN), damp.mul(0.3)));
        rough.assign(mix(rough, 0.92, splash.mul(0.5)));
        // A slope that never sees the sun keeps its moss: in cushions on the north side of a roof or a boulder, thickest where the patches are damp.
        const mossy = up.max(0).mul(upright).mul(4).min(1).mul(ramp(0.1, 0.62, normalWorldGeometry.z.negate() as unknown as F)).mul(ramp(-0.06, 0.26, patch.add(tone.mul(0.6)) as unknown as F)).mul(ramp(0.85, 1, rain as unknown as F)).toVar();
        color.assign(mix(color, vec3(...MOSS), mossy.mul(0.5)));
        rough.assign(mix(rough, 0.95, mossy.mul(0.6)));
      });
      if ((quality.wear ?? 1) > 1) If(weather.outdoors.lessThan(0.5).and(leaves.greaterThan(15)), () => {
        // Hands and cloths leave a film that only what shines gives away.
        const film = read(SPREAD[1]).toVar(), hands = float(leaves.shiftRight(int(4))).div(15);
        rough.addAssign(ramp(0.45, 0.85, film.z as unknown as F).mul(0.12).add(ramp(0.55, 0.9, film.w as unknown as F).mul(0.05)).mul(hands));
      });
    }
    // Relief that turns faster than a pixel broadens the highlight instead of sparkling during a walk. It is measured against the normal of the mesh, so that a smooth curve stays glossy.
    const micro = normal.sub(facing).toVar(), nx = dFdx(micro).toVar(), ny = dFdy(micro).toVar(), variance = nx.dot(nx).add(ny.dot(ny)).mul(0.24).min(0.012), alpha = rough.clamp(0.045, 1).pow(2).toVar();
    return Surface({
      color: floored(color as unknown as V3), roughness: alpha.mul(alpha).add(variance).min(1).sqrt().sqrt(), normal,
    } as never);
  })() as unknown as { get(name: string): Node };
  return { color: result.get('color') as V3, roughness: result.get('roughness') as F, metalness: body.y as unknown as F, normal: result.get('normal') as V3, through: flat(more.z) as unknown as F };
}
