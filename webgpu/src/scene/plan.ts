import type { LandMesh } from './landscape/lotMesh';
import type { CoastPlan, Way } from './coast/shape';
import { PART, WHEN, type Aabb, type Batch, type BatchKind, type Finish, type MeshBuilder, type Vec2, type Vec3, type When, type Zone } from './geometry/MeshBuilder';
import { chartFlats } from './geometry/flats';
import { bakeOcclusion, OCCLUSION_DEFAULTS, type OcclusionAtlas } from './geometry/occlusionBake';
import { finishIndex } from '../rendering/materials/finishes';
import { inAtlas, placePrints, type PlacedPrint } from './prints/places';
import { AFTER, LOOSE, LOT, SETUP } from './portals';
import type { LandSpec } from './landscape/land';
import { settle, type Living } from './living/marks';
import type { PlacedModel } from './models/placing';
import type { Rect, Side } from './schema/HomeSpec';
import { FINISH_BITS, WALL_SIDE, storeyAt, topOf, wallSide, type Storey } from './walls';

export type { Storey } from './walls';

/** Vertices ready for the GPU. Only typed arrays, so a worker hands them over without copying. */
export interface PackedBatch {
  /** Storey its surfaces belong to, -1 outdoors. */ level: number; kind: BatchKind; /** All finishes in it; each vertex names its own. */ finishes: Finish[]; castShadow: boolean; /** Not worth drawing from afar. */ small: boolean;
  /** Near a pool, whose light may play on it. */ shimmer: boolean;
  positions: Float32Array<ArrayBuffer>;
  /** xyz as normalized 16-bit integers; w = place of the finish in FINISHES, and above its seven bits the wall it is part of (WALL_SIDE). */
  normals: Int16Array<ArrayBuffer>;
  /** Metres along the surface; for prints, their place in the print atlas (`inAtlas`). */
  uvs: Float32Array<ArrayBuffer>;
  /** See `packTint` in MeshBuilder; the low six bits of the fourth byte are the zone's index in `HomePlan.rooms`, 63 for open sky. */
  tints: Uint8Array<ArrayBuffer>;
  /** Coordinates in the occlusion atlas, normalized 16-bit. */
  occlusion: Uint16Array<ArrayBuffer>;
  indices: Uint16Array<ArrayBuffer> | Uint32Array<ArrayBuffer>;
  /** The indices of each zone, in order. */
  ranges: BatchRange[];
  bounds: Aabb;
}
/** `count` indices from `start` on belong to a zone, given by its index in `HomePlan.rooms`. */
export interface BatchRange { zone: number; /** Which part of a garden or of the open land, which are too wide to be drawn whole; LOOSE for what reaches out of its room, or into one; SETUP and AFTER for what is not always drawn. */ part: number; start: number; count: number; bounds: Aabb }

export type LuminaireKind = 'downlight' | 'pendant' | 'shade' | 'dome' | 'fire';
/** A light source. `pendant` shines all around, like a globe; a cloth `shade` glows softly to the sides and throws a wide beam up and one down; a `dome` lights only what lies under its hood. */
export interface Luminaire { zone: Zone; kind: LuminaireKind; position: Vec3; lumens: number; /** Direction a downlight or hearth faces. */ facing: Vec3 }

/** A place with its own reflections: a room, or a stretch of garden. */
export interface PlanRoom {
  id: Zone; name: string; indoor: boolean; /** What a home designed here calls the use of the room, such as `bed-kid`; the names of its rooms are those of the people who live there. */ program?: string; /** In an apartment building: a neighbor's flat or a shop, or a stair that all use. Not set for what the home itself has. */ whose?: 'others' | 'shared'; /** Index of its storey, from the lowest. */ level: number; box: Aabb; /** Where its cubemap is captured: eye height, clear of furniture. */ capture: Vec3;
}
/** The leaf of an inner door: from its hinge to its edge, over the floor. */
export interface Leaf { from: Vec2; to: Vec2; y: number; high: number }
export interface PlanOpening { rooms: readonly [Zone, Zone]; center: Vec3; /** Horizontal unit normal from the first room toward the second. */ normal: Vec3; halfWidth: number; /** Author-designated main entrance, when known. */ entry?: boolean }
export interface Glazing { center: Vec3; width: number; height: number; /** Unit normal pointing outdoors. */ outward: Vec3; zone: Zone }

