// A pure camera sampler. The eye stays on the centripetal Catmull-Rom the planner checks for
// clearance. One clock drives distance, heading, pitch, focus and composition. In particular,
// a short leg with a big pan can take time even when the eye hardly moves.

const DEG = Math.PI / 180;
const clamp01 = x => Math.max(0, Math.min(1, x));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const same = (a, b) => a.distanceToSquared(b) < 1e-16;

// The default 200 chords for a whole shot straddle waypoints, where the parameter speed
// of a centripetal curve changes. Give each leg its own aligned set of chords.
const STEPS = 128;
export function knotArcLengths(curve, n, closed = false) {
  if (n < 2) return [0];
  curve.arcLengthDivisions = STEPS * (closed ? n : n - 1);
  const lengths = curve.getLengths();
  return Array.from({ length: n }, (_, k) => lengths[k * STEPS]);
}

function interval(xs, x) {
  let lo = 0, hi = xs.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] <= x) lo = mid; else hi = mid;
  }
  return lo;
}

// PCHIP tangents. A loop includes the seam twice, at 0 and 1. Share the tangent there,
// even for channels whose values differ by a winding (distance and unwrapped heading).
function slopes(xs, ys, startScale = 1, endScale = 1, loop = false) {
  const last = xs.length - 1;
  const h = xs.slice(1).map((x, i) => x - xs[i]);
  const d = h.map((dt, i) => (ys[i + 1] - ys[i]) / dt);
  const join = (i, j) => {
    if (d[i] * d[j] <= 0) return 0;
    const a = 2 * h[j] + h[i], b = h[j] + 2 * h[i];
    return (a + b) / (a / d[i] + b / d[j]);
  };
  const m = new Array(last + 1);
  for (let i = 1; i < last; i++) m[i] = join(i - 1, i);
  m[0] = Math.min(3, Math.max(0, startScale)) * d[0];
  m[last] = Math.min(3, Math.max(0, endScale)) * d[last - 1];
  if (loop) m[0] = m[last] = join(last - 1, 0);
  return m;
}

function cubic(xs, ys, m) {
  return x => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs.at(-1)) return ys.at(-1);
    const i = interval(xs, x), h = xs[i + 1] - xs[i], f = (x - xs[i]) / h;
    return ys[i] + f * f * (3 - 2 * f) * (ys[i + 1] - ys[i])
      + h * f * (1 - f) * ((1 - f) * m[i] - f * m[i + 1]);
  };
}

export function monotoneCubic(xs, ys, startScale = 1, endScale = 1) {
  if (xs.length < 2) return () => ys[0] ?? 0;
  return cubic(xs, ys, slopes(xs, ys, startScale, endScale));
}

// Match angular acceleration. The quintic correction to each
// cubic has zero value and slope at both ends. The harmonic mean limits the
// influence of the sharper turn and respects holds. The V1 timing solver samples
// this same curve before accepting a turn.
export function smoothLook(xs, ys, m = slopes(xs, ys), loop = false) {
  const base = cubic(xs, ys, m), n = xs.length - 1;
  const left = [], right = [];
  for (let i = 0; i < n; i++) {
    const h = xs[i + 1] - xs[i], v = (ys[i + 1] - ys[i]) / h;
    left.push((6 * v - 4 * m[i] - 2 * m[i + 1]) / h);
    right.push((-6 * v + 2 * m[i] + 4 * m[i + 1]) / h);
  }
  const accel = xs.map((_, i) => {
    const a = right[i ? i - 1 : n - 1], b = left[i % n];
    if (!loop && (i === 0 || i === n)) return i ? a : b;
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  });
  return x => {
    const i = interval(xs, x), h = xs[i + 1] - xs[i], f = (x - xs[i]) / h;
    return base(x) + 0.5 * (h * f * (1 - f)) ** 2
      * ((1 - f) * (accel[i] - left[i]) + f * (accel[i + 1] - right[i]));
  };
}

