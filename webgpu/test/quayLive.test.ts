import { afterEach, expect, it, vi } from 'vitest';
import { HarbourLife, residents } from '@opencompanion/harbour';
import { activity, presets, ResidentVoice } from '../src/harbour/voices';
import { quayStorage } from './quayStorage';
import { VillageLife } from '../src/harbour/villageLife';

afterEach(() => vi.unstubAllGlobals());

it('never opens, overwrites or removes legacy personal data, even when game progress is reset', async () => {
  const storage = quayStorage(), time = Date.UTC(2026, 9, 1, 12);
  const legacy = 'opencompanion.lantern-quay.life.v1';
  const game = 'lantern-quay:game:1';
  // Produce a valid notebook with the unmodified SDK, as an earlier build did.
  const old = new HarbourLife(storage, time);
  for (const id of residents) {
    old.remember(id, 'Skiff-' + id);
    old.recordTurn(id, 'What did I name it?', 'Skiff-' + id);
  }
  const before = storage.getItem(legacy);
  expect(before).toContain('Skiff-rose');
  storage.getItem.mockClear();
  storage.setItem.mockClear();

  const life = new VillageLife(storage, time);
  for (const id of residents) {
    life.remember(id, 'Shell-' + id);
    life.recordTurn(id, 'Where?', 'Shell-' + id);
    const answer = await life.chat(id, 'Can you see the Shell-' + id + '?', { hour: 8 });
    expect(answer.text).not.toContain('Skiff-');
    expect(life.recordMilestone(id, 'We checked the film.')).toBe(true);
  }
  const later = new VillageLife(storage, time + 86400000);
  for (const id of residents) {
    const rows = later.memories(id);
    expect(rows.some(row => row.kind === 'note' || row.kind === 'conversation')).toBe(false);
    expect(rows.some(row => row.kind === 'private' && row.text === 'We checked the film.')).toBe(true);
  }
  later.reset();
  expect(storage.getItem.mock.calls.every(([key]) => key === game)).toBe(true);
  for (const [key, text] of storage.setItem.mock.calls) {
    expect(key).toBe(game);
    expect(text).not.toMatch(/Skiff-|Shell-/);
  }
  expect(storage.removeItem.mock.calls).toEqual([[game]]);
  expect(storage.getItem(legacy)).toBe(before);
});

it('reports a failed save or erasure instead of claiming it persisted', () => {
  const storage = quayStorage();
  const life = new VillageLife(storage);
  storage.setItem.mockImplementationOnce(() => { throw Error('quota exceeded'); });
  life.recordMilestone('rose', 'Checked the reel.');
  expect(life.temporary).toBe(true);
  life.recordMilestone('liv', 'Set up the microphone.');
  expect(life.temporary).toBe(false);
  storage.removeItem.mockImplementationOnce(() => { throw Error('blocked'); });
  life.reset();
  expect(life.temporary).toBe(true);
  expect(new VillageLife(null).temporary).toBe(true);
});

it('matches the six named voices and closes the mouth during silence', () => {
  expect(new Set(residents.map(id => presets[id])).size).toBe(residents.length);
  const samples = new Float32Array(3 * 960);
  samples.fill(.55, 960, 1920);
  expect(activity(samples, 24000)).toEqual('090');
});

it.each([false, true])('plays all six voices and cancels queued speech (without static abort helpers: %s)', async legacy => {
  if (legacy) vi.stubGlobal('AbortSignal', class {});
  const start = vi.fn(), stop = vi.fn(), close = vi.fn(), dispose = vi.fn();
  vi.stubGlobal('AudioContext', class {
    state = 'running';
    close = async () => { close(); };
    createBuffer = () => ({ getChannelData: () => new Float32Array(960), duration: .04 });
    createBufferSource = () => ({ start, stop, connect: vi.fn(), disconnect: vi.fn() });
  });
  const synth = vi.fn(async () => new Float32Array(960).fill(.22));
  const load = vi.fn(async () => ({ synth, dispose, sampleRate: 24000 }));
  const pose = vi.fn();
  const voice = new ResidentVoice(vi.fn(), pose, vi.fn(), load);
  expect(load).not.toHaveBeenCalled();
  voice.enable();
  const first = voice.speak('rose','Do not play this.');
  voice.stop();
  await first;
  expect(synth).not.toHaveBeenCalled();
  for (const id of residents) {
    await voice.speak(id, 'Hello.');
    expect(synth).toHaveBeenLastCalledWith('Hello.', expect.objectContaining({ voice: presets[id] }));
    expect(pose).toHaveBeenLastCalledWith(id, 'Hello.', .04, '9');
  }
  voice.dispose();
  await Promise.resolve();
  expect(start).toHaveBeenCalledTimes(6);
  expect(stop).toHaveBeenCalledTimes(6);
  expect(load).toHaveBeenCalledOnce();
  expect(close).toHaveBeenCalledOnce();
  expect(dispose).toHaveBeenCalledOnce();
});

it('preserves captions without sending text to a network system voice', async () => {
  const speak = vi.fn(), status = vi.fn();
  vi.stubGlobal('speechSynthesis', { getVoices: () => [{lang:'en-US',localService:false}], speak });
  vi.stubGlobal('AudioContext', undefined);
  const voice = new ResidentVoice(status, vi.fn(), vi.fn());
  voice.enable();
  await voice.speak('hugo','Private line.');
  expect(speak).not.toHaveBeenCalled();
  expect(status).toHaveBeenLastCalledWith('Audio unavailable · Captions only');
});
