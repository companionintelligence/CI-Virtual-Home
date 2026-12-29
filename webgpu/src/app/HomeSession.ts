import { Frustum, Matrix4, Vector3, type Object3D } from 'three/webgpu';
import type { Engine, FrameContext } from '../core/Engine';
import { ExposureController } from '../core/ExposureController';
import { availableEffects, withoutEffects, type Effect, type TierFeatures } from '../core/features';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { NavigationController, type Finder, type Motion } from '../navigation/NavigationController';
import type { LightField } from '../light/LightField';
import { viewTan } from '../navigation/pose';
import { EYE } from '../navigation/visitor';
import { RenderPipeline, shaftsOf } from '../rendering/pipeline/RenderPipeline';
import type { ToneMappingName } from '../rendering/toneMapping';
import { HeightFog } from '../rendering/tsl/heightFogNode';
import { loadImpostorAtlas, type ImpostorAtlas } from '../scene/FoliageImpostorSystem';
import { HomeGenerator, type Home } from '../scene/HomeGenerator';
import type { HomeView } from '../scene/OpenHome';
import type { ModelSet } from '../scene/models/load';
import { firstView } from '../scene/firstView';
import type { PlanRoom } from '../scene/plan';
import type { Planned } from '../scene/planPlace';
import { SkyAndLightingSystem, type LightingPreset, type Weather } from '../scene/SkyAndLightingSystem';
import { DETAIL_LAYER } from '../rendering/layers';
import { h } from '../ui/dom';
import { Fade } from '../xr/Fade';
import { IdlePolicy, mayRest } from './idle';
import { ShadeMeter } from './ShadeMeter';
import { WHOLE } from './Views';

/** What the visitor chose for the light: a preset with its weather, or the sun at an hour. */
export type Daytime = LightingPreset | number;

export interface SessionOptions { engine: Engine; /** Takes the gestures. */ element: HTMLElement; /** Lies over the picture and holds the fade. */ overlay: HTMLElement; /** Holds the thumbstick, clear of the controls. */ sticks: HTMLElement; time: Daytime; /** A picture that drifts by itself and takes no input. */ embed: boolean }

/** Frames a picture needs to come to rest: the temporal effects of tier 2 collect them. */
const settling = (features: TierFeatures): number => (features.screenSpace ? 28 : 3);
/** The parts of a tier that the home itself is built from; the others only change the passes. */
const built = ({ ambientOcclusion: _a, bloom: _b, screenSpace, maxPixelRatio: _p, ...rest }: TierFeatures): string => JSON.stringify([rest, screenSpace?.floorReflection ?? null]);
/** The next frame of the page. A headset, or another tab in front, stops them, and work that waits for one must go on. */
/** Milliseconds that a photograph waits for its light at most, and the last picture of a home that was built again for the people of a scene. */
const PATIENCE = 8000;
const frame = (): Promise<void> => new Promise((done) => { const late = window.setTimeout(done, 80); requestAnimationFrame(() => { window.clearTimeout(late); done(); }); });
/** Milliseconds of work between two frames while a home is being lit. */
const SLICE = 28;
/** The visitor's device asks for less motion. */
export const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** What a home is shown with: light that was worked out beforehand, if it is there, and how it is opened. `progress` goes from 0 to 1. */
export interface ShowOptions { light: LightField | null; view?: HomeView; /** What its file brought along; the session disposes them. */ models?: ModelSet | null; progress?: (share: number) => void }
/** The way of being opened that shows all of a home. */
const APART: HomeView = { mode: 'floors' };
/** Seconds between two mixes of light worked out beforehand: each holds up a frame. */
const REMIX = 0.12;

interface Rig { key: string; lighting: SkyAndLightingSystem; generator: HomeGenerator; scope: ResourceScope }

