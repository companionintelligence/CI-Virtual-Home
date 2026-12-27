import { PART, cross, unit, type Vec3 } from '../../../geometry/MeshBuilder';
import { plantOf } from '../../../foliage/species';
import { contains, type House } from '../../context';
import { WALL_IN, WALL_OUT } from '../../metric';
import type { TreeLimb } from '../../parts';
import { markOf } from '../../shell/outside';
import { OUTWARD, onWall, wallPoint, type WallRun } from '../../walls';

/** Metres between two rings of bark. */
const STEP = 0.14;
/** A limb may cross a wall at most this far from square, as the cosine. */
const SQUARE = 0.62;

/** A limb that grows through a house: bark all the way, lit by whatever it is in, with felt in the walls so that it can sway. */
export function buildTreeLimb(house: House, f: TreeLimb): void {
  const { b } = house, { y = 1.35, rise = 0.5, r = 0.2, boughs = 3, color = '#716960', felt = '#8d8676' } = f, level = house.level(f.level), what = `limb from ${f.at.join(', ')}`, random = house.random(`limb ${f.at} ${f.to}`), { part } = b;
  const dx = f.to[0] - f.at[0], dz = f.to[1] - f.at[1], long = Math.hypot(dx, dz), foot = level.floor + y;
  if (!(house.spec.site ?? []).some((i) => i.type === 'tree' && i.at && Math.hypot(i.at[0] - f.at[0], i.at[1] - f.at[1]) < 0.3)) house.problem(`${what} grows from no tree: plant one at ${f.at.join(', ')}`);
  if (long < 2) { house.problem(`${what} is too short, give it 2 m or more`); return; }
  // An oak's limb goes on in another direction wherever it has forked: straight pieces of a metre or so, with a knuckle between two of them and a little less wood behind each.
  const knuckles: { at: number; side: number; up: number; cut: number; stub: boolean }[] = [];
  for (let s = 0.75 + random() * 0.3, way = random() < 0.5 ? 1 : -1; s < long - 0.6; s += 0.85 + random() * 0.6, way = -way) knuckles.push({ at: s, side: way * (0.07 + random() * 0.12), up: (random() - 0.55) * 0.17, cut: 0.3 + random() * 2.5, stub: random() < 0.62 });
  const joints = [{ at: 0, side: 0, up: 0 }, ...knuckles, { at: long, side: 0, up: 0 }], bent = (s: number): [side: number, up: number] => { let k = 1; while (k < joints.length - 1 && joints[k]!.at < s) k++; const p = joints[k - 1]!, q = joints[k]!, t = Math.min(1, Math.max(0, (s - p.at) / (q.at - p.at))); return [p.side + (q.side - p.side) * t, p.up + (q.up - p.up) * t]; };
  const middle = (t: number): Vec3 => {
    let side = 0, lift = 0;
    // Bark rounds each corner off.
    for (let i = -2; i <= 2; i++) { const [a, c] = bent(t * long + i * 0.075); side += a / 5; lift += c / 5; }
    return [f.at[0] + dx * t - dz / long * side, foot + rise * Math.pow(t, 1.6) + lift, f.at[1] + dz * t + dx / long * side];
  };
  const thick = (t: number): number => {
    const s = t * long, lost = knuckles.reduce((sum, k) => sum + 1 / (1 + Math.exp((k.at - s) / 0.07)), 0) / Math.max(1, knuckles.length), knuckle = knuckles.reduce((sum, k) => sum + 0.19 * Math.exp(-(Math.pow((s - k.at) / 0.12, 2))), 0);
    return r * ((1 - 0.24 * t - 0.28 * lost) * (1 + knuckle) + 0.62 * Math.exp(-Math.max(0, s - 0.45) / 0.26)) * (boughs > 0 ? Math.min(1, 0.12 + (1 - t) * long / 0.9) : 1);
  };
  const roomAt = (t: number) => { const [x, h, z] = middle(t); return h < level.top + 1.4 && level.spec.footprint.some((r) => contains(r, x, z)) ? house.airAt(level.id, x, z) : null; }, zoneAt = (t: number): string => { const [x, , z] = middle(t); return roomAt(t)?.zone ?? house.yardAt(x, z); };
  const n = Math.ceil(long / STEP), cuts = [0], fine = n * 8;
  for (let i = 1; i <= fine; i++) if (zoneAt(i / fine) !== zoneAt((i - 1) / fine)) cuts.push((i - 0.5) / fine);
  cuts.push(1);
  if (!Array.from({ length: fine }, (_, i) => roomAt(i / fine)).some(Boolean)) { house.problem(`${what} misses the rooms of ${f.level}`); return; }
  const bumps = Array.from({ length: 7 }, () => ({ at: random(), a: random() * 2 * Math.PI, size: 0.1 + random() * 0.14 }));
  cuts.slice(1).forEach((to, k) => {
    const from = cuts[k]!, rows = Math.max(2, Math.round((to - from) * long / STEP)), zone = zoneAt((from + to) / 2), room = roomAt((from + to) / 2);
    if (room) for (const t of [from, (from + to) / 2, to]) { const top = middle(t)[1] + thick(t); if (top > room.ceiling - 0.05 && room.spec.ceiling?.kind !== 'vault') { house.problem(`${what} runs into the ceiling of ${room.name}`); break; } }
    b.part = PART.loose;
    b.grid(b.batch(zone, { finish: 'bark', color }), 15, rows, (u, v) => {
      const t = from + (to - from) * v, c = middle(t), ahead = middle(Math.min(1, t + 0.004)), back = middle(Math.max(0, t - 0.004)), along = unit([ahead[0] - back[0], ahead[1] - back[1], ahead[2] - back[2]]), across = unit(cross(along, [0, 1, 0])), over = cross(across, along), a = -u * 2 * Math.PI;
      // Ridges that wind round it, and the scars of twigs.
      let k = 1 + 0.045 * Math.sin(3 * a + t * long * 1.7) + 0.03 * Math.sin(5 * a - t * long * 2.6);
      for (const p of bumps) { const far = (t - p.at) * long / 0.13, turn = Math.cos(a - p.a); if (turn > 0) k += p.size * Math.pow(turn, 6) * Math.exp(-far * far); }
      // Both ends are closed: one lies in the trunk, the other in its leaves.
      const w = t < 1e-6 || t > 1 - 1e-6 ? 0 : thick(t) * k, e = [Math.cos(a) * w, Math.sin(a) * w * 1.06] as const;
      return [c[0] + across[0] * e[0] + over[0] * e[1], c[1] + across[1] * e[0] + over[1] * e[1], c[2] + across[2] * e[0] + over[2] * e[1]];
    }, { closed: true });
  });
  // What it lost: a short stump of a branch that was sawn off, with a lip of bark that has begun to close over the wood.
  for (const { at, cut, stub } of knuckles) {
    const t = at / long;
    if (!stub || cuts.some((c) => Math.abs(c - t) * long < 0.4)) continue;
    const c = middle(t), ahead = middle(Math.min(1, t + 0.01)), along = unit([ahead[0] - c[0], ahead[1] - c[1], ahead[2] - c[2]]), across = unit(cross(along, [0, 1, 0])), over = cross(across, along), w = thick(t), wide = w * (0.34 + random() * 0.16), out = w + 0.05 + random() * 0.13, zone = zoneAt(t);
    const blend = (of: (i: 0 | 1 | 2) => number): Vec3 => [of(0), of(1), of(2)], way = unit(blend((i) => across[i] * Math.cos(cut) + over[i] * Math.sin(cut) + along[i] * 0.42)), e = unit(cross(way, along)), g = cross(way, e), on = (d: number, q: number, a: number): Vec3 => blend((i) => c[i] + way[i] * d + (e[i] * Math.cos(a) + g[i] * Math.sin(a)) * q);
    b.part = PART.loose;
    b.grid(b.batch(zone, { finish: 'bark', color }), 11, 6, (u, v) => { const a = u * 2 * Math.PI, d = v < 0.84 ? w * 0.5 + (out - w * 0.5) * v / 0.84 : out - (v - 0.84) * 0.05, neck = 1 + 0.5 * Math.exp(-(d - w * 0.72) / (w * 0.22)), lip = v < 0.6 ? 0 : 0.1 * Math.sin(Math.PI * (v - 0.6) / 0.4); return on(d, wide * (v > 0.99 ? 0.8 : neck + lip) * (1 + 0.05 * Math.sin(3 * a + at)), a); }, { closed: true });
    b.cylinder(b.batch(zone, { finish: 'bark', color: '#a98f6c' }), on(out - 0.03, 0, 0), on(out - 0.007, 0, 0), wide * 0.84, { segments: b.segments(11) });
  }
  // Within the bark, which would lie in its own shade otherwise.
  for (let i = 0; i < n; i++) { const p = middle((i + 0.5) / n), w = thick((i + 0.5) / n) * 0.72, h = Math.max(STEP * 0.52, w * 0.8); if (p[1] - w < level.floor + 2.2) b.collider([p[0] - h, p[1] - w, p[2] - h], [p[0] + h, p[1] + w, p[2] + h]); }

  // Through every outside wall it crosses.
  let last = 0;
  for (const run of house.runs) {
    const { level: l, side } = run, o = OUTWARD[side], axis = o[0] !== 0 ? 0 : 2, sign = o[axis]!, plane = run.line + sign * (WALL_OUT - WALL_IN) / 2;
    for (let i = 1; i <= fine; i++) {
      const p = middle((i - 1) / fine), q = middle(i / fine);
      if ((p[axis]! - plane) * (q[axis]! - plane) > 0 || p[1] < l.floor || p[1] > l.top) continue;
      const t = (i - 0.5) / fine, u = axis === 0 ? q[2] : q[0];
      if (u < run.from - WALL_OUT || u > run.to + WALL_OUT) continue;
      const w = thick(t), square = Math.abs(q[axis]! - p[axis]!) / Math.hypot(q[0] - p[0], q[2] - p[2]);
      if (square < SQUARE) house.problem(`${what} crosses the wall at ${side} too slantwise, turn it or the wall`);
      if (u - w * 1.5 < run.from + WALL_IN || u + w * 1.5 > run.to - WALL_IN) house.problem(`${what} runs into a corner of the walls at ${side}`);
      if (house.holes.some((h) => h.run === run && Math.abs(h.at - u) < h.w / 2 + w + 0.1 && q[1] > h.sill - w - 0.1 && q[1] < h.head + w + 0.1)) house.problem(`${what} runs through an opening at ${side} ${u.toFixed(1)}`);
      sleeve(house, run, u, q[1], w * 1.12 / Math.max(square, SQUARE), f.level, felt);
      last = Math.max(last, t);
    }
  }
  b.part = part;

  // Its leaves begin well clear of the last wall.
  const first = Math.min(0.9, last + 0.85 / long);
  if (boughs > 0 && (1 - last) * long < 1.6) house.problem(`${what} ends too close behind the wall for its leaves, let it go on for 2 m`);
  for (let i = 0; i < boughs; i++) {
    const t = boughs === 1 ? 0.97 : first + (0.97 - first) * i / (boughs - 1), p = middle(t), end = i === boughs - 1, turn = end ? 0 : (i % 2 ? -1 : 1) * (38 + random() * 20), plant = plantOf('oak-bough', { x: p[0], z: p[2], y: p[1] }, random, { height: (end ? 1.05 : 0.8) * (0.9 + random() * 0.25) });
    plant.turn = Math.atan2(-dz, dx) * 180 / Math.PI + turn;
    house.plants.push(plant);
  }
}

