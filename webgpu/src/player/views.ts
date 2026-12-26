import { facing, headingOf, turnTo } from '../navigation/pose';
import type { Site } from '../navigation/Site';
import { entry, LENS } from '../navigation/WalkSpace';
import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import { blocking, crossing, growthOf, overgrown, type Growth } from '../scene/foliage/crowns';
import type { HomePlan, PlanRoom } from '../scene/plan';
import { aimOf, type StoryPlace } from './places';
import type { CameraHint } from './story';

/** Where a stop is seen from, and what it is about. How it sits in the picture depends on the screen, see `composed`. */
export interface StopView { eye: Vec3; focus: Vec3; box: Aabb; place: StoryPlace; /** Told of the whole home or a whole room, not of a thing in it. */ whole: boolean }

/** Indoors: the share of the picture's height a subject takes, and how close or far a camera may be for it. */
const FRAMES = { close: { share: 0.6, near: 0.95, far: 2.6 }, medium: { share: 0.4, near: 1.4, far: 4.4 }, wide: { share: 0.24, near: 2.2, far: 7.5 } } as const;
/** In the open: how many times half its size a camera stands from a subject. Much there is wide and low, so its height tells little. */
const GARDEN = { close: { times: 1.8, near: 1.7, far: 5 }, medium: { times: 2.5, near: 2.3, far: 8 }, wide: { times: 3.5, near: 3.4, far: 14 } } as const;
/** The same for a front door, which is shown with the wall it is in. */
const DOOR = 1.5;
/** Half the size of things in the hand, which one goes as close to in the open as indoors. */
const IN_HAND = 0.55;
/** Half the picture's height at one metre, for a desktop window: what a distance is chosen for. */
const LENS_TAN = 0.5;
const HEIGHTS = { standing: 1.55, seated: 1.2, low: 0.75, aerial: 1.55 } as const;
const TESTED = 70;
/** Share of a room's diagonal a camera stands from a thing in it, at most. */
const ACROSS = 0.56;
/** What it costs to stand in the next room, and the share of the picture's height a subject may fill before it is too close. */
const NEXT_DOOR = 0.3, FILLS = 0.75;
/** What a picture costs that is all taken by something nearer. */
const HEMMED = 1.6;
/** What it costs to look past the leaves of something nearer, and to hover beside a balcony. */
const LEAFY = 1.3, AFLOAT = 0.3;
/** What it costs to stand a metre higher or lower than asked for, and the share of the usual distance that is tried when nothing can be seen from there. */
const RAISED = 0.7, CLOSER = 0.5;
/** What it is worth to see all of a subject. */
const CLEAR = 1.4;
/** The most a view's clearness and openness add to a spot's score, and how much worse than the best one a spot may be that is kept for when that one is shut. */
const AT_MOST = CLEAR + 0.57, SPARE = 0.25;
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

/** What a picture of a place takes: what it shows and how large, and from where. */
export interface Wish {
  place: StoryPlace; hint: CameraHint; focus: Vec3; box: Aabb; /** Told of a whole room. */ whole: boolean; inside: boolean; aerial: boolean; /** Half of the subject's size. */ size: number; room: PlanRoom | undefined;
  near: number; /** Metres to the camera, if there is room. */ reach: number; floor: number; tall: number; /** Plants that may hide it. */ leaves: readonly Growth[];
}
export function wishFor(site: Site, place: StoryPlace, hint: CameraHint, growth: readonly Growth[]): Wish {
  const { focus, box } = aimOf(place), whole = place.type === 'room', inside = !place.outdoors, aerial = !inside && hint.eye === 'aerial', size = Math.hypot(box.max[0] - box.min[0], box.max[1] - box.min[1], box.max[2] - box.min[2]) / 2;
  const room = inside ? site.plan.rooms.find((r) => r.id === place.zone) : undefined, across = room ? Math.hypot(room.box.max[0] - room.box.min[0], room.box.max[2] - room.box.min[2]) : Infinity, by = inside || (size < IN_HAND && !aerial), { near, far } = by ? FRAMES[hint.framing] : GARDEN[hint.framing];
  // No farther than its own room is deep, or the picture shows the next room with the subject small in a doorway.
  const reach = whole ? Math.hypot(box.max[0] - box.min[0], box.max[2] - box.min[2]) / 2 : by ? clamp(size / (LENS_TAN * FRAMES[hint.framing].share), near, Math.max(near, Math.min(far, across * ACROSS))) : clamp(size * GARDEN[hint.framing].times * (place.type === 'front-door' && !place.body ? DOOR : 1), near, far);
  return { place, hint, focus, box, whole, inside, aerial, size, room, near, reach, floor: room?.box.min[1] ?? place.box.min[1], tall: HEIGHTS[hint.eye ?? 'standing'], leaves: inside ? [] : growth.filter((g) => !holds(box, g)) };
}