// Timed shots and orbits drive distance. Free tours drive the curve's native centripetal
// parameter (sqrt of chord length), so the eye slows naturally in tight turns. Map in
// either direction per leg, keeping arc fraction s for the roof and lens in both cases.
// Repeated keys are literal holds, skipping Three's tiny out-and-back between them.
function eyePath(THREE, eyes, closed, byDistance) {
  const legs = eyes.length - 1;
  const curve = new THREE.CatmullRomCurve3(closed ? eyes.slice(0, -1) : eyes, closed, 'centripetal');
  const knots = [0], space = [0], maps = [];
  curve.arcLengthDivisions = legs * STEPS;
  const lengths = curve.getLengths();
  for (let k = 0; k < legs; k++) {
    const offset = lengths[k * STEPS];
    const len = same(eyes[k], eyes[k + 1]) ? 0 : lengths[(k + 1) * STEPS] - offset;
    knots.push(knots[k] + len);
    space.push(space[k] + (byDistance || !len ? len : Math.sqrt(eyes[k].distanceTo(eyes[k + 1]))));
    if (!len) continue;
    const ds = lengths.slice(k * STEPS, (k + 1) * STEPS + 1).map(d => d - offset);
    const us = ds.map((_, i) => i / STEPS);
    const [xs, ys] = byDistance ? [ds, us] : [us, ds];
    const m = slopes(xs, ys);
    // One-sided endpoint derivatives, since du/ds can jump at a knot.
    m[0] = Math.max(0, 2 * m[0] - m[1]);
    m[STEPS] = Math.max(0, 2 * m[STEPS] - m[STEPS - 1]);
    maps[k] = cubic(xs, ys, m);
  }
  const at = (k, x) => {
    if (x <= space[k]) return { u: k / legs, eye: eyes[k].clone(), distance: knots[k] };
    if (x >= space[k + 1]) return { u: (k + 1) / legs, eye: eyes[k + 1].clone(), distance: knots[k + 1] };
    const f = byDistance ? maps[k](x - space[k]) : (x - space[k]) / (space[k + 1] - space[k]);
    const u = (k + f) / legs;
    return { u, eye: curve.getPoint(u), distance: byDistance ? x : knots[k] + maps[k](f) };
  };
  return { knots, space, at };
}

// A shot's timing pins each waypoint to a fraction of the shot. A missing prefix or suffix
// means the camera holds still. An implicit closing leg needs time after the last key.
export function timingValid(shot) {
  const times = shot?.timing?.times, points = shot?.eyePoints;
  if (!Array.isArray(times) || times.length < 2 || times.length !== points?.length) return false;
  if (!times.every((t, i) => Number.isFinite(t) && (i === 0 ? t >= 0 : t > times[i - 1]))) return false;
  if (shot.closed && !same(points[0], points.at(-1))) return times.at(-1) < 1;
  return times.at(-1) <= 1;
}

// Unequal target lists are authored along the shot, too. Align by waypoint index so that
// dwelling on one subject survives. Interpolating by target travel would skip that dwell.
function alignTargets(THREE, keys, legs, closed) {
  if (keys.length === 1) return new Array(legs + 1).fill(keys[0]);
  if (keys.length === legs + 1) return keys;
  const xs = keys.map((_, i) => i / (keys.length - 1));
  const channels = ['x', 'y', 'z'].map(axis => {
    const ys = keys.map(p => p[axis]);
    return cubic(xs, ys, slopes(xs, ys, 1, 1, closed));
  });
  return Array.from({ length: legs + 1 }, (_, k) => new THREE.Vector3(...channels.map(f => f(k / legs))));
}

function directions(eyes, targets) {
  const heads = [], pitches = [], dists = [], vertical = [];
  for (let i = 0; i < eyes.length; i++) {
    const { x, y, z } = targets[i].clone().sub(eyes[i]), hz = Math.hypot(x, z);
    const yaw = hz > 1e-8 ? Math.atan2(x, z) : (heads[i - 1] ?? 0);
    heads.push(i ? heads[i - 1] + wrap(yaw - heads[i - 1]) : yaw);
    // Leave a little heading even in a top-down key. It has to survive the
    // Float32 bake or lookAt will choose an arbitrary roll at the pole.
    pitches.push(Math.atan2(y, Math.max(1e-5, hz)));
    vertical.push(hz < 1e-5);
    dists.push(Math.max(1e-4, Math.hypot(hz, y)));
  }
  return { heads, pitches, dists, vertical };
}

