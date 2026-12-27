import type { Vec2 } from '../../geometry/MeshBuilder';
import { heightAlong, landHeight, type LandSpec, type Pad } from '../../landscape/land';
import { insideOutline } from '../../landscape/outline';
import type { HouseSpec, Side } from '../types';
import { lineOf, outlineOf, type Item } from './items';
import { along, box, centroid, clamp, disc, gap, lengthOf, offsetLoop, resample, ribbon, slab, toward, wound, type Outline } from './shapes';

/** Ground that lies within this of the height it should have needs no work. */
const LEVEL = 0.035;
/** Slope across a path from which its bed is cut into the hill and filled up below, so that nobody walks aslant. */
const ASLANT = 0.05;
/** Climb along a path that anybody can walk, or push somebody up: under this in all, it needs no step. */
const EVEN = 0.085;
/** Metres before a garage that lie level for the car, at most, and as a share of the drive. */
const STAND = 5.4, SHARE = 0.4;
/** Metres over which the ground beside a drive comes to its height for each metre that it lies off it, at least and at most; and where a wall holds it. */
const EASES = 2, NEAREST = 1.2, WIDEST = 3.2, WALLED = 0.3;
/** What the paving of a drive or a patio lies over its bed. */
export const LAID = 0.05;

/** Things that stand on level ground, with the room around them: metres each side, and their size where an item gives none. */
const STANDS: Readonly<Record<string, readonly [room: number, w: number, d: number]>> = {
  pergola: [0.35, 4, 3], gazebo: [0.6, 4.4, 4.4], greenhouse: [0.5, 3.6, 2.4], shed: [0.4, 3, 2.4], 'garden-beds': [0.5, 4, 3], 'patio-set': [0.7, 2.2, 2.2], swing: [0.8, 3, 2], 'swing-set': [0.9, 3.4, 2.2], 'play-set': [0.9, 4, 3], playhouse: [0.5, 2, 2], trampoline: [0.6, 3, 3], sandbox: [0.4, 1.8, 1.8], hottub: [0.7, 2.2, 2.2], 'fire-pit': [1.7, 1.2, 1.2], firepit: [1.7, 1.2, 1.2], 'garden-fountain': [0.5, 1.8, 1.8], 'bike-shed': [0.4, 2.2, 1], 'chicken-coop': [0.5, 2, 1.4], glasshouse: [0.3, 6, 2.2], canopy: [0.2, 5, 4], 'terrace-beds': [0.2, 5, 3.9], 'rain-tank': [0.1, 0.7, 0.7], 'loading-dock': [0.2, 4, 2.2], 'sitting-steps': [0.2, 3, 2.4], 'basketball-hoop': [0.6, 1, 1],
};

/**
 * The land of a lot with the ground that its garden needs level or graded: beds of drives and of paths across a slope, and pads for patios, pools and
 * all that stands level. They come before the pads of the house file, so that whatever a designer has made level himself stays as he wants it; only drives go through that.
 */
