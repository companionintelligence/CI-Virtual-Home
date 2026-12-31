import { Vector3, type PerspectiveCamera } from 'three/webgpu';
import type { Disposable } from '../core/ResourceScope';
import { button, fill, h, icon, link, stops, type IconName } from './dom';
import type { Act, Tag, Talk } from '../people/Companions';

/** Pixels around a light in which it can be pressed, at least. */
const HAND = 48;
const topic: Record<string, IconName> = {
  'companion:ask-do': 'list', 'companion:ask-hears': 'sound', 'companion:ask-never': 'shield',
  'companion:ask-decides': 'check', 'companion:ask-show': 'play', 'companion:round': 'walk', 'companion:shape': 'companion',
};

/** A conversation on the page: the card of whom one talks to, and the names over the lights in the picture. */
export class CompanionCard implements Disposable {
  private readonly holder = h('div', { class: 'company-card' });
  private readonly names = h('div', { class: 'company-tags' });
  private readonly root = h('div', { class: 'company' }, this.names, this.holder);
  private readonly tags = new Map<string, { element: HTMLButtonElement; words: HTMLElement; shown: string }>();
  private readonly says = h('p', { class: 'company-says', 'aria-live': 'polite' });
  private readonly head = h('h2', { id: 'company-name', tabindex: -1 });
  private readonly whose = h('p', { class: 'company-whose' });
  private readonly title = h('h3', { class: 'company-title' });
  private readonly asks = h('div', { class: 'company-asks' });
  private readonly ways = h('div', { class: 'company-ways' });
  private readonly small = h('p', { class: 'fine' });
  private readonly orb = h('i', { class: 'company-orb', 'aria-hidden': 'true' });
  private readonly card: HTMLElement;
  private readonly conversation = h('div', { class: 'card-scroll' }, this.title, this.says, this.asks, this.ways, this.small);
  private asked: HTMLElement | null = null;
  private before: Element | null = null;
  private pressed = '';
  private readonly spare = new Vector3();

  /** `press` is told what was pressed, `close` that the card was closed, `meet` whose light was touched. */
  constructor(private readonly parent: HTMLElement, private readonly on: { press(id: string): void; close(): void; meet(id: string): void }) {
    this.card = h('section', { class: 'card glass', role: 'dialog', 'aria-labelledby': 'company-name' },
      h('header', { class: 'company-head' }, this.orb, h('div', null, this.head, this.whose), button({ icon: 'close', label: 'Close', class: 'tool', press: () => on.close() })),
      this.conversation);
    parent.append(this.root);
  }

  /** One line for a newcomer, with a button to go and say hello. Null takes it away. */
  invite(words: { says: string; press: string; close: string } | null, hues: readonly number[] = [], press: () => void = () => {}): void {
    this.asked?.remove();
    this.asked = null;
    if (!words) { delete this.parent.dataset.invites; return; }
    this.asked = h('aside', { class: 'company-invite glass', 'aria-label': words.says },
      h('span', { class: 'company-lights', 'aria-hidden': 'true' }, ...hues.map((hue) => { const light = h('i', { class: 'company-orb' }); light.style.setProperty('--hue', String(hue)); return light; })),
      h('p', { role: 'status' }, words.says), h('button', { type: 'button', class: 'btn primary', on: { click: () => { this.invite(null); press(); } } }, icon('chat'), h('span', null, words.press)), button({ icon: 'close', label: words.close, class: 'tool', press: () => this.invite(null) }));
    this.parent.dataset.invites = '';
    this.root.append(this.asked);
  }

  get open(): boolean { return this.card.isConnected; }
  get focused(): boolean { return this.card.contains(document.activeElement); }

