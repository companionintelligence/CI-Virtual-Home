// The homes that open: which pictures a page may ask for, what it does without them, and what stands where in them.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, describe, expect, test, vi } from 'vitest';
import { HERO, homes, indoors } from '../data/homes.ts';
import type { Home } from '../data/homes.ts';
import { fitting, zoomOf } from '../data/labels.ts';
import { momentsOf } from '../data/moments.ts';
import { above, apart, cuts, parts } from '../data/opened.ts';
import type { Opened, Shape } from '../data/opened.ts';
import { RENDERS } from '../data/pictures.ts';
import { APP } from '../data/repo.ts';
import { pages, tagsOf } from './pages.ts';
import type { Tag } from './pages.ts';

const has = fs.existsSync(path.join(RENDERS, 'index.json'));
/** The widths a picture is offered in, by the folder each narrow copy is in; '' for the picture itself. */
const folders = (t: Tag): string[] => [...new Set([t.at.src, ...(t.at.srcset?.split(', ').map(s => s.split(' ')[0]) ?? [])].map(a => /renders\/(w\d+)\//.exec(a)?.[1] ?? ''))];
/** Every home on a page that can be opened: its first picture, and the names of the others. */
function opening(route: string): { first: Tag; names: string[] }[] {
  const list = tagsOf(pages.get(route)!), next = (i: number): Tag => list.slice(i).find(t => t.name === 'img')!;
  return list.flatMap((t, i) => (t.at['data-casts'] ? [{ first: next(i), names: (JSON.parse(t.at['data-casts']) as (string | null)[][]).flatMap(c => c.slice(1) as string[]) }] : t.at['data-lift'] ? [{ first: next(i), names: [t.at['data-lift']] }] : []));
}

describe.skipIf(!has)('the pictures of a home that opens', () => {
  test('every one that a script may fetch is there, in each width that the first one has', () => {
    let count = 0;
    for (const route of pages.keys()) for (const { first, names } of opening(route)) for (const name of names) for (const folder of folders(first)) {
      expect(fs.existsSync(path.join(RENDERS, folder, name)), `${route || 'front'}: ${folder}/${name}`).toBe(true);
      count++;
    }
    expect(count).toBeGreaterThan(homes.length);
  });
  test('a page opens by day: no other light is on it until a visitor moves the sun', () => {
    for (const [route, page] of pages) for (const t of tagsOf(page).filter(t => t.name === 'img' && /renders\//.test(t.at.src))) expect(t.at.src, route || 'front').not.toMatch(/(?:overcast-morning|golden-hour|blue-hour)\.webp$/);
    const [{ first }] = opening('');
    expect(first.at.src).toMatch(/closed-bright-midday\.webp$|closed\.webp$/);
    expect(first.at.loading).toBeUndefined();
  });
  test('only the first screen’s picture is fetched before the page is read', () => {
    for (const route of ['', ...homes.flatMap(h => [`homes/${h.id}`, `family/${h.family.slug}`])]) expect(tagsOf(pages.get(route)!).filter(t => t.name === 'img' && t.at.fetchpriority === 'high'), route).toHaveLength(1);
  });
  test('a home, its family and its card can each be opened, and every room on them is a way in', () => {
    for (const h of homes.filter(h => above(h.id))) {
      expect(opening(`homes/${h.id}`).length, h.id).toBeGreaterThan(0);
      const rooms = [...pages.get(`homes/${h.id}`)!.matchAll(/<li class="mark mark-room[^"]*"[^>]*><a href="([^"]+)"/g)].map(m => new URL(m[1].replaceAll('&amp;', '&'), 'https://a.test/homes/x').searchParams);
      expect(rooms.length, h.id).toBeGreaterThan(0);
      for (const q of rooms) expect([q.get('home'), q.get('view'), h.places.some(r => r.id === q.get('room'))], h.id).toEqual([h.id, 'dollhouse', true]);
    }
    expect(pages.get('')!.match(/<div class="cast" data-lift=/g)).toHaveLength(homes.filter(h => above(h.id)).length);
  });
  test('on a small phone, where a person is their disc alone, each has 44 pixels to press', () => {
    let pairs = 0;
    for (const h of homes.filter(h => above(h.id))) {
      const page = pages.get(`family/${h.family.slug}`)!, zoom = Number(/--zoom-phone:([\d.]+)/.exec(page)![1]);
      const discs = [.../<ul class="toy-marks"[\s\S]*?<\/ul>/.exec(page)![0].matchAll(/<li class="mark mark-who( mark-below)?" data-in="([^"]+)" style="--x:([\d.-]+);--y:([\d.-]+);--x2:([\d.-]+);--y2:([\d.-]+)"/g)];
      // As data/labels.ts reckons: the picture is 410 pixels wide, and a disc stands 28 over or under its point.
      for (const [state, z] of [[1, zoom], [2, 1]]) {
        const at = discs.filter(d => d[2].includes(String(state))).map(d => [(.5 + (Number(d[1 + 2 * state]) - .5) * z) * 410, (1 + (Number(d[2 + 2 * state]) - 1) * z) * 256.25 + (d[1] ? 28 : -28)]);
        for (const [i, a] of at.entries()) for (const b of at.slice(i + 1)) { pairs++; expect(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])), `${h.family.slug} ${state}`).toBeGreaterThanOrEqual(44); }
      }
    }
    expect(pairs).toBeGreaterThan(10);
  });
});

describe('the first screen of the front page', () => {
  const strip = [...pages.get('')!.matchAll(/<ul class="hero-moments"[\s\S]*?<\/ul>/g)][0][0], links = [...strip.matchAll(/<a href="([^"]+)"[^>]*data-points="([^"]+)"/g)].map(m => ({ q: new URL(m[1].replaceAll('&amp;', '&'), 'https://a.test/').searchParams, who: m[2] }));
  test('each moment beside the home leads to that person, in that room of the opened home', () => {
    expect(links).toHaveLength(3);
    for (const { q, who } of links) {
      const m = momentsOf(HERO.family).find(m => m.id === q.get('beat'))!;
      expect([q.get('home'), q.get('family'), q.get('view'), m.person!.id]).toEqual([HERO.id, HERO.family.slug, 'dollhouse', who]);
      expect(q.get('storey')).toBe(String(indoors[HERO.id].storeys.findIndex(s => s.includes(indoors[HERO.id].moments[m.id]))));
      if (apart(HERO.id)) expect(pages.get(''), who).toMatch(new RegExp(`<li class="mark mark-who[^"]*" data-who="${who}"`));
    }
  });
  test('its headline and both of its buttons need no script', () => {
    const first = pages.get('')!.split('<section class="hero"')[1].split('</section>')[0], plain = first.replace(/<(\w+)[^>]*\bneeds-js\b[\s\S]*?<\/\1>/g, '');
    expect(plain).toMatch(/<h1/);
    const alternatives = tagsOf(plain).find(t => t.name === 'a' && t.at.href === 'https://hub.ci.computer/store?category=alternatives');
    expect(alternatives?.at.rel).toBe('noopener noreferrer');
    expect(tagsOf(plain).filter(t => /\bbtn-(?:primary|secondary)\b/.test(t.at.class ?? '')).map(t => t.at.href)).toEqual([`./tour?home=${HERO.id}&family=${HERO.family.slug}`, 'https://ci.computer/core']);
  });
});

describe('what do you rent today', () => {
  const band = pages.get('')!.split('data-rent>')[1].split('</section>')[0], tags = tagsOf(band);
  test('every service has one answer: a home, a person and the app that does the job', () => {
    const asked = tags.filter(t => t.name === 'input' && t.at.name === 'rent').map(t => t.at.value), said = tags.filter(t => t.name === 'article').map(t => t.at.id);
    expect(asked.length).toBeGreaterThan(8);
    expect(said).toEqual(asked.map(v => `answer-${v}`));
    // Without a script the first is answered and the others are a table.
    expect(tags.filter(t => t.name === 'article' && !('hidden' in t.at))).toHaveLength(1);
  });
  test('an answer is about the home its line names', () => {
    const lines = [...band.matchAll(/<p class="swap-where"><a href="([^"]+)"|<(?:span|div) class="swap-where"><a href="([^"]+)"/g)].map(m => m[1] ?? m[2]), answers = [...band.matchAll(/<article[\s\S]*?<\/article>/g)].map(m => m[0]);
    expect(lines).toHaveLength(answers.length);
    for (const [i, line] of lines.entries()) expect(answers[i], line).toContain(line);
  });
});

describe('without the pictures', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-stills-'));
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); });
  /** The header of a WebP file, which is all that is read of it here. */
  const still = (name: string, width = 1600, height = 1000): void => {
    const b = Buffer.alloc(30);
    b.write('RIFF', 0); b.writeUInt32LE(22, 4); b.write('WEBPVP8X', 8); b.writeUInt32LE(10, 16); b.writeUIntLE(width - 1, 24, 3); b.writeUIntLE(height - 1, 27, 3);
    fs.writeFileSync(path.join(dir, name), b);
  };
  const SHAPE: Shape = { top: [[.2, .5], [.3, .3], [.7, .28], [.8, .5]], foot: [[.2, .7], [.5, .85], [.8, .68]], wall: .16 };
  const pair = (id: string): object => ({ above: { closed: `${id}-closed.webp`, dollhouse: `${id}-dollhouse.webp`, shape: SHAPE, rooms: {}, core: [.5, .6] } });
  const render = async (stills: object | null): Promise<(route: string) => string> => {
    if (stills) fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({ version: 1, homes: stills }));
    vi.stubEnv('SITE_RENDERS', dir);
    vi.resetModules();
    const { renderPage } = await import('../render.ts') as { renderPage(route: string, asset: (source: string, root: string) => string): string | null };
    return route => renderPage(route, (source, root) => root + source)!;
  };
  const [a, b, c] = ['aurora', 'vanilla', 'epiphany'].map(id => homes.find(h => h.id === id)!) as [Home, Home, Home];

  test('every page stands with the pictures it had before, and nothing on it opens', async () => {
    const page = await render(null);
    for (const route of ['', `homes/${a.id}`, `family/${a.family.slug}`]) {
      const own = page(route), tags = tagsOf(own);
      expect(own, route).toContain('class="hero-frame"');
      expect(tags.filter(t => 'data-casts' in t.at || (t.at['data-lift'] ?? '') !== ''), route).toEqual([]);
      expect(tags.some(t => t.at.src?.endsWith('site/client/toy.ts')), route).toBe(false);
      expect(tags.filter(t => t.name === 'h1'), route).toHaveLength(1);
      expect(tags.find(t => t.name === 'img' && t.at.fetchpriority === 'high')!.at.src, route).toMatch(/portal\//);
    }
  });
  test('a render is found by what the index calls it, and one that is named but not there is the picture from before', async () => {
    still('from-the-garden.webp', 1600, 900); still('at-the-door.webp', 900, 1200); still(`${b.id}-wide.webp`, 1600, 900);
    const page = await render({ [a.id]: { wide: 'from-the-garden.webp', tall: 'at-the-door.webp', inside: 'gone.webp' } });
    const own = page(`homes/${a.id}`), first = tagsOf(own).find(t => t.name === 'img' && t.at.fetchpriority === 'high')!;
    expect(first.at.src).toMatch(/renders\/from-the-garden\.webp$/);
    expect(own).toMatch(/<source media="\(max-width: 640px\)" srcset="[^"]*renders\/at-the-door\.webp 900w"/);
    expect(own).toMatch(/portal\/showcase\/aurora-inside\.webp/);
    // A file the index does not name is not a picture of the site.
    expect(page(`homes/${b.id}`)).not.toMatch(/renders\//);
  });
  test('a pair opens; half of one, or two that do not lie over each other, do not', async () => {
    still(`${a.id}-closed.webp`); still(`${a.id}-dollhouse.webp`);
    still(`${b.id}-closed.webp`);
    still(`${c.id}-closed.webp`); still(`${c.id}-dollhouse.webp`, 1600, 900);
    const page = await render({ [a.id]: pair(a.id), [b.id]: pair(b.id), [c.id]: pair(c.id) });
    const own = page(`homes/${a.id}`);
    // Closed and without its roof: no storeys to part and no other light, so neither is offered.
    expect([...own.matchAll(/name="view" value="(\d)"/g)].map(m => m[1])).toEqual(['0', '1']);
    expect(own).toContain('Dollhouse</span>');
    expect(own).not.toContain('Floors</span>');
    expect(own).not.toContain('class="toy-day');
    for (const h of [b, c]) expect(page(`homes/${h.id}`), h.id).not.toContain('data-casts');
    expect(page('').match(/<div class="cast" data-lift=/g)).toHaveLength(1);
  });
  test('floors that part and four lights are offered once all of them are there', async () => {
    const lights = ['overcast-morning', 'bright-midday', 'golden-hour', 'blue-hour'], states = ['closed', 'dollhouse', 'floors'], named = (light?: string): Record<string, string> => Object.fromEntries(states.map(s => [s, `${a.id}-${s}${light ? `-${light}` : ''}.webp`]));
    const entry = { apart: { ...named(), shape: { ...SHAPE, storeys: [SHAPE.foot, SHAPE.foot], lifts: [[0, 0, 1], [0, -.1, 1.02], [0, -.3, 1.05]] }, rooms: {}, core: {}, lights: Object.fromEntries(lights.map(l => [l, named(l)])) } };
    for (const name of [named(), ...lights.map(named)].flatMap(Object.values) as string[]) still(name);
    const page = await render({ [a.id]: entry }), whole = page('');
    expect(whole).toContain('Floors</span>');
    expect(tagsOf(whole).find(t => t.at.type === 'range')!.at).toMatchObject({ min: '0', max: '3', value: '1', 'aria-valuetext': 'Bright midday' });
    vi.resetModules();
    fs.rmSync(path.join(dir, `${a.id}-floors-blue-hour.webp`));
    const { renderPage } = await import('../render.ts') as { renderPage(route: string, asset: (source: string, root: string) => string): string | null };
    const less = renderPage('', (source, root) => root + source)!;
    expect(less).toContain('Floors</span>');
    expect(less).not.toContain('type="range"');
  });
});

