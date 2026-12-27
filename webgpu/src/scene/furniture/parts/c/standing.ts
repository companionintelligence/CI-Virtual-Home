import type { Aabb, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { HouseRoom } from '../../../house/context';
import { greenery } from '../../greenery';
import { PIECES, hashOf } from '../../registry';
import { outOfView } from './corners';
import { hang } from './hanging';
import { Settler, Spot, meet, type Job, type Listed, type Standing } from './settle';
import { LOWER, TALL, usable, type Other } from './usable';
import { beforeWalls } from '../../../house/walls';
import { seeded } from '../../../noise';

/** What stands with its back right against the wall. */
const FITTED = /^(counter-run|sink-run|corner-run|range|dishwasher|washing-machine|dryer|fridge|pantry-cabinet|vanity-sink|double-vanity|toilet|bathtub|wardrobe|bookcase|bookshelf|tall-cabinet|mudroom-bench|cube-storage)$/;
/** What has a body down to the floor, so that no two of them share a place. */
const SOLID = /bed$|crib|nightstand|dresser|chest|cabinet|shelf|credenza|sideboard|sofa|loveseat|chaise|sectional|settee|armoire|tv-stand|toy-box|hamper|trunk|coffee-table|nesting-tables|side-table|piano|storage|fridge|range|washer|dryer|machine|-run$|vanity|bathtub|toilet/;
/** What is slight at its foot, however wide it is above. */
const SLIM = /lamp$|telescope|coat-rack/;
/** Plants taller than this have leaves before a visitor's face. */
const LEAFY = 1.2;
/** What keeps its place even where it reaches before a door: what belongs together with other things, or fills its room. */
const STAYS = /chair|stool$|bed$|crib|sofa|loveseat|sectional|settee|dining-table|piano|-set$/;
/** What a passage may have in a slimmer make, the width it keeps for walking past, and the least depth of such a piece. */
const HALLWAY = /^(side-table|console-table|shoe-rack|bench|storage-bench|cushioned-bench|cube-storage|sideboard)$/, WALK = 0.6, SHALLOW = 0.24;
/** What has drawers or doors at its front, the floor before it that they need, and how many metres away a piece may find another wall of its room. */
const OPENS = /dresser|chest|cabinet|sideboard|credenza|wardrobe|armoire|nightstand|desk$/, PULL = 0.45, ELSEWHERE = 3;
/** What people sit at, what they sit on there, and the room that takes. */
const SEATED = /desk$|table$|bar$|island$/, SEATS = /^(task|shell|conference|ladderback|bentwood|dining|windsor|gaming)-chair$|stool$/, SEAT = 0.55;
/** How far a seat goes in under its table to keep clear of a railing behind it. */
const PUSHED = 0.32;
/** What never stands on other furniture. */
const GROUNDED = /chair$|stool$|table$|bench$|sofa$|loveseat$|lounger$|bed$/;
/** What gives way under its own weight. */
const SOFT: ReadonlySet<string> = new Set(['cushion-set', 'throw-blanket', 'teddy-bear']);
/** What a small thing can stand on when nothing is under the place it was given. */
const TOPS = /table|desk|nightstand|dresser|credenza|sideboard|chest|counter|island|bar$|cabinet|tv-stand|vanity|bench|trunk|shelf|bookcase|cube|piano/;

/** Height an item is meant to be at. */
export const wanted = ({ room, item }: Job): number => (typeof item.y === 'number' ? room.level.floor + item.y : room.floor + 0.77);
const sized = (item: Listed, [w, d]: readonly [number, number], free: { w: number; d: number }): Listed => ({ ...item, ...(free.w === w ? {} : { w: free.w }), ...(free.d === d ? {} : { d: free.d }) });

/** How deep an outline reaches into another along each side of both, and the way out; empty when they are apart. */
function overlap(a: Spot, w: number, d: number, o: Standing): { deep: number; out: Vec2 }[] {
  const dx = a.at[0] - o.spot.at[0], dz = a.at[1] - o.spot.at[1], reach = (s: Spot, [x, z]: Vec2, w: number, d: number): number => (Math.abs(s.right[0] * x + s.right[1] * z) * w + Math.abs(s.ahead[0] * x + s.ahead[1] * z) * d) / 2;
  const ways = [a.right, a.ahead, o.spot.right, o.spot.ahead].flatMap(([x, z]) => { const away = dx * x + dz * z, both = reach(a, [x, z], w, d) + reach(o.spot, [x, z], o.size[0], o.size[2]); return [{ deep: both - away, out: [x, z] as Vec2 }, { deep: both + away, out: [-x, -z] as Vec2 }]; });
  return ways.some((q) => q.deep < 0.004) ? [] : ways.sort((p, q) => p.deep - q.deep);
}
/** Takes a piece out of the ones it would stand in: a run of cabinets ends where the next one begins, other things step aside by the shortest way. */
function aside(s: Settler, { room, item }: Job, free: { spot: Spot; w: number; d: number }, base: number, h: number): { spot: Spot; w: number; d: number } {
  const fitted = FITTED.test(item.type), solid = fitted || SOLID.test(item.type), others = s.standing.filter((o) => o.room.level === room.level && (o.type === 'column' ? item.type !== 'column' : solid && (SOLID.test(o.type) || FITTED.test(o.type))) && o.box.min[1] < base + h - 0.02 && o.box.max[1] > base + 0.02);
  const { d } = free, worst = (at: Spot, w: number): { o: Standing; ways: { deep: number; out: Vec2 }[] } | undefined => others.map((o) => ({ o, ways: overlap(at, w, d, o) })).filter((q) => q.ways.length).sort((p, q) => q.ways[0]!.deep - p.ways[0]!.deep)[0];
  let { spot, w } = free;
  if (fitted) for (let pass = 0; pass < 3; pass++) {
    const hit = worst(spot, w), side = hit && FITTED.test(hit.o.type) ? hit.ways.find((q) => Math.abs(q.out[0] * spot.right[0] + q.out[1] * spot.right[1]) > 0.99) : undefined;
    if (!side || side.deep > w * 0.35) break;
    spot = spot.moved((side.out[0] * spot.right[0] + side.out[1] * spot.right[1]) * side.deep / 2, 0); w -= side.deep;
  }
  const fits = (at: Spot): boolean => Math.max(...s.pressed(room, at, w, d, base + Math.min(0.28, h * 0.5), base + Math.min(1.9, h * 0.88))) < 0.02 && !s.struck(room, at, w * 0.6, d * 0.5, base + 0.1, base + Math.min(1.9, h) - 0.04);
  const open = [{ at: spot, gone: 0 }], seen = new Set<string>(), far = Math.min(1.8, Math.max(0.35, (worst(spot, w)?.ways[0]!.deep ?? 0) * 4));
  for (let n = 0; n < 90 && open.length; n++) {
    const { at, gone } = open.sort((p, q) => p.gone - q.gone).shift()!, hit = worst(at, w);
    if (!hit) { if (gone === 0 || fits(at)) return { spot: at, w, d }; continue; }
    for (const { deep, out } of hit.ways) {
      const next = new Spot([at.at[0] + out[0] * (deep + 0.006), at.at[1] + out[1] * (deep + 0.006)], at.turn), away = Math.hypot(...spot.from(next.at)), key = next.at.map((v) => v.toFixed(2)).join();
      if (away < far && !seen.has(key)) { seen.add(key); open.push({ at: next, gone: away }); }
    }
  }
  return { spot, w, d };
}

/** A piece with its back to one wall of a passage is no deeper than leaves room to walk past it. */
function slimmed(s: Settler, { room, item }: Job, free: { spot: Spot; w: number; d: number }, base: number, h: number): { spot: Spot; w: number; d: number } {
  if (!room.indoor || !HALLWAY.test(item.type)) return free;
  const { spot, w, d } = free, [, , front, back] = s.pressed(room, spot, w, d, base + Math.min(0.3, h * 0.5), base + Math.min(1.2, h * 0.88), WALK), deep = Math.max(SHALLOW, d - WALK - front);
  return back < -0.15 || front < -WALK || deep >= d ? free : { spot: spot.moved(0, (deep - d) / 2), w: Math.abs(w - d) < 0.02 ? deep : w, d: deep };
}

/** Metres from a wall to the front of a curtain's folds, and how far a piece steps off the wall for them. */
const FOLDS = 0.165, STEP_OFF = 0.2;
/** A piece before a curtained window stands off the wall, so that the cloth falls free behind it. */
export function offCloth(s: Settler, { room, item }: Pick<Job, 'room' | 'item'>, spot: Spot, size: Vec3, base: number, taken: (box: Aabb) => boolean): Spot {
  if (!room.indoor || FITTED.test(item.type) || item.type in greenery || item.type.endsWith('lamp')) return spot;
  const [w, , d] = size;
  for (const { room: own, wall, w: wide, half } of s.drapes) {
    if (own !== room) continue;
    const reach = ([x, z]: Vec2): number => (Math.abs(spot.right[0] * x + spot.right[1] * z) * w + Math.abs(spot.ahead[0] * x + spot.ahead[1] * z) * d) / 2, [u, v] = wall.from(spot.at), across = reach(wall.right), off = FOLDS - (v - reach(wall.ahead));
    if (off < 0.01 || off > STEP_OFF || ![[-wide / 2, half - wide / 2], [wide / 2 - half, wide / 2]].some(([from, to]) => u + across > from! + 0.03 && u - across < to! - 0.03)) continue;
    const before = new Spot([spot.at[0] + wall.ahead[0] * off, spot.at[1] + wall.ahead[1] * off], spot.turn);
    if (s.clear(room, before, size, base, taken, { reach: 0 })) spot = before;
  }
  return spot;
}

/** Where something on a piece of furniture goes once that piece has found its own place. */
function carried(s: Settler, { room, item }: Job, y: number): Spot {
  const hosts = s.standing.filter((o) => { const [u, v] = o.listed.from(item.at); return o.room === room && (PIECES[o.type]?.mount ?? 'floor') === 'floor' && Math.abs(u) < o.size[0] / 2 && Math.abs(v) < o.size[2] / 2 && Math.abs(o.box.min[1] + o.size[1] - y) < 0.35; }), host = hosts.sort((p, q) => p.size[0] * p.size[2] - q.size[0] * q.size[2])[0];
  return new Spot(host ? host.spot.to(...host.listed.from(item.at)) : item.at, item.rot ?? 0);
}

/** What stands before a rail or a sill on the wall behind it, and how far that stands out at most, in metres. */
const CASES = /^(bookcase|bookshelf|cube-storage|tall-cabinet|pantry-cabinet|wardrobe)$/, RAILS = 0.09;
/** Something tall under a high window ends below its sill. */
function lowered(s: Settler, j: Job): Job {
  const { room, item, size: [w, h, d] } = j;
  if (!room.indoor || !TALL.test(item.type) || h < 1.2 || (item.y ?? 0) > 0.25) return j;
  const most = s.under(room, new Spot(item.at, item.rot ?? 0), w, room.floor + h * LOWER) - room.floor;
  return most < h && most > h * LOWER ? { ...j, item: { ...item, h: most }, size: [w, most, d] } : j;
}

/** Puts a piece on the floor and out of the walls. False when it is meant to stand on something higher. */
export function stand(s: Settler, listing: Job, all: readonly Job[]): boolean {
  const j = lowered(s, listing);
  const { room, item, size: [w, h, d], seed } = j, at = j.instead ?? drawnUp(s, j), listed = new Spot(item.at, item.rot ?? 0), floor = all.filter((o) => o.room.level !== room.level || !drawnTo(item.type, listed, j.size, o.item)), y = typeof item.y === 'number' ? item.y : null, low = y === null ? room.floor : room.level.floor + y;
  // What a designer has fitted in, on a hearth or in a doorway, is not moved.
  if (item.kept === true) { s.put(room, item, listed, room.floor + (y ?? 0), seed); return true; }
  if (item.type === 'fireplace' || item.type === 'stair-lift') { s.put(room, item, at, room.floor + (y ?? 0), seed); return true; }
  if (item.type === 'column') {
    // Its height runs up to what it carries, so only its foot follows the ground. One drawn into an outside wall stands in front of it, in the garden's light.
    const from = room.floor + (y ?? 0), spot = new Spot(beforeWalls(s.house.runs, room.level, at.at, Math.max(w, d)), at.turn), ground = s.groundUnder(room, spot, w, d, from);
    s.put(s.house.covers(room.level.id, ...spot.at) ? room : { ...room, zone: s.house.yardAt(...spot.at) }, ground === from ? item : { ...item, h: h + from - ground }, spot, ground, seed); return true;
  }
  if (y !== null && y < -0.1) {
    const on = s.groundUnder(room, at, w, d, low);
    s.put(room, item, besideStair(s, room, at, [w, h, d], on), on, seed); return true;
  }
  const found = s.floorUnder(room, at, w, d, low);
  if (y !== null && y > 0.25 && (found === null || Math.abs(found - low) > 0.12)) return false;
  // Indoors a higher level is something built in, such as a window seat; outdoors what has nothing under it stands on the open lot.
  const base = found !== null && (!room.indoor || y !== null || Math.abs(found - low) < 0.03) ? found : found === null ? s.groundUnder(room, at, w, d, low) : low, top = base + Math.min(1.9, h) - 0.04;
  const taken = claimed(s, listing, floor);
  let free = slimmed(s, j, aside(s, j, s.freed(room, at, w, d, base, h), base, h), base, h), { spot } = free;
  const barring = !FITTED.test(item.type) && ((!STAYS.test(item.type) && s.blocks(room, spot, free.w, free.d)) || s.hinders(room, spot, free.w, free.d));
  if ((found !== null && base !== found) || s.overHole(room, spot, free.w, free.d) || s.narrows(room, spot, free.w, free.d, base) || s.struck(room, spot, free.w * 0.6, free.d * 0.5, base + 0.1, top)) {
    const slim = SLIM.test(item.type) ? Math.min(0.3, free.w) : 0, whole = slim ? null : s.clear(room, spot, [free.w, h, free.d], base, taken);
    if (whole) spot = whole;
    else {
      const least: Vec3 = slim ? [slim, h, slim] : [free.w * 0.75, h, free.d * 0.75];
      spot = s.clear(room, spot, least, base, taken) ?? s.clear(room, spot, least, base, taken, { reach: 4.5, beside: true }) ?? wallNear(s, room, spot, least, base, (o) => s.fits(room, o, least, base, taken)) ?? spot;
      if (!slim) { free = s.freed(room, spot, free.w, free.d, base, h); spot = free.spot; }
    }
  }
  else if (barring) spot = outOfWay(s, j, spot, [free.w, h, free.d], base, taken) ?? spot;
  else if (item.type.endsWith('desk') && s.hinders(room, spot.moved(0, free.d / 2 + SEAT / 2), SEAT, SEAT)) spot = outOfWay(s, j, spot.moved(0, SEAT / 2), [free.w, h, free.d + SEAT], base, taken)?.moved(0, -SEAT / 2) ?? spot;
  else if (FITTED.test(item.type)) { const back = s.pressed(room, spot, free.w, free.d, base + 0.3, base + Math.min(0.75, h * 0.8), 0.09)[3]; if (back < -0.006 && back > -0.09) spot = spot.moved(0, back + 0.004); }
  // A seat is pushed in at its table until its back is clear of the wall or the railing behind it.
  if (SEATS.test(item.type)) for (let v = 0; v <= PUSHED; v += 0.04) if (!s.struck(room, spot.moved(0, v), free.w, free.d, base + 0.06, top)) { spot = spot.moved(0, v); break; }
  if (!FITTED.test(item.type) && !(item.type in greenery)) spot = eased(s, j, spot, [free.w, h, free.d], base, taken);
  // What has its back to a wall stands before a rail that runs along it.
  if (room.indoor && CASES.test(item.type)) { const wall = s.backing(room, spot, free.w, base + 0.3, base + Math.min(h, 1.9) - 0.05, { from: 0, reach: free.d / 2 + 0.1 }), into = wall && wall.rail && wall.rail < RAILS ? free.d / 2 - (wall.back - wall.rail) + 0.003 : 0; if (into > 0) spot = spot.moved(0, into); }
  if (room.indoor && !KITCHEN.test(item.type)) spot = besideBoards(s, room, spot, [free.w, h, free.d], base, taken);
  if (s.drapes.length) spot = offCloth(s, j, spot, [free.w, h, free.d], base, taken);
  if (room.indoor && SEATS.test(item.type)) spot = gotUpFrom(s, listing, spot, [free.w, h, free.d], base, others(s, listing, floor));
  const place = usable(s, j, spot, [free.w, h, free.d], base, others(s, listing, floor));
  if (place) {
    s.put(place.room === room ? room : { ...room, zone: place.room.zone }, { ...sized(item, [w, d], { w: place.w, d: free.d }), ...(place.h < h ? { h: place.h } : {}) }, place.spot, base, seed);
    // A cupboard closes the corner between the two rows it stood in.
    if (place.corner) s.put(room, { type: 'corner-run', at: place.corner.at, rot: place.corner.turn, bare: true }, place.corner, base, `${seed}:corner`);
    return true;
  }
  if (room.indoor && h > LEAFY && item.type in greenery) { const better = outOfView(s, j, spot, base, taken); s.put(room, better.item, better.spot, base, seed); }
  else s.put(room, sized(item, [w, d], free), spot, base, seed);
  return true;
}

/** Metres behind a chair that has been drawn out that are kept for walking past it. */
const PAST = 0.55;
/**
 * Chairs stand the way people leave them: most pushed in and hardly askew, some drawn out and turned a little to the side they got up to, a desk chair wherever it rolled.
 * One keeps the place it has where there is no room for that, or where somebody would have to squeeze past.
 */
function gotUpFrom(s: Settler, { room, item, seed }: Job, spot: Spot, [w, h, d]: Vec3, base: number, all: readonly Other[]): Spot {
  const random = seeded(hashOf(`${seed}:left`)), rolls = item.type === 'task-chair' || item.type === 'gaming-chair', stool = item.type.endsWith('stool'), side = random() < 0.5 ? -1 : 1, up = random() < (rolls ? 0.6 : stool ? 0.2 : 0.34), back = up ? (stool ? 0.05 + random() * 0.1 : 0.1 + random() * 0.15) : random() * 0.035, turn = side * (up ? (rolls ? 10 + random() * 30 : 5 + random() * 11) : 0.6 + random() * 3), aside = (random() - 0.5) * 0.04;
  const now = spot.box(w, d, base, base + h), known = all.filter((o) => !meet(o.box, now, 0.01)), clear = (at: Spot, deep: number): boolean => { const box = at.box(w, deep, base, base + h); return !known.some((o) => meet(o.box, box, 0.01)); }, tight = s.struck(room, spot, w, d, base + 0.06, base + Math.min(h, 1.9));
  for (const much of [1, 0.55, 0.2]) {
    const at = new Spot(spot.to(aside * much, -back * much), (spot.turn + turn * much + 360) % 360);
    if (!clear(at, d) || (!tight && s.struck(room, at, w, d, base + 0.06, base + Math.min(h, 1.9))) || s.blocks(room, at, w, d) || s.hinders(room, at, w, d) || s.overHole(room, at, w, d) || s.narrows(room, at, w, d, base) || !Settler.inside(room, at.at)) continue;
    // Whoever comes by goes around behind it.
    if (back * much > 0.05) { const past = at.moved(0, -(d + PAST) / 2 - 0.01); if (!clear(past, PAST) || s.struck(room, past, w * 0.8, PAST, base + 0.1, base + 1.5)) continue; }
    return at;
  }
  return spot;
}

/** The nearest place on a landing where a piece stands free of the stair and its railing, turned along them where there is no other room. */
function besideStair(s: Settler, room: HouseRoom, spot: Spot, [w, h, d]: Vec3, base: number): Spot {
  const off = (turn: number): number => Math.abs((turn - spot.turn + 540) % 360 - 180), turns = [spot.turn, ...[0, 90, 180, 270].sort((a, b) => off(a) - off(b))];
  const free = (at: Spot): boolean => { const floor = s.floorUnder(room, at, w, d, base); return floor !== null && Math.abs(floor - base) < 0.05 && !s.struck(room, at, w, d, base + 0.1, base + Math.min(1.9, h) - 0.04); };
  for (let r = 0; r < 0.9; r += 0.08) for (const turn of turns) for (let i = 0; i < (r ? 16 : 1); i++) { const a = i * Math.PI / 8, at = new Spot([spot.at[0] + Math.cos(a) * r, spot.at[1] + Math.sin(a) * r], turn); if (free(at)) return at; }
  return spot;
}
/** A few centimeters out of what still reaches into something: the corner of a wall, the post of a railing, or a door leaf that stands open. */
export function eased(s: Settler, { room, item }: Pick<Job, 'room' | 'item'>, spot: Spot, [w, h, d]: Vec3, base: number, taken: (box: Aabb) => boolean): Spot {
  const k = SLIM.test(item.type) ? 0.7 : 1, hit = (at: Spot): boolean => s.struck(room, at, w * k - 0.04, d * k - 0.04, base + 0.12, base + Math.min(1.9, h) - 0.04), busy = (at: Spot): boolean => taken(at.box(w, d, base, base + h));
  if (!hit(spot)) return spot;
  const crowded = busy(spot);
  for (let r = 0.02; r < 0.13; r += 0.02) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, at = spot.moved(Math.cos(a) * r, Math.sin(a) * r); if (!hit(at) && (crowded || !busy(at))) return at; }
  return spot;
}
/** What stands in a row under one worktop and keeps its place in it. */
const KITCHEN = /^(counter-run|sink-run|corner-run|range|dishwasher|fridge)$/;
/** Metres that a piece goes along its wall at most to leave the boards around a door or a window clear, and how near the wall its back is. */
const SIDESTEP = 0.16, AT_WALL = 0.13;
/** Beside the boards around a door or a window instead of a little way over them. One that hides more of them stands before that window on purpose. */
function besideBoards(s: Settler, room: HouseRoom, spot: Spot, size: Vec3, base: number, taken: (box: Aabb) => boolean): Spot {
  const [w, h, d] = size, y1 = base + h - 0.05, ways = ([0, 90, 180, 270] as const).flatMap((turn) => {
    // Its back or a side can be the one at the wall.
    const wide = turn % 180 ? d : w, deep = turn % 180 ? w : d, seen = new Spot(spot.at, spot.turn + turn), wall = s.behind(room, seen, base + Math.min(1.2, Math.max(0.06, h * 0.7)), deep / 2 + AT_WALL);
    if (wall === null || wall < deep / 2 - 0.05) return [];
    const [right, left] = s.across(room, seen, wide, base + 0.02, y1, 0.004), way = right < left ? right : -left;
    return way && Math.abs(way) < SIDESTEP ? [seen.moved(way, 0).at] : [];
  });
  for (const at of ways) { const next = new Spot(at, spot.turn); if (!taken(next.box(w, d, base, y1)) && !s.struck(room, next, w - 0.06, d - 0.06, base + 0.12, base + Math.min(1.9, h) - 0.04) && !s.overHole(room, next, w, d) && !s.blocks(room, next, w, d)) return next; }
  return spot;
}
/** Where something steps out of a doorway or from a stair: along the wall it has its back to, to the next piece of wall when the door itself is behind it or that wall has no place, or a little aside when it is a plant or a lamp. */
function outOfWay(s: Settler, { room, item }: Job, spot: Spot, size: Vec3, base: number, taken: (box: Aabb) => boolean): Spot | null {
  const back = (at: Spot): number => s.pressed(room, at, size[0], size[2], base + Math.min(0.3, size[1] * 0.5), base + Math.min(1.2, size[1]), 0.15)[3];
  if (item.type in greenery || item.type.endsWith('lamp')) return s.clear(room, spot, size, base, taken, { reach: 0.9 });
  if (back(spot) < -0.15) return s.clear(room, spot, size, base, taken, { reach: 1.2, beside: true });
  const [w, , d] = size, fits = (at: Spot): boolean => s.fits(room, at, size, base, taken) && !(OPENS.test(item.type) && taken(at.moved(0, (d + PULL) / 2).box(w * 0.9, PULL, base + 0.1, base + 1)));
  for (let u = 0.1; u < 1.5; u += 0.1) for (const at of [spot.moved(u, 0), spot.moved(-u, 0)]) if (back(at) > -0.15 && fits(at)) return at;
  return wallNear(s, room, spot, size, base, fits, ELSEWHERE);
}
/** The nearest place along the walls of a room, within `far` metres, that suits and has whole wall behind it. */
function wallNear(s: Settler, room: HouseRoom, spot: Spot, [w, h, d]: Vec3, base: number, suits: (at: Spot) => boolean, far = Infinity): Spot | null {
  if (!room.indoor) return null;
  const cost = (at: Spot): number => Math.hypot(...spot.from(at.at)) + (at.turn === spot.turn ? 0 : 0.3), y = base + Math.max(0.3, h * 0.6);
  return s.alongWalls(room, w, d, y).filter((at) => cost(at) < far).sort((p, q) => cost(p) - cost(q)).find((at) => suits(at) && s.backing(room, at, w, base + 0.25, base + Math.max(0.5, Math.min(h, 1.9)), { from: 0, reach: d / 2 + 0.1, whole: 0.9 })) ?? null;
}
/** Whether a seat is listed at a table, a desk or a bar. */
const drawnTo = (type: string, listed: Spot, [w, h, d]: Vec3, seat: Listed): boolean => { const [u, v] = listed.from(seat.at); return h > 0.6 && SEATED.test(type) && SEATS.test(seat.type) && Math.abs(u) < w / 2 + SEAT && Math.abs(v) < d / 2 + SEAT; };
/** A seat stays with what it is listed at, wherever that has found its place, and faces it: one listed with its back to the table is turned around, one listed sideways turned toward it. */
function drawnUp(s: Settler, { room, item }: Job): Spot {
  const at = new Spot(item.at, item.rot ?? 0), off = ({ listed, size: [w, , d] }: Standing): number => { const [u, v] = listed.from(item.at); return Math.hypot(Math.max(0, Math.abs(u) - w / 2), Math.max(0, Math.abs(v) - d / 2)); };
  const host = s.standing.filter((o) => o.room.level === room.level && drawnTo(o.type, o.listed, o.size, item)).sort((p, q) => off(p) - off(q))[0];
  if (!host) return at;
  // Toward the nearest edge of the table, or its middle for a seat pushed in under it.
  const { listed, spot, size: [w, , d] } = host, [u, v] = listed.from(item.at), out = off(host) > 0.05, [aside, ahead] = at.from(listed.to(out ? Math.max(-w / 2, Math.min(w / 2, u)) : 0, out ? Math.max(-d / 2, Math.min(d / 2, v)) : 0)), facing = ahead / (Math.hypot(aside, ahead) || 1);
  const about = facing < -0.25 ? 180 : facing < 0.25 ? Math.round(Math.atan2(aside, ahead) * 180 / Math.PI) : 0, moved = Math.hypot(...listed.from(spot.at)) > 0.02;
  return about || moved ? new Spot(moved ? spot.to(u, v) : item.at, (at.turn + about + spot.turn - listed.turn + 720) % 360) : at;
}
/** A desk whose chair would stand in the way onto a stair changes places with the shallower piece beside it on its wall. */
export function trade(s: Settler, floor: readonly Job[]): void {
  for (const desk of floor) {
    const { room, item, size: [w, , d] } = desk, at = new Spot(item.at, item.rot ?? 0);
    if (!item.type.endsWith('desk') || !s.hinders(room, at.moved(0, (d + SEAT) / 2), SEAT, SEAT)) continue;
    for (const o of floor) {
      const [u, v] = at.from(o.item.at), side = Math.sign(u), [wide, , deep] = o.size;
      if (o === desk || o.room !== room || (o.item.rot ?? 0) !== at.turn || deep >= d || Math.abs(v - (deep - d) / 2) > 0.1 || Math.abs(u) > (w + wide) / 2 + 0.3) continue;
      const near = -side * w / 2, far = u + side * wide / 2;
      desk.instead = at.moved(far - side * w / 2, 0); o.instead = at.moved(near + side * wide / 2, v);
      break;
    }
  }
}
/** The other pieces on the same floor: those that stand there, and those still to come where they are listed. */
const others = (s: Settler, own: Job, floor: readonly Job[]): Other[] => [
  ...s.standing.filter((o) => o.room.level === own.room.level && PIECES[o.type]?.mount !== 'rug').map(({ type, spot, size, box: { min, max } }) => ({ type, spot, size, box: spot.box(size[0], size[2], min[1], max[1]) })),
  ...floor.filter((o) => o !== own && o.room.level === own.room.level && !s.standing.some((p) => p.seed === o.seed) && Math.abs((typeof o.item.y === 'number' ? o.item.y : 0) - (typeof own.item.y === 'number' ? own.item.y : 0)) < 1.2).map(({ item, size, room, instead }) => { const spot = instead ?? new Spot(item.at, item.rot ?? 0); return { type: item.type, spot, size, box: spot.box(size[0], size[2], room.floor, room.floor + size[1]) }; }),
];
/** Whether one of them is in a box. */
const claimed = (s: Settler, own: Job, floor: readonly Job[]) => { const all = others(s, own, floor); return (box: Aabb): boolean => all.some((o) => meet(o.box, box, 0.01)); };

