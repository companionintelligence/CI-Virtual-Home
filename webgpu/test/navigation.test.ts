import { PerspectiveCamera, Vector3 } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { STOREY, testHouse } from '../sandbox/navigate.fixture';
import { Airspace } from '../src/navigation/Airspace';
import { CameraLens } from '../src/navigation/CameraLens';
import { planFlight } from '../src/navigation/flight';
import { stick } from '../src/navigation/Gamepads';
import { STILL, WalkMode } from '../src/navigation/modes';
import { eyeOf, facing, headingOf, indoorness, lookingAt, photoTan, turnTo, viewTan, type Pose } from '../src/navigation/pose';
import { Site, type NavigablePlan } from '../src/navigation/Site';
import { gazeThrough } from '../src/navigation/Tilt';
import { heightOf, WalkSpace } from '../src/navigation/WalkSpace';
import { seeded } from '../src/scene/noise';
import type { Aabb, Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { PlanItem, Walkable } from '../src/scene/plan';

const house = testHouse(), space = new WalkSpace(house), top = STOREY * 2;
const LIVING: Vec3 = [2, 0, 4], KITCHEN: Vec3 = [13, 0, 2], BEDROOM: Vec3 = [5, STOREY, 3], STUDY: Vec3 = [13, STOREY, 3.2], STUDIO: Vec3 = [9, top, 2], ROOF: Vec3 = [3, top, 3], LAWN: Vec3 = [-5, -0.8, 17];

/** Follows a path the way a visitor does, with `move` alone, and returns where it ends. */
function follow(s: WalkSpace, path: readonly Vec3[], pace = 0.04): Vec3 {
  let at = path[0]!;
  for (const corner of path.slice(1)) for (let i = 0; i < 4000; i++) {
    const dx = corner[0] - at[0], dz = corner[2] - at[2], left = Math.hypot(dx, dz);
    if (left < 0.03) break;
    at = s.move(at, dx / left * Math.min(pace, left), dz / left * Math.min(pace, left));
    if (!s.canStand(at[0], at[2], at[1])) throw new Error(`cannot stand at ${at.join(', ')}`);
  }
  return at;
}
const near = (a: Vec3, b: Vec3, within = 0.15): void => { expect(Math.hypot(a[0] - b[0], a[2] - b[2]), `${a.map((v) => v.toFixed(2)).join(', ')} is not ${b.join(', ')}`).toBeLessThan(within); expect(Math.abs(a[1] - b[1])).toBeLessThan(0.1); };

describe('WalkSpace', () => {
  it('keeps storeys, stairs and thresholds apart by height', () => {
    expect(space.floorAt(5, 3, 0)).toBe(0); expect(space.floorAt(5, 3, STOREY)).toBe(STOREY); expect(space.floorAt(5, 3, 1.6)).toBeNull();
    // Beside a stair there is the floor; on it, the stair, and no floor beneath where one would bump their head.
    expect(space.floorAt(9.2, 3, 0)).toBe(0); expect(space.floorAt(8, 0.8, 0)).toBeGreaterThan(0.05); expect(space.floorAt(8, 3, 0)).toBeNull(); expect(space.floorAt(8, 3, 1.7)).toBeCloseTo((3 - 0.7) / 4.16 * STOREY);
    // The upper floor is open above the stair's upper half although its plan covers it.
    expect(space.floorAt(8, 4.4, STOREY)).toBeCloseTo((4.4 - 0.7) / 4.16 * STOREY); expect(space.floorAt(8, 1, STOREY)).toBe(STOREY);
    // The garden door stands in a wall between two rectangles that do not touch.
    expect(space.floorAt(4, 6.08, 0)).toBeCloseTo(-0.027, 2);
    expect(space.floorBelow(5, 3, STOREY + 1.65)).toBe(STOREY); expect(space.floorBelow(-5, 17, 9)).toBe(-0.8);
  });

  it('treats water, furniture and drops as places not to walk', () => {
    expect(space.canStand(-2, 13, -0.8)).toBe(false); expect(space.canStand(9.5, 8, -0.05)).toBe(false); expect(space.canStand(9.5, 6.6, -0.05)).toBe(true);
    expect(space.canStand(2, 1.5, 0)).toBe(false); expect(space.canStand(5, 2.75, 0)).toBe(false);
    // Off the roof, over the balcony's edge, and into the pool.
    near(space.move(ROOF, 0, 9), [3, top, 6], 0.01); near(space.move([4, STOREY, 7], 0, 5), [4, STOREY, 7.4], 0.13); near(space.move([9.5, -0.05, 6.6], 0, 4), [9.5, -0.05, 6.9], 0.13);
  });

  it('slides along walls and around corners instead of sticking', () => {
    near(space.move([5, 0, 0.6], -3, -1), [2, 0, 0.4], 0.01);
    // Diagonally into the door frame: the frame turns the walk through the opening.
    expect(follow(space, [[6.6, 0, 4.4], [8.6, 0, 5]])[0]).toBeGreaterThan(8.4);
  });

  it('finds the way through 0.8 m doors, up and down a stair and a spiral, and out to the garden', () => {
    for (const [from, to] of [[LIVING, KITCHEN], [LIVING, BEDROOM], [KITCHEN, STUDY], [STUDY, STUDIO], [LIVING, ROOF], [STUDIO, LAWN], [ROOF, LIVING]] as const) {
      const path = space.path(from, to);
      expect(path, `${from.join()} to ${to.join()}`).not.toBeNull();
      near(follow(space, path!), to); near(follow(space, path!, 0.35), to, 0.2);
    }
    // Straight where nothing is in the way.
    expect(space.path(LIVING, [6.5, 0, 4])).toHaveLength(2);
  });

  it('does not depend on how a home lines up with the net', () => {
    for (let i = 0; i < 12; i++) {
      const dx = i * 0.0173, dz = i * 0.0311 - 7.77, s = new WalkSpace(testHouse(dx, dz)), at = ([x, y, z]: Vec3): Vec3 => [x + dx, y, z + dz], path = s.path(at(LAWN), at(STUDIO));
      expect(path, `moved by ${dx}, ${dz}`).not.toBeNull();
      near(follow(s, path!), at(STUDIO));
    }
  });

  it('never lets a visitor fall, float or get stuck', () => {
    const random = seeded(7);
    let furthest = 0;
    for (const start of [LIVING, KITCHEN, BEDROOM, STUDY, STUDIO, ROOF, LAWN]) for (let run = 0; run < 12; run++) {
      let at: Vec3 = start, heading = random() * 6.28;
      for (let i = 0; i < 400; i++) {
        heading += (random() - 0.5) * 1.6;
        const pace = random() * 0.45, next = space.move(at, Math.sin(heading) * pace, Math.cos(heading) * pace);
        expect(space.canStand(next[0], next[2], next[1])).toBe(true);
        expect(Math.abs(next[1] - at[1])).toBeLessThan(0.75);
        if (next[0] === at[0] && next[2] === at[2]) heading += 2;
        at = next;
      }
      furthest = Math.max(furthest, Math.hypot(at[0] - start[0], at[2] - start[2]));
      const home = space.path(at, start);
      expect(home, `stuck at ${at.join(', ')}`).not.toBeNull();
      near(follow(space, home!), start);
    }
    expect(furthest).toBeGreaterThan(5);
  });

  it('tells a ray what it meets', () => {
    const down = Math.SQRT1_2, hit = space.raycast([4, 1.65, 5], [0, -down, -down])!;
    expect(hit.floor).toBe(true); expect(hit.point[1]).toBeCloseTo(0); expect(hit.point[2]).toBeCloseTo(3.35);
    expect(space.raycast([5, 1.65, 4.4], [0, -down, -down])).toMatchObject({ floor: false }); // the coffee table
    expect(space.raycast([9.5, 1.6, 6.5], [0, -0.8, 0.6])).toMatchObject({ floor: false }); // the pool
    expect(space.raycast([5, 1.65, 3], [0, 1, 0])).toMatchObject({ floor: false, distance: STOREY - 1.65 }); // the ceiling
    expect(space.raycast([8.1, STOREY + 1.65, 5.6], [0, -down, -down])!.point[1]).toBeCloseTo(heightOf(house.walkable[3]!, 8.1, space.raycast([8.1, STOREY + 1.65, 5.6], [0, -down, -down])!.point[2]));
    expect(space.raycast([-20, 3, 0], [-1, 0, 0])).toBeNull();
  });

  it('lands only where someone can stand', () => {
    near(space.landing([5, 0, 5])!, [5, 0, 5], 0.01);
    expect(space.landing([2, 0.8, 1.5]), 'on a table').toBeNull(); expect(space.landing([-2, -0.8, 13.4]), 'in the pond').toBeNull(); expect(space.landing([30, 0, 0]), 'outside').toBeNull();
    // Against a wall it comes to stand a step away.
    const beside = space.landing([5, 0, 0.2])!;
    expect(beside[2]).toBeGreaterThan(0.39); expect(space.canStand(beside[0], beside[2], beside[1])).toBe(true);
  });

  it('meets a stair from its side as something solid, and climbs it from its foot', () => {
    const hall = new WalkSpace({ colliders: [], walkable: [{ rect: { x: -3, z: -3, w: 7, d: 8 }, y: 0 }, { rect: { x: 0, z: 0, w: 1, d: 4 }, y: 0, rise: { axis: 'z', y1: 3.2 } }, { rect: { x: -1, z: 4, w: 3, d: 2 }, y: 3.2 }] });
    near(hall.move([1.6, 0, 2], -1, 0), [1.25, 0, 2], 0.01); expect(hall.move([1.6, 0, 0.3], -1, 0)[1], 'the first treads').toBeCloseTo(0.24);
    expect(hall.floorsAt(0.5, 2.5), 'no head fits under this').toEqual([2]); expect(hall.canStand(0.5, 3.4, 0), 'but here one does').toBe(true);
    expect(hall.buried(0.95, 1.6, 2.2)).toBe(true); expect(hall.buried(1.2, 1.6, 2.2)).toBe(false);
    const way = hall.path([2, 0, 2.5], [0.5, 3.2, 5])!;
    expect(way.find((p) => p[1] > 0.02)![2]).toBeLessThan(0.6); near(follow(hall, way), [0.5, 3.2, 5]);
  });

  it('winds up a stair between its pole and its rail, and past the plate of its landing', () => {
    // Three quarters of a turn in patches, as the plans give it. The rest is the way in below and the landing above.
    const high = 3.2, pace = high / (1.5 * Math.PI), angle = (x: number, z: number): number => (Math.atan2(z, x) + 2 * Math.PI) % (2 * Math.PI), patches: Walkable[] = [], solids: Aabb[] = [{ min: [-0.05, 0, -0.05], max: [0.05, high + 1, 0.05] }, { min: [-0.3, high - 0.06, -1], max: [1, high, 0] }];
    for (let i = -7; i < 7; i++) for (let j = -7; j < 7; j++) {
      const x = (i + 0.5) * 0.15, z = (j + 0.5) * 0.15, r = Math.hypot(x, z), a = angle(x, z);
      if (r < 0.1 || r > 1 || a > 1.5 * Math.PI) continue;
      const sx = -pace * z / (r * r), sz = pace * x / (r * r), axis = Math.abs(sx) > Math.abs(sz) ? 'x' : 'z', half = (axis === 'x' ? sx : sz) * 0.075;
      patches.push({ rect: { x: x - 0.075, z: z - 0.075, w: 0.15, d: 0.15 }, y: a * pace - half, rise: { axis, y1: a * pace + half } });
    }
    for (let a = 0.3; a < 1.5 * Math.PI; a += 0.15) solids.push({ min: [Math.cos(a) * 1.05 - 0.04, a * pace, Math.sin(a) * 1.05 - 0.04], max: [Math.cos(a) * 1.05 + 0.04, a * pace + 1, Math.sin(a) * 1.05 + 0.04] });
    const tower = new WalkSpace({ colliders: solids, walkable: [{ rect: { x: -3, z: -3, w: 6, d: 6 }, y: 0 }, { rect: { x: 0, z: -1, w: 3, d: 0.9 }, y: high }, ...patches] });
    for (const [from, to] of [[[2, 0, -2], [2, high, -0.5]], [[2, high, -0.5], [2, 0, -2]]] as [Vec3, Vec3][]) { const way = tower.path(from, to); expect(way).not.toBeNull(); near(follow(tower, way!), to); }
  });

  it('goes sideways past a table, but not past a cupboard, and takes a step of 45 cm and no more', () => {
    const passes = (high: number, step: number): boolean => {
      const s = new WalkSpace({ colliders: [{ min: [0, 0, -2], max: [0.5, high, 0.54] }, { min: [-2, 0, 1], max: [4, 3, 1.2] }], walkable: [{ rect: { x: -2, z: -2, w: 4, d: 3 }, y: 0 }, { rect: { x: 2, z: -2, w: 2, d: 3 }, y: step }] }), end = s.path([-1, 0, 0], [3, step, 0])!;
      return Math.hypot(end.at(-1)![0] - 3, end.at(-1)![2]) < 0.2 && Math.hypot(follow(s, end)[0] - 3) < 0.2;
    };
    expect([passes(0.75, 0), passes(2, 0), passes(0.75, 0.44), passes(0.75, 0.5)]).toEqual([true, false, true, false]);
  });

  it('lets a visitor pass a light thing that closes the only way, and keeps every other thing solid', () => {
    // A corridor 0.9 m wide joins two rooms. Something stands in the middle of it, and a chair in the first room.
    const wall = (x0: number, z0: number, x1: number, z1: number): Aabb => ({ min: [x0, 0, z0], max: [x1, 3, z1] }), walls = [wall(4, -3, 8, -0.45), wall(4, 0.45, 8, 3)], chair: Aabb = { min: [1.8, 0, -0.2], max: [2.2, 0.9, 0.2] }, plant: Aabb = { min: [5.8, 0, -0.2], max: [6.2, 0.5, 0.2] };
    const hall = (things: Aabb[], light: Aabb[][], walkable: Walkable[] = [{ rect: { x: 0, z: -3, w: 12, d: 6 }, y: 0 }]): WalkSpace => new WalkSpace({ colliders: [...walls, chair, ...things], walkable, light: [[chair], ...light] }), passes = (s: WalkSpace): boolean => { const way = s.path([3, 0, 0], [10, 0, 0]); return !!way && Math.abs(follow(s, way)[0] - 10) < 0.2; };
    expect(passes(hall([plant], []))).toBe(false);
    const cleared = hall([plant], [[plant]]);
    expect(passes(cleared)).toBe(true); expect(cleared.canStand(2, 0, 0), 'the chair can be walked around').toBe(false);
    expect(cleared.raycast([4.5, 0.3, 0], [1, 0, 0], 4)?.distance, 'the plant is still seen').toBeCloseTo(1.3);
    // A thing of two parts gives way as a whole, and one that leaves a way beside it does not give way at all.
    const lamp: Aabb = { min: [5.9, 0.5, -0.1], max: [6.1, 1.2, 0.1] }; expect(passes(hall([plant, lamp], [[plant, lamp]]))).toBe(true);
    const slim: Aabb = { min: [5.8, 0, -0.45], max: [6.2, 0.5, -0.3] }, beside = hall([slim], [[slim]]); expect(passes(beside)).toBe(true); expect(beside.canStand(6, -0.2, 0)).toBe(false);
  });

  it('is quick enough to build while a home loads', () => {
    const started = performance.now(), fresh = new WalkSpace(testHouse()), count = fresh.grid.count, took = performance.now() - started, asked = performance.now();
    for (let i = 0; i < 20; i++) fresh.path(LAWN, STUDIO);
    console.log(`${count} places in ${took.toFixed(0)} ms, a path across three storeys in ${((performance.now() - asked) / 20).toFixed(1)} ms`);
    expect(took).toBeLessThan(600);
  });
});

describe('flights', () => {
  const indoor = house.rooms.filter((r) => r.indoor).map((r) => r.box), air = new Airspace(space, indoor, house.bounds.max[1], () => -0.8);
  const eyes = ([x, y, z]: Vec3, tall = 1.65): Vec3 => [x, y + tall, z], view = (eye: Vec3, target: Vec3): Pose => lookingAt(eye, target);
  const OVERVIEW = view(house.viewpoint.eye, house.viewpoint.target), BACK = view([20, 9, -14], [7, 3, 3]);
  const views: Record<string, Pose> = {
    living: view(eyes(LIVING), [6, 1, 4]), kitchen: view(eyes(KITCHEN), [11, 1, 5]), bedroom: view(eyes(BEDROOM), [2, STOREY + 1, 1]), study: view(eyes(STUDY), [11, STOREY + 1, 2]), studio: view(eyes(STUDIO), [13, top + 1, 5]),
    terrace: view(eyes([2, -0.05, 8]), [4, 1, 5]), lawn: view(eyes(LAWN), [4, 2, 5]), overview: OVERVIEW, back: BACK, low: view([4, 0.9, 4.4], [6, 0.8, 1]),
  };

  it('reach every view from every other without passing through walls, floors or furniture', () => {
    const cut: string[] = [];
    let fastest = 0, longest = 0;
    for (const [a, from] of Object.entries(views)) for (const [b, to] of Object.entries(views)) {
      const flight = planFlight(air, from, to);
      if (!flight) { cut.push(`${a} to ${b}`); continue; }
      const n = Math.max(40, Math.ceil(flight.length * 25));
      let last = flight.pose(0), turned = 0;
      expect(Math.hypot(last.x - from.x, last.y - from.y, last.z - from.z)).toBeLessThan(1e-6);
      for (let i = 1; i <= n; i++) {
        const now = flight.pose(i / n), p = eyeOf(last), q = eyeOf(now), run = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
        expect(space.buried(q[0], q[1], q[2], 0.02), `${a} to ${b} at ${q.map((v) => v.toFixed(2)).join(', ')}`).toBe(false);
        if (run > 1e-4) expect(space.raycast(p, [(q[0] - p[0]) / run, (q[1] - p[1]) / run, (q[2] - p[2]) / run], run), `${a} to ${b} through ${q.map((v) => v.toFixed(2)).join(', ')}`).toBeNull();
        turned = Math.max(turned, Math.abs(turnTo(last.yaw, now.yaw)) * n / flight.seconds);
        last = now;
      }
      expect(Math.hypot(last.x - to.x, last.y - to.y, last.z - to.z)).toBeLessThan(1e-6); expect(turnTo(last.yaw, to.yaw)).toBeCloseTo(0); expect(last.pitch).toBeCloseTo(to.pitch);
      expect(turned, `${a} to ${b} turns at ${(turned * 57.3).toFixed(0)} degrees a second`).toBeLessThan(2.4);
      fastest = Math.max(fastest, turned); longest = Math.max(longest, flight.seconds);
    }
    console.log(`fastest turn ${(fastest * 57.3).toFixed(0)} degrees a second, longest flight ${longest.toFixed(1)} s`);
    expect(cut).toEqual([]);
  });

  it('cut where there is no way', () => {
    const sealed = new WalkSpace({ ...house, colliders: [...house.colliders, { min: [7.4, 0, 4], max: [7.6, 3, 5.2] }, { min: [2.6, 0, 5.9], max: [5.4, 3, 6.1] }] });
    const walled = new Airspace(sealed, indoor, house.bounds.max[1]);
    expect(planFlight(walled, views.living!, views.kitchen!)).toBeNull(); expect(planFlight(walled, views.overview!, views.living!)).toBeNull();
  });

  it('let a camera without a body drift anywhere but through things', () => {
    const at = (x: number, y: number, z: number, dx: number, dy: number, dz: number): Vec3 => air.move([x, y, z], dx, dy, dz).map((v) => Math.round(v * 100) / 100) as unknown as Vec3;
    expect(at(5, 1.5, 4, 9, 0, 0), 'a wall').toEqual([7.25, 1.5, 4]); expect(at(5, 1.5, 4, 0, 9, 0)[1], 'the ceiling').toBeLessThan(3); expect(at(5, 1.5, 4, 0, -9, 0)[1], 'the floor').toBeLessThan(0.32); expect(at(2, 1.5, 1.5, 0, -9, 0)[1], 'a table').toBeGreaterThan(0.97);
    expect(at(4, 1.5, 4, 0, 0, 5), 'the garden door').toEqual([4, 1.5, 9]); expect(at(-5, 1, 14, 0, -9, 0)[1], 'the lawn').toBeLessThan(-0.4); expect(at(3, 12, 3, 0, -30, 0)[1], 'the roof').toBeGreaterThan(top);
    const random = seeded(3);
    let p: Vec3 = [5, 1.5, 4];
    for (let i = 0; i < 4000; i++) { p = air.move(p, (random() - 0.5) * 0.9, (random() - 0.5) * 0.4, (random() - 0.5) * 0.9); expect(space.buried(p[0], p[1], p[2], 0.1)).toBe(false); }
  });
});

describe('a visitor', () => {
  const site = new Site({ ...house, openings: [] } as unknown as NavigablePlan, () => -0.8);
  const walk = (mode: WalkMode, fps: number, seconds = 60): number => { let n = 0; while (mode.walking && n++ < seconds * fps) mode.update(1 / fps, STILL); return n / fps; };

  it('walks to a place at any frame rate, with calm eyes', () => {
    for (const fps of [8, 30, 120]) for (const [from, to] of [[LIVING, STUDIO], [STUDIO, LAWN]] as const) {
      const mode = new WalkMode(site);
      mode.stand(from, 0);
      expect(mode.walkTo(to)).toBe(true);
      let last = mode.update(1e-6, STILL).y, quick = 0;
      for (let n = 0; mode.walking && n < 60 * fps; n++) { const { y } = mode.update(1 / fps, STILL); quick = Math.max(quick, Math.abs(y - last) * fps); last = y; }
      near(mode.feet!, to); expect(quick, `at ${fps} frames a second`).toBeLessThan(3);
    }
  });

  it('turns round to the room at the end of a walk up to a wall, and only then', () => {
    const end = (from: Vec3, goal: Vec3, look: Vec3 | null = null): { yaw: number; ahead: number } => {
      const mode = new WalkMode(site);
      mode.stand(from, 0); expect(mode.walkTo(goal, look)).toBe(true); walk(mode, 60);
      const { x, y, z, yaw } = mode.update(1e-6, STILL);
      return { yaw, ahead: site.space.raycast([x, y, z], facing(yaw), 20)?.distance ?? 20 };
    };
    const corner = end(LIVING, [6.9, 0, 0.6]);
    expect(corner.ahead, 'from a corner').toBeGreaterThan(2.4);
    // Out in the garden, and before something one walked up to on purpose, one goes on looking the way one went.
    const path = site.space.path(LIVING, LAWN)!, [ax, , az] = path.at(-2)!, [bx, , bz] = path.at(-1)!;
    expect(Math.abs(turnTo(headingOf(bx - ax, bz - az), end(LIVING, LAWN).yaw))).toBeLessThan(0.25);
    const wall = end(LIVING, [6.9, 0, 0.6], [7.4, 1.6, 0.1]);
    expect(wall.ahead, 'what was tapped').toBeLessThan(1.5);
  });

  it('gives up a walk where the way is shut, and at once when someone steers', () => {
    const mode = new WalkMode(site);
    mode.stand(LIVING, 0);
    expect(mode.walkTo([30, 0, 30])).toBe(true); expect(walk(mode, 30)).toBeLessThan(40);
    mode.stand(LIVING, 0); mode.walkTo(KITCHEN); mode.update(1 / 60, STILL); mode.update(1 / 60, { ...STILL, forward: 1 });
    expect(mode.walking).toBe(false);
  });

  it('is shown the home first, not the lobby of the building', () => {
    const room = (id: string, name: string, level: number, x: number, w: number, indoor = true): object => ({ id, name, level, indoor, box: { min: [x, level * 3.2, 0], max: [x + w, level * 3.2 + 3, 5] } }), wall = (x: number, y: number, z0: number, z1: number): Aabb => ({ min: [x - 0.1, y, z0], max: [x + 0.1, y + 3, z1] });
    const block = new Site({
      ...house, id: 'block', waters: [], bounds: { min: [0, 0, 0], max: [10, 7, 5] }, viewpoint: { eye: [5, 3, 20], target: [5, 2, 0] },
      rooms: [room('lobby', 'Entrance Lobby', 0, 0, 4), room('shop', 'Corner Shop', 0, 4, 6), room('living', 'Living Room', 1, 0, 6), room('bath', 'Bath', 1, 6, 4), { ...room('street', 'Street', 0, -20, 50, false) }],
      openings: [['lobby', 'street', 2, 0], ['shop', 'street', 7, 0], ['living', 'street', 3, 3.2], ['bath', 'street', 8, 3.2]].map(([a, b, x, y]) => ({ rooms: [a, b], center: [x, (y as number) + 1.2, 5], normal: [0, 0, 1], halfWidth: 0.5 })),
      colliders: [wall(4, 0, 0, 5), wall(6, 3.2, 0, 5)], walkable: [{ rect: { x: 0, z: 0, w: 10, d: 12 }, y: 0 }, { rect: { x: 0, z: 0, w: 10, d: 5 }, y: 3.2 }],
      items: ['lobby', 'bath', ...Array<string>(14).fill('living')].map((zone, i) => ({ zone, type: 'sofa', at: zone === 'living' ? [1 + (i % 4), 3.2, 0.5] : [zone === 'bath' ? 8 : 2, zone === 'bath' ? 3.2 : 0, 2.5], size: [0.8, 0.8, 0.8] })),
    } as unknown as NavigablePlan, () => 0), start = block.arrival([5, 3, 20]);
    expect(start.x).toBeLessThan(6); expect(start.y).toBeCloseTo(3.2 + 1.65); expect(start.z).toBeLessThan(5);
    expect(Math.cos(start.yaw), 'its things are in the north').toBeGreaterThan(0.7);
  });

  it('begins in the house, not in a workshop across the yard that is nearer to the street', () => {
    const room = (id: string, name: string, level: number, x: number, w: number, indoor = true): object => ({ id, name, level, indoor, box: { min: [x, 0, 0], max: [x + w, 3, 6] } }), items = (n: number, zone: string, x: number): object[] => Array.from({ length: n }, (_, i) => ({ zone, type: 'stool', at: [x + (i % 3), 0, 0.5], size: [0.3, 0.5, 0.3] }));
    const plan = {
      ...house, id: 'yard', waters: [], colliders: [], bounds: { min: [0, 0, 0], max: [20, 3, 6] }, viewpoint: { eye: [26, 2, 20], target: [10, 1, 3] }, walkable: [{ rect: { x: -5, z: -5, w: 30, d: 30 }, y: 0 }],
      rooms: [room('living', 'Front room', 1, 0, 8), room('shop', 'Brick room', 0, 14, 6), room('yard', 'Yard', 0, -20, 60, false)], items: [...items(9, 'living', 1), ...items(7, 'shop', 15)],
      openings: [['living', 4], ['shop', 17]].map(([a, x]) => ({ rooms: [a, 'yard'], center: [x, 1, 6], normal: [0, 0, 1], halfWidth: 0.5 })),
    } as unknown as NavigablePlan;
    expect(new Site(plan, () => 0).arrival([26, 2, 20]).x).toBeLessThan(8);
    // With a door between them it is a wing of the house, and one comes in where one is.
    expect(new Site({ ...plan, openings: [...plan.openings, { rooms: ['living', 'shop'], center: [11, 1, 3], normal: [1, 0, 0], halfWidth: 0.5 }] } as unknown as NavigablePlan, () => 0).arrival([26, 2, 20]).x).toBeGreaterThan(13);
  });

  it('finds the picture in a room: its length, all of the thing it is about and no lamp before the eyes', () => {
    const hall = { min: [0, 0, 0], max: [8, 3, 3] } as Aabb, plan = { ...house, id: 'hall', waters: [], openings: [], bounds: hall, rooms: [{ id: 'hall', name: 'Hall', level: 0, indoor: true, box: hall }], walkable: [{ rect: { x: 0, z: 0, w: 8, d: 3 }, y: 0 }], colliders: [[-0.2, 0, 0, 3], [8, 8.2, 0, 3], [0, 8, -0.2, 0], [0, 8, 3, 3.2]].map(([x0, x1, z0, z1]) => ({ min: [x0, 0, z0], max: [x1, 3, z1] })) } as unknown as NavigablePlan;
    const look = (more: object = {}, aspect = 1.6, name = 'Bedroom'): Pose => { const home = new Site({ ...plan, ...more }, () => 0); Object.assign(home.lens, { tan: viewTan(aspect, 0.6, 0.44), aspect }); return home.within({ box: hall, name })!; };
    const thing = (type: string, x: number, z: number, turn: number, size: Vec3): PlanItem => ({ type, zone: 'hall', level: 'l0', at: [x, 0, z], turn, size }), bed = thing('sleigh-bed', 6.9, 1.5, 270, [1.6, 1, 2.1]), desk = thing('writing-desk', 0.5, 1.5, 90, [1.8, 0.75, 0.9]), items = [desk, bed];
    expect(Math.abs(Math.sin(look().yaw)), 'along the hall').toBeGreaterThan(0.8);
    expect(-Math.sin(look({ items }).yaw), 'a bedroom is about the bed in the east').toBeGreaterThan(0.8); expect(-Math.sin(look({ items }, 1.6, 'Study').yaw), 'a study about the desk in the west').toBeLessThan(-0.8);
    // What the camera shows once it has come to rest there.
    for (const aspect of [1.6, 412 / 915]) {
      const view = look({ items }, aspect), camera = new PerspectiveCamera(50, aspect), lens = new CameraLens(camera, { clientWidth: 900 * aspect, clientHeight: 900 });
      lens.choose('rooms', false);
      for (let i = 0; i < 240; i++) lens.place(view, 1 / 60);
      for (const x of [5.85, 7.95]) for (const y of [0, 1]) for (const z of [0.7, 2.3]) { const p = new Vector3(x, y, z).project(camera); expect(Math.max(Math.abs(p.x), Math.abs(p.y)), `${x}, ${y}, ${z} at ${aspect.toFixed(2)}`).toBeLessThan(1); expect(p.z).toBeLessThan(1); }
    }
    // Nobody bumps into an open door, but it hides what is behind it.
    const plain = look({ items }), at = plain.x + 1, past = look({ items, leaves: [{ from: [at, plain.z - 0.6], to: [at, plain.z + 0.6], y: 0, high: 2 }] });
    expect(-Math.sin(past.yaw)).toBeGreaterThan(0.8); expect(past.x > at || Math.abs(past.z + (1.5 - past.z) * (at - past.x) / (6.9 - past.x) - plain.z) > 0.6, `from ${past.x.toFixed(2)}, ${past.z.toFixed(2)}`).toBe(true);
    const dark = plain, lit = look({ items, luminaires: [{ zone: 'hall', kind: 'pendant', position: [dark.x + 1, 1.8, dark.z], lumens: 800, facing: [0, -1, 0] }] }); expect(Math.hypot(lit.x - dark.x, lit.z - dark.z) > 0.4 || Math.abs(turnTo(lit.yaw, dark.yaw)) > 0.3).toBe(true);
  });

  it('comes in by a stair outside, but not over a balcony', () => {
    // The living floor is upstairs: a stair leads to its deck in the east, and a balcony hangs in the west.
    const room = (id: string, level: number): object => ({ id, name: id, level, indoor: true, box: { min: [0, level * 3, 0], max: [8, level * 3 + 2.8, 5] } }), door = (name: string, x: number, y: number, side: number): object => ({ rooms: [name, 'garden'], center: [x, y + 1.1, 2.5], normal: [side, 0, 0], halfWidth: 0.5 });
    const stair = { rect: { x: 8.2, z: 3.2, w: 1.2, d: 5 }, y: 3, rise: { axis: 'z', y1: 0 } }, deck = { rect: { x: 8, z: 0, w: 2, d: 3.2 }, y: 3 }, balcony = { rect: { x: -2, z: 1, w: 2, d: 3 }, y: 3 };
    const at = (over: object): Pose => new Site({
      ...house, id: 'split', waters: [], colliders: [], bounds: { min: [0, 0, 0], max: [8, 6, 5] }, viewpoint: { eye: [4, 3, 30], target: [4, 2, 2.5] }, rooms: [room('Cellar', 0), room('Living', 1), { id: 'garden', name: '', level: -1, indoor: false, box: { min: [-30, 0, -30], max: [30, 9, 30] } }],
      walkable: [{ rect: { x: -20, z: -10, w: 40, d: 30 }, y: 0 }, { rect: { x: 0, z: 0, w: 8, d: 5 }, y: 0 }, { rect: { x: 0, z: 0, w: 8, d: 5 }, y: 3 }, balcony, deck, stair],
      openings: [door('Cellar', 0, 0, -1), door('Living', 0, 3, -1), door('Living', 8, 3, 1)], ...over,
    } as unknown as NavigablePlan, () => 0).arrival([4, 3, 30]);
    expect(at({}).y).toBeCloseTo(4.65); expect(at({ openings: [door('Cellar', 0, 0, -1), door('Living', 0, 3, -1)] }).y).toBeCloseTo(1.65);
  });

  it('sees a view of a story from the closest place that has the same thing in sight', () => {
    const { feet, yaw } = site.stage(lookingAt([5, 9, 20], [4, 1, 4]))!;
    expect(site.space.canStand(feet[0], feet[2], feet[1])).toBe(true); expect(Math.abs(turnTo(yaw, lookingAt([feet[0], 0, feet[2]], [4, 0, 4]).yaw))).toBeLessThan(0.8);
    expect(site.footing([5, 1.65, 4])).toEqual([5, 0, 4]); expect(site.footing([5, 12, 20])).toBeNull();
  });
});

describe('controls', () => {
  it('leave a stick at rest alone and reach the full pace at the rim', () => {
    expect(stick(0.1, -0.1)).toEqual([0, 0]); expect(stick(1, 0)[0]).toBeCloseTo(1); expect(Math.hypot(...stick(0.9, 0.9))).toBeCloseTo(1);
    let last = 0;
    for (let x = 0.18; x <= 1; x += 0.02) { const [now] = stick(x, 0); expect(now).toBeGreaterThanOrEqual(last); expect(now - last).toBeLessThan(0.05); last = now; }
  });

  it('look through a phone the way it is held, upright or on its side', () => {
    const at = (a: number, b: number, g: number, screen: number): number[] => { const { yaw, pitch } = gazeThrough(a, b, g, screen); return [yaw, pitch].map((v) => Math.round(v * 57.3) + 0); };
    expect(at(0, 90, 0, 0)).toEqual([0, 0]); expect(at(30, 90, 0, 0)).toEqual([30, 0]); expect(at(0, 70, 0, 0)).toEqual([0, -20]);
    // Turned a quarter to the left, the long side is up.
    expect(at(90, 0, -90, 90)[1]).toBe(0); expect(Math.abs(at(90, 0, -70, 90)[1]!)).toBe(20);
  });
});

describe('views', () => {
  it('measures how far inside a viewer is, evenly across a doorway', () => {
    const rooms = house.rooms.filter((r) => r.indoor).map((r) => r.box), at = (x: number, z: number, y = 1.65): number => indoorness(rooms, x, y, z);
    expect(at(4, 3)).toBe(1); expect(at(4, 8)).toBe(0); expect(at(7.5, 4.6), 'between two rooms').toBe(1); expect(at(4, 6)).toBeCloseTo(0.5); expect(at(3, 3, STOREY * 3), 'on the roof').toBe(0); expect(at(4, 6.9, STOREY + 1.65), 'on the balcony').toBe(0);
    let last = 1;
    for (let z = 5; z < 7; z += 0.05) { const now = at(4, z); expect(now).toBeLessThanOrEqual(last + 1e-9); expect(last - now).toBeLessThan(0.12); last = now; }
  });

  it('keeps a 24 mm frame whole and turns it with the screen', () => {
    // 36 x 24 mm: 73.7 degrees across and 53.1 up.
    const degrees = (tan: number): number => Math.atan(tan) * 360 / Math.PI;
    expect(degrees(photoTan(1.5))).toBeCloseTo(53.13, 1); expect(degrees(photoTan(1.5) * 1.5)).toBeCloseTo(73.74, 1); expect(degrees(photoTan(16 / 9) * 16 / 9)).toBeCloseTo(73.74, 1); expect(degrees(photoTan(9 / 16))).toBeCloseTo(73.74, 1);
    expect(viewTan(1.78, 0.6, 0.45)).toBeCloseTo(0.6); expect(viewTan(0.46, 0.6, 0.45)).toBeCloseTo(0.84);
  });

  it('turns the short way round', () => {
    expect(turnTo(3, -3)).toBeCloseTo(2 * Math.PI - 6); expect(turnTo(-3, 3)).toBeCloseTo(6 - 2 * Math.PI); expect(facing(0).map((v) => Math.round(v))).toEqual([-0, 0, -1]); expect(lookingAt([0, 0, 0], [-5, 0, 0]).yaw).toBeCloseTo(Math.PI / 2);
  });
});
