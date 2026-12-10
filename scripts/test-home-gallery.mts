// Shared browser checks for the gallery's pointer, touch and keyboard journey.
// @check-house skip — helper called by portal:test after portal:build
import fs from 'node:fs';
import path from 'node:path';
import type { TestCtx } from './story/hooks.ts';
type Ctx = Pick<TestCtx, 'open' | 'url' | 'check' | 'shot' | 'sleep' | 'OUT'>;

export async function testHomeGallery(ctx: Ctx, viewport: { width: number; height: number }, mobile: boolean, label: string): Promise<void> {
  const { page, errors, thirdParty, requests, close } = await ctx.open(viewport, mobile);
  const ok = ctx.check;
  const homes = JSON.parse(fs.readFileSync(path.join(ctx.OUT, 'content/houses/index.json'), 'utf8')).houses;
  try {
    await page.goto(ctx.url(''));
    await page.waitForFunction(() => document.documentElement.dataset.gallery === 'ready');
    const cards = page.locator('.home-card');
    ok(await cards.count() === homes.length, `${label}: every home is in the continuous grid`);
    const names = await page.locator('.home-card h2').allTextContents();
    ok(new Set(names).size === homes.length && names.every((n: string) => !/base\s*game|\bBG\b/i.test(n)), `${label}: home names are distinct and public`);
    ok(await page.locator('.hero, #swap, #grid-rest, #all-homes, .site-foot').count() === 0, `${label}: no marketing sections, filters or hidden collection`);
    const layout = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth, viewport: innerWidth,
      first: document.querySelector('.home-card').getBoundingClientRect().top,
      columns: getComputedStyle(document.querySelector('.home-grid')).gridTemplateColumns.split(' ').length,
    }));
    const columns = viewport.width <= 640 ? 1 : viewport.width <= 1050 ? 2 : viewport.width < 1800 ? 3 : 4;
    ok(layout.width <= layout.viewport + 1 && layout.first < 100 && layout.columns === columns, `${label}: homes start in the first screen, ${columns} columns, no sideways scroll`);
    // Decode the entire collection, including lazy images.
    await page.locator('.home-card img').evaluateAll((imgs: HTMLImageElement[]) => imgs.forEach(i => i.loading = 'eager'));
    await page.waitForFunction(() => Array.from(document.querySelectorAll<HTMLImageElement>('.home-card img')).every(i => i.complete && i.naturalWidth === 640));
    ok(true, `${label}: every home thumbnail decoded`);
    await ctx.shot(page, `gallery-${label}`);
    const first = page.locator('.home-tile').first();
    if (!mobile) {
      await first.hover();
      await ctx.sleep(250);
      ok(await first.locator('.tile-peek').evaluate((e: HTMLElement) => getComputedStyle(e).visibility === 'visible' && Number(getComputedStyle(e).opacity) === 1), `${label}: hover reveals story and invitation`);
      await ctx.shot(page, `gallery-${label}-hover`);
      await page.mouse.move(0, 0);
      await first.focus();
      await page.keyboard.press('Enter');
    } else await first.tap();
    ok(await page.locator('#home-dialog').isVisible() && await page.locator('#detail-title').textContent() === names[0], `${label}: activation opens the correct home details`);
    const href = new URL(await page.locator('#detail-tour').getAttribute('href'), ctx.url(''));
    ok(href.pathname.endsWith('/room-creator') && href.searchParams.get('mode') === 'view' && !!href.searchParams.get('family'), `${label}: Step inside opens the home's family tour without a redirect`);
    ok(await page.locator('.dialog-close').evaluate((e: HTMLElement) => e.getBoundingClientRect().height >= 44), `${label}: close is a 44px target`);
    await page.keyboard.press('Tab');
    ok(await page.evaluate(() => !!document.activeElement.closest('#home-dialog')), `${label}: focus stays in the modal`);
    await ctx.shot(page, `gallery-${label}-details`);
    if (mobile) await page.locator('.dialog-close').tap(); else await page.keyboard.press('Escape');
    ok(!await page.locator('#home-dialog').isVisible() && await first.evaluate((e: HTMLElement) => e === document.activeElement), `${label}: close restores focus to the selected home`);
    const tenth = page.locator('.home-tile').nth(9);
    await tenth.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    const before = await page.evaluate(() => scrollY);
    await tenth.click();
    await page.locator('.dialog-close').click();
    ok(Math.abs(await page.evaluate(() => scrollY) - before) < 2, `${label}: closing details preserves the gallery scroll position`);
    ok(!requests.some(u => /assets\/(vendor\/three|viewer\.js|house-builder\.js)/.test(u)), `${label}: browsing and details load no 3D engine`);
    ok(errors.length === 0 && thirdParty.length === 0, `${label}: no page errors or third-party requests${errors.length ? ': ' + errors.join('; ') : ''}`);
  } finally { await close(); }
}
