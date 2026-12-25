// What every test reads: each page once, its tags, and the words a visitor sees.
import { renderPage, routes } from '../render.ts';

/** Every page by its address, written as the development server writes it: a source is its own address. */
export const pages: ReadonlyMap<string, string> = new Map(routes.map(r => [r, renderPage(r, (source, root) => root + source)!]));
/** The pages a visitor reads: not the 404 page or the door from the old player. */
export const read = [...pages.keys()].filter(r => r !== '404' && r !== 'room-creator');

export interface Tag { name: string; at: Readonly<Record<string, string>> }
const decode = (s: string): string => s.replace(/&quot;/g, '"').replace(/&#39;/g, '\'').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/** The opening tags of a page: the generator writes every attribute in double quotes, or with no value. */
export function tagsOf(page: string): Tag[] {
  const markup = page.replace(/(<script[^>]*>)[\s\S]*?<\/script>/g, '$1');
  return [...markup.matchAll(/<([a-z][a-z0-9-]*)((?:\s+[^\s=>"/]+(?:="[^"]*")?)*)\s*\/?>/g)].map(([, name, rest]) => ({
    name, at: Object.fromEntries([...rest.matchAll(/([^\s=>"/]+)(?:="([^"]*)")?/g)].map(([, key, value]) => [key, decode(value ?? '')])),
  }));
}
/** What stands on the page, without scripts and drawings. */
export const wordsOf = (page: string): string => decode(page.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
/** The text of each element with this attribute. */
export const markedWith = (page: string, attribute: string): [value: string, text: string][] =>
  [...page.matchAll(new RegExp(`<([a-z0-9]+)[^>]*\\s${attribute}="([^"]*)"[^>]*>([\\s\\S]*?)</\\1>`, 'g'))].map(([, , value, inner]) => [decode(value), wordsOf(inner)]);
