import type { Vec2, Vec3 } from '../geometry/MeshBuilder';
import { triangulate } from '../geometry/triangulate';
import { box, cornersOf, difference, overlapping, wound } from '../house/site/shapes';
import type { LotPlan } from '../plan';
import { lotHeight, STREET_REACH, woodland } from './lotGround';
import { OutlineField } from './outline';

/** How high the ground stands in woods, up to where the crowns of their trees close, see `woodTrees`. */
const CANOPY = 4.6, EDGE = 13;
/** How far under the ground around it the water of a pond stands. */
export const POND = 0.11;
/** Metres from the middle of the lot to where the land ends, below the horizon. */
export const LAND_REACH = 1800;

export interface LandMesh {
  positions: Float32Array; normals: Float32Array; /** Metres that were dug away, and how high the water stands in what was dug there: two numbers for every corner. */ dug: Float32Array; /** Woods, 0 to 1; the land stands as high as their lowest branches. */ wood: Float32Array;
  /** Metres to a river with natural banks, which a city keeps as a park; null without one. */ park: Float32Array | null;
  /** Triangles on the lot, and beyond it. */ lot: Uint32Array; beyond: Uint32Array;
  /** Surface of the open water, with its depth at every corner; null on dry land. */ water: { positions: Float32Array; depth: Float32Array; indices: Uint32Array } | null;
}

interface Fine { from: number; to: number; step: number }

/** Metres from the middle of the lot to where the grid ends along its street, and across it. */
const ALONG = STREET_REACH + 6, ACROSS = 150;
/** Bearings and rings of the land beyond the grid. It is laid out around the home, so that a hill has as fine an outline from there however far off it is. A city hides most of it. */
const BEARINGS = 288, RINGS = 20;

/** Grid lines along one axis: dense where the ground needs it, further and further apart with distance, exactly on every mark. */
function gridLines(half: number, base: number, reach: number, marks: readonly number[], fine: readonly Fine[]): number[] {
  const step = (t: number): number => fine.reduce((s, f) => Math.min(s, f.step + Math.max(f.from - t, 0, t - f.to) * 0.35), Math.max(base, (Math.abs(t) - half) * 0.16)), free: number[] = [0];
  for (const side of [-1, 1]) for (let t = 0; Math.abs(t) < reach;) { t += side * step(t); free.push(Math.abs(t) > reach - step(t) * 0.6 ? side * reach : t); if (Math.abs(free[free.length - 1]!) === reach) break; }
  const fixed = [...new Set(marks.map((m) => Math.round(m * 1e4) / 1e4))].filter((m) => Math.abs(m) < reach - 1);
  return [...fixed, ...free.filter((t) => Math.abs(t) === reach || !fixed.some((m) => Math.abs(m - t) < step(t) * 0.3))].sort((p, q) => p - q).filter((t, i, all) => i === 0 || t - all[i - 1]! > 1e-3);
}

const isRect = (o: readonly Vec2[]): boolean => o.length === 4 && o.every((p, i) => { const q = o[(i + 1) % 4]!; return Math.abs(p[0] - q[0]) < 1e-6 || Math.abs(p[1] - q[1]) < 1e-6; });

