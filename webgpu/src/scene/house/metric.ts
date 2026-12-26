import { METRIC } from '../../core/units';
import type { HouseSpec, Level, Opening, SiteItem } from './types';

/** Depth of the floor between two storeys. */
export const SLAB = 0.22;
/** An exterior wall runs from just inside its footprint line, where furniture was placed against it, to this far outside. Partitions stand centered on their line, and run on flush where such a wall continues them. */
export const WALL_IN = 0.07, WALL_OUT = 0.22, PARTITION = 0.07;
const CLEAR_MIN = METRIC.ceilingMin, CLEAR_MAX = METRIC.ceilingMax, DOOR = METRIC.doorHeight, NEAR = 0.35;
/** Height of a door in a home that is built as drawn. */
const DRAWN_DOOR = 2.1;

/** A storey after fitting: `height` reaches the next floor's top or the eaves, `clear` the ceiling. */
export interface FittedLevel extends Level { clear: number }
export interface FittedSpec extends Omit<HouseSpec, 'levels'> { levels: FittedLevel[]; /** Old elevation to new, for anything tied to the storeys. */ lift(y: number): number }

type Span = { x: number; z: number; w: number; d: number };
const overlap = (a: readonly Span[], b: readonly Span[]): boolean => a.some((p) => b.some((q) => p.x < q.x + q.w - 0.2 && p.x + p.w > q.x + 0.2 && p.z < q.z + q.d - 0.2 && p.z + p.d > q.z + 0.2));

/**
 * The homes were drawn with doors of 2.0-2.3 m and storeys of 2.4-3.2 m. This stretches them, upward only, to doors of 2.4 m and
 * rooms of 3.0-3.6 m. Plans keep their shape; storeys, window heads, roofs, decks and outdoor stairs rise together.
 */
export function fitToMetric(source: HouseSpec): FittedSpec {
  if (source.asDrawn) return asDrawn(source);
  const spec = structuredClone(source), levels = [...spec.levels].sort((a, b) => a.y - b.y);
  // Attics keep their knee walls, and storeys nobody walks through their height.
  const lowRoom = (l: Level): boolean => l.knee !== undefined || (l.height < 2 && !(l.rooms ?? []).some((r) => (r.items ?? []).length > 0));
  const above = (l: Level): Level | undefined => levels.filter((o) => o.y >= l.y + l.height - NEAR && overlap(l.footprint, o.footprint)).sort((a, b) => a.y - b.y)[0];
  // Storeys that overlap in height, as in a split level, stretch together.
  const groups: { from: number; to: number; k: number }[] = [];
  for (const l of levels) {
    const next = above(l), pitch = next ? next.y - l.y : l.height, slab = next ? SLAB : 0, k = lowRoom(l) ? 1 : Math.max(1, (CLEAR_MIN + slab) / pitch), last = groups[groups.length - 1];
    if (last && l.y < last.to - NEAR) { last.to = Math.max(last.to, l.y + pitch); last.k = Math.max(last.k, k); }
    else groups.push({ from: l.y, to: l.y + pitch, k });
  }
  const lift = (y: number): number => {
    let out = Math.min(y, groups[0]?.from ?? 0), at = out;
    for (const g of groups) {
      if (y <= at) break;
      const start = Math.max(at, Math.min(y, g.from)), end = Math.max(start, Math.min(y, g.to));
      out += start - at + (end - start) * g.k;
      at = end;
    }
    return out + Math.max(0, y - at);
  };
  const fitted = spec.levels.map((l): FittedLevel => {
    const base = lift(l.y), rise = (h: number): number => lift(l.y + h) - base, next = above(l), height = rise(next ? Math.max(l.height, next.y - l.y) : l.height), clear = Math.min(CLEAR_MAX, next ? height - SLAB : height);
    const openings = (l.openings ?? []).map((o) => fitOpening(o, rise, clear));
    const partitions = (l.partitions ?? []).map((p) => ({ ...p, ...(p.height === undefined ? {} : { height: Math.min(clear, rise(p.height + 0.1)) }), ...(p.doors ? { doors: p.doors.map((d) => ({ ...d, h: DOOR })) } : {}) }));
    return { ...l, y: base, height, clear, openings, partitions, footprint: l.footprint.map((r) => (r.h === undefined ? r : { ...r, h: rise(r.h) })), ...(l.knee === undefined ? {} : { knee: rise(l.knee) }), ...(l.plinth?.h === undefined ? {} : { plinth: { ...l.plinth, h: lift(l.plinth.h) } }) };
  });
  const from = new Map(source.levels.map((l) => [l.id, l])), riseOn = (id: string | undefined, h: number): number => { const l = from.get(id ?? '') ?? source.levels[0]!; return lift(l.y + h) - lift(l.y); };
  const zones = Array.isArray(spec.facade) ? spec.facade : spec.facade?.zones, bands = Array.isArray(spec.facade) ? undefined : spec.facade?.bands;
  for (const z of zones ?? []) { if (z.yFrom !== undefined) z.yFrom = riseOn(z.level, z.yFrom); if (z.yTo !== undefined) z.yTo = riseOn(z.level, z.yTo); }
  for (const b of bands ?? []) b.y = lift(b.y);
  for (const r of spec.roofs ?? []) r.y = lift(r.y);
  for (const f of spec.features ?? []) {
    if (f.type === 'porch' && f.floorY !== undefined) f.floorY = lift(f.floorY);
    if (f.type === 'bay') { if (f.h !== undefined) f.h = riseOn(f.level, f.h); if (f.head !== undefined) f.head = riseOn(f.level, f.head); }
  }
  for (const s of spec.site ?? []) liftSite(s, lift);
  return { ...spec, levels: fitted, lift };
}

