import { afterEach, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import {
  blankCheckpoint, encountersKey, festivalKey, lifeKey, parseCheckpoint, QuayStorage, readLocalCheckpoint,
  relationshipKey, type Checkpoint,
} from '../src/harbour/checkpoint';
import { VillageLife, visits } from '../src/harbour/villageLife';
import { personas } from '../src/harbour/personas';
import { Encounters } from '../src/harbour/duets';
import { festival, Festival } from '../src/harbour/festival';

const at = Date.UTC(2026, 11, 1, 12);

function session(save: Checkpoint = blankCheckpoint()) {
  return new QuayStorage(JSON.parse(JSON.stringify(save)), () => {});
}
function sample() {
  const storage = session();
  const life = new VillageLife(storage, at);
  life.remember('rose', 'My boat is called Sunbird.');
  life.recordTurn('rose', 'My boat?', 'Sunbird.');
  life.choose(1, ['hugo']);
  life.meet('hugo', 'felix');
  return storage.snapshot();
}

afterEach(() => vi.unstubAllGlobals());

it('resumes the SDK’s broadcast at every branch, including the rival rehearsal, both endings and another day', () => {
  for (let path = 0; path < 32; path++) {
    let save = blankCheckpoint();
    for (let step = 0; step < 5; step++) {
      const device = session(save);
      const life = new VillageLife(device, at);
      expect(life.story().step).toBe(step);
      expect(life.choose((path >> step & 1) as 0 | 1, ['hugo'])).toBeTruthy();
      save = device.snapshot();
      const other = new VillageLife(session(save), at);
      expect(other.story()).toEqual(life.story());
      for (const id of residents) expect(other.memories(id)).toEqual(life.memories(id));
    }
    const device = session(save);
    const nextDay = new VillageLife(device, at + 86_400_000);
    expect(nextDay.story().choices).toEqual([]);
    expect(nextDay.memories('nadia').some(row => row.kind === 'private')).toBe(true);
    expect(device.snapshot().life).not.toBe(save.life);
    nextDay.restartStory();
    expect(new VillageLife(session(device.snapshot()), at + 86_400_000).story().step).toBe(0);
  }
});

it('resumes each of 256 Last Ferry paths after every decision and retains all six private workplace choices', () => {
  const guest = session();
  vi.stubGlobal('localStorage', guest);
  for (let path = 0; path < 256; path++) {
    let device = session();
    let trail = new Festival(device);
    for (let step = 0; step < 8; step++) {
      expect(trail.choose(step, path >> step & 1)).toBeTruthy();
      const before = trail;
      device = session(device.snapshot());
      trail = new Festival(device);
      expect(trail.choices).toEqual(before.choices);
      expect(trail.line()).toBe(before.line());
    }
    expect(trail.done).toBe(true);
    const visits = new Encounters(device);
    for (const [index, id] of residents.entries()) visits.choose(id, (path >> index & 1) as 0 | 1);
    const next = session(device.snapshot());
    const again = new Encounters(next);
    for (const id of residents) expect(again.last(id)).toEqual(visits.last(id));
    again.forget();
    expect(next.snapshot().encounters).toBeNull();
    expect(next.snapshot().life).toBeNull();
  }
  expect(guest.length).toBe(0);
});

it('preserves bounded per-resident notes, conversations and relationships with isolated edits, erasure and reset', () => {
  const phone = session();
  const life = new VillageLife(phone, at);
  for (const [index, id] of residents.entries()) {
    life.recordTurn(id, 'Hello', 'Welcome');
    life.remember(id, 'Boat-' + id);
    for (let j = 0; j < index + 1; j++) life.connectWith(id);
    for (let j = 0; j < 7; j++) life.recordTurn(id, 'Boat-' + id, 'Reply ' + j);
    phone.setBookmark({ district: 'city', view: 'workplace', resident: id });
    expect(session(phone.snapshot()).snapshot().bookmark.resident).toBe(id);
  }
  const desktop = session(phone.snapshot());
  const restored = new VillageLife(desktop, at);
  for (const [index, id] of residents.entries()) {
    expect(desktop.bond(id)).toBe(index + 1);
    expect(restored.relationship(id)).toBe(life.relationship(id));
    const rows = restored.memories(id);
    expect(rows.filter(r => r.kind === 'conversation')).toHaveLength(5);
    expect(rows.filter(r => r.kind === 'note').map(r => r.text)).toEqual(['Boat-' + id]);
    restored.correct(id, rows.find(r => r.kind === 'note')!.id, 'Pier-' + id);
  }
  const headset = session(desktop.snapshot());
  const returned = new VillageLife(headset, at);
  for (const id of residents) {
    const rows = returned.memories(id);
    expect(rows.some(row => row.kind === 'conversation')).toBe(false);
    returned.forget(id, rows.find(row => row.kind === 'note')!.id);
  }
  const after = session(headset.snapshot());
  expect(after.snapshot().life).not.toContain('Pier-');
  expect(after.snapshot().life).not.toContain('Boat-');
  expect(after.snapshot().relationships).toEqual(phone.snapshot().relationships);
  new VillageLife(after, at).reset();
  expect(after.snapshot().relationships).toEqual(blankCheckpoint().relationships);
  expect(after.snapshot().life).toBeNull();
  after.connectWith('felix');
  after.resetRelationships();
  expect(after.snapshot().relationships).toEqual(blankCheckpoint().relationships);
  after.clear();
  expect(after.snapshot()).toEqual(blankCheckpoint());
});

it('keeps neighbour gossip public and the hosted turn scoped to the returned speaker', async () => {
  const save = sample();
  const phone = session(save);
  const life = new VillageLife(phone, at);
  life.remember('felix', 'Private record number 17');
  life.connectWith('rose');
  for (let i = 0; i < 10; i++) life.connectWith('felix');
  expect(life.memories('felix').some(row => row.kind === 'gossip')).toBe(true);
  life.meet('felix', 'nadia');
  expect(JSON.stringify(life.memories('nadia'))).not.toMatch(/Sunbird|Private record/);
  const laptop = session(phone.snapshot());
  const returned = new VillageLife(laptop, at);
  vi.stubGlobal('location', { origin: 'https://homes.ci.computer' });
  const fetch = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ id: 'rose', text: 'Sunbird.' }));
  vi.stubGlobal('fetch', fetch);
  expect((await returned.chat('rose', 'What was it?', { hosted: true, hour: 13 })).source).toBe('hosted');
  const payload = String(fetch.mock.calls[0][1].body);
  expect(payload).toContain('Sunbird');
  expect(payload).not.toContain('Private record');
  expect(payload).toContain('Just met');
  expect(payload).not.toContain('Trusted friend');
  expect(laptop.snapshot().life).not.toContain('Last Ferry festival');
});