/** The home on screen, its light, its lens and the visitor in it. It draws only when something has changed. */
export class HomeSession implements Disposable {
  readonly fade: Fade;
  readonly nav: NavigationController;
  /** Runs before each frame is drawn: for what moves a scene, such as a story's stop. Returns whether it changed the picture. */
  readonly animators = new Set<(context: FrameContext) => boolean>();
  /** What moves on its own and is worth a gentler rate, as leaves are: asked before each frame whether it does right now. */
  readonly living = new Set<() => boolean>();
  /** The headset, which moves the visitor before anything else of a frame happens. */
  vehicle: { update(delta: number, frame: XRFrame | null): void } | null = null;
  /** Stops the picture stays darker than a camera would have it, for a story that turns the lights down. */
  hush = 0;
  /** Counts of the last frame that was drawn. */
  readonly drawn = { draws: 0, triangles: 0 };
  private readonly scope = new ResourceScope();
  private readonly engine: Engine;
  private readonly fog = new HeightFog();
  private readonly exposure = new ExposureController({ outdoorLux: 1000, indoorLux: 100 });
  private readonly idle = new IdlePolicy();
  private readonly shade = new ShadeMeter();
  private readonly atlas: ImpostorAtlas;
  private readonly embed: boolean;
  private readonly overlay: HTMLElement;
  private readonly lightListeners = new Set<(chosen: boolean) => void>();
  private readonly buildListeners = new Set<() => void>();
  private readonly viewListeners = new Set<(view: HomeView) => void>();
  private readonly shapeListeners = new Set<() => void>();
  private rig: Rig | null = null;
  private pipeline: RenderPipeline | null = null;
  private planned: Planned | null = null;
  private onFile: LightField | null = null;
  private models: ModelSet | null = null;
  private opened: HomeView = WHOLE;
  private mixed = 0;
  private off = new Set<Effect>();
  private daytime: Daytime;
  private cut = false;
  /** The camera has moved since the last frame. */
  private moved = false;
  private changed = false;
  private stirred = 0;
  private seen = { revision: -1, exposure: 0, focus: 0, aperture: 0 };
  private busy = 0;
  private work: Promise<void> = Promise.resolve();
  /** What else has to be back before the last picture of a home that is built again goes; null while there is no such picture. */
  private guests: Promise<unknown>[] | null = null;
  /** The real room shows behind the home. */
  private through = false;
  /** How much a headset that cannot keep up leaves out. It holds for the next home as well. */
  private spared = 0;
  private frames = 0;
  private readonly sight = { view: new Frustum(), matrix: new Matrix4(), at: new Vector3() };
  /** Which way the visitor looks, for the light meter. */
  private readonly toward = new Vector3();

  static async create(options: SessionOptions): Promise<HomeSession> { return new HomeSession(options, await loadImpostorAtlas(options.engine.renderer)); }

  private constructor({ engine, element, overlay, sticks, time, embed }: SessionOptions, atlas: ImpostorAtlas) {
    this.engine = engine; this.daytime = time; this.embed = embed; this.overlay = overlay;
    this.atlas = this.scope.own(atlas);
    this.fade = this.scope.own(new Fade(overlay));
    this.nav = this.scope.own(new NavigationController({ camera: engine.camera, element, overlay: sticks, veil: this.fade }));
    engine.scene.fogNode = this.fog.node;
    this.scope.defer(() => { engine.scene.fogNode = null; });
    // A tap that moves nothing wakes a phone as well.
    const touched = (): void => { this.stirred = performance.now(); };
    element.addEventListener('pointerdown', touched, { passive: true });
    this.scope.defer(() => { element.removeEventListener('pointerdown', touched); });
    this.scope.defer(this.nav.onMove((motion: Motion) => { this.changed = this.moved = true; if (motion === 'cut') this.cut = true; }));
    this.scope.defer(engine.onFeatures(() => { this.redraw(); this.rebuild(); }));
    this.scope.defer(engine.quality.subscribe(() => this.redraw()));
    this.scope.defer(engine.onUpdate((context) => this.update(context)));
    engine.setDraw((context) => this.draw(context));
    // After the engine's own observer, which clears the canvas when it fits it to the window.
    const observer = new ResizeObserver(() => this.redraw());
    observer.observe(engine.renderer.domElement.parentElement!);
    this.scope.defer(() => observer.disconnect());
  }

