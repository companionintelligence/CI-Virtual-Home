#!/usr/bin/env -S node --experimental-strip-types
/** Matched PRODUCT details, separate from the full-scene performance audit.
 * No browser/GPU is started without --parent-ready.
 * PORTAL_GL=default node --experimental-strip-types scripts/render-furniture-details.mts \
 *   --before-dir /tmp/ci-furniture-bevel-expansion/before-site \
 *   --after-dir /path/to/candidate --out reference/design/featured-surfaces-2026-12-20/renders/furniture-details --parent-ready
 * --plan and --self-test are CPU-only. Neither build is modified.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { ROOT, serve, loadPlaywright, LAUNCH_ARGS, stubGoogleFonts } from './portal-lib.mts';

const HOMES = ['lakecabin', 'aurora', 'seraphine', 'studio-loft', 'mesamariposa'];
const PROFILES = [
  { id: 'desktop', width: 1280, height: 800, dpr: 1 },
  { id: 'mobile', width: 390, height: 844, dpr: 2 },
];
type Subject = 'rims' | 'compound';
type Data = Record<string, any>;
const PRIORITY: Record<Subject, string[]> = {
  rims: ['bentwood-chair', 'drum-table', 'round-coffee-table', 'drum-nightstand', 'bar-stool', 'saddle-stool', 'console-table', 'bistro-table', 'vanity-stool'],
  compound: ['rocking-chair', 'chesterfield-sofa', 'mid-century-sofa', 'barrel-chair', 'sleigh-bed', 'upholstered-bed', 'workbench', 'lowboy-dresser', 'lounge-chair', 'wingback-armchair', 'modular-sectional'],
};

/** Prefer proven geometry operations, then ordered actual inventory. Never
 * invent an asset or substitute a different baseline instance. */
function selectAssets(after: Data[], before: Data[]) {
  const matched = after.filter(a => before.some(b => b.type === a.type && b.ordinal === a.ordinal));
  const selected: Array<{ subject: Subject; asset: Data; fallback: boolean }> = [];
  for (const subject of ['rims', 'compound'] as Subject[]) {
    const available = matched.filter(a => !selected.some(s => s.asset.key === a.key));
    const relevant = available.filter(a => subject === 'rims' ? a.rims > 0 : a.compound > 0);
    const pool = relevant.length ? relevant : available;
    pool.sort((a, b) => {
      const ai = PRIORITY[subject].indexOf(a.type), bi = PRIORITY[subject].indexOf(b.type);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi) || a.type.localeCompare(b.type) || a.ordinal - b.ordinal;
    });
    assert(pool.length, `No second matched furniture asset for ${subject}`);
    selected.push({ subject, asset: pool[0], fallback: !relevant.length });
  }
  return selected;
}

/** Runs inside the loaded viewer; the registry contains actual, pre-batch
 * meshes. no=batch keeps their complete item-root hierarchy intact. */