/** Level floor at `y`, or with `rise` a stair or ramp climbing evenly from `y` at the low end of the axis to `y1` at its high end. */
export interface Walkable { rect: Rect; y: number; rise?: { axis: 'x' | 'z'; y1: number }; /** The open ground there, as it lies: its height is that of `ground` of the plan, and `y` that of a level lot. */ ground?: true }

export type WaterKind = 'pool' | 'pond' | 'fountain' | 'lake' | 'river' | 'canal' | 'sea';
export interface WaterPlan {
  kind: WaterKind; /** [x, z] corners in order. */ outline: Vec2[]; holes?: Vec2[][]; /** Height of the surface and of the bed. */ surface: number; floor: number;
  /** Underwater lamps. */ lights: Vec3[]; /** The side water runs over, for an infinity edge. */ weir?: Side; /** Zone whose probe it reflects. */ zone: Zone;
}

/** A single tree, shrub or flower. Without a `y` it stands on the ground. */
export interface Plant { species: string; x: number; z: number; y?: number | undefined; height: number; /** Crown width against the species' usual one. */ spread?: number; turn: number; /** Brightness of its leaves around 1. */ tone: number; leaf?: string; bloom?: string; /** Leaves that something holds up: a wire, a stem, clipped crowns. */ held?: true }
/** Blades over an area. `density` is a share of a full lawn. */
export interface GrassPatch { outline: Vec2[]; holes: Vec2[][]; /** The ground's own height when left out. */ y?: number | undefined; height: number; density: number; kind: 'lawn' | 'meadow' | 'ornamental' | 'reed' }

/** A placed object, for stories, navigation and lighting. `at` is its base; it faces `turn`, 0 = south. */
export interface PlanItem { type: string; zone: Zone; level: string; at: Vec3; turn: number; size: Vec3 }
/** Something put where a stop of the tour is told. `passing`: it is drawn only while the home is being set up. */
export interface Staged { type: string; zone: Zone; box: Aabb; /** The way that one looks at it from, as the turn of a piece that faces there. */ turn: number; /** The piece it lies on. */ on?: Aabb; passing?: true }
/** A named place a camera can visit. `facing` is the horizontal direction it looks out to. */
export interface Anchor { id: string; zone: Zone; at: Vec3; facing: Vec3 }

/** Where somebody stands who has come into a room: x and z, the way to look and up or down, in radians. */
export type Landing = readonly [x: number, z: number, yaw: number, pitch: number];
/** Everything about a home that does not need a GPU. `G` describes the land around it. */
/** A ball that follows a track again and again; `zone` is the index of its room, or that of the open sky. */
export interface Roll { zone: number; track: { at: Vec3; /** Seconds from the start. */ t: number }[]; r: number; color: string }
export interface HomePlan {
  id: string; name: string; seed: number;
  batches: PackedBatch[]; atlas: OcclusionAtlas; prints: PlacedPrint[];
  /** From the lowest up. */ storeys: Storey[];
  rooms: PlanRoom[]; /** The air of bay windows, which belongs to the room behind them. */ nooks?: { outline: Vec2[]; bottom: number; top: number }[]; openings: PlanOpening[]; /** The leaves of inner doors, as they stand open. */ leaves?: Leaf[]; luminaires: Luminaire[]; glazing: Glazing[];
  /** Solid boxes: for walking into, and for blocking sight and sunlight. */
  colliders: Aabb[]; occluders: Aabb[]; /** What hides a room and yet lets light in: windows with their blinds let down. */ screens?: Aabb[]; walkable: Walkable[];
  waters: WaterPlan[]; plants: Plant[]; grass: GrassPatch[]; ground: GroundPlan;
  items: PlanItem[]; anchors: Anchor[]; /** By stop, the most telling first. */ staged?: Record<string, Staged[]>;
  /** The buildings around the lot, the nearest first; each of their vertices names its own, see WALL_SIDE. */
  neighbours?: Aabb[];
  /** Where to stand in the rooms, for a window that lies and for one that stands, found by scripts/aim-rooms.mjs in what is really built. */
  landings?: Readonly<Record<string, readonly [lying: Landing, standing: Landing]>>;
  /** Balls that roll through the home, see `Rolling`. */
  rolls?: Roll[];
  /** What moves in it when nobody acts. */
  living?: Living;
  /** Places kept free for models that the home's file brought along. */
  models?: PlacedModel[];
  /** The land around it as a mesh, where it was laid out ahead of the drawing: at which detail, see `lotMesh`. */
  laid?: { detail: number; mesh: LandMesh };
  /** What the sun's shadow map has to cover. */
  bounds: Aabb;
  /** Where the exterior overview starts. */
  viewpoint: { eye: Vec3; target: Vec3 };
  /** From where the home shows itself best, where that is not from the street: a closed home is seen from there. Whoever comes to its door still comes from the street. */
  shown?: { eye: Vec3; target: Vec3 };
  /** More places worth a picture, by name. */
  views?: { id: string; name: string; eye: Vec3; target: Vec3 }[];
}

