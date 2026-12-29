import { PCFShadowMap, PerspectiveCamera, Scene, SRGBColorSpace, WebGPURenderer, type ArrayCamera, type Matrix4 } from 'three/webgpu';
import { detectTier, isHeadset, isMobile, type DeviceSignals, type NavigatorLike, textureLimits } from './detect';
import { resolveFeatures, type TierFeatures } from './features';
import { PerformanceMonitor } from './PerformanceMonitor';
import { QualityManager, type TierStore } from './QualityManager';
import { ResourceScope, type Disposable } from './ResourceScope';
import { DETAIL_LAYER, FLOOR_LAYER } from '../rendering/layers';
import { installToneMapping, toneMappingFor, type ToneMappingName } from '../rendering/toneMapping';

export interface EngineOptions {
  container: HTMLElement;
  /** Use the WebGL2 backend even where WebGPU works. */
  forceWebGL?: boolean;
  store?: TierStore | null;
}

export interface FrameContext { /** Seconds since the last frame, at most 0.1. */ delta: number; elapsed: number; xrFrame: XRFrame | null }
export type FrameHandler = (context: FrameContext) => void;

/** A little under a thirtieth of a second, so that a display's own rhythm decides which frame is next. */
const HALF_RATE_MS = 29;

/** Every so many frames the work of one is measured. */
const MEASURE_EVERY = 12;

/** Resolves when the graphics card is through with everything it was given so far. */
function finished(renderer: WebGPURenderer): Promise<unknown> {
  const { device } = renderer.backend as unknown as { device?: GPUDevice };
  if (device) return device.queue.onSubmittedWorkDone();
  const gl = renderer.getContext() as unknown as WebGL2RenderingContext, fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  return new Promise<void>((resolve) => {
    const look = (): void => {
      if (fence && !gl.isContextLost() && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) { setTimeout(look, 2); return; }
      gl.deleteSync(fence);
      resolve();
    };
    setTimeout(look, 2);
  });
}

interface AdapterFacts { gpu: string; isFallbackAdapter: boolean; maxTextureDimension2D: number; maxStorageBufferBindingSize: number }

/** A GPUDevice reports the limits it was given, not what the hardware can do, so the adapter itself is asked. */
function readAdapter(adapter: GPUAdapter): AdapterFacts {
  const { vendor, architecture, device, description, isFallbackAdapter } = adapter.info;
  return { gpu: [vendor, architecture, device, description].join(' ').toLowerCase(), isFallbackAdapter,
    maxTextureDimension2D: adapter.limits.maxTextureDimension2D, maxStorageBufferBindingSize: adapter.limits.maxStorageBufferBindingSize };
}

function readWebGL(gl: WebGL2RenderingContext): AdapterFacts {
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  return { gpu: String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).toLowerCase(), isFallbackAdapter: false,
    maxTextureDimension2D: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number, maxStorageBufferBindingSize: 0 };
}

/** Turns a projection that maps near to far onto -1 to 1 (WebGL) or 0 to 1 (WebGPU) into one that maps them onto 1 to 0. Leaves a matrix that already does. */
export function reverseDepth({ elements: m }: Matrix4, zeroToOne: boolean): void {
  if (m[14]! > 0) return;
  const k = zeroToOne ? -1 : -0.5;
  m[2]! *= k;
  m[6]! *= k;
  m[10] = zeroToOne ? -1 - m[10]! : -(1 + m[10]!) / 2;
  m[14]! *= k;
}

/** A reversed depth buffer stays exact out to the horizon. A session brings projections of its own, and three.js hands those on as they are. */
function reverseSessionDepth(renderer: WebGPURenderer, webgpu: boolean): void {
  const xr = renderer.xr as unknown as { updateCamera(camera: PerspectiveCamera): void; getCamera(): ArrayCamera; isPresenting: boolean }, update = xr.updateCamera.bind(xr);
  if (!(renderer as unknown as { reversedDepthBuffer: boolean }).reversedDepthBuffer) return;
  xr.updateCamera = (camera) => {
    update(camera);
    if (!xr.isPresenting) return;
    const both = xr.getCamera();
    for (const eye of [...both.cameras, both, camera]) {
      reverseDepth(eye.projectionMatrix, webgpu);
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
      (eye as unknown as { _reversedDepth: boolean })._reversedDepth = true;
    }
  };
}

