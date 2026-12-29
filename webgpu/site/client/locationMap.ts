import { all } from './dom.ts';

type Point = { x: number; y: number };
type Position = Point & { area: string; zoom: number };
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));

/** Keep the drawing and its real tour links in a single coordinate space. */
export function initLocationMap(root: HTMLElement) {
  const view = root.querySelector<HTMLElement>('.map-window')!;
  const sheets = all('[data-sheet]', root);
  const regions = all<HTMLButtonElement>('[data-region]', root);
  const city = root.querySelector<HTMLButtonElement>('.map-dunmere')!;
  const zoomButtons = all<HTMLButtonElement>('[data-zoom]', root);
  let sheet = sheets[0];
  let w = 0, h = 0, baseW = 1, baseH = 1;
  let x = 0, y = 0, scale = 1;
  // At the initial scale all markers and controls have at least a 44 px touch target.
  const min = 1, max = 3;
  const markers = (el: Element) => all('.place-marker:not([hidden])', el);

  function render() {
    x = clamp(x, w - baseW * scale, 0);
    y = clamp(y, h - baseH * scale, 0);
    sheet.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
    // Let the illustration grow faster than its labels when zooming in.
    sheet.style.setProperty('--marker-size', String(Math.pow(scale, -.65)));
    for (const button of zoomButtons) {
      button.disabled = button.dataset.zoom === 'out' ? scale <= min : button.dataset.zoom === 'in' && scale >= max;
    }
  }

  function layout(reset: boolean) {
    if (!view.clientWidth || !view.clientHeight) {
      if (reset) w = 0; // A filter can change while the gallery is visible.
      return;
    }
    const focusX = (w / 2 - x) / (baseW * scale), focusY = (h / 2 - y) / (baseH * scale);
    w = view.clientWidth;
    // Leave a strip of water for the controls when panned to the southern edge.
    h = Math.max(1, view.clientHeight - 48);
    const urban = sheet.dataset.sheet === 'city';
    baseW = Math.max(w, urban ? 1020 : 1180, h * (urban ? 1.45 : 1.08));
    baseH = Math.max(h, urban ? 540 : 580, w / (urban ? 2.6 : 2.3));
    sheet.classList.toggle('dense', !urban && (baseW < 1340 || baseH < 825));
    sheet.style.width = baseW + 'px';
    sheet.style.height = baseH + 'px';
    if (reset) {
      scale = 1;
      const shown = markers(sheet);
      // When a search narrows the map, center a matching address, not empty land.
      const match = sheet.querySelector('.place-marker[hidden]') && shown[Math.floor(shown.length / 2)];
      x = w / 2 - (match ? match.offsetLeft : baseW / 2);
      y = h / 2 - (match ? match.offsetTop : baseH / 2);
    } else {
      x = w / 2 - focusX * baseW * scale;
      y = h / 2 - focusY * baseH * scale;
    }
    render();
  }

  function show(next: HTMLElement) {
    sheet = next;
    for (const layer of sheets) layer.hidden = layer !== sheet;
    for (const button of regions) button.setAttribute('aria-pressed', String(button.dataset.region === sheet.dataset.sheet));
    layout(true);
  }
  function filter() {
    for (const [i, layer] of sheets.entries()) regions[i].disabled = !markers(layer).length;
    city.hidden = regions[1].disabled;
    show(markers(sheet).length ? sheet : sheets.find(layer => markers(layer).length) ?? sheets[0]);
  }
  for (const [i, button] of regions.entries()) {
    button.onclick = () => show(sheets[i]);
    // The drawing can be wider or taller than the physical screen.
    sheets[i].querySelector('svg')!.setAttribute('preserveAspectRatio', 'none');
  }
  city.onclick = () => { show(sheets[1]); view.focus({ preventScroll: true }); };
  root.addEventListener('map-visible', () => layout(!w));
  root.addEventListener('map-filter', filter);
  new ResizeObserver(() => layout(!w)).observe(view);
  filter();

  function zoom(factor: number, at: Point = { x: w / 2, y: h / 2 }) {
    const next = clamp(scale * factor, min, max);
    x = at.x - (at.x - x) * next / scale;
    y = at.y - (at.y - y) * next / scale;
    scale = next;
    render();
  }
  for (const b of zoomButtons) b.onclick = () => b.dataset.zoom === 'reset' ? layout(true) : zoom(b.dataset.zoom === 'in' ? 1.3 : 1 / 1.3);
  view.addEventListener('wheel', e => {
    if (e.metaKey || e.altKey) return;
    e.preventDefault();
    const rect = view.getBoundingClientRect();
    zoom(Math.exp(clamp(-e.deltaY * (e.deltaMode ? .04 : .002), -.4, .4)), { x: e.clientX - rect.left, y: e.clientY - rect.top });
  }, { passive: false });

  view.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    switch (e.key) {
      case 'ArrowRight': x -= 96; break;
      case 'ArrowLeft': x += 96; break;
      case 'ArrowDown': y -= 96; break;
      case 'ArrowUp': y += 96; break;
      case '=': case '+': zoom(1.3); break;
      case '-': zoom(1 / 1.3); break;
      case '0': layout(true); break;
      default: return;
    }
    e.preventDefault();
    render();
  });
  view.addEventListener('focusin', e => {
    const target = e.target as HTMLElement;
    if (target === view || !target.matches(':focus-visible')) return;
    const box = target.getBoundingClientRect(), screen = view.getBoundingClientRect();
    if (box.left < screen.left + 110 || box.right > screen.right - 110 || box.top < screen.top + 12 || box.bottom > screen.bottom - 128) {
      x = w / 2 - target.offsetLeft * scale;
      y = h / 2 - target.offsetTop * scale;
      render();
    }
  });

  // Delay capture until the drag threshold so a tap on a building still follows its anchor.
  const pointers = new Map<number, Point>();
  let dragged = false;
  view.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size > 1) return;
    if (!pointers.size) dragged = false;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  view.addEventListener('pointermove', e => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    const dx = e.clientX - old.x, dy = e.clientY - old.y;
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    view.setPointerCapture(e.pointerId);
    view.classList.add('dragging');
    dragged = true;
    const other = [...pointers.values()].find(p => p !== old);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (other) {
      const rect = view.getBoundingClientRect();
      const ratio = Math.hypot(e.clientX - other.x, e.clientY - other.y) / Math.max(1, Math.hypot(old.x - other.x, old.y - other.y));
      x += dx / 2;
      y += dy / 2;
      zoom(ratio, { x: (e.clientX + other.x) / 2 - rect.left, y: (e.clientY + other.y) / 2 - rect.top });
    } else {
      x += dx;
      y += dy;
      render();
    }
  });
  const release = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    if (!pointers.size) view.classList.remove('dragging');
  };
  view.addEventListener('pointerup', release);
  view.addEventListener('pointercancel', release);
  view.addEventListener('pointerleave', release);
  view.addEventListener('click', e => {
    if (dragged && e.detail) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // Use a point on the drawing so Back also works after rotating a phone.
  return {
    position(): Position {
      return { area: sheet.dataset.sheet!, zoom: scale, x: (w / 2 - x) / (baseW * scale), y: (h / 2 - y) / (baseH * scale) };
    },
    restore(position: Position) {
      const area = sheets.find(layer => layer.dataset.sheet === position.area);
      if (!area || !markers(area).length || ![position.x, position.y, position.zoom].every(Number.isFinite)) return;
      show(area);
      scale = clamp(position.zoom, min, max);
      x = w / 2 - position.x * baseW * scale;
      y = h / 2 - position.y * baseH * scale;
      render();
    },
  };
}
