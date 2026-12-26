import type { MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import type { Rect, Side } from '../../schema/HomeSpec';
import type { House, HouseLevel } from '../context';
import { WALL_OUT } from '../metric';
import { holds } from '../roofs/polygon';
import { roofsOf } from '../roofs/model';
import { acrossOf, less, railEdges, type RailEdge, type Span } from '../stairs/edges';
import { framing, railLook } from '../stairs/looks';
import { markOf } from '../shell/outside';
import { without } from '../shell/regions';
import { blend } from '../surfaces';
import type { BalconyFeature } from '../types';
import { FACING, OUTWARD } from '../walls';
import { buildPlatform, clearOf, deckOf, under, wallsAt, type Deck, type Edge } from './platform';
import { buildPost } from './posts';

/** From where to where a way through a rail goes. */
export const wayOf = ({ at, w = 1.1 }: NonNullable<BalconyFeature['gates']>[number]): Span => [at - w / 2, at + w / 2];

interface Wall { side: Side; line: number; from: number; to: number }
/** The wall one stands out of: the outermost of those along it, or the one that a floor given by its corners lies along the farthest. */
function wallOf(house: House, level: HouseLevel, { side, from: a, to: b, rect }: BalconyFeature): Wall | null {
  if (rect) return house.runs.flatMap((r): Wall[] => {
    const near = r.side === 'S' ? rect.z : r.side === 'N' ? rect.z + rect.d : r.side === 'E' ? rect.x : rect.x + rect.w, [u, w] = acrossOf(r.side) ? [rect.x, rect.w] : [rect.z, rect.d], from = Math.max(r.from, u), to = Math.min(r.to, u + w);
    return r.level === level && Math.abs(r.line - near) < 0.3 && to - from > 0.5 ? [{ side: r.side, line: r.line, from, to }] : [];
  }).sort((p, q) => q.to - q.from - (p.to - p.from))[0] ?? null;
  if (!side || a === undefined || b === undefined) return null;
  const from = Math.min(a, b), to = Math.max(a, b), runs = house.runs.filter((r) => r.level === level && r.side === side && r.to > from + 0.05 && r.from < to - 0.05).map((r) => r.line);
  return runs.length > 0 ? { side, line: side === 'S' || side === 'E' ? Math.max(...runs) : Math.min(...runs), from, to } : null;
}
/** The area a balcony, terrace or loggia covers, reaching into the walls beside it. */
function areaOf(house: House, level: HouseLevel, f: BalconyFeature): Rect | null {
  if (f.rect) return f.rect;
  const wall = wallOf(house, level, f), deep = (f.depth ?? 1.2) + 0.1;
  if (!wall) return null;
  const { side, line, from, to } = wall, near = side === 'S' || side === 'E' ? line : line - deep;
  return acrossOf(side) ? { x: from, z: near, w: to - from, d: deep } : { x: near, z: from, w: deep, d: to - from };
}

/** Top of the roof a floor would lie on, where one passes closely under most of it. */
function roofUnder(house: House, rects: readonly Rect[], y: number): number | null {
  const points = rects.flatMap((r) => [0.15, 0.5, 0.85].flatMap((u) => [0.2, 0.5, 0.8].map((v): Vec2 => [r.x + r.w * u, r.z + r.d * v]))), tops = points.flatMap(([x, z]) => { const near = roofsOf(house).filter((m) => m.faces.some((g) => holds(g.region, x, z))).map((m) => m.top(x, z)).filter((t) => t > y - 0.7 && t < y + 0.45); return near.length > 0 ? [Math.max(...near)] : []; });
  return tops.length * 2 >= points.length ? Math.max(...tops) : null;
}

export function buildBalconies(house: House): void {
  const { b } = house, { part } = b;
  for (const f of house.spec.features ?? []) if (f.type === 'balcony' || f.type === 'terrace' || f.type === 'loggia') { buildBalcony(house, f); b.part = part; }
}
function buildBalcony(house: House, f: BalconyFeature): void {
  const level = house.level(f.level), area = areaOf(house, level, f), { rects, edges } = area ? clearOf(house, [area], level.floor) : { rects: [], edges: [] };
  if (rects.length === 0) { house.problem(`${f.type}: no room for it on ${f.level}`); return; }
  const roof = roofUnder(house, rects, level.floor), laid = roof !== null, y = laid ? Math.max(level.floor, roof + 0.012) : level.floor, deck = deckOf(house, f.floorColor, false);
  // On a slope a storey may stand under it that the hill beside hides: it lies on that one, however near the ground is.
  const carried = !laid && house.land !== undefined && rects.every((r) => house.levels.some((l) => l.floor < level.floor - 1.5 && l.spec.footprint.some((o) => r.x + r.w / 2 > o.x && r.x + r.w / 2 < o.x + o.w && r.z + r.d / 2 > o.z && r.z + r.d / 2 < o.z + o.d)));
  const low = !laid && !carried && y - (house.land ? Math.max(...rects.map((r) => house.landAround(r).high)) : house.grade) < 1.2, upright = rects[0]!.w > rects[0]!.d;
  // One that hangs on a wall goes with it.
  const wall = laid || low ? null : wallOf(house, level, f);
  if (wall) house.b.part = markOf(house, wall.side, wall.line, [wall.from, wall.to], level.floor, level.floor + 1);
  // A light in the roof it lies on stays open: its curb stands up in the terrace, and nobody walks over the glass.
  const lights = laid ? roofsOf(house).flatMap((m) => m.placed.skylights).map((s): Rect => ({ x: s.x - s.w / 2 - 0.08, z: s.z - s.d / 2 - 0.08, w: s.w + 0.16, d: s.d + 0.16 })).filter((l) => rects.some((r) => l.x < r.x + r.w && r.x < l.x + l.w && l.z < r.z + r.d && r.z < l.z + l.d)) : [], floors = lights.length > 0 ? rects.flatMap((r) => without(r, lights)) : rects;
  for (const l of lights) house.b.collider([l.x, y, l.z], [l.x + l.w, y + 0.4, l.z + l.d]);
  const thick = buildPlatform(house, floors, edges, y, deck, { base: laid ? roof : under(house, rects), hangs: !low, upright, laid });
  if (!laid && !low && !carried) carry(house, f, rects, edges, y - thick, deck);
  const posts = f.type === 'loggia' && f.posts ? colonnade(house, f, edges, y) : [], style = f.rail ?? 'glass';
  if (style === 'none') return;
  const look = railLook(house, style, f.railColor, 1.02), inset = style === 'parapet' ? 0.082 : 0.07;
  railEdges(house.b, edges.map((e): RailEdge => {
    let rails: Span[] = [[e.from, e.to]];
    for (const gate of f.gates ?? []) if (gate.side === e.side) rails = less(rails, ...wayOf(gate));
    for (const p of posts) if (Math.abs((acrossOf(e.side) ? p.z : p.x) - e.line) < 0.3) rails = less(rails, (acrossOf(e.side) ? p.x : p.z) - 0.1, (acrossOf(e.side) ? p.x : p.z) + 0.1);
    return { ...e, rails: rails.filter(([a, b]) => b - a > 0.14) };
  }), look, y, (x, z) => house.yardAt(x, z), { out: -inset, posts, outdoors: true });
}

/** Posts along the open side of a loggia, with a beam on them, up to the storey over it. */
function colonnade(house: House, f: BalconyFeature, edges: readonly Edge[], y: number): { x: number; z: number; r: number }[] {
  const { b } = house, front = [...edges].sort((p, q) => q.to - q.from - (p.to - p.from))[0], size = 0.2, n = f.posts ?? 0, out: { x: number; z: number; r: number }[] = [];
  if (!front) return out;
  const { side, line, from, to } = front, across = acrossOf(side), sign = across ? OUTWARD[side][2] : OUTWARD[side][0], row = line - sign * (size / 2 + 0.05), spot = (t: number): Vec2 => (across ? [t, row] : [row, t]), [mx, mz] = spot((from + to) / 2);
  const over = house.levels.filter((l) => l.floor > y + 2 && l.spec.footprint.some((r) => mx > r.x - WALL_OUT && mx < r.x + r.w + WALL_OUT && mz > r.z - WALL_OUT && mz < r.z + r.d + WALL_OUT)).sort((p, q) => p.floor - q.floor)[0], eaves = roofsOf(house).filter((m) => m.faces.some((g) => holds(g.region, mx, mz)) && m.under(mx, mz) > y + 2).map((m) => m.under(mx, mz)).sort((p, q) => p - q)[0];
  const top = over ? over.floor - 0.32 : eaves ?? y + 2.9, zone = house.yardAt(mx, mz), surface = framing(blend(house.palette.trim, '#f4f2ec', 0.4), false), beam = 0.24;
  for (let i = 0; i <= n; i++) {
    const [x, z] = spot(from + size / 2 + 0.05 + (to - from - size - 0.1) * i / Math.max(1, n));
    b.place([x, y, z], FACING[side], () => buildPost(b, zone, top - beam - y, { style: 'square', size, surface, plain: house.palette.style.key === 'modern' || house.palette.style.key === 'scandi' }));
    out.push({ x, z, r: size / 2 + 0.02 });
  }
  const [ax, az] = spot(from), [cx, cz] = spot(to), min: Vec3 = [Math.min(ax, cx) - (across ? 0 : 0.085), top - beam, Math.min(az, cz) - (across ? 0.085 : 0)], max: Vec3 = [Math.max(ax, cx) + (across ? 0 : 0.085), top, Math.max(az, cz) + (across ? 0.085 : 0)];
  b.box(b.batch(zone, surface), min, max, { bevel: 0.006 });
  return out;
}

/** What holds a floor up that stands out of a wall: posts under a deep one of boards, braces or corbels under others. */
function carry(house: House, f: BalconyFeature, rects: readonly Rect[], edges: readonly Edge[], y: number, deck: Deck): void {
  const { b } = house, r = rects[0]!, walls = wallsAt(house, y - 1);
  const fronts = edges.filter((e) => e.to - e.from > 0.5), wood = deck.kind === 'boards', sunny = house.palette.style.key === 'mediterranean';
  for (const e of fronts) {
    const across = acrossOf(e.side), sign = across ? OUTWARD[e.side][2] : OUTWARD[e.side][0], deep = across ? r.d : r.w, back = e.line - sign * deep, [mx, mz] = across ? [(e.from + e.to) / 2, back - sign * 0.05] : [back - sign * 0.05, (e.from + e.to) / 2];
    // Only the side opposite a wall is held up from it.
    if (!walls.some((w) => mx > w.x && mx < w.x + w.w && mz > w.z && mz < w.z + w.d)) continue;
    const zone = house.yardAt(...(across ? [mx, e.line] as const : [e.line, mz] as const)), len = e.to - e.from, busy = house.holes.filter((h) => h.run.side === e.side && Math.abs(h.run.line - back) < 0.6 && h.head > y - 0.9 && h.sill < y).map((h): Span => [h.at - h.w / 2 - 0.1, h.at + h.w / 2 + 0.1]);
    if (wood && deep > 1.75) {
      const n = Math.max(1, Math.round((len - 0.4) / 2.8)), surface = deck.base;
      const doors = house.holes.filter((h) => h.run.side === e.side && h.kind !== 'window' && h.sill < y - 1.5).map((h): Span => [h.at - h.w / 2 - 0.15, h.at + h.w / 2 + 0.15]);
      for (let i = 0; i <= n; i++) {
        let t = e.from + 0.2 + (len - 0.4) * i / n;
        const door = doors.find(([p, q]) => t > p && t < q);
        if (door && i > 0 && i < n) t = t - door[0] < door[1] - t ? door[0] : door[1];
        const at = e.line - sign * 0.2, ground = house.landAt(...(across ? [t, at] as const : [at, t] as const)), p: Vec3 = across ? [t, ground, at] : [at, ground, t];
        b.place(p, FACING[e.side], () => {
          b.box(b.batch(zone, { finish: 'concrete' }), [-0.15, -0.1, -0.15], [0.15, 0.1, 0.15], { bevel: 0.01, skip: ['B'] });
          b.place([0, 0.1, 0], 0, () => buildPost(b, zone, y - 0.2 - ground - 0.1, { style: 'square', size: 0.15, surface, plain: true }));
          for (const way of [1, -1] as const) if ((way < 0 || i !== n) && (way > 0 || i !== 0)) strut(b, zone, surface, [way * 0.06 * (e.side === 'S' || e.side === 'W' ? 1 : -1), y - 0.85 - ground, 0], [way * 0.6 * (e.side === 'S' || e.side === 'W' ? 1 : -1), y - 0.21 - ground, 0], 0.07);
        });
      }
      const a: Vec3 = across ? [e.from + 0.05, y - 0.2, e.line - sign * 0.2 - 0.07] : [e.line - sign * 0.2 - 0.07, y - 0.2, e.from + 0.05], c: Vec3 = across ? [e.to - 0.05, y, e.line - sign * 0.2 + 0.07] : [e.line - sign * 0.2 + 0.07, y, e.to - 0.05];
      b.box(b.batch(zone, surface), a, c, { bevel: 0.005 });
      continue;
    }
    if (!wood && !sunny && f.rail !== 'parapet') continue;
    const n = Math.max(1, Math.round((len - 0.3) / (wood ? 1.8 : 0.9)));
    for (let i = 0; i <= n; i++) {
      const t = e.from + 0.15 + (len - 0.3) * i / n;
      if (wood && busy.some(([p, q]) => t > p && t < q)) continue;
      b.place(across ? [t, y, back + sign * WALL_OUT] : [back + sign * WALL_OUT, y, t], FACING[e.side], () => {
        const reach = deep - WALL_OUT - 0.12;
        if (wood) {
          b.box(b.batch(zone, deck.base), [-0.045, -0.95, 0], [0.045, 0, 0.09], { bevel: 0.004, bake: false }); b.box(b.batch(zone, deck.base), [-0.045, -0.12, 0.09], [0.045, 0, reach], { bevel: 0.004, skip: ['T'], bake: false });
          strut(b, zone, deck.base, [0, -0.86, 0.06], [0, -0.1, reach * 0.82], 0.08);
        } else beam(b, zone, f.rail === 'parapet' ? { finish: 'walnut', color: '#6b4a34' } : { finish: 'stucco', color: blend(house.palette.wall, '#cdbfa6', 0.25) }, reach, f.rail === 'parapet');
      });
    }
  }
}
/** A square bar between two points. */
function strut(b: MeshBuilder, zone: Zone, surface: Surface, from: Vec3, to: Vec3, size: number): void {
  b.along(from, to, (length) => b.box(b.batch(zone, surface), [-size / 2, 0, -size / 2], [size / 2, length, size / 2], { skip: ['T', 'B'], upright: true, bake: false, occlude: false }));
}
/** A beam end or a corbel under a masonry balcony, from the wall out along +Z, hanging from y = 0. */
function beam(b: MeshBuilder, zone: Zone, surface: Surface, reach: number, round: boolean): void {
  if (round) { b.cylinder(b.batch(zone, surface), [0, -0.075, -0.05], [0, -0.075, reach + 0.3], 0.075, { segments: 10, bevel: 0.008 }); return; }
  const half = 0.07, side: Vec2[] = [[0, -0.3], [reach * 0.28, -0.27], [reach * 0.42, -0.19], [reach * 0.55, -0.17], [reach * 0.72, -0.1], [reach * 0.86, -0.085], [reach * 0.88, 0], [0, 0]], brush = b.batch(zone, surface);
  b.polygon(brush, side.map(([z, y]): Vec3 => [-half, y, z])); b.polygon(brush, [...side].reverse().map(([z, y]): Vec3 => [half, y, z]));
  for (let i = 0; i + 2 < side.length; i++) { const p = side[i]!, q = side[i + 1]!; b.quad(brush, [-half, p[1], p[0]], [2 * half, 0, 0], [0, q[1] - p[1], q[0] - p[0]], { bake: false }); }
}
