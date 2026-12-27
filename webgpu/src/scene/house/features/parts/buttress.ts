import type { Brush, MeshBuilder, Vec2, Vec3, Zone } from '../../../geometry/MeshBuilder';
import type { House, HouseLevel } from '../../context';
import { WALL_OUT } from '../../metric';
import type { Buttresses } from '../../parts';
import { markOf, Outside } from '../../shell/outside';
import { facing } from '../../site/raised';
import { LOOSE, mixed } from '../../site/parts/kit';
import { onWall, runAt, volumeAt, wallPoint, wallTop, type WallRun } from '../../walls';

/** How steeply its slopes throw the rain off, as rise over run, and how far their stones reach past the bricks below. */
const STEEP = 1.55, NOSE = 0.045;
/** Thickness of a sloping stone, and the length of one along the slope. */
const THICK = 0.075, COURSE = 0.3;
/** The foot is wider than the shaft by this much on each side, up to this height. */
const FOOT = 0.06, FOOT_HIGH = 0.5;
/** Its softened edges: a shaft goes on by as much where it meets the next. */
const EASE = 0.007;
/** How deep it reaches into the ground, at least: where the ground falls away it follows. */
const ROOT = 0.25;

interface Stage { /** How far it stands out from the wall. */ out: number; low: number; high: number }
/** The stages of a buttress from the ground to where its last slope meets the wall, `high` metres over its foot. */
export function stagesOf(out: number, high: number, count: number): Stage[] {
  const step = out / (count + 0.6), list: Stage[] = [];
  let low = 0;
  for (let k = 0; k < count; k++) {
    // The lowest stage is the tallest; every slope takes its share of the height.
    const reach = out - k * step, next = k === count - 1 ? 0 : reach - step, slope = (reach - next) * STEEP, share = high * (count === 1 ? 1 : count === 2 ? [0.56, 1][k]! : [0.44, 0.74, 1][k]!);
    list.push({ out: reach, low, high: share - slope });
    low = share - slope;
  }
  return list;
}

/** A solid along x between two ends, over an outline in z and y that runs counter-clockwise as seen from +x, where z runs to the left. */
function lying(b: MeshBuilder, brush: Brush, face: readonly Vec2[], x0: number, x1: number): void {
  b.polygon(brush, face.map(([z, y]): Vec3 => [x1, y, z]), { bake: false });
  b.polygon(brush, face.map(([z, y]): Vec3 => [x0, y, z]).reverse(), { bake: false });
  face.forEach(([z, y], k) => { const [q, r] = face[(k + 1) % face.length]!; if (Math.hypot(q - z, r - y) > 1e-5) b.quad(brush, [x1, y, z], [x0 - x1, 0, 0], [0, r - y, q - z], { bake: false }); });
}

/** Stones that slope from the face of a stage back to the next one, each lapping the one below it. */
function weathering(b: MeshBuilder, stone: () => Brush, half: number, front: number, back: number, y: number): void {
  const run = front - back, n = Math.max(1, Math.round(Math.hypot(run, run * STEEP) / COURSE)), x = half + 0.022;
  for (let k = 0; k < n; k++) {
    const a = front - run * k / n + (k ? 0.012 : NOSE), c = front - run * (k + 1) / n - (k < n - 1 ? 0.05 : 0.02), low = y + run * STEEP * k / n - (k ? 0.012 : 0), at = (z: number): number => y + (front - z) * STEEP + THICK;
    // A blunt nose, the slope, and a flat bed on the masonry.
    lying(b, stone(), [[c, at(c)], [a - 0.006, Math.max(low + 0.036, at(a - 0.006))], [a, Math.max(low + 0.03, at(a))], [a, low], [c, low]], -x, x);
  }
}

/** Cut stones at both free edges of a shaft, long and short by turns. */
function quoins(b: MeshBuilder, stone: () => Brush, half: number, out: number, low: number, high: number): void {
  const n = Math.max(1, Math.round((high - low) / 0.29)), h = (high - low) / n;
  for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
    const wide = Math.min(half - 0.01, k % 2 ? 0.12 : 0.21), deep = Math.min(out - 0.02, k % 2 ? 0.3 : 0.18), p = s * (half + 0.007), q = s * (half - wide);
    b.box(stone(), [Math.min(p, q), low + h * k + 0.004, out - deep], [Math.max(p, q), low + h * (k + 1) - 0.004, out + 0.007], { ...LOOSE, bevel: 0.006 });
  }
}

