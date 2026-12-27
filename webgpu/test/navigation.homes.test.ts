import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { unitOf } from '../../scripts/apartment-unit.mjs';
import { planDive, type Dive } from '../src/navigation/Dive';
import { meets } from '../src/navigation/doors';
import { planFlight } from '../src/navigation/flight';
import type { Lens } from '../src/navigation/framing';
import { STILL, WalkMode } from '../src/navigation/modes';
import { OrbitMode } from '../src/navigation/OrbitMode';
import { eyeOf, facing, headingOf, viewTan, type Pose } from '../src/navigation/pose';
import { levelOf, sectionOf } from '../src/navigation/section';
import { Site } from '../src/navigation/Site';
import { subjectsOf } from '../src/navigation/subject';
import { EYE, HEADROOM, RADIUS } from '../src/navigation/visitor';
import type { Aabb, Vec3 } from '../src/scene/geometry/MeshBuilder';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { regionOf, type HomeView } from '../src/scene/OpenHome';
import { createGround } from '../src/scene/terrain';
import { openHome } from './support/opened';

const folder = join(import.meta.dirname, '../public/homes'), specs = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => JSON.parse(readFileSync(join(folder, f), 'utf8')) as HouseSpec);
const FPS = 20, times = { grid: 0, path: 0, flight: 0, walks: 0, flights: 0, dives: 0 };
const timed = <T>(key: 'grid' | 'path' | 'flight', work: () => T): T => { const from = performance.now(), result = work(); times[key] = Math.max(times[key], performance.now() - from); return result; };
const apart = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[2] - b[2]) + Math.abs(a[1] - b[1]);
const at = (p: Vec3): string => p.map((v) => v.toFixed(2)).join(', ');

/** Where a point shows in the picture of someone on foot, from -1 to 1 across and up. */
function shown({ x, y, z, yaw, pitch }: Pose, { tan, aspect }: Lens, p: Vec3): [number, number] {
  const dx = p[0] - x, dz = p[2] - z, ahead = Math.max(0.01, -dx * Math.sin(yaw) - dz * Math.cos(yaw));
  return [(dx * Math.cos(yaw) - dz * Math.sin(yaw)) / ahead / (tan * aspect), ((p[1] - y) / ahead - Math.tan(pitch)) / tan];
}

/** Whether the camera of a flight goes through something. */
function pierces(site: Site, pose: (t: number) => Pose): string | null {
  for (let i = 1, last = eyeOf(pose(0)); i <= 300; i++) {
    const now = eyeOf(pose(i / 300)), d: Vec3 = [now[0] - last[0], now[1] - last[1], now[2] - last[2]], run = Math.hypot(...d);
    if (run > 1e-4 && site.space.raycast(last, [d[0] / run, d[1] / run, d[2] / run], run)) return at(now);
    last = now;
  }
  return null;
}

/** Whether the camera comes into a room beside its open top, or through something in it. It may brush the head of a stair or a wall while it passes them. */
function misses(site: Site, dive: Dive, { min, max }: Aabb): string | null {
  const lift = dive.lift(), top = max[1] + lift - 0.35, aside = 0.16;
  for (let i = 1, last = eyeOf(dive.pose(0)); i <= 200; i++) {
    const now = eyeOf(dive.pose(i / 200)), [x, y, z] = now, d: Vec3 = [x - last[0], y - last[1], z - last[2]], run = Math.hypot(...d);
    if (y < top && x > min[0] - 6 && x < max[0] + 6 && z > min[2] - 6 && z < max[2] + 6) {
      if (x < min[0] - aside || x > max[0] + aside || z < min[2] - aside || z > max[2] + aside) return at(now);
      if (run > 1e-4 && last[1] < top && site.space.raycast([last[0], last[1] - lift, last[2]], [d[0] / run, d[1] / run, d[2] / run], run)) return at(now);
    }
    last = now;
  }
  return null;
}

