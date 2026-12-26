import { sunAt } from '../scene/atmosphere';
import { firstView } from '../scene/firstView';
import type { HomePlan } from '../scene/plan';
import { liftsOf, storeyAbove, type Reach } from '../scene/walls';
import { livedIn } from './words';

/** A stretch of ground. */
export interface Span { x0: number; z0: number; x1: number; z1: number }
/** Sides in the order in which an opened home counts its walls. */
export const SOUTH = 0, EAST = 1, NORTH = 2, WEST = 3;
export type SideIndex = 0 | 1 | 2 | 3;
/** An outside wall: `at` across it, `from` to `to` along it. A pane lies between two places along the wall and two heights over the floor. */
export interface LittleWall { side: SideIndex; at: number; from: number; to: number; panes: [number, number, number, number][] }
export interface LittleRoof extends Span { low: number; high: number; /** Which way its ridge runs, or the side it falls to. */ shape: 'flat' | 'x' | 'z' | 'hip' | 'south' | 'east' | 'north' | 'west' }
export interface LittleRoom extends Span { id: string; name: string; /** A neighbor's. */ other?: true }
export interface LittleStorey { /** Of neighbours, so there is nothing to see in it. */ empty: boolean; /** The storey that stands on it, -1 where there is none, and how many storeys it is lifted where they are taken apart. */ next: number; lifted: number; floor: number; ceiling: number; area: Span[]; walls: LittleWall[]; /** Walls between rooms; `along` the axis they run on. */ partitions: { along: 'x' | 'z'; at: number; from: number; to: number }[]; rooms: LittleRoom[]; /** What no storey stands on, and the roofs over it. */ decks: Span[]; roofs: LittleRoof[] }
/** A home as a drawing of a few centimetres needs it: plain data of a few kilobytes, worked out once from its plan. */
export interface LittlePlan {
  storeys: LittleStorey[]; /** The highest storey its family lives on. */ home: number; lot: Span; ground: number; top: number;
  door: { storey: number; side: SideIndex; at: number; along: number } | null;
  waters: [number, number][][]; trees: { x: number; z: number; r: number; height: number; shape: 'round' | 'cone' | 'palm' }[];
  /** Where one stands to see its front, in radians from south toward east. */ front: number;
}

/** Edges closer to each other than this are drawn as one. */
const NEAR = 0.35;
/** Metres of ground shown around the walls. */
const YARD = 2.8;
/** The least angle between a wall and the eye. */
const ASLANT = 0.5;

const round = (n: number): number => Math.round(n * 100) / 100;

type Pair = [number, number];
const joined = (list: readonly Pair[], slack = 0.05): Pair[] => {
  const out: Pair[] = [];
  for (const [a, b] of [...list].sort((p, q) => p[0] - q[0])) { const last = out.at(-1); if (last && a <= last[1] + slack) last[1] = Math.max(last[1], b); else out.push([a, b]); }
  return out;
};
const without = (list: readonly Pair[], holes: readonly Pair[]): Pair[] => holes.reduce<Pair[]>((left, [c, d]) => left.flatMap(([a, b]): Pair[] => (d <= a || c >= b ? [[a, b]] : ([[a, Math.min(b, c)], [Math.max(a, d), b]] as Pair[]).filter(([p, q]) => q - p > 0.25))), [...list]);

/** What some rectangles cover together, less others: as rectangles that do not overlap, and the edges around it. */
export function outline(rects: readonly Span[], less: readonly Span[] = []): { area: Span[]; edges: Omit<LittleWall, 'panes'>[] } {
  const lines = (values: number[]): number[] => { const out: number[] = []; for (const v of values.sort((a, b) => a - b)) if (out.length === 0 || v - out.at(-1)! > NEAR) out.push(v); return out; };
  const xs = lines([...rects, ...less].flatMap((r) => [r.x0, r.x1])), zs = lines([...rects, ...less].flatMap((r) => [r.z0, r.z1]));
  const holds = (list: readonly Span[], x: number, z: number): boolean => list.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
  const inside = (i: number, k: number): boolean => { if (i < 0 || k < 0 || i >= xs.length - 1 || k >= zs.length - 1) return false; const x = (xs[i]! + xs[i + 1]!) / 2, z = (zs[k]! + zs[k + 1]!) / 2; return holds(rects, x, z) && !holds(less, x, z); };
  const area: Span[] = [], found: [Pair[], number, SideIndex][] = [];
  const add = (side: SideIndex, at: number, from: number, to: number): void => { const line = found.find((f) => f[2] === side && f[1] === at); if (line) line[0].push([from, to]); else found.push([[[from, to]], at, side]); };
  for (let k = 0; k < zs.length - 1; k++) for (let i = 0; i < xs.length - 1; i++) {
    if (!inside(i, k)) continue;
    const [x0, x1, z0, z1] = [xs[i]!, xs[i + 1]!, zs[k]!, zs[k + 1]!], last = area.at(-1);
    if (last && last.x1 === x0 && last.z0 === z0 && last.z1 === z1) last.x1 = x1; else area.push({ x0, z0, x1, z1 });
    if (!inside(i, k + 1)) add(SOUTH, z1, x0, x1); if (!inside(i, k - 1)) add(NORTH, z0, x0, x1);
    if (!inside(i + 1, k)) add(EAST, x1, z0, z1); if (!inside(i - 1, k)) add(WEST, x0, z0, z1);
  }
  // Rows that lie right over each other are one.
  for (let i = area.length - 1; i > 0; i--) { const r = area[i]!, over = area.find((o) => o !== r && o.x0 === r.x0 && o.x1 === r.x1 && o.z1 === r.z0); if (over) { over.z1 = r.z1; area.splice(i, 1); } }
  return { area, edges: found.flatMap(([spans, at, side]) => joined(spans).map(([from, to]) => ({ side, at, from, to }))) };
}

/** The plain shape that comes closest to a roof. */
function shapeOf({ x0, z0, x1, z1, tops }: Reach): LittleRoof {
  const n = Math.sqrt(tops.length), wide = x1 - x0, deep = z1 - z0, reach = Math.min(wide, deep) / 2, span = { x0: round(x0), z0: round(z0), x1: round(x1), z1: round(z1) };
  const shapes: [LittleRoof['shape'], (u: number, v: number) => number][] = [
    ['flat', () => 0], ['x', (_, v) => 1 - Math.abs(2 * v - 1)], ['z', (u) => 1 - Math.abs(2 * u - 1)], ['hip', (u, v) => Math.min(1, Math.min(u * wide, (1 - u) * wide, v * deep, (1 - v) * deep) / reach)],
    ['south', (_, v) => 1 - v], ['north', (_, v) => v], ['east', (u) => 1 - u], ['west', (u) => u],
  ];
  const mean = tops.reduce((sum, y) => sum + y, 0) / tops.length;
  let best: LittleRoof = { ...span, low: round(mean - 0.3), high: round(mean), shape: 'flat' }, least = Infinity;
  for (const [shape, rise] of shapes) {
    // The straight line through its heights over the rise of the shape.
    const at = tops.map((_, k) => rise(k % n / (n - 1), Math.floor(k / n) / (n - 1))), middle = at.reduce((sum, r) => sum + r, 0) / at.length, spread = at.reduce((sum, r) => sum + (r - middle) ** 2, 0);
    const up = spread > 1e-6 ? Math.max(0, at.reduce((sum, r, k) => sum + (r - middle) * (tops[k]! - mean), 0) / spread) : 0, low = mean - up * middle, off = Math.sqrt(tops.reduce((sum, y, k) => sum + (y - low - up * at[k]!) ** 2, 0) / tops.length);
    if (off < least - 0.03) { least = off; if (up > 0.35) best = { ...span, low: round(low), high: round(low + up), shape }; }
  }
  return best;
}

