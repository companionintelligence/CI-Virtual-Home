import { MeshBuilder } from '../../src/scene/geometry/MeshBuilder';
import { createHouse, type House } from '../../src/scene/house/context';
import { buildFacade } from '../../src/scene/house/facade';
import { buildFeatures } from '../../src/scene/house/features';
import { fitToMetric } from '../../src/scene/house/metric';
import { buildRoofs } from '../../src/scene/house/roofs';
import { buildShell } from '../../src/scene/house/shell';
import { buildStairs } from '../../src/scene/house/stairs';
import type { HouseSpec } from '../../src/scene/house/types';

type Vec3 = [number, number, number];
/** A place where one looks at the back of something, which is not drawn, and sees what lies behind it. */
export interface Hole { at: Vec3; /** Square metres of it in the view that shows most. */ size: number; /** Metres to what is seen instead. */ gap: number; eye: Vec3; from: string }

const CLEAR = new Set(['glass', 'frosted', 'mist', 'shade', 'lens', 'flame', 'pool', 'milky']);
/** Views from outside: how steeply they look down, or up from where a visitor stands, and from how many sides. */
const RINGS = [[4, 16], [22, 12], [48, 8], [89.9, 1], [-32, 5], [-62, 3]] as const;
/** How high a visitor's eyes are, and how close to a storey's lines they come. */
const EYES = 1.62, NEAR = 0.5;
/** Metres between the points looked at from outside, first roughly and then closely around what is open. */
const STEP = 0.06, FINE = 0.01, REACH = 0.3;
/** Radians between the ways one looks from inside, first roughly and then closely, and how many of the latter to each side. */
const ROUGH = 2.6 * Math.PI / 180, CLOSE = 0.3 * Math.PI / 180, AROUND = 5;
/** Metres between the places one looks from. */
const PACE = 3;
/** What is smaller, or has something right behind it, nobody sees. */
const LEAST = 0.009, BEHIND = 0.25;
/** Places tried for a cut through the triangles along each axis. */
const BINS = 10;

export class Triangles {
  /** One corner of each triangle and the two edges from it, near ones together. */
  readonly shape: Float32Array;
  /** 0: drawn from its front only, 1: from both sides, 2: seen through. */
  readonly kind: Uint8Array;
  readonly count: number;
  private readonly boxes: Float32Array;
  private readonly links: Int32Array;
  private readonly bins = new Float64Array(BINS * 6);
  private readonly held = new Uint32Array(BINS);
  private readonly costs = new Float64Array(BINS);
  private nodes = 1;

  constructor(house: House) {
    const batches = [...house.b.batches.values()], count = this.count = batches.reduce((sum, b) => sum + b.indexCount / 3, 0), corners = new Float32Array(count * 9), kinds = new Uint8Array(count);
    let t = 0;
    for (const { positions, indices, indexCount, kind } of batches) for (let i = 0; i < indexCount; i += 3, t++) {
      kinds[t] = CLEAR.has(kind) ? 2 : kind === 'thin' ? 1 : 0;
      for (let k = 0; k < 9; k++) corners[t * 9 + k] = positions[indices[i + (k / 3 | 0)]! * 3 + k % 3]!;
    }
    const order = Uint32Array.from({ length: count }, (_, i) => i), room = Math.max(1, count);
    this.boxes = new Float32Array(room * 12); this.links = new Int32Array(room * 4);
    this.split(corners, order, 0, 0, count);
    this.shape = new Float32Array(count * 9); this.kind = new Uint8Array(count);
    order.forEach((from, to) => { this.kind[to] = kinds[from]!; for (let k = 0; k < 9; k++) this.shape[to * 9 + k] = corners[from * 9 + k]! - (k < 3 ? 0 : corners[from * 9 + k % 3]!); });
  }

