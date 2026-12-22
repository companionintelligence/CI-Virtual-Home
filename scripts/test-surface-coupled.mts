// @check-house node-test
// @check-house quick
// CPU only: real THREE.DataTextures, no canvas, renderer, asset build or GPU.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { COUPLED_SURFACE_KINDS, createCoupledSurfaceLibrary } from '../assets/surface-coupled.ts';
import { SURFACE_PRESETS, surfacePixels } from '../assets/surface-noise.ts';

const linear = (n: number) => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
const digest = (data: Uint8Array) => createHash('sha256').update(data).digest('hex');
const rgb = (data: Uint8Array) => data.filter((_, i) => i % 4 !== 3);
const maps = (out: ReturnType<ReturnType<typeof createCoupledSurfaceLibrary>['get']>) => [out.map, out.normalMap, out.roughnessMap];
function near(a: number, b: number, tolerance: number, why: string) {
  assert.ok(Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance, `${why}: ${a} vs ${b}`);
}
function correlation(a: ArrayLike<number>, b: ArrayLike<number>, include = (_i: number) => true) {
  let n = 0, x = 0, y = 0, xx = 0, yy = 0, xy = 0;
  for (let i = 0; i < a.length; i++) if (include(i)) {
    n++; x += a[i]; y += b[i]; xx += a[i] ** 2; yy += b[i] ** 2; xy += a[i] * b[i];
  }
  assert.ok(n > 100, 'enough samples for correlation');
  return (xy - x * y / n) / Math.sqrt((xx - x * x / n) * (yy - y * y / n));
}
function meanWhere(a: ArrayLike<number>, include: (i: number) => boolean) {
  let sum = 0, count = 0;
  for (let i = 0; i < a.length; i++) if (include(i)) { sum += a[i]; count++; }
  assert.ok(count > 0, 'region has pixels');
  return sum / count;
}

test('the coupled library supports exactly the five untextured patterned families', () => {
  assert.deepEqual(COUPLED_SURFACE_KINDS, ['wood-grain', 'wood-planks', 'brick', 'siding', 'stone']);
  assert.ok(Object.isFrozen(COUPLED_SURFACE_KINDS));
  const lib = createCoupledSurfaceLibrary({ THREE });
  try {
    for (const kind of ['__proto__', 'toString', 'paint', 'plastic', 'brushed-metal', 'fabric-smooth', 'ceramic', '']) {
      assert.throws(() => lib.get(kind), /Unknown coupled surface kind/);
    }
    assert.equal(lib.stats().entries, 0);
  } finally { lib.dispose(); }
});

