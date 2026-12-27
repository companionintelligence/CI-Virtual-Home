// The row of names at the top of a family's page follows where the reader is.
import { all, centre, one } from './dom.ts';

// What is a door on a phone only (styles/life.css, .fold) is simply open where there is room, and no stop for the keyboard.
const wide = matchMedia('(min-width: 901px)'), unfold = (): void => { for (const d of all<HTMLDetailsElement>('details.fold')) { d.open = wide.matches; one('summary', d)!.tabIndex = wide.matches ? -1 : 0; } };
if (wide.matches) unfold();
wide.addEventListener('change', unfold);

const row = one('.jump ul'), links = all<HTMLAnchorElement>('.jump a');
const targets = links.flatMap((link) => { const at = document.getElementById(decodeURIComponent(link.hash.slice(1))); return at ? [{ link, at }] : []; });
if (row && targets.length) {
  let current: HTMLAnchorElement | undefined;
  const follow = (): void => {
    const line = innerHeight * .4;
    const here = targets.filter(t => t.at.getBoundingClientRect().top <= line).pop()?.link;
    if (here === current) return;
    current?.removeAttribute('aria-current');
    current = here;
    if (!here) return row.scrollTo({ left: 0 });
    here.setAttribute('aria-current', 'true');
    centre(row, here);
  };
  let waiting = false;
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; follow(); }); } }, { passive: true });
  follow();
}
