import { directory, element, storeLink, storyControls } from './app-stories.js';

export async function openStory(card: HTMLElement, q: URLSearchParams, signal: AbortSignal, changed: (message: string) => void) {
  const data = await directory();
  if (signal.aborted) return null;
  const row = data.stories.find(a => !a.film && a.family && a.id === q.get('app') &&
    a.place === q.get('house') && a.family === q.get('family') && a.beat === q.get('beat'));
  if (!row) return null;
  card.dataset.episode = row.id;
  card.dataset.library = row.id;
  const label = card.querySelector<HTMLElement>('.st-episode-label')!;
  label.replaceChildren(storeLink(row, row.name), element('span', '', row.room + ' · Example'));
  const controls = storyControls(row, data.checked, changed);
  const nav = element('div', 'app-browse');
  const more = element('a', '', 'More in this home');
  more.href = './apps?place=' + encodeURIComponent(row.place);
  const hub = element('a', '', 'Download Hub');
  hub.href = 'https://ci.computer/download';
  nav.append(more, hub);
  card.append(controls, nav);
  changed(row.name + '. ' + row.hook);
  return row.id;
}
