import { METRIC } from '../../../../core/units';
import { MeshBuilder, PART, WHEN, fixedTo, type Aabb, type Part, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { House, HouseLevel, HouseRoom } from '../../../house/context';
import { contains, whoseIs } from '../../../house/context';
import { floorHoles } from '../../../house/stairs';
import { boxOf, flightBox, landingBox, planStairs } from '../../../house/stairs/plan';
import { cased } from '../../../house/shell/doors';
import { trimOf } from '../../../house/shell/joinery';
import { OUTWARD, lengthwise } from '../../../house/walls';
import { seeded } from '../../../noise';
import type { Rect } from '../../../schema/HomeSpec';
import { OUT, WALL_SIDE, storeysOf, wallSide, type Storey } from '../../../walls';
import type { PieceDef, PlacedItem } from '../../kit';
import { PIECES, placeItem } from '../../registry';
import { Field, added, consensus, markOver, nearest, soFar, solidly, type Stretch } from './probe';

/** An item with its place in the house, as its room lists it. */
export interface Listed extends PlacedItem { at: Vec2; rot?: number; y?: number; dk?: string }
/** An item on its way into the house. */
export interface Job { room: HouseRoom; item: Listed; def: PieceDef; size: Vec3; seed: string; /** Where it goes instead of its listed place. */ instead?: Spot }
/** Something already in the house: where it stands and where it was listed, its real bounds and what it is made of. */
export interface Standing { type: string; seed: string; room: HouseRoom; spot: Spot; listed: Spot; size: Vec3; box: Aabb; /** Its triangles: those that things stand on and run into, and the others, such as leaves and cloth. */ parts: Stretch[]; soft: Stretch[]; /** The wall it leaves with where the home is shown opened. */ part: Part }
/** How a surface takes a thing: its height, and how many of the nine points of its foot rest there. */
export interface Rest { spot: Spot; y: number; held: number }
/** What is behind something on a wall: how far back from its spot, how many ninths of it have wall behind them and how much of its whole surface, how far a rail or anything else there stands out from the wall, and how uneven it is in metres. */
export interface Backing { back: number; covered: number; whole: number; rail: number; uneven: number }

/** A place in plan and the way it faces. `u` runs to its right as seen from in front, `v` out from it. */
export class Spot {
  readonly right: Vec2; readonly ahead: Vec2;
  constructor(readonly at: Vec2, readonly turn: number) { const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); this.right = [c, -s]; this.ahead = [s, c]; }
  to(u: number, v: number): Vec2 { return [this.at[0] + u * this.right[0] + v * this.ahead[0], this.at[1] + u * this.right[1] + v * this.ahead[1]]; }
  moved(u: number, v: number): Spot { return new Spot(this.to(u, v), this.turn); }
  /** Where a point of the plan lies from here. */
  from([x, z]: Vec2): Vec2 { const dx = x - this.at[0], dz = z - this.at[1]; return [dx * this.right[0] + dz * this.right[1], dx * this.ahead[0] + dz * this.ahead[1]]; }
  dir(u: number, v: number): Vec3 { return [u * this.right[0] + v * this.ahead[0], 0, u * this.right[1] + v * this.ahead[1]]; }
  /** The upright box around something `w` by `d` here. */
  box(w: number, d: number, y0: number, y1: number, grow = 0): Aabb {
    const x = (Math.abs(this.right[0]) * w + Math.abs(this.ahead[0]) * d) / 2 + grow, z = (Math.abs(this.right[1]) * w + Math.abs(this.ahead[1]) * d) / 2 + grow;
    return { min: [this.at[0] - x, y0, this.at[1] - z], max: [this.at[0] + x, y1, this.at[1] + z] };
  }
}

const DOWN: Vec3 = [0, -1, 0], UP: Vec3 = [0, 1, 0];
/** Metres across: what is smaller may stand on something higher than the floor. */
const SMALL = 0.62;
/** Metres between the places looked at along the walls of a room. */
const STEP = 0.15;
/** Metres before the first step of a stair and past its last that nothing stands in, and how far a skirting reaches behind a piece and beside it. */
const WAY = 0.6, SKIRTING = 0.035;
/** Metres that a rail along a wall stands out from it at most. */
const RAIL = 0.09;
export const meet = ({ min: p, max: q }: Aabb, { min, max }: Aabb, slack = 0): boolean => p[0] < max[0] - slack && q[0] > min[0] + slack && p[1] < max[1] - slack && q[1] > min[1] + slack && p[2] < max[2] - slack && q[2] > min[2] + slack;
/** Whether an outline reaches over part of the plan. */
const within = ({ min, max }: Aabb, { x, z, w, d }: Rect): boolean => min[0] < x + w && max[0] > x && min[2] < z + d && max[2] > z;
const size = (v: unknown): number | undefined => (typeof v === 'number' && v > 0 ? v : undefined);
/** An item's size with its own overrides, as the registry reads them. */
export const sizeOf = (item: PlacedItem, def: PieceDef): Vec3 => { const r = size(item.r); return [size(item.w) ?? (r ? r * 2 : def.size[0]), size(item.h) ?? def.size[1], size(item.d) ?? (r ? r * 2 : def.size[2])]; };

/** The storeys of a house, for the wall behind something. */
export const storeysIn = (house: House): Storey[] => storeysOf(house.levels.map((l) => ({ name: '', index: l.index, floor: l.floor, ceiling: l.ceiling, outline: l.spec.footprint })));
/** The wall that something between two heights with its back at a spot leaves with where the home is shown opened, by the way it faces; without one, whichever each bit of it lies next to. */
export function wallBehind(storeys: readonly Storey[], { at: [x, z], ahead: [ax, az] }: Spot, y0: number, y1: number): Part {
  const side = wallSide(storeys, [x, y0, z], [x, y1, z], [ax, 0, az]), out = OUT[side - 1];
  if (side === WALL_SIDE.none || side > WALL_SIDE.partition) return PART.wall;
  // Near a corner the outside wall across from it may be closer than the partition it hangs on.
  return fixedTo((out && Math.abs(out[0] * ax + out[1] * az) < 0.5 ? WALL_SIDE.partition : side) as Parameters<typeof fixedTo>[0]);
}