/**
 * Ground dug down to `y` inside an outline. A positive `bank` slopes up outside it and a negative one down inside it, over that many
 * metres; 0 cuts straight down and leaves a hole for something built. `water` stands open in the cut: a lake, a river, the sea.
 */
export interface GroundCut { outline: Vec2[]; y: number; bank: number; /** How much its bed rises with every metre toward the east and the south, from `y` in the middle of the lot: the bed of a street that climbs. */ fall?: Vec2; water?: { level: number; edge: 'bank' | 'wall' | 'beach' } }

/** The land, as data both threads can turn into the same height function. */
export type GroundPlan = HillsidePlan | LotPlan;
export interface HillsidePlan {
  /** Maximum elevations for coastal faces and beach rocks beneath reclaimed land. */
  reclaimed?: { rect: Rect; y: number }[];
  kind: 'hillside'; seed: number; slope: number; seaLevel: number; hills: number; /** Where the level ground ends and the hill falls away to the south, from west to east. */ brow: Vec2[]; /** Kept level under the home. */ level: Rect[]; /** And under its terraces, beds and gravel, which one stands on at `y`. */ paved: { rect: Rect; y: number }[];
  /** Ground at `y`, easing into the hill over `soft` metres. */ pads: { rect: Rect; y: number; soft: number }[]; /** Ground is held under `y` here. */ dug: { rect: Rect; y: number }[]; /** Drives and paths, which nothing grows on. */ ways: Way[]; coast: CoastPlan;
  /** What of the hill comes along when the home is a model in someone's room. */ plot: Rect;
}
export interface LotPlan {
  kind: 'lot'; seed: number; w: number; d: number; cover: 'lawn' | 'meadow' | 'desert' | 'forest' | 'urban' | 'gravel';
  context: 'suburb' | 'city' | 'forest' | 'desert' | 'waterfront' | 'rural' | 'hillside';
  street: Side | null; /** Height of the level lot. */ grade: number; cuts: GroundCut[]; /** How it lies where it is not level. */ land?: LandSpec; /** Snow or frost on everything outdoors. */ winter?: WinterPlan;
  /** What floats on its open water and stands high over it, each with half its size. */ afloat?: { at: Vec2; r: number }[];
}

/** Metres of snow, how hard the frost is, 0 to 1, and a map of the lot with four numbers a place: the share of the snow that lies there, how far it is trodden, the height of what the sky sees, and how much of the morning it lies in the shade. */
export interface WinterPlan { snow: number; frost: number; map: { x: number; z: number; step: number; w: number; h: number; data: Float32Array<ArrayBuffer> } }

/** The land that belongs to a home. */
export const plotOf = (ground: GroundPlan): Rect => (ground.kind === 'lot' ? { x: -ground.w / 2, z: -ground.d / 2, w: ground.w, d: ground.d } : ground.plot);

