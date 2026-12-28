import { TITLE_MAX, TWITTER_SITE, ldScript, orgLd, siteLd } from '../../../scripts/portal-pages.mts';
import { SIGNOFF } from '../../../assets/story/types.ts';
import { html, raw } from '../html.ts';
import type { Html, Part } from '../html.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { claim, disclosure } from '../data/claims.ts';
import { count } from '../data/pairs.ts';
import { homes } from '../data/homes.ts';
import { offices } from '../data/directory.ts';
import { shownLives } from '../data/lives.ts';
import { COMPANY, SITE, links } from '../data/links.ts';
import { CAMPAIGN } from '../data/repo.ts';
import { OFFICES_PUBLIC } from '../data/status.ts';
import type { Picture } from '../data/pictures.ts';
import { icon, mark, sprite } from './icons.ts';
import { button, house } from './ui.ts';

export type Place = 'homes' | 'village' | 'people' | 'county' | 'apps' | 'offices' | '';
export interface Page {
  /** The page's address without a leading slash or `.html`: '' for the front page. */ path: string;
  title: string; description: string;
  /** The link preview: a JPEG from the site's root, 1200 by 630. */ preview: { src: string; alt: string };
  place: Place;
  /** Source paths of the page's own style and script, beside the ones every page has. */ styles?: string[]; scripts?: string[];
  /** The page's largest picture on its first screen. */ hero?: { picture: Picture; sizes: string; media?: string }[];
  /** More structured data, beside the site and its publisher. */ ld?: object[];
  /** Out of every search; a draft's links are not followed either. */ noindex?: 'follow' | 'nofollow';
  /** Runs before anything is drawn: a page that sends some addresses on. */ first?: string;
  body: Html;
  /** Disclosures it owes beside the ones every footer prints. */ fine?: string[];
  /** Where this page's own facts come from. */ footNote?: Part;
}

/** Whom a page shows, by the labels it owes: families, companies, or both. Its gold bar, its captions and its footer speak of them. */
const shows = (page: Page): { families: boolean; companies: boolean } => ({ families: !!page.fine?.includes('fictional-family'), companies: !!page.fine?.includes('fictional-company') });

/** The phrases the gold bar carries: approved lines only, in the words of claims.json. */
const TICKER = [claim('hub-count'), claim('local-by-default'), claim('memory-optin'), SIGNOFF];
const ticker = (page: Page): Html => {
  const { families, companies } = shows(page), all = [families && disclosure('fictional-family'), companies && disclosure('fictional-company'), families && count, ...TICKER].filter(Boolean);
  const run = (hidden: boolean): Html => html`<ul class="ticker-run"${hidden && raw(' aria-hidden="true"')}>${all.map(t => html`<li>${t}</li>`)}</ul>`;
  return html`<div class="ticker" role="region" aria-label="In short"><div class="ticker-track">${run(false)}${run(true)}</div>
  <button class="ticker-pause needs-js" type="button" data-ticker aria-pressed="false" aria-label="Pause the moving text">${icon('pause')}${icon('play')}</button></div>`;
};

function header(ctx: Ctx, place: Place): Html {
  const nav: [string, string, Place][] = [['Homes', '#homes', 'homes'], ['Village', 'village', 'village'], ['People', 'people', 'people'], ['County', 'county', 'county'], ['Apps', 'apps', 'apps'], ...(OFFICES_PUBLIC ? [['Offices', 'workplace', 'offices'] as [string, string, Place]] : [])];
  const inside = (cls: string): Html => html`${nav.map(([label, path, id]) =>
    html`<a class="${cls}" href="${at(ctx, path)}" data-campaign${id === place && raw(' aria-current="true"')}>${label}</a>`)}<a class="${cls}" href="${links.docs}" target="_blank" rel="noopener">Docs</a>`;
  return html`<header class="bar"><div class="bar-in">
    <a class="bar-brand" href="${links.site}" aria-label="${COMPANY}"><img src="${at(ctx, 'brand/ci-lockup.svg')}" alt="" width="165" height="52"></a>
    <a class="bar-site" href="${at(ctx, '')}" data-campaign>Virtual homes</a>
    <nav class="bar-nav" aria-label="Site">${inside('bar-link')}</nav>
    <div class="bar-ways"><a class="btn btn-primary bar-buy" href="${links.core}"><span class="long">Buy Companion Core</span><span class="short">Buy Core</span></a>
    <a class="btn btn-secondary bar-get" href="${links.download}"><span class="long">Download Companion</span><span class="short">Download</span></a></div>
    <details class="bar-more"><summary aria-label="Menu">${icon('menu')}</summary><nav aria-label="Menu">${inside('bar-item')}<a class="bar-item bar-item-way" href="${links.core}">Buy Companion Core</a><a class="bar-item bar-item-way" href="${links.download}">Download Companion Hub</a></nav></details>
  </div></header>`;
}

