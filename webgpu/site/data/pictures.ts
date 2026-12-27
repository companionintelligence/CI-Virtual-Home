// The picture of a home or an office. public/renders/index.json names the renderer's own, place by place and view by view (scripts/render-stills.mjs writes it);
// for what it does not name there is the picture the portal already has. Nothing here names a home or a file, so a new render needs no change in code.
import fs from 'node:fs';
import path from 'node:path';
import { APP, ROOT } from './repo.ts';

export type View = 'wide' | 'tall' | 'inside';
export interface Picture {
  /** From the site's root, without a leading slash. */ src: string;
  width: number; height: number;
  /** Narrower copies, smallest first, ending with `src` itself. */ set: { src: string; width: number }[];
}
/** The widths scripts/pictures.mjs makes of every render. */
export const WIDTHS = [480, 800, 1200];
/** Where the renders are. SITE_RENDERS names another folder, for a look at pictures before they are in place and for the tests. */
export const RENDERS = process.env.SITE_RENDERS || path.join(APP, 'public/renders');
const index = path.join(RENDERS, 'index.json');
/** The renders of each place: the names of files in RENDERS. */
export const stills = fs.existsSync(index) ? (JSON.parse(fs.readFileSync(index, 'utf8')) as { homes: Record<string, Partial<Record<View, string>>> }).homes : {};

const cameras = path.join(APP, 'scripts/stills.json');
const chosen = JSON.parse(fs.readFileSync(cameras, 'utf8')) as Record<string, unknown>;
/** The renders show the place as it is built now. A new design takes the cameras out of scripts/stills.json (scripts/adopt-design.mjs), and until new ones are chosen the files in RENDERS show the old one. */
export const isCurrent = (id: string): boolean => id in chosen;

/** Width and height from the header of a WebP or a JPEG file. */
export function measure(file: string): { width: number; height: number } {
  const b = Buffer.alloc(64 * 1024);
  const fd = fs.openSync(file, 'r');
  const n = fs.readSync(fd, b, 0, b.length, 0);
  fs.closeSync(fd);
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 }; }
    if (kind === 'VP8X') return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
  }
  for (let i = 2; b[0] === 0xff && b[1] === 0xd8 && i < n - 9;) {
    const marker = b[i + 1], size = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
    i += 2 + size;
  }
  throw new Error(`Cannot read the size of ${file}`);
}

function at(src: string, file: string, set: { src: string; file: string }[]): Picture {
  const size = measure(file);
  const narrower = set.filter(s => fs.existsSync(s.file)).map(s => ({ src: s.src, width: measure(s.file).width })).filter(s => s.width < size.width);
  return { src, ...size, set: [...narrower, { src, width: size.width }].sort((a, b) => a.width - b.width) };
}
/** A render by its file's name, or null while there is none. */
export function rendered(name: string): Picture | null {
  const file = path.join(RENDERS, name);
  return fs.existsSync(file) ? at(`renders/${name}`, file, WIDTHS.map(w => ({ src: `renders/w${w}/${name}`, file: path.join(RENDERS, `w${w}`, name) }))) : null;
}
export const render = (id: string, view: View): Picture | null => { const file = stills[id]?.[view]; return file ? rendered(file) : null; };
const portal = (src: string, ...set: string[]): Picture | null => {
  const file = path.join(ROOT, src);
  return fs.existsSync(file) ? at(src, file, set.map(s => ({ src: s, file: path.join(ROOT, s) }))) : null;
};
/** The best picture there is of a place, or of a room in it. Every home has one from outside; an office has none until it is rendered. */
export const picture = (id: string, view: 'wide' | 'inside'): Picture | null => render(id, view)
  ?? (view === 'inside' ? portal(`portal/showcase/${id}-inside.webp`)
    : portal(`portal/showcase/${id}.webp`, `portal/showcase/${id}-small.webp`) ?? portal(`portal/previews/${id}.jpg`, `portal/thumbs/${id}.webp`));
/** The 1200 by 630 link preview: a JPEG, because some apps that show links cannot read WebP. */
export const previewOf = (id: string): string | null => (fs.existsSync(path.join(ROOT, `portal/previews/${id}.jpg`)) ? `portal/previews/${id}.jpg` : null);
/** The link preview of every page that has no picture of its own. The words are ours: the old portal's for the same picture (HERO_ALT) count one storey too few. */
export const PREVIEW = { src: 'portal/hero.jpg', alt: 'A virtual home seen from above: a white modern house of three storeys, with a pool in front and a canal behind it.' };
/** The one of the page about the offices: the inside of one of them, cut out of renders/agency-printworks-inside.webp. */
export const OFFICES_PREVIEW = { src: 'renders/offices.jpg', alt: 'Inside a virtual office: two rows of desks in the sun, posters on the wall and a gallery above.' };
/** A family's own link preview, drawn with its name (portal/og/<slug>.jpg). */
export const familyPreview = (slug: string): string | null => (fs.existsSync(path.join(ROOT, `portal/og/${slug}.jpg`)) ? `portal/og/${slug}.jpg` : null);
