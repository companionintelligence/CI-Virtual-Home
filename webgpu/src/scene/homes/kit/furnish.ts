// Whole pieces of a home: a bed with its tables and lamps, a desk with its chair, a table people eat at, seats that look at something, a place for coats. Each keeps the distances of a home one can live in, and says so where there is no room for them.
import type { Side } from '../../house/types';
import { type Extra, NAMES, num, type Hole, type Room, type Thing, together } from './home';
import { ahead, at, type Along, corners, cross, inBox, lengthwise, lineOf, mm, OPPOSITE, outline, type P, spanOf, STEP, strip, TOWARD, type Where } from './measure';
import { PIECES } from '../../furniture/registry';

const atWall = (side: Side | P): side is Side => typeof side === 'string';
/** Stands a piece at a wall, or free in the room: at a point, facing the way of `rot` as with `put()`. */
const stand = (room: Room, side: Side | P, where: Where | number, type: string, extra: Extra, group = together()): Thing => (atWall(side) ? room.by(side, where as Where, type, extra, group) : room.put(type, side, typeof where === 'number' ? where : 0, extra, group));

const KINDLY = 0.7;
/** Free floor beside something, from its edge to the next wall or thing, on its own left (1) or right (-1). */
function freeBeside(room: Room, t: Thing, way: 1 | -1, most = 1.5): number {
  for (let g = 0.05; g <= most; g += 0.05) {
    const p = ahead(t.p, t.rot, 0.2, way * (t.w / 2 + g));
    if (!inBox(room.inner, ...p) || room.things.some((o) => o !== t && o.group !== t.group && o.y0 < 0.6 && o.y1 > 0.1 && o.mount !== 'rug' && cross(outline(o.p, o.rot, o.w, o.d), outline(p, 0, 0.02, 0.02), 0))) return mm(g - 0.05);
  }
  return most;
}

export interface BedLook extends Extra { /** Tables at the head: both sides, one, or none. */ tables?: 2 | 1 | 0; /** Which side, seen from the pillow, when there is one. */ tableAt?: 'left' | 'right'; table?: string; lamp?: string | null; rug?: Extra & { type?: string } | false; /** A picture or a shelf over the head. */ art?: Extra & { type?: string }; color?: string; quilt?: string }
/** A bed with its head at a wall, tables and lamps beside it, a rug under its foot. */
export function bed(room: Room, side: Side, where: Where, type = 'headboard-bed', { tables, tableAt = 'left', table = 'nightstand', lamp = 'table-lamp', rug, art, ...extra }: BedLook = {}): Thing {
  const double = num(extra.w, PIECES[type]!.size[0]) > 1.3, n = tables ?? (double ? 2 : 1), host = room.by(side, where, type, extra), [tw] = PIECES[table]!.size, high = n > 0 ? 1 : 0;
  for (const way of n === 2 ? [1, -1] as const : n === 1 ? [tableAt === 'left' ? 1 : -1] as const : []) {
    const u = way * (host.w / 2 + tw / 2 + 0.05), [x, z] = ahead(host.p, host.rot, 0, u), t = room.by(side, at(lengthwise(side) ? x : z), table, {}, host.group);
    if (lamp) room.on(t, lamp, 0, -0.03);
    if (way === (n === 2 ? 1 : tableAt === 'left' ? 1 : -1) && high) room.on(t, 'book-stack', 0.1, 0.1, { w: 0.18, d: 0.13 });
  }
  const [l, r] = [freeBeside(room, host, 1), freeBeside(room, host, -1)];
  if (double && Math.min(l, r) < KINDLY) room.problem(`the bed at ${host.p.join(', ')} has ${l} m free on one side and ${r} m on the other; two people need ${KINDLY} m each`);
  if (!double && Math.max(l, r) < KINDLY) room.problem(`nobody can get into the bed at ${host.p.join(', ')}: it has ${l} and ${r} m free beside it`);
  if (rug) { const { type: kind = 'flatweave-rug', ...look } = rug; room.put(kind, ahead(host.p, host.rot, host.d * 0.28), host.rot, { w: host.w + 1, d: host.d * 0.75, ...look }, host.group); }
  if (art) { const { type: kind = 'framed-print', y = 1.55, ...look } = art; room.by(side, at(host.at), kind, { y, ...look }, host.group); }
  return host;
}

