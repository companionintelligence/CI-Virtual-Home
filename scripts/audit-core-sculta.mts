#!/usr/bin/env -S node --experimental-strip-types
// Manual, isolated asset audit. No build, derived scene, material or source is
// written. The studio is fulfilled in memory on each selected site's origin.
// PORTAL_GL=default node --experimental-strip-types scripts/audit-core-sculta.mts \
//   --before /tmp/ci-core-sculta-20261221/before-site --after /path/to/site --run
// --smoke performs a short real-browser check; it is not a performance verdict.
// --inventory-only is CPU-only. --viewer-houses lakecabin,aurora,... also audits
// the actual fixed-resolution surfaceAudit pipeline, one browser at a time.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { ROOT, serve, loadPlaywright, LAUNCH_ARGS, stubGoogleFonts, parseArgs } from './portal-lib.mts';

const args = parseArgs(process.argv.slice(2));
const TASK = '/tmp/ci-core-sculta-20261221';
const sitePaths = { before: path.resolve(args.before || path.join(TASK, 'before-site')), after: path.resolve(args.after || path.join(TASK, 'after-site')) };
const out = path.resolve(args.out || path.join(TASK, args.smoke ? 'smoke' : 'audit'));
assert(out.startsWith(TASK + path.sep), `All results must stay under ${TASK}`);
const reviewFile = path.join(ROOT, 'reference/design/core-sculta-2026-12-21/review.html');
const allowed = new Set(['before', 'after', 'out', 'run', 'smoke', 'capture-only', 'measure-only', 'inventory-only', 'self-test', 'help', 'profiles', 'blocks', 'samples', 'warmup', 'loops', 'viewer-houses']);
for (const key of Object.keys(args)) assert(allowed.has(key), `Unknown argument --${key}`);
const versions = ['before', 'after'] as const;
type Version = typeof versions[number];
type Profile = { id: string; width: number; height: number; dpr: number; cpuRate: number; mobile: boolean };
const allProfiles: Profile[] = [
  { id: 'desktop', width: 1440, height: 900, dpr: 1, cpuRate: 1, mobile: false },
  { id: 'mobile', width: 390, height: 844, dpr: 2, cpuRate: 4, mobile: true },
];
const profileNames = (args.profiles || (args.smoke ? 'desktop' : 'desktop,mobile')).split(',');
assert(profileNames.every(id => allProfiles.some(p => p.id === id)), 'Profiles must be desktop and/or mobile');
const profiles = allProfiles.filter(p => profileNames.includes(p.id));
function integer(key: string, value: number, min: number, max: number) {
  const parsed = args[key] === undefined ? value : Number(args[key]); assert(Number.isInteger(parsed) && parsed >= min && parsed <= max, `Invalid --${key}`); return parsed;
}
const options = { blocks: integer('blocks', args.smoke ? 1 : 3, 1, 10), samples: integer('samples', args.smoke ? 3 : 40, 2, 300),
  warmup: integer('warmup', args.smoke ? 3 : 25, 1, 120), loops: integer('loops', args.smoke ? 1 : 3, 1, 12) };
