import { levelLabel, NAMED, written } from '../../../scripts/story/lib/plan-map.mts';
import type { HomePlan, PlanRoom, Storey as PlanStorey } from '../scene/plan';

/** What the page calls the place it shows. */
export type What = 'home' | 'office';

/** 16.9 as "4:54 PM". */
export function clock(hour: number): string {
  const minutes = Math.round(((hour % 24) + 24) % 24 * 60) % 1440, h24 = Math.floor(minutes / 60);
  return `${h24 % 12 === 0 ? 12 : h24 % 12}:${String(minutes % 60).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

const ORDER = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];
/** What the plan of a block of flats calls the hall that all on a floor share. */
const SHARED = /^common (one|two|three|four|five|six|\d+)$/i;
/** The core of such a block is its stairs, but on this site a Core is something else. */
const RENAMED: readonly [RegExp, string][] = [[/\bmaster\b/gi, 'primary'], [/\bportal\b/gi, 'archway'], [SHARED, 'shared hall'], [/^core hall$/i, 'stair hall']];
/** A room's name as people say it: "Primary suite". */
export function roomName(name: string): string {
  const plain = RENAMED.reduce((text, [from, to]) => text.replace(from, to), name).replace(/\s+/g, ' ').replaceAll("'", '’').trim(), words = plain.split(' ');
  // Where a word that carries the name is small already, it is written as people write, and what has a capital is somebody's name: "Sally and John’s bedroom".
  if (written(plain)) return plain.charAt(0).toUpperCase() + plain.slice(1);
  // Initials and names keep their capitals.
  return words.map((w, i) => (i === 0 ? w[0]!.toUpperCase() + w.slice(1).replace(/-[A-Z](?=[a-z])/g, (to) => to.toLowerCase()) : /^[A-Z0-9]{2,}$/.test(w) || /\d/.test(w) || (/^[A-Z]$/.test(w) && i === words.length - 1) ? w : w.toLowerCase())).join(' ');
}

/** The word that tells a floor from the others: "Ground" of "Podium ground floor", "Roof" of "Roof pavilions", "Three" of "Floor three". */
function brief(name: string): string {
  const words = name.split(' '), at = words.findIndex((w) => /^(floor|level|storey)$/i.test(w)), word = words[at < 0 ? 0 : at === 0 ? words.length - 1 : at - 1]!;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** What the storeys are called, from the lowest up, with a short name for a small button. A home has one name for a floor, that of its plan, and its page on the site says the same; without one it is counted from the ground, and the first floor is the one over a "Ground floor". */
export function floorNames(storeys: readonly { name?: string | undefined; floor: number }[]): { name: string; short: string }[] {
  const given = storeys.map(({ name }, i) => (name?.trim() ? levelLabel(name, i) : '')), ground = given.findIndex((name) => /\bground floor$/i.test(name)), below = ground < 0 ? storeys.filter((s) => s.floor < -1.2).length : ground + 1, seen = new Map<string, number>();
  const names = given.map((name, i) => {
    const n = i - below, plain = name || (n < 0 ? 'Basement' : `${ORDER[n] ?? `${n + 1}th`} floor`), times = (seen.get(plain) ?? 0) + 1;
    seen.set(plain, times);
    return times > 1 ? `${plain} ${times}` : plain;
  });
  const words = names.map(brief), apart = new Set(words).size === names.length, few = storeys.length < 4;
  return names.map((name, i) => ({ name, short: few ? name : apart ? words[i]! : String(i + 1) }));
}

/** The name of a storey inside a sentence: "ground floor", and "Selam’s level", which is somebody's and keeps its capital. */
export const floorIn = (name: string): string => (NAMED.test(name) ? name : name.toLowerCase());
/** Names that only say where a storey is: "Under the roof", "By the lake". */
const PLACED = /^(above|at|behind|below|beside|by|in|near|on|over|under)\b/i;
/** The same with what it needs there: "the ground floor", "the floor under the roof", "Selam’s level". */
export const theFloor = (name: string): string => (NAMED.test(name) ? name : `the ${PLACED.test(name) ? 'floor ' : ''}${floorIn(name)}`);

/** The rooms that are part of the home, with the stairs that lead up to it. Nobody is sent to a neighbor's flat, to a shop in the same building, or where there is nothing but a fan at the ceiling. */
export function livedIn({ rooms, items }: Pick<HomePlan, 'rooms' | 'items'>): ReadonlySet<string> {
  const used = new Set(items.filter((i) => i.type !== 'ceiling-fan').map((i) => i.zone)), top = Math.max(...rooms.map((r) => (r.indoor && !r.whose ? r.level : 0)));
  return new Set(rooms.filter((r) => r.indoor && !/^neighbou?r /i.test(r.name) && (!r.whose || (r.whose === 'shared' && r.level <= top)) && (used.size === 0 || used.has(r.id))).map((r) => r.id));
}
/** Those of them that have a name to go by: a hall that is only counted tells nobody where it is. */
export function ownRooms(plan: Pick<HomePlan, 'rooms' | 'items'>): ReadonlySet<string> {
  const lived = livedIn(plan);
  return new Set(plan.rooms.filter((r) => lived.has(r.id) && !SHARED.test(r.name)).map((r) => r.id));
}

export interface Storey { name: string; rooms: { id: string; name: string }[] }
/** The rooms one can go to, by storey, the lowest first: all of them, or only those that are part of the home. `parts` are the storeys of the plan, which know what each is called. Rooms with one name are numbered. */
export function storeys(rooms: readonly PlanRoom[], own?: ReadonlySet<string>, parts: readonly PlanStorey[] = []): Storey[] {
  const levels = [...new Set(rooms.filter((r) => r.indoor).map((r) => r.level))].sort((a, b) => a - b), filed = new Map(parts.flatMap((s) => s.levels.map((level, i) => [level, s.names[i]!] as const)));
  const names = floorNames(levels.map((level) => ({ name: filed.get(level), floor: Math.min(...rooms.filter((r) => r.indoor && r.level === level).map((r) => r.box.min[1])) })));
  return levels.flatMap((level, k): Storey[] => {
    const { name } = names[k]!, all = rooms.filter((r) => r.indoor && r.level === level && (!own || own.has(r.id)) && (r.box.max[0] - r.box.min[0]) * (r.box.max[2] - r.box.min[2]) >= 3), seen = new Map<string, number>();
    for (const r of all) seen.set(r.name, (seen.get(r.name) ?? 0) + 1);
    const count = new Map<string, number>();
    const named = all.map((r) => { const n = (count.get(r.name) ?? 0) + 1; count.set(r.name, n); return { id: r.id, name: roomName(r.name) + ((seen.get(r.name) ?? 1) > 1 ? ` ${n}` : '') }; });
    return named.length > 0 ? [{ name, rooms: named }] : [];
  });
}
