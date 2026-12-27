import { add, cross, curve, dot, length, scale, subtract, unit, type Aabb, type BatchKind, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';

/** A closed ring of points. The rings of one loft all have the same number. */
export type Loop = readonly Vec3[];
export interface LoftOptions {
  /** From this ring on the pattern lies flat, as on the top of a cushion, instead of running around. */ flat?: number;
  /** Closes the first and last ring. A soft end keeps the shading rolling over it; a hard one is a clean cut. */ first?: 'soft' | 'hard'; last?: 'soft' | 'hard';
  /** The grain runs from ring to ring instead of around them. */ along?: boolean; /** The hollow side shows, as of a dish. */ inside?: boolean;
  /** The last ring lies around a dead level face, which shows no trace of the bevel that rolls into it. */ level?: boolean;
  /** Extra shade, 0-1, by place or by ring: seams and creases too fine to model. */ dim?: ((p: Vec3) => number) | undefined; tone?: readonly number[] | undefined;
}
interface Part { brush: Brush; at: Float64Array; normal: Float64Array; tangent: Float64Array; handed: Int8Array; uv: Float64Array; shade: Float64Array; faces: number[]; /** From its head, and stirs in the wind. */ hangs?: true }

const RAYS = Array.from({ length: 10 }, (_, i): Vec3 => { const r = Math.sqrt((i + 0.5) / 10), a = i * 2.399963229728653; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]; });
const REACH = 0.5;
export const clamp = (v: number, low = 0, high = 1): number => Math.min(high, Math.max(low, v));
export const ease = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const spread = (count: number, from: number, to: number): number[] => Array.from({ length: count }, (_, i) => (count === 1 ? (from + to) / 2 : from + (to - from) * i / (count - 1)));
/** Slow unevenness in -1..1, for cloth and handwork. */
export function ripple(random: () => number, size = 0.3): (x: number, y: number) => number {
  const waves = Array.from({ length: 4 }, (_, i) => { const a = random() * 6.283, k = 6.283 / size * (0.6 + 0.35 * i); return [Math.cos(a) * k, Math.sin(a) * k, random() * 6.283] as const; });
  return (x, y) => waves.reduce((sum, [a, b, c]) => sum + Math.sin(x * a + y * b + c), 0) / 4;
}

/** The two triangles of the cell of a sheet that ends at column `i` and row `j`, of `columns` cells in a row. */
const cut = (i: number, j: number, columns: number, other = false): number[] => { const q = j * (columns + 1) + i, r = q - columns - 1; return other ? [r - 1, r, q - 1, r, q, q - 1] : [r - 1, r, q, r - 1, q, q - 1]; };
/** The same, cut toward the middle of the sheet: the other way, a triangle at a corner would have all its points on the rim and lie flat in the seam. */
export const quartered = (i: number, j: number, columns: number, rows: number): number[] => cut(i, j, columns, (i * 2 <= columns) !== (j * 2 <= rows));

/** The outline of a rectangle with round corners as [x, z], counter-clockwise from above. `corner` spans each corner, `side` each straight. */
export function roundRect(w: number, d: number, r: number, corner = 2, side: number | readonly [number, number] = 1): Vec2[] {
  const q = Math.max(1e-5, Math.min(r, w / 2 - 1e-5, d / 2 - 1e-5)), [sx, sz] = typeof side === 'number' ? [side, side] : side, out: Vec2[] = [];
  const corners = [[1, 1, -Math.PI / 2], [1, -1, 0], [-1, -1, Math.PI / 2], [-1, 1, Math.PI]] as const;
  corners.forEach(([x, z, start], k) => {
    const cx = x * (w / 2 - q), cz = z * (d / 2 - q);
    for (let i = 0; i <= corner; i++) { const a = start + i / corner * Math.PI / 2; out.push([cx + q * Math.cos(a), cz - q * Math.sin(a)]); }
    const n = k % 2 === 0 ? sz : sx, from = out[out.length - 1]!, [nx, nz, next] = corners[(k + 1) % 4]!, to: Vec2 = [nx * (w / 2 - q) + q * Math.cos(next), nz * (d / 2 - q) - q * Math.sin(next)];
    for (let i = 1; i < n; i++) out.push([from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n]);
  });
  return out;
}
export const oval = (rx: number, rz = rx, count = 32, start = 0): Vec2[] => Array.from({ length: count }, (_, i) => { const a = start + i / count * 2 * Math.PI; return [rx * Math.cos(a), -rz * Math.sin(a)]; });
export const level = (outline: readonly Vec2[], y: number): Vec3[] => outline.map(([x, z]) => [x, y, z]);
/** Pulls an outline in by `by` metres along its corners' bisectors. */
export function inset(outline: readonly Vec2[], by: number): Vec2[] {
  const n = outline.length;
  return outline.map((p, i) => {
    let a = outline[(i - 1 + n) % n]!, c = outline[(i + 1) % n]!;
    for (let k = 2; k < n && Math.hypot(p[0] - a[0], p[1] - a[1]) < 1e-6; k++) a = outline[(i - k + n) % n]!;
    for (let k = 2; k < n && Math.hypot(p[0] - c[0], p[1] - c[1]) < 1e-6; k++) c = outline[(i + k) % n]!;
    const out = (s: Vec2, t: Vec2): Vec2 => { const l = Math.hypot(t[0] - s[0], t[1] - s[1]) || 1; return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l]; }, u = out(a, p), v = out(p, c), k = Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] - (u[0] + v[0]) / k * by, p[1] - (u[1] + v[1]) / k * by];
  });
}

