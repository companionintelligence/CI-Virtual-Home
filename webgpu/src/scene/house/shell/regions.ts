import type { Brush, MeshBuilder, QuadOptions, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Rect, Side } from '../../schema/HomeSpec';

/** Flat shapes on a grid of cuts. Walls, floors and ceilings all get their outlines here, so neighbors meet along the same lines and corners. */
export interface Shape { outline: Vec2[]; holes: Vec2[][] }
export interface Patch extends Shape { key: string }
export interface Span2 { u0: number; u1: number; v0: number; v1: number }

const tidy = (v: number): number => Math.round(v * 1e5) / 1e5;
/** Sorted cuts without repeats, held between two limits, which are cuts themselves when finite. */
export function cuts(values: Iterable<number>, from = -Infinity, to = Infinity): number[] {
  const out: number[] = [];
  for (const v of [...values, from, to].filter((x) => Number.isFinite(x) && x >= from && x <= to).map(tidy).sort((a, b) => a - b)) if (out.length === 0 || v - out[out.length - 1]! > 1e-4) out.push(v);
  return out;
}

export type Test = (u: number, v: number) => boolean;
const cells = <T>(us: readonly number[], vs: readonly number[], at: (u: number, v: number) => T): T[][] => us.slice(1).map((u, i) => vs.slice(1).map((v, j) => at((us[i]! + u) / 2, (vs[j]! + v) / 2)));

