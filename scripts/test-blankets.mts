#!/usr/bin/env -S node --experimental-strip-types
// @check-house node-test
// Run after compiling assets. Exercise the same registry, palette and builders as the rooms loop.
import test from 'node:test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { dressPlatformBed, settleThrow } from '../assets/props/page-upholstery.js';
import { PROPS } from '../assets/props/index.js';
import { createBuildContext } from '../assets/build-context.js';
import { createMaterialKit } from '../assets/materials.js';
import { layBedding } from '../assets/props/softkit.js';

const bc = createBuildContext({ THREE } as any);
const kit = createMaterialKit({ THREE, palette: { wall: '#f1f5f9', trim: '#1e293b', accent: '#0f766e', material: 'stucco' }, seed: 'blankets' } as any);
const context = (seed: string) => ({ ...bc, colors: kit.colors, rng: kit.itemRng(seed) });
function build(type: string, seed: number, params = {}) {
  return PROPS.get(type).create({ type, at: [0, 0], ...params }, context(type + ':' + seed));
}

// Test real triangle crossings, including those within a single merged role.
// An edge resting on the next face is fine. Crossing its plane is not.
const ray = new THREE.Ray(), hit = new THREE.Vector3(), epsilon = 1e-6;
const axis = new THREE.Vector3();
// Parallel faces with overlapping interiors can flicker even when no edge
// pierces either face. Shared seams have zero overlap on at least one axis.
function coincident(a, b) {
  if (a.plane.normal.dot(b.plane.normal) < 0.999999 ||
      b.t.some(p => Math.abs(a.plane.distanceToPoint(p)) > 0.0001)) return false;
  for (const t of [a.t, b.t]) for (let i = 0; i < 3; i++) {
    axis.subVectors(t[i], t[(i + 1) % 3]).cross(a.plane.normal).normalize();
    const x = a.t.map(p => axis.dot(p)), y = b.t.map(p => axis.dot(p));
    if (Math.max(...x) <= Math.min(...y) + epsilon || Math.max(...y) <= Math.min(...x) + epsilon) return false;
  }
  return true;
}
function crosses(a, b) {
  const plane = b.plane;
  for (let i = 0; i < 3; i++) {
    const p = a.t[i], q = a.t[(i + 1) % 3];
    const dp = plane.distanceToPoint(p), dq = plane.distanceToPoint(q);
    if (dp * dq >= 0 || Math.min(Math.abs(dp), Math.abs(dq)) < epsilon) continue;
    ray.origin.copy(p);
    ray.direction.subVectors(q, p).normalize();
    if (ray.intersectTriangle(b.t[0], b.t[1], b.t[2], false, hit) &&
        hit.distanceTo(p) > epsilon && hit.distanceTo(q) > epsilon) return true;
  }
  return false;
}
function check(group, label: string) {
  group.updateMatrixWorld(true);
  const faces = [];
  group.traverse(m => {
    if (!m.isMesh) return;
    const g = m.geometry, p = g.attributes.position;
    const points = Array.from({ length: p.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
    for (let i = 0; i < (g.index?.count ?? p.count); i += 3) {
      const t = [i, i + 1, i + 2].map(j => points[g.index ? g.index.getX(j) : j]);
      const role = m.userData.role;
      if (role) assert.ok(new THREE.Triangle(...t).getArea() > 1e-10, label + ' degenerate ' + role);
      const plane = new THREE.Plane().setFromCoplanarPoints(t[0], t[1], t[2]);
      faces.push({ t, role, plane, box: new THREE.Box3().setFromPoints(t).expandByScalar(0.00005) });
    }
  });
  faces.sort((a, b) => a.box.min.z - b.box.min.z);
  for (let i = 0; i < faces.length; i++) {
    const a = faces[i];
    for (let j = i + 1; j < faces.length; j++) {
      const b = faces[j];
      if (b.box.min.z > a.box.max.z) break;
      if ((!a.role && !b.role) || !a.box.intersectsBox(b.box)) continue;
      if (coincident(a, b)) assert.fail(label + ' coplanar ' + a.role + ' / ' + b.role);
      if (crosses(a, b) || crosses(b, a)) {
        assert.fail(label + ' ' + (a.role || 'frame') + ' crosses ' + (b.role || 'frame') + ' at ' + hit.toArray());
      }
    }
  }
}

test('no sheet, duvet, pillow or runner cuts through another layer or its frame', () => {
  const cases = [
    ['single-bed', {}], ['bunk-bed', { w: 1.08 }], ['loft-bed', {}], ['toddler-bed', {}],
    ['house-bed', { quilt: 'check' }], ['canopy-bed', { w: 1.8, d: 2.2 }], ['four-poster-bed', { w: 1.7 }],
    ['headboard-bed', { w: 1.2 }], ['headboard-bed', { w: 1.8, d: 2.1 }],
    ['sleigh-bed', { w: 1.5, d: 2.1 }], ['upholstered-bed', { w: 1.5, d: 2 }], ['upholstered-bed', { w: 1.8 }],
  ] as const;
  for (const [type, params] of cases) for (let seed = 0; seed < 8; seed++) {
    check(build(type, seed, params), type + '/' + seed);
  }
});

test('platform mattress widths and folded blankets have no self-crossings', () => {
  for (let seed = 0; seed < 6; seed++) {
    for (const w of [0.8, 2]) {
      const group = new THREE.Group();
      layBedding(group, context('platform:' + seed), { w, d: 2.05, y: 0.2, z: 0.08, thick: 0.28, duvet: kit.colors.accent });
      check(group, 'platform ' + w);
    }
    for (const w of [0.7, 0.9, 1.5]) check(build('throw-blanket', seed, { w, d: 0.6 }), 'folded ' + w);
  }
});

test('a loose throw at the foot clears even a second, draped runner', () => {
  for (let seed = 0; seed < 12; seed++) {
    const bed = build('upholstered-bed', seed, { w: 1.8 });
    const loose = build('throw-blanket', seed, { w: 1.5, d: 0.6, y: 0.52 });
    loose.position.set(0, 0.52, 0.5);
    loose.rotation.y = Math.PI;
    settleThrow(THREE, loose, [bed]);
    const support = new THREE.Box3().setFromObject(loose).min.y;
    assert.ok(support > .60 && support < .64);
    bed.add(loose);
    check(bed, 'seraphine ' + seed);
  }
});

test('platform bed pillows stay inside the mattress, clear of lamps on both sides', () => {
  for (const width of [1, 1.4, 2.2]) {
    const g = new THREE.Group();
    dressPlatformBed(THREE, g, width, 2.3, 0xffffff, 0x333333);
    check(g, 'platform ' + width);
    const linen = g.children.find(m => m.userData.role === 'linen');
    const points = linen.geometry.attributes.position;
    let pillows = 0;
    for (let i = 0; i < points.count; i++) {
      if (points.getY(i) < .56) continue;
      pillows++;
      assert.ok(Math.abs(points.getX(i)) <= (width - .2) / 2);
    }
    assert.ok(pillows);
  }
  const short = build('headboard-bed', 1, { h: .98 });
  assert.ok(new THREE.Box3().setFromObject(short).max.y <= .981);
});

test('authored folded blankets clear the duvet and pillows after room placement', () => {
  const house = new URL('../content/houses/', import.meta.url);
  const placed = (it, seed: number) => {
    const item = build(it.type, seed, it);
    item.position.set(it.at[0], it.y ?? 0, it.at[1]);
    item.rotation.y = (it.rot ?? 0) * Math.PI / 180;
    return item;
  };
  const names = [];
  for (const { id } of JSON.parse(fs.readFileSync(new URL('index.json', house), 'utf8')).houses) {
    const { levels } = JSON.parse(fs.readFileSync(new URL(id + '.json', house), 'utf8'));
    for (const room of levels.flatMap(level => level.rooms || [])) {
      const items = room.items || [];
      for (const it of items.filter(item => item.type === 'throw-blanket')) {
        const hosts = items.filter(item => item.type.endsWith('-bed') && Math.hypot(item.at[0] - it.at[0], item.at[1] - it.at[1]) < 1.2);
        if (!hosts.length) continue;
        names.push(id + '/' + room.name);
        for (let seed = 0; seed < 6; seed++) {
          const beds = hosts.map(host => placed(host, seed));
          const loose = placed(it, seed);
          settleThrow(THREE, loose, beds);
          const underside = new THREE.Box3().setFromObject(loose).min.y;
          assert.ok(underside >= .59 && underside <= .64, names.at(-1) + ' throw sits over pillows or below duvet at ' + underside);
          check(new THREE.Group().add(...beds, loose), names.at(-1) + '/' + seed);
        }
      }
    }
  }
  assert.ok(names.includes('onestory/Guest Bedroom') && names.includes('seraphine/Master Suite'));
});
