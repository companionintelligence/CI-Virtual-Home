import type { Brush, MeshBuilder, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { House, HouseRoom } from '../context';
import { PARTITION } from '../metric';
import { blend, lightnessOf, woodFinish } from '../surfaces';
import { LINING } from './doorways';
import { skinOf } from './inside';
import type { Interior, Screen } from './interior';
import { part } from './joinery';
import { level as flat, regions } from './regions';
import { GLASS } from './windows';

/** A stretch of a partition between doorways, and whether each of its ends stands free. */
interface Stretch { x0: number; x1: number; free0: boolean; free1: boolean }
/** A doorway or gap between two stretches, and the height of its head. */
interface Gap { x0: number; x1: number; head: number }
/** A partition in its own frame: the origin on the floor under its middle, +X along it and +Z out of its S or E side. */
interface Layout { screen: Screen; top: number; /** Whether it reaches the ceiling. */ full: boolean; stretches: Stretch[]; gaps: Gap[]; /** The room on its +Z side, or behind it. */ room(x: number, front: boolean): HouseRoom }

function layOut(interior: Interior, screen: Screen): Layout {
  const { axis, line, from, to } = screen, { floor } = interior.level, middle = (from + to) / 2, half = (to - from) / 2, way = axis === 'x' ? 1 : -1, point = (x: number, z: number): Vec2 => (axis === 'x' ? [middle + way * x, line + z] : [line + z, middle + way * x]);
  const air = (x: number): boolean => { const cell = interior.cellAt(...point(x, 0)); return cell !== null && (cell.over === null || cell.over === screen); };
  // An end that runs into a wall is kept just under its surface.
  const end = (side: 1 | -1): { x: number; free: boolean } => { for (let d = 0; d < 0.32; d += 0.01) if (air(side * (half - d - 0.004))) return { x: side * (half - Math.max(0, d - 0.01)), free: d === 0 && air(side * (half + 0.03)) }; return { x: side * half, free: false }; };
  const a = end(-1), z = end(1);
  let lid = Infinity;
  for (let x = a.x + 0.05; x < z.x; x += 0.2) { const cell = interior.cellAt(...point(x, 0)); if (cell && !cell.door) lid = Math.min(lid, cell.y1); }
  const top = Math.min(screen.top, lid) - floor, gaps = screen.doors.map(({ at, w, head }): Gap => ({ x0: way * (at - middle) - w / 2, x1: way * (at - middle) + w / 2, head: Math.min(head - floor, top) })).sort((p, q) => p.x0 - q.x0), stretches: Stretch[] = [];
  let start = a;
  for (const g of [...gaps, null]) {
    const stop = g ? { x: g.x0, free: true } : z;
    if (stop.x - start.x > 0.02) stretches.push({ x0: start.x, x1: stop.x, free0: start.free, free1: stop.free });
    if (g) start = { x: g.x1, free: true };
  }
  return { screen, top, full: lid - floor - top < 0.02, stretches, gaps, room: (x, front) => interior.owner(...point(x, front ? 0.3 : -0.3)) };
}

/** Finishes partitions that end short of the ceiling, and builds those that are not walls. */
export function raiseScreens(house: House, interior: Interior): void {
  const { b } = house, { level } = interior;
  capWalls(house, interior);
  for (const s of interior.screens) {
    if (s.solid && s.style !== 'half') continue;
    const middle = (s.from + s.to) / 2, layout = layOut(interior, s);
    b.place(s.axis === 'x' ? [middle, level.floor, s.line] : [s.line, level.floor, middle], s.axis === 'x' ? 0 : 90, () => {
      if (s.style === 'half') { capHalf(house, layout); return; }
      if (s.style === 'bookcase') bookcase(house, layout); else if (s.style === 'glass') glassScreen(house, layout); else if (s.style === 'slats') slats(house, layout); else posts(house, layout);
      const deep = s.style === 'bookcase' ? CASE : 0.05;
      for (const { x0, x1 } of layout.stretches) b.collider([x0, 0, -deep], [x1, layout.top, deep]);
    });
  }
}

/** The tops of solid walls that end below the ceiling, seen from the stairs and the storey above. */
function capWalls(house: House, interior: Interior): void {
  const { b } = house, looks = new Map<string, { brush: Brush; y: number }>();
  const patches = regions(interior.xs, interior.zs, (x, z) => {
    const here = interior.cellAt(x, z), cell = here?.above ?? here, s = cell?.over;
    if (!cell || !s || s.style === 'half') return '';
    const surface = skinOf(house, cell.room, s.axis === 'x' ? 'N' : 'W', s.line - PARTITION, { kind: 'screen', screen: s }), key = `${cell.room.zone}|${cell.y0}|${surface.finish}|${surface.color}`;
    if (!looks.has(key)) looks.set(key, { brush: b.batch(cell.room.zone, surface), y: cell.y0 });
    return key;
  });
  for (const p of patches) { const { brush, y } = looks.get(p.key)!; flat(b, brush, y, p, true); }
}

const timber = (color: string): Surface => ({ finish: woodFinish(color), color });

/** A board on a low wall, standing a little over its sides and free ends. */
function capHalf({ b, palette }: House, { screen: { spec }, top, stretches, room }: Layout): void {
  const over = 0.024, wood: Surface = spec.cap ? { finish: 'paintedWood', color: spec.cap } : timber(palette.style.wood[0] ?? spec.color ?? '#6b5440');
  for (const { x0, x1, free0, free1 } of stretches) b.box(b.batch(room((x0 + x1) / 2, true).zone, wood), [x0 - (free0 ? over : 0), top, -PARTITION - over], [x1 + (free1 ? over : 0), top + 0.036, PARTITION + over], { bevel: 0.006, occlude: false, skip: [...(free0 ? [] : ['W'] as const), ...(free1 ? [] : ['E'] as const)] });
}

/** Even places for `size` wide parts from x0 to x1, one at each end, no more than about `every` apart. */
const spread = (x0: number, x1: number, size: number, every: number): number[] => { const n = Math.max(1, Math.round((x1 - x0 - size) / every)); return Array.from({ length: n + 1 }, (_, i) => x0 + size / 2 + (x1 - x0 - size) * i / n); };
const over = (layout: Layout): [number, number] => [Math.min(...layout.stretches.map((s) => s.x0), ...layout.gaps.map((g) => g.x0)), Math.max(...layout.stretches.map((s) => s.x1), ...layout.gaps.map((g) => g.x1))];

/** Square posts between a sole and a beam. */
function posts({ b, palette }: House, layout: Layout): void {
  const { screen: { spec }, top, full, stretches, room } = layout, [x0, x1] = over(layout), brush = b.batch(room(0, true).zone, timber(spec.color ?? palette.style.wood[0]!)), beam = top - 0.12;
  b.box(brush, [x0, beam, -0.06], [x1, top, 0.06], { bevel: 0.004, skip: full ? ['T'] : [] });
  for (const s of stretches) {
    b.box(brush, [s.x0, 0, -0.06], [s.x1, 0.05, 0.06], { bevel: 0.005, skip: ['B'] });
    for (const x of spread(s.x0, s.x1, 0.1, 0.6)) b.box(brush, [x - 0.05, 0.05, -0.05], [x + 0.05, beam, 0.05], { bevel: 0.004, skip: ['T', 'B'], upright: true });
  }
}

/** Thin upright boards, close together. */
function slats({ b, palette }: House, layout: Layout): void {
  const { screen: { spec }, top, full, stretches, room } = layout, [x0, x1] = over(layout), brush = b.batch(room(0, true).zone, timber(spec.color ?? palette.style.wood[0]!)), beam = top - 0.05;
  b.box(brush, [x0, beam, -0.05], [x1, top, 0.05], { bevel: 0.003, skip: full ? ['T'] : [] });
  for (const s of stretches) {
    b.box(brush, [s.x0, 0, -0.045], [s.x1, 0.025, 0.045], { bevel: 0.003, skip: ['B'], occlude: false });
    for (const x of spread(s.x0, s.x1, 0.04, 0.12)) b.box(brush, [x - 0.02, 0.025, -0.04], [x + 0.02, beam, 0.04], { skip: ['T', 'B'], upright: true, occlude: false });
  }
}

/** Panes in a slim frame from the floor to its top, going on over the doorways. */
function glassScreen({ b }: House, layout: Layout): void {
  const { screen: { spec }, top, full, stretches, gaps, room } = layout, [x0, x1] = over(layout), zone = room(0, true).zone, frame = b.batch(zone, timber(spec.color ?? '#1f2226')), glass = b.batch(zone, GLASS, 'glass', false), rail = 0.045, foot = 0.06, d = 0.025, post = 0.04;
  const upright = (x: number, w: number, y0: number, y1: number): void => { b.box(frame, [x - w / 2, y0, -d], [x + w / 2, y1, d], { bevel: 0.002, skip: ['T', 'B'], upright: true, occlude: false }); };
  const bar = (a: number, z: number, y0: number, y1: number, skip: ('T' | 'B')[] = []): void => { b.box(frame, [a, y0, -d + 0.001], [z, y1, d - 0.001], { bevel: 0.002, skip: ['E', 'W', ...skip], occlude: false }); };
  const pane = (a: number, z: number, y0: number, y1: number): void => { b.quad(glass, [a, y0, 0], [z - a, 0, 0], [0, y1 - y0, 0], { bake: false }); };
  bar(x0, x1, top - rail, top, full ? ['T'] : []);
  for (const s of stretches) {
    // Beside a doorway the post fills the place of its lining.
    const a = s.x0 - (s.free0 && s.x0 > x0 ? LINING : 0), z = s.x1 + (s.free1 && s.x1 < x1 ? LINING : 0);
    bar(a, z, 0, foot, ['B']); pane(a, z, foot, top - rail);
    for (const x of spread(a, z, post, 1.1)) upright(x, post, foot, top - rail);
  }
  for (const g of gaps) if (top - rail - g.head > 0.02) {
    bar(g.x0, g.x1, g.head - LINING, g.head + 0.026);
    if (top - rail - g.head > 0.06) pane(g.x0, g.x1, g.head + 0.026, top - rail);
  }
}

/** Half the depth of a bookcase that divides two rooms. */
const CASE = 0.18;
const SPINES = ['#6d2f2a', '#2f4a5c', '#c9b27c', '#3f5644', '#e3dccb', '#8a5a34', '#23262b', '#b8482f', '#76808a', '#d8c9a6', '#4b3a5a', '#a89a84'] as const;

/** Shelves for both rooms, back to back, that go on over the doorways between them. */
function bookcase(house: House, layout: Layout): void {
  const { b } = house, { screen: s, top, full, stretches, gaps, room } = layout, [x0, x1] = over(layout), color = s.spec.color ?? '#efe9df', random = house.random(`bookcase:${s.level.id}:${s.index}`), foot = 0.09, crown = 0.1, t = 0.028, high = top - crown;
  const cases = [...stretches.map((c) => ({ x0: c.x0, x1: c.x1, y0: foot })), ...gaps.filter((g) => high - g.head > 0.28).map((g) => ({ x0: g.x0, x1: g.x1, y0: g.head }))];
  for (const front of [true, false]) b.place([0, 0, 0], front ? 0 : 180, () => {
    const way = front ? 1 : -1, range = (c: { x0: number; x1: number }): [number, number] => (front ? [c.x0, c.x1] : [-c.x1, -c.x0]), [a0, a1] = range({ x0, x1 }), brush = (x: number): Brush => b.batch(room(way * x, front).zone, timber(color));
    const cornice = brush((a0 + a1) / 2), lid = full ? ['N', 'T'] as const : ['N'] as const;
    // Each half starts a bevel behind the middle: there the flat ends of both meet.
    b.box(cornice, [a0, high, -0.002], [a1, top - 0.034, CASE + 0.01], { bevel: 0.002, skip: ['N', 'T'], occlude: false }); b.box(cornice, [a0, top - 0.034, -0.005], [a1, top, CASE + 0.034], { bevel: 0.005, skip: lid, occlude: false });
    for (const c of cases) {
      const [a, z] = range(c), body = brush((a + z) / 2), zone = body.batch.zone, bays = Math.max(1, Math.round((z - a) / 0.85)), wide = (z - a) / bays, rows = Math.max(1, Math.round((high - c.y0) / 0.36)), each = (high - c.y0) / rows;
      b.quad(body, [a, c.y0, 0.006], [z - a, 0, 0], [0, high - c.y0, 0]);
      if (c.y0 === foot) b.box(body, [a, 0, 0], [z, foot, CASE - 0.03], { skip: ['N', 'T', 'B'], occlude: false });
      for (let i = 0; i <= bays; i++) { const x = a + wide * i; b.box(body, [i === 0 ? x : i === bays ? x - t : x - t / 2, c.y0 === foot ? 0 : c.y0, -0.0015], [i === 0 ? x + t : i === bays ? x : x + t / 2, high, CASE], { bevel: 0.0015, skip: ['N', 'T', ...(c.y0 === foot ? ['B'] as const : [])], upright: true }); }
      for (let j = 0; j < rows; j++) {
        const y = c.y0 + each * j;
        // Over a doorway the lowest one is seen from below, and with it the space between the two backs.
        b.box(body, [a, y, c.y0 === foot ? 0.006 : 0], [z, y + t, CASE - 0.006], { skip: ['N', 'E', 'W'] });
        for (let i = 0; i < bays; i++) fillShelf(b, zone, random, a + wide * i + t + 0.004, a + wide * (i + 1) - t - 0.004, y + t, each - t - 0.02, y > 1.7);
      }
    }
  });
  for (const c of cases) b.occluder([c.x0, c.y0 === foot ? 0 : c.y0, -0.006], [c.x1, top, 0.006]);
}

/** Books, and here and there a pile, a box or a jar. `out` marks shelves whose books are only seen from below. */
function fillShelf(b: MeshBuilder, zone: string, random: () => number, x0: number, x1: number, y: number, room: number, out: boolean): void {
  const between = (lo: number, hi: number): number => lo + (hi - lo) * random(), pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)]!, width = x1 - x0, front = CASE - 0.018;
  const pile = (x: number): void => { let at = y, w = between(0.2, 0.25); for (let i = Math.round(between(2, 4)); i > 0 && at - y < room - 0.05; i--) { const t = between(0.02, 0.036); part(b, b.batch(zone, { finish: 'cotton', color: pick(SPINES) }), [x - w / 2, at, front - w * 0.66], [x + w / 2, at + t, front], { skip: ['N', 'B'], bevel: 0.002 }); at += t + 5e-4; w *= between(0.86, 0.98); } };
  const jar = (x: number): void => { const r = between(0.045, 0.062), h = Math.min(room * 0.8, between(0.14, 0.24)); b.lathe(b.batch(zone, { finish: 'ceramic', color: pick(['#d9d2c3', '#8d9c93', '#b9764f', '#31424a', '#efece4']) }), [x, y, CASE / 2 + 0.01], [[r * 0.6, 0], [r, h * 0.42], [r * 0.82, h * 0.7], [r * 0.42, h * 0.86], [r * 0.5, h]], 11, 60); };
  const chest = (from: number, to: number): void => { const h = Math.min(room - 0.04, between(0.16, 0.22)), brush = b.batch(zone, { finish: 'wicker', color: pick(['#a9814f', '#c2a377', '#7b6248']) }); part(b, brush, [from, y, 0.03], [to, y + h, front - 0.004], { skip: ['N', 'B'], bevel: 0.008 }); };
  const mood = random();
  if (mood > 0.9) { jar(x0 + width * between(0.25, 0.4)); if (width > 0.5) pile(x0 + width * between(0.68, 0.76)); return; }
  if (mood > 0.8 && width > 0.4) { chest(x0 + width * 0.06, x0 + width * 0.48); if (random() < 0.6) jar(x0 + width * between(0.7, 0.82)); else chest(x0 + width * 0.53, x0 + width * 0.95); return; }
  const run = width * (mood < 0.45 ? between(0.86, 1) : between(0.45, 0.72)), start = random() < 0.5 ? x0 : x1 - run, tall = Math.min(room, between(0.21, 0.29));
  let x = start, color: string = pick(SPINES), left = 0, height = 0;
  while (x < start + run - 0.014) {
    if (left-- <= 0) { color = pick(SPINES); left = Math.floor(random() * 4); }
    const t = Math.min(start + run - x, between(0.018, 0.044) / (0.55 + 0.45 * b.quality)), h = tall * between(0.76, 1), back = front - Math.min(CASE - 0.03, h * 0.72), z = front - random() * 0.014, cover = b.batch(zone, { finish: random() < 0.3 ? 'leather' : 'cotton', color });
    // The last one of a row that ends in the open leans on the others.
    const tilt = !out && height > 0 && start === x0 && run < width * 0.8 && x + t > start + run - 0.014 && random() < 0.7 ? between(8, 16) : 0, slope = tilt * Math.PI / 180, aside = Math.min(h, height / Math.cos(slope)) * Math.sin(slope);
    b.place([x + aside, y, 0], 0, () => {
      const at: Vec3[] = [[0, 0, z], [t, 0, z], [t, h, z], [0, h, z], [0, 0, back], [t, 0, back], [t, h, back], [0, h, back]], faces: [number, number, number][] = [[0, 1, 2], [0, 2, 3], [4, 0, 3], [4, 3, 7], [1, 5, 6], [1, 6, 2]];
      // Each stands a little further out or in than its neighbors, so both its sides show.
      b.mesh(cover, at, faces);
      if (!out) b.quad(b.batch(zone, { finish: 'paper', color: '#e6dfce' }), [0.002, h - 0.002, z - 0.003], [t - 0.004, 0, 0], [0, 0, back - z + 0.004], { bake: false });
      const mark = random();
      if (t > 0.026 && mark < 0.34) b.quad(b.batch(zone, { finish: 'brass' }), [t * 0.14, h * 0.76, z + 7e-4], [t * 0.72, 0, 0], [0, 0.004, 0], { bake: false });
      else if (!out && mark < 0.8) { const ink = b.batch(zone, { finish: 'paper', color: blend(color, lightnessOf(color) > 0.5 ? '#3b342d' : '#e9dfc8', 0.62) }), broad = Math.min(0.0062, t * 0.24); for (let from = 0.9, words = 1 + Math.floor(random() * 3); words > 0; words--) { const long = between(0.09, 0.2); b.quad(ink, [t / 2 - broad / 2, h * (from - long), z + 6e-4], [broad, 0, 0], [0, h * long, 0], { bake: false }); from -= long + 0.03; } }
    }, { roll: tilt });
    height = h; x += aside + t;
    if (tilt > 0) break;
    x += 7e-4;
  }
  if (width - run > 0.3 && random() < 0.75) { const middle = start > x0 ? x0 + (width - run) / 2 : x1 - (width - run) / 2; if (random() < 0.5) jar(middle); else pile(middle); }
}
