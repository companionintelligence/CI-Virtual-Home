#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// @check-house node-test
// CPU only. Uses raw dress-kit TS and in-memory source fixtures; no build or GPU.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import * as K from '../assets/props/dress-kit.ts';
import { softkit, hangCurtains } from '../assets/props/softkit.ts';
import { bevelLathe } from '../assets/surface-bevel-lathe.ts';

const close = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b} (tolerance ${eps})`);
const identity = () => new THREE.Matrix4();
const context = () => ({ THREE, group: (name: string) => Object.assign(new THREE.Group(), { name }), std: () => new THREE.MeshStandardMaterial(), colors: {}, rng: () => .37 });
const component = (a, id) => Array.from({ length: a.itemSize }, (_, c) => a.getComponent(id, c));
const sideRows = d => d.mapping.rowSides ?? d.mapping.rows.map(row => Array.isArray(row) ? { lo: row.slice(0, d.mapping.segments + 1), hi: row.length === d.mapping.segments + 1 ? row : row.slice(d.mapping.segments + 1) } : row);
function fixture(g = K.cylinder(.05, .05, .1, 16), placement: K.Xf = {}, merged = false) {
  const k = new K.Kit();
  if (merged) k.add('ceramic', K.box(.1, .03, .07), { x: -.8 });
  k.add('ceramic', g, placement);
  if (merged) k.add('ceramic', K.box(.08, .03, .07), { x: .8 });
  const source = k.build(context(), 'Fixture').children[0].geometry, descriptor = source.userData.surfacePrimitives[merged ? 1 : 0];
  return { source, descriptor };
}
function snapshot(g) {
  return { json: JSON.stringify(g.toJSON()), attributes: { ...g.attributes }, index: g.index, box: g.boundingBox, sphere: g.boundingSphere, data: g.userData };
}
function unchanged(g, old) {
  assert.equal(JSON.stringify(g.toJSON()), old.json); assert.deepEqual(g.attributes, old.attributes);
  assert.equal(g.index, old.index); assert.equal(g.boundingBox, old.box); assert.equal(g.boundingSphere, old.sphere); assert.equal(g.userData, old.data);
}
function run(f, world = identity(), radius = .003) { return bevelLathe(THREE, f.source, f.descriptor, world, { worldRadius: radius }); }
function sourceTriangles(source, descriptor, matrix = identity()) {
  const triangles = [];
  for (let i = descriptor.indexStart; i < descriptor.indexStart + descriptor.indexCount; i += 3) {
    triangles.push(new THREE.Triangle(...[0, 1, 2].map(j => new THREE.Vector3().fromBufferAttribute(source.attributes.position, source.index.getX(i + j)).applyMatrix4(matrix))));
  }
  return triangles;
}
// Independent solid-angle test: different from the utility's ray parity.
function insideSolid(point, triangles, tolerance = 1.02e-6) {
  const nearest = new THREE.Vector3(); let angle = 0;
  for (const triangle of triangles) {
    if (triangle.closestPointToPoint(point, nearest).distanceTo(point) <= tolerance) return true;
    const [a, b, c] = [triangle.a, triangle.b, triangle.c].map(p => p.clone().sub(point));
    const la = a.length(), lb = b.length(), lc = c.length();
    angle += 2 * Math.atan2(a.dot(b.clone().cross(c)), la * lb * lc + a.dot(b) * lc + b.dot(c) * la + c.dot(a) * lb);
  }
  return Math.abs(angle) > Math.PI * 2;
}
function closed(g) {
  const positions = g.attributes.position, weld = new Map<string, number>(), ids: number[] = [], edges = new Map<string, number>();
  for (let i = 0; i < positions.count; i++) {
    const key = component(positions, i).map(v => Math.round(v / 1e-8)).join(',');
    if (!weld.has(key)) weld.set(key, weld.size); ids.push(weld.get(key)!);
  }
  for (let i = 0; i < g.index.count; i += 3) {
    const t = [0, 1, 2].map(j => ids[g.index.getX(i + j)]); assert.equal(new Set(t).size, 3, `collapsed welded triangle ${i / 3}`);
    for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3], key = a < b ? `${a},${b}` : `${b},${a}`; edges.set(key, (edges.get(key) ?? 0) + 1); }
  }
  for (const count of edges.values()) assert.equal(count, 2, 'hole or nonmanifold output edge');
}
function boundaryKeys(g, start = 0, count = g.index.count) {
  const edges = new Map<string, number>(), key = id => component(g.attributes.position, id).map(v => Math.round(v / 1e-8)).join(',');
  for (let i = start; i < start + count; i += 3) for (let k = 0; k < 3; k++) {
    const a = key(g.index.getX(i + k)), b = key(g.index.getX(i + (k + 1) % 3)), edge = a < b ? `${a}/${b}` : `${b}/${a}`;
    edges.set(edge, (edges.get(edge) ?? 0) + 1);
  }
  return [...edges].filter(([, n]) => n === 1).map(([key]) => key).sort();
}
function safety(result, f, world = identity(), { dense = false, checkNormals = true } = {}) {
  assert.equal(result.changed, true, JSON.stringify(result.report));
  const { geometry: g, report: r, tag } = result, p = g.attributes.position, n = g.attributes.normal;
  assert.equal(tag, g.userData.surfaceBevel); assert.equal(tag.shape, 'lathe-profile'); assert.equal(tag.segments, 2);
  assert.equal(result.consumed.length, 1); assert.equal(result.consumed[0], f.descriptor);
  assert.deepEqual(result.consumedIndexRanges, [{ indexStart: f.descriptor.indexStart, indexCount: f.descriptor.indexCount }]);
  assert.equal(r.containedInSource, true); assert.ok(r.sourceContainmentSamples > 0);
  assert.ok(r.outwardExpansionMax <= 1e-6); assert.ok(r.outwardBoundsExpansionMax <= 1e-6);
  assert.ok(r.radiusWorldMin > 0 && r.radiusWorldMin <= r.radiusWorldMax + 1e-12 && r.radiusWorldMax <= r.requestedRadiusWorld + 1e-12);
  assert.ok(Number.isFinite(r.inwardShrinkMax) && Number.isFinite(r.fitResidualMax));
  assert.equal(g.index.count / 3, r.trianglesAfter); assert.equal(r.trianglesAfter - r.trianglesBefore, r.trianglesAdded);
  assert.equal(r.trianglesAdded, r.cornersBeveled.length * 4 * f.descriptor.mapping.segments);
  assert.ok(p.count <= f.source.attributes.position.count + r.cornersBeveled.length * 4 * (f.descriptor.mapping.segments + 1));
  assert.ok(Number.isFinite(g.boundingSphere.radius));
  for (const a of Object.values<any>(g.attributes)) { assert.equal(a.count, p.count); assert.ok(Array.from(a.array).every(Number.isFinite)); }
  assert.ok(tag.textureCoordinates.attribute === 'surfaceUv');
  const triangleList = sourceTriangles(f.source, f.descriptor, world), normalMatrix = new THREE.Matrix3().getNormalMatrix(world), reflection = Math.sign(world.determinant());
  if (r.sourceWasOpen) {
    const rows = f.descriptor.mapping.rows, n = f.descriptor.mapping.segments, a = rows.at(-1), b = rows[0];
    for (let c = 0; c < n; c++) for (const ids of [[a[c], b[c], a[(c + 1) % n]], [a[(c + 1) % n], b[c], b[(c + 1) % n]]]) {
      triangleList.push(new THREE.Triangle(...ids.map(id => new THREE.Vector3().fromBufferAttribute(f.source.attributes.position, id).applyMatrix4(world))));
    }
    assert.equal(r.sourceSolidCertified, false); assert.equal(r.containmentBasis, 'source-straight-sideband-envelope');
    assert.deepEqual(boundaryKeys(g), boundaryKeys(f.source, f.descriptor.indexStart, f.descriptor.indexCount), 'source opening was capped or changed');
  }
  for (let i = 0; i < p.count; i++) {
    const original = tag.sourceVertexIds[i];
    if (original >= 0) for (const [name, a] of Object.entries<any>(f.source.attributes)) assert.deepEqual(component(g.attributes[name], i), component(a, original), `retained ${name} ${original}`);
    else { close(Math.hypot(...component(n, i)), 1, 2e-6); assert.ok(insideSolid(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(world), triangleList), `outside vertex ${i}`); }
  }
  for (let i = 0; i < g.index.count; i += 3) {
    const ids = [0, 1, 2].map(j => g.index.getX(i + j)), points = ids.map(id => new THREE.Vector3().fromBufferAttribute(p, id).applyMatrix4(world));
    const normal = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])); assert.ok(normal.length() > 1e-20, `degenerate triangle ${i / 3}`);
    if (checkNormals) {
      const shade = ids.reduce((v, id) => v.add(new THREE.Vector3().fromBufferAttribute(n, id).applyMatrix3(normalMatrix).normalize()), new THREE.Vector3());
      assert.ok(normal.normalize().dot(shade.normalize()) * reflection > .15, `inverted normal/winding ${i / 3}`);
    }
    if (ids.every(id => tag.sourceVertexIds[id] >= 0)) continue;
    const grid = dense ? 4 : 1;
    for (let a = 0; a <= grid; a++) for (let b = 0; b <= grid - a; b++) {
      const point = points[0].clone().multiplyScalar(a / grid).addScaledVector(points[1], b / grid).addScaledVector(points[2], (grid - a - b) / grid);
      assert.ok(insideSolid(point, triangleList), `triangle ${i / 3} fills exterior/hole`);
    }
    const center = points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).multiplyScalar(1 / 3);
    assert.ok(insideSolid(center, triangleList), `outside centroid ${i / 3}`);
  }
  if (!r.sourceWasOpen) closed(g);
}

test('rounds both cylinder caps with bounded geometry and no source mutation', () => {
  for (const segments of [6, 12, 16, 22, 32]) {
    const f = fixture(K.cylinder(.05, .05, .1, segments)), old = snapshot(f.source), saved = structuredClone(f.descriptor), world = identity(), matrix = world.toArray();
    const result = run(f, world); safety(result, f, world);
    assert.deepEqual(result.report.cornersBeveled, [1, 2]); assert.deepEqual(f.descriptor, saved); assert.deepEqual(world.toArray(), matrix); unchanged(f.source, old);
    assert.ok(result.report.inwardShrinkMax <= result.report.quantizationInsetWorld * 1.01 + 1e-8); close(result.report.radiusWorldMax, .003, 1e-12);
  }
});

test('a hollow vessel rounds both lip edges and foot, preserving its hole and concave floor', () => {
  const f = fixture(K.vessel([[.045, 0], [.05, .11]], { wall: .007, floor: .012, seg: 16 }));
  const result = run(f); safety(result, f, identity(), { dense: true });
  assert.deepEqual(result.report.cornersBeveled, [1, 2, 3]);
  const floorRow = f.descriptor.params.profile.length - 2, mappings = result.tag.latheRings.filter(row => row.profileRow === floorRow);
  assert.ok(mappings.length > 0 && mappings.every(row => row.kind === 'source'), 'concave floor corner was modified');
  const ray = new THREE.Ray(new THREE.Vector3(0, .2, 0), new THREE.Vector3(0, -1, 0));
  const hit = new THREE.Vector3(), ys: number[] = [];
  const g = result.geometry;
  for (let i = 0; i < g.index.count; i += 3) {
    const points = [0, 1, 2].map(j => new THREE.Vector3().fromBufferAttribute(g.attributes.position, g.index.getX(i + j)));
    if (ray.intersectTriangle(...points, false, hit)) ys.push(hit.y);
  }
  assert.ok(ys.length > 0); assert.ok(Math.max(...ys) <= .012001, 'the upper opening was filled');
});

test('a 1 mm wall clamps the bevel and leaves at least half the flat lip', () => {
  const profile: K.PP[] = [[0, 0], [.04, 0, 1], [.04, .1, 1], [.039, .1, 1], [.039, .006, 1], [0, .006]];
  const f = fixture(K.lathe(profile, 16)); f.descriptor.params.wall = .001;
  const result = run(f, identity(), .006); safety(result, f, identity(), { dense: true });
  for (const c of result.report.profileCorners) assert.ok(c.profileRadius <= .00025 + 1e-12);
  assert.ok(result.report.radiusWorldMax <= .000251);
  const outerEnd = result.tag.latheRings.find(r => r.profileRow === 2 && r.side === 'outgoing' && r.kind === 'fillet'), innerStart = result.tag.latheRings.find(r => r.profileRow === 3 && r.side === 'incoming' && r.kind === 'fillet');
  // Last outer and first inner tangent rings, not the duplicated middle rows.
  const rings = result.tag.latheRings.filter(r => r.kind === 'fillet');
  const outer = rings.filter(r => r.profileRow === 2).at(-1), inner = rings.find(r => r.profileRow === 3);
  assert.ok(outer && inner && outerEnd && innerStart); assert.ok(outer.profilePoint[0] - inner.profilePoint[0] >= .0005 - 1e-10);
});

test('unflagged and <=45 degree profile turns are retained, and bottles keep their body rows', () => {
  const profile: K.PP[] = [[0, 0], [.04, 0, 1], [.04, .07], [.03, .08, 1], [.02, .09, 1], [.02, .12, 1], [0, .12]];
  const f = fixture(K.lathe(profile, 16)), result = run(f); safety(result, f);
  assert.deepEqual(result.report.cornersBeveled, [1, 5]);
  for (const k of [0, 2, 3, 4, 6]) assert.ok(result.tag.latheRings.filter(row => row.profileRow === k).every(row => row.kind === 'source'));
});

test('ring seams stay closed and normals agree across the two fillet segments', () => {
  const f = fixture(K.vessel([[.04, 0], [.04, .08]], { seg: 22, wall: .008 })), result = run(f); safety(result, f);
  const g = result.geometry;
  for (const row of result.tag.latheRings) {
    const a = row.vertices[0], b = row.vertices.at(-1);
    component(g.attributes.position, a).forEach((v, j) => close(v, g.attributes.position.getComponent(b, j), 0));
    component(g.attributes.normal, a).forEach((v, j) => close(v, g.attributes.normal.getComponent(b, j), 0));
    close(g.attributes.surfaceUv.getY(a), g.attributes.surfaceUv.getY(b), 1e-7);
    assert.ok(g.attributes.surfaceUv.getX(b) > g.attributes.surfaceUv.getX(a));
  }
  const middles = result.tag.latheRings.filter(row => row.kind === 'fillet' && row.sourceT > 0 && row.sourceT < 1);
  for (const k of result.report.cornersBeveled) {
    const rows = middles.filter(row => row.profileRow === k), lo = rows[1], hi = rows[2];
    for (let c = 0; c < lo.vertices.length; c++) assert.deepEqual(component(g.attributes.normal, lo.vertices[c]), component(g.attributes.normal, hi.vertices[c]));
  }
});

function decorate(f, existingSurface = false) {
  const g = f.source, p = g.attributes.position, uv = new Float32Array(p.count * 2), uv1 = new Float32Array(p.count * 2), colors = new Uint8Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { uv.set([i / 17, -i / 31], i * 2); uv1.set([.8 - i / 23, .2 + i / 29], i * 2); colors.set([i % 251, (i * 7) % 251, (i * 11) % 251], i * 3); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2)); g.setAttribute('color', new THREE.BufferAttribute(colors, 3, true));
  if (existingSurface) g.setAttribute('surfaceUv', new THREE.BufferAttribute(uv1.slice(), 2));
  return f;
}

test('UV0/UV1, normalized colours and an existing physical UV field interpolate on the SAME source side', () => {
  const f = decorate(fixture(K.vessel([[.04, 0], [.04, .08]], { wall: .006, seg: 16 })), true), old = snapshot(f.source), result = run(f);
  // Normalized byte colours become decoded Float32 values without losing colour.
  assert.equal(result.changed, true, result.report.reason); unchanged(f.source, old);
  assert.equal(result.tag.textureCoordinates.generated, false); assert.equal(result.tag.textureCoordinates.uv0Preserved, true);
  const rows = sideRows(f.descriptor), g = result.geometry;
  for (const row of result.tag.latheRings) for (let c = 0; c < row.vertices.length; c++) {
    const out = row.vertices[c], original = result.tag.sourceVertexIds[out];
    if (row.kind === 'source') {
      assert.ok(original >= 0);
      for (const name of ['uv', 'uv1', 'color', 'surfaceUv']) component(g.attributes[name], out).forEach((v, j) => close(v, f.source.attributes[name].getComponent(original, j), 3e-8));
    } else for (const name of ['uv', 'uv1', 'color', 'surfaceUv']) {
      const a = rows[row.sourceProfileSegment].hi[c], b = rows[row.sourceProfileSegment + 1].lo[c], input = f.source.attributes[name];
      component(g.attributes[name], out).forEach((v, j) => close(v, input.getComponent(a, j) * (1 - row.sourceT) + input.getComponent(b, j) * row.sourceT, name === 'color' ? 3e-8 : 2e-6));
    }
  }
  // A hard authored cap/side seam is retained at the middle of the fillet.
  const corner = result.tag.latheRings.filter(row => row.profileRow === 2 && row.kind === 'fillet');
  assert.notDeepEqual(component(g.attributes.uv, corner[1].vertices[0]), component(g.attributes.uv, corner[2].vertices[0]));
  assert.deepEqual(component(g.attributes.position, corner[1].vertices[0]), component(g.attributes.position, corner[2].vertices[0]));
});

test('a selected part in a merged role returns only that part and retains material groups', () => {
  const f = fixture(K.cylinder(.04, .04, .1, 16), { x: .1, y: .02 }, true), old = snapshot(f.source);
  for (const region of f.descriptor.regions) f.source.addGroup(region.indexStart, region.indexCount, region.profileSegment + 2);
  // Groups outside this descriptor do not belong in the replacement.
  f.source.addGroup(0, f.descriptor.indexStart, 8);
  f.source.addGroup(f.descriptor.indexStart + f.descriptor.indexCount, f.source.index.count - f.descriptor.indexStart - f.descriptor.indexCount, 9);
  const saved = snapshot(f.source), result = run(f); safety(result, f); unchanged(f.source, saved);
  assert.ok(f.descriptor.indexStart > 0); assert.ok(result.geometry.boundingBox.min.x > .059 && result.geometry.boundingBox.max.x < .141);
  assert.deepEqual([...new Set(result.geometry.groups.map(g => g.materialIndex))].sort(), [2, 3, 4]);
  assert.equal(result.geometry.groups.reduce((s, g) => s + g.count, 0), result.geometry.index.count);
  assert.notEqual(saved.json, old.json);
});

test('full affine fitting handles rotated, reflected and nonuniform placements and parent shear', () => {
  const placements: K.Xf[] = [{ x: .31, y: .2, z: -.7, rx: .43, ry: -.7, rz: .2 }, { x: -.2, y: .4, s: [1.7, .65, .9], rx: .2, ry: .5 }, { s: [-1, 1.3, .8], rz: .4, ry: .8 }];
  const world = new THREE.Matrix4().set(1.2, .17, -.07, 2, .09, .9, .11, -.1, .03, -.08, 1.1, .4, 0, 0, 0, 1);
  for (const placement of placements) {
    const f = fixture(K.vessel([[.04, 0], [.045, .1]], { seg: 16, wall: .008 }), placement), result = run(f, world);
    // Kit.place preserves reflected source shading, which is intentionally not
    // rewritten here; volume, winding, seams and copied normals remain tested.
    safety(result, f, world, { checkNormals: !(Array.isArray(placement.s) && placement.s[0] < 0) });
    assert.equal(result.report.radiusApproximation, 'affine-profile-conservative');
    assert.ok(result.report.radiusWorldMin < result.report.radiusWorldMax * .9);
    assert.ok(result.report.radiusWorldMax <= .003 + 1e-12);
  }
});

test('external reflection preserves correct geometric normals and physical radius reporting', () => {
  const f = fixture(), world = new THREE.Matrix4().makeScale(-1.7, .8, 1.1), result = run(f, world); safety(result, f, world);
  assert.ok(result.report.radiusWorldMin < result.report.radiusWorldMax * .6);
  close(result.report.radiusWorldMax, .003, 1e-12);
});

test('mapping accepts legacy lo/hi rows, current rowSides, and flattened actual row IDs', () => {
  const f = fixture(), legacy = structuredClone(f.descriptor), flattened = structuredClone(f.descriptor), sides = sideRows(f.descriptor);
  legacy.mapping.rows = sides; delete legacy.mapping.rowSides;
  flattened.mapping.rows = sides.map(row => row.lo === row.hi || row.lo.every((v, i) => v === row.hi[i]) ? row.lo : row.lo.concat(row.hi)); delete flattened.mapping.rowSides;
  for (const descriptor of [legacy, f.descriptor, flattened]) safety(run({ source: f.source, descriptor }), { source: f.source, descriptor });
});

test('actual vertex IDs survive arbitrary reordering and duplicated cap poles', () => {
  const f = fixture(K.cylinder(.05, .05, .1, 16), { x: .13, y: .2 }, true), g = f.source, count = g.attributes.position.count;
  // A permutation with no contiguous profile rings, independent of vertex order.
  const remap = Array.from({ length: count }, (_, i) => count - i - 1);
  for (const [name, a] of Object.entries<any>(g.attributes)) {
    const array = new Float32Array(a.count * a.itemSize);
    for (let id = 0; id < count; id++) array.set(component(a, id), remap[id] * a.itemSize);
    g.setAttribute(name, new THREE.BufferAttribute(array, a.itemSize));
  }
  g.setIndex(Array.from(g.index.array, (id: number) => remap[id]));
  const rows = sideRows(f.descriptor).map(row => ({ lo: row.lo.map(id => remap[id]), hi: row.hi.map(id => remap[id]) }));
  f.descriptor.mapping.rowSides = rows;
  for (const k of [0, rows.length - 1]) {
    const poleIds = new Set(rows[k].lo.concat(rows[k].hi)), first = rows[k].lo[0];
    for (let i = f.descriptor.indexStart; i < f.descriptor.indexStart + f.descriptor.indexCount; i++) if (poleIds.has(g.index.getX(i))) g.index.setX(i, first);
    rows[k].lo.fill(first); rows[k].hi.fill(first);
  }
  safety(run(f), f);
});

test('a world-space radius is conservative under known scale and shear singular values', () => {
  const f = fixture(), shear = new THREE.Matrix4().set(1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), result = run(f, shear);
  safety(result, f, shear);
  // The 2-D unit shear has singular values phi and 1/phi. Kit's rounding
  // introduces <0.01% error; the radius must use phi, not column lengths.
  const phi = (1 + Math.sqrt(5)) / 2;
  close(result.report.worldScaleSingularValues[0], 1 / phi, 1e-4);
  close(result.report.worldScaleSingularValues[1], 1, 1e-4);
  close(result.report.worldScaleSingularValues[2], phi, 1e-4);
  assert.ok(result.report.profileCorners.every(c => c.profileRadius < .003 / 1.61));
  const doubled = run(f, new THREE.Matrix4().makeScale(2, 2, 2));
  safety(doubled, f, new THREE.Matrix4().makeScale(2, 2, 2));
  close(doubled.report.profileCorners[0].profileRadius, .0015, 1e-6);
});

test('acute convex tips clamp tangent length and concave shoulders remain intact', () => {
  const profile: K.PP[] = [[0, 0], [.06, 0, 1], [.03, .01, 1], [.03, .08, 1], [0, .08]];
  const f = fixture(K.lathe(profile, 16)), result = run(f, identity(), .1); safety(result, f, identity(), { dense: true });
  assert.deepEqual(result.report.cornersBeveled, [1, 3]);
  const tip = result.report.profileCorners.find(c => c.profileIndex === 1);
  assert.ok(tip.tangentDistance <= Math.hypot(.03, .01) / 4 + 1e-12);
  assert.ok(result.tag.latheRings.filter(row => row.profileRow === 2).every(row => row.kind === 'source'));
});

test('missing normals are generated without changing any source body positions', () => {
  const f = fixture(); f.source.deleteAttribute('normal');
  const result = run(f); safety(result, f);
});

test('singular transforms, deformed rings, open profiles and malformed provenance fail closed', () => {
  for (const mutate of [
    f => { f.descriptor.mapping.rowSides = [{ lo: [0], hi: [0] }]; },
    f => { f.descriptor.params.profile[1][0] = -1; },
    f => { f.descriptor.indexCount -= 3; },
    f => { f.descriptor.closed = false; },
    f => { f.source.attributes.position.setX(sideRows(f.descriptor)[1].lo[3], .2); },
    f => { f.source.attributes.position.setX(0, NaN); },
    f => { f.source.index.setX(f.descriptor.indexStart + 1, f.source.index.getX(f.descriptor.indexStart)); },
    f => { f.source.attributes.position.setUsage(THREE.DynamicDrawUsage); },
  ]) {
    const f = fixture(); mutate(f); const old = snapshot(f.source), saved = structuredClone(f.descriptor), result = run(f);
    assert.equal(result.changed, false); assert.equal(result.geometry, f.source); assert.deepEqual(result.consumed, []); assert.deepEqual(result.consumedIndexRanges, []); assert.ok(result.report.reason); unchanged(f.source, old); assert.deepEqual(f.descriptor, saved);
    assert.ok(Number.isFinite(result.report.outwardExpansionMax));
  }
  for (const world of [new THREE.Matrix4().makeScale(1, 0, 1), new THREE.Matrix4().makePerspective(-1, 1, 1, -1, .1, 10)]) {
    const result = run(fixture(), world); assert.equal(result.changed, false); assert.equal(result.report.reason, 'invalid-world-transform');
  }
  for (const radius of [0, -1, NaN, Infinity]) assert.equal(run(fixture(), identity(), radius).changed, false);
});

test('smooth authored profiles and concave-only hard turns remain untouched', () => {
  const f = fixture(K.lathe([[0, 0], [.04, 0], [.04, .1], [0, .1]], 16)), result = run(f);
  assert.equal(result.changed, false); assert.equal(result.report.reason, 'no-convex-sharp-lathe-corners');
});

// Load the ACTUAL current source builders, rebinding their dress-kit/tableware
// imports in memory. Generated JS can lag provenance work; this test must never
// run a build, write another file, or fabricate the production fixture metadata.
const dataModule = (code: string) => `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
async function sourceModule(name: string, imports: Record<string, string>) {
  const input = await readFile(new URL(`../assets/props/${name}.ts`, import.meta.url), 'utf8');
  let code = ts.transpileModule(input, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  for (const [from, to] of Object.entries(imports)) code = code.replaceAll(`'${from}'`, JSON.stringify(to)).replaceAll(`"${from}"`, JSON.stringify(to));
  return dataModule(code);
}
async function actualDressDefinitions() {
  const kitUrl = new URL('../assets/props/dress-kit.ts', import.meta.url).href;
  const facade = dataModule(`export * from ${JSON.stringify(kitUrl)}; export const captured=new Map(); export function registerDress(defs){for(const [k,v] of Object.entries(defs))captured.set(k,v);}`);
  const tableware = await sourceModule('tableware', { './dress-kit.js': facade });
  for (const name of ['dress-bed', 'dress-bath']) await import(await sourceModule(name, { './dress-kit.js': facade, './tableware.js': tableware }));
  return (await import(facade)).captured;
}

test('actual dresser/nightstand/vanity descriptors bevel vessel, candle and bottle lips', async () => {
  const definitions = await actualDressDefinitions(), seen = new Set<string>(); let parts = 0;
  for (const type of ['dresser-set', 'nightstand-set', 'vanity-set']) {
    const object = definitions.get(type).create({ variant: 0 }, context());
    for (const mesh of object.children) for (const descriptor of mesh.geometry.userData.surfacePrimitives) {
      if (descriptor.mapping?.type !== 'lathe-profile') continue;
      const f = { source: mesh.geometry, descriptor }, result = run(f, identity(), .0025);
      // The vanity's soft soap lump is deliberately unflagged, not a lip.
      if (!descriptor.params.profile.some(row => row[2])) { assert.equal(result.report.reason, 'no-convex-sharp-lathe-corners'); continue; }
      safety(result, f); seen.add(type); seen.add(descriptor.source); parts++;
      assert.ok(result.report.cornersBeveled.length > 0, `${type}/${descriptor.source}`);
    }
  }
  assert.deepEqual([...seen].sort(), ['cylinder', 'dresser-set', 'lathe', 'nightstand-set', 'vanity-set', 'vessel']);
  assert.ok(parts >= 9, `missing fixture pieces: ${parts}`);
});

test('softkit shade columns require actual shared-row curvature evidence, not a presumed hard flag', () => {
  const S = softkit(THREE), a = new S.Acc();
  S.lathe(a, [[.001, 0, .84], [.2, 0, .84], [.26, .05, .94], [.275, .17, 1], [.26, .29, 1], [.19, .355, 1], [.1, .377, 1], [.035, .382, .94], [.001, .367, .78]], 16);
  const source = a.geometry(), descriptor = source.userData.surfacePrimitives[0], old = snapshot(source), result = run({ source, descriptor });
  assert.equal(result.changed, false); assert.equal(result.report.reason, 'no-convex-sharp-lathe-corners');
  assert.equal(result.report.retainedCurvature, true); assert.equal(result.report.curvatureEvidence.sharedRowTopologyVerified, true);
  assert.equal(result.report.curvatureEvidence.certifiesRimBevels, false); assert.deepEqual(result.consumed, []); unchanged(source, old);
  const b = new S.Acc(); S.lathe(b, [[.001, 0, .8], [.3, 0, 1], [.3, .2, 1], [.001, .2, .8]], 16);
  const straight = b.geometry(), r = run({ source: straight, descriptor: straight.userData.surfacePrimitives[0] });
  assert.equal(r.changed, true); assert.notEqual(r.report.retainedCurvature, true, 'a smoothed cylinder was called geometrically rounded');
  assert.equal(r.report.hardCornerEvidence, 'verified-straight-row-geometry'); safety(r, { source: straight, descriptor: straight.userData.surfacePrimitives[0] });
});

test('actual beanbag, pouf, softRattan cushion, tufted ottoman and curtains retain their authored surfaces', async () => {
  const softkitUrl = new URL('../assets/props/softkit.ts', import.meta.url).href;
  const softseatUrl = await sourceModule('softseat', { './softkit.js': softkitUrl });
  const registry = dataModule('export const captured=new Map(); export function registerProps(defs){for(const [k,v] of Object.entries(defs))captured.set(k,v);}');
  await import(await sourceModule('seating', { './registry.js': registry, './softkit.js': softkitUrl, './softseat.js': softseatUrl }));
  const defs = (await import(registry)).captured, softseat = await import(softseatUrl);
  const ctx = { ...context(), colors: { wood: 0x765432, linen: 0xeeeedd, fabric: 0x776655, accent: 0x886644, fabric2: 0x889977, metal: 0x999999 }, hex: c => new THREE.Color(c).getHex(), mix: (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex() };
  let provedSoftProfiles = 0, roundedCushions = 0, straightCane = 0;
  const objects = [defs.get('bean-bag').create({}, ctx), defs.get('pouf').create({}, ctx), defs.get('ottoman').create({}, ctx), softseat.softRattan(ctx, {}, 0), hangCurtains(ctx, {})];
  for (const object of objects) object.traverse(mesh => {
    if (!mesh.isMesh) return;
    const source = mesh.geometry, old = snapshot(source);
    for (const descriptor of source.userData.surfacePrimitives) {
      const result = run({ source, descriptor });
      if (result.changed) { assert.equal(result.report.hardCornerEvidence, 'verified-straight-row-geometry'); safety(result, { source, descriptor }); }
      else assert.deepEqual(result.consumed, []);
      if (result.report.retainedCurvature) provedSoftProfiles++;
      if (descriptor.authoredRound) roundedCushions++;
      if (descriptor.mapping?.type === 'lathe-rows' && result.changed) straightCane++;
    }
    unchanged(source, old);
  });
  assert.equal(provedSoftProfiles, 2, 'beanbag and pouf need sampled geometric evidence');
  assert.ok(roundedCushions >= 3, 'rounded grids must remain available to the parent');
  assert.ok(straightCane >= 1, 'Rattan straight-sided seat drum needs its actual sharp turns beveled');
});

test('actual barrel plinth and Rattan drum retain open rims and tiny axial gaps', () => {
  const S = softkit(THREE);
  for (const profile of [ [[.001, 0, .7], [.33, 0, .8], [.35, .08, 1]], [[.001, .12, .8], [.34, .12, .88], [.34, .2, 1], [.001, .2, .94]] ]) {
    const a = new S.Acc(); S.lathe(a, profile, profile.length === 3 ? 28 : 24);
    const source = a.geometry(), descriptor = source.userData.surfacePrimitives[0], old = snapshot(source);
    const result = run({ source, descriptor }); safety(result, { source, descriptor }, identity(), { dense: true }); unchanged(source, old);
    assert.equal(result.report.sourceWasOpen, true); assert.equal(result.report.sourceBoundariesPreserved, true);
    assert.equal(result.report.sourceSolidCertified, false); assert.ok(result.report.analysisClosureTriangles > 0);
    assert.equal(boundaryKeys(result.geometry).length, descriptor.mapping.segments * 2);
  }
});

test('a long soft drum rounds its sharp bottom ONLY and never hides an unfit sharp join', () => {
  const S = softkit(THREE), profile = [[.001, .08, .8], [.37, .08, .85], [.37, .2, 1], [.37, .38, 1], [.34, .4, .95], [.001, .4, .9]];
  for (const bent of [false, true]) {
    const a = new S.Acc(); S.lathe(a, profile, 28, 0, 1, bent ? (x, y, z) => [x + .2 * y * y, y, z] : null);
    const source = a.geometry(), descriptor = source.userData.surfacePrimitives[0], result = run({ source, descriptor });
    if (bent) {
      assert.equal(result.changed, false); assert.equal(result.report.retainedCurvature, false);
      assert.ok(result.report.remainingSharpProfileRows.includes(1)); assert.equal(result.report.reason, 'soft-profile-sharp-joins-remain');
    } else {
      safety(result, { source, descriptor }); assert.deepEqual(result.report.cornersBeveled, [1]);
      assert.equal(result.report.curvatureEvidence.hasSampledSoftCurvature, true); assert.deepEqual(result.report.remainingSharpProfileRows, []);
      for (const k of [0, 2, 3, 4, 5]) assert.ok(result.tag.latheRings.filter(row => row.profileRow === k).every(row => row.kind === 'source'));
    }
  }
});
