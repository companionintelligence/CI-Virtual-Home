import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { blankCheckpoint, lifeKey, type QuayStorage } from '../src/harbour/checkpoint';
import { homesOrigin, rememberGrant, tabGrant } from '../src/harbour/memoryLink';
import { StorySync } from '../src/harbour/storySync';
import { VillageLife } from '../src/harbour/villageLife';

const origin = 'https://memory.example.test';
const grant = () => ({ origin, token: 'T'.repeat(43), expiresAt: Date.now() + 600000 });
const stored = () => Response.json({ revision: 4, checkpoint: blankCheckpoint() });
const removed = () => Response.json({ revision: 5, checkpoint: null });
const settle = () => vi.advanceTimersByTimeAsync(0);

function records() {
  const rows = new Map<string, string>();
  return {
    getItem: (key: string) => rows.get(key) ?? null,
    setItem: (key: string, value: string) => rows.set(key, value),
    removeItem: (key: string) => rows.delete(key),
  };
}

function setup() {
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json({ disconnected: true }));
  vi.stubGlobal('fetch', fetch);
  const replace = vi.fn<(store?: QuayStorage) => void>();
  const sync = new StorySync(() => {}, replace, () => blankCheckpoint().bookmark);
  const menu = () => {
    const actions: string[] = [];
    const message = sync.menu(id => actions.push(id), false);
    return { actions, message };
  };
  return { sync, fetch, replace, menu };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', Object.assign(new EventTarget(), {
    createElement: () => Object.assign(new EventTarget(), { append() {} }),
  }));
  vi.stubGlobal('location', { origin: homesOrigin });
  vi.stubGlobal('sessionStorage', records());
  vi.stubGlobal('localStorage', records());
  localStorage.setItem(lifeKey, 'unchanged guest notebook');
  rememberGrant(grant());
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('pauses a remembered tab synchronously and resumes its account on retry after an offline reload', async () => {
  const { sync, fetch, replace, menu } = setup();
  fetch.mockRejectedValueOnce(new TypeError('offline')).mockResolvedValueOnce(stored());
  expect(sync.locked).toBe(true);
  await settle();
  expect(sync.locked).toBe(true);
  expect(menu().actions).toEqual(['sync:check', 'sync:disconnect']);
  expect(replace).not.toHaveBeenCalled();
  await sync.act('check', false);
  expect(sync.locked).toBe(false);
  expect(sync.status).toBe('Saved to Memory');
  expect(sync.store).toBeDefined();
  expect(replace).toHaveBeenCalledExactlyOnceWith(sync.store);
  expect(localStorage.getItem(lifeKey)).toBe('unchanged guest notebook');
  sync.dispose();
});

it('retries an interrupted restore on reconnect, including a story erased elsewhere', async () => {
  const { sync, fetch, replace, menu } = setup();
  fetch.mockRejectedValueOnce(new TypeError('offline')).mockResolvedValueOnce(removed());
  await settle();
  window.dispatchEvent(new Event('online'));
  await settle();
  expect(sync.locked).toBe(false);
  expect(replace).toHaveBeenCalledExactlyOnceWith();
  expect(tabGrant()).toBeUndefined();
  expect(menu().message).toContain('erased');
  sync.dispose();
});

it('allows an explicit exit during a slow restore and ignores a late account response', async () => {
  const { sync, fetch, replace } = setup();
  let finish!: (r: Response) => void;
  fetch.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  await settle();
  expect(sync.locked).toBe(true);
  await sync.act('disconnect', false);
  expect(sync.locked).toBe(false);
  finish(stored());
  await settle();
  expect(tabGrant()).toBeUndefined();
  expect(sync.store).toBeUndefined();
  expect(replace).toHaveBeenCalledExactlyOnceWith();
  sync.dispose();
});

it('drops a clean remote deletion on refresh and clears the visitor context', async () => {
  const { sync, fetch, replace, menu } = setup();
  fetch.mockResolvedValueOnce(stored()).mockResolvedValueOnce(Response.json({ revision: 5 }))
    .mockResolvedValueOnce(Response.json({ revision: 6, checkpoint: null }));
  await settle();
  new VillageLife(sync.store).remember('rose', 'private name');
  await vi.advanceTimersByTimeAsync(350);
  expect(sync.store?.snapshot().life).toContain('private name');
  document.dispatchEvent(new Event('visibilitychange'));
  await settle();
  expect(sync.store).toBeUndefined();
  expect(tabGrant()).toBeUndefined();
  expect(replace).toHaveBeenLastCalledWith();
  expect(menu().message).toContain('erased');
  expect(localStorage.getItem(lifeKey)).toBe('unchanged guest notebook');
  sync.dispose();
});

