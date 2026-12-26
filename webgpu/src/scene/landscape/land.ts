import type { Vec2 } from '../geometry/MeshBuilder';
import { PlaneNoise } from '../noise';
import type { Rect } from '../schema/HomeSpec';
import { boundsOf, OutlineField, outlineOf, reaching } from './outline';

/**
 * The land of a home whose lot is not level: `lot.land` of a house file. Heights are in metres from level 0 of that file, like those of its
 * storeys; x runs east and z south. Without it a lot is level, as most were drawn at first.
 */
export interface LandSpec {
  /**
   * The ground as nature left it, at a few places on the lot and near it. It comes close to each, runs on smoothly between them, and past
   * the outermost goes on with the same fall before it passes into the country around. One place alone gives a level lot, three a slope.
   */
  heights: readonly (readonly [x: number, z: number, y: number])[];
  /** How uneven the natural ground is, in metres up and down; 0.12 when left out. */
  uneven?: number;
  /** Small hills and hollows (`h` below 0), `r` metres from their middle to where they end. */
  mounds?: readonly { at: Vec2; r: number; h: number }[];
  /** Ground that someone made level: under the home, for a terrace, a lawn, a bed or a drive. A later one lies over an earlier one. */
  pads?: readonly Pad[];
  /** The street before the lot: its height at the middle of the front (that of the ground there when left out), and how many metres it climbs with every metre toward the east, or toward the south where it runs that way. */
  street?: { y?: number; climb?: number };
  /** What lies around, to the horizon. */
  country?: Country;
}

export interface Pad {
  /** Its outline: a rectangle by its north-west corner, or corners in order. */ rect?: Rect; poly?: readonly Vec2[];
  y: number;
  /** For ground that was graded and yet is not level, such as a drive or the bed of a stair: a line through it with the heights it passes. Across the line it is level, and `y` is not looked at. */
  along?: readonly (readonly [x: number, z: number, y: number])[];
  /** A place for something beside the lot, a rectangle: it is drawn by itself, so that the ground around it needs no finer grid. */ apart?: true;
  /** Made level by the planner or the kit for the house itself, a path, a ramp, a patio or a drive, or for another house of its row, and not a terrace of the designer. */ graded?: true;
  /** Metres outside its edge over which the ground eases back to what lies around; 1.8 when left out. */ soft?: number;
  /** Its edges stand upright, held by a wall of this look: below it where the pad stands higher than what is around, before the hill where it is cut into one. The wall stands outside the edge and is `HELD` metres thick. */
  wall?: { kind?: 'dry-stone' | 'ashlar' | 'brick' | 'concrete' | 'render' | 'timber' | 'gabion' | 'corten'; color?: string; cap?: string; /** Metres it stands above the higher ground: a parapet. */ over?: number; /** A railing along its top where one could fall more than a step. */ rail?: 'metal' | 'glass' | 'timber' | { style?: 'metal' | 'glass' | 'timber'; color?: string } };
}

/** The country around a home. Everything has a value of its own when left out, which goes with the kind. */
export interface Country {
  /**
   * plain: level to the horizon. rolling: soft hills and dells. valley: the lot lies on one side of a valley, the other side stands across
   * it. mountains: ranges with ridges, faces and scree over foothills. canyon: table mountains and walls of rock. bluff: high ground that
   * breaks off toward the view. lakeside: a basin with a lake in it. cityhill: streets and houses climb a hill over a town.
   */
  kind: 'plain' | 'rolling' | 'valley' | 'mountains' | 'canyon' | 'bluff' | 'lakeside' | 'cityhill';
  /** Compass bearing toward which the land falls and the view opens, in degrees: 0 north, 90 east, 180 south, 270 west. */ opens?: number;
  /** How far the lowest ground or water of that view lies below the lot, in metres. */ drop?: number;
  /** How far the heights around stand above the lot, in metres. */ rise?: number;
  /** Open water in the view, at its lowest place. */ water?: 'lake' | 'river' | 'sea' | 'none'; /** No wind: its water lies like glass and mirrors what stands beside it. */ calm?: boolean;
  /** What lies at the water's edge: a wide strip of stones, or grass and sedge down to a narrow line of wet soil. */ shore?: 'stones' | 'grass';
  /** Share of the land under trees, 0 to 1. */ woods?: number;
  /** How the open land is used. */ fields?: 'hedged' | 'open' | 'vines' | 'orchard' | 'pasture' | 'none';
  /** The rock that shows where it is steep. */ rock?: 'granite' | 'limestone' | 'sandstone' | 'slate' | 'basalt';
  /** Metres above the lot from which snow lies. */ snow?: number;
  /** Houses in the distance, with lit windows after dark. */ settled?: 'farms' | 'village' | 'town' | 'none';
  /** Another number gives another land of the same kind; one of its own for every size of lot when left out. */ seed?: number;
}

