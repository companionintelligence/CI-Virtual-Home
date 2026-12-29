// Editorial source for authoring and story checks. See publish.ts for public routes.
// The full collection as text: every page, and the files beside them. Pure functions of the repository's data, so two builds of one tree are the same bytes.
import fs from 'node:fs';
import path from 'node:path';
import type { Ctx } from './context.ts';
import { document, shared } from './components/layout.ts';
import { checked, listing, privacyLabel } from './data/apps.ts';
import { appStories, hasRoom, offices, placeName, sceneStories } from './data/directory.ts';
import { HAS_YEAR } from './data/county.ts';
import { homeByFamily, homeById, homes } from './data/homes.ts';
import { pathOf, shownLife, shownLives } from './data/lives.ts';
import { SITE } from './data/links.ts';
import { PREVIEW, picture, render } from './data/pictures.ts';
import { ROOT } from './data/repo.ts';
import { OFFICES_PUBLIC } from './data/status.ts';
import { appsPage } from './pages/apps.ts';
import { countyPage, yearPage } from './pages/county.ts';
import { doorPage } from './pages/door.ts';
import { familyPage } from './pages/family.ts';
import { lifePage } from './pages/life.ts';
import { villagePage } from './pages/village.ts';
import { frontPage } from './pages/front.ts';
import { homePage } from './pages/home.ts';
import { missingPage } from './pages/missing.ts';
import { peoplePage } from './pages/people.ts';
import { HAS_WANTS, wantsPage } from './pages/wants.ts';
import { workplacePage } from './pages/workplace.ts';

export { CAMPAIGN } from './data/repo.ts';
/** Every address the generator answers, without a leading slash. '404' is what any other one gets. */
export const routes: readonly string[] = ['', 'village', 'apps', 'workplace', 'people', 'county', ...(HAS_YEAR ? ['county-year'] : []), ...(HAS_WANTS ? ['user-stories'] : []), ...homes.map(h => `homes/${h.id}`), ...homes.map(h => `family/${h.family.slug}`),
  // A household whose home is new here, and the companies: they have a page once they have a life to show.
  ...shownLives.filter(l => !homeByFamily.has(l.slug) && (l.kind === 'family' || OFFICES_PUBLIC)).map(l => pathOf(l.slug)), '404', 'room-creator'];
/** The addresses a search may list. */
export const listed: readonly string[] = routes.filter(r => r !== '404' && r !== 'room-creator' && (OFFICES_PUBLIC || r !== 'workplace'));
export type Asset = (source: string, root: string) => string;
const rootOf = (route: string): string => (route === '404' ? '/' : route.includes('/') ? '../' : './');

/** One page's HTML, or null for an address there is no page at. */
export function renderPage(route: string, asset: Asset): string | null {
  const root = rootOf(route), ctx: Ctx = { root, asset: source => asset(source, root) };
  const [folder, id] = route.split('/');
  if (route === '') return document(ctx, frontPage(ctx));
  if (route === 'village') return document(ctx, villagePage(ctx));
  if (route === 'apps') return document(ctx, appsPage(ctx));
  if (route === 'workplace') return document(ctx, workplacePage(ctx));
  if (route === 'people') return document(ctx, peoplePage(ctx));
  if (route === 'county') return document(ctx, countyPage(ctx));
  if (route === 'county-year' && HAS_YEAR) return document(ctx, yearPage(ctx));
  if (route === 'user-stories' && HAS_WANTS) return document(ctx, wantsPage(ctx));
  if (route === '404') return document(ctx, missingPage(ctx));
  if (route === 'room-creator') return doorPage(ctx);
  const life = folder === 'family' || folder === 'company' ? shownLife(id) : undefined;
  if (life && pathOf(life.slug) === route && (life.kind === 'family' || OFFICES_PUBLIC)) return document(ctx, lifePage(ctx, life));
  const home = folder === 'homes' ? homeById.get(id) : folder === 'family' ? homeByFamily.get(id) : undefined;
  if (!home) return null;
  return document(ctx, folder === 'homes' ? homePage(ctx, home) : familyPage(ctx, home));
}

const tourQuery = (values: Record<string, string>): string => `/tour?${new URLSearchParams(values)}`;
/** The short links printed in the films and in the app list: /s/<app> opens the room that shows the app. */
export const shortLinks: ReadonlyMap<string, string> = new Map(appStories.map(s => [`/s/${s.id}`, !s.family ? `/workplace?${new URLSearchParams({ space: s.place, app: s.id })}`
  // The place shows a life in which nobody has this app: the link still leads into its rooms.
  : s.loose ? tourQuery({ home: s.place, family: s.family, entry: 'gallery' })
  : s.film ? tourQuery({ home: s.place, family: s.family, beat: s.beat, entry: 'gallery', utm_source: 'uncloud', utm_medium: 'social', utm_campaign: 'uncloud', utm_content: s.film })
    : tourQuery({ home: s.place, family: s.family, beat: s.beat, entry: 'gallery', app: s.id })]));

