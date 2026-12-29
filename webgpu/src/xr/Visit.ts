import { Vector3, type Color, type Node, type PerspectiveCamera, type Scene, type Texture, type Vector4, type WebGPURenderer } from 'three/webgpu';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { Opened, PickListener, Place, Vehicle } from '../navigation/NavigationController';
import { clamp, facing, type Pose } from '../navigation/pose';
import { sectionOf } from '../navigation/section';
import type { Site } from '../navigation/Site';
import { EYE } from '../navigation/visitor';
import type { HomeView, HomeViewMode } from '../scene/OpenHome';
import type { PlanRoom } from '../scene/plan';
import type { Fade } from './Fade';
import { FramePacer } from './FramePacer';
import { LocomotionController } from './LocomotionController';
import { TARGET, type PanelContent, type PanelItem, type PanelRow } from './panelLayout';
import { Pointers, type Act, type Pointer } from './Pointers';
import { Rig } from './Rig';
import { Tabletop, type Lid, type Spot } from './Tabletop';
import { Beam, Cursor, Hand, Wand } from './visuals';
import { MENU, XRPanel, type PanelColors, type PanelHit } from './XRPanel';

export type XRMode = 'vr' | 'ar';

export interface VisitOptions {
  renderer: WebGPURenderer; scene: Scene; camera: PerspectiveCamera; session: XRSession; mode: XRMode; fade: Fade;
  site: Site | null;
  /** Where the visitor stood on the screen. */ start: Place | null;
  /** The headset knows where the floor is. */ knowsFloor: boolean;
  colors: Partial<PanelColors>;
  /** The home while it is taken apart, and a way to show it another way, where there is one. */ opened(): Opened | null; open: ((view: HomeView, atOnce: boolean) => void) | null;
  panel(): PanelContent;
  press(id: string): void;
  pick?: PickListener;
  relieve(step: number): void;
  exit(): void;
}

/** Seconds a look has to rest on a button to press it, for those who have nothing in their hands. */
const DWELL = 1.2;
/** Below this the wearer sits, in metres of eye height. */
const SEATED = 1.3;
/** The ways to look at the model, as the page calls them. */
const VIEWS: readonly (readonly [HomeViewMode, string])[] = [['whole', 'Outside'], ['dollhouse', 'Dollhouse'], ['floors', 'Floors'], ['cut', 'Cut']];

interface Seen { body: Wand | Hand | null; beam: Beam; cursor: Cursor }

/** One stay in a headset, from the first picture to the last: the rig, the hands, the panel and the ways to move. It starts dark, and lifts the fade itself. */
export class Visit implements Vehicle, Disposable {
  readonly eye = new Vector3();
  readonly rig: Rig;
  readonly panel: XRPanel;
  readonly locomotion: LocomotionController;
  readonly pointers: Pointers;
  over: PlanRoom | null = null;
  tapped: PlanRoom | null = null;
  private readonly scope = new ResourceScope();
  private readonly pacer: FramePacer;
  private readonly seen = new Map<Pointer, Seen>();
  /** Presses that began on the panel, and on which button. */
  private readonly pressed = new Map<Pointer, string | null>();
  private readonly hovers = new Map<Pointer, string | null>();
  /** What the rays meet on the model, and what the strip says about that. */
  private readonly spots = new Map<Pointer, Spot>();
  private hint: string | undefined;
  /** The head as a pointer, while there is nothing else. */
  private readonly look: Pointer = { kind: 'gaze', origin: new Vector3(), direction: new Vector3(), source: null, tracked: true, pressed: false, stick: null };
  private rested = { id: null as string | null, seconds: 0 };
  private emptyHanded = 0;
  private table: Tabletop | null = null;
  private readonly lid: Lid | null;
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private site: Site | null;
  private start: Place | null;
  private space: XRReferenceSpace | null = null;
  private clock = 0;
  /** Frames drawn since the wearer was placed, while the picture is still dark. Shaders are built meanwhile. */
  private warm = 0;
  private lit = false;
  private asked = Infinity;
  private moved = 0;
  private put: Place | null = null;

