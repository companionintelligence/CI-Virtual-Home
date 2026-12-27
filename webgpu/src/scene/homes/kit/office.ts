// What an office has and a home does not: desks in groups, a table to meet at, a counter for visitors, a bench with its tools, and the open rack that carries the Companion Core in a room of its own.
import type { Side } from '../../house/types';
import { around, bench, seat, table, type Seat, type Table } from '../../office/layout';
import type { RoomItem } from '../../house/types';
import { type Extra, type Home, num, type Room, type Thing, together } from './home';
import { ahead, at, mm, type P, type Where } from './measure';

/** Where the stories of an office stop: a desk, the team's table, the place that is special to its trade, and the Companion Core. Each is named once with `room.place('desk', ...)`. */
export const STOPS = ['desk', 'table', 'studio', 'server'] as const;
/** The company in an office: how many people work there, and the slug of their life. */
export interface OfficeLook { headcount: number; company: string }

/** Things written with the short helpers of the older offices, put down in a room as one group. */
function putAll(room: Room, items: readonly RoomItem[]): Thing[] {
  const group = together();
  return items.map(({ type, at: p, rot, ...extra }) => room.put(type, p as unknown as P, rot ?? 0, extra as Extra, group));
}

/** A desk whose user sits on the side it faces, with its chair and what is on it. */
export const deskFor = (room: Room, p: P, rot = 0, look: Seat = {}): Thing => putAll(room, seat(p, rot, look))[0]!;
/** Two rows of desks back to back, `n` to a side; `skip` leaves seats out, counted along the first row and then the second. Returns the desks, in that order. */
export const desks = (room: Room, p: P, rot = 0, n = 2, look: Seat & { skip?: readonly number[] } = {}): Thing[] => putAll(room, bench(p, rot, n, look)).filter((t) => t.item.type === 'office-desk');
/** A table to meet at, long from side to side, or a round one with `r`, and a lamp over it. */
export function meeting(room: Room, p: P, { rot = 0, r, lamp = 'bar-light', drop, ...look }: Table & { rot?: number; r?: number; lamp?: string | false; drop?: number }): Thing {
  const long = look.w ?? 2.6, made = r ? putAll(room, [{ type: 'round-dining-table', at: [...p], w: r * 2, d: r * 2, seats: 0 } as RoomItem, ...around(p, r, look.seats, look.chair ?? 'conference-chair', { turn: rot, chairs: look.chairs ?? {} })]) : putAll(room, table(p, rot, look));
  if (lamp) room.put(lamp, p, rot, { ...(lamp === 'bar-light' && { w: mm(Math.min(2.4, r ? r * 1.6 : long * 0.7)) }), drop: drop ?? mm(Math.max(0.3, room.storey.ceiling - 1.65)) });
  return made[0]!;
}
/** A counter that visitors walk up to, with the chair behind it. It faces `rot`. */
export function reception(room: Room, p: P, rot = 0, { chair = 'task-chair', ...look }: Extra & { chair?: string | false } = {}): Thing {
  const group = together(), host = room.put('reception-desk', p, rot, look, group);
  if (chair) room.put(chair, ahead(p, rot, -host.d / 2 - 0.4, 0.1), rot + 8, {}, group);
  return host;
}
/** A bench at a wall with drawers under it and the tools over it; `stools` to sit at it. */
export function toolBench(room: Room, side: Side, where: Where, { w = 2.4, tools = true, stools = 0, color, toolsLook = {}, ...look }: Extra & { w?: number; tools?: boolean; stools?: number; color?: string; toolsLook?: Extra } = {}): Thing {
  const group = together(), host = room.by(side, where, 'drawer-bench', { w, ...(color && { color }), ...look }, group);
  if (tools) room.by(side, at(host.at), 'tool-wall', { w, ...toolsLook }, group);
  for (let i = 0; i < stools; i++) room.put('work-stool', ahead(host.p, host.rot, host.d / 2 + 0.24, (i - (stools - 1) / 2) * Math.max(0.7, w / stools)), host.rot + 180, {}, group);
  return host;
}
/** The open rack with the Companion Core on its clear shelf. In an office it stands in a room of its own, without a window. */
export function coreRack(room: Room, side: Side, where: Where, look: Extra = {}): Thing {
  const host = room.by(side, where, 'rack-shelf', look);
  room.home.core = room.on(host, 'companion-core', 0, 0.02, { y: 0.9 });
  return host;
}

/** What an office has to have, whatever its trade. */
export function checkOffice(home: Home, { headcount }: OfficeLook): void {
  const rooms = home.storeys.flatMap((s) => s.rooms), things = rooms.flatMap((r) => r.things), core = home.core?.room;
  const places = new Map(home.places.map((p) => [p.id, p]));
  for (const id of STOPS) if (!places.has(id)) home.problem(`the stories of an office stop at its ${id}: name the spot with room.place('${id}', ...)`);
  if (!things.some((t) => t.item.type === 'toilet')) home.problem('nobody can go to the toilet here');
  if (core && core.holes.some((h) => h.opening.type !== 'door')) core.problem('the Companion Core of an office stands in a room without a window');
  const server = places.get('server'), held = home.core;
  if (core && server && server.room !== core.name) home.problem(`the place 'server' is in ${server.room}, and the Companion Core in ${core.name}`);
  // The story that ends there tells of the Core and looks at it.
  else if (held && server && Math.max(Math.abs(server.at[0]! - held.p[0]), Math.abs(server.at[1]! - held.p[1]), Math.abs(server.y - (held.y0 + held.y1) / 2)) > 0.12) home.problem(`the place 'server' is at ${server.at.join(', ')}, ${server.y} m high, and the Companion Core at ${mm(held.p[0])}, ${mm(held.p[1])}, ${mm((held.y0 + held.y1) / 2)} m high`);
  const work = things.filter((t) => /^(office-desk|writing-desk|standing-desk|core-desk|drawer-bench|workbench|test-rig|reception-desk)$/.test(t.item.type)).reduce((n, t) => n + (/bench/.test(t.item.type) ? Math.max(1, Math.round(num(t.w, 1.6) / 1.6)) : 1), 0);
  if (work < headcount * 0.7) home.problem(`${work} places to work at for ${headcount} people`);
  const out = rooms.flatMap((r) => r.holes).filter((h) => h.opening.type !== 'window' && h.opening.type !== 'glass');
  if (out.length < 2) home.problem('an office has two ways out');
}
