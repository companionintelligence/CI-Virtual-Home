import { facing, headingOf } from '../../src/navigation/pose';
import type { Site } from '../../src/navigation/Site';
import { markOf, tellingPlaces, type RoleTable, type StoryPlace } from '../../src/player/places';
import type { Story } from '../../src/player/story';
import { findView, free, Outside, spotsFor, wishFor, type StopView, type Wish } from '../../src/player/views';
import { blocking } from '../../src/scene/foliage/crowns';
import type { Aabb, Vec3 } from '../../src/scene/geometry/MeshBuilder';
import type { HomePlan } from '../../src/scene/plan';
import { AFTER, SETUP } from '../../src/scene/portals';
import type { Tracer } from '../light/tracer';
import { dotsOn, shapesOf, type Dot } from './shapes';

/** Many more spots than the player has the time for. */
const TRIES = { turn: 9, stretches: [0.5, 0.62, 0.78, 1, 1.22, 1.5], lifts: [-0.15, 0, 0.18, 0.35] };
/** The same for small things that lie on something: they are looked down on, from as near as shows all of them. */
const LYING = { ...TRIES, lifts: [-0.15, 0, 0.18, 0.35, 0.55], closer: 0.35, higher: 0.4 };
/** What the parts of a picture are worth: how much of the subject is seen, of what else belongs to the stop, and how large it is. */
const SEEN = 1.7, OTHERS = 0.5, LARGE = 0.8;
/** What it costs when something near takes all of the picture around the subject, and when leaves do. */
const NEAR = 2.2, LEAFY = 1.3;
/** The part of the picture that a subject fills well, by how close the story wants it. */
const FILLS = { close: 0.035, medium: 0.018, wide: 0.009 } as const;
/** Half of the picture around a subject, at one metre, and the rays it is looked at with. */
const PICTURE = { w: 0.6, h: 0.42, across: 13, down: 9 };
/** Metres above a surface from where one looks for what covers it. */
const LIFTED = 0.001;
/** Metres before a point that have to be free if it is to be seen from somewhere, and the ways to look at it from, as parts across and up beside the way it faces itself. */
const CLEARANCE = 0.12, LEANS = [[0, 0], [0, 0.8], [0.9, 0.3], [-0.9, 0.3], [0, 2]] as const;
/** Metres around a camera that have to be free. */
const ROOM = 0.26;
/** Half the size of what lies in the hand. */
const SMALL = 0.26;
/** Worth less than this a view is not told of. */
const LEAST = 0.3;
/** Things that tell nothing from behind or edge-on, and the least cosine beside the way they face. */
const SCREENS = /television|(^|-)tv/, BEFORE = 0.35;
/** The share of the usual distance that is tried when nothing is seen from there. */
const CLOSER = 0.5;

/** A camera is written down in whole centimetres. The player has to be able to stand there as well: a spot on the edge of a room may round to the other side of it. */
export const written = (eye: Readonly<Vec3>): Vec3 => eye.map((v) => Math.round(v * 100) / 100) as unknown as Vec3;

export interface Look { eye: Vec3; total: number; /** Shares of the subject seen, and of the picture taken by what is nearer. */ seen: number; near: number; /** Part of the picture. */ fills: number }
export interface Aimed { beat: string; type: string; view: StopView | null; /** What the player finds by itself, and what was found here. */ usual: Look | null; best: Look | null; /** Which of its places it is told at: 0 for the one that is meant. */ nth: number }

