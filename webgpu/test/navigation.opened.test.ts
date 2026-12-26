import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PerspectiveCamera, Ray, Vector3 } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { CameraLens, type Insets } from '../src/navigation/CameraLens';
import { planDive } from '../src/navigation/Dive';
import { Glide } from '../src/navigation/Glide';
import { STILL } from '../src/navigation/modes';
import { OrbitMode } from '../src/navigation/OrbitMode';
import { eyeOf, facing, turnTo, type Pose } from '../src/navigation/pose';
import { Site } from '../src/navigation/Site';
import { planFlight } from '../src/navigation/flight';
import { EYE } from '../src/navigation/visitor';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import type { HomeView, OpenHome } from '../src/scene/OpenHome';
import { createGround } from '../src/scene/terrain';
import { fitInto, SHAPES } from '../src/ui/print';
import { openHome } from './support/opened';

const FPS = 120, DEGREE = Math.PI / 180;
const load = (id: string): { site: Site; open(view: HomeView): OpenHome } => {
  const plan = planHouse(JSON.parse(readFileSync(join(import.meta.dirname, `../public/homes/${id}.json`), 'utf8')) as HouseSpec, { texelsPerMetre: 2 });
  return { site: new Site(plan, createGround(plan.ground)), open: (view) => openHome(plan, view) };
};
const aurora = load('aurora'), VIEWS: HomeView[] = [{ mode: 'dollhouse' }, { mode: 'dollhouse', storey: 0 }, { mode: 'floors' }, { mode: 'cut', cut: { axis: 'x', at: 0.5 } }, { mode: 'cut', cut: { axis: 'z', at: 0.3, flip: true } }, { mode: 'cut', cut: { axis: 'y', at: 0.4 } }];
/** Windows, and what a page covers of them. */
const SCREENS: readonly [number, number, Insets][] = [[1440, 900, { top: 76, right: 0, bottom: 150, left: 0 }], [844, 390, { top: 48, right: 220, bottom: 64, left: 0 }], [768, 1024, { top: 72, right: 0, bottom: 180, left: 0 }], [390, 844, { top: 64, right: 0, bottom: 210, left: 0 }]];

/** A camera around a home, as the page moves it. */
function camera(site: Site, [w, h, insets]: (typeof SCREENS)[number] = SCREENS[0]!) {
  const view = new PerspectiveCamera(50, w / h, 0.05, 4000), lens = new CameraLens(view, { clientWidth: w, clientHeight: h }), choose = (): boolean => lens.choose(orbit.apart ? 'opened' : 'home', orbit.fits), orbit: OrbitMode = new OrbitMode(site, (rest) => { if (rest) choose(); return rest ? lens.rest : lens.now; });
  lens.cover(insets);
  let pose = orbit.enter();
  const place = (delta: number): Pose => { lens.place(pose, delta); return pose; };
  return {
    orbit, lens,
    /** Goes to where it wants to be, at once. */
    settle(): Pose { choose(); lens.reset(); choose(); pose = orbit.enter(); return place(0); },
    step(seconds = 1 / FPS): Pose { if (choose()) orbit.shift(); lens.ease(seconds); pose = orbit.update(seconds, STILL); return place(seconds); },
    run(seconds: number): Pose { for (let i = 0; i < seconds * FPS; i++) this.step(); return pose; },
    /** Where a place in the world is in the picture, from -1 to 1. */
    see: (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z).project(view),
  };
}
const corners = (open: OpenHome): [number, number, number][] => { const { min, max } = open.rest(); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z]); };
const far = (a: Pose, b: Pose): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), turned = (a: Pose, b: Pose): number => Math.hypot(turnTo(a.yaw, b.yaw), a.pitch - b.pitch);

/** Runs a camera and holds how it moves, from some fifty metres: no jump in place, and no speed that is there from one frame to the next. */
function smooth(cam: ReturnType<typeof camera>, seconds: number, last: Pose, speed = 0): { last: Pose; speed: number; quickest: number } {
  let quickest = 0;
  for (let i = 0; i < seconds * FPS; i++) {
    const now = cam.step(), step = far(last, now) * FPS;
    quickest = Math.max(quickest, step);
    expect(Math.abs(step - speed), `${speed.toFixed(1)} to ${step.toFixed(1)} m/s after ${(i / FPS).toFixed(2)} s`).toBeLessThan(16 + speed * 0.25);
    speed = step; last = now;
  }
  return { last, speed, quickest };
}

