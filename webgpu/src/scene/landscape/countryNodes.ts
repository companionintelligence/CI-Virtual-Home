import type { Node, Texture } from 'three/webgpu';
import { attribute, cameraPosition, dFdx, dFdy, float, floor, Fn, fract, length, If, max, min, mix, normalWorldGeometry, normalize, select, smoothstep, texture, vec2, vec3, vec4 } from 'three/tsl';
import type { Made } from './country';
import { ALPINE, BANKS, BARE, BESIDE_HOME, BLOCKS, BORDERS, COPSES, CROPS, DESERT, EDGEWISE, FARMED, FLOOR, FURROWS, GROVES, GROWN, JUNIPERS, LEDGES, NEAR_HOME, PLANTED, RIBS, RIVER, ROADS, ROWS, RUBBLE, RUNS, SCRUB, SHADES, SHORE, SHRUBS, SNOW, SOWN, TAMED, TOWN_BELOW, TOWN_FROM, TOWN_LAMPS, TOWN_TO, TREES, TUFTS, WILD, WOODED, YARDS } from './countryLooks';
import type { LandLie } from './landLie';
import type { LandPictures } from './landPictures';
import { drawn, farTown, farWoods, grow, lookedUp, roofs, TREETOPS, WOODS_BRIGHT, type F, type Ground, type landView, type V2, type V3 } from './landNodes';
import { rockAt, rockColor, rockNormal } from './rockNodes';
import { borderToward as border, field, onPlots, standsOn, THICK, WIDEST } from './plotNodes';
import type { Plots } from './plots';
import { ROAD_HALF, WAYS_REACH, WAYS_SCALE } from './settlements';

/** The country in this pixel, where it really lies: what is far is drawn nearer than it is. */
export interface CountryView extends ReturnType<typeof landView> {
  /** Height over the lot, and that of whoever looks over it. */ up: F; eye: F; /** The way the ground faces, and how steep it is, in metres per metre. */ normal: V3; steep: F; /** How hollow it lies, above 0, or how it stands out. */ hollow: F; wood: F;
  /** Its column and row, 0 to 1, and whether the picture of the land's shape holds for it, 0 to 1. */ lie: V2; whole: F; pictures: LandPictures;
}

/** Looks at the country: at its corners close by, and in the picture of its shape farther off. */
export function countryView(lies: LandLie, base: number, pictures: LandPictures): CountryView {
  const at = attribute<'vec2'>('real', 'vec2').toVar() as unknown as V2, lie = attribute<'vec4'>('lie', 'vec4').toVar(), far = length(at.sub(cameraPosition.xz)).toVar() as unknown as F;
  const seen = lies.at(lie.xy as unknown as V2, 0), whole = smoothstep(0.98, 1, lie.z).toVar(), lain = whole.mul(smoothstep(2, 1.98, lie.z)).toVar();
  const normal = normalize(mix(normalWorldGeometry, normalize(vec3(seen.x.negate(), 1, seen.y.negate())), lain)).toVar() as unknown as V3, span = max(length(dFdx(at)), length(dFdy(at))).toVar() as unknown as F;
  return {
    at, far, span, noise: lookedUp(pictures, at, span), pictures,
    up: lie.w.sub(base).toVar() as unknown as F, eye: cameraPosition.y.sub(lie.w).toVar() as unknown as F, normal, steep: normal.xz.length().div(normal.y.max(0.05)).toVar() as unknown as F, hollow: seen.w.mul(lain).toVar() as unknown as F, wood: mix(attribute<'float'>('wood', 'float'), seen.z, lain) as unknown as F, lie: lie.xy as unknown as V2, whole: whole as unknown as F,
  };
}

type Four = readonly [number, number, number, number];
/** From 0 where a value passes the first of two to 1 where it passes the second. */
const past = ([begins, whole]: readonly [number, number], value: Node): F => smoothstep(begins, whole, value as F) as unknown as F;
/** One of the colors of `countryLooks.ts`. */
const rgb = (c: readonly [number, number, number]): V3 => vec3(...c) as unknown as V3;
/** Up to four noises as `view.noise` gives them, by metres and seed, looked up only where something `shows` that needs them. */
const where = (shows: Node, { at, span, pictures }: Pick<CountryView, 'at' | 'span' | 'pictures'>, metres: Four, seeds: Four): Node<'vec4'> => Fn(() => {
  const found = vec4(0).toVar();
  If((shows as F).greaterThan(0), () => { const of = lookedUp(pictures, at, span); found.assign(vec4(...metres.map((m, k) => of(m, seeds[k]!)) as unknown as [F, F, F, F])); });
  return found;
})().toVar() as unknown as Node<'vec4'>;
/** The pattern of such ledges, only looked up where rock `shows`: level along whichever way the slope runs. */
const ledges = (shows: Node, { at, up, span, normal, pictures }: CountryView): F => {
  const covers = max(span, max(dFdx(up).abs(), dFdy(up).abs())).div(LEDGES.high).toVar(), along = (run: F): F => pictures.swells(vec2(run.div(LEDGES.long), up.div(LEDGES.high)), covers).x as unknown as F, east = normal.x.mul(normal.x), south = normal.z.mul(normal.z);
  return Fn(() => { const found = float(-1).toVar(); If((shows as F).greaterThan(0), () => { found.assign(mix(along(at.x as unknown as F), along(at.y as unknown as F), smoothstep(0.36, 0.64, east.div(east.add(south).max(1e-5))))); }); return found; })() as unknown as F;
};
/** How a place lies among ribs, above 0 in the groove between two and below 0 out on one, for ribs of 74 and 23 metres, and the bare pattern of 15 and 5.5 metres for the furrows that rain leaves in rubble and the streaks it leaves on rock. All of them run down the slope. */
const ribs = (shows: Node, { at, up, span, pictures }: CountryView): Node<'vec4'> => Fn(() => {
  const found = vec4(0).toVar();
  If((shows as F).greaterThan(0), () => {
    // Going up, the pattern drifts aside a little, so that no rib runs dead straight.
    const down = (metres: number, seed: number): F => pictures.swells(vec2(at.x.add(up.mul(0.12)).div(metres).add(seed), at.y.add(up.mul(0.08)).div(metres).add(seed * 1.7)), span.div(metres)).x as unknown as F, fades = (metres: number): F => smoothstep(metres * 0.45, metres * 0.12, span) as unknown as F, rib = (metres: number, seed: number): F => down(metres, seed).abs().oneMinus().sub(0.78).mul(fades(metres)) as unknown as F;
    found.assign(vec4(rib(74, 5.3), rib(23, 1.9), down(15, 3.1).mul(fades(15)), down(5.5, 8.7).mul(fades(5.5))));
  });
  return found;
})().toVar() as unknown as Node<'vec4'>;
/** Relief that is too fine for the land's own mesh, `high` metres at a place, as what it adds to the way the ground faces. It is taken from the pixels beside, which tell nothing of a face that is seen from its edge. */
const embossed = ({ at, up, normal }: CountryView, high: F): V3 => {
  const p = vec3(at.x, up, at.y), dx = dFdx(p).toVar(), dy = dFdy(p).toVar(), r = dy.cross(normal).toVar(), s = normal.cross(dx), det = dx.dot(r).toVar(), seen = det.abs().div(max(dx.dot(dx), dy.dot(dy)).max(1e-6));
  return r.mul(dFdx(high)).add(s.mul(dFdy(high))).mul(det.sign()).div(det.abs().max(1e-4)).negate().clamp(-1, 1).mul(past(EDGEWISE, seen)) as unknown as V3;
};