const spanOf = ({ x, z, w, d }: { x: number; z: number; w: number; d: number }): Span => ({ x0: x, z0: z, x1: x + w, z1: z + d });

/** Reads from a plan what the little house shows of it. */
export function littlePlan(plan: HomePlan): LittlePlan {
  const areas = plan.storeys.map((s) => outline(s.outline.map(spanOf))), roofed = plan.storeys.some((s) => s.roofs), lifts = liftsOf(plan.storeys), lived = livedIn(plan);
  const storeys = plan.storeys.map((s, k): LittleStorey => {
    const { area, edges } = areas[k]!, above = areas[storeyAbove(plan.storeys, k)]?.area ?? [], within = (y: number): boolean => y > s.floor - 0.3 && y < s.ceiling + 0.3, own = plan.rooms.filter((r) => r.indoor && s.levels.includes(r.level));
    const walls = edges.map((e): LittleWall => {
      const x = e.side === SOUTH || e.side === NORTH, out: Pair = [[0, 1], [1, 0], [0, -1], [-1, 0]][e.side] as Pair;
      return { ...e, panes: plan.glazing.flatMap(({ center: [gx, gy, gz], width, height, outward }): LittleWall['panes'] => {
        const across = x ? gz : gx, along = x ? gx : gz;
        if (!within(gy) || outward[0] * out[0] + outward[2] * out[1] < 0.9 || Math.abs(across - e.at) > 0.8 || along < e.from || along > e.to || height < 0.35) return [];
        return [[Math.max(e.from + 0.1, along - width / 2), Math.min(e.to - 0.1, along + width / 2), Math.max(0.12, gy - height / 2 - s.floor), Math.min(s.ceiling - s.floor - 0.12, gy + height / 2 - s.floor)]];
      }) };
    });
    const partitions = (['x', 'z'] as const).flatMap((along) => {
      const lines: { at: number; spans: Pair[] }[] = [];
      for (const { box: { min, max } } of own) for (const [at, from, to] of along === 'x' ? [[min[2], min[0], max[0]], [max[2], min[0], max[0]]] : [[min[0], min[2], max[2]], [max[0], min[2], max[2]]]) { const line = lines.find((l) => Math.abs(l.at - at!) < NEAR); if (line) line.spans.push([from!, to!]); else lines.push({ at: at!, spans: [[from!, to!]] }); }
      return lines.flatMap(({ at, spans }) => {
        const outer = edges.filter((e) => (e.side === SOUTH || e.side === NORTH) === (along === 'x') && Math.abs(e.at - at) < 0.5).map((e): Pair => [e.from, e.to]);
        const doors = plan.openings.filter(({ center: c, normal: q }) => within(c[1]) && Math.abs(along === 'x' ? q[2] : q[0]) > 0.7 && Math.abs((along === 'x' ? c[2] : c[0]) - at) < 0.5).map(({ center: c, halfWidth }): Pair => { const m = along === 'x' ? c[0] : c[2]; return [m - halfWidth, m + halfWidth]; });
        return without(joined(spans), [...outer, ...doors]).map(([from, to]) => ({ along, at: round(at), from: round(from), to: round(to) }));
      });
    });
    return { empty: s.empty === true, next: storeyAbove(plan.storeys, k), lifted: lifts[k]!, floor: round(s.floor), ceiling: round(s.ceiling), area, walls, partitions, rooms: own.map(({ id, name, box: { min, max } }) => ({ id, name, ...(!lived.has(id) && { other: true as const }), x0: round(min[0]), z0: round(min[2]), x1: round(max[0]), z1: round(max[2]) })), decks: outline(area, above).area, // A flat roof may run on under the storey that stands on it.
      roofs: roofed ? (s.roofs ?? []).map(shapeOf).flatMap((r) => (r.shape === 'flat' ? outline([r], above).area.map((part) => ({ ...r, ...part })) : [r])) : outline(area, above).area.map((r): LittleRoof => ({ x0: r.x0 - 0.6, z0: r.z0 - 0.6, x1: r.x1 + 0.6, z1: r.z1 + 0.6, low: round(s.ceiling), high: round(s.ceiling + 0.4), shape: 'flat' })) };
  });
  const all = storeys.flatMap((s) => [...s.area, ...s.roofs]), { eye, target } = firstView(plan), floor = storeys[0]!.floor;
  const lot: Span = { x0: Math.min(...all.map((r) => r.x0)) - YARD, z0: Math.min(...all.map((r) => r.z0)) - YARD, x1: Math.max(...all.map((r) => r.x1)) + YARD, z1: Math.max(...all.map((r) => r.z1)) + YARD };
  // Never straight at a wall, where it would look flat.
  const seen = Math.atan2(eye[0] - target[0], eye[2] - target[2]), square = Math.round(seen / (Math.PI / 2)) * Math.PI / 2, front = Math.abs(seen - square) > ASLANT ? seen : square + (seen < square ? -ASLANT : ASLANT), ground = plan.ground.kind === 'lot' ? Math.min(plan.ground.grade, floor) : floor - 0.15;
  return {
    storeys, home: Math.max(0, plan.storeys.findLastIndex((s) => !s.empty)), lot, ground, top: Math.max(...storeys.flatMap((s) => [s.ceiling, ...s.roofs.map((r) => r.high)])), door: doorOf(plan, storeys, eye), front,
    waters: plan.waters.filter((w) => w.surface > ground - 3).map((w) => trim(w.outline, lot)).filter((p) => p.length > 2),
    trees: plan.plants.filter((p) => (p.y ?? ground) < ground + 0.7 && p.height > 2.8 && p.x > lot.x0 + 0.8 && p.x < lot.x1 - 0.8 && p.z > lot.z0 + 0.8 && p.z < lot.z1 - 0.8 && !all.some((r) => p.x > r.x0 - 0.8 && p.x < r.x1 + 0.8 && p.z > r.z0 - 0.8 && p.z < r.z1 + 0.8)).sort((p, q) => q.height - p.height).slice(0, 6).map(({ x, z, height, species }) => {
      const shape = /spruce|pine|fir|cypress|cedar/.test(species) ? 'cone' : /palm|yucca/.test(species) ? 'palm' : 'round';
      return { x: round(x), z: round(z), r: shape === 'cone' ? 0.9 : Math.min(1.7, 0.6 + height * 0.16), height: round(Math.min(7, height)), shape };
    }),
  };
}

