import { code } from './rays.generated';

/** What the kernel in rays.as.ts reads and writes, in the order in which it asks for it: lists, whole numbers, and others. */
const LISTS = [
  'nodes', 'packs', 'flags', 'loose', 'owner', 'places', 'paneNodes', 'panes', 'through', 'crownNodes', 'crowns', 'at', 'facing', 'marks', 'skin', 'texels', 'lamps', 'suns', 'curves', 'kinds',
  'ends', 'blind', 'stand', 'direct', 'light0', 'light1', 'out', 'noise', 'ways', 'keptRays', 'lastRays', 'windows', 'aims', 'closed',
] as const, NUMBERS = ['width', 'columns', 'rows', 'ground', 'crowned', 'open', 'sky', 'unseen', 'lampCount', 'windowCount', 'kept', 'last', 'around', 'up'] as const, MEASURES = ['x', 'z', 'step'] as const;
type List = (typeof LISTS)[number];
type Values = Float32Array | Int32Array | Uint32Array | Int16Array | Uint8Array;

/** Memory that all threads share, and where each list lies in it. */
export interface Hall { memory: WebAssembly.Memory; places: Partial<Record<List, number>>; table: number; scratch: number }
interface Kernel {
  distance: WebAssembly.Global; triangle: WebAssembly.Global; back: WebAssembly.Global;
  open(table: number, scratch: number): void; run(pass: number, from: number, to: number, turn: number): void;
  nearest(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, reach: number, salt: number): number;
  pass(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, reach: number, salt: number): number;
}

/** Bytes that the compiled code keeps for itself at the start, and that each thread works in. */
const FIRST = 1 << 16, SCRATCH = 1 << 12;
let compiled: WebAssembly.Module | null = null;

/** Lays out lists in new memory; a number instead of a list asks for that many bytes, all zero. */
export function layOut(lists: Partial<Record<List, Values | number>>, numbers: Partial<Record<(typeof NUMBERS)[number] | (typeof MEASURES)[number], number>> = {}, threads = 1): Hall {
  const names = LISTS.filter((name) => lists[name] !== undefined), long = (name: List): number => { const own = lists[name]!; return typeof own === 'number' ? own : own.byteLength; }, places: Hall['places'] = {};
  let end = FIRST;
  const take = (bytes: number): number => { const at = end; end = Math.ceil((end + bytes) / 64) * 64; return at; }, table = take((LISTS.length + NUMBERS.length + MEASURES.length) * 4), scratch = take(threads * SCRATCH);
  for (const name of names) places[name] = take(long(name));
  const pages = Math.ceil(end / 65536), memory = new WebAssembly.Memory({ initial: pages, maximum: pages, shared: true }), whole = new Int32Array(memory.buffer, table), parts = new Float32Array(memory.buffer, table);
  for (const name of names) { const own = lists[name]!; if (typeof own !== 'number') new Uint8Array(memory.buffer, places[name]).set(new Uint8Array(own.buffer, own.byteOffset, own.byteLength)); }
  LISTS.forEach((name, i) => { whole[i] = places[name] ?? 0; });
  NUMBERS.forEach((name, i) => { whole[LISTS.length + i] = numbers[name] ?? 0; });
  MEASURES.forEach((name, i) => { parts[LISTS.length + NUMBERS.length + i] = numbers[name] ?? 0; });
  return { memory, places, table, scratch };
}

/** The kernel for one thread. */
export function enter({ memory, table, scratch }: Hall, thread = 0): Kernel {
  compiled ??= new WebAssembly.Module(Buffer.from(code, 'base64'));
  const kernel = new WebAssembly.Instance(compiled, { env: { memory } }).exports as unknown as Kernel;
  kernel.open(table, scratch + thread * SCRATCH);
  return kernel;
}