export function earthworks(spec: HouseSpec): LandSpec | undefined {
  const { lot } = spec, { land } = lot;
  if (!land) return undefined;
  const grade = Math.min(...spec.levels.map((l) => l.y)) < 0.15 ? -0.15 : 0, street = lot.street === 'none' ? null : lot.street ?? spec.entry.side, designed = landHeight({ w: lot.w, d: lot.d, street, grade, land }), own = (land.pads ?? []).map((p) => outlineOfPad(p)), made: { pad: Pad; outline: Outline; at: (x: number, z: number) => number }[] = [], drives: typeof made = [];
  const his = (x: number, z: number): boolean => own.some((o) => insideOutline(o, x, z));
  const at = (x: number, z: number): number => drives.findLast((m) => insideOutline(m.outline, x, z))?.at(x, z) ?? (his(x, z) ? designed(x, z) : made.findLast((m) => insideOutline(m.outline, x, z))?.at(x, z) ?? designed(x, z));
  const add = (outline: Outline, pad: Omit<Pad, 'rect' | 'poly'>, list = made): void => { const line = pad.along; list.push({ pad: { poly: outline, ...pad, graded: true }, outline, at: line ? heightAlong(line) : () => pad.y }); };
  /** Whether an outline lies on ground that a designer has made level, corners and all. Nothing laid here changes that ground: it would only ease out over the wall that he has drawn round it, and bury it. */
  const settled = (outline: Outline): boolean => { const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]); if (!outline.every(([x, z]) => his(x, z))) return false; for (let x = Math.min(...xs) + 0.05; x < Math.max(...xs); x += 0.2) for (let z = Math.min(...zs) + 0.05; z < Math.max(...zs); z += 0.2) if (insideOutline(outline, x, z) && !his(x, z)) return false; return true; };
  /** Makes the ground in an outline level at a height, where it is not so already. */
  const level = (outline: Outline, y: number, soft: number): void => { if ([...outline, centroid(outline)].some(([x, z]) => Math.abs(at(x, z) - y) > LEVEL) && !settled(outline)) add(outline, { y, soft }); };
  const items = (spec.site ?? []).filter((i) => i.enabled !== false), of = (...types: string[]): Item[] => items.filter((i) => types.includes(i.type));
  for (const item of of('path')) if (item.y === undefined && (item.w ?? 1) >= 0.45) path(item, at, add);
  // Paving on ground that a designer has made level lies on that, also beside a floor that is higher.
  for (const item of of('patio')) { const o = outlineOf(item), y = item.y ?? (own.some((q) => insideOutline(q, ...centroid(o))) ? undefined : sillBeside(spec, o, at)) ?? at(...centroid(o)); if (Math.abs(y - at(...centroid(o))) < 1.2 && !(item.y !== undefined && y - at(...centroid(o)) > 0.3)) level(offsetLoop(o, 0.3), y, 1.4); }
  // A drive goes through whatever was made level, walls and all, so its bed is laid last.
  for (const item of of('driveway')) drive(spec, item, street, at, (outline, pad) => { add(outline, pad, drives); });
  for (const item of of('pool', 'basin', 'turtle-pool', 'rill', 'pond')) {
    const o = item.poly && item.poly.length > 2 ? outlineOf(item) : slab(item.at ?? [0, 0], item.w ?? 6, item.d ?? 4, item.rot ?? 0), [x, z] = centroid(o);
    level(offsetLoop(o, item.type === 'pond' ? 0.5 : 0.9), item.type === 'pond' ? at(x, z) : item.y ?? at(x, z), item.type === 'pond' ? 2.4 : 1.6);
  }
  for (const item of items) {
    const stands = STANDS[item.type];
    if (!stands || !item.at || (item.y !== undefined && item.y - at(item.at[0], item.at[1]) > 0.3)) continue;
    const [room, w, d] = stands, r = item.r, wide = (item.w ?? (r ? 2 * r : w)) + 2 * room, deep = (item.d ?? (r ? 2 * r : d)) + 2 * room;
    level(r && !item.w ? disc([item.at[0], item.at[1]], r + room, r + room, 16) : slab([item.at[0], item.at[1]], wide, deep, item.rot ?? 0), at(item.at[0], item.at[1]), 1.1);
  }
  return { ...land, pads: [...made.map((m) => m.pad), ...land.pads ?? [], ...drives.map((m) => m.pad)] };
}

/** The corners of a pad, whichever way it is given. */
export const outlineOfPad = ({ rect: r, poly }: Pad): Outline => wound(r ? [[r.x, r.z], [r.x + r.w, r.z], [r.x + r.w, r.z + r.d], [r.x, r.z + r.d]] : (poly ?? []).map((p): Vec2 => [p[0], p[1]]));