const SOCIAL = [
  ['discord', 'Discord', 'https://discord.com/invite/yQp9hwpzAa'], ['github', 'GitHub', 'https://github.com/companionintelligence'],
  ['youtube', 'YouTube', 'https://youtube.com/@companionintelligence'], ['x', 'X', 'https://x.com/companionintel'],
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/company/companionintelligence/'],
] as const;

// What every page owes, because every page names products, shows apps and quotes written scenes. The first group is about the drawings in the tours and
// says so: the product pictures on these pages are the ones ci.computer publishes. test/copy.test.ts holds each page to assets/story/fine-print.ts.
const SCENES = ['fictional-family', 'fictional-company', 'scripted-scenes', 'stylised-art', 'synthetic-voice'];
const ALWAYS = ['scripted-scenes', 'stylised-art'];
const NAMES = ['launch-not-offer', 'apps-availability', 'third-party-apps', 'attribution-agents', 'names-logos-owners'];
const fine = (ids: readonly string[]): Html => html`${ids.map(id => html`<p data-fine="${id}">${disclosure(id)}</p>`)}`;

/** The caption of a real screenshot is written for a family's page. */
const CAPTION = 'Not a recording of this family.';
const captioned = (page: Page): string => {
  const { families, companies } = shows(page);
  return companies ? page.body.text.replaceAll(CAPTION, families ? 'Not a recording of a family or company on this site.' : 'Not a recording of this company.') : page.body.text;
};

function footer(ctx: Ctx, page: Page): Html {
  const { families, companies } = shows(page);
  const column = (title: string, items: [string, string][]): Html => html`<nav class="foot-col" aria-label="${title}"><h2>${title}</h2><ul>${items.map(([label, href]) =>
    html`<li><a href="${href}"${!/^https?:/.test(href) && raw(' data-campaign')}>${label}</a></li>`)}</ul></nav>`;
  return html`<footer class="foot"><div class="wrap">
    <div class="foot-top">
      <div class="foot-brand"><img src="${at(ctx, 'brand/ci-lockup-white.svg')}" alt="${COMPANY}" width="190" height="60" loading="lazy">
        <p>${claim('promise-small-team')}</p>
        <ul class="foot-social">${SOCIAL.map(([id, label, href]) => html`<li><a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}">${mark(id)}</a></li>`)}</ul></div>
      ${column('Products', [['Companion Core', links.core], ['Companion Hub', links.hub], ['Companion Memory', links.memory], ['Companion Scan', links.scan], ['Companion Compass', links.compass], ['Server on a stick', links.stick]])}
      ${column('Explore', [['Virtual homes', at(ctx, '')], ['Find somebody like you', at(ctx, 'people')], ['The county', at(ctx, 'county')], ['Apps and what they do', at(ctx, 'apps')], ...(shownLives.some(l => l.userStories.length) ? [['What each of them was after', at(ctx, 'user-stories')] as [string, string]] : []), ...(OFFICES_PUBLIC ? [['Offices', at(ctx, 'workplace')] as [string, string]] : []), ['Companion Hub store', links.store]])}
      ${column(COMPANY, [['ci.computer', links.site], ['Docs', links.docs], ['Privacy', links.privacy], ['Terms', links.terms]])}
    </div>
    <details class="foot-index"><summary>${OFFICES_PUBLIC ? 'Every home and office' : 'Every home'} ${icon('down')}</summary>
      <ul>${homes.map(h => html`<li>${house(ctx, h)}<a href="${at(ctx, `homes/${h.id}`)}" data-campaign>${h.name}</a><a href="${at(ctx, `family/${h.family.slug}`)}" data-campaign>${h.family.label}</a></li>`)}
      ${OFFICES_PUBLIC && offices.map(o => html`<li><a href="${at(ctx, `workplace?space=${o.id}`)}" data-campaign>${o.name}</a></li>`)}</ul></details>
    <div class="foot-fine">
      <div><h2>In the 3D ${[families && 'homes', companies && 'offices'].filter(Boolean).join(' and ')}</h2>${fine(SCENES.filter(id => ALWAYS.includes(id) || page.fine?.includes(id)))}</div>
      <div><h2>Products and names</h2>${fine([...NAMES, ...(page.fine ?? []).filter(id => !SCENES.includes(id))])}</div>
      ${page.footNote && html`<div><h2>This page</h2>${page.footNote}</div>`}
    </div>
    <p class="foot-legal"><span>© 2026 LifeScope Inc., DBA Companion Intelligence.</span><a href="${links.privacy}">Privacy</a><a href="${links.terms}">Terms</a></p>
  </div></footer>`;
}

/** The last thing a page says: the sign-off and the three ways on. */
export const closing = (lines: { title?: string; body: Part }): Html => html`<section class="closing" aria-labelledby="closing-title"><div class="wrap">
  <h2 class="title" id="closing-title">${lines.title ?? SIGNOFF}</h2><p class="lede">${lines.body}</p>
  <p class="actions">${button(links.core, 'Buy Companion Core')}${button(links.download, 'Download Companion Hub', { look: 'secondary' })}${button(links.store, 'Browse the store', { look: 'link' })}</p>