/** What is listed above the floor where none was built: on furniture of that height, on the wall behind it, or else on the floor after all. */
export function lift(s: Settler, j: Job, floor: readonly Job[]): void {
  const { room, item, size: [w, h, d], seed } = j, y = wanted(j), at = carried(s, j, y), plant = item.type in greenery, foot = s.footOf(room, item, seed), near = GROUNDED.test(item.type) ? null : s.rest(room, at, foot, h, y, { up: 0.12, down: 0.12, roam: 0.2 });
  if (!near && item.type === 'cube-storage') { hang(s, [j]); return; }
  const on = near ?? (GROUNDED.test(item.type) ? null : s.rest(room, at, foot, h, y));
  if (on) { s.put(room, item, on.spot, on.y, seed); return; }
  // A plant that was to rise over another stands beside it, as tall.
  const base = s.groundUnder(room, at, w, d, room.floor), tall = plant ? h + y - base : h, { y: _, ...own } = item, taken = claimed(s, j, floor), down: Job = { ...j, item: { ...own, h: tall }, size: [w, tall, d] };
  const spot = s.clear(room, at, down.size, base, taken) ?? s.freed(room, at, w, d, base, h).spot, better = plant && room.indoor && tall > LEAFY ? outOfView(s, down, spot, base, taken) : { spot, item: down.item };
  s.put(room, better.item, better.spot, base, seed);
}