/** The way in from the street: an outside door near the ground, the closest one to where the front is seen from. */
function doorOf(plan: HomePlan, storeys: readonly LittleStorey[], eye: readonly [number, number, number]): LittlePlan['door'] {
  const rooms = new Map(plan.rooms.map((r) => [r.id, r]));
  let best: LittlePlan['door'] = null, least = Infinity;
  for (const { rooms: [a, b], center: [x, y, z], normal: [nx, , nz] } of plan.openings) {
    const from = rooms.get(a), to = rooms.get(b), storey = storeys.findIndex((s) => y > s.floor && y < s.ceiling);
    if (!from || !to || from.indoor === to.indoor || storey < 0) continue;
    const out = from.indoor ? 1 : -1, facing: SideIndex = Math.abs(nz) > Math.abs(nx) ? (nz * out > 0 ? SOUTH : NORTH) : nx * out > 0 ? EAST : WEST, across = facing === SOUTH || facing === NORTH ? z : x, along = facing === SOUTH || facing === NORTH ? x : z;
    const wall = storeys[storey]!.walls.find((w) => w.side === facing && Math.abs(w.at - across) < 0.9 && along > w.from && along < w.to), score = Math.hypot(x - eye[0], z - eye[2]) + storey * 6 + (/entry|foyer|hall|lobby|porch|living/i.test((from.indoor ? from : to).name) ? 0 : 5);
    if (wall && score < least) { least = score; best = { storey, side: facing, at: wall.at, along: round(along) }; }
  }
  return best;
}

/** The part of a polygon that lies in a rectangle. */
function trim(points: readonly (readonly [number, number])[], { x0, z0, x1, z1 }: Span): [number, number][] {
  const sides: ((p: readonly [number, number]) => number)[] = [([x]) => x - x0, ([x]) => x1 - x, ([, z]) => z - z0, ([, z]) => z1 - z];
  return sides.reduce<[number, number][]>((left, far) => left.flatMap((p, i): [number, number][] => {
    const q = left[(i + 1) % left.length]!, a = far(p), b = far(q), t = a / (a - b);
    return [...(a >= 0 ? [p] : []), ...(a >= 0 !== b >= 0 ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] as [number, number]] : [])];
  }), points.map(([x, z]): [number, number] => [round(x), round(z)]));
}

// ---- the drawing ----

/** What a visitor touches: the roof, a storey, the front door or the ground. */
export type LittlePart = 'ground' | 'storey' | 'roof' | 'door' | 'tree' | 'cut';
/** A flat piece of the picture: x and y of its corners in metres on the paper, y downward. Later ones lie over earlier ones. */
export interface Face { points: number[]; fill: string; shown: number; part: LittlePart; storey: number; room: string | null }

/** How the little house stands. Everything left out is as in a closed home at noon, seen from its front. */
export interface LittlePose {
  /** Radians from south toward east. */ azimuth?: number;
  /** For each storey, from the lowest, how far it and then the lid over it are lifted, and how much of them is there. */ parts?: readonly { lift: number; shown: number }[];
  /** Metres the outside walls on the south, east, north and west reach over their floor. */ walls?: readonly number[];
  /** What lies past `at` (metres) on an axis is gone, or with `flip` what lies before it. */ cut?: { axis: 'x' | 'y' | 'z'; at: number; flip: boolean } | null;
  /** Local solar time, and how much of the sky a gray deck covers. */ hour?: number; overcast?: number;
  /** The room picked out, and by how much. */ room?: string | null; focus?: number;
}

/** How steeply one looks down on it. */
const DOWN = 34 * Math.PI / 180, SIN = Math.sin(DOWN), COS = Math.cos(DOWN);
/** Metres: how thick walls and floors are drawn, and how high walls between rooms. */
const THICK = 0.24, SLAB = 0.26, LOW = 1;
/** Where a wall this high hides what is behind it. */
const WHOLE = 90;
type V3 = readonly [number, number, number];
const OUT: readonly V3[] = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]], UP: V3 = [0, 1, 0];

type Kind = 'slab' | 'room' | 'wall' | 'partition' | 'deck' | 'roof' | 'tree';
interface Item { kind: Kind; storey: number; lid: boolean; x0: number; z0: number; x1: number; z1: number; y0: number; y1: number; of: number }
const RANK: Record<Kind, number> = { slab: 0, room: 1, partition: 2, wall: 3, deck: 4, roof: 5, tree: 6 };

function itemsOf(house: LittlePlan): Item[] {
  const out: Item[] = house.storeys.flatMap((s, storey): Item[] => {
    // Walls end where the floor over them begins, or neither could be drawn first.
    const flat = (r: Span): Span => ({ x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 }), high = Math.min(s.ceiling, (house.storeys[s.next]?.floor ?? Infinity) - SLAB);
    return [
      ...s.area.map((r, of): Item => ({ kind: 'slab', storey, lid: false, ...flat(r), y0: s.floor - SLAB, y1: s.floor, of })),
      ...s.rooms.map((r, of): Item => ({ kind: 'room', storey, lid: false, ...flat(r), y0: s.floor, y1: s.floor + 0.01, of })),
      ...s.walls.map(({ side, at, from, to }, of): Item => ({ kind: 'wall', storey, lid: false, ...(side === SOUTH ? { x0: from, x1: to, z0: at - THICK, z1: at } : side === NORTH ? { x0: from, x1: to, z0: at, z1: at + THICK } : side === EAST ? { x0: at - THICK, x1: at, z0: from, z1: to } : { x0: at, x1: at + THICK, z0: from, z1: to }), y0: s.floor + 0.01, y1: high, of })),
      ...s.partitions.map(({ along, at, from, to }, of): Item => ({ kind: 'partition', storey, lid: false, ...(along === 'x' ? { x0: from, x1: to, z0: at - 0.08, z1: at + 0.08 } : { x0: at - 0.08, x1: at + 0.08, z0: from, z1: to }), y0: s.floor + 0.01, y1: high, of })),
      ...s.decks.map((r, of): Item => ({ kind: 'deck', storey, lid: true, ...flat(r), y0: s.ceiling, y1: s.ceiling + 0.18, of })),
      ...s.roofs.map((r, of): Item => ({ kind: 'roof', storey, lid: true, ...flat(r), y0: s.ceiling + 0.18, y1: Math.max(s.ceiling + 0.3, r.high), of })),
    ];
  });
  return [...out, ...house.trees.map((t, of): Item => ({ kind: 'tree', storey: 0, lid: false, x0: t.x - t.r, x1: t.x + t.r, z0: t.z - t.r, z1: t.z + t.r, y0: house.ground, y1: t.height, of }))];
}

