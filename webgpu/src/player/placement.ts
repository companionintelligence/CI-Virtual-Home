export interface Rect { x: number; y: number; w: number; h: number }
export interface Size { w: number; h: number }
export interface Insets { top: number; right: number; bottom: number; left: number }
export type HalfOf = 'left' | 'right';
/** `card`: beside its subject. `sheet`: along the bottom, on a phone. `side`: down the left edge, on a phone lying on its side. */
export type Layout = 'card' | 'sheet' | 'side';

/** Pixels between a subject and its card, at least, and the share of the window's width it is moved away to its side, so that the picture around the subject stays open. */
const GAP = 36, AWAY = 0.22;
const clamp = (v: number, a: number, b: number): number => Math.min(Math.max(a, b), Math.max(a, v));

export const layoutOf = ({ w, h }: Size): Layout => (h <= 500 && w > h ? 'side' : w < 768 ? 'sheet' : 'card');

/** The part of the picture a card leaves free: its middle, from -1 to 1 to the right and up, and half its width and height on the same scale. */
export interface Room extends Rect { /** The card is at its side, and not below. */ beside: boolean }

/** Where in the picture a subject goes so that its card has room. Only a card beside its subject has a choice of sides. */
export function offsetFor(layout: Layout, window: Size, insets: Insets, card: Size, side: HalfOf): Room {
  const free = { top: insets.top, bottom: window.h - insets.bottom, left: insets.left, right: window.w - insets.right }, beside = layout !== 'sheet' && window.w >= card.w * 2.1;
  if (layout === 'sheet') free.bottom = window.h - card.h;
  else if (beside) { if (side === 'left' || layout === 'side') free.left += card.w + GAP; else free.right -= card.w + GAP; }
  // Too narrow for both side by side: the card goes under its subject.
  else free.bottom -= card.h + GAP;
  return { x: (free.left + free.right) / window.w - 1, y: 1 - (free.top + free.bottom) / window.h, w: (free.right - free.left) / window.w, h: (free.bottom - free.top) / window.h, beside };
}

/** What of a subject a card must keep clear of. Something that fills the picture is seen around the card anyway, so there only its middle counts. */
export function zoneOf(subject: Rect, window: Size): Rect {
  const short = Math.min(window.w, window.h);
  if (subject.w <= window.w * 0.45 && subject.h <= window.h * 0.6) return subject;
  const cx = clamp(subject.x + subject.w / 2, 0, window.w), cy = clamp(subject.y + subject.h / 2, 0, window.h), s = short * 0.24;
  return { x: cx - s / 2, y: cy - s / 2, w: s, h: s };
}

const overlap = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

export interface Placement extends Rect { /** From the card's edge to the subject; null when they touch. */ lead: { from: [number, number]; to: [number, number] } | null }

/** Pixels a line has to be long to be drawn. */
const SHORT = 24;
/** What a line points at: its place in the picture, and points of it that are seen, where they are known. */
export interface Mark extends Rect { points?: readonly (readonly [number, number])[] }
/** The line from a card to `mark`: it ends at the side of it that is turned to the card, so that it covers nothing. */
export function leadTo(card: Rect, mark: Mark): Placement['lead'] {
  const { points = [] } = mark, middle = points.length ? points.map(([, y]) => y).sort((a, b) => a - b)[points.length >> 1]! : mark.y + mark.h / 2, start = (x: number, y: number): [number, number] => [clamp(x, card.x, card.x + card.w), clamp(y, card.y + 20, card.y + card.h - 20)];
  let from = start(mark.x + mark.w / 2, middle), to: [number, number] = [clamp(from[0], mark.x, mark.x + mark.w), clamp(from[1], mark.y, mark.y + mark.h)], least = Infinity;
  // About half way up it, if there is something there.
  for (const [x, y] of points) { const at = start(x, y), cost = Math.hypot(at[0] - x, at[1] - y) + Math.abs(y - middle) * 0.7; if (cost < least) { least = cost; from = at; to = [x, y]; } }
  return Math.hypot(from[0] - to[0], from[1] - to[1]) > SHORT ? { from, to } : null;
}

/** Puts a card beside what it talks about, inside the window and clear of the bars. `mark` is what the line points at, the middle of the subject when left out. */
export function placeCard(window: Size, insets: Insets, card: Size, subject: Rect, side: HalfOf, mark?: Mark): Placement {
  const zone = zoneOf(subject, window), cx = zone.x + zone.w / 2, cy = zone.y + zone.h / 2, area = Math.max(1, zone.w * zone.h);
  const within = (x: number, y: number): Rect => ({ x: clamp(x, insets.left, window.w - insets.right - card.w), y: clamp(y, insets.top, window.h - insets.bottom - card.h), ...card });
  const level = cy - card.h / 2, away = window.w * AWAY, near = { left: zone.x - GAP - card.w, right: zone.x + zone.w + GAP };
  const slots: [string, number, number][] = [['left', Math.min(near.left, Math.max(insets.left, near.left - away)), level], ['right', Math.max(near.right, Math.min(window.w - insets.right - card.w, near.right + away)), level], ['below', cx - card.w / 2, zone.y + zone.h + GAP], ['above', cx - card.w / 2, zone.y - GAP - card.h]];
  let best: Rect | null = null, least = Infinity;
  for (const [name, x, y] of slots) {
    const at = within(x, y), cost = overlap(at, zone) / area * 4000 + Math.hypot(at.x - x, at.y - y) * 0.4 + (name === side ? 0 : name === 'left' || name === 'right' ? 150 : 260);
    if (cost < least) { least = cost; best = at; }
  }
  return { ...best!, lead: leadTo(best!, mark ?? { x: cx, y: cy, w: 0, h: 0 }) };
}
