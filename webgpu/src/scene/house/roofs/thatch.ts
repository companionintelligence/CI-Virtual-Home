import { cross, subtract, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import { triangulate } from '../../geometry/triangulate';
import { SKY } from '../context';
import { blend } from '../surfaces';
import { FACING } from '../walls';
import { alcove, cladOf } from './dormers';
import type { EdgeKind, RoofFace, RoofModel } from './model';
import { pane } from './pane';
import { facingZone, outwardOf, roofingOf, trimOf, type FreeEdge, type Kit } from './parts';
import { capOf, dormerWell, type Dormer } from './placed';
import { at, overlap, rectangle, without, type Convex, type Edge } from './polygon';

/** Radius of the rounded top of an edge, how far the cut face under it leans back to the wall, and the depth of a coat of reed over a window. */
const ROUND = 0.12, LEAN = 0.13, OVER_WINDOW = 0.36;
/** Metres of height over which two slopes run into each other, and a slope into the swelling over a window. */
const SOFT = 0.5, SWELL = 0.4;
/** Largest and smallest cells of the surface, and those along the curve over a window. */
const COARSE = 0.5, FINE = 0.2, CURVED = 0.1;
/** The boards under an overhang end this far in from its edge. */
export const THATCH_RIM = LEAN + 0.006;

/** The part of the boards under it that shows below the cut face. */
const SHOWN = 0.35;

const softMin = (a: number, b: number, k: number): number => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k / 4; };
/** How much lower a rounded edge lies `d` metres in from it. */
const rounded = (d: number, r: number): number => (d >= r ? 0 : d <= 0 ? r - d * 6 : r - Math.sqrt(r * r - (r - d) * (r - d)));
const bell = (v: number): number => (v <= 0 ? 1 : v >= 1 ? 0 : (1 + Math.cos(Math.PI * v)) / 2);

/** The reed over a window, which the roof swells up to and falls away from on both sides. `q` counts along the wall from its middle, `t` up the plan from where the slope starts. */
interface Brow { d: Dormer; /** Its lower edge. */ lip: number; /** To each side as far as it stands over the slope. */ half: number; /** Where the slope has long risen over it. */ back: number; top(q: number, t: number): number; under(q: number): number; local(x: number, z: number): Vec2 }
/** How far reed hangs out over a window. */
const PEAK = 0.34;
function browOf(m: RoofModel, d: Dormer): Brow {
  const along = d.side === 'N' || d.side === 'S', inward = d.side === 'S' || d.side === 'E' ? -1 : 1, high = d.eave - d.base, flat = d.w / 2 - 0.05, ends = along ? [m.walls.x0, m.walls.x1] : [m.walls.z0, m.walls.z1], tail = Math.max(0.6, Math.min(1.25 + high * 0.6, Math.min(d.u - ends[0]!, ends[1]! - d.u) - flat)), peak = high + 0.06 + OVER_WINDOW, low = -0.55;
  const top = (q: number, t: number): number => { const far = Math.abs(q); return d.base + low + (peak - low) * bell((far - flat) / tail) + 0.1 * bell(far / flat) + (t - d.front) * 0.1; };
  return { d, lip: d.front - PEAK, half: flat + tail, back: d.front + (peak + 0.1 + SWELL) / (d.face.tan - 0.1) + 0.05, top, under: (q) => top(q, d.front) - OVER_WINDOW, local: (x, z) => (along ? [x - d.u, (z - d.line) * inward] : [z - d.u, (x - d.line) * inward]) };
}