  /** Cuts a node in two where rays have least to do: small boxes, few triangles in the larger one. */
  private split(corners: Float32Array, order: Uint32Array, node: number, from: number, to: number): void {
    const { boxes, links, bins, held, costs } = this, lo = [0, 0, 0], hi = [0, 0, 0], middle = (t: number, c: number): number => corners[t * 9 + c]! + corners[t * 9 + 3 + c]! + corners[t * 9 + 6 + c]!;
    const clear = (box: Float64Array, n: number): void => { for (let i = 0; i < n * 6; i += 6) { box[i] = box[i + 1] = box[i + 2] = Infinity; box[i + 3] = box[i + 4] = box[i + 5] = -Infinity; } };
    const grow = (o: number, t: number): void => { for (let k = t * 9, e = k + 9; k < e; k += 3) for (let c = 0; c < 3; c++) { const v = corners[k + c]!; if (v < bins[o + c]!) bins[o + c] = v; if (v > bins[o + 3 + c]!) bins[o + 3 + c] = v; } };
    for (let c = 0; c < 3; c++) { lo[c] = Infinity; hi[c] = -Infinity; for (let i = from; i < to; i++) { const m = middle(order[i]!, c); if (m < lo[c]!) lo[c] = m; if (m > hi[c]!) hi[c] = m; } }
    clear(bins, 1);
    for (let i = from; i < to; i++) grow(0, order[i]!);
    for (let c = 0; c < 6; c++) boxes[node * 6 + c] = bins[c]!;
    let least = Infinity, axis = -1, bin = 0;
    for (let c = 0; c < 3 && to - from > 3; c++) {
      const wide = (hi[c]! - lo[c]!) / BINS, sum = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], join = (k: number): number => { for (let e = 0; e < 3; e++) { sum[e] = Math.min(sum[e]!, bins[k * 6 + e]!); sum[e + 3] = Math.max(sum[e + 3]!, bins[k * 6 + 3 + e]!); } const x = sum[3]! - sum[0]!, y = sum[4]! - sum[1]!, z = sum[5]! - sum[2]!; return x < 0 ? 0 : x * y + y * z + z * x; };
      if (wide < 1e-6) continue;
      clear(bins, BINS); held.fill(0);
      for (let i = from; i < to; i++) { const t = order[i]!, k = Math.min(BINS - 1, Math.floor((middle(t, c) - lo[c]!) / wide)); held[k]!++; grow(k * 6, t); }
      for (let k = 0, n = 0; k < BINS - 1; k++) costs[k] = join(k) * (n += held[k]!);
      sum.fill(Infinity, 0, 3); sum.fill(-Infinity, 3);
      for (let k = BINS - 1, n = 0; k > 0; k--) { const cost = join(k) * (n += held[k]!) + costs[k - 1]!; if (cost < least && n > 0 && n < to - from) { least = cost; axis = c; bin = k; } }
    }
    let cut = from;
    if (axis >= 0) for (let i = from, wide = (hi[axis]! - lo[axis]!) / BINS; i < to; i++) { const t = order[i]!; if (Math.min(BINS - 1, Math.floor((middle(t, axis) - lo[axis]!) / wide)) < bin) { order[i] = order[cut]!; order[cut++] = t; } }
    if (cut === from || cut === to) { links[node * 2] = from; links[node * 2 + 1] = to - from; return; }
    const child = this.nodes; this.nodes += 2; links[node * 2] = child; links[node * 2 + 1] = 0;
    this.split(corners, order, child, from, cut); this.split(corners, order, child + 1, cut, to);
  }

  /** Metres along a ray to the first thing drawn, and to the first undrawn back or pane where that comes sooner. */
  readonly met = { front: 0, back: 0, pane: 0 };
  private readonly stack = new Int32Array(128);
  private readonly starts = new Float64Array(128);
  cast(x: number, y: number, z: number, dx: number, dy: number, dz: number): void {
    const { boxes, shape, links, kind, stack, starts, met } = this, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    const enters = (node: number): number => {
      const o = node * 6, x0 = (boxes[o]! - x) * ix, x1 = (boxes[o + 3]! - x) * ix, y0 = (boxes[o + 1]! - y) * iy, y1 = (boxes[o + 4]! - y) * iy, z0 = (boxes[o + 2]! - z) * iz, z1 = (boxes[o + 5]! - z) * iz, near = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), 0);
      return near <= Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)) ? near : Infinity;
    };
    let top = 1, best = Infinity, back = Infinity, pane = Infinity;
    stack[0] = 0; starts[0] = enters(0);
    while (top > 0) {
      if (starts[--top]! >= best) continue;
      const node = stack[top]!, first = links[node * 2]!, count = links[node * 2 + 1]!;
      if (count === 0) {
        // The nearer half comes last, to be looked at first.
        const a = enters(first), c = enters(first + 1), swap = a < c;
        stack[top] = swap ? first + 1 : first; starts[top++] = swap ? c : a; stack[top] = swap ? first : first + 1; starts[top++] = swap ? a : c;
        continue;
      }
      for (let t = first; t < first + count; t++) {
        const c = t * 9, ax = shape[c + 3]!, ay = shape[c + 4]!, az = shape[c + 5]!, bx = shape[c + 6]!, by = shape[c + 7]!, bz = shape[c + 8]!, hx = dy * bz - dz * by, hy = dz * bx - dx * bz, hz = dx * by - dy * bx, det = ax * hx + ay * hy + az * hz;
        if (det < 1e-12 && det > -1e-12) continue;
        const sx = x - shape[c]!, sy = y - shape[c + 1]!, sz = z - shape[c + 2]!, u = (sx * hx + sy * hy + sz * hz) / det;
        if (u < 0 || u > 1) continue;
        const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = (dx * qx + dy * qy + dz * qz) / det;
        if (v < 0 || u + v > 1) continue;
        const d = (bx * qx + by * qy + bz * qz) / det;
        if (d < 0.03 || d > best) continue;
        if (kind[t] === 2) pane = Math.min(pane, d); else if (kind[t] === 0 && det < 0) back = Math.min(back, d); else best = d;
      }
    }
    met.front = best; met.back = back < best ? back : Infinity; met.pane = pane < best ? pane : Infinity;
  }
}

