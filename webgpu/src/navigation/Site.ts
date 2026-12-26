import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan, Leaf, PlanItem, PlanRoom } from '../scene/plan';
import { Airspace } from './Airspace';
import { Ways } from './Ways';
import { beside, meets } from './doors';
import type { Lens } from './framing';
import { eyeOf, facing, headingOf, turnTo, type Pose } from './pose';
import { Showing, stoop, subjectsOf, type Subject } from './subject';
import { EYE, STEP } from './visitor';
import { heightOf, WalkSpace, type Floor, type Part } from './WalkSpace';

/** The parts of a plan that navigation reads. */
export type NavigablePlan = Pick<HomePlan, 'id' | 'rooms' | 'openings' | 'colliders' | 'walkable' | 'waters' | 'bounds' | 'viewpoint'> & Partial<Pick<HomePlan, 'shown' | 'nooks' | 'landings' | 'leaves' | 'items' | 'glazing' | 'luminaires' | 'storeys' | 'ground'>>;

/** What a visitor can push aside is at most this wide, and this high. */
const WIDE = 0.8, CHEST = 1.3;
/** Rooms a guest is shown first, and rooms one does not walk into from the street. */
const SHOWN = /living|lounge|family|great|kitchen|dining/i, PRIVATE = /bed|suite|bath|powder|closet|garage|laundry|utility|mud|pantry|stor|shop/i;

/** The solids of each thing that could be pushed aside: no wider than a chair or a potted plant, and hard only up to the chest. */
export function light({ items = [], colliders }: Pick<NavigablePlan, 'items' | 'colliders'>): Aabb[][] {
  return items.filter(({ size: [w, , d] }: PlanItem) => Math.max(w, d) <= WIDE).map(({ at: [x, y, z], size: [w, h, d], turn }) => {
    const c = Math.abs(Math.cos(turn * Math.PI / 180)), s = Math.abs(Math.sin(turn * Math.PI / 180)), rx = (w * c + d * s) / 2 + 0.04, rz = (w * s + d * c) / 2 + 0.04;
    return colliders.filter(({ min, max }) => min[0] > x - rx && max[0] < x + rx && min[2] > z - rz && max[2] < z + rz && min[1] > y - 0.1 && min[1] < y + h);
  }).filter((solids) => solids.length > 0 && Math.max(...solids.map((c) => c.max[1])) - Math.min(...solids.map((c) => c.min[1])) <= CHEST);
}

/** Half the thickness of a door leaf, and how many boxes one is made of. */
const LEAF = 0.022, PIECES = 4;
/** The solids of each door that stands open. It does so at an angle, so one box around a whole leaf would reach far into the doorway. */
function doors({ leaves = [] }: NavigablePlan): Aabb[][] {
  return leaves.map(({ from, to, y, high }) => Array.from({ length: PIECES }, (_, i): Aabb => {
    const [ax, az, bx, bz] = [i, i + 1].flatMap((k) => [from[0] + (to[0] - from[0]) * k / PIECES, from[1] + (to[1] - from[1]) * k / PIECES]) as [number, number, number, number];
    return { min: [Math.min(ax, bx) - LEAF, y, Math.min(az, bz) - LEAF], max: [Math.max(ax, bx) + LEAF, y + high, Math.max(az, bz) + LEAF] };
  }));
}

/** Whether one can step from one floor to the other somewhere along their edges. */
function meet(a: Floor, b: Floor): boolean {
  const x0 = Math.max(a.rect.x, b.rect.x) - 0.1, x1 = Math.min(a.rect.x + a.rect.w, b.rect.x + b.rect.w) + 0.1, z0 = Math.max(a.rect.z, b.rect.z) - 0.1, z1 = Math.min(a.rect.z + a.rect.d, b.rect.z + b.rect.d) + 0.1;
  return x0 < x1 && z0 < z1 && [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]].some(([x, z]) => Math.abs(heightOf(a, x!, z!) - heightOf(b, x!, z!)) <= STEP);
}

