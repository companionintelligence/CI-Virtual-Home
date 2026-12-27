// A home that opens. In small on a card, whose roof lifts while it is pointed at, and large on a first screen, where it is opened with buttons or by its roof and a sun is moved through four lights.
// Every state is a still, and all of them lie exactly over each other. Without a script it is the first picture; client/lift.ts and client/toy.ts fetch the others once they are wanted.
import { attrs, html, raw } from '../html.ts';
import type { Html, Part } from '../html.ts';
import { tour } from '../context.ts';
import type { Ctx } from '../context.ts';
import type { Home, Person } from '../data/homes.ts';
import type { Moment } from '../data/moments.ts';
import { fitting, zoomOf } from '../data/labels.ts';
import type { Label } from '../data/labels.ts';
import { STATES, above, apart, cuts, parts } from '../data/opened.ts';
import type { Light, Opened, Place } from '../data/opened.ts';
import type { Picture } from '../data/pictures.ts';
import { inRoom, list } from '../data/words.ts';
import { icon } from './icons.ts';
import type { IconName } from './icons.ts';
import { disc, homePicture, img, plate } from './ui.ts';

const NAMES: Record<(typeof STATES)[number], [string, IconName]> = { closed: ['Outside', 'closed'], dollhouse: ['Dollhouse', 'dollhouse'], floors: ['Floors', 'floors'] };
/** Each light's name, how far along the arc the sun is in it, and the sky it stands in: at the top, and over the ground. */
const DAY: Record<Light, { name: string; at: number; sky: [string, string] }> = {
  'overcast-morning': { name: 'Overcast morning', at: .13, sky: ['#b9c6cc', '#e2e8e8'] }, 'bright-midday': { name: 'Bright midday', at: .45, sky: ['#7bbbe2', '#d9eef5'] },
  'golden-hour': { name: 'Golden hour', at: .74, sky: ['#79aed1', '#ffdaad'] }, 'blue-hour': { name: 'Blue hour', at: .92, sky: ['#315486', '#c99a94'] },
};
const FIRST: Light = 'bright-midday';
const file = (p: Picture): string => p.src.split('/').pop()!;

/** A home's picture on a card. From above, with a roof that lifts, or from the street while there is no such pair. */
export function lifting(ctx: Ctx, h: Home, sizes: string): Html {
  const o = above(h.id);
  if (!o) return homePicture(ctx, h, { sizes });
  const [closed, open] = o.casts[0].pictures;
  return html`<div class="cast" data-lift="${file(open)}"${o.shape && html` style="${cuts(o.shape, 10)}"`}>${img(ctx, closed, { sizes })}</div>`;
}

/** Something that marks a place in the opened home. `where`: its place without the roof and with the floors apart, or null where it cannot be seen. */
export interface Mark { where: readonly (Place | null | undefined)[]; cls?: string; /** Who it is for, where something beside the home points at it (`data-points`). */ who?: string; body: Part }
export interface ToyOptions {
  sizes: string; alt: string; /** How much of the picture's width a phone shows. */ seen?: number; /** The first line beside the plate, instead of the home's name. */ name?: string; /** What the line under it says in each state. */ lines: string[];
  marks?: Mark[]; /** What the marks are, for a list of links. Without it they repeat what the page says elsewhere and are left to the eye. */ list?: string;
  /** The link that takes the visitor's view and light along. */ door: string;
}

/** What there is to open of a home on its own page. */
export const openedOf = (h: Home): Opened | null => apart(h.id) ?? above(h.id);
/** How wide the picture is shown on a home's or a family's page: a phone shows its middle, and a home that can be parted is enlarged while it is not. */
export const toySizes = (o: Opened): string => firstSizes(128, 57, 94, zoomOf(o, 1));
/** For a first screen: on a phone, beside the words (the windows styles/front.css and place.css name for that), and under them. */
export const firstSizes = (phone: number, beside: number, under: number, zoom = 1): string => {
  const [p, b, u] = [phone, beside, under].map(n => `${Math.round(n * zoom)}vw`);
  return `(max-width: 640px) ${p}, (min-width: 1181px) ${b}, (min-width: 961px) and (max-height: 900px) ${b}, (max-height: 500px) ${b}, ${u}`;
};
/** Every page shows a home by day. Another light only ever comes from the visitor's own hand. */
const byDay = (o: Opened): Opened['casts'][number] => o.casts.find(c => c.light === FIRST) ?? o.casts[0];
/** The first picture, for the page's preload. */
export const firstOf = (o: Opened): Picture => byDay(o).pictures[0];

