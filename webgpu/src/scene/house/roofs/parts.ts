import type { Brush, MeshBuilder, QuadOptions, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import type { House } from '../context';
import { Outside } from '../shell/outside';
import { blend, lightnessOf, roofSurface } from '../surfaces';
import type { Side } from '../types';
import { lengthwise } from '../walls';
import { WALL_OUT } from '../metric';
import { SKY } from '../context';
import { SCRAP, SIDES, around4, edgeOf, grown, sizeOf, solidsAt, top, visible, type Bounds, type EdgeKind, type RoofFace, type RoofModel } from './model';
import { loftOf } from './placed';
import { at, holds, overlap, rectangle, side as leftOf, spans, type Convex, type Edge, type Linear, type Region } from './polygon';

/** Thickness of a parapet. */
export const PARAPET = 0.24;
/** How far the roofing of a slope hangs past the boards under it, and the thickness of the board along an eave. */
export const LIP = 0.035, BOARD = 0.022;
/** How far the edge of a slab without a parapet reaches in under it. */
export const RIM = 0.03;
/** Height of the parapet around a flat roof. */
export const parapetOf = (m: RoofModel): number => (m.lidded ? 0 : m.roof.parapet ?? 0.35);

/** What the builders of a roof share. */
export interface Kit { house: House; b: MeshBuilder; models: readonly RoofModel[]; outside: Outside; free: readonly FreeEdge[]; /** Whether a ceiling hangs under them. */ ceiled?: boolean }

/** Runs `build` with +X from one point toward another and +Z level, to the right of travel seen from above. It gets the distance and the rise per metre of plan. */
export function lay(b: MeshBuilder, from: Vec3, to: Vec3, build: (length: number, rise: number) => void): void {
  const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2], flat = Math.hypot(dx, dz), deg = 180 / Math.PI;
  b.place(from, Math.atan2(-dz, dx) * deg, () => build(Math.hypot(flat, dy), dy / flat), { roll: Math.atan2(dy, flat) * deg });
}

