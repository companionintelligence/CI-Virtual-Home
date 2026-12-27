import type { Node } from 'three/webgpu';
import { atan, cameraPosition, dFdx, dFdy, float, floor, Fn, fract, hash, If, length, max, mix, normalWorldGeometry, normalize, positionWorld, smoothstep, transformNormalToView, vec2, vec3, vec4 } from 'three/tsl';
import { noiseAt } from '../../rendering/tsl/noise';
import { CLUMPS, type Clumps, type LandPictures } from './landPictures';
import { TREE_APART, TREES } from './standFace';
import { TOWN } from './townFace';

export type F = Node<'float'>; export type V2 = Node<'vec2'>; export type V3 = Node<'vec3'>;

/** Land as it is painted, layer over layer: its color, the slope of what grows on it, and how much of the ground that hides. */
export interface Ground { color: V3; slope: V2; hidden: F }
export interface Growth {
  /** Metres from one clump to the next: tufts 0.3, shrubs 1.7, treetops 7. */ size: number; /** Radians the pattern is turned. */ turn: number;
  /** Share of the ground covered, 0 to 1. */ cover: F; /** Color of a clump by its tone, 0 to 1. */ color: (tone: F) => V3; /** How much the clumps stand out. */ relief: number; /** How much darker they are at the foot, 0 to 1. */ depth: number;
}

/** A value from 0 to 1 for each whole number, below zero too, where `hash` alone gives the same one for all. */
export const drawn = (n: Node<'float'>): F => hash(n.add(1 << 20)) as unknown as F;

/** The view of the land in this pixel. */
export function landView(at = positionWorld.xz as unknown as V2): { at: V2; far: F; /** Metres of ground across the pixel, the long way. */ span: F; noise: (metres: number, seed?: number) => F } {
  return {
    at, far: length(at.sub(cameraPosition.xz)).toVar() as unknown as F, span: max(length(dFdx(at)), length(dFdy(at))).toVar() as unknown as F,
    noise: (metres, seed = 0) => noiseAt(vec3(at.x.div(metres), seed * 7.31, at.y.div(metres))) as unknown as F,
  };
}

/** Noises of the ground close by, as the blades of a lawn know them: over 47, 7.7 and 1.1 metres, and how ragged the line of a lot is. Worked out only where one of them `shows`. */
export const groundNoises = Fn(([shows, at]: [F, V2]) => {
  const found = vec4(0).toVar();
  If(shows.greaterThan(0), () => { const of = (metres: number, seed: number): F => noiseAt(vec3(at.x.div(metres), seed * 7.31, at.y.div(metres))) as unknown as F; found.assign(vec4(of(47, 0), of(7.7, 1), of(1.1, 2), of(1.7, 31).mul(0.5).add(of(0.45, 32).mul(0.2)))); });
  return found;
}).setLayout({ name: 'groundNoises', type: 'vec4', inputs: [{ name: 'shows', type: 'float' }, { name: 'at', type: 'vec2' }] }) as unknown as (shows: Node, at: Node) => Node<'vec4'>;

/** Noises at a place by metres and seed, as `landView` gives them, but looked up in the picture of them; those of one size are looked up together. */
export function lookedUp(pictures: Pick<LandPictures, 'swells'>, at: V2, span: F): (metres: number, seed?: number) => F {
  const found = new Map<number, { four: Node<'vec4'>; seeds: number[] }[]>();
  return (metres, seed = 0) => {
    const known = found.get(metres) ?? [];
    let kept = known.find(({ seeds }) => seeds.includes(seed)) ?? known.find(({ seeds }) => seeds.length < 4);
    if (!kept) {
      // Every size is turned its own way, so that no two of them ever line up.
      const turn = Math.log2(metres) * 2.4, c = Math.cos(turn) / metres, s = Math.sin(turn) / metres;
      kept = { four: pictures.swells(vec2(at.x.mul(c).sub(at.y.mul(s)).add(seed * 7.31 % 61), at.x.mul(s).add(at.y.mul(c)).add(seed * 3.77 % 59)), span.div(metres)), seeds: [] };
      found.set(metres, [...known, kept]);
    }
    if (!kept.seeds.includes(seed)) kept.seeds.push(seed);
    return kept.four[(['x', 'y', 'z', 'w'] as const)[kept.seeds.indexOf(seed)]!] as unknown as F;
  };
}

