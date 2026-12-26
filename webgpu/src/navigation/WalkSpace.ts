import type { Aabb, Vec2, Vec3 } from '../scene/geometry/MeshBuilder';
import type { Walkable } from '../scene/plan';
import { NavGrid } from './NavGrid';
import { Relief, STRIDE, type Height } from './Relief';
import { HEADROOM, HIPS, RADIUS, SIDEWAYS, STEP } from './visitor';

type Rect = Walkable['rect'];
/** Water nobody walks into: [x, z] corners in order. */
export interface Water { outline: readonly Vec2[]; holes?: readonly (readonly Vec2[])[]; surface: number }
/** The parts of a home's plan that decide where people can go. */
export interface WalkSource { colliders: readonly Aabb[]; walkable: readonly Walkable[]; waters?: readonly Water[]; /** The colliders of each thing a visitor could push aside, such as a chair or a potted plant. */ light?: readonly (readonly Aabb[])[]; /** How the open ground lies, for floors that follow it. */ land?: Height }
/** A floor, a stair, or the open ground of a lot. */
export type Floor = Walkable & { readonly relief?: Relief };
export interface RayHit { point: Vec3; distance: number; /** Dry floor, met from above. */ floor: boolean }

const SAME = 1e-4;
/** Heights this close are one floor. */
const FLUSH = 0.02;
/** Things that end this low above the floor are stepped over, such as the hearth of a fireplace. */
const LOW = 0.3;
/** Floors that end this close to each other are joined, so a threshold inside a wall is never a hole. */
const GAP = 0.45;
/** Decks this far above water are dry. */
const FREEBOARD = 0.25;
/** A floor lies this close to the top of the slab that carries it. */
const LAID = 0.1;
/** Plans give a winding stair as patches smaller than this. */
const PATCH = 0.4;
/** Steps, terraces and doors this close make up for ground that is too steep to stand on, as long as they are this near to its height: that is where one gets on and off them. */
const BESIDE = 0.35, EVEN = 0.25;
/** Metres from one place to the next that is looked at along a straight way. */
const GRAIN = 0.1;
/** Metres someone who goes along a bank keeps away from it with each metre, so that its bends do not hold them. */
const AWAY = 0.25;
/** Depth of a straight stair from its treads to its underside. */
const FLIGHT = 0.3;
/** What a body meets: a box, or the flank of a straight stair for someone beside it. */
type Solid = Aabb & { readonly stair?: Walkable };
/** The stretch above the feet that things are met with: a visitor's, and that of a camera without one, around `y` itself. */
type Body = readonly [low: number, high: number];
const VISITOR: Body = [LOW, HEADROOM];
export const LENS: Body = [-0.15, 0.15];
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const within = (r: Rect, x: number, z: number): boolean => x >= r.x - SAME && x <= r.x + r.w + SAME && z >= r.z - SAME && z <= r.z + r.d + SAME;

/** The height of a floor or stair at a point; outside its outline, at the nearest edge. */
export function heightOf(s: Floor, x: number, z: number): number {
  if (s.relief) return s.relief.at(x, z);
  if (!s.rise) return s.y;
  const t = s.rise.axis === 'x' ? (x - s.rect.x) / s.rect.w : (z - s.rect.z) / s.rect.d;
  return s.y + (s.rise.y1 - s.y) * clamp(t, 0, 1);
}

/** Metres along a ray to where it enters a box, or Infinity. A ray that starts inside is on its way out and meets nothing. */
export function entry({ min, max }: Aabb, origin: Vec3, direction: Vec3): number {
  let near = -Infinity, far = Infinity;
  for (let k = 0; k < 3; k++) {
    const o = origin[k]!, d = direction[k]!;
    if (Math.abs(d) < 1e-9) { if (o < min[k]! || o > max[k]!) return Infinity; continue; }
    const p = (min[k]! - o) / d, q = (max[k]! - o) / d;
    near = Math.max(near, Math.min(p, q)); far = Math.min(far, Math.max(p, q));
  }
  return near <= far && near >= 0 ? near : Infinity;
}