  get home(): Home | null { return this.rig?.generator.current ?? null; }
  get lighting(): SkyAndLightingSystem | null { return this.rig?.lighting ?? null; }
  get place(): Planned | null { return this.planned; }
  get time(): Daytime { return this.daytime; }
  /** The light of this home that was worked out beforehand, as it is mixed for the hour and the lamps of now. */
  get light(): LightField | null { return this.onFile; }
  get hour(): number { return this.rig?.lighting.hour ?? (typeof this.daytime === 'number' ? this.daytime : 12); }
  get effectsOff(): ReadonlySet<Effect> { return this.off; }
  /** What this device draws at its quality, before anything was switched off. */
  get effects(): Effect[] { return availableEffects(this.engine.features); }
  /** How the home is opened. */
  get view(): HomeView { return this.opened; }
  /** Resolves when the home stands as the quality wants it. */
  get settled(): Promise<void> { return this.work; }
  /** Nothing moves, so the picture on screen is kept and the graphics card rests. */
  get resting(): boolean { return this.idle.resting; }
  /** Seconds since the picture last changed for another reason than wind and water. */
  get quiet(): number { return this.busy > 0 ? 0 : (performance.now() - this.stirred) / 1000; }
  get features(): TierFeatures { return withoutEffects(this.engine.features, this.off); }
  /** The visitor wears a headset. */
  get immersive(): boolean { return this.engine.renderer.xr.isPresenting; }

  /** The light has changed; `chosen` when the visitor asked for it. */
  onLight(listener: (chosen: boolean) => void): () => void { this.lightListeners.add(listener); return () => { this.lightListeners.delete(listener); }; }
  /** The home is on its way to another view. */
  onView(listener: (view: HomeView) => void): () => void { this.viewListeners.add(listener); return () => { this.viewListeners.delete(listener); }; }
  /** Called in every frame in which an opened home, or the camera around it, has moved: for what the page writes on the picture. */
  onShape(listener: () => void): () => void { this.shapeListeners.add(listener); return () => { this.shapeListeners.delete(listener); }; }
  /** The home is about to be built again: whatever was added to it by hand has to go first. */
  /** Keeps the last picture of a home that is being built again until `guest` has come to an end as well, if that does not take too long. False where no picture is on screen, as in a headset. */
  awaits(guest: Promise<unknown>): boolean { this.guests?.push(guest); return this.guests !== null; }
  onBuild(listener: () => void): () => void { this.buildListeners.add(listener); return () => { this.buildListeners.delete(listener); }; }

  /** Builds a planned home in place of the one there, and lights every room before it can be seen. */
  async show(planned: Planned, { light, view = WHOLE, models = null, progress = () => {} }: ShowOptions): Promise<void> {
    const { xr } = this.engine.renderer, dark = xr.isPresenting, before = this.models;
    this.busy++;
    // On a screen the page covers the home that goes; a headset has only the fade.
    if (dark) await this.fade.out();
    try {
      this.planned = planned;
      this.onFile = light;
      this.models = models;
      this.opened = view;
      for (const listener of [...this.viewListeners]) listener(view);
      await this.atlas.load(planned.plan);
      await this.construct(progress);
      before?.dispose();
    } finally { this.stands(); if (dark) void this.fade.in(0.4); }
  }

  /** Has the visit begin in a room, on foot, with the eye used to its light. False in one too full to stand in. */
  async begin(room: PlanRoom): Promise<boolean> {
    const { nav } = this, at = nav.site?.within(room);
    if (!at) return false;
    nav.stand({ feet: [at.x, at.y - EYE, at.z], yaw: at.yaw, pitch: at.pitch });
    nav.update(0);
    this.busy++;
    try { await this.settle(); } finally { this.stands(); }
    return true;
  }

  /** Light worked out beforehand that came only now. The picture stays while the home is built again behind it, and then dissolves into the new one. False: not now, because something else is being done. */
  async setLight(light: LightField): Promise<boolean> {
    if (!this.planned || this.busy > 0 || this.immersive) return false;
    this.onFile = light;
    this.busy++;
    const lift = this.hold();
    this.work = (async () => { try { await this.construct(() => {}); } finally { this.stands(); lift(); } })();
    await this.work;
    return true;
  }

  /** Opens the home, takes it to another view, or closes it. It swings there; for whoever wants less motion, and with `atOnce`, it is there at once. */
  setView(view: HomeView, atOnce = false): void {
    this.opened = view;
    // One that is being built takes it once it stands.
    if (this.busy === 0) this.take(atOnce || calm());
    for (const listener of [...this.viewListeners]) listener(view);
  }

