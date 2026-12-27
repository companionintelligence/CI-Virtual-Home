import type { Brush, MeshBuilder, QuadOptions, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Side } from '../../schema/HomeSpec';
import type { House, HouseRoom } from '../context';
import { besideBay } from '../features/bay';
import { fireplacesOf } from '../features/fireplaces';
import { PARTITION } from '../metric';
import type { HouseSpec, WallKind } from '../types';
import { FACING, OUTWARD, lengthwise } from '../walls';
import { ceilingSurface, lidRoom, type Edging } from './ceilings';
import { cased } from './doors';
import { LINING, archOf, lined } from './doorways';
import { OPPOSITE, holesIn, lookOf, markOn } from './inside';
import type { Interior, Panel } from './interior';
import { trimOf, trimSurface, type TrimStyle } from './joinery';
import { ceilingOf, roomKind, schemeOf } from './scheme';

/** How a moulding ends: cut to meet another in an inside corner or around an outside one, against one that runs straight on, square against something, or in the open, where it turns back to its wall. */
export type End = 'in' | 'out' | 'on' | 'cut' | 'free';
/** A straight stretch of wall at one height, between corners and openings. */
export interface Stretch { room: HouseRoom; facing: Side; at: number; u0: number; u1: number; y: number; from: End; to: End; /** What it runs along. */ panel: Panel }
/** Metres an end moves in for each metre out from the wall. */
export const CUT: Record<End, number> = { in: 1, out: -1, on: 0, cut: 0, free: -1 };
export type Span = [from: number, to: number];

/** Walls whose material goes down to the floor and up to the ceiling as it is. */
const BARE: ReadonlySet<WallKind> = new Set(['brick', 'painted-brick', 'stone', 'concrete', 'timber', 'tile']);
/** A corner is met when two ends are this close. */
const NEAR = 2e-3;

/** What is left of a span between others. */
export function between(span: Span, gaps: readonly Span[], least = 0.04): Span[] {
  let left: Span[] = [span];
  for (const [a, z] of gaps) left = left.flatMap(([p, q]): Span[] => (z <= p || a >= q ? [[p, q]] : [[p, a], [z, q]]));
  return left.filter(([p, q]) => q - p > least);
}

/** An opening in a wall with the boards around it, as they stand in the way of what runs along the wall. */
export interface Outline { span: Span; foot: number; top: number; /** It has boards around it. */ cased?: boolean }
/** What interrupts the walls of a storey's rooms. */
export class Gaps {
  private readonly rim: number; private readonly over: number;
  constructor(private readonly house: House, private readonly interior: Interior) {
    const { casing } = trimOf(house);
    this.rim = 0.005 + casing.w; this.over = 0.005 + (casing.head ? casing.w * 1.25 + 0.022 : casing.w);
  }
  /** The openings in the wall behind a panel. */
  of({ behind, facing, at }: Panel): Outline[] {
    const { house, rim, over } = this, around = (middle: number, half: number, foot: number, top: number, cased = true): Outline => ({ span: [middle - half, middle + half], foot, top, cased });
    if (behind.kind === 'screen') return behind.screen.axis !== lengthwise(facing) ? [] : behind.screen.doors.filter((d) => lined(house, d)).map((d) => around(d.at, d.w / 2 - LINING + rim, d.sill, d.head + over));
    if (behind.kind !== 'outer') return [];
    return holesIn(this.interior.holes(), { facing, at }).flatMap((h) => {
      if (!cased(house, h)) return [around(h.at, h.w / 2, h.sill, besideBay(house, h)?.top ?? h.head, false)];
      const boards = around(h.at, h.w / 2 + rim, h.sill, h.head + over);
      return h.kind === 'window' ? [boards, around(h.at, h.w / 2 + rim + 0.02, h.sill - 0.095, h.sill + 0.005)] : [boards];
    });
  }
  /** Where they stand in it between two heights. Boards around one may reach `under` metres past the lower: they end behind what runs there. */
  in(panel: Panel, low: number, high: number, under = 0): Span[] { return this.of(panel).filter((o) => low + (o.cased ? under : 0) < o.top && high > o.foot).map((o) => o.span); }
}

