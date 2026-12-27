import type { Vec3, Vec2 } from '../../geometry/MeshBuilder';
import type { Rect } from '../../schema/HomeSpec';
import type { House, HouseLevel } from '../context';
import { SLAB } from '../metric';
import { FACING, OUTWARD, perimeter } from '../walls';
import type { SiteItem } from '../types';
import { acrossOf, less, railEdges, type RailEdge, type Span } from './edges';
import { LIP, noseOf, railEnds } from './flights';
import { planHoles } from './holes';
import { GUARD, railLook, usualRail, type StairLook } from './looks';
import { ahead, heading, planStairs, riserOf, runOf, storeyOf, type StairPlan, type Step } from './plan';
import { buildRail, type RailStyle } from './rails';

const flat = (p: Vec3): [number, number] => [p[0], p[2]];
const beside = (r: Rect, x: number, z: number, reach: number): boolean => x > r.x - reach && x < r.x + r.w + reach && z > r.z - reach && z < r.z + r.d + reach;

/** The storey a fence stands on when it is drawn inside the house: a railing, then. */
export const storeyFenced = (house: House, { type, y, path }: SiteItem): HouseLevel | undefined => (type === 'fence' && typeof y === 'number' && path ? house.levels.find((l) => l.index > 0 && Math.abs(y - l.floor) < 0.3 && path.every((p) => house.covers(l.id, p[0]!, p[1]!))) : undefined);
const FENCES: Partial<Record<string, RailStyle>> = { 'slat-h': 'slats', glass: 'glass', metal: 'metal' };
/** A railing a spec draws. */
interface Drawn { from: Vec2; to: Vec2; style: RailStyle | undefined; color?: string | undefined }
const drawnOn = (house: House, level: HouseLevel): Drawn[] => [
  ...(level.spec.balustrades ?? []).map(({ from, to, style }): Drawn => ({ from, to, style })),
  ...(house.spec.site ?? []).flatMap((item): Drawn[] => (storeyFenced(house, item) === level ? item.path!.slice(1).map((to, i): Drawn => ({ from: item.path![i] as Vec2, to: to as Vec2, style: FENCES[item.style ?? ''] ?? 'timber', color: item.color })) : [])),
];
const around = (holes: readonly Rect[], { from, to }: Drawn): boolean => holes.some((r) => beside(r, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0.9));

const shaftAt = (house: House, x: number, z: number): boolean => (house.spec.features ?? []).some((f) => f.type === 'lift' && Math.max(Math.abs(x - f.at[0]), Math.abs(z - f.at[1])) < Math.max(f.w ?? 1.5, f.d ?? 1.6) / 2);

/** The kind of railing a stair shares with the hole it climbs through. */
export function railOf(house: House, plan: StairPlan): RailStyle {
  const holes = planHoles(house, plan.to), listed = drawnOn(house, plan.to).find((r) => around(holes, r))?.style;
  return listed ?? (plan.style === 'colonial' ? 'colonial' : plan.style === 'closed' && usualRail(house) === 'glass' && plan.spec.stringer === undefined ? 'timber' : usualRail(house));
}

/** The color a spec gives the railing around a stair's hole, which its handrail takes as well. */
export const railColorOf = (house: House, plan: StairPlan): string | undefined => { const holes = planHoles(house, plan.to); return drawnOn(house, plan.to).find((r) => around(holes, r))?.color; };

