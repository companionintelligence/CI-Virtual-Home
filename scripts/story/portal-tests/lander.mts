// The gallery's resilient entry paths: no JavaScript, blocked modules and campaign tags.
import type { TestCtx } from '../hooks.ts';

export default async function galleryEntry(ctx: TestCtx): Promise<void> {
  const { page, errors, close } = await ctx.open({ width: 390, height: 844 }, true);
  try {
    await page.goto(ctx.url('?utm_source=meta&utm_campaign=homes&fbclid=ABC%2B&service=old-filter'));
    await page.waitForFunction(() => document.documentElement.dataset.gallery === 'ready');
    await page.locator('.home-tile').first().tap();
    await ctx.sleep(100);
    const href = await page.locator('#detail-tour').getAttribute('href');
    ctx.check(href.includes('utm_campaign=homes') && href.includes('fbclid=ABC%2B'), 'the detail sheet preserves the campaign on its dynamically assigned tour link');
    if (await page.isVisible('#detail-full')) {
      const full = new URL(await page.locator('#detail-full').getAttribute('href'), ctx.url(''));
      ctx.check(full.searchParams.get('utm_campaign') === 'homes' && !full.searchParams.has('beat') && !full.searchParams.has('entry'), 'the full tour keeps the campaign and opens at the beginning');
    }
    ctx.check(new URL(page.url()).searchParams.get('service') === 'old-filter', 'old filter links still open the complete collection');
    await page.keyboard.press('Escape');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    ctx.check(await page.locator('.home-tile').first().evaluate((e: HTMLElement) => getComputedStyle(e.querySelector('img')!).transitionDuration === '0s'), 'reduced motion disables image transitions');
    ctx.check(errors.length === 0, 'gallery entry has no page errors');
  } finally { await close(); }

  for (const noScript of [true, false]) {
    const { page, close } = await ctx.open({ width: 320, height: 568 }, true, noScript ? { javaScriptEnabled: false } : {});
    try {
      if (!noScript) await page.route('**/portal/gallery.js*', (route: any) => route.abort());
      await page.goto(ctx.url(''));
      ctx.check(await page.locator('.home-card').count() === Object.keys(ctx.manifest.byFamily).length, `${noScript ? 'without JavaScript' : 'with a blocked gallery module'} every home is still in the HTML`);
      ctx.check(await page.locator('.home-tile').first().getAttribute('href').then((s: string) => s.startsWith('./family/')), 'the fallback link opens the family story');
      ctx.check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the fallback gallery fits a narrow phone');
      await page.locator('.home-tile').first().click();
      await page.waitForURL(/\/family\//);
      ctx.check(true, 'the static home link opens its family page');
    } finally { await close(); }
  }
}
