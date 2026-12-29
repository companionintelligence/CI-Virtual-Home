// The county drawn from its data (data/county.ts), in the manner of the little houses: flat colours, light from the left. The same data gives the same drawing.
// The land is one svg without words; the places on it are links with their little house, so that they can be reached with the keyboard and read aloud.
import { CITY, SHEET, growth, land, leadOf, places, town } from '../data/county.ts';
import type { Place, XY } from '../data/county.ts';
import { houseOf } from '../data/houses.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { html, raw } from '../html.ts';
import type { Html } from '../html.ts';

const n = (v: number): string => String(Math.round(v));
/** A line through all its points, rounded. */
export function curve(points: readonly XY[], closed = false): string {
  const at = (i: number): XY => (closed ? points[(i + points.length) % points.length] : points[Math.max(0, Math.min(points.length - 1, i))]), last = closed ? points.length : points.length - 1;
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < last; i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; }
  return closed ? `${d}z` : d;
}
const straight = (points: readonly XY[]): string => `M${points.map(q => `${q[0]} ${q[1]}`).join('L')}`;
/** The width of a house on the sheet, and how far its name reaches. */
const HOUSE = 92, half = HOUSE / 2;
const ground = (q: Place): [number, number, number, number] => (q.side === 'below' ? [q.at[0] - 66, q.at[1] - 42, q.at[0] + 66, q.at[1] + 72] : q.side === 'right' ? [q.at[0] - half - 6, q.at[1] - 42, q.at[0] + 176, q.at[1] + 36] : [q.at[0] - 176, q.at[1] - 42, q.at[0] + half + 6, q.at[1] + 36]);
const samples = (points: readonly XY[]): XY[] => points.slice(1).flatMap((b, i) => { const a = points[i], k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14); return Array.from({ length: k }, (_, j): XY => [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); });

function scatter(): string {
  const taken = places.filter(q => !q.city).map(ground), lines = [...land.sedge, ...land.side, ...land.lakes, land.rail, ...land.roads, land.coast].flatMap(l => samples(l)), put: XY[] = [];
  let seed = 7;
  const next = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const free = ([x, y]: XY): boolean => x > 14 && x < SHEET.w - 14 && y > 16 && y < SHEET.h - 14 && !taken.some(t => x > t[0] - 10 && x < t[2] + 10 && y > t[1] && y < t[3] + 14) && !lines.some(l => Math.hypot(l[0] - x, l[1] - y) < 19) && !put.some(o => Math.hypot(o[0] - x, (o[1] - y) * 1.5) < 26) && !(x > 300 && x < 560 && y > 700 && y < 905);
  const inWater = (x: number, y: number): boolean => land.lakes.some(l => inside(l, x, y)) || !inside([...land.coast, [1500, 1000], [1500, -100], [78, -100]], x, y);
  const marks = growth.flatMap(([mark, x, y, rx, ry, count]) => {
    const own: [string, number, number][] = [];
    for (let i = 0; i < count * 8 && own.length < count; i++) {
      const a = next() * Math.PI * 2, r = Math.sqrt(next()), at: XY = [x + Math.cos(a) * r * rx, y + Math.sin(a) * r * ry];
      if (free(at) && !inWater(...at)) { put.push(at); own.push([mark, ...at]); }
    }
    return own;
  });
  // What stands further down stands in front.
  return marks.sort((a, b) => a[2] - b[2]).map(([mark, x, y]) => `<use href="#c-${mark}" x="${n(x)}" y="${n(y)}"/>`).join('');
}
const inside = (ring: readonly XY[], x: number, y: number): boolean => ring.reduce((is, [ax, ay], i) => { const [bx, by] = ring[(i + ring.length - 1) % ring.length]; return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !is : is; }, false);

