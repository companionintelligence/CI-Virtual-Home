import { dayIn, usualDay, type Hour } from '../people/Day';
import type { People, Person } from '../people/People';
import { wholeDay } from '../people/lives';
import { CLOSED, spotsOf, useOf, type Place } from '../people/Spots';
import type { Doing, Slot } from '../people/types';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan } from '../scene/plan';
import type { Resident } from './show';

/** Metres and seconds: who is close enough to say his line, and how long before he says it again. */
const MEETS = 2.3, LINES = 90;
/** Metres between two who are together, so that they look at each other now and then. */
const TOGETHER = 2.4;
/** Metres between the places of two who may sit at one table. */
const ELBOWS = 0.6;
/** Seconds between two looks at the clock. */
const CLOCK = 1;
/** Seconds before somebody tries a way again that the visitor stood in, and metres at which he does not see whether somebody walked. */
const RETRIES = 20, AWAY = 9;

/** Whoever eats, reads or writes sits down for it where there is a chair. */
const seated = ({ things = [], doing }: Hour): NonNullable<Hour['things']> => (doing !== 'cook' && things.some((t) => t === 'table' || t === 'desk') ? ['chair', ...things.filter((t) => t !== 'chair')] : things);
/** Nobody types at a flower pot. */
const fit = (doing: Doing, { thing, hands }: Place): Doing => (doing === 'cook' && thing !== 'counter' ? 'idle' : doing === 'type' && (!hands || thing === 'plants' || thing === 'window' || thing === 'shelf') ? thing === 'window' ? 'look-out' : 'read' : doing === 'water-plants' && thing !== 'plants' ? 'idle' : doing);

/** Where everybody is by the hour. What they spend out, asleep or washing nobody sees: an hour without a place. */
export function daysOf(plan: HomePlan, spots: readonly Place[], residents: readonly Resident[], kind: 'home' | 'office'): Slot[][] {
  const find = (name: string): string | null => plan.rooms.find((r) => r.name === name && !CLOSED.has(useOf(r)))?.id ?? null;
  const hours = residents.map(({ hours }, i): Hour[] => {
    const own = (h: Hour): { line?: string } | undefined => hours?.find((o) => h.from >= o.from - 1e-6 && h.to <= o.to + 1e-6);
    // Of a life that is written down only its own hours count: in between they are out, or asleep.
    const day = hours?.length ? wholeDay(hours, kind, i, null, find).filter(own).map((h) => ({ ...h, ...(own(h)!.line !== undefined && { line: own(h)!.line! }) })) : usualDay(kind, i, null);
    return day.filter((h) => h.things?.[0] !== 'core').map((h) => ({ ...h, things: seated(h) }));
  });
  const free = spots.filter((s) => s.thing !== 'core' && s.thing !== 'door'), at = new Map(free.map((s) => [s.id, s]));
  return dayIn(free, hours.map((h) => ({ hours: h })), [], ELBOWS).map((day) => day.map((slot) => ({ ...slot, doing: fit(slot.doing, at.get(slot.spot)!) })));
}

/** The people who live or work in a home, between its scenes: each where his day has him, as many at a time as the picture bears. */
export class Residents {
  /** A line that somebody says to a visitor who has come close. */
  line: { id: string; name: string; text: string; left: number } | null = null;
  private readonly spots: readonly Place[];
  private readonly days: readonly (readonly Slot[])[];
  private readonly said = new Map<string, number>();
  private readonly at = new Map<string, string>();
  /** Who has found the way blocked by the visitor, and until when that is left at that. */
  private readonly held = new Map<string, number>();
  private visitor: Vec3 | null = null;
  private wait = 0;
  private hour = -1;
  private clock = 0;
  private coming: Promise<void> | null = null;
  private gone = false;

  constructor(private readonly people: People, plan: HomePlan, private readonly residents: readonly Resident[], kind: 'home' | 'office', /** How many at once. */ private readonly most: number) { this.spots = spotsOf(plan, people.places); this.days = daysOf(plan, this.spots, residents, kind); }

  /** Who is here at an hour, and where. */
  now(hour: number): { who: Resident; slot: Slot; spot: Place }[] {
    return this.residents.flatMap((who, i) => { const slot = this.days[i]!.find((s) => s.from <= hour && hour < s.to), spot = slot && this.spots.find((p) => p.id === slot.spot); return slot && spot ? [{ who, slot, spot }] : []; });
  }

