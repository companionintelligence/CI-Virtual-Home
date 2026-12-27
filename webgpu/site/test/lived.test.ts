// The lists of the site when every home shows its life: the pages are all there, and what they lead to is there too.
import { describe, expect, it } from 'vitest';

process.env.LIVES = 'all';
const { routes, renderPage, shortLinks } = await import('../render.ts');
const { homes } = await import('../data/homes.ts');
const { lifeAt } = await import('../data/lives.ts');
const { momentsOf } = await import('../data/moments.ts');
const { opening } = await import('../data/lived.ts');
const { appStories } = await import('../data/directory.ts');
const pages = new Map(routes.map(r => [r, renderPage(r, (s, root) => root + s)!]));
const lived = homes.filter(h => lifeAt(h.id));

describe('a site of lives', () => {
  it('has every page', () => { for (const [route, html] of pages) expect(html, route).toContain('</html>'); });
  it('leads to pages and to anchors that are there', () => {
    const lost: string[] = [];
    for (const [route, html] of pages) {
      const base = new URL(route || '', 'https://x.test/');
      for (const [, href] of html.matchAll(/ href="([^"]+)"/g)) {
        if (/^(?:https?:|mailto:|\/)/.test(href)) continue;
        const to = new URL(href.replace(/&amp;/g, '&'), base), path = to.pathname.slice(1), page = pages.get(path);
        if (page !== undefined && to.hash && !page.includes(` id="${decodeURIComponent(to.hash.slice(1))}"`)) lost.push(`${route} ${href}`);
        if (path.startsWith('family/') || path.startsWith('homes/')) if (page === undefined) lost.push(`${route} ${href}`);
      }
    }
    expect([...new Set(lost)]).toEqual([]);
  });
  it('sends every walk to a scene of the life that lives there', () => {
    const lost: string[] = [];
    for (const [route, html] of [...pages, ['short links', [...shortLinks.values()].map(v => `"${v}"`).join('')] as const]) for (const [, query] of html.matchAll(/tour\?([^"]+)"/g)) {
      const q = new URLSearchParams(query.replace(/&amp;/g, '&')), home = homes.find(h => h.id === q.get('home')), beat = q.get('beat');
      if (home && beat && lifeAt(home.id) && !lifeAt(home.id)!.scenes.some(s => s.id === beat)) lost.push(`${route} ${home.id} ${beat}`);
    }
    expect([...new Set(lost)]).toEqual([]);
  });
  it('gives each of these homes its people and its scenes', () => {
    expect(lived.length).toBeGreaterThan(10);
    for (const h of lived) {
      const life = lifeAt(h.id)!;
      expect(h.family.people.map(p => p.name)).toEqual(life.people.map(p => p.name));
      expect(momentsOf(h.family).map(m => m.id)).toEqual(life.scenes.map(s => s.id));
      expect(h.family.tagline).toBe(life.logline);
    }
    expect(appStories.length).toBeGreaterThan(300);
  });
  it('cuts a scene between sentences', () => {
    expect(opening('One. Two three. Four five six.', 16)).toBe('One. Two three.');
    expect(opening('No full stop here')).toBe('No full stop here');
    expect(opening('Docked by S. T., no bump. She reads it standing.', 30)).toBe('Docked by S. T., no bump.');
  });
});
