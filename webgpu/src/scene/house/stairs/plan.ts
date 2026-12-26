import { PIECES } from '../../furniture/registry';
import type { Vec2 } from '../../geometry/MeshBuilder';
import type { Rect } from '../../schema/HomeSpec';
import type { House, HouseLevel } from '../context';
import { PARTITION, SLAB, WALL_IN } from '../metric';
import type { Stairs } from '../types';
import { doorsOf, perMetre, perimeter, underGable } from '../walls';

/** What every flight keeps to: the highest riser, the shallowest going, and the clear height over a tread. */
export const STAIR = { riser: 0.19, going: 0.25, headroom: 2 } as const;
/** A going beyond this walks like a row of ledges. */
const LONG = 0.32;
/** Of a winding stair: its outer radius, and the angle of floor its last tread leaves for the landing. */
const RADIUS = 0.95, REST = 64;
/** Storeys whose floors are closer than this stand beside each other, not one over the other. */
const BESIDE = 1.9;

/** A straight flight. `at` is the middle of its lowest riser and it climbs toward (sin rot, cos rot); its last riser meets the floor above, so it has one tread less than risers. */
export interface Flight { at: Vec2; rot: number; w: number; risers: number; going: number; y0: number; y1: number }
/** `at` is its middle; `along` runs with the first flight's heading, `across` over it. */
export interface Landing { at: Vec2; rot: number; across: number; along: number; y: number }
/** Winds around `at` from the heading `start` by `sweep` degrees, counter-clockwise when positive; `rest` more of the circle is its landing. */
export interface Winding { at: Vec2; radius: number; start: number; sweep: number; rest: number; risers: number; y0: number; y1: number }
/** An edge stepped over: its middle, the heading walked, its width. */
export interface Step { at: Vec2; rot: number; w: number }
export interface StairPlan {
  spec: Stairs; from: HouseLevel; to: HouseLevel; style: 'timber' | 'colonial' | 'closed' | 'spiral'; /** World heights of the floors it joins. */ base: number; top: number;
  flights: Flight[]; landings: Landing[]; winding: Winding | null; foot: Step; head: Step;
  /** What the storey above leaves open for headroom. */
  opening: Rect[];
  /** Square metres of wall, furniture and doorway in its way, weighed. */
  trouble: number;
}

const snapped = (v: number): number => (Math.abs(v) < 1e-9 ? 0 : v);
export const heading = (rot: number): Vec2 => [snapped(Math.sin(rot * Math.PI / 180)), snapped(Math.cos(rot * Math.PI / 180))];
/** The point `left` and `along` from someone at `at` facing `rot`. */
export const ahead = (at: Vec2, rot: number, left: number, along: number): Vec2 => { const [s, c] = heading(rot); return [at[0] + c * left + s * along, at[1] - s * left + c * along]; };
export const runOf = (f: Flight): number => (f.risers - 1) * f.going;
export const riserOf = (f: { y0: number; y1: number; risers: number }): number => (f.y1 - f.y0) / f.risers;
/** The plan box around part of a frame at `at` facing `rot`. */
export function boxOf(at: Vec2, rot: number, half: number, from: number, to: number): Rect {
  const p = [ahead(at, rot, half, from), ahead(at, rot, -half, from), ahead(at, rot, half, to), ahead(at, rot, -half, to)], xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), x = Math.min(...xs), z = Math.min(...zs);
  return { x, z, w: Math.max(...xs) - x, d: Math.max(...zs) - z };
}
export const flightBox = (f: Flight, from = 0, to = runOf(f), margin = 0): Rect => boxOf(f.at, f.rot, f.w / 2 + margin, from, to);
export const landingBox = (l: Landing, margin = 0): Rect => boxOf(l.at, l.rot, l.across / 2 + margin, -l.along / 2 - margin, l.along / 2 + margin);

