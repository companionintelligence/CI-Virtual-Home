// The offices, as a draft (data/status.ts says false) and as they will be when they are out.
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { offices } from '../data/directory.ts';
import { OFFICES_PUBLIC } from '../data/status.ts';
import { files, posters, shortLinks } from '../render.ts';
import { pages, tagsOf, wordsOf } from './pages.ts';

const links = (page: string): string[] => tagsOf(page).filter(t => t.name === 'a').map(t => t.at.href ?? '');
const others = [...pages].filter(([route]) => route !== 'workplace');

describe('while the offices are a draft', () => {
  test('that is what they are: only the owner changes it', () => expect(OFFICES_PUBLIC).toBe(false));
  test('no page leads to one, names one or offers one in a list', () => {
    for (const [route, page] of others) {
      expect(links(page).filter(href => /workplace|[?&]office=/.test(href)), route).toEqual([]);
      const text = wordsOf(page);
      for (const o of offices) { expect(text.includes(o.name), `${route}: ${o.name}`).toBe(false); expect(page.includes(o.id), `${route}: ${o.id}`).toBe(false); }
    }
  });
  test('their page says so, and no search may list it or follow it', () => {
    const page = pages.get('workplace')!;
    expect(page).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(page).not.toContain('rel="canonical"');
    expect(wordsOf(page)).toContain('Draft for review. This page is not public.');
    expect(files()['sitemap.xml']).not.toContain('workplace');
    expect(files()['app-links.tsv']).not.toMatch(new RegExp(offices.map(o => o.name).join('|')));
  });
  test('the addresses that are already shared still open the right desk', () => {
    const shared = [...shortLinks.values()].filter(to => to.startsWith('/workplace?'));
    expect(shared.length).toBeGreaterThan(100);
    for (const to of shared) expect(links(pages.get('workplace')!), to).toContain(`.${to}`);
    for (const o of offices) expect(posters()[o.id].name).toBe(o.name);
  });
  test('a story set in one keeps its app: it leads to the store', () => {
    const cards = [...pages.get('apps')!.matchAll(/<li class="story-card"[^>]*data-scope="[^"]*\bwork\b[^"]*"[\s\S]*?<\/li>/g)].map(m => m[0]);
    expect(cards.length).toBeGreaterThan(100);
    for (const card of cards) { expect(links(card).every(href => href.startsWith('https://hub.ci.computer/store/')), card.slice(0, 90)).toBe(true); expect(card).toContain('At work'); }
  });
});

describe('once they are out', () => {
  let render: typeof import('../render.ts');
  beforeAll(async () => {
    vi.resetModules();
    vi.doMock('../data/status.ts', () => ({ OFFICES_PUBLIC: true }));
    render = await import('../render.ts');
    return () => { vi.doUnmock('../data/status.ts'); vi.resetModules(); };
  });
  const page = (route: string): string => render.renderPage(route, (source, root) => root + source)!;
  test('every page leads to them, and the front page and the list of apps name all eight', () => {
    for (const route of ['', 'apps', 'homes/seraphine', 'family/brennan', '404']) expect(links(page(route)).some(href => /\/workplace$/.test(href)), route).toBe(true);
    for (const route of ['', 'apps']) for (const o of offices) expect(wordsOf(page(route)), `${route} ${o.name}`).toContain(o.name);
    expect(links(page('apps')).filter(href => href.startsWith('./workplace?space=') && href.includes('&app=')).length).toBeGreaterThan(100);
  });
  test('their page can be found, and is no draft', () => {
    expect(render.listed).toContain('workplace');
    expect(render.files()['sitemap.xml']).toContain('https://homes.ci.computer/workplace<');
    expect(page('workplace')).toContain('<link rel="canonical" href="https://homes.ci.computer/workplace">');
    expect(page('workplace')).not.toMatch(/noindex|Draft for review/);
  });
});
