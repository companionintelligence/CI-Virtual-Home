import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { blankCheckpoint, type Checkpoint } from '../src/harbour/checkpoint';
import {
  connectMemory, homesOrigin, memoryOrigin, MemoryError, previousAddress, rememberGrant, requestMemory, tabGrant,
} from '../src/harbour/memoryLink';
import { MemorySession } from '../src/harbour/memorySession';
import { VillageLife } from '../src/harbour/villageLife';
import { Festival } from '../src/harbour/festival';
import { Encounters } from '../src/harbour/duets';

const origin = 'https://memory.example.test:8443';
const grant = () => ({ origin, token: 'X'.repeat(43), expiresAt: Date.now() + 3_600_000 });
const offered = () => ({ revision: 7, checkpoint: blankCheckpoint() });
const session = (send: typeof requestMemory) => new MemorySession(grant(), () => {}, send);

function pending() {
  let done!: (value: unknown) => void;
  const response = new Promise<unknown>(resolve => { done = resolve; });
  return { response, done };
}

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('shares one signed-in save across three independent sessions without importing a guest or reviving erased progress', async () => {
  let revision = 0, checkpoint: Checkpoint | null = null;
  const send = vi.fn<typeof requestMemory>(async (_grant, message) => {
    const body = message as { op: string; revision: number; checkpoint: Checkpoint };
    if (body.op === 'load') return { revision, checkpoint };
    if (body.revision !== revision) throw new MemoryError(409);
    checkpoint = body.op === 'erase' ? null : structuredClone(body.checkpoint);
    return { revision: ++revision };
  });
  const phone = session(send), desktop = session(send), headset = session(send);
  await phone.load();
  expect(phone.status).toBe('empty');
  expect(phone.start()).toBeUndefined();
  expect(send).toHaveBeenCalledOnce();
  const source = phone.start(blankCheckpoint())!;
  const life = new VillageLife(source), festival = new Festival(source), visits = new Encounters(source);
  for (const id of residents) {
    life.remember(id, 'Boat-' + id);
    life.recordTurn(id, 'What is the name?', 'Boat-' + id);
    life.connectWith(id);
    visits.choose(id, 0);
  }
  festival.choose(0, 1);
  life.choose(1);
  source.setBookmark({ district: 'city', view: 'workplace', resident: 'liv' });
  await vi.advanceTimersByTimeAsync(300);
  expect(send).toHaveBeenCalledTimes(2);
  expect(phone.status).toBe('saved');
  await desktop.load();
  expect(desktop.status).toBe('available');
  expect(desktop.storage).toBeUndefined();
  expect(desktop.start(blankCheckpoint())).toBeUndefined();
  const resumed = desktop.start()!;
  expect(resumed.snapshot()).toEqual(source.snapshot());
  const seen = new VillageLife(resumed);
  expect(seen.story().bond).toEqual(life.story().bond);
  expect(new Festival(resumed).next).toBe(1);
  expect(new Encounters(resumed).count).toBe(6);
  for (const id of residents) {
    expect(resumed.bond(id)).toBe(1);
    expect(seen.memories(id)).toEqual(life.memories(id));
    const note = seen.memories(id).find(row => row.kind === 'note')!;
    seen.forget(id, note.id);
  }
  await desktop.flush();
  await headset.load();
  const here = headset.start()!;
  expect(here.snapshot().life).not.toContain('Boat-');
  await headset.erase();
  expect(headset.status).toBe('erased');
  expect(headset.storage).toBeUndefined();
  expect(revision).toBe(3);
  source.connectWith('rose');
  await phone.flush();
  expect(phone.status).toBe('conflict');
  expect(checkpoint).toBeNull();
  await phone.load(true);
  expect(phone.status).toBe('empty');
  expect(phone.storage).toBeUndefined();
  source.connectWith('nell');
  await vi.advanceTimersByTimeAsync(1000);
  expect(revision).toBe(3);
});

it('serializes overlapping writes, including edits while the first save is in flight', async () => {
  const first = pending();
  const send = vi.fn<typeof requestMemory>()
    .mockResolvedValueOnce(offered())
    .mockResolvedValueOnce(first.response)
    .mockResolvedValueOnce({ revision: 9 });
  const sync = session(send);
  await sync.load();
  const store = sync.start()!;
  store.connectWith('hugo');
  const save = sync.flush();
  await Promise.resolve();
  expect(sync.busy).toBe(true);
  store.connectWith('liv');
  const retry = sync.flush();
  expect(send).toHaveBeenCalledTimes(2);
  first.done({ revision: 8 });
  await Promise.all([save, retry]);
  await vi.advanceTimersByTimeAsync(300);
  expect(send).toHaveBeenCalledTimes(3);
  expect(send.mock.calls[1][1]).toMatchObject({ op: 'save', revision: 7, checkpoint: { relationships: { hugo: 1, liv: 0 } } });
  expect(send.mock.calls[2][1]).toMatchObject({ op: 'save', revision: 8, checkpoint: { relationships: { hugo: 1, liv: 1 } } });
  expect(sync.revision).toBe(9);
  expect(sync.dirty).toBe(false);
});