  /** `chosen` says that the visitor asked for it, and not the page. `travels`: the sun goes there, for everyone to see. */
  setTime(time: Daytime, chosen = true, travels = chosen): void {
    this.daytime = time;
    const { lighting } = this;
    if (lighting) {
      if (typeof time === 'number') lighting.setHour(time);
      // To a light that was asked for, the sun travels, and the shadows and lamps with it.
      else if (travels && this.busy === 0 && !this.immersive && !calm()) lighting.travelTo(time);
      else lighting.applyPreset(time);
    }
    this.lit(chosen);
  }
  /** An hour with a sky of its own, as a scene of the year has it. The sun goes there where that can be seen. */
  setSky(sky: Weather): void {
    this.daytime = sky.hour;
    const { lighting } = this;
    if (lighting && this.busy === 0 && !this.immersive && !calm()) lighting.travelTo(sky); else lighting?.apply(sky);
    this.lit(false);
  }
  private lit(chosen: boolean): void { this.changed = true; for (const listener of [...this.lightListeners]) listener(chosen); }

  setToneMapping(name: ToneMappingName): void { this.engine.setToneMapping(name); this.wake(); }

  /** Leaves an effect out, or lets the quality decide about it again. */
  setEffect(name: Effect, on: boolean): void {
    if (on === !this.off.has(name)) return;
    const before = built(this.features);
    if (on) this.off.delete(name); else this.off.add(name);
    if (built(this.features) !== before) this.rebuild();
    // While shaders are being built for the passes, others must not take their place: three.js would give those that are gone their textures back, and nobody would free them.
    else if (this.busy === 0) { this.passes(); this.wake(); }
  }

  /** Shows the home on its lot and nothing around it, for a headset that shows the real room behind the home. */
  setPassthrough(on: boolean): void {
    if (on === this.through) return;
    this.through = on;
    this.reveal();
    this.fog.amount.value = on ? 0 : 1;
    this.engine.renderer.setClearAlpha(on ? 0 : 1);
  }
  /** Draws less, for a headset that cannot keep up: 1 leaves the small things out, 2 the plants as well. */
  relieve(step: number): void {
    const { camera } = this.engine;
    if (step > 0) camera.layers.disable(DETAIL_LAYER); else camera.layers.enable(DETAIL_LAYER);
    this.spared = step;
    this.reveal();
  }

  /** Something in the scene was moved or changed by hand. */
  wake(): void { this.changed = true; }

  /** Draws at once, so a canvas that was just cleared is never seen empty. */
  redraw(): void {
    this.idle.wake(settling(this.features));
    if (!this.pipeline || this.busy > 0 || this.engine.renderer.xr.isPresenting) return;
    this.nav.update(0);
    this.pipeline.render();
  }

  /**
   * Takes the picture that the camera shows in a part of the window, `width` times `height` pixels large and at rest, while the page goes on showing its last
   * frame. Null when there is nothing to take one of.
   */
  async photograph({ x, y, wide, high }: Finder, width: number, height: number): Promise<HTMLCanvasElement | null> {
    // The light that was asked for has to be there: the sun where it goes, and every room seen by it.
    // What was measured in a room arrives some frames after its picture was taken, so it has to stay that way for a while.
    for (let late = performance.now() + PATIENCE, calm = 0; calm < 8 && performance.now() < late;) { await frame(); calm = this.rig?.lighting.resting && !this.home?.probes.pending && Math.abs(this.exposure.targetEV - this.exposure.ev100) < 0.02 ? calm + 1 : 0; }
    const { engine, pipeline, nav } = this, { renderer, camera } = engine;
    if (!pipeline || this.busy > 0 || renderer.xr.isPresenting) return null;
    const picture = h('canvas', { width, height }), ink = picture.getContext('2d'), key = built(this.features), show = this.hold(), { projectionMatrix: lens, projectionMatrixInverse: back } = camera, before = lens.clone();
    // Blur is measured in pixels, of which there are more now.
    const finer = height / (renderer.domElement.height * high), frames = settling(this.features) + 4;
    this.busy++;
    const release = engine.lend(width, height);
    renderer.frameAutoUpdate = false;
    lens.premultiply(new Matrix4().set(1 / wide, 0, 0, -x / wide, 0, 1 / high, 0, -y / high, 0, 0, 1, 0, 0, 0, 0, 1));
    back.copy(lens).invert();
    pipeline.aperture.value = nav.aperture * finer;
    try {
      // Time stands still, so that leaves and water are as sharp as walls.
      for (let i = 1; i <= frames; i++) { renderer.updateFrame(0); pipeline.render(); if (i % 2 === 0 && i < frames) await frame(); }
      // A canvas can be read only within the task that drew it.
      ink?.drawImage(renderer.domElement, 0, 0);
    } finally {
      renderer.frameAutoUpdate = true;
      lens.copy(before);
      back.copy(before).invert();
      this.seen.aperture = -1;
      release();
      this.stands();
      this.redraw();
      show(0.25);
      if (built(this.features) !== key) this.rebuild();
    }
    return ink && picture;
  }

