import { describe, expect, it, vi } from 'vitest';
import { PerspectiveCamera, Vector4, WebGPUCoordinateSystem, WebGLCoordinateSystem } from 'three/webgpu';
import { reverseDepth } from '../src/core/Engine';
import { ExposureController, miredOf, tintOf } from '../src/core/ExposureController';
import { exposureFromEV100, lux } from '../src/core/photometry';
import { kelvinToLinear } from '../src/scene/atmosphere';
import { PerformanceMonitor } from '../src/core/PerformanceMonitor';
import { ResourceScope } from '../src/core/ResourceScope';
import { findMetricViolations } from '../src/core/units';
import { detectTier, isHeadset, isMobile, textureLimits, type DeviceSignals } from '../src/core/detect';
import { resolveFeatures } from '../src/core/features';
import { TIERS } from '../src/core/tiers';
import { QualityManager } from '../src/core/QualityManager';

const desktop: DeviceSignals = { backend: 'webgpu', gpu: 'amd rdna-3 radeon rx 7900 xtx', isFallbackAdapter: false, maxTextureDimension2D: 16384,
  maxStorageBufferBindingSize: 2 ** 31 - 4, mobile: false, headset: false, devicePixelRatio: 1, cssPixels: 2560 * 1440 };

describe('detectTier', () => {
  it.each([
    ['discrete desktop', {}, 2], ['phone', { mobile: true, devicePixelRatio: 3 }, 0], ['flagship phone', { mobile: true, gpu: 'qualcomm adreno (tm) 750' }, 1], ['old phone', { mobile: true, gpu: 'qualcomm adreno (tm) 618' }, 0],
    ['flagship phone on webgl2', { mobile: true, gpu: 'adreno 750', backend: 'webgl2' as const }, 0], ['headset', { headset: true }, 0],
    ['software', { gpu: 'google swiftshader' }, 0], ['fallback adapter', { isFallbackAdapter: true }, 0], ['webgl2', { backend: 'webgl2' as const }, 1],
    ['intel integrated', { gpu: 'intel gen-12lp' }, 1], ['intel arc', { gpu: 'intel arc a770' }, 2], ['radeon igpu', { gpu: 'amd radeon(tm) graphics' }, 1],
    ['small limits', { maxTextureDimension2D: 4096 }, 0], ['5K display', { devicePixelRatio: 2 }, 1], ['four cores', { cores: 4 }, 1], ['little memory', { memory: 4 }, 1],
  ] as const)('%s', (_name, change, tier) => { expect(detectTier({ ...desktop, ...change }).tier).toBe(tier); });

  it('uses the selected GPU’s limits without probing again, and requests at most 32 per stage', async () => {
    const requestAdapter = vi.fn();
    vi.stubGlobal('navigator', { gpu: { requestAdapter } });
    try {
      expect(await textureLimits({ maxSampledTexturesPerShaderStage: 64, maxSamplersPerShaderStage: 16 })).toEqual({ maxSampledTexturesPerShaderStage: 32, maxSamplersPerShaderStage: 16 });
      expect(requestAdapter).not.toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  });
  it('recognises an iPad behind a Mac user agent, and headsets', () => {
    const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
    expect(isMobile({ userAgent: mac, maxTouchPoints: 5 })).toBe(true);
    expect(isMobile({ userAgent: mac, maxTouchPoints: 0 })).toBe(false);
    expect(isHeadset({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64; Quest 3) OculusBrowser/40', maxTouchPoints: 0 })).toBe(true);
  });
});

describe('QualityManager', () => {
  const memory = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };
  const auto = { tier: 2, reason: 'desktop GPU' } as const;

  it('forces tier 0 in XR over a manual choice, then restores it', () => {
    const q = new QualityManager(auto);
    q.setManual(1); q.setPresenting(true);
    expect(q.state).toMatchObject({ tier: 0, source: 'xr' });
    q.setPresenting(false);
    expect(q.state).toMatchObject({ tier: 1, source: 'manual' });
  });
  it('remembers a manual choice and forgets it on automatic', () => {
    const store = memory();
    new QualityManager(auto, store).setManual(0);
    const again = new QualityManager(auto, store);
    expect(again.tier).toBe(0);
    again.setManual(null);
    expect(new QualityManager(auto, store).state).toMatchObject({ tier: 2, source: 'auto' });
  });
  it('keeps a tier that came with the address for this visit only', () => {
    const store = memory(), manager = new QualityManager(auto, store);
    manager.setManual(1);
    manager.setManual(0, false);
    expect(manager.state).toMatchObject({ tier: 0, source: 'manual' });
    expect(new QualityManager(auto, store).tier).toBe(1);
  });
  const feed = (q: QualityManager, ms: number, n: number) => { for (let i = 0; i < n; i++) q.recordWindow(ms); };
  /** Windows from a GPU whose frame takes `ms` at full resolution. */
  const draw = (q: QualityManager, ms: number, n: number) => { for (let i = 0; i < n; i++) q.recordWindow(ms * q.state.renderScale ** 2); };
  it('lowers resolution first, then the tier', () => {
    const q = new QualityManager(auto);
    draw(q, 60, 2); expect(q.state).toMatchObject({ tier: 2, renderScale: 0.9 });
    draw(q, 60, 4); expect(q.state).toMatchObject({ tier: 2, renderScale: 0.7 });
    draw(q, 60, 2); expect(q.state).toMatchObject({ tier: 1, renderScale: 1 });
  });
  it('gives resolution back when it was not the limit, then draws every other frame', () => {
    const q = new QualityManager({ tier: 0, reason: 'mobile browser' });
    feed(q, 25, 2); expect(q.state.renderScale).toBe(0.9);
    feed(q, 25, 1); expect(q.state).toMatchObject({ renderScale: 1, halfRate: false });
    feed(q, 25, 2); expect(q.state).toMatchObject({ tier: 0, renderScale: 1, halfRate: true });
    feed(q, 33, 9); expect(q.state).toMatchObject({ renderScale: 1, halfRate: true });
    q.setManual(0); expect(q.state.halfRate).toBe(false);
  });
  it('keeps a manual tier but still scales resolution', () => {
    const q = new QualityManager(auto); q.setManual(2); draw(q, 50, 40);
    expect(q.state).toMatchObject({ tier: 2, renderScale: 0.7, halfRate: true });
  });
  it('does not halve frames that come at half rate already', () => {
    const q = new QualityManager({ tier: 0, reason: 'mobile browser' }); feed(q, 33.4, 40);
    expect(q.state).toMatchObject({ tier: 0, renderScale: 1, halfRate: false });
  });
  it('changes nothing when the browser holds the frames back, as a phone does that saves its battery', () => {
    const q = new QualityManager(auto);
    for (let i = 0; i < 40; i++) q.recordWindow(33.4, 9);
    expect(q.state).toMatchObject({ tier: 2, renderScale: 1, halfRate: false });
    for (let i = 0; i < 2; i++) q.recordWindow(33.4, 24);
    expect(q.state.renderScale).toBe(0.9);
    for (let i = 0; i < 6; i++) q.recordWindow(33.4, 9);
    expect(q.state.renderScale).toBe(1);
  });
  it('raises resolution when steady, and waits longer after a failed try', () => {
    const q = new QualityManager(auto); feed(q, 30, 2);
    feed(q, 16.7, 6); expect(q.state.renderScale).toBe(1);
    feed(q, 30, 1); expect(q.state.renderScale).toBe(0.9);
    feed(q, 16.7, 6); expect(q.state.renderScale).toBe(0.9);
    feed(q, 16.7, 6); expect(q.state.renderScale).toBe(1);
  });
  it('holds resolution fixed in XR', () => {
    const q = new QualityManager(auto); feed(q, 30, 2); q.setPresenting(true); feed(q, 60, 20);
    expect(q.state).toMatchObject({ tier: 0, renderScale: 1 });
    q.setPresenting(false); expect(q.state.renderScale).toBe(0.9);
  });
  it('survives storage that throws', () => {
    const fail = () => { throw new Error('denied'); };
    const q = new QualityManager(auto, { getItem: fail, setItem: fail, removeItem: fail });
    q.setManual(1);
    expect(q.tier).toBe(1);
  });
});

describe('PerformanceMonitor', () => {
  it('reports medians per window and ignores stalls', () => {
    const m = new PerformanceMonitor(), seen: number[] = []; m.onWindow((ms) => seen.push(ms));
    let t = 0; const step = (ms: number) => { t += ms; m.frame(t, { drawCalls: 7, triangles: 9 }); };
    step(1); step(4000); for (let i = 0; i < 90; i++) step(i % 30 === 0 ? 60 : 16);
    expect(seen).toEqual([16]);
    const works: (number | null)[] = []; m.onWindow((_, work) => works.push(work));
    for (const ms of [5, 9, 7]) m.work(ms);
    for (let i = 0; i < 180; i++) step(16);
    expect(works).toEqual([7, null]);
    expect(m.stats).toMatchObject({ frameMs: 16, drawCalls: 7, triangles: 9 }); expect(m.stats.fps).toBeGreaterThan(50);
  });
});

describe('ExposureController', () => {
  const scene = { outdoorLux: 100_000, indoorLux: 600 };
  it('places a sunlit white wall near display white at the outdoor exposure', () => {
    const c = new ExposureController(scene);
    expect(c.ev100).toBeCloseTo(15.3, 1);
    const white = lux(scene.outdoorLux) * 0.8 / Math.PI * exposureFromEV100(c.ev100);
    expect(white).toBeGreaterThan(0.4); expect(white).toBeLessThan(1);
  });
  it('is independent of frame rate and adapts faster to light', () => {
    const run = (steps: number) => { const c = new ExposureController(scene); c.setIndoorness(1); for (let i = 0; i < steps; i++) c.update(1 / steps); return c.ev100; };
    expect(run(90)).toBeCloseTo(run(30), 6);
    const c = new ExposureController(scene); c.setIndoorness(1); c.settle(); const inside = c.ev100;
    c.setIndoorness(0); c.update(0.35); const toLight = c.ev100 - inside;
    c.settle(); const outside = c.ev100; c.setIndoorness(1); c.update(0.35);
    expect(toLight).toBeGreaterThan(outside - c.ev100);
  });
});

describe('the eye and the hour', () => {
  const noon = { outdoorLux: 80_000, indoorLux: 400 }, dusk = { outdoorLux: 40, indoorLux: 120 }, color = [1, 1, 1] as const;
  it('keeps up with the hour at once, outdoors and in a room', () => {
    const open = new ExposureController(noon); open.setCompensation(1.2);
    open.settle(); open.setScene(dusk, -2.4); open.setCompensation(-1.2);
    expect(open.ev100).toBeCloseTo(open.targetEV, 9);
    const room = new ExposureController(noon); room.setIndoorness(1); room.setRoom({ lux: 500, color }); room.settle();
    room.setScene(dusk); room.setRoom({ lux: 90, color: [1.4, 1, 0.6] }, true);
    expect(room.ev100).toBeCloseTo(room.targetEV, 9);
  });
  it('takes its time in another room, and is not hurried by the hour', () => {
    const eye = new ExposureController(noon); eye.setIndoorness(1); eye.setRoom({ lux: 2000, color }); eye.settle();
    eye.setRoom({ lux: 100, color });
    const behind = eye.ev100 - eye.targetEV;
    expect(behind).toBeGreaterThan(1);
    eye.setScene({ outdoorLux: 60_000, indoorLux: 300 });
    expect(eye.ev100 - eye.targetEV).toBeCloseTo(behind, 9);
  });
});

describe('ResourceScope', () => {
  it('releases once, in reverse, past a failure', () => {
    const order: number[] = []; const s = new ResourceScope(); const twice = { dispose: vi.fn() };
    s.own(twice); s.own(twice); s.defer(() => order.push(1)); s.defer(() => { throw new Error('x'); }); s.defer(() => order.push(3));
    expect(() => s.dispose()).toThrow(AggregateError); s.dispose();
    expect(order).toEqual([3, 1]); expect(twice.dispose).toHaveBeenCalledTimes(1);
  });
});

it('reports metric violations', () => {
  expect(findMetricViolations({ name: 'ok', ceilingHeight: 3.2, doorHeights: [2.4], counterHeights: [0.9] })).toEqual([]);
  expect(findMetricViolations({ name: 'bad', ceilingHeight: 2.8, doorHeights: [2.1], counterHeights: [NaN] })).toHaveLength(3);
});

describe('resolveFeatures', () => {
  it('never allows screen-space raymarching in XR or on mobile, at any tier', () => {
    for (const tier of TIERS) {
      expect(resolveFeatures(tier, { presenting: false, mobile: true }).screenSpace).toBeNull();
      expect(resolveFeatures(tier, { presenting: true, mobile: false })).toMatchObject({ screenSpace: null, ambientOcclusion: null, planarReflection: null, bloom: null });
    }
    expect(resolveFeatures(2, { presenting: false, mobile: false }).screenSpace).not.toBeNull();
  });
  it('keeps parallax within 4-6 steps and faded by 10 m', () => {
    for (const tier of TIERS) { const f = resolveFeatures(tier, { presenting: false, mobile: false }); expect(f.parallaxSteps).toBeGreaterThanOrEqual(4); expect(f.parallaxSteps).toBeLessThanOrEqual(6); expect(f.parallaxFadeEnd).toBeLessThanOrEqual(10); }
  });
});

describe('white balance', () => {
  const lamp = kelvinToLinear(2700), green = [lamp[0], lamp[1] * 1.15, lamp[2]] as const;
  const balanceIn = (color: readonly [number, number, number]): readonly [number, number, number] => {
    const c = new ExposureController({ outdoorLux: 1000, indoorLux: 100 });
    c.setIndoorness(1); c.setRoom({ lux: 100, color }); c.settle();
    return c.balance;
  };
  it('reads the temperature and the tint of light apart', () => {
    expect(1e6 / miredOf(lamp)).toBeCloseTo(2700, -2);
    expect(tintOf(lamp)).toBeCloseTo(0, 2);
    expect(tintOf(green)).toBeCloseTo(Math.log(1.15), 2);
    expect(tintOf([0.1, 1, 0.1])).toBe(0.25);
  });
  it('takes most of a green cast out and keeps white as bright as it was', () => {
    const plain = balanceIn(lamp), tinted = balanceIn(green);
    expect(tinted[1] / Math.sqrt(tinted[0] * tinted[2])).toBeLessThan(plain[1] / Math.sqrt(plain[0] * plain[2]));
    expect(plain[2]).toBeGreaterThan(plain[0]);
  });
});

describe('reversed depth', () => {
  it.each([['WebGPU', WebGPUCoordinateSystem, true], ['WebGL', WebGLCoordinateSystem, false]] as const)('maps near to 1 and far to 0 from the %s range, once', (_name, system, zeroToOne) => {
    const camera = new PerspectiveCamera(60, 1.5, 0.1, 500), depthAt = (z: number): number => { const p = new Vector4(0.3, 0.2, -z, 1).applyMatrix4(camera.projectionMatrix); return p.z / p.w; };
    camera.coordinateSystem = system; camera.updateProjectionMatrix();
    for (let i = 0; i < 2; i++) {
      reverseDepth(camera.projectionMatrix, zeroToOne);
      expect(depthAt(0.1)).toBeCloseTo(1, 5); expect(depthAt(500)).toBeCloseTo(0, 5); expect(depthAt(5)).toBeGreaterThan(depthAt(50));
    }
  });
});
