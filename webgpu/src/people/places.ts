import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan, PlanItem, PlanRoom } from '../scene/plan';
import type { WalkSpace } from '../navigation/WalkSpace';
import { clamp, minus, plus } from './rig';
import type { Spot } from './types';

/** What is needed of a plan to find where one can be in it. */
export type SpotPlan = Pick<HomePlan, 'items' | 'rooms' | 'glazing' | 'batches' | 'anchors' | 'storeys' | 'colliders'>;
/** What a spot is good for: what the types of `Spot` do not say. */
export type Use = 'sit' | 'window' | 'counter' | 'sink' | 'stove' | 'desk' | 'table' | 'shelf' | 'plant' | 'core' | 'open';
export interface Place extends Spot { use: Use; /** A chair drawn up to a table: nobody gets between the two on foot, so whoever sits here goes out as a figure beside it and comes up seated. */ tucked?: boolean }

/** Things to sit on, by what they are called, and those among them that are soft. Beds are nobody's business. */
const SEATS = /sofa|sectional|loveseat|chair|driver-seat|bench|stool|glider|daybed|pouf|ottoman|low-seat|patio-set|outdoor-sofa|picnic-table|chaise/, NO_SEAT = /weight-bench|workbench|potting|drawer-bench|storage-bench-tall|bed-bench|changing|cushion-set|armoire/, SOFT = /sofa|sectional|loveseat|armchair|lounge|club|barrel|slipper|glider|daybed|pouf|ottoman|chaise|cushioned|upholstered/;
const COUNTERS = /^(counter-run|sink-run|range|kitchen-island|breakfast-bar|corner-run|work-bench|workbench|drawer-bench|potting-bench|kitchen-cart|reception-desk|cash-desk|display-table)$/, DESKS = /^(standing-desk|desk-set|writing-desk|office-desk|core-desk)$/, SHELVES = /^(bookshelf|low-bookshelf|ladder-shelf|cube-storage|open-shelving|record-player)$/;
const PLANTS = /palm|plant|monstera|fiddle|fern|lily|bird-of-paradise|calathea|ivy|cactus|trough-planter|herb-pots|orchid|jade|flower-pots|olive-tree/, CORE = /^(companion-core|core-kit)$/;
/** What one stands at with something in hand. Low ones are for whoever sits beside them. */
const TABLES = /-table$|^(patio-set|picnic-table|table-papers|credenza|media-credenza|sideboard|buffet|console-table|lowboy-dresser|kitchen-table)$/, NO_TABLE = /coffee-table|side-table|bedside|nesting|end-table|^display-table$|table-saw|ping-pong|pool-table/;
/** What is drawn up to tables and desks. */
const CHAIR = /^(dining|task|windsor|shell|conference|side|spindle|bentwood|ladder|wishbone|cane|metal|folding|school|desk|office)[a-z-]*chair$|bar-stool|counter-stool|work-stool|driver-seat/;
/** Rooms where nobody follows anyone. */
const PRIVATE = /bath|ensuite|en-suite|powder|toilet|\bwc\b|shower|restroom|closet|dressing|kid|child|nursery/i;
/** Height of a seat, and metres of it that a body needs from its back to its front and from side to side. */
const LOW = 0.34, HIGH = 0.84, WIDE = 0.56;
/** Metres between two heights that are looked up on a thing. */
const CELL = 0.05;
/** Metres from the hips of somebody seated to the back of the seat, and to its front at most. */
const TO_BACK = 0.2, TO_FRONT = 0.33;
/** Metres from the middle of somebody to the thing that he stands at. */
const AT_COUNTER = 0.27, AT_WINDOW = 0.55, AT_SHELF = 0.5, AT_PLANT = 0.48, AT_TABLE = 0.3;

const facingOf = (turn: number): readonly [number, number] => { const a = turn * Math.PI / 180; return [Math.sin(a), Math.cos(a)]; };
/** A place on a thing, in the frame of the home: `u` to its left as it faces, `v` ahead. */
const on = ({ at, turn }: Pick<PlanItem, 'at' | 'turn'>, u: number, v: number, y: number): Vec3 => { const [s, c] = facingOf(turn); return [at[0] + u * c + v * s, y, at[2] - u * s + v * c]; };

