// A home from above: closed, without its roof and with its floors apart, all from one camera, so that one picture can lie exactly over another.
// scripts/render-stills.mjs takes them and writes public/renders/index.json, which says what is where in them. What is missing there is not offered on a page.
import { rendered, stills } from './pictures.ts';
import type { Picture } from './pictures.ts';

/** Shares of a picture's width and height, from the left and the top. */
export type Place = readonly [x: number, y: number];
/** The outline of the closed home: over its roofs, under its lowest floor, and how far above `foot` the roof's edge is. With floors apart also each storey, and how far each and at last the roof
 *  move and grow (`Shape` in src/scene/framing.ts). */
export interface Shape { top: Place[]; foot: Place[]; wall: number; storeys?: Place[][]; lifts?: [dx: number, dy: number, scale: number][] }
/** From morning to evening, as the player names them (src/app/address.ts). */
export const LIGHTS = ['overcast-morning', 'bright-midday', 'golden-hour', 'blue-hour'] as const;
export type Light = (typeof LIGHTS)[number];
export const STATES = ['closed', 'dollhouse', 'floors'] as const;
type State = (typeof STATES)[number];
type Rooms = Record<string, Place>;

/** The pictures of one light, in the order of the states. */
export interface Cast { light: Light | null; pictures: Picture[] }
/** What can be opened of a home: its pictures in each light, and what is where. */
export interface Opened {
  casts: Cast[];
  shape?: Shape; box?: [left: number, top: number, right: number, bottom: number];
  /** Where the rooms and the Companion Core are that can be seen, by state. */ rooms: Partial<Record<State, Rooms>>; core: Partial<Record<State, Place>>;
}

type Files = Partial<Record<State, string>>;
interface Entry {
  above?: Files & { box?: Opened['box']; shape?: Shape; rooms?: Rooms; core?: Place };
  apart?: Files & { box?: Opened['box']; shape?: Shape; rooms?: Opened['rooms']; core?: Opened['core']; lights?: Partial<Record<Light, Files>> };
}
const homes = stills as Record<string, Entry>;

/** The pictures of some states, or null unless every one is there in the same sizes. */
function pictures(files: Files | undefined, states: readonly State[]): Picture[] | null {
  const all = states.map(s => (files?.[s] ? rendered(files[s]) : null));
  const alike = (p: Picture): string => [p.height, ...p.set.map(s => s.width)].join();
  return all.every((p): p is Picture => p !== null && alike(p) === alike(all[0]!)) ? all : null;
}

/** A home closed and without its roof. */
export function above(id: string): Opened | null {
  const e = homes[id]?.above, both = pictures(e, ['closed', 'dollhouse']);
  return e && both ? { casts: [{ light: null, pictures: both }], shape: e.shape, box: e.box, rooms: { dollhouse: e.rooms }, core: { dollhouse: e.core } } : null;
}
/** A home closed, without its roof and with its floors apart, in all four lights or, while those are not there, in one. */
export function apart(id: string): Opened | null {
  const e = homes[id]?.apart;
  if (!e) return null;
  const cast = (light: Light | null, files: Files | undefined): Cast[] => { const all = pictures(files, STATES); return all ? [{ light, pictures: all }] : []; };
  const lit = LIGHTS.flatMap(light => cast(light, e.lights?.[light])), casts = lit.length === LIGHTS.length ? lit : cast(null, e);
  return casts.length ? { casts, shape: e.shape, box: e.box, rooms: e.rooms ?? {}, core: e.core ?? {} } : null;
}

const percent = (n: number, fine = 100): string => `${Math.round(n * 100 * fine) / fine}%`;
const polygon = (points: readonly Place[], fine?: number): string => `polygon(${points.map(p => p.map(n => percent(n, fine)).join(' ')).join(',')})`;
/** The cuts by which a roof is lifted off a picture, as custom properties: `over` is everything above the line where the home meets the ground, `lid` the roof down to its edge, `wall` as far as the edge is
 *  above that line. `fine`: how many parts of a percent count. */
export function cuts({ top, foot, wall }: Shape, fine?: number): string {
  const back = foot.toReversed(), [left, right] = [foot[0], back[0]], edge = foot.map(([x, y]): Place => [x, y - wall]);
  // How far a point is above the roof's edge, which goes on level past both of its ends.
  const above = ([x, y]: Place): number => {
    const i = edge.findIndex(p => p[0] >= x), [a, b] = [edge[Math.max(0, i - 1)], edge[i] ?? edge[edge.length - 1]];
    return (i < 1 ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])) - y;
  };
  const roof = top.flatMap((p, i): Place[] => {
    const next = top[i + 1], here = above(p), there = next ? above(next) : here, t = here / (here - there);
    return [...(here > 0 ? [p] : []), ...(here > 0 !== there > 0 ? [[p[0] + (next[0] - p[0]) * t, p[1] + (next[1] - p[1]) * t] as const] : [])];
  });
  const [from, to] = [roof[0]?.[0] ?? 0, roof[roof.length - 1]?.[0] ?? 0];
  return `--wall:${percent(wall, fine)};--over:${polygon([[0, 0], [1, 0], [1, right[1]], ...back, [0, left[1]]], fine)};--lid:${polygon([...roof, ...edge.filter(p => p[0] > from && p[0] < to).reverse()], fine)}`;
}
/** Each storey that rises when the floors part, and the roof last: its outline in the picture and how far it goes, as CSS. */
export const parts = ({ storeys = [], lifts = [] }: Shape): { outline?: string; move: string }[] => lifts.flatMap(([dx, dy, scale], i) => {
  if (!dx && !dy) return [];
  const own = storeys[i] ?? [], xs = own.map(p => p[0]), ys = own.map(p => p[1]), middle = [xs, ys].map(v => percent((Math.min(...v) + Math.max(...v)) / 2));
  return [{ ...(own.length && { outline: polygon(own) }), move: `--dx:${percent(dx)};--dy:${percent(dy)};--grow:${scale}${own.length ? `;transform-origin:${middle.join(' ')}` : ''}` }];
});
