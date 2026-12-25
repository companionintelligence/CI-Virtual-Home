import type { Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { House } from '../context';
import { baysOf, underBay } from '../features/bay';
import { WALL_OUT } from '../metric';
import { run } from '../roofs/parts';
import { inLoft, roomIn } from '../roofs/placed';
import type { Outside } from '../shell/outside';
import { blend, claddingSurface } from '../surfaces';
import type { FacadeBand } from '../types';
import { FACING, lengthwise, perimeter, volumeAt, wallPoint, wallTop, type WallRun } from '../walls';
import { frontsOf } from './front';

const bandsOf = (house: House): readonly FacadeBand[] => { const { facade } = house.spec; return !facade || Array.isArray(facade) ? [] : facade.bands ?? []; };

/** String courses and the bands between storeys, around the walls and past the openings. */
export function buildBands(house: House, outside: Outside): void {
  for (const band of bandsOf(house)) if (course(house, outside, band) === 0) house.problem(`facade: no wall for the band at ${band.y.toFixed(2)}`);
}

/** Builds one band and returns its length. */
function course(house: House, outside: Outside, { y, h = 0.18, material, color, proud = 0.035, sides }: FacadeBand): number {
  const { b } = house, middle = y + h / 2, top = Math.max(...house.levels.map((l) => l.top));
  // One above the walls goes around the parapet, which follows the storey under it.
  const levels = house.levels.filter((l) => (middle > l.floor && middle <= l.top) || (middle > top && l.top === top)), cut = material === 'stone', surface: Surface = cut ? { finish: 'concrete', color: color ?? '#cfc8bb' } : material ? claddingSurface(material, color ?? house.palette.trim) : { finish: 'paint', color: color ?? house.palette.trim };
  let total = 0;
  for (const level of levels) for (const e of perimeter(level.spec.footprint)) {
    if (sides && !sides.includes(e.side)) continue;
    const wall: WallRun = { level, ...e }, at = (u: number, v: number, out: number): Vec3 => wallPoint(wall, u, v, out), probe = Math.min(middle, level.top - 0.05), around = (u: number, step: number): boolean => { const [x, , z] = at(u + step * 0.05, 0, 0.1); return house.covers(level.id, x, z); };
    // Past the top of a lower part of the storey there is no wall.
    const over = (u: number): boolean => { const [x, , z] = at(u, 0, -0.1), low = wallTop(level, volumeAt(level, x, z)); return low < level.top - 0.05 && y + h > low + 0.01; };
    const ends: Vec2 = [around(e.from, -1) ? WALL_OUT : -WALL_OUT, around(e.to, 1) ? -WALL_OUT : WALL_OUT];
    // Where the wall around the corner has no band, this one ends square.
    const goesOn = (end: 0 | 1): boolean => !sides || sides.includes(lengthwise(e.side) === 'x' ? (ends[end] > 0 ? 'E' : 'W') : ends[end] > 0 ? 'S' : 'N');
    const turns = [goesOn(0) ? (ends[0] < 0 ? 1 : -1) : 0, goesOn(1) ? (ends[1] > 0 ? 1 : -1) : 0] as const, from = e.from + ends[0], to = e.to + ends[1];
    const holes = house.holes.filter((o) => o.run.side === e.side && Math.abs(o.run.line - e.line) < 0.05 && o.sill < y + h && o.head > y), cuts = holes.map((o): Vec2 => [o.at - o.w / 2 - 0.01, o.at + o.w / 2 + 0.01]);
    // Other walls that stand against this one.
    const step = 0.05, n = Math.ceil((to - from) / step);
    for (let i = 0; i < n; i++) { const u = from + (i + 0.5) * (to - from) / n; if (outside.solid(at(u, probe, WALL_OUT + 0.04)) || roomIn(house, at(u, middle, WALL_OUT + 0.05)) || inLoft(house, at(u, y + h, WALL_OUT + 0.05)) || over(u) || (middle < level.top && !outside.solid(at(u, probe, WALL_OUT - 0.02)))) cuts.push([from + i * (to - from) / n, from + (i + 1) * (to - from) / n]); }
    const spans = cuts.reduce((left, [p, q]) => left.flatMap(([a, z]): [number, number][] => (q <= a || p >= z ? [[a, z]] : [[a, p], [q, z]])).filter(([a, z]) => z - a > 0.06), [[from, to]] as [number, number][]);
    const way = e.side === 'S' || e.side === 'W', [mx, , mz] = at((from + to) / 2, 0, 1), brush = b.batch(house.yardAt(mx, mz), surface), section = (tall: number): Vec2[] => [[0, 0], [proud - 0.004, 0], [proud, 0.004], [proud, tall - 0.006], [proud - 0.004, tall - 0.002], [0, tall + Math.min(0.012, proud * 0.3)]];
    // Over the head of an opening that reaches into it, and under its sill, what is left of the band goes on. A bay hides what lies behind it.
    for (const [i, o] of holes.entries()) {
      const { above = 0, below = 0 } = frontsOf(house).find((f) => f.hole === o)?.reach ?? {}, [p, q] = cuts[i]!, bay = baysOf(house).find((v) => v.hole === o), [x, , z] = at(o.at, 0, WALL_OUT + 0.1);
      for (const [low, high] of [[y, bay ? underBay(house, x, z) ?? y : o.sill - below - 0.004], [bay?.above ? y + h : o.head + above + 0.004, y + h]] as const) if (high - low > 0.03 && p > from && q < to && !over(o.at)) run(b, brush, at(way ? p : q, low, WALL_OUT), at(way ? q : p, low, WALL_OUT), section(high - low), { bake: true, caps: [false, false] });
    }
    for (const [a, z] of spans) {
      const miter: [number, number] = [a === from ? turns[0] : 0, z === to ? turns[1] : 0];
      run(b, brush, at(way ? a : z, y, WALL_OUT), at(way ? z : a, y, WALL_OUT), section(h), { miter: way ? miter : [miter[1], miter[0]], bake: true, caps: [miter[way ? 0 : 1] === 0, miter[way ? 1 : 0] === 0] });
      // Cut stone comes in lengths, with a joint between them.
      if (cut) { const n = Math.max(1, Math.round((z - a) / 0.95)), joint = b.batch(brush.batch.zone, { finish: 'concrete', color: blend(surface.color ?? '#cfc8bb', '#5c564c', 0.5) }); for (let i = 1; i < n; i++) b.place(at(a + (z - a) * i / n, y, WALL_OUT + proud), FACING[e.side], () => b.quad(joint, [-0.002, 0.004, 0.0007], [0.004, 0, 0], [0, h - 0.01, 0], { bake: false })); }
      total += z - a;
    }
  }
  return total;
}
