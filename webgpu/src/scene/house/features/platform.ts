import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import type { Rect, Side } from '../../schema/HomeSpec';
import type { House } from '../context';
import { SLAB, WALL_OUT } from '../metric';
import { cuts, level as flat, trace, without } from '../shell/regions';
import { acrossOf } from '../stairs/edges';
import { blend, lightnessOf, woodFinish } from '../surfaces';
import { FACING, OUTWARD, perimeter, wallTop } from '../walls';

export interface Edge { side: Side; line: number; from: number; to: number }
/** How a floor in the open is made: boards on joists, a cast slab, or tiles and paving on one. */
export interface Deck { kind: 'boards' | 'slab' | 'tiles'; top: Surface; /** Its rim. */ edge: Surface; /** What carries it down to the ground. */ base: Surface }

const warmth = (hex: string): number => { const n = Number.parseInt(hex.slice(1), 16); return ((n >> 16) - (n & 255)) / 255; };
export function deckOf(house: House, color: string | undefined, porch: boolean): Deck {
  const { style: { key } } = house.palette, own = color ?? (key === 'modern' || key === 'industrial' || key === 'mediterranean' ? '#b9b2a4' : '#8a6a4a'), warm = warmth(own), light = lightnessOf(own);
  const masonry: Surface = { finish: house.palette.cladding === 'brick' ? 'brick' : house.palette.cladding === 'stone' ? 'stoneWall' : 'stucco', color: house.palette.cladding === 'brick' || house.palette.cladding === 'stone' ? undefined : blend(house.palette.wall, '#8d877c', 0.25) };
  if (warm > 0.3 && light > 0.36 && key === 'mediterranean') return { kind: 'tiles', top: { finish: 'terracotta', color: own }, edge: { finish: 'clay', color: blend(own, '#5a2f1e', 0.2) }, base: masonry };
  if (light < 0.62 && (warm > 0.09 || (porch && warm < -0.02))) { const painted = warm < 0; return { kind: 'boards', top: { finish: 'decking', color: own }, edge: painted ? { finish: 'paintedWood', color: own } : { finish: woodFinish(own), color: own }, base: painted ? { finish: 'paintedWood', color: '#e6e8e6' } : { finish: woodFinish(blend(own, '#1c1611', 0.35)), color: blend(own, '#1c1611', 0.35) } }; }
  if (warm > 0.055) return { kind: 'tiles', top: { finish: warm > 0.12 ? 'travertinePaver' : 'pavers', color: own }, edge: { finish: 'honedStone', color: blend(own, '#efeae0', 0.2) }, base: masonry };
  return { kind: 'slab', top: { finish: 'concrete', color: own }, edge: { finish: 'concrete', color: blend(own, '#efece6', 0.1) }, base: { finish: 'concrete', color: blend(own, '#6d6a64', 0.25) } };
}

/** The outside of every storey's walls that stand beside a height, in plan. */
export const wallsAt = (house: House, y: number): Rect[] => house.levels.flatMap((l) => l.spec.footprint.filter((r) => l.floor < y + 0.4 && wallTop(l, r) > y + 0.4).map((r) => ({ x: r.x - WALL_OUT, z: r.z - WALL_OUT, w: r.w + 2 * WALL_OUT, d: r.d + 2 * WALL_OUT })));
const holds = (rects: readonly Rect[], x: number, z: number): boolean => rects.some((r) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d);

/** What walls leave of an area, and the edges of that with nothing against them. */
export function clearOf(house: House, rects: readonly Rect[], y: number): { rects: Rect[]; edges: Edge[] } {
  const walls = wallsAt(house, y), left = rects.flatMap((r) => without(r, walls)).filter((r) => r.w > 0.05 && r.d > 0.05), edges: Edge[] = [];
  for (const e of left.length > 0 ? perimeter(left) : []) {
    const o = OUTWARD[e.side], along = acrossOf(e.side), free = (t: number): boolean => !holds(walls, along ? t : e.line + o[0] * 0.03, along ? e.line + o[2] * 0.03 : t);
    let start: number | null = null;
    const stops = cuts([e.from, e.to, ...walls.flatMap((w) => (along ? [w.x, w.x + w.w] : [w.z, w.z + w.d]))], e.from, e.to);
    for (let i = 0; i + 1 <= stops.length; i++) {
      const next = stops[i + 1], open = next !== undefined && free((stops[i]! + next) / 2);
      if (open) start ??= stops[i]!; else { if (start !== null && stops[i]! - start > 0.04) edges.push({ ...e, from: start, to: stops[i]! }); start = null; }
    }
  }
  return { rects: left, edges };
}