const SYMBOLS = `<symbol id="c-hill" overflow="visible"><path d="M-22 6Q-8-13 0-13T24 6z" fill="#b9bfa0"/><path d="M0-13Q8-13 24 6H8Q6-8 0-13z" fill="#a3aa8c"/></symbol>
<symbol id="c-tree" overflow="visible"><path d="M0 0v7" stroke="#7a5a3c" stroke-width="2"/><circle cy="-5" r="8" fill="#5e9a6c"/><path d="M0-13a8 8 0 0 1 0 16q5-8 0-16z" fill="#47805a"/></symbol>
<symbol id="c-pine" overflow="visible"><path d="M0 2v5" stroke="#7a5a3c" stroke-width="2"/><path d="M0-17 7 3H-7z" fill="#4d8262"/><path d="M0-17 7 3H1z" fill="#376a50"/></symbol>
<symbol id="c-field" overflow="visible"><path d="M-20 0 0-10 20 0 0 10z" fill="#e6d79c"/><path d="M-15-2.500 5 7.500M-10-5 10 5M-5-7.500 15 2.500" stroke="#c9b571" stroke-width="1.500"/></symbol>
<symbol id="c-vine" overflow="visible"><path d="M-18 6-10-6M-9 8-1-6M0 8 8-6M9 8 17-5" stroke="#5e8a4c" stroke-width="3.500" stroke-dasharray="3 2"/></symbol>
<symbol id="c-reed" overflow="visible"><path d="M-7 5-9-6M-2 5v-14M3 5 5-8M8 5l3-9" stroke="#8a9a56" stroke-width="2"/></symbol>
<symbol id="c-gorse" overflow="visible"><path d="M-9 4q1-9 9-9t9 9z" fill="#9a9a58"/><circle cx="-3" r="1.800" fill="#e9b93e"/><circle cx="3" cy="-2" r="1.800" fill="#e9b93e"/></symbol>`.replace(/(\.\d)00/g, '$1');

/** A little house for the places that have no drawing of their own: a workshop with one red door. */
const WORKSHOP = '<svg class="workshop" viewBox="0 0 150 104" aria-hidden="true"><path d="M4 66 76 34l70 26-72 38z" fill="#bcdcb9"/><path d="M4 66v4l70 32v-4zM146 60v4l-72 38v-4z" fill="#a58a63"/><path d="M26 58V36l44 16v28z" fill="#efeae2"/><path d="M70 80V52l48-22v24z" fill="#dcd8cf"/><path d="m22 36 48-22 50 15-50 24z" fill="#765a24"/><path d="m70 53 50-24v3L70 57 22 39v-3z" fill="#5c451a"/><path d="M80 75V58l10-4v17z" fill="#bc3e0e"/><path d="m32 45 12 4v12l-12-5zM49 51l12 5v12l-12-5zM98 52l12-5v11l-12 6z" fill="#9cc6d3"/></svg>';
export const littleHouse = (ctx: Ctx, id: string): Html => { const own = houseOf(id); return own ? html`<img src="${at(ctx, own.src)}" alt="" width="${own.width}" height="${own.height}" loading="lazy" decoding="async">` : html`${raw(WORKSHOP)}`; };

const pins = (ctx: Ctx, of: readonly Place[], sheet: { w: number; h: number }): Html => html`${of.map((q) => {
  const lead = leadOf(q.id), inner = html`${littleHouse(ctx, q.id)}<span><b>${q.town}</b>${lead && html` ${lead.name}`}</span>`, where = raw(` class="pin pin-${q.side}" data-pin="${q.id}" style="left:${(q.at[0] / sheet.w * 100).toFixed(1)}%;top:${(q.at[1] / sheet.h * 100).toFixed(1)}%"`);
  return lead ? html`<li><a href="${at(ctx, lead.path)}" data-campaign${where}>${inner}</a></li>` : html`<li><span${where}>${inner}</span></li>`;
})}`;