/** Share of the ground that plants hide: standing apart on it, they close up as the view over them gets flatter. `upright` is their height against their width. */
export function hiddenBy(cover: Node<'float'>, upright: number): F {
  const facing = normalWorldGeometry.dot(normalize(cameraPosition.sub(positionWorld))).clamp(0.01, 0.99);
  return cover.mul(-1.15).mul(facing.mul(facing).oneMinus().sqrt().div(facing).mul(upright).add(1)).exp().oneMinus() as unknown as F;
}

/** Grows clumps over the ground. Their outlines soften as they shrink below a pixel, so the cover a stretch has stays the same however far off it is. */
export function grow(ground: Ground, map: Clumps, span: F, { size, turn, cover, color, relief, depth }: Growth): Ground {
  const at = positionWorld.xz, c = Math.cos(turn), s = Math.sin(turn), tile = size * CLUMPS, read = map(vec2(at.x.mul(c).sub(at.y.mul(s)), at.x.mul(s).add(at.y.mul(c))).div(tile));
  const soft = span.div(size).mul(0.9).clamp(0, 1.1).toVar(), floorOf = cover.oneMinus().toVar(), mask = smoothstep(floorOf.sub(soft), floorOf.add(0.16).add(soft), read.z.add(soft.mul(0.12))).mul(smoothstep(0, 0.05, cover)).toVar();
  const leaning = read.xy.sub(0.5).mul(1 / 0.175).toVar(), slope = vec2(leaning.x.mul(c).add(leaning.y.mul(s)), leaning.y.mul(c).sub(leaning.x.mul(s))).mul(relief), shade = read.z.sub(0.62).mul(depth).add(1);
  return { color: mix(ground.color, color(read.w as unknown as F).mul(shade), mask) as unknown as V3, slope: mix(ground.slope, slope, mask) as unknown as V2, hidden: max(ground.hidden, mask) as unknown as F };
}

/** The view-space normal of grown ground over that of the bare one. */
export const grownNormal = (bare: V3, { slope, hidden }: Ground): V3 => normalize(mix(bare, transformNormalToView(normalize(normalWorldGeometry.sub(vec3(slope.x, 0, slope.y)))), hidden)) as unknown as V3;

export const TREETOPS = {
  broadleaf: (tone: F): V3 => mix(vec3(0.036, 0.062, 0.014), vec3(0.098, 0.128, 0.034), tone) as unknown as V3,
  conifer: (tone: F): V3 => mix(vec3(0.016, 0.034, 0.018), vec3(0.04, 0.066, 0.03), tone) as unknown as V3,
  juniper: (tone: F): V3 => mix(vec3(0.03, 0.038, 0.017), vec3(0.082, 0.088, 0.042), tone) as unknown as V3,
  maquis: (tone: F): V3 => mix(vec3(0.034, 0.042, 0.02), vec3(0.088, 0.094, 0.048), tone) as unknown as V3,
};

/** How much brighter the crowns of far woods are than their leaves, for the darkness between them is drawn as well. */
export const WOODS_BRIGHT = 1.55;
/** Metres up to which trees are as large as they are in the picture of a stand, and shares by which each following step makes them smaller. */
const WOODS_FROM = 420, STEPS = 2;
/** The least and the most light that a far crown keeps between its neighbours, how far its tufts turn it, how far it leans toward whoever looks; metres over which the crowns of a stand become one, how much brighter or darker one stand is than the next; how round crowns look from above, how far their pattern is bent so that it never shows its rows, and how steeply one has to look down for that, as the sine of the angle. */
const WOODS = { least: 0.2, turn: 1.15, toward: 0.5, up: 0.5, blends: [1100, 4200], apart: 0.34, domes: 3.8, bent: 0.09, above: [0.5, 0.78] };