for (const resolution of [128, 256] as const) for (const kind of COUPLED_SURFACE_KINDS) {
  test(`${kind} ${resolution}: neutral albedo shares every texel with unchanged normal/roughness bytes`, () => {
    const opts = { resolution, seed: 'coupled-pixel-fixture' }, source = surfacePixels(kind, opts);
    const normalHash = digest(source.normal), rgbHash = digest(rgb(source.normal)), roughHash = digest(source.roughness);
    const lib = createCoupledSurfaceLibrary({ THREE, resolution });
    try {
      const out = lib.get(kind, opts), data: Uint8Array = out.map.image.data;
      assert.equal(digest(out.normalMap.image.data), normalHash, 'packed normal hash unchanged');
      assert.equal(digest(rgb(out.normalMap.image.data)), rgbHash, 'normal RGB hash unchanged');
      assert.equal(digest(out.roughnessMap.image.data), roughHash, 'roughness RG unchanged');
      assert.deepEqual(out.normalMap.image.data, source.normal); assert.deepEqual(out.roughnessMap.image.data, source.roughness);
      assert.deepEqual(out.parameters, source.parameters); assert.deepEqual(out.period, source.period);
      assert.equal(out.normalScale, source.normalScale); assert.equal(out.roughnessMean, source.roughnessMean);
      assert.equal(out.packedRoughness, true); assert.equal(data.length, resolution * resolution * 4);
      assert.ok(!('heights' in out) && !('mask' in out), 'library retains texture payloads only');
      let sum = 0, roughSum = 0, min = Infinity, max = -Infinity;
      for (let i = 0; i < resolution * resolution; i++) {
        const j = i * 4, value = linear(data[j] / 255), rough = out.roughnessMap.image.data[i * 2 + 1];
        assert.equal(data[j], data[j + 1]); assert.equal(data[j], data[j + 2]); assert.equal(data[j + 3], 255);
        assert.equal(out.normalMap.image.data[j + 3], rough, 'packed alpha equals standard PBR green at this texel');
        sum += value; roughSum += rough / 255; min = Math.min(min, value); max = Math.max(max, value);
      }
      assert.ok(min >= 0.92 - 0.005 && max <= 1, 'small neutral modulation, no bright wood palette');
      assert.ok(max > min, 'height produces visible variation');
      assert.equal(out.albedoMeanLinear, sum / (resolution * resolution), 'exact decoded, quantised linear mean');
      assert.equal(out.albedoMean, out.albedoMeanLinear, 'legacy mean alias is also linear');
      near(out.albedoMeanLinear, 0.96, 0.005, 'near-white linear mean');
      near(sum / (resolution * resolution * out.albedoMeanLinear), 1, 1e-12, 'caller albedo compensation');
      near(roughSum / (resolution * resolution * out.roughnessMean), 1, 1e-12, 'caller roughness compensation');
      const base = new THREE.Color(0x8b6a42), adjusted = base.clone().multiplyScalar(1 / out.albedoMeanLinear);
      for (const c of ['r', 'g', 'b']) near(adjusted[c] * out.albedoMeanLinear, base[c], 1e-14, 'base colour mean and hue');
    } finally { lib.dispose(); }
  });
}

test('dark grain/pits and dark staggered joints follow the actual heights and mask, including seams', () => {
  for (const resolution of [128, 256] as const) {
    const lib = createCoupledSurfaceLibrary({ THREE, resolution });
    try {
      for (const kind of COUPLED_SURFACE_KINDS) {
        const source = surfacePixels(kind, { resolution, seed: 'correlation' }), out = lib.get(kind, { seed: 'correlation' });
        const colours = Float64Array.from(source.heights, (_h, i) => linear(out.map.image.data[i * 4] / 255));
        if (kind === 'wood-grain' || kind === 'stone') {
          assert.ok(correlation(source.heights, colours) > 0.97, `${kind}: lower height is darker at the same pixel`);
        } else {
          const joint = (i: number) => source.mask[i] < 0.25, face = (i: number) => source.mask[i] === 1;
          assert.ok(meanWhere(source.heights, joint) < meanWhere(source.heights, face), `${kind}: joints recessed`);
          assert.ok(meanWhere(colours, joint) < meanWhere(colours, face) - 0.015, `${kind}: neutral dark joints align`);
          assert.ok(correlation(source.heights, colours, face) > 0.9, `${kind}: face colour follows face height`);
          assert.ok(correlation(source.mask, colours) > 0.55, `${kind}: mask and albedo have the same course alignment`);
          // Texture borders use the same source field, rather than a separately wrapped colour pattern.
          for (const y of [0, 1, resolution - 2, resolution - 1]) for (const x of [0, 1, resolution - 2, resolution - 1]) {
            const i = y * resolution + x;
            if (source.mask[i] < 0.25) assert.ok(colours[i] < meanWhere(colours, face));
          }
        }
      }
    } finally { lib.dispose(); }
  }
});

