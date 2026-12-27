import { PART, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import { bar } from '../shell/joinery';
import { SKY } from '../context';
import { BOARDED } from '../shell/outside';
import { GLASS } from '../shell/windows';
import { claddingSurface, lightnessOf } from '../surfaces';
import type { Side } from '../types';
import { FACING, intoGable, volumeAt } from '../walls';
import { PARTITION, SLAB, WALL_IN, WALL_OUT } from '../metric';
import { OPPOSITE, SIDES, edgeOf, grown, planOf, top as topOf, volumesOf, within, type EdgeKind, type RoofFace, type RoofModel } from './model';
import { facingZone, metalOf, onSide, run, soffitOf, trimOf, wallUnder, type Kit } from './parts';
import { pane } from './pane';
import { livedIn, loftOf, tallPanes } from './placed';
import { at, inside, keep, overlap, rectangle, side, spans, without, type Convex, type Region } from './polygon';

const across = (s: Side): boolean => s === 'N' || s === 'S';
/** Local +X of a side's frame against the position along the wall. */
const way = (s: Side): 1 | -1 => (s === 'S' || s === 'W' ? 1 : -1);

/** Outline of the wall between the plate and the slopes on one side, as [along, height], or null where the slopes start at the plate. */
export function wallOutline(m: RoofModel, s: Side, raise: number, line = edgeOf(m.walls, s), from?: number, to?: number): Convex<string> | null {
  // Beside a roof it runs into it goes as far as the roof does.
  const corner = (o: Side): number => { const wall = edgeOf(m.walls, o), edge = edgeOf(m.over, o); return m.ends[o] === 'abut' && Math.abs(edge - wall) < WALL_OUT + 0.01 ? edge : wall; }, u0 = from ?? corner(across(s) ? 'W' : 'N'), u1 = to ?? corner(across(s) ? 'E' : 'S'), height = (u: number): number => (across(s) ? m.under(u, line) : m.under(line, u)) + raise, stops = [u0, u1];
  for (const f of m.faces) for (const g of m.faces) {
    if (f === g) continue;
    const d = (u: number): number => (across(s) ? at(f.under, u, line) - at(g.under, u, line) : at(f.under, line, u) - at(g.under, line, u)), p = d(u0), q = d(u1);
    if (p * q < 0) stops.push(u0 + (u1 - u0) * p / (p - q));
  }
  const us = [...new Set(stops.map((u) => Math.round(u * 1e5) / 1e5))].sort((p, q) => p - q), points: Vec2[] = [[u0, m.plate], [u1, m.plate], ...us.reverse().map((u): Vec2 => [u, Math.max(m.plate, height(u))])];
  const kept = points.filter((p, i) => { const q = points[(i + 1) % points.length]!; return Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.004; });
  return kept.length > 2 && Math.max(...kept.map((p) => p[1])) - m.plate > 0.012 ? { points: kept, tags: kept.map(() => 'wall') } : null;
}

/** The two ends of the wall under a gable. Where the storey goes on beside it, or stands out under it, that is the foot of the slope: where the boards under it come down to the wall, or its edge. */
function feet(m: RoofModel, s: Side): [number, number] {
  const line = edgeOf(m.walls, s), foot = (o: Side): number => {
    const wall = edgeOf(m.walls, o), out = o === 'N' || o === 'W' ? -1 : 1, tan = m.faces.find((f) => f.side === o)?.tan;
    if (m.ends[s] !== 'gable' || m.ends[o] !== 'eave' || m.outside[o] || m.carriers.length === 0) return wall;
    const high = (across(s) ? m.under(wall, line) : m.under(line, wall)) + m.lift - m.plate;
    return wall + out * Math.max(WALL_OUT, tan ? Math.min(high / tan, Math.abs(edgeOf(m.over, o) - wall)) : 0);
  };
  return across(s) ? [foot('W'), foot('E')] : [foot('N'), foot('S')];
}
/** The outline of the wall of an end, from foot to foot. */
function endOutline(m: RoofModel, s: Side, raise: number): Convex<string> | null {
  const [u0, u1] = feet(m, s), [w0, w1] = across(s) ? [m.walls.x0, m.walls.x1] : [m.walls.z0, m.walls.z1];
  return wallOutline(m, s, raise, undefined, u0 < w0 ? u0 : undefined, u1 > w1 ? u1 : undefined);
}

/** An [along, height] region drawn on a side's wall. */
export function face({ b }: Kit, s: Side, line: number, out: number, region: Region<unknown>, surface: Surface, zone: string, bake = true): void {
  const brush = b.batch(zone, surface), flipped = way(s) < 0, place = (ring: readonly Vec2[]): Vec3[] => { const p = ring.map(([u, y]) => onSide(s, line, u, y, out)); return flipped ? p.reverse() : p; };
  for (const { outline, holes } of region.shapes) b.polygon(brush, place(outline), { bake, holes: holes.map(place) });
}

/** The walls between the top of a storey and its roof: gable ends, the tall side of a lean-to, and the strip under a raised eave. */
export function buildEnds(kit: Kit, m: RoofModel): void {
  if (!m.beam && m.type !== 'glass') behindOpenings(kit, m);
  if (m.type === 'flat' || m.beam) return;
  const { b } = kit, was = b.part;
  // Those of an attic one lives in stay with it where the roof comes off.
  for (const s of SIDES) {
    if (livedIn(kit.house, m, s)) b.part = PART.wall;
    buildEnd(kit, m, s); setBack(kit, m, s);
    b.part = was;
    if (m.ends[s] !== 'abut') continue;
    // Under a window that stands up out of the taller roof there is no slope, but its own front closes the way in there.
    stepWall(kit, m, s, edgeOf(m.over, s), m.type === 'glass' ? wholeOf : (f) => f.region);
    if (m.outside[s] && Math.abs(edgeOf(m.over, s) - edgeOf(m.walls, s)) > 0.05) stepWall(kit, m, s, edgeOf(m.walls, s), wholeOf);
  }
  b.part = PART.wall;
  for (const s of SIDES) if (m.ends[s] === 'abut' && m.outside[s] && Math.abs(edgeOf(m.over, s) - edgeOf(m.walls, s)) > 0.3) cheeks(kit, m, s);
  b.part = was;
}

/** Where a wing's roof goes on past the wall it stands on, over a lower slope, its other walls go on under it down to that slope. */
function cheeks(kit: Kit, m: RoofModel, past: Side): void {
  const { house, b, models } = kit, from = edgeOf(m.walls, past), to = edgeOf(m.over, past);
  for (const s of SIDES) {
    if (m.ends[s] !== 'eave' || !m.outside[s] || across(s) === across(past)) continue;
    const line = edgeOf(m.walls, s), raise = m.lift, point = (u: number): Vec2 => { const [x, , z] = onSide(s, line, u, 0); return [x, z]; };
    const below = (u: number): number => Math.max(m.plate - 1.5, ...models.filter((o) => o !== m && !o.beam && o.type !== 'flat' && o.type !== 'glass' && within(o.over, ...point(u))).map((o) => o.top(...point(u)))), above = (u: number): number => m.under(...point(u)) + raise;
    let near = from, far = to;
    if (above(near) - below(near) < 0.03 || above(far) > below(far)) continue;
    for (let i = 0; i < 24; i++) { const u = (near + far) / 2; if (above(u) > below(u)) near = u; else far = u; }
    const lo = Math.min(from, near), hi = Math.max(from, near), outline: Vec2[] = [[lo, below(lo) - 0.03], [hi, below(hi) - 0.03], [hi, above(hi)], [lo, above(lo)]], [p, q] = way(s) > 0 ? [lo, hi] : [hi, lo];
    face(kit, s, line, 0, { shapes: [{ outline, holes: [] }], edges: [] }, wallUnder(kit, m, s), facingZone(house, s, ...point((lo + hi) / 2)));
    run(b, b.batch(SKY, metalOf(m)), onSide(s, line, p, below(p)), onSide(s, line, q, below(q)), [[0.005, -0.03], [0.005, 0.11], [0, 0.114]], { open: true });
  }
}

const wholeOf = (f: RoofFace): Region<EdgeKind> => ({ shapes: [{ outline: f.whole.points, holes: [] }], edges: [] });

/** Walls that stand back from the eave or the gable over them go on up to the roof, and those under an eave that for the rest lies within the house. */
function setBack(kit: Kit, m: RoofModel, s: Side): void {
  const sign = s === 'S' || s === 'E' ? 1 : -1;
  for (const { level, side: facing, line, from, to } of kit.house.runs) {
    const edge = line + sign * WALL_OUT, top = m.plate - 0.1;
    const partly = m.ends[s] === 'eave' && !m.outside[s] && Math.abs(line - edgeOf(m.walls, s)) < 0.05 && sign * (edgeOf(m.over, s) - edge) > 0.03;
    if (facing !== s || !m.carriers.some((v) => v.level === level) || (!partly && sign * (edgeOf(m.walls, s) - edge) < 0.05) || sign * (edge - edgeOf(m.walls, OPPOSITE[s])) < 0.05) continue;
    const end = (u: number, way: 1 | -1): number => (kit.outside.solid(onSide(s, edge, u + way * (WALL_OUT + 0.05), top, -0.1)) ? u : u + way * WALL_OUT), [lo, hi] = across(s) ? [m.walls.x0, m.walls.x1] : [m.walls.z0, m.walls.z1], u0 = Math.max(lo, end(from, -1)), u1 = Math.min(hi, end(to, 1));
    if (u1 - u0 < 0.05) continue;
    // They keep the cladding they have right under it.
    const mid = (u0 + u1) / 2, [x, , z] = onSide(s, line, mid, 0, -0.1), volume = volumeAt(level, x, z);
    // A slope that meets this one in a valley ends there: over a wall on this side of it there is none of it.
    const met = (f: RoofFace): Region<EdgeKind> => (f.region.edges.some((e) => e.tag.startsWith(`valley ${m.index} `)) ? f.region : wholeOf(f));
    stepWall(kit, m, s, edge + sign * 0.002, met, u0, u1, volume && m.ends[s] === 'eave' ? kit.outside.cladding({ level, volume }, s, line, mid, top) : undefined);
  }
}

/** Where a roof stands higher than what it runs into, a wall closes its end, or the wall under it where it goes on past that. */
function stepWall(kit: Kit, m: RoofModel, s: Side, edge: number, seen: (f: RoofFace) => Region<EdgeKind>, from?: number, to?: number, cladding?: Surface): void {
  // The board along a sloping edge right over the wall's face stands a little behind the cladding, which covers the foot of it.
  const { house, b, models } = kit, line = edge - (s === 'S' || s === 'E' ? 0.002 : -0.002), lap = Math.abs(edgeOf(m.over, s) - edge) > 0.01 || m.faces.some((f) => f.side === s) ? 0 : 0.03, outline = wallOutline(m, s, m.lift + lap, line, from, to);
  if (!outline) return;
  const us = outline.points.map((p) => p[0]), u0 = Math.min(...us), u1 = Math.max(...us), point = (u: number): Vec2 => { const [x, , z] = onSide(s, line, u, 0, 0.03); return [x, z]; }, clad = m.roof.gableCladding, taken: Convex<string>[] = [];
  for (const v of volumesOf(house)) { const r = grown(v.bounds, WALL_OUT - 0.01), [px, pz] = point(0); if (across(s) ? pz > r.z0 && pz < r.z1 : px > r.x0 && px < r.x1) taken.push(rectangle(across(s) ? r.x0 : r.z0, v.floor - SLAB, across(s) ? r.x1 : r.z1, v.top + 0.02, ['', '', '', ''])); }
  for (const o of models) if (o !== m && !o.beam && o.type !== 'glass') for (const f of o.faces) for (const [p, q] of spans(seen(f), point(u0), point(u1))) {
    const high = (u: number): number => at(f.under, ...point(u)) + o.deck + o.cover, [w0, w1] = across(s) ? [o.walls.x0, o.walls.x1] : [o.walls.z0, o.walls.z1], stops = [u0 + p, w0, w1, u0 + q].filter((u) => u >= u0 + p && u <= u0 + q);
    stops.slice(1).forEach((d, i) => {
      // Under the eaves of a higher roof there is air.
      const c = stops[i]!, held = within(o.walls, ...point((c + d) / 2)), low = (u: number): number => (held ? Math.min(high(c), high(d), m.plate) - 1 : at(f.under, ...point(u)));
      if (d - c > 1e-3) taken.push({ points: [[c, low(c)], [d, low(d)], [d, high(d)], [c, high(c)]], tags: ['', '', 'roof', ''] });
    });
  }
  for (const o of models) if (o !== m && !o.beam && o.type !== 'flat' && (o.ends[s] === 'gable' || o.ends[s] === 'high') && Math.abs(edgeOf(o.walls, s) - line) < 0.02) { const other = endOutline(o, s, o.lift + lap); if (other) taken.push(other); }
  const open = without(outline, taken), shapes = open.shapes.filter(({ outline: o }) => { const ys = o.map((p) => p[1]), xs = o.map((p) => p[0]); return Math.max(...ys) - Math.min(...ys) > 0.03 && Math.max(...xs) - Math.min(...xs) > 0.03; }), mid = (u0 + u1) / 2;
  if (shapes.length === 0) return;
  const surface = cladding ?? (clad ? claddingSurface(clad.material ?? 'stucco', clad.color ?? house.palette.wall) : wallUnder(kit, m, s)), zone = facingZone(house, s, ...point(mid));
  face(kit, s, line, 0, { shapes, edges: [] }, surface, zone);
  if (lap > 0) ledge(kit, m, s, line, open.edges, surface, zone);
  for (const e of open.edges) if (e.tag === 'roof' && shapes.some(({ outline: o }) => o.includes(e.a) && o.includes(e.b)) && Math.abs(e.b[0] - e.a[0]) > 0.1) { const [p, q] = way(s) > 0 ? [e.a, e.b] : [e.b, e.a]; run(b, b.batch(SKY, metalOf(m)), onSide(s, line, ...p), onSide(s, line, ...q), [[0.005, -0.03], [0.005, 0.07], [0, 0.074]], { open: true }); }
}

/** The top of a wall that a roof ends flush with. The board along the roof's edge stands a little behind it, and along the wall one looks in between the two. */
function ledge({ b, free }: Kit, m: RoofModel, s: Side, line: number, edges: Region<unknown>['edges'], surface: Surface, zone: string): void {
  if (!free.some((e) => e.model === m && e.side === s && (e.kind === 'rake' || e.kind === 'high'))) return;
  for (const { tag, a, b: c } of edges) if (tag === 'wall' && a[0] - c[0] > 0.1 && (a[1] + c[1]) / 2 > m.plate + 0.02) {
    const ring = [onSide(s, line, ...a), onSide(s, line, ...a, -0.045), onSide(s, line, ...c, -0.045), onSide(s, line, ...c)];
    b.polygon(b.batch(zone, surface), way(s) > 0 ? ring : ring.reverse(), { bake: false });
  }
}

function buildEnd(kit: Kit, m: RoofModel, s: Side): void {
  const { house, b } = kit, raise = m.lift, clad = m.roof.gableCladding, end = m.ends[s];
  // The beam under a canopy goes on up to boards that lie above its rafters, as a wall does.
  const beam = end === 'eave' && m.carriers.length === 0;
  if (end === 'open' || end === 'abut' || (end === 'eave' && !m.outside[s] && !beam)) return;
  const line = edgeOf(m.walls, s), outline = endOutline(m, s, raise);
  if (!outline) return;
  const mid = across(s) ? (m.walls.x0 + m.walls.x1) / 2 : (m.walls.z0 + m.walls.z1) / 2, [x, , z] = onSide(s, line, mid, 0), zone = facingZone(house, s, x, z);
  if (end !== 'eave' && (m.type === 'glass' || m.roof.gableGlass?.includes(s))) {
    const low = wallOutline(m, s, 0);
    if (!low) return;
    glassEnd(kit, m, s, low, zone);
    // Boards raised over the rafters end higher than the glass, and the foot of a slope lies beside it.
    const [u0, u1] = feet(m, s), [w0, w1] = across(s) ? [m.walls.x0, m.walls.x1] : [m.walls.z0, m.walls.z1];
    if (raise > 0 || u0 < w0 || u1 > w1) face(kit, s, line, 0, without(outline, [low]), { finish: 'paintedWood', color: trimOf(house, m) }, zone);
    return;
  }
  // Walls of other storeys on the same line stand here already.
  const taken = house.levels.flatMap((l) => (m.carriers.some((c) => c.level === l) ? [] : house.runs.filter((r) => r.level === l && r.side === s && Math.abs(r.line - line) < 0.24 && l.top > m.plate + 0.1 && l.floor < m.plate + 6).map((r): Convex<string> => rectangle(r.from - 0.22, l.floor, r.to + 0.22, l.floor + (l.spec.knee ?? l.spec.height), ['', '', '', '']))));
  // Windows of the storeys under this roof go up into the gable.
  if (end === 'gable') for (const h of house.holes) if (h.run.side === s && Math.abs(h.run.line - line) < 0.24 && intoGable(house.spec.roofs ?? [], h)) taken.push(rectangle(h.at - h.w / 2, h.sill, h.at + h.w / 2, h.head, ['', '', '', '']));
  // So do the rooms and walls that go on past this end.
  const [px, , pz] = onSide(s, line, 0, 0, 0.03), past = volumesOf(house).filter((v) => { const r = grown(v.bounds, WALL_OUT - 0.02); return across(s) ? pz > r.z0 && pz < r.z1 : px > r.x0 && px < r.x1; }).map((v) => ({ v, from: (across(s) ? v.bounds.x0 : v.bounds.z0) - WALL_OUT + 0.01, to: (across(s) ? v.bounds.x1 : v.bounds.z1) + WALL_OUT - 0.01 }));
  for (const { v, from, to } of past) if (v.top > m.plate + 0.02) taken.push(rectangle(from, v.floor - SLAB, to, v.top, ['', '', '', '']));
  // In a design a piece of the storey's own wall that stands higher than the rest, for a window in the gable, is drawn with it.
  if (end === 'gable' && house.spec.asDrawn) for (const { level, rect, bounds: r, top } of volumesOf(house)) if (rect.h !== undefined && level.spec.knee !== undefined && top > m.plate + 0.02 && m.carriers.some((c) => c.level === level) && Math.abs(edgeOf(grown(r, WALL_OUT), s) - line) < 0.02) taken.push(rectangle(across(s) ? r.x0 : r.z0, m.plate - 1, across(s) ? r.x1 : r.z1, top, ['', '', '', '']));
  // The gable of another roof in the same plane stands in front of the strip under an eave.
  for (const o of kit.models) if (o !== m && !o.beam && o.type !== 'flat' && (o.ends[s] === 'gable' || o.ends[s] === 'high') && Math.abs(edgeOf(o.walls, s) - line) < 0.02 && (end === 'eave' || o.index < m.index)) { const other = endOutline(o, s, o.lift); if (other) taken.push(other); }
  // A sheet of glass that is taller than the storey stands in both.
  for (const h of tallPanes(house, s, line, m.plate)) taken.push(rectangle(h.at - h.w / 2, h.sill, h.at + h.w / 2, h.head, ['', '', '', '']));
  // And under the roof of a wing that runs into this end there is no outside.
  const [a0, a1] = feet(m, s), point = (u: number): Vec2 => { const [x, , z] = onSide(s, line, u, 0, 0.03); return [x, z]; };
  for (const o of kit.models) if (o !== m && !o.beam && o.carriers.length > 0) for (const f of o.faces) {
    const r = planOf(o), over = overlap(f.whole, rectangle(r.x0, r.z0, r.x1, r.z1, ['', '', '', '']));
    if (over) for (const [p, q] of spans({ shapes: [{ outline: over.points, holes: [] }], edges: [] }, point(a0), point(a1))) { const u0 = a0 + p, u1 = a0 + q, high = (u: number): number => at(f.under, ...point(u)) + o.deck / 2, base = Math.min(high(u0), high(u1), m.plate) - 1; taken.push({ points: [[u0, base], [u1, base], [u1, high(u1)], [u0, high(u0)]], tags: ['', '', '', ''] }); }
  }
  const below = beam ? { finish: 'paintedWood', color: trimOf(house, m) } as const : wallUnder(kit, m, s), surface = clad && end !== 'eave' ? claddingSurface(clad.material ?? 'stucco', clad.color ?? house.palette.wall) : below, attic = end === 'gable' && m.type !== 'glass' ? atticLight(kit, m, s, outline) : null;
  const shown = without(outline, attic ? [...taken, attic.hole] : taken);
  face(kit, s, line, 0, shown, surface, zone);
  if (Math.abs(edgeOf(m.over, s) - line) < 0.01) ledge(kit, m, s, line, shown.edges, surface, zone);
  insideFace(kit, m, s, outline, taken, surface, zone);
  if (BOARDED.has(surface.finish)) cornerBoards(kit, m, s, line, shown, zone);
  attic?.build(zone);
  // A board where one cladding stops and the other starts.
  if (end !== 'eave' && (surface.finish !== below.finish || surface.color !== below.color)) {
    const [u0, u1] = across(s) ? [m.walls.x0, m.walls.x1] : [m.walls.z0, m.walls.z1], free = past.filter(({ v }) => v.top > m.plate - 0.1 && v.floor < m.plate).reduce((left, { from, to }) => left.flatMap(([p, q]): [number, number][] => [[p, Math.min(q, from)], [Math.max(p, to), q]]).filter(([p, q]) => q - p > 0.05), [[u0, u1]] as [number, number][]);
    for (const [lo, hi] of free) { const [p, q] = way(s) > 0 ? [lo, hi] : [hi, lo]; run(b, b.batch(zone, { finish: 'paintedWood', color: trimOf(house, m) }), onSide(s, line, p, m.plate), onSide(s, line, q, m.plate), [[0, -0.13], [0.024, -0.13], [0.024, 0.02], [0.05, 0.028], [0.05, 0.036], [0, 0.05]], { extend: [p === u0 || p === u1 ? 0.024 : 0, q === u0 || q === u1 ? 0.024 : 0] }); }
  }
}

/** The edge of a roof along a wall, where an opening there reaches up over its underside. */
function behindOpenings(kit: Kit, m: RoofModel): void {
  const { house } = kit;
  for (const { run: { side: s, line }, at: mid, w, sill, head, beyond } of house.holes) {
    const point = (u: number): Vec2 => { const [x, , z] = onSide(s, line, u, 0, WALL_OUT + 0.02); return [x, z]; }, u0 = mid - w / 2 - 0.02, u1 = mid + w / 2 + 0.02;
    if (beyond) continue;
    for (const f of m.faces) for (const [p, q] of spans(f.region, point(u0), point(u1))) {
      // The flashing over the roofing hides a little more.
      const [a, c] = [u0 + p, u0 + q], low = (u: number): number => at(f.under, ...point(u)) - (kit.ceiled ? 0.035 : 0), high = (u: number): number => { const roof = at(topOf(m, f), ...point(u)); return head + 0.02 - roof < 0.17 ? head + 0.02 : roof - 0.01; };
      if (q - p < 0.05 || low((a + c) / 2) < (sill + head) / 2 || Math.min(high(a) - low(a), high(c) - low(c)) < 0.02) continue;
      face(kit, OPPOSITE[s], line + (s === 'S' || s === 'E' ? 1 : -1) * (WALL_OUT + 0.002), 0, { shapes: [{ outline: [[a, low(a)], [c, low(c)], [c, high(c)], [a, high(a)]], holes: [] }], edges: [] }, soffitOf(house, m), facingZone(house, s, ...point(mid)));
    }
  }
}

/** The back of an end, which shows where the other one is open, or over a place that no room or wall fills: an entry that stands back, a canopy. */
function insideFace(kit: Kit, m: RoofModel, s: Side, outline: Convex<string>, taken: readonly Convex<string>[], clad: Surface, zone: string): void {
  const { b, house } = kit, line = edgeOf(m.walls, s), sign = s === 'S' || s === 'E' ? 1 : -1, open = SIDES.some((o) => m.ends[o] === 'open'), carried = m.carriers.length > 0;
  if (!open && (m.ends[s] === 'eave' || kit.ceiled)) return;
  const [x, , z] = onSide(s, line, 0, 0, -0.5), top = Math.max(...outline.points.map((p) => p[1])), filled = open ? [] : volumesOf(house).flatMap((v) => { const r = grown(v.bounds, WALL_OUT); return v.top > m.plate - 0.5 && v.floor < top && (across(s) ? z > r.z0 && z < r.z1 : x > r.x0 && x < r.x1) ? [rectangle(across(s) ? r.x0 : r.z0, m.plate - 1, across(s) ? r.x1 : r.z1, top + 1, ['', '', '', ''])] : []; });
  const { shapes, edges } = without(outline, [...taken, ...filled]), deep = carried && !open ? WALL_OUT : 0.1, wide = shapes.filter(({ outline: o }) => Math.max(...o.map((p) => p[0])) - Math.min(...o.map((p) => p[0])) > 0.05), surface = carried && !open ? clad : soffitOf(house, m);
  face(kit, OPPOSITE[s], line - sign * deep, 0, { shapes: wide, edges: [] }, surface, zone);
  if (!open) for (const { a, b: c } of edges) if (Math.abs(a[1] - m.plate) + Math.abs(c[1] - m.plate) < 2e-3 && Math.abs(c[0] - a[0]) > 0.05) {
    const ring = [onSide(s, line, ...a), onSide(s, line, ...a, -deep), onSide(s, line, ...c, -deep), onSide(s, line, ...c)];
    b.polygon(b.batch(zone, surface), way(s) > 0 ? ring : ring.reverse(), { bake: false });
  }
}

/** The boards at the corners of the storey below, on up to the roof. */
function cornerBoards({ b, house, outside }: Kit, m: RoofModel, s: Side, line: number, { shapes }: Region<unknown>, zone: string): void {
  const wide = 0.11, proud = 0.022, [a0, a1] = feet(m, s), color = house.levels.findLast((l) => l.floor <= m.plate - 0.5)?.spec.trimColor ?? house.palette.trim;
  for (const { outline } of shapes) outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length]!, out = Math.abs(p[0] - a0) < 2e-3 ? -1 : 1, low = Math.min(p[1], q[1]), high = Math.max(p[1], q[1]);
    if (Math.abs(p[0] - q[0]) > 1e-4 || high - low < 0.03 || (out > 0 && Math.abs(p[0] - a1) > 2e-3) || outside.solid(onSide(s, line, p[0] + out * 0.03, (low + high) / 2, -0.1))) return;
    // It ends inside the thickness of the roof.
    const [x, , z] = onSide(s, line, p[0] - out * wide, 0), top = Math.max(high, Math.min(m.under(x, z), high + m.deck * 0.6)), lap = across(s) ? proud : 0, [u0, u1] = [p[0] - out * wide, p[0] + out * lap].map((u) => (u - p[0]) * way(s)).sort((c, d) => c - d) as [number, number];
    b.place(onSide(s, line, p[0], low), FACING[s], () => b.box(b.batch(zone, { finish: 'paintedWood', color }), [u0, 0, 0], [u1, top - low, proud], { skip: ['N', 'T', 'B'], upright: true, occlude: false }));
  });
}

