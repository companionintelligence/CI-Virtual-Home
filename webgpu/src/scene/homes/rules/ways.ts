import type { Vec3 } from '../../geometry/MeshBuilder';
import { between, bedrooms, doorstep, gaps, gates, has, inside, isBath, isHall, neighbors, shuts, suite, things, workplace } from './ask';
import { boxOf, holds, lengthOf, other, reached, sum, type Place, type Room } from './place';
import { m, m2, percent, several, size, type Rule } from './rule';
import { IS } from './things';

/** Rooms that belong to a bedroom: its own bath, closet or a baby's room. */
const belongs = (r: Room, bed: Room): boolean => isBath(r) || r.use === 'closet' || r.use === 'store' || /dressing|closet|nook|reading|balcony/i.test(r.name) || r.niche === bed;
/** What people do in a room that others should not walk through. */
const PRIVATE: Readonly<Record<string, string>> = { bed: 'somebody sleeps there', bath: 'somebody bathes there', work: 'somebody works there', laundry: 'it is full of washing', garage: 'a car stands there', closet: 'it is a closet' };

/** Where the ways of a day lead: from the door and from the stair to all rooms people go to. */
function* errands(place: Place): Generator<{ to: Room; from: string; way: Vec3[]; rooms: Map<Room, number> }> {
  const { entry } = place, start = doorstep(place);
  if (!entry || !start) return;
  for (const to of place.rooms) if (to !== entry && !to.niche && to.level === entry.level && !isHall(to)) { const found = between(place, start, inside(to)); if (found) yield { to, from: 'front door', ...found }; }
  for (const s of place.stairs) if (s.from === entry.level || s.to === entry.level) { const down = s.from === entry.level ? s.footAt : s.headAt, room = s.from === entry.level ? s.foot : s.head; if (!room) continue; const found = between(place, start, [down[0], room.floor, down[1]]); if (found) yield { to: room, from: 'stair', ...found }; }
}

