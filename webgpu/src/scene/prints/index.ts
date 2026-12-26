import { ClampToEdgeWrapping, DataArrayTexture, InterpolationSamplingMode, InterpolationSamplingType, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, SRGBColorSpace, UnsignedByteType, type TextureNode, type WebGPURenderer } from 'three/webgpu';
import { cross, dFdx, dFdy, floor, int, normalize, positionWorld, uv, varying, vec2 } from 'three/tsl';
import type { Disposable } from '../../core/ResourceScope';
import type { V2, V3 } from '../../rendering/materials/patterns';
import { rgb, lab } from './color';
import { marginOf, type PlacedPrint } from './places';
import type { Painted, PaintJob } from './worker';

/** Milliseconds until it is tried once more to fetch what paints the prints. */
const AGAIN = 4000;

export interface PrintAtlas extends Disposable {
  /** Holds each print where the plan placed it. A print shows its ground color until it is painted. */
  readonly texture: DataArrayTexture;
  readonly count: number;
  /** Resolves when every print is painted. */
  readonly ready: Promise<void>;
}

/**
 * Paints a home's prints into one texture array, off the page's thread where the browser allows it. The layers appear one by one; the pixels leave
 * main memory once all of them are on the GPU. `size`: texels along a layer's side. `place`: id of the home, for what it takes to paint them.
 */
export function createPrintAtlas(prints: readonly PlacedPrint[], { size, renderer, place = '' }: { size: number; renderer: WebGPURenderer; place?: string }): PrintAtlas {
  const layers = Math.max(2, ...prints.map((p) => p.layer + 1)), length = size * size, texels = new Uint32Array(length * layers), bytes = new Uint8Array(texels.buffer);
  const waiting = Array.from({ length: layers }, () => 0), squares = prints.map(({ layer, x, y, span }) => {
    const side = size * span, margin = side * marginOf(span);
    waiting[layer]!++;
    return { layer, side, margin, inner: side - 2 * margin, first: layer * length + (y * size + x) * size };
  });
  prints.forEach(({ colors }, i) => {
    const [r, g, b] = rgb(lab(colors[0] ?? '#e9e3d6')), { side, first } = squares[i]!;
    for (let row = 0; row < side; row++) texels.fill((255 << 24 | b << 16 | g << 8 | r) >>> 0, first + row * size, first + row * size + side);
  });
  const texture = new DataArrayTexture(bytes, size, size, layers);
  Object.assign(texture, {
    name: 'prints', format: RGBAFormat, type: UnsignedByteType, colorSpace: SRGBColorSpace, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter,
    generateMipmaps: true, anisotropy: Math.min(8, renderer.getMaxAnisotropy()),
  });
  texture.needsUpdate = true;
  const workers: Worker[] = [];
  let left = prints.length, open = true, uploaded = false, done: () => void = () => undefined;
  const ready = new Promise<void>((resolve) => { done = resolve; });
  texture.onUpdate = () => {
    uploaded = true;
    if (left > 0) return;
    (texture.image as { data: Uint8Array | null }).data = null;
    texture.onUpdate = null;
  };
  const finish = (): void => {
    for (const worker of workers.splice(0)) worker.terminate();
    done();
  };
  const arrive = ({ index, pixels }: Painted): void => {
    if (!open) return;
    const { layer, side, margin, inner, first } = squares[index]!, picture = new Uint32Array(pixels.buffer);
    for (let row = 0; row < side; row++) {
      const from = Math.min(inner - 1, Math.max(0, row - margin)) * inner, to = first + row * size;
      texels.set(picture.subarray(from, from + inner), to + margin);
      if (margin > 0) { texels.fill(picture[from]!, to, to + margin); texels.fill(picture[from + inner - 1]!, to + margin + inner, to + side); }
    }
    left--;
    // The first upload takes every layer anyway, and naming one would leave out the others. After it, a layer goes up once all its pictures are painted.
    if (--waiting[layer]! === 0) { if (uploaded) texture.addLayerUpdate(layer); texture.needsUpdate = true; }
    if (left === 0) finish();
  };
  const jobs = prints.map((print, index) => ({ index, print, size: squares[index]!.inner }));
  /** Paints on the page, one print at a time so that it stays responsive. `gone`: what to do if what it takes for that does not come. */
  const here = async (rest: typeof jobs, gone?: () => void): Promise<void> => {
    const paint = await import('./paint').catch((error: unknown) => { if (!gone) throw error; gone(); });
    if (!paint) return;
    for (const { index, print, size: side } of rest) {
      if (!open) return;
      const pixels = new Uint8ClampedArray(side * side * 4);
      paint.paintPrint(print, side, pixels);
      arrive({ index, pixels });
      await new Promise((resolve) => { setTimeout(resolve); });
    }
  };
  if (jobs.length === 0) finish();
  else if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') void here(jobs);
  else {
    const hands = Math.min(jobs.length, Math.max(1, Math.min(4, Math.floor(navigator.hardwareConcurrency / 2))));
    const hand = (mine: typeof jobs): void => {
      const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }), missing = new Set(mine.map(({ index }) => index));
      worker.onmessage = ({ data }: MessageEvent<Painted>) => { missing.delete(data.index); arrive(data); };
      worker.onerror = (event) => {
        event.preventDefault();
        worker.terminate();
        const rest = mine.filter(({ index }) => missing.has(index));
        // Without a connection the page cannot do it either. The home stands already, and its pictures follow once the line is back.
        void here(rest, () => { setTimeout(() => { if (open) hand(rest); }, AGAIN); });
      };
      worker.postMessage({ place, pictures: mine } satisfies PaintJob);
      workers.push(worker);
    };
    for (let i = 0; i < hands; i++) hand(jobs.filter((_, k) => k % hands === i));
  }
  return {
    texture, count: prints.length, ready,
    dispose() { open = false; for (const worker of workers.splice(0)) worker.terminate(); texture.dispose(); done(); },
  };
}

/** Held inside the triangle at its edges, since a value read past them would name the neighboring layer. Only one interpolator, of the sixteen a mesh may have. */
const place = varying(uv()).setInterpolation(InterpolationSamplingType.PERSPECTIVE, InterpolationSamplingMode.CENTROID) as unknown as V2;

/**
 * A print's color at the coordinate its surfaces carry: layer + 0..1 across, 0..1 up. `prints` is a texture node holding an atlas's texture, so a material
 * can go on to show the next home's prints.
 */
export function printColor(prints: TextureNode, at: V2 = place): V3 {
  const layer = floor(at.x);
  return prints.sample(vec2(at.x.sub(layer), at.y)).depth(int(layer)).grad(dFdx(at), dFdy(at)).rgb as unknown as V3;
}

/** Metres across and up a flat surface in the world, for the relief under a print, whose own `uv` holds its place in the atlas. */
export function metresOnSurface(): V2 {
  const facing = normalize(cross(dFdx(positionWorld), dFdy(positionWorld))).toVar(), across = normalize(vec2(facing.z, facing.x.negate()).add(vec2(1e-6, 0)));
  return facing.y.abs().greaterThan(0.7).select(positionWorld.xz, vec2(positionWorld.xz.dot(across), positionWorld.y)) as unknown as V2;
}