describe('a spring', () => {
  it('starts at once, ends softly, and runs the same at every frame rate', () => {
    const at = (rate: number, seconds: number): number => { const g = new Glide({ v: 0 }); g.goal.v = 1; for (let i = 0; i < Math.round(rate * seconds); i++) g.step(1 / rate); return g.now.v; };
    for (const seconds of [0.1, 0.3, 0.8]) { expect(at(30, seconds)).toBeCloseTo(at(120, seconds), 6); expect(at(90, seconds)).toBeCloseTo(at(120, seconds), 6); }
    expect(at(120, 6.6 / 8)).toBeGreaterThan(0.985); expect(at(120, 6.6 / 8)).toBeLessThan(1);
    const g = new Glide({ v: 0 }); g.speed.v = 3; g.coast(6);
    let most = 0, last = 0;
    for (let i = 0; i < 300; i++) { g.step(1 / FPS); expect(g.now.v).toBeGreaterThanOrEqual(last); last = g.now.v; most = Math.max(most, g.speed.v); }
    expect(last).toBeCloseTo(0.5, 3); expect(most).toBeLessThan(3);
  });
});

describe('the view around an opened home', () => {
  it.each(SCREENS)('is photographed as a model that fills a picture of any shape in a window of %i by %i', (w, h, insets) => {
    const cam = camera(aurora.site, [w, h, insets]), { orbit, lens } = cam;
    for (const view of VIEWS) for (const { ratio, name } of SHAPES) {
      const open = orbit.open = aurora.open(view), { left, top, width, height } = fitInto(ratio, { left: 12, top: insets.top, width: w - 24 - insets.right, height: h - insets.top - insets.bottom }), title = `${JSON.stringify(view)} ${name}`;
      cam.settle();
      Object.assign(lens, { long: true, finder: { x: (left + width / 2) / w * 2 - 1, y: 1 - (top + height / 2) / h * 2, wide: width / w, high: height / h } });
      const pose = orbit.through(lens.picture)!;
      lens.choose('photo', false); lens.reset(); lens.choose('photo', false);
      for (let i = 0; i < 200; i++) lens.place(pose, 0.05);
      const all = corners(open).map((c) => cam.see(...c)), x = all.map((p) => (p.x - lens.finder.x) / lens.finder.wide), y = all.map((p) => (p.y - lens.finder.y) / lens.finder.high), fills = Math.max(Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)) / 2;
      expect(Math.max(...x.map(Math.abs), ...y.map(Math.abs)), title).toBeLessThan(1.001);
      expect(fills, title).toBeGreaterThan(0.8);
      expect(Math.abs(Math.max(...y) + Math.min(...y)), title).toBeLessThan(0.16);
      lens.long = false;
    }
  });

  it('stays in sight while the camera moves in to photograph it, or away from it', () => {
    const cam = camera(aurora.site), { orbit, lens } = cam;
    for (const view of VIEWS) for (const azimuth of [30, 150, 270]) {
      orbit.open = aurora.open(view); orbit.aim({ azimuth, elevation: 46 });
      const from = cam.settle(), rest = orbit.open.rest(), middle = [(rest.min.x + rest.max.x) / 2, (rest.min.y + rest.max.y) / 2, (rest.min.z + rest.max.z) / 2] as const;
      Object.assign(lens, { long: true, finder: { x: 0, y: 0.1, wide: 0.8, high: 0.8 } });
      const to = orbit.through(lens.picture)!; lens.long = false;
      for (const [a, b] of [[from, to], [to, from]] as const) {
        const flight = planFlight(aurora.site.air, a, b)!;
        let most = 0;
        for (let i = 0; i <= 60; i++) { const p = flight.pose(i / 60), f = facing(p.yaw, p.pitch), d = [middle[0] - p.x, middle[1] - p.y, middle[2] - p.z] as const; most = Math.max(most, Math.acos((f[0] * d[0] + f[1] * d[1] + f[2] * d[2]) / Math.hypot(...d))); }
        // Half the height of the picture on the narrowest screens; the woods behind are twice as far off.
        expect(most / DEGREE, `${JSON.stringify(view)} from ${azimuth} degrees`).toBeLessThan(18);
      }
    }
  });

  it.each(SCREENS)('keeps all of it in the free part of a window of %i by %i', (w, h, insets) => {
    const cam = camera(aurora.site, [w, h, insets]), left = insets.left / w * 2 - 1, right = 1 - insets.right / w * 2, low = insets.bottom / h * 2 - 1, high = 1 - insets.top / h * 2;
    for (const view of VIEWS) {
      const open = cam.orbit.open = aurora.open(view);
      for (let azimuth = 0; azimuth < 360; azimuth += 24) for (const elevation of [18, 30, 46, 75]) {
        cam.orbit.aim({ azimuth, elevation }); cam.settle();
        const all = corners(open).map((c) => cam.see(...c)), x = all.map((p) => p.x), y = all.map((p) => p.y), name = `${JSON.stringify(view)} from ${azimuth} and ${elevation} degrees`;
        expect(Math.min(...x), name).toBeGreaterThan(left - 0.001); expect(Math.max(...x), name).toBeLessThan(right + 0.001);
        expect(Math.min(...y), name).toBeGreaterThan(low - 0.001); expect(Math.max(...y), name).toBeLessThan(high + 0.001);
        // It also fills that part, in one direction or the other.
        expect(Math.max((Math.max(...x) - Math.min(...x)) / (right - left), (Math.max(...y) - Math.min(...y)) / (high - low)), name).toBeGreaterThan(0.75);
      }
    }
  });

  it('is seen from a fitting height, and never from below its rooms or from straight above', () => {
    const cam = camera(aurora.site), heights: Record<string, number> = {};
    for (const view of VIEWS) { cam.orbit.open = aurora.open(view); heights[`${view.mode}${view.cut?.axis ?? ''}`] = -cam.settle().pitch / DEGREE; }
    expect(heights['dollhouse']).toBeCloseTo(46); expect(heights['floors']).toBeCloseTo(27); expect(heights['cutx']).toBeCloseTo(24); expect(heights['cuty']).toBeCloseTo(58);
    cam.orbit.turn(0, 3); expect(-cam.run(1.5).pitch / DEGREE).toBeCloseTo(18, 1);
    cam.orbit.turn(0, -3); expect(-cam.run(1.5).pitch / DEGREE).toBeCloseTo(75, 1);
    cam.orbit.release(0, -3); expect(-cam.run(3).pitch / DEGREE).toBeCloseTo(75, 1);
  });

  it('looks into a cut from its open side', () => {
    for (const [axis, flip, side] of [['x', false, [1, 0]], ['x', true, [-1, 0]], ['z', false, [0, 1]], ['z', true, [0, -1]]] as const) {
      const cam = camera(aurora.site);
      cam.orbit.open = aurora.open({ mode: 'cut', cut: { axis, at: 0.5, flip } });
      const [dx, , dz] = facing(cam.settle().yaw);
      expect(-(dx * side[0] + dz * side[1]), `${axis} ${flip}`).toBeGreaterThan(Math.cos(39 * DEGREE));
    }
  });

  it('goes where it is sent at once and softly, in the time it is given', async () => {
    const cam = camera(aurora.site);
    cam.orbit.open = aurora.open({ mode: 'dollhouse' });
    const from = cam.settle();
    cam.orbit.aim({ azimuth: 70, elevation: 30 });
    const there = cam.orbit.go(1.5), { last, speed, quickest } = smooth(cam, 1.6, from);
    expect(await there).toBe(true);
    expect(turned(from, last)).toBeGreaterThan(1); expect(speed).toBeLessThan(quickest * 0.03);
    // Most of the way is done in the first half, so that it feels like an answer.
    const again = camera(aurora.site); again.orbit.open = cam.orbit.open; again.settle(); again.orbit.aim({ azimuth: 70, elevation: 30 }); void again.orbit.go(1.5);
    expect(turned(from, again.run(0.75))).toBeGreaterThan(turned(from, last) * 0.8);
  });

  it('goes on from its place and speed when a hand, another view or a panel comes in between', async () => {
    const cam = camera(aurora.site), { orbit, lens } = cam;
    orbit.open = aurora.open({ mode: 'dollhouse' });
    let state = { last: cam.settle(), speed: 0, quickest: 0 };
    orbit.aim({ azimuth: 100 });
    const first = orbit.go(1.4);
    state = smooth(cam, 0.3, state.last, state.speed);
    expect(state.speed).toBeGreaterThan(20);
    // A finger goes down in the middle of the move, holds, drags and swipes.
    orbit.press(); expect(await first).toBe(false);
    state = smooth(cam, 0.5, state.last, state.speed); expect(state.speed).toBeLessThan(0.5);
    for (let i = 0; i < 24; i++) { orbit.turn(0.012, 0.002); state = smooth(cam, 1 / 60, state.last, state.speed); }
    orbit.release(1.4, 0.2);
    state = smooth(cam, 0.4, state.last, state.speed);
    // The storeys part while the home still turns.
    orbit.open = aurora.open({ mode: 'floors' }); orbit.aim({}); const second = orbit.go();
    state = smooth(cam, 0.35, state.last, state.speed);
    // A panel opens while the camera is on its way.
    lens.cover({ top: 76, right: 380, bottom: 150, left: 0 });
    state = smooth(cam, 2.4, state.last, state.speed);
    expect(await second).toBe(true); expect(state.speed).toBeLessThan(0.05);
    const x = corners(orbit.open as OpenHome).map((c) => cam.see(...c).x);
    expect(Math.max(...x)).toBeLessThan(1 - 380 / 1440 * 2 + 0.001); expect(Math.min(...x)).toBeGreaterThan(-1.001);
  });

  it('turns on after a swipe and runs out', () => {
    const cam = camera(aurora.site);
    cam.orbit.open = aurora.open({ mode: 'dollhouse' });
    const from = cam.settle();
    cam.orbit.press(); cam.orbit.release(2, 0);
    let last = from, slower = Infinity;
    for (let i = 0; i < 3 * FPS; i++) { const now = cam.step(), speed = turnTo(last.yaw, now.yaw) * FPS; if (i > FPS) { expect(speed).toBeLessThanOrEqual(slower + 1e-6); slower = speed; } last = now; }
    expect(turnTo(from.yaw, last.yaw)).toBeGreaterThan(0.7); expect(turnTo(from.yaw, last.yaw)).toBeLessThan(1.1);
    cam.orbit.calm = true; cam.orbit.release(2, 0); expect(turned(last, cam.run(1))).toBeLessThan(0.02);
  });

  it.each(SCREENS)('comes closer to the room under the fingers in a window of %i by %i, and finds its way back out', (...screen) => {
    const cam = camera(aurora.site, screen), { orbit } = cam;
    for (const view of VIEWS.slice(0, 3)) {
      const open = orbit.open = aurora.open(view);
      orbit.aim({});
      const start = cam.settle();
      let tried = 0;
      for (const { room, at } of open.rooms()) {
        const { x, y } = cam.see(at.x, at.y, at.z), eye = new Vector3(...eyeOf(start)), own = open.pick(new Ray(eye, at.clone().sub(eye).normalize()));
        // A room behind another one is not under the fingers.
        if (own?.id !== room.id) continue;
        tried++;
        for (let i = 0; i < 12; i++) { orbit.zoom(1.08, x, y); cam.run(0.05); }
        cam.run(1);
        const now = cam.see(at.x, at.y, at.z);
        expect(Math.hypot(now.x - x, now.y - y), `${room.name} in ${JSON.stringify(view)}`).toBeLessThan(0.03);
        for (let i = 0; i < 40; i++) { orbit.zoom(1.2, x, y); cam.run(1 / 30); }
        const { min, max } = open.rest(), close = cam.run(1);
        expect(close.x > min.x && close.x < max.x && close.y < max.y && close.z > min.z && close.z < max.z).toBe(false);
        for (let i = 0; i < 24; i++) { orbit.zoom(1 / 1.5, x, y); cam.run(1 / 30); }
        cam.run(0.4); orbit.aim({}); void orbit.go(0.6);
        expect(far(start, cam.run(1.4)), `${room.name} in ${JSON.stringify(view)}`).toBeLessThan(0.1);
      }
      expect(tried).toBeGreaterThan(5);
    }
  });

  it('takes over from a flight with its speed', () => {
    const cam = camera(aurora.site), { orbit } = cam;
    orbit.open = aurora.open({ mode: 'dollhouse' });
    const goal = cam.settle(), before: Pose = { ...goal, x: goal.x * 0.9, y: goal.y * 0.8, z: goal.z * 0.9 }, v = [6, 3, 4], delta = 1 / 60, now: Pose = { ...before, x: before.x + v[0]! * delta, y: before.y + v[1]! * delta, z: before.z + v[2]! * delta };
    orbit.take(now, before, delta);
    const next = cam.step(delta);
    expect(far(now, next) / delta).toBeCloseTo(Math.hypot(...v), -0.5);
    expect(turned(now, next)).toBeLessThan(0.01);
    void orbit.go(1.2);
    expect(far(goal, cam.run(1.6))).toBeLessThan(0.1);
  });

  it('shows a closed home the way its plan does, also once it has been opened, or all of it from the side that is asked for', () => {
    const cam = camera(aurora.site), { orbit } = cam, { eye } = aurora.site.plan.viewpoint, start = cam.settle(), home = aurora.open({ mode: 'floors' });
    expect(Math.hypot(start.x - eye[0], start.y - eye[1], start.z - eye[2])).toBeLessThan(0.01);
    orbit.open = home; void orbit.go(1); cam.run(2);
    orbit.turn(2, -0.3); cam.run(0.5);
    home.show({ mode: 'whole' }); orbit.aim({ azimuth: 0 }); void orbit.go(1);
    const back = cam.run(2);
    expect(far(start, back)).toBeLessThan(0.1); expect(turned(start, back)).toBeLessThan(0.005);
    // Left through the open roof, and come back to after it was closed.
    orbit.aim({ elevation: 60 }); orbit.open = aurora.open({ mode: 'dollhouse' }); cam.settle();
    orbit.open = null; orbit.forget();
    expect(far(start, cam.settle())).toBeLessThan(0.1);
    orbit.open = home; orbit.aim({ azimuth: 180 }); void orbit.go(1); cam.run(2);
    const x = corners(home).map((c) => cam.see(...c).x), y = corners(home).map((c) => cam.see(...c).y);
    expect(Math.min(...x)).toBeGreaterThan(-1); expect(Math.max(...x)).toBeLessThan(1); expect(Math.max(...y)).toBeLessThan(1 - 76 / 450); expect(Math.min(...y)).toBeGreaterThan(-1 + 150 / 450);
  });
});

