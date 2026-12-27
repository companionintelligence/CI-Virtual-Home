// The page of all user stories, the three people of the front page, what is said of the three Brennan homes, and what the county says and keeps to itself.
import { describe, expect, it } from 'vitest';

process.env.LIVES = 'all';
const { cast, county, lives, pathOf, shownLives } = await import('../data/lives.ts');
const { appName } = await import('../data/apps.ts');
const { renderPage, routes } = await import('../render.ts');
const { wants } = await import('../pages/wants.ts');
const { disclosure } = await import('../data/claims.ts');
const { wordsOf } = await import('./pages.ts');
const page = (path: string): string => renderPage(path, (source, root) => root + source)!;

describe('what each of them was after', () => {
  const html = page('user-stories');
  it('has every user story of every life once, under its app', () => {
    expect(wants.length).toBe(shownLives.flatMap(l => l.userStories).length);
    expect(html.match(/<li><h3>/g)).toHaveLength(wants.length);
    for (const id of new Set(wants.map(w => w.story.app))) { expect(html, id).toContain(`<option value="${id}">`); expect(html.split(`data-app="${id}"`).length - 1, id).toBe(1); }
  });
  it('leads to a scene with that app wherever there is one', () => {
    let led = 0;
    for (const w of wants) {
      const own = w.life.scenes.filter(s => s.app === w.story.app);
      expect(!!w.scene, `${w.life.slug} ${w.story.as}`).toBe(own.length > 0);
      if (w.scene) { led++; expect(own.map(s => s.id)).toContain(w.scene.id); expect(html).toContain(`href="./${pathOf(w.life.slug)}#b-${w.scene.id}"`); }
    }
    expect(led / wants.length).toBeGreaterThan(.8);
  });
  it('is led to from the page of every life, from the list of apps and from every footer', () => {
    for (const l of shownLives) expect(page(pathOf(l.slug)), l.slug).toContain('href="../user-stories"');
    for (const route of ['', 'apps', 'county']) expect(page(route), route).toContain('href="./user-stories"');
    expect(appName('immich')).toBe('Immich');
  });
});
describe('the front page', () => {
  it('shows three people directly under its first screen, and leads to all of them and to the map', () => {
    const html = page(''), like = html.slice(html.indexOf('id="people"'), html.indexOf('id="rent"')), three = [...like.matchAll(/<li style="--disc[\s\S]*?href="\.\/([^"#]+)#/g)].map(m => m[1]);
    expect(html.indexOf('id="people"')).toBeGreaterThan(html.indexOf('class="hero"'));
    expect(three).toHaveLength(3);
    expect(new Set(three).size).toBe(3);
    expect(like).toContain('href="./people"');
    expect(like).toContain('href="./county"');
  });
  it('says of a film from another cast that it is one, and names nobody of it', () => {
    const films = page('').split('data-film>').slice(1).map(f => f.split('</li>')[0]);
    expect(films).toHaveLength(5);
    for (const f of films) { expect(f).toContain('with an earlier cast'); expect(f).not.toContain('film-line'); expect(wordsOf(f)).not.toMatch(/\b(?:Mats|Noor|Ravi|Ximena|John) at\b/); }
  });
});
describe('the county', () => {
  it('says why one family lives in three homes, wherever they stand together', () => {
    for (const route of ['people', 'county', 'county-year', 'family/brennan', 'family/brennan-hollin', 'family/brennan-merrow']) { const html = page(route); expect(html.split('id="three-answers"').length - 1, route).toBe(1); expect(wordsOf(html), route).toContain('three answers to it'); }
    expect(page('family/haddad')).not.toContain('three-answers');
    for (const route of ['county', 'county-year']) expect(wordsOf(page(route)), route).not.toMatch(/The Brennans(?:,| and) The Brennans/);
  });
  it('labels the companies on it too', () => {
    for (const route of ['county', 'county-year']) { const html = page(route), first = html.slice(html.indexOf('<main'), html.indexOf('<main') + 3000); for (const id of ['fictional-family', 'fictional-company'] as const) expect(first, route).toContain(disclosure(id)); }
  });
  it('prints the weather and no note to its writers', () => {
    const html = page('county-year');
    expect(routes).toContain('county-year');
    for (const m of county) { expect(m.weather, m.month).not.toMatch(/\btold\b|nowhere else/); const { note } = m as { note?: string }; if (note) expect(html).not.toContain(note); expect(wordsOf(html)).toContain(m.weather); }
    expect(lives.size + cast.size).toBeGreaterThan(40);
  });
});
