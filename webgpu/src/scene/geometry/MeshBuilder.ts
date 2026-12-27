import type { PatternName } from '../../rendering/materials/patterns';
import type { Growing as Stirring, GrowingCorners, Mark, Move, MoveKind, Sway } from '../living/marks';
import { triangulate } from './triangulate';

/**
 * Plain-number geometry: no renderer types, so a home can be planned in a worker and tested without a GPU. Metres, +X east, +Y up,
 * +Z south; angles turn counter-clockwise seen from above. Everything with the same zone, kind and finish lands in one batch.
 */
export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];
export interface Aabb { min: Vec3; max: Vec3 }
/** Degrees, counter-clockwise from above. */
export type Turn = number;
export type Finish = PatternName;

/** What something is made of. `color` is the surface's average color as seen; `tint` multiplies the finish's own color instead. */
export interface Surface { finish: Finish; color?: string | undefined; tint?: string | undefined }

/**
 * surface: opaque, one-sided. thin: two-sided, lets some light through (leaves, paper, sheer cloth). floor: a room's floor. print: a
 * picture from the home's print atlas. glass / frosted: panes. mirror. cove, lens, shade: lit with the home's lamps (hidden strip,
 * bare bulb, lampshade cloth). screen: a softly lit display. led: always on, in its own color. flame: a hearth. pool: tiles under water. snow: what fell on the rest, see house/winter.ts. window: one of the houses around, with the room behind it (see `windowCode`). glow: light of a lamp outside on what it shines on.
 */
export type BatchKind = 'surface' | 'thin' | 'floor' | 'print' | 'glass' | 'frosted' | 'mist' | 'mirror' | 'cove' | 'lens' | 'shade' | 'screen' | 'led' | 'flame' | 'pool' | 'snow' | 'window' | 'glow' | 'milky';

/** Where a surface takes its reflections and lamps from: a room's id or an outdoor zone. */
export type Zone = string;

/** A picture drawn into the print atlas: art, a patterned rug, wallpaper. `name` picks the painter in scene/prints. */
export interface Print { name: string; colors: readonly string[]; seed: number; /** width / height */ aspect: number }

/** A flat patch whose contact shading is baked: origin and the two edges that span it. */
export interface Chart { /** Whose lamps light it. */ zone: Zone; origin: Vec3; du: Vec3; dv: Vec3; normal: Vec3; /** Its own shade, 0-255, in place of a baked one. */ shade?: number }

