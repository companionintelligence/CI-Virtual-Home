import type { Ctx } from '../context.ts';
import { places, SHEET, CITY } from '../data/county.ts';
import { html, raw, type Html } from '../html.ts';
import { blocks, cityDrawing, countyDrawing, littleHouse } from './county.ts';

interface Destination {
  id: string;
  name: string;
  kind: 'home' | 'office';
  href: string;
  town: string;
}

const symbol = (path: string) => html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;

// Kettle Head has no house-plan illustration. Mark the harbour with its light.
const lighthouse = html`<svg viewBox="0 0 96 72" aria-hidden="true">
  <path d="m4 53 40-18 46 15-41 20z" fill="#8cb798"/>
  <path d="m4 53 45 17 41-20v-4L49 64 4 49z" fill="#ae9477"/>
  <path d="m4 49 40-17 46 14-41 18z" fill="#c8dfaf"/>
  <path d="M21 49V38l25-11 12 5v12L33 55z" fill="#fff9eb"/>
  <path d="M33 55V43l25-11v12z" fill="#d5d0bd"/>
  <path d="m17 39 11-13 26-10 9 17-30 12-6-12z" fill="#226f74"/>
  <path d="M25 51V40l4 2v11z" fill="#bf5835"/>
  <path d="M53 17h14l5 34q-12 8-24 0z" fill="#fff9ed"/>
  <path d="M51 30q9 4 18 0l1 9q-10 4-20 0z" fill="#c85532"/>
  <path d="M61 17h6l5 34q-4 3-10 3z" fill="#5e4c3c" opacity=".24"/>
  <path d="M56 54v-7a2 2 0 0 1 4 0v7zm-4-36v-8l8-7 8 7v8z" fill="#184f52"/>
  <path d="M54 11h12v5H54z" fill="#ffce55"/>
  <path d="M50 18h20M60 10v7M60 3V1" stroke="#154950" stroke-width="2"/>
</svg>`;

/** Share the illustrated geography with the county page. Only playable addresses have markers. */
export function locationMap(ctx: Ctx, items: readonly Destination[]): Html {
  const locations = new Map(items.map(item => [item.id, item]));
  const markers = (city: boolean) => {
    const { w, h } = city ? CITY : SHEET;
    return places.filter(p => !!p.city === city && locations.has(p.id)).map(({ id, at: [x, y], side, town }) => {
      const item = locations.get(id)!;
      // Building labels have a different footprint from the county's town names.
      const label = ['lakecabin', 'familyhouse-nora', 'onestory'].includes(id) ? 'right' : side;
      return html`<a class="place-marker" data-location="${id}" data-kind="${item.kind}" data-side="${label}"
        style="left:${(100*x/w).toFixed(3)}%;top:${(100*y/h).toFixed(3)}%" href="${item.href}" draggable="false"
        aria-label="${item.name}, ${town}. Explore ${item.kind} in 3D">
        ${id === 'coastal-hillside' ? lighthouse : littleHouse(ctx, id)}
        <span>${item.name}<small>${town}</small></span>
      </a>`;
    });
  };
  return html`<div class="location-map">
    <div class="map-switch" role="group" aria-label="Map area">
      <button type="button" data-region="county" aria-pressed="true">${symbol('M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16')}County<span class="map-count"></span></button>
      <button type="button" data-region="city" aria-pressed="false">${symbol('M2 21h20M4 21V7h7v14m0-11h9v11M6 7V3h4v4m-3 5h1m-1 4h1m7-2h1m-1 3h1')}Dunmere<span class="map-count"></span></button>
    </div>
    <div class="map-scale" role="group" aria-label="Map controls">
      <button type="button" data-zoom="out" aria-label="Zoom out" title="Zoom out">${symbol('M5 12h14')}</button>
      <button type="button" data-zoom="in" aria-label="Zoom in" title="Zoom in">${symbol('M5 12h14M12 5v14')}</button>
      <button type="button" data-zoom="reset" aria-label="Reset map view" title="Reset map view">${symbol('M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5M12 10a2 2 0 1 1 0 4a2 2 0 1 1 0-4')}</button>
    </div>
    <div class="map-window" role="group" tabindex="0" aria-label="Map of homes and offices. Use arrow keys to pan, plus and minus to zoom, and Tab to choose a place.">
      <div class="map-pan-x" aria-hidden="true" hidden></div>
      <div class="map-pan-y" aria-hidden="true" hidden></div>
      <div class="map-plane" data-sheet="county">
        ${countyDrawing()}
        <button type="button" class="map-dunmere" aria-label="Show the Dunmere city map">${raw(blocks())}<span>Dunmere ${symbol('M4 12h16m-6-6 6 6-6 6')}</span></button>
        ${markers(false)}
      </div>
      <div class="map-plane" data-sheet="city" hidden>${cityDrawing()}${markers(true)}</div>
    </div>
  </div>`;
}