function inside(outline: readonly Vec2[], x: number, z: number): boolean {
  let odd = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, az] = outline[i]!, [bx, bz] = outline[j]!;
    if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) odd = !odd;
  }
  return odd;
}

const wet = ({ outline, holes }: Water, x: number, z: number): boolean => inside(outline, x, z) && !(holes ?? []).some((h) => inside(h, x, z));

function aroundAll(rects: readonly Rect[]): Rect {
  const x = Math.min(...rects.map((r) => r.x)), z = Math.min(...rects.map((r) => r.z));
  return { x, z, w: Math.max(...rects.map((r) => r.x + r.w)) - x, d: Math.max(...rects.map((r) => r.z + r.d)) - z };
}

/** Things with a footprint, looked up by square metre. */
class Squares<T> {
  private readonly cells = new Map<number, T[]>();
  private static readonly none: readonly never[] = [];

  add(item: T, x0: number, z0: number, x1: number, z1: number): void {
    for (let i = Math.floor(x0); i <= Math.floor(x1); i++) for (let j = Math.floor(z0); j <= Math.floor(z1); j++) {
      const key = i * 16384 + j, list = this.cells.get(key);
      if (list) list.push(item); else this.cells.set(key, [item]);
    }
  }
  at(x: number, z: number): readonly T[] { return this.cells.get(Math.floor(x) * 16384 + Math.floor(z)) ?? Squares.none; }
}

/** The ends of many boxes, to rule out quickly those that a ray does not come near: most of a home lies beside it, or behind where it stops. */
class Ends {
  private readonly all: Float64Array;
  constructor(boxes: readonly Aabb[]) { this.all = Float64Array.from(boxes.flatMap(({ min, max }) => [min[0] - SAME, max[0] + SAME, min[1] - SAME, max[1] + SAME, min[2] - SAME, max[2] + SAME])); }

  /** Whether a box lies wholly to one side of two points and of all that is between them. */
  apart(box: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    const { all } = this, i = box * 6;
    return (all[i]! > x0 && all[i]! > x1) || (all[i + 1]! < x0 && all[i + 1]! < x1) || (all[i + 4]! > z0 && all[i + 4]! > z1) || (all[i + 5]! < z0 && all[i + 5]! < z1) || (all[i + 2]! > y0 && all[i + 2]! > y1) || (all[i + 3]! < y0 && all[i + 3]! < y1);
  }
}

/** What rays can meet: all of a home, or what reaches into one part of it. */
export class Part {
  readonly solidEnds: Ends;
  readonly floorEnds: Ends;
  constructor(readonly solids: readonly Aabb[], readonly floors: readonly Floor[]) { this.solidEnds = new Ends(solids); this.floorEnds = new Ends(floors.map(boxOf)); }
}
const boxOf = ({ rect: { x, z, w, d }, y, rise, relief }: Floor): Aabb => (relief ? { min: [x, -Infinity, z], max: [x + w, Infinity, z + d] } : { min: [x, Math.min(y, rise?.y1 ?? y), z], max: [x + w, Math.max(y, rise?.y1 ?? y), z + d] });

/**
 * Where a visitor can stand and walk in a home of any number of storeys. Every question names the height it is asked from, so
 * floors, stairs and landings above one another never get mixed up. Plain numbers only: it runs in tests and in headsets alike.
 */
export class WalkSpace {
  /** Floors and stairs, with the thresholds that join them. */
  readonly floors: readonly Floor[];
  /** The open ground, where that is not level. */
  readonly relief: Relief | null;
  private readonly floorSquares = new Squares<Floor>();
  /** Floors that someone on open ground beside them can step onto. */
  private readonly edges = new Squares<Walkable>();
  private readonly winders = new Squares<Walkable>();
  private readonly solids: Aabb[];
  private readonly all: Part;
  private readonly solidSquares = new Squares<Solid>();
  private readonly waters: readonly Water[];
  private readonly light: readonly (readonly Aabb[])[];
  /** What stands in the only way to somewhere and would give way: visitors get past it. */
  private readonly loose = new Set<Aabb>();
  private built: NavGrid | null = null;
  private readonly work = this.survey();

