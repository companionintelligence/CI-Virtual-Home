// @check-house node-test
// @check-house quick
// CPU only: real THREE.DataTextures, never a renderer, canvas, GPU, or asset build.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { createSurfaceNoiseLibrary, SURFACE_PRESETS, surfaceHeightSampler, surfacePixels } from '../assets/surface-noise.ts';
import type { SurfaceKind } from '../assets/surface-noise.ts';

const kinds = Object.keys(SURFACE_PRESETS) as SurfaceKind[];
const bytesOf = (a: Uint8Array) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
const rgbOf = (a: Uint8Array) => a.filter((_, i) => i % 4 !== 3);
function near(a: number, b: number, tolerance: number, why: string) {
  assert.ok(Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance, `${why}: ${a} vs ${b}`);
}
function energy(p: ReturnType<typeof surfacePixels>) {
  let x = 0, y = 0;
  for (let i = 0; i < p.normal.length; i += 4) {
    x += (p.normal[i] - 127.5) ** 2; y += (p.normal[i + 1] - 127.5) ** 2;
  }
  return [x, y];
}

test('all thirteen presets have immutable physical defaults, including powder coat and leather', () => {
  assert.deepEqual(kinds, ['wood-grain', 'wood-planks', 'brushed-metal', 'fabric-smooth', 'fabric-rough',
    'plastic', 'powder-coat', 'brick', 'stone', 'siding', 'paint', 'ceramic', 'leather']);
  assert.ok(Object.isFrozen(SURFACE_PRESETS));
  for (const p of Object.values(SURFACE_PRESETS)) {
    assert.ok(Object.isFrozen(p) && Object.isFrozen(p.period));
    assert.equal(p.resolution, 128);
    assert.ok(p.period.every(n => n > 0) && p.heightScale <= 0.0007 && p.normalStrength < 0.5);
    assert.equal(p.microOnly, false); assert.equal(p.joints, true);
  }
  const p = SURFACE_PRESETS['powder-coat'];
  assert.deepEqual(p.period, [0.012, 0.012]);
  assert.equal(p.grainScale, 0.00035); assert.equal(p.heightScale, 0.000018); assert.equal(p.normalStrength, 0.3);
});

for (const kind of kinds) {
  test(`${kind}: deterministic height-only RGBA8 normals, packed G, exact positive roughness mean`, () => {
    const a = surfacePixels(kind, { seed: 'repeatable' }), b = surfacePixels(kind, { seed: 'repeatable' });
    assert.deepEqual(a, b);
    assert.notDeepEqual(a.heights, surfacePixels(kind, { seed: 'another seed' }).heights);
    assert.ok(a.normal instanceof Uint8Array && a.roughness instanceof Uint8Array);
    assert.ok(a.heights instanceof Float32Array && a.mask instanceof Float32Array);
    assert.equal(a.width, 128); assert.equal(a.height, 128);
    assert.equal(a.normal.byteLength, 128 * 128 * 4); assert.equal(a.roughness.byteLength, 128 * 128 * 2);
    assert.equal(a.packedRoughness, true); assert.equal(a.normalScale, a.parameters.normalStrength);
    assert.ok(!('map' in a), 'no albedo');
    const W = a.width, [pu, pv] = a.period;
    let sum = 0, min = 255, max = 0;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, j = i * 4, g = a.roughness[i * 2 + 1];
      assert.equal(a.normal[j + 3], g); assert.equal(a.roughness[i * 2], 0);
      assert.ok(g > 0 && g <= 255); sum += g; min = Math.min(min, g); max = Math.max(max, g);
      assert.ok(Number.isFinite(a.heights[i]) && a.mask[i] >= 0 && a.mask[i] <= 1);
      const nx = a.normal[j] / 127.5 - 1, ny = a.normal[j + 1] / 127.5 - 1, nz = a.normal[j + 2] / 127.5 - 1;
      assert.ok(nz > 0); near(Math.hypot(nx, ny, nz), 1, 0.007, 'unit length after UNORM8 quantisation');
      // Check every texel, including both seams; this also catches swapped normal axes/signs.
      const dx = (a.heights[y * W + (x + 1) % W] - a.heights[y * W + (x + W - 1) % W]) / (2 * pu / W);
      const dy = (a.heights[((y + 1) % W) * W + x] - a.heights[((y + W - 1) % W) * W + x]) / (2 * pv / W);
      const len = Math.hypot(dx, dy, 1);
      assert.equal(a.normal[j], Math.round((0.5 - 0.5 * dx / len) * 255));
      assert.equal(a.normal[j + 1], Math.round((0.5 - 0.5 * dy / len) * 255));
      assert.equal(a.normal[j + 2], Math.round((0.5 + 0.5 / len) * 255));
    }
    assert.equal(a.roughnessMean, sum / (255 * W * W));
    near(a.roughnessMean, 0.85, 0.002, 'centred multiplier');
    assert.ok(max > min, 'positive variation');
    near(sum / (255 * W * W * a.roughnessMean), 1, 1e-14, 'caller mean compensation');
  });
}

