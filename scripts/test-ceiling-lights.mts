#!/usr/bin/env -S node --experimental-strip-types
// Real Three.js geometry, no renderer. After compiling the browser modules, run
// node --experimental-strip-types --test scripts/test-ceiling-lights.mts
// @check-house node-test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import * as T from '../assets/vendor/three/three.module.min.js';
import { createBuildContext } from '../assets/build-context.js';
import { createStructureBuild } from '../assets/structure-build.js';
import { dressLevel } from '../assets/fixtures.js';
import { slabHoles } from '../assets/arch-plan.js';
import { PROPS } from '../assets/props/registry.js';
import '../assets/props/lighting.js';

const hanging = new Set(['pendant-lamp', 'ceiling-light', 'chandelier']);
const up = new T.Vector3(0, 1, 0);
const close = (actual: number, expected: number, label: string) =>
  assert.ok(Math.abs(actual - expected) < 0.0001, `${label}: ${actual}, expected ${expected}`);

// Exercise the real slab, room ceiling, fixture and prop builders. Leave unrelated
// furnishings, wall details, textures and staging to the browser scene tests.
function build(source) {
  const placed = [], anchors: any = { placed, levels: {}, stairs: [] };
  const put = (fn, x, z, y, name?, role?) => {
    const o = fn(); o.position.set(x, y, z);
    if (role) o.userData.role = role;
    placed.push(o);
    return o;
  };
  const registerCeiling = (o, cut) => Object.assign(o.userData, { role: 'ceiling', isCeiling: true, cut });
  const empty = () => new T.Group();
  const ctx = createBuildContext({ THREE: T, registerCeiling, registerTrackedWall() {},
    ProceduralArchitecture: { createParametricWall: empty }, AssetFactory: { createFloorSlab: empty } });
  const kit = { floorTexture: () => null, floor: () => ctx.std(0xffffff) };
  const kitb = { wallCladding: kit.floor, ceilingMaterial: () => {
    const m = ctx.std(0xffffff, { side: T.DoubleSide }); m.userData.bounce = 1; return m;
  } };
  const structure = createStructureBuild(ctx, { kitb });
  const spec = { id: source.id, roofs: source.roofs, levels: source.levels.map(l => ({
    id: l.id, y: l.y || 0, height: l.height, footprint: l.footprint, knee: l.knee,
    voids: slabHoles(source, l), rooms: (l.rooms || []).map(r => ({
      name: r.name, bounds: r.bounds, fixtures: r.fixtures, program: r.program,
      // The opening above a double-height room is already included in slabHoles.
      ceiling: r.ceiling?.kind === 'double' ? undefined : r.ceiling,
      items: (r.items || []).filter(it => hanging.has(it.type)),
    })),
  })) };
  for (const lv of spec.levels) {
    const { y, H } = structure.buildLevel({ spec, lv, levelById: {}, palette: {}, kit, anchors, put, graphs: {} });
    for (const room of lv.rooms) for (const it of room.items) {
      const o = put(() => PROPS.get(it.type).create(it, { ...ctx, H, colors: { metal: 0, linen: 0xffffff, accent: 0x554433 } }),
        it.at[0], it.at[1], y + (it.y ?? 0), null, 'item');
      Object.assign(o.userData, { itemType: it.type, room: room.name, level: lv.id });
    }
    dressLevel({ THREE: T, spec, lv, y, H, put, placed, anchors, registerCeiling });
  }
  structure.buildCeilings({ spec, put });
  const sheets = [];
  for (const o of placed) {
    o.updateMatrixWorld(true);
    if (o.userData.role === 'floor' || (o.userData.isCeiling && !o.userData.fixtures)) {
      o.traverse(m => { if (m.isMesh && (o.userData.isCeiling || m.material.userData.bounce)) sheets.push(m); });
    }
  }
  const cast = (x, y, z) => new T.Raycaster(new T.Vector3(x, y + 0.5, z), up).intersectObjects(sheets, false);
  return { placed, anchors, cast, spec };
}

const bounds = { x: 0, z: 0, w: 5, d: 5 };
const room = { name: 'Kitchen', bounds };
const level = { id: 'l1', height: 3, footprint: [bounds], rooms: [room] };

test('one plaster face, a continuous bevel and a recessed lens with no shared face', () => {
  const { placed, cast } = build({ id: 'paint', levels: [{ ...level, footprint: [bounds, { ...bounds, w: 3 }],
    rooms: [{ ...room, ceiling: { kind: 'flat', color: '#efeeee' } }] }] });
  const hits = cast(0.7, 0, 0.7);
  assert.equal(new Set(hits.map(h => h.object)).size, 1);
  const pair = placed.find(o => o.userData.isCeiling && o.userData.fixtures);
  const trim = pair.getObjectByName('Recessed trim'), lens = pair.getObjectByName('Recessed lens');
  assert.equal(lens.userData.fixture, 'recessed');
  assert.equal(trim.count, 9);
  for (const m of [trim, lens]) assert.equal(m.material.polygonOffset, false);
  // Cast through the aperture and the white ring separately. A crossing disc,
  // a back-facing trim or a second layer at the ceiling fails these probes.
  for (const [radius, part, depth] of [[0, lens, 0.010], [0.056, lens, 0.010], [0.058, trim, 0.01575], [0.078, trim, 0.018]] as const) {
    const rays = new T.Raycaster(new T.Vector3(0.7 + radius, 1, 0.7), up).intersectObject(pair, true);
    assert.deepEqual([...new Set(rays.map(h => h.object.name))], [part.name]);
    close(hits[0].point.y - rays[0].point.y, depth, part.name);
  }
});