  constructor(source: WalkSource) {
    const open = source.walkable.filter((f) => f.ground), { land } = source, relief = this.relief = land && open.length > 0 ? new Relief(land, aroundAll(open.map((f) => f.rect))) : null;
    const walkable = relief ? source.walkable.map((f): Floor => (f.ground ? { ...f, relief } : f)) : source.walkable;
    this.floors = [...walkable, ...thresholds(walkable)];
    if (relief) for (const f of this.floors) if (!f.relief) this.edges.add(f, f.rect.x - BESIDE, f.rect.z - BESIDE, f.rect.x + f.rect.w + BESIDE, f.rect.z + f.rect.d + BESIDE);
    const stairs = this.floors.filter((f) => f.rise), winding = stairs.filter((f) => Math.max(f.rect.w, f.rect.d) < PATCH), index = (f: Walkable, squares: Squares<Walkable>): void => squares.add(f, f.rect.x - SAME, f.rect.z - SAME, f.rect.x + f.rect.w + SAME, f.rect.z + f.rect.d + SAME);
    for (const f of this.floors) index(f, this.floorSquares);
    for (const f of winding) index(f, this.winders);
    this.solids = source.colliders.filter((c) => !stairs.some((s) => carries(s, c)) && !winding.some((s) => tops(c, s)));
    const reach = RADIUS + 0.25, flights = stairs.filter((s) => !winding.includes(s)).map((stair): Solid => { const { rect: { x, z, w, d }, y, rise } = stair; return { min: [x, Math.min(y, rise!.y1) - FLIGHT, z], max: [x + w, Math.max(y, rise!.y1), z + d], stair }; });
    for (const c of [...this.solids, ...flights]) this.solidSquares.add(c, c.min[0] - reach, c.min[2] - reach, c.max[0] + reach, c.max[2] + reach);
    this.all = new Part(this.solids, this.floors);
    this.waters = source.waters ?? [];
    this.light = source.light ?? [];
  }

  /** Every place a visitor can stand, joined into a net. What `prepare` has not got to is worked out on first use. */
  get grid(): NavGrid { this.prepare(); return this.built!; }

  /** Goes on with the net for so many milliseconds. */
  prepare(ms = Infinity): void { for (const end = performance.now() + ms; !this.built && performance.now() < end;) this.work.next(); }

  private *survey(): Generator<void, void> {
    const reach = RADIUS + 0.4, grid = new NavGrid(this, undefined, true);
    yield* grid.build();
    // Nobody is kept out of a room by a chair in the doorway.
    for (const solids of this.light) {
      const x = Math.min(...solids.map((c) => c.min[0])) - reach, z = Math.min(...solids.map((c) => c.min[2])) - reach;
      for (const c of solids) this.loose.add(c);
      if (!grid.opens({ x, z, w: Math.max(...solids.map((c) => c.max[0])) + reach - x, d: Math.max(...solids.map((c) => c.max[2])) + reach - z })) for (const c of solids) this.loose.delete(c);
      yield;
    }
    if (this.loose.size === 0) { this.built = grid; return; }
    const open = new NavGrid(this, undefined, true);
    yield* open.build();
    this.built = open;
  }

