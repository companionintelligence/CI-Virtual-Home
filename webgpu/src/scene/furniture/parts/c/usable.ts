import type { Aabb, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { HouseRoom } from '../../../house/context';
import { Settler, Spot, meet, type Job, type Listed } from './settle';

/** What is of use only with its back to a whole wall, and how many metres in front of it must be free for that. */
const BACKED: readonly (readonly [RegExp, number])[] = [
  [/^(fridge|wardrobe|armoire)$/, 0.5], [/^(washing-machine|dryer)$/, 0.45], [/^(toilet|pedestal-sink|vanity-sink|double-vanity)$/, 0.3],
  [/^(shower-cubicle)$/, 0.4], [/^(tall-cabinet|pantry|pantry-cabinet|bookcase|bookshelf|cube-storage|ladder-shelf|open-shelving|steel-shelving|wine-rack|laundry-hamper|coat-rack)$/, 0],
];
const frontOf = (type: string): number | null => BACKED.find(([kind]) => kind.test(type))?.[1] ?? null;
/** What nobody pushes aside to get at something behind it, what a fridge stands in one row with, and what a basin shares its pipes with. */
const HEAVY = /-run$|^range$|dishwasher|fridge|machine|dryer|cabinet|pantry|wardrobe|armoire|dresser|chest|bed$|sofa|tub|shower|toilet|vanity|sink|telescope|piano|dining-table|island|desk$|bookcase|bookshelf|storage$/, ROW = /^(counter-run|sink-run|corner-run|dishwasher|range|tall-cabinet|pantry)$/, BATH = /tub|shower|toilet/;
export const BASIN = /^(pedestal-sink|vanity-sink|double-vanity)$/;
/** How far a fridge's own row may take it, the least share of its width it keeps and the least width, and how far a basin may be from the bath in its room. */
const ALONG = 6, NARROW = 0.8, SLIM = 0.6, PIPES = 3.5;
/** The floor that someone needs who opens a large piece, in metres. */
const STAND = 0.6;
/** Metres of air left over something tall that is moved, so that it does not squeeze in under a stair. */
const OVER = 0.1;

/** How far something tall goes at least to stand clear of a window it covers a little of, in metres, and how much farther for one it covers whole. */
const SIDESTEP = 0.35, ACROSS = 5;
/** Metres to the nearest wall from which something that stands free counts as standing in the middle of a room. */
const BESIDE = 0.35;
/** The least share of its width that something tall keeps beside a window. */
const LEAST = 0.72;

/** What is made lower under a high window, and to what share of its height at most. */
export const TALL = /^(fridge|wardrobe|armoire|bookcase|bookshelf|pantry|cube-storage)$|cabinet$|shelving$|-shelf$|-rack$/, LOWER = 0.7;
/** How far something that stands free goes for a better place, in metres. */
const NEARBY = 1.2;

/** What stands on a floor or is going to. */
export interface Other { type: string; spot: Spot; size: Vec3; box: Aabb }
/** Where a piece is of use, in the room whose air is there. `corner` is the inner corner of a kitchen that it leaves open. */
export interface Place { spot: Spot; room: HouseRoom; w: number; h: number; corner?: Spot }

/** Whether a mirror is meant for a basin: on the wall behind it, or not far to its side. */
export function mirrors({ at, turn }: Spot, [w, , d]: Vec3, { type, at: hung, rot = 0 }: Listed): boolean {
  if (!type.includes('mirror') || rot !== turn) return false;
  const [u, v] = new Spot(at, turn).from(hung);
  return Math.abs(u) < w / 2 + 0.35 && Math.abs(v + d / 2) < 0.25;
}

/**
 * The place nearest to a spot where a piece that needs a wall behind it and room before it can be used: a step back to the wall, or the next free piece of wall.
 * Null where the spot itself will do, and where the room has no better one.
 */
export function usable(s: Settler, { room, item }: Job, from: Spot, [w, h, d]: Vec3, base: number, others: readonly Other[]): Place | null {
  const front = frontOf(item.type);
  if (front === null || !room.indoor) return null;
  const y0 = base + Math.min(0.25, h * 0.4), y1 = base + Math.min(h, 1.9) - 0.05, tall = h > 1.2, taken = (box: Aabb): boolean => others.some((o) => meet(o.box, box, 0.01));
  /** Metres from its back to the wall behind it, if that is one to stand against. */
  const gap = (at: Spot, wide: number, whole = 0.7): number | null => { const wall = s.backing(room, at, wide, y0, y1, { from: 0, reach: d / 2 + 0.75 }); return wall && wall.whole >= whole && s.glazed(room, at, wide, y0, y1) < (tall ? 0.25 : 0.5) ? wall.back - d / 2 : null; };
  /** The share of its width that something heavy stands before. */
  const barred = (at: Spot, wide: number): number => {
    if (front === 0) return 0;
    const before = at.moved(0, (d + front) / 2).box(wide, front, base + 0.1, base + 1, -0.01);
    return others.reduce((sum, { type, box }) => { if (!HEAVY.test(type) || !meet(box, before)) return sum; const a = at.from([box.min[0], box.min[2]])[0], c = at.from([box.max[0], box.max[2]])[0]; return sum + Math.max(0, Math.min(wide / 2, Math.max(a, c)) - Math.max(-wide / 2, Math.min(a, c))) / wide; }, 0);
  };
  /** Whether nothing at all is where someone stands to open it. */
  const roomy = (at: Spot, wide: number): boolean => { const before = at.moved(0, (d + STAND) / 2).box(wide, STAND, base + 0.1, base + 1); return !others.some(({ box }) => meet(box, before, 0.01)); };
  /** What stands free has its light from any side. */
  const free = item.type === 'coat-rack', shades = (at: Spot): boolean => free && s.lit(room, at.at, w + 0.5, y1, d / 2 + 0.45);
  if (free && !shades(from) && Math.max(...s.pressed(room, from, w, d, y0, y1, BESIDE)) > -BESIDE) return null;
  /** Metres that it has to go to its right, and to its left, to stand clear of windows and doors with the boards around them. */
  const past = (at: Spot, wide: number, top = y1): Vec2 => (tall ? s.across(room, at, wide, y0, top) : [0, 0]);
  /** Its height at a place, where it ends below a high window. */
  const under = (at: Spot, wide: number): number => (TALL.test(item.type) && tall ? Math.min(h, s.under(room, at, wide, base + h * LOWER) - base) : h);
  const behind = gap(from, w), open = barred(from, w) < 0.5, reach = (o: Other): number => Math.hypot(...from.from(o.spot.at));
  const bath = BASIN.test(item.type) ? others.filter((o) => BATH.test(o.type) && Settler.inside(room, o.spot.at)).sort((p, q) => reach(p) - reach(q))[0] : undefined, dry = bath !== undefined && reach(bath) > PIPES;
  let stay: Place | null | undefined;
  if (open && behind !== null && !dry && !shades(from)) {
    const at = from.moved(0, 0.012 - behind);
    stay = behind < 0.06 ? null : s.fits(room, at, [w, h, d], base, taken) ? { spot: at, room, w, h } : undefined;
    if (stay !== undefined && Math.max(...past(from, w)) === 0) return stay;
  }
  const most = free ? NEARBY : stay === undefined ? Infinity : SIDESTEP + ACROSS * s.glazed(room, from, w, y0, y1);
  const goal = dry ? bath.spot : from, tries: { spot: Spot; room: HouseRoom; w: number; cost: number }[] = [];
  const away = (at: Spot): number => Math.hypot(...goal.from(at.at)) + (at.turn === from.turn || dry ? 0 : 0.3);
  // A fridge goes to an end of its row of cupboards, also where that lies beyond the kitchen as drawn, or turns around in its corner.
  if (item.type === 'fridge') {
    for (const o of others) if (ROW.test(o.type) && reach(o) < ALONG) for (const s1 of [-1, 1]) {
      const spot = o.spot.moved(s1 * ((o.size[0] + w) / 2 + 0.003), (d - o.size[2]) / 2), there = s.house.airAt(room.level.id, ...spot.at);
      if (there) tries.push({ spot, room: Settler.inside(there, spot.at) ? there : { ...there, bounds: { x: spot.at[0] - w, z: spot.at[1] - w, w: 2 * w, d: 2 * w } }, w, cost: away(spot) * 0.3 });
    }
    for (const turn of [90, 270]) for (const wide of [w, Math.max(Math.min(w, SLIM), w * NARROW)]) for (const side of [-1, 1]) { const spot = new Spot(from.to(side * (w - d) / 2, (wide - d) / 2), (from.turn + turn) % 360); tries.push({ spot, room, w: wide, cost: 0.1 + (w - wide) }); }
  }
  for (const [i, u] of past(from, w).entries()) if (u) {
    const way = i ? -1 : 1, back = Math.min(0, 0.012 - (behind ?? 0.012));
    for (const more of [0.006, 0.1, 0.2]) tries.push({ spot: from.moved(way * (u + more), back), room, w, cost: u + more });
    // Between a window and its neighbor it is a little narrower.
    if (u < w * (1 - LEAST)) tries.push({ spot: from.moved(way * (u + 0.006) / 2, back), room, w: w - u - 0.006, cost: u + 0.3 });
  }
  for (const spot of s.alongWalls(room, w, d, (y0 + y1) / 2)) tries.push({ spot, room, w, cost: away(spot) + (item.type === 'fridge' ? 1 : 0) });
  tries.sort((p, q) => p.cost - q.cost);
  // Where no place is clear of the boards around windows, one clear of the panes will do.
  for (const clear of stay === undefined && tall ? [true, false] : [true]) for (const { spot, room: there, w: wide, cost } of tries) {
    if (cost > most) break;
    const high = under(spot, wide), top = base + Math.min(high, 1.9) - 0.05;
    if ((front > 0.45 ? !roomy(spot, wide) : barred(spot, wide) > 0.2) || !s.fits(there, spot, [wide, h, d], base, taken) || (tall && s.struck(there, spot.moved(0, OVER / 2), wide, d - OVER, base + h, base + h + OVER))) continue;
    const back = gap(spot, wide, 0.88);
    if (back === null || back > 0.09 || (tall && (clear ? Math.max(...past(spot, wide, top)) > 0 : s.glazed(room, spot, wide, y0, top) > 0.02)) || shades(spot)) continue;
    const beside = s.pressed(room, from, w, d, y0, y1, 0.1), corner = !open && item.type === 'fridge' && Math.hypot(...from.from(spot.at)) > w / 2 ? from.moved((beside[0] > beside[1] ? 1 : -1) * (w / 2 - 0.31), 0.31 - d / 2 + Math.max(0, 0.004 - (behind ?? 0.004))) : undefined;
    return { spot, room: there, w: wide, h: high, ...(corner && { corner }) };
  }
  return stay ?? null;
}
