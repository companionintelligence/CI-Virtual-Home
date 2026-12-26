import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { MARGIN, type Airspace } from './Airspace';
import { approach, clamp, eyeOf, headingOf, smoothstep, turnTo, type Pose } from './pose';
import type { WalkSpace } from './WalkSpace';

const PACE = 0.15;
const between = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const apart = (a: Vec3, b: Vec3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/** Turning by one radian takes as long as covering this many metres, so the camera slows down in corners. */
const TURNING = 2;
/** Radians a second that are still pleasant to watch. */
const CALM = 1.9;

/** A way of the camera that knows how long it takes. */
export interface Passage {
  readonly seconds: number;
  /** The share of the time after which an opened home can close behind the camera. */ readonly passes: number;
  /** The view once a share of the time has passed. */ pose(share: number): Pose;
  /** How much of the change from one lens to the other is done by then. */ lens(share: number): number;
}

/** A camera move from one view to another. Its speed swells and fades, and on foot it looks where it goes before it turns to the goal. */
export class Flight implements Passage {
  /** Metres from end to end. */
  readonly length: number;
  /** A comfortable duration, in seconds. */
  readonly seconds: number;
  /** It goes through doors, which an opened home may not have. */
  readonly passes = 0;
  /** Effort up to each point: metres and turns. */
  private readonly spent: number[] = [0];
  /** Metres covered up to each point. */
  private readonly covered: number[] = [0];
  /** Heading of the way ahead at each point, or null when the camera only turns from one view to the other. */
  private readonly headings: number[] | null;

  /** `on`: on foot all the way, down from the air or up into it, or in the air alone, where the camera has its goal before it from the start. */
  constructor(private readonly points: readonly Vec3[], private readonly from: Pose, private readonly to: Pose, on: 'foot' | 'both' | 'air') {
    for (let i = 1; i < points.length; i++) this.covered.push(this.covered[i - 1]! + apart(points[i - 1]!, points[i]!));
    this.length = this.covered[points.length - 1]!;
    const last = points[points.length - 1]!, before = points[Math.max(0, points.length - 12)]!;
    // Leaving for an overview is a pull-back: the camera keeps its eyes on the home.
    const backward = Math.abs(turnTo(headingOf(last[0] - before[0], last[2] - before[2]), to.yaw)) > 1.9;
    const h = this.headings = this.length > 2.5 && (on === 'foot' || (on === 'both' && !backward)) ? this.course() : null;
    for (let i = 1; i < points.length; i++) this.spent.push(this.spent[i - 1]! + this.covered[i]! - this.covered[i - 1]! + (h ? Math.abs(h[i]! - h[i - 1]!) * TURNING : 0));
    let quickest = 0;
    for (let i = 1, last = this.pose(0).yaw; i <= 240; i++) { const { yaw } = this.pose(i / 240); quickest = Math.max(quickest, Math.abs(turnTo(last, yaw)) * 240); last = yaw; }
    this.seconds = clamp(Math.max(0.9 + this.spent[points.length - 1]! / 2.6, quickest / CALM), 1.1, 18);
  }

  /** The view once a share of the time has passed. */
  pose(time: number): Pose {
    const { from, to, spent, points, headings: h } = this, t = clamp(time, 0, 1), eased = t * t * (3 - 2 * t);
    if (t >= 1 || points.length < 2) return { ...to };
    const at = eased * spent[points.length - 1]!, i = segment(spent, at), span = spent[i + 1]! - spent[i]!, part = span > 1e-9 ? clamp((at - spent[i]!) / span, 0, 1) : 1, [x, y, z] = between(points[i]!, points[i + 1]!, part);
    if (!h) return { x, y, z, yaw: from.yaw + turnTo(from.yaw, to.yaw) * eased, pitch: from.pitch + (to.pitch - from.pitch) * eased };
    // The headings carry on from the first view, and the last view from them, so the camera never changes its mind about which way to turn.
    const leave = smoothstep(0, 0.35, t), arrive = smoothstep(0.55, 1, t), end = h[h.length - 1]!, yaw = from.yaw + (h[i]! + (h[i + 1]! - h[i]!) * part - from.yaw) * leave;
    return { x, y, z, yaw: yaw + (end + turnTo(end, to.yaw) - yaw) * arrive, pitch: from.pitch * (1 - leave) * (1 - arrive) + to.pitch * arrive };
  }

  lens(time: number): number { return smoothstep(0, 1, time); }

  private along(distance: number): Vec3 {
    const { points, covered } = this, i = segment(covered, distance), span = covered[i + 1]! - covered[i]!;
    return between(points[i]!, points[i + 1]!, span > 1e-9 ? clamp((distance - covered[i]!) / span, 0, 1) : 1);
  }

  /** Where someone walking the route would look: a little way ahead, turning into corners before they come. */
  private course(): number[] {
    const { points, covered } = this, raw: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const at = points[i]!, ahead = this.along(Math.min(this.length, covered[i]! + 1.4)), dx = ahead[0] - at[0], dz = ahead[2] - at[2], last = raw[i - 1];
      raw.push(last === undefined ? this.from.yaw + turnTo(this.from.yaw, headingOf(dx, dz)) : Math.hypot(dx, dz) < 0.5 ? last : last + turnTo(last, headingOf(dx, dz)));
    }
    // Smoothed in both directions, so it neither lags nor leads.
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < raw.length; i++) raw[i] = approach(raw[i - 1]!, raw[i]!, 2.2, covered[i]! - covered[i - 1]!);
      for (let i = raw.length - 2; i >= 0; i--) raw[i] = approach(raw[i + 1]!, raw[i]!, 2.2, covered[i + 1]! - covered[i]!);
    }
    return raw;
  }
}

