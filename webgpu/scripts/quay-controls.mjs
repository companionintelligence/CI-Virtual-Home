// Playwright controls shared by the Lantern Quay walkthroughs.
import assert from 'node:assert/strict';

export function quayControls(page, touch = false) {
  const panel = page.locator('html[data-live] .quay');
  const skip = page.locator('.quay-guide [data-act="guide:skip"]');
  const button = id => panel.locator('[data-act="' + id + '"]').first();
  const activate = control => touch ? control.tap() : control.click();

  // Exercise the actual disclosures, including nested ones. Never force a
  // click or change the open attribute behind the visitor's back.
  const reveal = async (id, options) => {
    const target = button(id);
    await target.waitFor({ ...options, state: 'attached' });
    for (const summary of await target.locator('xpath=ancestor::details/summary').all()) {
      if (await summary.locator('..').getAttribute('open') === null) await activate(summary);
    }
    await target.waitFor(options);
    return target;
  };
  const press = async id => activate(await reveal(id));
  const expand = async () => {
    if (await panel.evaluate(el => el.classList.contains('compact'))) await press('toggle');
  };
  const ready = async (timeout = 180000) => {
    await panel.waitFor({ state: 'attached', timeout });
    if (await skip.isVisible()) await activate(skip);
    await panel.waitFor({ timeout });
    await expand();
  };
  const checkPrivacy = async (...phrases) => {
    // Inspect hidden controls too. A collapsed group must not retain a route
    // to an old account, notebook or transcript.
    for (const id of ['tab:Sync', 'tab:Memory', 'recap', 'read-last', 'recall-choices'])
      assert.equal(await button(id).count(), 0, 'Unexpected ' + id + ' control');
    const data = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
    for (const text of phrases) assert(!data.includes(text), 'Private content persisted in the browser');
  };
  return { panel, button, activate, reveal, press, skip, expand, ready, checkPrivacy };
}