describe('the way into a room', () => {
  const { site } = aurora, cam = camera(site);
  /** From the view of an opened home into a room and out again. */
  const ways = (view: HomeView, name: string) => {
    const open = cam.orbit.open = aurora.open(view), room = site.plan.rooms.find((r) => r.name === name)!;
    cam.orbit.aim({});
    const aloft = cam.settle(), place = site.within(room, aloft.yaw, true)!;
    return { aloft, place, down: planDive(open, room, aloft, place, false, site), up: planDive(open, room, aloft, place, true, site) };
  };

  it('begins and ends where it says, at once and softly, and comes back the same way', () => {
    for (const view of [{ mode: 'dollhouse' }, { mode: 'floors' }] as HomeView[]) {
      const { aloft, place, down, up } = ways(view, 'Sky Lounge'), lift = down!.lift(), above: Pose = { ...place, y: place.y + lift };
      expect(far(down!.pose(0), aloft)).toBeLessThan(0.01); expect(far(down!.pose(1), above)).toBeLessThan(0.001);
      expect(place.y - EYE).toBeCloseTo(site.space.floorBelow(place.x, place.z, place.y)!, 2);
      expect(far(up!.pose(0), above)).toBeLessThan(0.001); expect(far(up!.pose(1), aloft)).toBeLessThan(0.01); expect(up!.passes).toBeGreaterThan(0.05); expect(up!.passes).toBeLessThan(down!.passes);
      let last = down!.pose(0);
      const speeds: number[] = [], n = Math.round(down!.seconds * FPS);
      for (let i = 1; i <= n; i++) { const now = down!.pose(i / n); speeds.push(far(now, last) * FPS); expect(turned(now, last) * FPS).toBeLessThan(2.4); last = now; }
      expect(speeds.at(-1)!).toBeLessThan(0.3); expect(Math.max(...speeds.slice(0, FPS / 4))).toBeGreaterThan(5);
    }
  });

  it('is there only where the home is open', () => {
    expect(ways({ mode: 'dollhouse', storey: 2 }, 'Living').down).toBeNull();
    expect(ways({ mode: 'dollhouse', storey: 0 }, 'Living').down).not.toBeNull();
    expect(ways({ mode: 'floors' }, 'Living').down).not.toBeNull();
  });

  it('lets one look about on the way', () => {
    const { down } = ways({ mode: 'dollhouse' }, 'Sky Lounge'), before = down!.pose(0.9);
    down!.look(0.4, 0.1);
    for (let i = 0; i < 60; i++) down!.step(1 / 60);
    expect(turnTo(before.yaw, down!.pose(0.9).yaw)).toBeGreaterThan(0.2); expect(turnTo(before.yaw, down!.pose(1).yaw)).toBeCloseTo(turnTo(before.yaw, down!.pose(1).yaw)); expect(down!.rest[0]).toBeCloseTo(0, 2);
  });
});
