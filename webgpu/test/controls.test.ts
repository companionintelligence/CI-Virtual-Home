import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LINKS as SITE_LINKS } from '../../scripts/portal-pages.mts';
import { LINKS } from '../src/app/App';
import { Cover } from '../src/app/Cover';
import { Keys } from '../src/navigation/Keys';
import { startCard, stopCard } from '../src/player/cards';
import type { Story } from '../src/player/story';
import { TourView } from '../src/player/TourView';
import { planPlace } from '../src/scene/planPlace';
import { Panels } from '../src/ui/Panels';
import { StudioHUD, type HudPlace } from '../src/ui/StudioHUD';
import { anything, but, openPage, Piece } from './support/page';

vi.mock('../src/ui/print', async (original) => ({ ...await original<object>(), printOf: () => ({}), jpeg: () => Promise.resolve(new Blob(['a picture'], { type: 'image/jpeg' })) }));

afterEach(() => { vi.unstubAllGlobals(); });

const html = readFileSync(join(import.meta.dirname, '../tour.html'), 'utf8'), css = readFileSync(join(import.meta.dirname, '../src/ui/tour.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), element = (piece: Piece): HTMLElement => piece as unknown as HTMLElement;
const aurora: HudPlace = {
  name: 'Aurora Villa', what: 'home', line: 'Home of the Halvorsen family.', label: 'Fictional family. Real software.', small: ['The first of the small print.', 'The last of it.'], links: LINKS,
  next: { name: 'Winthrop Farmhouse', href: 'tour?home=seraphine', what: 'home' }, previous: { name: 'Warehouse Loft', href: 'tour?home=loft', what: 'home' },
};

/** The cover over the controls, as the page puts them together, with nothing on show yet. `session` is what the home itself is to do. */
function start(full = true, session: object = {}) {
  const page = openPage(full), ui = new Piece('main'), root = new Piece('div');
  page.body.append(ui, root);
  const cover = new Cover(element(root), { aurora: { name: 'Aurora Villa', src: null, story: 'family/halvorsen' }, seraphine: { name: 'Winthrop Farmhouse', src: null, story: 'family/brennan' } });
  cover.show('aurora', null, 'home');
  const hud = new StudioHUD({ parent: element(ui), engine: anything(), session: but(session), views: anything(), tone: 'agx', goToRoom: () => {}, share: () => {}, openFiles: () => {}, tour: () => {}, scene: () => {} });
  cover.over(hud);
  const find = (selector: string, words?: string): Piece => ui.querySelectorAll(selector).find((p) => words === undefined || p.textContent.startsWith(words) || p.getAttribute('aria-label') === words)!;
  /** A key goes down, with the keyboard on `target`. */
  const press = (key: string, more: object = {}, target: Piece = page.activeElement): void => { window.dispatchEvent(Object.defineProperty(Object.assign(new Event('keydown', { cancelable: true }), { key, ...more }), 'target', { value: target })); };
  const headings = (): string[] => page.body.querySelectorAll('h1').map((p) => `${ui.contains(p) ? 'controls' : 'cover'}: ${p.textContent}`);
  return { page, ui, root, cover, hud, find, press, headings, show: async () => { hud.setPlace(aurora); await cover.lift(); } };
}

describe('the heading of the page', () => {
  it('is there before the program is, once, and makes room for the one that says what went wrong', () => {
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
    expect(markup.match(/<h1\b/g)).toHaveLength(1);
    expect(markup).toMatch(/<div class="cover-card[^>]*>(?:(?!<\/div>)[\s\S])*<h1 class="cover-name">[^<]+<\/h1>/);
    expect(html.match(/createElement\('h1'\)/g)).toHaveLength(1);
    expect(html).toContain('card.replaceChildren(card.firstElementChild, title, text, ways)');
  });
  it('goes from the cover to the controls and back, and is never in both', async () => {
    const { cover, hud, ui, root, headings, show } = start();
    expect(headings()).toEqual(['cover: Aurora Villa']);
    hud.setPlace(aurora);
    expect(headings()).toEqual(['cover: Aurora Villa']);
    await show();
    expect(headings()).toEqual(['controls: Aurora Villa']);
    // What fades is not read out again.
    expect(root.querySelector('.cover-name')).toMatchObject({ localName: 'p', attributes: { 'aria-hidden': 'true' }, textContent: 'Aurora Villa' });
    cover.show('seraphine', null, 'home');
    expect(headings()).toEqual(['cover: Winthrop Farmhouse']);
    cover.fail('This home could not be opened', 'It did not come.', []);
    expect(headings()).toEqual(['cover: This home could not be opened']);
    cover.show('seraphine', null, 'home');
    hud.setPlace({ ...aurora, name: 'Winthrop Farmhouse' });
    await cover.lift();
    expect({ headings: headings(), inert: ui.inert }).toEqual({ headings: ['controls: Winthrop Farmhouse'], inert: false });
    // The picture can also stop with a home on show.
    cover.fail('The picture stopped', 'The graphics device was taken back.', []);
    expect({ headings: headings(), inert: ui.inert }).toEqual({ headings: ['cover: The picture stopped'], inert: true });
  });
  it('is only clipped where there is no room for it, and never taken from those who listen', () => {
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, to = '', does = '']) => ({ to: to.trim(), does }));
    const hiding = (how: string): string[] => rules.filter(({ to, does }) => /\.hud-(top|title|name)\b/.test(to) && does.includes(how)).map(({ to }) => to), states = (to: string): string[] => to.match(/data-[a-z]+(='\w+')?/g) ?? [];
    expect(hiding('display: none')).toEqual([]);
    const kept = rules.filter(({ to, does }) => /\.hud-name$/.test(to) && does.includes('visibility: visible')).flatMap(({ to }) => states(to));
    for (const to of hiding('visibility: hidden')) expect(kept, to).toEqual(expect.arrayContaining(states(to)));
  });
  it('gives the keyboard back to whoever had it before the cover came up', async () => {
    const { page, cover, find, show } = start(), next = (): Piece => find('.hud-next');
    await show();
    next().focus();
    cover.show('seraphine', null, 'home');
    // The browser takes it from what cannot be reached.
    page.body.focus();
    cover.show('seraphine', null, 'home');
    await cover.lift();
    expect(page.activeElement).toBe(next());
    cover.show('aurora', null, 'home');
    page.body.focus();
    find('.hud-photo').focus();
    await cover.lift();
    expect(page.activeElement).toBe(find('.hud-photo'));
  });
});

