// Public 2D surface. The editorial templates in render.ts remain available
// to story authors and tests, but only the two explorer views are published.
import { files as resources, routes as bookmarks, type Asset } from './render.ts';
import { galleryPage } from './pages/gallery.ts';
import { galleryRedirect } from './pages/galleryRedirect.ts';
export { CAMPAIGN, posters, playerHead, shortLinks, portalFiles } from './render.ts';

export const listed = ['', 'map'];
export const routes = [...new Set([...listed, ...bookmarks])];
export const files = () => resources(listed);

export function renderPage(route: string, asset: Asset): string | null {
  if (!routes.includes(route)) return null;
  const root = route === '404' ? '/' : route.includes('/') ? '../' : './';
  const ctx = { root, asset: (source: string) => asset(source, root) };
  return listed.includes(route) ? galleryPage(ctx, route === 'map') : galleryRedirect(ctx, route);
}