export function aimStory(story: Story, plan: HomePlan, places: readonly StoryPlace[], site: Site, roles: RoleTable): Aimed[] {
  const shapes = new Map<number, Tracer>(), outside = new Outside(plan, site.ground), aimed: Aimed[] = [];
  let last: { eye: Vec3; box: Aabb } | null = null, gone = SETUP;
  for (const beat of story.beats) {
    // The parcel and the box are there from the stop that tells of them to the end of the set-up, and what stands in their place afterwards is not.
    if (plan.staged?.[beat.id]?.some(({ passing }) => passing)) gone = AFTER; else if (story.chapters.find(({ id }) => id === beat.chapter)?.kind !== 'setup') gone = SETUP;
    if (!shapes.has(gone)) shapes.set(gone, shapesOf(plan, gone));
    const { at: _at, ...hint } = beat.camera, all = tellingPlaces(places, roles, beat, plan.staged);
    let told: Aimed = { beat: beat.id, type: 'none', view: null, usual: null, best: null, nth: 0 };
    for (const [nth, place] of all.entries()) {
      const before: Vec3 | null = last?.box === place.box ? last.eye : null, view = findView(site, place, hint, site.ground, before, outside);
      // The street, whole rooms and views from the air are composed by the player.
      if (place.type === 'street' || place.type === 'room' || hint.eye === 'aerial') { if (!view) continue; told = { ...told, type: place.type, view, nth }; break; }
      const wish = nearer(wishFor(site, place, hint, outside.growth)), judge = judgeOf(plan, shapes.get(gone)!, gone, wish);
      const mark = markOf(place), lying = wish.inside && mark !== place.box && mark.max[1] - mark.min[1] < 0.3 && Math.hypot(mark.max[0] - mark.min[0], mark.max[2] - mark.min[2]) < 0.75;
      let best: Look | null = null;
      for (const near of [1, CLOSER]) {
        for (const { eye, score } of spotsFor(site, { ...wish, reach: wish.reach * near }, site.ground, before, lying ? LYING : TRIES).sort((a, b) => b.score - a.score)) {
          if (best && score + SEEN + OTHERS + LARGE <= best.total) break;
          const look = judge(eye, score, best?.total);
          if (look && look.seen >= LEAST && (!best || look.total > best.total) && (wish.inside || outside.open(eye, wish.focus)) && free(site, written(eye), wish.inside, 0.2)) best = look;
        }
        if (best) break;
      }
      if (!view && !best) continue;
      told = { beat: beat.id, type: place.type, view, usual: view && judge(view.eye, 0), best, nth };
      break;
    }
    aimed.push(told);
    const eye = told.best?.eye ?? told.view?.eye;
    if (eye) last = { eye, box: all[told.nth]!.box };
  }
  return aimed;
}

/** A letter or a phone is looked at from closer by than a table told of in the same way. */
function nearer(wish: Wish): Wish {
  const { place, hint, size, inside, near, reach } = wish;
  if (!inside || hint.framing === 'close' || size > SMALL || markOf(place) === place.box) return wish;
  const step = hint.framing === 'wide' ? 0.62 : 0.72;
  return { ...wish, near: near * step, reach: Math.max(near * step, reach * step) };
}