/** A home designed to its real heights: nothing is stretched. Storeys keep their floors, and doors are as high as they say, 2.1 m otherwise. */
function asDrawn(source: HouseSpec): FittedSpec {
  const spec = structuredClone(source);
  const levels = spec.levels.map((l): FittedLevel => {
    const next = spec.levels.filter((o) => !o.aloft && o.y >= l.y + l.height - NEAR && overlap(l.footprint, o.footprint)).sort((a, b) => a.y - b.y)[0], height = next ? Math.max(l.height, next.y - l.y) : l.height, clear = next ? height - SLAB : height, limit = clear - 0.06;
    // A room open to the roof has windows in its gable as high as its vault goes.
    const air = (o: Opening): number => (l.knee === undefined || next ? 0 : Math.max(0, ...(l.rooms ?? []).filter((r) => { const [from, to] = o.side === 'N' || o.side === 'S' ? [r.bounds.x, r.bounds.x + r.bounds.w] : [r.bounds.z, r.bounds.z + r.bounds.d]; return r.ceiling?.kind === 'vault' && o.at > from && o.at < to; }).map((r) => r.ceiling!.rise ?? 1.1)));
    const openings = (l.openings ?? []).map((o): Opening => (o.head === 'round' ? { ...o, h: o.w } : o.type === 'door' ? { ...o, h: Math.min(limit, o.h ?? DRAWN_DOOR) } : { ...o, h: Math.max(0.3, Math.min(limit + air(o) - (o.sill ?? (o.type === 'window' ? 0.9 : 0)), o.h ?? (o.type === 'window' ? 1.3 : DRAWN_DOOR))) }));
    // Under a loft whose floor lies over the wall tops, the walls end where they are told to and the roof begins there.
    const footprint = next?.knee !== undefined && next.y - l.y - l.height > 0.3 ? l.footprint.map((r) => ({ ...r, h: r.h ?? l.height })) : l.footprint;
    return { ...l, footprint, height, clear, openings, partitions: (l.partitions ?? []).map((p) => ({ ...p, ...(p.doors ? { doors: p.doors.map((d) => ({ ...d, h: Math.min(limit, d.h ?? DRAWN_DOOR) })) } : {}) })) };
  });
  return { ...spec, levels, lift: (y) => y };
}

function fitOpening(o: Opening, rise: (h: number) => number, clear: number): Opening {
  // Large sheets of glass are ordered by the measures of the hole; what is behind them decides how high they may go.
  if (o.panes !== undefined && o.type !== 'door') return o;
  const limit = clear - 0.06;
  if (o.head === 'round') return { ...o, sill: rise(o.sill ?? 0.9), h: o.w };
  if (o.type === 'door') return { ...o, h: Math.min(DOOR, limit) };
  const sill = o.sill ?? (o.type === 'window' ? 0.9 : 0), head = Math.min(limit, rise(sill + (o.h ?? (o.type === 'window' ? 1.3 : 2.2))));
  if (o.type !== 'window') return { ...o, h: Math.min(limit, Math.max(DOOR, head)) };
  // Sills keep their height above the floor, so counters and desks still fit under them; strips near the ceiling rise with it.
  const low = sill < 1.4 ? sill : rise(sill);
  return { ...o, sill: low, h: Math.max(0.3, head - low) };
}

/** Decks, terraces and stairs that reach a storey follow it up; plants, fences and furniture keep their size. */
function liftSite(s: SiteItem, lift: (y: number) => number): void {
  if (typeof s.y === 'number') s.y = lift(s.y);
  if (s.type === 'deck' && typeof s.h === 'number') s.h = lift(s.h);
  if (s.type === 'stair') for (const key of ['from', 'to'] as const) { const p = s[key]; if (p && p.length === 3) s[key] = [p[0], p[1], lift(p[2])]; }
}
