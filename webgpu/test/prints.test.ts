import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WebGPURenderer } from 'three/webgpu';
import { inAtlas, placePrints, printAt } from '../src/scene/prints/places';
import type { PaintJob } from '../src/scene/prints/worker';

const named = (n: number, name = 'landscape') => Array.from({ length: n }, (_, seed) => ({ name: `${name}-${seed}`, colors: ['#fff'], seed, aspect: 1 }));

describe('places in the print atlas', () => {
  const metres = [3, 0.5, 0.3, 0.6, 1.2, 0.2, 0.35, 0.7, 0.71, 0.1, 0.5, 2, 0], placed = placePrints(named(metres.length), metres);
  it('gives large pictures a layer each and small ones a share', () => { expect(placed.map((p) => p.span)).toEqual([1, 0.5, 0.25, 0.5, 1, 0.25, 0.25, 0.5, 0.5, 0.25, 0.5, 1, 0.25]); });
  it('keeps the order of the prints', () => { expect(placed.map((p) => p.seed)).toEqual(metres.map((_, i) => i)); });
  it('lets no two of them overlap', () => {
    for (const [i, a] of placed.entries()) for (const b of placed.slice(i + 1)) if (a.layer === b.layer) expect(a.x + a.span <= b.x || b.x + b.span <= a.x || a.y + a.span <= b.y || b.y + b.span <= a.y).toBe(true);
  });
  it('keeps each inside its layer and fills no more layers than it needs', () => {
    for (const p of placed) { expect(p.x + p.span).toBeLessThanOrEqual(1); expect(p.y + p.span).toBeLessThanOrEqual(1); }
    expect(1 + Math.max(...placed.map((p) => p.layer))).toBe(Math.ceil(placed.reduce((sum, p) => sum + p.span ** 2, 0)));
  });
  it('finds a picture again from any place in it', () => { for (const p of placed) for (const u of [0.002, 0.5, 0.998]) for (const v of [0.002, 0.998]) expect(printAt(placed, ...inAtlas(p, u, v))?.seed).toBe(p.seed); });
  it('keeps the Core sharp however small it is', () => { expect(placePrints(named(1, 'core'), [0.2])[0]!.span).toBe(0.5); });
});

describe('the workers that paint', () => {
  const renderer = { getMaxAnisotropy: () => 1 } as unknown as WebGPURenderer, prints = placePrints(named(3), [3, 3, 3]);
  type Told = (hand: { job: PaintJob; paints(index: number): void; fails(): void }) => void;
  /** Workers that do as they are told, and a page that has no part of its own for painting. */
  async function atlas(told: Told) {
    vi.useFakeTimers();
    vi.resetModules();
    vi.doMock('../src/scene/prints/paint', () => { throw new TypeError('Failed to fetch dynamically imported module'); });
    vi.stubGlobal('OffscreenCanvas', class {});
    vi.stubGlobal('navigator', { hardwareConcurrency: 2 });
    vi.stubGlobal('Worker', class {
      onmessage: ((event: { data: unknown }) => void) | null = null; onerror: ((event: Event) => void) | null = null;
      postMessage(job: PaintJob): void { queueMicrotask(() => { told({ job, paints: (index) => { this.onmessage?.({ data: { index, pixels: new Uint8ClampedArray(16 * 16 * 4).fill(index + 1) } }); }, fails: () => { this.onerror?.(new Event('error')); } }); }); }
      terminate(): void {}
    });
    const { createPrintAtlas } = await import('../src/scene/prints'), own = createPrintAtlas(prints, { size: 16, renderer, place: 'aurora' });
    return { own, texels: own.texture.image.data as Uint8Array };
  }
  afterEach(() => { vi.useRealTimers(); vi.doUnmock('../src/scene/prints/paint'); vi.unstubAllGlobals(); });

  it('are told whose pictures they are, and start again with what is missing when the line was gone', async () => {
    const jobs: PaintJob[] = [];
    const { own, texels } = await atlas(({ job, paints, fails }) => { jobs.push(job); if (jobs.length < 3) { if (jobs.length === 1) paints(0); fails(); } else for (const { index } of job.pictures) paints(index); });
    let ready = false;
    void own.ready.then(() => { ready = true; });
    await vi.advanceTimersByTimeAsync(3000);
    expect({ asked: jobs.map(({ place, pictures }) => [place, pictures.map((p) => p.index)]), ready }).toEqual({ asked: [['aurora', [0, 1, 2]]], ready: false });
    await vi.advanceTimersByTimeAsync(9000);
    expect(jobs.map(({ pictures }) => pictures.map((p) => p.index))).toEqual([[0, 1, 2], [1, 2], [1, 2]]);
    expect({ ready, painted: prints.map(({ layer }) => texels[layer * 16 * 16 * 4]) }).toEqual({ ready: true, painted: [1, 2, 3] });
    own.dispose();
  });
  it('are not started again for a home that has been left', async () => {
    let started = 0;
    const { own } = await atlas(({ fails }) => { started++; fails(); });
    await vi.advanceTimersByTimeAsync(100);
    own.dispose();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(started).toBe(1);
  });
});
