import { Vector3, type PerspectiveCamera } from 'three/webgpu';
import type { Disposable } from '../core/ResourceScope';
import { button, fill, h, icon, link, stops, type IconName } from './dom';
import type { Act, Tag, Talk } from '../people/Companions';

/** Pixels around a light in which it can be pressed, at least. */
const HAND = 48;
const topic: Record<string, IconName> = {
  'companion:chat': 'left', 'companion:replay': 'list',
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
  private guide: Talk['guide'];
  private readonly optional = button({ label: 'Try your AI model', text: true, icon: 'chat', class: 'btn guide-ai-open', hidden: true,
    'aria-expanded': 'false', press: () => this.reviewing ? this.closeAI() : void this.openAI() });
  private request?: { host: HTMLElement; scroll: number; byline: string; dispose?: () => void };
  private readonly orb = h('i', { class: 'company-orb', 'aria-hidden': 'true' });
  private readonly card: HTMLElement;
  private readonly conversation = h('div', { class: 'card-scroll' }, this.title, this.says, this.asks, this.ways, this.small, this.optional);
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
    if (!talk?.guide || this.guide?.name !== talk.guide.name || this.guide.place !== talk.guide.place || this.guide.question !== talk.guide.question) this.closeAI();
    this.guide = talk?.guide;
    this.optional.hidden = !this.guide;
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
    this.whose.textContent = [talk.whose, this.reviewing ? 'Optional AI' : 'Scripted guide', talk.step].filter(Boolean).join(' · ');
    card.style.setProperty('--hue', String(talk.hue));
    this.title.hidden = talk.title === null;
    this.title.textContent = talk.title ?? '';
    if (this.says.textContent !== talk.says) this.says.textContent = talk.says;
    this.says.hidden = talk.says === '';
    const key = JSON.stringify([talk.asks, talk.ways, talk.small, talk.link]);
    if (key !== this.pressed || fresh) {
      this.pressed = key;
      // Keep the two ways to start together, even on a short phone. The
      // headset still gets the original, separately grouped controls.
      const shape = talk.asks[0]?.id === 'companion:story' ? talk.ways.find(a => a.id === 'companion:shape') : undefined;
      const asks = shape ? [talk.asks[0], shape, ...talk.asks.slice(1)] : talk.asks;
      const ways = talk.ways.filter(a => a !== shape);
      fill(this.asks, ...asks.map((a) => this.act(a)));
      fill(this.ways, ...ways.map((a) => this.act(a)));
      fill(this.small, talk.small.join(' '), talk.link && ' ', talk.link && link(talk.link.href, talk.link.label, { class: 'more-link', icon: 'out', target: '_blank', rel: 'noopener noreferrer' }));
      this.asks.hidden = talk.asks.length === 0;
      this.ways.hidden = ways.length === 0;
    }
    if (fresh) { this.before = document.activeElement; holder.append(card); parent.dataset.company = ''; }
    // A question can be several screens below its answer on a phone.
    // Redraws of the same reply must leave the reader where they are.
    if (newReply && !this.reviewing) this.conversation.scrollTop = 0;
    // The button that had the keyboard may be gone; the next to be pressed gets it.
    if (focus || (held && !this.focused)) (fresh ? this.head : stops(this.asks)[0] ?? this.head).focus({ preventScroll: true });
  }
  get reviewing(): boolean { return !!this.request; }

  private readonly fitKeyboard = (): void => {
    const view = window.visualViewport;
    if (!view || !this.reviewing) return;
    this.holder.style.setProperty('--guide-space', view.height + 'px');
    this.holder.style.setProperty('--guide-keyboard', Math.max(0, innerHeight - view.height - view.offsetTop) + 'px');
  };

  /** The UI is loaded on demand. Keep the original card and its scroll position
   * while the visitor reviews the single public question. A different guide,
   * close, quality rebuild or XR session invalidates any outstanding import. */
  private async openAI(): Promise<void> {
    const guide = this.guide;
    if (!this.open || !guide || this.request || document.hidden) return;
    const host = h('div', { class: 'guide-ai-slot' }, 'Loading model settings…');
    this.request = { host, scroll: this.conversation.scrollTop, byline: this.whose.textContent ?? '' };
    this.whose.textContent = guide.role + ' · Optional AI';
    this.optional.setAttribute('aria-expanded', 'true');
    fill(this.optional, icon('left'), 'Back to guide');
    this.holder.dataset.review = '';
    window.visualViewport?.addEventListener('resize', this.fitKeyboard);
    window.visualViewport?.addEventListener('scroll', this.fitKeyboard);
    this.fitKeyboard();
    this.conversation.append(host);
    this.conversation.scrollTop = 0;
    host.addEventListener('guide-ai-close', () => { if (this.request?.host === host) this.closeAI(); });
    try {
      const { mountGuideAI } = await import('../harbour/guideAI');
      if (this.request?.host !== host) return;
      if (!this.open || document.hidden) { this.closeAI(); return; }
      host.replaceChildren();
      this.request.dispose = mountGuideAI(host, guide);
    } catch {
      if (this.request?.host === host) host.textContent = 'Model setup is unavailable. Return to your guide to continue offline.';
    }
  }

  closeAI(): void {
    const pending = this.request;
    if (!pending) return;
    this.request = undefined;
    window.visualViewport?.removeEventListener('resize', this.fitKeyboard);
    window.visualViewport?.removeEventListener('scroll', this.fitKeyboard);
    pending.dispose?.();
    pending.host.remove();
    this.whose.textContent = pending.byline;
    delete this.holder.dataset.review;
    this.optional.setAttribute('aria-expanded', 'false');
    fill(this.optional, icon('chat'), 'Try your AI model');
    this.conversation.scrollTop = pending.scroll;
    this.optional.focus({ preventScroll: true });
  }

  private act({ id, label, first }: Act): HTMLElement { return h('button', { type: 'button', class: first ? 'btn primary' : 'btn', 'data-id': id, on: { click: () => this.on.press(id) } }, !first && topic[id] && icon(topic[id]), h('span', null, label), first && icon('arrow')); }

  /** Goes to the button above or below, for a gamepad. */
  step(by: 1 | -1): void { const list = stops(this.conversation), at = list.indexOf(document.activeElement as HTMLElement); list[at < 0 ? 0 : (at + by + list.length) % list.length]?.focus(); }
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
