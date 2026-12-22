#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// Exercise actual triangle contact and visible rug faces instead of testing
// a guessed bounding box against another call to the same overlap function.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { createBuildContext } from '../assets/build-context.js';
import { PROPS } from '../assets/props/index.js';
import { createRugStack, isRug } from '../assets/rug-surfaces.js';
import { composeHouse } from '../assets/room-composer.js';

const ctx = { ...createBuildContext({ THREE }), colors: { rug: 0x222222, linen: 0xffffff, fabric2: 0xeeeedd, accent: 0x889988, wood: 0x956733 }, rng: () => 0.5 };
const mat = ctx.std(0x777777);
// The page supplies these three builders. Use their real section dimensions.
function make(it: any) {
  const g = new THREE.Group();
  if (it.type === 'area-rug') {
    for (const [inset, h] of [[0, 0.014], [0.16, 0.016], [0.24, 0.018]]) g.add(ctx.box((it.w || 3.2) - inset, h, (it.d || 2.2) - inset, mat, 0, h / 2));
  } else if (it.type === 'circular-rug' || it.type === 'concentric-rug') {
    const multi = it.type === 'concentric-rug', r = it.r ?? (multi ? 1.6 : 2);
    for (let k = 0; k < (multi ? 5 : 1); k++) {
      const radius = r * (5 - k) / 5, h = 0.012 + 0.002 * k;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, h, multi ? 36 : 48), mat);
      m.position.y = h / 2; g.add(m);
    }
    if (!multi) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.65, r * 0.72, 48), mat);
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.013; g.add(ring);
    }
  } else return PROPS.get(it.type).create(it, ctx);
  return g;
}
const place = createRugStack(THREE);
function rug(type: string, x = 0, z = 0, extra: any = {}, stack = place) {
  const o = make({ type, ...extra });
  o.position.set(x, extra.y || 0, z); o.rotation.y = (extra.rot || 0) * Math.PI / 180;
  stack(o, type); o.updateMatrixWorld(true); return o;
}
const mm = o => Math.round(1000 * o.position.y);
const at = (g, x, z) => {
  const ray = new THREE.Raycaster(new THREE.Vector3(x, 1, z), new THREE.Vector3(0, -1, 0));
  const hits = ray.intersectObject(g, true);
  assert.equal(new Set(hits.map(h => h.object)).size, 1, `one material at ${x}, ${z} on ${g.name}`);
  return Math.round(1000 * hits[0].point.y);
};
const area = rug('area-rug');
const fromBelow = new THREE.Raycaster(new THREE.Vector3(0.12, -1, 0.1), new THREE.Vector3(0, 1, 0));
assert.equal(fromBelow.intersectObject(area, true).length, 1, 'one continuous backing visible from below a loft');
assert.equal(at(area, 0.12, 0.1), 18);
assert.equal(at(area, 1.5, 0.09), 16);
assert.equal(at(area, 1.56, 0.09), 14);
assert.equal(mm(rug('patterned-rug', 0.4, 0)), 18, 'a thin rug rests on the thick centre');
assert.equal(mm(rug('runner-rug', 0.2, 0.1)), 30, 'a third rests on the second');
assert.equal(mm(rug('bath-mat', 0.2, 0.1, { y: 0.1 })), 100, 'authored platform height');
assert.equal(mm(rug('runner-rug', 10, 0, { rot: 90 })), 0, 'a distant rug stays on its own floor');
assert.equal(mm(rug('bath-mat', 11.48, 0, { w: 0.5 })), 8, 'only the rotated fringe overlaps');
const round = rug('circular-rug', 20, 0, { r: 1 });
assert.equal(at(round, 20.68, 0.04), 13);
assert.equal(mm(rug('bath-runner', 20.95, 0.95, { w: 0.2, d: 0.2 })), 0, 'outside the disc but inside its box');
assert.equal(mm(rug('area-rug', 18, 0, { w: 2 })), 0, 'edge contact');
assert.equal(at(rug('concentric-rug', 30), 30.05, 0.11), 20);
assert.equal(at(rug('runner-rug', 40), 40.06, 1.06), 13);
assert.equal(at(rug('door-mat', 50), 50.08, 0.03), 18);
assert(!isRug('sofa'));

const dir = path.join(import.meta.dirname, '../content/houses');
const ids = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')).houses.map(h => h.id);
let total = 0, adjusted = 0;
for (const id of ids) {
  const spec = JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8'));
  const composed = composeHouse(spec);
  for (const lv of spec.levels) {
    const stack = createRugStack(THREE);
    for (const room of lv.rooms || []) for (const it of [...room.items || [], ...composed.get(room)?.items || []]) {
      if (!isRug(it.type)) continue;
      const o = rug(it.type, it.at[0], it.at[1], it, stack);
      assert(o.position.y >= (it.y || 0) && Number.isFinite(o.position.y));
      if (o.position.y > (it.y || 0) + 1e-6) adjusted++;
      total++;
    }
  }
}
console.log(`Rug surfaces passed for ${ids.length} homes, ${total} coverings, ${adjusted} adjusted for contact.`);
