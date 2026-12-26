import { headingOf } from '../../src/navigation/pose';
import { crossing, growthOf } from '../../src/scene/foliage/crowns';
import type { Aabb, Vec2, Vec3 } from '../../src/scene/geometry/MeshBuilder';
import { planHouse } from '../../src/scene/house/planHouse';
import type { HouseSpec } from '../../src/scene/house/types';
import type { HomePlan, Landing } from '../../src/scene/plan';
import { SETUP } from '../../src/scene/portals';
import { createGround } from '../../src/scene/terrain';
import { shapesOf } from './shapes';

/** Half the height of the picture that opens a home as a tangent, its shape, and the rays it is looked at with. */
const TAN = 0.414, ASPECT = 1.78, ACROSS = 72, DOWN = 40, FAR = 90;
/** Where the camera may stand as well: turned around the home from where it would stand by itself, in radians, and closer by a share. */
const TURNS = [0, -0.14, 0.14, -0.28, 0.28, -0.42, 0.42, -0.6, 0.6, -0.8, 0.8, -1, 1], CLOSER = [1, 0.88, 0.78];
/** The parts of half the width and half the height that the home may take, the share of the picture that shows it well, and how many of the best places are planned anew, for what grows there to make way. */
const WITHIN = 0.84, HIGH = 0.84, FILLS = 0.32, FINAL = 3;
const VEHICLE = /(^|-)(car|van|truck|trailer)$/, TALL = 2.6;

/** What speaks for and against a first picture: shares of it that show the home, that hide it behind trees and vans, that are empty road and lawn, and that something right before the camera takes. */
export interface Shown { total: number; home: number; hidden: number; empty: number; near: number; over: number; door: boolean }
/** Turning far around the home costs, for each radian; from further aside than this its front is hardly seen. */
const TURNING = 0.3, ASKANCE = 0.86;
const FRONT: Readonly<Record<string, Vec2>> = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };

/** Metres outside the corners of a home at which the ground there is measured, clear of what was dug for it. */
const BESIDE = 0.6;
/** The height that a camera before a home has over the ground at least. */
const STAND = 3.2;
const lies = ({ ground }: HomePlan): boolean => ground.kind === 'lot' && ground.land !== undefined;

/** Judges the picture a plan opens with, or one from another place at the same height. */
function judgeOf(plan: HomePlan): (eye: Vec3) => Shown {
  const shapes = shapesOf(plan, SETUP), plants = growthOf(plan.plants, createGround(plan.ground)), { target } = plan.viewpoint, inside = plan.rooms.filter((r) => r.indoor).map((r) => r.box), lowest = Math.min(...inside.map((b) => b.min[1])), ground = createGround(plan.ground);
  /** Where the foot of the home is seen: on a slope its lowest floor may lie in the ground. */
  const foot = (x: number, z: number): number => (lies(plan) ? ground(x, z) : lowest);
  const vans = plan.items.filter(({ type }) => VEHICLE.test(type)).map(({ at: [x, y, z], size: [w, h, d], turn }) => ({ x, y, z, w, h, d, s: Math.sin(turn * Math.PI / 180), c: Math.cos(turn * Math.PI / 180) }));
  const own = ([x, y, z]: Vec3): boolean => inside.some(({ min, max }) => x > min[0] - 1.3 && x < max[0] + 1.3 && z > min[2] - 1.3 && z < max[2] + 1.3 && y > min[1] + 0.2 && y < max[1] + 4);
  /** Metres to the home in a direction, had it nothing before it. */
  const reach = (eye: Vec3, d: Vec3, { min, max }: Aabb): number => {
    let from = 0, to = FAR;
    for (let k = 0; k < 3; k++) { const a = (min[k]! - eye[k]!) / (d[k]! || 1e-9), b = (max[k]! - eye[k]!) / (d[k]! || 1e-9); from = Math.max(from, Math.min(a, b)); to = Math.min(to, Math.max(a, b)); }
    return to > from ? from : Infinity;
  };
  /** The ridges of the home, and its foot. */
  const crests = plan.storeys.flatMap((s) => s.roofs ?? []).flatMap(({ x0, z0, x1, z1, tops }) => { const n = Math.sqrt(tops.length); return [...tops].map((top, i): Vec3 => [x0 + (x1 - x0) * (i % n) / (n - 1), top, z0 + (z1 - z0) * Math.floor(i / n) / (n - 1)]); });
  const doors = plan.openings.filter(({ rooms: [a, b] }) => { const [p, q] = [a, b].map((id) => plan.rooms.find((r) => r.id === id)?.indoor ?? false); return p !== q; });
  return (eye) => {
    const yaw = headingOf(target[0] - eye[0], target[2] - eye[2]), run = Math.hypot(target[0] - eye[0], target[2] - eye[2]), up = (target[1] - eye[1]) / run, long = Math.hypot(1, up), s = Math.sin(yaw), c = Math.cos(yaw);
    let home = 0, hidden = 0, empty = 0, near = 0;
    for (let i = 0; i < ACROSS; i++) for (let j = 0; j < DOWN; j++) {
      const u = ((i + 0.5) / ACROSS * 2 - 1) * TAN * ASPECT, v = (1 - (j + 0.5) / DOWN * 2) * TAN, ahead = (1 - v * up) / long, rise = (up + v) / long, size = Math.hypot(ahead, rise, u), d: Vec3 = [(-s * ahead + c * u) / size, rise / size, (-c * ahead - s * u) / size], part = 1 / ACROSS / DOWN;
      const hit = shapes.nearest(...eye, ...d, FAR, 0) ? shapes.distance : FAR, at: Vec3 = [eye[0] + d[0] * hit, eye[1] + d[1] * hit, eye[2] + d[2] * hit], there = Math.min(...inside.map((b) => reach(eye, d, b)));
      let leaf = Infinity, tall = 0;
      for (const g of plants) { const far = crossing(g, eye, d); if (far !== null && far < leaf) { leaf = far; tall = g.ry * 2; } }
      const van = vans.some((o) => { const dx = at[0] - o.x, dz = at[2] - o.z; return at[1] < o.y + o.h + 0.1 && Math.abs(dx * o.c - dz * o.s) < o.w / 2 + 0.1 && Math.abs(dx * o.s + dz * o.c) < o.d / 2 + 0.1; });
      if (leaf < hit && leaf < there) { if (there < Infinity) hidden += part * (tall > TALL ? 1 : 0.15); if (leaf < 7) near += part; }
      else if (hit < FAR && own(at)) home += part;
      else if (there < Infinity && hit < there - 0.5) hidden += part * (van ? 1.2 : at[1] > foot(at[0], at[2]) + 1.6 ? 1 : 0.3);
      else if (d[1] < 0 && (hit === FAR || at[1] < foot(at[0], at[2]) + 0.25)) empty += part;
      if (hit < 6 && at[1] > eye[1] - 1) near += part;
    }
    let over = 0;
    for (const { min, max } of inside) for (const x of [min[0], max[0]]) for (const z of [min[2], max[2]]) { const dx = x - eye[0], dz = z - eye[2], deep = -s * dx - c * dz; over = Math.max(over, Math.abs(c * dx - s * dz) / Math.max(0.5, deep) / TAN / ASPECT - WITHIN); }
    const tall = [...crests, ...inside.flatMap(({ min, max }) => [min[0], max[0]].flatMap((x) => [min[2], max[2]].map((z): Vec3 => [x, Math.max(lowest, foot(x + Math.sign(x - (min[0] + max[0]) / 2) * BESIDE, z + Math.sign(z - (min[2] + max[2]) / 2) * BESIDE)), z])))].reduce((most, [x, y, z]) => Math.max(most, Math.abs(Math.tan(Math.atan2(y - eye[1], -s * (x - eye[0]) - c * (z - eye[2])) - Math.atan(up))) / TAN), 0);
    over = Math.max(over, tall - HIGH, 0);
    const door = doors.some(({ center: [x, y, z], normal: [nx, , nz] }) => { const side = Math.sign((eye[0] - x) * nx + (eye[2] - z) * nz), to: Vec3 = [x + nx * side * 0.35 - eye[0], y + 0.2 - eye[1], z + nz * side * 0.35 - eye[2]], far = Math.hypot(...to), d: Vec3 = [to[0] / far, to[1] / far, to[2] / far]; return !shapes.nearest(...eye, ...d, far - 0.1, 0) && !plants.some((g) => (crossing(g, eye, d) ?? Infinity) < far); });
    return { home, hidden, empty, near, over, door, total: 2.6 * Math.min(home, FILLS) - 1.5 * Math.max(0, home - FILLS) - 4.5 * hidden - 0.9 * Math.max(0, empty - 0.2) - 4 * near - 6 * over + (door ? 0.12 : 0) };
  };
}

