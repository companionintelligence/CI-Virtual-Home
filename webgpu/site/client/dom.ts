export const one = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T | null => root.querySelector<T>(selector);
export const all = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] => [...root.querySelectorAll<T>(selector)];
/** For comparing what someone types with what is there: no case, no accents, single spaces. */
export const folded = (text: string): string => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
/** Brings the current item of a sideways strip to its middle, without moving the page. */
export function centre(strip: Element, item: Element): void {
  const s = strip.getBoundingClientRect(), i = item.getBoundingClientRect();
  strip.scrollBy({ left: i.left + i.width / 2 - s.left - s.width / 2, behavior: 'instant' });
}
/** A click that should do what the script says, not one that opens a tab. */
export const plainClick = (e: MouseEvent): boolean => !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

type Child = Node | string | null | false | undefined;
export function make<K extends keyof HTMLElementTagNameMap>(tag: K, attributes: Record<string, string> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children.filter((c): c is Node | string => !!c));
  return node;
}
export function icon(name: string): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}
/** Escape closes a dialog by itself; its button and a click beside it do too, and the focus goes back to what opened it. */
export function closable(dialog: HTMLDialogElement, onClose?: () => void): void {
  let opener: Element | null = null;
  new MutationObserver(() => { if (dialog.open) opener = document.activeElement === dialog || dialog.contains(document.activeElement) ? opener : document.activeElement; }).observe(dialog, { attributeFilter: ['open'] });
  dialog.addEventListener('click', (e) => {
    const at = e.target as Element, box = dialog.getBoundingClientRect();
    const beside = at === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom);
    if (beside || at.closest('[data-close]')) dialog.close();
  });
  dialog.addEventListener('close', () => { onClose?.(); if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true }); });
}

/** Shows the first `size` of the entries that match (or all of them), and more when asked. Only that button moves the focus: a list that narrows must not take it from the search. */
export function shelf(o: { entries: readonly HTMLElement[]; size: number; more: HTMLButtonElement | null; whole?: boolean }): (matching: readonly HTMLElement[], all?: boolean) => void {
  let matching = o.entries, shown = 0;
  const show = (count: number): void => {
    const visible = new Set(matching.slice(0, count));
    shown = visible.size;
    for (const entry of o.entries) entry.hidden = !visible.has(entry);
    if (o.more) o.more.hidden = shown >= matching.length;
  };
  o.more?.addEventListener('click', () => {
    const next = matching[shown];
    show(o.whole ? matching.length : shown + o.size);
    next?.querySelector<HTMLElement>('a.cover')?.focus({ preventScroll: true });
  });
  o.entries[0]?.parentElement?.setAttribute('data-live', '');
  return (list, whole = false) => { matching = list; show(whole ? list.length : o.size); };
}
/** The search text is kept with the visit, never in the address: a shared link or a referrer does not carry what someone typed. */
export const remembered = {
  read: (): string => (history.state as { search?: string } | null)?.search ?? '',
  write: (search: string): void => history.replaceState({ ...history.state as object | null, search }, ''),
};

/** Somebody who asked for less data gets the pictures that are in the page, and no more (the class is set in the page's head, components/layout.ts). */
export const lean = (): boolean => document.documentElement.classList.contains('lean');
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** The same picture in another state: another file in the same sizes and the same place. It is there once it can be drawn at once. */
export async function sibling(of: HTMLImageElement, file: string): Promise<HTMLImageElement> {
  const img = of.cloneNode() as HTMLImageElement, src = of.getAttribute('src')!, own = src.split('/').pop()!;
  img.removeAttribute('fetchpriority');
  img.loading = 'eager';
  // A phone that is turned gets a larger copy: it is drawn in the same frame, not after an empty one.
  img.decoding = 'sync';
  img.alt = '';
  img.srcset = of.srcset.replaceAll(own, file);
  img.src = src.replace(own, file);
  await img.decode();
  return img;
}