async function installStudio() {
  const w = window as any, T = w.__THREE, debug = w.__houseDebug(), renderer = debug.renderer;
  w.__houseViewer.surfaceAudit.freeze(true);
  const moduleURL = new URL('assets/featured-surfaces.js', document.baseURI).href;
  const { surfaceMaterials } = await import(/* webpackIgnore: true */ moduleURL);
  const registry = surfaceMaterials(debug.scene);
  if (!registry.length) throw new Error('surfaceMaterials registry is empty; materialReview=1 is required');
  debug.scene.updateMatrixWorld(true);
  const rootSet = new Set<any>();
  for (const record of registry) for (const item of record.items) {
    for (let node = item.mesh; node; node = node.parent) if (node.userData?.itemType) {
      const type = String(node.userData.itemType);
      if (/table|desk|chair|stool|bench|sofa|sectional|bed|wardrobe|dresser|nightstand|cabinet|storage|shelf|shelves|bookcase|bookshelf|credenza|console|counter|island|vanity|ottoman|lounger|rack|crib|chest/i.test(type)
          && !node.userData.foliage && !node.userData.siteType && !node.userData.coreShelf) rootSet.add(node);
      break;
    }
  }
  const roots = [...rootSet].map(root => {
    let rims = 0, compound = 0, meshes = 0, triangles = 0, unsafe = false;
    root.traverse((node: any) => {
      if (node.isSkinnedMesh || node.isInstancedMesh || node.userData?.core) unsafe = true;
      if (!node.isMesh) return;
      meshes++; triangles += (node.geometry.index?.count ?? node.geometry.attributes.position?.count ?? 0) / 3;
      const tag = node.geometry.userData?.surfaceBevel;
      if (['cylinder-rims', 'tube-rims'].includes(tag?.shape)) rims++;
      if (tag?.shape === 'compound' || tag?.shape === 'strut-chain') compound++;
    });
    const box = new T.Box3().setFromObject(root, true);
    const position = new T.Vector3().setFromMatrixPosition(root.matrixWorld).toArray();
    return { root, type: String(root.userData.itemType), room: String(root.userData.room || ''), name: root.name,
      position, matrixWorld: root.matrixWorld.toArray(), bounds: { min: box.min.toArray(), max: box.max.toArray() }, rims, compound, meshes, triangles, unsafe };
  }).filter(a => !a.unsafe && a.meshes && a.bounds.min.every(Number.isFinite) && a.bounds.max.every(Number.isFinite));
  roots.sort((a, b) => a.type.localeCompare(b.type) || a.room.localeCompare(b.room)
    || a.position[0] - b.position[0] || a.position[2] - b.position[2] || a.position[1] - b.position[1]);
  const counts = new Map<string, number>(), byKey = new Map<string, any>();
  for (const asset of roots) {
    const ordinal = counts.get(asset.type) || 0; counts.set(asset.type, ordinal + 1);
    Object.assign(asset, { ordinal, key: `${asset.type}:${ordinal}` }); byKey.set(`${asset.type}:${ordinal}`, asset);
  }
  const summary = roots.map(({ root, unsafe, ...data }) => data);
  const materialCache = new Map<any, any>(), ownedMaterials = new Set<any>();
  function cloneMaterial(source: any) {
    if (!source) return source;
    if (materialCache.has(source)) return materialCache.get(source);
    // Honor project clone overrides first (worldUV / packed grain closures).
    const copy = source.clone();
    // Some project overrides rebuild worldUV but omit a subsequently composed
    // shader patch. This read-only studio can safely retain the exact source
    // closures: the viewer is frozen and no review uniforms are edited here.
    for (const key of ['onBeforeCompile', 'customProgramCacheKey']) {
      copy[key] = source[key];
    }
    if (source.customProgramCacheKey() !== copy.customProgramCacheKey()) throw new Error(`Shader clone key changed: ${source.name || source.type}`);
    for (const [key, value] of Object.entries<any>(source)) if (value?.isTexture && copy[key] !== value) throw new Error(`Texture identity changed: ${key}`);
    materialCache.set(source, copy); ownedMaterials.add(copy); return copy;
  }
  let current: any = null;
  w.__furnitureStudio = {
    inventory: summary,
    render: async ({ key, profile, pose }: any) => {
      const asset = byKey.get(key); if (!asset) throw new Error(`No actual item ${key}`);
      if (current) {
        current.scene.traverse((node: any) => { if (node.isLight) node.shadow?.dispose(); });
        current.scene.clear(); for (const g of current.geometries) g.dispose();
        current.groundMaterial.dispose(); ownedMaterials.delete(current.groundMaterial); current = null;
      }
      const scene = new T.Scene(); scene.background = new T.Color(0xe9e8e4);
      const clone = asset.root.clone(true);
      clone.matrixAutoUpdate = false; clone.matrix.fromArray(pose.itemMatrixWorld); clone.visible = true;
      const proofs: any[] = [];
      clone.traverse((node: any) => {
        if (node.isLight || node.isCamera || node.userData?.isHelper) { node.visible = false; return; }
        if (!node.isMesh) return;
        const sources = Array.isArray(node.material) ? node.material : [node.material];
        const copies = sources.map(cloneMaterial); node.material = Array.isArray(node.material) ? copies : copies[0];
        if (node.customDepthMaterial) node.customDepthMaterial = cloneMaterial(node.customDepthMaterial);
        if (node.customDistanceMaterial) node.customDistanceMaterial = cloneMaterial(node.customDistanceMaterial);
        node.castShadow = copies.some((m: any) => !m.transparent && !(m.transmission > 0)); node.receiveShadow = true;
        proofs.push({ mesh: node.name, shape: node.geometry.userData?.surfaceBevel?.shape || node.geometry.type,
          vertices: node.geometry.attributes.position.count, triangles: (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3,
          surfaceUv: !!node.geometry.attributes.surfaceUv, materials: copies.map((m: any, i: number) => ({ type: m.type, key: m.customProgramCacheKey(),
            shaderHookPreserved: m.onBeforeCompile === sources[i].onBeforeCompile && m.customProgramCacheKey === sources[i].customProgramCacheKey,
            normalMap: !!m.normalMap, grain: !!m.userData.surfaceNoise, color: m.color?.getHexString(), textureIds: ['map', 'normalMap', 'roughnessMap'].map(k => m[k]?.uuid || null) })) });
      });
      scene.add(clone); clone.updateMatrixWorld(true);
      const groundGeometry = new T.PlaneGeometry(pose.ground.size, pose.ground.size);
      const groundMaterial = new T.MeshStandardMaterial({ color: 0xdeddd8, roughness: 0.95, metalness: 0 }); ownedMaterials.add(groundMaterial);
      const ground = new T.Mesh(groundGeometry, groundMaterial); ground.rotation.x = -Math.PI / 2;
      ground.position.fromArray(pose.ground.position); ground.receiveShadow = true; scene.add(ground);
      scene.add(new T.HemisphereLight(0xffffff, 0xb9b9b4, 1.2));
      for (const spec of pose.lights) {
        const light = new T.DirectionalLight(spec.color, spec.intensity); light.position.fromArray(spec.position); light.target.position.fromArray(spec.target);
        light.castShadow = spec.shadow;
        if (spec.shadow) {
          const size = pose.shadowExtent; Object.assign(light.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.01, far: pose.shadowFar });
          light.shadow.camera.updateProjectionMatrix(); light.shadow.mapSize.set(2048, 2048); light.shadow.normalBias = 0.0003; light.shadow.bias = -0.00005;
        }
        scene.add(light, light.target);
      }
      const camera = new T.PerspectiveCamera(pose.camera.fov, profile.width / profile.height, pose.camera.near, pose.camera.far);
      camera.position.fromArray(pose.camera.position); camera.up.fromArray(pose.camera.up); camera.lookAt(new T.Vector3().fromArray(pose.camera.target)); camera.updateMatrixWorld(true);
      renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setPixelRatio(profile.dpr); renderer.setSize(profile.width, profile.height, false);
      renderer.setViewport(0, 0, profile.width, profile.height); renderer.autoClear = true;
      renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = true; renderer.shadowMap.needsUpdate = true;
      // The live viewer remains frozen. These direct product renders bypass its
      // house lighting/postprocessing, while retaining its vendored T/renderer.
      for (const material of ownedMaterials) for (const value of Object.values<any>(material)) {
        const image = value?.isTexture && value.image;
        if (image?.tagName === 'IMG' && image.complete && !image.naturalWidth) throw new Error('A required material texture failed to load');
        if (image?.decode && !image.complete) await image.decode();
      }
      await renderer.compileAsync(scene, camera);
      for (let i = 0; i < 3; i++) { renderer.render(scene, camera); await new Promise(r => requestAnimationFrame(r)); }
      renderer.info.reset(); renderer.render(scene, camera);
      const gl = renderer.getContext(); gl.finish();
      if (gl.isContextLost()) throw new Error('Studio WebGL context lost');
      const png = renderer.domElement.toDataURL('image/png');
      const actual = { position: camera.position.toArray(), target: pose.camera.target, up: camera.up.toArray(), quaternion: camera.quaternion.toArray(),
        projectionMatrix: camera.projectionMatrix.toArray(), matrixWorld: camera.matrixWorld.toArray(), fov: camera.fov, near: camera.near, far: camera.far, aspect: camera.aspect };
      current = { scene, geometries: [groundGeometry], groundMaterial };
      return { png, camera: actual, lights: pose.lights, ground: pose.ground, proofs,
        dimensions: { width: renderer.domElement.width, height: renderer.domElement.height },
        renderer: { revision: T.REVISION, name: gl.getParameter(gl.RENDERER), toneMapping: renderer.toneMapping, exposure: renderer.toneMappingExposure,
          outputColorSpace: renderer.outputColorSpace, shadowMap: 'PCFSoftShadowMap', shadowSize: 2048, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles } };
    },
  };
  return summary;
}