const THIN: ReadonlySet<Kind> = new Set<Kind>(['slab', 'room', 'deck']);
/** Whether `b` has to be drawn after `a` for a viewer toward (dx, up, dz): 2 where it lies on it, 1 where it stands before it. */
function covers(b: Item, a: Item, dx: number, dz: number): 0 | 1 | 2 {
  const e = 0.02, over = b.y0 >= a.y1 - e;
  // A room around a corner is known by its whole span, so the smaller one lies on top.
  if (a.kind === 'room' && b.kind === 'room' && a.storey === b.storey) { const size = (r: Item): number => (r.x1 - r.x0) * (r.z1 - r.z0); return size(b) < size(a) && b.x0 < a.x1 && b.x1 > a.x0 && b.z0 < a.z1 && b.z1 > a.z0 ? 2 : 0; }
  // What is thin hides nothing that stands beside it.
  if (!over && (b.y1 <= a.y0 + e || (a.kind !== b.kind && THIN.has(b.kind)))) return 0;
  let beside = false;
  if (b.x0 >= a.x1 - e) { if (dx < 0) return 0; beside = true; } else if (b.x1 <= a.x0 + e) { if (dx > 0) return 0; beside = true; }
  if (b.z0 >= a.z1 - e) { if (dz < 0) return 0; beside = true; } else if (b.z1 <= a.z0 + e) { if (dz > 0) return 0; beside = true; }
  if (beside) return 1;
  if (over) return 2;
  // Walls that meet, and roofs that run into each other: what counts is the way on which neither lies within the other.
  const holds = (p0: number, p1: number, q0: number, q1: number): boolean => (p0 >= q0 - e && p1 <= q1 + e) || (q0 >= p0 - e && q1 <= p1 + e), x = holds(b.x0, b.x1, a.x0, a.x1), z = holds(b.z0, b.z1, a.z0, a.z1);
  const ahead = (x && !z ? 0 : (b.x0 + b.x1 - a.x0 - a.x1) * dx) + (z && !x ? 0 : (b.z0 + b.z1 - a.z0 - a.z1) * dz);
  return (Math.abs(ahead) > 1e-6 ? ahead > 0 : RANK[b.kind] > RANK[a.kind]) ? 1 : 0;
}

const sorted = new WeakMap<LittlePlan, Map<number, Item[]>>();
/** Everything there is to draw, what is farther away first. It is the same all over a quarter of the way around. */
function orderOf(house: LittlePlan, s: number, c: number): Item[] {
  const dx = s < 0 ? -1 : 1, dz = c < 0 ? -1 : 1, quarter = (dx < 0 ? 1 : 0) + (dz < 0 ? 2 : 0);
  let known = sorted.get(house);
  if (!known) sorted.set(house, known = new Map());
  let order = known.get(quarter);
  if (!order) {
    const items = itemsOf(house).sort((a, b) => a.storey - b.storey || RANK[a.kind] - RANK[b.kind] || (a.x0 - b.x0) * dx + (a.z0 - b.z0) * dz);
    // What each still waits for. Where things stand around each other in a ring one of them has to go first, but never a room before its floor.
    const waits = items.map((b) => items.map((a) => (a === b ? 0 : [0, 1, 1000][covers(b, a, dx, dz)]!))), cost = waits.map((row) => row.reduce((sum, w) => sum + w, 0));
    order = [];
    while (order.length < items.length) {
      const next = cost.indexOf(Math.min(...cost));
      order.push(items[next]!);
      cost[next] = Infinity;
      waits.forEach((row, i) => { cost[i]! -= row[next]!; });
    }
    known.set(quarter, order);
  }
  return order;
}

// ---- color ----

export type Rgb = readonly [number, number, number];
const hex = (color: string): Rgb => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) as unknown as Rgb;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: Rgb): string => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const TONES = {
  wall: hex('#f7f2e8'), inside: hex('#fffdf8'), cap: hex('#ffffff'), partition: hex('#fbf6ec'), slab: hex('#e9dfcb'), deck: hex('#dfe4dc'), roof: hex('#2b7f7c'), eave: hex('#f4efe4'), door: hex('#d8461a'),
  grass: hex('#b7d2ac'), soil: hex('#b99f7d'), path: hex('#ece6d8'), water: hex('#86cdd3'), leaf: hex('#5d9a72'), trunk: hex('#8a6a4c'), glass: hex('#a9cdd6'), ink: hex('#0a222e'), post: hex('#c9bda6'),
} as const;
/** Floors by what a room is for. */
const FLOORS: readonly [RegExp, Rgb][] = [[/bath|powder|shower|sauna|spa|toilet|\bwc\b|laundry|utility|pool/i, hex('#bfe0de')], [/kitchen|pantry|scullery|bar\b|dining/i, hex('#f1ddae')], [/bed|suite|nursery|kid|sleep|guest/i, hex('#f0cfc0')], [/garage|carport|storage|closet|plant|mechanical|yard/i, hex('#cfd4d2')], [/study|office|library|studio|workshop|lab\b|meeting|desk/i, hex('#cdd9ef')], [/./, hex('#e9cf9f')]];
const floorOf = (name: string): Rgb => FLOORS.find(([is]) => is.test(name))![1];

/** The sky over the little house: its colors at the top and at the horizon, by the height of the sun in degrees. */
const SKIES: readonly [number, Rgb, Rgb][] = [[-24, hex('#0c1833'), hex('#22365f')], [-9, hex('#1c3767'), hex('#7d7aa6')], [-4, hex('#3b6194'), hex('#eda98c')], [1, hex('#6f9fc4'), hex('#ffc490')], [8, hex('#7db4d6'), hex('#ffe3ba')], [20, hex('#82bfe2'), hex('#def0f3')], [60, hex('#74b8e2'), hex('#d5edf6')]];
export interface LittleSky { top: string; horizon: string; /** 0 by day, 1 at night. */ night: number; /** How much the lamps in its windows count. */ lamps: number; /** Unit vector to the sun, and its height in degrees. */ sun: readonly [number, number, number]; height: number }
interface Light extends LittleSky { ambient: Rgb; beam: Rgb }
export function skyAt(hour: number, overcast = 0): LittleSky { return lightAt(hour, overcast); }
function lightAt(hour: number, overcast: number): Light {
  const { direction, elevation } = sunAt(hour), height = elevation * 180 / Math.PI, i = Math.max(1, SKIES.findIndex(([at]) => at >= height)), [a, topA, lowA] = SKIES[i - 1]!, [b, topB, lowB] = SKIES[i]!, t = Math.min(1, Math.max(0, (height - a) / (b - a)));
  const day = smooth(-10, 14, height), low = smooth(26, 2, height), gray = overcast * (0.35 + 0.65 * day);
  const ambient = mix(mix([0.33, 0.42, 0.66], [0.8, 0.86, 0.94], day), [0.9, 0.93, 0.95], gray * 0.8), strength = smooth(-1, 9, height) * (1 - gray) * 0.34;
  return {
    top: css(mix(mix(topA, topB, t), hex('#b9c6cc'), gray)), horizon: css(mix(mix(lowA, lowB, t), hex('#e2e8e8'), gray)), night: 1 - day, lamps: smooth(9, -4, height), sun: direction, height,
    ambient: [ambient[0], ambient[1], ambient[2]], beam: [strength * (1 + 0.5 * low), strength * (0.86 + 0.02 * low), strength * (0.62 - 0.4 * low)],
  };
}

