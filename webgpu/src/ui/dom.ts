export type Child = Node | string | number | null | undefined | false;
type Handlers = { [K in keyof HTMLElementEventMap]?: (event: HTMLElementEventMap[K]) => void };
export type Props = Record<string, unknown> & { class?: string | undefined; on?: Handlers };

/** An element with attributes, handlers under `on`, and children. An attribute that is false or missing is left out. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props | null = null, ...children: Child[]): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (name === 'on') for (const [type, handler] of Object.entries(value as Record<string, EventListener>)) element.addEventListener(type, handler);
    else element.setAttribute(name, value === true ? '' : String(value));
  }
  put(element, ...children);
  return element;
}
const shown = (child: Child): child is Node | string | number => child !== null && child !== undefined && child !== false;
export const put = (parent: Element, ...children: Child[]): void => { parent.append(...children.filter(shown).map((c) => (typeof c === 'number' ? String(c) : c))); };
/** Replaces what is in an element. */
export const fill = (parent: Element, ...children: Child[]): void => { parent.replaceChildren(...children.filter(shown).map((c) => (typeof c === 'number' ? String(c) : c))); };

/** Line drawings on a 24 unit grid. */
const LINES = {
  book: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  send: '<path d="m21 3-7 18-3-8-8-3L21 3ZM11 13 21 3"/>',
  chat: '<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M7 9h10M7 13h6"/>',
  device: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v3M8 20h8"/>',
  shield: '<path d="m12 3 8 3v5c0 4-3 8-8 10-5-2-8-6-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
  apps: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke-linejoin="round"/>', pause: '<path d="M8.5 5v14M15.5 5v14" stroke-width="3"/>',
  next: '<path d="M5 5.5v13l9.5-6.5z" fill="currentColor" stroke-linejoin="round"/><path d="M18.5 5.5v13" stroke-width="2.4"/>', back: '<path d="M19 5.5v13L9.5 12z" fill="currentColor" stroke-linejoin="round"/><path d="M5.5 5.5v13" stroke-width="2.4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>', more: '<path d="M6 9.5l6 6 6-6"/>', less: '<path d="M6 14.5l6-6 6 6"/>', arrow: '<path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5"/>', left: '<path d="M19.5 12h-15M11 5.5 4.5 12l6.5 6.5"/>', out: '<path d="M8 7h9v9M17 7 6.5 17.5"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  orbit: '<path d="M7 13.5 12 9l5 4.5V18H7z"/><path d="M19.5 9.6c1.3 1 2 2.1 2 3.4 0 3.6-4.3 6.5-9.5 6.500S2.5 16.6 2.5 13c0-3.2 3.3-5.8 7.6-6.4"/><path d="M8 3.800l2.7 2.7-2.7 2.7"/>',
  walk: '<circle cx="13" cy="4.6" r="1.9"/><path d="M8 11.500l3-3 2.6.6 1.8 3 3 1M12.8 9.500l-1.4 4.8 3 2.7.8 4.500M11.3 14.3 9.8 18 6.5 21"/>',
  photo: '<path d="M4 8h3.400l1.5-2.500h6.200L16.6 8H20v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
  knife: '<g transform="rotate(-45 12 12)"><path d="M10.500 9h12.800c-.8 4.200-5 6.500-12.800 6.500z" fill="currentColor" stroke-linejoin="round"/><path d="M10.500 9.500H2.400a1.400 1.400 0 0 0-1.400 1.400v1.700A1.400 1.400 0 0 0 2.400 14h8.100"/></g>',
  flip: '<path d="M12 3.500v17" stroke-dasharray="2.500 2.500"/><path d="M8.500 7.500 3.500 17h5zM15.500 7.500l5 9.500h-5z"/>',
  turn: '<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500V8H15"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.5 12H5M19 12h2.500M5.3 5.300l1.8 1.800M16.9 16.900l1.8 1.800M5.3 18.700l1.8-1.800M16.9 7.100l1.8-1.8"/>',
  cloud: '<path d="M7 18.500a4.2 4.2 0 0 1-.4-8.4 5.6 5.6 0 0 1 10.9 1.3 3.6 3.6 0 0 1-.6 7.100z"/>',
  low: '<path d="M7 15.500a5 5 0 0 1 10 0M12 4v3.500M4.2 8.700l2.2 1.700M19.8 8.700l-2.2 1.700M2.5 15.500h2M19.5 15.500h2M4 19.500h16"/>',
  moon: '<path d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z"/>',
  rooms: '<path d="M4 4.500h16v15H4zM4 12h7M11 4.500V9M11 14.500v5M15.5 12H20"/>',
  tune: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="8.5" cy="17" r="2.3"/>',
  share: '<path d="M12 14.500V3.500M7.5 7.5 12 3.500l4.5 4M6 11H4.500v9.500h15V11H18"/>',
  companion: '<circle cx="12" cy="12" r="4.8"/><path d="M7.6 14.100C4.400 16.100 2.500 18.100 3.100 19.100c.9 1.500 6.700-.7 12-4.100s8.700-7.200 7.800-8.600c-.6-1-3.300-.5-6.600.9"/>',
  scene: '<circle cx="8" cy="7.500" r="2.7"/><circle cx="16.4" cy="7.500" r="2.7"/><path d="M3 19.500c0-4 2.100-6.500 5-6.500s5 2.500 5 6.500M14 13.500a4.700 4.700 0 0 1 2.4-.5c2.700 0 4.600 2.500 4.600 6.500"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.300c.3-1.5 1.3-2.3 2.6-2.3 1.5 0 2.6 1 2.6 2.3 0 1.9-2.6 2-2.6 4.2"/><path d="M12.1 16.800v.1" stroke-width="2.4"/>',
  vr: '<path d="M3.5 7.500h17v9.500h-5.700l-1.3-2.500h-3L9.2 17H3.500z"/><path d="M7 11.500h2M15 11.500h2"/>',
  ar: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M12 7.500l4 2.300v4.500l-4 2.3-4-2.300V9.800zM8 9.800l4 2.3 4-2.300M12 12.100v4.5"/>',
  sound: '<path d="M4 9.500v5h3.500l5 4v-13l-5 4zM16 9a4.5 4.5 0 0 1 0 6M18.5 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500l5 4v-13l-5 4zM16.5 9.500l5 5M21.5 9.500l-5 5"/>',
  list: '<path d="M9 6.500h11M9 12h11M9 17.500h11"/><path d="M4.5 6.500v.1M4.5 12v.1M4.5 17.500v.1" stroke-width="2.6"/>',
  full: '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>', window: '<path d="M9 4.5V9H4.5M19.5 9H15V4.5M15 19.5V15h4.5M4.5 15H9v4.5"/>',
  home: '<path d="M4 11.5 12 5l8 6.500M6.5 10v9h11v-9"/>', replay: '<path d="M5 12a7 7 0 1 0 2.3-5.200M5 4.500v4h4"/>', dots: '<path d="M5.5 12v.1M12 12v.1M18.5 12v.1" stroke-width="3"/>', plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5 20 20"/>',
} as const;
export type IconName = keyof typeof LINES;
export function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'icon');
  svg.innerHTML = LINES[name];
  return svg;
}