  constructor(private readonly options: VisitOptions) {
    const { session, scene, camera, renderer, mode, fade, opened, open } = options, { calm } = this;
    this.site = options.site; this.start = options.start;
    this.lid = open && { get opened() { return opened(); }, open: (way) => { const { table } = this; if (table?.grabbed) this.pointers.pulse(table.grabbed, 0.5, 30); this.show(way); } };
    const parent = camera.parent, rig = this.rig = new Rig(camera, options.knowsFloor);
    scene.add(rig.group, rig.tools, fade.mesh);
    this.scope.defer(() => { rig.release(); fade.mesh.removeFromParent(); parent?.add(camera); if (!this.lit) void fade.in(0); });
    this.pointers = this.scope.own(new Pointers(session, () => this.space));
    this.locomotion = this.scope.own(new LocomotionController({
      rig, fade, scene, calm, passthrough: mode === 'ar', pulse: (p, strength, ms) => this.pointers.pulse(p, strength, ms),
      pick: (origin, direction) => {
        if (!options.pick?.(origin, direction)) return false;
        this.panel.toggle(true);
        this.asked = Infinity;
        return true;
      },
    }));
    this.locomotion.site = this.site;
    this.panel = this.scope.own(new XRPanel(rig.tools, options.colors));
    this.scope.defer(() => { for (const seen of this.seen.values()) release(seen); });
    if (mode === 'ar') {
      const held = scene as { background: Color | Texture | null; backgroundNode?: Node | null }, { background, backgroundNode = null } = held;
      held.background = null; held.backgroundNode = null;
      this.scope.defer(() => { held.background = background; held.backgroundNode = backgroundNode; });
    }
    if (mode === 'ar') this.resize(true); else this.close();
    const layer = renderer.xr.getBaseLayer() as { fixedFoveation?: number | null } | null;
    this.pacer = new FramePacer({ foveation: typeof layer?.fixedFoveation === 'number', viewport: 'XRView' in globalThis && 'requestViewportScale' in XRView.prototype, rates: [...(session.supportedFrameRates ?? [])] }, session.frameRate ?? 72);
    renderer.xr.setFoveation(this.pacer.pace.foveation);
  }

  get jumps(): number { return this.moved + this.locomotion.jumps; }
  /** The home is a model in the real room. */
  get tabletop(): boolean { return this.table !== null; }
  /** Where the wearer stands in the home, or null while it is a model. */
  get place(): Place | null {
    const { site, rig } = this, feet = this.table || !this.lit || !site ? null : site.space.landing(rig.feet, 0.9) ?? site.space.grid.nearest(rig.feet, 3);
    return feet && { feet, yaw: rig.heading };
  }

  /** Call once a frame of the session, before drawing. */
  update(delta: number, frame: XRFrame): void {
    const { rig, options: { renderer, session, fade }, locomotion, pointers, panel } = this, space = renderer.xr.getReferenceSpace() as XRReferenceSpace | null;
    if (!space) return;
    if (space !== this.space) { this.space = space; this.scope.listen(space, 'reset', () => { this.put = this.place ?? this.start; this.warm = Math.min(this.warm, 1); }); }
    this.clock += delta;
    this.tapped = null;
    this.keepPace(frame, space);
    if (!rig.read(frame, space, renderer.xr.getCamera())) return;
    // While it is dark, and after the headset was told that front is somewhere else, the wearer is put where they belong.
    if (this.warm < 2) { this.warm++; this.arrive(); } else if (!this.lit) { this.warm = delta < 0.05 ? this.warm + 1 : 2; this.arrive(); }
    if (!this.lit && (this.warm > 5 || this.clock > 4)) { this.lit = true; void fade.in(0.4); }
    this.eye.copy(rig.head);
    const acts = pointers.update(frame, this.clock), all = pointers.all;
    this.emptyHanded = all.length === 0 ? this.emptyHanded + delta : 0;
    if (this.emptyHanded > 1.5) { this.look.origin.copy(rig.local); this.look.direction.set(0, 0, -1).applyQuaternion(rig.gaze); all.push(this.look); }
    this.offer(delta, all);
    panel.update(delta, rig.local, rig.facing, (yaw, pitch) => this.reach(yaw, pitch));
    const hits = new Map(all.map((p) => [p, p.tracked && p !== locomotion.pointer && p !== this.held ? panel.hit(p.origin, p.direction) : null] as const));
    if (this.lit && session.visibilityState === 'visible') {
      for (const { type, pointer } of acts) this.act(type, pointer, hits.get(pointer) ?? null);
      this.rest(delta, all, hits);
    }
    if (this.table) this.table.update(delta, all); else locomotion.update(delta, this.clock, all, (p) => hits.get(p) != null || this.pressed.has(p));
    this.survey(all, hits);
    this.eye.copy(rig.head);
    this.draw(frame, space, all, hits);
  }

