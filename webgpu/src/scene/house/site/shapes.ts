import type { Vec2 } from '../../geometry/MeshBuilder';
import { insideOutline } from '../../landscape/outline';
import type { Rect } from '../../schema/HomeSpec';

/** Plan geometry for gardens: [x, z] in metres, seen from above with north (-z) up. An outline is listed without repeating its first point. */
export type Outline = Vec2[];
export interface Region { outline: Outline; holes: Outline[] }
type Random = () => number;

export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const gap = (a: Vec2, b: Vec2): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const toward = (a: Vec2, b: Vec2, t: number): Vec2 => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
/** Positive when the inside lies to the right of travel. */
export const area = (o: readonly Vec2[]): number => o.reduce((sum, p, i) => { const q = o[(i + 1) % o.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
export const wound = (o: readonly Vec2[]): Outline => (area(o) < 0 ? [...o].reverse() : [...o]);
export const box = (o: readonly Vec2[]): Rect => { const xs = o.map((p) => p[0]), zs = o.map((p) => p[1]), x = Math.min(...xs), z = Math.min(...zs); return { x, z, w: Math.max(...xs) - x, d: Math.max(...zs) - z }; };
export const grownRect = (r: Rect, by: number): Rect => ({ x: r.x - by, z: r.z - by, w: r.w + 2 * by, d: r.d + 2 * by });
export const overlapping = (a: Rect, b: Rect, slack = 0): boolean => a.x < b.x + b.w + slack && b.x < a.x + a.w + slack && a.z < b.z + b.d + slack && b.z < a.z + a.d + slack;
export const cornersOf = (r: Rect): Outline => [[r.x, r.z], [r.x + r.w, r.z], [r.x + r.w, r.z + r.d], [r.x, r.z + r.d]];

export function centroid(o: readonly Vec2[]): Vec2 {
  let a = 0, x = 0, z = 0;
  o.forEach((p, i) => { const q = o[(i + 1) % o.length]!, k = p[0] * q[1] - q[0] * p[1]; a += k; x += (p[0] + q[0]) * k; z += (p[1] + q[1]) * k; });
  if (Math.abs(a) < 1e-9) return [o.reduce((s, p) => s + p[0], 0) / o.length, o.reduce((s, p) => s + p[1], 0) / o.length];
  return [x / (3 * a), z / (3 * a)];
}

/** Turns plan points about a center, counter-clockwise from above, as MeshBuilder does. */
export function turned(points: readonly Vec2[], degrees: number, about: Vec2 = [0, 0]): Outline {
  const a = degrees * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return points.map(([x, z]) => { const dx = x - about[0], dz = z - about[1]; return [about[0] + dx * c + dz * s, about[1] - dx * s + dz * c]; });
}
export const slab = (at: Vec2, w: number, d: number, degrees = 0): Outline => turned([[at[0] - w / 2, at[1] - d / 2], [at[0] + w / 2, at[1] - d / 2], [at[0] + w / 2, at[1] + d / 2], [at[0] - w / 2, at[1] + d / 2]], degrees, at);
export const disc = (at: Vec2, rx: number, rz = rx, n = 48): Outline => Array.from({ length: n }, (_, i): Vec2 => [at[0] + Math.cos(i / n * 2 * Math.PI) * rx, at[1] + Math.sin(i / n * 2 * Math.PI) * rz]);

export function segmentDistance(x: number, z: number, a: Vec2, b: Vec2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1e-12));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}
export function lineDistance(x: number, z: number, line: readonly Vec2[], closed = false): number {
  if (line.length === 1) return Math.hypot(x - line[0]![0], z - line[0]![1]);
  let nearest = Infinity;
  for (let i = 0, n = closed ? line.length : line.length - 1; i < n; i++) nearest = nearer(nearest, x, z, line[i]!, line[i + 1 < line.length ? i + 1 : 0]!);
  return nearest;
}
/** The smaller of a distance and that to a piece of a line. Squares say sooner than a root that a piece lies farther away; the hair more keeps roundings from deciding. */
export function nearer(nearest: number, x: number, z: number, a: Vec2, b: Vec2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1e-12)), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t;
  return ex * ex + ez * ez > nearest * nearest * (1 + 1e-12) ? nearest : Math.min(nearest, Math.hypot(ex, ez));
}
export const lengthOf = (line: readonly Vec2[], closed = false): number => { let sum = 0; for (let i = 0, n = closed ? line.length : line.length - 1; i < n; i++) sum += gap(line[i]!, line[(i + 1) % line.length]!); return sum; };

