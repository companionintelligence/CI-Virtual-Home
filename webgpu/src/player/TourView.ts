import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { button, fill, h, icon } from '../ui/dom';
import type { Panel, Panels } from '../ui/Panels';
import type { Director, TourState } from './Director';
import { layoutOf, leadTo, offsetFor, placeCard, type HalfOf, type Insets, type Layout, type Mark, type Rect, type Room, type Size } from './placement';
import type { Beat, Chapter, Story } from './story';

export interface TourControls { toggle(): void; next(): void; back(): void; goTo(index: number): void; leave(): void; sound(): void; /** The card has another size, or something has opened beside it. */ fit(): void }

const SVG = 'http://www.w3.org/2000/svg';
const MARGIN = 24;
/** Widths in pixels that a card takes when its words are too many for its height. */
const WIDER = [470, 520, 560];

/** The tour on screen: the card, the line to what it talks about, the bar with the stops and the list of chapters. */
export class TourView implements Disposable {
  readonly root: HTMLElement;
  private readonly scope = new ResourceScope();
  private readonly bar: HTMLElement;
  private readonly playButton: HTMLButtonElement;
  private readonly soundButton: HTMLButtonElement;
  private readonly scrubber: HTMLInputElement;
  private readonly count = h('span', { class: 'tour-count', id: 'tour-position' });
  private readonly chapterName = h('span', null);
  private readonly progress = h('i', { class: 'tour-progress', 'aria-hidden': 'true' });
  private readonly voice = h('p', { class: 'vh', 'aria-live': 'polite' });
  private readonly holder = h('div', { class: 'tour-card' });
  private readonly lead = document.createElementNS(SVG, 'svg');
  private readonly line = document.createElementNS(SVG, 'line');
  private readonly pin = h('i', { class: 'pin', 'aria-hidden': 'true' });
  private readonly items: HTMLButtonElement[] = [];
  private readonly chapters: Panel;
  private readonly observer: ResizeObserver;
  /** Stops that are part of the tour, as indices into the story. */
  private told: readonly number[];
  private card: HTMLElement | null = null;
  /** The width of the card where it is not the usual one. */
  private width = '';

  constructor(private readonly parent: HTMLElement, private readonly story: Story, panels: Panels, controls: TourControls) {
    this.told = story.beats.flatMap((b, i) => (b.aside ? [] : [i]));
    this.playButton = button({ icon: 'pause', label: 'Pause', class: 'tool tour-play', press: () => controls.toggle() });
    this.soundButton = button({ icon: 'mute', label: 'Turn sound on', class: 'tool tour-audio', press: () => controls.sound() });
    this.soundButton.hidden = !story.clips;
    const chaptersButton = h('button', { type: 'button', class: 'btn tour-chapters', 'aria-label': 'Chapters', 'aria-describedby': 'tour-position' }, this.count, icon('list'), this.chapterName);
    this.scrubber = h('input', { type: 'range', class: 'range tour-scrub', min: 0, max: this.told.length - 1, step: 1, 'aria-label': 'Stop', style: `--ticks:${this.ticks()}` });
    // Dragging shows where it would go; the camera moves when the thumb is let go.
    this.scrubber.addEventListener('input', () => this.name(this.told[this.scrubber.valueAsNumber]!));
    this.scrubber.addEventListener('change', () => controls.goTo(this.told[this.scrubber.valueAsNumber]!));
    this.bar = h('div', { class: 'tour-bar glass', role: 'group', 'aria-label': 'Tour', hidden: true }, this.progress,
      button({ icon: 'back', label: 'Previous stop', class: 'tool', press: () => controls.back() }), this.playButton, button({ icon: 'next', label: 'Next stop', class: 'tool', press: () => controls.next() }),
      this.scrubber, chaptersButton, this.soundButton, button({ icon: 'close', label: 'Leave the tour', class: 'tool', press: () => controls.leave() }));
    this.lead.setAttribute('class', 'lead'); this.lead.setAttribute('aria-hidden', 'true');
    this.lead.append(this.line);
    this.root = h('div', { class: 'tour' }, this.voice, this.pin, this.holder, this.bar);
    this.root.prepend(this.lead);
    parent.append(this.root);
    this.scope.defer(() => { this.root.remove(); this.chapters.element.remove(); delete this.parent.dataset.tour; });
    this.chapters = panels.add('chapters', 'Chapters', [chaptersButton], 'dock', [this.list(controls)], (open) => { if (open) this.items.find((b) => b.hasAttribute('aria-current'))?.scrollIntoView({ block: 'center' }); });
    const fit = (): void => { this.fade(); if (this.holder.dataset.shown === 'true') controls.fit(); };
    this.observer = new ResizeObserver(fit);
    panels.onChange.add(fit);
    this.scope.defer(() => { this.observer.disconnect(); panels.onChange.delete(fit); });
    this.arrange(null);
  }