it('does not lose a note made during a remote erase or allow it into a hosted prompt', async () => {
  const { sync, fetch, menu } = setup();
  fetch.mockResolvedValueOnce(stored()).mockResolvedValueOnce(removed()).mockResolvedValueOnce(removed());
  await settle();
  const refresh = sync.act('check', false);
  new VillageLife(sync.store).remember('hugo', 'pending edit');
  await refresh;
  expect(sync.store?.snapshot().life).toContain('pending edit');
  expect(sync.stale).toBe(true);
  expect(menu().message).toContain('erased');
  await sync.act('use', false);
  expect(menu().actions).toContain('sync:cancel');
  await sync.act('use', false);
  await settle();
  expect(sync.store).toBeUndefined();
  expect(tabGrant()).toBeUndefined();
  expect(fetch.mock.calls.some(([,init]) => JSON.parse(String(init?.body)).op === 'save')).toBe(false);
  sync.dispose();
});

it('keeps a guest session interactive until a visitor actually connects', () => {
  rememberGrant();
  const { sync, fetch, menu } = setup();
  expect(sync.locked).toBe(false);
  expect(menu().actions).toEqual(['sync:connect']);
  expect(fetch).not.toHaveBeenCalled();
  sync.dispose();
});

it('keeps a newer story marked stale if the next refresh fails', async () => {
  const { sync, fetch } = setup();
  fetch.mockResolvedValueOnce(stored())
    .mockResolvedValueOnce(Response.json({ revision: 5, checkpoint: blankCheckpoint() }))
    .mockRejectedValueOnce(new TypeError('offline'));
  await settle();
  await sync.act('check', false);
  expect(sync.stale).toBe(true);
  window.dispatchEvent(new Event('pageshow'));
  await settle();
  expect(sync.stale).toBe(true);
  sync.dispose();
});

it('pauses hosted prompts through a lost response, 409 and offline verification until the exact save is confirmed', async () => {
  const { sync, fetch } = setup();
  fetch.mockResolvedValueOnce(stored()).mockRejectedValueOnce(new TypeError('lost reply'))
    .mockResolvedValueOnce(new Response(null, { status: 409 })).mockRejectedValueOnce(new TypeError('offline'));
  await settle();
  sync.store!.connectWith('rose');
  const checkpoint = sync.store!.snapshot();
  await vi.advanceTimersByTimeAsync(350);
  await sync.act('check', false);
  expect(sync.stale).toBe(true);
  sync.store!.connectWith('liv');
  expect(sync.stale).toBe(true);
  fetch.mockResolvedValueOnce(new Response(null, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ revision: 5, checkpoint }))
    .mockResolvedValueOnce(Response.json({ revision: 6 }));
  await sync.act('check', false);
  expect(sync.stale).toBe(false);
  expect(sync.status).toBe('Saved to Memory');
  expect(sync.store!.bond('liv')).toBe(1);
  sync.dispose();
});

it('pauses hosted prompts if erase loses its response and checks the save before resuming', async () => {
  const { sync, fetch } = setup();
  fetch.mockResolvedValueOnce(stored()).mockRejectedValueOnce(new TypeError('offline')).mockResolvedValueOnce(removed());
  await settle();
  await sync.act('erase', false);
  await sync.act('erase', false);
  expect(sync.stale).toBe(true);
  await sync.act('check', false);
  await settle();
  expect(sync.store).toBeUndefined();
  expect(tabGrant()).toBeUndefined();
  sync.dispose();
});

it('explains a failed attempt to load a newer save and keeps the warning until a retry succeeds', async () => {
  const { sync, fetch, menu } = setup();
  const newer = () => Response.json({ revision: 5, checkpoint: blankCheckpoint() });
  fetch.mockResolvedValueOnce(stored()).mockResolvedValueOnce(newer())
    .mockRejectedValueOnce(new TypeError('offline')).mockResolvedValueOnce(newer());
  await settle();
  await sync.act('check', false);
  await sync.act('use', false);
  expect(sync.stale).toBe(true);
  expect(menu().message).toContain('Could not load');
  await sync.act('use', false);
  expect(sync.stale).toBe(false);
  expect(sync.status).toBe('Saved to Memory');
  sync.dispose();
});