describe('what is where in an opened home', () => {
  const shape: Shape = { top: [[.2, .5], [.3, .3], [.7, .28], [.8, .5]], foot: [[.2, .7], [.5, .85], [.8, .68]], wall: .16, storeys: [[[.2, .7], [.5, .85], [.8, .68]], [[.3, .5], [.5, .6], [.7, .5]]], lifts: [[0, 0, 1], [.01, -.1, 1.02], [.02, -.3, 1.05]] };
  const o: Opened = { casts: [{ light: null, pictures: [0, 1, 2].map(i => ({ src: `${i}.webp`, width: 1600, height: 1000, set: [] })) }], shape, rooms: {}, core: {} };

  test('the cuts follow the roof: its lid ends at its edge and the window at the ground', () => {
    const style = cuts(shape), numbers = (name: string): number[][] => /polygon\(([^)]*)\)/.exec(style.split(`--${name}:`)[1])![1].split(',').map(p => p.split(' ').map(parseFloat));
    expect(style.startsWith('--wall:16%;')).toBe(true);
    expect(numbers('over').slice(0, 2)).toEqual([[0, 0], [100, 0]]);
    expect(Math.max(...numbers('over').map(p => p[1]))).toBe(85);
    // The lid reaches no lower than the roof's edge, which is a wall's height above the ground.
    expect(Math.max(...numbers('lid').map(p => p[1]))).toBeLessThanOrEqual(85 - 16 + .01);
    expect(Math.min(...numbers('lid').map(p => p[1]))).toBe(28);
  });
  test('the lowest storey stays where it is, the others and the roof go', () => {
    const moving = parts(shape);
    expect(moving).toHaveLength(2);
    expect(moving[0].outline).toContain('polygon(');
    expect(moving[1]).toEqual({ move: '--dx:2%;--dy:-30%;--grow:1.05' });
  });
  test('a home is never shown so large that it leaves its picture', () => {
    for (const seen of [1, .78, .625]) { const z = zoomOf(o, seen); expect(z).toBeGreaterThanOrEqual(1); expect(z * .6).toBeLessThanOrEqual(Math.max(.6, .92 * seen)); }
  });
  test('names never touch: where two would, the first one stays', () => {
    const at = (text: string, x: number, y: number): { text: string; where: [[number, number], [number, number]] } => ({ text, where: [[x, y], [x, y]] });
    const names = fitting(o, [at('Kitchen', .5, .6), at('Living room', .51, .6), at('Library', .25, .7)], { most: 9 }).map(p => p.label.text);
    expect(names[0]).toBe('Kitchen');
    expect(names).toContain('Library');
    expect(fitting(o, [at('Kitchen', .5, .6), at('Kitchen two', .5, .6), at('Kitchen three', .5, .6)], { most: 9 })).toHaveLength(2);
    expect(fitting(o, [at('Kitchen', .5, .6), at('Library', .25, .7)], { most: 1 })).toHaveLength(1);
    expect(fitting(o, [{ text: 'Cellar', where: [null, null] }], { most: 9 })).toEqual([]);
  });
});

