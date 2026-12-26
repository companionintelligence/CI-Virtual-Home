import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { approach, clamp, eyeOf, facing, headingOf, turnTo, type Pose } from './pose';
import type { Site } from './Site';
import { EYE } from './visitor';

/** Movement a visitor asks for, each from -1 to 1. */
export interface Steering { right: number; up: number; forward: number; fast: boolean }
export const STILL: Steering = { right: 0, up: 0, forward: 0, fast: false };

/** One way of moving the camera. `turn` adds radians to where it looks, `slide` moves the picture by shares of its height, right and down, and `zoom` above 1 is closer, toward a point of the picture given from -1 to 1. */
export interface Mode {
  /** The view it starts with when it takes over from another, which the camera is then brought to. */
  enter(from: Pose): Pose;
  /** Moves on by some seconds and returns the view. */
  update(delta: number, steer: Steering): Pose;
  turn(yaw: number, pitch: number): void;
  slide(right: number, down: number): void;
  zoom(factor: number, x?: number, y?: number): void;
  /** A hand is put on the picture, and lets go of it with a speed in radians a second. */
  press?(): void;
  release?(yaw: number, pitch: number): void;
}

const WALK = 1.6, RUN = 3.8, STROLL = 2.1;
/** How much slower a visitor gets with each metre a slope climbs or falls per metre, and the steepest climb that the eyes follow at once, since a slope has no steps to smooth out. */
const UPHILL = 0.75, DOWNHILL = 0.4, RAMP = 0.75;
/** Share of a slope that whoever walks up or down it by themselves tilts their gaze by, and how many metres ahead they look for it. */
const TILT = 0.4, AHEAD = 2.5;
const UPRIGHT = 1.45;
/** Metres one wants to see ahead at the end of a walk. */
const OPEN = 2.4;

/** On foot, eyes 1.65 m above the floor. */
export class WalkMode implements Mode {
  /** Where the visitor stands, or null before the first visit. */
  feet: Vec3 | null = null;
  /** Height of the floor as the eyes follow it, without the jolts of steps. */
  private level = 0;
  private yaw = 0;
  private pitch = 0;
  private goalYaw = 0;
  private goalPitch = 0;
  private speed: [number, number] = [0, 0];
  private route: { corners: Vec3[]; goal: Vec3; /** What the walk is meant to end in front of. */ look: Vec3 | null; stalled: number; /** How often the way was looked up anew. */ detours: number; /** The visitor is looking around on the way. */ free: boolean } | null = null;

  /** What the eyes stay on, on the way and after it, until the visitor looks or steers elsewhere: somebody who leads them. Null from it means the way ahead. */
  watch: (() => Vec3 | null) | null = null;

  constructor(private readonly site: Site) {}

  get walking(): boolean { return this.route !== null; }

  enter(from: Pose): Pose {
    const feet = this.site.footing(eyeOf(from));
    if (feet) this.stand(feet, from.yaw, clamp(from.pitch, -UPRIGHT, UPRIGHT));
    else if (!this.feet) { const { x, y, z, yaw } = this.site.arrival(eyeOf(from)); this.stand([x, y - EYE, z], yaw, 0); }
    return this.view();
  }

  stand(feet: Vec3, yaw: number, pitch = 0): void {
    this.feet = feet; this.level = feet[1]; this.yaw = this.goalYaw = yaw; this.pitch = this.goalPitch = pitch; this.speed = [0, 0]; this.route = null; this.watch = null;
  }

  turn(yaw: number, pitch: number): void {
    this.goalYaw += yaw; this.goalPitch = clamp(this.goalPitch + pitch, -UPRIGHT, UPRIGHT);
    if (this.route) this.route.free = true;
    if (yaw !== 0 || pitch !== 0) this.watch = null;
  }
  slide(): void { /* A visitor goes where they walk. */ }
  zoom(): void { /* Eyes do not zoom. */ }

