import type { Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { LAWN_COLOR } from '../../foliage/species';
import { blend, woodFinish } from '../surfaces';
import type { Entry, Garden, Item } from './garden';
import { lineOf } from './items';
import { pavingOf } from './paving';
import { buildRail, railOf } from './rails';
import { along, clamp, coverWithRects, gap, lengthOf, mix, offsetLine, resample, ribbon, taut, toward, type Outline } from './shapes';

/** The highest step of a garden stair, the usual one, and the least and most depth of one. */
const RISER = 0.172, USUAL = 0.155, SHALLOW = 0.27, DEEP = 0.42;
/** Steps after which one rests on a landing, and how deep that is at least. */
const REST = 12, LANDING = 1.1;
/** Thickness of the walls beside a stair that is cut into a slope. */
export const CHEEK = 0.2;

/** A part of a stair, `s0` to `s1` metres from its foot: `n` steps, or a landing where that is 0. */
interface Part { s0: number; s1: number; y0: number; y1: number; n: number }
/** One level of a stepped path, `s0` to `s1` metres from its foot. */
interface Tread { s0: number; s1: number; y: number }
/** A stair in the garden, from its foot up to its head. */
export interface Climb { entry: Entry; foot: Vec2; head: Vec2; /** Unit vector up the stair. */ up: Vec2; long: number; w: number; y0: number; y1: number; riser: number; parts: Part[]; /** Of steps along a path: the way they take from foot to head, and each of them. */ line?: Outline; treads?: Tread[] }

/** Whether steps are given by the two places they join, whose heights the land knows, and not by the place of their foot. */
export const joins = (item: Item): boolean => item.type === 'steps' && item.from !== undefined && item.to !== undefined;

/** Whether the land alone says how high steps climb. Where it lies level at both of their ends and they have a foot and a number as well, they lead up to a floor or a deck, as they would on level ground. */
export const climbs = ({ house }: Garden, item: Item): boolean => {
  if (!house.land || !joins(item)) return false;
  const [ax, az] = item.from as number[], [cx, cz] = item.to as number[];
  return !item.at || item.n === undefined || Math.abs(house.landAt(ax!, az!) - house.landAt(cx!, cz!)) > 0.1;
};

/** Lays a stair out between two heights: even steps in flights of at most a dozen, and landings that use up what is left of the way. */
export function climbOf(entry: Entry, a: Vec2, c: Vec2, ya: number, yc: number, w: number): Climb | string {
  const [foot, head, y0, y1] = ya <= yc ? [a, c, ya, yc] : [c, a, yc, ya], long = gap(foot, head), rise = y1 - y0, up: Vec2 = [(head[0] - foot[0]) / (long || 1), (head[1] - foot[1]) / (long || 1)], base = { entry, foot, head, up, long, w, y0, y1 };
  if (long < 0.2) return 'has no length';
  if (rise < 0.04) return { ...base, riser: 0, parts: [{ s0: 0, s1: long, y0, y1, n: 0 }] };
  // The last step is the ground at the head itself, so there is one tread less than there are rises.
  const n = Math.max(1, Math.ceil(rise / RISER - 0.02), Math.min(Math.round(rise / USUAL), Math.floor(long / 0.33) + 1)), riser = rise / n, treads = n - 1;
  if (treads * SHALLOW > long + 0.02) return `climbs ${rise.toFixed(1)} m in ${long.toFixed(1)} m and needs ${(treads * 0.3).toFixed(1)}`;
  const ideal = clamp(0.63 - 2 * riser, 0.29, DEEP), rests = Math.min(Math.max(0, n - 1), Math.max(Math.ceil(n / REST) - 1, Math.floor(Math.max(0, long - treads * DEEP - 0.4) / 3.2))), room = Math.max(0, long - rests * LANDING), going = treads > 0 ? clamp(room / treads, SHALLOW, long - treads * ideal > 0.4 + rests * LANDING ? ideal : DEEP) : 0, spare = Math.max(0, long - treads * going), flights = rests + 1, parts: Part[] = [];
  let s = 0, k = 0;
  for (let f = 0; f < flights; f++) {
    const steps = Math.round(n * (f + 1) / flights) - Math.round(n * f / flights), last = f === flights - 1, run = Math.max(0, steps - 1) * going;
    parts.push({ s0: s, s1: s + run, y0: y0 + k * riser, y1: y0 + (k + steps) * riser, n: steps });
    s += run; k += steps;
    // What a flight's last rise leads to is a landing, or the head.
    const rest = last ? long - s : (spare + rests * going) / flights;
    if (rest > 1e-3) parts.push({ s0: s, s1: s + rest, y0: y0 + k * riser, y1: y0 + k * riser, n: 0 });
    s += rest;
  }
  return { ...base, riser, parts };
}

/**
 * Lays steps along a path: it winds as it did, and each step lies where the ground has climbed that far, so that the treads are deep where the slope
 * is gentle and follow close on each other where it is steep. `height` is that of the ground a distance from the foot of `line`.
 */
export function stepsAlong(entry: Entry, line: Outline, height: (s: number) => number, w: number): Climb | string {
  const long = lengthOf(line), foot = line[0]!, head = line.at(-1)!, y0 = height(0), y1 = height(long), rise = y1 - y0, away = gap(foot, head) || 1, base = { entry, foot, head, up: [(head[0] - foot[0]) / away, (head[1] - foot[1]) / away] as Vec2, long, w, y0, y1, line, parts: [] };
  if (long < 0.2) return 'has no length';
  if (rise < 0.04) return { ...base, riser: 0, treads: [{ s0: 0, s1: long, y: y0 }] };
  const n = Math.max(1, Math.ceil(rise / RISER - 0.02), Math.round(rise / USUAL)), riser = rise / n, spare = long - 0.1 - (n - 1) * SHALLOW, rests = Math.floor((n - 1) / REST);
  if (spare < -0.02) return `climbs ${rise.toFixed(1)} m in ${long.toFixed(1)} m and needs ${((n - 1) * 0.3).toFixed(1)}`;
  const going = Math.min(0.34, SHALLOW + spare / n / 2), rest = Math.min(LANDING, going + Math.max(0, long - 0.1 - (n - 1) * going) / Math.max(1, rests + 1)), after = (k: number): number => (k % REST === 0 ? rest : going), at: number[] = [];
  for (let k = 1, s = 0.05; k <= n; k++) { while (s < long && height(s) < y0 + (k - 0.5) * riser) s += 0.05; at.push(s); }
  for (let k = 1; k < n; k++) at[k] = Math.max(at[k]!, at[k - 1]! + after(k));
  for (let k = n - 1, last = long - 0.05; k >= 0; k--) { at[k] = Math.min(at[k]!, last); last = at[k]! - (k > 0 ? after(k) : 0); }
  return { ...base, riser, treads: [0, ...at].map((s0, k) => ({ s0: Math.max(0, s0), s1: at[k] ?? long, y: y0 + k * riser })) };
}

/** Slope from which a path turns into steps, and over how many metres it is measured. */
const STEEP = 1 / 8, OVER = 1.2;

/** Finds the stairs of a garden on a slope: those its list asks for between two places, and those that its paths need where they are too steep to walk. */
export function planClimbs(g: Garden): void {
  if (!g.house.land) return;
  const height = ([x, z]: Vec2, y?: number): number => (y === undefined ? g.standAt(x, z) : g.standAt(x, z, y));
  for (const entry of g.entries) {
    const { item, i } = entry;
    if (joins(item)) {
      if (!climbs(g, item)) continue;
      const [ax, az, ay] = item.from as number[], [cx, cz, cy] = item.to as number[], a: Vec2 = [ax!, az!], c: Vec2 = [cx!, cz!], made = climbOf(entry, a, c, height(a, ay), height(c, cy), item.w ?? 1.4);
      if (typeof made === 'string') g.problem(`steps ${i} from ${a.join(', ')} to ${c.join(', ')} ${made}`); else if (made.y1 - made.y0 < 0.1 || (made.y1 - made.y0) / made.long < 1 / 9) g.problem(`steps ${i} from ${a.join(', ')} to ${c.join(', ')} climb only ${(made.y1 - made.y0).toFixed(2)} m in ${made.long.toFixed(1)} m: a path does there`); else g.climbs.push(made);
    } else if (item.type === 'path' && item.y === undefined && (item.w ?? 1) >= 0.45 && item.surface !== 'stepping') pathClimbs(g, entry);
  }
}

function pathClimbs(g: Garden, entry: Entry): void {
  const line = lineOf(entry.item, g.random(entry.i, ':line')), long = lengthOf(line), at = (s: number): Vec2 => along(line, clamp(s, 0.001, long - 0.001)).at, height = (s: number): number => g.standAt(...at(s)), step = 0.2, n = Math.floor(long / step);
  if (line.length < 2 || long < 1 || gap(line[0]!, line.at(-1)!) < 0.02) return;
  const steep = Array.from({ length: n + 1 }, (_, k) => { const s = k * step, a = Math.max(0, s - OVER / 2), c = Math.min(long, s + OVER / 2), rise = (height(c) - height(a)) / Math.max(0.1, c - a); return Math.abs(rise) > STEEP ? Math.sign(rise) : 0; }), spans: { from: number; to: number; way: number }[] = [];
  steep.forEach((way, k) => { if (way === 0) return; const last = spans.at(-1), s = k * step; if (last && last.way === way && s - last.to < 1.3) last.to = s; else spans.push({ from: s, to: s, way }); });
  const taken: [number, number][] = [], fine = resample(line, 0.25), w = entry.item.w ?? 1;
  /** The steps between two places on the path. */
  const lay = (s0: number, s1: number, falls: boolean): Climb | string => { const way = stretchOf(fine, s0, s1); return stepsAlong(entry, falls ? [...way].reverse() : way, (s) => height(falls ? s1 - s : s0 + s), w); };
  for (const { from, to, way } of spans) {
    const floor = taken.at(-1)?.[1] ?? 0, falls = way < 0;
    let s0 = Math.max(floor, from - 0.1), s1 = Math.min(long, Math.max(to + 0.1, s0 + 0.3)), made = lay(s0, s1, falls);
    // It takes up more of the path until its steps have room, first on the side that lies lower.
    for (let t = 0; typeof made === 'string' && t < 60; t++) { const low = t % 3 !== 2; if (low === falls) s1 = Math.min(long, s1 + 0.15); else s0 = Math.max(floor, s0 - 0.15); made = lay(s0, s1, falls); }
    if (typeof made === 'string') { g.problem(`path ${entry.i} is too steep at ${at(s0).map((v) => v.toFixed(1)).join(', ')}: it ${made}`); continue; }
    if (made.riser === 0) continue;
    g.climbs.push(made); taken.push([s0, s1]);
  }
  if (taken.length === 0) return;
  const pieces: Outline[] = [];
  let s = 0;
  for (const [a, c] of [...taken, [long, long] as [number, number]]) { if (a - s > 0.25) { const m = Math.max(1, Math.round((a - s) / 0.25)); pieces.push(Array.from({ length: m + 1 }, (_, k) => at(s + (a - s) * k / m))); } s = Math.max(s, c); }
  g.broken.set(entry.i, pieces);
}

/** What of a line lies between two distances from its start. */
function stretchOf(line: Outline, s0: number, s1: number): Outline {
  const out: Vec2[] = [along(line, s0).at];
  for (let k = 1, s = 0; k < line.length - 1; k++) { s += gap(line[k - 1]!, line[k]!); if (s > s0 + 0.04 && s < s1 - 0.04) out.push(line[k]!); }
  return [...out, along(line, s1).at];
}
/** The outline of a stretch of a stair, `more` metres wider on each side. */
export const stretch = ({ foot, up, w, line }: Climb, s0: number, s1: number, more = 0): Outline => { if (line) return ribbon(stretchOf(line, s0, s1), w + 2 * more); const h = w / 2 + more; return [[s0, -h], [s0, h], [s1, h], [s1, -h]].map(([s, t]): Vec2 => [foot[0] + up[0] * s! - up[1] * t!, foot[1] + up[1] * s! + up[0] * t!]); };
/** Height of the steps a distance up from the foot. */
export function treadAt({ parts, y1, riser }: Climb, s: number): number {
  const part = parts.find((p) => s >= p.s0 - 1e-6 && s < p.s1 - 1e-6);
  if (!part) return y1;
  return part.n === 0 ? part.y0 : part.y0 + riser * Math.min(part.n, Math.floor((s - part.s0) / ((part.s1 - part.s0) / (part.n - 1)) + 1e-6) + 1);
}
/** The line that a hand would follow along the noses of the steps. */
function noseAt({ parts, y1, riser }: Climb, s: number): number {
  const part = parts.find((p) => s >= p.s0 - 1e-6 && s <= p.s1 + 1e-6);
  return !part ? y1 : part.n < 2 ? part.y1 : part.y0 + riser + (part.y1 - part.y0 - riser) * clamp((s - part.s0) / (part.s1 - part.s0));
}

const LOOK: Readonly<Record<string, { tread: Surface; riser: Surface; cheek: Surface; cap: string }>> = {
  stone: { tread: { finish: 'honedStone', color: '#b9b1a2' }, riser: { finish: 'stoneWall', color: '#9d968a' }, cheek: { finish: 'stoneWall', color: '#9d968a' }, cap: '#b9b1a2' },
  concrete: { tread: { finish: 'concrete', color: '#b3b1ab' }, riser: { finish: 'concrete', color: '#a5a4a0' }, cheek: { finish: 'boardConcrete', color: '#a5a4a0' }, cap: '#b3b1ab' },
  brick: { tread: { finish: 'brickPaver', color: '#96604c' }, riser: { finish: 'brick', color: '#8e5a48' }, cheek: { finish: 'brick', color: '#8e5a48' }, cap: '#b9b1a2' },
  grass: { tread: { finish: 'lawn', color: LAWN_COLOR }, riser: { finish: 'soil', color: '#5f5439' }, cheek: { finish: 'lawn', color: LAWN_COLOR }, cap: LAWN_COLOR },
  timber: { tread: { finish: 'gravel', color: '#a89c88' }, riser: { finish: 'cedar', color: '#6b5440' }, cheek: { finish: 'cedar', color: '#5f4a38' }, cap: '#6b5440' },
};
/** What a stair is made of; its `color` is that of the treads, and of all the rest in keeping with them. */
function lookOf({ type, surface, style: asked, color }: Item): typeof LOOK[string] & { wood: boolean } {
  // Steps on the way of a path go with its paving.
  const style = type !== 'path' ? asked : surface === 'brick' ? 'brick' : surface === 'concrete' ? 'concrete' : surface === 'gravel' || surface === 'decking' ? 'timber' : 'stone', wood = style === 'timber', look = LOOK[style ?? 'stone'] ?? LOOK.stone!;
  if (!color || type === 'path') return { ...look, wood };
  if (wood) return { ...look, riser: { finish: woodFinish(color), color }, cheek: { finish: woodFinish(color), color: blend(color, '#1c1611', 0.15) }, cap: color, wood };
  return { tread: { ...look.tread, color }, riser: { ...look.riser, color: blend(color, '#5c574f', 0.16) }, cheek: { ...look.cheek, color: blend(color, '#5c574f', 0.16) }, cap: color, wood };
}

/** Whether nothing holds the ground beside a stair or falls away from it there: it lies in the slope as it is. */
const FLUSH = 0.05;

/** Builds a stair on the ground: its steps, the walls beside it wherever the ground there is higher or lower, and rails where one could fall. */
export function buildClimb(g: Garden, climb: Climb): void {
  if (climb.treads) { buildTreads(g, climb, climb.treads, climb.line!); return; }
  const { b, house } = g, { entry: { item, i }, foot, head, up, long, w, y0, parts, riser } = climb, middle = toward(foot, head, 0.5), zone = house.yardAt(middle[0], middle[1]), look = lookOf(item), turn = Math.atan2(up[0], up[1]) * 180 / Math.PI + 180, low = Math.min(y0, ...[0, 0.5, 1].map((t) => house.landAt(...toward(foot, head, t)))) - 0.35;
  // Nothing of the ground is left under the steps, so that none of it comes up through them.
  house.cuts.push({ outline: stretch(climb, 0.02, long - 0.02, CHEEK - 0.02), y: low - 0.2, bank: 0 });
  // In the frame of the stair its foot is at z = 0 and it climbs toward -z.
  b.place([foot[0], 0, foot[1]], turn, () => { steps(g, climb, look, zone, low); });
  for (const { s0, s1, y0: from, n } of parts) {
    if (n === 0) { walk(g, stretch(climb, s0, s1), from); continue; }
    if (n > 1) ramp(g, climb, s0, s1, from + riser, from + n * riser);
  }
  for (const side of [-1, 1] as const) cheek(g, climb, side, look, zone, low);
  const own = item.type === 'steps';
  g.take('steps', stretch(climb, own ? -0.45 : 0, own ? long + 0.25 : long, CHEEK + 0.04), i);
  // The pieces of a path end at its steps already; any other path is led to them.
  if (own) g.feet.push({ at: [foot[0], foot[1]], up, w, deep: long }, { at: [head[0], head[1]], up: [-up[0], -up[1]], w, deep: long });
}

/** Thickness of what holds the treads of a stepped path at its sides, and how far it stands over them. */
const KERB = 0.09, OVER_TREAD = 0.03;
/** Builds the steps of a path: a sleeper or a block of stone across it at each rise, the paving of the path between them, and a low kerb on both sides that steps along. */
function buildTreads(g: Garden, climb: Climb, treads: readonly Tread[], line: Outline): void {
  const { b, house } = g, { entry: { item, i }, w, long, riser, y0 } = climb, middle = along(line, long / 2).at, zone = house.yardAt(middle[0], middle[1]), look = lookOf(item), wood = look.wood, half = w / 2, fill = b.batch(zone, pavingOf(typeof item.surface === 'string' && item.surface !== 'decking' ? item.surface : wood ? 'gravel' : 'stone', item.color ?? look.tread.color ?? '#b9b1a2', false), 'surface', false), block = b.batch(zone, look.riser), top = wood ? block : b.batch(zone, look.tread), deep = wood ? 0.13 : 0.32;
  const land = (s: number, t: number): number => { const { at, dir } = along(line, s); return house.landAt(at[0] + dir[1] * t, at[1] - dir[0] * t); }, beside = treads.map(({ s0, s1 }) => [-1, 1].map((side) => { const y = [s0 + 0.02, (s0 + s1) / 2, s1 - 0.02].map((s) => land(clamp(s, 0.01, long - 0.01), side * (half + KERB + 0.05))); return { high: Math.max(...y), low: Math.min(...y) }; }));
  const low = Math.min(y0, ...beside.flat().map((p) => p.low)) - 0.3;
  house.cuts.push({ outline: stretch(climb, 0.02, long - 0.02, KERB - 0.02), y: low - 0.1, bank: 0 });
  treads.forEach(({ s0, s1, y }, k) => {
    const way = stretchOf(line, s0, s1), left = offsetLine(way, half), right = offsetLine(way, -half);
    if (s1 - s0 > 0.03) {
      for (let j = 0; j + 1 < way.length; j++) b.polygon(fill, [right[j]!, right[j + 1]!, left[j + 1]!, left[j]!].map(([x, z]): Vec3 => [x, y - 0.01, z]), { bake: false });
      walk(g, ribbon(way, w), y);
      [offsetLine(way, -half - KERB / 2), offsetLine(way, half + KERB / 2)].forEach((edge, side) => {
        const { high, low: under } = beside[k]![side]!, crown = clamp(high + 0.012, y + OVER_TREAD, y + 0.3), foot = Math.min(under, y - riser) - 0.2 - crown, h = KERB / 2, c = 0.01;
        b.sweep(block, [[-h, foot], [-h, -c], [-h + c, 0], [h - c, 0], [h, -c], [h, foot]], edge.map(([x, z]): Vec3 => [x, crown, z]));
      });
    }
    if (k === 0) return;
    const { at, dir } = along(line, s0), over = wood ? KERB + 0.05 : KERB, front = Math.min(deep, Math.max(0.1, (treads[k]!.s1 - s0) || deep));
    // Its front looks down the path.
    b.place([at[0], 0, at[1]], Math.atan2(dir[0], dir[1]) * 180 / Math.PI + 180, () => {
      const slab = wood ? 0 : 0.05;
      b.box(block, [-half - over, y - riser - 0.07, -front], [half + over, y - slab + (wood ? 0.012 : 0), 0.012], { bevel: 0.012, occlude: false, bake: riser > 0.12, skip: ['B'] });
      if (slab > 0) b.box(top, [-half - over - 0.015, y - slab, -front], [half + over + 0.015, y + 0.006, 0.035], { bevel: 0.01, occlude: false, bake: false, skip: ['B'] });
    });
  });
  // A rail only where one could fall, for as long as that is so.
  const asked = railOf(item.rail, wood ? 'timber' : 'metal'), step = 0.9, m = Math.max(1, Math.round(long / step)), climbs = (s: number): number => { const k = treads.findLastIndex((t) => t.s0 <= s + 1e-6), t = treads[Math.max(0, k)]!; return mix(t.y, treads[k + 1]?.y ?? t.y, clamp((s - t.s0) / Math.max(0.05, t.s1 - t.s0))); };
  if (item.rail as unknown !== false && item.rail as unknown !== 'none') for (const side of [-1, 1] as const) {
    const falls = Array.from({ length: m + 1 }, (_, k) => { const s = clamp(long * k / m, 0.01, long - 0.01); return asked !== null || climbs(s) - land(s, side * (half + 0.5)) > 0.6; }), edge = (s: number): Vec3 => { const { at, dir } = along(line, s), t = side * (half + KERB / 2); return [at[0] + dir[1] * t, climbs(s) + OVER_TREAD, at[1] - dir[0] * t]; };
    for (let k = 0; k <= m; k++) { if (!falls[k]) continue; let j = k; while (falls[j + 1]) j++; const [from, to] = [Math.max(0, k - 0.5), Math.min(m, j + 0.5)]; if (j > k) buildRail(g, zone, Array.from({ length: Math.ceil(to - from) + 1 }, (_, v) => edge(clamp(long * Math.min(to, from + v) / m, 0.01, long - 0.01))), asked ?? { style: wood ? 'timber' : 'metal' }, { height: 0.9 }); k = j; }
  }
  g.take('steps', stretch(climb, 0, long, KERB + 0.04), i);
}

/** Level ground to stand on, whichever way it is turned. */
function walk(g: Garden, outline: Outline, y: number): void { for (const rect of coverWithRects({ outline, holes: [] }, 0.35)) if (rect.w > 0.05 && rect.d > 0.05) g.house.walkable.push({ rect, y }); }
/** A flight to walk on: one slope where it runs along an axis, a step at a time elsewhere. */
function ramp(g: Garden, climb: Climb, s0: number, s1: number, y0: number, y1: number): void {
  const [ux, uz] = climb.up, axis = Math.abs(ux) > 0.999 ? 'x' as const : Math.abs(uz) > 0.999 ? 'z' as const : null, outline = stretch(climb, s0, s1);
  if (!axis) { const n = Math.max(1, Math.round((s1 - s0) / 0.3)); for (let k = 0; k < n; k++) walk(g, stretch(climb, mix(s0, s1, k / n), mix(s0, s1, (k + 1) / n)), mix(y0, y1, (k + 0.5) / n)); return; }
  const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]), x = Math.min(...xs), z = Math.min(...zs), rising = (axis === 'x' ? ux : uz) > 0;
  g.house.walkable.push({ rect: { x, z, w: Math.max(...xs) - x, d: Math.max(...zs) - z }, y: rising ? y0 : y1, rise: { axis, y1: rising ? y1 : y0 } });
}