/** How round the things of a neighbor's flat are made. */
const PASSING = 0.72;
/** Metres around a height within which something hangs from what is there, or carries it. */
const TOUCHES = 0.3;
/** What something hung at a height leaves with where the home is shown opened: whatever it hangs from, or indoors, where nothing is right over it, the ceiling. A lamp on its own crook stays. */
export const hungFrom = (house: House, { indoor }: HouseRoom, [x, z]: Vec2, top: number, crook = false): Part => (crook ? PART.loose : markOver(soFar(house.b), [x, top - 0.06, z], TOUCHES) ?? (indoor ? PART.lid : PART.loose));
/** What a column leaves with: the outside wall that it stands before or in, like the porch or the balcony it carries. One that stands by itself or in the middle of a room stays. */
function columnOf(house: House, storeys: readonly Storey[], { at: [x, z] }: Spot, foot: number, top: number): Part {
  const side = wallSide(storeys, [x, foot, z], [x, top, z], [0, 0, 0]);
  return side === WALL_SIDE.none || side >= WALL_SIDE.partition || !(markOver(soFar(house.b), [x, top - TOUCHES, z], 2 * TOUCHES) ?? 0) ? PART.loose : fixedTo(side as Parameters<typeof fixedTo>[0]);
}

/** Builds an item by itself to see what it is like. */
export function trial({ zone, palette }: HouseRoom, item: Listed, seed: number, quality = 0.4): MeshBuilder {
  const b = new MeshBuilder(quality), def = PIECES[item.type]!, [w, h, d] = sizeOf(item, def);
  def.build({ b, zone, w, h, d, item, palette, random: seeded(seed), ceiling: 2.4, paint: (surface, kind) => b.batch(zone, surface, kind), own: (finish, fallback) => ({ finish, color: item.color ?? fallback }), print: (name, colors, aspect, finish) => b.print(zone, { name, colors, aspect, seed: 1 }, finish), lamp: () => undefined });
  return b;
}

/** A pair of curtains: the middle of its foot on the wall's face, how wide it is, and how much of that each half takes when drawn aside. */
export interface Drape { room: HouseRoom; wall: Spot; w: number; half: number }
/** Finds floors, walls, ceilings and table tops in what is built so far, and puts things there. */
export class Settler {
  readonly standing: Standing[] = [];
  /** Curtains still to be hung, for what is put before them. */
  readonly drapes: Drape[] = [];
  /** Where something lies while the Core is being set up. What stands there otherwise is not drawn then. */
  readonly unpacked: Aabb[] = [];
  /** What the building is made of, seen from a room and from the garden. */
  private readonly indoors: readonly Field[]; private outdoors: readonly Field[] | null = null; private readonly garden: Stretch[];
  private readonly feet = new Map<string, Vec2[]>(); private readonly holes = new Map<HouseLevel, Rect[]>(); private readonly ways = new Map<HouseLevel, Rect[]>(); private readonly doors = new Map<HouseLevel, { from: number; to: number; line: number; long: 0 | 2 }[]>();
  private readonly storeys: readonly Storey[];
  constructor(readonly house: House) {
    this.storeys = storeysIn(house);
    const shell = soFar(house.b), outside = ({ batch }: Stretch): boolean => batch.zone.startsWith('yard-');
    this.indoors = [new Field(shell.filter((s) => !outside(s)), { cell: 0.5, area: this.lot(1.5) })]; this.garden = shell.filter(outside);
  }

  /** The house and so many metres around it. */
  private lot(by: number): Rect { const { x, z, w, d } = this.house.footprint; return { x: x - by, z: z - by, w: w + 2 * by, d: d + 2 * by }; }
  private all(): readonly Field[] { return this.outdoors ??= [...this.indoors, new Field(this.garden, { cell: 0.5, area: this.lot(5) })]; }
  /** The building. Indoors the garden does not count, however far its beds and lawns reach in. */
  private building({ indoor }: HouseRoom): readonly Field[] { return indoor ? this.indoors : this.all(); }
  /** The building and what stands in a box. */
  private around(room: HouseRoom, box: Aabb, leaves = false): readonly Field[] {
    const parts: Stretch[] = [];
    for (const s of this.standing) if (meet(s.box, box)) parts.push(...s.parts, ...(leaves ? s.soft : []));
    return parts.length > 0 ? [...this.building(room), new Field(parts, { box })] : this.building(room);
  }

  /** What a small thing at a height leaves with: the shelf on a wall that it stands on, or the wall itself where the building carries it, as a sill or a mantelpiece does. */
  private carriedBy({ level, floor }: HouseRoom, { at: [x, z] }: Spot, base: number): Part {
    const under = this.standing.filter(({ room, box: { min, max } }) => room.level === level && x > min[0] && x < max[0] && z > min[2] && z < max[2] && base > min[1] && base < max[1] + 0.02);
    return under.length > 0 ? under.reduce<Part>((part, o) => (part === PART.loose ? part : o.part), under[0]!.part) : base > floor + 0.25 ? PART.wall : PART.loose;
  }