/** A window or a louvred vent under the ridge of a gable end tall enough for one. */
function atticLight(kit: Kit, m: RoofModel, s: Side, outline: Convex<string>): { hole: Convex<string>; build(zone: string): void } | null {
  const wanted = m.roof.gableWindow;
  if (!wanted) return null;
  const { b, house } = kit, peak = outline.points.reduce((p, q) => (q[1] > p[1] ? q : p)), rise = peak[1] - m.plate, u = peak[0], line = edgeOf(m.walls, s);
  // Nor where a taller part of the house stands against this end: it would look into a room there.
  if (rise < 1.1 || kit.outside.solid(onSide(s, line, u, m.plate + Math.max(0.42, rise * 0.28) + 0.2, 0.3))) return null;
  const chimney = m.placed.stack, [px, , pz] = onSide(s, line, u, 0);
  if (chimney && Math.hypot(chimney.x - px, chimney.z - pz) < 1.4) return null;
  // The board along the rake stays clear by a hand's breadth.
  const slope = Math.max(...m.faces.map((f) => f.tan)), under = (half: number): number => rise - (half + 0.1) * slope - 0.24, y0 = Math.max(0.42, rise * 0.28), wide = Math.min(0.85, Math.max(0.52, rise * 0.28)), tall = Math.min(1.15, rise * 0.38, under(wide / 2) - y0 - 0.12), paint: Surface = { finish: 'paintedWood', color: trimOf(house, m) };
  const place = (w: number, h: number, build: (zone: string) => void): { hole: Convex<string>; build(zone: string): void } => ({ hole: rectangle(u - w / 2, m.plate + y0, u + w / 2, m.plate + y0 + h, ['', '', '', '']), build: (zone) => { b.place(onSide(s, line, u, m.plate), FACING[s], () => build(zone)); } });
  if (wanted === 'window' && tall >= 0.6) return place(wide, tall, (zone) => pane(b, wide, y0, tall, { zone, trim: paint, sash: lightnessOf(paint.color!) > 0.5 ? paint : { finish: 'paintedWood', color: '#26292d' }, back: { finish: 'linen', color: '#a59d8d' }, grid: [2, 2] }));
  const w = 0.5, h = Math.min(0.75, under(w / 2) - y0 - 0.1);
  if (h < 0.36) return null;
  return place(w, h, (zone) => {
    const boards = b.batch(zone, paint), slats = Math.max(3, Math.round(h / 0.075)), options = { occlude: false, bake: false } as const;
    b.quad(b.batch(zone, { finish: 'paint', color: '#17191b' }), [-w / 2, y0, -0.06], [w, 0, 0], [0, h, 0], { bake: false });
    for (const k of [-1, 1]) b.box(boards, [k < 0 ? -w / 2 - 0.075 : w / 2 - 0.01, y0 - 0.02, -0.06], [k < 0 ? -w / 2 + 0.01 : w / 2 + 0.075, y0 + h + 0.02, 0.026], { ...options, upright: true, skip: ['N'], bevel: 0.003 });
    b.box(boards, [-w / 2 - 0.09, y0 + h, -0.06], [w / 2 + 0.09, y0 + h + 0.08, 0.03], { ...options, skip: ['N'], bevel: 0.003 }); b.box(boards, [-w / 2 - 0.09, y0 - 0.055, -0.06], [w / 2 + 0.09, y0, 0.05], { ...options, skip: ['N'], bevel: 0.003 });
    for (let i = 0; i < slats; i++) { const y = y0 + (i + 0.5) * h / slats; b.quad(boards, [-w / 2, y - 0.032, 0.012], [w, 0, 0], [0, 0.05, -0.05], { bake: false }); b.quad(boards, [-w / 2, y - 0.042, 0.012], [w, 0, 0], [0, 0.01, 0], { bake: false }); }
  });
}