function steps(g: Garden, { parts, w, riser, y1, long }: Climb, look: ReturnType<typeof lookOf>, zone: Zone, low: number): void {
  const { b } = g, x = w / 2, tread = b.batch(zone, look.tread), front = b.batch(zone, look.riser), thick = look.wood ? 0.02 : 0.055, nose = look.wood ? 0 : 0.022;
  /** One level: from `s0` to `s1`, with its front down to the level before it. */
  const level = (s0: number, s1: number, y: number, rise: number): void => {
    if (rise > 0.01) {
      if (look.wood) b.box(front, [-x, y - rise - 0.05, -s0 - 0.12], [x, y + 0.004, -s0 + 0.01], { bevel: 0.01, bake: false, occlude: false, skip: ['B', 'N'] });
      else b.quad(front, [-x, y - rise - 0.02, -s0], [w, 0, 0], [0, rise + 0.02 - thick, 0], { bake: rise > 0.12 });
    }
    if (s1 - s0 < 0.02) return;
    if (look.wood) b.quad(tread, [-x, y - 0.008, -s0], [w, 0, 0], [0, 0, s0 - s1], { bake: false });
    else b.box(tread, [-x, y - thick, -s1], [x, y, -s0 + (rise > 0.01 ? nose : 0)], { bevel: 0.008, occlude: false, skip: ['B', 'N'] });
    b.occluder([-x, low, -s1], [x, y - 0.03, -s0]);
    b.collider([-x, low, -s1], [x, y, -s0]);
  };
  let before = 0;
  for (const { s0, s1, y0, n } of parts) {
    if (n === 0) { level(s0, s1, y0, before); before = 0; continue; }
    const going = n > 1 ? (s1 - s0) / (n - 1) : 0;
    for (let k = 1; k < n; k++) level(s0 + (k - 1) * going, s0 + k * going, y0 + k * riser, riser);
    before = riser;
  }
  // The last rise ends at the ground of the head, which a stone holds there.
  if (before > 0) { b.quad(front, [-x, y1 - before - 0.02, -long], [w, 0, 0], [0, before + 0.02 - thick, 0], { bake: false }); b.box(tread, [-x, y1 - thick, -long - 0.3], [x, y1 + 0.012, -long + nose], { bevel: 0.008, occlude: false, skip: ['B'] }); }
}

