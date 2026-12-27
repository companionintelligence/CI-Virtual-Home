// What a design may not do. Everything found is said in words an architect can act on: which room, which thing, how far.
import type { Door, Home, Hole, Room, Storey, Thing } from './home';
import { FACE, NAMES } from './home';
import { ahead, around, type Box, corners, cross, inBox, lengthwise, lineOf, meet, mm, outline, type P, STEP, strip } from './measure';
import type { Side } from '../../house/types';

/** Flat things one walks over, and what hangs too high to be in anyone's way. */
const FLAT = 0.1, HIGH = 2.05;
/** Metres one needs free in front of a thing to use it. Seats may stand there; they move. */
const NEEDS: Readonly<Record<string, number>> = {
  wardrobe: 0.8, armoire: 0.8, 'chest-of-drawers': 0.75, dresser: 0.75, 'lowboy-dresser': 0.75, 'dresser-set': 0.75, range: 0.95, dishwasher: 0.95, fridge: 0.9, 'sink-run': 0.9, 'counter-run': 0.9, 'tall-cabinet': 0.8, pantry: 0.8, 'washing-machine': 0.9, dryer: 0.9,
  toilet: 0.55, 'pedestal-sink': 0.6, 'vanity-sink': 0.65, 'double-vanity': 0.65, 'shower-cubicle': 0.6, 'level-shower': 0.6, bathtub: 0.55, 'clawfoot-tub': 0.5, 'soaking-tub': 0.5, 'writing-desk': 0.7, 'office-desk': 0.7, 'core-desk': 0.7, 'standing-desk': 0.7, bookshelf: 0.6, sideboard: 0.7, 'upright-piano': 0.8, workbench: 0.8, 'changing-table': 0.8, cooker: 0.95,
  'broom-cupboard': 0.7, 'walk-in-shower': 0.6, 'wall-bed': 1.7, 'sofa-bed': 1.2, 'care-bed': 0.6, 'treadle-machine': 0.7, 'ironing-board': 0.6, aquarium: 0.6,
};
/** The same for the furniture of offices, where it is used all day. */
const AT_WORK: Readonly<Record<string, number>> = { 'drawer-bench': 0.8, 'rack-shelf': 0.8, 'steel-shelving': 0.7, 'filing-cabinet': 0.6, lockers: 0.7, 'test-rig': 0.8, 'flat-file': 0.8, 'shower-cubicle': 0.6 };
/** Washing on a line hangs over what stands below it. */
const foot = (t: Thing): number => (t.item.type === 'washing-line' ? t.y1 - 0.95 : t.y0);
/** What belongs into a shower, over a tub or beside a toilet. */
const HELPS = /^(shower-stool|shower-curtain|grab-rail|toilet-brush)$/, WET = /shower|tub|toilet|sink|vanity/, helps = (a: Thing, b: Thing): boolean => (HELPS.test(a.item.type) && WET.test(b.item.type)) || (HELPS.test(b.item.type) && WET.test(a.item.type));
const SEAT = /chair|stool|pouf|bench|seat|ottoman|cushion|beanbag|bean-bag/, SOFT = /curtain|shutters|lamp|plant|palm|vase|pot$|lily|leaf|fern|sconce|mirror-cabinet|washing-line|jar-bench|turning-table/;
const shape = (t: Thing, w = t.w, d = t.d): P[] => outline(t.p, t.rot, w, d);
const name = (t: Thing): string => `${t.item.type} at ${mm(t.p[0])}, ${mm(t.p[1])}`;
/** By how much one box reaches past another on each side. */
const past = (b: Box, room: Box): [number, 'west' | 'north' | 'east' | 'south'] => ([[room.x0 - b.x0, 'west'], [room.z0 - b.z0, 'north'], [b.x1 - room.x1, 'east'], [b.z1 - room.z1, 'south']] as [number, 'west'][]).reduce((m, v) => (v[0] > m[0] ? v : m));

export function check(home: Home): void {
  for (const s of home.storeys) { checkRooms(home, s); if (s.look.knee !== undefined) checkSlopes(home, s); for (const r of s.rooms) checkThings(home, r); }
  for (const f of home.flights) checkStairs(home, f);
}

