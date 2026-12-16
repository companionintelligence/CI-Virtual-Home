// One statically rendered card per home, with real links when JavaScript is off.
import { showcase } from '../assets/showcase.js';
import { displayName } from '../assets/home-names.js';
import { esc, nf, type House } from './portal-pages.mts';
import type { FrontFamily } from './portal-front.mts';

export function galleryHomes(houses: readonly House[], families: readonly FrontFamily[]): House[] {
  const rank = new Map(families.map((f, i) => [f.house, i]));
  return [...houses].sort((a, b) => (rank.get(a.id) ?? families.length) - (rank.get(b.id) ?? families.length));
}

export function homeGalleryCards(houses: readonly House[], families: readonly FrontFamily[], curated = false, roomHooks = new Map<string, { id:string; name:string; hook:string; beat:string; alternatives:string[] }>()): string {
  return galleryHomes(houses, families).map((h, i) => {
    const f = families.find(f => f.house === h.id);
    const id = esc(encodeURIComponent(h.id)), name = esc(displayName(h));
    const family = f ? esc(f.title) : 'A home to make your own';
    const feature = curated ? showcase.find(s => s.id === h.id) : undefined;
    const sample = !feature && roomHooks.get(h.id);
    const hook = feature?.hook || (sample && sample.hook);
    const description = esc(feature?.description || f?.tagline || h.style || 'Look around this home in interactive 3D.');
    const facts = [h.storeys ? `${h.storeys} ${h.storeys === 1 ? 'storey' : 'storeys'}` : '', h.areaSqm ? `${nf.format(h.areaSqm)} m²` : ''].filter(Boolean).join(' · ');
    const story = f ? `./family/${esc(f.slug)}` : `./homes/${id}`;
    const tour = `./room-creator.html?mode=view&amp;house=${id}${f?.hasTour ? `&amp;family=${esc(f.slug)}` : ''}`;
    const highlight = feature && f?.hasTour ? `${tour}&amp;beat=${esc(feature.beat)}&amp;entry=gallery` : '';
    const image = feature ? `showcase/${id}` : `thumbs/${id}`;
    const sizes = `(max-width: 640px) 350px, (max-width: 1050px) ${i === 0 ? '100vw' : '50vw'}, ${i < 2 ? '50vw' : '34vw'}`;
    const sources = feature ? ` srcset="./portal/${image}-small.webp 720w, ./portal/${image}.webp 1280w" sizes="${sizes}"` : '';
    // A directory link can show a different app at the same family's stop.
    const example = sample ? ` data-sample="${esc(sample.id)}" data-label="${esc(sample.name)}" data-alternative="${esc(sample.alternatives[0])}" data-person="${esc(f?.personByBeat?.get(sample.beat))}"` : '';
    const full = highlight || sample ? ` data-full="${tour}"` : '';
    const film = feature ? ` data-film="./portal/uncloud/${id}.mp4"` : '';
    const inside = feature ? ` data-inside="./portal/${image}-inside.webp"` : '';
    return `<li class="home-card" data-id="${esc(h.id)}" data-slug="${esc(f?.slug || '')}" data-tour="${highlight || tour}"${full}${example}${inside}${film} data-home="./homes/${id}" data-story="${f ? story : ''}">
      <a class="home-tile" href="${story}" data-campaign aria-label="Explore ${name}${feature ? `, ${esc(feature.hook)}` : ''}">
        <img${sources} src="./portal/${image}.webp" alt="" width="${feature ? 1280 : 640}" height="${feature ? 720 : 360}" decoding="async"${i < 3 ? (i === 0 ? ' fetchpriority="high"' : '') : ' loading="lazy"'}>
        <div class="tile-caption"><p class="tile-family">${family}</p><h2>${name}</h2>
          ${hook ? `<p class="tile-hook">${esc(hook)}</p><span class="tile-arrow"><svg class="i" aria-hidden="true"><use href="#i-out"/></svg></span>` : ''}
          <div class="tile-peek"><div class="tile-peek-inner"><p class="tile-description">${description}</p><p class="home-facts">${esc(facts)}</p><span class="tile-invite">${sample ? 'Try ' + esc(sample.name) : 'Explore home'} <svg class="i" aria-hidden="true"><use href="#i-out"/></svg></span></div></div>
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
