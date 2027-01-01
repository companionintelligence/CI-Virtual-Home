import { expect, test } from 'vitest';
import { places } from '../data/county.ts';
import { homes } from '../data/homes.ts';
import { offices } from '../data/directory.ts';
import { SITE } from '../data/links.ts';
import { files, listed, renderPage, routes } from '../publish.ts';
import { tagsOf } from './pages.ts';

const page = (route: string) => renderPage(route, (path, root) => root + path)!;

test('the published site lists two views and retires the editorial pages', () => {
  expect(listed).toEqual(['', 'map']);
  expect([...files()['sitemap.xml'].matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])).toEqual([SITE, SITE + 'map']);
  expect(page('unknown')).toBeNull();
  for (const route of routes.filter(r => !listed.includes(r))) {
    const html = page(route);
    expect(html, route).toContain('noindex');
    expect(html, route).not.toMatch(/<nav|<footer|<link rel="stylesheet"|<script src=/);
    if (route !== '404') expect(html, route).toContain('location.replace(');
  }
});

test.each(['', 'map'])('both views of /%s list the same locations and link directly to the matching tour', route => {
  const html = page(route);
  expect(html).not.toMatch(/<footer|<dialog|data-campaign|campaign\.js|Companion Memory|Connect Memory|Buy Companion|Download Companion/i);
  const tags = tagsOf(html);
  expect(tags.find(t => t.at.id === 'find')?.at).toMatchObject({
    'aria-label': 'Find a place', 'aria-expanded': 'false', 'aria-controls': 'find-place',
  });
  for (const id of ['find', 'next-match', 'full']) {
    const control = tags.find(t => t.at.id === id)!;
    expect(control.name).toBe('button');
    expect(control.at.class).toBe('ci-icon-button');
    expect(control.at['aria-label']).toBeTruthy();
  }
  expect(tags.find(t => t.at.id === 'kind')?.at).toMatchObject({ 'aria-label': 'Filter places', title: 'Filter places' });
  expect(tags.find(t => t.at.id === 'find-place')?.at).toMatchObject({ type: 'search', autocomplete: 'off' });
  expect(tags.find(t => t.at.id === 'next-match')?.at).toMatchObject({ 'aria-label': 'Show next place on map' });
  expect(html).toContain('Clear filters');
  const links = tags.filter(t => t.name === 'a').map(t => t.at);
  const views = links.filter(a => !a['data-kind']);
  expect(views.map(a => a.href)).toEqual(['./', './map']);
  expect(views.filter(a => a['aria-current'] === 'page').map(a => a.href)).toEqual(['./' + route]);
  expect(tags.filter(t => t.name === 'section' && !('hidden' in t.at)).map(t => t.at.id)).toEqual([(route || 'gallery') + '-view']);
  const tiles = links.filter(a => a.class === 'tile');
  const markers = links.filter(a => a.class === 'place-marker');
  const ids = places.map(p => p.id).sort();
  expect(tiles.map(t => t['data-id']).sort()).toEqual(ids);
  expect(markers.map(t => t['data-location']).sort()).toEqual(ids);
  expect(tags.filter(t => t.name === 'img' && t.at.srcset && t.at.sizes)).toHaveLength(ids.length);
  const destinations = new Map(tiles.map(t => [t['data-id'], t]));
  for (const marker of markers) {
    const tile = destinations.get(marker['data-location'])!;
    const region = places.find(p => p.id === marker['data-location'])!.city ? 'Dunmere' : 'County';
    expect(tile['data-area']).toBe(region);
    expect(marker.href).toBe(tile.href);
    expect(marker['data-kind']).toBe(tile['data-kind']);
    expect(marker['aria-label']).toBe(tile['aria-label']);
  }
  for (const { id, family } of homes) expect(destinations.get(id)?.href).toBe(`./tour?home=${id}&family=${family.slug}&entry=gallery`);
  for (const { id } of offices) expect(destinations.get(id)?.href).toBe(`./tour?office=${id}&entry=gallery`);
  expect(destinations.get('coastal-hillside')?.href).toBe('./tour?harbour=village');
});