  /** Heights of the floors at a point where a visitor would fit, whatever furniture is there. */
  floorsAt(x: number, z: number): number[] {
    const level: number[] = [], rising: number[] = [];
    let land: number | null = null;
    for (const f of this.floorSquares.at(x, z)) if (within(f.rect, x, z)) { if (f.relief) land = f.relief.at(x, z); else (f.rise ? rising : level).push(heightOf(f, x, z)); }
    // Where a floor lies a little way under the ground, someone has dug it out: the half landing of a cellar stair.
    if (land !== null) { if (level.length === 0 && rising.length === 0) return this.stands(x, z, land) ? [land] : []; if (this.stands(x, z, land) && !level.some((y) => y < land! - LOW && y > land! - HEADROOM)) level.push(land); }
    // A floor drawn across a stairwell is open wherever the stair passes close beneath it.
    const all = rising.length === 0 ? level : [...rising, ...level.filter((y) => !rising.some((r) => r < y - FLUSH && r > y - HEADROOM))];
    return all.filter((y) => !all.some((o) => o > y + FLUSH && o < y + HEADROOM) && !rising.some((o) => o > y + FLUSH && o < y + HEADROOM + FLIGHT) && !this.flooded(x, z, y));
  }

  /** Whether someone could stand on open ground at this height: not in water, however deep, and not where it is too steep, but for the edge of what one steps onto. */
  private stands(x: number, z: number, y: number): boolean {
    if (this.waters.some((w) => y < w.surface + FREEBOARD && wet(w, x, z))) return false;
    return !this.relief!.steep(x, z) || this.edges.at(x, z).some((f) => {
      const { rect: { x: x0, z: z0, w, d } } = f, px = clamp(x, x0, x0 + w), pz = clamp(z, z0, z0 + d);
      return Math.hypot(px - x, pz - z) < BESIDE && Math.abs(heightOf(f, px, pz) - y) < EVEN;
    });
  }

  /** How a disc lies on open ground, for the marker; null on a level floor or a stair. */
  lie([x, y, z]: Vec3, across: number): { up: Vec3; over: number } | null {
    if (!this.relief || !(this.open(x, z, y) || this.floorAt(x, z, y, FLUSH) === null)) return null;
    const { relief } = this, r = across / 2, up = relief.normal(x, z, r);
    let over = 0;
    for (let k = 0; k < 8; k++) { const dx = Math.cos(k * Math.PI / 4) * r, dz = Math.sin(k * Math.PI / 4) * r; over = Math.max(over, (relief.at(x + dx, z + dz) - y) * up[1] + dx * up[0] + dz * up[2]); }
    return { up, over: Math.min(over, 0.15) };
  }

  /** Whether a floor of this height is the open ground, which joins what lies beside it without a check for steps. */
  open(x: number, z: number, y: number): boolean { return this.relief !== null && Math.abs(this.relief.at(x, z) - y) < 1e-3; }

  /** Which way is up from the floor someone stands on: straight up, but on slopes and stairs. */
  normal(x: number, z: number, y: number): Vec3 {
    if (this.open(x, z, y)) return this.relief!.normal(x, z);
    const f = this.floorSquares.at(x, z).find((s) => s.rise && within(s.rect, x, z) && Math.abs(heightOf(s, x, z) - y) < FLUSH);
    if (!f?.rise) return [0, 1, 0];
    const { rise: { axis, y1 }, rect } = f, slope = (y1 - f.y) / (axis === 'x' ? rect.w : rect.d), long = Math.hypot(1, slope);
    return axis === 'x' ? [-slope / long, 1 / long, 0] : [0, 1 / long, -slope / long];
  }

  /** The floor at a point that can be reached from height `y`, or null at a drop, a wall of stairs or water. */
  floorAt(x: number, z: number, y: number, reach = STEP): number | null {
    let best: number | null = null;
    for (const f of this.floorsAt(x, z)) if (Math.abs(f - y) <= reach + SAME && (best === null || f > best)) best = f;
    return best;
  }

  /** The floor under a pair of eyes at height `y`, however far down. */
  floorBelow(x: number, z: number, y: number): number | null {
    let best: number | null = null;
    for (const f of this.floorsAt(x, z)) if (f <= y + FLUSH && (best === null || f > best)) best = f;
    return best;
  }