test('presets produce distinct normal RGB fields and directional wood, brushing and weave', () => {
  const fields = kinds.map(kind => rgbOf(surfacePixels(kind, { seed: 7, microOnly: true }).normal));
  for (let i = 0; i < fields.length; i++) for (let j = i + 1; j < fields.length; j++) {
    assert.ok(!bytesOf(fields[i]).equals(bytesOf(fields[j])), `${kinds[i]} must differ from ${kinds[j]}`);
  }
  const [wx, wy] = energy(surfacePixels('wood-grain'));
  const [mx, my] = energy(surfacePixels('brushed-metal'));
  const [fx, fy] = energy(surfacePixels('fabric-smooth'));
  assert.ok(wx > wy * 3, 'wood runs along v');
  assert.ok(my > mx * 3, 'brushing runs along u');
  assert.ok(fx > 128 * 128 && fy > 128 * 128 && fx / fy > 0.5 && fx / fy < 2, 'warp and weft');
});

test('height and derivatives are periodic in metres across +/- whole tiles, including staggered joints', () => {
  for (const kind of kinds) for (const microOnly of [false, true]) {
    const defaults = SURFACE_PRESETS[kind], period: [number, number] = [defaults.period[0] * 1.13, defaults.period[1] * 0.87];
    const h = surfaceHeightSampler(kind, { seed: 29, period, grainScale: defaults.grainScale * 0.83, microOnly });
    const [pu, pv] = period, ex = pu * 1e-6, ey = pv * 1e-6;
    const dx = (x: number, y: number) => (h(x + ex, y) - h(x - ex, y)) / (2 * ex);
    const dy = (x: number, y: number) => (h(x, y + ey) - h(x, y - ey)) / (2 * ey);
    for (const [u, v] of [[0, 0], [0, 0.37], [0.37, 0], [0.5, 0.25], [0.381, 0.629], [-0.23, -1.17]]) {
      const x = u * pu, y = v * pv;
      for (const [a, b] of [[pu, 0], [0, pv], [-pu, -pv]]) {
        near(h(x, y), h(x + a, y + b), 1e-11, `${kind} tile height`);
        near(dx(x, y), dx(x + a, y + b), 1e-7, `${kind} tile dx`);
        near(dy(x, y), dy(x + a, y + b), 1e-7, `${kind} tile dy`);
      }
    }
    // Independent one-sided derivatives at a seam (not simply the same wrapped query twice).
    for (const u of [0, 0.217, 0.5, 0.917]) {
      const x = u * pu, y = u * pv;
      near((h(0, y) - h(-ex, y)) / ex, (h(ex, y) - h(0, y)) / ex, 0.002, `${kind} seam dx continuity`);
      near((h(x, 0) - h(x, -ey)) / ey, (h(x, ey) - h(x, 0)) / ey, 0.002, `${kind} seam dy continuity`);
    }
  }
});

