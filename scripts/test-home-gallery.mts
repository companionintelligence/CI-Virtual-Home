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
      curated: document.querySelector('.home-grid').hasAttribute('data-showcase'),
      columns: Array.from(document.querySelectorAll('.home-card')).filter(c => c.getBoundingClientRect().top === document.querySelector('.home-card').getBoundingClientRect().top).length,
    }));
    const columns = viewport.width <= 640 ? 1 : layout.curated ? (viewport.width <= 1050 ? 1 : 2) : viewport.width <= 1050 ? 2 : viewport.width < 1800 ? 3 : 4;
    ok(layout.width <= layout.viewport + 1 && layout.first < 100 && layout.columns === columns, `${label}: homes start in the first screen, ${columns} columns, no sideways scroll`);
    // Decode the entire collection, including lazy images.
    await page.locator('.home-card img').evaluateAll((imgs: HTMLImageElement[]) => imgs.forEach(i => i.loading = 'eager'));
    await page.waitForFunction(() => Array.from(document.querySelectorAll<HTMLImageElement>('.home-card img')).every(i => i.complete && (i.srcset ? i.naturalWidth > 0 && Math.abs(i.naturalWidth / i.naturalHeight - 16 / 9) < .02 : i.naturalWidth === Number(i.getAttribute('width')))));
    ok(true, `${label}: every home thumbnail decoded`);
    await ctx.shot(page, `gallery-${label}`);
    const first = page.locator('.home-tile').first();
    if (!mobile) {
      await first.hover();
      if (layout.curated) await first.locator('.tile-inside.loaded').waitFor();
      await ctx.sleep(250);
      ok(await first.locator('.tile-peek').evaluate((e: HTMLElement) => getComputedStyle(e).visibility === 'visible' && Number(getComputedStyle(e).opacity) === 1), `${label}: hover reveals story and invitation`);
      await ctx.shot(page, `gallery-${label}-hover`);
      await page.mouse.move(0, 0);
      await first.focus();
      await page.keyboard.press('Enter');
    } else await first.tap();
    const details = page.locator('#home-dialog');
    const closeDetails = details.getByRole('button', { name: 'Close home details', exact: true });
    ok(await details.isVisible() && await details.locator('#detail-title').textContent() === names[0], `${label}: activation opens the correct home details`);
    const href = new URL(await page.locator('#detail-tour').getAttribute('href'), ctx.url(''));
    ok(href.pathname.endsWith('/room-creator') && href.searchParams.get('mode') === 'view' && !!href.searchParams.get('family'), `${label}: Step inside opens the home's family tour without a redirect`);
    if (layout.curated) {
      const full = new URL(await page.locator('#detail-full').getAttribute('href'), ctx.url(''));
      ok(href.searchParams.get('entry') === 'gallery' && href.searchParams.has('beat') && !full.searchParams.has('beat') && full.searchParams.get('family') === href.searchParams.get('family'), `${label}: direct scene and full tour for the same family`);
      ok(await page.locator('.detail-products a').first().isVisible(), `${label}: product links outside the disclosure`);
    }
    ok(await closeDetails.evaluate((e: HTMLElement) => e.getBoundingClientRect().height >= 44), `${label}: close is a 44px target`);
    await page.keyboard.press('Tab');
    ok(await page.evaluate(() => !!document.activeElement.closest('#home-dialog')), `${label}: focus stays in the modal`);
    await ctx.shot(page, `gallery-${label}-details`);
    if (mobile) await closeDetails.tap(); else await page.keyboard.press('Escape');
    ok(!await details.isVisible() && await first.evaluate((e: HTMLElement) => e === document.activeElement), `${label}: close restores focus to the selected home`);
    const last = page.locator('.home-tile').last();
    await last.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    const before = await page.evaluate(() => scrollY);
    await last.click();
    const sample = await last.evaluate((a: HTMLElement) => a.closest('li')?.dataset.sample);
    if (sample) {
      ok(await page.locator('#detail-tour').getAttribute('href') === './s/'+sample, `${label}: gallery opens the sample shown`);
      ok(await page.locator('#detail-full').isVisible() && await page.locator('#detail-apps').isVisible(), `${label}: full tour and stories in this home available`);
    }
    await closeDetails.click();
    ok(Math.abs(await page.evaluate(() => scrollY) - before) < 2, `${label}: closing details preserves the gallery scroll position`);
    ok(!requests.some(u => /assets\/(vendor\/three|viewer\.js|house-builder\.js)/.test(u)), `${label}: browsing and details load no 3D engine`);
    ok(errors.length === 0 && thirdParty.length === 0, `${label}: no page errors or third-party requests${errors.length ? ': ' + errors.join('; ') : ''}`);
  } finally { await close(); }
}