/**
 * Lays a picture of what stands upright over far land, by bearing and by height as seen from over the home. In each `step` it is as large as it would be `from` metres off, twice as far off
 * with every whole one; `size` is how many metres it is wide and high. With it goes how fast it runs across the screen: the bearing jumps by a full turn in the west, so that is taken from
 * the ground itself.
 */
function upright(p: V3, reach: Node<'float'>, bearing: Node<'float'>, step: Node<'float'>, from: number, size: readonly [number, number]): { at: V2; speed: readonly [V2, V2] } {
  const per = step.exp2().mul(vec2(from / size[0], from / size[1])).toVar(), runs = (d: Node<'vec3'>): V2 => vec2(p.x.mul(d.z).sub(p.z.mul(d.x)).div(reach.mul(reach)), d.y.div(reach).sub(p.y.sub(cameraPosition.y).mul(p.x.mul(d.x).add(p.z.mul(d.z))).div(reach.mul(reach).mul(reach)))).mul(per).toVar() as unknown as V2;
  return { at: vec2(bearing, p.y.sub(cameraPosition.y).div(reach)).mul(per).add(vec2(0, step.mul(0.37))).toVar() as unknown as V2, speed: [runs(dFdx(p) as unknown as Node<'vec3'>), runs(dFdy(p) as unknown as Node<'vec3'>)] };
}

/** Metres at which houses are as large as in the picture of a town, which is drawn larger down to half of that; how strongly their faces turn; how much light those keep that others stand before; from which steepness of a look down on they are seen from above; and how unlike each other its quarters are. */
const FAR_TOWN = { from: 520, turn: 1, least: 0.12, above: [0.4, 0.62], apart: 0.16 };

/** Houses over far land, for the same reason as woods below: over the ground, which lies there as the roofs of a town look from above. `cover` is where it stands, `lit` where its windows burn after dark, `roofs` how much of what stands there looks up. */
export function farTown(ground: Ground, pictures: Pick<LandPictures, 'houses' | 'swells'>, cover: F, away: F): Ground & { lit: F; stands: F; roofs: F } {
  const p = positionWorld as unknown as V3, reach = length(p.xz).toVar(), out = p.xz.div(reach).toVar(), bearing = atan(p.z, p.x).toVar(), quarter = pictures.swells(vec2(bearing.mul(128 / 2 / Math.PI), p.y.mul(0.02).add(reach.mul(0.004))), float(0)).toVar();
  const step = floor(away.div(FAR_TOWN.from).log2().mul(STEPS).add(quarter.x.mul(0.5)).add(0.3).max(-STEPS)).div(STEPS), { at, speed } = upright(p, reach, bearing, step, FAR_TOWN.from, TOWN), { form, color } = pictures.houses(at, speed);
  const turn = form.xy.sub(0.5).mul(2 * FAR_TOWN.turn).toVar(), toward = turn.dot(turn).oneMinus().max(0.05).sqrt(), faces = normalize(vec3(out.x.mul(toward.negate()).sub(out.y.mul(turn.x)), turn.y, out.y.mul(toward.negate()).add(out.x.mul(turn.x)))).toVar();
  // Each house is there as a whole, or not at all.
  const mask = smoothstep(0, 0.08, cover.sub(color.w.mul(0.85)).sub(0.05)).mul(smoothstep(FAR_TOWN.above[1]!, FAR_TOWN.above[0]!, normalize(cameraPosition.sub(p)).y)).toVar();
  return { color: mix(ground.color, color.xyz.mul(color.xyz).mul(form.z.mul(1 - FAR_TOWN.least).add(FAR_TOWN.least)).mul(quarter.y.mul(FAR_TOWN.apart).add(1)), mask) as unknown as V3, slope: mix(ground.slope, normalWorldGeometry.xz.sub(faces.xz.div(faces.y.max(0.16))), mask) as unknown as V2, hidden: max(ground.hidden, mask) as unknown as F, lit: form.w.mul(mask) as unknown as F, stands: mask as unknown as F, roofs: smoothstep(0.68, 0.8, form.y) as unknown as F };
}

