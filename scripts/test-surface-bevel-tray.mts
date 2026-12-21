#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// @check-house node-test
// Raw source + CPU geometry only. No builds, browsers, GPU or other file writes.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import * as K from '../assets/props/dress-kit.ts';
import { bevelTray } from '../assets/surface-bevel-tray.ts';

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b} (tolerance ${eps})`);
const read = (a, id) => Array.from({ length: a.itemSize }, (_, c) => a.getComponent(id, c));
const context = () => ({ THREE, group: (name: string) => Object.assign(new THREE.Group(), { name }), std: () => new THREE.MeshStandardMaterial(), colors: {}, rng: () => .37 });
function fixture(placement: K.Xf = {}, options: { w?: number; d?: number; rim?: number; wall?: number; floor?: number; cr?: number; seg?: number; merged?: boolean } = {}) {
  const { w = .3, d = .18, rim = .014, merged = false, ...o } = options, k = new K.Kit();
  if (merged) k.add('ceramic', K.box(.1, .03, .07), { x: -.7 });
  k.add('ceramic', K.trayShell(w, d, rim, o), placement);
  if (merged) k.add('ceramic', K.cylinder(.03, .03, .07, 12), { x: .7 });
  const source = k.build(context(), 'Tray fixture').children[0].geometry, descriptor = source.userData.surfacePrimitives[merged ? 1 : 0];
  return { source, descriptor };
}
const run = (f, matrix = new THREE.Matrix4(), radius = .003) => bevelTray(THREE, f.source, f.descriptor, matrix, { worldRadius: radius });
const snapshot = g => ({ json: JSON.stringify(g.toJSON()), box: g.boundingBox, sphere: g.boundingSphere, data: g.userData, index: g.index, attributes: { ...g.attributes } });
function unchanged(g, saved) { assert.equal(JSON.stringify(g.toJSON()), saved.json); assert.equal(g.boundingBox, saved.box); assert.equal(g.boundingSphere, saved.sphere); assert.equal(g.userData, saved.data); assert.equal(g.index, saved.index); assert.deepEqual(g.attributes, saved.attributes); }
function triangles(f, matrix = new THREE.Matrix4()) {
  const list: any[] = [], nm = new THREE.Matrix3().getNormalMatrix(matrix);
  for (let i = f.descriptor.indexStart; i < f.descriptor.indexStart + f.descriptor.indexCount; i += 3) {
    const ids = [0, 1, 2].map(j => f.source.index.getX(i + j)), points = ids.map(id => new THREE.Vector3().fromBufferAttribute(f.source.attributes.position, id).applyMatrix4(matrix));
    const n = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])), shade = ids.reduce((sum, id) => sum.add(new THREE.Vector3().fromBufferAttribute(f.source.attributes.normal, id).applyMatrix3(nm)), new THREE.Vector3());
    // The source tray's top annulus winds DOWN despite its +Y normals. Orient
    // the independent solid-angle reference coherently; its actual triangle
    // POSITIONS remain untouched. Utility containment itself uses unoriented rays.
    if (n.dot(shade) < 0) [points[1], points[2]] = [points[2], points[1]];
    list.push(new THREE.Triangle(...points));
  }
  return list;
}
function inside(point, source, eps = 1.02e-6) {
  const near = new THREE.Vector3(); let winding = 0;
  for (const t of source) {
    if (t.closestPointToPoint(point, near).distanceTo(point) <= eps) return true;
    const [a, b, c] = [t.a, t.b, t.c].map(q => q.clone().sub(point)), la = a.length(), lb = b.length(), lc = c.length();
    winding += 2 * Math.atan2(a.dot(b.clone().cross(c)), la * lb * lc + a.dot(b) * lc + b.dot(c) * la + c.dot(a) * lb);
  }
  return Math.abs(winding) > 2 * Math.PI;
}
function manifold(g) {
  const keys = [], edges = new Map(), direction = new Map();
  for (let i = 0; i < g.attributes.position.count; i++) keys.push(read(g.attributes.position, i).map(v => Math.round(v / 1e-8)).join(','));
  for (let i = 0; i < g.index.count; i += 3) {
    const t = [0, 1, 2].map(j => keys[g.index.getX(i + j)]); assert.equal(new Set(t).size, 3);
    for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3], key = a < b ? `${a}/${b}` : `${b}/${a}`; edges.set(key, (edges.get(key) ?? 0) + 1); direction.set(key, (direction.get(key) ?? 0) + (a < b ? 1 : -1)); }
  }
  assert.ok([...edges.values()].every(n => n === 2), 'open/nonmanifold tray edge');
  assert.ok([...direction.values()].every(n => n === 0), 'inconsistently wound source seam was retained');
}
function safety(result, f, matrix = new THREE.Matrix4(), { dense = false, checkNormals = true } = {}) {
  assert.equal(result.changed, true, JSON.stringify(result.report));
  const { geometry: g, report: r, tag } = result, p = g.attributes.position, normal = g.attributes.normal, sourceTriangles = triangles(f, matrix), nm = new THREE.Matrix3().getNormalMatrix(matrix), flip = Math.sign(matrix.determinant());
  assert.equal(result.consumed[0], f.descriptor); assert.equal(result.consumed.length, 1);
  assert.deepEqual(result.consumedIndexRanges, [{ indexStart: f.descriptor.indexStart, indexCount: f.descriptor.indexCount }]);
  assert.equal(tag, g.userData.surfaceBevel); assert.equal(tag.shape, 'tray-rims'); assert.equal(tag.segments, 2); assert.equal(r.containedInSource, true);
  assert.equal(r.convexRingsBeveled, 3); assert.equal(r.concaveFloorJoinPreserved, true); assert.ok(r.sourceContainmentSamples > 0);
  assert.ok(r.outwardExpansionMax <= 1e-6); assert.ok(r.outwardBoundsExpansionMax <= 1e-6); assert.ok(r.radiusWorldMin > 0 && r.radiusWorldMax <= r.requestedRadiusWorld);
  assert.ok(r.radiusWorldMax <= Math.min(r.floorThicknessWorld, r.wallClearanceWorld) / 4 + 1e-12);
  assert.equal(g.index.count / 3, r.trianglesAfter); assert.equal(r.trianglesBefore, f.descriptor.indexCount / 3);
  assert.equal(r.trianglesAdded, 12 * 4 * (f.descriptor.params.segments + 1));
  assert.ok(p.count <= 15 * 4 * (f.descriptor.params.segments + 1) + 16); assert.ok(Number.isFinite(g.boundingSphere.radius));
  for (const a of Object.values<any>(g.attributes)) { assert.equal(a.count, p.count); assert.ok(Array.from(a.array).every(Number.isFinite)); }
  for (let i = 0; i < p.count; i++) {
    const old = tag.sourceVertexIds[i];
    if (old >= 0) for (const [name, a] of Object.entries<any>(f.source.attributes)) read(g.attributes[name], i).forEach((v, c) => close(v, a.getComponent(old, c), a.normalized ? 3e-8 : 0));
    else { close(Math.hypot(...read(normal, i)), 1, 2e-6); assert.ok(inside(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(matrix), sourceTriangles), `outside vertex ${i}`); }
  }
  for (let i = 0; i < g.index.count; i += 3) {
    const ids = [0, 1, 2].map(j => g.index.getX(i + j)), points = ids.map(id => new THREE.Vector3().fromBufferAttribute(p, id).applyMatrix4(matrix));
    const n = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])); assert.ok(n.length() > 1e-20);
    if (checkNormals) {
      const shade = ids.reduce((sum, id) => sum.add(new THREE.Vector3().fromBufferAttribute(normal, id).applyMatrix3(nm).normalize()), new THREE.Vector3());
      assert.ok(n.normalize().dot(shade.normalize()) * flip > .15, `bad winding/normal triangle ${i / 3}`);
    }
    if (ids.every(id => tag.sourceVertexIds[id] >= 0)) continue;
    const grid = dense ? 4 : 1;
    for (let a = 0; a <= grid; a++) for (let b = 0; b <= grid - a; b++) {
      const q = points[0].clone().multiplyScalar(a / grid).addScaledVector(points[1], b / grid).addScaledVector(points[2], (grid - a - b) / grid);
      assert.ok(inside(q, sourceTriangles), `triangle ${i / 3} filled the hollow/outside`);
    }
    assert.ok(inside(points.reduce((s, q) => s.add(q), new THREE.Vector3()).multiplyScalar(1 / 3), sourceTriangles));
  }
  manifold(g);
  // Every generated profile sample lies on an ACTUAL world circle, including
  // shear. We check emitted Float32 positions, not just metadata coordinates.
  for (const circle of tag.profileCircles) {
    const centre = new THREE.Vector3().fromArray(circle.centreLocal).applyMatrix4(matrix), rings = tag.trayRings.filter(row => row.edge === circle.edge);
    for (const ring of rings) close(new THREE.Vector3().fromBufferAttribute(p, ring.vertices[circle.column]).applyMatrix4(matrix).distanceTo(centre), circle.radiusWorld, 1.5e-7);
  }
}

test('three convex rims get two-segment fillets; actual closed source volume and cavity survive', () => {
  for (const seg of [1, 3, 4, 6]) {
    const f = fixture({}, { seg }), old = snapshot(f.source), saved = structuredClone(f.descriptor), result = run(f);
    safety(result, f); unchanged(f.source, old); assert.deepEqual(f.descriptor, saved);
    assert.ok(result.report.inwardShrinkMax < .00005);
  }
});

test('hollow tray opening remains clear and the concave floor fan is copied exactly', () => {
  const f = fixture(), result = run(f); safety(result, f, new THREE.Matrix4(), { dense: true });
  const g = result.geometry, ray = new THREE.Ray(new THREE.Vector3(0, .1, 0), new THREE.Vector3(0, -1, 0)), hit = new THREE.Vector3(), heights: number[] = [];
  for (let i = 0; i < g.index.count; i += 3) {
    const points = [0, 1, 2].map(j => new THREE.Vector3().fromBufferAttribute(g.attributes.position, g.index.getX(i + j)));
    if (ray.intersectTriangle(...points, false, hit)) heights.push(hit.y);
  }
  assert.ok(heights.length > 0); close(Math.max(...heights), f.descriptor.params.floor, 1e-8);
  // All actual inner-floor fan vertices AND the inward-facing bottom wall row
  // remain exact source records, including their different hard-edge normals.
  const count = 4 * (f.descriptor.params.segments + 1), actual = new Set(result.tag.sourceVertexIds.filter(id => id >= 0));
  assert.equal(actual.size, count * 2 + 2);
});

test('full metric handles rotated, nonuniform, reflected placements and parent shear', () => {
  const world = new THREE.Matrix4().set(1.2, .17, -.07, 2, .09, .9, .11, -.1, .03, -.08, 1.1, .4, 0, 0, 0, 1), saved = world.toArray();
  for (const placement of [{ x: .3, y: .12, z: -.2, rx: .21, ry: .57, rz: .1 }, { rx: .3, ry: .5, s: [1.8, .75, .85] }, { ry: .43, s: [-1, 1.4, .8] }] as K.Xf[]) {
    const f = fixture(placement), result = run(f, world);
    safety(result, f, world, { checkNormals: !(Array.isArray(placement.s) && placement.s[0] < 0) });
    assert.deepEqual(world.toArray(), saved);
  }
  const f = fixture(), reflected = new THREE.Matrix4().makeScale(-1, 1.5, .8); safety(run(f, reflected), f, reflected);
});

test('thin walls and floors clamp physical radius, with no degenerate triangles', () => {
  for (const options of [{ wall: .006, floor: .006, rim: .006 }, { w: .14, d: .09, cr: .012, wall: .006, floor: .006 }, { w: .5, d: .3, wall: .012, floor: .008 }]) {
    const f = fixture({}, options), result = run(f, new THREE.Matrix4(), .02); safety(result, f);
    assert.ok(result.report.radiusWorldMax <= .00201);
  }
});

test('a merged role returns only the evidenced tray and consumes only its descriptor', () => {
  const f = fixture({ x: .1, y: .03 }, { merged: true }), old = snapshot(f.source), result = run(f); safety(result, f); unchanged(f.source, old);
  assert.ok(f.descriptor.indexStart > 0); assert.ok(result.geometry.boundingBox.min.x > -.051 && result.geometry.boundingBox.max.x < .251);
});

test('UVs, decoded colours and an existing physical UV field retain source-face interpolation', () => {
  const f = fixture(), p = f.source.attributes.position, uv = new Float32Array(p.count * 2), colors = new Uint8Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { uv.set([p.getX(i) * 3 + p.getY(i), p.getZ(i) * 2 - p.getY(i)], i * 2); colors.set([i % 251, i * 7 % 251, i * 11 % 251], i * 3); }
  f.source.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); f.source.setAttribute('uv1', new THREE.BufferAttribute(uv.slice(), 2));
  f.source.setAttribute('surfaceUv', new THREE.BufferAttribute(uv.slice(), 2)); f.source.setAttribute('color', new THREE.BufferAttribute(colors, 3, true));
  const old = snapshot(f.source), result = run(f); safety(result, f); unchanged(f.source, old);
  assert.equal(result.tag.textureCoordinates.generated, false); assert.equal(result.tag.textureCoordinates.uv0Preserved, true);
  for (let i = 0; i < result.geometry.attributes.position.count; i++) {
    assert.deepEqual(read(result.geometry.attributes.uv, i), read(result.geometry.attributes.uv1, i));
    assert.deepEqual(read(result.geometry.attributes.uv, i), read(result.geometry.attributes.surfaceUv, i));
  }
});

test('source material groups and angular seams remain intact', () => {
  const f = fixture(), n = 4 * (f.descriptor.params.segments + 1);
  for (const [start, count, material] of [[0, n * 6, 1], [n * 6, n * 6, 2], [n * 12, n * 6, 3], [n * 18, n * 3, 4], [n * 21, n * 3, 5]]) f.source.addGroup(start, count, material);
  const result = run(f); safety(result, f);
  assert.deepEqual([...new Set(result.geometry.groups.map(g => g.materialIndex))].sort(), [1, 2, 3, 4, 5]);
  assert.equal(result.geometry.groups.reduce((s, g) => s + g.count, 0), result.geometry.index.count);
  for (const ring of result.tag.trayRings) {
    const a = ring.vertices[0], b = ring.vertices.at(-1);
    assert.deepEqual(read(result.geometry.attributes.position, a), read(result.geometry.attributes.position, b));
    assert.deepEqual(read(result.geometry.attributes.normal, a), read(result.geometry.attributes.normal, b));
  }
});

test('invalid provenance, deformed source and dynamic inputs fail without modifying source', () => {
  for (const mutate of [
    f => { f.descriptor.indexCount -= 3; }, f => { f.descriptor.closed = false; },
    f => { f.descriptor.params.wall = -1; }, f => { delete f.descriptor.placementMatrix; },
    f => { f.source.attributes.position.setX(0, .3); }, f => { f.source.attributes.position.setX(0, NaN); },
    f => { f.source.attributes.position.setUsage(THREE.DynamicDrawUsage); },
    f => { f.source.index.setX(0, f.source.index.getX(1)); },
  ]) {
    const f = fixture(); mutate(f); const old = snapshot(f.source), result = run(f);
    assert.equal(result.changed, false); assert.equal(result.geometry, f.source); assert.ok(result.report.reason); assert.deepEqual(result.consumed, []); unchanged(f.source, old);
    assert.ok(Number.isFinite(result.report.outwardExpansionMax));
  }
  for (const radius of [0, -1, Infinity, NaN]) assert.equal(run(fixture(), new THREE.Matrix4(), radius).changed, false);
  assert.equal(run(fixture(), new THREE.Matrix4().makeScale(1, 0, 1)).report.reason, 'invalid-world-transform');
});

const dataModule = (code: string) => `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
async function sourceModule(name: string, imports: Record<string, string>) {
  let code = ts.transpileModule(await readFile(new URL(`../assets/props/${name}.ts`, import.meta.url), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  for (const [from, to] of Object.entries(imports)) code = code.replaceAll(`'${from}'`, JSON.stringify(to)).replaceAll(`"${from}"`, JSON.stringify(to));
  return dataModule(code);
}
test('actual dresser, vanity and tissue-caddy source fixtures retain hollow trays', async () => {
  const kit = new URL('../assets/props/dress-kit.ts', import.meta.url).href;
  const facade = dataModule(`export * from ${JSON.stringify(kit)}; export const captured=new Map(); export function registerDress(defs){for(const [k,v] of Object.entries(defs))captured.set(k,v);}`);
  const tableware = await sourceModule('tableware', { './dress-kit.js': facade });
  for (const name of ['dress-bed', 'dress-bath']) await import(await sourceModule(name, { './dress-kit.js': facade, './tableware.js': tableware }));
  const defs = (await import(facade)).captured; let trays = 0;
  for (const type of ['dresser-set', 'vanity-set']) {
    const object = defs.get(type).create({}, context());
    for (const mesh of object.children) for (const descriptor of mesh.geometry.userData.surfacePrimitives) if (descriptor.kind === 'tray-shell') {
      const f = { source: mesh.geometry, descriptor }, result = run(f); safety(result, f); trays++;
    }
  }
  assert.equal(trays, 2);
});
