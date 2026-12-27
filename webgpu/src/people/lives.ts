import { usualDay, type Hour } from './Day';
import { CLOSED, useOf, type RoomUse, type ThingUse } from './Spots';
import type { Doing } from './types';

/** What is read of a life, content/lives/<slug>.json: who is where at which time of a weekday. */
export interface Life {
  people: readonly { id: string; companion: { name: string } | null }[]; home: { rooms: readonly { id: string; name: string }[] }; things: readonly { id: string; thing: string }[];
  hours: { weekday: readonly { from: string; to: string; who: readonly string[]; room: string; at: string; doing: string; says?: string }[] };
}
/** An hour that the person of a companion spends where one may be met; the room by its name in the life. */
export interface LivedHour { from: number; to: number; room: string; use: RoomUse; thing: ThingUse | null; doing: Doing }

/** What a thing of a life is for a companion that hangs beside it, read from its words. */
const THINGS: readonly (readonly [ThingUse, RegExp])[] = [
  ['desk', /desk|computer|laptop|ledger|keyboard/i], ['counter', /counter|stove|hob|sink|oven|kettle|workbench|worktop|bench vice/i], ['table', /table/i], ['sofa', /sofa|couch|settee/i], ['chair', /chair|stool/i], ['bench', /bench|step/i],
  ['shelf', /shel(f|ves)|bookcase|cupboard|cabinet|sideboard|dresser|wall of/i], ['window', /window|door to|glass/i], ['plants', /plant|flower|pot|seed|fern|herb/i], ['door', /door|hooks|coat/i],
];
const DOINGS: readonly (readonly [Doing, RegExp])[] = [['cook', /\b(fr(y|ies)|cooks?|peels?|chops?|stirs?|bakes?)\b/i], ['type', /\b(types?|writes?|answers|draws?|enters)\b/i], ['read', /\breads?\b|\bstud(y|ies)\b/i], ['water-plants', /\bwaters?\b/i], ['drink', /\bdrinks?\b/i], ['phone', /\b(rings|telephones?|calls)\b/i]];
/** The usual things to be beside in a room, where the thing that is named has no place of its own. */
const USUAL: Partial<Record<RoomUse, readonly ThingUse[]>> = { kitchen: ['counter', 'table', 'window'], work: ['desk', 'table', 'shelf', 'window'], dining: ['table', 'window'], living: ['sofa', 'chair', 'window', 'shelf'], hall: ['shelf', 'bench', 'plants', 'window'], garden: ['bench', 'plants', 'table'] };
const hourOf = (time: string): number => { const [h, m] = time.split(':').map(Number); return h! + m! / 60; };

/** The hours of a companion: beside the person it is there for, wherever others may come in too. What they spend out, asleep or washing it spends by itself, and is not listed. */
export function hoursOf(life: Life, companion: string): LivedHour[] {
  const person = life.people.find((p) => p.companion?.name === companion)?.id;
  return person ? hoursWith(life, person).map(({ line, ...hour }) => hour) : [];
}
/** The same hours of the person, with what one may hear them say. */
export function hoursWith(life: Life, person: string): (LivedHour & { line?: string })[] {
  const out: (LivedHour & { line?: string })[] = [];
  for (const { from, to, who, room, at, doing, says } of life.hours.weekday) {
    const known = life.home.rooms.find((r) => r.id === room), use: RoomUse = room === 'garden' ? 'garden' : known ? useOf({ name: `${known.id} ${known.name}`, indoor: true }) : 'other', a = hourOf(from), b = hourOf(to) || 24;
    if (!who.includes(person) || room === 'away' || CLOSED.has(use) || /boot|mud/i.test(known?.id ?? '') || b - a < 0.25) continue;
    const words = `${at} ${life.things.find((t) => t.id === at)?.thing ?? ''}`;
    out.push({ from: a, to: b, room: known?.name ?? room, use, thing: THINGS.find(([, name]) => name.test(words))?.[0] ?? null, doing: DOINGS.find(([, name]) => name.test(doing))?.[0] ?? 'idle', ...(says && { line: says }) });
  }
  return out.sort((x, y) => x.from - y.from);
}

/** A whole day: what is known of it, and between that the usual one. `find` gives the room of this home that has a name, if it has one. */
export function wholeDay(lived: readonly LivedHour[], kind: 'home' | 'office', which: number, own: string | null, find: (name: string) => string | null): Hour[] {
  const out: Hour[] = [], usual = usualDay(kind, which, own), fill = (from: number, to: number): void => { for (const h of usual) { const a = Math.max(from, h.from), b = Math.min(to, h.to); if (b - a > 1e-6) out.push({ ...h, from: a, to: b }); } };
  let now = 0;
  for (const { from, to, room, use, thing, doing } of lived) {
    if (to <= now) continue;
    fill(now, from);
    const place = find(room), start = Math.max(now, from);
    out.push({ from: start, to, doing, ...(place !== null && { room: place }), uses: [use, ...(use === 'garden' ? [] : ['living', 'dining'] as const)], things: [...new Set([...(thing ? [thing] : []), ...(USUAL[use] ?? ['window', 'shelf', 'table'])])] });
    now = to;
  }
  fill(now, 24);
  return out;
}
