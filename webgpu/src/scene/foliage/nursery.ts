import type { Disposable } from '../../core/ResourceScope';
import { drawn, pictureLayer, type Picture } from './detail';
import { grown, keyOf, type PlantModel, type Seed } from './models';

/** What the plants of a home need: models, and pictures besides those that the models show. */
export interface Needs { seeds: readonly Seed[]; pictures: readonly Picture[] }
/** What a worker has finished: layers of the texture of details, and a model that shows no others than those and earlier ones. */
export interface Crop { texels: [layer: number, texels: Uint8Array][]; model?: { key: string; model: PlantModel } }

/** Milliseconds without anything new, and in all, after which the page goes on alone. */
const PATIENCE = 300, LIMIT = 1500;

/**
 * Grows plants and draws their pictures in a worker while their home is still being planned. The page finds them where it would have kept its own, and
 * makes itself what is missing there: all of it where workers are not allowed.
 */
export class Nursery implements Disposable {
  private worker: Worker | null = null;
  /** The worker has begun. */
  private awake = false;
  private needs: Needs = { seeds: [], pictures: [] };
  private news: (() => void) | null = null;

  /** Starts the worker, which draws what every home needs. */
  warm(): void {
    if (this.worker) return;
    try { this.worker = new Worker(new URL('./nursery.worker.ts', import.meta.url), { type: 'module', name: 'nursery' }); } catch { return; }
    this.worker.onmessage = ({ data }: MessageEvent<Crop>) => { this.take(data); };
    this.worker.onerror = (event) => { event.preventDefault(); this.dispose(); };
  }

  /** Has the worker make what is missing for a home. What was asked for before comes after it. */
  order(needs: Needs): void {
    this.needs = needs;
    if (this.worker && !this.complete) this.worker.postMessage({ seeds: needs.seeds.filter((seed) => !grown.has(keyOf(seed))), pictures: needs.pictures } satisfies Needs);
  }

  /** Resolves when all that was ordered last is there, and at once, or soon, when the page would not be slower on its own. */
  async ready(): Promise<void> {
    const end = performance.now() + LIMIT;
    for (let more = true; more && this.awake && !this.complete;) more = await new Promise<boolean>((resolve) => { const late = setTimeout(() => { resolve(false); }, Math.min(PATIENCE, end - performance.now())); this.news = () => { clearTimeout(late); resolve(true); }; });
  }

  dispose(): void { this.worker?.terminate(); this.worker = null; this.awake = false; this.news?.(); }

  private get complete(): boolean { const { seeds, pictures } = this.needs; return drawn.has(0) && seeds.every((seed) => grown.has(keyOf(seed))) && pictures.every((picture) => drawn.has(pictureLayer(picture, true))); }

  private take({ texels, model }: Crop): void {
    this.awake = true;
    for (const [layer, own] of texels) if (!drawn.has(layer)) drawn.set(layer, own);
    if (model && !grown.has(model.key)) grown.set(model.key, model.model);
    this.news?.();
  }
}
