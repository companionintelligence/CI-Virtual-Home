import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { App as Page } from '../src/app/App';
import { PartError, PlanError } from '../src/scene/HomePlanner';
import { openPage, Piece } from './support/page';

/** What the parts that draw, plan and tell are asked for here, and what they answer. */
const world = vi.hoisted(() => ({
  /** Homes that are being planned, the first one first. */ planning: [] as { plan(own?: object): void; fail(error: Error): void }[],
  /** Homes that came to the screen. */ shown: [] as unknown[],
  said: [] as string[],
  /** The graphics device goes. */ lose: (_: Error): void => {},
  /** The visitor chooses an hour, which is written into the address at once. */ light: (_: boolean): void => {},
  index: null as object | null, story: null as object | null,
}));
vi.mock('../src/core/Engine', async () => { const { but } = await import('./support/page'); return { Engine: { create: () => Promise.resolve(but({ onError: (gone: typeof world.lose) => { world.lose = gone; return () => {}; } })) } }; });
vi.mock('../src/app/HomeSession', async () => {
  const { but } = await import('./support/page'), session = { view: { mode: 'whole' }, time: 'bright-midday', immersive: false, onLight: (chosen: typeof world.light) => { world.light = chosen; return () => {}; }, show: (planned: unknown) => { world.shown.push(planned); return Promise.resolve(); } };
  return { calm: () => true, HomeSession: { create: () => Promise.resolve(but(session)) } };
});
vi.mock('../src/scene/HomePlanner', async (original) => {
  const { but } = await import('./support/page');
  const plan = (): Promise<unknown> => new Promise((done, fail) => { world.planning.push({ fail, plan: (own = {}) => done({ plan: { name: 'A home', rooms: [], items: [], storeys: [], ...own }, places: [], problems: [] }) }); });
  return { ...await original<object>(), HomePlanner: class { constructor() { return but({ plan }); } } };
});
vi.mock('../src/ui/StudioHUD', async () => { const { but } = await import('./support/page'); return { PRESETS: [], StudioHUD: class { constructor() { return but({ onFit: new Set(), panels: but({ active: null }), say: (text: string) => { world.said.push(text); } }); } } }; });
vi.mock('../src/player/TourPlayer', async () => { const { but } = await import('./support/page'); return { TourPlayer: class { constructor() { return but({ moments: [], offered: null, baring: false }); } } }; });
vi.mock('../src/player/story', async (original) => ({
  ...await original<object>(), loadStories: () => (world.index ? Promise.resolve(world.index) : Promise.reject(new Error('offline'))), loadStory: () => (world.story ? Promise.resolve(world.story) : Promise.reject(new Error('offline'))),
}));
vi.mock('../src/scene/models/load', () => ({ loadModels: () => Promise.reject(new URIError('URI malformed')) }));
vi.mock('../src/scene/FoliageImpostorSystem', () => ({ needsOf: () => ({ seeds: [], pictures: [] }) }));
for (const [file, name] of [['../src/app/Views', 'Views'], ['../src/ui/Marks', 'Marks'], ['../src/app/Headset', 'Headset'], ['../src/scene/foliage/nursery', 'Nursery']] as const) vi.doMock(file, async () => { const { but } = await import('./support/page'); return { WHOLE: { mode: 'whole' }, [name]: class { constructor() { return but({ gathering: false, leading: null }); } } }; });

const PLACES = [{ id: 'aurora', name: 'Aurora Villa', kind: 'family', story: 'halvorsen', title: 'The Halvorsen family' }, { id: 'loft', name: 'Warehouse Loft', kind: 'family', story: 'duarte', title: 'The Duarte family' }];
const story = { kind: 'family', title: 'The Halvorsen family', tagline: 'Two studies.', label: 'Fictional family. Real software.', page: 'family/halvorsen', small: [], people: [], chapters: [], beats: [] };
const FILE = JSON.stringify({ name: 'Garden studio', models: [{ url: 'chair 50%.glb' }] });