it('imports only four allowed records on request, including a sparse scores map', () => {
  const data = sample();
  const values = new Map([
    [lifeKey, data.life!], [festivalKey, '[0,1]'], [encountersKey, '{"liv":0}'],
    [relationshipKey, '{"nell":3}'], ['unrelated', 'do not import'],
  ]);
  const getItem = vi.fn((key: string) => values.get(key) ?? null);
  const source = { getItem } as unknown as Storage;
  const bookmark = { district: 'city', view: 'festival', resident: 'nell' } as const;
  const save = readLocalCheckpoint(source, bookmark);
  expect(getItem.mock.calls.map(args => args[0]).sort()).toEqual([lifeKey, festivalKey, encountersKey, relationshipKey].sort());
  expect(save).toEqual({
    version: 1, life: data.life, festival: '[0,1]', encounters: '{"liv":0}', bookmark,
    relationships: { ...blankCheckpoint().relationships, nell: 3 },
  });
  const signed = session(save);
  expect(signed.length).toBe(4);
  expect(signed.key(4)).toBeNull();
  expect(signed.getItem('unrelated')).toBeNull();
  expect(() => signed.setItem('unrelated', 'no')).toThrow();
  signed.clear();
  expect(getItem).toHaveBeenCalledTimes(4);
  expect(values.get(lifeKey)).toBe(data.life);
  values.set(festivalKey, '[2]');
  expect(() => readLocalCheckpoint(source, bookmark)).toThrow();
});

it('does not expose mutable aliases, overwrite valid state on bad writes or notify on unchanged content', () => {
  const original = blankCheckpoint(), onChange = vi.fn();
  original.relationships.rose = 9998;
  const storage = new QuayStorage(original, onChange);
  original.relationships.rose = 10;
  original.bookmark.resident = 'nell';
  storage.snapshot().bookmark.resident = 'hugo';
  storage.snapshot().relationships.rose = 0;
  expect(storage.bond('rose')).toBe(9998);
  expect(storage.snapshot().bookmark.resident).toBe('rose');
  storage.setBookmark(blankCheckpoint().bookmark);
  storage.removeItem(lifeKey);
  expect(onChange).not.toHaveBeenCalled();
  storage.connectWith('rose');
  storage.connectWith('rose');
  expect(storage.bond('rose')).toBe(9999);
  storage.setItem(festivalKey, '[1]');
  storage.setItem(festivalKey, '[1]');
  expect(() => storage.setItem(festivalKey, '[7]')).toThrow();
  expect(storage.getItem(festivalKey)).toBe('[1]');
  storage.setBookmark(original.bookmark);
  expect(onChange).toHaveBeenCalledTimes(3);
  storage.clear();
  expect(storage.length).toBe(0);
  expect(onChange).toHaveBeenCalledTimes(4);
});

