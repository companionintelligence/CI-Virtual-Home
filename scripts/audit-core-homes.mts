#!/usr/bin/env -S node --experimental-strip-types
/** Core geometry A/B in the actual five-home viewer. Owns this NEW script only.
 * --plan and --self-test never launch a browser or write audit artifacts.
 * Run --parent-ready ONLY when the parent has granted the sequential GPU slot.
 * Both frozen sites keep featured surfaces enabled; this is not a textures A/B.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { showcase } from '../assets/showcase.ts';
import { LAUNCH_ARGS, loadPlaywright, serve, stubGoogleFonts } from './portal-lib.mts';
import { benchmarkGates, cameraMatrices, compareMatrices, counts, memoryAccounting, regression, summary } from './audit-featured-surfaces.mts';

type Data = Record<string, any>;
type Version = 'before' | 'after';
type Gate = { name: string; pass: boolean; detail?: any };
type Profile = { id: 'desktop' | 'mobile'; width: number; height: number; dpr: number; cpuRate: number };
type Session = { version: Version; page: any; context: any; diagnostics: Data[] };
type Home = typeof showcase[number];
const BASE = '/tmp/ci-core-sculta-20261221';
export const CONFIG = Object.freeze({
  shot: 'core-orbit', t: .45, warmupFrames: 30, samplesPerRun: 30,
  order: ['before', 'after', 'after', 'before'] as Version[],
  gpuRegressionFraction: .15, gpuRegressionMs: 1.5, drawCallRegressionFraction: .05,
  cameraTolerance: 1e-8, boundsTolerance: 1e-7, valueTolerance: 1e-7,
  readyTimeoutMs: 90_000, operationTimeoutMs: 30_000, trialTimeoutMs: 120_000,
  queryTimeoutMs: 5_000, maxPendingQueries: 8, wakeTimeoutMs: 25_000,
});
export const PROFILES: Profile[] = [
  { id: 'desktop', width: 1280, height: 800, dpr: 1, cpuRate: 1 },
  { id: 'mobile', width: 390, height: 844, dpr: 2, cpuRate: 4 },
];

export function compareNumbers(a: unknown, b: unknown, tolerance = CONFIG.boundsTolerance) {
  const valid = (v: unknown): v is number[] => Array.isArray(v) && v.length > 0 && v.every(n => typeof n === 'number' && Number.isFinite(n));
  const validPair = valid(a) && valid(b) && a.length === b.length;
  const maxDelta = validPair ? Math.max(...a.map((v, i) => Math.abs(v - (b as number[])[i]))) : null;
  return { pass: maxDelta !== null && maxDelta <= tolerance, exact: maxDelta === 0, maxDelta, tolerance };
}
const near = (a: any, b: number) => typeof a === 'number' && Number.isFinite(a) && Math.abs(a - b) <= CONFIG.valueTolerance;
const gate = (name: string, pass: unknown, detail?: any): Gate => ({ name, pass: Boolean(pass), ...(detail === undefined ? {} : { detail }) });

export function summarizeTrials(trials: Data[]) {
  return Object.fromEntries((['before', 'after'] as Version[]).map(version => {
    const runs = trials.filter(t => t.version === version), samples = runs.flatMap(t => t.samples);
    const sources = [...new Set(runs.map(t => t.timingSource))];
    const values = (key: string) => samples.map(s => s[key]).filter(v => typeof v === 'number');
    return [version, { runs: runs.length, timingSource: sources.length === 1 ? sources[0] : 'mixed-or-missing',
      cpuSubmitMs: summary(values('cpuSubmitMs')), gpuMs: summary(values('gpuMs')), gpuWallproxyMs: summary(values('gpuWallproxyMs')),
      counts: runs[0] ? counts(runs[0].metrics) : null, memory: runs[0] ? memoryAccounting(runs[0].metrics) : null }];
  }));
}

export function snapshotGates(s: Data, profile: Profile, version: Version): Gate[] {
  const m = s.metrics, a = s.actual, c = counts(m), report = m.surfaceReport ?? m.report;
  const expectedBuffer = a.cssWidth * profile.dpr;
  const matrices = cameraMatrices(m.camera);
  return [
    gate('featuredTexturesEnabled', report?.enabled === true, { version, enabled: report?.enabled }),
    gate('surfaceLibraryPresent', report?.library?.entries > 0 && report.core?.length > 0, report?.library),
    gate('fixedCameraDuringRender', compareMatrices(cameraMatrices(s.startCamera), matrices).pass),
    gate('fixedViewport', a.viewport.width === profile.width && a.viewport.height === profile.height, a.viewport),
    gate('fixedDPR', a.devicePixelRatio === profile.dpr && m.pixelRatio === profile.dpr, { device: a.devicePixelRatio, renderer: m.pixelRatio }),
    gate('actualDrawingBuffer', a.width > 0 && a.height > 0 && Math.abs(a.width - expectedBuffer) <= 1 &&
      Math.abs(a.height - a.cssHeight * profile.dpr) <= 1 && a.width === a.canvasWidth && a.height === a.canvasHeight &&
      a.width === m.bufferWidth && a.height === m.bufferHeight, a),
    gate('fullComposerCounters', s.counterAudit.observed && s.counterAudit.resetCalls === 1 && s.counterAudit.resetsWithAutoResetFalse === 1 && m.info?.autoReset === false, s.counterAudit),
    gate('fullFrameResourceMetrics', ['meshes', 'triangles', 'materials', 'textures', 'geometryBytes', 'drawCalls', 'renderTriangles'].every(k => c[k] !== null), c),
    gate('postFXTargetsObserved', s.postFX.targets.length > 0 && s.postFX.targets.every(t => t.width > 0 && t.height > 0), s.postFX),
    gate('closedCore', s.core.open === 0 && (!s.core.lid || compareNumbers(s.core.lid.position, [0, 0, 0]).pass), s.core.lid),
    gate('scultaLidPresent', version === 'before' || Boolean(s.core.sculta && s.core.lid && s.core.hasSetOpen), s.core.sculta),
    gate('nativeCoreAPI', ['box', 'anchors', 'setPower', 'spin', 'tick'].every(k => s.core.api.includes(k))),
    gate('canonicalDimensions', compareNumbers(s.core.dimensions, [.232, .09, .205]).pass, s.core.dimensions),
    gate('flushPowerRings', near(s.core.control.ringOffset, 0) && near(s.core.control.bezelOffset, 0), s.core.control),
  ];
}

export function pairGates(a: Data, b: Data): Gate[] {
  const matrix = compareMatrices(cameraMatrices(a.metrics.camera), cameraMatrices(b.metrics.camera), CONFIG.cameraTolerance);
  return [gate('ABCameraUnchanged', matrix.pass, matrix),
    gate('ABClosedBoundsUnchanged', compareNumbers(a.core.bounds, b.core.bounds).pass, compareNumbers(a.core.bounds, b.core.bounds)),
    gate('ABBodyPoseUnchanged', compareNumbers(a.core.bodyMatrix, b.core.bodyMatrix).pass),
    gate('ABCableAnchorsUnchanged', compareNumbers(a.core.anchors, b.core.anchors).pass),
    gate('ABPowerAssemblyUnchanged', compareNumbers(a.core.control.contract, b.core.control.contract).pass),
    gate('ABVentMaterialsAndShadersUnchanged', JSON.stringify(a.core.vents) === JSON.stringify(b.core.vents)),
    gate('ABExactBuffers', a.actual.width === b.actual.width && a.actual.height === b.actual.height),
    gate('ABPostFXUnchanged', a.metrics.finish === b.metrics.finish && JSON.stringify(a.postFX.targets) === JSON.stringify(b.postFX.targets)),
  ];
}

/** Runs in the page. No new context, renderer, material or shader is created. */
function installObserver() {
  const w = window as any;
  w.__coreHomeAudit = {
    gl() { const gl = w.__houseDebug?.()?.renderer?.getContext?.(); if (!gl || gl.isContextLost()) throw new Error('No live viewer GL context'); return gl; },
    readCore() {
      const { scene } = w.__houseDebug(), core = scene.getObjectByName('Companion Core (Hero)');
      if (!core?.userData.core) throw new Error('Missing native hero Core');
      const state = core.userData.core, body = core.getObjectByName('chassis'), p = core.userData.corePower;
      const button = body.getObjectByName('power button (recessed)'), ring = body.getObjectByName('power status ring (flush)'), bezel = body.getObjectByName('power bezel (flush)');
      if (!button || !ring || !bezel || !p) throw new Error('Missing refined native power controls');
      const box = state.box(), anchors = state.anchors(), lid = body.getObjectByName('service lid');
      const vents: any[] = [];
      body.traverse((o: any) => { if (!o.isMesh || !o.material?.userData?.corePerforation) return;
        const m = o.material, n = m.userData.surfaceNoise;
        vents.push({ coverage: m.userData.corePerforation, image: [m.map.image.width, m.map.image.height], alphaTest: m.alphaTest,
          alphaToCoverage: m.alphaToCoverage, transparent: m.transparent, depthWrite: m.depthWrite, side: m.side,
          color: m.color.toArray(), roughness: m.roughness, metalness: m.metalness, program: m.customProgramCacheKey(),
          detail: n ? { kind: n.kind, period: n.period, normalScale: n.normalScale, roughnessMean: n.roughnessMean } : null,
          attributes: { surfaceUv: !!o.geometry.attributes.surfaceUv, surfaceTangent: !!o.geometry.attributes.surfaceTangent },
          depth: { mapMatches: o.customDepthMaterial?.map === m.map, distanceMapMatches: o.customDistanceMaterial?.map === m.map } });
      });
      body.updateWorldMatrix(true, true);
      return { api: Object.keys(state), dimensions: [state.W, state.H, state.D], bounds: [...box.min.toArray(), ...box.max.toArray()],
        anchors: [...anchors.inlet.toArray(), ...anchors.io.toArray(), ...anchors.back.toArray()], bodyMatrix: body.matrixWorld.toArray(),
        open: state.open ?? 0, hasSetOpen: typeof state.setOpen === 'function', sculta: core.userData.coreSculta ?? null,
        lid: lid ? { position: lid.position.toArray(), matrix: lid.matrix.toArray(), visible: lid.visible } : null,
        power: state.power, playing: w.__houseViewer.playing, clock: w.__houseViewer.t, prompt: document.querySelector<HTMLElement>('#st-core-wake-prompt')?.dataset.state,
        control: { faceZ: p.faceZ, capZ: button.position.z, capFace: button.position.z + p.buttonHalfDepth,
          recess: p.faceZ - button.position.z - p.buttonHalfDepth, capEmission: button.material.emissiveIntensity,
          capEmissiveColor: button.material.emissive.getHex(), ringIntensity: ring.material.emissiveIntensity, bezelIntensity: bezel.material.emissiveIntensity,
          ringOffset: ring.position.z - p.faceZ, bezelOffset: bezel.position.z - p.faceZ,
          contract: [p.faceZ, p.recessMetres, p.travelMetres, p.buttonHalfDepth, button.position.x, button.position.y,
            ring.geometry.parameters.innerRadius, ring.geometry.parameters.outerRadius, bezel.geometry.parameters.innerRadius, bezel.geometry.parameters.outerRadius] }, vents };
    },
  };
  document.addEventListener('webglcontextlost', () => console.error('Core home audit: WebGL context lost'), true);
}

