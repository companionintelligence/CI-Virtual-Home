import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { fitting, type Place, type Wish } from './Spots';
import type { Doing, Slot } from './types';

/** An hour of somebody's day before it has a place in a home: from the lives of a family where they are written down, or the usual one below. */
export interface Hour extends Wish { from: number; to: number; doing: Doing; with?: string; line?: string }
/** Whose day it is. */
export interface Planned { hours: readonly Hour[] }

/** A companion's day in a home: through the night by the Core, in the morning at the counter with somebody's list, then where the person works whom it is there for, now and then at a window, and in the evening on the sofa. */
const HOME: readonly (readonly [from: number, to: number, doing: Doing, wish: Wish & { own?: true }])[] = [
  [0, 6.5, 'idle', { things: ['core'] }],
  [6.5, 9, 'read', { uses: ['kitchen', 'dining'], things: ['counter', 'table', 'window'] }],
  [9, 11.5, 'type', { own: true, uses: ['work', 'living', 'dining'], things: ['desk', 'table', 'shelf', 'window'] }],
  [11.5, 13, 'look-out', { uses: ['living', 'dining', 'hall'], things: ['window', 'shelf'] }],
  [13, 16, 'read', { own: true, uses: ['work', 'living', 'dining'], things: ['shelf', 'chair', 'desk', 'window', 'table'] }],
  [16, 17.5, 'water-plants', { uses: ['living', 'hall', 'dining', 'garden'], things: ['plants', 'window', 'bench'] }],
  [17.5, 19.5, 'read', { uses: ['kitchen', 'dining'], things: ['counter', 'table'] }],
  [19.5, 22.5, 'read', { uses: ['living', 'dining'], things: ['sofa', 'chair', 'window', 'table'] }],
  [22.5, 24, 'idle', { things: ['core'] }],
];
/** The same where people only work. */
const OFFICE: typeof HOME = [
  [0, 7.5, 'idle', { things: ['core'] }],
  [7.5, 10, 'type', { own: true, uses: ['work', 'other'], things: ['desk', 'counter', 'table'] }],
  [10, 11, 'look-out', { uses: ['work', 'living', 'dining', 'other', 'kitchen', 'hall'], things: ['window', 'plants', 'shelf'] }],
  [11, 13, 'read', { uses: ['work', 'other'], things: ['shelf', 'counter', 'table', 'desk'] }],
  [13, 14, 'read', { uses: ['kitchen', 'dining', 'living'], things: ['counter', 'table', 'sofa', 'chair'] }],
  [14, 18, 'read', { own: true, uses: ['work', 'other'], things: ['table', 'desk', 'counter'] }],
  [18, 24, 'idle', { things: ['core'] }],
];
/** Hours by which each further companion is behind the one before, so that they pass each other and do not move as one. */
const BEHIND = 0.6;
/** Metres that two of them keep from each other. */
const ROOM = 1.3;
/** Everything has to be somewhere: where nothing else fits, in any room that is free, and at last by the Core. */
const HOME_AT_LAST: Wish = { uses: ['work', 'living', 'kitchen', 'dining', 'hall', 'other'] };

/** The usual day of the companion of somebody who works in `room`. */
export function usualDay(kind: 'home' | 'office', which: number, room: string | null): Hour[] {
  const late = which * BEHIND, moved = (hour: number): number => (hour === 0 || hour === 24 ? hour : Math.min(23.9, hour + late));
  return (kind === 'home' ? HOME : OFFICE).map(([from, to, doing, { own, ...wish }]) => ({ from: moved(from), to: moved(to), doing, ...wish, ...(own && room !== null && { room }) }));
}

/**
 * Gives every hour of several days a place in this home. Whoever comes first chooses first, and nobody is where somebody else is at that time. An hour whose place this home does not have is spent
 * elsewhere in it; `missed` collects them, for a test to say so. `apart`: metres between two of them.
 */
export function dayIn(places: readonly Place[], days: readonly Planned[], missed: string[] = [], apart = ROOM): Slot[][] {
  const taken: { from: number; to: number; at: Vec3 }[] = [];
  return days.map(({ hours }, who) => hours.flatMap((hour): Slot[] => {
    const free = (p: Place): boolean => !taken.some((t) => t.from < hour.to && hour.from < t.to && Math.hypot(t.at[0] - p.at[0], t.at[2] - p.at[2]) < (p.thing === 'core' ? 0.05 : apart) && Math.abs(t.at[1] - p.at[1]) < 1.5);
    const wished = fitting(places, hour), core = hour.things?.[0] === 'core' ? places.filter((p) => p.thing === 'core') : [];
    // By the Core there is room for all of them.
    const spot = core[0] ?? wished.find(free) ?? [...fitting(places, HOME_AT_LAST), ...places.filter((p) => p.thing === 'core')].find(free);
    if (!wished.length && !core.length) missed.push(`${who}: ${hour.from} to ${hour.to}, ${hour.room ?? hour.uses?.join(' or ') ?? 'by the Core'}`);
    if (!spot) return [];
    if (spot.thing !== 'core') taken.push({ from: hour.from, to: hour.to, at: spot.at });
    return [{ from: hour.from, to: hour.to, spot: spot.id, doing: suits(hour.doing, spot), ...(hour.with !== undefined && { with: hour.with }), ...(hour.line !== undefined && { line: hour.line }) }];
  }));
}

/** What one really does at a place: nobody types at a sideboard, reads at the stove or waters a window. */
export function suits(doing: Doing, { thing, use, own }: Pick<Place, 'thing' | 'use'> & { own: Pick<Place['own'], 'use' | 'item'> }): Doing {
  if (doing === 'type') return thing === 'desk' ? 'type' : 'read';
  if (doing === 'cook') return own.use === 'stove' || own.use === 'sink' || (thing === 'counter' && use === 'kitchen') ? 'cook' : 'read';
  if (doing === 'water-plants') return thing === 'plants' ? doing : thing === 'window' ? 'look-out' : 'idle';
  if (doing === 'look-out') return thing === 'window' ? doing : 'idle';
  if (doing === 'read' && (own.use === 'stove' || own.use === 'sink' || thing === 'plants' || thing === 'core')) return 'idle';
  return doing;
}

/** What somebody is doing at an hour of the day; null when nothing is planned. */
export const slotAt = (day: readonly Slot[], hour: number): Slot | null => { const h = ((hour % 24) + 24) % 24; return day.find((s) => h >= s.from && h < s.to) ?? null; };