type EndAt = (z: number, y: number) => number;
export interface ExtrudeOptions { /** The section is a line with the solid on its left, not a closed outline. */ open?: boolean; caps?: readonly [boolean, boolean]; bake?: boolean }
/** A section of [out, up] points run along +X; each end lies where its function puts each point of the section. */
export function extrude(b: MeshBuilder, brush: Brush, section: readonly Vec2[], start: EndAt, end: EndAt, { open = false, caps = [true, true], bake = false }: ExtrudeOptions = {}): void {
  const area = section.reduce((sum, p, i) => { const q = section[(i + 1) % section.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0), line = !open && area < 0 ? [...section].reverse() : section;
  line.forEach(([z, y], i) => {
    if (open && i === line.length - 1) return;
    const [w, v] = line[(i + 1) % line.length]!;
    if (Math.hypot(w - z, v - y) > 1e-5) b.polygon(brush, [[start(z, y), y, z], [end(z, y), y, z], [end(w, v), v, w], [start(w, v), v, w]], { bake });
  });
  if (open) return;
  if (caps[0]) b.polygon(brush, line.map(([z, y]): Vec3 => [start(z, y), y, z]), { bake: false });
  if (caps[1]) b.polygon(brush, [...line].reverse().map(([z, y]): Vec3 => [end(z, y), y, z]), { bake: false });
}

export interface RunOptions extends ExtrudeOptions { /** Metres each end goes on for each metre out: 1 miters an outside corner, -1 an inside one. */ miter?: readonly [number, number]; /** Carries both ends on. */ extend?: readonly [number, number] }
/** A section run from one point to another, its ends cut plumb. The section's height is measured square to the run. */
export function run(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, section: readonly Vec2[], { miter = [0, 0], extend = [0, 0], ...options }: RunOptions = {}): void {
  lay(b, from, to, (length, rise) => extrude(b, brush, section, (z, y) => y * rise - miter[0] * z - extend[0], (z, y) => length + y * rise + miter[1] * z + extend[1], options));
}

/** Closes the first and the last end of a run whose section is an outline. */
export function stopEnds(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, section: readonly Vec2[], [first, last]: readonly [boolean, boolean]): void {
  const area = section.reduce((sum, p, i) => { const q = section[(i + 1) % section.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0), line = area < 0 ? [...section].reverse() : section;
  lay(b, from, to, (length) => {
    if (first) b.polygon(brush, line.map(([z, y]): Vec3 => [0, y, z]), { bake: false });
    if (last) b.polygon(brush, [...line].reverse().map(([z, y]): Vec3 => [length, y, z]), { bake: false });
  });
}

/** A flat board section from z0 to z1 and y0 to y1 with its outer long edges eased. */
export const board = (z0: number, z1: number, y0: number, y1: number, ease = 0.003): Vec2[] => [[z0, y0], [z1 - ease, y0], [z1, y0 + ease], [z1, y1 - ease], [z1 - ease, y1], [z0, y1]];

/** The shapes of a region at the height a function gives them. */
export function sheet(b: MeshBuilder, brush: Brush, region: Region<unknown>, height: Linear, up: boolean, options: QuadOptions = {}): void {
  const lift = (ring: readonly Vec2[]): Vec3[] => { const points = ring.map(([x, z]): Vec3 => [x, at(height, x, z), z]); return up ? points.reverse() : points; };
  for (const { outline, holes } of region.shapes) b.polygon(brush, lift(outline), { ...options, holes: holes.map(lift) });
}
export const raised = (f: Linear, by: number): Linear => ({ ...f, c: f.c + by });

/**
 * A stretch of a roof's own edge with nothing beyond it, along the top of the roofing, with the open side to the right of travel.
 * eave: the low edge of a slope. high: the top edge of a lean-to. rake: a sloping edge. rim: the edge of a flat roof.
 */
export interface FreeEdge { model: RoofModel; face: RoofFace; side: Side; kind: 'eave' | 'high' | 'rake' | 'rim'; from: Vec3; to: Vec3; /** 1 where it turns an outside corner into another level edge, -1 at an inside one. */ miter: [number, number]; /** Whether it ends in a rake. */ rake: [boolean, boolean]; /** The slope a parapet runs into there. */ into: [RoofFace | null, RoofFace | null] }

const isSide = (tag: EdgeKind): tag is Side => tag === 'N' || tag === 'E' || tag === 'S' || tag === 'W';
const OUT: Record<Side, Vec2> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };

export function freeEdges(models: readonly RoofModel[]): FreeEdge[] {
  const out: FreeEdge[] = [];
  for (const model of models) for (const face of model.faces) for (const e of face.region.edges) {
    if (!isSide(e.tag)) continue;
    const height = top(model, face), side = e.tag;
    for (const [p, q] of clear(model, face, e, models).map(([s, t]) => [pointAt(e, t), pointAt(e, s)] as const)) {
      const from: Vec3 = [p[0], at(height, ...p), p[1]], to: Vec3 = [q[0], at(height, ...q), q[1]], level = Math.abs(from[1] - to[1]) < 2e-3;
      out.push({ model, face, side, kind: face.side === null ? 'rim' : !level ? 'rake' : side === face.side ? 'eave' : 'high', from, to, miter: [0, 0], rake: [false, false], into: [null, null] });
    }
  }
  const same = (p: Vec3, q: Vec3): boolean => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 6e-3;
  for (const e of out) for (const i of [0, 1] as const) {
    const p = i === 0 ? e.from : e.to, away: Vec2 = i === 0 ? [e.from[0] - e.to[0], e.from[2] - e.to[2]] : [e.to[0] - e.from[0], e.to[2] - e.from[2]];
    for (const o of out) {
      if (o === e || o.side === e.side || !(same(o.from, p) || same(o.to, p))) continue;
      const outer = away[0] * OUT[o.side][0] + away[1] * OUT[o.side][1] > 0;
      if (o.kind === 'rake') e.rake[i] = true; else if (e.kind === 'rim' && o.kind === 'eave' && !outer && parapetOf(e.model) > 0) e.into[i] = o.face; else if (e.kind !== 'rake') e.miter[i] = outer ? 1 : -1;
    }
  }
  return out;
}
/** The parts of an edge where no other roof goes on at the same height, as distances from its start. */
function clear(model: RoofModel, face: RoofFace, { a, b, tag }: Edge<EdgeKind>, models: readonly RoofModel[]): [number, number][] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]), n = OUT[tag as Side], step = 0.04, shift = (p: Vec2): Vec2 => [p[0] + n[0] * step, p[1] + n[1] * step], height = top(model, face);
  let left: [number, number][] = [[0, length]];
  for (const o of models) {
    if (o === model || o.beam || o.type === 'glass') continue;
    for (const g of o.faces) for (const [s0, t0] of spans(g.region, shift(a), shift(b))) {
      const rise = (d: number): number => { const x = a[0] + (b[0] - a[0]) * d / length, z = a[1] + (b[1] - a[1]) * d / length; return at(top(o, g), x, z) - at(height, x, z); }, r0 = rise(s0), climb = rise(t0) - r0, mid = r0 + climb / 2;
      // The edge of a slab shows under one that lies on it and reaches further.
      if (mid < -0.1 || mid > o.deck + o.cover + (model.lidded ? -0.05 : 0)) continue;
      // A slope that climbs along an eave closes it only from where it has come up to it.
      const met = s0 + (t0 - s0) * Math.min(1, Math.max(0, (-0.02 - r0) / climb)), lower = tag === face.side && Math.abs(climb) > 0.05 && Math.min(r0, r0 + climb) < -0.02, s = lower && climb > 0 ? met : s0, t = lower && climb < 0 ? met : t0;
      left = left.flatMap(([p, q]): [number, number][] => (t <= p || s >= q ? [[p, q]] : [[p, s], [t, q]])).filter(([p, q]) => q - p > 0.03);
    }
  }
  return left;
}
const pointAt = ({ a, b }: Edge<EdgeKind>, d: number): Vec2 => { const length = Math.hypot(b[0] - a[0], b[1] - a[1]); return d < 1e-6 ? a : d > length - 1e-6 ? b : [a[0] + (b[0] - a[0]) * d / length, a[1] + (b[1] - a[1]) * d / length]; };
/** The parts of a roof's own edge that another roof carries on at about the same height. */
export function joined(models: readonly RoofModel[], model: RoofModel, face: RoofFace, e: Edge<EdgeKind>): Edge<EdgeKind>[] {
  const length = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), out: Edge<EdgeKind>[] = [];
  let from = 0;
  for (const [p, q] of [...clear(model, face, e, models), [length, length] as const]) { if (p - from > 0.02) out.push({ a: pointAt(e, from), b: pointAt(e, p), tag: e.tag }); from = q; }
  return out;
}