/** Directions a view is looked for in, how many of them to each side of its middle matter at most, and where a wide picture ends. */
const WAYS = 36, SIDES = 3, TURN = 2 * Math.PI / WAYS, EDGE = 0.85;
/** Metres within which a thing is right before the eyes. */
const CLOSE = 2.2;
/** Metres around the eyes, and first right over them, at which nothing is in the way of a camera that comes down from above. Whoever stands at a wall is a little farther from it. */
const SHAFT: readonly (readonly [number, number])[] = [[0, 0], [0.24, 0.24], [0.24, -0.24], [-0.24, 0.24], [-0.24, -0.24]];

/** The eight places around one. */
const AROUND = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const;
/** The inside of a room, what rays can meet in there, and its large things, first the one it is about. */
interface Room extends Aabb { part: Part; leaves: readonly Leaf[]; subjects: readonly Subject[]; /** How many directions to each side its picture takes in. */ sides: number }
/** A place in a room that is weighed against others: the best of some ways to look from there, and how good it is before all that is to see there is counted. */
interface Spot { eye: Vec3; look(ways: number, more: (yaw: number) => number): Pose & { score: number }; score: number }

/** A home as whoever moves through it sees it. */
export class Site {
  readonly space: WalkSpace;
  readonly air: Airspace;
  private found: Ways | null = null;
  /** The insides of indoor rooms. */
  readonly rooms: readonly Aabb[];
  /** Around all of them. */
  readonly box: Aabb;
  /** The doors inside, as they stand open. */
  private readonly leaves: readonly Leaf[];
  /** What someone on foot sees of the home at a time: the lens, and the part of the picture that no control of the page lies over. */
  lens: Lens = { tan: 0.6, aspect: 1.6, x: 0, y: 0, wide: 1, high: 1 };

  constructor(readonly plan: NavigablePlan, readonly ground: (x: number, z: number) => number) {
    const open = doors(plan);
    this.space = new WalkSpace({ ...plan, land: ground, colliders: [...plan.colliders, ...open.flat()], light: [...light(plan), ...open] });
    this.rooms = plan.rooms.filter((r) => r.indoor).map((r) => r.box); this.leaves = plan.leaves ?? [];
    const boxes = this.rooms.length > 0 ? this.rooms : [plan.bounds], edge = (pick: (...v: number[]) => number, end: 'min' | 'max'): Vec3 => [0, 1, 2].map((k) => pick(...boxes.map((b) => b[end][k]!))) as unknown as Vec3;
    this.box = { min: edge(Math.min, 'min'), max: edge(Math.max, 'max') };
    this.air = new Airspace(this.space, this.rooms, Math.max(plan.bounds.max[1], this.box.max[1]), ground, plan.nooks);
  }

  /** Where someone with their eyes here stands, or null for a camera in mid-air. */
  footing([x, y, z]: Vec3): Vec3 | null {
    const floor = this.space.floorBelow(x, z, y);
    return floor !== null && y - floor > 0.7 && y - floor < 2.4 ? this.space.landing([x, floor, z], 0.9) : null;
  }

  /** The ways on foot between any two places, for whoever walks here besides the visitor. */
  get ways(): Ways { return this.found ??= new Ways(this.space); }

  /** Whether a point lies in the earth of a lot, for a head that moves on its own in a headset. */
  under([x, y, z]: Vec3): boolean { const { relief } = this.space; return relief !== null && y < relief.at(x, z) && !this.rooms.some(({ min, max }) => x > min[0] - 0.4 && x < max[0] + 0.4 && z > min[2] - 0.4 && z < max[2] + 0.4 && y > min[1] - 0.3 && y < max[1] + 0.3); }

