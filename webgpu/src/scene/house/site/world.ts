import { hashSeed } from '../../noise';
import type { Vec2 } from '../../geometry/MeshBuilder';
import { countryOf, type Country } from '../../landscape/country';
import { landHeight, naturalGround, streetHeight, type Pad } from '../../landscape/land';
import { insideOutline } from '../../landscape/outline';
import { lotHeight } from '../../landscape/lotGround';
import { closeRim } from '../../landscape/rim';
import type { Rect } from '../../schema/HomeSpec';
import { rowOf } from '../joined';
import { standoff } from '../overview';
import type { Side } from '../types';
import { floodOf, type Flood } from './flood';
import type { Garden } from './garden';
import { outlineOf } from './garden';
import { box, clamp, gap, grownRect, offsetLine, overlapping, resample, segmentDistance, smoothLine, wobble, type Outline } from './shapes';

type Span = readonly [from: number, to: number];
export type Context = 'suburb' | 'city' | 'forest' | 'desert' | 'waterfront' | 'rural' | 'hillside';
export type Edge = 'bank' | 'wall' | 'beach';
export type FarBank = 'trees' | 'houses' | 'docks' | 'hills' | 'none';

/** Zone of everything beyond the lot: lit by the sun and the sky alone. */
export { SKY } from '../sky';
const TURN: Readonly<Record<Side, number>> = { S: 0, E: 90, N: 180, W: 270 };
const NEXT: Readonly<Record<Side, Side>> = { S: 'E', E: 'N', N: 'W', W: 'S' };

/** Strips of a street, as distances from the lot line outward. */
export interface Street { walk: Span | null; verge: Span; curb: Span; road: Span; farCurb: Span; farVerge: Span; farWalk: Span | null; /** Beyond this lie the plots across the street. */ end: number; /** A country lane: gravel shoulders in place of curbs. */ lane: boolean; paving: { material: string; color?: string | undefined } }
/** Open water beside the lot. `line` is the top of its near shore, with the water on its left. */
export interface Shore { sides: Side[]; kind: string; line: Outline; far: Outline; width: number; edge: Edge; farBank: FarBank; level: number }
/** A drive that crosses the walk, as a span along the street. */
export interface Apron { from: number; to: number; near: boolean }

/** How far a street is built each way, and heights of its parts over the lot. */
export const REACH = 270, WALK_Y = 0.02, GUTTER_Y = -0.15, CROWN_Y = -0.055;

/** Metres beside the front that stay in sight as well. */
const BESIDE = 1.5;
/** How far to the side the opening view stands, best first. */
const ASLANT: readonly number[] = [0.62, 0.5, 0.4, 0.3, 0.2, 0.1, 0.03];

/** The land around the lot, laid out in a frame of its own: x runs along the street and z out to it. */
export class World {
  readonly turn: number;
  private readonly side: Side;
  private surface: ((x: number, z: number) => number) | null = null;
  private around: { of: unknown; cuts: number; country: Country | null } | null = null;
  /** Half the lot along the street, and from its middle to the street. */
  readonly half: number;
  readonly front: number;
  readonly context: Context;
  readonly street: Street | null;
  readonly shores: Shore[] = [];
  readonly aprons: Apron[] = [];
  /** Where people cross the road, along it; null outside a city. */
  crossing: number | null = null;
  /** Plots already built on, in the world's own axes. */
  readonly built: Rect[] = [];
  /** From the opening view to the house: past the houses beside it, and kept clear of trees and lamps. */
  readonly sight: readonly [Vec2, Vec2];
  /** The same from the usual side as well, where a home opens from another: the pictures of it are taken there. */
  private readonly sights: readonly (readonly [Vec2, Vec2])[];

