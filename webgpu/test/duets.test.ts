import { afterEach, describe, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { Duet, Encounters } from '../src/harbour/duets';
import { personas } from '../src/harbour/personas';
import tracks from '../src/harbour/voiceLevels.json';

afterEach(() => vi.unstubAllGlobals());

const key = 'lantern-quay:encounters:1';

function storage(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(key, initial);
  const local = {
    getItem: vi.fn((name: string) => data.get(name) ?? null),
    setItem: vi.fn((name: string, value: string) => { data.set(name, value); }),
    removeItem: vi.fn((name: string) => { data.delete(name); }),
  };
  vi.stubGlobal('localStorage', local);
  return local;
}

describe('private encounters', () => {
  it('restores only known hosts and numeric branch IDs and drops unrelated content on write', () => {
    const local = storage('{"rose":0,"nell":1,"liv":false,"nadia":"0","hugo":-1,"felix":2,"visitor":1,"note":"private"}');
    const visits = new Encounters();
    expect(visits.count).toBe(2);
    expect(visits.last('rose')).toBe(personas.rose.choices[0]);
    expect(visits.last('nell')).toBe(personas.nell.choices[1]);
    expect(visits.last('liv')).toBeUndefined();
    visits.choose('rose', 1);
    expect(visits.count).toBe(2);
    expect(JSON.parse(local.getItem(key)!)).toEqual({ rose: 1, nell: 1 });
    expect(new Encounters().last('rose')).toBe(personas.rose.choices[1]);
  });

  it('recovers after malformed JSON without writing until the visitor chooses', () => {
    const local = storage('{"rose":0,');
    const visits = new Encounters();
    expect(visits.saved).toBe(false);
    expect(visits.count).toBe(0);
    expect(local.setItem).not.toHaveBeenCalled();
    visits.choose('liv', 1);
    expect(visits.saved).toBe(true);
    expect(new Encounters().last('liv')).toBe(personas.liv.choices[1]);
  });

  it('keeps decisions usable in memory when browser storage is blocked', () => {
    const denied = () => { throw new Error('storage disabled'); };
    vi.stubGlobal('localStorage', { getItem: denied, setItem: denied, removeItem: denied });
    const visits = new Encounters();
    expect(visits.saved).toBe(false);
    visits.choose('felix', 0);
    expect(visits.last('felix')).toBe(personas.felix.choices[0]);
    expect(visits.saved).toBe(false);
    visits.forget();
    expect(visits.count).toBe(0);
    expect(visits.saved).toBe(false);
  });

  it('forgets one host or all hosts without touching other records', () => {
    const local = storage('{"liv":0,"nell":1}');
    local.setItem('other', 'untouched');
    const visits = new Encounters();
    visits.forget('nell');
    expect(new Encounters().last('nell')).toBeUndefined();
    expect(new Encounters().last('liv')).toBe(personas.liv.choices[0]);
    visits.forget('liv');
    expect(local.getItem(key)).toBeNull();
    visits.choose('hugo', 0);
    visits.choose('nadia', 1);
    visits.forget();
    expect(local.getItem(key)).toBeNull();
    expect(local.getItem('other')).toBe('untouched');
  });

  it('reports an unsuccessful removal until storage is writable again', () => {
    const local = storage('{"rose":1}');
    const visits = new Encounters();
    local.removeItem.mockImplementationOnce(() => { throw new Error('blocked'); });
    visits.forget('rose');
    expect(visits.saved).toBe(false);
    expect(new Encounters().last('rose')).toBe(personas.rose.choices[1]);
    visits.forget();
    expect(visits.saved).toBe(true);
    expect(new Encounters().count).toBe(0);
  });
});

describe('duet progression', () => {
  it.each(residents)('takes both branches with %s as host and saves only the final choice', host => {
    const local = storage();
    const visits = new Encounters(), pair = personas[host];
    for (const ending of [0, 1] as const) {
      const scene = new Duet(host);
      expect(scene.activity).toBe(tracks[`${host}-aside`]);
      expect(scene.speaker).toBe(host);
      expect(scene.words).toBe(pair.aside);
      expect(scene.decide('1', visits)).toBe(false);
      expect(scene.next()).toBe(true);
      expect(scene.next()).toBe(false);
      expect(scene.speaker).toBe(pair.confidant);
      expect(scene.activity).toBe(tracks[`${host}-reply`]);
      expect(scene.words).toBe(pair.reply);
      for (const invalid of ['', ' 0', '01', '-1', '2']) expect(scene.decide(invalid, visits)).toBe(false);
      expect(scene.stage).toBe('reply');
      expect(scene.decide(String(ending), visits)).toBe(true);
      expect(scene.speaker).toBe(host);
      expect(scene.words).toBe(pair.outcomes[ending]);
      expect(scene.activity).toBe(tracks[`${host}-${ending}`]);
      expect(scene.decide('0', visits)).toBe(false);
      expect(scene.next()).toBe(false);
      expect(visits.last(host)).toBe(pair.choices[ending]);
    }
    expect(local.setItem).toHaveBeenCalledTimes(2);
    expect(new Encounters().count).toBe(1);
  });
});

function player() {
  class Clip {
    src = '';
    duration = 4.5;
    currentTime = 0.25;
    onplaying: (() => void) | null = null;
    onended: (() => void) | null = null;
    onerror: (() => void) | null = null;
    play = vi.fn(() => Promise.resolve());
    pause = vi.fn();
  }
  const clip = new Clip();
  const create = vi.fn(function Audio() { return clip; });
  vi.stubGlobal('Audio', create);
  const scene = new Duet('rose');
  const start = vi.fn(), ended = vi.fn(), unavailable = vi.fn();
  const play = () => scene.play(start, ended, unavailable);
  return { scene, clip, create, start, ended, unavailable, play };
}

describe('duet playback', () => {
  it('uses one element, the host’s clip names and the remaining playback time', () => {
    storage();
    const { scene, clip, create, start, ended, play } = player();
    play();
    expect(clip.src).toBe('./quay/rose-aside.m4a');
    clip.duration = NaN;
    clip.onplaying!();
    expect(start).not.toHaveBeenCalled();
    clip.duration = 4.5;
    clip.onplaying!();
    expect(start).toHaveBeenCalledWith(4.25);
    clip.onended!();
    expect(ended).toHaveBeenCalledOnce();
    scene.next();
    play();
    expect(clip.src).toBe('./quay/rose-reply.m4a');
    scene.decide('0', new Encounters());
    play();
    expect(clip.src).toBe('./quay/rose-0.m4a');
    expect(create).toHaveBeenCalledOnce();
  });

  it('ignores stale events and late play rejections after switching lines or leaving', async () => {
    const { scene, clip, start, ended, unavailable, play } = player();
    clip.play.mockRejectedValueOnce(new Error('interrupted'));
    play();
    const stale = [clip.onplaying!, clip.onended!, clip.onerror!];
    scene.next();
    play();
    for (const callback of stale) callback();
    await Promise.resolve();
    expect(start).not.toHaveBeenCalled();
    clip.onplaying!();
    expect(start).toHaveBeenCalledOnce();
    const leaving = [clip.onplaying!, clip.onended!, clip.onerror!];
    scene.stop();
    for (const callback of leaving) callback();
    expect(clip.pause).toHaveBeenCalled();
    expect([clip.onplaying, clip.onended, clip.onerror]).toEqual([null, null, null]);
    expect(start).toHaveBeenCalledOnce();
    expect(ended).not.toHaveBeenCalled();
    expect(unavailable).not.toHaveBeenCalled();
  });

  it('keeps captions and choices usable while muted without allocating a player', () => {
    storage();
    const { scene, clip, create, start, ended, unavailable, play } = player();
    scene.muted = true;
    play();
    scene.next();
    play();
    expect(scene.words).toBe(personas.rose.reply);
    expect(scene.decide('1', new Encounters())).toBe(true);
    play();
    expect(scene.words).toBe(personas.rose.outcomes[1]);
    expect(create).not.toHaveBeenCalled();
    expect(start).not.toHaveBeenCalled();
    expect(ended).not.toHaveBeenCalled();
    expect(unavailable).not.toHaveBeenCalled();
    scene.muted = false;
    play();
    expect(clip.src).toBe('./quay/rose-1.m4a');
    scene.muted = true;
    play();
    expect(clip.pause).toHaveBeenCalledOnce();
    expect(clip.play).toHaveBeenCalledOnce();
  });

  it('allows manual advance on devices without Audio', () => {
    const { scene, play, unavailable } = player();
    vi.stubGlobal('Audio', undefined);
    play();
    expect(unavailable).toHaveBeenCalledOnce();
    expect(scene.next()).toBe(true);
    expect(scene.words).toBe(personas.rose.reply);
  });

  it.each([false, true])('reports a rejection once even with a simultaneous error event (%s)', async broken => {
    const { scene, clip, ended, start, unavailable, play } = player();
    clip.play.mockRejectedValueOnce(new Error('play blocked'));
    play();
    if (broken) clip.onerror!();
    await Promise.resolve();
    expect(unavailable).toHaveBeenCalledOnce();
    expect(clip.pause).toHaveBeenCalledOnce();
    expect(ended).not.toHaveBeenCalled();
    expect(scene.stage).toBe('aside');
    play();
    clip.onplaying!();
    expect(start).toHaveBeenCalledOnce();
  });
});
