import { runInNewContext } from 'node:vm';
import { expect, test } from 'vitest';
import { homes } from '../data/homes.ts';
import { frontRedirect, galleryRedirect } from '../pages/galleryRedirect.ts';

const page = (route: string) => galleryRedirect({
  root: route === '404' ? '/' : route.includes('/') ? '../' : './',
  asset: () => { throw Error('A redirect should not depend on a bundle'); },
}, route);

// Run the emitted inline script as it would run at an old bookmark. Resolve
// relative links against that address so that missing ../ segments fail too.
function follow(path: string) {
  const here = new URL(path, 'https://homes.ci.computer');
  const script = here.pathname === '/' ? frontRedirect : /<script[^>]*>([\s\S]*?)<\/script>/.exec(page(here.pathname.slice(1)))?.[1];
  let result: string | undefined;
  if (script) runInNewContext(script, {
    URLSearchParams,
    location: { search: here.search, hash: here.hash, replace(to: string) {
      const url = new URL(to, here);
      expect(url.origin).toBe(here.origin);
      result = url.pathname + url.search + url.hash;
    } },
  });
  return result;
}

test('gallery filters stay put and old root and room creator links open the player', () => {
  expect(follow('/?type=office&q=loft')).toBeUndefined();
  expect(follow('/?home=aurora&beat=day')).toBe('/tour?home=aurora&beat=day');
  expect(follow('/?office=startup-loft')).toBe('/tour?office=startup-loft');
  expect(follow('/room-creator?mode=view&house=aurora&family=brennan&utm_source=film')).toBe('/tour?home=aurora&family=brennan&utm_source=film');
  expect(follow('/room-creator?mode=edit')).toBe('/');
});

test('home and family paths fix the destination and preserve shared moments', () => {
  const { id, family } = homes[0];
  expect(follow('/homes/' + id + '?office=other&home=other&t=2')).toBe('/tour?home=' + id + '&t=2');
  const path = '/family/' + family.slug, to = '/tour?home=' + id + '&family=' + family.slug;
  expect(follow(path + '?family=other#b-breakfast')).toBe(to + '&beat=breakfast');
  expect(follow(path + '#' + family.people[0].id)).toBe(to + '&member=' + family.people[0].id);
});

test('published workplace app links and desk bookmarks lead into their office', () => {
  expect(follow('/workplace')).toBe('/?type=office');
  expect(follow('/workplace?space=startup-loft&app=grist')).toBe('/tour?office=startup-loft&app=grist');
  expect(follow('/workplace?space=garage-lab&desk=table')).toBe('/tour?office=garage-lab&beat=table');
});

test('only supported harbour links bring their fragment along', () => {
  expect(follow('/?harbour=city#meet-hugo')).toBe('/tour?harbour=city#meet-hugo');
  expect(follow('/village#festival-shed')).toBe('/tour?harbour=village#festival-shed');
  expect(follow('/village#uncloud-rose')).toBe('/tour?harbour=village#uncloud-rose');
  expect(follow('/village?memory=old#sync')).toBe('/tour?harbour=village');
});

test('untrusted destinations cannot choose a host or forward arbitrary parameters', () => {
  expect(follow('/?home=//other.example&office=https://other.example')).toBeUndefined();
  expect(follow('/village?next=//other.example&spec=//other.example&token=secret#https://other.example')).toBe('/tour?harbour=village');
  expect(follow('/workplace?space=//other.example')).toBe('/?type=office');
});

test('old directories open the corresponding view and 404 offers an ordinary link', () => {
  for (const route of ['county', 'county-year']) expect(follow('/' + route)).toBe('/map');
  for (const route of ['apps', 'people', 'user-stories']) expect(follow('/' + route)).toBe('/');
  expect(follow('/404')).toBeUndefined();
  expect(page('404')).toContain('href="/"');
  expect(page('homes/aurora')).toContain('href="../tour?home=aurora"');
});