</div></section>`;

export const titleOf = (name: string): string =>
  [`${name} · Virtual homes · ${COMPANY}`, `${name} · Virtual homes`].find(t => t.length <= TITLE_MAX) ?? name;

/** How a link to a page looks where it is shared. Some apps read only the first 4 KB of a page, so these come early. */
export function shared(o: { title: string; description: string; preview: Page['preview']; url?: string }): Html {
  const image = new URL(o.preview.src, SITE).href;
  return html`<meta property="og:type" content="website">
<meta property="og:site_name" content="${COMPANY}">
<meta property="og:title" content="${o.title}">
<meta property="og:description" content="${o.description}">
${o.url && html`<meta property="og:url" content="${o.url}">\n`}<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${o.preview.alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="${TWITTER_SITE}">
<meta name="twitter:title" content="${o.title}">
<meta name="twitter:description" content="${o.description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${o.preview.alt}">`;
}

export function document(ctx: Ctx, page: Page): string {
  const url = new URL(page.path, SITE).href;
  const styles = ['site/styles/site.css', ...(page.styles ?? [])];
  const scripts = ['site/client/site.ts', ...(page.scripts ?? [])];
  const preload = (page.hero ?? []).map(h => html`<link rel="preload" as="image" href="${at(ctx, h.picture.src)}"${h.picture.set.length > 1 &&
    html` imagesrcset="${h.picture.set.map(s => `${at(ctx, s.src)} ${s.width}w`).join(', ')}" imagesizes="${h.sizes}"`}${h.media && html` media="${h.media}"`} fetchpriority="high">\n`);
  const main = `${ticker(page)}\n${header(ctx, page.place)}\n<main id="main" tabindex="-1">\n${captioned(page)}\n</main>\n${footer(ctx, page)}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script data-cfasync="false">document.documentElement.className=navigator.connection?.saveData||matchMedia('(prefers-reduced-data:reduce)').matches?'js lean':'js'</script>
${html`<title>${page.title}</title>
<meta name="description" content="${page.description}">
${page.noindex ? html`<meta name="robots" content="noindex, ${page.noindex}">\n` : html`<link rel="canonical" href="${url}">\n`}${shared({ ...page, url })}
<meta name="theme-color" content="#7f6128">
<link rel="icon" href="${at(ctx, 'brand/ci-mark.svg')}" type="image/svg+xml">
<link rel="icon" href="${at(ctx, 'portal/icons/favicon.ico')}" sizes="48x48">
<link rel="apple-touch-icon" href="${at(ctx, 'portal/icons/apple-touch-icon.png')}">
<link rel="manifest" href="${at(ctx, 'site.webmanifest')}">
${preload}<link rel="preload" href="${at(ctx, 'brand/fonts/manrope-latin-var.woff2')}" as="font" type="font/woff2" crossorigin>
${styles.map(s => html`<link rel="stylesheet" href="${ctx.asset(s)}">\n`)}`}${page.first ? `<script data-cfasync="false">${page.first}</script>\n` : ''}<script src="${ctx.asset(CAMPAIGN)}" defer data-cfasync="false"></script>
${scripts.map(s => `<script type="module" src="${ctx.asset(s)}" data-cfasync="false"></script>`).join('\n')}
${ldScript([orgLd(SITE), siteLd(SITE), ...(page.ld ?? [])])}
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
${sprite(main)}
${main}
</body>
</html>
`;
}

/** A page's own entry in the structured data, and where it sits. */
export function pageLd(path: string, title: string, description: string, image: string, trail: string): object[] {
  const url = new URL(path, SITE).href;
  return [{
    '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description, inLanguage: 'en', isPartOf: { '@id': `${SITE}#website` },
    primaryImageOfPage: { '@type': 'ImageObject', url: new URL(image, SITE).href, width: 1200, height: 630 }, breadcrumb: { '@id': `${url}#breadcrumb` },
  }, {
    '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
    itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Virtual homes', item: SITE }, { '@type': 'ListItem', position: 2, name: trail, item: url }],
  }];
}