  /** Another way through the story: the scrubber has its stops. */
  follow(stops: readonly number[]): void {
    this.told = stops;
    this.scrubber.max = String(stops.length - 1);
    this.scrubber.style.setProperty('--ticks', this.ticks());
    delete this.scrubber.dataset.at;
  }

  /** Captions lie along the bottom of every window. */
  get layout(): Layout { return this.card?.dataset.kind ? 'sheet' : layoutOf(this.window); }
  get window(): Size { return { w: window.innerWidth, h: window.innerHeight }; }
  /** What the bars and an open panel take off the window. */
  get insets(): Insets {
    const top = document.querySelector('.hud-top')?.getBoundingClientRect().bottom ?? 0, card = this.layout === 'card', { w } = this.window, beside = card ? [...this.parent.querySelectorAll('.panel:not([hidden]), .toy:not([hidden])')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.left > w / 2).map((r) => w - r.left + 12) : [];
    return { top: Math.max(0, top) + 12, right: Math.max(MARGIN, ...beside), bottom: card ? 96 : 12, left: MARGIN };
  }

  /** Puts up a card, unseen until `reveal`, so its size is known before the camera leaves. */
  put(card: HTMLElement | null, kind: 'ready' | 'on' | 'ended' | 'moment' | 'off'): void {
    const held = this.holder.contains(document.activeElement);
    this.card = card;
    fill(this.holder, card);
    this.holder.dataset.shown = 'false';
    this.width = this.holder.style.cssText = '';
    this.mark(null);
    this.bar.hidden = kind !== 'on';
    if (kind !== 'on') this.chapters.hide(false);
    this.parent.dataset.tour = kind;
    this.area?.addEventListener('scroll', () => this.fade(), { passive: true });
    // What is in the card may grow while the card itself does not.
    this.observer.disconnect();
    for (const e of [this.holder, ...this.area?.children ?? []]) this.observer.observe(e);
    if (kind !== 'on') return;
    this.suit();
    // The last stop took the keyboard away with its card.
    if (held) this.focusBar();
  }
  private get area(): HTMLElement | null { return this.card?.querySelector<HTMLElement>('.card-scroll') ?? null; }
  /** Gives the words of a stop the room they need: beside the picture a wider card, and where that is not enough narrower margins, with the apps before the text so that they are always seen. */
  suit(): void {
    const { area, card, holder } = this, over = (): boolean => area !== null && area.scrollHeight > area.clientHeight + 2;
    this.width = holder.style.width = '';
    delete card?.dataset.tight;
    if (this.layout === 'card') for (const w of WIDER) if (over() && w > holder.offsetWidth) this.width = holder.style.width = `${w}px`;
    if (card && over()) card.dataset.tight = '';
    this.fade();
  }
  /** Lets the last words that are seen fade out where a card goes on below them. The empty edge under the last ones is nothing to go on to, but for what the bar covers of it. */
  private fade(): void {
    const { area } = this;
    if (!area) return;
    const style = getComputedStyle(area), edge = parseFloat(style.paddingBottom) - parseFloat(style.getPropertyValue('--clear'));
    area.toggleAttribute('data-more', area.scrollTop + area.clientHeight < area.scrollHeight - edge);
  }
  reveal(): void { this.holder.dataset.shown = 'true'; }
  conceal(): void { this.holder.dataset.shown = 'false'; this.mark(null); }

