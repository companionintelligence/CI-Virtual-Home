import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { blankCheckpoint, type Checkpoint } from '../src/harbour/checkpoint';
import { MemoryError, type requestMemory } from '../src/harbour/memoryLink';
import { MemorySession } from '../src/harbour/memorySession';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

async function connected() {
  const send = vi.fn<typeof requestMemory>().mockResolvedValueOnce({ revision: 7, checkpoint: blankCheckpoint() });
  const sync = new MemorySession({
    origin: 'https://memory.example.test', token: 'A'.repeat(43), expiresAt: Date.now() + 3_600_000,
  }, () => {}, send);
  await sync.load();
  const store = sync.start()!;
  store.connectWith('rose');
  const submitted = store.snapshot();
  return { send, sync, store, submitted };
}

it('recognizes a committed save when the response was lost and the retry conflicts', async () => {
  const { send, sync, store, submitted } = await connected();
  send.mockRejectedValueOnce(new TypeError('Response lost'))
    .mockRejectedValueOnce(new MemoryError(409))
    .mockResolvedValueOnce({ revision: 8, checkpoint: structuredClone(submitted) });
  await sync.flush();
  expect(sync.status).toBe('offline');
  expect(sync.revision).toBe(7);
  await sync.load();
  expect(send.mock.calls.map(call => call[1])).toEqual([
    { op: 'load' }, { op: 'save', revision: 7, checkpoint: submitted },
    { op: 'save', revision: 7, checkpoint: submitted }, { op: 'load' },
  ]);
  expect(sync.storage).toBe(store);
  expect(sync.status).toBe('saved');
  expect(sync.revision).toBe(8);
  expect(sync.dirty).toBe(false);
});

it('writes subsequent edits at the next revision without adopting the older read-back', async () => {
  const { send, sync, store, submitted } = await connected();
  send.mockRejectedValueOnce(new MemoryError(504))
    .mockRejectedValueOnce(new MemoryError(409))
    .mockImplementationOnce(async () => {
      store.connectWith('liv');
      return { revision: 8, checkpoint: submitted };
    })
    .mockResolvedValueOnce({ revision: 9 });
  await sync.flush();
  store.connectWith('nell');
  await sync.load();
  expect(sync.revision).toBe(9);
  expect(sync.dirty).toBe(false);
  expect(store.bond('liv')).toBe(1);
  expect(store.bond('nell')).toBe(1);
  expect(send.mock.calls.at(-1)![1]).toEqual({ op: 'save', revision: 8, checkpoint: store.snapshot() });
});

it.each([
  ['another device’s edit', 8, (cp: Checkpoint) => ({ ...cp, festival: '[1]' })],
  ['an erasure', 8, () => null],
  ['an identical later revision', 9, (cp: Checkpoint) => cp],
  ['the unacknowledged latest local edit', 8, (cp: Checkpoint) => ({
    ...cp, relationships: { ...cp.relationships, liv: 1 },
  })],
] as const)('keeps a conflict when the read-back shows %s', async (_, revision, remote) => {
  const { send, sync, store, submitted } = await connected();
  const checkpoint = remote(submitted);
  send.mockRejectedValueOnce(new TypeError('Response lost'))
    .mockRejectedValueOnce(new MemoryError(409))
    .mockResolvedValueOnce({ revision, checkpoint });
  await sync.flush();
  store.connectWith('liv');
  await sync.load();
  await vi.advanceTimersByTimeAsync(1000);
  expect(send).toHaveBeenCalledTimes(4);
  expect(sync.status).toBe('conflict');
  expect(sync.revision).toBe(7);
  expect(sync.dirty).toBe(true);
  expect(sync.remoteErased).toBe(checkpoint === null);
  expect(sync.storage!.bond('liv')).toBe(1);
});

it('rejects a malformed verification response without resubmitting a private checkpoint', async () => {
  const { send, sync } = await connected();
  send.mockRejectedValueOnce(new TypeError('Response lost'))
    .mockRejectedValueOnce(new MemoryError(409))
    .mockResolvedValueOnce({ revision: 8, checkpoint: { version: 1 } });
  await sync.flush();
  await sync.load();
  expect(sync.status).toBe('invalid');
  await sync.flush();
  expect(send).toHaveBeenCalledTimes(4);
  expect(sync.revision).toBe(7);
});

it('ignores a matching read-back if the player disconnects during verification', async () => {
  const { send, sync, submitted } = await connected();
  send.mockRejectedValueOnce(new TypeError('Response lost'))
    .mockRejectedValueOnce(new MemoryError(409))
    .mockImplementationOnce(async () => {
      await sync.disconnect();
      return { revision: 8, checkpoint: submitted };
    })
    .mockResolvedValueOnce({ disconnected: true });
  await sync.flush();
  await sync.load();
  expect(sync.storage).toBeUndefined();
  expect(sync.offered).toBeUndefined();
  expect(sync.revision).toBe(7);
});

it('does not reinterpret a definite conflict as a lost response', async () => {
  const { send, sync } = await connected();
  send.mockRejectedValueOnce(new MemoryError(409));
  await sync.flush();
  expect(sync.status).toBe('conflict');
  expect(send).toHaveBeenCalledTimes(2);
});

it('drops the pending private checkpoint when verification reveals a revoked grant', async () => {
  const { send, sync } = await connected();
  send.mockRejectedValueOnce(new TypeError('Response lost'))
    .mockRejectedValueOnce(new MemoryError(409))
    .mockRejectedValueOnce(new MemoryError(401));
  await sync.flush();
  await sync.load();
  expect(sync.status).toBe('expired');
  expect(sync.storage).toBeUndefined();
  expect(sync.offered).toBeUndefined();
  expect(sync.revision).toBe(7);
});
