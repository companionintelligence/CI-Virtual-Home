// The words: claims.json's own, the repository's copy gate over every page, and nothing a visitor should not be shown.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import type { Facts, Surface } from '../../../assets/story/fine-print.ts';
import { builderHandles, guardTerms, scanText } from '../../../scripts/portal-redact.mts';
import { missingFinePrint } from '../../../scripts/story/lib/fine-print.mts';
import { media } from '../data/apps.ts';
import { bans, claim, claims, disclosure, errorBans } from '../data/claims.ts';
import { appStories, offices } from '../data/directory.ts';
import { regions } from '../data/county.ts';
import { cast, lives } from '../data/lives.ts';
import { homes } from '../data/homes.ts';
import { mayCompare } from '../data/pairs.ts';
import { APP, ROOT, readJson } from '../data/repo.ts';
import { inRoom } from '../data/words.ts';
import { files } from '../render.ts';
import { markedWith, pages, read, tagsOf, wordsOf } from './pages.ts';

// The gate reads the strings inside scripts with the classic TypeScript parser, which this package does not have. The pages' words are in their HTML.
vi.mock('../../../scripts/story/lib/ts-strings.mts', () => ({ sourceStrings: () => [] }));
interface Gate { siteCopy(o: { dir: string; root: string; sources: string[] }): { errors: string[]; pending: string[]; counts: { pages: number } } }
const { siteCopy } = await vi.importActual<Gate>('../../../scripts/story/lib/site-copy.mts');

const words = new Map([...pages].map(([route, page]) => [route, wordsOf(page)]));
const claimed = new Map([...claims.allowedClaims, ...claims.disclosures].map(c => [c.id, c.text]));

describe('claims.json', () => {
  test.each([...pages.keys()].filter(r => r !== 'room-creator'))('/%s prints its fine print word for word', (route) => {
    const printed = markedWith(pages.get(route)!, 'data-fine');
    expect(printed.length).toBeGreaterThan(0);
    for (const [id, text] of printed) expect(text, id).toBe(disclosure(id));
  });
  test('no page prints a claim that is on hold', () => {
    const held = claims.allowedClaims.filter(c => c.status === 'hold');
    expect(held.length).toBeGreaterThan(0);
    for (const c of held) { expect(() => claim(c.id)).toThrow(/on hold/); for (const [route, text] of words) expect(text.includes(c.text), `${route}: ${c.id}`).toBe(false); }
  });
  test('the promises stand on the front page as they were approved', () => {
    for (const id of ['rent-line', 'signoff', 'turn', 'plug-pair-walk', 'local-by-default', 'os-job', 'hub-what', 'hub-count', 'hub-no-api-bill', 'hub-sandboxed', 'core-size', 'agents-local', 'promise-small-team']) expect(words.get(''), id).toContain(claim(id));
    expect(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(pages.get('')!)![1].replace(/<[^>]+>/g, '')).toBe(claim('rent-line'));
  });
  test('the product panels feature the DIY Stick and XR apps without a Memory promotion', () => {
    for (const route of ['', 'apps', ...homes.map(h => 'homes/' + h.id)]) {
      const text = words.get(route)!;
      for (const product of ['Companion Core', 'Companion Hub', 'DIY Stick', 'Companion Scan', 'Companion Compass']) expect(text, route).toContain(product);
      expect(text, route).not.toContain(claim('memory-optin'));
      expect(pages.get(route), route).not.toMatch(/id="memory"|See Companion Memory|Connect your Memory/);
    }
  });
  test.each(read)('/%s says once what a Core is not', (route) => {
    const text = words.get(route)!, times = [claim('not-frontier'), disclosure('not-frontier')].map(t => text.split(t).length - 1);
    expect(times[0] + times[1]).toBe(1);
  });
  test('only one page counts the apps, and in the approved words', () => {
    for (const [route, text] of words) {
      const counted = [...text.matchAll(/\b\d[\d,]*\+? (?:[a-z-]+ )?(?:apps?|agents?|integrations?)\b/gi)].map(m => m[0]);
      expect(counted.filter(c => !claimed.get('hub-count')!.includes(c)), route).toEqual([]);
    }
  });
});