/** The upper surface of a thatched roof: slopes without a sharp line in them, rounded off at every open edge. */
class Reed {
  readonly brows: Brow[];
  /** Where the cells of its surface end, which its edges share. */
  gx: number[] = [];
  gz: number[] = [];
  private readonly edges: readonly { a: Vec2; b: Vec2 }[];
  constructor(readonly m: RoofModel, free: readonly FreeEdge[]) {
    this.brows = m.placed.dormers.map((d) => browOf(m, d));
    this.edges = free.filter((e) => e.model === m).map((e) => ({ a: [e.from[0], e.from[2]], b: [e.to[0], e.to[2]] }));
  }
  /** The slopes alone, `soft` metres of height rounded where they meet. */
  slopes(x: number, z: number, soft = SOFT): number { const { faces, deck, cover } = this.m; return faces.map((f) => at(f.under, x, z)).reduce((p, q) => softMin(p, q, soft)) + deck + cover; }
  private inFrom(x: number, z: number): number {
    const { over } = this.m, near = this.edges.reduce((least, { a, b }) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.min(least, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); }, Infinity);
    return x < over.x0 || x > over.x1 || z < over.z0 || z > over.z1 ? -near : near;
  }
  /** Height over a point; `above` tells on which side of the edge of a brow it is asked for. */
  height(x: number, z: number, above: boolean): number {
    let y = this.slopes(x, z) - rounded(this.inFrom(x, z), ROUND);
    if (above) for (const w of this.brows) {
      const [q, t] = w.local(x, z);
      if (Math.abs(q) > w.half + 0.4 || t < w.lip - 0.05 || t > w.back) continue;
      // Right at its edge it stands clear of the slope; further in the two run into each other.
      const slope = y, over = -softMin(-y, -w.top(q, t), 0.03 + (SWELL - 0.03) * Math.min(1, Math.max(0, (t - w.lip) / 0.6))), stands = w.top(q, w.lip) - this.slope(w, w.lip);
      y = Math.max(slope, over - rounded(t - w.lip, ROUND * Math.min(1, Math.max(0.02, stands / 0.3))) * Math.min(1, Math.max(0, stands / 0.12)));
    }
    return y;
  }
  /** The slope a brow stands in, `t` metres in. */
  slope({ d }: Brow, t: number): number { return d.base + (t - d.front) * d.face.tan; }
  normal(x: number, z: number, above: boolean): Vec3 {
    const e = 0.012, h = (i: number, k: number): number => this.height(x + i * e, z + k * e, above), dx = h(1, 0) - h(-1, 0), dz = h(0, 1) - h(0, -1), l = Math.hypot(dx, 2 * e, dz);
    return [-dx / l, 2 * e / l, -dz / l];
  }
}
const known = new WeakMap<RoofModel, Reed>();
const reedOf = (kit: Kit, m: RoofModel): Reed => { let r = known.get(m); if (!r) known.set(m, r = new Reed(m, kit.free)); return r; };

/** The cut ends of reed: lighter than its weathered back, and without a direction. */
const cutOf = (m: RoofModel): Surface => ({ finish: 'cork', color: blend(m.color, '#c9ad7c', 0.3) });

/** Triangles without those that a mitred corner or a thin end leaves no room for. */
const whole = (points: readonly Vec3[], triangles: readonly [number, number, number][]): [number, number, number][] => triangles.filter(([i, j, k]) => { const [p, q, r] = [points[i]!, points[j]!, points[k]!]; return Math.hypot(...cross(subtract(q, p), subtract(r, p))) > 1e-7; });

/** Lines between two ends, close where they are told to be. */
function lines(from: number, to: number, stops: readonly number[], close: readonly (readonly [number, number, number?])[], scale: number): number[] {
  const all = [...new Set([from, to, ...stops, ...close.flatMap(([a, b]) => [a, b])].filter((v) => v >= from && v <= to).map((v) => Math.round(v * 1e4) / 1e4))].sort((p, q) => p - q), out: number[] = [all[0]!];
  for (const [i, q] of all.slice(1).entries()) {
    const p = all[i]!, mid = (p + q) / 2, n = Math.max(1, Math.ceil((q - p) / (close.reduce((size, [a, b, own = FINE]) => (mid > a && mid < b ? Math.min(size, own) : size), COARSE) * scale) - 0.05));
    for (let k = 1; k <= n; k++) out.push(p + (q - p) * k / n);
  }
  return out;
}

