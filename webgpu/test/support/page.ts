import { vi } from 'vitest';

type Child = Piece | string;
const dashed = (key: string): string => `data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/** As much of an element as the page asks for: it holds others, has names, words and listeners, and can have the keyboard. It has no size and no look, and what happens to it is not heard further up. */
export class Piece extends EventTarget {
  readonly attributes: Record<string, string> = {};
  readonly children: Child[] = [];
  readonly style = { setProperty: (): void => {} };
  readonly dataset = new Proxy<Record<string, string>>({}, {
    get: (_, key) => this.attributes[dashed(String(key))], set: (_, key, value) => { this.attributes[dashed(String(key))] = String(value); return true; }, deleteProperty: (_, key) => delete this.attributes[dashed(String(key))],
  });
  parent: Piece | null = null;
  inert = false; offsetParent = null; offsetHeight = 0;

  constructor(readonly localName: string) { super(); }

  get hidden(): boolean { return 'hidden' in this.attributes; }
  set hidden(on: boolean) { if (on) this.attributes.hidden = ''; else delete this.attributes.hidden; }
  get href(): string { return this.attributes.href ?? ''; }
  set href(to: string) { this.attributes.href = to; }
  get textContent(): string { return this.children.map((c) => (typeof c === 'string' ? c : c.textContent)).join(''); }
  set textContent(text: string) { this.replaceChildren(text); }

  setAttribute(name: string, value: string): void { this.attributes[name] = value; }
  getAttribute(name: string): string | null { return this.attributes[name] ?? null; }
  append(...children: Child[]): void { for (const c of children) { if (c instanceof Piece) { c.remove(); c.parent = this; } this.children.push(c); } }
  replaceChildren(...children: Child[]): void { for (const c of [...this.children]) if (c instanceof Piece) c.remove(); this.children.length = 0; this.append(...children); }
  replaceWith(other: Piece): void { this.after(other); this.remove(); }
  after(...others: Piece[]): void { const { parent } = this; for (const o of others.reverse()) { o.remove(); o.parent = parent; parent?.children.splice(parent.children.indexOf(this) + 1, 0, o); } }
  remove(): void { this.parent?.children.splice(this.parent.children.indexOf(this), 1); this.parent = null; }
  contains(other: Piece | null): boolean { return other !== null && (other === this || this.contains(other.parent)); }

  /** Knows a tag, a class, an attribute and `:not()`, one or several of them on the same element. */
  matches(selector: string): boolean {
    return selector.split(/,(?![^(]*\))/).some((one) => {
      const parts = one.trim().match(/^[a-z]\w*|\.[\w-]+|\[[\w-]+(?:=[\w-]+)?\]|:not\([^)]*\)/g) ?? [];
      return parts.join('') === one.trim() && parts.every((part) => {
        if (part.startsWith(':not')) return !this.matches(part.slice(5, -1));
        if (part.startsWith('.')) return (this.attributes.class ?? '').split(' ').includes(part.slice(1));
        const [name, value] = part.replace(/^\[|\]$/g, '').split('=');
        return part.startsWith('[') ? name! in this.attributes && (value === undefined || this.attributes[name!] === value) : part === this.localName;
      });
    });
  }
  closest(selector: string): Piece | null { return this.matches(selector) ? this : this.parent?.closest(selector) ?? null; }
  querySelectorAll(selector: string): Piece[] { return this.children.flatMap((c) => (typeof c === 'string' ? [] : [...(c.matches(selector) ? [c] : []), ...c.querySelectorAll(selector)])); }
  querySelector(selector: string): Piece | null { return this.querySelectorAll(selector)[0] ?? null; }

  focus(): void { Object.assign(document, { activeElement: this }); }
  click(): void { this.dispatchEvent(new Event('click')); }
  getContext(): unknown { return anything(); }
  getBoundingClientRect(): object { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
}

/** Has whatever is asked of it, and does nothing whatever it is told. */
export const anything = (): any => new Proxy(() => {}, { get: (_, key) => (key === 'then' ? undefined : key === Symbol.toPrimitive ? () => 0 : key === Symbol.iterator ? () => [][Symbol.iterator]() : anything()), apply: () => anything() });

/** A wide page without a browser, until `vi.unstubAllGlobals()`. `full` says whether it may fill the screen. */
export function openPage(full = true): EventTarget & { body: Piece; activeElement: Piece; fullscreenElement: Piece | null; exitFullscreen(): Promise<void> } {
  const body = new Piece('body'), html = new Piece('html'), nothing = (): number => 0;
  const show = (element: Piece | null): Promise<void> => { page.fullscreenElement = element; page.dispatchEvent(new Event('fullscreenchange')); return Promise.resolve(); };
  const page = Object.assign(new EventTarget(), {
    body, documentElement: Object.assign(html, { requestFullscreen: () => show(html) }), activeElement: body, fullscreenEnabled: full, fullscreenElement: null as Piece | null, exitFullscreen: () => show(null),
    createElement: (tag: string) => new Piece(tag), createElementNS: (_: string, tag: string) => new Piece(tag),
  });
  const browser = {
    document: page, Element: Piece, HTMLElement: Piece, ResizeObserver: class { observe = nothing; disconnect = nothing; }, requestAnimationFrame: nothing, cancelAnimationFrame: nothing, innerWidth: 1440, innerHeight: 900,
    window: Object.assign(new EventTarget(), { innerWidth: 1440, innerHeight: 900, setTimeout, clearTimeout, setInterval: nothing, clearInterval: nothing, matchMedia: () => Object.assign(new EventTarget(), { matches: true }) }),
  };
  for (const [name, value] of Object.entries(browser)) vi.stubGlobal(name, value);
  return page;
}
