import { button, fill, h, link, type Child } from '../ui/dom';
import type { What } from '../ui/words';

/** What a home looks like before it is drawn, and where its story can be read: written into tour.html by site/plugin.ts. */
export interface Poster { name: string; src: string | null; /** For a screen that is taller than wide. */ tall?: string; story: string | null; /** Files with the code that this place takes and others do not (scripts/shares). */ code?: readonly string[] }
export type Posters = Readonly<Record<string, Poster>>;

export function readPosters(): Posters {
  // Without the site around it, as in a sandbox, the page holds only the place where they go.
  try { return JSON.parse(document.querySelector('#places')?.textContent ?? '') as Posters; } catch { return {}; }
}

export interface Way { href: string; label: string }

/** What is seen while a home is being built: its picture and how far along it is. If nothing can be drawn it says so, and leads on from there. */
export class Cover {
  private readonly picture = h('img', { class: 'cover-picture', alt: '', decoding: 'async' });
  private readonly name = h('h1', { class: 'cover-name' });
  private readonly step = h('p', { class: 'cover-step', role: 'status' });
  private readonly bar = h('progress', { class: 'cover-bar', max: 1 });
  private readonly card: HTMLElement;
  private under: { setCovered(covered: boolean): void } | null = null;
  private slow = 0;

  /** Takes over what the page itself showed until now. */
  constructor(private readonly root: HTMLElement, private readonly posters: Posters) {
    const shown = root.querySelector<HTMLImageElement>('img.cover-picture');
    if (shown?.src) this.picture.src = shown.src;
    this.card = h('div', { class: 'cover-card glass' });
    fill(root, this.picture, this.card);
    // A picture that does not come leaves the plain background, not a broken frame.
    this.picture.addEventListener('error', () => { this.picture.hidden = true; });
  }

  /** Tells the controls beneath whenever this lies over them. The page has one heading: it is here for as long, and theirs for the rest of the time. */
  over(controls: { setCovered(covered: boolean): void }): void { this.under = controls; controls.setCovered(!this.root.hidden); }

  show(id: string | null, name: string | null, what: What): void {
    const poster = id === null ? undefined : this.posters[id], src = (innerHeight > innerWidth && poster?.tall) || poster?.src;
    this.under?.setCovered(true);
    this.picture.hidden = !src;
    if (src && this.picture.getAttribute('src') !== src) this.picture.src = src;
    this.name.textContent = poster?.name ?? name ?? `Virtual ${what}`;
    this.bar.setAttribute('aria-label', `Building the ${what}`);
    fill(this.card, h('img', { src: 'brand/ci-mark.svg', alt: '', width: 40, height: 40 }), this.name, this.step, this.bar);
    this.root.dataset.state = 'loading';
    this.root.hidden = false;
    this.progress(`Opening the ${what}`, 0.04);
    window.clearTimeout(this.slow);
    this.slow = window.setTimeout(() => { if (this.root.dataset.state === 'loading') this.root.dataset.slow = 'true'; }, 9000);
  }

  progress(step: string, share: number): void {
    if (this.step.textContent !== step) this.step.textContent = step;
    this.bar.value = share;
  }

  /** The home is there. */
  async lift(): Promise<void> {
    window.clearTimeout(this.slow);
    delete this.root.dataset.slow;
    if (this.root.hidden) return;
    this.root.dataset.state = 'gone';
    if (this.under) {
      // The name can still be seen while it fades, but it is no heading any more.
      const title = this.card.querySelector('h1');
      title?.replaceWith(h('p', { class: 'cover-name', 'aria-hidden': 'true' }, title.textContent));
      this.under.setCovered(false);
    }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    await new Promise((done) => { window.setTimeout(done, calm ? 0 : 520); });
    if (this.root.dataset.state === 'gone') this.root.hidden = true;
  }

  /** `problems` lists everything that is wrong, `retry` is for what may work a second time. */
  fail(title: string, text: string, ways: readonly Way[], { problems = [], retry }: { problems?: readonly string[]; retry?: (() => void) | undefined } = {}): void {
    window.clearTimeout(this.slow);
    this.under?.setCovered(true);
    const heading = h('h1', { tabindex: -1 }, title), actions: Child[] = ways.map((way, i) => link(way.href, way.label, { class: i === 0 ? 'btn primary' : 'btn', target: null, icon: 'arrow' }));
    if (retry) actions.push(button({ icon: 'replay', label: 'Try again', text: true, press: retry }));
    fill(this.card, h('img', { src: 'brand/ci-mark.svg', alt: '', width: 40, height: 40 }), heading, h('p', null, text), problems.length > 0 && h('ul', { class: 'cover-problems' }, ...problems.map((p) => h('li', null, p))), h('div', { class: 'cover-ways' }, ...actions));
    this.root.dataset.state = 'failed';
    this.root.hidden = false;
    heading.focus({ preventScroll: true });
  }

  /** It lies over everything else on the page. */
  get up(): boolean { return !this.root.hidden && this.root.dataset.state !== 'gone'; }
  /** It says that something went wrong. */
  get failed(): boolean { return this.up && this.root.dataset.state === 'failed'; }

  /** The stories of the offices are on the page about them. Of a place that is not known there is only what the address calls it. */
  whatOf(id: string | null, called: What = 'home'): What { const story = id === null ? null : this.storyOf(id); return story === null ? called : story.startsWith('workplace') ? 'office' : 'home'; }
  storyOf(id: string): string | null { return this.posters[id]?.story ?? null; }
  nameOf(id: string): string | null { return this.posters[id]?.name ?? null; }
}