/** Doors and windows of a storey under the roof have to fit below the slope, at both of their sides. */
function checkSlopes(home: Home, s: Storey): void {
  const low = (side: Side, line: number, at: number, w: number): number => Math.min(...[-w / 2, w / 2].map((u) => (lengthwise(side) ? home.headroom(s, at + u, line) : home.headroom(s, line, at + u))));
  for (const d of new Set(s.rooms.flatMap((r) => r.doors))) { const h = d.look.h ?? 2, up = low(d.side, d.line, d.at, d.w); if (up < h + 0.04) home.problem(`${s.id}: the door between ${d.rooms[0].name} and ${d.rooms[1].name} is ${h} m high, and the slope of the roof leaves ${mm(up)} m there: move it toward the ridge`); }
  for (const r of s.rooms) for (const h of r.holes) {
    // Half a step inside the wall, where the roof over an eave has hardly begun to rise.
    const [dx, dz] = STEP[h.side], line = lineOf(r.box, h.side) - (dx + dz) * 0.05, up = low(h.side, line, h.at, h.w);
    if (h.head > up + 0.02) r.problem(`its window at ${h.at} in the ${NAMES[h.side]} wall is ${mm(h.head)} m high at the top, and the roof leaves ${mm(up)} m there: a lower or narrower one, one nearer the ridge, or a dormer()`);
  }
}

function checkRooms(home: Home, s: Storey): void {
  s.rooms.forEach((a, i) => {
    for (const b of s.rooms.slice(i + 1)) if (meet(a.box, b.box, 0.03)) home.problem(`${s.id}: ${a.name} and ${b.name} lie over each other`);
    const [m] = [around(corners(a.box))], c: P = [(m.x0 + m.x1) / 2, (m.z0 + m.z1) / 2];
    if (a.look.use !== 'outdoor' && !s.covers(...c)) home.problem(`${s.id} ${a.name}: it lies outside the walls of its storey`);
  });
  // An opening cut by the end of a partition is moved by the planner, away from where it was put.
  for (const r of s.rooms) for (const h of r.holes) for (const o of s.rooms) if (o !== r && !s.opened.some((p) => p.includes(r) && p.includes(o)) && meet(o.box, strip(r.box, h.side, h.at - h.w / 2, h.at + h.w / 2, 0.3), 0.02)) home.problem(`${s.id} ${r.name}: its ${h.opening.type} at ${h.at} runs behind the wall of ${o.name}`);
}

/** Metres to the head of a door that names no height. */
const DOOR = 2;
/** The wall of a room in which one of its doors is. */
const sideIn = (d: Door, r: Room): Side => (d.rooms[0] === r ? d.side : ({ N: 'S', S: 'N', E: 'W', W: 'E' } as const)[d.side]);

/** Metres over the floor from which on an opening is there to look through, and nobody goes that way. */
const SILL = 0.3;
/** The floor that has to stay free on both sides of a door, as far as it lies in this room. */
function waysOf(r: Room): { box: Box; text: string }[] {
  const deep = 0.75;
  return [
    ...r.doors.map((d) => { const other = d.rooms[0] === r ? d.rooms[1] : d.rooms[0]; return { box: strip(r.box, sideIn(d, r), d.at - d.w / 2, d.at + d.w / 2, deep), text: `the door to ${other.name}` }; }),
    ...r.holes.filter((h) => (h.opening.type === 'door' || h.opening.type === 'slider') && h.sill <= SILL).map((h) => ({ box: strip(r.box, h.side, h.at - h.w / 2, h.at + h.w / 2, deep), text: h === r.home.front ? 'the front door' : `the door in the ${NAMES[h.side]} wall` })),
    ...r.home.flights.flatMap((f) => [...(f.from === r ? [{ box: f.before, text: 'the first step of the stair' }] : []), ...(f.to === r.storey ? [{ box: f.after, text: 'the last step of the stair' }] : [])]),
  ];
}

/** Metres over the floor, or over a tread, from which on a lamp on the wall is in nobody's way. */
const HEAD = 1.7;
/** What hangs on the wall beside a flight, over its treads: a picture on the way up, a lamp higher than the heads, or books on the steps themselves; and a cushion on the step where somebody likes to sit. */
const hangsOver = (t: Thing, under: number): boolean => (t.mount === 'wall' ? (t.d < 0.16 ? t.item.type === 'step-books' || t.y0 > under + 0.3 : t.y0 > under + HEAD) : t.item.type === 'floor-cushion' && t.y0 > under + 0.15);

