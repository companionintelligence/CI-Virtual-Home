import { buttressPlots } from '../features/parts/buttress';
import type { MeshBuilder, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { contains, type House } from '../context';
import { frontsOf } from '../facade/front';
import { baysOf } from '../features/bay';
import { porchesOf } from '../features/porch';
import { WALL_OUT } from '../metric';
import { part } from '../shell/joinery';
import { markOf } from '../shell/outside';
import type { Rect } from '../types';
import { FACING } from '../walls';
import { edgeOf, top, type RoofModel } from './model';
import { LIP, extrude, facingZone, lay, onSide, run, trimOf, type FreeEdge, type Kit } from './parts';
import { at, holds } from './polygon';

type Shape = 'ogee' | 'half' | 'box';
const SHAPES: Partial<Record<string, Shape>> = { cottage: 'half', mediterranean: 'half', tropical: 'half', modern: 'box', 'mid-century': 'box', scandi: 'box', industrial: 'box' };
/** The outside of each trough from its back over the bottom to its lip, out from the board behind it and up from its rim. */
const OUTSIDE: Record<Shape, readonly Vec2[]> = {
  ogee: [[0, 0], [0, -0.115], [0.062, -0.115], [0.069, -0.106], [0.074, -0.084], [0.094, -0.062], [0.112, -0.05], [0.119, -0.034], [0.119, 0]],
  half: [], box: [[0, 0], [0, -0.1], [0.107, -0.1], [0.11, -0.097], [0.11, 0]],
};
const R = 0.062, STAND = 0.045, APART = 1.9, PIPE = { w: 0.036, d: 0.026, r: 0.036 };

function sections(b: MeshBuilder, shape: Shape): { outside: readonly Vec2[]; wall: Vec2[]; middle: number; deep: number } {
  const n = b.segments(9, 5), arc = (r: number): Vec2[] => Array.from({ length: n + 1 }, (_, i): Vec2 => { const a = Math.PI * (1 + i / n); return [R + 0.004 + Math.cos(a) * r, Math.sin(a) * r]; }), outside = shape === 'half' ? arc(R) : OUTSIDE[shape], t = 0.005, front = outside[outside.length - 1]![0], low = Math.min(...outside.map((p) => p[1]));
  // The lip is rolled over, and the inside follows the outside a sheet's thickness in.
  const inner = shape === 'half' ? arc(R - t).reverse() : [[front - t, -0.009], [front - t, -0.034], ...(shape === 'ogee' ? [[0.064, low + 0.02] as Vec2] : []), [shape === 'ogee' ? 0.058 : front - t, low + t], [t, low + t], [t, 0]] as Vec2[];
  return { outside, wall: [...outside, ...(shape === 'half' ? [[front + 0.009, -0.002], [front + 0.009, 0.007], [front - t, 0.007]] as Vec2[] : [[front - 0.014, 0], [front - 0.014, -0.009]] as Vec2[]), ...inner], middle: shape === 'half' ? R + 0.004 : 0.055, deep: -low };
}

const wears = (m: RoofModel): boolean => !m.beam && m.type !== 'glass' && m.type !== 'flat' && (m.roof.gutters ?? m.finish !== 'tile') && m.finish !== 'thatch';

/** Gutters along the low edges of sloping roofs, and the pipes that lead down from them. */
export function buildGutters(kit: Kit): void {
  const { b, house } = kit, shape = SHAPES[house.palette.style.key] ?? 'ogee', section = sections(b, shape), taken: Vec3[] = [];
  // The little water that falls on a half hip drips off its edge.
  const eaves = kit.free.filter((e) => e.kind === 'eave' && e.model.ends[e.side] !== 'gable' && wears(e.model) && Math.hypot(e.to[0] - e.from[0], e.to[2] - e.from[2]) > 0.4), entry = house.holes.find((h) => h.entry), door: Vec2 = entry ? (entry.run.side === 'N' || entry.run.side === 'S' ? [entry.at, entry.run.line] : [entry.run.line, entry.at]) : [0, 0];
  for (const e of eaves) {
    const { model: m } = e, metal = b.batch(facingZone(house, e.side, (e.from[0] + e.to[0]) / 2, (e.from[2] + e.to[2]) / 2), metalOfGutter(house, m)), rim = -m.cover * Math.cos(Math.atan(e.face.tan)) - 0.012, move = ([z, y]: Vec2): Vec2 => [z - LIP, y + rim], ends: readonly [boolean, boolean] = [e.miter[0] === 0, e.miter[1] === 0];
    run(b, metal, e.from, e.to, section.wall.map(move), { miter: e.miter, caps: [false, false] });
    lay(b, e.from, e.to, (length) => {
      if (ends[0]) extrude(b, metal, section.outside.map(move), () => 0.0005, () => 0.004);
      if (ends[1]) extrude(b, metal, section.outside.map(move), () => length - 0.004, () => length - 0.0005);
      if (shape !== 'half') return;
      // Hangers over a round one.
      const n = Math.max(1, Math.round(length / 0.8)), was = b.small;
      b.small = true;
      for (let i = 0; i < n; i++) { const x = (i + 0.5) * length / n; b.quad(metal, [x - 0.011, rim + 0.004, R * 2 + 0.006 - LIP], [0.022, 0, 0], [0, 0, -R * 2], { bake: false }); }
      b.small = was;
    });
  }
  for (const e of [...eaves].sort((p, q) => long(q) - long(p))) drain(kit, e, shape, section.middle, section.deep, door, taken);
}
const long = (e: FreeEdge): number => Math.hypot(e.to[0] - e.from[0], e.to[2] - e.from[2]);
const metalOfGutter = (house: House, m: RoofModel): Surface => ({ finish: 'aluminium', color: trimOf(house, m) });

/** Areas outside that hold something a pipe must not run through. */
function furnished(house: House): Rect[] {
  const lines = (level: string | undefined, side: string, from: number, to: number): number[] => house.runs.filter((r) => (level === undefined || r.level.id === level) && r.side === side && r.to > from + 0.05 && r.from < to - 0.05).map((r) => r.line);
  const strip = (side: 'N' | 'E' | 'S' | 'W', line: number, from: number, to: number, deep: number): Rect => (side === 'N' || side === 'S' ? { x: from, z: side === 'S' ? line : line - deep, w: to - from, d: deep } : { x: side === 'E' ? line : line - deep, z: from, w: deep, d: to - from });
  return [
    ...porchesOf(house).map((p) => strip(p.side, p.line, p.from, p.to, p.depth)),
    ...baysOf(house).map(({ spec: s }) => strip(s.side, lines(s.level, s.side, s.at - s.w / 2, s.at + s.w / 2)[0] ?? 0, s.at - s.w / 2, s.at + s.w / 2, s.depth + WALL_OUT)),
    ...buttressPlots(house),
    ...(house.spec.features ?? []).flatMap((f): Rect[] => {
      if (f.type !== 'balcony' && f.type !== 'terrace' && f.type !== 'loggia') return [];
      if (f.rect) return [f.rect];
      return f.side && f.from !== undefined && f.to !== undefined ? lines(f.level, f.side, f.from, f.to).slice(0, 1).map((line) => strip(f.side!, line, Math.min(f.from!, f.to!), Math.max(f.from!, f.to!), (f.depth ?? 1.2) + WALL_OUT)) : [];
    }),
  ].map((r) => ({ x: r.x - 0.25, z: r.z - 0.25, w: r.w + 0.5, d: r.d + 0.5 }));
}

/** A pipe near one end of an eave, or near both of a long one, where a bare wall leads down to the ground or to a lower roof. */
function drain(kit: Kit, e: FreeEdge, shape: Shape, middle: number, deep: number, door: Vec2, taken: Vec3[]): void {
  const { house, outside, models } = kit, { model: m, side } = e, wall = edgeOf(m.walls, side), along = side === 'N' || side === 'S', u = (p: Vec3): number => (along ? p[0] : p[2]);
  if (!m.outside[side] || m.carriers.length === 0) return;
  const lo = Math.max(Math.min(u(e.from), u(e.to)), along ? m.walls.x0 : m.walls.z0), hi = Math.min(Math.max(u(e.from), u(e.to)), along ? m.walls.x1 : m.walls.z1), eave = e.from[1], reach = Math.abs((along ? e.from[2] : e.from[0]) - wall) - LIP + middle, busy = furnished(house);
  const fronts = frontsOf(house).filter((f) => f.hole.run.side === side && Math.abs(f.hole.run.line + (side === 'S' || side === 'E' ? WALL_OUT : -WALL_OUT) - wall) < 0.35), flip = side === 'S' || side === 'W' ? 1 : -1;
  /** Where a pipe at a place along the wall would end, or null where it has no way down. */
  const foot = (at0: number): { y: number; ground: boolean } | null => {
    const [x, , z] = onSide(side, wall, at0, 0, 0.08);
    if (busy.some((r) => contains(r, x, z)) || taken.some((t) => Math.hypot(t[0] - x, t[2] - z) < APART)) return null;
    let y = house.landAt(x, z), ground = true;
    for (const o of models) if (o !== m) for (const f of o.faces) { const h = at(top(o, f), x, z); if (h < eave - 0.4 && h > y && holds(f.region, x, z)) { y = h; ground = false; } }
    for (const w of house.walkable) if (!w.rise && w.y > y + 0.01 && w.y < eave - 1 && contains(w.rect, x, z)) { y = w.y; ground = false; }
    if (eave - y < 1.2) return null;
    for (let h = y + 0.12; h < m.plate - 0.05; h += 0.2) if (!outside.solid(onSide(side, wall, at0, h, -0.06)) || outside.solid(onSide(side, wall, at0, h, 0.05)) || outside.solid(onSide(side, wall, at0, h, 0.14))) return null;
    for (const f of fronts) {
      const d = (at0 - f.hole.at) * flip, more = f.hole.entry ? 0.5 : 0.07;
      if (f.hole.head > y - 0.1 && f.hole.sill < eave && d > -f.half - f.reach.left - more - PIPE.w && d < f.half + f.reach.right + more + PIPE.w) return null;
    }
    for (const h of house.holes) if (!h.beyond && h.run.side === side && Math.abs(h.run.line - wall) < 0.6 && h.head > y - 0.1 && h.sill < eave && Math.abs(at0 - h.at) < h.w / 2 + 0.1) return null;
    // Nor in the corner beside a door or a window of a wall that stands across: it would run down before its casing.
    const [px, , pz] = onSide(side, wall, at0, 0, 0.1), [run, off] = along ? [pz, px] : [px, pz];
    for (const h of house.holes) if (!h.beyond && (h.run.side === 'N' || h.run.side === 'S') !== along && h.head > y - 0.1 && h.sill < eave && Math.abs(off - h.run.line) < 0.55 && Math.abs(run - h.at) < h.w / 2 + 0.2) return null;
    return { y, ground };
  };
  const from = (start: number, step: number): { at: number; y: number; ground: boolean } | null => {
    for (let i = 0; i < 14; i++) { const at0 = start + step * i * 0.1; if (at0 < lo + 0.12 || at0 > hi - 0.12) return null; const found = foot(at0); if (found) return { at: at0, ...found }; }
    return null;
  };
  const ends = [from(lo + 0.2, 1), from(hi - 0.2, -1)].flatMap((p) => p ?? []), far = (p: { at: number }): number => { const [x, , z] = onSide(side, wall, p.at, 0); return Math.hypot(x - door[0], z - door[1]); };
  for (const p of hi - lo > 7 ? ends : ends.sort((p, q) => far(q) - far(p)).slice(0, 1)) {
    if (taken.some((t) => { const [x, , z] = onSide(side, wall, p.at, 0, 0.08); return Math.hypot(t[0] - x, t[2] - z) < APART; })) continue;
    pipe(kit, e, shape, p.at, reach, eave - m.cover - deep, p.y, p.ground);
    taken.push(onSide(side, wall, p.at, 0, 0.08));
  }
}

/** From the gutter back to the wall, down along it, and out over a splash stone. */
function pipe({ b, house }: Kit, { model: m, side }: FreeEdge, shape: Shape, u: number, reach: number, high: number, low: number, ground: boolean): void {
  const wall = edgeOf(m.walls, side), origin = onSide(side, wall, u, 0), zone = facingZone(house, side, origin[0], origin[2]), metal = b.batch(zone, metalOfGutter(house, m)), round = shape === 'half', z = STAND + (round ? PIPE.r : PIPE.d), fall = Math.max(0, reach - z);
  b.place(origin, FACING[side], () => {
    const bent = fall > 0.05, top = high - 0.08 - (bent ? fall * 0.7 : 0), joint: Vec3 = [0, top - 0.06, z], length = (path: Vec3[]): void => {
      if (round) b.tube(metal, path, PIPE.r, { segments: b.segments(9, 6), caps: false });
      else b.sweep(metal, [[-PIPE.d, -PIPE.w], [-PIPE.d, PIPE.w], [PIPE.d, PIPE.w], [PIPE.d, -PIPE.w]], path, { up: [1, 0, 0], caps: false, occlude: false });
    };
    length([[0, high + 0.012, bent ? reach : z], ...(bent ? [[0, high - 0.06, reach], [0, top, z]] as Vec3[] : []), joint]);
    // From here on it is fixed to the walls it runs down.
    const { part: was, small } = b, r = round ? PIPE.r : PIPE.d, w = round ? PIPE.r : PIPE.w, path: Vec3[] = [joint, [0, low + 0.19, z], [0, low + 0.085, z + 0.15]], dark = b.batch(zone, { finish: 'paint', color: '#0e0f10' }), end = path[path.length - 1]!;
    b.part = markOf(house, side, wall - (side === 'S' || side === 'E' ? WALL_OUT : -WALL_OUT), [u - 0.5, u + 0.5], low, high);
    length(path);
    b.small = true;
    // Its open end, cut square to the last piece.
    const [dy, dz] = [-0.105 / 0.183, 0.15 / 0.183], ring: Vec3[] = round ? Array.from({ length: 8 }, (_, i): Vec3 => { const a = i / 8 * Math.PI * 2, s = Math.sin(a) * (r - 0.004); return [Math.cos(a) * (w - 0.004), end[1] - 0.002 * dy + s * dz, end[2] - 0.002 * dz - s * dy]; }) : ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Vec2[]).map(([i, k]): Vec3 => [i * (w - 0.004), end[1] - 0.002 * dy + k * (r - 0.004) * dz, end[2] - 0.002 * dz - k * (r - 0.004) * dy]);
    b.polygon(dark, ring, { bake: false });
    // The highest strap holds on to the storey, not to the part of a taller wall over its ceiling.
    const held = Math.min(top - 0.14, ...m.carriers.filter((v) => v.rect.h !== undefined && v.level.ceiling > low).map((v) => v.level.ceiling - 0.04));
    for (const y of [low + (top - low) * 0.12 + 0.16, ...(top - low > 3.4 ? [(low + top) / 2] : []), held]) if (y > low + 0.25 && y < top) part(b, metal, [-w - 0.02, y - 0.012, 0], [w + 0.02, y + 0.012, z + r + 0.003], { skip: ['N'], bevel: 0 });
    b.small = small;
    if (!ground) { b.part = was; return; }
    // A concrete trough that carries the water off the wall.
    const stone = b.batch(zone, { finish: 'concrete', color: '#a7a197' }), y = low + 0.035, s = 0.13, g = 0.075;
    b.place([0, y, z + 0.08], 0, () => {
      for (const [x0, x1] of [[-s, -g], [g, s]] as const) part(b, stone, [x0, -0.07, 0], [x1, 0.012, 0.5], { skip: ['B'], bevel: 0.006 });
      b.quad(stone, [-g, 0.006, 0.0], [0, -0.022, 0.5], [2 * g, 0, 0], { bake: false });
      b.quad(stone, [-g, -0.07, 0.498], [2 * g, 0, 0], [0, 0.055, 0], { bake: false }); b.quad(stone, [g, -0.07, 0.002], [-2 * g, 0, 0], [0, 0.077, 0], { bake: false });
    });
    b.part = was;
  });
}
