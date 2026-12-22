#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// @check-house node-test
// CPU only. Resolve asset .js imports to current .ts sources so a concurrent
// parent build cannot make this suite exercise stale/generated JS.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import * as THREE from '../assets/vendor/three/three.module.min.js';

const assetsURL = new URL('../assets/', import.meta.url).href;
registerHooks({ resolve(specifier, context, next) {
  if (specifier.endsWith('.js') && (specifier.startsWith('.') || specifier.startsWith('file:'))) {
    const target = new URL(specifier, context.parentURL);
    if (target.href.startsWith(assetsURL) && !target.pathname.includes('/vendor/')) {
      target.pathname = target.pathname.slice(0, -3) + '.ts';
      if (fs.existsSync(target)) return next(target.href, context);
    }
  }
  return next(specifier, context);
} });
const { bevelCompound } = await import('../assets/surface-bevel-compound.ts');
const { bevelGridSweep } = await import('../assets/surface-bevel-sweep.ts');
const { PROPS } = await import('../assets/props/index.ts');
const { createBuildContext } = await import('../assets/build-context.ts');
const D = await import('../assets/props/dress-kit.ts');
const bc = createBuildContext({ THREE } as any);
const colors = { wood: 0x876543, wood2: 0x765432, fabric: 0x507060, fabric2: 0x756545,
  linen: 0xddddcc, metal: 0x777777, accent: 0x287777, cabinet: 0xcccbbb };
