import { Raycaster, Vector2, Vector3, type Mesh, type Object3D, type PerspectiveCamera } from 'three/webgpu';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { PlanRoom } from '../scene/plan';
import { CameraLens, type Finder, type Insets } from './CameraLens';
import { Dive, planDive } from './Dive';
import { FloorMarker } from './FloorMarker';
import { planFlight, type Passage } from './flight';
import type { Lens } from './framing';
import { Gamepads, type Command } from './Gamepads';
import { Gestures } from './Gestures';
import { Keys } from './Keys';
import { GuidedMode, PhotoMode, WalkMode, type Mode, type Steering } from './modes';
import { OrbitMode, type Opened, type Outlook } from './OrbitMode';
import { approach, clamp, eyeOf, indoorness, lookingAt, smoothstep, turnTo, type Pose } from './pose';
import { Site, type NavigablePlan } from './Site';
import { Thumbstick } from './Thumbstick';
import { Tilt } from './Tilt';
import { EYE } from './visitor';
import { entry } from './WalkSpace';

export type { Finder, Insets } from './CameraLens';
export type { Command } from './Gamepads';
export type { Opened, Outlook } from './OrbitMode';

export type NavigationMode = 'orbit' | 'walk' | 'photo' | 'guided';
/** How the view came to change: the visitor moved it, a flight or a tapped route carried it, or it was cut to another place. */
export type Motion = 'steered' | 'carried' | 'cut';
/** A place to stand and the way one faces there. */
export interface Place { feet: Vec3; yaw: number; /** How far one looks up there, or down when it is negative; level when it is left out. */ pitch?: number }

/** What navigation needs of a home. */
export interface NavigableHome { readonly plan: NavigablePlan; readonly group: Object3D; ground(x: number, z: number): number }
/** Covers the picture while the view jumps. Every `out` is followed by one `in`. */
export interface Veil { out(): Promise<void>; in(): Promise<void> }
/** The room under the pointer, or null when it has left the rooms; and the one that was tapped, or null for a tap beside them. */
export type RoomListener = (room: PlanRoom | null, how: 'over' | 'tap' | null) => void;
/** Return true when this ray has a target and should not send the visitor walking. */
export type PickListener = (origin: Vec3, direction: Vec3) => boolean;
/** What moves the visitor in place of the camera: a headset. */
export interface Vehicle {
  /** World position of the eyes. */ readonly eye: Vector3;
  /** Counts the times the visitor was put somewhere else, unseen. */ readonly jumps: number;
  /** Takes the visitor to where a view is seen from, unseen. With `inside`, which is called meanwhile, to stand there: a model of the home gives way to the home. */ goTo(view: Pose, inside?: () => void): Promise<boolean>;
  /** The room of the opened model that is pointed at, and the one that was tapped in this frame. */ readonly over: PlanRoom | null; readonly tapped: PlanRoom | null;
  /** The home around the visitor is another one. */ enterSite(site: Site | null): void;
}

export interface NavigationOptions {
  camera: PerspectiveCamera;
  /** Takes the gestures: the canvas, or what holds it. */
  element: HTMLElement;
  /** Holds the thumbstick. */
  overlay: HTMLElement;
  veil?: Veil | null;
}

/** How far the lens of Photo Mode can be shifted, in half picture heights; and how steeply it can be turned up or down at an opened home, in radians. */
const SHIFT = 1.2, STEEP = 1.4;
/** Radians a second at which the stick of a gamepad looks around, and at which the home turns too fast to point at a room. */
const LOOK = 2.2, BRISK = 0.9;
/** The share of the picture, from the left, in which a thumb takes the stick. */
const GRIP = 1 / 3;
const RING: readonly NavigationMode[] = ['orbit', 'walk', 'photo'];
/** Milliseconds of a frame in which the first way through the home is made ready, so that nobody has to wait for it. */
const AHEAD = 2;

/** What someone in a headset sees without turning the head. */
const WORN: Lens = { tan: 0.9, aspect: 1.1, x: 0, y: 0, wide: 1, high: 1 };
/** The camera on its way: without a `way` it waits for the veil. */
interface Journey { way: Passage | null; elapsed: number; seconds: number; /** What it started with. */ lens: Lens; /** Called once the visitor is in the room. */ inside: (() => void) | null; done(arrived: boolean): void }
/** How to travel: how long, how long at most, how long a way may take before the veil is better, and what to do once inside. */
interface Trip { seconds?: number; most?: number; patience?: number; inside?: () => void }