  /** Builds an item with its base at `base` and remembers it. `hung`: it is on the wall behind it, whatever its kind. */
  put(room: HouseRoom, item: Listed, spot: Spot, base: number, seed: string, ceiling = room.ceiling, hung = false): Standing | null {
    const { b, luminaires, items } = this.house, def = PIECES[item.type];
    if (!def) { this.house.problem(`furniture: nothing builds "${item.type}"`); return null; }
    const raise = def.mount === 'ceiling' ? 0 : typeof item.y === 'number' ? item.y : def.mount === 'wall' ? def.mountY ?? 1.2 : 0, floor = base - raise;
    const [w, h, d] = sizeOf(item, def), wall = wallBehind(this.storeys, spot.moved(0, -d / 2), base, base + h), part = hung || def.mount === 'wall' ? wall : def.mount === 'ceiling' ? hungFrom(this.house, room, spot.at, ceiling, item.crook !== undefined) : item.type === 'column' ? columnOf(this.house, this.storeys, spot, base, base + h) : def.mount === 'front' ? this.carriedBy(room, spot.moved(0, -d / 2 - 0.02), base) : def.mount === 'top' || Math.max(w, d) < SMALL ? this.carriedBy(room, spot, base) : PART.loose;
    const { when, part: outer } = b;
    if (when === WHEN.always && this.unpacked.length > 0) { const own = spot.box(w, d, base, base + h); if (this.unpacked.some((o) => meet(o, own))) b.when = WHEN.after; }
    let broken: string | null = null;
    // A neighbor's flat is looked into and walked through, but nobody stops at its things.
    const all = added(b, () => b.roughly(whoseIs(room.spec) === 'others' ? PASSING : 1, () => {
      try { placeItem({ b, zone: room.zone, level: room.level.id, item, at: spot.at, floor, turn: spot.turn, palette: room.palette, ceiling: ceiling - floor, seed, luminaires, items, wall, part }); } catch (error) { broken = error instanceof Error ? error.message : String(error); }
    }));
    b.when = when;
    // One thing with a wrong option goes without the rest of the furniture going with it.
    if (broken !== null) {
      b.part = outer;
      this.house.problem(`furniture: "${item.type}" at ${spot.at.map((v) => v.toFixed(1)).join(', ')} in ${room.name} cannot be built: ${broken}`);
      for (const { batch: { indices }, from, to } of all) indices.fill(indices[from]!, from, to);
      b.untidy = true;
      return null;
    }
    const parts = all.filter(solidly);
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (const { batch: { positions: q, indices }, from, to } of parts) for (let i = from; i < to; i++) {
      const o = indices[i]! * 3, x = q[o]!, y = q[o + 1]!, z = q[o + 2]!;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      if (z < z0) z0 = z;
      if (z > z1) z1 = z;
    }
    const placed: Standing = { type: item.type, seed, room, spot, listed: new Spot(item.at, item.rot ?? spot.turn), size: [w, h, d], box: { min: [x0, y0, z0], max: [x1, y1, z1] }, parts, soft: all.filter((p) => !solidly(p)), part };
    this.standing.push(placed);
    return placed;
  }