it('holds both headset entry points through a mode change, then restores the same buttons', async () => {
  const { hud, ui, show } = start();
  await show();
  hud.setImmersive([{ icon: 'vr', label: 'Enter VR', press: vi.fn() }, { icon: 'ar', label: 'View in AR', press: vi.fn() }]);
  const controls = ui.querySelectorAll('button[data-xr]');
  expect(controls.map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual(['Enter VR', 'View in AR', 'Enter VR', 'View in AR']);
  for (const busy of [true, false]) {
    hud.setImmersiveBusy(busy);
    for (const control of controls) expect(element(control)).toHaveProperty('disabled', busy);
  }
});

describe('full screen', () => {
  /** The buttons for it, and what they say. */
  const offered = (ui: Piece): string[] => ui.querySelectorAll('button').filter((b) => !b.hidden).map((b) => `${b.attributes.class}: ${b.getAttribute('aria-label') ?? b.textContent}`).filter((b) => /full screen/i.test(b));

  it('is entered by a button, a row on a phone and a key, and left by the browser as well', async () => {
    const { page, ui, find, press, show } = start();
    await show();
    expect(offered(ui)).toEqual(['tool: Full screen', 'row: Full screen']);
    find('.tool', 'Full screen').click();
    expect(page.fullscreenElement?.localName).toBe('html');
    expect(offered(ui)).toEqual(['tool: Leave full screen', 'row: Leave full screen']);
    // Escape is the browser's here: the page only hears that it is over.
    await page.exitFullscreen();
    expect(offered(ui)).toEqual(['tool: Full screen', 'row: Full screen']);
    find('.row', 'Full screen').click();
    expect(page.fullscreenElement).not.toBe(null);
    press('F');
    expect(page.fullscreenElement).toBe(null);
    press('f');
    expect(page.fullscreenElement).not.toBe(null);
  });
  it('leaves the key to whoever writes, and to the browser', async () => {
    const { page, press, show } = start(), field = Object.assign(new Piece('input'), { attributes: { type: 'search' } }), box = Object.assign(new Piece('input'), { attributes: { type: 'checkbox' } });
    await show();
    for (const [more, target] of [[{ ctrlKey: true }], [{ metaKey: true }], [{ altKey: true }], [{ repeat: true }], [{}, field], [{}, new Piece('textarea')]] as const) {
      press('f', more, target);
      expect(page.fullscreenElement, JSON.stringify([more, target?.localName])).toBe(null);
    }
    press('f', {}, box);
    expect(page.fullscreenElement).not.toBe(null);
  });
  it('is not offered where the browser cannot do it', async () => {
    for (const full of [true, false]) {
      const { page, press, ui, show } = start(full);
      await show();
      press('f');
      expect({ buttons: offered(ui).length, key: ui.querySelectorAll('kbd').some((k) => k.textContent === 'F'), full: page.fullscreenElement !== null }).toEqual({ buttons: full ? 2 : 0, key: full, full });
      vi.unstubAllGlobals();
    }
  });
  it('says so when the browser refuses after all', async () => {
    const { page, ui, find, press, show } = start();
    await show();
    Object.assign(page, { documentElement: { requestFullscreen: () => Promise.reject(new TypeError('Permissions check failed')) } });
    press('f');
    await Promise.resolve();
    expect(find('.toast').textContent).toBe('This browser does not allow full screen here.');
    expect(offered(ui)).toEqual(['tool: Full screen', 'row: Full screen']);
  });
});

describe('the homes on either side', () => {
  it('are a row each and a key each, and open without leaving the page', async () => {
    const { ui, find, press, show, cover } = start(), taken: string[] = [];
    await show();
    const rows = ui.querySelectorAll('a[data-home]');
    expect(rows.map((a) => `${a.textContent} > ${a.href}`)).toEqual(['Next home > tour?home=seraphine', 'Next home: Winthrop Farmhouse > tour?home=seraphine', 'Previous home: Warehouse Loft > tour?home=loft']);
    for (const a of rows) a.addEventListener('click', () => taken.push(a.href));
    press('n');
    press('P');
    expect(taken).toEqual(['tour?home=seraphine', 'tour?home=loft']);
    // Not while a home is on its way, not while a picture is taken, and not while someone writes.
    cover.show('seraphine', null, 'home');
    press('n');
    await cover.lift();
    ui.dataset.photo = '';
    press('n');
    delete ui.dataset.photo;
    press('n', {}, Object.assign(new Piece('input'), { attributes: { type: 'search' } }));
    press('n', { ctrlKey: true });
    expect(taken).toHaveLength(2);
    expect(find('kbd', 'P N')).toBeDefined();
  });
  it('are not there for a home without the stories', async () => {
    const { ui, hud, press, cover } = start(), taken: string[] = [];
    hud.setPlace({ ...aurora, next: null, previous: null });
    await cover.lift();
    const rows = ui.querySelectorAll('a[data-home]');
    for (const a of rows) a.addEventListener('click', () => taken.push(a.href));
    press('n');
    press('p');
    expect({ hidden: rows.map((a) => a.hidden), taken, keys: ui.querySelectorAll('kbd').map((k) => k.textContent).includes('P N') }).toEqual({ hidden: [true, true, true], taken: [], keys: false });
  });
});

describe('a key', () => {
  const dialog = (page: { body: Piece }): Piece => { const over = Object.assign(new Piece('dialog'), { attributes: { open: '' } }); page.body.append(over); return over; };

  it('is for the dialog that lies over the page, whatever has the keyboard', async () => {
    const { page, ui, hud, find, press, show } = start(), taken: string[] = [], keys = new Keys();
    await show();
    keys.active = true;
    for (const a of ui.querySelectorAll('a[data-home]')) a.addEventListener('click', () => taken.push(a.href));
    find('.tool', 'Picture and quality').click();
    const over = dialog(page);
    page.body.focus();
    for (const [key, code] of [['n', 'KeyN'], ['p', 'KeyP'], ['f', 'KeyF'], ['Escape', 'Escape'], ['w', 'KeyW']] as const) press(key, { code });
    expect({ taken, full: page.fullscreenElement, panel: hud.panels.active, walks: keys.steering.forward }).toEqual({ taken: [], full: null, panel: 'picture', walks: 0 });
    over.remove();
    for (const [key, code] of [['Escape', 'Escape'], ['w', 'KeyW'], ['n', 'KeyN']] as const) press(key, { code });
    expect({ taken, panel: hud.panels.active, walks: keys.steering.forward }).toEqual({ taken: ['tour?home=seraphine'], panel: null, walks: 1 });
    keys.dispose();
  });
  it('that walks is no letter of the page as well, whatever is written on it', async () => {
    const { page, ui, press, show } = start(), taken: string[] = [];
    await show();
    for (const a of ui.querySelectorAll('a[data-home]')) a.addEventListener('click', () => taken.push(a.href));
    // Where others have E and Q, Colemak has an F, Bépo a P, and Turkish F an F.
    for (const [key, code] of [['f', 'KeyE'], ['p', 'KeyE'], ['f', 'KeyQ']] as const) press(key, { code });
    expect({ taken, full: page.fullscreenElement }).toEqual({ taken: [], full: null });
    // Dvorak has its N where others have L.
    press('n', { code: 'KeyL' });
    expect(taken).toEqual(['tour?home=seraphine']);
  });
});

describe('what has the keyboard', () => {
  it('is the button that can be seen, once a sheet has closed that was opened from another one', async () => {
    const { page, hud, find, show } = start(), more = find('.tool', 'More');
    await show();
    // On a phone there is no room for the button of its own.
    Object.assign(more, { offsetParent: page.body });
    more.click();
    find('.row', 'About this home').click();
    expect(page.activeElement).toMatchObject({ localName: 'h2', textContent: 'About this home' });
    hud.close();
    expect(page.activeElement).toBe(more);
  });
  it('is the heading of a card of the tour that comes up, unless it is on something else', () => {
    const page = openPage(), ui = new Piece('main'), other = new Piece('button'), watched: Piece[] = [];
    let grown = (): void => {};
    page.body.append(ui, other);
    vi.stubGlobal('ResizeObserver', class { constructor(then: () => void) { grown = then; } observe(piece: Piece): void { watched.push(piece); } disconnect(): void { watched.length = 0; } });
    const tale = { id: 'halvorsen', kind: 'family', title: 'The Halvorsen family', tagline: 'Two studies.', about: 'They moved in.', fine: [], chapters: [{ id: 'one', title: 'One', kind: 'setup' }], beats: [{ id: 'door', chapter: 'one', title: 'The door', body: 'It opens.' }] } as unknown as Story;
    const view = new TourView(element(ui), tale, new Panels(element(ui)), anything());
    view.put(startCard(tale, null, anything()), 'ready');
    view.greet();
    expect(page.activeElement).toMatchObject({ localName: 'h2', textContent: 'Two studies.' });
    // Its words may outgrow it without the card itself getting any larger.
    const area = ui.querySelector('.card-scroll')!;
    expect(watched).toEqual([ui.querySelector('.tour-card'), ...area.children]);
    grown();
    expect(area.hasAttribute('data-more')).toBe(false);
    Object.assign(area, { scrollTop: 0, clientHeight: 120, scrollHeight: 206 });
    grown();
    expect(area.hasAttribute('data-more')).toBe(true);
    // The empty edge below the last words is nothing to read, but for the part of it that lies behind the bar.
    for (const [paddingBottom, clear, below, more] of [['16px', '0px', 11, false], ['16px', '0px', 17, true], ['28px', '14px', 13, false], ['28px', '14px', 15, true]] as const) {
      vi.stubGlobal('getComputedStyle', () => ({ paddingBottom, getPropertyValue: () => clear }));
      Object.assign(area, { scrollHeight: 120 + below });
      grown();
      expect(area.hasAttribute('data-more'), `${paddingBottom} ${clear} ${below}`).toBe(more);
    }
    // The next stop takes the card away, and what was pressed on it.
    view.put(stopCard(tale, tale.beats[0]!, anything()), 'on');
    expect(page.activeElement.getAttribute('aria-label')).toBe('Pause');
    other.focus();
    view.put(startCard(tale, null, anything()), 'ready');
    view.greet();
    expect({ on: page.activeElement, said: ui.querySelector('.vh')!.textContent }).toEqual({ on: other, said: 'Two studies.' });
    view.dispose();
  });
});

describe('what helps with Photo', () => {
  it('goes when it is over, and when something else comes up', async () => {
    let mode = (_: string): void => {};
    const { hud, find, show } = start(true, { nav: but({ onMode: (then: typeof mode) => { mode = then; return () => {}; } }) }), toast = find('.toast'), said = (): string | null => (toast.hasAttribute('data-shown') ? toast.textContent : null);
    await show();
    mode('photo');
    expect(said()).toMatch(/^(Tap|Drag) /);
    mode('orbit');
    expect(said()).toBe(null);
    hud.hint('Look around.');
    find('.tool', 'Picture and quality').click();
    expect(said()).toBe(null);
    // What has happened is still said beside a panel.
    hud.say('Link copied.');
    find('.tool', 'More').click();
    expect(said()).toBe('Link copied.');
  });
});

describe('a picture that was taken', () => {
  it('says beside its own buttons what has become of it, and nothing over them', async () => {
    let mode = (_: string): void => {};
    const { page, ui, find, show } = start(true, { photograph: () => Promise.resolve({}), nav: but({ onMode: (then: typeof mode) => { mode = then; return () => {}; } }) }), line = (): string => find('.print').querySelector('.fine')!.textContent;
    Object.assign(page, { fonts: { load: () => Promise.resolve([]) } });
    await show();
    mode('photo');
    find('.finder-shutter').click();
    await vi.waitFor(() => { expect(find('.print').hidden).toBe(false); });
    expect(line()).toBe('It stays on this device until you share it.');
    find('.toast').removeAttribute('data-shown');
    find('.print').querySelector('.btn')!.click();
    expect({ line: line(), toast: ui.querySelector('.toast')!.hasAttribute('data-shown') }).toEqual({ line: 'Saved as aurora-villa-12-00-am.jpg', toast: false });
    // The next one has not been saved yet.
    mode('orbit');
    expect(line()).toBe('It stays on this device until you share it.');
  });
});

describe('the caption of the camera to try', () => {
  it('is not behind the card where that is a sheet along the bottom', () => {
    const phone = css.slice(css.indexOf('@media (max-width: 767px) and (min-height: 501px)'), css.indexOf('@media (max-width: 359px)'));
    expect(/\.demo-stamp \{([^}]*)\}/.exec(phone)?.[1]).toMatch(/top: calc\(.*--head.*bottom: auto/);
  });
});

describe('an office', () => {
  /** Whatever is read, or read out, and speaks of a home. */
  const homes = (ui: Piece): string[] => ui.querySelectorAll('*').flatMap((p) => [...p.children.filter((c) => typeof c === 'string'), p.attributes.title, p.attributes['aria-label']]).filter((words): words is string => /\bhomes?\b/i.test(words ?? ''));
  const florist: HudPlace = { ...aurora, name: 'Wedding florist', what: 'office', line: 'A florist.', label: 'Fictional company. Real software.', next: { name: 'Joinery yard', href: 'tour?office=joinery', what: 'office' }, previous: { name: 'Architecture practice', href: 'tour?office=practice', what: 'office' } };

  it('is called one by all the controls', async () => {
    const { ui, hud, cover, find } = start(), answer = planPlace({ kind: 'office', source: 'shop-backoffice', options: { quality: 0.4, texelsPerMetre: 2 } });
    if (!answer.ok) throw new Error(answer.message);
    hud.setPlace(florist);
    hud.setHome(answer.plan);
    await cover.lift();
    // The site has a name, its front page a list, and whoever is here may have a home as well.
    expect(homes(ui)).toEqual(['Virtual Homes gallery', 'Your own home']);
    expect(ui.querySelectorAll('.room')[0]!.textContent).toBe('The whole office');
    expect(find('.hud-photo').attributes.title).toBe('Take a picture of this office');
    expect(ui.querySelectorAll('dd').map((d) => d.textContent)).toEqual(expect.arrayContaining(['Previous stop, next stop', 'Previous office, next office']));
  });
  it('links back to the gallery even when a compact view hides the site mark', () => {
    const { ui, hud } = start();
    for (const [place, href] of [[aurora, './'], [florist, './?type=office'], [aurora, './']] as const) {
      hud.setPlace(place);
      expect(ui.querySelector('.hud-mark')!.href).toBe(href);
      for (const area of ['.more-list', '.about-ways'])
        expect(ui.querySelector(area)!.querySelectorAll('a').map(a => a.href)).toContain(href);
    }
  });
  it('is called one before the program is there, and when it does not come', () => {
    for (const [search, step, title, ways] of [
      ['?office=florist', 'Opening the office', 'This office could not be opened', ['Try again', 'Office gallery']], ['?office=nowhere', 'Opening the office', 'This office could not be opened', ['Try again', 'Office gallery']],
      ['?home=aurora', 'Opening the home', 'This home could not be opened', ['Try again', 'Gallery']], ['?office=aurora', 'Opening the home', 'This home could not be opened', ['Try again', 'Gallery']], ['?home=florist', 'Opening the office', 'This office could not be opened', ['Try again', 'Office gallery']], ['', 'Opening the home', 'This home could not be opened', ['Try again', 'Gallery']],
    ] as const) for (const [target, bare] of [[{ tagName: 'SCRIPT', src: 'https://homes.test/assets/tour.js' }, false], [{ tagName: 'LINK', rel: 'stylesheet', href: 'https://homes.test/assets/tour.css' }, true]] as const) {
      const page = openPage(), cover = new Piece('div'), box = Object.assign(new Piece('div'), { attributes: { class: 'cover-card' } }), parts = Object.fromEntries(['picture', 'name', 'step', 'bar'].map((name) => [name, Object.assign(new Piece('p'), { attributes: { class: `cover-${name}` } })])), places = new Piece('script');
      places.append(JSON.stringify({ florist: { name: 'Wedding florist', story: 'workplace#florist' }, aurora: { name: 'Aurora Villa', story: 'family/halvorsen' } }));
      box.append(new Piece('img'), parts.name!, parts.step!, parts.bar!);
      cover.append(parts.picture!, box);
      page.body.append(cover);
      let failed = (_: object): void => {};
      const origin = 'https://homes.test', own = { location: { search, href: `${origin}/tour${search}`, origin }, parent: window, addEventListener: (_: string, then: typeof failed) => { failed = then; }, setInterval: () => 0, PerformanceObserver: class { observe(): void {} disconnect(): void {} } };
      Object.assign(page, { getElementById: (id: string) => (id === 'cover' ? cover : places) });
      new Function(...Object.keys(own), /<script>([\s\S]*?)<\/script>/.exec(html)![1]!)(...Object.values(own));
      expect([parts.step!.textContent, parts.bar!.attributes['aria-label']]).toEqual([step, step.replace('Opening', 'Building')]);
      // A picture, or a file of someone else's, stops nothing.
      failed({ target: { tagName: 'LINK', rel: 'icon', href: `${origin}/brand/ci-mark.svg` } });
      failed({ target: { tagName: 'LINK', rel: 'stylesheet', href: 'https://elsewhere.test/other.css' } });
      expect(cover.querySelector('h1')).toBe(null);
      failed({ target });
      // Without its style sheet the program is told not to start.
      expect(document.documentElement.hasAttribute('data-bare')).toBe(bare);
      expect({ title: cover.querySelector('h1')!.textContent, ways: cover.querySelectorAll('a').map((a) => a.textContent) }).toEqual({ title, ways });
      expect(cover.querySelectorAll('a').at(-1)!.href).toBe(ways[1] === 'Office gallery' ? './?type=office' : './');
      vi.unstubAllGlobals();
    }
  });
});

describe('where the page sends a visitor', () => {
  it('is the same as on the rest of the site, also without JavaScript', () => {
    expect(LINKS).toEqual(SITE_LINKS);
    const without = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)![1]!;
    expect([...without.matchAll(/href="(https:[^"]+)"/g)].map((m) => m[1])).toEqual(Object.values(LINKS));
    // Even the shortest is wide enough for a finger.
    expect(/\.no-script a\{([^}]*)\}/.exec(without)![1]).toMatch(/min-width:44px;min-height:44px/);
  });
  it('has the privacy notice and the terms among what is said about a home', async () => {
    const { ui, show } = start();
    await show();
    const about = ui.querySelector('.about')!, links = about.querySelectorAll('a[target=_blank]');
    expect(links.map((a) => a.href).sort()).toEqual(Object.values(LINKS).sort());
    expect(about.querySelector('.about-legal')!.querySelectorAll('a').map((a) => `${a.textContent}: ${a.href}`)).toEqual([`Privacy: ${LINKS.privacy}`, `Terms: ${LINKS.terms}`]);
  });
});