/** A point on a side's wall: along it, up, and out of it. */
export const onSide = (s: Side, line: number, u: number, y: number, out = 0): Vec3 => (s === 'N' || s === 'S' ? [u, y, line + (s === 'S' ? out : -out)] : [line + (s === 'E' ? out : -out), y, u]);

/** Zone of the garden an edge faces. */
export const facingZone = (house: House, side: Side, x: number, z: number): Zone => house.yardAt(x + OUT[side][0] * 0.8, z + OUT[side][1] * 0.8);
export const outwardOf = (side: Side): Vec2 => OUT[side];

const spread = (hex: string): number => { const n = Number.parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255]; return Math.max(...c) - Math.min(...c); };
/** Paint of the boards along a roof's edges. */
export function trimOf({ palette }: House, m: RoofModel): string {
  if (m.roof.trim) return m.roof.trim;
  if (m.type === 'glass') return '#1b1f24';
  return m.type !== 'flat' && lightnessOf(palette.trim) < 0.5 && lightnessOf(palette.wall) > 0.55 && spread(palette.trim) > 14 ? blend(palette.wall, '#ffffff', 0.62) : palette.trim;
}
/** Whether a color is that of bare boards. */
export function isWood(color: string): boolean { const n = Number.parseInt(color.slice(1), 16), light = lightnessOf(color); return (n >> 16) - (n & 255) > 34 && light > 0.1 && light < 0.72; }
/** Undersides: stained boards when the spec gives a wood color, painted ones otherwise. */
export function soffitOf(house: House, m: RoofModel): Surface {
  const color = m.roof.soffit ?? blend(trimOf(house, m), '#ffffff', 0.2), wood = m.roof.soffit !== undefined && isWood(color);
  return wood ? { finish: 'cedar', color } : m.type === 'flat' ? { finish: 'paint', color } : { finish: 'shiplap', color };
}
/** Single tiles of a clay roof, without the picture of whole rows. */
export const clayOf = (m: RoofModel): Surface => ({ finish: 'clay', color: m.color });
export const roofingOf = (m: RoofModel): Surface => roofSurface(m.clay ? 'slate' : m.finish, m.color);