/** The height at which paving before a house lies a small step under its floor, where that is near the ground there. */
function sillBeside(spec: HouseSpec, outline: Outline, at: (x: number, z: number) => number): number | undefined {
  const r = box(outline), y = at(...centroid(outline));
  return spec.levels.filter((l) => l.y > -9 && Math.abs(l.y - y) < 0.9 && l.footprint.some((f) => r.x < f.x + f.w + 0.4 && r.x + r.w > f.x - 0.4 && r.z < f.z + f.d + 0.4 && r.z + r.d > f.z - 0.4)).map((l) => l.y - LAID - 0.02).sort((p, q) => Math.abs(p - y) - Math.abs(q - y))[0];
}

/** A bed for a path that runs across a slope. */
function path(item: Item, at: (x: number, z: number) => number, add: (outline: Outline, pad: Omit<Pad, 'rect' | 'poly'>) => void): void {
  const line = lineOf({ ...item, meander: undefined }), w = item.w ?? 1, long = lengthOf(line);
  if (line.length < 2 || long < 1.5) return;
  const n = Math.max(2, Math.ceil(long / 1.6)), points = Array.from({ length: n + 1 }, (_, k) => { const { at: p, dir } = along(line, clamp(long * k / n, 0.001, long - 0.001)); return { p, y: at(...p), tilt: (at(p[0] - dir[1] * w / 2, p[1] + dir[0] * w / 2) - at(p[0] + dir[1] * w / 2, p[1] - dir[0] * w / 2)) / w }; });
  // Where only a short piece is too steep to walk, the whole path is laid evenly, so that nobody with a pram or a wheelchair meets a step.
  const y0 = points[0]!.y, y1 = points.at(-1)!.y, even = Math.abs(y1 - y0) / long < EVEN && points.slice(1).some((p, k) => Math.abs(p.y - points[k]!.y) * n / long > EVEN);
  if (even) points.forEach((p, k) => { p.y = y0 + (y1 - y0) * k / n; });
  if (!even && points.every(({ tilt }) => Math.abs(tilt) < ASLANT)) return;
  const fine = resample(line, 0.8);
  add(wound(ribbon(fine.length > 1 ? fine : line, w + 0.3)), { y: points[0]!.y, along: points.map(({ p, y }) => [p[0], p[1], y] as const), soft: 0.9 });
}

/** The two ends of a drive, the one at the street first, and how wide it is. */
export function driveLine(item: Item, street: Side | null): { from: Vec2; to: Vec2; w: number } {
  const [cx, cz] = item.at ?? [0, 0], out: Vec2 = street === 'N' ? [0, -1] : street === 'E' ? [1, 0] : street === 'W' ? [-1, 0] : [0, 1];
  if (item.poly && item.poly.length > 2) { const r = box(outlineOf(item)), x = r.x + r.w / 2, z = r.z + r.d / 2, long = out[0] !== 0; return { from: [x + out[0] * r.w / 2, z + out[1] * r.d / 2], to: [x - out[0] * r.w / 2, z - out[1] * r.d / 2], w: long ? r.d : r.w }; }
  const a = (item.rot ?? 0) * Math.PI / 180, w = item.w ?? 3.4, d = item.d ?? 6, deep: Vec2 = [Math.sin(a), Math.cos(a)], wide: Vec2 = [Math.cos(a), -Math.sin(a)], along = Math.abs(deep[0] * out[0] + deep[1] * out[1]) >= Math.abs(wide[0] * out[0] + wide[1] * out[1]) - 1e-6, dir = along ? deep : wide, half = (along ? d : w) / 2, way = dir[0] * out[0] + dir[1] * out[1] < 0 ? -1 : 1;
  return { from: [cx + dir[0] * half * way, cz + dir[1] * half * way], to: [cx - dir[0] * half * way, cz - dir[1] * half * way], w: along ? w : d };
}