  /** Where a subject goes in the picture so that its card has room. */
  room(side: HalfOf): Room {
    if (!this.card) return { x: 0, y: 0, w: 1, h: 1, beside: false };
    const layout = this.layout, box = this.root.getBoundingClientRect(), { width, height } = this.holder.getBoundingClientRect();
    return offsetFor(layout, this.window, this.insets, layout === 'sheet' ? { w: width, h: this.window.h - Math.min(box.bottom, this.window.h) + height + this.bar.offsetHeight } : { w: width, h: height }, side);
  }

  /** Puts the card beside its subject, both in pixels, or in its usual place when there is none. A line runs to `mark` when there is one. */
  arrange(subject: Rect | null, side: HalfOf = 'left', mark: Mark | null = null): void {
    if (!this.card || this.layout !== 'card' || !subject) { this.holder.style.cssText = ''; this.holder.style.width = this.width; this.mark(null); return; }
    const { width, height } = this.holder.getBoundingClientRect(), at = placeCard(this.window, this.insets, { w: Math.ceil(width), h: Math.ceil(height) }, subject, side, mark ?? undefined);
    this.holder.style.cssText = `${this.width && `width:${this.width};`}left:${Math.round(at.x)}px;top:${Math.round(at.y)}px;right:auto;bottom:auto;translate:none`;
    this.mark(mark ? at.lead : null);
  }
  /** The subject has moved in the picture; the card stays where it is. */
  point(x: number, y: number): void {
    if (this.layout !== 'card' || this.holder.dataset.shown !== 'true') return;
    const { left, top, width, height } = this.holder.getBoundingClientRect();
    this.mark(leadTo({ x: left, y: top, w: width, h: height }, { x, y, w: 0, h: 0 }));
  }
  private mark(lead: { from: [number, number]; to: [number, number] } | null): void {
    this.lead.style.display = this.pin.style.display = lead ? '' : 'none';
    if (!lead) return;
    const { from, to } = lead;
    for (const [name, value] of [['x1', from[0]], ['y1', from[1]], ['x2', to[0]], ['y2', to[1]]] as const) this.line.setAttribute(name, value.toFixed(1));
    this.pin.style.transform = `translate(${to[0].toFixed(1)}px,${to[1].toFixed(1)}px)`;
  }

