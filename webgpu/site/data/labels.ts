// Which names an opened home has room for. Each stands on a plate over the point it names, or under it. Where two would touch, the one that comes first in the list stays, so a page puts first what matters
// most to it. The measures are the ones of styles/toy.css, in the smallest picture each set of names is shown in.
import type { Opened, Place } from './opened.ts';

export interface Label {
  text: string; /** Pixels beside the text: a person's disc. */ more?: number; /** How wide it is on a phone, where a person is their disc alone. */ phone?: number;
  /** Where its point is without the roof, and with the floors apart. */ where: readonly (Place | null | undefined)[];
}
export interface Placed<T> { label: T; below: boolean; /** Also on a phone. */ small: boolean }
type Box = [left: number, top: number, right: number, bottom: number];
/** A picture of this width, of which so much can be seen between its sides. */
interface Frame { width: number; seen: number; phone?: boolean }
const WIDE: Frame = { width: 590, seen: 1 }, PHONE: Frame = { width: 410, seen: .78, phone: true };
const LETTER = 7.1, PADDING = 24, STEM = 14, PLATE = 28, TARGET = 44;

/** How much larger than its picture the home is shown while it is not parted: `--zoom` in styles/toy.css. */
export function zoomOf({ shape }: Opened, seen: number): number {
  if (!shape) return 1;
  const xs = shape.top.map(p => p[0]), tall = Math.max(...shape.foot.map(p => p[1])) - Math.min(...shape.top.map(p => p[1]));
  return Math.max(1, Math.min(1.32, .74 / tall, .92 * seen / (Math.max(...xs) - Math.min(...xs))));
}
const touch = (a: Box, b: Box): boolean => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

export function fitting<T extends Label>(o: Opened, labels: readonly T[], { taken = [], most }: { taken?: readonly Label[]; most: number }): Placed<T>[] {
  const states = o.casts[0].pictures.length - 1, ridge = o.shape?.top.reduce((a, b) => (b[1] < a[1] ? b : a));
  /** The place a label takes up in one state of one picture, or null where its point cannot be seen. */
  const box = ({ text, more = 0, phone: own, where }: Label, below: boolean, state: number, { width, seen, phone }: Frame): Box | null => {
    const p = where[state], z = state ? 1 : zoomOf(o, seen), height = width * .625, half = ((phone && own) || text.length * LETTER + PADDING + more) / 2;
    if (!p) return null;
    const x = (.5 + (p[0] - .5) * z - (1 - seen) / 2) * width, y = (1 + (p[1] - 1) * z) * height, middle = below ? y + STEM + PLATE / 2 : y - STEM - PLATE / 2;
    return [x - half, middle - TARGET / 2, x + half, middle + TARGET / 2];
  };
  const pick = (from: readonly { label: T; sides: boolean[] }[], frame: Frame, count: number): { label: T; below: boolean }[] => {
    const room = frame.width * frame.seen, chosen: { label: T; below: boolean }[] = [];
    // The handle on the roof stands over the ridge, and lower with the roof off.
    const handle = (state: number): Box[] => (!ridge || state ? [] : [[(ridge[0] - (1 - frame.seen) / 2) * frame.width - 74, 0, (ridge[0] - (1 - frame.seen) / 2) * frame.width + 74, Math.max(66, (1 + (ridge[1] - 1.2) * zoomOf(o, frame.seen)) * frame.width * .625) - 12]]);
    for (const { label, sides } of from) {
      if (chosen.length >= count) break;
      const below = sides.find(side => Array.from({ length: states }, (_, state) => state).every((state) => {
        const own = box(label, side, state, frame), height = frame.width * .625;
        if (!own) return true;
        const others = [...chosen.map(c => box(c.label, c.below, state, frame)), ...taken.map(t => box(t, true, state, frame)), ...handle(state)];
        return own[0] > 4 && own[2] < room - 4 && own[1] > 0 && own[3] < height && others.every(other => !other || !touch(own, other));
      }));
      if (below !== undefined) chosen.push({ label, below });
    }
    return chosen;
  };
  const wide = pick(labels.filter(l => l.where.slice(0, states).some(Boolean)).map(label => ({ label, sides: [false, true] })), WIDE, most);
  const small = new Set(pick(wide.map(({ label, below }) => ({ label, sides: [below] })), PHONE, most).map(c => c.label));
  return wide.map(c => ({ ...c, small: small.has(c.label) }));
}
