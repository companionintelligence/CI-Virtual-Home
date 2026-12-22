#!/usr/bin/env -S node --experimental-strip-types
/** Full-viewer surface audit. No browser is launched without --parent-ready.
 * node --experimental-strip-types scripts/audit-featured-surfaces.mts --plan
 * node --experimental-strip-types scripts/audit-featured-surfaces.mts --self-test
 * PORTAL_GL=default node --experimental-strip-types scripts/audit-featured-surfaces.mts --parent-ready
 * Only this script and featured-surfaces-2026-12-20/{renders,benchmark.json,render-audit.json} are owned here.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { LAUNCH_ARGS, loadPlaywright, ROOT, serve, stubGoogleFonts } from './portal-lib.mts';

type Data = Record<string, any>;
type Version = 'before' | 'after';
type Shot = 'orbit' | 'walkthrough' | 'core-orbit';
type Gate = { name: string; pass: boolean; detail?: any };
type Profile = { id: 'desktop' | 'mobile'; width: number; height: number; dpr: number; cpuRate: number };
type Subject = { house: string; profile: Profile };
type Session = { version: Version; page: any; context: any; diagnostics: Data[] };

export const HOUSES = ['lakecabin', 'aurora', 'seraphine', 'studio-loft', 'mesamariposa'] as const;
export const PROFILES: Profile[] = [
  { id: 'desktop', width: 1280, height: 800, dpr: 1, cpuRate: 1 },
  { id: 'mobile', width: 390, height: 844, dpr: 2, cpuRate: 4 },
];
const SHOTS: Shot[] = ['orbit', 'walkthrough', 'core-orbit'];
const VERSIONS: Version[] = ['before', 'after'];
const ORDER: Version[] = ['before', 'after', 'after', 'before'];
const OUT = path.join(ROOT, 'reference/design/featured-surfaces-2026-12-20');
const CONFIG = {
  t: .45, warmupFrames: 30, samplesPerRun: 30, runsPerVersion: 2, rendersPerFrame: 1,
  readyTimeoutMs: 90_000, operationTimeoutMs: 30_000, trialTimeoutMs: 120_000,
  caseTimeoutMs: 600_000, totalTimeoutMs: 3_600_000, queryTimeoutMs: 5_000,
  maxPendingQueries: 8, bevelBoundsTolerance: 1e-6,
  // Parent approved this tolerance for geometry-derived Core hero framing.
  abCameraTolerance: 1e-5,
  gpuRegressionMs: 1.5, gpuRegressionFraction: .15, drawCallRegressionFraction: .05,
};

export function trialOrder(repeats = 1): Version[] {
  assert(Number.isInteger(repeats) && repeats >= 1 && repeats <= 4, '--repeats must be an integer from 1 through 4');
  return Array.from({ length: repeats }, () => ORDER).flat();
}

function outputNames(suffix?: string) {
  assert(!suffix || (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(suffix) && suffix.length <= 64), 'Invalid --out-suffix');
  return {
    benchmark: `benchmark${suffix ? `-${suffix}` : ''}.json`,
    renderAudit: `render-audit${suffix ? `-${suffix}` : ''}.json`,
    renderDirectory: suffix ? `renders/${suffix}` : 'renders',
  };
}

export function summary(values: number[]) {
  if (!values.length) return null;
  assert(values.every(v => Number.isFinite(v) && v >= 0), 'Invalid timing sample');
  const sorted = [...values].sort((a, b) => a - b);
  const quantile = (p: number) => {
    const i = (sorted.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
  };
  return { samples: sorted.length, median: quantile(.5), p95: quantile(.95), min: sorted[0], max: sorted.at(-1) };
}

function numbers(value: any): number[] | null {
  const array = value?.elements ?? value;
  if (!Array.isArray(array) && !ArrayBuffer.isView(array)) return null;
  const result = Array.from(array as ArrayLike<number>);
  return result.every(v => typeof v === 'number' && Number.isFinite(v)) ? result : null;
}

export function cameraMatrices(camera: Data): Record<string, number[]> {
  assert(camera && typeof camera === 'object', 'API metrics must include camera');
  if (Array.isArray(camera) || ArrayBuffer.isView(camera)) {
    // Parent contract: position(3), quaternion(4), projectionMatrix(16).
    const packed = numbers(camera);
    assert(packed?.length === 23, 'Camera must contain 23 finite pose/projection numbers');
    const [px, py, pz, x, y, z, w] = packed;
    const x2 = x + x, y2 = y + y, z2 = z + z;
    const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2;
    const wx = w * x2, wy = w * y2, wz = w * z2;
    // THREE.Matrix4.compose(position, quaternion, unitScale), column-major.
    const world = [1 - yy - zz, xy + wz, xz - wy, 0,
      xy - wz, 1 - xx - zz, yz + wx, 0,
      xz + wy, yz - wx, 1 - xx - yy, 0, px, py, pz, 1];
    return { world, projection: packed.slice(7) };
  }
  const matrices: Record<string, number[]> = {};
  const aliases = {
    world: ['matrixWorld', 'worldMatrix', 'world'],
    view: ['matrixWorldInverse', 'viewMatrix', 'view'],
    projection: ['projectionMatrix', 'projection'],
    projectionInverse: ['projectionMatrixInverse', 'projectionInverse'],
  };
  for (const [name, keys] of Object.entries(aliases)) {
    const value = keys.map(key => camera[key] ?? camera.matrices?.[key]).find(v => v !== undefined);
    if (value !== undefined) {
      const array = numbers(value);
      assert(array?.length === 16, `Nonfinite or missing 4x4 camera ${name} matrix`);
      matrices[name] = array;
    }
  }
  assert(matrices.world || matrices.view, 'Camera must expose a world or view matrix');
  assert(matrices.projection, 'Camera must expose a projection matrix');
  const finite = (value: any): boolean => {
    if (typeof value === 'number') return Number.isFinite(value);
    if (value === '__NONFINITE__') return false;
    if (value && typeof value === 'object') return Object.values(value).every(finite);
    return true;
  };
  assert(finite(camera), 'Nonfinite camera data');
  return matrices;
}

export function compareMatrices(before: Record<string, number[]>, after: Record<string, number[]>, tolerance = 0) {
  const keys = Object.keys(before).sort();
  const sameKeys = JSON.stringify(keys) === JSON.stringify(Object.keys(after).sort()) &&
    keys.every(key => before[key].length === after[key].length);
  const maxDelta = sameKeys ? Math.max(0, ...keys.flatMap(key => before[key].map((n, i) => Math.abs(n - after[key][i])))) : Infinity;
  return { pass: Number.isFinite(maxDelta) && maxDelta <= tolerance, exact: maxDelta === 0, maxDelta, tolerance };
}

function pickNumber(...values: any[]): number | null {
  return values.find(v => typeof v === 'number' && Number.isFinite(v) && v >= 0) ?? null;
}

export function counts(metrics: Data) {
  const info = metrics.rendererInfo ?? metrics.info ?? metrics.renderer?.info ?? {};
  return {
    meshes: pickNumber(metrics.meshCount, metrics.meshes, metrics.scene?.meshes, metrics.counts?.meshes),
    triangles: pickNumber(metrics.triangleCount, metrics.triangles, metrics.scene?.triangles, metrics.counts?.triangles, info.render?.triangles),
    materials: pickNumber(metrics.materialCount, metrics.materials, metrics.scene?.materials, metrics.counts?.materials),
    textures: pickNumber(metrics.textureCount, metrics.textures, metrics.counts?.textures, metrics.memory?.textures, info.memory?.textures),
    geometries: pickNumber(metrics.geometryCount, metrics.geometries, metrics.counts?.geometries, metrics.memory?.geometries, info.memory?.geometries),
    geometryBytes: pickNumber(metrics.geometryBytes, metrics.memory?.geometryBytes),
    renderTriangles: pickNumber(metrics.renderTriangles, info.render?.triangles),
    // drawCalls must cover the full render (all postFX passes, info.autoReset=false).
    drawCalls: pickNumber(metrics.drawCalls, metrics.render?.calls, info.render?.calls, metrics.primaryDrawCalls),
    primaryDrawCalls: pickNumber(metrics.primaryDrawCalls, metrics.primary?.drawCalls, metrics.drawCalls, info.render?.calls),
    infoAutoReset: metrics.infoAutoReset ?? metrics.rendererInfoAutoReset ?? info.autoReset ?? null,
  };
}

export function memoryAccounting(metrics: Data) {
  const report = metrics.surfaceReport ?? metrics.report ?? {}, library = report.library ?? {};
  const entries = pickNumber(library.entries), resolution = pickNumber(report.resolution);
  return {
    geometryBytes: counts(metrics).geometryBytes,
    uvBytesIncludedInGeometryBytes: pickNumber(metrics.surfaceUvBytes, report.uvBytes),
    tangentBytesIncludedInGeometryBytes: report.enabled===false?0:pickNumber(metrics.surfaceTangentBytes, report.tangentBytes),
    materialTextureCount: counts(metrics).textures,
    addedPackedNormalTextureCount: report.enabled === false ? 0 : entries,
    packedNormalRgbaMipBytes: report.enabled === false ? 0 : library.normalMipBytes !== undefined ? library.normalMipBytes : entries !== null && resolution !== null
      ? entries * 4 * (4 * resolution * resolution - 1) / 3 : null,
    unusedLibraryRoughnessGpuBytes: 0,
    coupledPbrMapBytes: report.enabled===false?0:report.coupledPackedRoughness ? (report.coupledLibrary?.albedoMipBytes??0)+(report.coupledLibrary?.normalMipBytes??0) : report.coupledLibrary?.mipBytes??0,
    libraryCpuBaseBytes: pickNumber(library.bytes),
    libraryPotentialBothMapsMipBytes: pickNumber(library.mipBytes),
    interpretation: 'Fine grain uses one packed RGBA8 normal/roughness-alpha texture. Coupled patterned surfaces use albedo plus packed normal/roughness, sharing a single detail lookup. Separate roughness maps remain export/inspector data and are not active shader samplers. Mip bytes estimate uploaded formats, not measured driver allocation. UV bytes are already included in geometryBytes.',
  };
}

export function bevelBounds(report: any): { path: string; delta: number }[] {
  const result: { path: string; delta: number }[] = [];
  const visit = (value: any, name: string) => {
    if (!value || typeof value !== 'object') return;
    for (const [key, entry] of Object.entries(value)) {
      const next = name ? `${name}.${key}` : key;
      if (/bounds.*delta|delta.*bounds/i.test(key) && typeof entry === 'number') result.push({ path: next, delta: entry });
      else visit(entry, next);
    }
  };
  visit(report, 'report');
  return result;
}

// Fillets on tapered rims can reduce an extremum. Require measured WORLD
// containment/envelope proof and bounded inward movement, retaining raw deltas.
export function bevelSafety(report: any) {
  if (!Array.isArray(report.bevelSafety)) {
    const bounds=bevelBounds(report);
    return {pass:bounds.length>0&&bounds.every(v=>Number.isFinite(v.delta)&&v.delta>=0&&v.delta<=CONFIG.bevelBoundsTolerance),mode:'legacy-unchanged-bounds',bounds};
  }
  const records=report.bevelSafety;
  return {pass:records.length>0&&records.every(v=>
    Number.isFinite(v.radiusWorld)&&v.radiusWorld>0&&
    (v.containedInSource===true||v.verifiedEnvelope===true)&&
    Number.isFinite(v.outwardExpansionWorld)&&v.outwardExpansionWorld>=0&&v.outwardExpansionWorld<=CONFIG.bevelBoundsTolerance&&
    Number.isFinite(v.inwardCutLimitWorld??v.radiusWorld)&&(v.inwardCutLimitWorld??v.radiusWorld)>=0&&(v.inwardCutLimitWorld??v.radiusWorld)<=2*v.radiusWorld+CONFIG.bevelBoundsTolerance&&
    Number.isFinite(v.inwardShrinkWorld)&&v.inwardShrinkWorld>=0&&v.inwardShrinkWorld<=(v.inwardCutLimitWorld??v.radiusWorld)+CONFIG.bevelBoundsTolerance),
    mode:'verified-world-envelope',records};
}

export function regression(before: number | null, after: number | null, absolute: number, fraction: number) {
  if (before === null || after === null) return { assessed: false, regressed: null };
  const allowedIncrease = Math.max(absolute, before * fraction);
  return { assessed: true, before, after, delta: after - before, allowedIncrease, regressed: after > before + allowedIncrease };
}

async function bounded<T>(operation: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  try {
    return await Promise.race([operation, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} exceeded ${ms}ms`)), ms);
    })]);
  } finally { clearTimeout(timer!); }
}

/** Install before navigation: observe the viewer's existing GL context without creating another one. */
function installObserver() {
  const w = window as any;
  const contexts: any[] = [];
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: any[]) {
    const context = (original as any).apply(this, args);
    if (context && /^(webgl2?|experimental-webgl)$/.test(args[0]) && !contexts.includes(context)) contexts.push(context);
    return context;
  } as any;
  w.__featuredSurfaceHarness = {
    contexts,
    gl() {
      const renderer = w.__houseDebug?.()?.renderer;
      const preferred = renderer?.getContext?.();
      if (preferred && contexts.includes(preferred)) return preferred;
      const connected = contexts.filter(gl => gl.canvas?.isConnected && !gl.isContextLost());
      connected.sort((a, b) => b.canvas.width * b.canvas.height - a.canvas.width * a.canvas.height);
      if (!connected.length) throw new Error('No live viewer WebGL context');
      return connected[0];
    },
  };
  document.addEventListener('webglcontextlost', event => console.error('Surface audit WebGL context lost', event.type), true);
}