describe.each(specs.map((s) => [s.id, s] as const))('%s', (_id, spec) => {
  const plan = planHouse(spec, { texelsPerMetre: 2 }), site = new Site(plan, createGround(plan.ground)), { space, air } = site, unit = unitOf(spec);
  timed('grid', () => space.grid);
  const start = site.arrival(plan.viewpoint.eye), feet: Vec3 = [start.x, start.y - EYE, start.z], own = plan.rooms.filter((r) => r.indoor && unit.rooms.has(`${spec.levels[r.level]?.id}/${r.name}`));

  it('is entered in a room of its own, with something to see', () => {
    expect(space.canStand(feet[0], feet[2], feet[1])).toBe(true);
    expect(own.some(({ box: { min, max } }) => start.x > min[0] && start.x < max[0] && start.z > min[2] && start.z < max[2] && start.y > min[1] && start.y < max[1]), at(feet)).toBe(true);
    expect(space.raycast(eyeOf(start), [-Math.sin(start.yaw), 0, -Math.cos(start.yaw)])?.distance ?? 99).toBeGreaterThan(2.5);
    const flight = timed('flight', () => planFlight(air, { ...start, x: plan.viewpoint.eye[0], y: plan.viewpoint.eye[1], z: plan.viewpoint.eye[2] }, start));
    expect(flight).not.toBeNull(); expect(pierces(site, (t) => flight!.pose(t))).toBeNull();
  });

  it('has open doors that one walks around, and none that keeps anybody out', () => {
    const soft = (plan.leaves ?? []).filter(({ from, to, y }) => !space.blocked(from[0] * 0.3 + to[0] * 0.7, from[1] * 0.3 + to[1] * 0.7, y, 0.1));
    expect(soft.length, 'doors that give way').toBeLessThanOrEqual(1);
  });

  it('can be walked and flown through, into every indoor room', () => {
    const wrong: string[] = [], shut: string[] = [], places = Array.from({ length: space.grid.count }, (_, i) => space.grid.place(i));
    for (const { name, box: { min, max } } of own) {
      // A bed may well part a room in two, but at least a third of its floor can be walked on.
      const inside = places.filter(([x, y, z]) => x > min[0] && x < max[0] && z > min[2] && z < max[2] && y > min[1] - 0.1 && y < max[1] - 0.1), some = inside.filter((_, i) => i % Math.ceil(inside.length / 20) === 0), open = some.filter((p) => space.grid.nearest(p, 0.05, feet));
      if (inside.length === 0) {
        // In the well of a stair and in a store under the foot of a roof there is nowhere to stand. One is shown such a place from beside it.
        const tall = (x: number, z: number): boolean => { const f = space.floorAt(x, z, min[1], 0.1); return f !== null && !space.raycast([x, f + 0.1, z], [0, 1, 0], HEADROOM - 0.1); }, fits = Array.from({ length: 900 }, (_, i): [number, number] => [min[0] + RADIUS + (i % 30) / 29 * (max[0] - min[0] - 2 * RADIUS), min[2] + RADIUS + Math.floor(i / 30) / 29 * (max[2] - min[2] - 2 * RADIUS)]).filter(([x, z]) => [[0, 0], [RADIUS, 0], [-RADIUS, 0], [0, RADIUS], [0, -RADIUS]].every(([dx, dz]) => tall(x + dx! * 0.99, z + dz! * 0.99)));
        const beside = site.within({ name, box: { min, max } }, 0), off = beside ? Math.hypot(Math.max(min[0] - beside.x, 0, beside.x - max[0]), Math.max(min[2] - beside.z, 0, beside.z - max[2])) : Infinity;
        if (fits.length > 90 || off > 1.5 || !space.path(feet, [beside!.x, beside!.y - EYE, beside!.z])) shut.push(name);
        continue;
      }
      if (open.length * 3 <= some.length) { shut.push(name); continue; }
      const away = ([x, , z]: Vec3): number => Math.hypot(x - (min[0] + max[0]) / 2, z - (min[2] + max[2]) / 2), goal = open.reduce((a, b) => (away(b) < away(a) ? b : a)), mode = new WalkMode(site);
      timed('path', () => space.path(feet, goal));
      mode.stand(feet, start.yaw); mode.walkTo(goal);
      for (let n = 0; mode.walking && n < 90 * FPS; n++) { mode.update(1 / FPS, STILL); const [x, y, z] = mode.feet!; if (!space.canStand(x, z, y)) wrong.push(`${name}: nobody can stand at ${at(mode.feet!)}`); }
      times.walks++;
      if (apart(mode.feet!, goal) > 0.15) wrong.push(`${name}: the walk ends at ${at(mode.feet!)}, not at ${at(goal)}`);
      const flight = timed('flight', () => planFlight(air, start, { x: goal[0], y: goal[1] + EYE, z: goal[2], yaw: 0, pitch: 0 })), through = flight && pierces(site, (t) => flight.pose(t));
      times.flights++;
      if (!flight || through) wrong.push(`${name}: ${through ? `the flight goes through something at ${through}` : 'no flight'}`);
    }
    expect(wrong).toEqual([]);
    expect(shut, 'no way on foot').toEqual([]);
  }, 60_000);

  it('can be entered from above in every room once it is opened, and one stands there on the floor', () => {
    const wrong: string[] = [], { storeys } = plan, lens = { tan: viewTan(1.6, 0.3, 0.29), aspect: 1.6, x: 0, y: 0, wide: 1, high: 1 }, orbit = new OrbitMode(site, () => lens);
    const views: HomeView[] = [...storeys.map((_, storey) => ({ mode: 'dollhouse' as const, storey })), ...(storeys.length > 1 ? [{ mode: 'floors' as const }] : [])];
    for (const view of views) {
      const open = orbit.open = openHome(plan, view);
      orbit.aim({ azimuth: view.mode === 'floors' ? 140 : 0 });
      const aloft = orbit.enter(), shown = open.rooms().filter(({ storey }) => view.mode === 'floors' || storey === view.storey);
      if (shown.length === 0) wrong.push(`${JSON.stringify(view)} shows no room`);
      for (const { room } of shown) {
        const place = site.within(room, aloft.yaw, true), floor = place && space.floorBelow(place.x, place.z, place.y), inside = place && site.roomAt(eyeOf(place)), name = `${room.name} in ${JSON.stringify(view)}`;
        if (!place || floor === null || !space.canStand(place.x, place.z, floor) || Math.abs(place.y - floor - EYE) > 0.02) { wrong.push(`${name}: nobody can stand there`); continue; }
        const dive = inside && planDive(open, inside, aloft, place, false, site), through = dive && misses(site, dive, inside!.box);
        times.dives++;
        if (!dive) wrong.push(`${name}: no way in`); else if (through) wrong.push(`${name}: the way in goes through something at ${through}`);
        else { const { x, y, z, pitch } = dive.pose(1); if (Math.hypot(x - place.x, y - dive.lift() - place.y, z - place.z) > 0.001 || Math.abs(pitch - place.pitch) > 0.001) wrong.push(`${name}: the way in ends beside its place`); }
      }
    }
    expect(wrong).toEqual([]);
  }, 60_000);

  it.each([['a screen', 1.6], ['a phone', 412 / 915]] as const)('shows what its rooms are about on %s', (_, aspect) => {
    // On a wide page a panel lies over the right of the picture.
    const lens = site.lens = { tan: viewTan(aspect, 0.6, 0.44), aspect, x: aspect > 1 ? -0.25 : 0, y: 0, wide: aspect > 1 ? 0.75 : 1, high: 1 }, aside: string[] = [], cut: string[] = [];
    const rooms = own.flatMap((room) => subjectsOf(room.box, room.name, plan.items).slice(0, 1).filter((s) => s.worth > 5).map((thing) => ({ room, thing }))), places = Array.from({ length: space.grid.count }, (_, i) => space.grid.place(i));
    for (const { room: { name, box }, thing: { at: [x, y, z], high, half: [w, d], front: [s, c] } } of rooms) {
      const inside = (view: Pose, u: number, v: number, up: number): boolean => shown(view, lens, [x + u * w * c + v * d * s, y + up * high, z - u * w * s + v * d * c]).every((p) => Math.abs(p) <= 1), whole = (view: Pose): boolean => [-1, 1].every((u) => [-1, 1].every((v) => inside(view, u, v, 0) && inside(view, u, v, 1)));
      const view = site.within({ name, box }, 0, true)!, { min, max } = box;
      if (!inside(view, 0, 0, 0.5)) aside.push(name);
      // Many a bath or a small bedroom has no place far enough from it, or hardly any.
      const within = places.filter(([px, py, pz]) => px > min[0] + 0.1 && px < max[0] - 0.1 && pz > min[2] + 0.1 && pz < max[2] - 0.1 && Math.abs(py - min[1]) < 0.3), could = within.filter(([px, py, pz]) => [0, -0.1, -0.2].some((pitch) => whole({ x: px, y: py + EYE, z: pz, yaw: headingOf(x - px, z - pz), pitch })));
      if (!whole(view) && could.length > within.length / 20) cut.push(name);
    }
    // An open door may stand at the edge of a picture, but does not fill it.
    const behind = own.filter(({ name, box }) => {
      const view = site.within({ name, box }, 0, true)!, eye = eyeOf(view), rays = Array.from({ length: 15 }, (_, i) => facing(view.yaw - Math.atan((i / 7 - 1) * lens.tan * aspect)));
      return rays.filter((d) => { const door = Math.min(9, ...(plan.leaves ?? []).map((leaf) => meets(leaf, eye, d))); return door < 9 && !space.raycast(eye, d, door); }).length > rays.length / 2;
    });
    expect(behind.map((room) => room.name), 'a door is in the way').toEqual([]);
    expect(aside.length, `their main thing is not in the picture: ${aside.join(', ')}`).toBeLessThanOrEqual(1 + rooms.length * 0.12);
    expect(cut.length, `it is cut off, though there is room enough: ${cut.join(', ')}`).toBeLessThanOrEqual(1 + rooms.length * 0.15);
  });

  it('is cut from above where one looks into its rooms, at any height asked for', () => {
    const { storeys } = plan, { top } = regionOf(plan), shows = (at: number): boolean => at >= top || storeys.some(({ floor, ceiling }) => at > floor + 0.3 && at < Math.max(ceiling, floor + 0.5) - 0.1), low = storeys[0]!.floor;
    const best = levelOf(plan, top), home = storeys.findLast((s) => !s.empty)!;
    expect(best - home.floor, 'at first').toBeGreaterThan(0.9); expect(best).toBeLessThan(home.ceiling);
    let stuck = '';
    for (let at = low; at <= top; at += 0.05) if (!shows(levelOf(plan, top, at))) stuck ||= `nothing to see at ${at.toFixed(2)}`;
    // Step by step one gets from the top to the bottom and back.
    for (const [from, to] of [[top, low + 0.4], [low + 0.4, top]] as const) {
      const step = (top - low) * 0.02 * Math.sign(to - from);
      let at = from, n = 0;
      while (Math.abs(to - at) > Math.abs(step) + 0.05 && n++ < 60) at = levelOf(plan, top, at + step, at);
      if (n > 60) stuck ||= `stuck at ${at.toFixed(2)} on the way to ${to.toFixed(2)}`;
    }
    expect(stuck).toBe('');
  });

  it('is cut where one looks into its rooms, from every side', () => {
    const region = regionOf(plan), storeys = plan.storeys.filter((s) => !s.empty);
    for (const axis of ['x', 'z'] as const) for (const flip of [false, true]) {
      const cut = sectionOf(plan, region, axis, flip), k = axis === 'x' ? 0 : 2, o = 2 - k, plane = region.min[axis] + (region.max[axis] - region.min[axis]) * cut.at, put = (along: number, y: number, across: number): Vec3 => (k === 0 ? [along, y, across] : [across, y, along]);
      // A wing that stands back behind a garden shows its outside. Wherever else there is a room behind the plane, one sees a metre into one, and no wall lies lengthwise in it.
      const looks = storeys.flatMap(({ floor, levels }) => {
        const behind = plan.rooms.filter(({ indoor, level, box: { min, max } }) => indoor && levels.includes(level) && (flip ? max[k]! > plane && min[k]! < plane + 1.5 : min[k]! < plane && max[k]! > plane - 1.5)), from = Math.min(...behind.map((r) => r.box.min[o]!)), to = Math.max(...behind.map((r) => r.box.max[o]!));
        return Array.from({ length: Math.max(0, Math.floor((to - from) / 0.25)) }, (_, i) => put(plane + (flip ? -0.12 : 0.12), floor + 1.5, from + (i + 0.5) * 0.25)).filter((p) => behind.some(({ box: { min, max } }) => p[o]! > min[o]! && p[o]! < max[o]!));
      }).map((p) => site.roomAt(p) !== null && space.raycast(p, put(flip ? 1 : -1, 0, 0), 1.12) === null);
      expect(cut).toMatchObject({ axis, flip }); expect(Math.abs(cut.at - 0.5)).toBeLessThanOrEqual(0.2501);
      expect(looks.filter(Boolean).length / looks.length, `cut at ${cut.at.toFixed(2)} of ${axis}${flip ? ', from its beginning' : ''}`).toBeGreaterThan(0.7);
    }
  });
});

afterAll(() => { console.log(`${times.walks} walks, ${times.flights} flights, ${times.dives} ways in from above; at most ${times.grid.toFixed(0)} ms for a net, ${times.path.toFixed(0)} ms for a path, ${times.flight.toFixed(0)} ms for a flight`); });
