#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// @check-house node-test
// Bounded CPU suite against current TS; no build, browser, canvas or GPU.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import * as THREE from '../assets/vendor/three/three.module.min.js';

const assetsURL = new URL('../assets/', import.meta.url).href;
registerHooks({ resolve(specifier, context, next) {
  if (specifier.endsWith('.js') && (specifier.startsWith('.') || specifier.startsWith('file:'))) {
    const u = new URL(specifier, context.parentURL);
    if (u.href.startsWith(assetsURL) && !u.pathname.includes('/vendor/')) {
      u.pathname = u.pathname.slice(0, -3) + '.ts'; if (fs.existsSync(u)) return next(u.href, context);
    }
  }
  return next(specifier, context);
} });
const { bevelPartialCylinder } = await import('../assets/surface-bevel-partial.ts');
const { PROPS } = await import('../assets/props/index.ts');
const { createBuildContext } = await import('../assets/build-context.ts');
const bc = createBuildContext({ THREE } as any);
const ctx = () => ({ THREE, ...bc, colors: { wood: 0x876543, fabric: 0x547065, fabric2: 0x756555,
  linen: 0xeeeecc, accent: 0x277777, metal: 0x777777, cabinet: 0xcccbbb }, rng: () => 0.5 });
const TYPES = ['shell-chair', 'sleigh-bed', 'demilune-console'];
function actual(type: string) {
  const root = PROPS.get(type).create({ type, at: [0, 0], variant: 0 }, ctx()); root.updateMatrixWorld(true);
  const parts: any[] = [];
  root.traverse((m: any) => { if (m.isMesh && m.geometry.type === 'CylinderGeometry' && m.geometry.parameters.thetaLength < Math.PI * 2 - 1e-7) parts.push(m); });
  assert.equal(parts.length, type === 'shell-chair' ? 1 : 2, `${type}: actual partial inventory changed`);
  return { root, parts };
}
const close = (a: number, b: number, eps = 1e-6, message = '') => assert.ok(Math.abs(a - b) <= eps, `${message}: ${a} != ${b}`);
const attr = (a: any) => ({ values: Array.from(a.array), size: a.itemSize, normalized: a.normalized, version: a.version, usage: a.usage });
function snapshot(g: any) {
  return { attributes: { ...g.attributes }, data: Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, attr(a)])),
    index: g.index, indexData: attr(g.index), groups: structuredClone(g.groups), groupRef: g.groups,
    parameters: structuredClone(g.parameters), userData: JSON.stringify(g.userData), drawRange: { ...g.drawRange } };
}
function unchanged(g: any, s: any) {
  assert.deepEqual(Object.keys(g.attributes), Object.keys(s.attributes));
  for (const [name, a] of Object.entries(g.attributes)) { assert.equal(a, s.attributes[name]); assert.deepEqual(attr(a), s.data[name], `${name}: source mutation`); }
  assert.equal(g.index, s.index); assert.deepEqual(attr(g.index), s.indexData);
  assert.equal(g.groups, s.groupRef); assert.deepEqual(g.groups, s.groups);
  assert.deepEqual(g.parameters, s.parameters); assert.equal(JSON.stringify(g.userData), s.userData); assert.deepEqual(g.drawRange, s.drawRange);
}
function bounds(g: any, matrix: any) {
  const b = new THREE.Box3(), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(matrix)); return b;
}
function valid(g: any, matrix: any, groupsRequired = false) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  assert.ok(p && n && uv && g.index, 'positions/normals/UV0/indices required');
  for (const [name, a] of Object.entries<any>(g.attributes)) { assert.equal(a.count, p.count, `${name} count mismatch`); assert.ok(a.array.every(Number.isFinite), `${name} nonfinite`); }
  for (let i = 0; i < n.count; i++) close(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)), 1, 3e-4, `unit normal ${i}`);
  assert.ok(g.index.array.every((id: number) => Number.isInteger(id) && id >= 0 && id < p.count));
  const nm = new THREE.Matrix3().getNormalMatrix(matrix), parity = Math.sign(matrix.determinant());
  for (let i = 0; i < g.index.count; i += 3) {
    const ids = [0, 1, 2].map(k => g.index.getX(i + k));
    const [a, b, c] = ids.map(id => new THREE.Vector3().fromBufferAttribute(p, id).applyMatrix4(matrix));
    const geometric = b.sub(a).cross(c.sub(a)); assert.ok(geometric.length() > 1e-13, `degenerate triangle ${i / 3}`);
    const shading = ids.reduce((v, id) => v.add(new THREE.Vector3().fromBufferAttribute(n, id).applyMatrix3(nm).normalize()), new THREE.Vector3()).normalize();
    assert.ok(geometric.normalize().dot(shading) * parity >= -1e-5, `inverted triangle ${i / 3}`);
  }
  if (groupsRequired) assert.ok(g.groups.length, 'array materials render nothing without geometry groups');
  if (g.groups.length) {
    let next = 0;
    for (const group of g.groups) { assert.equal(group.start, next); assert.equal(group.count % 3, 0); assert.ok(Number.isInteger(group.materialIndex) && group.materialIndex >= 0); next += group.count; }
    assert.equal(next, g.index.count, 'incomplete/overlapping draw groups');
  }
}
function chordPlane(g: any) {
  const n = g.parameters.radialSegments, p = g.attributes.position;
  const a = new THREE.Vector3().fromBufferAttribute(p, 0), b = new THREE.Vector3().fromBufferAttribute(p, n), c = new THREE.Vector3().fromBufferAttribute(p, n + 1);
  const plane = new THREE.Plane().setFromCoplanarPoints(a, b, c), center = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) center.add(new THREE.Vector3().fromBufferAttribute(p, i)); center.divideScalar(p.count);
  if (plane.distanceToPoint(center) > 0) plane.negate(); return plane;
}
function roundedCut(source: any, g: any) {
  const plane = chordPlane(source), n = g.attributes.normal, p = g.attributes.position, normals = new Set<string>();
  for (let i = 0; i < p.count; i++) {
    const normal = new THREE.Vector3().fromBufferAttribute(n, i), point = new THREE.Vector3().fromBufferAttribute(p, i), dot = normal.dot(plane.normal);
    if (Math.abs(plane.distanceToPoint(point)) < 0.008 && dot > 0.12 && dot < 0.98) normals.add(normal.toArray().map(x => x.toFixed(3)).join(','));
  }
  assert.ok(normals.size >= 2, `cut edge has ${normals.size} blended normal directions; a planar cap alone is insufficient`);
}
function run(m: any, radius = 0.0025) {
  m.updateWorldMatrix(true, false);
  const source = m.geometry, saved = snapshot(source), world = m.matrixWorld.clone(), material = m.material;
  const report: any = bevelPartialCylinder(THREE, m, { worldRadius: radius }); unchanged(source, saved); assert.equal(m.material, material);
  if (!report.changed) { assert.equal(m.geometry, source); return { source, geometry: source, report, world }; }
  const g = m.geometry, tag = g.userData.surfaceBevel;
  assert.notEqual(g, source); assert.equal(tag.cutBevelsComplete, true); assert.equal(tag.bevelComplete, true); assert.equal(tag.complete, true);
  assert.equal(tag.angularCutFinish, 'two-segment-fillet'); assert.equal(report.remainingParts, 0);
  assert.equal(tag.verifiedInsideOuterEnvelope, true); assert.equal(report.containedInSource, undefined, 'an added thin wall is not the original zero-volume sheet');
  const physical = report.radiusWorld ?? report.radius, limit = report.inwardCutLimitWorld;
  assert.ok(Number.isFinite(physical) && physical > 0 && physical <= radius + 1e-6);
  assert.ok(Number.isFinite(limit) && limit >= 0 && limit <= 2 * physical + 1e-6, 'unbounded inward limit');
  const a = bounds(source, world), b = bounds(g, world); let inward = 0, outward = 0;
  for (const axis of ['x', 'y', 'z']) { outward = Math.max(outward, a.min[axis] - b.min[axis], b.max[axis] - a.max[axis]); inward = Math.max(inward, b.min[axis] - a.min[axis], a.max[axis] - b.max[axis]); }
  assert.ok(outward <= 1e-6, `world expansion ${outward}m`); assert.ok(inward <= limit + 1e-6, `world cut ${inward}m exceeds ${limit}m`);
  close(report.inwardShrinkMax, inward); close(report.outwardExpansionMax, outward);
  valid(g, world, Array.isArray(m.material)); roundedCut(source, g);
  return { source, geometry: g, report, world };
}
function hit(g: any, o: number[], d: number[]) {
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide })); m.updateMatrixWorld(true);
  return new THREE.Raycaster(new THREE.Vector3(...o), new THREE.Vector3(...d).normalize()).intersectObject(m, false);
}

