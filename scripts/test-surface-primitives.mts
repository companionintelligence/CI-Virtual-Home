#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// @check-house node-test
// Authoring provenance only: raw TS, vendored THREE, no build, browser or GPU.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { softkit, layBedding, hangCurtains, stream } from '../assets/props/softkit.ts';
import * as D from '../assets/props/dress-kit.ts';

const K = softkit(THREE);
const fixtures: Record<string, (a: any) => void> = {
  shell: a => K.shell(a, { w: 0.8, h: 0.2, d: 0.6, r: 0.035, puff: 0.01 }),
  slab: a => K.slab(a, 0.3, 0.7, -0.2, 0.8, 0.06, 0.5, 0.91),
  strut: a => K.strut(a, [0.2, 0.1, -0.1], [-0.1, 0.7, 0.4], 0.02, 0.013, 8, 0.9, 0.8, true),
  openStrut: a => K.strut(a, [0, 0, 0], [0, 0.4, 0], 0.01, 0.016, 6, 1, 1, false),
  pillow: a => K.pillow(a, { w: 0.6, d: 0.4, t: 0.12, rotX: 0.17, floorY: 0 }),
  sheet: a => K.sheet(a, { U: [0, 0.25, 0.5, 1], Vn: [0, 0.5, 1], th: 0.014, pos: (u: number, v: number) => [u * 0.4, v, 0.03 * Math.sin(u * 9)] }),
  flatSheet: a => K.sheet(a, { U: [0, 0.5, 1], Vn: [0, 0.5, 1], pos: (u: number, v: number) => [u, v, 0] }),
  band: a => K.band(a, 0.2, 1.1, -0.3, 0.03, 0.012, 10),
  leaf: a => K.leaf(a, { L: 0.23, W: 0.09, a: 0.5, rows: 5 }),
  lathe: a => K.lathe(a, [[0, 0, 0.8], [0.1, 0.02, 1], [0.12, 0.15, 1], [0, 0.2, 0.9]], 16),
};

function digest(g: any) {
  const hash = createHash('sha256');
  for (const [name, a] of Object.entries(g.attributes).sort(([a], [b]) => a.localeCompare(b)) as any[]) {
    hash.update(name); hash.update(String(a.itemSize));
    hash.update(Buffer.from(a.array.buffer, a.array.byteOffset, a.array.byteLength));
  }
  hash.update(Buffer.from(g.index.array.buffer, g.index.array.byteOffset, g.index.array.byteLength));
  return hash.digest('hex');
}

// Captured from the pre-metadata raw TS. All position/normal/colour/UV/index bytes are included.
const BEFORE: Record<string, string> = {
  shell: '66680675e925433855fd8257479ce1ce2baf54d26f89e2137f929dbdee134cdc',
  slab: 'd2b71e940992aa71e1faf46bb2d905641d1947847c56d955f9f616166e5fb7be',
  strut: '72a3014918df370dbb5e6d0e9efd6d2eaedf189c707e4fc2d5bef69a9ad72a0a',
  openStrut: 'b5e29187ae074b1494fc80fdc17576b791e15bbe7d8fe0b927a0bca041d4ce04',
  pillow: '4a2d4999614af20ea029a6532105d6fdb3cdc440675591a5f7bf404c1647b6a1',
  sheet: '6ce5e3dc86713d458e5007b2841fd812582cb827470ad363bcaf33d75660021c',
  flatSheet: '56834112fa47cd698ffb978bb8d9b9581002605f16848010d2038a6738754d4a',
  band: 'b1d8ce71bdeeee7392e5a841ea52b968c659db0d97c875e4a4c55fcf2740554f',
  leaf: 'b2e9f89c6fb034b7206b5817ad13dece4a8b82d95aba894329c883aab42ba8a2',
  lathe: '0c49a43cc6c01f6edfe34e09443e885415706ee9d347c08e3c5f571a9885252b',
};

test('metadata leaves every primitive attribute and triangle bit-identical to the before state', () => {
  for (const [name, make] of Object.entries(fixtures)) {
    const a = new K.Acc(); make(a);
    const g = a.geometry((x: number, y: number, z: number) => [x + z * 0.2, y]);
    if (!BEFORE[name]) throw new Error(`${name}: ${digest(g)}`);
    assert.equal(digest(g), BEFORE[name], name);
  }
});

