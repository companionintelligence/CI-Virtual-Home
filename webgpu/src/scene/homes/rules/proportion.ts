import { roofsOf, within } from '../../house/roofs/model';
import { underRoof } from '../../house/roofs/placed';
import { askedFor } from './life';
import { bedrooms, has, isBath, isMain, sleepers, things } from './ask';
import { other, type Place, type Room } from './place';
import { m, m2, percent, size, several, type Rule } from './rule';
import { IS } from './things';

/** Whether a room runs on into another over most of its long side, so that its own shape is not what one feels. */
const runsOn = (r: Room): boolean => r.links.some((l) => l.kind === 'open' && l.rooms[1] && l.w > r.long * 0.55 && (Math.abs(l.at[0] - r.rect.x) < 0.3 || Math.abs(l.at[0] - r.rect.x - r.rect.w) < 0.3) === r.rect.d > r.rect.w);
/** What a room of its kind measures at most, before it feels like a hall. */
const LARGEST: Readonly<Partial<Record<Room['use'], number>>> = { bed: 24, bath: 11, kitchen: 30, dining: 26, living: 52, laundry: 13, work: 30, closet: 10, entry: 18 };
/** A room open to the roof or over two storeys carries more floor than a low one. */
const tall = (place: Place, r: Room): boolean => { const room = place.house?.rooms.find((h) => h.zone === r.id); return ['vault', 'double'].includes(room?.spec.ceiling?.kind ?? '') || r.high > 3.6; };
/** Share of a room's floor over which one can stand upright. */
function upright(place: Place, r: Room): number {
  const { house } = place, room = house?.rooms.find((h) => h.zone === r.id);
  if (!house || !room || !underRoof(room)) return 1;
  const roofs = roofsOf(house).filter((f) => f.type !== 'glass' && f.plate > r.floor - 0.5);
  let free = 0, all = 0;
  for (let i = 0.5; i < 8; i++) for (let j = 0.5; j < 8; j++) { const x = r.rect.x + r.rect.w * i / 8, z = r.rect.z + r.rect.d * j / 8, over = roofs.filter((f) => within(f.over, x, z)).map((f) => f.under(x, z)); all++; if (over.length === 0 || Math.min(...over) - r.floor >= 1.95) free++; }
  return free / all;
}