export const PLAN_LIMITS = { /** Zones a plan may have; open sky is the last index. */ zones: 63 } as const;

/** Finishes a pool throws its light on. */
const SHIMMERING = new Set<Finish>(['cedar', 'stucco']);

/** Bakes contact shading and packs a builder's batches, joined across zones: one per storey and kind. `rooms` gives each zone its index. */
export function packBatches(b: MeshBuilder, rooms: readonly PlanRoom[], { texelsPerMetre = OCCLUSION_DEFAULTS.texelsPerMetre, poolZones = [], luminaires = [], storeys = [], lot = null }: { texelsPerMetre?: number | undefined; poolZones?: readonly Zone[]; luminaires?: readonly Luminaire[]; storeys?: readonly Storey[]; /** What belongs to the home of the open land, see `plotOf`. */ lot?: Rect | null } = {}): Pick<HomePlan, 'batches' | 'atlas' | 'prints' | 'rolls' | 'living'> {
  if (rooms.length > PLAN_LIMITS.zones) throw new Error(`A home can have at most ${PLAN_LIMITS.zones} zones; this one has ${rooms.length}`);
  chartFlats(b, rooms, lot);
  const atlas = bakeOcclusion(b.charts, b.occluders, { ...OCCLUSION_DEFAULTS, texelsPerMetre }, luminaires), index = new Map(rooms.map((r, i) => [r.id, i])), groups = new Map<string, { level: number; shimmer: boolean; parts: { batch: Batch; zone: number }[] }>();
  for (const batch of b.batches.values()) {
    if (batch.indexCount === 0) continue;
    const zone = index.get(batch.zone) ?? PLAN_LIMITS.zones, room = rooms[zone], level = room?.indoor ? room.level : -1, shimmer = batch.kind === 'surface' && SHIMMERING.has(batch.finish) && poolZones.includes(batch.zone);
    const key = [level, batch.kind, batch.castShadow, batch.small, shimmer].join(), group = groups.get(key);
    if (group) group.parts.push({ batch, zone }); else groups.set(key, { level, shimmer, parts: [{ batch, zone }] });
  }
  const prints = placePrints(b.prints, printSizes(b));
  const sorted = [...groups.values()].map((group) => ({ ...group, parts: group.parts.sort((p, q) => p.zone - q.zone || p.batch.when - q.batch.when) })), placed = new Map(sorted.flatMap(({ parts }, batch) => { let first = 0; return parts.map(({ batch: m }) => { const at = { batch, first }; first += m.vertices; return [m, at] as const; }); }));
  return { atlas, prints, ...(b.rolls.length > 0 && { rolls: b.rolls.map((r) => ({ ...r, zone: index.get(r.zone) ?? PLAN_LIMITS.zones })) }), living: settle(b, placed), batches: sorted.map((group) => packGroup(group, atlas, prints, storeys, rooms, lot, b.screens)) };
}

/** Metres across each whole picture, the way it is longest and where it is largest. */
function printSizes(b: MeshBuilder): number[] {
  const sizes = b.prints.map(() => 0);
  for (const { kind, positions: p, uvs, indices, indexCount } of b.batches.values()) if (kind === 'print') for (let i = 0; i < indexCount; i++) {
    const v = indices[i]!, w = indices[i % 3 === 2 ? i - 2 : i + 1]!, share = Math.hypot(uvs[v * 2]! - uvs[w * 2]!, uvs[v * 2 + 1]! - uvs[w * 2 + 1]!), slot = Math.floor(uvs[v * 2]!);
    if (share > 0.05) sizes[slot] = Math.max(sizes[slot]!, Math.hypot(p[v * 3]! - p[w * 3]!, p[v * 3 + 1]! - p[w * 3 + 1]!, p[v * 3 + 2]! - p[w * 3 + 2]!) / share);
  }
  return sizes;
}