/**
 * Woods on far hills. Looking along the ground, a pattern laid on it shrinks to streaks, while real crowns stand up and hide each other; so they are laid out by bearing and height as seen
 * from over the home, at the height of whoever looks: they are too far off to give that away. They get smaller with distance in steps, each stand by itself. From the air they pass into crowns seen from above.
 * `needles`, 0 to 1, is the share of conifers, `away` the true metres to them.
 */
export function farWoods(ground: Ground, pictures: Pick<LandPictures, 'clumps' | 'stand' | 'swells'>, cover: F, needles: F, color: (tone: F, needles: F) => V3, away: F): Ground & { /** Where a tree stands before the ground. */ stands: F } {
  const p = positionWorld, reach = length(p.xz).toVar(), out = p.xz.div(reach).toVar(), bearing = atan(p.z, p.x).toVar(), kin = pictures.swells(vec2(bearing.mul(64 / 2 / Math.PI), p.y.mul(0.017).add(reach.mul(0.0021))), float(0)).x.toVar(), age = pictures.swells(vec2(bearing.mul(128 / 2 / Math.PI), p.y.mul(0.031).add(29)), float(0)).y.toVar();
  const step = floor(away.div(WOODS_FROM).max(1).log2().mul(STEPS).add(kin.mul(0.7)).add(0.3).max(0)).div(STEPS), { at, speed } = upright(p, reach, bearing, step, WOODS_FROM, [TREES * TREE_APART, TREES * TREE_APART]);
  const broad = pictures.stand('broad', at, speed), slender = pictures.stand('needles', at, speed), which = smoothstep(-0.12, 0.12, needles.sub(0.5).add(kin.mul(0.55)).add(slender.w.sub(0.5).mul(0.3))).toVar(), side = mix(broad, slender, which).toVar();
  // From high above one looks into the crowns. On a slope that faces the viewer they still stand upright: what counts is how steeply one looks down.
  const above = smoothstep(WOODS.above[0], WOODS.above[1], normalize(cameraPosition.sub(p)).y).toVar(), top = pictures.clumps(p.xz.div(TREE_APART * CLUMPS).add(vec2(kin, age).mul(WOODS.bent))), turn = side.xy.sub(0.5).mul(2 * WOODS.turn).mul(smoothstep(WOODS.blends[1]!, WOODS.blends[0]!, away).mul(0.65).add(0.35)).toVar();
  const front = vec3(out.x.mul(-WOODS.toward).sub(out.y.mul(turn.x)), turn.y.add(WOODS.up), out.y.mul(-WOODS.toward).add(out.x.mul(turn.x))), over = vec3(top.x.sub(0.5).mul(-WOODS.domes), 1, top.y.sub(0.5).mul(-WOODS.domes)), faces = normalize(mix(normalize(front), normalize(over), above)).toVar();
  // Toward the edge of a wood trees stand ever farther apart: each is there as a whole, or not at all.
  const own = mix(side.w, top.w, above).toVar(), merged = smoothstep(WOODS.blends[0]!, WOODS.blends[1]!, away).mul(0.7).toVar(), light = mix(mix(side.z, top.z.mul(1.1), above), float(0.5), merged).mul(1 - WOODS.least).add(WOODS.least).mul(kin.mul(1.3).add(age.mul(0.7)).mul(WOODS.apart).add(1)), tone = own.add(kin.mul(0.4)).add(age.mul(0.22)).clamp(0, 1) as unknown as F, mask = smoothstep(0, 0.12, cover.sub(own.mul(0.8)).sub(0.05)).toVar();
  return { color: mix(ground.color, color(tone, which as unknown as F).mul(light).mul(vec3(kin.mul(0.26).add(1), kin.mul(0.08).add(1), kin.mul(-0.3).add(1))), mask) as unknown as V3, slope: mix(ground.slope, normalWorldGeometry.xz.sub(faces.xz.div(faces.y.max(0.16))), mask) as unknown as V2, hidden: max(ground.hidden, mask) as unknown as F, stands: mask as unknown as F };
}