export interface NicheLook extends Extra { /** The niche has cheeks: short walls on the open ends that make it part of the house. */ cheeks?: boolean }
/** Wardrobes in a row, `w` metres in all, between cheeks when they are to look built in. */
export function wardrobe(room: Room, side: Side, where: Where, w = 1.8, { cheeks = false, type = 'wardrobe', ...extra }: NicheLook & { type?: string } = {}): Thing[] {
  const group = together(), n = Math.max(1, Math.ceil(w / 2.3)), whole = room.by(side, where, type, { w, ...extra }, group), middle = whole.at, out: Thing[] = [];
  room.things.pop();
  for (let i = 0; i < n; i++) out.push(room.by(side, at(mm(middle + (i - (n - 1) / 2) * w / n)), type, { w: mm(w / n - 0.01), ...extra }, group));
  if (cheeks) {
    const line = lineOf(room.box, side), [dx, dz] = STEP[OPPOSITE[side]], deep = (out[0]?.d ?? 0.64) + 0.12, [a, b] = spanOf(room.inner, side);
    for (const v of [middle - w / 2 - 0.08, middle + w / 2 + 0.08]) if (v > a + 0.05 && v < b - 0.05) room.storey.wall(lengthwise(side) ? [v, line] : [line, v], lengthwise(side) ? [v, mm(line + dz * deep)] : [mm(line + dx * deep), v]);
  }
  return out;
}

export interface DeskLook extends Extra { /** Its chair; false for none. */ chair?: string | false; chairColor?: string; lamp?: string | false; /** What lies on it: `laptop`, `school`, `paper`, `clear`. */ set?: 'laptop' | 'school' | 'paper' | 'clear'; /** The Companion Core stands on it. */ core?: boolean | Extra; w?: number; type?: string }
export interface Desk { desk: Thing; chair: Thing | null; core: Thing | null }
/** A desk at a wall with a chair, a lamp and what somebody works at. In front of a window the light comes from there. With a point and a turn in place of a wall and a place it stands free: `desk(room, [x, z], 180)` has its chair in the north. */
export function desk(room: Room, side: Side | P, where: Where | number, { chair = 'task-chair', chairColor, lamp = 'desk-lamp', set = 'laptop', core = false, type = 'writing-desk', ...extra }: DeskLook = {}): Desk {
  const host = stand(room, side, where, type, extra), sit = type === 'kids-desk' ? 0.25 : 0.32, seat = chair ? room.put(chair, ahead(host.p, host.rot, host.d / 2 + sit, 0.03), host.rot + 172, chairColor ? { color: chairColor } : {}, host.group) : null, u = host.w / 2;
  if (lamp) room.on(host, lamp, u - 0.18, -host.d / 2 + 0.24, { turn: 200 });
  if (set === 'laptop') room.on(host, 'laptop', 0, -0.02);
  if (set === 'school') { room.on(host, 'open-book', 0.02, 0.05); room.on(host, 'desk-cup', -0.3, -0.12); }
  if (set === 'paper') { room.on(host, 'notebook', 0, 0.05); room.on(host, 'desk-cup', -0.3, -0.12); }
  const it = core ? companionCore(room, host, { side: -(u - 0.2), out: -host.d / 2 + 0.2, ...(typeof core === 'object' ? core : {}) }) : null;
  const zone = outline(ahead(host.p, host.rot, host.d / 2 + 0.45), host.rot, 0.7, 0.9);
  if (!zone.every(([x, z]) => inBox(room.inner, x, z, 0.03) || room.storey.opened.some((o) => o.includes(room) && inBox((o[0] === room ? o[1] : o[0]).box, x, z)))) room.problem(`the desk at ${host.p.join(', ')} has less than 0.9 m for a chair`);
  return { desk: host, chair: seat, core: it };
}

/** The Companion Core on a thing of the home, `side` metres to its left and `out` to its front: where one sees and reaches it, among the things of the day. */
export function companionCore(room: Room, host: Thing, { side = 0, out = 0, ...extra }: Extra & { side?: number; out?: number } = {}): Thing {
  const it = room.on(host, 'companion-core', side, out, extra), up = it.y0;
  if (up < 0.4 || up > 1.35) room.problem(`the Companion Core stands ${mm(up)} m high; between 0.4 and 1.35 m it is seen and reached`);
  room.home.core = it;
  return it;
}

