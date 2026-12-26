import { capital, nf, numberWord, shortStyle } from '../../../scripts/portal-pages.mts';
import { NAMED } from '../../../scripts/story/lib/plan-map.mts';

export { capital, numberWord, shortStyle };
export { list } from '../text.ts';
export const number = (n: number): string => nf.format(n);
export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const oneSpace = (text: string): string => text.replace(/\s+/g, ' ').trim();
/** For a label inside a sentence. "TV room" stays as it is, and so does a name. */
export const lowerFirst = (text: string): string => (/^\p{Lu}{2}/u.test(text) || NAMED.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1));
/** A sentence after a colon, "Good when: the list is short". It keeps its capital where it begins with one of these people. */
export const goodWhen = (text: string, people: readonly { name: string }[]): string => (people.some(({ name }) => new RegExp(`^${name.split(' ')[0]}(?!\\p{L})`, 'u').test(text)) ? text : lowerFirst(text));
/** Rooms that no rule gets right, by their whole name. */
const SAID: Readonly<Record<string, string>> = {
  'Coats and toilet': 'by the coats', 'Crow’s nest': 'in the crow’s nest', Files: 'among the files', Minnow: 'in Minnow', Reception: 'at reception', Returns: 'in returns', Stickleback: 'in Stickleback',
  'Table, stove and grey sofa': 'at the table by the stove', 'Three flights of fifteen steps': 'on the three flights of fifteen steps',
};
/** What the name of a room is about, before "with", "under" and the like: a "balcony with the rope" is a balcony. */
const headOf = (name: string): string => name.split(/,| (?:with|without|under|over|above|on|in|of|at|for|from|to|by|beside|round|between|through|along|behind|that) /)[0];
const ON = /\b(?:balcony|terrace|landing|stairs|deck|deck and jetty|jetty|platform|dock|veranda|mezzanine|floor)$/i, AT = /^(?:bench|desks|(?:long |round )?table|entrance|entrance and coats|big screen|kitchen end)$/i;
/** "in the library", "on the balcony", "at the long table", "in Steve’s room", "in Sally and John’s bedroom", "in bedroom two", "at the upstairs desk" */
export function inRoom(label: string): string {
  const said = SAID[label.replaceAll("'", '’')];
  if (said) return said;
  if (/^The /.test(label)) return inRoom(label.slice(4));
  const head = headOf(label);
  if (NAMED.test(label)) return `in ${label.replaceAll("'", '’')}`;
  if (ON.test(head.split(' and ')[0]) || ON.test(head) || AT.test(head)) return `${AT.test(head) ? 'at' : 'on'} the ${lowerFirst(label.replaceAll("'", '’'))}`;
  const own = label.replaceAll("'", '’'), room = lowerFirst(own).replace(/\bkids (?=room|bedroom|corner|zone)/, 'kids’ ').replace(/^dining$/, 'dining room');
  if (/\b(one|two|three|four|five|\d+)$/i.test(head)) return `in ${room}`;
  return `${/\bdesk(?= &|$)/i.test(head) ? 'at' : 'in'} the ${room}`;
}
/** A sentence cut at a word, with an ellipsis when it was cut. */
export function clip(text: string, room: number): string {
  const t = oneSpace(text);
  return t.length > room ? `${t.slice(0, room - 1).replace(/[\s,;:.]+\S*$/, '')}…` : t;
}
