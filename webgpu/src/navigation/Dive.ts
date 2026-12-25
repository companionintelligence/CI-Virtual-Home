import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { PlanRoom } from '../scene/plan';
import { Glide } from './Glide';
import type { Passage } from './flight';
import type { Opened } from './OrbitMode';
import { clamp, eyeOf, facing, smoothstep, turnTo, type Pose } from './pose';
import type { Site } from './Site';

/** A bend of the way, and how many metres before and after it the camera leaves the straight line at most. */
interface Bend { at: Vec3; before: number; after: number }

const apart = (a: Vec3, b: Vec3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const between = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Points on each bend. */
const FINE = 48;
/** Metres from the standing place at which the camera looks while it comes down. */
const AHEAD = 2.4;
/** Radians a second that are still pleasant to watch. */
const CALM = 1.9;
/** Metres above the walls of a storey at which the camera comes in under the one that is lifted off it. */
const GAP = 2;

/**
 * The way into a room of an opened home through where it is open, or the same way out. It starts at once and ends softly, and it is
 * even in how fast the room grows: quick from afar, slow at the end. Near the room it moves with its storey, which may still be lifted.
 */
export class Dive implements Passage {
  readonly seconds: number;
  /** The share of the time after which the camera is inside, or outside again. */
  readonly passes: number;
  private readonly points: Vec3[];
  /** Metres covered up to each point, counted from outside, and those after which the way moves with the storey. */
  private readonly covered: number[] = [0];
  private readonly length: number;
  private readonly settled: number;
  /** How much larger the room looks at the end, as a logarithm. */
  private readonly growth: number;
  private readonly turn: number;
  /** Where the visitor looks beside the view of the way. */
  private readonly aside = new Glide({ yaw: 0, pitch: 0 });

  /** `lift`: how high the storey of the room is above its place at the moment. */
  constructor(private readonly aloft: Pose, private readonly inside: Pose, bends: readonly Bend[], { box: { min, max } }: Pick<PlanRoom, 'box'>, readonly out: boolean, readonly lift: () => number) {
    const from = eyeOf(aloft), to = eyeOf(inside), points = this.points = [from];
    this.aside.pull = 22;
    let settled = -1;
    bends.forEach(({ at, before, after }, i) => {
      const a = i === 0 ? from : between(bends[i - 1]!.at, at, 0.5), b = i === bends.length - 1 ? to : between(at, bends[i + 1]!.at, 0.5), start = toward(at, a, before), end = toward(at, b, after);
      if (i === 0 && apart(from, start) > 1) settled = points.length;
      for (let k = 0; k <= FINE; k++) { const t = k / FINE; points.push(between(between(start, at, t), between(at, end, t), t)); }
    });
    points.push(to);
    for (let i = 1; i < points.length; i++) this.covered.push(this.covered[i - 1]! + apart(points[i - 1]!, points[i]!));
    this.length = Math.max(0.01, this.covered[points.length - 1]!);
    this.settled = settled < 0 ? this.length / 2 : this.covered[settled]!;
    this.growth = Math.log(1 + this.length / 2);
    this.turn = turnTo(inside.yaw, aloft.yaw);
    let first = points.length - 1;
    while (first > 0 && points[first - 1]!.every((v, k) => v > min[k]! && v < max[k]! - (k === 1 ? 0.05 : 0))) first--;
    const ahead = this.length - this.covered[first]!;
    let a = 0, b = 1;
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (this.left(m) > ahead === out) b = m; else a = m; }
    this.passes = (a + b) / 2;
    let quickest = 0;
    for (let i = 1, last = this.pose(0); i <= 120; i++) { const now = this.pose(i / 120); quickest = Math.max(quickest, Math.hypot(turnTo(last.yaw, now.yaw), now.pitch - last.pitch) * 120); last = now; }
    this.seconds = clamp(Math.max(0.9 + this.growth * 0.52, quickest / CALM), 1.3, 3.8);
  }

  /** Looks about on the way. */
  look(yaw: number, pitch: number): void { this.aside.goal.yaw += yaw; this.aside.goal.pitch = clamp(this.aside.goal.pitch + pitch, -1.3, 1.3); }
  step(seconds: number): void { this.aside.step(seconds); }
  /** What the visitor has still to turn from that. */
  get rest(): [number, number] { const { now, goal } = this.aside; return [goal.yaw - now.yaw, goal.pitch - now.pitch]; }

  /** The lens changes as evenly as the room grows. */
  lens(share: number): number { const far = this.far(share); return this.out ? far : 1 - far; }

  pose(share: number): Pose {
    const { aloft, inside, covered, points, aside } = this, far = this.far(share);
    if (share >= 1) return this.out ? { ...aloft } : { ...inside, y: inside.y + this.lift(), yaw: inside.yaw + aside.now.yaw, pitch: inside.pitch + aside.now.pitch };
    const at = this.length - this.left(share), lift = this.lift();
    let i = 0;
    while (i < covered.length - 2 && covered[i + 1]! < at) i++;
    const span = covered[i + 1]! - covered[i]!, [x, low, z] = between(points[i]!, points[i + 1]!, span > 1e-9 ? clamp((at - covered[i]!) / span, 0, 1) : 1), y = low + lift * smoothstep(0, this.settled, at);
    // The room stays in sight: seen from the sky the camera looks down at it, and it raises its eyes as it comes down.
    const down = -Math.atan2(y - lift - inside.y, Math.hypot(x - inside.x, z - inside.z) + AHEAD), leave = smoothstep(0.55, 1, far), arrive = 1 - smoothstep(0, 0.4, far), free = 1 - smoothstep(0.05, 0.9, far);
    return { x, y, z, yaw: inside.yaw + this.turn * smoothstep(0.02, 0.95, far) + aside.now.yaw * free, pitch: clamp(down + (aloft.pitch - down) * leave + inside.pitch * arrive + aside.now.pitch * free, -1.5, 1.5) };
  }

  /** How far out the camera is, from 0 in the room to 1, as the size of the room tells it. */
  private far(share: number): number { const t = clamp(share, 0, 1) ** 0.75, eased = t * t * (3 - 2 * t); return this.out ? eased : 1 - eased; }
  /** Metres left between the camera and its place in the room. */
  private left(share: number): number { return Math.expm1(this.growth * this.far(share)) / Math.expm1(this.growth) * this.length; }
}