const context = () => ({ THREE, std: bc.std, box: bc.box, group: bc.group, mix: bc.mix, hex: bc.hex, colors, rng: () => 0.5 });
const prop = (type: string) => {
  assert.ok(PROPS.has(type), `missing actual registry prop ${type}`);
  const g = PROPS.get(type).create({ type, at: [0, 0], variant: 0 }, context()); g.updateMatrixWorld(true); return g;
};
const meshes = (g: any) => { const out: any[] = []; g.traverse((m: any) => { if (m.isMesh) out.push(m); }); return out; };
const role = (g: any, name: string) => { const m = meshes(g).find(m => m.name === name || m.userData.role === name); assert.ok(m, `missing ${name}`); return m; };
const triangles = (g: any) => (g.index?.count ?? g.attributes.position.count) / 3;
const material = () => new THREE.MeshStandardMaterial({ color: 0x876543, side: THREE.DoubleSide });
const meshOf = (g: any) => new THREE.Mesh(g, material());
const close = (a: number, b: number, eps = 1e-6, label = '') => assert.ok(Math.abs(a - b) <= eps, `${label}: ${a} != ${b} (tolerance ${eps})`);
const data = (a: any) => ({ bytes: Array.from(a.array), itemSize: a.itemSize, normalized: a.normalized, usage: a.usage, version: a.version });
function snapshot(g: any) {
  return { attributes: { ...g.attributes }, values: Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, data(a)])),
    index: g.index, indexValues: g.index && data(g.index), groups: structuredClone(g.groups), groupRef: g.groups,
    userData: JSON.stringify(g.userData), drawRange: { ...g.drawRange } };
}
function unchanged(g: any, s: any) {
  assert.deepEqual(Object.keys(g.attributes), Object.keys(s.attributes));
  for (const [name, a] of Object.entries(g.attributes)) {
    assert.equal(a, s.attributes[name], `${name} source attribute identity changed`);
    assert.deepEqual(data(a), s.values[name], `${name} source bytes/flags/version changed`);
  }
  assert.equal(g.index, s.index); assert.deepEqual(g.index && data(g.index), s.indexValues);
  assert.equal(g.groups, s.groupRef); assert.deepEqual(g.groups, s.groups);
  assert.equal(JSON.stringify(g.userData), s.userData); assert.deepEqual(g.drawRange, s.drawRange);
}
function worldBounds(g: any, world: any) {
  const b = new THREE.Box3(), v = new THREE.Vector3(), p = g.attributes.position;
  const ids = g.index ? g.index.array : Array.from({ length: p.count }, (_, i) => i);
  for (const id of ids) b.expandByPoint(v.fromBufferAttribute(p, id).applyMatrix4(world));
  return b;
}
function selectedGeometry(source: any, descriptors: any[]) {
  const selected = new THREE.BufferGeometry(); selected.setAttribute('position', source.attributes.position);
  selected.setIndex(descriptors.flatMap(d => Array.from(source.index.array).slice(d.indexStart, d.indexStart + d.indexCount)));
  return selected;
}
function envelope(before: any, after: any, world: any, inwardLimit: number) {
  const a = worldBounds(before, world), b = worldBounds(after, world);
  let outward = 0, inward = 0;
  for (const axis of ['x', 'y', 'z']) {
    outward = Math.max(outward, a.min[axis] - b.min[axis], b.max[axis] - a.max[axis]);
    inward = Math.max(inward, b.min[axis] - a.min[axis], a.max[axis] - b.max[axis]);
  }
  assert.ok(outward <= 1e-6, `world expansion ${outward}m`);
  assert.ok(inward <= inwardLimit + 1e-6, `world shrink ${inward}m exceeds declared cut ${inwardLimit}m`);
  return { outward, inward };
}
function insideConvexSource(before: any, after: any, world: any) {
  const source = before.attributes.position, output = after.attributes.position;
  const center = new THREE.Vector3();
  for (let i = 0; i < source.count; i++) center.add(new THREE.Vector3().fromBufferAttribute(source, i).applyMatrix4(world));
  center.divideScalar(source.count);
  for (let t = 0; t < before.index.count; t += 3) {
    const [a, b, c] = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(source, before.index.getX(t + k)).applyMatrix4(world));
    const n = b.sub(a).cross(c.sub(a)).normalize(); if (n.dot(center.clone().sub(a)) > 0) n.negate();
    for (let i = 0; i < output.count; i++) {
      const distance = n.dot(new THREE.Vector3().fromBufferAttribute(output, i).applyMatrix4(world).sub(a));
      assert.ok(distance <= 1e-6, `vertex ${i} expands outside source plane ${t / 3} by ${distance}m`);
    }
  }
}
function nearestCornerCut(before: any, after: any, world: any) {
  const source = before.attributes.position, output = after.attributes.position;
  const emitted = Array.from({ length: output.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(output, i).applyMatrix4(world));
  let cut = 0;
  for (let i = 0; i < source.count; i++) {
    const corner = new THREE.Vector3().fromBufferAttribute(source, i).applyMatrix4(world);
    cut = Math.max(cut, Math.min(...emitted.map(p => p.distanceTo(corner))));
  }
  return cut;
}
function validGeometry(g: any) {
  const p = g.attributes.position, n = g.attributes.normal;
  assert.ok(p && n && g.index); assert.equal(n.count, p.count);
  for (const [name, a] of Object.entries<any>(g.attributes)) {
    assert.equal(a.count, p.count, `${name} count does not match positions`);
    assert.ok(a.array.every(Number.isFinite), `${name} contains nonfinite values`);
  }
  for (const id of g.index.array) assert.ok(Number.isInteger(id) && id >= 0 && id < p.count);
  for (let i = 0; i < n.count; i++) close(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)), 1, 3e-4, `normal ${i}`);
  if (g.groups.length) {
    let cursor = 0;
    for (const group of g.groups) { assert.equal(group.start, cursor); assert.equal(group.count % 3, 0); cursor += group.count; }
    assert.equal(cursor, g.index.count, 'groups leave missing/overlapping triangles');
  }
}
function badWinding(g: any, world = new THREE.Matrix4()) {
  const p = g.attributes.position, n = g.attributes.normal, normalMatrix = new THREE.Matrix3().getNormalMatrix(world), parity = Math.sign(world.determinant());
  const result: Array<{ triangle: number; dot: number; degenerate: boolean }> = [];
  for (let t = 0; t < g.index.count; t += 3) {
    const ids = [0, 1, 2].map(k => g.index.getX(t + k));
    const [a, b, c] = ids.map(id => new THREE.Vector3().fromBufferAttribute(p, id).applyMatrix4(world));
    const geometric = b.sub(a).cross(c.sub(a)), degenerate = geometric.length() < 1e-13;
    const shading = ids.reduce((v, id) => v.add(new THREE.Vector3().fromBufferAttribute(n, id).applyMatrix3(normalMatrix).normalize()), new THREE.Vector3()).normalize();
    const dot = geometric.normalize().dot(shading) * parity;
    if (degenerate || dot < -1e-5) result.push({ triangle: t / 3, dot, degenerate });
  }
  return result;
}
function ray(g: any, origin: number[], direction: number[]) {
  const m = meshOf(g); m.updateMatrixWorld(true);
  return new THREE.Raycaster(new THREE.Vector3(...origin), new THREE.Vector3(...direction).normalize()).intersectObject(m, false);
}
function run(m: any, radius = 0.003) {
  m.updateMatrixWorld(true); const source = m.geometry, before = snapshot(source), world = m.matrixWorld.clone();
  const report: any = bevelCompound(THREE, m, { worldRadius: radius });
  unchanged(source, before);
  if (report.changed) {
    validGeometry(m.geometry);
    const physicalRadius = report.radiusWorld ?? report.radius, cut = report.inwardCutLimitWorld ?? physicalRadius;
    assert.ok(Number.isFinite(physicalRadius) && physicalRadius > 0 && physicalRadius <= radius + 1e-7, 'physical radius was inflated');
    assert.ok(Number.isFinite(cut) && cut >= 0 && cut <= physicalRadius * 2 + 1e-6, 'unbounded acute corner cut');
    const actual = envelope(source, m.geometry, world, cut);
    close(report.inwardShrinkMax, actual.inward, 1e-6); close(report.outwardExpansionMax, actual.outward, 1e-6);
  }
  else assert.equal(m.geometry, source, 'skipped input was replaced');
  return { source, geometry: m.geometry, report, world };
}