/** The heights of the top of a thing, looked up in what is really built. */
class Relief {
  readonly wide: number;
  readonly deep: number;
  private readonly heights: Float32Array;

  constructor({ at, turn, size }: PlanItem, zone: number, batches: SpotPlan['batches'], most: number) {
    const nu = this.wide = Math.max(1, Math.round(size[0] / CELL)), nv = this.deep = Math.max(1, Math.round(size[2] / CELL)), [s, c] = facingOf(turn), out = this.heights = new Float32Array(nu * nv).fill(-1), reach = Math.hypot(size[0], size[2]) / 2 + 0.1;
    const local = (x: number, z: number): readonly [number, number] => { const dx = x - at[0], dz = z - at[2]; return [(dx * c - dz * s) / CELL + nu / 2, (dx * s + dz * c) / CELL + nv / 2]; };
    for (const { kind, positions: p, indices, ranges } of batches) {
      if (kind !== 'surface' && kind !== 'thin') continue;
      for (const range of ranges) {
        const { min, max } = range.bounds;
        if (range.zone !== zone || min[0] > at[0] + reach || max[0] < at[0] - reach || min[2] > at[2] + reach || max[2] < at[2] - reach || max[1] < at[1] + 0.2) continue;
        for (let i = range.start; i < range.start + range.count; i += 3) {
          const a = indices[i]! * 3, ax = p[a]!, az = p[a + 2]!;
          if (Math.abs(ax - at[0]) > reach + 1.5 || Math.abs(az - at[2]) > reach + 1.5) continue;
          const b = indices[i + 1]! * 3, d = indices[i + 2]! * 3, ay = p[a + 1]! - at[1], by = p[b + 1]! - at[1], dy = p[d + 1]! - at[1];
          if (Math.min(ay, by, dy) > most || Math.max(ay, by, dy) < 0.2) continue;
          const [au, av] = local(ax, az), [bu, bv] = local(p[b]!, p[b + 2]!), [du, dv] = local(p[d]!, p[d + 2]!), area = (bu - au) * (dv - av) - (du - au) * (bv - av);
          if (Math.abs(area) < 1e-5) continue;
          for (let v = Math.max(0, Math.ceil(Math.min(av, bv, dv) - 0.5)); v < Math.min(nv, Math.max(av, bv, dv) + 0.5); v++) for (let u = Math.max(0, Math.ceil(Math.min(au, bu, du) - 0.5)); u < Math.min(nu, Math.max(au, bu, du) + 0.5); u++) {
            const px = u + 0.5 - au, pv = v + 0.5 - av, m = (px * (dv - av) - (du - au) * pv) / area, n = ((bu - au) * pv - px * (bv - av)) / area;
            if (m < -1e-3 || n < -1e-3 || m + n > 1.002) continue;
            const y = ay + (by - ay) * m + (dy - ay) * n;
            if (y <= most && y > out[v * nu + u]!) out[v * nu + u] = y;
          }
        }
      }
    }
  }
  at(u: number, v: number): number { return u < 0 || v < 0 || u >= this.wide || v >= this.deep ? -1 : this.heights[v * this.wide + u]!; }
  /** The place of a cell against the middle of the thing. */
  u(cell: number): number { return (cell + 0.5 - this.wide / 2) * CELL; }
  v(cell: number): number { return (cell + 0.5 - this.deep / 2) * CELL; }
}

/** Places on top of a thing where something can be laid: where nothing else lies, a hand's breadth from its edge. */
export function flatsOf(item: PlanItem, zone: number, batches: SpotPlan['batches']): Vec3[] {
  const relief = new Relief(item, zone, batches, 1.25), count = new Map<number, number>(), out: Vec3[] = [];
  for (let v = 0; v < relief.deep; v++) for (let u = 0; u < relief.wide; u++) { const h = Math.round(relief.at(u, v) * 50) / 50; if (h > 0.34) count.set(h, (count.get(h) ?? 0) + 1); }
  const [top] = [...count].sort((a, b) => b[1] - a[1])[0] ?? [];
  if (top === undefined) return out;
  const flat = (u: number, v: number): boolean => Math.abs(relief.at(u, v) - top) < 0.022;
  for (let v = 1; v < relief.deep - 1; v++) for (let u = 1; u < relief.wide - 1; u++) if ([-2, -1, 0, 1, 2].every((i) => [-2, -1, 0, 1, 2].every((k) => flat(u + i, v + k) || (relief.at(u + i, v + k) < 0 && Math.abs(i) + Math.abs(k) > 2)))) out.push(on(item, relief.u(u), relief.v(v), item.at[1] + relief.at(u, v)));
  return out;
}