/** Open land that is farmed: fields that run with the land, what grows on them, and the hedges, walls and trees between, which stand up before what lies behind them and throw shadows over it. */
function farmed(view: CountryView, made: Made, plots: Plots, { lies, pictures, toward, treesTo }: { lies: LandLie; pictures: LandPictures; toward: V3; treesTo: number }, near: Ground, slow: F, patch: F): Ground & { sun: F; /** Where a hedge, a wall or a tree stands before the ground. */ stands: F } {
  /** How the rows bend at a place, given what the map adds there. */
  const bending = (moved: Node<'vec4'>): V2 => vec2(moved.z.mul(ux).add(moved.w.mul(uz)), moved.w.mul(ux).sub(moved.z.mul(uz)).add(1)).toVar() as unknown as V2;
  const { at, far, span, normal, hollow } = view, { parting, rows: [ux, uz] } = plots, moved = lies.at(view.lie, 2), on = onPlots(plots, at, moved.xy as unknown as V2).toVar() as unknown as V2, bends = bending(moved), { pick: lot, other, edge, off } = field(on, plots), first = border(parting), [least, most] = BESIDE_HOME[made.fields as 'open'], pick = select(off.lessThan(NEAR_HOME), lot.mul(most - least).add(least), lot).toVar();
  /** Stripes `metres` apart, as sharp as a pixel lets them be, and of the same mean where it does not. */
  const stripes = (metres: number, share: number): F => mix(smoothstep(share + 0.12, share - 0.12, fract(on.y.div(metres)).sub(0.5).abs().mul(2)), float(share), smoothstep(metres * 0.07, metres * 0.26, span)) as unknown as F;
  let crop: Node<'vec4'> = vec4(...CROPS[SOWN[made.fields as 'open'].at(-1)![0]]) as unknown as Node<'vec4'>;
  for (const [what, upTo] of SOWN[made.fields as 'open'].slice(0, -1).reverse()) crop = select(pick.lessThan(upTo), vec4(...CROPS[what]), crop) as unknown as Node<'vec4'>;
  crop = crop.toVar() as unknown as Node<'vec4'>;
  // It grows darker where the ground is hollow and wet, thinner on a knoll, and no two fields of a kind are quite alike.
  const lush = past(SHADES.hollow, hollow).toVar(), worn = slow.mul(SHADES.swells).add(patch.mul(SHADES.patches)).add(other.mul(SHADES.fields)).add(SHADES.least).mul(lush.mul(-SHADES.wet).add(SHADES.dry)).toVar();
  let color = crop.xyz.mul(worn).mul(crop.w.min(0).mul(stripes(...ROWS.swaths).sub(ROWS.swaths[1])).mul(2).add(1)).mul(crop.w.max(0).mul(stripes(...ROWS.wheels)).oneMinus()).toVar() as unknown as V3;
  if (made.fields === 'vines' || made.fields === 'orchard') {
    const spot = vec2(fract(on.div(ROWS.trees)).sub(0.5)).length(), planted = smoothstep(1.6, 2.4, edge).mul(pick.lessThan(SOWN[made.fields][0]![1]).select(float(1), float(0))), leaf = mix(rgb(PLANTED[0]), rgb(PLANTED[1]), other);
    color = mix(color, leaf, (made.fields === 'vines' ? stripes(...ROWS.vines) : mix(past(ROWS.crowns, spot), float(ROWS.cover), smoothstep(1.4, 4, span)).mul(0.9)).mul(planted)) as unknown as V3;
  }
  color = mix(color, vec3(...BORDERS.verge).mul(worn), smoothstep(span.mul(0.5).add(BORDERS.width + 0.6), BORDERS.width - 0.6, edge).mul(0.8)) as unknown as V3;

  /** The way from here to the viewer, on the ground and among the rows. */
  const to = cameraPosition.xz.sub(at).div(far.max(1)).toVar() as unknown as V2, among = (to: V2): V2 => vec2(to.x.mul(ux).add(to.y.mul(uz)), to.y.mul(ux).sub(to.x.mul(uz))).toVar() as unknown as V2, sight = among(to), /** Metres of ground across the pixel, the short way. */ narrow = min(length(dFdx(at)), length(dFdy(at))).toVar();
  /** What a ray over the ground meets first on its way `to` somewhere, rising by `rise` metres on each metre: shares of a hedge or wall and of a tree, and what is needed to paint them. The ground `falls` so far toward x and z, and behind a knoll it falls away under the one to the viewer by `bend`. What that one meets is looked up where it stands: the rows bend on the way there. */
  const met = (to: V2, falls: V2, rise: F, blur: F, bend: F | null) => {
    /** How high that ray is over the ground after so many metres. A knoll falls away under it. */
    const above = (s: Node<'float'>): F => s.mul(bend ? rise.add(bend.mul(s)) : rise) as unknown as F;
    /** After how many metres it is so high. */
    const upTo = (high: Node<'float'>): F => (bend ? high.mul(2).div(rise.add(rise.mul(rise).add(bend.mul(high).mul(4)).sqrt())) : high.div(rise)) as unknown as F;
    /** How the ground falls to the side of that way: a tree beside it stands higher or lower than the place does. */
    const beside = falls.x.mul(to.y).sub(falls.y.mul(to.x)).toVar();
    // The rows bend with the land, and with them the way that is gone among them. A hedge has a width: the ray leaves it on its far side, or through its top before that. So its far side is looked for, as if everything were as wide as the widest.
    const way = bend ? sight : among(to), clears = upTo(float(BORDERS.tall)).toVar(), toLot = vec2(way.x, way.dot(bends)).toVar() as unknown as V2, { x: apart, y: key, z: side } = first(on, toLot).toVar();
    /** The part of a way that leads across that border, and the part along it. */
    const over = (v: Node<'vec2'>): F => mix(v.y, v.x, side) as unknown as F, onward = (v: Node<'vec2'>): F => mix(v.x, v.y, side) as unknown as F;
    let bent = bends as V2, goes = toLot, s = apart.div(over(toLot).abs().max(BORDERS.along)).toVar() as unknown as F, along = onward(on.add(toLot.mul(s))).toVar() as unknown as F;
    if (bend) {
      // Where the ray runs with a hedge, that is looked up where it comes out of its top.
      const near = s.min(clears.mul(past(BORDERS.beside, over(toLot).abs()).mul(BORDERS.reaches).add(1))).toVar(), out = at.length().max(1).toVar(), there = lies.at(view.lie.add(vec2(at.x.mul(to.y).sub(at.y.mul(to.x)), at.dot(to)).mul(near).div(out.mul(out).mul(6))) as unknown as V2, 2), held = onPlots(plots, at.add(to.mul(near)) as unknown as V2, there.xy as unknown as V2).toVar(); bent = bending(there);
      goes = vec2(way.x, way.dot(bent)).toVar() as unknown as V2;
      // From there it is so many metres on to the far side, or back.
      const forth = over(toLot).sign().toVar(), left = apart.sub(over(held.sub(on)).mul(forth)).div(over(goes).mul(forth).max(BORDERS.along)).max(near.mul(-0.7)).toVar();
      s = near.add(left).toVar() as unknown as F; along = onward(held.add(goes.mul(left))).toVar() as unknown as F;
    }
    const run = mix(vec2(1, bent.x.div(bent.y).negate()), vec2(0, bent.y.reciprocal()), side).toVar(), within = run.dot(way).toVar(), across = run.y.mul(way.x).sub(run.x.mul(way.y)).toVar(), cuts = across.abs().max(BORDERS.along).toVar(), crosses = past(BORDERS.beside, across.abs()).toVar();
    const { high, wall, trees } = standsOn(key as unknown as F, along.sub(s.sub(clears).max(0).mul(crosses.oneMinus()).mul(onward(goes))) as unknown as F, parting), wide = high.mul(high).mul(THICK).min(WIDEST).toVar(), less = wide.sub(WIDEST).div(cuts).toVar();
    s = s.add(less).toVar() as unknown as F; along = along.add(less.mul(onward(goes))).toVar() as unknown as F;
    const y = above(s).toVar(), soft = blur.mul(rise).add(0.05).toVar(), edge = soft.add(narrow.mul(0.5).mul(rise).div(cuts)).toVar();
    // Every tree is as wide as seen from here, whichever way its hedge runs, and stands in the middle of that; `within` is how much of the way goes along it.
    const middle = s.sub(wide.div(cuts.max(BORDERS.beside[0]))).toVar(), crowns = trees.map(({ off, size }) => {
      const tall = mix(float(TREES.tall[0]), float(TREES.tall[1]), size).toVar(), aside = off.mul(across), at = vec2(aside.div(mix(float(TREES.wide[0]), float(TREES.wide[1]), size)), above(middle.sub(off.mul(within))).add(aside.mul(beside)).div(tall).sub(TREES.middle).div(TREES.half));
      return vec4(at, tall, select(size.greaterThan(0), at.length(), float(9))).toVar();
    }), crown = select(crowns[0]!.w.lessThan(crowns[1]!.w), crowns[0]!, crowns[1]!).toVar();
    // Where the ray is higher than the hedge on its far side, it has left it through its top, so many metres before that side, if it had come into it by then.
    const behind = s.sub(upTo(high)).max(0).toVar(), into = wide.mul(2).div(cuts).sub(behind).mul(rise).toVar(), kept = bend ? crosses : past(BORDERS.beside, run.y.mul(sight.x).sub(run.x.mul(sight.y)).abs()).toVar();
    return {
      s, y, high, wall, side, toLot, crown, top: behind.mul(rise).div(soft.mul(2)).min(1).toVar(), /** Metres to what is seen of the hedge. */ stop: s.sub(behind).toVar(),
      /** Where its leaves are to be found: on its side, over its top, or on a tree. */
      leaf: select(crown.w.lessThan(1.3).and(kept.greaterThan(0)), vec2(along, y), vec2(along.sub(behind.mul(onward(goes))), y.min(high).add(behind.mul(across.abs())))) as unknown as V2,
      low: smoothstep(edge.negate(), edge, into).mul(smoothstep(edge.negate(), 0, y)).mul(wide.mul(2).div(cuts).mul(rise).add(high).div(edge).min(1)).toVar(), round: (torn: Node<'float'>): F => { const e = soft.div(crown.z.mul(TREES.half)).add(0.06); return smoothstep(e.add(1), e.oneMinus(), crown.w.add(torn)).mul(e.reciprocal().min(1)).mul(kept) as unknown as F; },
    };
  };
  const smooth = normal.xz.div(normal.y.max(0.1)).toVar() as unknown as V2, over = (dir: V2): F => smooth.dot(dir) as unknown as F, down = view.eye.div(far.max(1)), place = vec3(at.x, view.up, at.y), flatly = dFdx(place).cross(dFdy(place)).toVar();
  // What stands there is painted on the triangle that is drawn: by the slope of the smooth land it would lean, and close to a crest it would be drawn out of all proportion. The smooth one counts where it is steeper, or a hedge would be seen once more where the next triangle begins.
  const falls = flatly.xz.mul(flatly.y.sign()).div(flatly.y.abs().max(1e-6)).toVar() as unknown as V2, even = down.add(over(to)).toVar(), rise = max(even, down.add(falls.dot(to))).clamp(0.015, 60).toVar() as unknown as F, seen = met(to, falls, rise, span.mul(0.55) as unknown as F, hollow.negate().max(0).mul(BORDERS.bends).div(at.length().max(1)).toVar() as unknown as F);
  const leaves = pictures.clumps(seen.leaf.div(1.15 * 24) as unknown as V2), out = at.add(to.mul(seen.s)).length().toVar(), clear = past(BORDERS.flat, even.mul(far.div(BORDERS.sure).min(1))).toVar(), reached = (s: Node<'float'>): F => smoothstep(1, 0.72, s.div(far.mul(BORDERS.reach[1]).add(BORDERS.reach[0]))).mul(clear) as unknown as F, tree = seen.round(leaves.z.mul(-0.5).add(0.22)).mul(smoothstep(treesTo - 40, treesTo - 25, out)).mul(reached(seen.s)).toVar(), stands = max(seen.low.mul(reached(seen.stop)).mul(past(BORDERS.from, out)), tree).toVar();
  const up = seen.y.div(seen.high.max(0.5)).clamp(0, 1).toVar(), light = mix(mix(float(BORDERS.foot), float(1), up), past(TREES.lit, seen.crown.y).mul(TREES.light[1]).add(TREES.light[0]), tree).mul(leaves.z.mul(BORDERS.tones[1]).add(BORDERS.tones[0])), green = mix(vec3(...BORDERS.leaf), vec3(...BORDERS.leaves), leaves.w.mul(0.6).add(other.mul(0.4)));
  // Its face looks at whoever sees it, and bends back toward its top, which looks up.
  const [px, pz] = [ux, uz], face = mix(vec2(-pz, px).mul(seen.toLot.y.sign()), vec2(px, pz).mul(seen.toLot.x.sign()), seen.side).mul(max(seen.top.oneMinus(), tree)), aside = vec2(to.y, to.x.negate()).mul(seen.crown.x).mul(tree).negate(), faces = normalize(vec3(face.x.mul(0.8).add(aside.x).add(leaves.x.sub(0.5).mul(1.6)), mix(up.mul(0.7).add(0.25), seen.crown.y.mul(0.8).add(0.35), tree).max(0.12), face.y.mul(0.8).add(aside.y).add(leaves.y.sub(0.5).mul(1.6)))).toVar();
  color = mix(color, mix(green.mul(light), vec3(...BORDERS.stone).mul(up.mul(0.4).add(0.62)).mul(leaves.w.mul(0.4).add(0.8)), seen.wall.mul(tree.oneMinus())), stands) as unknown as V3;
  // The same for a ray to the sun: where it meets something, the ground lies in shadow.
  const flat = toward.xz.length().max(0.02).toVar(), sunward = toward.xz.div(flat).toVar() as unknown as V2, shade = met(sunward, smooth, toward.y.div(flat).add(over(sunward)).max(0.02).toVar() as unknown as F, span.mul(0.6).add(0.4) as unknown as F, null), dark = max(shade.low, shade.round(patch.mul(0.2) as unknown as Node<'float'>).mul(smoothstep(treesTo - 25, treesTo - 15, at.add(sunward.mul(shade.s)).length()))).mul(stands.oneMinus());
  return { color, slope: mix(near.slope, normalWorldGeometry.xz.sub(faces.xz.div(faces.y)), stands) as unknown as V2, hidden: max(near.hidden, stands) as unknown as F, sun: dark.mul(1 - BORDERS.through).oneMinus().toVar() as unknown as F, stands: stands as unknown as F };
}