function makePose(asset: Data, baseline: Data, profile: Data) {
  for (let i = 0; i < 16; i++) assert(Math.abs(asset.matrixWorld[i] - baseline.matrixWorld[i]) <= 1e-6, `Different source item transform for ${asset.key}`);
  const lo = asset.bounds.min, hi = asset.bounds.max, center = lo.map((v: number, i: number) => (v + hi[i]) / 2);
  const size = hi.map((v: number, i: number) => v - lo[i]), diagonal = Math.hypot(...size);
  assert(diagonal > 0 && Number.isFinite(diagonal), `Empty furniture ${asset.key}`);
  // Front-right relative to the actual AFTER item, including its native yaw and
  // scale. The item itself stays in world space, preserving world-UV phase.
  const e = asset.matrixWorld, local = [1, 0.65, 1.5];
  let direction = [0, 1, 2].map(i => e[i] * local[0] + e[i + 4] * local[1] + e[i + 8] * local[2]);
  direction = direction.map(v => v / Math.hypot(...direction));
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a: number[]) => a.map(v => v / Math.hypot(...a)), dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
  const right = unit(cross([0, 1, 0], direction)), up = unit(cross(direction, right));
  const fov = 32, tanV = Math.tan(fov * Math.PI / 360), tanH = tanV * profile.width / profile.height;
  let distance = 0;
  for (let mask = 0; mask < 8; mask++) {
    const q = center.map((v: number, i: number) => (mask & (1 << i) ? hi[i] : lo[i]) - v);
    distance = Math.max(distance, dot(q, direction) + Math.max(Math.abs(dot(q, right)) / tanH, Math.abs(dot(q, up)) / tanV) / 0.88);
  }
  distance = Math.max(distance, diagonal * 0.6);
  const offset = (v: number[]) => center.map((c: number, i: number) => c + v[i] * diagonal);
  return { itemMatrixWorld: [...asset.matrixWorld], framing: 'tight whole actual item, after-derived three-quarter pose',
    camera: { position: center.map((v: number, i: number) => v + direction[i] * distance), target: center, up: [0, 1, 0], fov,
      near: Math.max(0.001, diagonal / 1000), far: Math.max(30, distance + diagonal * 12) },
    ground: { position: [center[0], Math.min(lo[1], baseline.bounds.min[1]) - 0.0005, center[2]], size: diagonal * 14 },
    lights: [
      { color: 0xffffff, intensity: 3.2, position: offset([-1.5, 2.1, 1.3]), target: center, shadow: true },
      { color: 0xffffff, intensity: 0.75, position: offset([1.8, 0.8, 0.5]), target: center, shadow: false },
      { color: 0xffffff, intensity: 1.4, position: offset([0.2, 1.5, -1.9]), target: center, shadow: false },
    ], shadowExtent: diagonal * 1.1, shadowFar: diagonal * 8 };
}