/** Seats of a thing: where hips go, against its middle, and the height of the seat there. */
export function seatsOf(item: PlanItem, zone: number, batches: SpotPlan['batches']): { u: number; v: number; y: number }[] {
  const relief = new Relief(item, zone, batches, 1.25), found: { u: number; v: number; y: number }[] = [], columns: ({ v: number; y: number } | null)[] = [];
  for (let u = 0; u < relief.wide; u++) {
    // From the front back: where the seat begins, and where something rises behind it.
    let front = -1, back = -1, y = 0;
    for (let v = relief.deep - 1; v >= 0; v--) {
      const h = relief.at(u, v);
      if (front < 0) { if (h > LOW && h < HIGH) { front = v; y = h; back = v; } continue; }
      if (h > y + 0.13) break;
      // Between two slats one looks through to the ground, and the seat goes on behind.
      if (h < y - 0.1) { const next = relief.at(u, v - 1); if (next < y - 0.1 || next > y + 0.13) break; continue; }
      // Cushions swell toward their middle.
      y = Math.max(y, Math.min(h, y + 0.05)); back = v;
    }
    const deep = (front - back + 1) * CELL;
    if (front < 0 || deep < 0.28) { columns.push(null); continue; }
    const from = relief.v(back) - CELL / 2, to = relief.v(front) + CELL / 2;
    columns.push({ v: Math.max(Math.min(from + TO_BACK, (from + to) / 2 + 0.03), to - TO_FRONT), y });
  }
  for (let u = 0; u < columns.length;) {
    const first = columns[u];
    if (!first) { u++; continue; }
    let end = u;
    while (columns[end] && Math.abs(columns[end]!.y - first.y) < 0.09 && Math.abs(columns[end]!.v - first.v) < 0.16) end++;
    const wide = (end - u) * CELL;
    if (wide >= 0.28) { const n = Math.max(1, Math.floor((wide + 0.06) / WIDE)); for (let i = 0; i < n; i++) { const middle = u + (end - u) * (i + 0.5) / n, own = columns[Math.floor(middle)]!; found.push({ u: relief.u(middle - 0.5), v: own.v, y: own.y }); } }
    u = Math.max(end, u + 1);
  }
  return found;
}

/**
 * Finds where one can be in a home: on its seats, before its windows, at its counters, desks and shelves, beside its plants and its Core. Everything is worked out from the plan and from what is
 * built, by room, use and thing, and only what can be walked to from the front door counts.
 */
