// Who is where at which minute of a day. The page draws one hour with it, and client/day.ts all the others.
import { list } from './text.ts';
export interface Stay { from: number; to: number; who: readonly string[]; room: string }
/** Where somebody is. `told` is false between and after the rows of a day: they are where they were seen last, or where they will be seen first. */
export function whereIs<S extends Stay>(rows: readonly S[], person: string, minute: number): { stay: S; told: boolean } | undefined {
  const own = rows.filter(r => r.who.includes(person)), now = own.findLast(r => r.from <= minute && minute < r.to);
  if (now) return { stay: now, told: true };
  const stay = own.findLast(r => r.from <= minute) ?? own[0];
  return stay && { stay, told: false };
}
/** Places for several people in one room, in percent of it: beside each other where it is wide, under each other where it is not. */
export function seats(count: number, wide: number): [x: number, y: number][] {
  const columns = Math.max(1, Math.min(count, Math.round(Math.sqrt(count * wide)))), rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, i) => { const row = Math.floor(i / columns), here = row === rows - 1 ? count - row * columns : columns; return [(i % columns + 1) / (here + 1) * 100, 100 * (row + 1) / (rows + 1)]; });
}
export const clockOf = (minute: number): string => `${String(Math.floor(minute / 60) % 24).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
/** It is dark in the drawing before seven and from eight in the evening. */
export const isDark = (minute: number): boolean => minute < 405 || minute >= 1185;
/** Who a row speaks of: a verb in the singular ("Lays a wall") is about the first of them, and the others are with them; any other ("Look at the tram") is about all. */
export function doers(names: readonly string[], doing: string): [who: string, others: string] {
  return names.length > 1 && /^\p{Lu}\p{L}*(?<!s)s\b/u.test(doing) ? [names[0], `, with ${list(names.slice(1))}`] : [list(names), ''];
}
export const UNTOLD = 'Nothing is told of this hour.';
