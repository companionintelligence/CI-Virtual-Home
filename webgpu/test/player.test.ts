import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { DataUtils, Vector3 } from 'three/webgpu';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { levelLabel } from '../../scripts/story/lib/plan-map.mts';
import { bakeLight } from '../scripts/light/bake';
import { packLight } from '../scripts/light/pack';
import { homes as pages } from '../site/data/homes';
import { addressOf, linkTo, ownFile, readAddress } from '../src/app/address';
import { fetchSpec, plainly, readSpec } from '../src/app/files';
import { IdlePolicy } from '../src/app/idle';
import { isSlow, lightOf, receive, sendForLight } from '../src/app/light';
import { availableEffects, EFFECTS, resolveFeatures, withoutEffects, type Effect } from '../src/core/features';
import { facing, lookingAt, viewTan } from '../src/navigation/pose';
import { Site } from '../src/navigation/Site';
import { LENS } from '../src/navigation/WalkSpace';
import { shadeIn, type Daylight } from '../src/app/ShadeMeter';
import { crossing, findCrossing, momentAt, MOMENTS, openWaters, stamp } from '../src/player/demos/camera';
import { DONE, routine, stateAt } from '../src/player/demos/movieNight';
import { HERS, PAPERS, verdict } from '../src/player/demos/proofs';
import { clothIn, wallAt } from '../src/player/demos/props';
import { RECEIPTS, search } from '../src/player/demos/receipts';
import { FIRST_CHORD, held, noteFor, RATE, recording, SECONDS, SHORTEST } from '../src/player/demos/record';
import { RoomLight } from '../src/player/demos/roomLight';
import { Director, secondsFor, SPOKEN_GAP } from '../src/player/Director';
import { Narrator, wordTimes, type Sound } from '../src/player/Narrator';
import { layoutOf, offsetFor, placeCard, zoneOf, type Insets, type Rect, type Size } from '../src/player/placement';
import { anchorsFor, placesFor, type StoryPlace, tellingPlaces } from '../src/player/places';
import { against, placeAfter, stopFor, type Beat, type Clip, type Story, type StoryIndex } from '../src/player/story';
import { buildingOf, composed, findView, fitted, Outside, type Framing } from '../src/player/views';
import type { Unpacked } from '../src/light/mixer';
import { MeshBuilder, type Aabb, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { coastalHillside } from '../src/scene/homes/coastalHillside';
import { HomePlanner, PartError, PlanCanceled, PlanError } from '../src/scene/HomePlanner';
import { packBatches, type HomePlan } from '../src/scene/plan';
import { openLight, planPlace } from '../src/scene/planPlace';
import type { HomeView } from '../src/scene/OpenHome';
import { createGround } from '../src/scene/terrain';
import { clock, floorNames, roomName, ownRooms, storeys } from '../src/ui/words';

const data = join(import.meta.dirname, '../public');
const read = <T>(file: string): T => JSON.parse(readFileSync(join(data, file), 'utf8')) as T;
const index = read<StoryIndex>('stories/index.json');
const stories = readdirSync(join(data, 'stories')).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => read<Story>(`stories/${f}`));
const families = stories.filter((s) => s.kind === 'family');

const OPTIONS = { quality: 0.4, texelsPerMetre: 2 };
const planned = new Map<string, { plan: HomePlan; places: StoryPlace[] }>();
const plan = (id: string, kind: Story['kind'] = 'family'): { plan: HomePlan; places: StoryPlace[] } => {
  let own = planned.get(id);
  if (!own) {
    const answer = planPlace(kind === 'office' ? { kind: 'office', source: id, options: OPTIONS } : { kind: 'house', source: read(`homes/${id}.json`), options: OPTIONS });
    if (!answer.ok) throw new Error(answer.message);
    planned.set(id, own = answer);
  }
  return own;
};

describe('the stories', () => {
  it('has a tour for every home and office', () => {
    expect(index.places).toHaveLength(44);
    expect(new Set(index.places.map((p) => p.story)).size).toBe(44);
    for (const place of index.places) expect(stories.some((s) => s.id === place.story && s.place === place.id)).toBe(true);
  });

  it('keeps family credits and omits repeated notices and office introductions from tour data', () => {
    for (const story of stories) {
      if (story.kind === 'family') expect(story.label).toBe('Fictional family. Real software.');
      else {
        expect(story.label).toBeUndefined();
        expect(story.about).toBeUndefined();
      }
      expect(JSON.stringify(story)).not.toMatch(/Fictional company|Curatory’s new sign|Scenes are written for this site|Companion Core is drawn as a stylised illustration/);
    }
  });

  it('never compares a pair that is on hold, says that an app replaces another, or ships an internal note', () => {
    const text = stories.map((s) => JSON.stringify(s)).join('\n');
    expect(text).not.toMatch(/"(notes|capability|service|author|source|film)":/);
    for (const story of stories) for (const beat of story.beats) {
      expect(beat.title.length).toBeGreaterThan(0);
      expect(beat.tags?.some((t) => /replaces/i.test(t)) ?? false).toBe(false);
      for (const [app, service] of [['frigate', 'Ring'], ['open-webui', 'ChatGPT'], ['jellyfin', 'Plex'], ['navidrome', 'Spotify'], ['duplicati', 'Backblaze']] as const)
        if (beat.apps?.[0]?.id === app) expect(beat.against ?? '').not.toContain(service);
    }
  });

  it('gives the homes with something to try their stop', () => {
    expect(families.flatMap((s) => s.beats.flatMap((b) => (b.activity ? [[s.place, b.id, b.activity.id]] : []))).sort()).toEqual([
      ['aurora', 'living-scene', 'movie-night'], ['seraphine', 'office-tuning', 'receipts'], ['studio-loft', 'loft-wall', 'proofs'],
    ]);
  });
});

describe('where a story is told', () => {
  it.each(families.map((story) => [story.id, story] as const))('finds a place for every stop of %s', (_, story) => {
    const { places } = plan(story.place);
    expect(story.beats.filter((beat) => anchorsFor(places, index.roles, beat.anchor).length === 0).map((beat) => `${beat.id} ${JSON.stringify(beat.anchor)}`)).toEqual([]);
  });

  it('prefers a piece in the room it belongs in', () => {
    const { places } = plan('lakecabin'), couches = placesFor(places, index.roles, { role: 'couch' });
    expect(couches.length).toBeGreaterThan(0);
    expect(placesFor(places, index.roles, { role: 'core' })).toHaveLength(1);
    expect(placesFor(places, index.roles, { role: 'room' })).toEqual([]);
  });

  it('stands where every stop can be seen: in the open, on its side of the wall, with the camera in none of the furniture', () => {
    const blind: string[] = [], outside: string[] = [], distant: string[] = [];
    let stops = 0;
    for (const story of stories) {
      const { plan: home, places } = plan(story.place, story.kind), site = new Site(home, createGround(home.ground));
      for (const beat of story.beats) {
        const view = tellingPlaces(places, index.roles, beat, home.staged).map((place) => findView(site, place, beat.camera, site.ground)).find(Boolean);
        stops++;
        if (!view) { blind.push(`${story.id}/${beat.id}`); continue; }
        if (site.air.indoors(view.eye) === view.place.outdoors || site.space.blocked(view.eye[0], view.eye[2], view.eye[1], 0.2, LENS)) outside.push(`${story.id}/${beat.id}`);
        // From farther off than its own room is deep, a thing stands small in a doorway.
        const own = view.whole ? null : home.rooms.find((r) => r.id === view.place.zone && r.indoor), { eye, focus } = view;
        if (own && Math.hypot(eye[0] - focus[0], eye[2] - focus[2]) > 0.95 * Math.hypot(own.box.max[0] - own.box.min[0], own.box.max[2] - own.box.min[2])) distant.push(`${story.id}/${beat.id}`);
      }
    }
    expect(outside).toEqual([]);
    expect(distant.length / stops, distant.join()).toBeLessThan(0.02);
    // The few that nobody can stand in front of are told of the whole home.
    expect(blind.length / stops, blind.join()).toBeLessThan(0.02);
  }, 240_000);

  it('tells an office at the places its plan names, and further stops at the desks beside them', () => {
    for (const story of stories.filter((s) => s.kind === 'office')) {
      const { places, plan: { anchors } } = plan(story.place, 'office'), at = (role: string, nth: number): StoryPlace => anchorsFor(places, index.roles, { role, nth })[0]!;
      for (const { id, zone } of anchors) expect(at(id, 0).zone, `${story.id}/${id}`).toBe(zone);
      for (const { id, anchor } of story.beats) expect(anchors.some((a) => a.id === anchor.role), `${story.id}/${id}`).toBe(true);
      expect(at('desk', 0).box, story.id).not.toEqual(at('desk', 1).box);
    }
  });

  it('turns the camera so that a subject lands where the picture has room for it', () => {
    const eye = [1, 1.6, 2] as const, focus = [4, 0.9, -3] as const, lens = { tan: 0.45, aspect: 1.6 };
    for (const [x, y] of [[0, 0], [0.4, 0.2], [-0.35, -0.1]] as const) {
      const at = composed({ eye: [...eye], focus: [...focus] }, lens, x, y), f = [0, 1, 2].map((k) => at[k]! - eye[k]!), run = Math.hypot(...f), d = f.map((v) => v / run), right = [-d[2]!, 0, d[0]!], wide = Math.hypot(...right);
      const up = [-(right[2]! * d[1]!), right[2]! * d[0]! - right[0]! * d[2]!, right[0]! * d[1]!].map((v) => v / wide), to = [0, 1, 2].map((k) => focus[k]! - eye[k]!), along = (v: number[]): number => to.reduce((sum, t, k) => sum + t * v[k]!, 0);
      expect(along(right) / wide / along(d) / lens.tan / lens.aspect).toBeCloseTo(x, 1);
      expect(Math.abs(along(up)) / along(d) / lens.tan).toBeCloseTo(Math.abs(y), 1);
    }
  });
});

