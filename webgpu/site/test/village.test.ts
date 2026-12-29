import { expect, test } from 'vitest';
import { festival } from '../../src/harbour/festival.ts';
import { personas } from '../../src/harbour/personas.ts';
import { jobs } from '../../src/harbour/uncloud.ts';
import { listing, listings } from '../data/apps.ts';
import { mayCompare } from '../data/pairs.ts';
import { homeById } from '../data/homes.ts';
import { actOf } from '../data/acts.ts';
import { links } from '../data/links.ts';
import { claim } from '../data/claims.ts';
import { listed } from '../render.ts';
import { pages, tagsOf, wordsOf } from './pages.ts';

const page = pages.get('village')!;
const main = page.slice(page.indexOf('<main'),page.indexOf('</main>'));
const hrefs = (html:string) => tagsOf(html).filter(t=>t.name==='a').map(t=>t.at.href);

test('the front page invites visitors to both the harbour and festival', () => {
  expect(hrefs(pages.get('')!)).toEqual(expect.arrayContaining(['./village','./tour?harbour=village']));
  expect(listed).toContain('village');
});

test('every task has a supported comparison and a direct route to the fictional brief', () => {
  const front = pages.get('')!;
  expect(hrefs(front)).toContain('./tour?harbour=village#uncloud-rose');
  expect(Object.keys(jobs).sort()).toEqual(Object.keys(personas).sort());
  for (const [id, job] of Object.entries(jobs)) {
    expect(listings.get(job.slug)?.name).toBe(job.app);
    expect(listings.get(job.slug)?.alternatives).toContain(job.service);
    expect(mayCompare(job.slug, job.service)).toBe(true);
    expect(hrefs(main)).toContain(listing(job.slug));
    expect(hrefs(main)).toContain('./tour?harbour=village#uncloud-' + id);
    expect(wordsOf(main)).toContain(job.task);
  }
  for (const source of [front,main]) {
    const category = tagsOf(source).find(t=>t.at.href===links.alternatives);
    expect(category?.at.rel).toBe('noopener noreferrer');
    expect(category?.at['data-campaign']).toBeUndefined();
  }
});

test('the four stops, the start of the story and the other harbour work without a script', () => {
  const jumps = hrefs(main);
  for(const entrance of ['festival','festival-bakery','festival-garden','festival-charts','festival-shed'])
    expect(jumps).toContain('./tour?harbour=village#'+entrance);
  expect(jumps).toContain('./tour?harbour=city');
  expect(jumps).not.toContain('./tour?harbour=village#sync');
  expect(festival).toHaveLength(8);
  const words=wordsOf(main);
  for(const host of new Set(festival.map(chapter=>chapter.host))) expect(words.toLowerCase()).toContain(host);
});

test('the first invitation leads to the guide, with the festival still one click away', () => {
  const hero = main.split('</section>')[0]!;
  expect(hrefs(hero).slice(0, 2)).toEqual(['./tour?harbour=village', './tour?harbour=village#festival']);
  expect(wordsOf(hero)).toContain('Guide');
  expect(wordsOf(main)).not.toMatch(/Companion Memory|Continue with Memory|resident’s Memories|\bSync\b/);
  expect(hrefs(page)).not.toContain(links.memory);
  expect(wordsOf(page)).not.toContain(claim('memory-optin'));
  expect(wordsOf(page)).toContain(claim('core-size'));
});

test('the hardware and Hub examples go straight to the relevant task, with XR instructions', () => {
  const tools = main.slice(main.indexOf('class="quay-tools ')).split('</section>')[0]!;
  const rows = tools.match(/<li>[\s\S]*?<\/li>/g)!;
  expect(rows.map(hrefs)).toEqual([
    [links.core, './tour?harbour=village#uncloud-felix'],
    [links.hub, './tour?harbour=village#uncloud-rose'],
    [links.stick, './tour?harbour=village#uncloud-nell'],
  ]);
  for (const label of ['Companion Core', 'Companion Hub', 'DIY Stick', 'More', 'Enter VR', 'View in AR'])
    expect(wordsOf(tools)).toContain(label);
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
  for (const label of ['Voice & AI', 'Choose my AI', 'Use live AI', 'previous chats'])
    expect(wordsOf(main)).toContain(label);
});

test('each cast introduction matches its voice, portrait and workplace',()=>{
  expect(hrefs(main)).toContain('./quay/lantern-quay.mp4');
  expect(tagsOf(main).find(t=>t.name==='video')?.at.preload).toBe('none');
  const cast = main.slice(main.indexOf('id="neighbours"')).split('</section>')[0]!;
  const cards = cast.match(/<li>[\s\S]*?<\/li>/g)!;
  expect(cards).toHaveLength(6);
  for (const [id, person] of Object.entries(personas)) {
    const card = cards.find(c => hrefs(c).includes('./tour?harbour=village#meet-'+id))!;
    expect(wordsOf(card)).toContain(person.quote);
    expect(wordsOf(card)).toContain(person.role);
    const tags = tagsOf(card);
    expect(tags.find(t=>t.name==='img')?.at.src).toBe('./quay/'+id+'.webp');
    expect(tags.find(t=>t.name==='button')?.at['data-quay-voice']).toBe('./quay/'+id+'-quote.m4a');
  }
  expect(wordsOf(cast)).toContain('voices are synthetic');
});