it('keeps a pending offline turn in memory and retries using the last acknowledged revision', async () => {
  const send = vi.fn<typeof requestMemory>()
    .mockResolvedValueOnce(offered())
    .mockRejectedValueOnce(new TypeError('No network'))
    .mockResolvedValueOnce({ revision: 8 });
  const sync = session(send);
  await sync.load();
  const store = sync.start()!;
  new VillageLife(store).remember('liv', 'Welcome back');
  await sync.flush();
  expect(sync.status).toBe('offline');
  expect(sync.dirty).toBe(true);
  expect(sync.revision).toBe(7);
  await sync.load();
  expect(send.mock.calls[2][1]).toEqual(send.mock.calls[1][1]);
  expect(sync.status).toBe('saved');
  expect(sync.revision).toBe(8);
});

it.each([true, false])('does not silently replace a turn typed during a refresh (discard=%s)', async discard => {
  const result = pending();
  const send = vi.fn<typeof requestMemory>()
    .mockResolvedValueOnce(offered())
    .mockResolvedValueOnce(result.response)
    .mockResolvedValueOnce({ revision: 8, checkpoint: blankCheckpoint() });
  const sync = session(send);
  await sync.load();
  const store = sync.start()!;
  const refresh = sync.load(discard);
  await Promise.resolve();
  store.connectWith('nell');
  result.done({ revision: 8, checkpoint: blankCheckpoint() });
  await refresh;
  await sync.flush();
  expect(sync.status).toBe('conflict');
  expect(sync.storage!.bond('nell')).toBe(1);
  expect(send).toHaveBeenCalledTimes(2);
  await sync.load(true);
  expect(sync.start()!.bond('nell')).toBe(0);
  expect(sync.status).toBe('saved');
});

it('requires an explicit decision after another device changes the save', async () => {
  const send = vi.fn<typeof requestMemory>().mockResolvedValueOnce(offered())
    .mockResolvedValue({ revision: 8, checkpoint: blankCheckpoint() });
  const sync = session(send);
  await sync.load();
  const store = sync.start()!;
  await sync.load();
  expect(sync.status).toBe('changed');
  expect(sync.storage).toBe(store);
  store.connectWith('rose');
  await sync.flush();
  expect(sync.status).toBe('conflict');
  expect(send).toHaveBeenCalledTimes(2);
});

it.each([401, 403])('drops the private save on a %i response and ignores later changes', async code => {
  const send = vi.fn<typeof requestMemory>().mockResolvedValueOnce(offered())
    .mockRejectedValue(new MemoryError(code));
  const sync = session(send);
  await sync.load();
  const old = sync.start()!;
  old.connectWith('liv');
  await sync.flush();
  expect(sync.status).toBe('expired');
  expect(sync.storage).toBeUndefined();
  old.connectWith('liv');
  await sync.load(true);
  await vi.advanceTimersByTimeAsync(1000);
  expect(send).toHaveBeenCalledTimes(2);
});

it('clears a grant at its deadline even when the appliance does not respond', async () => {
  const result = pending();
  const send = vi.fn<typeof requestMemory>().mockResolvedValueOnce(result.response);
  const sync = session(send);
  const read = sync.load();
  await vi.advanceTimersByTimeAsync(3_600_000);
  expect(sync.status).toBe('expired');
  expect(send.mock.calls[0][2].aborted).toBe(true);
  result.done(offered());
  await read;
  expect(sync.offered).toBeUndefined();
  expect(sync.start()).toBeUndefined();
});

it('disconnects locally before attempting remote revocation and ignores late responses', async () => {
  const late = pending();
  const send = vi.fn<typeof requestMemory>().mockResolvedValueOnce(offered())
    .mockResolvedValueOnce(late.response).mockRejectedValueOnce(new Error('Offline'));
  const sync = session(send);
  await sync.load();
  sync.start()!.connectWith('hugo');
  const writing = sync.flush();
  await Promise.resolve();
  const revoked = sync.disconnect();
  expect(sync.storage).toBeUndefined();
  expect(send.mock.calls[1][2].aborted).toBe(true);
  expect(send.mock.calls[2][1]).toEqual({ op: 'disconnect' });
  expect(await revoked).toBe(false);
  late.done({ revision: 8 });
  await writing;
  expect(sync.revision).toBe(7);
  expect(sync.storage).toBeUndefined();
});

