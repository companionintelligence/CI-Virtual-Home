import { PIECES } from '../furniture/registry';
import type { HouseSpec, Opening, Partition, Room, RoomItem, Side } from '../house/types';
import { seeded } from '../noise';

/** Where an office's stories stop: a desk, the team's table, the place that is special to its trade, and the Companion Core. */
export type StopId = 'desk' | 'table' | 'studio' | 'server';
/** `y` is meters above the storey's floor; `turn` is the side it is best seen from, 0 = from the south, counter-clockwise. */
export interface Stop { id: StopId; level: string; at: P; y: number; turn: number }
/** A house file whose Core has a shelf of its own (`hero`) or stands among the things of its room. */
export type OfficeSpec = Omit<HouseSpec, 'hero'> & Partial<Pick<HouseSpec, 'hero'>>;
export interface Office { id: string; name: string; spec: OfficeSpec; stops: readonly Stop[] }

export type P = readonly [number, number];
type Extra = Record<string, unknown>;

/** Inside face of outside walls and partitions from the line they are drawn on. */
const FACE = 0.08;
/** What stands between furniture and a wall: the skirting. */
const SKIRTING = 0.03;

export const put = (type: string, [x, z]: P, rot = 0, extra: Extra = {}): RoomItem => ({ type, at: [x, z], rot, ...extra });

/** Stands something with its back to a wall, or hangs it there. `wall` is the side of the room, `line` its x or z, `along` the place on it. */
export function by(wall: Side, line: number, along: number, type: string, extra: Extra = {}): RoomItem {
  const def = PIECES[type], deep = typeof extra.d === 'number' ? extra.d : def?.size[2] ?? 0.4, off = FACE + deep / 2 + (def?.mount === 'wall' ? 0.002 : SKIRTING);
  const at: P = wall === 'N' ? [along, line + off] : wall === 'S' ? [along, line - off] : wall === 'W' ? [line + off, along] : [line - off, along];
  return put(type, at, { N: 0, W: 90, S: 180, E: 270 }[wall], extra);
}

/** The open rack against a wall with the Companion Core on its clear shelf. */
export function rack(wall: Side, line: number, along: number): RoomItem[] {
  const stand = by(wall, line, along, 'rack-shelf'), rot = stand.rot ?? 0;
  return [stand, put('companion-core', from(stand.at, rot, 0.02), rot, { y: 0.9 })];
}

/** The point `out` meters in front of a place that faces `rot`, and `side` meters to its own left. */
export function from([x, z]: P, rot: number, out: number, side = 0): P {
  const a = rot * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), mm = (v: number): number => Math.round(v * 1000) / 1000;
  return [mm(x + s * out + c * side), mm(z + c * out - s * side)];
}
/** The same small irregularity every time for the same spot, -1 to 1. */
const slack = ([x, z]: P, salt = 0): number => seeded((Math.round(x * 100) * 73856093) ^ (Math.round(z * 100) * 19349663) ^ (salt * 83492791))() * 2 - 1;

export interface Seat { w?: number; d?: number; /** Of the chair. */ color?: string; desk?: Extra; set?: Extra; /** Nobody has moved in yet: a clear desk. */ clear?: boolean }
/** A desk whose user sits on the side it faces, with what is on it and a chair. */
export function seat(at: P, rot: number, { w = 1.5, d = 0.76, color, desk = {}, set = {}, clear = false }: Seat = {}): RoomItem[] {
  return [
    put('office-desk', at, rot, { w, d, ...desk }),
    ...(clear ? [put('laptop', from(at, rot, 0.06, slack(at) * 0.2), rot + slack(at, 1) * 9, { y: 0.74 })] : [put('desk-set', from(at, rot, 0, slack(at, 2) * 0.05), rot, { y: 0.74, w: Math.min(1.34, w - 0.1), d: Math.min(0.62, d - 0.08), ...set })]),
    put('task-chair', from(at, rot, 0.68 + slack(at, 3) * 0.07, slack(at, 4) * 0.09), rot + 180 + slack(at, 5) * 24, color ? { color } : {}),
  ];
}
/** Two rows of desks back to back, `n` to a side; the first row faces `rot`. `skip` lists seats left out, counted along the first row and then the second. */
export function bench(at: P, rot: number, n: number, look: Seat & { skip?: readonly number[] } = {}): RoomItem[] {
  const { w = 1.5, d = 0.76, skip = [] } = look;
  return [0, 1].flatMap((row) => Array.from({ length: n }, (_, i) => (skip.includes(row * n + i) ? [] : seat(from(from(at, rot, 0, (i - (n - 1) / 2) * w), rot + row * 180, d / 2 + 0.01), rot + row * 180, look))).flat());
}

