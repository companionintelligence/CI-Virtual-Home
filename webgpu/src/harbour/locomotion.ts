import type { Way } from '../navigation/Ways';
import type { Vec3 } from '../scene/geometry/MeshBuilder';

interface Walker {
  id: string;
  feet: Vec3;
  yaw: number;
  metres: number;
  /** Walking clip weight and fraction of this person's usual pace. */
  speed: number;
  walk?: { way: Way; progress: number };
}

const angle = (d: number) => Math.atan2(Math.sin(d), Math.cos(d));
const braking = 3; // m/s²
const stoppingSpeed = (distance: number) => Math.sqrt(2 * braking * Math.max(0, distance));

function turn(p: Walker, dt: number, yaw: number) {
  const change = angle(yaw - p.yaw) * (1 - Math.exp(-10 * dt));
  p.yaw += Math.max(-5 * dt, Math.min(5 * dt, change));
}

/** Come to rest without advancing the feet or restarting the walk cycle. */
export function stepTurn(p: Walker, dt: number, yaw: number) {
  if (!(dt > 0)) return;
  const seconds = Math.min(dt, 0.1);
  turn(p, seconds, yaw);
  p.speed = Math.max(0, p.speed - 4 * seconds);
}

/** Predict who will reach a crossing first, using the path rather than a
 * person's gaze. Never steer sideways off the surveyed deck or stair. */
function courtesy(p: Walker, yaw: number, others: Iterable<Walker>) {
  const x = Math.sin(yaw), z = Math.cos(yaw);
  let limit = Infinity;
  for (const q of others) {
    if (q === p || !q.walk || Math.abs(p.feet[1] - q.feet[1]) > 0.85) continue;
    const dx = q.feet[0] - p.feet[0], dz = q.feet[2] - p.feet[2];
    if (dx * dx + dz * dz > 6.25) continue;
    const ahead = dx * x + dz * z, side = dx * z - dz * x;
    const heading = q.walk.way.at(q.walk.progress).yaw + Math.PI;
    const alignment = Math.cos(heading - yaw);
    if (alignment > 0.82) {
      if (ahead > 0 && Math.abs(side) < 0.59)
        limit = Math.min(limit, stoppingSpeed(ahead - 0.65));
    } else if (alignment > -0.82) {
      // Signed distances to the intersection of the two walking directions.
      const theirs = -side / Math.sin(heading - yaw);
      const ours = ahead + alignment * theirs;
      if (ours <= 0 || theirs < -0.68 || theirs > q.walk.way.length - q.walk.progress + 0.5) continue;
      // Stable tie-break for simultaneous arrivals, independent of frame order.
      if (theirs < ours - 0.4 || (Math.abs(theirs - ours) <= 0.4 && p.id > q.id))
        limit = Math.min(limit, stoppingSpeed(ours - 0.8));
    }
    // On exactly opposing paths there is no safe lateral move available.
  }
  // Even a cyclic queue can inch forward until one person clears the crossing.
  return Math.max(0.07, limit);
}

/** Move on the measured Way. Pace is in metres per second, dt in seconds. */
export function walkStep(p: Walker, dt: number, pace: number, others: Iterable<Walker>) {
  const walk = p.walk;
  if (!walk || !(dt > 0) || !(pace > 0)) return;
  // Discard time spent in a suspended tab instead of jumping to another room.
  const seconds = Math.min(dt, 0.1);
  const { way, progress } = walk;
  const remaining = Math.max(0, way.length - progress);
  const ahead = way.at(progress + 0.16 * pace);
  const yaw = ahead.yaw + Math.PI;
  turn(p, seconds, yaw);
  // Pivot before setting off in the opposite direction. Shorten the step on
  // stairs and through tight bends while keeping each resident's own pace.
  const facing = Math.max(0, Math.cos(yaw - p.yaw));
  const speed = p.speed * pace;
  // Budget for this frame's stride as well as the stopping distance after
  // it. Otherwise braking always starts a frame late, most visible at 30 Hz.
  const half = seconds / 2;
  const arrival = Math.sqrt(Math.max(0, (braking * half) ** 2 + 2 * braking * (remaining - speed * half)));
  const target = Math.min(
    pace * facing * (ahead.stairs ? 0.72 : 1),
    Math.max(0, arrival - braking * half),
    courtesy(p, yaw, others)
  );
  const next = Math.max(speed - braking * seconds, Math.min(speed + 2.2 * seconds, target));
  const stride = Math.min(remaining, (speed + next) * half);
  p.speed = next / pace;
  p.metres += stride;
  walk.progress += stride;
  p.feet = way.at(walk.progress).at;
  if (stride >= remaining) p.walk = undefined;
}
