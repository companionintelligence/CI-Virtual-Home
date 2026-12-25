import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LINKS as SITE_LINKS } from '../../scripts/portal-pages.mts';
import { LINKS } from '../src/app/App';
import { Cover } from '../src/app/Cover';
import { StudioHUD, type HudPlace } from '../src/ui/StudioHUD';
import { anything, openPage, Piece } from './support/page';

afterEach(() => { vi.unstubAllGlobals(); });

const html = readFileSync(join(import.meta.dirname, '../tour.html'), 'utf8'), element = (piece: Piece): HTMLElement => piece as unknown as HTMLElement;
const aurora: HudPlace = {
  name: 'Aurora Villa', line: 'Home of the Halvorsen family.', label: 'Fictional family. Real software.', story: { href: 'family/halvorsen', label: 'Read the family’s story' }, small: ['The first of the small print.', 'The last of it.'], links: LINKS,
  next: { name: 'Winthrop Farmhouse', href: 'tour?home=seraphine', what: 'home' }, previous: { name: 'Warehouse Loft', href: 'tour?home=loft', what: 'home' },
};

/** The cover over the controls, as the page puts them together, with nothing on show yet. */
function start(full = true) {
  const page = openPage(full), ui = new Piece('main'), root = new Piece('div');
  page.body.append(ui, root);
  const cover = new Cover(element(root), { aurora: { name: 'Aurora Villa', src: null, story: 'family/halvorsen' }, seraphine: { name: 'Winthrop Farmhouse', src: null, story: 'family/brennan' } });
  cover.show('aurora', null);
  const hud = new StudioHUD({ parent: element(ui), engine: anything(), session: anything(), views: anything(), tone: 'agx', goToRoom: () => {}, share: () => {}, openFiles: () => {}, tour: () => {} });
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
    cover.show('seraphine', null);
    expect(headings()).toEqual(['cover: Winthrop Farmhouse']);
    cover.fail('This home could not be opened', 'It did not come.', []);
    expect(headings()).toEqual(['cover: This home could not be opened']);
    cover.show('seraphine', null);
    hud.setPlace({ ...aurora, name: 'Winthrop Farmhouse' });
    await cover.lift();
    expect({ headings: headings(), inert: ui.inert }).toEqual({ headings: ['controls: Winthrop Farmhouse'], inert: false });
    // The picture can also stop with a home on show.
    cover.fail('The picture stopped', 'The graphics device was taken back.', []);
    expect({ headings: headings(), inert: ui.inert }).toEqual({ headings: ['cover: The picture stopped'], inert: true });
  });
  it('gives the keyboard back to whoever had it before the cover came up', async () => {
    const { page, cover, find, show } = start(), next = (): Piece => find('.hud-next');
    await show();
    next().focus();
    cover.show('seraphine', null);
    // The browser takes it from what cannot be reached.
    page.body.focus();
    cover.show('seraphine', null);
    await cover.lift();
    expect(page.activeElement).toBe(next());
    cover.show('aurora', null);
    page.body.focus();
    find('.hud-photo').focus();
    await cover.lift();
    expect(page.activeElement).toBe(find('.hud-photo'));
  });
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
    cover.show('seraphine', null);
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

describe('where the page sends a visitor', () => {
  it('is the same as on the rest of the site, also without JavaScript', () => {
    expect(LINKS).toEqual(SITE_LINKS);
    const without = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)![1]!;
    expect([...without.matchAll(/href="(https:[^"]+)"/g)].map((m) => m[1])).toEqual(Object.values(LINKS));
  });
  it('has the privacy notice and the terms among what is said about a home', async () => {
    const { ui, show } = start();
    await show();
    const about = ui.querySelector('.about')!, links = about.querySelectorAll('a[target=_blank]');
    expect(links.map((a) => a.href).sort()).toEqual(Object.values(LINKS).sort());
    expect(about.querySelector('.about-legal')!.querySelectorAll('a').map((a) => `${a.textContent}: ${a.href}`)).toEqual([`Privacy: ${LINKS.privacy}`, `Terms: ${LINKS.terms}`]);
  });
});