function mark({ where, cls = '', who, body }: Mark): Html | null {
  const own = where.map(p => p ?? null), first = own.find(p => p !== null);
  if (!first) return null;
  const [a, b] = [own[0] ?? first, own[1] ?? own[0] ?? first];
  return html`<li class="mark ${cls}"${who && html` data-who="${who}"`} data-in="${own.flatMap((p, i) => (p ? [i + 1] : [])).join(' ')}" style="--x:${a[0]};--y:${a[1]};--x2:${b[0]};--y2:${b[1]}">${body}</li>`;
}
const placeIn = (o: Opened, room: string): (Place | undefined)[] => [o.rooms.dollhouse?.[room], o.rooms.floors?.[room]];
/** Into a room of the 3D home, seen from above without its roof. */
export const lookInto = (ctx: Ctx, h: Home, id: string): string => tour(ctx, { home: h.id, family: h.family.slug, view: 'dollhouse', storey: h.places.find(r => r.id === id)?.storey, room: id });
/** To a moment of the family's story, in the room it is told in. */
export const lookOn = (ctx: Ctx, h: Home, m: Moment): string => tour(ctx, { home: h.id, family: h.family.slug, beat: m.id, view: 'dollhouse', storey: h.places.find(r => r.id === m.place)?.storey });

const CORE = 'Companion Core';
const coreAt = (h: Home, o: Opened): Label => { const [a, b] = placeIn(o, h.family.corePlace); return { text: CORE, more: 15, where: [o.core.dollhouse ?? a, o.core.floors ?? b] }; };
/** Where the Companion Core stands. */
export const coreMark = (h: Home, o: Opened): Mark => ({ where: coreAt(h, o).where, cls: 'mark-core mark-below', body: html`<span>${CORE}</span>` });
const placed = (cls: string, below: boolean, small: boolean): string => [cls, below && 'mark-below', !small && 'mark-more'].filter(Boolean).join(' ');

/** What a visitor looks for first in a home, and what the picture does without: the plan names those too. */
const WANTED = [/kitchen|living|family room|great room|lounge|loft/i, /study|office|library|den\b|workshop|studio|media|play|music|craft|gym/i, /bed|suite|nursery|room$/i, /dining|sun|conservatory|garage/i];
const PLAIN = /bath|shower|toilet|\bwc\b|powder|hall|landing|closet|wardrobe|dressing|laundry|utility|mud|pantry|stair|entry|foyer|vestibule|passage|corridor|store|storage|cupboard|plant/i;
/** The names of the rooms over the opened home, as many as there is space for: the family's own rooms first. Each leads into that room of the 3D home. */
export function roomMarks(ctx: Ctx, h: Home, o: Opened): Mark[] {
  const own = new Set([...h.family.people.map(p => p.place), h.family.corePlace]);
  const rank = (label: string, id: string): number => (own.has(id) ? 0 : 1 + (WANTED.findIndex(w => w.test(label)) + WANTED.length + 1) % (WANTED.length + 1));
  const rooms = h.places.filter((r, i) => (own.has(r.id) || !PLAIN.test(r.label)) && h.places.findIndex(other => other.label === r.label) === i)
    .map(r => ({ id: r.id, text: r.label.replaceAll("'", '’'), where: placeIn(o, r.id) })).sort((a, b) => rank(a.text, a.id) - rank(b.text, b.id));
  return [coreMark(h, o), ...fitting(o, rooms, { taken: [coreAt(h, o)], most: 9 }).map(({ label, below, small }) => ({ where: label.where, cls: placed('mark-room', below, small), body: html`<a href="${lookInto(ctx, h, label.id)}" data-campaign>${label.text}</a>` }))];
}
/** The people of a family over the rooms they use most. */
export function peopleMarks(ctx: Ctx, h: Home, o: Opened): Mark[] {
  const rooms = new Map<string, Person[]>();
  for (const p of h.family.people) if (p.place) rooms.set(p.place, [...(rooms.get(p.place) ?? []), p]);
  const labels = [...rooms].map(([id, people]) => {
    const names = list(people.map(p => p.name)), room = (h.places.find(r => r.id === id)?.label ?? '').replaceAll("'", '’');
    return { id, people, names, room, text: names.length > room.length ? names : room, more: 34 + 18 * (people.length - 1), phone: 36 + 18 * (people.length - 1), where: placeIn(o, id) };
  });
  return [coreMark(h, o), ...fitting(o, labels, { taken: [coreAt(h, o)], most: 9 }).map(({ label, below, small }) => ({
    where: label.where, cls: placed('mark-who', below, small),
    body: html`<a href="${lookInto(ctx, h, label.id)}" data-campaign aria-label="${label.names}, ${label.room}"><span class="discs">${label.people.map(disc)}</span><span><b>${label.names}</b><small>${label.room}</small></span></a>`,
  }))];
}