  dispose(): void {
    this.animators.clear();
    this.living.clear();
    this.lightListeners.clear();
    this.buildListeners.clear();
    this.viewListeners.clear();
    this.shapeListeners.clear();
    this.pipeline?.dispose();
    this.pipeline = null;
    this.scope.dispose();
    this.rig?.scope.dispose();
    this.rig = null;
    this.models?.dispose();
    this.models = null;
  }

  // ---- building ----

  /** Another quality, or an effect that is part of the building itself: the same home again, from the same view. */
  private rebuild(): void {
    if (!this.planned || this.busy > 0) return;
    this.busy++;
    this.work = (async () => {
      // On a screen the last picture stays until the home is there again, and the people of a scene with it. In a headset it would move with the head, so there is only the fade.
      const show = this.immersive ? null : this.hold(), guests: Promise<unknown>[] = [];
      this.guests = show && guests;
      // Whoever hears of the building waits for this work, so it has to have begun by then: there is a step between in any case.
      await (show ? Promise.resolve() : this.fade.out());
      try { await this.construct(() => {}); } finally {
        this.guests = null;
        this.stands();
        if (show) void Promise.race([Promise.allSettled(guests), new Promise((go) => { window.setTimeout(go, PATIENCE); })]).then(() => { show(0.5); }); else void this.fade.in();
      }
    })();
  }

  /** The end of building. What was asked for meanwhile happens now. */
  private stands(): void {
    const { opened } = this, shown = this.home?.opened?.shown;
    if (--this.busy > 0) return;
    this.passes();
    if (shown ? shown !== opened : opened.mode !== 'whole') this.take(true);
  }
  /** Sends the home to the view that was asked for last. */
  private take(atOnce: boolean): void {
    const { home, nav } = this;
    if (!home) return;
    home.open(this.opened, atOnce, nav.viewer);
    nav.setOpened(home.opened);
    // From where the camera is then, other buildings stand in the way.
    if (atOnce && home.opened) { nav.update(0); home.open(this.opened, true, nav.viewer); }
    this.changed = true;
  }

  /** Builds, lights and draws the home unseen. The quality may change meanwhile, and then it starts over. */
  private async construct(progress: (share: number) => void): Promise<void> {
    let key: string, refresh: boolean;
    do {
      key = built(this.features);
      await this.build(this.features, progress);
      // The shaders of the picture are built while the rooms are captured, which need their own and hardly any time of the processor.
      // If all artwork is in the first capture, avoid recapturing six faces per room on the first interactive frames.
      let painted = false;
      void this.home!.ready.then(() => { painted = true; });
      const shaders = this.rehearse();
      shaders.catch(() => {});
      await this.entire(() => this.home!.probes.prepare(this.engine.scene));
      refresh = !painted;
      await this.bake((share) => progress(0.35 + share * 0.6));
      await shaders;
      if (key !== built(this.features)) continue;
      this.passes();
      await this.settle();
    } while (key !== built(this.features));
    progress(1);
    // Pictures and rugs are painted while the home is on show already. The rooms' reflections take them in once they are there.
    const home = this.home!;
    if (refresh) void home.ready.then(() => { if (this.home === home) home.probes.invalidate(); });
  }