const CELL = 0.05, INDOORS = 1, WALL = 2, DOORWAY = 4, FLOOR = 8, LOW = 16, RAISED = 32;
/** A storey on squared paper: where a stair, or the opening over one, does not belong. */
export class Storey {
  private readonly flags: Uint8Array;
  private readonly tops: Float32Array;
  private readonly walls: Float32Array;
  private readonly x0: number; private readonly z0: number; private readonly columns: number; private readonly rows: number;
  constructor(level: HouseLevel, house: House) {
    const { footprint: rects, partitions = [], knee } = level.spec;
    this.x0 = Math.min(...rects.map((r) => r.x)) - 0.5; this.z0 = Math.min(...rects.map((r) => r.z)) - 0.5;
    this.columns = Math.ceil((Math.max(...rects.map((r) => r.x + r.w)) + 0.5 - this.x0) / CELL); this.rows = Math.ceil((Math.max(...rects.map((r) => r.z + r.d)) + 0.5 - this.z0) / CELL);
    this.flags = new Uint8Array(this.columns * this.rows); this.tops = new Float32Array(this.columns * this.rows); this.walls = new Float32Array(this.columns * this.rows);
    for (const r of rects) this.each(r, (i) => { this.flags[i]! |= FLOOR | INDOORS; });
    for (const e of perimeter(rects)) {
      // The wall's own thickness, and under a roof that comes down to a knee wall, the strip nobody can stand up in.
      const wall = rects.find((r) => (e.side === 'N' || e.side === 'S' ? r.x <= e.from + 0.01 && r.x + r.w >= e.to - 0.01 : r.z <= e.from + 0.01 && r.z + r.d >= e.to - 0.01) && [r.x, r.z, r.x + r.w, r.z + r.d].some((v) => Math.abs(v - e.line) < 0.01))?.h ?? knee;
      const strip = (deep: number): Rect => (e.side === 'N' ? { x: e.from, z: e.line, w: e.to - e.from, d: deep } : e.side === 'S' ? { x: e.from, z: e.line - deep, w: e.to - e.from, d: deep } : e.side === 'W' ? { x: e.line, z: e.from, w: deep, d: e.to - e.from } : { x: e.line - deep, z: e.from, w: deep, d: e.to - e.from });
      this.each(strip(WALL_IN), (i) => { this.flags[i]! &= ~INDOORS; });
      // Under a gable there is no slope. A design has measured its own stairs against the real slopes.
      if (wall !== undefined && wall < STAIR.headroom && !house.spec.asDrawn && underGable(house.spec.roofs ?? [], level, e.side, e.line, (e.from + e.to) / 2) === null) this.each(strip((STAIR.headroom - wall) * perMetre(house.spec.roofs ?? [], level)), (i) => { this.flags[i]! |= LOW; });
    }
    for (const p of partitions) {
      const [ax, az] = p.from, [bx, bz] = p.to, len = Math.hypot(bx - ax, bz - az), rot = Math.atan2(bx - ax, bz - az) * 180 / Math.PI;
      if (len < 0.05) continue;
      // A wall that stops short of the ceiling can stop under a stair instead.
      const tall = p.style === 'half' ? 1.1 : p.height !== undefined && p.height < level.spec.clear && doorsOf(p).length === 0 ? Math.min(p.height, 2) : 9;
      this.each(boxOf([ax, az], rot, PARTITION + CELL / 2, -CELL / 2, len + CELL / 2), (i) => { this.flags[i]! |= WALL; this.walls[i] = Math.max(this.walls[i]!, tall); });
      for (const d of doorsOf(p)) this.each(boxOf([ax, az], rot, 0.75, d.at - d.w / 2, d.at + d.w / 2), (i) => { this.flags[i]! |= DOORWAY; });
    }
    for (const { kind, run, at, w } of house.holes) if (run.level === level && kind !== 'window' && kind !== 'glass' && kind !== 'bay') {
      const deep = 0.9, from = run.side === 'N' || run.side === 'W' ? run.line : run.line - deep;
      this.each(run.side === 'N' || run.side === 'S' ? { x: at - w / 2, z: from, w, d: deep } : { x: from, z: at - w / 2, w: deep, d: w }, (i) => { this.flags[i]! |= DOORWAY; });
    }
    for (const room of level.rooms) if (Math.abs(room.floor - level.floor) > 0.02) this.each(room.bounds, (i) => { this.flags[i]! |= RAISED; });
    for (const room of level.rooms) for (const item of room.spec.items ?? []) {
      const { at, rot = 0 } = item as { at?: Vec2; rot?: number }, def = PIECES[item.type];
      // A lift runs on the stair itself.
      if (!at || item.type === 'stair-lift' || (def?.mount !== undefined && def.mount !== 'floor') || typeof item.y === 'number') continue;
      const size = (key: string, usual: number): number => { const v = (item as Record<string, unknown>)[key]; return typeof v === 'number' ? v : usual; }, r = size('r', 0), w = size('w', r > 0 ? r * 2 : def?.size[0] ?? 0.5), d = size('d', r > 0 ? r * 2 : def?.size[2] ?? 0.5), top = size('h', def?.size[1] ?? 0.9);
      this.each(boxOf(at, rot, w / 2, -d / 2, d / 2), (i) => { this.tops[i] = Math.max(this.tops[i]!, top); });
    }
  }
  private each(r: Rect, mark: (i: number) => void): void {
    const from = (v: number, origin: number): number => Math.max(0, Math.ceil((v - origin) / CELL - 0.5 - 1e-6)), to = (v: number, origin: number, n: number): number => Math.min(n - 1, Math.floor((v - origin) / CELL - 0.5 + 1e-6));
    for (let k = from(r.z, this.z0); k <= to(r.z + r.d, this.z0, this.rows); k++) for (let i = from(r.x, this.x0); i <= to(r.x + r.w, this.x0, this.columns); i++) mark(k * this.columns + i);
  }
  private index(x: number, z: number): number { const i = Math.floor((x - this.x0) / CELL), k = Math.floor((z - this.z0) / CELL); return i < 0 || k < 0 || i >= this.columns || k >= this.rows ? -1 : k * this.columns + i; }
  /** Whether a wall that reaches up to a height over the floor, or the outdoors, is at a point. */
  solid(x: number, z: number, up = 0): boolean { const flags = this.at(x, z); return !(flags & INDOORS) || ((flags & WALL) !== 0 && this.wall(x, z) > up); }
  at(x: number, z: number): number { const i = this.index(x, z); return i < 0 ? 0 : this.flags[i]!; }
  /** Whether a door opens onto a point. */
  doorway(x: number, z: number): boolean { return (this.at(x, z) & DOORWAY) !== 0; }
  /** Whether nothing stands in a rectangle but its edges. */
  free(r: Rect): boolean {
    let clear = true;
    this.each({ x: r.x + 0.12, z: r.z + 0.12, w: r.w - 0.24, d: r.d - 0.24 }, (i) => { if ((this.flags[i]! & (INDOORS | WALL | DOORWAY)) !== INDOORS || this.tops[i]! > 0) clear = false; });
    return clear;
  }
  /** Height of the furniture, and of the partition, standing at a point. */
  thing(x: number, z: number): number { const i = this.index(x, z); return i < 0 ? 0 : this.tops[i]!; }
  wall(x: number, z: number): number { const i = this.index(x, z); return i < 0 ? 0 : this.walls[i]!; }
}