export function countyDrawing(): Html {
  const coast = curve(land.coast), shore = `${coast}L1500 -90L60 -90z`;
  const draw = `<svg viewBox="0 0 ${SHEET.w} ${SHEET.h}" aria-hidden="true">${SYMBOLS}<clipPath id="c-land"><path d="${shore}"/></clipPath>
<path d="${shore}" fill="none" stroke="#bfe0e2" stroke-width="44"/><path d="${shore}" fill="none" stroke="#d3ebe9" stroke-width="20"/><path d="${shore}" fill="#d7e6c8" stroke="#f1e2bd" stroke-width="7"/>
<filter id="c-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter><g clip-path="url(#c-land)"><g filter="url(#c-soft)"><path d="${curve(land.moor, true)}" fill="#cfcfb4"/><path d="${curve(land.low, true)}" fill="#e2e6b8"/><path d="${curve(land.red, true)}" fill="#ecc9a4"/></g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#fbf6ea" stroke-width="5">${land.roads.map(r => `<path d="${curve(r)}"/>`).join('')}</g>
<g stroke="#8cc8d2">${land.side.map((s, i) => `<path d="${curve(s)}" stroke-width="${i === 1 ? 4 : 6}"${i === 1 ? ' stroke-dasharray="14 9"' : ''}/>`).join('')}${land.sedge.map((s, i) => `<path d="${curve(s)}" stroke-width="${[5, 9, 14][i]}"/>`).join('')}</g></g>
<g fill="#8cc8d2" stroke="#f1e2bd" stroke-width="3">${land.lakes.map(l => `<path d="${curve(l, true)}"/>`).join('')}</g></g>
<path d="${curve(land.ferry)}" stroke="#fff" stroke-width="2.500" stroke-dasharray="5 6" fill="none"/><path d="m806 232 18-8 14 5-17 9z" fill="#fffaf2"/><path d="m813 228 9-4 6 2-9 5z" fill="#0a6358"/>
<g fill="none"><path d="${curve(land.rail)}" stroke="#4a2f26" stroke-width="3"/><path d="${curve(land.rail)}" stroke="#4a2f26" stroke-width="11" stroke-dasharray="2 11"/></g>
<g fill="none" stroke="#4a2f26" stroke-width="3"><path d="M626 802q24-26 52 0M618 802h68M634 802v-10M646 802v-15M658 802v-15M670 802v-10"/></g>
${scatter()}</svg>`.replace(/(\.\d)00"/g, '$1"');
  return raw(draw);
}

export function countyMap(ctx: Ctx): Html {
  return html`<div class="map-frame" tabindex="0" role="group" aria-label="A map of the county" data-map><div class="map map-county">${countyDrawing()}
  <a class="map-city" href="#dunmere-map" style="left:30.4%;top:75.2%">${raw(blocks())}<span><b>Dunmere</b> the city</span></a>
  <ul>${pins(ctx, places.filter(q => !q.city), SHEET)}</ul></div></div>`;
}
/** The city from afar: a heap of roofs and one crane. */
export const blocks = (): string => {
  const box = (x: number, y: number, h: number, roof: string): string => `<path d="M${x} ${y}v${-h}l14 6v${h}z" fill="#efeae2"/><path d="M${x + 14} ${y + 6}v${-h}l14-6v${h}z" fill="#d6d1c6"/><path d="m${x} ${y - h} 14-6 14 6-14 6z" fill="${roof}"/>`;
  return `<svg viewBox="0 0 170 92" aria-hidden="true">${[[52, 40, 20, '#2f8a87'], [84, 36, 30, '#26787a'], [112, 44, 16, '#2f8a87'], [30, 54, 16, '#26787a'], [66, 54, 24, '#765a24'], [98, 58, 20, '#2f8a87'], [128, 60, 14, '#26787a'], [14, 68, 12, '#2f8a87'], [48, 72, 18, '#2f8a87'], [82, 74, 14, '#bc3e0e'], [114, 76, 12, '#26787a']].map(b => box(...b as [number, number, number, string])).join('')}<path d="M24 66V22M10 28 24 18l34 8M24 22l34 4M10 28h14" stroke="#4a2f26" stroke-width="2.4" fill="none"/></svg>`;
};

export function cityDrawing(): Html {
  const city = places.filter(q => q.city), rows: string[] = [];
  // Streets of small roofs between the addresses, on a slanted grid.
  const taken = city.map(ground), water = [...samples(town.canal), ...samples(town.tram)], crane = town.crane;
  for (let y = 40; y < 560; y += 34) for (let x = 20 + (y / 34 % 2) * 32; x < CITY.w; x += 64) {
    if (taken.some(t => x > t[0] - 20 && x < t[2] + 16 && y > t[1] - 4 && y < t[3] + 22) || water.some(w => Math.hypot(w[0] - x, w[1] - y) < 26) || inside(town.basin, x, y + 20) || Math.hypot(town.cathedral[0] - x, town.cathedral[1] - y) < 62 || Math.hypot(town.tower[0] - x, town.tower[1] - y) < 40) continue;
    const kind = (x * 7 + y * 13) % 11;
    rows.push(`<use href="#t-${kind < 2 ? 'green' : kind < 6 ? 'a' : 'b'}" x="${n(x)}" y="${n(y)}"/>`);
  }
  const draw = `<svg viewBox="0 0 ${CITY.w} ${CITY.h}" aria-hidden="true"><symbol id="t-a" overflow="visible"><path d="M-22 0v-9L-2 0v10z" fill="#f3eee5"/><path d="M-2 10V0l22-10V0z" fill="#ddd7cb"/><path d="m-22-9 21-9 21 8L-2 0z" fill="#cdb9a0"/></symbol><symbol id="t-b" overflow="visible"><path d="M-20 0v-14L0-6V9z" fill="#f3eee5"/><path d="M0 9V-6l18-8V1z" fill="#ddd7cb"/><path d="m-20-14 19-8 19 8L0-6z" fill="#b9a58f"/></symbol><symbol id="t-green" overflow="visible"><circle cx="-9" cy="-5" r="8" fill="#6fa678"/><circle cx="6" cy="-2" r="9" fill="#5e9a6c"/></symbol>
<rect width="${CITY.w}" height="${CITY.h}" fill="#e9e3d6"/><path d="${curve([[-20, 620], [120, 440], [330, 270], [520, 90], [800, 20], [1000, 60], [900, 250], [760, 440], [500, 500], [240, 560]], true)}" fill="#f1ebdf"/>
<path d="${straight(town.river)}z" fill="#8cc8d2"/><path d="${straight(town.river)}" fill="none" stroke="#bdb4a3" stroke-width="9"/><path d="${straight(town.basin)}z" fill="#8cc8d2" stroke="#bdb4a3" stroke-width="6"/>
<path d="${curve(town.canal)}" fill="none" stroke="#bdb4a3" stroke-width="26"/><path d="${curve(town.canal)}" fill="none" stroke="#8cc8d2" stroke-width="17"/>
${rows.join('')}
<path d="${curve(town.bus)}" fill="none" stroke="#765a24" stroke-width="3" stroke-dasharray="8 7"/>
<path d="${curve(town.tram)}" fill="none" stroke="#fffaf2" stroke-width="10" stroke-linejoin="round"/><path d="${curve(town.tram)}" fill="none" stroke="#bc3e0e" stroke-width="4" stroke-linejoin="round"/><g fill="#fffaf2" stroke="#bc3e0e" stroke-width="3">${town.stops.map(i => town.tram[i]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join('')}</g>
<g transform="translate(${town.tower.join(' ')})"><path d="M-8 26v-60l8 3v60z" fill="#f3eee5"/><path d="M0 29v-60l8-4v60z" fill="#d6d1c6"/><path d="m-8-34 8-20 8 19-8 4z" fill="#2f8a87"/><circle cx="-4" cy="-22" r="3" fill="#4a2f26"/></g>
<g transform="translate(${town.cathedral.join(' ')})"><path d="M-46 14v-22L16 14v24z" fill="#f3eee5"/><path d="M16 38V14l22-12v24z" fill="#ddd7cb"/><path d="m-46-8 22-24L38 2 16 14z" fill="#26787a"/><path d="M-58 12v-58l12 4v58zM-46 16v-58l10-5v58z" fill="#e6e0d4"/><path d="m-58-46 10-28 12 27-10 5z" fill="#1f6668"/></g>
<g transform="translate(${crane.join(' ')})" fill="none" stroke="#4a2f26" stroke-width="5"><path d="M-14 8-6-92M14 8 6-92M-12-20h24M-10-50h20M-8-80h16"/><path d="m-46-96 52-22 104 26M-46-96H6l104 4M6-118v26" stroke-width="4"/><path d="M92-92v46" stroke-width="2"/></g></svg>`;
  return raw(draw);
}

export function cityMap(ctx: Ctx): Html {
  return html`<div class="map-frame" tabindex="0" role="group" aria-label="A map of Dunmere" data-map id="dunmere-map"><div class="map map-town">${cityDrawing()}<ul>${pins(ctx, places.filter(q => q.city), CITY)}</ul></div></div>`;
}