/** Moves the camera through a home: around it, on foot, as a photographer or along a story. */
export class NavigationController implements Disposable {
  /** World position of the eyes, on the screen or in a headset. */
  readonly viewer = new Vector3();
  /** 0 in the open, 1 in a room, in between on a threshold. */
  indoorness = 0;
  /** Whether Photo Mode looks at the home from around it, as at a model, and not from where one stands. */
  get beside(): boolean { return this.before === 'orbit'; }
  /** Metres to the plane in focus. */
  focusDistance = 5;
  /** 0 keeps everything sharp, 1 opens the lens. It opens once the camera of Photo Mode rests. */
  aperture = 0;
  /** A click in walk mode takes the mouse pointer. */
  locksPointer = true;
  private readonly scope = new ResourceScope();
  private readonly camera: PerspectiveCamera;
  private readonly element: HTMLElement;
  private readonly veil: Veil | null;
  private readonly gestures: Gestures;
  private readonly keys: Keys;
  private readonly pads: Gamepads;
  private readonly stick: Thumbstick;
  private readonly phone: Tilt;
  private readonly marker: FloorMarker;
  private readonly modeListeners = new Set<(mode: NavigationMode) => void>();
  private readonly moveListeners = new Set<(motion: Motion) => void>();
  private readonly commandListeners = new Set<(command: Command) => boolean | void>();
  private readonly roomListeners = new Set<RoomListener>();
  private readonly pickListeners = new Set<PickListener>();
  private readonly focusListeners = new Set<(x: number, y: number) => void>();
  private readonly lens: CameraLens;
  private readonly raycaster = new Raycaster();
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly coarse = window.matchMedia('(pointer: coarse)');
  private modes: { orbit: OrbitMode; walk: WalkMode; photo: PhotoMode; guided: GuidedMode } | null = null;
  private current: NavigationMode = 'orbit';
  /** What Photo Mode was entered from. */
  private before: NavigationMode = 'orbit';
  private here: Site | null = null;
  private pose: Pose = { x: 0, y: 1.65, z: 0, yaw: 0, pitch: 0 };
  /** The view before the last update, and the seconds in between. */
  private past: Pose = this.pose;
  private lapse = 0;
  /** Nobody has seen this home yet. */
  private fresh = false;
  private vehicle: Vehicle | null = null;
  private jumps = 0;
  private journey: Journey | null = null;
  /** How high the storey the visitor has come into still is above its place. */
  private lifted: (() => number) | null = null;
  /** Where the mouse is in the picture, the room there, and whether something is pressed. */
  private pointer: Vector2 | null = null;
  private over: PlanRoom | null = null;
  private held = false;
  /** Meshes that can be focused on. */
  private surfaces: Mesh[] = [];
  private focusPoint: Vector3 | null = null;
  private focusGoal = 5;
  private measured = false;
  private markerLeft = 0;

  constructor({ camera, element, overlay, veil = null }: NavigationOptions) {
    this.camera = camera; this.element = element; this.veil = veil;
    this.raycaster.layers.enableAll();
    this.lens = new CameraLens(camera, element);
    this.keys = this.scope.own(new Keys());
    this.pads = this.scope.own(new Gamepads((command) => this.command(command)));
    this.stick = this.scope.own(new Thumbstick(overlay));
    this.phone = this.scope.own(new Tilt((yaw, pitch) => { if (this.current === 'walk' || this.current === 'guided') this.active?.turn(yaw, pitch); }));
    this.marker = this.scope.own(new FloorMarker());
    // Around the home it turns under the pointer, as far for a hand's breadth on a phone as on a desk; from inside, the picture follows it.
    const swing = (dx: number, dy: number): [number, number] => { const { clientWidth: w, clientHeight: h } = element; return [-dx / (Math.min(w, h) || 1) * 2.6, -dy / (h || 1) * 2]; };
    this.gestures = this.scope.own(new Gestures(element, {
      drag: (dx, dy) => { const k = 2 * this.lens.now.tan / (element.clientHeight || 1) * 1.25; if (this.current === 'orbit') this.active?.turn(...swing(dx, dy)); else this.look(dx * k, dy * k); },
      look: (dx, dy) => this.look(-dx * 0.0022, -dy * 0.0022),
      slide: (dx, dy) => { const h = element.clientHeight || 1; this.active?.slide(dx / h, dy / h); },
      press: () => { this.held = true; this.seize(); this.active?.press?.(); },
      release: (vx, vy) => { this.held = false; this.active?.release?.(...swing(vx, vy)); },
      zoom: (factor, x, y) => { const at = this.point(x, y); this.seize(); this.active?.zoom(factor, at.x, at.y); },
      hover: (at) => { this.pointer = at && this.point(at.x, at.y); },
      tap: (x, y, touch) => this.tap(x, y, touch),
      aim: () => { if (this.current === 'walk' && !this.vehicle && !this.journey && this.pickAt(0, 0)) this.gestures.unlock(); },
      tapTwice: () => this.command('back'),
      grips: (x) => this.stick.shown && x < GRIP,
      grip: (grip) => this.stick.follow(grip),
    }));
  }

