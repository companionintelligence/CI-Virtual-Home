import type { Node, Texture } from 'three/webgpu';
import { float, floor, Fn, fract, select, texture, vec2, vec3, mix, smoothstep } from 'three/tsl';
import { drawn, type F, type V2 } from './landNodes';
import { GAPS, GROUP, JOINED, LOOSE, MEETING, NUMBERS, REACH, SIDE, TREE_STEP, UNEVEN, type Parting, type Plots } from './plots';

// How fields are drawn. Where they lie is worked out in plots.ts, which the planning worker asks too, and that has to do without the 3D engine.

/** Where a place lies among the fields: metres along the rows and across them, given what the map adds. */
export const onPlots = ({ rows: [ux, uz] }: Plots, at: V2, moved: V2): V2 => vec2(at.x.mul(ux).add(at.y.mul(uz)), at.y.mul(ux).sub(at.x.mul(uz))).add(moved) as unknown as V2;
/** What the map adds at a place, read straight from it: for painting it into a picture that the land has at hand. */
export const movedAt = (map: Texture, at: V2): Node<'vec4'> => texture(map, at.div(2 * REACH).add(0.5).mul((SIDE - 1) / SIDE).add(0.5 / SIDE) as never) as unknown as Node<'vec4'>;

/** What the nodes below know of a field: its number in the row, the row, how far through them the place lies, their sizes in metres, and how many fields it reaches on to the left and the right. */
const fieldAt = (on: V2, [long, deep]: readonly [number, number]) => {
  const { row: R, pair: P, field: N } = NUMBERS, [wu, bu] = UNEVEN.along, [wv, bv] = UNEVEN.across;
  const v = on.y.div(deep).toVar(), vt = v.mul(wv).add(1.7).toVar(), v1 = v.add(vt.sin().mul(bv)).toVar(), row = floor(v1).toVar(), fv = fract(v1).toVar(), high = float(deep).div(vt.cos().mul(wv * bv).add(1)).toVar();
  const u = on.x.div(long).add(drawn(row.mul(R[0]).add(R[1])).mul(9)).toVar(), ut = u.mul(wu).add(row.mul(1.3)).toVar(), u1 = u.add(ut.sin().mul(bu)).toVar(), col = floor(u1).toVar(), fu = fract(u1).toVar(), wide = float(long).div(ut.cos().mul(wu * bu).add(1)).toVar();
  const odd = col.mod(2).toVar(), pair = col.sub(odd).toVar(), one = select(drawn(pair.mul(P[0]).add(row.mul(P[1])).add(P[2])).lessThan(JOINED), float(1), float(0)).toVar(), left = one.mul(odd).toVar(), right = one.mul(odd.oneMinus()).toVar();
  return { row, col, fu, fv, high, wide, left, right, number: select(one.greaterThan(0.5), pair, col.add(500)).mul(N[0]).add(row.mul(N[1])).add(N[2]) };
};

/** A field: a number of its own, 0 to 1, and another, metres to its nearest border, and those from the field to the middle of the lot. */
export const field = (on: V2, { parting, home }: Plots): { pick: F; other: F; edge: F; off: F } => {
  const { fu, fv, high, wide, left, right, number } = fieldAt(on, parting.size), no = number.toVar(), low = on.sub(vec2(...home)).sub(vec2(fu.add(left).mul(wide), fv.mul(high))), top = low.add(vec2(left.add(right).add(1).mul(wide), high));
  return {
    off: low.max(top.negate()).max(0).length() as unknown as F, pick: drawn(no).toVar() as unknown as F, other: drawn(no.add(1)).toVar() as unknown as F, edge: fu.add(left).min(fu.oneMinus().add(right)).mul(wide).min(fv.min(fv.oneMinus()).mul(high)).toVar() as unknown as F };
};