  /** Where someone on their feet sees a view from: right there, or the closest place that has the same thing in sight. */
  stage(view: Pose): { feet: Vec3; yaw: number } | null {
    const eye = eyeOf(view), feet = this.footing(eye);
    if (feet) return { feet, yaw: view.yaw };
    const { space } = this, d = facing(view.yaw, view.pitch), subject = space.raycast(eye, d, 60)?.point ?? ([eye[0] + d[0] * 6, eye[1] + d[1] * 6, eye[2] + d[2] * 6] as Vec3);
    const floor = space.floorBelow(eye[0], eye[2], eye[1]) ?? this.ground(eye[0], eye[2]), near = space.grid.nearest([eye[0], floor, eye[2]]);
    if (!near) return null;
    const sees = ([x, y, z]: Vec3): boolean => {
      const to: Vec3 = [subject[0] - x, subject[1] - y - EYE, subject[2] - z], far = Math.hypot(...to);
      return far > 1 && far < 25 && (space.raycast([x, y + EYE, z], [to[0] / far, to[1] / far, to[2] / far], far - 0.3) === null);
    };
    const at = sees(near) ? near : space.grid.seek(near, sees) ?? near;
    return { feet: at, yaw: headingOf(subject[0] - at[0], subject[2] - at[2]) };
  }

  /** Where a visit starts: a few steps inside a door, where there is most to see. A large or well furnished room is worth some steps more, and the lobby of an apartment building is not the home. */
  arrival([ex, , ez]: Vec3): Pose {
    const { plan, space } = this, byId = new Map(plan.rooms.map((r) => [r.id, r])), things = new Map<string, number>(), storeys = new Map<number, number>();
    for (const { zone } of plan.items ?? []) things.set(zone, (things.get(zone) ?? 0) + 1);
    const holds = (r: PlanRoom | undefined): number => (r?.indoor && things.get(r.id)) || 0;
    for (const r of plan.rooms) storeys.set(r.level, (storeys.get(r.level) ?? 0) + holds(r));
    const all = [...storeys.values()].reduce((sum, n) => sum + n, 0), beside = (r: PlanRoom): number => plan.openings.reduce((sum, { rooms: [a, b] }) => sum + (a === r.id ? holds(byId.get(b)) : b === r.id ? holds(byId.get(a)) : 0), 0);
    // Nor is a workshop across the yard: a storey of its own that lies over, under and beside no other, with no door between them.
    const inside = plan.rooms.filter((r) => r.indoor), over = (r: PlanRoom, o: PlanRoom, i: 0 | 2): boolean => Math.min(r.box.max[i], o.box.max[i]) > Math.max(r.box.min[i], o.box.min[i]), joined = (r: PlanRoom, o: PlanRoom): boolean => (over(r, o, 0) && over(r, o, 2)) || plan.openings.some(({ rooms }) => rooms.includes(r.id) && rooms.includes(o.id));
    const apart = new Set([...storeys].filter(([level, held]) => { const rest = inside.filter((r) => r.level !== level); return held < all / 2 && rest.length > 0 && !inside.some((r) => r.level === level && rest.some((o) => joined(r, o))); }).map(([level]) => level));
    let best: { door: Pose; room: PlanRoom } | null = null, least = Infinity;
    const outside = this.outside(), stoops = (x: number, z: number, y: number): boolean => outside.some(({ rect: r, ...f }) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d && Math.abs(heightOf({ rect: r, ...f }, x, z) - y) <= STEP);
    const start = ([x, y, z]: Vec3, heading: number): Pose & { sight: number } => ({ x, y: y + EYE, z, pitch: 0, ...this.survey([x, y + EYE, z], heading) });
    for (const { rooms: [a, b], center: [x, , z], normal } of plan.openings) {
      const from = byId.get(a), to = byId.get(b);
      if (!from || !to || from.indoor === to.indoor) continue;
      const room = from.indoor ? from : to, sign = from.indoor ? -1 : 1, inward = [normal[0] * sign, normal[2] * sign] as const, floor = room.box.min[1], area = (room.box.max[0] - room.box.min[0]) * (room.box.max[2] - room.box.min[2]);
      const at = space.grid.nearest([x + inward[0] * 1.8, floor, z + inward[1] * 1.8], 1.6);
      if (!at) continue;
      const { sight, ...pose } = start(at, headingOf(inward[0], inward[1])), worth = Math.min(area, 45) * 0.25 + Math.min(holds(room) + beside(room) / 2, 24) * 0.4 + sight * 0.8 + (PRIVATE.test(room.name) ? -16 : SHOWN.test(room.name) ? 8 : 0);
      // One comes in from a balcony only where there is no other way.
      const score = Math.hypot(x - ex, z - ez) - worth + (room.whose || apart.has(room.level) || (storeys.get(room.level) ?? 0) < all / 6 ? 100 : 0) + (stoops(x - inward[0] * 0.8, z - inward[1] * 0.8, floor) ? 0 : 50);
      if (score < least) { least = score; best = { door: pose, room }; }
    }
    if (best) {
      const { door, room } = best, next = plan.openings.flatMap(({ rooms: [a, b] }) => (a === room.id ? [byId.get(b)!] : b === room.id ? [byId.get(a)!] : [])).filter((r) => r?.indoor && r.level === room.level && !PRIVATE.test(r.name));
      return this.vantage([...new Set([room, ...next])].map((r) => r.box), door) ?? door;
    }
    const [x, , z] = plan.viewpoint.target, at = space.grid.nearest([x, this.box.min[1], z]);
    return at ? start(at, headingOf(at[0] - ex, at[2] - ez)) : { x: plan.viewpoint.eye[0], y: plan.viewpoint.eye[1], z: plan.viewpoint.eye[2], yaw: 0, pitch: 0 };
  }