/** Metres: a part of a wall longer than this may lie in front of rooms on one stretch and behind them on another; one that is as deep goes around a corner. */
const LONG = 2.5, DEEP = 1;
/** Metres that the foot of a wall on a roof may lie under it, and the share of its corners that may stand beside it. */
const FOOT = 0.2, BESIDE_ROOF = 0.25;
/** The wall each vertex of a batch is part of, or null when none is. What hangs together, such as a face or a whole bevelled board, goes with one wall, unless it runs around the home. */
function wallsOf(m: Batch, storeys: readonly Storey[], outdoors: boolean): Uint8Array | null {
  const { positions: p, normals: n, indices, vertices, indexCount } = m;
  let first = 0;
  while (first < vertices && n[first * 4 + 3] === 0) first++;
  if (first === vertices || storeys.length === 0) return null;
  const marked = (mark: number): number => (mark === PART.loose ? WALL_SIDE.none : mark >= PART.building ? mark : mark === PART.within ? WALL_SIDE.within : mark === PART.lid ? WALL_SIDE.lid : mark === PART.ground ? WALL_SIDE.ground : mark - PART.lid);
  let wall = first;
  while (wall < vertices && n[wall * 4 + 3] !== PART.wall) wall++;
  if (wall === vertices) return Uint8Array.from({ length: vertices }, (_, i) => marked(n[i * 4 + 3]!));
  const root = Int32Array.from({ length: vertices }, (_, i) => i), of = (i: number): number => { while (root[i] !== i) i = root[i] = root[root[i]!]!; return i; };
  for (let i = 0; i < indexCount; i += 3) if (n[indices[i]! * 4 + 3] === PART.wall) { const a = of(indices[i]!); root[of(indices[i + 1]!)] = a; root[of(indices[i + 2]!)] = a; }
  for (let i = 0; i < m.twins.length; i += 2) root[of(m.twins[i]!)] = of(m.twins[i + 1]!);
  interface Joined { box: Bounds; faces: [number, number, number]; side: number; /** Square metres in front of each wall, for long parts. */ areas: number[] | null; around: boolean }
  const parts = new Map<number, Joined>(), out = new Uint8Array(vertices);
  for (let i = first; i < vertices; i++) if (n[i * 4 + 3] === PART.wall) {
    const r = of(i);
    let part = parts.get(r);
    if (!part) parts.set(r, part = { box: nothing(), faces: [0, 0, 0], side: 0, areas: null, around: false });
    for (let k = 0; k < 3; k++) { const value = p[i * 3 + k]!; part.box.min[k] = Math.min(part.box.min[k]!, value); part.box.max[k] = Math.max(part.box.max[k]!, value); part.faces[k]! += n[i * 4 + k]!; }
  }
  let some = false;
  for (const part of parts.values()) {
    const { box: { min, max }, faces: [x, y, z] } = part, wide = max[0] - min[0], deep = max[2] - min[2], length = Math.hypot(x, y, z) || 1;
    part.around = Math.min(wide, deep) > DEEP;
    if (part.around || Math.max(wide, deep) > LONG) { some = true; if (!part.around) part.areas = Array.from({ length: 8 }, () => 0); } else part.side = wallSide(storeys, min, max, [x / length, y / length, z / length]);
  }
  if (some) for (let i = 0; i < indexCount; i += 3) {
    const a = indices[i]!, b = indices[i + 1]!, c = indices[i + 2]!, part = n[a * 4 + 3] === PART.wall ? parts.get(of(a))! : null;
    if (!part || !(part.around || part.areas)) continue;
    const at = (v: number): Vec3 => [p[v * 3]!, p[v * 3 + 1]!, p[v * 3 + 2]!], [u, v, w] = [at(a), at(b), at(c)], side = wallSide(storeys, [0, 1, 2].map((k) => Math.min(u[k]!, v[k]!, w[k]!)) as unknown as Vec3, [0, 1, 2].map((k) => Math.max(u[k]!, v[k]!, w[k]!)) as unknown as Vec3, [n[a * 4]! / 32767, n[a * 4 + 1]! / 32767, n[a * 4 + 2]! / 32767], part.box.min[1], part.box.max[1]);
    if (part.areas) part.areas[side]! += Math.hypot((v[1] - u[1]) * (w[2] - u[2]) - (v[2] - u[2]) * (w[1] - u[1]), (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]), (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]));
    else out[a] = out[b] = out[c] = side;
  }
  for (const part of parts.values()) if (part.areas) part.side = part.areas.indexOf(Math.max(...part.areas));
  // Outside, what stands on the roof of its own storey comes off with it: parapets, copings, and the cheeks of a part that rises out of a slope.
  const roofs = outdoors ? storeys.flatMap(({ roofs: own = [] }, storey) => own.map((roof) => ({ ...roof, storey }))) : [], stands = new Map<number, { storey: number; on: number; all: number }>();
  if (roofs.length > 0) for (let i = first; i < vertices; i++) if (n[i * 4 + 3] === PART.wall) {
    const r = of(i), { box: { min, max } } = parts.get(r)!, [x, y, z] = [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!];
    let count = stands.get(r);
    if (!count) stands.set(r, count = { storey: storeyAt(storeys, min[1], max[1]), on: 0, all: 0 });
    if (roofs.some((o) => o.storey >= count.storey && x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && y > topOf(o, x, z) - FOOT)) count.on++;
    count.all++;
  }
  for (const [r, { on, all }] of stands) if (on >= all * (1 - BESIDE_ROOF)) Object.assign(parts.get(r)!, { side: WALL_SIDE.lid, around: false });
  for (let i = first; i < vertices; i++) {
    const mark = n[i * 4 + 3];
    if (mark === PART.wall) { const { around, side } = parts.get(of(i))!; if (!around) out[i] = side; } else out[i] = marked(mark!);
  }
  return out;
}

