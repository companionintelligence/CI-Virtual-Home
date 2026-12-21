#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// @check-house node-test
// No build, DOM, GPU or scene integration required.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { bevelMesh } from '../assets/surface-bevel.ts';

const FACES = [
  { a: 2, b: 1, fixed: 0, sign: 1 }, { a: 2, b: 1, fixed: 0, sign: -1 },
  { a: 0, b: 2, fixed: 1, sign: 1 }, { a: 0, b: 2, fixed: 1, sign: -1 },
  { a: 0, b: 1, fixed: 2, sign: 1 }, { a: 0, b: 1, fixed: 2, sign: -1 },
];
const box = (w = 1.2, h = 0.06, d = 0.8) => new THREE.BoxGeometry(w, h, d);
const material = () => new THREE.MeshStandardMaterial({ color: 0x765432 });
const mesh = (geometry = box(), paint: any = material()) => new THREE.Mesh(geometry, paint);
const close = (a: number, b: number, tolerance = 1e-6) => assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b}`);
const bounds = geometry => new THREE.Box3().setFromBufferAttribute(geometry.attributes.position);
const attributeData = a => ({
  array: Array.from(a.array ?? a.data.array),
  version: a.version ?? a.data?.version,
  normalized: a.normalized, usage: a.usage ?? a.data?.usage,
  itemSize: a.itemSize, count: a.count,
});
const snapshot = geometry => ({
  json: JSON.stringify(geometry.toJSON()),
  attributes: Object.values(geometry.attributes), index: geometry.index,
  data: Object.fromEntries(Object.entries(geometry.attributes).map(([name, a]) => [name, attributeData(a)])),
  indexData: geometry.index && attributeData(geometry.index),
  boundingBox: geometry.boundingBox, boundingSphere: geometry.boundingSphere,
  boundsData: geometry.boundingBox && { min: geometry.boundingBox.min.toArray(), max: geometry.boundingBox.max.toArray() },
  sphereData: geometry.boundingSphere && { center: geometry.boundingSphere.center.toArray(), radius: geometry.boundingSphere.radius },
});
function unchanged(geometry, before) {
  assert.equal(JSON.stringify(geometry.toJSON()), before.json, 'source data changed');
  assert.deepEqual(Object.values(geometry.attributes), before.attributes);
  assert.deepEqual(Object.fromEntries(Object.entries(geometry.attributes).map(([name, a]) => [name, attributeData(a)])), before.data);
  assert.deepEqual(geometry.index && attributeData(geometry.index), before.indexData);
  assert.equal(geometry.index, before.index);
  assert.equal(geometry.boundingBox, before.boundingBox, 'source bounds cache changed');
  assert.equal(geometry.boundingSphere, before.boundingSphere, 'source sphere cache changed');
  assert.deepEqual(geometry.boundingBox && { min: geometry.boundingBox.min.toArray(), max: geometry.boundingBox.max.toArray() }, before.boundsData);
  assert.deepEqual(geometry.boundingSphere && { center: geometry.boundingSphere.center.toArray(), radius: geometry.boundingSphere.radius }, before.sphereData);
}

function inspect(geometry, original, matrix = new THREE.Matrix4()) {
  const p = geometry.attributes.position, n = geometry.attributes.normal;
  assert.equal(p.count, 96); assert.equal(n.count, p.count);
  assert.equal(geometry.index.count / 3, 108);
  const before = bounds(original), after = bounds(geometry);
  for (const side of ['min', 'max']) for (let axis = 0; axis < 3; axis++) close(after[side].getComponent(axis), before[side].getComponent(axis), 1e-7);
  assert.ok(Number.isFinite(geometry.boundingSphere.radius));
  for (const a of Object.values(geometry.attributes) as any[]) assert.ok(a.array.every(Number.isFinite));
  let mixedNormals = 0;
  for (let i = 0; i < p.count; i++) {
    const values = [n.getX(i), n.getY(i), n.getZ(i)];
    close(Math.hypot(...values), 1, 1e-7);
    if (values.filter(v => Math.abs(v) > 1e-6).length > 1) mixedNormals++;
    assert.ok(after.containsPoint(new THREE.Vector3().fromBufferAttribute(p, i)));
  }
  assert.ok(mixedNormals > 0, 'edges have no rounded normals');
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix), parity = Math.sign(matrix.determinant());
  for (let i = 0; i < geometry.index.count; i += 3) {
    const ids = [0, 1, 2].map(c => geometry.index.getX(i + c));
    const [a, b, c] = ids.map(id => new THREE.Vector3().fromBufferAttribute(p, id).applyMatrix4(matrix));
    const cross = b.sub(a).cross(c.sub(a));
    assert.ok(cross.length() > 0, 'degenerate bevel triangle');
    const average = ids.reduce((sum, id) => sum.add(new THREE.Vector3().fromBufferAttribute(n, id).applyMatrix3(normalMatrix).normalize()), new THREE.Vector3()).normalize();
    assert.ok(cross.normalize().dot(average) * parity > 0.5, 'inverted bevel triangle');
  }
}

test('replaces only geometry, preserves shared source, mesh identity, materials, transforms and shadows', () => {
  const source = box().translate(0.19, 0.71, -0.31), paints = Array.from({ length: 6 }, material);
  source.name = 'authored tabletop'; source.userData = { owner: 'table' };
  const before = snapshot(source), target = mesh(source, paints), sibling = mesh(source, paints);
  const root = new THREE.Group(), child = mesh(box(0.02, 0.4, 0.02));
  target.position.set(2, 0.4, -3); target.rotation.set(0.1, 0.7, -0.2); target.scale.set(-1.3, 0.8, 2);
  target.castShadow = true; target.receiveShadow = true; target.visible = false;
  target.name = 'table'; target.userData = { eligible: true }; target.renderOrder = 7;
  root.add(target, sibling); target.add(child); root.updateMatrixWorld(true);
  const state = { uuid: target.uuid, position: target.position.toArray(), rotation: target.rotation.toArray(), quaternion: target.quaternion.toArray(),
    scale: target.scale.toArray(), matrix: target.matrix.toArray(), matrixWorld: target.matrixWorld.toArray(),
    userData: target.userData, children: [...target.children], childGeometry: child.geometry,
    paints: paints.map(paint => JSON.stringify(paint.toJSON())) };
  let disposed = 0;
  source.addEventListener('dispose', () => disposed++); paints.forEach(paint => paint.addEventListener('dispose', () => disposed++));
  const report = bevelMesh(THREE, target, { radius: 0.003 });
  assert.equal(report.changed, true); assert.equal(report.cacheHit, false); assert.equal(report.segments, 2);
  assert.equal(report.trianglesBefore, 12); assert.equal(report.trianglesAfter, 108); assert.equal(report.trianglesAdded, 96);
  close(report.radius, 0.003); close(report.boundsDelta!, 0, 1e-7);
  assert.ok(report.displacedVertices! > 0 && report.maxDisplacement! > 0);
  assert.deepEqual(report.uvChannels, ['uv']);
  assert.equal(root.children[0], target); assert.equal(root.children[1], sibling); assert.equal(target.parent, root);
  assert.equal(sibling.geometry, source); assert.notEqual(target.geometry, source);
  assert.equal(target.material, paints); assert.equal(sibling.material, paints);
  assert.deepEqual(paints.map(paint => JSON.stringify(paint.toJSON())), state.paints);
  assert.equal(target.uuid, state.uuid); assert.equal(target.userData, state.userData); assert.equal(target.name, 'table');
  assert.equal(target.castShadow, true); assert.equal(target.receiveShadow, true); assert.equal(target.visible, false); assert.equal(target.renderOrder, 7);
  for (const name of ['position', 'rotation', 'quaternion', 'scale', 'matrix', 'matrixWorld']) assert.deepEqual(target[name].toArray(), state[name]);
  assert.deepEqual(target.children, state.children); assert.equal(child.geometry, state.childGeometry);
  assert.equal(disposed, 0); unchanged(source, before); inspect(target.geometry, source);
  // An actual edge retreats; the broad planar face stays at its authored height.
  target.position.set(0, 0, 0); target.rotation.set(0, 0, 0); target.scale.set(1, 1, 1); target.visible = true; target.updateMatrixWorld(true);
  sibling.updateMatrixWorld(true);
  const b = bounds(source), center = b.getCenter(new THREE.Vector3());
  const probe = (origin, direction) => {
    const ray = new THREE.Raycaster(origin, direction);
    return ray.intersectObject(target, false)[0].distance - ray.intersectObject(sibling, false)[0].distance;
  };
  close(probe(new THREE.Vector3(center.x, b.max.y + 0.02, center.z), new THREE.Vector3(0, -1, 0)), 0, 1e-7);
  assert.ok(probe(new THREE.Vector3(b.max.x + 0.02, b.max.y + 0.02, center.z), new THREE.Vector3(-1, -1, 0).normalize()) > report.radius * 0.35);
});

test('preserves rotated, mirrored, scaled and sheared fields in every UV channel', () => {
  const source = box().translate(0.1, 0.7, -0.2), uv = source.attributes.uv;
  // Exact binary fractions make the intended affine fields unambiguous.
  for (const [channel, name] of ['uv', 'uv0', 'uv1', 'uv2', 'uv3', 'uv7'].entries()) {
    const values: number[] = [];
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = uv.getY(i), face = Math.floor(i / 4);
      values.push(face + channel / 8 - 2 * v + u / 4, -face / 2 + 3 * u + v / 2 + channel / 4);
    }
    source.setAttribute(name, new THREE.Float32BufferAttribute(values, 2));
  }
  const before = snapshot(source), target = mesh(source), b = bounds(source), size = b.getSize(new THREE.Vector3()).toArray();
  const report = bevelMesh(THREE, target, { radius: 0.002 });
  assert.equal(report.changed, true);
  assert.deepEqual(Object.keys(target.geometry.attributes).sort(), Object.keys(source.attributes).sort());
  const p = target.geometry.attributes.position;
  for (let f = 0; f < 6; f++) {
    const face = FACES[f], group = target.geometry.groups[f];
    const originalGroup = source.groups[f], ids = Array.from({ length: originalGroup.count }, (_, i) => source.index.getX(originalGroup.start + i));
    const origin = ids.find(i => Math.abs(source.attributes.position.getComponent(i, face.a) - b.min.getComponent(face.a)) < 1e-7 && Math.abs(source.attributes.position.getComponent(i, face.b) - b.min.getComponent(face.b)) < 1e-7)!;
    const alongA = ids.find(i => Math.abs(source.attributes.position.getComponent(i, face.a) - b.max.getComponent(face.a)) < 1e-7 && Math.abs(source.attributes.position.getComponent(i, face.b) - b.min.getComponent(face.b)) < 1e-7)!;
    const alongB = ids.find(i => Math.abs(source.attributes.position.getComponent(i, face.a) - b.min.getComponent(face.a)) < 1e-7 && Math.abs(source.attributes.position.getComponent(i, face.b) - b.max.getComponent(face.b)) < 1e-7)!;
    const samples = [face.a, face.b].map(axis => [0, report.radius / size[axis], 1 - report.radius / size[axis], 1]);
    assert.equal(group.start, f * 54); assert.equal(group.count, 54);
    for (const name of report.uvChannels!) {
      const input = source.attributes[name], output = target.geometry.attributes[name];
      assert.equal(output.count, p.count);
      for (let a = 0; a < 4; a++) for (let c = 0; c < 4; c++) for (let axis = 0; axis < 2; axis++) {
        const expected = input.getComponent(origin, axis) + samples[0][a] * (input.getComponent(alongA, axis) - input.getComponent(origin, axis)) + samples[1][c] * (input.getComponent(alongB, axis) - input.getComponent(origin, axis));
        close(output.getComponent(f * 16 + a * 4 + c, axis), expected, 2e-6);
      }
    }
  }
  unchanged(source, before);
});

test('recovers six-face BufferGeometry independently of face/group order and material slots', () => {
  for (const nonIndexed of [false, true]) {
    const original = box();
    // Use the other valid face diagonal before converting to triangle soup.
    for (let f = 0; f < 6; f++) original.index.array.set([0, 2, 3, 0, 3, 1].map(i => i + f * 4), f * 6);
    const source = new THREE.BufferGeometry().copy(nonIndexed ? original.toNonIndexed() : original);
    source.computeBoundingBox(); source.computeBoundingSphere();
    const originalGroups = source.groups.map(group => ({ ...group }));
    const order = [4, 0, 5, 2, 1, 3], slots = [3, 1, 3, 0, 2, 1];
    source.clearGroups();
    for (let i = 0; i < order.length; i++) source.addGroup(originalGroups[order[i]].start, 6, slots[i]);
    const paints = Array.from({ length: 4 }, material), target = mesh(source, paints), before = snapshot(source);
    assert.equal(source.type, 'BufferGeometry'); assert.equal(bevelMesh(THREE, target).changed, true);
    assert.equal(target.material, paints); assert.equal(target.geometry.groups.length, source.groups.length);
    for (let g = 0; g < 6; g++) {
      const group = target.geometry.groups[g], face = FACES[order[g]];
      assert.equal(group.materialIndex, slots[g]); assert.equal(group.start, g * 54); assert.equal(group.count, 54);
      const normal = target.geometry.attributes.normal;
      for (let i = g * 16; i < (g + 1) * 16; i++) assert.ok(normal.getComponent(i, face.fixed) * face.sign > 0);
    }
    unchanged(source, before); inspect(target.geometry, source);
  }
});

test('keeps zero, one or several authored groups and supports boxes without UVs/normals', () => {
  for (const groups of [0, 1, 2]) {
    const source = new THREE.BufferGeometry().copy(box()); source.clearGroups();
    if (groups === 1) source.addGroup(0, 36, 2);
    if (groups === 2) { source.addGroup(0, 18, 2); source.addGroup(18, 18, 0); }
    source.deleteAttribute('uv'); source.deleteAttribute('normal');
    const target = mesh(source), before = snapshot(source), report = bevelMesh(THREE, target);
    assert.equal(report.changed, true); assert.deepEqual(report.uvChannels, []);
    assert.equal(target.geometry.attributes.uv, undefined); assert.equal(target.geometry.groups.length, groups);
    if (groups) assert.deepEqual(target.geometry.groups.map(g => g.materialIndex), source.groups.map(g => g.materialIndex));
    unchanged(source, before); inspect(target.geometry, source);
  }
});

test('transfers normalized and interleaved UV channels as their sampled values', () => {
  const source = box(), uv = source.attributes.uv;
  source.setAttribute('uv1', new THREE.Uint16BufferAttribute(Array.from(uv.array, (v: number) => v * 65535), 2, true));
  const data: number[] = [];
  for (let i = 0; i < uv.count; i++) data.push(-99, uv.getY(i), -uv.getX(i), 99);
  source.setAttribute('uv2', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Float32Array(data), 4), 2, 1));
  const target = mesh(source), report = bevelMesh(THREE, target);
  assert.equal(report.changed, true);
  const output = target.geometry.attributes;
  for (let i = 0; i < output.uv.count; i++) {
    close(output.uv1.getX(i), output.uv.getX(i)); close(output.uv1.getY(i), output.uv.getY(i));
    close(output.uv2.getX(i), output.uv.getY(i)); close(output.uv2.getY(i), -output.uv.getX(i));
  }
});

test('shares replacements by original geometry and effective radius, without re-beveling', () => {
  const source = box(), a = mesh(source), b = mesh(source, material()), c = mesh(source), d = mesh(box());
  const first = bevelMesh(THREE, a, { radius: 0.002 }), second = bevelMesh(THREE, b, { radius: 0.002 });
  assert.equal(first.cacheHit, false); assert.equal(second.cacheHit, true); assert.equal(a.geometry, b.geometry);
  assert.equal(bevelMesh(THREE, c, { radius: 0.003 }).cacheHit, false); assert.notEqual(c.geometry, a.geometry);
  assert.equal(bevelMesh(THREE, d, { radius: 0.002 }).cacheHit, false); assert.notEqual(d.geometry, a.geometry);
  const prior = a.geometry, repeat = bevelMesh(THREE, a, { radius: 0.003 });
  assert.equal(repeat.changed, false); assert.equal(repeat.reason, 'already-beveled'); assert.equal(repeat.trianglesAdded, 0); assert.equal(a.geometry, prior);
  const cappedA = mesh(source), cappedB = mesh(source);
  bevelMesh(THREE, cappedA, { radius: 0.004 });
  assert.equal(bevelMesh(THREE, cappedB, { radius: 1 }).cacheHit, true); assert.equal(cappedA.geometry, cappedB.geometry);
});

test('invalidates cached replacements when static source data or groups change', () => {
  const source = new THREE.BufferGeometry().copy(box()), first = mesh(source);
  bevelMesh(THREE, first);
  // Omit needsUpdate deliberately: CPU changes must still invalidate the cache.
  for (let i = 0; i < source.attributes.position.count; i++) source.attributes.position.setX(i, source.attributes.position.getX(i) + 0.125);
  const translated = mesh(source), report = bevelMesh(THREE, translated);
  assert.equal(report.changed, true); assert.equal(report.cacheHit, false); assert.notEqual(translated.geometry, first.geometry); inspect(translated.geometry, source);
  source.groups[0].materialIndex = 4;
  const regrouped = mesh(source); assert.equal(bevelMesh(THREE, regrouped).cacheHit, false); assert.equal(regrouped.geometry.groups[0].materialIndex, 4);
  source.attributes.uv.setX(0, 0.3);
  const nonAffine = mesh(source); assert.equal(bevelMesh(THREE, nonAffine).reason, 'non-affine-uv'); assert.equal(nonAffine.geometry, source);
});

test('uses dimension-based 1–3 mm defaults, a 4 mm cap, and safe sub-mm radii for tiny/thin parts', () => {
  for (const [thickness, expected] of [[0.1, 0.003], [0.025, 0.0015], [0.01, 0.001], [0.001, 0.00025], [0.00001, 0.0000025]]) {
    const source = box(0.4, thickness, 0.2), target = mesh(source), report = bevelMesh(THREE, target);
    assert.equal(report.changed, true); close(report.radius, expected, 1e-9); inspect(target.geometry, source);
  }
  for (const requested of [0.0002, 0.004, 0.2]) {
    const target = mesh(); close(bevelMesh(THREE, target, { radius: requested }).radius, Math.min(requested, 0.004));
  }
  const tiny = mesh(box(0.0002, 0.0003, 0.0001));
  const report = bevelMesh(THREE, tiny, { radius: 0.004 }); assert.equal(report.changed, true); close(report.radius, 0.000025, 1e-10);
});

// An isotropic sphere offset has eight inner corner centres. Recovering those
// centres from positions and normals catches elliptical bevels, incorrect normal
// matrices, and seams, without reimplementing the utility's construction.
function inspectFillet(geometry, radius: number, matrix = new THREE.Matrix4()) {
  const p = geometry.attributes.position, n = geometry.attributes.normal;
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix), centres: any[] = [], points: any[] = [], normals: any[] = [];
  for (let i = 0; i < p.count; i++) {
    const point = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(matrix);
    const normal = new THREE.Vector3().fromBufferAttribute(n, i).applyMatrix3(normalMatrix).normalize();
    const centre = point.clone().addScaledVector(normal, -radius);
    if (!centres.some(c => c.distanceTo(centre) < 2e-6)) centres.push(centre);
    points.push(point); normals.push(normal);
  }
  assert.equal(centres.length, 8, 'fillet is not a sphere offset of eight core corners');
  let seams = 0;
  for (let i = 0; i < p.count; i++) for (let j = i + 1; j < p.count; j++) {
    if (points[i].distanceTo(points[j]) > 1e-7) continue;
    seams++; assert.ok(normals[i].dot(normals[j]) > 1 - 1e-6, 'normal discontinuity across a face seam');
  }
  assert.ok(seams >= 48, 'bevel faces do not meet');
  return { points, normals, centres };
}

function inspectContained(geometry, source) {
  const p = geometry.attributes.position, input = source.attributes.position, index = source.index;
  const point = new THREE.Vector3();
  for (let i = 0; i < (index?.count ?? input.count); i += 3) {
    const ids = [0, 1, 2].map(k => index ? index.getX(i + k) : i + k);
    const points = ids.map(id => new THREE.Vector3().fromBufferAttribute(input, id));
    const plane = new THREE.Plane().setFromCoplanarPoints(...points);
    for (let j = 0; j < p.count; j++) assert.ok(plane.distanceToPoint(point.fromBufferAttribute(p, j)) <= 2e-7, 'bevel expanded outside a source face plane');
  }
}

test('affine fillets preserve source volume and bounds, or explicitly retain the source when those conflict', () => {
  const dimensions = [0.72, 0.545, 0.04], radius = 0.003;
  const transforms = [
    new THREE.Matrix4().makeRotationY(0.3), new THREE.Matrix4().makeRotationY(Math.PI / 4),
    new THREE.Matrix4().makeShear(0, 0, 0, -0.22, 0, 0),
    new THREE.Matrix4().makeShear(0, 0, 0.14, -0.12, 0, 0),
    new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.2, -0.3, 0.4)).multiply(new THREE.Matrix4().makeShear(0.08, 0, -0.1, 0.15, 0, 0)),
    new THREE.Matrix4().makeShear(0, 0, 0, 1e-6, 0, 0),
  ];
  let added = 0, conflicts = 0;
  for (const transform of transforms) for (const soup of [false, true]) {
    const original = box(...dimensions), p = original.attributes.position, uv = original.attributes.uv, uv7: number[] = [], uv3: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const f = Math.floor(i / 4), face = FACES[f];
      uv7.push(p.getComponent(i, face.a) / dimensions[face.a] + 0.5, p.getComponent(i, face.b) / dimensions[face.b] + 0.5);
      uv3.push(f + 4 * uv.getX(i) - 2 * uv.getY(i), -f + uv.getX(i) / 2 + 3 * uv.getY(i));
    }
    original.setAttribute('uv7', new THREE.Float32BufferAttribute(uv7, 2));
    original.setAttribute('uv3', new THREE.Float32BufferAttribute(uv3, 2));
    original.applyMatrix4(transform).translate(0.12, 0.64, -0.21);
    const source = soup ? original.toNonIndexed() : original, target = mesh(source), before = snapshot(source);
    const report = bevelMesh(THREE, target, { radius });
    if (!report.changed) {
      assert.equal(report.reason, 'affine-bounds-volume-conflict'); assert.equal(target.geometry, source); unchanged(source, before); conflicts++; continue;
    }
    added++;
    assert.equal(report.changed, true, JSON.stringify(report)); assert.equal(report.shape, 'affine-box');
    inspect(target.geometry, source); inspectFillet(target.geometry, radius); inspectContained(target.geometry, source); unchanged(source, before);
    assert.equal(target.geometry.userData.surfaceBevel.containedInSource, true);
    const output = target.geometry.attributes, normalMatrix = new THREE.Matrix3().getNormalMatrix(transform);
    for (let f = 0; f < 6; f++) {
      const projection = target.geometry.userData.surfaceBevel.faces[f], face = FACES[f];
      assert.equal(projection.vertexStart, f * 16); assert.equal(projection.indexStart, f * 54);
      const expectedNormal = new THREE.Vector3().setComponent(face.fixed, face.sign).applyMatrix3(normalMatrix).normalize();
      assert.ok(expectedNormal.dot(new THREE.Vector3(...projection.normal)) > 1 - 1e-6);
      // The four broad-face corners keep the authored plane slope.
      for (const offset of [5, 6, 9, 10]) assert.ok(expectedNormal.dot(new THREE.Vector3().fromBufferAttribute(output.normal, f * 16 + offset)) > 1 - 1e-6);
      for (let c = 0; c < 2; c++) {
        const axis = c === 0 ? face.a : face.b;
        const fraction = radius * new THREE.Vector3().setComponent(axis, 1).applyMatrix3(normalMatrix).length() / dimensions[axis];
        const levels = Array.from({ length: 16 }, (_, i) => output.uv7.getComponent(f * 16 + i, c)).sort((a, b) => a - b);
        for (let i = 0; i < 16; i++) close(levels[i], [0, fraction, 1 - fraction, 1][Math.floor(i / 4)], 2e-6);
      }
      for (let i = f * 16; i < (f + 1) * 16; i++) {
        close(output.uv3.getX(i), f + 4 * output.uv.getX(i) - 2 * output.uv.getY(i), 2e-6);
        close(output.uv3.getY(i), -f + output.uv.getX(i) / 2 + 3 * output.uv.getY(i), 2e-6);
      }
    }
  }
  assert.ok(added > 0, 'near-axis affine fillets should remain supported within the original tolerance');
  assert.equal(conflicts, 10, 'ordinary rotated/raked inputs must not be inflated just to retain their AABB');
});

test('worldRadius is isotropic in physical metres on nonuniformly scaled unit boxes, including reflection', () => {
  for (const scale of [[1.2, 0.06, 0.8], [0.035, 0.415, 0.035], [-1.2, 0.06, 0.8], [0.4, 0.001, 0.2]]) {
    const source = new THREE.BoxGeometry(), target = mesh(source), root = new THREE.Group();
    target.scale.fromArray(scale); target.rotation.set(0.1, 0.7, -0.2); target.position.set(2, 0.4, -3); root.add(target);
    root.updateMatrixWorld(true); source.computeBoundingBox();
    const before = snapshot(source), worldBefore = new THREE.Box3().setFromObject(target), transform = target.matrixWorld.clone();
    const state = JSON.stringify([target.position, target.quaternion, target.scale, target.matrix, target.matrixWorld, root.matrixWorld]);
    const report = bevelMesh(THREE, target, { worldRadius: 0.006 }), radius = Math.min(0.006, Math.min(...scale.map(Math.abs)) / 4);
    assert.equal(report.changed, true, JSON.stringify(report)); assert.equal(report.radiusSpace, 'world');
    close(report.radiusWorld!, radius, 1e-10); close(report.radius, radius, 1e-10);
    const tag = target.geometry.userData.surfaceBevel; close(tag.radiusWorld, radius, 1e-10); assert.equal(tag.shape, 'box');
    assert.equal(state, JSON.stringify([target.position, target.quaternion, target.scale, target.matrix, target.matrixWorld, root.matrixWorld]));
    inspect(target.geometry, source, transform); inspectFillet(target.geometry, radius, transform); inspectContained(target.geometry, source); unchanged(source, before);
    const worldAfter = new THREE.Box3().setFromObject(target);
    for (const side of ['min', 'max']) for (let axis = 0; axis < 3; axis++) close(worldBefore[side].getComponent(axis), worldAfter[side].getComponent(axis), 1e-7);
    // In the unrotated physical box, distance to the eroded box must be exactly
    // the requested radius, independent of which local dimension was scaled.
    const p = target.geometry.attributes.position, half = scale.map(v => Math.abs(v) / 2);
    for (let i = 0; i < p.count; i++) {
      const point = [p.getX(i) * scale[0], p.getY(i) * scale[1], p.getZ(i) * scale[2]];
      const delta = point.map((v, axis) => v - Math.max(-half[axis] + radius, Math.min(half[axis] - radius, v)));
      close(Math.hypot(...delta), radius, 6e-8);
    }
  }
});

test('world metric includes ancestor scale, rotations and shear without updating stale transform matrices', () => {
  for (const baked of [false, true]) {
    const source = new THREE.BoxGeometry(), root = new THREE.Group(), target = mesh(source);
    if (baked) source.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0, -0.22, 0, 0));
    root.scale.set(1.5, 0.7, -2.2); root.rotation.set(0.1, 0.7, -0.2);
    target.rotation.set(0.25, 0.4, 0.1); target.scale.set(1.2, baked ? 0.4 : 0.06, 0.8); root.add(target);
    // Keep matrix/matrixWorld stale deliberately. The utility must read the
    // authored transforms without changing them just to measure physical size.
    const state = JSON.stringify([target.position, target.quaternion, target.scale, target.matrix, target.matrixWorld, root.matrix, root.matrixWorld]);
    const before = snapshot(source), report = bevelMesh(THREE, target, { worldRadius: 0.004 });
    assert.equal(state, JSON.stringify([target.position, target.quaternion, target.scale, target.matrix, target.matrixWorld, root.matrix, root.matrixWorld]));
    unchanged(source, before);
    if (baked) { assert.equal(report.reason, 'affine-bounds-volume-conflict'); assert.equal(target.geometry, source); continue; }
    assert.equal(report.changed, true, JSON.stringify(report)); close(report.radiusWorld!, 0.004); root.updateMatrixWorld(true);
    inspect(target.geometry, source, target.matrixWorld); inspectFillet(target.geometry, 0.004, target.matrixWorld); inspectContained(target.geometry, source);
  }
});

test('world-radius cache includes the full metric and effective radius and ignores translation/world rotation', () => {
  const source = new THREE.BoxGeometry(), first = mesh(source), equivalent = mesh(source), reflected = mesh(source), other = mesh(source);
  first.scale.set(1.2, 0.06, 0.8); equivalent.scale.copy(first.scale); reflected.scale.set(-1.2, 0.06, 0.8); other.scale.set(1.2, 0.04, 0.8);
  equivalent.rotation.set(0.4, 0.2, -0.6); equivalent.position.set(4, 2, -1);
  assert.equal(bevelMesh(THREE, first, { worldRadius: 0.006 }).cacheHit, false);
  assert.equal(bevelMesh(THREE, equivalent, { worldRadius: 0.006 }).cacheHit, true); assert.equal(first.geometry, equivalent.geometry);
  assert.equal(bevelMesh(THREE, reflected, { worldRadius: 0.006 }).cacheHit, true); assert.equal(first.geometry, reflected.geometry);
  assert.equal(bevelMesh(THREE, other, { worldRadius: 0.006 }).cacheHit, false); assert.notEqual(first.geometry, other.geometry);
  const local = mesh(source); bevelMesh(THREE, local, { radius: 0.004 }); assert.notEqual(first.geometry, local.geometry);
  const cappedA = mesh(source), cappedB = mesh(source); cappedA.scale.set(1, 0.01, 1); cappedB.scale.copy(cappedA.scale);
  close(bevelMesh(THREE, cappedA, { worldRadius: 0.1 }).radiusWorld!, 0.0025);
  assert.equal(bevelMesh(THREE, cappedB, { worldRadius: 1 }).cacheHit, true); assert.equal(cappedA.geometry, cappedB.geometry);
  const sheared = [0.2, -0.2].map(value => {
    const target = mesh(source); target.matrixAutoUpdate = false;
    target.matrix.makeShear(0, 0, value, 0, 0, 0); return target;
  });
  for (const target of sheared) {
    const report = bevelMesh(THREE, target, { worldRadius: 0.003 });
    assert.equal(report.changed, true, JSON.stringify(report)); assert.equal(report.cacheHit, false);
    inspectFillet(target.geometry, 0.003, target.matrix);
  }
  // These shears have identical decomposed column lengths, different off-diagonal metrics.
  assert.notEqual(sheared[0].geometry, sheared[1].geometry);
});

test('face metadata provides a stable projection axis where rounded shading normals switch axes', () => {
  const source = new THREE.BoxGeometry(), target = mesh(source); source.userData = { authored: { role: 'chair' } };
  target.scale.set(1.2, 0.03, 0.8); const before = snapshot(source);
  const report = bevelMesh(THREE, target, { worldRadius: 0.004 }); assert.equal(report.changed, true);
  const tag = target.geometry.userData.surfaceBevel, n = target.geometry.attributes.normal;
  assert.equal(tag.version, 1); assert.equal(tag.trianglesBefore, 12); assert.equal(tag.trianglesAfter, 108);
  assert.deepEqual(target.geometry.clone().userData.surfaceBevel, tag, 'tag must survive physical-UV geometry cloning');
  assert.deepEqual(target.geometry.userData.authored, source.userData.authored); unchanged(source, before);
  let unstable = 0;
  for (let f = 0; f < 6; f++) {
    const face = tag.faces[f]; assert.equal(face.axis, FACES[f].fixed); assert.equal(face.sign, FACES[f].sign);
    assert.equal(face.vertexCount, 16); assert.equal(face.indexCount, 54);
    close(Math.hypot(...face.normal), 1);
    for (let i = face.vertexStart; i < face.vertexStart + face.vertexCount; i++) {
      const values = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
      const dominant = values.indexOf(Math.max(...values)); if (dominant !== face.axis) unstable++;
    }
  }
  assert.ok(unstable > 0, 'fixture must expose the rounded-normal projection-axis bug');
  const repeat = bevelMesh(THREE, target); assert.equal(repeat.reason, 'already-beveled'); close(repeat.radiusWorld!, 0.004);
});

test('real chairs keep affine backs inside their source volume and still bevel supported frame parts', async t => {
  const [{ createBuildContext }, { createMaterialKit }, { PROPS }, { setBakedMode }] = await Promise.all([
    import('../assets/build-context.js'), import('../assets/materials.js'), import('../assets/props/index.js'), import('../assets/props/model-kit.js'),
  ]);
  const ctx = createBuildContext({ THREE } as any), kit = createMaterialKit({ THREE, palette: {}, seed: 'bevel-coverage' } as any), coverage: any[] = [];
  try {
    setBakedMode('0');
    for (const [type, expected] of [['lounge-chair', 2], ['gaming-chair', 6], ['office-chair', 2]] as const) {
      const root = PROPS.get(type).create({ type, at: [0, 0] }, { ...ctx, colors: kit.colors, rng: kit.itemRng(type) });
      root.updateMatrixWorld(true); let affineSkipped = 0, added = 0, retained = 0;
      root.traverse((target: any) => {
        if (!target.isMesh) return;
        const source = target.geometry, before = snapshot(source), report = bevelMesh(THREE, target, { worldRadius: 0.004 });
        unchanged(source, before);
        if (!report.changed) { retained++; if (report.reason === 'affine-bounds-volume-conflict') affineSkipped++; assert.equal(target.geometry, source); assert.ok(report.reason); return; }
        added++; inspect(target.geometry, source, target.matrixWorld); inspectFillet(target.geometry, report.radiusWorld!, target.matrixWorld); inspectContained(target.geometry, source);
      });
      assert.equal(affineSkipped, expected, type); assert.ok(retained > expected, 'curved supports should remain authored'); assert.ok(added > 0);
      coverage.push({ type, added, affineBoundsConflicts: affineSkipped, retainedUnsupported: retained });
    }
  } finally { setBakedMode(null); }
  t.diagnostic(JSON.stringify(coverage));
});

function skipped(target, reason?: string, options = {}) {
  const source = target.geometry, paint = target.material, before = snapshot(source), report = bevelMesh(THREE, target, options);
  assert.equal(report.changed, false); assert.equal(report.trianglesAdded, 0); assert.equal(report.trianglesAfter, report.trianglesBefore);
  if (reason) assert.equal(report.reason, reason); else assert.ok(report.reason);
  assert.equal(target.geometry, source); assert.equal(target.material, paint); unchanged(source, before);
}

test('skips instanced, batched, skinned, morph and dynamic geometry, even after a cache hit', () => {
  const source = box(); bevelMesh(THREE, mesh(source));
  skipped(new THREE.InstancedMesh(source, material(), 3), 'instanced-mesh');
  skipped(new THREE.SkinnedMesh(source, material()), 'skinned-mesh');
  const batched = mesh(source); batched.isBatchedMesh = true; skipped(batched, 'instanced-mesh');
  const instancedGeometry = new THREE.InstancedBufferGeometry().copy(source); skipped(mesh(instancedGeometry));
  const morph = box(); morph.morphAttributes.position = [morph.attributes.position.clone()]; skipped(mesh(morph), 'morph-targets');
  source.attributes.position.setUsage(THREE.DynamicDrawUsage); skipped(mesh(source), 'dynamic-geometry');
  source.attributes.position.setUsage(THREE.StaticDrawUsage); source.index.setUsage(THREE.StreamDrawUsage); skipped(mesh(source), 'dynamic-geometry');
  const interleaved = box();
  interleaved.setAttribute('uv', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(interleaved.attributes.uv.array.slice(), 2).setUsage(THREE.DynamicDrawUsage), 2, 0));
  skipped(mesh(interleaved), 'dynamic-geometry');
});

test('retains curved, already rounded, non-affine, incomplete and falsely labeled boxes', () => {
  for (const geometry of [new THREE.SphereGeometry(0.3, 8, 4), new THREE.CylinderGeometry(0.2, 0.2, 1, 6), new THREE.PlaneGeometry(), new THREE.BoxGeometry(1, 1, 1, 2, 2, 2)]) skipped(mesh(geometry));
  const deformed = box(); deformed.attributes.position.setX(0, 0.3); skipped(mesh(deformed));
  const normals = box(); normals.attributes.normal.setXYZ(0, 0.7, 0.7, 0); skipped(mesh(normals), 'non-planar-normals');
  const rounded = mesh(); bevelMesh(THREE, rounded);
  const cloned = rounded.geometry.clone(); cloned.type = 'BoxGeometry'; skipped(mesh(cloned), 'unsupported-topology');
  const duplicate = box();
  duplicate.index.array.set(duplicate.index.array.slice(0, 3), 3); skipped(mesh(duplicate));
  const overlapping = box();
  // Four corners but two triangles sharing a boundary edge, not a diagonal.
  overlapping.index.array.set([0, 2, 1, 0, 3, 1], 0); skipped(mesh(overlapping), 'overlapping-face');
  const inverted = box(); [inverted.index.array[0], inverted.index.array[1]] = [inverted.index.array[1], inverted.index.array[0]]; skipped(mesh(inverted), 'inverted-face');
  const flat = box(1, 0, 1); skipped(mesh(flat), 'degenerate-box');
});

test('rejects non-affine UVs in any channel and unsupported vertex attributes', () => {
  for (const name of ['uv', 'uv1', 'uv7']) {
    const source = box(); source.setAttribute(name, source.attributes.uv.clone()); source.attributes[name].setX(0, 0.27);
    skipped(mesh(source), 'non-affine-uv');
  }
  const offset = box();
  for (let i = 0; i < offset.attributes.uv.count; i++) offset.attributes.uv.setX(i, offset.attributes.uv.getX(i) + 1e6);
  offset.attributes.uv.setX(0, offset.attributes.uv.getX(0) + 0.25);
  skipped(mesh(offset), 'non-affine-uv');
  for (const name of ['color', 'tangent', 'skinWeight', 'skinIndex']) {
    const source = box(); source.setAttribute(name, new THREE.Float32BufferAttribute(new Float32Array(source.attributes.position.count * 3), 3));
    skipped(mesh(source), 'unsupported-attributes');
  }
});

test('skips partial/ambiguous groups, partial draw ranges, invalid indices and non-finite inputs', () => {
  const partial = box(); partial.setDrawRange(3, 33); skipped(mesh(partial), 'partial-draw-range');
  const overlap = box(); overlap.addGroup(0, 6, 0); skipped(mesh(overlap), 'overlapping-groups');
  const hole = box(); hole.groups.pop(); skipped(mesh(hole), 'incomplete-groups');
  const split = box(); split.clearGroups(); split.addGroup(0, 3, 0); split.addGroup(3, 33, 1); skipped(mesh(split), 'split-face-groups');
  const badIndex = box(); badIndex.index.setX(0, 999); skipped(mesh(badIndex), 'invalid-index');
  const badPosition = box(); badPosition.attributes.position.setX(0, Infinity); skipped(mesh(badPosition), 'non-finite-geometry');
  const badUV = box(); badUV.attributes.uv.setX(0, NaN); skipped(mesh(badUV), 'non-affine-uv');
  // A valid source whose requested bevel cannot survive Float32 quantization.
  skipped(mesh(box().translate(1e6, 0, 0)), 'precision-limit');
  assert.equal(bevelMesh(THREE, new THREE.Group()).reason, 'not-mesh');
  assert.equal(bevelMesh(THREE, null).changed, false);
  for (const radius of [0, -1, NaN, Infinity]) {
    const target = mesh(), source = target.geometry;
    assert.equal(bevelMesh(THREE, target, { radius }).reason, 'invalid-radius'); assert.equal(target.geometry, source);
  }
  const unrepresentable = mesh(), source = unrepresentable.geometry;
  assert.equal(bevelMesh(THREE, unrepresentable, { radius: Number.MIN_VALUE }).reason, 'precision-limit');
  assert.equal(unrepresentable.geometry, source);
});

test('world radii reject invalid/ambiguous options, singular transforms and corners beyond the segment budget', () => {
  for (const worldRadius of [0, -1, NaN, Infinity]) skipped(mesh(), 'invalid-world-radius', { worldRadius });
  skipped(mesh(), 'ambiguous-radius', { radius: 0.003, worldRadius: 0.004 });
  skipped(mesh(), 'precision-limit', { worldRadius: Number.MIN_VALUE });
  for (const scale of [0, NaN, Infinity]) {
    const target = mesh(); target.scale.y = scale; skipped(target, 'invalid-world-transform', { worldRadius: 0.004 });
  }
  const projective = mesh(); projective.matrixAutoUpdate = false; projective.matrix.elements[3] = 0.1;
  skipped(projective, 'invalid-world-transform', { worldRadius: 0.004 });
  const acute = mesh(new THREE.BoxGeometry().applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0, -0.22, 0, 0))), root = new THREE.Group();
  root.scale.set(1.5, 0.7, -2.2); root.rotation.set(0.1, 0.7, -0.2);
  acute.rotation.set(0.25, 0.4, 0.1); acute.scale.set(1.2, 0.06, 0.8); root.add(acute);
  skipped(acute, 'affine-bounds-volume-conflict', { worldRadius: 0.004 });
  skipped(mesh(new THREE.SphereGeometry()), 'authored-curved-geometry', { worldRadius: 0.004 });
  skipped(mesh(new THREE.CylinderGeometry()), 'unsupported-cylinder-rims', { worldRadius: 0.004 });
  for (const multiplier of [1e-50, 1e50]) {
    const source = new THREE.BoxGeometry();
    source.setAttribute('position', new THREE.BufferAttribute(Float64Array.from(source.attributes.position.array, (v: number) => v * multiplier), 3));
    skipped(mesh(source), 'precision-limit');
  }
});

test('honors manual world matrices and bounds world-metric cache growth without disposing live replacements', () => {
  const source = new THREE.BoxGeometry(), root = new THREE.Group(), target = mesh(source);
  root.matrixWorldAutoUpdate = false; root.matrixWorld.makeScale(1.2, 0.06, 0.8); root.add(target);
  const rootBefore = root.matrixWorld.toArray(), report = bevelMesh(THREE, target, { worldRadius: 0.006 });
  assert.equal(report.changed, true); close(report.radiusWorld!, 0.006);
  assert.deepEqual(root.matrixWorld.toArray(), rootBefore); inspectFillet(target.geometry, 0.006, root.matrixWorld);
  let disposed = 0; target.geometry.addEventListener('dispose', () => disposed++);
  for (let i = 0; i < 17; i++) {
    const other = mesh(source); other.scale.set(1.5 + i / 10, 0.06, 0.8);
    assert.equal(bevelMesh(THREE, other, { worldRadius: 0.006 }).changed, true);
  }
  const again = mesh(source); again.scale.set(1.2, 0.06, 0.8);
  assert.equal(bevelMesh(THREE, again, { worldRadius: 0.006 }).cacheHit, false, 'oldest world metric should have been evicted');
  assert.equal(disposed, 0); inspectFillet(target.geometry, 0.006, root.matrixWorld);
});

let featuredUnderTest;
async function featuredSources() {
  if (!featuredUnderTest) {
    // Exercise both edited TS sources without rebuilding browser .js assets.
    const { register } = await import('node:module');
    register('data:text/javascript,' + encodeURIComponent('export async function resolve(s,c,n){if(s==="./surface-bevel.js"&&c.parentURL?.endsWith("/assets/featured-surfaces.ts"))return n(new URL("./surface-bevel.ts",c.parentURL).href,c);return n(s,c);}'));
    featuredUnderTest = await import('../assets/featured-surfaces.ts');
  }
  return featuredUnderTest;
}
function coverageFixture() {
  const scene = new THREE.Scene(), root = new THREE.Group();
  root.name = 'Coverage writing desk'; root.userData = { role: 'item', itemType: 'writing-desk', generated: true }; scene.add(root);
  return { scene, root, renderer: { capabilities: { getMaxAnisotropy: () => 4 } } };
}
const coveragePaint = () => new THREE.MeshStandardMaterial({ color: 0x445566, roughness: 0.65 });
const enrichCoverage = (api, fixture, roots = [fixture.root]) => api.applyFeaturedSurfaces({ THREE, ...fixture, roots, id: 'aurora', search: '?surfaceResolution=128&materialReview' });
const coverageItems = (api, scene) => api.surfaceMaterials(scene).flatMap(row => row.items);

test('featured integration applies physical 2.5–6 mm policy to scaled furniture and records actual thin-part caps', async () => {
  const api = await featuredSources(), f = coverageFixture(), source = new THREE.BoxGeometry(), paint = coveragePaint();
  const scales = [[1.2, 0.06, 0.8], [0.4, 0.02, 0.3], [1.2, 0.2, 0.8], [0.4, 0.001, 0.2]], expected = [0.0054, 0.0025, 0.006, 0.00025];
  const targets = scales.map((scale, i) => { const m = mesh(source, paint); m.scale.fromArray(scale); m.position.x = i * 2; f.root.add(m); return m; });
  f.scene.updateMatrixWorld(true); const before = snapshot(source), report = enrichCoverage(api, f), items = coverageItems(api, f.scene);
  unchanged(source, before); assert.equal(report.beveledMeshes, 4); assert.equal(report.geometryCoverage.added, 4);
  assert.equal(report.geometryCoverage.total, 4); assert.equal(report.geometryCoverage.furniture.total, 4); assert.equal(report.geometryCoverage.structural.total, 0);
  assert.equal(report.geometryCoverage.radiusWorldCount, 4); close(report.geometryCoverage.radiusWorldMin, 0.00025, 1e-10); close(report.geometryCoverage.radiusWorldMax, 0.006, 1e-10);
  for (let i = 0; i < targets.length; i++) {
    const target = targets[i], item = items.find(item => item.mesh === target), g = target.geometry;
    assert.equal(item.geometryCoverage.bevel, 'added'); close(item.geometryCoverage.radiusWorld, expected[i], 1e-10);
    assert.equal(item.geometryCoverage.vertices, 96); assert.equal(item.geometryCoverage.triangles, 108);
    inspect(g, source, target.matrixWorld); inspectFillet(g, expected[i], target.matrixWorld); inspectContained(g, source);
    // Parent's face-projection path must remain stable across rounded corners.
    for (const face of g.userData.surfaceBevel.faces) for (let j = face.vertexStart; j < face.vertexStart + face.vertexCount; j++) {
      const p = g.attributes.position, uv = g.attributes.surfaceUv, s = scales[i];
      const u = face.axis === 1 ? p.getX(j) * s[0] : face.axis === 0 ? -p.getZ(j) * s[2] * face.sign : p.getX(j) * s[0] * face.sign;
      const v = face.axis === 1 ? -p.getZ(j) * s[2] : p.getY(j) * s[1];
      close(uv.getX(j), u, 1e-7); close(uv.getY(j), v, 1e-7);
    }
  }
});

test('featured coverage separates existing curves, bevels, sharp exclusions and unknown compounds once per mesh', async () => {
  const api = await featuredSources(), f = coverageFixture(), paint = coveragePaint(), fresh = mesh(box(), [paint, paint.clone()]);
  fresh.geometry.clearGroups(); fresh.geometry.addGroup(0, 18, 0); fresh.geometry.addGroup(18, 18, 1);
  const existing = mesh(box(), paint); assert.equal(bevelMesh(THREE, existing, { worldRadius: 0.004 }).changed, true);
  existing.geometry = existing.geometry.clone(); // Physical UV mapping also clones the tag.
  const sphere = mesh(new THREE.SphereGeometry(0.2, 8, 4), paint), cylinder = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), paint);
  const affine = mesh(box().applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0, -0.22, 0, 0)), paint), affineSource = affine.geometry;
  const glass = mesh(box(), new THREE.MeshPhysicalMaterial({ transparent: true, transmission: 0.8, opacity: 0.5 })), glassSource = glass.geometry;
  const soup = box().toNonIndexed(), second=soup.clone().translate(2,0,0), merged = new THREE.BufferGeometry(); merged.setAttribute('position', new THREE.Float32BufferAttribute([...soup.attributes.position.array, ...second.attributes.position.array], 3));
  const open=sphere.geometry.clone();open.setIndex(Array.from(open.index.array).slice(0,-3));const compound = mesh(merged, paint), unknown = mesh(new THREE.BufferGeometry().copy(open), paint);
  f.root.add(fresh, existing, sphere, cylinder, affine, glass, compound, unknown);
  const floorRoot = new THREE.Group(), floor = mesh(box(), paint); floorRoot.userData = { role: 'floor' }; floorRoot.add(floor); f.scene.add(floorRoot);
  const curvedBefore = snapshot(sphere.geometry), cylinderBefore = snapshot(cylinder.geometry), affineBefore = snapshot(affineSource);
  const report = enrichCoverage(api, f, [f.root, floorRoot]), items = coverageItems(api, f.scene), counts = report.geometryCoverage;
  for (const [key, value] of Object.entries({ added: 5, 'existing-rounded': 1, 'existing-beveled': 1, sharp: 1, unsupported: 1, total: 9, radiusWorldCount: 6 })) assert.equal(counts[key], value, key);
  assert.equal(counts.furniture.total, 8); assert.equal(counts.structural.total, 1); assert.equal(counts.structural.sharp, 1);
  assert.equal(report.bevelCandidates, 8); assert.equal(report.beveledMeshes, 5);
  assert.equal(report.furnitureFinish.remainingMeshes, 1);assert.equal(report.skipped['glass / transparency'], 1);
  const status = target => items.find(item => item.mesh === target).geometryCoverage;
  assert.equal(status(existing).bevel, 'existing-beveled'); close(status(existing).radiusWorld, 0.004, 1e-10);
  assert.equal(status(sphere).bevel, 'existing-rounded'); assert.equal(status(sphere).radiusWorld, null);
  assert.equal(status(cylinder).bevel, 'added'); assert.equal(cylinder.geometry.userData.surfaceBevel.shape, 'cylinder-rims');
  assert.equal(status(affine).bevel, 'added'); assert.equal(affine.geometry.userData.surfaceBevel.shape, 'compound');
  assert.equal(status(glass).bevel, 'added'); assert.notEqual(glass.geometry, glassSource);
  assert.equal(status(compound).bevel, 'added'); assert.equal(status(unknown).bevel, 'unsupported'); assert.equal(status(floor).reason, 'structural-surface');
  const sharedUses = items.filter(item => item.mesh === fresh); assert.equal(sharedUses.length, 2); assert.equal(sharedUses[0].geometryCoverage, sharedUses[1].geometryCoverage);
  for (const [target, before] of [[sphere, curvedBefore]] as any[]) {
    assert.deepEqual(Array.from(target.geometry.attributes.position.array), before.data.position.array);
    assert.deepEqual(Array.from(target.geometry.attributes.normal.array), before.data.normal.array);
  }
  unchanged(affineSource, affineBefore); inspectContained(affine.geometry, affineSource);
  for (const category of ['added', 'existing-rounded', 'existing-beveled', 'sharp', 'unsupported']) assert.equal(typeof report.coverage[category], 'string');
  // A later scale change keeps the existing geometry classification but must
  // not publish its old radius as a verified current world-space measurement.
  existing.scale.x = 2;
  const repeat = enrichCoverage(api, f, [f.root, floorRoot]), repeatedItems = coverageItems(api, f.scene);
  assert.equal(repeat.geometryCoverage.added, 0); assert.equal(repeat.geometryCoverage['existing-beveled'], 6);
  assert.equal(repeat.geometryCoverage.radiusWorldCount, 5);
  assert.equal(repeatedItems.find(item => item.mesh === existing).geometryCoverage.radiusWorld, null);
});
