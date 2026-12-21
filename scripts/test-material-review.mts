// Sequential UI integration test; requires an isolated review directory/server.
// The live user-review server on 8938 must never receive test writes.
// PORTAL_GL=default node --experimental-strip-types scripts/test-material-review.mts [--url URL]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
process.env.PORTAL_GL ??= 'default';
const { ROOT, loadPlaywright, LAUNCH_ARGS, parseArgs } = await import('./portal-lib.mts');
const args = parseArgs(process.argv.slice(2));
const url = args.url || 'http://127.0.0.1:8939/reference/design/featured-surfaces-2026-12-20/materials.html';
assert.equal(new URL(url).port, '8939', 'Material review tests require the isolated server/review directory on 8939; the live user-review server on 8938 must never receive test writes.');
const endpoint = new URL('/__material_review', url).href;
const out = path.resolve(args.out || path.join(ROOT, 'reference/design/featured-surfaces-2026-12-20'));
const homes = { lakecabin: 'Lake Cabin', aurora: 'Aurora', seraphine: 'Winthrop', 'studio-loft': 'Warehouse Loft', mesamariposa: 'Villa Mesa Mariposa' };
const inputs = { normalStrength: 'normal-strength', roughness: 'roughness', textureScale: 'texture-scale', rotation: 'texture-rotation', detailStrength: 'detail-strength' };
const marker = `PLAYWRIGHT_MATERIAL_REVIEW_${Date.now()}`;
const initialResponse = await fetch(endpoint, { redirect: 'error' });
assert.equal(initialResponse.status, 200, 'Start the persistent material-review server before this test.');
const initial: any = await initialResponse.json();
assert.ok(!Object.keys(initial).length || initial.schema === 'ci.house-material-review', 'Refusing to overwrite an unrecognised feedback file.');
fs.mkdirSync(path.join(out, 'renders'), { recursive: true });
fs.mkdirSync(path.join(out, 'renders', 'material-details'), { recursive: true });
const audit: any = { url, startedAt: new Date().toISOString(), launchArgs: LAUNCH_ARGS, profiles: [], failures: [] };
const detailRenders: any[] = [], detailSkipped: any[] = [];
const inventories: Record<string, any[]> = {};
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, args: LAUNCH_ARGS });
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} differs from ${b}`);
async function poll(read: () => Promise<any>, matches: (v: any) => boolean, label: string, timeout = 20000) {
  const until = Date.now() + timeout;
  let value;
  do { value = await read(); if (matches(value)) return value; await new Promise(r => setTimeout(r, 100)); } while (Date.now() < until);
  throw new Error(`Timed out: ${label}; last value: ${JSON.stringify(value).slice(0, 600)}`);
}
async function ready(page: any, home: string) {
  await page.waitForFunction((id: string) => {
    const frame: any = document.querySelector('#home-frame');
    return (document.querySelector('#home-select') as HTMLSelectElement)?.value === id
      && (document.querySelector('#viewer-overlay') as HTMLElement)?.hidden
      && frame?.contentWindow?.__houseMaterialReview?.ready
      && new URL(frame.contentWindow.location.href).searchParams.get('house') === id
      && document.querySelectorAll('.material-row').length > 0;
  }, home, { timeout: 90000 });
}
async function inventory(page: any) {
  return page.evaluate(() => (document.querySelector('#home-frame') as HTMLIFrameElement).contentWindow!['__houseMaterialReview'].inventory());
}
async function item(page: any, id: string) { return (await inventory(page)).find((x: any) => x.id === id); }
function checkCoverage(entry: any) {
  assert.ok(['authored', 'matched', 'fine', 'none'].includes(entry.normalSource));
  const { normals: n, bevels: b } = entry.coverage;
  assert.equal(n.total, entry.count); assert.equal(b.total, entry.count);
  assert.equal(n.authored + n.matched + n.fine + n.none, n.total);
  assert.equal(n.authored + n.matched + n.fine, n.applied);
  assert.ok(n.active <= n.applied);
  assert.equal(b.added + b.existingBeveled + b.existingRounded + b.sharp + b.unsupported + b.unknown, b.total, 'rounded and unsupported uses are never counted as new bevels');
  if (b.radiusWorldCount) assert.ok(b.radiusWorldMin > 0 && b.radiusWorldMax >= b.radiusWorldMin);
  if (entry.normalSource === 'fine') { assert.equal(entry.supports.normalStrength, true); assert.equal(entry.supports.detailStrength, false); }
  if (entry.normalSource === 'none') { assert.equal(entry.supports.normalStrength, false); assert.ok(entry.normalReason); }
  assert.ok(entry.controls.detailStrength >= 0 && entry.controls.detailStrength <= 1, 'legacy detail field retains v1 bounds');
}
async function coverageUI(page: any, entry: any) {
  const { normals: n, bevels: b } = entry.coverage;
  assert.ok((await page.locator('#normal-coverage').textContent()).includes(`${n.applied} / ${n.total} uses`));
  const text = await page.locator('#bevel-coverage').textContent();
  assert.ok(text.includes(`Geometry: ${b.total} uses`));
  for (const [key, label] of Object.entries({ added: 'New bevels', existingBeveled: 'Bevel present', existingRounded: 'Already rounded', sharp: 'Sharp / no bevel added', unsupported: 'Unsupported', unknown: 'Unreported' })) {
    if (b[key]) assert.ok(text.includes(`${label}: ${b[key]}`));
  }
  if (b.radiusWorldCount) {
    const mm = (v: number) => (v * 1000).toLocaleString('en', { maximumFractionDigits: 2 });
    assert.ok(text.includes(`World radius: ${mm(b.radiusWorldMin)}${b.radiusWorldMin !== b.radiusWorldMax ? `–${mm(b.radiusWorldMax)}` : ''} mm`));
  }
  for (const reason of [...n.reasons, ...b.reasons]) assert.ok((await page.locator('#coverage-reasons').textContent()).includes(`${reason.reason} (${reason.count})`));
  if (n.reasons.length || b.reasons.length) assert.equal(await page.locator('#coverage-reasons').isVisible(), true);
}
function wood(items: any[]) {
  const paired = items.filter(x => x.preset.startsWith('wood-') && x.aligned && x.supports.normalStrength && x.supports.textureScale && x.supports.rotation && /same height/.test(x.alignment));
  for (const asset of ['trestle-table', 'dining-table', 'coffee-table', 'Hero Desk', 'ladderback-chair', 'lounge-chair']) {
    const match = paired.find(x => x.assets.includes(asset));
    if (match) return match;
  }
  return paired[0];
}
async function select(page: any, id: string) {
  assert.match(id, /^[a-f0-9]+$/);
  await page.locator(`[data-material-id="${id}"]`).click();
  await page.waitForFunction((value: string) => document.querySelector('.material-row[aria-current="true"]')?.getAttribute('data-material-id') === value
    && document.querySelector('#texture-previews')?.getAttribute('aria-busy') === 'false', id);
}
async function setRange(page: any, id: string, name: string, value: number) {
  const control = page.locator(`#${inputs[name]}`);
  assert.equal(await control.isEnabled(), true, `${name} must be supported by the actual material`);
  // Exercise the real range input handler; no API methods or network responses are replaced.
  await control.evaluate((el: HTMLInputElement, v: number) => { el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); }, value);
  await poll(() => item(page, id), x => Math.abs(x.controls[name] - value) < 1e-6, `${name} reaches live material`);
}
async function previews(page: any, id: string) {
  await page.waitForFunction((value: string) => {
    const api = (document.querySelector('#home-frame') as HTMLIFrameElement).contentWindow!['__houseMaterialReview'];
    const images = api.previews(value);
    return ['color', 'normal', 'roughness'].every(k => images[k] && (document.querySelector(`#preview-${k} .texture-plane`) as HTMLElement)?.style.backgroundImage.includes(images[k]));
  }, id, { timeout: 15000 });
  return page.evaluate(async (value: string) => {
    const images = (document.querySelector('#home-frame') as HTMLIFrameElement).contentWindow!['__houseMaterialReview'].previews(value);
    const summary: any = {};
    for (const name of ['color', 'normal', 'roughness']) {
      const image = new Image(); image.src = images[name]; await image.decode();
      const c = document.createElement('canvas'); c.width = image.width; c.height = image.height;
      const ctx = c.getContext('2d')!; ctx.drawImage(image, 0, 0);
      const bytes = ctx.getImageData(0, 0, c.width, c.height).data, colors = new Set();
      for (let i = 0; i < bytes.length; i += 4) colors.add(`${bytes[i]},${bytes[i + 1]},${bytes[i + 2]}`);
      const plane = document.querySelector(`#preview-${name} .texture-plane`) as HTMLElement;
      summary[name] = { width: image.width, height: image.height, colors: colors.size, actual: plane.style.backgroundImage.includes(images[name]), size: plane.style.backgroundSize, rotation: plane.style.transform };
    }
    return { images, summary };
  }, id);
}
async function live(page: any, id: string) {
  return page.evaluate((value: string) => {
    const w: any = (document.querySelector('#home-frame') as HTMLIFrameElement).contentWindow;
    const { scene, camera, renderer } = w.__houseDebug(), seen = new Set(), materials: any[] = [];
    scene.traverse((o: any) => { for (const m of [].concat(o.material || []) as any[]) {
      if (m.userData?.materialReviewKey !== value || seen.has(m)) continue;
      seen.add(m);
      const properties = renderer.properties.get(m), uniforms = properties.uniforms || {}, gl = renderer.getContext();
      const shader = properties.currentProgram?.vertexShader;
      const source = shader && gl.isShader(shader) ? gl.getShaderSource(shader) : null;
      materials.push({ normal: m.normalScale?.toArray(), roughness: m.roughness, uv: m.userData.worldUV,
        period: uniforms.uWuvPeriod?.value.toArray(), rotation: uniforms.uWuvRot?.value.toArray(), detail: uniforms.uSurfaceDetailParams?.value.x,
        shared: !!m.map?.userData.coupledSurface && m.map.userData.coupledSurface === m.normalMap?.userData.coupledSurface && m.map.userData.coupledSurface === m.roughnessMap?.userData.coupledSurface,
        recipe: m.map?.userData.coupledSurface, source: m.userData.surfaceRecipe?.source,
        hasColorMap: !!m.map, detailKind: m.userData.surfaceNoise?.kind,
        sameUVs: source ? ['vMapUv', 'vNormalMapUv', 'vRoughnessMapUv'].every(k => source.includes(`${k} = wuv;`)) : null });
    }});
    const rig = scene.getObjectByName('viewer: material inspection');
    let inspection = null;
    if (rig) {
      const key = rig.children[0], target = key.target.getWorldPosition(camera.position.clone()), direction = target.clone().sub(camera.position).normalize();
      const helpers: boolean[] = []; rig.traverse((o: any) => helpers.push(o.userData.isHelper === true));
      inspection = { visible: rig.visible, target: target.toArray(), distance: camera.position.distanceTo(target), facing: camera.getWorldDirection(camera.position.clone()).dot(direction),
        allHelpers: helpers.every(Boolean), lights: rig.children.filter((o: any) => o.isLight).map((o: any) => ({ directional: o.isDirectionalLight, shadow: o.castShadow })) };
    }
    return { camera: camera.position.toArray(), near: camera.near, inspection, materials };
  }, id);
}
async function reset(page: any, id: string, defaults: any) {
  await page.locator('#reset-material').click();
  await poll(() => item(page, id), x => Object.keys(inputs).every(k => Math.abs(x.controls[k] - defaults[k]) < 1e-6), 'all default controls restored');
  await page.waitForFunction(() => !(document.querySelector('#surface-controls') as HTMLFieldSetElement).disabled);
}
async function exportJSON(page: any) {
  const pending = page.waitForEvent('download'); await page.locator('#export-review').click();
  const download = await pending, stream = await download.createReadStream(), chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
async function importJSON(page: any, payload: any) {
  await page.locator('#page-message').evaluate((el: HTMLElement) => { el.textContent = ''; });
  const pending = page.waitForEvent('filechooser'); await page.locator('#import-review').click();
  await (await pending).setFiles({ name: 'review.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(payload)) });
  await page.waitForFunction(() => document.querySelector('#page-message')?.textContent?.startsWith('Imported '));
}
async function save(page: any, home: string, id: string, comment: string) {
  await page.locator('#save-review').click();
  await poll(async () => (await (await fetch(endpoint, { redirect: 'error' })).json()).homes?.[home]?.materials?.[id], r => r?.comment === comment, 'GET endpoint confirms POST feedback');
}
function corePowder(items: any[]) {
  return items.find((entry: any) => entry.preset === 'powder-coat' && entry.normalSource === 'fine'
    && /Powder grain on the case/.test(entry.alignment));
}
async function captureMaterialDetail(page: any, profile: string, home: string, entry: any, subject: string, restoreId: string) {
  const light = page.locator('#inspection-light');
  await select(page, entry.id);
  const controls = (await item(page, entry.id)).controls;
  const feedback = [await page.locator('#material-comment').inputValue(), await page.locator('#review-status').inputValue()];
  try {
    await page.locator('#focus-material').click();
    await page.locator('#closeup-material').click();
    if (await light.getAttribute('aria-pressed') !== 'true') await light.click();
    await poll(() => light.getAttribute('aria-pressed'), x => x === 'true', 'macro raking light enabled for capture');
    const inspected = await poll(() => live(page, entry.id), x => x.inspection?.visible && x.inspection.distance < .25, `${subject} macro camera reaches the surface`);
    const standoff = entry.normalSource === 'fine' ? .09 : .22;
    near(inspected.inspection.distance, standoff); near(inspected.near, .01);
    assert.ok(inspected.inspection.allHelpers && inspected.inspection.lights.every((x: any) => !x.shadow));
    let normalPixelProof: any = null;
    if (subject === 'core' && controls.normalStrength > 0) {
      const pixels = async (compare: boolean) => page.locator('#home-frame').evaluate((frame: HTMLIFrameElement, compare: boolean) => new Promise<any>(resolve => {
        const w: any = frame.contentWindow; w.__houseViewer.control.requestDraw();
        w.requestAnimationFrame(() => w.requestAnimationFrame(() => {
          const source = w.__houseDebug().renderer.domElement, canvas = frame.contentDocument!.createElement('canvas');
          canvas.width = 256; canvas.height = Math.max(1, Math.round(source.height / source.width * 256));
          const ctx = canvas.getContext('2d')!; ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
          const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          if (!compare) { w.__normalPixelReference = data; resolve(null); return; }
          const reference = w.__normalPixelReference; let changed = 0, absolute = 0, nonblack = 0;
          for (let i = 0; i < data.length; i += 4) {
            const delta = Math.abs(data[i] - reference[i]) + Math.abs(data[i + 1] - reference[i + 1]) + Math.abs(data[i + 2] - reference[i + 2]);
            if (delta) changed++; absolute += delta; if (data[i] || data[i + 1] || data[i + 2]) nonblack++;
          }
          delete w.__normalPixelReference;
          resolve({ pixels: data.length / 4, changedPixels: changed, meanAbsoluteRgb: absolute / (data.length / 4 * 3), nonblackPixels: nonblack });
        }));
      }), compare);
      await pixels(false);
      try { await setRange(page, entry.id, 'normalStrength', 0); normalPixelProof = await pixels(true); }
      finally { await setRange(page, entry.id, 'normalStrength', controls.normalStrength); }
      assert.ok(normalPixelProof.nonblackPixels > 0 && normalPixelProof.changedPixels > 0, 'Core grain changes actual macro pixels, rather than only a bound shader uniform');
    }
    // Wait for two frames of the existing live viewer, including the newly enabled light.
    await page.locator('#home-frame').evaluate((frame: HTMLIFrameElement) => new Promise<void>(resolve => frame.contentWindow!.requestAnimationFrame(() => frame.contentWindow!.requestAnimationFrame(() => resolve()))));
    const file = `renders/material-details/${profile}-${home}-${subject}.png`;
    const png = await page.locator('#home-frame').screenshot({ path: path.join(out, file) });
    const actual = await item(page, entry.id);
    const record = { home, profile, subject, label: actual.label, materialId: actual.id, normalSource: actual.normalSource,
      geometryCoverage: actual.coverage.bevels, file, inspectionLight: true, view: 'macro', lighting: 'Raking directional + fill (unshadowed)',
      standoffMetres: inspected.inspection.distance, nearMetres: inspected.near,
      normalPixelProof,
      dimensions: { width: png.readUInt32BE(16), height: png.readUInt32BE(20) } };
    detailRenders.push(record);
    assert.deepEqual(actual.controls, controls, 'macro capture keeps restored material controls');
    assert.deepEqual([await page.locator('#material-comment').inputValue(), await page.locator('#review-status').inputValue()], feedback, 'macro capture keeps review feedback');
    return record;
  } finally {
    if (await light.getAttribute('aria-pressed') === 'true') await light.click();
    await poll(() => light.getAttribute('aria-pressed'), x => x === 'false', 'capture restores inspection lighting off');
    await select(page, restoreId); await page.locator('#focus-material').click();
    near((await live(page, restoreId)).near, .2);
  }
}
try {
  for (const profile of [{ name: 'desktop', viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 }, { name: 'mobile', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]) {
    const { name, ...options } = profile, context = await browser.newContext(options), page = await context.newPage();
    await context.route((target: URL) => target.port === '8938', (route: any) => route.abort('blockedbyclient'));
    const result: any = { name, ...options, homes: [], pageErrors: [], consoleErrors: [] }; audit.profiles.push(result);
    page.on('pageerror', (e: Error) => result.pageErrors.push(e.message));
    page.on('console', (m: any) => { if (m.type() === 'error') result.consoleErrors.push(m.text()); });
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      for (const [home, label] of Object.entries(homes)) {
        console.log(`RUN ${name} ${home}`);
        if (await page.locator('#home-select').inputValue() !== home) await page.locator('#home-select').selectOption(home);
        await ready(page, home);
        const items = await inventory(page); inventories[home] ??= items;
        items.forEach(checkCoverage);
        const record: any = { id: home, label, count: items.length, inventory: items }; result.homes.push(record);
        assert.equal(await page.locator('.material-row').count(), items.length, 'the full actual inventory remains available');
        assert.equal(new Set(items.map((x: any) => x.id)).size, items.length);
        assert.equal(await page.locator('#viewer-heading').textContent(), label);
        const chosen = wood(items); assert.ok(chosen, 'coupled wood furniture exists');
        await select(page, chosen.id);
        await coverageUI(page, chosen);
        for (const [key, input] of Object.entries(inputs)) {
          assert.equal(await page.locator(`#${input}`).isEnabled(), chosen.supports[key]);
          assert.equal(await page.locator(`[data-setting="${key}"]`).isVisible(), chosen.supports[key], 'unsupported settings are hidden');
        }
        assert.equal(await page.locator('label[for="normal-strength"]').textContent(), 'Normal strength');
        const before = await live(page, chosen.id), maps = await previews(page, chosen.id);
        assert.ok(before.materials.length > 0);
        assert.ok(before.materials.every((m: any) => m.shared && m.source === 'coupled-height'), 'live colour, normal and roughness share the exact recipe object');
        assert.ok(before.materials.some((m: any) => m.sameUVs === true), 'compiled live shader assigns the same UV to all three maps');
        for (const m of Object.values(maps.summary) as any[]) assert.ok(m.actual && m.width > 8 && m.colors > 1, 'actual non-flat texture pixels');
        const second = items.find((x: any) => x.id !== chosen.id && x.preset === chosen.preset && x.supports.textureScale);
        assert.ok(second); const independent = await live(page, second.id);
        for (const [key, value] of Object.entries({ normalStrength: 1.15, roughness: 0.31, textureScale: 1.75, rotation: 37 })) await setRange(page, chosen.id, key, value);
        const after = await live(page, chosen.id), updated = await previews(page, chosen.id);
        for (let i = 0; i < after.materials.length; i++) {
          const m = after.materials[i], old = before.materials[i]; near(m.normal[0], 1.15); near(m.normal[1], 1.15);
          near(m.roughness, old.roughness * 0.31 / chosen.controls.roughness);
          for (let j = 0; j < 2; j++) near(m.uv.period[j], old.uv.period[j] * 1.75 / chosen.controls.textureScale);
          near(m.uv.rotation, old.uv.rotation + (37 - chosen.controls.rotation) * Math.PI / 180);
          if (m.period) { m.period.forEach((v: number, j: number) => near(v, m.uv.period[j])); near(m.rotation[0], Math.cos(m.uv.rotation)); near(m.rotation[1], Math.sin(m.uv.rotation)); }
        }
        assert.deepEqual((await live(page, second.id)).materials, independent.materials, 'editing one wood material does not edit another sharing its textures');
        for (const m of Object.values(updated.summary) as any[]) { assert.equal(m.size, '43.75% 43.75%'); assert.equal(m.rotation, 'rotate(37deg)'); }
        assert.notEqual(updated.images.normal, maps.images.normal); assert.notEqual(updated.images.roughness, maps.images.roughness);
        await reset(page, chosen.id, chosen.defaults);
        // A real keyboard interaction complements the range input-event checks.
        await page.locator('#normal-strength').focus(); await page.locator('#normal-strength').press('Home'); await page.locator('#normal-strength').press('ArrowRight');
        await poll(() => item(page, chosen.id), x => Math.abs(x.controls.normalStrength - 0.05) < 1e-6, 'keyboard adjusts normal strength');
        await reset(page, chosen.id, chosen.defaults);
        const detail = items.find((x: any) => x.normalSource === 'fine');
        assert.ok(detail, 'fine grain is reported as an actual normal layer'); await select(page, detail.id);
        await coverageUI(page, detail);
        assert.equal(await page.locator('[data-setting="normalStrength"]').isVisible(), true);
        assert.equal(await page.locator('[data-setting="detailStrength"]').isVisible(), false);
        assert.equal(await page.locator('#preview-normal').isVisible(), true);
        assert.equal(await page.locator('#normal-caption').textContent(), 'Fine grain normal');
        await setRange(page, detail.id, 'normalStrength', 1.35);
        assert.ok((await live(page, detail.id)).materials.some((m: any) => Math.abs(m.detail - 1.35) < 1e-6), 'primary normal strength reaches the actual grain shader uniform above 1');
        near((await item(page, detail.id)).controls.detailStrength, 1);
        const legacyPatch = await page.evaluate((id: string) => (document.querySelector('#home-frame') as HTMLIFrameElement).contentWindow!['__houseMaterialReview'].update(id, { detailStrength: 0.4 }), detail.id);
        near(legacyPatch.controls.normalStrength, 0.4); near(legacyPatch.controls.detailStrength, 0.4);
        assert.ok((await live(page, detail.id)).materials.some((m: any) => Math.abs(m.detail - 0.4) < 1e-6), 'legacy detail-only API patches still reach grain');
        await reset(page, detail.id, detail.defaults);
        const both = items.find((x: any) => x.supports.detailStrength && x.normalSource !== 'fine');
        if (both) {
          await select(page, both.id); const baseStrength = both.controls.normalStrength;
          assert.equal(await page.locator('[data-setting="detailStrength"]').isVisible(), true);
          await setRange(page, both.id, 'detailStrength', 0.65);
          near((await item(page, both.id)).controls.normalStrength, baseStrength);
          assert.ok((await live(page, both.id)).materials.some((m: any) => Math.abs(m.detail - 0.65) < 1e-6));
          await setRange(page, both.id, 'detailStrength', both.controls.detailStrength);
        }
        const notApplicable = items.find((x: any) => x.normalSource === 'none');
        if (notApplicable) {
          await select(page, notApplicable.id); await coverageUI(page, notApplicable);
          assert.equal(await page.locator('[data-setting="normalStrength"]').isVisible(), false);
          assert.equal(await page.locator('[data-setting="detailStrength"]').isVisible(), false);
          assert.equal(await page.locator('#preview-normal').isVisible(), false);
          assert.match(await page.locator('#normal-coverage').textContent(), /N\/A/);
        }
        const beveled = items.find((x: any) => x.coverage.bevels.added && x.coverage.bevels.radiusWorldCount);
        if (beveled) { await select(page, beveled.id); await coverageUI(page, beveled); }
        const brick = items.find((x: any) => x.preset === 'brick' && x.supports.textureScale && x.supports.rotation);
        if (brick) {
          await select(page, brick.id); const beforeBrick = await live(page, brick.id);
          assert.ok(beforeBrick.materials.length > 0);
          await setRange(page, brick.id, 'textureScale', 1.25); await setRange(page, brick.id, 'rotation', 19);
          const afterBrick = await live(page, brick.id);
          for (let i = 0; i < afterBrick.materials.length; i++) {
            const m = afterBrick.materials[i], old = beforeBrick.materials[i];
            for (let j = 0; j < 2; j++) near(m.uv.period[j], old.uv.period[j] * 1.25 / brick.controls.textureScale);
            near(m.uv.rotation, old.uv.rotation + (19 - brick.controls.rotation) * Math.PI / 180);
            if (m.sameUVs !== null) assert.equal(m.sameUVs, true, 'brick colour, normal and roughness share the compiled mapping');
          }
          await setRange(page, brick.id, 'textureScale', brick.controls.textureScale); await setRange(page, brick.id, 'rotation', brick.controls.rotation);
          record.brickAlignment = { id: brick.id, mappingControlsStayLinked: true };
        }
        const leather = items.find((x: any) => x.preset === 'leather');
        if (leather) {
          const state = await live(page, leather.id); assert.ok(state.materials.length > 0);
          assert.ok(state.materials.every((m: any) => !m.hasColorMap && /\.leather\.normal$/.test(m.detailKind)), 'leather has pores and retains its flat colour instead of receiving timber maps');
          record.leather = { id: leather.id, poresInsteadOfTimber: true };
        }
        // Restore saved settings after checking defaults.
        for (const target of [detail, chosen]) {
          await select(page, target.id);
          for (const key of Object.keys(inputs)) if (target.supports[key] && Math.abs((await item(page, target.id)).controls[key] - target.controls[key]) > 1e-6) await setRange(page, target.id, key, target.controls[key]);
        }
        const camera = (await live(page, chosen.id)).camera; await page.locator('#focus-material').click();
        await poll(() => live(page, chosen.id), s => JSON.stringify(s.camera) !== JSON.stringify(camera), 'Focus changes the live camera');
        if (home === 'lakecabin') {
          const focused = (await live(page, chosen.id)).camera;
          const controlsBeforePreview = (await item(page, chosen.id)).controls;
          const feedbackBeforePreview = [await page.locator('#material-comment').inputValue(), await page.locator('#review-status').inputValue()];
          await page.locator('#closeup-material').click();
          await poll(() => live(page, chosen.id), s => JSON.stringify(s.camera) !== JSON.stringify(focused), 'Surface close-up moves toward the actual surface');
          const light = page.locator('#inspection-light');
          assert.equal(await light.isVisible(), true, 'viewer supplies the optional preview-light callback');
          assert.equal(await light.getAttribute('aria-pressed'), 'false');
          assert.equal((await live(page, chosen.id)).inspection, null, 'extra lights are absent from the default review');
          await light.click(); await poll(() => light.getAttribute('aria-pressed'), x => x === 'true', 'surface inspection light enabled');
          const inspected = await live(page, chosen.id);
          assert.ok(inspected.inspection?.visible && inspected.inspection.allHelpers);
          assert.equal(inspected.inspection.lights.length, 2);
          assert.ok(inspected.inspection.lights.every((x: any) => x.directional && !x.shadow));
          near(inspected.inspection.distance, .22);
          near(inspected.near, .01); near(inspected.inspection.facing, 1);
          await light.click(); await poll(() => light.getAttribute('aria-pressed'), x => x === 'false', 'surface inspection light disabled');
          assert.equal((await live(page, chosen.id)).inspection.visible, false);
          assert.deepEqual((await item(page, chosen.id)).controls, controlsBeforePreview, 'preview focus and lighting preserve material settings');
          assert.deepEqual([await page.locator('#material-comment').inputValue(), await page.locator('#review-status').inputValue()], feedbackBeforePreview, 'preview controls preserve notes/status');
          const closeup = (await live(page, chosen.id)).camera;
          await page.locator('#overview-home').click();
          await poll(() => live(page, chosen.id), s => JSON.stringify(s.camera) !== JSON.stringify(closeup), 'Overview returns from material focus');
          await page.locator('#focus-material').click();
          assert.ok(!(await page.locator('#open-home').getAttribute('href')).includes('materialReview'), 'Open home has full tour controls');
          assert.ok(await page.evaluate(() => {
            const doc = (document.querySelector('#home-frame') as HTMLIFrameElement).contentDocument!;
            return ['.vh-top', '.vh-dock', '.vh-flybar'].every(s => doc.defaultView!.getComputedStyle(doc.querySelector(s)!).display === 'none');
          }), 'the review preview leaves room for the material');
        }
        assert.equal(await page.locator('#material-message[data-tone="error"]').count(), 0);
        const width = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
        assert.ok(width.document <= width.viewport + 1 && width.body <= width.viewport + 1, `no page horizontal overflow: ${JSON.stringify(width)}`);
        record.pairedMaterial = { id: chosen.id, label: chosen.label, maps: updated.summary, liveBefore: before, liveAfter: after, focus: true, defaults: true, unifiedGrainNormal: detail.id, coverage: true, additionalDetail: both?.id, independentMaterial: second.id, width };
        if (name === 'mobile') {
          await page.locator('#texture-rotation').scrollIntoViewIfNeeded();
          const visible = await page.evaluate(() => {
            const view = document.querySelector('.viewer')!.getBoundingClientRect(), control = document.querySelector('#texture-rotation')!.getBoundingClientRect();
            return { viewerTop: view.top, viewerBottom: view.bottom, controlTop: control.top, controlBottom: control.bottom, height: innerHeight };
          });
          assert.ok(visible.viewerTop >= 0 && visible.viewerTop <= 16 && visible.viewerBottom <= visible.height, `sticky home stays visible: ${JSON.stringify(visible)}`);
          assert.ok(visible.controlTop >= visible.viewerBottom && visible.controlBottom <= visible.height, 'slider and live home are visible together');
          record.pairedMaterial.stickyViewer = visible;
          if (home === 'lakecabin') await page.screenshot({ path: path.join(out, 'renders', 'materials-review-mobile-controls.png'), fullPage: false });
        }
        console.log(`PASS ${name} ${home}: ${items.length} groups, real maps/live controls/defaults/focus`);
        if (home === 'lakecabin') {
          await page.waitForFunction(() => (document.querySelector('#save-status') as HTMLElement)?.dataset.tone === 'success');
          await page.locator('.inspector').evaluate((el: HTMLElement) => { el.scrollTop = 0; }); await page.evaluate(() => scrollTo(0, 0));
          await page.screenshot({ path: path.join(out, 'renders', `materials-review-${name}.png`), fullPage: name === 'mobile' });
        }
        // Add macro proof after existing home checks / screenshots, preserving their baseline conditions.
        const woodProof = await captureMaterialDetail(page, name, home, chosen, 'wood', chosen.id);
        const core = corePowder(items);
        assert.ok(core, 'The actual exterior Core powder-coat material is available for inspection');
        const coreProof = core ? await captureMaterialDetail(page, name, home, core, 'core', chosen.id) : null;
        if (!core) detailSkipped.push({ home, profile: name, subject: 'core', reason: 'No Core powder-coat normal material is available.' });
        record.materialDetailRenders = [woodProof, coreProof].filter(Boolean).map((entry: any) => entry.file);
      }
      await page.locator('#home-select').selectOption('lakecabin'); await ready(page, 'lakecabin');
      const chosen = wood(await inventory(page)); await select(page, chosen.id);
      const originalComment = await page.locator('#material-comment').inputValue(), originalStatus = await page.locator('#review-status').inputValue();
      await setRange(page, chosen.id, 'textureScale', 1.65); await setRange(page, chosen.id, 'rotation', -29);
      const note = `${marker} ${name}\nRound-trip note: café / 木材`;
      await page.locator('#material-comment').fill(note); await page.locator('#review-status').selectOption('Approved'); await save(page, 'lakecabin', chosen.id, note);
      const saved = await (await fetch(endpoint, { redirect: 'error' })).json(); assert.equal(saved.homes.lakecabin.materials[chosen.id].status, 'Approved');
      await page.reload(); await ready(page, 'lakecabin'); assert.equal(await page.locator('#material-comment').inputValue(), note);
      near((await item(page, chosen.id)).controls.textureScale, 1.65); near((await item(page, chosen.id)).controls.rotation, -29);
      // Clear storage before app startup, proving the endpoint restores a fresh browser copy.
      await page.addInitScript(() => { if (window.top === window && location.pathname.endsWith('/materials.html')) { localStorage.removeItem('ci.featured-home-material-review.v1'); (window as any).__materialAuditEmptyStorage = true; } });
      await page.reload(); await ready(page, 'lakecabin'); assert.equal(await page.evaluate(() => (window as any).__materialAuditEmptyStorage), true);
      assert.equal(await page.locator('#material-comment').inputValue(), note); assert.equal(await page.locator('#review-status').inputValue(), 'Approved');
      near((await item(page, chosen.id)).controls.textureScale, 1.65);
      const exported = await exportJSON(page);
      for (const home of Object.keys(homes)) assert.ok(Object.keys(exported.homes[home].materials).length >= inventories[home].length, `export includes ${home}`);
      await page.locator('#material-comment').fill(`${marker} changed`); await page.locator('#review-status').selectOption('Needs changes'); await setRange(page, chosen.id, 'textureScale', 3.25);
      await importJSON(page, exported); assert.equal(await page.locator('#material-comment').inputValue(), note); assert.equal(await page.locator('#review-status').inputValue(), 'Approved');
      near((await item(page, chosen.id)).controls.textureScale, 1.65);
      const fine = (await inventory(page)).find((x: any) => x.normalSource === 'fine'); assert.ok(fine);
      const legacy = structuredClone(exported), old = legacy.homes.lakecabin.materials[fine.id];
      assert.ok(old, 'export retains fine grain material IDs');
      delete old.normalSource; delete old.normalReason; delete old.coverage;
      old.supports.normalStrength = false; old.supports.detailStrength = true;
      old.controls.normalStrength = 0; old.controls.detailStrength = 0.25;
      const legacyNote = `${marker} previous fine-grain note\nKeep this feedback: café / 木材`;
      old.comment = legacyNote; old.status = 'Needs changes'; legacy.homes.lakecabin.selectedMaterialId = fine.id;
      await importJSON(page, legacy); await select(page, fine.id);
      near((await item(page, fine.id)).controls.normalStrength, 0.25);
      assert.ok((await live(page, fine.id)).materials.some((m: any) => Math.abs(m.detail - 0.25) < 1e-6), 'legacy import migrates the actual normal uniform');
      assert.equal(await page.locator('#material-comment').inputValue(), legacyNote); assert.equal(await page.locator('#review-status').inputValue(), 'Needs changes');
      await setRange(page, fine.id, 'normalStrength', 1.45);
      const strongFine = await exportJSON(page), migrated = strongFine.homes.lakecabin.materials[fine.id];
      assert.equal(migrated.normalSource, 'fine'); assert.equal(migrated.supports.normalStrength, true); assert.equal(migrated.supports.detailStrength, false);
      near(migrated.controls.normalStrength, 1.45); near(migrated.controls.detailStrength, 1); assert.equal(migrated.comment, legacyNote);
      await setRange(page, fine.id, 'normalStrength', 0.6); await importJSON(page, strongFine); await select(page, fine.id);
      near((await item(page, fine.id)).controls.normalStrength, 1.45); near((await item(page, fine.id)).controls.detailStrength, 1);
      assert.equal(await page.locator('#material-comment').inputValue(), legacyNote); assert.equal(await page.locator('#review-status').inputValue(), 'Needs changes');
      await save(page, 'lakecabin', fine.id, legacyNote); await page.reload(); await ready(page, 'lakecabin'); await select(page, fine.id);
      near((await item(page, fine.id)).controls.normalStrength, 1.45); assert.equal(await page.locator('#material-comment').inputValue(), legacyNote);
      await importJSON(page, exported); await select(page, chosen.id);
      assert.equal(await page.locator('#material-comment').inputValue(), note, 'existing notes on other materials survive legacy migration');
      assert.equal(await page.locator('#review-status').inputValue(), 'Approved');
      await reset(page, chosen.id, chosen.defaults); assert.equal(await page.locator('#material-comment').inputValue(), note, 'defaults preserve feedback');
      for (const key of Object.keys(inputs)) if (chosen.supports[key] && Math.abs(chosen.controls[key] - chosen.defaults[key]) > 1e-6) await setRange(page, chosen.id, key, chosen.controls[key]);
      await page.locator('#material-comment').fill(originalComment); await page.locator('#review-status').selectOption(originalStatus); await save(page, 'lakecabin', chosen.id, originalComment);
      const cleanExport = await exportJSON(page); assert.ok(!JSON.stringify(cleanExport).includes(marker));
      fs.writeFileSync(path.join(out, 'material-review-inventory.json'), `${JSON.stringify(cleanExport, null, 2)}\n`);
      result.persistence = { endpointGETPOST: true, localReload: true, serverOnlyReload: true, exportAllFive: true, importRestoresSettingsAndFeedback: true, legacyGrainImportMigratesPrimary: true, strongFineNormalRoundTrip: true, previousNotesPreserved: true, defaultsPreserveFeedback: true };
      assert.deepEqual(result.pageErrors, []); assert.deepEqual(result.consoleErrors, []);
      console.log(`PASS ${name} persistence, reload, export/import`);
    } catch (error) {
      const failure = { profile: name, error: String(error), stack: (error as Error).stack }; audit.failures.push(failure); console.error('FAIL', name, error);
    } finally { await context.close(); }
  }
} finally {
  await browser.close(); audit.browserClosedAt = new Date().toISOString(); console.log('BROWSER_CLOSED: all material-review browser contexts have closed.');
  // Restore through the real endpoint after browsers close, so delayed autosaves cannot reintroduce test data.
  try {
    const restored: any = { schema: 'ci.house-material-review', version: 1, updatedAt: initial.updatedAt || null, homes: {} };
    for (const [home, label] of Object.entries(homes)) {
      const materials: any = {};
      for (const entry of inventories[home] || []) { const { defaults, ...record } = entry; materials[entry.id] = { ...record, controls: defaults, comment: '', status: 'Draft', updatedAt: null }; }
      Object.assign(materials, initial.homes?.[home]?.materials || {});
      restored.homes[home] = { label, selectedMaterialId: initial.homes?.[home]?.selectedMaterialId || wood(inventories[home] || [])?.id || null, updatedAt: initial.homes?.[home]?.updatedAt || null, materials };
    }
    const response = await fetch(endpoint, { method: 'POST', redirect: 'error', headers: { Origin: new URL(url).origin, 'Content-Type': 'application/json' }, body: JSON.stringify(restored) });
    assert.equal(response.status, 200); const verified = await (await fetch(endpoint, { redirect: 'error' })).json(); assert.ok(!JSON.stringify(verified).includes(marker));
    for (const home of Object.keys(homes)) for (const [id, record] of Object.entries(initial.homes?.[home]?.materials || {})) assert.deepEqual(verified.homes[home].materials[id], record, 'existing feedback/settings preserved');
    audit.cleanup = { restoredInitialRecords: true, removedTestFeedbackAndSettings: true, inventories: Object.fromEntries(Object.entries(restored.homes).map(([id, home]: any) => [id, Object.keys(home.materials).length])) };
  } catch (error) { audit.failures.push({ cleanup: String(error) }); console.error('FAIL cleanup', error); }
  audit.finishedAt = new Date().toISOString(); audit.passed = audit.failures.length === 0;
  audit.materialDetailRenders = { manifest: 'material-detail-renders.json', count: detailRenders.length, skipped: detailSkipped };
  fs.writeFileSync(path.join(out, 'material-detail-renders.json'), `${JSON.stringify(detailRenders, null, 2)}\n`);
  fs.writeFileSync(path.join(out, 'material-review-audit.json'), `${JSON.stringify(audit, null, 2)}\n`);
}
if (!audit.passed) process.exitCode = 1;
console.log(`${audit.passed ? 'PASS' : 'FAIL'} material review: ${audit.profiles.map((p: any) => `${p.name} ${p.homes.length}/5 homes`).join(', ')}; ${path.join(out, 'material-review-audit.json')}`);