/** Which spots around a place are tried: every so many degrees, at these shares of the distance and so many metres higher. */
export interface Tries { turn: number; stretches: readonly number[]; lifts: readonly number[]; /** What it costs to come closer than asked for, beside what it costs to stand farther off, and to stand higher beside lower. */ closer?: number; higher?: number }
const TRIES: Tries = { turn: 12, stretches: [0.62, 0.8, 1, 1.2, 1.45], lifts: [0] };
export interface Spot { eye: Vec3; score: number }
/** Spots where a camera can stand, and what speaks for each of them before anything is looked at. */
export function spotsFor(site: Site, { place, hint, focus, whole, inside, aerial, size, room, near, reach, floor, tall, leaves }: Wish, ground: (x: number, z: number) => number, last: Vec3 | null, { turn: every, stretches, lifts, closer = 1, higher = 1 }: Tries = TRIES): Spot[] {
  const spots: Spot[] = [], wants = angleOf(hint), front = place.facing && headingOf(place.facing[0], place.facing[1]);
  for (let turn = 0; turn < 360; turn += every) for (const stretch of stretches) for (const lift of lifts) for (const aloft of inside || aerial ? [false] : [false, true]) {
    const d = facing(turn * Math.PI / 180), distance = reach * stretch * (aerial ? 0.8 : 1), x = focus[0] + d[0] * distance, z = focus[2] + d[2] * distance, under = inside ? floor : Math.max(ground(x, z), site.space.floorBelow(x, z, focus[1] + 1.2) ?? -Infinity);
    // Beside a balcony there is no floor to stand on; the picture is worth it.
    if (aloft && place.box.min[1] - under < 1.2) continue;
    const base = aloft ? place.box.min[1] : under, eye: Vec3 = [x, aerial ? Math.max(under + 2, focus[1] + reach * stretch * 0.75) : base + tall + lift, z];
    if (distance < near * 0.8 * (aerial ? 0.8 : 1) || !free(site, eye, inside, 0.32) || overgrown(leaves, eye)) continue;
    // A camera close to a wall it looks along shows mostly that wall.
    let score = -Math.abs(Math.log(stretch)) * (whole ? 0.4 : 1.1) * (stretch < 1 ? closer : 1) - (aloft ? AFLOAT : 0) - Math.abs(lift) * RAISED * (lift > 0 ? higher : 1);
    if (room) { const { min, max } = room.box, own = x > min[0] && x < max[0] && z > min[2] && z < max[2]; if (!own) score -= NEXT_DOOR; }
    if (!whole && inside) score -= Math.max(0, size / (LENS_TAN * distance) - FILLS) * 1.2;
    if (site.space.blocked(x, z, base, 0.25)) score -= 0.3;
    if (front !== null) score -= Math.abs(Math.abs(turnTo(front, turn * Math.PI / 180)) - wants.off) * wants.weight - (wants.side === 0 ? 0 : 0.35 * Math.sign(turnTo(front, turn * Math.PI / 180)) * wants.side);
    if (last) score -= 0.5 * Math.max(0, 1 - Math.hypot(x - last[0], z - last[2]) / 1.1);
    if (!inside && !aerial) score -= Math.min(1, Math.max(0, Math.abs(base - place.box.min[1]) - 0.8) * 0.4);
    spots.push({ eye, score });
  }
  return spots;
}
/** Whether a camera can be at a spot: on the right side of the walls, not in anything and not under water. */
export const free = (site: Site, eye: Vec3, inside: boolean, around: number): boolean => site.air.indoors(eye) === inside && !site.space.blocked(eye[0], eye[2], eye[1], around, LENS) && !site.space.flooded(eye[0], eye[2], eye[1]);