export interface ButtonProps { icon?: IconName; label: string; /** Shown beside the icon; without it the label is only read out. */ text?: boolean; class?: string; press(event: MouseEvent): void; [attribute: string]: unknown }
/** A button with an icon, a text or both. */
export function button({ icon: name, label, text = false, class: kind = 'btn', press, ...rest }: ButtonProps): HTMLButtonElement {
  return h('button', { type: 'button', class: kind, 'aria-label': text ? null : label, title: text ? null : label, ...rest, on: { click: press } }, name && icon(name), text && h('span', null, label));
}
/** A link that leaves the page. Relative ones carry an ad's tags along, see portal/campaign.js. */
export function link(href: string, label: string, { icon: name, class: kind = 'btn', ...rest }: { icon?: IconName; class?: string; [attribute: string]: unknown } = {}): HTMLAnchorElement {
  const away = /^https?:/.test(href);
  return h('a', { href, class: kind, 'data-campaign': !away, ...(away && { target: '_blank', rel: 'noopener' }), ...rest }, h('span', null, label), name && icon(name));
}

export interface Option { id: string; name: string; /** What is written on it when the name does not fit. */ short?: string; disabled?: boolean }
/** Buttons of which one is chosen. Together they are one stop for the keyboard, and the arrow keys go through them. */
export interface Choice { readonly element: HTMLElement; offer(options: readonly Option[]): void; check(id: string | null): void }
export function choice(label: string, kind: string, choose: (id: string) => void): Choice {
  const element = h('div', { class: kind, role: 'radiogroup', 'aria-label': label });
  let chosen: string | null = null;
  const all = (): HTMLButtonElement[] => [...element.querySelectorAll('button')], open = (): HTMLButtonElement[] => all().filter((b) => !b.disabled);
  const check = (id: string | null): void => {
    chosen = id;
    const stop = open().find((b) => b.dataset.id === id) ?? open()[0];
    for (const b of all()) { b.setAttribute('aria-checked', String(b.dataset.id === id)); b.tabIndex = b === stop ? 0 : -1; }
  };
  element.addEventListener('keydown', (event) => {
    const list = open(), at = list.indexOf(event.target as HTMLButtonElement), step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key], to = event.key === 'Home' ? 0 : event.key === 'End' ? list.length - 1 : step === undefined || at < 0 ? -1 : (at + step + list.length) % list.length;
    if (to < 0) return;
    event.preventDefault(); event.stopPropagation();
    list[to]!.focus();
    list[to]!.click();
  });
  return {
    element, check,
    offer: (options) => { fill(element, ...options.map(({ id, name, short = name, disabled = false }) => h('button', { type: 'button', role: 'radio', 'data-id': id, disabled, 'aria-label': short === name ? null : name, title: short === name ? null : name, on: { click: () => choose(id) } }, h('span', null, short)))); check(chosen); },
  };
}

/** What one does here to something on the screen. */
export const tapOrClick = (): 'Tap' | 'Click' => (window.matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click');

/** Everything in an element that the keyboard can reach. */
export const stops = (element: Element): HTMLElement[] => [...element.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,summary,[tabindex="0"]')].filter((e) => e.offsetParent !== null);
