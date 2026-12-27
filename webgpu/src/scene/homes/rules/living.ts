import { theFloor } from '../../../ui/words';
import type { Vec3 } from '../../geometry/MeshBuilder';
import { apart, baths, beds, bedrooms, between, capacity, doorstep, gap, has, inside, isHall, neighbors, shuts, sleepers, spot, things, toilets, workplace } from './ask';
import { names, type Person } from './people';
import { boxOf, lengthOf, other, reached, sum, type Place, type Room, type Thing } from './place';
import { m, m2, several, type Rule } from './rule';
import { IS, placesAt } from './things';

const storeyName = (place: Place, level: number): string => place.storeys.find((s) => s.level === level)?.name || `Storey ${level + 1}`;
const kitchens = (place: Place): Room[] => place.rooms.filter((r) => r.use === 'kitchen' || (r.uses.has('kitchen') && has(r, IS.sink)));
/** The kitchen the household cooks in: the one with most in it. */
export const kitchenOf = (place: Place): Room | null => [...kitchens(place)].sort((p, q) => things(q, IS.counter).length + things(q, IS.cooker).length * 3 - things(p, IS.counter).length - things(p, IS.cooker).length * 3)[0] ?? null;
/** The tables one eats at, the one with most places first. */
export const tables = (place: Place): { table: Thing; seats: number }[] => place.things.filter((t) => IS.dining.test(t.type) && !t.room!.uses.has('work')).map((table) => ({ table, seats: chairsAt(table) })).sort((p, q) => q.seats - p.seats);
const chairsAt = (table: Thing): number => (table.type === 'dining-set' ? 4 : Math.min(placesAt(table.type, table.w, table.d) + 1, table.room!.things.filter((c) => IS.chair.test(c.type) && gap(table, c) < 0.75).reduce((n, c) => n + (/bench/.test(c.type) ? Math.max(1, Math.floor(c.w / 0.55)) : 1), 0)));
/** Metres of worktop: counters, islands and sinks along their fronts. */
export const worktop = (room: Room): number => sum(room.things.filter((t) => /^(counter-run|corner-run|sink-run|kitchen-island|breakfast-bar)$/.test(t.type)).map((t) => Math.max(t.w, t.d) * (t.type === 'sink-run' ? 0.6 : 1)));
const people = (place: Place): number => (place.people.known ? place.people.persons.length : 0);

