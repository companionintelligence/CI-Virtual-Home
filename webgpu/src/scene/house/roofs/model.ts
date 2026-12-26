import type { Vec2 } from '../../geometry/MeshBuilder';
import type { House, HouseLevel } from '../context';
import { joins } from '../joined';
import { WALL_OUT } from '../metric';
import { isSheet, lightnessOf } from '../surfaces';
import type { FootprintRect, Rect, Roof, Side } from '../types';
import { curbsOf, placeOn, underRoof, type Placed } from './placed';
import { at, holds, inside, keep, minus, overlap, pieces, rectangle, side, without, type Convex, type Linear, type Region } from './polygon';

export interface Bounds { x0: number; z0: number; x1: number; z1: number }
export const SIDES: readonly Side[] = ['N', 'E', 'S', 'W'];
export const OPPOSITE: Record<Side, Side> = { N: 'S', S: 'N', E: 'W', W: 'E' };
/** Position of a side's edge, and how far a plan point lies inside it. */
export const edgeOf = (r: Bounds, s: Side): number => (s === 'N' ? r.z0 : s === 'S' ? r.z1 : s === 'E' ? r.x1 : r.x0);
export const inward = (s: Side, edge: number): Linear => (s === 'N' ? { a: 0, b: 1, c: -edge } : s === 'S' ? { a: 0, b: -1, c: edge } : s === 'E' ? { a: -1, b: 0, c: edge } : { a: 1, b: 0, c: -edge });
export const boundsOf = (r: Rect): Bounds => ({ x0: r.x, z0: r.z, x1: r.x + r.w, z1: r.z + r.d });
export const grown = (r: Bounds, by: number): Bounds => ({ x0: r.x0 - by, z0: r.z0 - by, x1: r.x1 + by, z1: r.z1 + by });
export const within = (r: Bounds, x: number, z: number, slack = 0): boolean => x >= r.x0 - slack && x <= r.x1 + slack && z >= r.z0 - slack && z <= r.z1 + slack;
const meet = (p: Bounds, q: Bounds): Bounds => ({ x0: Math.max(p.x0, q.x0), z0: Math.max(p.z0, q.z0), x1: Math.min(p.x1, q.x1), z1: Math.min(p.z1, q.z1) });
const meets = (p: Bounds, q: Bounds, by: number): boolean => { const m = meet(p, q); return m.x1 - m.x0 > by && m.z1 - m.z0 > by; };
const around = (list: readonly Bounds[]): Bounds => ({ x0: Math.min(...list.map((r) => r.x0)), z0: Math.min(...list.map((r) => r.z0)), x1: Math.max(...list.map((r) => r.x1)), z1: Math.max(...list.map((r) => r.z1)) });

/** The part of a roof's plan over the walls. A side that stops short of a wall by less than its eaves hang over is meant to reach it; one that most of the walls under it stop short of has its eaves in its plan. */
function held(asked: Bounds, walls: readonly Bounds[], overhang: number, eaves: boolean): Bounds {
  const r = meet(asked, around(walls)), far = (s: Side): number => {
    const sign = s === 'N' || s === 'W' ? -1 : 1, edge = edgeOf(r, s), most = Math.max(0.3, overhang), short = walls.map((w) => sign * (edgeOf(w, s) - edge)).filter((d) => d > 0 && d < most);
    if (short.length > 0 || !eaves) return edge + sign * Math.max(0, ...short);
    const across = s === 'N' || s === 'S', [lo, hi] = across ? [r.x0, r.x1] : [r.z0, r.z1], back = Array.from({ length: 21 }, (_, i) => lo + (hi - lo) * (i + 0.5) / 21).map((u) => Math.min(...walls.filter((w) => (across ? u > w.x0 && u < w.x1 : u > w.z0 && u < w.z1) && meets(w, r, 0.05)).map((w) => Math.max(0, sign * (edge - edgeOf(w, s)))))).sort((p, q) => p - q)[10]!;
    return back > 0.01 && back < most + 0.06 ? edge - sign * back : edge;
  };
  return { x0: far('W'), z0: far('N'), x1: far('E'), z1: far('S') };
}

/** Part of a storey with walls of one height. */
export interface Volume { level: HouseLevel; bounds: Bounds; rect: FootprintRect; floor: number; top: number }
export const volumesOf = (house: House): Volume[] => house.levels.flatMap((level) => level.spec.footprint.map((rect): Volume => ({ level, rect, bounds: boundsOf(rect), floor: level.floor, top: level.floor + (rect.h ?? level.spec.knee ?? level.spec.height) })));

/**
 * How a roof ends on a side. eave: the low edge of a slope. high: the top edge of a lean-to. gable: a wall up to the slopes.
 * open: no wall there. abut: it runs into a taller wall or on into the next piece of roof.
 */
export type End = 'eave' | 'high' | 'gable' | 'open' | 'abut' | 'edge';
export type RoofFinish = NonNullable<Roof['finish']>;
/**
 * What made an edge of a roof's face: a side of the roof (N, E, S, W), 'fold' and the face beyond a ridge or hip, 'valley' and the roof
 * and face it runs into, 'wall' of a taller storey, 'curb' of an opening, or 'under' another roof.
 */
export type EdgeKind = string;

/** A part taken out of a face. A shallow one takes only the top of a slab, whose underside goes on under it: the height of the boards that dip in there. */
export interface Cut extends Convex<EdgeKind> { shallow?: Linear }
export interface RoofFace {
  /** The side it slopes down to; null on a flat roof. */ side: Side | null; tan: number;
  /** Height of the underside of its rafters. */ under: Linear;
  /** Before and after other roofs, walls and openings are cut from it. */ whole: Convex<EdgeKind>; cuts: Cut[]; region: Region<EdgeKind>;
  /** Where it goes on under roofs of other storeys, which come off on their own when the home is opened. */ covered: Region<EdgeKind>[];
}
export interface RoofModel {
  readonly index: number; readonly roof: Roof; readonly type: 'gable' | 'hip' | 'shed' | 'flat' | 'glass'; readonly finish: RoofFinish; readonly color: string;
  /** Height of the wall tops it rests on, and the volumes that carry it; none under a canopy. */
  readonly plate: number; readonly carriers: readonly Volume[];
  /** Outside faces of its walls, and how far the roof itself reaches. */
  readonly walls: Bounds; readonly over: Bounds;
  readonly ends: Readonly<Record<Side, End>>; /** Sides that stand over an outside wall. */ readonly outside: Readonly<Record<Side, boolean>>;
  /** Height a raised heel lifts the slope off the wall. */ readonly heel: Readonly<Record<Side, number>>;
  readonly ridge: 'x' | 'z'; readonly high: Side;
  /** Upright thickness of the structure and of the roofing on it. */ deck: number; cover: number;
  /** How far the boards under its overhangs lie above its lower edge: rafters that show between them. */ readonly lift: number;
  /** A strip too narrow for a roof: a sloping beam. */ readonly beam: boolean; /** Shingles of fired clay, which are flat tiles. */ readonly clay: boolean; /** Another slab lies right on it. */ lidded: boolean;
  readonly faces: RoofFace[];
  /** Walls of taller storeys that stand against it or through it. */ readonly rising: readonly Volume[];
  /** Its dormers, roof windows and chimney. */ placed: Placed;
  under(x: number, z: number): number; top(x: number, z: number): number;
  /** The face over a point. */ faceAt(x: number, z: number): RoofFace;
}

