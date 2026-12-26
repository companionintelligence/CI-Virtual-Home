import type { Brush, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SKY, contains, type House } from '../context';
import { WALL_OUT } from '../metric';
import { pierMark } from '../shell/outside';
import type { Side } from '../types';
import { wallPoint, type WallHole } from '../walls';
import { face } from './ends';
import { SIDES, around4, edgeOf, isTerrace, top, volumesOf, within, type Bounds, type Cut, type EdgeKind, type RoofFace, type RoofModel } from './model';
import { wayOf } from '../features/balcony';
import { PARAPET, RIM, facingZone, metalOf, onSide, parapetOf, roofingOf, run, sheet, soffitOf, stopEnds, trimOf, underside, wallUnder, type FreeEdge, type Kit } from './parts';
import { buildPlanted } from './planted';
import { at, overlap, rectangle, spans, type Edge, type Linear } from './polygon';

/** The coping's thickness; how far the edge of a slab stands off the wall, farther where the slab hangs free, and its lower half behind the upper one; how far its metal rises over the roofing. */
const COPING = 0.05, EDGE = 0.022, PROUD = 0.07, STEP = 0.016, STOP = 0.045;

export function buildFlat(kit: Kit, m: RoofModel): void {
  const { b } = kit, { part } = b, f = m.faces[0]!, [carrier] = m.carriers;
  if (carrier && !m.beam) b.part = pierMark(kit.house, carrier.level, carrier.rect) ?? part;
  if (!m.lidded) {
    if (m.roof.planted) buildPlanted(kit, m); else for (const region of [f.region, ...f.covered]) sheet(b, b.batch(SKY, roofingOf(m)), region, top(m, f), true);
    for (const e of f.region.edges) if (e.tag === 'wall') upstand(kit, m, f, e);
  }
  underside(kit, m, f);
  for (const c of f.cuts) if (c.shallow) dipped(kit, m, f, c, c.shallow);
  if (!m.lidded && soffitOf(kit.house, m).finish === 'paint') joints(kit, m, f);
  for (const e of kit.free) if (e.model === m) for (const [part, low] of gated(kit.house, e)) rim(kit, part, low);
  if (isTerrace(kit.house, m) && kit.house.holes.some((h) => leadsOut(kit.house, h, m))) terrace(kit, m, f);
  b.part = part;
}

/** The edge of a slab where the boards of another roof dip into it: from its underside up to them. */
function dipped(kit: Kit, m: RoofModel, f: RoofFace, cut: Cut, boards: Linear): void {
  const { house } = kit, part = overlap(f.whole, cut);
  if (part) for (const s of SIDES) {
    const edge = edgeOf(m.over, s), level = s === 'N' || s === 'S', us = part.points.filter((p) => Math.abs(p[level ? 1 : 0] - edge) < 1e-3).map((p) => p[level ? 0 : 1]), u0 = Math.min(...us), u1 = Math.max(...us), point = (u: number): Vec2 => (level ? [u, edge] : [edge, u]), low = at(f.under, ...point(u0)), high = (u: number): number => Math.min(at(boards, ...point(u)), low + m.deck + m.cover);
    if (us.length < 2 || u1 - u0 < 0.03 || Math.max(high(u0), high(u1)) - low < 0.02 || kit.outside.solid(onSide(s, edge, (u0 + u1) / 2, low + 0.02, 0.06))) continue;
    face(kit, s, edge, 0, { shapes: [{ outline: [[u0, low], [u1, low], [u1, high(u1)], [u0, high(u0)]], holes: [] }], edges: [] }, { finish: 'paint', color: trimOf(house, m) }, facingZone(house, s, ...point((u0 + u1) / 2)));
  }
}

