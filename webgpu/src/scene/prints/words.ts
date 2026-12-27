import { blend } from './color';
import { smoothed, type Point, type Sheet } from './sheet';

/**
 * Letters as strokes, so that every device writes the same: capitals 10 high, small letters 7, tails 3 below the line. A stroke is a row of points, two signs each (z y x stand
 * for -3 -2 -1, a and b for 10 and 11), and runs through them as a curve after `~`; after `*` it is a round letter between two corners. A point alone is a dot. The number before the bar is how wide the letter is.
 */
const LETTERS: Readonly<Record<string, string>> = {
  A: '6|003a60 1353', B: '6|0a00 ~0a3a59563505 ~054564614000', C: '6|~68593a19070311305162', D: '6|0a00 ~0a3a596664513000', E: '5|5a0a0050 0545', F: '5|5a0a00 0545', G: '6|~68593a19070311305163 636545',
  H: '6|0a00 6a60 0565', I: '0|0a00', J: '4|~4a4742301002', K: '5|0a00 5a04 2650', L: '5|0a0050', M: '8|000a438a80', N: '6|000a606a', O: '6|*006a', P: '6|0a00 ~0a4a69664505',
  Q: '6|*006a 4260', R: '6|0a00 ~0a4a69664505 3560', S: '6|~68593a19081635546251301102', T: '6|0a6a 3a30', U: '6|~0a070311305163676a', V: '6|0a306a', W: '8|0a2048608a',
  X: '6|0a60 6a00', Y: '6|0a356a 3530', Z: '6|0a6a0060', a: '5|~5537160403113052 5750', b: '5|0a00 ~0527465453412002', c: '5|~5637160403113051', d: '5|~5537160403113052 5a50',
  e: '5|0454 ~545547270503113051', f: '3|~4a2a181510 0737', g: '5|~5537160403113052 ~57535x4z2z0y', h: '5|0a00 ~052747555350', i: '0|0700 0a', j: '1|~17131x0z 1a', k: '4|0a00 4703 2440', l: '0|0a00',
  m: '8|0700 ~0527374540 ~4567778580', n: '5|0700 ~052747555350', o: '5|*0057', p: '5|070z ~0527465453412002', q: '5|~5537160403113052 575z', r: '3|0700 ~041637',
  s: '4|~463717052442301001', t: '3|~1a15112030 0737', u: '5|~0702103052 5750', v: '4|072047', w: '8|0720466087', x: '4|0740 4700', y: '4|0720 471z', z: '4|07470040', 0: '6|*006a',
  1: '3|082a20', 2: '6|~08193a59675500 0060', 3: '6|~092a4a584625 ~25456351301001', 4: '6|404a0363', 5: '6|5a1a05 ~0536556351301001', 6: '6|~593a1805031130516355361503', 7: '6|0a6a20',
  8: '6|~3516193a5956351402103050625435', 9: '6|~1130526567593a190715345567', '.': '0|00', ',': '1|110y', ':': '0|01 06', ';': '1|16 110y', '’': '1|1b08', '‘': '1|0b18', '“': '3|0b08 2b28',
  '”': '3|1b08 3b28', '!': '0|0a03 00', '?': '5|~081a4a58462423 20', '-': '3|0434', '+': '4|0444 2622', '=': '4|0343 0646', '/': '5|005a', '(': '2|~2b08012y', ')': '2|~0b28210y',
  ä: '5|~5537160403113052 5750 1a 4a', ę: '5|0454 ~545547270503113051 ~403x4y5y', î: '2|1710 081a28',
  '&': '6|~60172a4a4703103064', '×': '4|0541 0145', '°': '3|*073a', '#': '6|2a10 5a40 0363 0767', '½': '8|1a15 007a ~54658450 5080',
};
interface Glyph { readonly wide: number; readonly strokes: readonly (readonly Point[])[] }
const AT: Readonly<Record<string, number>> = { z: -3, y: -2, x: -1, a: 10, b: 11 }, glyphs = new Map<string, Glyph>();
function glyphOf(sign: string): Glyph | null {
  const known = glyphs.get(sign), told = LETTERS[sign];
  if (known || told === undefined) return known ?? null;
  const [wide, list] = told.split('|') as [string, string], value = (c: string): number => AT[c] ?? Number(c);
  const made: Glyph = { wide: Number(wide), strokes: list.split(' ').map((part) => { const signs = part.replace(/[~*]/, ''), points = Array.from({ length: signs.length / 2 }, (_, i): Point => [value(signs[i * 2]!), value(signs[i * 2 + 1]!)]); if (part[0] === '*') { const [[x, y], [w, h]] = points as [Point, Point], bow = (c: number): number => (1 + Math.sign(c) * Math.pow(Math.abs(c), 0.9)) / 2; return Array.from({ length: 29 }, (_, i): Point => [x + (w - x) * bow(Math.sin(i / 14 * Math.PI)), y + (h - y) * bow(Math.cos(i / 14 * Math.PI))]); } return signs === part ? points : smoothed(points, 4); }) };
  glyphs.set(sign, made);
  return made;
}
/** Whether every sign of a text can be written. */
export const canWrite = (text: string): boolean => [...text].every((c) => /[\s^_]/.test(c) || LETTERS[c] !== undefined);