const distinct = (line: readonly Vec2[], closed: boolean): Outline => {
  const out: Outline = [];
  for (const p of line) if (out.length === 0 || gap(out[out.length - 1]!, p) > 1e-6) out.push([p[0], p[1]]);
  if (closed && out.length > 2 && gap(out[0]!, out[out.length - 1]!) <= 1e-6) out.pop();
  return out;
};

/** Points about every `spacing` metres along a line, keeping its ends. */
export function resample(line: readonly Vec2[], spacing: number, closed = false): Outline {
  const p = distinct(line, closed);
  if (p.length < 2) return p;
  const spans = closed ? p.length : p.length - 1, total = lengthOf(p, closed), n = Math.max(closed ? 3 : 1, Math.round(total / spacing)), out: Outline = [];
  let at = 0, before = 0;
  const span = (i: number): number => gap(p[i]!, p[(i + 1) % p.length]!);
  for (let k = 0; k < (closed ? n : n + 1); k++) {
    const target = total * k / n;
    while (at < spans - 1 && before + span(at) < target - 1e-9) before += span(at++);
    out.push(toward(p[at]!, p[(at + 1) % p.length]!, clamp((target - before) / (span(at) || 1e-9))));
  }
  return out;
}

/** One span of a centripetal Catmull-Rom curve, pulled toward its chord by `tension`. */
function bend(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, steps: number, tension: number, out: Outline): void {
  const knot = (a: Vec2, b: Vec2): number => Math.sqrt(Math.max(gap(a, b), 1e-6)), t0 = 0, t1 = t0 + knot(p0, p1), t2 = t1 + knot(p1, p2), t3 = t2 + knot(p2, p3);
  for (let i = 0; i < steps; i++) {
    const u = i / steps, t = t1 + (t2 - t1) * u, on = (a: Vec2, b: Vec2, ta: number, tb: number): Vec2 => toward(a, b, (t - ta) / (tb - ta || 1e-9));
    const a1 = on(p0, p1, t0, t1), a2 = on(p1, p2, t1, t2), a3 = on(p2, p3, t2, t3);
    out.push(toward(on(on(a1, a2, t0, t2), on(a2, a3, t1, t3), t1, t2), toward(p1, p2, u), tension));
  }
}
/** The tension behind a spec's `smooth`, or null for straight lines. */
export const tensionOf = (smooth: unknown): number | null => (smooth === true ? 0 : typeof smooth === 'number' && Number.isFinite(smooth) ? clamp(smooth, 0, 0.95) : null);
export function smoothLine(line: readonly Vec2[], tension = 0, spacing = 0.25): Outline {
  const p = distinct(line, false), n = p.length;
  if (n < 3) return resample(p, spacing);
  const ends: Outline = [[2 * p[0]![0] - p[1]![0], 2 * p[0]![1] - p[1]![1]], ...p, [2 * p[n - 1]![0] - p[n - 2]![0], 2 * p[n - 1]![1] - p[n - 2]![1]]], dense: Outline = [];
  for (let i = 1; i < ends.length - 2; i++) bend(ends[i - 1]!, ends[i]!, ends[i + 1]!, ends[i + 2]!, Math.max(4, Math.ceil(gap(ends[i]!, ends[i + 1]!) / (spacing / 3))), tension, dense);
  return resample([...dense, p[n - 1]!], spacing);
}
export function smoothLoop(loop: readonly Vec2[], tension = 0, spacing = 0.25): Outline {
  const p = distinct(loop, true), n = p.length, dense: Outline = [];
  if (n < 3) return p;
  for (let i = 0; i < n; i++) bend(p[(i - 1 + n) % n]!, p[i]!, p[(i + 1) % n]!, p[(i + 2) % n]!, Math.max(4, Math.ceil(gap(p[i]!, p[(i + 1) % n]!) / (spacing / 3))), tension, dense);
  return resample(dense, spacing, true);
}