function ranges(g: any) {
  const records = g.userData.surfacePrimitives;
  assert.ok(Array.isArray(records));
  let cursor = 0;
  for (const record of records) {
    assert.equal(record.version, 1);
    assert.equal(record.indexStart, cursor, `${record.source}: missing/overlapping index entries`);
    assert.ok(record.indexCount > 0 && record.indexCount % 3 === 0);
    cursor += record.indexCount;
    assert.ok(cursor <= g.index.count);
    assert.equal(typeof record.closed, 'boolean');
    assert.equal(typeof record.authoredRound, 'boolean');
  }
  assert.equal(cursor, g.index.count);
  return records;
}

test('merged primitives have exact, nonoverlapping index ranges; nested slab shell is recorded once', () => {
  const a = new K.Acc(), expected: Array<[string, number, number]> = [];
  for (const [source, make] of Object.entries(fixtures)) {
    const start = a.idx.length; make(a); expected.push([source, start, a.idx.length - start]);
  }
  const records = ranges(a.geometry());
  assert.equal(records.length, expected.length);
  records.forEach((record: any, i: number) => {
    const [source, start, count] = expected[i];
    assert.equal(record.source, source === 'openStrut' ? 'strut' : source === 'flatSheet' ? 'sheet' : source);
    assert.equal(record.indexStart, start); assert.equal(record.indexCount, count);
  });
});

test('curvature labels distinguish sharp slabs and two-knot shells from real rounded shells and soft grids', () => {
  for (const source of ['slab', 'strut', 'openStrut', 'band', 'lathe']) {
    const a = new K.Acc(); fixtures[source](a);
    const [p] = ranges(a.geometry());
    assert.equal(p.authoredRound, false, `${source} is not an authored fillet`);
  }
  const hard = new K.Acc();
  K.shell(hard, { w: 1, h: 0.2, d: 0.6, r: 0.04, kx: [-0.5, 0.5], ky: [-0.1, 0.1], kz: [-0.3, 0.3] });
  assert.equal(ranges(hard.geometry())[0].kind, 'box');
  assert.equal(ranges(hard.geometry())[0].authoredRound, false);
  const rounded = new K.Acc(); fixtures.shell(rounded);
  const [r] = ranges(rounded.geometry());
  assert.equal(r.kind, 'rounded-box'); assert.equal(r.authoredRound, true); assert.equal(r.radius, 0.035);
  assert.ok(r.curvatureEvidence);
  const soft = new K.Acc(); fixtures.pillow(soft); fixtures.sheet(soft); fixtures.flatSheet(soft);
  const [pillow, cloth, flat] = ranges(soft.geometry());
  assert.equal(pillow.authoredRound, true); assert.equal(pillow.closed, false);
  assert.equal(cloth.authoredRound, true); assert.equal(cloth.closed, true);
  assert.equal(flat.authoredRound, false); assert.equal(flat.closed, false);
});

test('strut ring IDs reference both actual welded rings, survive fitting, and do not assume contiguous vertices', () => {
  const a = new K.Acc();
  fixtures.strut(a);
  // Reuse one entire ring of the first strut; this produces genuine noncontiguous/shared IDs.
  K.strut(a, [-0.1, 0.7, 0.4], [0.2, 0.1, -0.1], 0.013, 0.02, 8, 1, 1, false);
  K.fitToEnvelope(a, [-0.08, 0, -0.08, 0.08, 1, 0.08], 0);
  const g = a.geometry(), [closed, open] = ranges(g);
  assert.equal(closed.capped, true); assert.equal(closed.closed, true);
  assert.equal(open.capped, false); assert.equal(open.closed, false);
  assert.deepEqual(closed.radii, [0.02, 0.013]);
  for (const p of [closed, open]) {
    assert.equal(p.rings.length, 2);
    const used = new Set(Array.from(g.index.array).slice(p.indexStart, p.indexStart + p.indexCount));
    for (const ring of p.rings) {
      assert.equal(ring.length, 8);
      for (const id of ring) {
        assert.ok(used.has(id), `ring vertex ${id} is outside its primitive's actual triangles`);
        assert.ok(Number.isFinite(g.attributes.position.getX(id)));
        assert.equal(g.attributes.position.getX(id), Math.fround(a.pos[id * 3]));
      }
    }
    assert.ok(p.rings.some((ids: number[]) => Math.max(...ids) - Math.min(...ids) + 1 > ids.length), 'ring IDs are interleaved, not a contiguous vertex range');
    const center = (ids: number[]) => ids.reduce((v, id) => v.add(new THREE.Vector3().fromBufferAttribute(g.attributes.position, id)), new THREE.Vector3()).divideScalar(ids.length);
    assert.ok(center(p.rings[0]).distanceTo(center(p.rings[1])) > 0.2);
  }
  assert.ok(open.rings.flat().some((id: number) => closed.rings.flat().includes(id)), 'fixture must exercise actual welding');
});