function packGroup({ level, shimmer, parts }: { level: number; shimmer: boolean; parts: { batch: Batch; zone: number }[] }, atlas: OcclusionAtlas, prints: readonly PlacedPrint[], storeys: readonly Storey[], rooms: readonly PlanRoom[], lot: Rect | null, screens: readonly Aabb[]): PackedBatch {
  const { kind, castShadow, small } = parts[0]!.batch, n = parts.reduce((sum, p) => sum + p.batch.vertices, 0), count = parts.reduce((sum, p) => sum + p.batch.indexCount, 0);
  const positions = new Float32Array(n * 3), normals = new Int16Array(n * 4), uvs = new Float32Array(n * 2), occlusion = new Uint16Array(n * 2), tints = new Uint32Array(n), indices = n > 65535 ? new Uint32Array(count) : new Uint16Array(count);
  const whole: Whole[] = [];
  let first = 0, at = 0;
  for (const { batch: m, zone } of parts) {
    const size = m.vertices, finish = finishIndex(m.finish), walls = wallsOf(m, storeys, level < 0);
    if (whole.at(-1)?.zone !== zone || whole.at(-1)?.when !== m.when) whole.push({ zone, when: m.when, start: at, count: 0 });
    positions.set(m.positions.subarray(0, size * 3), first * 3); normals.set(m.normals.subarray(0, size * 4), first * 4); uvs.set(m.uvs.subarray(0, size * 2), first * 2);
    if (kind === 'print') for (let i = first * 2; i < (first + size) * 2; i += 2) { const slot = Math.floor(uvs[i]!); uvs.set(inAtlas(prints[slot]!, uvs[i]! - slot, uvs[i + 1]!), i); }
    for (let i = 0; i < size; i++) {
      const c = m.charts[i]!, v = first + i;
      // Held to texel centers, so charts never bleed into each other.
      let x: number, y: number;
      if (c < 0) { x = 0.5 + (-1 - c); y = atlas.shadeRow + 2; }
      else { const o = c * 4; x = atlas.slots[o]! + 0.5 + share(m.chartUvs[i * 2]!) * (atlas.slots[o + 2]! - 1); y = atlas.slots[o + 1]! + 0.5 + share(m.chartUvs[i * 2 + 1]!) * (atlas.slots[o + 3]! - 1); }
      occlusion[v * 2] = Math.round(x / atlas.width * 65535); occlusion[v * 2 + 1] = Math.round(y / atlas.height * 65535);
      tints[v] = (m.tints[i]! | zone << 24) >>> 0;
      normals[v * 4 + 3] = walls ? finish | walls[i]! << FINISH_BITS : finish;
    }
    for (let i = 0; i < m.indexCount; i++) indices[at + i] = m.indices[i]! + first;
    first += size; at += m.indexCount; whole.at(-1)!.count += m.indexCount;
  }
  const ranges = partRanges(whole, rooms, positions, indices, lot, screens), bounds = nothing();
  for (const { bounds: { min, max } } of ranges) for (let k = 0; k < 3; k++) { bounds.min[k] = Math.min(bounds.min[k]!, min[k]!); bounds.max[k] = Math.max(bounds.max[k]!, max[k]!); }
  return { level, kind, finishes: [...new Set(parts.map((p) => p.batch.finish))], castShadow, small, shimmer, positions, normals, uvs, tints: new Uint8Array(tints.buffer), occlusion, indices, ranges, bounds };
}