/** A frame just inside a convex outline, `wide` across, seen from +Z or from behind. Where an edge is too short for it, the frames of its neighbors meet. */
function casing(b: MeshBuilder, brush: Brush, outline: readonly Vec2[], wide: number, z0: number, z1: number, seen: 'front' | 'back'): void {
  const n = outline.length, [near, far] = seen === 'front' ? [z1, z0] : [z0, z1], soft = 0.004, lip = near + Math.sign(far - near) * soft, points: Vec3[] = [], triangles: [number, number, number][] = [];
  /** The two ends of every edge, `by` further in. */
  const inner = (by: number): (readonly [Vec2, Vec2])[] | null => {
    const left = outline.reduce<Convex<number> | null>((kept, p, i) => { const line = side(p, outline[(i + 1) % n]!); return kept && keep(kept, { ...line, c: line.c - by }, i); }, { points: [...outline], tags: outline.map((_, i) => i) });
    return left && outline.map((_, i) => {
      const back = outline.findIndex((_, k) => left.tags.includes((i - k + n) % n)), j = left.tags.indexOf((i - back + n) % n), to = left.points[(j + 1) % left.points.length]!;
      return [back === 0 ? left.points[j]! : to, to];
    });
  };
  const rims = [inner(wide - soft), inner(wide)] as const;
  if (!rims[0] || !rims[1]) return;
  const strip = (...ring: readonly (readonly [Vec2, number])[]): void => {
    const [p, q, r, t] = ring.map(([[x, y], z]) => points.push([x, y, z]) - 1) as [number, number, number, number], apart = (i: number, k: number): boolean => Math.hypot(...points[i]!.map((v, axis) => v - points[k]![axis]!)) > 1e-5;
    for (const [i, j, k] of [[p, q, r], [p, r, t]] as const) if (apart(i, j) && apart(j, k) && apart(i, k)) triangles.push(seen === 'front' ? [i, j, k] : [i, k, j]);
  };
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % n]!, [a, c] = rims[0]![i]!, [d, e] = rims[1]![i]!;
    strip([p, near], [q, near], [c, near], [a, near]); strip([a, near], [c, near], [e, lip], [d, lip]); strip([d, lip], [e, lip], [e, far], [d, far]);
  });
  b.mesh(brush, points, triangles);
}

