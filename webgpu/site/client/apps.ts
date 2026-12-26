import type { AppStory, Directory } from '../../../assets/story/app-stories.ts';
import { all, closable, folded, make, one, plainClick, remembered, shelf } from './dom.ts';
import { against } from '../text.ts';
import { directory, logoOf, tell } from './story.ts';

const form = one<HTMLFormElement>('[data-stories]'), list = one('#story-list');
if (form && list) {
  const cards = all(':scope > li', list), count = one('.find-count')!, none = one('.find-none')!, clear = one<HTMLButtonElement>('[data-clear]')!;
  const search = form.elements.namedItem('q') as HTMLInputElement, place = form.elements.namedItem('place') as HTMLSelectElement, scope = form.elements.namedItem('scope') as HTMLSelectElement;
  interface Entry { card: HTMLElement; id: string; name: string; rivals: string; words: string }
  const entries: Entry[] = cards.map((card) => {
    const id = card.dataset.app!, name = folded(one('.story-app b', card)!.textContent!);
    return { card, id, name, rivals: folded(one('.story-app small', card)?.textContent ?? ''), words: folded(`${id} ${card.dataset.find} ${card.textContent}`) };
  });
  const show = shelf({ entries: cards, size: 24, more: one<HTMLButtonElement>('[data-more]') });
  const choose = (select: HTMLSelectElement, value: string | null): void => { select.value = value ?? ''; if (select.selectedIndex < 0) select.selectedIndex = 0; };
  let order = '';

  const filter = (): void => {
    const q = folded(search.value), parts = q.split(' ').filter(Boolean);
    const rank = (e: Entry): number => (!q ? 0 : e.name === q || e.id === q ? 0 : e.rivals.includes(q) ? 1 : e.name.includes(q) ? 2 : 3);
    const found = entries.filter(e => (!place.value || e.card.dataset.place === place.value) && (!scope.value || e.card.dataset.scope!.split(' ').includes(scope.value)) && parts.every(p => e.words.includes(p)))
      .map(e => ({ e, at: rank(e) })).sort((a, b) => a.at - b.at).map(f => f.e.card);
    if (q !== order) { order = q; list.append(...(q ? found : cards)); }
    show(found);
    count.textContent = `${found.length} ${found.length === 1 ? 'story' : 'stories'}`;
    none.hidden = found.length > 0;
    clear.hidden = !(q || place.value || scope.value);
    // The home and the kind of story can be shared; what someone typed cannot.
    const url = new URL(location.href);
    url.searchParams.delete('q');
    for (const [key, value] of [['place', place.value], ['scope', scope.value]]) if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    history.replaceState(history.state, '', url);
    remembered.write(search.value);
  };

  // What each task does and leaves behind is only in the full list, which is read when someone starts to look.
  let whole = false;
  const deepen = (): void => {
    if (whole) return;
    whole = true;
    directory().then(({ stories, scenes }) => {
      const byId = new Map([...stories, ...scenes ?? []].map(s => [s.id, s]));
      for (const e of entries) { const s = byId.get(e.id); if (s) e.words += ` ${folded(`${s.action} ${s.outcome}`)}`; }
      if (search.value) filter();
    }, () => { whole = false; });
  };

  const query = new URLSearchParams(location.search);
  choose(place, query.get('place'));
  choose(scope, query.get('scope'));
  search.value = query.get('q') ?? remembered.read();
  search.addEventListener('focus', deepen, { once: true });
  form.addEventListener('submit', (e) => { e.preventDefault(); filter(); });
  form.addEventListener('input', filter);
  clear.onclick = () => { form.reset(); choose(place, null); choose(scope, null); filter(); search.focus(); };
  for (const link of all<HTMLAnchorElement>('[data-quick]')) link.addEventListener('click', (e) => { if (plainClick(e)) { e.preventDefault(); search.value = link.dataset.quick!; filter(); one('#stories')?.scrollIntoView(); } });
  filter();
  if (search.value) deepen();
}

const panel = one<HTMLDialogElement>('[data-story-panel]'), body = panel && one('[data-story-body]', panel);
if (panel && body) {
  closable(panel);
  const open = (s: AppStory, data: Directory): void => {
    const where = data.places.find(p => p.id === s.place);
    body.replaceChildren(
      make('div', { class: 'panel-top' }, logoOf(s), make('div', {}, make('h2', {}, s.name), against(s) && make('p', {}, against(s)))),
      make('p', { class: 'panel-hook' }, s.hook), make('p', { class: 'panel-place' }, `${s.loose ? 'At home' : where ? `${where.name}, ${s.scene ? s.room : s.room.toLowerCase()}` : 'At work'}. ${s.family ? 'Fictional family. Real software.' : 'Fictional company. Real software.'}`),
      ...tell(s, data.checked, !!where && !s.loose));
    panel.setAttribute('aria-label', s.name);
    panel.showModal();
    panel.scrollTop = 0;
  };
  list?.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-story]');
    if (!link || !plainClick(e)) return;
    e.preventDefault();
    directory().then((data) => { const s = [...data.scenes ?? [], ...data.stories].find(x => x.id === link.dataset.story); if (s) open(s, data); else location.assign(link.href); }, () => location.assign(link.href));
  });
}
