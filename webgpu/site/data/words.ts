import { capital, nf, numberWord, shortStyle } from '../../../scripts/portal-pages.mts';

export { capital, numberWord, shortStyle };
export { list } from '../text.ts';
export const number = (n: number): string => nf.format(n);
export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const oneSpace = (text: string): string => text.replace(/\s+/g, ' ').trim();
/** For a label inside a sentence. "TV room" stays as it is. */
export const lowerFirst = (text: string): string => (/^\p{Lu}{2}/u.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1));
/** "in the library", "in Steve’s room", "in bedroom two", "at the upstairs desk" */
export function inRoom(label: string): string {
  const own = label.replaceAll("'", '’'), room = lowerFirst(own).replace(/\bkids (?=room|bedroom|corner|zone)/, 'kids’ ').replace(/^dining$/, 'dining room');
  if (/^\S+’s\b/.test(own) && !/^(grandchild|child|guest)/i.test(own)) return `in ${own}`;
  if (/\b(one|two|three|four|five|\d+)$/i.test(label)) return `in ${room}`;
  return `${/\bdesk(?= &|$)/i.test(label) ? 'at' : 'in'} the ${room}`;
}
/** A sentence cut at a word, with an ellipsis when it was cut. */
export function clip(text: string, room: number): string {
  const t = oneSpace(text);
  return t.length > room ? `${t.slice(0, room - 1).replace(/[\s,;:.]+\S*$/, '')}…` : t;
}