function checkThings(home: Home, r: Room): void {
  const { inner, storey } = r, say = (text: string): void => r.problem(text), within = (b: Box): boolean => past(b, inner)[0] <= 0.025 || r.bays.some((y) => { const all = around([...corners(y.box), ...corners(strip(inner, y.side, lengthwise(y.side) ? y.box.x0 : y.box.z0, lengthwise(y.side) ? y.box.x1 : y.box.z1, 3))]); return past(b, all)[0] <= 0.05; }), ways = waysOf(r);
  const standing = r.things.filter((t) => t.mount !== 'ceiling' && t.item.type !== 'stair-lift' && t.y1 - t.y0 > 0.02), solid = standing.filter((t) => t.mount !== 'rug' && t.y1 > FLAT && t.y0 < HIGH);
  for (const t of r.things) {
    // The lift belongs to its stair: stairLift() has put it there.
    if (t.item.type === 'stair-lift') continue;
    const b = around(shape(t));
    if (!within(b) && !t.on && !(t.y1 < FLAT && openBeyond(r, shape(t)))) { const [by, side] = past(b, inner); say(`${name(t)} reaches ${mm(by)} m through the ${side} wall`); }
    if (t.mount === 'ceiling') continue;
    // Under a slope, and under the stair.
    const low = Math.min(...[...shape(t, t.w * 0.9, t.d * 0.9), t.p].map(([x, z]) => Math.min(home.headroom(storey, x, z), ...home.flights.filter((f) => f.from.storey === storey && !hangsOver(t, f.over(x, z))).map((f) => f.over(x, z)))));
    if (t.y1 > low + 0.03 && t.item.type !== 'curtains' && t.item.type !== 'chimney') say(`${name(t)} is ${mm(t.y1)} m high where there are only ${mm(low)} m`);
  }
  for (const t of standing) if (t.mount === 'wall' && t.side && t.item.through !== true) {
    const [u, w] = [lengthwise(t.side) ? t.p[0] : t.p[1], t.w / 2], over = (at: number, wide: number): boolean => Math.abs(u - at) < w + wide / 2 - 0.03;
    for (const d of r.doors) if (sideIn(d, r) === t.side && over(d.at, d.w) && t.y0 < (d.look.h ?? DOOR) - 0.02) say(`${name(t)} hangs in the doorway to ${(d.rooms[0] === r ? d.rooms[1] : d.rooms[0]).name}`);
    for (const h of r.holes) if ((h.opening.type === 'door' || h.opening.type === 'slider') && h.side === t.side && over(h.at, h.w) && t.y0 < h.head - 0.02) say(`${name(t)} hangs in the door in the ${NAMES[h.side]} wall`);
  }
  for (const t of solid) {
    if (!t.on) for (const { box, text } of ways) if (cross(shape(t), corners(box), 0.03) && !(t.mount === 'wall' && (t.d < 0.16 || t.y0 > HEAD))) say(`${name(t)} stands in the way of ${text}`);
    for (const h of r.holes) blocks(r, t, h, say);
    const need = (t.item as { leaning?: unknown }).leaning === true ? 0 : (r.home.look.office && AT_WORK[t.item.type]) || NEEDS[t.item.type];
    if (need && !t.on) {
      const zone = outline(ahead(t.p, t.rot, t.d / 2 + need / 2), t.rot, Math.min(t.w, 1.4) * 0.9, need), other = solid.find((o) => o !== t && !o.on && foot(o) < 1 && !helps(o, t) && !SEAT.test(o.item.type) && !SOFT.test(o.item.type) && cross(zone, shape(o), 0.04)), out = past(around(zone), inner)[0];
      if (other) say(`${name(t)} needs ${need} m free in front of it; ${name(other)} stands there`);
      else if (out > 0.03 && !r.bays.length && !openBeyond(r, zone)) say(`${name(t)} needs ${need} m free in front of it; there are ${mm(need - out)} m to the wall`);
    }
  }
  solid.forEach((a, i) => { for (const b of solid.slice(i + 1)) {
    if (a.group === b.group || a.on === b || b.on === a || (a.on && b.on && a.on !== b.on) || foot(a) > b.y1 - 0.02 || foot(b) > a.y1 - 0.02 || helps(a, b)) continue;
    if (/curtain/.test(a.item.type + b.item.type)) continue;
    if (cross(shape(a), shape(b), 0.03)) say(`${name(a)} and ${name(b)} stand in each other`);
  } });
}

