#!/usr/bin/env -S node --experimental-strip-types
// Narrow before/after scene audit. Source overrides are compiled in memory;
// this never builds/writes the repository's JS, plans, bakes or portal site.
// PORTAL_GL=default node --experimental-strip-types scripts/audit-mesa-stairs.mts \
//   --site /path/to/built/site --out /tmp/mesa-stairs [--before-stairs /tmp/stairs.ts --before-spec /tmp/mesamariposa.json]
// --versions before|after limits captures; --after-spec can pin a source snapshot
// when another stream is simultaneously updating unrelated house content.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { transform } from 'esbuild';
import { serve, loadPlaywright, LAUNCH_ARGS, stubGoogleFonts, parseArgs, ROOT } from './portal-lib.mts';

const args = parseArgs(process.argv.slice(2));
const out = path.resolve(args.out || '/tmp/mesa-stair-audit'); fs.mkdirSync(out, { recursive: true });
const site = path.resolve(args.site || path.join(ROOT, 'dist'));
const server = await serve(site), { chromium } = await loadPlaywright();
const browser = await chromium.launch({ args: LAUNCH_ARGS });
const report: any = { site, source: ['assets/stairs.ts', 'content/houses/mesamariposa.json'], profiles: [], failures: [], note: 'Mobile is touch emulation on the host GPU, not physical phone hardware.' };
const poses = [
  { id: 'bookcase', from: [.55, 4.65, -1.15], to: [2.9, 3.68, 2.25], fov: 64 },
  { id: 'landing', from: [2.78, 4.62, -1.55], to: [2.78, 2.9, .9], fov: 62 },
  { id: 'opening', from: [.25, 5.55, -.65], to: [2.8, 3.25, 1.25], fov: 67 },
];
try {
  for (const version of (args.versions || 'before,after').split(',')) {
    assert(['before', 'after'].includes(version), `unknown version ${version}`);
    const stairs = version === 'after' ? path.join(ROOT, 'assets/stairs.ts') : args['before-stairs'];
    const specFile = version === 'after' ? args['after-spec'] || path.join(ROOT, 'content/houses/mesamariposa.json') : args['before-spec'];
    const source = stairs ? (await transform(fs.readFileSync(stairs, 'utf8'), { loader: 'ts', format: 'esm', target: 'es2022' })).code : null;
    for (const mobile of [false, true]) {
      const profile = mobile ? 'mobile' : 'desktop';
      const context = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
      const page = await context.newPage(); page.setDefaultTimeout(30000);
      const row: any = { version, profile, screenshots: [], errors: [] }; report.profiles.push(row);
      page.on('pageerror', (e: Error) => row.errors.push(e.message));
      try {
        await stubGoogleFonts(page, server.origin);
        if (source) await page.route('**/assets/stairs.js*', route => route.fulfill({ status: 200, contentType: 'text/javascript', body: source }));
        if (specFile) await page.route('**/content/houses/mesamariposa.json*', route => route.fulfill({ status: 200, contentType: 'application/json', body: fs.readFileSync(specFile, 'utf8') }));
        const url = new URL('room-creator', server.url());
        url.search = new URLSearchParams({ mode: 'view', house: 'mesamariposa', family: 'iyer', entry: 'gallery', beat: 'guest-match', tod: 'day', play: '0', surfaceAudit: '1', materialReview: '1' }).toString();
        await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 90000 });
        await page.waitForFunction(() => !!document.querySelector('.vh[data-state="ready"]:not([data-presenting])') && !!(window as any).__houseViewer?.surfaceAudit, null, { timeout: 90000 });
        await page.locator('.vh-loading').waitFor({ state: 'hidden', timeout: 90000 });
        await page.evaluate(() => document.fonts.ready);
        const start = page.getByRole('button', { name: /^(Start the tour|Play from here)$/ }).first();
        if (await start.isVisible()) await start.click();
        row.geometry = await page.evaluate(async () => {
          const w = window as any, v = w.__houseViewer, T = w.__THREE;
          v.control.setPlaying(false); v.control.enterFly();
          for (let i = 0; i < 5; i++) await new Promise(r => requestAnimationFrame(r));
          v.surfaceAudit.freeze(true); v.surfaceAudit.setPixelRatio(1);
          const debug = w.__houseDebug(), a = debug.house.anchors;
          const stair = a.placed.find(o => o.userData.stair);
          const parts: any[] = [];
          stair.updateMatrixWorld(true);
          stair.traverse(m => {
            if (!m.isMesh) return;
            const b = new T.Box3().setFromObject(m), p = m.geometry.parameters, size = b.getSize(new T.Vector3());
            // Surface UV enrichment / floor joins can turn BoxGeometry into
            // BufferGeometry. Measure the rendered tread, not its old class.
            const tread = Math.abs(size.y - .045) < .00001 && Math.abs(size.x - 1.1) < .00001 || m.userData.batched && !!m.material.map;
            if (p?.width === .18 && p.height === .12 || tread || m.material.isMeshPhysicalMaterial) {
              parts.push({ kind: p?.width === .18 && p.height === .12 ? 'spine' : tread ? 'tread' : 'glass', min: b.min.toArray(), max: b.max.toArray() });
            }
          });
          const book = a.placed.find(o => o.name.startsWith('Cube Storage') && o.position.y > 3);
          const bookBox = book ? new T.Box3().setFromObject(book) : null;
          return { parts, anchors: a.stairs, guards: debug.house.spec.levels.find(l => l.id === 'l2').balustrades,
            bookcase: bookBox ? { min: bookBox.min.toArray(), max: bookBox.max.toArray() } : null };
        });
        if (version === 'after') {
          const spine = row.geometry.parts.find(p => p.kind === 'spine'); assert(spine, 'audit sees the actual built steel spine');
          assert(Math.abs(spine.max[1] - 3.149) < .0001, `spine is below the landing: ${spine.max[1]}`);
          const top = row.geometry.parts.filter(p => p.kind === 'tread').sort((a, b) => b.max[1] - a.max[1])[0];
          assert(Math.abs(top.max[1] - 3.2) < .0001, 'terminal tread is flush with landing');
          assert(top.min[2] >= -.3601, 'terminal tread stays on the stair side of the landing');
          assert.equal(row.geometry.guards.length, 2, 'guard follows both exposed opening edges');
          for (const g of row.geometry.guards) assert(Math.max(g.from[1], g.to[1]) <= 1.9751, 'no long guard across bookcase approach');
        }
        for (const pose of poses) {
          const camera = await page.evaluate(pose => {
            const w = window as any, { camera } = w.__houseDebug();
            camera.clearViewOffset(); camera.position.fromArray(pose.from); camera.lookAt(...pose.to);
            camera.fov = pose.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
            w.__houseViewer.surfaceAudit.render();
            return { position: camera.position.toArray(), quaternion: camera.quaternion.toArray(), fov: camera.fov };
          }, pose);
          const name = `${profile}-${version}-${pose.id}.png`;
          await page.screenshot({ path: path.join(out, name), timeout: 30000 }); row.screenshots.push({ file: name, camera });
        }
        assert.equal(row.errors.length, 0, row.errors.join('\n')); row.status = 'passed';
      } catch (error) { row.status = 'failed'; row.error = String(error); report.failures.push({ version, profile, error: row.error }); }
      finally { await context.close(); fs.writeFileSync(path.join(out, 'scene-audit.json'), JSON.stringify(report, null, 2)); }
      console.log(version, profile, row.status, row.error || '');
    }
  }
} finally { await browser.close(); await server.close(); fs.writeFileSync(path.join(out, 'scene-audit.json'), JSON.stringify(report, null, 2)); }
console.log(JSON.stringify({ cases: report.profiles.length, failures: report.failures.length, output: out }));
process.exitCode = report.failures.length ? 1 : 0;