  get mode(): NavigationMode { return this.current; }
  /** The home as one moves through it, or null. */
  get site(): Site | null { return this.here; }
  get view(): Readonly<Pose> { return this.pose; }
  /** The home while it is taken apart, or null. */
  get opened(): Opened | null { return this.modes?.orbit.apart ?? null; }
  get traveling(): boolean { return this.journey !== null; }
  get pointerLocked(): boolean { return this.gestures.locked; }
  /** Turning the phone can look around. It is off until asked for, and not offered to someone who wants less motion. */
  get canTilt(): boolean { return Tilt.available && !this.calm.matches; }
  get tilting(): boolean { return this.phone.on; }

  onMode(listener: (mode: NavigationMode) => void): () => void { this.modeListeners.add(listener); return () => { this.modeListeners.delete(listener); }; }
  /** Called in every frame in which the view changes. */
  onMove(listener: (motion: Motion) => void): () => void { this.moveListeners.add(listener); return () => { this.moveListeners.delete(listener); }; }
  /** Called for the buttons of a gamepad, and with `back` for a double tap. A listener that returns true has dealt with it; otherwise `back`, `previous` and `next` change the mode. */
  onCommand(listener: (command: Command) => boolean | void): () => void { this.commandListeners.add(listener); return () => { this.commandListeners.delete(listener); }; }

  /** Starts in front of a home. The same home built anew, for another quality or after a change to its file, keeps the view. */
  setHome(home: NavigableHome | null): void {
    const { modes: before, here } = this, same = home !== null && before !== null && here?.plan.id === home.plan.id;
    this.marker.mesh.removeFromParent();
    this.surfaces = [];
    this.focusPoint = null;
    this.measured = false;
    home?.group.add(this.marker.mesh);
    home?.group.traverse((o) => { const batch = o.userData.batch as { kind?: string } | undefined; if (batch && batch.kind !== 'glass' && (o as Mesh).isMesh) this.surfaces.push(o as Mesh); });
    if (same && here?.plan === home.plan) return;
    this.halt();
    this.gestures.unlock();
    this.lifted = null;
    this.tell(null);
    this.here = home && new Site(home.plan, (x, z) => home.ground(x, z));
    const site = this.here, tan = (): number => this.lens.now.tan;
    this.modes = site && {
      orbit: new OrbitMode(site, (rest = false) => { if (rest) this.choose(); return rest ? this.lens.rest : this.lens.now; }), walk: new WalkMode(site),
      photo: new PhotoMode(site, tan, () => (this.lens.long ? STEEP : Math.atan(SHIFT * this.lens.film))), guided: new GuidedMode(),
    };
    this.vehicle?.enterSite(site);
    if (!this.modes) return;
    if (same) { this.modes.orbit.follow(before.orbit); this.modes.orbit.open = null; this.pose = this.modes[this.current].enter(this.pose); }
    else { this.lens.reset(); this.switchTo('orbit'); this.pose = this.modes.orbit.enter(); this.fresh = true; }
    this.moved('cut');
  }

  /** Changes the way of moving. The camera flies to where the new mode starts, or stays when it can take over right here. */
  setMode(mode: NavigationMode): void {
    if (mode === this.current) return;
    this.switchTo(mode);
    const { modes } = this;
    if (!modes || this.vehicle) return;
    if (mode === 'orbit') { modes.orbit.forget(); void this.leave(false); } else void this.travel(modes[mode].enter((mode === 'photo' && this.model()) || this.pose), { most: 3.6 });
  }

  /** Steps out of where the visitor is: from Photo Mode to where they came from, from the floor or a story to the view of the whole home. False when that is where they are. */
  back(): boolean {
    if (!this.modes || this.vehicle || this.current === 'orbit') return false;
    this.setMode(this.current === 'photo' ? this.before : 'orbit');
    return true;
  }

  /** Looks around with the phone itself, or stops to. Call straight from a tap. Resolves to whether it does. */
  async setTilt(on: boolean): Promise<boolean> {
    if (on && this.canTilt) return this.phone.start();
    this.phone.stop();
    return false;
  }

  /** Takes the camera to a view for a story, without going through anything. False when something else came first. */
  flyTo(eye: Vec3 | Vector3, target: Vec3 | Vector3, seconds?: number): Promise<boolean> {
    const view = lookingAt(numbers(eye), numbers(target));
    if (this.vehicle) return this.vehicle.goTo(view);
    if (!this.modes) return Promise.resolve(false);
    this.switchTo('guided');
    this.modes.guided.enter(view);
    return this.travel(view, { seconds });
  }

  /** Another view at once and without the veil, as between two pictures of one scene. */
  cutTo(eye: Vec3, target: Vec3): void {
    const view = lookingAt(eye, target);
    if (this.vehicle || !this.modes) return;
    this.switchTo('guided');
    this.modes.guided.enter(view);
    this.halt(); this.lifted = null;
    this.jump(view);
  }