  /** Whether something solid touches a body of this radius standing at height `y`. */
  blocked(x: number, z: number, y: number, radius = RADIUS, body = VISITOR): boolean {
    const slim = this.slim(x, z, y, body);
    return this.solidSquares.at(x, z).some((c) => overlaps(c, x, z, y, body) && !(body === VISITOR && this.loose.has(c)) && (x - clamp(x, c.min[0], c.max[0])) ** 2 + (z - clamp(z, c.min[2], c.max[2])) ** 2 < (radius - slim(c) - SAME) ** 2 && !this.mounted(c, x, z, y, body));
  }

  /** Whether a point is inside something solid, for a head that moves on its own in a headset. */
  buried(x: number, y: number, z: number, margin = 0.08): boolean {
    return this.solidSquares.at(x, z).some((c) => {
      if (x <= c.min[0] - margin || x >= c.max[0] + margin || z <= c.min[2] - margin || z >= c.max[2] + margin) return false;
      const [bottom, top] = span(c, x, z);
      return y > bottom - margin && y < top + margin;
    });
  }

  canStand(x: number, z: number, y: number): boolean {
    const floor = this.floorAt(x, z, y);
    return floor !== null && !this.blocked(x, z, floor);
  }

  /** The nearest point beside whatever a body at (x, z) overlaps. */
  beside(x: number, z: number, y: number, room = RADIUS, body = VISITOR): [number, number] {
    const slim = this.slim(x, z, y, body);
    for (let pass = 0; pass < 5; pass++) {
      let moved = false;
      for (const c of this.solidSquares.at(x, z)) {
        if (!overlaps(c, x, z, y, body) || (body === VISITOR && this.loose.has(c))) continue;
        const px = clamp(x, c.min[0], c.max[0]), pz = clamp(z, c.min[2], c.max[2]), dx = x - px, dz = z - pz, d = Math.hypot(dx, dz), radius = room - slim(c);
        if (d >= radius - SAME || this.mounted(c, x, z, y, body)) continue;
        if (d > SAME) { x = px + dx / d * radius; z = pz + dz / d * radius; }
        else {
          const out = [x - c.min[0], c.max[0] - x, z - c.min[2], c.max[2] - z], side = out.indexOf(Math.min(...out));
          if (side === 0) x = c.min[0] - radius; else if (side === 1) x = c.max[0] + radius; else if (side === 2) z = c.min[2] - radius; else z = c.max[2] + radius;
        }
        moved = true;
      }
      if (!moved) break;
    }
    return [x, z];
  }

