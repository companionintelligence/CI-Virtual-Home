import { initLocationMap } from './locationMap.ts';

const gallery = document.querySelector<HTMLElement>('#gallery-view')!;
const map = document.querySelector<HTMLElement>('#map-view')!;
const links = document.querySelectorAll<HTMLAnchorElement>('.toolbar nav a');
const kind = document.querySelector<HTMLSelectElement>('#kind')!;
const filter = document.querySelector<HTMLElement>('.filter')!;
const full = document.querySelector<HTMLButtonElement>('#full')!;
const places = document.querySelectorAll<HTMLElement>('[data-kind]');
let controller: ReturnType<typeof initLocationMap> | undefined;
const find = document.querySelector<HTMLButtonElement>('#find')!;
const finder = document.querySelector<HTMLElement>('.finder')!;
const field = document.querySelector<HTMLInputElement>('#find-place')!;
const count = finder.querySelector('output')!;
const empty = document.querySelector<HTMLElement>('.empty')!;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const names = new Map([...gallery.querySelectorAll<HTMLElement>('.tile')].map(tile =>
  [tile.dataset.id, fold(tile.querySelector('strong')!.textContent + ' ' + tile.querySelector('small')!.textContent)]));
let previous = '';

function searchOpen(open: boolean) {
  finder.hidden = !open;
  find.setAttribute('aria-expanded', String(open));
  find.title = open ? 'Close search' : 'Find a place';
  find.setAttribute('aria-label', find.title);
}

function showCount(matches: number) {
  count.value = matches + (matches === 1 ? ' place' : ' places');
}

function filterResults() {
  const words = fold(field.value).split(' ');
  let matches = 0;
  for (const el of places) {
    const name = names.get(el.dataset.id ?? el.dataset.location)!;
    el.hidden = (!!kind.value && el.dataset.kind !== kind.value) || !words.every(word => name.includes(word));
    if (el.dataset.id && !el.hidden) matches++;
  }
  showCount(matches);
  empty.hidden = matches !== 0;
  gallery.scrollTop = 0;
  if (controller) map.dispatchEvent(new Event('map-filter'));
}

function showView() {
  const onMap = /\/map(?:\.html)?\/?$/.test(location.pathname);
  const type = new URLSearchParams(location.search).get('type') ?? '';
  kind.value = [...kind.options].some(option => option.value === type) ? type : '';
  filter.classList.toggle('active', !!kind.value);
  for (const link of links) {
    const active = (link.id === 'map-link') === onMap;
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
    const url = new URL(link.href);
    url.search = kind.value ? '?type=' + kind.value : '';
    link.href = url.href;
  }
  document.title = (onMap ? 'Map' : 'Gallery') + ' · Virtual Homes';
  map.hidden = !onMap;
  gallery.hidden = onMap;
  const query = history.state?.find ?? '';
  if (query !== field.value || previous !== kind.value) {
    field.value = query;
    searchOpen(!!query || (!finder.hidden && previous !== kind.value));
    filterResults();
    previous = kind.value;
  }
  if (onMap) {
    controller ??= initLocationMap(map);
    map.dispatchEvent(new Event('map-visible'));
    if (history.state?.map) controller.restore(history.state.map);
  } else if (history.state?.scroll !== undefined) gallery.scrollTop = history.state.scroll;
}

// A 3D tour can evict the browser's cached document. Keep the return point
// in this history entry only. No account, cookie or site storage is needed.
function rememberPosition() {
  const snapshot = map.hidden ? { scroll: gallery.scrollTop } : { map: controller?.position() };
  history.replaceState({ ...snapshot, find: field.value }, '');
}
history.scrollRestoration = 'manual';
document.querySelector('main')!.addEventListener('click', event => {
  if (!event.defaultPrevented && (event.target as Element).closest('a[href]')) rememberPosition();
});

for (const link of links) link.addEventListener('click', event => {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.hasAttribute('aria-current')) return;
  rememberPosition();
  history.pushState({ find: field.value }, '', link.href);
  showView();
});
kind.addEventListener('change', () => {
  const url = new URL(location.href);
  if (kind.value) url.searchParams.set('type', kind.value);
  else url.searchParams.delete('type');
  history.replaceState({ find: field.value }, '', url);
  showView();
});
// Search only the current page. Never put typed words in a request, tour
// URL or referrer. Back can recover them along with the visible position.
function search() {
  history.replaceState({ find: field.value }, '');
  filterResults();
}
find.hidden = false;
find.addEventListener('click', () => {
  if (finder.hidden) {
    searchOpen(true);
    showCount(gallery.querySelectorAll('.tile:not([hidden])').length);
    field.focus();
  } else {
    if (field.value) { field.value = ''; search(); }
    searchOpen(false);
    find.focus();
  }
});
field.addEventListener('input', search);
field.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); find.click(); }
  if (event.key === 'Enter') {
    event.preventDefault();
    const target = (map.hidden ? gallery : map).querySelector<HTMLElement>('.tile:not([hidden]), [data-sheet]:not([hidden]) .place-marker:not([hidden])');
    target?.focus({ preventScroll: !map.hidden });
  }
});
empty.querySelector('button')!.addEventListener('click', () => {
  field.value = '';
  kind.value = '';
  kind.dispatchEvent(new Event('change'));
  search();
  searchOpen(false);
  find.focus();
});
filter.hidden = kind.options.length < 3;
window.addEventListener('popstate', showView);
window.addEventListener('pageshow', showView);
showView();

function fullscreenLabel() {
  const label = document.fullscreenElement ? 'Exit full screen' : 'Enter full screen';
  full.title = label;
  full.setAttribute('aria-label', label);
}
if (document.fullscreenEnabled) {
  full.hidden = false;
  fullscreenLabel();
  document.addEventListener('fullscreenchange', fullscreenLabel);
  full.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Embedded browsers can reject a request even when the API is present.
      full.hidden = !document.fullscreenElement;
    }
  });
}