test('albedo adds no independent pattern: flat source fields stay flat; shading controls leave colour unchanged', () => {
  const lib = createCoupledSurfaceLibrary({ THREE });
  try {
    for (const kind of COUPLED_SURFACE_KINDS) {
      const opts = { microOnly: true, grainScale: 0, seed: 'flat A' };
      const a = lib.get(kind, opts), b = lib.get(kind, { ...opts, seed: 'flat B' });
      assert.deepEqual(a.map.image.data, b.map.image.data);
      assert.equal(new Set(rgb(a.map.image.data)).size, 1, `${kind}: no invented colour variation`);
      const zeroHeight = lib.get(kind, { microOnly: true, heightScale: 0 });
      assert.equal(new Set(rgb(zeroHeight.map.image.data)).size, 1);
      const full = lib.get(kind, { seed: 'shading' });
      const shading = lib.get(kind, { seed: 'shading', normalStrength: 0, roughnessVariation: 0 });
      assert.deepEqual(full.map.image.data, shading.map.image.data, 'no roughness or strength pattern in colour');
      assert.equal(digest(rgb(full.normalMap.image.data)), digest(rgb(shading.normalMap.image.data)));
      assert.equal(shading.normalScale, 0);
    }
  } finally { lib.dispose(); }
});

test('all three real textures have identical physical UV semantics and shared recipe metadata', () => {
  for (const [anisotropy, expected] of [[0, 1], [2.9, 2], [16, 4]]) {
    const lib = createCoupledSurfaceLibrary({ THREE, resolution: 256, anisotropy });
    try {
      const period: [number, number] = [0.713, 1.091], out = lib.get('brick', { period, seed: 'uv', normalStrength: 0.42 });
      period[0] = 9;
      assert.deepEqual(out.period, [0.713, 1.091], 'caller period is copied');
      assert.ok(Object.isFrozen(out) && Object.isFrozen(out.parameters) && Object.isFrozen(out.period));
      const metadata = out.map.userData.coupledSurface;
      assert.equal(metadata.recipeKey, JSON.stringify({ kind: 'brick', parameters: out.parameters }));
      assert.equal(metadata.recipeKey, out.recipeKey); assert.equal(metadata.signature, out.signature);
      assert.equal(metadata.key, out.key); assert.equal(metadata.recipe, 'surface-coupled-v1');
      assert.equal(metadata.kind, 'brick'); assert.ok(Object.isFrozen(metadata));
      assert.equal(metadata.parameters, out.parameters); assert.equal(metadata.period, out.period);
      assert.equal(metadata.albedoMeanLinear, out.albedoMeanLinear);
      const config = [[out.map, THREE.RGBAFormat, 'SRGB8_ALPHA8', THREE.SRGBColorSpace, 4],
        [out.normalMap, THREE.RGBAFormat, 'RGBA8', THREE.NoColorSpace, 4],
        [out.roughnessMap, THREE.RGFormat, 'RG8', THREE.NoColorSpace, 2]];
      for (const [t, format, internalFormat, colorSpace, channels] of config) {
        assert.equal(t.isDataTexture, true); assert.equal(t.type, THREE.UnsignedByteType);
        assert.equal(t.format, format); assert.equal(t.internalFormat, internalFormat); assert.equal(t.colorSpace, colorSpace);
        assert.equal(t.image.width, 256); assert.equal(t.image.height, 256); assert.equal(t.image.data.byteLength, 256 * 256 * channels);
        assert.equal(t.wrapS, THREE.RepeatWrapping); assert.equal(t.wrapT, THREE.RepeatWrapping);
        assert.equal(t.magFilter, THREE.LinearFilter); assert.equal(t.minFilter, THREE.LinearMipmapLinearFilter);
        assert.equal(t.generateMipmaps, true); assert.equal(t.anisotropy, expected); assert.equal(t.flipY, false);
        assert.equal(t.premultiplyAlpha, false); assert.equal(t.unpackAlignment, 1); assert.ok(t.version > 0);
        assert.equal(t.channel, 0); assert.equal(t.mapping, THREE.UVMapping);
        assert.deepEqual(t.repeat.toArray(), [1, 1]); assert.deepEqual(t.offset.toArray(), [0, 0]);
        assert.deepEqual(t.center.toArray(), [0, 0]); assert.equal(t.rotation, 0); assert.equal(t.matrixAutoUpdate, true);
        assert.equal(t.userData.coupledSurface, metadata); assert.equal(t.userData.signature, out.signature);
        assert.equal(t.userData.period, out.period); assert.equal(t.userData.parameters, out.parameters);
        assert.equal(t.userData.roughnessMean, out.roughnessMean); assert.equal(t.userData.normalScale, out.normalScale);
        t.updateMatrix(); assert.deepEqual(t.matrix.elements.map(n => n === 0 ? 0 : n), [1, 0, 0, 0, 1, 0, 0, 0, 1]);
        for (const [u, v] of [[0.371, 0.619], [1.371, -1.381], [-2.629, 3.619]]) {
          const metres = new THREE.Vector2(u * out.period[0], v * out.period[1]);
          const uv = t.transformUv(metres.divide(new THREE.Vector2(...out.period)));
          near(uv.x, 0.371, 1e-14, 'same physical u, including wrapped tiles');
          near(uv.y, 0.619, 1e-14, 'same physical v, no flip or second period division');
        }
      }
      assert.equal(out.normalMap.userData.packedRoughness, true);
      assert.equal(out.roughnessMap.userData.packedRoughness, false);
    } finally { lib.dispose(); }
  }
});