  /** Takes away something that stands on a top, as if it had never been set down. */
  remove(it: Standing): void {
    const { b: { colliders, occluders, marks }, items } = this.house, own = ({ min, max }: Aabb): boolean => [0, 1, 2].every((k) => min[k]! > it.box.min[k]! - 0.01 && max[k]! < it.box.max[k]! + 0.01), at = items.findLastIndex((i) => i.type === it.type && i.at[0] === it.spot.at[0] && i.at[2] === it.spot.at[1]);
    this.standing.splice(this.standing.indexOf(it), 1);
    if (at >= 0) items.splice(at, 1);
    for (let i = marks.length - 1; i >= 0; i--) if (own({ min: marks[i]!.at, max: marks[i]!.at })) marks.splice(i, 1);
    for (const list of [colliders, occluders]) for (let i = list.length - 1; i >= 0; i--) if (own(list[i]!)) list.splice(i, 1);
    // Others are known by where their triangles lie in a batch, so these stay there without a size until everything is in place.
    for (const { batch: { indices }, from, to } of [...it.parts, ...it.soft]) indices.fill(indices[from]!, from, to);
    this.house.b.untidy = true;
  }
  /** Height of the building's floor under an outline, the one nearest `wanted`. */
  floorUnder(room: HouseRoom, spot: Spot, w: number, d: number, wanted: number): number | null {
    const up = 0.6, solid = this.building(room), heights: number[] = [];
    for (const [u, v] of [[0, 0], [0.35, 0.35], [-0.35, 0.35], [0.35, -0.35], [-0.35, -0.35]] as const) { const [x, z] = spot.to(u * w, v * d), away = nearest(solid, x, wanted + up, z, DOWN, up + 0.7); if (away < Infinity) heights.push(wanted + up - away); }
    return consensus(heights, 0.015, wanted)?.value ?? null;
  }
  /** The floor under an outline or, outdoors where none was built, the open ground not far below it. */
  groundUnder(room: HouseRoom, spot: Spot, w: number, d: number, wanted: number): number {
    const land = this.house.landAt(...spot.at);
    return this.floorUnder(room, spot, w, d, wanted) ?? (!room.indoor && Math.abs(wanted - land) < 1 ? land : wanted);
  }
  /** Whether part of the building, or with `all` of anything that stands there, reaches into something `w` by `d` between two heights. */
  struck(room: HouseRoom, spot: Spot, w: number, d: number, y0: number, y1: number, all = false): boolean {
    const box = spot.box(w, d, y0, y1), h0 = w / 2, h1 = (y1 - y0) / 2, h2 = d / 2, middle = (y0 + y1) / 2, { at: [x, z], right: [rx, rz], ahead: [ax, az] } = spot;
    // Each corner as seen from the middle of the box.
    let a0 = 0, a1 = 0, a2 = 0, b0 = 0, b1 = 0, b2 = 0, c0 = 0, c1 = 0, c2 = 0;
    /** Whether box and triangle lie apart along a direction. */
    const apart = (n0: number, n1: number, n2: number): boolean => { const reach = Math.abs(n0) * h0 + Math.abs(n1) * h1 + Math.abs(n2) * h2, p = n0 * a0 + n1 * a1 + n2 * a2, q = n0 * b0 + n1 * b1 + n2 * b2, r = n0 * c0 + n1 * c1 + n2 * c2; return (p > reach && q > reach && r > reach) || (p < -reach && q < -reach && r < -reach); };
    /** The same along what lies across an edge of the triangle and one of the box. */
    const parted = (e0: number, e1: number, e2: number): boolean => apart(0, -e2, e1) || apart(e2, 0, -e0) || apart(-e1, e0, 0);
    const met = (o: number, t: Float32Array): boolean => {
      const px = t[o]! - x, pz = t[o + 2]! - z, qx = t[o + 3]! - x, qz = t[o + 5]! - z, sx = t[o + 6]! - x, sz = t[o + 8]! - z;
      a0 = px * rx + pz * rz; b0 = qx * rx + qz * rz; c0 = sx * rx + sz * rz;
      if ((a0 > h0 && b0 > h0 && c0 > h0) || (a0 < -h0 && b0 < -h0 && c0 < -h0)) return false;
      a1 = t[o + 1]! - middle; b1 = t[o + 4]! - middle; c1 = t[o + 7]! - middle;
      if ((a1 > h1 && b1 > h1 && c1 > h1) || (a1 < -h1 && b1 < -h1 && c1 < -h1)) return false;
      a2 = px * ax + pz * az; b2 = qx * ax + qz * az; c2 = sx * ax + sz * az;
      if ((a2 > h2 && b2 > h2 && c2 > h2) || (a2 < -h2 && b2 < -h2 && c2 < -h2)) return false;
      const e0 = b0 - a0, e1 = b1 - a1, e2 = b2 - a2, f0 = c0 - b0, f1 = c1 - b1, f2 = c2 - b2;
      return !apart(e1 * f2 - e2 * f1, e2 * f0 - e0 * f2, e0 * f1 - e1 * f0) && !parted(e0, e1, e2) && !parted(f0, f1, f2) && !parted(a0 - c0, a1 - c1, a2 - c2);
    };
    return (all ? this.around(room, box) : this.building(room)).some((field) => field.some(box, met));
  }
  /** Whether an outline reaches over an opening in its storey's floor, where a stair or its landing may lie at the same height. */
  overHole({ level }: HouseRoom, spot: Spot, w: number, d: number): boolean {
    let holes = this.holes.get(level);
    if (!holes) this.holes.set(level, holes = floorHoles(this.house, level));
    const box = spot.box(w, d, 0, 0, -0.02);
    return holes.some((o) => within(box, o));
  }
  /** Whether an outline reaches into the way onto a stair or off it. */
  hinders({ level }: HouseRoom, spot: Spot, w: number, d: number): boolean {
    let ways = this.ways.get(level);
    if (!ways) this.ways.set(level, ways = planStairs(this.house).flatMap(({ from, to, foot, head }) => [...(from === level ? [boxOf(foot.at, foot.rot, foot.w / 2, -WAY, 0)] : []), ...(to === level ? [boxOf(head.at, head.rot, head.w / 2, 0, WAY)] : [])]));
    const box = spot.box(w, d, 0, 0, -0.06);
    return ways.some((o) => within(box, o));
  }
  /** Share of what is behind something `w` wide between two heights that a window or a glass door takes. */
  glazed({ level }: HouseRoom, spot: Spot, w: number, y0: number, y1: number): number {
    return this.house.holes.reduce((sum, { run: { side, line, level: own }, at, w: wide, sill, head }) => {
      const n = OUTWARD[side], [u, v] = spot.from(lengthwise(side) === 'x' ? [at, line] : [line, at]);
      if (own !== level || n[0] * spot.ahead[0] + n[2] * spot.ahead[1] > -0.9 || v > 0 || v < -1.2) return sum;
      return sum + Math.max(0, Math.min(w, 2 * u + wide) / 2 - Math.max(-w, 2 * u - wide) / 2) * Math.max(0, Math.min(y1, head) - Math.max(y0, sill)) / (w * (y1 - y0));
    }, 0);
  }
  /** Where the windows and doors in the wall behind something begin and end between two heights, with the boards around them and `air` beside those, in metres to its right. */
  framed({ level }: HouseRoom, spot: Spot, y0: number, y1: number, air = 0): Vec2[] {
    const { house } = this, { w: board, head } = trimOf(house).casing, spans: Vec2[] = [];
    /** `side`, `over` and `under`: how far the boards reach past the hole. */
    const add = ([u, v]: Vec2, half: number, foot: number, top: number, side: number, over: number, under: number): void => { if (v < 0.05 && v > -1.2 && y0 < top + over && y1 > foot - under) spans.push([u - half - side - air, u + half + side + air]); };
    for (const hole of house.holes) {
      const { run: { side, line, level: own }, at, w: wide, sill, head: top } = hole, n = OUTWARD[side], boards = cased(house, hole);
      if (own === level && n[0] * spot.ahead[0] + n[2] * spot.ahead[1] < -0.9) add(spot.from(lengthwise(side) === 'x' ? [at, line] : [line, at]), wide / 2, sill, top, boards ? board + 0.025 : 0.02, boards ? (head ? board * 1.25 + 0.03 : board) : 0.02, hole.kind === 'window' ? 0.1 : 0);
    }
    for (const { from, to, line, long } of this.doorways(level)) if (Math.abs(spot.right[long / 2]!) > 0.9) { const at = spot.from(long ? [line, (from + to) / 2] : [(from + to) / 2, line]); if (at[1] > -0.4) add(at, (to - from) / 2, level.floor, level.floor + METRIC.doorHeight, board + 0.005, head ? board * 1.25 : board, 0); }
    return spans;
  }
  /** Whether a window with its foot below `y` is within `near` metres of a point of a room. */
  lit({ level }: HouseRoom, [x, z]: Vec2, w: number, y: number, near: number): boolean {
    return this.house.holes.some(({ run: { side, line, level: own }, at, w: wide, sill }) => { const [along, off] = lengthwise(side) === 'x' ? [x - at, z - line] : [z - at, x - line]; return own === level && sill < y && Math.abs(along) < (w + wide) / 2 && Math.abs(off) < near; });
  }
  /** The height at which something `w` wide ends clear of the windows behind it that lie above `y`: under the lowest of their sills with its board. */
  under({ level }: HouseRoom, spot: Spot, w: number, y: number): number {
    return this.house.holes.reduce((least, { run: { side, line, level: own }, at, w: wide, sill }) => {
      const n = OUTWARD[side], [u, v] = spot.from(lengthwise(side) === 'x' ? [at, line] : [line, at]);
      return own === level && n[0] * spot.ahead[0] + n[2] * spot.ahead[1] < -0.9 && v < 0 && v > -1.2 && Math.abs(u) < (w + wide) / 2 && sill > y ? Math.min(least, sill - 0.12) : least;
    }, Infinity);
  }
  /** Metres that something `w` wide has to go to its right, and to its left, to stand clear of them; none where it does. */
  across(room: HouseRoom, spot: Spot, w: number, y0: number, y1: number, air = 0): Vec2 {
    const spans = this.framed(room, spot, y0, y1, air);
    let right = 0, left = 0;
    // The way past one may lead before the next.
    for (let pass = 0; pass < spans.length; pass++) for (const [from, to] of spans) { if (from < w / 2 + right && to > right - w / 2) right = to + w / 2; if (from < w / 2 - left && to > -left - w / 2) left = w / 2 - from; }
    return [right, left];
  }
  /** Whether something against a wall leaves no way past it along such an opening. */
  narrows(room: HouseRoom, spot: Spot, w: number, d: number, base: number): boolean {
    if (!this.overHole(room, spot, w + 1.2, d + 1.2)) return false;
    const walls = this.pressed(room, spot, w, d, base + 0.3, base + 1.2, 0.3), way = 0.56;
    return ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([u, v], i) => walls[i]! > -0.3 && this.overHole(room, spot.moved(-u * (w + way) / 2, -v * (d + way) / 2), u ? way : w, u ? d : way));
  }
  /** The doorways of a storey, not the open sides where rooms run into each other: where each begins and ends, the line of its wall and the axis that wall runs along. */
  private doorways(level: HouseLevel): { from: number; to: number; line: number; long: 0 | 2 }[] {
    let doors = this.doors.get(level);
    if (!doors) this.doors.set(level, doors = this.house.openings.flatMap(({ rooms, center: c, normal, halfWidth: half }) => {
      const room = level.rooms.find((r) => r.zone === rooms[0]), long = Math.abs(normal[0]) < 0.5 ? 0 : 2, y = level.floor + 1;
      if (!room || half > 0.85) return [];
      const jamb = (way: 1 | -1): boolean => nearest(this.building(room), c[0], y, c[2], long ? [0, 0, way] : [way, 0, 0], half + 0.08, true) < Infinity;
      return jamb(1) && jamb(-1) ? [{ from: c[long] - half, to: c[long] + half, line: c[2 - long]!, long: long as 0 | 2 }] : [];
    }));
    return doors;
  }
  /** The doorways that a room is entered by. */
  doorsOf(room: HouseRoom): { from: number; to: number; line: number; long: 0 | 2 }[] {
    const { level } = room;
    return this.doorways(level).filter(({ from, to, line, long }) => { const middle = (from + to) / 2; return [-0.3, 0.3].some((off) => Settler.inside(room, long ? [line + off, middle] : [middle, line + off])); });
  }
  /** Whether something on the floor stands in the way through a door: a hand's breadth beside the frame does not. */
  blocks({ level }: HouseRoom, spot: Spot, w: number, d: number): boolean {
    const { min, max } = spot.box(w, d, 0, 0);
    return this.doorways(level).some(({ from, to, line, long }) => min[2 - long]! < line + 0.5 && max[2 - long]! > line - 0.5 && Math.min(max[long]!, to) - Math.max(min[long]!, from) > Math.max(0.1, (to - from) * 0.16));
  }
  /** The nearest spot where something stands on the floor at `base`, clear of the building and of all that `taken` knows; with `beside`, only along a wall. */
  clear(room: HouseRoom, spot: Spot, [w, h, d]: Vec3, base: number, taken: (box: Aabb) => boolean, { reach = 1.6, beside = false }: { reach?: number; beside?: boolean } = {}): Spot | null {
    for (let r = 0; r <= reach; r += 0.08) for (let i = 0; i < (r ? 16 : 1); i++) {
      const a = i * Math.PI / 8, at = spot.moved(Math.cos(a) * r, Math.sin(a) * r);
      if (!Settler.inside(room, at.at, room.indoor ? -0.08 : 0.8) || taken(at.box(w, d, base, base + h)) || this.overHole(room, at, w, d) || this.hinders(room, at, w, d) || this.blocks(room, at, w, d) || this.struck(room, at, w, d, base + 0.05, base + Math.min(h, 1.9)) || this.narrows(room, at, w, d, base)) continue;
      const floor = this.floorUnder(room, at, w, d, base);
      // Over the open lot nothing was built to stand on; higher up there is only air.
      if ((floor === null ? !room.indoor && Math.abs(base - this.house.landAt(...at.at)) < 1 : Math.abs(floor - base) < 0.03) && (!beside || Math.max(...this.pressed(room, at, w, d, base + 0.3, base + 1.5, 0.3)) > -0.3)) return at;
    }
    return null;
  }
  /** Whether something fits right against the walls it touches: what runs along their foot does not count. */
  fits(room: HouseRoom, at: Spot, [w, h, d]: Vec3, base: number, taken: (box: Aabb) => boolean): boolean {
    return !taken(at.box(w, d, base, base + h)) && this.clear(room, at.moved(0, SKIRTING / 2), [w - 2 * SKIRTING, h, d - SKIRTING], base, () => false, { reach: 0 }) !== null;
  }
  /** Places along the walls of a room, not under its stairs, for something `w` by `d` that has its back to one at a height. */
  alongWalls(room: HouseRoom, w: number, d: number, y: number): Spot[] {
    const { x, z, w: long, d: deep } = room.bounds, places: Spot[] = [], stairs = planStairs(this.house).filter((p) => p.from === room.level).flatMap(({ flights, landings, winding: o }) => [...flights.map((f) => flightBox(f)), ...landings.map((l) => landingBox(l)), ...(o ? [{ x: o.at[0] - o.radius, z: o.at[1] - o.radius, w: 2 * o.radius, d: 2 * o.radius }] : [])]);
    for (const turn of [0, 90, 180, 270]) for (let px = x + 0.2; px < x + long; px += STEP) for (let pz = z + 0.2; pz < z + deep; pz += STEP) {
      const at = new Spot([px, pz], turn), wall = this.behind(room, at, y, d / 2 + STEP);
      if (wall === null || wall < d / 2 - 0.02) continue;
      const place = at.moved(0, d / 2 - wall + 0.012);
      if (!stairs.some((r) => within(place.box(w, d, 0, 0), r))) places.push(place);
    }
    return places;
  }
  /** Underside of what is over a point, up to eight metres above `from`. */
  lidOver(room: HouseRoom, [x, z]: Vec2, from: number): number | null {
    const away = nearest(this.building(room), x, from, z, UP, 8);
    return away < Infinity ? from + away : null;
  }

  /** How far walls reach into something `w` by `d` from its right, left, front and back, between two heights; negative where there is a gap, up to `look` metres. */
  pressed(room: HouseRoom, spot: Spot, w: number, d: number, y0: number, y1: number, look = 0.12): [number, number, number, number] {
    const solid = this.building(room);
    return ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([u, v]) => {
      const half = u ? w / 2 : d / 2, dir = spot.dir(u, v);
      let most = -Infinity;
      // Along its sides only the front counts: a window board behind a cupboard does not push it aside.
      for (const s of u ? [-0.2, 0.1, 0.42] : [-0.42, 0, 0.42]) for (const y of [y0, y1]) {
        const [x, z] = u ? spot.to(0, s * d) : spot.to(s * w, 0), away = nearest(solid, x, y, z, dir, half + look);
        // A wall through the middle is no side to be pushed from.
        if (away < Infinity && away > half * 0.3) most = Math.max(most, half - away);
      }
      return most;
    }) as [number, number, number, number];
  }
  /** Keeps an outline out of the walls: moves it, or makes it smaller where both sides press. */
  freed(room: HouseRoom, spot: Spot, w: number, d: number, base: number, h: number, { shrink = true, most = 0.4 }: { shrink?: boolean; most?: number } = {}): { spot: Spot; w: number; d: number } {
    const [right, left, front, back] = this.pressed(room, spot, w, d, base + Math.min(0.28, h * 0.5), base + Math.min(1.9, h * 0.88)), slack = 0.002;
    const fit = (near: number, far: number, long: number): [number, number] => {
      if (near <= slack && far <= slack) return [0, long];
      const both = near + far;
      if (both > -slack) return both < long * 0.3 && shrink ? [(far - near) / 2, long - both - 2 * slack] : [Math.max(-most, Math.min(most, (far - near) / 2)), long];
      return [near > slack ? -Math.min(most, near + slack) : Math.min(most, far + slack), long];
    };
    const [u, wide] = fit(right, left, w), [v, deep] = fit(front, back, d);
    return { spot: u || v ? spot.moved(u, v) : spot, w: wide, d: deep };
  }

  /** The wall behind something `w` wide between two heights. With `whole` only one of which at least that share is whole. */
  backing(room: HouseRoom, spot: Spot, w: number, y0: number, y1: number, { from = 0.45, reach = 1, whole = 0 }: { from?: number; reach?: number; whole?: number } = {}): Backing | null {
    const [cx, cz] = spot.at, far = Math.hypot(w / 2, reach) + 0.05, solid = this.building(room), back = spot.dir(0, -1), found = new Array<number>(27).fill(Infinity), few = 27 - Math.ceil(27 * whole), depths: { depth: number; cell: number }[] = [];
    // The rays go to and fro over the wall, so that a gap shows after a few.
    for (let n = 0, least = Infinity; n < 27; n++) {
      const at = n * 10 % 27, [x, z] = spot.to((Math.floor(at / 3) / 8 - 0.5) * 0.94 * w, from), away = nearest(solid, x, y0 + (y1 - y0) * (0.06 + 0.44 * (at % 3)), z, back, reach);
      found[at] = away; least = Math.min(least, away);
      if (whole > 0) { let off = 0; for (let m = 0; m <= n; m++) if (!(found[m * 10 % 27]! < least + 0.065)) off++; if (off > few) return null; }
    }
    found.forEach((away, at) => { if (away < Infinity) depths.push({ depth: away - from, cell: Math.floor(at / 9) * 3 + at % 3 }); });
    const face = consensus(depths.map((q) => q.depth), 0.012, 0);
    if (!face) return null;
    const near = depths.filter((q) => Math.abs(q.depth - face.value) < 0.032), side = w * 0.49, { right: [rx, rz], ahead: [ax, az] } = spot;
    let front = Infinity, rear = -Infinity;
    for (const { depth } of near) { front = Math.min(front, depth); rear = Math.max(rear, depth); }
    let rail = 0;
    // A batten, a board or a rail may lie between the rays.
    const batten = (o: number, t: Float32Array): boolean => {
      const px = t[o]! - cx, pz = t[o + 2]! - cz, v = px * ax + pz * az, depth = -v;
      if (depth - face.value >= 0.032 || depth < face.value - RAIL) return false;
      const qx = t[o + 3]! - cx, qz = t[o + 5]! - cz, sx = t[o + 6]! - cx, sz = t[o + 8]! - cz;
      if (Math.abs(v + depth) >= 0.001 || Math.abs(qx * ax + qz * az + depth) >= 0.001 || Math.abs(sx * ax + sz * az + depth) >= 0.001) return false;
      const a = px * rx + pz * rz, b = qx * rx + qz * rz, c = sx * rx + sz * rz, y = t[o + 1]!, m = t[o + 4]!, n = t[o + 7]!;
      if (Math.min(a, b, c) < side && Math.max(a, b, c) > -side && Math.min(y, m, n) < y1 - 0.01 && Math.max(y, m, n) > y0 + 0.01) { if (depth <= face.value - 0.032) rail = Math.max(rail, face.value - depth); else { front = Math.min(front, depth); rear = Math.max(rear, depth); } }
      return false;
    }, box: Aabb = { min: [cx - far, y0 - 0.02, cz - far], max: [cx + far, y1 + 0.02, cz + far] };
    for (const field of solid) field.some(box, batten);
    return { back: front, covered: new Set(near.map((q) => q.cell)).size, whole: near.length / 27, rail: depths.reduce((most, q) => (q.depth < face.value - 0.032 ? Math.max(most, face.value - q.depth) : most), rail), uneven: rear - front };
  }

  /** Where built-in shelves along the wall behind something `w` wide begin and end, in metres to its right. */
  shelved({ level }: HouseRoom, spot: Spot, w: number): Vec2 | null {
    const cases = [...(level.spec.partitions ?? []).filter((p) => p.style === 'bookcase'), ...(this.house.spec.features ?? []).filter((f) => f.type === 'builtin' && f.level === level.id && f.kind.endsWith('-wall'))] as { from: Vec2; to: Vec2 }[];
    for (const { from, to } of cases) { const [a, p] = spot.from(from), [c, q] = spot.from(to); if (Math.max(Math.abs(p), Math.abs(q)) < 0.5 && Math.min(a, c) < w / 2 && Math.max(a, c) > -w / 2) return [Math.min(a, c), Math.max(a, c)]; }
    return null;
  }

  /** The upright of built-in shelves nearest to a spot, to hang something `w` wide on between two heights: metres along the wall to it, and how far back its front edge is. */
  upright(room: HouseRoom, spot: Spot, w: number, y0: number, y1: number): { along: number; back: number } | null {
    const span = this.shelved(room, spot, w);
    if (!span) return null;
    const solid = this.building(room), way = spot.dir(0, -1), from = 0.45, step = 0.01, first = Math.max(-1.2, span[0] + w / 2), last = Math.min(1.2, span[1] - w / 2), depths: number[] = [];
    for (let u = first; u <= last; u += step) { const [x, z] = spot.to(u, from); depths.push(Math.max(...[0.08, 0.36, 0.64, 0.92].map((k) => nearest(solid, x, y0 + (y1 - y0) * k, z, way, 1)))); }
    // Its edge is the foremost that every height meets, and only a few centimetres wide.
    const front = Math.min(...depths);
    let best: number | null = null;
    for (let i = 0, start = -1; i <= depths.length; i++) {
      if (i < depths.length && depths[i]! < front + 0.012) { if (start < 0) start = i; continue; }
      if (start >= 0 && i - start < 12) { const along = first + (start + i - 1) / 2 * step; if (best === null || Math.abs(along) < Math.abs(best)) best = along; }
      start = -1;
    }
    return best === null || front === Infinity ? null : { along: best, back: front - from };
  }

  /** The points of a thing's foot, from a trial build of it: its middle and the farthest point each way. */
  footOf(room: HouseRoom, item: Listed, seed: string): Vec2[] {
    const def = PIECES[item.type]!, [w, h, d] = sizeOf(item, def), key = `${item.type}|${w}|${h}|${d}|${String(item.variant)}|${String(item.shape)}|${String(item.pose)}|${String(item.finish)}`, known = this.feet.get(key);
    if (known) return known;
    const low: Vec2[] = [];
    for (const { positions: q, vertices } of trial(room, item, seed.length * 7919 + 17).batches.values()) for (let i = 0; i < vertices; i++) if (q[i * 3 + 1]! < 0.007) low.push([q[i * 3]!, q[i * 3 + 2]!]);
    const rim = low.length ? Array.from({ length: 8 }, (_, i): Vec2 => { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), [x, z] = low.reduce((p, q) => (q[0] * c + q[1] * s > p[0] * c + p[1] * s ? q : p)); return [x * 0.97, z * 0.97]; }) : ([[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 0], [0, 1], [-1, 0], [0, -1]] as const).map(([x, z]): Vec2 => [x * w * 0.4, z * d * 0.4]);
    const foot: Vec2[] = [[rim.reduce((s, q) => s + q[0], 0) / 8, rim.reduce((s, q) => s + q[1], 0) / 8], ...rim];
    this.feet.set(key, foot);
    return foot;
  }

  /**
   * The surface a thing stands on: one near `wanted` that holds its whole foot with room for its height, moved up to `roam` metres to find it.
   * What no surface holds whole stays where most of its foot rests, or at least its middle, like a lantern on a post. `crowd` tells how far a spot is taken, from 0 to 1.
   */
  rest(room: HouseRoom, spot: Spot, foot: readonly Vec2[], h: number, wanted: number, { up = 0.45, down = 0.5, roam = 0.34, crowd }: { up?: number; down?: number; roam?: number; crowd?: (at: Spot, y: number) => number } = {}): Rest | null {
    const far = roam + Math.max(...foot.map(([u, v]) => Math.hypot(u, v))), solid = this.around(room, spot.box(0, 0, wanted - down, wanted + up, far)), from = wanted + up, n = foot.length;
    /** What the rays under the points of the foot meet, one after the other: heights, and whether they are fronts, up to `ends` for each ray. */
    const hits: number[] = [], heights: number[] = [], fronts: boolean[] = [], ends: number[] = [], tried: number[] = [];
    let best: Rest | null = null, least = Infinity;
    const weigh = (at: Spot, r: number): void => {
      heights.length = 0; tried.length = 0;
      for (let j = 0; j < n; j++) {
        const [x, z] = at.to(...foot[j]!), first = heights.length;
        hits.length = 0;
        for (const field of solid) field.down(x, from, z, up + down, hits);
        // The highest first.
        for (let i = 0; i < hits.length; i += 2) {
          const y = from - hits[i]!, front = hits[i + 1] === 1;
          let k = heights.length;
          for (; k > first && heights[k - 1]! < y; k--) { heights[k] = heights[k - 1]!; fronts[k] = fronts[k - 1]!; }
          heights[k] = y; fronts[k] = front;
        }
        ends[j] = heights.length;
      }
      for (let c = 0; c < heights.length; c++) {
        const y = Math.round(heights[c]! * 500) / 500;
        if (!fronts[c] || tried.includes(y)) continue;
        tried.push(y);
        let held = 0, top = -Infinity, middle = false;
        for (let j = 0, i = 0; j < n; j++) {
          let on = false;
          for (; i < ends[j]!; i++) if (!on && fronts[i] && Math.abs(heights[i]! - y) < 0.007) { on = true; if (heights[i]! > top) top = heights[i]!; }
          if (on) { held++; if (j === 0) middle = true; }
        }
        const off = Math.abs(y - wanted), alone = off * 1.2 + r * 0.8 + (1 - held / n) * 0.9, enough = held >= n * 0.6 || (middle && (held >= n * 0.5 || (r === 0 && off < 0.06)));
        if (alone >= least || !enough || heights.some((q) => q > y + 0.008 && q < y + h * 0.92)) continue;
        const cost = alone + (crowd ? crowd(at, y) * 0.8 : 0);
        if (cost >= least) continue;
        least = cost; best = { spot: at, y: top, held };
      }
    };
    weigh(spot, 0);
    for (let r = 0.04; r <= roam + 1e-6 && r * 0.8 < least; r += 0.05) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; weigh(spot.moved(Math.cos(a) * r, Math.sin(a) * r), r); }
    return best;
  }
  /** The highest part of whatever lies under something between two heights, for things that stand on bars or grates. */
  crown(room: HouseRoom, spot: Spot, w: number, d: number, y0: number, y1: number): number | null {
    const box = spot.box(w, d, y0, y1);
    let top = -Infinity;
    for (const field of this.around(room, box)) field.some(box, (o, t) => { for (let i = o + 1; i < o + 9; i += 3) if (t[i]! <= y1 && t[i]! > top) top = t[i]!; return false; });
    return top > y0 ? top : null;
  }

  /** The height of the first face under a point, up to `reach` metres below `from`, if things can lie on it. */
  level(room: HouseRoom, [x, z]: Vec2, from: number, reach: number): number | null {
    const hits: number[] = [];
    for (const field of this.around(room, { min: [x, from - reach, z], max: [x, from, z] })) field.down(x, from, z, reach, hits);
    let first = Infinity, front = false;
    for (let i = 0; i < hits.length; i += 2) if (hits[i]! < first) { first = hits[i]!; front = hits[i + 1] === 1; }
    return front ? from - first : null;
  }
  /** Whether nothing stands between two points, not even leaves. */
  sees(room: HouseRoom, from: Vec3, to: Vec3): boolean {
    const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], run = Math.hypot(dx, dy, dz), box: Aabb = { min: [Math.min(from[0], to[0]), Math.min(from[1], to[1]), Math.min(from[2], to[2])], max: [Math.max(from[0], to[0]), Math.max(from[1], to[1]), Math.max(from[2], to[2])] };
    return nearest(this.around(room, box, true), ...from, [dx / run, dy / run, dz / run], run - 0.01) === Infinity;
  }

  /** Where a soft thing sinks in: the level most of the ground under it agrees on, nearest `wanted`; with `flat`, only where nothing taller stands and all of it is that level, to so many metres. */
  sink(room: HouseRoom, spot: Spot, w: number, d: number, wanted: number, flat?: number): number | null {
    const solid = this.around(room, spot.box(w, d, wanted - 0.35, wanted + 0.4)), heights: number[] = [];
    for (const u of [-0.4, -0.2, 0, 0.2, 0.4]) for (const v of [-0.3, 0, 0.3]) { const [x, z] = spot.to(u * w, v * d), away = nearest(solid, x, wanted + 0.4, z, DOWN, 0.75); if (away < Infinity) heights.push(wanted + 0.4 - away); }
    // A ray that begins inside of something, such as a tall cushion, has met no ground; one that meets nothing went down past an edge.
    if (flat !== undefined && (heights.length < 15 || Math.max(...heights) > wanted + 0.396 || Math.max(...heights) - Math.min(...heights) > flat)) return null;
    const level = consensus(heights, 0.035, wanted);
    return level ? Math.max(...heights.filter((y) => Math.abs(y - level.value) <= 0.035)) - 0.012 : null;
  }
  /** Metres from a spot back to the first thing or wall behind it at a height, or to a window's outer pane with `panes`. */
  behind(room: HouseRoom, spot: Spot, y: number, reach: number, panes = false): number | null {
    const [x, z] = spot.at, away = nearest(panes ? this.all() : this.around(room, spot.box(0, 0, y - 0.02, y + 0.02, reach + 0.05)), x, y, z, spot.dir(0, -1), reach, panes);
    return away < Infinity ? away : null;
  }
  /** Whether a spot lies in a room, or within `slack` metres of it. */
  static inside = (room: HouseRoom, [x, z]: Vec2, slack = 0): boolean => contains(room.bounds, x, z, slack);
}
