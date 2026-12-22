#!/usr/bin/env -S node --experimental-strip-types
// @check-house node-test
// @check-house quick
// Exercise the actual page factory, then the source stair adapter. No asset
// build, browser or GPU is needed; canvas textures are the only stub.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { createStairBuilder, houseStairs, stairPlan } from '../assets/stairs.ts';
import { slabHoles } from '../assets/arch-plan.ts';

const html = fs.readFileSync(new URL('../room-creator.html', import.meta.url), 'utf8');
const begin = html.indexOf('      createFloatingTimberStairs('), end = html.indexOf('      // 4. Architectural Tempered Glass', begin);
assert(begin > 0 && end > begin, 'native stair factories must be available');
const factory = vm.runInNewContext(`({${html.slice(begin, end)}})`, { THREE, pageTex: { oak: null } });
const builder = createStairBuilder({ THREE, ProceduralArchitecture: factory });
const mesa = JSON.parse(fs.readFileSync(new URL('../content/houses/mesamariposa.json', import.meta.url), 'utf8'));
const near = (a: number, b: number, eps = 1e-6) => assert(Math.abs(a - b) <= eps, `${a} != ${b}`);
const bbox = (o: any) => { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); };
const meshes = (g: any) => { const out: any[] = []; g.traverse((o: any) => { if (o.isMesh) out.push(o); }); return out; };
const isSpine = (m: any) => m.geometry.parameters?.width === .18 && m.geometry.parameters?.height === .12;
const isTread = (m: any) => m.geometry.parameters?.height === .045;
const tris = (g: any) => meshes(g).reduce((n, m) => n + (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3, 0);
function shape(g: any) {
  return meshes(g).map(m => ({ pos: m.position.toArray(), rot: m.rotation.toArray(),
    geo: Object.fromEntries(Object.entries<any>(m.geometry.attributes).map(([k, a]) => [k, Array.from(a.array)])),
    index: m.geometry.index && Array.from(m.geometry.index.array),
    material: { type: m.material.type, color: m.material.color.getHex(), roughness: m.material.roughness,
      metalness: m.material.metalness, transmission: m.material.transmission, opacity: m.material.opacity },
    cast: m.castShadow, receive: m.receiveShadow }));
}
function straight({ rise = 3.2, run = 3.36, w = 1.1, rot = 180, side = 'right', auto = true } = {}) {
  const lv = { id: 'l1', y: 0 }, st = { type: 'timber', at: [2.8, 3], rot, to: 'l2', w, run, handrailSide: side, autoVoid: auto };
  const plan = stairPlan(st, lv, { l1: lv, l2: { id: 'l2', y: rise } })!;
  return { st, plan, g: builder.build(plan, st) };
}

test('Mesa keeps its flight, walking line, step-off, and automatic floor opening', () => {
  const [{ st, plan }] = houseStairs(mesa);
  assert.equal(plan.shape, 'straight'); assert.equal(st.type, 'timber');
  assert.deepEqual(plan.bottom, [2.8, 3]); assert.deepEqual(plan.top, [2.8, -.36]);
  assert.deepEqual(plan.stepOff, [2.8, -.66]); near(plan.rise, 3.2); near(plan.run, 3.36); near(plan.w, 1.1);
  assert.deepEqual(plan.path, [[2.8, 0, 3], [2.8, 3.2, -.36]]);
  const holes = slabHoles(mesa, mesa.levels[1]); assert.equal(holes.length, 1);
  near(holes[0].x, 2.2); near(holes[0].z, -.36); near(holes[0].w, 1.12); near(holes[0].d, 2.31);
});

test('the actual inclined steel spine is recessed under the landing and its foot stays in place', () => {
  const { g, plan } = straight();
  const original = factory.createFloatingTimberStairs({ steps: 16, totalHeight: 3.2, width: 1.1, run: 3.36 });
  const native = meshes(original).find(isSpine), fixed = meshes(g).find(isSpine);
  assert(bbox(native).max.y > 3.24, 'reproduce the reported steel obstacle in the unadapted factory');
  near(bbox(fixed).max.y, plan.rise - .045 - .006);
  near(bbox(fixed).min.y, bbox(native).min.y);
  near(bbox(fixed).min.z, bbox(native).min.z);
  assert.equal(fixed.rotation.x, native.rotation.x);
  assert.equal(fixed.material.color.getHex(), native.material.color.getHex());
  assert.equal(tris(g), tris(original), 'the repair adds no triangles');
});

test('tread levels are exact and the terminal tread ends at, rather than across, the landing edge', () => {
  for (const [rise, run, w] of [[1.4, 1.9, 1], [2.8, 3.36, .6], [3.2, 3.36, 1.1], [4.2, 4.4, 1.3]]) {
    const { g, plan } = straight({ rise, run, w });
    const treads = meshes(g).filter(isTread); assert.equal(treads.length, plan.flights[0].steps);
    treads.forEach((m, i) => near(bbox(m).max.y, (i + 1) * rise / treads.length));
    const top = treads.at(-1); near(bbox(top).max.y, rise); near(bbox(top).max.z, run);
    assert(bbox(meshes(g).find(isSpine)).max.y < bbox(top).min.y - .005, 'no steel above/through the last tread');
    const native = factory.createFloatingTimberStairs({ steps: treads.length, totalHeight: rise, width: w, run });
    const nativeTop = meshes(native).filter(isTread).at(-1);
    for (const key of ['normal', 'uv']) assert.deepEqual(Array.from(top.geometry.attributes[key].array), Array.from(nativeTop.geometry.attributes[key].array), `${key} stays aligned`);
  }
});

test('glass has vertical ends on the flight and retains the native finish on either/both sides', () => {
  for (const side of ['left', 'right', 'both', 'none']) {
    const { g, plan } = straight({ side });
    const glass = meshes(g).filter(m => m.material.isMeshPhysicalMaterial);
    assert.equal(glass.length, side === 'both' ? 2 : side === 'none' ? 0 : 1);
    for (const panel of glass) {
      const b = bbox(panel); near(b.min.z, 0); near(b.max.z, plan.run);
      near(b.min.y, .04); near(b.max.y, plan.rise + .94);
      near(b.min.x, b.max.x); near(panel.material.opacity, .35); near(panel.material.transmission, .88);
      near(panel.material.roughness, .05); assert.equal(panel.material.side, THREE.DoubleSide);
      const pos = panel.geometry.attributes.position;
      for (const a of Object.values<any>(panel.geometry.attributes)) assert(Array.from<number>(a.array).every(Number.isFinite));
      assert.equal(pos.count, 4); assert.equal(panel.geometry.index.count, 6);
      const xs = Array.from({ length: pos.count }, (_, i) => pos.getX(i));
      assert(xs.every(x => Math.abs(Math.abs(x) - (plan.w / 2 + .01)) < 1e-6));
    }
  }
});

test('the landing repair follows the flight frame at every cardinal and a diagonal heading', () => {
  for (const rot of [0, 90, 180, 270, 45]) {
    const { g, plan } = straight({ rot });
    const top = meshes(g).filter(isTread).at(-1);
    g.position.set(plan.bottom[0], plan.y, plan.bottom[1]); g.rotation.y = rot * Math.PI / 180; g.updateMatrixWorld(true);
    const end = new THREE.Vector3(0, plan.rise, plan.run).applyMatrix4(g.matrixWorld);
    near(end.x, plan.top[0], .001); near(end.z, plan.top[1], .001); near(bbox(top).max.y, plan.rise);
    const v = new THREE.Vector3(), p = meshes(g).find(isSpine).geometry.attributes.position;
    const spine = meshes(g).find(isSpine);
    for (let i = 0; i < p.count; i++) assert(v.fromBufferAttribute(p, i).applyMatrix4(spine.matrixWorld).y < plan.rise - .05);
  }
});

test('turning timber flights still meet their intermediate landing and upper storey at the authored height', () => {
  for (const type of ['L', 'U']) for (const turn of ['left', 'right']) {
    const lv = { id: 'l1', y: 0 }, st = { type, style: 'timber', turn, at: [1, 2], rot: 90, to: 'l2', autoVoid: true, w: 1.1 };
    const p = stairPlan(st, lv, { l1: lv, l2: { id: 'l2', y: 3.2 } })!, g = builder.build(p, st);
    g.updateMatrixWorld(true);
    const treads = meshes(g).filter(isTread);
    assert.equal(treads.length, p.flights.reduce((n, f) => n + f.steps, 0));
    near(Math.max(...treads.map(m => bbox(m).max.y)), p.rise);
    const group1 = g.children[0], group2 = g.children[1];
    near(bbox(meshes(group1).filter(isTread).at(-1)).max.y, p.landings[0].y);
    near(bbox(meshes(group2).filter(isTread).at(-1)).max.y, p.rise);
    for (const group of [group1, group2]) assert(bbox(meshes(group).find(isSpine)).max.y < bbox(meshes(group).filter(isTread).at(-1)).min.y - .005);
  }
});

test('legacy floating flights and other stair styles keep the original geometry', () => {
  const { g } = straight({ auto: false });
  const native = factory.createFloatingTimberStairs({ totalHeight: 3.2, steps: 16, width: 1.1, run: 3.36, handrailSide: 'right' });
  assert.deepEqual(shape(g), shape(native));
  for (const type of ['colonial', 'spiral', 'closed']) {
    const lv = { id: 'l1', y: 0 }, st = { type, at: [0, 0], to: 'l2', w: 1.1 }, by = { l1: lv, l2: { id: 'l2', y: 3.2 } };
    const p = stairPlan(st, lv, by)!;
    assert.deepEqual(shape(builder.build(p, st)), shape(builder.build(p, { ...st, autoVoid: true })));
  }
});

test('every shipped timber autoVoid flight keeps a flush, supported landing without extra triangles', t => {
  let flights = 0;
  const houses = new URL('../content/houses/', import.meta.url);
  for (const file of fs.readdirSync(houses).filter(f => f.endsWith('.json') && !f.endsWith('.plan.json') && f !== 'index.json')) {
    const spec = JSON.parse(fs.readFileSync(new URL(file, houses), 'utf8'));
    for (const { st, plan } of houseStairs(spec)) for (const f of plan.flights) {
      if (!st.autoVoid || f.style !== 'timber') continue;
      // Validate the same native adapter per flight; the L/U test above also
      // proves the composed group transforms at both landing heights.
      const g = builder.build({ ...plan, shape: 'straight', flights: [f] }, st);
      const treads = meshes(g).filter(isTread), top = treads.at(-1);
      assert.equal(treads.length, f.steps, spec.id); near(bbox(top).max.y, f.rise); near(bbox(top).max.z, f.run);
      assert(bbox(meshes(g).find(isSpine)).max.y < bbox(top).min.y - .005, spec.id);
      const native = factory.createFloatingTimberStairs({ totalHeight: f.rise, steps: f.steps, width: f.w, run: f.run, handrailSide: st.handrailSide || 'right' });
      // Closed riser boards are authored additions, independent of the repair.
      const riserTriangles = st.riser === 'closed' ? 12 * f.steps : 0;
      assert.equal(tris(g), tris(native) + riserTriangles, spec.id); flights++;
    }
  }
  assert(flights > 20); t.diagnostic(`${flights} shipped timber flights checked`);
});

test('Mesa glass follows both exposed hole edges, leaves the step-off open and clears the existing bookcase', () => {
  const upper = mesa.levels.find(l => l.id === 'l2'), hole = slabHoles(mesa, upper)[0];
  const [side, end] = upper.balustrades;
  assert.equal(upper.balustrades.length, 2); assert.equal(side.style, 'glass'); assert.equal(end.style, 'glass');
  near(side.from[0], hole.x); near(side.from[1], hole.z);
  near(side.to[1] - .025, hole.z + hole.d);
  assert.deepEqual(side.to, end.from); near(end.to[0], hole.x + hole.w);
  const [{ plan }] = houseStairs(mesa);
  const guardBoxes = upper.balustrades.map(b => ({
    minX: Math.min(b.from[0], b.to[0]) - (b.from[0] === b.to[0] ? .025 : 0),
    maxX: Math.max(b.from[0], b.to[0]) + (b.from[0] === b.to[0] ? .025 : 0),
    minZ: Math.min(b.from[1], b.to[1]) - (b.from[1] === b.to[1] ? .025 : 0),
    maxZ: Math.max(b.from[1], b.to[1]) + (b.from[1] === b.to[1] ? .025 : 0),
  }));
  const overlaps = (a, b) => a.minX < b.maxX - 1e-6 && a.maxX > b.minX + 1e-6 && a.minZ < b.maxZ - 1e-6 && a.maxZ > b.minZ + 1e-6;
  const bookcase = upper.rooms.find(r => r.name === 'Upper Lounge').items.find(i => i.type === 'cube-storage');
  assert.deepEqual(bookcase.at, [3.057, 2.42]); assert.equal(bookcase.rot, 270);
  // Actual kit dimensions: 0.76 m across x, 0.39 m deep, turned 270°.
  const book = { minX: bookcase.at[0] - .195, maxX: bookcase.at[0] + .195, minZ: bookcase.at[1] - .38, maxZ: bookcase.at[1] + .38 };
  const approach = { minX: book.minX - .6, maxX: book.minX, minZ: book.minZ, maxZ: book.maxZ };
  const stepOff = { minX: plan.top[0] - plan.w / 2, maxX: plan.top[0] + plan.w / 2, minZ: plan.stepOff[1] - .15, maxZ: plan.top[1] };
  const sofa = upper.rooms.find(r => r.name === 'Upper Lounge').items.find(i => i.type === 'loveseat');
  assert(side.from[0] - .007 - (sofa.at[0] + sofa.w / 2) >= .01, 'glass stays clear of the existing sofa arm');
  for (const guard of guardBoxes) {
    assert(!overlaps(guard, book), 'rail intersects the bookcase');
    assert(!overlaps(guard, approach), 'rail cuts through the bookcase approach');
    assert(!overlaps(guard, stepOff), 'rail closes the upper stair exit');
  }
  assert(!overlaps({ minX: hole.x, maxX: hole.x + hole.w, minZ: hole.z, maxZ: hole.z + hole.d }, approach), 'the approach has solid floor');
});
