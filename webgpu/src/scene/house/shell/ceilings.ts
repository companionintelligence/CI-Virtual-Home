import type { Brush, Face, MeshBuilder, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Rect } from '../../schema/HomeSpec';
import { contains, type House, type HouseRoom } from '../context';
import { roofsOf, within } from '../roofs/model';
import { ceilingWells } from '../roofs/placed';
import { woodFinish } from '../surfaces';
import type { HouseSpec } from '../types';
import { OUTWARD, lengthwise } from '../walls';
import { cased } from './doors';
import { skinOf } from './inside';
import type { Cell, Interior, Panel } from './interior';
import { trimOf, trimSurface } from './joinery';
import { CUT, Gaps, along, met, moulding, stretches, type End, type Stretch } from './mouldings';
import { ceilingOf, roomKind, schemeOf } from './scheme';

/** What runs along the edges of a storey's ceilings: slots over the walls with light hidden behind the ceiling's edge, and lowered borders lit from behind their moulding. */
export interface Edging { slots: Stretch[]; /** The ceiling a slot leaves open. */ open: Rect[]; borders: Stretch[]; trays: Map<HouseRoom, { w: number; drop: number }> }

/** Metres from the wall to the ceiling's edge, how far back over it the hidden light lies, the height of the slot, and the thickness of the edge. */
const SLOT = { gap: 0.14, back: 0.1, high: 0.09, edge: 0.018 };
/** What a slot takes up over the ceiling. */
export const SLOT_SPACE = SLOT.high + 0.01;
const TRAY_DROP = 0.15;

/** What a room's ceiling is made of. The color of a beamed one is that of its beams. */
export function ceilingSurface(house: House, room: HouseRoom): Surface {
  const kind = ceilingOf(house, room), color = room.spec.ceiling?.color;
  return kind === 'timber' ? { finish: 'cedar', color: color ?? '#a97f54' } : { finish: 'paint', color: (kind === 'beams' ? undefined : color) ?? house.palette.ceiling };
}

const overhead = (cell: Cell | null): Cell | null => cell?.above ?? cell;
const hosts = new WeakMap<Interior, Map<Cell, HouseRoom>>();
/** The room whose ceiling hangs over some air. Boards end where their room is drawn to: what it has of the open space beyond goes with the plain ceiling there, so that the two meet in a straight line. */
export function lidRoom(interior: Interior, cell: Cell): HouseRoom {
  let taken = hosts.get(interior);
  if (!taken) {
    const { house, xs, zs } = interior, seen = new Set<Cell>(), wood = (room: HouseRoom): boolean => ceilingOf(house, room) === 'timber', strays = ({ room, lidded }: Cell, i: number, j: number): boolean => lidded && wood(room) && !contains(room.bounds, (xs[i]! + xs[i + 1]!) / 2, (zs[j]! + zs[j + 1]!) / 2, 0.08);
    hosts.set(interior, taken = new Map());
    for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < zs.length; j++) {
      const start = overhead(interior.at(i, j)), patch: Cell[] = [], todo: [number, number][] = [[i, j]];
      if (!start || seen.has(start) || !strays(start, i, j)) continue;
      let host: HouseRoom | null = null;
      for (let next = todo.pop(); next; next = todo.pop()) {
        const [p, q] = next, here = overhead(interior.at(p, q));
        if (!here || !here.lidded || seen.has(here)) continue;
        if (here.room !== start.room) { if (!wood(here.room) && Math.abs(here.y1 - start.y1) < 1e-3) host ??= here.room; continue; }
        if (!strays(here, p, q)) continue;
        seen.add(here); patch.push(here); todo.push([p + 1, q], [p - 1, q], [p, q + 1], [p, q - 1]);
      }
      if (host) for (const here of patch) taken.set(here, host);
    }
  }
  return taken.get(cell) ?? cell.room;
}
/** A point `out` in front of a wall. */
const before = ({ facing, at }: Pick<Panel, 'facing' | 'at'>, u: number, out: number): Vec2 => { const [nx, , nz] = OUTWARD[facing]; return lengthwise(facing) === 'x' ? [u, at + nz * out] : [at + nx * out, u]; };
/** The floor plan of what stands out from a stretch of wall by `out`. */
function footprint({ facing, at, u0, u1, from, to }: Stretch, out: number): Rect {
  const a = u0 - (from === 'out' ? out : 0), z = u1 + (to === 'out' ? out : 0), [nx, , nz] = OUTWARD[facing];
  return lengthwise(facing) === 'x' ? { x: a, z: nz > 0 ? at : at - out, w: z - a, d: out } : { x: nx > 0 ? at : at - out, z: a, w: out, d: z - a };
}