/** A strip of stones and wet soil along the shore of the country's water, and the bed below it. `level` is over the lot, like `up`; `lies` where no wall stands; on a `soft` shore grass grows down to the water. */
export function onShore(land: Ground, { at, up, span, pictures }: CountryView, level: number, patch: F, lies: F, soft = false): Ground {
  const over = up.sub(level).toVar(), shingle = where(float(3).sub(over), { at, span, pictures }, [2.7, 1.2, 2.7, 1.2], [77, 78, 77, 78]), strand = past(soft ? SHORE.soft : SHORE.strand, over.add(patch.mul(soft ? 0.15 : 0.5)).add(shingle.x.mul(soft ? 0.12 : 0.3))), stones = mix(rgb(SHORE.stones[0]), rgb(SHORE.stones[1]), shingle.y.mul(0.5).add(0.5)), damp = past(SHORE.damp, over), deep = over.negate().max(0).mul(rgb(SHORE.clear).negate()).exp();
  return { color: mix(land.color, stones.mul(damp.mul(0.5).oneMinus()), strand.mul(lies)).mul(deep).add(rgb(SHORE.deep).mul(deep.oneMinus())) as unknown as V3, slope: land.slope.mul(strand.oneMinus()) as unknown as V2, hidden: land.hidden.mul(strand.oneMinus()) as unknown as F };
}