  /** In steps with a frame between them, so that the page answers meanwhile. */
  private async build(features: TierFeatures, progress: (share: number) => void): Promise<void> {
    const { engine } = this, key = JSON.stringify([features.shadowMapSize, features.clouds]);
    for (const listener of [...this.buildListeners]) listener();
    if (this.rig?.key !== key) {
      // The old light goes first: a headset cannot hold two homes at once.
      this.pipeline?.dispose();
      this.pipeline = null;
      this.rig?.scope.dispose();
      const scope = new ResourceScope();
      const lighting = scope.own(new SkyAndLightingSystem(engine.renderer, engine.scene, this.fog, this.exposure, { shadowMapSize: features.shadowMapSize, skySize: features.roomProbeSize > 128 ? 256 : 128, clouds: features.clouds, sunEdges: features.sunEdges }, typeof this.daytime === 'string' ? this.daytime : 'bright-midday'));
      const generator = scope.own(new HomeGenerator(engine.renderer, engine.scene, lighting, this.atlas));
      // Twice: what the first round takes of polished things still shows the rooms at the hour before.
      scope.defer(lighting.onSettled(() => this.home?.probes.invalidate(2)));
      this.rig = { key, lighting, generator, scope };
      if (typeof this.daytime === 'number') { lighting.setHour(this.daytime); lighting.update(1); lighting.update(1); }
      this.lit(false);
      progress(0.06);
      await frame();
    }
    const steps = this.rig!.generator.steps(this.planned!.plan, features, this.light, this.models?.batches);
    let step = steps.next();
    for (; !step.done; step = steps.next()) await frame();
    const home = step.value;
    home.camera = engine.camera;
    this.nav.setHome({ plan: home.plan, group: home.group, ground: home.ground });
    if (this.embed) this.drift(0);
    this.nav.update(0);
    this.take(true);
    // Light worked out beforehand has been around the rooms already.
    home.probes.invalidate(this.light ? 1 : 2);
    this.reveal();
    progress(0.3);
    await frame();
    this.passes();
    progress(0.35);
    await frame();
  }

  /** Lays the picture on screen over the canvas. Returns what makes it fade away. */
  private hold(): (seconds?: number) => void {
    const { domElement: canvas } = this.engine.renderer, picture = h('canvas', { class: 'held', width: canvas.width, height: canvas.height });
    // A canvas can be read only within the task that drew it.
    this.pipeline?.render();
    picture.getContext('2d')?.drawImage(canvas, 0, 0);
    this.overlay.append(picture);
    return (seconds = 0.9) => { picture.style.transitionDuration = `${seconds}s`; picture.classList.add('gone'); window.setTimeout(() => picture.remove(), seconds * 1000 + 100); };
  }

  private reveal(): void {
    const { rig, home, through } = this;
    if (rig) rig.lighting.skyObject.visible = !through;
    if (home) { home.alone(through); if (home.foliage) home.foliage.group.visible = this.spared < 2; }
    this.changed = true;
  }

  private async bake(progress: (share: number) => void): Promise<void> {
    const { probes } = this.home!, all = Math.max(1, probes.pending);
    for (let more = true; more;) {
      const start = performance.now();
      do more = this.capture(); while (more && performance.now() - start < SLICE);
      progress(1 - probes.pending / all);
      if (more) await frame();
    }
  }

  /** Captures the light of the next room that waits for it. What a headset adds to the scene, its black fade above all, is no part of the home. */
  private capture(): boolean {
    const { fade, engine: { scene } } = this, { probes } = this.home!;
    for (const object of scene.children) if (object === fade.mesh || object.name.startsWith('xr.')) probes.excluded.add(object);
    return probes.update(scene);
  }

  /** Does something with all that is in the home, whether a camera has it in its picture or not. */
  private async entire(work: () => Promise<void>): Promise<void> {
    const culled: Object3D[] = [];
    this.home!.group.traverse((object) => { if (object.frustumCulled) { object.frustumCulled = false; culled.push(object); } });
    try { await work(); } finally { for (const object of culled) object.frustumCulled = true; }
  }