/** A roof of reed: one soft skin over all its slopes and windows, a cut face along its edges, and a block of sedge along the ridge. */
export function buildThatch(kit: Kit, m: RoofModel): void {
  const { b } = kit, reed = reedOf(kit, m), brush = b.batch(SKY, roofingOf(m)), scale = 1 / Math.max(0.4, b.quality), { over } = m, rim = [0, 0.012, 0.045, ROUND], xs: number[] = [over.x0, over.x1].flatMap((v, i) => rim.map((r) => v + (i ? -r : r))), zs: number[] = [over.z0, over.z1].flatMap((v, i) => rim.map((r) => v + (i ? -r : r))), nearX: [number, number, number?][] = [], nearZ: [number, number, number?][] = [];
  for (const f of m.faces) for (const [i, tag] of f.whole.tags.entries()) if (tag.startsWith('fold ')) {
    const p = f.whole.points[i]!, q = f.whole.points[(i + 1) % f.whole.points.length]!;
    // Along a ridge the cells are close across it, along a hip both ways.
    if (Math.abs(p[0] - q[0]) > 0.01) nearZ.push([Math.min(p[1], q[1]) - 0.24, Math.max(p[1], q[1]) + 0.24]);
    if (Math.abs(p[1] - q[1]) > 0.01) nearX.push([Math.min(p[0], q[0]) - 0.24, Math.max(p[0], q[0]) + 0.24]);
  }
  for (const w of reed.brows) {
    const { d } = w, along = d.side === 'N' || d.side === 'S', inward = d.side === 'S' || d.side === 'E' ? -1 : 1, far = w.back, line = (t: number): number => d.line + inward * t, [us, ts, nearU, nearT] = along ? [xs, zs, nearX, nearZ] : [zs, xs, nearZ, nearX];
    ts.push(...rim.map((r) => line(w.lip + r))); us.push(d.u);
    nearU.push([d.u - w.half - 0.2, d.u + w.half + 0.2, CURVED]); nearT.push([Math.min(line(w.lip), line(far)), Math.max(line(w.lip), line(far))]);
  }
  const gx = reed.gx = lines(over.x0, over.x1, xs, nearX, scale), gz = reed.gz = lines(over.z0, over.z1, zs, nearZ, scale);
  for (const f of m.faces) skin(b, brush, reed, f, gx, gz);
  for (const e of kit.free) if (e.model === m) cutFace(kit, reed, e);
}

function skin(b: MeshBuilder, brush: Brush, reed: Reed, f: RoofFace, gx: readonly number[], gz: readonly number[]): void {
  // Under a brow the skin goes on over the window's room.
  const wells = reed.brows.map((w) => dormerWell(w.d)), cuts = f.cuts.filter((c) => !(c.tags[0] === 'curb' && wells.some((r) => c.points.some((p) => Math.abs(p[0] - r.x) < 1e-6 && Math.abs(p[1] - r.z) < 1e-6))));
  const spots: Vec3[] = [], normals: Vec3[] = [], triangles: [number, number, number][] = [], ids = new Map<string, number>(), [ox, oz] = outwardOf(f.side!), lean = Math.hypot(1, f.tan);
  const vertex = ([x, z]: Vec2, above: boolean): number => {
    const key = `${Math.round(x * 2e3)},${Math.round(z * 2e3)},${above}`, old = ids.get(key);
    if (old !== undefined) return old;
    spots.push([x, reed.height(x, z, above), z]); normals.push(reed.normal(x, z, above)); ids.set(key, spots.length - 1);
    return spots.length - 1;
  };
  const lay = (outline: readonly Vec2[], holes: readonly (readonly Vec2[])[], above: boolean): void => {
    const all = [...outline, ...holes.flat()].map((p) => vertex(p, above));
    // Seen from above, x to the right and z down, a positive outline runs clockwise.
    for (const [i, j, k] of triangulate(outline, holes)) if (all[i] !== all[j] && all[j] !== all[k] && all[i] !== all[k]) triangles.push([all[i]!, all[k]!, all[j]!]);
  };
  for (let i = 0; i + 1 < gx.length; i++) for (let k = 0; k + 1 < gz.length; k++) {
    const cell: Convex<EdgeKind> = rectangle(gx[i]!, gz[k]!, gx[i + 1]!, gz[k + 1]!, ['', '', '', '']), part = overlap(cell, f.whole);
    if (!part) continue;
    const x = (gx[i]! + gx[i + 1]!) / 2, z = (gz[k]! + gz[k + 1]!) / 2, above = reed.brows.some((w) => { const t = w.local(x, z)[1]; return t > w.lip && t < w.back; });
    // A lower roof that runs in under a brow takes the slope away there, not the reed that stands clear over both, as far as it comes down to the slope beside it.
    const clear = above && reed.brows.some((w) => [gx[i]!, x, gx[i + 1]!].some((u) => [gz[k]!, z, gz[k + 1]!].some((v) => { const [q, t] = w.local(u, v); return t > w.lip && t < w.back && Math.abs(q) < w.half && w.top(q, t) > reed.slope(w, t); }))), here = clear ? cuts.filter((c) => !c.tags.includes('under')) : cuts;
    if (!here.some((c) => overlap(part, c))) lay(part.points, [], above); else for (const { outline, holes } of without(part, here).shapes) lay(outline, holes, above);
  }
  b.skin(brush, spots, normals, spots.map(([x, y, z]): Vec2 => [x * oz - z * ox, (y * f.tan - x * ox - z * oz) / lean]), [oz, 0, -ox], triangles);
}

