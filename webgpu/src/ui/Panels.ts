import type { Disposable } from '../core/ResourceScope';
import { button, h, stops, type Child } from './dom';

export interface Panel { readonly element: HTMLElement; readonly open: boolean; /** Where its contents go. */ readonly body: HTMLElement; /** Calls it something else. */ name(title: string): void; show(): void; hide(refocus?: boolean): void; toggle(): void; /** Gives the keyboard to the control that opens it. */ back(): void }

/** Small windows over the home: beside the dock on a wide screen, sheets from the bottom on a phone. One at a time; the home stays in reach behind them. */
export class Panels implements Disposable {
  private readonly all = new Map<string, { panel: Panel; trigger: HTMLElement | null }>();
  private current: string | null = null;
  /** Runs when one has opened or closed. */
  readonly onChange = new Set<() => void>();

  constructor(private readonly parent: HTMLElement) {}

  get active(): string | null { return this.current; }

  /** `triggers` open and close it, and the one on the screen gets the keyboard back. `side` is the edge of the screen it belongs to. */
  add(id: string, title: string, triggers: readonly HTMLElement[], side: 'dock' | 'top', body: Child[], opened: (open: boolean) => void = () => {}): Panel {
    const content = h('div', { class: 'panel-body' }, ...body), heading = h('h2', { id: `panel-${id}`, tabindex: -1 }, title);
    const element = h('section', { class: `panel glass panel-${side}`, role: 'dialog', 'aria-labelledby': `panel-${id}`, 'data-panel': id, hidden: true },
      h('header', { class: 'panel-head' }, heading, button({ icon: 'close', label: 'Close', class: 'tool', press: () => panel.hide() })), content);
    // On a phone some are rows under More, which is closed by then.
    const opener = (): HTMLElement | null | undefined => [...triggers, this.all.get('more')?.trigger].find((t) => t?.offsetParent);
    const panel: Panel = {
      element, body: content,
      name: (text) => { heading.textContent = text; },
      get open() { return !element.hidden; },
      show: () => {
        if (!element.hidden) return;
        if (this.current) this.all.get(this.current)?.panel.hide(false);
        this.current = id;
        element.hidden = false;
        for (const t of triggers) t.setAttribute('aria-expanded', 'true');
        this.parent.dataset.panel = id;
        opened(true);
        this.changed();
        heading.focus({ preventScroll: true });
      },
      hide: (refocus = true) => {
        if (element.hidden) return;
        const inside = element.contains(document.activeElement);
        element.hidden = true;
        if (this.current === id) { this.current = null; delete this.parent.dataset.panel; }
        for (const t of triggers) t.setAttribute('aria-expanded', 'false');
        opened(false);
        this.changed();
        if (refocus && inside) panel.back();
      },
      toggle: () => { if (element.hidden) panel.show(); else panel.hide(); },
      back: () => opener()?.focus({ preventScroll: true }),
    };
    for (const t of triggers) { t.setAttribute('aria-expanded', 'false'); t.setAttribute('aria-haspopup', 'dialog'); t.addEventListener('click', () => panel.toggle()); }
    // Focus comes back to the control that opened it, not to the start of the page.
    element.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') return;
      const inside = stops(element), last = inside[inside.length - 1];
      if (!event.shiftKey && document.activeElement === last) { const t = opener(); if (t) { event.preventDefault(); t.focus(); } }
    });
    this.parent.append(element);
    this.all.set(id, { panel, trigger: triggers[0] ?? null });
    return panel;
  }

  get(id: string): Panel | undefined { return this.all.get(id)?.panel; }
  /** Closes the one that is open. Returns whether there was one. */
  close(): boolean { if (!this.current) return false; this.all.get(this.current)?.panel.hide(); return true; }
  private changed(): void { for (const listener of [...this.onChange]) listener(); }
  dispose(): void { this.onChange.clear(); for (const { panel } of this.all.values()) panel.element.remove(); this.all.clear(); this.current = null; }
}