it('rejects invalid revisions and malformed account state without overwriting the local view', async () => {
  for (const value of [null, {}, { ...offered(), revision: -1 }, { ...offered(), revision: 2.5 },
    { ...offered(), checkpoint: { ...blankCheckpoint(), encounters: '{"mallory":1}' } }]) {
    const send = vi.fn<typeof requestMemory>().mockResolvedValueOnce(offered()).mockResolvedValueOnce(value);
    const sync = session(send);
    await sync.load();
    const before = sync.start();
    await sync.load(true);
    expect(sync.status).toBe('invalid');
    expect(sync.storage).toBe(before);
    expect(sync.revision).toBe(7);
    expect(send).toHaveBeenCalledTimes(2);
  }
});

it.each(['save', 'erase'])('rejects a malformed %s acknowledgement without retrying automatically', async op => {
  const send = vi.fn<typeof requestMemory>().mockResolvedValueOnce(offered()).mockResolvedValue({ revision: '8' });
  const sync = session(send);
  await sync.load();
  const storage = sync.start()!;
  if (op === 'save') {
    storage.connectWith('rose');
    await sync.flush();
  } else await sync.erase();
  expect(sync.status).toBe('invalid');
  expect(sync.revision).toBe(7);
  expect(sync.storage).toBe(storage);
  await vi.advanceTimersByTimeAsync(1000);
  expect(send).toHaveBeenCalledTimes(2);
});

it('cancels an erase that races with a new turn before the request is sent', async () => {
  const send = vi.fn<typeof requestMemory>().mockResolvedValueOnce(offered()).mockResolvedValue({ revision: 8 });
  const sync = session(send);
  await sync.load();
  const storage = sync.start()!;
  const erasing = sync.erase();
  expect(sync.status).toBe('erasing');
  storage.connectWith('felix');
  await erasing;
  await vi.advanceTimersByTimeAsync(300);
  expect(send.mock.calls.map(call => call[1])).toEqual([
    { op: 'load' }, { op: 'save', revision: 7, checkpoint: storage.snapshot() },
  ]);
  expect(sync.status).toBe('saved');
});

it('uses the selected HTTPS origin and rejects redirects, URL credentials and arbitrary routes', async () => {
  expect(memoryOrigin(' Memory.EXAMPLE.test:8443 ')).toBe(origin);
  expect(memoryOrigin(origin + '/')).toBe(origin);
  for (const address of ['', homesOrigin, 'http://memory.example.test', 'file:///memory', 'https://id@memory.example.test',
    origin + '/another-app', origin + '/?account=elsewhere', origin + '#other']) {
    expect(() => memoryOrigin(address)).toThrow();
  }
  const fetch = vi.fn(async (_address: string, _init: RequestInit) => Response.json(offered()));
  vi.stubGlobal('fetch', fetch);
  const signal = new AbortController().signal;
  for (const invalid of [
    { token: 'too-short' }, { expiresAt: Date.now() }, { expiresAt: Date.now() + 10 * 3600_000 },
    { origin: homesOrigin }, { origin: origin + '/bad' },
  ]) await expect(requestMemory({ ...grant(), ...invalid }, { op: 'load' }, signal)).rejects.toThrow();
  expect(fetch).not.toHaveBeenCalled();
  const permission = grant();
  const body = { op: 'load' };
  expect(await requestMemory(permission, body, signal)).toEqual(offered());
  const [url, init] = fetch.mock.calls[0];
  expect(url).toBe(origin + '/api/authenticate/lantern-quay/sync');
  expect(init).toMatchObject({
    method: 'POST', credentials: 'omit', mode: 'cors', redirect: 'error', cache: 'no-store',
    referrerPolicy: 'no-referrer', keepalive: true, body: JSON.stringify(body),
    headers: { Authorization: 'Quay ' + permission.token, 'Content-Type': 'application/json' },
  });
  // The keepalive limit is measured in bytes, not characters.
  await requestMemory(permission, { op: 'save', content: '屋'.repeat(23_000) }, signal);
  expect(fetch.mock.calls[1][1].keepalive).toBe(false);
  fetch.mockResolvedValueOnce(new Response(null, { status: 409 }));
  await expect(requestMemory(permission, body, signal)).rejects.toMatchObject({ status: 409 });
});

