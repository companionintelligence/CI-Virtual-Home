import { h, icon, type Child } from './dom';
import apps from './hubLogos.json';
import services from './serviceLogos.json';

type Paths = Record<string, string>;

// Keep the accessible name in ordinary text. Images are decoration and can
// only come from the bundled catalog, never a conversation or provider URL.
function artwork(files: Paths, key: string, css: string, size: number): HTMLImageElement | null {
  if (!Object.hasOwn(files, key)) return null;
  return h('img', { class: css, src: files[key], alt: '', width: size, height: size, loading: 'lazy', decoding: 'async' });
}
export const appLogo = (id: string): HTMLImageElement | null => artwork(apps, id, 'app-logo', 32);

export function serviceName(name: string): HTMLElement {
  return h('span', { class: 'service-name' }, artwork(services, name, 'service-logo', 18) ?? icon('cloud'), name);
}

/** Keep the original prose and punctuation when a listing names several services. */
export function comparison(text?: string | null): Child {
  if (!text) return null;
  const names = text.replace(/^alternative to /i, '').split(/(, | or | and )/);
  return h('span', { class: 'app-comparison' }, ', alternative to ', ...names.map((name, i) => i % 2 ? name : serviceName(name)));
}
