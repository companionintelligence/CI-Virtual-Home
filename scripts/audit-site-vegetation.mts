#!/usr/bin/env -S node --experimental-strip-types
// Quick CPU audit of source vegetation against occupied storeys and actual buildRoofs() meshes. Exercises
// site-build's explicit roof input and checks every final tree, per-side lot overflow, unchanged shape, and
// isometric mesh boxes. Facade/feature roofs and full-scene wall meshes remain the browser audit's remit.
// No browser/server, generated repo files, plans, or family bakes are touched. Source bundles live in a temp dir.
// node --experimental-strip-types scripts/audit-site-vegetation.mts [--houses lakecabin,aurora] [--out /tmp/audit.json]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const option = (name: string) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
const fleet = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/houses/index.json'), 'utf8')).houses.map(h => h.id);
const ids = option('--houses')?.split(',') || fleet;
assert(ids.every(id => fleet.includes(id)), 'Unknown house');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-vegetation-cpu-'));
const oldWarn = console.warn;
console.warn = (...a) => { if (a[0] !== 'THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.') oldWarn(...a); };

try {
  await build({
    stdin: { contents: `export {createSiteKit, createTreeClearance} from './assets/site.ts';
      export {createSiteBuild} from './assets/site-build.ts'; export {buildRoofs} from './assets/roofs.ts';`,
      resolveDir: ROOT, loader: 'ts' },
    outfile: path.join(temp, 'source.mjs'), bundle: true, platform: 'node', format: 'esm',
    plugins: [{ name: 'current-source', setup(b) {
      b.onResolve({ filter: /\.js$/ }, a => {
        const file = path.resolve(a.resolveDir, a.path.replace(/\.js$/, '.ts'));
        if (fs.existsSync(file)) return { path: file };
      });
      b.onLoad({ filter: /[/\\]assets[/\\]site\.ts$/ }, a => ({ loader: 'ts', contents:
        fs.readFileSync(a.path, 'utf8').replace('export function createTreeClearance(', 'function clearanceImpl(')
        + `\nexport function createTreeClearance(options) {
          const start = performance.now(), c = clearanceImpl(options);
          const cost = globalThis.__vegetationCost = { setupMs: performance.now() - start, clearMs: 0, calls: 0 };
          return { ...c, clear(...args) { const start = performance.now(); try { return c.clear(...args); }
            finally { cost.clearMs += performance.now() - start; cost.calls++; } } };
        }\n` }));
    } }],
  });
  const T: any = await import(pathToFileURL(path.join(ROOT, 'assets/vendor/three/three.module.min.js')).href);
  const { createTreeClearance, createSiteBuild, buildRoofs } = await import(pathToFileURL(path.join(temp, 'source.mjs')).href);
  const std = (color: number, opts = {}) => new T.MeshStandardMaterial({ color, ...opts });
  const group = (name: string) => { const g = new T.Group(); g.name = name; return g; };
  const box = (w: number, h: number, d: number, mat: any, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m;
  };
  const round = (a: number[]) => a.map(n => +n.toFixed(6));
  const treeList = (o: any) => { const trees: any[] = []; o.traverse(t => { if (t.userData.siteTree) trees.push(t); }); return trees; };
  const eachTri = (o: any, visit: any) => {
    o.updateWorldMatrix(true, true);
    const matrix = new T.Matrix4(), instance = new T.Matrix4(), tri = new T.Triangle();
    o.traverse(m => {
      if (!m.isMesh) return;
      const p = m.geometry.attributes.position, idx = m.geometry.index, n = idx ? idx.count : p.count;
      for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) {
        matrix.copy(m.matrixWorld); if (m.isInstancedMesh) { m.getMatrixAt(k, instance); matrix.multiply(instance); }
        for (let j = 0; j < n; j += 3) {
          tri.a.fromBufferAttribute(p, idx ? idx.getX(j) : j).applyMatrix4(matrix);
          tri.b.fromBufferAttribute(p, idx ? idx.getX(j + 1) : j + 1).applyMatrix4(matrix);
          tri.c.fromBufferAttribute(p, idx ? idx.getX(j + 2) : j + 2).applyMatrix4(matrix); visit(tri);
        }
      }
    });
  };
  const tightBox = (o: any) => { const b = new T.Box3(); eachTri(o, t => { b.expandByPoint(t.a); b.expandByPoint(t.b); b.expandByPoint(t.c); }); return b; };
  const overflow = (b: any, spec: any) => [Math.max(0, -spec.lot.w / 2 - b.min.x), Math.max(0, b.max.x - spec.lot.w / 2),
    Math.max(0, -spec.lot.d / 2 - b.min.z), Math.max(0, b.max.z - spec.lot.d / 2)];
  const meshBoxes = (o: any) => {
    const boxes: number[][] = []; o.updateWorldMatrix(true, true);
    o.traverse(m => {
      if (!m.isMesh || m.userData.iso === false) return;
      const bb = m.isInstancedMesh ? (m.computeBoundingBox(), m.boundingBox) : (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
      const b = bb.clone().applyMatrix4(m.matrixWorld); boxes.push([...b.min.toArray(), ...b.max.toArray()].map(v => +v.toFixed(3)));
    }); return boxes;
  };

  // Known geometric cases protect against broad-phase-only movement and regressions in the lot constraint.
  const regressions: string[] = [];
  const fixtureSpec = (id: string, w = 10, d = 10) => ({ id, lot: { w, d }, levels: [{ id: 'l1', y: 0, height: 3,
    footprint: [{ x: -1, z: -1, w: 2, d: 2 }] }], roofs: [] });
  const specimen = (geo: any, x: number, y: number, z: number, crownY = 1) => {
    const g = group('Tree (fixture)'); g.userData.siteTree = true; g.add(new T.Mesh(geo, std(0x446633)));
    g.children[0].position.y = crownY; g.position.set(x, y, z); return g;
  };
  {
    const spec = fixtureSpec('rounded-corner'), t = specimen(new T.SphereGeometry(1.2, 20, 12), 2, 0, 2, 1.5);
    const c = createTreeClearance({ THREE: T, spec });
    assert(new T.Box3().setFromObject(t).intersectsBox(new T.Box3(new T.Vector3(-1.12, 0, -1.12), new T.Vector3(1.12, 3, 1.12))));
    assert.equal(c.clear(t).length, 0); regressions.push('rounded crown empty corner stays fixed');
  }
  {
    const spec = fixtureSpec('above-wing'), t = specimen(new T.SphereGeometry(1, 16, 10), 1.5, 0, 0, 5);
    t.add(box(0.1, 5, 0.1, std(0x554433), 0, 2.5));
    assert.equal(createTreeClearance({ THREE: T, spec }).clear(t).length, 0); regressions.push('crown above low wing stays fixed');
  }
  {
    const spec = fixtureSpec('courtyard'); spec.levels[0].footprint = [
      { x: -4, z: -4, w: 1, d: 8 }, { x: 3, z: -4, w: 1, d: 8 }, { x: -3, z: -4, w: 6, d: 1 }];
    const t = specimen(new T.SphereGeometry(1, 12, 8), 0, 0, 0);
    assert.equal(createTreeClearance({ THREE: T, spec }).clear(t).length, 0); regressions.push('courtyard specimen stays fixed');
  }
  {
    const spec = fixtureSpec('rooted-roof'); spec.levels = [];
    const roof = group('Roof · flat'); roof.add(box(8, 0.22, 8, std(0x666666), 0, 6.19));
    const t = specimen(new T.BoxGeometry(0.2, 1, 0.2), 0, 6.12, 0, 0.5);
    assert.equal(createTreeClearance({ THREE: T, spec, roofs: [roof] }).clear(t).length, 0); regressions.push('intended rooftop rooting stays fixed');
  }
  {
    const spec = fixtureSpec('alternate-direction', 6, 12);
    spec.levels[0].y = 0.4; spec.levels[0].footprint = [{ x: -1.1, z: -0.5, w: 1, d: 1 }];
    const t = specimen(new T.BoxGeometry(3, 1, 1), -2, 0.4, 0), before = tightBox(t), q = t.quaternion.clone(), scale = t.scale.clone();
    const iso = t.userData.siteIsoPart = { box: [-3.5, 0.9, -0.5, -0.5, 1.9, 0.5] };
    const c = createTreeClearance({ THREE: T, spec }), moved = c.clear(t, { fixedY: true });
    assert.equal(moved.length, 1); assert.equal(t.position.x, -2); assert(Math.abs(t.position.z) > 0.5);
    assert.equal(c.inspect(t).length, 0); assert.deepEqual(overflow(tightBox(t), spec), overflow(before, spec));
    assert(t.quaternion.equals(q) && t.scale.equals(scale)); assert.equal(iso.box[2], -0.5 + t.position.z);
    assert.equal(c.clear(t).length, 0); regressions.push('raised tree takes alternate direction without extra overflow; export follows; idempotent');
  }
  {
    const spec = fixtureSpec('through-triangle'), geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute([-2, 1, -0.5, 2, 1, -0.5, 0, 1, 2], 3));
    const t = specimen(geo, 0, 0, 0, 0), c = createTreeClearance({ THREE: T, spec });
    assert.equal(c.clear(t).length, 1); assert.equal(c.inspect(t).length, 0); regressions.push('crossing face detected with all vertices outside');
  }

  const reports: any[] = [], wanted = new Set(['tree', 'palm', 'cypress', 'grove', 'scatter', 'planting']);
  for (const id of ids) {
    const spec = JSON.parse(fs.readFileSync(path.join(ROOT, `content/houses/${id}.json`), 'utf8'));
    const builder = createSiteBuild({ THREE: T, std, group, box, textures: {}, AssetFactory: {}, ProceduralArchitecture: {} });
    const raw = builder.siteKitFor(spec), scene = new T.Scene(), beforeRoots = new Map<number, any>(), afterRoots = new Map<number, any>();
    // Material choice affects whether tile roofs have gutters; reproduce that geometry switch without textures.
    const roofs = buildRoofs(spec, { THREE: T, kit: { roofMaterial: (kind: string, color: number) => {
      const m = std(color); m.userData.roofKind = kind === 'terracotta' ? 'clay-tile' : kind; return m;
    } }, palette: spec.palette || {} }).map(r => { r.group.position.set(r.x, r.y, r.z); scene.add(r.group); return r.group; });
    const anchors: any = { placed: roofs };
    const siteKit = { ...raw, anchored: (type: string, s: any) => wanted.has(type) ? raw.anchored(type, s) : true,
      build: (s: any, index: number) => {
        if (!wanted.has(s.type)) return new T.Group();
        const o = raw.build(s, index), b = o.clone(true), anchored = raw.anchored(s.type, s);
        b.position.set(anchored ? 0 : s.at[0], s.y ?? (anchored ? 0 : raw.context().groundAt(...s.at)), anchored ? 0 : s.at[1]);
        if (!anchored) b.rotation.y += (s.rot || 0) * Math.PI / 180;
        b.updateMatrixWorld(true); beforeRoots.set(index, b); afterRoots.set(index, o); return o;
      } };
    builder.buildSite({ spec, kit: {}, siteKit, anchors, water: [], roofs,
      put: (fn: any, x = 0, z = 0, y = 0) => { const o = fn(); o.position.set(x, y, z); scene.add(o); return o; } });
    const cost = { ...(globalThis as any).__vegetationCost };
    const clearance = createTreeClearance({ THREE: T, spec, roofs }), records: any[] = [];
    const storeys = spec.levels.flatMap(l => l.footprint.map(r => new T.Box3(new T.Vector3(r.x - 0.12, (l.y || 0) - 0.2, r.z - 0.12),
      new T.Vector3(r.x + r.w + 0.12, (l.y || 0) + (r.h ?? l.knee ?? l.height ?? 2.8), r.z + r.d + 0.12))));
    for (const [site, root] of afterRoots) {
      const original = beforeRoots.get(site), beforeTrees = treeList(original), afterTrees = treeList(root);
      assert.equal(beforeTrees.length, afterTrees.length);
      const expectedBoxes = root.userData.isoParts ? root.userData.isoParts.map(q => q.box) : meshBoxes(root);
      assert.deepEqual((anchors.siteInstances || []).filter(q => q.site === site).map(q => q.box), expectedBoxes, `${id}:${site}: stale mesh exports`);
      for (let child = 0; child < beforeTrees.length; child++) {
        const a = beforeTrees[child], b = afterTrees[child], from = a.getWorldPosition(new T.Vector3()), to = b.getWorldPosition(new T.Vector3());
        const before = clearance.inspect(a), after = clearance.inspect(b), moved = from.distanceTo(to) > 1e-8;
        assert.equal(after.length, 0, `${id}:${site}:${child}: ${after}`);
        assert.equal(moved, before.length > 0, `${id}:${site}:${child}: unnecessary or missing move`);
        assert(a.quaternion.angleTo(b.quaternion) < 1e-6 && a.scale.distanceTo(b.scale) < 1e-12,
          `${id}:${site}: changed tree shape ${JSON.stringify([a.quaternion.toArray(), b.quaternion.toArray(), a.scale.toArray(), b.scale.toArray()])}`);
        const am: any[] = [], bm: any[] = []; a.traverse(m => { if (m.isMesh) am.push(m); }); b.traverse(m => { if (m.isMesh) bm.push(m); });
        assert.equal(am.length, bm.length);
        am.forEach((m, i) => { assert.equal(m.geometry, bm[i].geometry); if (m.isInstancedMesh) assert.deepEqual(m.instanceMatrix.array, bm[i].instanceMatrix.array); });
        const beforeBox = tightBox(a), afterBox = tightBox(b), spillBefore = overflow(beforeBox, spec), spillAfter = overflow(afterBox, spec);
        const nearby = storeys.filter(box => box.intersectsBox(afterBox)); let storeyHit = false;
        if (nearby.length) eachTri(b, t => { if (!storeyHit && nearby.some(box => box.intersectsTriangle(t))) storeyHit = true; });
        assert(!storeyHit, `${id}:${site}:${child}: independent triangle/storey contact`);
        if (moved) {
          assert(Math.abs(to.x) <= spec.lot.w / 2 + 1e-8 && Math.abs(to.z) <= spec.lot.d / 2 + 1e-8, `${id}:${site}: root outside lot`);
          assert(spillAfter.every((n, k) => n <= spillBefore[k] + 1e-8), `${id}:${site}: increased canopy overflow`);
        }
        records.push({ site, child, name: b.name, from: round(from.toArray()), to: round(to.toArray()), moved, before, after,
          spillBefore: round(spillBefore), spillAfter: round(spillAfter) });
      }
    }
    const r = { id, trees: records.length, before: records.filter(r => r.before.length).length, moved: records.filter(r => r.moved).length,
      after: records.filter(r => r.after.length).length, cost, inventory: records };
    reports.push(r); console.log(`${id}: ${r.trees} trees, ${r.before} → ${r.after} contacts, ${r.moved} moves; setup ${cost.setupMs.toFixed(1)} ms + clearance ${cost.clearMs.toFixed(1)} ms`);
    const geometry = new Set<any>(), materials = new Set<any>();
    scene.traverse(m => { if (m.isMesh) { geometry.add(m.geometry); for (const mat of Array.isArray(m.material) ? m.material : [m.material]) materials.add(mat); } });
    for (const g of geometry) g.dispose(); for (const m of materials) m.dispose();
  }
  const sum = (key: string) => reports.reduce((n, r) => n + r[key], 0);
  const costs = reports.map(r => r.cost.setupMs + r.cost.clearMs).sort((a, b) => a - b);
  const summary = { homes: reports.length, trees: sum('trees'), before: sum('before'), moved: sum('moved'), after: sum('after'),
    rootsOutsideLot: 0, overflowIncreases: 0, regressions: regressions.length,
    performance: { medianSetupAndClearMs: costs[Math.floor(costs.length / 2)], maxSetupAndClearMs: costs.at(-1),
      totalSetupMs: reports.reduce((n, r) => n + r.cost.setupMs, 0), totalClearMs: reports.reduce((n, r) => n + r.cost.clearMs, 0) } };
  const output = option('--out');
  if (output) { fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true }); fs.writeFileSync(output, JSON.stringify({ summary, regressions, houses: reports }, null, 2) + '\n'); }
  console.log(JSON.stringify(summary));
} finally {
  console.warn = oldWarn; fs.rmSync(temp, { recursive: true, force: true });
}