for (const type of TYPES) {
  test(`${type}: ALL actual partial cylinders finish cut edges, preserve source/UV0, and produce valid bounded geometry`, t => {
    for (const [i, m] of actual(type).parts.entries()) {
      const r = run(m); assert.equal(r.report.changed, true, `${type}[${i}]: ${JSON.stringify(r.report)}`);
      t.diagnostic(`${type}[${i}]: radius=${r.report.radiusWorld}m, inward=${r.report.inwardShrinkMax}m, limit=${r.report.inwardCutLimitWorld}m, outward=${r.report.outwardExpansionMax}m`);
    }
  });
  test(`${type}: UV0 affine authoring is retained, rather than replaced with default cylinder UVs`, () => {
    const baseline = actual(type).parts, altered = actual(type).parts;
    baseline.forEach((m, index) => {
      const other = altered[index], uv = other.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.7 + 0.23, uv.getY(i) * 0.65 + 0.11);
      const a: any = bevelPartialCylinder(THREE, m, { worldRadius: 0.0025 }), b: any = bevelPartialCylinder(THREE, other, { worldRadius: 0.0025 });
      assert.equal(a.changed, true, JSON.stringify(a)); assert.equal(b.changed, true, JSON.stringify(b));
      const A = m.geometry.attributes, B = other.geometry.attributes;
      assert.deepEqual(Array.from(A.position.array), Array.from(B.position.array), 'UV edits changed the geometry');
      assert.equal(A.uv.count, B.uv.count);
      for (let i = 0; i < A.uv.count; i++) { close(B.uv.getX(i), A.uv.getX(i) * 1.7 + 0.23, 2e-6, `UV0.u ${i}`); close(B.uv.getY(i), A.uv.getY(i) * 0.65 + 0.11, 2e-6, `UV0.v ${i}`); }
    });
  });
  test(`${type}: array-material draw batches cover every emitted triangle`, () => {
    for (const m of actual(type).parts) {
      const original = m.material;
      m.material = [original, original.clone(), original.clone()];
      const r = run(m); assert.equal(r.report.changed, true, JSON.stringify(r.report));
      assert.ok(r.geometry.groups.every((g: any) => g.materialIndex < m.material.length));
    }
  });
}