/** Browser-side snapshot: never render directly through renderer.render(). */
async function snapshot(input: { shot: Shot; t: number; dpr: number; setView: boolean }) {
  const w = window as any, api = w.__houseViewer?.surfaceAudit;
  if (!api) throw new Error('Missing window.__houseViewer.surfaceAudit');
  await api.freeze(true);
  if (input.setView) await api.setPixelRatio(input.dpr);
  const selected = input.setView ? await api.setView({ shot: input.shot, t: input.t }) : null;
  const start = await api.metrics();
  // Observe the QA wrapper's counter reset while it renders. autoReset is restored
  // afterwards, so reading it outside render would incorrectly fail this contract.
  const info = w.__houseDebug?.()?.renderer?.info;
  const originalReset = info?.reset, counterAudit = { observed: Boolean(info), resetCalls: 0, resetsWithAutoResetFalse: 0 };
  if (info) info.reset = function (...args: any[]) {
    counterAudit.resetCalls++;
    if (this.autoReset === false) counterAudit.resetsWithAutoResetFalse++;
    return originalReset.apply(this, args);
  };
  try { await api.render(); } // The real full postFX render. Exactly one explicit render.
  finally { if (info) info.reset = originalReset; }
  const metrics = await api.metrics();
  const gl = w.__featuredSurfaceHarness.gl(), rect = gl.canvas.getBoundingClientRect();
  const serialize = (value: any) => JSON.parse(JSON.stringify(value, (_key, item) => {
    if (typeof item === 'number' && !Number.isFinite(item)) return '__NONFINITE__';
    if (ArrayBuffer.isView(item)) return Array.from(item as any);
    return item;
  }));
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  return serialize({
    selected, startCamera: start.camera ?? selected?.camera, metrics, counterAudit,
    camera: metrics.camera ?? selected?.camera,
    actual: {
      width: gl.drawingBufferWidth, height: gl.drawingBufferHeight,
      cssWidth: rect.width, cssHeight: rect.height, canvasWidth: gl.canvas.width, canvasHeight: gl.canvas.height,
      devicePixelRatio: window.devicePixelRatio, viewport: { width: innerWidth, height: innerHeight },
      rendererInfoAutoReset: w.__houseDebug?.()?.renderer?.info?.autoReset ?? null,
    },
    gpu: {
      vendor: gl.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR),
      renderer: gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      version: gl.getParameter(gl.VERSION), shadingLanguage: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
      timerQuery: Boolean(gl.getExtension('EXT_disjoint_timer_query_webgl2') || gl.getExtension('EXT_disjoint_timer_query')),
    },
  });
}