/** What the letters are made with. `paint`: a sign writer's brush. `stencil`: paint through a plate, with its bridges. `ink`, `pencil`: a hand. `type`: a typewriter. `engraved`: cut into metal. */
export type Hand = 'paint' | 'stencil' | 'chalk' | 'ink' | 'pencil' | 'type' | 'engraved';
interface Way { /** Of a capital's height. */ thick: number; lean: number; /** How far each letter strays. */ stray: number; /** Between letters. */ gap: number; /** Every letter takes as much room as any other. */ even?: true; alpha: number }
const WAYS: Readonly<Record<Hand, Way>> = {
  paint: { thick: 0.155, lean: 0, stray: 0, gap: 3, alpha: 1 }, stencil: { thick: 0.17, lean: 0, stray: 0, gap: 3.2, alpha: 0.93 }, chalk: { thick: 0.105, lean: 0.06, stray: 0.35, gap: 2.7, alpha: 0.9 },
  ink: { thick: 0.075, lean: 0.26, stray: 0.32, gap: 2, alpha: 0.95 }, pencil: { thick: 0.06, lean: 0.18, stray: 0.4, gap: 2.1, alpha: 0.8 }, type: { thick: 0.09, lean: 0, stray: 0.1, gap: 0, even: true, alpha: 0.92 }, engraved: { thick: 0.105, lean: 0, stray: 0, gap: 3, alpha: 1 },
};
const SPACE = 4, PITCH = 8.6;
const wideOf = (text: string, way: Way): number => (way.even ? [...text].length * PITCH : [...text].reduce((sum, c) => sum + (glyphOf(c)?.wide ?? SPACE) + way.gap, -way.gap));

/** The strokes of one line, capitals 1 high and beginning at 0, for letters that are cut, cast or sprayed onto a thing itself. */
export function strokesOf(text: string, hand: Hand = 'paint'): { wide: number; strokes: readonly (readonly Point[])[] } {
  const way = WAYS[hand], strokes: Point[][] = [];
  let at = 0;
  for (const sign of text) { const glyph = glyphOf(sign), from = at; glyph?.strokes.forEach((stroke) => strokes.push(stroke.map(([u, v]): Point => [(from + u) / 10, v / 10]))); at += (glyph?.wide ?? SPACE) + way.gap; }
  return { wide: (at - way.gap) / 10, strokes };
}

/** Writes one line from (x, y) on its base line, capitals `size` high. */
function write(s: Sheet, hand: Hand, text: string, x: number, y: number, size: number, color: string, ground: string): void {
  const way = WAYS[hand], k = size / 10, thick = way.thick * size, slope = way.stray ? s.about(0.012) : 0;
  let at = x;
  for (const sign of text) {
    const glyph = glyphOf(sign);
    if (!glyph) { at += way.even ? PITCH * k : (SPACE + way.gap) * k; continue; }
    const left = at + (way.even ? (PITCH - glyph.wide) / 2 * k : 0), dx = s.about(way.stray * k * 0.5), dy = s.about(way.stray * k) + (left - x) * slope, big = 1 + s.about(way.stray * 0.12), put = ([u, v]: Point): Point => [left + (u + v * way.lean) * k * big + dx, y - v * k * big + dy];
    for (const stroke of glyph.strokes) {
      const path = stroke.map(put), first = path[0]!;
      if (path.length === 1) { s.dot(...first, thick * 0.62, color, way.alpha); continue; }
      if (hand === 'engraved') s.line(path.map(([u, v]): Point => [u + thick * 0.3, v + thick * 0.35]), thick, blend(ground, '#ffffff', 0.45), 0.8, { sharp: true });
      if (hand === 'chalk') { for (let i = 0; i < 3; i++) { const x = s.about(thick * 0.5), y = s.about(thick * 0.5); s.line(path.map(([u, v]): Point => [u + x + s.about(thick * 0.12), v + y + s.about(thick * 0.12)]), thick * 0.55, color, 0.55, { sharp: true }); } continue; }
      s.line(path, thick * (way.stray ? s.between(0.85, 1.15) : 1), color, way.alpha, { sharp: true });
      if (hand === 'type' && !/[0689OQCGSacdegoqst2z.,-]/.test(sign)) for (const [u, v] of [first, path.at(-1)!]) if (Math.abs(v - y) < k * 0.6) s.line([[u - k * 1.1, v], [u + k * 1.1, v]], thick * 0.8, color, way.alpha, { sharp: true });
    }
    // The plate holds the insides of its letters with bridges.
    if (hand === 'stencil' && glyph.wide > 3 && /\w|&/.test(sign)) s.line([[left + glyph.wide / 2 * k, y + thick], [left + glyph.wide / 2 * k, y - size - thick]], thick * 0.42, ground, 1, { sharp: true });
    at += way.even ? PITCH * k : (glyph.wide + way.gap) * k;
  }
}

