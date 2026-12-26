import type { Rect } from '../../schema/HomeSpec';
import type { House, HouseLevel } from '../context';
import { PARTITION, WALL_IN } from '../metric';
import { boxOf, planStairs, storeyOf, upTo, type Step } from './plan';

const right = (r: Rect): number => r.x + r.w, front = (r: Rect): number => r.z + r.d;
const mm = (v: number): number => Math.round(v * 1000) / 1000;
const covers = (rects: readonly Rect[], x: number, z: number): boolean => rects.some((r) => x > r.x - 1e-4 && x < right(r) + 1e-4 && z > r.z - 1e-4 && z < front(r) + 1e-4);

/** What `wanted` covers of the floor inside a storey's walls, as rectangles that do not overlap. */
export function openings(wanted: readonly Rect[], footprint: readonly Rect[]): Rect[] {
  const lines = (of: (r: Rect) => number[], walls: (r: Rect) => number[]): number[] => [...new Set([...wanted.flatMap(of), ...footprint.flatMap(walls)].map(mm))].sort((a, b) => a - b);
  const xs = lines((r) => [r.x, right(r)], (r) => [r.x + WALL_IN, r.x - WALL_IN, right(r) - WALL_IN, right(r) + WALL_IN]), zs = lines((r) => [r.z, front(r)], (r) => [r.z + WALL_IN, r.z - WALL_IN, front(r) - WALL_IN, front(r) + WALL_IN]);
  const reach = WALL_IN - 0.002, clear = (x: number, z: number): boolean => [-reach, 0, reach].every((dx) => [-reach, 0, reach].every((dz) => covers(footprint, x + dx, z + dz)));
  const open = zs.slice(1).map((z, k) => xs.slice(1).map((x, i) => { const mx = (x + xs[i]!) / 2, mz = (z + zs[k]!) / 2; return covers(wanted, mx, mz) && clear(mx, mz); }));
  const out: Rect[] = [];
  for (let k = 0; k < open.length; k++) for (let i = 0; i < open[k]!.length; i++) if (open[k]![i]) {
    let i1 = i, k1 = k;
    while (open[k]![i1 + 1]) i1++;
    while (open[k1 + 1]?.slice(i, i1 + 1).every(Boolean)) k1++;
    for (let b = k; b <= k1; b++) open[b]!.fill(false, i, i1 + 1);
    const r = { x: xs[i]!, z: zs[k]!, w: mm(xs[i1 + 1]! - xs[i]!), d: mm(zs[k1 + 1]! - zs[k]!) };
    if (r.w > 0.02 && r.d > 0.02) out.push(r);
  }
  // A sliver beside a jog in the wall is not worth a notch in the floor.
  return out.filter((r) => Math.min(r.w, r.d) > 0.1 || out.filter((o) => o !== r && o.x < right(r) + 0.01 && right(o) > r.x - 0.01 && o.z < front(r) + 0.01 && front(o) > r.z - 0.01).length > 1);
}

/** Holes that nearly touch become one where the box around them opens little that was floor. */
function joined(wanted: readonly Rect[]): Rect[] {
  const out: Rect[] = [];
  for (let r of wanted) {
    for (let i = 0; i < out.length; i++) {
      const o = out[i]!, x = Math.min(o.x, r.x), z = Math.min(o.z, r.z), box = { x, z, w: Math.max(right(o), right(r)) - x, d: Math.max(front(o), front(r)) - z }, shared = Math.max(0, Math.min(right(o), right(r)) - Math.max(o.x, r.x)) * Math.max(0, Math.min(front(o), front(r)) - Math.max(o.z, r.z));
      if (box.w < o.w + r.w + 0.12 && box.d < o.d + r.d + 0.12 && box.w * box.d < o.w * o.d + r.w * r.d - shared + 0.4) { out.splice(i, 1); r = box; i = -1; }
    }
    out.push(r);
  }
  return out;
}

