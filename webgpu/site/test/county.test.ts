// The county: every place has its spot on the drawing, no two touch, and the year tells what the lives tell.
import { describe, expect, it } from 'vitest';

process.env.LIVES = 'all';
const { CITY, SHEET, land, leadOf, placeById, places } = await import('../data/county.ts');
const { homes } = await import('../data/homes.ts');
const { offices } = await import('../data/directory.ts');
const { renderPage, routes } = await import('../render.ts');
const { cast, shownLives } = await import('../data/lives.ts');
const { countyMap, cityMap } = await import('../components/county.ts');
const asset = (s: string, root: string): string => root + s, ctx = { root: './', asset: (s: string) => `./${s}` };

describe('the county', () => {
  it('has a spot for every home, every office and everybody in the cast', () => {
    for (const id of [...homes.map(h => h.id), ...offices.map(o => o.id), ...[...cast.values()].map(c => c.place)]) expect(placeById.has(id), id).toBe(true);
    expect(places.length).toBe(45);
    expect(new Set(places.map(q => q.town)).size).toBe(45);
  });
  it('keeps the houses apart and on dry land', () => {
    for (const [i, a] of places.entries()) {
      const sheet = a.city ? CITY : SHEET;
      expect(a.at[0] > 60 && a.at[0] < sheet.w - 60 && a.at[1] > 40 && a.at[1] < sheet.h - 60, a.id).toBe(true);
      for (const b of places.slice(i + 1)) if (a.city === b.city) expect(Math.abs(a.at[0] - b.at[0]) > 96 || Math.abs(a.at[1] - b.at[1]) > 74, `${a.id} and ${b.id}`).toBe(true);
      if (!a.city) for (const [x, y] of land.sedge.flat()) expect(Math.hypot(a.at[0] - x, a.at[1] - y), a.id).toBeGreaterThan(40);
    }
  });
  it('is drawn the same every time', () => {
    expect(countyMap(ctx).text).toBe(countyMap(ctx).text);
    expect(cityMap(ctx).text).toBe(cityMap(ctx).text);
  });
  it('leads from every place to a page that is there', () => {
    const html = renderPage('county', asset)!;
    for (const q of places) { const lead = leadOf(q.id); expect(html).toContain(`id="${q.id}"`); if (lead) { expect(routes, q.id).toContain(lead.path.split('?')[0]); expect(html.split(`href="./${lead.path.replace(/&/g, '&amp;')}"`).length, q.id).toBeGreaterThan(2); } }
  });
  it('tells every beat of every life in its month', () => {
    const html = renderPage('county-year', asset)!, months = html.split(/<li id="m-/).slice(1);
    expect(months.length).toBe(12);
    for (const l of shownLives) for (const b of l.thread.beats) expect(months.find(m => m.startsWith(b.month.toLowerCase())), `${l.slug} ${b.month}`).toContain(`data-of="${l.slug}"`);
  });
});