/** Calls `visit` with points all over the treads and landings, their heights, and the area each stands for. */
function overTreads({ flights, landings, winding }: Shape, visit: (x: number, z: number, y: number, area: number) => boolean): void {
  // Held a little inside: the plans draw stairs up to 3 cm into the walls beside them.
  for (const f of flights) {
    const n = Math.max(3, Math.round(f.w / 0.16)), rise = riserOf(f), area = f.w / (n + 1) * f.going / 2, half = f.w / 2 - 0.07;
    for (let k = f.risers - 1; k > 0; k--) for (const part of [0.25, 0.75]) for (let i = 0; i <= n; i++) { const [x, z] = ahead(f.at, f.rot, half * (2 * i / n - 1), (k - 1 + part) * f.going); if (!visit(x, z, f.y0 + k * rise, area)) return; }
  }
  for (const l of landings) {
    const n = Math.max(3, Math.round(l.across / 0.16)), m = Math.max(3, Math.round(l.along / 0.16)), area = l.across * l.along / ((n + 1) * (m + 1));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [x, z] = ahead(l.at, l.rot, (l.across / 2 - 0.07) * (2 * i / n - 1), (l.along / 2 - 0.07) * (2 * j / m - 1)); if (!visit(x, z, l.y, area)) return; }
  }
  if (winding) for (let k = 1; k < winding.risers; k++) for (const r of [0.3, 0.6, 0.93]) { const [x, z] = ahead(winding.at, winding.start + winding.sweep * (k - 0.5) / (winding.risers - 1), 0, winding.radius * r); if (!visit(x, z, winding.y0 + k * riserOf(winding), Math.pow(winding.radius, 2) * Math.PI / (3 * winding.risers))) return; }
}