/** One real full postFX frame, with counters spanning every composer pass. */
async function snapshot(input: { dpr: number; t: number; shot: string }) {
  const w = window as any, api = w.__houseViewer.surfaceAudit, h = w.__coreHomeAudit;
  api.freeze(true); api.setPixelRatio(input.dpr); api.setView({ shot: input.shot, t: input.t });
  // Allow the story's phone projection shift and UI placement to settle. The
  // viewer animation loop is frozen; only api.render() submits a product view.
  for (let i = 0; i < 4; i++) await new Promise<void>(r => requestAnimationFrame(() => r()));
  const startCamera = api.metrics().camera, renderer = w.__houseDebug().renderer, info = renderer.info;
  const reset = info.reset, setTarget = renderer.setRenderTarget;
  const counterAudit = { observed: true, resetCalls: 0, resetsWithAutoResetFalse: 0 };
  const targets = new Map<string, any>();
  info.reset = function (...args: any[]) { counterAudit.resetCalls++; if (this.autoReset === false) counterAudit.resetsWithAutoResetFalse++; return reset.apply(this, args); };
  renderer.setRenderTarget = function (target: any, ...args: any[]) {
    if (target) { const t = { width: target.width, height: target.height, samples: target.samples ?? 0 }; targets.set(JSON.stringify(t), t); }
    return setTarget.call(this, target, ...args);
  };
  try { await api.render(); } finally { info.reset = reset; renderer.setRenderTarget = setTarget; }
  const metrics = api.metrics(), gl = h.gl(), rect = gl.canvas.getBoundingClientRect(), debug = gl.getExtension('WEBGL_debug_renderer_info');
  return JSON.parse(JSON.stringify({ startCamera, metrics, core: h.readCore(), counterAudit,
    postFX: { finish: metrics.finish, targets: [...targets.values()].sort((a, b) => a.width - b.width || a.height - b.height || a.samples - b.samples) },
    actual: { width: gl.drawingBufferWidth, height: gl.drawingBufferHeight, cssWidth: rect.width, cssHeight: rect.height,
      canvasWidth: gl.canvas.width, canvasHeight: gl.canvas.height, devicePixelRatio: devicePixelRatio, viewport: { width: innerWidth, height: innerHeight } },
    gpu: { vendor: gl.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR), renderer: gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      version: gl.getParameter(gl.VERSION), timerQuery: Boolean(gl.getExtension('EXT_disjoint_timer_query_webgl2') || gl.getExtension('EXT_disjoint_timer_query')) } },
  (_key, value) => ArrayBuffer.isView(value) ? Array.from(value as any) : typeof value === 'number' && !Number.isFinite(value) ? '__NONFINITE__' : value));
}

