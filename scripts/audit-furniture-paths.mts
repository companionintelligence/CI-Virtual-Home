// After portal:build, run pnpm run review:furniture -- --strict [--family steyn,iyer] [--fps 24].
// Sweep the viewer's near clipping rectangle against real furniture triangles, including the
// off-axis portrait frustum. A route can clear the camera's centre but still cut a chair back.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, serve, loadPlaywright, LAUNCH_ARGS, stubGoogleFonts, parseArgs } from './portal-lib.mts';

const options = parseArgs(process.argv.slice(2));
const dist = path.resolve(options.dist || path.join(ROOT, 'dist'));
const out = path.resolve(options.out || 'test/qa/furniture-paths');
const manifest = JSON.parse(fs.readFileSync(path.join(dist, 'story/manifest.json'), 'utf8')).byFamily;
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/house-catalog.json'), 'utf8')).types;
const furniture = Object.keys(catalog).filter(
  (type) =>
    ['seating', 'chair', 'bed', 'desk', 'table'].includes(catalog[type].place?.group) ||
    /chair|sofa|stool|bench|lounger|hammock|patio-set|kids-desk|throw-blanket|cushion|picnic-table/.test(type),
);
const queue = options.family?.split(',') || Object.keys(manifest);
const fps = Number(options.fps || 24),
  jobs = Number(options.jobs || 3);
if (![fps, jobs].every((n) => Number.isSafeInteger(n) && n > 0)) throw Error('Bad fps or jobs');
for (const slug of queue) if (!Object.hasOwn(manifest, slug)) throw Error('Unknown family ' + slug);
fs.mkdirSync(out, { recursive: true });
const srv = await serve(dist);
const pw = await loadPlaywright();
const browser = await pw.chromium.launch({ headless: true, args: LAUNCH_ARGS });

