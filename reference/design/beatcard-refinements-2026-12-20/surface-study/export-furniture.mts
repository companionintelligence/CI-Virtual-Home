#!/usr/bin/env -S node --experimental-strip-types
// PORTAL_GL=default node --experimental-strip-types reference/design/beatcard-refinements-2026-12-20/surface-study/export-furniture.mts
// Writes only the four furniture GLBs and furniture-audit.json beside this file.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';

process.env.PORTAL_GL ??= 'default';
const { ROOT, serve, loadPlaywright, stubGoogleFonts, LAUNCH_ARGS } = await import('../../../../scripts/portal-lib.mts');
const studyDir = import.meta.dirname, packetDir = path.dirname(studyDir);
const sourcePath = path.join(packetDir, 'site/room-creator.html');
const hash = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
const provenance = { packet: hash(fs.readFileSync(sourcePath)), production: hash(fs.readFileSync(path.join(ROOT, 'room-creator.html'))) };
const server = await serve(packetDir), playwright = await loadPlaywright();
let browser: any;
const assets: any[] = [], performanceResults: any[] = [], outputs = new Map<string, Buffer>();
const profiles = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false, cpuThrottlingRate: 1 },
  { name: 'mobile', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, cpuThrottlingRate: 4 },
];

async function prepare(frame: any) {
  return frame.evaluate(async () => {
    const win = window as any, THREE = win.__THREE;
    const { bevelFurniture, furnitureMetrics } = await import('../surface-study/furniture-bevel.js');
    const assert = (ok, message) => { if (!ok) throw Error(message); };
    const capture = root => {
      const rows = [];
      root.traverse(mesh => {
        if (!mesh.isMesh) return;
        rows.push({ mesh, geometry: mesh.geometry, material: mesh.material,
          attributes: JSON.stringify(Object.fromEntries(Object.entries(mesh.geometry.attributes).map(([key, a]: any) => [key, Array.from(a.array)]))),
          index: JSON.stringify(Array.from(mesh.geometry.index?.array ?? [])),
          state: JSON.stringify([mesh.position.toArray(), mesh.quaternion.toArray(), mesh.scale.toArray(), mesh.castShadow, mesh.receiveShadow, mesh.material.toJSON()]),
        });
      });
      return rows;
    };
    const unchanged = rows => rows.every(row => row.geometry === row.mesh.geometry && row.material === row.mesh.material &&
      row.attributes === JSON.stringify(Object.fromEntries(Object.entries(row.mesh.geometry.attributes).map(([key, a]: any) => [key, Array.from(a.array)]))) &&
      row.index === JSON.stringify(Array.from(row.mesh.geometry.index?.array ?? [])) &&
      row.state === JSON.stringify([row.mesh.position.toArray(), row.mesh.quaternion.toArray(), row.mesh.scale.toArray(), row.mesh.castShadow, row.mesh.receiveShadow, row.mesh.material.toJSON()]));

    const table = win.__houseAssetFactory.createDiningTable(2.1, 1, { chairs: 0 });
    const tableSource = capture(table);
    table.children[0].name = 'tabletop';
    table.children.slice(1).forEach(leg => { leg.name = `table-leg-${leg.position.x < 0 ? 'negative' : 'positive'}-x-${leg.position.z < 0 ? 'negative' : 'positive'}-z`; });
    const seatedTable = win.__houseAssetFactory.createDiningTable(2.1, 1, { chairs: 2 });
    const chair = seatedTable.children.find(child => child.isGroup && child.children.filter(m => m.isMesh && m.geometry.type === 'BoxGeometry').length === 2);
    assert(chair, 'No existing dining chair group found');
    const extraction = { childIndex: seatedTable.children.indexOf(chair), position: chair.position.toArray(), quaternion: chair.quaternion.toArray(), children: chair.children.length };
    seatedTable.remove(chair); chair.position.set(0, 0, 0); chair.rotation.set(0, 0, 0);
    chair.name = 'Dining chair (existing dining table factory)';
    const chairSource = capture(chair);
    chair.children[0].name = 'chair-seat'; chair.children[1].name = 'chair-back'; chair.children[2].name = 'chair-central-support';
    assert(table.children.length === 5 && chair.children.length === 3, 'Source furniture topology changed');

    const rows = [], pilot: any = {};
    for (const [id, before, source] of [['table', table, tableSource], ['chair', chair, chairSource]]) {
      const after = before.clone(true), report = await bevelFurniture(THREE, after);
      const expectedParts = id === 'table' ? 1 : 2;
      assert(report.parts.length === expectedParts && report.skipped.length === 0, `${id}: wrong bevel candidates`);
      assert(report.maxBoundsDelta <= 1e-5, `${id}: bounds changed`);
      assert(unchanged(source), `${id}: baseline source changed`);
      const aa = [], bb = []; before.traverse(m => { if (m.isMesh) aa.push(m); }); after.traverse(m => { if (m.isMesh) bb.push(m); });
      assert(aa.every((m, i) => m.material === bb[i].material && JSON.stringify([m.position.toArray(), m.quaternion.toArray(), m.scale.toArray(), m.castShadow, m.receiveShadow]) === JSON.stringify([bb[i].position.toArray(), bb[i].quaternion.toArray(), bb[i].scale.toArray(), bb[i].castShadow, bb[i].receiveShadow])), `${id}: materials, shadows or transforms changed`);
      assert(aa.every((m, i) => m.geometry.type === 'BoxGeometry' || m.geometry === bb[i].geometry), `${id}: non-box support geometry changed`);
      before.updateMatrixWorld(true); after.updateMatrixWorld(true);
      const geometryProof = report.parts.map(part => {
        const a = before.getObjectByName(part.name), b = after.getObjectByName(part.name);
        a.geometry.computeBoundingBox();
        const box = a.geometry.boundingBox, center = box.getCenter(new THREE.Vector3());
        const ray = new THREE.Raycaster();
        const probe = (origin, direction) => {
          ray.set(a.localToWorld(origin), direction.transformDirection(a.matrixWorld));
          const first = ray.intersectObject(a, false)[0], second = ray.intersectObject(b, false)[0];
          assert(first && second, `${part.name}: bevel probe missed`);
          return second.distance - first.distance;
        };
        const cornerRetreat = probe(new THREE.Vector3(box.max.x + .02, box.max.y + .02, center.z), new THREE.Vector3(-1, -1, 0).normalize());
        const planarFaceDelta = probe(new THREE.Vector3(center.x, box.max.y + .02, center.z), new THREE.Vector3(0, -1, 0));
        assert(cornerRetreat > part.radius * .35 && Math.abs(planarFaceDelta) < 1e-6, `${part.name}: no geometric edge improvement`);
        // All triangle windings must face their analytic normals, without zero-area faces.
        const g = b.geometry, p = g.attributes.position, n = g.attributes.normal;
        let minDoubleArea = Infinity, minNormalDot = Infinity;
        for (let i = 0; i < g.index.count; i += 3) {
          const ids = [0, 1, 2].map(k => g.index.getX(i + k));
          const points = ids.map(k => new THREE.Vector3().fromBufferAttribute(p, k));
          const cross = points[1].sub(points[0]).cross(points[2].sub(points[0]));
          const normal = ids.reduce((sum, k) => sum.add(new THREE.Vector3().fromBufferAttribute(n, k)), new THREE.Vector3()).normalize();
          minDoubleArea = Math.min(minDoubleArea, cross.length());
          minNormalDot = Math.min(minNormalDot, cross.normalize().dot(normal));
        }
        assert(minDoubleArea > 1e-12 && minNormalDot > .5, `${part.name}: degenerate or inverted bevel faces`);
        return { name: part.name, cornerRetreat, expectedCornerRetreat: part.radius * (Math.SQRT2 - 1), planarFaceDelta, minDoubleArea, minNormalDot };
      });
      pilot[id] = { before, after };
      rows.push({ id, source: id === 'table' ? 'AssetFactory.createDiningTable(2.1, 1, { chairs: 0 })' : 'First existing chair child group of AssetFactory.createDiningTable(2.1, 1, { chairs: 2 }); detach and reset only chair group position/rotation',
        ...(id === 'chair' ? { extraction, supportNote: 'One existing central cylindrical support retained; no legs or other shapes added' } : {}),
        baselineUnchanged: true, sameMaterialObjects: true, transformsAndShadowsUnchanged: true, nonBoxGeometryUnchanged: true,
        ...report, geometryProof });
    }
    win.__furniturePilot = pilot;
    return { rows, factoryFunction: win.__houseAssetFactory.createDiningTable.toString(), threeRevision: THREE.REVISION };
  });
}