function uvFixture() {
  const pieces = [new THREE.BoxGeometry(0.4, 0.08, 0.3).translate(-0.35, 0.5, 0), new THREE.BoxGeometry(0.2, 0.12, 0.2).translate(0.3, 0.5, 0)];
  const attrs: Record<string, number[]> = { position: [], normal: [], uv: [], uv1: [], color: [] }, indices = [], groups = [], parts = [];
  let offset = 0;
  pieces.forEach((g: any, part: number) => {
    const indexStart = indices.length;
    for (let i = 0; i < g.attributes.position.count; i++) {
      for (const name of ['position', 'normal']) attrs[name].push(g.attributes[name].getX(i), g.attributes[name].getY(i), g.attributes[name].getZ(i));
      const u = g.attributes.uv.getX(i), v = g.attributes.uv.getY(i);
      attrs.uv.push(u, v); attrs.uv1.push(0.1 + 2 * u, 0.3 + 3 * v); attrs.color.push(0.2 + 0.4 * u, 0.1 + 0.5 * v, 0.6);
    }
    for (const id of g.index.array) indices.push(id + offset);
    for (const group of g.groups) groups.push({ ...group, start: group.start + indexStart, materialIndex: group.materialIndex + part * 6 });
    parts.push({ version: 1, source: 'test-box', kind: 'box', indexStart, indexCount: g.index.count, authoredRound: false, closed: true });
    offset += g.attributes.position.count;
  });
  const g = new THREE.BufferGeometry();
  for (const [name, values] of Object.entries(attrs)) g.setAttribute(name, new THREE.Float32BufferAttribute(values, ['uv', 'uv1'].includes(name) ? 2 : 3));
  g.setIndex(indices); for (const group of groups) g.addGroup(group.start, group.count, group.materialIndex);
  g.userData.surfacePrimitives = parts;
  return new THREE.Mesh(g, Array.from({ length: 12 }, material));
}