/** GPU timer queries enclose api.render(), never a bare renderer.render().
 * Without the extension, gl.finish wall time is a separately named proxy.
 */
async function measure(input: { warmup: number; samples: number; timeout: number; pending: number }) {
  const w = window as any, api = w.__houseViewer.surfaceAudit, gl = w.__coreHomeAudit.gl();
  api.freeze(true);
  const ext2 = gl.getExtension('EXT_disjoint_timer_query_webgl2'), ext1 = ext2 ? null : gl.getExtension('EXT_disjoint_timer_query'), ext = ext2 ?? ext1;
  const next = () => new Promise<void>(r => requestAnimationFrame(() => r()));
  const pending: { query: any; index: number; started: number }[] = [], samples: Data[] = [];
  let disjoint = false, queryTimeouts = 0;
  const bad = () => Boolean(ext && gl.getParameter(ext.GPU_DISJOINT_EXT));
  const remove = (q: any) => ext2 ? gl.deleteQuery(q) : ext1.deleteQueryEXT(q);
  const drain = () => {
    if (bad()) disjoint = true;
    for (let i = pending.length - 1; i >= 0; i--) {
      const p = pending[i], ready = ext2 ? gl.getQueryParameter(p.query, gl.QUERY_RESULT_AVAILABLE) : ext1.getQueryObjectEXT(p.query, ext1.QUERY_RESULT_AVAILABLE_EXT);
      if (ready) { const ms = (ext2 ? gl.getQueryParameter(p.query, gl.QUERY_RESULT) : ext1.getQueryObjectEXT(p.query, ext1.QUERY_RESULT_EXT)) / 1e6;
        samples[p.index].gpuMs = !disjoint && Number.isFinite(ms) && ms >= 0 ? ms : null;
      } else if (performance.now() - p.started >= input.timeout) { queryTimeouts++; samples[p.index].queryTimedOut = true; }
      else continue;
      remove(p.query); pending.splice(i, 1);
    }
  };
  try {
    for (let i = 0; i < input.warmup; i++) { await next(); await api.render(); }
    gl.finish(); const initialMetrics = api.metrics(); if (bad()) disjoint = true;
    for (let i = 0; i < input.samples; i++) {
      while (pending.length >= input.pending) { await next(); drain(); }
      await next(); drain();
      const q = ext ? ext2 ? gl.createQuery() : ext1.createQueryEXT() : null;
      if (ext && !q) throw new Error('GPU timer query allocation failed');
      if (q) { if (ext2) gl.beginQuery(ext.TIME_ELAPSED_EXT, q); else ext1.beginQueryEXT(ext.TIME_ELAPSED_EXT, q); }
      const started = performance.now(); let submitted: number;
      try { await api.render(); submitted = performance.now(); }
      finally { if (q) { if (ext2) gl.endQuery(ext.TIME_ELAPSED_EXT); else ext1.endQueryEXT(ext.TIME_ELAPSED_EXT); } }
      const sample: Data = { index: i, cpuSubmitMs: submitted! - started, gpuMs: null, gpuWallproxyMs: null };
      samples.push(sample);
      if (q) pending.push({ query: q, index: i, started }); else { gl.finish(); sample.gpuWallproxyMs = performance.now() - started; }
      drain();
    }
    while (pending.length) { await next(); drain(); }
    if (bad()) disjoint = true;
    if (disjoint) for (const s of samples) s.gpuMs = null;
    return { timingSource: ext ? 'EXT_disjoint_timer_query' : 'gpuWallproxy', timerExtension: ext2 ? 'EXT_disjoint_timer_query_webgl2' : ext1 ? 'EXT_disjoint_timer_query' : null,
      disjoint, queryTimeouts, samples, initialMetrics, metrics: api.metrics(), actual: { width: gl.drawingBufferWidth, height: gl.drawingBufferHeight } };
  } finally { for (const p of pending) remove(p.query); }
}