test('shell face ranges partition the primitive and refer to actual face grid vertex IDs after a baked transform', () => {
  const a = new K.Acc(), xf = new THREE.Matrix4().makeRotationY(0.41).setPosition(0.2, 0.8, -0.3);
  K.shell(a, { w: 0.7, h: 0.08, d: 0.5, r: 0, kx: [-0.35, 0.35], ky: [-0.04, 0.04], kz: [-0.25, 0.25], xf });
  const g = a.geometry(), [p] = ranges(g);
  assert.equal(p.kind, 'box'); assert.equal(p.faces.length, 6);
  let cursor = p.indexStart;
  for (const face of p.faces) {
    assert.equal(face.indexStart, cursor); assert.equal(face.indexCount, 6); cursor += face.indexCount;
    const ids = new Set(face.vertexIds);
    for (let i = face.indexStart; i < cursor; i++) assert.ok(ids.has(g.index.getX(i)));
    assert.equal(face.sourceNormal.length, 3);
  }
  assert.equal(cursor, p.indexStart + p.indexCount);
});

test('geometry metadata is a detached serializable snapshot, with honest fallback for hand-authored triangles', () => {
  const a = new K.Acc(); fixtures.strut(a);
  const first = a.geometry(), saved = structuredClone(first.userData.surfacePrimitives);
  const A = a.v(2, 0, 0), B = a.v(3, 0, 0), C = a.v(2, 1, 0); a.tri(A, B, C);
  const g = a.geometry(), records = ranges(g);
  assert.equal(records[1].kind, 'triangles'); assert.equal(records[1].authoredRound, false);
  records[0].rings[0][0] = -1;
  assert.deepEqual(first.userData.surfacePrimitives, saved);
  assert.deepEqual(a.geometry().userData.surfacePrimitives[0], saved[0]);
  assert.deepEqual(JSON.parse(JSON.stringify(saved)), saved);
  assert.deepEqual(new K.Acc().geometry().userData.surfacePrimitives, []);
});

test('closure describes authored boundaries, including open bands, partial shells and open/closed lathe profiles', () => {
  const a = new K.Acc();
  K.shell(a, { w: 1, h: 0.1, d: 0.6, faces: ['py', 'px', 'nx', 'pz', 'nz'] });
  fixtures.band(a); fixtures.lathe(a);
  K.lathe(a, [[0.1, 0], [0.15, 0.1], [0.1, 0.2]], 16);
  const records = ranges(a.geometry());
  assert.deepEqual(records.map((p: any) => p.closed), [false, false, true, false]);
});

test('metadata never re-evaluates source deformation, shade, profile or random callbacks', () => {
  const calls = { wave: 0, shade: 0, position: 0, clothShade: 0, bend: 0, rib: 0 };
  const a = new K.Acc(), random = stream(1234);
  K.shell(a, { w: 0.7, h: 0.2, d: 0.5, wave: () => { calls.wave++; return [random() * 0.001, 0, 0]; }, shade: () => { calls.shade++; return 0.9 + random() * 0.1; } });
  K.sheet(a, { U: [0, 0.5, 1], Vn: [0, 0.5, 1], th: 0.01, pos: (u: number, v: number) => { calls.position++; return [u, v, random() * 0.01]; }, shade: () => { calls.clothShade++; return 0.9 + random() * 0.1; } });
  K.lathe(a, [[0, 0], [0.1, 0.1], [0, 0.2]], 16, 0, 1, (x: number, y: number, z: number) => { calls.bend++; return [x + random() * 0.001, y, z]; }, () => { calls.rib++; return 0.9 + random() * 0.1; });
  const expected = { wave: 150, shade: 150, position: 9, clothShade: 9, bend: 48, rib: 48 };
  assert.deepEqual(calls, expected);
  K.fitToEnvelope(a, [-0.2, 0, -0.2, 0.2, 1, 0.2]); a.geometry(); a.geometry();
  assert.deepEqual(calls, expected);
});