/**
 * A workbench for one piece. Everything made on it gets smooth normals weighted by area, so broad faces stay flat while small chamfers
 * roll over, and each point is shaded by the piece's own larger parts: the crease behind a cushion, the inside of a shelf.
 */
export class Shop {
  readonly b: MeshBuilder;
  private readonly parts: Part[] = [];
  private readonly blocks: Aabb[] = [];
  private readonly origin: Vec3;
  private readonly axes: readonly [Vec3, Vec3, Vec3];
  constructor(readonly p: Piece) {
    this.b = p.b; this.origin = p.b.toWorld([0, 0, 0]);
    this.axes = [p.b.directionToWorld([1, 0, 0]), p.b.directionToWorld([0, 1, 0]), p.b.directionToWorld([0, 0, 1])];
  }

  paint(surface: Surface, kind?: BatchKind): Brush { return this.p.paint(surface, kind); }
  at(origin: Vec3, build: () => void, { turn = 0, pitch = 0, roll = 0 }: { turn?: number; pitch?: number; roll?: number } = {}): void { this.b.place(origin, turn, build, { pitch, roll }); }
  /** A volume that shades what is near it; `room` also darkens the floor and walls around the piece. */
  block(min: Vec3, max: Vec3, room = false): void {
    const c = this.home(this.b.toWorld([(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2])), h = [(max[0] - min[0]) / 2, (max[1] - min[1]) / 2, (max[2] - min[2]) / 2] as const;
    const turned = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const).map((a) => { const w = this.b.directionToWorld(a); return this.axes.map((axis) => Math.abs(dot(axis, w))); }), r = [0, 1, 2].map((i) => turned[0]![i]! * h[0] + turned[1]![i]! * h[1] + turned[2]![i]! * h[2]);
    const k = Math.cbrt(h[0] * h[1] * h[2] / Math.max(1e-12, r[0]! * r[1]! * r[2]!));
    this.blocks.push({ min: c.map((v, i) => v - r[i]! * k + 0.004) as unknown as Vec3, max: c.map((v, i) => v + r[i]! * k - 0.004) as unknown as Vec3 });
    if (room) this.b.occluder(min, max);
  }