/** Finds where to stand to see a place well: clear of walls, furniture and leaves, with nothing in between, from its better side. Null when there is no such spot. `last` is where the camera stood before, so two stops at one place do not look the same. */
export function findView(site: Site, place: StoryPlace, hint: CameraHint, ground: (x: number, z: number) => number, last: Vec3 | null = null, outside: Outside | null = null): StopView | null {
  const growth = outside?.growth ?? [];
  // From the air a front door is the home it belongs to.
  if (place.type === 'street' || (place.type === 'front-door' && hint.eye === 'aerial')) return fromStreet(site, hint, growth);
  const wish = wishFor(site, place, hint, growth), { focus, box, whole, inside } = wish;
  if (hint.at && free(site, hint.at, inside, 0.2)) return { eye: [...hint.at], focus, box, place, whole };
  // In a tight corner from closer by than one would like.
  for (const reach of inside && !whole ? [wish.reach, wish.reach * CLOSER] : [wish.reach]) {
    const good: { eye: Vec3; total: number }[] = [];
    let most = -Infinity;
    for (const { eye, score } of spotsFor(site, { ...wish, reach }, ground, last).sort((a, b) => b.score - a.score).slice(0, inside ? TESTED : TESTED * 2)) {
      if (score + AT_MOST <= most - SPARE) break;
      const clear = place.things ? shown(site, eye, place.things, wish.leaves) : visible(site, eye, whole ? { min: [focus[0] - 0.5, focus[1] - 0.4, focus[2] - 0.5], max: [focus[0] + 0.5, focus[1] + 0.5, focus[2] + 0.5] } : box, wish.leaves);
      if (clear < (whole ? 0.5 : inside ? 0.7 : 0.6)) continue;
      const total = score + clear * CLEAR + openness(site, eye, focus) - (whole ? 0 : HEMMED * hemmed(site, eye, focus)) - LEAFY * hedged(wish.leaves, eye, focus);
      good.push({ eye, total });
      most = Math.max(most, total);
    }
    // The houses around are only looked at for the best of them: they are made of many triangles.
    const best = good.sort((a, b) => b.total - a.total).find(({ eye }) => inside || !outside || outside.open(eye, focus));
    if (best) return { eye: best.eye, focus, box, place, whole };
  }
  return null;
}

/** Whether a plant is part of what is looked at. */
const holds = ({ min, max }: Aabb, { x, z }: Growth): boolean => x > min[0] - 0.3 && x < max[0] + 0.3 && z > min[2] - 0.3 && z < max[2] + 0.3;

/** How far round from the front a view is wanted, and to which side. */
function angleOf({ from }: CameraHint): { off: number; side: -1 | 0 | 1; weight: number } {
  if (from === 'front') return { off: 0.25, side: 0, weight: 0.9 };
  if (from === 'left') return { off: 0.9, side: 1, weight: 0.8 };
  if (from === 'right') return { off: 0.9, side: -1, weight: 0.8 };
  if (from === 'behind') return { off: 2.6, side: 0, weight: 0.7 };
  return { off: 0.55, side: 0, weight: 0.55 };
}

/** The share of some things that can be seen. The first of them has to be, and counts as much as all others. */
function shown(site: Site, eye: Vec3, things: NonNullable<StoryPlace['things']>, leaves: readonly Growth[]): number {
  const [first, ...others] = things.map(({ box, on }) => visible(site, eye, box, leaves, on));
  return others.length === 0 || first! < 0.6 ? first! : (first! + others.reduce((sum, share) => sum + share, 0) / others.length) / 2;
}