/** Owns the renderer, the canvas, the frame loop and the active tier. Everything drawn is added to it by other systems. */
export class Engine implements Disposable {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(50, 1, 0.05, 4000);
  readonly monitor = new PerformanceMonitor();
  private readonly scope = new ResourceScope();
  private readonly updates = new Set<FrameHandler>();
  private readonly featureListeners = new Set<(features: TierFeatures) => void>();
  private readonly errorListeners = new Set<(error: Error) => void>();
  private draw: FrameHandler = () => { this.renderer.render(this.scene, this.camera); };
  private stopped: Error | null = null;
  private last: number | null = null;
  private elapsed = 0;
  private untilMeasure = MEASURE_EVERY;
  /** The size of the picture is somebody else's for now. */
  private lent = false;
  private activeFeatures: TierFeatures;
  private featureKey: string;

  private constructor(readonly renderer: WebGPURenderer, readonly quality: QualityManager, readonly signals: DeviceSignals, private readonly container: HTMLElement) {
    this.camera.layers.enable(DETAIL_LAYER);
    this.camera.layers.enable(FLOOR_LAYER);
    this.scope.own(quality);
    this.scope.own(this.monitor);
    this.activeFeatures = this.resolve();
    this.featureKey = JSON.stringify(this.activeFeatures);
    this.monitor.tier = quality.tier;
    this.scope.defer(this.monitor.onWindow((median, work) => quality.recordWindow(median, work)));
    this.scope.defer(quality.subscribe(() => this.onQuality()));
    this.scope.listen(document, 'visibilitychange', () => { this.last = null; this.monitor.reset(); });
    this.renderer.onDeviceLost = (info) => {
      this.stop();
      this.fail(new Error(`The graphics device was lost: ${info.message || info.reason || 'unknown reason'}`));
    };
    const observer = new ResizeObserver(() => this.resize());
    observer.observe(container);
    this.scope.defer(() => observer.disconnect());
    this.resize();
  }

  static async create(options: EngineOptions): Promise<Engine> {
    const nav = navigator as Navigator & NavigatorLike, headset = isHeadset(nav);
    // A headset browser whose WebXR cannot present WebGPU must start on WebGL2: the backend cannot change once running.
    const needsWebGL = options.forceWebGL === true || (headset && !('XRGPUBinding' in globalThis));
    // Reuse this probe for the shader limits instead of asking WebKit to select a GPU a second time.
    const adapter = needsWebGL ? null : await nav.gpu?.requestAdapter({ powerPreference: 'high-performance' }).catch(() => null);
    // Do not re-probe a GPU after a failed adapter request. A later retry can
    // return a GPUCanvasContext where the detection code expects WebGL2.
    const forceWebGL = !adapter;
    // A headset may read the depth buffer to steady its picture, and takes near for 0.
    const renderer = new WebGPURenderer({ antialias: true, powerPreference: 'high-performance', reversedDepthBuffer: !headset, forceWebGL, requiredLimits: adapter ? await textureLimits(adapter.limits) : {} });
    try {
      await renderer.init();
      const webgpu = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend === true;
      const facts = webgpu && adapter ? readAdapter(adapter) : readWebGL(renderer.getContext() as unknown as WebGL2RenderingContext);
      const signals: DeviceSignals = { ...facts, backend: webgpu ? 'webgpu' : 'webgl2', mobile: isMobile(nav), headset, devicePixelRatio: window.devicePixelRatio,
        cssPixels: Math.max(1, options.container.clientWidth * options.container.clientHeight), memory: nav.deviceMemory, cores: nav.hardwareConcurrency };
      renderer.outputColorSpace = SRGBColorSpace;
      // The sky is drawn last, and leaves share their pixels with whatever is behind them, so that has to be opaque already.
      renderer.setClearColor(0x000000, 1);
      installToneMapping(renderer);
      reverseSessionDepth(renderer, webgpu);
      renderer.toneMapping = toneMappingFor('agx');
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = PCFShadowMap;
      // A frame is several passes; counts are reset by hand so they cover all of them.
      renderer.info.autoReset = false;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'none';
      options.container.append(renderer.domElement);
      return new Engine(renderer, new QualityManager(detectTier(signals), options.store ?? null), signals, options.container);
    } catch (error) {
      renderer.domElement.remove();
      renderer.dispose();
      throw error;
    }
  }