// ---- faces ----

const clip = (points: readonly V3[], far: (p: V3) => number): V3[] => points.flatMap((p, i): V3[] => {
  const q = points[(i + 1) % points.length]!, a = far(p), b = far(q), t = a / (a - b);
  return [...(a >= 0 ? [p] : []), ...(a >= 0 !== b >= 0 ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t] as const] : [])];
});

/** Where a point of the home lands on the paper. */
export function placeOf({ lot, ground }: LittlePlan, azimuth: number, [x, y, z]: V3): [number, number] {
  const s = Math.sin(azimuth), c = Math.cos(azimuth), mx = x - (lot.x0 + lot.x1) / 2, mz = z - (lot.z0 + lot.z1) / 2;
  return [mx * c - mz * s, (mx * s + mz * c) * SIN - (y - ground) * COS];
}

/** The little house as flat faces, back to front. */
export function littleFaces(house: LittlePlan, pose: LittlePose = {}): Face[] {
  const { storeys, lot, ground } = house, { azimuth = house.front, cut = null, hour = 10.2, overcast = 0, room = null, focus = 0 } = pose, light = lightAt(hour, overcast);
  const s = Math.sin(azimuth), c = Math.cos(azimuth), mx = (lot.x0 + lot.x1) / 2, mz = (lot.z0 + lot.z1) / 2, faces: Face[] = [], part = (storey: number, lid: boolean) => pose.parts?.[storey * 2 + (lid ? 1 : 0)] ?? { lift: 0, shown: 1 };
  const near = (x: number, z: number): boolean => x * s + z * c > 0;
  /** What a surface facing `n` looks like in this light. */
  const lit = (base: Rgb, n: V3, glow = 0): string => {
    const [sx, sy, sz] = light.sun, facing = Math.max(0, n[0] * sx + n[1] * sy + n[2] * sz), shade = 0.86 + 0.14 * n[1], out = [0, 1, 2].map((k) => base[k]! * (light.ambient[k]! * shade + light.beam[k]! * facing * 1.15)) as unknown as Rgb;
    return css(glow > 0 ? mix(out, [255, 199, 116], glow) : out);
  };
  let now = { lift: 0, shown: 1, part: 'ground' as LittlePart, storey: -1, room: null as string | null, cuts: false };
  const keep = cut && ((p: V3): number => { const at = p[cut.axis === 'x' ? 0 : cut.axis === 'y' ? 1 : 2]!; return cut.flip ? at - cut.at : cut.at - at; });
  const paper = (points: readonly V3[]): number[] => points.flatMap(([x, y, z]) => [(x - mx) * c - (z - mz) * s, ((x - mx) * s + (z - mz) * c) * SIN - (y + now.lift - ground) * COS]);
  const draw = (points: readonly V3[], fill: string, shown = 1): void => {
    const left = keep && now.cuts ? clip(points, keep) : points;
    if (left.length > 2) faces.push({ points: paper(left), fill, shown: now.shown * shown, part: now.part, storey: now.storey, room: now.room });
  };
  /** The sides of a box that can be seen. */
  const box = (r: Span, y0: number, y1: number, side: Rgb, top: Rgb | null = side): void => {
    const x = near(1, 0) ? r.x1 : r.x0, z = near(0, 1) ? r.z1 : r.z0;
    draw([[r.x0, y0, z], [r.x1, y0, z], [r.x1, y1, z], [r.x0, y1, z]], lit(side, near(0, 1) ? OUT[SOUTH]! : OUT[NORTH]!));
    draw([[x, y0, r.z0], [x, y0, r.z1], [x, y1, r.z1], [x, y1, r.z0]], lit(side, near(1, 0) ? OUT[EAST]! : OUT[WEST]!));
    if (top) draw([[r.x0, y1, r.z0], [r.x1, y1, r.z0], [r.x1, y1, r.z1], [r.x0, y1, r.z1]], lit(top, UP));
  };
  const level = (r: Span, y: number, fill: string): void => draw([[r.x0, y, r.z0], [r.x1, y, r.z0], [r.x1, y, r.z1], [r.x0, y, r.z1]], fill);
  const heightOf = (side: number): number => Math.min(WHOLE, pose.walls?.[side] ?? WHOLE);

  // The ground, water, the way to the door and the shadow.
  box(lot, ground - 0.9, ground - 0.35, TONES.soil, null);
  box(lot, ground - 0.35, ground, TONES.grass);
  for (const w of house.waters) draw(w.map(([x, z]): V3 => [x, ground, z]), lit(TONES.water, UP));
  const { door } = house;
  if (door && storeys[door.storey]!.floor < ground + 1.6) {
    const end = door.side === SOUTH ? lot.z1 : door.side === NORTH ? lot.z0 : door.side === EAST ? lot.x1 : lot.x0, x = door.side === SOUTH || door.side === NORTH;
    level(x ? { x0: door.along - 0.7, x1: door.along + 0.7, z0: Math.min(door.at, end), z1: Math.max(door.at, end) } : { z0: door.along - 0.7, z1: door.along + 0.7, x0: Math.min(door.at, end), x1: Math.max(door.at, end) }, ground, lit(TONES.path, UP));
  }
  shadows(house, pose, light).forEach((points) => faces.push({ points: paper(points.map(([x, z]): V3 => [x, ground, z])), fill: css(mix([16, 42, 54], [10, 22, 50], light.night)), shown: 0.22 * (1 - overcast * 0.7) * smooth(-2, 6, light.height), part: 'ground', storey: -1, room: null }));
  // What carries a home that stands clear of the ground.
  const lowest = storeys[0]!;
  if (lowest.floor - SLAB > ground + 0.02) for (const r of lowest.area) {
    now = { ...now, lift: 0, part: 'storey', storey: 0 };
    if (lowest.floor < ground + 1.2) box(r, ground, lowest.floor - SLAB, TONES.post, null);
    else for (const x of [r.x0 + 0.2, (r.x0 + r.x1) / 2, r.x1 - 0.5]) for (const z of [r.z0 + 0.2, r.z1 - 0.5]) box({ x0: x, z0: z, x1: x + 0.3, z1: z + 0.3 }, ground, lowest.floor - SLAB, TONES.post, null);
  }

  /** Whether one can see into a storey at all. */
  const open = storeys.map((own, i) => { const lid = part(i, true); return cut !== null || lid.shown < 0.99 || lid.lift - part(i, false).lift > 0.02 || [0, 1, 2, 3].some((k) => heightOf(k) < WHOLE) || (storeys[own.next] !== undefined && (part(own.next, false).lift - part(i, false).lift > 0.02 || part(own.next, false).shown < 0.99)); });
  const back = orderOf(house, s, c), trees: Item[] = [];
  for (const item of back) {
    const { kind, storey, lid, of } = item, piece = part(storey, lid), own = storeys[storey]!;
    if (kind === 'tree') { if (near(item.x0 - mx, item.z0 - mz)) { trees.push(item); continue; } tree(item); continue; }
    if (piece.shown < 0.01 || (!open[storey] && (kind === 'room' || kind === 'partition'))) continue;
    now = { lift: piece.lift, shown: piece.shown, part: lid ? 'roof' : 'storey', storey, room: null, cuts: true };
    if (kind === 'slab') box(item, item.y0, item.y1, TONES.slab);
    else if (kind === 'deck') box(item, item.y0 - 0.02, item.y1, TONES.eave, TONES.deck);
    else if (kind === 'room') {
      const r = own.rooms[of]!, plain = own.empty || r.other === true, chosen = room !== null && r.id === room, base = plain ? TONES.slab : floorOf(r.name), dim = room === null ? 0 : focus * (chosen ? 0 : 0.42);
      if (!plain) now.room = r.id;
      level({ x0: r.x0 + 0.1, z0: r.z0 + 0.1, x1: r.x1 - 0.1, z1: r.z1 - 0.1 }, own.floor + 0.01, lit(mix(base, [120, 136, 140], dim), UP, Math.max(chosen ? focus * 0.75 : 0, light.lamps * (chosen || room === null ? 0.5 : 0.5 - 0.4 * focus))));
    } else if (kind === 'partition') box(item, own.floor, own.floor + (cut?.axis === 'y' ? Math.max(0.1, own.ceiling - own.floor) : LOW), TONES.partition, TONES.cap);
    else if (kind === 'wall') wall(own.walls[of]!, item, own);
    else roof(own.roofs[of]!, own);
  }
  if (cut) section();
  // A foreground crown can cover an entire room when the lid is lifted.
  // Fade just the trees over a room's centre, below the picking threshold.
  if (trees.length) {
    const centres = storeys.flatMap(({ rooms, floor }, i) => {
      const { lift, shown } = part(i, false);
      if (!open[i] || shown <= 0.3) return [];
      return rooms.filter(r => !r.other).map(r => placeOf(house, azimuth, [(r.x0 + r.x1) / 2, floor + lift, (r.z0 + r.z1) / 2]));
    });
    for (const item of trees) {
      const first = faces.length;
      tree(item);
      const crown = faces.slice(first);
      if (centres.some(([x, y]) => faceAt(crown, x, y))) for (const face of crown) face.shown = 0.15;
    }
  }
  return faces;

  function wall(w: LittleWall, item: Item, own: LittleStorey): void {
    const n = OUT[w.side]!, facing = near(n[0], n[2]), x = n[0] === 0, tall = Math.min(own.ceiling - own.floor, heightOf(w.side)), full = tall >= own.ceiling - own.floor - 0.01;
    if (!facing && !open[item.storey]) return;
    const y = own.floor, line = facing ? w.at : w.at - (x ? n[2] : n[0]) * THICK, way: V3 = facing ? n : [-n[0], 0, -n[2]], at = (along: number, up: number): V3 => (x ? [along, y + up, line] : [line, y + up, along]);
    // Its end, its long side and its top.
    const end = x ? (near(1, 0) ? w.to : w.from) : near(0, 1) ? w.to : w.from, a = x ? item.z0 : item.x0, b = x ? item.z1 : item.x1;
    draw((x ? [[end, y, a], [end, y, b], [end, y + tall, b], [end, y + tall, a]] : [[a, y, end], [b, y, end], [b, y + tall, end], [a, y + tall, end]]) as V3[], lit(TONES.wall, x ? (near(1, 0) ? OUT[EAST]! : OUT[WEST]!) : near(0, 1) ? OUT[SOUTH]! : OUT[NORTH]!));
    draw([at(w.from, 0), at(w.to, 0), at(w.to, tall), at(w.from, tall)], lit(facing ? TONES.wall : TONES.inside, way, facing ? 0 : light.lamps * 0.32));
    for (const [p, q, low, high] of w.panes) if (low < tall - 0.05) draw([at(p, low), at(q, low), at(q, Math.min(high, tall)), at(p, Math.min(high, tall))], lit(TONES.glass, way, light.lamps * 0.95));
    if (door && door.storey === item.storey && door.side === w.side && door.at === w.at && door.along > w.from && door.along < w.to) {
      const high = Math.min(2.3, tall);
      if (high > 0.4) { now.part = 'door'; draw([at(door.along - 0.62, 0), at(door.along + 0.62, 0), at(door.along + 0.62, high), at(door.along - 0.62, high)], lit(TONES.door, way, light.lamps * 0.15)); now.part = 'storey'; }
    }
    if (!full || open[item.storey]) level({ x0: item.x0, z0: item.z0, x1: item.x1, z1: item.z1 }, y + tall, lit(TONES.cap, UP));
  }

  function roof(r: LittleRoof, own: LittleStorey): void {
    const { x0, z0, x1, z1, high, shape } = r, low = Math.max(r.low, own.ceiling - 0.5), midX = (x0 + x1) / 2, midZ = (z0 + z1) / 2, wide = x1 - x0, deep = z1 - z0, rim = 0.24;
    if (shape === 'flat') { const top = Math.max(high, own.ceiling + 0.26); box(r, top - 0.42, top, TONES.eave, TONES.roof); return; }
    const visible = (n: V3): boolean => (n[0] * s + n[2] * c) * COS + n[1] * SIN > 0.01, corner = (x: number, z: number, y: number): V3 => [x, y, z];
    const slope = (points: V3[], run: number, side: number): void => {
      const rise = high - low, length = Math.hypot(run, rise), [ox, , oz] = OUT[side]!, n: V3 = [ox * rise / length, run / length, oz * rise / length];
      if (visible(n)) draw(points, lit(TONES.roof, n));
    };
    /** The board along an edge of the roof, and what closes it above: nothing, a gable or the wall of a lean-to. */
    const edge = (side: number, over: V3[] = []): void => {
      const [ox, , oz] = OUT[side]!;
      if (!near(ox, oz)) return;
      const x = ox === 0, line = x ? (oz > 0 ? z1 : z0) : ox > 0 ? x1 : x0, [p, q] = x ? [x0, x1] : [z0, z1], at = (along: number, y: number): V3 => (x ? [along, y, line] : [line, y, along]);
      if (over.length > 0) draw(over, lit(TONES.wall, OUT[side]!));
      else draw([at(p!, low - rim), at(q!, low - rim), at(q!, low), at(p!, low)], lit(TONES.eave, OUT[side]!));
    };
    if (shape === 'x' || shape === 'z') {
      const x = shape === 'x', run = (x ? deep : wide) / 2;
      slope(x ? [corner(x0, z0, low), corner(x1, z0, low), corner(x1, midZ, high), corner(x0, midZ, high)] : [corner(x0, z0, low), corner(x0, z1, low), corner(midX, z1, high), corner(midX, z0, high)], run, x ? NORTH : WEST);
      edge(x ? EAST : SOUTH, x ? [corner(x1, z0, low - rim), corner(x1, z1, low - rim), corner(x1, z1, low), corner(x1, midZ, high), corner(x1, z0, low)] : [corner(x0, z1, low - rim), corner(x1, z1, low - rim), corner(x1, z1, low), corner(midX, z1, high), corner(x0, z1, low)]);
      edge(x ? WEST : NORTH, x ? [corner(x0, z0, low - rim), corner(x0, z1, low - rim), corner(x0, z1, low), corner(x0, midZ, high), corner(x0, z0, low)] : [corner(x0, z0, low - rim), corner(x1, z0, low - rim), corner(x1, z0, low), corner(midX, z0, high), corner(x0, z0, low)]);
      slope(x ? [corner(x0, z1, low), corner(x1, z1, low), corner(x1, midZ, high), corner(x0, midZ, high)] : [corner(x1, z0, low), corner(x1, z1, low), corner(midX, z1, high), corner(midX, z0, high)], run, x ? SOUTH : EAST);
      edge(x ? SOUTH : EAST); edge(x ? NORTH : WEST);
    } else if (shape === 'hip') {
      const run = Math.min(wide, deep) / 2, a = corner(x0 + run, z0 + run, high), b = corner(x1 - run, z1 - run, high);
      // Its ridge runs from a to b along the longer way.
      const nw = corner(x0, z0, low), ne = corner(x1, z0, low), se = corner(x1, z1, low), sw = corner(x0, z1, low), all: V3[][] = wide >= deep ? [[sw, se, b, a], [ne, se, b], [nw, ne, b, a], [nw, sw, a]] : [[sw, se, b], [ne, se, b, a], [nw, ne, a], [nw, sw, b, a]];
      for (const side of [0, 1, 2, 3].sort((p, q) => (OUT[p]![0] * s + OUT[p]![2] * c) - (OUT[q]![0] * s + OUT[q]![2] * c))) slope(all[side]!, run, side);
      for (const side of [0, 1, 2, 3]) edge(side);
    } else {
      const to = ['south', 'east', 'north', 'west'].indexOf(shape), x = to === EAST || to === WEST, y = (px: number, pz: number): number => { const t = to === SOUTH ? (z1 - pz) / deep : to === NORTH ? (pz - z0) / deep : to === EAST ? (x1 - px) / wide : (px - x0) / wide; return low + (high - low) * t; };
      const up = (px: number, pz: number): V3 => [px, y(px, pz), pz], foot = (px: number, pz: number): V3 => [px, low - rim, pz];
      const sides: V3[][] = [[foot(x0, z1), foot(x1, z1), up(x1, z1), up(x0, z1)], [foot(x1, z0), foot(x1, z1), up(x1, z1), up(x1, z0)], [foot(x0, z0), foot(x1, z0), up(x1, z0), up(x0, z0)], [foot(x0, z0), foot(x0, z1), up(x0, z1), up(x0, z0)]];
      slope([up(x0, z0), up(x1, z0), up(x1, z1), up(x0, z1)], x ? wide : deep, to);
      sides.forEach((points, side) => edge(side, side === to ? [] : points));
    }
  }

  function tree({ of }: Item): void {
    const t = house.trees[of]!, foot: V3 = [t.x, ground, t.z];
    now = { lift: 0, shown: 1, part: 'tree', storey: -1, room: null, cuts: false };
    const [x, y] = paper([foot]) as [number, number], [sx, , sz] = light.sun, side = sx * c - sz * s, dark = lit(TONES.leaf, OUT[NORTH]!), bright = lit(TONES.leaf, UP), high = y - t.height * COS, middle = high + t.r * 1.1;
    const add = (points: number[], fill: string): void => { faces.push({ points, fill, shown: 1, part: 'tree', storey: -1, room: null }); };
    const crown = (dx: number, dy: number, rx: number, ry: number, fill: string): void => add(Array.from({ length: 14 }, (_, k) => [x + dx + Math.cos(k / 7 * Math.PI) * rx, middle + dy + Math.sin(k / 7 * Math.PI) * ry]).flat(), fill);
    add([x - 0.12, y, x + 0.12, y, x + 0.12, middle, x - 0.12, middle], lit(TONES.trunk, OUT[SOUTH]!));
    if (t.shape === 'cone') { add([x - t.r, y - 0.7, x, y - 0.35, x + t.r, y - 0.7, x, high], dark); add(side > 0 ? [x, y - 0.35, x + t.r, y - 0.7, x, high] : [x, y - 0.35, x - t.r, y - 0.7, x, high], bright); return; }
    if (t.shape === 'palm') { for (const [k, fill] of [[-1, side > 0 ? dark : bright], [1, side > 0 ? bright : dark]] as const) { add([x, high + 0.5, x + k * 0.9, high, x + k * 1.6, high + 0.9, x + k * 0.8, high + 0.5], fill); add([x, high + 0.5, x + k * 0.5, high - 0.4, x + k * 1.2, high - 0.2, x + k * 0.6, high + 0.2], fill); } return; }
    crown(0, 0, t.r, t.r * 1.1, dark);
    crown(side * t.r * 0.18, -t.r * 0.22, t.r * 0.74, t.r * 0.78, bright);
  }

  /** The cut itself, in solid ink, when it is turned to the viewer. */
  function section(): void {
    const { axis, at, flip } = cut!, ink = css(TONES.ink);
    now = { lift: 0, shown: 1, part: 'cut', storey: -1, room: null, cuts: false };
    if (axis === 'y') { if (!flip) for (const [i, own] of storeys.entries()) if (at > own.floor && at < own.ceiling) { now.storey = i; for (const item of back) if (item.storey === i && (item.kind === 'wall' || item.kind === 'partition')) level(item, at, ink); } return; }
    const x = axis === 'x';
    if (!(x ? near(flip ? -1 : 1, 0) : near(0, flip ? -1 : 1))) return;
    const solid = (from: number, to: number, y0: number, y1: number): void => draw(x ? [[at, y0, from], [at, y0, to], [at, y1, to], [at, y1, from]] : [[from, y0, at], [to, y0, at], [to, y1, at], [from, y1, at]], ink);
    storeys.forEach((own, i) => {
      now.storey = i;
      const across = (r: Span): Pair[] => (x ? (at > r.x0 && at < r.x1 ? [[r.z0, r.z1]] : []) : at > r.z0 && at < r.z1 ? [[r.x0, r.x1]] : []);
      for (const [from, to] of joined(own.area.flatMap(across))) { solid(from, to, own.floor - SLAB, own.floor); solid(from, from + THICK, own.floor, own.ceiling); solid(to - THICK, to, own.floor, own.ceiling); solid(from, to, own.ceiling - 0.02, own.ceiling + 0.2); }
      for (const p of own.partitions) if ((p.along === 'x') === x && at > p.from && at < p.to) solid(p.at - 0.09, p.at + 0.09, own.floor, own.ceiling);
      for (const r of own.roofs) for (const [from, to] of across(r)) {
        const u = x ? (at - r.x0) / (r.x1 - r.x0) : (at - r.z0) / (r.z1 - r.z0), steps = 8, y = (v: number): number => roofHeight(r, own, x ? u : v, x ? v : u), line = Array.from({ length: steps + 1 }, (_, k) => k / steps);
        const top = line.map((v): V3 => { const along = from + (to - from) * v; return x ? [at, y(v), along] : [along, y(v), at]; });
        draw([...top, ...top.map(([px, py, pz]): V3 => [px, py - 0.3, pz]).reverse()], ink);
      }
    });
  }
}