/** Unit normals to the left of travel, lengthened at corners so an offset keeps its width. */
function normalsOf(line: readonly Vec2[], closed: boolean, limit = 2.5): Outline {
  const n = line.length, left = (a: Vec2, b: Vec2): Vec2 => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; };
  return line.map((p, i) => {
    const before = closed ? line[(i - 1 + n) % n]! : line[Math.max(0, i - 1)]!, after = closed ? line[(i + 1) % n]! : line[Math.min(n - 1, i + 1)]!;
    const a = i > 0 || closed ? left(before, p) : left(p, after), b = i < n - 1 || closed ? left(p, after) : left(before, p), x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z);
    if (l < 1e-6) return a;
    const k = Math.min(limit, 1 / Math.max((x * a[0] + z * a[1]) / l, 1e-3)) / l;
    return [x * k, z * k];
  });
}
/** A line moved `by` metres to its left. */
export const offsetLine = (line: readonly Vec2[], by: number): Outline => { const n = normalsOf(line, false); return line.map((p, i) => [p[0] + n[i]![0] * by, p[1] + n[i]![1] * by]); };
/** A closed outline grown outward by `by` metres, or shrunk. */
export function offsetLoop(loop: readonly Vec2[], by: number, limit = 2.5): Outline { const p = wound(loop), n = normalsOf(p, true, limit); return p.map((q, i) => [q[0] + n[i]![0] * by, q[1] + n[i]![1] * by]); }
/** Takes the loops out of a line that runs `by` metres beside another, as on the inside of a turn that is tighter than that. As many points as the line has. */
export function unlooped(line: readonly Vec2[], beside: Outline, by: (i: number) => number): Outline {
  const out = [...beside], clear = out.map(([x, z], i) => lineDistance(x, z, line) > by(i) - 0.01);
  for (let i = 0; i < out.length; i++) {
    if (clear[i]) continue;
    let next = i;
    while (next < out.length && !clear[next]) next++;
    const from = out[i - 1] ?? out[next], to = out[next] ?? from;
    if (!from || !to) return out;
    for (let k = i; k < next; k++) out[k] = toward(from, to, (k - i + 1) / (next - i + 1));
    i = next;
  }
  // It never runs backward, not even by a hair.
  for (let i = 1; i < out.length; i++) {
    const [a, b, p, q] = [line[i - 1]!, line[i]!, out[i - 1]!, out[i]!], l = gap(a, b) || 1, d: Vec2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    if ((q[0] - p[0]) * d[0] + (q[1] - p[1]) * d[1] < 0.001) out[i] = [p[0] + d[0] * 0.001, p[1] + d[1] * 0.001];
  }
  return out;
}
export const besideLine = (line: readonly Vec2[], by: number): Outline => unlooped(line, offsetLine(line, by), () => Math.abs(by));

/**
 * The runs in which a band can be laid along a line without folding over itself. It reaches from `lo` to `hi` metres to the right of travel. Points
 * that leave it no room are smoothed away, and at a corner too sharp for a mitre one run ends square and the next begins.
 */