/** The share of a subject that can be seen. It does not hide itself, and what it lies on, which bodies know only as a block, does not either. */
function visible(site: Site, eye: Vec3, box: Aabb, leaves: readonly Growth[] = [], on?: Aabb): number {
  const { min, max } = box, at = (u: number, v: number, w: number): Vec3 => [min[0] + (max[0] - min[0]) * u, min[1] + (max[1] - min[1]) * v, min[2] + (max[2] - min[2]) * w];
  const points = [at(0.5, 0.6, 0.5), at(0.5, 0.95, 0.5), at(0.12, 0.8, 0.12), at(0.88, 0.8, 0.12), at(0.12, 0.8, 0.88), at(0.88, 0.8, 0.88)];
  const own: Aabb = { min: [min[0] - 0.1, min[1] - 0.6, min[2] - 0.1], max: [max[0] + 0.1, max[1] + 0.1, max[2] + 0.1] };
  let seen = 0;
  for (const p of points) {
    const run = Math.hypot(p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]), d: Vec3 = [(p[0] - eye[0]) / run, (p[1] - eye[1]) / run, (p[2] - eye[2]) / run], hit = site.space.raycast(eye, d, run), there = Math.min(run, entry(own, eye, d), on ? entry(on, eye, d) : Infinity);
    if ((!hit || hit.distance >= there - 0.05) && !leaves.some((g) => (blocking(g, eye, d) ?? Infinity) < there - 0.2)) seen++;
  }
  return seen / points.length;
}

/** Room in front of the lens and depth behind the subject make a better picture; something against the lens spoils it. */
function openness(site: Site, eye: Vec3, focus: Vec3): number {
  const yaw = headingOf(focus[0] - eye[0], focus[2] - eye[2]), flat = Math.hypot(focus[0] - eye[0], focus[2] - eye[2]), pitch = Math.atan2(focus[1] - eye[1], flat);
  let score = Math.min(5, site.space.raycast([focus[0], eye[1], focus[2]], facing(yaw), 5)?.distance ?? 5) * 0.05;
  for (const [dx, dy] of [[-0.62, 0], [0.62, 0], [-0.4, -0.3], [0.4, -0.3]] as const) {
    const free = site.space.raycast(eye, facing(yaw - dx, pitch + dy), 6)?.distance ?? 6;
    score += Math.min(0, free - 1.1) * 0.55 + Math.min(4, free) * 0.02;
  }
  return score;
}

/** The share of the picture that something much nearer than the subject takes, such as the wall around a doorway it is seen through. */
function hemmed(site: Site, eye: Vec3, focus: Vec3): number {
  const yaw = headingOf(focus[0] - eye[0], focus[2] - eye[2]), flat = Math.hypot(focus[0] - eye[0], focus[2] - eye[2]), pitch = Math.atan2(focus[1] - eye[1], flat);
  let near = 0;
  for (const dx of ASIDE) for (const dy of ABOVE) if ((site.space.raycast(eye, facing(yaw - dx, pitch + dy), 8)?.distance ?? 8) < flat * 0.6) near++;
  return near / (ASIDE.length * ABOVE.length);
}
const ASIDE = [-0.6, -0.4, -0.2, 0.2, 0.4, 0.6] as const, ABOVE = [0.05, 0.25] as const;

/** The share of the picture taken by leaves that are nearer than the subject. */
function hedged(leaves: readonly Growth[], eye: Vec3, focus: Vec3): number {
  if (leaves.length === 0) return 0;
  const yaw = headingOf(focus[0] - eye[0], focus[2] - eye[2]), run = Math.hypot(focus[0] - eye[0], focus[2] - eye[2]), far = Math.max(2.5, run * 0.8), pitch = Math.atan2(focus[1] - eye[1], run), ahead = leaves.filter((g) => Math.hypot(g.x - eye[0], g.z - eye[2]) < far + g.rx);
  let near = 0;
  for (const dx of [-0.6, -0.3, 0, 0.3, 0.6]) for (const dy of [-0.3, -0.1, 0.12, 0.34]) { const d = facing(yaw - dx, pitch + dy); if (ahead.some((g) => (blocking(g, eye, d) ?? Infinity) < far)) near++; }
  return near / 20;
}