describe('the fine print each kind of page owes', () => {
  const owes = (route: string, surface: Surface, facts: Facts = {}): void => expect(missingFinePrint(pages.get(route)!, surface, facts), `${route} ${surface}`).toEqual([]);
  test('the front page, the homes and the 404 page', () => {
    for (const surface of ['lander-hero', 'lander-core', 'lander-footer'] as const) owes('', surface);
    for (const h of homes) owes(`homes/${h.id}`, 'home-footer');
    owes('404', 'not-found');
  });
  test('every family’s page, with a voice and an agent where it has them', () => {
    for (const { family: f } of homes) {
      const facts = { narration: f.narrated, agents: f.people.some(p => p.agent), logos: true };
      for (const surface of ['family-fold', 'family-start', 'family-footer'] as const) owes(`family/${f.slug}`, surface, facts);
    }
  });
  test('and says it once: no line of the small print has a twin beside it', () => {
    for (const [route, page] of pages) {
      const foot = page.slice(page.indexOf('<div class="foot-fine">')), printed = markedWith(foot, 'data-fine').map(([id]) => id), sentences = (wordsOf(foot).match(/[^.]+\./g) ?? []).filter(s => s.trim().split(' ').length > 4);
      expect(new Set(printed).size, route).toBe(printed.length);
      expect(new Set(sentences).size, route).toBe(sentences.length);
      // No page says "replaces", so the line that explains the word stands nowhere: names-logos-owners supersedes it (its note in claims.json).
      expect(page, route).not.toContain('names-owners');
    }
  });
  test('a page that says everything stays local says what uses the internet, once', () => {
    // The note of the claim hub-what in claims.json asks for the two together.
    for (const [route, page] of pages) {
      const words = wordsOf(page);
      // A page that says how the Core starts says it too.
      expect(words.split(disclosure('internet-steps')).length - 1, route).toBe(words.includes(claim('hub-what')) || page.includes('id="runs"') ? 1 : 0);
    }
  });
  test('a page says a voice is synthetic when there is one to hear, and only then', () => {
    const speaking = new Set(homes.filter(h => h.family.narrated).map(h => `family/${h.family.slug}`));
    for (const [route, page] of pages) expect(page.includes('data-fine="synthetic-voice"'), route).toBe(page.includes('data-film') || speaking.has(route));
  });
  test('the labels that say it is all made up are on the first screen', () => {
    for (const route of read) {
      const page = pages.get(route)!, first = page.slice(page.indexOf('<main'), page.indexOf('</section>', page.indexOf('<main')));
      if (route !== 'apps') expect(first, route).toContain(disclosure(route === 'workplace' ? 'fictional-company' : 'fictional-family'));
    }
  });
});

describe('the repository’s copy gate (scripts/story/lib/site-copy.mts)', () => {
  let dir = '';
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-copy-'));
    // An app or a service may have a name that a rule would stop. The list of apps prints the store's own names, so there they are not read.
    const named = [...new Set(appStories.flatMap(s => [s.name, ...s.alternatives]))].filter(n => bans.some(ban => ban.test(n))).sort((a, b) => b.length - a.length);
    expect(named.length).toBeLessThan(12);
    const escaped = (s: string): string => s.replace(/&/g, '&amp;');
    // The gate knows the old site's addresses: its office page and its company pages carry the rules for a workplace.
    const as: Record<string, string> = { '': 'index', workplace: 'office', village: 'company/village', apps: 'company/apps', people: 'family/people', county: 'company/county', 'county-year': 'company/county-year', 'user-stories': 'family/user-stories' };
    for (const [route, page] of pages) {
      const file = path.join(dir, `${as[route] ?? route}.html`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, route === 'apps' ? named.reduce((html, n) => html.replaceAll(escaped(n), 'It'), page) : page);
    }
    const write = (file: string, value: unknown): void => { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), JSON.stringify(value)); };
    write('content/houses/index.json', { houses: [...homes.map(h => ({ name: h.name })), ...regions.map(r => ({ name: r.name })), ...[...cast.values()].map(c => ({ name: c.displayName }))] });
    write('story/manifest.json', { families: 'story/families.json', byFamily: {} });
    write('story/families.json', { families: homes.map(({ family: f }) => ({ title: f.title, surname: f.surname, address: f.address, tagline: f.tagline, members: [...f.people.map(p => ({ name: p.name })), { name: 'Grandma' }], rooms: [], apps: [] })) });
    write('story/directory.json', JSON.parse(files()['story/directory.json']));
  });
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  test('finds nothing to stop, on any page', () => {
    const found = siteCopy({ dir, root: ROOT, sources: [] });
    expect(found.errors.join('\n')).toBe('');
    expect(found.pending).toEqual([]);
    expect(found.counts.pages).toBe(pages.size);
  });
});

