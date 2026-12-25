import type { LightHeader } from '../light/file';
import type { Layout } from '../light/layout';
import { DAY, DECK, FIRE, LAMPS, mark, SUN, WAYS, type Lights, type Mixer, type Unpacked } from '../light/mixer';
import { code } from './light.generated';
import { instance, put, type Room } from './load';

interface Kernel extends Room {
  release(at: number): void;
  open(bytes: number, length: number, texels: number, vertices: number, charts: number, howMany: number, columns: number, rows: number, ends: number, near: number, pull: number, size: number, turned: number): void;
  plane(fine: number, sizes: number): number;
  mark(): number;
  colored(grays: number, warms: number, pinks: number, count: number, least: number, to: number): void;
  lone(grays: number, count: number, least: number, to: number): void;
  paired(a: number, b: number, count: number, to: number): void;
  mix(blend: number, count: number, leaning: number, days: number, lamps: number, fires: number, decks: number, suns: number, ways: number, to: number, bent: number): void;
  laid(charts: number, howMany: number, width: number, from: number, bent: number, map: number, ways: number): void;
  shared(points: number, count: number, from: number, to: number): void;
}

/** `readPlanesPlain` in WebAssembly. Null where the engine has none. */
export function readPlanesFast(bytes: Uint8Array, { texels, vertices, charts, ends, near, pull, size, turned }: Layout, { grid: { columns, rows }, planes, mark }: LightHeader): Unpacked['planes'] | null {
  const kernel = instance<Kernel>(code);
  if (!kernel) return null;
  try {
    kernel.open(put(kernel, bytes), bytes.length, texels, vertices, put(kernel, charts), charts.length / 4, columns, rows, put(kernel, ends), put(kernel, near), put(kernel, pull), put(kernel, size), put(kernel, turned));
    const out: Unpacked['planes'] = [], free = kernel.reserve(0);
    for (const { charts: fine, mesh } of planes) {
      kernel.release(free);
      const at = kernel.plane(put(kernel, Int32Array.from(fine)), mesh.length > 0 ? put(kernel, Int32Array.from(mesh)) : 0), count = mesh.length > 0 ? texels + vertices + columns * rows : texels;
      if (kernel.mark() !== mark) break;
      out.push(new Int16Array(kernel.memory.buffer.slice(at, at + count * 2) as ArrayBuffer));
    }
    return out;
  } catch {
    // Out of memory: the plain version needs less at once.
    return null;
  }
}

/** `plainMixer` in WebAssembly, whose memory holds the light for as long as the mixer is kept. Null where the engine has none. */
export function mixerFast({ header: { dark }, layout: { texels, vertices, charts, points }, planes, lamplit }: Unpacked, lights: Lights): Mixer | null {
  const kernel = instance<Kernel>(code);
  if (!kernel) return null;
  try {
    const count = planes[0]!.length, row = count + 3 & ~3, long = texels + 7 & ~7, { width, map, bent, ground } = lights;
    const days = kernel.reserve(row * 12), lamps = kernel.reserve(row * 12), fires = kernel.reserve(row * 2), decks = put(kernel, planes[DECK]!), suns = kernel.reserve(row * 16), ways = kernel.reserve(long * 12), list = put(kernel, charts), owns = points.map((own) => put(kernel, own));
    const free = kernel.reserve(0), from = (...some: number[]): number[] => { kernel.release(free); return some.map((k) => put(kernel, planes[k]!)); };
    { const [gray, warm, pink] = from(DAY, DAY + 1, DAY + 2); kernel.colored(gray!, warm!, pink!, count, dark[0], days); }
    { const [gray, warm, pink] = from(LAMPS, LAMPS + 1, LAMPS + 2); kernel.colored(gray!, warm!, pink!, count, dark[1], lamps); }
    kernel.lone(from(FIRE)[0]!, count, dark[2], fires);
    for (let k = 0; k < 4; k++) { const [a, b] = from(SUN + k * 2, SUN + 1 + k * 2); kernel.paired(a!, b!, count, suns + k * row * 4); }
    kernel.release(free);
    const blend = kernel.reserve(80), mixed = kernel.reserve(row * 8), leans = kernel.reserve(row * 4), mapped = kernel.reserve(map.byteLength), turned = kernel.reserve(bent.byteLength), meshes = lights.vertices.map((own) => kernel.reserve(own.byteLength)), { buffer } = kernel.memory;
    mark(new Float32Array(buffer, lamps, row * 3), lamplit, 1, row);
    planes.slice(WAYS).forEach((plane, k) => { new Int16Array(buffer, ways + k * long * 2, texels).set(plane); });
    new Uint8Array(buffer, mapped, map.byteLength).fill(0); new Uint8Array(buffer, turned, bent.byteLength).fill(128); meshes.forEach((at, b) => { new Uint8Array(buffer, at, lights.vertices[b]!.byteLength).fill(0); });
    const pairs = new Int16Array(buffer, blend, 8), whole = new Int32Array(buffer, blend + 16, 1), colors = new Float32Array(buffer, blend + 20, 12);
    const outputs: [Uint16Array | Uint8Array, Uint16Array | Uint8Array][] = [[map, new Uint16Array(buffer, mapped, map.length)], [bent, new Uint8Array(buffer, turned, bent.length)], [ground, new Uint16Array(buffer, mixed + (texels + vertices) * 8, ground.length)], ...meshes.map((at, b): [Uint16Array, Uint16Array] => [lights.vertices[b]!, new Uint16Array(buffer, at, lights.vertices[b]!.length)])];
    return ({ shares, usual, clear, sky, sun, lamps: level, rest, more }) => {
      pairs.set(shares); whole[0] = usual; colors.set([...sky, ...sun, level, ...rest, clear, more]);
      kernel.mix(blend, count, texels, days, lamps, fires, decks, suns, ways, mixed, leans);
      kernel.laid(list, charts.length / 4, width, mixed, leans, mapped, turned);
      owns.forEach((own, b) => { kernel.shared(own, points[b]!.length, mixed + texels * 8, meshes[b]!); });
      for (const [to, at] of outputs) to.set(at);
    };
  } catch {
    // Out of memory: the plain version needs less at once.
    return null;
  }
}