/** Edges end to end as lines with the open side on the right of travel. */
export function chains(edges: readonly Edge[]): { points: Vec2[]; closed: boolean }[] {
  const left = edges.map((e): [Vec2, Vec2] => { const p: Vec2 = acrossOf(e.side) ? [e.from, e.line] : [e.line, e.from], q: Vec2 = acrossOf(e.side) ? [e.to, e.line] : [e.line, e.to]; return e.side === 'S' || e.side === 'W' ? [p, q] : [q, p]; });
  const same = (p: Vec2, q: Vec2): boolean => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 2e-3, out: { points: Vec2[]; closed: boolean }[] = [];
  while (left.length > 0) {
    const points = [...left.shift()!];
    for (let grown = true; grown;) {
      grown = false;
      const after = left.findIndex(([p]) => same(p, points[points.length - 1]!));
      if (after >= 0) { points.push(left.splice(after, 1)[0]![1]); grown = true; continue; }
      const before = left.findIndex(([, q]) => same(q, points[0]!));
      if (before >= 0) { points.unshift(left.splice(before, 1)[0]![0]); grown = true; }
    }
    const closed = points.length > 3 && same(points[0]!, points[points.length - 1]!);
    out.push({ points: closed ? points.slice(0, -1) : points, closed });
  }
  return out;
}
/** A section run along edges, mitred at their corners: x out of the edge, y up from `y`. List it clockwise. */
export function trim(b: MeshBuilder, brush: Brush, edges: readonly Edge[], y: number, profile: readonly Vec2[], occlude = false): void {
  for (const { points, closed } of chains(edges)) b.sweep(brush, profile, points.map(([x, z]): Vec3 => [x, y, z]), { closed, occlude });
}