describe('comparisons', () => {
  // These are on hold (content/story/lander.json).
  const service = new Map(readJson<{ services: { id: string; name: string }[] }>('content/story/services.json').services.map(s => [s.id, s.name]));
  const name = new Map(readJson<{ apps: { id: string; name: string }[] }>('content/story/catalog-apps.json').apps.map(a => [a.id, a.name]));
  const held = readJson<{ hold: string[] }>('content/story/lander.json').hold.map((pair) => { const [s, a] = pair.split('|'); return { service: service.get(s)!, app: a, name: name.get(a)! }; });

  test('a held pair is never set side by side outside the store’s own list', () => {
    expect(held.length).toBeGreaterThan(4);
    for (const h of held) {
      expect(h.service && h.name, JSON.stringify(h)).toBeTruthy();
      expect(mayCompare(h.app, h.service), h.name).toBe(false);
      for (const route of read.filter(r => r !== 'apps')) {
        // "Navidrome, alternative to Spotify", with or without another service between them; in its own spelling, because a ring is not Ring
        expect(new RegExp(`${h.name}\\W{0,4} ?(?:alternative to|replaces) [^.]{0,40}\\b${h.service}\\b`).test(words.get(route)!), `${route}: ${h.name} beside ${h.service}`).toBe(false);
      }
    }
    expect(mayCompare('immich', 'Google Photos')).toBe(true);
  });
  test('the front page compares and does not say that an app replaces a service', () => expect(words.get('')).not.toMatch(/\breplac(?:e|es|ed|ing)\b/i));
});