  /** Walks from a standing place, sliding along walls, furniture and edges. Never ends where a visitor cannot stand. */
  move(from: Vec3, dx: number, dz: number): Vec3 {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (RADIUS / 2))), sx = dx / steps, sz = dz / steps;
    let at = from;
    for (let i = 0; i < steps; i++) {
      // A step too high from here may be within reach a little further up a stair.
      const next = this.step(at, sx, sz) ?? this.step(at, sx / 3, sz / 3) ?? this.stride(at, sx, sz) ?? (sx !== 0 && sz !== 0 ? this.step(at, sx, 0) ?? this.step(at, 0, sz) : null) ?? this.along(at, sx, sz);
      if (!next) break;
      at = next;
    }
    return at;
  }

  /**
   * Goes over a strip of a bank that is too narrow to be seen, as the net of ways does: beside steps in a slope one may lie between what they make up for and
   * level ground. Nothing but the ground may be in the way, and it ends on the ground.
   */
  private stride([x, y, z]: Vec3, dx: number, dz: number): Vec3 | null {
    const k = 2 * GRAIN / Math.hypot(dx, dz), to = this.relief && k > 1 && k < Infinity && !this.blocked(x + dx, z + dz, y) ? this.step([x, y, z], dx * k, dz * k) : null;
    return to && this.open(to[0], to[2], to[1]) ? to : null;
  }

  /** Goes on along a bank or the edge of a wall that runs across the way, with as much of the step as leads that way. */
  private along([x, y, z]: Vec3, dx: number, dz: number): Vec3 | null {
    if (!this.open(x, z, y)) return null;
    // The slope that is in the way lies ahead, not underfoot.
    const run = Math.hypot(dx, dz) || 1, [nx, , nz] = this.relief!.normal(x + dx / run * STRIDE / 2, z + dz / run * STRIDE / 2, STRIDE / 2), steep = Math.hypot(nx, nz);
    if (steep < 1e-3) return null;
    const share = (dz * nx - dx * nz) / steep, tx = -nz / steep * share, tz = nx / steep * share, away = Math.abs(share) * AWAY * (dx * nx + dz * nz > 0 ? -1 : 1) / steep;
    return Math.abs(share) < 1e-4 ? null : this.step([x, y, z], tx, tz) ?? this.step([x, y, z], tx + nx * away, tz + nz * away);
  }

  /** Whether a straight walk between two standing places meets nothing, and no step higher than `step`. */
  clear(a: Vec3, b: Vec3, radius = RADIUS, step = STEP): boolean {
    const run = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(run / GRAIN));
    let y: number | null = a[1];
    for (let i = 1; i <= n; i++) {
      const x = a[0] + (b[0] - a[0]) * i / n, z = a[2] + (b[2] - a[2]) * i / n;
      y = this.floorAt(x, z, y, step);
      if (y === null || this.blocked(x, z, y, radius)) return false;
    }
    return Math.abs(y - b[1]) <= STEP;
  }

  /** The way on foot between two places, as corners to walk to in a straight line, or null when there is none. */
  path(from: Vec3, to: Vec3): Vec3[] | null { return this.grid.path(from, to); }

  /** Where someone aiming at this point would come to stand: right there, or on the net within reach of it. Null when nowhere. */
  landing(aim: Vec3, reach = 0.4): Vec3 | null {
    const floor = this.floorAt(aim[0], aim[2], aim[1], 0.2), near = this.grid.nearest(aim, reach);
    if (!near || Math.abs(near[1] - aim[1]) > STEP) return null;
    return floor !== null && !this.blocked(aim[0], aim[2], floor) && this.clear(near, [aim[0], floor, aim[2]]) ? [aim[0], floor, aim[2]] : near;
  }

  /** What reaches into a box, for many rays that do not leave it. */
  part({ min, max }: Aabb): Part {
    const reaches = (b: Aabb): boolean => b.min.every((v, k) => v <= max[k]!) && b.max.every((v, k) => v >= min[k]!);
    return new Part(this.solids.filter(reaches), this.floors.filter((f) => reaches(boxOf(f))));
  }

  /** What a ray meets first: dry floor from above, or anything else that is in its way. `direction` is a unit vector. */
  raycast(origin: Vec3, direction: Vec3, far = 200, { solids, floors, solidEnds, floorEnds } = this.all): RayHit | null {
    const [x0, y0, z0] = origin, [dx, dy, dz] = direction;
    let wall = Infinity, distance = Infinity, floor = false, end = far + SAME, x1 = x0 + dx * end, y1 = y0 + dy * end, z1 = z0 + dz * end;
    for (let i = 0; i < solids.length; i++) {
      if (solidEnds.apart(i, x0, y0, z0, x1, y1, z1)) continue;
      const near = entry(solids[i]!, origin, direction);
      if (near < wall) { wall = near; x1 = x0 + dx * near; y1 = y0 + dy * near; z1 = z0 + dz * near; }
    }
    end = Math.min(wall, far) + LAID; x1 = x0 + dx * end; y1 = y0 + dy * end; z1 = z0 + dz * end;
    for (let i = 0; i < floors.length; i++) {
      if (floorEnds.apart(i, x0, y0, z0, x1, y1, z1)) continue;
      const f = floors[i]!;
      if (f.relief) {
        const t = f.relief.meets(origin, direction, Math.min(distance, end)), pool = this.surface(origin, direction, f.rect);
        if (pool < Math.min(t, distance, end)) { distance = pool; floor = false; continue; }
        if (!(t > SAME && t < distance && t < end)) continue;
        const x = x0 + dx * t, z = z0 + dz * t, y = y0 + dy * t;
        if (!within(f.rect, x, z)) continue;
        distance = t; floor = y0 > y && this.floorsAt(x, z).some((h) => Math.abs(h - y) < FLUSH);
        continue;
      }
      const slope = f.rise ? (f.rise.y1 - f.y) / (f.rise.axis === 'x' ? f.rect.w : f.rect.d) : 0, along = f.rise?.axis === 'z' ? 2 : 0, start = along === 2 ? f.rect.z : f.rect.x;
      const fall = direction[1] - slope * direction[along]!, t = (f.y + slope * (origin[along]! - start) - origin[1]) / fall;
      // A floor and the top of the slab under it are met together, and it is the floor that counts.
      if (!(t > SAME && t < distance && t < end)) continue;
      const x = origin[0] + direction[0] * t, z = origin[2] + direction[2] * t, y = origin[1] + direction[1] * t;
      if (!within(f.rect, x, z)) continue;
      const open = this.floorsAt(x, z).some((h) => Math.abs(h - y) < FLUSH);
      // Water stops the ray; the part of a floor that a stairwell leaves out does not.
      if (!open && !this.flooded(x, z, y)) continue;
      distance = t; floor = open && fall < 0;
    }
    if (wall < distance && !(floor && distance < wall + LAID)) { distance = wall; floor = false; }
    return distance <= far ? { distance, floor, point: [origin[0] + direction[0] * distance, origin[1] + direction[1] * distance, origin[2] + direction[2] * distance] } : null;
  }

  private step([x, y, z]: Vec3, dx: number, dz: number): Vec3 | null {
    let [nx, nz] = this.beside(x + dx, z + dz, y), floor = this.floorAt(nx, nz, y);
    if (floor === null || !this.blocked(nx, nz, floor)) return floor === null ? null : [nx, floor, nz];
    // Some things are only met at the new height, such as a railing overhead on the way up.
    [nx, nz] = this.beside(nx, nz, floor); floor = this.floorAt(nx, nz, y);
    return floor === null || this.blocked(nx, nz, floor) ? null : [nx, floor, nz];
  }

  /** How much less room a visitor needs here beside a solid. */
  private slim(x: number, z: number, y: number, body: Body): (c: Aabb) => number {
    if (body !== VISITOR) return () => 0;
    const winding = this.winders.at(x, z).some((f) => within(f.rect, x, z) && Math.abs(heightOf(f, x, z) - y) <= STEP);
    return (c) => (winding || c.max[1] - c.min[1] < HIPS ? SIDEWAYS : 0);
  }

  /** Whether a low solid carries a floor where a visitor meets it, such as a landing or a deck: one steps onto those. */
  private mounted({ min, max }: Aabb, x: number, z: number, y: number, body: Body): boolean {
    if (body !== VISITOR || max[1] > y + STEP) return false;
    const px = clamp(x, min[0], max[0]), pz = clamp(z, min[2], max[2]), d = Math.hypot(px - x, pz - z) || 1;
    const floor = this.floorAt(clamp(px + (px - x) / d * LAID, min[0], max[0]), clamp(pz + (pz - z) / d * LAID, min[2], max[2]), y);
    return floor !== null && floor > max[1] - LAID;
  }

  /** Whether someone or something at a height is in water, or only just over it. */
  flooded(x: number, z: number, y: number): boolean {
    return this.waters.some((w) => y < w.surface + FREEBOARD && y > w.surface - HEADROOM && wet(w, x, z));
  }

  /** The surface of the water at a point, or null on dry land. */
  water(x: number, z: number): number | null { return this.waters.reduce((top: number | null, w) => (wet(w, x, z) ? Math.max(top ?? -Infinity, w.surface) : top), null); }

  /** Metres along a ray to where it meets open water on a lot whose ground follows its bed, or infinity. */
  private surface([ox, oy, oz]: Vec3, [dx, dy, dz]: Vec3, rect: Rect): number {
    let least = Infinity;
    if (dy < 0) for (const w of this.waters) { const t = (w.surface - oy) / dy, x = ox + dx * t, z = oz + dz * t; if (t > SAME && t < least && within(rect, x, z) && wet(w, x, z)) least = t; }
    return least;
  }
}

