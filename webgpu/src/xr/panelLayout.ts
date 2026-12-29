/** One thing to press. */
export interface PanelItem { id: string; label: string; /** It is on, or the current choice. */ active?: boolean; disabled?: boolean }
export interface PanelRow { title?: string; items: readonly PanelItem[] }
/** What a headset shows of the page's controls. */
export interface PanelContent {
  /** The keyboard uses the space normally reserved for movement and scale. */
  typing?: boolean;
  title: string;
  rows: readonly PanelRow[];
  /** Words to read along, such as those of a story. */
  caption?: string;
  /** Something is played before the wearer: the strip hangs lower and to the side of it. */
  aside?: boolean;
  /** Keep the speaker at eye level visible while choosing a reply. */
  clearSpeaker?: boolean;
  /** Kept at hand while the panel is closed, next to the button that opens it. */
  dock?: readonly PanelItem[];
}

/** The same with the way out, which stands across from the title, away from everything else that can be pressed. */
export interface PanelBoard extends PanelContent { corner?: PanelItem }

export interface Box { x: number; y: number; w: number; h: number }
export interface Line { text: string; x: number; y: number; size: number; weight: number; muted: boolean; centered: boolean }
/** A drawing in degrees of the wearer's view, from its top left corner, so it is as easy to read and to hit from any distance. */
export interface Sheet { width: number; height: number; lines: Line[]; buttons: (Box & { item: PanelItem; size: number })[] }
/** The width of a text in degrees. */
export type Measure = (text: string, size: number, weight: number) => number;

/** Letter sizes in degrees: 1.1 is the smallest that reads well in a headset. */
export const TEXT = { least: 1.1, title: 2, heading: 1.2, label: 1.4, caption: 1.6 } as const;
/** The least height of a button in degrees, by how steady the hand is that points at it. */
export const TARGET = { controller: 3.5, screen: 4.5, hand: 4.5, pinch: 5, gaze: 5 } as const;
/** Place dialogue controls above eye level, with room for the exit button.
 * The sheet spans at most its height in degrees. Give back the margin first
 * when large gaze targets or extra controls fill the upper field of view. */
export function dialoguePitch(height: number): number {
  return Math.min(5 + height / 2, 39 - height / 2);
}

const PAD = 1.5, GAP = 0.7, INSET = 1.2;

/** The panel with everything on it: as narrow as it can be without growing taller than `most`, which leaves room for the strip below it. */
export function layoutPanel(content: PanelBoard, target: number, measure: Measure, most = 40): Sheet {
  let sheet = panelOf(34, content, target, measure);
  for (const width of [40, 46, 52, 58]) if (sheet.height > most) sheet = panelOf(width, content, target, measure);
  return sheet;
}

function panelOf(width: number, { title, corner, rows }: PanelBoard, target: number, measure: Measure): Sheet {
  const sheet: Sheet = { width, height: 0, lines: [], buttons: [] }, inner = width - 2 * PAD, wide = corner ? measure(corner.label, TEXT.label, 600) + 2 * INSET : 0;
  const words = wrap(title, TEXT.title, 650, inner - (corner ? wide + 2 * GAP : 0), measure, 2), high = Math.max(words.length * TEXT.title * 1.2, corner ? target : 0);
  words.forEach((text, i) => { sheet.lines.push({ text, x: PAD, y: PAD + high / 2 + (i - (words.length - 1) / 2) * TEXT.title * 1.2, size: TEXT.title, weight: 650, muted: false, centered: false }); });
  if (corner) sheet.buttons.push({ item: corner, x: width - PAD - wide, y: PAD + (high - target) / 2, w: wide, h: target, size: TEXT.label });
  let y = PAD + high + 0.5;
  for (const row of rows) {
    if (row.items.length === 0) continue;
    if (row.title) { sheet.lines.push({ text: row.title, x: PAD, y: y + TEXT.heading / 2 + 0.3, size: TEXT.heading, weight: 500, muted: true, centered: false }); y += TEXT.heading + 0.7; }
    y = place(sheet, row.items, PAD, y, inner, target, measure) + GAP * 1.6;
  }
  sheet.height = y - GAP * 1.6 + PAD;
  return sheet;
}

