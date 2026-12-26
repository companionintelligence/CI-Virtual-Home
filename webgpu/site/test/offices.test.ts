// The offices as they are shown (data/status.ts says true), and as a draft, should they ever have to go back to one.
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { listing } from '../data/apps.ts';
import { appStories, offices } from '../data/directory.ts';
import { links as ways } from '../data/links.ts';
import { count } from '../data/pairs.ts';
import { OFFICES_PUBLIC } from '../data/status.ts';
import { files, listed, posters, shortLinks } from '../render.ts';
import { pages, tagsOf, wordsOf } from './pages.ts';

const links = (page: string): string[] => tagsOf(page).filter(t => t.name === 'a').map(t => t.at.href ?? '');
const shared = [...shortLinks.values()].filter(to => to.startsWith('/workplace?'));
const cards = (apps: string): string[] => [...apps.matchAll(/<li class="story-card"[^>]*data-scope="[^"]*\bwork\b[^"]*"[\s\S]*?<\/li>/g)].map(m => m[0]);
const FAMILY = 'Fictional family. Real software.', COMPANY = 'Fictional company. Real software.';

describe('the offices', () => {
  test('are public: only the owner changes that', () => expect(OFFICES_PUBLIC).toBe(true));
  test('have a link on every page, and the front page and the list of apps name all eight', () => {
    for (const route of ['', 'apps', 'homes/seraphine', 'family/brennan', '404']) expect(links(pages.get(route)!).some(href => /\/workplace$/.test(href)), route).toBe(true);
    for (const route of ['', 'apps']) for (const o of offices) expect(wordsOf(pages.get(route)!), `${route} ${o.name}`).toContain(o.name);
    expect(links(pages.get('apps')!).filter(href => href.startsWith('./workplace?space=') && href.includes('&app=')).length).toBeGreaterThan(100);
  });
  test('have a page that can be found, and is no draft', () => {
    expect(listed).toContain('workplace');
    expect(files()['sitemap.xml']).toContain('https://homes.ci.computer/workplace<');
    expect(pages.get('workplace')).toContain('<link rel="canonical" href="https://homes.ci.computer/workplace">');
    expect(pages.get('workplace')).not.toMatch(/noindex|draft-note|work in progress|data-link-app|data-use/);
  });
  test('speak of a company where the homes speak of a family, and a page that shows both speaks of both', () => {
    const says: [routes: string[], label: string, whose: string, places: string][] = [
      [['workplace'], COMPANY, 'this company', 'offices'], [['', 'apps', '404'], `${FAMILY} ${COMPANY}`, 'a family or company on this site', 'homes and offices'], [['homes/aurora', 'family/brennan'], FAMILY, 'this family', 'homes'],
    ];
    for (const [routes, label, whose, places] of says) for (const route of routes) {
      const page = pages.get(route)!, bar = wordsOf(/<ul class="ticker-run">[\s\S]*?<\/ul>/.exec(page)![0]);
      expect(bar.startsWith(route === 'workplace' ? `${label} ` : `${label} ${count} `), `${route}: ${bar}`).toBe(true);
      expect(bar.includes(count), route).toBe(route !== 'workplace');
      expect([...new Set(wordsOf(page).match(/Not a recording of [^.]*\./g))], route).toEqual([`Not a recording of ${whose}.`]);
      expect(page, route).toContain(`<h2>In the 3D ${places}</h2>`);
    }
  });
  test('are one of the ways on from an address that leads nowhere', () => {
    const page = pages.get('404')!, main = page.slice(page.indexOf('<main'), page.indexOf('</main>'));
    expect(links(main)).toContain('/workplace');
    expect(wordsOf(main)).toContain('The thirty-six homes and eight offices do');
  });
  test('a story set in one shows the kind of desk, where a home’s shows its little house', () => {
    const apps = pages.get('apps')!, all = apps.match(/<p class="story-place">(?:<svg class="icon"[^>]*><use href="#i-(?:desk|table|studio|server)"\/><\/svg>)?/g)!, work = cards(apps);
    expect(work.length).toBeGreaterThan(100);
    for (const card of work) expect(card, card.slice(0, 90)).toMatch(/<p class="story-place"><svg class="icon"/);
    expect(all.filter(p => p.includes('<svg')).length).toBe(work.length);
    expect(all.length).toBe(appStories.length);
  });
  test('answer every address that is already shared with the right desk', () => {
    expect(shared.length).toBeGreaterThan(100);
    for (const to of shared) expect(links(pages.get('workplace')!), to).toContain(`.${to}`);
    for (const o of offices) expect(posters()[o.id].name).toBe(o.name);
  });
  test('lets a visitor without a script reach the store from every row, and warns of outside providers', () => {
    const page = pages.get('workplace')!, rows = page.split('<li>').slice(1).filter(r => r.includes('data-story='));
    expect(rows.length).toBe(shared.length);
    for (const row of rows) expect(row).toMatch(new RegExp(`href="https://hub\\.ci\\.computer/store/${/data-story="([^"]+)"/.exec(row)![1]}"`));
    expect(page).toContain('Some apps use external providers.');
    // What an office stopped renting is read after its desks, as it is shown.
    for (const office of page.split('<article class="workroom"').slice(1)) if (office.includes('workroom-rent')) expect(office.indexOf('workroom-rent')).toBeGreaterThan(office.lastIndexOf('data-story='));
  });
});