export const WAYS: readonly Rule[] = [
  {
    id: 'reach', heading: 'plan', why: 'A room nobody can enter is not a room.', hint: 'Give it a door to a hall, or take it out of the plan.',
    look(place, say) {
      const { entry } = place;
      if (!entry) return;
      const to = reached(place, [entry]), lost = place.rooms.filter((r) => !to.has(r) && !r.niche && r.area > 2.6), yard = reached(place, [entry, ...lost.filter((r) => r.links.some((l) => l.out))]);
      for (const r of lost) {
        // A second house across the yard: its rooms are reached through its own door.
        const out = r.links.some((l) => l.out);
        if (r.uses.has('garage') || (!out && yard.has(r))) continue;
        say(out ? 'should' : 'must', r.name, out ? `${size(r.rect)}: entered only from outside` : `${size(r.rect)}: no door leads into it`, { heavy: out ? 1 : 1.3 });
      }
      const from = doorstep(place);
      if (!from) return;
      const spots = (r: Room): Vec3[] => [inside(r), [r.rect.x + r.rect.w * 0.3, r.floor, r.rect.z + r.rect.d * 0.3], [r.rect.x + r.rect.w * 0.7, r.floor, r.rect.z + r.rect.d * 0.7]], shut = place.rooms.filter((r) => to.has(r) && !r.niche && r.area > 3 && r !== entry && !spots(r).some((p) => place.walk.free(from, p, 2.2))), hard = shut.filter((r) => !spots(r).some((p) => place.walk.way(from, p, 2.2)));
      if (hard.length > 0) say('should', hard[0]!.name, `it has a door, but on foot one does not get in: something stands in the way${hard.length > 1 ? ` (the same for the ${hard.slice(1, 4).map((r) => r.name).join(', the ')})` : ''}`, { heavy: 1.4 });
      else if (shut.length > 0) say('should', shut[0]!.name, `one gets there only by pushing a chair or a plant aside${shut.length > 1 ? `, and so to the ${shut.slice(1, 4).map((r) => r.name).join(', the ')}` : ''}`, { hint: 'Leave 0.9 m free beside the stair and before each door.' });
    },
  },
  {
    id: 'through', heading: 'plan', why: 'Nobody has peace in a room that others have to walk through.', hint: 'Let a hall reach both rooms, or change their places.',
    look(place, say) {
      const beds = new Set(bedrooms(place)), busy = new Set(place.people.persons.filter((p) => p.worksHere).map((p) => workplace(place, p)));
      // Where a stair arrives and nobody works for a living, a desk makes a landing of it and no study.
      const landing = (g: Room): boolean => g.use === 'work' && !place.office && !busy.has(g) && place.stairs.some((s) => s.head === g || s.foot === g);
      for (const r of place.rooms) {
        if (r.niche || r.area < 1.5) continue;
        const ways = gates(place, r).filter((g) => !g.niche && !isHall(g));
        const [worst] = ways.filter((g) => g.use in PRIVATE && !landing(g) && !(g.use === 'garage' && place.office) && !(beds.has(g) && belongs(r, g)) && !(isBath(g) && (belongs(r, g) && !isBath(r))) && !(isHall(r)) && !(g.use === 'closet' && isBath(r) && neighbors(g).some((o) => beds.has(o))) && !(g.use === 'laundry' && ['store', 'closet', 'garage', 'laundry'].includes(r.use)) && !(g.use === 'garage' && ['store', 'work', 'garage', 'laundry'].includes(r.use)) && !(g.use === 'work' && g.area > 30 && place.office));
        if (worst) { say('should', r.name, `reached only through the ${worst.name}: ${PRIVATE[worst.use]}`, { heavy: beds.has(r) || isBath(r) || beds.has(worst) ? 1.6 : 1.1 }); continue; }
        // The last room before it, where it is no hall.
        const straight = ways.filter((g) => ['living', 'kitchen', 'dining', 'garage', 'other', 'play'].includes(g.use) && neighbors(r).includes(g) && neighbors(r).every((n) => n === g || n.niche || n.use === 'closet' || isBath(n) || neighbors(n).every((o) => o === r || o.niche)))[0];
        if (!straight && r.use === 'living' && place.entry && !place.office && ways.length === 0) {
          // No single room is in the way, but all ways lead through one.
          const shut = new Set(place.rooms.filter((o) => o !== r && o !== place.entry && !isHall(o) && o.use !== 'living')), doors = neighbors(r).filter((o) => shut.has(o));
          if (!reached(place, [place.entry], shut).has(r) && doors.length > 1 && !r.links.some((l) => l.kind === 'open' && l.w > 2.5)) say('should', r.name, `every way to it leads through another room: the ${[...new Set(doors.map((o) => o.name))].join(' or the ')}`);
        }
        if (!straight || isHall(r)) continue;
        if (beds.has(r) || isBath(r)) say('should', r.name, `opens straight from the ${straight.name}`, { hint: 'Put a small lobby or a hall between them.' });
        else if (r.use === 'work' && !place.office) say('taste', r.name, `reached only through the ${straight.name}`);
        else if (['living', 'dining'].includes(r.use) && ['kitchen', 'garage'].includes(straight.use) && !r.links.some((l) => other(l, r) === straight && l.kind !== 'door' && l.w > 1.8)) say('should', r.name, `reached only through the ${straight.name}`);
        else if (place.office && ['work', 'store', 'other'].includes(r.use) && straight.area < 20 && straight.use === 'other') say('should', r.name, `reached only through the ${straight.name}`, { heavy: 0.8 });
        else if (r.use === 'kitchen' && place.office) say('should', r.name, `reached only through the ${straight.name}`);
      }
    },
  },
  {
    id: 'crossing', heading: 'plan', why: 'People who sit together are walked through all day.', hint: 'Move the doors so that the ways pass along an edge, or turn the seats out of the line.', only: 'home',
    look(place, say) {
      const all = [...errands(place)], living = place.rooms.filter((r) => r.uses.has('living') && !r.niche && !isHall(r));
      for (const room of living) {
        const seats = things(room, IS.sofa).map(boxOf), passing = all.filter(({ to, rooms }) => to !== room && to.niche !== room && (rooms.get(room) ?? 0) > 1.4), others = all.filter(({ to }) => to !== room).length;
        const behind = place.entry && room !== place.entry ? place.rooms.filter((r) => !r.niche && r !== room && neighbors(r).some((n) => n !== room) && r.level === room.level && !reached(place, [place.entry!], new Set([room])).has(r)) : [], next = new Set(neighbors(room).filter((r) => !r.niche && r.niche !== room));
        if (seats.length > 0 && passing.length < Math.max(3, others * 0.45) && (behind.length > 2 || (next.size > 4 && passing.length > 1))) { say('should', room.name, behind.length > 2 ? `the ${behind.map((r) => r.name).slice(0, 4).join(', the ')} are reached only through it` : `${next.size} rooms open from it: every way in the house crosses it`, { heavy: 0.9 }); continue; }
        if (seats.length === 0 || passing.length < 3) continue;
        const x0 = Math.min(...room.things.filter((t) => IS.sofa.test(t.type) || IS.armchair.test(t.type) || IS.coffee.test(t.type)).map((t) => boxOf(t).x)), z0 = Math.min(...room.things.filter((t) => IS.sofa.test(t.type) || IS.armchair.test(t.type) || IS.coffee.test(t.type)).map((t) => boxOf(t).z)), group = room.things.filter((t) => IS.sofa.test(t.type) || IS.armchair.test(t.type) || IS.coffee.test(t.type)).map(boxOf), box = { x: x0, z: z0, w: Math.max(...group.map((b) => b.x + b.w)) - x0, d: Math.max(...group.map((b) => b.z + b.d)) - z0 };
        const inGroup = passing.filter(({ way }) => way.some(([x, y, z]) => Math.abs(y - room.floor) < 0.5 && holds(box, [x, z], -0.25)));
        if (passing.length >= others * 0.45) say('should', room.name, `${passing.length} of ${others} ways from the front door cross it (to the ${[...new Set(passing.map((p) => (p.from === 'stair' ? 'stair' : p.to.name)))].slice(0, 4).join(', the ')})${inGroup.length > 0 ? ', some between the seats' : ''}`, { heavy: inGroup.length > 0 ? 1.4 : 1 });
      }
    },
  },
  {
    id: 'halls', heading: 'plan', why: 'What is only walked through is paid for and heated, and is missing in the rooms.', hint: 'Let rooms touch each other, shorten the way to the stair, and make a landing a place with a window and a use.',
    look(place, say) {
      const halls = place.rooms.filter((r) => isHall(r) && !r.niche), share = sum(halls.map((r) => r.area)) / place.area, main = place.rooms.filter((r) => ['living', 'kitchen', 'bed', 'work', 'dining'].includes(r.use) && !r.niche), median = main.map((r) => r.area).sort((p, q) => p - q)[main.length >> 1] ?? 12;
      if (share > 0.18) say('should', 'Halls and landings', `${m2(share * place.area)}, ${percent(share)} of the floor (8 to 14 are usual, 18 the most)`, { heavy: share > 0.28 ? 2 : share > 0.22 ? 1.5 : 1 });
      else if (share > 0.145) say('taste', 'Halls and landings', `${percent(share)} of the floor (8 to 14 are usual)`);
      for (const r of halls) {
        if (r.area > 19 && !place.office || r.area > 26) say('should', r.name, `${size(r.rect)}, ${m2(r.area)} of hall: ${r.area > median ? 'larger than most rooms of the house' : 'as large as a room'}`, { heavy: 1.2, hint: 'Give half of it to a room beside it, or give it a use: a desk, books, a window seat.' });
        else if (r.long > 6.8 && r.wide < 1.75) say('should', r.name, `a corridor ${m(r.long)} long and ${m(r.wide)} wide${r.panes.length === 0 ? ' without a window' : ''}`, { hint: 'Shorten it, widen it at one end, and end it at a window.' });
        else if (r.long > 5.2 && r.wide < 1.6 && !(r.long > 6.8 && r.wide < 1.75)) say('taste', r.name, `a corridor ${m(r.long)} long and ${m(r.wide)} wide`);
      }
    },
  },
  {
    id: 'private-door', heading: 'plan', why: 'A bedroom or a bath that cannot be shut gives no rest to anybody.', hint: 'Close the opening with a wall and a door of 0.8 to 0.9 m.',
    look(place, say) {
      for (const r of place.rooms) {
        if (r.niche || !(bedrooms(place).includes(r) || has(r, IS.toilet)) || shuts(r) || r.links.length === 0) continue;
        const open = gaps(r).sort((p, q) => q.w - p.w)[0], beyond = open && [...suite(r)].map((q) => (open.rooms.includes(q) ? other(open, q) : null)).find((q) => q), stair = open ? null : place.stairs.find((s) => s.foot === r || s.head === r);
        if (open) say(open.kind === 'open' || open.w > 1.3 ? 'must' : 'should', r.name, `no door: an opening of ${m(open.w)} to the ${beyond?.name ?? 'next room'}`, { at: open.at, heavy: 0.9 });
        else if (stair && r.uses.has('bed')) say('must', r.name, 'the stair comes up in it');
      }
      for (const s of place.stairs) { const r = s.head; if (r && bedrooms(place).includes(r) && shuts(r)) say('should', r.name, 'the stair ends inside the bedroom', { at: s.headAt }); }
    },
  },
  {
    id: 'bath-doors', heading: 'plan', why: 'Smells, noise and somebody in a towel belong away from food and guests.', hint: 'Let the bath open from a hall, and only from there or from its bedroom.',
    look(place, say) {
      for (const r of place.rooms) if (has(r, IS.toilet)) {
        const doors = r.links.filter((l) => l.rooms[1]), odd = doors.map((l) => other(l, r)!).filter((o) => ['kitchen', 'dining'].includes(o.use) && !o.niche);
        if (odd.length > 0 && !(place.rooms.some((o) => o.id === r.id) && gates(place, r).some((g) => odd.includes(g)))) say('should', r.name, `its door opens to the ${odd[0]!.name}`);
        if (new Set(doors.map((l) => other(l, r))).size > 1 && !doors.some((l) => { const o = other(l, r)!; return bedrooms(place).includes(o) || o.use === 'closet'; })) say('should', r.name, `a way through: ${several(doors.length, 'door')}, to the ${[...new Set(doors.map((l) => other(l, r)!.name))].join(' and the ')}`);
      }
    },
  },
  {
    id: 'stair', heading: 'plan', why: 'The stair is the busiest place of a house with storeys.', hint: 'Start it from the hall near the front door and let it end in a hall, clear of tables and seats. Rise under 0.19 m, 0.9 m wide.',
    look(place, say) {
      for (const s of place.stairs) {
        const { foot, head } = s, to = place.storeys.find((l) => l.level === s.to)?.name ?? 'upstairs';
        if (foot?.foreign || head?.foreign || (!foot && !head)) continue;
        if (s.steep > 45 || s.w < 0.7) say('should', foot?.name ?? 'Stair', `the stair to ${to} is ${m(s.w)} wide and climbs at ${Math.round(s.steep)} degrees: a ladder`, { at: s.footAt, heavy: 1.4 });
        else if (s.winding && head && (bedrooms(place).includes(head) || place.rooms.some((r) => r.level === s.to && bedrooms(place).includes(r)))) say('should', head.name, `a winding stair ${m(s.w)} wide is the way to bed`, { at: s.footAt });
        for (const [r, end] of [[foot, 'starts'], [head, 'ends']] as const) if (r && ['kitchen', 'dining', 'living', 'work'].includes(r.use) && !isHall(r) && !r.uses.has('hall')) say(end === 'starts' && r.use === 'living' ? 'taste' : 'should', r.name, `the stair ${end === 'starts' ? `to ${to}` : 'from below'} ${end} in the middle of the ${r.name}`, { at: end === 'starts' ? s.footAt : s.headAt, heavy: 0.8 });
      }
      const { entry } = place, up = place.stairs.filter((s) => s.from === entry?.level && s.foot && !s.foot.foreign), start = doorstep(place);
      if (entry && start && up.length > 0) { const far = Math.min(...up.map((s) => { const found = between(place, start, [s.footAt[0], s.foot!.floor, s.footAt[1]]); return found ? lengthOf(found.way) : Infinity; })); if (Number.isFinite(far) && far > 13) say('taste', up[0]!.foot!.name, `the stair starts ${m(far, 0)} from the front door`); }
    },
  },
  {
    id: 'dead-end', heading: 'plan', why: 'A room of that kind only works between the garden and the house.', hint: 'Give it a door to the garden or the drive.', only: 'home',
    look(place, say) {
      for (const r of place.rooms) if (/mud ?room/i.test(r.name) && !r.links.some((l) => l.out) && !neighbors(r).some((n) => n.use === 'garage')) say('should', r.name, `${m2(r.area)} without a door to the outside`, { heavy: 1.2 });
    },
  },
  {
    id: 'two-exits', heading: 'plan', why: 'People have to get out when the front is on fire, and goods should not meet visitors.', hint: 'A second door at the back, 1 m wide or more, near where things are made or stored.', only: 'office',
    look(place, say) { const out = place.links.filter((l) => l.out && !l.rooms[0].foreign && l.rooms[0].level === place.entry?.level); if (out.length < 2) say('should', 'Ground floor', 'one door to the outside for the whole building', { heavy: 1.3 }); const up = place.rooms.filter((r) => r.level > (place.entry?.level ?? 0)); if (up.length > 2 && place.stairs.length < 2) say('taste', up[0]!.name, `one stair for ${m2(sum(up.map((r) => r.area)))} upstairs, and no second way down`); },
  },
];