export function bands(line: readonly Vec2[], lo: number, hi: number, closed = false): { line: Outline; closed: boolean }[] {
  const p = line.filter((q, i) => (i === 0 ? !closed || gap(q, line[line.length - 1]!) > 0.004 : gap(q, line[i - 1]!) > 0.004)), square = new Set<Vec2>();
  const way = (a: Vec2, b: Vec2): Vec2 => { const l = gap(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const sideAt = (i: number, before: boolean): Vec2 => {
    const n = p.length, here = p[i]!, last = closed || i > 0 ? way(p[(i - 1 + n) % n]!, here) : null, next = closed || i < n - 1 ? way(here, p[(i + 1) % n]!) : null, a = square.has(here) ? (before ? last : next) ?? last ?? next : last ?? next, b = square.has(here) ? a : next ?? last;
    if (!a || !b) return [0, 0];
    const x = -a[1] - b[1], z = a[0] + b[0], l = Math.hypot(x, z) || 1, k = 1 / Math.max(0.2, (x * -a[1] + z * a[0]) / l) / l;
    return [x * k, z * k];
  };
  const folds = (i: number): boolean => {
    const j = (i + 1) % p.length, a = p[i]!, b = p[j]!, s = sideAt(i, false), t = sideAt(j, true);
    return [lo, hi].some((o) => { const x = b[0] - a[0] + (t[0] - s[0]) * o, z = b[1] - a[1] + (t[1] - s[1]) * o; return x * s[1] - z * s[0] < 0.001 || x * t[1] - z * t[0] < 0.001; });
  };
  for (let guard = p.length * 3; guard > 0 && p.length > (closed ? 3 : 2); guard--) {
    const n = p.length, k = Array.from({ length: closed ? n : n - 1 }, (_, i) => i).find(folds);
    if (k === undefined) break;
    const ends = [k, (k + 1) % n].filter((i) => closed || (i > 0 && i < n - 1)).map((i) => { const a = p[(i - 1 + n) % n]!, b = p[i]!, c = p[(i + 1) % n]!, u = way(a, b), v = way(b, c), bend = u[0] * v[0] + u[1] * v[1], back = bend < -0.9 && Math.abs(u[0] * v[1] - u[1] * v[0]) * Math.min(gap(a, b), gap(b, c)) < 0.02; return { i, off: back ? 0 : segmentDistance(b[0], b[1], a, c), bend }; });
    const near = ends.reduce<(typeof ends)[number] | null>((best, e) => (best && best.off <= e.off ? best : e), null), sharp = ends.filter((e) => !square.has(p[e.i]!)).sort((a, b) => a.bend - b.bend)[0];
    if (near && near.off < 0.03) { square.delete(p[near.i]!); p.splice(near.i, 1); } else if (sharp) square.add(p[sharp.i]!); else break;
  }
  if (p.length < 2) return [];
  if (square.size === 0) return [{ line: p, closed }];
  const from = closed ? p.findIndex((q) => square.has(q)) : 0, ring = closed ? [...p.slice(from), ...p.slice(0, from + 1)] : p, runs: Outline[] = [[]];
  for (const [i, q] of ring.entries()) { runs[runs.length - 1]!.push(q); if (square.has(q) && i > 0 && i < ring.length - 1) runs.push([q]); }
  return runs.filter((run) => lengthOf(run) > 0.02).map((run) => ({ line: run, closed: false }));
}

/** Whether a piece is wide enough on average to be laid. */
export const sizable = ({ outline }: Region, width = 0.1): boolean => 2 * Math.abs(area(outline)) > width * lengthOf(outline, true);

/** The two sides of a strip along a line, in pairs of points across it. With a `front`, whatever would run over that depth ends level with it. */
export interface Track { left: Outline; right: Outline }
export function trackOf(line: readonly Vec2[], width: number, front = Infinity): Track {
  const whole = { left: besideLine(line, width / 2), right: besideLine(line, -width / 2) }, turn = ({ left, right }: Track): Track => ({ left: [...left].reverse(), right: [...right].reverse() });
  const cut = ({ left, right }: Track): Track => {
    const over = (o: Outline): number => { let k = o.length; while (k > 0 && o[k - 1]![1] > front) k--; return k; }, [a, b] = [over(left), over(right)], n = Math.min(a, b);
    if (n === left.length || n === 0) return { left, right };
    const meet = (o: Outline, k: number): Vec2 => (k < o.length ? toward(o[k - 1]!, o[k]!, (front - o[k - 1]![1]) / (o[k]![1] - o[k - 1]![1])) : [o[k - 1]![0], front]);
    return { left: [...left.slice(0, n), meet(left, a)], right: [...right.slice(0, n), meet(right, b)] };
  };
  return front === Infinity ? whole : turn(cut(turn(cut(whole))));
}
export const outlineOfTrack = ({ left, right }: Track): Outline => [...left, ...[...right].reverse()];
/** The outline of a strip along a line. */
export const ribbon = (line: readonly Vec2[], width: number): Outline => outlineOfTrack(trackOf(line, width));

/** The parts of a line where `keep` holds, cut to a centimetre. */
export function partsWhere(line: readonly Vec2[], closed: boolean, keep: (p: Vec2) => boolean): { line: Outline; closed: boolean }[] {
  const n = line.length, held = line.map(keep), runs: Outline[] = [];
  if (held.every(Boolean)) return [{ line: [...line], closed }];
  const start = closed ? held.indexOf(false) : 0, edge = (a: Vec2, b: Vec2): Vec2 => { let lo = 0, hi = 1; for (let k = 0; k < 9; k++) { const t = (lo + hi) / 2; if (keep(toward(a, b, t))) lo = t; else hi = t; } return toward(a, b, lo); };
  let run: Outline = !closed && held[0] ? [line[0]!] : [];
  for (let k = 1; k < (closed ? n + 1 : n); k++) {
    const i = (start + k - 1) % n, j = (start + k) % n, a = line[i]!, b = line[j]!;
    if (held[i] && held[j]) run.push(b); else if (held[j]) run = [edge(b, a), b]; else if (held[i]) { run.push(edge(a, b)); runs.push(run); run = []; }
  }
  if (run.length > 1) runs.push(run);
  return runs.filter((r) => lengthOf(r) > 0.03).map((r) => ({ line: r, closed: false }));
}

/** A slow seeded wave of size about 1 along a length, repeating roughly every `wave` metres. */
export function wobble(random: Random, wave = 3, terms = 3): (s: number) => number {
  const parts = Array.from({ length: terms }, (_, i) => ({ f: 2 * Math.PI / wave * (0.6 + i * 0.55 + random() * 0.3), p: random() * Math.PI * 2, a: 1 / (1 + i * 0.8) })), sum = parts.reduce((s, k) => s + k.a, 0);
  return (s) => parts.reduce((v, k) => v + k.a * Math.sin(s * k.f + k.p), 0) / sum;
}
/** An outline pushed in and out along its normals: a shore, an informal bed. */
export function noisyLoop(loop: readonly Vec2[], random: Random, size = 0.25, wave = 2.5, spacing = 0.25): Outline {
  const p = wound(resample(loop, spacing, true)), n = normalsOf(p, true, 1.5), total = lengthOf(p, true), f = wobble(random, wave);
  let s = 0;
  // The wave fades out near the seam, so the loop closes without a step.
  return p.map((q, i) => { if (i > 0) s += gap(p[i - 1]!, q); const k = size * f(s) * Math.min(1, s / wave, (total - s) / wave); return [q[0] + n[i]![0] * k, q[1] + n[i]![1] * k]; });
}
export function kidney(at: Vec2, w: number, d: number, degrees = 0, n = 64): Outline {
  const p = Array.from({ length: n }, (_, i): Vec2 => { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), dent = 0.34 * Math.pow(Math.max(0, -s), 3); return [c * (1 + 0.12 * Math.cos(2 * a)) * (1 - dent * 0.25), s * (1 - dent)]; }), r = box(p);
  return turned(p.map(([x, z]): Vec2 => [at[0] + (x - r.x - r.w / 2) * w / r.w, at[1] + (z - r.z - r.d / 2) * d / r.d]), degrees, at);
}
export function blob(random: Random, at: Vec2, w: number, d: number, degrees = 0, size = 0.16, n = 56): Outline {
  const waves = Array.from({ length: 3 }, (_, i) => ({ f: 2 + i, p: random() * Math.PI * 2, a: (0.55 + random() * 0.45) / (i + 1) }));
  return turned(Array.from({ length: n }, (_, i): Vec2 => { const a = i / n * Math.PI * 2, r = 1 + size * waves.reduce((v, q) => v + q.a * Math.sin(a * q.f + q.p), 0); return [at[0] + Math.cos(a) * w / 2 * r, at[1] + Math.sin(a) * d / 2 * r]; }), degrees, at);
}

/** The part of a convex outline where nx x + nz z <= c. */
export function halfPlane(o: readonly Vec2[], nx: number, nz: number, c: number): Outline {
  const out: Outline = [];
  o.forEach((a, i) => {
    const b = o[(i + 1) % o.length]!, p = nx * a[0] + nz * a[1] - c, q = nx * b[0] + nz * b[1] - c;
    if (p <= 0) out.push(a);
    if (p < 0 !== q < 0 && p !== q) out.push(toward(a, b, p / (p - q)));
  });
  return out;
}

const key = (p: Vec2): string => `${Math.round(p[0] * 1e5)},${Math.round(p[1] * 1e5)}`;
/** Every loop's edges, cut wherever they meet another loop. */
function cutEdges(loops: readonly Outline[]): [Vec2, Vec2][][] {
  const stops = loops.map((l) => l.map((): { t: number; p: Vec2 }[] => [])), boxes = loops.map(box);
  for (let i = 0; i < loops.length; i++) for (let j = i + 1; j < loops.length; j++) {
    if (!overlapping(boxes[i]!, boxes[j]!)) continue;
    loops[i]!.forEach((a, m) => {
      const b = loops[i]![(m + 1) % loops[i]!.length]!, dx = b[0] - a[0], dz = b[1] - a[1];
      loops[j]!.forEach((c, n) => {
        const d = loops[j]![(n + 1) % loops[j]!.length]!, ex = d[0] - c[0], ez = d[1] - c[1], det = dx * ez - dz * ex;
        if (Math.abs(det) < 1e-14) return;
        const t = ((c[0] - a[0]) * ez - (c[1] - a[1]) * ex) / det, u = ((c[0] - a[0]) * dz - (c[1] - a[1]) * dx) / det;
        if (t < 0 || t > 1 || u < 0 || u > 1) return;
        const p: Vec2 = [a[0] + dx * t, a[1] + dz * t];
        stops[i]![m]!.push({ t, p }); stops[j]![n]!.push({ t: u, p });
      });
    });
  }
  return loops.map((l, i) => l.flatMap((a, m) => {
    const points = [a, ...stops[i]![m]!.sort((p, q) => p.t - q.t).map((s) => s.p), l[(m + 1) % l.length]!], out: [Vec2, Vec2][] = [];
    for (let k = 0; k + 1 < points.length; k++) if (key(points[k]!) !== key(points[k + 1]!)) out.push([points[k]!, points[k + 1]!]);
    return out;
  }));
}

/** What is left of an outline after cutting others out of it. */
export function difference(subject: readonly Vec2[], cutters: readonly (readonly Vec2[])[]): Region[] {
  const whole = wound(distinct(subject, true)), near = box(whole);
  // Cutters grow by a hair, each by its own, so edges never lie exactly on one another.
  const cuts = cutters.filter((c) => c.length > 2 && Math.abs(area(c)) > 1e-4).map((c, i) => offsetLoop(distinct(c, true), 0.003 + i * 0.0007)).filter((c) => overlapping(box(c), near));
  if (cuts.length === 0) return [{ outline: whole, holes: [] }];
  const [own, ...others] = cutEdges([whole, ...cuts]), kept = own!.filter((e) => { const m = middleOf(e); return !cuts.some((c) => holds(c, m)); });
  others.forEach((edges, i) => { for (const e of edges) { const m = middleOf(e); if (holds(whole, m) && !cuts.some((c, j) => j !== i && holds(c, m))) kept.push([e[1], e[0]]); } });
  return joined(kept) ?? [{ outline: whole, holes: cuts.filter((c) => c.every((p) => holds(whole, p))) }];
}

/** Closes directed edges into loops and sorts them into outlines with their holes, or gives up where they do not close. */
function joined(edges: readonly [Vec2, Vec2][]): Region[] | null {
  const from = new Map<string, [Vec2, Vec2][]>(), loops: Outline[] = [];
  for (const e of edges) { const k = key(e[0]), list = from.get(k); if (list) list.push(e); else from.set(k, [e]); }
  for (const list of from.values()) while (list.length > 0) {
    const loop: Outline = [], first = list.pop()!;
    let edge: [Vec2, Vec2] | undefined = first;
    while (edge) { loop.push(edge[0]); if (key(edge[1]) === key(first[0])) break; edge = from.get(key(edge[1]))?.pop(); }
    if (!edge) return null;
    if (loop.length > 2) loops.push(loop);
  }
  const regions = loops.filter((l) => area(l) > 0.004).map((outline): Region => ({ outline, holes: [] }));
  for (const l of loops) if (area(l) < -0.004) regions.find((r) => insideOutline(r.outline, l[0]![0], l[0]![1]))?.holes.push(l);
  return regions;
}
const middleOf = ([a, b]: readonly [Vec2, Vec2]): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], holds = (o: readonly Vec2[], p: Vec2): boolean => insideOutline(o, p[0], p[1]);