  /** The home was opened, or with null closed again. Around an opened one the camera turns about what is on show, whichever part that is by now. */
  setOpened(open: Opened | null): void {
    const { modes } = this;
    if (!modes) return;
    modes.orbit.open = open;
    // A home that is opened before anyone has seen it is shown that way from the start.
    if (this.fresh && modes.orbit.apart && this.current === 'orbit') this.jump(modes.orbit.enter());
  }

  /** Takes the camera to where the opened or closed home fills the free part of the picture: at once with 0 seconds. False when something else came first. */
  frame(view: Outlook = {}, seconds?: number): Promise<boolean> {
    const { modes } = this, around = this.current === 'orbit' && !this.journey;
    if (!modes || this.vehicle) return Promise.resolve(false);
    this.switchTo('orbit');
    modes.orbit.aim(view);
    return this.leave(around, seconds);
  }

  /** What the page covers of the picture, so that a home that was opened or framed is shown in the rest of it. */
  setInsets(insets: Insets): void { this.lens.cover(insets); }

  /** Which part of the window becomes the picture in Photo Mode. The lens goes there by itself. */
  setFinder(finder: Finder): void {
    const { modes, lens } = this;
    lens.finder = { ...finder };
    this.measured = false;
    // An opened home fills a picture of another shape as well, until the photographer has moved.
    const at = this.current === 'photo' && !this.vehicle && modes?.photo.untouched ? this.model() : null;
    if (at) void this.travel(modes!.photo.enter(at), { seconds: 0.45 });
  }
  get finder(): Finder { return this.lens.finder; }
  /** Called when something in the picture of Photo Mode was chosen to be sharp, with its place in the window in CSS pixels. */
  onFocus(listener: (x: number, y: number) => void): () => void { this.focusListeners.add(listener); return () => { this.focusListeners.delete(listener); }; }

  /** Called when the mouse, or in a headset a hand, comes over another room of the opened home or leaves them, and when a room is tapped or clicked, or on the screen a place beside them. */
  onRoom(listener: RoomListener): () => void { this.roomListeners.add(listener); return () => { this.roomListeners.delete(listener); }; }

  /** Taps, clicks and headset rays share the same world coordinates. */
  onPick(listener: PickListener): () => void { this.pickListeners.add(listener); return () => { this.pickListeners.delete(listener); }; }

  pick(origin: Vec3, direction: Vec3): boolean {
    for (const listener of this.pickListeners) if (listener(origin, direction)) return true;
    return false;
  }

  /** Nearest visible person on the ray. Give distant figures a little more room for a fingertip. */
  pickResident(origin: Vec3, direction: Vec3, people: readonly { id: string; feet: Vec3 }[]): string | null {
    if (!this.here || !people.length) return null;
    let nearest = this.here.space.raycast(origin, direction, 40)?.distance ?? 40, found: string | null = null;
    for (const { id, feet: [x, y, z] } of people) {
      const r = Math.min(0.48, 0.28 + Math.hypot(x - origin[0], z - origin[2]) * 0.012);
      const distance = entry({ min: [x - r, y, z - r], max: [x + r, y + 1.85, z + r] }, origin, direction);
      if (distance < nearest) { nearest = distance; found = id; }
    }
    return found;
  }

  /**
   * Takes the visitor to the best place in a room: into an opened home through where it is open, otherwise through its doors, and behind the veil where that
   * would take long. `inside` is called once the camera has come below the ceiling, as it leaves for the doors, or in the dark: the time to close the home.
   * Show the storey of the room first.
   * False when something else came first.
   */
  flyInto(room: PlanRoom, inside?: () => void): Promise<boolean> {
    const { modes } = this, view = this.here?.within(room, this.pose.yaw, modes?.orbit.apart != null) ?? null;
    if (!modes || !view) return Promise.resolve(false);
    if (this.vehicle) return this.vehicle.goTo(view, inside ?? (() => { /* the home stays as it is */ }));
    modes.walk.stand([view.x, view.y - EYE, view.z], view.yaw);
    this.switchTo('walk');
    return this.travel(view, { inside, patience: 6 });
  }

  /** The same way back, to the view around the home. Open the home first, with the storey the visitor is on. */
  flyOut(): Promise<boolean> { return this.frame(); }

  /** Sets off on foot to a place on the floor, as after a tap on it, and turns to `look` there. False when there is no way, or nobody is on foot. Whoever steers goes their own way. */
  walkTo(place: Vec3, look: Vec3 | null = null): boolean { return this.led = this.current === 'walk' && !this.vehicle && !this.journey && (this.modes?.walk.walkTo(place, look) ?? false); }