/** Height of a roof at a share of its width and depth. */
function roofHeight({ x0, z0, x1, z1, low, high, shape }: LittleRoof, { ceiling }: LittleStorey, u: number, v: number): number {
  const base = Math.max(low, ceiling - 0.5), wide = x1 - x0, deep = z1 - z0;
  if (shape === 'flat') return Math.max(high, ceiling + 0.26);
  const t = shape === 'x' ? 1 - Math.abs(2 * v - 1) : shape === 'z' ? 1 - Math.abs(2 * u - 1) : shape === 'south' ? 1 - v : shape === 'north' ? v : shape === 'east' ? 1 - u : shape === 'west' ? u : Math.min(1, Math.min(u * wide, (1 - u) * wide, v * deep, (1 - v) * deep) / (Math.min(wide, deep) / 2));
  return base + (high - base) * t;
}

/** The shadows on the ground of everything that stands in its place. */
function shadows({ storeys, lot, ground, trees }: LittlePlan, { parts, cut }: LittlePose, { sun, height }: Light): [number, number][][] {
  if (height < -2) return [];
  const down = Math.max(sun[1], 0.24), dx = -sun[0] / down, dz = -sun[2] / down, out: [number, number][][] = [], cast = (r: Span, y0: number, y1: number): void => {
    const corners: [number, number][] = [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]], a = y0 - ground, b = y1 - ground;
    out.push(trim(hull([...corners.map(([x, z]): [number, number] => [x + dx * a, z + dz * a]), ...corners.map(([x, z]): [number, number] => [x + dx * b, z + dz * b])]), lot));
  };
  storeys.forEach((s, i) => {
    const own = parts?.[i * 2], lid = parts?.[i * 2 + 1], half = (r: Span): Span => (!cut || cut.axis === 'y' ? r : cut.axis === 'x' ? (cut.flip ? { ...r, x0: Math.max(r.x0, cut.at) } : { ...r, x1: Math.min(r.x1, cut.at) }) : cut.flip ? { ...r, z0: Math.max(r.z0, cut.at) } : { ...r, z1: Math.min(r.z1, cut.at) });
    if ((own?.shown ?? 1) > 0.5) for (const r of s.area.map(half)) if (r.x1 > r.x0 && r.z1 > r.z0) cast(r, s.floor + (own?.lift ?? 0), s.ceiling + (own?.lift ?? 0));
    if ((lid?.shown ?? 1) > 0.5) for (const r of s.roofs) { const h = half(r); if (h.x1 > h.x0 && h.z1 > h.z0) cast(h, r.low + (lid?.lift ?? 0), r.low + (r.high - r.low) * 0.6 + (lid?.lift ?? 0)); }
  });
  for (const t of trees) cast({ x0: t.x - t.r * 0.8, x1: t.x + t.r * 0.8, z0: t.z - t.r * 0.8, z1: t.z + t.r * 0.8 }, ground + Math.max(0, t.height - t.r * 2), t.height);
  return out.filter((p) => p.length > 2);
}