/** The building alone: no garden, no furniture. */
export function shellOf(spec: HouseSpec): House {
  const house = createHouse(fitToMetric(spec), new MeshBuilder(0.5));
  for (const build of [buildShell, buildStairs, buildFacade, buildRoofs, buildFeatures]) build(house);
  return house;
}
/** Looks at a building from all around and from within every room, and lists where it is open. */
export function holesOf(house: House): Hole[] {
  const solid = new Triangles(house), found: Hole[] = [], add = (hole: Hole): void => { const same = found.find((h) => Math.hypot(h.at[0] - hole.at[0], h.at[1] - hole.at[1], h.at[2] - hole.at[2]) < 0.6); if (!same) found.push(hole); else if (hole.size > same.size) Object.assign(same, hole); };
  for (const [lift, turns] of RINGS) for (let turn = 0; turn < turns; turn++) fromOutside(solid, house, lift, (turn + 0.37) / turns * 360, add);
  for (const room of house.zones) if (room.indoor) {
    const { min: [x0, y0, z0], max: [x1, , z1] } = room.box, nx = Math.max(1, Math.round((x1 - x0) / PACE)), nz = Math.max(1, Math.round((z1 - z0) / PACE));
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) fromInside(solid, [x0 + (x1 - x0) * (i + 0.5) / nx + 0.013, y0 + 1.62, z0 + (z1 - z0) * (k + 0.5) / nz + 0.017], room.name, add);
  }
  return found.sort((a, b) => b.size - a.size);
}