  /** On the way to where `walkTo` sent them. */
  get walking(): boolean { return this.current === 'walk' && this.modes?.walk.walking === true; }

  /** Go straight to a named stop on foot. In a headset the move happens in a blink, including when leaving the tabletop. */
  async visit(feet: Vec3, look: Vec3): Promise<boolean> {
    if (!feet.every(Number.isFinite) || !look.every(Number.isFinite)) return false;
    const at = this.here?.space.landing(feet, 0.8);
    if (!at) return false;
    const view = lookingAt([at[0], at[1] + EYE, at[2]], look);
    if (this.vehicle) return this.vehicle.goTo(view, () => { /* step inside */ });
    this.stand({ feet: at, yaw: view.yaw, pitch: view.pitch });
    return true;
  }

  /** Keeps a visitor's eyes on something that moves, standing or walking, until they look or steer elsewhere. */
  regard(what: (() => Vec3 | null) | null): void { if (this.modes) this.modes.walk.watch = this.current === 'walk' ? what : null; }

  /** Nobody has steered, looked about or gone elsewhere since `walkTo`. */
  led = false;

  /** Puts the visitor on their feet at a place at once. */
  stand({ feet, yaw, pitch }: Place): void {
    if (!this.modes) return;
    this.halt();
    this.lifted = null;
    this.lens.reset();
    this.modes.walk.stand(feet, yaw, pitch);
    this.switchTo('walk');
    this.pose = this.modes.walk.enter(this.modes.walk.update(0, this.keys.steering));
    this.moved('cut');
  }

  /** Where the visitor stands, or would when coming down from the air. */
  standing(): Place | null {
    const { here: site } = this;
    if (!site) return null;
    const feet = this.current === 'orbit' ? null : site.footing(eyeOf(this.pose));
    if (feet) return { feet, yaw: this.pose.yaw };
    const { x, y, z, yaw } = site.arrival(eyeOf(this.pose)), at = site.space.grid.nearest([x, y - EYE, z]);
    return at && { feet: at, yaw };
  }

  /** Hands the visitor over to a headset until `ride(null)`. */
  ride(vehicle: Vehicle | null): void {
    this.halt();
    this.gestures.unlock();
    this.vehicle = vehicle;
    this.jumps = vehicle?.jumps ?? 0;
    this.focusPoint = null;
    this.aperture = 0;
  }

  update(delta: number): void {
    const { modes, vehicle, lens } = this, steer = this.steer(modes !== null && vehicle === null ? delta : 0);
    this.keys.active = modes !== null && vehicle === null;
    this.stick.shown = modes !== null && vehicle === null && this.journey === null && (this.current === 'walk' || (this.current === 'photo' && this.before === 'walk')) && (this.coarse.matches || this.gestures.touched);
    this.fadeMarker(delta);
    if (vehicle) {
      this.tell(vehicle.over);
      if (vehicle.tapped) this.tellTap(vehicle.tapped);
      this.viewer.copy(vehicle.eye);
      if (this.here) this.here.lens = WORN;
      this.measure();
      if (vehicle.jumps !== this.jumps) { this.jumps = vehicle.jumps; this.moved('cut'); }
      return;
    }
    if (!modes) return;
    if (delta > 0) this.here!.space.prepare(AHEAD);
    const before = this.pose, picture = lens.state, steering = steer.right !== 0 || steer.forward !== 0;
    if (delta > 0) this.fresh = false;
    // Walking off is how one leaves a story.
    if (steering) this.led = false;
    if (steering && this.current === 'guided') this.setMode('walk');
    modes.orbit.calm = this.calm.matches;
    this.choose();
    const { journey } = this;
    if (journey?.way) this.fly(journey, journey.way, delta);
    else if (!journey) { lens.ease(delta); this.pose = modes[this.current].update(delta, steer); }
    const lift = this.journey || !this.lifted ? 0 : this.lifted();
    if (lift > 0.003) this.pose = { ...this.pose, y: this.pose.y + lift }; else if (!this.journey) this.lifted = null;
    lens.place(this.pose, delta);
    this.viewer.set(this.pose.x, this.pose.y, this.pose.z);
    this.measure(lift);
    this.focus(delta);
    this.watch();
    if (delta > 0) { this.past = before; this.lapse = delta; }
    const { pose: now } = this;
    if (Math.abs(now.x - before.x) + Math.abs(now.y - before.y) + Math.abs(now.z - before.z) + Math.abs(now.yaw - before.yaw) + Math.abs(now.pitch - before.pitch) > 1e-5 || lens.state.some((v, i) => Math.abs(v - picture[i]!) > 1e-5)) this.moved(journey || (this.current === 'orbit' && modes.orbit.carried) || (this.current === 'walk' && modes.walk.walking) ? 'carried' : 'steered');
  }

