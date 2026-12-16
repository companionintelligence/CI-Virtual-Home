// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { buildRoofs, planRoofModels } from '../assets/roofs.ts';
import spec from '../content/houses/onestory.json' with { type: 'json' };

// The eaves alone have the same bounds as the complete roof. Probe the actual triangles
// on each projection in isolation so the overhanging main roof cannot mask a hole.
const models = planRoofModels(spec);
const roofs = buildRoofs(spec, { THREE, kit: {} });
for (const [name, type] of [['entry', 'gable'], ['window bay', 'hip']]) {
  test(`onestory covers the ${name} from the main wall to the front wall`, () => {
    const i = models.findIndex(m => m.type === type && m.y < spec.levels[0].height);
    assert.ok(i >= 0);
    const { W, topAt, under } = models[i];
    const { group, x, y, z } = roofs[i];
    group.position.set(x, y, z);
    group.updateMatrixWorld(true);
    assert.equal(W.z0, 4, 'the taller wall still stops the roof');
    for (const u of [0.05, 0.25, 0.5, 0.75, 0.95]) for (const v of [0.1, 0.5, 0.9]) {
      const px = W.x0 + u * (W.x1 - W.x0), pz = W.z0 + v * (W.z1 - W.z0);
      for (const part of ['Roof deck', 'Soffit']) {
        const above = part === 'Roof deck';
        const ray = new THREE.Raycaster(new THREE.Vector3(px, above ? 10 : 0, pz), new THREE.Vector3(0, above ? -1 : 1, 0));
        const [hit] = ray.intersectObject(group.getObjectByName(part));
        const expected = above ? topAt(px, pz) : y + under(px, pz);
        assert.ok(hit && Math.abs(hit.point.y - expected) < 1e-5, `${part} at (${px}, ${pz})`);
      }
    }
  });
}