/** The room a thing takes up: a lamp is slim below its shade. */
const bulk = (type: string, box: Aabb): Aabb[] => {
  if (!type.endsWith('-lamp')) return [box];
  const { min, max } = box, x = (max[0] - min[0]) / 4, z = (max[2] - min[2]) / 4, neck = min[1] + (max[1] - min[1]) * 0.55;
  return [{ min: [min[0] + x, min[1], min[2] + z], max: [max[0] - x, neck, max[2] - z] }, { min: [min[0], neck, min[2]], max }];
};
/** How far a place for something `w` by `h` by `d` is taken already by other small things or by a wall. */
const crowding = (s: Settler, room: HouseRoom, type: string, [w, h, d]: Vec3) => {
  const others = s.standing.filter((o) => o.room === room && PIECES[o.type]?.mount === 'top').flatMap((o) => bulk(o.type, o.box));
  return (at: Spot, y: number): number => {
    const taken = bulk(type, at.box(w, d, y + 0.012, y + h - 0.006, -0.008)).reduce((most, { min, max }) => Math.max(most, others.reduce((sum, o) => (o.min[1] < max[1] && o.max[1] > min[1] ? sum + Math.max(0, Math.min(max[0], o.max[0]) - Math.max(min[0], o.min[0])) * Math.max(0, Math.min(max[2], o.max[2]) - Math.max(min[2], o.min[2])) : sum), 0) / ((max[0] - min[0]) * (max[2] - min[2]))), 0);
    return Math.min(1, taken + Math.max(0, ...s.pressed(room, at, w, d, y + h * 0.5, y + h * 0.88)) * 12);
  };
};

