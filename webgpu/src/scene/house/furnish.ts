import type { PieceDef } from '../furniture/kit';
import { joinKitchens, TOPPED } from '../furniture/parts/b/fitted';
import { FILMS } from '../furniture/parts/c/films';
import { clearOfHeads, drapeOf, hang, hangFree } from '../furniture/parts/c/hanging';
import { placeHero, type HeroPlace } from '../furniture/parts/c/hero';
import { dress } from '../furniture/parts/c/laying';
import { meet, Settler, Spot, sizeOf, type Job, type Listed } from '../furniture/parts/c/settle';
import { layRugs } from '../furniture/parts/c/rugs';
import { lift, rest, stand, trade, wanted } from '../furniture/parts/c/standing';
import { wire } from '../furniture/parts/c/wiring';
import { BASIN, mirrors } from '../furniture/parts/c/usable';
import { RISES } from '../furniture/parts/o/desks';
import { PIECES } from '../furniture/registry';
import { onFronts, stage } from '../furniture/staging';
import { SKETCHES } from '../prints/names';
import { contains, type House, type HouseRoom } from './context';
import { propped } from './fixtures';

/** What the Core's own desk brings along, so that a room listing it again at the same place does not get two. */
const DESK_SET: ReadonlySet<string> = new Set(['walnut-desk', 'task-chair', 'curved-monitor', 'chalk-tower', 'charcoal-tower', 'strix-mini', 'speakers']);
/** What tells of a meal. */
export const MEAL = /^(place-setting|candle-trio|candle-set|candelabra|centerpiece|water-set|wine-for-two|fruit-bowl)$/;
/** Framed pictures, and what they may show instead of what another in their room shows. */
const SHOWS = /^(wall-art|framed-print|canvas-art)$/, OTHERS = ['botanical-branch', 'contour-hills', 'sun-study', 'tidal-lines', 'stone-balance', 'colour-arches', 'paper-cut', 'woven-grid'];
/** What hangs beside a basin or a toilet, and what shows that there is one. */
const WASHING = /^(roll-holder|towel-ring-set|robe-hook)$/, PLUMBED = /toilet|vanity|basin|sink|shower|tub|bath/;
/** A lamp on a foot, and the width of a passage that it would stand in the way of. */
const ON_FOOT = /^(tripod-)?floor-lamp$/, PASSAGE = 1.6;
const NIGHTSTAND = /^(nightstand|nightstand-set|bedside-table|bedside-cabinet|drum-nightstand)$/;
/** The pictures a kind of piece can show. */
const PICTURES: Readonly<Record<string, readonly string[]>> = { 'tv-stand': Object.keys(FILMS), 'wall-tv': Object.keys(FILMS), easel: SKETCHES, whiteboard: ['week'] };
/** Height of the writing top of a child's desk, whose shelf stands higher. */
const DESKTOP = 0.6;