  /** The floors one gets to from the street without going through the home: the garden, and by a stair outside a landing or a deck, but no balcony. */
  private outside(): Floor[] {
    const open = (this.space.relief ? this.space.floors : this.plan.walkable).filter((f: Floor) => { if (f.relief) return true; const x = f.rect.x + f.rect.w / 2, z = f.rect.z + f.rect.d / 2, y = heightOf(f, x, z); return !this.rooms.some(({ min, max }) => x > min[0] && x < max[0] && z > min[2] && z < max[2] && y > min[1] - 0.3 && y < max[1] - 1); });
    const reached = new Set(open.filter((f: Floor) => f.relief || !f.rise && Math.abs(f.y - this.ground(f.rect.x + f.rect.w / 2, f.rect.z + f.rect.d / 2)) < 0.6));
    for (const f of reached) for (const g of open) if (!reached.has(g) && meet(f, g)) reached.add(g);
    return [...reached];
  }

  /** The room someone with their eyes here is in, the smallest where one lies in another; null in the open. */
  roomAt([x, y, z]: Vec3): PlanRoom | null {
    const size = ({ box: { min, max } }: PlanRoom): number => (max[0] - min[0]) * (max[2] - min[2]);
    return this.plan.rooms.filter(({ indoor, box: { min, max } }) => indoor && x >= min[0] && x <= max[0] && z >= min[2] && z <= max[2] && y > min[1] && y < max[1]).sort((a, b) => size(a) - size(b))[0] ?? null;
  }

