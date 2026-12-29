import type { PerspectiveCamera, Scene, WebGPURenderer } from 'three/webgpu';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { NavigationController } from '../navigation/NavigationController';
import type { HomeView } from '../scene/OpenHome';
import type { Fade } from './Fade';
import type { PanelContent } from './panelLayout';
import { handOver } from './StereoView';
import { Visit, type XRMode } from './Visit';
import type { PanelColors } from './XRPanel';

export type { XRMode } from './Visit';
/** Whether a mode can be entered. `needs-webgl` is a headset that cannot show what WebGPU draws, but could what WebGL2 does. */
export type XRSupport = 'unsupported' | 'needs-webgl' | 'ready';
export type XRState = 'idle' | 'starting' | 'running' | 'ending';
/** How an attempt to enter went. `refused` is the visitor's own no, `ended` a stay that was over before it began. */
export type XROutcome = 'started' | 'busy' | 'refused' | 'unsupported' | 'needs-webgl' | 'ended' | 'failed';

export interface XRHooks {
  /** The headset is granted: switch to what it can draw. Its first picture waits for this. */
  start(mode: XRMode): void | Promise<void>;
  /** The screen is back: undo what `start` did. The first picture waits for this too. */
  end(mode: XRMode): void | Promise<void>;
  /** The real room shows behind the home: hide the sky, the landscape and the fog, or bring them back. */
  passthrough?(on: boolean): void;
  /** What the panel offers now. Asked about four times a second. */
  panel?(): PanelContent;
  /** Something on the panel was pressed. */
  press?(id: string): void;
  /** Shows the home another way while it stands on the table, from the panel or by hand, and closes it before someone steps inside: `atOnce` where nobody sees it change. Without it the model stays closed. */
  open?(view: HomeView, atOnce: boolean): void;
  /** Frames come late even though the picture is coarse: draw less far, by one or two steps, or as far as before at 0. */
  relieve?(step: number): void;
}

export interface XRManagerOptions { renderer: WebGPURenderer; scene: Scene; camera: PerspectiveCamera; navigation: NavigationController; fade: Fade; hooks: XRHooks; colors?: Partial<PanelColors> }

const SESSION: Record<XRMode, XRSessionMode> = { vr: 'immersive-vr', ar: 'immersive-ar' };
const wait = (ms: number): Promise<void> => new Promise((resolve) => { window.setTimeout(resolve, ms); });