  constructor(readonly g: Garden) {
    const { house } = g, { lot, entry } = house.spec, side: Side = lot.street && lot.street !== 'none' ? lot.street as Side : entry.side as Side, wide = side === 'S' || side === 'N';
    this.side = side;
    this.turn = TURN[side];
    this.half = (wide ? lot.w : lot.d) / 2;
    this.front = (wide ? lot.d : lot.w) / 2;
    this.context = (lot.context ?? (lot.ground === 'urban' ? 'city' : lot.ground === 'waterfront' ? 'waterfront' : lot.ground === 'desert' ? 'desert' : lot.ground === 'forest' ? 'forest' : 'suburb')) as Context;
    this.street = lot.street === 'none' ? null : this.planStreet();
    this.planShores(side);
    if (this.street) this.planAprons();
    if (this.street && this.city) this.crossing = [this.half + 5, -this.half - 5, this.half + 11, -this.half - 11].find((c) => !this.aprons.some((a) => a.near && c > a.from - 4 && c < a.to + 4)) ?? null;
    const f = house.footprint, middle: Vec2 = [f.x + f.w / 2, f.z + f.d / 2], reach = standoff(house, this.side), out = this.at(this.aslant(middle, reach), 1);
    // The homes of the site have been looked at from all around beforehand: scripts/aim/outside.ts.
    const told = house.spec.landings?.outside?.[0], usual: readonly [Vec2, Vec2] = [[middle[0] + out[0] * reach, middle[1] + out[1] * reach], middle];
    this.sight = house.sight = told ? [[told[0], told[1]], middle] : usual;
    this.sights = [...(told ? [this.sight, usual] : [usual]), ...(lot.shows ? [[[lot.shows.eye[0], lot.shows.eye[2]], middle] as const] : [])];
  }

  /** Metres from the street at which the houses beside the lot begin, and what that varies by. */
  get setback(): readonly [number, number] {
    const { setback } = this.g.house.spec.lot;
    return [(typeof setback === 'number' ? setback : this.city ? 1.6 : 6) + (this.context === 'rural' ? 5 : 0), this.city ? 0.3 : 1.6];
  }

  /** How far to the side of the front the opening view stands, for one metre before it: as far as the houses beside the lot, which may stand forward of this one, leave its front in sight. */
  private aslant(middle: Vec2, reach: number): number {
    // A home near the end of its row is looked at along the row.
    const row = rowOf(this.g.house), way = (row?.left ?? 0) > (row?.right ?? 0) ? -1 : 1;
    if (!this.street) return way * ASLANT[0]!;
    const { x, z, w, d } = this.g.house.footprint, corners = [this.local([x, z]), this.local([x + w, z + d])], left = Math.min(corners[0]![0], corners[1]![0]), right = Math.max(corners[0]![0], corners[1]![0]), front = Math.max(corners[0]![1], corners[1]![1]);
    const [from, varies] = this.setback, line = this.front - from + varies / 2, edge = this.half + (this.city ? 0.6 : 3), [mx, mz] = this.local(middle), ez = mz + reach;
    if (front >= line || ez <= line) return way * ASLANT[0]!;
    // Where the ray to the near corner of the front passes the front of the house next door.
    const free = (by: number): boolean => { const ex = mx + by * reach, corner = by > 0 ? right + BESIDE : left - BESIDE; return Math.abs(ex + (corner - ex) * (ez - line) / (ez - front)) < edge; };
    return ASLANT.flatMap((by) => [way * by, -way * by]).find(free) ?? way * ASLANT.at(-1)!;
  }