let reload = vi.fn(), files = new Map<string, () => Promise<Response>>();
/** Until everything that was on its way has come. */
const settled = async (): Promise<void> => { for (let i = 0; i < 12; i++) await new Promise((done) => { setTimeout(done, 0); }); };
const where = (): string => location.href.replace('https://homes.test/', '');

/** Someone opens an address of the page. `known` is what the page itself says of the places it knows. */
async function visit(address: string, known: object = {}) {
  const at = new URL(address, 'https://homes.test/'), page = openPage(), go = (_: unknown, __: string, to: string): void => { at.href = new URL(to, at.href).href; };
  Object.assign(document.documentElement, { classList: { toggle: () => {} } });
  Object.assign(page, { baseURI: at.href, hidden: false });
  Object.assign(window, { parent: window });
  vi.stubGlobal('location', Object.assign(at, { reload }));
  vi.stubGlobal('history', { pushState: go, replaceState: go });
  vi.stubGlobal('requestAnimationFrame', (then: () => void) => { setTimeout(then, 0); return 0; });
  vi.stubGlobal('fetch', (file: string) => files.get(new URL(file, at.href).pathname)?.() ?? Promise.resolve(new Response('', { status: 404 })));
  const cover = new Piece('div'), ui = new Piece('main'), stage = Object.fromEntries(['canvas', 'overlay', 'sticks'].map((name) => [name, new Piece('div')]));
  page.body.append(ui, cover);
  Object.assign(page, { querySelector: (selector: string) => (selector === '#places' ? { textContent: JSON.stringify(known) } : page.body.querySelector(selector)) });
  const { App } = await import('../src/app/App'), opening = App.open({ ...stage, ui, cover } as unknown as Parameters<typeof App.open>[0]);
  await settled();
  /** What lies over the home: how it is meant, and its heading. */
  const card = (): string => (cover.hidden ? 'nothing' : `${cover.dataset.state}: ${cover.querySelector('h1')?.textContent ?? ''}`);
  return { page, ui, cover, card, app: (): Promise<Page> => opening };
}