const STEP: readonly (readonly [number, number])[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
interface Edge { i: number; j: number; way: number; part: number; beyond: string; used: boolean }
/**
 * Outlines, counter-clockwise, of the areas a label gives the same name, with their holes; '' stands for nothing. Areas that touch only
 * at a corner stay apart. Points in the middle of a straight side are kept where the neighbor changes, so neighbors share every corner.
 */
export function regions(us: readonly number[], vs: readonly number[], label: (u: number, v: number) => string): Patch[] {
  const grid = cells(us, vs, label), nu = us.length - 1, nv = vs.length - 1, at = (i: number, j: number): string => (i >= 0 && j >= 0 && i < nu && j < nv ? grid[i]![j]! : '');
  const part = new Map<number, number>(), patches: Patch[] = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const key = at(i, j);
    if (key === '' || part.has(i * nv + j)) continue;
    const id = patches.push({ key, outline: [], holes: [] }) - 1, queue = [[i, j] as const];
    part.set(i * nv + j, id);
    for (let cell = queue.pop(); cell; cell = queue.pop()) for (const [di, dj] of STEP) {
      const a = cell[0] + di, b = cell[1] + dj;
      if (at(a, b) === key && !part.has(a * nv + b)) { part.set(a * nv + b, id); queue.push([a, b]); }
    }
  }
  // Edges run with their own area on the left; `leaving` lists them by the corner they start from.
  const leaving = new Map<number, Edge[]>(), edges: Edge[] = [];
  const edge = (i: number, j: number, way: number, id: number, beyond: string): void => { const e = { i, j, way, part: id, beyond, used: false }, key = i * (nv + 1) + j, list = leaving.get(key); edges.push(e); if (list) list.push(e); else leaving.set(key, [e]); };
  for (const [key, id] of part) {
    const i = Math.floor(key / nv), j = key % nv, own = at(i, j);
    for (const [way, a, b, si, sj] of [[0, i, j - 1, i, j], [1, i + 1, j, i + 1, j], [2, i, j + 1, i + 1, j + 1], [3, i - 1, j, i, j + 1]] as const) if (at(a, b) !== own) edge(si, sj, way, id, at(a, b));
  }
  /** The edge that goes on from the end of another. The sharpest left turn keeps cells that touch at a corner apart. */
  const after = (e: Edge): Edge | undefined => {
    const [di, dj] = STEP[e.way]!, next = (leaving.get((e.i + di) * (nv + 1) + e.j + dj) ?? []).filter((o) => !o.used && o.part === e.part);
    return [1, 0, 3].map((t) => next.find((o) => o.way === (e.way + t) % 4)).find((o) => o !== undefined);
  };
  for (const first of edges) {
    if (first.used) continue;
    const loop: Edge[] = [];
    for (let e: Edge | undefined = first; e && !e.used; e = after(e)) { e.used = true; loop.push(e); }
    const corners = loop.filter((e, k) => { const before = loop[(k + loop.length - 1) % loop.length]!; return e.way !== before.way || e.beyond !== before.beyond; }).map((e): Vec2 => [us[e.i]!, vs[e.j]!]);
    if (corners.length < 4) continue;
    const area = corners.reduce((sum, p, k) => { const q = corners[(k + 1) % corners.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0), patch = patches[first.part]!;
    if (area > 0) patch.outline = corners; else patch.holes.push(corners);
  }
  return patches.filter((p) => p.outline.length > 0);
}
/** The same for a single area. */
export const trace = (us: readonly number[], vs: readonly number[], solid: Test): Shape[] => regions(us, vs, (u, v) => (solid(u, v) ? 'x' : ''));

/** The cells a test accepts, as few rectangles. */
export function blocks(us: readonly number[], vs: readonly number[], solid: Test): Span2[] {
  const grid = cells(us, vs, solid), out: Span2[] = [];
  let open: Span2[] = [];
  for (let j = 0; j < vs.length - 1; j++) {
    const row: Span2[] = [];
    for (let i = 0; i < us.length - 1; i++) {
      if (!grid[i]![j]) continue;
      const last = row[row.length - 1];
      if (last && last.u1 === us[i]) last.u1 = us[i + 1]!; else row.push({ u0: us[i]!, u1: us[i + 1]!, v0: vs[j]!, v1: vs[j + 1]! });
    }
    const next: Span2[] = [];
    for (const r of row) {
      const above = open.find((o) => o.u0 === r.u0 && o.u1 === r.u1 && o.v1 === r.v0);
      if (above) { above.v1 = r.v1; next.push(above); } else { out.push(r); next.push(r); }
    }
    open = next;
  }
  return out;
}

/** What is left of a rectangle once others are cut out of it. */
export function without(rect: Rect, holes: readonly Rect[]): Rect[] {
  let left: Rect[] = [rect];
  for (const h of holes) left = left.flatMap((p) => {
    const x0 = Math.max(p.x, h.x), x1 = Math.min(p.x + p.w, h.x + h.w), z0 = Math.max(p.z, h.z), z1 = Math.min(p.z + p.d, h.z + h.d);
    if (x1 - x0 < 1e-4 || z1 - z0 < 1e-4) return [p];
    return [{ x: p.x, z: p.z, w: x0 - p.x, d: p.d }, { x: x1, z: p.z, w: p.x + p.w - x1, d: p.d }, { x: x0, z: p.z, w: x1 - x0, d: z0 - p.z }, { x: x0, z: z1, w: x1 - x0, d: p.z + p.d - z1 }].filter((r) => r.w > 1e-4 && r.d > 1e-4);
  });
  return left;
}

/** A vertical face: the way it looks, and z of a N or S one, x of an E or W one. Shapes on it are [along, height]. */
export interface Plane { facing: Side; at: number }
const mirrored = (facing: Side): boolean => facing === 'N' || facing === 'E';
export const onPlane = ({ facing, at }: Plane, u: number, y: number): Vec3 => (facing === 'N' || facing === 'S' ? [u, y, at] : [at, y, u]);
export function face(b: MeshBuilder, brush: Brush, plane: Plane, shape: Shape, options: QuadOptions = {}): void {
  const place = (loop: readonly Vec2[]): Vec3[] => { const points = loop.map(([u, y]) => onPlane(plane, u, y)); return mirrored(plane.facing) ? points.reverse() : points; };
  b.polygon(brush, place(shape.outline), { ...options, holes: shape.holes.map(place) });
}
/** The same standing out of its plane, with its edges. */
export function relief(b: MeshBuilder, brush: Brush, { facing, at }: Plane, shape: Shape, out: number): void {
  const front = at + (facing === 'S' || facing === 'E' ? out : -out), way = (p: Vec3, q: Vec3): Vec3 => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  face(b, brush, { facing, at: front }, shape);
  for (const loop of [shape.outline, ...shape.holes]) loop.forEach((p, i) => {
    const next = loop[(i + 1) % loop.length]!, [from, to] = mirrored(facing) ? [next, p] : [p, next], foot = onPlane({ facing, at }, ...from);
    b.quad(brush, foot, way(foot, onPlane({ facing, at }, ...to)), way(foot, onPlane({ facing, at: front }, ...from)), { bake: false });
  });
}
/** A level surface over shapes of [x, z], seen from above or from below. */
export function level(b: MeshBuilder, brush: Brush, y: number, shape: Shape, up: boolean, options: QuadOptions = {}): void {
  const place = (loop: readonly Vec2[]): Vec3[] => { const points = loop.map(([x, z]): Vec3 => [x, y, z]); return up ? points.reverse() : points; };
  b.polygon(brush, place(shape.outline), { ...options, holes: shape.holes.map(place) });
}