it('refuses unknown residents, client settings, invalid bookmark destinations and malformed state before restore', () => {
  const good = sample();
  for (const patch of [
    { version: 2 }, { accessToken: 'private' }, { life: 0 }, { life: '{"token":"private"' },
    { life: ' '.repeat(400_001) }, { festival: '[0,1,2]' }, { festival: '[0,0,0,0,0,0,0,0,0]' },
    { encounters: '{"liv":2}' }, { encounters: '{"__proto__":0}' }, { encounters: '[]' },
    { bookmark: { ...good.bookmark, view: 'https://example.com' } },
    { bookmark: { ...good.bookmark, resident: 'unknown' } },
    { bookmark: { ...good.bookmark, district: 'bedroom' } }, { bookmark: { ...good.bookmark, server: true } },
    { relationships: {} }, { relationships: { ...good.relationships, rose: 1.1 } },
    { relationships: { ...good.relationships, hugo: 10_000 } },
  ]) expect(() => parseCheckpoint({ ...good, ...patch })).toThrow('Invalid Lantern Quay checkpoint.');
});

it('rejects a damaged SDK ledger, including an attempt to turn private notes into shareable gossip', () => {
  const good = sample();
  const base = JSON.parse(good.life!);
  const rose = base.entries.rose;
  const replaceRose = (rows: unknown[]) => ({ entries: { ...base.entries, rose: rows } });
  for (const patch of [
    { serial: 0 }, { chapter: -1 }, { choices: [1, 0, 1, 1, 1, 1] },
    { entries: { ...base.entries, mallory: [] } }, { heard: { ...base.heard, hugo: Array(65).fill('pears') } },
    replaceRose([{ ...rose[0], text: 'x'.repeat(901) }]), replaceRose([{ ...rose[0], hops: 3 }]),
    replaceRose([{ ...rose[0], kind: 'note' }]), replaceRose([{ ...rose[0], kind: 'conversation' }]),
    replaceRose([{ ...rose[0], kind: 'private' }]), replaceRose([{ ...rose[0], kind: 'unknown' }]),
    replaceRose([rose[0], rose[0]]), replaceRose([{ ...rose[0], id: '0' }]),
    replaceRose([{ ...rose[0], kind: 'gossip', from: 'unknown', hops: 1 }]),
    { serial: 500, ...replaceRose(Array.from({ length: 6 }, (_, i) => ({
      at, id: String(i + 100), text: 'A conversation', kind: 'conversation',
    }))) },
  ]) expect(() => parseCheckpoint({ ...good, life: JSON.stringify({ ...base, ...patch }) })).toThrow();
});

it('keeps each restored relationship in the hosted speaker’s context even in the longest festival chapter', async () => {
  vi.stubGlobal('location', { origin: 'https://homes.ci.computer' });
  const post = vi.fn(async (_url: string, init: RequestInit) =>
    Response.json({ id: JSON.parse(String(init.body)).id, text: 'I remember our last trip.' }));
  vi.stubGlobal('fetch', post);
  const device = session();
  const life = new VillageLife(device, at);
  const festival = new Festival(device);
  festival.choose(0, 1);
  for (const id of residents) for (let i = 0; i < 10; i++) life.connectWith(id);
  const restored = session(device.snapshot());
  const returned = new VillageLife(restored, at);
  for (const id of residents) {
    const result = await returned.chat(id, 'Remember our last trip?', { hosted: true, hour: 15 },
      new Festival(restored), visits[id].name);
    expect(result.source).toBe('hosted');
    const sent = JSON.parse(String(post.mock.calls.at(-1)![1].body));
    const scene = sent.memories.find((item: { text: string }) => item.text.includes('Last Ferry festival'));
    expect(scene.text, id).toContain(returned.relationship(id));
    expect(scene.text, id).toContain('Nobody is seen moving it.');
  }
});

it('recalls the actual festival and workplace decisions only with the resident who hosted them', () => {
  for (const choice of [0, 1] as const) {
    const phone = session();
    const trail = new Festival(phone);
    const workplace = new Encounters(phone);
    for (let step = 0; step < festival.length; step++) trail.choose(step, choice);
    for (const id of residents) workplace.choose(id, choice);
    const desktop = session(phone.snapshot());
    const resumed = new Festival(desktop);
    const returned = new Encounters(desktop);
    for (const id of residents) {
      const own = festival.filter(stage => stage.host === id);
      expect(resumed.recall(id)).toHaveLength(own.length);
      own.forEach((stage, i) => expect(resumed.recall(id)[i]).toContain(stage.after[choice]));
      expect(returned.recall(id)).toContain(personas[id].outcomes[choice]);
      returned.forget(id);
      expect(returned.recall(id)).toBeUndefined();
    }
    resumed.clear();
    for (const id of residents) expect(resumed.recall(id)).toEqual([]);
    expect(desktop.snapshot().life).toBeNull();
  }
});