test('canonical keys reuse sets; seeds, controls, resolution and independent owners remain deterministic', () => {
  const lib = createCoupledSurfaceLibrary({ THREE, resolution: 256 }), other = createCoupledSurfaceLibrary({ THREE, resolution: 256 });
  try {
    const a = lib.get('wood-planks', { seed: 'stable seed', microOnly: true });
    assert.equal(a, lib.get('wood-planks', { joints: false, seed: 'stable seed' }));
    assert.equal(a, lib.get('wood-planks', { ...a.parameters }));
    assert.equal(a, lib.get('wood-planks', { ...a.parameters, seed: a.parameters.seed + 2 ** 32 }));
    assert.equal(a, lib.get('wood-planks', { ...a.parameters, microOnly: true, joints: true }));
    const independent = other.get('wood-planks', { seed: 'stable seed', microOnly: true });
    assert.equal(a.key, independent.key); assert.equal(a.signature, independent.signature);
    for (let i = 0; i < 3; i++) {
      assert.notEqual(maps(a)[i], maps(independent)[i]);
      assert.equal(digest(maps(a)[i].image.data), digest(maps(independent)[i].image.data));
    }
    const different = lib.get('wood-planks', { seed: 'different seed', microOnly: true });
    assert.notEqual(a.key, different.key); assert.notEqual(digest(a.map.image.data), digest(different.map.image.data));
    for (const opts of [{ seed: 32 }, { grainScale: 0.02 }, { heightScale: 0.00004 }, { normalStrength: 0 },
      { roughnessVariation: 0 }, { period: [0.5, 0.9] as [number, number] }, { microOnly: false, joints: true }, { resolution: 128 as const }]) {
      assert.notEqual(a, lib.get('wood-planks', { ...a.parameters, ...opts }));
    }
    const b = lib.get('brick', { resolution: 128 });
    assert.equal(a.map.image.width, 256); assert.equal(b.map.image.width, 128);
    const defaults = lib.get('brick');
    assert.equal(defaults, lib.get('brick', { ...SURFACE_PRESETS.brick, resolution: 256 }));
    const micro = lib.get('siding', { joints: false });
    assert.notEqual(micro.recipeKey, lib.get('siding').recipeKey);
    const before = lib.stats(); before.entries = 999; assert.notEqual(lib.stats().entries, 999, 'stats is a snapshot');
  } finally { lib.dispose(); other.dispose(); }
});