/** The least height left between a ceiling and the boards over the openings of a room. */
function headroom(house: House, interior: Interior, room: HouseRoom): number {
  const { casing } = trimOf(house), boards = 0.005 + (casing.head ? casing.w * 1.25 + 0.022 : casing.w);
  return Math.min(...interior.holes().filter((h) => h.room === room || h.beyond === room).map((h) => room.ceiling - h.head - (cased(house, h) ? boards : 0)), ...interior.screens.flatMap((s) => s.doors.filter((d) => d.rooms.includes(room)).map((d) => room.ceiling - d.head - boards)));
}

export function edgingOf(house: House, interior: Interior): Edging {
  const { level } = interior, { trim } = schemeOf(house.spec as unknown as HouseSpec), out: Edging = { slots: [], open: [], borders: [], trays: new Map() }, roofs = roofsOf(house), wells = ceilingWells(roofs, level);
  const upper = house.levels.filter((o) => o !== level && Math.abs(o.floor - level.top) < 0.4).flatMap((o) => o.spec.footprint), lit = new Set<HouseRoom>();
  for (const room of level.rooms) {
    const { w, d } = room.bounds, kind = ceilingOf(house, room), narrow = Math.min(w, d);
    if (!room.indoor || roomKind(room.spec) !== 'living' || narrow < 2.4) continue;
    if (trim.cove && (kind === 'flat' || kind === 'timber')) lit.add(room);
    if (kind === 'tray' && headroom(house, interior, room) > TRAY_DROP + 0.02) out.trays.set(room, { w: Math.min(0.5, narrow * 0.12), drop: TRAY_DROP });
  }
  if (lit.size + out.trays.size === 0) return out;
  const panels = [...interior.panels()].filter((p) => p.cell.lidded && p.behind.kind !== 'step' && Math.abs(p.y1 - level.ceiling) < 1e-3 && p.y1 - p.y0 > 0.02);
  /** Whether the ceiling goes on for a while in front of a panel, with space over it. */
  const clear = (p: Panel, reach: number, high: number): boolean => [p.u0 + 0.01, (p.u0 + p.u1) / 2, p.u1 - 0.01].every((u) => [0.01, reach].every((v) => {
    const [x, z] = before(p, u, v), cell = overhead(interior.cellAt(x, z));
    return cell !== null && cell.lidded && Math.abs(cell.y1 - level.ceiling) < 1e-3 && !wells.some((r) => contains(r, x, z)) && (high === 0 || upper.some((r) => contains(r, x, z)) || roofs.every((m) => !within(m.over, x, z) || m.under(x, z) > level.ceiling + high || m.top(x, z) < level.floor));
  }));
  // Along most of a room's walls, or not at all.
  const run = (rooms: ReadonlySet<HouseRoom>, reach: number, high: number, share: number): Stretch[] => {
    const size = (list: readonly Stretch[], room: HouseRoom): number => list.reduce((sum, s) => sum + (s.room === room ? s.u1 - s.u0 : 0), 0), every = stretches(panels, (p) => (rooms.has(p.cell.room) ? p.y1 : null), () => []);
    // One that ends before its wall does would end in plain sight.
    const whole = (s: Stretch): boolean => every.some((o) => o.facing === s.facing && o.room === s.room && Math.abs(o.at - s.at) < 1e-3 && s.u0 - o.u0 < 0.05 && s.u0 > o.u0 - 0.05 && o.u1 - s.u1 < 0.05 && s.u1 < o.u1 + 0.05);
    const some = stretches(panels, (p) => (rooms.has(p.cell.room) && clear(p, reach, high) ? p.y1 : null), () => []).filter(whole), keep = new Set([...rooms].filter((r) => size(some, r) > Math.max(4, size(every, r) * share)));
    // Short ones that lead nowhere are left out, and what they met ends there.
    for (let left = some.filter((s) => keep.has(s.room)); ;) {
      const next = met(left).filter((s) => s.u1 - s.u0 > 0.5 || (s.from !== 'cut' && s.to !== 'cut'));
      if (next.length === left.length) return next;
      left = next;
    }
  };
  out.slots = run(lit, SLOT.gap + SLOT.back, SLOT.high + 0.04, 0.55); out.open = out.slots.map((s) => footprint(s, SLOT.gap));
  out.borders = run(new Set(out.trays.keys()), 0.3, 0, 0.8);
  for (const room of out.trays.keys()) if (!out.borders.some((s) => s.room === room)) out.trays.delete(room);
  return out;
}

