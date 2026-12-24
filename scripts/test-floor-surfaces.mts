#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// Exercise the actual slab / finish meshes. Count upward hits on either side of
// every boundary, including the strips between a room, a landing and a void.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { joinFloorSurfaces } from '../assets/floor-junctions.js';
import { createRoomFinish } from '../assets/room-finish.js';
import { perimeterEdges, outlineLoops } from '../assets/house-geometry.js';
import { slabOpenings, sunkRooms, pitRects } from '../assets/arch-plan.js';

const dir = path.join(import.meta.dirname, '../content/houses');
const group = (name: string, userData: any) => Object.assign(new THREE.Group(), { name, userData });
const finish = createRoomFinish({ THREE, group });
const mat = new THREE.MeshBasicMaterial();
const ray = new THREE.Raycaster();
let probes = 0, levels = 0;
function build(spec: any, lv: any) {
  const placed: any[] = [], anchors = { arch: { rooms: [] }, placed }, y = lv.y || 0;
  const put = (fn: Function, x: number, z: number, h: number, _: any, role: string) => {
    const g = fn(); g.position.set(x, h, z); g.userData.role = role; placed.push(g); return g;
  };
  const edges = perimeterEdges(lv.footprint);
  const outline = outlineLoops(edges);
  const holes = y > 0.001 ? slabOpenings(spec, lv) ?? (lv.voids || []).map(({ x, z, w, d }) =>
    [[x, z], [x + w, z], [x + w, z + d], [x, z + d]]) : [];
  const vecs = points => points.map(([x, z]) => new THREE.Vector2(x, z));
  if (y <= 0.001) {
    for (const { x, z, w, d } of lv.footprint) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.15, d), mat);
      m.position.y = -0.075;
      put(() => new THREE.Group().add(m), x + w / 2, z + d / 2, y, null, 'floor');
    }
  } else {
    const shape = new THREE.Shape(vecs(outline.outer));
    for (const h of [...outline.holes, ...holes]) shape.holes.push(new THREE.Path(vecs(h)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false }).rotateX(Math.PI / 2);
    put(() => new THREE.Group().add(new THREE.Mesh(geo, mat)), 0, 0, y, null, 'floor');
  }
  finish.floors({ spec, lv, y, put, anchors, gen2: spec.defaults >= 2, am: { floor: () => mat, paint: () => mat } });
  for (const g of placed) g.updateMatrixWorld(true);
  const hits = (x: number, z: number) => {
    ray.set(new THREE.Vector3(x, y + 1, z), new THREE.Vector3(0, -1, 0));
    return ray.intersectObjects(placed, true);
  };
  const points = [outline.outer, ...outline.holes, ...holes].flat();
  const bounds = (lv.rooms || []).map(r => r.bounds).filter(Boolean);
  const samples = (k, a, b) => {
    const cuts = [...new Set<number>([...points.map(p => p[k]), ...bounds.flatMap(r => [r[a], r[a] + r[b]])])].sort((a, b) => a - b);
    return cuts.slice(1).flatMap((v, i) => v - cuts[i] > 1e-5 ? [cuts[i] + (v - cuts[i]) * (k ? 0.391 : 0.612)] : []);
  };
  const pits = sunkRooms(spec, lv).flatMap(r => pitRects(lv, r));
  for (const x of samples(0, 'x', 'w')) for (const z of samples(1, 'z', 'd')) {
    const inside = loop => loop.filter(([a, b], i) => a > x && (b > z) !== (loop[(i + 1) % loop.length][1] > z)).length % 2;
    const inFootprint = [outline.outer, ...outline.holes].filter(inside).length % 2;
    const overPit = pits.some(r => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d);
    const expected = inFootprint && (!holes.some(inside) || overPit) ? 1 : 0;
    const seen = new Set(hits(x, z).map(h => h.object));
    assert.equal(seen.size, expected, `${spec.id}/${lv.id} at ${x},${z}: ${seen.size} upward surfaces, expected ${expected}`);
    probes++;
  }
  levels++;
  return hits;
}
const ids = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')).houses.map(h => h.id);
for (const id of ids) {
  const spec = JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8'));
  for (const lv of spec.levels) build(spec, lv);
}
const footprint = [{ x: 0, z: 0, w: 4, d: 4 }, { x: 2, z: 0, w: 4, d: 4 }];
const lower = { id: 'lower', y: 0, footprint, rooms: [
  { name: 'base', floor: 'tile', bounds: { x: 0, z: 0, w: 5, d: 4 } },
  { name: 'step', floorOffset: 0.2, bounds: { x: 1, z: 0, w: 1, d: 4 } },
  { name: 'later', floor: 'oak', bounds: { x: 1, z: 0, w: 3, d: 4 } }
] };
const upper = { id: 'upper', y: 3, footprint, rooms: [{ name: 'pit', floorOffset: -0.3, bounds: { x: 1, z: 1, w: 1.5, d: 1.5 } }] };
const spec = { id: 'fixture', levels: [lower, upper] };
const at = build(spec, lower);
assert.equal(at(3.1, 1.6)[0].object.parent.userData.room, 'later');
assert.equal(at(1.1, 1.6)[0].point.y.toFixed(3), '0.200');
assert.equal(at(5.1, 1.6)[0].point.y.toFixed(3), '0.000');
assert.equal(build(spec, upper)(1.1, 1.6)[0].point.y.toFixed(3), '2.700');