test('unscoped soft grids and complete bedding/curtain builders retain full provenance and fixed RNG draws', () => {
  const a = new K.Acc();
  const ids = [a.v(0, 0, 0), a.v(1, 0, 0), a.v(0, 0, 1), a.v(1, 0.1, 1)];
  a.grid(ids, 1, 1, [0, 1, 0]);
  assert.equal(ranges(a.geometry())[0].source, 'grid');
  assert.equal(ranges(a.geometry())[0].authoredRound, false, 'a bent generic grid is not proof of a fillet');
  const colors = { linen: 0xeeeeee, accent: 0x226666, fabric2: 0x887766, metal: 0x666666 };
  let draws = 0; const random = stream(123);
  const ctx: any = { THREE, colors, rng: () => { draws++; return random(); }, std: (c: number, o: any) => new THREE.MeshStandardMaterial({ color: c, ...o }), group: (name: string) => Object.assign(new THREE.Group(), { name }), hex: (s: string) => Number.parseInt(s.replace('#', ''), 16) };
  const bed = new THREE.Group(); layBedding(bed, ctx, { w: 1.6, d: 2, y: 0.3, duvet: colors.accent, quilt: [1.6, 2] });
  assert.equal(draws, 1);
  const curtain = hangCurtains(ctx, { w: 2, h: 2.4 }); assert.equal(draws, 2);
  for (const group of [bed, curtain]) group.traverse((m: any) => { if (m.isMesh) ranges(m.geometry); });
});

// Native dress geometry before provenance: double-precision authoring arrays and
// actual Float32/index/color bytes after Kit.add's existing rounding and placement.
const dressFixtures = () => ({
  box: D.box(0.16, 0.05, 0.09),
  rounded1: D.roundedBox(0.16, 0.05, 0.09, 0.008, 1),
  rounded2: D.roundedBox(0.16, 0.05, 0.09, 0.008, 2),
  rounded0: D.roundedBox(0.16, 0.05, 0.09, 0, 1),
  cylinder: D.cylinder(0.04, 0.04, 0.12, 16),
  cone: D.cylinder(0.04, 0.02, 0.12, 16),
  lathe: D.lathe([[0, 0], [0.03, 0, 1], [0.05, 0.025], [0.055, 0.055], [0.045, 0.08], [0, 0.09]], 16),
  vessel: D.vessel([[0.03, 0], [0.04, 0.04], [0.036, 0.09]], { seg: 16, wall: 0.006 }),
  torus: D.torus(0.03, 0.006, 12, 6),
  tray: D.trayShell(0.3, 0.2, 0.025, { seg: 3 }),
});
const DRESS_BEFORE: Record<string, string> = {
  box: 'ce1f6fc03ddc99506c9cec512f35a0d0aa10d020a8a6438d0b1a25995fa0cf84',
  rounded1: '6fc236b78cd171f2c71a46b096c4a19b2101f9d60ab6b11fa20384a47d757e59',
  rounded2: 'c839df7199f2d93b049576f37f5d30b580739815686d4d8ac08083a17135c150',
  rounded0: 'c662554a248859a345e67f05e9d8607067261fc9b6fe569724dca72e4bcddae1',
  cylinder: '4162e225724c8bed3612c339df338b35432e0a12f5ce87f240dad8573591be19',
  cone: 'be02fae07a665ee2f18dff5b30897b6acf60531f1eba63513cb63cf64fb245f1',
  lathe: 'bc5823fb5c5efe05cb065b96e7e43ca5e5a7babcc64714e58273546226406099',
  vessel: '1d48ca5a3d3613f5aec3b84faf6a67260d1809b151f98e95d8a654e7a45e5f4a',
  torus: 'f4d482a00c1e969afd489019ac45c1d496019b06676d6b70f5cf476bd3fe2407',
  tray: 'dd964eacaa925f64aac6ef07a49ab79abd94caf7d2c0a7b48d9f1ba46ffd0d1c',
};
const nativeDressDigest = (g: D.Geo) => {
  const h = createHash('sha256');
  for (const name of ['p', 'n', 'i'] as const) {
    h.update(name);
    h.update(Buffer.from((name === 'i' ? new Uint32Array(g[name]) : new Float64Array(g[name])).buffer));
  }
  h.update(JSON.stringify([g.thin, g.free, g.seg, g.rmax]));
  return h.digest('hex');
};
const dressContext = () => ({ THREE, group: (name: string) => Object.assign(new THREE.Group(), { name }),
  std: (color: number, o: any) => new THREE.MeshStandardMaterial({ color, ...o }), colors: { wood: 0x998866, linen: 0xeeeeee } });
