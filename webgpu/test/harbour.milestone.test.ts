import { HarbourLife, residents } from '@opencompanion/harbour';
import { expect, it, vi } from 'vitest';
import { blankCheckpoint, parseCheckpoint, QuayStorage } from '../src/harbour/checkpoint';
import { VillageLife } from '../src/harbour/villageLife';

const at = Date.UTC(2026, 11, 1, 12);
const first = 'We checked the lamp from the back row.';
const second = 'We moved the lamp below the rosemary.';

it('saves one private milestone per resident through the ordinary Quay checkpoint and reset', () => {
  const changed = vi.fn();
  const storage = new QuayStorage(blankCheckpoint(), changed);
  const life = new VillageLife(storage, at);
  for (const id of residents) expect(life.recordMilestone(id, first)).toBe(true);
  expect(changed).toHaveBeenCalledTimes(residents.length);
  const resumed = new QuayStorage(parseCheckpoint(storage.snapshot()), () => {});
  const restored = new VillageLife(resumed, at);
  for (const id of residents) {
    expect(restored.memories(id)[0]).toEqual({ id: expect.any(String), kind: 'private', text: first });
  }
  restored.reset();
  expect(resumed.snapshot().life).toBeNull();
  for (const id of residents) expect(restored.memories(id).some(row => row.kind === 'private')).toBe(false);
});

it('never turns a typed or corrected visitor note into progress or a public report', () => {
  const life = new HarbourLife(null, at);
  life.remember('felix', first);
  life.recordTurn('felix', first, second);
  expect(life.recordMilestone('felix', second, first)).toBe(false);
  const original = life.memories('felix');
  expect(life.recordMilestone('felix', first)).toBe(true);
  expect(life.meet('felix', 'nell')).toBeUndefined();
  expect(life.memories('nell')).toEqual([]);
  expect(life.recordMilestone('felix', second, first)).toBe(true);
  expect(life.memories('felix').slice(1)).toEqual(original);
  const [milestone] = life.memories('felix');
  life.correct('felix', milestone.id, first);
  expect(life.recordMilestone('felix', second, first)).toBe(false);
  expect(life.memories('felix').some(row => row.kind === 'private')).toBe(false);
});

it('rejects duplicate, blank, stale or forgotten steps without saving or invalidating dialogue', () => {
  const changed = vi.fn();
  const life = new HarbourLife(new QuayStorage(blankCheckpoint(), changed), at);
  expect(life.recordMilestone('nell', first)).toBe(true);
  const before = life.revision;
  expect(life.recordMilestone('nell', '  ' + first + '\n')).toBe(false);
  expect(life.recordMilestone('nell', '  ', first)).toBe(false);
  expect(life.recordMilestone('nell', second, 'stale')).toBe(false);
  expect(life.revision).toBe(before);
  expect(changed).toHaveBeenCalledTimes(1);
  expect(life.recordMilestone('nell', second, first)).toBe(true);
  expect(life.revision).toBeGreaterThan(before);
  life.forget('nell', life.memories('nell')[0].id);
  expect(life.recordMilestone('nell', first, second)).toBe(false);
  expect(life.memories('nell')).toEqual([]);
});

it('uses only a public witness or gossip slot at capacity and protects earlier visitor records', () => {
  const life = new HarbourLife(null, at);
  life.remember('nell', 'Keep my first note.');
  expect(life.meet('rose', 'nell')).toBeTruthy();
  for (const id of ['rose', 'nell'] as const) {
    for (let i = life.memories(id).length; i < 36; i++) life.remember(id, 'Notebook ' + i);
    const notes = life.memories(id).filter(row => row.kind === 'note');
    expect(notes).toHaveLength(35);
    expect(life.recordMilestone(id, first)).toBe(true);
    expect(life.recordMilestone(id, second)).toBe(false);
    expect(life.recordMilestone(id, second, first)).toBe(true);
    expect(life.memories(id)).toEqual([{ id: expect.any(String), kind: 'private', text: second }, ...notes]);
  }
});