export type Face = 'N' | 'S' | 'E' | 'W' | 'T' | 'B';
export interface QuadOptions { /** Turns the pattern so its grain runs along the second edge. */ upright?: boolean; bake?: boolean; unitUv?: boolean }
export interface BoxOptions extends QuadOptions {
  skip?: readonly Face[]; /** Metres. A small bevel catches light along the edges and costs few triangles: use it on anything seen up close. */ bevel?: number;
  /** Blocks baked light. */ occlude?: boolean; /** Blocks walking. */ collide?: boolean;
}

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const subtract = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: Vec3): Vec3 => scale(a, 1 / (length(a) || 1));
export const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const linear = (c: number): number => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
/** Three bytes hold the square root of a quarter of the linear color, so tints reach 4 and dark colors keep their steps; bit 6 of the fourth marks an absolute color. */
const tints = new Map<string, number>();
function packTint(surface: Surface): number {
  const key = surface.color ? `c${surface.color}` : `t${surface.tint ?? ''}`, known = tints.get(key);
  if (known !== undefined) return known;
  const hex = surface.color ?? surface.tint ?? '#ffffff', full = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex, n = Number.parseInt(full.slice(1), 16);
  if (!/^#[0-9a-f]{6}$/i.test(full)) throw new Error(`Not a color: ${hex}`);
  const byte = (c: number): number => Math.round(Math.sqrt(linear(c / 255) / 4) * 255);
  const packed = (byte(n >> 16) | byte((n >> 8) & 255) << 8 | byte(n & 255) << 16 | (surface.color ? 64 : 0) << 24) >>> 0;
  tints.set(key, packed);
  return packed;
}

type Growing = Float32Array<ArrayBuffer> | Int16Array<ArrayBuffer> | Int8Array<ArrayBuffer> | Uint32Array<ArrayBuffer> | Int32Array<ArrayBuffer>;
const grown = <T extends Growing>(from: T, size: number): T => { const to = new (from.constructor as new (n: number) => T)(size); to.set(from as never); return to; };

/**
 * What becomes of a part where a home is shown opened. `loose`: it stays where it stands. `wall`: it sinks with the wall it is part of or fixed to. `within`: hidden inside walls
 * and floors, only there to throw shadows, it is left out. `lid`: a roof or a ceiling, it comes off whole. `ground`: it lies on the ground, whatever stands beside it, and goes only where the earth under it does. `building`: the first of the buildings around the lot, which make way one by one.
 */
export const PART = { loose: 0, wall: 1, within: 2, lid: 3, ground: 9, building: 16 } as const;
export type Part = typeof PART[keyof typeof PART] | FixedPart;
/** The mark of what is fixed to one wall, a side of WALL_SIDE, however far it stands out from it. */
type FixedPart = 4 | 5 | 6 | 7 | 8;
export const fixedTo = (side: 1 | 2 | 3 | 4 | 5): FixedPart => (PART.lid + side) as FixedPart;
/** The mark of a building near the lot, by its place in `HomePlan.neighbours`. */
export const buildingPart = (n: number): Part => (PART.building + n) as Part;

/** When a thing is drawn: always, only while the Companion Core is being set up at the start of a story, or not then. */
export const WHEN = { always: 0, setup: 1, after: 2 } as const;
export type When = (typeof WHEN)[keyof typeof WHEN];

/** Vertices of one zone, kind and finish. Read it through `packBatch`. */
export class Batch {
  vertices = 0;
  indexCount = 0;
  positions = new Float32Array(768);
  /** The fourth number is a PART. */
  normals = new Int16Array(1024);
  tangents = new Int8Array(1024);
  uvs = new Float32Array(512);
  tints = new Uint32Array(256);
  /** Chart index, or the vertex's own shade as -1 - (0..255); then the position within the chart. */
  charts = new Int32Array(256);
  chartUvs = new Float32Array(512);
  indices = new Uint32Array(1024);
  /** Pairs of vertices that are one corner of a part, with a chart and without. */
  readonly twins: number[] = [];
  constructor(readonly zone: Zone, readonly kind: BatchKind, readonly finish: Finish, readonly castShadow: boolean, /** Hidden from afar. */ readonly small: boolean, private readonly builder: { readonly part: Part } = { part: PART.loose }, readonly when: When = WHEN.always) {}

  /** Returns the new vertex's index. */
  vertex(px: number, py: number, pz: number, nx: number, ny: number, nz: number, tx: number, ty: number, tz: number, handed: 1 | -1, u: number, v: number, tint: number, chart: number, s: number, t: number): number {
    const i = this.vertices++;
    if (i * 3 + 3 > this.positions.length) {
      const n = i * 2;
      this.positions = grown(this.positions, n * 3); this.normals = grown(this.normals, n * 4); this.tangents = grown(this.tangents, n * 4); this.uvs = grown(this.uvs, n * 2);
      this.tints = grown(this.tints, n); this.charts = grown(this.charts, n); this.chartUvs = grown(this.chartUvs, n * 2);
    }
    this.positions[i * 3] = px; this.positions[i * 3 + 1] = py; this.positions[i * 3 + 2] = pz;
    this.normals[i * 4] = Math.round(nx * 32767); this.normals[i * 4 + 1] = Math.round(ny * 32767); this.normals[i * 4 + 2] = Math.round(nz * 32767); this.normals[i * 4 + 3] = this.builder.part;
    this.tangents[i * 4] = Math.round(tx * 127); this.tangents[i * 4 + 1] = Math.round(ty * 127); this.tangents[i * 4 + 2] = Math.round(tz * 127); this.tangents[i * 4 + 3] = handed * 127;
    this.uvs[i * 2] = u; this.uvs[i * 2 + 1] = v; this.tints[i] = tint; this.charts[i] = chart; this.chartUvs[i * 2] = s; this.chartUvs[i * 2 + 1] = t;
    return i;
  }
  /** A new vertex half way between two others. */
  between(a: number, b: number): number {
    const { positions: p, normals: n, tangents: g, uvs, charts, chartUvs: c } = this, half = (list: ArrayLike<number>, size: number, k: number): number => (list[a * size + k]! + list[b * size + k]!) / 2, i = this.vertices;
    this.vertex(half(p, 3, 0), half(p, 3, 1), half(p, 3, 2), 0, 0, 0, 0, 0, 0, 1, half(uvs, 2, 0), half(uvs, 2, 1), this.tints[a]!, charts[a]! < 0 && charts[b]! < 0 ? Math.round((charts[a]! + charts[b]!) / 2) : charts[a]!, half(c, 2, 0), half(c, 2, 1));
    for (let k = 0; k < 3; k++) { this.normals[i * 4 + k] = Math.round(half(n, 4, k)); this.tangents[i * 4 + k] = Math.round(half(g, 4, k)); }
    this.normals[i * 4 + 3] = n[a * 4 + 3]!; this.tangents[i * 4 + 3] = g[a * 4 + 3]!;
    return i;
  }
  triangle(a: number, b: number, c: number): void {
    if (this.indexCount + 3 > this.indices.length) this.indices = grown(this.indices, this.indices.length * 2);
    this.indices[this.indexCount++] = a; this.indices[this.indexCount++] = b; this.indices[this.indexCount++] = c;
  }
}

/** A batch with a color to paint into it. */
export interface Brush { readonly batch: Batch; readonly tint: number; /** The print's place in the atlas, or -1. */ readonly slot: number }

/** Rotation times uniform scale, by rows, and an origin. */
interface Frame { o: Vec3; m: readonly number[]; /** Boxes stay boxes. */ square: boolean; k: number }
const IDENTITY: Frame = { o: [0, 0, 0], m: [1, 0, 0, 0, 1, 0, 0, 0, 1], square: true, k: 1 };
export interface PlaceOptions { /** Degrees about X, applied before the turn: positive leans the top toward +Z. */ pitch?: number; /** Degrees about Z, applied first: positive leans the top toward -X. */ roll?: number; scale?: number }

const snapped = (v: number): number => (Math.abs(v) < 1e-9 ? 0 : Math.abs(v - 1) < 1e-9 ? 1 : Math.abs(v + 1) < 1e-9 ? -1 : v);
const multiply = (a: readonly number[], b: readonly number[]): number[] => {
  const out = new Array<number>(9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[r * 3 + c] = snapped(a[r * 3]! * b[c]! + a[r * 3 + 1]! * b[3 + c]! + a[r * 3 + 2]! * b[6 + c]!);
  return out;
};
const isSquare = (m: readonly number[], k: number): boolean => m.every((v) => v === 0 || Math.abs(Math.abs(v) - k) < 1e-9);

export interface SweepOptions { closed?: boolean; /** Which way the profile's y axis points; needs to stay off the path's direction. */ up?: Vec3; /** Rounds the profile's own corners. */ smooth?: boolean; caps?: boolean; occlude?: boolean }
export interface TubeOptions { segments?: number; closed?: boolean; caps?: boolean; /** Adds points along a curve through the path, per span. */ smooth?: number; /** Radius multiplier along the path, 0-1. */ taper?: (t: number) => number }

/** Heights that `drape` was told last: a place, and how high the ground is there. */
const ASKED = new Float64Array(3 * 4096), ASKED_BY = new Uint32Array(4096);
/** Counts what is draped: heights that something else asked for do not count. */
let draped = 0;

/** Chart 0 is never baked: it stays fully lit. */
export const OPEN_CHART = 0;

/** Metres: a shorter edge is never divided over uneven ground, and a longer one than the second is looked at in three places. How often a triangle may be divided, and how far beside a corner the slope under it is taken. */
const UNDIVIDED = 0.12, LOOKED_AT = 0.6, OFTEN = 9, BESIDE = 0.04;
/** The last edges that were asked for the corner half way along them, three numbers each: both ends and that corner. */
const HALVED = new Int32Array(3 * 2048), HALVED_BY = new Uint32Array(2048);
let halved = 0;
/** The heights of the ground under the corners of what is laid over it, from the first of them on. */
let under = new Float64Array(1024);

/** Lays what a batch has got since its `first` corner and its `start`th index over ground `at` a place so high. */
function layOver(batch: Batch, first: number, start: number, at: (x: number, z: number) => number, slack: number): void {
  const reach = batch.vertices - first, own = ++halved;
  if (under.length < reach) under = new Float64Array(reach * 2);
  for (let i = 0; i < reach; i++) under[i] = at(batch.positions[(first + i) * 3]!, batch.positions[(first + i) * 3 + 2]!);
  if (slack !== Infinity) {
    const halves = new Map<number, number>(), triangles = batch.indices.slice(start, batch.indexCount);
    /** The corner half way along an edge, or -1 where the ground does not bend away from it. Both sides of an edge ask the same question, so that no crack opens along it: the last answers are kept. */
    const half = (a: number, b: number): number => {
      const i = a < b ? a : b, j = a < b ? b : a, spot = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 21, k = spot * 3;
      if (HALVED_BY[spot] !== own || HALVED[k] !== i || HALVED[k + 1] !== j) { const made = middle(i, j, a, b); HALVED_BY[spot] = own; HALVED[k] = i; HALVED[k + 1] = j; HALVED[k + 2] = made; }
      return HALVED[k + 2]!;
    };
    const middle = (i: number, j: number, a: number, b: number): number => {
      const p = batch.positions, ax = p[i * 3]!, az = p[i * 3 + 2]!, bx = p[j * 3]!, bz = p[j * 3 + 2]!, dx = bx - ax, dz = bz - az, long = Math.sqrt(dx * dx + dz * dz);
      if (long <= UNDIVIDED) return -1;
      const ya = i < first ? at(ax, az) : under[i - first]!, rise = (j >= first && ax + dx === bx && az + dz === bz ? under[j - first]! : at(ax + dx, az + dz)) - ya;
      if (!(Math.abs(at(ax + dx * 0.5, az + dz * 0.5) - ya - rise * 0.5) > slack) && !(long > LOOKED_AT && (Math.abs(at(ax + dx * 0.25, az + dz * 0.25) - ya - rise * 0.25) > slack || Math.abs(at(ax + dx * 0.75, az + dz * 0.75) - ya - rise * 0.75) > slack))) return -1;
      const key = i * 1e7 + j, told = halves.get(key);
      if (told !== undefined) return told;
      const made = batch.between(a, b), k = made - first;
      if (k === under.length) { const more = new Float64Array(k * 2); more.set(under); under = more; }
      under[k] = at(batch.positions[made * 3]!, batch.positions[made * 3 + 2]!);
      halves.set(key, made);
      return made;
    };
    const lay = (a: number, b: number, c: number, deep: number): void => {
      let p = -1, q = -1, r = -1;
      if (deep <= OFTEN) { p = half(a, b); q = half(b, c); r = half(c, a); }
      if (p < 0 && q < 0 && r < 0) batch.triangle(a, b, c);
      else if (p >= 0 && q >= 0 && r >= 0) { lay(a, p, r, deep + 1); lay(p, b, q, deep + 1); lay(r, q, c, deep + 1); lay(p, q, r, deep + 1); }
      else if (p >= 0) { if (q >= 0) { lay(p, b, q, deep + 1); lay(a, p, q, deep + 1); lay(a, q, c, deep + 1); } else if (r >= 0) { lay(a, p, r, deep + 1); lay(p, b, c, deep + 1); lay(p, c, r, deep + 1); } else { lay(a, p, c, deep + 1); lay(p, b, c, deep + 1); } }
      else if (q >= 0) { if (r >= 0) { lay(r, q, c, deep + 1); lay(a, b, q, deep + 1); lay(a, q, r, deep + 1); } else { lay(a, b, q, deep + 1); lay(a, q, c, deep + 1); } }
      else { lay(a, b, r, deep + 1); lay(b, c, r, deep + 1); }
    };
    batch.indexCount = start;
    for (let i = 0; i < triangles.length; i += 3) lay(triangles[i]!, triangles[i + 1]!, triangles[i + 2]!, 0);
  }
  const { positions: p, normals: n, indices, vertices, indexCount } = batch;
  for (let i = first; i < vertices; i++) {
    const y = under[i - first]!, ny = n[i * 4 + 1]! / 32767;
    p[i * 3 + 1]! += y;
    if (ny === 0) continue;
    // A face leans with the ground under it.
    const x = p[i * 3]!, z = p[i * 3 + 2]!, nx = n[i * 4]! / 32767 - ny * (at(x + BESIDE, z) - y) / BESIDE, nz = n[i * 4 + 2]! / 32767 - ny * (at(x, z + BESIDE) - y) / BESIDE, l = Math.hypot(nx, ny, nz) || 1;
    n[i * 4] = Math.round(nx / l * 32767); n[i * 4 + 1] = Math.round(ny / l * 32767); n[i * 4 + 2] = Math.round(nz / l * 32767);
  }
  // A sliver, whose corners were all but in line, may have turned over: it is wound the other way then.
  for (let i = start; i < indexCount; i += 3) {
    const a = indices[i]!, b = indices[i + 1]!, c = indices[i + 2]!, x = p[a * 3]!, y = p[a * 3 + 1]!, z = p[a * 3 + 2]!, bx = p[b * 3]! - x, by = p[b * 3 + 1]! - y, bz = p[b * 3 + 2]! - z, cx = p[c * 3]! - x, cy = p[c * 3 + 1]! - y, cz = p[c * 3 + 2]! - z;
    if ((by * cz - bz * cy) * (n[a * 4]! + n[b * 4]! + n[c * 4]!) + (bz * cx - bx * cz) * (n[a * 4 + 1]! + n[b * 4 + 1]! + n[c * 4 + 1]!) + (bx * cy - by * cx) * (n[a * 4 + 2]! + n[b * 4 + 2]! + n[c * 4 + 2]!) < 0) { indices[i + 1] = c; indices[i + 2] = b; }
  }
}

export class MeshBuilder {
  readonly batches = new Map<string, Batch>();
  readonly charts: Chart[] = [{ zone: '', origin: [0, 0, 0], du: [0, 0, 0], dv: [0, 0, 0], normal: [0, 1, 0] }];
  readonly occluders: Aabb[] = [];
  readonly screens: Aabb[] = [];
  readonly colliders: Aabb[] = [];
  readonly prints: Print[] = [];
  readonly rolls: { zone: Zone; track: { at: Vec3; t: number }[]; r: number; color: string }[] = [];
  /** What lives in the home when nobody acts, see scene/living. */
  readonly marks: Mark[] = [];
  readonly moves: Stirring<Move>[] = [];
  readonly sways: Stirring<Sway>[] = [];
  /** Set while building something that is not worth drawing from afar. */
  small = false;
  /** What is being built, for homes shown opened. */
  part: Part = PART.loose;
  /** Builds something that is one whole for a home shown opened, whatever its builders say of their parts. */
  marked(part: Part, build: () => void): void {
    const before = this.part;
    Object.defineProperty(this, 'part', { get: () => part, set: () => undefined, configurable: true, enumerable: true });
    try { build(); } finally { Object.defineProperty(this, 'part', { value: before, writable: true, configurable: true, enumerable: true }); }
  }
  /** When what is being built is drawn. */
  when: When = WHEN.always;
  private frame: Frame = IDENTITY;
  private ground = 0;

  /** `quality` scales the segments of curves: 1 on desktop, about 0.5 on phones and headsets. */
  constructor(readonly quality = 1) {}

  segments(wanted: number, least = 3): number { return Math.max(least, Math.round(wanted * this.quality * this.rounding)); }
  /** How many straight pieces a bend needs so that none lies further than `error` metres off the curve it stands for. */
  facets(radius: number, turn = 2 * Math.PI, error = 0.0015): number { const e = error / (this.quality * this.rounding * this.frame.k); return Math.max(1, Math.ceil(turn / (2 * Math.acos(1 - Math.min(1, e / Math.max(1e-6, radius)))) - 1e-6)); }
  /** Whether people can step up to what is built. The street and what lies beyond it are only seen from afar. */
  near = true;
  /** Pieces around something turned: as many as were asked for, more where it is so wide that they would show, and fewer where it is so slim that nobody could tell. */
  turns(wanted: number, radius: number, least = 5): number { return Math.max(least, Math.min(this.facets(radius, undefined, 0.0004), Math.max(this.segments(wanted, least), this.near && radius * this.frame.k > 0.055 && this.quality >= 0.75 ? Math.min(44, this.facets(radius, undefined, radius * this.frame.k < 0.16 ? 0.00125 : 0.0016)) : 0))); }
  private rounding = 1;
  /** Builds something with fewer segments around its curves, for what is seen in passing. */
  roughly(share: number, build: () => void): void { const before = this.rounding; this.rounding = before * share; try { build(); } finally { this.rounding = before; } }

  /** Runs `build` with local coordinates placed at `origin` and turned by `turn` degrees. */
  place(origin: Vec3, turn: Turn, build: () => void, { pitch = 0, roll = 0, scale: k = 1 }: PlaceOptions = {}): void {
    const rad = Math.PI / 180, cy = snapped(Math.cos(turn * rad)), sy = snapped(Math.sin(turn * rad));
    let m: number[] = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
    if (pitch !== 0) { const c = Math.cos(pitch * rad), s = Math.sin(pitch * rad); m = multiply(m, [1, 0, 0, 0, c, -s, 0, s, c]); }
    if (roll !== 0) { const c = Math.cos(roll * rad), s = Math.sin(roll * rad); m = multiply(m, [c, -s, 0, s, c, 0, 0, 0, 1]); }
    this.within(origin, k === 1 ? m : m.map((v) => v * k), k, build);
  }

  /** Returns the box around everything that `build` makes. */
  measured(build: () => void): Aabb {
    const before = new Map([...this.batches.values()].map((batch) => [batch, batch.vertices])), min: [number, number, number] = [Infinity, Infinity, Infinity], max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
    build();
    for (const batch of this.batches.values()) for (let i = (before.get(batch) ?? 0) * 3; i < batch.vertices * 3; i++) { const value = batch.positions[i]!, k = i % 3; if (value < min[k]!) min[k] = value; if (value > max[k]!) max[k] = value; }
    return { min, max };
  }

  /** Says that something steams, smokes, burns or falls at a point. */
  mark(kind: Mark['kind'], zone: Zone, at: Vec3, size: number, high?: number): void { this.marks.push({ kind, zone, at: this.toWorld(at), size: size * this.frame.k, when: this.when, ...(high !== undefined && { high: high * this.frame.k }) }); }

  /** What `build` makes turns about `axis` through `pivot`. `rest`: the degrees by which a hand is built turned already. Leave its light unbaked. */
  turning(kind: MoveKind, pivot: Vec3, axis: Vec3, build: () => void, rest = 0): void {
    const corners = this.made(build), { m, k } = this.frame, way = [0, 1, 2].map((r) => (m[r * 3]! * axis[0] + m[r * 3 + 1]! * axis[1] + m[r * 3 + 2]! * axis[2]) / k) as unknown as Vec3;
    this.moves.push({ kind, pivot: this.toWorld(pivot), axis: way, rest, corners });
  }

  /** What `build` makes hangs from its top and stirs in the wind. Only cloth of the kind `thin` does. */
  swaying(build: () => void): void {
    const corners = this.made(build).filter(({ batch }) => batch.kind === 'thin');
    let top = -Infinity, bottom = Infinity;
    for (const { batch: { positions }, from, to } of corners) for (let i = from; i < to; i++) { const y = positions[i * 3 + 1]!; if (y > top) top = y; if (y < bottom) bottom = y; }
    if (corners.length > 0) this.sways.push({ top, bottom, corners });
  }

  /** The corners that `build` adds. */
  private made(build: () => void): GrowingCorners[] {
    const before = new Map([...this.batches.values()].map((batch) => [batch, batch.vertices]));
    build();
    return [...this.batches.values()].flatMap((batch) => { const from = before.get(batch) ?? 0; return batch.vertices > from ? [{ batch, from, to: batch.vertices }] : []; });
  }

  /** Runs `build` with +Y pointing from `from` to `to`; it gets the distance between them. */
  along(from: Vec3, to: Vec3, build: (length: number) => void): void {
    const y = unit(subtract(to, from)), x = unit(Math.abs(y[1]) > 0.99 ? cross([0, 0, -1], y) : cross(y, [0, 1, 0])), z = cross(x, y);
    this.within(from, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]].map(snapped), 1, () => build(length(subtract(to, from))));
  }

  private within(origin: Vec3, m: readonly number[], k: number, build: () => void): void {
    const previous = this.frame, outer = previous === IDENTITY, wasGround = this.ground, total = multiply(previous.m, m), size = previous.k * k;
    this.frame = { o: this.toWorld(origin), m: total, square: isSquare(total, size), k: size };
    if (outer) this.ground = this.frame.o[1];
    try { build(); } finally { this.frame = previous; this.ground = wasGround; }
  }

  /**
   * Runs `build`, which makes something as if it stood on level ground at height 0, and lays it over ground that is not: each of its corners rises by the
   * height of the ground under it, so that what is upright stays upright. Long edges are divided where the ground bends more than `slack` metres away from them;
   * without a limit nothing is divided, as for a slope that is even.
   */
  drape(ground: (x: number, z: number) => number, build: () => void, slack = 0.012): void {
    const before: number[] = [], from = { charts: this.charts.length, boxes: [this.occluders, this.screens, this.colliders].map((list) => list.length) };
    // Batches are only ever added, so each keeps its place in line.
    for (const batch of this.batches.values()) before.push(batch.vertices, batch.indexCount);
    build();
    let turn = 0;
    // Corners over and beside each other ask for the same heights: the last few thousand are kept, each in the one place its spot leads to.
    const own = ++draped;
    const at = (x: number, z: number): number => { const spot = (Math.imul(Math.round(x * 500), 73856093) ^ Math.imul(Math.round(z * 500), 19349663)) >>> 20, k = spot * 3; if (ASKED_BY[spot] !== own || ASKED[k] !== x || ASKED[k + 1] !== z) { const y = ground(x, z); ASKED_BY[spot] = own; ASKED[k] = x; ASKED[k + 1] = z; ASKED[k + 2] = y; } return ASKED[k + 2]!; };
    for (const batch of this.batches.values()) {
      const first = before[turn++] ?? 0, start = before[turn++] ?? 0;
      if (batch.vertices !== first) layOver(batch, first, start, at, slack);
    }
    for (let i = from.charts; i < this.charts.length; i++) {
      const c = this.charts[i]!, [x, y, z] = c.origin, low = at(x, z), over = (d: Vec3): Vec3 => [d[0], d[1] + at(x + d[0], z + d[2]) - low, d[2]];
      this.charts[i] = { ...c, origin: [x, y + low, z], du: over(c.du), dv: over(c.dv) };
    }
    [this.occluders, this.screens, this.colliders].forEach((list, k) => { for (let i = from.boxes[k]!; i < list.length; i++) { const { min, max } = list[i]!, y = at((min[0] + max[0]) / 2, (min[2] + max[2]) / 2); list[i] = { min: [min[0], min[1] + y, min[2]], max: [max[0], max[1] + y, max[2]] }; } });
  }

  /** Something was taken away again: its triangles have lost their size, but are still there. */
  untidy = false;
  /** Drops the triangles of what was taken away. */
  tidy(): void {
    if (!this.untidy) return;
    for (const batch of this.batches.values()) {
      const { indices } = batch;
      let to = 0;
      for (let i = 0; i < batch.indexCount; i += 3) if (indices[i] !== indices[i + 1] || indices[i] !== indices[i + 2]) { if (to !== i) indices.copyWithin(to, i, i + 3); to += 3; }
      batch.indexCount = to;
    }
    this.untidy = false;
  }

  batch(zone: Zone, surface: Surface, kind: BatchKind = 'surface', castShadow = true): Brush {
    const key = `${zone}|${kind}|${surface.finish}|${castShadow ? 1 : 0}${this.small ? 's' : ''}${this.when || ''}`;
    let batch = this.batches.get(key);
    if (!batch) this.batches.set(key, batch = new Batch(zone, kind, surface.finish, castShadow, this.small, this, this.when));
    return { batch, tint: packTint(surface), slot: -1 };
  }

  /** A brush for a picture. Its surfaces span the whole picture, left to right along their first edge; `finish` gives the relief. */
  print(zone: Zone, print: Print, finish: Finish): Brush {
    let slot = this.prints.findIndex((p) => p.name === print.name && p.seed === print.seed && p.aspect === print.aspect && p.colors.join() === print.colors.join());
    if (slot < 0) slot = this.prints.push(print) - 1;
    return { ...this.batch(zone, { finish }, 'print', false), slot };
  }

  /** A rectangle from `origin` along two perpendicular edges; it faces du x dv. Its place along its own normal shifts the finish, or every slat of a screen would show the same grain. */
  quad(brush: Brush, origin: Vec3, du: Vec3, dv: Vec3, options: QuadOptions = {}): void {
    const u = unit(du), v = unit(dv), normal = cross(u, v), chart = options.bake === false ? OPEN_CHART : this.chart(brush, origin, du, dv, normal), ids: number[] = [], depth = dot(origin, normal);
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) {
      const p = add(origin, add(scale(du, s), scale(dv, t))), a = options.unitUv ? s : dot(p, u) + depth, b = options.unitUv ? t : dot(p, v);
      ids.push(this.vertex(brush, p, normal, options.upright ? v : u, options.upright ? -1 : 1, options.upright ? b : a, options.upright ? a : b, chart, s, t));
    }
    brush.batch.triangle(ids[0]!, ids[1]!, ids[2]!); brush.batch.triangle(ids[0]!, ids[2]!, ids[3]!);
  }

  box(brush: Brush, min: Vec3, max: Vec3, options: BoxOptions = {}): void {
    const [x0, y0, z0] = min, [x1, y1, z1] = max, w = x1 - x0, h = y1 - y0, d = z1 - z0, skip = options.skip ?? [];
    if (!(w > 0 && h > 0 && d > 0)) throw new Error(`Empty box ${min.join()} to ${max.join()}`);
    const faces: readonly [Face, Vec3, Vec3, Vec3][] = [
      ['S', [x0, y0, z1], [w, 0, 0], [0, h, 0]], ['N', [x1, y0, z0], [-w, 0, 0], [0, h, 0]], ['E', [x1, y0, z1], [0, 0, -d], [0, h, 0]],
      ['W', [x0, y0, z0], [0, 0, d], [0, h, 0]], ['T', [x0, y1, z1], [w, 0, 0], [0, 0, -d]], ['B', [x0, y0, z0], [w, 0, 0], [0, 0, d]],
    ];
    const r = Math.min(options.bevel ?? 0, w / 2.01, h / 2.01, d / 2.01);
    if (!(r > 0)) { for (const [name, origin, du, dv] of faces) if (!skip.includes(name)) this.quad(brush, origin, du, dv, options); }
    else this.bevelled(brush, min, max, r, faces, skip, options);
    if (options.occlude !== false) this.occluder(min, max);
    if (options.collide) this.collider(min, max);
  }

  /** Flat faces keep their own normals; the chamfers between them share those vertices, so shading rolls over the edge. */
  private bevelled(brush: Brush, min: Vec3, max: Vec3, r: number, faces: readonly [Face, Vec3, Vec3, Vec3][], skip: readonly Face[], options: BoxOptions): void {
    const { batch } = brush, corner = new Map<string, { id: number; spot: readonly [number, number, number]; on(spot: readonly [number, number, number]): number }>(), at = (v: number, lo: number, hi: number): number => (v < (lo + hi) / 2 ? 0 : 1);
    for (const [name, origin, du, dv] of faces) {
      const u = unit(du), v = unit(dv), n = cross(u, v), lu = length(du), lv = length(dv), chart = options.bake === false ? OPEN_CHART : this.chart(brush, origin, du, dv, n), ids: number[] = [], axis = n[0] !== 0 ? 'x' : n[1] !== 0 ? 'y' : 'z';
      for (const [a, b] of [[r, r], [lu - r, r], [lu - r, lv - r], [r, lv - r]] as const) {
        const p = add(origin, add(scale(u, a), scale(v, b))), across = options.unitUv ? a / lu : dot(p, u) + dot(origin, n), up = options.unitUv ? b / lv : dot(p, v);
        const on = (spot: readonly [number, number, number]): number => this.vertex(brush, p, n, options.upright ? v : u, options.upright ? -1 : 1, options.upright ? up : across, options.upright ? across : up, ...spot), spot = [chart, a / lu, b / lv] as const, id = on(spot);
        corner.set(`${at(p[0], min[0], max[0])}${at(p[1], min[1], max[1])}${at(p[2], min[2], max[2])}${axis}`, { id, spot, on });
        ids.push(id);
      }
      if (!skip.includes(name)) { batch.triangle(ids[0]!, ids[1]!, ids[2]!); batch.triangle(ids[0]!, ids[2]!, ids[3]!); }
    }
    // A baked chamfer takes the light of one of its faces all the way across: between the patches of two faces the atlas holds those of others.
    const copies = new Map<string, number>(), of = (c: readonly number[], axis: string) => corner.get(`${c[0]}${c[1]}${c[2]}${axis}`)!;
    const id = (c: readonly number[], axis: string, face = axis): number => {
      if (face === axis || options.bake === false || brush.slot >= 0) return of(c, axis).id;
      const key = `${c.join()}${axis}${face}`, made = copies.get(key) ?? of(c, axis).on(of(c, face).spot);
      copies.set(key, made);
      return made;
    };
    const axes = ['x', 'y', 'z'] as const, dropped = (a: number, s: number): boolean => skip.includes((['WE', 'BT', 'NS'][a]!)[s] as Face);
    for (let a = 0; a < 3; a++) for (let sa = 0; sa < 2; sa++) for (let sb = 0; sb < 2; sb++) {
      const b = (a + 1) % 3, c = (a + 2) % 3;
      if (dropped(a, sa) || dropped(b, sb)) continue;
      const p = [0, 0, 0], q = [0, 0, 0];
      p[a] = q[a] = sa; p[b] = q[b] = sb; p[c] = 0; q[c] = 1;
      const [i, j, k, l] = [id(p, axes[a]!), id(p, axes[b]!, axes[a]!), id(q, axes[b]!, axes[a]!), id(q, axes[a]!)];
      if ((sa === 1) === (sb === 1)) { batch.triangle(i, j, k); batch.triangle(i, k, l); } else { batch.triangle(i, k, j); batch.triangle(i, l, k); }
    }
    for (let i = 0; i < 8; i++) {
      const c = [i & 1, (i >> 1) & 1, (i >> 2) & 1] as const;
      if (c.some((s, a) => dropped(a, s))) continue;
      const [x, y, z] = [id(c, 'x'), id(c, 'y', 'x'), id(c, 'z', 'x')];
      if ((c[0] + c[1] + c[2]) % 2 === 1) batch.triangle(x, y, z); else batch.triangle(x, z, y);
    }
  }

  /** A soft-edged block. `puff` swells each face, for upholstery. */
  roundedBox(brush: Brush, min: Vec3, max: Vec3, radius: number, options: { segments?: number; puff?: number; collide?: boolean; occlude?: boolean } = {}): void {
    const { puff = 0 } = options, segments = this.segments(options.segments ?? 3, 2), size: Vec3 = [max[0] - min[0], max[1] - min[1], max[2] - min[2]], { batch } = brush;
    const r = Math.min(radius, size[0] / 2, size[1] / 2, size[2] / 2) * 0.999, middle = puff > 0 ? this.segments(6, 3) : 1;
    const ticks = (extent: number): number[] => {
      const out: number[] = [];
      // Equal angles around the corner, projected onto the flat face the grid lives on.
      for (let i = 0; i < segments; i++) out.push(r * (1 - Math.tan((1 - i / segments) * Math.PI / 4)));
      for (let i = 0; i <= middle; i++) out.push(r + (extent - 2 * r) * i / middle);
      for (let i = segments - 1; i >= 0; i--) out.push(extent - r * (1 - Math.tan((1 - i / segments) * Math.PI / 4)));
      return out;
    };
    const [x0, y0, z0] = min, [x1, y1, z1] = max, [w, h, d] = size;
    const faces: readonly [Vec3, Vec3, Vec3][] = [
      [[x0, y0, z1], [w, 0, 0], [0, h, 0]], [[x1, y0, z0], [-w, 0, 0], [0, h, 0]], [[x1, y0, z1], [0, 0, -d], [0, h, 0]],
      [[x0, y0, z0], [0, 0, d], [0, h, 0]], [[x0, y1, z1], [w, 0, 0], [0, 0, -d]], [[x0, y0, z0], [w, 0, 0], [0, 0, d]],
    ];
    for (const [origin, du, dv] of faces) {
      const u = unit(du), v = unit(dv), n = cross(u, v), lu = length(du), lv = length(dv), us = ticks(lu), vs = ticks(lv), chart = this.chart(brush, origin, du, dv, n), base = batch.vertices;
      for (const b of vs) for (const a of us) {
        const q = add(origin, add(scale(u, a), scale(v, b)));
        const core = q.map((c, i) => Math.min(max[i]! - r, Math.max(min[i]! + r, c))) as unknown as Vec3;
        const s = a / lu * 2 - 1, t = b / lv * 2 - 1, bulge = puff * (1 - s * s) * (1 - t * t);
        const round = unit(add(q, scale(core, -1)));
        const tilt = add(scale(u, 4 * puff * s * (1 - t * t) / lu), scale(v, 4 * puff * t * (1 - s * s) / lv));
        const normal = unit(add(round, tilt)), p = add(add(core, scale(round, r)), scale(n, bulge));
        this.vertex(brush, p, normal, unit(add(u, scale(normal, -dot(u, normal)))), 1, a, b, chart, a / lu, b / lv);
      }
      const cols = us.length;
      for (let j = 0; j + 1 < vs.length; j++) for (let i = 0; i + 1 < cols; i++) {
        const a = base + j * cols + i;
        batch.triangle(a, a + 1, a + cols + 1); batch.triangle(a, a + cols + 1, a + cols);
      }
    }
    if (options.occlude !== false) this.occluder(add(min, [r / 2, r / 2, r / 2]), add(max, [-r / 2, -r / 2, -r / 2]));
    if (options.collide) this.collider(min, max);
  }

  /** Turns a profile of [radius, height] points, listed bottom to top on the outside, around the Y axis through `center`. Corners sharper than `crease` degrees stay crisp. */
  lathe(brush: Brush, center: Vec3, profile: readonly Vec2[], segments = 24, crease = 44): void {
    const { batch } = brush, widest = Math.max(...profile.map((p) => p[0])), sharp = Math.cos(crease * Math.PI / 180), n = this.turns(segments, widest);
    const flat = profile.slice(1).map((p, j): Vec3 => unit([p[1] - profile[j]![1], profile[j]![0] - p[0], 0]));
    const smooth = (here: number, other: number): Vec3 => { const a = flat[here]!, b = flat[other]; return b && dot(a, b) > sharp ? unit(add(a, b)) : a; };
    let run = 0;
    for (let j = 0; j + 1 < profile.length; j++) {
      const from = profile[j]!, to = profile[j + 1]!, step = Math.hypot(to[0] - from[0], to[1] - from[1]), base = batch.vertices;
      if (step < 1e-7) continue;
      for (const [point, slope, v] of [[from, smooth(j, j - 1), run], [to, smooth(j, j + 1), run + step]] as const) for (let i = 0; i <= n; i++) {
        const angle = i / n * 2 * Math.PI, c = Math.cos(angle), s = Math.sin(angle);
        this.vertex(brush, add(center, [point[0] * c, point[1], -point[0] * s]), [slope[0] * c, slope[1], -slope[0] * s], [-s, 0, -c], 1, angle * widest, v, -1, i / n, 0);
      }
      for (let i = 0; i < n; i++) {
        const a = base + i, b = a + n + 1;
        if (from[0] > 1e-6) batch.triangle(a, a + 1, b + 1);
        if (to[0] > 1e-6) batch.triangle(a, b + 1, b);
      }
      run += step;
    }
  }

  /** A round bar between two points, its rims softened by `bevel`. */
  cylinder(brush: Brush, from: Vec3, to: Vec3, radius: number, { top = radius, segments = 16, bevel = Math.min(0.004, radius * 0.25), caps = true }: { /** Radius at the far end. */ top?: number; segments?: number; bevel?: number; caps?: boolean } = {}): void {
    this.along(from, to, (h) => {
      const b = Math.min(bevel, h / 3), side: Vec2[] = b > 0 && caps ? [[radius - b, 0], [radius, b], [top, h - b], [top - b, h]] : [[radius, 0], [top, h]];
      this.lathe(brush, [0, 0, 0], caps ? [[0, 0], ...side, [0, h]] : side, segments, 50);
    });
  }

  /** A round section swept along points: legs, rails, taps, cables. */
  tube(brush: Brush, path: readonly Vec3[], radius: number, { segments = 8, closed = false, caps = true, smooth = 0, taper = () => 1 }: TubeOptions = {}): void {
    const points = smooth > 0 ? curve(path, this.segments(smooth, 1), closed) : [...path], count = points.length, n = this.segments(segments, 5), { batch } = brush;
    if (count < 2) return;
    const at = (i: number): Vec3 => points[closed ? (i + count) % count : Math.min(count - 1, Math.max(0, i))]!, base = batch.vertices, rings = closed ? count + 1 : count;
    let side: Vec3 | null = null, run = 0;
    const ends: { center: Vec3; dir: Vec3; ring: number }[] = [];
    for (let i = 0; i < rings; i++) {
      const p = at(i), dir = unit(subtract(at(i + 1), at(i - 1))), r = radius * taper(i / (rings - 1));
      // Carry the last ring's side along, so the section never twists.
      const seed: Vec3 = side ?? (Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]);
      side = unit(subtract(seed, scale(dir, dot(seed, dir))));
      const other = cross(dir, side);
      if (i > 0) run += length(subtract(p, at(i - 1)));
      for (let j = 0; j <= n; j++) {
        const a = j / n * 2 * Math.PI, normal = add(scale(side, Math.cos(a)), scale(other, Math.sin(a)));
        this.vertex(brush, add(p, scale(normal, r)), normal, dir, 1, run, -a * radius, -1, j / n, i / (rings - 1));
      }
      if (i === 0 || i === rings - 1) ends.push({ center: p, dir: i === 0 ? scale(dir, -1) : dir, ring: base + i * (n + 1) });
    }
    for (let i = 0; i + 1 < rings; i++) for (let j = 0; j < n; j++) {
      const a = base + i * (n + 1) + j, b = a + n + 1;
      batch.triangle(a, a + 1, b + 1); batch.triangle(a, b + 1, b);
    }
    if (!caps || closed) return;
    for (const [e, { center, dir, ring }] of ends.entries()) {
      const middle = this.vertex(brush, center, dir, unit(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), 1, 0, 0, -1, 0, 0), rim: number[] = [];
      for (let j = 0; j <= n; j++) {
        const o = (ring + j) * 3, p: Vec3 = [batch.positions[o]!, batch.positions[o + 1]!, batch.positions[o + 2]!], q = this.toLocal(p);
        rim.push(this.vertex(brush, q, dir, unit(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), 1, q[0] - center[0], q[2] - center[2], -1, 0, 0));
      }
      for (let j = 0; j < n; j++) if (e === 0) batch.triangle(middle, rim[j + 1]!, rim[j]!); else batch.triangle(middle, rim[j]!, rim[j + 1]!);
    }
  }

  /**
   * A profile swept along points with mitred corners: mouldings, gutters, handrails, picture frames. The profile's x points to the
   * right of travel and its y along `up`; list it counter-clockwise, as seen looking back along the path.
   */
  sweep(brush: Brush, profile: readonly Vec2[], path: readonly Vec3[], { closed = false, up = [0, 1, 0], smooth = false, caps = true, occlude = false }: SweepOptions = {}): void {
    const n = path.length, spans = closed ? n : n - 1, dirs = Array.from({ length: spans }, (_, i) => unit(subtract(path[(i + 1) % n]!, path[i]!)));
    const right = (d: Vec3): Vec3 => unit(cross(d, up));
    const joint = (i: number): { side: Vec3; rise: Vec3 } => {
      const before = closed ? dirs[(i - 1 + spans) % spans]! : dirs[Math.max(0, i - 1)]!, after = closed ? dirs[i % spans]! : dirs[Math.min(spans - 1, i)]!;
      const a = right(before), b = right(after), middle = unit(add(a, b)), rise = cross(middle, unit(add(before, after)));
      return { side: scale(middle, 1 / Math.max(0.2, dot(middle, a))), rise: dot(rise, up) < 0 ? scale(rise, -1) : rise };
    };
    const joints = Array.from({ length: closed ? n + 1 : n }, (_, i) => joint(i % n)), put = (i: number, p: Vec2): Vec3 => add(path[i % n]!, add(scale(joints[i]!.side, p[0]), scale(joints[i]!.rise, p[1])));
    const { batch } = brush, m = profile.length;
    let run = 0;
    for (let i = 0; i < spans; i++) {
      const d = dirs[i]!, step = length(subtract(path[(i + 1) % n]!, path[i]!));
      let around = 0;
      for (let j = 0; j < m; j++) {
        const p = profile[j]!, q = profile[(j + 1) % m]!, wide = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (wide < 1e-7) continue;
        const a = put(i, p), b = put(i + 1, p), c = put(i + 1, q), e = put(i, q), face = unit(cross(subtract(e, a), subtract(b, a)));
        const softened = (k: number): Vec3 => {
          if (!smooth) return face;
          const o = profile[(k - 1 + m) % m]!, t = profile[k % m]!, s = profile[(k + 1) % m]!, flat = (x: Vec2, y: Vec2): Vec2 => { const l = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1; return [(x[1] - y[1]) / l, (y[0] - x[0]) / l]; };
          const g = flat(o, t), h = flat(t, s);
          return unit(add(scale(right(d), g[0] + h[0]), scale(joints[i]!.rise, g[1] + h[1])));
        };
        const na = softened(j), nb = softened(j + 1), square = (nn: Vec3): Vec3 => unit(subtract(d, scale(nn, dot(d, nn)))), v0 = -around, v1 = -around - wide;
        const ids = [this.vertex(brush, a, na, square(na), 1, run, v0, -1, 0, 0), this.vertex(brush, e, nb, square(nb), 1, run, v1, -1, 0, 1), this.vertex(brush, c, nb, square(nb), 1, run + step, v1, -1, 1, 1), this.vertex(brush, b, na, square(na), 1, run + step, v0, -1, 1, 0)];
        batch.triangle(ids[0]!, ids[1]!, ids[2]!); batch.triangle(ids[0]!, ids[2]!, ids[3]!);
        around += wide;
      }
      run += step;
      if (occlude) {
        const xs = profile.map((p) => p[0]), ys = profile.map((p) => p[1]), c0 = put(i, [Math.min(...xs), Math.min(...ys)]), c1 = put(i + 1, [Math.max(...xs), Math.max(...ys)]);
        this.occluder(c0.map((v, k) => Math.min(v, c1[k]!)) as unknown as Vec3, c0.map((v, k) => Math.max(v, c1[k]!) + 1e-4) as unknown as Vec3);
      }
    }
    if (caps && !closed) {
      this.polygon(brush, profile.map((p) => put(0, p)).reverse(), { bake: false });
      this.polygon(brush, profile.map((p) => put(n - 1, p)), { bake: false });
    }
  }

  /** A flat polygon in any plane, listed counter-clockwise seen from its front. Its pattern lies level, or up the slope with `upright`. */
  polygon(brush: Brush, points: readonly Vec3[], options: QuadOptions & { holes?: readonly (readonly Vec3[])[]; /** Metres from its left and right end within which its light is that a little further in: for a wall that ends inside another or against it. */ shy?: number } = {}): void {
    let n: Vec3 = [0, 0, 0];
    points.forEach((p, i) => { const q = points[(i + 1) % points.length]!; n = add(n, cross(p, q)); });
    if (length(n) < 1e-9) return;
    n = unit(n);
    const u = Math.abs(n[1]) > 0.999 ? [1, 0, 0] as Vec3 : unit(cross([0, 1, 0], n)), v = cross(n, u), flat = (p: Vec3): Vec2 => [dot(p, u), dot(p, v)];
    const outline = points.map(flat), holes = (options.holes ?? []).map((h) => h.map(flat)), all = [...outline, ...holes.flat()], solid = [...points, ...(options.holes ?? []).flat()];
    const a0 = Math.min(...outline.map((p) => p[0])), a1 = Math.max(...outline.map((p) => p[0])), b0 = Math.min(...outline.map((p) => p[1])), b1 = Math.max(...outline.map((p) => p[1])), h = dot(points[0]!, n), shy = Math.min(options.shy ?? 0, (a1 - a0) / 3);
    const chart = options.bake === false ? OPEN_CHART : this.chart(brush, add(scale(n, h), add(scale(u, a0 + shy), scale(v, b0))), scale(u, a1 - a0 - 2 * shy), scale(v, b1 - b0), n);
    const ids = solid.map((p, i) => {
      const [a, b] = all[i]!, s = (a - a0) / (a1 - a0), t = (b - b0) / (b1 - b0), across = options.unitUv ? s : a, up = options.unitUv ? t : b;
      return this.vertex(brush, p, n, options.upright ? v : u, options.upright ? -1 : 1, options.upright ? up : across, options.upright ? across : up, chart, s, t);
    });
    for (const [a, b, c] of triangulate(outline, holes)) brush.batch.triangle(ids[a]!, ids[b]!, ids[c]!);
  }

  /** An upright solid over an outline of [x, z] points, in either order. */
  prism(brush: Brush, outline: readonly Vec2[], y0: number, y1: number, { holes = [], sides = brush, top = true, bottom = false, bake = true, collide = false, occlude = false }: { holes?: readonly (readonly Vec2[])[]; sides?: Brush | null; top?: boolean; bottom?: boolean; bake?: boolean; collide?: boolean; occlude?: boolean } = {}): void {
    const area = (r: readonly Vec2[]): number => r.reduce((sum, p, i) => { const q = r[(i + 1) % r.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0);
    // Counter-clockwise seen from above, where +Z points down the page.
    const ring = area(outline) < 0 ? [...outline] : [...outline].reverse(), inner = holes.map((h) => (area(h) < 0 ? [...h] : [...h].reverse()));
    if (top) this.polygon(brush, ring.map(([x, z]): Vec3 => [x, y1, z]), { bake, holes: inner.map((h) => h.map(([x, z]): Vec3 => [x, y1, z])) });
    if (bottom) this.polygon(brush, [...ring].reverse().map(([x, z]): Vec3 => [x, y0, z]), { bake, holes: inner.map((h) => [...h].reverse().map(([x, z]): Vec3 => [x, y0, z])) });
    if (sides) for (const loop of [ring, ...inner.map((h) => [...h].reverse())]) loop.forEach((p, i) => {
      const q = loop[(i + 1) % loop.length]!;
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-4) this.quad(sides, [p[0], y0, p[1]], [q[0] - p[0], 0, q[1] - p[1]], [0, y1 - y0, 0], { bake });
    });
    if (!collide && !occlude) return;
    const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]), min: Vec3 = [Math.min(...xs), y0, Math.min(...zs)], max: Vec3 = [Math.max(...xs), y1, Math.max(...zs)];
    if (occlude) this.occluder(min, max);
    if (collide) this.collider(min, max);
  }

  /** A smooth sheet from a function of (u, v) in 0-1; it faces d/du x d/dv. For cloth, petals, shells and anything free-form. */
  grid(brush: Brush, columns: number, rows: number, at: (u: number, v: number) => Vec3, { closed = false, shade, uv }: { /** The first and last columns meet. */ closed?: boolean; /** Metres in the pattern, instead of the way along the sheet. */ uv?: (p: Vec3) => Vec2; /** Baked light, 0-1, instead of the usual darkening toward the ground. */ shade?: (u: number, v: number) => number } = {}): void {
    const nu = this.segments(columns, closed ? 5 : 1), nv = this.segments(rows, 1), points: Vec3[] = [], { batch } = brush, base = batch.vertices;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) points.push(at(i / nu, j / nv));
    const get = (i: number, j: number): Vec3 => points[Math.min(nv, Math.max(0, j)) * (nu + 1) + (closed ? (i + nu) % nu : Math.min(nu, Math.max(0, i)))]!;
    let wide = 0, tall = 0;
    for (let i = 0; i < nu; i++) wide += length(subtract(points[(nv >> 1) * (nu + 1) + i + 1]!, points[(nv >> 1) * (nu + 1) + i]!));
    for (let j = 0; j < nv; j++) tall += length(subtract(points[(j + 1) * (nu + 1) + (nu >> 1)]!, points[j * (nu + 1) + (nu >> 1)]!));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      let du = subtract(get(i + 1, j), get(i - 1, j)), dv = subtract(get(i, j + 1), get(i, j - 1));
      // At a pole one direction collapses; its neighbours' ring still has it.
      if (length(du) < 1e-7) du = subtract(get(i + 1, j === 0 ? 1 : j - 1), get(i - 1, j === 0 ? 1 : j - 1));
      if (length(dv) < 1e-7) dv = subtract(get(i, j + 1), get(i, j));
      const raw = cross(du, dv), n = length(raw) > 1e-12 ? unit(raw) : ([0, 1, 0] as Vec3), side = subtract(du, scale(n, dot(du, n))), tangent = length(side) > 1e-9 ? unit(side) : unit(cross([0, 1, 0.01], n));
      const [across, up] = uv ? uv(points[j * (nu + 1) + i]!) : [i / nu * wide, j / nv * tall];
      this.vertex(brush, points[j * (nu + 1) + i]!, n, tangent, 1, across, up, shade ? -1 - Math.round(Math.min(1, Math.max(0, shade(i / nu, j / nv))) * 255) : -1, i / nu, j / nv);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = base + j * (nu + 1) + i, b = a + nu + 1, p = points[j * (nu + 1) + i]!, q = points[j * (nu + 1) + i + 1]!, r = points[(j + 1) * (nu + 1) + i]!, s = points[(j + 1) * (nu + 1) + i + 1]!;
      if (length(subtract(q, p)) > 1e-7) batch.triangle(a, a + 1, b + 1);
      if (length(subtract(s, r)) > 1e-7) batch.triangle(a, b + 1, b);
    }
  }

  ellipsoid(brush: Brush, center: Vec3, radii: Vec3, { segments = 20, from = 0, to = 1 }: { segments?: number; /** Share of the height kept, 0 = bottom, 1 = top. */ from?: number; to?: number } = {}): void {
    this.grid(brush, segments, Math.max(3, Math.round(segments / 2 * (to - from))), (u, v) => {
      const a = u * 2 * Math.PI, b = Math.PI * (from + (to - from) * v), s = Math.sin(b);
      return [center[0] + radii[0] * s * Math.cos(a), center[1] - radii[1] * Math.cos(b), center[2] - radii[2] * s * Math.sin(a)];
    }, { closed: true });
  }

  /** Any triangles, counter-clockwise from outside. Edges sharper than `crease` degrees stay crisp; the pattern is projected from the nearest axis. With `bake: false` it stands in the open like the street and takes no baked light. */
  mesh(brush: Brush, positions: readonly Vec3[], triangles: readonly (readonly [number, number, number])[], crease = 40, { bake = true }: { readonly bake?: boolean } = {}): void {
    const sharp = Math.cos(crease * Math.PI / 180), raw = triangles.map(([a, b, c]) => cross(subtract(positions[b]!, positions[a]!), subtract(positions[c]!, positions[a]!))), flat = raw.map(unit), touching = new Map<number, number[]>();
    triangles.forEach((t, i) => t.forEach((p) => { const list = touching.get(p); if (list) list.push(i); else touching.set(p, [i]); }));
    triangles.forEach((t, i) => {
      const n = flat[i]!, ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]), u: Vec3 = ay >= ax && ay >= az ? [1, 0, 0] : ax >= az ? [0, 0, n[0] > 0 ? -1 : 1] : [n[2] > 0 ? 1 : -1, 0, 0], v: Vec3 = ay >= ax && ay >= az ? [0, 0, n[1] > 0 ? -1 : 1] : [0, 1, 0];
      const ids = t.map((p) => {
        const at = positions[p]!, normal = unit(touching.get(p)!.reduce<Vec3>((sum, k) => (dot(flat[k]!, n) > sharp ? add(sum, raw[k]!) : sum), [0, 0, 0]));
        return this.vertex(brush, at, normal, unit(subtract(u, scale(normal, dot(u, normal)))), 1, dot(at, u), dot(at, v), bake ? -1 : OPEN_CHART, 0, 0);
      });
      brush.batch.triangle(ids[0]!, ids[1]!, ids[2]!);
    });
  }

  /** A soft skin whose normals are known better than its triangles tell: they are given with each point, as is its place in the pattern. `along` is the way the pattern's rows run. */
  skin(brush: Brush, points: readonly Vec3[], normals: readonly Vec3[], uvs: readonly Vec2[], along: Vec3, triangles: readonly (readonly [number, number, number])[]): void {
    const ids = points.map((p, i) => { const n = normals[i]!, [u, v] = uvs[i]!; return this.vertex(brush, p, n, unit(subtract(along, scale(n, dot(along, n)))), 1, u, v, OPEN_CHART, 0, 0); });
    for (const [a, b, c] of triangles) brush.batch.triangle(ids[a]!, ids[b]!, ids[c]!);
  }

  /** A ball on its way along a track, again and again. `t`: seconds from the start. */
  roll(zone: Zone, track: readonly { at: Vec3; t: number }[], r: number, color: string): void { this.rolls.push({ zone, r, color, track: track.map(({ at, t }) => ({ at: this.toWorld(at), t })) }); }
  occluder(min: Vec3, max: Vec3): void { this.occluders.push(this.worldBox(min, max)); }
  /** Something that lets light through but hides what is behind it, such as a blind let down. */
  screen(min: Vec3, max: Vec3): void { this.screens.push(this.worldBox(min, max)); }
  collider(min: Vec3, max: Vec3): void {
    if (this.frame.square) { this.colliders.push(this.worldBox(min, max)); return; }
    // A turned box becomes a row of squares, which follow it far better than one box around it.
    const w = max[0] - min[0], d = max[2] - min[2], alongX = w >= d, n = Math.min(12, Math.max(1, Math.round(Math.max(w, d) / Math.max(0.2, Math.min(w, d)))));
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n;
      this.colliders.push(this.worldBox(alongX ? [min[0] + w * a, min[1], min[2]] : [min[0], min[1], min[2] + d * a], alongX ? [min[0] + w * b, max[1], max[2]] : [max[0], max[1], min[2] + d * b]));
    }
  }

  toWorld(p: Vec3): Vec3 {
    const { o, m } = this.frame;
    return [o[0] + m[0]! * p[0] + m[1]! * p[1] + m[2]! * p[2], o[1] + m[3]! * p[0] + m[4]! * p[1] + m[5]! * p[2], o[2] + m[6]! * p[0] + m[7]! * p[1] + m[8]! * p[2]];
  }
  directionToWorld(d: Vec3): Vec3 {
    const { m, k } = this.frame;
    return [(m[0]! * d[0] + m[1]! * d[1] + m[2]! * d[2]) / k, (m[3]! * d[0] + m[4]! * d[1] + m[5]! * d[2]) / k, (m[6]! * d[0] + m[7]! * d[1] + m[8]! * d[2]) / k];
  }
  private toLocal(p: Vec3): Vec3 {
    const { o, m, k } = this.frame, x = p[0] - o[0], y = p[1] - o[1], z = p[2] - o[2], q = k * k;
    return [(m[0]! * x + m[3]! * y + m[6]! * z) / q, (m[1]! * x + m[4]! * y + m[7]! * z) / q, (m[2]! * x + m[5]! * y + m[8]! * z) / q];
  }

  /** The box in world space. At odd angles it is the upright box of the same volume, not the larger one around it. */
  private worldBox(a: Vec3, b: Vec3): Aabb {
    const p = this.toWorld(a), q = this.toWorld(b);
    if (this.frame.square) return { min: [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.min(p[2], q[2])], max: [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.max(p[2], q[2])] };
    const { m } = this.frame, h = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2, (b[2] - a[2]) / 2], r = [0, 1, 2].map((i) => Math.abs(m[i * 3]!) * h[0]! + Math.abs(m[i * 3 + 1]!) * h[1]! + Math.abs(m[i * 3 + 2]!) * h[2]!);
    const k = Math.cbrt(h[0]! * h[1]! * h[2]! * Math.pow(this.frame.k, 3) / Math.max(1e-12, r[0]! * r[1]! * r[2]!)), c = [0, 1, 2].map((i) => (p[i]! + q[i]!) / 2);
    return { min: c.map((v, i) => v - r[i]! * k) as unknown as Vec3, max: c.map((v, i) => v + r[i]! * k) as unknown as Vec3 };
  }

  private chart({ batch: { zone } }: Brush, origin: Vec3, du: Vec3, dv: Vec3, normal: Vec3): number {
    const { k } = this.frame;
    this.charts.push({ zone, origin: this.toWorld(origin), du: scale(this.directionToWorld(du), k), dv: scale(this.directionToWorld(dv), k), normal: this.directionToWorld(normal) });
    return this.charts.length - 1;
  }

  /** `chart` -1 asks for the usual shade of a curved part: darker underneath and close to what it stands on. */
  private vertex({ batch, tint, slot }: Brush, p: Vec3, normal: Vec3, tangent: Vec3, handed: 1 | -1, u: number, v: number, chart: number, s: number, t: number): number {
    const w = this.toWorld(p), n = this.directionToWorld(normal), g = this.directionToWorld(tangent);
    let shade = chart;
    if (chart === -1) { const rise = Math.min(1, Math.max(0, (w[1] - this.ground) / 0.3)), side = Math.min(1, Math.max(0, 0.75 - n[1])); shade = -1 - Math.round((1 - side * (0.42 - 0.3 * rise * (2 - rise))) * 255); }
    const inset = (c: number): number => 0.002 + 0.996 * Math.min(1, Math.max(0, c));
    return batch.vertex(w[0], w[1], w[2], n[0], n[1], n[2], g[0], g[1], g[2], handed, slot < 0 ? u : slot + inset(s), slot < 0 ? v : inset(t), tint, shade, s, t);
  }
}

/** Points along a Catmull-Rom curve through `path`, `spans` per stretch. */
export function curve(path: readonly Vec3[], spans: number, closed = false): Vec3[] {
  const n = path.length, at = (i: number): Vec3 => (closed ? path[(i + n) % n]! : i < 0 ? subtract(scale(path[0]!, 2), path[1]!) : i >= n ? subtract(scale(path[n - 1]!, 2), path[n - 2]!) : path[i]!), out: Vec3[] = [];
  if (n < 3 && !closed) return [...path];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let k = 0; k < spans; k++) {
      const t = k / spans, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j]! + (c[j]! - a[j]!) * t + (2 * a[j]! - 5 * b[j]! + 4 * c[j]! - d[j]!) * t2 + (3 * b[j]! - a[j]! - 3 * c[j]! + d[j]!) * t3)) as unknown as Vec3);
    }
  }
  if (!closed) out.push(path[n - 1]!);
  return out;
}