/** Whether someone with their feet at `y` would be inside another stair here, or have one close over them. */
function crosses({ flights, landings, winding }: StairPlan, x: number, z: number, y: number): boolean {
  const near = (h: number): boolean => h < y + STAIR.headroom && h > y - STAIR.headroom, local = (at: Vec2, rot: number): Vec2 => { const [s, c] = heading(rot), dx = x - at[0], dz = z - at[1]; return [dx * c - dz * s, dx * s + dz * c]; };
  return landings.some((l) => { const [a, b] = local(l.at, l.rot); return near(l.y) && Math.abs(a) < l.across / 2 - 0.02 && Math.abs(b) < l.along / 2 - 0.02; })
    || flights.some((f) => { const [a, b] = local(f.at, f.rot); return Math.abs(a) < f.w / 2 - 0.02 && b > 0 && b < runOf(f) && near(f.y0 + (Math.floor(b / f.going) + 1) * riserOf(f)); })
    || (winding !== null && Math.hypot(x - winding.at[0], z - winding.at[1]) < winding.radius && y < winding.y1 && y > winding.y0 - STAIR.headroom);
}

type Shape = Pick<StairPlan, 'flights' | 'landings' | 'winding' | 'foot' | 'head'>;
interface Wish { shape: Shape; /** How far it strays from what was drawn. */ strays: number }

const sheets = new WeakMap<HouseLevel, Storey>();
export function storeyOf(house: House, level: HouseLevel): Storey { let s = sheets.get(level); if (!s) sheets.set(level, s = new Storey(level, house)); return s; }

const known = new WeakMap<House, StairPlan[]>();
/** Finds room for every stair of a home, lowest first: each keeps its kind and its place where the taller storeys allow it. */
export function planStairs(house: House): StairPlan[] {
  const done = known.get(house);
  if (done) return done;
  const plans: StairPlan[] = [];
  known.set(house, plans);
  for (const from of [...house.levels].sort((p, q) => p.floor - q.floor)) for (const spec of [from.spec.stairs ?? []].flat()) {
    const to = house.levels.find((l) => l.id === spec.to);
    if (!to || to.floor <= from.floor + 0.1) { house.problem(`stairs: ${from.id} climbs to ${spec.to}, which is not above it`); continue; }
    plans.push(fit(house, spec, from, to, storeyOf(house, from), storeyOf(house, to), plans));
  }
  return plans;
}

