// One office and one desk at a time, with the chosen story told in its place in the list. ?space=<office>&app=<app> says which, or ?space=<office>&desk=<desk> with no story open.
import { listing } from '../../../assets/story/app-stories.ts';
import type { AppStory, Directory } from '../../../assets/story/app-stories.ts';
import { useFor } from '../text.ts';
import { all, centre, icon, make, one, plainClick } from './dom.ts';
import { away, directory, tell } from './story.ts';

const rooms = one('[data-rooms]'), bar = one('[data-work]');
if (rooms && bar) {
  const offices = all('.workroom', rooms), tabs = all<HTMLButtonElement>('[data-station-button]', bar), doors = all<HTMLAnchorElement>('[data-go]');
  const link = (room: HTMLElement, app: string): HTMLAnchorElement | null => one<HTMLAnchorElement>(`a[data-story="${CSS.escape(app)}"]`, room);
  const title = document.title;
  let told: { row: Element; story: HTMLElement } | undefined, data: Directory | undefined;

  /** Says to a screen reader whether the story of a row is open. */
  const opened = (row: Element, open: boolean): void => one('a[data-story]', row)!.setAttribute('aria-expanded', String(open));
  const forget = (): void => { if (told) { told.story.remove(); told.row.removeAttribute('aria-current'); opened(told.row, false); } told = undefined; };
  function show(space: string, desk?: string, app?: string, pressed = false): void {
    const room = offices.find(o => o.dataset.space === space) ?? offices[0];
    const chosen = app ? link(room, app) : null;
    const station = chosen?.closest<HTMLElement>('.desk')?.dataset.station ?? tabs.find(t => t.dataset.stationButton === desk && one(`.desk[data-station="${desk}"] li`, room))?.dataset.stationButton ?? one('.desks', room)!.dataset.desk;
    for (const o of offices) o.toggleAttribute('data-open', o === room);
    for (const d of all('.desk', room)) d.toggleAttribute('data-open', d.dataset.station === station);
    for (const t of tabs) {
      t.disabled = !one(`.desk[data-station="${t.dataset.stationButton}"] li`, room);
      t.setAttribute('aria-pressed', String(t.dataset.stationButton === station));
    }
    for (const d of doors) if (d.dataset.go === room.dataset.space) { d.setAttribute('aria-current', 'true'); const strip = d.closest('ul'); if (strip) centre(strip, d); } else d.removeAttribute('aria-current');
    one<HTMLAnchorElement>('[data-all]', bar!)!.href = `./apps?place=${room.dataset.space}`;
    forget();
    const name = one('h2', room)!.textContent;
    document.title = chosen ? `${chosen.closest('li')!.querySelector('b')!.textContent} · ${name} · Companion` : title;
    const door = one<HTMLAnchorElement>('.workroom-pic .btn', room)!;
    door.href = `./tour?${new URLSearchParams({ office: room.dataset.space!, ...(app && chosen && { app }) })}`;
    if (chosen) void tellIt(chosen, pressed);
  }
  async function tellIt(chosen: HTMLAnchorElement, pressed: boolean): Promise<void> {
    const row = chosen.closest('li')!, story = make('div', { class: 'desk-story' });
    row.setAttribute('aria-current', 'true');
    opened(row, true);
    told = { row, story };
    data ??= await directory().catch(() => undefined);
    const s: AppStory | undefined = data?.stories.find(x => x.id === chosen.dataset.story);
    if (told?.row !== row) return;
    if (!s || !data) { story.append(make('p', { class: 'small' }, 'This story could not load. The Companion Hub store has the app’s listing.'), make('p', { class: 'actions' }, away(listing(chosen.dataset.story!), 'View the listing', `Open ${one('b', row)!.textContent} in the Companion Hub store`, 'btn btn-secondary btn-small'))); row.append(story); return; }
    story.append(...tell(s, data.checked, true));
    row.append(story);
    if (pressed && story.getBoundingClientRect().top > Math.min(innerHeight, row.closest('.desks')!.getBoundingClientRect().bottom) - 100) row.scrollIntoView({ block: 'nearest' });
  }
  const go = (space: string, desk?: string, app?: string): void => {
    const url = new URL(location.href);
    url.searchParams.set('space', space);
    for (const [key, value] of [['app', app], ['desk', app ? undefined : desk]] as const) if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    if (url.href !== location.href) history.pushState(null, '', url);
    show(space, desk, app, true);
  };
  const read = (): void => { const q = new URLSearchParams(location.search); show(q.get('space') ?? '', q.get('desk') ?? undefined, q.get('app') ?? undefined); };
  const here = (): string => offices.find(o => o.hasAttribute('data-open'))!.dataset.space!;

  /** A row keeps its place on the screen when a story above it closes. */
  function hold(row: Element, change: () => void): void {
    const top = row.getBoundingClientRect().top, moved = (): number => row.getBoundingClientRect().top - top;
    change();
    row.closest('.desks')!.scrollTop += moved();
    scrollBy({ top: moved(), behavior: 'instant' });
  }

  rooms.setAttribute('data-one', '');
  for (const row of all('.desk li', rooms)) opened(row, false);
  for (const d of doors) d.addEventListener('click', (e) => { if (plainClick(e)) { e.preventDefault(); go(d.dataset.go!); } });
  for (const t of tabs) t.onclick = () => go(here(), t.dataset.stationButton);
  rooms.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('.desk a[data-story]');
    if (!a || !plainClick(e)) return;
    e.preventDefault();
    const row = a.closest('li')!, again = row.hasAttribute('aria-current');
    hold(row, () => go(here(), a.closest<HTMLElement>('.desk')!.dataset.station, again ? undefined : a.dataset.story));
  });
  const share = one<HTMLButtonElement>('[data-share]', bar)!;
  share.onclick = async () => {
    const app = told && one('a[data-story]', told.row)?.dataset.story, desk = tabs.find(t => t.getAttribute('aria-pressed') === 'true')!.dataset.stationButton;
    const address = new URL(app ? `./s/${encodeURIComponent(app)}` : `./workplace?space=${here()}&desk=${desk}`, location.href).href;
    try { await navigator.clipboard.writeText(address); share.textContent = 'Copied'; setTimeout(() => { share.textContent = 'Copy scene link'; }, 2500); } catch { prompt('Copy the scene link', address); }
  };
  /** The app a shared link named, before anything else on the page: its name, what it does, its place in the store. */
  function introduce(card: HTMLElement, chosen: HTMLAnchorElement): void {
    const row = chosen.closest('li')!, app = chosen.dataset.story!, name = one('b', row)!.textContent, beside = one('p', row)!.textContent.slice(name.length + 2);
    card.replaceChildren(one('.logo', row)!.cloneNode(true),
      make('div', {}, make('p', { class: 'small' }, 'The app in your link'), make('p', { class: 'link-app-name', id: 'link-app' }, name), beside && make('p', { class: 'small' }, beside)),
      make('p', { class: 'link-app-use' }, make('b', {}, 'One small job at a fictional company.'), ` ${chosen.textContent} ${useFor({ action: chosen.dataset.use! })}`),
      make('p', { class: 'actions' }, away(listing(app), 'Open in the Companion Hub store', `Open ${name} in the Companion Hub store`, 'btn btn-primary'),
        make('a', { class: 'btn btn-secondary', href: `./tour?${new URLSearchParams({ office: here(), app })}`, 'data-campaign': '' }, icon('cube'), make('span', {}, 'See it in 3D'))));
  }
  addEventListener('popstate', read);
  read();
  const card = one('[data-link-app]'), chosen = one<HTMLAnchorElement>('.desk li[aria-current] a[data-story]', rooms), top = scrollY;
  // Who followed a link to an app finds it near the top, with room under it for its story, which comes a moment later.
  chosen?.closest('li')!.scrollIntoView({ block: 'start', behavior: 'instant' });
  // While the offices are a draft (data/status.ts) the page has a place for the app at its top. The list of the desk is at the app, and the page stays where it is.
  if (chosen && card) { introduce(card, chosen); scrollTo({ top, behavior: 'instant' }); }
}