/** Joins the panels that a moulding runs along, at the height `y` gives for each, and parts it at the gaps. */
export function stretches(panels: Iterable<Panel>, y: (p: Panel) => number | null, gaps: (p: Panel, y: number) => readonly Span[], more: readonly Stretch[] = []): Stretch[] {
  const runs = new Map<string, { panel: Panel; y: number; spans: Span[]; gaps: Span[] }>(), out: Stretch[] = [...more];
  for (const p of panels) {
    const h = y(p);
    if (h === null) continue;
    const key = [p.facing, p.at.toFixed(4), p.cell.room.zone, h.toFixed(3)].join('|'), run = runs.get(key) ?? { panel: p, y: h, spans: [], gaps: [] };
    runs.set(key, run); run.spans.push([p.u0, p.u1]); run.gaps.push(...gaps(p, h));
  }
  for (const { panel, y: h, spans, gaps: cut } of runs.values()) {
    const joined: Span[] = [];
    for (const [a, z] of spans.sort((p, q) => p[0] - q[0])) { const last = joined[joined.length - 1]; if (last && a - last[1] < 1e-4) last[1] = Math.max(last[1], z); else joined.push([a, z]); }
    for (const span of joined) for (const [u0, u1] of between(span, cut)) out.push({ room: panel.cell.room, facing: panel.facing, at: panel.at, u0, u1, y: h, from: 'cut', to: 'cut', panel });
  }
  return met(out);
}
/** Finds what each end of some stretches meets. Where two rooms touch at a corner, the inside corner comes first. */
export function met(all: Stretch[]): Stretch[] {
  for (const s of all) {
    const along = lengthwise(s.facing) === 'x' ? 0 : 2, side = OUTWARD[s.facing][2 - along]!;
    for (const [end, u, way] of [['from', s.u0, -1], ['to', s.u1, 1]] as const) {
      const ends = all.flatMap((o): End[] => {
        if (o === s || Math.abs(o.y - s.y) > NEAR) return [];
        if (o.facing === s.facing) return Math.abs(o.at - s.at) < NEAR && Math.abs((way > 0 ? o.u0 : o.u1) - u) < NEAR ? ['on'] : [];
        if (lengthwise(o.facing) === lengthwise(s.facing) || Math.abs(o.at - u) > NEAR) return [];
        const reach = Math.abs(o.u0 - s.at) < NEAR ? 1 : Math.abs(o.u1 - s.at) < NEAR ? -1 : 0, looks = OUTWARD[o.facing][along]!;
        return reach === side && looks === -way ? ['in'] : reach === -side && looks === way ? ['out'] : [];
      });
      s[end] = ends.includes('in') ? 'in' : ends.includes('on') ? 'on' : ends.includes('out') ? 'out' : 'cut';
    }
  }
  return all;
}

/** Builds along a stretch in a frame of its own: +X to the right as seen from the room, +Y up from its height, +Z out of the wall. X counts from the world's origin, so that grain runs on from piece to piece. */
export function along(b: MeshBuilder, { facing, at, y, u0, u1, from, to }: Stretch, build: (x0: number, x1: number, left: End, right: End) => void): void {
  const turned = facing === 'N' || facing === 'E';
  b.place(lengthwise(facing) === 'x' ? [0, y, at] : [at, y, 0], FACING[facing], () => { if (turned) build(-u1, -u0, to, from); else build(u0, u1, from, to); });
}
/** A moulding along a stretch. Its section goes [out, up] from its upper edge at the wall around to the lower one, seen parts only. */
export function moulding(b: MeshBuilder, brush: Brush, stretch: Stretch, section: readonly Vec2[], options: QuadOptions = {}): void {
  along(b, stretch, (x0, x1, left, right) => {
    const deep = Math.max(...section.map((p) => p[0])), start = x0 + (left === 'free' ? deep : 0), stop = x1 - (right === 'free' ? deep : 0), middle = (x0 + x1) / 2, a = (out: number): number => Math.min(middle, start + CUT[left] * out), z = (out: number): number => Math.max(middle, stop - CUT[right] * out);
    /** A side of the moulding's own section, from the wall to its front. */
    const side = (points: readonly Vec3[]): void => { const own = points.filter((p, i) => { const o = points[(i + 1) % points.length]!; return Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) > 1e-5; }); if (own.length > 2) b.polygon(brush, own, { bake: false }); };
    for (let i = 0; i + 1 < section.length; i++) {
      const [p, q] = [section[i]!, section[i + 1]!];
      b.polygon(brush, [[a(q[0]), q[1], q[0]], [z(q[0]), q[1], q[0]], [z(p[0]), p[1], p[0]], [a(p[0]), p[1], p[0]]], options);
      if (left === 'free') side([[a(q[0]), q[1], 0], [a(q[0]), q[1], q[0]], [a(p[0]), p[1], p[0]], [a(p[0]), p[1], 0]]);
      if (right === 'free') side([[z(q[0]), q[1], q[0]], [z(q[0]), q[1], 0], [z(p[0]), p[1], 0], [z(p[0]), p[1], p[0]]]);
    }
    const face: Vec2[] = [[0, section[0]![1]], ...section, [0, section[section.length - 1]![1]]].filter(([d, h], i, all): boolean => i === 0 || Math.hypot(d! - all[i - 1]![0]!, h! - all[i - 1]![1]!) > 1e-5) as Vec2[];
    if (left === 'cut') b.polygon(brush, [...face].reverse().map(([d, h]) => [x0, h, d]), { bake: false });
    if (right === 'cut') b.polygon(brush, face.map(([d, h]) => [x1, h, d]), { bake: false });
  });
}