  /** Sets off to a place; `look` is what to turn to on arrival. False when there is no way. */
  walkTo(goal: Vec3, look: Vec3 | null = null, detours = 0): boolean {
    const path = this.feet && this.site.space.path(this.feet, goal);
    this.route = path && path.length > 1 ? { corners: path.slice(1), goal, look, stalled: 0, detours, free: false } : null;
    return this.route !== null;
  }

  update(delta: number, { right, forward, fast }: Steering): Pose {
    if (!this.feet || delta <= 0) return this.view();
    const { site: { space } } = this, asked = Math.hypot(right, forward);
    let goal: readonly [number, number] = [0, 0];
    if (asked > 0.01) {
      const pace = (fast ? RUN : WALK) / Math.max(1, asked), f = facing(this.yaw);
      goal = this.effort((Math.cos(this.yaw) * right + f[0] * forward) * pace, (-Math.sin(this.yaw) * right + f[2] * forward) * pace);
      this.route = null; this.watch = null;
    } else if (this.route) goal = this.follow(delta);
    const seen = this.watch?.() ?? null;
    if (seen && !this.route?.free) this.face(seen, delta, 3.2);
    this.speed = [approach(this.speed[0], goal[0], 11, delta), approach(this.speed[1], goal[1], 11, delta)];
    const before = this.feet, open = this.open;
    if (Math.hypot(...this.speed) > 0.005) {
      const [x, , z] = this.feet;
      this.feet = space.move(this.feet, this.speed[0] * delta, this.speed[1] * delta);
      // What a wall took away is gone, so stepping back from it is immediate.
      const real = [(this.feet[0] - x) / delta, (this.feet[2] - z) / delta] as const, went = Math.hypot(...real);
      if (this.route) {
        const { goal: end, look, stalled, detours, free } = this.route;
        this.route.stalled = went < 0.15 ? stalled + delta : 0;
        if (this.route.stalled > 0.5 && !(detours < 3 && this.walkTo(end, look, detours + 1))) this.route = null;
        else if (this.route) this.route.free = free;
      }
      if (went < Math.hypot(...this.speed) * 0.9) this.speed = [...real];
    }
    // On a slope the eyes go up and down with the feet.
    if (open && this.open) { const run = Math.hypot(this.feet[0] - before[0], this.feet[2] - before[2]) * RAMP; this.level += clamp(this.feet[1] - before[1], -run, run); }
    // Someone who climbs onto something high does it slowly; on a stair the eyes keep up with the legs.
    const rise = delta * Math.max(2, Math.hypot(...this.speed) * 1.3);
    this.level += clamp(approach(this.level, this.feet[1], 12, delta) - this.level, -rise, rise);
    this.yaw = approach(this.yaw, this.goalYaw, 28, delta); this.pitch = approach(this.pitch, this.goalPitch, 28, delta);
    return this.view();
  }

  /** The velocity that leads along the route, and the gaze that goes with it. */
  private follow(delta: number): readonly [number, number] {
    const route = this.route!, feet = this.feet!, [x, , z] = feet;
    // Corners are cut a little where the way onward is clear.
    for (let [corner, onward] = route.corners; corner; [corner, onward] = route.corners) {
      const off = Math.hypot(corner[0] - x, corner[2] - z);
      if (off > 0.04 && !(onward && off < 0.2 && this.site.space.clear(feet, onward))) break;
      route.corners.shift();
    }
    const next = route.corners[0], toward = next ?? route.look;
    if (toward && !route.free && !this.watch?.()) {
      const dx = toward[0] - x, dz = toward[2] - z, turn = turnTo(this.goalYaw, headingOf(dx, dz));
      if (Math.hypot(dx, dz) > 0.35) this.goalYaw += clamp(turn * 3, -2.2, 2.2) * delta;
      this.goalPitch = approach(this.goalPitch, next || !route.look ? this.tilt(dx, dz) : clamp(Math.atan2(route.look[1] - this.level - EYE, Math.hypot(dx, dz)), -0.6, 0.4), 2, delta);
      if (!next && Math.abs(turn) < 0.05) this.route = null;
    }
    if (!next) {
      route.look ??= route.free ? null : this.beyond();
      if (!route.look || route.free) this.route = null;
      return [0, 0];
    }
    let rest = 0, last: readonly number[] = [x, 0, z];
    for (const c of route.corners) { rest += Math.hypot(c[0] - last[0]!, c[2] - last[2]!); last = c; }
    const dx = next[0] - x, dz = next[2] - z, left = Math.hypot(dx, dz), pace = Math.min(STROLL, rest * 2.4 + 0.2, left / delta);
    return this.effort(dx / left * pace, dz / left * pace);
  }