/** The outline around some points, always turning the same way. */
function hull(points: [number, number][]): [number, number][] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o: Pair, a: Pair, b: Pair): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: [number, number][]): [number, number][] => { const out: [number, number][] = []; for (const q of list) { while (out.length > 1 && turn(out.at(-2)!, out.at(-1)!, q) <= 0) out.pop(); out.push(q); } out.pop(); return out; };
  return [...half(p), ...half(p.reverse())];
}

// ---- as a picture ----

/** The face at a place on the paper, the topmost one. */
export function faceAt(faces: readonly Face[], x: number, y: number): Face | null {
  for (let i = faces.length - 1; i >= 0; i--) {
    const { points: p, shown } = faces[i]!;
    let within = false;
    for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) if (p[a + 1]! > y !== p[b + 1]! > y && x < (p[b]! - p[a]!) * (y - p[a + 1]!) / (p[b + 1]! - p[a + 1]!) + p[a]!) within = !within;
    if (within && shown > 0.3) return faces[i]!;
  }
  return null;
}
/** Metres at which a cut stands that lies a share of the way through the home. */
export function cutAt({ lot, storeys, top }: LittlePlan, axis: 'x' | 'y' | 'z', share: number): number {
  const rim = YARD - 0.3, [from, to] = axis === 'x' ? [lot.x0 + rim, lot.x1 - rim] : axis === 'z' ? [lot.z0 + rim, lot.z1 - rim] : [storeys[0]!.floor, top];
  return from + (to - from) * share;
}
/** Metres on paper around the middle of its ground: to the sides whichever way it is turned, down, and up to a height over the ground. */
export function reachOf({ lot, ground }: LittlePlan, top: number): { side: number; up: number; down: number } {
  const side = Math.hypot(lot.x1 - lot.x0, lot.z1 - lot.z0) / 2, home = Math.hypot(lot.x1 - lot.x0 - 2 * YARD, lot.z1 - lot.z0 - 2 * YARD) / 2;
  return { side, down: side * SIN + 0.9 * COS, up: Math.max(side * SIN, (top - ground) * COS + home * SIN) };
}

