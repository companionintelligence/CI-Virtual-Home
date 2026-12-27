import type { Print } from '../geometry/MeshBuilder';
import { seeded } from '../noise';
import { lab, rgb } from './color';
import { DRAWN, type Drawing } from './drawings';
import { SKETCHES } from './easel';
import { LAYOUTS } from './layouts';
import { LIDS } from './lid';
import { MOTIFS } from './motifs';
import type { DrawingName } from './names';
import { RUGS, weave } from './rugs';
import { Sheet, type Context, type Surface2D } from './sheet';
import { STORIES } from './stories';
import { STYLES } from './styles';
import { WALLPAPERS } from './wallpaper';
import { comb, earth } from './comb';
import { faces } from './faces';
import { canWrite, writeWords, written } from './words';

export type Painter = (sheet: Sheet) => void;

/** MeshBuilder keeps a picture's coordinates this far inside its slot, so the picture is painted that much smaller and over its edges. */
const INSET = 0.002;
/** Metres-free grain: this many cells along the shorter side. */
const GRAIN = 1024, TILE = 512;

const PAINTERS: Record<string, Painter> = { ...STYLES, ...MOTIFS, ...STORIES, ...SKETCHES, ...WALLPAPERS, ...LIDS };

/** Splits `tidal-lines@2/3` into the painter and the panel it asks for, the second of three that share one picture, and `rug-border-round` into the painter and its outline. */
function parsed(name: string): { base: string; part: number; of: number; disc: boolean } {
  if (name.startsWith('words:')) return { base: name, part: 0, of: 1, disc: false };
  const [, base, disc, part, of] = /^(.*?)(-round)?(?:@(\d+)\/(\d+))?$/.exec(name)!;
  return { base: base!, part: part ? Number(part) - 1 : 0, of: of ? Number(of) : 1, disc: disc !== undefined };
}
/** `words:chalk|Tonight`: a text, see `words.ts`. `pages:letter/bread`: a layout and the drawing it carries; `drawing:bread`: the drawing alone. */
function page(name: string): Painter | null {
  const words = written(name), sitters = faces(name);
  if (sitters) return sitters;
  if (name === 'comb') return comb;
  if (name === 'earth') return earth;
  if (words) return words.cells.every(canWrite) ? writeWords(words) : null;
  const [, group, layout, drawing] = /^(\w+):([^/]+)(?:\/(.+))?$/.exec(name) ?? [], drawn = (key: string): Drawing | undefined => DRAWN[key as DrawingName];
  if (group === undefined || layout === undefined) return null;
  if (group === 'drawing') return drawn(layout) ?? null;
  const paint = LAYOUTS[group]?.[layout], inset = drawing === undefined ? null : drawn(drawing);
  return paint !== undefined && inset !== undefined ? (s) => { paint(s, inset); } : null;
}
export const canPaint = (name: string): boolean => { const { base } = parsed(name); return base in PAINTERS || base in RUGS || page(base) !== null; };

type Canvas = OffscreenCanvas | HTMLCanvasElement;
let canvas: Canvas | null = null;
function context(size: number): Context {
  canvas ??= typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(size, size) : document.createElement('canvas');
  if (canvas.width !== size) canvas.width = canvas.height = size;
  // Read back at once, so a canvas on the GPU would only cost time; this way every machine also draws the same picture.
  const c = (canvas as OffscreenCanvas).getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error('No 2D canvas to paint on');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowColor = 'transparent';
  return c;
}

