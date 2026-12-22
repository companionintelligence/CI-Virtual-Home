#!/usr/bin/env -S node --experimental-strip-types
// @check-house node-test
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { createBuildContext } from '../assets/build-context.js';
import { createMaterialKit } from '../assets/materials.js';
import { fitCasters, upholsterChair } from '../assets/props/page-upholstery.js';
import { PROPS } from '../assets/props/index.js';
import { setBakedMode } from '../assets/props/model-kit.js';
import { coplanarPairs, type SoupMesh } from './review/geom-lib.mts';

const ctx = createBuildContext({ THREE } as any);
const kit = createMaterialKit({ THREE, palette: {}, seed: 'chairs' } as any);
function build(type: string, params = {}) {
  const g = PROPS.get(type).create({ type, at: [0, 0], ...params }, { ...ctx, colors: kit.colors, rng: kit.itemRng(type) });
  g.updateMatrixWorld(true);
  return g;
}

// Work on triangles, including pairs within one merged mesh. A convex hull would fill
// the open space between posts and the inside of a curved chair back.
function inspect(g: any) {
  const soup: SoupMesh[] = [];
  const faces: { points: any[], bounds: any, plane: any }[] = [];
  g.traverse((m: any) => {
    if (!m.isMesh) return;
    const pos = m.geometry.attributes.position.clone().applyMatrix4(m.matrixWorld).array;
    const indices = m.geometry.index?.array;
    for (let i = 0; i < (indices?.length ?? pos.length / 3); i += 3) {
      const index = indices ? indices.subarray(i, i + 3) : [i, i + 1, i + 2];
      const points = Array.from(index, (k: number) => new THREE.Vector3().fromArray(pos, k * 3));
      const bounds = new THREE.Box3().setFromPoints(points);
      if (bounds.max.y < 0.30) continue; // exclude feet, casters and pivots
      soup.push({ id: soup.length, pos, index, side: m.material.side });
      faces.push({ points, bounds, plane: new THREE.Plane().setFromCoplanarPoints(...points) });
    }
  });
  assert.ok(faces.length);
  const hits = coplanarPairs(soup, { tol: 1e-5, minArea: 1e-6 });
  assert.equal(hits.length, 0, 'overlapping faces at ' + hits[0]?.at);

  const point = new THREE.Vector3(), bary = new THREE.Vector3();
  for (const a of faces) for (const b of faces) {
    if (a === b || !a.bounds.intersectsBox(b.bounds)) continue;
    for (let i = 0; i < 3; i++) {
      const p = a.points[i], q = a.points[(i + 1) % 3];
      const d = b.plane.distanceToPoint(p), e = b.plane.distanceToPoint(q);
      // Both endpoints must be strictly across the plane. Allow flush butt joints.
      if (d * e >= 0 || Math.min(Math.abs(d), Math.abs(e)) < 1e-5) continue;
      point.lerpVectors(p, q, d / (d - e));
      if (point.y < 0.30) continue;
      const [u, v, w] = b.points;
      if (THREE.Triangle.getBarycoord(point, u, v, w, bary) && Math.min(bary.x, bary.y, bary.z) > 1e-5)
        assert.fail('edge crosses face at ' + point.toArray());
    }
  }
}

const chairs = [...PROPS.keys()].filter(type => type.endsWith('chair'));
for (const type of [...chairs, 'bar-stool', 'nursery-glider', 'kids-desk', 'patio-set', 'round-dining-table']) {
  test(type + ' has no crossing or duplicate seat and back faces', () => {
    try {
      for (const mode of ['1', 'all', '0'] as const) {
        setBakedMode(mode);
        inspect(build(type, type === 'round-dining-table' ? { seats: 4 } : {}));
      }
      if (type === 'dining-chair') inspect(build(type, { style: 'wood' }));
      if (type === 'bar-stool') inspect(build(type, { h: 0.65 }));
    } finally { setBakedMode(null); }
  });
}

test('the bentwood loop and curved shell land on the seat across their entire lower edge', () => {
  for (const type of ['bentwood-chair', 'shell-chair']) {
    const g = build(type), round = type === 'bentwood-chair';
    const seat = g.children[4], back = g.children.at(-1);
    const top = new THREE.Box3().setFromObject(seat).max.y;
    const points = back.geometry.attributes.position.clone().applyMatrix4(back.matrixWorld);
    let count = 0;
    for (let i = 0; i < points.count; i++) {
      if (Math.abs(points.getY(i) - top) > 1e-5) continue;
      const x = points.getX(i), z = points.getZ(i);
      assert.ok(round ? Math.hypot(x, z - 0.01) < 0.208 : Math.abs(x) < 0.22 && z > -0.17 && z < 0.23, type);
      count++;
    }
    assert.ok(count >= 16, type + ' back is detached from seat');
  }
});

test('built-in club and desk chair shells meet without crossing', () => {
  for (const task of [false, true]) {
    const chair = new THREE.Group();
    upholsterChair(THREE, chair, 0x1e293b, task);
    if (task) fitCasters(THREE, chair);
    chair.updateMatrixWorld(true);
    inspect(chair);
    const box = new THREE.Box3().setFromObject(chair);
    assert.ok(Math.abs(box.max.y - (task ? 1.041 : .895)) < .001);
    if (task) assert.ok(Math.abs(box.min.y) < 1e-6);
  }
});
