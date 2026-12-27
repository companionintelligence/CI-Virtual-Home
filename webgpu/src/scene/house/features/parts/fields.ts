import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../../geometry/MeshBuilder';
import type { House } from '../../context';
import { WALL_OUT } from '../../metric';
import type { FieldFill, FramedWall, PanelRail, WallNumber } from '../../parts';
import { markOf } from '../../shell/outside';
import { boarded, framed, isWood, LOOSE, mixed } from '../../site/parts/kit';
import { onWall, runAt, wallPoint, wallTop, volumeAt } from '../../walls';

const round = (cx: number, cy: number, rx: number, ry: number, from: number, to: number): Vec2[] => { const n = Math.max(6, Math.round(Math.abs(to - from) / 9)); return Array.from({ length: n + 1 }, (_, k): Vec2 => { const a = (from + (to - from) * k / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }); };
/** Middle lines of brush strokes a sign painter needs for each figure, one high and about 0.6 wide. */
const FIGURES: readonly (readonly (readonly Vec2[])[])[] = [
  [round(0, 0.5, 0.225, 0.425, 90, 450)], [[[-0.15, 0.77], [0.05, 0.92], [0.05, 0]]], [[...round(0, 0.69, 0.225, 0.235, 165, -32), [-0.225, 0.075], [0.25, 0.075]]], [round(-0.01, 0.705, 0.205, 0.22, 150, -90), round(-0.01, 0.28, 0.235, 0.205, 90, -150)],
  [[[0.27, 0.27], [-0.25, 0.27], [0.1, 0.96]], [[0.1, 0.62], [0.1, 0]]], [[[0.21, 0.925], [-0.16, 0.925], [-0.185, 0.43]], round(-0.01, 0.305, 0.235, 0.23, 138, -145)], [round(0, 0.295, 0.225, 0.22, 90, 450), [...round(0.2, 0.3, 0.425, 0.63, 180, 105)]], [[[-0.24, 0.925], [0.24, 0.925], [-0.06, 0]]],
  [round(0, 0.715, 0.19, 0.205, -90, 270), round(0, 0.29, 0.23, 0.215, 90, 450)], [round(0, 0.705, 0.225, 0.22, -90, 270), [...round(-0.2, 0.7, 0.425, 0.63, 0, -75)]],
];
const PAINTED = 0.0025;
/** The figures of a number as a painter lays them on a wall, their middle at the origin. Returns how wide they are. */
export function paintNumber(b: MeshBuilder, brush: Brush, value: string, size: number): number {
  const wide = (c: string): number => (c === '1' ? 0.46 : 0.68) * size, all = [...value].reduce((sum, c) => sum + wide(c), 0), h = size * 0.072;
  let x = -all / 2;
  for (const c of value) {
    const at = x + wide(c) / 2;
    for (const line of FIGURES[Number(c)] ?? []) { const first = line[0]!, last = line.at(-1)!, closed = Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-6; b.sweep(brush, [[-h, 0], [-h, PAINTED], [h, PAINTED], [h, 0]], (closed ? line.slice(0, -1) : line).map(([u, v]): Vec3 => [at + u * size, (v - 0.5) * size, 0]), { up: [0, 0, 1], closed }); }
    x += wide(c);
  }
  return all;
}

export function buildWallNumber(house: House, f: WallNumber): void {
  const { b } = house, { size = 1, y = 1.5, color = '#23384a' } = f, value = String(f.value), level = house.level(f.level), run = runAt(house.runs, level, f.side, f.at, f.edge), what = `wall number ${value} at ${f.side} ${f.at}`;
  if (!/^\d{1,3}$/.test(value)) { house.problem(`${what}: up to three figures can be painted`); return; }
  if (!run) { house.problem(`${what}: no wall there`); return; }
  const wide = [...value].reduce((sum, c) => sum + (c === '1' ? 0.46 : 0.68) * size, 0) / 2, low = level.floor + y - size / 2, hole = house.holes.find((h) => h.run.side === run.side && Math.abs(h.run.line - run.line) < 0.05 && Math.abs(h.at - f.at) < h.w / 2 + wide + 0.06 && h.sill < low + size + 0.05 && h.head > low - 0.05);
  if (hole) { house.problem(`${what} runs over the ${hole.kind} at ${hole.at.toFixed(2)}`); return; }
  if (f.at - wide < run.from - WALL_OUT || f.at + wide > run.to + WALL_OUT) { house.problem(`${what} runs over the end of its wall`); return; }
  const [x, , z] = wallPoint(run, f.at, 0, WALL_OUT + 0.6), brush = b.batch(house.yardAt(x, z), { finish: 'paint', color }, 'surface', false), { part } = b;
  b.part = markOf(house, f.side, run.line, [f.at - wide, f.at + wide], low, low + size); onWall(b, run, f.at, low + size / 2, WALL_OUT + 0.0015, () => { paintNumber(b, brush, value, size); }); b.part = part;
}

interface Window { x0: number; x1: number; y0: number; y1: number }
const DEFAULTS: Readonly<Record<FieldFill['material'], string>> = { boards: '#8c5a3a', enamel: '#d9a92e', concrete: '#a7a49c', render: '#efeae0' };
/** Covers one field between the posts and leaves its windows free. */
function fill(b: MeshBuilder, zone: Zone, { material, color = DEFAULTS[material] }: FieldFill, x0: number, x1: number, y0: number, y1: number, windows: readonly Window[], random: () => number, deep: number): void {
  const held = windows.filter((o) => o.x1 > x0 + 0.01 && o.x0 < x1 - 0.01 && o.y1 > y0 + 0.01 && o.y0 < y1 - 0.01), plates = (brush: () => Brush, xs: readonly number[], t: number, bevel: number, joint: number): void => {
    // Each strip is cut where a window begins and ends.
    const cuts = [...new Set([...xs, ...held.flatMap((o) => [o.x0, o.x1]).filter((x) => x > x0 && x < x1)])].sort((p, q) => p - q);
    let paint = brush();
    for (let k = 0; k + 1 < cuts.length; k++) {
      const a = cuts[k]!, c = cuts[k + 1]!, first = xs.includes(a), last = xs.includes(c); if (first && k) paint = brush();
      if (c - a < 0.012) continue;
      let from = y0; const stops = held.filter((o) => o.x0 < (a + c) / 2 && o.x1 > (a + c) / 2).sort((p, q) => p.y0 - q.y0);
      for (const o of [...stops, { y0: y1, y1: Infinity }]) { if (o.y0 - from > 0.012) b.box(paint, [a + (first ? joint / 2 : 0), from, -0.004], [c - (last ? joint / 2 : 0), Math.min(o.y0, y1), t], { ...LOOSE, bevel, upright: true, skip: ['N'] }); from = Math.max(from, o.y1); }
    }
  }, even = (step: number): number[] => { const n = Math.max(1, Math.round((x1 - x0) / step)); return Array.from({ length: n + 1 }, (_, k) => x0 + (x1 - x0) * k / n); };
  if (material === 'boards') { b.box(b.batch(zone, { finish: 'rubber', color: '#1b1815' }, 'surface', false), [x0, y0, -0.004], [x0 + 0.004, y1, 0.004], LOOSE); plates(mixed(b, zone, boarded(color) as Surface & { color: string }, random, 0.1), even(0.12), deep * 0.55, 0.003, 0.006); }
  else if (material === 'enamel') {
    // A sheet with folded edges in a slim bead, never wider than a sheet comes.
    const sheet = b.batch(zone, { finish: 'gloss', color }); plates(() => sheet, even(1.25), 0.024, 0.006, 0.012);
  } else plates(((s) => () => s)(b.batch(zone, { finish: material === 'concrete' ? 'concrete' : 'stucco', color })), [x0, x1], 0.012, 0, 0);
}

/** Posts and beams over a wall, and what fills the fields between them. */
export function buildFramedWall(house: House, f: FramedWall): void {
  const { b } = house, level = house.level(f.level), { material = 'concrete', color = material === 'concrete' ? '#a7a49c' : material === 'steel' ? '#f6f6f2' : '#7a5a3c', w = material === 'concrete' ? 0.28 : 0.07, out = material === 'concrete' ? 0.14 : 0.06, fields = [], fills = {} } = f, run = runAt(house.runs, level, f.side, (f.from + f.to) / 2, f.edge), what = `framed wall at ${f.level} ${f.side}`;
  if (!run) { house.problem(`${what}: no wall there`); return; }
  if (f.from < run.from - WALL_OUT - 0.02 || f.to > run.to + WALL_OUT + 0.02 || f.to - f.from < 0.8) { house.problem(`${what}: ${f.from} to ${f.to} is not on the wall from ${(run.from - WALL_OUT).toFixed(2)} to ${(run.to + WALL_OUT).toFixed(2)}`); return; }
  const [ix, , iz] = wallPoint(run, (f.from + f.to) / 2, 0, -0.1), head = wallTop(level, volumeAt(level, ix, iz)), foot = level.floor - house.grade < 1 ? house.grade - level.floor : 0, lines = Array.isArray(f.columns) ? [f.from, ...f.columns.filter((x) => x > f.from + 0.01 && x < f.to - 0.01), f.to].sort((p, q) => p - q) : Array.from({ length: f.columns + 1 }, (_, k) => f.from + (f.to - f.from) * k / (f.columns as number)), beams = [0, ...(f.rows ?? []).filter((y) => y > 0.2 && y < f.h! - 0.2 || f.h === undefined), f.h ?? head - level.floor].sort((p, q) => p - q), top = beams.at(-1)!;
  if (top > head - level.floor + 0.35) { house.problem(`${what}: ${top.toFixed(2)} m is higher than its wall`); return; }
  const middle = (f.from + f.to) / 2, flip = f.side === 'S' || f.side === 'W' ? 1 : -1, [x, , z] = wallPoint(run, middle, 0, WALL_OUT + 0.6), zone = house.yardAt(x, z), random = house.random(`framed ${f.level} ${f.side}`), surface: Surface = material === 'concrete' ? { finish: 'concrete', color } : material === 'timber' && isWood(color) ? boarded(color) : framed(color), frame = b.batch(zone, surface);
  // From here on x runs to the right as one sees the wall.
  const cols = lines.map((u) => (u - middle) * flip).sort((p, q) => p - q), windows = house.holes.filter((h) => h.run.side === run.side && Math.abs(h.run.line - run.line) < 0.05 && h.at + h.w / 2 > f.from && h.at - h.w / 2 < f.to && h.sill < level.floor + top && h.head > level.floor).map((h): Window & { kind: string; at: number } => ({ x0: (h.at - middle) * flip - h.w / 2, x1: (h.at - middle) * flip + h.w / 2, y0: h.sill - level.floor, y1: h.head - level.floor, kind: h.kind, at: h.at }));
  for (const c of cols.slice(1, -1)) { const o = windows.find((q) => c > q.x0 - w / 2 + 0.02 && c < q.x1 + w / 2 - 0.02); if (o) { house.problem(`${what}: a post at ${(c * flip + middle).toFixed(2)} stands before the ${o.kind} at ${o.at.toFixed(2)}`); return; } }
  const { part } = b, first = cols[0]!, end = cols.at(-1)!, mark = (x0: number, x1: number, y0: number, y1: number): void => { const u = [x0 * flip + middle, x1 * flip + middle].sort((p, q) => p - q) as [number, number]; b.part = markOf(house, f.side, run.line, u, level.floor + y0, level.floor + y1); };
  const post = (k: number): readonly [number, number] => (k === 0 ? [first, first + w] : k === cols.length - 1 ? [end - w, end] : [cols[k]! - w / 2, cols[k]! + w / 2]), high = (k: number): readonly [number, number] => (k === 0 ? [0, w] : k === beams.length - 1 ? [top - w, top] : [beams[k]! - w / 2, beams[k]! + w / 2]);
  onWall(b, run, middle, level.floor, WALL_OUT, () => {
    cols.forEach((_, k) => { const [x0, x1] = post(k); mark(x0, x1, 0, top); b.box(frame, [x0, foot - (foot < 0 ? 0.2 : 0), -0.004], [x1, top, out], { bevel: material === 'concrete' ? 0.008 : 0.003, bake: material === 'concrete', occlude: false, upright: material === 'timber', skip: ['N'] }); if (out > 0.1) b.occluder([x0, foot, 0], [x1, top, out]); });
    for (let k = 0; k + 1 < cols.length; k++) {
      const x0 = post(k)[1], x1 = post(k + 1)[0]; mark(x0, x1, 0.5, 1);
      beams.forEach((_, r) => {
        const [y0, y1] = high(r);
        // A beam ends at the sides of a door that goes through it.
        let from = x0; for (const o of [...windows.filter((q) => q.x1 > x0 && q.x0 < x1 && q.y0 < y1 - 0.01 && q.y1 > y0 + 0.01).sort((p, q) => p.x0 - q.x0), { x0: x1, x1: Infinity }]) { const to = Math.min(o.x0, x1); if (to - from > 0.03) b.box(frame, [from, r === 0 && foot < 0 ? Math.max(foot, -0.3) : y0, -0.004], [to, y1, out - (material === 'concrete' ? 0.012 : 0.002)], { bevel: material === 'concrete' ? 0.008 : 0.003, bake: material === 'concrete', occlude: false, skip: ['N'] }); from = Math.max(from, o.x1); }
      });
      for (let r = 0; r + 1 < beams.length; r++) { const letter = fields[beams.length - 2 - r]?.[k]; if (!letter || letter === '.') continue; const what_ = fills[letter]; if (!what_) { house.problem(`${what}: no filling is given for "${letter}"`); continue; } fill(b, zone, what_, x0, x1, high(r)[1], high(r + 1)[0], windows.map((o) => ({ x0: o.x0 - 0.07, x1: o.x1 + 0.07, y0: o.y0 - 0.07, y1: o.y1 + 0.07 })), random, out); }
    }
  });
  b.part = part;
}

/** A balustrade of colored panels in a slim frame around a balcony that has none. */
export function buildPanelRail(house: House, f: PanelRail): void {
  const { b } = house, level = house.level(f.level), { depth = 1.2, h = 1.02, colors = ['#e2725b', '#f0d264', '#7fbfa8'], material = 'enamel', frame = '#f4f2ec' } = f, run = runAt(house.runs, level, f.side, (f.from + f.to) / 2, f.edge), what = `panel rail at ${f.level} ${f.side} ${f.from} to ${f.to}`;
  if (!run) { house.problem(`${what}: no wall there`); return; }
  if (!(house.spec.features ?? []).some((o) => o.type === 'balcony' && o.level === f.level && o.side === f.side && Math.abs((o.from ?? 0) - f.from) < 0.4 && Math.abs((o.to ?? 0) - f.to) < 0.4)) { house.problem(`${what}: list a balcony with rail none there for it`); return; }
  const middle = (f.from + f.to) / 2, half = (f.to - f.from) / 2 - 0.05, [x, , z] = wallPoint(run, middle, 0, WALL_OUT + depth / 2), zone = house.yardAt(x, z), steel = b.batch(zone, framed(frame)), front = depth - 0.18, { part } = b;
  b.part = markOf(house, f.side, run.line, [f.from, f.to], level.floor, level.floor + h);
  onWall(b, run, middle, level.floor, WALL_OUT, () => {
    let n = 0;
    for (const [from, to] of [[[-half, 0.02], [-half, front]], [[-half, front], [half, front]], [[half, front], [half, 0.02]]] as [Vec2, Vec2][]) {
      const long = Math.hypot(to[0] - from[0], to[1] - from[1]), bays = Math.max(1, Math.round(long / 1.1)), turn = Math.atan2(-(to[1] - from[1]), to[0] - from[0]) * 180 / Math.PI;
      b.place([from[0], 0, from[1]], turn, () => {
        for (let k = 0; k <= bays; k++) { const u = long * k / bays; b.box(steel, [u - 0.018, -0.02, -0.018], [u + 0.018, h - 0.03, 0.018], { ...LOOSE, bevel: 0.002, skip: ['B', 'T'] }); }
        b.box(steel, [-0.022, h - 0.035, -0.027], [long + 0.022, h, 0.027], { ...LOOSE, bevel: 0.005 }); b.box(steel, [0, 0.09, -0.012], [long, 0.115, 0.012], LOOSE);
        for (let k = 0; k < bays; k++) {
          const u0 = long * k / bays + 0.024, u1 = long * (k + 1) / bays - 0.024, y0 = 0.125, y1 = h - 0.09, color = colors[n++ % colors.length]!;
          if (material === 'glass') { b.box(b.batch(zone, { finish: 'gloss', color }, 'frosted', false), [u0, y0, -0.004], [u1, y1, 0.004], LOOSE); continue; }
          const sheet = b.batch(zone, { finish: material === 'corrugated' ? 'corrugated' : 'gloss', color }); b.box(sheet, [u0, y0, -0.008], [u1, y1, 0.008], { ...LOOSE, bevel: 0.002 });
          for (const u of [u0 + 0.06, u1 - 0.06]) for (const v of [y0 + 0.05, y1 - 0.05]) b.box(steel, [u - 0.012, v - 0.012, -0.011], [u + 0.012, v + 0.012, 0.011], LOOSE);
        }
        b.collider([0, 0, -0.03], [long, h, 0.03]);
      });
    }
    b.occluder([-half, 0.1, front - 0.02], [half, h, front + 0.02]);
  });
  b.part = part;
}