function fit(house: House, spec: Stairs, from: HouseLevel, to: HouseLevel, below: Storey, above: Storey, others: readonly StairPlan[]): StairPlan {
  const at = spec.at as Vec2, base = house.roomAt(from.id, at[0], at[1])?.floor ?? from.floor, under = to.floor - SLAB, beside = to.floor - from.floor < BESIDE, wells = others.filter((o) => o.to === from).flatMap((o) => o.opening);
  /** What stands in a strip of floor as wide as the step, starting at it and leading away. */
  const strip = (storey: Storey, at: Vec2, rot: number, w: number, wells: readonly Rect[]): number => {
    let sum = 0;
    const even = storey === above || Math.abs(base - from.floor) < 0.02 ? 0 : RAISED;
    for (let i = 0; i <= 4; i++) for (const reach of beside && storey === above ? [0.52, 0.72] : [0.12, 0.32, 0.52, 0.72]) {
      const [x, z] = ahead(at, rot, w * (i / 4 - 0.5) * 0.9, reach), flags = storey.at(x, z);
      sum += w * 0.04 * ((flags & INDOORS ? 0 : 160) + (flags & WALL ? 160 : 0) + (flags & LOW ? 60 : 0) + ((flags & RAISED) === even ? 0 : 60) + (storey.thing(x, z) > 0 ? 10 : 0) + (wells.some((r) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d) ? 160 : 0));
    }
    return sum;
  };
  const trouble = (shape: Shape, limit: number): number => {
    const { foot, head, flights: [first] } = shape;
    let sum = strip(above, head.at, head.rot, head.w, []), way = strip(below, foot.at, foot.rot + 180, foot.w, wells);
    // Where a wall is close in front of it, the lowest treads can still be stepped on from the side.
    if (way > 8 && first && first.risers > 3) for (const side of [1, -1] as const) way = Math.min(way, 8 + strip(below, ahead(foot.at, foot.rot, side * foot.w / 2, first.going), foot.rot + side * 90, first.going * 2, wells));
    sum += way;
    if (sum < limit) overTreads(shape, (x, z, y, area) => {
      if (y - 0.3 < from.ceiling) { const flags = below.at(x, z); sum += area * ((flags & INDOORS ? 0 : 400) + (below.wall(x, z) > Math.max(0, y - 0.15 - from.floor) ? 400 : 0) + (flags & DOORWAY && !beside && y < from.floor + 1.9 ? 35 : 0) + (below.thing(x, z) > Math.max(0, y - 0.3 - from.floor) ? 14 : 0)); }
      const flags = above.at(x, z);
      if (beside) sum += flags & FLOOR ? area * 400 : 0;
      else if (y + STAIR.headroom > under) sum += area * ((flags & INDOORS ? 0 : 400) + (flags & WALL ? 300 : 0) + (flags & DOORWAY ? 60 : 0) + (flags & LOW && y > to.floor - 1 ? 60 : 0) + (flags & RAISED ? 200 : 0) + (above.thing(x, z) > 0 ? 30 : 0));
      if (others.some((o) => crosses(o, x, z, y))) sum += area * 400;
      return sum < limit;
    });
    return sum;
  };
  let best: Shape | null = null, least = Infinity;
  const search = (wishes: Iterable<Wish>): void => {
    for (const { shape, strays } of [...wishes].sort((p, q) => p.strays - q.strays)) { if (strays >= least) break; const c = strays + trouble(shape, least - strays); if (c < least) { least = c; best = shape; } }
  };
  search(asDrawn(spec, base, to.floor, at));
  // No room for it straight: let it turn, or wind.
  if (least > 9 && spec.type !== 'spiral' && !beside) search(turned(spec, base, to.floor, at));
  const shape = best!, plan: StairPlan = { spec, from, to, style: shape.winding ? 'spiral' : spec.type === 'L' || spec.type === 'U' ? spec.style ?? 'timber' : spec.type === 'spiral' ? 'timber' : spec.type, base, top: to.floor, ...shape, opening: [], trouble: least };
  if (!beside) {
    plan.opening = openingOver(plan, under);
    // Over flights side by side one plain opening is better than an angled one, if nothing stands there.
    if (plan.flights.length > 1 && Math.abs(plan.flights[0]!.rot - plan.flights[1]!.rot) === 180) { const whole = upTo(around(plan.flights.map((f) => flightBox(f, 0, runOf(f), 0.05)).concat(plan.opening)), plan, 4); if (above.free(whole)) plan.opening = [whole]; }
  }
  return plan;
}

const SIDEWAYS = [0, 0.05, -0.05, 0.1, -0.1, 0.15, -0.15, 0.2, -0.2, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6, 0.8, -0.8, 1, -1, 1.2, -1.2] as const;
const widthOf = (spec: Stairs): number => spec.w ?? (spec.type === 'colonial' || spec.style === 'colonial' ? 1.2 : 1.1);
const risersFor = (rise: number): number => Math.max(2, Math.ceil(rise / STAIR.riser - 1e-6));
const footOf = (f: Flight): Step => ({ at: f.at, rot: f.rot, w: f.w });
const headOf = (f: Flight): Step => ({ at: ahead(f.at, f.rot, 0, runOf(f)), rot: f.rot, w: f.w });
const round = (rot: number): number => ((rot % 360) + 360) % 360;