/** One ABBA trial. One full viewer render per animation frame; no inferred FPS. */
async function measure(input: { warmup: number; samples: number; queryTimeoutMs: number; maxPendingQueries: number }) {
  const w = window as any, api = w.__houseViewer.surfaceAudit, gl = w.__featuredSurfaceHarness.gl();
  await api.freeze(true);
  const ext2 = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const ext1 = ext2 ? null : gl.getExtension('EXT_disjoint_timer_query');
  const ext = ext2 ?? ext1;
  const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  const pending: { query: any; index: number; started: number }[] = [];
  const samples: Data[] = [];
  let disjoint = false, queryTimeouts = 0;
  const isDisjoint = () => Boolean(ext && gl.getParameter(ext.GPU_DISJOINT_EXT));
  const create = () => ext2 ? gl.createQuery() : ext1.createQueryEXT();
  const begin = (q: any) => ext2 ? gl.beginQuery(ext.TIME_ELAPSED_EXT, q) : ext1.beginQueryEXT(ext.TIME_ELAPSED_EXT, q);
  const end = () => ext2 ? gl.endQuery(ext.TIME_ELAPSED_EXT) : ext1.endQueryEXT(ext.TIME_ELAPSED_EXT);
  const available = (q: any) => ext2 ? gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) : ext1.getQueryObjectEXT(q, ext1.QUERY_RESULT_AVAILABLE_EXT);
  const result = (q: any) => ext2 ? gl.getQueryParameter(q, gl.QUERY_RESULT) : ext1.getQueryObjectEXT(q, ext1.QUERY_RESULT_EXT);
  const remove = (q: any) => ext2 ? gl.deleteQuery(q) : ext1.deleteQueryEXT(q);
  const drain = () => {
    if (isDisjoint()) disjoint = true;
    for (let i = pending.length - 1; i >= 0; i--) {
      const item = pending[i];
      if (available(item.query)) {
        const ms = result(item.query) / 1e6;
        samples[item.index].gpuMs = !disjoint && Number.isFinite(ms) && ms >= 0 ? ms : null;
      } else if (performance.now() - item.started >= input.queryTimeoutMs) {
        queryTimeouts++;
        samples[item.index].queryTimedOut = true;
      } else continue;
      remove(item.query);
      pending.splice(i, 1);
    }
  };
  try {
    for (let i = 0; i < input.warmup; i++) { await nextFrame(); await api.render(); }
    gl.finish(); // Exclude warmup work from the first measured render.
    const initialMetrics = await api.metrics();
    if (isDisjoint()) disjoint = true;
    for (let i = 0; i < input.samples; i++) {
      while (pending.length >= input.maxPendingQueries) { await nextFrame(); drain(); }
      await nextFrame();
      drain();
      const query = ext ? create() : null;
      if (ext && !query) throw new Error('Timer query allocation failed');
      if (query) begin(query);
      const started = performance.now();
      let submitted: number;
      try { await api.render(); submitted = performance.now(); }
      finally { if (query) end(); }
      const sample: Data = { index: i, cpuSubmitMs: submitted! - started, gpuMs: null, gpuWallproxyMs: null };
      samples.push(sample);
      if (query) pending.push({ query, index: i, started });
      else { gl.finish(); sample.gpuWallproxyMs = performance.now() - started; }
      drain();
    }
    while (pending.length) { await nextFrame(); drain(); }
    if (isDisjoint()) disjoint = true;
    if (disjoint) for (const sample of samples) sample.gpuMs = null;
    return {
      timingSource: ext ? 'EXT_disjoint_timer_query' : 'gpuWallproxy',
      timerExtension: ext2 ? 'EXT_disjoint_timer_query_webgl2' : ext1 ? 'EXT_disjoint_timer_query' : null,
      disjoint, queryTimeouts, samples, initialMetrics, metrics: await api.metrics(),
      actual: { width: gl.drawingBufferWidth, height: gl.drawingBufferHeight },
    };
  } finally { for (const item of pending) remove(item.query); }
}