/** The section of a skirting board. */
export function skirting({ h, t, shape }: TrimStyle['base']): Vec2[] {
  if (shape === 'square') return [[0, h], [t, h], [t, 0]];
  if (shape === 'eased') return [[0, h], [t - 0.005, h], [t, h - 0.005], [t, 0]];
  if (shape === 'cap') return [[0, h], [t * 0.5, h], [t * 0.62, h - 0.014], [t, h - 0.021], [t, 0]];
  return [[0, h], [t * 0.36, h], [t * 0.5, h - 0.016], [t * 0.56, h - 0.03], [t, h - 0.044], [t, 0]];
}
/** The section of a crown moulding `h` high, from the ceiling down to the wall. */
export function crownSection(h: number): Vec2[] {
  if (h < 0.06) return [[h * 0.7, 0], [h * 0.7, -h * 0.2], [h * 0.16, -h * 0.86], [h * 0.16, -h], [0, -h]];
  const out = h * 0.78;
  return [[out, 0], [out, -h * 0.1], [out * 0.9, -h * 0.16], [out * 0.66, -h * 0.25], [out * 0.42, -h * 0.43], [out * 0.27, -h * 0.66], [out * 0.27, -h * 0.74], [out * 0.14, -h * 0.84], [out * 0.14, -h], [0, -h]];
}
/** A bead under a ceiling of boards, in their wood. */
const BEAD: readonly Vec2[] = [[0.03, 0], [0.03, -0.01], [0.012, -0.032], [0, -0.032]];
const RAIL: readonly Vec2[] = [[0, 0], [0.012, 0], [0.024, -0.008], [0.024, -0.02], [0.013, -0.032], [0.013, -0.042], [0, -0.042]];

const tips = (s: Stretch): (readonly [end: 'from' | 'to', u: number, way: 1 | -1])[] => [['from', s.u0, -1], ['to', s.u1, 1]];
/** Ends that stop in the open turn back to their wall. */
function free(interior: Interior, all: readonly Stretch[], reach: number): void {
  for (const s of all) for (const [end, u, way] of tips(s)) {
    const [nx, , nz] = OUTWARD[s.facing], beyond = u + way * reach;
    if (s[end] === 'cut' && s.u1 - s.u0 > 4 * reach && (lengthwise(s.facing) === 'x' ? interior.cellAt(beyond, s.at + nz * reach) : interior.cellAt(s.at + nx * reach, beyond))) s[end] = 'free';
  }
}
/** Leaves out the stretches that stop although their wall goes on beside them. */
function whole(all: Stretch[], panels: readonly Panel[], gaps: (p: Panel, y: number) => readonly Span[]): Stretch[] {
  const goesOn = (s: Stretch, at: number): boolean => panels.some((p) => p.facing === s.facing && Math.abs(p.at - s.at) < NEAR && p.u0 < at && p.u1 > at && p.y0 < s.y - 0.05 && p.y1 > s.y + 0.02 && !gaps(p, s.y).some(([a, z]) => a <= at && z >= at));
  for (let left = all; ;) {
    const next = met(left).filter((s) => tips(s).every(([end, u, way]) => s[end] !== 'cut' || !goesOn(s, u + way * 0.02)));
    if (next.length === left.length) return next;
    left = next;
  }
}