/** The stair its spec draws, moved and stretched. */
function* asDrawn(spec: Stairs, y0: number, y1: number, at: Vec2): Generator<Wish> {
  const rot = spec.rot ?? 0, w = widthOf(spec), n = risersFor(y1 - y0);
  if (spec.type === 'spiral') { for (const radius of [RADIUS, 0.88, 0.8]) for (const x of [0, 0.06, -0.06, 0.12, -0.12, 0.2, -0.2]) for (const z of [0, 0.06, -0.06, 0.12, -0.12, 0.2, -0.2]) yield* winding([at[0] + x, at[1] + z], y0, y1, n, Math.hypot(x, z) + (RADIUS - radius) * 8, radius); return; }
  if (spec.type === 'L' || spec.type === 'U') {
    const sign = spec.turn === 'right' ? -1 : 1, half = spec.type === 'U', drawn = (spec.run ?? 0.24 * Math.round((y1 - y0) / 0.2)) / 2, deep = spec.landing ?? w;
    for (const risers of [n, n + 1]) for (const going of [STAIR.going, 0.27]) for (const landing of new Set([deep, Math.max(0.85, w), 0.9])) for (const slim of half ? [0, 0.04, 0.08] : [0]) for (const across of SIDEWAYS) for (let back = -0.6; back <= 0.601; back += 0.05) {
      const first = half ? Math.ceil(risers / 2) : Math.min(risers - 2, Math.max(2, Math.round(risers * (spec.split ?? 0.5)))), strays = Math.abs(back) * 0.6 + Math.abs((first - 1) * going - drawn - back) * 0.4 + Math.abs(across) * 2.5 + Math.abs(landing - deep) + slim * 10 + (risers - n) * 0.3 + (0.27 - going) * 8;
      yield { shape: turning(ahead(at, rot, across, -back), rot, w - slim / 2, risers, first, going, landing, sign, half ? Math.max(0.04, (spec.gap ?? 0.1) - slim) : null, y0, y1), strays };
    }
    return;
  }
  const drawn = spec.run ?? 3.36;
  for (const risers of [n, n + 1]) {
    const going = Math.min(LONG, Math.max(STAIR.going, drawn / (risers - 1))), extra = (risers - 1) * going - drawn;
    for (const across of SIDEWAYS) for (let back = Math.min(0, extra) - 1; back <= Math.max(0, extra) + 1.001; back += 0.05) {
      const flight: Flight = { at: ahead(at, rot, across, -back), rot, w, risers, going, y0, y1 };
      yield { shape: { flights: [flight], landings: [], winding: null, foot: footOf(flight), head: headOf(flight) }, strays: Math.abs(back) * 0.6 + Math.abs(extra - back) * 0.6 + Math.abs(across) * 2.5 + (risers - n) * 0.3 };
    }
  }
}

/** Two flights and a landing. `gap` between flights that run back beside each other, null for a quarter turn. */
function turning(at: Vec2, rot: number, w: number, risers: number, first: number, going: number, landing: number, sign: 1 | -1, gap: number | null, y0: number, y1: number): Shape {
  const y = y0 + (y1 - y0) * first / risers, one: Flight = { at, rot, w, risers: first, going, y0, y1: y }, run = runOf(one), rest = { rot, along: landing, y };
  const two: Flight = gap === null
    ? { at: ahead(at, rot, sign * w / 2, run + landing / 2), rot: round(rot + sign * 90), w: Math.min(w, landing), risers: risers - first, going, y0: y, y1 }
    : { at: ahead(at, rot, sign * (w + gap), run), rot: round(rot + 180), w, risers: risers - first, going, y0: y, y1 };
  return { flights: [one, two], landings: [gap === null ? { ...rest, at: ahead(at, rot, 0, run + landing / 2), across: w } : { ...rest, at: ahead(at, rot, sign * (w + gap) / 2, run + landing / 2), across: 2 * w + gap }], winding: null, foot: footOf(one), head: headOf(two) };
}