/** The index of the stretch that a value falls in, in a rising list. */
function segment(rising: readonly number[], value: number): number {
  let a = 0, b = rising.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (rising[m]! <= value) a = m; else b = m; }
  return a;
}

/**
 * Finds a way for the camera that a visitor or a drone could take: straight where nothing is in between, otherwise on foot through
 * doors and over stairs, coming down from the air to the first place outdoors that can be seen. Null when there is none; cut instead.
 */
export function planFlight(air: Airspace, from: Pose, to: Pose): Flight | null {
  const a = eyeOf(from), b = eyeOf(to);
  const { space } = air, feetA = footing(space, a), feetB = footing(space, b);
  if (air.open(a, b)) return new Flight(sampled([a, b]), from, to, feetA || feetB ? 'both' : 'air');
  if (feetA && feetB) {
    const way = onFoot(space, feetA, feetB, a[1] - feetA[1], b[1] - feetB[1]);
    return way && new Flight(rounded(space, [a, ...way, b]), from, to, 'foot');
  }
  if (!feetA && !feetB) {
    const over = Math.max(a[1], b[1], air.top + 2, air.crest(a, b) + 2);
    for (const rise of [0, 4, 10]) {
      const middle: Vec3 = [(a[0] + b[0]) / 2, over + rise, (a[2] + b[2]) / 2];
      if (air.open(a, middle) && air.open(middle, b)) return new Flight(rounded(space, sampled([a, middle, b])), from, to, 'air');
    }
    return null;
  }
  const feet = (feetA ?? feetB)!, eye = feetA ? a : b, aloft = feetA ? b : a, tall = eye[1] - feet[1], way = descent(air, feet, aloft, tall);
  if (!way) return null;
  const points = [eye, ...way, ...sampled([way[way.length - 1] ?? eye, aloft]).slice(1)];
  return new Flight(rounded(space, feetA ? points : points.reverse()), from, to, 'both');
}

/** The way out on foot to the nearest place from which the point in the air can be seen: under the sky, or else through an open door. */
function descent(air: Airspace, feet: Vec3, aloft: Vec3, tall: number): Vec3[] | null {
  const { grid } = air.space, seen = ([x, y, z]: Vec3): boolean => air.open([x, y + tall, z], aloft), out = grid.seek(feet, (p) => !air.indoors(p) && seen(p)) ?? grid.seek(feet, seen);
  return out && onFoot(air.space, feet, out, tall, tall);
}

/** The floor someone with these eyes would stand on, or null in mid-air. */
function footing(space: WalkSpace, [x, y, z]: Vec3): Vec3 | null {
  const floor = space.floorBelow(x, z, y);
  return floor !== null && y - floor > 0.7 && y - floor < 2.4 ? space.grid.nearest([x, floor, z], 0.9) : null;
}

/** Eye points every few steps along the way on foot, following floors and stairs. */
function onFoot(space: WalkSpace, from: Vec3, to: Vec3, tall0: number, tall1: number): Vec3[] | null {
  const path = space.path(from, to), end = path?.[path.length - 1];
  if (!path || !end || Math.hypot(end[0] - to[0], end[2] - to[2]) > 0.6 || Math.abs(end[1] - to[1]) > 0.5) return null;
  const out: Vec3[] = [], total = path.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - path[i]![0], p[2] - path[i]![2]), 0) || 1;
  let y = path[0]![1], done = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!, b = path[i]!, run = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(run / PACE));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const x = a[0] + (b[0] - a[0]) * k / n, z = a[2] + (b[2] - a[2]) * k / n;
      y = space.floorAt(x, z, y) ?? space.floorAt(x, z, y, 1) ?? y;
      out.push([x, y + tall0 + (tall1 - tall0) * (done + run * k / n) / total, z]);
    }
    done += run;
  }
  return out;
}

function sampled(corners: readonly Vec3[]): Vec3[] {
  const out: Vec3[] = [corners[0]!];
  for (let i = 1; i < corners.length; i++) {
    const n = Math.max(1, Math.ceil(apart(corners[i - 1]!, corners[i]!) / PACE));
    for (let k = 1; k <= n; k++) out.push(between(corners[i - 1]!, corners[i]!, k / n));
  }
  return out;
}

/** Rounds corners and the ends of stairs by pulling each point toward the middle of its neighbors, as long as it stays clear. */
function rounded(space: WalkSpace, points: Vec3[]): Vec3[] {
  let now = points;
  for (let pass = 0; pass < 24; pass++) {
    now = now.map((p, i) => {
      const a = now[i - 1], b = now[i + 1];
      if (!a || !b) return p;
      const next = between(p, between(a, b, 0.5), 0.5);
      return space.buried(next[0], next[1], next[2], MARGIN) && !space.buried(p[0], p[1], p[2], MARGIN) ? p : next;
    });
  }
  return now;
}