const viewerHouses = args['viewer-houses'] ? args['viewer-houses'].split(',') : [];
assert(viewerHouses.every(id => /^[a-z0-9-]+$/.test(id)), 'Invalid viewer house id');
const sha = (bytes: string | Uint8Array) => crypto.createHash('sha256').update(bytes).digest('hex');
function write(name: string, value: any) { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, name), typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n'); }
function summary(values: number[]) {
  if (!values.length) return null; const sorted = [...values].sort((a, b) => a - b);
  const at = (percentile: number) => sorted[Math.min(sorted.length - 1, Math.ceil(percentile * sorted.length) - 1)];
  return { samples: sorted.length, median: at(.5), p95: at(.95), min: sorted[0], max: sorted.at(-1) };
}
function extractFactory(source: string) {
  const start = source.indexOf('      createCompanionCore('), end = source.indexOf('      // A cable:', start);
  assert(start >= 0 && end > start, 'Native factory boundaries must match room-creator.html'); return source.slice(start, end);
}
function fingerprint(site: string) {
  const files = ['room-creator.html', 'assets/core-enclosure.js', 'assets/core-sculta.js', 'assets/featured-surfaces.js', 'assets/surface-noise.js', 'assets/surface-tangents.js', 'assets/vendor/three/three.module.min.js'];
  return Object.fromEntries(files.map(name => [name, fs.existsSync(path.join(site, name)) ? sha(fs.readFileSync(path.join(site, name))) : null]));
}
async function inventory(site: string) {
  const html = fs.readFileSync(path.join(site, 'room-creator.html'), 'utf8'), THREE = await import(pathToFileURL(path.join(site, 'assets/vendor/three/three.module.min.js')).href);
  const factory = vm.runInNewContext(`({${extractFactory(html)}})`, { THREE, AssetFactory: {
    _coreMeshMaterial: () => new THREE.MeshStandardMaterial(), _coreMeshDepth: () => new THREE.MeshDepthMaterial(),
    _coreFinTexture: () => null, _coreGlowTexture: () => null,
  } });
  const rows = [];
  for (const finish of ['chalk', 'charcoal']) for (const pose of ['prone', 'upright']) {
    const root = factory.createCompanionCore({ finish, pose }), native = root.userData.core;
    const geometries = new Set(), buffers = new Set(); let meshes = 0, triangles = 0, bytes = 0;
    root.traverse(o => { if (!o.isMesh) return; meshes++; const g = o.geometry; triangles += (g.index?.count || g.attributes.position.count) / 3;
      if (geometries.has(g)) return; geometries.add(g); for (const attr of [g.index, ...Object.values<any>(g.attributes)].filter(Boolean)) if (!buffers.has(attr)) { buffers.add(attr); bytes += attr.array.byteLength; }
    });
    const box = native.box(), angle = .4; native.spin(angle); native.setPower(1); native.tick(.1);
    assert(Math.abs(root.getObjectByName('fan rotor').rotation.y - angle - .1 * Math.PI * 3) < 1e-8);
    rows.push({ finish, pose, meshes, triangles, geometryBytes: bytes, dimensions: [native.W, native.H, native.D],
      bounds: { min: box.min.toArray(), max: box.max.toArray() }, nativeApi: Object.keys(native).filter(key => typeof native[key] === 'function') });
  }
  return { site, files: fingerprint(site), factorySourceSha256: sha(extractFactory(html)), rows,
    scope: 'CPU inventory of the actual native page factory only, before refinement. Texture helpers are stubbed. This is not a material, Sculta-geometry or performance result.' };
}
if (args['self-test']) {
  assert.equal(summary([9, 1, 3, 5]).median, 3); assert.equal(summary([9, 1, 3, 5]).p95, 9); assert.equal(summary([]), null);
  extractFactory(fs.readFileSync(path.join(ROOT, 'room-creator.html'), 'utf8'));
  const script = fs.readFileSync(reviewFile, 'utf8').match(/<script>([\s\S]*)<\/script>/)?.[1]; assert(script); new vm.Script(script);
  console.log('Passed: argument, summary, native factory extractor and browser-script syntax checks.'); process.exit(0);
}
if (args.help || !['run', 'smoke', 'inventory-only'].some(key => args[key])) {
  console.log(`Core Sculta review. Explicit launch required.\n\nCPU only:\n  node --experimental-strip-types scripts/audit-core-sculta.mts --inventory-only --after ${ROOT}\n\nShort browser smoke (not a performance verdict):\n  PORTAL_GL=default node --experimental-strip-types scripts/audit-core-sculta.mts --smoke --after ${ROOT}\n\nFinal captures and ABBA timings:\n  PORTAL_GL=default node --experimental-strip-types scripts/audit-core-sculta.mts --run --before ${sitePaths.before} --after ${sitePaths.after}\n\nOptional full-player comparisons: --viewer-houses lakecabin,aurora,seraphine,studio-loft,mesamariposa\nAll outputs: ${out}\nThe harness never builds or mutates a selected site.`); process.exit(0);
}
for (const site of Object.values(sitePaths)) assert(fs.existsSync(path.join(site, 'room-creator.html')), `Missing site: ${site}`);
if (args['inventory-only']) {
  const rows: any = {}; for (const version of versions) rows[version] = await inventory(sitePaths[version]);
  write('cpu-inventory.json', { generatedAt: new Date().toISOString(), variants: rows }); console.log(`CPU-only inventory written to ${path.join(out, 'cpu-inventory.json')}`); process.exit(0);
}
assert.equal(process.env.PORTAL_GL, 'default', 'Use PORTAL_GL=default so this comparison uses the requested host GPU path.');
const report: any = { generatedAt: new Date().toISOString(), status: 'running', smoke: !!args.smoke, sitePaths,
  method: { source: 'Each site’s actual AssetFactory plus applyFeaturedSurfaces; no GLBs or shader replacements.',
    serviceBefore: 'Before service view (audit pose): original three masked lid faces and five seam strips. Poses copied from the after model’s native setOpen, never added to the public before API.',
    comparison: 'Fixed canonical cameras and exact drawing buffers; one active page at a time, no autonomous render loop, dynamic shadow maps.',
    timing: 'Balanced ABBA blocks; warmed per trial. CPU submission excludes the fence. Fenced wall time includes gl.finish and is only a proxy. GPU elapsed queries are discarded on any disjoint flag. No inferred display FPS.',
    mobile: '390×844 CSS px, DPR2, touch emulation, explicit 4× CPU throttle on the host GPU. Not a physical phone or WebXR test.',
    byteCounts: 'Mesh buffers are unique BufferAttribute uploads; asset textures include material, shadow-mask and shader-detail textures. Texture bytes estimate texels plus mipmaps, excluding driver overhead, PMREM and shadow render targets.' },
  environment: { platform: process.platform, arch: process.arch, cpu: os.cpus()[0]?.model, logicalCpus: os.cpus().length,
    loadAverage: os.loadavg(), uptimeSeconds: os.uptime(), portalGl: process.env.PORTAL_GL, launchArgs: LAUNCH_ARGS },
  inputs: Object.fromEntries(versions.map(v => [v, fingerprint(sitePaths[v])])), profiles, timingOptions: options,
  captures: [], interactions: [], comparisons: [], performance: [], viewer: [], failures: [], consoleErrors: [] };