  dispose(): void {
    this.halt();
    this.modeListeners.clear();
    this.moveListeners.clear();
    this.commandListeners.clear();
    this.roomListeners.clear();
    this.pickListeners.clear();
    this.focusListeners.clear();
    this.scope.dispose();
  }

  /** The mode that gestures go to: none while the camera is on its way, except to look about in a story. */
  private get active(): Mode | null { return !this.modes || this.vehicle || (this.journey && this.current !== 'guided') ? null : this.modes[this.current]; }
  /** Looks about, also on the way down into a room. */
  private look(yaw: number, pitch: number): void { this.led = false; const way = this.journey?.way; if (way instanceof Dive && !way.out) way.look(yaw, pitch); else this.active?.turn(yaw, pitch); }

  private choose(): void {
    const { modes, current, lens } = this;
    if (!modes) return;
    if (lens.choose(current === 'orbit' ? (modes.orbit.apart ? 'opened' : 'home') : current === 'photo' ? 'photo' : current === 'guided' ? 'story' : 'rooms', current === 'orbit' && modes.orbit.fits)) modes.orbit.shift();
    this.here!.lens = lens.of('rooms');
  }
  /** A point of the picture in pixels as one from -1 to 1. */
  private point(x: number, y: number): Vector2 { return new Vector2(x / (this.element.clientWidth || 1) * 2 - 1, 1 - y / (this.element.clientHeight || 1) * 2); }

  private switchTo(mode: NavigationMode): void {
    if (mode === this.current) return;
    if (mode === 'photo') { this.before = this.current === 'walk' ? 'walk' : 'orbit'; this.lens.long = this.current === 'orbit' && !!this.modes?.orbit.apart; }
    this.current = mode;
    this.focusPoint = null;
    this.measured = false;
    if (mode !== 'walk') this.gestures.unlock();
    for (const listener of [...this.modeListeners]) listener(mode);
  }

  private moved(motion: Motion): void { for (const listener of [...this.moveListeners]) listener(motion); }

  /** Everything that moves the visitor, taken together. A gamepad is read for as long as there is something to move. */
  private steer(delta: number): Steering {
    const { stick, keys: { steering: keys } } = this, pad = delta > 0 ? this.pads.read() : null, k = LOOK * delta * clamp(this.lens.now.tan / 0.6, 0.5, 1);
    if (pad && (pad.lookRight !== 0 || pad.lookUp !== 0)) this.led = false, this.active?.turn(-pad.lookRight * k, pad.lookUp * k);
    return { right: clamp(keys.right + stick.right + (pad?.right ?? 0), -1, 1), up: clamp(keys.up + (pad?.up ?? 0), -1, 1), forward: clamp(keys.forward + stick.forward + (pad?.forward ?? 0), -1, 1), fast: keys.fast || pad?.fast === true };
  }

  private command(command: Command): void {
    if (this.vehicle) return;
    for (const listener of [...this.commandListeners]) if (listener(command) === true) return;
    if (command === 'back') this.back();
    else if (command === 'previous' || command === 'next') this.setMode(RING[(Math.max(0, RING.indexOf(this.current)) + (command === 'next' ? 1 : RING.length - 1)) % RING.length]!);
  }

  private halt(): void { const { journey } = this; this.journey = null; journey?.done(false); this.modes?.orbit.interrupt(); }

  /** Takes the camera to the view around the home. Where it sees the home from outside, `around` it already or on the way there, it goes on from there and from the speed it has; otherwise it comes out first. */
  private leave(around: boolean, seconds?: number): Promise<boolean> {
    const { here: site, pose, past, lapse } = this, { orbit } = this.modes!;
    if (seconds === 0) { this.halt(); this.jump(orbit.enter()); return Promise.resolve(true); }
    if (this.calm.matches) return this.cut(orbit.enter());
    if (!around) {
      if (!orbit.holds(pose) || (!this.journey && site!.footing(eyeOf(pose)))) return this.travel(orbit.enter(), { seconds, most: 3.6 });
      this.halt();
      orbit.take(pose, past, lapse);
    }
    return orbit.go(seconds);
  }

  /** A hand takes over on the way to the view around the home, as soon as the camera is outside. */
  private seize(): void {
    const { modes, pose, past, lapse } = this;
    if (this.current !== 'orbit' || !this.journey?.way || !modes?.orbit.holds(pose)) return;
    this.halt();
    modes.orbit.take(pose, past, lapse);
  }

