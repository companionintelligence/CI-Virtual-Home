#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// @check-house node-test
// Raw CPU geometry only: no asset build, browser, renderer or GPU.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { bevelTube, bevelStrutChain } from '../assets/surface-bevel-tube.ts';
import { softRocking } from '../assets/props/softseat.ts';
// Exercise the actual authoring implementation, including its planed end rings.
import '../assets/props/seating.ts';
import { PROPS } from '../assets/props/registry.js';

const close = (a: number, b: number, tolerance = 1e-6) => assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b}`);
const vector = (a, i: number) => new THREE.Vector3().fromBufferAttribute(a, i);
const point = (g, i: number, matrix = new THREE.Matrix4()) => vector(g.attributes.position, i).applyMatrix4(matrix);
const material = () => new THREE.MeshStandardMaterial({ color: 0x8b6242, roughness: 0.55 });
const target = (g = straight()) => new THREE.Mesh(g, material());
function straight(n = 32, m = 8, radius = 0.016) {
  return new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0)), n, radius, m, false);
}
function chair(it: any = {}) {
  const object = PROPS.get('bentwood-chair').create(it, {
    THREE, std: (color, options) => new THREE.MeshStandardMaterial({ color, ...options }),
    group: name => Object.assign(new THREE.Group(), { name }), colors: { wood: 0x8b6242 },
    hex: s => Number.parseInt(s.replace('#', ''), 16),
  });
  let tube: any;
  object.traverse(m => { if (m.geometry?.type === 'TubeGeometry') tube = m; });
  return { object, tube };
}
function snapshot(g) {
  return {
    json: JSON.stringify(g.toJSON()), attributes: Object.values(g.attributes), index: g.index,
    data: Object.fromEntries(Object.entries(g.attributes).map(([name, a]: any) => [name, Array.from(a.array ?? a.data.array)])),
    indexData: Array.from(g.index.array), box: g.boundingBox, sphere: g.boundingSphere,
  };
}
function unchanged(g, before) {
  assert.equal(JSON.stringify(g.toJSON()), before.json);
  assert.deepEqual(Object.values(g.attributes), before.attributes);
  assert.equal(g.index, before.index); assert.deepEqual(Array.from(g.index.array), before.indexData);
  assert.deepEqual(Object.fromEntries(Object.entries(g.attributes).map(([name, a]: any) => [name, Array.from(a.array ?? a.data.array)])), before.data);
  assert.equal(g.boundingBox, before.box); assert.equal(g.boundingSphere, before.sphere);
}

/** Weld only coincident seam positions; UV islands intentionally duplicate IDs.
 * Every welded edge must have two opposite uses, with a sphere's Euler count. */
function inspect(g, source, matrix = new THREE.Matrix4()) {
  const { radialSegments: m, tubularSegments: n } = source.parameters, p = g.attributes.position, normal = g.attributes.normal;
  assert.equal(p.count, source.attributes.position.count + 6 * m + 6);
  assert.equal(g.index.count, source.index.count + 30 * m);
  assert.deepEqual(Array.from(g.index.array).slice(0, source.index.count), Array.from(source.index.array));
  assert.ok(Number.isFinite(g.boundingSphere.radius));
  for (const a of Object.values(g.attributes) as any[]) {
    assert.equal(a.count, p.count); assert.ok(a.array.every(Number.isFinite));
  }
  const original = source.attributes;
  for (let i = m + 1; i < n * (m + 1); i++) for (const name of Object.keys(original)) {
    const a = original[name], b = g.attributes[name];
    for (let c = 0; c < a.itemSize; c++) assert.equal(b.getComponent(i, c), a.getComponent(i, c), `${name}, unchanged body vertex ${i}`);
  }
  const welded: any[] = [], ids: number[] = [], edges = new Map<string, { uses: number; direction: number }>();
  for (let i = 0; i < p.count; i++) {
    const v = vector(p, i); let id = welded.findIndex(w => w.distanceTo(v) < 1e-7);
    if (id < 0) { id = welded.length; welded.push(v); }
    ids.push(id); close(vector(normal, i).length(), 1, 2e-6);
  }
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix), parity = Math.sign(matrix.determinant());
  for (let i = 0; i < g.index.count; i += 3) {
    const triangle = [0, 1, 2].map(c => g.index.getX(i + c));
    const [a, b, c] = triangle.map(id => point(g, id, matrix)), face = b.sub(a).cross(c.sub(a));
    assert.ok(face.length() > 1e-16, `degenerate triangle ${i / 3}`);
    const average = triangle.reduce((sum, id) => sum.add(vector(normal, id).applyMatrix3(normalMatrix).normalize()), new THREE.Vector3()).normalize();
    assert.ok(face.normalize().dot(average) * parity > 0, `inverted triangle ${i / 3}`);
    for (let k = 0; k < 3; k++) {
      const u = ids[triangle[k]], v = ids[triangle[(k + 1) % 3]];
      assert.notEqual(u, v, 'collapsed welded edge');
      const key = `${Math.min(u, v)}:${Math.max(u, v)}`, entry = edges.get(key) ?? { uses: 0, direction: 0 };
      entry.uses++; entry.direction += u < v ? 1 : -1; edges.set(key, entry);
    }
  }
  for (const [edge, { uses, direction }] of edges) { assert.equal(uses, 2, `nonmanifold edge ${edge}`); assert.equal(direction, 0, `edge winding ${edge}`); }
  assert.equal(welded.length - edges.size + g.index.count / 3, 2, 'closed genus-zero tube');
  const tag = g.userData.surfaceBevel;
  assert.equal(tag.version, 1); assert.equal(tag.shape, 'tube-rims'); assert.equal(tag.segments, 2);
  assert.equal(tag.containedInSource, undefined, 'an open source is not a closed volume');
  assert.equal(tag.verifiedInsideCappedEnvelope, true); assert.equal(tag.envelope, 'terminal-ring-convex-hulls');
  assert.ok(tag.outwardExpansionMax <= 1e-6); assert.ok(tag.inwardShrinkMax <= tag.radiusWorld + 1e-6);
  const box = (geometry: any) => new THREE.Box3().setFromPoints(Array.from({ length: geometry.attributes.position.count }, (_, i) => point(geometry, i, matrix)));
  const before = box(source), after = box(g);
  for (let axis = 0; axis < 3; axis++) {
    assert.ok(after.min.getComponent(axis) >= before.min.getComponent(axis) - 1e-6);
    assert.ok(after.max.getComponent(axis) <= before.max.getComponent(axis) + 1e-6);
    assert.ok(after.min.getComponent(axis) - before.min.getComponent(axis) <= tag.radiusWorld + 1e-6);
    assert.ok(before.max.getComponent(axis) - after.max.getComponent(axis) <= tag.radiusWorld + 1e-6);
  }
  for (const [a, b] of tag.seams) assert.ok(vector(p, a).distanceTo(vector(p, b)) < 1e-7);
}

test('actual five-home bentwood census: nine 297-vertex/512-triangle open tubes become closed rounded meshes', () => {
  let total = 0;
  const counts: Record<string, number> = {};
  for (const home of ['aurora', 'lakecabin', 'seraphine', 'studio-loft', 'mesamariposa']) {
    const spec = JSON.parse(readFileSync(new URL(`../content/houses/${home}.json`, import.meta.url), 'utf8'));
    const items: any[] = [];
    const visit = value => {
      if (!value || typeof value !== 'object') return;
      if (value.type === 'bentwood-chair') items.push(value);
      for (const child of Object.values(value)) visit(child);
    };
    visit(spec); counts[home] = items.length;
    for (const it of items) {
      const { object, tube } = chair(it), source = tube.geometry, before = snapshot(source);
      assert.equal(source.attributes.position.count, 297); assert.equal(source.index.count / 3, 512);
      object.rotation.y = (it.rot ?? 0) * Math.PI / 180;
      object.position.set(it.at?.[0] ?? 0, it.y ?? 0, it.at?.[1] ?? 0); object.updateMatrixWorld(true);
      const report = bevelTube(THREE, tube, { worldRadius: 0.003 });
      assert.equal(report.changed, true, `${home}: ${report.reason}`);
      assert.equal(report.trianglesAdded, 80); assert.equal(report.trianglesAfter, 592);
      assert.equal(tube.geometry.attributes.position.count, 351);
      inspect(tube.geometry, source, tube.matrixWorld); unchanged(source, before); total++;
    }
  }
  assert.equal(total, 9);
  assert.deepEqual(counts, { aurora: 2, lakecabin: 0, seraphine: 7, 'studio-loft': 0, mesamariposa: 0 });
});

test('orthogonal tube ends use genuine two-segment world-metre quarter circles and flat, tangent caps', () => {
  const source = straight(), mesh = target(source), r = 0.003, old = source.attributes.position;
  const report = bevelTube(THREE, mesh, { worldRadius: r }); assert.equal(report.changed, true, report.reason); close(report.radiusWorld!, r);
  inspect(mesh.geometry, source);
  const bodyCount = old.count, m = source.parameters.radialSegments, stride = m + 1;
  for (const [end, row] of [0, 32].entries()) {
    const sign = end === 0 ? 1 : -1, start = vector(old, row * stride), radial = start.clone().setY(0).normalize();
    const inward = new THREE.Vector3(0, sign, 0), ring45 = bodyCount + end * (3 * m + 3), ring90 = ring45 + stride;
    const expectedA = start.clone().addScaledVector(inward, r);
    const expectedB = start.clone().addScaledVector(inward, r * (1 - Math.SQRT1_2)).addScaledVector(radial, -r * (1 - Math.SQRT1_2));
    const expectedC = start.clone().addScaledVector(radial, -r);
    assert.ok(point(mesh.geometry, row * stride).distanceTo(expectedA) < 1e-7);
    assert.ok(point(mesh.geometry, ring45).distanceTo(expectedB) < 1e-7);
    assert.ok(point(mesh.geometry, ring90).distanceTo(expectedC) < 1e-7);
    const center = start.clone().addScaledVector(inward, r).addScaledVector(radial, -r);
    for (const id of [row * stride, ring45, ring90]) close(point(mesh.geometry, id).distanceTo(center), r, 1e-7);
    const cap = mesh.geometry.userData.surfaceBevel.faces[end], capNormal = vector(mesh.geometry.attributes.normal, cap.vertexStart);
    close(capNormal.dot(inward), -1, 1e-6);
    for (let id = cap.vertexStart; id < cap.vertexStart + cap.vertexCount; id++) {
      close(point(mesh.geometry, id).y, end, 1e-7); close(vector(mesh.geometry.attributes.normal, id).dot(capNormal), 1, 1e-6);
    }
    close(vector(mesh.geometry.attributes.normal, ring90).dot(capNormal), 1, 1e-6);
    const ray = new THREE.Raycaster(new THREE.Vector3(0, end - sign * 0.1, 0), inward);
    const hit = ray.intersectObject(mesh, false)[0]; assert.ok(hit); close(hit.distance, 0.1, 1e-6);
  }
});

test('only geometry is assigned; source, materials, Object3D identities, transforms and descendants stay untouched', () => {
  const { object, tube } = chair(), source = tube.geometry, before = snapshot(source), paint = tube.material;
  const root = new THREE.Group(); root.add(object); root.position.set(4, 2, -3); object.rotation.y = 0.4;
  const child = new THREE.Group(); tube.add(child); root.updateMatrixWorld(true);
  tube.visible = false; tube.renderOrder = 9; tube.userData = { owner: 'chair' };
  const state = { json: JSON.stringify(paint.toJSON()), uuid: tube.uuid, data: tube.userData, children: [...tube.children], parent: tube.parent,
    matrix: tube.matrix.toArray(), world: tube.matrixWorld.toArray(), scale: tube.scale.toArray(), position: tube.position.toArray(), quaternion: tube.quaternion.toArray(),
    rootWorld: root.matrixWorld.toArray(), rootMatrix: root.matrix.toArray() };
  let disposals = 0; source.addEventListener('dispose', () => disposals++); paint.addEventListener('dispose', () => disposals++);
  assert.equal(bevelTube(THREE, tube, { worldRadius: 0.003 }).changed, true);
  assert.equal(tube.material, paint); assert.equal(JSON.stringify(paint.toJSON()), state.json); assert.equal(tube.uuid, state.uuid);
  assert.equal(tube.userData, state.data); assert.equal(tube.parent, state.parent); assert.deepEqual(tube.children, state.children);
  assert.equal(tube.visible, false); assert.equal(tube.renderOrder, 9); assert.equal(tube.castShadow, true);
  for (const [name, value] of Object.entries({ matrix: state.matrix, matrixWorld: state.world, scale: state.scale, position: state.position, quaternion: state.quaternion })) assert.deepEqual(tube[name].toArray(), value);
  assert.deepEqual(root.matrixWorld.toArray(), state.rootWorld); assert.deepEqual(root.matrix.toArray(), state.rootMatrix);
  assert.equal(disposals, 0); unchanged(source, before);
});

test('all affine authored UV channels survive on the body; caps get planar islands and physical wood UVs follow the tube', () => {
  const { tube } = chair(), source = tube.geometry, original = source.attributes.uv;
  for (const [k, name] of ['uv', 'uv0', 'uv1', 'uv2', 'uv3', 'uv7'].entries()) {
    const values: number[] = [];
    for (let i = 0; i < original.count; i++) values.push(3 * original.getX(i) - 2 * original.getY(i) + k, -original.getX(i) + original.getY(i) / 2 - k / 4);
    source.setAttribute(name, new THREE.Float32BufferAttribute(values, 2));
  }
  tube.scale.set(1.3, 0.85, 1.1); tube.updateMatrixWorld(true);
  const report = bevelTube(THREE, tube, { worldRadius: 0.002 }); assert.equal(report.changed, true, report.reason);
  assert.deepEqual(report.uvChannels, ['uv', 'uv0', 'uv1', 'uv2', 'uv3', 'uv7']); inspect(tube.geometry, source, tube.matrixWorld);
  const { mapping, faces } = tube.geometry.userData.surfaceBevel, physical = tube.geometry.attributes.surfaceUv;
  assert.equal(mapping.physicalAttribute, 'surfaceUv'); assert.equal(mapping.grainAlong, 'v'); assert.equal(mapping.circumferenceAlong, 'u');
  const n = 32, stride = 9, center = (i: number) => Array.from({ length: 8 }, (_, j) => point(source, i * stride + j, tube.matrixWorld)).reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(1 / 8);
  let distance = 0;
  for (let i = 1; i <= n; i++) {
    distance += center(i).distanceTo(center(i - 1)); close(mapping.ringCenterDistances[i], distance, 1e-7);
    if (i === n) continue;
    let circumference = 0;
    for (let j = 0; j < 8; j++) circumference += point(source, i * stride + j, tube.matrixWorld).distanceTo(point(source, i * stride + (j + 1) % 8, tube.matrixWorld));
    close(physical.getY(i * stride), distance, 1e-6); close(physical.getX(i * stride + 8), circumference, 1e-6);
    close(physical.getX(i * stride), 0, 1e-7);
  }
  assert.ok(mapping.ringCenterDistances[n] > 0.9, 'length follows the curved chair back, not its height');
  for (const face of faces) {
    assert.equal(face.vertexCount, 9); assert.equal(face.indexCount, 24);
    for (const name of report.uvChannels!) {
      const uv = tube.geometry.attributes[name], ids = [0, 1, 2].map(k => tube.geometry.index.getX(face.indexStart + k));
      const area = (uv.getX(ids[1]) - uv.getX(ids[0])) * (uv.getY(ids[2]) - uv.getY(ids[0])) - (uv.getY(ids[1]) - uv.getY(ids[0])) * (uv.getX(ids[2]) - uv.getX(ids[0]));
      assert.ok(Math.abs(area) > 1e-10, `${name}: degenerate cap island`);
    }
    assert.ok(Math.hypot(...face.normal) > 0.99);
  }
});

test('normalized integer/interleaved UV channels retain authored body values and storage semantics', () => {
  const source = straight(), uv = source.attributes.uv, encoded = new THREE.BufferAttribute(new Uint16Array(uv.count * 2), 2, true);
  const buffer = new THREE.InterleavedBuffer(new Float32Array(uv.count * 3), 3);
  const interleaved = new THREE.InterleavedBufferAttribute(buffer, 2, 1);
  for (let i = 0; i < uv.count; i++) { encoded.setXY(i, uv.getX(i), uv.getY(i)); interleaved.setXY(i, -uv.getY(i) * 2 + 0.5, uv.getX(i) * 3); }
  source.setAttribute('uv1', encoded); source.setAttribute('uv2', interleaved);
  const mesh = target(source), report = bevelTube(THREE, mesh, { worldRadius: 0.002 }); assert.equal(report.changed, true, report.reason);
  assert.ok(mesh.geometry.attributes.uv1.array instanceof Uint16Array); assert.equal(mesh.geometry.attributes.uv1.normalized, true);
  inspect(mesh.geometry, source);
  for (const value of mesh.geometry.attributes.uv1.array) assert.ok(value >= 0 && value <= 65535);
});

test('material groups keep the complete original prefix; rims and cap wedges inherit their adjacent side materials', () => {
  const source = straight(8, 8); source.clearGroups();
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) source.addGroup((i * 8 + j) * 6, 6, j % 3);
  const originalGroups = structuredClone(source.groups), paints = Array.from({ length: 3 }, material), mesh = new THREE.Mesh(source, paints);
  const report = bevelTube(THREE, mesh, { worldRadius: 0.002 }); assert.equal(report.changed, true, report.reason);
  assert.equal(mesh.material, paints); assert.deepEqual(mesh.geometry.groups.slice(0, originalGroups.length), originalGroups);
  const uses = Array(mesh.geometry.index.count / 3).fill(-1);
  for (const group of mesh.geometry.groups) for (let i = group.start / 3; i < (group.start + group.count) / 3; i++) { assert.equal(uses[i], -1); uses[i] = group.materialIndex; }
  assert.ok(uses.every(v => v >= 0));
  let cursor = source.index.count / 3;
  for (let end = 0; end < 2; end++) {
    for (let layer = 0; layer < 2; layer++) for (let j = 0; j < 8; j++) { assert.equal(uses[cursor++], j % 3); assert.equal(uses[cursor++], j % 3); }
    for (let j = 0; j < 8; j++) assert.equal(uses[cursor++], j % 3);
  }
  assert.equal(cursor, uses.length); inspect(mesh.geometry, source);
});

test('uniform, nonuniform, reflected and ancestor-sheared transforms retain bounded world-radius rims', () => {
  for (const reflected of [false, true]) for (const nonuniform of [false, true]) {
    const { object, tube } = chair(), source = tube.geometry, root = new THREE.Group(); root.add(object);
    root.position.set(3, -2, 1); root.rotation.set(0.13, 0.4, -0.1); root.scale.set(reflected ? -1.4 : 1.4, nonuniform ? 0.8 : 1.4, nonuniform ? 1.9 : 1.4);
    object.rotation.set(0.2, -0.3, 0.1); object.scale.set(1, nonuniform ? 0.9 : 1, nonuniform ? 1.1 : 1); root.updateMatrixWorld(true);
    const report = bevelTube(THREE, tube, { worldRadius: 0.0015 }); assert.equal(report.changed, true, `${reflected}/${nonuniform}: ${report.reason}`);
    close(report.radiusWorld!, 0.0015, 1e-9); inspect(tube.geometry, source, tube.matrixWorld);
    // Measure the actual arc in WORLD coordinates, rather than trusting its tag.
    for (const [end, row] of [0, 32].entries()) for (let j = 0; j < 8; j++) {
      const a = point(tube.geometry, row * 9 + j, tube.matrixWorld);
      const b = point(tube.geometry, 297 + end * 27 + j, tube.matrixWorld);
      const c = point(tube.geometry, 297 + end * 27 + 9 + j, tube.matrixWorld);
      const twiceArea = b.clone().sub(a).cross(c.clone().sub(a)).length();
      const measuredRadius = a.distanceTo(b) * b.distanceTo(c) * c.distanceTo(a) / (2 * twiceArea);
      close(measuredRadius, report.radiusWorld!, 2e-6);
    }
  }
});

test('baked rotations, translation, nonuniform scale and moderate shear derive rings from actual positions', () => {
  const { tube } = chair(), source = tube.geometry;
  const transform = new THREE.Matrix4().makeRotationY(0.73).multiply(new THREE.Matrix4().makeShear(0.1, 0, 0, 0.08, 0, 0)).multiply(new THREE.Matrix4().makeScale(1.1, 0.9, 1.2));
  transform.setPosition(0.2, -0.1, 0.3); source.applyMatrix4(transform);
  const before = snapshot(source), report = bevelTube(THREE, tube, { worldRadius: 0.0015 });
  assert.equal(report.changed, true, report.reason); inspect(tube.geometry, source); unchanged(source, before);
});

test('manual local and fixed ancestor world matrices are respected without updating their caches', () => {
  for (const fixed of [false, true]) {
    const { object, tube } = chair(), source = tube.geometry;
    object.matrixAutoUpdate = false; object.matrix.makeRotationY(0.3).scale(new THREE.Vector3(1.1, 0.9, -1.2));
    if (fixed) { object.matrixWorldAutoUpdate = false; object.matrixWorld.makeRotationZ(0.2).scale(new THREE.Vector3(-1.2, 0.8, 1.4)); }
    const expected = fixed ? object.matrixWorld.clone() : object.matrix.clone(), state = object.matrixWorld.toArray();
    const report = bevelTube(THREE, tube, { worldRadius: 0.0015 }); assert.equal(report.changed, true, report.reason);
    assert.deepEqual(object.matrixWorld.toArray(), state); inspect(tube.geometry, source, expected);
  }
});

test('replacement cache reuses sources/translations, separates physical transforms and invalidates silent source edits', () => {
  const source = straight(), a = target(source), b = target(source);
  const first = bevelTube(THREE, a, { worldRadius: 0.002 }); assert.equal(first.cacheHit, false); assert.equal(first.changed, true);
  b.position.set(3, 2, 1);
  assert.equal(bevelTube(THREE, b, { worldRadius: 0.002 }).cacheHit, true); assert.equal(a.geometry, b.geometry);
  const c = target(source); c.scale.y = 1.2;
  assert.equal(bevelTube(THREE, c, { worldRadius: 0.002 }).cacheHit, false); assert.notEqual(c.geometry, a.geometry);
  const d = target(source); source.attributes.uv.setXY(12, 0.125, 0.25); // deliberately no needsUpdate
  assert.equal(bevelTube(THREE, d, { worldRadius: 0.002 }).cacheHit, false); assert.notEqual(d.geometry, a.geometry);
  close(d.geometry.attributes.uv.getX(12), 0.125, 0);
  const e = target(source); source.userData = { note: 'new authoring metadata' };
  assert.equal(bevelTube(THREE, e, { worldRadius: 0.002 }).cacheHit, false); assert.equal(e.geometry.userData.note, 'new authoring metadata');
  const before = e.geometry;
  assert.equal(bevelTube(THREE, e, { worldRadius: 0.002 }).reason, 'already-beveled'); assert.equal(e.geometry, before);
});

test('cache bounds variants without disposing geometry used by previous meshes', () => {
  const source = straight(), outputs: any[] = []; let disposed = 0;
  for (let i = 0; i < 20; i++) {
    const mesh = target(source); const report = bevelTube(THREE, mesh, { worldRadius: 0.0005 + i * 0.00005 });
    assert.equal(report.changed, true, report.reason); mesh.geometry.addEventListener('dispose', () => disposed++); outputs.push(mesh.geometry);
  }
  const mesh = target(source); assert.equal(bevelTube(THREE, mesh, { worldRadius: 0.0005 }).cacheHit, false);
  assert.notEqual(mesh.geometry, outputs[0]); assert.equal(disposed, 0);
});

test('large radii are safely capped, very thin tubes remain bounded, and complete closed paths stay unchanged', () => {
  for (const radius of [0.016, 0.001]) {
    const source = straight(8, 8, radius), mesh = target(source), report = bevelTube(THREE, mesh, { worldRadius: 100 });
    assert.equal(report.changed, true, report.reason); assert.ok(report.radiusWorld! <= radius / 4); inspect(mesh.geometry, source);
  }
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]].map(p => new THREE.Vector3(...p)), true);
  const source = new THREE.TubeGeometry(curve, 32, 0.016, 8, true), mesh = target(source), before = snapshot(source);
  assert.equal(bevelTube(THREE, mesh, { worldRadius: 0.003 }).reason, 'authored-closed-tube'); assert.equal(mesh.geometry, source); unchanged(source, before);
  const closedButUnlabelled = new THREE.TubeGeometry(curve, 32, 0.016, 8, false), other = target(closedButUnlabelled);
  assert.equal(bevelTube(THREE, other, { worldRadius: 0.003 }).reason, 'closed-tube-path'); assert.equal(other.geometry, closedButUnlabelled);
});

test('unsafe inputs are explicit no-ops with no source or Object3D mutation', () => {
  const cases: Array<[string, (mesh: any) => void, string]> = [
    ['partial draw', m => m.geometry.setDrawRange(3, 30), 'partial-draw-range'],
    ['dynamic position', m => m.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage), 'dynamic-geometry'],
    ['nonfinite position', m => m.geometry.attributes.position.setX(40, NaN), 'non-finite-geometry'],
    ['unexpected attribute', m => m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(297 * 3), 3)), 'unsupported-attributes'],
    ['broken index', m => m.geometry.index.setX(0, 4), 'unverified-tube-topology'],
    ['modified ring', m => m.geometry.attributes.position.setX(40, 1), 'unverified-tube-ring'],
    ['nonunit normals', m => m.geometry.attributes.normal.setXYZ(40, 2, 0, 0), 'unverified-tube-normals'],
    ['open seam', m => m.geometry.attributes.position.setX(8, 0.01), 'open-circumference-seam'],
    ['morph', m => m.geometry.morphAttributes.position = [m.geometry.attributes.position.clone()], 'morph-targets'],
    ['partial groups', m => m.geometry.addGroup(0, 3, 0), 'incomplete-groups'],
    ['overlapping groups', m => { m.geometry.addGroup(0, m.geometry.index.count, 0); m.geometry.addGroup(0, 6, 1); }, 'overlapping-groups'],
    ['split facet materials', m => { m.geometry.addGroup(0, 3, 0); m.geometry.addGroup(3, m.geometry.index.count - 3, 1); }, 'split-tube-side-groups'],
    ['singular ancestor', m => { const parent = new THREE.Group(); parent.scale.y = 0; parent.add(m); }, 'invalid-world-transform'],
    ['baked reflection with inverted winding', m => m.geometry.scale(-1, 1, 1), 'inverted-or-degenerate-tube'],
  ];
  for (const [name, mutate, reason] of cases) {
    const mesh = target(); mutate(mesh); const source = mesh.geometry, before = snapshot(source), matrix = mesh.matrixWorld.toArray();
    const report = bevelTube(THREE, mesh, { worldRadius: 0.002 }); assert.equal(report.changed, false, name); assert.equal(report.reason, reason, name);
    assert.equal(mesh.geometry, source, name); unchanged(source, before); assert.deepEqual(mesh.matrixWorld.toArray(), matrix);
  }
  for (const worldRadius of [undefined, 0, -1, NaN, Infinity]) {
    const mesh = target(), source = mesh.geometry;
    assert.equal(bevelTube(THREE, mesh, { worldRadius: worldRadius as any }).reason, 'invalid-world-radius'); assert.equal(mesh.geometry, source);
  }
  assert.equal(bevelTube(THREE, null, { worldRadius: 0.001 }).reason, 'not-mesh');
  const instance = new THREE.InstancedMesh(straight(), material(), 2);
  assert.equal(bevelTube(THREE, instance, { worldRadius: 0.001 }).reason, 'instanced-mesh');
  const skinned = new THREE.SkinnedMesh(straight(), material());
  assert.equal(bevelTube(THREE, skinned, { worldRadius: 0.001 }).reason, 'skinned-mesh');
});

function rocker() {
  const object = softRocking({ THREE, group: name => Object.assign(new THREE.Group(), { name }),
    std: (color, options) => new THREE.MeshStandardMaterial({ color, ...options }), colors: { wood: 0x8b6242, fabric: 0xdddddd } }, {}, 0xdddddd);
  const geometry = object.children[0].geometry;
  return { geometry, descriptors: geometry.userData.surfacePrimitives.filter(d => d.kind === 'strut') };
}
function inspectRunners(g, matrix = new THREE.Matrix4()) {
  const p = g.attributes.position, n = g.attributes.normal, welded: any[] = [], ids: number[] = [], edges = new Map<string, number[]>();
  for (let i = 0; i < p.count; i++) {
    const v = vector(p, i); let id = welded.findIndex(w => w.distanceTo(v) < 1e-7);
    if (id < 0) { id = welded.length; welded.push(v); } ids.push(id); close(vector(n, i).length(), 1, 2e-6);
  }
  const parity = Math.sign(matrix.determinant()), normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix);
  for (let i = 0; i < g.index.count; i += 3) {
    const triangle = [0, 1, 2].map(c => g.index.getX(i + c));
    const [a, b, c] = triangle.map(id => point(g, id, matrix)), face = b.sub(a).cross(c.sub(a));
    assert.ok(face.length() > 1e-15, 'degenerate runner triangle');
    const average = triangle.reduce((sum, id) => sum.add(vector(n, id).applyMatrix3(normalMatrix).normalize()), new THREE.Vector3()).normalize();
    assert.ok(face.dot(average) * parity > 0, 'inverted runner triangle');
    for (let k = 0; k < 3; k++) {
      const u = ids[triangle[k]], v = ids[triangle[(k + 1) % 3]], key = `${Math.min(u, v)}:${Math.max(u, v)}`;
      const entry = edges.get(key) ?? [0, 0]; entry[0]++; entry[1] += u < v ? 1 : -1; edges.set(key, entry);
    }
  }
  for (const [edge, [uses, direction]] of edges) { assert.equal(uses, 2, `runner hole: ${edge}`); assert.equal(direction, 0, `runner winding: ${edge}`); }
  assert.equal(welded.length - edges.size + g.index.count / 3, g.userData.surfaceBevel.chains.length * 2);
  for (const a of Object.values(g.attributes) as any[]) { assert.equal(a.count, p.count); assert.ok(a.array.every(Number.isFinite)); }
}

test('actual rocker: consume all twenty source struts as two continuous closed sweeps, leaving other chair parts untouched', () => {
  const { geometry: source, descriptors } = rocker(), before = snapshot(source);
  assert.equal(descriptors.length, 20); assert.equal(descriptors.filter(d => !d.capped).length, 16);
  const result = bevelStrutChain(THREE, source, descriptors, new THREE.Matrix4(), { worldRadius: 0.003 });
  assert.equal(result.changed, true, result.reason); assert.equal(result.chains, 2);
  assert.equal(result.trianglesBefore, 288); assert.equal(result.trianglesAfter, 480); assert.equal(result.trianglesAdded, 192);
  assert.equal(result.geometry.attributes.position.count, 306);
  assert.deepEqual(result.consumedIndexRanges, descriptors.map(d => ({ indexStart: d.indexStart, indexCount: d.indexCount })));
  for (let i = 0; i < descriptors.length; i++) assert.equal(result.consumed[i], descriptors[i], 'merge uses source descriptor identities');
  assert.equal(result.report!.verifiedInsideChainBounds, true); assert.equal(result.report!.radiusWorldMin, result.radiusWorld);
  const taken = new Set(result.consumedIndexRanges.flatMap(r => Array.from({ length: r.indexCount }, (_, i) => r.indexStart + i)));
  assert.equal(taken.size, 864); assert.ok(!taken.has(432), 'post/seat index entries are not consumed');
  const g = result.geometry, tag = g.userData.surfaceBevel;
  assert.equal(tag.shape, 'strut-chain'); assert.equal(tag.containedInSource, undefined);
  assert.equal(tag.verifiedInsideChainBounds, true); assert.equal(tag.faces.length, 4, 'exactly two terminal caps per runner');
  assert.equal(tag.mapping.physicalAttribute, 'surfaceUv'); assert.equal(tag.mapping.grainAlong, 'v');
  assert.deepEqual(tag.physicalUvRanges, [{ vertexStart: 0, vertexCount: 306 }]);
  inspectRunners(g); unchanged(source, before);
  for (const chain of tag.chains) {
    assert.equal(chain.sourcePathCenters.length, 11); assert.equal(chain.mapping.radialSegments, 8);
    const sourceIds = descriptors.filter(d => Math.abs(source.attributes.position.getX(d.rings[0][0]) - chain.sourcePathCenters[0][0]) < 0.1).flatMap(d => d.rings.flat());
    const originalBox = new THREE.Box3().setFromPoints(sourceIds.map(id => point(source, id)));
    for (let i = chain.vertexStart; i < chain.vertexStart + chain.vertexCount; i++) {
      const p = point(g, i); assert.ok(p.y >= originalBox.min.y - 1e-6, 'no runner floor penetration');
      assert.ok(originalBox.clone().expandByScalar(1e-6).containsPoint(p), 'runner remains inside its source bounds');
      for (let c = 0; c < 3; c++) close(g.attributes.color.getComponent(i, c), 0.9, 1e-6);
    }
    // Every unchanged internal centre remains the mean of one shared ring;
    // no CatmullRom or smoothing operation is allowed to move the authored arc.
    for (let row = 1; row < 10; row++) {
      const center = Array.from({ length: 8 }, (_, j) => point(g, chain.vertexStart + row * 9 + j)).reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(1 / 8);
      assert.ok(center.distanceTo(new THREE.Vector3(...chain.sourcePathCenters[row])) < 1e-7);
      close(g.attributes.surfaceUv.getY(chain.vertexStart + row * 9), chain.mapping.ringCenterDistances[row], 1e-6);
      // Joined circumference vertices each share triangles from both segments.
      const id = chain.vertexStart + row * 9 + 2;
      assert.ok(Array.from(g.index.array).filter(i => i === id).length >= 4);
    }
  }
});

test('runner grouping handles unordered/reversed descriptors and either runner alone', () => {
  const { geometry, descriptors } = rocker();
  const shuffled = [...descriptors.slice(10).reverse(), ...descriptors.slice(0, 10).reverse()];
  const both = bevelStrutChain(THREE, geometry, shuffled, new THREE.Matrix4(), { worldRadius: 0.002 });
  assert.equal(both.changed, true, both.reason); assert.equal(both.chains, 2); inspectRunners(both.geometry);
  for (const part of [descriptors.slice(0, 10), descriptors.slice(10)]) {
    const result = bevelStrutChain(THREE, geometry, part, new THREE.Matrix4(), { worldRadius: 0.002 });
    assert.equal(result.changed, true, result.reason); assert.equal(result.chains, 1); assert.equal(result.consumedIndexRanges.length, 10); inspectRunners(result.geometry);
  }
});

test('runner parts respect affine/reflected world bounds, physical radii and bounded cache reuse', () => {
  const { geometry, descriptors } = rocker();
  const matrix = new THREE.Matrix4().makeRotationY(0.73).multiply(new THREE.Matrix4().makeShear(0.1, 0.08, 0, 0, 0, 0)).multiply(new THREE.Matrix4().makeScale(-1.2, 0.8, 1.5)); matrix.setPosition(3, -2, 1);
  const a = bevelStrutChain(THREE, geometry, descriptors, matrix, { worldRadius: 0.002 });
  assert.equal(a.changed, true, a.reason); close(a.radiusWorld!, 0.002); assert.ok(a.outwardExpansionMax! <= 1e-6); inspectRunners(a.geometry, matrix);
  const translated = matrix.clone().setPosition(-4, 3, -2), b = bevelStrutChain(THREE, geometry, descriptors, translated, { worldRadius: 0.002 });
  assert.equal(b.cacheHit, true); assert.equal(a.geometry, b.geometry);
  const copied = structuredClone(descriptors), cachedCopy = bevelStrutChain(THREE, geometry, copied, matrix, { worldRadius: 0.002 });
  assert.equal(cachedCopy.cacheHit, true);
  for (let i = 0; i < copied.length; i++) assert.equal(cachedCopy.consumed[i], copied[i], 'cache returns current caller identities');
  b.consumedIndexRanges[0].indexStart = -1;
  assert.equal(bevelStrutChain(THREE, geometry, descriptors, matrix, { worldRadius: 0.002 }).consumedIndexRanges[0].indexStart, 0);
  geometry.attributes.color.setXYZ(descriptors[0].rings[0][0], 0.87, 0.88, 0.89);
  const c = bevelStrutChain(THREE, geometry, descriptors, matrix, { worldRadius: 0.002 }); assert.equal(c.cacheHit, false); assert.notEqual(c.geometry, a.geometry);
});

test('runner colour and every UV channel are sampled from the source and cap UVs are planar', () => {
  const { geometry, descriptors } = rocker(), p = geometry.attributes.position;
  for (const [channel, name] of ['uv', 'uv0', 'uv2', 'uv7'].entries()) {
    const values: number[] = [];
    for (let i = 0; i < p.count; i++) values.push(p.getX(i) + p.getZ(i) * 2 + channel, p.getY(i) * 3 - p.getZ(i) - channel / 4);
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 2));
  }
  const result = bevelStrutChain(THREE, geometry, descriptors, new THREE.Matrix4(), { worldRadius: 0.002 }); assert.equal(result.changed, true, result.reason);
  const g = result.geometry; inspectRunners(g);
  for (const name of ['uv', 'uv0', 'uv2', 'uv7']) {
    assert.ok(g.attributes[name]); const uv = g.attributes[name];
    for (const chain of g.userData.surfaceBevel.chains) {
      for (let row = 1; row < 10; row++) {
        // The centre of an affine source field is retained by angular resampling.
        const actual = Array.from({ length: 8 }, (_, j) => uv.getX(chain.vertexStart + row * 9 + j)).reduce((a, b) => a + b, 0) / 8;
        const c = chain.sourcePathCenters[row]; close(actual, c[0] + c[2] * 2 + ['uv', 'uv0', 'uv2', 'uv7'].indexOf(name), 2e-6);
      }
      for (const cap of chain.faces) {
        const ids = [0, 1, 2].map(k => g.index.getX(cap.indexStart + k));
        const area = (uv.getX(ids[1]) - uv.getX(ids[0])) * (uv.getY(ids[2]) - uv.getY(ids[0])) - (uv.getY(ids[1]) - uv.getY(ids[0])) * (uv.getX(ids[2]) - uv.getX(ids[0]));
        assert.ok(Math.abs(area) > 1e-12);
      }
    }
  }
});

test('unsafe or incomplete runner chains return no consumed ranges and leave the source untouched', () => {
  const { geometry, descriptors } = rocker(), before = snapshot(geometry);
  for (const [list, reason] of [
    [descriptors.filter(d => !d.capped), 'chain-requires-terminal-struts'],
    [[...descriptors, descriptors[0]], 'overlapping-chain-ranges'],
    [[{ ...descriptors[0], rings: [[-1, 1, 2], [3, 4, 5]] }, ...descriptors.slice(1)], 'unverified-strut-ring'],
  ] as any[]) {
    const result = bevelStrutChain(THREE, geometry, list, new THREE.Matrix4(), { worldRadius: 0.002 });
    assert.equal(result.changed, false); assert.equal(result.reason, reason); assert.deepEqual(result.consumedIndexRanges, []); assert.equal(result.geometry, undefined); unchanged(geometry, before);
  }
  const singular = new THREE.Matrix4().makeScale(1, 0, 1);
  assert.equal(bevelStrutChain(THREE, geometry, descriptors, singular, { worldRadius: 0.002 }).reason, 'invalid-world-transform');
  assert.equal(bevelStrutChain(THREE, geometry, descriptors, new THREE.Matrix4(), { worldRadius: 0 }).reason, 'invalid-world-radius');
});