test('zero controls, physical scaling and resolution have independent, explicit effects', () => {
  for (const kind of kinds) {
    const flat = surfacePixels(kind, { heightScale: 0 });
    assert.ok(flat.heights.every(h => h === 0));
    for (let j = 0; j < flat.normal.length; j += 4) assert.deepEqual(Array.from(flat.normal.subarray(j, j + 3)), [128, 128, 255]);
    const zero = surfacePixels(kind, { grainScale: 0, microOnly: true, roughnessVariation: 0, normalStrength: 0 });
    assert.ok(zero.heights.every(h => h === 0) && zero.mask.every(m => m === 1));
    assert.equal(zero.normalScale, 0);
    assert.ok(zero.roughness.every((g, i) => g === (i % 2 ? 217 : 0)));
    assert.ok(zero.normal.every((g, i) => i % 4 !== 3 || g === 217));
    assert.equal(zero.roughnessMean, 217 / 255);
  }
  const a = surfacePixels('powder-coat'), p = a.parameters;
  const strength = surfacePixels('powder-coat', { normalStrength: 0 });
  assert.deepEqual(strength.normal, a.normal); assert.equal(strength.normalScale, 0, 'strength applies once via scale');
  const noVariation = surfacePixels('powder-coat', { roughnessVariation: 0 });
  assert.deepEqual(rgbOf(noVariation.normal), rgbOf(a.normal), 'packing roughness leaves normal RGB unchanged');
  const tall = surfacePixels('powder-coat', { heightScale: p.heightScale * 2 });
  const wide = surfacePixels('powder-coat', { period: [p.period[0] * 2, p.period[1] * 2], grainScale: p.grainScale * 2 });
  for (let i = 0; i < a.heights.length; i++) {
    assert.equal(tall.heights[i], a.heights[i] * 2); assert.equal(wide.heights[i], a.heights[i]);
  }
  assert.ok(energy(tall)[0] > energy(a)[0] && energy(wide)[0] < energy(a)[0], 'height and physical spacing change slopes');
  assert.notDeepEqual(a.heights, surfacePixels('powder-coat', { grainScale: p.grainScale * 2 }).heights);
  const nearPixels = surfacePixels('powder-coat', { resolution: 256, roughnessVariation: 1 });
  assert.equal(nearPixels.normal.byteLength, 256 * 256 * 4);
  assert.equal(nearPixels.roughness.byteLength, 256 * 256 * 2);
  const h128 = surfaceHeightSampler('powder-coat'), h256 = surfaceHeightSampler('powder-coat', { resolution: 256 });
  assert.equal(h128(0.00373, -0.00691), h256(0.00373, -0.00691), 'resolution does not change the continuous surface');
  near(nearPixels.roughnessMean, 0.85, 0.002, 'maximum variation stays centred');
});

test('microOnly / joints:false suppress macro relief with identical fine detail and distinct cache parameters', () => {
  for (const kind of ['wood-planks', 'brick', 'siding', 'stone'] as SurfaceKind[]) {
    const full = surfacePixels(kind), micro = surfacePixels(kind, { microOnly: true });
    assert.notDeepEqual(full.heights, micro.heights);
    assert.deepEqual(micro, surfacePixels(kind, { joints: false }));
    assert.ok(micro.mask.every(m => m === 1));
    assert.equal(micro.parameters.microOnly, true); assert.equal(micro.parameters.joints, false);
    const h = surfaceHeightSampler(kind, { microOnly: true }), p = micro.parameters;
    const rms = (a: Float32Array) => Math.sqrt(a.reduce((sum, x) => sum + x * x, 0) / a.length);
    assert.ok(rms(micro.heights) < rms(full.heights) * 0.7, `${kind} macro relief removed`);
    near(micro.heights[0], h(p.period[0] / 256, p.period[1] / 256), 1e-10, 'CPU height samples agree');
    if (kind !== 'stone') {
      assert.ok(full.mask.some(m => m < 0.2) && full.mask.some(m => m === 1));
      const noGrain = surfacePixels(kind, { grainScale: 0 });
      assert.ok(noGrain.heights.some(h => h !== 0), 'grainScale:0 retains full-mode structural joints');
    }
  }
});