  /**
   * The best place to stand in a room and the best view from there, with `below` one that nothing is over but the ceiling. It has been looked for beforehand in the homes of the site; elsewhere it is
   * found here, rather one that needs no turn from a heading. In a room too full for anyone, the closest place there is.
   */
  within({ box: { min, max }, name = '', id = '' }: Pick<PlanRoom, 'box'> & Partial<Pick<PlanRoom, 'name' | 'id'>>, heading?: number, below = false): Pose | null {
    const room: Room = { min, max, subjects: subjectsOf({ min, max }, name, this.plan.items ?? []), sides: Math.min(SIDES, Math.round(Math.atan(this.lens.tan * this.lens.aspect) / TURN)), part: this.space.part({ min: [min[0] - 0.6, min[1] - 0.6, min[2] - 0.6], max: [max[0] + 0.6, max[1] + 0.6, max[2] + 0.6] }),
      leaves: this.leaves.filter(({ from, to, y, high }) => y < max[1] && y + high > min[1] + 1 && [0, 1].every((i) => Math.min(from[i]!, to[i]!) < max[i * 2]! + 0.6 && Math.max(from[i]!, to[i]!) > min[i * 2]! - 0.6)) };
    const under = (shaft: typeof SHAFT) => ([x, y, z]: Vec3): boolean => shaft.every(([dx, dz]) => !this.space.raycast([x + dx, y, z + dz], [0, 1, 0], max[1] - y - 0.15, room.part));
    const told = this.plan.landings?.[id]?.[this.lens.aspect < 1 ? 1 : 0], spot = told && this.space.grid.nearest([told[0], min[1], told[1]], 0.15);
    if (spot && (!below || under(SHAFT.slice(0, 1))([spot[0], spot[1] + EYE, spot[2]]))) return { x: spot[0], y: spot[1] + EYE, z: spot[2], yaw: told[2], pitch: told[3] };
    const view = (below ? this.view(room, heading, under(SHAFT)) ?? this.view(room, heading, under(SHAFT.slice(0, 1))) : null) ?? this.view(room, heading), x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, at = view ? null : this.space.grid.nearest([x, min[1], z]);
    return view ?? (at && { x: at[0], y: at[1] + EYE, z: at[2], yaw: this.outlook([at[0], at[1] + EYE, at[2]], headingOf(x - at[0], z - at[2])), pitch: 0 });
  }

  /**
   * Where to stand in a room, and which way to look, to see what it is about: all of its largest thing if there is a place for that, and then as much of the
   * room as possible. Turning far from a heading counts against a view, and only places that are `free` count.
   */
  private view(room: Room, heading?: number, free: (eye: Vec3) => boolean = () => true): Pose | null {
    const { space: { grid }, lens } = this, { min, max, subjects } = room, step = Math.max(0.2, Math.sqrt((max[0] - min[0]) * (max[2] - min[2]) / 60)), tried = new Set<string>();
    const near = (x: number, z: number, reach: number): Vec3[] => {
      const at = grid.nearest([x, min[1], z], reach), key = at?.join() ?? '';
      // Someone who asked for a room does not want to stand on the line to the next one.
      if (!at || tried.has(key) || at[0] < min[0] + 0.05 || at[0] > max[0] - 0.05 || at[2] < min[2] + 0.05 || at[2] > max[2] - 0.05) return [];
      tried.add(key);
      const eye: Vec3 = [at[0], at[1] + EYE, at[2]];
      return free(eye) ? [eye] : [];
    };
    const spot = (eye: Vec3): Spot => {
      const depth = this.depth(eye, room), shows = subjects.map((s) => new Showing(s, eye, lens)), clear = shows.map(({ points }, i) => { const some = i === 0 ? points : points.slice(0, 1); return some.filter((p) => this.sees(eye, p, subjects[i]!, room)).length / some.length; });
      const most = shows.reduce((sum, s, i) => sum + s.most * clear[i]!, 0), look = (ways: number, more: (yaw: number) => number): Pose & { score: number } => {
        let best = { x: eye[0], y: eye[1], z: eye[2], yaw: 0, pitch: 0, score: -Infinity };
        for (let k = shows.length > 0 ? -1 : 0; k < ways; k++) {
          const yaw = k < 0 ? shows[0]!.heading : turnTo(0, k * 2 * Math.PI / ways), base = depth(yaw) + more(yaw) - (heading === undefined ? 0 : Math.abs(turnTo(heading, yaw)) * 0.15);
          if (base + most <= best.score) continue;
          const down = shows[0]?.tilt(yaw) ?? 0;
          for (const tilt of down > 0 ? [0, down] : [0]) { const score = base - stoop(tilt) + shows.reduce((sum, s, i) => sum + s.worth(yaw, tilt) * clear[i]!, 0); if (score > best.score) best = { ...best, yaw, pitch: -tilt, score }; }
        }
        return best;
      };
      return { eye, look, score: look(WAYS, () => 0).score };
    };
    const spots: Spot[] = [], best = (count: number): Spot[] => spots.sort((a, b) => b.score - a.score).slice(0, count);
    for (let x = min[0] + step / 2; x < max[0]; x += step) for (let z = min[2] + step / 2; z < max[2]; z += step) spots.push(...near(x, z, step * 0.6).map(spot));
    if (spots.length === 0) return null;
    // Then closer around the best ones, where a step to the side may bring all of a thing into the picture.
    for (let by = step / 2; by > 0.12; by /= 2) spots.push(...best(3).flatMap(({ eye: [x, , z] }) => AROUND.flatMap(([i, k]) => near(x + i * by, z + k * by, by * 0.7).map(spot))));
    const { score: _, ...view } = best(8).map(({ eye, look }) => { const things = this.things(eye, room), against = this.against(eye, room); return look(2 * WAYS, (yaw) => things(yaw) - against(yaw)); }).reduce((a, b) => (b.score > a.score ? b : a));
    return view;
  }