/** The point `far` metres from one toward another, or that other one when it is closer. */
function toward(from: Vec3, to: Vec3, far: number): Vec3 { const run = apart(from, to); return run <= far ? to : between(from, to, far / run); }

/**
 * Finds the way between a view of an opened home and a place in one of its rooms: from above where the roof is off, between the
 * storeys where they are lifted apart, or through the side that a plane has opened. Null where a wall or a floor is in between.
 */
export function planDive(open: Opened, room: PlanRoom, aloft: Pose, inside: Pose, out: boolean, { ground, space }: Pick<Site, 'ground' | 'space'>): Dive | null {
  const { min, max } = open.bounds(), { mode, cut = { axis: 'x', at: 0.5 } } = open.shown, { x, y, z } = inside, [, ceiling] = room.box.max, tall = Math.max(0.5, ceiling - y);
  const lift = (): number => { const at = open.rooms().find((r) => r.room.id === room.id)?.at.y; return at === undefined ? 0 : Math.max(0, at - room.box.min[1] - 1.1); };
  const make = (...bends: Bend[]): Dive => new Dive(aloft, inside, bends, room, out, lift);
  const run = Math.hypot(aloft.x - x, aloft.z - z), back = facing(aloft.yaw), [dx, dz] = run > 1 ? [(aloft.x - x) / run, (aloft.z - z) / run] : [-back[0], -back[2]];
  /** Metres to the edge of the home, in the direction of the camera. */
  const edge = Math.min(Math.abs(dx) > 1e-6 ? ((dx > 0 ? max.x : min.x) - x) / dx : Infinity, Math.abs(dz) > 1e-6 ? ((dz > 0 ? max.z : min.z) - z) / dz : Infinity);
  if (mode === 'whole') return null;
  if (mode === 'floors') {
    // In at half height of the gap, and at the ceiling no farther aside than a wall may be.
    const high = ceiling + GAP, beside = edge + 1.6, reach = Math.min(beside / 2, 4, 0.25 / (1 - Math.sqrt(GAP / (tall + GAP))) ** 2), at = (far: number, h: number): Vec3 => [x + dx * far, h, z + dz * far];
    // From high above, the camera first goes past the edge of the roof.
    const past = at(beside + 1, max.y + 2.5 - lift()), over: Bend[] = run < beside + 1 && aloft.y > max.y ? [{ at: past, before: apart(eyeOf(aloft), past) / 2, after: 6 }] : [];
    return make(...over, { at: at(beside, high), before: 9, after: reach }, { at: [x, high, z], before: reach, after: Infinity });
  }
  if (mode === 'dollhouse' || cut.axis === 'y') {
    const plane = min.y + (max.y - min.y) * cut.at;
    if (mode === 'dollhouse' ? open.storeyOf(room) < open.top : cut.flip === true || plane < room.box.min[1] || plane > ceiling + 0.3) return null;
    if (run < edge && aloft.y < ceiling + 0.3) return null;
    // One wide bend over the place, which into a high room ends early enough to be at most this far aside at the ceiling, clear of the walls.
    const high = clamp(Math.max(tall * 1.3 * Math.sqrt(run), 0.3 * Math.hypot(run, aloft.y - y)), tall + 1.5, Math.max(16, (aloft.y - y) * 0.8)), aside = Math.min(1, 0.2 / Math.max(run, 0.2));
    return make({ at: [x, y + high, z], before: Infinity, after: (high - tall + aside * (aloft.y - y - high)) / (1 - Math.sqrt(aside)) ** 2 });
  }
  const k = cut.axis === 'x' ? 0 : 2, side = cut.flip ? -1 : 1, [low, high] = k === 0 ? [min.x, max.x] : [min.z, max.z], plane = low + (high - low) * cut.at, place = eyeOf(inside)[k], out0 = (side > 0 ? high - place : place - low) + 3;
  // The rooms the plane goes through, seen from its side; the others are still behind walls.
  if ((side > 0 ? room.box.max[k] : -room.box.min[k]) < plane * side || (eyeOf(aloft)[k] - plane) * side < 0.5) return null;
  const bx = x + (k === 0 ? out0 * side : 0), bz = z + (k === 2 ? out0 * side : 0), gap = Math.abs((k === 0 ? bx : bz) - plane);
  const dive = make({ at: [bx, Math.max(y + 0.35, ground(bx, bz) + 1), bz], before: 12, after: (place - plane) * side > 0 ? out0 * 0.8 : gap * 0.9 });
  // Behind the plane the walls still stand.
  for (let i = 1, last = eyeOf(dive.pose(0)); i <= 80; i++) {
    const now = eyeOf(dive.pose(i / 80)), run = apart(last, now);
    if ((now[k] - plane) * side < 0 && run > 1e-4 && space.raycast(last, [(now[0] - last[0]) / run, (now[1] - last[1]) / run, (now[2] - last[2]) / run], run)) return null;
    last = now;
  }
  return dive;
}