/** Bottom and top of a solid, for a stair where it is closest to a point. */
function span({ stair, min, max }: Solid, x: number, z: number): readonly [bottom: number, top: number] {
  if (!stair) return [min[1], max[1]];
  const top = heightOf(stair, x, z);
  return [top - FLIGHT, top];
}

/** Whether a solid stands in the way of a body with its feet at `y`. The way onto a stair and the way under it are the floors' business. */
function overlaps(c: Solid, x: number, z: number, y: number, body: Body): boolean {
  if (c.stair && within(c.stair.rect, x, z)) return false;
  const [bottom, top] = span(c, x, z);
  return top > y + (c.stair && body === VISITOR ? STEP : body[0]) && bottom < y + body[1];
}

/** Treads, risers and strings are solid too, but they are what one walks on. */
function carries(stair: Walkable, c: Aabb): boolean {
  const { x, z, w, d } = stair.rect, slack = 0.12;
  if (c.min[0] < x - slack || c.max[0] > x + w + slack || c.min[2] < z - slack || c.max[2] > z + d + slack) return false;
  const a = heightOf(stair, c.min[0], c.min[2]), b = heightOf(stair, c.max[0], c.max[2]);
  return c.max[1] <= Math.max(a, b) + 0.3 && c.max[1] >= Math.min(a, b) - 0.35;
}

