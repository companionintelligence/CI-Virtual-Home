import type { Vec3 } from './geometry/MeshBuilder';
import type { Rect } from './schema/HomeSpec';

/** One floor of a home as the views that open it show it; levels that overlap in height count as one, unless they lie half a storey apart side by side, as in a split-level home. */
export interface Storey { name: string; /** Nothing of the home itself: flats of neighbours, a shop, or a landing with hardly anything on it. */ empty?: boolean; /** As `PlanRoom.level` counts them. */ levels: number[]; /** What its file calls each of them; `name` is that of the largest. */ names: string[]; floor: number; /** Underside of its ceilings. */ ceiling: number; /** What it covers, up to the middle of its outside walls. */ outline: Rect[]; /** What its walls carry. */ roofs?: readonly Reach[]; /** Storeys beside it, half a storey lower or higher, by their place in the list. */ beside?: number[] }
/** How far a roof reaches with its gutters, the heights of its eaves and its ridge, and those of its top at `REACH_STEPS + 1` places along x, row after row along z. */
export interface Reach { x0: number; z0: number; x1: number; z1: number; low: number; high: number; tops: number[]; /** Its chimney with the crown: west, north, east and south side. */ stack?: readonly [number, number, number, number] }
export const REACH_STEPS = 16;
/** Height of the roof's top over a place within its reach. */
export function topOf({ x0, z0, x1, z1, tops }: Reach, x: number, z: number): number {
  const u = (x - x0) / (x1 - x0) * REACH_STEPS, v = (z - z0) / (z1 - z0) * REACH_STEPS, i = Math.min(REACH_STEPS - 1, Math.floor(u)), k = Math.min(REACH_STEPS - 1, Math.floor(v)), at = k * (REACH_STEPS + 1) + i, fu = u - i, fv = v - k;
  return (tops[at]! * (1 - fu) + tops[at + 1]! * fu) * (1 - fv) + (tops[at + REACH_STEPS + 1]! * (1 - fu) + tops[at + REACH_STEPS + 2]! * fu) * fv;
}

/** Whose wall a surface is part of: an outside wall by the side it is on, or one between rooms. `within`: hidden inside a wall or a floor. `lid`: a roof or a ceiling. `ground`: no wall at all, but what lies on the ground around. `building`: from here on, one building after the other that stands near the lot, by its place in `HomePlan.neighbours`. */
export const WALL_SIDE = { none: 0, south: 1, east: 2, north: 3, west: 4, partition: 5, within: 6, lid: 7, ground: 8, building: 16 } as const;
/** So many buildings around a lot can make way for an opened home. */
export const BUILDINGS = 64;
/** A vertex keeps its finish in the low seven bits of one number, and above them the wall it is part of. */
export const FINISH_BITS = 7;
export const finishPart = (packed: number): number => packed & (1 << FINISH_BITS) - 1;

/** Directions out of the home, in the order of WALL_SIDE. */
export const OUT = [[0, 1], [1, 0], [0, -1], [-1, 0]] as const;
/** Metres from the line of an outside wall to its inner face and to the panelling on it; and how far out a porch or a balcony still goes with it. */
const DEEP = 0.45, BESIDE = 5;
/** Metres of its height that a wall must share with a storey to be one of its walls. */
const SHARED = 0.5;
/** Metres by which facing a wall's way outweighs being closer to another one. */
const FACING = 0.12;

/** Metres from a point to where the outline ends in each direction of OUT; from outside, metres back to it. */
function away(outline: readonly Rect[], x: number, z: number): { inside: boolean; metres: number[] } {
  const inside = outline.some((r) => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d);
  const metres = OUT.map(([ox, oz]) => {
    // Along the direction and across it.
    const at = ox * x + oz * z, aside = Math.abs(ox) * z + Math.abs(oz) * x, spans = outline.map((r) => { const [a, b] = ox !== 0 ? [r.x * ox, (r.x + r.w) * ox] : [r.z * oz, (r.z + r.d) * oz], [c, d] = ox !== 0 ? [r.z, r.z + r.d] : [r.x, r.x + r.w]; return { from: Math.min(a, b), to: Math.max(a, b), c, d }; });
    if (!inside) return Math.min(Infinity, ...spans.filter((s) => aside >= s.c - 0.3 && aside <= s.d + 0.3 && s.to <= at + 1e-3).map((s) => at - s.to));
    let end = at;
    for (let grown = true; grown;) { grown = false; for (const s of spans) if (aside >= s.c && aside <= s.d && s.from <= end + 0.02 && s.to > end + 1e-6) { end = s.to; grown = true; } }
    return end - at;
  });
  return { inside, metres };
}

