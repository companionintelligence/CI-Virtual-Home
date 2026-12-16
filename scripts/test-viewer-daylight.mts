// @check-house node-test
// @check-house quick
// Run after pnpm build so the native browser imports resolve under Node.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../assets/vendor/three/three.module.min.js';
import { bakeDaylight, daylight } from '../assets/viewer-daylight.ts';

const room = {
  footprint: [{ x: 0, z: 0, w: 6, d: 6 }],
  openings: [{ side: 'N', type: 'window', w: 2, at: 3 }],
};
const wall = { from: [0, 2], to: [6, 2] };
function pixel(bake: ReturnType<typeof bakeDaylight>, x: number, z: number, level = 0) {
  const { bytes, bounds, nx, nz } = bake;
  const i = Math.floor((x - bounds.x) * bounds.z * nx);
  const j = Math.floor((z - bounds.y) * bounds.w * nz);
  const start = 4 * ((j + level * nz) * nx + i);
  return bytes.slice(start, start + 4);
}

test('windows light nearby floors through doorways and glass, solid partitions block light', () => {
  const light = (partitions: object[]) => bakeDaylight({ levels: [{ ...room, partitions }] });
  const open = light([]);
  const partitioned = light([wall]);
  const behind = pixel(open, 3, 3)[0];
  assert.ok(pixel(open, 3, 1)[0] > behind);
  assert.ok(pixel(partitioned, 3, 3)[0] < behind / 5);
  assert.ok(pixel(partitioned, 3, 2)[1] > pixel(open, 3, 2)[1]);
  for (const cut of [{ door: 3 }, { doors: [{ at: 3, w: 1 }] }, { style: 'glass' }]) {
    assert.equal(pixel(light([{ ...wall, ...cut }]), 3, 3)[0], behind);
  }
});

test('furniture shadows rotate, stay on their floor and leave exterior cells clear', () => {
  const furnished = (rot: number) => ({ ...room, rooms: [{ items: [
    { type: 'sofa', at: [3, 4], rot }, { type: 'rug', at: [3, 1] },
  ] }] });
  const b = bakeDaylight({ levels: [furnished(0), { ...furnished(90), y: 3 }, { ...room, y: 6 }] });
  assert.ok(pixel(b, 3, 4)[2] > 180);
  assert.ok(pixel(b, 3.8, 4)[2] > pixel(b, 3.8, 4, 1)[2]);
  assert.equal(pixel(b, 3, 4, 2)[2], 0);
  assert.equal(pixel(b, 3, 1)[2], 0);
  assert.equal(pixel(b, -.5, 1)[3], 0);
});

test('baking every published house keeps storeys isolated in a bounded texture', () => {
  const dir = new URL('../content/houses/', import.meta.url);
  const read = (id: string) => JSON.parse(readFileSync(new URL(id + '.json', dir), 'utf8'));
  for (const { id } of read('index').houses) {
    const spec = read(id);
    const before = JSON.stringify(spec);
    const { bytes, floors, nx, nz } = bakeDaylight(spec);
    assert.equal(JSON.stringify(spec), before, id);
    assert.equal(floors.length, spec.levels.filter(l => l.footprint?.length).length, id);
    assert.ok(nz * floors.length <= 2048 && nx <= 196, id);
    assert.equal(bytes.length, nx * nz * 4 * floors.length);
    assert.ok(bytes.some((v, i) => i % 4 === 0 && v > 0), id);
  }
});

test('a shared material is decorated once and restored on scene changes', () => {
  const mat = new T.MeshStandardMaterial();
  const scene = new T.Scene();
  const root = new T.Group();
  root.userData.generated = true;
  root.add(new T.Mesh(undefined, mat), new T.Mesh(undefined, mat));
  scene.add(root);
  const original = mat.onBeforeCompile, key = mat.customProgramCacheKey;
  const light = daylight(scene, { levels: [room] });
  assert.equal(light.count, 1);
  assert.notEqual(mat.onBeforeCompile, original);
  light.dispose();
  assert.equal(mat.onBeforeCompile, original);
  assert.equal(mat.customProgramCacheKey, key);
});