  /** `visitor`: his feet, null while the home is seen from outside. */
  update(seconds: number, hour: number, visitor: Vec3 | null): void {
    this.clock += seconds; this.visitor = visitor;
    if (this.line && (this.line.left -= seconds) <= 0) this.line = null;
    if (visitor && !this.line) this.meet(hour, visitor);
    if (this.gone || (this.wait -= seconds) > 0 || this.coming) return;
    this.wait = CLOCK;
    this.coming = this.settle(hour, visitor).finally(() => { this.coming = null; });
  }
  private async settle(hour: number, visitor: Vec3 | null): Promise<void> {
    const { people, at } = this, jumped = Math.abs(hour - this.hour) > 0.3, first = this.hour < 0, far = (p: Vec3): number => (visitor ? Math.hypot(p[0] - visitor[0], p[2] - visitor[2]) + Math.abs(p[1] - visitor[1]) * 3 : 0);
    this.hour = hour;
    const here = this.now(hour).sort((a, b) => far(a.spot.at) - far(b.spot.at) - (at.has(a.who.id) ? 2 : 0) + (at.has(b.who.id) ? 2 : 0)).slice(0, this.most);
    for (const id of [...at.keys()]) if (!here.some((h) => h.who.id === id)) { people.remove(id); at.delete(id); }
    for (const { who, slot, spot } of here) {
      if (this.gone) return;
      const person = people.persons.get(who.id);
      if (!person) { if (visitor && !first && far(spot.at) < 2) continue; if (await people.add(who, spot.own, slot.doing)) at.set(who.id, slot.spot); continue; }
      const from = at.get(who.id)!;
      if (from === slot.spot || this.clock < (this.held.get(who.id) ?? 0)) continue;
      at.set(who.id, slot.spot); person.with = null;
      if (jumped) person.settle(spot.own, slot.doing); else void person.send(spot.own, slot.doing).then((there) => { if (!there && people.persons.get(who.id) === person) this.back(person, from, spot, slot.doing); });
    }
    // Two in one corner of a room have an eye for each other.
    const all = [...at.keys()].map((id) => people.persons.get(id)).filter((p): p is Person => p !== undefined);
    for (const p of all) p.with = p.doing === 'idle' ? all.find((o) => o !== p && !o.busy && Math.hypot(o.walker.at[0] - p.walker.at[0], o.walker.at[2] - p.walker.at[2]) < TOGETHER && Math.abs(o.walker.at[1] - p.walker.at[1]) < 1)?.id ?? null : null;
  }
  /** Somebody does not get there. With a visitor in the way he goes back and tries again later; where nobody sees it he is there. */
  private back(person: Person, from: string, to: Place, doing: Doing): void {
    const { visitor } = this, before = this.spots.find((p) => p.id === from);
    if (!visitor || !before || Math.hypot(person.walker.at[0] - visitor[0], person.walker.at[2] - visitor[2]) > AWAY) { person.settle(to.own, doing); return; }
    this.at.set(person.id, from); this.held.set(person.id, this.clock + RETRIES);
    void person.send(before.own, 'idle');
  }
  private meet(hour: number, visitor: Vec3): void {
    for (const { who, slot } of this.now(hour)) {
      const person = this.people.persons.get(who.id);
      if (!slot.line || !person || person.busy || this.clock - (this.said.get(who.id) ?? -LINES) < LINES || Math.hypot(person.walker.at[0] - visitor[0], person.walker.at[2] - visitor[2]) > MEETS || Math.abs(person.walker.at[1] - visitor[1]) > 1) continue;
      this.said.set(who.id, this.clock);
      const left = 1.5 + slot.line.length * 0.06;
      person.says = left; person.with = null; this.line = { id: who.id, name: who.name, text: slot.line, left };
      return;
    }
  }
  /** Leaves the home to a scene, for good: whoever is still being fetched is waited for, so that nobody comes into it from his day. */
  async clear(): Promise<void> { this.gone = true; this.line = null; await this.coming?.catch(() => {}); for (const id of this.at.keys()) this.people.remove(id); this.at.clear(); }
}