  /** Shows the tour's state: which stop, and whether it moves on by itself. */
  show(state: Readonly<TourState>, director: Director): void {
    const playing = state.phase === 'playing' && !director.held;
    if (this.playButton.dataset.playing !== String(playing)) {
      this.playButton.dataset.playing = String(playing);
      fill(this.playButton, icon(playing ? 'pause' : 'play'));
      this.playButton.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      this.playButton.title = playing ? 'Pause' : 'Play';
    }
    this.progress.style.transform = `scaleX(${state.progress})`;
    if (this.scrubber.dataset.at === String(state.index)) return;
    this.scrubber.dataset.at = String(state.index);
    this.scrubber.valueAsNumber = this.position(state.index);
    this.scrubber.style.setProperty('--at', `${this.scrubber.valueAsNumber / Math.max(1, this.told.length - 1) * 100}%`);
    this.name(state.index);
    this.items.forEach((b, i) => { if (i === state.index) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }

  setSound(on: boolean): void { fill(this.soundButton, icon(on ? 'sound' : 'mute')); const label = on ? 'Turn sound off' : 'Turn sound on'; this.soundButton.setAttribute('aria-label', label); this.soundButton.title = label; this.soundButton.setAttribute('aria-pressed', String(on)); }
  /** Reads a card out once to those who listen. */
  announce(beat: Beat): void { this.voice.textContent = [beat.title, beat.body, beat.quote && `${beat.quote.by}: ${beat.quote.text}`].filter(Boolean).join('. ').replace(/([.?!])\. /g, '$1 '); }
  /** Lights the words up to the one being spoken; null lets go of all of them. */
  light(words: number | null): void { this.holder.querySelectorAll('.word').forEach((w, i) => { w.toggleAttribute('data-said', words !== null && i <= words); }); }
  /** Marks the one of the people on the card who is shown in the home. */
  meet(person: string | null): void { for (const b of this.holder.querySelectorAll<HTMLElement>('[data-person]')) b.toggleAttribute('data-met', b.dataset.person === person); }
  wake(on: boolean): void { this.pin.toggleAttribute('data-wakes', on); }
  toggleChapters(): void { this.chapters.toggle(); }
  /** Closes the extra reading on the card. Returns whether it was open. */
  closeMore(): boolean { const more = this.holder.querySelector<HTMLButtonElement>('.more-toggle[aria-expanded=true]'); more?.click(); return more != null; }
  /** Whoever listens hears of a card that has come up by itself. Its heading gets the keyboard, unless that is on something else. */
  greet(): void { if (document.activeElement === document.body) this.focus(); else this.voice.textContent = [...this.holder.querySelectorAll('.kicker b, h2')].map((e) => e.textContent).join(': '); }
  focus(): void { this.holder.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }); }
  /** The keyboard is on something of the tour. */
  get focused(): boolean { return [this.root, this.chapters.element].some((e) => e.contains(document.activeElement)); }
  focusBar(): void { this.playButton.focus({ preventScroll: true }); }
  dispose(): void { this.scope.dispose(); }

  /** Where a stop is on the scrubber; one that is only listed stands with the last one before it. */
  private position(index: number): number { let at = 0; this.told.forEach((i, n) => { if (i <= index) at = n; }); return at; }
  private name(index: number): void {
    const beat = this.story.beats[index]!, chapter = this.story.chapters.find((c) => c.id === beat.chapter), at = this.position(index) + 1;
    this.count.textContent = !this.told.includes(index) ? 'Extra' : `${at} / ${this.told.length}`;
    this.chapterName.textContent = chapter?.title ?? '';
    this.scrubber.setAttribute('aria-valuetext', `Stop ${at} of ${this.told.length}, ${chapter ? `${chapter.title}: ` : ''}${beat.title}`);
  }
  /** A mark on the track wherever a chapter begins. */
  private ticks(): string {
    const last = Math.max(1, this.told.length - 1), at = this.told.flatMap((i, n) => (n > 0 && this.story.beats[i]!.chapter !== this.story.beats[this.told[n - 1]!]!.chapter ? [(n - 0.5) / last * 100] : []));
    return at.length === 0 ? 'none' : `linear-gradient(90deg,${at.map((p) => `transparent ${p - 0.18}%,rgb(255 255 255/.95) ${p - 0.18}% ${p + 0.18}%,transparent ${p + 0.18}%`).join(',')})`;
  }
  private list(controls: TourControls): HTMLElement {
    const { beats, chapters } = this.story, byChapter = (c: Chapter): [Beat, number][] => beats.flatMap((b, i): [Beat, number][] => (b.chapter === c.id ? [[b, i]] : []));
    return h('ol', { class: 'chapters' }, ...chapters.map((c, n) => h('li', null, h('h3', null, h('i', null, n + 1), c.title), h('ul', null, ...byChapter(c).map(([b, i]) => {
      const item = h('button', { type: 'button', class: 'stop', on: { click: () => { if (this.layout !== 'card') this.chapters.hide(); controls.goTo(i); } } }, b.title);
      this.items[i] = item;
      return h('li', null, item);
    })))));
  }
}