export interface CountryInputs { made: Made; /** Height of its open water over the lot, null without any. */ level: number | null; half: number; pictures: LandPictures; /** How the country lies, and how its fields are parted, null where nobody farms. */ lies: LandLie; plots: Plots | null; /** Where the sun stands. */ toward: V3; /** Where the country begins, 0 on the lot to 1. */ begins: F; /** Up to where woods stand as trees. */ treesTo: number; /** Roads, yards and the river, see `waysPicture`. */ ways: Texture }

/** What lies on the country: farmed land and meadows, scrub and woods, rubble, rock and snow, each where it would lie. The slope of the result is that of what grows, over `normal`. */
export function countryLand(near: Ground, view: CountryView, { made, level, half, pictures, lies, plots, toward, begins, treesTo, ways }: CountryInputs): Ground & { normal: V3; /** Shares of the sun and of the sky that its own relief lets through. */ sun: F; sky: F; /** Where water runs, 0 to 1. */ wet: F; /** Where lamps burn after dark in a town too far off to have houses. */ lit: F; /** Where such a town stands, and how much of it is roofs, null without one. */ town: { stands: F; roofs: F } | null } {
  const { at, far, span, noise, up, steep, hollow } = view, out = at.length().toVar(), { clumps } = pictures, slow = noise(160, 3).toVar(), patch = noise(23, 4).toVar(), dry = made.kind === 'canyon', high = Number.isFinite(made.snow);
  let land: Ground = near, shade = float(1) as unknown as F, grove = float(0) as unknown as F, stands = float(0) as unknown as F, crowned = float(0) as unknown as F;
  const { rock: kind } = made, from = dry ? BARE.canyon : kind === 'granite' || kind === 'basalt' ? BARE.hard : BARE.soft, ribbed = ribs(steep.sub(from - 0.42), view), rim = smoothstep(0, TAMED.rim, view.lie.y).toVar(), craggy = steep.add(noise(31, 71).mul(BARE.swells[0])).add(noise(8, 72).mul(BARE.swells[1])).add(dry ? 0 : ribbed.x.mul(-BARE.ribs[0]).sub(ribbed.y.mul(BARE.ribs[1])).sub(smoothstep(TAMED.home[1], TAMED.home[0], out).mul(TAMED.steeper)).sub(rim.oneMinus().mul(TAMED.none))).toVar(), seen = rockAt(view, kind, pictures, toward, made.kind === 'mountains');
  // It comes to light with an edge that is torn, never through a mist.
  const torn = dry ? null : where(craggy.sub(from - 0.42), view, [9, 2.6, 9, 2.6], [81, 82, 81, 82]), soft = span.mul(0.012).add(0.012), breaks = torn ? smoothstep(float(from + 0.1).sub(soft), float(from + 0.1).add(soft), craggy.add(torn.x.mul(BARE.torn[0])).add(torn.y.mul(BARE.torn[1])).add(seen.tone.sub(0.5).mul(TAMED.torn))).mul(smoothstep(half - 6, half + 6, out)).toVar() : null, soil = breaks ? breaks.mul(0.9).oneMinus() : float(1);
  if (dry) {
    const washed = mix(near.color, near.color.mul(rgb(DESERT.washed)), smoothstep(-0.1, 0.4, slow.add(patch.mul(0.4)))) as unknown as V3, apart = smoothstep(-0.5, 0.45, patch.add(slow)).mul(DESERT.covers[1]).add(DESERT.covers[0]).mul(begins).mul(past(DESERT.steep, steep)).mul(past(DESERT.far, far));
    land = grow({ ...near, color: washed }, clumps, span, { ...GROWN.sage, cover: apart as unknown as F, color: (tone) => mix(rgb(DESERT.sage[0]), rgb(DESERT.sage[1]), tone) as unknown as V3 });
  } else {
    const flat = past(FARMED.steep, steep.add(patch.mul(0.08))).mul(high ? past(FARMED.to, up.add(slow.mul(120))) : float(1)).mul(begins).toVar(), rank = smoothstep(-0.25, 0.4, slow.mul(0.8).add(patch.mul(0.5))).toVar();
    // Open land is darker where the grass stands long, and turns to bracken and straw by the patch.
    const wildGrass = near.color.mul(mix(vec3(1), mix(rgb(WILD.straw), rgb(WILD.long), rank).mul(patch.mul(WILD.patches[0]).add(noise(6, 6).mul(WILD.patches[1])).add(0.98)), begins)).toVar() as unknown as V3;
    land = { ...near, color: wildGrass };
    if (plots) {
      const tilled = farmed(view, made, plots, { lies, pictures, toward, treesTo }, land, slow as unknown as F, patch as unknown as F), there = flat.mul(view.whole).mul(level === null ? float(1) : smoothstep(level + 0.4, level + 1.6, up)).toVar();
      // Where nobody plows any more a hedge or a tree is there as a whole, or not at all.
      const share = mix(there, past(FARMED.whole, there), tilled.stands).toVar();
      land = { color: mix(land.color, tilled.color, share) as unknown as V3, slope: tilled.slope.mul(share) as unknown as V2, hidden: tilled.hidden.mul(share) as unknown as F }; shade = mix(float(1), tilled.sun, there).toVar() as unknown as F;
    }
    // Over the last trees grass is short and yellow.
    if (high) land = { ...land, color: mix(land.color, mix(rgb(ALPINE.yellow), rgb(ALPINE.green), slow.add(patch.mul(0.4)).add(0.5).clamp(0, 1)), past(ALPINE.from, up.add(slow.mul(160)))) as unknown as V3 };
    const wild = flat.oneMinus().mul(begins).toVar();
    land = grow(land, clumps, span, { ...GROWN.tufts, cover: smoothstep(-0.5, 0.3, patch.add(slow)).mul(TUFTS.share).mul(begins).mul(past(TUFTS.to, far)).mul(past(TUFTS.from, far)).mul(past(TUFTS.steep, steep)) as unknown as F, color: (tone) => wildGrass.mul(mix(rgb(TUFTS.tones[0]), rgb(TUFTS.tones[1]), tone)) as unknown as V3 });
    const wood = view.wood.add(patch.mul(WOODED.patches[0])).add(noise(6, 6).mul(WOODED.patches[1])).toVar(), scrub = past(SCRUB.woods, wood).mul(SCRUB.share[0]).add(past(SCRUB.open, patch.add(slow.mul(0.5)).add(hollow.mul(3))).mul(SCRUB.share[1]).mul(wild)).mul(high ? past(SCRUB.to, up) : float(1));
    land = grow(land, clumps, span, { ...GROWN.scrub, cover: scrub.mul(soil).mul(smoothstep(half + 8, half + 40, out)).mul(past(SHRUBS, far)) as unknown as F, color: TREETOPS.broadleaf });
  }
  const paths = texture(ways, at.div(2 * WAYS_REACH).add(0.5)).toVar(), known = smoothstep(WAYS_REACH, WAYS_REACH - 90, max(at.x.abs(), at.y.abs())).toVar(), soften = span.mul(0.7).add(0.35).toVar();
  let lit = float(0) as unknown as F, built: { stands: F; roofs: F } | null = null;
  if (made.kind === 'cityhill') {
    // Past the last houses the roofs of the town lie on the ground, up to where the hills begin.
    const quarter = noise(620, 97).mul(1.5).toVar(), bent = vec2(at.x.add(noise(410, 98).mul(150)).add(at.y.mul(quarter).mul(0.16)), at.y.add(noise(410, 99).mul(150)).sub(at.x.mul(quarter).mul(0.16))).toVar() as unknown as V2, { color, yards } = roofs({ ...view, at: bent }, made.seed, float(0.42) as unknown as F), town = past(TOWN_FROM, out).mul(smoothstep(TOWN_TO[1], TOWN_TO[0], out.add(slow.mul(500)))).mul(smoothstep(-made.drop * TOWN_BELOW[0], -made.drop * TOWN_BELOW[1], up.add(patch.mul(5)))).toVar(), plot = floor(at.div(vec2(...TOWN_LAMPS.lot)));
    land = grow({ ...land, color: mix(land.color, color, town) as unknown as V3 }, clumps, span, { ...GROWN.townTrees, cover: yards.mul(town) as unknown as F, color: TREETOPS.broadleaf });
    lit = town.mul(past(TOWN_LAMPS.above, drawn(plot.x.mul(71).add(plot.y.mul(157))))).mul(past(TOWN_LAMPS.pool, fract(at.div(vec2(...TOWN_LAMPS.lot))).sub(vec2(drawn(plot.x.mul(13).add(plot.y.mul(37))), drawn(plot.x.mul(91).add(plot.y.mul(29)))).mul(0.5).add(0.25)).length())) as unknown as F;
    const upright = farTown(land, pictures, town as unknown as F, far); land = upright;
    lit = mix(lit, upright.lit, upright.stands) as unknown as F; stands = upright.stands; built = upright;
  }
  // Gardens and yards around houses: mown grass, beds and shrubs.
  const tended = where(paths.g.mul(known), view, [5, 9, YARDS.torn, 9], [91, 92, 91, 92]), yard = smoothstep(0.25, 0.65, paths.g.add(tended.x.mul(0.25))).mul(known).toVar();
  const lawn = dry ? mix(rgb(YARDS.sand), rgb(YARDS.earth), smoothstep(-0.2, 0.4, tended.y)) : mix(mix(land.color, rgb(YARDS.mown), YARDS.even), mix(land.color, rgb(YARDS.soil), YARDS.bare), smoothstep(0.3, 0.38, tended.y.add(tended.z.mul(0.34))));
  land = grow({ ...land, color: mix(land.color, lawn, yard) as unknown as V3 }, clumps, span, { ...GROWN.gardens, cover: yard.mul(dry ? YARDS.shrubs.dry : YARDS.shrubs.elsewhere).mul(past(SHRUBS, far)) as unknown as F, color: dry ? TREETOPS.juniper : TREETOPS.broadleaf });
  let furrow = float(0) as unknown as F, lain = float(0) as unknown as F;
  if (dry || high || kind === 'limestone') {
    // Rubble lies below the walls, in the hollows that funnel it. A bank beside a home is made of earth, however steep. Harder beds show through it as ledges, and blocks as large as sheds have come down on it.
    const scree = smoothstep(from - RUBBLE.less[0], from - RUBBLE.less[1], craggy).mul(begins).mul(dry ? float(1) : past(RUBBLE.hollow, hollow.add(patch.mul(0.03)))).mul(high ? past(RUBBLE.high, up.add(slow.mul(200))) : float(dry ? RUBBLE.share.canyon : RUBBLE.share.elsewhere)).toVar();
    // On green slopes it breaks through the turf in patches with torn edges, never as a mist of stone.
    const lies = dry ? scree : past(RUBBLE.shows, scree.add(torn!.xy.dot(vec2(...RUBBLE.torn)))).toVar(), stones = rockColor(kind, seen.tone.mul(0.5).add(noise(2.1, 73).mul(smoothstep(2.4, 0.5, span)).mul(0.12)).add(patch.mul(0.1)).add(dry ? RUBBLE.pale.canyon : RUBBLE.pale.elsewhere));
    // Rain has run down it in furrows, side by side.
    furrow = ribbed.z.abs().mul(-FURROWS.of[0]).sub(ribbed.w.abs().mul(FURROWS.of[1])).add(0.4).toVar() as unknown as F; lain = lies as unknown as F;
    land = grow({ color: mix(land.color, stones.mul(furrow.mul(-FURROWS.dark).add(0.97)), lies.mul(land.hidden.mul(RUBBLE.kept).oneMinus())) as unknown as V3, slope: land.slope, hidden: land.hidden }, clumps, span, { ...GROWN.blocks, cover: lies.mul(smoothstep(from - BLOCKS.less[0], from - BLOCKS.less[1], craggy).mul(BLOCKS.share[1]).add(BLOCKS.share[0])).mul(smoothstep(0, 0.35, patch.add(0.25))) as unknown as F, color: (tone) => rockColor(kind, tone.mul(0.4).add(dry ? BLOCKS.tone.canyon : BLOCKS.tone.elsewhere)) });
  }
  if (made.woods > 0 && dry) {
    // Junipers keep apart from each other: every one looks for its own water.
    land = grow(land, clumps, span, { ...GROWN.junipers, cover: past(JUNIPERS.woods, view.wood.add(patch.mul(0.2))).mul(JUNIPERS.share).mul(smoothstep(half + 20, half + 70, out)) as unknown as F, color: TREETOPS.juniper });
  } else if (made.woods > 0) {
    // Far out trees have come up along the hollows, where water runs, and in copses.
    const settled = smoothstep(treesTo - 60, treesTo + 90, out).mul(past(high ? COPSES.to.high : COPSES.to.low, up)), groups = noise(57, 101).toVar(), copses = past(COPSES.hollow, hollow).mul(COPSES.gully).add(past(COPSES.groups, groups).mul(COPSES.open)).mul(settled);
    // Their edges run in and out, and on steep ground trees hold on in tongues, with bare tracks between them.
    const leafy = smoothstep(treesTo - 330, treesTo - 60, out).toVar(), strayed = lies.at(view.lie.add(vec2(patch, groups).mul(GROVES.strays / 6).div(out.max(1))) as unknown as V2, 0).z, holds = mix(soil, smoothstep(from + GROVES.steep[1], from + GROVES.steep[0], steep.add(slow.mul(GROVES.tongues[0])).add(groups.mul(GROVES.tongues[1]))), leafy);
    const wood = mix(view.wood, strayed, leafy).add(patch.mul(WOODED.patches[0])).add(noise(6, 6).mul(WOODED.patches[1])).add(copses).toVar(), woods = past(WOODED.shows, wood).mul(holds).toVar() as unknown as F, { needles } = WOODED, stand = past(needles.from, slow.add(patch.mul(needles.patch)).add(high ? up.mul(needles.up) : 0)).toVar(), under = woods.mul(leafy.oneMinus()).toVar(); crowned = under as unknown as F;
    const crowns = (tone: F, conifers: F): V3 => mix(TREETOPS.broadleaf(tone), TREETOPS.conifer(tone), conifers).mul(WOODS_BRIGHT) as unknown as V3;
    const floored = under.mul(land.hidden.mul(FLOOR.shrubs).oneMinus()).toVar();
    land = { color: mix(land.color, mix(rgb(FLOOR.litter), rgb(FLOOR.green), patch.add(noise(6, 6).mul(0.6)).add(0.5).clamp(0, 1)), floored) as unknown as V3, slope: land.slope.mul(floored.oneMinus()) as unknown as V2, hidden: max(land.hidden, under) as unknown as F };
    grove = woods.mul(leafy).toVar() as unknown as F;
    const wooded = farWoods(land, pictures, grove, stand.mul(high ? needles.high : needles.low) as unknown as F, crowns, far); land = wooded; stands = wooded.stands;
    if (built) built = { stands: built.stands.mul(stands.oneMinus()) as unknown as F, roofs: built.roofs };
  }
  const wall = breaks ? breaks.mul(stands.oneMinus()) : smoothstep(from, from + 0.2, craggy).mul(smoothstep(half - 6, half + 6, out)).toVar();
  // On ledges, which run along the slope, grass and heather hold on.
  const ledge = dry ? float(0) : past(LEDGES.shows, ledges(wall, view).add(patch.mul(0.4))).mul(smoothstep(from + LEDGES.steeper[0], from + LEDGES.steeper[1], craggy)).mul(high ? past(LEDGES.to, up) : float(1));
  let bare = wall.mul(ledge.oneMinus()).toVar() as unknown as F;
  land = { color: mix(land.color, seen.color, bare) as unknown as V3, slope: land.slope.mul(bare.oneMinus()) as unknown as V2, hidden: land.hidden.mul(bare.oneMinus()) as unknown as F };
  // Where hard rock does not stand upright, water has worn it into ribs that run down it, side by side, and has stained it where it runs longest.
  const sloped = dry ? float(0) : bare.mul(past(RIBS.steep, steep)).toVar(), fine = embossed(view, furrow.mul(lain).mul(-FURROWS.deep).sub(ribbed.x.mul(RIBS.high[0]).add(ribbed.y.mul(RIBS.high[1])).mul(sloped)) as unknown as F).mul(max(lain, sloped));
  if (!dry) land = { ...land, color: land.color.mul(ribbed.x.mul(-RIBS.dark[0]).sub(ribbed.y.mul(RIBS.dark[1])).mul(sloped).add(1)).mul(mix(vec3(1), rgb(RUNS.color), past(RUNS.shows, ribbed.z.add(ribbed.w.mul(0.6))).mul(sloped).mul(smoothstep(RUNS.to[1], RUNS.to[0], far)))) as unknown as V3 };
  if (high) {
    // Snow lies where it is not too steep, on the ledges of a wall as on a slope, deeper in the hollows and on the side away from the sun. Downward it breaks up into patches; what grows stands out of it.
    const drift = where(up.sub(made.snow - 900), view, [47, 14, 120, 4.5], [75, 76, 79, 80]), wide = Math.min(1, made.rise / SNOW.rise), line = up.sub(made.snow).add(slow.mul(SNOW.strays.swells).add(drift.x.mul(SNOW.strays.drifts)).add(hollow.mul(SNOW.strays.hollow)).add(view.normal.z.mul(-SNOW.strays.sunward)).mul(wide)).toVar();
    const faced = rockNormal(view.normal, seen.lean, bare), sheer = mix(steep, faced.xz.length().div(faced.y.max(0.05)), SNOW.ledges), holds = smoothstep(SNOW.sheer, SNOW.gentle, sheer.add(drift.y.mul(0.22)).add(drift.z.mul(0.4)).sub(hollow.mul(1.6)).sub(smoothstep(0, 900, line).mul(0.45)));
    const soft = smoothstep(0.8, 9, span).mul(0.34).add(0.09).toVar(), lies = smoothstep(float(0.5).sub(soft), float(0.5).add(soft), smoothstep(SNOW.closes[0] * wide, SNOW.closes[1] * wide, line).mul(holds).mul(1.3).add(drift.y.mul(0.32)).add(drift.w.mul(0.2)).sub(0.04)).mul(land.hidden.mul(SNOW.stands).oneMinus()).toVar();
    land = { color: mix(land.color, rgb(SNOW.color), lies) as unknown as V3, slope: land.slope.mul(lies.oneMinus()) as unknown as V2, hidden: land.hidden.mul(lies.oneMinus()) as unknown as F };
    bare = bare.mul(lies.mul(0.7).oneMinus()).toVar() as unknown as F;
  }
  if (level !== null) land = onShore(land, view, level, patch as unknown as F, wall.oneMinus() as unknown as F, made.shore === 'grass');
  // Roads lie over all of it, pale with dust, and the river in its bed of stones.
  // One that is narrower than a pixel is as faint as that makes it, and trees hide it.
  const beside = paths.r.mul(WAYS_SCALE).sub(ROAD_HALF).toVar(), road = smoothstep(soften, soften.negate(), beside).mul(known).mul(soften.reciprocal().mul(ROAD_HALF * 1.7).min(1)).mul(grove.mul(ROADS.hidden).oneMinus()).toVar(), verge = past(ROADS.beside, beside).mul(known).mul(grove.oneMinus()).mul(ROADS.kept), away = paths.b.mul(WAYS_SCALE).toVar(), runs = made.water === 'river' && made.kind !== 'plain' && made.kind !== 'bluff', width = dry ? RIVER.half.canyon : RIVER.half.elsewhere;
  let color = mix(mix(land.color, rgb(dry ? ROADS.sand : ROADS.verge), verge), rgb(made.settled === 'town' ? ROADS.paved : dry ? ROADS.dust : ROADS.gravel), road) as unknown as V3, wet = float(0) as unknown as F;
  if (runs) {
    const edge = where(float(31.5).sub(away).mul(known), view, [19, 5, 31, 1.6], [93, 94, 96, 95]), bank = away.add(edge.x.mul(5)).add(edge.y.mul(1.6)).toVar(), low = past(BANKS.steep, steep).mul(known).toVar();
    wet = smoothstep(float(width).add(soften), float(width).sub(soften), bank).mul(low).mul(road.oneMinus()).toVar() as unknown as F;
    color = mix(mix(color, mix(rgb(BANKS.gravel), rgb(dry ? BANKS.dust : BANKS.bright), edge.w.add(0.5)), smoothstep(width + BANKS.to[0], width + BANKS.to[1], bank.add(edge.z.mul(dry ? BANKS.strays.canyon : BANKS.strays.elsewhere)).add(dry ? 0 : 2.5)).mul(low).mul(BANKS.share)), rgb(dry ? RIVER.water.canyon : RIVER.water.elsewhere), wet) as unknown as V3;
  }
  const covered = max(road, wet).oneMinus();
  return { color, slope: land.slope.mul(covered) as unknown as V2, hidden: land.hidden.mul(covered) as unknown as F, normal: normalize(mix(rockNormal(normalize(view.normal.add(fine)) as unknown as V3, seen.lean, bare), vec3(0, 1, 0), wet)) as unknown as V3, sun: mix(shade, seen.lit, bare) as unknown as F, sky: mix(crowned.mul(FLOOR.closed).oneMinus(), seen.open, bare) as unknown as F, wet, lit, town: built };
}
