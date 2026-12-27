import type { Brush, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SKY } from '../context';
import { cuts, trace } from '../shell/regions';
import { lengthwise } from '../walls';
import { top, type RoofFace, type RoofModel } from './model';
import type { Kit } from './parts';
import { at, holds } from './polygon';

const square = (v: number): number => v * v;
/** One slate as the finish draws it: its width, and what is seen of its length. */
const WIDE = 0.25, COURSE = 0.2;

/** Lays a slope with slates missing, over old boards and battens; false where nothing is missing. */
export function loseSlates({ b, house }: Kit, m: RoofModel, f: RoofFace, slate: Brush): boolean {
  const { missing } = m.roof;
  if (!missing || f.side !== missing.side) { if (missing && m.faces[0] === f && !m.faces.some((g) => g.side === missing.side)) house.problem(`roof ${m.index} has no slope to the ${missing.side} to miss slates on`); return false; }
  if (m.finish !== 'slate') { house.problem(`roof ${m.index}: only a roof of slate loses slates, not one of ${m.finish}`); return false; }
  const height = top(m, f), across = lengthwise(f.side) === 'x', k = Math.hypot(1, f.tan), n: Vec3 = [-height.a / k, 1 / k, -height.b / k];
  // The directions of the finish's pattern: along the eave, and up the slope.
  const flat = Math.hypot(n[2], n[0]), U: Vec3 = [n[2] / flat, 0, -n[0] / flat], V: Vec3 = [n[1] * U[2], n[2] * U[0] - n[0] * U[2], -n[1] * U[0]], h = height.c / k, dot = (p: Vec3, q: Vec3): number => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const place = (u: number, v: number, out = 0): Vec3 => [0, 1, 2].map((i) => U[i]! * u + V[i]! * v + n[i]! * (h + out)) as unknown as Vec3, flatOf = ([x, z]: Vec2): Vec2 => { const p: Vec3 = [x, at(height, x, z), z]; return [dot(p, U), dot(p, V)]; };
  const all = f.region.shapes.flatMap((s) => s.outline.map(flatOf)), rows: Vec2 = [Math.ceil(Math.min(...all.map((p) => p[1])) / COURSE), Math.floor(Math.max(...all.map((p) => p[1])) / COURSE)], us = all.map((p) => p[0]), u0 = Math.min(...us), u1 = Math.max(...us), random = house.random(`slates ${m.index}`);
  const gone = new Set<string>(), middle = (row: number, i: number): number => (i + 0.5 + (row & 1 ? 0.5 : 0)) * WIDE, free = (row: number, i: number): boolean => [-1, 1].every((s) => [-0.6, 1.6].every((t) => { const [x, , z] = place(middle(row, i) + s * WIDE * 0.9, (row + t) * COURSE); return holds(f.region, x, z); }));
  const lose = (row: number, i: number): void => { if (row > rows[0] && row < rows[1] - 2 && free(row, i)) gone.add(`${row} ${i}`); };
  for (let p = 0; p < (missing.patches ?? 0); p++) {
    const row = Math.round(rows[0] + 2 + (rows[1] - rows[0] - 5) * random()), u = u0 + 0.5 + (u1 - u0 - 1) * random(), roll = random(), size = 0.12 + 0.42 * roll * roll, tall = 0.12 + 0.3 * random();
    for (let r = Math.floor(row - tall / COURSE - 1); r <= row + tall / COURSE + 1; r++) for (let i = Math.floor((u - size) / WIDE) - 1; i <= (u + size) / WIDE + 1; i++) if (square((middle(r, i) - u) / (size + 0.05)) + square((r - row) * COURSE / (tall + 0.05)) < 0.8 + random() * 0.4) lose(r, i);
  }
  if (missing.field) {
    const { at: asked, w, from = 0.15, to = 0.92 } = missing.field, u = flatOf(across ? [asked, 0] : [0, asked])[0], low = Math.round(rows[0] + (rows[1] - rows[0]) * from), high = Math.round(rows[0] + (rows[1] - rows[0]) * to);
    // Stripped row by row, so its sides are steps and its foot is ragged.
    for (let r = low; r <= high; r++) { const l = w / 2 + (random() - 0.5) * 0.5 - Math.max(0, 3 - (r - low)) * 0.3 * random(), g = w / 2 + (random() - 0.5) * 0.5 - Math.max(0, 3 - (r - low)) * 0.3 * random(); for (let i = Math.floor((u - w) / WIDE); i <= (u + w) / WIDE; i++) if (middle(r, i) > u - l && middle(r, i) < u + g) lose(r, i); }
  }
  if (gone.size === 0) return false;
  const cells = [...gone].map((key) => { const [r, i] = key.split(' ').map(Number); return [r!, i!]; }), us2 = cuts(cells.flatMap(([r, i]) => [middle(r, i) - WIDE / 2, middle(r, i), middle(r, i) + WIDE / 2])), vs = cuts(cells.flatMap(([r]) => [r * COURSE, (r + 1) * COURSE]));
  const isGone = (u: number, v: number): boolean => { const r = Math.floor(v / COURSE); return gone.has(`${r} ${Math.floor(u / WIDE - (r & 1 ? 0.5 : 0))}`); }, holes = trace(us2, vs, isGone), lift = (loop: readonly Vec2[], out = 0): Vec3[] => loop.map(([u, v]) => place(u, v, out));
  // The slope with its holes, and the slates left standing within them.
  for (const s of f.region.shapes) { const own = holes.filter((o) => { const [x, , z] = place(...o.outline[0]!); return holds({ shapes: [s], edges: [] }, x, z); }); b.polygon(slate, s.outline.map(([x, z]): Vec3 => [x, at(height, x, z), z]).reverse(), { bake: false, holes: [...s.holes.map((o) => o.map(([x, z]): Vec3 => [x, at(height, x, z), z])), ...own.map((o) => lift(o.outline))] }); }
  for (const o of holes) for (const island of o.holes) { const ring = lift(island), turn = island.reduce((sum, p, i) => { const q = island[(i + 1) % island.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0); b.polygon(slate, turn > 0 ? ring : ring.reverse(), { bake: false }); }
  const boards = b.batch(SKY, { finish: 'cedar', color: '#5d5347' }), batten = b.batch(SKY, { finish: 'cedar', color: '#a08a6a' }), edge = b.batch(SKY, { finish: 'honedStone', color: m.color }), DEEP = 0.03;
  for (const { outline, holes: islands } of holes) {
    b.polygon(boards, lift(outline, -DEEP), { bake: false });
    // The broken ends of the slates round it.
    for (const loop of [outline, ...islands]) loop.forEach((p, i) => { const q = loop[(i + 1) % loop.length]!; b.polygon(edge, [place(...q, -0.012), place(...p, -0.012), place(...p), place(...q)], { bake: false }); b.polygon(boards, [place(...q, -DEEP), place(...p, -DEEP), place(...p, -0.012), place(...q, -0.012)], { bake: false }); });
  }
  const runs = new Map<number, number[]>();
  for (const [r, i] of cells) runs.set(r, [...runs.get(r) ?? [], middle(r, i)].sort((p, q) => p - q));
  const beam = (r: number, a: number, z: number): void => { const v = r * COURSE + 0.09, lo = 0.02; for (const [out, w0, w1] of [[-0.004, -lo, lo]] as const) { b.polygon(batten, [place(a, v + w0, out), place(z, v + w0, out), place(z, v + w1, out), place(a, v + w1, out)], { bake: false }); b.polygon(batten, [place(a, v + w0, -DEEP), place(z, v + w0, -DEEP), place(z, v + w0, out), place(a, v + w0, out)], { bake: false }); b.polygon(batten, [place(z, v + w1, -DEEP), place(a, v + w1, -DEEP), place(a, v + w1, out), place(z, v + w1, out)], { bake: false }); } };
  for (const [r, list] of runs) { let from = list[0]!, last = from; for (const u of [...list.slice(1), Infinity]) { if (u - last > WIDE * 1.01) { beam(r, from - WIDE / 2, last + WIDE / 2); from = u; } last = u; } }
  // One here and there has slipped and hangs askew from its last nail.
  for (const [r, i] of cells) if (gone.has(`${r + 1} ${i}`) && !gone.has(`${r - 1} ${i}`) && random() < 0.35) {
    const u = middle(r, i), v = r * COURSE + 0.05, a = (random() - 0.5) * 0.7, [c, s] = [Math.cos(a), Math.sin(a)], corner = (x: number, y: number, out: number): Vec3 => place(u + x * c - y * s, v + x * s + y * c, out), ring = ([[-0.12, -0.17], [0.12, -0.17], [0.12, 0.17], [-0.12, 0.17]] as const);
    b.polygon(edge, ring.map(([x, y]) => corner(x, y, 0.018 - (y > 0 ? 0.008 : 0))), { bake: false });
    ring.forEach(([x, y], q) => { const [e, g] = ring[(q + 1) % 4]!, up = (w: number): number => 0.018 - (w > 0 ? 0.008 : 0); b.polygon(edge, [corner(x, y, up(y) - 0.008), corner(e, g, up(g) - 0.008), corner(e, g, up(g)), corner(x, y, up(y))], { bake: false }); });
  }
  return true;
}