/** The storey that something between two heights shares the most with, or the nearest one; -1 where there is none. */
export function storeyAt(storeys: readonly Storey[], low: number, high: number): number {
  const y = (low + high) / 2, shared = (s: Storey): number => { const both = Math.min(high, s.ceiling) - Math.max(low, s.floor); return both > 0 ? both : Math.min(0, -Math.max(s.floor - y, y - s.ceiling)); };
  return storeys.reduce((best, s, i) => (best < 0 || shared(s) > shared(storeys[best]!) + 1e-6 ? i : best), -1);
}

/** The wall that something with this box, facing `normal`, is part of or fixed to. `foot` and `head`: heights between which the whole piece reaches that it belongs to. */
export function wallSide(storeys: readonly Storey[], min: Vec3, max: Vec3, normal: Vec3, foot = min[1], head = max[1]): number {
  const x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, own = storeyAt(storeys, min[1], max[1]);
  if (own < 0) return WALL_SIDE.none;
  // The wall of a hall may reach past the storey beside it and share more height with that one than with its own.
  const also = storeys.flatMap(({ floor, ceiling }, i) => (i !== own && foot < ceiling - SHARED && head > floor + SHARED ? [i] : []));
  // What stands between half storeys is a wall between rooms.
  const whole = (i: number): readonly Rect[] => { const { outline, beside } = storeys[i]!; return beside ? [outline, ...beside.map((k) => storeys[k]!.outline)].flat() : outline; };
  for (const i of [own, ...also]) { const side = sideIn(whole(i), x, z, normal); if (side !== WALL_SIDE.none) return side; }
  return WALL_SIDE.none;
}

function sideIn(outline: readonly Rect[], x: number, z: number, normal: Vec3): number {
  const { inside, metres } = away(outline, x, z), reach = inside ? DEEP : BESIDE;
  let best: number = inside ? WALL_SIDE.partition : WALL_SIDE.none, least = Infinity;
  metres.forEach((far, i) => {
    const cost = far - FACING * Math.abs(OUT[i]![0] * normal[0] + OUT[i]![1] * normal[2]);
    if (far <= reach && cost < least) { least = cost; best = i + 1; }
  });
  return best;
}

/** Metres that floors beside each other lie apart at least where each counts as a storey of its own, and square metres that two may share and still lie beside each other. */
const HALF = 1.2, LAPS = 0.5;
/** Square metres that lie in both of two outlines. */
const common = (p: readonly Rect[], q: readonly Rect[]): number => p.reduce((sum, a) => sum + q.reduce((s, b) => s + Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.z + a.d, b.z + b.d) - Math.max(a.z, b.z)), 0), 0);
/** The storey that one stands on, or the lowest of those that stand on it, by its place in the list; -1 where there is none. */
export const storeyBelow = (storeys: readonly Pick<Storey, 'outline' | 'beside'>[], i: number): number => (storeys.some((s) => s.beside) ? storeys.slice(0, i).findLastIndex((s, j) => !storeys[i]!.beside?.includes(j) && common(s.outline, storeys[i]!.outline) > LAPS) : i - 1);
export function storeyAbove(storeys: readonly Pick<Storey, 'outline' | 'beside'>[], i: number): number {
  for (let j = i + 1; j < storeys.length; j++) if (storeyBelow(storeys, j) === i) return j;
  return -1;
}
/** How many storeys each is lifted where they are taken apart: one more than the one below, or half of one where it lies beside that. The last number is that of the roof. */
export function liftsOf(storeys: readonly Pick<Storey, 'beside'>[]): number[] {
  const out = [0];
  for (let i = 1; i <= storeys.length; i++) out.push(out[i - 1]! + (storeys[i]?.beside?.includes(i - 1) ? 0.5 : 1));
  return out;
}

/** Joins levels that share most of their height, unless they lie half a storey apart beside each other. `levels` from the lowest up. */
export function storeysOf(levels: readonly { name: string; index: number; floor: number; ceiling: number; outline: readonly Rect[] }[]): Storey[] {
  const out: Storey[] = [];
  for (const { name, index, floor, ceiling, outline } of [...levels].sort((p, q) => p.floor - q.floor)) {
    const below = out.at(-1), area = (rects: readonly Rect[]): number => rects.reduce((sum, r) => sum + r.w * r.d, 0);
    if (!below || floor > below.ceiling - 1) { out.push({ name, levels: [index], names: [name], floor, ceiling, outline: [...outline] }); continue; }
    if (floor - below.floor >= HALF && common(outline, below.outline) < LAPS) {
      const own = out.push({ name, levels: [index], names: [name], floor, ceiling, outline: [...outline] }) - 1;
      for (const [i, s] of out.slice(0, own).entries()) if (floor < s.ceiling - 1) { (s.beside ??= []).push(own); (out[own]!.beside ??= []).push(i); }
      continue;
    }
    if (area(outline) > area(below.outline)) below.name = name;
    below.levels.push(index);
    below.names.push(name);
    below.ceiling = Math.max(below.ceiling, ceiling);
    below.outline.push(...outline);
  }
  return out;
}