/** A quad in a wall's own frame, from its corners in order. */
const sheet = (b: MeshBuilder, brush: Brush, points: readonly Vec3[], unitUv = false): void => b.polygon(brush, points, { unitUv, bake: false });

export function hangEdging(house: House, interior: Interior, { slots, borders, trays }: Edging): void {
  const { b, items } = house, { level } = interior, paint = (room: HouseRoom): Brush => b.batch(room.zone, ceilingSurface(house, room));
  const ends = (x0: number, x1: number, left: End, right: End) => ({ a: (out: number): number => Math.min((x0 + x1) / 2, x0 + CUT[left] * out), z: (out: number): number => Math.max((x0 + x1) / 2, x1 - CUT[right] * out) });
  for (const s of slots) {
    const { zone } = s.room, glow = b.batch(zone, { finish: 'plaster' }, 'cove', false), lip = paint(s.room), { gap, back, high, edge } = SLOT, deep = gap + back;
    along(b, s, (x0, x1, left, right) => {
      const { a, z } = ends(x0, x1, left, right);
      // Overhead it brightens from the wall to the light that lies out of sight behind the ceiling's edge.
      sheet(b, glow, [[a(0), high, 0], [z(0), high, 0], [z(deep), high, deep], [a(deep), high, deep]], true);
      sheet(b, b.batch(zone, skinOf(house, s.room, s.facing, s.at), 'cove', false), [[x0, 0, 0], [x1, 0, 0], [x1, high, 0], [x0, high, 0]]);
      sheet(b, lip, [[z(gap), 0, gap], [a(gap), 0, gap], [a(gap), edge, gap], [z(gap), edge, gap]]);
      if (left === 'cut') sheet(b, glow, [[x0, 0, deep], [x0, 0, 0], [x0, high, 0], [x0, high, deep]]);
      if (right === 'cut') sheet(b, glow, [[x1, 0, 0], [x1, 0, deep], [x1, high, deep], [x1, high, 0]]);
    });
  }
  for (const s of borders) {
    const { w, drop } = trays.get(s.room)!, { zone } = s.room, lid = paint(s.room), trim = b.batch(zone, trimSurface(house)), glow = b.batch(zone, { finish: 'plaster' }, 'cove', false), low: Stretch = { ...s, y: s.y - drop };
    // The moulding along its edge stands up a little and hides the light behind it.
    moulding(b, lid, low, [[w, 0], [0, 0]]); moulding(b, trim, low, [[w + 0.03, 0.05], [w + 0.045, 0.05], [w + 0.045, 0.036], [w + 0.03, 0.022], [w + 0.012, 0.012], [w + 0.012, -0.012], [w - 0.03, -0.012], [w - 0.03, 0]]);
    along(b, low, (x0, x1, left, right) => {
      const { a, z } = ends(x0, x1, left, right);
      b.quad(glow, [z(w), drop, w], [a(w) - z(w), 0, 0], [0, -drop, 0], { unitUv: true, bake: false });
      for (const [end, x, way] of [[left, x0, -1], [right, x1, 1]] as const) if (end === 'cut') b.quad(lid, [x, 0, way > 0 ? w : 0], [0, 0, -way * w], [0, drop, 0]);
    });
    const r = footprint(s, w + 0.045);
    b.occluder([r.x, level.ceiling - drop, r.z], [r.x + r.w, level.ceiling, r.z + r.d]);
    items.push({ type: 'ceiling-border', zone, level: level.id, at: [r.x + r.w / 2, level.ceiling - drop, r.z + r.d / 2], turn: 0, size: [r.w, drop, r.d] });
  }
}