it('persists only the service address across tabs, and never reuses an expired or disconnected grant', () => {
  const tab = new Map<string, string>(), shared = new Map<string, string>();
  const memory = (map: Map<string, string>) => ({
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, text: string) => map.set(key, text),
    removeItem: (key: string) => map.delete(key),
  });
  vi.stubGlobal('sessionStorage', memory(tab));
  vi.stubGlobal('localStorage', memory(shared));
  const permission = grant();
  rememberGrant(permission);
  expect(tabGrant()).toEqual(permission);
  expect([...shared.values()]).toEqual([origin]);
  expect(previousAddress()).toBe(origin);
  vi.setSystemTime(permission.expiresAt);
  expect(tabGrant()).toBeUndefined();
  expect(tab.size).toBe(0);
  rememberGrant(grant());
  rememberGrant();
  expect(tabGrant()).toBeUndefined();
  expect([...shared.values()]).toEqual([origin]);
});

it('accepts a grant only on the current message channel from the expected popup and origin', async () => {
  const popup = { closed: false, postMessage: vi.fn<(_m: string, _target: string, _ports: MessagePort[]) => void>() };
  const open = vi.fn(() => popup);
  const page = Object.assign(new EventTarget(), { open });
  vi.stubGlobal('window', page);
  vi.stubGlobal('location', { origin: homesOrigin });
  const connection = connectMemory(origin, new AbortController().signal);
  expect(open).toHaveBeenCalledWith(origin + '/lantern-quay', '_blank', expect.any(String));
  const message = (source: object, origin: string, data: string) =>
    page.dispatchEvent(Object.assign(new Event('message'), { source, origin, data }));
  message({}, origin, 'ci.quay.ready.v1');
  message(popup, homesOrigin, 'ci.quay.ready.v1');
  message(popup, origin, 'ci.quay.granted.v1');
  expect(popup.postMessage).not.toHaveBeenCalled();
  message(popup, origin, 'ci.quay.ready.v1');
  message(popup, origin, 'ci.quay.ready.v1');
  const [request, target, [port]] = popup.postMessage.mock.calls[1];
  expect([request, target]).toEqual(['ci.quay.connect.v1', origin]);
  const stale = popup.postMessage.mock.calls[0][2][0];
  const permission = grant();
  stale.postMessage({ type: 'ci.quay.granted.v1', ...permission, token: 'B'.repeat(43) });
  port.postMessage({ type: 'ci.quay.granted.v1', ...permission, origin: 'https://other.example.test' });
  expect(await connection).toEqual(permission);
  message(popup, origin, 'ci.quay.ready.v1');
  expect(popup.postMessage).toHaveBeenCalledTimes(2);
  expect(vi.getTimerCount()).toBe(0);
  stale.close();
  port.close();
});

it('does not open a popup on other sites and releases the listener and timers if the visitor cancels', async () => {
  const open = vi.fn(() => ({ closed: false }));
  const page = Object.assign(new EventTarget(), { open });
  const remove = vi.spyOn(page, 'removeEventListener');
  vi.stubGlobal('window', page);
  vi.stubGlobal('location', { origin: 'https://elsewhere.example.test' });
  const controller = new AbortController();
  await expect(connectMemory(origin, controller.signal)).rejects.toThrow();
  expect(open).not.toHaveBeenCalled();
  vi.stubGlobal('location', { origin: homesOrigin });
  const connection = connectMemory(origin, controller.signal);
  controller.abort();
  await expect(connection).rejects.toThrow();
  expect(remove).toHaveBeenCalledWith('message', expect.any(Function));
  expect(vi.getTimerCount()).toBe(0);
});

it('rechecks permission during a save conflict without retrying the stale write', async () => {
  const send = vi.fn<typeof requestMemory>().mockResolvedValueOnce(offered())
    .mockRejectedValueOnce(new MemoryError(409))
    .mockRejectedValueOnce(new TypeError('Offline'))
    .mockResolvedValueOnce({ revision: 8, checkpoint: null })
    .mockRejectedValueOnce(new MemoryError(401));
  const sync = session(send);
  await sync.load();
  const store = sync.start()!;
  store.connectWith('rose');
  await sync.flush();
  await sync.load();
  await sync.load();
  expect(sync.storage).toBe(store);
  expect(sync.status).toBe('conflict');
  await sync.load();
  expect(sync.status).toBe('expired');
  expect(sync.storage).toBeUndefined();
  expect(send.mock.calls.map(call => (call[1] as { op: string }).op)).toEqual(['load', 'save', 'load', 'load', 'load']);
});