/** The home from the street, or from the air: the plan's own overview, seen from the side the story asks for, or from less far round where trees are in the way. */
function fromStreet(site: Site, hint: CameraHint, growth: readonly Growth[]): StopView {
  const { viewpoint: { eye, target } } = site.plan, { min, max } = site.box, dx = eye[0] - target[0], dz = eye[2] - target[2], run = Math.hypot(dx, dz), heading = Math.atan2(dx, dz), aerial = hint.eye === 'aerial' || hint.from === 'above';
  const wanted = hint.from === 'left' ? -0.9 : hint.from === 'right' ? 0.35 : hint.from === 'front' ? -Math.sign(dx * dz || 1) * 0.35 : 0, k = aerial ? 1.05 : hint.framing === 'close' ? 0.72 : hint.framing === 'medium' ? 0.86 : 1, tall = growth.filter((g) => g.y + g.ry - g.foot > 2), { ground: land } = site.plan;
  // A camera comes down a little for the story; on a slope from its height over the ground there, not over level 0.
  const under = land?.kind === 'lot' && land.land ? site.ground(eye[0], eye[2]) : 0, low = under + (eye[1] - under) * 0.8;
  const from = (turn: number): Vec3 => { const x = target[0] + Math.sin(heading + turn) * run * k, z = target[2] + Math.cos(heading + turn) * run * k; return [x, aerial ? max[1] + run * 0.55 : Math.max(low, site.ground(x, z) + 1.7), z]; };
  const hidden = (at: Vec3): number => {
    let behind = 0;
    for (const u of [0.05, 0.28, 0.5, 0.72, 0.95]) for (const v of [0.25, 0.6, 0.9]) { const p: Vec3 = [min[0] + (max[0] - min[0]) * u, min[1] + (max[1] - min[1]) * v, (min[2] + max[2]) / 2], far = Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]), d: Vec3 = [(p[0] - at[0]) / far, (p[1] - at[1]) / far, (p[2] - at[2]) / far], wall = entry(site.box, at, d); if (tall.some((g) => (crossing(g, at, d) ?? Infinity) < wall)) behind++; }
    return behind / 15 + (overgrown(tall, at) ? 1 : 0);
  };
  const turns = [1, 0.5, 0, -0.5].map((t) => ({ at: from(wanted * t), off: 1 - t })), { at } = turns.map((t) => ({ ...t, cost: hidden(t.at) + t.off * 0.12 })).reduce((least, t) => (t.cost < least.cost ? t : least));
  return { eye: at, focus: [target[0], aerial ? target[1] * 0.6 : target[1], target[2]], box: { min, max }, place: { type: 'street', zone: null, room: null, level: 0, outdoors: true, box: { min, max }, facing: null }, whole: true };
}

/** The lens a picture is taken with: half its height at one metre, and its width over its height. */
export interface Framing { tan: number; aspect: number }

/** Around the building itself, its roof and chimneys with it. */
export function buildingOf({ box: { min, max } }: Pick<Site, 'box'>, { batches }: { batches: readonly Pick<HomePlan['batches'][number], 'castShadow' | 'ranges'>[] }): Aabb {
  let top = max[1];
  for (const { castShadow, ranges } of batches) if (castShadow) for (const { bounds: b } of ranges) if (b.min[0] < max[0] && b.max[0] > min[0] && b.min[2] < max[2] && b.max[2] > min[2]) top = Math.max(top, b.max[1]);
  return { min, max: [max[0], top, max[2]] };
}