const DROP = 0.26, RAKE = 0.3, /** The least a slope reaches past its wall: the board along its edge stands in front of the cladding. */ VERGE = 0.07, BEAM = 0.05, DEFAULTS: Record<RoofModel['type'], number> = { gable: 32, hip: 28, shed: 14, glass: 32, flat: 0 };
/** Styles that show the ends of their rafters, and how these are cut. */
export const TAILS: Record<string, 'plumb' | 'scroll'> = { craftsman: 'plumb', cottage: 'plumb', tropical: 'plumb', mediterranean: 'scroll' };
const COVER: Record<RoofFinish, number> = { shingle: 0.02, seam: 0.014, tile: 0.03, slate: 0.026, shake: 0.034, membrane: 0.012, zinc: 0.014, copper: 0.014, corrugated: 0.03, thatch: 0.3 };
const tangent = (degrees: number): number => Math.tan(degrees * Math.PI / 180);
const scaled = (f: Linear, k: number, shift: number): Linear => ({ a: f.a * k, b: f.b * k, c: f.c * k + shift });

/** Depth of a flat roof, and how far its top lies over the wall tops where a storey or a terrace opens onto it. */
export const SLAB_ROOF = 0.24;
const OVER = 0.004;

/** The building lines a roof stands on: its walls without the part outside them. */
export const planOf = ({ walls: w, outside: o }: RoofModel): Bounds => ({ x0: w.x0 + (o.W ? WALL_OUT : 0), z0: w.z0 + (o.N ? WALL_OUT : 0), x1: w.x1 - (o.E ? WALL_OUT : 0), z1: w.z1 - (o.S ? WALL_OUT : 0) });

const known = new WeakMap<House, RoofModel[]>();
/** The home's roofs, worked out once. */
export function roofsOf(house: House): RoofModel[] {
  let models = known.get(house);
  if (!models) {
    const asked = house.spec.roofs ?? [], bare = bareTops(house, models = planRoofs(house, asked));
    if (bare.length > 0) models = planRoofs(house, [...asked, ...bare]);
    known.set(house, models);
  }
  return models;
}
/** The highest roof over a point, or null. */
export function roofTopAt(house: House, x: number, z: number): number | null {
  const tops = roofsOf(house).filter((m) => m.faces.some((f) => holds(f.region, x, z))).map((m) => m.top(x, z));
  return tops.length > 0 ? Math.max(...tops) : null;
}

/** Whether a storey under the slopes of a roof stands on its wall tops: right on them, or up to a metre over them where its own walls stand in from the eaves. */
export const standsIn = (m: RoofModel, floor: number, footprint: readonly Rect[]): boolean => Math.abs(floor - m.plate) < 0.3 || (floor > m.plate && floor < m.plate + 1 && m.type !== 'flat' && m.type !== 'glass' && footprint.length > 0 && footprint.every((r) => { const b = boundsOf(r); return SIDES.every((s) => (s === 'N' || s === 'W' ? 1 : -1) * (edgeOf(b, s) - edgeOf(planOf(m), s)) > (m.ends[s] === 'eave' ? 0.25 : -0.05)); }));

/** The storey a roof covers: the attic that stands under its slopes, or else the one whose walls carry it; null for a canopy. */
export const storeyUnder = (house: House, m: RoofModel): HouseLevel | null => (m.type === 'flat' ? undefined : volumesOf(house).find((v) => v.level.spec.knee !== undefined && v.rect.h === undefined && standsIn(m, v.floor, v.level.spec.footprint) && !m.rising.includes(v) && meets(v.bounds, planOf(m), 0.5)))?.level ?? m.carriers[0]?.level ?? null;