  /**
   * An opened home and a closed one have shaders of their own, and the first frame that needs them waits for them. So the home is
   * opened once unseen the way it is not shown, and everything in it gets its shaders.
   */
  private async rehearse(): Promise<void> {
    const { engine: { renderer }, nav } = this, home = this.home!;
    if (this.embed || renderer.xr.isPresenting) return;
    const shaders: Promise<void>[] = [];
    for (const view of [this.opened.mode === 'whole' ? APART : WHOLE, this.opened]) {
      home.open(view, true, nav.viewer);
      shaders.push(this.entire(() => this.pipeline!.prepare()));
    }
    await Promise.all(shaders);
  }

  /** Draws unseen until every material is ready and the picture has come to rest. */
  private async settle(): Promise<void> {
    const { engine, nav, exposure } = this, drawn = this.frames;
    this.meter();
    // A headset takes pictures only when it asks for one; the fade is dark until enough of them were drawn.
    if (engine.renderer.xr.isPresenting) for (let i = 0; i < 30 && this.frames < drawn + 6; i++) await frame();
    // The light in the viewer's room is measured meanwhile, see ProbeManager.
    // Effects that gather over many frames get several of them in the time of one, as nobody sees these.
    // Tier 0 and 1 have no temporal history. Extra hidden redraws stall the first interaction on WebKit.
    else for (let i = 0, all = settling(this.features), once = Math.max(1, Math.round(all / 10)); i < all; i++) {
      engine.renderer.info.reset();
      this.rig!.lighting.update(0.016);
      this.home!.update(i / 60, nav.viewer, engine.camera.getWorldDirection(this.toward));
      this.expose(exposure.settle());
      this.pipeline!.render();
      if (i % once === once - 1 || i === all - 1) await frame();
    }
    this.changed = this.cut = true;
  }

  /** Fits the passes to the features. */
  private passes(): void {
    const { rig, engine } = this;
    if (!rig) return;
    const { features } = this;
    this.pipeline ??= new RenderPipeline({ renderer: engine.renderer, scene: engine.scene, camera: engine.camera, sun: rig.lighting.sun, fog: this.fog }, features);
    this.pipeline.configure(features);
    // The passes decide about the mist, but there is none in a real room.
    if (this.through) this.fog.amount.value = 0;
  }

  // ---- frames ----

  private update(context: FrameContext): void {
    const { rig, pipeline, nav } = this, home = this.home, { delta, elapsed } = context;
    this.fade.update(delta);
    this.vehicle?.update(delta, context.xrFrame);
    if (this.busy > 0 && context.xrFrame) nav.update(delta);
    if (!rig || !pipeline || !home || this.busy > 0) return;
    nav.update(delta);
    if (this.embed && this.drift(elapsed)) this.changed = true;
    for (const animate of [...this.animators]) if (animate(context)) this.changed = true;
    const { traveling } = rig.lighting;
    rig.lighting.update(delta);
    if (traveling) this.lit(false);
    const open = home.opened;
    home.asleep = mayRest(this.engine.signals, this.quiet) && !this.engine.renderer.xr.isPresenting;
    home.update(elapsed, nav.viewer, this.engine.renderer.xr.isPresenting ? null : this.engine.camera.getWorldDirection(this.toward));
    // Its walls also make way when only the camera moves.
    const stirs = open !== null && (home.opened !== open || open.update(0, nav.viewer));
    if (stirs || home.foliage?.moving) this.changed = true;
    if (open && !home.opened) nav.setOpened(null);
    if (stirs || (open && this.moved)) for (const listener of [...this.shapeListeners]) listener();
    this.moved = false;
    if (home.probes.pending > 0) { this.capture(); this.changed = true; }
    this.meter();
    this.dim(home, elapsed);
    // The rooms of an opened home have a brightness of their own. By the time it closes around a visitor, the eye has to be used to theirs.
    const exposure = this.expose(this.cut ? this.exposure.settle() : this.exposure.update(open && nav.indoorness > 0.5 ? delta * 4 : delta)), { seen } = this;
    this.cut = false;
    pipeline.focusDistance.value = nav.focusDistance;
    if (nav.mode === 'photo') pipeline.model.value = nav.beside ? 1 : 0;
    pipeline.aperture.value = nav.mode === 'photo' ? nav.aperture : 0;
    pipeline.shafts.value = shaftsOf(rig.lighting.sunPosition.elevation);
    if (rig.lighting.revision !== seen.revision || Math.abs(exposure - seen.exposure) > seen.exposure * 0.002 || Math.abs(nav.focusDistance - seen.focus) > 0.01 || Math.abs(nav.aperture - seen.aperture) > 0.002) {
      this.seen = { revision: rig.lighting.revision, exposure, focus: nav.focusDistance, aperture: nav.aperture };
      this.changed = true;
    }
  }