test('64 sets bound all three payloads/mips without evicting live textures; dispose is terminal and idempotent', () => {
  const lib = createCoupledSurfaceLibrary({ THREE }), first = lib.get('wood-grain', { seed: 0 });
  let disposed = 0;
  const observe = (out: ReturnType<typeof lib.get>) => {
    for (const t of maps(out)) t.addEventListener('dispose', () => disposed++);
  };
  observe(first);
  const limit = lib.stats().maxEntries; assert.equal(limit, 64);
  for (let seed = 1; seed < limit; seed++) observe(lib.get('wood-grain', { seed }));
  const full = lib.stats(), mipTexels = 128 ** 2 + 64 ** 2 + 32 ** 2 + 16 ** 2 + 8 ** 2 + 4 ** 2 + 2 ** 2 + 1;
  assert.equal(full.entries, limit); assert.equal(full.textures, limit * 3); assert.equal(full.misses, limit);
  assert.equal(full.bytes, limit * 128 * 128 * 10); assert.equal(full.mipBytes, limit * 10 * mipTexels);
  assert.equal(full.albedoMipBytes, limit * 4 * mipTexels); assert.equal(full.normalMipBytes, limit * 4 * mipTexels);
  assert.equal(full.disposed, false); assert.equal(full.hits, 0);
  assert.throws(() => lib.get('wood-grain', { seed: limit }), /cache is full/);
  assert.equal(disposed, 0, 'overflow does not dispose sets attached to live materials');
  assert.equal(lib.get('wood-grain', { seed: 0 }), first); assert.equal(lib.stats().hits, 1);
  lib.dispose(); lib.dispose(); assert.equal(disposed, limit * 3);
  assert.deepEqual(lib.stats(), { ...full, hits: 1, entries: 0, textures: 0, bytes: 0, mipBytes: 0,
    albedoMipBytes: 0, normalMipBytes: 0, disposed: true });
  assert.throws(() => lib.get('wood-grain'), /is disposed/);
});

test('256-resolution memory accounting includes the albedo sRGB mip chain', () => {
  const lib = createCoupledSurfaceLibrary({ THREE, resolution: 256 });
  try {
    lib.get('stone'); lib.get('brick', { resolution: 128 });
    assert.equal(lib.stats().bytes, 10 * (256 ** 2 + 128 ** 2));
    assert.equal(lib.stats().mipBytes, 10 * ((4 * 256 ** 2 - 1) / 3 + (4 * 128 ** 2 - 1) / 3));
  } finally { lib.dispose(); }
});

test('invalid controls fail before texture allocation and never consume cache entries', () => {
  let allocations = 0;
  class CountedTexture extends THREE.DataTexture { constructor(...args: any[]) { super(...args); allocations++; } }
  const counted = { ...THREE, DataTexture: CountedTexture }, lib = createCoupledSurfaceLibrary({ THREE: counted });
  try {
    for (const opts of [{ resolution: 64 }, { resolution: 512 }, { period: [0, 1] }, { period: [1] }, { period: [NaN, 1] },
      { grainScale: -1 }, { heightScale: Infinity }, { normalStrength: -1 }, { roughnessVariation: 2 },
      { seed: 0.1 }, { seed: {} }, { joints: 0 }, { microOnly: 'yes' }, null]) {
      assert.throws(() => lib.get('stone', opts as any));
    }
    assert.equal(allocations, 0); assert.equal(lib.stats().entries, 0); assert.equal(lib.stats().misses, 0);
    assert.throws(() => createCoupledSurfaceLibrary({ THREE: counted, resolution: 512 as any }), /resolution/);
    for (const anisotropy of [-1, NaN, Infinity]) assert.throws(() => createCoupledSurfaceLibrary({ THREE: counted, anisotropy }), /anisotropy/);
    assert.equal(allocations, 0);
  } finally { lib.dispose(); }
});

test('partial texture construction failures release allocations and leave the library usable', () => {
  for (const failAt of [2, 3]) {
    let calls = 0, disposed = 0;
    class FailingTexture extends THREE.DataTexture {
      constructor(...args: any[]) {
        if (++calls === failAt) throw new Error('texture construction failed');
        super(...args); (this as any).addEventListener('dispose', () => disposed++);
      }
    }
    const lib = createCoupledSurfaceLibrary({ THREE: { ...THREE, DataTexture: FailingTexture } });
    assert.throws(() => lib.get('stone'), /texture construction failed/);
    assert.equal(disposed, failAt - 1); assert.equal(lib.stats().entries, 0);
    assert.equal(lib.stats().bytes, 0); assert.equal(lib.stats().mipBytes, 0); assert.equal(lib.stats().misses, 0);
    lib.get('stone'); assert.equal(lib.stats().entries, 1); assert.equal(lib.stats().textures, 3);
    lib.dispose(); assert.equal(disposed, failAt - 1 + 3);
  }
});
