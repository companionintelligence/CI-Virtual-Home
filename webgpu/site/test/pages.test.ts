// The pages as a set: one for every home, family, app and office, each with a sound head, and no link that leads nowhere.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { appStories, offices } from '../data/directory.ts';
import { actOf, sceneOf } from '../data/acts.ts';
import { HERO, homes, indoors } from '../data/homes.ts';
import { SITE, links } from '../data/links.ts';
import { OFFICES_PREVIEW, PREVIEW, measure } from '../data/pictures.ts';
import { APP, ROOT, readJson } from '../data/repo.ts';
import { numberWord } from '../data/words.ts';
import { files, listed, playerHead, portalFiles, posters, shortLinks } from '../render.ts';
import { pages, read, tagsOf, wordsOf } from './pages.ts';

const text = files();
const tags = new Map([...pages].map(([route, page]) => [route, tagsOf(page)]));
const ids = new Map([...tags].map(([route, list]) => [route, new Set(list.flatMap(t => t.at.id ?? []))]));

describe('what there is a page of', () => {
  const houses = readJson<{ houses: { id: string }[] }>('content/houses/index.json').houses.map(h => h.id);
  const families = fs.readdirSync(path.join(ROOT, 'content/families')).filter(f => /^[a-z-]+\.json$/.test(f)).map(f => f.slice(0, -5))
    .filter(slug => 'house' in readJson<object>(`content/families/${slug}.json`));

  test('every home and every family has its own', () => {
    expect(houses).toHaveLength(36);
    expect(families).toHaveLength(36);
    for (const id of houses) expect(pages.has(`homes/${id}`), id).toBe(true);
    for (const slug of families) expect(pages.has(`family/${slug}`), slug).toBe(true);
  });
  test('every home leads to its family and its 3D tour, and every family to its home', () => {
    for (const h of homes) {
      const to = (route: string): string[] => tags.get(route)!.filter(t => t.name === 'a').map(t => t.at.href);
      expect(to(`homes/${h.id}`), h.id).toEqual(expect.arrayContaining([`../family/${h.family.slug}`]));
      expect(to(`family/${h.family.slug}`), h.id).toEqual(expect.arrayContaining([`../homes/${h.id}`]));
      for (const route of [`homes/${h.id}`, `family/${h.family.slug}`]) expect(to(route).some(a => a.startsWith(`../tour?home=${h.id}&family=${h.family.slug}`)), route).toBe(true);
    }
  });
  test('the front page shows all the homes, and the list of apps every app of the store', () => {
    const front = tags.get('')!.filter(t => t.name === 'a').map(t => t.at.href);
    for (const h of homes) expect(front, h.id).toContain(`./homes/${h.id}`);
    const listed = tags.get('apps')!.flatMap(t => t.at['data-app'] ?? []);
    const store = readJson<{ apps: { id: string }[] }>('content/story/hub-listings.json').apps.map(a => a.id);
    expect([...listed].sort()).toEqual([...store].sort());
  });
  test('the app directory offers browser Find instead of inactive search links without JavaScript', () => {
    const page = pages.get('apps')!;
    const search = tags.get('apps')!.find(t => 'data-stories' in t.at)!;
    expect(search.at.class.split(' ')).toContain('needs-js');
    const quick = /<p class="quick needs-js">([\s\S]*?)<\/p>/.exec(page)?.[1] ?? '';
    expect(quick).toContain('data-quick=');
    expect(quick.match(/data-quick=/g)).toEqual(page.match(/data-quick=/g));
    expect(page).toMatch(/<noscript>[^<]*Find on Page[^<]*<\/noscript>/);
  });
  test('opens a scene for almost every resident and for each office team', () => {
    let without = 0;
    for (const { id, family } of homes) {
      const targets = tags.get('family/' + family.slug)!.map(t => t.at.href);
      for (const p of family.people) {
        const scene = sceneOf(id, p.id);
        if (scene) expect(targets).toContain(`../tour?home=${id}&family=${family.slug}&scene=${scene.id}`); else without++;
      }
    }
    // Babies, and some who are out in all the scenes of their home.
    expect(without).toBeLessThan(homes.flatMap(h => h.family.people).length / 10);
    const office = tags.get('workplace')!.map(t => t.at.href);
    for (const o of offices) expect(office).toContain(`./tour?office=${o.id}&scene=${actOf(o.id).scenes[0]!.id}`);
  });
  test('all eight offices are on one page, each with its desks and its 3D room', () => {
    expect(offices).toHaveLength(8);
    const office = tags.get('workplace')!;
    expect(office.filter(t => t.at.id && offices.some(o => o.id === t.at.id)).map(t => t.at.id).sort()).toEqual(offices.map(o => o.id).sort());
    for (const o of offices) expect(office.some(t => t.name === 'a' && t.at.href === `./tour?office=${o.id}`), o.id).toBe(true);
    for (const s of appStories.filter(s => !s.family)) expect(office.some(t => t.at['data-story'] === s.id), s.id).toBe(true);
  });
  test('the player finds a picture, a name and a story for every place', () => {
    const shown = posters();
    for (const id of [...homes.map(h => h.id), ...offices.map(o => o.id)]) expect(shown[id]?.name, id).toBeTruthy();
    for (const h of homes) expect(fs.existsSync(path.join(shown[h.id].src!.startsWith('portal/') ? ROOT : path.join(APP, 'public'), shown[h.id].src!)), h.id).toBe(true);
  });
});