/** Draws the depths of fronts, backs and panes from far away, and looks closely wherever a back comes first. */
function fromOutside(solid: Triangles, { grade, levels, land, landAt }: House, lift: number, turn: number, add: (hole: Hole) => void): void {
  const { shape, kind, count, met } = solid, e = lift * Math.PI / 180, a = turn * Math.PI / 180, d: Vec3 = [-Math.cos(e) * Math.sin(a), -Math.sin(e), -Math.cos(e) * Math.cos(a)], r: Vec3 = [Math.cos(a), 0, -Math.sin(a)], up: Vec3 = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)], flat = new Float32Array(count * 9);
  let ulo = Infinity, uhi = -Infinity, vlo = Infinity, vhi = -Infinity;
  for (let t = 0; t < count * 9; t += 9) {
    const px = shape[t]!, py = shape[t + 1]!, pz = shape[t + 2]!;
    for (let k = 0; k < 9; k += 3) {
      const x = k > 0 ? px + shape[t + k]! : px, y = k > 0 ? py + shape[t + k + 1]! : py, z = k > 0 ? pz + shape[t + k + 2]! : pz, u = (x * r[0] + z * r[2]) / STEP, v = (x * up[0] + y * up[1] + z * up[2]) / STEP;
      flat[t + k] = u; flat[t + k + 1] = v; flat[t + k + 2] = x * d[0] + y * d[1] + z * d[2];
      if (u < ulo) ulo = u; if (u > uhi) uhi = u; if (v < vlo) vlo = v; if (v > vhi) vhi = v;
    }
  }
  const u0 = Math.floor(ulo) - 1, v0 = Math.floor(vlo) - 1, w = Math.ceil(uhi) - u0 + 1, h = Math.ceil(vhi) - v0 + 1, front = new Float32Array(w * h), back = new Float32Array(w * h).fill(Infinity), pane = new Float32Array(w * h).fill(Infinity), place = (u: number, v: number, t: number): Vec3 => [r[0] * u + up[0] * v + d[0] * t, up[1] * v + d[1] * t, r[2] * u + up[2] * v + d[2] * t], ground = (v: number): number => (lift < 0 ? Infinity : (v * up[1] - grade) / -d[1]), begins = (v: number): number => (lift < 0 ? (grade + EYES - v * up[1]) / d[1] + 0.03 : -Infinity);
  /** Where one begins to look up: at the height of a visitor's eyes over the ground there, which on a slope is not that of the lot. */
  const starts = (u: number, v: number): number => {
    let t = begins(v);
    if (lift > 0 || !land) return t;
    for (let i = 0; i < 6; i++) { const [x, y, z] = place(u, v, t), up = landAt(x, z) + EYES - y; if (Math.abs(up) < 0.02) return t; t += up / d[1]; }
    const [x, y, z] = place(u, v, t);
    return y > landAt(x, z) + 1 ? t : Infinity;
  };
  // Worked out for every fourth point, as the ground is even enough.
  const COARSE = 4, across = Math.ceil(w / COARSE), eyes = lift < 0 && land ? Float32Array.from({ length: across * Math.ceil(h / COARSE) }, (_, i) => starts((u0 + (i % across + 0.5) * COARSE) * STEP, (v0 + (Math.floor(i / across) + 0.5) * COARSE) * STEP)) : null, startOf = (i: number, j: number): number => (eyes ? eyes[Math.floor(j / COARSE) * across + Math.floor(i / COARSE)]! : begins((v0 + j + 0.5) * STEP));
  // The ground ends every view.
  for (let j = 0; j < h; j++) front.fill(ground((v0 + j + 0.5) * STEP), j * w, (j + 1) * w);
  for (let t = 0; t < count; t++) {
    const o = t * 9, ax = flat[o]! - u0 - 0.5, ay = flat[o + 1]! - v0 - 0.5, bx = flat[o + 3]! - u0 - 0.5, by = flat[o + 4]! - v0 - 0.5, cx = flat[o + 6]! - u0 - 0.5, cy = flat[o + 7]! - v0 - 0.5, i0 = Math.ceil(Math.min(ax, bx, cx) - 1e-5), i1 = Math.floor(Math.max(ax, bx, cx) + 1e-5), j0 = Math.ceil(Math.min(ay, by, cy) - 1e-5), j1 = Math.floor(Math.max(ay, by, cy) + 1e-5), area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (i1 < i0 || j1 < j0 || Math.abs(area) < 1e-7) continue;
    const into = kind[t] === 2 ? pane : kind[t] === 0 && area < 0 ? back : front, ta = flat[o + 2]!, tb = flat[o + 5]! - ta, tc = flat[o + 8]! - ta;
    // Along a row the shares of the second and third corner, and with them the depth, change evenly.
    const pi = (cy - ay) / area, pj = (ax - cx) / area, p0 = (ay * cx - ax * cy) / area, qi = (ay - by) / area, qj = (bx - ax) / area, q0 = (ax * by - ay * bx) / area, slope = pi * tb + qi * tc;
    for (let j = j0; j <= j1; j++) {
      const p = p0 + pj * j, q = q0 + qj * j, least = begins((v0 + j + 0.5) * STEP);
      let from = i0, to = i1;
      for (let side = 0; side < 3; side++) { const at = side === 0 ? p : side === 1 ? q : 1 - p - q, by1 = side === 0 ? pi : side === 1 ? qi : -pi - qi; if (by1 > 1e-12) from = Math.max(from, Math.ceil((-1e-5 - at) / by1)); else if (by1 < -1e-12) to = Math.min(to, Math.floor((-1e-5 - at) / by1)); else if (at < -1e-5) to = -1; }
      for (let i = from, far = ta + p * tb + q * tc + from * slope, at = j * w + from; i <= to; i++, at++, far += slope) if (far < into[at]! && far > (eyes ? startOf(i, j) : least)) into[at] = far;
    }
  }
  // Whoever looks up stands beside the building.
  const plans = lift < 0 ? levels.flatMap((l) => l.spec.footprint) : [], beside = (u: number, v: number, from: number): boolean => { const [x, , z] = place(u, v, from); return Number.isFinite(from) && !plans.some((r) => x > r.x - NEAR && x < r.x + r.w + NEAR && z > r.z - NEAR && z < r.z + r.d + NEAR); };
  const open = (i: number): boolean => front[i]! - back[i]! > 0.04 && back[i]! < pane[i]! && (lift > 0 || beside((u0 + i % w + 0.5) * STEP, (v0 + (i / w | 0) + 0.5) * STEP, startOf(i % w, i / w | 0))), done = new Uint8Array(w * h), stack: number[] = [];
  for (let i = 0; i < w * h; i++) {
    if (done[i] || !open(i)) continue;
    let n = 0, gap = 0, u = 0, v = 0, t = 0;
    done[i] = 1; stack.push(i);
    while (stack.length > 0) {
      const at = stack.pop()!;
      n++; gap += Math.min(30, front[at]! - back[at]!); u += at % w; v += at / w | 0; t += back[at]!;
      for (const next of [at + 1, at - 1, at + w, at - w]) if (next >= 0 && next < w * h && !done[next] && open(next) && Math.abs(back[next]! - back[at]!) < 0.6) { done[next] = 1; stack.push(next); }
    }
    if (n < 2 || gap / n < BEHIND) continue;
    // Its true size: a narrow strip fills much less than the squares it was found in.
    const cu = (u0 + u / n + 0.5) * STEP, cv = (v0 + v / n + 0.5) * STEP, start = lift < 0 ? starts(cu, cv) : t / n - 4, reach = t / n - start, sum: Vec3 = [0, 0, 0];
    if (lift < 0 && (!Number.isFinite(start) || buried(solid, place(cu, cv, start)))) continue;
    let size = 0, wide = 0;
    for (let x = -REACH; x <= REACH; x += FINE) for (let y = -REACH; y <= REACH; y += FINE) {
      const eye = place(cu + x, cv + y, start);
      solid.cast(...eye, ...d);
      const far = Math.min(met.front, ground(cv + y) - start);
      if (!(met.back < met.pane && far - met.back > 0.04 && Math.abs(met.back - reach) < 0.6)) continue;
      size += FINE * FINE; wide += Math.min(30, far - met.back) * FINE * FINE;
      for (let k = 0; k < 3; k++) sum[k]! += (eye[k]! + d[k]! * met.back) * FINE * FINE;
    }
    if (size >= LEAST && wide / size >= BEHIND) add({ at: sum.map((s) => s / size) as Vec3, size, gap: wide / size, eye: place(cu, cv, lift < 0 ? start : start - 5), from: lift < 0 ? `beside it, looking ${-lift} degrees up` : `outside, ${lift} degrees up` });
  }
}

