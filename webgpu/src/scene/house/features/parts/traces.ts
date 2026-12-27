import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { PlaneNoise } from '../../../noise';
import type { House } from '../../context';
import { WALL_OUT } from '../../metric';
import type { LostRooms } from '../../parts';
import { LOOSE } from '../../site/parts/kit';
import { markOf } from '../../shell/outside';
import { blend } from '../../surfaces';
import { onWall, runAt, wallPoint } from '../../walls';

const PAPERS: readonly (readonly string[])[] = [['#7f9a78', '#b9807a'], ['#7690a8', '#bf9f5f'], ['#a8808f']];
/** Width of a length of wallpaper; how thick the old plaster is; and how far each layer lies over the one before. */
const ROLL = 0.53, PLASTER = 0.022, LEAF = 0.0014;
type Span = readonly [low: number, high: number];

/** Old rooms on an outside wall, consolidated and dry: nothing hangs loose, and lead keeps the rain off every edge. */
export function buildLostRooms(house: House, f: LostRooms): void {
  const { b } = house, first = house.level(f.level), what = `lost rooms at ${f.side}`, start = f.from === undefined ? (house.runs.find((r) => r.level === first && r.side === f.side && (f.edge === undefined || Math.abs(r.line - f.edge) < 0.3))?.from ?? 0) + 0.3 : f.from, run = runAt(house.runs, first, f.side, start, f.edge);
  if (!run) { house.problem(`${what}: no wall there`); return; }
  const from = Math.max(run.from, start), to = Math.min(run.to, f.to ?? run.to - 0.3), wide = to - from, floors = house.levels.filter((l) => l.index >= first.index && house.runs.some((r) => r.level === l && r.side === f.side && Math.abs(r.line - run.line) < 0.3 && r.from < to - 0.5 && r.to > from + 0.5)).sort((p, q) => p.floor - q.floor);
  if (wide < 2) { house.problem(`${what} are ${wide.toFixed(1)} m wide, give them 2 m or more`); return; }
  const { papers = PAPERS, hearths = [], stair, plaster = '#b9a98c' } = f, random = house.random(what), noise = new PlaneNoise(Math.floor(random() * 1e6)), [yx, , yz] = wallPoint(run, (from + to) / 2, 0, 1), zone = house.yardAt(yx, yz), { part } = b;
  const holes = house.holes.filter((h) => h.run.side === f.side && Math.abs(h.run.line - run.line) < 0.3), rough = (u: number, k: number, size: number): number => (noise.fbm(u * 3.1, k * 9.7, 3) - 0.5) * size;
  for (const at of hearths) if (at < from + 0.6 || at > to - 0.6 || holes.some((h) => Math.abs(h.at - at) < h.w / 2 + 0.7 && h.sill < first.floor + 1.2)) house.problem(`${what}: the hearth at ${at} has no room there`);
  if (stair && (floors.length < 2 || Math.min(...stair) < from || Math.max(...stair) > to || Math.abs(stair[1] - stair[0]) < 2)) { house.problem(`${what}: the stair needs a storey above and 2 m or more of the wall`); return; }
  // Everything below is drawn in the wall's own frame, whose x may run against the plan's.
  const flip = f.side === 'S' || f.side === 'W' ? 1 : -1, X = (u: number): number => (u - (from + to) / 2) * flip, matt = (color: string, finish: Surface['finish'] = 'plaster'): Brush => b.batch(zone, { finish, color }, 'surface', false);
  /** A piece of a layer between two heights that may slope, front only, with the narrow edges that catch the light where it ends. */
  const piece = (brush: Brush, u0: number, u1: number, low: Span, high: Span, z: number, thick = 0): void => {
    if (high[0] - low[0] < 0.01 && high[1] - low[1] < 0.01) return;
    const ring: Vec3[] = [[X(u0), low[0], z], [X(u1), low[1], z], [X(u1), Math.max(low[1], high[1]), z], [X(u0), Math.max(low[0], high[0]), z]];
    b.polygon(brush, flip > 0 ? ring : [...ring].reverse(), { bake: false });
    if (thick > 0) for (const [p, q] of [[ring[0]!, ring[1]!], [ring[2]!, ring[3]!]] as const) { const back: Vec3[] = [q, p, [p[0], p[1], z - thick], [q[0], q[1], z - thick]]; b.polygon(brush, flip > 0 ? back : back.reverse(), { bake: false }); }
  };
  /** What is left of a column of wall between two heights once its windows and doors are taken out. */
  const beside = (u: number, low: number, high: number): Span[] => holes.filter((h) => Math.abs(u - h.at) < h.w / 2 + 0.17).reduce<Span[]>((left, h) => left.flatMap(([p, q]): Span[] => [[p, Math.min(q, h.sill - 0.14)], [Math.max(p, h.head + 0.17), q]]).filter(([p, q]) => q - p > 0.02), [[low, high]]);
  const cutsIn = (u0: number, u1: number, step: number): number[] => { const n = Math.max(1, Math.round((u1 - u0) / step)), all = [...Array.from({ length: n + 1 }, (_, k) => u0 + (u1 - u0) * k / n), ...holes.flatMap((h) => [h.at - h.w / 2 - 0.17, h.at + h.w / 2 + 0.17]).filter((u) => u > u0 + 0.01 && u < u1 - 0.01)].sort((p, q) => p - q); return all.filter((u, k) => k === 0 || u - all[k - 1]! > 0.004); };
  const [low0, next] = [floors[0]!.floor, floors[1]?.floor ?? 0], steps = Math.round((next - low0) / 0.19), rising = (u: number): number => (stair ? low0 + (next - low0) * Math.min(1, Math.max(0, (u - stair[0]) / (stair[1] - stair[0]))) : -Infinity), onStair = (u: number): boolean => stair !== undefined && u > Math.min(...stair) - 0.02 && u < Math.max(...stair) + 0.02;

  floors.forEach((level, k) => {
    const colors = papers[k % papers.length]!, floor = level.floor, top = Math.min(level.ceiling, level.top) - 0.06, each = wide / colors.length;
    b.part = markOf(house, f.side, run.line, [from, to], floor, top);
    onWall(b, run, (from + to) / 2, 0, WALL_OUT, () => {
      const old = matt(plaster), brown = matt(blend('#6e4e38', plaster, 0.25), 'paint');
      colors.forEach((color, room) => {
        // Where a partition stood its brick ends show, a hand wide, between one room and the next.
        const u0 = from + each * room + (room ? 0.07 : 0), u1 = from + each * (room + 1) - (room + 1 < colors.length ? 0.07 : 0), us = cutsIn(u0 + 0.02, u1 - 0.02, 0.12), base = (u: number): number => floor + 0.03 + rough(u, 1 + k, 0.09), roof = (u: number): number => top - 0.05 + rough(u, 5 + k, 0.2);
        const paper = matt(color, 'paper'), under = matt(blend(blend(color, '#d9c9a0', 0.5), '#7c8a86', 0.12), 'paper'), mark = matt(blend(color, room % 2 === k % 2 ? '#f0e8d6' : '#5b5148', 0.24), 'paper');
        us.slice(1).forEach((v, j) => { const u = us[j]!, m = (u + v) / 2; for (const [p, q] of beside(m, floor - 0.1, top + 0.3)) piece(old, u, v, [Math.max(p, base(u)), Math.max(p, base(v))], [Math.min(q, roof(u)), Math.min(q, roof(v))], PLASTER, PLASTER); });
        // An older paper under the last one, which has come off in places.
        const torn = (u: number, way: number): number => 0.5 * Math.max(0, noise.fbm(u * 1.3, way * 5.1 + k * 2.3 + room, 3) - 0.42), start_ = (u: number): number => (onStair(u) ? Math.max(floor, rising(u) + 0.28) : floor + 0.2), rolls = Math.max(1, Math.round((u1 - u0 - 0.1) / ROLL)), w = (u1 - u0 - 0.1) / rolls;
        for (let r = 0; r < rolls; r++) {
          const a = u0 + 0.05 + r * w, z = a + w, bare = random() < 0.13, list = cutsIn(a, z, 0.09);
          list.slice(1).forEach((v, j) => {
            const u = list[j]!, m = (u + v) / 2, dip = (x: number, s: number): number => 0.02 + torn(x, s) + rough(x, 30 + s, 0.05);
            for (const [p, q] of beside(m, floor, top)) {
              piece(under, u, v, [Math.max(p, start_(u) + dip(u, 1) * 0.4), Math.max(p, start_(v) + dip(v, 1) * 0.4)], [Math.min(q, roof(u) - 0.1), Math.min(q, roof(v) - 0.1)], PLASTER + LEAF);
              const l: Span = [Math.max(p, start_(u) + 0.02 + dip(u, 1) * 1.6), Math.max(p, start_(v) + 0.02 + dip(v, 1) * 1.6)], h: Span = [Math.min(q, roof(u) - 0.12 - dip(u, 2) * 1.8), Math.min(q, roof(v) - 0.12 - dip(v, 2) * 1.8)];
              if (!bare) piece(paper, u, v, l, h, PLASTER + LEAF * 2);
              // Stripes, or a sprig in every other square.
              if (bare || h[0] - l[0] < 0.3) continue;
              if (room % 2 === k % 2) { if (v - u > 0.05) for (const s of [0.18, 0.3]) { const x = u + (v - u) * s; piece(mark, x, x + 0.008 + 0.01 * (s > 0.2 ? 1 : 0), l, h, PLASTER + LEAF * 3); } }
              else if (v - u > 0.05) for (let y = Math.ceil(Math.max(...l) / 0.18) * 0.18 + ((j + r) % 2) * 0.09; y < Math.min(...h) - 0.05; y += 0.18) for (let q = 0; q < 3; q++) { const an = q * 2.1 + y * 5, cx = m + 0.014 * Math.cos(an), cy = y + 0.014 * Math.sin(an); piece(mark, cx - 0.009, cx + 0.009, [cy, cy], [cy + 0.018, cy + 0.018], PLASTER + LEAF * 3); }
            }
          });
        }
        // The ghost of a skirting board.
        const board = cutsIn(u0 + 0.05, u1 - 0.05, 0.4);
        board.slice(1).forEach((v, j) => { const u = board[j]!; if (!onStair((u + v) / 2) || k > 0) for (const [p, q] of beside((u + v) / 2, floor + 0.07, floor + 0.19)) piece(brown, u, v, [p, p], [q, q], PLASTER + LEAF * 1.5); });
      });

      // Where the beams of the floor lay the pockets are filled, and a strip of lead lies over them.
      const mortar = matt('#b5ad9f', 'concrete'), dark = matt('#4b443c', 'concrete'), y = floor - 0.05, lead = b.batch(zone, { finish: 'seamMetal', color: '#878d90' }), clear = (u: number, r: number): boolean => !holes.some((h) => Math.abs(u - h.at) < h.w / 2 + r && h.sill - 0.15 < y && h.head + 0.15 > y - 0.25);
      if (k > 0) for (let u = from + 0.2; u < to - 0.1; u += 0.41) if (clear(u, 0.22)) { piece(dark, u - 0.052, u + 0.052, [y - 0.235, y - 0.235], [y, y], 0.003); piece(mortar, u - 0.044, u + 0.044, [y - 0.225, y - 0.225], [y - 0.012, y - 0.01], 0.005); }
      const strip = (u0: number, u1: number, h: number, out: number): void => { const x0 = Math.min(X(u0), X(u1)), x1 = Math.max(X(u0), X(u1)); b.sweep(lead, [[-0, 0.07], [0.006, 0.07], [0.008, 0.012], [out, -0.004], [out + 0.004, -0.03], [out - 0.002, -0.03], [0, -0.006]].map(([p, q]): Vec2 => [-p!, q!]).reverse(), [[x0, h, 0], [x1, h, 0]], { occlude: false }); };
      let from_ = from - 0.04;
      for (const h of [...holes.filter((o) => o.sill < top + 0.1 && o.head > top - 0.1).sort((p, q) => p.at - q.at), null]) { const end = h ? h.at - h.w / 2 - 0.16 : to + 0.04; if (end - from_ > 0.2) strip(from_, end, top + 0.03, 0.05); if (h) from_ = h.at + h.w / 2 + 0.16; }

      for (const at of hearths) if (k < 2 && !holes.some((h) => Math.abs(h.at - at) < h.w / 2 + 0.7 && h.sill < floor + 1.2 && h.head > floor)) hearth(at, floor, k);
    });
  });
  if (stair) {
    b.part = markOf(house, f.side, run.line, [from, to], low0, next);
    onWall(b, run, (from + to) / 2, 0, WALL_OUT, () => {
      const paint = matt('#6b4b37', 'paint'), worn = matt(blend('#6b4b37', plaster, 0.45), 'paint'), z = PLASTER + LEAF * 4, dir = Math.sign(stair[1] - stair[0]), going = Math.abs(stair[1] - stair[0]) / steps, rise = (next - low0) / steps;
      for (let s = 0; s < steps; s++) {
        const u = stair[0] + dir * going * s, v = u + dir * going, y = low0 + rise * s, [p, q] = dir > 0 ? [u, v] : [v, u], slope = (x: number): number => low0 + (next - low0) * Math.abs(x - stair[0]) / Math.abs(stair[1] - stair[0]);
        if (holes.some((h) => Math.abs((u + v) / 2 - h.at) < h.w / 2 + 0.16 && y + rise > h.sill - 0.1 && y - 0.25 < h.head + 0.1)) continue;
        // String, tread and riser, as its paint stopped at them.
        piece(worn, p, q, [slope(p) - 0.26, slope(q) - 0.26].map((h) => Math.max(low0 + 0.04, h)) as unknown as Span, [y, y], z);
        piece(paint, p - 0.012, q + 0.012, [y + rise - 0.036, y + rise - 0.036], [y + rise, y + rise], z + LEAF); const r = dir > 0 ? p : q; piece(paint, r - 0.011, r + 0.011, [y - 0.01, y - 0.01], [y + rise, y + rise], z + LEAF);
      }
    });
  }
  b.part = part;

  /** A fireplace in the air: stone around a shallow black mouth, half of its shelf, and the soot of its flue. */
  function hearth(at: number, y: number, k: number): void {
    const w = k ? 0.86 : 1.16, h = k ? 0.86 : 1.02, stone = b.batch(zone, { finish: k ? 'paintedWood' : 'honedStone', color: k ? '#d8d0c0' : '#9b968b' }), soot = matt('#201d1b', 'brick'), iron = b.batch(zone, { finish: 'blackMetal', color: '#2a2826' }), x = X(at), jamb = 0.17, z = PLASTER + 0.055;
    piece(matt(blend(plaster, '#3a332c', 0.42)), at - w * 0.3, at + w * 0.3, [y + h, y + h], [y + h + 0.5, y + h + 0.42], PLASTER + LEAF * 3.4);
    piece(soot, at - w / 2 + jamb - 0.01, at + w / 2 - jamb + 0.01, [y + 0.02, y + 0.02], [y + h - jamb + 0.01, y + h - jamb + 0.01], PLASTER + LEAF * 4);
    for (const s of [-1, 1]) b.box(stone, [x + (s < 0 ? -w / 2 : w / 2 - jamb), y + 0.02, 0.001], [x + (s < 0 ? -w / 2 + jamb : w / 2), y + h - jamb, z], { ...LOOSE, skip: ['N'], bevel: 0.006 });
    b.box(stone, [x - w / 2, y + h - jamb, 0.001], [x + w / 2, y + h, z], { ...LOOSE, skip: ['N'], bevel: 0.006 });
    b.box(stone, [x - w / 2 - 0.07, y + h, 0.001], [x + w / 2 + 0.07, y + h + 0.045, z + 0.07], { ...LOOSE, skip: ['N'], bevel: 0.008 });
    b.box(stone, [x - w / 2 - 0.02, y - 0.035, 0.001], [x + w / 2 + 0.02, y + 0.02, z + 0.02], { ...LOOSE, skip: ['N'], bevel: 0.006 });
    // The bars of its grate.
    for (let q = 0; q < 4; q++) b.box(iron, [x - w / 2 + jamb + 0.02, y + 0.1 + q * 0.055, PLASTER + 0.03], [x + w / 2 - jamb - 0.02, y + 0.115 + q * 0.055, PLASTER + 0.045], LOOSE);
  }
}
