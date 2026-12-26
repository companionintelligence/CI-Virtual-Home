import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three/webgpu';
import { FloorMarker } from '../src/navigation/FloorMarker';
import { planFlight } from '../src/navigation/flight';
import type { Lens } from '../src/navigation/framing';
import { STILL, WalkMode } from '../src/navigation/modes';
import { OrbitMode } from '../src/navigation/OrbitMode';
import { eyeOf } from '../src/navigation/pose';
import { shutOff } from '../src/navigation/reach';
import { Site } from '../src/navigation/Site';
import { EYE } from '../src/navigation/visitor';
import type { Aabb, Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { HomePlan, Walkable } from '../src/scene/plan';
import { aim } from '../src/xr/aim';

const LOT = { x: -30, z: -30, w: 60, d: 60 }, tan = (degrees: number): number => Math.tan(degrees * Math.PI / 180);
/** A house of 8 by 8 metres on ground of any shape: `floor` is the height of its floor, and a door leads out of its south side. */
function site(ground: (x: number, z: number) => number, floor = ground(0, 5)): Site {
  const wall = (x0: number, z0: number, x1: number, z1: number): Aabb => ({ min: [x0, floor - 3, z0], max: [x1, floor + 3, z1] }), walkable: Walkable[] = [{ rect: LOT, y: 0, ground: true }, { rect: { x: -4, z: -4, w: 8, d: 8.3 }, y: floor }];
  const colliders = [wall(-4.2, -4.2, 4.2, -4), wall(-4.2, -4, -4, 4), wall(4, -4, 4.2, 4), wall(-4.2, 4, -0.6, 4.2), wall(0.6, 4, 4.2, 4.2), { min: [-4.2, floor + 3, -4.2], max: [4.2, floor + 3.2, 4.2] } as Aabb];
  const plan = {
    walkable, colliders, occluders: colliders, waters: [], openings: [{ rooms: ['room', 'yard'], kind: 'door', center: [0, floor + 1.1, 4.1], normal: [0, 0, 1], halfWidth: 0.6 }], storeys: [{ levels: [0], base: floor, top: floor + 3.2 }], bounds: { min: [-4.2, floor, -4.2], max: [4.2, floor + 3.2, 4.2] },
    rooms: [{ id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-4, floor, -4], max: [4, floor + 3, 4] } }], viewpoint: { eye: [0, floor + 2, 14], target: [0, floor + 1, 0] }, ground: { kind: 'lot', w: 60, d: 60, cuts: [], land: { heights: [[0, 0, 0]] } },
  } as unknown as HomePlan;
  return new Site(plan, ground);
}
/** Falls to the south. */
const slope = (degrees: number) => (_x: number, z: number): number => -z * tan(degrees);
/** Metres walked and the way the eyes went, over two seconds of going forward. */
function walked(home: Site, from: Vec3, yaw: number): { run: number; eyes: number[]; pitch: number } {
  const mode = new WalkMode(home), eyes: number[] = [];
  mode.stand(from, yaw);
  let pitch = 0;
  for (let i = 0; i < 120; i++) { const pose = mode.update(1 / 60, { ...STILL, forward: 1 }), [x, y, z] = mode.feet!; eyes.push(pose.y - y); pitch = pose.pitch; expect(y).toBeCloseTo(home.space.floorAt(x, z, y)!, 2); }
  return { run: Math.hypot(mode.feet![0] - from[0], mode.feet![2] - from[2]), eyes, pitch };
}

describe('going up and down', () => {
  it('is slower uphill than on the level, a little slower downhill, with the eyes at their height all the way', () => {
    const hill = site(slope(20)), level = walked(site(() => 0), [10, 0, 10], 0), up = walked(hill, [10, -10 * tan(20), 10], 0), down = walked(hill, [10, -10 * tan(20), 10], Math.PI);
    expect(up.run).toBeLessThan(level.run * 0.85); expect(up.run).toBeGreaterThan(level.run * 0.55);
    expect(down.run).toBeLessThan(level.run * 0.97); expect(down.run).toBeGreaterThan(up.run);
    for (const { eyes } of [level, up, down]) for (const high of eyes) expect(Math.abs(high - EYE)).toBeLessThan(0.12);
  });
});