/** Metres that a surface may reach out of its room into the walls around it, and that its middle may lie beside its room where another one is. */
const REACHES = 0.15, ASTRAY = 0.05;
/** Metres beyond its edge that still count as the lot, for what stands right on it. Fences a hand's breadth outside would hang in the air without their ground. */
const EDGE = 0.02;
/** Lines that part the open land and a garden, in metres from the middle of the lot and of the home, and the triangles for which that is worth it. */
const LAND_AT = [-100, -60, -36, -18, 0, 18, 36, 60, 100], GARDEN_AT = [-8, 0, 8], WORTH_PARTING = 400;
/** Metres around a blind that is down within which a window lies. */
const VEIL = 0.14;
interface Whole { zone: number; when: When; start: number; count: number }
/** Sorts the triangles of a batch so that what can be left out of a picture on its own lies together: first what reaches out of a room or into one, then room by room, and the parts of each garden and of the open land, where each lies beside the last. */
function partRanges(whole: readonly Whole[], rooms: readonly PlanRoom[], positions: Float32Array, indices: PackedBatch['indices'], lot: Rect | null, screens: readonly Aabb[]): BatchRange[] {
  const was = indices.slice(), of = new Uint16Array(indices.length / 3), parts: (BatchRange & { bounds: Bounds })[] = [], indoor = rooms.filter((r) => r.indoor).map((r) => r.box), home = nothing();
  for (const box of indoor) for (let k = 0; k < 3; k++) { home.min[k] = Math.min(home.min[k]!, box.min[k]!); home.max[k] = Math.max(home.max[k]!, box.max[k]!); }
  const lies = ({ min, max }: Aabb, x: number, y: number, z: number, by: number): boolean => x > min[0] - by && x < max[0] + by && y > min[1] - by && y < max[1] + by && z > min[2] - by && z < max[2] + by;
  /** Whether a room, other than `own`, is where this point lies. */
  const taken = (own: Aabb | null, x: number, y: number, z: number, by: number): boolean => { if (!lies(home, x, y, z, by)) return false; for (const box of indoor) if (box !== own && lies(box, x, y, z, by)) return true; return false; };
  /** Windows with their blinds down. Nobody sees past those, but what is in them is seen from both sides. */
  const veils = screens.map(({ min, max }): Aabb => ({ min: min.map((v) => v - VEIL) as unknown as Vec3, max: max.map((v) => v + VEIL) as unknown as Vec3 }));
  const middle = indoor.length > 0 ? [(home.min[0] + home.max[0]) / 2, (home.min[2] + home.max[2]) / 2] as const : [0, 0] as const;
  for (const { zone, when, start, count } of whole) {
    const room = rooms[zone], own = room?.indoor ? room.box : null, first = parts.length - LOOSE, land = zone === PLAN_LIMITS.zones, lines = own || when || count <= WORTH_PARTING * 3 ? [] : land ? LAND_AT : GARDEN_AT, wide = lines.length + 1, [mx, mz] = land ? [0, 0] as const : middle;
    for (let part = LOOSE; part < wide * wide; part++) parts.push({ zone, part, start: 0, count: 0, bounds: nothing() });
    const lots = land && lot ? parts.push({ zone, part: LOT, start: 0, count: 0, bounds: nothing() }) - 1 : -1;
    const only = when ? parts.push({ zone, part: when === WHEN.setup ? SETUP : AFTER, start: 0, count: 0, bounds: nothing() }) - 1 : -1;
    const near = own ? veils.filter((v) => [0, 1, 2].every((k) => v.min[k]! < own.max[k]! && v.max[k]! > own.min[k]!)) : veils;
    for (let t = start / 3; t < (start + count) / 3; t++) {
      let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, x = 0, y = 0, z = 0;
      for (let k = 0; k < 3; k++) {
        const v = was[t * 3 + k]! * 3, px = positions[v]!, py = positions[v + 1]!, pz = positions[v + 2]!;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; if (pz < z0) z0 = pz; if (pz > z1) z1 = pz;
        x += px / 3; y += py / 3; z += pz / 3;
      }
      let part = LOOSE;
      if (own) { if (lies(own, x0, y0, z0, REACHES) && lies(own, x1, y1, z1, REACHES) && (lies(own, x, y, z, ASTRAY) || !taken(own, x, y, z, ASTRAY))) part = 0; }
      else if (!taken(null, x, y, z, 0)) { let i = 0, j = 0; while (i < lines.length && x - mx > lines[i]!) i++; while (j < lines.length && z - mz > lines[j]!) j++; part = j * wide + (j % 2 === 1 ? wide - 1 - i : i); }
      if (near.length > 0 && part !== LOOSE && lies(home, x, y, z, 1) && near.some(({ min: a, max: c }) => x1 > a[0] && x0 < c[0] && y1 > a[1] && y0 < c[1] && z1 > a[2] && z0 < c[2])) part = LOOSE;
      const at = of[t] = only >= 0 ? only : lots >= 0 && part !== LOOSE && Math.abs(x - lot!.x - lot!.w / 2) < lot!.w / 2 + EDGE && Math.abs(z - lot!.z - lot!.d / 2) < lot!.d / 2 + EDGE ? lots : first + part, into = parts[at]!, { min, max } = into.bounds;
      into.count += 3;
      if (x0 < min[0]) min[0] = x0; if (y0 < min[1]) min[1] = y0; if (z0 < min[2]) min[2] = z0; if (x1 > max[0]) max[0] = x1; if (y1 > max[1]) max[1] = y1; if (z1 > max[2]) max[2] = z1;
    }
  }
  const order = [...parts.filter((p) => p.part === LOOSE), ...parts.filter((p) => p.part !== LOOSE)], next = new Uint32Array(parts.length);
  let start = 0;
  for (const part of order) { next[parts.indexOf(part)] = part.start = start; start += part.count; }
  for (let t = 0; t < of.length; t++) for (let k = 0; k < 3; k++) indices[next[of[t]!]!++] = was[t * 3 + k]!;
  return order.filter((p) => p.count > 0);
}

const share = (value: number): number => Math.min(1, Math.max(0, value));
interface Bounds { min: [number, number, number]; max: [number, number, number] }
const nothing = (): Bounds => ({ min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });

/** The buffers a worker can hand over instead of copying. */
export const transferables = (plan: HomePlan): ArrayBuffer[] => [...plan.batches.flatMap((b) => [b.positions, b.normals, b.uvs, b.tints, b.occlusion, b.indices].map((a) => a.buffer)), plan.atlas.data.buffer, plan.atlas.slots.buffer, ...(plan.laid ? buffersOf(plan.laid.mesh) : [])];
const buffersOf = ({ positions, normals, dug, wood, park, far, lot, beyond, water }: LandMesh): ArrayBuffer[] => [positions, normals, dug, wood, lot, beyond, ...(park ? [park] : []), ...(far ? [far.lie, far.true, far.shape, far.high] : []), ...(water ? [water.positions, water.depth, water.indices] : [])].map((a) => a.buffer as ArrayBuffer);