describe('the head of a page', () => {
  const metaOf = (route: string): Record<string, string> => Object.fromEntries(tags.get(route)!.filter(t => t.name === 'meta').map(t => [t.at.name ?? t.at.property ?? 'charset', t.at.content ?? t.at.charset]));
  const titleOf = (route: string): string => /<title>([^<]*)<\/title>/.exec(pages.get(route)!)![1];
  /** A link to the page has words and a picture where it is shared. */
  const looks = (route: string): void => {
    const meta = metaOf(route);
    for (const key of ['og:title', 'og:description', 'og:image', 'og:image:alt', 'twitter:card', 'twitter:image']) expect(meta[key], key).toBeTruthy();
    // Some apps that show links read no further than this.
    expect(pages.get(route)!.indexOf('og:image"')).toBeLessThan(4096);
    const picture = meta['og:image'].slice(SITE.length), file = [ROOT, path.join(APP, 'public')].map(folder => path.join(folder, picture)).find(f => fs.existsSync(f));
    expect(file, picture).toBeDefined();
    expect(measure(file!), picture).toEqual({ width: 1200, height: 630 });
  };

  test.each([...pages.keys()])('/%s is well formed', (route) => {
    const page = pages.get(route)!, list = tags.get(route)!, named = list.flatMap(t => t.at.id ?? []);
    expect(page.startsWith('<!doctype html>\n<html lang="en">')).toBe(true);
    expect(page.indexOf('<meta charset="utf-8">')).toBeLessThan(1000);
    expect(list.filter(t => t.name === 'h1')).toHaveLength(1);
    expect(list.filter(t => t.name === 'main')).toHaveLength(1);
    expect(named.length, 'an id is used twice').toBe(new Set(named).size);
    // A heading never skips a level: a screen reader's list of them is the page's outline.
    const levels = list.filter(t => /^h[1-6]$/.test(t.name)).map(t => Number(t.name[1]));
    levels.reduce((above, level) => { expect(level - above, `h${level} after h${above}`).toBeLessThanOrEqual(1); return level; }, 0);
    for (const t of list) for (const key of ['aria-labelledby', 'aria-describedby', 'aria-controls', 'for']) for (const id of t.at[key]?.split(' ') ?? []) expect(named, `${key}="${id}"`).toContain(id);
    for (const t of list.filter(t => t.name === 'img')) {
      expect('alt' in t.at, t.at.src).toBe(true);
      expect(Number(t.at.width) > 0 && Number(t.at.height) > 0, `no size: ${t.at.src}`).toBe(true);
    }
    // Cloudflare's Rocket Loader leaves a script with this mark alone.
    for (const t of list.filter(t => t.name === 'script' && !/json/.test(t.at.type ?? ''))) expect(t.at['data-cfasync']).toBe('false');
  });
  test('titles and descriptions fit a search result, and no two are the same', () => {
    const titles = read.map(titleOf), words = read.map(r => metaOf(r).description);
    for (const t of titles) expect(t.length, t).toBeLessThanOrEqual(60);
    for (const d of words) { expect(d.length, d).toBeLessThanOrEqual(160); expect(d.length, d).toBeGreaterThan(50); }
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(words).size).toBe(words.length);
  });
  test.each(listed)('/%s says where it lives and how a link to it looks', (route) => {
    const page = pages.get(route)!, meta = metaOf(route), url = SITE + route;
    expect(tags.get(route)!.find(t => t.at.rel === 'canonical')!.at.href).toBe(url);
    expect(meta['og:url']).toBe(url);
    expect(meta.robots).toBeUndefined();
    looks(route);
    const graph = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(page)![1]) as { '@graph': { '@type': string }[] };
    expect(graph['@graph'].map(g => g['@type'])).toEqual(expect.arrayContaining(['Organization', 'WebSite']));
  });
  test('an old link into the player still has its picture, and names no address that would take its home away', () => {
    const { description, robots, 'og:url': url } = metaOf('room-creator');
    looks('room-creator');
    expect(description.length).toBeGreaterThan(50);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(robots).toBe('noindex, follow');
    expect(url).toBeUndefined();
    expect(tags.get('room-creator')!.some(t => t.at.rel === 'canonical')).toBe(false);
  });
  test('the site’s own picture is described as it is, on every page that is shared with it', () => {
    // It shows the front page's home. The old portal's words for it (HERO_ALT) say "two-storey".
    expect(PREVIEW.alt).toContain(`${numberWord(HERO.storeys)} storeys`);
    const own = [...pages.keys()].filter(route => metaOf(route)['og:image'] === SITE + PREVIEW.src);
    expect(own).toEqual(['', 'apps', 'people', 'county', 'county-year', 'user-stories', '404', 'room-creator']);
    for (const route of own) for (const key of ['og:image:alt', 'twitter:image:alt']) expect(metaOf(route)[key], `${route} ${key}`).toBe(PREVIEW.alt);
    expect(playerHead('', '')).toContain(`<meta property="og:image:alt" content="${PREVIEW.alt}">`);
    const card = metaOf('village');
    expect(card['og:image']).toBe(SITE + 'lantern-quay.jpg');
    expect(card['og:image:alt']).toContain('Lantern Quay');
    expect(card['twitter:image:alt']).toBe(card['og:image:alt']);
    // The page about the offices shows one of them.
    expect(metaOf('workplace')).toMatchObject({ 'og:image': SITE + OFFICES_PREVIEW.src, 'og:image:alt': OFFICES_PREVIEW.alt });
  });
  test('the first picture is asked for before the style sheet has been read, at the size the page shows', () => {
    for (const route of read) for (const p of tags.get(route)!.filter(t => t.name === 'link' && t.at.as === 'image')) {
      const shown = tags.get(route)!.find(t => (t.name === 'img' && t.at.src === p.at.href) || (t.name === 'source' && t.at.srcset === p.at.imagesrcset));
      expect(shown, `${route} asks for ${p.at.href} and does not show it`).toBeDefined();
      if (shown!.name === 'img') { expect(shown!.at.srcset).toBe(p.at.imagesrcset); expect(shown!.at.loading).toBeUndefined(); }
      expect(shown!.at.sizes).toBe(p.at.imagesizes);
    }
    for (const route of ['', ...homes.map(h => `homes/${h.id}`)]) expect(tags.get(route)!.some(t => t.at.as === 'image'), route).toBe(true);
  });
  test('a page is either in the sitemap or out of every search', () => {
    expect([...pages.keys()].filter(r => !metaOf(r).robots?.includes('noindex'))).toEqual(listed);
    expect([...text['sitemap.xml'].matchAll(/<loc>([^<]*)</g)].map(m => m[1])).toEqual(listed.map(r => SITE + r));
    // The front page, Lantern Quay, the apps, the offices, the people, the county and its year, the user stories, and two for each home.
    expect(listed).toHaveLength(8 + 2 * homes.length);
  });
});