describe('the address', () => {
  it('reads a home, an office, an hour and the names of older links', () => {
    expect(readAddress('?home=aurora&family=halvorsen&beat=living-scene&tod=golden-hour')).toMatchObject({ home: 'aurora', office: null, family: 'halvorsen', beat: 'living-scene', time: 'golden-hour', embed: false, webgl: false });
    // The coastal home is what the page shows when no other is named: its own name leads to it as well.
    expect(readAddress('?home=coastal-hillside&tod=dusk')).toMatchObject({ home: null, office: null, time: 'blue-hour' });
    expect(readAddress('?house=aurora&tod=dusk&member=ingrid')).toMatchObject({ home: 'aurora', time: 'blue-hour', member: 'ingrid' });
    expect(readAddress('?office=garage-lab&home=aurora&embed=1&renderer=webgl')).toMatchObject({ office: 'garage-lab', home: null, embed: true, webgl: true });
    expect(readAddress('?tod=17.25').time).toBe(17.25);
    expect(readAddress('?tod=99').time).toBe(24);
    expect(readAddress('?embed=0').embed).toBe(false);
    expect(readAddress('?home=aurora&demo=scan&people=0')).toMatchObject({ demo: 'scan', people: false });
    expect(['0', '1', '2', '3', '', '1.5', 'high'].map((q) => readAddress(`?home=aurora&q=${q}`).quality)).toEqual([0, 1, 2, null, null, null, null]);
  });
  it('takes no name that could be a path, and no hour that is none', () => {
    expect(readAddress('?home=../../etc&office=a%2Fb&beat=%3Cb%3E&tod=soon')).toMatchObject({ home: null, office: null, beat: null, time: null });
    expect(readAddress('')).toEqual({ scene: null, home: null, office: null, family: null, beat: null, member: null, app: null, spec: null, time: null, view: null, room: null, demo: null, people: true, embed: false, webgl: false, quality: null });
    // Every object has something under these names, and it is no home and no hour.
    for (const name of ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__']) expect(readAddress(`?home=${name}&family=${name}&member=${name}&room=${name}&tod=${name}`), name).toEqual(readAddress(''));
  });
  it('keeps what belongs to others in the bar, and passes no trace of the visitor on', () => {
    const base = 'https://homes.example/tour?home=aurora&member=mats&utm_source=x&fbclid=1&q=1&ref=friend#top', here = { home: 'seraphine', family: 'brennan', beat: 'office-tuning', time: 17.253 };
    expect(addressOf(here, base)).toBe('https://homes.example/tour?home=seraphine&family=brennan&beat=office-tuning&tod=17.25&utm_source=x&fbclid=1&q=1&ref=friend');
    expect(linkTo(here, base)).toBe('https://homes.example/tour?home=seraphine&family=brennan&beat=office-tuning&tod=17.25&ref=friend');
    expect(linkTo({}, base)).toBe('https://homes.example/tour?ref=friend');
    // What an address asks of a story stays in it for as long as the story has not come.
    expect(addressOf({ office: 'garage-lab', member: 'sally', app: 'immich' }, 'https://homes.example/tour?office=garage-lab&app=immich')).toBe('https://homes.example/tour?office=garage-lab&member=sally&app=immich');
  });
  it('drops what only the player before this one understood', () => {
    const old = 'mode=view&house=aurora&shot=hero&t=0.4&lighting=dusk&planner=v2&play=1', base = `https://homes.example/tour?${old}&ref=friend`;
    expect(readAddress(`?${old}`)).toEqual(readAddress('?home=aurora'));
    for (const write of [addressOf, linkTo]) {
      expect(write({ home: 'aurora' }, base)).toBe('https://homes.example/tour?home=aurora&ref=friend');
      expect(write({}, base)).toBe('https://homes.example/tour?ref=friend');
    }
  });
  it('comes back to the same place', () => {
    for (const time of ['blue-hour', 6.5, 0, null] as const) {
      const { home, family, beat, time: again } = readAddress(new URL(linkTo({ home: 'aurora', family: 'halvorsen', beat: 'fridge', time }, 'https://homes.example/tour')).search);
      expect({ home, family, beat, time: again }).toEqual({ home: 'aurora', family: 'halvorsen', beat: 'fridge', time });
    }
  });
  it('says how the home is opened, in words one can read', () => {
    const base = 'https://homes.example/tour?ref=friend', at = (view: HomeView): string => linkTo({ home: 'aurora', view }, base).split('?')[1]!;
    expect(at({ mode: 'whole' })).toBe('home=aurora&ref=friend');
    expect(at({ mode: 'floors', room: 'l1.0' })).toBe('home=aurora&view=floors&ref=friend');
    expect(at({ mode: 'dollhouse', storey: 1 })).toBe('home=aurora&view=dollhouse&storey=1&ref=friend');
    expect(at({ mode: 'cut', cut: { axis: 'x', at: 0.4218 } })).toBe('home=aurora&view=cut&cut=x:0.42&ref=friend');
    expect(at({ mode: 'cut', cut: { axis: 'y', at: 1, flip: true } })).toBe('home=aurora&view=cut&cut=-y:1&ref=friend');
    for (const view of [{ mode: 'dollhouse' }, { mode: 'dollhouse', storey: 0 }, { mode: 'floors' }, { mode: 'cut', cut: { axis: 'z', at: 0.07, flip: true } }] satisfies HomeView[]) expect(readAddress(new URL(linkTo({ view }, base)).search).view).toEqual(view);
    expect(['', '?view=whole', '?view=walls', '?storey=1', '?cut=x:0.5'].map((q) => readAddress(q).view)).toEqual([null, null, null, null, null]);
    expect(['?view=dollhouse&storey=-1', '?view=dollhouse&storey=12', '?view=cut&cut=x:7', '?view=cut&cut=w:0.5', '?view=cut&cut=x%3A.25'].map((q) => readAddress(q).view)).toEqual([{ mode: 'dollhouse' }, { mode: 'dollhouse' }, { mode: 'cut' }, { mode: 'cut' }, { mode: 'cut', cut: { axis: 'x', at: 0.25, flip: false } }]);
  });
});

describe('a room in the address', () => {
  const base = 'https://homes.example/tour?ref=friend', back = (here: Parameters<typeof linkTo>[0]): ReturnType<typeof readAddress> => readAddress(new URL(linkTo(here, base)).search);
  it('is read beside a view and without one, by any name a plan gives its rooms', () => {
    expect(readAddress('?home=aurora&view=floors&storey=1&room=l2.3')).toMatchObject({ home: 'aurora', view: { mode: 'floors' }, room: 'l2.3' });
    expect(readAddress('?home=aurora&view=walk&room=l1.0')).toMatchObject({ view: null, room: 'l1.0' });
    for (const { id, kind } of index.places) for (const { id: room } of plan(id, kind).plan.rooms) expect(readAddress(`?room=${encodeURIComponent(room)}`).room, `${id}/${room}`).toBe(room);
    expect(['', '.', '../l1.0', 'l1/0', '<b>', 'l1 0', 'x'.repeat(65)].map((room) => readAddress(`?room=${encodeURIComponent(room)}`).room)).toEqual(Array(7).fill(null));
  });
  it('comes back to the same place, and goes when it is not true any more', () => {
    expect(linkTo({ home: 'aurora', view: { mode: 'dollhouse', storey: 1 }, room: 'l2.3' }, base)).toBe('https://homes.example/tour?home=aurora&view=dollhouse&storey=1&room=l2.3&ref=friend');
    expect(back({ home: 'aurora', view: { mode: 'dollhouse', storey: 1 }, room: 'l2.3' })).toMatchObject({ view: { mode: 'dollhouse', storey: 1 }, room: 'l2.3' });
    expect(back({ home: 'aurora', room: 'l1.0' })).toMatchObject({ view: null, room: 'l1.0' });
    expect(addressOf({ home: 'aurora' }, `${base}&room=l2.3`)).toBe('https://homes.example/tour?home=aurora&ref=friend');
  });
});

describe('a home file that a link names', () => {
  const page = 'https://homes.example/tour?spec=x', file = 'https://homes.example/samples/garden.json', AWAY = /^A link can only open a home file that is on this site\./;
  /** A server that has one file, and what it was asked for. */
  const server = (body: unknown = { name: 'Garden studio' }, answer: object = { ok: true, status: 200, type: 'basic' }): { asked: unknown[][]; get: typeof fetch } => {
    const asked: unknown[][] = [];
    return { asked, get: ((...request: unknown[]) => { asked.push(request); return Promise.resolve({ text: () => Promise.resolve(JSON.stringify(body)), ...answer }); }) as unknown as typeof fetch };
  };

  it('is fetched from this site, however its address is written', async () => {
    for (const address of ['samples/garden.json', './samples/garden.json', '/samples/garden.json', file, '//homes.example/samples/garden.json', 'HTTPS://Homes.Example:443/samples/garden.json']) {
      const { asked, get } = server();
      expect(JSON.parse(await fetchSpec(address, page, get)), address).toEqual({ name: 'Garden studio' });
      expect(asked, address).toEqual([[file, { redirect: 'manual' }]]);
    }
  });
  it('is not even asked for anywhere else', async () => {
    for (const address of [
      'https://example.com/home.json', 'http://homes.example/samples/garden.json', 'https://homes.example:8443/samples/garden.json', 'https://homes.example.com/home.json', 'https://sub.homes.example/home.json',
      '//example.com/home.json', '\\\\example.com\\home.json', '/\\example.com/home.json', '/\t/example.com/home.json',
      'https://someone@homes.example/samples/garden.json', 'https://homes.example:secret@homes.example/samples/garden.json', 'https://:secret@homes.example/samples/garden.json', 'https://homes.example@example.com/home.json',
      'data:application/json,{"name":"Mine"}', 'blob:https://homes.example/1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed', 'blob:null/1b9d6bcd', 'file:///home.json', 'javascript:alert(1)', 'https://', 'https://[',
    ]) {
      const { asked, get } = server();
      expect(ownFile(address, page), address).toBe(null);
      await expect(fetchSpec(address, page, get), address).rejects.toThrow(AWAY);
      expect(asked, address).toEqual([]);
    }
  });
  it('is not followed when the site itself sends it elsewhere', async () => {
    // A browser does not say where to: the answer has no status and nothing to read.
    const { asked, get } = server(null, { ok: false, status: 0, type: 'opaqueredirect' });
    await expect(fetchSpec('moved.json', page, get)).rejects.toThrow(AWAY);
    expect(asked).toEqual([['https://homes.example/moved.json', { redirect: 'manual' }]]);
  });
  it('brings no model from anywhere else', async () => {
    const from = (...urls: unknown[]): Promise<string> => fetchSpec(file, page, server({ models: urls.map((url) => ({ url })) }).get);
    await expect(from('stool.glb', '../models/lamp.glb', file.replace('.json', '.glb'))).resolves.toContain('stool.glb');
    for (const url of ['https://example.com/stool.glb', '//example.com/stool.glb', 'data:model/gltf-binary;base64,AA', 'blob:https://homes.example/1', 'https://someone@homes.example/stool.glb']) await expect(from('stool.glb', url), url).rejects.toThrow(`Its model “${url}” is not on this site.`);
    // What is no address is for the planner to complain about.
    for (const body of [{ models: 'none' }, { models: [null, 7, {}, { url: 3 }] }]) await expect(fetchSpec(file, page, server(body).get)).resolves.toBe(JSON.stringify(body));
  });
  it('says what is wrong with one that is not there, or is no home', async () => {
    await expect(fetchSpec('gone.json', page, server(null, { ok: false, status: 404, type: 'basic' }).get)).rejects.toThrow('The address answered 404.');
    await expect(fetchSpec(file, page, server([1]).get)).rejects.toThrow('A home is described by one JSON object.');
  });
});

describe('a file of one\'s own', () => {
  it('says what is wrong with something that is no home', () => {
    expect(() => readSpec('{"id": ')).toThrow(/^This is not valid JSON\./);
    expect(() => readSpec('[1]')).toThrow('A home is described by one JSON object.');
    expect(() => readSpec('"home"')).toThrow('A home is described by one JSON object.');
    expect(() => readSpec(' '.repeat(4_000_001))).toThrow(/too large/);
    expect(readSpec('{"id":"x"}')).toEqual({ id: 'x' });
  });
  it('lists every problem at once', () => {
    const answer = planPlace({ kind: 'custom', source: { ...coastalHillside, rooms: [], id: 7 }, options: OPTIONS });
    expect(answer).toMatchObject({ ok: false, missing: false });
    if (!answer.ok) { expect(answer.problems.length).toBeGreaterThan(1); expect(answer.problems.join('\n')).toMatch(/id/); expect(answer.problems.join('\n')).toMatch(/rooms/); }
  });
  it('puts the validator’s phrases into plain words', () => {
    const problems = (change: Record<string, unknown>): string[] => { const answer = planPlace({ kind: 'custom', source: { ...coastalHillside, ...change }, options: OPTIONS }); return answer.ok ? [] : answer.problems.map(plainly); };
    expect(problems({ seed: undefined, name: '', version: 2, exterior: { finish: 'marble' }, roofs: [], posts: 'two', extra: 1, viewpoint: { eye: [0, 1.5, 9], target: [0, 1] } })).toEqual(expect.arrayContaining([
      'seed: missing, and should be a number', 'name: should not be empty', 'version: should be 1', 'roofs: should list at least 1', 'posts: should be a list, not text', 'home: unknown field "extra"', 'viewpoint.target: should list at least 3',
      expect.stringMatching(/^exterior\.finish: should be (\w+, )+\w+ or \w+$/),
    ]));
    expect(problems({ seed: 1.5, ceilingHeight: 9, terrain: { slope: 7, seaLevel: 0, hills: -1 }, openings: [{ kind: 'gate', at: [0, 4], width: 1 }] })).toEqual(expect.arrayContaining([
      'seed: should be a whole number', 'terrain.slope: should be at most 1.2', 'terrain.hills: should be at least 0', 'openings.0.kind: should be door, slider or window',
    ]));
    // What the planner itself found out is in plain words already.
    expect(plainly('rooms "bath" and "study" overlap')).toBe('rooms "bath" and "study" overlap');
  });
  it('builds a home from the site as well as one of its own kind', () => {
    for (const source of [coastalHillside, read('homes/onestory.json')]) expect(planPlace({ kind: 'custom', source, options: OPTIONS }).ok).toBe(true);
  });
  it('tells an office that is not there from one that is broken', () => { expect(planPlace({ kind: 'office', source: 'no-such-office', options: OPTIONS })).toMatchObject({ ok: false, missing: true }); });
});

describe('exposing for shade', () => {
  const noon: Daylight = { sun: [0, 0.8, 0.6], beam: 90_000, sky: 14_000 }, lens = { tan: 0.45, aspect: 1.6 };
  const house = (): Site => { const { plan: home } = plan('lakecabin'); return new Site(home, createGround(home.ground)); };

  it('opens up on the side of a home the sun does not reach, and not on the other', () => {
    const site = house(), { min, max } = site.box, x = (min[0] + max[0]) / 2, y = min[1] + 1.65;
    const shade = shadeIn(site, { x, y, z: min[2] - 1.2, yaw: Math.PI, pitch: -0.2 }, lens, noon), sun = shadeIn(site, { x, y, z: max[2] + 14, yaw: 0, pitch: -0.2 }, lens, noon);
    expect(shade).toBeGreaterThan(0.8);
    expect(shade).toBeLessThanOrEqual(1.8);
    expect(sun).toBeLessThan(shade / 2);
  });
  it('leaves the picture alone when there is no sun to be shaded from', () => {
    const site = house(), view = { x: 0, y: 1.65, z: site.box.min[2] - 1.2, yaw: Math.PI, pitch: 0 };
    expect(shadeIn(site, view, lens, { ...noon, sun: [0, -0.2, 0.98] })).toBe(0);
    expect(shadeIn(site, view, lens, { ...noon, beam: 0 })).toBe(0);
  });
});

describe('light worked out beforehand', () => {
  const asked: string[] = [], file = 'light of a home';
  /** A server with the light of two homes, one of which has a shorter file for phones. */
  const server = (broken = false) => (async (to: string, how?: RequestInit) => {
    asked.push(`${how?.method ?? 'GET'} ${to}`);
    if (broken) throw new TypeError('Failed to fetch');
    return to === 'light/index.json' ? Response.json({ version: 1, homes: { aurora: 'aurora.1.light', cocoon: 'cocoon.1.light' }, phones: { cocoon: 'cocoon.2.light' } }) : new Response(file);
  }) as typeof fetch;
  const send = async (id: string, frugal: boolean, get: typeof fetch, signal = new AbortController().signal): Promise<string | null> => { asked.length = 0; return (await sendForLight(id, { frugal, signal, get }))?.text() ?? null; };

  it('asks again for the list after it could not be had, and once only when it could', async () => {
    expect(await send('aurora', false, server(true))).toBeNull();
    expect(asked).toEqual(['GET light/index.json']);
    expect(await send('aurora', false, server())).toEqual(file);
    expect(asked).toEqual(['GET light/index.json', 'GET light/aurora.1.light']);
    expect(await send('aurora', false, server())).toEqual(file);
    expect(asked).toEqual(['GET light/aurora.1.light']);
  });
  it('loads nothing for a home that has none', async () => {
    expect(await send('palms', false, server())).toBeNull();
    expect(asked).toEqual([]);
  });
  it('gives a phone the shorter file where there is one', async () => {
    for (const [id, frugal, name] of [['cocoon', true, 'cocoon.2'], ['cocoon', false, 'cocoon.1'], ['aurora', true, 'aurora.1']] as const) { expect(await send(id, frugal, server())).toEqual(file); expect(asked).toEqual([`GET light/${name}.light`]); }
  });
  it('gives up when another home was asked for', async () => {
    const other = new AbortController();
    other.abort();
    expect(await send('aurora', false, server(), other.signal)).toBeNull();
    expect(asked).toEqual([]);
  });
  it('tells a slow line from a guess', () => {
    expect([undefined, {}, { effectiveType: '4g', saveData: false }].map(isSlow)).toEqual([false, false, false]);
    expect([{ saveData: true }, { effectiveType: '3g' }, { effectiveType: 'slow-2g' }].map(isSlow)).toEqual([true, true, true]);
  });
  it('is used when it has come by the time the home is planned, and later otherwise', async () => {
    const light = { planes: [] } as unknown as Unpacked, came = Promise.resolve(new Blob([file])), after = <T>(ms: number, what: T): Promise<T> => new Promise((done) => { setTimeout(() => { done(what); }, ms); }), none = { now: null, later: null };
    const unpack = vi.fn(() => Promise.resolve(light)), slowly = (): Promise<Unpacked> => after(30, light);
    expect(await receive(came, unpack, false)).toEqual({ now: light, later: null });
    expect(await receive(came, unpack, true)).toEqual({ now: light, later: null });
    expect(await receive(Promise.resolve(null), unpack, false)).toEqual(none);
    for (const late of [await receive(after(5, new Blob([file])), unpack, false), await receive(came, slowly, false, 5)]) { expect(late.now).toBeNull(); expect(await late.later).toBe(light); }
    expect(await receive(came, () => Promise.reject(new PlanCanceled()), false)).toEqual(none);
    // To a phone it is not worth building the home twice, and it is not even unpacked.
    unpack.mockClear();
    expect(await receive(after(5, new Blob([file])), unpack, true)).toEqual(none);
    expect(await receive(came, slowly, true, 5)).toEqual(none);
    expect(unpack).not.toHaveBeenCalled();
  });
  it('does without a file that is damaged', async () => {
    const { plan: home } = plan('onestory');
    for (const none of [new Blob([]), new Blob(['<!doctype html><html lang="en"></html>']), new Blob([gzipSync('no light')])]) expect(await openLight(none, home)).toBeNull();
  });
});

describe('planning away from the page', () => {
  /** Runs the worker's own code on this thread, with copies of what it is sent as a real one gets them. */
  const workers = async (): Promise<void> => {
    const inside: { onmessage: ((event: { data: unknown }) => void) | null; postMessage(answer: unknown, transfer?: Transferable[]): void } = { onmessage: null, postMessage: () => {} };
    vi.stubGlobal('self', inside);
    vi.resetModules();
    await import('../src/scene/plan.worker');
    vi.stubGlobal('Worker', class {
      onmessage: ((event: { data: unknown }) => void) | null = null;
      constructor() { inside.postMessage = (answer, transfer = []) => { const data: unknown = structuredClone(answer, { transfer }); queueMicrotask(() => { this.onmessage?.({ data }); }); }; }
      postMessage(job: unknown): void { const data: unknown = structuredClone(job); queueMicrotask(() => { inside.onmessage?.({ data }); }); }
      terminate(): void { this.onmessage = null; }
    });
  };
  const nowhere = { kind: 'office', source: 'no-such-office', options: OPTIONS } as const;
  afterEach(() => { vi.unstubAllGlobals(); });

  it('plans one home at a time, with workers and without', async () => {
    for (const start of [() => {}, workers]) {
      await start();
      const planner = new HomePlanner(), dropped = planner.plan({ kind: 'coastal', options: OPTIONS }).catch((error: unknown) => error), { plan: home } = await planner.plan({ kind: 'office', source: 'garage-lab', options: OPTIONS });
      expect(home.batches.every((b) => b.positions.length > 0)).toBe(true);
      if (start === workers) expect(await dropped).toBeInstanceOf(PlanCanceled);
      const error = await planner.plan(nowhere).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(PlanError);
      expect(error).toMatchObject({ missing: true });
      planner.dispose();
    }
  });
  it('plans on the page itself when the worker does not come, however early that is known', async () => {
    for (const late of [false, true]) {
      const asked: unknown[] = [];
      let gone = (): void => {};
      vi.stubGlobal('Worker', class {
        onerror: ((event: Event) => void) | null = null;
        constructor() { gone = () => this.onerror?.(new Event('error')); }
        postMessage(job: unknown): void { asked.push(job); }
        terminate(): void {}
      });
      const planner = new HomePlanner();
      planner.warm();
      if (!late) gone();
      const planned = planner.plan(nowhere).catch((e: unknown) => e);
      if (late) gone();
      expect(await planned).toMatchObject({ name: 'PlanError', missing: true });
      expect(asked).toHaveLength(late ? 1 : 0);
      planner.dispose();
    }
  }, 10_000);
  it('sends for what only one place takes together with the worker, once', () => {
    const heard: unknown[] = [], links: { rel: string; href: string }[] = [], codeOf = (place: string): string[] => (place === 'aurora' ? ['assets/plan-aurora.js', 'assets/paint-aurora.js'] : []);
    vi.stubGlobal('Worker', class { postMessage(job: unknown): void { heard.push(job); } terminate(): void {} });
    vi.stubGlobal('document', { createElement: () => ({}), head: { append: (own: { rel: string; href: string }) => { links.push(own); }, querySelector: (selector: string) => links.find(({ href }) => selector.includes(`"${href}"`)) ?? null } });
    const planner = new HomePlanner(codeOf);
    for (const place of ['aurora', 'aurora', 'brought-along', null]) planner.warm(place);
    expect(links).toEqual(['assets/plan-aurora.js', 'assets/paint-aurora.js'].map((href) => ({ rel: 'modulepreload', href })));
    expect(heard).toEqual(['aurora', 'aurora', 'brought-along'].map((place) => ({ expect: place })));
    planner.dispose();
  });
  it('says when the page cannot fetch what it takes either: a home is not made without a part of it', async () => {
    for (const part of ['../src/scene/planPlace', '../src/scene/furniture/things/large']) {
      vi.resetModules();
      vi.doMock(part, () => { throw new TypeError('Failed to fetch dynamically imported module'); });
      const { HomePlanner: Anew } = await import('../src/scene/HomePlanner'), error = await new Anew().plan(nowhere).catch((e: unknown) => e);
      expect(error, part).toMatchObject({ name: 'PartError', message: new PartError(null).message });
      vi.doUnmock(part);
    }
  }, 60_000);
  it('hears of a part of the worker that does not come', async () => {
    const said: unknown[] = [], inside = { onmessage: null as ((event: { data: unknown }) => void) | null, postMessage: (): void => { throw new TypeError('Failed to fetch dynamically imported module'); } };
    vi.stubGlobal('self', inside);
    vi.stubGlobal('reportError', (error: unknown) => { said.push(error); });
    vi.resetModules();
    await import('../src/scene/plan.worker');
    inside.onmessage!({ data: { request: nowhere } });
    inside.onmessage!({ data: { light: new Blob(['no light']), home: {} } });
    await vi.waitFor(() => { expect(said).toHaveLength(2); }, 8000);
  }, 10_000);
  it('unpacks the light of a home, and leaves its plan as it is', async () => {
    const b = new MeshBuilder();
    b.box(b.batch('room', { finish: 'plaster', color: '#bcbcbc' }), [0, 0, 0], [2, 1, 2]);
    const { plan: whole } = plan('onestory'), bare: HomePlan = { ...whole, ...packBatches(b, []), rooms: [], luminaires: [], occluders: b.occluders, plants: [], grass: [], waters: [], glazing: [] };
    const file = new Blob([gzipSync(packLight(bare, await bakeLight(bare, { kept: 16, bounces: 1, last: 32 })))]);
    for (const start of [() => {}, workers]) {
      await start();
      const planner = new HomePlanner(), light = lightOf(await planner.unpack(file, bare), bare)!;
      light.mix({ sky: [1e4, 1e4, 1e4], sun: [0, 0, 0], hour: 12, lamps: 0 });
      expect(light.map.length).toBe(bare.atlas.width * bare.atlas.height * 4);
      expect(light.map.some((v) => v > 0)).toBe(true);
      expect(await planner.unpack(file, { ...bare, luminaires: whole.luminaires })).toBeNull();
      expect(bare.batches[0]!.positions.length).toBeGreaterThan(0);
      // Another home goes first.
      const next = planner.plan(nowhere).catch(() => {});
      if (start === workers) expect(await planner.unpack(file, bare)).toBeNull();
      await next;
      planner.dispose();
    }
  }, 60_000);
  it('has no light where there is none, or no room for it', () => {
    const { plan: home } = plan('onestory');
    expect(lightOf(null, home)).toBeNull();
    expect(lightOf({ header: {} } as unknown as Unpacked, home)).toBeNull();
  });
});

describe('drawing only what is worth it', () => {
  const still = { changed: false, alive: false, settling: 8, immersive: false };
  const drawn = (policy: IdlePolicy, frames: number, activity: Partial<typeof still> = {}, hz = 60): number => Array.from({ length: frames }, () => policy.next(1 / hz, { ...still, ...activity })).filter(Boolean).length;

  it('settles after a change and then rests', () => {
    const policy = new IdlePolicy();
    policy.next(0, { ...still, changed: true });
    expect(drawn(policy, 60)).toBe(7);
    expect(policy.resting).toBe(true);
    policy.wake(3);
    expect(drawn(policy, 60)).toBe(3);
  });
  it('draws every frame while something changes, and in a headset', () => {
    expect(drawn(new IdlePolicy(), 60, { changed: true })).toBe(60);
    expect(drawn(new IdlePolicy(), 72, { immersive: true }, 72)).toBe(72);
  });
  it('gives a garden that only sways about thirty frames a second on any display', () => {
    for (const hz of [60, 90, 120, 144]) { const count = drawn(new IdlePolicy(), hz, { alive: true }, hz); expect(count, `${hz} Hz`).toBeGreaterThanOrEqual(28); expect(count, `${hz} Hz`).toBeLessThanOrEqual(37); }
    const policy = new IdlePolicy();
    drawn(policy, 10, { alive: true });
    expect(policy.resting).toBe(false);
  });
});

const beat = (id: string, chapter: string, more: Partial<Beat> = {}): Beat => ({ id, chapter, title: 'A short title', body: 'A few words to read.', anchor: { role: 'room' }, camera: { framing: 'medium' }, ...more });
const tale = {
  id: 'tale', kind: 'family', place: 'aurora', people: [{ id: 'ann', name: 'Ann', age: 40, role: 'mother', colour: 1, start: 'desk' }], chapters: [{ id: 'one', title: 'One', kind: 'setup' }, { id: 'two', title: 'Two', kind: 'room' }, { id: 'three', title: 'Three', kind: 'end' }],
  beats: [beat('door', 'one'), beat('phone', 'one'), beat('desk', 'two', { examples: [{ app: { id: 'immich', name: 'Immich' }, hook: '', action: '', outcome: '', privacy: '' }] }), beat('extra', 'two', { aside: true }), beat('lamp', 'two'), beat('last', 'three')],
} as unknown as Story;
const tell = (director: Director, seconds: number): void => { for (let t = 0; t < seconds; t += 0.1) director.update(0.1); };

describe('the director', () => {
  it('goes from stop to stop by itself, once the camera is there and the card has been read', () => {
    const director = new Director(tale), ids: string[] = [];
    director.subscribe(({ state, before }) => { if (state.index !== before.index || before.phase === 'ready') ids.push(director.beat.id); });
    director.start();
    tell(director, 30);
    expect(director.beat.id).toBe('door');
    for (let i = 0; i < 6 && director.running; i++) { director.arrive(); tell(director, secondsFor(director.beat) + 0.2); }
    // What is only listed is passed by.
    expect(ids).toEqual(['door', 'phone', 'desk', 'lamp', 'last']);
    expect(director.state.phase).toBe('ended');
    director.play();
    expect([director.state.phase, director.beat.id]).toEqual(['playing', 'door']);
  });
  it('waits for a visitor who asked for less motion until they press play', () => {
    const director = new Director(tale, null, true);
    director.start();
    director.arrive();
    tell(director, 60);
    expect([director.state.phase, director.beat.id]).toEqual(['paused', 'door']);
    director.next();
    expect([director.state.phase, director.beat.id]).toEqual(['paused', 'phone']);
    director.toggle();
    expect(director.state.phase).toBe('playing');
  });
  it('keeps its place while someone looks around, and takes them back to it', () => {
    const director = new Director(tale, 2);
    director.start();
    director.arrive();
    tell(director, 2);
    director.stray();
    expect(director.state).toMatchObject({ phase: 'paused', astray: true, index: 2 });
    tell(director, 60);
    expect(director.beat.id).toBe('desk');
    director.play();
    expect(director.state).toMatchObject({ phase: 'playing', astray: false, arrived: false, index: 2, progress: 0 });
  });
  it('does not move on under someone who is reading more', () => {
    const director = new Director(tale);
    director.start();
    director.arrive();
    director.hold('more', true);
    tell(director, 60);
    expect([director.beat.id, director.state.phase, director.held]).toEqual(['door', 'playing', true]);
    director.hold('more', false);
    tell(director, secondsFor(director.beat) + 0.2);
    expect(director.beat.id).toBe('phone');
    director.hold('more', true);
    director.next();
    expect(director.held).toBe(false);
  });
  it('steps back, skips by chapter and ends', () => {
    const director = new Director(tale, 4);
    director.start();
    director.back();
    expect(director.beat.id).toBe('desk');
    director.skip(1);
    expect(director.beat.id).toBe('last');
    director.skip(-1);
    expect(director.beat.id).toBe('desk');
    director.skip(-1);
    expect(director.beat.id).toBe('door');
    director.back();
    expect(director.beat.id).toBe('door');
    director.goTo(99);
    expect(director.beat.id).toBe('last');
    director.next();
    expect(director.state.phase).toBe('ended');
    director.back();
    expect([director.state.phase, director.beat.id]).toEqual(['playing', 'last']);
    director.skip(1);
    expect(director.state.phase).toBe('ended');
  });
  it('is left and found again at the same stop', () => {
    const director = new Director(tale, 1);
    director.start();
    director.arrive();
    director.close();
    expect(director.running).toBe(false);
    tell(director, 60);
    director.play();
    expect(director.state).toMatchObject({ phase: 'playing', index: 1, arrived: false });
  });
  it('tells nobody when nothing has changed', () => {
    const director = new Director(tale), heard = vi.fn();
    director.subscribe(heard);
    director.pause(); director.arrive(); director.stray();
    expect(heard).not.toHaveBeenCalled();
    director.start(); director.arrive(); director.arrive(); director.pause(); director.pause();
    expect(heard).toHaveBeenCalledTimes(3);
  });
  it('gives a stop the time its words take, to read or to hear', () => {
    const long = beat('x', 'one', { body: 'word '.repeat(100) }), clips: Record<string, Clip> = { x: { file: 'x', ms: 9000 }, 'x.say': { file: 'y', ms: 3000 } };
    expect(secondsFor(beat('x', 'one'))).toBe(5);
    expect(secondsFor(beat('x', 'one', { seconds: 12 }))).toBe(12);
    expect(secondsFor(long)).toBeGreaterThan(30);
    expect(secondsFor(long, clips)).toBeCloseTo(9 + SPOKEN_GAP + 3 + 0.9);
    for (const story of stories) for (const b of story.beats) { const s = secondsFor(b); expect(s).toBeGreaterThanOrEqual(5); expect(s, `${story.id}/${b.id}`).toBeLessThan(45); }
  });
  it('follows the voice while one is heard', () => {
    const director = new Director(tale, 0, false, { door: { file: 'x', ms: 10_000 } });
    director.start();
    director.arrive();
    for (let i = 0; i < 600; i++) director.update(0.1, 4);
    expect(director.elapsed).toBe(4);
    director.update(0.1, 10.95);
    expect(director.beat.id).toBe('phone');
  });
});

describe('which stop a link opens', () => {
  it('takes an id, a number, a chapter, an app or a person', () => {
    expect(stopFor(tale, { beat: 'lamp' })).toBe(4);
    expect(stopFor(tale, { beat: '2' })).toBe(1);
    expect(stopFor(tale, { beat: 'two' })).toBe(2);
    expect(stopFor(tale, { app: 'immich' })).toBe(2);
    expect(stopFor(tale, { member: 'ann' })).toBe(2);
    expect(stopFor(tale, { beat: 'door', member: 'ann' })).toBe(0);
    for (const nothing of [{}, { beat: 'gone' }, { beat: '0' }, { beat: '99' }, { member: 'nobody' }, { app: 'none' }]) expect(stopFor(tale, nothing)).toBeNull();
  });
  it('starts every person at a stop of their own', () => {
    for (const story of families) for (const person of story.people!) { const at = stopFor(story, { member: person.id }); expect(at, `${story.id}/${person.id}`).not.toBeNull(); const beat = story.beats[at!]!; expect(beat.person === person.id || beat.told?.people?.includes(person.name), `${story.id}/${person.id}`).toBe(true); }
  });
  it('goes round the homes, and round the offices, one after another', () => {
    for (const kind of ['family', 'office'] as const) {
      const all = index.places.filter((p) => p.kind === kind), seen = new Set<string>();
      let at = all[0]!;
      for (let i = 0; i < all.length; i++) { seen.add(at.id); at = placeAfter(index, at.id); }
      expect(seen.size).toBe(all.length);
      expect(at.id).toBe(all[0]!.id);
    }
    expect(placeAfter(index, null)).toBe(index.places[0]);
  });
  it('always says alternative to', () => {
    expect(against('Google Home')).toBe('alternative to Google Home');
    expect(against('Alternative to Ring or Nest')).toBe('alternative to Ring or Nest');
    expect(against(undefined)).toBe('');
  });
});

describe('where a card goes', () => {
  const bars: Insets = { top: 88, right: 24, bottom: 96, left: 24 }, card: Size = { w: 460, h: 340 }, room: Size = { w: 1440, h: 900 };
  const covers = (a: Rect, b: Rect): boolean => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;

  it('stays inside the window, clear of the bars and of its subject', () => {
    for (const side of ['left', 'right'] as const) for (let x = 100; x <= 1200; x += 100) for (let y = 120; y <= 760; y += 80) for (const size of [40, 180, 420]) {
      const subject: Rect = { x: x - size / 2, y: y - size / 2, w: size, h: size }, at = placeCard(room, bars, card, subject, side), where = `${side} ${x},${y} ${size}`;
      expect(at.x, where).toBeGreaterThanOrEqual(bars.left); expect(at.x + at.w, where).toBeLessThanOrEqual(room.w - bars.right);
      expect(at.y, where).toBeGreaterThanOrEqual(bars.top); expect(at.y + at.h, where).toBeLessThanOrEqual(room.h - bars.bottom);
      expect(covers(at, zoneOf(subject, room)), where).toBe(false);
    }
  });
  it('makes way for a list that opens beside it', () => {
    const subject: Rect = { x: 900, y: 380, w: 120, h: 120 }, open = { ...bars, right: 400 }, at = placeCard(room, open, card, subject, 'right');
    expect(at.x + at.w).toBeLessThanOrEqual(room.w - open.right);
    expect(covers(at, subject)).toBe(false);
  });
  it('takes the side the story asks for when both have room', () => {
    const subject: Rect = { x: 680, y: 400, w: 80, h: 80 };
    expect(placeCard(room, bars, card, subject, 'left').x).toBeLessThan(subject.x);
    expect(placeCard(room, bars, card, subject, 'right').x).toBeGreaterThan(subject.x);
  });
  it('is a sheet on a phone, and stands at the side of one that lies', () => {
    expect([layoutOf({ w: 390, h: 844 }), layoutOf({ w: 844, h: 390 }), layoutOf({ w: 768, h: 1024 }), layoutOf(room)]).toEqual(['sheet', 'side', 'card', 'card']);
  });
  it('moves the subject to where the picture is free', () => {
    const phone = offsetFor('sheet', { w: 390, h: 844 }, { top: 72, right: 24, bottom: 12, left: 24 }, { w: 374, h: 330 }, 'left');
    expect(phone.x).toBe(0);
    expect(phone.y).toBeGreaterThan(0.25);
    const left = offsetFor('card', room, bars, card, 'left'), right = offsetFor('card', room, bars, card, 'right');
    expect(left.x).toBeGreaterThan(0.2);
    expect(right.x).toBeCloseTo(-left.x);
  });
  it('moves it out from under a card that is always at the left, whichever side the story asks for', () => {
    // A phone held sideways, and a window on a computer at 200 percent.
    for (const window of [{ w: 844, h: 390 }, { w: 720, h: 450 }]) for (const side of ['left', 'right'] as const) {
      const card = { w: Math.min(420, window.w * 0.45), h: 300 }, { x, w, beside } = offsetFor(layoutOf(window), window, { top: 12, right: 24, bottom: 12, left: 24 }, card, side), left = (x + 1 - w) / 2 * window.w;
      expect({ beside, clear: left > card.w }, `${window.w} ${side}`).toEqual({ beside: true, clear: true });
    }
  });
});

describe('a view of the whole home', () => {
  const box: Aabb = { min: [-9, 0, -6], max: [9, 11, 6] }, eye: Vec3 = [14, 5, 24], focus: Vec3 = [0, 3, 0];
  /** Where the corners of the box are in the picture, from -1 to 1. */
  const corners = (from: Vec3, at: Vec3, { tan, aspect }: Framing): [number, number][] => {
    const { yaw, pitch } = lookingAt(from, at), ahead = facing(yaw, pitch), up = facing(yaw, pitch + Math.PI / 2), right = facing(yaw - Math.PI / 2), dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return Array.from({ length: 8 }, (_, i) => { const d: Vec3 = [box[i & 1 ? 'max' : 'min'][0] - from[0], box[i & 2 ? 'max' : 'min'][1] - from[1], box[i & 4 ? 'max' : 'min'][2] - from[2]], z = dot(d, ahead); return [dot(d, right) / z / tan / aspect, dot(d, up) / z / tan]; });
  };
  it('goes back as far as a small room in the picture asks for, and shows all of it there', () => {
    for (const [w, h, room] of [[390, 844, { x: 0, y: 0.42, w: 0.9, h: 0.42 }], [768, 1024, { x: 0, y: 0.5, w: 0.94, h: 0.4 }]] as const) {
      const aspect = w / h, lens = { tan: viewTan(aspect, 0.5, 0.42), aspect }, at = fitted({ eye, focus, box }, lens, { w: room.w, h: room.h }, (most) => most), seen = corners(at.eye, composed(at, lens, room.x, room.y), lens);
      expect(Math.hypot(...at.eye)).toBeGreaterThan(Math.hypot(...eye));
      for (const [x, y] of seen) { expect(Math.abs(x - room.x)).toBeLessThan(room.w + 0.08); expect(Math.abs(y - room.y)).toBeLessThan(room.h + 0.08); }
    }
  });
  it('stays where it is when all of it can be seen, or when something is behind the camera', () => {
    const wide = { tan: 0.5, aspect: 1.6 };
    expect(fitted({ eye, focus, box }, wide, { w: 0.8, h: 0.8 }, (most) => most).eye).toEqual(eye);
    expect(fitted({ eye, focus, box }, wide, { w: 0.1, h: 0.1 }, () => 0).eye).toEqual(eye);
  });
  it('knows the house across the street, and the trees before it', () => {
    const wall = { castShadow: false, positions: new Float32Array([-20, 0, 34, 40, 0, 34, 10, 40, 34]), indices: new Uint32Array([0, 1, 2]), ranges: [{ zone: 63, part: 0, start: 0, count: 3, bounds: { min: [-20, 0, 34] as Vec3, max: [40, 40, 34] as Vec3 } }] };
    const level = (): number => 0, to = (z: number): number => (z - eye[2]) * Math.hypot(...eye.map((v, i) => v - focus[i]!)) / (eye[2] - focus[2]);
    expect(new Outside({ batches: [wall], plants: [] }, level).behind(eye, focus, 30)).toBeCloseTo(to(34) - 1.5, 3);
    expect(new Outside({ batches: [], plants: [] }, level).behind(eye, focus, 30)).toBe(30);
    const tree = { species: 'oak', x: 14 * 30 / 24, z: 30, height: 8, turn: 0, tone: 1 };
    expect(new Outside({ batches: [wall], plants: [tree] }, level).behind(eye, focus, 30)).toBeLessThan(to(30) - 3);
    expect(new Outside({ batches: [wall], plants: [{ ...tree, x: 40 }] }, level).behind(eye, focus, 30)).toBeCloseTo(to(34) - 1.5, 3);
  });
  it('counts the roof, but not what stands beside the home', () => {
    const range = (min: Vec3, max: Vec3): { zone: number; part: number; start: number; count: number; bounds: Aabb } => ({ zone: 0, part: 0, start: 0, count: 0, bounds: { min, max } });
    const batches = [{ castShadow: true, ranges: [range([-9.3, 0, -6.3], [9.3, 13, 6.3]), range([40, 0, 40], [50, 22, 50])] }, { castShadow: false, ranges: [range([-200, 0, -200], [200, 40, 200])] }];
    expect(buildingOf({ box }, { batches })).toEqual({ min: [-9, 0, -6], max: [9, 13, 6] });
  });
});

describe('the switches for effects', () => {
  it('only ever take away what a tier has', () => {
    const names = Object.keys(EFFECTS) as Effect[];
    for (const tier of [0, 1, 2] as const) for (const presenting of [false, true]) for (const mobile of [false, true]) {
      const features = resolveFeatures(tier, { presenting, mobile }), has = availableEffects(features);
      expect(availableEffects(withoutEffects(features, new Set()))).toEqual(has);
      for (const off of names) expect(availableEffects(withoutEffects(features, new Set([off])))).toEqual(has.filter((name) => name !== off));
      expect(availableEffects(withoutEffects(features, new Set(names)))).toEqual([]);
    }
  });
  it('has nothing to switch on in a headset that needs the screen', () => {
    const has = availableEffects(resolveFeatures(2, { presenting: true, mobile: false }));
    for (const name of ['ambientOcclusion', 'contactShadows', 'reflections', 'planar', 'volumetricFog', 'godrays', 'lensflare', 'temporalAntialiasing', 'bloom'] as const) expect(has).not.toContain(name);
  });
});

describe('words', () => {
  it('writes an hour as a clock does', () => { expect([0, 4.9, 12, 12.5, 16.9, 23.999, 24].map(clock)).toEqual(['12:00 AM', '4:54 AM', '12:00 PM', '12:30 PM', '4:54 PM', '12:00 AM', '12:00 AM']); });
  it('names rooms as people do', () => { expect(['Master Suite', 'KITCHEN', 'Living Room', 'Bath 2', 'TV Room', 'portal', 'Two-Car Garage'].map(roomName)).toEqual(['Primary suite', 'KITCHEN', 'Living room', 'Bath 2', 'TV room', 'Archway', 'Two-car garage']); });
  it('lists the rooms of every home once, storey by storey', () => {
    for (const place of index.places.filter((p) => p.kind === 'family')) {
      const { plan: home } = plan(place.id), all = storeys(home.rooms, undefined, home.storeys), names = all.flatMap((s) => s.rooms.map((r) => `${s.name}/${r.name}`));
      expect(all.length, place.id).toBeGreaterThan(0);
      expect(new Set(names).size, place.id).toBe(names.length);
      expect(names.join()).not.toMatch(/master/i);
    }
  });
  /** The list of rooms as a visitor gets it. */
  const listed = (id: string, kind?: Story['kind']): string[] => { const { plan: home } = plan(id, kind); return storeys(home.rooms, ownRooms(home), home.storeys).flatMap((s) => s.rooms.map((r) => `${s.name}/${r.name}`)); };
  it('sends nobody to a neighbor, nor into a hall that has only a number', () => {
    expect(listed('two-bed-flat').filter((name) => !name.startsWith('First floor/'))).toEqual(['Ground floor/Stair lobby']);
    expect(listed('two-bed-flat')).toContain('First floor/Dining room');
    expect(listed('walkup-duplex').length).toBeGreaterThan(3);
    for (const id of ['city-one-bed', 'garden-flat', 'studio-loft', 'two-bed-flat', 'walkup-duplex', 'corner-penthouse']) expect(listed(id).join(), id).not.toMatch(/flat|neighbou?r|parking|\bshop\b|\bstore\b|upper loft|common|\bcore\b/i);
    for (const { id } of index.places.filter((p) => p.kind === 'office')) expect(listed(id, 'office').join(), id).not.toMatch(/neighbou?r/i);
    for (const id of ['aurora', 'riverbend', 'cutestarter']) { const { plan: home } = plan(id); expect(listed(id), id).toEqual(storeys(home.rooms, undefined, home.storeys).flatMap((s) => s.rooms.map((r) => `${s.name}/${r.name}`))); }
    // One that is written as people write keeps the names in it, and a title with a small word in it is a title all the same.
    expect(['Sally and John\'s bedroom', 'Way to Zara’s room', 'Porch', 'Bath by the Stair', 'Boats And Tools', 'Stair, by Selam'].map(roomName)).toEqual(['Sally and John’s bedroom', 'Way to Zara’s room', 'Porch', 'Bath by the stair', 'Boats and tools', 'Stair, by Selam']);
    expect(['Common Two', 'Core Hall', 'Common Room', 'Meeting Room B', "Kids' Room"].map(roomName)).toEqual(['Shared hall', 'Stair hall', 'Common room', 'Meeting room B', 'Kids’ room']);
  });
  it('calls a floor what the page about the home calls it, with the same rooms on it', () => {
    expect(pages.map((p) => p.id).sort()).toEqual(index.places.filter((p) => p.kind === 'family').map((p) => p.id).sort());
    for (const page of pages) {
      const { plan: home } = plan(page.id), here = listed(page.id), floors = floorNames(home.storeys).map((f) => f.name);
      for (const { label, rooms } of page.plan!.levels) {
        expect(rooms.filter((r) => here.includes(`${label}/${roomName(r.name)}`)).length, `${page.id}, ${label}`).toBeGreaterThan(0);
        // Two that lie half a storey apart open as one, under the name of the larger.
        expect(floors.includes(label) || home.storeys.some((s) => s.names.length > 1 && s.names.some((name) => levelLabel(name, 0) === label)), `${page.id}, ${label}`).toBe(true);
      }
    }
    // An office has its floors from its plan as well.
    expect([...new Set(listed('practice-townhouse', 'office').map((name) => name.split('/')[0]))]).toEqual(['Garden floor', 'Ground floor', 'First floor', 'Second floor', 'Attic']);
    expect(floorNames(plan('hub-courtyard', 'office').plan.storeys).map((f) => f.name)).toEqual(['Court level', 'Gallery level']);
  });
});

describe('the voice', () => {
  const clip: Clip = { file: 'a.m4a', ms: 4000 };
  const stand = (): { sound: Sound; started: number[]; now(t: number): void } => {
    const started: number[] = [], state = { currentTime: 0, state: 'running', destination: {} }, node = { connect: () => {}, disconnect: () => {}, stop: () => {}, start: (_: number, offset: number) => { started.push(offset); } };
    return { started, now: (t) => { state.currentTime = t; }, sound: Object.assign(state, { createGain: () => ({ ...node, gain: { value: 1 } }), createBufferSource: () => ({ ...node, buffer: null }), decodeAudioData: () => Promise.resolve({ duration: 4 }), resume: () => { state.state = 'running'; return Promise.resolve(); }, suspend: () => { state.state = 'suspended'; return Promise.resolve(); }, close: () => Promise.resolve() }) as unknown as Sound };
  };

  it('opens and loads nothing before it is asked for', async () => {
    const open = vi.fn(() => stand().sound), load = vi.fn(() => Promise.resolve(new ArrayBuffer(8))), narrator = new Narrator(() => {}, open, load);
    await narrator.play(clip);
    narrator.prepare(clip);
    expect(open).not.toHaveBeenCalled(); expect(load).not.toHaveBeenCalled();
    expect([narrator.on, narrator.position(clip)]).toEqual([false, null]);
  });
  it('says how far it is, from where it began', async () => {
    const { sound, started, now } = stand(), narrator = new Narrator(() => {}, () => sound, () => Promise.resolve(new ArrayBuffer(8)));
    await narrator.enable();
    now(10);
    await narrator.play(clip, 1.5);
    now(11);
    expect(started).toEqual([1.5]);
    expect(narrator.position(clip)).toBeCloseTo(2.5);
    narrator.stop();
    expect(narrator.position(clip)).toBeNull();
  });
  it('drops a recording that arrives after the tour has moved on', async () => {
    const { sound, started } = stand();
    let arrive = (_: ArrayBuffer): void => {};
    const narrator = new Narrator(() => {}, () => sound, () => new Promise((done) => { arrive = done; }));
    await narrator.enable();
    const waiting = narrator.play(clip);
    narrator.stop();
    arrive(new ArrayBuffer(8));
    await waiting;
    expect(started).toEqual([]);
  });
  it('reports once that it cannot be heard, and lets the tour go on', async () => {
    const failed = vi.fn(), narrator = new Narrator(failed, () => stand().sound, () => Promise.reject(new Error('404')));
    await narrator.enable();
    await narrator.play(clip);
    await narrator.play(clip);
    expect(failed).toHaveBeenCalledTimes(1);
    expect(narrator.on).toBe(false);
  });
  it('lights each word when it is spoken', () => {
    expect(wordTimes('one two', { file: '', ms: 1000, words: [['one', 100, 300], ['two', 500, 900]] })).toEqual([0.1, 0.5]);
    const guessed = wordTimes('a considerably longer sentence', undefined);
    expect(guessed).toHaveLength(4);
    expect(guessed).toEqual([...guessed].sort((a, b) => a - b));
    expect(guessed[0]).toBe(0);
  });
});

describe('things to try', () => {
  it('closes the curtains, then dims the lamps, then starts the film', () => {
    expect(routine(0)).toEqual({ closed: 0, dimmed: 0, film: 0 });
    expect(routine(DONE)).toEqual({ closed: 1, dimmed: 1, film: 1 });
    for (let t = 0; t <= DONE; t += 0.1) { const { closed, dimmed, film } = routine(t); expect(dimmed === 0 || closed === 1).toBe(true); expect(film === 0 || dimmed === 1).toBe(true); }
    expect([stateAt(false, 0), stateAt(true, 1), stateAt(true, 3), stateAt(true, DONE)]).toEqual(['Lights 100% · TV off', 'Closing curtains', 'Dimming lights', 'Lights 10% · TV on']);
  });
  it('hangs a curtain clear of the wall around its window', () => {
    for (const id of ['aurora', 'seraphine', 'palms']) {
      const { plan: home } = plan(id), walls = home.glazing.filter((g) => g.height > 0.9).map((g) => wallAt(home, g));
      expect(walls.length).toBeGreaterThan(5);
      // Walls are between a hand's breadth and a forearm deep, with their casing.
      for (const deep of walls) { expect(deep).toBeGreaterThan(0.12); expect(deep).toBeLessThan(0.42); }
    }
  });
  it('finds the curtains that hang in a room, and none in thin air', () => {
    const { plan: home } = plan('aurora'), pane = home.glazing.find((g) => g.zone === home.rooms.find((r) => r.name === 'Living')!.id && g.width < 1.9)!, [x, y, z] = pane.center, [ox, , oz] = pane.outward, wide = pane.width / 2 + 0.7;
    const near = (deep: number): Aabb => ({ min: [x - ox * deep - Math.abs(oz) * wide - 0.2, y - 0.6, z - oz * deep - Math.abs(ox) * wide - 0.2], max: [x - ox * deep + Math.abs(oz) * wide + 0.2, y + pane.height / 2 + 0.6, z - oz * deep + Math.abs(ox) * wide + 0.2] });
    const cloth = clothIn(home, pane.zone, near(0.3))!;
    expect(cloth.top).toBeGreaterThan(y + pane.height / 2);
    expect((x - cloth.middle[0]) * ox + (z - cloth.middle[2]) * oz).toBeGreaterThan(wallAt(home, pane));
    expect(clothIn(home, pane.zone, near(-3))).toBeNull();
  });
  it('lights what it puts into a room like the surfaces around it', () => {
    const { plan: home } = plan('onestory'), zone = home.rooms.findIndex((r) => r.indoor && r.level === 0), { min, max } = home.rooms[zone]!.box, { width, height } = home.atlas, map = new Uint16Array(width * height * 4);
    const fill = (lux: number, fires: number): void => { for (let i = 0; i < width * height; i++) [lux, lux / 2, lux / 4, fires].forEach((v, k) => { map[i * 4 + k] = DataUtils.toHalfFloat(v); }); };
    const light = new RoomLight(home, { map, width }, zone), spots = light.around(new Vector3((min[0] + max[0]) / 2, min[1] + 0.05, (min[2] + max[2]) / 2), new Vector3(0, 1, 0));
    expect(spots.length).toBeGreaterThan(0);
    expect(spots.reduce((sum, { share }) => sum + share, 0)).toBeCloseTo(1);
    for (const lux of [400, 40]) { fill(lux, 8); expect(light.read(spots).toArray().map(Math.round)).toEqual([lux, lux / 2, lux / 4, 8]); }
    // Far from everything there is nothing to read it from.
    expect(light.read(light.around(new Vector3(0, 90, 0), null)).w).toBe(-1);
  });
  it('tells what the camera saw, and when', () => {
    expect([0, 2.45, 5.5, 5.6, 99].map(momentAt)).toEqual([0, 0, 0, 1, 2]);
    expect(stamp(MOMENTS[0].at)).toBe('07:14:02');
    // Two birds, one behind the other, that never swim through each other or jump.
    let before = crossing(0);
    for (let s = 0.05; s <= 8; s += 0.05) {
      const [a, b] = crossing(s);
      expect(Math.hypot(a[0] - b[0], a[1] - b[1]), `at ${s}`).toBeGreaterThan(0.9);
      for (const [now, then] of [[a, before[0]], [b, before[1]]] as const) expect(Math.hypot(now[0] - then[0], now[1] - then[1])).toBeLessThan(0.08);
      before = [a, b];
    }
  });
  it('watches a stretch of open water that nothing hides, down to the waterline', () => {
    const answer = planPlace({ kind: 'house', source: JSON.parse(readFileSync(join(import.meta.dirname, '../../content/houses/lakecabin.json'), 'utf8')), options: OPTIONS });
    if (!answer.ok) throw new Error(answer.message);
    // The first cabin, whose deck lay out over the water: the new one has no camera on the lake.
    const { plan: home, places } = answer, site = new Site(home, createGround(home.ground)), deck = places.find((p) => p.type === 'deck')!, waters = openWaters(home), seen = findCrossing(site, waters, deck.box, home.plants)!;
    // The pond around the deck, and the lake the land is cut open for.
    expect(waters).toHaveLength(2);
    expect(seen).not.toBeNull();
    const { eye, middle: [x, y, z], along: [dx, dz], free } = seen;
    expect(free).toBeGreaterThanOrEqual(1.8);
    expect(eye[1] - deck.box.max[1]).toBeCloseTo(1.5);
    for (const t of [-1.6, 0, 1.6]) expect(site.ground(x + dx * t, z + dz * t)).toBeLessThan(y - 0.2);
    for (const t of [-1.6, 0, 1.6]) for (let i = 1; i < 40; i++) { const k = i / 40, to = [x + dx * t, y + 0.06, z + dz * t] as const; expect(site.ground(eye[0] + (to[0] - eye[0]) * k, eye[2] + (to[2] - eye[2]) * k), `${t} at ${k}`).toBeLessThan(eye[1] + (to[1] - eye[1]) * k + 0.05); }
    // From left to right, as the clip runs.
    expect((x - eye[0]) * dz - (z - eye[2]) * dx).toBeGreaterThan(0);
  });
  it('plays two taps and then music, and trims no shorter than half a second', () => {
    const pcm = recording(), loud = (from: number, to: number): number => pcm.subarray(from * RATE, to * RATE).reduce((most, v) => Math.max(most, Math.abs(v)), 0);
    expect(pcm).toHaveLength(RATE * SECONDS);
    expect(loud(0, SECONDS)).toBeLessThanOrEqual(1);
    expect([loud(0.05, 0.12) > 0.2, loud(0.55, 0.62) > 0.2, loud(0.3, 0.5) < 0.02, loud(0.8, FIRST_CHORD - 0.01) < 0.02, loud(FIRST_CHORD, 1.2) > 0.2]).toEqual([true, true, true, true, true]);
    expect(held(3, 2, 'from')).toEqual([2 - SHORTEST, 2]);
    expect(held(3, 2, 'to')).toEqual([3, 3 + SHORTEST]);
    expect(held(-1, 9, 'from')).toEqual([0, 9]);
    expect([noteFor(0, SECONDS), noteFor(FIRST_CHORD, SECONDS), noteFor(2, 4)]).toEqual(['Two taps, then the first chord at 1.0 s.', 'Starts on the first chord.', '2.0 s selected. First chord at 1.0 s.']);
  });
  it('remembers which paper each of them picked', () => {
    expect(verdict(PAPERS[0], null)).toMatch(/^Ivory: /);
    expect(verdict(PAPERS[0], HERS)).toBe('You both picked Linen.');
    expect(verdict(HERS, PAPERS[1])).toBe('You picked Kraft. Ximena picked Linen.');
  });
  it('finds a receipt by any of its words, and nothing for no words', () => {
    expect(search('tuning').length).toBeGreaterThan(1);
    expect(search('  BENCH repair ')).toEqual([RECEIPTS.find((r) => r.title === 'Bench repair')]);
    expect(search('tuning 2024').every((r) => r.date.endsWith('2024'))).toBe(true);
    expect([search(''), search('   '), search('violin')]).toEqual([[], [], []]);
    const dates = RECEIPTS.map((r) => Date.parse(r.date));
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });
});
