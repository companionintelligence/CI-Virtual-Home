import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveFeatures } from '../src/core/features';
import { drawn, FIRST_PICTURE, pictureLayer, pictureTexels, surfaceTexels } from '../src/scene/foliage/detail';
import { grown, growModel, keyOf, type PlantModel, type Seed } from '../src/scene/foliage/models';
import { Nursery, type Crop, type Needs } from '../src/scene/foliage/nursery';
import { needsOf } from '../src/scene/FoliageImpostorSystem';
import { planHouse, type Sown } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';

const TIERS = [resolveFeatures(0, { presenting: false, mobile: true }), resolveFeatures(2, { presenting: false, mobile: false })];
const homeOf = (id: string): HouseSpec => JSON.parse(readFileSync(join(import.meta.dirname, `../public/homes/${id}.json`), 'utf8')) as HouseSpec;
const listsOf = ({ levels, shade }: PlantModel): Uint32Array[] => [...levels, ...(shade ? [shade] : [])].map((level) => level.words);

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); grown.clear(); drawn.clear(); });

describe('needs', () => {
  it.each(['aurora', 'city-one-bed', 'palms'])('are known for %s before the rest is planned', (id) => {
    const early: Sown[] = [], plan = planHouse(homeOf(id), {}, (sown) => { early.push(structuredClone(sown)); });
    expect(early).toHaveLength(1);
    const { seed, plants, grass } = early[0]!;
    expect(seed).toBe(plan.seed);
    expect(plants.length).toBeGreaterThan(plan.plants.length * 0.5);
    expect(plan.plants.slice(0, plants.length)).toEqual(plants);
    expect(plan.grass.slice(0, grass.length)).toEqual(grass);
    for (const features of TIERS) {
      const first = needsOf(early[0]!, features).seeds.map(keyOf), all = needsOf(plan, features).seeds.map(keyOf);
      expect(new Set(all).size).toBe(all.length);
      expect(first.filter((key) => !all.includes(key))).toEqual([]);
    }
  });
});

describe('the worker', () => {
  /** Runs the worker's own code here, with models and pictures of its own. */
  const start = async (): Promise<{ crops: Crop[]; ask(needs: Needs): void; until(done: () => boolean): Promise<void> }> => {
    const crops: Crop[] = [], scope: { onmessage: ((event: { data: Needs }) => void) | null; postMessage(crop: Crop, transfer: ArrayBuffer[]): void } = { onmessage: null, postMessage: (crop, transfer) => { crops.push(structuredClone(crop, { transfer })); } };
    vi.stubGlobal('self', scope);
    vi.resetModules();
    await import('../src/scene/foliage/nursery.worker');
    return { crops, ask: (data) => { scope.onmessage!({ data }); }, until: async (done) => { while (!done()) await new Promise((next) => { setTimeout(next, 5); }); } };
  };
  it('makes what the page would make, and hands each thing over once', async () => {
    const { crops, ask, until } = await start(), seeds: Seed[] = [['lavender', 0, 0.5, 1], ['boxwood', 0, 0.5, 1], ['viburnum', 0, 0.5, 1]], keys = seeds.map(keyOf), models = (): string[] => crops.flatMap(({ model }) => (model ? [model.key] : []));
    expect(crops.map(({ texels }) => texels.map(([layer]) => layer))).toEqual([[0]]);
    expect(crops[0]!.texels[0]![1]).toEqual(surfaceTexels());
    ask({ seeds, pictures: ['tuft'] });
    ask({ seeds: seeds.slice(1), pictures: ['tuft'] });
    await until(() => models().length === 3 && crops.some(({ texels }) => texels.some(([layer]) => layer === pictureLayer('tuft', true))));
    expect(models().sort()).toEqual([...keys].sort());
    const layers = new Set<number>();
    for (const { texels, model } of crops) {
      for (const [layer, own] of texels) { expect(layers.has(layer)).toBe(false); layers.add(layer); if (layer >= FIRST_PICTURE) expect(own.some((v) => v !== own[0])).toBe(true); }
      if (!model) continue;
      const own = growModel(...seeds[keys.indexOf(model.key)]!);
      expect(listsOf(model.model)).toEqual(listsOf(own));
      expect(model.model.levels.map(({ spheres }) => spheres)).toEqual(own.levels.map(({ spheres }) => spheres));
      expect(model.model.pictures).toEqual(own.pictures);
      // Whoever has a model has its pictures too.
      for (const picture of own.pictures) for (const far of [false, true]) expect(layers.has(pictureLayer(picture, far))).toBe(true);
    }
    expect(crops.flatMap(({ texels }) => texels).find(([layer]) => layer === pictureLayer('tuft', false))![1]).toEqual(pictureTexels('tuft', false));
  });
});

