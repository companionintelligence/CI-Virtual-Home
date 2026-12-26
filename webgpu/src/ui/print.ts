import { h } from './dom';

export interface Shape { /** As it is written on a button. */ name: string; /** Width by height. */ ratio: number }
/** The shapes a picture can have, from the widest to the tallest. */
export const SHAPES: readonly Shape[] = [{ name: '3:2', ratio: 3 / 2 }, { name: '1:1', ratio: 1 }, { name: '4:5', ratio: 4 / 5 }, { name: '9:16', ratio: 9 / 16 }];

/** The largest picture of a shape with at most so many pixels. Its sides are whole numbers of eight pixels, as pictures are packed. */
export function sizeOf(ratio: number, most: number): [number, number] {
  const width = Math.floor(Math.sqrt(most * ratio) / 8) * 8;
  return [width, Math.floor(width / ratio / 8) * 8];
}

/** Where the largest picture of a shape lies in a box. */
export function fitInto(ratio: number, box: { left: number; top: number; width: number; height: number }): { left: number; top: number; width: number; height: number } {
  const width = Math.min(box.width, box.height * ratio), height = width / ratio;
  return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height };
}

/** "Aurora, golden hour" as the name of a file. */
export const fileName = (...words: readonly string[]): string => `${words.map((w) => w.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')).filter(Boolean).join('-') || 'home'}.jpg`;

/** The site's own address, which a picture brings people back to. */
const ADDRESS = 'homes.ci.computer', PAPER = '#fdfefe', INK = '#0a222e', SOFT = '#3a524b';

/** The picture on paper: a white rim, wider at the foot, where it says which home this is and at what hour. */
export function printOf(picture: HTMLCanvasElement, title: string, light: string, mark: CanvasImageSource | null): HTMLCanvasElement {
  const { width: w, height } = picture, side = Math.min(w, height), rim = Math.round(side * 0.032), foot = Math.round(side * 0.125), paper = h('canvas', { width: w + 2 * rim, height: height + rim + foot }), g = paper.getContext('2d')!;
  g.fillStyle = PAPER;
  g.fillRect(0, 0, paper.width, paper.height);
  g.drawImage(picture, rim, rim);
  const font = (weight: number, size: number): void => { g.font = `${weight} ${size}px Manrope, 'Manrope Fallback', system-ui, sans-serif`; }, big = Math.round(foot * 0.29), small = Math.round(foot * 0.215), top = rim + height, icon = Math.round(foot * 0.36);
  g.textBaseline = 'middle';
  font(500, small);
  const right = paper.width - rim, address = g.measureText(ADDRESS).width, taken = address + (mark ? icon * 1.3 : 0);
  g.fillStyle = SOFT;
  g.textAlign = 'right';
  g.fillText(ADDRESS, right, top + foot * 0.52);
  if (mark) g.drawImage(mark, right - address - icon * 1.3, top + foot * 0.5 - icon / 2, icon, icon);
  g.textAlign = 'left';
  g.fillText(light, rim, top + foot * 0.685);
  // A long name is written smaller rather than over the address.
  const room = right - rim - taken - foot * 0.3;
  g.fillStyle = INK;
  font(700, big);
  const long = g.measureText(title).width;
  if (long > room) font(700, Math.max(small, Math.floor(big * room / long)));
  g.fillText(title, rim, top + foot * 0.375, room);
  return paper;
}

/** A canvas as the bytes of a JPEG file. */
export const jpeg = (canvas: HTMLCanvasElement): Promise<Blob> => new Promise((done, fail) => { canvas.toBlob((blob) => { if (blob) done(blob); else fail(new Error('The picture could not be packed.')); }, 'image/jpeg', 0.92); });