  /** Takes the wearer to where a view is seen from. For a story, a model on the table is in view already; someone who wants to stand in a room steps into the home. */
  goTo(view: Pose, inside?: () => void): Promise<boolean> {
    if (this.table && !inside) return Promise.resolve(true);
    const place = this.site?.stage(view) ?? null;
    return !place ? Promise.resolve(false) : this.table ? this.swap(place, inside) : this.locomotion.goTo(place.feet, place.yaw, inside);
  }

  enterSite(site: Site | null): void {
    this.site = this.locomotion.site = site;
    if (!site) return;
    const { x, y, z, yaw } = site.arrival(site.plan.viewpoint.eye);
    this.start = { feet: [x, y - EYE, z], yaw };
    if (this.table) this.table = new Tabletop(this.rig, site, this.lid, this.calm);
    this.arrive();
    this.moved++;
  }

  dispose(): void { this.scope.dispose(); }

  private get held(): Pointer | null { return this.table?.grabbed ?? null; }

  private arrive(): void {
    const place = this.put ?? this.start;
    this.put = null;
    if (this.table) this.table.set(); else if (place) { this.start = place; this.rig.place(place.feet, place.yaw); }
  }

  /** Shows the home as a model, or closed and in its own size with the wearer inside. */
  private resize(model: boolean): void {
    const { rig } = this;
    if (model && !this.site) return;
    this.locomotion.enabled = !model;
    this.table = model ? new Tabletop(rig, this.site!, this.lid, this.calm) : null;
    if (!model) this.close();
    this.panel.duck(model);
    rig.scale = 1;
    this.moved++;
  }

  /** Nobody stands in a home without its roof. */
  private close(): void { if (this.options.opened()) this.options.open?.({ mode: 'whole' }, true); }

  /** Shows the model another way, cut on the side the wearer stands on. */
  private show(mode: HomeViewMode): void {
    const { rig: { head }, site, options: { open, opened } } = this;
    if (!site || !open) return;
    if (mode !== 'cut') { open({ mode }, false); return; }
    const { min, max } = site.box, [x, z] = [(head.x - (min[0] + max[0]) / 2) / (max[0] - min[0]), (head.z - (min[2] + max[2]) / 2) / (max[2] - min[2])], axis = Math.abs(x) > Math.abs(z) ? 'x' : 'z', flip = (axis === 'x' ? x : z) < 0;
    // Only an opened home says how far it reaches.
    if (!opened()) open({ mode, cut: { axis, at: 0.5, flip } }, false);
    const reach = opened()?.bounds();
    if (reach) open({ mode, cut: sectionOf(site.plan, reach, axis, flip) }, false);
  }

  private act(type: Act['type'], pointer: Pointer, hover: PanelHit | null): void {
    const { panel, locomotion, table, pressed } = this;
    if (type === 'menu') { panel.toggle(); this.asked = Infinity; return; }
    // A grip takes hold of the model as a pinch does. In the home it breaks off the choice of a way.
    if (type === 'squeeze') { if (!table) locomotion.cancel(pointer); else if (!hover) table.grab(pointer); return; }
    if (type === 'loosen') { table?.drop(pointer); return; }
    if (type === 'press') {
      // The ray of the press itself: a look exists only while the fingers touch.
      const hit = hover ?? panel.hit(pointer.origin, pointer.direction);
      if (hit) { pressed.set(pointer, hit.id); if (hit.id) this.pointers.pulse(pointer, 0.25, 20); }
      else if (table) table.grab(pointer); else locomotion.press(pointer, this.clock);
      return;
    }
    if (pressed.has(pointer)) {
      const id = pressed.get(pointer)!, end = hover ?? panel.hit(pointer.origin, pointer.direction);
      pressed.delete(pointer);
      // Eyes wander off a button before the fingers part.
      if (type === 'release' && id && (end?.id === id || (end !== null && pointer.kind === 'pinch'))) this.activate(id);
    } else if (table) { const room = table.drop(pointer); if (type === 'release') this.tapped = room; }
    else if (type === 'release') locomotion.release(pointer, this.clock); else locomotion.cancel(pointer);
  }

