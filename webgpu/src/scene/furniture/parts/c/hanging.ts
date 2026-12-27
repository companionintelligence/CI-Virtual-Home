import type { Aabb, Vec3 } from '../../../geometry/MeshBuilder';
import type { HouseRoom } from '../../../house/context';
import { lengthwise } from '../../../house/walls';
import { greenery } from '../../greenery';
import { DROPS, HANGS_FROM } from '../../lamps';
import { PIECES } from '../../registry';
import { Settler, Spot, meet, sizeOf, type Backing, type Drape, type Job, type Listed, type Standing } from './settle';
import { BASIN, mirrors } from './usable';

/** Whose height in the house files is that of the middle; a wall hanging's is that of its rod, and the rest give their lower edge. */
const BY_MIDDLE: ReadonlySet<string> = new Set(['wall-art', 'gallery-wall', 'round-mirror', 'arch-mirror', 'triptych', 'framed-print', 'canvas-art', 'plate-set', 'wall-clock', 'wall-tv', 'whiteboard', 'pin-board']);
/** What belongs to a window or a worktop below it and never moves along the wall. */
const FIXED: ReadonlySet<string> = new Set(['cafe-curtain', 'upper-cabinets', 'range-hood']);
/** Height above the floor up to which the middle of a picture rises for nothing over what stands below it. */
const HIGHEST = 1.85;
/** Height above the floor of the middle of a small mirror at least, for whoever looks into it. */
const FACE = 1.5;
/** Metres before a robe or a towel that stay free of anything as high. */
const REACH = 0.4;
/** What falls over a rail along the wall that it hangs on. */
const FALLS = /hook|towel|hanging/;
/** What is made shorter where its piece of wall is too short for it, and the least length of that. */
const RAILS = /hooks$|-rail$|-shelf$/, SHORT = 0.35;
/** Metres of plain wall that a picture and anything else hung keep to the boards around doors and windows. */
const MARGIN = 0.06, CLEAR = 0.015;
/** Metres that a rail along a wall stands out at most for something to hang in front of it. */
const PROUD = 0.07;
/** What built-in shelves behind a picture cost, in metres to go for a better place, so that it stays there only where the room has no other wall. */
const SHELVES = 6;
/** The room something takes: a lamp's cord to its socket hides nothing. */
const body = ({ type, spot, size: [w, , d], box }: Standing): Aabb => (type.endsWith('lamp') ? spot.box(w, d, box.min[1], box.max[1]) : box);

/** Metres above the floor that a hanging lamp ends at least where people walk beneath it, and over something no higher than a coffee table; over a table or a counter it hangs as low as it is listed. */
const HEADROOM = 2.05, OVER_LOW = 1.85, LOW = 0.5;
/** What a hanging lamp hangs over, the air it leaves there, and over a bedside with a lamp of its own, in metres. */
const TABLED = /table$|desk$|island$|bar$/, BEDSIDE = /^nightstand$|^side-table$/, OVER_TABLE = 0.62, OVER_LAMP = 1.35;
/** A hanging lamp with no table beneath it hangs clear of heads, and of what is seen across the room. One over a table leaves the faces around it in sight, and one over a lamp hangs well above that; `lamps` are those still to be set down. */
export function clearOfHeads(s: Settler, room: HouseRoom, item: Listed, lamps: readonly Job[]): Listed {
  if (!room.indoor || !/^(pendant-lamp|chandelier)$/.test(item.type)) return item;
  const [w] = sizeOf(item, PIECES[item.type]!), [x, z] = item.at, by = Math.min(0.2, w / 2), below = s.standing.filter(({ type, room: { level }, box: { min, max } }) => level === room.level && (PIECES[type]?.mount ?? 'floor') === 'floor' && x > min[0] - by && x < max[0] + by && z > min[2] - by && z < max[2] + by), beneath = Math.max(0, ...below.map((o) => o.box.min[1] + o.size[1] - room.floor));
  const table = below.some(({ type }) => TABLED.test(type)), lit = below.some(({ type }) => BEDSIDE.test(type)) && lamps.some((j) => j.room === room && j.item.type.endsWith('lamp') && Math.hypot(j.item.at[0] - x, j.item.at[1] - z) < w / 2 + 0.2);
  if (beneath > LOW && !table && !lit) return item;
  const from = typeof item.y === 'number' ? item.y : HANGS_FROM, drop = typeof item.drop === 'number' ? item.drop : DROPS[item.type]!, highest = from - (room.floor - room.level.floor) - (beneath > LOW ? beneath + (lit ? OVER_LAMP : OVER_TABLE) : beneath > 0.2 ? OVER_LOW : HEADROOM);
  return drop > highest ? { ...item, drop: highest } : item;
}

