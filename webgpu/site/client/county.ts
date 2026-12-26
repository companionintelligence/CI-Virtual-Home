// The county: the sheets start at their middle on a phone and are pushed with a mouse too; an address with a place in it (#seraphine) shows it on the map;
// the year follows one household. The page is whole without this file.
import { all, calm, one } from './dom.ts';

const pins = new Map(all('[data-pin]').map(p => [p.dataset.pin!, p]));
const middle = (frame: Element, at: Element): void => { const f = frame.getBoundingClientRect(), p = at.getBoundingClientRect(); frame.scrollBy({ left: p.left - f.left - f.width / 2, behavior: 'instant' }); };
const frames = all('[data-map]');
for (const frame of frames) {
  frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) * .42;
  let from: { x: number; left: number } | null = null, moved = false;
  frame.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && frame.scrollWidth > frame.clientWidth) { from = { x: e.clientX, left: frame.scrollLeft }; moved = false; } });
  addEventListener('pointermove', (e) => { if (from) { if (Math.abs(e.clientX - from.x) > 5) moved = true; frame.scrollLeft = from.left - (e.clientX - from.x); } });
  addEventListener('pointerup', () => { from = null; });
  frame.addEventListener('dragstart', e => e.preventDefault());
  frame.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
}
const find = (): void => {
  const pin = pins.get(decodeURIComponent(location.hash.slice(1)));
  for (const p of pins.values()) p.classList.toggle('found', p === pin);
  if (!pin) return;
  const frame = pin.closest('[data-map]')!;
  middle(frame, pin);
  // After the browser's own jump to the entry in the list.
  setTimeout(() => scrollBy({ top: pin.getBoundingClientRect().top - innerHeight / 2, behavior: 'instant' }), 30);
};
addEventListener('hashchange', find);
find();

const follow = one<HTMLSelectElement>('#follow'), events = all('.happens > li');
follow?.addEventListener('change', () => {
  const slug = follow.value;
  for (const e of events) e.hidden = !!slug && e.dataset.of !== slug;
  for (const d of all<HTMLDetailsElement>('.others')) { d.open = !!slug; d.hidden = !!slug && !one('li:not([hidden])', d); }
  one('#m-january')?.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth' });
});
const months = all('.sky > li'), marks = new Map(all<HTMLAnchorElement>('.year-bar a').map(a => [a.hash.slice(1), a])), bar = one('.year-bar');
if (months.length && bar) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) {
      for (const [id, a] of marks) a.toggleAttribute('aria-current', id === e.target.id);
      const a = marks.get(e.target.id)!, b = bar.getBoundingClientRect(), r = a.getBoundingClientRect();
      if (r.left < b.left || r.right > b.right) bar.scrollBy({ left: r.left - b.left - b.width / 2, behavior: 'instant' });
    }
  }, { rootMargin: '-140px 0px -70% 0px' });
  for (const m of months) seen.observe(m);
}