/** How high the wall stands at a place: the walls of the storeys above that go on in the same line belong to it. */
function topOf(house: House, f: Buttresses, level: HouseLevel, volume: ReturnType<typeof volumeAt>, at: number, line: number): number {
  let top = wallTop(level, volume);
  for (const above of house.levels.filter((l) => l.floor > level.floor)) {
    const run = above.floor <= top + 0.4 && runAt(house.runs, above, f.side, at);
    if (run && Math.abs(run.line - line) < 0.02) top = Math.max(top, wallTop(above, volumeAt(above, ...inside(run, at))));
  }
  return top;
}
const inside = (run: WallRun, at: number): [number, number] => { const [x, , z] = wallPoint(run, at, 0, -0.1); return [x, z]; };

/** Piers of masonry before a tall wall that take the push of its roof, stepping back as they rise. */
export function buildButtresses(house: House, f: Buttresses): void {
  const { w = 0.56, out = 0.8, stages = 2 } = f, level = house.level(f.level), outside = new Outside(house), random = house.random(`buttresses ${f.level} ${f.side}`);
  if (!f.at?.length) house.problem(`buttresses at ${f.level} ${f.side}: no places given in at`);
  for (const at of f.at ?? []) {
    const run = runAt(house.runs, level, f.side, at, f.edge), what = `buttress at ${f.side} ${at}`;
    if (!run) { house.problem(`${what}: no wall there`); continue; }
    const [ix, , iz] = wallPoint(run, at, 0, -0.1), volume = volumeAt(level, ix, iz), top = topOf(house, f, level, volume, at, run.line), foot = house.grade, high = f.h !== undefined ? level.floor + f.h - foot : top - 0.45 - foot, half = w / 2;
    if (level.floor - foot > 2.6) { house.problem(`${what}: ${f.level} does not stand on the ground`); continue; }
    if (high > top - foot + 0.01) { house.problem(`${what}: ${(f.h ?? 0).toFixed(2)} m is higher than its wall`); continue; }
    if (at - half < run.from - WALL_OUT - 0.01 || at + half > run.to + WALL_OUT + 0.01) { house.problem(`${what} reaches past the end of its wall`); continue; }
    const hole = house.holes.find((h) => h.run.side === run.side && Math.abs(h.run.line - run.line) < 0.3 && h.sill < foot + high && h.head > foot && Math.abs(h.at - at) < h.w / 2 + half + 0.04);
    if (hole) { house.problem(`${what} stands before the ${hole.kind} at ${hole.at.toFixed(2)}`); continue; }
    const list = stagesOf(out, high, Math.min(3, Math.max(1, Math.round(stages))));
    if (list.some((s) => s.high - s.low < 0.4)) { house.problem(`${what}: ${high.toFixed(1)} m are too low for ${stages} stages that stand out ${out} m`); continue; }
    pier(house, f, { level, run, at, half, foot, list, wall: volume ? outside.cladding({ level, volume }, f.side, run.line, at, foot + high * 0.5) : facing('brick'), random });
  }
}

