import type { HomePlan, PlanRoom, Storey as PlanStorey } from '../scene/plan';

/** 16.9 as "4:54 PM". */
export function clock(hour: number): string {
  const minutes = Math.round(((hour % 24) + 24) % 24 * 60) % 1440, h24 = Math.floor(minutes / 60);
  return `${h24 % 12 === 0 ? 12 : h24 % 12}:${String(minutes % 60).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

const ORDER = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];
const RENAMED: readonly [RegExp, string][] = [[/\bmaster\b/gi, 'primary'], [/\bportal\b/gi, 'archway']];
/** A room's name as people say it: "Primary suite". */
export function roomName(name: string): string {
  const plain = RENAMED.reduce((text, [from, to]) => text.replace(from, to), name).replace(/\s+/g, ' ').trim(), words = plain.split(' ');
  // Initials and names keep their capitals.
  return words.map((w, i) => (i === 0 ? w[0]!.toUpperCase() + w.slice(1).replace(/-[A-Z](?=[a-z])/g, (to) => to.toLowerCase()) : /^[A-Z0-9]{2,}$/.test(w) || /\d/.test(w) ? w : w.toLowerCase())).join(' ');
}

/** The storeys of a home from the lowest up, with a short name for a small button. */
export function floorNames(storeys: readonly Pick<PlanStorey, 'floor'>[]): { name: string; short: string }[] {
  const below = storeys.filter((s) => s.floor < -1.2).length, many = storeys.length > 3;
  return storeys.map((_, i) => {
    if (i < below) return { name: 'Basement', short: many ? 'B' : 'Basement' };
    const n = i - below, word = ORDER[n] ?? `${n + 1}th`;
    return { name: `${word} floor`, short: many ? String(n + 1) : storeys.length > 2 ? word : `${word} floor` };
  });
}

/** The rooms that are part of the home, with the stairs that lead up to it. Nobody is sent to a neighbor's flat, to a shop in the same building, or where there is nothing but a fan at the ceiling. */
export function ownRooms({ rooms, items }: Pick<HomePlan, 'rooms' | 'items'>): ReadonlySet<string> {
  const used = new Set(items.filter((i) => i.type !== 'ceiling-fan').map((i) => i.zone)), top = Math.max(...rooms.map((r) => (r.indoor && !r.whose ? r.level : 0)));
  return new Set(rooms.filter((r) => r.indoor && (!r.whose || (r.whose === 'shared' && r.level <= top)) && (used.size === 0 || used.has(r.id))).map((r) => r.id));
}

export interface Storey { name: string; rooms: { id: string; name: string }[] }
/** The rooms one can go to, by storey, the lowest first: all of them, or only those that are part of the home. Rooms with one name are numbered. */
export function storeys(rooms: readonly PlanRoom[], own?: ReadonlySet<string>): Storey[] {
  const levels = [...new Set(rooms.filter((r) => r.indoor).map((r) => r.level))].sort((a, b) => a - b), floor = (level: number): number => Math.min(...rooms.filter((r) => r.indoor && r.level === level).map((r) => r.box.min[1]));
  let above = 0;
  return levels.flatMap((level): Storey[] => {
    const name = floor(level) < -1.2 ? 'Basement' : `${ORDER[above++] ?? `${above}th`} floor`, all = rooms.filter((r) => r.indoor && r.level === level && (!own || own.has(r.id)) && (r.box.max[0] - r.box.min[0]) * (r.box.max[2] - r.box.min[2]) >= 3), seen = new Map<string, number>();
    for (const r of all) seen.set(r.name, (seen.get(r.name) ?? 0) + 1);
    const count = new Map<string, number>();
    const named = all.map((r) => { const n = (count.get(r.name) ?? 0) + 1; count.set(r.name, n); return { id: r.id, name: roomName(r.name) + ((seen.get(r.name) ?? 1) > 1 ? ` ${n}` : '') }; });
    return named.length > 0 ? [{ name, rooms: named }] : [];
  });
}