/** Whether a zone that leaves a room does so where no wall is: into the room it is open to. A strip of paper or a rug may lie that way too. */
function openBeyond(r: Room, zone: readonly P[]): boolean { return zone.every(([x, z]) => inBox(r.inner, x, z, 0.03) || r.storey.opened.some((o) => o.includes(r) && inBox((o[0] === r ? o[1] : o[0]).box, x, z))); }

function blocks(r: Room, t: Thing, h: Hole, say: (text: string) => void): void {
  // One looks through the tubes of a scaffold.
  if (t.on || t.item.through === true || (h.opening.type === 'garage' && /^(car|two-seater|work-van)$/.test(t.item.type)) || SOFT.test(t.item.type) || t.item.type === 'scaffold' || h.opening.type === 'door' || h.opening.type === 'slider' || r.bays.some((b) => b.side === h.side && inBox(b.box, ...t.p))) return;
  const face = strip(r.box, h.side, h.at - h.w / 2, h.at + h.w / 2, FACE + 0.3), over = Math.min(t.y1, h.head) - Math.max(t.y0, h.sill);
  if (over > 0.12 && cross(shape(t), corners(face), 0.05)) say(`${name(t)}, ${mm(t.y1)} m high, stands before the window at ${h.at} in the ${NAMES[h.side]} wall, whose sill is at ${mm(h.sill)} m`);
}

function checkStairs(home: Home, f: Home['flights'][number]): void {
  const { from, to } = f, box = f.box, say = (text: string): void => from.problem(`the stair to ${to.look.name} ${text}`), cx = (f.after.x0 + f.after.x1) / 2, cz = (f.after.z0 + f.after.z1) / 2;
  if (f.runs.length === 0) return;
  if (!from.storey.covers(box.x0 + 0.05, box.z0 + 0.05) || !from.storey.covers(box.x1 - 0.05, box.z1 - 0.05)) say(`takes ${mm(box.x1 - box.x0)} by ${mm(box.z1 - box.z0)} m, from ${mm(box.x0)}, ${mm(box.z0)} to ${mm(box.x1)}, ${mm(box.z1)}, and runs through an outside wall`);
  const room = to.roomAt(cx, cz);
  if (!room) say(`arrives at ${mm(cx)}, ${mm(cz)}, where no room is`);
  else if (past(f.after, room.inner)[0] > 0.12) say(`arrives in ${room.name} with less than 0.7 m to step off`);
  for (const [x, z] of corners(f.after)) if (home.headroom(to, x, z) < 1.95) { say(`arrives at ${mm(cx)}, ${mm(cz)} under a slope only ${mm(home.headroom(to, x, z))} m high`); break; }
  for (const r of to.rooms) if (r !== room && meet(r.box, f.hole, 0.1) && !to.opened.some((o) => o.includes(r) && !!room && o.includes(room))) say(`comes up through ${r.name}: its hole is ${mm(f.hole.x0)}, ${mm(f.hole.z0)} to ${mm(f.hole.x1)}, ${mm(f.hole.z1)}`);
  const open = new Set([from]);
  for (let n = 0; n < open.size;) { n = open.size; for (const [p, q] of from.storey.opened) if (open.has(p) || open.has(q)) open.add(p).add(q); }
  for (const r of from.storey.rooms) if (!open.has(r) && f.covers().some((c) => cross(c, corners(r.box), 0.1))) say(`goes through the wall into ${r.name}; open() the two rooms to each other or move the wall`);
  if (room) for (const t of room.things) if (t.mount !== 'ceiling' && t.mount !== 'wall' && cross(shape(t), corners(f.hole), 0.03)) room.problem(`${name(t)} stands over the hole of the stair`);
  if (past(f.before, from.inner)[0] > 0.12 && !openBeyond(from, corners(f.before))) say(`leaves less than 0.7 m before its first step`);
  for (const r of from.storey.rooms) if (r !== from) for (const [i, run] of f.runs.entries()) {
    // Another room may lie under it, but only where it is high enough for the wall and the people in it.
    const p = ahead(run.at, run.rot, 0.3); if (inBox(r.inner, ...p) && i === 0) say(`begins in ${r.name}`);
  }
}
