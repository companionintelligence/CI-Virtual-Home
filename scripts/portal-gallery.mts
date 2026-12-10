// One statically rendered card per home, with real links when JavaScript is off.
import { displayName } from '../assets/home-names.js';
import { esc, nf, type House } from './portal-pages.mts';
import type { FrontFamily } from './portal-front.mts';

export function galleryHomes(houses: readonly House[], families: readonly FrontFamily[]): House[] {
  const rank = new Map(families.map((f, i) => [f.house, i]));
  return [...houses].sort((a, b) => (rank.get(a.id) ?? families.length) - (rank.get(b.id) ?? families.length));
}

export function homeGalleryCards(houses: readonly House[], families: readonly FrontFamily[]): string {
  return galleryHomes(houses, families).map((h, i) => {
    const f = families.find(f => f.house === h.id);
    const id = esc(encodeURIComponent(h.id)), name = esc(displayName(h));
    const family = f ? esc(f.title) : 'A home to make your own';
    const description = esc(f?.tagline || h.style || 'Look around this home in interactive 3D.');
    const facts = [h.storeys ? `${h.storeys} ${h.storeys === 1 ? 'storey' : 'storeys'}` : '', h.areaSqm ? `${nf.format(h.areaSqm)} m²` : ''].filter(Boolean).join(' · ');
    const story = f ? `./family/${esc(f.slug)}` : `./homes/${id}`;
    const tour = `./room-creator.html?mode=view&amp;house=${id}${f?.hasTour ? `&amp;family=${esc(f.slug)}` : ''}`;
    return `<li class="home-card" data-id="${esc(h.id)}" data-slug="${esc(f?.slug || '')}" data-tour="${tour}" data-home="./homes/${id}" data-story="${f ? story : ''}">
      <a class="home-tile" href="${story}" data-campaign aria-label="Explore ${name}">
        <img src="./portal/thumbs/${id}.webp" alt="" width="640" height="360" decoding="async"${i < 3 ? (i === 0 ? ' fetchpriority="high"' : '') : ' loading="lazy"'}>
        <div class="tile-caption"><p class="tile-family">${family}</p><h2>${name}</h2>
          <div class="tile-peek"><div class="tile-peek-inner"><p class="tile-description">${description}</p><p class="home-facts">${esc(facts)}</p><span class="tile-invite">Explore home <svg class="i" aria-hidden="true"><use href="#i-out"/></svg></span></div></div>
        </div>
      </a>
    </li>`;
  }).join('\n');
}

/** Build-time checks for the gallery replacing the retired hero/chooser contract. */
export function homeGalleryChecks(html: string, houses: readonly House[], families: readonly FrontFamily[]): string[] {
  const errors: string[] = [];
  const ids = [...html.matchAll(/<li class="home-card" data-id="([^"]+)"/g)].map(m => m[1]);
  if (ids.join() !== galleryHomes(houses, families).map(h => h.id).join()) errors.push('index.html: the gallery must contain every home exactly once');
  for (const f of families) if (!html.includes(`href="./family/${esc(f.slug)}"`)) errors.push(`index.html: missing story link for ${f.slug}`);
  for (const h of houses) if (!html.includes(`data-home="./homes/${esc(encodeURIComponent(h.id))}"`)) errors.push(`index.html: missing home link for ${h.id}`);
  if (!html.includes('<dialog class="home-dialog"') || !html.includes('aria-labelledby="detail-title"')) errors.push('index.html: missing labelled home detail dialog');
  if (/<section\b|id="grid-rest"|id="all-homes"|class="site-foot"/.test(html)) errors.push('index.html: the landing page must be one gallery, without marketing sections or a hidden collection');
  return errors;
}