/** The ground that outlines cover together. */
export function union(outlines: readonly (readonly Vec2[])[]): Region[] {
  // Each grows by a hair of its own, so edges never lie exactly on one another.
  const all = outlines.map((o, i) => offsetLoop(distinct(o, true), i * 0.0007));
  if (all.length < 2) return all.map((outline) => ({ outline, holes: [] }));
  return joined(cutEdges(all).flatMap((edges, i) => edges.filter((e) => { const m = middleOf(e); return !all.some((o, j) => j !== i && holds(o, m)); }))) ?? all.map((outline) => ({ outline, holes: [] }));
}

/** The part of a convex outline that lies in a region. */
export function overlap(piece: readonly Vec2[], { outline, holes }: Region): Outline[] {
  const own = wound(piece), loops = [wound(outline), ...holes.map((h) => wound(h).reverse())], within = (p: Vec2): boolean => holds(loops[0]!, p) && !loops.slice(1).some((h) => holds(h, p)), [mine, ...others] = cutEdges([own, ...loops]);
  return (joined([...mine!.filter((e) => within(middleOf(e))), ...others.flat().filter((e) => holds(own, middleOf(e)))]) ?? []).map((r) => r.outline);
}

/** Rectangles that together cover a region, never reaching outside it. */
export function coverWithRects({ outline, holes }: Region, step = 0.5): Rect[] {
  const loops = [outline, ...holes], r = box(outline), lines = new Set<number>([r.z, r.z + r.d]), out: Rect[] = [];
  // Rows break where level edges lie, so right-angled outlines come out exact.
  for (const l of loops) l.forEach((p, i) => { if (Math.abs(p[1] - l[(i + 1) % l.length]![1]) < 1e-4) lines.add(Math.round(p[1] * 1e4) / 1e4); });
  const stops = [...lines].sort((a, b) => a - b), rows: [number, number][] = [];
  for (let i = 0; i + 1 < stops.length; i++) { const a = stops[i]!, b = stops[i + 1]!, n = Math.max(1, Math.round((b - a) / step)); if (b - a > 1e-3) for (let k = 0; k < n; k++) rows.push([mix(a, b, k / n), mix(a, b, (k + 1) / n)]); }
  const spans = (z: number): [number, number][] => {
    const xs: number[] = [];
    for (const l of loops) l.forEach((a, i) => { const b = l[(i + 1) % l.length]!; if (a[1] > z !== b[1] > z) xs.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); });
    xs.sort((a, b) => a - b);
    return Array.from({ length: xs.length >> 1 }, (_, i) => [xs[i * 2]!, xs[i * 2 + 1]!]);
  };
  const both = (a: [number, number][], b: [number, number][]): [number, number][] => a.flatMap(([p, q]) => b.map(([s, t]): [number, number] => [Math.max(p, s), Math.min(q, t)])).filter(([p, q]) => q - p > 0.02);
  let open: Rect[] = [];
  for (const [z0, z1] of rows) {
    const e = Math.min(1e-3, (z1 - z0) / 4), row = both(both(spans(z0 + e), spans((z0 + z1) / 2)), spans(z1 - e)), next: Rect[] = [];
    for (const [x0, x1] of row) {
      const above = open.find((o) => Math.abs(o.x - x0) < 1e-3 && Math.abs(o.x + o.w - x1) < 1e-3 && Math.abs(o.z + o.d - z0) < 1e-6);
      if (above) { above.d = z1 - above.z; next.push(above); } else { const made = { x: x0, z: z0, w: x1 - x0, d: z1 - z0 }; out.push(made); next.push(made); }
    }
    open = next;
  }
  return out;
}