/** Chimney breasts in the plaster of their wall. */
const PLASTERED: ReadonlySet<string> = new Set(['mantel', 'modern', 'tv-breast']);
/** What runs along the walls at the height `y` gives goes around the chimney breasts that stand against them: the stretches it takes there, and what they hide of the wall. */
function aroundBreasts({ house, level }: Interior, panels: readonly Panel[], y: (p: Panel) => number | null): { more: Stretch[]; behind(p: Panel): Span[] } {
  const found = fireplacesOf(house).flatMap(({ level: storey, room, side, back, w, breast, style }) => {
    if (breast === 0 || storey !== level || !PLASTERED.has(style)) return [];
    const facing = OPPOSITE[side], flat = lengthwise(facing) === 'x', [u, line] = flat ? back : [back[1], back[0]], panel = panels.find((p) => p.facing === facing && p.cell.room === room && Math.abs(p.at - line) < 0.01 && p.u0 < u + 1e-3 && p.u1 > u - 1e-3 && y(p) !== null);
    if (!panel) return [];
    const [nx, , nz] = OUTWARD[facing], front = panel.at + (nx + nz) * breast, span: Span = [u - w / 2, u + w / 2], deep = { u0: Math.min(panel.at, front), u1: Math.max(panel.at, front) }, all = { room, y: y(panel)!, from: 'cut', to: 'cut', panel } as const;
    return [{ panel, span, more: [{ ...all, facing, at: front, u0: span[0], u1: span[1] }, { ...all, ...deep, facing: flat ? 'W' : 'N', at: span[0] }, { ...all, ...deep, facing: flat ? 'E' : 'S', at: span[1] }] as Stretch[] }];
  });
  return { more: found.flatMap((f) => f.more), behind: (p) => found.filter((f) => f.panel.facing === p.facing && Math.abs(f.panel.at - p.at) < NEAR && f.panel.cell.room === p.cell.room).map((f) => f.span) };
}

/** Whether a panel is the foot of a wall. */
export const fromFloor = (p: Panel): boolean => p.cell.floored && (p.behind.kind === 'outer' || p.behind.kind === 'screen') && Math.abs(p.y0 - p.cell.y0) < 1e-3;

