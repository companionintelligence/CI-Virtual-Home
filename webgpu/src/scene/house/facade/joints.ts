import { PART, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { House, HouseLevel } from '../context';
import { WALL_OUT } from '../metric';
import { edgeOf, roofsOf } from '../roofs/model';
import { inLoft, roomIn } from '../roofs/placed';
import type { Outside } from '../shell/outside';
import { blend, lightnessOf } from '../surfaces';
import type { Side } from '../types';
import { FACING, lengthwise, perimeter, volumeAt, wallPoint, type WallRun } from '../walls';
import type { Front } from './front';
import { wallLamp } from './lanterns';

/** Usual width of a panel of render between two joints, half the width of a joint, and how finely a line is followed past openings and other walls. */
const PANEL = 2.4, HALF = 0.006, STEP = 0.05;
/** Spacing of the fins in front of a pavilion, their thickness and depth, and how far over its foot they start. */
const FIN = 0.6, THICK = 0.03, DEEP = 0.075, FOOT = 0.2;
const RENDERED = new Set(['stucco', 'plaster', 'limewash']), PLAIN = new Set(['modern', 'mid-century', 'scandi', 'industrial']);

/** Metal in front of dark render, lighter than the wall. */
const profile = (wall: string, light = 0.34): Surface => ({ finish: 'aluminium', color: blend(wall, '#a7adb1', light) });

/** The joints that divide the smooth render of newer houses, on from the edges of the openings where they can be, metal profiles on the corners of dark walls, and fins around a dark storey that stands by itself on the roof of the one below. */
export function buildJoints(house: House, outside: Outside, fronts: readonly Front[]): void {
  const { b } = house;
  if (!PLAIN.has(house.palette.style.key)) return;
  const lines = new Map<string, { side: Side; line: number; runs: WallRun[] }>();
  for (const level of house.levels) if (level.spec.knee === undefined) for (const e of perimeter(level.spec.footprint)) { const key = `${e.side} ${e.line}`, known = lines.get(key) ?? { side: e.side, line: e.line, runs: [] }; known.runs.push({ level, ...e }); lines.set(key, known); }
  const colorOf = (level: HouseLevel, side: Side, line: number, u: number, y: number): string | null => {
    const [x, , z] = wallPoint({ side, line }, u, 0, -0.05), volume = volumeAt(level, x, z), { finish, color } = volume ? outside.cladding({ level, volume }, side, line, u, y) : { finish: '', color: undefined };
    return RENDERED.has(finish) ? color ?? house.palette.wall : null;
  };
  const pavilions = new Set(house.levels.filter((level) => level.index > 0 && [...lines.values()].every(({ side, line, runs }) => {
    const own = runs.filter((r) => r.level === level);
    return own.length === 0 || (own.length === runs.length && own.every((r) => { const color = colorOf(level, side, line, (r.from + r.to) / 2, level.top - 0.3); return color !== null && lightnessOf(color) < 0.3; }));
  })));
  b.small = true;
  for (const { side, line, runs } of lines.values()) {
    const near = fronts.filter((f) => f.hole.run.side === side && Math.abs(f.hole.run.line - line) < 0.05), holes = near.map(({ hole: h, reach }) => ({ from: h.at - h.w / 2 - Math.max(reach.left, reach.right) - 0.02, to: h.at + h.w / 2 + Math.max(reach.left, reach.right) + 0.02, low: h.sill - reach.below - 0.02, high: h.head + reach.above + 0.02 })), jambs = near.flatMap(({ hole: h }) => [h.at - h.w / 2, h.at + h.w / 2]);
    const point = (u: number, y: number, out: number): Vec3 => wallPoint({ side, line }, u, y, out);
    /** Color of the bare render at a point, or null where there is none. Over the top of a storey it is that of the wall that goes on up to the roof. */
    const render = (level: HouseLevel, u: number, y: number): string | null => {
      const wall = Math.min(y, level.top - 0.05);
      if (holes.some((h) => u > h.from && u < h.to && y > h.low && y < h.high) || outside.solid(point(u, y, WALL_OUT + 0.012)) || !outside.solid(point(u, wall, WALL_OUT - 0.03)) || [roomIn, inLoft].some((within) => within(house, point(u, y, WALL_OUT + 0.05)))) return null;
      return colorOf(level, side, line, u, wall);
    };
    /** Height of the wall at a point: the top of its storey, or the roof its render goes on up to. */
    const wallTop = (level: HouseLevel, u: number): number => {
      const [x, , z] = point(u, 0, WALL_OUT), alongX = lengthwise(side) === 'x', edge = alongX ? z : x;
      return Math.max(level.top, ...roofsOf(house).filter((m) => !m.beam && m.type !== 'flat' && m.type !== 'glass' && !m.roof.gableCladding && !m.roof.gableGlass?.includes(side) && m.outside[side] && ['gable', 'high'].includes(m.ends[side]) && Math.abs(m.plate - level.top) < 0.12 && Math.abs(edgeOf(m.walls, side) - edge) < 0.03 && u > (alongX ? m.walls.x0 : m.walls.z0) && u < (alongX ? m.walls.x1 : m.walls.z1)).map((m) => m.under(x, z)));
    };
    /** Draws the parts of a line that lie on render, `at` giving a point `t` metres along it. Past `eaves` an upright one is on a gable, which comes off with its roof. */
    const draw = (long: number, at: (t: number) => Vec2, color: (t: number) => string | null, upright: boolean, eaves = Infinity): void => {
      const n = Math.ceil(long / STEP), { part } = b;
      let from = 0, last: string | null = null;
      for (let i = 0; i <= n; i++) {
        const now = i < n ? color((i + 0.5) * long / n) : null;
        if (now === last) continue;
        const t = i * long / n;
        if (last !== null && t - from > (upright ? 0.7 : 0.3)) {
          for (const [p, q] of [[from, Math.min(t, eaves)], [Math.max(from, eaves), t]] as const) {
            if (q - p < 0.002) continue;
            const [u, y] = at((p + q) / 2), [px, , pz] = point(u, 0, 0.8), dark = lightnessOf(last) < 0.3, brush = b.batch(house.yardAt(px, pz), dark ? profile(last) : { finish: 'paint', color: blend(last, '#1d1e1f', 0.62) }), half = (q - p) / 2;
            b.part = p < eaves ? part : PART.lid;
            b.place(point(u, y, WALL_OUT + 0.0012), FACING[side], () => b.quad(brush, upright ? [-HALF, -half, 0] : [-half, -HALF, 0], upright ? [2 * HALF, 0, 0] : [2 * half, 0, 0], upright ? [0, 2 * half, 0] : [0, 2 * HALF, 0], { bake: false }));
          }
          b.part = part;
        }
        from = t; last = now;
      }
    };
    const placed: number[] = [];
    for (const { level, from, to } of [...runs].sort((p, q) => q.to - q.from - (p.to - p.from))) {
      const lo = from - WALL_OUT, hi = to + WALL_OUT, n = pavilions.has(level) ? 0 : Math.round((hi - lo) / PANEL), at: number[] = [];
      if (pavilions.has(level)) finned(house, { side, line }, level, lo, hi, (u, y) => render(level, Math.min(to - 0.01, Math.max(from + 0.01, u)), y));
      for (let i = 1; i < n; i++) {
        // A joint of another storey goes on in this one; else it starts at the edge of an opening, or falls between them.
        const even = lo + (hi - lo) * i / n, close = (list: readonly number[], by: number): number | undefined => list.filter((u) => Math.abs(u - even) < by && u > lo + 0.4 && u < hi - 0.4).sort((p, q) => Math.abs(p - even) - Math.abs(q - even))[0];
        const u = close(placed, PANEL * 0.45) ?? close(jambs, PANEL * 0.4) ?? even;
        if (at.every((o) => Math.abs(o - u) > 0.6)) at.push(u);
      }
      placed.push(...at.filter((u) => !placed.some((o) => Math.abs(o - u) < 0.01)));
      for (const u of at) draw(wallTop(level, u) - level.floor, (t) => [u, level.floor + t], (t) => render(level, u, level.floor + t), true, level.top - level.floor);
      // Between two storeys in one plane the render is laid in two lifts.
      if (runs.some((r) => Math.abs(r.level.top - level.floor) < 0.12 && r.from < to && r.to > from)) draw(hi - lo, (t) => [lo + t, level.floor - 0.03], (t) => { const u = lo + t, under = runs.find((r) => Math.abs(r.level.top - level.floor) < 0.12 && u > r.from - WALL_OUT && u < r.to + WALL_OUT), inner = Math.min(Math.max(u, from + 0.01), to - 0.01); return under && render(level, inner, level.floor + 0.02) ? render(under.level, Math.min(Math.max(u, under.from + 0.01), under.to - 0.01), level.floor - 0.06) : null; }, false);
      for (const [u, way] of [[from, -1], [to, 1]] as const) {
        const [x, , z] = point(u + way * 0.05, 0, 0.1), color = render(level, u - way * 0.05, (level.floor + level.top) / 2), high = level.top - level.floor;
        if (house.covers(level.id, x, z) || !color || lightnessOf(color) >= 0.3) continue;
        const edge = u + way * WALL_OUT, [px, , pz] = point(u, 0, 0.8), metal = b.batch(house.yardAt(px, pz), profile(color)), sign = way * (side === 'S' || side === 'W' ? 1 : -1);
        if (outside.solid(point(edge - way * 0.02, level.floor + high / 2, WALL_OUT + 0.012)) || outside.solid(point(edge + way * 0.012, level.floor + high / 2, WALL_OUT - 0.05))) continue;
        b.place(point(edge, level.floor, WALL_OUT), FACING[side], () => b.box(metal, sign > 0 ? [-0.016, 0, -0.002] : [-0.0022, 0, -0.002], sign > 0 ? [0.0022, high, 0.0022] : [0.016, high, 0.0022], { skip: ['N', 'T', 'B'], upright: true, occlude: false, bake: false }));
      }
    }
  }
  b.small = false;
}

/** Upright metal fins between two rails around a pavilion, and lamps in the bays between them. */
function finned(house: House, wall: Pick<WallRun, 'side' | 'line'>, level: HouseLevel, lo: number, hi: number, render: (u: number, y: number) => string | null): void {
  const { b } = house, { side } = wall, middle = (lo + hi) / 2, wide = hi - lo, low = level.floor + FOOT, high = level.top - 0.012, [px, , pz] = wallPoint(wall, middle, 0, 0.8), zone = house.yardAt(px, pz), n = Math.max(2, Math.round(wide / FIN)), tall = 0.045, lap = lengthwise(side) === 'x' ? DEEP : 0;
  const spans = (y: number): [number, number][] => { const out: [number, number][] = [], m = Math.ceil(wide / STEP); let from: number | null = null; for (let i = 0; i <= m; i++) { const u = lo + wide * i / m, bare = i < m && render(u + wide / m / 2, y) !== null; if (bare) from ??= u; else if (from !== null) { out.push([from, u]); from = null; } } return out; };
  const color = render(middle, high - 0.1) ?? house.palette.wall, metal = b.batch(zone, profile(color, 0.42)), box = (u: number, y: number, build: () => void): void => b.place(wallPoint(wall, u, y, WALL_OUT), FACING[side], build);
  for (const y of [low, high - tall]) for (const [p, q] of spans(y + tall / 2)) {
    // At the corners the rails of two sides run into each other.
    const a = p === lo ? p - lap : p, z = q === hi ? q + lap : q;
    box((a + z) / 2, y, () => b.box(metal, [(a - z) / 2, 0, 0], [(z - a) / 2, tall, DEEP + 0.004], { skip: ['N'], occlude: false }));
  }
  const bays: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = lo + wide * i / n, inner = Math.min(hi - THICK / 2, Math.max(lo + THICK / 2, u)), step = 0.1, m = Math.round((high - low) / step);
    let from: number | null = null;
    for (let k = 0; k <= m; k++) {
      const y = low + tall + (high - low - 2 * tall) * k / m, bare = k < m && [-1, 1].every((s) => render(u + s * 0.05, y + step / 2) !== null);
      if (bare) { from ??= y; continue; }
      if (from !== null && y - from > 0.3) { const long = y - from; box(inner, from, () => b.box(metal, [-THICK / 2, 0, 0], [THICK / 2, long, DEEP], { skip: ['N', 'T', 'B'], upright: true, occlude: false })); }
      from = null;
    }
    if (i < n) bays.push(u + wide / n / 2);
  }
  // One lamp for about every six metres, where the bay is bare.
  const lamps = Math.max(1, Math.round(wide / 6));
  for (let i = 0; i < lamps; i++) {
    const want = lo + wide * (i + 0.5) / lamps, u = bays.filter((v) => [1.6, 2, 2.4].every((h) => render(v, level.floor + h) !== null)).sort((p, q) => Math.abs(p - want) - Math.abs(q - want))[0];
    if (u !== undefined) box(u, level.floor + 2, () => wallLamp(house, zone, 'updown'));
  }
}
