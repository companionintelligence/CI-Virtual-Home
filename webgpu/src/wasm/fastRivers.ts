import { instance, type Room } from './load';
import { flowPlain, type Grid, type Steps, type Tell } from './rivers';
import { code } from './rivers.generated';

interface Kernel extends Room {
  anew(salt: number, seed: number): void;
  open(n: number, most: number): void;
  /** Where one of its lists lies, by its place in `LISTS`. */
  list(k: number): number;
  ready(): void;
  lay(row: number): void;
  start(): void;
  look(): void;
  wear(): void;
  creep(): void;
  keep(): number;
}
const LISTS = ['at', 'wide', 'cells', 'h', 'held', 'rises', 'steep', 'soft'] as const;

/** The same in WebAssembly. An engine swaps in its better code between two calls: hence one for each row and round. */
function fast(steps: Steps, seed: number, tell: Tell): Float32Array | null {
  const kernel = instance<Kernel>(code);
  if (!kernel) return null;
  try {
    const most = Math.max(...steps.map(([n]) => n));
    let last = new Float32Array(0), before = 0;
    // The salt is that of `PlaneNoise`.
    kernel.anew(Math.imul(seed + 1, 1274126177), seed >>> 0);
    for (const [n, rounds, creeps] of steps) {
      kernel.open(n, most);
      const { buffer } = kernel.memory, lists = LISTS.map((name, k) => [name, name === 'held' ? new Uint8Array(buffer, kernel.list(k), n * n) : new Float64Array(buffer, kernel.list(k), k < 3 ? n : n * n)] as const);
      tell({ n, ...Object.fromEntries(lists) } as Grid, before);
      kernel.ready();
      for (let j = 0; j < n; j++) kernel.lay(j);
      kernel.start();
      for (let round = 0; round < rounds; round++) { if (round > 0) kernel.look(); kernel.wear(); }
      for (let k = 0; k < creeps; k++) kernel.creep();
      const at = kernel.keep();
      if (n === most) last = new Float32Array(kernel.memory.buffer, at, n * n).slice();
      before = n;
    }
    return last;
  } catch {
    // Out of memory: the plain version needs less at once.
    return null;
  }
}

/** Lets water shape a land on one grid after another, the last of them the finest, and returns the heights of that. */
export const runWater = (steps: Steps, seed: number, tell: Tell): Float32Array => fast(steps, seed, tell) ?? flowPlain(steps, seed, tell);