test('running bond / plank / siding offsets repeat cleanly without changing neighbouring course alignment', () => {
  const joints = (kind: SurfaceKind) => {
    const p = SURFACE_PRESETS[kind]; return surfaceHeightSampler(kind, { grainScale: 0, heightScale: 1, normalStrength: 0, period: p.period });
  };
  const brick = joints('brick'), [bu, bv] = SURFACE_PRESETS.brick.period;
  near(brick(0, bv / 8), -1, 1e-10, 'even brick row head joint');
  assert.ok(brick(0, 3 * bv / 8) > -0.1, 'odd row offset at even-row joint');
  near(brick(bu / 4, 3 * bv / 8), -1, 1e-10, 'odd brick row head joint');
  const wood = joints('wood-planks'), [wu, wv] = SURFACE_PRESETS['wood-planks'].period;
  near(wood(wu / 4, 0), -1, 1e-10, 'first plank end');
  assert.ok(wood(3 * wu / 4, 0) > -0.1, 'neighbouring plank end staggered');
  near(wood(3 * wu / 4, wv / 4), -1, 1e-10, 'neighbouring plank end');
  const siding = joints('siding'), [su, sv] = SURFACE_PRESETS.siding.period;
  near(siding(0, sv / 8), -0.7, 1e-10, 'first siding butt');
  assert.ok(siding(0, 3 * sv / 8) > -0.1, 'next siding butt staggered');
  near(siding(su / 4, 3 * sv / 8), -0.7, 1e-10, 'next siding butt');
});

test('real DataTextures use actual RGBA8 / RG8 types, packed alpha, repeat, linear mips and capped anisotropy', () => {
  for (const [requested, expected] of [[0, 1], [2.9, 2], [16, 4]]) {
    const lib = createSurfaceNoiseLibrary({ THREE, anisotropy: requested });
    const out = lib.get('powder-coat'), cpu = surfacePixels('powder-coat');
    assert.equal(out.packedRoughness, true); assert.equal(out.roughnessMean, cpu.roughnessMean);
    assert.deepEqual(out.normalMap.image.data, cpu.normal); assert.deepEqual(out.roughnessMap.image.data, cpu.roughness);
    assert.ok(!('map' in out) && !('heights' in out), 'library retains only the two texture payloads');
    for (const [map, format, internal, channels] of [[out.normalMap, THREE.RGBAFormat, 'RGBA8', 4], [out.roughnessMap, THREE.RGFormat, 'RG8', 2]]) {
      assert.equal(map.isDataTexture, true); assert.equal(map.format, format); assert.equal(map.internalFormat, internal);
      assert.equal(map.type, THREE.UnsignedByteType); assert.equal(map.colorSpace, THREE.NoColorSpace);
      assert.equal(map.image.data.byteLength, 128 * 128 * channels);
      assert.equal(map.wrapS, THREE.RepeatWrapping); assert.equal(map.wrapT, THREE.RepeatWrapping);
      assert.equal(map.magFilter, THREE.LinearFilter); assert.equal(map.minFilter, THREE.LinearMipmapLinearFilter);
      assert.equal(map.generateMipmaps, true); assert.equal(map.anisotropy, expected);
      assert.equal(map.flipY, false); assert.equal(map.premultiplyAlpha, false); assert.equal(map.unpackAlignment, 1); assert.ok(map.version > 0);
      assert.deepEqual(map.userData.period, out.period); assert.equal(map.userData.roughnessMean, out.roughnessMean);
    }
    assert.equal(out.normalMap.userData.packedRoughness, true);
    lib.dispose();
  }
});