describe('the ring on the ground', () => {
  it('lies as the slope does and points where one will face', () => {
    const marker = new FloorMarker(), up: Vec3 = [0, Math.cos(0.4), Math.sin(0.4)], top = new Vector3(0, 1, 0);
    marker.show([1, 2, 3], true, { heading: 0.7, lies: { up, over: 0 } });
    expect(top.applyQuaternion(marker.mesh.quaternion).distanceTo(new Vector3(...up))).toBeLessThan(1e-6);
    expect(marker.mesh.position.clone().sub(new Vector3(1, 2, 3)).dot(new Vector3(...up))).toBeCloseTo(0.03, 5);
    const ahead = new Vector3(0, 0, -1).applyQuaternion(marker.mesh.quaternion); expect(Math.atan2(-ahead.x, -ahead.z)).toBeCloseTo(0.7, 0);
    marker.show([0, 0, 0], true, { heading: 0.7 }); expect(new Vector3(0, 1, 0).applyQuaternion(marker.mesh.quaternion).y).toBeCloseTo(1, 9);
    marker.dispose();
  });
});

describe('cameras around a home on a hill', () => {
  /** A ridge 6 m high to the north of the home, between it and a camera there. */
  const ridge = (_x: number, z: number): number => 6 * Math.max(0, 1 - Math.abs(z + 16) / 8), home = site(ridge, 0);

  it('fly over a ridge and never through it', () => {
    const from = { x: 0, y: 4, z: -28, yaw: Math.PI, pitch: 0 }, to = { x: 9, y: 4, z: 12, yaw: 0, pitch: 0 }, flight = planFlight(home.air, from, to)!;
    // Someone on foot there has no way over it, and a story cuts.
    expect(planFlight(home.air, { ...from, y: EYE }, { ...to, y: EYE })).toBeNull();
    expect(flight).not.toBeNull();
    for (let i = 0; i <= 300; i++) { const [x, y, z] = eyeOf(flight.pose(i / 300)); expect(y - ridge(x, z), `at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeGreaterThan(0.45); }
  });

  it('go around it above the ground, with the home in sight over the ridge', () => {
    const lens: Lens = { tan: 0.41, aspect: 1.6, x: 0, y: 0, wide: 1, high: 1 } as Lens, orbit = new OrbitMode(home, () => lens);
    orbit.enter();
    for (let i = 0; i < 240; i++) {
      orbit.turn(0.05, i < 60 ? 0.05 : 0);
      const { x, y, z } = orbit.update(1 / 30, STILL), d: Vec3 = [-x, 3 - y, -z], far = Math.hypot(...d);
      expect(y - ridge(x, z)).toBeGreaterThan(0.5);
      if (Math.abs(z) > 6 || Math.abs(x) > 6) expect(home.space.relief!.meets([x, y, z], [d[0] / far, d[1] / far, d[2] / far], far - 6)).toBe(Infinity);
    }
  });
});

describe('a headset on a slope', () => {
  const home = site(slope(18));

  it('is sent where the ball comes down, on the ground', () => {
    const head: Vec3 = [10, -10 * tan(18) + EYE, 10], hand: Vec3 = [10.2, head[1] - 0.4, 9.8];
    for (const d of [[0, 0.1, -1], [0, -0.2, 1], [1, 0, 0]] as Vec3[]) {
      const long = Math.hypot(...d), { place, end } = aim(home, head, hand, [d[0] / long, d[1] / long, d[2] / long], true);
      expect(end).not.toBeNull(); expect(place, d.join()).not.toBeNull();
      expect(place![1]).toBeCloseTo(-place![2] * tan(18), 1);
    }
  });

  it('is never sent onto a bank that is too steep', () => {
    const bank = site((_x, z) => Math.min(4, Math.max(0, -8 - z) * 1.4), 0), head: Vec3 = [0, EYE, -6.5], { place } = aim(bank, head, [0.2, 1.3, -6.6], [0, 0.1, -0.995], true);
    if (place) expect(bank.space.relief!.steep(place[0], place[2])).toBe(false);
  });

  it('knows when a point is under the ground', () => {
    expect(home.under([10, -10 * tan(18) - 0.3, 10])).toBe(true); expect(home.under([10, -10 * tan(18) + 0.3, 10])).toBe(false);
    // The room itself lies lower than the hill to the north of it.
    expect(home.under([0, -5 * tan(18) + 1, -3])).toBe(false);
  });
});

it('a home on a slope is all within reach', () => { const home = site(slope(12)); expect(shutOff(home.plan as unknown as HomePlan, home)).toEqual([]); });