interface Pier { level: HouseLevel; run: WallRun; at: number; half: number; foot: number; list: readonly Stage[]; wall: ReturnType<typeof facing>; random: () => number }
function pier(house: House, f: Buttresses, { run, at, half, foot, list, wall, random }: Pier): void {
  const { b } = house, [x, , z] = wallPoint(run, at, 0, WALL_OUT + 0.6), zone: Zone = house.yardAt(x, z), own = f.material ? facing(f.material, f.color ?? (wall.finish === facing(f.material).finish ? wall.color : undefined)) : { ...wall, color: f.color ?? wall.color };
  const body = b.batch(zone, own), cut = f.cap ?? '#cbc1ac', stone = mixed(b, zone, { finish: 'honedStone', color: cut }, random, 0.06), top = list.at(-1)!;
  const floors = house.levels.map((l) => l.floor - foot).filter((y) => y > 1).sort((p, q) => p - q), mark = (y0: number, y1: number): void => { b.part = markOf(house, f.side, run.line, [at - half, at + half], foot + y0, foot + y1); };
  onWall(b, run, at, foot, WALL_OUT, () => {
    // Its foot, a hand wider all around, under a chamfer of stone.
    const low = list[0]!, wide = half + FOOT, front = low.out + FOOT, root = Math.max(ROOT, ...[-wide, wide].flatMap((u) => [0, front].map((d) => { const [gx, , gz] = wallPoint(run, at + u, 0, WALL_OUT + d); return foot - house.landAt(gx, gz) + 0.15; }))), up = Math.min(FOOT_HIGH, (low.high - low.low) * 0.4);
    mark(0, up);
    b.box(body, [-wide, -root, -0.03], [wide, up + EASE, front], { skip: ['B', 'T', 'N'], bevel: EASE, occlude: false });
    chamfer(b, stone(), half, low.out, up);
    list.forEach((s, k) => {
      const y0 = k ? s.low : up, cuts = [y0, ...floors.filter((y) => y > y0 + 0.3 && y < s.high - 0.3), s.high];
      for (let j = 0; j + 1 < cuts.length; j++) { mark(cuts[j]!, cuts[j + 1]!); b.box(body, [-half, cuts[j]! - EASE, -0.03], [half, cuts[j + 1]! + EASE, s.out], { skip: ['B', 'T', 'N'], bevel: EASE, occlude: false }); if (own.finish === 'stoneWall' || own.finish === 'fieldstone') quoins(b, stone, half, s.out, cuts[j]! + (j || k ? 0.006 : 0.075), cuts[j + 1]! - 0.004); }
      // Masonry goes on under the slope to the next stage.
      const next = list[k + 1]?.out ?? -0.01, rise = (s.out - next) * STEEP;
      mark(s.high, s.high + rise);
      for (const side of [-1, 1]) { const face: Vec3[] = [[side * half, s.high, next - 0.02], [side * half, s.high, s.out], [side * half, s.high + rise, next - 0.02]]; b.polygon(body, side > 0 ? [...face].reverse() : face, { bake: false }); }
      weathering(b, stone, half, s.out, next, s.high);
      b.occluder([-half, s.low, 0], [half, s.high + rise * 0.4, s.out]);
    });
    b.collider([-wide, root > ROOT ? -root : 0, 0], [wide, Math.max(2.2, top.high), front]);
  });
}
/** The slope from the wider foot to the shaft, on its three free sides. */
function chamfer(b: MeshBuilder, brush: Brush, half: number, out: number, y: number): void {
  const w = half + FOOT + 0.012, d = out + FOOT + 0.012, h = 0.045, r = FOOT * 0.9;
  b.box(brush, [-w, y, -0.03], [w, y + h, d], { ...LOOSE, bevel: 0.006, skip: ['T', 'N'] });
  const low: Vec3[] = [[-w + 0.006, y + h, -0.03], [-w + 0.006, y + h, d - 0.006], [w - 0.006, y + h, d - 0.006], [w - 0.006, y + h, -0.03]], high: Vec3[] = [[-half, y + h + r, -0.03], [-half, y + h + r, out], [half, y + h + r, out], [half, y + h + r, -0.03]];
  for (let k = 0; k < 3; k++) b.polygon(brush, [low[k]!, low[k + 1]!, high[k + 1]!, high[k]!], { bake: false });
}

/** What the buttresses of a house take from its garden, as rectangles before its walls. */
export function buttressPlots(house: House): { x: number; z: number; w: number; d: number }[] {
  return (house.spec.features ?? []).flatMap((f) => (f.type !== 'buttresses' ? [] : (f.at ?? []).flatMap((at) => {
    const run = runAt(house.runs, house.level(f.level), f.side, at, f.edge);
    if (!run) return [];
    const half = (f.w ?? 0.56) / 2 + FOOT, a = wallPoint(run, at - half, 0, WALL_OUT), c = wallPoint(run, at + half, 0, WALL_OUT + (f.out ?? 0.8) + FOOT);
    return [{ x: Math.min(a[0], c[0]), z: Math.min(a[2], c[2]), w: Math.abs(c[0] - a[0]), d: Math.abs(c[2] - a[2]) }];
  })));
}