export function toy(ctx: Ctx, h: Home, o: Opened, { sizes, alt, seen = .78, name = h.name, lines, marks = [], list: label, door }: ToyOptions): Html {
  const base = firstOf(o), states = STATES.slice(0, o.casts[0].pictures.length), { shape } = o, lit = o.casts.length > 1;
  const rising = shape && states.length > 2 ? parts(shape) : [];
  const first = o.casts.findIndex(c => c.pictures[0] === base), ridge = shape?.top.reduce((a, b) => (b[1] < a[1] ? b : a)) ?? [.5, .2];
  return html`<div class="toy${lit ? ' toy-lit' : ''}"${attrs({ 'data-door': door, 'data-casts': JSON.stringify(o.casts.map(c => [c.light, ...c.pictures.map(file)])), 'data-parts': rising.length > 0 && JSON.stringify(rising.map(p => [p.outline ?? '', p.move])) })} style="--zoom:${zoomOf(o, 1).toFixed(3)};--zoom-phone:${zoomOf(o, seen).toFixed(3)}${shape && `;${cuts(shape)}`}">
  ${lit && html`<div class="toy-day needs-js" style="--t:${DAY[FIRST].at}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><linearGradient id="toy-sky" x1="0" y1="0" x2="0" y2="1"><stop class="sky-top"/><stop class="sky-low" offset="1"/></linearGradient><path class="toy-dome" d="M0 100Q50-100 100 100z"/><path class="toy-arc" d="M0 100Q50-100 100 100"/></svg>
    ${o.casts.map(c => html`<i class="toy-tick" style="--t:${DAY[c.light!].at}" data-sky="${DAY[c.light!].sky.join(' ')}" data-name="${DAY[c.light!].name}"></i>`)}
    <input type="range" autocomplete="off" min="0" max="${o.casts.length - 1}" step="1" value="${first}" aria-label="Time of day" aria-valuetext="${DAY[FIRST].name}"><i class="toy-sun"></i><span class="toy-light" aria-hidden="true">${DAY[FIRST].name}</span></div>`}
  <figure class="toy-frame"><div class="toy-view"><div class="toy-plane"><div class="toy-scene"><div class="cast">${img(ctx, base, { sizes, alt, eager: true })}</div></div>${lit && html`<i class="toy-haze"></i>`}
      ${marks.length > 0 && html`<ul class="toy-marks"${label ? html` aria-label="${label}"` : raw(' aria-hidden="true"')}>${marks.map(mark)}</ul>`}<button class="toy-grip needs-js" type="button" tabindex="-1" aria-hidden="true" style="--x:${ridge[0]};--y:${ridge[1]}">${icon('lift')}<span>Lift the roof</span></button></div></div>
    <figcaption>${plate(h.family)}<span class="toy-line"><b>${name}</b><span role="status" data-lines="${JSON.stringify(lines)}">${lines[0]}</span></span>
      <fieldset class="toy-keys needs-js"><legend class="vh">How the home is shown</legend>${states.map((s, i) => html`<label><input type="radio" autocomplete="off" name="view" value="${i}"${i === 0 && raw(' checked')}><span>${icon(NAMES[s][1])}${NAMES[s][0]}</span></label>`)}</fieldset></figcaption></figure>
</div>`;
}

/** How near a person's room is shown, as a share of the picture's own size. */
const NEAR = 2.4;
/** The room a person uses most, close by in the opened home and with them in it: a way into it. Null for a room that cannot be seen from above. */
export function roomView(ctx: Ctx, h: Home, o: Opened, p: Person): Html | null {
  const at = o.rooms.dollhouse?.[p.place];
  if (!at) return null;
  // The window stays inside the picture, with the room a little under its middle: a person's disc stands over the floor.
  const from = at.map((n, i) => Math.min(1 - 1 / NEAR, Math.max(0, n - (i ? .54 : .5) / NEAR))), [x, y] = at.map((n, i) => `${Math.round((n - from[i]) * NEAR * 1000) / 10}%`), [left, top] = from.map(n => `${Math.round(-n * NEAR * 1000) / 10}%`);
  return html`<a class="room-view" href="${lookInto(ctx, h, p.place)}" data-campaign><span class="room-near" style="--near:${NEAR * 100}%;--left:${left};--top:${top}">${img(ctx, byDay(o).pictures[1], { sizes: toySizes(o) })}<i class="room-who" style="left:${x};top:${y}">${disc(p)}</i></span>
    <span class="room-into">${icon('dollhouse')}Look ${inRoom(p.room).replace(/^(in|at|on) /, 'into ')}</span></a>`;
}

/** An opened home as it is by day, with marks in it and nothing to press. */
export function opened(ctx: Ctx, o: Opened, { sizes, alt, marks }: { sizes: string; alt: string; marks: Mark[] }): Html {
  const picture = byDay(o).pictures[1];
  return html`<div class="still" style="--z:${zoomOf(o, 1).toFixed(3)}"><div class="toy-scene">${img(ctx, picture, { sizes, alt })}</div><ul class="toy-marks" data-at="1" aria-hidden="true">${marks.map(mark)}</ul></div>`;
}