/** Fields of one crop each, in rows that run along them where the land is not too `steep` for a plow, and `hedge`, 0 to 1, where a hedgerow parts two of them. */
export function fields({ at, far, noise }: ReturnType<typeof landView>, seed: number, steep: F): { color: V3; hedge: F } {
  const size = vec2(94, 62), on = vec2(at.x.mul(0.94).add(at.y.mul(0.34)), at.y.mul(0.94).sub(at.x.mul(0.34))).add(vec2(noise(41, 6), noise(41, 8)).mul(5)).div(size).toVar(), cell = floor(on).toVar(), pick = drawn(cell.x.mul(17).add(cell.y.mul(131)).add(seed % 61)).toVar(), along = pick.greaterThan(0.5).select(at.x, at.y) as unknown as F;
  const rows = fract(along.div(1.5)).sub(0.5).abs().mul(0.5).add(0.75), crop = mix(mix(vec3(0.21, 0.175, 0.075), vec3(0.075, 0.12, 0.03), smoothstep(0.2, 0.45, pick)), mix(vec3(0.27, 0.22, 0.1), vec3(0.12, 0.14, 0.045), smoothstep(0.7, 0.95, pick)), smoothstep(0.45, 0.7, pick));
  // A hedge stands on the line between two fields, where there is one.
  const line = floor(on.add(0.5)), off = on.sub(line).abs().mul(size).add(noise(3.3, 9).mul(1.1)), stands = (n: Node<'float'>): F => drawn(n.add(seed % 53)).greaterThan(0.3).select(float(1), float(0)) as unknown as F, near = vec2(far.mul(0.0012).add(1.5)), hedge = smoothstep(near.add(1.4), near, off);
  return {
    color: crop.mul(mix(rows, float(1), smoothstep(36, 120, far).max(smoothstep(0, 0.12, steep)).max(smoothstep(0.985, 0.95, normalWorldGeometry.y)))).mul(noise(48, 3).mul(0.3).add(noise(7, 5).mul(0.16)).add(1)) as unknown as V3,
    hedge: max(hedge.x.mul(stands(line.x.mul(23).add(cell.y.mul(191)))), hedge.y.mul(stands(line.y.mul(29).add(cell.x.mul(173)).add(7)))) as unknown as F,
  };
}

/** Streets, roofs and yards of a city as they lie to the horizon. */
export function roofs({ at, noise }: ReturnType<typeof landView>, seed: number, leafy: F): { color: V3; yards: F } {
  const block = vec2(82, 58), cell = floor(at.div(block)), inside = fract(at.div(block)).sub(0.5).abs().mul(block), street = smoothstep(36.5, 35.5, inside.x).mul(smoothstep(24.5, 23.5, inside.y)).toVar();
  const plot = floor(at.div(vec2(13.7, 19.3)).add(cell.mul(3.1))), pick = drawn(plot.x.mul(37).add(plot.y.mul(211)).add(seed % 89)).toVar(), tone = drawn(plot.x.mul(91).add(plot.y.mul(53)).add(7)), edge = fract(at.div(vec2(13.7, 19.3)).add(cell.mul(3.1))).sub(0.5).abs();
  const roof = mix(mix(vec3(0.19, 0.18, 0.17), vec3(0.42, 0.4, 0.37), tone), mix(vec3(0.17, 0.085, 0.055), vec3(0.09, 0.09, 0.095), tone), smoothstep(0.55, 0.6, pick)).mul(max(edge.x, edge.y).greaterThan(0.47).select(float(0.55), float(1)));
  return { color: mix(vec3(0.085, 0.085, 0.088), roof, street).mul(noise(60, 2).mul(0.2).add(1)) as unknown as V3, yards: street.mul(smoothstep(leafy.add(0.02), leafy.sub(0.02), pick)).mul(0.8) as unknown as F };
}