/** The land of a lot as a mesh. `detail` 1 is a cell of five metres on level ground. */
export function lotMesh(plan: LotPlan, detail = 1): LandMesh {
  // Nothing of the ground is left inside a cut without a bank, and along its edge it keeps its height.
  const bare = lotHeight({ ...plan, cuts: plan.cuts.filter((c) => c.bank !== 0) }), trees = woodland(plan).density, canopy = (x: number, z: number, t = trees(x, z)): number => (t > 0 ? CANOPY * Math.min(t, trees(x - EDGE, z), trees(x + EDGE, z), trees(x, z - EDGE), trees(x, z + EDGE)) : 0), height = (x: number, z: number): number => bare(x, z) + canopy(x, z), whole = lotHeight({ ...plan, cuts: [] }), base = 5 / detail, marks: [number[], number[]] = [[-plan.w / 2, plan.w / 2], [-plan.d / 2, plan.d / 2]], fine: [Fine[], Fine[]] = [[], []];
  const holes = plan.cuts.filter((c) => c.bank === 0), open = plan.cuts.filter((c) => c.water);
  for (const { outline, bank, water } of plan.cuts) {
    const r = box(outline);
    if (bank === 0) { if (isRect(outline)) { marks[0].push(r.x, r.x + r.w); marks[1].push(r.z, r.z + r.d); } continue; }
    if (!water) { const step = Math.max(0.3, Math.min(0.8, Math.min(r.w, r.d) / 9)) / detail, m = Math.max(0, bank); fine[0].push({ from: r.x - m, to: r.x + r.w + m, step }); fine[1].push({ from: r.z - m, to: r.z + r.d + m, step }); continue; }
    // The shore beside the lot: its lines across the slope lie close together, those along it need not.
    outline.forEach((p, i) => {
      const q = outline[(i + 1) % outline.length]!, long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (Math.min(Math.hypot(...p), Math.hypot(...q)) > plan.w / 2 + plan.d / 2 + 30 && water.edge !== 'wall') return;
      for (const axis of [0, 1] as const) {
        if (Math.abs(p[axis] - q[axis]) > long * 0.35) continue;
        const lo = Math.min(p[axis], q[axis]), hi = Math.max(p[axis], q[axis]), wide = Math.abs(bank);
        if (water.edge === 'wall') marks[axis].push(lo, lo - wide, lo + wide); else if (Math.abs(lo) < plan.w / 2 + plan.d / 2) fine[axis].push({ from: lo - wide, to: hi + wide, step: wide / 9 / detail });
      }
    });
  }
  const wide = plan.street === 'N' || plan.street === 'S', [reachX, reachZ] = plan.street === null ? [ACROSS, ACROSS] : wide ? [ALONG, ACROSS] : [ACROSS, ALONG], xs = gridLines(plan.w / 2, base, reachX, marks[0], fine[0]), zs = gridLines(plan.d / 2, base, reachZ, marks[1], fine[1]), n = xs.length, points: Vec2[] = [];
  for (const z of zs) for (const x of xs) points.push([x, z]);
  const lot: number[] = [], beyond: number[] = [], near = { x: -plan.w / 2, z: -plan.d / 2, w: plan.w, d: plan.d };
  /** The same triangles again, but for cells that were cut: open water may lie over them. */
  const sheets: number[] = [];
  const bounds = holes.map((h) => ({ outline: wound(h.outline), r: box(h.outline), square: isRect(h.outline) }));
  for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < n; i++) {
    const x0 = xs[i]!, x1 = xs[i + 1]!, z0 = zs[j]!, z1 = zs[j + 1]!, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cell = { x: x0, z: z0, w: x1 - x0, d: z1 - z0 }, into = cx > near.x && cx < near.x + near.w && cz > near.z && cz < near.z + near.d ? lot : beyond;
    const meets = bounds.filter(({ r }) => overlapping(r, cell, -0.004));
    if (meets.some(({ r, square }) => square && cx > r.x && cx < r.x + r.w && cz > r.z && cz < r.z + r.d)) continue;
    const cutters = meets.filter((m) => !m.square).map((m) => m.outline);
    if (cutters.length === 0) { const a = j * n + i, b = a + n; into.push(a, b, a + 1, a + 1, b, b + 1); sheets.push(a, b, a + 1, a + 1, b, b + 1); continue; }
    for (const region of difference(cornersOf(cell), cutters)) {
      const first = points.length;
      points.push(...region.outline, ...region.holes.flat());
      // Corners run counter-clockwise in x and z, which seen from above is clockwise.
      for (const [a, b, c] of triangulate(region.outline, region.holes)) into.push(first + a, first + c, first + b);
    }
  }
  // Around the grid lie rings, square at first and round in the end.
  const m = zs.length, edge = [...Array.from({ length: m - 1 }, (_, j) => j * n + n - 1), ...Array.from({ length: n - 1 }, (_, i) => m * n - 1 - i), ...Array.from({ length: m - 1 }, (_, j) => (m - 1 - j) * n), ...Array.from({ length: n - 1 }, (_, i) => i)];
  const fineness = detail * (plan.context === 'city' ? 0.6 : 1), bearings = Math.max(48, Math.round(BEARINGS * fineness)), rings = Math.max(8, Math.round(RINGS * fineness)), rim = LAND_REACH / Math.cos(Math.PI / bearings), first = points.length, from = Math.atan2(points[edge[0]!]![1], points[edge[0]!]![0]);
  for (let r = 1; r <= rings; r++) for (let k = 0; k < bearings; k++) { const a = from + (k + 0.5) / bearings * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), square = Math.min(reachX / Math.max(1e-9, Math.abs(c)), reachZ / Math.max(1e-9, Math.abs(s))), far = square * (rim / square) ** (r / rings); points.push([c * far, s * far]); }
  const turnOf = (k: number): number => { const a = Math.atan2(points[k]![1], points[k]![0]) - from; return a < -1e-9 ? a + 2 * Math.PI : a; }, laid: number[] = [];
  for (let i = 0, k = 0; i < edge.length || k < bearings;) {
    const here = edge[i % edge.length]!, out = first + k % bearings, nextIn = i < edge.length ? (i + 1 === edge.length ? 2 * Math.PI : turnOf(edge[i + 1]!)) : Infinity, nextOut = k < bearings ? (k + 1.5) / bearings * 2 * Math.PI : Infinity;
    if (nextIn <= nextOut) { laid.push(here, edge[(i + 1) % edge.length]!, out); i++; } else { laid.push(out, here, first + (k + 1) % bearings); k++; }
  }
  for (let r = 0; r + 1 < rings; r++) for (let k = 0; k < bearings; k++) { const a = first + r * bearings + k, b = first + r * bearings + (k + 1) % bearings; laid.push(a, b, a + bearings, a + bearings, b, b + bearings); }
  for (const list of [beyond, sheets]) for (const k of laid) list.push(k);
  const count = points.length, positions = new Float32Array(count * 3), normals = new Float32Array(count * 3), dug = new Float32Array(count * 2), wood = new Float32Array(count), heights = new Float32Array(count);
  // Beside a pond the ground takes its level already, or the shoreline would lean where the two meet.
  const seas = lotHeight({ ...plan, cuts: open }), ponds = plan.cuts.filter((c) => c.bank !== 0 && !c.water).map((c) => { const { x, z, w, d } = box(c.outline); return { x0: x - 3, x1: x + w + 3, z0: z - 3, z1: z + d + 3 }; });
  const pondLevel = plan.grade - POND, levelAt = (x: number, z: number, y: number): number => (open.length === 0 || (ponds.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) && (y < seas(x, z) - 1e-3 || seas(x, z) > pondLevel)) ? pondLevel : open[0]!.water!.level);
  /** The gentler of two slopes, so that the ground beside an edge keeps its own light. */
  const gentle = (p: number, q: number): number => (p * q <= 0 ? 0 : Math.abs(p) < Math.abs(q) ? p : q), stand = (i: number, sx: number, sz: number): void => { const l = Math.hypot(sx, 1, sz); normals.set([-sx / l, 1 / l, -sz / l], i * 3); };
  points.forEach(([x, z], i) => {
    const t = trees(x, z), over = canopy(x, z, t), y = bare(x, z) + over;
    positions.set([x, y, z], i * 3); wood[i] = t; heights[i] = y;
    dug.set([whole(x, z) - y + over, levelAt(x, z, y - over)], i * 2);
    if (i >= first && i < count - bearings) return;
    const e = 0.2 + Math.max(0, Math.hypot(x, z) - 60) * 0.03;
    stand(i, gentle((height(x + e, z) - y) / e, (y - height(x - e, z)) / e), gentle((height(x, z + e) - y) / e, (y - height(x, z - e)) / e));
  });
  // Farther out its neighbours tell how the land lies.
  for (let i = first; i < count - bearings; i++) {
    const k = (i - first) % bearings, ring = i - k, at = (v: number): Vec3 => [positions[v * 3]!, heights[v]!, positions[v * 3 + 2]!], a = at(ring + (k + 1) % bearings), b = at(ring + (k + bearings - 1) % bearings), c = at(i + bearings), d = at(i >= first + bearings ? i - bearings : i);
    const [ux, uy, uz, vx, vy, vz] = [a[0] - b[0], a[1] - b[1], a[2] - b[2], c[0] - d[0], c[1] - d[1], c[2] - d[2]], det = ux * vz - uz * vx;
    stand(i, (uy * vz - uz * vy) / det, (ux * vy - uy * vx) / det);
  }
  const banks = plan.context === 'city' ? open.filter((c) => c.water!.edge === 'bank') : [], sides = banks.map((c) => new OutlineField(c.outline, 60)), park = banks.length > 0 ? Float32Array.from(points, ([x, z]) => Math.max(-60, Math.min(60, ...sides.map((o) => o.at(x, z))))) : null;
  return { positions, normals, dug, wood, park, lot: new Uint32Array(lot), beyond: new Uint32Array(beyond), water: open.length > 0 ? waterMesh() : null };

  /** Every triangle that reaches under the water's level, as a level sheet; the ground itself draws the shoreline. */
  function waterMesh(): LandMesh['water'] {
    const level = open[0]!.water!.level, index = new Map<number, number>(), at: number[] = [], depth: number[] = [], indices: number[] = [], within = new Map<number, boolean>(), waters = open.map((c) => new OutlineField(c.outline, 0.5));
    const corner = (k: number): number => { let v = index.get(k); if (v === undefined) { v = at.length / 3; index.set(k, v); at.push(positions[k * 3]!, level, positions[k * 3 + 2]!); depth.push(level - heights[k]!); } return v; };
    const wet = (k: number): boolean => { let is = within.get(k); if (is === undefined) within.set(k, is = waters.some((o) => o.at(positions[k * 3]!, positions[k * 3 + 2]!) < 0.5)); return is; };
    for (let t = 0; t < sheets.length; t += 3) {
      const three = [sheets[t]!, sheets[t + 1]!, sheets[t + 2]!];
      if (three.some((k) => heights[k]! <= level) && three.some(wet)) indices.push(...three.map(corner));
    }
    return { positions: new Float32Array(at), depth: new Float32Array(depth), indices: new Uint32Array(indices) };
  }
}