async function bounded<T>(work: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  try { return await Promise.race([work, new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error(`${label} exceeded ${ms} ms`)), ms); })]); }
  finally { clearTimeout(timer!); }
}

async function openSession(browser: any, server: any, home: Home, profile: Profile, version: Version): Promise<Session> {
  const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height }, deviceScaleFactor: profile.dpr,
    isMobile: profile.id === 'mobile', hasTouch: profile.id === 'mobile', reducedMotion: 'no-preference', locale: 'en-US', timezoneId: 'UTC', serviceWorkers: 'block' });
  const diagnostics: Data[] = [];
  try {
    await context.addInitScript(installObserver); const page = await context.newPage();
    page.setDefaultTimeout(CONFIG.operationTimeoutMs); page.setDefaultNavigationTimeout(CONFIG.readyTimeoutMs);
    page.on('pageerror', (e: Error) => diagnostics.push({ kind: 'pageerror', text: e.message, stack: e.stack }));
    page.on('console', (m: any) => { const text = m.text(); if (m.type() === 'error' || /shader.*(?:error|fail)|VALIDATE_STATUS|GL_INVALID|WebGL.*(?:error|lost)/i.test(text)) diagnostics.push({ kind: 'console', level: m.type(), text }); });
    page.on('crash', () => diagnostics.push({ kind: 'crash', text: 'Chromium page crashed' }));
    page.on('requestfailed', (r: any) => { if (!r.url().startsWith('https://fonts.gstatic.com/')) diagnostics.push({ kind: 'requestfailed', text: r.url(), failure: r.failure() }); });
    page.on('response', (r: any) => { if (r.status() >= 400) diagnostics.push({ kind: 'http', text: r.url(), status: r.status() }); });
    await stubGoogleFonts(page, server.origin);
    const cdp = await context.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpuRate });
    const query = new URLSearchParams({ mode: 'view', house: home.id, family: home.slug, beat: 'ftue-plug-in', entry: 'gallery', play: '0', tod: 'day', surfaceAudit: '1', surfaces: '1' });
    await page.goto(server.url(`room-creator?${query}`), { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => ['ready', 'failed', 'no-webgl'].includes(document.documentElement.dataset.viewer), null, { timeout: CONFIG.readyTimeoutMs });
    await page.evaluate(async () => {
      if (document.documentElement.dataset.viewer !== 'ready') throw new Error(`Viewer ${document.documentElement.dataset.viewer}`);
      const api = (window as any).__houseViewer?.surfaceAudit;
      for (const k of ['freeze', 'setView', 'setPixelRatio', 'render', 'metrics']) if (typeof api?.[k] !== 'function') throw new Error(`Missing surfaceAudit.${k}`);
      await document.fonts.ready;
    });
    await page.waitForFunction(() => Boolean((window as any).__houseStory) && !!document.querySelector('.vh[data-state="ready"]:not([data-presenting])') &&
      Array.from(document.querySelectorAll('.vh-loading')).every(e => getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden'), null, { timeout: CONFIG.readyTimeoutMs });
    await page.evaluate(() => (window as any).__houseViewer.surfaceAudit.freeze(true));
    return { version, context, page, diagnostics };
  } catch (error) { await bounded(context.close(), 10_000, 'Close failed context').catch(() => {}); throw error; }
}

/** Only the existing physical Core target is clicked: no card-button fallback.
 * Passive click/rAF observation captures the short press without wrapping the
 * state setter (which would interfere with previewCorePower's restoration).
 */
async function wakeCheck(session: Session, profile: Profile) {
  const page = session.page;
  await page.bringToFront();
  const focus = await page.evaluate(async () => {
    const w = window as any, api = w.__houseViewer.surfaceAudit, s = w.__houseStory;
    const i = s.rs.beats.findIndex((b: any) => b.id === 'ftue-plug-in');
    if (i < 0) throw new Error('No authored Core wake beat');
    api.setView({ shot: 'story', t: s.rs.beats[i].rest / s.rs.duration }); api.freeze(false);
    const measure = await s.measure(i);
    return { measure, frame: s.rs.beats[i].frame, trackCore: s.rs.track.core };
  });
  await page.waitForFunction(() => document.querySelector<HTMLElement>('#st-core-wake-prompt')?.dataset.state === 'waiting' &&
    (window as any).__houseDebug().scene.getObjectByName('Companion Core (Hero)').userData.core.power === 0, null, { timeout: CONFIG.wakeTimeoutMs });
  const target = page.locator('#st-core-wake-target'); await target.waitFor({ state: 'visible', timeout: CONFIG.wakeTimeoutMs });
  const rect = await target.boundingBox();
  const before = await page.evaluate(() => ({ core: (window as any).__coreHomeAudit.readCore(), camera: (window as any).__houseViewer.surfaceAudit.metrics().camera }));
  await page.evaluate(() => {
    const w = window as any, target = document.getElementById('st-core-wake-target')!;
    const trace: any = { samples: [], clicked: null, stopped: false, frame: 0 };
    const read = () => { const c = w.__coreHomeAudit.readCore(); return { power: c.power, recess: c.control.recess, ring: c.control.ringIntensity, bezel: c.control.bezelIntensity, capEmissive: c.control.capEmissiveColor }; };
    const click = () => queueMicrotask(() => { trace.clicked = read(); });
    target.addEventListener('click', click, true);
    const loop = () => { if (trace.stopped) return; if (trace.samples.length < 600) trace.samples.push(read()); trace.frame = requestAnimationFrame(loop); };
    trace.stop = () => { trace.stopped = true; cancelAnimationFrame(trace.frame); target.removeEventListener('click', click, true); };
    w.__coreHomeWakeTrace = trace; loop();
  });
  let after: Data, trace: Data;
  try {
    if (profile.id === 'mobile') await target.tap(); else await target.click();
    await page.waitForFunction(() => document.querySelector<HTMLElement>('#st-core-wake-prompt')?.dataset.state === 'awake' &&
      (window as any).__houseDebug().scene.getObjectByName('Companion Core (Hero)').userData.core.power === 1, null, { timeout: CONFIG.wakeTimeoutMs });
    after = await page.evaluate(() => ({ core: (window as any).__coreHomeAudit.readCore(), camera: (window as any).__houseViewer.surfaceAudit.metrics().camera }));
  } finally {
    trace = await page.evaluate(() => { const t = (window as any).__coreHomeWakeTrace; t.stop(); return { clicked: t.clicked, samples: t.samples }; });
  }
  const samples = [trace.clicked, ...trace.samples].filter(Boolean), camera = compareMatrices(cameraMatrices(before.camera), cameraMatrices(after!.camera), CONFIG.cameraTolerance);
  const gates = [gate('physicalTarget44px', rect && rect.width >= 44 && rect.height >= 44, rect), gate('physicalClickObserved', trace.clicked !== null),
    gate('startsOff', before.core.power === 0 && near(before.core.control.ringIntensity, 0) && near(before.core.control.bezelIntensity, 0)),
    gate('pressTravelPreserved', samples.some(s => near(s.recess, .0013)), trace.clicked),
    gate('endsAwake', after!.core.power === 1 && near(after!.core.control.ringIntensity, 3.2) && near(after!.core.control.bezelIntensity, 3.2)),
    gate('capRecessPreserved', near(before.core.control.recess, .0006) && near(after!.core.control.recess, .0006)),
    gate('capStaysUnlit', before.core.control.capEmissiveColor === 0 && after!.core.control.capEmissiveColor === 0 && samples.every(s => s.capEmissive === 0)),
    gate('ringsRemainFlush', near(after!.core.control.ringOffset, 0) && near(after!.core.control.bezelOffset, 0)),
    gate('wakeDoesNotMoveCamera', camera.pass, camera), gate('wakeDoesNotStartTour', before.core.playing === false && after!.core.playing === false && before.core.clock === after!.core.clock),
    gate('wakeKeepsClosedBounds', compareNumbers(before.core.bounds, after!.core.bounds).pass)];
  // Explicitly test release on leaving the beat, then re-entry off-state. No
  // general 254-stop traversal belongs in this focused audit.
  const reset = await page.evaluate(async () => {
    const w = window as any, s = w.__houseStory, i = s.rs.beats.findIndex((b: any) => b.id === 'ftue-plug-in');
    await s.measure(i + 1); const targetRemoved = !document.getElementById('st-core-wake-target');
    await s.measure(i); return { targetRemoved, core: w.__coreHomeAudit.readCore() };
  });
  gates.push(gate('wakeResetsOnReentry', reset.targetRemoved && reset.core.power === 0 && near(reset.core.control.bezelIntensity, 0)));
  await page.evaluate(() => (window as any).__houseViewer.surfaceAudit.freeze(true));
  return { version: session.version, focus, target: rect, before, after: after!, trace, reset, gates };
}

function allGates(c: Data): Gate[] {
  return [gate('completed', c.state === 'complete'), gate('noRuntimeErrors', c.diagnostics.length === 0, c.diagnostics),
    ...Object.entries<Data>(c.snapshots).flatMap(([v, s]) => (s.gates ?? []).map((g: Gate) => ({ ...g, name: `${v}/${g.name}` }))),
    ...(c.comparisons ?? []), ...(c.benchmarkGates ?? []), ...c.wakes.flatMap(w => w.gates.map((g: Gate) => ({ ...g, name: `${w.version}/wake/${g.name}` }))),
    ...(c.wakeComparison ?? [])];
}

async function auditCase(browser: any, servers: Data, home: Home, profile: Profile, entry: Data, out: string, captures: string, checkpoint: () => void) {
  const sessions: Session[] = [];
  try {
    for (const version of ['before', 'after'] as Version[]) sessions.push(await openSession(browser, servers[version], home, profile, version));
    for (const session of sessions) {
      await session.page.bringToFront();
      const s = await bounded<Data>(session.page.evaluate(snapshot, { dpr: profile.dpr, t: CONFIG.t, shot: CONFIG.shot }), CONFIG.operationTimeoutMs, 'Capture full viewer');
      s.gates = snapshotGates(s, profile, session.version); s.matrices = cameraMatrices(s.metrics.camera); s.counts = counts(s.metrics); s.memory = memoryAccounting(s.metrics);
      entry.snapshots[session.version] = s;
      if (captures === 'both' || captures === session.version) {
        const filename = `${profile.id}-${home.id}-${session.version}.png`;
        const png = await session.page.screenshot({ type: 'png', scale: 'device', fullPage: false, animations: 'disabled', timeout: CONFIG.operationTimeoutMs });
        fs.writeFileSync(path.join(out, filename), png); s.screenshot = filename;
        s.gates.push(gate('screenshotDimensions', png.readUInt32BE(16) === profile.width * profile.dpr && png.readUInt32BE(20) === profile.height * profile.dpr));
      }
      checkpoint();
    }
    entry.comparisons = pairGates(entry.snapshots.before, entry.snapshots.after);
    for (const [round, version] of CONFIG.order.entries()) {
      const session = sessions.find(s => s.version === version)!; await session.page.bringToFront();
      const selected = await bounded<Data>(session.page.evaluate(snapshot, { dpr: profile.dpr, t: CONFIG.t, shot: CONFIG.shot }), CONFIG.operationTimeoutMs, 'Select fixed benchmark frame');
      assert(compareMatrices(cameraMatrices(selected.metrics.camera), entry.snapshots[version].matrices).pass, 'Repeated benchmark selection changed camera');
      const trial = await bounded<Data>(session.page.evaluate(measure, { warmup: CONFIG.warmupFrames, samples: CONFIG.samplesPerRun, timeout: CONFIG.queryTimeoutMs, pending: CONFIG.maxPendingQueries }), CONFIG.trialTimeoutMs, `ABBA trial ${round + 1}`);
      entry.trials.push({ round, version, ...trial }); entry.variants = summarizeTrials(entry.trials); checkpoint();
      console.log(`${profile.id}/${home.id}: ${round + 1}/4 ${version}, ${trial.timingSource}`);
    }
    entry.benchmarkGates = benchmarkGates(entry.trials, entry.snapshots, CONFIG.order);
    for (const session of sessions) { entry.wakes.push(await bounded(wakeCheck(session, profile), 90_000, 'Physical Core wake')); checkpoint(); }
    const [a, b] = entry.wakes;
    const matrix = compareMatrices(cameraMatrices(a.before.camera), cameraMatrices(b.before.camera), CONFIG.cameraTolerance);
    entry.wakeComparison = [gate('ABWakeFocusCameraUnchanged', matrix.pass, matrix),
      gate('ABWakeFocusAnchorUnchanged', JSON.stringify(a.focus.frame) === JSON.stringify(b.focus.frame) && JSON.stringify(a.focus.trackCore) === JSON.stringify(b.focus.trackCore)),
      gate('ABWakeBoundsUnchanged', compareNumbers(a.before.core.bounds, b.before.core.bounds).pass),
      gate('ABWakeAssemblyUnchanged', compareNumbers(a.before.core.control.contract, b.before.core.control.contract).pass)];
    entry.state = 'complete';
  } finally {
    for (const session of sessions) {
      entry.diagnostics.push(...session.diagnostics.map(d => ({ version: session.version, ...d })));
      await bounded(session.context.close(), 10_000, 'Close audit context').catch(e => entry.diagnostics.push({ kind: 'cleanup', text: String(e) }));
    }
    checkpoint();
  }
}

async function run(before: string, after: string, out: string, captures: string) {
  for (const dir of [before, after]) assert(fs.existsSync(path.join(dir, 'room-creator.html')), `Missing built viewer at ${dir}`);
  assert(fs.realpathSync(before) !== fs.realpathSync(after), 'A and B must be distinct frozen site directories');
  assert(![before, after].some(dir => out === dir || out.startsWith(dir + path.sep)), 'Audit output must not alter either frozen site');
  fs.mkdirSync(out, { recursive: true });
  const subjects = PROFILES.flatMap(profile => showcase.map(home => ({ home, profile })));
  const report: Data = { schemaVersion: 1, status: 'running', startedAt: new Date().toISOString(), configuration: { ...CONFIG, profiles: PROFILES,
    houses: showcase.map(h => ({ house: h.id, family: h.slug })), sites: { before, after }, captures, surfaces: 'enabled in BOTH variants', expectedCases: 10, expectedPhysicalClicks: 20 },
    interpretation: 'Full viewer composer at a fixed core-orbit camera. Mobile is DPR2 touch/viewport emulation with 4x CPU throttling on the host GPU, not a physical handset. gpuWallproxy includes CPU submission plus gl.finish and must not be described as a GPU timer or FPS.',
    environment: { node: process.version, platform: process.platform, arch: process.arch, cpu: os.cpus()[0]?.model, logicalCpus: os.cpus().length, loadAtStart: os.loadavg(), launchArgs: LAUNCH_ARGS, portalGL: process.env.PORTAL_GL ?? 'helper-default-software' },
    cases: subjects.map(({ home, profile }) => ({ house: home.id, family: home.slug, profile: profile.id, state: 'queued', snapshots: {}, trials: [], wakes: [], diagnostics: [], gates: [] })) };
  const checkpoint = () => {
    for (const c of report.cases) c.gates = allGates(c);
    report.updatedAt = new Date().toISOString();
    report.failedGates = report.cases.flatMap(c => c.gates.filter(g => !g.pass).map(g => ({ house: c.house, profile: c.profile, ...g })));
    report.progress = { total: subjects.length, complete: report.cases.filter(c => c.state === 'complete').length, failed: report.cases.filter(c => c.state === 'failed').length };
    const tmp = path.join(out, `.home-audit.${process.pid}.tmp`); fs.writeFileSync(tmp, JSON.stringify(report, null, 2) + '\n'); fs.renameSync(tmp, path.join(out, 'home-audit.json'));
  };
  let browser: any, servers: Data = {}, interrupted = false;
  const interrupt = () => { interrupted = true; report.status = 'interrupted'; checkpoint(); void browser?.close().catch(() => {}); };
  process.once('SIGINT', interrupt); process.once('SIGTERM', interrupt); checkpoint();
  try {
    servers = { before: await serve(before), after: await serve(after) };
    const pw = await loadPlaywright();
    const launch = () => bounded(pw.chromium.launch({ headless: true, args: LAUNCH_ARGS, timeout: CONFIG.readyTimeoutMs }), CONFIG.readyTimeoutMs + 1000, 'Launch Chromium');
    browser = await launch(); report.environment.browser = browser.version();
    for (const [i, subject] of subjects.entries()) {
      if (interrupted) break;
      const c = report.cases[i]; c.state = 'running'; checkpoint();
      console.log(`Core home ${i + 1}/10: ${subject.profile.id}/${subject.home.id}`);
      try { await auditCase(browser, servers, subject.home, subject.profile, c, out, captures, checkpoint); }
      catch (e) {
        c.state = 'failed'; c.error = e instanceof Error ? e.stack : String(e); checkpoint();
        // End any timed-out evaluation before the next case can touch the GPU.
        await bounded(browser.close(), 15_000, 'Close failed browser').catch(() => {});
        if (!interrupted && i < subjects.length - 1) browser = await launch();
      }
    }
    report.status = interrupted ? 'interrupted' : report.failedGates.length ? 'failed' : 'passed';
  } catch (e) { report.status = interrupted ? 'interrupted' : 'failed'; report.error = e instanceof Error ? e.stack : String(e); }
  finally {
    process.removeListener('SIGINT', interrupt); process.removeListener('SIGTERM', interrupt);
    if (browser) await bounded(browser.close(), 15_000, 'Close Chromium').catch(e => { report.status = 'failed'; report.cleanupError = String(e); });
    for (const server of Object.values<any>(servers)) await bounded(server.close(), 10_000, 'Close site server').catch(() => {});
    report.finishedAt = new Date().toISOString(); checkpoint();
  }
  console.log(JSON.stringify({ status: report.status, ...report.progress, failedGates: report.failedGates.length, report: path.join(out, 'home-audit.json') }));
  if (report.status !== 'passed') process.exitCode = 1;
}

/** The studio writes its final status only after releasing its browser. A
 * partial/missing JSON file is still pending; any terminal failure blocks GPU.
 */
async function waitForStudio(file: string, out: string) {
  const deadline = Date.now() + 30 * 60_000;
  let previous = '';
  for (;;) {
    let status = 'pending', error: string | undefined;
    try { const report = JSON.parse(fs.readFileSync(file, 'utf8')); status = report.status ?? 'pending'; error = report.error; }
    catch (e) { if (!(e instanceof SyntaxError) && (e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
    if (status === 'passed') { console.log(`Studio passed; beginning sequential home audit: ${file}`); return; }
    if (['failed', 'interrupted', 'error', 'blocked', 'cancelled'].includes(status) || Date.now() > deadline) {
      const reason = Date.now() > deadline ? 'Studio dependency did not pass within 30 minutes' : `Studio dependency is ${status}`;
      fs.mkdirSync(out, { recursive: true });
      fs.writeFileSync(path.join(out, 'home-audit.json'), JSON.stringify({ status: 'blocked', browserLaunched: false,
        dependency: { file, status, error }, error: reason, updatedAt: new Date().toISOString() }, null, 2) + '\n');
      throw new Error(`${reason}; no browser launched. ${file}`);
    }
    if (status !== previous) { console.log(`Waiting for sequential GPU slot: studio ${status}`); previous = status; }
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
}

export function selfTest() {
  assert.deepEqual(CONFIG.order, ['before', 'after', 'after', 'before']);
  assert.equal(CONFIG.warmupFrames, 30); assert.equal(CONFIG.samplesPerRun, 30);
  assert.equal(PROFILES.length * showcase.length, 10); assert.equal(PROFILES[1].dpr, 2); assert.equal(PROFILES[1].cpuRate, 4);
  assert(compareNumbers([1, 2], [1, 2]).pass); assert(!compareNumbers([1], [1, 2]).pass);
  assert(!compareNumbers([NaN], [NaN]).pass); assert(!compareNumbers([], []).pass);
  assert(!compareNumbers([1], [1.001]).pass);
  assert.equal(regression(10, 11.5, CONFIG.gpuRegressionMs, CONFIG.gpuRegressionFraction).regressed, false);
  assert.equal(regression(10, 11.501, CONFIG.gpuRegressionMs, CONFIG.gpuRegressionFraction).regressed, true);
  const matrix = Array.from({ length: 16 }, (_, i) => i % 5 === 0 ? 1 : 0);
  const camera = { matrixWorld: matrix, projectionMatrix: matrix }, actual = { width: 1280, height: 800 };
  const metrics = { camera, meshes: 10, triangles: 20, materials: 3, textures: 4, geometries: 5, geometryBytes: 100, drawCalls: 100, renderTriangles: 200 };
  const refs = Object.fromEntries(['before', 'after'].map(v => [v, { matrices: cameraMatrices(camera), actual, counts: counts(metrics) }]));
  const trials = CONFIG.order.map((version, round) => ({ version, round, timingSource: 'EXT_disjoint_timer_query', disjoint: false, queryTimeouts: 0,
    samples: Array.from({ length: 30 }, (_, index) => ({ index, cpuSubmitMs: 1, gpuMs: version === 'after' ? 11 : 10, gpuWallproxyMs: null })), initialMetrics: metrics, metrics, actual }));
  assert(benchmarkGates(trials, refs, CONFIG.order).every(g => g.pass));
  assert.equal(summarizeTrials(trials).before.gpuMs.samples, 60);
  const proxy = trials.map(t => ({ ...t, timingSource: 'gpuWallproxy', samples: t.samples.map(s => ({ ...s, gpuMs: null, gpuWallproxyMs: 10 })) }));
  assert(benchmarkGates(proxy, refs, CONFIG.order).every(g => g.pass));
  const mixed = [trials[0], ...proxy.slice(1)]; assert(!benchmarkGates(mixed, refs, CONFIG.order).every(g => g.pass));
  const broken = structuredClone(trials); broken[1].disjoint = true;
  assert(!benchmarkGates(broken, refs, CONFIG.order).find(g => g.name === 'validTimerQueries')!.pass);
  const short = structuredClone(trials); short[0].samples.pop();
  assert(!benchmarkGates(short, refs, CONFIG.order).find(g => g.name === 'completeTimingSamples')!.pass);
  const mock: Data = { metrics: { ...metrics, pixelRatio: 1, bufferWidth: 1280, bufferHeight: 800, info: { autoReset: false },
    surfaceReport: { enabled: true, library: { entries: 1 }, core: [{}] } }, startCamera: camera,
    actual: { ...actual, cssWidth: 1280, cssHeight: 800, canvasWidth: 1280, canvasHeight: 800, devicePixelRatio: 1, viewport: { width: 1280, height: 800 } },
    counterAudit: { observed: true, resetCalls: 1, resetsWithAutoResetFalse: 1 }, postFX: { targets: [{ width: 1280, height: 800, samples: 0 }] },
    core: { open: 0, lid: null, api: ['box', 'anchors', 'setPower', 'spin', 'tick'], dimensions: [.232, .09, .205], control: { ringOffset: 0, bezelOffset: 0 } } };
  assert(snapshotGates(mock, PROFILES[0], 'before').every(g => g.pass));
  mock.metrics.surfaceReport.enabled = false;
  assert(!snapshotGates(mock, PROFILES[0], 'before').find(g => g.name === 'featuredTexturesEnabled')!.pass);
  console.log('CPU self-tests passed: 10 cases, both-textures-on gate, ABBA/60 samples per variant, timer/proxy separation, disjoint and missing-sample rejection, unchanged thresholds, finite bounds, full-frame counters and physical profile configuration. No browser launched.');
}

async function main() {
  const { values } = parseArgs({ options: { 'parent-ready': { type: 'boolean' }, plan: { type: 'boolean' }, 'self-test': { type: 'boolean' }, help: { type: 'boolean' },
    before: { type: 'string', default: path.join(BASE, 'before-site') }, after: { type: 'string', default: path.join(BASE, 'after-site') },
    out: { type: 'string', default: path.join(BASE, 'home-audit') }, captures: { type: 'string', default: 'after' }, 'wait-for': { type: 'string' } } });
  if (values.help) { console.log('PORTAL_GL=default node --experimental-strip-types scripts/audit-core-homes.mts [--plan | --self-test | --parent-ready] [--before DIR] [--after DIR] [--out DIR] [--captures after|both|none] [--wait-for studio-audit.json]'); return; }
  if (values['self-test']) { selfTest(); return; }
  assert(['after', 'both', 'none'].includes(values.captures!), '--captures must be after, both or none');
  const dirs = { before: path.resolve(values.before!), after: path.resolve(values.after!), out: path.resolve(values.out!) };
  if (values.plan || !values['parent-ready']) { console.log(JSON.stringify({ status: 'awaiting-parent-GPU-slot', ...dirs, configuration: CONFIG, profiles: PROFILES,
    homes: showcase.map(h => ({ house: h.id, family: h.slug })), surfaces: 'ON in both variants', cases: 10, physicalClicks: 20,
    captures: values.captures, waitFor: values['wait-for'], execution: 'No browser launched and no reports written. Pass --parent-ready only after the parent confirms the sequential GPU slot.' }, null, 2)); return; }
  if (values['wait-for']) await waitForStudio(path.resolve(values['wait-for']), dirs.out);
  await run(dirs.before, dirs.after, dirs.out, values.captures!);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main().catch(e => { console.error(e); process.exitCode = 1; });
}