/** Thickness of a wall that holds a pad, outside its edge: the ground changes its height inside it. */
export const HELD = 0.3;
/** Width of the strip along the street that stays level across for it, with the front gardens on both sides. */
export const STREET_LEVEL = 15;
/** How far to each side of the lot the street runs before the land closes over it. */
export const STREET_REACH = 290;
/** Where the street lies, as a step out of the lot. */
export const OUT: Readonly<Record<'N' | 'S' | 'E' | 'W' | 'none', Vec2>> = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0], none: [0, 0] };
/** Metres behind the street over which a lot comes to its own height, and past it. */
const FRONT = 5, ACROSS = 12;
/** Metres past the lot to where its fall begins to end, and over which it does. */
const KEEPS = 40, ENDS = 60;
/** How closely the ground keeps to the places it is given, in metres, and what keeps it from tilting where they say nothing about a direction. */
const CLOSE = 1.2, STIFF = 0.6;

export const ease = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** What of a lot decides how its land lies. */
export interface Lying { w: number; d: number; street: 'N' | 'S' | 'E' | 'W' | null; /** Height of a level lot. */ grade: number; land?: LandSpec | undefined }

/** The ground as nature left it: at every place the plane that fits the heights around it best, the nearest most of all. */
export function naturalGround({ w, d, land }: Lying): (x: number, z: number) => number {
  const { heights, uneven = 0.12, mounds = [] } = land!, keeps = Math.max(w, d) / 2 + KEEPS, noise = new PlaneNoise(Math.round(w * 17 + d * 29)), given = Float64Array.from(heights.flat());
  const plane = (x: number, z: number): number => {
    // Asked for a hundred thousand times for one home: the sums of all products are taken in one round, and moved to their middle afterwards.
    let sum = 0, mx = 0, mz = 0, my = 0, xx = 0, xz = 0, zz = 0, xy = 0, zy = 0;
    for (let i = 0; i < given.length; i += 3) { const dx = given[i]! - x, dz = given[i + 1]! - z, py = given[i + 2]!, r = dx * dx + dz * dz + CLOSE * CLOSE, k = 1 / (r * r), kx = k * dx, kz = k * dz; sum += k; mx += kx; mz += kz; my += k * py; xx += kx * dx; xz += kx * dz; zz += kz * dz; xy += kx * py; zy += kz * py; }
    mx /= sum; mz /= sum; my /= sum;
    xx = xx / sum - mx * mx + STIFF; xz = xz / sum - mx * mz; zz = zz / sum - mz * mz + STIFF; xy = xy / sum - mx * my; zy = zy / sum - mz * my;
    const by = xx * zz - xz * xz;
    return my - mx * (xy * zz - zy * xz) / by - mz * (zy * xx - xy * xz) / by;
  };
  return (x, z) => {
    const far = Math.hypot(x, z), kept = far > keeps ? (keeps + ENDS * (1 - Math.exp((keeps - far) / ENDS))) / far : 1;
    let y = plane(x * kept, z * kept) + uneven * ((noise.fbm(x / 9, z / 9, 2) - 0.5) + 2.4 * (noise.fbm(x / 31 + 7, z / 31, 2) - 0.5));
    for (const { at, r, h } of mounds) y += h * ease(r, 0, Math.hypot(x - at[0], z - at[1]));
    return y;
  };
}

/** Height of the street along its middle, `along` metres to the east or the south of the middle of the lot's front. */
export function streetHeight(lying: Lying): (along: number) => number {
  const { land, street, w, d, grade } = lying;
  if (!land || !street) return () => grade;
  const out = OUT[street], front = (street === 'S' || street === 'N' ? d : w) / 2 + 2, { y = naturalGround({ ...lying, land: { ...land, uneven: 0 } })(out[0] * front, out[1] * front), climb = 0 } = land.street ?? {};
  return (along) => y + climb * Math.min(STREET_REACH, Math.max(-STREET_REACH, along));
}

/** The height that a line with heights has beside any point: that of the nearest place on it. */
export function heightAlong(line: NonNullable<Pad['along']>): (x: number, z: number) => number {
  // Every place on a path that climbs asks for it: each piece is kept as its end, its step, the square of its length, its height and its climb.
  const pieces = new Float64Array(Math.max(0, line.length - 1) * 7), low = line[0]![2];
  for (let i = 0; i + 1 < line.length; i++) { const [ax, az, ay] = line[i]!, [bx, bz, by] = line[i + 1]!, dx = bx - ax, dz = bz - az; pieces.set([ax, az, dx, dz, dx * dx + dz * dz || 1, ay, by - ay], i * 7); }
  return (x, z) => {
    let near = Infinity, y = low;
    for (let k = 0; k < pieces.length; k += 7) {
      const ax = pieces[k]!, az = pieces[k + 1]!, dx = pieces[k + 2]!, dz = pieces[k + 3]!, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / pieces[k + 4]!)), ex = x - ax - dx * t, ez = z - az - dz * t, away = Math.sqrt(ex * ex + ez * ez);
      if (away < near - 1e-9) { near = away; y = pieces[k + 5]! + pieces[k + 6]! * t; }
    }
    return y;
  };
}