  /** Height of the street, and of all that stands along it, `x` metres along it from the middle of the lot. */
  level(x: number): number { return (this.road ??= this.planRoad())(x); }
  private road: ((x: number) => number) | null = null;
  private planRoad(): (x: number) => number {
    const { house: { grade, spec: { lot } } } = this.g;
    if (!lot.land || !this.street) return () => grade;
    const height = streetHeight({ w: lot.w, d: lot.d, street: this.side, grade, land: lot.land }), [east, south] = this.at(1, 0), way = east + south;
    return (x) => height(way * x);
  }
  /** Builds something along the street, all of it at one height; where the street climbs it climbs with it. */
  alongStreet(build: (y: number) => void): void {
    const { b, house: { grade, land } } = this.g;
    if (land) b.drape((x, z) => this.level(this.local([x, z])[0]), () => build(0)); else build(grade);
  }
  /** Lays something over the ground around the lot, wherever that lies. `build` gets the height that level ground has. */
  overGround(build: (y: number) => void): void {
    const { house: { grade, land } } = this.g;
    if (land) this.drape(() => build(0)); else build(grade);
  }
  /** The same for what is only ever built where land is not level. */
  drape(build: () => void): void { this.g.b.drape(this.ground, build); }
  /** A strip along the street that one can walk on, `over` its height. */
  strip(x0: number, x1: number, z0: number, z1: number, over: number): void {
    const { house } = this.g, rect = this.rect(x0, x1, z0, z1), [east, south] = this.at(1, 0), low = this.level(east + south > 0 ? x0 : x1), high = this.level(east + south > 0 ? x1 : x0);
    house.walkable.push(low === high ? { rect, y: low + over } : { rect, y: low + over, rise: { axis: east !== 0 ? 'x' : 'z', y1: high + over } });
  }
  /** Makes ground beyond the lot level or graded. What the lot itself needs lies over it. */
  grade(pads: readonly Pad[]): void {
    const { lot } = this.g.house.spec;
    if (!lot.land || pads.length === 0) return;
    lot.land = { ...lot.land, pads: [...pads, ...lot.land.pads ?? []] };
    this.surface = null;
  }
  /** Whether a place `by` metres wide on each side lies on the fine ground around the lot. Only there can it be made level. */
  fine([x, z]: Vec2, by: number): boolean { const { west, east, north, south } = closeRim(this.g.house.spec.lot as Parameters<typeof closeRim>[0]); return x - by > -west && x + by < east && z - by > -north && z + by < south; }
  /** The country around a lot that is not level. */
  get country(): Country | null {
    const { house: { grade, cuts, spec: { lot } } } = this.g;
    if (!lot.land) return null;
    // Fences and gardens ask at every step.
    if (this.around?.of !== lot.land || this.around.cuts !== cuts.length) this.around = { of: lot.land, cuts: cuts.length, country: countryOf({ w: lot.w, d: lot.d, grade, context: this.context, street: this.street ? this.side : null, cuts, land: lot.land }) };
    return this.around.country;
  }

  /** Hands the terrain the bed of the street and of the water. */
  dig(): void {
    const { cuts } = this.g.house, { street, front } = this;
    const climb = this.g.house.spec.lot.land?.street?.climb ?? 0, [east, south] = this.at(1, 0);
    if (street) cuts.push({ outline: [[-REACH, street.curb[0]], [REACH, street.curb[0]], [REACH, street.farCurb[1]], [-REACH, street.farCurb[1]]].map(([x, z]) => this.at(x!, front + z!)), y: this.level(0) - 0.4, bank: 0, ...(climb !== 0 && { fall: [Math.abs(east) * climb, Math.abs(south) * climb] as Vec2 }) });
    for (const { line, far, edge, level } of this.shores) cuts.push({ outline: [...line, ...[...far].reverse()], y: level - (edge === 'wall' ? 1.6 : 1.25), bank: { bank: -4.6, wall: -0.3, beach: -17 }[edge], water: { level, edge } });
  }

  /** The land as it will lie, for whatever stands beyond the lot. Dig first. */
  get ground(): (x: number, z: number) => number {
    const { house: { grade, cuts, spec: { lot } } } = this.g;
    return this.surface ??= lotHeight({ seed: hashSeed(this.g.house.spec.id), w: lot.w, d: lot.d, grade, context: this.context, street: this.street ? this.side : null, cuts, ...(lot.land && { land: lot.land }) });
  }