describe('the little houses', () => {
  const folder = path.join(APP, 'public/brand/houses'), size = (name: string): string => /^<svg [^>]*width="\d+" height="\d+"/.exec(fs.readFileSync(path.join(folder, `${name}.svg`), 'utf8'))![0];
  test('every home has one, and its three drawings lie over each other', () => {
    for (const h of homes) for (const part of ['-open', '-roof']) expect(size(h.id + part), h.id).toBe(size(h.id));
    expect(size('empty-lot')).toBeTruthy();
    // Nothing is left of a home that has gone.
    const known = new Set([...homes.flatMap(h => [h.id, `${h.id}-open`, `${h.id}-roof`]), 'empty-lot']);
    expect(fs.readdirSync(folder).filter(f => !known.has(f.slice(0, -4)))).toEqual([]);
  });
  test('they are small, and carry no script and nobody’s name', () => {
    for (const name of fs.readdirSync(folder)) { const svg = fs.readFileSync(path.join(folder, name), 'utf8'); expect(svg.length, name).toBeLessThan(24_000); expect(svg, name).not.toMatch(/<script|<text|<title|href=|\bon\w+=/); }
  });
  test('the page of the empty street has all of them', () => {
    const street = pages.get('404')!.split('class="street"')[1].split('</ul>')[0];
    for (const h of homes) expect(street, h.id).toContain(`brand/houses/${h.id}.svg`);
  });
});