/** Felt that closes the hole around it on both faces of a wall, and outside a ring of zinc that keeps the rain off the felt. */
function sleeve(house: House, run: WallRun, along: number, y: number, r: number, level: string, felt: string): void {
  const { b } = house, wool = { finish: 'wool', color: felt } as const, n = b.segments(28, 14), [ox, , oz] = wallPoint(run, along, y, 0.6), [ix, , iz] = wallPoint(run, along, y, -0.3), room = house.airAt(level, ix, iz), yard = house.yardAt(ox, oz);
  const ring = (out: number, facing: 'out' | 'in', build: () => void): void => onWall(b, run, along, y, out, () => b.place([0, 0, 0], 0, build, { pitch: 90 }), facing);
  b.part = markOf(house, run.side, run.line, [along - r - 0.1, along + r + 0.1], y - r - 0.1, y + r + 0.1);
  ring(WALL_OUT, 'out', () => {
    b.lathe(b.batch(yard, { finish: 'seamMetal', color: '#8f9698' }), [0, 0, 0], [[r + 0.13, -0.004], [r + 0.13, 0.012], [r + 0.075, 0.018], [r + 0.07, 0.075], [r + 0.055, 0.08], [r + 0.05, 0.02]], n);
    b.lathe(b.batch(yard, wool), [0, 0, 0], [[r + 0.056, 0.01], [r + 0.052, 0.05], [r + 0.02, 0.062], [r - 0.06, 0.04]], n);
  });
  if (room) ring(-WALL_IN, 'in', () => b.lathe(b.batch(room.zone, wool), [0, 0, 0], [[r + 0.07, -0.004], [r + 0.072, 0.03], [r + 0.045, 0.055], [r + 0.01, 0.058], [r - 0.07, 0.036]], n));
}