/** Half as wide as anything on a border may be, and half the width of a hedge or wall for the square of its height. */
export const WIDEST = 1.3, THICK = 0.16;
/** The border that is left behind first going `toward` somewhere, a step along the rows and across them, with all that stands on it: metres across it to its far side if that were as wide as can be, its number, and 1 where it runs across the rows, 0 along them. A hedge or wall comes first where the way begins within it: it may run along with it for longer than up to the next. */
export const borderToward = (parting: Parting): (on: V2, toward: V2) => Node<'vec3'> => Fn(([on, toward]: [V2, V2]) => {
  const { row, col, fu, fv, high, wide, left, right } = fieldAt(on.sub(toward.sign().mul(WIDEST)) as unknown as V2, parting.size), { side: S, end: E, none } = NUMBERS, ahead = toward.greaterThan(vec2(0)), long = parting.size[0], stands = parting.hedge + parting.wall;
  /** The number of the border along the rows at a place on it. */
  const endAt = (row: Node<'float'>, along: Node<'float'>) => row.mul(E[0]).add(floor(along.div(TREE_STEP)).add(0.5).mul(TREE_STEP / (2 * long)).floor().mul(E[1])).add(E[2]);
  const du = select(ahead.x, fu.oneMinus().add(right), fu.add(left)).mul(wide).toVar(), dv = select(ahead.y, fv.oneMinus(), fv).mul(high).toVar(), su = du.div(toward.x.abs().max(1e-4)).toVar(), sv = dv.div(toward.y.abs().max(1e-4)).toVar(), meets = on.x.add(toward.x.sign().mul(du.sub(WIDEST))).toVar();
  const low = drawn(endAt(row, meets)).lessThan(stands), top = drawn(endAt(row.add(1), meets)).lessThan(stands), own = select(ahead.x, col.add(1).add(right), col.sub(left)).mul(S[0]).add(row.mul(S[1])).add(S[2]).toVar(), [no, one, both] = MEETING;
  const side = select(drawn(own.add(6)).lessThan(select(low.and(top), float(both), select(low.or(top), float(one), float(no)))), own, float(none)).toVar(), end = endAt(select(ahead.y, row.add(1), row), on.x.add(toward.x.mul(sv))).toVar();
  const outside = (key: Node<'float'>, across: Node<'float'>): F => { const who = drawn(key).toVar(); return select(across.sub(WIDEST).abs().lessThan(select(who.lessThan(parting.hedge), float(HEDGE * HEDGE * THICK), select(who.lessThan(stands), float(WALL * WALL * THICK), float(-1)))), float(0), float(1e5)) as unknown as F; };
  const first = su.add(outside(side, du)).lessThan(sv.add(outside(end, dv))).toVar();
  return vec3(select(first, du, dv), select(first, side, end), select(first, float(1), float(0)));
}) as unknown as (on: V2, toward: V2) => Node<'vec3'>;

/** What stands on a border at a place along it: metres that a hedge or a wall is high, 1 where it is a wall, and the two nearest trees, by metres to the middle of each and how large it is, 0 without any. */
export const standsOn = (key: F, along: F, { hedge, wall, lined, close, seldom }: Parting): { high: F; wall: F; trees: [{ off: F; size: F }, { off: F; size: F }] } => {
  const { tree: T, group: G } = NUMBERS, who = drawn(key).toVar(), at = along.div(TREE_STEP).toVar(), m = floor(at).toVar(), hedged = who.lessThan(hedge).toVar(), walled = who.lessThan(hedge + wall).and(hedged.not()), share = select(hedged, select(drawn(key.add(1)).lessThan(lined), float(close), float(seldom)), float(0)).toVar();
  const tree = (m: Node<'float'>): { off: F; size: F } => {
    const no = m.mul(T[0]).add(key.mul(T[1])).toVar(), there = drawn(no).lessThan(share).and(drawn(floor(m.div(GROUP)).mul(G[0]).add(key.mul(G[1])).add(G[2])).greaterThanEqual(GAPS)), size = drawn(no.add(2));
    return { off: at.sub(m).sub(0.5).sub(drawn(no.add(1)).sub(0.5).mul(LOOSE)).mul(TREE_STEP).toVar() as unknown as F, size: select(there, size.mul(size).add(0.02), float(0)).toVar() as unknown as F };
  };
  /** Bushes along a hedge, so many metres of it to each, -0.5 to 0.5. */
  const bushes = (metres: number, no: number): Node<'float'> => { const { bush: B } = NUMBERS, u = along.div(metres).toVar(), i = floor(u).toVar(), f = u.sub(i), own = key.mul(B[1]).add(no), size = (i: Node<'float'>): F => drawn(i.mul(B[0]).add(own)); return mix(size(i), size(i.add(1)), f.mul(f).mul(f.mul(-2).add(3))).sub(0.5); };
  const wild = smoothstep(GROWTH.wild[0], GROWTH.wild[1], drawn(key.add(4))).toVar(), grown = GROWTH.metres.map((metres, k) => bushes(metres, k * 37).mul(mix(float(GROWTH.kept[k]!), float(GROWTH.left[k]!), wild))).reduce((sum, one) => sum.add(one));
  return {
    high: select(hedged, grown.add(1).mul(HEDGE), select(walled, float(WALL), float(0))).toVar() as unknown as F, wall: select(walled, float(1), float(0)).toVar() as unknown as F,
    trees: [tree(m), tree(m.add(select(at.sub(m).greaterThan(0.5), float(1), float(-1))))],
  };
};
/** Metres that a hedge and a wall between fields are high. */
const HEDGE = 2.4, WALL = 1.15;
/** How evenly a hedge grows: metres from one bush to the next, for large ones and small ones, how much each changes its height where it is kept and where it has long been left alone, and between which numbers of its own it goes from the one to the other. */
const GROWTH = { metres: [6.1, 1.7], kept: [0.16, 0.12], left: [0.9, 0.5], wild: [0.3, 0.85] } as const;