/** A strip of floor narrower than this between a hole and a wall is no use to anyone. */
const STRIP = 0.5;
/** Widens a hole to the walls that run close beside it, where nothing stands between and nobody steps off or onto a stair. */
function toWalls(house: House, level: HouseLevel, hole: Rect, keep: readonly Rect[]): Rect {
  // The faces that look back at the hole from beyond one of its edges.
  const storey = storeyOf(house, level), faces = (upright: boolean, way: number): number[] => [
    ...level.spec.partitions?.flatMap(({ from: [ax, az], to: [bx, bz] }) => ((upright ? Math.abs(bx - ax) : Math.abs(bz - az)) < 0.05 ? [(upright ? ax + bx : az + bz) / 2 - way * PARTITION] : [])) ?? [],
    ...level.spec.footprint.map((r) => (way < 0 ? (upright ? r.x : r.z) + WALL_IN : (upright ? right(r) : front(r)) - WALL_IN)),
  ];
  let out = hole;
  for (const [upright, way] of [[true, -1], [true, 1], [false, -1], [false, 1]] as const) {
    const edge = upright ? (way < 0 ? out.x : right(out)) : way < 0 ? out.z : front(out), from = upright ? out.z : out.x, len = upright ? out.d : out.w, at = (t: number, d: number): [number, number] => (upright ? [edge + way * d, from + t] : [from + t, edge + way * d]);
    const met: number[] = [];
    let n = 0, blocked = false;
    for (let t = 0.05; t < len; t += 0.1, n++) for (let d = 0.025; d < STRIP + 0.05; d += 0.05) { const [x, z] = at(t, d); if (storey.solid(x, z)) { met.push(d); break; } if (storey.thing(x, z) > 0 || storey.doorway(x, z)) blocked = true; }
    if (blocked || met.length < n * 0.85) continue;
    // One that already runs into a partition ends at its face, not in the room behind it.
    const most = met.sort((p, q) => p - q)[met.length >> 1]!, wall = faces(upright, way).filter((v) => { const d = (v - edge) * way; return (d > 0.002 || (d < 0.005 - PARTITION && d > -0.005 - 2 * PARTITION)) && d <= STRIP && Math.abs(Math.max(0, d) - most) < 0.08; }).sort((p, q) => (p - q) * way)[0];
    if (wall === undefined) continue;
    const d = (wall - edge) * way, wide: Rect = upright ? { ...out, w: out.w + d, x: way < 0 ? wall : out.x } : { ...out, d: out.d + d, z: way < 0 ? wall : out.z }, strip: Rect = upright ? { x: Math.min(edge, wall), z: out.z, w: Math.max(0, d), d: out.d } : { x: out.x, z: Math.min(edge, wall), w: out.w, d: Math.max(0, d) };
    if (!keep.some((k) => k.x < right(strip) - 0.02 && right(k) > strip.x + 0.02 && k.z < front(strip) - 0.02 && front(k) > strip.z + 0.02)) out = wide;
  }
  return out;
}

const known = new WeakMap<House, Map<HouseLevel, Rect[]>>();
/** The open parts of a storey's floor, clear of the walls around it and of each other. */
export function planHoles(house: House, level: HouseLevel): readonly Rect[] {
  let levels = known.get(house);
  if (!levels) known.set(house, levels = new Map());
  let holes = levels.get(level);
  if (!holes) {
    const plans = planStairs(house), arriving = plans.filter((p) => p.to === level), tall = house.rooms.filter((r) => r.spec.ceiling?.kind === 'double' && r.level.index === level.index - 1).map((r) => r.bounds);
    // Where people stand before a stair goes down or up.
    const step = ({ at, rot, w }: Step): Rect => boxOf(at, rot, w / 2, 0, 0.7), keep = [...arriving.map((p) => step(p.head)), ...plans.filter((p) => p.from === level).map((p) => step({ ...p.foot, rot: p.foot.rot + 180 }))];
    const stairs = joined([...level.spec.voids ?? [], ...arriving.flatMap((p) => p.opening)].map((r) => arriving.reduce((cut, p) => upTo(cut, p, 0.45), r))), wanted = [...stairs.map((r) => (arriving.some((p) => p.opening.some((o) => o.x < right(r) && right(o) > r.x && o.z < front(r) && front(o) > r.z)) ? toWalls(house, level, r, keep) : r)), ...tall];
    levels.set(level, holes = level.index > 0 && wanted.length > 0 ? openings(joined(wanted), level.spec.footprint) : []);
  }
  return holes;
}