function dressKitFixture() {
  const f = dressFixtures(), k = new D.Kit();
  k.add('wood', f.box, { x: 0.2 }, 0.9);
  k.with({ ry: 0.3, s: [-1.2, 0.8, 1.1] }, () => {
    k.add('wood', f.rounded1, { y: 0.06 }); k.add('ceramic', f.vessel, { x: -0.2 });
    k.add('wood', f.cylinder, { x: 0.1, y: 0.15 }, (x: number, y: number, z: number) => 0.9 + 0.05 * Math.sin(x + y + z));
  });
  return { k, f };
}

test('dress metadata preserves every native primitive and merged role byte from the before state', () => {
  for (const [name, g] of Object.entries(dressFixtures())) assert.equal(nativeDressDigest(g), DRESS_BEFORE[name], name);
  const { k } = dressKitFixture(), group = k.build(dressContext(), 'metadata-fixture');
  const expected = { wood: 'a3f4954fc6d2592bb6717cc3bfaf5e48c117d6e25bb995ba38c1e5ef3d1ac686', ceramic: 'd3e7761b3cbdcae452e93f8cd229a9b930040d58023999670d486c0c7ad5c6d5' };
  for (const m of group.children) assert.equal(digest(m.geometry), expected[m.name], m.name);
});

test('dress roundedBox claims rounding only with actual displaced arc vertices; crisp boxes stay sharp', () => {
  const f = dressFixtures();
  for (const g of [f.rounded1, f.rounded2]) {
    assert.equal(g.authoring!.kind, 'rounded-box'); assert.equal(g.authoring!.authoredRound, true);
    assert.equal(g.authoring!.radius, 0.008); assert.ok(g.authoring!.curvatureEvidence);
    let curved = false;
    for (let i = 0; i < g.p.length; i += 3) {
      const n = g.n.slice(i, i + 3);
      if (n.filter(v => Math.abs(v) > 1e-6).length < 2) continue;
      const x = Math.abs(g.p[i]), y = Math.abs(g.p[i + 1] - 0.025), z = Math.abs(g.p[i + 2]);
      if (x < 0.08 - 1e-6 && y < 0.025 - 1e-6 && z < 0.045 + 1e-9) curved = true;
    }
    assert.equal(curved, true, 'curvature must be present in positions, not just normals');
  }
  for (const g of [f.box, f.rounded0]) { assert.equal(g.authoring!.kind, 'box'); assert.equal(g.authoring!.authoredRound, false); assert.equal(g.authoring!.radius, 0); }
});

test('dress Kit.add records individual components in each role, rebases nested ranges/IDs, and snapshots provenance', () => {
  const { k, f } = dressKitFixture(), group = k.build(dressContext(), 'parts');
  const wood = group.children.find((m: any) => m.name === 'wood'), ceramic = group.children.find((m: any) => m.name === 'ceramic');
  const records = ranges(wood.geometry);
  assert.deepEqual(records.map((p: any) => p.source), ['box', 'roundedBox', 'cylinder']);
  assert.deepEqual(records.map((p: any) => p.indexCount), [f.box.i.length, f.rounded1.i.length, f.cylinder.i.length]);
  assert.equal(ranges(ceramic.geometry).length, 1);
  for (const p of records) {
    for (const r of [...(p.faces || []), ...(p.regions || [])]) {
      assert.ok(r.indexStart >= p.indexStart && r.indexStart + r.indexCount <= p.indexStart + p.indexCount);
      if (r.vertexIds) {
        const ids = new Set(r.vertexIds);
        for (let i = r.indexStart; i < r.indexStart + r.indexCount; i++) assert.ok(ids.has(wood.geometry.index.getX(i)));
      }
    }
    if (p.mapping) {
      const used = new Set(Array.from(wood.geometry.index.array).slice(p.indexStart, p.indexStart + p.indexCount));
      for (const row of p.mapping.rows) for (const id of row) assert.ok(id >= 0 && id < wood.geometry.attributes.position.count);
      for (const ring of p.rings || []) assert.ok(ring.some((id: number) => used.has(id)));
    }
  }
  const saved = structuredClone(records); f.rounded1.authoring!.faces![0].vertexIds[0] = -1;
  k.add('wood', D.box(0.02, 0.02, 0.02));
  assert.deepEqual(wood.geometry.userData.surfacePrimitives, saved);
  assert.equal(ranges(k.build(dressContext(), 'later').children[0].geometry).length, 4);
});

