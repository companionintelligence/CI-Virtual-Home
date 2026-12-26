// The home to play with (components/toy.ts): opened with its buttons, by its roof or with a tap, and lit by a sun on an arc. Everything that moves is a spring, so a change of mind is taken up in the
// middle of a movement. The page brings one picture; the others come after it, in the size it is shown in, and a state is entered when its picture is there.
import { all, calm, lean, make, one, sibling } from './dom.ts';

interface Spring { at: number; speed: number }
/** One step of a critically damped spring. Returns whether it still moves. */
function step(s: Spring, to: number, stiff: number, seconds: number): boolean {
  const off = s.at - to, pull = s.speed + stiff * off, fade = Math.exp(-stiff * seconds);
  s.at = to + (off + pull * seconds) * fade;
  s.speed = (s.speed - stiff * pull * seconds) * fade;
  if (!calm.matches && Math.abs(s.at - to) + Math.abs(s.speed) / 60 > .0015) return true;
  s.at = to;
  s.speed = 0;
  return false;
}
const clamp = (v: number, low: number, high: number): number => Math.min(high, Math.max(low, v));
const between = (values: readonly number[], at: number): number => { const i = clamp(Math.floor(at), 0, values.length - 1), next = Math.min(i + 1, values.length - 1); return values[i] + (values[next] - values[i]) * (at - i); };

/** One light: its pictures, and the pieces they are shown in with the stretch of the movement each piece is part of. */
interface Cast { light: string | null; files: string[]; frame: HTMLElement | null; pieces: { el: HTMLElement; from: number; to: number }[]; there: Set<number>; asked: Set<number> }
const CLOSED = 0, DOLLHOUSE = 1, FLOORS = 2;
const VIEWS = ['', 'dollhouse', 'floors'], HINTS = ['Lift the roof', 'Part the floors', 'Close the home'];

