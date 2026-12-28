import { expect, test } from 'vitest';
import { festival } from '../../src/harbour/festival.ts';
import { homeById } from '../data/homes.ts';
import { actOf } from '../data/acts.ts';
import { links } from '../data/links.ts';
import { listed } from '../render.ts';
import { pages, tagsOf, wordsOf } from './pages.ts';

const page = pages.get('village')!;
const main = page.slice(page.indexOf('<main'),page.indexOf('</main>'));
const hrefs = (html:string) => tagsOf(html).filter(t=>t.name==='a').map(t=>t.at.href);

test('the front page invites visitors to both the harbour and festival', () => {
  expect(hrefs(pages.get('')!)).toEqual(expect.arrayContaining(['./village','./tour?harbour=village']));
  expect(listed).toContain('village');
});

test('the four stops, the start of the story and the other harbour work without a script', () => {
  const jumps = hrefs(main);
  for(const entrance of ['festival','festival-bakery','festival-garden','festival-charts','festival-shed'])
    expect(jumps).toContain('./tour?harbour=village#'+entrance);
  expect(jumps).toContain('./tour?harbour=city');
  expect(festival).toHaveLength(8);
  const words=wordsOf(main);
  for(const host of new Set(festival.map(chapter=>chapter.host))) expect(words.toLowerCase()).toContain(host);
  for(const product of [links.memory,links.hub,links.scan,links.compass,'https://opencompanion.org/?gallery=scenes'])expect(jumps).toContain(product);
});

test('the neighbouring families and teams lead to their own rooms', () => {
  for(const id of ['neweco','modernhouse-nora']){
    const {family}=homeById.get(id)!;
    expect(hrefs(main)).toEqual(expect.arrayContaining(['./family/'+family.slug, './tour?home='+id+'&family='+family.slug]));
  }
  for(const office of ['agency-printworks','startup-loft']){
    expect(hrefs(main)).toContain('./tour?office='+office+'&scene='+actOf(office).scenes[0]!.id);
  }
});

test('the six residents have direct, opt-in work visits',()=>{
  const links=hrefs(main);
  for(const host of new Set(festival.map(chapter=>chapter.host)))
    expect(links).toContain('./tour?harbour=village#meet-'+host);
  expect(wordsOf(main)).toContain('Use live AI');
});