/** Whether a door opens onto a roof with no floor of its own at its foot. */
function leadsOut({ walkable }: House, h: WallHole, m: RoofModel): boolean {
  const [x, , z] = wallPoint(h.run, h.at, 0, WALL_OUT + 0.4);
  return !h.beyond && (h.kind === 'door' || h.kind === 'slider') && within(m.over, x, z) && Math.abs(m.top(x, z) - h.sill) < 0.3 && !walkable.some(({ rect, y }) => contains(rect, x, z) && Math.abs(y - h.sill) < 0.6);
}
/** The floor of a roof that a door leads to, up to a little way from its edges. */
function terrace({ house, free }: Kit, m: RoofModel, f: RoofFace): void {
  const off = (s: Side): number => (!free.some((e) => e.model === m && e.side === s) ? 0 : parapetOf(m) > 0 ? PARAPET + 0.04 : 0.4), { x0, z0, x1, z1 } = m.over, ends = (points: readonly Vec2[]): Bounds => { const xs = points.map((p) => p[0]), zs = points.map((p) => p[1]); return { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) }; };
  const left = f.cuts.reduce((all, c) => all.flatMap((r) => around4(r, ends(c.points))), [rectangle<EdgeKind>(x0 + off('W'), z0 + off('N'), x1 - off('E'), z1 - off('S'), ['', '', '', ''])]);
  for (const { points } of left) { const r = ends(points); if (r.x1 - r.x0 > 0.3 && r.z1 - r.z0 > 0.3) house.walkable.push({ rect: { x: r.x0, z: r.z0, w: r.x1 - r.x0, d: r.z1 - r.z0 }, y: m.top(r.x0, r.z0) }); }
}

/** An edge in parts where a terrace on this roof has ways out through it: there it has no parapet. */
function gated(house: House, e: FreeEdge): (readonly [FreeEdge, boolean])[] {
  const i = e.side === 'N' || e.side === 'S' ? 0 : 2, [p, q] = [e.from[i], e.to[i]], low = Math.min(p, q), high = Math.max(p, q);
  const ways = parapetOf(e.model) <= 0 ? [] : (house.spec.features ?? []).flatMap((f) => (f.type === 'terrace' && 'gates' in f && Math.abs(house.level(f.level).floor - e.from[1]) < 0.4 ? (f.gates ?? []).filter((g) => g.side === e.side).map(wayOf) : [])).filter(([a, z]) => a < high - 0.05 && z > low + 0.05);
  if (ways.length === 0) return [[e, false]];
  const stops = [low, ...ways.flat().filter((v) => v > low + 0.02 && v < high - 0.02).sort((a, z) => a - z), high], point = (v: number): Vec3 => { const t = (v - p) / (q - p); return [e.from[0] + (e.to[0] - e.from[0]) * t, e.from[1], e.from[2] + (e.to[2] - e.from[2]) * t]; };
  return stops.slice(1).map((end, k) => {
    const start = stops[k]!, [a, z] = q > p ? [start, end] : [end, start], first = a === p, last = z === q;
    return [{ ...e, from: point(a), to: point(z), miter: [first ? e.miter[0] : 0, last ? e.miter[1] : 0], into: [first ? e.into[0] : null, last ? e.into[1] : null], rake: [first && e.rake[0], last && e.rake[1]] }, ways.some(([u, v]) => (start + end) / 2 > u && (start + end) / 2 < v)] as const;
  });
}