  /** On the open ground of a lot that is not level. */
  private get open(): boolean { const [x, y, z] = this.feet!; return this.site.space.open(x, z, y); }

  /** Metres the ground climbs with every metre in a direction, 0 on floors and stairs. */
  private slope(dx: number, dz: number, reach: number): number {
    const run = Math.hypot(dx, dz), { relief } = this.site.space, [x, y, z] = this.feet!;
    return !relief || run < 1e-6 || !this.open ? 0 : clamp((relief.at(x + dx / run * reach, z + dz / run * reach) - y) / reach, -0.8, 0.8);
  }

  /** A speed as legs have it on a slope: less uphill, and a little less downhill. */
  private effort(dx: number, dz: number): [number, number] { const s = this.slope(dx, dz, 0.5), k = 1 - (s > 0 ? UPHILL * s : -DOWNHILL * s); return [dx * k, dz * k]; }

  private tilt(dx: number, dz: number): number { return Math.atan(this.slope(dx, dz, Math.min(AHEAD, Math.max(0.5, Math.hypot(dx, dz))))) * TILT; }

  /** Turns to a point, at a pace that nobody gets dizzy from. */
  private face([x, y, z]: Vec3, delta: number, most: number): void {
    const dx = x - this.feet![0], dz = z - this.feet![2];
    if (Math.hypot(dx, dz) < 0.35) return;
    this.goalYaw += clamp(turnTo(this.goalYaw, headingOf(dx, dz)) * 3, -most, most) * delta;
    this.goalPitch = approach(this.goalPitch, clamp(Math.atan2(y - this.level - EYE, Math.hypot(dx, dz)), -0.6, 0.4), 3, delta);
  }

  /** What to turn to for whoever has walked up to a wall: a point in the best view from there. Null when the way ahead is open. */
  private beyond(): Vec3 | null {
    const [x, , z] = this.feet!, eye: Vec3 = [x, this.feet![1] + EYE, z];
    if ((this.site.space.raycast(eye, facing(this.goalYaw), OPEN)?.distance ?? OPEN) >= OPEN) return null;
    const [dx, , dz] = facing(this.site.outlook(eye, this.goalYaw, Math.PI));
    return [x + dx * OPEN, eye[1], z + dz * OPEN];
  }

  private view(): Pose {
    const [x, , z] = this.feet ?? this.site.plan.viewpoint.eye;
    return { x, y: this.level + EYE, z, yaw: this.yaw, pitch: this.pitch };
  }
}

/** A camera on a stand that can be put anywhere. It stays level: looking up or down moves the lens, so walls stay upright. */
export class PhotoMode implements Mode {
  /** Seconds since the camera last moved. */
  still = 0;
  private at: Vec3 = [0, 0, 0];
  private yaw = 0;
  private pitch = 0;
  private goalYaw = 0;
  private goalPitch = 0;
  private speed: Vec3 = [0, 0, 0];
  /** Metres still to roll forward. */
  private dolly = 0;
  /** The picture is as Photo Mode found it. */
  untouched = true;

  /** `reach` is the largest angle the lens can look up or down. */
  constructor(private readonly site: Site, private readonly tan: () => number, private readonly reach: () => number) {}