test('real mission chair bevels 22 separate frame pieces, retains source data, and keeps side/back slat gaps open', () => {
  const frame = role(prop('mission-armchair'), 'frame'), source = frame.geometry;
  const probes: [number[], number[]][] = [[[1, 0.5, 0.1], [-1, 0, 0]], [[-0.18, 0.72, 1], [0, 0, -1]]];
  for (const [o, d] of probes) assert.equal(ray(source, o, d).length, 0, 'probe must start in an authored opening');
  const result = run(frame);
  assert.equal(result.report.changed, true, JSON.stringify(result.report));
  assert.equal(result.report.beveledParts, 22); assert.equal(result.report.remainingParts, 0);
  for (const [o, d] of probes) assert.equal(ray(result.geometry, o, d).length, 0, 'frame opening was filled');
  assert.deepEqual(badWinding(result.geometry), []);
});

test('real sofa keeps authored cushions unchanged while finishing separate leg struts', () => {
  const g = prop('sofa'), soft = meshes(g).filter(m => ['upholstery', 'cushion', 'pillow'].includes(m.userData.role));
  assert.ok(soft.length >= 3);
  for (const m of soft) {
    const r = run(m); assert.equal(r.report.changed, false); assert.equal(r.report.remainingParts, 0);
    assert.equal(r.report.authoredRoundedParts, r.source.userData.surfacePrimitives.length);
  }
  const result = run(role(g, 'legs')); assert.equal(result.report.changed, true, JSON.stringify(result.report));
  assert.equal(result.report.remainingParts, 0); assert.ok(result.report.beveledParts >= 4);
});

test('UV0, UV1, colors, groups and shared source attributes survive compound interpolation and preserve face-center mapping', () => {
  const m = uvFixture(), source = m.geometry, original = snapshot(source), sibling = new THREE.Mesh(source, m.material), paints = m.material;
  const probes: [number[], number[]][] = [[[-0.35, 1, 0], [0, -1, 0]], [[0.3, 1, 0], [0, -1, 0]], [[-0.35, 0.5, 1], [0, 0, -1]]];
  const hits = probes.map(([o, d]) => ray(source, o, d)[0]); assert.ok(hits.every(Boolean));
  const r = run(m); assert.equal(r.report.changed, true, JSON.stringify(r.report));
  unchanged(source, original); assert.equal(sibling.geometry, source); assert.equal(m.material, paints);
  const { uv, uv1, color } = r.geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    close(uv1.getX(i), 0.1 + 2 * uv.getX(i), 5e-7, 'uv1.u'); close(uv1.getY(i), 0.3 + 3 * uv.getY(i), 5e-7, 'uv1.v');
    close(color.getX(i), 0.2 + 0.4 * uv.getX(i), 5e-7, 'color.r'); close(color.getY(i), 0.1 + 0.5 * uv.getY(i), 5e-7, 'color.g'); close(color.getZ(i), 0.6, 1e-7);
  }
  probes.forEach(([o, d], i) => { const hit = ray(r.geometry, o, d)[0]; assert.ok(hit); close(hit.uv.x, hits[i].uv.x); close(hit.uv.y, hits[i].uv.y); });
  assert.deepEqual(new Set(r.geometry.groups.map((g: any) => g.materialIndex)), new Set(source.groups.map((g: any) => g.materialIndex)));
  assert.deepEqual(badWinding(r.geometry), []);
  assert.equal(ray(r.geometry, [0, 1, 0], [0, -1, 0]).length, 0, 'two separate parts were joined through the gap');
});

