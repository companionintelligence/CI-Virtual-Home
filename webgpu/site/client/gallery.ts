import { initLocationMap } from './locationMap.ts';

const gallery = document.querySelector<HTMLElement>('#gallery-view')!;
const map = document.querySelector<HTMLElement>('#map-view')!;
const links = document.querySelectorAll<HTMLAnchorElement>('.toolbar nav a');
const kind = document.querySelector<HTMLSelectElement>('#kind')!;
const filter = document.querySelector<HTMLElement>('.filter')!;
const full = document.querySelector<HTMLButtonElement>('#full')!;
const places = document.querySelectorAll<HTMLElement>('[data-kind]');
let controller: ReturnType<typeof initLocationMap> | undefined;
let previous = '';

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
  if (previous !== kind.value) {
    for (const el of places) el.hidden = !!kind.value && el.dataset.kind !== kind.value;
    gallery.scrollTop = 0;
    if (controller) map.dispatchEvent(new Event('map-filter'));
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
  history.replaceState(snapshot, '');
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
  history.pushState(null, '', link.href);
  showView();
});
kind.addEventListener('change', () => {
  const url = new URL(location.href);
  if (kind.value) url.searchParams.set('type', kind.value);
  else url.searchParams.delete('type');
  history.replaceState(null, '', url);
  showView();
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