describe('links', () => {
  /** What the 3D player and the pages read from an address. */
  const TOUR = new Set(['harbour', 'home', 'office', 'family', 'beat', 'scene', 'member', 'app', 'entry', 'tod', 'embed', 'view', 'storey', 'room']);
  const problem = (href: string, route: string): string | null => {
    const url = new URL(href, SITE + (route === '404' ? '' : route));
    if (url.protocol === 'mailto:') return null;
    if (url.protocol !== 'https:') return 'not https';
    if (url.origin !== new URL(SITE).origin) return /[?&]utm_/.test(url.search) ? 'carries a campaign tag' : null;
    const at = decodeURIComponent(url.pathname.slice(1)), q = url.searchParams, hash = decodeURIComponent(url.hash.slice(1));
    if (at === 'tour') {
      for (const key of q.keys()) if (!TOUR.has(key)) return `the player does not read ${key}`;
      if (q.has('harbour')) {
        if (!/^harbour=(city|village)$/.test(q.toString())) return 'no such harbour entrance';
        return !hash || /^uncloud-(?:nell|hugo|rose|liv|nadia|felix)$/.test(hash) ||
          (q.get('harbour') === 'village' && /^(?:sync|festival(?:-(?:bakery|garden|shed|charts))?|meet-(?:nell|hugo|rose|liv|nadia|felix))$/.test(hash)) ? null : 'no such festival entrance';
      }
      if (q.has('scene') && !actOf(q.get('office') ?? q.get('home') ?? '').scenes.some(t => t.id === q.get('scene'))) return 'no such scene';
      if (q.has('office')) return offices.some(o => o.id === q.get('office')) ? null : 'no such office';
      const home = homes.find(h => h.id === q.get('home'));
      if (!home) return 'no such home';
      if (q.has('family') && q.get('family') !== home.family.slug) return 'another family lives there';
      if (q.has('beat') && !home.family.file.beats.some(b => b.id === q.get('beat'))) return 'no such moment';
      if (q.has('member') && !home.family.people.some(p => p.id === q.get('member'))) return 'no such person';
      const room = home.places.find(r => r.id === q.get('room')), storey = q.get('storey');
      if (q.has('view') && q.get('view') !== 'dollhouse' && q.get('view') !== 'floors') return 'no such view';
      if (q.has('room') && (!room || !q.has('view'))) return 'no such room, or a view that shows none';
      // A room under another storey is only seen with that one off.
      if (q.has('room') && storey !== (room!.storey === undefined ? null : String(room!.storey))) return 'another storey is open';
      if (storey && !(Number(storey) < indoors[home.id].storeys.length)) return 'no such storey';
      return q.has('app') && !appStories.some(s => s.id === q.get('app')) ? 'no such app' : null;
    }
    if (at.startsWith('s/')) return shortLinks.has(`/${at}`) ? null : 'no such short link';
    if (pages.has(at)) {
      if (at === 'workplace') {
        if (q.has('space') && !offices.some(o => o.id === q.get('space'))) return 'no such office';
        if (q.has('app') && !appStories.some(s => s.id === q.get('app') && s.place === q.get('space'))) return 'that app is not in that office';
      }
      if (at === 'apps' && q.has('app') && !appStories.some(s => s.id === q.get('app'))) return 'no such app';
      return hash && !ids.get(at)!.has(hash) ? `nothing is called #${hash} there` : null;
    }
    if (at in text) return null;
    if (/^(brand|renders|quay)\//.test(at)) return fs.existsSync(path.join(APP, 'public', at)) ? null : 'no such file in public/';
    if (/^site\/(client|styles)\//.test(at)) return fs.existsSync(path.join(APP, at)) ? null : 'no such source';
    return at.startsWith('portal/') && fs.existsSync(path.join(ROOT, at)) ? null : 'leads nowhere';
  };
  const addresses = (route: string): string[] => tags.get(route)!.filter(t => t.at.rel !== 'canonical').flatMap(t => [
    ...['href', 'src', 'poster', 'action', 'data-quay-voice'].flatMap(key => t.at[key] || []),
    ...['srcset', 'imagesrcset'].flatMap(key => t.at[key]?.split(', ').map(s => s.split(' ')[0]) ?? []),
  ]);

  test('the harbour opens from the front page and only accepts its own districts', () => {
    expect(tags.get('')!.some(t => t.at.href === './tour?harbour=village')).toBe(true);
    expect(problem('./tour?harbour=city','')).toBeNull();
    expect(problem('./tour?harbour=lost','')).toBeTruthy();
    expect(problem('./tour?harbour=village&office=unknown','')).toBeTruthy();
    expect(problem('./tour?harbour=village#festival-garage','')).toBeTruthy();
    expect(problem('./tour?harbour=city#festival','')).toBeTruthy();
    expect(problem('./tour?harbour=village#sync','')).toBeNull();
    expect(problem('./tour?harbour=village#sync-other','')).toBeTruthy();
    expect(problem('./tour?harbour=village&memory=example#sync','')).toBeTruthy();
    expect(problem('./tour?harbour=village#meet-rose','')).toBeNull();
    expect(problem('./tour?harbour=village#meet-visitor','')).toBeTruthy();
    expect(problem('./tour?harbour=village#uncloud-rose','')).toBeNull();
    expect(problem('./tour?harbour=city#uncloud-rose','')).toBeNull();
    expect(problem('./tour?harbour=village#uncloud-visitor','')).toBeTruthy();
    expect(problem('./quay/visitor.webp','')).toBeTruthy();
    expect(problem('./quay/visitor-quote.m4a','')).toBeTruthy();
  });
  test.each([...pages.keys()])('/%s leads nowhere wrong', (route) => {
    const wrong = [...new Set(addresses(route))].map(a => [a, problem(a, route)]).filter(([, why]) => why);
    expect(wrong).toEqual([]);
  });
  test('a page in a folder and one at the root name the same files', () => {
    // Everything is relative, so the site also works in a folder; the 404 page answers at any depth and is not.
    for (const [route, list] of tags) for (const t of list) for (const key of ['href', 'src']) if (t.at[key]?.startsWith('/')) expect(route, t.at[key]).toBe('404');
  });
  test('a link that opens a tab cannot reach back', () => {
    for (const [route, list] of tags) for (const t of list) if (t.at.target === '_blank') expect(t.at.rel, `${route} ${t.at.href}`).toMatch(/\bnoopener\b/);
  });
  test('the links between the pages carry an ad’s tags on', () => {
    for (const route of read) for (const t of tags.get(route)!) {
      if (t.name === 'a' && /^\.{1,2}\/(tour|homes\/|family\/|apps|workplace)/.test(t.at.href ?? '')) expect('data-campaign' in t.at, `${route} ${t.at.href}`).toBe(true);
    }
  });
  test('the short links printed in the films go where they went', () => {
    const rules = text._redirects.trim().split('\n').map(l => l.split(' '));
    expect(rules.length).toBeLessThanOrEqual(2000);
    expect(rules.every(r => r.length === 3 && r[2] === '302')).toBe(true);
    expect(shortLinks.size).toBe(appStories.length);
    for (const [from, to] of shortLinks) {
      expect(rules.some(([a, b]) => a === from && b === to), from).toBe(true);
      const plain = new URL(to, SITE);
      for (const key of [...plain.searchParams.keys()]) if (key.startsWith('utm_')) plain.searchParams.delete(key);
      expect(problem(plain.href, ''), `${from} ${to}`).toBeNull();
    }
  });
  test('every picture in public/brand/ is on a page: all of that folder is sent', () => {
    const shown = new Set([...tags].flatMap(([route]) => addresses(route)).map(a => /\bbrand\/([^/?#]+)$/.exec(a)?.[1]));
    expect(fs.readdirSync(path.join(APP, 'public/brand'), { withFileTypes: true }).filter(f => f.isFile() && !shown.has(f.name)).map(f => f.name)).toEqual([]);
  });
  test('the portal’s files that are named are sent along', () => {
    const sent = new Set(portalFiles([...pages.values(), ...Object.values(text), JSON.stringify(posters())]));
    for (const [route] of tags) for (const a of addresses(route)) { const at = /^(?:\.{0,2}\/)(portal\/[^?#]+)/.exec(a)?.[1]; if (at) expect(sent.has(at), at).toBe(true); }
    for (const at of sent) expect(fs.existsSync(path.join(ROOT, at)), at).toBe(true);
  });
});

describe('from a home’s story to a product', () => {
  test.each([...pages.keys()])('/%s leads to ci.computer, the docs and the small print', (route) => {
    expect(tags.get(route)!.filter(t => t.name === 'a').map(t => t.at.href)).toEqual(expect.arrayContaining([links.site, links.core, links.download, links.docs, links.privacy, links.terms]));
  });
  test.each(read)('/%s offers the Core, the Hub and the store', (route) => {
    const to = tags.get(route)!.filter(t => t.name === 'a').map(t => t.at.href);
    expect(to).toEqual(expect.arrayContaining([links.core, links.download, links.store]));
    // Once in the header, once beside the product, once at the end.
    expect(to.filter(a => a === links.core).length).toBeGreaterThanOrEqual(3);
    expect(ids.get(route)!.has('core')).toBe(true);
  });
  test('a drawn picture of an app says so, beside it and in the words that stand for it', () => {
    // ci.computer says it beside these two as well.
    let shown = 0;
    for (const [route, page] of pages) for (const { 0: picture, 1: name, index } of page.matchAll(/<img src="[^"]*brand\/(scan|compass)\.webp"[^>]*>/g)) {
      shown++;
      expect(tagsOf(picture)[0].at.alt, `${route} ${name}`).toMatch(/^A simulation of the /);
      expect(wordsOf(page.slice(index, page.indexOf('</li>', index))), `${route} ${name}`).toContain('The picture is a simulation of the app.');
    }
    // On every page that has the band about the two phone apps.
    expect(shown).toBe(2 * read.filter(r => ids.get(r)!.has('tools')).length);
    // The page of a life is long enough: it shows the Core and how it starts, and leaves the rest to the front page.
    expect(read.filter(r => !ids.get(r)!.has('tools') && !ids.get(r)!.has('once'))).toEqual(['village', 'people', 'county', 'county-year', 'user-stories']);
  });
  test('a screenshot says what it is', () => {
    for (const [route, page] of pages) for (const [, figure] of page.matchAll(/<figure class="shot">([\s\S]*?)<\/figure>/g)) expect(wordsOf(figure), route).toMatch(/screenshot/i);
  });
});

test('a home has as many storeys in its facts as in its description', () => {
  const said = new Map(homes.filter(h => !h.apartment).flatMap((h) => { const n = /^(single|one|two|three|four)-storey/i.exec(h.style)?.[1].toLowerCase(); return n ? [[h, n === 'single' ? 1 : ['one', 'two', 'three', 'four'].indexOf(n) + 1] as const] : []; }));
  expect(said.size).toBeGreaterThan(3);
  for (const [h, n] of said) for (const route of [`homes/${h.id}`, `family/${h.family.slug}`]) { expect(h.storeys, h.id).toBe(n); expect(wordsOf(pages.get(route)!), route).toMatch(new RegExp(`\\b${n} storeys?\\b`)); }
});

describe('the floor plans', () => {
  test('each home that has one marks the Core once, on the storey it is on', () => {
    for (const h of homes) {
      if (!h.plan || !h.family.coreRoom) continue;
      const plans = [...pages.get(`homes/${h.id}`)!.matchAll(/<figure class="plan[^"]*" id="plan-([^"]+)">[\s\S]*?<\/figure>/g)], marked = plans.flatMap(p => [...p[0].matchAll(/class="plan-core-at"/g)].map(() => p));
      expect(plans.length, h.id).toBe(h.plan.levels.length);
      expect(marked.map(p => p[1]), h.id).toEqual([h.family.coreLevel]);
    }
  });
  test('everybody is pinned to the storey their own room is on', () => {
    for (const h of homes) for (const [, level, plan] of pages.get(`homes/${h.id}`)!.matchAll(/<figure class="plan[^"]*" id="plan-([^"]+)">([\s\S]*?)<\/figure>/g)) {
      const pinned = [...plan.matchAll(/class="pin" href="[^"#]*#([^"]+)"/g)].map(m => m[1]);
      expect(pinned.sort(), `${h.id} ${level}`).toEqual(h.family.people.filter(p => h.places.find(r => r.id === p.place)?.level === level).map(p => p.id).sort());
    }
  });
  test('two pins never share a place on a small phone', () => {
    for (const h of homes) for (const [plan, ratio] of [...pages.get(`homes/${h.id}`)!.matchAll(/<div class="plan-box" style="aspect-ratio:([\d.]+)">[\s\S]*?<\/figure>/g)].map(m => [m[0], Number(m[1])] as const)) {
      const pins = [...plan.matchAll(/class="pin"[^>]*style="left:([\d.-]+)%;top:([\d.-]+)%(?:;--nudge:(-?\d+)px (-?\d+)px)?/g)].map(([, x, y, dx = '0', dy = '0']) => ({ x: Number(x) * 2.94 + Number(dx), y: Number(y) * 2.94 / ratio + Number(dy) }));
      for (const [i, a] of pins.entries()) for (const b of pins.slice(i + 1)) expect(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)), h.id).toBeGreaterThanOrEqual(44);
    }
  });
});

test('a family page keeps the anchors the published one has: its people, moments, plans and sections', () => {
  for (const h of homes) {
    const ids = tagsOf(pages.get(`family/${h.family.slug}`)!).map(t => t.at.id).filter(Boolean);
    expect(ids, h.id).toEqual(expect.arrayContaining(['meet', 'apps', 'runs', ...h.family.people.map(p => p.id), ...(h.plan ? h.plan.levels.map(l => `plan-${l.id}`) : [])]));
    expect(new Set(ids).size, h.id).toBe(ids.length);
  }
});