/** Railings and trim round the holes in a storey's floor, and the railings its spec draws elsewhere. */
export function guardLevel(house: House, level: HouseLevel, looks: ReadonlyMap<StairPlan, StairLook>): void {
  const { b } = house, holes = planHoles(house, level), plans = planStairs(house), storey = storeyOf(house, level), arriving = plans.filter((p) => p.to === level), leaving = plans.filter((p) => p.from === level), y = level.floor, drawn = drawnOn(house, level);
  const tall = house.rooms.filter((r) => r.spec.ceiling?.kind === 'double' && r.level.index === level.index - 1), look = arriving[0] ? looks.get(arriving[0])! : undefined;
  const listed = drawn.find((r) => around(holes, r)), style = listed?.style ?? look?.rail.style ?? usualRail(house), usual = railLook(house, style, listed?.color, GUARD.h), rail = !listed && look && arriving[0]!.spec.handrail ? { ...usual, hand: look.rail.hand } : usual, wood = look?.tread ?? { finish: 'oak', color: '#b18a5e' } as const;
  const plain = style === 'glass' || style === 'metal' || style === 'slats', paint = { finish: 'paintedWood', color: plain ? house.palette.ceiling : '#f1eee7' } as const, under = Math.max(...house.levels.filter((l) => l.ceiling < y).map((l) => l.ceiling), y - 0.6), deep = y - under > SLAB - 0.01 && y - under < 0.6 ? y - under : SLAB;
  const below = house.levels.filter((l) => l.ceiling < y).sort((p, q) => q.ceiling - p.ceiling)[0];
  const edges = (holes.length > 0 ? perimeter(holes) : []).map((e): RailEdge => ({ ...e, rails: [] }));
  for (const edge of edges) {
    const { side, line, from, to } = edge, across = acrossOf(side), [ox, , oz] = OUTWARD[side], at = (t: number, out: number, up = 0): Vec3 => (across ? [t, y + up, line + oz * out] : [line + ox * out, y + up, t]);
    // What lies along it: floor, with or without room to stand on, or a wall.
    const floor: [number, number][] = [], room: [number, number][] = [], walls: [number, number][] = [];
    const add = (list: [number, number][], t: number): void => { const last = list[list.length - 1]; if (last && t - last[1] < 0.03) last[1] = Math.min(to, t + 0.025); else list.push([t - 0.025, Math.min(to, t + 0.025)]); };
    for (let t = from + 0.025; t < to; t += 0.05) {
      const near = flat(at(t, 0.04)), far = flat(at(t, 0.13));
      if (storey.solid(...near)) { add(walls, t); continue; }
      if (!house.covers(level.id, ...near)) continue;
      add(floor, t);
      if (!storey.solid(...far)) add(room, t);
    }
    const board = (spans: readonly Span[], build: (half: number, zone: string) => void, seen = 0.3): void => { for (const [a, e] of spans) { const [x, , z] = at((a + e) / 2, 0); b.place([x, y, z], FACING[side], () => build((e - a) / 2, house.zoneAt(level.id, ...flat(at((a + e) / 2, seen))))); } };
    const step = ({ at: [x, z], rot, w }: Step, reach: number): Span | null => (across === Math.abs(Math.cos(rot * Math.PI / 180)) > 0.9 && Math.abs((across ? z : x) - line) < reach ? [(across ? x : z) - w / 2, (across ? x : z) + w / 2] : null);
    let lipped: Span[] = floor;
    edge.rails = room;
    // Nobody falls where a flight arrives, or starts from right behind the edge.
    for (const p of arriving) { const s = step(p.head, 0.2), rest = p.winding ? (1.3 - p.head.w) / 2 : 0.05; if (s) { edge.rails = less(edge.rails, s[0] - rest, s[1] + rest); if (!p.winding) { const [left, right] = noseOf(house, p), c = (s[0] + s[1]) / 2, [sin, cos] = heading(p.head.rot), more = across ? cos > 0 : sin < 0; lipped = less(lipped, c - (more ? right : left), c + (more ? left : right)); } } }
    for (const p of leaving) { const s = p.winding ? null : step(p.foot, 0.55); if (s) edge.rails = less(edge.rails, s[0] - 0.05, s[1] + 0.05); }
    // A flight that climbs away over the edge closes it: a guard would stand across its steps.
    for (const f of leaving.flatMap((p) => p.flights)) {
      const [sin, cos] = heading(f.rot);
      if (across !== Math.abs(cos) > 0.9) continue;
      const along = across ? (line - f.at[1]) * Math.sign(cos) : (line - f.at[0]) * Math.sign(sin), c = across ? f.at[0] : f.at[1];
      if (along > 0 && along < runOf(f) && f.y0 + along / f.going * riserOf(f) - y < GUARD.h + 0.3) edge.rails = less(edge.rails, c - f.w / 2 - 0.05, c + f.w / 2 + 0.05);
    }
    for (const r of tall) if (r.spec.ceiling?.rail === false && !listed) { const p = at((from + to) / 2, -0.2); if (beside(r.bounds, p[0], p[2], 0.05)) edge.rails = []; }
    // A lift's shaft closes its own hole, and people step out of it.
    { const [x, , z] = at((from + to) / 2, -0.2); if (shaftAt(house, x, z)) edge.rails = []; }
    edge.rails = edge.rails.filter(([a, e]) => e - a > 0.16);
    // Over an outside wall of the storey below, that wall's own inner face covers the edge.
    const bare = house.runs.filter((r) => acrossOf(r.side) === across && Math.abs(r.line - line) < 0.02 && arriving.some((p) => p.from === r.level)).reduce<Span[]>((spans, r) => less(spans, r.from, r.to), floor);
    board(bare, (half, zone) => { b.box(b.batch(zone, paint), [-half, -deep - 0.012, -0.014], [half, -0.004, 0.004], { occlude: false, skip: ['B'] }); });
    // Its lower edge, a finger wide, belongs to the ceiling it is seen with.
    if (below) board(bare, (half) => { const [x, , z] = at((from + to) / 2, 0.3), zone = house.zoneAt(below.id, x, z), low = -deep - 0.012; b.quad(b.batch(zone, paint), [-half, low, -0.014], [2 * half, 0, 0], [0, 0, 0.018], { bake: false }); b.quad(b.batch(zone, paint), [half, low, -0.014], [-2 * half, 0, 0], [0, 0.012, 0], { bake: false }); });
    board(lipped.filter(([a, e]) => e - a > 0.08), (half, zone) => { b.box(b.batch(zone, wood), [-half, -0.018, -0.026], [half, 0.005, LIP], { bevel: 0.006, occlude: false }); });
    // The walls of two storeys meet behind a board.
    board(walls.filter(([a, e]) => e - a > 0.1), (half, zone) => { b.box(b.batch(zone, paint), [-half, plain ? -0.045 : -0.1, -0.014], [half, 0.012, 0.002], { skip: ['S'], bevel: 0.004, bake: false, occlude: false }); }, -0.1);
  }
  // Where a stair's own railings end, or pass the edge on their way up, the guards beside them begin.
  const ends = [...arriving.flatMap((p) => railEnds(house, p, looks.get(p)!.rail.style).head), ...leaving.flatMap((p) => railEnds(house, p, looks.get(p)!.rail.style).foot.flatMap((e) => [0, 0.12, 0.24, 0.36, 0.48].map((t) => ahead(e, p.foot.rot, 0, t))))].map(([x, z]) => ({ x, z, r: 0.09 }));
  railEdges(b, edges, rail, y, (x, z) => house.zoneAt(level.id, x, z), { out: GUARD.out, posts: ends, wall: (x, z) => storey.solid(x, z) });
  for (const own of drawn) {
    if (around(holes, own)) continue;
    const { from, to } = own, zone = house.zoneAt(level.id, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2);
    buildRail(b, zone, railLook(house, own.style ?? usualRail(house), own.color, GUARD.h), { from: [from[0], y, from[1]], to: [to[0], y, to[1]], posts: [true, true] });
  }
}
