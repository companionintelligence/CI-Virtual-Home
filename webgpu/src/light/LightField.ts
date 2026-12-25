import { mixerFast, readPlanesFast } from '../wasm/fastLight';
import { Reader } from './coder';
import { fingerprint, isSame, type LightHeader } from './file';
import { FIELDS, lamplitOf, layoutOf, type Grid, type Lit } from './layout';
import { blendOf, plainMixer, type LightState, type Mixer, type Unpacked } from './mixer';
import { PlaneCoder } from './planes';

export type { LightState, Unpacked } from './mixer';

/** Light at everything a home is drawn with, as half floats: red, green and blue hold the lux of everything but fires and the sun's own rays, alpha that of fires at rest. */
export interface LightField {
  readonly width: number; readonly height: number; /** Per texel of the occlusion atlas; nothing outside the charts. */ readonly map: Uint16Array<ArrayBuffer>;
  /** Per texel the direction in the world that light mainly comes from (0-255 for -1 to 1), and the share of it that does. */ readonly bent: Uint8Array<ArrayBuffer>;
  /** Per batch and vertex, for vertices without a chart; nothing at the others. */ readonly vertices: readonly Uint16Array<ArrayBuffer>[];
  /** The light on the land, then that on top of what grows there. */ readonly ground: Grid & { readonly map: Uint16Array<ArrayBuffer> };
  /** Rewrites all of it in place. */
  mix(state: LightState): void;
}

/** Loads a home's light; null when it was worked out for another state of the home. */
export async function loadLight(url: string, plan: Lit): Promise<LightField | null> {
  const answer = await fetch(url);
  if (!answer.ok || !answer.body) throw new Error(`The light of this home could not be loaded (${answer.status}).`);
  return readLight(new Uint8Array(await new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), plan);
}

/** Reads a file that is no longer zipped. */
export function readLight(file: Uint8Array, plan: Lit): LightField | null {
  const unpacked = unpackLight(file, plan);
  return unpacked && lightField(unpacked, plan);
}

/** The longer half of `readLight`, which can be done on another thread: its lists may be sent. */
export function unpackLight(file: Uint8Array, plan: Lit): Unpacked | null {
  const size = new DataView(file.buffer, file.byteOffset).getUint32(0, true), header = JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + size))) as LightHeader;
  if (header.version !== 5 || !isSame(header.plan, fingerprint(plan))) return null;
  const layout = layoutOf(plan), body = file.subarray(4 + size), planes = readPlanesFast(body, layout, header) ?? readPlanesPlain(body, layout, header);
  return planes.length === header.planes.length ? { header, layout, planes, lamplit: lamplitOf(plan, layout) } : null;
}

/** All planes up to the first that was not read as it was written. */
export function readPlanesPlain(body: Uint8Array, layout: Unpacked['layout'], header: LightHeader): Unpacked['planes'] {
  const coder = new Reader(body), planes = new PlaneCoder(coder, layout, header.grid), out: Unpacked['planes'] = [];
  for (const fineness of header.planes) { const plane = planes.plane(fineness); if (coder.number(0, 0) !== header.mark) break; out.push(plane); }
  return out;
}

/** The other half. Nothing shines before the first `mix`. */
export function lightField(unpacked: Unpacked, { atlas: { width, height }, batches }: Lit): LightField {
  const { header, header: { grid } } = unpacked, light = (points: number): Uint16Array<ArrayBuffer> => new Uint16Array(points * 4);
  const map = light(width * height), bent = new Uint8Array(width * height * 4).fill(128), vertices = batches.map((b) => light(b.positions.length / 3)), ground = light(grid.columns * grid.rows);
  const lights = { width, map, bent, vertices, ground }, mixer: Mixer = mixerFast(unpacked, lights) ?? plainMixer(unpacked, lights);
  return { width, height, map, bent, vertices, ground: { ...grid, rows: grid.rows / FIELDS, map: ground }, mix: (state) => { mixer(blendOf(header, state)); } };
}