export interface Blocker { x: number; z: number; r: number }
/** Seeded points at least `r` apart wherever `inside` allows, clear of the blockers. */
export function scatter(random: Random, area: Rect, r: number, inside: (x: number, z: number) => boolean, { blockers = [], share = 1, max = 4000 }: { blockers?: readonly Blocker[]; /** How much of a blocker's radius counts. */ share?: number; max?: number } = {}): Outline {
  const cell = r / Math.SQRT2, columns = Math.max(1, Math.ceil(area.w / cell)), rows = Math.max(1, Math.ceil(area.d / cell)), cells = new Int32Array(columns * rows).fill(-1), out: Outline = [], active: number[] = [], near = new Map<number, Blocker[]>();
  for (const b of blockers) { const q = b.r * share; for (let i = Math.floor(b.x - q); i <= Math.floor(b.x + q); i++) for (let j = Math.floor(b.z - q); j <= Math.floor(b.z + q); j++) { const k = i * 65536 + j, list = near.get(k); if (list) list.push(b); else near.set(k, [b]); } }
  const at = (x: number, z: number): [number, number] => [Math.min(columns - 1, Math.floor((x - area.x) / cell)), Math.min(rows - 1, Math.floor((z - area.z) / cell))];
  const fits = (x: number, z: number): boolean => {
    if (x < area.x || x > area.x + area.w || z < area.z || z > area.z + area.d || !inside(x, z) || near.get(Math.floor(x) * 65536 + Math.floor(z))?.some((b) => Math.hypot(b.x - x, b.z - z) < b.r * share)) return false;
    const [i, j] = at(x, z);
    for (let a = Math.max(0, i - 2); a <= Math.min(columns - 1, i + 2); a++) for (let b = Math.max(0, j - 2); b <= Math.min(rows - 1, j + 2); b++) { const q = cells[a * rows + b]!; if (q >= 0 && Math.hypot(out[q]![0] - x, out[q]![1] - z) < r) return false; }
    return true;
  };
  const put = (x: number, z: number): void => { const [i, j] = at(x, z); cells[i * rows + j] = out.length; active.push(out.length); out.push([x, z]); };
  // A coarse jittered grid of starts reaches pockets that growth alone would miss.
  const coarse = Math.max(r * 3, Math.sqrt(area.w * area.d / 400), 0.1), tries = Math.max(2, Math.min(60, Math.round(400 / Math.max(1, area.w * area.d / Math.pow(coarse, 2)))));
  for (let x = area.x + coarse / 2; x < area.x + area.w + coarse / 2; x += coarse) for (let z = area.z + coarse / 2; z < area.z + area.d + coarse / 2; z += coarse) for (let t = 0; t < tries; t++) {
    const px = x + (random() - 0.5) * coarse, pz = z + (random() - 0.5) * coarse;
    if (out.length < max && fits(px, pz)) { put(px, pz); break; }
  }
  while (active.length > 0 && out.length < max) {
    const k = Math.floor(random() * active.length), [px, pz] = out[active[k]!]!;
    let found = false;
    for (let t = 0; t < 20 && !found; t++) { const a = random() * Math.PI * 2, d = r * (1 + random()), x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d; if (fits(x, z)) { put(x, z); found = true; } }
    if (!found) { active[k] = active[active.length - 1]!; active.pop(); }
  }
  return out;
}