export interface DiningLook { seats: number; table?: 'trestle-table' | 'farmhouse-table' | 'round-dining-table' | 'pedestal-dining-table' | 'oval-dining-table' | 'glass-dining-table'; w?: number; d?: number; /** 0: long from west to east; 90: from north to south. */ rot?: 0 | 90; chair?: string; chairs?: Extra; /** A bench in place of the chairs on this side. */ bench?: Side; pendant?: string | false; pendants?: number; rug?: Extra | false; on?: string | false; color?: string }
/** A table with chairs for `seats` people around a point, a lamp over it, and room to get up. */
export function dining(room: Room, p: P, { seats, table = 'trestle-table', w, d, rot = 0, chair = 'dining-chair', chairs = {}, bench, pendant = 'pendant-lamp', pendants, rug = false, on = 'fruit-bowl', color }: DiningLook): Thing {
  const round = /round|pedestal/.test(table), wide = w ?? (round ? Math.max(0.9, 0.55 + seats * 0.15) : Math.max(1.2, Math.ceil(seats / 2) * 0.62 + 0.2)), deep = d ?? (round ? wide : 0.85), host = room.put(table, p, rot, { w: wide, d: deep, ...(round && { seats: 0 }), ...(color && { color }) }), spots: [number, P][] = [];
  if (round) for (let i = 0; i < seats; i++) { const a = rot + 360 * (i + 0.5) / seats; spots.push([a, ahead(p, a, wide / 2 + 0.12)]); }
  else {
    const ends = seats % 2 === 1 || seats > 2 * Math.floor((wide - 0.1) / 0.58) ? Math.min(2, seats - 2 * Math.floor((seats - 1) / 2)) : 0, long = seats - ends, sides = [Math.ceil(long / 2), Math.floor(long / 2)];
    [0, 180].forEach((s, k) => { const n = sides[k]!; for (let i = 0; i < n; i++) spots.push([rot + s, ahead(p, rot + s, deep / 2 + 0.12, (i - (n - 1) / 2) * (wide - 0.2) / Math.max(1, n))]); });
    for (let i = 0; i < ends; i++) spots.push([rot + 90 + i * 180, ahead(p, rot + 90 + i * 180, wide / 2 + 0.12)]);
  }
  const wall = (a: number): Side => (['S', 'E', 'N', 'W'] as const)[Math.round((((a % 360) + 360) % 360) / 90) % 4]!, others = room.things.filter((t) => t.group !== host.group && t.y0 < 0.9 && t.y1 > 0.3 && t.mount !== 'rug');
  if (bench) room.put('bench', ahead(p, TOWARD[bench], deep / 2 + 0.2), TOWARD[bench] + 180, { w: wide - 0.1, d: 0.36 }, host.group);
  spots.forEach(([a, q], i) => {
    if (bench && !round && wall(a) === bench) return;
    room.put(chair, q, a + 180 + (i % 3 - 1) * 5, chairs, host.group);
    // From the edge of the table: a chair pushed back, and somebody in it.
    const behind = outline(ahead(p, a, (round || Math.abs(((a - rot) % 180 + 180) % 180) < 1 ? deep : wide) / 2 + 0.375, 0), a, 0.4, 0.75), side = (q[0] - p[0]) * Math.cos(a * Math.PI / 180) - (q[1] - p[1]) * Math.sin(a * Math.PI / 180), moved = behind.map(([x, z]): P => [x + Math.cos(a * Math.PI / 180) * side, z - Math.sin(a * Math.PI / 180) * side]);
    const hit = others.find((t) => cross(moved, outline(t.p, t.rot, t.w, t.d), 0.05));
    if (hit || !moved.every(([x, z]) => inBox(room.inner, x, z, 0.04) || room.bays.some((b) => inBox(b.box, x, z)) || room.storey.opened.some((o) => o.includes(room) && inBox((o[0] === room ? o[1] : o[0]).box, x, z)))) room.problem(`a chair at the table at ${p.join(', ')}, on its ${NAMES[wall(a)]} side, cannot be pushed back: it needs 0.75 m from the table${hit ? `, and ${hit.item.type} stands there` : ' to the wall'}`);
  });
  if (rug) room.put('area-rug', p, rot, { w: wide + 1.3, d: deep + 1.3, ...rug }, host.group);
  if (pendant) { const n = pendants ?? (!round && wide > 1.7 ? 2 : 1); for (let i = 0; i < n; i++) room.over(ahead(p, rot, 0, (i - (n - 1) / 2) * wide * 0.5), pendant, { drop: mm(room.storey.ceiling - 1.45) }); }
  if (on) room.on(host, on, wide * 0.12, 0);
  return host;
}