for (const type of ['barrel-chair', 'rattan-armchair']) {
  test(`${type}: real circular sweep preserves opening, source colors/UV0, finite normal winding and full-length physical UV attributes`, () => {
    const m = role(prop(type), type === 'barrel-chair' ? 'upholstery' : 'cane'), g = m.geometry;
    const uv = new Float32Array(g.attributes.position.count * 2);
    for (let i = 0; i < g.attributes.position.count; i++) { uv[i * 2] = g.attributes.position.getX(i); uv[i * 2 + 1] = g.attributes.position.getY(i); }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const r = run(m); assert.equal(r.report.changed, true, JSON.stringify(r.report));
    assert.ok(r.report.parts.some((p: any) => p.kind === 'profile-sweep' && p.status === 'beveled'));
    assert.equal(r.geometry.attributes.surfaceUv.count, r.geometry.attributes.position.count);
    assert.ok(r.geometry.attributes.surfaceUv.array.some((v: number) => Math.abs(v) > 0.1));
    assert.equal(ray(g, [0, 0.6, 0], [0, 0, 1]).length, 0, 'front-facing source opening must exist');
    assert.equal(ray(r.geometry, [0, 0.6, 0], [0, 0, 1]).length, 0, 'sweep closed the front opening');
    assert.ok(badWinding(r.geometry).length <= badWinding(g).length, `new bad winding: ${JSON.stringify(badWinding(r.geometry).slice(0, 4))}`);
  });

  test(`${type}: direct sweep changes only selected grid geometry and never mutates input descriptors`, () => {
    const m = role(prop(type), type === 'barrel-chair' ? 'upholstery' : 'cane'), g = m.geometry, descriptors = g.userData.surfacePrimitives;
    const before = snapshot(g), saved = structuredClone(descriptors);
    const r: any = bevelGridSweep(THREE, g, descriptors, new THREE.Matrix4(), { worldRadius: 0.003 });
    assert.equal(r.changed, true, r.reason); unchanged(g, before); assert.deepEqual(descriptors, saved);
    assert.ok(r.consumed.every((d: any) => descriptors.includes(d)));
    // This API returns the consumed wrap only; the drum/legs stay with its caller.
    validGeometry(r.geometry); envelope(selectedGeometry(g, r.consumed), r.geometry, new THREE.Matrix4(), 0.003);
    assert.deepEqual(badWinding(r.geometry), []);
  });
}

test('direct sweep does not consume an unrelated noncircular grid or fill its missing surface', () => {
  const source = role(prop('rattan-armchair'), 'cane').geometry, g = new THREE.BufferGeometry(), base = source.attributes.position.count;
  for (const [name, a] of Object.entries<any>(source.attributes)) {
    const extra = name === 'position' ? [2, 0.4, 0, 2.2, 0.4, 0, 2, 0.4, 0.2, 2.2, 0.4, 0.2] : name === 'normal' ? Array(4).fill([0, 1, 0]).flat() : Array(a.itemSize * 4).fill(1);
    g.setAttribute(name, new THREE.Float32BufferAttribute([...a.array, ...extra], a.itemSize));
  }
  g.setIndex([...source.index.array, base, base + 2, base + 1, base + 1, base + 2, base + 3]);
  const unrelated = { source: 'grid', kind: 'sheet', authoredRound: false, closed: false, indexStart: source.index.count, indexCount: 6,
    mapping: { type: 'grid', nu: 1, nv: 1, vertexIds: [base, base + 1, base + 2, base + 3] } };
  const descriptors = [...structuredClone(source.userData.surfacePrimitives), unrelated];
  g.userData.surfacePrimitives = descriptors;
  const r: any = bevelGridSweep(THREE, g, descriptors, new THREE.Matrix4(), { worldRadius: 0.003 });
  assert.equal(r.changed, true, r.reason);
  assert.equal(r.consumed.includes(unrelated), false, 'an unrelated grid was swallowed by the sweep');
  const compound = run(meshOf(g));
  assert.equal(compound.report.changed, true); assert.ok(compound.report.remainingParts >= 1);
  assert.equal(compound.geometry.userData.surfaceBevel.complete, false);
  assert.ok(ray(compound.geometry, [2.1, 0.8, 0.1], [0, -1, 0]).length > 0, 'unrelated source sheet disappeared');
});

for (const scale of [[1.4, 0.8, 1.2], [-1.4, 0.8, 1.2], [-1.4, -0.8, 1.2]]) {
  test(`world inward envelope and winding under nonuniform hierarchy / mirror ${scale}`, () => {
    const root = new THREE.Group(), parent = new THREE.Group(), m = uvFixture();
    root.position.set(2, 1, -3); root.rotation.set(0.1, 0.2, -0.07); root.scale.set(1, 0.9, 1.1);
    parent.rotation.set(-0.09, 0.3, 0.05); parent.scale.set(...scale); root.add(parent); parent.add(m); root.updateMatrixWorld(true);
    const r = run(m); assert.equal(r.report.changed, true, JSON.stringify(r.report));
    assert.deepEqual(badWinding(r.geometry, r.world), []);
    const e = envelope(r.source, r.geometry, r.world, 0.003);
    close(r.report.outwardExpansionMax, e.outward, 1e-6); close(r.report.inwardShrinkMax, e.inward, 1e-6);
  });
}