async function exportModels(frame: any) {
  return frame.evaluate(async () => {
    // Import in the native frame, where the exporter's bare 'three' has an import map.
    const win = window as any, THREE = win.__THREE;
    const { furnitureMetrics } = await import('../surface-study/furniture-bevel.js');
    const { GLTFExporter } = await import('./assets/vendor/three/exporters/GLTFExporter.js');
    const { GLTFLoader } = await import('./assets/vendor/three/loaders/GLTFLoader.js');
    const exporter = new GLTFExporter();
    // glTF has no native shadow flags. Preserve them in extras without changing
    // the source/baseline objects; the loader check restores these exact flags.
    exporter.register(() => ({ name: 'FurnitureShadowExtras', writeNode(object, node) {
      if (object.isMesh) node.extras = { ...node.extras, furnitureShadow: { castShadow: object.castShadow, receiveShadow: object.receiveShadow } };
    } }));
    const result = [];
    for (const id of ['table', 'chair']) for (const version of ['before', 'after']) {
      const root = win.__furniturePilot[id][version];
      const buffer = await exporter.parseAsync(root, { binary: true, onlyVisible: true });
      const loaded = (await new GLTFLoader().parseAsync(buffer, '')).scene;
      let shadowFlagsRestored = 0;
      loaded.traverse(mesh => {
        if (!mesh.isMesh) return;
        const flags = mesh.userData.furnitureShadow;
        if (!flags) throw Error(`${id}-${version}: missing shadow metadata`);
        mesh.castShadow = flags.castShadow; mesh.receiveShadow = flags.receiveShadow; shadowFlagsRestored++;
      });
      const original = furnitureMetrics(THREE, root), roundTrip = furnitureMetrics(THREE, loaded);
      const maxBoundsDelta = Math.max(...original.bounds.min.map((v, i) => Math.abs(v - roundTrip.bounds.min[i])), ...original.bounds.max.map((v, i) => Math.abs(v - roundTrip.bounds.max[i])));
      if (maxBoundsDelta > 1e-5 || original.meshes !== roundTrip.meshes || original.materials !== roundTrip.materials || original.triangles !== roundTrip.triangles || original.drawCalls !== roundTrip.drawCalls || !roundTrip.normals.finite || roundTrip.normals.maxLengthError > 1e-6) throw Error(`${id}-${version}: GLB round trip failed`);
      for (const mesh of original.parts) {
        const part = roundTrip.parts.find(p => p.name === mesh.name);
        if (!part || part.castShadow !== mesh.castShadow || part.receiveShadow !== mesh.receiveShadow || JSON.stringify([part.position, part.quaternion, part.scale]) !== JSON.stringify([mesh.position, mesh.quaternion, mesh.scale])) throw Error(`${id}-${version}: part transform/shadow round trip failed`);
      }
      const bytes = new Uint8Array(buffer); let encoded = '';
      for (let i = 0; i < bytes.length; i += 32768) encoded += String.fromCharCode(...bytes.subarray(i, i + 32768));
      result.push({ id, version, filename: `${id}-${version}.glb`, base64: btoa(encoded), roundTrip, maxBoundsDelta, shadowFlagsRestored });
      loaded.traverse(mesh => { if (mesh.isMesh) { mesh.geometry.dispose(); (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(m => m.dispose()); } });
    }
    return result;
  });
}

async function benchmark(frame: any, profile: any) {
  return frame.evaluate(async profile => {
    const win = window as any, THREE = win.__THREE, source = win.__houseDebug();
    const viewer = win.__houseViewer, oldFrame = viewer.frame;
    // Suspend only this disposable page's live viewer while sampling the pilot.
    viewer.frame = () => {};
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(profile.deviceScaleFactor); renderer.setSize(profile.viewport.width, profile.viewport.height, false);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = source.renderer.toneMapping; renderer.toneMappingExposure = source.renderer.toneMappingExposure;
    const gl = renderer.getContext(), debug = gl.getExtension('WEBGL_debug_renderer_info'), timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const studio = new THREE.Scene(); studio.background = new THREE.Color(0xd8d8d5); studio.environment = source.scene.environment;
    const key = new THREE.DirectionalLight(0xffffff, 3); key.position.set(2, 3, 4); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = key.shadow.camera.bottom = -3; key.shadow.camera.right = key.shadow.camera.top = 3; key.shadow.camera.far = 12;
    const fill = new THREE.HemisphereLight(0xe7efff, 0x50483e, 1.5); studio.add(key, fill);
    const camera = new THREE.PerspectiveCamera(36, profile.viewport.width / profile.viewport.height, .001, 30);
    const next = () => new Promise<number>(resolve => requestAnimationFrame(resolve));
    const summary = values => {
      if (!values.length) return null;
      const sorted = values.slice().sort((a, b) => a - b);
      return { samples: values.length, min: sorted[0], median: sorted[Math.floor(sorted.length / 2)], p95: sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * .95) - 1)], mean: values.reduce((a, b) => a + b, 0) / values.length };
    };
    const rows = [], images = [], loopsPerFrame = 8;
    try {
      for (const id of ['table', 'chair']) {
        const pair = win.__furniturePilot[id], box = new THREE.Box3().setFromObject(pair.before, true), size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
        const distance = Math.max(size.y, size.x / camera.aspect) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.8;
        camera.position.copy(center).add(new THREE.Vector3(.65, .45, 1).normalize().multiplyScalar(distance)); camera.lookAt(center); camera.updateMatrixWorld();
        const totals: any = { before: { cpu: [], raf: [], gpu: [], runs: [] }, after: { cpu: [], raf: [], gpu: [], runs: [] } };
        for (let round = 0; round < 3; round++) for (const version of round % 2 ? ['after', 'before'] : ['before', 'after']) {
          const root = pair[version], data = totals[version], cpu = [], raf = [], queries = [];
          studio.add(root);
          for (let i = 0; i < 12; i++) { await next(); renderer.render(studio, camera); }
          let last = await next();
          for (let i = 0; i < 60; i++) {
            const now = await next(); raf.push(now - last); last = now;
            const query = timer ? gl.createQuery() : null;
            if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
            const start = performance.now();
            for (let j = 0; j < loopsPerFrame; j++) renderer.render(studio, camera);
            cpu.push((performance.now() - start) / loopsPerFrame);
            if (query) { gl.endQuery(timer.TIME_ELAPSED_EXT); queries.push(query); }
          }
          const calls = renderer.info.render.calls, triangles = renderer.info.render.triangles;
          const deadline = performance.now() + 3000;
          while (queries.some(q => !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) && performance.now() < deadline) await next();
          const disjoint = timer && gl.getParameter(timer.GPU_DISJOINT_EXT);
          const gpu = queries.flatMap(q => !disjoint && gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) ? [gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6 / loopsPerFrame] : []);
          queries.forEach(q => gl.deleteQuery(q));
          data.cpu.push(...cpu); data.raf.push(...raf); data.gpu.push(...gpu);
          data.runs.push({ round, calls, triangles, cpuMs: summary(cpu), rafMs: summary(raf), gpuMs: summary(gpu), gpuDisjoint: Boolean(disjoint) });
          studio.remove(root);
        }
        const versions = Object.fromEntries(Object.entries(totals).map(([version, data]: any) => [version, { renderCalls: data.runs[0].calls, renderTriangles: data.runs[0].triangles, cpuMs: summary(data.cpu), rafMs: summary(data.raf), gpuMs: summary(data.gpu), runs: data.runs }]));
        if (versions.before.renderCalls !== versions.after.renderCalls) throw Error(`${profile.name}/${id}: draw calls increased`);
        rows.push({ id, camera: { position: camera.position.toArray(), target: center.toArray(), fov: camera.fov }, versions,
          delta: { drawCalls: versions.after.renderCalls - versions.before.renderCalls, triangles: versions.after.renderTriangles - versions.before.renderTriangles,
            cpuMedianMs: versions.after.cpuMs.median - versions.before.cpuMs.median,
            gpuMedianMs: versions.after.gpuMs && versions.before.gpuMs ? versions.after.gpuMs.median - versions.before.gpuMs.median : null } });

        // A real raster comparison at the named edge, kept in memory. The parent
        // owns review UI/renders; this exporter writes no screenshots or HTML.
        for (const name of id === 'table' ? ['tabletop'] : ['chair-seat', 'chair-back']) {
          const part = pair.before.getObjectByName(name); part.geometry.computeBoundingBox();
          const corner = part.localToWorld(part.geometry.boundingBox.max.clone());
          const target = corner.clone().add(new THREE.Vector3(-.006, -.005, -.006));
          camera.position.copy(corner).add(new THREE.Vector3(.08, .07, .11)); camera.lookAt(target); camera.updateMatrixWorld();
          const shots = [];
          for (const version of ['before', 'after']) {
            studio.add(pair[version]); renderer.render(studio, camera);
            const pixels = new Uint8Array(renderer.domElement.width * renderer.domElement.height * 4);
            gl.readPixels(0, 0, renderer.domElement.width, renderer.domElement.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
            shots.push(pixels); studio.remove(pair[version]);
          }
          let changedPixels = 0, sum = 0, max = 0;
          for (let i = 0; i < shots[0].length; i += 4) {
            let changed = false;
            for (let c = 0; c < 3; c++) { const d = Math.abs(shots[0][i + c] - shots[1][i + c]); sum += d; max = Math.max(max, d); changed ||= d > 1; }
            if (changed) changedPixels++;
          }
          if (!changedPixels) throw Error(`${profile.name}/${name}: no visible bevel improvement`);
          images.push({ name, changedPixels, meanAbsoluteRgbDifference: sum / (shots[0].length / 4 * 3), maxChannelDifference: max,
            camera: { position: camera.position.toArray(), target: target.toArray(), fov: camera.fov } });
        }
      }
      return { profile, drawingBuffer: { width: renderer.domElement.width, height: renderer.domElement.height },
        gpu: { vendor: debug ? gl.getParameter(debug.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR), renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), timerQuery: Boolean(timer) },
        method: { scope: 'Isolated original furniture assets, native THREE and material instances, matched cameras/lights/shadows; live house paused in disposable page', rounds: 3, warmupFramesPerRun: 12, framesPerRun: 60, rendersPerFrame: loopsPerFrame, timings: 'CPU submission and GPU timer per render; rAF intervals for each batch of 8 renders. Vsync limits rAF; viewport emulation is not physical mobile hardware.' }, rows, detailComparisons: images };
    } finally {
      viewer.frame = oldFrame; key.shadow.map?.dispose(); renderer.dispose(); renderer.forceContextLoss();
    }
  }, profile);
}