export interface LoungeLook {
  /** What the sofa looks at lies on this side: the fire, a window, the television. */ looks: Side; /** The middle of the sofa, along the wall behind it. */ along?: Where; /** Metres from that wall to its back: 0 stands at it, 0.9 leaves a way behind it. */ away?: number;
  sofa?: string; w?: number; color?: string; sofaExtra?: Extra; /** Armchairs beside the low table: on the sofa's left, its right, or both. */ chairs?: 'left' | 'right' | 'both' | 'none'; chair?: string; chairColor?: string;
  table?: string; rug?: (Extra & { type?: string }) | false; lamp?: string | false; /** At which end of the sofa the lamp and a side table stand. */ lampAt?: 'left' | 'right'; on?: readonly string[];
}
export interface Lounge { sofa: Thing; table: Thing; chairs: Thing[]; lamp: Thing | null }
/** Seats around a low table that look at something, with a rug under them, a lamp, and a place for a cup at every seat. */
export function lounge(room: Room, { looks, along: where = { from: 'mid', v: 0 } as Along, away = 0, sofa = 'sofa', w, color, sofaExtra = {}, chairs = 'left', chair = 'lounge-chair', chairColor, table = 'round-coffee-table', rug = {}, lamp = 'floor-lamp', lampAt = 'right', on = ['tray-vignette'] }: LoungeLook): Lounge {
  const back = OPPOSITE[looks], seat = room.by(back, where, sofa, { gap: away, ...(w && { w }), ...(color && { color }), ...sofaExtra }), group = seat.group, [tw, , td] = PIECES[table]!.size, reach = seat.d / 2 + 0.42 + td / 2, low = room.put(table, ahead(seat.p, seat.rot, reach), seat.rot, {}, group), out: Lounge = { sofa: seat, table: low, chairs: [], lamp: null };
  const [cw, , cd] = PIECES[chair]!.size;
  for (const way of chairs === 'both' ? [1, -1] as const : chairs === 'left' ? [1] as const : chairs === 'right' ? [-1] as const : []) out.chairs.push(room.put(chair, ahead(low.p, seat.rot, 0.12, way * (tw / 2 + 0.42 + cd / 2)), seat.rot - way * 100, chairColor ? { color: chairColor } : {}, group));
  if (rug) { const { type = 'patterned-rug', ...look } = rug; room.put(type, ahead(low.p, seat.rot, -0.05), seat.rot, { w: Math.max(seat.w + 0.3, 2.2), d: td + 1.35, ...look }, group); }
  const end = lampAt === 'left' ? 1 : -1, beside = (u: number, v: number): P => ahead(seat.p, seat.rot, v, end * (seat.w / 2 + u)), fits = (p: P, r: number): boolean => inBox(room.inner, ...p, -r) && !room.things.some((t) => t.group !== group && t.y0 < 1 && t.mount !== 'rug' && cross(outline(t.p, t.rot, t.w, t.d), outline(p, 0, r * 2, r * 2), 0.02));
  const small = beside(0.3, -0.05), tall = beside(0.32, -seat.d / 2 + 0.24);
  if (fits(small, 0.23)) { const t = room.put('drum-table', small, seat.rot, {}, group); if (lamp) { if (fits(beside(0.78, -0.2), 0.2)) out.lamp = room.put(lamp, beside(0.78, -0.2), seat.rot, {}, group); else out.lamp = room.on(t, 'table-lamp'); } }
  else if (lamp && fits(tall, 0.2)) out.lamp = room.put(lamp, tall, seat.rot, {}, group);
  on.forEach((type, i) => room.on(low, type, (i - (on.length - 1) / 2) * 0.3, 0.02));
  if (out.chairs.some((c) => !corners({ x0: c.p[0] - cw / 2, x1: c.p[0] + cw / 2, z0: c.p[1] - cd / 2, z1: c.p[1] + cd / 2 }).every(([x, z]) => inBox(room.inner, x, z, 0.02) || room.storey.opened.some((o) => o.includes(room) && inBox((o[0] === room ? o[1] : o[0]).box, x, z))))) room.problem(`an armchair of the seats that look ${NAMES[looks]} has no room; take chairs: 'left', 'right' or 'none', or move the sofa with along`);
  return out;
}