/** The edge of a flat roof: a parapet with its coping, or the edge of the slab in two steps under folded metal. */
function rim(kit: Kit, edge: FreeEdge, low = false): void {
  const { b, house } = kit, { model: m, side, from: [x0, y0, z0], to: [x1, y1, z1] } = edge, high = low ? 0 : parapetOf(m), long = Math.hypot(x1 - x0, z1 - z0), on: Vec2 = [(x1 - x0) / long, (z1 - z0) / long];
  // A parapet goes on into a slope until that has risen over it.
  const [before, after] = edge.into.map((f) => (f ? (high + COPING + 0.02) / f.tan : 0)) as [number, number], e: FreeEdge = { ...edge, from: [x0 - on[0] * before, y0, z0 - on[1] * before], to: [x1 + on[0] * after, y1, z1 + on[1] * after] };
  const zone = facingZone(house, side, (x0 + x1) / 2, (z0 + z1) / 2), color = trimOf(house, m), trim = b.batch(zone, { finish: 'paint', color }), metal = b.batch(zone, { finish: 'aluminium', color });
  // Over a room the edge of a slab ends at the ceiling.
  const over = volumesOf(house).filter((v) => v.floor < m.plate - 1 && v.level.ceiling < e.from[1] && [0.02, 0.5, 0.98].some((k) => within(v.bounds, e.from[0] + (e.to[0] - e.from[0]) * k, e.from[2] + (e.to[2] - e.from[2]) * k, WALL_OUT - 0.01)));
  const full = m.deck + m.cover, slab = Math.min(full, ...over.map((v) => e.from[1] - Math.min(v.level.ceiling, v.top) - 0.012)), hangs = Math.abs(edgeOf(m.over, side) - edgeOf(m.walls, side)) > 0.02 || !m.outside[side];
  // The rest of its length closes down to the underside.
  if (slab < full - 0.005) run(b, trim, e.from, e.to, [[0, -full], [0, 0.002 - slab]], { open: true, miter: e.miter });
  if (high <= 0) {
    const split = slab * 0.56, back = EDGE - STEP, out = hangs && !m.lidded && slab >= 0.17 ? PROUD : EDGE;
    run(b, trim, e.from, e.to, slab < 0.17 ? [[-RIM, -slab], [out - 0.004, -slab], [out, -slab + 0.004], [out, 0], [-RIM, 0]] : [[-RIM, -slab], [back - 0.004, -slab], [back, -slab + 0.004], [back, -split], [out - 0.004, -split], [out, -split + 0.004], [out, 0], [-RIM, 0]], { miter: e.miter, bake: true });
    if (!m.lidded) folded(kit, metal, e, (o) => [[out - 0.002, -0.085], [out + 0.014 + o, -0.08], [out + 0.014 + o, STOP - 0.007], [out + 0.007 + o, STOP + o], [-0.055, STOP + o], [-0.105, 0.002 + o]]);
    return;
  }
  const wall = b.batch(zone, wallUnder(kit, m, side)), inside = b.batch(SKY, wallUnder(kit, m, side));
  if (hangs) run(b, trim, e.from, e.to, [[0, -slab], [0.006, -slab], [0.01, -slab + 0.004], [0.01, 0.016], [0.006, 0.02], [0, 0.02]], { miter: e.miter, bake: true });
  // On from the top of the wall under it.
  run(b, wall, e.from, e.to, [[0, hangs ? 0 : Math.max(-slab, m.plate - e.from[1])], [0, high]], { open: true, miter: e.miter, bake: true });
  run(b, inside, e.from, e.to, [[-PARAPET, high], [-PARAPET, 0]], { open: true, miter: e.miter, bake: true });
  if (high > 0.2) run(b, b.batch(SKY, roofingOf(m)), e.from, e.to, [[-PARAPET, Math.min(0.17, high - 0.04)], [-PARAPET - 0.012, Math.min(0.165, high - 0.045)], [-PARAPET - 0.012, 0.05], [-PARAPET - 0.06, 0.003]], { open: true, miter: e.miter });
  // Its lower edge turns back to the wall, or one would look up through it at the sky.
  const coping = (o: number): Vec2[] => [[0, high - 0.036], [0.022 + o, high - 0.03], [0.022 + o, high + COPING - 0.006], [0.015 + o, high + COPING + o], [-PARAPET - 0.015 - o, high + COPING - 0.012 + o], [-PARAPET - 0.022 - o, high + COPING - 0.019], [-PARAPET - 0.022 - o, high - 0.03]];
  folded(kit, metal, e, coping);
  // Where it stops short of a corner and of any wall, one sees its end.
  const stands = ([x, y, z]: Vec3, way: 1 | -1): boolean => !kit.outside.solid([x + on[0] * way * 0.05 + on[1] * PARAPET / 2, y + high * 0.6, z + on[1] * way * 0.05 - on[0] * PARAPET / 2]), shown = [before === 0 && e.miter[0] === 0 && stands(e.from, -1), after === 0 && e.miter[1] === 0 && stands(e.to, 1)] as const;
  if (shown[0] || shown[1]) { stopEnds(b, wall, e.from, e.to, [[0, 0], [0, high - 0.03], [-PARAPET, high - 0.03], [-PARAPET, 0]], shown); stopEnds(b, metal, e.from, e.to, coping(0).slice(1), shown); }
}
/** Sheet metal along an edge, in lengths with a strip over each joint. The section is given for a layer a little farther out, and starts with the hem, which the strips lack. */
function folded({ b }: Kit, metal: Brush, { from, to, miter }: FreeEdge, section: (out: number) => Vec2[]): void {
  run(b, metal, from, to, section(0), { open: true, miter });
  const long = Math.hypot(to[0] - from[0], to[2] - from[2]), n = Math.round(long / 2.9), at = (d: number): Vec3 => [from[0] + (to[0] - from[0]) * d / long, from[1], from[2] + (to[2] - from[2]) * d / long];
  b.small = true;
  for (let i = 1; i < n; i++) run(b, metal, at(long * i / n - 0.035), at(long * i / n + 0.035), section(0.003).slice(1), { open: true });
  b.small = false;
}