  private activate(id: string): void {
    const { panel, locomotion, rig, options } = this;
    this.asked = Infinity;
    if (id === MENU) panel.toggle();
    else if (id === 'xr:exit') options.exit();
    else if (id === 'xr:left' || id === 'xr:right') { const way = id === 'xr:left' ? 1 : -1; if (this.table) this.table.turn(-way * Math.PI / 6); else void locomotion.turn(way); }
    else if (id === 'xr:larger' || id === 'xr:smaller') this.table?.resize(id === 'xr:larger' ? 1.3 : 1 / 1.3);
    else if (id === 'xr:raise') { const place = this.place; rig.lift = rig.lift > 0 ? 0 : Math.max(0, EYE - rig.height); if (place) rig.place(place.feet, place.yaw); }
    else if (id === 'xr:scale') void this.swap();
    else if (id.startsWith('xr:view:')) this.show(id.slice(8) as HomeViewMode);
    else options.press(id);
  }

  /** From the model into the home, to a place if there is one, or back. `meanwhile` is called while it is dark. */
  private async swap(place: Place | null = null, meanwhile?: () => void): Promise<boolean> {
    const { fade } = this.options, model = !this.table;
    if (fade.busy) return false;
    await fade.out(0.2);
    const goes = !this.scope.disposed;
    if (goes) { this.put = place; this.resize(model); this.arrive(); meanwhile?.(); }
    void fade.in(0.3);
    return goes;
  }

  /** Finds out what is pointed at on the model. A hand that holds it keeps what it began with. */
  private survey(pointers: readonly Pointer[], hits: ReadonlyMap<Pointer, PanelHit | null>): void {
    const { table, spots } = this;
    spots.clear();
    if (table) for (const p of pointers) { const spot = p.tracked && !hits.get(p) && !this.pressed.has(p) ? table.spot(p) : null; if (spot) spots.set(p, spot); }
    if (!table?.grabbed) this.over = [...spots.values()].find((s) => s.room)?.room ?? null;
  }

  /** The page's rows with those that only a headset needs. */
  private offer(delta: number, pointers: readonly Pointer[]): void {
    const { rig, lid, table, over, site, options: { mode, panel } } = this, hint = over?.name ?? (lid && !lid.opened && [...this.spots.values()].some((s) => s.roof) ? 'Lift the roof to look inside' : undefined);
    this.asked += delta;
    if (this.asked < (hint === this.hint ? 0.25 : 0.08)) return;
    this.asked = 0; this.hint = hint;
    const content = panel(), rows: PanelRow[] = [...content.rows], view: PanelItem[] = [], size: PanelItem = { id: 'xr:scale', label: table ? 'Step inside' : 'Set on the table' };
    if (table && lid) rows.unshift({ title: 'View', items: [...VIEWS.filter(([way]) => way !== 'floors' || (site?.plan.storeys?.length ?? 1) > 1).map(([way, label]) => ({ id: `xr:view:${way}`, label, active: way === (lid.opened?.mode ?? 'whole') })), size] });
    else if (mode === 'ar') rows.push({ title: 'Size', items: [size] });
    if (!pointers.some((p) => p.stick)) view.push({ id: 'xr:left', label: 'Turn left' }, { id: 'xr:right', label: 'Turn right' }, ...(table ? [{ id: 'xr:larger', label: 'Larger' }, { id: 'xr:smaller', label: 'Smaller' }] : []));
    if (!table && mode === 'vr' && (rig.height < SEATED || rig.lift > 0)) view.push({ id: 'xr:raise', label: 'Standing height', active: rig.lift > 0 });
    if (view.length > 0) rows.push({ items: view });
    if (content.typing) rows.splice(0, rows.length, ...content.rows);
    this.panel.offer({ ...content, ...(content.caption === undefined && hint !== undefined && { caption: hint }), corner: { id: 'xr:exit', label: mode === 'ar' ? 'Exit AR' : 'Exit VR' }, rows }, Math.max(TARGET.controller, ...pointers.map((p) => TARGET[p.kind])));
  }

  /** How far away the panel can hang before it is inside a wall. */
  private reach(yaw: number, pitch: number): number {
    const { rig, site, table } = this;
    if (table || !site) return 1;
    const hit = site.space.raycast([rig.head.x, rig.head.y, rig.head.z], facing(rig.heading - rig.facing + yaw, pitch), 1.2);
    return clamp((hit?.distance ?? 1.2) - 0.15, 0.45, 1);
  }