/** The face of the cut reed along an open edge, a little convex, and the board behind its foot. */
function cutFace(kit: Kit, reed: Reed, e: FreeEdge): void {
  const { b, house, free } = kit, { m } = reed, brush = b.batch(SKY, cutOf(m)), a: Vec2 = [e.from[0], e.from[2]], c: Vec2 = [e.to[0], e.to[2]], long = Math.hypot(c[0] - a[0], c[1] - a[1]), d: Vec2 = [(c[0] - a[0]) / long, (c[1] - a[1]) / long], [ox, oz] = outwardOf(e.side);
  const turns = (p: Vec2): boolean => free.some((o) => o !== e && o.model === m && o.side !== e.side && [o.from, o.to].some((q) => Math.hypot(q[0] - p[0], q[2] - p[1]) < 0.01)), ends = [turns(a), turns(c)] as const, own = Math.abs(d[0]) > 0.5 ? reed.gx.map((x) => (x - a[0]) * d[0]) : reed.gz.map((z) => (z - a[1]) * d[1]), stops = [0, ...own.filter((s) => s > 1e-3 && s < long - 1e-3), long].sort((p, q) => p - q);
  const place = (s: number, back: number): Vec2 => { const u = Math.min(long - (ends[1] ? back : 0), Math.max(ends[0] ? back : 0, s)); return [a[0] + d[0] * u - ox * back, a[1] + d[1] * u - oz * back]; }, rows = [[0, 0], [0.006, 0.3], [0.035, 0.72], [LEAN, 1]] as const;
  const points: Vec3[] = [], triangles: [number, number, number][] = [], foot: Vec3[] = [], base: Vec3[] = [];
  for (const s of stops) {
    const p = place(s, 0), q = place(s, LEAN), high = reed.height(...p, true), low = Math.min(high - 0.05, m.under(...q) + m.deck * SHOWN);
    for (const [back, k] of rows) { const [x, z] = place(s, back); points.push([x, high + (low - high) * k, z]); }
    foot.push([q[0], low, q[1]]); base.push([q[0], m.under(...q) + (m.lift > m.deck * SHOWN ? m.lift + 0.012 : m.lift - 0.012), q[1]]);
  }
  for (let i = 0; i + 1 < stops.length; i++) for (let k = 0; k + 1 < rows.length; k++) { const p = i * rows.length + k, q = p + rows.length; triangles.push([p, p + 1, q + 1], [p, q + 1, q]); }
  b.mesh(brush, points, whole(points, triangles), 60, { bake: false });
  const board = b.batch(facingZone(house, e.side, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2), { finish: 'paintedWood', color: trimOf(house, m) });
  // Between rafters that show the boards lie higher than the reed's foot, and it is seen from behind.
  b.polygon(board, [...base, ...foot.reverse()], { bake: false });
}

