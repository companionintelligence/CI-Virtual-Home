import { readFileSync } from 'node:fs';
import { HANDOFF_SECONDS, HarbourLife, residents, type Place } from '@opencompanion/harbour';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Group, Vector3 } from 'three/webgpu';
import { afterEach, expect, it, vi } from 'vitest';
import type { HomeSession } from '../src/app/HomeSession';
import { Residents } from '../src/harbour/Residents';
import { planFor, progress } from '../src/harbour/plans';
import { blankCheckpoint, QuayStorage } from '../src/harbour/checkpoint';
import { view, type District } from '../src/harbour/layout';
import { waterfront } from '../src/harbour/waterfront';
import { Site } from '../src/navigation/Site';
import { EYE } from '../src/navigation/visitor';
import { createGround } from '../src/scene/terrain';

// Node has no image decoder. Keep the actual mesh, skeleton, clip banks and hand
// contacts. Only replace network access and the GLB materials used for rendering.
function localCast() {
  const bytes = (path: string) => {
    if (!/^\.\/opencompanion\/[\w.-]+\.glb$/.test(path)) throw new Error('Unexpected asset ' + path);
    return Uint8Array.from(readFileSync(new URL('../public/' + path, import.meta.url))).buffer;
  };
  // Rose's outfit references an external buffer relative to its own URL.
  vi.stubGlobal('fetch', async (url: string | Request) => {
    const data = bytes(typeof url === 'string' ? url : '.' + new URL(url.url).pathname);
    return { status: 200, ok: true, arrayBuffer: async () => data };
  });
  vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockImplementation(function (this: GLTFLoader, url) {
    const loader = new GLTFLoader().setMeshoptDecoder(this.meshoptDecoder!);
    loader.register((parser) => ({
      name: 'headless',
      beforeRoot: () => {
        parser.json.materials = parser.json.materials?.map(() => ({}));
        return null;
      },
    }));
    return loader.parseAsync(bytes(url), 'https://harbour.test/opencompanion/');
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each(['village', 'city'] as const)('plays and remembers the five exchanges on the %s waterfront', async (mode: District) => {
  localCast();
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
  const plan = waterfront(mode, 2), site = new Site(plan, createGround(plan.ground));
  site.ways.prepare();
  const viewer = new Vector3(), unpick = vi.fn(), report = vi.fn();
  const session = { hour: 10, nav: { site, viewer, onPick: () => unpick } } as unknown as HomeSession;
  const room = new Group(), actors = new Residents(session, room, vi.fn(), vi.fn(), report);
  const visit = (place: Place) => {
    const [x, y, z] = view(place);
    viewer.set(x, y + EYE, z);
  };
  function until(condition: () => boolean, label: string) {
    for (let i = 0; i < 360 && !condition(); i++) actors.update(0.25);
    expect(condition(), label).toBe(true);
  }
  try {
    await vi.waitFor(() => expect(actors.ready).toBe(residents.length), { timeout: 10000 });
    expect(actors.missing).toEqual([]);
    const route = ['studio', 'yard', 'screen', 'shop', 'yard'] as const;
    const answer = mode === 'village' ? 0 : 1;
    for (const [step, place] of route.entries()) {
      const story = actors.life.story();
      expect(story).toMatchObject({ step, place });
      expect(story.choices).toHaveLength(2);
      if (step === 3) expect(story.bond).toBe(answer ? 'Fierce rivals' : 'Close friends');
      visit('home');
      actors.start();
      expect(actors.exchange).toBeUndefined();

      visit(place);
      actors.start();
      const task = actors.exchange!;
      expect(task.pair).toEqual(step === 4 ? ['liv', 'nadia'] : ['rose', 'liv']);
      actors.update(0.05);
      expect(task.pair.some(id => !!actors.people.get(id)!.walk), place).toBe(true);
      expect(task.seconds).toBe(0);
      expect(actors.choose(answer)).toBe('');
      until(() => task.seconds > 0, 'Both actors reach ' + place);
      expect(task.pair.every(id => !actors.people.get(id)!.walk)).toBe(true);

      const paused = task.seconds;
      visit('home');
      actors.update(HANDOFF_SECONDS);
      expect(task.seconds).toBe(paused);
      expect(actors.completed).toBe(false);
      visit(place);
      const phases = new Set<string>();
      for (let t = paused + 0.25; t < HANDOFF_SECONDS; t += 0.25) {
        phases.add(task.phase);
        actors.update(0.25);
      }
      expect([...phases]).toEqual(['open', 'lift', 'pass', 'pair', 'place', 'close']);
      expect(actors.completed).toBe(false);
      expect(actors.choose(answer)).toBe('');
      actors.update(0.25);
      expect(task.seconds).toBe(HANDOFF_SECONDS);
      expect(actors.completed).toBe(true);
      visit('home');
      expect(actors.choose(answer)).toBe('');
      visit(place);
      expect(actors.choose(answer)).not.toBe('');
      expect(actors.choose(answer)).toBe('');
      expect(actors.life.story().step).toBe(step + 1);
      expect(new HarbourLife().story()).toEqual(actors.life.story());

      if (step === 0) {
        const hugo = actors.people.get('hugo')!;
        expect(hugo.place).toBe('home');
        actors.invite('rose', 'hugo');
        actors.update(0.25);
        expect(hugo.walk).toBeDefined();
        const news = () => actors.life.memories('hugo').find(m => m.kind === 'gossip' && m.from === 'rose');
        expect(news()).toBeUndefined();
        until(() => !!news(), 'Rose tells Hugo about the shoot after he walks to the studio');
        expect(hugo.walk).toBeUndefined();
        expect(hugo.place).toBe('studio');
        expect(news()?.text).toContain(answer ? 'paper sleeves' : 'coat sleeves');
        expect(report).toHaveBeenCalledWith('rose', expect.stringContaining('Hugo, '));
        expect(new HarbourLife().memories('hugo')).toContainEqual(news());
      }
    }
    expect(actors.life.story()).toMatchObject({ choices: [], title: answer ? 'The late bulletin' : 'The bell on time' });
    actors.start();
    expect(actors.exchange).toBeUndefined();
    actors.life.restartStory();
    expect(new HarbourLife().story()).toMatchObject({ step: 0, place: 'studio' });
    expect(actors.life.memories('liv').filter(m => m.kind === 'choice')).toHaveLength(5);
    visit('studio');
    actors.start();
    expect(actors.exchange?.pair).toEqual(['rose', 'liv']);
  } finally {
    actors.dispose();
  }
  expect(unpick).toHaveBeenCalledOnce();
  expect(room.children).toHaveLength(0);
}, 60000);

it.each(['village', 'city'] as const)('walks six pairs to the bench and earns progress only after the handoff in %s', async mode => {
  localCast();
  const storage = new QuayStorage(blankCheckpoint(), () => {});
  const plan = waterfront(mode, 2), site = new Site(plan, createGround(plan.ground));
  site.ways.prepare();
  const viewer = new Vector3(), room = new Group();
  const session = { hour: 10, nav: { site, viewer, onPick: () => vi.fn() } } as unknown as HomeSession;
  const actors = new Residents(session, room, vi.fn(), vi.fn(), vi.fn(), storage);
  const tick = () => actors.update(0.1);
  try {
    await vi.waitFor(() => expect(actors.ready).toBe(6), { timeout: 10000 });
    // Rose initiates the morning meeting without a visitor nearby.
    for (let i = 0; i < 85; i++) tick();
    expect(actors.work?.plan.id).toBe('rose');
    const old = actors.work!;
    actors.update(0.1, false);
    expect(actors.work).toBeUndefined();
    expect(progress(actors.life, old.plan.id)).toBe(0);
    for (const id of residents) {
      const task = actors.arrange(id)!;
      const phases = new Set<string>();
      const { place, partner } = task.plan;
      expect(task.pair).toEqual([id, partner]);
      const [x, y, z] = view(place);
      viewer.set(x, y + EYE, z);
      let held = false;
      for (let frame = 0; actors.work && frame < 1200; frame++) {
        tick();
        phases.add(task.phase);
        if (task.phase === 'pass') {
          held = task.bench.root.getObjectByName('exchange-object')!.children.some(c => c.visible && c.userData.planHost === id);
          expect(progress(actors.life, id)).toBe(0);
          expect(task.pair.every(who => !actors.people.get(who)!.walk)).toBe(true);
        }
      }
      expect([...phases], id).toEqual(['Meeting', 'open', 'lift', 'pass', 'pair', 'place', 'close']);
      expect(held, id).toBe(true);
      expect(task.seconds).toBe(HANDOFF_SECONDS);
      expect(progress(actors.life, id)).toBe(1);
      expect(actors.life.story().step).toBe(0);
    }
    const saved = storage.snapshot();
    actors.arrange('rose');
    actors.resume(new QuayStorage(blankCheckpoint(), () => {}));
    expect(actors.work).toBeUndefined();
    expect(actors.result).toBeUndefined();
    expect(progress(actors.life, 'rose')).toBe(0);
    actors.resume(new QuayStorage(saved, () => {}));
    for (const id of residents) expect(planFor(actors.life, id).count).toBe(1);
  } finally {
    actors.dispose();
  }
  expect(room.children).toHaveLength(0);
}, 60000);
