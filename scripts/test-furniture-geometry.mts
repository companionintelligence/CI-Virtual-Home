#!/usr/bin/env -S node --experimental-strip-types
// @check-house node-test
// Run after compiling the browser assets. Uses the same geometry detector as review/zfight.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { createBuildContext } from '../assets/build-context.js';
import { createMaterialKit } from '../assets/materials.js';
import { PROPS } from '../assets/props/index.js';
import { coplanarPairs, type SoupMesh } from './review/geom-lib.mts';

const ctx = createBuildContext({ THREE } as any);
const kit = createMaterialKit({ THREE, palette: {}, seed: 'furniture' } as any);
function build(type: string, params = {}) {
  const group = PROPS.get(type).create({ type, at: [0, 0], ...params }, { ...ctx, colors: kit.colors, rng: kit.itemRng(type) });
  group.updateMatrixWorld(true);
  return group;
}

// Several distinct upholstered parts share a mesh. Present each triangle separately
// so the detector checks the arm against the deck even after batching.
function checkFaces(type: string, params = {}) {
  const triangles: SoupMesh[] = [];
  build(type, params).traverse((mesh: any) => {
    if (!mesh.isMesh) return;
    const geom = mesh.geometry, pos = geom.attributes.position.clone().applyMatrix4(mesh.matrixWorld).array;
    const indices = geom.index?.array;
    for (let i = 0; i < (indices?.length ?? pos.length / 3); i += 3) {
      const index = indices ? indices.subarray(i, i + 3) : [i, i + 1, i + 2];
      triangles.push({ id: triangles.length, pos, index, side: mesh.material.side });
    }
  });
  assert.ok(triangles.length, type);
  // Allow ordinary butt joints. Reject co-facing areas over 0.5 cm² within 10 microns.
  const hits = coplanarPairs(triangles, { tol: 1e-5, minArea: 5e-5 });
  assert.equal(hits.length, 0, `${type} — ${hits.length} coplanar overlaps, first at ${hits[0]?.at}`);
}

const groups = {
  seating: ['sofa', 'loveseat', 'mid-century-sofa', 'l-sectional', 'slipcover-sofa', 'tuxedo-sofa', 'chesterfield-sofa',
    'wingback-armchair', 'mission-armchair', 'rocking-chair', 'barrel-chair', 'rattan-armchair', 'lounge-chair',
    'bar-stool', 'wood-stool', 'chaise-lounge', 'dining-chair', 'cushioned-bench', 'nursery-glider', 'gaming-chair',
    'outdoor-sofa', 'patio-set', 'lounger-set'],
  beds: ['single-bed', 'bunk-bed', 'loft-bed', 'daybed', 'four-poster-bed', 'canopy-bed', 'sleigh-bed', 'house-bed',
    'upholstered-bed', 'headboard-bed', 'toddler-bed', 'pet-bed'],
  tables: ['pedestal-dining-table', 'glass-dining-table', 'farmhouse-table', 'bar-table', 'bistro-table', 'outdoor-table',
    'trunk-coffee-table', 'nesting-tables', 'bedside-table', 'sofa-table', 'writing-desk', 'vanity-desk', 'office-desk',
    'standing-desk', 'conference-table'],
  cabinets: ['sink-run', 'upper-cabinets', 'corner-run', 'dishwasher', 'microwave', 'shower-cubicle', 'mirror-cabinet',
    'linen-tower', 'cube-storage', 'tv-stand', 'chest', 'toy-box', 'changing-table', 'low-bookshelf', 'vanity-sink', 'pedestal-sink'],
  details: ['leaner-mirror', 'dresser-set', 'console-set', 'book-stack', 'grand-piano', 'upright-piano', 'rocking-horse'],
};
for (const [name, types] of Object.entries(groups)) {
  test(`No duplicate furniture faces in ${name}`, () => {
    for (const type of types) checkFaces(type);
  });
}

test('Seated table, glass doors, narrow vanities and shallow storage fit their frames', () => {
  checkFaces('round-dining-table', { seats: 4 });
  checkFaces('upper-cabinets', { glass: true });
  for (const w of [0.6, 0.8]) checkFaces('vanity-sink', { w });
  const params = { d: 0.25, cols: 3, rows: 2 };
  checkFaces('cube-storage', params);
  const bounds = new THREE.Box3().setFromObject(build('cube-storage', params));
  assert.ok(bounds.min.z >= -params.d / 2 - 1e-6, 'bins protrude through the back');
});

test('The sink opening reaches the basin and the glass doors expose the shelves', () => {
  const down = new THREE.Raycaster(new THREE.Vector3(0.08, 2, 0.02), new THREE.Vector3(0, -1, 0));
  const floor = down.intersectObject(build('sink-run'), true)[0].point;
  assert.ok(Math.abs(floor.y - 0.74) < 1e-6, 'solid cabinet in basin');
  const forward = new THREE.Raycaster(new THREE.Vector3(-0.1, 1.4 + 0.7 / 3 + 0.0575, 1), new THREE.Vector3(0, 0, -1));
  const hits = forward.intersectObject(build('upper-cabinets', { glass: true }), true);
  assert.ok(hits[0].object.material.transparent);
  assert.equal(hits.find((hit: any) => !hit.object.material.transparent).object.geometry.type, 'CylinderGeometry');
});

test('Only the fitted side tables use the narrower tops and the lamp stays at 0.50 m', () => {
  const slot = { at: [7.32, 2.08], rot: 180 };
  for (const [params, width] of [[slot, 0.6], [{ ...slot, src: 'compose@1' }, 0.54]] as const) {
    const box = new THREE.Box3().setFromObject(build('nesting-tables', params));
    assert.ok(Math.abs(box.max.x - width / 2) < 1e-6 && Math.abs(box.min.x + width / 2) < 1e-6);
    assert.ok(Math.abs(box.max.y - 0.5) < 1e-6);
  }
});