/** The strip at the lower edge of the view: words to read along above a few buttons. */
export function layoutDock(items: readonly PanelItem[], caption: string | undefined, target: number, measure: Measure, widest = 32): Sheet {
  const words = caption ? wrap(caption, TEXT.caption, 500, widest - 2 * PAD, measure, 6) : [], each = Math.max(...items.map((i) => measure(i.label, TEXT.label, 600) + 2 * INSET), target * 1.6);
  const row = Math.min(widest - 2 * GAP, items.length * each + (items.length - 1) * GAP), width = Math.max(row + 2 * GAP, ...words.map((w) => measure(w, TEXT.caption, 500) + 2 * PAD));
  const sheet: Sheet = { width, height: 0, lines: [], buttons: [] };
  let y = GAP;
  if (words.length > 0) { y = PAD * 0.8; for (const text of words) { sheet.lines.push({ text, x: width / 2, y: y + TEXT.caption * 0.65, size: TEXT.caption, weight: 500, muted: false, centered: true }); y += TEXT.caption * 1.3; } y += GAP; }
  sheet.height = place(sheet, items, (width - row) / 2, y, row, target, measure) + GAP;
  return sheet;
}

/** The button at a point, given in degrees, or null. A near miss counts, as there is nothing else it could mean. */
export function buttonAt(sheet: Sheet, x: number, y: number, slack = GAP / 2): Sheet['buttons'][number] | null {
  return sheet.buttons.find((b) => !b.item.disabled && x >= b.x - slack && x <= b.x + b.w + slack && y >= b.y - slack && y <= b.y + b.h + slack) ?? null;
}

/** Buttons side by side on as many lines as their labels need: of one width, or each as wide as its label asks for where that saves a line. Returns where they end. */
function place(sheet: Sheet, items: readonly PanelItem[], x: number, y: number, width: number, height: number, measure: Measure): number {
  const labels = items.map((i) => measure(i.label, TEXT.label, 600)), need = labels.map((w) => Math.min(width, Math.max(w + 2 * INSET, height * 1.3))), fit = Math.max(1, Math.min(items.length, Math.floor((width + GAP) / (Math.max(...need) + GAP))));
  // Four that do not fit side by side are two and two rather than three and one.
  const columns = items.length > fit && fit > 1 && items.length % fit !== 0 ? [...Array(fit).keys()].reverse().find((n) => n > 1 && items.length % n === 0) ?? fit : fit;
  const flow = flowed(need, width), even = Math.ceil(items.length / columns) <= flow.length, lines = even ? Array.from({ length: Math.ceil(items.length / columns) }, (_, i) => need.map((_, k) => k).slice(i * columns, (i + 1) * columns)) : flow;
  lines.forEach((line, i) => {
    const spare = (width - (line.length - 1) * GAP - line.reduce((sum, k) => sum + need[k]!, 0)) / line.length;
    let at = x;
    for (const k of line) {
      const w = even ? (width - (columns - 1) * GAP) / columns : need[k]! + spare;
      sheet.buttons.push({ item: items[k]!, x: at, y: y + i * (height + GAP), w, h: height, size: Math.max(TEXT.least, Math.min(TEXT.label, TEXT.label * (w - INSET) / labels[k]!)) });
      at += w + GAP;
    }
  });
  return y + lines.length * (height + GAP) - GAP;
}

/** Breaks a row of widths into as few lines as they fit on, and into lines as even as that allows. */
function flowed(widths: readonly number[], width: number): number[][] {
  const broken = (most: number): number[][] => {
    const lines: number[][] = [];
    let used = Infinity;
    widths.forEach((w, k) => { if (used + GAP + w > most + 1e-6) { lines.push([k]); used = w; } else { lines.at(-1)!.push(k); used += GAP + w; } });
    return lines;
  };
  const fewest = broken(width).length, widest = Math.max(...widths);
  for (let most = widest; most < width; most += 0.5) { const lines = broken(most); if (lines.length === fewest) return lines; }
  return broken(width);
}

/** Breaks a text into lines, ending with an ellipsis where it is longer than allowed. */
export function wrap(text: string, size: number, weight: number, width: number, measure: Measure, most: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const longer = line ? `${line} ${word}` : word;
    if (line && measure(longer, size, weight) > width) { lines.push(line); line = word; } else line = longer;
  }
  if (line) lines.push(line);
  if (lines.length <= most) return lines;
  let last = lines[most - 1]!;
  while (last.includes(' ') && measure(`${last}…`, size, weight) > width) last = last.slice(0, last.lastIndexOf(' '));
  return [...lines.slice(0, most - 1), `${last.replace(/[\s,;:.]+$/, '')}…`];
}