/** Dust in the grain of a board that has been wiped a thousand times. */
function wiped(s: Sheet, chalk: string): void {
  for (let i = 0; i < 26; i++) { const x = s.random() * s.w, y = s.random() * s.h, l = s.between(0.1, 0.35), a = s.about(0.5); s.brush([[x - l, y - l * a], [x, y], [x + l, y + l * a]], s.between(0.05, 0.14), chalk, { bristles: 16, dry: 0.7, alpha: 0.05, streak: 0.02 }); }
}

const NAME = /^words:([\w+]+?)(?:\[(\d+)x(\d+)\])?\|([\s\S]*)$/;
export interface Written { hand: Hand; flags: readonly string[]; columns: number; rows: number; cells: readonly string[] }
/** What a print called `words:<hand>+<flags>[<columns>x<rows>]|<text>` says. Cells are parted by form feeds. */
export function written(name: string): Written | null {
  const [, look, columns = '1', rows = '1', text] = NAME.exec(name) ?? [];
  if (look === undefined || text === undefined) return null;
  const [hand, ...flags] = look.split('+');
  return hand! in WAYS ? { hand: hand as Hand, flags, columns: Number(columns), rows: Number(rows), cells: text.split('\f') } : null;
}

/**
 * Lines of a text, as large as they fit, in the colors [ground, letters, frame or rule]. A line that begins with `^` is half as large again, with `_` two thirds. Flags: `left`, `top`, `frame`,
 * `ruled` paper, `airy` for a wide margin, `dusty` for a wiped board, `aged` for a stained sheet, `loops` for what a pen does while somebody tries it.
 */
export function writeWords({ hand, flags, columns, rows, cells }: Written): (s: Sheet) => void {
  const has = (flag: string): boolean => flags.includes(flag);
  return (s) => {
    const ground = s.ink(0, '#f2eee3'), letters = s.ink(1, '#24262b'), third = s.ink(2, letters), w = s.w / columns, h = s.h / rows, short = Math.min(w, h), way = WAYS[hand], room = short * (has('frame') || has('airy') ? 0.13 : 0.075);
    if (has('dusty')) wiped(s, letters);
    if (has('aged')) { s.spatter(40, [blend(ground, '#8a6a3c', 0.4)], 0.005); s.wash(s.round(s.w * s.between(0.2, 0.8), s.h * s.between(0.2, 0.8), 0.16), blend(ground, '#9a7a4a', 0.35), { strength: 0.18, rim: 0.4 }); }
    cells.forEach((cell, i) => {
      const x0 = i % columns * w, y0 = Math.floor(i / columns) * h;
      if (has('ruled')) for (let y = y0 + short / 11; y < y0 + h; y += short / 11) s.line([[x0, y], [x0 + w, y]], 0.0022, third, 0.4, { sharp: true });
      if (has('frame')) { const e = short * 0.045; s.line([[x0 + e, y0 + e], [x0 + w - e, y0 + e], [x0 + w - e, y0 + h - e], [x0 + e, y0 + h - e]], short * 0.022, third, 1, { closed: true, sharp: true }); }
      if (has('loops')) { const n = s.pick([5, 7, 9]), y = y0 + h * s.between(0.62, 0.8), r = short * s.between(0.05, 0.09), long = w * s.between(0.45, 0.75), x = x0 + w * 0.1; s.pen(Array.from({ length: n * 10 }, (_, j): Point => { const t = j / (n * 10); return [x + long * t + Math.cos(j / 10 * Math.PI * 2) * r * 0.7, y + Math.sin(j / 10 * Math.PI * 2) * r * (1 - t * 0.4) - t * h * 0.05]; }), way.thick * short * 0.11, s.pick([letters, third]), { taper: 0.2 }); }
      if (!cell.trim()) return;
      const lines = cell.split('\n').map((line) => { const mark = /^[\^_]/.exec(line)?.[0]; return { text: mark ? line.slice(1) : line, big: mark === '^' ? 1.5 : mark ? 0.66 : 1 }; });
      // Tails in the last line need room as well.
      const tall = lines.reduce((sum, l) => sum + l.big * 1.62, /[gjpqy,;]/.test(lines.at(-1)!.text) ? -0.24 : -0.5), wide = Math.max(...lines.map((l) => wideOf(l.text, way) / 10 * l.big)), size = Math.min((h * (has('loops') ? 0.5 : 1) - room * 2) / tall, (w - room * 2) / Math.max(0.1, wide));
      let y = y0 + (has('loops') ? room + h * s.between(0, 0.14) : has('top') ? room : (h - tall * size) / 2);
      for (const { text, big } of lines) {
        const own = size * big, long = wideOf(text, way) / 10 * own, x = has('left') ? x0 + room : x0 + (w - long) / 2;
        y += own;
        write(s, hand, text, x, y, own, letters, ground);
        y += own * 0.62;
      }
    });
    s.surface = hand === 'paint' || hand === 'stencil' ? { tooth: 0.12, pigment: 0.12, impasto: 0 } : { tooth: hand === 'chalk' ? 0.3 : 0.4, pigment: hand === 'chalk' ? 0.8 : 0.35, impasto: 0 };
  };
}