/** Places the home's Core and every object the house file lists: rugs, then what stands on floors, hangs on walls and from ceilings, then what stands on all that, what the home's stories bring along, and last a few small things where a top would be bare. */
export function furnish(house: House): void {
  const s = new Settler(house);
  for (const room of house.rooms) for (const item of (room.spec.items ?? []) as readonly unknown[] as readonly Listed[]) if (item.type === 'curtains') s.drapes.push(drapeOf(s, room, item, sizeOf(item, PIECES[item.type]!)));
  for (const { spec: { ceiling }, bounds, name, level } of house.rooms) if (ceiling?.kind === 'double') {
    const above = house.rooms.find((r) => r.level.index === level.index + 1 && (r.spec.items ?? []).some(({ type, at }) => (PIECES[type]?.mount ?? 'floor') === 'floor' && contains(bounds, at[0], at[1], -0.2)));
    if (above) house.problem(`${name} is two storeys high, so ${above.name} over it has no floor for its furniture; for a smaller opening give the storey above voids`);
  }
  const hero = placeHero(s), jobs: Job[] = [], outside = new Map<string, HouseRoom>();
  /** Where a thing really is: a palm or a lantern listed with a room but in front of the house is in the garden. A bay's curtains are not. */
  const around = (room: HouseRoom, { type, at, rot = 0 }: Listed, mount: PieceDef['mount']): HouseRoom => {
    const [x, z] = mount === 'wall' ? new Spot(at, rot).to(0, 0.3) : at;
    if (!room.indoor || type === 'curtains' || contains(room.bounds, x, z) || house.covers(room.level.id, x, z)) return room;
    const zone = house.yardAt(x, z), key = `${room.zone}|${zone}`, { bounds: b } = room, known = outside.get(key) ?? { ...room, zone, indoor: false, bounds: { x: b.x - 1, z: b.z - 1, w: b.w + 2, d: b.d + 2 } };
    outside.set(key, known);
    return known;
  };
  for (const room of house.rooms) (room.spec.items ?? []).forEach((raw, i) => {
    const listed = offFoot(room, raw as unknown as Listed), def = PIECES[listed.type];
    if (!def) { house.problem(`furniture: nothing builds "${listed.type}"`); return; }
    if (listed.picture !== undefined && !PICTURES[listed.type]?.includes(listed.picture)) house.problem(`furniture: "${listed.type}" shows no "${listed.picture}"`);
    if (hero?.surface === 'desk' && hero.room.level === room.level && DESK_SET.has(listed.type) && Math.hypot(...hero.spot.from(listed.at)) < 1.3) return;
    if (WASHING.test(listed.type) && listed.dk && /lobby|hall|cloak|entry|foyer/i.test(room.name) && !(room.spec.items ?? []).some((i) => PLUMBED.test(i.type))) return;
    // A round thing on a wall is as deep as its kind, not as wide.
    const flat = def.mount === 'wall' && listed.r !== undefined && listed.d === undefined ? { ...listed, d: def.size[2] } : listed, item = hero ? besideCore(flat, hero) : flat;
    // A room may name the look its lamps share; kitchen units get one worktop over their whole row.
    const lamp = room.spec.fixtures?.lamp, own = lamp && (item.type === 'floor-lamp' || item.type === 'table-lamp') ? { ...item, lamp } : TOPPED.test(item.type) ? { ...item, bare: true } : item.type === 'ceramic-bowl' ? planted(item) : item;
    jobs.push({ room: around(room, own, def.mount), item: own, def, size: sizeOf(own, def), seed: `${house.spec.id}:${room.spec.no ?? room.zone}:${item.dk ?? `${item.type}:${i}`}` });
  });
  // A table that serves as a desk holds nothing for a meal, whatever is listed on it.
  const desks = jobs.filter((j) => j.item.laid === false);
  for (const { room, item, size: [w, , d] } of desks) { const table = new Spot(item.at, item.rot ?? 0); for (let i = jobs.length - 1; i >= 0; i--) { const o = jobs[i]!, [u, v] = table.from(o.item.at); if (o.room === room && MEAL.test(o.item.type) && Math.abs(u) < w / 2 && Math.abs(v) < d / 2) jobs.splice(i, 1); } }
  // Of pictures that show the same in one room, only the first keeps its subject.
  for (const room of house.rooms) {
    const shown = new Set<unknown>();
    for (const j of jobs) if (j.room === room && SHOWS.test(j.item.type)) { const { artStyle = j.item.motif } = j.item; if (artStyle !== undefined && shown.has(artStyle)) { const next = OTHERS.find((o) => !shown.has(o)); if (next) j.item = { ...j.item, artStyle: next }; } shown.add(j.item.artStyle ?? j.item.motif); }
  }
  /** Whether a seat of a kind is listed at a desk. */
  const seated = (j: Job, seat: RegExp): boolean => jobs.some((o) => o.room === j.room && seat.test(o.item.type) && Math.hypot(o.item.at[0] - j.item.at[0], o.item.at[1] - j.item.at[1]) < 0.9);
  // A bed with shelves of its own has no nightstands beside them, nor what would stand on those.
  for (const bed of jobs.filter((j) => j.item.type === 'platform-bed')) {
    const at = new Spot(bed.item.at, bed.item.rot ?? 0), beside = jobs.filter((o) => o.room === bed.room && NIGHTSTAND.test(o.item.type) && Math.abs(at.from(o.item.at)[0]) < bed.size[0] / 2 + 0.95);
    for (let i = jobs.length - 1; i >= 0; i--) { const o = jobs[i]!; if (beside.includes(o) || (o.room === bed.room && o.def.mount === 'top' && beside.some((b) => Math.hypot(b.item.at[0] - o.item.at[0], b.item.at[1] - o.item.at[1]) < 0.32))) jobs.splice(i, 1); }
  }
  // A desk that rises is let down for whoever has a chair at it, with what stands on its shelf.
  for (const j of jobs) if (j.item.type === 'standing-desk' && !j.item.h && seated(j, /chair$/)) {
    const at = new Spot(j.item.at, j.item.rot ?? 0), [w, high, d] = j.size, low = RISES.sitting + RISES.shelf;
    j.item = { ...j.item, h: RISES.sitting }; j.size = [w, low, d];
    for (const o of jobs) { const [u, v] = at.from(o.item.at); if (o.room === j.room && typeof o.item.y === 'number' && Math.abs(o.item.y - high) < 0.05 && Math.abs(u) < w / 2 && Math.abs(v) < d / 2) o.item = { ...o.item, y: low }; }
  }
  // A child's desk with a seat listed before it leaves its own chair away.
  for (const j of jobs) if (j.item.type === 'kids-desk' && seated(j, /chair$|stool$/)) j.item = { ...j.item, seat: false };
  // A swivel stool is set to the height of the table it is drawn up to.
  for (const j of jobs) if (j.item.type === 'bar-stool' && !j.item.h) {
    const [table] = jobs.filter((o) => o.room === j.room && /(table|desk)$/.test(o.item.type)).map((o) => ({ top: o.item.type === 'kids-desk' ? DESKTOP : o.size[1], away: Math.hypot(o.item.at[0] - j.item.at[0], o.item.at[1] - j.item.at[1]) })).filter(({ away }) => away < 0.95).sort((p, q) => p.away - q.away), h = table && Math.max(0.36, Math.min(table.top, 1.1) - 0.29);
    if (h && h < 0.64) { j.item = { ...j.item, h }; j.size = [j.size[0], h + 0.21, j.size[2]]; }
  }
  // A mirror listed by a basin takes the place of the one it brings along.
  for (const j of jobs) if (BASIN.test(j.item.type) && jobs.some((o) => o.room === j.room && mirrors(new Spot(j.item.at, j.item.rot ?? 0), j.size, o.item))) j.item = { ...j.item, mirror: false };
  const on = (mount: PieceDef['mount']): Job[] => jobs.filter((j) => (j.def.mount ?? 'floor') === mount), floor = on('floor'), high: Job[] = [];
  layRugs(s, on('rug'));
  // Columns first, then the largest, so that what is small makes way.
  const weight = ({ item, size: [w, , d] }: Job): number => (item.type === 'column' ? 100 : w * d);
  trade(s, floor);
  for (const j of [...floor].sort((p, q) => weight(q) - weight(p))) if (!stand(s, j, floor)) high.push(j);
  joinKitchens(s);
  hang(s, on('wall'));
  for (const { room, item, seed } of on('ceiling')) hangFree(s, room, clearOfHeads(s, room, propped(house, room, item), on('top')), seed);
  for (const j of [...high, ...on('top')].sort((p, q) => wanted(p) - wanted(q))) if (j.def.mount === 'top') rest(s, j, floor); else lift(s, j, floor);
  onFronts(s, on('front'));
  stage(s);
  const left = new Set(jobs.filter((j) => j.item.laid !== undefined).map((j) => j.seed));
  // A worktop is laid out over its cupboards only now; it stays as bare as they are.
  for (const top of s.standing.filter((o) => o.type === 'worktop')) { const under = s.standing.filter((o) => o.room === top.room && /-run$/.test(o.type) && meet(o.box, top.box, -0.03)); if (under.length > 0 && under.every((o) => left.has(o.seed))) left.add(top.seed); }
  dress(s, left);
  wire(s);
}