/** Half the width of the board under the line where two ceilings meet, and its thickness. */
const SEAM = { half: 0.07, t: 0.026 };
/** Covers the lines along which one ceiling goes over into another with no wall under them. */
export function coverSeams(house: House, interior: Interior): void {
  const { b } = house, looks = new Map<HouseRoom, Surface>(), lookOf = (room: HouseRoom): Surface => { let look = looks.get(room); if (!look) looks.set(room, look = ceilingSurface(house, room)); return look; };
  for (const axis of ['x', 'z'] as const) {
    const [across, along] = axis === 'x' ? [interior.zs, interior.xs] : [interior.xs, interior.zs], cell = (k: number, i: number): Cell | null => overhead(axis === 'x' ? interior.at(i, k) : interior.at(k, i));
    for (let k = 1; k + 1 < across.length; k++) {
      let run: { from: number; to: number; y: number; room: HouseRoom } | null = null;
      const lay = (): void => {
        if (run && run.to - run.from > 0.3) {
          const { from, to, y, room } = run, v = across[k]!, { half } = SEAM, t = SEAM.t + (axis === 'x' ? 0.002 : 0), end = (u: number, way: number): number => (cellAt(axis, v, u + way * 0.03) ? u + way * half : u), u0 = end(from, -1), u1 = end(to, 1);
          b.box(b.batch(room.zone, trimSurface(house)), axis === 'x' ? [u0, y - t, v - half] : [v - half, y - t, u0], axis === 'x' ? [u1, y, v + half] : [v + half, y, u1], { skip: ['T'], bevel: 0.004, occlude: false, bake: false, upright: axis === 'z' });
        }
        run = null;
      };
      for (let i = 0; i + 1 < along.length; i++) {
        const p = cell(k - 1, i), q = cell(k, i), rooms = p?.lidded && q?.lidded && Math.abs(p.y1 - q.y1) < 1e-3 ? [lidRoom(interior, p), lidRoom(interior, q)] as const : null;
        if (!rooms || lookOf(rooms[0]).finish === lookOf(rooms[1]).finish) { lay(); continue; }
        if (run && Math.abs((run as { y: number }).y - p!.y1) > 1e-3) lay();
        if (run) (run as { to: number }).to = along[i + 1]!; else run = { from: along[i]!, to: along[i + 1]!, y: p!.y1, room: rooms[0] };
      }
      lay();
    }
  }
  function cellAt(axis: 'x' | 'z', v: number, u: number): Cell | null { return axis === 'x' ? interior.cellAt(u, v + 1e-3) : interior.cellAt(v + 1e-3, u); }
}

/** What people sit or work at under a lamp, and what hangs from ceilings. */
const LIT = /^(dining-set|kitchen-island|breakfast-bar)$|(farmhouse|trestle|dining|bar)-table$/, HANGS = /^(pendant-lamp|chandelier|ceiling-light|ceiling-fan)$/;
/** Half the width a fan needs between beams. */
const FAN = 0.84;

/** Where the beams of a room lie along it: 0.8 to 1.3 m apart, with its lamps between them. */
function linesOf(room: HouseRoom, long: 'x' | 'z', wells: readonly Rect[]): number[] {
  const { bounds: { x, z, w, d }, spec } = room, start = long === 'x' ? x : z, size = long === 'x' ? w : d, middle = start + size / 2, lamps = Math.min(4, Math.max(1, Math.round(size / 2.3)));
  const hung = (spec.items ?? []).filter((i) => LIT.test(i.type) || HANGS.test(i.type)).map((i) => (long === 'x' ? i.at[0] : i.at[1])), even = Array.from({ length: lamps }, (_, i) => start + size * (i + 0.5) / lamps), holes = wells.map((r): Vec2 => (long === 'x' ? [r.x, r.x + r.w] : [r.z, r.z + r.d]));
  let best: number[] = [], most = -Infinity;
  for (let n = Math.max(2, Math.ceil(size / 1.3)); n <= Math.max(2, Math.floor(size / 0.8)); n++) for (const half of [0.5, 1]) {
    const step = size / n, lines = Array.from({ length: half === 1 ? n - 1 : n }, (_, i) => start + step * (i + half)), off = (u: number, reach: number): number => Math.min(reach, ...lines.map((l) => Math.abs(l - u)));
    const worth = 3 * Math.min(0.3, ...hung.map((u) => off(u, 0.3))) + Math.min(0.2, ...even.map((u) => off(u, 0.2))) - Math.abs(step - 1.05) * 0.4 - lines.filter((l) => holes.some(([p, q]) => l > p - 0.08 && l < q + 0.08)).length;
    if (worth > most) { most = worth; best = lines; }
  }
  if (spec.fixtures?.fan !== true) return best;
  return best.map((l) => (Math.abs(l - middle) >= FAN ? l : middle + (l < middle ? -FAN : FAN))).filter((l, i, all) => all.findIndex((o) => Math.abs(o - l) < 0.4) === i);
}

