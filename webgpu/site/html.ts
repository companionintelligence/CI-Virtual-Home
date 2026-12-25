// Text that goes into a page is escaped unless it is already `Html`, so a string from the data can never open a tag.
export class Html {
  constructor(readonly text: string) {}
  toString(): string { return this.text; }
}
export type Part = Html | string | number | false | null | undefined | readonly Part[];

export const escape = (value: unknown): string => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const raw = (text: string): Html => new Html(text);

function flat(part: Part): string {
  if (part === false || part === null || part === undefined) return '';
  if (part instanceof Html) return part.text;
  if (Array.isArray(part)) return part.map(flat).join('');
  return escape(part);
}
export function html(strings: TemplateStringsArray, ...parts: Part[]): Html {
  return new Html(strings.reduce((out, s, i) => out + s + (i < parts.length ? flat(parts[i]) : ''), ''));
}
/** Attributes, with a missing or false one left out and `true` written as a bare name. */
export function attrs(values: Record<string, string | number | boolean | null | undefined>): Html {
  return raw(Object.entries(values).map(([name, v]) =>
    v === undefined || v === null || v === false ? '' : v === true ? ` ${name}` : ` ${name}="${escape(v)}"`).join(''));
}
export const plain = (h: Html | string): string => String(h)
  .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