/** Skirtings, crown mouldings and picture rails, as the home's style wants them. */
export function trimRooms(house: House, interior: Interior, { slots, trays }: Edging): void {
  const { b } = house, style = trimOf(house), { trim } = schemeOf(house.spec as unknown as HouseSpec), surface = trimSurface(house), panels = [...interior.panels()], gaps = new Gaps(house, interior), bare = new Map(panels.map((p) => [p, BARE.has(lookOf(house, p).kind)]));
  const run = (s: Stretch, section: readonly Vec2[], look = surface): void => { const { part } = b; b.part = markOn(house, s.panel, s.facing === s.panel.facing ? [s.u0, s.u1] : [s.at - 0.05, s.at + 0.05], s.y + section[section.length - 1]![1], s.y + section[0]![1]); moulding(b, b.batch(s.room.zone, look), s, section); b.part = part; };
  const low = skirting(style.base), stands = (p: Panel): boolean => fromFloor(p) && p.y1 - p.y0 > style.base.h + 0.1 && !bare.get(p) && !/garage|workshop/i.test(p.cell.room.name);
  for (const s of stretches(panels, (p) => (stands(p) ? p.y0 : null), (p, y) => gaps.in(p, y, y + style.base.h), jambs(house, interior))) run(s, low);

  // Where light comes from over the walls no moulding stands before it.
  const lit = new Set(slots.map((s) => s.room)), lid = (p: Panel): number | null => (p.cell.lidded && p.behind.kind !== 'step' && Math.abs(p.y1 - p.cell.y1) < 1e-3 && p.y1 - p.y0 > 0.2 && !bare.get(p) && !lit.has(p.cell.room) && !p.cell.room.spec.ceiling?.plain && roomKind(p.cell.room.spec) !== 'service' ? p.y1 - (trays.get(p.cell.room)?.drop ?? 0) : null);
  if (trim.crown > 0) {
    const section = crownSection(trim.crown), { more, behind } = aroundBreasts(interior, panels, lid), all = stretches(panels, lid, (p, y) => [...gaps.in(p, y - trim.crown, y, trim.crown * 0.7), ...behind(p)], more);
    free(interior, all, 0.03);
    for (const s of all) run(s, section);
  }
  // Where nothing else does, a bead covers the ends of a ceiling's boards.
  const boards = (p: Panel): number | null => (p.cell.lidded && (p.behind.kind === 'outer' || p.behind.kind === 'screen') && Math.abs(p.y1 - p.cell.y1) < 1e-3 && p.y1 - p.y0 > 0.04 && !lit.has(p.cell.room) && ceilingOf(house, lidRoom(interior, p.cell)) === 'timber' && (trim.crown === 0 || lid(p) === null) ? p.y1 : null);
  for (const s of stretches(panels, boards, (p, y) => gaps.in(p, y - 0.032, y))) run(s, BEAD, ceilingSurface(house, lidRoom(interior, s.panel.cell)));
  if (trim.rail) {
    const lower = (p: Panel): number | null => { const y = lid(p); return y === null || roomKind(p.cell.room.spec) === 'bath' || roomKind(p.cell.room.spec) === 'kitchen' || y - trim.crown - 0.32 < Math.max(p.y0 + 0.1, p.cell.room.floor + 2.4) ? null : y - trim.crown - 0.32; };
    const { more, behind } = aroundBreasts(interior, panels, lower), parted = (p: Panel, y: number): Span[] => [...gaps.in(p, y - 0.042, y), ...behind(p)], rails = whole(stretches(panels, lower, parted, more), panels, parted);
    toArches(interior, rails); free(interior, rails, 0.03);
    for (const s of rails) run(s, RAIL);
  }
}

/** Rails that end beside an arch run on over its shoulders, almost to the curve. */
function toArches({ screens }: Interior, rails: readonly Stretch[]): void {
  for (const screen of screens) for (const door of screen.doors) {
    const { circle } = archOf(screen, door);
    if (circle) for (const s of rails) {
      const up = s.y - 0.042 - door.sill - circle.y;
      if (lengthwise(s.facing) !== screen.axis || Math.abs(Math.abs(s.at - screen.line) - PARTITION) > NEAR || up < 0 || up > circle.radius) continue;
      const reach = Math.sqrt(Math.pow(circle.radius, 2) - Math.pow(up, 2)) + 0.02;
      if (Math.abs(s.u1 - (door.at - door.w / 2)) < NEAR) s.u1 = door.at - reach;
      if (Math.abs(s.u0 - (door.at + door.w / 2)) < NEAR) s.u0 = door.at + reach;
    }
  }
}

/** The sides of doorways without boards: the skirtings of both rooms turn the corner there and meet halfway. */
function jambs(house: House, { screens }: Interior): Stretch[] {
  return screens.flatMap((s) => (!s.solid || s.style === 'half' ? [] : s.doors.flatMap((d) => {
    const [back, front] = d.rooms;
    if (lined(house, d) || back.floor !== front.floor) return [];
    const flat = s.axis === 'x';
    return ([[back, -PARTITION, 0, flat ? 'N' : 'W'], [front, 0, PARTITION, flat ? 'S' : 'E']] as const).flatMap(([room, v0, v1, facing]): Stretch[] => {
      const panel = { facing, at: s.line + (v0 || v1), cell: { room }, behind: { kind: 'screen', screen: s } } as unknown as Panel;
      if (BARE.has(lookOf(house, panel).kind)) return [];
      return ([[d.at - d.w / 2, flat ? 'E' : 'S'], [d.at + d.w / 2, flat ? 'W' : 'N']] as const).map(([at, side]) => ({ room, facing: side, at, u0: s.line + v0, u1: s.line + v1, y: d.sill, from: 'cut', to: 'cut', panel }));
    });
  })));
}
