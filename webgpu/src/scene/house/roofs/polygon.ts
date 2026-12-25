import type { Vec2 } from '../../geometry/MeshBuilder';

/** A linear function of plan position: a·x + b·z + c. */
export interface Linear { a: number; b: number; c: number }
export const at = (f: Linear, x: number, z: number): number => f.a * x + f.b * z + f.c;
export const minus = (f: Linear, g: Linear, shift = 0): Linear => ({ a: f.a - g.a, b: f.b - g.b, c: f.c - g.c + shift });

/** A convex plan polygon, in the order that runs clockwise in x-right, z-down drawings turned to math axes: positive area. Edge i runs from point i to the next and carries `tags[i]`. */
export interface Convex<T> { points: Vec2[]; tags: T[] }
export interface Edge<T> { a: Vec2; b: Vec2; tag: T }
/** What is left of a convex polygon after others were cut from it: outlines with their holes, and every edge with what made it. The kept side lies left of each edge. */
export interface Region<T> { shapes: { outline: Vec2[]; holes: Vec2[][] }[]; edges: Edge<T>[] }

/** Points closer than JOIN are one corner; it is more than the length of an edge that is left out. */
const NEAR = 2e-4, STEP = 5e-4, JOIN = 4.5e-4;
const area = (r: readonly Vec2[]): number => r.reduce((sum, p, i) => { const q = r[(i + 1) % r.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

/** A rectangle from x0, z0 to x1, z1, its edges tagged N, E, S, W. */
export const rectangle = <T>(x0: number, z0: number, x1: number, z1: number, [n, e, s, w]: readonly [T, T, T, T]): Convex<T> => ({ points: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], tags: [n, e, s, w] });

/** Keeps the part where `f` is not negative; the new edge gets `tag`. */
export function keep<T>({ points, tags }: Convex<T>, f: Linear, tag: T): Convex<T> | null {
  const out: Convex<T> = { points: [], tags: [] }, values = points.map((p) => at(f, p[0], p[1])), n = points.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, p = points[i]!, q = points[j]!, v = values[i]!, w = values[j]!;
    if (v >= 0) { out.points.push(p); out.tags.push(tags[i]!); }
    if ((v >= 0) !== (w >= 0)) {
      const t = v / (v - w), m: Vec2 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      // Leaving the kept side starts the new edge; coming back resumes the old one.
      if (v >= 0) { out.points.push(m); out.tags.push(tag); } else { out.points.push(m); out.tags.push(tags[i]!); }
    }
  }
  return tidy(out);
}

/** Drops edges shorter than a hair, and polygons without area. */
function tidy<T>({ points, tags }: Convex<T>): Convex<T> | null {
  const kept = points.map((p, i) => ({ p, tag: tags[i]!, long: Math.hypot(points[(i + 1) % points.length]![0] - p[0], points[(i + 1) % points.length]![1] - p[1]) > NEAR })).filter((e) => e.long);
  if (kept.length < 3) return null;
  const out = { points: kept.map((e) => e.p), tags: kept.map((e) => e.tag) };
  return area(out.points) > 1e-5 ? out : null;
}

export function overlap<T>(p: Convex<T>, q: Convex<unknown>): Convex<T> | null {
  let left: Convex<T> | null = p;
  q.points.forEach((a, i) => { const b = q.points[(i + 1) % q.points.length]!; if (left) left = keep(left, side(a, b), left.tags[0]!); });
  return left;
}

/** Distance to the left of the line from a to b. */
export const side = (a: Vec2, b: Vec2): Linear => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l, z = (b[0] - a[0]) / l; return { a: x, b: z, c: -x * a[0] - z * a[1] }; };
export const inside = (p: Convex<unknown>, x: number, z: number, slack: number): boolean => p.points.every((a, i) => at(side(a, p.points[(i + 1) % p.points.length]!), x, z) > -slack);

/** `whole` without `cuts`. Where a cut and the outline share a line, the edge keeps the cut's tag. */
export function without<T>(whole: Convex<T>, cuts: readonly Convex<T>[]): Region<T> {
  const live = cuts.filter((c) => overlap(c, whole)), found: Edge<T>[] = [], corners: Vec2[] = [];
  const snap = (p: Vec2): Vec2 => { const known = corners.find((c) => Math.abs(c[0] - p[0]) < JOIN && Math.abs(c[1] - p[1]) < JOIN); if (known) return known; corners.push(p); return p; };
  whole.points.forEach(snap);
  const edges = (p: Convex<T>): Edge<T>[] => p.points.map((a, i) => ({ a, b: p.points[(i + 1) % p.points.length]!, tag: p.tags[i]! })), all = [whole, ...live].flatMap(edges);
  const kept = (x: number, z: number): boolean => inside(whole, x, z, 0) && !live.some((c) => inside(c, x, z, 0));
  // Cuts go first, so that their tags win on shared lines; theirs run backward, with the kept side on the left.
  for (const e of [...live.flatMap(edges).map((c) => ({ a: c.b, b: c.a, tag: c.tag })), ...edges(whole)]) {
    const length = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), dx = (e.b[0] - e.a[0]) / length, dz = (e.b[1] - e.a[1]) / length, stops = [0, length];
    for (const o of all) {
      const line = side(o.a, o.b), v = at(line, e.a[0], e.a[1]), w = at(line, e.b[0], e.b[1]);
      if (Math.abs(v - w) > 1e-7) { const t = v / (v - w) * length; if (t > 0 && t < length) stops.push(t); }
      for (const p of [o.a, o.b]) { const t = (p[0] - e.a[0]) * dx + (p[1] - e.a[1]) * dz, off = Math.abs((p[0] - e.a[0]) * dz - (p[1] - e.a[1]) * dx); if (off < NEAR && t > 0 && t < length) stops.push(t); }
    }
    stops.sort((p, q) => p - q);
    for (let i = 0, from = 0; i + 1 < stops.length; i++) {
      const to = stops[i + 1]!;
      if (to - from < NEAR * 1.5) continue;
      const m = (from + to) / 2, x = e.a[0] + dx * m, z = e.a[1] + dz * m;
      if (kept(x - dz * STEP, z + dx * STEP) && !kept(x + dz * STEP, z - dx * STEP)) {
        const a = snap([e.a[0] + dx * from, e.a[1] + dz * from]), b = snap([e.a[0] + dx * to, e.a[1] + dz * to]);
        if (a !== b && !found.some((f) => f.a === a && f.b === b)) found.push({ a, b, tag: e.tag });
      }
      from = to;
    }
  }
  return { shapes: assemble(found), edges: merged(found) };
}