/** Stands a thing on what is under it: a table, a shelf, a stack of books. Where there is nothing, on the next piece of about that height, on a small table of its own, or on the floor. */
export function rest(s: Settler, j: Job, floor: readonly Job[]): void {
  const { room, item, size: [w, h, d], seed } = j, y = wanted(j), at = carried(s, j, y), listed = typeof item.y === 'number';
  // A cloth over a handle hangs where it is put.
  if (item.type === 'pegged-towel') { s.put(room, item, at, y, seed); return; }
  if (item.type === 'roll-holder') { const wall = s.behind(room, at.moved(0, 0.12), y + 0.08, 0.5); s.put(room, item, wall === null ? at : at.moved(0, 0.12 - wall + 0.038), y, seed, undefined, wall !== null); return; }
  if (item.type === 'speakers' && y > room.floor + 1.6) {
    // High on a wall they flank its television.
    const tv = s.standing.find((o) => o.room === room && o.type === 'wall-tv');
    if (tv) { s.put(room, { ...item, w: tv.size[0] + 0.5, hung: true }, tv.spot.moved(0, (d - tv.size[2]) / 2), (tv.box.min[1] + tv.box.max[1] - h) / 2, seed, undefined, true); return; }
  }
  if (SOFT.has(item.type) && listed) {
    // Cushions belong on the seat, not on top of the back they lean on.
    const ahead = item.type === 'cushion-set' ? [0, 0.1, 0.2, 0.3, 0.4] : [0], levels = ahead.map((v) => ({ v, level: s.sink(room, at.moved(0, v), w, d, y) })), on = levels.find((q) => q.level !== null && Math.abs(q.level - y) < 0.16) ?? levels[0]!;
    if (on.level !== null) {
      const from = on.v + 0.1, level = on.level, about = new Spot(at.at, at.turn + 180), lean = (seat: Spot, panes: boolean): number | null => {
        // Between two back cushions there is a gap, and an arm may stand beside the seat.
        const backs = item.type === 'cushion-set' ? [-0.36, -0.18, 0, 0.18, 0.36].flatMap((k) => s.behind(room, seat.moved(k * w, from), level + 0.2, 0.7, panes) ?? []).sort((p, q) => p - q) : [];
        return backs.length > 2 ? backs[Math.floor((backs.length - 1) / 2)]! : backs[0] ?? null;
      }, back = lean(at, false), pane = back === null ? lean(about, true) : null;
      if (pane !== null) {
        // On a window seat they lean toward the window, whichever way they were turned, as far as the seat goes.
        const end = from - pane + 0.2;
        let v = Math.max(0, end);
        while (v > end && Math.abs((s.sink(room, about.moved(0, v - 0.1), w, 0.02, y) ?? 0) - level) < 0.03) v -= 0.02;
        s.put(room, item, about.moved(0, v), level, seed); return;
      }
      s.put(room, item, at.moved(0, back === null ? on.v : Math.max(-0.35, Math.min(0.45, from - back + d / 2 - 0.015))), level, seed); return;
    }
  }
  if (item.type === 'pot-on-hob') { const grate = s.crown(room, at, 0.14, 0.14, y - 0.06, y + 0.05); if (grate !== null) { s.put(room, item, at, grate, seed); return; } }
  const post = s.standing.find((o) => o.type === 'column' && Math.hypot(...o.spot.from(at.at)) < 0.12 && Math.abs(o.box.max[1] - y) < 0.15);
  if (post) { s.put(room, item, new Spot(post.spot.at, at.turn), post.box.max[1] - 0.008, seed); return; }
  // What is listed inside a hut stands on its floor, and what a hand holds on the felt under it.
  const hut = s.standing.find((o) => o.room === room && (o.type === 'weather-hut' || o.type === 'paper-hand') && Math.hypot(...o.spot.from(at.at)) < 0.1 && y > o.box.min[1] && y < o.box.max[1]);
  if (hut) { s.put(room, item, new Spot(hut.spot.at, at.turn), hut.box.min[1] + (hut.type === 'paper-hand' ? 0.004 : 0.068), seed); return; }
  const free = s.freed(room, at, w, d, y, h, { shrink: false, most: 0.2 }).spot, foot = s.footOf(room, item, seed), found = s.rest(room, free, foot, h, y, { ...(listed ? {} : { up: 0.6, down: 0.8, roam: 0.2 }), crowd: crowding(s, room, item.type, [w, h, d]) });
  if (found) { s.put(room, item, found.spot, found.y, seed); return; }
  const base = s.groundUnder(room, free, w, d, room.floor), high = y - base;
  if (!listed || high < 0.3) { s.put(room, item, free, base, seed); return; }
  for (const o of s.standing.filter((p) => p.room === room && TOPS.test(p.type) && Math.abs(p.box.min[1] + p.size[1] - y) < 0.3).map((p) => { const [u, v] = p.spot.from(at.at), x = Math.max(0, p.size[0] / 2 - w / 2 - 0.03), z = Math.max(0, p.size[2] / 2 - d / 2 - 0.03), to = p.spot.to(Math.max(-x, Math.min(x, u)), Math.max(-z, Math.min(z, v))); return { p, to, away: Math.hypot(to[0] - at.at[0], to[1] - at.at[1]) }; }).filter((q) => q.away < 1.2).sort((p, q) => p.away - q.away)) {
    const on = s.rest(room, new Spot(o.to, at.turn), foot, h, o.p.box.min[1] + o.p.size[1], { up: 0.3, down: 0.3, roam: 0.25 });
    if (on?.held === foot.length) { s.put(room, item, on.spot, on.y, seed); return; }
  }
  const wide = Math.min(0.5, Math.max(0.3, Math.max(...foot.map(([u, v]) => Math.hypot(u, v))) * 2 + 0.08)), spot = high > 0.38 && high < 1.25 ? s.clear(room, free, [wide, Math.max(high, 1), wide], base, claimed(s, j, floor), { reach: 0.6 }) : null, table = spot && s.put(room, { type: 'side-table', at: spot.at, w: wide, h: high, d: wide }, spot, base, `${seed}:under`);
  const on = table && s.rest(room, table.spot, foot, h, table.box.max[1], { up: 0.1, down: 0.1, roam: 0.05 });
  if (on) s.put(room, item, on.spot, on.y, seed); else s.put(room, item, free, base, seed);
}