function snapshotGates(data: Data, profile: Profile, version: Version): Gate[] {
  const c = counts(data.metrics), a = data.actual, gates: Gate[] = [];
  const add = (name: string, pass: boolean, detail?: any) => gates.push({ name, pass, detail });
  const matrices = cameraMatrices(data.camera);
  add('finiteCamera', true);
  add('renderPreservesCamera', JSON.stringify(matrices) === JSON.stringify(cameraMatrices(data.startCamera)));
  add('fixedViewport', a.viewport.width === profile.width && a.viewport.height === profile.height, a.viewport);
  add('fixedDevicePixelRatio', a.devicePixelRatio === profile.dpr, a.devicePixelRatio);
  add('fixedDrawingBuffer', a.width > 0 && a.height > 0 &&
    Math.abs(a.width - a.cssWidth * profile.dpr) <= 1 && Math.abs(a.height - a.cssHeight * profile.dpr) <= 1 &&
    a.canvasWidth === a.width && a.canvasHeight === a.height, a);
  add('fullFrameCounters', data.counterAudit.observed && data.counterAudit.resetCalls === 1 && data.counterAudit.resetsWithAutoResetFalse === 1, data.counterAudit);
  add('resourceCounts', ['meshes', 'triangles', 'materials', 'textures', 'geometryBytes', 'drawCalls', 'renderTriangles'].every(key => c[key] !== null), c);
  add('memoryMetrics', c.geometryBytes !== null, memoryAccounting(data.metrics));
  add('fixedAPIPixelRatio', data.metrics.pixelRatio === profile.dpr, data.metrics.pixelRatio);
  add('matchingAPIBuffer', data.metrics.bufferWidth === a.width && data.metrics.bufferHeight === a.height);
  const report = data.metrics.surfaceReport ?? data.metrics.report;
  add('surfaceReport', Boolean(report && typeof report === 'object'));
  add('surfaceToggle', report?.enabled === (version === 'after'), report?.enabled);
  if (version === 'after') {
    const bounds = bevelBounds(report);
    add('bevelBoundsReported', bounds.length > 0);
    const safety=bevelSafety(report);
    add('bevelWorldEnvelopePreserved', safety.pass, safety);
    add('featuredFurnitureComplete', Number.isInteger(report.furnitureFinish?.eligibleMeshes)&&report.furnitureFinish.eligibleMeshes>0&&report.furnitureFinish.remainingMeshes===0&&report.furnitureFinish.remainingParts===0,report.furnitureFinish);
    const memory = memoryAccounting(data.metrics);
    add('packedNormalMemoryReported', memory.addedPackedNormalTextureCount !== null && memory.packedNormalRgbaMipBytes !== null, memory);
  }
  return gates;
}

function atomicReport(name: string, value: Data) {
  const temporary = path.join(OUT, 'renders', `.${name}.${process.pid}.tmp`);
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n');
  fs.renameSync(temporary, path.join(OUT, name));
}

function summarizeTrials(trials: Data[]) {
  return Object.fromEntries(VERSIONS.map(version => {
    const runs = trials.filter(trial => trial.version === version);
    const samples = runs.flatMap(run => run.samples);
    const values = (key: string) => samples.map(sample => sample[key]).filter(value => typeof value === 'number');
    const sources = [...new Set(runs.map(run => run.timingSource))];
    return [version, {
      runs: runs.length, timingSource: sources.length === 1 ? sources[0] : 'mixed-or-missing',
      cpuSubmitMs: summary(values('cpuSubmitMs')), gpuMs: summary(values('gpuMs')),
      gpuWallproxyMs: summary(values('gpuWallproxyMs')),
      counts: runs[0] ? counts(runs[0].metrics) : null,
      memory: runs[0] ? memoryAccounting(runs[0].metrics) : null,
    }];
  }));
}