test('partial report preserves an open component byte-for-byte and never silently closes it', () => {
  const k = new D.Kit(); k.add('wood', D.box(0.2, 0.1, 0.2));
  const plane: any = { p: [0.4, 0, 0, 0.6, 0, 0, 0.4, 0.2, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1], i: [0, 1, 2], thin: 0.006 };
  k.add('wood', plane); const m = k.build(context(), 'partial').children[0], r = run(m);
  assert.equal(r.report.changed, true, JSON.stringify(r.report)); assert.equal(r.report.beveledParts, 1); assert.equal(r.report.remainingParts, 1);
  assert.ok(r.report.parts.some((p: any) => p.status === 'remaining' && /open|nonmanifold/.test(p.reason)));
  assert.equal(r.geometry.userData.surfaceBevel.complete, false);
  const hit = ray(r.geometry, [0.46, 0.05, 1], [0, 0, -1])[0]; assert.ok(hit); close(hit.point.z, 0, 1e-7);
  assert.equal(ray(r.geometry, [0.58, 0.18, 1], [0, 0, -1]).length, 0, 'open triangle was promoted to a rectangular hull');
  const retained = new Set<number>();
  for (let i = 0; i < r.geometry.attributes.position.count; i++) if (r.geometry.attributes.position.getX(i) > 0.39) retained.add(i);
  assert.equal(retained.size, 3, 'the unsupported triangle gained/lost vertices');
  for (const id of retained) {
    const p = r.geometry.attributes.position, n = r.geometry.attributes.normal;
    const match = plane.p.findIndex((_: number, i: number) => i % 3 === 0 && Math.fround(plane.p[i]) === p.getX(id) && Math.fround(plane.p[i + 1]) === p.getY(id) && Math.fround(plane.p[i + 2]) === p.getZ(id));
    assert.ok(match >= 0); close(n.getX(id), 0); close(n.getY(id), 0); close(n.getZ(id), 1);
  }
});

test('dress-kit wood and metal role compounds retain real rounded parts while finishing separate convex adds', () => {
  const k = new D.Kit();
  for (const role of ['wood', 'metal']) {
    k.add(role, D.box(0.12, 0.04, 0.1), { x: -0.2 }, 0.9);
    k.add(role, D.roundedBox(0.08, 0.03, 0.07, 0.008), { x: 0.05 }, 0.85);
    k.add(role, D.box(0.05, 0.06, 0.04), { x: 0.2, ry: 0.17 }, 0.95);
  }
  const group = k.build(context(), 'role compounds');
  for (const m of meshes(group)) {
    const paint = JSON.stringify(m.material.toJSON()), r = run(m);
    assert.equal(r.report.changed, true, JSON.stringify(r.report));
    assert.equal(r.report.beveledParts, 2); assert.equal(r.report.authoredRoundedParts, 1); assert.equal(r.report.remainingParts, 0);
    assert.equal(JSON.stringify(m.material.toJSON()), paint, 'material data changed');
    assert.equal(ray(r.geometry, [-0.08, 0.5, 0], [0, -1, 0]).length, 0, 'independent goods were joined by a hull');
    assert.deepEqual(badWinding(r.geometry), []);
  }
});

for (const [type, name] of [['dresser-set', 'wood'], ['vanity-set', 'metal'], ['nightstand-set', 'fabric2']]) {
  test(`actual ${type}/${name}: preserve authored rounds and finish individual add components`, () => {
    const m = role(prop(type), name), authored = m.geometry.userData.surfacePrimitives.filter((p: any) => p.authoredRound).length;
    const r = run(m); assert.equal(r.report.changed, true, JSON.stringify(r.report));
    assert.ok(r.report.beveledParts >= 1); assert.ok(r.report.authoredRoundedParts >= authored);
    assert.ok(r.report.parts.every((p: any) => ['beveled', 'authored-rounded', 'remaining'].includes(p.status)));
  });
}