  private travel(to: Pose, { seconds, most = Infinity, patience = Infinity, inside }: Trip = {}): Promise<boolean> {
    this.halt();
    this.lifted = null;
    const { pose: from } = this;
    if (Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) < 0.01 && Math.abs(turnTo(from.yaw, to.yaw)) + Math.abs(to.pitch - from.pitch) < 0.01) { this.pose = to; inside?.(); return Promise.resolve(true); }
    const way = seconds === 0 || this.calm.matches ? null : this.way(from, to);
    if (!way || way.seconds > patience) return this.cut(to, inside);
    return new Promise((done) => { this.journey = { way, elapsed: 0, seconds: seconds ?? Math.min(most, way.seconds), lens: { ...this.lens.now }, inside: inside ?? null, done }; });
  }

  /** From the air into a room of an opened home, or out of one, through where it is open; otherwise through the air and the doors. */
  private way(from: Pose, to: Pose): Passage | null {
    const { here: site, modes } = this, open = modes?.orbit.apart;
    if (!site) return null;
    const left = open ? site.roomAt(eyeOf(from)) : null, right = open ? site.roomAt(eyeOf(to)) : null;
    return (open && right && !left ? planDive(open, right, from, to, false, site) : open && left && !right ? planDive(open, left, to, from, true, site) : null) ?? planFlight(site.air, from, to);
  }

  /** Has the camera there at once: whoever asks it next where something stands in the picture hears of the new view, not of the last one. */
  private jump(to: Pose): void {
    this.pose = to;
    this.lens.reset();
    this.choose();
    this.lens.place(to, Infinity);
    this.moved('cut');
  }

  /** Jumps to a view behind the veil. */
  private async cut(to: Pose, inside?: () => void): Promise<boolean> {
    this.halt();
    const journey: Journey = this.journey = { way: null, elapsed: 0, seconds: 0, lens: this.lens.now, inside: null, done: () => {} };
    await this.veil?.out();
    if (this.journey === journey) inside?.();
    const first = this.journey === journey;
    if (first) { this.journey = null; this.jump(to); }
    void this.veil?.in();
    return first;
  }

  private fly(journey: Journey, way: Passage, delta: number): void {
    const { lens } = this, { walk, guided } = this.modes!;
    journey.elapsed += delta;
    const share = Math.min(1, journey.elapsed / journey.seconds), dive = way instanceof Dive ? way : null;
    dive?.step(delta);
    if (journey.inside && share >= way.passes) {
      const { inside } = journey;
      journey.inside = null;
      inside();
      if (this.journey !== journey) return;
    }
    lens.blend(journey.lens, way.lens(share));
    const view = way.pose(share);
    if (this.current === 'guided') { guided.carry(view); this.pose = guided.update(delta); } else this.pose = view;
    if (share < 1) return;
    this.journey = null;
    if (dive && !dive.out && walk.feet) { walk.stand(walk.feet, view.yaw, view.pitch); walk.turn(...dive.rest); this.lifted = dive.lift; }
    journey.done(true);
  }

  private measure(lift = 0): void {
    const { here, viewer: { x, y, z }, journey } = this, inside = here ? indoorness(here.rooms, x, y - lift, z) : 0, way = journey?.way;
    // On the way down the camera sets itself to the room it goes to. An opened home shows its rooms that bright already, and none turns dark as it closes.
    // Only a viewer in a room counts as one who is all the way in: the exposure takes the first thing measured around such a viewer for good at once.
    this.indoorness = way instanceof Dive && !way.out ? Math.max(inside, 0.98 * smoothstep(0, way.passes / 2, journey!.elapsed / journey!.seconds)) : inside;
  }

  private focus(delta: number): void {
    const still = this.current === 'photo' && !this.journey && this.modes ? this.modes.photo.still : 0;
    if (still === 0) this.measured = false;
    else if (still > 0.12 && !this.measured) { this.measured = true; if (!this.focusPoint) this.focusGoal = this.depth(this.sight(this.lens.finder.x, this.lens.finder.y)); }
    if (this.focusPoint) {
      const { camera, focusPoint } = this, p = focusPoint.clone().applyMatrix4(camera.matrixWorldInverse), behind = p.z >= 0;
      p.applyMatrix4(camera.projectionMatrix);
      if (behind || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05) { this.focusPoint = null; this.measured = false; } else this.focusGoal = this.depth(focusPoint);
    }
    this.focusDistance = approach(this.focusDistance, this.focusGoal, 7, delta);
    this.aperture = still > 0.35 ? approach(this.aperture, 1, 2.6, delta) : this.aperture < 0.004 ? 0 : approach(this.aperture, 0, 16, delta);
  }

  private depth(point: Vector3 | null): number { return point ? clamp(-point.clone().applyMatrix4(this.camera.matrixWorldInverse).z, 0.25, 400) : 60; }

  /** The first surface behind a point of the picture, given from -1 to 1. */
  private sight(x: number, y: number): Vector3 | null {
    this.raycaster.setFromCamera(new Vector2(x, y), this.camera);
    const { modes } = this, model = modes?.orbit.apart ? modes.orbit.spot(this.raycaster.ray) : null, hit = modes?.orbit.apart ? null : this.raycaster.intersectObjects(this.surfaces, false)[0];
    if (hit) return hit.point;
    if (model) return new Vector3(...model);
    // Past the house there is only the ground, met where the ray first dips below it.
    const { origin, direction } = this.raycaster.ray, ground = this.here?.ground;
    for (let far = 1; ground && far < 300; far *= 1.12) { const p = origin.clone().addScaledVector(direction, far); if (p.y < ground(p.x, p.z)) return p; }
    return null;
  }

  /** From where an opened home fills the picture of Photo Mode. */
  private model(): Pose | null { return this.lens.long ? this.modes!.orbit.through(this.lens.picture) : null; }

  /** The room of the opened home at a point of the picture. */
  private roomAt(open: Opened, at: Vector2): PlanRoom | null { this.raycaster.setFromCamera(at, this.camera); return open.pick(this.raycaster.ray); }

  /** Follows the mouse over the rooms, with one ray a frame. While the home turns fast or a hand holds it, the last room stays. */
  private watch(): void {
    const { pointer, modes } = this, open = this.current === 'orbit' && !this.journey ? modes!.orbit.apart : null;
    if (!open || !pointer) this.tell(null);
    else if (this.roomListeners.size > 0 && !this.held && modes!.orbit.pace < BRISK) this.tell(this.roomAt(open, pointer));
  }
  private tellTap(room: PlanRoom | null): void { for (const listener of [...this.roomListeners]) listener(room, 'tap'); }
  private tell(room: PlanRoom | null): void {
    if (room?.id === this.over?.id) return;
    this.over = room;
    for (const listener of [...this.roomListeners]) listener(room, room && 'over');
  }

  private tap(x: number, y: number, touch: boolean): void {
    const { modes } = this, { x: px, y: py } = this.point(x, y);
    if (!modes || this.vehicle || this.journey) return;
    if (this.current === 'orbit' && modes.orbit.apart) this.tellTap(this.roomAt(modes.orbit.apart, this.point(x, y)));
    else if (this.current === 'photo') {
      this.focusPoint = this.sight(px, py);
      this.measured = false;
      if (modes.photo.still > 0) this.aperture = Math.min(this.aperture, 0.4);
      for (const listener of [...this.focusListeners]) listener(x, y);
    }
    else if (this.current === 'walk') {
      if (this.pickAt(px, py)) return;
      if (touch || !this.locksPointer) this.walkToward(px, py);
      else void this.gestures.lock().then((locked) => { if (!locked) this.walkToward(px, py); });
    }
  }

  private pickAt(x: number, y: number): boolean {
    if (!this.pickListeners.size) return false;
    this.raycaster.setFromCamera(new Vector2(x, y), this.camera);
    const { origin, direction } = this.raycaster.ray;
    return this.pick(numbers(origin), numbers(direction));
  }

  /** Walks to the floor behind a point of the picture, or up to the thing that is there. */
  private walkToward(x: number, y: number): void {
    const { here: site, modes } = this;
    if (!site || !modes || this.current !== 'walk') return;
    this.led = false;
    this.raycaster.setFromCamera(new Vector2(x, y), this.camera);
    const origin = numbers(this.raycaster.ray.origin), d = numbers(this.raycaster.ray.direction), hit = site.space.raycast(origin, d, 60);
    if (!hit) return;
    const [hx, hy, hz] = hit.point;
    let place = hit.floor ? site.space.landing(hit.point) : null, look: Vec3 | null = null;
    if (!place) {
      const before: Vec3 = [hx - d[0] * 0.3, hy - d[1] * 0.3, hz - d[2] * 0.3], floor = site.space.floorBelow(before[0], before[2], before[1] + 0.3) ?? site.space.relief?.at(before[0], before[2]) ?? modes.walk.feet?.[1] ?? 0;
      place = site.space.grid.nearest([before[0], floor, before[2]], 2.4, modes.walk.feet ?? undefined);
      look = hit.point;
    }
    const goes = place !== null && modes.walk.walkTo(place, look);
    this.marker.show(goes ? place! : hit.point, goes, { size: 0.6, lies: site.space.lie(goes ? place! : hit.point, 0.6) });
    this.markerLeft = goes ? 0 : 0.9;
    if (!goes && !hit.floor) this.marker.hide();
  }

  private fadeMarker(delta: number): void {
    if (!this.marker.mesh.visible) return;
    if (this.current === 'walk' && this.modes?.walk.walking && !this.vehicle) { this.markerLeft = 0.4; return; }
    this.markerLeft -= delta;
    this.marker.fade(clamp(this.markerLeft / 0.4, 0, 1));
  }
}

const numbers = (v: Vec3 | Vector3): Vec3 => (v instanceof Vector3 ? [v.x, v.y, v.z] : v);
