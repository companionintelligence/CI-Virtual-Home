import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { XR_APPS, appsOf, asOffered, mayShow } from '../../assets/story/store-now.mjs';
import { namedApps } from '../../scripts/story/store-now.mts';
import { coastalHillside } from '../src/scene/homes/coastalHillside';

const STORY = join(import.meta.dirname, '../../content/story'), LIVES = join(import.meta.dirname, '../../content/lives'), read = <T>(...path: string[]): T => JSON.parse(readFileSync(join(...path), 'utf8')) as T;
interface Life { slug: string; people: { id: string; companion: { name: string; runtime: string } | null }[]; scenes: { id: string; who: string[]; app: string | null; xr: { product: string } | null }[]; userStories: { app: string }[] }
const lives = [LIVES, join(LIVES, 'companies')].flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'fleet.json').map((f) => read<Life>(dir, f)));
const list = read<Record<string, unknown> & { day: string; store: string; apps: Record<string, unknown> }>(STORY, 'store-now.json');

describe('what the store offers', () => {
  it('knows every app that we name, says yes or no, and nothing else', () => {
    expect(namedApps().filter((id) => typeof list.apps[id] !== 'boolean')).toEqual([]);
    expect(Object.keys(list)).toEqual(['v', 'note', 'day', 'store', 'apps']);
    expect(list.day).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(list.store).toMatch(/^[0-9a-f]{7,}$/);
  });
  it('answers for an app, a scene, a user story and a stop', () => {
    const [yes, no] = [true, false].map((want) => Object.keys(list.apps).find((id) => list.apps[id] === want)!);
    expect([mayShow(yes), mayShow({ app: yes }), mayShow({ app: { id: yes } }), mayShow({ apps: [{ id: yes }] }), mayShow({ app: null, xr: null }), mayShow({})]).toEqual([true, true, true, true, true, true]);
    if (no) expect([mayShow(no), mayShow({ app: no }), mayShow({ app: { id: no } }), mayShow({ apps: [{ id: yes }, { id: no }] })]).toEqual([false, false, false, false]);
    expect(mayShow('an-app-that-nobody-looked-up')).toBe(false);
  });
  it('knows the app behind everything that is seen in a room', () => {
    for (const s of lives.flatMap((l) => l.scenes)) if (s.xr) expect(appsOf(s), s.id).toContain(XR_APPS[s.xr.product as keyof typeof XR_APPS]);
    expect(mayShow({ app: null, xr: { product: 'Something new' } })).toBe(false);
  });
  it('leaves enough of every life, and somebody of everybody', () => {
    expect(lives.length).toBe(45);
    for (const life of lives) {
      const today = asOffered(life);
      expect([...today.scenes, ...today.userStories].flatMap(appsOf).filter((id) => list.apps[id] !== true), life.slug).toEqual([]);
      expect(today.scenes.length, life.slug).toBeGreaterThanOrEqual(12);
      for (const p of life.people) expect(today.scenes.some((s) => s.who.includes(p.id)), `${life.slug}/${p.id}`).toBe(true);
      expect(life.scenes.length, 'the written life stays as it is').toBeGreaterThanOrEqual(today.scenes.length);
    }
  });
});

describe('the household of the coastal house', () => {
  const { apart } = read<{ apart: { slug: string; house: string; coreRoom: string; address: { line: string; place: string }; place: string; members: { id: string; room: string; sleepsIn?: string; companion?: string; runtime?: string; voice?: string }[] }[] }>(STORY, 'casting.json');
  const sneath = apart.find((h) => h.house === coastalHillside.id)!, rooms = coastalHillside.rooms.map((r) => r.name);
  it('lives in rooms that its home has', () => {
    for (const room of [sneath.coreRoom, ...sneath.members.flatMap((m) => [m.room, ...(m.sleepsIn ? [m.sleepsIn] : [])])]) expect(rooms).toContain(room);
    expect(sneath.address.place).toBe(sneath.place);
  });
  it('has the companions of its life, each with a runtime and a voice', () => {
    const life = lives.find((l) => l.slug === sneath.slug)!, voices = read<{ voices: Record<string, unknown> }>(STORY, 'voices.json').voices;
    expect(sneath.members.map((m) => [m.id, m.companion ?? null, m.runtime ?? null])).toEqual(life.people.map((p) => [p.id, p.companion?.name ?? null, p.companion?.runtime ?? null]));
    for (const m of sneath.members) if (m.companion) expect(voices).toHaveProperty(m.voice!);
  });
});