/** A television on a low cupboard at a wall, or hung there. */
export function television(room: Room, side: Side, where: Where, { stand = 'media-credenza', w = 1.2, ...extra }: Extra & { stand?: string | false; w?: number } = {}): Thing {
  const group = together(), low = stand ? room.by(side, where, stand, extra, group) : null;
  if (stand === 'tv-stand' && low) return low;
  return room.by(side, low ? at(low.at) : where, 'wall-tv', { w, h: mm(w * 0.5625), y: 0.95 }, group);
}
/** A fire at a wall with its chimney through the storeys above. `w` metres wide. */
export function fireplace(room: Room, side: Side, where: Where, { style = 'mantel', w = 1.3, d = 0.4, color, chimney = true, stack = 'inside', fire = true }: { /** No fire in it: a stove stands before it. */ fire?: boolean; style?: 'modern' | 'mantel' | 'stone' | 'painted-brick' | 'tv-breast'; w?: number; d?: number; color?: string; chimney?: boolean | Extra; stack?: 'inside' | 'outside' } = {}): Thing {
  const it = room.by(side, where, 'fireplace', { w, d, /* Its breast ends at the ceiling, which may be a low one. */ h: style === 'mantel' ? 1.25 : Math.min(2.4, room.storey.ceiling) }), [dx, dz] = STEP[side], back: P = [mm(it.p[0] + dx * (d / 2 + 0.11)), mm(it.p[1] + dz * (d / 2 + 0.11))];
  it.ghost = true; it.group = together();
  room.home.feature({ type: 'fireplace', level: room.storey.id, at: [back[0], back[1]], rot: it.rot, style, w, chimney, stack, ...(!fire && { fire: false }), ...(color && { color }) } as never);
  // Inside, the chimney takes its place in the rooms above.
  const flue = ahead(back, it.rot, 0.25);
  if (chimney && stack === 'inside') for (const above of room.home.storeys) if (above.y > room.storey.y + 0.5) above.rooms.find((r) => inBox(r.box, ...flue))?.ghost('chimney', flue, it.rot, [0.75, above.ceiling, 0.32], 0, side);
  return it;
}

/** Bookcases side by side along a wall, with what a family reads; free in the room with a point and a turn, as a desk. */
export function shelves(room: Room, side: Side | P, where: Where | number, w = 1.2, { type = 'bookshelf', ...extra }: Extra & { type?: string } = {}): Thing[] {
  const one = PIECES[type]!.size[0], n = Math.max(1, Math.round(w / one)), group = together(), whole = stand(room, side, where, type, { ...extra, w }, group), middle = whole.at;
  room.things.pop();
  if (!atWall(side)) return Array.from({ length: n }, (_, i) => room.put(type, ahead(whole.p, whole.rot, 0, (i - (n - 1) / 2) * w / n), whole.rot, { ...extra, w: mm(w / n) }, group));
  return Array.from({ length: n }, (_, i) => room.by(side, at(mm(middle + (i - (n - 1) / 2) * w / n)), type, { ...extra, w: mm(w / n) }, group));
}