export const PROPORTION: readonly Rule[] = [
  {
    id: 'narrow', heading: 'proportion', why: 'Furniture stands on both sides, and one squeezes past.', hint: 'Widen it by moving a wall, or give the width of a closet or hall beside it to the room.',
    look(place, say) {
      const who = sleepers(place);
      for (const r of place.rooms) {
        if (r.niche || runsOn(r) || /booth|nook/i.test(r.name)) continue;
        const beds = bedrooms(place).includes(r), two = beds && things(r, IS.bed).some((t) => t.w >= 1.35) && ([...who].filter(([, o]) => o === r).length > 1 || !place.people.known), w = r.wide;
        const least = beds ? (two ? 3.05 : 2.65) : r.use === 'living' && r.area > 8 ? 3.3 : r.use === 'dining' ? 2.8 : r.use === 'kitchen' ? 2.2 : r.use === 'work' ? 2.2 : has(r, IS.wash) ? 1.5 : has(r, IS.toilet) ? 0.85 : 0;
        if (w < least - 0.06) say('should', r.name, `${size(r.rect)}: ${m(w)} is too narrow${two ? ' for two' : ''}, ${m(least, 2)} is the least`);
      }
    },
  },
  {
    id: 'long', heading: 'proportion', why: 'A room more than 1.8 times as long as wide falls into pieces or feels like a corridor.', hint: 'Divide it by use with a step, a shelf or a change of height, or cut it shorter.',
    look(place, say) {
      for (const r of place.rooms) if ((isMain(r) || isBath(r)) && r.area > 5 && !runsOn(r)) { const k = r.long / r.wide; if (k > 2.05) say('should', r.name, `${size(r.rect)}: ${k.toFixed(1)} times as long as wide`); else if (k > 1.85) say('taste', r.name, `${size(r.rect)}: ${k.toFixed(1)} times as long as wide`); }
    },
  },
  {
    id: 'small', heading: 'proportion', why: 'What the room is for does not fit in with space to move.', hint: 'Take floor from a hall or from a room that has more than it needs.',
    look(place, say) {
      const who = sleepers(place), n = place.people.known ? Math.max(place.people.persons.length, 1) : 3;
      for (const r of place.rooms) {
        if (r.niche) continue;
        const open = r.links.some((l) => l.kind === 'open' && l.w > 2), users = [...who].filter(([, o]) => o === r).length, beds = bedrooms(place).includes(r);
        const least = beds ? (users > 1 ? 12 : 8.5) : r.use === 'living' && !place.office && !open && !place.rooms.some((o) => o !== r && o.use === 'living' && o.area > r.area) ? 9 + n * 2.2 : r.use === 'kitchen' && !open && !r.uses.has('dining') && !place.office ? 5 + n * 0.8 : r.uses.has('dining') && r.uses.has('kitchen') && !open && !place.office ? 9 + n * 1.5 : isBath(r) && has(r, IS.wash) ? 3.4 : isBath(r) ? 1.2 : r.use === 'work' && !place.office ? 6 : 0;
        if (r.area < least * 0.97) say('should', r.name, `${m2(r.area)}${users > 1 ? ` for ${users} people` : ''}, where ${m2(least)} is the least`);
      }
    },
  },
  {
    id: 'large', heading: 'proportion', why: 'Things stand along the walls and nobody knows where to be.', hint: 'Give the rest to a room that lacks it, or divide the room.', only: 'home',
    look(place, say) { for (const r of place.rooms) { const most = Math.max(askedFor(place, r) * 1.2, (LARGEST[r.use] ?? Infinity) * (r.uses.size > 2 && !isBath(r) ? 1.7 : r.uses.has('kitchen') && r.uses.has('dining') ? 1.4 : 1) * (tall(place, r) ? 1.35 : 1)); if (!r.niche && r.area > most * 1.05) say('should', r.name, `${size(r.rect)}, ${m2(r.area)}: ${r.use === 'bath' ? 'a bath as large as a bedroom' : r.use === 'laundry' ? 'a laundry as large as a bedroom' : `more than a ${r.use === 'bed' ? 'bedroom' : r.use === 'living' ? 'living room' : r.use === 'work' ? 'study' : r.use === 'closet' ? 'closet' : r.use === 'entry' ? 'hall' : r.use} fills with life`}`, { heavy: r.area > most * 1.5 ? 1.3 : 1 }); } },
  },
  {
    id: 'open-floor', heading: 'proportion', why: 'Without walls nothing is a room: no quiet corner, no wall to lean a sofa on, and every sound is heard everywhere.', hint: 'Close one side of the living room, or part the floor with a chimney, shelves or a step.', only: 'home',
    look(place, say) {
      const seen = new Set<Room>();
      for (const r of place.rooms) {
        if (seen.has(r)) continue;
        const all = new Set([r]), queue = [r];
        for (let q = queue.shift(); q; q = queue.shift()) for (const l of q.links) { const o = other(l, q); if (o && l.kind === 'open' && l.w > 2.4 && !all.has(o)) { all.add(o); queue.push(o); } }
        for (const q of all) seen.add(q);
        const list = [...all].filter((q) => !q.niche), total = list.reduce((n, q) => n + q.area, 0);
        if (list.length > 3 && total > 68) say('should', [...list].sort((p, q) => q.area - p.area)[0]!.name, `${several(list.length, 'room')} are one open floor of ${m2(total)} (${list.map((q) => q.name).join(', ')})`, { heavy: 0.9 });
      }
    },
  },
  {
    id: 'order', heading: 'proportion', why: 'The size of the rooms should say what matters in this home.', hint: 'Let the room where all meet be the largest, and no bath larger than a room somebody sleeps in.', only: 'home',
    look(place, say) {
      const who = new Set(sleepers(place).values()), slept = bedrooms(place).filter((r) => who.has(r)).sort((p, q) => p.area - q.area), small = slept[0], baths = place.rooms.filter((r) => isBath(r) && !r.uses.has('bed')).sort((p, q) => q.area - p.area)[0], living = place.rooms.filter((r) => r.uses.has('living') || r.uses.has('dining')).sort((p, q) => q.area - p.area)[0], bed = [...slept].reverse()[0], garage = place.rooms.filter((r) => r.uses.has('garage')).sort((p, q) => q.area - p.area)[0];
      if (small && baths && baths.area > small.area * 1.08 && baths.area > 7) say('should', baths.name, `${m2(baths.area)}, larger than the ${small.name} with ${m2(small.area)}`);
      if (living && bed && bed.area > living.area * 1.02 && !living.links.some((l) => l.kind === 'open')) say('should', bed.name, `${m2(bed.area)}, larger than the ${living.name} with ${m2(living.area)}`);
      const all = place.rooms.filter((r) => ['living', 'kitchen', 'dining'].includes(r.use)), cook = place.rooms.filter((r) => r.use === 'kitchen').sort((p, q) => q.area - p.area)[0], serving = place.rooms.filter((r) => ['laundry', 'store', 'closet', 'hall'].includes(r.use) && !r.niche).sort((p, q) => q.area - p.area)[0];
      if (cook && serving && serving.area > cook.area && cook.area < 22 && !cook.links.some((l) => l.kind === 'open' && l.w > 2)) say('should', cook.name, `${m2(cook.area)}, smaller than the ${serving.name} with ${m2(serving.area)}`, { heavy: 0.8 });
      if (garage && living && garage.area > Math.max(...all.map((r) => r.area)) * 1.05) say('taste', garage.name, `${m2(garage.area)}, the largest room of the house`);
    },
  },
  {
    id: 'headroom', heading: 'proportion', why: 'Under 1.9 m one stoops; the floor counts, but nobody uses it.', hint: 'Raise the knee wall or the pitch, put the bed and the bath where the roof is high, or leave the low part to storage.',
    look(place, say) {
      for (const r of place.rooms) {
        if (r.niche || r.use === 'store' || r.use === 'closet') continue;
        if (r.high < 2.25) { say(r.high < 2 ? 'must' : 'should', r.name, `${m(r.high)} high`); continue; }
        const share = upright(place, r);
        if (share < 0.45) say('should', r.name, `one stands upright on ${percent(share)} of the floor under the roof`, { heavy: share < 0.3 ? 1.4 : 1 }); else if (share < 0.6) say('taste', r.name, `one stands upright on ${percent(share)} of the floor under the roof`);
      }
    },
  },
  {
    id: 'surprise', heading: 'proportion', why: 'A home where every room has the same height is walked through once and forgotten.', hint: 'Open one room to the roof or over two storeys, sink a floor by two steps, or lower one ceiling over a seat.',
    look(place, say) {
      const { house } = place;
      if (!house || place.area < 45) return;
      const rooms = house.rooms.filter((r) => r.indoor && place.rooms.some((o) => o.id === r.zone)), special = rooms.filter((r) => ['vault', 'double', 'glass'].includes(r.spec.ceiling?.kind ?? '') || r.spec.floorOffset || r.level.spec.knee !== undefined), heights = new Set(rooms.map((r) => Math.round((r.ceiling - r.floor) * 5)));
      if (special.length === 0 && heights.size < 2) say('should', 'Whole home', `all ${several(rooms.length, 'room')} have the same flat ceiling, ${m(Math.max(...rooms.map((r) => r.ceiling - r.floor)))} high`, { heavy: 0.8 });
      const small = place.rooms.filter((r) => isMain(r) && r.area < 12), main = place.rooms.filter(isMain);
      if (main.length > 4 && small.length === 0) say('taste', 'Whole home', `no small room among ${several(main.length, 'main room')}: nowhere to withdraw`);
    },
  },
];