  /** Metres to the first thing in a direction, be it an open door, or infinity where nothing is as near as `far`. */
  private reach(eye: Vec3, d: Vec3, far: number, room?: Room): number {
    const door = Math.min(Infinity, ...(room?.leaves ?? this.leaves).map((leaf) => meets(leaf, eye, d)));
    return Math.min(door < far ? door : Infinity, this.space.raycast(eye, d, far, room?.part)?.distance ?? Infinity);
  }

  /** Whether nothing hides a point on a thing. */
  private sees(eye: Vec3, p: Vec3, { at, half: [w, d], front: [s, c], high, around }: Subject, { part, leaves }: Room): boolean {
    const to: Vec3 = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]], far = Math.hypot(...to), way: Vec3 = [to[0] / far, to[1] / far, to[2] / far], hit = this.space.raycast(eye, way, far, part);
    if (leaves.some((leaf) => meets(leaf, eye, way) < far)) return false;
    if (!hit) return true;
    const dx = hit.point[0] - at[0], dz = hit.point[2] - at[2];
    return Math.abs(dx * c - dz * s) < w + around && Math.abs(dx * s + dz * c) < d + around && hit.point[1] < at[1] + high + Math.min(around, 0.4);
  }

  /** What speaks against a picture: a doorway or an open door in the middle of it, or a wall with nothing on it. */
  private against(eye: Vec3, { min, max, leaves }: Room): (yaw: number) => number {
    const { openings, items = [], glazing = [] } = this.plan, inside = ([x, y, z]: Vec3): boolean => x > min[0] - 0.4 && x < max[0] + 0.4 && z > min[2] - 0.4 && z < max[2] + 0.4 && y > min[1] - 0.2 && y < max[1];
    const spans = (list: readonly (readonly [Vec3, number])[]): (readonly [number, number])[] => list.filter(([at]) => inside(at)).map(([[x, , z], half]) => [headingOf(x - eye[0], z - eye[2]), Math.atan2(half, Math.hypot(x - eye[0], z - eye[2]))]);
    const open = leaves.map(({ from, to }): readonly [number, number] => { const a = headingOf(from[0] - eye[0], from[1] - eye[2]), half = turnTo(a, headingOf(to[0] - eye[0], to[1] - eye[2])) / 2; return [a + half, Math.abs(half)]; });
    const doors = [...spans(openings.filter((o) => o.halfWidth < 1).map(({ center, halfWidth }) => [center, halfWidth])), ...open], things = spans([...items.filter(({ size: [w, h, d] }) => h > 0.2 && Math.max(w, d) > 0.3).map(({ at, size: [w, , d] }) => [at, Math.max(w, d) / 2] as const), ...glazing.map(({ center, width }) => [center, width / 2] as const)]);
    const at = (list: readonly (readonly [number, number])[], yaw: number, more: number): boolean => list.some(([to, half]) => Math.abs(turnTo(to, yaw)) < half + more);
    return (yaw) => (at(doors, yaw, 0.1) ? 1.5 : 0) + (at(things, yaw, 0.03) ? 0 : 0.8);
  }

  /** Where to stand for the best view there is in some rooms, not far from a door and on foot, and which way to look. Turning far from the door counts against a view. */
  vantage(rooms: readonly Aabb[], door: Pose): Pose | null {
    const { grid } = this.space, area = rooms.reduce((sum, { min, max }) => sum + (max[0] - min[0]) * (max[2] - min[2]), 0), step = Math.max(0.7, Math.sqrt(area / 40)), from: Vec3 = [door.x, door.y - EYE, door.z];
    /** The best of all ways to look, less for going far and for turning round. */
    const look = (eye: Vec3, worth: (yaw: number) => number): { eye: Vec3; yaw: number; score: number } => {
      const way = Math.hypot(eye[0] - door.x, eye[2] - door.z) * 0.25;
      return Array.from({ length: WAYS }, (_, k) => { const yaw = turnTo(0, k * TURN); return { eye, yaw, score: worth(yaw) - way - Math.abs(turnTo(door.yaw, yaw)) * 0.3 }; }).reduce((a, b) => (b.score > a.score ? b : a));
    };
    const spots = rooms.flatMap(({ min, max }) => {
      const out: { eye: Vec3; depth: (yaw: number) => number; score: number }[] = [];
      for (let x = min[0] + step / 2; x < max[0]; x += step) for (let z = min[2] + step / 2; z < max[2]; z += step) {
        const at = grid.nearest([x, min[1], z], step * 0.6, from);
        if (!at || at[0] < min[0] || at[0] > max[0] || at[2] < min[2] || at[2] > max[2]) continue;
        const eye: Vec3 = [at[0], at[1] + EYE, at[2]], depth = this.depth(eye);
        out.push({ eye, depth, score: look(eye, depth).score });
      }
      return out;
    });
    if (spots.length === 0) return null;
    const { eye: [x, y, z], yaw } = spots.sort((a, b) => b.score - a.score).slice(0, 10).map(({ eye, depth }) => { const things = this.things(eye); return look(eye, (yaw) => depth(yaw) + things(yaw)); }).reduce((a, b) => (b.score > a.score ? b : a));
    return { x, y, z, yaw, pitch: 0 };
  }

  /** The best way to look not far from a heading, within a quarter turn unless told otherwise. */
  outlook(eye: Vec3, yaw: number, most = 1.4): number {
    const depth = this.depth(eye), things = this.things(eye), worth = (turn: number): number => depth(yaw + turn) + things(yaw + turn) - Math.abs(turn) * 0.5;
    let best = 0;
    for (let turn = -most; turn <= most + 0.01; turn += 0.1) if (worth(turn) > worth(best)) best = turn;
    return yaw + best;
  }

  /** How far one sees from here over the whole width of a picture, in metres up to 7, or up to where a room of its own ends. Less when something stands right in front, and beside an open door. */
  private depth(eye: Vec3, own?: Room): (yaw: number) => number {
    const open = Array.from({ length: WAYS }, (_, k) => { const d = facing(k * TURN, -0.05), end = own ? Math.min(...([0, 2] as const).map((i) => (d[i] === 0 ? Infinity : ((d[i] > 0 ? own.max[i] : own.min[i]) - eye[i]) / d[i]))) : 7; return Math.min(end, this.reach(eye, d, 7, own)); }), tight = Math.max(0, 0.3 - Math.min(...(own?.leaves ?? this.leaves).map((leaf) => beside(leaf, eye)))) * 10;
    const sides = own?.sides ?? SIDES, views = open.map((_, i) => { const across = Array.from({ length: 2 * sides + 1 }, (_, k) => open[(i + k - sides + WAYS) % WAYS]!); return across.reduce((sum, d) => sum + d, 0) / across.length - Math.max(0, 1.2 - Math.min(...across)) * 2 - tight; });
    return (yaw) => views[(Math.round(yaw / TURN) + 2 * WAYS) % WAYS]!;
  }

  /** What the things of the home and its windows add to a picture from here, by the room they take up in it. One right before the eyes, such as a lamp over the table, takes away from it, and in a room of its own so does one that stands on the nearer half of the way to what the room is about. */
  private things(eye: Vec3, own?: Room): (yaw: number) => number {
    const about = own?.subjects[0], half = about ? Math.min(CLOSE, Math.hypot(about.at[0] - eye[0], about.at[2] - eye[2]) * 0.55) : 0, beside = ([x, , z]: Vec3): boolean => about !== undefined && Math.hypot(x - about.at[0], z - about.at[2]) > Math.hypot(...about.half) + about.around;
    const reach = ((own?.sides ?? SIDES) + 0.5) * TURN, { items = [], glazing = [], luminaires = [] } = this.plan, all = [
      ...items.map(({ at, at: [x, y, z], size: [w, h, d] }) => { const eyes = y + h > eye[1] - 0.35 && y < eye[1] + 0.6; return { at: [x, y + h * 0.7, z], wide: Math.max(w, d), high: h, eyes, near: eyes ? CLOSE : y + h > eye[1] - 1.05 && y < eye[1] && beside(at) ? half : 0 }; }),
      ...glazing.map(({ center, width, height }) => ({ at: center, wide: 0.2, high: width * height / 0.2, eyes: false, near: 0 })),
      ...luminaires.filter((l) => l.kind !== 'downlight' && l.kind !== 'fire').map(({ position }) => ({ at: position, wide: 0, high: 0, eyes: true, near: Math.abs(position[1] - eye[1]) < 1 ? CLOSE : 0 })),
    ], seen = all.flatMap(({ at, wide, high, eyes, near }) => {
      const to: Vec3 = [at[0]! - eye[0], at[1]! - eye[1], at[2]! - eye[2]], far = Math.hypot(...to), yaw = headingOf(to[0], to[2]);
      if (far < near) return [{ yaw, worth: (far - near) * (eyes ? 1.2 : 0.6), across: eyes ? EDGE : reach }];
      if (own && (at[0]! < own.min[0] - 0.4 || at[0]! > own.max[0] + 0.4 || at[2]! < own.min[2] - 0.4 || at[2]! > own.max[2] + 0.4)) return [];
      if (high === 0 || far < 1.2 || far > 9 || this.reach(eye, [to[0] / far, to[1] / far, to[2] / far], far, own) < far - wide / 2 - 0.3) return [];
      return [{ yaw, worth: Math.min(0.3, wide * high / (far * far)) * 3, across: reach }];
    });
    return (yaw) => seen.reduce((sum, t) => (Math.abs(turnTo(yaw, t.yaw)) < t.across ? sum + t.worth : sum), 0);
  }

  /** The most open direction within a quarter turn of a heading, and how far one sees there, up to 9 m. */
  private survey(eye: Vec3, yaw: number): { yaw: number; sight: number } {
    let best = { yaw, sight: 0 }, most = -Infinity;
    for (let turn = -1.4; turn <= 1.41; turn += 0.2) {
      const sight = Math.min(9, this.space.raycast(eye, facing(yaw + turn, -0.05))?.distance ?? 9);
      if (sight - Math.abs(turn) * 1.5 > most) { most = sight - Math.abs(turn) * 1.5; best = { yaw: yaw + turn, sight }; }
    }
    return best;
  }
}
