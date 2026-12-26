// The pages of the lives, with every life shown (LIVES=all), whatever home it has today.
import { beforeAll, describe, expect, it } from 'vitest';
import type { Life } from '../data/lives.ts';

process.env.LIVES = 'all';
const { lives, serviceName, shownLives, pathOf } = await import('../data/lives.ts');
const { routes, listed, renderPage } = await import('../render.ts');
const { lifePage } = await import('../pages/life.ts');
const { document } = await import('../components/layout.ts');
const { bans, disclosure } = await import('../data/claims.ts');
const asset = (s: string, root: string): string => root + s, ctx = { root: '../', asset: (s: string) => `../${s}` };
const all = [...lives.values()];
/** No company is written yet: one is made of a household, so that its page is tried all the same. */
const company = (): Life => { const l = structuredClone(all[0]); const { weekend, ...hours } = l.hours; return { ...l, slug: 'reelwick', place: 'startup-loft', kind: 'company', hours: { ...hours, friday: weekend } }; };
const words = (html: string): string => html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

describe('the page of a life', () => {
  let pages: { life: Life; html: string }[];
  beforeAll(() => { pages = [...all.map(life => ({ life, html: renderPage(pathOf(life.slug), asset)! })), { life: company(), html: document(ctx, lifePage(ctx, company())) }]; }, 60_000);
  it('is there for every life, and in the lists', () => {
    expect(shownLives.length).toBe(all.length);
    for (const l of all) { expect(routes.filter(r => r === pathOf(l.slug)).length, l.slug).toBe(1); expect(listed).toContain(pathOf(l.slug)); }
  });
  it('has one first heading, no jump between headings, and every id once', () => {
    for (const { life, html } of pages) {
      const main = html.slice(html.indexOf('<main'), html.indexOf('</main>')), levels = [...main.matchAll(/<h([1-6])/g)].map(m => Number(m[1]));
      expect(levels.filter(l => l === 1).length, life.slug).toBe(1);
      levels.forEach((l, i) => i && expect(l - levels[i - 1], `${life.slug} heading ${i}`).toBeLessThanOrEqual(1));
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
      expect(ids.filter((id, i) => ids.indexOf(id) !== i), life.slug).toEqual([]);
      for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) expect(ids, `${life.slug} #${id}`).toContain(id);
      for (const [, list] of html.matchAll(/aria-labelledby="([^"]+)"/g)) for (const id of list.split(' ')) expect(ids, `${life.slug} ${id}`).toContain(id);
    }
  });
  it('tells everybody, every scene and every thing', () => {
    for (const { life, html } of pages) {
      const text = words(html);
      for (const p of life.people) { expect(html).toContain(`id="${p.id}"`); expect(text).toContain(p.past.split('\n')[0].slice(0, 60)); if (p.before) expect(text).toContain(p.before.slice(0, 60)); }
      for (const s of life.scenes) { expect(html).toContain(`id="b-${s.id}"`); expect(text).toContain(s.happens.slice(0, 60)); }
      for (const t of life.things) expect(text, t.id).toContain(t.thing.slice(0, 40));
    }
  });
  it('says that the people are made up on its first screen, and the fine print where it is owed', () => {
    for (const { life, html } of pages) {
      const first = html.slice(html.indexOf('<main'), html.indexOf('class="jump"'));
      expect(first).toContain(disclosure(life.kind === 'company' ? 'fictional-company' : 'fictional-family'));
      expect(html, life.slug).not.toContain('names-owners');
      expect(html.match(/data-fine="names-logos-owners"/g)?.length, life.slug).toBe(1);
      for (const s of life.scenes) if (s.xr) { const at = html.indexOf(`id="b-${s.id}"`); expect(html.slice(at, at + 6000), s.id).toContain('A drawing, not a recording.'); }
    }
  });
  it('names no company in a scene: why somebody has an app is a made-up fault of what they rented', () => {
    for (const { life, html } of pages) {
      const names = new Set(life.scenes.flatMap(s => (s.app && s.service ? [serviceName(s.service)] : [])));
      for (const s of life.scenes) {
        const at = html.indexOf(`<li id="b-${s.id}"`), scene = words(html.slice(at, html.indexOf('</details>', at)));
        expect(at, s.id).toBeGreaterThan(0);
        expect(scene, s.id).not.toContain('lternative to');
        for (const name of names) expect(new RegExp(`(?<!\\p{L})${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u').test(scene), `${life.slug} ${s.id}: ${name}`).toBe(false);
      }
      expect(words(html), life.slug).not.toMatch(/\b[Ee]very app\b/);
    }
  });
  it('tells one scene before the people, and closes on a phone what is long', () => {
    for (const { life, html } of pages) {
      const once = html.indexOf('id="once"');
      expect(once, life.slug).toBeGreaterThan(html.indexOf('class="jump"'));
      expect(once, life.slug).toBeLessThan(html.indexOf('class="somebodies"'));
      expect(html.match(/<details class="door fold"><summary>/g)!.length, life.slug).toBeGreaterThanOrEqual(2 * life.people.length);
    }
  });
  it('has headings that can be heard: short ones, and a name apart from an age', () => {
    for (const { life, html } of pages) for (const [, inner] of html.slice(html.indexOf('<main'), html.indexOf('</main>')).matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)) { const heading = words(inner).trim(); expect(heading.split(' ').length, `${life.slug}: ${heading}`).toBeLessThan(15); expect(heading).not.toMatch(/\p{L}\d/u); }
  });
  it('has words a visitor may read, and a title and description that fit', () => {
    for (const { life, html } of pages) {
      const text = words(html.slice(html.indexOf('<main'), html.indexOf('</main>'))), title = /<title>([^<]*)/.exec(html)![1], about = /name="description" content="([^"]*)/.exec(html)![1];
      expect(title.length).toBeLessThanOrEqual(60);
      expect(about.length, about).toBeGreaterThan(50);
      expect(about.length, about).toBeLessThanOrEqual(160);
      expect(/[–—]|undefined|\bnull\b|\bNaN\b|\[object|\b[Bb]eta\b/.exec(text)?.[0], life.slug).toBeUndefined();
      for (const ban of bans) expect(ban.exec(about)?.[0], life.slug).toBeUndefined();
    }
  });
});