export function placesOf(plan: SpotPlan, space: WalkSpace, from: Vec3): Place[] { const work = survey(plan, space, from); for (;;) { const step = work.next(); if (step.done) return step.value; } }
/** The same, a few milliseconds at a time. */
export function* survey(plan: SpotPlan, space: WalkSpace, from: Vec3): Generator<void, Place[]> {
  const out: Place[] = [], counts = new Map<string, number>(), rooms = new Map(plan.rooms.map((r, i) => [r.id, { room: r, zone: i }]));
  const free = (r: PlanRoom): boolean => !r.whose && !PRIVATE.test(r.name) && !PRIVATE.test(r.id);
  /** Whether one gets there from the front door, the last steps in a straight line. */
  const reached = (at: Vec3): boolean => { const near = space.grid.nearest(at, 0.6, from); return near !== null && (Math.hypot(near[0] - at[0], near[2] - at[2]) < 0.02 || space.clear(near, at, 0.2)); };
  /** Whether anything but the seat itself is within so many metres of an upright line. */
  const touched = ({ at, size }: PlanItem, [x, , z]: Vec3, low: number, high: number, near: number): boolean => {
    const own = Math.hypot(size[0], size[2]) / 2 + 0.06;
    return plan.colliders.some(({ min, max }) => min[0] < x + near && max[0] > x - near && min[2] < z + near && max[2] > z - near && min[1] < high && max[1] > low && !(min[0] > at[0] - own && max[0] < at[0] + own && min[2] > at[2] - own && max[2] < at[2] + own));
  };
  /** Where hands are on the table that is drawn up to a chair. */
  const tableOf = ([x, , z]: Vec3, seat: number): { hands?: Vec3 } => { const top = Math.max(...plan.colliders.filter(({ min, max }) => min[0] < x && max[0] > x && min[2] < z && max[2] > z && max[1] > seat + 0.14 && max[1] < seat + 0.4).map((c) => c.max[1])); return Number.isFinite(top) ? { hands: [x, top, z] } : {}; };
  /** The nearest place to stand from which somebody gets to `feet` in a few steps, past whatever stands around a seat. */
  const beside = (item: PlanItem, feet: Vec3): Vec3 | null => {
    const near = space.landing(feet, 0.55);
    return near && Math.abs(near[1] - feet[1]) < 0.2 && [0, 0.25, 0.5, 0.75].every((t) => !touched(item, plus(feet, minus(near, feet), t), feet[1] + 0.25, feet[1] + 1.1, 0.07)) && reached(near) ? near : null;
  };
  /** The same for a place to stand at. */
  const approach = (stand: Vec3, reach: number): Vec3 | null => {
    const near = space.landing(stand, reach);
    return near && Math.abs(near[1] - stand[1]) < 0.2 && space.clear(near, stand, 0.15, 0.2) && reached(near) ? near : null;
  };
  const add = (use: Use, room: PlanRoom, item: string, spot: Pick<Spot, 'kind' | 'at' | 'turn' | 'approach' | 'height' | 'hands'> & { tucked?: boolean }): void => {
    if (out.some((o) => Math.hypot(o.at[0] - spot.at[0], o.at[2] - spot.at[2]) < 0.35 && Math.abs(o.at[1] - spot.at[1]) < 1 && o.use === use)) return;
    const name = `${room.id}/${item}`, n = counts.get(name) ?? 0;
    counts.set(name, n + 1);
    out.push({ id: n === 0 ? name : `${name}/${n + 1}`, room: room.id, item, use, ...spot, turn: ((spot.turn % 360) + 360) % 360 });
  };
  for (const item of plan.items) {
    yield;
    const known = rooms.get(item.zone);
    if (!known || !free(known.room)) continue;
    const { room, zone } = known, { type, at, turn, size } = item, floor = space.floorAt(at[0], at[2], at[1], 0.3) ?? at[1];
    if (SEATS.test(type) && !NO_SEAT.test(type) && Math.abs(at[1] - floor) < 0.12) {
      const sets = /patio-set|picnic-table|umbrella-table/.test(type) ? [] : seatsOf(item, zone, plan.batches);
      for (const { u, v, y } of sets) {
        const hips = on(item, u, v, at[1] + y - (SOFT.test(type) ? 0.025 : 0)), feet: Vec3 = on(item, u, v + 0.43, floor), start = beside(item, feet);
        if (start) { add('sit', room, type, { kind: 'seat', at: hips, turn, approach: start, height: hips[1] - floor }); continue; }
        // The table has to leave room for a body, which a cupboard before a chair does not.
        const chest = on(item, u, v + 0.02, floor), side = CHAIR.test(type) && !touched(item, chest, hips[1] + 0.22, hips[1] + 0.6, 0.12) ? space.landing(on(item, u, v, floor), 0.95) : null;
        if (side && Math.abs(side[1] - floor) < 0.2 && reached(side)) add('sit', room, type, { kind: 'seat', at: hips, turn, approach: side, height: hips[1] - floor, tucked: true, ...tableOf(on(item, u, v + 0.38, floor), hips[1]) });
      }
    } else if (COUNTERS.test(type) || DESKS.test(type) || SHELVES.test(type)) {
      if (Math.abs(at[1] - floor) > 0.12) continue;
      const desk = DESKS.test(type), shelf = SHELVES.test(type), sides = type === 'kitchen-island' ? [0, 180] : [0], n = shelf ? 1 : Math.max(1, Math.floor(size[0] / 0.95));
      const relief = shelf ? null : new Relief(item, zone, plan.batches, 1.25);
      for (const side of sides) for (let i = 0; i < n; i++) {
        const facing = { at, turn: turn + side }, u = size[0] * ((i + 0.5) / n - 0.5), away = size[2] / 2 + (shelf ? AT_SHELF : AT_COUNTER), stand = on(facing, u, away, floor);
        // What stands on a top does not count as its height.
        let top = Infinity;
        // Along the edge, where neither a basin nor a hob is.
        if (relief) for (let k = 1; k < 4; k++) { const h = relief.at(clamp(Math.round((side ? -u : u) / CELL + relief.wide / 2 - 0.5), 0, relief.wide - 1), side ? k : relief.deep - 1 - k); if (h > 0.6 && h < top) top = h; }
        if (relief && (!Number.isFinite(top) || top > 1.2 || (desk && top < 0.9))) continue;
        const start = approach(stand, 0.45);
        if (!start || space.blocked(stand[0], stand[2], floor, 0.2)) continue;
        add(shelf ? 'shelf' : desk ? 'desk' : /sink/.test(type) ? 'sink' : type === 'range' ? 'stove' : 'counter', room, type, { kind: 'stand', at: stand, turn: turn + side + 180, approach: start, height: relief ? top : 0, ...(relief && { hands: on(facing, u, size[2] / 2 - 0.12, at[1] + top) }) });
      }
    } else if (TABLES.test(type) && !NO_TABLE.test(type) && size[1] > 0.6 && size[1] < 1.15 && Math.abs(at[1] - floor) < 0.12) {
      // Between its chairs, from the side with the most room.
      let done = false;
      for (const side of [0, 180, 90, -90]) for (const share of [0, 0.3, -0.3, 0.45, -0.45]) {
        if (done) continue;
        const wide = side % 180 === 0 ? size[0] : size[2], deep = side % 180 === 0 ? size[2] : size[0], facing = { at, turn: turn + side }, stand = on(facing, wide * share, deep / 2 + AT_TABLE, floor);
        if (space.blocked(stand[0], stand[2], floor, 0.2) || space.floorAt(stand[0], stand[2], floor, 0.05) === null) continue;
        const start = approach(stand, 0.4);
        if (!start) continue;
        add('table', room, type, { kind: 'stand', at: stand, turn: turn + side + 180, approach: start, height: size[1], hands: on(facing, wide * share, deep / 2 - 0.14, at[1] + size[1]) });
        done = true;
      }
    } else if (PLANTS.test(type) || CORE.test(type)) {
      const core = CORE.test(type), low = at[1] - floor > 1.2;
      if (low) continue;
      // From whichever side there is room.
      for (const side of [0, 45, -45, 90, -90, 135, -135, 180]) {
        const stand = on({ at, turn: turn + side }, 0, Math.max(size[0], size[2]) / 2 + AT_PLANT, floor), start = space.blocked(stand[0], stand[2], floor, 0.24) ? null : approach(stand, 0.2);
        if (!start || space.floorAt(stand[0], stand[2], floor, 0.05) === null) continue;
        add(core ? 'core' : 'plant', room, type, { kind: 'stand', at: stand, turn: turn + side + 180, approach: start, height: 0, hands: [at[0], at[1] + (core ? size[1] : Math.min(size[1] * 0.35, 0.5)), at[2]] });
        break;
      }
    }
  }
  // The Core may stand at the back of a deep desk, on a shelf or in a room of its own, and one still has to get to it.
  if (!out.some((p) => p.use === 'core')) for (const { type, at, turn, size, zone } of plan.items) {
    const room = CORE.test(type) ? rooms.get(zone)?.room : undefined;
    if (!room || room.whose) continue;
    const ways = [0, 90, -90, 180].map((side) => { const [s, c] = facingOf(turn + side); return space.grid.nearest([at[0] + s * 0.78, room.box.min[1], at[2] + c * 0.78], 1.5, from); }), near = ways.find((w) => w && Math.abs(w[1] - room.box.min[1]) < 0.35 && !space.blocked(w[0], w[2], w[1]));
    if (near) add('core', room, type, { kind: 'stand', at: near, turn: Math.atan2(at[0] - near[0], at[2] - near[2]) * 180 / Math.PI, approach: near, height: 0, hands: [at[0], at[1] + size[1], at[2]] });
  }
  for (const { center: [x, y, z], height, outward, zone } of plan.glazing) {
    yield;
    const known = rooms.get(zone);
    if (!known?.room.indoor || !free(known.room) || Math.abs(outward[1]) > 0.3 || height < 0.7) continue;
    const { box } = known.room, floor = space.floorBelow(x - outward[0] * AT_WINDOW, z - outward[2] * AT_WINDOW, box.min[1] + 0.3);
    // A sill that one looks over, and a pane where the eyes are.
    if (floor === null || y - height / 2 - floor > 1.25 || y + height / 2 - floor < 1.6) continue;
    for (const away of [AT_WINDOW, 0.8]) {
      const stand: Vec3 = [x - outward[0] * away, floor, z - outward[2] * away], start = space.blocked(stand[0], stand[2], floor) ? null : approach(stand, 0.15);
      if (!start) continue;
      add('window', known.room, 'window', { kind: 'stand', at: stand, turn: Math.atan2(outward[0], outward[2]) * 180 / Math.PI, approach: start, height: 0 });
      break;
    }
  }
  // Somewhere to stand in every room, near its middle and out of the way of its doors.
  for (const room of plan.rooms) {
    yield;
    if (!room.indoor || !free(room)) continue;
    const { min, max } = room.box, mx = (min[0] + max[0]) / 2, mz = (min[2] + max[2]) / 2, floor = space.floorBelow(mx, mz, min[1] + 0.3), near = floor === null ? null : space.grid.nearest([mx, floor, mz], Math.max(0.5, Math.min(max[0] - min[0], max[2] - min[2]) / 2));
    if (near && near[0] > min[0] && near[0] < max[0] && near[2] > min[2] && near[2] < max[2] && Math.abs(near[1] - floor!) < 0.3 && reached(near)) add('open', room, 'floor', { kind: 'stand', at: near, turn: 0, approach: near, height: 0 });
  }
  return out;
}