/** Timber beams under the ceilings that have them, across the shorter side of the room, from wall to wall or to a header where the room is open to the next one. */
export function hangBeams(house: House, interior: Interior): void {
  const { b, items } = house, { level } = interior, rooms = level.rooms.filter((r) => r.indoor && ceilingOf(house, r) === 'beams'), wells = ceilingWells(roofsOf(house), level);
  if (rooms.length === 0) return;
  const plans = rooms.map((room) => { const { bounds } = room, across = bounds.w <= bounds.d ? 'x' : 'z', span = Math.min(bounds.w, bounds.d); return { room, across, lines: linesOf(room, across === 'x' ? 'z' : 'x', wells), w: span > 5 ? 0.15 : 0.12, h: span > 5 ? 0.22 : 0.19 } as const; });
  // Where two such rooms are open to each other, beams that nearly meet do.
  plans.forEach((p, i) => { for (const q of plans.slice(0, i)) if (q.across === p.across && touching(p.room.bounds, q.room.bounds, p.across)) p.lines.forEach((l, k) => { const near = q.lines.find((o) => Math.abs(o - l) < 0.2); if (near !== undefined) p.lines[k] = near; }); });
  const panels = [...interior.panels()], gaps = new Gaps(house, interior);
  for (const { room, across, lines, w, h: most } of plans) {
    const { bounds } = room, flat = across === 'x', color = room.spec.ceiling?.color ?? '#54392a', wood = b.batch(room.zone, { finish: woodFinish(color), color }), cuts = [...new Set([...(flat ? interior.xs : interior.zs), ...wells.flatMap((r) => (flat ? [r.x, r.x + r.w] : [r.z, r.z + r.d]))])].sort((p, q) => p - q), [low, high] = flat ? [bounds.x, bounds.x + bounds.w] : [bounds.z, bounds.z + bounds.d];
    const place = (u: number, v: number): Vec2 => (flat ? [u, v] : [v, u]), cell = (u: number, v: number): Cell | null => { const [x, z] = place(u, v), c = overhead(interior.cellAt(x, z)); return c?.lidded && !wells.some((r) => contains(r, x, z)) ? c : null; };
    /** One timber, along the way beams run or across it. */
    const lay = (along: 'beam' | 'header', from: number, to: number, at: number, y: number, deep: number, thick: number, skip: readonly Face[]): void => {
      const turned = (along === 'beam') !== flat, bevel = 0.006, middle = (from + to) / 2, [x, zz] = along === 'beam' ? place(middle, at) : place(at, middle);
      // Where it runs into a wall or on into the next one, its edges do not round off before the joint.
      const start = from - (skip.includes('W') ? bevel : 0), end = to + (skip.includes('E') ? bevel : 0), [a, z] = turned ? [-end, -start] : [start, end];
      b.place([0, y, 0], turned ? 90 : 0, () => b.box(wood, [a, -deep, at - thick / 2], [z, 0, at + thick / 2], { skip: ['T', ...(turned ? skip.map((f): Face => (f === 'W' ? 'E' : 'W')) : skip)], bevel }));
      items.push({ type: 'ceiling-beam', zone: room.zone, level: level.id, at: [x, y - deep, zz], turn: turned ? 90 : 0, size: [to - from, deep, thick] });
    };
    const spans = lines.flatMap((at) => {
      const out: { at: number; u0: number; u1: number; y: number }[] = [];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const u0 = cuts[i]!, u1 = cuts[i + 1]!, [p, q] = [-w / 2 - 0.02, w / 2 + 0.02].map((v) => cell((u0 + u1) / 2, at + v)), last = out[out.length - 1];
        if (p?.room !== room || q?.room !== room || p.y1 !== q.y1) continue;
        if (last && last.u1 === u0 && last.y === p.y1) last.u1 = u1; else out.push({ at, u0, u1, y: p.y1 });
      }
      return out.filter((s) => s.u1 - s.u0 > 0.3);
    });
    // They end over the boards of the windows and doors they meet, except where an opening leaves no wall at all.
    const free = spans.flatMap(({ at, u0, u1, y }) => ([[u0, flat ? 'E' : 'S'], [u1, flat ? 'W' : 'N']] as const).flatMap(([u, facing]) => panels.filter((p) => p.facing === facing && Math.abs(p.at - u) < 2e-3 && p.u0 < at && p.u1 > at && Math.abs(p.y1 - y) < 1e-3)
      .flatMap((p) => gaps.of(p).filter((o) => o.span[0] < at + w / 2 && o.span[1] > at - w / 2).map((o) => y - o.top - 0.012)))), h = Math.min(most, ...free.filter((f) => f > 0.1));
    for (const { at, u0, u1, y } of spans) lay('beam', u0, u1, at, y, h, w, [[u0, -1, 'W'], [u1, 1, 'E']].flatMap(([u, way, face]) => {
      const next = cell((u as number) + (way as number) * 0.05, at);
      return next === null || Math.abs((u as number) - low) < 1e-3 || Math.abs((u as number) - high) < 1e-3 ? [face as Face] : [];
    }));
    // Headers along the sides where the ceiling goes on without a wall under it.
    for (const [edge, way] of [[low, -1], [high, 1]] as const) {
      const along = flat ? interior.zs : interior.xs, open: { v0: number; v1: number; y: number }[] = [];
      for (let i = 0; i + 1 < along.length; i++) {
        const v0 = along[i]!, v1 = along[i + 1]!, m = (v0 + v1) / 2, here = cell(edge - way * 0.04, m), next = cell(edge + way * 0.04, m), last = open[open.length - 1];
        if (here?.room !== room || !next || next.room === room || next.y1 !== here.y1 || plans.some((p) => p.room === next.room && p.across === across && lines.every((l) => p.lines.includes(l) || l < p.lines[0]! - 0.1 || l > p.lines[p.lines.length - 1]! + 0.1))) continue;
        if (last && last.v1 === v0 && last.y === here.y1) last.v1 = v1; else open.push({ v0, v1, y: here.y1 });
      }
      for (const { v0, v1, y } of open) if (v1 - v0 > 0.3) lay('header', v0, v1, edge, y, h + 0.03, 0.15, []);
    }
    // And around the light wells that some of them would cross.
    for (const r of wells) {
      const [p, q, s, t] = flat ? [r.x, r.x + r.w, r.z, r.z + r.d] : [r.z, r.z + r.d, r.x, r.x + r.w], cut = lines.filter((l) => l > s - w / 2 - 0.02 && l < t + w / 2 + 0.02), before = lines.filter((l) => l < s - w / 2), after = lines.filter((l) => l > t + w / 2);
      if (cut.length === 0 || p < low || q > high) continue;
      for (const at of [p - w / 2, q + w / 2]) { const y = cell(at, (s + t) / 2)?.y1; if (y !== undefined) lay('header', before[before.length - 1] ?? s - 0.1, after[0] ?? t + 0.1, at, y, h, w, []); }
    }
  }
}

/** Whether two rooms share a side that beams running along an axis would cross. */
function touching(p: Rect, q: Rect, axis: 'x' | 'z'): boolean {
  const [a, b, c, d] = axis === 'x' ? [p.x, p.x + p.w, q.x, q.x + q.w] : [p.z, p.z + p.d, q.z, q.z + q.d];
  return Math.min(Math.abs(a - d), Math.abs(b - c)) < 0.05;
}
