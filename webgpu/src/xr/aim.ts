import type { Site } from '../navigation/Site';
import type { Vec3 } from '../scene/geometry/MeshBuilder';

/** Metres a second, metres a second squared, seconds: a gentle throw that comes down within about ten metres. */
const THROW = 8.5, GRAVITY = 9.8, FLIGHT = 2.4, STEP = 0.05;
/** How far a teleport goes and how near is not worth one, in metres on the floor. */
const FAR = 14, NEAR = 0.5;
/** Things met no higher than this above the floor lead to the place in front of them; a wall further up leads nowhere. */
const FOOT = 1.5;

/** Where someone points to go. */
export interface Aim {
  /** The line to draw, from the hand to where it ends. */
  points: Vec3[];
  /** Where they would come to stand, or null. */
  place: Vec3 | null;
  /** What the line ends on, or null for the open sky. */
  end: Vec3 | null;
}

/**
 * Follows the way a hand points until it meets something: thrown like a ball from a controller, straight from a pinch, whose ray
 * starts at the eyes rather than along a finger. `head` is where the eyes are, because nobody points through a wall they lean into.
 */
export function aim(site: Site, head: Vec3, origin: Vec3, direction: Vec3, thrown: boolean): Aim {
  const points: Vec3[] = [origin], { air, space } = site;
  let end: Vec3 | null = null, floor = false, before = origin;
  for (let t = 0; t < FLIGHT && !end;) {
    const next = Math.min(FLIGHT, thrown ? t + STEP : FLIGHT), run = thrown ? THROW * next : FAR;
    const to: Vec3 = [origin[0] + direction[0] * run, origin[1] + direction[1] * run - (thrown ? GRAVITY / 2 * next * next : 0), origin[2] + direction[2] * run];
    const d: Vec3 = [to[0] - before[0], to[1] - before[1], to[2] - before[2]], length = Math.hypot(...d) || 1, unit: Vec3 = [d[0] / length, d[1] / length, d[2] / length];
    const hit = air.raycast(before, unit, length);
    if (hit) { end = hit.point; floor = hit.floor; if (!floor) before = [end[0] - unit[0] * 0.3, end[1] - unit[1] * 0.3, end[2] - unit[2] * 0.3]; }
    else { before = to; if (Math.hypot(to[0] - origin[0], to[2] - origin[2]) > FAR) t = FLIGHT; }
    points.push(end ?? to);
    t = Math.max(t, next);
  }
  const place = end && !blind(site, head, origin) ? stop(space, floor ? end : foot(space, before), head) : null;
  // From a wall on down to the place in front of it.
  if (place && !floor) points.push(place);
  return { points, end, place };
}

/** Whether something is between the eyes and the hand. */
export function blind({ space }: Site, head: Vec3, hand: Vec3): boolean {
  const d: Vec3 = [hand[0] - head[0], hand[1] - head[1], hand[2] - head[2]], run = Math.hypot(...d);
  return run > 0.05 && space.raycast(head, [d[0] / run, d[1] / run, d[2] / run], run) !== null;
}

/** The floor in front of a wall or a piece of furniture. */
function foot(space: Site['space'], [x, y, z]: Vec3): Vec3 | null {
  const floor = space.floorBelow(x, z, y) ?? space.relief?.at(x, z) ?? null;
  return floor === null || y - floor > FOOT ? null : [x, floor, z];
}

function stop(space: Site['space'], at: Vec3 | null, head: Vec3): Vec3 | null {
  const place = at && space.landing(at);
  return place && (Math.hypot(place[0] - head[0], place[2] - head[2]) >= NEAR || Math.abs(head[1] - place[1]) > 2.4) ? place : null;
}

/** Turning by the stick: one turn for each push to the side, not too fast after one another. */
export class SnapTurn {
  private ready = true;
  private last = -Infinity;

  /** Takes the stick, -1 to 1 each way, and the time in seconds. Returns 1 to turn left, -1 to turn right, or 0. */
  read(x: number, y: number, now: number): number {
    if (Math.abs(x) < 0.35) { this.ready = true; return 0; }
    if (!this.ready || Math.abs(x) < 0.7 || Math.abs(y) > 0.5 || now - this.last < 0.25) return 0;
    this.ready = false; this.last = now;
    return x < 0 ? 1 : -1;
  }
}