/** A block of sedge bent over the ridge, cut in scallops along its lower edges and held down by split hazel. */
export function thatchRidge(kit: Kit, m: RoofModel, e: Edge<EdgeKind>): void {
  const { b } = kit, reed = reedOf(kit, m), brush = b.batch(SKY, { ...roofingOf(m), color: blend(m.color, '#6f5f45', 0.25) }), long = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), d: Vec2 = [(e.b[0] - e.a[0]) / long, (e.b[1] - e.a[1]) / long], n: Vec2 = [-d[1], d[0]];
  // It bends down over the top of a hip, and stops at a gable's edge.
  const past = ([x, z]: Vec2, s: number): number => { const q: Vec2 = [x + d[0] * s * 0.5, z + d[1] * s * 0.5], { over } = m; return q[0] > over.x0 && q[0] < over.x1 && q[1] > over.z0 && q[1] < over.z1 ? 0.34 : -0.02; }, s0 = -past(e.a, -1), s1 = long + past(e.b, 1), size = s1 - s0, waves = Math.max(2, Math.round(size / 0.62)), wide = (u: number): number => 0.6 - 0.09 * Math.abs(Math.cos(Math.PI * u * waves)), THICK = 0.07;
  const spot = (u: number, v: number, up: number): Vec3 => { const s = s0 + size * u, x = e.a[0] + d[0] * s + n[0] * v, z = e.a[1] + d[1] * s + n[1] * v; return [x, reed.slopes(x, z) + up, z]; }, columns = waves * 8;
  const crown = (k: number): number => THICK - rounded((1 - Math.abs(k)) * 0.6, 0.03);
  b.grid(brush, columns, 10, (u, v) => { const k = 1 - 2 * v; return spot(u, k * wide(u), crown(k)); }, { shade: () => 1 });
  const cut = b.batch(SKY, cutOf(m));
  for (const s of [-1, 1]) b.grid(cut, columns, 1, (u, v) => spot(s > 0 ? 1 - u : u, s * wide(u), THICK - 0.03 - (THICK + 0.04) * v), { shade: () => 0.8 });
  for (const u of [0, 1]) b.grid(cut, 10, 1, (k, v) => spot(u, (u ? 2 * k - 1 : 1 - 2 * k) * wide(u), crown(2 * k - 1) - (THICK + 0.12) * v), { shade: () => 0.8 });
  // Rods along it and crossed between them.
  const was = b.small; b.small = true;
  const hazel = b.batch(SKY, { finish: 'bark', color: '#8d6b48' }), rod = (from: Vec2, to: Vec2): void => { const steps = Math.max(1, Math.round(Math.abs(to[0] - from[0]) * size / 1.6)); b.tube(hazel, Array.from({ length: steps + 1 }, (_, i) => { const k = i / steps; return spot(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, THICK + 0.006); }), 0.009, { segments: 5, caps: false }); };
  const [u0, u1] = [Math.max(0.05, -s0 - 0.03) / size, 1 - Math.max(0.05, s1 - long - 0.03) / size];
  for (const s of [-1, 1]) {
    for (const v of [0.17, 0.42]) rod([u0, s * v], [u1, s * v]);
    const cells = Math.max(2, Math.round((u1 - u0) * size / 0.3)), along = (i: number): number => u0 + (u1 - u0) * i / cells;
    if (b.quality > 0.6) for (let i = 0; i < cells; i++) for (const [p, q] of [[0.17, 0.42], [0.42, 0.17]] as const) rod([along(i), s * p], [along(i + 1), s * q]);
  }
  b.small = was;
}