test('shell-chair front remains ray-empty; back stays a thin wall with real curved cut normals', () => {
  const m = actual('shell-chair').parts[0], source = m.geometry;
  assert.equal(hit(source, [0, 0, 0], [0, 0, 1]).length, 0);
  const oldBack = hit(source, [0, 0, 0], [0, 0, -1]); assert.ok(oldBack.length);
  const r = run(m); assert.equal(r.report.changed, true, JSON.stringify(r.report));
  assert.equal(hit(r.geometry, [0, 0, 0], [0, 0, 1]).length, 0, 'chair opening was filled by a hull/chord face');
  const back = hit(r.geometry, [0, 0, 0], [0, 0, -1]); assert.ok(back.length >= 2, 'thin wall must have inner and outer surfaces');
  const distances = [...new Set<number>(back.map((h: any) => Math.round(h.distance * 1e7) / 1e7))].sort((a, b) => a - b);
  assert.ok(distances.length >= 2); assert.ok(distances.at(-1)! - distances[0] <= 0.0031, 'thin wall expanded beyond 3mm');
  assert.ok(Math.abs(distances.at(-1)! - oldBack[0].distance) < 0.001, 'outer back moved away from its source envelope');
});

for (const [name, scale] of [['scale', [1.4, 0.8, 1.1]], ['mirror', [-1.4, 0.8, 1.1]], ['double-mirror', [-1.4, -0.8, 1.1]]] as const) {
  for (const type of TYPES) test(`${type}: ${name} hierarchy retains winding, complete cuts and measured world limits`, () => {
    const { root, parts } = actual(type), parent = new THREE.Group(); parent.position.set(20, 3, -20); parent.rotation.set(0.07, 0.27, -0.03);
    parent.scale.set(...scale); root.rotation.set(-0.05, 0.13, 0.02); parent.add(root); parent.updateMatrixWorld(true);
    for (const m of parts) { const r = run(m); assert.equal(r.report.changed, true, JSON.stringify(r.report)); }
  });
}

test('invalid physical radii are rejected without modifying any source or mesh geometry', () => {
  for (const type of TYPES) for (const radius of [0, -0.001, NaN, Infinity]) {
    const m = actual(type).parts[0], source = m.geometry, before = snapshot(source);
    const r: any = bevelPartialCylinder(THREE, m, { worldRadius: radius });
    assert.equal(r.changed, false, `${type}/${radius}: ${JSON.stringify(r)}`); assert.ok(r.reason); assert.equal(m.geometry, source); unchanged(source, before);
  }
});