  /**
   * Metres from points of the world to the fronts of what is on the bench behind them, the least of all: below zero where one reaches past its point. `away` leads from the
   * points to what is behind them, in the current frame. Null where nothing is within reach.
   */
  gap(points: readonly Vec3[], away: Vec3, before = 0.25, after = 0.4): number | null {
    const d = unit(this.b.directionToWorld(away)), u = unit(cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d)), v = cross(d, u), marks = points.map((p) => [dot(p, u), dot(p, v), dot(p, d)] as const), found = marks.map(() => Infinity);
    const least = (k: 0 | 1): number => Math.min(...marks.map((m) => m[k])), most = (k: 0 | 1): number => Math.max(...marks.map((m) => m[k])), u0 = least(0), u1 = most(0), v0 = least(1), v1 = most(1);
    for (const { at, faces } of this.parts) {
      const q = Float64Array.from({ length: at.length }, (_, i) => { const o = i - i % 3, axis = i % 3 === 0 ? u : i % 3 === 1 ? v : d; return at[o]! * axis[0] + at[o + 1]! * axis[1] + at[o + 2]! * axis[2]; });
      for (let f = 0; f < faces.length; f += 3) {
        const i = faces[f]! * 3, j = faces[f + 1]! * 3, l = faces[f + 2]! * 3, au = q[i]!, av = q[i + 1]!, eu = q[j]! - au, ev = q[j + 1]! - av, gu = q[l]! - au, gv = q[l + 1]! - av, area = eu * gv - ev * gu;
        // Fronts look back at the points.
        if (area > -1e-9 || Math.max(au, au + eu, au + gu) < u0 || Math.min(au, au + eu, au + gu) > u1 || Math.max(av, av + ev, av + gv) < v0 || Math.min(av, av + ev, av + gv) > v1) continue;
        marks.forEach(([mu, mv, md], m) => {
          const s = ((mu - au) * gv - (mv - av) * gu) / area, t = (eu * (mv - av) - ev * (mu - au)) / area;
          if (s < 0 || t < 0 || s + t > 1) return;
          const far = q[i + 2]! * (1 - s - t) + q[j + 2]! * s + q[l + 2]! * t - md;
          if (far > -before && far < Math.min(after, found[m]!)) found[m] = far;
        });
      }
    }
    const nearest = Math.min(...found);
    return nearest < Infinity ? nearest : null;
  }

  /** Triangles laid on the bench so far. */
  get weight(): number { return this.parts.reduce((sum, part) => sum + part.faces.length / 3, 0); }

  /** Triangles counter-clockwise from outside. Vertices with the same `group` share a normal. A print's `uv` runs 0-1 over the whole picture. */
  mesh(brush: Brush, at: readonly Vec3[], uv: readonly Vec2[], group: readonly number[], faces: readonly number[], shade?: ArrayLike<number>, /** Groups whose normal is known. */ set?: ReadonlyMap<number, Vec3>, /** It belongs to a closed body, in which a gap would show. */ whole = false): void {
    const n = at.length, sum = new Float64Array((group.reduce((m, g) => Math.max(m, g), 0) + 1) * 3), us = new Float64Array(n * 3), vs = new Float64Array(n * 3), place = new Int32Array(n).fill(-1), kept: number[] = [], used: number[] = [];
    for (let f = 0; f < faces.length; f += 3) {
      const p = at[faces[f]!]!, q = at[faces[f + 1]!]!, r = at[faces[f + 2]!]!, ex = q[0] - p[0], ey = q[1] - p[1], ez = q[2] - p[2], gx = r[0] - p[0], gy = r[1] - p[1], gz = r[2] - p[2], fx = ey * gz - ez * gy, fy = ez * gx - ex * gz, fz = ex * gy - ey * gx;
      if (fx * fx + fy * fy + fz * fz < 1e-18) continue;
      const a = uv[faces[f]!]!, b = uv[faces[f + 1]!]!, c = uv[faces[f + 2]!]!, du = b[0] - a[0], dv = b[1] - a[1], eu = c[0] - a[0], ev = c[1] - a[1], turn = du * ev - eu * dv < 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const id = faces[f + k]!, g = group[id]! * 3, i = id * 3;
        if (place[id] === -1) { place[id] = used.length; used.push(id); }
        kept.push(place[id]!);
        sum[g]! += fx; sum[g + 1]! += fy; sum[g + 2]! += fz;
        us[i]! += (ex * ev - gx * dv) * turn; us[i + 1]! += (ey * ev - gy * dv) * turn; us[i + 2]! += (ez * ev - gz * dv) * turn;
        vs[i]! += (gx * du - ex * eu) * turn; vs[i + 1]! += (gy * du - ey * eu) * turn; vs[i + 2]! += (gz * du - ez * eu) * turn;
      }
    }
    const m = used.length, part: Part = { brush, at: new Float64Array(m * 3), normal: new Float64Array(m * 3), tangent: new Float64Array(m * 3), handed: new Int8Array(m), uv: new Float64Array(m * 2), shade: new Float64Array(m), faces: kept }, fit = (c: number): number => 0.002 + 0.996 * clamp(c);
    for (let j = 0; j < m; j++) {
      const i = used[j]!, g = group[i]! * 3, normal = set?.get(group[i]!) ?? unit([sum[g]!, sum[g + 1]!, sum[g + 2]!]), u: Vec3 = [us[i * 3]!, us[i * 3 + 1]!, us[i * 3 + 2]!], v: Vec3 = [vs[i * 3]!, vs[i * 3 + 1]!, vs[i * 3 + 2]!];
      let side = subtract(u, scale(normal, dot(u, normal)));
      if (length(side) < 1e-9) side = cross(normal, Math.abs(normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]);
      part.at.set(this.b.toWorld(at[i]!), j * 3); part.normal.set(this.b.directionToWorld(normal), j * 3); part.tangent.set(this.b.directionToWorld(unit(side)), j * 3);
      part.handed[j] = dot(cross(normal, side), v) < 0 ? -1 : 1; part.shade[j] = shade?.[i] ?? 1;
      const [s, t] = uv[i]!;
      part.uv[j * 2] = brush.slot < 0 ? s : brush.slot + fit(s); part.uv[j * 2 + 1] = brush.slot < 0 ? t : fit(t);
    }
    // Where cloth pinches together a sliver may fold over on itself: nothing of it shows, so it is left out. In the seam of a closed body it gets a face of its own.
    const across = (f: number): Vec3 => { const [p, q, r] = [0, 1, 2].map((c) => { const i = kept[f + c]! * 3; return [part.at[i]!, part.at[i + 1]!, part.at[i + 2]!] as Vec3; }) as [Vec3, Vec3, Vec3]; return cross(subtract(q, p), subtract(r, p)); };
    const folded = new Set<number>();
    for (let f = 0; f < kept.length; f += 3) { const n = across(f); if (!([0, 1, 2].reduce((sum, c) => { const i = kept[f + c]! * 3; return sum + n[0] * part.normal[i]! + n[1] * part.normal[i + 1]! + n[2] * part.normal[i + 2]!; }, 0) > 0)) folded.add(f); }
    if (folded.size > 0 && whole) {
      const more = [...folded].flatMap((f) => [0, 1, 2].map((c) => ({ from: kept[f + c]!, normal: unit(across(f)) }))), longer = <T extends Float64Array | Int8Array>(list: T, size: number): T => { const out = new (list.constructor as new (n: number) => T)(list.length + more.length * size); out.set(list); more.forEach(({ from }, i) => { for (let c = 0; c < size; c++) out[list.length + i * size + c] = list[from * size + c]!; }); return out; };
      part.at = longer(part.at, 3); part.normal = longer(part.normal, 3); part.tangent = longer(part.tangent, 3); part.handed = longer(part.handed, 1); part.uv = longer(part.uv, 2); part.shade = longer(part.shade, 1);
      more.forEach(({ normal }, i) => { const t = (m + i) * 3, along = [part.tangent[t]!, part.tangent[t + 1]!, part.tangent[t + 2]!] as Vec3, flat = subtract(along, scale(normal, dot(along, normal))); part.normal.set(normal, t); part.tangent.set(unit(length(flat) < 1e-6 ? cross(normal, Math.abs(normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]) : flat), t); });
      [...folded].forEach((f, i) => { for (let c = 0; c < 3; c++) kept[f + c] = m + i * 3 + c; });
    } else if (folded.size > 0) part.faces = kept.filter((_, i) => !folded.has(i - i % 3));
    this.parts.push(part);
  }

  /** What `build` makes of thin cloth hangs from its top and stirs in the wind. */
  hanging(build: () => void): void { const from = this.parts.length; build(); for (const part of this.parts.slice(from)) if (part.brush.batch.kind === 'thin') part.hangs = true; }

  /** A skin over rings listed from one end to the other; the rings may run either way around. */
  loft(brush: Brush, rings: readonly Loop[], { flat = Infinity, first, last, level: even = false, along = false, inside = false, dim = () => 1, tone = [] }: LoftOptions = {}): void {
    const middle = (r: Loop): Vec3 => scale(r.reduce<Vec3>((s, p) => add(s, p), [0, 0, 0]), 1 / r.length), area = (r: Loop): Vec3 => r.reduce<Vec3>((s, p, i) => add(s, cross(p, r[(i + 1) % r.length]!)), [0, 0, 0]);
    const widest = rings.reduce((a, r) => (length(area(r)) > length(area(a)) ? r : a)), middles = rings.map(middle), areas = rings.map(area);
    // The volume the rings sweep tells which way is out, however the path bends; a flat ring faces up.
    const swept = rings.reduce((sum, _, j) => (j === 0 ? 0 : sum + dot(add(areas[j - 1]!, areas[j]!), subtract(middles[j]!, middles[j - 1]!))), 0), loops = (Math.abs(swept) < 1e-12 ? area(widest)[1] : swept) < 0 !== inside ? rings.map((r) => [...r].reverse()) : rings;
    const n = loops[0]!.length, at: Vec3[] = [], uv: Vec2[] = [], group: number[] = [], faces: number[] = [], shade: number[] = [], around = [0], up = [0], spine = loops[rings.indexOf(widest)]!;
    const plane = (p: Vec3, sign: number, face = area(spine)): Vec2 => { const [x, y, z] = face, ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z); return ay >= ax && ay >= az ? [p[0], -p[2] * Math.sign(y) * sign] : az >= ax ? [p[0] * Math.sign(z) * sign, p[1]] : [-p[2] * Math.sign(x) * sign, p[1]]; };
    for (let i = 0; i < n; i++) around.push(around[i]! + length(subtract(spine[(i + 1) % n]!, spine[i]!)));
    for (let j = 1; j < loops.length; j++) up.push(up[j - 1]! + loops[j]!.reduce((s, p, i) => s + length(subtract(p, loops[j - 1]![i]!)), 0) / n);
    const row = (j: number, flatly: boolean): number => {
      const base = at.length;
      for (let i = 0; i <= n; i++) { const p = loops[j]![i % n]!; at.push(p); shade.push(dim(p) * (tone[j] ?? 1)); uv.push(flatly ? plane(p, 1) : along ? [up[j]!, around[i]!] : [around[i]!, up[j]!]); group.push(j * n + i % n); }
      return base;
    };
    const band = (a: number, b: number): void => {
      for (let i = 0; i < n; i++) {
        const p = a + i, q = b + i;
        if (length(subtract(at[p]!, at[q + 1]!)) <= length(subtract(at[p + 1]!, at[q]!)) + 1e-9) faces.push(p, p + 1, q + 1, p, q + 1, q); else faces.push(p, p + 1, q, p + 1, q + 1, q);
      }
    };
    let below = row(0, flat <= 0), next = loops.length * n;
    for (let j = 1; j < loops.length; j++) { if (j - 1 === flat && flat > 0) below = row(j - 1, true); const here = row(j, j > flat); band(below, here); below = here; }
    const close = (j: number, how: 'soft' | 'hard', sign: number): void => {
      const base = at.length, c = middle(loops[j]!), own = area(loops[j]!), face = length(own) > 1e-7 ? own : area(spine);
      loops[j]!.forEach((p, i) => { at.push(p); shade.push(dim(p) * (tone[j] ?? 1)); uv.push(plane(p, sign, face)); group.push(how === 'hard' ? next++ : j * n + i); });
      at.push(c); shade.push(dim(c)); uv.push(plane(c, sign, face)); group.push(next++);
      for (let i = 0; i < n; i++) if (sign > 0) faces.push(base + n, base + i, base + (i + 1) % n); else faces.push(base + n, base + (i + 1) % n, base + i);
    };
    if (last) close(loops.length - 1, last, 1);
    if (first) close(0, first, -1);
    const top = loops.length - 1, up1: Vec3 = even ? unit(area(loops[top]!)) : [0, 1, 0];
    this.mesh(brush, at, uv, group, faces, shade, even ? new Map(Array.from({ length: n }, (_, i): [number, Vec3] => [top * n + i, up1])) : undefined);
  }

  /** An open sheet of cloth facing d/du x d/dv. `uv` maps a print; otherwise the pattern follows the cloth. */
  sheet(brush: Brush, columns: number, rows: number, at: (u: number, v: number) => Vec3, { dim, uv, exact = false, sewn = false }: { dim?: ((p: Vec3) => number) | undefined; uv?: ((u: number, v: number) => Vec2) | undefined; /** Keeps the number of columns, for folds that need them. */ exact?: boolean; /** Another sheet closes it along its rim. */ sewn?: boolean } = {}): void {
    const nu = exact ? columns : this.b.segments(columns, 1), nv = this.b.segments(rows, 1), points: Vec3[] = [], map: Vec2[] = [], faces: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const p = at(i / nu, j / nv), left = i > 0 ? points[points.length - 1]! : p, under = j > 0 ? points[(j - 1) * (nu + 1) + i]! : p, was = map[map.length - 1], low = map[(j - 1) * (nu + 1) + i];
      points.push(p);
      map.push(uv ? uv(i / nu, j / nv) : [i > 0 ? was![0] + length(subtract(p, left)) : 0, j > 0 ? low![1] + length(subtract(p, under)) : 0]);
      if (i > 0 && j > 0) faces.push(...(sewn ? quartered(i, j, nu, nv) : cut(i, j, nu)));
    }
    this.mesh(brush, points, map, points.map((_, i) => i), faces, dim && points.map(dim), undefined, sewn);
  }

  /** A top made of triangles, level or nearly so. It takes the light baked for the room, so what stands on it shades it as it does the floor. */
  laid(brush: Brush, at: readonly Vec3[], uv: readonly Vec2[], faces: readonly number[]): void {
    const { b } = this, { batch, tint, slot } = brush, xs = at.map((p) => p[0]), zs = at.map((p) => p[2]), x0 = Math.min(...xs), z1 = Math.max(...zs), w = Math.max(...xs) - x0, d = z1 - Math.min(...zs), top = Math.max(...at.map((p) => p[1])), up = b.directionToWorld([0, 1, 0]), right = b.directionToWorld([1, 0, 0]), chart = b.charts.length, base = batch.vertices, fit = (c: number): number => 0.002 + 0.996 * clamp(c);
    const slopes = at.some((p) => top - p[1] > 1e-4) ? at.map((): Vec3 => [0, 0, 0]) : null;
    if (slopes) for (let f = 0; f < faces.length; f += 3) { const [i, j, k] = [faces[f]!, faces[f + 1]!, faces[f + 2]!], n = cross(subtract(at[j]!, at[i]!), subtract(at[k]!, at[i]!)); for (const c of [i, j, k]) slopes[c] = add(slopes[c]!, n); }
    b.charts.push({ zone: batch.zone, origin: b.toWorld([x0, top, z1]), du: b.directionToWorld([w, 0, 0]), dv: b.directionToWorld([0, 0, -d]), normal: up });
    at.forEach((p, i) => { const q = b.toWorld(p), [u, v] = uv[i]!; batch.vertex(...q, ...(slopes ? b.directionToWorld(unit(slopes[i]!)) : up), ...right, 1, slot < 0 ? u : slot + fit(u), slot < 0 ? v : fit(v), tint, chart, (p[0] - x0) / w, (z1 - p[2]) / d); });
    for (let f = 0; f < faces.length; f += 3) batch.triangle(base + faces[f]!, base + faces[f + 1]!, base + faces[f + 2]!);
  }

  /** Wood or metal turned on a lathe: [radius, height] from bottom to top. */
  turned(brush: Brush, center: Vec3, profile: readonly Vec2[], { segments = 14, last = 'soft', first, along = true }: { segments?: number; /** `null` leaves it open. */ last?: 'soft' | 'hard' | null; first?: 'soft' | 'hard'; along?: boolean } = {}): void {
    const n = this.b.turns(segments, Math.max(...profile.map(([r]) => r)), 6);
    this.loft(brush, profile.map(([r, y]) => oval(r, r, n).map(([x, z]): Vec3 => [center[0] + x, center[1] + y, center[2] + z])), { along, ...(last ? { last } : {}), ...(first ? { first } : {}) });
  }

  /** A round bar through points. `radius` may change from 0 to 1 along it. */
  rod(brush: Brush, path: readonly Vec3[], radius: number | ((t: number) => number), { segments = 7, smooth = 0, closed = false, ends = 'hard' }: { segments?: number; smooth?: number; closed?: boolean; ends?: 'soft' | 'hard' | null } = {}): void {
    const n = this.b.segments(segments, Math.min(segments, 5)), size = typeof radius === 'number' ? () => radius : radius;
    this.run(path, smooth, closed, (side, rise, p, t) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, r = size(t); return add(p, add(scale(side, r * Math.cos(a)), scale(rise, r * Math.sin(a)))); }), brush, closed ? null : ends);
  }

  /** A flat bar with eased edges, `w` across and `t` through, `up` being the direction it is thin in. */
  bar(brush: Brush, path: readonly Vec3[], w: number, t: number, { up = [0, 1, 0], bevel = Math.min(0.003, w / 4, t / 4), smooth = 0, closed = false, ends = 'hard', taper = () => 1 }: { up?: Vec3; bevel?: number; smooth?: number; closed?: boolean; ends?: 'soft' | 'hard' | null; /** Width along the bar, as a share. */ taper?: (t: number) => number } = {}): void {
    this.run(path, smooth, closed, (side, rise, p, at) => {
      const x = w / 2 * taper(at), y = t / 2, e = Math.min(bevel, x * 0.9);
      return ([[x, -y + e], [x, y - e], [x - e, y], [-x + e, y], [-x, y - e], [-x, -y + e], [-x + e, -y], [x - e, -y]] as const).map(([a, c]) => add(p, add(scale(side, a), scale(rise, c))));
    }, brush, closed ? null : ends, up);
  }

  private run(path: readonly Vec3[], smooth: number, closed: boolean, ring: (side: Vec3, rise: Vec3, p: Vec3, t: number) => Vec3[], brush: Brush, ends: 'soft' | 'hard' | null, up?: Vec3): void {
    const points = smooth > 0 ? curve(path, this.b.segments(smooth, 1), closed) : path, m = points.length, at = (i: number): Vec3 => points[closed ? (i + m) % m : clamp(i, 0, m - 1)]!, loops: Vec3[][] = [];
    let last: Vec3 | null = null;
    for (let i = 0; i < (closed ? m + 1 : m); i++) {
      const dir = unit(subtract(at(i + 1), at(i - 1))), square = (v: Vec3): Vec3 => subtract(v, scale(dir, dot(v, dir))), wish = square(up ?? last ?? (Math.abs(dir[1]) > 0.8 ? [0, 0, -1] : [0, 1, 0]));
      // A bar that turns past the way it was held keeps rolling on with the bend.
      const rise: Vec3 = unit(last && (length(wish) < 0.3 || dot(unit(wish), last) < 0.6) ? square(last) : wish), side = cross(dir, rise);
      const before = unit(subtract(at(i), at(i - 1))), bend = closed || (i > 0 && i < m - 1) ? cross(before, dir) : [0, 0, 0] as const, much = length(bend), inward = unit(cross(bend, dir)), stretch = much > 1e-4 ? 1 / Math.max(0.4, dot(dir, before)) - 1 : 0;
      last = rise;
      // Joints are mitered: what lies across the bend is stretched to keep the bar's thickness.
      loops.push(ring(side, rise, at(i), i / (closed ? m : m - 1)).map((q) => (stretch > 0 ? add(q, scale(inward, dot(subtract(q, at(i)), inward) * stretch)) : q)));
    }
    this.loft(brush, loops, { along: true, ...(ends ? { first: ends, last: ends } : {}) });
  }

  /** A squared block with eased edges and the grain along its longest side. `skip` leaves out faces nobody sees; `shift` moves the grain, so neighbors differ. */
  brick(brush: Brush, min: Vec3, max: Vec3, { bevel = 0.002, skip = '', dim, shift = 0 }: { bevel?: number; skip?: string; dim?: (p: Vec3) => number; shift?: number } = {}): void {
    const size = subtract(max, min), e = Math.min(bevel, size[0] / 3, size[1] / 3, size[2] / 3), at: Vec3[] = [], uv: Vec2[] = [], faces: number[] = [], long = size[0] >= size[1] && size[0] >= size[2] ? 0 : size[1] >= size[2] ? 1 : 2;
    if (!(size[0] > 0 && size[1] > 0 && size[2] > 0)) return;
    const names = ['W', 'E', 'B', 'T', 'N', 'S'], id = (c: readonly number[], axis: number): number => (c[0]! + c[1]! * 2 + c[2]! * 4) * 3 + axis, gone = (axis: number, s: number): boolean => skip.includes(names[axis * 2 + s]!);
    for (let i = 0; i < 8; i++) for (let axis = 0; axis < 3; axis++) {
      const c = [i & 1, (i >> 1) & 1, (i >> 2) & 1], p = [0, 1, 2].map((k) => { const cut = k === axis || gone(k, c[k]!) ? 0 : e; return c[k] ? max[k]! - cut : min[k]! + cut; }) as unknown as Vec3, u = long !== axis ? long : (axis + 1) % 3, v = 3 - axis - u;
      at.push(p); uv.push([p[u]! + shift, p[v]! + shift * 0.37]);
    }
    for (let axis = 0; axis < 3; axis++) for (let s = 0; s < 2; s++) {
      if (gone(axis, s)) continue;
      const u = (axis + 1) % 3, v = (axis + 2) % 3, corner = (a: number, b: number): number => { const c = [0, 0, 0]; c[axis] = s; c[u] = a; c[v] = b; return id(c, axis); }, q = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)] as const;
      if (s === 1) faces.push(q[0], q[1], q[2], q[0], q[2], q[3]); else faces.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
    if (e > 1e-5) {
      for (let a = 0; a < 3; a++) for (let sa = 0; sa < 2; sa++) for (let sb = 0; sb < 2; sb++) {
        const b = (a + 1) % 3, c = (a + 2) % 3;
        if (gone(a, sa) || gone(b, sb)) continue;
        const p = [0, 0, 0], q = [0, 0, 0];
        p[a] = q[a] = sa; p[b] = q[b] = sb; q[c] = 1;
        const [i, j, k, l] = [id(p, a), id(p, b), id(q, b), id(q, a)];
        if ((sa === 1) === (sb === 1)) faces.push(i, j, k, i, k, l); else faces.push(i, k, j, i, l, k);
      }
      for (let i = 0; i < 8; i++) {
        const c = [i & 1, (i >> 1) & 1, (i >> 2) & 1];
        if (c.some((s, a) => gone(a, s))) continue;
        if ((c[0]! + c[1]! + c[2]!) % 2 === 1) faces.push(id(c, 0), id(c, 1), id(c, 2)); else faces.push(id(c, 0), id(c, 2), id(c, 1));
      }
    }
    this.mesh(brush, at, uv, at.map((_, i) => i), faces, dim && at.map(dim));
  }

  /** A board big enough to carry soft shading across it. `upright` runs its grain up. */
  board(brush: Brush, min: Vec3, max: Vec3, { bevel = 0.002, upright = false, skip = [], room = false }: { bevel?: number; upright?: boolean; skip?: readonly ('N' | 'S' | 'E' | 'W' | 'T' | 'B')[]; room?: boolean } = {}): void {
    // Where a face is left out the others run on to the board it meets.
    const more = (low: string, high: string, i: number): readonly [number, number] => [min[i]! - (skip.some((s) => s === low) ? bevel : 0), max[i]! + (skip.some((s) => s === high) ? bevel : 0)], [x0, x1] = more('W', 'E', 0), [y0, y1] = more('B', 'T', 1), [z0, z1] = more('N', 'S', 2);
    this.b.box(brush, [x0, y0, z0], [x1, y1, z1], { bevel, upright, skip, occlude: room });
    this.block(min, max);
  }

  /** Lays everything made on the bench into the home's batches. */
  done(): void {
    const rays = this.b.quality < 0.75 ? RAYS.filter((_, i) => i % 2 === 0) : RAYS, floor = this.origin[1], boxes = Float64Array.from(this.blocks.flatMap(({ min, max }) => [...min, ...max]));
    for (const { brush: { batch, tint }, at, normal, tangent, handed, uv, shade, faces, hangs } of this.parts) (hangs ? (build: () => void) => { this.b.swaying(build); } : (build: () => void) => { build(); })(() => {
      const base = batch.vertices;
      for (let j = 0, n = handed.length; j < n; j++) {
        const i = j * 3, x = at[i]!, y = at[i + 1]!, z = at[i + 2]!, nx = normal[i]!, ny = normal[i + 1]!, nz = normal[i + 2]!, rise = clamp((y - floor) / 0.3), under = clamp(0.75 - ny);
        const light = (1 - under * (0.42 - 0.3 * rise * (2 - rise))) * shade[j]! * (0.16 + 0.84 * this.open(x, y, z, nx, ny, nz, rays, boxes));
        batch.vertex(x, y, z, nx, ny, nz, tangent[i]!, tangent[i + 1]!, tangent[i + 2]!, handed[j] === -1 ? -1 : 1, uv[j * 2]!, uv[j * 2 + 1]!, tint, -1 - Math.round(clamp(light) * 255), 0, 0);
      }
      for (let f = 0; f < faces.length; f += 3) batch.triangle(base + faces[f]!, base + faces[f + 1]!, base + faces[f + 2]!);
    });
  }

  /**
   * What hangs close together lies on what hung there before, as cloth does. A map tells how far out the hanging things stand, a centimetre to a cell; each thing given to the function that comes
   * back is built as if it were alone and then moved forward, point by point, by as much as lies under it. Nothing comes further out than `most`.
   */
  layers(wide: number, high: number, most: number): (build: () => void) => void {
    const cell = 0.01, nx = Math.ceil(wide / cell) + 40, ny = Math.ceil(high / cell) + 30, x0 = -nx * cell / 2, y0 = -0.15, none = -1e6, front = new Float32Array(nx * ny).fill(none), soft = 0.05, [ax, ay, az] = this.axes;
    return (build) => {
      const from = this.parts.length; build(); const made = this.parts.slice(from), local = made.map(({ at }) => { const q = new Float64Array(at.length); for (let i = 0; i < at.length; i += 3) q.set(this.home([at[i]!, at[i + 1]!, at[i + 2]!]), i); return q; });
      /** Goes through the cells that the new things cover, with how far out they stand there. */
      const cover = (put: (cell: number, z: number) => void): void => made.forEach(({ faces }, m) => {
        const q = local[m]!, spot = (x: number, y: number, z: number): void => { if (x >= 0 && y >= 0 && x < nx && y < ny) put(y * nx + x, z); }, X = (i: number): number => (q[i]! - x0) / cell, Y = (i: number): number => (q[i + 1]! - y0) / cell;
        for (let i = 0; i < q.length; i += 3) spot(Math.floor(X(i)), Math.floor(Y(i)), q[i + 2]!);
        for (let f = 0; f < faces.length; f += 3) {
          const [i, j, l] = [faces[f]! * 3, faces[f + 1]! * 3, faces[f + 2]! * 3], xs = [X(i), X(j), X(l)], ys = [Y(i), Y(j), Y(l)], area = (xs[1]! - xs[0]!) * (ys[2]! - ys[0]!) - (xs[2]! - xs[0]!) * (ys[1]! - ys[0]!);
          if (Math.abs(area) < 1e-6) continue;
          for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
            const u = x + 0.5, v = y + 0.5, s = ((xs[1]! - u) * (ys[2]! - v) - (xs[2]! - u) * (ys[1]! - v)) / area, t = ((xs[2]! - u) * (ys[0]! - v) - (xs[0]! - u) * (ys[2]! - v)) / area;
            if (s >= 0 && t >= 0 && s + t <= 1) spot(x, y, s * q[i + 2]! + t * q[j + 2]! + (1 - s - t) * q[l + 2]!);
          }
        }
      });
      const back = new Float32Array(nx * ny).fill(-none); cover((c, z) => { if (z < back[c]!) back[c] = z; });
      let push = new Float32Array(nx * ny); let some = false;
      push.forEach((_, c) => { if (back[c]! < 1 && front[c]! > none) { push[c] = Math.max(0, front[c]! - back[c]! + 0.004); some ||= push[c]! > 0; } });
      if (some) {
        // Cloth bridges what lies under it: as far out as the highest within three centimetres, and even between.
        const pass = (step: number, r: number, highest: boolean): void => { push = push.map((_, c) => { let v = 0, n = 0; for (let e = -r; e <= r; e++) { const o = c + e * step; if (o < 0 || o >= push.length || (step === 1 && Math.floor(o / nx) !== Math.floor(c / nx))) continue; v = highest ? Math.max(v, push[o]!) : v + push[o]!; n++; } return highest ? v : v / n; }); };
        for (const step of [1, nx]) pass(step, 4, true);
        for (let i = 0; i < 2; i++) for (const step of [1, nx]) pass(step, 2, false);
      }
      const at = (x: number, y: number): number => { const u = clamp((x - x0) / cell - 0.5, 0, nx - 1.001), v = clamp((y - y0) / cell - 0.5, 0, ny - 1.001), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, c = j * nx + i; return (push[c]! * (1 - s) + push[c + 1]! * s) * (1 - t) + (push[c + nx]! * (1 - s) + push[c + nx + 1]! * s) * t; }, edge = most - soft, held = (z: number): number => (z <= edge ? z : edge + soft * (1 - Math.exp((edge - z) / soft)));
      made.forEach((part, m) => {
        const q = local[m]!;
        for (let i = 0; i < q.length; i += 3) {
          const x = q[i]!, y = q[i + 1]!, z = q[i + 2]!, to = held(z + (some ? at(x, y) : 0)), move = to - z;
          if (move === 0) continue;
          q[i + 2] = to; for (let k = 0; k < 3; k++) part.at[i + k]! += az[k]! * move;
          if (!some) continue;
          const n: Vec3 = [part.normal[i]!, part.normal[i + 1]!, part.normal[i + 2]!], out = dot(n, az), e = 0.01, sx = dot(n, ax) - out * (at(x + e, y) - at(x - e, y)) / (2 * e), sy = dot(n, ay) - out * (at(x, y + e) - at(x, y - e)) / (2 * e);
          part.normal.set(unit(add(add(scale(ax, sx), scale(ay, sy)), scale(az, out))), i);
        }
        // A sliver that came to lie the other way round is wound the other way.
        const { at: p, normal: v, faces: f } = part;
        for (let k = 0; k < f.length; k += 3) { const [i, j, l] = [f[k]! * 3, f[k + 1]! * 3, f[k + 2]! * 3], n = cross([p[j]! - p[i]!, p[j + 1]! - p[i + 1]!, p[j + 2]! - p[i + 2]!], [p[l]! - p[i]!, p[l + 1]! - p[i + 1]!, p[l + 2]! - p[i + 2]!]); if (n[0] * (v[i]! + v[j]! + v[l]!) + n[1] * (v[i + 1]! + v[j + 1]! + v[l + 1]!) + n[2] * (v[i + 2]! + v[j + 2]! + v[l + 2]!) < 0) { const o = f[k + 1]!; f[k + 1] = f[k + 2]!; f[k + 2] = o; } }
      });
      cover((c, z) => { if (z > front[c]!) front[c] = z; });
    };
  }

  private home(p: Vec3): Vec3 { const q = subtract(p, this.origin); return [dot(q, this.axes[0]), dot(q, this.axes[1]), dot(q, this.axes[2])]; }

  private readonly near: number[] = [];
  /** Share of the light around a point that the piece's own volumes leave. */
  private open(wx: number, wy: number, wz: number, ax: number, ay: number, az: number, rays: readonly Vec3[], boxes: Float64Array): number {
    const [u, v, w] = this.axes, [ox, oy, oz] = this.origin, qx = wx - ox, qy = wy - oy, qz = wz - oz;
    const nx = ax * u[0] + ay * u[1] + az * u[2], ny = ax * v[0] + ay * v[1] + az * v[2], nz = ax * w[0] + ay * w[1] + az * w[2];
    let px = qx * u[0] + qy * u[1] + qz * u[2] + nx * 0.012, py = qx * v[0] + qy * v[1] + qz * v[2] + ny * 0.012, pz = qx * w[0] + qy * w[1] + qz * w[2] + nz * 0.012, count = 0, free = 1;
    // A box only stands for a shape: a surface that dips into one is shaded from where its normal leaves it, and one buried deep is dark.
    for (let k = 0; k < boxes.length; k += 6) {
      const x0 = boxes[k]!, y0 = boxes[k + 1]!, z0 = boxes[k + 2]!, x1 = boxes[k + 3]!, y1 = boxes[k + 4]!, z1 = boxes[k + 5]!;
      if (px <= x0 || px >= x1 || py <= y0 || py >= y1 || pz <= z0 || pz >= z1) continue;
      const out = Math.min((nx > 0 ? x1 - px : px - x0) / Math.max(1e-9, Math.abs(nx)), (ny > 0 ? y1 - py : py - y0) / Math.max(1e-9, Math.abs(ny)), (nz > 0 ? z1 - pz : pz - z0) / Math.max(1e-9, Math.abs(nz))) + 5e-4;
      free = Math.min(free, 0.24 + 0.76 * clamp((0.085 - out) / 0.035));
      px += nx * out; py += ny * out; pz += nz * out;
    }
    const facing = nx * px + ny * py + nz * pz, { near } = this;
    for (let k = 0; k < boxes.length; k += 6) {
      const x0 = boxes[k]!, y0 = boxes[k + 1]!, z0 = boxes[k + 2]!, x1 = boxes[k + 3]!, y1 = boxes[k + 4]!, z1 = boxes[k + 5]!;
      if (px > x0 - REACH && px < x1 + REACH && py > y0 - REACH && py < y1 + REACH && pz > z0 - REACH && pz < z1 + REACH && nx * (nx > 0 ? x1 : x0) + ny * (ny > 0 ? y1 : y0) + nz * (nz > 0 ? z1 : z0) > facing) near[count++] = k;
    }
    if (count === 0) return free;
    const flat = Math.abs(ny) > 0.9, l = 1 / (flat ? Math.hypot(ny, nz) : Math.hypot(nx, nz)), sx = flat ? 0 : nz * l, sy = flat ? -nz * l : 0, sz = flat ? ny * l : -nx * l, tx = ny * sz - nz * sy, ty = nz * sx - nx * sz, tz = nx * sy - ny * sx;
    let blocked = 0;
    for (const [a, b, c] of rays) {
      const ix = 1 / (sx * a + tx * b + nx * c || 1e-9), iy = 1 / (sy * a + ty * b + ny * c || 1e-9), iz = 1 / (sz * a + tz * b + nz * c || 1e-9);
      let hit = REACH;
      for (let j = 0; j < count; j++) {
        const k = near[j]!, x0 = (boxes[k]! - px) * ix, x1 = (boxes[k + 3]! - px) * ix, y0 = (boxes[k + 1]! - py) * iy, y1 = (boxes[k + 4]! - py) * iy, z0 = (boxes[k + 2]! - pz) * iz, z1 = (boxes[k + 5]! - pz) * iz;
        const from = Math.max(0, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), to = Math.min(hit, Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
        if (from < to) hit = from;
      }
      blocked += 1 - hit / REACH;
    }
    return (1 - blocked / rays.length) * free;
  }
}

/** Turns a maker into a piece's `build`. */
export const made = (make: (k: Shop, p: Piece) => void) => (p: Piece): void => { const k = new Shop(p); make(k, p); k.done(); };