async function audit(slug: string) {
  const { house } = manifest[slug];
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  try {
    await stubGoogleFonts(page, srv.origin);
    await page.goto(srv.url('room-creator?mode=view&house=' + house + '&family=' + slug), {
      waitUntil: 'domcontentloaded',
    });
    await page.waitForFunction(
      () => document.documentElement.dataset.viewer === 'ready' && !!(window as any).__houseStory,
      null,
      { timeout: 90000 },
    );
    await page.locator('.st-start .st-actions .st-btn').last().click();
    const report = await page.evaluate(
      async ({ fps, furniture }) => {
        const w = window as any,
          T = w.__THREE;
        w.__houseViewer.control.setPlaying(false);
        const { scene, house, camera } = w.__houseDebug();
        const load = (file: string) => import('./assets/' + file + '.js');
        const { createPresetSampler } = await load('shot-path');
        const { fitFov } = await load('viewer');
        const { PHONE_SHIFT } = await load('story/director');
        const geometry: any[] = [];
        scene.updateMatrixWorld(true);
        for (const obj of scene.children) {
          const name = obj.userData.itemType || obj.name || '';
          // Hero furniture is placed outside the normal room item loop.
          if (
            !furniture.includes(name) &&
            !['Hero Desk', 'Hero Lounge Chair', 'Ergonomic Mesh Task Chair'].includes(name)
          )
            continue;
          obj.traverseVisible((m: any) => {
            if (!m.isMesh || m.material.visible === false) return;
            const g = m.geometry;
            const pos = g.attributes.position.clone().applyMatrix4(m.matrixWorld);
            geometry.push({
              name,
              room: obj.userData.room,
              pos,
              idx: g.index?.array,
              box: new T.Box3().setFromBufferAttribute(pos),
            });
          });
        }
        const tri = new T.Triangle(),
          view = new T.Matrix4(),
          near = camera.near;
        const probe = new T.PerspectiveCamera(42, 16 / 9, near, 160);
        const plane = new T.Box3();
        // A sphere rejects distant meshes before transforming the remaining triangles to view space.
        function touches(mesh: any) {
          const { idx, pos } = mesh;
          for (let i = 0; i < (idx?.length || pos.count); i += 3) {
            tri.a.fromBufferAttribute(pos, idx ? idx[i] : i).applyMatrix4(view);
            tri.b.fromBufferAttribute(pos, idx ? idx[i + 1] : i + 1).applyMatrix4(view);
            tri.c.fromBufferAttribute(pos, idx ? idx[i + 2] : i + 2).applyMatrix4(view);
            if (plane.intersectsTriangle(tri)) return true;
          }
          return false;
        }
        const paths: any[] = [];
        for (const shot of new Set<any>(Object.values(house.shots))) {
          const at = createPresetSampler(T, shot),
            n = Math.ceil(shot.duration * fps);
          for (const [width, height] of [
            [1280, 720],
            [390, 844],
          ]) {
            const aspect = width / height;
            const shift = shot.type === 'story' && width < height ? Math.round(height * PHONE_SHIFT) / height : 0;
            const clips: any[] = [];
            let min = Infinity,
              closest: any;
            for (let i = 0; i <= n; i++) {
              const f = at(i / n, aspect),
                time = (i * shot.duration) / n;
              const fov = f.fov || (shot.type === 'door-to-core' ? 46 - f.s * 6 : 42);
              const vertical = shot.fovFitted ? fov : fitFov(fov, aspect);
              const halfH = near * Math.tan((vertical * Math.PI) / 360);
              const halfW = halfH * aspect,
                top = halfH * (1 - 2 * shift),
                bottom = top - 2 * halfH;
              const radius = Math.hypot(near, halfW, bottom);
              let ready = false;
              for (const m of geometry) {
                const b = m.box,
                  { x, y, z } = f.eye;
                const dx = Math.max(0, x - b.max.x, b.min.x - x),
                  dy = Math.max(0, y - b.max.y, b.min.y - y),
                  dz = Math.max(0, z - b.max.z, b.min.z - z);
                const d = dx * dx + dy * dy + dz * dz;
                if (d < min) {
                  min = d;
                  closest = { name: m.name, time, beat: f.beat };
                }
                if (d > radius * radius) continue;
                if (!ready) {
                  probe.position.copy(f.eye);
                  probe.lookAt(f.target);
                  probe.updateMatrixWorld(true);
                  view.copy(probe.matrixWorldInverse);
                  plane.min.set(-halfW, bottom, -near - 1e-6);
                  plane.max.set(halfW, top, -near + 1e-6);
                  ready = true;
                }
                if (!touches(m)) continue;
                const prev = clips.at(-1);
                if (prev?.name === m.name && time - prev.end < 1.5 / fps) prev.end = time;
                else clips.push({ name: m.name, room: m.room, start: time, end: time, beat: f.beat });
                break;
              }
            }
            paths.push({ shot: shot.type, width, samples: n + 1, nearestBox: Math.sqrt(min), closest, clips });
          }
        }
        return { meshes: geometry.length, near, paths };
      },
      { fps, furniture },
    );
    const presets = ['door-to-core', 'walkthrough', 'hero-reveal', 'core-orbit', 'orbit', 'story'];
    if (
      !report.meshes ||
      presets.some((type) => report.paths.filter((p: any) => p.shot === type).length !== 2) ||
      report.paths.some((p: any) => !Number.isFinite(p.nearestBox) || p.samples < 2)
    )
      throw Error('Invalid furniture or path data for ' + slug);
    const data = { slug, house, fps, ...report };
    fs.writeFileSync(path.join(out, slug + '.json'), JSON.stringify(data, null, 2) + '\n');
    console.log(
      slug,
      report.meshes,
      'meshes',
      report.paths.length,
      'tracks',
      report.paths.flatMap((p: any) => p.clips).length,
      'intersections',
    );
    return data;
  } finally {
    await page.close();
  }
}
const reports: any[] = [];
async function worker() {
  while (queue.length) reports.push(await audit(queue.shift()!));
}
try {
  await Promise.all(Array.from({ length: jobs }, worker));
  const paths = reports.flatMap((r) => r.paths);
  const summary = {
    fps,
    families: reports.length,
    tracks: paths.length,
    samples: paths.reduce((s, p) => s + p.samples, 0),
    hits: reports
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .flatMap((r) =>
        r.paths.flatMap((p: any) => p.clips.map((c: any) => ({ slug: r.slug, shot: p.shot, width: p.width, ...c }))),
      ),
  };
  fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log(summary.families, 'families', summary.samples, 'frames', summary.hits.length, 'intersections');
  if (options.strict && summary.hits.length) process.exitCode = 1;
} finally {
  await browser.close();
  await srv.close();
}
