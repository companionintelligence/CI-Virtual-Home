import { isHall, neighbors, space } from './ask';
import { apart, middle, type Place, type Room } from './place';
import type { Want } from './people';
import { m2, several, type Rule } from './rule';
import { usesOf } from './uses';

const OUTDOORS = /\b(deck|court|courtyard|yard|terrace|garden|porch|balcony|roof|pier|veranda)\b/i;
const words = (name: string): string[] => name.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3 && !['room', 'with', 'from', 'under', 'between', 'their'].includes(w));

/** Which room of the plan stands for each that the life asks for: by its name, by a word of it, or by its use. */
export function roomsFor(place: Place, wants: readonly Want[]): Map<Want, Room> {
  const out = new Map<Want, Room>(), taken = new Set<Room>(), match = (fits: (w: Want, r: Room) => boolean): void => { for (const w of wants) if (!out.has(w)) { const room = place.rooms.filter((r) => !taken.has(r) && fits(w, r)).sort((p, q) => Math.abs(p.area - w.m2) - Math.abs(q.area - w.m2))[0]; if (room) { out.set(w, room); taken.add(room); } } };
  match((w, r) => r.name.toLowerCase() === w.name.toLowerCase());
  match((w, r) => words(`${w.id} ${w.name}`).some((word) => words(r.name).includes(word)));
  match((w, r) => { const { use } = usesOf(`${w.id.replace(/-/g, ' ')} ${w.name}`, undefined, []); return use !== 'other' && r.use === use; });
  return out;
}
/** Side by side, or with only a hall between. */
const close = (p: Room, q: Room): boolean => neighbors(p).includes(q) || neighbors(p).some((h) => (isHall(h) || h.niche) && neighbors(h).includes(q)) || (p.level === q.level && apart(middle(p.rect), middle(q.rect)) < 2);

/** Square metres that the life of the household asks for in a room; 0 where it says nothing about it. */
export function askedFor(place: Place, room: Room): number { return Math.max(0, ...[...roomsFor(place, place.people.wants)].filter(([, r]) => r === room).map(([w]) => w.m2)); }

export const LIFE: readonly Rule[] = [
  {
    id: 'life', heading: 'plan', why: 'Somebody has written down what these people do all day, and where.', hint: 'Read "home" and "hours" in their life again; if the plan has a better idea, give the room a name that says so.',
    look(place, say) {
      const wants = place.people.wants.filter((w) => !OUTDOORS.test(w.name)), found = roomsFor(place, wants), byId = new Map(wants.map((w) => [w.id, w]));
      if (wants.length === 0) return;
      const whole = (r: Room): number => space(r).reduce((n, o) => n + o.area, 0);
      for (const w of wants) {
        const room = found.get(w), need = w.needs.split(/(?<=[.!?])\s/)[0];
        if (!room) say('should', 'Whole home', `no room that could be the ${w.name} of ${m2(w.m2)}${need ? ` ("${need}")` : ''}`);
        else if (w.m2 > 3 && whole(room) < w.m2 * 0.7) say(whole(room) < w.m2 * 0.5 ? 'should' : 'taste', room.name, `${m2(whole(room))}, where the life of the household asks for ${m2(w.m2)}`);
      }
      const pairs = wants.flatMap((w) => w.beside.filter((id) => id > w.id && byId.has(id)).map((id) => [w, byId.get(id)!] as const)).filter(([a, b]) => found.has(a) && found.has(b)), far = pairs.filter(([a, b]) => !close(found.get(a)!, found.get(b)!));
      if (far.length > 0) say(far.length > pairs.length / 2 ? 'should' : 'taste', 'Whole home', `${several(far.length, 'pair')} of ${pairs.length} that should lie side by side do not: ${far.slice(0, 3).map(([a, b]) => `${found.get(a)!.name} and ${found.get(b)!.name}`).join(', ')}`);
    },
  },
];