/** A window under the brow of a thatched roof: its wall, the reed's cut edge over it, and the room behind. */
export function brow(kit: Kit, m: RoofModel, d: Dormer): void {
  const { b, house } = kit, reed = reedOf(kit, m), w = reed.brows.find((o) => o.d === d)!, along = d.side === 'N' || d.side === 'S', inward = d.side === 'S' || d.side === 'E' ? -1 : 1, line = d.line + inward * d.front, origin: Vec3 = along ? [d.u, d.base, line] : [line, d.base, d.u], zone = facingZone(house, d.side, origin[0], origin[2]), tan = d.face.tan, high = d.eave - d.base, cut = b.batch(SKY, cutOf(m)), paint = trimOf(house, m);
  let half = w.half;
  while (half > 0.2 && w.under(half) < d.base) half -= 0.01;
  const holeW = d.w - 0.3, holeY = 0.12, lid = d.room ? capOf(d.room) - d.base : Infinity, holeH = Math.min(high - holeY - 0.07, lid - holeY - 0.08), n = b.segments(28, 14), qs = Array.from({ length: n + 1 }, (_, i) => (i / n * 2 - 1) * half), under = (q: number): number => w.under(q) - d.base;
  b.place(origin, FACING[d.side], () => {
    // Its boards run up behind the reed.
    b.polygon(b.batch(zone, cladOf(kit, m, d)), [[-half - 0.3, -0.12, 0], [half + 0.3, -0.12, 0], [half + 0.3, -0.03, 0], ...[...qs].reverse().map((q): Vec3 => [q, Math.max(-0.04, under(q)) + 0.035, 0]), [-half - 0.3, -0.03, 0]], { holes: [[[-holeW / 2, holeY, 0], [holeW / 2, holeY, 0], [holeW / 2, holeY + holeH, 0], [-holeW / 2, holeY + holeH, 0]]], bake: false });
    pane(b, holeW, holeY, holeH, { zone, trim: { finish: 'paintedWood', color: paint }, sash: { finish: 'paintedWood', color: paint }, lights: Math.max(1, Math.round(holeW / 0.62)), grid: [1, holeH > 0.8 ? 3 : 2], casing: 0.05, ...(d.room ? { room: d.room.zone } : { back: { finish: 'linen', color: '#c9c2b2' } }) });
    // The slope goes on under the brow up to the wall; over it hangs the reed.
    const wide = w.half + 0.1;
    b.polygon(b.batch(SKY, roofingOf(m)), [[-wide, -PEAK * tan, PEAK], [wide, -PEAK * tan, PEAK], [wide, 0.004, 0], [-wide, 0.004, 0]], { bake: false });
    const flip = d.side === 'N' || d.side === 'E' ? -1 : 1, lip = (q: number): number => { const [x, z] = [origin[0] + (along ? q * flip : -inward * PEAK), origin[2] + (along ? -inward * PEAK : q * flip)]; return reed.height(x, z, true) - d.base; }, floor = (z: number): number => -z * tan - 0.01, reach = w.half + 0.3;
    const foot = (q: number): number => Math.max(floor(PEAK), Math.min(lip(q) - 0.004, under(q)));
    // It ends where the skin's cells end.
    const own = (along ? reed.gx : reed.gz).map((v) => (v - d.u) * flip).filter((q) => Math.abs(q) < reach).sort((p, q) => p - q), rows = 4, points: Vec3[] = [], below: Vec3[] = [];
    for (const q of own) {
      const y1 = lip(q), y0 = foot(q);
      for (let k = 0; k < rows; k++) { const t = k / (rows - 1); points.push([q, y1 + (y0 - y1) * t, PEAK - 0.05 * t * t * t]); }
      for (let k = 0; k < 3; k++) { const z = (PEAK - 0.05) * (1 - k / 2); below.push([q, k === 0 ? y0 : Math.max(floor(z), Math.min(y0 + (under(q) - y0) * k / 2, under(q))), z]); }
    }
    const sheet = (wide: number): [number, number, number][] => own.slice(1).flatMap((_, i) => Array.from({ length: wide - 1 }, (__, k): [number, number, number][] => { const p = i * wide + k, q = p + wide; return [[p, p + 1, q + 1], [p, q + 1, q]]; }).flat());
    b.mesh(cut, points, whole(points, sheet(rows)), 60, { bake: false });
    b.mesh(cut, below, whole(below, sheet(3)), 60, { bake: false });
    if (d.room) { alcove(kit, m, d, tan, holeW, holeY, holeH); house.glazing.push({ center: b.toWorld([0, holeY + holeH / 2, 0]), width: holeW - 0.1, height: holeH - 0.1, outward: b.directionToWorld([0, 0, 1]), zone: d.room.zone }); }
  });
}