  /** Shows what there is to say, or with null nothing. */
  show(talk: Talk | null, focus = false): void {
    const { card, holder, parent } = this;
    if (!talk) {
      if (!this.open) return;
      const back = this.focused ? this.before : null;
      card.remove();
      delete parent.dataset.company;
      if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
      return;
    }
    const fresh = !this.open, held = this.asks.contains(document.activeElement) || this.ways.contains(document.activeElement);
    const newReply = fresh || this.head.textContent !== talk.name || this.says.textContent !== talk.says || this.title.textContent !== (talk.title ?? '');
    this.head.textContent = talk.name;
    this.whose.textContent = [talk.whose, 'Scripted guide', talk.step].filter(Boolean).join(' · ');
    card.style.setProperty('--hue', String(talk.hue));
    this.title.hidden = talk.title === null;
    this.title.textContent = talk.title ?? '';
    if (this.says.textContent !== talk.says) this.says.textContent = talk.says;
    this.says.hidden = talk.says === '';
    const key = JSON.stringify([talk.asks, talk.ways, talk.small, talk.link]);
    if (key !== this.pressed || fresh) {
      this.pressed = key;
      fill(this.asks, ...talk.asks.map((a) => this.act(a)));
      fill(this.ways, ...talk.ways.map((a) => this.act(a)));
      fill(this.small, talk.small.join(' '), talk.link && ' ', talk.link && link(talk.link.href, talk.link.label, { class: 'more-link' }));
      this.asks.hidden = talk.asks.length === 0;
      this.ways.hidden = talk.ways.length === 0;
    }
    if (fresh) { this.before = document.activeElement; holder.append(card); parent.dataset.company = ''; }
    // A question can be several screens below its answer on a phone.
    // Redraws of the same reply must leave the reader where they are.
    if (newReply) this.conversation.scrollTop = 0;
    // The button that had the keyboard may be gone; the next to be pressed gets it.
    if (focus || (held && !this.focused)) (fresh ? this.head : stops(this.asks)[0] ?? this.head).focus({ preventScroll: true });
  }
  private act({ id, label, first }: Act): HTMLElement { return h('button', { type: 'button', class: first ? 'btn primary' : 'btn', 'data-id': id, on: { click: () => this.on.press(id) } }, !first && topic[id] && icon(topic[id]), h('span', null, label), first && icon('arrow')); }

  /** Goes to the button above or below, for a gamepad. */
  step(by: 1 | -1): void { const list = [...stops(this.asks), ...stops(this.ways)], at = list.indexOf(document.activeElement as HTMLElement); list[at < 0 ? 0 : (at + by + list.length) % list.length]?.focus(); }
  /** Presses the one that has the keyboard. */
  choose(): boolean { const { activeElement: e } = document; if (!(e instanceof HTMLButtonElement) || !this.card.contains(e)) return false; e.click(); return true; }

  /** Puts the names over the lights. */
  place(tags: readonly Tag[], camera: PerspectiveCamera, width: number, height: number): void {
    for (const [id, tag] of this.tags) if (!tags.some((t) => t.id === id)) { tag.element.remove(); this.tags.delete(id); }
    const p = this.spare, tan = 1 / camera.projectionMatrix.elements[5]!;
    for (const { id, name, doing, at, greeting, size } of tags) {
      let tag = this.tags.get(id);
      if (!tag) { const words = h('span'), element = h('button', { type: 'button', class: 'company-tag', on: { click: () => this.on.meet(id) } }, h('i'), words); tag = { element, words, shown: '' }; this.tags.set(id, tag); this.names.append(element); }
      const far = -p.copy(at).applyMatrix4(camera.matrixWorldInverse).z;
      p.applyMatrix4(camera.projectionMatrix);
      const { element, words } = tag, key = `${greeting ?? ''}|${doing}`, seen = far > 0.2 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05;
      element.hidden = !seen;
      if (!seen) continue;
      if (key !== tag.shown) { tag.shown = key; words.textContent = greeting ?? name; element.toggleAttribute('data-greets', greeting !== null); element.setAttribute('aria-label', `Talk to ${name}, ${doing}`); element.title = `${name}, ${doing}`; if (greeting) words.setAttribute('role', 'status'); else words.removeAttribute('role'); }
      const reach = Math.max(HAND, size * 2.6 / (far * tan) * height), x = (p.x + 1) / 2 * width, y = (1 - p.y) / 2 * height;
      element.style.cssText = `--reach:${reach.toFixed(0)}px;transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  }

  /** The middle of what the card leaves free of the picture, from -1 to 1 to the right and up. */
  free(): { x: number; y: number } {
    if (!this.open) return { x: 0, y: 0 };
    const { left, right, top, width } = this.holder.getBoundingClientRect(), { innerWidth: w, innerHeight: high } = window;
    return width > w * 0.7 ? { x: 0, y: 1 - (56 + top) / high } : left < w / 3 ? { x: Math.min(0.42, right / w), y: 0.04 } : { x: -Math.min(0.42, (w - left) / w), y: 0.04 };
  }

  dispose(): void { this.show(null); this.invite(null); this.root.remove(); delete this.parent.dataset.company; }
}