/** Paints one picture into `size` x `size` sRGB pixels, the bottom row first. */
export function paintPrint(print: Print, size: number, out: Uint8ClampedArray): void {
  const { base, part, of, disc } = parsed(print.name), rug = RUGS[base] ?? (base.startsWith('rug-') ? RUGS['rug-solid'] : undefined), painter = rug?.paint ?? PAINTERS[base] ?? page(base) ?? WALLPAPERS['paper-plain']!, c = context(size), gap = of > 1 ? 0.06 * print.aspect : 0, whole = print.aspect * of + gap * (of - 1);
  // The shorter side of the whole picture is 1 long.
  const h = whole >= 1 ? 1 : 1 / whole, w = whole * h, one = print.aspect * h, left = part * (print.aspect + gap) * h, inner = size * (1 - 2 * INSET), px = [inner / one, inner / h] as const;
  c.save();
  c.translate(size * INSET - left * px[0], size * INSET); c.scale(px[0], px[1]);
  const sheet = new Sheet(c, w, h, print.colors, print.seed, px);
  sheet.disc = disc;
  sheet.fill(sheet.inks[0]);
  painter(sheet);
  c.restore();
  const drawn = c.getImageData(0, 0, size, size).data;
  if (rug) weave(drawn, out, size, one, h, rug.pile, print.seed); else develop(drawn, out, size, one, h, sheet.surface, sheet.inks[0], print.seed);
}

/** Two tiles of soft noise around 0: paper fibers, and slow unevenness. */
let tiles: { fine: Float32Array; slow: Float32Array } | null = null;
export function grains(): { fine: Float32Array; slow: Float32Array } {
  if (tiles) return tiles;
  const random = seeded(4711), layer = (cells: number): Float32Array => {
    const grid = Float32Array.from({ length: cells * cells }, () => random() * 2 - 1), out = new Float32Array(TILE * TILE), k = cells / TILE;
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const u = x * k, v = y * k, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g), i1 = (i + 1) % cells, j1 = (j + 1) % cells;
      out[y * TILE + x] = (grid[j * cells + i]! * (1 - s) + grid[j * cells + i1]! * s) * (1 - t) + (grid[j1 * cells + i]! * (1 - s) + grid[j1 * cells + i1]! * s) * t;
    }
    return out;
  };
  const sum = (parts: [number, number][]): Float32Array => { const out = new Float32Array(TILE * TILE); for (const [cells, k] of parts) { const l = layer(cells); for (let i = 0; i < out.length; i++) out[i]! += l[i]! * k; } return out; };
  return tiles = { fine: sum([[256, 0.75], [512, 0.45], [96, 0.35]]), slow: sum([[8, 0.6], [24, 0.4], [64, 0.25]]) };
}

/** Lets the paint dry into its sheet: fibers, settled pigment and the ridges of thick paint. Turns the picture the right way up. */
function develop(from: Uint8ClampedArray, out: Uint8ClampedArray, size: number, w: number, h: number, { tooth, pigment, impasto }: Surface2D, paper: string, seed: number): void {
  const { fine, slow } = grains(), ground = rgb(lab(paper)), kx = w * GRAIN / size, ky = h * GRAIN / size, ox = seed * 37 % TILE, oy = seed * 61 % TILE, reach = Math.max(1, Math.round(size / 700));
  for (let y = 0; y < size; y++) {
    const row = (size - 1 - y) * size * 4, v = (Math.floor(y * ky) + oy) % TILE * TILE, below = Math.min(size - 1, y + reach);
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4, o = row + x * 4, n = v + (Math.floor(x * kx) + ox) % TILE, f = fine[n]!, settled = 1 + pigment * (f * 0.32 + slow[n]! * 0.3), fiber = 1 + f * tooth * 0.075;
      let ridge = 0;
      if (impasto > 0) { const j = (below * size + Math.min(size - 1, x + reach)) * 4; ridge = Math.max(-26, Math.min(30, (from[i]! + from[i + 1]! * 2 + from[i + 2]! - from[j]! - from[j + 1]! * 2 - from[j + 2]!) * 0.25)) * impasto; }
      for (let k = 0; k < 3; k++) out[o + k] = (ground[k]! + (from[i + k]! - ground[k]!) * settled) * fiber + ridge;
      out[o + 3] = 255;
    }
  }
}