// Split travel cost between constant speed (length) and constant acceleration from
// rest (sqrt length). Budget about 1.5 s per key and 1.9 s/radian for a
// pan in place, then scale the whole schedule to fit. A steady orbit needs neither.
function autoTimes(knots, heads, pitches, orbit, duration) {
  const t = [0];
  const length = knots.at(-1), mean = length / (knots.length - 1), pace = length / (duration || 10);
  for (let k = 1; k < knots.length; k++) {
    const ds = knots[k] - knots[k - 1];
    const turn = Math.hypot(heads[k] - heads[k - 1], pitches[k] - pitches[k - 1]);
    const travel = (ds + Math.sqrt(ds * mean)) / 2;
    const cost = Math.hypot(travel, Math.max(3, 1.9 * pace) * turn, 1.5 * Math.max(1, pace));
    t.push(t[k - 1] + (orbit && ds ? ds : cost));
  }
  return t.map(x => x / t.at(-1));
}

export function createShotPath(THREE, shot, type = shot.type || '') {
  const closed = !!shot.closed, eyes = shot.eyePoints.slice();
  // Some tours already repeat the seam. Passing that duplicate to a closed Catmull-Rom
  // makes a spurious extra leg, with a near reversal just before the loop restarts.
  const close = closed && !same(eyes[0], eyes.at(-1));
  if (close) eyes.push(eyes[0]);
  const authored = shot.targetPoints.slice();
  if (closed && !same(authored[0], authored.at(-1))) authored.push(authored[0]);
  if (eyes.length === 1) while (eyes.length < Math.max(2, authored.length)) eyes.push(eyes[0]);
  const last = eyes.length - 1;
  const aligned = alignTargets(THREE, authored, last, closed);
  const directionsAtEyes = directions(eyes, aligned);
  const tm = timingValid(shot) ? shot.timing : null;
  const fixed = authored.every(p => same(p, authored[0]));
  // A two-point dolly has no interior tangent to ease through.
  const byDistance = !!tm || fixed || last === 1;
  const path = eyePath(THREE, eyes, closed && last > 1, byDistance);
  const { knots, space } = path, length = knots[last];
  const keys = tm ? (close ? [...tm.times, 1] : tm.times) : autoTimes(knots, directionsAtEyes.heads, directionsAtEyes.pitches, closed && fixed, shot.duration);
  const stop = !tm && (type === 'door-to-core' || type === 'sunset-timelapse');
  const start = keys[0] > 0 || stop ? 0 : tm?.startSpeed ?? 1;
  const end = keys[last] < 1 || stop ? 0 : tm?.endSpeed ?? 1;
  const loop = closed && keys[0] === 0 && keys[last] === 1 && start !== 0 && end !== 0;
  const tangent = (ys, xs = keys) => closed && !loop ? slopes(xs, ys, 0, 0) : slopes(xs, ys, start, end, loop);
  const speed = tangent(space);
  // Centripetal curves approach a cusp at a U-turn. Slow there without rounding
  // across the room or cutting through a checked doorway. An exact reversal stops.
  for (let k = loop ? 0 : 1; byDistance && k < last; k++) {
    const a = eyes[k].clone().sub(eyes[k ? k - 1 : last - 1]).normalize();
    const b = eyes[k + 1].clone().sub(eyes[k]).normalize();
    // The product orbit supplies ds/dt from its ease profile.
    if (speed[k] && Number.isFinite(tm?.rates?.[k])) speed[k] = tm.rates[k] * length;
    speed[k] *= clamp01((1 + a.dot(b)) / 1.5);
  }
  if (loop) speed[last] = speed[0];
  const progressAt = cubic(keys, space, speed);

  // More look keys than eye keys: keep every pan, sampling the eye on its
  // original path. Inserting positions into the Catmull-Rom would move it.
  const dense = !fixed && authored.length > eyes.length;
  const targets = dense ? authored : aligned;
  const times = dense ? authored.map((_, i) => {
    const x = i * last / (authored.length - 1), k = Math.floor(x);
    return k === last ? keys[last] : keys[k] + (keys[k + 1] - keys[k]) * (x - k);
  }) : keys;
  const { heads, pitches, dists, vertical } = dense
    ? directions(times.map(t => path.at(interval(keys, t), progressAt(t)).eye), targets)
    : directionsAtEyes;
  const mh = tangent(heads, times), mp = tangent(pitches, times), md = tangent(dists, times);
  // Only authored pairs can declare a lock. Interpolating an uneven target list
  // can put two synthetic keys on the same point just as the eye passes it.
  const paired = fixed || authored.length === eyes.length;
  const locked = targets.slice(1).map((g, k) => paired && same(g, targets[k])
    && !vertical[k] && !vertical[k + 1] && Math.abs(heads[k + 1] - heads[k]) < Math.PI - 1e-6);

  // At a fixed-subject run the eye itself turns the view. Match that derivative on
  // the adjoining pan, for all three polar coordinates, so the lock has no snap.
  for (let k = loop ? 0 : 1; paired && k < last; k++) {
    const prev = k ? k - 1 : last - 1;
    if (locked[prev] === locked[k]) continue;
    const leg = locked[k] ? k : prev;
    const dir = locked[k] ? 1 : -1, delta = dir * (space[leg + 1] - space[leg]) * 1e-5;
    if (!delta || !speed[k]) { mh[k] = mp[k] = md[k] = 0; continue; }
    const e = path.at(leg, space[dir > 0 ? leg : leg + 1] + delta).eye;
    const v = targets[k].clone().sub(e), rate = speed[k] / delta;
    mh[k] = wrap(Math.atan2(v.x, v.z) - heads[k]) * rate;
    mp[k] = (Math.atan2(v.y, Math.hypot(v.x, v.z)) - pitches[k]) * rate;
    md[k] = (v.length() - dists[k]) * rate;
  }
  if (loop && paired) for (const m of [mh, mp, md]) m[last] = m[0];
  // Older explicit timings budgeted for the cubic's lower peak turn rate.
  const pan = tm && !tm.smoothLook ? cubic : smoothLook;
  const headAt = pan(times, heads, mh, loop), pitchAt = pan(times, pitches, mp, loop), distAt = cubic(times, dists, md);
  const c = shot.compose;
  const weights = c?.weights && eyes.map((_, i) => c.weights[closed && i === last ? 0 : i] ?? 0);
  const weightAt = weights ? smoothLook(keys, weights, tangent(weights), loop) : () => 1;
  return {
    length, knots: knots.slice(0, shot.eyePoints.length),
    frameAt(t, aspect = 16 / 9) {
      const tt = Math.min(keys[last], Math.max(keys[0], t)), k = interval(keys, tt);
      const { u, eye: e, distance } = path.at(k, progressAt(tt));
      const s = length ? clamp01(distance / length) : 0;
      let g;
      // Keep the authored coordinates bit-for-bit at ordinary keys, including
      // the seam, instead of round-tripping through trigonometry.
      const j = dense ? interval(times, tt) : k;
      const key = tt === times[j] ? j : tt === times[j + 1] ? j + 1 : -1;
      if (key >= 0 && !vertical[key]) g = targets[key].clone();
      else if (locked[j]) g = targets[j].clone();
      else {
        const yaw = headAt(tt), pitch = pitchAt(tt), dist = Math.max(1e-4, distAt(tt));
        const hz = Math.cos(pitch) * dist;
        g = new THREE.Vector3(e.x + Math.sin(yaw) * hz, e.y + Math.sin(pitch) * dist, e.z + Math.cos(yaw) * hz);
      }
      if (c?.ndcX) {
        // Camera right = view × up. Turn left to place the subject on the right.
        const dx = g.x - e.x, dz = g.z - e.z;
        const shift = weightAt(tt) * c.ndcX * Math.tan((c.fov || 40) * DEG / 2) * aspect;
        g.x += dz * shift; g.z -= dx * shift;
      }
      return { s, u, eye: e, target: g, fov: shot.fov };
    }
  };
}

// Compile once when selecting a preset. Preserve the existing planner's own framing,
// lens and any additional channels, without modifying the preset.
export function createPresetSampler(THREE, preset, type = preset.type || '') {
  return preset.frameAt ? preset.frameAt.bind(preset) : createShotPath(THREE, preset, type).frameAt;
}

// Lazy so spec overrides are in place before the first sample.
export function attachFrameAt(THREE, shot) {
  let path = null;
  shot.frameAt = (t, aspect) => (path ||= createShotPath(THREE, shot)).frameAt(t, aspect);
  return shot;
}