test('canonical cache keys reuse maps, separate modes / controls / libraries and honour per-call resolution', () => {
  const lib = createSurfaceNoiseLibrary({ THREE, resolution: 256 });
  const a = lib.get('wood-planks', { microOnly: true, seed: 31 });
  assert.equal(a, lib.get('wood-planks', { seed: 31, joints: false }));
  assert.equal(a, lib.get('wood-planks', { ...a.parameters }));
  assert.equal(a.normalMap.image.width, 256);
  assert.notEqual(a, lib.get('wood-planks', { seed: 31 }));
  assert.notEqual(a, lib.get('wood-planks', { seed: 31, microOnly: true, resolution: 128 }));
  for (const opts of [{ seed: 32 }, { grainScale: 0.02 }, { heightScale: 0.00004 }, { normalStrength: 0 },
    { roughnessVariation: 0 }, { period: [0.5, 0.9] as [number, number] }]) {
    assert.notEqual(a, lib.get('wood-planks', { seed: 31, microOnly: true, ...opts }));
  }
  const other = createSurfaceNoiseLibrary({ THREE, resolution: 256 });
  const independent = other.get('wood-planks', { seed: 31, microOnly: true });
  assert.notEqual(a.normalMap, independent.normalMap); assert.deepEqual(a.normalMap.image.data, independent.normalMap.image.data);
  assert.ok(Object.isFrozen(a) && Object.isFrozen(a.parameters) && Object.isFrozen(a.period));
  lib.dispose(); other.dispose();
});

test('cache memory is bounded without evicting live maps; dispose is terminal and releases each map once', () => {
  const lib = createSurfaceNoiseLibrary({ THREE }), first = lib.get('plastic', { seed: 0 });
  let disposed = 0;
  const observe = (out: ReturnType<typeof lib.get>) => {
    out.normalMap.addEventListener('dispose', () => disposed++);
    out.roughnessMap.addEventListener('dispose', () => disposed++);
  };
  observe(first);
  const limit = lib.stats().maxEntries;
  for (let seed = 1; seed < limit; seed++) observe(lib.get('plastic', { seed }));
  const full = lib.stats();
  assert.equal(full.entries, limit); assert.equal(full.textures, limit * 2);
  assert.equal(full.bytes, limit * 128 * 128 * 6);
  assert.equal(full.mipBytes, limit * 6 * (128 ** 2 + 64 ** 2 + 32 ** 2 + 16 ** 2 + 8 ** 2 + 4 ** 2 + 2 ** 2 + 1));
  assert.equal(full.misses, limit); assert.equal(full.disposed, false);
  assert.throws(() => lib.get('plastic', { seed: limit }), /cache is full/);
  assert.equal(lib.get('plastic', { seed: 0 }), first); assert.equal(lib.stats().hits, 1);
  assert.equal(disposed, 0, 'maps held by materials remain usable at the bound');
  lib.dispose(); lib.dispose();
  assert.equal(disposed, limit * 2);
  assert.deepEqual(lib.stats(), { ...full, hits: 1, entries: 0, textures: 0, bytes: 0, mipBytes: 0, normalMipBytes: 0, disposed: true });
  assert.throws(() => lib.get('plastic'), /is disposed/);
});

test('invalid controls fail before allocating textures', () => {
  const lib = createSurfaceNoiseLibrary({ THREE });
  assert.throws(() => lib.get('__proto__'), /Unknown surface kind/);
  for (const opts of [{ resolution: 64 }, { period: [0, 1] }, { period: [1] }, { period: [Infinity, 1] },
    { grainScale: -1 }, { heightScale: NaN }, { normalStrength: -1 }, { roughnessVariation: 2 },
    { seed: 0.1 }, { joints: 0 }, { microOnly: 'yes' }]) {
    assert.throws(() => lib.get('paint', opts as any));
  }
  assert.equal(lib.stats().entries, 0); assert.equal(lib.stats().bytes, 0);
  assert.throws(() => createSurfaceNoiseLibrary({ THREE, resolution: 64 as any }));
  assert.throws(() => createSurfaceNoiseLibrary({ THREE, anisotropy: NaN }));
  assert.throws(() => surfaceHeightSampler('paint')(Infinity, 0));
  lib.dispose();
});
