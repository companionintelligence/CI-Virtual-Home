// A roof lifts while its home is pointed at: under a mouse, for a keyboard, and on a phone for the card in the middle of the screen. One home at a time, and only once what is under its roof has come:
// a picture that is missing means that nothing moves. Nor does anything for somebody who asked for less motion or less data. The movement itself is in styles/toy.css and styles/site.css.
import { all, calm, lean, make, one, sibling } from './dom.ts';

const ready = new Map<HTMLElement, Promise<void>>();
/** Brings the pictures of a home without its roof, the first time it is pointed at. */
function bring(home: HTMLElement): Promise<void> {
  const first = one<HTMLImageElement>('img', home)!, file = home.dataset.lift!, copy = (img: HTMLImageElement): HTMLImageElement => { const own = img.cloneNode() as HTMLImageElement; own.alt = ''; return own; };
  const come = async (): Promise<void> => {
    if (home.matches('.house')) {
      const id = first.getAttribute('src')!.split('/').pop()!.slice(0, -4), [open, roof] = await Promise.all(['open', 'roof'].map(part => sibling(first, `${id}-${part}.svg`)));
      roof.className = 'house-roof';
      home.prepend(open);
      home.append(roof);
      return;
    }
    const open = await sibling(first, file), whole = copy(open), lid = copy(first);
    whole.className = 'c1';
    lid.className = 'lid';
    lid.loading = 'eager';
    await lid.decode();
    home.append(whole, make('span', { class: 'cut' }, open), lid);
  };
  if (!ready.has(home)) ready.set(home, come().catch((error: unknown) => { ready.delete(home); throw error; }));
  return ready.get(home)!;
}

/** The card or the link whose homes are open. */
let shown: Element | null = null;
function shut(): void { for (const home of shown ? all('[data-lift]', shown) : []) home.classList.remove('open'); shown = null; }
function lift(around: Element): void {
  if (shown === around) return;
  shut();
  if (calm.matches) return;
  shown = around;
  for (const home of all('[data-lift]', around)) bring(home).then(() => requestAnimationFrame(() => { if (shown === around) { home.getBoundingClientRect(); home.classList.add('open'); } }), () => undefined);
}

if (!lean()) {
  const cards = [...new Set(all('[data-lift]').flatMap(home => home.closest('.home, a') ?? []))];
  let soon = 0;
  for (const card of cards) {
    // A mouse on its way across the list opens nothing.
    card.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType === 'mouse') { clearTimeout(soon); soon = window.setTimeout(() => lift(card), 70); } });
    card.addEventListener('pointerleave', (e) => { if ((e as PointerEvent).pointerType === 'mouse') { clearTimeout(soon); if (shown === card && !card.matches(':has(:focus-visible)')) shut(); } });
    card.addEventListener('focusin', (e) => { if ((e.target as Element).matches(':focus-visible')) lift(card); });
    card.addEventListener('focusout', (e) => { if (shown === card && !card.contains((e as FocusEvent).relatedTarget as Node | null)) shut(); });
  }
  if (matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
    // The middle of the screen is a band across it. A card counts when the page has come to rest, or nearly so, with the card's picture in the band.
    const middle = new Set<Element>();
    let waiting = 0;
    const settle = (): void => {
      clearTimeout(waiting);
      const y = scrollY;
      waiting = window.setTimeout(() => {
        if (Math.abs(scrollY - y) > 36) return settle();
        const [card] = middle;
        if (card) lift(card);
      }, 170);
    };
    const seen = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const card = target.closest('.home')!;
        if (isIntersecting) middle.add(card); else { middle.delete(card); if (shown === card) shut(); }
      }
      if (middle.size) settle(); else clearTimeout(waiting);
    }, { rootMargin: '-42% 0px -42%' });
    for (const picture of all('.home .home-pic:has([data-lift])')) seen.observe(picture);
  }
}