export interface PlatformOptions {
  /** Height it reaches down to; with `hangs` it is carried by the house and only as thick as its floor. */ base: number; hangs?: boolean; /** Boards run north to south. */ upright: boolean; /** It lies on a roof. */ laid?: boolean; soffit?: Surface | undefined;
}
/** A floor in the open, its rim and what is under it. */
export function buildPlatform(house: House, rects: readonly Rect[], edges: readonly Edge[], y: number, deck: Deck, { base, hangs = false, upright, laid = false, soffit }: PlatformOptions): number {
  const { b } = house, xs = cuts(rects.flatMap((r) => [r.x, r.x + r.w])), zs = cuts(rects.flatMap((r) => [r.z, r.z + r.d])), shapes = trace(xs, zs, (x, z) => holds(rects, x, z)), cx = rects.reduce((s, r) => s + r.x + r.w / 2, 0) / rects.length, cz = rects.reduce((s, r) => s + r.z + r.d / 2, 0) / rects.length;
  const zone: Zone = house.yardAt(cx, cz), top = b.batch(zone, deck.top), edge = b.batch(zone, deck.edge), thick = laid ? Math.min(0.06, Math.max(0.03, y - base)) : hangs ? (deck.kind === 'boards' ? 0.2 : SLAB - 0.02) : Math.min(0.2, y - base);
  // Just clear of the tops of the walls it lies against, and at the rim of one that hangs a drip edge.
  const foot = thick + (hangs ? 0.004 : 0);
  for (const s of shapes) flat(b, top, y + 0.001, s, true, { upright });
  for (const r of rects) house.walkable.push({ rect: r, y });
  if (laid) { trim(b, edge, edges, y, [[-0.06, -thick], [-0.06, 0.002], [-0.004, 0.002], [0, -0.002], [0, -thick]]); return thick; }
  if (deck.kind === 'boards') {
    // A border board with a rounded nose over the rim joist.
    trim(b, edge, edges, y, [[-0.13, -0.03], [-0.13, 0.002], [0.017, 0.002], [0.025, -0.006], [0.025, -0.022], [0.017, -0.03]]);
    trim(b, edge, edges, y - 0.03, [[-0.03, -(foot - 0.03)], [-0.03, 0], [0, 0], [0, -(foot - 0.03)]], true);
  } else if (deck.kind === 'tiles') {
    trim(b, edge, edges, y, [[-0.24, -0.045], [-0.24, 0.002], [0.022, 0.002], [0.03, -0.006], [0.03, -0.037], [0.022, -0.045]]);
    trim(b, b.batch(zone, deck.base), edges, y - 0.045, [[-0.03, -(foot - 0.045)], [-0.03, 0], [0, 0], [0, -(foot - 0.045)]], true);
  } else trim(b, edge, edges, y, [[-0.05, -foot], [-0.05, 0.002], [-0.008, 0.002], [0, -0.006], [0, -foot]], true);
  if (hangs) {
    const under = b.batch(zone, soffit ?? (deck.kind === 'boards' ? deck.base : { finish: 'paint', color: house.palette.trim }));
    for (const s of shapes) flat(b, under, y - thick, s, false);
    // Where it lies over rooms, their ceiling hides them.
    if (deck.kind === 'boards') joists(b, under, clearOf(house, rects, y - thick - 0.4).rects, y - thick, upright);
    for (const r of rects) b.occluder([r.x, y - thick, r.z], [r.x + r.w, y, r.z + r.d]);
  } else if (y - thick - base > 0.02) skirt(b, zone, edges, y - thick, base, deck);
  return thick;
}
/** Joists showing under a balcony of boards. */
function joists(b: MeshBuilder, brush: Brush, rects: readonly Rect[], y: number, upright: boolean): void {
  for (const r of rects) { const across = upright, long = across ? r.d : r.w, n = Math.max(1, Math.round(long / 0.6)); for (let i = 1; i < n; i++) { const t = i / n * long; b.box(brush, across ? [r.x + 0.03, y - 0.11, r.z + t - 0.022] : [r.x + t - 0.022, y - 0.11, r.z + 0.03], across ? [r.x + r.w - 0.03, y, r.z + t + 0.022] : [r.x + t + 0.022, y, r.z + r.d - 0.03], { skip: ['T'], bake: false, occlude: false }); } }
}
/** Closes the space under a porch: boards with a shadow behind them, or masonry. */
function skirt(b: MeshBuilder, zone: Zone, edges: readonly Edge[], top: number, base: number, deck: Deck): void {
  const h = top - base;
  if (deck.kind !== 'boards') { trim(b, b.batch(zone, deck.base), edges, base - 0.1, [[-0.1, 0], [-0.1, h + 0.1], [-0.012, h + 0.1], [-0.012, 0]], true); return; }
  const face = b.batch(zone, deck.base), dark = b.batch(zone, { finish: 'rubber', color: '#15120f' }, 'surface', false);
  trim(b, dark, edges, base - 0.05, [[-0.12, 0], [-0.12, h + 0.05], [-0.11, h + 0.05], [-0.11, 0]], true);
  for (const e of edges) {
    const len = e.to - e.from, mid = (e.from + e.to) / 2, n = Math.max(1, Math.round(len / 0.11)), wide = len / n;
    b.place(acrossOf(e.side) ? [mid, base, e.line] : [e.line, base, mid], FACING[e.side], () => {
      b.box(face, [-len / 2, 0.02, -0.034], [len / 2, 0.11, -0.012], { skip: ['N', 'E', 'W'], bevel: 0.003, occlude: false });
      if (h > 0.16) for (let i = 0; i < n; i++) b.box(face, [-len / 2 + i * wide + 0.009, 0.11, -0.036], [-len / 2 + (i + 1) * wide - 0.009, h, -0.018], { skip: ['N', 'T', 'B'], occlude: false, upright: true, bake: false });
    });
  }
}

/** The highest step, and how deep one is. */
const RISER = 0.175, GOING = 0.31;
/** Height of the ground that steps reach which lead down from the middle of an edge, out of the side they are on: farther down a slope it lies lower. The height itself where the ground there is no lower. */
export function footOf(house: House, side: Side, [x, y, z]: Vec3): number {
  const o = OUTWARD[side];
  if (!house.land) return house.grade;
  for (let n = 1; n < 40; n++) { const out = (n - 1) * GOING + 0.12, low = house.landAt(x + o[0] * out, z + o[2] * out); if (y - n * RISER <= low + 0.02) return Math.min(y, low); }
  house.problem(`steps from ${x.toFixed(1)}, ${z.toFixed(1)} find no ground`);
  return house.landAt(x, z);
}
/** The lowest ground under a floor in the open, and a hand deeper where it slopes. */
export const under = (house: House, rects: readonly Rect[]): number => (house.land ? Math.min(...rects.map((r) => house.landAround(r).low)) - 0.1 : house.grade);