describe('as a draft', () => {
  let render: typeof import('../render.ts'), draft: Map<string, string>;
  beforeAll(async () => {
    vi.resetModules();
    vi.doMock('../data/status.ts', () => ({ OFFICES_PUBLIC: false }));
    render = await import('../render.ts');
    draft = new Map(render.routes.map(r => [r, render.renderPage(r, (source, root) => root + source)!]));
    return () => { vi.doUnmock('../data/status.ts'); vi.resetModules(); };
  });
  test('no page leads to one, names one or offers one in a list', () => {
    for (const [route, page] of [...draft].filter(([r]) => r !== 'workplace')) {
      expect(links(page).filter(href => /workplace|[?&]office=/.test(href)), route).toEqual([]);
      const text = wordsOf(page);
      for (const o of offices) { expect(text.includes(o.name), `${route}: ${o.name}`).toBe(false); expect(page.includes(o.id), `${route}: ${o.id}`).toBe(false); }
    }
  });
  test('the front page and the 404 page speak of the families alone', () => {
    for (const route of ['', '404']) {
      const text = wordsOf(draft.get(route)!);
      expect(text, route).not.toMatch(/\bcompany on this site|Fictional company/);
      expect(text, route).toContain('In the 3D homes Fictional family');
    }
    expect(wordsOf(draft.get('404')!)).toContain('That page does not exist. The thirty-six homes do, each built live in your browser.');
  });
  test('their page says so to the people who follow a link to it, and no search may list it or follow it', () => {
    const page = draft.get('workplace')!;
    expect(page).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(page).not.toContain('rel="canonical"');
    expect(wordsOf(page)).toContain('These offices are a work in progress. For now, only shared links lead here.');
    expect(wordsOf(page)).not.toMatch(/for review|not public/i);
    expect(render.files()['sitemap.xml']).not.toContain('workplace');
    expect(render.files()['app-links.tsv']).not.toMatch(new RegExp(offices.map(o => o.name).join('|')));
  });
  test('the addresses that are already shared still open the right desk', () => {
    for (const to of shared) expect(links(draft.get('workplace')!), to).toContain(`.${to}`);
  });
  test('the app comes first: a place for it at the top, and all that is said of it in its row', () => {
    const page = draft.get('workplace')!, body = page.slice(page.indexOf('<main'));
    // Without a script that place leads to the store. client/workplace.ts writes the app in from the row.
    expect(links(body)[0]).toBe(ways.store);
    expect(body.indexOf('data-link-app')).toBeLessThan(body.indexOf('<h1'));
    const rows = new Map([...body.matchAll(/<li>(<(?:img|span) class="logo[\s\S]*?)<\/li>/g)].map(([, row]) => [/ data-story="([^"]+)"/.exec(row)?.[1], row]));
    const stories = appStories.filter(s => shortLinks.get(`/s/${s.id}`)!.startsWith('/workplace?'));
    for (const s of stories) {
      const row = rows.get(s.id)!, link = tagsOf(row).find(t => t.at['data-story'])!;
      expect(link.at['data-use'], s.id).toBe(s.action);
      expect(wordsOf(row), s.id).toContain(`${s.hook} ${s.name}`);
      expect(row, s.id).toContain(`<p><b>${s.name.replace(/&/g, '&amp;')}</b>`);
      expect(listing(s.id)).toMatch(/^https:\/\/hub\.ci\.computer\/store\/[\w.-]+$/);
    }
  });
  test('a story set in one keeps its app: it leads to the store', () => {
    const work = cards(draft.get('apps')!);
    expect(work.length).toBeGreaterThan(100);
    for (const card of work) { expect(links(card).every(href => href.startsWith('https://hub.ci.computer/store/')), card.slice(0, 90)).toBe(true); expect(card).toContain('<p class="story-place">At work</p>'); }
  });
});