describe('what a page never says', () => {
  const all: [string, string][] = [...pages, ...Object.entries(files())];
  /** Every place where a home is credited: to who built it, or by what its file was filed under. */
  const credits = (texts: readonly [string, string][]): string[] => {
    const terms = guardTerms(builderHandles(ROOT));
    expect(terms.length).toBeGreaterThan(8);
    const filed = homes.flatMap((h) => {
      const spec = readJson<{ name: string; source?: string }>(`content/houses/${h.id}.json`);
      return [spec.source ?? [], spec.name !== h.name && spec.name.length > 12 ? spec.name : []].flat();
    });
    return texts.flatMap(([file, text]) => [...scanText(file, text, terms), ...filed.filter(f => text.includes(f)).map(f => `${file}: ${f}`)]);
  };
  test('no long dash, exclamation mark or picture letter', () => {
    const store = new Set(appStories.map(s => s.name));
    for (const [file, text] of all) {
      expect(/[\u2012-\u2015]/.exec(text)?.[0], file).toBeUndefined();
      expect(/\p{Emoji_Presentation}/u.exec(text)?.[0], file).toBeUndefined();
    }
    for (const [route, text] of words) expect([...store].filter(n => n.includes('!')).reduce((t, n) => t.replaceAll(n, ''), text), route).not.toContain('!');
  });
  test('nobody’s name but ours on a home: no author, source or build name from its file', () => {
    expect(credits(all)).toEqual([]);
    for (const [file, text] of all) expect(text, file).not.toMatch(/"(?:author|source|notes)"\s*:/);
  });
  test('nor in what the player reads, or in the player itself', () => {
    const under = (folder: string, kind: RegExp): [string, string][] =>
      fs.readdirSync(path.join(APP, folder), { recursive: true, encoding: 'utf8' }).filter(f => kind.test(f)).map(f => [`${folder}/${f}`, fs.readFileSync(path.join(APP, folder, f), 'utf8')]);
    const data = under('public', /\.(?:json|svg|txt)$/), source = under('src', /\.(?:ts|css|json)$/);
    expect(Math.min(data.length, source.length)).toBeGreaterThan(100);
    // The source is read whole, comments and all: the guard has no false alarm there, so nothing has to tell a visitor's words from the rest.
    expect(credits([...data, ...source, ['tour.html', fs.readFileSync(path.join(APP, 'tour.html'), 'utf8')]])).toEqual([]);
    for (const [file, text] of data) expect(/"(?:author|source|notes)"\s*:/.exec(text)?.[0], file).toBeUndefined();
  });
  test('no working notes, empty values or markup shown as text', () => {
    for (const [route, page] of pages) {
      const text = words.get(route)!;
      expect(text, route).not.toMatch(/\bundefined\b|\bnull\b|\bNaN\b|\[object |\$\{|&(?:amp|lt|gt|quot);|<\/?[a-z]+>|\bTODO\b|\blorem\b/i);
      // A link or a bold word does not part a sentence.
      expect(wordsOf(page.replace(/<select[\s\S]*?<\/select>/g, 'this').replace(/<\/?(?:a|b|i|em|strong|span)\b[^>]*>/g, '')), route).not.toMatch(/ [,.;:](?: |$)|,,|(?<!\.)\.\.(?!\.)|…\./);
      for (const t of tagsOf(page)) for (const key of ['alt', 'aria-label', 'title', 'content']) expect(t.at[key] ?? '', `${route} ${key}`).not.toMatch(/undefined|null\b|NaN|\[object /);
    }
  });
  test('no price: the store and ci.computer have them', () => {
    // One film's own line is about a school supper: it is quoted whole, in the film, and in the list of stories.
    const quoted = appStories.filter(s => s.film && /[$€£]\d/.test(s.outcome)).map(s => s.outcome);
    for (const [route, text] of words) expect(quoted.reduce((t, q) => t.replaceAll(q, ''), text), route).not.toMatch(/[$€£]\s?\d/);
  });
  test('the stories written for the apps keep the rules that are always on', () => {
    for (const s of appStories.filter(s => !s.film)) for (const text of [s.hook, s.action, s.outcome, s.tip]) expect(errorBans.filter(ban => ban.test(text)).map(String), `${s.id}: ${text}`).toEqual([]);
  });
  test('a screenshot keeps the caption it came with, except that it speaks of whom the page shows', () => {
    const both = 'a family or company on this site.', whose: Record<string, string> = { '': both, apps: both, 404: both, workplace: 'this company.' };
    const captions = new Set([...Object.values(media.apps).flatMap(a => a.shot?.caption ?? []), ...media.ci.hub.map(s => s.caption), ...media.ci.portal.map(s => s.caption)]);
    let shown = 0;
    for (const [route, page] of pages) for (const [, figure] of page.matchAll(/<figure class="shot">([\s\S]*?)<\/figure>/g)) { shown++; expect([...captions].some(c => wordsOf(figure).endsWith(c.replace('this family.', whose[route] ?? 'this family.'))), `${route}: ${wordsOf(figure)}`).toBe(true); }
    expect(shown).toBeGreaterThan(100);
  });
  test('the offices go by the name of the place, never a company’s', () => {
    for (const o of offices) expect(words.get('workplace')).toContain(o.name);
  });
});

test('a room of a life never has two articles', () => {
  for (const l of lives.values()) for (const r of l.home.rooms) expect(inRoom(r.name), r.name).not.toMatch(/\bthe the\b|^in the (?:balcony|terrace|landing|dock|deck|stairs|veranda)\b/i);
});
test('nobody’s name is in small letters', () => {
  // Names that are words of the language as well say nothing.
  const names = [...lives.values()].flatMap(l => l.people.map(p => p.name.split(' ')[0].toLowerCase())).filter(n => n.length > 3 && !/^(?:will|june|iris|rose|mark|grace|hope|jean|sage|dawn|pearl|carol|lily|violet|olive|greet)$/.test(n)), any = new RegExp(`(?<![\\p{L}\\d/@.#=-])(?:${[...new Set(names)].join('|')})(?![\\p{L}\\d/=-])`, 'u');
  for (const [route, text] of words) expect(any.exec(text)?.[0], `${route}: …${text.slice(Math.max(0, (any.exec(text)?.index ?? 0) - 40), (any.exec(text)?.index ?? 0) + 30)}`).toBeUndefined();
});
test('a room reads well inside a sentence', () => {
  const said = { Library: 'in the library', "Steve's room": 'in Steve’s room', 'Sally and John’s bedroom': 'in Sally and John’s bedroom', 'Kids’ room': 'in the kids’ room', 'Kids corner': 'in the kids’ corner', "Grandchild's bedroom": 'in the grandchild’s bedroom', 'Bedroom two': 'in bedroom two', 'TV room': 'in the TV room', Dining: 'in the dining room', 'Desk & workshop': 'at the desk & workshop', 'Upstairs desk': 'at the upstairs desk', 'Desk nook': 'in the desk nook',
    'The hall with the novel': 'in the hall with the novel', 'Balcony with the rope': 'on the balcony with the rope', Dock: 'on the dock', 'Studio floor': 'on the studio floor', 'Long table': 'at the long table', 'Grandma Bisi’s room': 'in Grandma Bisi’s room', 'Timber hall of 1931': 'in the timber hall of 1931', 'Gallery with the desk': 'in the gallery with the desk', 'Living room on the patio': 'in the living room on the patio', 'Desks for eight at the north window': 'at the desks for eight at the north window' };
  for (const [label, words] of Object.entries(said)) expect(inRoom(label)).toBe(words);
});