/** Metres a camera keeps from a wall behind it, and those kept free of leaves around it. */
const BACK_OFF = 1.5, LEAVES = 1.2;

/** What of a plan the houses around and the trees are read from. */
type Surroundings = Pick<HomePlan, 'plants'> & { batches: readonly Pick<HomePlan['batches'][number], 'castShadow' | 'ranges' | 'positions' | 'indices'>[] };

/** What navigation does not know, because nobody can walk into it: the houses around, the land beyond the lot, and leaves. */
export class Outside {
  readonly growth: readonly Growth[];
  constructor(private readonly plan: Surroundings, private readonly ground: (x: number, z: number) => number) { this.growth = growthOf(plan.plants, ground); }

  /** Metres along a ray to the nearest wall of a house around or to the land there, up to `far`. `d` is a unit vector. */
  wall(from: Vec3, d: Vec3, far: number): number {
    let free = far;
    for (const { castShadow, ranges, positions: p, indices } of this.plan.batches) if (!castShadow) for (const { start, count, bounds } of ranges) if (entry(bounds, from, d) < free) for (let i = start; i < start + count; i += 3) {
      // Möller and Trumbore's test of a ray against a triangle.
      const a = indices[i]! * 3, b = indices[i + 1]! * 3, c = indices[i + 2]! * 3, ax = p[a]!, ay = p[a + 1]!, az = p[a + 2]!, ux = p[b]! - ax, uy = p[b + 1]! - ay, uz = p[b + 2]! - az, vx = p[c]! - ax, vy = p[c + 1]! - ay, vz = p[c + 2]! - az;
      const px = d[1] * vz - d[2] * vy, py = d[2] * vx - d[0] * vz, pz = d[0] * vy - d[1] * vx, det = ux * px + uy * py + uz * pz;
      if (Math.abs(det) < 1e-9) continue;
      const tx = from[0] - ax, ty = from[1] - ay, tz = from[2] - az, u = (tx * px + ty * py + tz * pz) / det;
      if (u < 0 || u > 1) continue;
      const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
      if (v < 0 || u + v > 1) continue;
      const t = (vx * qx + vy * qy + vz * qz) / det;
      if (t > 0 && t < free) free = t;
    }
    return free;
  }

  /** Whether nothing of it stands between a subject and a camera, or right behind the camera, which would then be inside it. */
  open(eye: Vec3, focus: Vec3): boolean {
    const run = Math.hypot(eye[0] - focus[0], eye[1] - focus[1], eye[2] - focus[2]) || 1, d: Vec3 = [(eye[0] - focus[0]) / run, (eye[1] - focus[1]) / run, (eye[2] - focus[2]) / run], from: Vec3 = [focus[0] + d[0] * 0.8, focus[1] + d[1] * 0.8, focus[2] + d[2] * 0.8];
    return this.wall(from, d, run) >= run - 0.8 + 0.25;
  }

  /** Metres free behind a camera that looks at `focus`, up to `most`: to a wall, or to where a crown would hang in the picture. */
  behind(eye: Vec3, focus: Vec3, most: number): number {
    const run = Math.hypot(eye[0] - focus[0], eye[1] - focus[1], eye[2] - focus[2]) || 1, d: Vec3 = [(eye[0] - focus[0]) / run, (eye[1] - focus[1]) / run, (eye[2] - focus[2]) / run], flat = Math.hypot(d[0], d[2]) || 1;
    let free = most + BACK_OFF;
    for (const { x, z, y, height } of this.plan.plants) {
      const crown = height * 0.3 + LEAVES, along = ((x - eye[0]) * d[0] + (z - eye[2]) * d[2]) / flat, aside = Math.abs((x - eye[0]) * d[2] - (z - eye[2]) * d[0]) / flat, near = along - Math.sqrt(Math.max(0, crown ** 2 - aside ** 2)), base = y ?? this.ground(x, z), up = eye[1] + d[1] / flat * Math.max(0, near);
      if (height > 2 && aside < crown && along > 0 && up > base + height * 0.2 && up < base + height + LEAVES) free = Math.min(free, Math.max(0, near) / flat + BACK_OFF);
    }
    return Math.max(0, this.wall(eye, d, free) - BACK_OFF);
  }
}