/** Metres back to the wall that a curtain hangs on: its face over the window or the door, however deep that is set into it. */
function rodWall(s: Settler, room: HouseRoom, spot: Spot, w: number, low: number, h: number): number {
  const backs = [s.backing(room, spot, w, low, low + h), s.backing(room, spot, w, low + h - 0.2, low + h + 0.02)].flatMap((wall) => (wall && wall.covered > 2 ? [wall.back] : []));
  return backs.length ? Math.min(...backs) : 0;
}

/** Metres back to where something hangs before a wall and any rail that runs along it, over which cloth falls. */
const faceOf = (wall: Backing | null, type: string): number | undefined => wall ? wall.back - (wall.rail < PROUD && !FALLS.test(type) ? wall.rail : 0) : undefined;

/** Where the cloth of a curtain that is still to be hung will fall. */
export function drapeOf(s: Settler, room: HouseRoom, item: Listed, [w, h]: Vec3): Drape {
  const spot = new Spot(item.at, item.rot ?? 0);
  return { room, wall: spot.moved(0, -rodWall(s, room, spot, w, room.floor, h)), w, half: Math.min(w * 0.32, 0.78) };
}

/** How deep the middle of an open door leaf lies behind a face at most that is the leaf's own and no wall. */
const LEAF = 0.06;
/** Metres between two short curtains that make a pair, how far one reaches beyond its window, and how far it stays from a hob if it hangs down below a height. */
const PAIR = 0.4, BEYOND = 0.1, FLAME = 0.2, EYES = 1.5;
/** Hangs things on the wall's real face. What has a gap, a door or a window behind it moves along the wall, or to another wall of its room. */
export function hang(s: Settler, jobs: readonly Job[]): void {
  /** What belongs to its place hangs first, then the curtains. */
  const first = ({ item }: Job): number => (FIXED.has(item.type) ? 2 : Number(item.type === 'curtains'));
  const late: { j: Job; start: Spot; low: number; wall: Backing | null }[] = [], drapes: Aabb[] = [], place = (j: Job, item: Listed, spot: Spot, back: number, low: number): void => { s.put(j.room, item, spot.moved(0, sizeOf(item, j.def)[2] / 2 - back), low, j.seed, undefined, true); };
  /** Where it is meant to hang: a mirror over its basin, wherever that stands now. */
  const meant = ({ room, item }: Job): Spot => { const basin = s.standing.find((o) => o.room.level === room.level && BASIN.test(o.type) && mirrors(o.listed, o.size, item)); return basin ? basin.spot.moved(0, -basin.size[2] / 2) : new Spot(item.at, item.rot ?? 0); };
  /** Its lower edge, `rise` above where it was meant to be but kept under the ceiling in front of the wall. */
  const lower = ({ room, item, def, size: [, h] }: Job, spot: Spot, rise = 0): number => {
    const middle = BY_MIDDLE.has(item.type), told = typeof item.y === 'number' && (!middle || item.y > 0) ? room.level.floor + item.y : null, y = told !== null && middle && item.type.endsWith('mirror') && h < 1 ? Math.max(told, room.floor + FACE) : told;
    const low = rise + (middle ? (y ?? room.floor + (item.type === 'wall-clock' ? 1.9 : 1.52)) - h / 2 : item.type === 'wall-hanging' ? (y ?? room.floor + 1.75) - h : y ?? room.floor + (def.mountY ?? 1.2)), lid = s.lidOver(room, spot.to(0, 0.09), Math.min(low + h * 0.5, room.floor + 1.7));
    return lid === null ? low : Math.max(room.floor + 0.02, Math.min(low, lid - h - 0.03));
  };
  /** Whether something already stands or hangs where something `d` deep is to hang, or a door leaf that stands open is before it. */
  const hidden = ({ item, room }: Job, spot: Spot, back: number, w: number, low: number, h: number, d: number, around = 0): boolean => {
    const deep = Math.max(0.04, Math.min(BY_MIDDLE.has(item.type) ? 0.08 : 0.3, d)), here = spot.moved(0, 0.01 + deep / 2 - back).box(w, deep, low, low + h, around);
    if (s.standing.some((o) => meet(body(o), here)) || drapes.some((o) => meet(o, here))) return true;
    return s.house.leaves.some(({ from, to, y, high }) => y < low + h && y + high > low && Math.abs(y - room.floor) < 0.5 && [0, 0.25, 0.5, 0.75, 1].some((k) => { const [u, v] = spot.from([from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]); return Math.abs(u) < w / 2 + 0.03 && v > -back - LEAF && v < d + 0.09 - back; }));
  };
  /** What speaks against a free piece of wall, as metres to go for a better one: something deep right beside it and, for a picture, built-in shelves, a casing or a moulding under it, the corner of the room at its edge, a tall piece in front, for a mirror also a lamp or a plant, or the top of one just below it, which hides its lower edge from anybody in the room. */
  const against = ({ room, item }: Job, spot: Spot, { back, rail, uneven }: Backing, w: number, low: number, h: number): number => {
    const beside = spot.moved(0, 0.2 - back).box(w + 0.2, 0.2, low, low + h), firm = s.standing.filter((o) => !(o.type in greenery) && !o.type.endsWith('lamp')), middle = BY_MIDDLE.has(item.type), cost = (firm.some((o) => meet(o.box, beside)) ? 0.7 : 0) + (Math.max(...s.across(room, spot, w, low, low + h, middle ? MARGIN : CLEAR)) > 0 ? middle || w < 0.25 ? 0.5 : 3 : 0) + (rail > 0 ? (/hook|towel/.test(item.type) ? 1.5 : 4) : 0);
    // Towels and robes hang where somebody can stand before them.
    if (/hook|towel/.test(item.type) && firm.some((o) => o.box.max[1] > low + h / 2 && (PIECES[o.type]?.mount ?? 'floor') === 'floor' && meet(o.box, spot.moved(0, REACH / 2 + 0.05 - back).box(w * 0.8, REACH, low, low + h)))) return cost + 2;
    if (!middle) return cost;
    const [right, left] = s.pressed(room, spot.moved(0, 0.12 - back), w, 0.1, low, low + h, 0.15), front = spot.moved(0, 0.35 - back).box(w, 0.5, low, low + h), long = Math.abs(spot.right[0]) > 0.7 ? 0 : 2;
    const covered = (item.type.endsWith('mirror') ? s.standing : firm).reduce((sum, { box: { min, max } }) => (min[2 - long]! < front.max[2 - long]! && max[2 - long]! > front.min[2 - long]! ? sum + Math.max(0, Math.min(max[long]!, front.max[long]!) - Math.max(min[long]!, front.min[long]!)) * Math.max(0, Math.min(max[1], low + h) - Math.max(min[1], low)) : sum), 0) / (w * h);
    const over = firm.some(({ box: { min, max } }) => max[1] > room.floor + 1.6 && max[1] > low - 0.14 && max[1] < low + 0.02 && [0, 2].every((k) => min[k]! < front.max[k]! && max[k]! > front.min[k]!));
    // A picture hangs over no hob, and rather not over the tiles behind a worktop.
    const kitchen = s.standing.reduce((most, { type, room: own, box: { min, max } }) => (own.level !== room.level || max[1] > low + 0.2 || max[1] < low - 2 || ![0, 2].every((k) => min[k]! < front.max[k]! && max[k]! > front.min[k]!) ? most : Math.max(most, type === 'range' ? 5 : type === 'worktop' ? 1.5 : 0)), 0);
    return cost + kitchen + (over ? 0.3 : 0) + (s.shelved(room, spot, w) ? SHELVES : 0) + (uneven > 0.006 ? 1.2 : 0) + (Math.max(right, left) > -0.15 ? 0.7 : 0) + Math.min(1, covered) * 5;
  };
  /** What speaks against the place it is listed at, with all that hangs by now. */
  const asListed = (j: Job, spot: Spot, low: number, wall: Backing | null): number => { const [w, h, d] = j.size; return wall && wall.covered > 7 && wall.whole > (BY_MIDDLE.has(j.item.type) ? 0.96 : 0.85) && wall.rail < PROUD && !hidden(j, spot, wall.back, w - 0.04, low + 0.02, h - 0.04, d) ? against(j, spot, wall, w, low, h) : Infinity; };
  /** Curtains keep between the cupboards and shelves beside their window and end above a worktop below it. */
  const drawn = ({ room, item, size: [w, h] }: Job, listed: Spot, back: number, low: number): { item: Listed; spot: Spot; low: number } => {
    const spot = listed.moved(0, 0.07 - back), here = spot.box(w, 0.13, low + 0.1, low + h), [r, l] = s.pressed(room, spot, w, 0.06, low + 1.4, low + h - 0.3);
    const near = s.standing.filter((o) => meet(o.box, here)).map(({ type, box }) => ({ type, top: box.max[1], ends: [spot.from([box.min[0], box.min[2]])[0], spot.from([box.max[0], box.max[2]])[0]].sort((p, q) => p - q) as [number, number] }));
    let right = w / 2 - Math.max(0, r), left = Math.max(0, l) - w / 2;
    for (const { top, ends: [from, to] } of near) if (top > low + 1.4) { if (from + to > 0) right = Math.min(right, from - 0.02); else left = Math.max(left, to + 0.02); }
    if (right - left < Math.min(0.6, w)) { right = w / 2; left = -w / 2; }
    const hem = Math.max(low, ...near.filter(({ type, top, ends: [from, to] }) => top < low + 1.4 && (type === 'worktop' || type === 'range') && from < right - 0.03 && to > left + 0.03).map(({ top }) => top + 0.012));
    return hem === low && right - left === w ? { item, spot: listed, low } : { item: { ...item, w: right - left, h: h - hem + low, y: hem - room.level.floor }, spot: listed.moved((left + right) / 2, 0), low: hem };
  };
  /** A cupboard over a worktop ends where a window with its boards or something tall beside it begins, and a hood is no wider than leaves them clear on both sides, as long as half of it is left. */
  const fitted = ({ room, item, size: [w, h, d] }: Job, spot: Spot, low: number, back: number): { item: Listed; spot: Spot } => {
    const here = spot.moved(0, d / 2 - back), tall = s.standing.filter((o) => o.box.max[1] < low + h && meet(o.box, here.box(w, d, low + 0.02, low + h))).map(({ box: { min, max } }) => [spot.from([min[0], min[2]])[0], spot.from([max[0], max[2]])[0]].sort((p, q) => p - q) as [number, number]);
    let left = -w / 2, right = w / 2;
    for (const [from, to] of [...s.framed(room, spot, low, low + h), ...tall.map(([p, q]): [number, number] => [p - 0.004, q + 0.004])]) if (from < right && to > left) { if (to - left < right - from) left = to; else right = from; }
    if (item.type === 'range-hood') { const gone = Math.max(left + w / 2, w / 2 - right); right = w / 2 - gone; left = -right; }
    return right - left > w - 0.004 || right - left < w * (item.type === 'range-hood' ? 0.8 : 0.5) ? { item, spot } : { item: { ...item, w: right - left }, spot: spot.moved((left + right) / 2, 0) };
  };
  /** The windows before which something `w` wide hangs, seen from there. */
  const panes = (spot: Spot, w: number): { u: number; wide: number; sill: number; head: number }[] => s.house.holes.flatMap(({ run: { side, line }, at, w: wide, sill, head }) => { const [u, v] = spot.from(lengthwise(side) === 'x' ? [at, line] : [line, at]); return Math.abs(v) < 0.5 && Math.abs(u) < (w + wide) / 2 ? [{ u, wide, sill, head }] : []; });
  /** A cafe curtain ends a little below the sill of the window it hangs in front of and a little beyond its sides, clear of a hob. The two halves of a pair meet, so that they hang on one rod. */
  const short = ({ item, size: [w, h], room }: Job, spot: Spot, low: number): { item: Listed; low: number; spot: Spot } => {
    const before = panes(spot, w).filter(({ sill }) => sill < low + h - 0.3), hem = Math.max(low, ...before.map(({ sill }) => sill - 0.05));
    const halves = jobs.flatMap((o) => { if (o.item === item || o.item.type !== item.type || o.room !== room) return []; const [u, v] = spot.from(o.item.at), gap = Math.abs(u) - (w + o.size[0]) / 2; return Math.abs(v) < 0.1 && gap > 0 && gap < PAIR ? [Math.sign(u) * (w + gap) / 2] : []; });
    let left = Math.min(-w / 2, ...halves), right = Math.max(w / 2, ...halves);
    if (before.length) { left = Math.max(left, Math.min(...before.map(({ u, wide }) => u - wide / 2 - BEYOND))); right = Math.min(right, Math.max(...before.map(({ u, wide }) => u + wide / 2 + BEYOND))); }
    if (hem < room.floor + EYES) for (const { type, room: own, box: { min, max } } of s.standing) if (type === 'range' && own === room && Math.abs(spot.from([(min[0] + max[0]) / 2, (min[2] + max[2]) / 2])[1]) < 0.6) {
      const [from, to] = [spot.from([min[0], min[2]])[0], spot.from([max[0], max[2]])[0]].sort((p, q) => p - q) as [number, number];
      if (from < right && to > left) { if (from + to > left + right) right = Math.min(right, from - FLAME); else left = Math.max(left, to + FLAME); } else if (from >= right) right = Math.min(right, from - FLAME); else left = Math.max(left, to + FLAME);
    }
    if (right - left < 0.3) { left = -w / 2; right = w / 2; }
    return { item: { ...item, w: right - left, h: low + h - hem, y: hem - room.level.floor }, low: hem, spot: spot.moved((left + right) / 2, 0) };
  };
  for (const j of [...jobs].sort((p, q) => first(q) - first(p))) {
    const { room, item, size: [w, h] } = j, spot = meant(j), low = lower(j, spot), wall = s.backing(room, spot, w, low, low + h);
    // Where a designer has fitted something in, before a window or on a chimney breast, it stays.
    if (item.kept === true) { s.put(room, item, spot, low, j.seed, undefined, true); continue; }
    if (item.type === 'curtains') {
      const back = rodWall(s, room, spot, w, low, h), pair = drawn(j, spot, back, low), wide = pair.item.w ?? w;
      drapes.push(pair.spot.moved(0, 0.1 - back).box(wide + 0.08, 0.2, pair.low, low + h));
      place(j, pair.item, pair.spot, back, pair.low);
      continue;
    }
    // Shutters inside run on their rail before the window they shut, and stay there.
    if (item.type === 'van-shutters') { place(j, item, spot, wall && wall.covered > 2 ? wall.back : 0, low); continue; }
    if (FIXED.has(item.type)) {
      const cloth = item.type === 'cafe-curtain' ? short(j, spot, low) : null, back = wall && wall.covered > 2 ? wall.back : 0, own = cloth ?? fitted(j, spot, low, back), whole = own.spot === spot ? wall : s.backing(room, own.spot, own.item.w ?? w, low, low + h);
      place(j, item.type === 'upper-cabinets' && whole && whole.covered < 9 ? { ...own.item, open: true } : own.item, own.spot, back, cloth?.low ?? low);
      continue;
    }
    if (wall && asListed(j, spot, low, wall) === 0) place(j, item, spot, wall.back, low); else late.push({ j, start: spot, low, wall });
  }
  for (const { j, start, low: wanted, wall: behind } of late) {
    const { room, item, size: [w, h, d] } = j, { x, z, w: long, d: deep } = room.bounds, middle = BY_MIDDLE.has(item.type), clock = item.type.endsWith('-clock'), [around, whole] = clock ? [0.09, 0.96] : middle ? [0.05, 0.96] : [0.012, 0.88];
    const high = (k: number): number => (middle ? h * k : h);
    /** Whether a piece of wall is whole and free, for a picture a hand's breadth around too. */
    const fits = (spot: Spot, k: number, rise: number): { back: number; low: number; more: number } | null => {
      const low = lower({ ...j, size: [w * k, high(k), d] }, spot, rise), wall = s.backing(room, spot, w * k + around * 3, low - around, low + high(k) + around, { whole });
      return !wall || wall.covered < 9 || wall.whole < whole || wall.rail >= PROUD || Math.abs(wall.back) > 0.4 || hidden(j, spot, wall.back, w * k, low, high(k), d, around * 0.8) ? null : { back: faceOf(wall, item.type)!, low, more: against(j, spot, wall, w * k, low, high(k)) + (rise ? Math.max(0, low + high(k) / 2 - room.floor - HIGHEST) * 4 : 0) };
    };
    const tries: { spot: Spot; k: number; rise: number; cost: number }[] = [], sizes = middle && !clock ? [1, 0.75, 0.55] : RAILS.test(item.type) ? [1, 0.8, 0.6].filter((k) => k === 1 || w * k > SHORT) : [1];
    for (const k of sizes) {
      const smaller = (1 - k) * 3;
      for (let i = 0; i <= 24; i++) for (const u of i ? [i * 0.1, -i * 0.1] : [0]) if (Settler.inside(room, start.to(u, 0), 0.2)) tries.push({ spot: start.moved(u, 0), k, rise: 0, cost: Math.abs(u) + smaller });
      // Over a mantelpiece or a cupboard it hangs higher.
      if (middle) for (let rise = 0.04; rise < 0.9; rise += 0.04) tries.push({ spot: start, k, rise, cost: rise * 0.6 + smaller });
      for (const [side, length] of [[new Spot([x + long / 2, z], 0), long], [new Spot([x + long, z + deep / 2], 270), deep], [new Spot([x + long / 2, z + deep], 180), long], [new Spot([x, z + deep / 2], 90), deep]] as const) for (let u = -length / 2 + w * k / 2 + 0.1; u <= length / 2 - w * k / 2 - 0.1; u += 0.15) { const spot = side.moved(u, 0.07); tries.push({ spot, k, rise: 0, cost: Math.hypot(...start.from(spot.at)) * 0.6 + 0.8 + smaller }); }
    }
    let least = asListed(j, start, wanted, behind), best: { spot: Spot; k: number; back: number; low: number } | null = null;
    for (const { spot, k, rise, cost } of tries.sort((p, q) => p.cost - q.cost)) {
      if (cost >= least) break;
      const found = fits(spot, k, rise);
      if (found && cost + found.more < least) { least = cost + found.more; best = { spot, k, ...found }; }
    }
    const upright = middle && least >= SHELVES ? s.upright(room, start, w, wanted, wanted + h) : null;
    // A picture that only fills a wall stays away where nothing but shelves is free.
    if (middle && !upright && (item.dk || String(item.src ?? '').startsWith('art@')) && least >= SHELVES && s.shelved(room, best?.spot ?? start, w)) continue;
    if (upright) { place(j, item, start.moved(upright.along, 0), upright.back, wanted); continue; }
    if (best) { const { spot, k, back, low } = best; place(j, k === 1 ? item : { ...item, w: w * k, h: high(k), r: undefined }, spot, faceOf(s.backing(room, spot, w * k, low, low + high(k)), item.type) ?? back, low); continue; }
    if (behind && behind.covered > 3) place(j, item, start, faceOf(behind, item.type)!, wanted); else s.house.problem(`furniture: no wall for the ${item.type} of ${room.name}`);
  }
}

