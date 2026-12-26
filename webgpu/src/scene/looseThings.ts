import type { BatchKind } from './geometry/MeshBuilder';
import type { PackedBatch } from './plan';
import { FINISH_BITS, WALL_SIDE } from './walls';

/** What is no longer than this counts as one thing, like a car, a bench or a flight of steps; a fence or a garden wall may end anywhere. */
export const LARGEST = 6.5;
/** What is no higher lies on the ground like paving and ends with it, unless it is as small as the tread of a stair and belongs to something. At so many of its corners a body is held against the ground, and this share of them may be off it, as where a path meets the hole under some steps. */
const FLAT = 0.12, TREAD = 2.2, LOOKS = 24, OFF = 0.2;
/** Metres by which the parts of a thing have to reach into each other, and up to which a slab over something lies on it. */
const TOUCH = 0.02, ON = 0.06;
/** What is no longer than this goes with whatever it is fixed to, up to so many metres off: a number plate, a lamp, a handle. */
const FITTING = 2.2, NEAR = 0.04;
/** Metres that snow lies at least over the foot of the thing whose snow it is. What lies lower lies on the ground around it. */
const OVER_FOOT = 0.05;
/** Metres over the ground, or under it, up to which the foot of something may be that stands or lies on it. */
export const FOOT = 0.2;

/** Something that stands on the ground: how far it reaches, and its triangles by the index buffer they are in, as places in there. */
export interface Thing { x0: number; z0: number; x1: number; z1: number; triangles: Map<number, number[]> }
interface Body { min: [number, number, number]; max: [number, number, number]; triangles: Map<number, number[]>; snow: boolean }
type Source = Pick<PackedBatch, 'positions' | 'normals' | 'indices'> & { kind?: BatchKind };

/** Everything within an area that is part of no wall and no roof, in bodies whose triangles share corners. */
function bodiesOf(batches: readonly (Source | null)[], within: (x: number, z: number) => boolean): Body[] {
  const corners = new Map<string, number>(), up: number[] = [], top = (v: number): number => { while (up[v]! !== v) v = up[v] = up[up[v]!]!; return v; }, found: [batch: number, at: number, corner: number][] = [];
  batches.forEach((batch, b) => {
    if (!batch) return;
    const { positions: p, normals: n, indices } = batch, own = new Map<number, number>(), snow = batch.kind === 'snow';
    const corner = (v: number): number => {
      let known = own.get(v);
      if (known === undefined) {
        // Snow lies so close on things that its corners would pass for theirs.
        const key = `${snow ? '*' : ''}${Math.round(p[v * 3]! * 100)},${Math.round(p[v * 3 + 1]! * 100)},${Math.round(p[v * 3 + 2]! * 100)}`;
        known = corners.get(key);
        if (known === undefined) { known = up.length; up.push(known); corners.set(key, known); }
        own.set(v, known);
      }
      return known;
    };
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i]!, c = indices[i + 1]!, d = indices[i + 2]!;
      const side = n[a * 4 + 3]! >> FINISH_BITS;
      if (side !== WALL_SIDE.none && !(snow && side === WALL_SIDE.ground) || !within((p[a * 3]! + p[c * 3]! + p[d * 3]!) / 3, (p[a * 3 + 2]! + p[c * 3 + 2]! + p[d * 3 + 2]!) / 3)) continue;
      const first = top(corner(a));
      for (const v of [c, d]) { const other = top(corner(v)); if (other !== first) up[other] = first; }
      found.push([b, i, first]);
    }
  });
  const bodies = new Map<number, Body>();
  for (const [b, i, first] of found) {
    const { positions: p, indices } = batches[b]!, key = top(first);
    let body = bodies.get(key);
    if (!body) bodies.set(key, body = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], triangles: new Map(), snow: batches[b]!.kind === 'snow' });
    for (let k = 0; k < 3; k++) for (let axis = 0; axis < 3; axis++) { const v = p[indices[i + k]! * 3 + axis]!; if (v < body.min[axis]!) body.min[axis] = v; if (v > body.max[axis]!) body.max[axis] = v; }
    const own = body.triangles.get(b);
    if (own) own.push(i); else body.triangles.set(b, [i]);
  }
  return [...bodies.values()];
}

/**
 * Finds the things that stand within an area. `within`: whether a place belongs to it. A thing is made of parts that share corners or reach into each other, whatever they are made
 * of, and the snow on it goes with it. `ground`: the height of the land, where it is not level: a path that runs down a slope lies on it like any other.
 */
export function thingsIn(batches: readonly (Source | null)[], within: (x: number, z: number) => boolean, ground?: (x: number, z: number) => number): Thing[] {
  const bodies = bodiesOf(batches, within);
  const lying = ({ triangles }: Body): boolean => {
    let looks = 0, off = 0;
    for (const [b, own] of triangles) { const { positions: p, indices } = batches[b]!, few = Math.ceil(own.length / LOOKS); for (let i = 0; i < own.length; i += few) { const v = indices[own[i]!]! * 3; looks++; if (Math.abs(p[v + 1]! - ground!(p[v]!, p[v + 2]!)) > FLAT) off++; } }
    return off <= looks * OFF;
  };
  // What hangs together over a long way may do so by its paving alone, as the steps in a path do. If not, such as posts with their rails, it is taken one part at a time.
  const things = grouped(bodies.filter((o) => !o.snow && long(o) <= (flat(o) ? TREAD : LARGEST))).flatMap((group) => {
    const all = joined(group), whole = (o: Body): boolean => long(o) <= LARGEST;
    return (whole(all) ? [all] : ground ? grouped(group.filter((o) => !lying(o))).flatMap((rest) => { const part = joined(rest); return whole(part) ? [part] : rest; }) : group).filter((o) => !flat(o));
  });
  for (const coat of bodies) if (coat.snow && long(coat) <= LARGEST) {
    const x = (coat.min[0] + coat.max[0]) / 2, y = coat.min[1], z = (coat.min[2] + coat.max[2]) / 2, size = ({ min, max }: Body): number => (max[0] - min[0]) * (max[2] - min[2]);
    const under = things.filter(({ min, max }) => x > min[0] - NEAR && x < max[0] + NEAR && z > min[2] - NEAR && z < max[2] + NEAR && y > min[1] + OVER_FOOT && y < max[1] + NEAR);
    if (under.length > 0) take(under.reduce((least, o) => (size(o) < size(least) ? o : least)), coat);
  }
  return things.map(({ min, max, triangles }) => ({ x0: min[0], z0: min[2], x1: max[0], z1: max[2], triangles }));
}