/** In a narrow passage a lamp hangs on the wall that it would stand before. */
const offFoot = (room: HouseRoom, item: Listed): Listed => (room.indoor && ON_FOOT.test(item.type) && item.dk && Math.min(room.bounds.w, room.bounds.d) <= PASSAGE ? { type: 'wall-sconce', at: new Spot(item.at, item.rot ?? 0).to(0, -0.26), rot: item.rot ?? 0, y: 1.6, dk: item.dk } : item);

/** A bowl that is listed on the floor, or too large for a table, holds plants. */
const planted = (item: Listed): Listed => { const r = item.r ?? (item.w ?? 0.32) / 2; return r > 0.22 || (item.y ?? 1) < 0.1 ? { ...item, planted: true, h: Math.min(0.17, r * 0.6) + r * 0.55 } : item; };

/** Clears the Core's own place: a cupboard over its desk is no deeper than the back half, and on a writing desk the lamp and the books keep to the left. */
function besideCore(item: Listed, { surface, base }: HeroPlace): Listed {
  if (!base) return item;
  const spot = base.listed, [u, v] = spot.from(item.at);
  if (item.type === 'upper-cabinets' && surface === 'desk' && Math.abs(u) < 0.05 && v > -0.5 && v < -0.3) return { ...item, d: Math.min(item.d ?? 0.35, -v - 0.16) };
  if (surface !== 'writing-desk' || Math.abs(u) > base.size[0] / 2 || Math.abs(v) > base.size[2] / 2) return item;
  return item.type === 'desk-lamp' ? { ...item, at: spot.to(-base.size[0] / 2 + 0.16, -0.06), rot: spot.turn + 18 } : item.type === 'book-stack' ? { ...item, at: spot.to(-0.12, -0.09) } : item;
}