  enter(from: Pose): Pose {
    this.at = eyeOf(from); this.yaw = this.goalYaw = from.yaw; this.pitch = from.pitch; this.goalPitch = clamp(from.pitch, -this.reach(), this.reach()); this.speed = [0, 0, 0]; this.dolly = this.still = 0; this.untouched = true;
    return from;
  }

  turn(yaw: number, pitch: number): void { this.untouched = false; this.goalYaw += yaw; this.goalPitch = clamp(this.goalPitch + pitch, -this.reach(), this.reach()); }

  /** The picture follows the pointer: the camera moves the other way, as far as a subject three metres away needs. */
  slide(right: number, down: number): void { const k = 6 * this.tan(), f = facing(this.yaw); this.at = this.site.air.move(this.at, f[2] * right * k, down * k, -f[0] * right * k); this.still = 0; this.untouched = false; }

  zoom(factor: number): void { this.untouched = false; this.dolly = clamp(this.dolly + Math.log(factor) * 2.4, -4, 4); }

  update(delta: number, { right, up, forward, fast }: Steering): Pose {
    if (delta <= 0) return this.view();
    const pace = (fast ? 3.2 : 1.3) / Math.max(1, Math.hypot(right, forward)), [fx, , fz] = facing(this.yaw), roll = this.dolly * (1 - Math.exp(-9 * delta)), before = this.view();
    this.dolly = Math.abs(this.dolly) < 0.002 ? 0 : this.dolly - roll;
    if (right !== 0 || up !== 0 || forward !== 0) this.untouched = false;
    this.speed = [approach(this.speed[0], (-fz * right + fx * forward) * pace, 9, delta), approach(this.speed[1], up * pace * 0.7, 9, delta), approach(this.speed[2], (fx * right + fz * forward) * pace, 9, delta)];
    if (Math.hypot(...this.speed) > 0.004 || roll !== 0) this.at = this.site.air.move(this.at, this.speed[0] * delta + fx * roll, this.speed[1] * delta, this.speed[2] * delta + fz * roll);
    this.goalPitch = clamp(this.goalPitch, -this.reach(), this.reach());
    this.yaw = approach(this.yaw, this.goalYaw, 18, delta); this.pitch = approach(this.pitch, this.goalPitch, 18, delta);
    const now = this.view(), pace3 = (Math.hypot(now.x - before.x, now.y - before.y, now.z - before.z) + Math.abs(now.yaw - before.yaw) + Math.abs(now.pitch - before.pitch)) / delta;
    this.still = pace3 > 0.02 ? 0 : this.still + delta;
    return now;
  }

  private view(): Pose { return { x: this.at[0], y: this.at[1], z: this.at[2], yaw: this.yaw, pitch: this.pitch }; }
}

/** Shown around by a story: the camera is taken from view to view, and the visitor can look about. */
export class GuidedMode implements Mode {
  private base: Pose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };
  private yaw = 0;
  private pitch = 0;
  private goalYaw = 0;
  private goalPitch = 0;

  enter(from: Pose): Pose { this.base = from; this.yaw = this.pitch = this.goalYaw = this.goalPitch = 0; return from; }
  /** Moves the view that looking about starts from. */
  carry(view: Pose): void { this.base = view; }
  turn(yaw: number, pitch: number): void { this.goalYaw += yaw; this.goalPitch = clamp(this.goalPitch + pitch, -UPRIGHT - this.base.pitch, UPRIGHT - this.base.pitch); }
  slide(): void { /* The story decides where to be. */ }
  zoom(): void { /* The story decides how close to be. */ }
  update(delta: number): Pose {
    this.yaw = approach(this.yaw, this.goalYaw, 14, delta); this.pitch = approach(this.pitch, this.goalPitch, 14, delta);
    return { ...this.base, yaw: this.base.yaw + this.yaw, pitch: this.base.pitch + this.pitch };
  }
}