export interface Table { w?: number; d?: number; seats: number; /** Also at the two ends. */ ends?: boolean; chair?: string; chairs?: Extra; set?: Extra | false; look?: Extra; type?: string; y?: number }
/** A meeting table, long from side to side, with its chairs. */
export function table(at: P, rot: number, { w = 2.6, d = 1.1, seats, ends = false, chair = 'conference-chair', chairs = {}, set = {}, look = {}, type = 'conference-table', y = 0.74 }: Table): RoomItem[] {
  const side = Math.ceil((seats - (ends ? 2 : 0)) / 2), pitch = (w - 0.3) / side, out: RoomItem[] = [put(type, at, rot, { w, d, ...look })];
  if (set) out.push(put('meeting-set', at, rot, { y, w: w - 0.3, d: d - 0.2, ...set }));
  for (const s of [0, 180]) for (let i = 0; i < side && i + (s ? side : 0) < seats - (ends ? 2 : 0); i++) { const p = from(at, rot + s, d / 2 + 0.2, (i - (side - 1) / 2) * pitch); out.push(put(chair, from(p, rot + s, slack(p) * 0.07 + 0.03, slack(p, 1) * 0.05), rot + s + 180 + slack(p, 2) * 11, chairs)); }
  if (ends) for (const s of [90, 270]) out.push(put(chair, from(at, rot + s, w / 2 + 0.24), rot + s + 180 + slack(at, s) * 12, chairs));
  return out;
}
/** Chairs around a round table. */
export function around(at: P, r: number, n: number, chair: string, { turn = 0, chairs = {} }: { turn?: number; chairs?: Extra } = {}): RoomItem[] {
  return Array.from({ length: n }, (_, i) => { const a = turn + 360 * i / n; return put(chair, from(at, a, r + 0.16 + slack(at, i) * 0.04), a + 180 + slack(at, i + 9) * 10, chairs); });
}

/** A line of kitchen units along a wall, listed from its west or north end: `[type, width, extra]`, or a bare width for a gap. */
export function run(wall: Side, line: number, start: number, units: readonly (number | readonly [string, number, Extra?])[]): RoomItem[] {
  let at = start;
  return units.flatMap((u) => { const w = typeof u === 'number' ? u : u[1], middle = at + w / 2; at += w; return typeof u === 'number' ? [] : [by(wall, line, Math.round(middle * 1000) / 1000, u[0], { w, ...u[2] })]; });
}

/** Rooms by their corners: west, north, east, south. */
export const room = (no: string, name: string, [x0, z0, x1, z1]: readonly [number, number, number, number], look: Omit<Room, 'no' | 'name' | 'bounds' | 'items'>, items: readonly (RoomItem | readonly RoomItem[])[] = []): Room => ({ no, name, bounds: { x: x0, z: z0, w: x1 - x0, d: z1 - z0 }, ...look, items: items.flat() as RoomItem[] });

type Doors = readonly (readonly [at: number, w?: number])[];
type Look = Omit<Partition, 'from' | 'to' | 'door' | 'doorW' | 'doors'>;
const doorsFrom = (start: number, doors: Doors): Pick<Partition, 'doors'> => (doors.length > 0 ? { doors: doors.map(([at, w = 0.92]) => ({ at: at - start, w, h: 2.4 })) } : {});
/** A partition running east at `z`, with doorways at the given x. */
export const wallX = (z: number, x0: number, x1: number, doors: Doors = [], look: Look = {}): Partition => ({ from: [x0, z], to: [x1, z], ...doorsFrom(x0, doors), ...look });
/** A partition running south at `x`, with doorways at the given z. */
export const wallZ = (x: number, z0: number, z1: number, doors: Doors = [], look: Look = {}): Partition => ({ from: [x, z0], to: [x, z1], ...doorsFrom(z0, doors), ...look });
export const opening = (side: Side, at: number, type: Opening['type'], w: number, h: number, sill: number, look: Partial<Opening> = {}): Opening => ({ side, at, type, w, h, sill, ...look });
