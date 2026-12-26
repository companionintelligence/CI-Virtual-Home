import { BLADE, drawBladesPlain, FINE, MASS, type BladeInput, type BladeLevel } from './blades';
import { code } from './blades.generated';
import { instance, put, type Room } from './load';

interface Kernel extends Room {
  release(at: number): void;
  start(blades: number, quads: number, outlines: number, simple: boolean, few: number, widen: number, many: number, grow: number, to: number): void;
  draw(from: number, to: number): number;
}

/** Blades drawn by one call. An engine swaps in its better code between calls, never within one. */
const SOME = 1024;
/** The kernel and the plant in it. A home's plants all grow in one go; after that the memory goes back. */
let held: { kernel: Kernel; blades: Float32Array | null; at: readonly number[]; free: number } | null = null;

/** Quads the blades would take at a level if all of them were drawn: ordinary ones, and those that are one of very many. */
export function quadsOf({ blades, count, outlines }: BladeInput, simple: boolean): { few: number; many: number } {
  let few = 0, many = 0;
  for (let b = 0; b < count * BLADE; b += BLADE) {
    const what = blades[b + 31]!, quads = simple && (what & FINE) !== 0 ? 0 : outlines[blades[b + (simple ? 29 : 28)]! * 3 + 1]!;
    if ((what & MASS) !== 0) many += quads; else few += quads;
  }
  return { few, many };
}

function fast(input: BladeInput, level: BladeLevel): Uint32Array<ArrayBuffer> | null {
  if (!held) {
    const kernel = instance<Kernel>(code);
    if (!kernel) return null;
    held = { kernel, blades: null, at: [], free: 0 };
    queueMicrotask(() => { held = null; });
  }
  try {
    const { kernel } = held, { blades, count, quads, outlines } = input, { few, many } = quadsOf(input, level.simple);
    if (held.blades !== blades) {
      kernel.release(0);
      held.at = [put(kernel, blades.subarray(0, count * BLADE)), put(kernel, quads), put(kernel, outlines)];
      held.free = kernel.reserve(0); held.blades = blades;
    }
    kernel.release(held.free);
    const to = kernel.reserve((few + many) * 64);
    kernel.start(held.at[0]!, held.at[1]!, held.at[2]!, level.simple, level.few, level.widen, level.many, level.grow, to);
    let end = to;
    for (let i = 0; i < count; i += SOME) end = kernel.draw(i, Math.min(count, i + SOME));
    return new Uint32Array(kernel.memory.buffer.slice(to, end) as ArrayBuffer);
  } catch {
    // Out of memory: the plain version needs less at once.
    held = null;
    return null;
  }
}

/** Draws a plant's blades as packed quads. */
export const drawBlades = (input: BladeInput, level: BladeLevel): Uint32Array<ArrayBuffer> => fast(input, level) ?? drawBladesPlain(input, level);