/** From where a home is seen first: where it stands by itself, or a place around it from which less hides it and it fills the picture better. Null where nothing is better by much. */
export function standOutside(spec: HouseSpec): { at: Landing | null; was: Shown; is: Shown } {
  const { outside: _, ...landings } = (spec.landings ?? {}) as Record<string, readonly [Landing, Landing]>, planned = (at: Vec2 | null): HomePlan => planHouse({ ...spec, landings: at ? { ...landings, outside: [[...at, 0, 0], [...at, 0, 0]] } : landings }, { texelsPerMetre: 1 });
  const plan = planned(null), { eye, target } = plan.viewpoint, judge = judgeOf(plan), was = judge(eye), dx = eye[0] - target[0], dz = eye[2] - target[2];
  const { lot: { street }, entry } = spec, [nx, nz] = FRONT[street && street !== 'none' ? street : entry.side]!, aside = (turn: number): number => { const x = dx * Math.cos(turn) + dz * Math.sin(turn), z = dz * Math.cos(turn) - dx * Math.sin(turn); return Math.acos((x * nx + z * nz) / Math.hypot(x, z)); };
  const places = TURNS.filter((turn) => turn === 0 || aside(turn) < ASKANCE).flatMap((turn) => CLOSER.map((share): { at: Vec2; cost: number } => ({ at: [target[0] + (dx * Math.cos(turn) + dz * Math.sin(turn)) * share, target[2] + (dz * Math.cos(turn) - dx * Math.sin(turn)) * share], cost: Math.abs(turn) * TURNING }))).slice(1);
  // On a slope the camera stands as high over the ground at each place, and no lower than here.
  const ground = createGround(plan.ground), high = eye[1] - ground(eye[0], eye[2]), onFoot = (spec as { use?: string }).use === 'office', heightAt = ([x, z]: Vec2): number => (!lies(plan) ? eye[1] : onFoot ? ground(x, z) + high : Math.max(eye[1], ground(x, z) + Math.min(high, STAND)));
  const best = places.map(({ at, cost }) => ({ at, cost, total: judge([at[0], heightAt(at), at[1]]).total - cost })).sort((a, b) => b.total - a.total).slice(0, FINAL).map(({ at, cost }) => { const again = planned(at), judged = judgeOf(again)(again.viewpoint.eye); return { at, judged: { ...judged, total: judged.total - cost } }; }).reduce((a, b) => (b.judged.total > a.judged.total ? b : a));
  return best.judged.total > was.total + 0.06 ? { at: [Math.round(best.at[0] * 100) / 100, Math.round(best.at[1] * 100) / 100, 0, 0], was, is: best.judged } : { at: null, was, is: was };
}