  /** Tells the exposure where the visitor is and what light the camera is turned to. */
  private meter(): void {
    const { nav, exposure, rig, engine: { camera } } = this, inside = nav.indoorness;
    exposure.setIndoorness(inside);
    if (rig) exposure.setCompensation(rig.lighting.compensation + (nav.site && inside < 1 ? this.shade.read(nav.site, nav.view, camera, rig.lighting) * (1 - inside) : 0));
  }

  private expose(exposure: number): number {
    const value = exposure * 2 ** -this.hush;
    this.engine.setExposure(value);
    return value;
  }

  /** Light worked out beforehand holds the lamps at one level. When a story turns them down it is mixed again. */
  private dim(home: Home, elapsed: number): void {
    const { lighting } = this.rig!, { daylight, lampLevel: { value: lamps } } = lighting;
    if (!this.light || Math.abs(lamps - daylight.lamps) < 0.002 || Math.abs(elapsed - this.mixed) < REMIX) return;
    this.mixed = elapsed;
    lighting['light'] = { ...daylight, lamps };
    home['mix']();
    this.changed = true;
  }

  private draw({ delta }: FrameContext): void {
    const { info, xr } = this.engine.renderer;
    this.frames++;
    if (this.changed) this.stirred = performance.now();
    if (!this.pipeline || (this.busy > 0 && !xr.isPresenting)) return;
    const draw = this.idle.next(delta, { changed: this.changed, alive: this.alive(), settling: settling(this.features), immersive: xr.isPresenting });
    this.changed = false;
    if (!draw) return;
    this.pipeline.render();
    this.drawn.draws = info.render.drawCalls;
    this.drawn.triangles = info.render.triangles;
  }

  /** Whether leaves, water, clouds or a fire can be seen, which move although nobody does anything. */
  private alive(): boolean {
    const { nav } = this, plan = this.planned?.plan;
    if (this.home?.asleep && this.home.resting) return false;
    if (!plan || nav.indoorness < 1) return true;
    for (const moves of this.living) if (moves()) return true;
    const { camera } = this.engine, { view, matrix, at } = this.sight;
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const near = ([x, y, z]: readonly [number, number, number], reach: number): boolean => { at.set(x, y, z); return at.distanceToSquared(nav.viewer) < reach * reach && view.planes.every((plane) => plane.distanceToPoint(at) > -1.4); };
    return plan.glazing.some((pane) => near(pane.center, 16)) || plan.openings.some((o) => near(o.center, 10) && o.rooms.some((id) => plan.rooms.find((r) => r.id === id)?.indoor === false)) || plan.luminaires.some((lamp) => lamp.kind === 'fire' && near(lamp.position, 12)) || this.home!.airMoving || this.home!.spots.some(({ at: spot, reach }) => near(spot, reach));
  }

  /** The slow swing of an embedded picture around the home's best view. Returns whether it moves. */
  private drift(elapsed: number): boolean {
    const { camera } = this.engine, view = this.planned && firstView(this.planned.plan), still = calm();
    if (!view) return false;
    const [x, y, z] = view.eye, [tx, ty, tz] = view.target, turn = still ? 0 : Math.sin(elapsed / 60 * 2 * Math.PI) * 0.2, c = Math.cos(turn), s = Math.sin(turn), dx = x - tx, dz = z - tz;
    camera.position.set(tx + dx * c + dz * s, y, tz - dx * s + dz * c);
    camera.lookAt(tx, ty, tz);
    camera.fov = Math.atan(viewTan(camera.aspect, 0.414, 0.4)) * 360 / Math.PI;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    return !still;
  }
}
