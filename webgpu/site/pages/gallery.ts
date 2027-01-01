import { shared } from '../components/layout.ts';
import { locationMap } from '../components/locationMap.ts';
import { at, tour, type Ctx } from '../context.ts';
import { placeById } from '../data/county.ts';
import { offices } from '../data/directory.ts';
import { homes } from '../data/homes.ts';
import { SITE } from '../data/links.ts';
import { picture, PREVIEW } from '../data/pictures.ts';
import { OFFICES_PUBLIC } from '../data/status.ts';
import { attrs, html, raw } from '../html.ts';
import { frontRedirect } from './galleryRedirect.ts';

const icon = (d: string) => html`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

// Mix homes and offices on the first screen, then keep catalogue order.
const first = ['lakecabin', 'aurora', 'startup-loft', 'flowerycottage', 'shop-backoffice', 'modernhouse-nora'];
const rank = (id: string) => first.includes(id) ? first.indexOf(id) : first.length;
function catalogue(ctx: Ctx) {
  return [
    // The coastal house has a district instead of a family story.
    { id: 'coastal-hillside', name: 'Lantern Quay', kind: 'home' as const, href: at(ctx, 'tour?harbour=village') },
    ...homes.map(({ id, name, family }) => ({ id, name, kind: 'home' as const, href: tour(ctx, { home: id, family: family.slug, entry: 'gallery' }) })),
    ...(OFFICES_PUBLIC ? offices.map(({ id, name }) => ({ id, name, kind: 'office' as const, href: tour(ctx, { office: id, entry: 'gallery' }) })) : []),
  ].sort((a, b) => rank(a.id) - rank(b.id)).map(item => {
    const photo = (item.kind === 'office' && picture(item.id, 'inside')) || picture(item.id, 'wide');
    const place = placeById.get(item.id);
    if (!photo || !place) throw new Error(`Missing gallery photo or location for ${item.id}`);
    return { ...item, photo, town: place.town, area: place.city ? 'Dunmere' : 'County' };
  });
}

export function galleryPage(ctx: Ctx, map: boolean): string {
  const items = catalogue(ctx);
  const title = `${map ? 'Map' : 'Gallery'} · Virtual Homes`, url = SITE + (map ? 'map' : '');
  const description = 'Explore homes and offices in 3D. Choose a place in the gallery or find it on the map.';
  const pin = icon('M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0');
  return html`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="${url}">${shared({ title, description, url, preview: PREVIEW })}
<link rel="icon" href="${at(ctx, 'brand/ci-mark.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${at(ctx, 'portal/icons/apple-touch-icon.png')}">
<link rel="manifest" href="${at(ctx, 'site.webmanifest')}">
<link rel="preload" href="${at(ctx, 'brand/fonts/manrope-latin-var.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${ctx.asset('site/styles/gallery.css')}">
<link rel="stylesheet" href="${ctx.asset('site/styles/locationMap.css')}">
${!map && html`<script data-cfasync="false">${raw(frontRedirect)}</script>`}
<script type="module" src="${ctx.asset('site/client/gallery.ts')}" data-cfasync="false"></script>
</head>
<body>
<header class="toolbar">
  <h1><img src="${at(ctx, 'brand/ci-mark.svg')}" width="34" height="34" alt=""><span>Virtual Homes</span></h1>
  <div class="finder" role="search" hidden>
    <input id="find-place" type="search" placeholder="Place, town or area" aria-label="Find a place, town or area" autocomplete="off" maxlength="80">
    <output for="find-place" aria-live="polite"></output>
    <button type="button" id="next-match" class="ci-icon-button" aria-label="Show next place on map" title="Show next place on map" hidden>${icon('M4 12h16m-7-7 7 7-7 7')}</button>
  </div>
  <nav aria-label="View">
    <a id="gallery-link" href="${at(ctx, '')}"${attrs({ 'aria-current': !map && 'page' })}>${icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')}Gallery</a>
    <a id="map-link" href="${at(ctx, 'map')}"${attrs({ 'aria-current': map && 'page' })}>${icon('M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16')}Map</a>
  </nav>
  <div class="tools">
    <button id="find" class="ci-icon-button" type="button" aria-controls="find-place" aria-expanded="false" aria-label="Find a place" title="Find a place" hidden>
      ${icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6')}
      ${icon('M6 6l12 12M18 6 6 18')}
      <span class="tool-caption" aria-hidden="true">Find</span>
    </button>
    <label class="filter" hidden>
      ${icon('M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z')}
      <span class="tool-caption" aria-hidden="true">Filter</span>
      <select aria-label="Filter places" title="Filter places" id="kind"><option value="">All places</option><option value="home">Homes</option>${OFFICES_PUBLIC && html`<option value="office">Offices</option>`}</select>
      ${icon('m6 9 6 6 6-6')}
    </label>
    <button type="button" id="full" class="ci-icon-button" aria-label="Enter full screen" hidden>
      ${icon('M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5')}
      ${icon('M3 8h5V3M21 8h-5V3M8 21v-5H3M16 21v-5h5')}
      <span class="tool-caption" aria-hidden="true">Full</span>
    </button>
  </div>
</header>
<main>
  <section id="gallery-view" aria-label="Gallery"${attrs({ hidden: map })}>
    ${items.map(({ id, kind, href, photo, name, town, area }, i) => html`<a class="tile" data-id="${id}" data-kind="${kind}" data-area="${area}" href="${href}" aria-label="${name}, ${town}. Explore ${kind} in 3D">
      <img src="${at(ctx, photo.src)}" srcset="${photo.set.map(s => at(ctx, s.src) + ' ' + s.width + 'w').join(', ')}"
        sizes="(min-width: 1680px) 25vw, (min-width: 1000px) 33.34vw, (min-width: 620px) 50vw, 100vw"
        width="${photo.width}" height="${photo.height}" loading="${!map && i < 3 ? 'eager' : 'lazy'}" decoding="async" alt="">
      <span class="caption"><strong>${name}</strong><small>${pin}${town}</small></span>
      <span class="enter">${icon('M4 12h16m-7-7 7 7-7 7')}</span>
    </a>`)}
  </section>
  <section id="map-view" aria-label="Map"${attrs({ hidden: !map })}>${locationMap(ctx, items)}</section>
  <div class="empty" hidden><p>No places found</p><button type="button">Clear filters</button></div>
</main>
</body></html>`.text;
}