/** Metres between the places at which the ground around a lot is worked out, and how far past the lot. */
const APART = 0.5, KNOWN = 70;
/** The same smooth ground, worked out once at places half a metre apart and led through them in curves: what is built on a slope asks for tens of thousands of heights, most of them side by side. */
function woven(ground: (x: number, z: number) => number, { w, d }: Lying): (x: number, z: number) => number {
  const nx = Math.ceil((w + 2 * KNOWN) / APART) + 1, nz = Math.ceil((d + 2 * KNOWN) / APART) + 1, west = -(nx - 1) * APART / 2, north = -(nz - 1) * APART / 2, known = new Float64Array(nx * nz).fill(NaN), whole = new Uint8Array(nx * nz);
  /** Works out what is not known yet of the four by four places around a cell, the first of them at (i, j). */
  const fill = (i: number, j: number): void => { for (let q = j; q < j + 4; q++) for (let p = i; p < i + 4; p++) { const at = q * nx + p; if (Number.isNaN(known[at]!)) known[at] = ground(west + p * APART, north + q * APART); } whole[j * nx + i] = 1; };
  return (x, z) => {
    const u = (x - west) / APART, v = (z - north) / APART, i = Math.floor(u), j = Math.floor(v);
    if (!(i >= 1 && j >= 1 && i < nx - 2 && j < nz - 2)) return ground(x, z);
    const s = u - i, t = v - j, a = s * (s * (2 - s) - 1) / 2, b = (s * s * (3 * s - 5) + 2) / 2, c = s * (s * (4 - 3 * s) + 1) / 2, e = s * s * (s - 1) / 2, o = (j - 1) * nx + i - 1, p = o + nx, q = p + nx, r = q + nx;
    if (whole[o] === 0) fill(i - 1, j - 1);
    return t * (t * (2 - t) - 1) / 2 * (a * known[o]! + b * known[o + 1]! + c * known[o + 2]! + e * known[o + 3]!) + (t * t * (3 * t - 5) + 2) / 2 * (a * known[p]! + b * known[p + 1]! + c * known[p + 2]! + e * known[p + 3]!) + t * (t * (4 - 3 * t) + 1) / 2 * (a * known[q]! + b * known[q + 1]! + c * known[q + 2]! + e * known[q + 3]!) + t * t * (t - 1) / 2 * (a * known[r]! + b * known[r + 1]! + c * known[r + 2]! + e * known[r + 3]!);
  };
}
/** The last grounds that were woven, for a home asks for its own from many sides, each time with other places made level on it. */
const wove: { of: readonly unknown[]; ground: (x: number, z: number) => number }[] = [];
function wovenOnce(of: readonly unknown[], make: () => (x: number, z: number) => number): (x: number, z: number) => number {
  const old = wove.find((o) => o.of.every((v, i) => v === of[i]));
  if (old) return old.ground;
  const ground = make();
  if (wove.push({ of, ground }) > 3) wove.shift();
  return ground;
}

/** Metres across a cell in which the edges of level ground are looked for. */
export const NEARBY = 3;
/** The ground of a lot before anything is dug into it: as nature left it, with the street along its front, and made level where it had to be. `around` leads over from that of the lot to the country. */
export function landHeight(lying: Lying, around: ((x: number, z: number, own: (x: number, z: number) => number) => number) | null = null): (x: number, z: number) => number {
  const { w, d, street, grade, land } = lying;
  if (!land) return () => grade;
  const natural = naturalGround(lying), road = streetHeight(lying), out = street ? OUT[street] : OUT.none, wide = street === 'S' || street === 'N', front = (wide ? d : w) / 2;
  const pads = reaching((land.pads ?? []).map(({ rect, poly, y, along, soft = 1.8, wall }) => { const outline = poly ? [...poly] : outlineOf(rect!), over = wall ? HELD : Math.max(0.05, soft); return { ...boundsOf(outline, over), at: along && along.length > 1 ? heightAlong(along) : (): number => y, over, edge: new OutlineField(outline, over + 0.01, NEARBY, true) }; }), NEARBY);
  const open = wovenOnce([land.heights, land.mounds, land.uneven, w, d, street, grade, around], () => woven(around ? (x, z) => around(x, z, natural) : natural, lying));
  return (x, z) => {
    let y = open(x, z);
    // The street has an edge, which a curve through places half a metre apart would round off.
    if (street) {
      const beyond = x * out[0] + z * out[1] - front, along = wide ? x : z, off = Math.max(beyond < 0 ? -beyond / FRONT : beyond > STREET_LEVEL ? (beyond - STREET_LEVEL) / ACROSS : 0, (Math.abs(along) - STREET_REACH) / 40);
      if (off < 1) y += (road(along) - y) * (1 - ease(0, 1, off));
    }
    const near = pads(x, z);
    for (let k = 0; k < near.length; k++) { const p = near[k]!; if (x < p.west || x > p.east || z < p.north || z > p.south) continue; const s = p.edge.at(x, z); if (s < p.over) y += (p.at(x, z) - y) * (1 - ease(0, p.over, s)); }
    return y;
  };
}