export function benchmarkGates(trials: Data[], reference: Data, order: Version[] = ORDER): Gate[] {
  const variants = summarizeTrials(trials), before = variants.before, after = variants.after;
  const timer = before.timingSource === 'EXT_disjoint_timer_query' && after.timingSource === before.timingSource;
  const proxy = before.timingSource === 'gpuWallproxy' && after.timingSource === before.timingSource;
  const timingKey = timer ? 'gpuMs' : 'gpuWallproxyMs';
  const timingRegression = regression((timer || proxy) ? before[timingKey]?.median ?? null : null,
    (timer || proxy) ? after[timingKey]?.median ?? null : null, CONFIG.gpuRegressionMs, CONFIG.gpuRegressionFraction);
  const draws = regression(before.counts?.drawCalls ?? null, after.counts?.drawCalls ?? null, 0, CONFIG.drawCallRegressionFraction);
  return [
    { name: 'balancedABBA', pass: JSON.stringify(trials.map(t => t.version)) === JSON.stringify(order) },
    { name: 'completeTimingSamples', pass: VERSIONS.every(version => {
      const v = variants[version];
      const expectedRuns = order.filter(v => v === version).length;
      const expectedSamples = expectedRuns * CONFIG.samplesPerRun;
      return v.runs === expectedRuns && v.cpuSubmitMs?.samples === expectedSamples && v[timingKey]?.samples === expectedSamples;
    }) },
    { name: 'validTimerQueries', pass: trials.every(t => !t.disjoint && t.queryTimeouts === 0) },
    { name: 'fixedCameraAcrossTrials', pass: trials.every(t => {
      const expected = JSON.stringify(reference[t.version].matrices);
      return JSON.stringify(cameraMatrices(t.initialMetrics.camera)) === expected && JSON.stringify(cameraMatrices(t.metrics.camera)) === expected;
    }) },
    { name: 'fixedBufferAcrossTrials', pass: trials.every(t => t.actual.width === reference[t.version].actual.width && t.actual.height === reference[t.version].actual.height) },
    { name: 'stableFullFrameDrawCalls', pass: VERSIONS.every(version => {
      const runs = trials.filter(t => t.version === version);
      return runs.length === order.filter(v => v === version).length && runs.every(run => counts(run.initialMetrics).drawCalls === counts(run.metrics).drawCalls &&
        counts(run.metrics).drawCalls === reference[version].counts.drawCalls);
    }) },
    { name: timer ? 'gpuRegression' : 'gpuWallproxyRegression', pass: timingRegression.assessed && !timingRegression.regressed, detail: timingRegression },
    { name: 'drawCallRegression', pass: draws.assessed && !draws.regressed, detail: draws },
  ];
}

async function openSession(browser: any, server: any, subject: Subject, version: Version): Promise<Session> {
  const p = subject.profile;
  const context = await browser.newContext({
    viewport: { width: p.width, height: p.height }, deviceScaleFactor: p.dpr,
    isMobile: p.id === 'mobile', hasTouch: p.id === 'mobile', reducedMotion: 'reduce',
    locale: 'en-US', timezoneId: 'UTC', serviceWorkers: 'block',
  });
  try {
    await context.addInitScript(installObserver);
    const page = await context.newPage(), diagnostics: Data[] = [];
    page.setDefaultTimeout(CONFIG.operationTimeoutMs);
    page.setDefaultNavigationTimeout(CONFIG.readyTimeoutMs);
    const record = (kind: string, text: string, extra: Data = {}) => {
      diagnostics.push({ kind, text, ...extra });
      if (['pageerror', 'console', 'shader', 'crash'].includes(kind)) {
        console.error(`${p.id}/${subject.house}/${version} ${kind}: ${text.slice(0, 2000)}`);
      }
    };
    page.on('pageerror', (e: Error) => record('pageerror', e.message, { stack: e.stack }));
    page.on('console', (message: any) => {
      const text = message.text(), shaderError = /shader.*(?:error|fail)|(?:error|fail).*shader|VALIDATE_STATUS|program.*not valid|GL_INVALID|WebGL.*(?:error|lost)/i.test(text);
      if (message.type() === 'error' || shaderError) record(shaderError ? 'shader' : 'console', text, { level: message.type(), location: message.location() });
    });
    page.on('crash', () => record('crash', 'Chromium page crashed'));
    page.on('requestfailed', (request: any) => record('requestfailed', request.url(), { failure: request.failure() }));
    page.on('response', (response: any) => { if (response.status() >= 400) record('http', response.url(), { status: response.status() }); });
    await stubGoogleFonts(page, server.origin);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: p.cpuRate });
    const query = new URLSearchParams({ mode: 'view', house: subject.house, play: '0', surfaceAudit: '1', surfaces: version === 'after' ? '1' : '0' });
    await page.goto(server.url(`room-creator.html?${query}`), { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => ['ready', 'failed', 'no-webgl'].includes(document.documentElement.dataset.viewer), null, { timeout: CONFIG.readyTimeoutMs });
    await bounded(page.evaluate(async () => {
      if (document.documentElement.dataset.viewer !== 'ready') throw new Error(`Viewer ${document.documentElement.dataset.viewer}`);
      const api = (window as any).__houseViewer?.surfaceAudit;
      for (const name of ['freeze', 'setPixelRatio', 'setView', 'render', 'metrics']) {
        if (typeof api?.[name] !== 'function') throw new Error(`Missing surfaceAudit.${name}()`);
      }
      await api.freeze(true);
      await document.fonts.ready;
    }), CONFIG.operationTimeoutMs, 'Freeze ready viewer');
    await page.waitForFunction(() => {
      if (document.querySelector('.vh')?.getAttribute('data-state') !== 'ready') return false;
      return Array.from(document.querySelectorAll('.vh-loading')).every(element => {
        const style = getComputedStyle(element);
        return style.display === 'none' || (style.visibility === 'hidden' && Number(style.opacity) === 0);
      });
    }, null, { timeout: CONFIG.operationTimeoutMs });
    return { version, context, page, diagnostics };
  } catch (error) { await bounded(context.close(), 10_000, 'Close failed context').catch(() => {}); throw error; }
}