test('an authored canopy seats under the slab without lowering the shade or planting another light on it', () => {
  const items = [{ type: 'pendant-lamp', at: [2.5, 2.5], y: 3, drop: 0.85 }, { type: 'ceiling-light', at: [0.7, 0.7] }];
  const { placed, cast } = build({ id: 'slab', levels: [{ ...level, rooms: [{ ...room, items }] },
    { ...level, id: 'l2', y: 3, rooms: [], voids: [{ x: 3.8, z: 3.8, w: 0.7, d: 0.7 }] }] });
  const lamp = placed.find(o => o.userData.itemType === 'pendant-lamp');
  const box = new T.Box3().setFromObject(lamp);
  close(box.max.y, cast(2.5, 0, 2.5)[0].point.y, 'canopy');
  close(box.min.y, 2.15, 'shade bottom');
  const drum = placed.find(o => o.userData.itemType === 'ceiling-light');
  close(new T.Box3().setFromObject(drum).max.y, box.max.y, 'drum rim');
  assert.equal(placed.find(o => o.userData.isCeiling && o.userData.fixtures).children[0].count, 6);
});

test('all indexed homes seat the whole trim on the built surface, including vaults and changes of height', () => {
  const dir = path.resolve(import.meta.dirname, '../content/houses');
  const read = id => JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8'));
  let total = 0, sloped = 0, mounted = 0;
  for (const { id } of read('index').houses) {
    const { placed, anchors, spec, cast } = build(read(id));
    let count = 0;
    for (const o of placed) {
      const lv = spec.levels.find(l => l.id === o.userData.level);
      if (hanging.has(o.userData.itemType)) {
        const { x, z } = o.position;
        // Outdoor tree lanterns have their own anchors outside the house.
        if (!lv.footprint.some(r => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d)) continue;
        const hit = cast(x, lv.y, z)[0];
        assert.ok(hit, id + ' missing canopy support');
        close(new T.Box3().setFromObject(o).max.y, hit.point.y, id + ' ' + o.name);
        mounted++;
      }
      if (!o.userData.fixtures || !o.userData.isCeiling) continue;
      const trim = o.getObjectByName('Recessed trim'), lens = o.getObjectByName('Recessed lens');
      assert.equal(trim.count, lens.count);
      const p = trim.geometry.attributes.position;
      const rim = Array.from({ length: p.count }, (_, i) => new T.Vector3().fromBufferAttribute(p, i)).filter(v => Math.abs(v.y) < 1e-6);
      assert.ok(rim.length >= 16);
      for (let i = 0; i < trim.count; i++) {
        const mat = new T.Matrix4(), other = new T.Matrix4();
        trim.getMatrixAt(i, mat); lens.getMatrixAt(i, other);
        assert.ok(mat.equals(other));
        mat.premultiply(trim.matrixWorld);
        if (up.clone().transformDirection(mat).y < 0.999) sloped++;
        for (const v of rim) {
          const { x, y, z } = v.clone().applyMatrix4(mat);
          const hit = cast(x, lv.y, z)[0];
          assert.ok(hit, id + ' unsupported rim');
          close(y, hit.point.y, `${id} ${lv.id} at ${x},${z}`);
        }
        count++;
      }
    }
    assert.equal(count, anchors.fixtures.recessed);
    assert.ok(count > 0, id + ' lost all downlights');
    total += count;
  }
  assert.ok(total > 2500 && sloped > 10 && mounted > 75, JSON.stringify({ total, sloped, mounted }));
});

test('the Villa chandelier sits on a beam with open glazing on both sides', () => {
  const villa = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../content/houses/mesamariposa.json'), 'utf8'));
  const { placed, cast } = build(villa);
  const lamp = placed.find(o => o.userData.room === 'Conservatory Dining' && o.userData.itemType === 'chandelier');
  const { x, z } = lamp.position;
  const box = new T.Box3().setFromObject(lamp);
  for (const dx of [-0.07, 0, 0.07]) {
    const mount = cast(x + dx, 0, z)[0];
    assert.equal(mount.object.name, 'Glazed roof tie');
    close(mount.point.y, box.max.y, 'canopy lip');
  }
  close(box.min.y, 2.4, 'bottom clearance over the dining table');
  for (const dx of [-1, 1]) assert.equal(cast(x + dx, 0, z).length, 0, 'no plaster behind the glazing');
});