describe('the page', () => {
  class Mute { static all: Mute[] = []; onmessage: ((event: { data: Crop }) => void) | null = null; onerror: ((event: Event) => void) | null = null; readonly asked: Needs[] = []; ended = false; constructor() { Mute.all.push(this); } postMessage(needs: Needs): void { this.asked.push(needs); } terminate(): void { this.ended = true; } }
  const seeds: Seed[] = [['lavender', 0, 0.5, 1], ['boxwood', 0, 0.5, 1]], needs: Needs = { seeds, pictures: [] }, crop = (seed: Seed): Crop => { const own = growModel(...seed); grown.clear(); return { texels: [], model: { key: keyOf(seed), model: own } }; }, surfaces = (): Crop => ({ texels: [[0, new Uint8Array(4)]] });
  const open = (): { nursery: Nursery; worker: Mute } => { Mute.all = []; vi.stubGlobal('Worker', Mute); const nursery = new Nursery(); nursery.warm(); return { nursery, worker: Mute.all[0]! }; };
  /** Whether it is ready after so many milliseconds. */
  const within = async (nursery: Nursery, ms: number): Promise<boolean> => { let done = false; void nursery.ready().then(() => { done = true; }); await vi.advanceTimersByTimeAsync(ms); return done; };

  it('waits for what comes, and finds it where it keeps its own', async () => {
    const crops = seeds.map(crop);
    vi.useFakeTimers();
    const { nursery, worker } = open();
    worker.onmessage!({ data: surfaces() });
    nursery.order(needs);
    expect(worker.asked).toEqual([needs]);
    let done = false;
    void nursery.ready().then(() => { done = true; });
    for (const data of crops) { await vi.advanceTimersByTimeAsync(250); expect(done).toBe(false); worker.onmessage!({ data }); }
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toBe(true);
    seeds.forEach((seed, i) => { expect(growModel(...seed)).toBe(crops[i]!.model!.model); });
    nursery.order(needs);
    expect(worker.asked).toHaveLength(1);
  });
  it('does not wait on and on for a worker that hardly gets anywhere', async () => {
    vi.useFakeTimers();
    const { nursery, worker } = open(), start = performance.now();
    worker.onmessage!({ data: surfaces() });
    nursery.order(needs);
    const slow = setInterval(() => { worker.onmessage!({ data: surfaces() }); }, 200), waited = nursery.ready().then(() => performance.now() - start);
    await vi.advanceTimersByTimeAsync(5000);
    clearInterval(slow);
    expect(await waited).toBeLessThanOrEqual(1500);
  });
  it('never waits for a worker that cannot start, has not begun, falls silent or breaks', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('Worker', class { constructor() { throw new Error('not allowed'); } });
    const none = new Nursery();
    none.warm(); none.order(needs);
    expect(await within(none, 0)).toBe(true);
    const { nursery, worker } = open();
    nursery.order(needs);
    expect(await within(nursery, 0)).toBe(true);
    worker.onmessage!({ data: surfaces() });
    expect(await within(nursery, 200)).toBe(false);
    expect(await within(nursery, 200)).toBe(false);
    expect(await within(nursery, 301)).toBe(true);
    let done = false;
    void nursery.ready().then(() => { done = true; });
    worker.onerror!(new Event('error'));
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toBe(true);
    expect(worker.ended).toBe(true);
    expect(await within(nursery, 0)).toBe(true);
  });
});