/** The bed of a drive: level where the car stands before the garage, and from there to the street with a soft change of grade at both ends. */
function drive(spec: HouseSpec, item: Item, street: Side | null, at: (x: number, z: number) => number, add: (outline: Outline, pad: Omit<Pad, 'rect' | 'poly'>) => void): void {
  const { from, to, w } = driveLine(item, street), long = gap(from, to), garage = spec.levels.find((l) => (l.openings ?? []).some((o) => o.type === 'garage') && l.footprint.some((f) => to[0] > f.x - 1.4 && to[0] < f.x + f.w + 1.4 && to[1] > f.z - 1.4 && to[1] < f.z + f.d + 1.4)), y0 = at(...from), y1 = garage && Math.abs(garage.y - at(...to)) < 2.5 ? garage.y - LAID - 0.02 : at(...to);
  if (long < 1) return;
  // It gives up room for the car before it gets too steep.
  const rise = Math.abs(y1 - y0), stand = clamp(long - rise * 1.25 * 6, 0, Math.min(STAND, long * SHARE)), run = long - stand, points: [number, number, number][] = [], ramp = 0.2, eased = (t: number): number => { const v = 1 / (1 - ramp); return t < ramp ? v * t * t / (2 * ramp) : t > 1 - ramp ? 1 - v * Math.pow(1 - t, 2) / (2 * ramp) : v * (t - ramp / 2); };
  for (let k = 0; k <= 10; k++) { const [x, z] = toward(from, to, run / long * k / 10); points.push([x, z, y0 + (y1 - y0) * eased(k / 10)]); }
  if (stand > 0.1) points.push([to[0], to[1], y1]);
  const sides = Array.from({ length: 9 }, (_, k) => k / 8).flatMap((t) => { const [x, z] = toward(from, to, t), nx = (to[1] - from[1]) / long * w / 2, nz = -(to[0] - from[0]) / long * w / 2; return [[x - nx, z - nz], [x + nx, z + nz]] as Vec2[]; }), bed = heightAlong(points);
  if (sides.every(([x, z]) => Math.abs(at(x, z) - bed(x, z)) < LEVEL)) return;
  // The higher the ground beside it, the further it leans back, or it would stand like a wave.
  const most = Math.max(...sides.map(([x, z]) => Math.abs(at(x, z) - bed(x, z)))), soft = clamp(most * EASES, NEAREST, WIDEST), walls = (spec.lot.land?.pads ?? []).filter((p) => p.wall).map(outlineOfPad), turn = Math.atan2(to[0] - from[0], to[1] - from[1]) * 180 / Math.PI;
  const held = (t: number): boolean => { const [x, z] = toward(from, to, t); return walls.some((o) => insideOutline(o, x, z)); }, ends = item.poly && item.poly.length > 2 || !held(0.999) ? 1 : Array.from({ length: 101 }, (_, k) => 1 - k / 100).find((t) => !held(Math.min(t, 0.999))) ?? 0;
  if (item.poly && item.poly.length > 2) { add(wound(offsetLoop(outlineOf(item), 0.25)), { y: y1, along: points, soft }); return; }
  // Where a designer's wall holds the hill beside it, the drive leaves that wall standing.
  const piece = (t0: number, t1: number, soft: number): void => { if ((t1 - t0) * long > 0.1) add(wound(slab(toward(from, to, (t0 + t1) / 2), w + 0.5, (t1 - t0) * long + 0.5, turn)), { y: y1, along: points, soft }); };
  piece(0, ends, soft); piece(ends, 1, WALLED);
}

/** The steepest that a line of heights gets, as metres of climb for each metre. */
export const steepest = (line: NonNullable<Pad['along']>): number => line.slice(1).reduce((most, [x, z, y], k) => { const [px, pz, py] = line[k]!, long = Math.hypot(x - px, z - pz); return long < 0.05 ? most : Math.max(most, Math.abs(y - py) / long); }, 0);