  /** Presses what a look rests on. */
  private rest(delta: number, pointers: readonly Pointer[], hits: ReadonlyMap<Pointer, PanelHit | null>): void {
    const gaze = pointers.find((p) => p.kind === 'gaze'), id = (gaze && hits.get(gaze)?.id) ?? null, { rested } = this;
    if (id !== rested.id) { rested.id = id; rested.seconds = 0; } else if (id !== null && rested.seconds < DWELL) { rested.seconds += delta; if (rested.seconds >= DWELL) this.activate(id); }
  }

  private draw(frame: XRFrame, space: XRReferenceSpace, pointers: readonly Pointer[], hits: ReadonlyMap<Pointer, PanelHit | null>): void {
    const { rig, seen, panel, locomotion, options: { mode } } = this;
    for (const [pointer, parts] of seen) if (!pointers.includes(pointer)) { release(parts); seen.delete(pointer); this.pressed.delete(pointer); this.hovers.delete(pointer); }
    let spot: string | null = null, down = false;
    for (const pointer of pointers) {
      const { source } = pointer, hit = hits.get(pointer) ?? null, at = hit?.point ?? this.spots.get(pointer)?.at;
      let parts = seen.get(pointer);
      if (!parts) {
        // With the real room in sight, so are the real hands.
        const body = mode === 'ar' || !source ? null : source.hand ? new Hand() : pointer.kind === 'controller' ? new Wand() : null;
        parts = { body, beam: new Beam(), cursor: new Cursor() };
        rig.tools.add(parts.beam.mesh, parts.cursor.mesh);
        if (body) rig.tools.add(body.mesh);
        seen.set(pointer, parts);
      }
      if (parts.body instanceof Hand) parts.body.show(frame, source!.hand!, space); else if (parts.body && source?.gripSpace) parts.body.show(frame, source.gripSpace, space);
      const gaze = pointer.kind === 'gaze';
      if (at && !gaze && pointer.kind !== 'screen') parts.beam.show([pointer.origin, at], rig.local); else parts.beam.hide();
      if (at) parts.cursor.show(at, rig.local, (hit?.distance ?? at.distanceTo(rig.local)) * (gaze ? 0.05 : 0.03), gaze && hit ? this.rested.seconds / DWELL : 0); else parts.cursor.hide();
      const id = this.pressed.get(pointer) ?? hit?.id ?? null;
      if (id !== null && (spot === null || this.pressed.has(pointer))) { spot = id; down = this.pressed.has(pointer); }
      if (id !== (this.hovers.get(pointer) ?? null)) { this.hovers.set(pointer, id); if (id !== null && pointer !== locomotion.pointer) this.pointers.pulse(pointer, 0.12, 10); }
    }
    panel.light(spot, down);
  }

  /** Gives up picture quality where frames come late. */
  private keepPace(frame: XRFrame, space: XRReferenceSpace): void {
    const { pacer, options: { session, renderer, relieve } } = this, before = pacer.pace, answer = pacer.frame(performance.now(), session.visibilityState === 'visible' && this.lit), { pace } = pacer;
    if (typeof answer === 'number') void session.updateTargetFrameRate?.(answer)?.catch(() => { /* the headset keeps its rate */ });
    if (pace.foveation !== before.foveation) renderer.xr.setFoveation(pace.foveation);
    if (pace.detail !== before.detail) relieve(pace.detail);
    // Asked for in every frame, as the wish may not outlive one.
    if (pace.viewport !== 1 || before.viewport !== 1) for (const view of frame.getViewerPose(space)?.views ?? []) view.requestViewportScale?.(pace.viewport);
    // WebGL counts the rows of a picture from the bottom, and so does the headset; three.js takes them to be counted from the top.
    const layer = renderer.xr.getBaseLayer() as { framebufferHeight?: number; textureHeight?: number } | null, rows = layer?.framebufferHeight ?? layer?.textureHeight;
    if (rows && !(renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend) for (const eye of renderer.xr.getCamera().cameras) { const { viewport } = eye as PerspectiveCamera & { viewport?: Vector4 }; if (viewport) viewport.y = rows - viewport.height - viewport.y; }
  }
}

function release({ body, beam, cursor }: Seen): void { body?.dispose(); beam.dispose(); cursor.dispose(); }