const cell = (text: string): string => text.replace(/[\n\t\r]/g, ' ');
const LONG = '  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable\n';
/** What the pictures of a place are, for the loading screen of the player (tour.html). */
export const posters = (): Record<string, { name: string; src: string | null; tall?: string; story: string }> => Object.fromEntries([
  ...homes.map(h => [h.id, { name: h.name, src: picture(h.id, 'wide')!.src, ...upright(h.id), story: `family/${h.family.slug}` }]),
  ...offices.map(o => [o.id, { name: o.name, src: picture(o.id, 'wide')?.src ?? null, ...upright(o.id), story: `workplace?space=${o.id}` }]),
]);
/** The picture for a screen that is taller than wide. */
const upright = (id: string): { tall?: string } => { const tall = render(id, 'tall')?.src; return tall ? { tall } : {}; };

/** The player's own page (tour.html) shared as a link: its words, and the picture of the front page. No address: the home is in the query, and an app that shows links would drop it. */
export const playerHead = (title: string, description: string): string => `${shared({ title, description, preview: PREVIEW })}`;

/** The files that are not pages. */
export function files(indexed: readonly string[] = listed): Record<string, string> {
  const headers = fs.readFileSync(path.join(ROOT, 'portal/_headers'), 'utf8');
  // The rules for the whole site and for its preview addresses are the live site's own; the caching rules below them name folders this site does not have.
  const shared = headers.slice(headers.indexOf('\n/*\n') + 1, headers.indexOf('\n/audio/*')).split('\n').filter(l => !l.startsWith('#')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const scoped = shared.replace('/*\n', '/*\n  Speculation-Rules: "/navigation.json"\n');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'portal/site.webmanifest'), 'utf8')) as { icons: { src: string }[] };
  return {
    'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed.map(r => `  <url><loc>${SITE}${r}</loc></url>`).join('\n')}\n</urlset>\n`,
    // An origin policy takes precedence over the zone-wide Speed Brain rules.
    // Each 3D link has a unique query. Cold speculative loads otherwise get a
    // 503 even though the real navigation succeeds. Keep this local to Homes.
    'navigation.json': JSON.stringify({ prefetch: [] }),
    _headers: `# Cloudflare Pages. Written by site/render.ts: the shared rules come from portal/_headers.\n${scoped}\n\n/navigation.json\n  Content-Type: application/speculationrules+json\n\n# Named by a hash of their contents, so a copy never goes stale.\n${['/assets/*', '/portal/apps/*', '/portal/ci/*'].map(p => `${p}\n${LONG}`).join('')}`,
    _redirects: `${['/homes', '/homes/', '/family', '/family/'].map(p => `${p} / 302\n`).join('')}${['favicon.ico', 'apple-touch-icon.png'].map(f => `/${f} /portal/icons/${f} 302\n`).join('')}${[...shortLinks].map(([from, to]) => `${from} ${to} 302\n`).join('')}`,
    'app-links.tsv': `${['app', 'appId', 'place', 'room', 'story', 'listing', 'priceModel', 'alternatives', 'filmId', 'question', 'privacyTip', 'privacyLabel', 'checked'].join('\t')}\n${appStories.map(s => sceneStories.get(s.id) ?? s).map(s =>
      [s.name, s.id, placeName(s.place), hasRoom(s) ? s.room : '', !hasRoom(s) ? '' : s.scene ? `${SITE}tour?${new URLSearchParams({ home: s.place, family: s.family!, beat: s.beat })}` : `${SITE}s/${s.id}`, listing(s.id), s.model, s.alternatives.join(' | '), s.film ?? '', s.hook, s.film ? '' : s.tip, privacyLabel(s), checked].map(cell).join('\t')).join('\n')}\n`,
    'story/directory.json': JSON.stringify({
      checked, places: [...homes.map(h => ({ id: h.id, name: h.name, work: false, family: h.family.slug })), ...(OFFICES_PUBLIC ? offices.map(o => ({ id: o.id, name: o.name, work: true })) : [])], stories: appStories, scenes: [...sceneStories.values()],
    }),
    'site.webmanifest': `${JSON.stringify({ ...manifest, start_url: './', scope: './', background_color: '#fbf7f5', theme_color: '#7f6128', icons: manifest.icons.map(i => ({ ...i, src: `portal/${i.src}` })) }, null, 2)}\n`,
  };
}

/** The files under portal/ that some text of the site names. They are served from the same address as before. */
export function portalFiles(texts: Iterable<string>): string[] {
  const found = new Set<string>(['portal/campaign.js', 'portal/campaign.json']);
  for (const text of texts) for (const m of text.matchAll(/portal\/[A-Za-z0-9_./-]+\.[a-z0-9]+/g)) if (fs.existsSync(path.join(ROOT, m[0]))) found.add(m[0]);
  return [...found].sort();
}