/** How much farther than usual a camera may go for a home that does not fit, and in what steps. */
const FARTHEST = 1.9, STEP = 0.1;

/** A view of all of `box` within `w` and `h` of the picture's half width and height, from as far back as that takes and `room`, the metres free behind the camera, allows. */
export function fitted({ eye: near, focus, box }: Pick<StopView, 'eye' | 'focus' | 'box'>, { tan, aspect }: Framing, { w, h }: { w: number; h: number }, room: (most: number) => number): Pick<StopView, 'eye' | 'focus'> {
  const back: Vec3 = [near[0] - focus[0], near[1] - focus[1], near[2] - focus[2]], far = Math.hypot(...back) || 1, heading = headingOf(-back[0], -back[2]), pitch = Math.asin(-back[1] / far);
  const ahead = facing(heading, pitch), up = facing(heading, pitch + Math.PI / 2), right = facing(heading - Math.PI / 2);
  let best: Pick<StopView, 'eye' | 'focus'> = { eye: near, focus }, free: number | null = null;
  for (let k = 1; k < FARTHEST + STEP / 2; k += STEP) {
    const eye: Vec3 = [focus[0] + back[0] * k, focus[1] + back[1] * k, focus[2] + back[2] * k];
    if (k > 1 && far * (k - 1) > (free ??= room(far * (FARTHEST - 1)))) break;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      const d: Vec3 = [(i & 1 ? box.max[0] : box.min[0]) - eye[0], (i & 2 ? box.max[1] : box.min[1]) - eye[1], (i & 4 ? box.max[2] : box.min[2]) - eye[2]], deep = Math.max(0.5, dot(d, ahead)), x = dot(d, right) / deep, y = dot(d, up) / deep;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const x = (x0 + x1) / 2, y = (y0 + y1) / 2, at = far * k;
    best = { eye, focus: [eye[0] + (ahead[0] + right[0] * x + up[0] * y) * at, eye[1] + (ahead[1] + right[1] * x + up[1] * y) * at, eye[2] + (ahead[2] + right[2] * x + up[2] * y) * at] };
    if (x1 - x0 <= 2 * w * tan * aspect && y1 - y0 <= 2 * h * tan) break;
  }
  return best;
}
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Radians that a picture is turned down at most to show what stands low in it. */
const LOWERED = 0.24;
/** What to look at so that `focus` lands at (`x`, `y`) of the picture, each from -1 to 1, and all of `keep.box` over `keep.low`. */
export function composed({ eye, focus }: Pick<StopView, 'eye' | 'focus'>, { tan, aspect }: Framing, x: number, y: number, keep?: { box: Aabb; low: number }): Vec3 {
  const dx = focus[0] - eye[0], dy = focus[1] - eye[1], dz = focus[2] - eye[2], run = Math.hypot(dx, dz), far = Math.hypot(run, dy) || 1;
  const yaw = headingOf(dx, dz) + Math.atan(x * tan * aspect), level = Math.atan2(dy, run) - Math.atan(y * tan);
  let lowest = Infinity;
  if (keep) for (const px of [keep.box.min[0], keep.box.max[0]]) for (const pz of [keep.box.min[2], keep.box.max[2]]) { const ahead = facing(yaw); lowest = Math.min(lowest, Math.atan2(keep.box.min[1] - eye[1], Math.max(0.3, (px - eye[0]) * ahead[0] + (pz - eye[2]) * ahead[2]))); }
  const pitch = clamp(Math.min(level, Math.max(level - LOWERED, keep ? lowest - Math.atan(keep.low * tan) : Infinity)), -1.4, 1.2), d = facing(yaw, pitch);
  return [eye[0] + d[0] * far, eye[1] + d[1] * far, eye[2] + d[2] * far];
}
