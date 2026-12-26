import type { LifeStory, LivedDay, LivedHour } from './told';

/** Where somebody is at an hour of a day. The names are ids of people. */
export interface Present { who: readonly string[]; hour: LivedHour; /** The room as the household calls it. */ roomName: string; /** The room of the plan; null outdoors and for a room that this home does not have. */ zone: string | null; /** A point for it, where the life or the design says one: the thing they are at, or the garden. */ at: readonly [number, number, number] | null; /** Not at home. */ away: boolean }

/** The first and the last hour one can choose. */
export const HOURS = { from: 5, to: 24 } as const;
const within = ({ from, to }: LivedHour, hour: number): boolean => (from <= to ? hour >= from && hour < to : hour >= from || hour < to);

/** Who is where at an hour, for signs, for figures and for whoever hears the page read. Everybody is named once: where two rows meet, the one that began last. */
export function presentAt(life: LifeStory, day: LivedDay['id'], hour: number, placeOf: (thing: string, zone: string | null) => readonly [number, number, number] | null = () => null): Present[] {
  const rows = life.days.find((d) => d.id === day)?.hours.filter((r) => within(r, hour)) ?? [], named = new Set<string>(), out: Present[] = [];
  for (const row of [...rows].sort((a, b) => b.from - a.from)) {
    const who = row.who.filter((id) => !named.has(id)), room = life.rooms[row.room], away = row.room === 'away', zone = room?.zone ?? null;
    if (who.length === 0) continue;
    for (const id of who) named.add(id);
    out.push({ who, hour: row, away, roomName: away ? '' : room?.name ?? row.room, zone, at: away ? null : (row.thing && placeOf(row.thing, zone)) || room?.at || null });
  }
  return out.reverse();
}