/** Whether an eye is in the middle of a wall or a chimney, where it sees the insides of things. */
function buried(solid: Triangles, eye: Vec3): boolean {
  let within = 0;
  for (let i = 0; i < 60; i++) { const y = 1 - 2 * (i + 0.5) / 60, c = Math.sqrt(1 - y * y), turn = i * 2.399963; solid.cast(...eye, c * Math.sin(turn), y, c * Math.cos(turn)); if (solid.met.back < 0.5 || solid.met.front < 0.2) within++; }
  return within > 4;
}

/** Looks all around from one point, and closely wherever a back comes first. */
function fromInside(solid: Triangles, eye: Vec3, from: string, add: (hole: Hole) => void): void {
  const { met } = solid, look = (turn: number, lift: number): Vec3 => { const c = Math.cos(lift), d: Vec3 = [c * Math.sin(turn), Math.sin(lift), c * Math.cos(turn)]; solid.cast(...eye, ...d); return d; }, open = (): boolean => met.back < met.pane && met.back > 0.25 && met.front - met.back > 0.04;
  if (buried(solid, eye)) return;
  const seen: Vec3[] = [];
  for (let lift = -Math.PI / 2 + ROUGH / 2; lift < Math.PI / 2; lift += ROUGH) for (let turn = 0, step = ROUGH / Math.max(0.05, Math.cos(lift)); turn < 2 * Math.PI; turn += step) {
    const d = look(turn, lift);
    if (!open()) continue;
    const at = eye.map((v, k) => v + d[k]! * met.back) as Vec3;
    if (seen.some((p) => Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]) < 0.3)) continue;
    let size = 0, gap = 0, n = 0;
    for (let i = -AROUND; i <= AROUND; i++) for (let k = -AROUND; k <= AROUND; k++) { look(turn + i * CLOSE / Math.max(0.05, Math.cos(lift)), lift + k * CLOSE); if (open()) { n++; size += (CLOSE * met.back) ** 2; gap += Math.min(30, met.front - met.back); } }
    if (size >= LEAST && gap / n >= BEHIND) { seen.push(at); add({ at, size, gap: gap / n, eye, from }); }
  }
}