test('dress lathe profiles preserve true row IDs and separate curved sides from sharp cylinder/vessel lips', () => {
  const f = dressFixtures();
  for (const g of [f.cylinder, f.cone, f.vessel, f.lathe]) {
    const a = g.authoring!;
    assert.equal(a.authoredRound, false); assert.equal(a.authoredCurved, true);
    assert.deepEqual(a.params!.axis, [0, 1, 0]); assert.deepEqual(a.params!.axisOrigin, [0, 0, 0]);
    assert.deepEqual(a.params!.profileColumns, ['radius', 'height', 'hard']);
    assert.equal(a.mapping!.rows.length, a.params!.profile.length);
    a.mapping!.rows.forEach((row, i) => row.forEach(id => {
      const [r, y] = a.params!.profile[i];
      assert.ok(Math.abs(Math.hypot(g.p[id * 3], g.p[id * 3 + 2]) - r) < 1e-12);
      assert.ok(Math.abs(g.p[id * 3 + 1] - y) < 1e-12);
    }));
    let cursor = 0;
    for (const region of a.regions!) { assert.equal(region.indexStart, cursor); cursor += region.indexCount; }
    assert.equal(cursor, g.i.length);
    assert.ok(a.regions!.some(r => r.kind === 'revolved'));
    assert.ok(a.regions!.some(r => r.kind === 'planar'));
    assert.ok(a.hardEdges!.some(e => e.sharp), 'hard profile corners must survive the curved-side label');
  }
  assert.deepEqual(f.cylinder.authoring!.params!.profile, [[0, 0], [0.04, 0, 1], [0.04, 0.12, 1], [0, 0.12]]);
  assert.equal(f.cylinder.authoring!.hardEdges!.filter(e => e.sharp).length, 2);
  const open = D.lathe([[0.04, 0], [0.04, 0.1]], 16);
  assert.equal(open.authoring!.closed, false); assert.equal(f.vessel.authoring!.closed, true);
});

test('dress place composes the source-axis matrix without modifying profile/row IDs or native geometry', () => {
  const g = dressFixtures().vessel, before = structuredClone(g.authoring);
  const a = D.place(g, { x: 0.3, ry: 0.6, s: [-1.2, 0.8, 1.1] });
  const b = D.place(a, { y: 0.7, rx: 0.2, s: [0.9, 1.3, 0.7] });
  assert.deepEqual(g.authoring, before);
  assert.deepEqual(b.authoring!.params!.profile, before!.params!.profile);
  assert.deepEqual(b.authoring!.mapping!.rows, before!.mapping!.rows);
  const matrix = new THREE.Matrix4().fromArray(b.authoring!.placementMatrix!);
  for (let id = 0; id < g.p.length / 3; id++) {
    const v = new THREE.Vector3(...g.p.slice(id * 3, id * 3 + 3)).applyMatrix4(matrix);
    assert.ok(v.distanceTo(new THREE.Vector3(...b.p.slice(id * 3, id * 3 + 3))) < 1e-12);
  }
  const plain = { ...g }; delete plain.authoring;
  const p = D.place(D.place(plain, { x: 0.3, ry: 0.6, s: [-1.2, 0.8, 1.1] }), { y: 0.7, rx: 0.2, s: [0.9, 1.3, 0.7] });
  assert.equal(nativeDressDigest(b), nativeDressDigest(p));
  b.authoring!.mapping!.rows[0][0] = -1;
  assert.deepEqual(g.authoring, before);
});