const found = new WeakMap<object, Promise<Place[]>>();
/** Where one can be in this home, worked out once for everybody who asks and a few milliseconds at a time: the visitor is walking about meanwhile. */
export function placesIn(plan: SpotPlan & Pick<HomePlan, 'openings' | 'viewpoint'>, space: WalkSpace): Promise<Place[]> {
  let own = found.get(plan);
  if (!own) found.set(plan, own = (async () => {
    const from = doorstep(plan, space);
    if (!from) return [];
    for (const work = survey(plan, space, from); ;) { const end = performance.now() + 4; let step = work.next(); while (!step.done && performance.now() < end) step = work.next(); if (step.done) return step.value; await new Promise((done) => { setTimeout(done, 4); }); }
  })());
  return own;
}

/** Prefer the marked entrance. A street camera above the trees can be closer to a balcony than to the front steps. */
export function doorstep({ openings, rooms, viewpoint }: Pick<HomePlan, 'openings' | 'rooms' | 'viewpoint'>, space: WalkSpace): Vec3 | null {
  const kinds = new Map(rooms.map((r) => [r.id, r])), doors = openings.filter(({ rooms: [a, b] }) => kinds.get(a)?.indoor !== kinds.get(b)?.indoor && [a, b].every((id) => !kinds.get(id)?.whose)).map((o) => ({ ...o, away: Math.hypot(o.center[0] - viewpoint.eye[0], o.center[2] - viewpoint.eye[2]) + Math.abs(o.center[1] - viewpoint.eye[1]) * 2 + (o.halfWidth > 0.8 ? 3 : 0) })).sort((a, b) => Number(!!b.entry) - Number(!!a.entry) || a.away - b.away);
  for (const { center, normal, rooms: [first] } of doors) {
    const into = kinds.get(first)?.indoor ? -1 : 1, floor = space.floorBelow(center[0] + normal[0] * into * 0.7, center[2] + normal[2] * into * 0.7, center[1]), at = floor === null ? null : space.landing([center[0] + normal[0] * into * 0.7, floor, center[2] + normal[2] * into * 0.7], 0.6);
    if (at) return at;
  }
  return space.grid.nearest([(rooms[0]?.box.min[0] ?? 0) + 1, rooms[0]?.box.min[1] ?? 0, (rooms[0]?.box.min[2] ?? 0) + 1]);
}