/** Position and direction `s` metres along a line. */
export function along(line: readonly Vec2[], s: number): { at: Vec2; dir: Vec2 } {
  let left = Math.max(0, s);
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i]!, b = line[i + 1]!, l = gap(a, b);
    if (left <= l || i + 2 === line.length) return { at: toward(a, b, clamp(l > 0 ? left / l : 0)), dir: l > 0 ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : [1, 0] };
    left -= l;
  }
  return { at: line[0]!, dir: [1, 0] };
}
const sideOf = (p: Vec2, q: Vec2, r: Vec2): number => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
const crossing = (p: Vec2, q: Vec2, r: Vec2, s: Vec2): boolean => sideOf(p, q, r) * sideOf(p, q, s) < 0 && sideOf(r, s, p) * sideOf(r, s, q) < 0;
/** Whether an outline runs across itself. */
export const knotted = (o: readonly Vec2[]): boolean => o.some((p, i) => { const q = o[(i + 1) % o.length]!; for (let j = i + 2; j < o.length; j++) if (crossing(p, q, o[j]!, o[(j + 1) % o.length]!)) return true; return false; });
/** Whether two outlines share any ground. */
export function touching(a: readonly Vec2[], b: readonly Vec2[]): boolean {
  if (!overlapping(box(a), box(b))) return false;
  if (insideOutline(b, a[0]![0], a[0]![1]) || insideOutline(a, b[0]![0], b[0]![1])) return true;
  return a.some((p, i) => b.some((r, j) => crossing(p, a[(i + 1) % a.length]!, r, b[(j + 1) % b.length]!)));
}