/** A gable end of glass between slim posts: well inside the face of an outside wall, or in the middle of a line inside the storey. */
function glassEnd(kit: Kit, m: RoofModel, s: Side, outline: Convex<string>, yard: string): void {
  const { b, house } = kit, line = edgeOf(m.walls, s), us = outline.points.map((p) => p[0]), u = (Math.min(...us) + Math.max(...us)) / 2, outer = m.outside[s], deep = m.carriers.length === 0 ? 0.04 : outer ? 0.13 : 0, k = way(s), color = m.type === 'glass' ? trimOf(house, m) : lightnessOf(trimOf(house, m)) > 0.6 ? trimOf(house, m) : '#22262a';
  const [ix, , iz] = onSide(s, line, u, 0, -0.6), room = loftOf(house, m) === s ? null : house.levels.filter((l) => l.top > m.plate - 0.3 && l.floor < m.plate).map((l) => house.roomAt(l.id, ix, iz)).find((r) => r !== null), inner = room?.zone ?? yard, frame: Surface = { finish: 'paintedWood', color }, front = b.batch(yard, frame), back = b.batch(inner, frame);
  const local = outline.points.map(([p, y]): Vec2 => [(p - u) * k, y - m.plate]);
  if (k < 0) local.reverse();
  const wide = Math.max(...local.map((p) => p[0])) * 2, high = Math.max(...local.map((p) => p[1])), whole: Convex<string> = { points: local, tags: local.map(() => '') }, bay = high > 1.4 ? 1.15 : 0.95, count = Math.max(2, Math.round(wide / bay)), rows = high > 1.9 ? Math.max(1, Math.round(high / 1.25)) : 1, z = 0.05;
  const topAt = (x: number): number => { let y = 0; while (y < high && inside(whole, x, y + 0.02, 1e-6)) y += 0.02; return y; };
  b.place(onSide(s, line, u, m.plate, -deep), FACING[s], () => {
    if (room?.indoor) house.glazing.push({ center: b.toWorld([0, high * 0.35, 0]), width: wide * 0.6, height: high * 0.6, outward: b.directionToWorld([0, 0, 1]), zone: room.zone });
    casing(b, front, local, 0.06, 0, z, 'front'); casing(b, back, local, 0.06, -z, 0, 'back');
    b.polygon(b.batch(yard, GLASS, 'glass', false), local.map(([x, y]): Vec3 => [x, y, 0]), { bake: false });
    for (let i = 1; i < count; i++) { const x = -wide / 2 + wide * i / count, top = topAt(x) - 0.03; if (top < 0.12) continue; bar(b, front, [x - 0.022, 0.05, 0.002], [x + 0.022, top, z - 0.004], 'front', true); bar(b, back, [x - 0.022, 0.05, -z + 0.004], [x + 0.022, top, -0.002], 'back', true); }
    for (let j = 1; j < rows; j++) {
      const y = high * j / rows, strip = keep(whole, { a: 0, b: 1, c: -y }, ''), ends = strip?.points.filter((p) => Math.abs(p[1] - y) < 1e-3).map((p) => p[0]) ?? [];
      if (ends.length < 2) continue;
      const x0 = Math.min(...ends), x1 = Math.max(...ends);
      bar(b, front, [x0 + 0.03, y - 0.02, 0.002], [x1 - 0.03, y + 0.02, z - 0.006], 'front', false); bar(b, back, [x0 + 0.03, y - 0.02, -z + 0.006], [x1 - 0.03, y + 0.02, -0.002], 'back', false);
    }
    // The top of the wall it stands on, inside and out.
    if (m.carriers.length > 0) {
      const sill = b.batch(yard, { finish: 'aluminium', color }), board = b.batch(inner, { finish: 'paintedWood', color: house.palette.interior }), x = wide / 2, y = outer ? -0.004 : 0.004, lip = outer ? deep + 0.03 : PARTITION + 0.02;
      b.polygon(sill, [[-x, 0.014, z - 0.006], [-x, y, lip], [x, y, lip], [x, 0.014, z - 0.006]], { bake: false });
      if (outer) { b.polygon(sill, [[-x, y, lip], [-x, -0.03, lip], [x, -0.03, lip], [x, y, lip]], { bake: false }); b.polygon(sill, [[-x, -0.03, lip], [-x, -0.036, deep], [x, -0.036, deep], [x, -0.03, lip]], { bake: false }); }
      b.quad(board, [-x, 0.004, -z + 0.004], [2 * x, 0, 0], [0, 0, -((outer ? WALL_OUT + WALL_IN - deep : PARTITION) - z + 0.004)], { bake: false });
    }
  });
}