/** Flat roofs for the tops of storeys that no roof, storey or terrace covers. */
function bareTops(house: House, models: readonly RoofModel[]): Roof[] {
  const volumes = volumesOf(house), decks = (house.spec.features ?? []).flatMap((f) => ('rect' in f && f.rect && (f.type === 'terrace' || f.type === 'loggia' || f.type === 'balcony') ? [{ y: house.level(f.level).floor, bounds: boundsOf(f.rect) }] : []));
  return volumes.flatMap((v) => {
    if (v.level.spec.lookout) return [];
    const plain = (r: Bounds): Convex<EdgeKind> => rectangle(r.x0, r.z0, r.x1, r.z1, ['', '', '', '']), near = models.filter((m) => !m.beam && m.carriers.includes(v)), like = near[0] ?? models.find((m) => Math.abs(m.plate - v.top) < 0.6);
    const over = [...volumes.filter((o) => o !== v && o.floor < v.top + 0.3 && o.top > v.top + 0.15).map((o) => plain(grown(o.bounds, 0.01))), ...decks.filter((d) => Math.abs(d.y - v.top) < 0.4).map((d) => plain(d.bounds)), ...models.filter((m) => !m.beam && m.plate < v.top + 0.6).flatMap((m) => {
      // Beyond the wall under a gable there is only the roof's overhang, high above.
      const ends = SIDES.filter((s) => (m.ends[s] === 'gable' || m.ends[s] === 'high') && m.outside[s]).map((s) => inward(s, edgeOf(m.walls, s)));
      return m.faces.flatMap((f) => { const h = top(m, f); return [{ ...h, c: h.c - v.top + 0.4 }, ...ends].reduce<Convex<EdgeKind> | null>((left, l) => left && keep(left, l, ''), f.whole) ?? []; });
    })];
    const earlier = volumes.slice(0, volumes.indexOf(v)).filter((o) => Math.abs(o.top - v.top) < 0.012).map((o) => plain(o.bounds));
    return without(plain(v.bounds), [...over, ...earlier]).shapes.filter((s) => sizeOf(s.outline) > 0.02).map(({ outline }): Roof => {
      const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]), x = Math.min(...xs), z = Math.min(...zs);
      return { over: { x, z, w: Math.max(...xs) - x, d: Math.max(...zs) - z }, y: v.top, type: 'flat', parapet: 0, overhang: 0, ...(like?.roof.color ? { color: like.roof.color } : {}), ...(like?.roof.trim ? { trim: like.roof.trim } : {}) };
    });
  });
}
export function planRoofs(house: House, roofs: readonly Roof[]): RoofModel[] {
  const volumes = volumesOf(house), models: RoofModel[] = [];
  roofs.forEach((roof, i) => {
    // Thin strips laid on top of each other make one beam.
    const last = models[models.length - 1], a = last?.roof.over, b = roof.over;
    if (last && a && last.type === 'shed' && last.beam && b.x === a.x && b.z === a.z && b.w === a.w && b.d === a.d && roof.pitch === last.roof.pitch && roof.y - last.roof.y - last.deck < 0.05 && roof.y > last.roof.y) last.deck = roof.y - last.roof.y + BEAM;
    else models.push(draft(house, roof, i, volumes, roofs));
  });
  const fits = models.map((m): Fit => (m.type === 'gable' ? dying(m, models) : m.type === 'hip' ? climbing(m, models) : null) ?? { reach: {} });
  fits.forEach((fit, i) => { const m = models[i]!; if (Object.keys(fit.reach).length > 0) models[i] = draft(house, m.roof, m.index, volumes, roofs, fit); });
  for (let again = true, k = 0; again && k < 3; k++) {
    const hangs = models.map((m) => level(m, models) ?? short(m, models));
    again = hangs.some(Boolean);
    hangs.forEach((hang, i) => { const m = models[i]!, fit = fits[i]!; if (hang) { fit.hang = { ...fit.hang, ...hang }; models[i] = draft(house, m.roof, m.index, volumes, roofs, fit); } });
  }
  for (const m of models) {
    const lid = m.type === 'flat' ? models.filter((o) => o.type === 'flat' && o.plate > m.plate && o.plate - m.plate < 0.5 && Math.abs(o.over.x0 - m.over.x0) + Math.abs(o.over.x1 - m.over.x1) + Math.abs(o.over.z0 - m.over.z0) + Math.abs(o.over.z1 - m.over.z1) < 0.3)[0] : undefined;
    // A slab right under another one is the lower half of a deep eave.
    if (lid) { m.deck = lid.plate - m.plate; m.cover = 0; m.lidded = true; }
  }
  for (const m of models) m.placed = placeOn(house, m, models);
  for (const m of models) { const curbs = curbsOf(m); for (const f of m.faces) f.cuts = [...cutsFor(house, m, f, models, curbs), ...solidsAt(house, f.side === null ? top(m, f) : f.under, -0.02)]; }
  // A scrap of one roof that shows through another one is left to the other, the highest of them.
  for (const m of models) for (const f of m.faces) for (const { outline, holes } of without(f.whole, f.cuts).shapes) {
    if (sizeOf(outline) > SCRAP || holes.length > 0) continue;
    for (const scrap of pieces<EdgeKind>(outline, 'under')) {
      const x = scrap.points.reduce((sum, p) => sum + p[0], 0) / 3, z = scrap.points.reduce((sum, p) => sum + p[1], 0) / 3, here = at(top(m, f), x, z);
      const others = models.filter((o) => o !== m).flatMap((o) => o.faces.map((g) => ({ g, y: at(top(o, g), x, z) }))).filter(({ g, y }) => Math.abs(y - here) < 0.35 && inside(g.whole, x, z, 0)).sort((p, q) => q.y - p.y);
      if (others.length === 0) continue;
      f.cuts.push(scrap);
      const { g } = others[0]!;
      g.cuts = g.cuts.flatMap((c) => (inside(c, x, z, 0) ? spared(c, scrap) : [c]));
    }
  }
  for (const m of models) for (const f of m.faces) f.region = visible(f, f.whole);
  for (const m of models) {
    const apart = models.filter((o) => comesApart(house, m, o));
    if (m.beam || m.lidded || apart.length === 0) continue;
    const open = house.levels.flatMap((l) => l.rooms).filter((r) => r.indoor && underRoof(r)).map((r) => grown(boundsOf(r.bounds), WALL_OUT)), attics = volumes.filter((v) => v.level.spec.knee !== undefined), curbs = curbsOf(m), rest = models.filter((o) => !apart.includes(o));
    const rooms = apart.flatMap((o) => [...open.filter((r) => meets(r, planOf(o), 0.05)), ...attics.filter((v) => v.level === storeyUnder(house, o)).map((v) => grown(v.bounds, WALL_OUT))]).map((r) => rectangle<EdgeKind>(r.x0, r.z0, r.x1, r.z1, ['', '', '', '']));
    for (const f of m.faces) {
      // A room that is open up to the other roof reaches through it.
      const kept = [...cutsFor(house, m, f, rest, curbs), ...solidsAt(house, f.side === null ? top(m, f) : f.under, -0.02), ...rooms];
      f.covered = cutsFor(house, m, f, apart, []).flatMap((cut, i, all) => { const part = overlap(f.whole, cut), left = part && sound(without(part, [...kept, ...all.slice(0, i)])); return left && left.shapes.length > 0 ? [left] : []; });
    }
  }
  return models;
}
/** Whether the other of two roofs, one over the other, stands on another storey. */
function comesApart(house: House, m: RoofModel, o: RoofModel): boolean {
  const floor = (r: RoofModel): number => Math.max(-Infinity, ...[storeyUnder(house, r)?.floor ?? -Infinity, ...r.carriers.map((v) => v.floor)]), apart = Math.abs(floor(m) - floor(o));
  return Number.isFinite(apart) && apart > 2 && meets(m.over, o.over, 0.05);
}
/** Where a roof ends on some sides, its pitch, and how far its eaves hang over, where these follow from its neighbors. */
interface Fit { reach: Partial<Record<Side, number>>; pitch?: number; hang?: Partial<Record<Side, number>> }
/** Eaves that carry on along one wall hang over equally far, and two that face each other over a room meet. */
function level(m: RoofModel, models: readonly RoofModel[]): Fit['hang'] | null {
  const out: Partial<Record<Side, number>> = {}, reach = (o: RoofModel, s: Side): number => Math.abs(edgeOf(o.over, s) - edgeOf(o.walls, s));
  for (const s of SIDES) {
    if (m.ends[s] !== 'eave' || m.beam || m.type === 'glass' || m.carriers.length === 0) continue;
    const along = s === 'N' || s === 'S', sign = s === 'N' || s === 'W' ? -1 : 1;
    if (!m.outside[s]) {
      const apart = models.filter((o) => o !== m && o.type !== 'glass' && !o.beam && o.ends[OPPOSITE[s]] === 'eave' && !o.outside[OPPOSITE[s]] && Math.abs(o.plate - m.plate) < 0.02 && (along ? o.walls.x0 < m.walls.x1 && o.walls.x1 > m.walls.x0 : o.walls.z0 < m.walls.z1 && o.walls.z1 > m.walls.z0)).map((o) => sign * (edgeOf(o.over, OPPOSITE[s]) - edgeOf(m.over, s))).filter((d) => d > 0.004 && d < 0.8);
      if (apart.length > 0) out[s] = reach(m, s) + Math.min(...apart) / 2;
      continue;
    }
    const far = Math.max(...models.filter((o) => o.type !== 'glass' && !o.beam && o.ends[s] === 'eave' && o.outside[s] && Math.abs(o.plate - m.plate) < 0.02 && Math.abs(edgeOf(o.walls, s) - edgeOf(m.walls, s)) < 0.02 && (along ? o.walls.x0 < m.walls.x1 + 0.3 && o.walls.x1 > m.walls.x0 - 0.3 : o.walls.z0 < m.walls.z1 + 0.3 && o.walls.z1 > m.walls.z0 - 0.3)).map((o) => reach(o, s)));
    if (far - reach(m, s) > 0.004 && far - reach(m, s) < 0.13) out[s] = far;
  }
  return Object.keys(out).length > 0 ? out : null;
}
/** A high edge that would just break through the eave of another roof stops short of it. */
function short(m: RoofModel, models: readonly RoofModel[]): Fit['hang'] | null {
  const s = m.high, face = m.faces[0], edge = edgeOf(m.over, s), wall = edgeOf(m.walls, s);
  if (m.type !== 'shed' || m.beam || !face || m.ends[s] !== 'high' || !m.outside[s]) return null;
  const strip: Bounds = s === 'N' ? { ...m.over, z1: wall } : s === 'S' ? { ...m.over, z0: wall } : s === 'E' ? { ...m.over, x0: wall } : { ...m.over, x1: wall };
  const poke = Math.max(0, ...models.filter((o) => o !== m && !o.beam && o.type !== 'glass' && o.type !== 'flat' && meets(strip, o.over, 0.02)).flatMap((o) => { const c = meet(strip, o.over); return [c.x0, c.x1].flatMap((x) => [c.z0, c.z1].filter((z) => !m.rising.some((v) => within(v.bounds, x, z, WALL_OUT - 0.01))).map((z) => m.top(x, z) - o.top(x, z))); }));
  const left = Math.abs(edge - wall) - (poke + 0.01) / face.tan;
  return poke > 0 && poke < 0.2 && left > 0.03 ? { [s]: left } : null;
}
/** Where a wing that is to run into the slope beside it meets that slope, if its ridge stands free at the end it was given. */
function meeting(m: RoofModel, s: Side, models: readonly RoofModel[]): number | null {
  const along = s === 'E' || s === 'W', middle = along ? (m.walls.z0 + m.walls.z1) / 2 : (m.walls.x0 + m.walls.x1) / 2, edge = edgeOf(m.over, s), sign = s === 'E' || s === 'S' ? 1 : -1, point = (t: number): Vec2 => (along ? [edge + sign * t, middle] : [middle, edge + sign * t]);
  const beside = models.filter((o) => o !== m && !o.beam && o.type !== 'glass' && o.type !== 'flat' && within(o.walls, ...point(0.05))), met = (t: number): boolean => beside.some((o) => within(o.walls, ...point(t)) && o.top(...point(t)) > m.top(...point(t)) - 0.02);
  // The next piece of the same roof goes on by itself.
  if (met(0.05) || beside.some((o) => o.type === 'gable' && o.ridge === m.ridge && Math.abs((along ? o.walls.z0 + o.walls.z1 : o.walls.x0 + o.walls.x1) / 2 - middle) < 0.3)) return null;
  let far = 0.05;
  while (!met(far)) if ((far += 0.05) > 5) return null;
  let near = far - 0.05;
  for (let i = 0; i < 12; i++) { const t = (near + far) / 2; if (met(t)) far = t; else near = t; }
  return edge + sign * far;
}
/** A hip that ends at the wall of a storey whose own slope starts lower than its top climbs on up to that slope. */
function climbing(m: RoofModel, models: readonly RoofModel[]): Fit {
  const fit: Fit = { reach: {} };
  for (const s of SIDES) { const far = m.ends[s] === 'abut' ? meeting(m, s, models) : null; if (far !== null) fit.reach[s] = far + (s === 'E' || s === 'S' ? 0.15 : -0.15); }
  return fit;
}
/** A wing's roof runs on until it dies into the slope it meets, also from a wall that stands over a lower one. A ridge that would just clear the other one is lowered under it. */
function dying(m: RoofModel, models: readonly RoofModel[]): Fit | null {
  const fit: Fit = { reach: {} }, along = m.ridge === 'x', middle = along ? (m.walls.z0 + m.walls.z1) / 2 : (m.walls.x0 + m.walls.x1) / 2, size = along ? m.walls.x1 - m.walls.x0 : m.walls.z1 - m.walls.z0;
  for (const s of along ? ['E', 'W'] as const : ['N', 'S'] as const) {
    if (m.carriers.length === 0) continue;
    if (m.ends[s] === 'abut') { const far = meeting(m, s, models); if (far !== null) fit.reach[s] = far; }
    if (m.ends[s] !== 'gable') continue;
    const from = edgeOf(m.walls, s), sign = s === 'E' || s === 'S' ? 1 : -1, point = (t: number): Vec2 => (along ? [from + sign * t, middle] : [middle, from + sign * t]), ridge = m.top(...point(-size / 2));
    const free = m.outside[s], corners = (along ? [m.walls.z0, m.walls.z1] : [m.walls.x0, m.walls.x1]).map((v): Vec2 => (along ? [from, v] : [v, from])), stands = (o: RoofModel): boolean => o.plate < m.plate - 0.05 && corners.every((p) => within(o.over, ...p) && o.top(...p) > m.plate - 1.2);
    const others = models.filter((o) => o !== m && (o.type === 'hip' || o.type === 'shed' || o.type === 'gable') && !o.beam && (o.type === 'hip' || o.ridge !== m.ridge) && (free ? stands(o) : Math.abs(o.plate - m.plate) < 0.7));
    let peak = -Infinity, at = 0, met = Infinity, seen = false;
    for (let t = -size / 2; t <= 5 && met === Infinity; t += 0.05) {
      const [x, z] = point(t), h = Math.max(-Infinity, ...others.filter((o) => within(o.over, x, z)).map((o) => o.top(x, z)));
      if (h > peak + 1e-6) { peak = h; at = t; }
      if (h < ridge) seen = true; else if (seen) met = t;
    }
    if (met === Infinity && seen && !free && ridge - peak < 0.6 && at > Math.max(-1.5, -size / 2 + 0.01)) {
      const base = m.plate + m.deck + m.cover, k = (peak - 0.05 - base) / (ridge - base);
      if (m.roof.pitches || k < 0.6) continue;
      fit.pitch = Math.atan(tangent(m.roof.pitch ?? DEFAULTS.gable) * k) * 180 / Math.PI;
      met = at;
    }
    if (met < Infinity) fit.reach[s] = from + sign * Math.min(met + 0.3, Math.max(at, met));
  }
  return Object.keys(fit.reach).length > 0 ? fit : null;
}
/** The visible part of a patch of a face, less what else is taken out of it. */
export const visible = (f: RoofFace, patch: Convex<EdgeKind>, more: readonly Convex<EdgeKind>[] = [], least = SCRAP): Region<EdgeKind> => sound(without(patch, [...f.cuts, ...more]), least);
/** The rooms and walls that a sheet at a height would pass through. What lies on their ceilings stays, or what is within `slack` under them. */
export function solidsAt(house: House, h: Linear, slack = 0.012): Convex<EdgeKind>[] {
  return volumesOf(house).flatMap((v) => {
    const r = grown(v.bounds, WALL_OUT - 0.01), under = keep(rectangle<EdgeKind>(r.x0, r.z0, r.x1, r.z1, ['under', 'under', 'under', 'under']), { a: -h.a, b: -h.b, c: Math.min(v.level.ceiling, v.top) + slack - h.c }, 'under'), over = under && keep(under, { ...h, c: h.c - v.floor + 0.1 }, 'under');
    return over ? [over] : [];
  });
}
/** Area of a piece of roof too small to stand on its own. */
export const SCRAP = 0.07;
export const sizeOf = (ring: readonly Vec2[]): number => Math.abs(ring.reduce((sum, p, i) => { const q = ring[(i + 1) % ring.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/** A cut without the part that another convex shape covers. */
function spared(cut: Convex<EdgeKind>, by: Convex<EdgeKind>): Convex<EdgeKind>[] {
  const out: Convex<EdgeKind>[] = [];
  let left: Convex<EdgeKind> | null = cut;
  by.points.forEach((p, i) => {
    const line = side(p, by.points[(i + 1) % by.points.length]!), outer = left && keep(left, scaled(line, -1, 0), 'under');
    if (outer) out.push(outer);
    left = left && keep(left, line, 'under');
  });
  return out;
}
/** Leaves out slivers, which would show as specks. */
function sound(region: Region<EdgeKind>, least = SCRAP): Region<EdgeKind> {
  const shapes = region.shapes.filter((s) => sizeOf(s.outline) > least);
  if (shapes.length === region.shapes.length) return region;
  const points = new Set(shapes.flatMap((s) => [...s.outline, ...s.holes.flat()]));
  return { shapes, edges: region.edges.filter((e) => points.has(e.a) && points.has(e.b)) };
}

/** Where gables that rise from the wall below break the eave that would pass in front of them, as far as they stand above it. One at a corner of the building takes the whole corner. */
export function broken(m: RoofModel, f: RoofFace, others: readonly RoofModel[]): Convex<EdgeKind>[] {
  if (f.side === null || m.beam) return [];
  const out: Convex<EdgeKind>[] = [];
  for (const o of others) for (const s of SIDES) {
    if (o === m || o.beam || o.type === 'glass' || o.type === 'flat' || m.ends[s] !== 'eave' || o.ends[s] !== 'gable' || !o.outside[s] || Math.abs(o.plate - m.plate) >= 0.6 || Math.abs(edgeOf(o.walls, s) - edgeOf(m.walls, s)) >= 0.3) continue;
    const corners = SIDES.filter((t) => t !== s && t !== OPPOSITE[s] && o.ends[t] === 'eave' && Math.abs(edgeOf(o.walls, t) - edgeOf(m.walls, t)) < 0.05 && Math.abs(edgeOf(o.over, t) - edgeOf(m.over, t)) < 0.15), sign = s === 'N' || s === 'W' ? -1 : 1;
    if (s !== f.side && !corners.includes(f.side)) continue;
    const near = { [s]: edgeOf(m.over, s) + sign, [OPPOSITE[s]]: edgeOf(o.walls, s) } as Partial<Record<Side, number>>;
    for (const t of SIDES) near[t] ??= corners.includes(t) ? edgeOf(m.over, t) + (t === 'N' || t === 'W' ? -1 : 1) : edgeOf(o.walls, t);
    const whole = rectangle<EdgeKind>(near.W!, near.N!, near.E!, near.S!, ['under', 'under', 'under', 'under']), part = corners.length > 0 ? whole : o.faces.reduce<Convex<EdgeKind> | null>((left, g, k) => left && keep(left, minus(top(o, g), top(m, f)), `valley ${o.index} ${k}`), whole);
    if (part) out.push(part);
  }
  return out;
}
/** Whether a flat roof is there to be out on: the garden has laid a floor on it. */
export const isTerrace = (house: House, m: RoofModel): boolean => m.type === 'flat' && !m.lidded && house.walkable.some(({ rect: r, y, rise }) => {
  const x = r.x + r.w / 2, z = r.z + r.d / 2, up = y - m.top(x, z);
  return !rise && up > -0.05 && up < 0.5 && within(m.over, x, z) && !m.rising.some((v) => within(v.bounds, x, z, WALL_OUT));
});
/** The middle of an end of a roof, a little inside its edge. */
const endOf = ({ over: o }: RoofModel, s: Side): Vec2 => (s === 'N' || s === 'S' ? [(o.x0 + o.x1) / 2, edgeOf(o, s) + (s === 'N' ? 0.1 : -0.1)] : [edgeOf(o, s) + (s === 'W' ? 0.1 : -0.1), (o.z0 + o.z1) / 2]);
/** A roof that goes on past the edge of the one over it does not stop at that edge but a little way under it: the boards there stand back. */
const tucked = (m: RoofModel, o: RoofModel, s: Side): Linear => { const edge = inward(s, edgeOf(o.over, s)), past = (r: Bounds): number => -(edge.a + edge.b) * edgeOf(r, s) - edge.c; return { ...edge, c: edge.c - (past(o.walls) < -0.08 && past(m.over) > 0.08 ? 0.045 : 0) }; };
/** Whether a volume is a part of the storey that carries a roof, with walls of its own height. */
const partOf = (carriers: readonly Volume[], v: Volume): boolean => v.rect.h !== undefined && carriers.some((c) => c.level === v.level);
/** Everything that is taken out of a face: walls that rise through it, the curbs of skylights and dormers, and roofs that cover it. */
export function cutsFor(house: House, m: RoofModel, f: RoofFace, others: readonly RoofModel[], curbs: readonly Convex<EdgeKind>[]): Cut[] {
  const cuts: Cut[] = [...curbs], clip = m.roof.clip ?? true, here = top(m, f);
  if (clip) for (const v of m.rising) {
    // No sliver of an eave passes in front of a wall that stands almost at it.
    const g = grown(v.bounds, WALL_OUT), reach = (k: keyof Bounds, sign: 1 | -1): number => { const past = sign * (m.over[k] - g[k]); return m.type !== 'flat' && m.type !== 'glass' && past > 1e-6 && past < 0.12 ? m.over[k] + sign : g[k]; };
    const whole = rectangle<EdgeKind>(reach('x0', -1), reach('z0', -1), reach('x1', 1), reach('z1', 1), ['wall', 'wall', 'wall', 'wall']);
    // Over knee walls there is only the roof that covers them, one that runs on into a slope passes over the wall under that, and a slope over a somewhat higher part of its own storey stays whole where it lies over the walls of that.
    const cut = (v.level.spec.knee !== undefined && v.rect.h === undefined) || partOf(m.carriers, v) || SIDES.some((s) => m.ends[s] === 'abut' && within(v.bounds, ...endOf(m, s))) ? keep(whole, { a: -f.under.a, b: -f.under.b, c: v.top - f.under.c }, 'under') : whole;
    if (cut) cuts.push(cut);
  }
  cuts.push(...broken(m, f, others));
  for (const o of others) {
    if (o === m || o.type === 'glass' || o.beam || m.beam || (m.lidded && o.type === 'flat' && Math.abs(o.plate - m.plate - m.deck) < 1e-6)) continue;
    const level = Math.abs(o.plate - m.plate) < 0.6, walls = (g: RoofFace): Convex<EdgeKind>[] => (o.roof.clip ?? true ? o.rising.flatMap((v) => { const r = grown(v.bounds, WALL_OUT), whole = rectangle<EdgeKind>(r.x0, r.z0, r.x1, r.z1, ['under', 'under', 'under', 'under']); return (partOf(o.carriers, v) ? keep(whole, { a: -g.under.a, b: -g.under.b, c: v.top - g.under.c }, 'under') : whole) ?? []; }) : []);
    for (const [k, g] of o.faces.entries()) {
      // A roof of glass is thin and lies low against a thick one, whose eaves are taken away for the room under the glass: it goes on up to their edge.
      const stops = [...walls(g), ...broken(o, g, others), ...(m.type === 'glass' ? solidsAt(house, g.side === null ? top(o, g) : g.under, -0.02) : [])], there = top(o, g), above = minus(there, here), heights = g.whole.points.map((p) => at(above, p[0], p[1])), low = Math.min(...heights), high = Math.max(...heights), flush = high - low < 0.012;
      // Of two flush roofs one gives way.
      if (flush && (low < -0.02 || (low < 0.02 && o.index > m.index))) continue;
      const tag = `valley ${o.index} ${k}`, whole = { points: g.whole.points, tags: g.whole.tags.map((): EdgeKind => 'under') }, over = flush ? whole : keep(whole, above, tag);
      if (!over) continue;
      // Boards under an eave may dip into a slab and still lie over its underside.
      const dips = minus(g.under, f.under, o.lift - 0.02), push = (part: Convex<EdgeKind> | null, eaves: boolean, ...limits: Linear[]): void => {
        let left = part;
        for (const l of limits) left = left && keep(left, l, 'under');
        // Where a taller wall stands in the other roof there is no roof to hide this one.
        for (const piece of stops.reduce((all, r) => all.flatMap((c) => (overlap(c, r) ? spared(c, r) : [c])), left ? [left] : [])) {
          if (!eaves || m.type !== 'flat') { cuts.push(piece); continue; }
          const low = keep(piece, scaled(dips, -1, 0), 'under'), high = keep(piece, dips, 'under');
          if (low) cuts.push(low);
          if (high) cuts.push({ ...high, shallow: { ...g.under, c: g.under.c + o.lift } });
        }
      };
      push(over, false, ...SIDES.map((s) => inward(s, edgeOf(o.walls, s))), { ...here, c: here.c - o.plate + 0.6 });
      if (g.side === null) continue;
      for (const s of SIDES) {
        const beyond = scaled(inward(s, edgeOf(o.walls, s)), -1, 0);
        // The boards along an eave come down to the lower roof; under an open gable's overhang it shows.
        if (s === g.side) { if (level) push(over, true, beyond, ...SIDES.filter((t) => t !== s && t !== OPPOSITE[s] && (o.ends[t] === 'gable' || o.ends[t] === 'high') && o.outside[t]).map((t) => inward(t, edgeOf(o.walls, t))), scaled(above, -1, Math.max(0.45, o.deck + o.cover))); continue; }
        // It goes on as far as the boards over it; right under some that run along with it there is none.
        push(over, true, beyond, tucked(m, o, s), scaled(above, -1, o.deck + o.cover - o.lift + (Math.hypot(above.a, above.b) > 0.05 ? -0.006 : 0.02)));
      }
    }
  }
  return cuts;
}
/** What is left of a convex piece around a rectangle. */
export function around4(c: Convex<EdgeKind>, r: Bounds): Convex<EdgeKind>[] {
  if (!overlap(c, rectangle(r.x0, r.z0, r.x1, r.z1, ['', '', '', '']))) return [c];
  const out: Convex<EdgeKind>[] = [];
  let left: Convex<EdgeKind> | null = c;
  for (const s of SIDES) {
    const outside = left && keep(left, scaled(inward(s, edgeOf(r, s)), -1, 0), 'under');
    if (outside) out.push(outside);
    left = left && keep(left, inward(s, edgeOf(r, s)), 'under');
  }
  return out;
}
/** Height of a face's roofing. */
export const top = (m: RoofModel, f: RoofFace): Linear => ({ ...f.under, c: f.under.c + m.deck + m.cover });

/** From the underside of a roof to the sill above it: the roof itself, its flashing and the board under the sill. */
const UNDER_SILL = 0.36;
/** The pitch at which a gable roof stays under the windows of a wall it ends at, if that is not much flatter than it was given. */
function underWindows(house: House, r: Bounds, ridge: 'x' | 'z', plate: number, pitch: number): number {
  const half = (ridge === 'z' ? r.x1 - r.x0 : r.z1 - r.z0) / 2 + WALL_OUT, middle = ridge === 'z' ? (r.x0 + r.x1) / 2 : (r.z0 + r.z1) / 2, given = tangent(pitch);
  const ends: readonly Side[] = ridge === 'z' ? ['N', 'S'] : ['E', 'W'], above = house.holes.filter((h) => (h.kind === 'window' || h.kind === 'glass') && !h.beyond && ends.some((s) => h.run.side === OPPOSITE[s] && Math.abs(h.run.line - edgeOf(r, s)) < 0.3));
  const most = Math.min(...above.map((h) => {
    const rise = half - Math.max(0, Math.abs(h.at - middle) - h.w / 2 - 0.12), left = h.sill - UNDER_SILL - plate;
    return h.sill > plate + 0.3 && rise > 0 ? left / rise : Infinity;
  }));
  return most < given && most > given * 0.6 ? Math.atan(most) * 180 / Math.PI : pitch;
}

function draft(house: House, roof: Roof, index: number, volumes: readonly Volume[], roofs: readonly Roof[], fit: Fit = { reach: {} }): RoofModel {
  const type: RoofModel['type'] = roof.type === 'pent' ? 'shed' : roof.type === 'terracotta' ? 'hip' : roof.type === 'aframe-glass' ? 'glass' : roof.type ?? 'gable';
  const finish = roof.finish ?? (roof.type === 'terracotta' ? 'tile' : type === 'shed' ? 'seam' : type === 'flat' ? 'membrane' : 'shingle'), clip = roof.clip ?? true;
  const asked = boundsOf(roof.over), y = roof.y, near = volumes.filter((v) => Math.abs(v.top - y) < 0.25 && meets(v.bounds, asked, 0.05)).sort((p, q) => Math.abs(p.top - y) - Math.abs(q.top - y));
  const carriers = near.filter((v) => Math.abs(v.top - near[0]!.top) < 0.012), plate = carriers.length > 0 ? Math.max(y, carriers[0]!.top) : y, lines = carriers.length > 0 ? held(asked, carriers.map((v) => v.bounds), roof.overhang ?? 0, type !== 'flat') : { ...asked };
  // A storey with knee walls that stands on the same wall tops is this roof's attic.
  // In a design a shallow piece of its own storey that stands higher holds a window in the gable, under the slopes.
  const holds = (v: Volume): boolean => house.spec.asDrawn === true && v.rect.h !== undefined && Math.min(v.rect.w, v.rect.d) < 0.5 && carriers.some((c) => c.level === v.level);
  const ridge = roof.ridge ?? 'x', high = roof.high ?? 'N', gables: Side[] = ridge === 'x' ? ['E', 'W'] : ['N', 'S'], eaves: Side[] = ridge === 'x' ? ['N', 'S'] : ['E', 'W'];
  /** Height of its slopes before anything has been fitted: a part of the storey that is a little higher stands under them, or against them only where they are lower. */
  const low = type === 'flat' || type === 'glass' ? [] : type === 'shed' ? [OPPOSITE[high]] : type === 'hip' ? SIDES : eaves, foot = (x: number, z: number): number => plate + Math.min(...low.map((s) => at(inward(s, edgeOf(lines, s)), x, z) * tangent(roof.pitches?.[s] ?? roof.pitch ?? DEFAULTS[type])));
  const passes = (v: Volume, ...points: readonly Vec2[]): boolean => low.length > 0 && partOf(carriers, v) && points.every(([x, z]) => foot(x, z) > v.top);
  const under = (v: Volume): boolean => { const r = meet(grown(v.bounds, WALL_OUT), lines); return passes(v, [r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]); };
  const rising = volumes.filter((v) => !carriers.includes(v) && !holds(v) && !under(v) && v.floor < plate + 0.05 && v.top > plate + 0.15 && !(v.level.spec.knee !== undefined && v.rect.h === undefined && v.floor > plate - 0.2));
  const ends: Partial<Record<Side, End>> = {}, outside: Partial<Record<Side, boolean>> = {}, walled = new Set<Side>(), backed = new Set<Side>(), close = new Set<Side>(), told = roof.ends ?? {};
  const probe = (s: Side, share: number, out: number): Vec2 => (s === 'N' || s === 'S' ? [lines.x0 + (lines.x1 - lines.x0) * share, edgeOf(lines, s) + (s === 'S' ? out : -out)] : [edgeOf(lines, s) + (s === 'E' ? out : -out), lines.z0 + (lines.z1 - lines.z0) * share]);
  for (const s of SIDES) {
    const hits = [0.1, 0.3, 0.5, 0.7, 0.9].map((k) => { const [x, z] = probe(s, k, 0.05); return rising.find((v) => within(v.bounds, x, z) && !passes(v, [x, z])); });
    if (told[s] === 'abut') ends[s] = 'abut';
    // A canopy may reach past the corner of the wall behind it.
    if (hits.every(Boolean) || (carriers.length === 0 && hits.filter(Boolean).length > 2)) backed.add(s);
    if (hits.every(Boolean)) {
      ends[s] = 'abut'; walled.add(s);
      const stops = hits.map((v) => edgeOf(v!.bounds, OPPOSITE[s]));
      // Of walls that step back it reaches the farthest; the nearer ones are cut out of it.
      if (s === 'E') lines.x1 = Math.max(lines.x0 + 1, Math.min(lines.x1, Math.max(...stops))); else if (s === 'W') lines.x0 = Math.min(lines.x1 - 1, Math.max(lines.x0, Math.min(...stops)));
      else if (s === 'S') lines.z1 = Math.max(lines.z0 + 1, Math.min(lines.z1, Math.max(...stops))); else lines.z0 = Math.min(lines.z1 - 1, Math.max(lines.z0, Math.min(...stops)));
    } else if (!clip && hits.some(Boolean)) ends[s] = 'abut';
    // Beside the parapet of a flat roof a roof stops at the wall.
    if (type !== 'flat' && clip && !ends[s] && [0.25, 0.5, 0.75].some((k) => { const [x, z] = probe(s, k, 0.25); return roofs.some((o) => o !== roof && o.type === 'flat' && (o.parapet ?? 0.35) > 0 && Math.abs(o.y - y) < 1.2 && within(boundsOf(o.over), x, z)); })) { if (type === 'gable' ? eaves.includes(s) : type !== 'shed' || s === OPPOSITE[high]) ends[s] = 'abut'; else close.add(s); }
    outside[s] = carriers.length > 0 && [0.1, 0.3, 0.5, 0.7, 0.9].filter((k) => { const [x, z] = probe(s, k, 0.05); return !carriers.some((v) => within(v.bounds, x, z, 1e-6)); }).length >= 3 && !walled.has(s);
  }
  const given = fit.pitch ?? roof.pitch ?? DEFAULTS[type], pitch = type === 'gable' && !roof.pitches ? underWindows(house, lines, ridge, plate, given) : given;
  /** The slopes of an arch, eave by eave, from the foot up. */
  const arc = roof.arch && type === 'gable' ? arched(house, index, roof.arch, (ridge === 'x' ? lines.z1 - lines.z0 : lines.x1 - lines.x0) / 2 + WALL_OUT) : [];
  const slope = (s: Side): number => arc[0]?.tan ?? tangent(roof.pitches?.[s] ?? pitch), overhang = roof.overhang ?? 0;
  let faces: Side[] = type === 'flat' ? [] : type === 'hip' ? SIDES.filter((s) => !['gable', 'open', 'abut'].includes(told[s] ?? '')) : type === 'shed' ? [OPPOSITE[high]] : [...eaves, ...gables.filter((s) => told[s] === 'hip'), ...gables.filter((s) => told[s] === 'half-hip')];
  /** Gables with a slope of their own over their upper part. */
  const half = type === 'gable' ? gables.filter((s) => told[s] === 'half-hip') : [];
  if (type === 'hip') {
    // Against a taller wall a hip runs up to it instead of falling toward it, unless that would cover a window.
    const free = faces.filter((s) => !backed.has(s)), drop = faces.filter((s) => backed.has(s));
    if (drop.length === 1 && free.length === 3) {
      const s = drop[0]!, across = Math.abs(edgeOf(lines, s) - edgeOf(lines, OPPOSITE[s])) + WALL_OUT, along = (s === 'N' || s === 'S' ? lines.x1 - lines.x0 : lines.z1 - lines.z0) / 2 + WALL_OUT, reach = plate + Math.min(across * slope(OPPOSITE[s]), along * slope(s === 'N' || s === 'S' ? 'E' : 'N')) + 0.35;
      const covers = house.holes.some((h) => h.run.side === OPPOSITE[s] && Math.abs(h.run.line - edgeOf(lines, s)) < 0.3 && h.sill > plate - 0.3 && h.sill < reach && within(grown(lines, 0.3), s === 'N' || s === 'S' ? h.at : h.run.line, s === 'N' || s === 'S' ? h.run.line : h.at));
      if (!covers) faces = free;
    }
  }
  for (const s of SIDES) ends[s] ??= type === 'flat' ? 'edge' : faces.includes(s) && !half.includes(s) ? 'eave' : told[s] === 'open' ? 'open' : type === 'shed' && s === high ? 'high' : 'gable';
  for (const s of SIDES) if (fit.reach[s] !== undefined) ends[s] = 'abut';
  /** Where the next roof falls to the same line from the other side. The two part again right behind it. */
  const twin = (s: Side): boolean => type === 'gable' && eaves.includes(s) && roofs.some((o) => o !== roof && o.type === 'gable' && (o.ridge ?? 'x') === ridge && Math.abs(o.y - roof.y) < 0.02 && (o.pitch ?? 0) === (roof.pitch ?? 0) && Math.abs(edgeOf(boundsOf(o.over), OPPOSITE[s]) - edgeOf(asked, s)) < 0.02 && gables.every((g) => Math.abs(edgeOf(boundsOf(o.over), g) - edgeOf(asked, g)) < 0.02));
  // Under a folded roof the floor may step up on that line: then the wall of the lower part ends there, but the roof does not.
  for (const s of eaves) if (outside[s] && twin(s)) outside[s] = false;
  const kinds = ends as Record<Side, End>, open = outside as Record<Side, boolean>, sweep = new Set(roof.sweep ?? []), shift = (s: Side, by: number): number => edgeOf(lines, s) + (s === 'N' || s === 'W' ? -by : by);
  const make = (of: (s: Side) => number): Bounds => ({ x0: of('W'), z0: of('N'), x1: of('E'), z1: of('S') });
  // Slopes start from the outside face of the walls, so the rafters clear them. Pieces of one roof keep the same line where they meet.
  const start = make((s) => shift(s, carriers.length > 0 && !walled.has(s) && (open[s] || faces.includes(s)) ? WALL_OUT : 0)), walls = make((s) => shift(s, open[s] ? WALL_OUT : 0));
  // Where only a part of a side runs into something taller, the rest of it ends over the face of its own wall.
  const bared = (s: Side): boolean => carriers.length > 0 && !open[s] && Array.from({ length: 41 }, (_, i) => i / 40).some((k) => { const [x, z] = probe(s, k, 0.05); return carriers.some((v) => within(v.bounds, ...probe(s, k, -0.05))) && !volumes.some((v) => v.top > plate - 0.1 && v.floor < plate && within(v.bounds, x, z, carriers.includes(v) ? 0 : WALL_OUT)); });
  const reach = Object.fromEntries(SIDES.map((s): [Side, number] => {
    const built = Math.max(0, (s === 'N' || s === 'W' ? -1 : 1) * (edgeOf(asked, s) - edgeOf(lines, s)));
    if (kinds[s] === 'abut') return [s, bared(s) ? WALL_OUT : 0];
    if (close.has(s)) return [s, carriers.length > 0 ? VERGE : 0];
    // `over` may include the overhang already. Only one carried well past the walls, over a porch, keeps its whole reach.
    const own = joins(house, s, edgeOf(lines, s)) ? 0 : roof.overhangs?.[s], far = own === undefined && built > overhang + 0.15, wanted = own ?? (far ? Math.max(0.05, built - (open[s] ? WALL_OUT : 0)) : Math.max(built, overhang));
    if (type === 'flat') return [s, far || !open[s] ? wanted : overhang > 0 ? wanted : 0];
    if (carriers.length > 0 && !open[s]) return [s, kinds[s] === 'eave' ? (twin(s) ? 0.12 : 0.3) : Math.min(0.2, wanted) + 0.1];
    return [s, Math.max(carriers.length > 0 ? VERGE : 0, kinds[s] === 'gable' && !far ? roof.rake ?? Math.min(wanted, RAKE) : wanted)];
  })) as Record<Side, number>;
  const hang = fit.hang ?? {}, level = type === 'hip' ? SIDES.filter((s) => kinds[s] === 'eave' && open[s] && roof.overhangs?.[s] === undefined) : [], even = Math.max(Math.min(...level.map((s) => reach[s])), ...level.map((s) => hang[s] ?? 0));
  Object.assign(reach, hang, Object.fromEntries(level.map((s) => [s, even])));
  const over = make((s) => { const e = edgeOf(walls, s); return fit.reach[s] ?? e + (s === 'N' || s === 'W' ? -reach[s] : reach[s]); });
  const steepest = Math.max(0, ...faces.map(slope)), lean = Math.sqrt(1 + Math.pow(steepest, 2)), flat = type === 'flat';
  // Where a storey or a terrace opens onto a flat roof, its slab is the floor's own.
  const sunk = flat && ((carriers.length > 0 && house.levels.some((l) => l !== carriers[0]!.level && Math.abs(l.floor - plate) < 0.13)) || (house.spec.features ?? []).some((f) => (f.type === 'terrace' || f.type === 'loggia') && Math.abs(house.level(f.level).floor - plate) < 0.13 && f.rect !== undefined && meets(boundsOf(f.rect), over, 0.3)));
  const color = roofColor(house, roof, finish), clay = finish === 'shingle' && isFired(color);
  const beam = type === 'shed' && Math.min(roof.over.w, roof.over.d) < 0.4 && carriers.length === 0, cover = beam ? 0 : flat ? 0.012 : type === 'glass' ? 0.012 : Math.min(COVER[clay ? 'slate' : finish] * lean, finish === 'thatch' ? 0.6 : 0.09), deck = beam ? BEAM : flat ? SLAB_ROOF : type === 'glass' ? 0.07 * lean : Math.min(0.3, (roof.thick ?? 0.15) * lean), bottom = plate - (sunk ? SLAB_ROOF + cover - OVER : 0);
  // A steep slope is raised off the wall, so that the tops of all eaves lie at one height. Two that meet over a room stay above its ceiling.
  const heel = Object.fromEntries(SIDES.map((s) => [s, !faces.includes(s) || sweep.has(s) ? 0 : open[s] ? Math.max(0, reach[s] * slope(s) - DROP - (type === 'glass' ? 0 : deck + cover - 0.2)) : hang[s] !== undefined ? Math.max(0, (reach[s] - WALL_OUT) * slope(s)) : 0])) as Record<Side, number>;
  if (half.length > 0) {
    // The slope of a half hip starts as high over the wall as the gable is left to stand.
    const [p, q] = eaves as [Side, Side], wide = Math.abs(edgeOf(start, q) - edgeOf(start, p)), peak = (slope(p) * slope(q) * wide + slope(q) * heel[p] + slope(p) * heel[q]) / (slope(p) + slope(q)), share = Math.min(0.8, Math.max(0.15, roof.halfHip ?? 0.4));
    for (const s of half) heel[s] = peak * (1 - share);
  }
  const planes: RoofFace[] = flat ? [{ side: null, tan: 0, under: { a: 0, b: 0, c: bottom }, whole: rectangle<EdgeKind>(over.x0, over.z0, over.x1, over.z1, ['N', 'E', 'S', 'W']), cuts: [], region: { shapes: [], edges: [] }, covered: [] }]
    : faces.flatMap((s) => (arc.length > 0 ? arc : [{ tan: slope(s), up: 0 }]).map(({ tan, up }) => ({ s, tan, up }))).map(({ s, tan, up }) => ({ side: s, tan, under: scaled(inward(s, edgeOf(start, s)), tan, plate + heel[s] + up), whole: rectangle<EdgeKind>(over.x0, over.z0, over.x1, over.z1, ['N', 'E', 'S', 'W']), cuts: [], region: { shapes: [], edges: [] }, covered: [] }));
  const shaped = planes.flatMap((f, i) => { let whole: Convex<EdgeKind> | null = f.whole; planes.forEach((g, k) => { if (k !== i && whole) whole = keep(whole, minus(g.under, f.under), `fold ${k}`); }); return whole ? [{ ...f, whole }] : []; });
  const model: RoofModel = {
    index, roof, type, finish, color, clay, plate, carriers, walls, over, ends: kinds, outside: open, heel, ridge, high, deck, cover, beam, lift: TAILS[house.palette.style.key] !== undefined && !flat && type !== 'glass' && !beam && !isSheet(finish) && roof.soffit === undefined ? deck * 0.55 : 0, lidded: false, faces: shaped, rising, placed: { dormers: [], skylights: [], stack: null },
    under: (x, z) => Math.min(...planes.map((f) => at(f.under, x, z))), top: (x, z) => model.under(x, z) + model.deck + model.cover,
    faceAt: (x, z) => shaped.reduce((p, q) => (at(p.under, x, z) <= at(q.under, x, z) ? p : q)),
  };
  // Folds name faces by their place in the list, which shrinks when a face has no room.
  if (shaped.length < planes.length) for (const f of shaped) f.whole.tags = f.whole.tags.map((t) => (t.startsWith('fold ') ? `fold ${shaped.findIndex((g) => g.side === planes[Number(t.slice(5))]!.side)}` : t));
  return model;
}

/** The flat strips that make half of an arch over `half` metres: their slopes, and how high each would start at its foot. */
function arched(house: House, index: number, rise: number, half: number): { tan: number; up: number }[] {
  if (rise < half * 0.12 || rise > half * 0.75) { house.problem(`roof ${index}: an arch over ${(2 * half).toFixed(1)} rises ${(half * 0.12).toFixed(1)} to ${(half * 0.75).toFixed(1)}, not ${rise}`); rise = Math.min(half * 0.75, Math.max(half * 0.12, rise)); }
  const r = (half * half + rise * rise) / (2 * rise), turn = Math.asin(half / r), n = Math.max(4, Math.ceil(turn * 180 / Math.PI / 3.5)), point = (k: number): Vec2 => { const a = turn * (1 - k / n); return [half - r * Math.sin(a), rise - r + r * Math.cos(a)]; };
  return Array.from({ length: n }, (_, k) => { const [d, y] = point(k), [e, z] = point(k + 1), tan = (z - y) / (e - d); return { tan, up: y - d * tan }; });
}

/** The orange of fired clay, which no asphalt or wood has. */
const isFired = (color: string): boolean => { const n = Number.parseInt(color.slice(1), 16); return (n >> 16) - (n & 255) > 90; };
function roofColor(house: House, roof: Roof, finish: RoofFinish): string {
  return roof.color ?? (finish === 'slate' ? '#4b5058' : finish === 'shake' ? '#6e5a47' : finish === 'zinc' ? '#8d9496' : finish === 'thatch' ? '#8f8066' : finish === 'tile' && lightnessOf(house.palette.roof) > 0.5 ? '#ad5a38' : house.palette.roof);
}