/** A strip along an edge, on the side that is kept, from `from` to `w` in from it. */
export const strip = ({ a, b }: Pick<Edge<EdgeKind>, 'a' | 'b'>, w: number, from = 0): Convex<EdgeKind> => { const n = leftOf(a, b); return { points: [[a[0] + n.a * from, a[1] + n.b * from], [b[0] + n.a * from, b[1] + n.b * from], [b[0] + n.a * w, b[1] + n.b * w], [a[0] + n.a * w, a[1] + n.b * w]], tags: ['', '', '', ''] }; };

const SPECK = 4e-4;
/** The back of a roof over the storeys that carry it, which shades what is under it, and boards wherever it hangs free of them, `up` from its lower edge. */
export function underside({ b, house, free }: Kit, m: RoofModel, face: RoofFace, up = 0, mouths: readonly Convex<EdgeKind>[] = []): void {
  const f = { ...face, cuts: face.cuts.filter((c) => !c.shallow) };
  const box = (r: Bounds): Convex<EdgeKind> => rectangle(r.x0, r.z0, r.x1, r.z1, ['', '', '', '']), inner = overlap(f.whole, box(m.walls)), carried = m.carriers.map((v) => box(grown(v.bounds, WALL_OUT)));
  // They end at the boards along its open edges.
  const halved = SIDES.some((s) => m.roof.ends?.[s] === 'half-hip'), border = m.finish === 'thatch' ? 0.136 : f.side !== null ? LIP + BOARD / 2 : parapetOf(m) > 0 ? 0 : RIM, lips = border > 0 ? free.filter((e) => e.face === face || (halved && e.model === m)).map((e) => strip({ a: [e.to[0], e.to[2]], b: [e.from[0], e.from[2]] }, border, -0.01)) : [];
  const back = raised(f.under, 0.02), eaves = raised(f.under, up), rooms = [...solidsAt(house, back), ...mouths], below = [...solidsAt(house, eaves), ...lips], plain = b.batch(SKY, { finish: 'paint', color: '#6f675c' }), boards = soffitOf(house, m);
  // Under a wide overhang one sees that glass in a gable stands back from the face of the wall: the boards go on to it.
  const { x0, z0, x1, z1 } = m.walls, bands = m.carriers.length === 0 || m.roof.rake === undefined ? [] : (m.roof.gableGlass ?? []).filter((s) => m.outside[s] && (m.ends[s] === 'gable' || m.ends[s] === 'high')).map((s) => box({ x0: s === 'E' ? x1 - 0.13 : x0, z0: s === 'S' ? z1 - 0.13 : z0, x1: s === 'W' ? x0 + 0.13 : x1, z1: s === 'N' ? z0 + 0.13 : z1 }));
  bands.forEach((c, i) => { const part = overlap(f.whole, c); if (part) sheet(b, b.batch(house.yardAt((c.points[0]![0] + c.points[2]![0]) / 2, (c.points[0]![1] + c.points[2]![1]) / 2), boards), visible(f, part, [...below, ...bands.slice(0, i)], SPECK), eaves, false); });
  // Small pieces between them count too: through a gap in the boards one would see the sky.
  carried.forEach((c, i) => { const part = inner && overlap(inner, c); if (part) sheet(b, plain, visible(f, part, [...rooms, ...bands, ...carried.slice(0, i)], SPECK), back, false, { bake: false }); });
  for (const patch of [...around4(f.whole, m.walls), ...(inner ? [inner] : [])]) {
    const n = patch.points.length, cx = patch.points.reduce((sum, p) => sum + p[0], 0) / n, cz = patch.points.reduce((sum, p) => sum + p[1], 0) / n;
    const seen = visible(f, patch, patch === inner ? [...below, ...carried] : below, SPECK), middle = (ring: readonly Vec2[], c: 0 | 1): number => ring.reduce((sum, p) => sum + p[c], 0) / ring.length;
    // Under the eave between two gables small pieces would hang in the air, with no roof over them.
    const shapes = seen.shapes.filter(({ outline: o }) => patch === inner || sizeOf(o) > SCRAP || holds(f.region, middle(o, 0), middle(o, 1)));
    sheet(b, b.batch(house.yardAt(cx, cz), boards), { shapes, edges: seen.edges }, eaves, false);
  }
  shadeUnder(b, m, f, loftOf(house, m) !== null);
}
/** Boxes that shade the walls and windows under the eaves, and a loft that shows, in steps along the slope. */
function shadeUnder(b: MeshBuilder, m: RoofModel, f: RoofFace, loft: boolean): void {
  for (const s of f.side === null ? SIDES : [f.side]) for (const inward of loft ? [false, true] : [false]) {
    const wall = edgeOf(m.walls, s), along = lengthwise(s) === 'x', far = f.whole.points.map((p) => (along ? p[1] : p[0])), out = (inward ? (s === 'N' || s === 'W' ? Math.max(...far) : Math.min(...far)) : edgeOf(m.over, s)) - wall, n = f.side === null ? 1 : Math.max(1, Math.round(Math.abs(out) / 0.5));
    if ((!inward && !m.outside[s]) || Math.abs(out) < 0.15) continue;
    for (let i = 0; i < n; i++) {
      const p = wall + out * i / n, q = wall + out * (i + 1) / n, patch = along ? rectangle<EdgeKind>(m.walls.x0, Math.min(p, q), m.walls.x1, Math.max(p, q), ['', '', '', '']) : rectangle<EdgeKind>(Math.min(p, q), m.walls.z0, Math.max(p, q), m.walls.z1, ['', '', '', '']);
      for (const { outline } of visible(f, patch).shapes) {
        if (outline.length !== 4) continue;
        const xs = outline.map((c) => c[0]), zs = outline.map((c) => c[1]), heights = outline.map((c) => at(f.under, ...c)), low = Math.max(...heights) + 0.015;
        b.occluder([Math.min(...xs), low, Math.min(...zs)], [Math.max(...xs), Math.max(low + 0.05, Math.min(...heights) + m.deck), Math.max(...zs)]);
      }
    }
  }
}
/** Sheet lead, as it lies in valleys and round large dormers. */
export const LEAD: Surface = { finish: 'aluminium', color: '#777d80' };
/** Folded metal in the color of the roof: flashings, valleys, drips. */
export const metalOf = (m: RoofModel): Surface => (m.finish === 'copper' ? { finish: 'patina' } : m.finish === 'zinc' ? { finish: 'aluminium', color: blend(m.color, '#5c6468', 0.3) } : m.finish === 'seam' || m.finish === 'corrugated' ? { finish: 'aluminium', color: blend(m.color, '#1c1e20', 0.12) } : { finish: 'paint', color: blend(m.color, '#3d4144', m.finish === 'slate' ? 0.7 : 0.45) });

/** Cladding of the wall under a side of a roof. */
export function wallUnder({ house, outside }: Kit, m: RoofModel, side: Side): Surface {
  const line = edgeOf(m.walls, side), across = lengthwise(side) === 'x', [n0, n1] = OUT[side], u = across ? (m.walls.x0 + m.walls.x1) / 2 : (m.walls.z0 + m.walls.z1) / 2;
  const x = across ? u : line - n0 * 0.4, z = across ? line - n1 * 0.4 : u, near = [...m.carriers].sort((p, q) => gap(p.bounds, x, z) - gap(q.bounds, x, z))[0];
  if (!near) return outside.cladding({ level: house.levels[house.levels.length - 1]!, volume: house.levels[house.levels.length - 1]!.spec.footprint[0]! }, side, line, u, m.plate - 0.05);
  return outside.cladding({ level: near.level, volume: near.rect }, side, edgeOf(near.bounds, side), u, m.plate - 0.05);
}
const gap = (r: { x0: number; z0: number; x1: number; z1: number }, x: number, z: number): number => Math.max(r.x0 - x, x - r.x1, 0) + Math.max(r.z0 - z, z - r.z1, 0);