const captures = !args['measure-only'], timing = !args['capture-only'];
const save = () => write('audit.json', report);
function recordFailure(label: string, error: any) { const detail = error?.stack || (typeof error === 'object' ? JSON.stringify(error, null, 2) : String(error)); report.failures.push({ label, error: detail }); console.error(label, detail); save(); }
function invariant(condition: any, message: string) { assert(condition, message); }
function nearArray(a: any[], b: any[], epsilon = 1e-8) { return a.length === b.length && a.every((n, i) => typeof n === 'number' ? Math.abs(n - b[i]) < epsilon : n === b[i]); }
function compactMetrics(m: any) { const { materialContracts, surfaceReport, textures, interiorShadowFlags, ...rest } = m; return rest; }
function aggregate(trials: any[]) {
  return Object.fromEntries(versions.map(version => {
    const rows = trials.filter(r => r.version === version), summaries = rows.map(r => summary(r.cpuSubmissionMs)?.median ?? 0);
    return [version, { trialMedianCpuSubmissionMs: summary(summaries), cpuSubmissionMs: summary(rows.flatMap(r => r.cpuSubmissionMs)),
      gpuElapsedMs: summary(rows.flatMap(r => r.gpuMs)), fencedWallProxyMs: summary(rows.flatMap(r => r.fencedWallProxyMs)),
      disjointTrials: rows.filter(r => r.disjoint).length, missingGpuSamples: rows.reduce((n, r) => n + r.missingGpuSamples, 0),
      metrics: rows[0]?.metrics, trials: rows.map(({ metrics, ...r }) => ({ ...r, cpuSummary: summary(r.cpuSubmissionMs), gpuSummary: summary(r.gpuMs), wallSummary: summary(r.fencedWallProxyMs) })) }];
  }));
}
const servers: Partial<Record<Version, Awaited<ReturnType<typeof serve>>>> = {};
let browser: any;
const studioHtml = fs.readFileSync(reviewFile, 'utf8');
async function makePage(context: any, version: Version, profile: Profile, studio: boolean, house = '') {
  const page = await context.newPage(), cdp = await context.newCDPSession(page); page.setDefaultTimeout(60000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpuRate });
  page.on('pageerror', e => report.consoleErrors.push({ version, profile: profile.id, scope: studio ? 'studio' : house, error: e.message }));
  page.on('console', msg => { if (msg.type() === 'error') report.consoleErrors.push({ version, profile: profile.id, scope: studio ? 'studio' : house, error: msg.text() }); });
  await stubGoogleFonts(page, servers[version].origin);
  await page.bringToFront();
  if (studio) {
    console.log(`${profile.id}/${version}: opening actual-factory studio`);
    await page.route(url => url.pathname.endsWith('/__core-sculta-review.html'), route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: studioHtml }));
    const response = await page.goto(servers[version].url(`__core-sculta-review.html?site=.%2F&capture=1&dpr=${profile.dpr}&variant=${version}`));
    assert.equal(response.status(), 200, 'The in-memory studio route must be served, not the site 404 fallback.');
    assert.equal(await page.title(), 'Core geometry review', 'The selected page must be the actual review rig.');
    const diagnostic = setInterval(() => { page.evaluate(() => ({ phase: document.documentElement.dataset.phase, ready: document.readyState, error: document.documentElement.dataset.error })).then(state => console.log(`${profile.id}/${version} startup: ${JSON.stringify(state)}`)).catch(() => {}); }, 10000);
    try { await page.waitForFunction(() => document.documentElement.dataset.ready === 'yes' || document.documentElement.dataset.error, null, { timeout: 90000 }); }
    finally { clearInterval(diagnostic); }
    const error = await page.evaluate(() => document.documentElement.dataset.error); assert(!error, error);
    console.log(`${profile.id}/${version}: studio ready`);
  } else {
    const url = new URL('room-creator', servers[version].url()); url.search = new URLSearchParams({ mode: 'view', house, entry: 'gallery', tod: 'day', play: '0', shot: 'core-orbit', surfaceAudit: '1' }).toString();
    await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForFunction(() => !!(window as any).__houseViewer?.surfaceAudit && !!document.querySelector('.vh[data-state="ready"]:not([data-presenting])'), null, { timeout: 90000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(profile => {
      const w = window as any, viewer = w.__houseViewer, { renderer, camera } = w.__houseDebug();
      viewer.control.setPlaying(false); viewer.surfaceAudit.setView({ shot: 'core-orbit', t: .45 }); viewer.surfaceAudit.freeze(true);
      viewer.surfaceAudit.setPixelRatio(profile.dpr); renderer.setPixelRatio(profile.dpr); renderer.setSize(profile.width, profile.height, false);
      camera.aspect = profile.width / profile.height; camera.updateProjectionMatrix(); viewer.surfaceAudit.render();
    }, profile);
  }
  return page;
}
const selections = [
  { id: 'closed', view: 'hero', pose: 'prone', openness: 0, power: 1, pressed: false },
  { id: 'service', view: 'open', pose: 'prone', openness: 1, power: 1, pressed: false },
  { id: 'front-off', view: 'front', pose: 'prone', openness: 0, power: 0, pressed: false },
  { id: 'front-on', view: 'front', pose: 'prone', openness: 0, power: 1, pressed: false },
  { id: 'front-pressed', view: 'front', pose: 'prone', openness: 0, power: 1, pressed: true },
  { id: 'upright', view: 'upright', pose: 'upright', openness: 0, power: 1, pressed: false },
];
try {
  for (const version of versions) servers[version] = await serve(sitePaths[version]);
  const pw = await loadPlaywright(); browser = await pw.chromium.launch({ headless: true, args: LAUNCH_ARGS }); report.environment.browser = browser.version(); save();
  for (const profile of profiles) {
    const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height }, deviceScaleFactor: profile.dpr,
      isMobile: profile.mobile, hasTouch: profile.mobile, reducedMotion: 'reduce' });
    try {
      const pages: Partial<Record<Version, any>> = {};
      for (const version of versions) pages[version] = await makePage(context, version, profile, true);
      const poses = await pages.after.evaluate(() => (window as any).__coreScultaAudit.nativeLidPoses());
      invariant(poses, 'After model must expose native setOpen and named service lid.');
      await pages.before.bringToFront(); await pages.before.evaluate(poses => (window as any).__coreScultaAudit.configureAuditLidPoses(poses), poses);
      write(`native-lid-poses-${profile.id}.json`, poses);
      for (const finish of ['chalk', 'charcoal']) {
        for (const pose of ['prone', 'upright']) for (const version of versions) {
          await pages[version].bringToFront();
          const result = await pages[version].evaluate(async patch => { const api = (window as any).__coreScultaAudit; await api.select(patch); return api.checkInteractions(); }, { finish, pose, view: pose === 'upright' ? 'upright' : 'hero', openness: 0, power: 1, pressed: false });
          report.interactions.push({ profile: profile.id, version, finish, pose, ...result });
          if (!result.passed) recordFailure(`${profile.id}/${version}/${finish}/${pose} interactions`, result.checks.filter(c => !c.passed));
        }
        const fixtures: Record<string, any> = {};
        for (const selection of captures ? selections : [selections[0]]) {
          const pair: any = {};
          for (const version of versions) {
            const page = pages[version]; await page.bringToFront();
            pair[version] = await page.evaluate(async patch => (window as any).__coreScultaAudit.select(patch), { finish, ...selection });
            invariant(pair[version].bufferWidth === profile.width * profile.dpr && pair[version].bufferHeight === profile.height * profile.dpr, 'Exact fixed studio drawing buffer');
            if (captures) {
              const suffix = selection.id === 'service' ? version === 'before' ? 'service-audit-pose' : 'service-native' : selection.id;
              const file = `${profile.id}-${version}-${finish}-${suffix}.png`;
              await page.locator('canvas').screenshot({ path: path.join(out, file), timeout: 60000 });
              report.captures.push({ profile: profile.id, version, finish, selection: selection.id, file, metrics: compactMetrics(pair[version]) });
            }
          }
          invariant(nearArray(pair.before.camera.matrixWorld, pair.after.camera.matrixWorld) && nearArray(pair.before.camera.projectionMatrix, pair.after.camera.projectionMatrix), 'Matched fixed cameras');
          invariant(nearArray(pair.before.modelMatrix, pair.after.modelMatrix), 'Matched instance transforms');
          if (selection.id === 'closed') {
            fixtures[finish] = pair;
            const comparison = { profile: profile.id, finish, materialContractsMatch: JSON.stringify(pair.before.materialContracts) === JSON.stringify(pair.after.materialContracts),
              textureContractsMatch: JSON.stringify(pair.before.textures.map(t => JSON.stringify(t)).sort()) === JSON.stringify(pair.after.textures.map(t => JSON.stringify(t)).sort()),
              before: compactMetrics(pair.before), after: compactMetrics(pair.after),
              beforeMaterialContracts: pair.before.materialContracts, afterMaterialContracts: pair.after.materialContracts };
            report.comparisons.push(comparison);
            if (!comparison.materialContractsMatch || !comparison.textureContractsMatch) recordFailure(`${profile.id}/${finish} material preservation`, { materialContractsMatch: comparison.materialContractsMatch, textureContractsMatch: comparison.textureContractsMatch });
          }
          save();
        }
        if (timing) for (const open of [0, 1]) {
          const trials = [], sequence: Version[] = Array.from({ length: options.blocks }, () => ['before', 'after', 'after', 'before'] as Version[]).flat();
          for (const [trial, version] of sequence.entries()) {
            const page = pages[version]; await page.bringToFront();
            await page.evaluate(async patch => (window as any).__coreScultaAudit.select(patch), { finish, view: open ? 'open' : 'hero', pose: 'prone', openness: open, power: 1, pressed: false });
            const result = await page.evaluate(options => (window as any).__coreScultaAudit.measure(options), options);
            trials.push({ trial, version, ...result, metrics: compactMetrics(result.metrics) });
          }
          report.performance.push({ scope: 'asset studio', profile: profile.id, finish, openness: open, order: sequence, ...options, variants: aggregate(trials) }); save();
          console.log(`${profile.id}/${finish}/${open ? 'service' : 'closed'}: warmed ABBA complete`);
        }
      }
    } catch (error) { recordFailure(`${profile.id} studio`, error); }
    finally { await context.close(); save(); }
    for (const house of viewerHouses) {
      const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height }, deviceScaleFactor: profile.dpr, isMobile: profile.mobile, hasTouch: profile.mobile, reducedMotion: 'reduce' });
      try {
        const pages: Partial<Record<Version, any>> = {}, row: any = { profile: profile.id, house, captures: [] }; report.viewer.push(row);
        for (const version of versions) pages[version] = await makePage(context, version, profile, false, house);
        const beforeCamera = await pages.before.evaluate(() => { const c = (window as any).__houseDebug().camera; return { position: c.position.toArray(), quaternion: c.quaternion.toArray(), fov: c.fov, near: c.near, far: c.far, zoom: c.zoom, aspect: c.aspect, view: c.view }; });
        for (const version of versions) {
          const page = pages[version]; await page.bringToFront();
          const metrics = await page.evaluate(c => {
            const w = window as any, camera = w.__houseDebug().camera;
            camera.position.fromArray(c.position); camera.quaternion.fromArray(c.quaternion); for (const key of ['fov', 'near', 'far', 'zoom', 'aspect', 'view']) camera[key] = c[key]; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
            w.__houseViewer.surfaceAudit.render(); return w.__houseViewer.surfaceAudit.metrics();
          }, beforeCamera);
          invariant(metrics.bufferWidth === profile.width * profile.dpr && metrics.bufferHeight === profile.height * profile.dpr, 'Exact full-viewer drawing buffer');
          if (captures) { const file = `${profile.id}-${version}-viewer-${house}-core-orbit.png`; await page.screenshot({ path: path.join(out, file) }); row.captures.push({ version, file, metrics }); }
        }
        if (timing) {
          const trials = [], order: Version[] = Array.from({ length: options.blocks }, () => ['before', 'after', 'after', 'before'] as Version[]).flat();
          for (const [trial, version] of order.entries()) {
            await pages[version].bringToFront();
            const result = await pages[version].evaluate(async options => {
              const w = window as any, api = w.__houseViewer.surfaceAudit, renderer = w.__houseDebug().renderer, gl = renderer.getContext();
              const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), debug = gl.getExtension('WEBGL_debug_renderer_info'), next = () => new Promise(r => requestAnimationFrame(r));
              const cpuSubmissionMs = [], fencedWallProxyMs = [], gpuMs = [], queries = []; let disjoint = false;
              try {
                for (let i = 0; i < options.warmup; i++) { await next(); api.render(); } gl.finish();
                for (let i = 0; i < options.samples; i++) {
                  await next(); const q = ext ? gl.createQuery() : null; if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
                  const start = performance.now(); for (let j = 0; j < options.loops; j++) api.render(); cpuSubmissionMs.push((performance.now() - start) / options.loops);
                  if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); queries.push(q); } gl.finish(); fencedWallProxyMs.push((performance.now() - start) / options.loops);
                  if (ext && gl.getParameter(ext.GPU_DISJOINT_EXT)) disjoint = true;
                }
                const deadline = performance.now() + 4000; while (queries.some(q => !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) && performance.now() < deadline) await next();
                if (ext && gl.getParameter(ext.GPU_DISJOINT_EXT)) disjoint = true;
                if (!disjoint) for (const q of queries) if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) gpuMs.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6 / options.loops);
                return { cpuSubmissionMs, fencedWallProxyMs, gpuMs, disjoint, missingGpuSamples: queries.length - gpuMs.length, timerQuery: !!ext,
                  gpu: { vendor: gl.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR), renderer: gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER) }, metrics: api.metrics() };
              } finally { for (const q of queries) gl.deleteQuery(q); }
            }, options);
            trials.push({ trial, version, ...result });
          }
          row.performance = { order, ...options, variants: aggregate(trials) };
        }
        row.status = 'passed'; console.log(`${profile.id}/${house}: actual viewer complete`);
      } catch (error) { recordFailure(`${profile.id}/${house} viewer`, error); }
      finally { await context.close(); save(); }
    }
  }
  for (const version of versions) {
    const now = fingerprint(sitePaths[version]); if (JSON.stringify(now) !== JSON.stringify(report.inputs[version])) recordFailure(`${version} site changed during audit`, { before: report.inputs[version], after: now });
  }
  if (report.consoleErrors.length) recordFailure('Browser console/page errors', report.consoleErrors);
} catch (error) { recordFailure('Browser setup', error); }
finally {
  if (browser) await browser.close(); for (const version of versions) await servers[version]?.close();
  report.status = report.failures.length ? 'failed' : args.smoke ? 'smoke passed; final timing still required' : 'passed'; report.finishedAt = new Date().toISOString(); save();
  const lines = [ '# Core geometry audit', '', `Status: **${report.status}**`, '', report.method.source, '', report.method.serviceBefore, '', report.method.mobile, '',
    'Timings below are milliseconds per submitted frame. They are not displayed FPS. A smoke run is only a harness check.', '',
    '| Profile | Finish | Lid | CPU before median / p95 | CPU after median / p95 | GPU before median / p95 | GPU after median / p95 |',
    '|---|---|---|---:|---:|---:|---:|' ];
  const cell = s => s ? `${s.median.toFixed(3)} / ${s.p95.toFixed(3)}` : 'unavailable';
  for (const row of report.performance) lines.push(`| ${row.profile} | ${row.finish} | ${row.openness ? 'service' : 'closed'} | ${cell(row.variants.before.cpuSubmissionMs)} | ${cell(row.variants.after.cpuSubmissionMs)} | ${cell(row.variants.before.gpuElapsedMs)} | ${cell(row.variants.after.gpuElapsedMs)} |`);
  lines.push('', 'All texture contracts include direct maps and the actual shader’s packed normal/roughness detail. PMREM and shadow render targets are outside the asset-byte estimate.', '',
    `Full raw trials, GPU identity, buffer sizes, material hashes, masks and interaction checks: [audit.json](audit.json).`, '', '## Matched renders', '');
  for (const profile of profiles) for (const finish of ['chalk', 'charcoal']) for (const selection of selections) {
    const pair = versions.map(version => report.captures.find(c => c.profile === profile.id && c.version === version && c.finish === finish && c.selection === selection.id));
    if (pair.every(Boolean)) lines.push(`### ${profile.id} · ${finish} · ${selection.id}`, '', '| Before | After |', '|---|---|',
      `| ![Before${selection.id === 'service' ? ' service view (audit pose)' : ''}](${pair[0].file}) | ![After${selection.id === 'service' ? ' native service lid' : ''}](${pair[1].file}) |`, '');
  }
  if (report.failures.length) lines.push('## Failures', '', ...report.failures.map(f => `- ${f.label}: ${f.error}`), '');
  write('Review.md', lines.join('\n') + '\n');
}
console.log(JSON.stringify({ status: report.status, captures: report.captures.length, interactionCases: report.interactions.length, performanceCases: report.performance.length, viewerCases: report.viewer.length, failures: report.failures.length, out }));
process.exitCode = report.failures.length ? 1 : 0;