function play(toy: HTMLElement): void {
  const view = one('.toy-view', toy)!, scene = one('.toy-scene', toy)!, first = one<HTMLImageElement>('.cast img', toy)!, keys = all<HTMLInputElement>('.toy-keys input', toy), line = one('[data-lines]', toy)!;
  const hint = one('.toy-grip span', toy)!, door = one<HTMLAnchorElement>(toy.dataset.door!), lines = JSON.parse(line.dataset.lines!) as string[], top = keys.length - 1, roofed = toy.style.getPropertyValue('--lid') !== '';
  const rising = JSON.parse(toy.dataset.parts ?? '[]') as [outline: string, move: string][], roof = rising.at(-1)?.[1] ?? '', flight = Math.abs(parseFloat(/--dy:([^;]+)/.exec(roof)?.[1] ?? '-34')) / 200;
  const casts = (JSON.parse(toy.dataset.casts!) as [string | null, ...string[]][]).map(([light, ...files]): Cast => ({ light, files, frame: null, pieces: [], there: new Set(), asked: new Set() }));
  const opening = casts.findIndex(c => c.files[0] === first.getAttribute('src')!.split('/').pop());

  // How far it is open, how much of the roof is to be seen, and where the sun is, counted in lights.
  const open: Spring = { at: 0, speed: 0 }, lid: Spring = { at: 1, speed: 0 }, sun: Spring = { at: opening, speed: 0 };
  let state = CLOSED, peeking = false, hat = 1, light = opening, aim = opening, near = false, frame = 0, last = 0, shown = [opening, opening];
  let hand: { id: number; y: number; from: number; at: number; time: number; moved: boolean } | null = null;

  const piece = (cast: Cast, el: HTMLElement, cls: string, from: number, to: number): void => { el.className = cls; el.style.visibility = 'hidden'; cast.pieces.push({ el, from, to }); cast.frame!.append(el); };
  /** Puts a state's picture where it belongs, once it has come. */
  function hang(cast: Cast, s: number, img: HTMLImageElement): void {
    if (!cast.frame) {
      cast.frame = make('div', { class: 'cast' });
      scene.insertBefore(cast.frame, casts.slice(casts.indexOf(cast) + 1).find(c => c.frame)?.frame ?? null);
    }
    const again = (): HTMLImageElement => { const copy = img.cloneNode() as HTMLImageElement; copy.alt = ''; copy.removeAttribute('class'); copy.removeAttribute('style'); return copy; };
    if (s === CLOSED) {
      if (img === first) cast.pieces.push({ el: img, from: -1, to: 1 }); else piece(cast, img, 'c0', -1, 1);
      if (roofed) { const own = again(); piece(cast, own, 'lid', 0, 2); own.style.cssText += roof; }
    }
    if (s === DOLLHOUSE) {
      piece(cast, img, 'c1', roofed ? .6 : 0, 2);
      if (roofed) piece(cast, make('span', {}, again()), 'cut', 0, 1);
      for (const [outline, move] of rising.slice(0, -1)) { const own = again(); piece(cast, own, 'part', 1, 2); own.style.cssText += `--own:${outline};${move}`; }
    }
    if (s === FLOORS) piece(cast, img, 'c2', 1, 3);
    cast.there.add(s);
  }
  casts[opening].frame = first.parentElement;
  casts[opening].asked.add(CLOSED);
  hang(casts[opening], CLOSED, first);

  function fetch(cast: Cast, s: number): void {
    if (cast.asked.has(s)) return;
    cast.asked.add(s);
    // One that does not come leaves the home as it is, and is asked for again the next time.
    sibling(first, cast.files[s]).then((img) => { hang(cast, s, img); wake(); }, () => cast.asked.delete(s));
  }
  const holds = (cast: Cast, at: number): boolean => cast.there.has(Math.floor(at)) && cast.there.has(Math.ceil(at));
  /** The state it can go to now: every picture on the way there has to be there. */
  function reach(): number {
    const own = casts[light].frame ? casts[light] : casts[shown[0]], way = Math.sign(state - open.at);
    let to = way > 0 ? Math.floor(open.at) : Math.ceil(open.at);
    if (!holds(own, open.at)) return open.at;
    while (to !== state && own.there.has(to + way)) to += way;
    return to === CLOSED && near && own.there.has(DOLLHOUSE) ? .055 : to;
  }

  function draw(): void {
    const at = open.at, ready = casts.flatMap((c, i) => (holds(c, at) ? [i] : []));
    const low = ready.findLast(i => i <= sun.at) ?? ready[0], high = ready.find(i => i >= sun.at) ?? low;
    if (low !== undefined) shown = [low, high];
    const [a, b] = shown, part = a === b ? 0 : clamp((sun.at - a) / (b - a), 0, 1), mix = part * part * (3 - 2 * part);
    toy.style.setProperty('--p', at.toFixed(4));
    toy.style.setProperty('--lo', lid.at.toFixed(3));
    casts.forEach((c, i) => {
      const on = i === a || (i === b && mix > 0);
      if (c.frame) c.frame.style.opacity = i === b && a !== b ? mix.toFixed(3) : '1';
      for (const { el, from, to } of c.pieces) { const visibility = on && at > from && at < to ? '' : 'hidden'; if (el.style.visibility !== visibility) el.style.visibility = visibility; }
    });
    day?.draw(sun.at);
  }
  const turn = (now: number): void => {
    const seconds = Math.min(.04, (now - last) / 1000), held = hand?.moved;
    last = now;
    const still = [!held && step(open, reach(), 17, seconds), step(lid, held ? 1 : hat, 17, seconds), step(sun, aim, day?.held() ? 26 : 12, seconds)].every(moves => !moves);
    draw();
    frame = still ? 0 : requestAnimationFrame(turn);
    toy.classList.toggle('moving', !still || !!held);
  };
  function wake(): void { if (!frame) { last = performance.now(); frame = requestAnimationFrame(turn); } }

  /** The visitor's view and light go along into the 3D home. */
  function carry(): void {
    if (!door) return;
    const url = new URL(door.href), set = (name: string, value: string | null | false): void => { if (value) url.searchParams.set(name, value); else url.searchParams.delete(name); };
    set('view', VIEWS[state]);
    set('tod', light !== opening && casts[light].light);
    door.href = url.href;
  }
  /** `quiet`: the visitor points at something beside the home, and the line under it goes on saying what it said. */
  function go(to: number, quiet = false): void {
    peeking = quiet && to !== CLOSED;
    state = to;
    // Without a roof the floors part without one: the picture of them brings its own.
    if (to !== FLOORS) hat = to === CLOSED ? 1 : 0;
    keys[to].checked = true;
    toy.dataset.at = String(to);
    if (!quiet) line.textContent = lines[to] ?? lines[0];
    hint.textContent = HINTS[to === top ? 2 : to];
    for (let s = Math.min(to, Math.floor(open.at)); s <= Math.max(to, Math.ceil(open.at)); s++) fetch(casts[light], s);
    carry();
    wake();
  }
  for (const [i, key] of keys.entries()) key.addEventListener('change', () => go(i));

  // By hand: a mouse takes hold of the home anywhere, a finger only at the grip, so that the page can still be scrolled over the picture.
  view.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || (e.target as Element).closest('a') || (e.pointerType === 'touch' && !(e.target as Element).closest('.toy-grip'))) return;
    hand = { id: e.pointerId, y: e.clientY, from: open.at, at: open.at, time: e.timeStamp, moved: false };
  });
  view.addEventListener('pointermove', (e) => {
    if (!hand || e.pointerId !== hand.id) return;
    if (!hand.moved) {
      if (Math.abs(e.clientY - hand.y) < 5) return;
      hand.moved = true;
      hand.from = open.at;
      hand.y = e.clientY;
      view.setPointerCapture(hand.id);
      toy.classList.add('held');
    }
    const cast = casts[light], most = Math.max(...[...cast.there].filter(s => [...Array(s).keys()].every(k => cast.there.has(k)))), before = open.at;
    open.at = clamp(hand.from + (hand.y - e.clientY) / (scene.getBoundingClientRect().height * flight), 0, Math.max(0, most));
    const seconds = Math.max(.004, (e.timeStamp - hand.time) / 1000);
    open.speed = open.speed * .4 + (open.at - before) / seconds * .6;
    hand.time = e.timeStamp;
    wake();
  });
  let pulled = false;
  const letGo = (e: PointerEvent): void => {
    if (!hand || e.pointerId !== hand.id) return;
    const { moved, time } = hand;
    hand = null;
    if (!moved) return;
    pulled = true;
    setTimeout(() => { pulled = false; });
    toy.classList.remove('held');
    if (e.timeStamp - time > 80) open.speed = 0;
    go(clamp(Math.round(open.at + clamp(open.speed * .11, -.8, .8)), 0, top));
  };
  view.addEventListener('pointerup', letGo);
  view.addEventListener('pointercancel', letGo);
  view.addEventListener('click', (e) => { if (!pulled && !(e.target as Element).closest('a')) go((state + 1) % (top + 1)); });
  view.addEventListener('dragstart', e => e.preventDefault());
  // The roof gives a little when a mouse comes near it.
  view.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { near = true; wake(); } });
  view.addEventListener('pointerleave', () => { near = false; wake(); });

  const day = sunlight();
  /** The sun on its arc. A slider for a keyboard, a thing to take hold of for a hand. */
  function sunlight(): { draw(at: number): void; held(): boolean } | null {
    const arc = one('.toy-day', toy);
    if (!arc) return null;
    const input = one<HTMLInputElement>('input', arc)!, disc = one('.toy-sun', arc)!, tag = one('.toy-light', arc)!, ticks = all('.toy-tick', arc);
    const along = ticks.map(t => Number(t.style.getPropertyValue('--t'))), names = ticks.map(t => t.dataset.name!), skies = ticks.map(t => t.dataset.sky!.split(' ').map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))));
    let grabbed: { id: number; x: number; moved: boolean } | null = null;
    const ask = (): void => { for (const c of casts) fetch(c, state); };
    const settle = (to: number): void => {
      light = aim = to;
      input.value = String(to);
      input.setAttribute('aria-valuetext', names[to]);
      ask();
      for (let s = Math.floor(open.at); s <= Math.ceil(open.at); s++) fetch(casts[to], s);
      carry();
      wake();
    };
    const lightAt = (e: PointerEvent): number => {
      const box = arc.getBoundingClientRect(), t = (e.clientX - box.left) / box.width, i = clamp(along.findLastIndex(a => a <= t), 0, along.length - 2);
      return clamp(i + (t - along[i]) / (along[i + 1] - along[i]), 0, along.length - 1);
    };
    arc.addEventListener('pointerenter', ask);
    arc.addEventListener('focusin', ask);
    arc.addEventListener('pointerdown', (e) => { if (e.button === 0) { grabbed = { id: e.pointerId, x: e.clientX, moved: false }; ask(); } });
    arc.addEventListener('pointermove', (e) => {
      if (!grabbed || e.pointerId !== grabbed.id) return;
      if (!grabbed.moved) {
        if (Math.abs(e.clientX - grabbed.x) < 4) return;
        grabbed.moved = true;
        arc.setPointerCapture(e.pointerId);
        arc.classList.add('held');
      }
      aim = lightAt(e);
      wake();
    });
    const end = (e: PointerEvent): void => {
      if (!grabbed || e.pointerId !== grabbed.id) return;
      const { moved } = grabbed;
      grabbed = null;
      arc.classList.remove('held');
      if (e.type === 'pointerup') settle(Math.round(lightAt(e))); else if (moved) settle(light);
    };
    arc.addEventListener('pointerup', end);
    arc.addEventListener('pointercancel', end);
    input.addEventListener('input', () => settle(Number(input.value)));
    // A page that a browser brings back as it was left also starts by day.
    addEventListener('pageshow', (e) => { if (e.persisted) settle(opening); });
    return {
      held: () => !!grabbed?.moved,
      draw(at) {
        const i = Math.floor(at), next = Math.min(i + 1, skies.length - 1), color = (k: number): string => `rgb(${[0, 1, 2].map(c => Math.round(between([skies[i][k][c], skies[next][k][c]], at - i))).join(' ')})`, name = names[Math.round(at)];
        arc.style.setProperty('--t', between(along, at).toFixed(4));
        disc.style.setProperty('--night', clamp((at - 2.35) / .5, 0, 1).toFixed(3));
        disc.style.setProperty('--dull', clamp(1 - at, 0, 1).toFixed(3));
        toy.style.setProperty('--sky-top', color(0));
        toy.style.setProperty('--sky-low', color(1));
        if (tag.textContent !== name) tag.textContent = name;
      },
    };
  }

  // A moment beside the picture belongs to a room of the home: pointing at it takes the roof off and picks out whose it is. Afterwards the home closes again, unless it was opened by hand.
  let soon = 0;
  for (const link of all('[data-points]')) {
    const mark = one(`.mark[data-who="${link.dataset.points}"]`, toy), point = (on: boolean): void => {
      mark?.classList.toggle('on', on);
      clearTimeout(soon);
      if (!calm.matches && (on ? state === CLOSED : peeking)) soon = window.setTimeout(() => go(on ? DOLLHOUSE : CLOSED, true), on ? 90 : 320);
    };
    link.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') point(true); });
    link.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') point(false); });
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) point(true); });
    link.addEventListener('blur', () => point(false));
  }
  // The rest of the pictures in this light, once the page itself is done.
  const more = (): void => { const go = (): void => { for (let s = 1; s <= top; s++) fetch(casts[opening], s); }; if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 800); };
  if (document.readyState === 'complete') more(); else addEventListener('load', more, { once: true });
}

const toy = one('.toy');
if (toy && !lean()) play(toy);