async function main() {
  const { values: args } = parseArgs({ options: {
    'before-dir': { type: 'string', default: '/tmp/ci-furniture-bevel-expansion/before-site' },
    'after-dir': { type: 'string' }, out: { type: 'string', default: 'reference/design/featured-surfaces-2026-12-20/renders/furniture-details' },
    'parent-ready': { type: 'boolean', default: false }, plan: { type: 'boolean', default: false }, 'self-test': { type: 'boolean', default: false }, help: { type: 'boolean', default: false },
  } });
  if (args.help) { console.log('render-furniture-details.mts --before-dir DIR --after-dir DIR --out DIR [--parent-ready | --plan | --self-test]\n40 PNGs plus manifest.json. GPU execution requires --parent-ready; never uses port 8938.'); return; }
  if (args['self-test']) {
    const assets = [
      { key: 'workbench:0', type: 'workbench', ordinal: 0, rims: 0, compound: 1 },
      { key: 'bentwood-chair:0', type: 'bentwood-chair', ordinal: 0, rims: 1, compound: 1 },
      { key: 'rocking-chair:0', type: 'rocking-chair', ordinal: 0, rims: 0, compound: 1 },
    ];
    assert.deepEqual(selectAssets(assets, assets).map(x => x.asset.key), ['bentwood-chair:0', 'rocking-chair:0']);
    assert.equal(selectAssets(assets.slice(0, 2).map(a => ({ ...a, rims: 0, compound: 0 })), assets).length, 2);
    const sample = { key: 'chair:0', matrixWorld: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 2, 0, 3, 1], bounds: { min: [1.7, 0, 2.7], max: [2.3, 1, 3.3] } };
    for (const profile of PROFILES) { const pose = makePose(sample, sample, profile); assert(pose.camera.position.every(Number.isFinite)); assert(pose.ground.position[1] < 0); }
    assert.equal(HOMES.length * PROFILES.length * 2 * 2, 40);
    console.log('CPU self-test passed; no browser/server/GPU started.'); return;
  }
  const beforeDir = path.resolve(args['before-dir']), afterDir = args['after-dir'] ? path.resolve(args['after-dir']) : null, out = path.resolve(ROOT, args.out);
  if (args.plan || !args['parent-ready']) {
    console.log(JSON.stringify({ status: 'plan-only; GPU execution requires --parent-ready', beforeDir, afterDir, out, homes: HOMES, profiles: PROFILES,
      subjects: ['rims', 'compound'], expectedPngs: 40, matching: 'after inventory type/ordinal; shared after-derived pose and lights', manifest: 'manifest.json', liveReviewPortForbidden: 8938 }, null, 2)); return;
  }
  assert(afterDir, '--after-dir is required'); assert.notEqual(fs.realpathSync(beforeDir), fs.realpathSync(afterDir), 'Before and after builds must differ');
  for (const dir of [beforeDir, afterDir]) for (const file of ['room-creator.html', 'assets/featured-surfaces.js', 'assets/vendor/three/three.module.min.js']) assert(fs.existsSync(path.join(dir, file)), `Missing build file: ${dir}/${file}`);
  fs.mkdirSync(out, { recursive: true });
  const manifest: Data = { schema: 'ci.furniture-detail-renders.v1', startedAt: new Date().toISOString(), complete: false, expectedPngs: 40, captures: [],
    beforeDir, afterDir, profiles: PROFILES, scope: 'Isolated actual furniture product comparisons; not a replacement for full-scene/mobile performance tests.',
    shaderPolicy: 'Project material.clone hooks retained; textures shared with original material; actual mesh geometry/world scale retained.', selections: [], inventories: {}, failures: [] };
  const save = () => fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  const bounded = async <T,>(work: Promise<T>, label: string): Promise<T> => {
    let timer: ReturnType<typeof setTimeout>;
    try { return await Promise.race([work, new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error(`${label} timed out after 90s`)), 90000); })]); }
    finally { clearTimeout(timer!); }
  };
  let browser: any; const servers: any[] = [];
  try {
    for (const dir of [beforeDir, afterDir]) {
      const server = await serve(dir, '/furniture-detail/');
      if (server.port === 8938) { await server.close(); throw new Error('Refusing live review port 8938'); }
      servers.push(server);
    }
    const { chromium } = await loadPlaywright(); browser = await chromium.launch({ headless: true, args: LAUNCH_ARGS });
    const allowed = new Set(servers.map(s => s.origin));
    for (const home of HOMES) for (const profile of PROFILES) {
      const sessions: Record<string, any> = {};
      try {
        for (const [i, version] of ['before', 'after'].entries()) {
          const server = servers[i], context = await browser.newContext({ viewport: { width: profile.width, height: profile.height }, deviceScaleFactor: profile.dpr,
            isMobile: profile.id === 'mobile', hasTouch: profile.id === 'mobile', reducedMotion: 'reduce', colorScheme: 'light', serviceWorkers: 'block' });
          const page = await context.newPage(), errors: any[] = [];
          sessions[version] = { page, context, errors };
          page.on('pageerror', error => errors.push({ kind: 'pageerror', message: error.message }));
          page.on('console', message => { if (message.type() === 'error') errors.push({ kind: /shader|GL_INVALID|WebGL.*(?:error|lost)|program.*not valid/i.test(message.text()) ? 'shader' : 'console', message: message.text() }); });
          await context.route('**/*', async route => {
            const req = route.request(), u = new URL(req.url());
            if (!['http:', 'https:'].includes(u.protocol)) return route.continue();
            if (u.port === '8938' || !['GET', 'HEAD'].includes(req.method()) || /__material_review|material-feedback\.json/.test(u.pathname)) {
              errors.push({ kind: 'forbidden-request', method: req.method(), url: req.url() }); return route.abort();
            }
            if (!allowed.has(u.origin)) return route.abort();
            return route.continue();
          });
          await stubGoogleFonts(page, server.origin);
          const query = new URLSearchParams({ mode: 'view', house: home, play: '0', surfaces: '1', materialReview: '1', surfaceAudit: '1', no: 'batch' });
          await page.goto(server.url(`room-creator.html?${query}`), { waitUntil: 'domcontentloaded', timeout: 90000 });
          await page.waitForFunction(() => ['ready', 'failed', 'no-webgl'].includes(document.documentElement.dataset.viewer || ''), null, { timeout: 90000 });
          assert.equal(await page.evaluate(() => document.documentElement.dataset.viewer), 'ready', `${home}/${version} viewer failed`);
          sessions[version].inventory = await bounded(page.evaluate(installStudio), 'Install studio registry');
          manifest.inventories[`${home}/${profile.id}/${version}`] = sessions[version].inventory;
        }
        const choices = selectAssets(sessions.after.inventory, sessions.before.inventory);
        for (const { subject, asset, fallback } of choices) {
          const baseline = sessions.before.inventory.find(a => a.type === asset.type && a.ordinal === asset.ordinal);
          const pose = makePose(asset, baseline, profile), captures: any[] = [];
          manifest.selections.push({ home, profile: profile.id, subject, asset: asset.type, ordinal: asset.ordinal, key: asset.key, fallback, pose });
          for (const version of ['after', 'before']) {
            const session = sessions[version];
            const result: any = await bounded(session.page.evaluate(async ({ key, profile, pose }) => (window as any).__furnitureStudio.render({ key, profile, pose }), { key: asset.key, profile, pose }), 'Render isolated furniture');
            assert.deepEqual(result.dimensions, { width: profile.width * profile.dpr, height: profile.height * profile.dpr });
            assert(result.proofs.length > 0 && result.proofs.every(p => p.materials.every(m => m.shaderHookPreserved)), 'Missing shader clone hook');
            const filename = `${home}-${profile.id}-${subject}-${asset.type}-${asset.ordinal + 1}-${version}.png`;
            assert.match(result.png, /^data:image\/png;base64,/); const bytes = Buffer.from(result.png.split(',')[1], 'base64'); assert(bytes.length > 1000, 'Empty product capture');
            fs.writeFileSync(path.join(out, filename), bytes);
            const { png, ...detail } = result;
            const capture = { home, profile: profile.id, version, subject, asset: asset.type, ordinal: asset.ordinal, assetKey: asset.key, assetName: asset.name,
              file: `renders/furniture-details/${filename}`, viewport: { width: profile.width, height: profile.height, dpr: profile.dpr }, ...detail,
              pose, source: (version === 'before' ? baseline : asset), fallback, diagnostics: session.errors.slice() };
            manifest.captures.push(capture); captures.push(capture); save();
          }
          assert.deepEqual(captures[0].camera, captures[1].camera, 'Paired cameras differ');
          assert.deepEqual(captures[0].lights, captures[1].lights, 'Paired lighting differs');
          assert.equal(captures[0].renderer.revision, captures[1].renderer.revision, 'Vendored THREE revisions differ');
          console.log(`${home}/${profile.id}/${subject}: ${asset.key}, paired renders saved`);
        }
        for (const [version, session] of Object.entries<any>(sessions)) {
          const critical = session.errors.filter(e => e.kind !== 'console');
          if (critical.length) throw new Error(`${home}/${profile.id}/${version} diagnostics: ${JSON.stringify(critical).slice(0, 2000)}`);
        }
      } finally { for (const session of Object.values<any>(sessions)) await session.context.close(); }
    }
    assert.equal(manifest.captures.length, 40); manifest.complete = true;
  } catch (error) { manifest.failures.push({ message: String(error), stack: error instanceof Error ? error.stack : null }); throw error; }
  finally { manifest.finishedAt = new Date().toISOString(); save(); if (browser) await browser.close(); for (const server of servers) await server.close(); }
  console.log(`Saved 40 matched furniture details and ${path.join(out, 'manifest.json')}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