export const LIVING: readonly Rule[] = [
  {
    id: 'toilets', heading: 'plan', why: 'Nobody can stay on a floor, or in a building, for a day without one.', hint: 'A toilet of 0.9 x 1.5 m with a basin, off a hall, over or beside another wet room.',
    look(place, say) {
      const all = toilets(place);
      if (all.length === 0) { say('must', place.office ? 'Whole building' : 'Whole home', `no toilet${place.people.staff > 0 ? ` for ${place.people.staff} people and their visitors` : ''}`, { heavy: 2 }); return; }
      if (place.office) { if (place.people.staff > 15 && all.length < 2) say('should', all[0]!.name, `one toilet for ${place.people.staff} people`); return; }
      for (const s of place.storeys) {
        const here = place.rooms.filter((r) => r.level === s.level && !r.niche), stay = here.filter((r) => ['living', 'kitchen', 'dining', 'bed', 'work', 'play'].includes(r.use));
        if (stay.length > 0 && sum(stay.map((r) => r.area)) > 14 && !here.some((r) => has(r, IS.toilet)) && place.storeys.length > 1) say('should', storeyName(place, s.level), `no toilet on this floor, where the ${stay.slice(0, 3).map((r) => r.name).join(', the ')} ${stay.length > 1 ? 'are' : 'is'}`, { heavy: stay.some((r) => r.uses.has('bed')) || stay.length > 2 ? 1.3 : 0.9 });
      }
    },
  },
  {
    id: 'baths', heading: 'plan', why: 'Mornings are when a household meets its bathroom.', hint: 'A bath on each floor with bedrooms, entered from the hall, and a second one from five people on.', only: 'home',
    look(place, say) {
      const all = baths(place), n = people(place), rooms = bedrooms(place), who = sleepers(place);
      if (all.length === 0) { say('must', 'Whole home', 'no shower and no bath', { heavy: 1.6 }); return; }
      if (n > 4 && all.length < Math.ceil(n / 4)) say('should', all[0]!.name, `one shower or bath for ${n} people`);
      let blocked = false;
      // Everybody but its owners walks past a bed to wash.
      for (const bed of rooms) {
        const others = rooms.filter((r) => r !== bed && ([...who.values()].includes(r) || !place.people.known)), free = reached(place, [place.entry ?? bed], new Set([bed]));
        if (others.length > 0 && !all.some((r) => free.has(r))) { blocked = true; say('must', all[0]!.name, `the only ${all.length > 1 ? 'baths are' : 'bath is'} reached through the ${bed.name}: whoever sleeps in the ${others.map((r) => r.name).join(' or the ')} walks past that bed`, { heavy: 1.5 }); }
        else { const here = all.filter((r) => r.level === bed.level), same = others.filter((r) => r.level === bed.level); if (same.length > 0 && here.length > 0 && !here.some((r) => free.has(r))) say('should', here[0]!.name, `the only bath on this floor lies behind the ${bed.name}; the ${same.map((r) => r.name).join(' and the ')} ${same.length > 1 ? 'have' : 'has'} none`, { heavy: 1.3 }); }
      }
      if (blocked) return;
      for (const level of new Set(rooms.map((r) => r.level))) if (!all.some((r) => r.level === level)) say('should', storeyName(place, level), `the ${rooms.filter((r) => r.level === level).map((r) => r.name).join(' and the ')} ${rooms.filter((r) => r.level === level).length > 1 ? 'have' : 'has'} no bath on the same floor`, { heavy: 1.2 });
    },
  },
  {
    id: 'beds', heading: 'plan', why: 'Somebody of this household has nowhere to sleep.', hint: 'Count the persons in the casting and give each a bed in a room with a door and a window.', only: 'home',
    look(place, say) {
      if (!place.people.known) { if (beds(place).length === 0) say('must', 'Whole home', 'no bed', { heavy: 1.6 }); return; }
      const who = sleepers(place), lost = [...who].filter(([, r]) => !r).map(([p]) => p), n = people(place), places = sum(bedrooms(place).map((r) => capacity(r) + things(r, IS.crib).length)), used = new Map<Room, Person[]>();
      if (lost.length > 0) say('must', 'Bedrooms', `${several(places, 'place')} to sleep for ${n} people${lost.length > 0 ? `: ${names(lost)} ${lost.length > 1 ? 'have' : 'has'} no bed` : ''}`, { heavy: 1.8 });
      for (const [p, r] of who) if (r) used.set(r, [...used.get(r) ?? [], p]);
      for (const [r, list] of used) {
        const real = things(r, IS.bed), room = capacity(r), pair = place.people.couple.filter((p) => list.includes(p)), widest = Math.max(0, ...real.map((t) => t.w));
        if (real.length === 0) { say('must', r.name, `${names(list)} should sleep here, and there is no bed`, { heavy: 1.2 }); continue; }
        if (pair.length === 2 && widest < 1.38) say('should', r.name, `${names(pair)} share a bed ${m(widest)} wide`, { hint: 'A bed for two is 1.6 to 1.8 m wide.', heavy: 1.2 });
        const grown = list.filter((p) => p.stage !== 'baby'), bigger = grown.filter((p) => !pair.includes(p));
        if (room > 0 && bigger.length > 0 && places >= n && lost.length === 0 && grown.length > room) say('should', r.name, `${several(room, 'place')} to sleep for ${names(grown)}`);
        const tall = list.filter((p) => p.stage === 'teen' || p.stage === 'adult' || (p.age ?? 0) >= 6);
        if (tall.length > 0 && real.every((t) => IS.crib.test(t.type))) say('must', r.name, `${names(tall)}${tall[0]!.age ? `, ${tall[0]!.age},` : ''} would sleep in a ${real[0]!.type.replace(/-/g, ' ')} of ${m(real[0]!.d)}`);
        else if (tall.some((p) => (p.age ?? 20) > 9) && real.every((t) => IS.crib.test(t.type) || t.type === 'house-bed')) say('should', r.name, `${names(tall)}, ${tall.map((p) => p.age).join(' and ')}, would sleep in a small child's ${real[0]!.type.replace(/-/g, ' ')}`);
        if (list.length > 1 && pair.length === 0 && list.some((p) => p.stage === 'teen') && new Set(list.map((p) => p.age)).size > 1 && Math.max(...list.map((p) => p.age ?? 0)) - Math.min(...list.map((p) => p.age ?? 0)) > 5) say('should', r.name, `${names(list)} share one room, ${Math.max(...list.map((p) => p.age ?? 0)) - Math.min(...list.map((p) => p.age ?? 0))} years apart`);
      }
    },
  },
  {
    id: 'spare-rooms', heading: 'plan', why: 'Rooms that nobody uses cost as much as those that are missing.', hint: 'Give the room to somebody, turn it into a place for work or a craft, or build a smaller house.', only: 'home',
    look(place, say) {
      if (!place.people.known) return;
      const who = new Set(sleepers(place).values()), idle = bedrooms(place).filter((r) => !who.has(r) && !/guest/i.test(r.name)), guest = bedrooms(place).filter((r) => !who.has(r) && /guest/i.test(r.name)), n = people(place);
      if (idle.length > 0) say('should', idle[0]!.name, `${several(idle.length, 'bedroom')} without anybody to sleep there (${idle.map((r) => r.name).join(', ')}), for a household of ${n}`, { heavy: 0.8 + idle.length * 0.3 });
      else if (guest.length > 1) say('should', guest[0]!.name, `${guest.length} guest rooms for a household of ${n}`);
      // A garage is no floor that somebody lives on; and what the life of the household lists, it needs.
      const lived = place.area - sum(place.rooms.filter((r) => r.use === 'garage').map((r) => r.area)), most = Math.max(sum(place.people.wants.map((w) => w.m2)) * 1.3, n <= 1 ? 105 : n === 2 ? 130 : n === 3 ? 165 : n === 4 ? 200 : 170 + (n - 4) * 45);
      if (lived > most * 1.12) say('should', 'Whole home', `${m2(lived)} for ${several(n, 'person', 'people')}: ${m2(lived / Math.max(1, n))} each, where ${m2(most)} in all would be generous`, { heavy: lived > most * 1.6 ? 1.6 : 1, hint: 'Leave out what no person of the household asked for.' });
      const least = n <= 1 ? 32 : 24 + n * 15;
      if (place.area < least) say('should', 'Whole home', `${m2(place.area)} for ${several(n, 'person', 'people')}`);
      const twice = (use: Room['use'], what: string, max: number): void => { const list = place.rooms.filter((r) => r.use === use && !r.niche && r.area > 9 && !/library|garden|sun|music|snug|nook/i.test(r.name)); if (list.length > max) say('should', list[list.length - 1]!.name, `${list.length} ${what} (${list.map((r) => r.name).join(', ')})`, { hint: 'One good one is better; give the others a purpose of their own.' }); };
      twice('living', 'rooms to sit in', n > 3 ? 2 : 1); twice('dining', 'dining rooms', 1); twice('kitchen', 'kitchens', 1);
    },
  },
  {
    id: 'climbing', heading: 'plan', why: 'With bad knees, a broken leg or at eighty a stair shuts off half the house.', hint: 'A bedroom and a shower on the entrance floor.', only: 'home',
    look(place, say) {
      const who = sleepers(place), base = place.entry?.level;
      if (base === undefined) return;
      const old = [...who].filter(([p, r]) => p.level && r && r.level !== base), wash = baths(place).some((r) => r.level === base);
      if (old.length > 0) say('should', old[0]![1]!.name, `${names(old.map(([p]) => p))}, ${old.map(([p]) => p.age).join(' and ')}, ${old.length > 1 ? 'climb' : 'climbs'} ${several(Math.abs(old[0]![1]!.level - base), 'stair')} to bed`, { heavy: 1.4 });
      else if (!wash && [...who].some(([p]) => p.level)) say('should', storeyName(place, base), `no shower on the floor where ${names([...who].filter(([p]) => p.level).map(([p]) => p))} lives`);
    },
  },
  {
    id: 'near-parents', heading: 'plan', why: 'A small child calls at night, and somebody has to come.', hint: 'Put the room of a child under six on the same floor as the parents, one or two doors away.', only: 'home',
    look(place, say) {
      const who = sleepers(place), small = [...who].filter(([p, r]) => (p.stage === 'baby' || (p.stage === 'child' && (p.age ?? 9) < 7)) && r), grown = [...who].filter(([p, r]) => p.stage === 'adult' && (p.age ?? 40) < 62 && r).map(([, r]) => r!);
      for (const [p, r] of small) if (grown.length > 0 && !grown.some((g) => g.level === r!.level)) say('should', r!.name, `${p.name}, ${p.age ?? 'small'}, sleeps on another floor than the parents`, { heavy: 1.2 });
    },
  },
  {
    id: 'wardrobe', heading: 'plan', why: 'Clothes need 0.6 m of rail and 0.6 m of depth for each person.', hint: 'A wardrobe or a closet in each bedroom, 1.2 m wide for one, 2 m for two.', only: 'home',
    look(place, say) {
      const lack = bedrooms(place).filter((r) => !has(r, IS.hanging) && !has(r, IS.drawers) && !neighbors(r).some((n) => n.use === 'closet' || has(n, IS.hanging)) && !place.house?.spec.features?.some((f) => f.type === 'builtin' && /ward|closet/i.test(JSON.stringify(f)))), thin = bedrooms(place).filter((r) => !lack.includes(r) && !has(r, IS.hanging) && !neighbors(r).some((n) => n.use === 'closet' || has(n, IS.hanging)));
      // The hillside home builds its kitchen in, and its plan does not list it.
      if (!place.house && lack.length === 3) return;
      if (lack.length > 0) say('should', lack[0]!.name, `nowhere to hang or lay clothes${lack.length > 1 ? `, nor in the ${lack.slice(1).map((r) => r.name).join(' and the ')}` : ''}`, { heavy: 0.8 + 0.2 * lack.length });
      else if (thin.length > 1) say('taste', thin[0]!.name, `drawers but no wardrobe in ${several(thin.length, 'bedroom')} (${thin.map((r) => r.name).join(', ')})`);
    },
  },
  {
    id: 'school-desk', heading: 'plan', why: 'Homework is done every day, and rarely at the kitchen table by choice.', hint: 'A desk 1 m wide beside a window in the room of each child who goes to school.', only: 'home',
    look(place, say) {
      const who = sleepers(place), short = [...who].filter(([p, r]) => p.learns && r).filter(([, r]) => { const users = [...who].filter(([p, o]) => p.learns && o === r).length; return things(r!, IS.desks).length + (things(r!, /^loft-bed$/).length) < users; });
      if (short.length === 0) return;
      const [room] = short.map(([, r]) => r!), one = short.filter(([, r]) => things(r!, IS.desks).length > 0);
      if (one.length === short.length) say('taste', room!.name, `one desk for ${names(short.map(([p]) => p))}`, { heavy: 1.5 });
      else say('should', room!.name, `no desk for ${names(short.filter((s) => !one.includes(s)).map(([p]) => p))}`, { heavy: 0.8 + 0.2 * short.length });
    },
  },
  {
    id: 'home-work', heading: 'plan', why: 'Whoever earns a living at home needs to shut a door, and clients should not meet the family at breakfast.', hint: 'A room with a door and daylight near the entrance, better with its own way in.', only: 'home',
    look(place, say) {
      const start = doorstep(place), taken = new Map<Room, Person[]>();
      for (const p of place.people.persons.filter((q) => q.worksHere)) {
        const room = workplace(place, p);
        if (!room) { say('must', 'Whole home', `${p.name} works at home and has no desk`, { heavy: 1.3 }); continue; }
        taken.set(room, [...taken.get(room) ?? [], p]);
        if (!room.things.some((t) => IS.desk.test(t.type) || /easel|piano|drum|press|table|bench/.test(t.type))) { say('should', room.name, `${p.name} works here, and there is no desk or bench`); continue; }
        if (isHall(room) || room.uses.has('hall')) say('should', room.name, `${p.name} works on a landing or in a hall, without a door`, { heavy: 1.2 });
        else if (room.uses.has('bed')) say('should', room.name, `${p.name} works at home and has a desk only in a bedroom`);
        else if (!shuts(room) && !room.links.every((l) => l.kind === 'door' || other(l, room)?.use === 'closet')) say('should', room.name, `${p.name} works here, and the room has no door`);
        if (p.clients && room.area < 9) say('should', room.name, `${p.name} meets clients in ${m2(room.area)}: a desk and two chairs need 9 m2`, { heavy: 0.8 });
        if (p.clients && start) {
          const found = between(place, start, inside(room)), private_ = found && [...found.rooms].filter(([r, far]) => r !== room && r !== place.entry && far > 1.2 && ['living', 'bed', 'kitchen', 'dining', 'bath'].includes(r.use)).map(([r]) => r);
          if (private_ && private_.length > 0 && !room.links.some((l) => l.out)) say('should', room.name, `the clients of ${p.name} walk through the ${private_.map((r) => r.name).join(' and the ')}`);
          else if (room.level !== place.entry?.level && !room.links.some((l) => l.out)) say('should', room.name, `the clients of ${p.name} climb to ${theFloor(storeyName(place, room.level))}, past the rooms of the family`);
        }
      }
      for (const [r, list] of taken) if (list.length > 1 && things(r, IS.desk).length < list.length) say('should', r.name, `${names(list)} share ${several(things(r, IS.desk).length, 'desk')}`);
    },
  },
  {
    id: 'helpers', heading: 'plan', why: 'Without the quiet helpers their work happens in the rooms one shows.', hint: 'A laundry of 4 m2, a pantry or a tall cupboard beside the kitchen, a store with a door to the outside.', only: 'home',
    look(place, say) {
      const wash = place.rooms.some((r) => has(r, IS.laundry) || r.uses.has('laundry')), store = place.rooms.some((r) => r.uses.has('store') || r.use === 'closet' || r.uses.has('garage')) || place.things.some((t) => t.type === 'pantry'), n = people(place);
      if (!wash) say('should', 'Whole home', `no washing machine and no place for one${n > 0 ? `, for ${several(n, 'person', 'people')}` : ''}`);
      if (!store && place.area > 60) say(n > 3 ? 'should' : 'taste', 'Whole home', 'no store, no pantry and no closet anywhere');
    },
  },
  {
    id: 'table', heading: 'plan', why: 'The table is where a household meets.', hint: 'A table with a chair for each person and two more, 0.6 m of edge for each, beside the kitchen.', only: 'home',
    look(place, say) {
      const all = tables(place), best = all[0], n = people(place), kitchen = kitchenOf(place);
      if (!best || best.seats === 0) { const bar = place.things.filter((t) => IS.stool.test(t.type)).length; if (n === 1 && bar > 1) return; say(best ? 'should' : 'must', 'Whole home', best ? `the table in the ${best.table.room!.name} has no chairs` : `no table to eat at${bar > 0 ? `, only ${several(bar, 'stool')}` : ''}`, { heavy: 1.3 }); return; }
      if (n > 1 && best.seats < n) say('should', best.table.room!.name, `${best.seats} chairs at the largest table for a household of ${n}`, { at: best.table.at });
      else if (best.seats < n + 2) say('taste', best.table.room!.name, `${best.seats} chairs at the largest table: ${best.seats === n ? 'no guest can sit down' : 'one guest and it is full'} in a household of ${n}`, { at: best.table.at });
      if (kitchen) {
        const near = all.filter((t) => t.seats >= Math.min(n || 4, 4)).map((t) => ({ ...t, found: between(place, cookSpot(kitchen), sitSpot(t.table)) })).map((t) => ({ ...t, far: t.found ? lengthOf(t.found.way) : Infinity })).sort((p, q) => p.far - q.far)[0];
        const by = near?.found && [...near.found.rooms].filter(([r, len]) => r !== kitchen && r !== near.table.room && !isHall(r) && len > 1.5).map(([r]) => r.name);
        if (near && Number.isFinite(near.far) && (near.far > 11 || (by && by.length > 0 && near.far > 8))) say('should', near.table.room!.name, `${m(near.far, 0)} from the stove to the table${by && by.length > 0 ? `, through the ${by.join(' and the ')}` : ''}`, { at: near.table.at });
        else if (near && near.table.room!.level !== kitchen.level) say('should', near.table.room!.name, 'the table stands on another floor than the kitchen', { heavy: 1.4 });
      }
    },
  },
  {
    id: 'kitchen', heading: 'plan', why: 'It is the room with the most work in it, three times a day.', hint: 'Sink, stove and refrigerator 1.2 to 2.7 m apart; 3 m of worktop for two people, 5 m for a family; 1.05 to 1.3 m between fronts.',
    look(place, say) {
      const room = kitchenOf(place), n = place.people.staff || people(place);
      if (!room) { say(place.office && n < 6 ? 'should' : 'must', place.office ? 'Whole building' : 'Whole home', 'no kitchen', { heavy: 1.3 }); return; }
      const near = [room, ...room.links.filter((l) => l.kind === 'open').flatMap((l) => other(l, room) ?? [])], all = near.flatMap((r) => r.things), sink = all.find((t) => IS.sink.test(t.type)), stove = all.find((t) => IS.cooker.test(t.type)), cold = all.find((t) => IS.fridge.test(t.type)), top = worktop(room), need = place.office ? 1.8 : n <= 1 ? 2 : n <= 2 ? 2.7 : n === 3 ? 3.6 : 4.4;
      const lack = [!sink && 'sink', !stove && !place.office && 'stove', !cold && 'refrigerator'].filter((s) => typeof s === 'string');
      // The hillside home builds its kitchen in, and its plan does not list it.
      if (!place.house && lack.length === 3) return;
      if (lack.length > 0) say('must', room.name, `no ${lack.join(', no ')}`, { heavy: 1.1 });
      if (top < need * 0.95) say('should', room.name, `${m(top)} of worktop${n > 0 ? ` for ${several(n, 'person', 'people')}` : ''}, where ${m(need)} are needed`);
      if (sink && stove && cold) { const legs = [[sink, stove, 'sink to the stove'], [stove, cold, 'stove to the refrigerator'], [cold, sink, 'refrigerator to the sink']] as const, [a, b, words] = legs.reduce((p, q) => (apart(q[0].at, q[1].at) > apart(p[0].at, p[1].at) ? q : p)); if (apart(a.at, b.at) > 4.2) say('should', room.name, `${m(apart(a.at, b.at))} from the ${words}`, { at: a.at }); else if (cold.room !== stove.room && cold.room!.use !== 'kitchen' || cold.room!.niche === room) say('should', room.name, `the refrigerator stands in the ${cold.room!.name}, ${m(apart(cold.at, stove.at))} from the stove and around a corner`, { at: cold.at, heavy: 0.8 }); }
      const fronts = all.filter((t) => (/^(counter-run|sink-run|range|fridge)$/.test(t.type)) && t.room === room), islands = room.things.filter((t) => /island|breakfast-bar/.test(t.type));
      const aisle = Math.min(...fronts.flatMap((f) => [...islands, ...fronts.filter((o) => o !== f && o.ahead[0] * f.ahead[0] + o.ahead[1] * f.ahead[1] < -0.9)].map((o) => { const p = boxOf(f), q = boxOf(o), [ax, az] = f.ahead, run = Math.abs(ax) > Math.abs(az), across = run ? Math.min(p.z + p.d, q.z + q.d) - Math.max(p.z, q.z) : Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), free = run ? (ax > 0 ? q.x - p.x - p.w : p.x - q.x - q.w) : az > 0 ? q.z - p.z - p.d : p.z - q.z - q.d; return across > 0.25 && free > 0 ? free : Infinity; })));
      if (aisle < 0.88) say('should', room.name, `${m(aisle, 2)} between the counters: two cannot pass, and an oven door does not open`);
      else if (aisle > 2.6 && aisle < 6 && islands.length > 0) say('taste', room.name, `${m(aisle)} between the counters: every step twice`);
    },
  },
  {
    id: 'kitchen-garden', heading: 'plan', why: 'Food goes out and herbs come in; whoever cooks sees the children play.', hint: 'A door from the kitchen or the table to the terrace.', only: 'home',
    look(place, say) {
      const kitchen = kitchenOf(place);
      if (!kitchen || place.flat && kitchen.level > 0) return;
      const near = [kitchen, ...tables(place).slice(0, 1).map((t) => t.table.room!), ...neighbors(kitchen).filter((r) => kitchen.links.some((l) => other(l, kitchen) === r && l.kind !== 'door'))];
      const doors = near.flatMap((r) => r.links.filter((l) => l.out && !l.front));
      if (doors.some((l) => l.out !== place.street)) return;
      if (doors.length > 0) { say('should', kitchen.name, 'the door of the kitchen and the table leads to the street, not to the garden', { at: doors[0]!.at, heavy: 0.8 }); return; }
      const out = place.links.filter((l) => l.out && !l.front && !l.rooms[0].foreign && l.rooms[0].level === kitchen.level)[0];
      say('should', kitchen.name, `no door to the garden from the kitchen or the table${out ? `; the nearest is in the ${out.rooms[0].name}` : ''}`);
    },
  },
  {
    id: 'office-rooms', heading: 'plan', why: 'People who work together all day need more than desks.', hint: 'A table where all can eat, a room to talk behind a door, a store where goods arrive.', only: 'office',
    look(place, say) {
      const n = place.people.staff, desks = place.things.filter((t) => IS.desk.test(t.type)).length, chairs = place.things.filter((t) => IS.dining.test(t.type) && (t.room!.uses.has('kitchen') || t.room!.uses.has('dining') || t.room!.uses.has('living'))).length, talk = place.rooms.some((r) => (/meeting|consult|booth|conference|board|interview|quiet|call|(tele)?phone/i.test(r.name) || (r.uses.has('work') && has(r, /conference|round-dining|oval-dining/))) && shuts(r));
      if (chairs === 0) say('should', 'Whole building', `no table where ${n > 0 ? n : 'the'} people can eat together`);
      else if (n > 5) { const seats = tables(place).reduce((k, t) => k + t.seats, 0); if (seats < n / 3) say('should', tables(place)[0]?.table.room!.name ?? 'Whole building', `${several(seats, 'chair')} to eat at for ${n} people`); }
      if (!talk && n > 3) say('should', 'Whole building', 'no room with a door to talk in without disturbing the others');
      if (n > 0 && desks < n * 0.7) say('should', 'Whole building', `${several(desks, 'desk or bench', 'desks and benches')} for ${n} people`, { heavy: 1.2 });
      const lent = place.all.filter((r) => /neighbou?r/i.test(r.name)), part = sum(lent.map((r) => r.area));
      if (part > (place.area + part) * 0.2) say('should', lent[0]!.name, `${m2(part)}, ${Math.round(part / (place.area + part) * 100)} percent of the building, belong to somebody else and have no part in the company`, { hint: 'Give the space to the company, or build smaller.' });
      if (!place.rooms.some((r) => r.uses.has('store') || r.uses.has('garage'))) say('should', 'Whole building', 'no store: goods, paper and tools stand about');
    },
  },
];
/** Where one stands to cook, and to sit down. */
function cookSpot(room: Room): Vec3 { const stove = room.things.find((t) => IS.cooker.test(t.type)) ?? room.things.find((t) => IS.sink.test(t.type)); return stove ? spot(stove) : inside(room); }
function sitSpot(table: Thing): Vec3 { const long = Math.min(table.w, table.d) / 2 + 0.9; return [table.at[0], table.room!.floor, table.at[1] + long]; }