/** The room a drawing takes on paper: left, top, right and bottom in metres. */
export function extent(faces: readonly Face[]): [number, number, number, number] {
  const out: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { points } of faces) for (let i = 0; i < points.length; i += 2) { out[0] = Math.min(out[0], points[i]!); out[2] = Math.max(out[2], points[i]!); out[1] = Math.min(out[1], points[i + 1]!); out[3] = Math.max(out[3], points[i + 1]!); }
  return out;
}

/** The little house as an SVG picture. It says nothing by itself: what it shows belongs in the text beside it. */
export function littleHouse(house: LittlePlan, pose: LittlePose = {}, { title = '' }: { title?: string } = {}): string {
  const faces = littleFaces(house, pose), [x0, y0, x1, y1] = extent(faces), k = 10, n = (v: number): string => String(Math.round(v * k));
  let out = '', last = '', path = '';
  const flush = (): void => { if (path) out += `<path d="${path}"${last}/>`; path = ''; };
  for (const { points, fill, shown } of faces) {
    const look = ` fill="${fill}"${shown < 1 ? ` opacity="${Math.round(shown * 100) / 100}"` : ` stroke="${fill}"`}`;
    if (look !== last) { flush(); last = look; }
    for (let i = 0; i < points.length; i += 2) path += `${i === 0 ? 'M' : 'L'}${n(points[i]! - x0)} ${n(points[i + 1]! - y0)}`;
    path += 'z';
  }
  flush();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(x1 - x0)} ${n(y1 - y0)}"${title ? ` role="img" aria-label="${title.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`)}"` : ' aria-hidden="true"'}><g stroke-width="1" stroke-linejoin="round">${out}</g></svg>`;
}