/** The wall along one side of a stair: it holds the ground where that stands higher than the steps, and carries the steps where it lies lower. */
function cheek(g: Garden, climb: Climb, side: -1 | 1, look: ReturnType<typeof lookOf>, zone: Zone, low: number): void {
  const { b, house } = g, { entry: { item }, foot, up, long, w } = climb, at = (s: number, t: number): Vec2 => [foot[0] + up[0] * s - up[1] * t * side, foot[1] + up[1] * s + up[0] * t * side], inner = w / 2, outer = w / 2 + CHEEK, m = Math.max(2, Math.ceil(long / 0.3)), rail = railOf(item.rail, look.wood ? 'timber' : 'metal');
  const stations = [...new Set([...Array.from({ length: m + 1 }, (_, k) => long * k / m), ...climb.parts.flatMap((p) => [p.s0, p.s1])].map((s) => Math.round(s * 1e4) / 1e4))].sort((p, q) => p - q).filter((s, k, all) => k === 0 || s - all[k - 1]! > 0.02);
  const beside = stations.map((s) => { const spots = [0.06, 0.2].map((o) => house.landAt(...at(clamp(s, 0.05, long - 0.05), outer + o))); return { s, high: Math.max(...spots), low: Math.min(...spots), nose: noseAt(climb, s) }; });
  if (house.levels.some((l) => l.floor < climb.y1 + 0.3 && l.top > climb.y0 && l.spec.footprint.some((r) => { const [x, z] = at(long / 2, outer + 0.1); return x > r.x - 0.25 && x < r.x + r.w + 0.25 && z > r.z - 0.25 && z < r.z + r.d + 0.25; }))) return;
  const flush = beside.every((p) => Math.abs(p.high - p.nose) < 0.2 + FLUSH), tops = taut(beside.map((p) => ({ s: p.s, y: Math.max(p.nose + (flush || look.cheek.finish === 'lawn' ? 0.015 : 0.07), p.high + (look.cheek.finish === 'lawn' ? 0.012 : 0.06)) })), 0.3), wall = b.batch(zone, look.cheek), cap = b.batch(zone, look.wood ? look.riser : look.cheek.finish === 'lawn' ? look.cheek : { finish: 'concrete', color: look.cap }), crown = look.wood ? 0.03 : 0.05, over = 0.02;
  const p3 = (s: number, t: number, y: number): Vec3 => { const [x, z] = at(s, t); return [x, y, z]; }, face = (points: Vec3[], brush = wall, bake = true): void => b.polygon(brush, side > 0 ? points : [...points].reverse(), { bake });
  const base = Math.min(low, ...beside.map((p) => p.low - 0.25)), last = stations.length - 1;
  // Seen from the stair, and from outside where the ground lies lower.
  face([p3(long, inner, base), p3(0, inner, base), ...stations.map((s, k) => p3(s, inner, tops[k]! - crown))]);
  face([p3(0, outer, base), p3(long, outer, base), ...[...stations.keys()].reverse().map((k) => p3(stations[k]!, outer, tops[k]! - crown))]);
  face([p3(0, inner, base), p3(0, outer, base), p3(0, outer, tops[0]! - crown), p3(0, inner, tops[0]! - crown)]);
  face([p3(long, outer, base), p3(long, inner, base), p3(long, inner, tops[last]! - crown), p3(long, outer, tops[last]! - crown)]);
  b.sweep(cap, [[-CHEEK / 2 - over, 0], [-CHEEK / 2 - over, crown - 0.008], [-CHEEK / 2 - over + 0.008, crown], [CHEEK / 2 + over - 0.008, crown], [CHEEK / 2 + over, crown - 0.008], [CHEEK / 2 + over, 0]], stations.map((s, k) => p3(k === 0 ? -over : k === last ? long + over : s, inner + CHEEK / 2, tops[k]! - crown)));
  for (let k = 0; k < last; k++) { const [p, q] = [at(stations[k]!, inner), at(stations[k + 1]!, outer)], y = Math.min(tops[k]!, tops[k + 1]!); b.collider([Math.min(p[0], q[0]), base, Math.min(p[1], q[1])], [Math.max(p[0], q[0]), y, Math.max(p[1], q[1])]); }
  // A rail where the ground beside lies more than a step or two lower, or on one side of a long climb for the hand.
  const falls = beside.some((p) => p.nose - p.low > 0.55), wanted = rail ?? (item.rail === undefined && (falls || (side < 0 && climb.y1 - climb.y0 > 1.2)) ? { style: look.wood ? 'timber' as const : 'metal' as const } : null);
  if (!wanted) return;
  // It follows the noses of the steps: where a landing begins its line bends.
  const line: Vec3[] = [];
  for (const { s0, s1, y0: from, y1: to, n } of climb.parts) if (n !== 1 && s1 - s0 > 0.15) { line.push(p3(s0, inner + CHEEK / 2, from + (n > 0 ? climb.riser : 0)), p3(s1, inner + CHEEK / 2, to)); }
  const path = line.filter((p, k) => k === 0 || Math.hypot(p[0] - line[k - 1]![0], p[2] - line[k - 1]![2]) > 0.05), top = (p: Vec3): number => { const s = (p[0] - foot[0]) * up[0] + (p[2] - foot[1]) * up[1], k = stations.findIndex((v) => v >= s - 1e-3); return tops[k < 0 ? last : k]!; };
  if (path.length > 1) buildRail(g, zone, path.map((p): Vec3 => [p[0], Math.max(p[1] + 0.05, top(p) - 0.01), p[2]]), wanted, { height: 0.9 });
}