/** Takes the visitor into a headset and back to the screen, however the stay ends: from the panel, from the headset's own menu, or because the page goes away. */
export class XRManager implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly listeners = new Set<() => void>();
  private readonly can: Record<XRMode, XRSupport> = { vr: 'unsupported', ar: 'unsupported' };
  private phase: XRState = 'idle';
  private current: XRMode | null = null;
  private session: XRSession | null = null;
  private visit: Visit | null = null;
  /** `hooks.start` was called, and this is when it is done. */
  private begun: Promise<void> | null = null;
  /** The session was handed to three.js, which then cleans up first when it ends. */
  private handed = false;
  private through = false;
  private timed: unknown = null;
  private cancelled = false;
  private closing: Promise<void> | null = null;

  constructor(private readonly options: XRManagerOptions) {
    const { renderer } = options, api = (navigator as Navigator & { xr?: XRSystem }).xr;
    if (api) {
      void this.look();
      this.scope.listen(api, 'devicechange', () => void this.look());
    }
    const over = (): void => { if (this.handed) void this.finish(); };
    renderer.xr.addEventListener('sessionend', over);
    this.scope.defer(() => renderer.xr.removeEventListener('sessionend', over));
    this.scope.listen(renderer.domElement, 'webglcontextlost', () => void this.exit());
    this.scope.listen(window, 'pagehide', () => void this.exit());
  }

  get support(): Readonly<Record<XRMode, XRSupport>> { return this.can; }
  get state(): XRState { return this.phase; }
  get mode(): XRMode | null { return this.current; }
  /** The stay in the headset that is under way, or null. */
  get active(): Visit | null { return this.visit; }

  /** Called when `support`, `state` or `mode` change. */
  onChange(listener: () => void): () => void { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; }

  /** Call straight from the click: browsers grant a headset only while they handle one. */
  async enter(mode: XRMode): Promise<XROutcome> {
    if (this.scope.disposed || this.phase !== 'idle') return 'busy';
    const support = this.can[mode], webgpu = this.webgpu;
    if (support !== 'ready') return support;
    this.cancelled = this.handed = false;
    this.set('starting', mode);
    let session: XRSession;
    try {
      session = await (navigator as Navigator & { xr: XRSystem }).xr.requestSession(SESSION[mode], { optionalFeatures: ['local-floor', 'hand-tracking', 'layers'], ...(webgpu ? { requiredFeatures: ['webgpu'] } : {}) });
    } catch (error) {
      this.set('idle', null);
      const name = error instanceof DOMException ? error.name : '';
      return name === 'NotSupportedError' ? 'unsupported' : name === 'NotAllowedError' || name === 'SecurityError' || name === 'AbortError' ? 'refused' : 'failed';
    }
    this.session = session;
    session.addEventListener('end', () => { if (this.session === session && !this.handed) void this.finish(); }, { once: true });
    if (this.scope.disposed || this.cancelled) { await this.exit(); return 'ended'; }
    const { fade, hooks, navigation, renderer, scene, camera, colors = {} } = this.options, over = (): boolean => this.session !== session;
    let dark = false;
    try {
      // three.js would only find out after it has stopped the picture on the screen.
      if (webgpu && !session.enabledFeatures?.includes('webgpu')) { await this.exit(); return 'needs-webgl'; }
      const start = navigation.standing(), knowsFloor = await session.requestReferenceSpace('local-floor').then(() => true, () => false);
      dark = true;
      await fade.out(0.12);
      if (!over()) await (this.begun = Promise.resolve(hooks.start(mode)));
      if (!over()) {
        renderer.xr.enabled = true;
        renderer.xr.setReferenceSpaceType(knowsFloor ? 'local-floor' : 'local');
        this.handed = true;
        this.keepTime();
        await handOver(renderer, session);
      }
      if (over()) { await this.closing; return 'ended'; }
      this.through = session.environmentBlendMode !== 'opaque';
      if (this.through) hooks.passthrough?.(true);
      // From here the visit decides when it gets light.
      dark = false;
      this.visit = new Visit({ renderer, scene, camera, session, mode, fade, colors, start, knowsFloor, site: navigation.site,
        pick: (origin, direction) => navigation.pick(origin, direction),
        opened: () => navigation.opened, open: hooks.open ? (view, atOnce) => hooks.open!(view, atOnce) : null,
        panel: () => hooks.panel?.() ?? { title: '', rows: [] }, press: (id) => hooks.press?.(id), relieve: (step) => hooks.relieve?.(step), exit: () => void this.exit() });
      fade.setImmersive(true);
      navigation.ride(this.visit);
      this.set('running', mode);
      return 'started';
    } catch (error) {
      if (over()) { await this.closing; return 'ended'; }
      console.error(error);
      await this.exit();
      return 'failed';
    } finally { if (dark) void fade.in(); }
  }

  /** Back to the screen. Safe to call at any time, and more than once. */
  async exit(): Promise<void> {
    const { session, options: { renderer } } = this;
    this.cancelled = true;
    if (!session) { await this.closing; return; }
    // A headset that was taken off or lost may never answer.
    await Promise.race([session.end().catch(() => { /* already over */ }), wait(1500)]);
    for (let i = 0; i < 20 && this.session === session && renderer.xr.isPresenting; i++) await wait(25);
    // A native end event may have restored the page and the visitor may have entered another mode
    // before this end() promise settles. Only the session we were asked to end belongs to this exit.
    if (this.session === session) await this.finish();
    else if (!this.session) await this.closing;
  }

  /** Call once a frame, after `fade.update` and before `navigation.update`. */
  update(delta: number, frame: XRFrame | null): void { if (frame && this.phase === 'running') this.visit?.update(delta, frame); }

  dispose(): void { void this.exit(); this.listeners.clear(); this.scope.dispose(); }

  private get webgpu(): boolean { return (this.options.renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend === true; }

  /** As it returns to the screen, three.js calls the loop once without a time, after which no clock would make sense. */
  private keepTime(): void {
    const { renderer } = this.options, loop = renderer.getAnimationLoop();
    if (!loop || loop === this.timed) return;
    const timed = (time: number | undefined, frame?: XRFrame): void => { if (time !== undefined) loop(time, frame); };
    this.timed = timed;
    void renderer.setAnimationLoop(timed);
  }

  private async look(): Promise<void> {
    const api = (navigator as Navigator & { xr: XRSystem }).xr, blocked = this.webgpu && !('XRGPUBinding' in globalThis);
    for (const mode of ['vr', 'ar'] as const) {
      // Pages in a frame without permission are answered with an error.
      const offered = await api.isSessionSupported(SESSION[mode]).catch(() => false);
      this.can[mode] = !offered ? 'unsupported' : blocked ? 'needs-webgl' : 'ready';
    }
    this.tell();
  }

  private finish(): Promise<void> {
    if (!this.closing && this.session) this.closing = this.close().finally(() => { this.closing = null; });
    return this.closing ?? Promise.resolve();
  }

  private async close(): Promise<void> {
    const { visit, begun, current: mode, options: { fade, hooks, navigation, renderer } } = this, place = visit?.place ?? null;
    this.session = this.visit = this.begun = null;
    this.set('ending', mode);
    if (visit) {
      // The screen starts dark, as it is about to show another picture than the one it stopped at.
      void fade.out(0);
      fade.setImmersive(false);
      visit.dispose();
      navigation.ride(null);
      // Whoever comes back into a room wants its ceiling.
      if (navigation.opened && navigation.mode !== 'orbit') hooks.open?.({ mode: 'whole' }, true);
      if (place) navigation.stand(place);
    }
    renderer.xr.enabled = false;
    try {
      if (this.through) hooks.passthrough?.(false);
      this.through = false;
      // Whatever `start` still builds is finished before it is undone.
      if (begun) { await begun.catch(() => { /* told by `enter` */ }); await hooks.end(mode!); }
    } catch (error) { console.error(error); }
    if (visit) await fade.in(0.4);
    this.set('idle', null);
  }

  private set(state: XRState, mode: XRMode | null): void { this.phase = state; this.current = mode; this.tell(); }
  private tell(): void { for (const listener of [...this.listeners]) listener(); }
}