/** Tells what a camera at a spot really shows of a place. */
function judgeOf(plan: HomePlan, shapes: Tracer, gone: number, { place, hint, focus, size, leaves }: Wish): (eye: Vec3, score: number, over?: number) => Look | null {
  /** Whether a point can be seen from anywhere at all, not being the inside of a closed box, the page of a shut book or a sheet under another one. */
  const open = ({ at, n, thin }: Dot): boolean => [1, -1].slice(0, thin ? 2 : 1).some((side) => LEANS.some(([across, up]) => {
    const flat = Math.hypot(n[0], n[2]), [sx, sz] = flat > 0.3 ? [n[2] / flat, -n[0] / flat] : [1, 0], d = [n[0] * side + sx * across, n[1] * side + up, n[2] * side + sz * across], long = Math.hypot(...d);
    return d[0]! * n[0] * side + d[1]! * n[1] * side + d[2]! * n[2] * side > 0.1 * long && !shapes.nearest(at[0] + n[0] * side * LIFTED, at[1] + n[1] * side * LIFTED, at[2] + n[2] * side * LIFTED, d[0]! / long, d[1]! / long, d[2]! / long, CLEARANCE, 0);
  }));
  /** Points on a thing that can be seen, and for one that lies on a cushion none of the cushion under it. */
  const dotsOf = (thing: Aabb, count = 60): Dot[] => {
    const all = dotsOn(plan, thing, gone, count * 2).filter((dot) => (dot.n[1] < 0.7 || !shapes.nearest(dot.at[0], dot.at[1] + LIFTED, dot.at[2], 0, 1, 0, Math.max(LIFTED, thing.max[1] - dot.at[1]), 0)) && open(dot));
    return all.length <= count ? all : all.filter((_, i) => i % 2 === 0).map((dot) => ({ ...dot, area: dot.area * 2 }));
  };
  const main = dotsOf(SCREENS.test(place.type) && !place.body ? place.box : markOf(place)), others = (place.things ?? []).filter(({ box }) => box !== markOf(place)).map(({ box }) => dotsOf(box, 24)), good = FILLS[hint.framing];
  const hidden = (eye: Vec3, d: Vec3, far: number): boolean => shapes.nearest(...eye, ...d, far, 0) || leaves.some((g) => (blocking(g, eye, d) ?? Infinity) < far - 0.15);
  /** The share of what faces the camera that is seen, and the part of a sphere around it that this takes. */
  const show = (dots: readonly Dot[], eye: Vec3): { seen: number; angle: number } => {
    let all = 0, seen = 0;
    for (const { at, n, area, thin } of dots) {
      const x = at[0] - eye[0], y = at[1] - eye[1], z = at[2] - eye[2], far = Math.hypot(x, y, z) || 1, turned = -(n[0] * x + n[1] * y + n[2] * z) / far, part = area * (thin ? Math.abs(turned) : Math.max(0, turned)) / far ** 2;
      if (part <= 0) continue;
      all += part;
      if (!hidden(eye, [x / far, y / far, z / far], far - 0.012)) seen += part;
    }
    return { seen: all > 0 ? seen / all : 0, angle: seen };
  };
  // Plants are not in the plan's own shapes.
  const box = markOf(place), grown = main.length < 4, points: Dot[] = grown ? [0.15, 0.5, 0.85].flatMap((u) => [0.5, 0.75, 0.95].flatMap((v) => [0.15, 0.5, 0.85].map((w): Dot => ({ at: [box.min[0] + (box.max[0] - box.min[0]) * u, box.min[1] + (box.max[1] - box.min[1]) * v, box.min[2] + (box.max[2] - box.min[2]) * w], n: [0, 1, 0], area: size ** 2 / 9, thin: true })))) : main;
  const front = SCREENS.test(place.type) ? place.facing : undefined;
  return (eye, score, over = -Infinity) => {
    if (front && (eye[0] - focus[0]) * front[0] + (eye[2] - focus[2]) * front[1] < BEFORE * Math.hypot(eye[0] - focus[0], eye[2] - focus[2])) return null;
    const own = show(points, eye);
    if (score + SEEN * own.seen + OTHERS + LARGE <= over) return null;
    for (let i = 0; i < 14; i++) { const up = 1 - (2 * i + 1) / 14, r = Math.sqrt(1 - up * up), a = i * 2.39996; if (shapes.nearest(...eye, Math.cos(a) * r, up, Math.sin(a) * r, ROOM, 0)) return null; }
    const more = others.length ? others.reduce((sum, dots) => sum + show(dots, eye).seen, 0) / others.length : own.seen, fills = own.angle / 2, dx = focus[0] - eye[0], dz = focus[2] - eye[2], run = Math.hypot(dx, dz), far = Math.hypot(run, focus[1] - eye[1]), yaw = headingOf(dx, dz), pitch = Math.atan2(focus[1] - eye[1], run);
    let near = 0, leafy = 0, all = 0;
    for (let i = 0; i < PICTURE.across; i++) for (let j = 0; j < PICTURE.down; j++) {
      const u = ((i + 0.5) / PICTURE.across * 2 - 1) * PICTURE.w, v = ((j + 0.5) / PICTURE.down * 2 - 1) * PICTURE.h, d = facing(yaw - Math.atan(u), pitch + Math.atan(v)), weight = 1.4 - Math.hypot(u / PICTURE.w, v / PICTURE.h) / 2, reach = Math.min(far * 0.62, far - size);
      all += weight;
      if (shapes.nearest(...eye, ...d, reach, 0)) near += weight * (shapes.distance < 0.55 ? 1.5 : 1);
      else if (leaves.length > 0 && leaves.some((g) => (blocking(g, eye, d) ?? Infinity) < reach)) leafy += weight;
    }
    return { eye, seen: own.seen, near: near / all, fills, total: score + SEEN * own.seen + OTHERS * more + LARGE * Math.min(1, Math.sqrt(fills / good)) - NEAR * near / all - LEAFY * leafy / all };
  };
}