/** The landing on top of a winding stair is a turned wedge: the box around it also covers the last treads, where one climbs past it. */
const tops = ({ min, max }: Aabb, { rect: { x, z, w, d }, y }: Walkable): boolean => max[1] - min[1] < LAID && y < max[1] && y > max[1] - HEADROOM && min[0] < x + w && max[0] > x && min[2] < z + d && max[2] > z;

/** Short floors across the gaps between neighbors: the depth of a wall, or the joint between a stair and its landing. */
function thresholds(floors: readonly Floor[]): Floor[] {
  const out: Floor[] = [];
  for (const axis of ['x', 'z'] as const) {
    const [across, size, span] = axis === 'x' ? ['z', 'w', 'd'] as const : ['x', 'd', 'w'] as const, level = (f: Walkable, at: number): number => heightOf(f, axis === 'x' ? at : f.rect.x, axis === 'x' ? f.rect.z : at);
    for (const a of floors) for (const b of floors) {
      const end = a.rect[axis] + a.rect[size], start = b.rect[axis], gap = start - end;
      if (gap <= SAME || gap > GAP) continue;
      if (a.relief || b.relief) {
        // Between a lot and its sidewalk there is ground too, whatever its height.
        const from = Math.max(a.rect[across], b.rect[across]), to = Math.min(a.rect[across] + a.rect[span], b.rect[across] + b.rect[span]);
        if (to > from) out.push({ rect: axis === 'x' ? { x: end, z: from, w: gap, d: to - from } : { x: from, z: end, w: to - from, d: gap }, y: a.y, ground: true, relief: (a.relief ?? b.relief)! });
        continue;
      }
      // A stair that climbs along the gap has no single height there.
      if ( (a.rise && a.rise.axis !== axis) || (b.rise && b.rise.axis !== axis)) continue;
      const from = Math.max(a.rect[across], b.rect[across]), to = Math.min(a.rect[across] + a.rect[span], b.rect[across] + b.rect[span]), y = level(a, end), y1 = level(b, start);
      if (to - from < 2 * RADIUS || Math.abs(y1 - y) > STEP) continue;
      out.push({ rect: axis === 'x' ? { x: end, z: from, w: gap, d: to - from } : { x: from, z: end, w: to - from, d: gap }, y, ...(Math.abs(y1 - y) > SAME ? { rise: { axis, y1 } } : {}) });
    }
  }
  return out;
}