  get city(): boolean { return this.context === 'city'; }
  /** How far a natural shore wanders off the line of the lot, in metres: whatever closes a garden ends that much sooner. */
  get strays(): number { return this.shores.some((s) => s.edge !== 'wall') ? 1.9 : 0; }
  /** A point of the street's frame in the world. */
  at(x: number, z: number): Vec2 { const a = this.turn * Math.PI / 180, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); return [x * c + z * s, z * c - x * s]; }
  /** A point of the world in the street's frame. */
  local([x, z]: Vec2): Vec2 { const a = this.turn * Math.PI / 180, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); return [x * c - z * s, x * s + z * c]; }
  rect(x0: number, x1: number, z0: number, z1: number): Rect { return box([this.at(x0, z0), this.at(x1, z1)]); }

  private planStreet(): Street {
    const walkSpec = this.g.house.spec.lot.sidewalk as string | { material?: string; color?: string; width?: number } | undefined, lane = this.context === 'rural' && !walkSpec, own = typeof walkSpec === 'object' ? walkSpec : { material: walkSpec }, w = lane || own.material === 'none' ? 0 : clamp(own.width ?? 1.6, 0.6, 4);
    let at = 0;
    const next = (by: number): Span => { const from = at; at += by; return [from, at]; }, walk = w > 0 ? next(w) : null, verge = next(lane ? 0.5 : 1.4), curb = next(lane ? 0.9 : 0.16), road = next(lane ? 6 : this.city ? 10.4 : 7.4), farCurb = next(lane ? 0.9 : 0.16), farVerge = next(lane ? 0.5 : 1.4), farWalk = w > 0 ? next(w) : null;
    return { walk, verge, curb, road, farCurb, farVerge, farWalk, end: at, lane, paving: { material: own.material ?? 'concrete', color: own.color } };
  }

  private planAprons(): void {
    for (const { item } of this.g.entries) {
      if (item.type !== 'driveway') continue;
      const points = outlineOf(item).map((p) => this.local(p)), reach = Math.max(...points.map((p) => p[1]));
      if (reach < this.front - 1.6) continue;
      const xs = points.filter((p) => p[1] > reach - 0.7).map((p) => p[0]);
      this.aprons.push({ from: Math.min(...xs), to: Math.max(...xs), near: true });
    }
  }

  /** The lowest ground along some sides of the lot, where water beside it lies when nothing says how high. */
  private lowest(sides: readonly Side[]): number {
    const { grade, spec: { lot: { w, d, land } } } = this.g.house;
    if (!land) return grade;
    const natural = naturalGround({ ...this.g.house.spec.lot, grade, street: this.street ? this.side : null, land: { ...land, uneven: 0 } } as Parameters<typeof naturalGround>[0]);
    return Math.min(...sides.flatMap((side) => [-0.5, -0.25, 0, 0.25, 0.5].map((t) => (side === 'N' ? natural(t * w, -d / 2) : side === 'S' ? natural(t * w, d / 2) : side === 'W' ? natural(-w / 2, t * d) : natural(w / 2, t * d)))));
  }

  private planShores(street: Side): void {
    const raw = this.g.house.spec.lot.water as string | { kind?: string; sides?: Side[]; width?: number; farBank?: FarBank; edge?: Edge; y?: number } | undefined;
    if (!raw || raw === 'none') return;
    const own = typeof raw === 'object' ? raw : { kind: raw }, kind = own.kind ?? 'lake', back = NEXT[NEXT[street]], sides = (own.sides ?? [back]).filter((s) => s !== street), edge: Edge = own.edge ?? (kind === 'canal' ? 'wall' : kind === 'sea' ? 'beach' : 'bank');
    if (sides.length === 0) { this.g.problem('its water lies on the street alone, where the road is'); return; }
    const farBank: FarBank = own.farBank ?? (kind === 'sea' ? 'none' : kind === 'lake' ? 'hills' : 'trees'), still = kind === 'lake' || kind === 'sea', width = own.width ?? (kind === 'river' ? 26 : kind === 'canal' ? 11 : kind === 'sea' ? (farBank === 'hills' ? 950 : 2600) : farBank === 'hills' ? 190 : farBank === 'none' ? 420 : 115);
    // Every run of neighbouring sides is one shore.
    for (const line of this.shoreLines(sides, still ? (kind === 'sea' ? 2600 : 330) : 900, edge)) {
      const random = this.g.house.random(`shore:${line.sides.join('')}`), sway = wobble(random, 17, 3), wave = wobble(random, 90, 2), bay = wobble(random, 6.2, 2), half = this.half + 8;
      let s = 0;
      const near = line.points.map((p, k, all): Vec2 => {
        if (k > 0) s += gap(all[k - 1]!, p);
        if (edge === 'wall') return p;
        // Along the lot the shore wanders a step or two, away from the garden; past it there are coves and points.
        const away = Math.max(0, gap(p, [0, 0]) - half) / 40, by = 0.85 + sway(s) * 0.55 + bay(s) * 0.4 + wave(s) * Math.min(1, away) * (still ? 9 : 3);
        return [p[0] + line.normal[k]![0] * by, p[1] + line.normal[k]![1] * by];
      });
      const total = s, far = offsetLine(near, 1).map((n, k): Vec2 => {
        const p = near[k]!, along = k / (near.length - 1) * total, taper = kind === 'lake' ? Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(along / total * 2 - 1), 2.4))) : 1, by = Math.max(2, width * taper * (still && kind !== 'sea' ? 1 + wave(along + 400) * 0.16 : 1));
        return [p[0] + (n[0] - p[0]) * by, p[1] + (n[1] - p[1]) * by];
      });
      this.shores.push({ sides: line.sides, kind, line: near, far, width, edge, farBank, level: own.y ?? this.lowest(line.sides) - (edge === 'wall' ? 0.75 : 0.55) });
    }
  }

  /** Lines along the sides that have water, running on past the lot and turning off before the street. */
  private shoreLines(sides: readonly Side[], reach: number, edge: Edge): { sides: Side[]; points: Outline; normal: Vec2[] }[] {
    // In the street's frame the back is N, the right hand E, the left W.
    const back = sides.some((s) => this.name(s) === 'N'), right = sides.some((s) => this.name(s) === 'E'), left = sides.some((s) => this.name(s) === 'W'), off = edge === 'beach' ? 1.5 : edge === 'wall' ? 0.5 : 0.35, X = this.half + off, Z = -this.front - off, stop = this.front - 7, lines: { sides: Side[]; points: Vec2[] }[] = [];
    const of = (...names: string[]): Side[] => sides.filter((s) => names.includes(this.name(s)));
    // Travel is clockwise seen from above, so that the water is on the left.
    if (back) lines.push({ sides: of('N', ...(right ? ['E'] : []), ...(left ? ['W'] : [])), points: [...(left ? [[-reach, stop - reach * 0.12], [-X, stop], [-X, Z]] as Vec2[] : [[-reach, Z]] as Vec2[]), ...(right ? [[X, Z], [X, stop], [reach, stop - reach * 0.12]] as Vec2[] : [[reach, Z]] as Vec2[])] });
    else { if (right) lines.push({ sides: of('E'), points: [[X, -reach], [X, stop], [reach, stop - reach * 0.12]] }); if (left) lines.push({ sides: of('W'), points: [[-reach, stop - reach * 0.12], [-X, stop], [-X, -reach]] }); }
    return lines.map(({ sides: own, points }) => {
      const world = points.map(([x, z]) => this.at(x, z)), rounded = edge === 'wall' ? world : smoothLine(world.flatMap((p, k): Vec2[] => { if (k === 0 || k === world.length - 1) return [p]; const a = world[k - 1]!, c = world[k + 1]!, r = Math.min(5, gap(a, p) / 2.2, gap(c, p) / 2.2), ta = r / gap(a, p), tc = r / gap(c, p); return [[p[0] + (a[0] - p[0]) * ta, p[1] + (a[1] - p[1]) * ta], [p[0] + (c[0] - p[0]) * tc, p[1] + (c[1] - p[1]) * tc]]; }), 0.35, 2);
      // Close together beside the lot, far apart in the distance.
      const fine = edge === 'wall' ? world : thin(resample(rounded, 2.5), this.half + this.front), n = offsetLine(fine, 1);
      return { sides: own, points: fine, normal: n.map((p, k): Vec2 => [p[0] - fine[k]![0], p[1] - fine[k]![1]]) };
    });
  }
  /** The side as the street's frame has it, where the street is S. */
  private name(side: Side): Side { let s = side; for (let k = 0; k < this.turn / 90; k++) s = NEXT[NEXT[NEXT[s]]]; return s; }

  /** The lake of a lot that falls into it. Null where the water begins at the edge of the lot. */
  private get basin(): Flood | null {
    if (this.flood !== undefined) return this.flood;
    const { grade, spec: { lot } } = this.g.house, water = lot.water as { y?: number } | string | undefined;
    if (!lot.land || typeof water !== 'object' || water.y === undefined) return (this.flood = null);
    // The ground as it lies before anything is dug.
    return (this.flood = floodOf(water.y, landHeight({ w: lot.w, d: lot.d, street: this.street ? this.side : null, grade, land: lot.land }), this.g.lot, this.shores.map((s) => s.line)));
  }
  private flood: Flood | null | undefined;
  /** How high the lake stands over a point of the lot, or null where the lot is dry; with a margin, so many metres from the water as well. */
  flooded(x: number, z: number, margin = 0): number | null { const { basin } = this; return basin?.at(x, z, margin * 0.18) ? basin.level : null; }
  /** How high open water lies at a point, on the lot or beside it, or null on land. */
  waterAt(x: number, z: number): number | null { return this.flooded(x, z) ?? (this.wet([x, z]) ? this.shores.find(({ line, far }) => insideOutline([...line, ...[...far].reverse()], x, z))?.level ?? null : null); }
  /** Whether open water, its shore or its far bank covers a point. */
  wet(p: Vec2, margin = 0): boolean {
    return this.flooded(p[0], p[1], margin) !== null || this.shores.some(({ line, far }) => { const o = [...line, ...[...far].reverse()]; let inside = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) { const a = o[i]!, b = o[j]!; if (a[1] > p[1] !== b[1] > p[1] && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; } if (inside) return true; if (margin <= 0) return false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if (segmentDistance(p[0], p[1], o[j]!, o[i]!) < margin) return true; return false; });
  }
  /** Whether no open water reaches a plot. */
  dry(r: Rect): boolean { return ![0, 0.5, 1].some((u) => [0, 0.5, 1].some((v) => this.wet([r.x + r.w * u, r.z + r.d * v], 2.5))); }
  /** Whether a plot is free: off the lot, the street, the water and other plots. */
  open(r: Rect, margin: number): boolean {
    if (overlapping(r, grownRect(this.g.lot, 0.5))) return false;
    if (this.street && overlapping(r, this.rect(-REACH * 2, REACH * 2, this.front, this.front + this.street.end), -0.05)) return false;
    if (this.built.some((q) => overlapping(r, q, margin))) return false;
    return this.dry(r);
  }
  /** Whether a tree with this crown may stand here. */
  room(p: Vec2, crown: number): boolean {
    const { lot } = this.g, x = Math.max(lot.x - p[0], 0, p[0] - lot.x - lot.w), z = Math.max(lot.z - p[1], 0, p[1] - lot.z - lot.d), v = this.local(p)[1] - this.front;
    if (Math.hypot(x, z) < crown * 0.55 + 0.4) return false;
    if (this.street && v > -0.6 && v < this.street.end + 0.6) return false;
    return this.clearView(p, crown) && !this.built.some((q) => p[0] > q.x - crown * 0.7 && p[0] < q.x + q.w + crown * 0.7 && p[1] > q.z - crown * 0.7 && p[1] < q.z + q.d + crown * 0.7) && !this.wet(p, 1.2);
  }
  /** Whether something this wide leaves the opening view of the house open. */
  clearView(p: Vec2, radius: number): boolean {
    return this.sights.every(([eye, home]) => {
      const dx = home[0] - eye[0], dz = home[1] - eye[1], t = ((p[0] - eye[0]) * dx + (p[1] - eye[1]) * dz) / (dx * dx + dz * dz);
      return t < -0.35 || t > 1.4 || segmentDistance(p[0], p[1], [eye[0] - dx * 0.3, eye[1] - dz * 0.3], home) > radius + 1.2 + Math.max(0, t) * 4.5;
    });
  }
  /** Whether a post with an arm this long would cut into the picture that opens the home. */
  framed(p: Vec2, radius: number): boolean {
    const { ahead, across, long } = this.seen(p);
    return ahead > -radius && ahead < long && Math.abs(across) < Math.max(0, ahead) * 0.92 + radius;
  }
  /** Where a tree goes that would hide the home in the picture that opens it: to the nearer side. */
  aside(p: Vec2, crown: number): Vec2 {
    const { ahead, across, long, dx, dz } = this.seen(p), clear = crown + ahead * 0.2;
    if (ahead <= 0 || ahead > long * 0.45 || Math.abs(across) >= clear) return p;
    return [clear, -clear].map((to): Vec2 => [p[0] + dz * (to - across), p[1] - dx * (to - across)]).sort((q, r) => gap(p, q) - gap(p, r)).find(([x, z]) => this.g.onLot(x, z, 1)) ?? p;
  }
  /** How far ahead a point lies in the opening view, and how far to its side. */
  private seen(p: Vec2): { ahead: number; across: number; long: number; dx: number; dz: number } {
    const [eye, home] = this.sight, long = gap(eye, home), dx = (home[0] - eye[0]) / long, dz = (home[1] - eye[1]) / long, x = p[0] - eye[0], z = p[1] - eye[1];
    return { ahead: x * dx + z * dz, across: x * dz - z * dx, long, dx, dz };
  }
}

/** Drops points of a line more and more with their distance from the middle. */
function thin(line: Outline, near: number): Outline {
  const out: Outline = [line[0]!];
  for (let k = 1; k < line.length - 1; k++) { const p = line[k]!, d = Math.hypot(p[0], p[1]); if (gap(out[out.length - 1]!, p) >= Math.max(2.4, (d - near) * 0.14)) out.push(p); }
  out.push(line[line.length - 1]!);
  return out;
}
