import { CHART, GROUP, WORK, type BakeInput } from './bake';
import { code } from './bake.generated';
import { instance, put, type Room } from './load';

interface Kernel extends Room {
  prepare(width: number, height: number, work: number, charts: number, boxes: number, blocks: number, blockCount: number, rays: number, rayCount: number, reach: number, lamps: number, curves: number, most: number): number;
  bake(chart: number): void;
}

/** `bakePlain` in WebAssembly. Null where the engine cannot run it. */
export function bakeFast({ width, height, work, charts, boxes, blocks, rays, reach, lamps, curves }: BakeInput): Uint8Array<ArrayBuffer> | null {
  const kernel = instance<Kernel>(code);
  if (!kernel) return null;
  try {
    let most = 0;
    for (let c = 0; c < work.length; c += WORK) most = Math.max(most, (work[c + 2]! + 3 & ~3) * work[c + 3]!);
    const atlas = kernel.prepare(width, height, put(kernel, work), put(kernel, charts), put(kernel, boxes), put(kernel, blocks), blocks.length / GROUP * 4, put(kernel, rays), rays.length / 3, reach, put(kernel, lamps), put(kernel, curves), most);
    for (let c = 0; c * CHART < charts.length; c++) kernel.bake(c);
    return new Uint8Array(kernel.memory.buffer).slice(atlas, atlas + width * height * 2);
  } catch {
    // Out of memory: the plain version needs less at once.
    return null;
  }
}