/**
 * The heights of a wall's top over what it has to cover, as masons build it: straight from one bend to the next, never below, and nowhere more
 * than `slack` above where another bend would do.
 */
export function taut(points: readonly { s: number; y: number }[], slack = 0.22): number[] {
  const out = points.map((p) => p.y);
  const lay = (from: number, to: number): void => {
    if (to - from < 2) return;
    // The upper hull is the straightest line that covers all of them.
    const hull: number[] = [];
    for (let k = from; k <= to; k++) {
      const c = points[k]!;
      while (hull.length > 1) { const a = points[hull.at(-2)!]!, b = points[hull.at(-1)!]!; if ((b.y - a.y) * (c.s - a.s) <= (c.y - a.y) * (b.s - a.s) + 1e-9) hull.pop(); else break; }
      hull.push(k);
    }
    let worst = slack, bend = -1;
    for (let h = 0; h + 1 < hull.length; h++) { const a = points[hull[h]!]!, b = points[hull[h + 1]!]!; for (let k = hull[h]! + 1; k < hull[h + 1]!; k++) { const p = points[k]!; out[k] = a.y + (b.y - a.y) * (p.s - a.s) / Math.max(1e-6, b.s - a.s); if (out[k]! - p.y > worst) { worst = out[k]! - p.y; bend = k; } } }
    if (bend < 0) return;
    lay(from, bend); lay(bend, to); out[bend] = points[bend]!.y;
  };
  lay(0, points.length - 1);
  return out;
}