/** Other stairs for the same place: with a quarter landing low down or high up, doubling back, or winding. */
function* turned(spec: Stairs, y0: number, y1: number, at: Vec2): Generator<Wish> {
  if (spec.type === 'L' || spec.type === 'U') return;
  const rot = spec.rot ?? 0, w = Math.max(0.7, widthOf(spec)), n = risersFor(y1 - y0), going = STAIR.going, drawn = spec.run ?? 3.36, head = ahead(at, rot, 0, drawn), landing = Math.max(0.8, w);
  for (const sign of [1, -1] as const) for (const across of [0, 0.1, -0.1, 0.25, -0.25]) for (let along = -0.6; along <= 0.601; along += 0.1) {
    const strays = 3 + Math.abs(along) * 0.6 + Math.abs(across) * 2.5;
    for (let first = 3; first <= n - 3; first++) {
      yield { shape: turning(ahead(at, rot, across, along), rot, w, n, first, going, landing, sign, null, y0, y1), strays };
      // The upper flight keeps the lane, and the lower one comes in from the side.
      const corner = ahead(head, rot, across, along - (n - first - 1) * going - landing / 2);
      yield { shape: turning(ahead(corner, rot - sign * 90, 0, -w / 2 - (first - 1) * going), round(rot - sign * 90), landing, n, first, going, w, sign, null, y0, y1), strays };
    }
    yield { shape: turning(ahead(at, rot, across, along), rot, w, n, Math.ceil(n / 2), going, landing, sign, 0.08, y0, y1), strays: strays + 1 };
  }
  for (let along = 0; along <= drawn; along += 0.25) for (const across of [0, 0.2, -0.2, 0.4, -0.4]) yield* winding(ahead(at, rot, across, along), y0, y1, n, 5 + Math.abs(across) + Math.abs(along - drawn / 2), w < 0.8 ? 0.8 : RADIUS);
}

function* winding(at: Vec2, y0: number, y1: number, risers: number, strays: number, radius = RADIUS): Generator<Wish> {
  const sweep = 360 - REST, step = sweep / (risers - 1);
  for (const quarter of [0, 90, 180, 270]) for (const sign of [1, -1] as const) {
    const start = round(quarter - sign * (sweep + REST / 2)), edge = (angle: number, out: boolean): Step => ({ at: ahead(at, angle, 0, radius), rot: round(out ? angle : angle + 180), w: radius * 0.75 });
    yield { shape: { flights: [], landings: [], winding: { at, radius, start, sweep: sign * sweep, rest: REST, risers, y0, y1 }, foot: edge(start + sign * step, false), head: edge(quarter, true) }, strays: strays + (sign < 0 ? 0.01 : 0) };
  }
}

/** Cuts a hole back to the edge its stair arrives at, where it reaches at most `slack` metres past that. */
export function upTo(r: Rect, { head, winding }: Pick<StairPlan, 'head' | 'winding'>, slack: number): Rect {
  const [s, c] = heading(head.rot), x = Math.abs(s) > 0.5, up = (x ? s : c) > 0, edge = (x ? head.at[0] : head.at[1]) + (winding ? 0.08 : 0) * (up ? 1 : -1), [from, to] = x ? [r.x, r.x + r.w] : [r.z, r.z + r.d], [side, a, b] = x ? [head.at[1], r.z, r.z + r.d] : [head.at[0], r.x, r.x + r.w];
  const past = up ? to - edge : edge - from, left = up ? edge - from : to - edge;
  if (past < 0.002 || past > slack || left < 0.1 || side < a || side > b) return r;
  return x ? { ...r, w: r.w - past, x: up ? r.x : edge } : { ...r, d: r.d - past, z: up ? r.z : edge };
}

const around = (rects: readonly Rect[]): Rect => { const x = Math.min(...rects.map((r) => r.x)), z = Math.min(...rects.map((r) => r.z)); return { x, z, w: Math.max(...rects.map((r) => r.x + r.w)) - x, d: Math.max(...rects.map((r) => r.z + r.d)) - z }; };
/** Over every tread and landing with less than head height under the storey above. */
function openingOver({ flights, landings, winding: w }: Shape, under: number): Rect[] {
  const low = (y: number): boolean => y + STAIR.headroom > under + 1e-6, out: Rect[] = [];
  if (w) out.push(boxOf(w.at, 0, w.radius + 0.08, -w.radius - 0.08, w.radius + 0.08));
  for (const f of flights) for (let k = 1; k < f.risers; k++) if (low(f.y0 + k * riserOf(f))) { out.push(flightBox(f, (k - 1) * f.going, runOf(f), 0.05)); break; }
  for (const l of landings) if (low(l.y)) out.push(landingBox(l, 0.05));
  return out;
}