export interface StepsOptions { /** Local +Z leads down the steps. */ side: Side; /** Middle of the top edge. */ at: Vec3; w: number; base: number; deck: Deck }
/** Steps from an edge down to `base`. Returns their run. */
export function buildSteps(house: House, { side, at, w, base, deck }: StepsOptions): { run: number; n: number; going: number; riser: number } {
  const { b } = house, rise = at[1] - base, n = Math.max(1, Math.ceil(rise / RISER - 0.05)), riser = rise / n, going = GOING, run = (n - 1) * going, zone = house.yardAt(at[0], at[2]), wood = deck.kind === 'boards', o = OUTWARD[side];
  if (n < 2) return { run: 0, n, going, riser };
  // Where the ground falls across the last step, its front goes down to the lowest of it.
  const end = [at[0] + o[0] * run, at[2] + o[2] * run] as const, last: Rect = acrossOf(side) ? { x: end[0] - w / 2, z: end[1] - 0.05, w, d: 0.1 } : { x: end[0] - 0.05, z: end[1] - w / 2, w: 0.1, d: w }, deep = 0.06 + (house.land && house.spec.asDrawn ? Math.min(0.6, Math.max(0, base - house.landAround(last).low)) : 0);
  b.place(at, FACING[side], () => {
    const tread = b.batch(zone, deck.kind === 'boards' ? deck.edge : deck.kind === 'tiles' ? deck.edge : deck.top), body = b.batch(zone, wood ? deck.base : deck.kind === 'slab' ? deck.top : deck.base), half = w / 2, profile: Vec2[] = [[0, -rise - deep]];
    for (let k = 1; k < n; k++) {
      const y = -k * riser, z0 = (k - 1) * going, z1 = z0 + going;
      if (wood) {
        // Two boards to a tread, over closed risers between the strings.
        for (const [p, q] of [[z0 - 0.002, z0 + going / 2 - 0.002], [z0 + going / 2 + 0.004, z1 + 0.026]] as const) b.box(tread, [-half - 0.02, y - 0.036, p], [half + 0.02, y, q], { bevel: 0.006, bake: false, occlude: false });
        b.box(body, [-half + 0.03, y - riser + (k === n - 1 ? 0.02 : 0), z1 - 0.022], [half - 0.03, y - 0.036, z1], { skip: ['N', 'T', 'E', 'W'], occlude: false });
      } else {
        const lip = deck.kind === 'slab' ? 0 : 0.045;
        if (lip > 0) b.box(tread, [-half - 0.015, y - lip, z0], [half + 0.015, y, z1 + 0.022], { skip: ['N', 'B'], bevel: 0.008, occlude: false });
        else { b.quad(tread, [-half, y, z1 - 0.01], [w, 0, 0], [0, 0, -going + 0.01]); b.quad(tread, [-half, y - 0.01, z1], [w, 0, 0], [0, 0.01, -0.01], { bake: false }); }
        b.quad(body, [-half, y - riser - (k === n - 1 ? deep : 0), z1], [w, 0, 0], [0, riser - Math.max(lip, 0.01) + (k === n - 1 ? deep : 0), 0]);
      }
      profile.push([z0, y - (wood ? 0.036 : 0.0)], [z1, y - (wood ? 0.036 : 0.0)]);
      b.occluder([-half, y - riser, z0], [half, y - 0.02, z1]);
      b.collider([-half, y - riser - 0.05, z0], [half, y, z1]);
    }
    profile.push([run, -rise - deep]);
    for (const s of [1, -1] as const) {
      const x = s * (wood ? half - 0.01 : half), ring = profile.map(([z, y]): Vec3 => [x, y, z]);
      b.polygon(body, s > 0 ? ring : [...ring].reverse(), { bake: false });
    }
  });
  const up = acrossOf(side) ? 'z' as const : 'x' as const, out = acrossOf(side) ? o[2] : o[0], near = acrossOf(side) ? at[2] : at[0], far = near + out * (run + 0.02), cross = acrossOf(side) ? at[0] : at[2];
  const rect: Rect = up === 'z' ? { x: cross - w / 2, z: Math.min(near, far), w, d: Math.abs(far - near) } : { x: Math.min(near, far), z: cross - w / 2, w: Math.abs(far - near), d: w };
  house.walkable.push({ rect, y: out > 0 ? at[1] : base, rise: { axis: up, y1: out > 0 ? base : at[1] } });
  return { run, n, going, riser };
}