/**
 * Tells for each batch which of its triangles belong to something that stands or lies on the ground: paving, steps, a bench, a bicycle, with the snow on them. What only
 * hangs on a wall does not.
 */
export function onGround(batches: readonly Source[], within: (x: number, z: number) => boolean, ground: (x: number, z: number) => number): Uint8Array[] {
  const bodies = bodiesOf(batches, within).sort((a, b) => a.min[0] - b.min[0]), { root, join } = joints(bodies.length), foot = new Map<number, number>();
  bodies.forEach((a, i) => { for (let j = i + 1; j < bodies.length && bodies[j]!.min[0] < a.max[0] + NEAR; j++) { const b = bodies[j]!; if ([1, 2].every((k) => b.min[k]! < a.max[k]! + NEAR && a.min[k]! < b.max[k]! + NEAR)) join(i, j); } });
  bodies.forEach(({ min, max }, i) => { const key = root(i); foot.set(key, Math.min(foot.get(key) ?? Infinity, min[1] - ground((min[0] + max[0]) / 2, (min[2] + max[2]) / 2))); });
  const marks = batches.map(({ indices }) => new Uint8Array(indices.length / 3));
  bodies.forEach(({ triangles }, i) => { if (foot.get(root(i))! < FOOT) for (const [batch, own] of triangles) for (const t of own) marks[batch]![t / 3] = 1; });
  return marks;
}

const long = ({ min, max }: Body): number => Math.max(max[0] - min[0], max[2] - min[2]);
const flat = ({ min, max }: Body): boolean => max[1] - min[1] <= FLAT;

/** Numbers that are joined into groups, and one number for each group. */
function joints(count: number): { root(i: number): number; join(a: number, b: number): void } {
  const of = Array.from({ length: count }, (_, i) => i), root = (i: number): number => { while (of[i]! !== i) i = of[i] = of[of[i]!]!; return i; };
  return { root, join: (a, b) => { of[root(b)] = root(a); } };
}

/** Bodies that belong together: they reach into each other, one lies on the other, as a tread does on its riser, or a small one is fixed to a larger one. */
function grouped(all: readonly Body[]): Body[][] {
  const parts = [...all].sort((a, b) => a.min[0] - b.min[0]), { root, join } = joints(parts.length);
  const lies = (top: Body, foot: Body): boolean => flat(top) && !flat(foot) && top.min[1] > foot.max[1] - TOUCH && top.min[1] < foot.max[1] + ON && top.min[2] <= foot.max[2] && foot.min[2] <= top.max[2];
  parts.forEach((a, i) => {
    for (let j = i + 1; j < parts.length && parts[j]!.min[0] < a.max[0] - TOUCH; j++) { const b = parts[j]!; if ([1, 2].every((k) => b.min[k]! < a.max[k]! - TOUCH && a.min[k]! < b.max[k]! - TOUCH) || lies(a, b) || lies(b, a)) join(i, j); }
  });
  const sizes = new Map<number, Body>();
  parts.forEach((part, i) => { const key = root(i), own = sizes.get(key); sizes.set(key, own ? joined([own, part], false) : part); });
  for (const [key, small] of sizes) {
    if (long(small) > FITTING || flat(small) && long(small) > FITTING / 2) continue;
    let best = -1;
    for (const [other, { min, max }] of sizes) if (other !== key && root(other) !== root(key) && long(sizes.get(other)!) > long(small) && !flat(sizes.get(other)!) && [0, 1, 2].every((k) => small.min[k]! < max[k]! + NEAR && min[k]! < small.max[k]! + NEAR) && (best < 0 || long(sizes.get(other)!) > long(sizes.get(best)!))) best = other;
    if (best >= 0) join(best, key);
  }
  const groups = new Map<number, Body[]>();
  parts.forEach((part, i) => { const key = root(i), group = groups.get(key); if (group) group.push(part); else groups.set(key, [part]); });
  return [...groups.values()];
}

/** Gives a thing the triangles of what lies on it. */
function take({ triangles }: Body, { triangles: more }: Body): void {
  for (const [batch, own] of more) { const into = triangles.get(batch); if (into) for (const i of own) into.push(i); else triangles.set(batch, [...own]); }
}

/** Several bodies as one. Without `all` its triangles stay out, for whoever only wants to know how large it is. */
function joined(group: readonly Body[], whole = true): Body {
  if (group.length === 1) return group[0]!;
  const all: Body = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], triangles: new Map(), snow: false };
  for (const one of group) {
    const { min, max } = one;
    for (let k = 0; k < 3; k++) { all.min[k] = Math.min(all.min[k]!, min[k]!); all.max[k] = Math.max(all.max[k]!, max[k]!); }
    if (whole) take(all, one);
  }
  return all;
}