async function auditCase(browser: any, server: any, subject: Subject, renderCase: Data, perfCase: Data, checkpoint: () => void, coreBenchmark: boolean, signal: AbortSignal, order: Version[], renderDirectory: string) {
  const sessions: Session[] = [], refs: Data = {};
  const active = () => signal.throwIfAborted();
  try {
    // Freeze A before B is even created. Retain just this house's two contexts.
    for (const version of VERSIONS) {
      active();
      sessions.push(await openSession(browser, server, subject, version));
      active();
    }
    for (const shot of SHOTS) {
      const pair: Data = {};
      for (const session of sessions) {
        active();
        await session.page.bringToFront();
        const data = await bounded<Data>(session.page.evaluate(snapshot, { shot, t: CONFIG.t, dpr: subject.profile.dpr, setView: true }), CONFIG.operationTimeoutMs, `${shot} snapshot`);
        active();
        const gates = snapshotGates(data, subject.profile, session.version), matrices = cameraMatrices(data.camera);
        const filename = `${subject.profile.id}-${subject.house}-${session.version}-${shot}.png`;
        // Whole viewport, always, at device scale. Frozen page leaves the rendered canvas intact.
        const png = await session.page.screenshot({ type: 'png', fullPage: false, scale: 'device', animations: 'disabled', timeout: CONFIG.operationTimeoutMs });
        active();
        fs.writeFileSync(path.join(OUT, renderDirectory, filename), png);
        const dimensions = { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
        gates.push({ name: 'screenshotDimensions', pass: dimensions.width === subject.profile.width * subject.profile.dpr && dimensions.height === subject.profile.height * subject.profile.dpr, detail: dimensions });
        const capture = { version: session.version, shot, t: CONFIG.t, filename: `${renderDirectory}/${filename}`, dimensions, matrices, counts: counts(data.metrics), memory: memoryAccounting(data.metrics), gates, ...data };
        pair[session.version] = capture;
        renderCase.captures.push(capture);
      }
      const cameraMatch = compareMatrices(pair.before.matrices, pair.after.matrices, CONFIG.abCameraTolerance);
      const bufferMatch = pair.before.actual.width === pair.after.actual.width && pair.before.actual.height === pair.after.actual.height;
      renderCase.comparisons.push({ shot, gates: [{ name: 'matchedABCameraMatrices', pass: cameraMatch.pass, detail: cameraMatch }, { name: 'exactABDrawingBuffer', pass: bufferMatch }] });
      refs[shot] = pair;
      checkpoint();
    }
    const benchShots: Shot[] = coreBenchmark ? ['walkthrough', 'core-orbit'] : ['walkthrough'];
    for (const shot of benchShots) {
      const benchmark: Data = { shot, primary: shot === 'walkthrough', order, trials: [], gates: [] };
      perfCase.benchmarks.push(benchmark);
      for (const [round, version] of order.entries()) {
        active();
        const session = sessions.find(s => s.version === version)!;
        await session.page.bringToFront();
        const selected = await bounded<Data>(session.page.evaluate(snapshot, { shot, t: CONFIG.t, dpr: subject.profile.dpr, setView: true }), CONFIG.operationTimeoutMs, 'Select benchmark view');
        assert.deepEqual(cameraMatrices(selected.camera), refs[shot][version].matrices, 'Benchmark camera differs from capture');
        assert(compareMatrices(cameraMatrices(selected.camera), refs[shot][version === 'before' ? 'after' : 'before'].matrices, CONFIG.abCameraTolerance).pass, 'A/B benchmark camera mismatch');
        assert.equal(selected.actual.width, refs[shot][version].actual.width, 'Benchmark buffer width changed');
        assert.equal(selected.actual.height, refs[shot][version].actual.height, 'Benchmark buffer height changed');
        const trial = await bounded<Data>(session.page.evaluate(measure, {
          warmup: CONFIG.warmupFrames, samples: CONFIG.samplesPerRun,
          queryTimeoutMs: CONFIG.queryTimeoutMs, maxPendingQueries: CONFIG.maxPendingQueries,
        }), CONFIG.trialTimeoutMs, `${subject.house}/${shot}/${version} trial ${round + 1}`);
        active();
        benchmark.trials.push({ round, version, ...trial });
        benchmark.variants = summarizeTrials(benchmark.trials);
        checkpoint();
        console.log(`${subject.profile.id}/${subject.house}/${shot}: ${round + 1}/${order.length} ${version}, ${trial.timingSource}`);
      }
      benchmark.gates = benchmarkGates(benchmark.trials, refs[shot], order);
      checkpoint();
    }
    renderCase.state = 'complete';
    perfCase.state = 'complete';
  } finally {
    // Both pages remain frozen even between trials. Never unfreeze on teardown.
    renderCase.diagnostics = sessions.flatMap(session => session.diagnostics.map(d => ({ version: session.version, ...d })));
    perfCase.diagnostics = renderCase.diagnostics;
    for (const session of sessions) await bounded(session.context.close(), 10_000, 'Close audit context').catch(error => {
      renderCase.diagnostics.push({ kind: 'cleanup', text: String(error) });
    });
    checkpoint();
  }
}

function caseGates(entry: Data, kind: 'render' | 'benchmark'): Gate[] {
  return [
    { name: 'completed', pass: entry.state === 'complete' },
    { name: 'noErrors', pass: entry.diagnostics.length === 0, detail: entry.diagnostics.length },
    ...(kind === 'render' ? [
      { name: 'sixScreenshots', pass: entry.captures.length === 6 },
      ...entry.captures.flatMap(c => c.gates.map(g => ({ ...g, name: `${c.version}/${c.shot}/${g.name}` }))),
      ...entry.comparisons.flatMap(c => c.gates.map(g => ({ ...g, name: `${c.shot}/${g.name}` }))),
    ] : entry.benchmarks.flatMap(b => b.gates.map(g => ({ ...g, name: `${b.shot}/${g.name}` })))),
  ];
}

async function run(houses: string[], profiles: Profile[], coreBenchmark: boolean, repeats = 1, suffix?: string) {
  const names = outputNames(suffix), order = trialOrder(repeats);
  fs.mkdirSync(path.join(OUT, names.renderDirectory), { recursive: true });
  const subjects = profiles.flatMap(profile => houses.map(house => ({ house, profile })));
  const startedAt = new Date().toISOString(), runId = `${startedAt}-${process.pid}`;
  const base = {
    schemaVersion: 1, runId, startedAt, status: 'running',
    scope: 'Featured homes, Core revision 2, surface normal patterns and eligible furniture bevels; actual full viewer postFX fixed-frame render.',
    configuration: { ...CONFIG, houses, profiles, shots: SHOTS, repeats, runsPerVersion: repeats * CONFIG.runsPerVersion,
      samplesPerVersion: repeats * CONFIG.runsPerVersion * CONFIG.samplesPerRun, order, outputs: names,
      screenshot: 'whole-viewport/device-scale', expectedPngs: subjects.length * 6, primaryCases: subjects.length, coreBenchmark },
    interpretation: 'Mobile is 4x CPU-throttled viewport/touch emulation on the host GPU, not a physical phone. gpuWallproxy includes CPU submission and gl.finish and is not GPU timer data. No FPS inference or automatic mobile FPS acceptance.',
    environment: { platform: process.platform, arch: process.arch, cpu: os.cpus()[0]?.model, logicalCpus: os.cpus().length, node: process.version, launchArgs: LAUNCH_ARGS, portalGL: process.env.PORTAL_GL ?? 'default-helper-software' } as Data,
  };
  const makeCases = () => subjects.map(subject => ({ house: subject.house, profile: subject.profile.id, state: 'queued', diagnostics: [], gates: [] }));
  const renderReport: Data = { ...base, cases: makeCases().map(c => ({ ...c, captures: [], comparisons: [] })) };
  const benchmarkReport: Data = { ...base, cases: makeCases().map(c => ({ ...c, benchmarks: [] })) };
  let aborted: Error | null = null, browser: any, server: any;
  const checkpoint = () => {
    for (const [report, kind] of [[renderReport, 'render'], [benchmarkReport, 'benchmark']] as const) {
      for (const entry of report.cases) entry.gates = caseGates(entry, kind);
      report.updatedAt = new Date().toISOString();
      report.progress = { complete: report.cases.filter(c => c.state === 'complete').length, failed: report.cases.filter(c => c.state === 'failed').length, total: subjects.length };
      report.failedGates = report.cases.flatMap(c => c.gates.filter(g => !g.pass).map(g => ({ house: c.house, profile: c.profile, ...g })));
    }
    atomicReport(names.renderAudit, renderReport);
    atomicReport(names.benchmark, benchmarkReport);
  };
  const stop = (signal: string) => {
    aborted = new Error(`Interrupted by ${signal}`);
    for (const report of [renderReport, benchmarkReport]) { report.status = 'interrupted'; report.error = aborted.message; }
    checkpoint();
    void bounded(browser?.close() ?? Promise.resolve(), 10_000, 'Close interrupted browser').catch(() => {});
  };
  const sigint = () => stop('SIGINT'), sigterm = () => stop('SIGTERM');
  process.once('SIGINT', sigint); process.once('SIGTERM', sigterm);
  const deadline = setTimeout(() => stop('total run deadline'), CONFIG.totalTimeoutMs);
  checkpoint();
  try {
    server = await serve(ROOT);
    const pw = await loadPlaywright();
    browser = await bounded(pw.chromium.launch({ headless: true, args: LAUNCH_ARGS, timeout: CONFIG.readyTimeoutMs }), CONFIG.readyTimeoutMs + 1000, 'Launch Chromium');
    base.environment.browser = browser.version();
    for (const [index, subject] of subjects.entries()) {
      if (aborted) throw aborted;
      const renderCase = renderReport.cases[index], perfCase = benchmarkReport.cases[index];
      renderCase.state = perfCase.state = 'running';
      checkpoint();
      console.log(`Auditing ${index + 1}/${subjects.length}: ${subject.profile.id}/${subject.house}`);
      const controller = new AbortController();
      const work = auditCase(browser, server, subject, renderCase, perfCase, checkpoint, coreBenchmark, controller.signal, order, names.renderDirectory);
      try {
        await bounded(work, CONFIG.caseTimeoutMs, 'House/profile audit');
      } catch (error) {
        controller.abort(error);
        renderCase.state = perfCase.state = 'failed';
        renderCase.error = perfCase.error = error instanceof Error ? error.stack : String(error);
        checkpoint();
        // A timeout may leave an evaluation running. Closing the browser before restarting
        // prevents overlapping houses and prevents a late evaluation from contaminating B/A.
        await bounded(browser.close(), 10_000, 'Close failed audit browser');
        await bounded(work.catch(() => {}), 25_000, 'Drain cancelled house audit');
        checkpoint();
        if (aborted) throw aborted;
        if (index < subjects.length - 1) browser = await pw.chromium.launch({ headless: true, args: LAUNCH_ARGS, timeout: CONFIG.readyTimeoutMs });
      }
    }
    for (const report of [renderReport, benchmarkReport]) report.status = report.failedGates.length ? 'failed' : 'passed';
  } catch (error) {
    for (const report of [renderReport, benchmarkReport]) {
      report.status = aborted ? 'interrupted' : 'failed';
      report.error = error instanceof Error ? error.stack : String(error);
    }
  } finally {
    clearTimeout(deadline);
    process.removeListener('SIGINT', sigint); process.removeListener('SIGTERM', sigterm);
    if (browser) await bounded(browser.close(), 10_000, 'Close Chromium').catch(error => {
      for (const report of [renderReport, benchmarkReport]) { report.status = 'failed'; report.cleanupError = String(error); }
    });
    if (server) await bounded(server.close(), 10_000, 'Close server').catch(() => {});
    for (const report of [renderReport, benchmarkReport]) report.finishedAt = new Date().toISOString();
    checkpoint();
  }
  console.log(`Render audit: ${renderReport.status}; benchmark: ${benchmarkReport.status}. ${path.relative(ROOT, OUT)}/${names.benchmark}`);
  if (renderReport.status !== 'passed' || benchmarkReport.status !== 'passed') process.exitCode = 1;
}

export function selfTest() {
  const matrix: number[] = Array.from({ length: 16 }, (_, i) => i % 5 === 0 ? 1 : 0);
  const camera = { matrixWorld: matrix, matrixWorldInverse: matrix, projectionMatrix: matrix, position: [1, 2, 3] };
  assert.deepEqual(cameraMatrices(camera).world, matrix);
  assert.throws(() => cameraMatrices({ ...camera, projectionMatrix: [NaN, ...matrix.slice(1)] }));
  assert.throws(() => cameraMatrices({ ...camera, position: [1, '__NONFINITE__', 2] }));
  assert.throws(() => cameraMatrices({ position: [1, 2, 3] }));
  const packed = [1, 2, 3, 0, 0, 0, 1, ...matrix];
  assert.equal(cameraMatrices(packed).world[12], 1);
  assert.equal(cameraMatrices(packed).world[14], 3);
  assert.deepEqual(cameraMatrices(packed).projection, matrix);
  assert.throws(() => cameraMatrices([Infinity, ...packed.slice(1)]));
  assert(compareMatrices({ world: [1] }, { world: [1.000001] }, 1e-5).pass);
  assert(!compareMatrices({ world: [1] }, { world: [1.001] }, 1e-5).pass);
  assert.equal(memoryAccounting({ surfaceReport: { enabled: true, resolution: 128, library: { entries: 3, mipBytes: 393210 } } }).packedNormalRgbaMipBytes, 3 * 4 * (4 * 128 ** 2 - 1) / 3);
  assert.equal(summary([1, 2, 3, 4])?.median, 2.5);
  assert.equal(summary([]), null);
  assert.throws(() => summary([Infinity]));
  assert.equal(regression(10, 11.5, 1.5, .15).regressed, false);
  assert.equal(regression(10, 11.501, 1.5, .15).regressed, true);
  assert.equal(regression(20, 23, 1.5, .15).regressed, false);
  assert.equal(regression(20, 23.01, 1.5, .15).regressed, true);
  assert.equal(regression(100, 105, 0, .05).regressed, false);
  assert.equal(regression(100, 106, 0, .05).regressed, true);
  assert.equal(regression(null, 0, 1.5, .15).assessed, false);
  assert.deepEqual(bevelBounds({ furniture: [{ boundsDelta: 1e-8 }], maxBoundsDelta: 1e-7 }).map(b => b.delta), [1e-8, 1e-7]);
  const proof={radiusWorld:.003,containedInSource:true,outwardExpansionWorld:0,inwardShrinkWorld:.002,boundsDelta:.002};
  assert(bevelSafety({bevelSafety:[proof]}).pass);
  assert(bevelSafety({bevelSafety:[{...proof,inwardShrinkWorld:0,inwardCutLimitWorld:0}]}).pass);
  for(const bad of [{outwardExpansionWorld:.0001},{inwardShrinkWorld:.004},{containedInSource:false},{inwardShrinkWorld:NaN},{radiusWorld:0}])assert(!bevelSafety({bevelSafety:[{...proof,...bad}]}).pass);
  assert(!bevelSafety({bevelSafety:[]}).pass);
  const metrics = { camera, meshes: 5, triangles: 12, materials: 2, textures: 1, geometries: 3, drawCalls: 10, info: { autoReset: false, memory: { textures: 1, geometries: 3 } } };
  const reference = Object.fromEntries(VERSIONS.map(v => [v, { matrices: cameraMatrices(camera), actual: { width: 1280, height: 800 }, counts: counts(metrics) }]));
  const trials = ORDER.map((version, round) => ({ version, round, timingSource: 'EXT_disjoint_timer_query', disjoint: false, queryTimeouts: 0,
    samples: Array.from({ length: 30 }, (_, index) => ({ index, cpuSubmitMs: 1, gpuMs: version === 'after' ? 11 : 10, gpuWallproxyMs: null })),
    initialMetrics: metrics, metrics, actual: { width: 1280, height: 800 } }));
  assert(benchmarkGates(trials, reference).every(g => g.pass));
  const extended = [...trials, ...structuredClone(trials)];
  assert(benchmarkGates(extended, reference, trialOrder(2)).every(g => g.pass));
  assert(!benchmarkGates(trials, reference, trialOrder(2)).find(g => g.name === 'completeTimingSamples')!.pass);
  assert.equal(summarizeTrials(extended).before.gpuMs.samples, 120);
  assert.deepEqual(trialOrder(), ORDER);
  assert.throws(() => trialOrder(0));
  assert.throws(() => trialOrder(5));
  assert.throws(() => outputNames('../escape'));
  assert.equal(outputNames('aurora-recheck').renderDirectory, 'renders/aurora-recheck');
  const changed = structuredClone(trials); changed[1].metrics.camera.matrixWorld[12] = .000000001;
  assert(!benchmarkGates(changed, reference).find(g => g.name === 'fixedCameraAcrossTrials')!.pass);
  const proxy = trials.map(t => ({ ...t, timingSource: 'gpuWallproxy', samples: t.samples.map(s => ({ ...s, gpuMs: null, gpuWallproxyMs: 10 })) }));
  assert(benchmarkGates(proxy, reference).every(g => g.pass));
  const disjoint = structuredClone(trials); disjoint[0].disjoint = true;
  assert(!benchmarkGates(disjoint, reference).find(g => g.name === 'validTimerQueries')!.pass);
  assert.equal(PROFILES.length * HOUSES.length * SHOTS.length * VERSIONS.length, 60);
  console.log('Passed CPU-only audit self-tests: cameras, timing summaries, ABBA, timer/proxy separation, disjoint rejection, thresholds and capture count. No browser launched.');
}

async function main() {
  const { values } = parseArgs({ options: {
    'parent-ready': { type: 'boolean' }, plan: { type: 'boolean' }, 'self-test': { type: 'boolean' },
    help: { type: 'boolean' }, houses: { type: 'string' }, profile: { type: 'string' }, 'benchmark-core': { type: 'boolean' },
    repeats: { type: 'string' }, 'out-suffix': { type: 'string' },
  } });
  if (values.help) {
    console.log('node --experimental-strip-types scripts/audit-featured-surfaces.mts [--plan | --self-test | --parent-ready] [--houses lakecabin,aurora] [--profile desktop|mobile] [--benchmark-core] [--repeats 1..4] [--out-suffix aurora-recheck]');
    return;
  }
  if (values['self-test']) { selfTest(); return; }
  const houses = values.houses ? values.houses.split(',') : [...HOUSES];
  assert(houses.length && new Set(houses).size === houses.length && houses.every(h => HOUSES.includes(h as any)), 'Only the five primary featured homes are allowed, without duplicates');
  assert(!values.profile || PROFILES.some(p => p.id === values.profile), 'Profile must be desktop or mobile');
  const profiles = PROFILES.filter(p => !values.profile || p.id === values.profile);
  const repeats = Number(values.repeats ?? 1), order = trialOrder(repeats), names = outputNames(values['out-suffix']);
  if (values.plan || !values['parent-ready']) {
    console.log(JSON.stringify({ status: 'blocked-until-parent-ready', output: OUT, outputs: names, houses, profiles,
      configuration: { ...CONFIG, repeats, order, runsPerVersion: repeats * CONFIG.runsPerVersion, samplesPerVersion: repeats * CONFIG.runsPerVersion * CONFIG.samplesPerRun },
      expectedPngs: houses.length * profiles.length * 6, primaryCases: houses.length * profiles.length,
      optionalCoreBenchmark: Boolean(values['benchmark-core']), execution: 'Pass --parent-ready only after the parent authorizes GPU execution. No browser launched; no reports or renders written.' }, null, 2));
    return;
  }
  await run(houses, profiles, Boolean(values['benchmark-core']), repeats, values['out-suffix']);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main().catch(error => { console.error(error); process.exitCode = 1; });
}