/** Metres a strip at the foot of a wall goes on at the ends of its edge for each metre it stands out: 1 round a corner of the wall, -1 in a corner between two. */
function turns({ region }: RoofFace, e: Edge<EdgeKind>): [number, number] {
  const near = (p: Vec2, q: Vec2): boolean => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 6e-3, way = ({ a, b }: Edge<EdgeKind>): Vec2 => [b[0] - a[0], b[1] - a[1]], toRight = ([x, z]: Vec2, [u, v]: Vec2): number => x * v - z * u;
  const turn = (p: Edge<EdgeKind> | undefined, q: Edge<EdgeKind> | undefined): number => { const side = p && q ? toRight(way(p), way(q)) : 0; return Math.abs(side) < 1e-4 ? 0 : side > 0 ? -1 : 1; }, walls = region.edges.filter((o) => o !== e && o.tag === 'wall');
  return [turn(walls.find((o) => near(o.b, e.a)), e), turn(e, walls.find((o) => near(o.a, e.b)))];
}
/** The roofing turned up a taller wall under a strip of metal. It leaves the doors that open onto the roof free. */
function upstand({ b, house }: Kit, m: RoofModel, f: RoofFace, e: Edge<EdgeKind>): void {
  const { a, b: c } = e, ends = turns(f, e), y = top(m, f).c, axis = Math.abs(c[0] - a[0]) > Math.abs(c[1] - a[1]) ? 0 : 1, long = Math.abs(c[axis] - a[axis]), sign = c[axis] > a[axis] ? 1 : -1, at = (d: number): Vec3 => (axis === 0 ? [a[0] + sign * d, y, a[1]] : [a[0], y, a[1] + sign * d]);
  let left: Vec2[] = [[0, long]];
  for (const h of house.holes) {
    if ((h.run.side === 'N' || h.run.side === 'S') !== (axis === 0) || h.sill > y + 0.18 || h.head < y + 1.2 || Math.abs(wallPoint(h.run, 0, 0, WALL_OUT)[axis === 0 ? 2 : 0] - a[1 - axis]!) > 0.06) continue;
    const middle = (h.at - a[axis]) * sign, p = middle - h.w / 2 - 0.02, q = middle + h.w / 2 + 0.02;
    left = left.flatMap(([s, t]): Vec2[] => (q <= s || p >= t ? [[s, t]] : [[s, p], [q, t]]));
  }
  for (const [s, t] of left) if (t - s > 0.05) {
    const miter: Vec2 = [s === 0 ? ends[0] : 0, t === long ? ends[1] : 0];
    run(b, b.batch(SKY, roofingOf(m)), at(s), at(t), [[0.06, 0.003], [0.014, 0.05], [0.014, 0.15]], { open: true, miter });
    run(b, b.batch(SKY, metalOf(m)), at(s), at(t), [[0.014, 0.143], [0.02, 0.14], [0.02, 0.162], [0, 0.172]], { open: true, miter });
  }
}

/** The gap a plain soffit keeps from the wall, and the joints between its sheets. */
function joints({ b, house }: Kit, m: RoofModel, f: RoofFace): void {
  b.small = true;
  for (const s of SIDES) {
    const wall = edgeOf(m.walls, s), edge = edgeOf(m.over, s), deep = Math.abs(edge - wall), along = s === 'N' || s === 'S', lo = along ? m.over.x0 : m.walls.z0, hi = along ? m.over.x1 : m.walls.z1, y = f.under.c - 0.0015, plan = (u: number, out: number): Vec2 => { const p = onSide(s, wall, u, 0, out); return [p[0], p[2]]; };
    if (deep < 0.2 || !m.outside[s]) continue;
    const [mx, mz] = plan((lo + hi) / 2, deep / 2), dark = b.batch(house.yardAt(mx, mz), { finish: 'paint', color: '#2b2a28' }), line = (p: Vec2, q: Vec2, half: number): void => {
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / long, dz = (q[1] - p[1]) / long;
      for (const [i, j] of spans(f.region, p, q)) b.polygon(dark, [[p[0] + dx * i - dz * half, y, p[1] + dz * i + dx * half], [p[0] + dx * i + dz * half, y, p[1] + dz * i - dx * half], [p[0] + dx * j + dz * half, y, p[1] + dz * j - dx * half], [p[0] + dx * j - dz * half, y, p[1] + dz * j + dx * half]], { bake: false });
    };
    line(plan(along ? m.walls.x0 : lo, 0.02), plan(along ? m.walls.x1 : hi, 0.02), 0.008);
    const n = Math.max(1, Math.round((hi - lo) / 2.4));
    for (let i = 1; i < n; i++) { const u = lo + (hi - lo) * i / n; line(plan(u, 0.03), plan(u, deep - 0.01), 0.003); }
  }
  b.small = false;
}