function inspectGlb(buffer: Buffer) {
  if (buffer.readUInt32LE(0) !== 0x46546c67 || buffer.readUInt32LE(4) !== 2 || buffer.readUInt32LE(8) !== buffer.length || buffer.readUInt32LE(16) !== 0x4e4f534a) throw Error('Invalid GLB header');
  const json = JSON.parse(buffer.subarray(20, 20 + buffer.readUInt32LE(12)).toString('utf8').trim());
  const primitives = json.meshes.flatMap(mesh => mesh.primitives);
  return { bytes: buffer.length, sha256: hash(buffer), meshes: json.meshes.length, meshNodes: json.nodes.filter(n => n.mesh !== undefined).length,
    materials: json.materials.length, primitives: primitives.length,
    triangles: primitives.reduce((sum, p) => sum + (p.indices === undefined ? json.accessors[p.attributes.POSITION].count : json.accessors[p.indices].count) / 3, 0),
    images: json.images?.length ?? 0, textures: json.textures?.length ?? 0,
    namedParts: json.nodes.filter(n => n.mesh !== undefined).map(n => n.name), shadowMetadata: json.nodes.filter(n => n.mesh !== undefined).every(n => n.extras?.furnitureShadow) };
}

try {
  browser = await playwright.chromium.launch({ headless: true, args: LAUNCH_ARGS });
  let factoryHash = '', threeRevision = '';
  for (const profile of profiles) {
    const { name, cpuThrottlingRate, ...device } = profile;
    const context = await browser.newContext({ ...device, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage(), pageErrors = [];
      page.on('pageerror', e => pageErrors.push(e.message));
      await stubGoogleFonts(page, server.origin);
      await page.goto(server.url('option-wide.html?core=original'));
      await page.waitForFunction(() => document.documentElement.dataset.ready === 'yes' || document.documentElement.dataset.error, null, { timeout: 90000 });
      const error = await page.evaluate(() => document.documentElement.dataset.error); if (error) throw Error(error);
      const frame = page.frames().find(f => f.url().includes('/site/room-creator.html')); if (!frame) throw Error('Native room-creator frame not found');
      const prepared = await prepare(frame);
      if (name === 'desktop') {
        assets.push(...prepared.rows); factoryHash = hash(prepared.factoryFunction); threeRevision = prepared.threeRevision;
        for (const model of await exportModels(frame)) {
          const { base64, ...audit } = model, bytes = Buffer.from(base64, 'base64');
          const glb = inspectGlb(bytes), expected = assets.find(a => a.id === model.id)[model.version];
          if (glb.meshes !== expected.meshes || glb.materials !== expected.materials || glb.triangles !== expected.triangles || glb.primitives !== expected.drawCalls || !glb.shadowMetadata) throw Error(`${model.filename}: serialized counts differ`);
          assets.find(a => a.id === model.id)[`${model.version}Glb`] = { ...audit, ...glb };
          outputs.set(model.filename, bytes);
          console.log(model.filename, JSON.stringify({ meshes: glb.meshes, materials: glb.materials, triangles: glb.triangles, primaryDrawCalls: glb.primitives, bytes: glb.bytes, maxBoundsDelta: model.maxBoundsDelta }));
        }
      } else if (hash(prepared.factoryFunction) !== factoryHash) throw Error('Factory changed during benchmark');
      const cdp = await context.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuThrottlingRate });
      console.log(`Benchmarking ${name}: 3 interleaved rounds, before/after table and chair`);
      const perf = await benchmark(frame, profile);
      if (pageErrors.length) throw Error(pageErrors.join('\n'));
      performanceResults.push(perf);
      console.log(name, JSON.stringify(perf.rows.map(row => ({ id: row.id, ...row.delta, beforeCpuMedianMs: row.versions.before.cpuMs.median, afterCpuMedianMs: row.versions.after.cpuMs.median, beforeGpuMedianMs: row.versions.before.gpuMs?.median, afterGpuMedianMs: row.versions.after.gpuMs?.median }))));
    } finally { await context.close(); }
  }
  if (hash(fs.readFileSync(sourcePath)) !== provenance.packet || hash(fs.readFileSync(path.join(ROOT, 'room-creator.html'))) !== provenance.production) throw Error('Source page changed while exporting');
  const audit = { schemaVersion: 1, generatedAt: new Date().toISOString(), status: 'pilot-validated-no-rollout',
    source: { page: 'site/room-creator.html via option-wide.html?core=original', factory: 'window.__houseAssetFactory.createDiningTable', factorySha256: factoryHash, threeRevision,
      packetSourceSha256: provenance.packet, productionSourceSha256: provenance.production, sourcePagesUntouched: true,
      algorithmReference: 'assets/props/dress-kit.ts roundedBox(w,h,d,r,1,true), reproduced with original BoxGeometry face UVs/groups' },
    scope: { core: 'Parent owns all Core material/texture work; no Core module touched', rollout: false,
      allowedWrites: ['furniture-bevel.js', 'export-furniture.mts', 'models/table-before.glb', 'models/table-after.glb', 'models/chair-before.glb', 'models/chair-after.glb', 'furniture-audit.json'],
      baseline: 'Exact factory mesh geometry/materials/shadows/transforms; meaningful names only. Chair is detached and its group position/rotation reset as specified.',
      shadows: 'Procedural flags unchanged. GLB mesh extras.furnitureShadow stores castShadow/receiveShadow; restore these flags after loading because glTF has no standard shadow flags. Round-trip check includes restoration.',
      uv: 'Original per-face affine UV mapping retained across new topology; no texture or material added. The planar field stays aligned and original face UV footprints continue across rounded borders.' },
    acceptance: { maxBoundsDelta: 1e-5, maxNormalLengthError: 1e-6, expectedAddedMeshes: 0, expectedAddedMaterials: 0, expectedAddedPrimaryDrawCalls: 0, expectedTrianglesPerBeveledPart: 108,
      allPassed: assets.every(a => a.maxBoundsDelta <= 1e-5 && a.after.normals.finite && a.after.normals.maxLengthError <= 1e-6 && a.before.meshes === a.after.meshes && a.before.materials === a.after.materials && a.before.drawCalls === a.after.drawCalls) },
    environment: { platform: process.platform, arch: process.arch, cpu: os.cpus()[0]?.model, logicalCpus: os.cpus().length, loadAverage: os.loadavg(), browser: browser.version(), portalGl: process.env.PORTAL_GL, launchArgs: LAUNCH_ARGS },
    assets, performance: performanceResults,
    limitations: ['Performance is an isolated furniture comparison on this host, not a full-house rollout budget or physical mobile measurement.', 'Mobile uses a 390x844 viewport, DPR 2 and 4x CPU throttling; GPU hardware remains the host GPU.', 'No production integration, Core changes, review UI, screenshots or other review files are written.'],
  };
  if (!audit.acceptance.allPassed) throw Error('Furniture acceptance failed');
  fs.mkdirSync(path.join(studyDir, 'models'), { recursive: true });
  for (const [filename, buffer] of outputs) fs.writeFileSync(path.join(studyDir, 'models', filename), buffer);
  fs.writeFileSync(path.join(studyDir, 'furniture-audit.json'), JSON.stringify(audit, null, 2) + '\n');
  console.log('Ready:', path.relative(ROOT, studyDir), '— 4 GLBs and furniture-audit.json; no rollout');
} finally {
  if (browser) await browser.close();
  await server.close();
}
