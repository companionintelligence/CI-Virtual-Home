import { afterEach, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { activity, presets, ResidentVoice } from '../src/harbour/voices';
import { VillageLife } from '../src/harbour/villageLife';

afterEach(() => vi.unstubAllGlobals());

function notebook() {
  const rows = new Map<string, string>();
  return {
    get length() { return rows.size; },
    key: (index: number) => Array.from(rows.keys())[index] ?? null,
    clear: () => rows.clear(),
    setItem: vi.fn((key: string, value: string) => { rows.set(key, value); }),
    getItem: (key: string) => rows.get(key) ?? null,
    removeItem: vi.fn((key: string) => { rows.delete(key); }),
  };
}

it('keeps six separate notebooks through visits, edits, deletion and a new day', () => {
  const storage = notebook(), time = Date.now();
  const a = new VillageLife(storage, time);
  for (const id of residents) {
    a.recordTurn(id, 'My boat is called Skiff-' + id, 'Noted.');
    a.remember(id, 'Skiff-' + id);
    a.recordTurn(id, 'What did I name it?', 'Skiff-' + id);
  }
  const b = new VillageLife(storage, time + 86400000);
  for (const id of residents) {
    const rows = b.memories(id);
    expect(rows.filter(r => r.kind === 'note').map(r => r.text)).toEqual(['Skiff-' + id]);
    b.correct(id, rows.find(r => r.kind === 'note')!.id, 'Second-' + id);
    expect(JSON.stringify(b.memories(id))).not.toContain('Skiff-');
  }
  const c = new VillageLife(storage, time + 86400000);
  for (const id of residents) {
    const note = c.memories(id).find(r => r.kind === 'note')!;
    expect(note.text).toBe('Second-' + id);
    c.forget(id, note.id);
  }
  const d = new VillageLife(storage, time + 86400000);
  for (const id of residents) expect(d.memories(id).some(r => r.kind === 'note')).toBe(false);
});

it('reports a failed save or erasure instead of claiming it persisted', () => {
  const storage = notebook();
  const life = new VillageLife(storage);
  storage.setItem.mockImplementationOnce(() => { throw Error('quota exceeded'); });
  life.remember('rose', 'A rose');
  expect(life.temporary).toBe(true);
  life.remember('liv', 'A shell');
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