/** A place to come in: hooks with coats at grown-up height, lower ones for children, a bench to sit down on, shoes under it, a mirror where there is room. `wears` and `pairs` say whose coats and shoes they are, from left to right, as `coat-hooks` and `shoe-line` read them. */
export function coats(room: Room, side: Side, where: Where, { w = 1, children = false, bench = true, shoes = true, mirror = false, color, wears, pairs, hooks: metal }: { w?: number; children?: boolean; bench?: boolean; shoes?: boolean; mirror?: boolean; color?: string; wears?: readonly string[]; pairs?: readonly string[]; hooks?: 'iron' | 'brass' | 'steel' | 'pegs' } = {}): Thing[] {
  const group = together(), seat = room.by(side, where, 'storage-bench', { w, d: 0.36, ...(color && { color }) }, group), out = [seat], v = seat.at;
  if (!bench) { room.things.pop(); out.pop(); if (pairs) out.push(room.by(side, at(v), 'shoe-line', { w: mm(Math.min(w, pairs.length * 0.27)), pairs }, group)); else if (shoes) out.push(room.by(side, at(v), 'shoe-rack', { w: Math.min(w, 0.8), d: 0.3 }, group)); }
  const n = Math.max(1, Math.round(w / 0.62)), hooks = (y: number, k: number, u: number): void => { for (let i = 0; i < k; i++) out.push(room.by(side, at(mm(v + u + (i - (k - 1) / 2) * 0.6)), 'wall-hooks', { w: Math.min(0.56, w / n - 0.04), y }, group)); };
  if (wears) out.push(room.by(side, at(v), 'coat-hooks', { w, y: 0.68, wears, ...(metal && { hooks: metal }) }, group)); else hooks(1.6, n, 0);
  if (children) hooks(1.05, 1, w > 1.1 ? -w / 2 + 0.3 : 0);
  if (bench && pairs) out.push(room.put('shoe-line', ahead(seat.p, seat.rot, seat.d / 2 + 0.2, 0), seat.rot, { w: mm(Math.min(w, pairs.length * 0.27)), pairs }, group)); else if (bench && shoes) { const front = ahead(seat.p, seat.rot, seat.d / 2 + 0.16, w / 2 - 0.32); out.push(room.put('shoes', front, seat.rot + 180, {}, group)); }
  if (mirror) out.push(room.beside(seat, 0.12, 'arch-mirror', { w: 0.5, h: 1.2, y: 0.75 }));
  return out;
}

/** Curtains at a window: long ones to the floor beside it, or short ones at half height where people look in. */
export function curtains(room: Room, window: Hole, { short = false, color = '#e7e0d3', drop }: { short?: boolean; color?: string; drop?: number } = {}): void {
  if (short) { room.by(window.side, at(window.at), 'cafe-curtain', { w: mm(window.w - 0.1), y: window.sill + 0.04, h: mm((window.head - window.sill) * 0.55), color }); return; }
  const h = drop ?? mm(Math.min(room.storey.ceiling - 0.06, window.head + 0.16));
  room.by(window.side, at(window.at), 'curtains', { w: mm(window.w + 0.5), h, y: 0.02, color });
}

/** A seat in a window: a cushioned bench as wide as the window or its bay, with cushions. The sill should be at 0.4 to 0.6 m. */
export function windowSeat(room: Room, window: { side: Side; at: number; w: number; sill?: number }, { d = 0.5, h = 0.45, color, cushions = true }: { d?: number; h?: number; color?: string; cushions?: boolean } = {}): Thing {
  if (window.sill !== undefined && window.sill < h - 0.02) room.problem(`the seat in the window at ${window.at} is ${h} m high and its sill ${window.sill}`);
  const seat = room.by(window.side, at(window.at), 'cushioned-bench', { w: mm(window.w - (room.bays.some((b) => b.side === window.side) ? 0.2 : 0)), d, h, ...(color && { color }) });
  if (cushions) room.on(seat, 'cushion-set', seat.w * 0.22, -d * 0.2);
  return seat;
}
/** A strip of wall for pictures, their middle at the height of the eyes. */
export function pictures(room: Room, side: Side, where: Where, type = 'framed-print', { eye = 1.5, ...extra }: Extra & { eye?: number } = {}): Thing {
  const own = extra.artStyle ?? extra.motif ?? extra.motifs;
  return room.hang(side, where, type, mm(eye - num(extra.h, PIECES[type]!.size[1]) / 2), { ...(own === undefined && { artStyle: nextPicture(room) }), ...extra });
}
const MOTIFS = ['landscape', 'botanical-branch', 'stone-balance', 'seascape', 'paper-cut', 'sun-study', 'lemons', 'contour-hills', 'colourfield', 'floral', 'tidal-lines', 'city-blocks', 'mountains', 'woven-grid', 'line'] as const;
/** No picture hangs twice in a home, and homes begin with different ones. */
const nextPicture = ({ home }: Room): string => { const hung = home.storeys.flatMap((s) => s.rooms).flatMap((r) => r.things).filter((t) => t.mount === 'wall' && t.item.artStyle !== undefined).length; return MOTIFS[([...home.look.id].reduce((n, c) => n + c.charCodeAt(0), 0) + hung) % MOTIFS.length]!; };
export { strip };