// One landing across a floor edge, with an open strip through the middle.
// Toggling a layer must restore its neighbour, including original UVs/groups.
{
  const scene = new THREE.Scene();
  const slab = group('slab', { role: 'floor', floorRects: [
    { x: 0, z: -1, w: 1, d: 0.9 }, { x: 0, z: 0.1, w: 1, d: 0.9 }
  ] });
  const landing = group('landing', { role: 'structure', stair: true });
  const m = new THREE.Mesh(new THREE.BoxGeometry(2, 0.2, 2), Array(6).fill(mat));
  m.position.y = -0.0995;
  landing.rotation.y = Math.PI / 2;
  landing.add(m);
  const threshold = group('door', { role: 'wall' });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.2), mat);
  plate.position.y = 0.0125; threshold.add(plate);
  const original = m.geometry, plateGeometry = plate.geometry;
  // The bootstrap enriches meshes before joining them. Both cached variants must retain the shader
  // inputs, including attributes on newly split vertices; restoring a bare variant caused HDR NaNs.
  const uv = original.attributes.uv;
  original.setAttribute('surfaceUv', new THREE.BufferAttribute(new Float32Array(uv.array), 2));
  const tangents = new Float32Array(original.attributes.position.count * 4);
  for (let i = 0; i < tangents.length; i += 4) { tangents[i] = 1; tangents[i + 3] = 1; }
  original.setAttribute('surfaceTangent', new THREE.BufferAttribute(tangents, 4));
  const enriched = geometry => {
    for (const name of ['uv', 'normal', 'surfaceUv', 'surfaceTangent']) {
      const a = geometry.attributes[name];
      assert(a, `variant lost ${name}`);
      assert.equal(a.count, geometry.attributes.position.count, `${name} is missing split vertices`);
      assert(Array.from(a.array).every(Number.isFinite), `${name} contains non-finite values`);
    }
  };
  scene.add(slab, landing, threshold);
  const sync = joinFloorSurfaces(THREE, scene.children);
  const contact = (x, z) => {
    ray.set(new THREE.Vector3(x, 1, z), new THREE.Vector3(0, -1, 0));
    return ray.intersectObject(landing).length > 0;
  };
  assert(contact(-0.4, 0.3) && contact(0.4, 0.03) && !contact(0.4, 0.3));
  assert.equal(m.geometry.attributes.uv.count, m.geometry.attributes.position.count);
  enriched(m.geometry);
  assert.equal(plate.geometry, plateGeometry);
  slab.visible = false; sync();
  assert.equal(m.geometry, original);
  enriched(m.geometry);
  assert(contact(0.4, 0.3));
  slab.visible = true; sync();
  assert(!contact(0.4, 0.3));
  enriched(m.geometry);
  threshold.scale.y = 0.3;
  landing.scale.y = 0.3; sync();
  assert.equal(m.geometry, original); enriched(m.geometry);
  landing.scale.y = 1; sync();
  assert.notEqual(m.geometry, original); enriched(m.geometry);
  let disposed = false;
  original.addEventListener('dispose', () => { disposed = true; });
  scene.remove(slab);
  assert(disposed);
}
console.log(`Floor surfaces passed for ${ids.length} homes and platform/pit fixtures, ${levels} levels and ${probes} probes.`);
