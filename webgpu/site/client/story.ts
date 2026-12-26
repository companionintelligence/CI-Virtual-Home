// One app story told in full: the job, what comes of it, the listing's price and privacy label. Used by the list of apps and by the offices.
import type { AppStory, Directory } from '../../../assets/story/app-stories.ts';
import { compareLabel, hubAlternatives } from '../../../assets/story/uncloud.ts';
import { SIGNOFF } from '../../../assets/story/types.ts';
import { costNote, disclosure, listing, priceLine } from '../../../assets/story/app-stories.ts';
import { list, useFor } from '../text.ts';
import { icon, make } from './dom.ts';

let loaded: Promise<Directory> | undefined;
export const directory = (): Promise<Directory> => loaded ??= fetch('./story/directory.json').then((r) => { if (!r.ok) throw new Error(`story/directory.json answered ${r.status}`); return r.json() as Promise<Directory>; })
  .catch((e: unknown) => { loaded = undefined; throw e; });

export const tourOf = (s: AppStory): string => `./tour?${new URLSearchParams(s.family ? { home: s.place, family: s.family, beat: s.beat, ...(s.scene ? {} : { app: s.id }) } : { office: s.place, app: s.id })}`;
export const away = (href: string, text: string, label: string, cls: string): HTMLAnchorElement =>
  make('a', { href, class: cls, target: '_blank', rel: 'noopener noreferrer', 'aria-label': label }, make('span', {}, text), icon('out'));

export function logoOf(s: AppStory): HTMLElement {
  return s.logo ? make('img', { class: 'logo', src: `./${s.logo}`, alt: '', width: '56', height: '56' }) : make('span', { class: 'logo logo-letters', 'aria-hidden': 'true' }, [...s.name].slice(0, 2).join(''));
}
/** Copies the short link, /s/<app>, which opens the room the story is told in. A scene has its own address: the short link stays where it was printed. */
function share(s: AppStory): HTMLButtonElement {
  const label = 'Copy the link', button = make('button', { type: 'button', class: 'text-button' }, label);
  button.onclick = async () => {
    const link = new URL(s.scene ? tourOf(s) : `./s/${encodeURIComponent(s.id)}`, location.href).href;
    try { await navigator.clipboard.writeText(link); button.textContent = 'Copied'; setTimeout(() => { button.textContent = label; }, 2500); } catch { prompt('Copy the link', link); }
  };
  return button;
}
/** The story, with the ways on from it: into its room when there is one to show, to the app's listing, and a link to share. */
export function tell(s: AppStory, checked: string, room: boolean): Node[] {
  const label = disclosure(s);
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${checked}T00:00:00Z`));
  const fine = make('details', { class: 'more' }, make('summary', {}, s.tracking.length ? 'Privacy and costs. Tracking listed' : 'Privacy and costs', icon('down')),
    make('p', {}, label), make('p', {}, `${priceLine}, ${day}. ${costNote}`), s.license && make('p', {}, `License: ${s.license}`),
    s.alternatives.length > 0 && make('p', {}, `Hub compares this task with ${list(s.alternatives)}. Features can differ.`),
    s.deprecated && make('p', {}, away(listing('opencode'), 'OpenCode in the Hub store', 'Open OpenCode in the Companion Hub store', '')));
  return [
    // The task of a filmed story is the title of its film, which makes no sentence.
    ...(s.film ? [] : [make('p', {}, useFor(s))]),
    make('div', { class: 'panel-result' }, make('p', {}, s.outcome), s.tip !== label && make('p', {}, s.tip)),
    make('p', { class: 'actions' }, room && make('a', { class: 'btn btn-primary btn-small', href: tourOf(s), 'data-campaign': '' }, icon('cube'), make('span', {}, 'See it in 3D')),
      s.scene && make('a', { class: 'btn btn-secondary btn-small', href: `./family/${s.family}#b-${s.beat}` }, make('span', {}, 'Read the scene')),
      away(listing(s.id), `${priceLine}: view the listing`, `Open ${s.name} in the Companion Hub store`, `btn btn-${room ? 'secondary' : 'primary'} btn-small`), room && share(s)),
    fine,
    make('p', { class: 'small' }, `${SIGNOFF} `, make('a', { href: hubAlternatives, target: '_blank', rel: 'noopener noreferrer' }, compareLabel)),
  ];
}