  get features(): TierFeatures { return this.activeFeatures; }

  /** Runs before drawing, every frame. */
  onUpdate(handler: FrameHandler): () => void {
    this.updates.add(handler);
    return () => { this.updates.delete(handler); };
  }

  /** Runs when the active tier's features change, so systems can rebuild what depends on them. */
  onFeatures(listener: (features: TierFeatures) => void): () => void {
    this.featureListeners.add(listener);
    return () => { this.featureListeners.delete(listener); };
  }

  /** The picture has stopped for good. Whoever asks after that is told at once. */
  onError(listener: (error: Error) => void): () => void {
    this.errorListeners.add(listener);
    if (this.stopped) listener(this.stopped);
    return () => { this.errorListeners.delete(listener); };
  }

  /** Replaces the plain scene render, normally with the tier's pipeline. */
  setDraw(draw: FrameHandler): void { this.draw = draw; }
  setExposure(exposure: number): void { this.renderer.toneMappingExposure = exposure; }
  setToneMapping(name: ToneMappingName): void { this.renderer.toneMapping = toneMappingFor(name); }

  /** Draws in a size of its own for a while, as for a picture to keep. The canvas stays as large as it is on the page. Returns what goes back to the window's size. */
  lend(width: number, height: number): () => void {
    this.lent = true;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    return () => { this.lent = false; this.resize(); this.monitor.reset(); };
  }

  start(): void { void this.renderer.setAnimationLoop((time: number, frame?: XRFrame) => this.tick(time, frame ?? null)); }
  stop(): void {
    void this.renderer.setAnimationLoop(null);
    this.last = null;
  }

  dispose(): void {
    this.stop();
    this.updates.clear();
    this.featureListeners.clear();
    this.errorListeners.clear();
    this.scope.dispose();
    this.renderer.domElement.remove();
    this.renderer.dispose();
  }

  private tick(time: number, xrFrame: XRFrame | null): void {
    if (this.quality.state.halfRate && this.last !== null && time - this.last < HALF_RATE_MS) return;
    const delta = this.last === null ? 0 : Math.min(0.1, Math.max(0, (time - this.last) / 1000));
    this.last = time;
    this.elapsed += delta;
    const context: FrameContext = { delta, elapsed: this.elapsed, xrFrame }, began = performance.now();
    this.renderer.info.reset();
    try {
      for (const update of [...this.updates]) update(context);
      this.draw(context);
    } catch (error) {
      this.stop();
      this.fail(error instanceof Error ? error : new Error(String(error)));
      return;
    }
    this.monitor.frame(time, this.renderer.info.render);
    if (!xrFrame && --this.untilMeasure <= 0) this.measure(began);
  }

  /** How long a frame keeps the page or the graphics card busy, whichever is longer. */
  private measure(began: number): void {
    const sent = performance.now(), { monitor } = this, window = this.last;
    this.untilMeasure = MEASURE_EVERY;
    finished(this.renderer).then(() => { if (this.last !== null && window !== null) monitor.work(Math.max(sent - began, performance.now() - sent)); }, () => { /* the device is gone, which is told elsewhere */ });
  }

  private onQuality(): void {
    this.monitor.tier = this.quality.tier;
    this.monitor.reset();
    const next = this.resolve(), key = JSON.stringify(next), changed = key !== this.featureKey;
    this.activeFeatures = next;
    this.featureKey = key;
    this.resize();
    if (changed) for (const listener of [...this.featureListeners]) listener(next);
  }

  private resolve(): TierFeatures {
    return resolveFeatures(this.quality.tier, { presenting: this.quality.state.source === 'xr', mobile: this.signals.mobile || this.signals.headset });
  }

  private resize(): void {
    // A session sizes its own framebuffer, and three.js refuses canvas changes during one.
    if (this.lent || this.renderer.xr.isPresenting) return;
    const width = Math.max(1, this.container.clientWidth), height = Math.max(1, this.container.clientHeight);
    const { maxPixelRatio, maxPixels } = this.activeFeatures;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio, Math.sqrt(maxPixels / (width * height))) * this.quality.state.renderScale);
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  private fail(error: Error): void {
    this.stopped = error;
    console.error(error);
    for (const listener of [...this.errorListeners]) listener(error);
  }
}