/** Joins runs of one tag along one line. */
function merged<T>(edges: readonly Edge<T>[]): Edge<T>[] {
  const out = edges.map((e) => ({ ...e }));
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < out.length && !again; i++) for (let j = 0; j < out.length; j++) {
      const p = out[i]!, q = out[j]!;
      if (i === j || p.b !== q.a || p.tag !== q.tag || Math.abs(at(side(p.a, p.b), q.b[0], q.b[1])) > NEAR || (q.b[0] - q.a[0]) * (p.b[0] - p.a[0]) + (q.b[1] - q.a[1]) * (p.b[1] - p.a[1]) <= 0) continue;
      p.b = q.b; out.splice(j, 1); again = true;
      break;
    }
  }
  return out;
}

/** Walks edges into closed rings and gives each hole to the outline around it. */
function assemble<T>(edges: readonly Edge<T>[]): Region<T>['shapes'] {
  const left = new Set(edges), rings: Vec2[][] = [];
  for (const first of edges) {
    if (!left.delete(first)) continue;
    const ring = [first.a];
    let last = first;
    for (let guard = edges.length; last.b !== first.a && guard > 0; guard--) {
      // At a corner that several rings touch, the sharpest left turn stays on this one.
      const turn = (e: Edge<T>): number => { const ax = last.b[0] - last.a[0], az = last.b[1] - last.a[1], bx = e.b[0] - e.a[0], bz = e.b[1] - e.a[1]; return Math.atan2(ax * bz - az * bx, ax * bx + az * bz); };
      const next = [...left].filter((e) => e.a === last.b).sort((p, q) => turn(q) - turn(p))[0];
      if (!next) break;
      left.delete(next); ring.push(next.a); last = next;
    }
    if (last.b === first.a && ring.length > 2) rings.push(ring);
  }
  const shapes = rings.filter((r) => area(r) > 1e-5).map((outline) => ({ outline, holes: [] as Vec2[][] }));
  for (const hole of rings.filter((r) => area(r) < -1e-5)) shapes.find((s) => ringHas(s.outline, hole[0]!))?.holes.push(hole);
  return shapes;
}

/** A ring without holes as convex pieces. */
export function pieces<T>(ring: readonly Vec2[], tag: T): Convex<T>[] {
  const left = ring.filter((p, i) => Math.abs(at(side(ring[(i + ring.length - 1) % ring.length]!, ring[(i + 1) % ring.length]!), p[0], p[1])) > NEAR), out: Convex<T>[] = [];
  while (left.length > 2) {
    const n = left.length, ear = left.findIndex((p, i) => { const corner = [left[(i + n - 1) % n]!, p, left[(i + 1) % n]!]; return area(corner) > 0 && !left.some((q) => !corner.includes(q) && inside({ points: corner, tags: [] }, q[0], q[1], -1e-6)); });
    if (ear < 0) break;
    const points = [left[(ear + n - 1) % n]!, left[ear]!, left[(ear + 1) % n]!];
    if (area(points) > 1e-5) out.push({ points, tags: points.map(() => tag) });
    left.splice(ear, 1);
  }
  return out;
}

const ringHas = (ring: readonly Vec2[], [x, z]: Vec2): boolean => {
  let odd = false;
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]!; if ((p[1] > z) !== (q[1] > z) && x < p[0] + (z - p[1]) / (q[1] - p[1]) * (q[0] - p[0])) odd = !odd; });
  return odd;
};

/** The stretches of the line from a to b that lie inside a region, as distances from a. */
export function spans(region: Region<unknown>, a: Vec2, b: Vec2): [number, number][] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]), line = side(a, b), dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length, stops: number[] = [];
  for (const s of region.shapes) for (const ring of [s.outline, ...s.holes]) ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]!, v = at(line, p[0], p[1]), w = at(line, q[0], q[1]);
    if ((v > 0) === (w > 0)) return;
    const t = v / (v - w);
    stops.push((p[0] + (q[0] - p[0]) * t - a[0]) * dx + (p[1] + (q[1] - p[1]) * t - a[1]) * dz);
  });
  stops.sort((p, q) => p - q);
  const out: [number, number][] = [];
  for (let i = 0; i + 1 < stops.length; i += 2) { const from = Math.max(0, stops[i]!), to = Math.min(length, stops[i + 1]!); if (to - from > 0.02) out.push([from, to]); }
  return out;
}
export const holds = (region: Region<unknown>, x: number, z: number): boolean => region.shapes.some((s) => ringHas(s.outline, [x, z]) && !s.holes.some((h) => ringHas(h, [x, z])));