beforeEach(() => {
  Object.assign(world, { planning: [], shown: [], said: [], index: { places: PLACES, links: {} }, story });
  reload = vi.fn();
  files = new Map(['aurora', 'loft'].map((id) => [`/homes/${id}.json`, () => Promise.resolve(Response.json({ id }))]));
  files.set('/samples/garden.json', () => Promise.resolve(new Response(FILE)));
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('a graphics device that is taken back', () => {
  it('leaves its card up when a home was on its way', async () => {
    const { card, app } = await visit('tour?home=aurora');
    expect(card()).toBe('loading: Aurora Villa');
    world.lose(new Error('gone'));
    expect(card()).toBe('failed: The picture stopped');
    world.planning[0]!.plan();
    await settled();
    expect({ card: card(), shown: world.shown.length }).toEqual({ card: 'failed: The picture stopped', shown: 0 });
    // It opened, and nothing more can be drawn in it: whatever is asked for next needs the page anew.
    await (await app()).follow((await import('../src/app/address')).readAddress('?home=loft'));
    expect({ asked: world.planning.length, reloads: reload.mock.calls.length }).toEqual({ asked: 1, reloads: 1 });
  });
  it('leaves nothing to come back to but the page anew', async () => {
    const { card } = await visit('tour?home=aurora');
    world.planning[0]!.plan();
    await settled();
    expect(card()).toBe('nothing');
    world.lose(new Error('gone'));
    history.pushState(null, '', 'tour?home=loft');
    window.dispatchEvent(new Event('popstate'));
    await settled();
    expect({ card: card(), asked: world.planning.length, reloads: reload.mock.calls.length }).toEqual({ card: 'failed: The picture stopped', asked: 1, reloads: 1 });
  });
  it('leaves the address as it was, so that the page opened anew comes back to the same story', async () => {
    const { card } = await visit('tour?home=aurora&family=halvorsen&beat=up-push');
    world.planning[0]!.plan();
    await settled();
    const before = where();
    world.lose(new Error('gone'));
    // The home closes under the card, which is written down a little later.
    world.light(true);
    expect({ card: card(), where: where() }).toEqual({ card: 'failed: The picture stopped', where: before });
  });
  it('keeps the way back when a wrong file is dropped on its card', async () => {
    const { card, cover } = await visit('tour?home=aurora'), wrong = Object.assign(new Event('drop', { cancelable: true }), { dataTransfer: { types: ['Files'], files: [{ name: 'chair.glb' }] } });
    world.planning[0]!.plan();
    await settled();
    world.lose(new Error('gone'));
    window.dispatchEvent(wrong);
    await settled();
    expect({ card: card(), again: cover.querySelectorAll('button').map((b) => b.textContent) }).toEqual({ card: 'failed: The picture stopped', again: ['Try again'] });
  });
});

describe('a home whose file does not come', () => {
  it('can be tried again when that is the fault of the server, and not when there is none', async () => {
    for (const [status, title, again] of [[500, 'This home could not be opened', ['Try again']], [503, 'This home could not be opened', ['Try again']], [404, 'This home is not open in 3D', []]] as const) {
      files.set('/homes/aurora.json', () => Promise.resolve(new Response('no', { status, headers: { 'content-type': 'text/plain' } })));
      const { card, cover } = await visit('tour?home=aurora');
      expect({ card: card(), again: cover.querySelectorAll('button').map((b) => b.textContent) }, String(status)).toEqual({ card: `failed: ${title}`, again });
    }
  });
});

describe('a part of the page that does not come', () => {
  it('is said on the card, and the page opens anew when it is tried again: a browser does not ask twice for a part of a page', async () => {
    const { card, cover } = await visit('tour?home=aurora');
    world.planning[0]!.fail(new PartError(new TypeError('Failed to fetch dynamically imported module')));
    await settled();
    expect({ card: card(), text: cover.querySelector('p')?.textContent, again: cover.querySelectorAll('button').map((b) => b.textContent), reloaded: reload.mock.calls.length })
      .toEqual({ card: 'failed: This home could not be opened', text: 'A part of this page could not be loaded. Check the connection and try again.', again: ['Try again'], reloaded: 0 });
    cover.querySelector('button')!.click();
    expect(reload).toHaveBeenCalledOnce();
    expect(where()).toBe('tour?home=aurora');
  });
});

describe('a story that does not come', () => {
  it('is said, and stays in the address for the next time', async () => {
    world.story = null;
    await visit('tour?home=aurora&family=halvorsen&beat=up-push');
    world.planning[0]!.plan();
    await settled();
    expect(world.said).toEqual(['The tour could not be loaded. Look around, or reload the page to try again.']);
    world.light(true);
    expect(where()).toBe('tour?home=aurora&family=halvorsen&beat=up-push&tod=bright-midday');
  });
  it('is not forgotten when not even the list of them came', async () => {
    world.index = null;
    await visit('tour?family=halvorsen&member=mats');
    world.planning[0]!.plan();
    await settled();
    expect({ where: where(), said: world.said.length }).toEqual({ where: 'tour?family=halvorsen&member=mats', said: 1 });
  });
  it('is no matter for a home that was opened without one', async () => {
    world.index = null;
    await visit('tour?home=aurora');
    world.planning[0]!.plan();
    await settled();
    expect({ where: where(), said: world.said }).toEqual({ where: 'tour?home=aurora', said: [] });
  });
});

describe('a home that somebody made', () => {
  it('ends on a card when something it brings cannot be read', async () => {
    const { card, cover } = await visit('tour?spec=samples/garden.json');
    world.planning[0]!.plan({ models: [{ url: 'chair 50%.glb' }] });
    await settled();
    expect({ card: card(), words: cover.textContent.includes('URI malformed') }).toEqual({ card: 'failed: This home cannot be built', words: true });
  });
  it('says why one of ours cannot be built, on the card and to whoever repairs it', async () => {
    const told = vi.spyOn(console, 'error').mockImplementation(() => {}), { card, cover } = await visit('tour?home=aurora');
    world.planning[0]!.fail(new PlanError('It cannot be built as it is described.', ['core: the Companion Core could not be set up anywhere in this home']));
    await settled();
    expect(card()).toBe('failed: This home could not be opened');
    for (const words of [cover.textContent, told.mock.calls.flat().map(String).join(' ')]) expect(words).toContain('the Companion Core could not be set up anywhere in this home');
    told.mockRestore();
  });
  it('leaves the home on show standing when its file has mistakes', async () => {
    const { ui, card, app } = await visit('tour?home=aurora');
    world.planning[0]!.plan();
    await settled();
    const building = (await app()).build(FILE, null);
    await settled();
    world.planning[1]!.fail(new PlanError('It cannot be built.', ['rooms: missing']));
    await building;
    expect({ card: card(), dialog: ui.querySelector('dialog[open]')?.querySelector('h2')?.textContent, where: where() }).toEqual({ card: 'nothing', dialog: 'This home cannot be built', where: 'tour?home=aurora&family=halvorsen' });
  });
});

describe('the address', () => {
  it('names what is on its way, and not what is still on show', async () => {
    const { card } = await visit('tour?home=aurora');
    world.planning[0]!.plan();
    await settled();
    let come = (_: Response): void => {};
    files.set('/samples/garden.json', () => new Promise((done) => { come = done; }));
    history.pushState(null, '', 'tour?spec=samples/garden.json');
    window.dispatchEvent(new Event('popstate'));
    world.light(true);
    expect(where()).toBe('tour?spec=samples/garden.json');
    come(new Response('{"name": "Garden studio"}'));
    await settled();
    world.light(true);
    expect(where()).toBe('tour?spec=samples/garden.json');
    world.planning[1]!.plan();
    await settled();
    expect({ card: card(), where: decodeURIComponent(where()) }).toEqual({ card: 'nothing', where: 'tour?tod=bright-midday&spec=samples/garden.json' });
  });
  it('goes on naming what is not there', async () => {
    const { card } = await visit('tour?home=nowhere');
    expect(card()).toBe('failed: There is no home at this address');
    world.light(true);
    expect(where()).toBe('tour?home=nowhere');
  });
  it('may call an office a home, or a home an office: what is known of it counts for more', async () => {
    const known = { aurora: { name: 'Aurora Villa', src: null, story: 'family/halvorsen' }, florist: { name: 'Wedding florist', src: null, story: 'workplace?space=florist' } };
    for (const index of [world.index, null]) for (const [asked, name, to] of [['tour?home=florist', 'Wedding florist', 'tour?office=florist'], ['tour?office=aurora', 'Aurora Villa', index ? 'tour?home=aurora&family=halvorsen' : 'tour?home=aurora']] as const) {
      Object.assign(world, { index, planning: [] });
      const { card } = await visit(asked, known);
      expect(card()).toBe(`loading: ${name}`);
      world.planning[0]!.plan();
      await settled();
      expect({ card: card(), where: where() }, `${asked} ${index ? 'with' : 'without'} the stories`).toEqual({ card: 'nothing', where: to });
    }
  });
  it('is one of an office where the card says so', async () => {
    const { card, cover } = await visit('tour?office=nowhere');
    world.planning[0]!.fail(Object.assign(new PlanError('There is no such office.', []), { missing: true }));
    await settled();
    expect(cover.querySelectorAll('a').map(a => a.href)).toEqual(['./?type=office']);
    expect({ card: card(), words: cover.textContent }).toEqual({ card: 'failed: There is no office at this address', words: 'There is no office at this addressIt may have moved. Choose another place in the gallery.Office gallery' });
  });
});