describe('the rooms of every home (pnpm site:houses writes them)', () => {
  test('each moment and each person is in a room that is there', () => {
    expect(Object.keys(indoors)).toEqual(homes.map(h => h.id));
    for (const h of homes) {
      const { storeys, top, moments } = indoors[h.id], rooms = new Set(storeys.flat()), beats = new Set(h.family.file.beats.map(b => b.id));
      expect(top, h.id).toBeLessThan(storeys.length);
      for (const [beat, room] of Object.entries(moments)) expect([beats.has(beat), rooms.has(room)], `${h.id}: ${beat} in ${room}. Run pnpm site:houses`).toEqual([true, true]);
      for (const p of h.family.people) expect(rooms.has(p.place), `${h.id}: ${p.name}`).toBe(true);
      expect(rooms.has(h.family.corePlace), `${h.id}: the Core`).toBe(true);
    }
  });
  test('the drawing and the rooms of a home are those its plan has today', async () => {
    const { planned } = await import('../scripts/plan.ts'), h = homes.find(h => h.id === 'city-one-bed')!, { closed, open, roof, lot: _, ...rooms } = planned(h.id, h.family.slug);
    expect(rooms, 'Run pnpm site:houses').toEqual(indoors[h.id]);
    for (const [name, svg] of [['', closed], ['-open', open], ['-roof', roof]]) expect(fs.readFileSync(path.join(APP, `public/brand/houses/${h.id}${name}.svg`), 'utf8') === svg, `${h.id}${name}.svg is not what the plan gives today. Run pnpm site:houses`).toBe(true);
  }, 60_000);
});
