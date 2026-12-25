// One office and one desk at a time, with the chosen story told in its place in the list. ?space=<office>&app=<app> says which, as it always has.
import type { AppStory, Directory } from '../../../assets/story/app-stories.ts';
import { all, centre, make, one, plainClick } from './dom.ts';
import { directory, tell } from './story.ts';

const rooms = one('[data-rooms]'), bar = one('[data-work]');
if (rooms && bar) {
  const offices = all('.workroom', rooms), tabs = all<HTMLButtonElement>('[data-station-button]', bar), doors = all<HTMLAnchorElement>('[data-go]');
  const link = (room: HTMLElement, app: string): HTMLAnchorElement | null => one<HTMLAnchorElement>(`a[data-story="${CSS.escape(app)}"]`, room);
  const title = document.title;
  let told: { row: Element; story: HTMLElement } | undefined, data: Directory | undefined;

  const forget = (): void => { told?.story.remove(); told?.row.removeAttribute('aria-current'); told = undefined; };
  function show(space: string, desk?: string, app?: string): void {
    const room = offices.find(o => o.dataset.space === space) ?? offices[0];
    const chosen = app ? link(room, app) : null;
    const station = chosen?.closest<HTMLElement>('.desk')?.dataset.station ?? desk ?? one('.desks', room)!.dataset.desk;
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
    if (chosen) void tellIt(chosen);
  }
  async function tellIt(chosen: HTMLAnchorElement): Promise<void> {
    const row = chosen.closest('li')!, story = make('div', { class: 'desk-story' });
    row.setAttribute('aria-current', 'true');
    told = { row, story };
    data ??= await directory().catch(() => undefined);
    const s: AppStory | undefined = data?.stories.find(x => x.id === chosen.dataset.story);
    if (told?.row !== row) return;
    if (!s || !data) { story.append(make('p', { class: 'small' }, 'This story could not load. The Companion Hub store has the app’s listing.')); row.append(story); return; }
    story.append(...tell(s, data.checked, true));
    row.append(story);
  }
  const go = (space: string, desk?: string, app?: string): void => {
    const url = new URL(location.href);
    url.searchParams.set('space', space);
    if (app) url.searchParams.set('app', app); else url.searchParams.delete('app');
    history.pushState(null, '', url);
    show(space, desk, app);
  };
  const read = (): void => { const q = new URLSearchParams(location.search); show(q.get('space') ?? '', undefined, q.get('app') ?? undefined); };
  const here = (): string => offices.find(o => o.hasAttribute('data-open'))!.dataset.space!;

  rooms.setAttribute('data-one', '');
  for (const d of doors) d.addEventListener('click', (e) => { if (plainClick(e)) { e.preventDefault(); go(d.dataset.go!); } });
  for (const t of tabs) t.onclick = () => go(here(), t.dataset.stationButton);
  rooms.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('.desk a[data-story]');
    if (!a || !plainClick(e)) return;
    e.preventDefault();
    const again = a.closest('li')!.hasAttribute('aria-current');
    go(here(), a.closest<HTMLElement>('.desk')!.dataset.station, again ? undefined : a.dataset.story);
  });
  const share = one<HTMLButtonElement>('[data-share]', bar)!;
  share.onclick = async () => {
    const app = new URLSearchParams(location.search).get('app');
    const address = app ? new URL(`./s/${encodeURIComponent(app)}`, location.href).href : new URL(`./workplace?space=${here()}`, location.href).href;
    try { await navigator.clipboard.writeText(address); share.textContent = 'Copied'; setTimeout(() => { share.textContent = 'Copy scene link'; }, 2500); } catch { prompt('Copy the scene link', address); }
  };
  addEventListener('popstate', read);
  read();
  if (new URLSearchParams(location.search).has('app')) one('.desk li[aria-current]')?.scrollIntoView({ block: 'nearest' });
}