test('dresser tray keeps honest authoring metadata and receives real rim fillets rather than a rounded label', () => {
  const m = role(prop('dresser-set'), 'ceramic'), tray = m.geometry.userData.surfacePrimitives.find((p: any) => p.source === 'trayShell');
  assert.ok(tray); assert.equal(tray.authoredCurved, true); assert.equal(tray.authoredRound, false);
  assert.equal(tray.curvatureEvidence, 'rounded-plan-only-hard-rims');
  const r = run(m);
  assert.ok(r.report.parts.some((p: any) => p.kind === 'tray-shell' && p.status === 'beveled' && p.sourceContainmentSamples > 0), 'hard rim must receive a verified geometry fillet');
  assert.equal(r.report.parts.some((p: any) => p.kind === 'tray-shell' && p.status === 'authored-rounded'), false);
});

test('rotated thin dresser block is translation invariant at the origin and 20m away (uncached sources)', t => {
  const original = role(prop('dresser-set'), 'wood').geometry, results: any[] = [];
  for (const at of [[0, 0, 0], [20, 13, -20], [-20, -7, 20]]) {
    const m = meshOf(original.clone()); m.position.set(...at); m.rotation.y = Math.PI / 2;
    const r = run(m); assert.equal(r.report.changed, true, `${at}: ${JSON.stringify(r.report)}`); assert.equal(r.report.cacheHit, false); results.push(r);
    t.diagnostic(`dresser at ${at}: radius=${r.report.radiusWorld}m, inward=${r.report.inwardShrinkMax}m, cutLimit=${r.report.inwardCutLimitWorld}m, outward=${r.report.outwardExpansionMax}m`);
  }
  for (const r of results.slice(1)) {
    assert.equal(triangles(r.geometry), triangles(results[0].geometry));
    assert.equal(r.geometry.attributes.position.count, results[0].geometry.attributes.position.count);
    const p = r.geometry.attributes.position.array, first = results[0].geometry.attributes.position.array;
    for (let i = 0; i < p.length; i++) close(p[i], first[i], 1e-6, `translated local position ${i}`);
    close(r.report.radiusWorld, results[0].report.radiusWorld, 1e-7);
  }
});

test('actual house-bed angled rafter parts stay inside their world envelopes at the census pose', t => {
  const rafters = meshes(prop('house-bed')).filter(m => m.geometry.parameters?.width === 0.48 && m.geometry.parameters?.depth === 0.036);
  assert.equal(rafters.length, 4);
  for (const rafter of rafters) {
    const m = meshOf(rafter.geometry.clone());
    m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false;
    m.matrixWorld.fromArray([0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, -4.8925, 4.55, 3.2555, 1]);
    const r = run(m); assert.equal(r.report.changed, true, JSON.stringify(r.report));
    insideConvexSource(r.source, r.geometry, r.world);
    const actualCornerCut = nearestCornerCut(r.source, r.geometry, r.world);
    assert.ok(actualCornerCut <= r.report.inwardCutLimitWorld + 1e-6, 'declared cut understates actual serialized corner loss');
    assert.ok(actualCornerCut <= 2 * r.report.radiusWorld + 1e-6);
    assert.deepEqual(badWinding(r.geometry, r.world), []);
    t.diagnostic(`rafter: radius=${r.report.radiusWorld}m, inward=${r.report.inwardShrinkMax}m, nearestCornerCut=${actualCornerCut}m, cutLimit=${r.report.inwardCutLimitWorld}m, outward=${r.report.outwardExpansionMax}m`);
  }
});

test('overly acute convex pieces are retained with an honest rejection instead of an unbounded inward cut', () => {
  const g = new THREE.BoxGeometry(0.48, 0.045, 0.036), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 3 * p.getX(i));
  g.computeVertexNormals();
  const r = run(meshOf(g));
  assert.equal(r.report.changed, false, 'an acute source must not exceed twice its real fillet radius');
  assert.ok(r.report.parts?.some((p: any) => p.status === 'remaining' && p.reason === 'acute-corner-cut-limit'), JSON.stringify(r.report));
});
