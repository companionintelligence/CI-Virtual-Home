import { appLogo, comparison } from '../ui/appMarks';
import { accessCard } from '../player/access';
import type { AccessGuide, Beat, Story } from '../player/story';
import { h, icon, type Child } from '../ui/dom';

export interface TellActions { access?: AccessGuide; /** The whole text was opened or closed. */ read(open: boolean): void }

const line = (text: string | undefined, kind = 'hint'): Child => text && h('p', { class: kind }, text);
/** "Beatriz, Tiago and Leo". */
export const namesOf = (names: readonly string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]!}`);

/** The words of a stop of a life: its hour and its title, and one caption after the other, the first while the camera is on its way, and all of it in one place for whoever wants to read on. */
export class TellCard {
  readonly element: HTMLElement;
  private readonly captions: HTMLElement[];
  private readonly toggle: HTMLButtonElement;
  private readonly expand: string;
  private at = -1;

  constructor(story: Story, beat: Beat, private readonly actions: TellActions) {
    const told = beat.told!, person = story.people?.find((p) => p.id === beat.person), id = `stop-${beat.id}`, talk = told.kind === 'talk', app = beat.apps?.[0];
    const said = (i: number, now: boolean): HTMLElement => { const c = told.captions[i]!; return h('p', { class: 'told-line', 'data-companion': c.companion, 'data-now': now }, c.by && h('b', null, c.by), c.text); };
    // In a conversation the line before stays until it has been answered.
    this.captions = told.captions.map((_, i) => h('div', { class: 'told-caption' }, talk && i > 0 && said(i - 1, false), said(i, true)));
    const access = accessCard(actions.access, story, beat);
    this.expand = access ? 'Read & explore' : 'Read it';
    const full = h('div', { class: 'told-full', id: `full-${beat.id}`, hidden: true },
      talk ? h('div', { class: 'told-talk' }, ...told.captions.map((_, i) => said(i, true))) : h('p', { class: 'told-text' }, beat.body),
      app && h('p', { class: 'told-app' }, appLogo(app.id), h('span', null, h('b', null, app.name), comparison(beat.against))),
      line(told.agent && !talk ? `${told.agent.name}, ${whose(told.agent.whose)} companion, prepared this.` : undefined), line(told.approval && `Approved by ${told.approval}.`), line(told.why),
      told.xr && h('p', { class: 'hint' }, h('b', null, told.xr.product), ` ${told.xr.sees}`), ...(told.print ?? []).map((text) => line(text, 'fine')), access);
    this.toggle = h('button', { type: 'button', class: 'more-toggle told-more', 'aria-expanded': 'false', 'aria-controls': full.id, on: { click: () => this.read(this.toggle.getAttribute('aria-expanded') !== 'true') } }, h('span', null, this.expand), icon('less'));
    const where = [told.when, told.kind === 'scene' ? undefined : talk ? undefined : told.room].filter(Boolean).join(', ');
    this.element = h('article', { class: 'card glass card-told', 'data-kind': told.kind, 'aria-labelledby': id, style: person && `--person:var(--chart-${person.colour})` },
      h('header', { class: 'told-head' }, h('div', null, where && h('p', { class: 'told-when' }, where), h('h2', { id, tabindex: -1 }, beat.title)), this.toggle),
      // Whoever listens hears the whole of it once, when the camera arrives.
      h('div', { class: 'told-captions', 'aria-hidden': 'true' }, ...this.captions), h('div', { class: 'card-scroll', hidden: true }, full));
  }

  /** Shows a caption. */
  show(index: number): void {
    if (index === this.at) return;
    this.at = index;
    this.captions.forEach((c, i) => { c.toggleAttribute('data-shown', i === index); });
  }
  /** Everything at once, or the captions again. */
  read(open: boolean): void {
    const { element, toggle } = this, area = element.querySelector<HTMLElement>('.card-scroll')!;
    if (open === (toggle.getAttribute('aria-expanded') === 'true')) return;
    element.toggleAttribute('data-full', open);
    area.hidden = area.firstElementChild!.toggleAttribute('hidden', !open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.firstElementChild!.textContent = open ? 'Back to story' : this.expand;
    if (open) area.scrollTop = 0;
    this.actions.read(open);
  }
}
/** "Tiago’s", "Matthias’s". */
const whose = (name: string): string => `${name}’s`;