/** Metres that something hanging from the ceiling goes aside at most for what stands there up to its height. */
const ASIDE = 0.7;
/** Hangs something from the ceiling, a plant a little aside where something tall already reaches up into it. */
export function hangFree(s: Settler, room: HouseRoom, item: Listed, seed: string): void {
  const put = (at: Spot): Standing | null => s.put(room, item, at, room.level.floor, seed, s.lidOver(room, at.at, room.floor + 1.7) ?? room.ceiling), listed = new Spot(item.at, item.rot ?? 0), first = put(listed);
  if (!first || !room.indoor || !(item.type in greenery)) return;
  const { min, max } = first.box, reach = { min: [min[0], min[1], min[2]] as Vec3, max: [max[0], Math.min(max[1], min[1] + 0.9), max[2]] as Vec3 }, tall = s.standing.filter((o) => o !== first && o.room.level === room.level && o.box.max[1] > min[1] + 0.05 && o.box.max[1] - o.box.min[1] > 1.1 && (PIECES[o.type]?.mount ?? 'floor') === 'floor'), hits = (dx: number, dz: number, air: number): boolean => tall.some((o) => meet({ min: [reach.min[0] + dx - air, reach.min[1], reach.min[2] + dz - air], max: [reach.max[0] + dx + air, reach.max[1], reach.max[2] + dz + air] }, o.box));
  if (!hits(0, 0, -0.02)) return;
  for (let r = 0.1; r <= ASIDE; r += 0.1) for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, dx = Math.cos(a) * r, dz = Math.sin(a) * r, at = new Spot([listed.at[0] + dx, listed.at[1] + dz], listed.turn);
    if (hits(dx, dz, 0.12) || !Settler.inside(room, at.at, 0.3) || Math.max(...s.pressed(room, at, max[0] - min[0], max[2] - min[2], min[1] + 0.05, min[1] + 0.6)) > -0.02) continue;
    s.remove(first); put(at); return;
  }
}
