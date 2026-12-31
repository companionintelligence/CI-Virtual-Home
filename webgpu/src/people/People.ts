import { Vector3, type Material } from 'three/webgpu';
import type { Like } from '../acts/act';
import type { FrameContext } from '../core/Engine';
import { ResourceScope } from '../core/ResourceScope';
import type { WalkSpace } from '../navigation/WalkSpace';
import { entry } from '../navigation/WalkSpace';
import { MOVING_LAYER } from '../rendering/layers';
import { OPEN_SKY } from '../rendering/tsl/zoneLighting';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { Home } from '../scene/HomeGenerator';
import { modelLights } from '../scene/models/modelMaterial';
import type { PlacedPrint } from '../scene/prints/places';
import type { HomeView } from '../scene/OpenHome';
import type { SkyAndLightingSystem } from '../scene/SkyAndLightingSystem';
import { Body } from './Body';
import { Figure, type Act, type Held } from './Figure';
import { figureMaterial } from './figureMaterial';
import { Motions } from './Motion';
import { Props, type Prop } from './Props';
import { wrap } from './rig';
import { Shades } from './Shades';
import { doorstep, placesIn, type Place } from './places';
import type { Doing, PeopleSystem } from './types';
import { Footing, FROM_VISITOR, Walker, type Gap, type Other } from './Walker';

/** Bodies whose hair is many small leaves, each of which would shine like metal: it is drawn matt. */
const MATT: ReadonlySet<string> = new Set(['rb-m04', 'rb-m05', 'rb-m07']);
/** What scripts/build-people.mjs leaves beside its files. */
interface Listing { bodies: Record<string, { sex: 'f' | 'm'; height: number; files: { full: string; light: string }; held?: string }>; motions: Record<'f' | 'm', { file: string }> }
/** Somebody to be seen. `height`: in metres, close to that of the body. */
export interface Who { id: string; body: string; height?: number }
export interface PeopleOptions {
  home: Home; space: WalkSpace; lighting: Pick<SkyAndLightingSystem, 'sky' | 'sun' | 'moveShadow'>;
  /** Where the figures are, with a slash at its end. */ folder: string;
  /** How many may be there at once. */ most: number;
  /** Smaller pictures, for phones and headsets. */ light: boolean;
  /** Where the visitor's feet are, or null when he is not in the home. */ visitor: () => Vec3 | null;
  /** The visitor's eyes, for somebody who looks at him. */ eyes?: () => Vec3 | null;
  /** Where the picture is seen from, whoever leads the view. */ viewer?: Readonly<{ x: number; y: number; z: number }>;
}

const ACTS: Record<Doing, Act> = { idle: 'none', read: 'read', cook: 'work', type: 'type', drink: 'drink', phone: 'text', talk: 'talk', 'water-plants': 'water', 'look-out': 'none', show: 'show' };
const IN_HAND: Partial<Record<Doing, Held>> = { read: 'book', drink: 'mug', phone: 'phone', 'water-plants': 'can' };
/** Metres at which the visitor is noticed, seconds that he is looked at, and seconds before it happens again. */
const NOTICES = 3, LOOKS = 3.2, AGAIN = 22;
/** Metres at which somebody who stands about makes room. */
const YIELDS = 0.85;
/** How glad somebody looks whom nobody looks at: a face at rest looks stern in these bodies. */
const CONTENT = 0.34;
/** Who is drawn before the walls of the room, which begin at -4: metres from where the picture is seen, and seconds until that is looked at again. */
const BEFORE_WALLS = { order: -5, within: 8, every: 0.25 } as const;
/** Seconds between two shadow maps while somebody walks in the sun: drawing one takes about as long as all the figures together, so weaker devices do it less often. */
const SHADOW_EVERY = { strong: 1 / 30, weak: 1 / 12 } as const;
/** Pictures a second of an opened home while figures move in it, and of one seen from inside. */
export const RATES = { inside: 60, still: 30, opened: 15 } as const;

/** What somebody is about to do: get up, go there, turn, sit down, begin. */
type Step = 'rise' | 'leave' | 'go' | 'dock' | 'sit' | 'fade' | 'do';
/** Seconds in which a figure goes out or comes up. */
const FADES = 0.45;

/** A thing of a scene: it lies somewhere, or somebody has it. */
export interface Carried { prop: Prop; holder: Person | null; rest: { at: Vec3; yaw: number } | null }

/** One figure in the home: where it wants to go and what it does there. */
export class Person {
  place: Place | null = null;
  doing: Doing = 'idle';
  /** Whom it talks to, or what it looks at; else the visitor for a while, and the room. */
  with: string | null = null;
  step: Step = 'do';
  prop: Prop | null = null;
  /** Seconds that it still speaks. */
  says = 0;
  /** Moved by whoever holds it as a shape (see Sculptor), and not by the day of this home. */
  lent = false;
  /** Plays in a scene: what it does and looks at is up to whoever tells the scene, and the visitor is an audience. */
  acting = false;
  /** What its eyes are on, where somebody else decides that. */
  gaze: Readonly<Vec3> | null = null;
  /** From 0, only a light, to 1, a figure. */
  presence = 1;
  /** Hidden for a story, or because its storey is. */
  hidden = false;
  /** How much of it is there while it goes out at one place and comes up at another: companions are light, and need no way to a chair that is drawn up to a table. */
  faded = 1;
  private fading: (() => void) | null = null;
  /** The step that comes after the way it is on now. */
  private goal: { place: Place | null; at: Vec3; turn: number | null; doing: Doing } | null = null;
  private left: Vec3 | null = null;
  private now = 0;
  private noticed = -99;
  private looks = 0;
  private wander = 0;
  private glance: Vec3 | null = null;
  private resolve: ((there: boolean) => void) | null = null;
  private tries = 0;

  constructor(readonly id: string, /** Which of the bodies. */ readonly build: string, readonly body: Body, readonly figure: Figure, readonly walker: Walker, readonly materials: readonly [Material, Material]) {}

  /** Sets out for a place and does something there. Resolves when it has begun, or with false when it could not get there. */
  send(place: Place, doing: Doing): Promise<boolean> { return this.begin({ place, at: place.approach, turn: null, doing }); }
  /** Goes to a point and faces a way. */
  walkTo(at: Vec3, turn: number | null = null, doing: Doing = 'idle'): Promise<boolean> { return this.begin({ place: null, at, turn, doing }); }
  /** Keeps to a point that somebody else moves about, as a companion follows its own light: it walks when that is worth a step, and else turns to where it is to face. */
  follow(at: Readonly<Vec3>, turn: number, doing: Doing): void {
    const { walker, figure } = this, end = walker.moving ? walker.goal : walker.at, off = Math.hypot(at[0] - end[0], at[2] - end[2]);
    if (figure.sitting) { if (off > 0.6) void this.walkTo([...at], turn, doing); else if (figure.settled) { this.doing = doing; figure.act = ACTS[doing]; figure.hands = null; } return; }
    if (this.goal) return;
    if (off > (walker.moving ? 0.25 : 0.45) || Math.abs(at[1] - end[1]) > 0.6) { figure.act = 'none'; figure.hands = null; this.left = null; this.place = null; walker.go([...at], turn); return; }
    // Whoever it goes to may have moved meanwhile.
    if (walker.moving) { walker.face(turn); return; }
    if (Math.abs(wrap(turn - walker.yaw)) > 0.5) walker.face(turn);
    this.doing = doing; figure.act = ACTS[doing];
  }
  get busy(): boolean { return this.goal !== null; }
  /** It was put somewhere on its feet: no chair and no way are left over from before. */
  leaveSeat(): void { this.resolve?.(false); this.resolve = null; this.goal = null; this.fading = null; this.left = null; this.place = null; this.step = 'do'; this.doing = 'idle'; this.figure.act = 'none'; this.figure.hands = null; }

  private begin(goal: NonNullable<Person['goal']>): Promise<boolean> {
    this.resolve?.(false);
    this.figure.act = 'none'; this.figure.hands = null; this.figure.carries = goal.doing === 'drink' || goal.doing === 'water-plants' ? IN_HAND[goal.doing]! : null;
    this.goal = goal; this.tries = 0; this.step = this.figure.sitting ? 'rise' : this.left ? 'leave' : 'go';
    if (this.figure.sitting && this.place?.tucked) { const { approach } = this.place; this.fade(() => { this.walker.place(approach, this.walker.yaw); this.figure.settle(null); this.left = null; this.place = null; this.step = 'go'; this.set(); }); }
    if (this.step === 'go') this.set();
    return new Promise((resolve) => { this.resolve = resolve; });
  }
  private fade(then: () => void): void { this.step = 'fade'; this.fading = then; }
  private set(): void {
    const { goal, walker } = this;
    if (!goal) return;
    if (!walker.go(goal.at, goal.place ? (goal.place.kind === 'seat' ? null : goal.place.turn * Math.PI / 180) : goal.turn)) this.finish(false);
  }
  private finish(there: boolean): void { this.goal = null; this.step = 'do'; const { resolve } = this; this.resolve = null; resolve?.(there); }

  /** Is there at once, for a picture or a day that began long ago. */
  settle(place: Place, doing: Doing): void {
    const { walker, figure } = this, turn = place.turn * Math.PI / 180;
    this.resolve?.(false); this.resolve = null; this.fading = null; this.goal = null; this.step = 'do'; this.place = place; this.doing = doing;
    figure.act = 'none'; figure.hands = null; figure.carries = null;
    walker.place(place.kind === 'seat' ? this.feet(place) : place.at, turn); this.left = place.approach;
    figure.settle(place.kind === 'seat' ? { at: place.at, yaw: turn } : null);
    this.start();
    for (let i = 0; i < 60; i++) figure.update(1 / 30);
  }

  /** Where the feet of this body are when it sits there. */
  private feet({ at, turn, approach }: Place): Vec3 { const a = turn * Math.PI / 180, by = this.figure.before; return [at[0] + Math.sin(a) * by, approach[1], at[2] + Math.cos(a) * by]; }

  private start(): void {
    const { figure, doing, place } = this;
    figure.act = ACTS[doing]; figure.carries = null;
    figure.hands = place?.hands && (doing === 'cook' || doing === 'type') ? place.hands : place?.hands && (place.use === 'counter' || place.tucked) && (doing === 'idle' || doing === 'talk') ? place.hands : null;
    if (figure.hands && doing === 'idle') figure.act = 'lean';
    // Nobody types or stirs in the air.
    if (!place?.hands && (doing === 'type' || doing === 'cook')) figure.act = 'none';
  }

  /** One frame of what it is about. Returns whether anything of it moves by more than its breath. */
  update(seconds: number, others: readonly Other[], visitor: Vec3 | null, eyes: Vec3 | null, partner: Person | null): boolean {
    const { figure, walker, goal } = this;
    if (this.fading) { this.faded = Math.max(0, this.faded - seconds / FADES); if (this.faded === 0) { const then = this.fading; this.fading = null; then(); } } else this.faded = Math.min(1, this.faded + seconds / FADES);
    this.now += seconds; this.says = Math.max(0, this.says - seconds);
    if (goal) this.pursue(goal, seconds);
    else if (this.step === 'do' && !walker.moving && !this.acting) {
      const near = visitor && Math.abs(visitor[1] - walker.at[1]) < 1.2 ? Math.hypot(visitor[0] - walker.at[0], visitor[2] - walker.at[2]) : Infinity;
      if (near < YIELDS && !figure.sitting && visitor) { const to = walker.aside(visitor, others.filter((o) => !o.visitor), FROM_VISITOR + 0.25); if (to) { this.left = null; this.place = null; figure.act = 'none'; figure.hands = null; walker.dock(to, Math.atan2(visitor[0] - to[0], visitor[2] - to[2])); } }
    }
    const moved = walker.update(seconds, others);
    if (!this.lent) figure.speaking = this.says > 0;
    this.look(seconds, visitor, eyes, partner);
    figure.update(seconds);
    return moved || goal !== null || this.faded < 1 || !figure.gait.still || figure.speaking;
  }

  private pursue(goal: NonNullable<Person['goal']>, _seconds: number): void {
    const { figure, walker } = this;
    switch (this.step) {
      case 'rise':
        if (figure.settled) figure.rise();
        if (!figure.sitting) { this.step = this.left ? 'leave' : 'go'; if (this.step === 'go') this.set(); }
        return;
      case 'leave':
        // Back to where one can walk from, the few steps that led here.
        if (this.left) { const far = Math.hypot(this.left[0] - walker.at[0], this.left[2] - walker.at[2]); if (far > 0.04) walker.dock(this.left, walker.yaw); this.left = null; this.place = null; return; }
        if (!walker.moving) { this.step = 'go'; this.set(); }
        return;
      case 'go':
        if (walker.moving) return;
        if (walker.state === 'blocked') { if (++this.tries > 1) { this.finish(false); return; } this.set(); return; }
        if (!goal.place) { this.doing = goal.doing; this.start(); this.finish(true); return; }
        if (goal.place.tucked) { const { place, doing } = goal, then = this.resolve; this.fade(() => { this.resolve = null; this.settle(place, doing); then?.(true); }); return; }
        this.place = goal.place; this.step = 'dock';
        if (goal.place.kind === 'seat') { walker.face(goal.place.turn * Math.PI / 180); this.left = goal.place.approach; }
        else if (Math.hypot(goal.place.at[0] - walker.at[0], goal.place.at[2] - walker.at[2]) > 0.02) { walker.dock(goal.place.at, goal.place.turn * Math.PI / 180); this.left = goal.place.approach; } else this.left = null;
        return;
      case 'dock': {
        if (walker.moving || !figure.gait.still) return;
        const { place } = goal;
        if (place!.kind !== 'seat') { this.doing = goal.doing; this.start(); this.finish(true); return; }
        const feet = this.feet(place!), far = Math.hypot(feet[0] - walker.at[0], feet[2] - walker.at[2]);
        if (far > 0.015) { walker.dock(feet, place!.turn * Math.PI / 180, true); return; }
        figure.sit({ at: place!.at, yaw: place!.turn * Math.PI / 180 }); this.step = 'sit';
        return;
      }
      case 'sit': if (figure.settled) { this.doing = goal.doing; this.start(); this.finish(true); } return;
      default:
    }
  }

  /** Decides what the eyes are on. */
  private look(seconds: number, visitor: Vec3 | null, eyes: Vec3 | null, partner: Person | null): void {
    const { figure, walker, doing, now } = this;
    if (this.lent && !walker.moving && (this.gaze || !this.place)) { figure.gaze = this.gaze; figure.glad += ((this.gaze ? 0.55 : CONTENT) - figure.glad) * Math.min(1, seconds * 2); return; }
    if (this.acting && (this.gaze || !walker.moving)) { figure.gaze = this.gaze; figure.glad += (0.35 - figure.glad) * Math.min(1, seconds * 1.5); return; }
    if (partner) { figure.gaze = partner.figure.eye; if (doing === 'talk') figure.act = this.says > 0 ? 'talk' : 'listen'; return; }
    const at = eyes ?? (visitor ? [visitor[0], visitor[1] + 1.6, visitor[2]] as Vec3 : null), near = at ? Math.hypot(at[0] - walker.at[0], at[2] - walker.at[2]) : Infinity, side = at ? Math.abs(wrap(Math.atan2(at[0] - walker.at[0], at[2] - walker.at[2]) - walker.yaw)) : Math.PI;
    // Whoever comes close is seen, looked at for a moment, and then left in peace.
    if (near < NOTICES && side < 1.7 && now - this.noticed > AGAIN) { this.noticed = now; this.looks = LOOKS; }
    this.looks = near < NOTICES + 1 ? this.looks - seconds : 0;
    if (at && (this.looks > 0 || (doing === 'talk' && this.says > 0))) { figure.gaze = at; figure.glad += (0.5 - figure.glad) * Math.min(1, seconds * 3); return; }
    figure.glad += (CONTENT - figure.glad) * Math.min(1, seconds);
    if (walker.moving) {
      const { at: to, left } = walker.ahead(1.6);
      figure.gaze = left > 0.2 ? [to[0] + Math.sin(walker.yaw) * 1.2, to[1] + figure.height * 0.84, to[2] + Math.cos(walker.yaw) * 1.2] : null;
      return;
    }
    if (figure.act !== 'none' && figure.act !== 'lean' && figure.act !== 'drink') { figure.gaze = figure.act === 'water' && this.place?.hands ? this.place.hands : null; return; }
    // Eyes wander over the room, or over what is outside.
    this.wander -= seconds;
    if (this.wander <= 0) {
      const r = (k: number): number => { const v = Math.sin(now * 12.9898 + k * 78.233 + this.id.length) * 43758.5453; return v - Math.floor(v); }, out = doing === 'look-out', a = walker.yaw + (r(1) - 0.5) * (out ? 0.7 : 1.5), far = out ? 9 : 2.6;
      this.wander = 1.8 + r(2) * 3.6;
      this.glance = r(3) < 0.25 && !out ? null : [walker.at[0] + Math.sin(a) * far, walker.at[1] + (figure.sitting ? 1.15 : 1.5) + (r(4) - 0.62) * (out ? 1.6 : 0.7), walker.at[2] + Math.cos(a) * far];
    }
    figure.gaze = this.glance;
  }
  dispose(): void { this.resolve?.(false); this.prop?.dispose(); this.body.dispose(); }
}

/**
 * The figures of one home: loads their bodies, finds where they can be, walks them about, lights them, and shades the floor under them. Whoever wants to know what they do all day asks
 * `companions`; here they only do it. Nothing of it is there until `create` is called, and all of it goes with `dispose`.
 */
export class People implements PeopleSystem {
  readonly persons = new Map<string, Person>();
  /** What a scene has brought along. */
  readonly things = new Map<string, Carried>();
  /** Where one can be in this home. */
  readonly places: Place[] = [];
  /** Pictures a second that the figures need now, 0 for none. */
  rate = 0;
  /** Whether figures may move at all. */
  still = false;
  private readonly scope = new ResourceScope();
  private readonly props: Props;
  private readonly shades: Shades;
  private readonly footing: Footing;
  private readonly gaps: readonly Gap[];
  private readonly lights;
  private readonly motions = new Map<'f' | 'm', Promise<Motions>>();
  /** Files on their way, and those that wait for whoever wears them. */
  private readonly files = new Map<string, Promise<ArrayBuffer>>();
  private cone: { eye: Vec3; ahead: Vec3; cos: number } | null = null;
  private sunned = false;
  private sinceShadow = 1;
  private sinceSort = 0;
  private owed = 0;
  private closed = false;
  private readonly turned = new Vector3();

  /** Reads what is there. Null: no figures lie beside the page, and companions stay lights. */
  static async create(options: PeopleOptions): Promise<People | null> {
    const listing = await fetch(`${options.folder}bodies.json`).then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() as Promise<Listing> : null), () => null);
    if (!listing) return null;
    const people = new People(options, listing);
    people.places.push(...await placesIn(options.home.plan, options.space));
    return people;
  }

  private constructor(private readonly options: PeopleOptions, private readonly listing: Listing) {
    const { home, space } = options, { plan, materials, features } = home;
    this.lights = [modelLights(materials, false), modelLights(materials, true)] as const;
    this.props = this.scope.own(new Props(materials, features, this.lights));
    this.shades = this.scope.own(new Shades(options.most));
    this.footing = new Footing(space, plan.colliders);
    this.gaps = plan.openings.filter((o) => o.halfWidth < 0.75).map((o) => ({ at: [o.center[0], space.floorBelow(o.center[0], o.center[2], o.center[1]) ?? o.center[1] - 1.2, o.center[2]] as Vec3, half: o.halfWidth }));
    home.group.add(this.shades.mesh); home.probes.excluded.add(this.shades.mesh);
    this.scope.defer(() => { home.probes.excluded.delete(this.shades.mesh); });
  }

  /** Residents and guides share the same device-specific figure limit. */
  get atCapacity(): boolean { return this.persons.size >= this.options.most; }

  /** Bodies that may be chosen. */
  get bodies(): string[] { return Object.entries(this.listing.bodies).flatMap(([id, b]) => (b.held ? [] : [id])); }

  /** Loads the files of a body before it is wanted. */
  async fetch(body: string): Promise<void> { const known = this.listing.bodies[body]; if (known) await Promise.all([this.load(this.fileOf(known)), this.moves(known.sex)]); }
  private fileOf({ files }: Listing['bodies'][string]): string { return this.options.light ? files.light : files.full; }
  private load(file: string): Promise<ArrayBuffer> {
    let own = this.files.get(file);
    if (!own) { own = fetch(this.options.folder + file).then((r) => { if (!r.ok) throw new Error(`${file}: ${r.status}`); return r.arrayBuffer(); }); this.files.set(file, own); own.catch(() => this.files.delete(file)); }
    return own;
  }
  private moves(sex: 'f' | 'm'): Promise<Motions> {
    let own = this.motions.get(sex);
    if (!own) { own = this.load(this.listing.motions[sex].file).then((f) => Motions.read(f)); this.motions.set(sex, own); own.catch(() => this.motions.delete(sex)); }
    return own;
  }

  /** Brings somebody into the home, at a place or by the front door. */
  async add({ id, body, height }: Who, at?: Place, doing: Doing = 'idle'): Promise<Person | null> {
    const { listing, options: { home, space, most }, scope } = this, known = listing.bodies[body];
    if (!known || this.persons.has(id) || this.persons.size >= most) return null;
    const file = this.fileOf(known), [own, moves] = await Promise.all([this.load(file).then((f) => { this.files.delete(file); return Body.read(f); }), this.moves(known.sex)]);
    if (this.closed || this.persons.has(id) || this.persons.size >= most) { own.dispose(); return null; }
    const from = at?.at ?? doorstep(home.plan, space) ?? [0, 0, 0], walker = new Walker(space, from, 0, this.gaps), figure = new Figure(own, moves, walker, this.footing, height ? Math.min(1.08, Math.max(0.92, height / known.height)) : 1, (id.length * 0.37 + id.charCodeAt(0) * 0.113) % 1);
    const materials = [scope.own(figureMaterial(own.pictures, home.materials, home.features, false, this.lights[0], MATT.has(body))), scope.own(figureMaterial(own.pictures, home.materials, home.features, true, this.lights[1], MATT.has(body)))] as const, person = new Person(id, body, own, figure, walker, materials);
    own.material = materials[0];
    this.persons.set(id, person);
    home.group.add(own.mesh); home.probes.excluded.add(own.mesh);
    if (at) person.settle(at, doing);
    this.show(person, 0);
    return person;
  }
  remove(id: string): void {
    const person = this.persons.get(id), { home } = this.options;
    if (!person) return;
    home.probes.excluded.delete(person.body.mesh);
    if (person.prop) home.probes.excluded.delete(person.prop.mesh);
    for (const material of person.materials) this.scope.release(material);
    person.dispose(); this.persons.delete(id);
    for (let i = 0; i < this.options.most; i++) this.shades.set(i, null);
    this.owed = 2;
  }

  /** Brings a thing for hands into the home. */
  bring(id: string, like: Like, look: { color?: string | undefined; print?: PlacedPrint | null } = {}): Carried {
    this.clearAway(id);
    const { home } = this.options, prop = this.props.make(like, look.color, look.print), thing: Carried = { prop, holder: null, rest: null };
    home.group.add(prop.mesh); home.probes.excluded.add(prop.mesh); prop.mesh.visible = false;
    this.things.set(id, thing); this.owed = 2;
    return thing;
  }
  clearAway(id: string): void { const thing = this.things.get(id); if (!thing) return; this.options.home.probes.excluded.delete(thing.prop.mesh); thing.prop.dispose(); this.things.delete(id); this.owed = 2; }

  /** The places that are good for something, nearest first. */
  find(use: Place['use'] | null, near?: Vec3, room?: string): Place[] {
    const taken = [...this.persons.values()].map((p) => p.place), found = this.places.filter((p) => (use === null || p.use === use) && (!room || p.room === room) && !taken.some((t) => t && t !== p && Math.hypot(t.at[0] - p.at[0], t.at[2] - p.at[2]) < 0.7 && Math.abs(t.at[1] - p.at[1]) < 1.5 || t === p));
    return near ? found.sort((a, b) => Math.hypot(a.at[0] - near[0], a.at[2] - near[2]) + Math.abs(a.at[1] - near[1]) * 4 - Math.hypot(b.at[0] - near[0], b.at[2] - near[2]) - Math.abs(b.at[1] - near[1]) * 4) : found;
  }

  update({ delta }: FrameContext): boolean {
    let moves = false;
    // Whoever is lent as a shape is moved, and kept in the picture, by the companion that wears it.
    const all = [...this.persons.values()].filter((person) => !person.lent);
    for (const person of all) moves = this.step(person, delta) || moves;
    for (const thing of this.things.values()) this.lay(thing, this.still ? 0 : delta);
    this.sun(delta, moves); this.sort(delta);
    this.rate = all.length === 0 || this.still ? 0 : this.options.home.opened ? RATES.opened : moves ? RATES.inside : RATES.still;
    if (this.owed > 0) { this.owed--; return true; }
    return this.rate > 0 && all.some((p) => p.body.mesh.visible);
  }
  /** One frame of somebody who is lent as a shape. */
  move(person: Person, seconds: number): boolean { const moves = this.step(person, seconds) && person.presence > 0; this.sun(seconds, moves); this.sort(seconds); return moves; }

  private step(person: Person, seconds: number): boolean {
    const visitor = this.options.visitor(), others: Other[] = [];
    for (const o of this.persons.values()) if (o !== person && !o.hidden && o.presence > 0) others.push({ at: o.walker.at, visitor: false, sits: o.figure.sitting });
    if (visitor) others.push({ at: visitor, visitor: true });
    const moves = person.update(this.still ? 0 : seconds, others, visitor, this.options.eyes?.() ?? null, person.with ? this.persons.get(person.with) ?? null : null);
    this.show(person, [...this.persons.keys()].indexOf(person.id));
    return moves;
  }

  /** Puts somebody into the picture as the home is shown: whole, or in the storey that carries him. */
  private show(person: Person, i: number): void {
    const { home } = this.options, { figure, walker, body } = person, { mesh } = body, opened = home.opened, [x, y, z] = [walker.at[0], walker.at[1] + 0.9, walker.at[2]], slice = opened?.partAt({ x, y, z }).slice ?? null, lift = slice?.lift ?? 0, side = opened ? 1 : 0;
    const zone = this.zoneOf(figure.rig.place(0));
    person.hidden = this.cone !== null && this.inCone(figure.rig.place(0));
    const there = person.presence * person.faded;
    body.presence = there;
    mesh.visible = !person.hidden && there > 0 && (!slice || slice.shown > 0.02);
    if (mesh.material !== person.materials[side]) mesh.material = person.materials[side];
    mesh.position.y = lift;
    if (slice) mesh.userData.slice = slice; else delete mesh.userData.slice;
    body.light(zone);
    const { held } = figure;
    if (person.prop && person.prop.like !== held) { home.probes.excluded.delete(person.prop.mesh); person.prop.dispose(); person.prop = null; }
    if (held && !person.prop) { person.prop = this.props.make(held); home.group.add(person.prop.mesh); home.probes.excluded.add(person.prop.mesh); }
    if (person.prop) { const { prop } = person; prop.follow(figure, lift); prop.light(zone); prop.mesh.visible = mesh.visible && there > 0.6; prop.mesh.material = prop.materials[side]; if (slice) prop.mesh.userData.slice = slice; else delete prop.mesh.userData.slice; }
    // Shade is left where a cut has taken away whoever throws it, so a cut home does without.
    this.shades.set(i, mesh.visible && home.materials.cutaway.cutting.value < 0.5 ? figure : null, lift, (slice ? slice.shown : 1) * there ** 2);
  }

  /** Puts a thing where it lies, or into the hands that have it. */
  private lay({ prop, holder, rest }: Carried, seconds: number): void {
    const { home } = this.options, at = holder ? holder.figure.rig.place(0) : rest?.at;
    prop.mesh.visible = !!at && (!holder || (holder.body.mesh.visible && holder.presence * holder.faded > 0.6));
    if (!at) return;
    const opened = home.opened, slice = opened?.partAt({ x: at[0], y: at[1], z: at[2] }).slice ?? null, lift = slice?.lift ?? 0;
    if (holder) prop.follow(holder.figure, lift, seconds); else prop.rest(at, rest!.yaw, lift, seconds);
    prop.light(this.zoneOf(at)); prop.mesh.material = prop.materials[opened ? 1 : 0];
    if (slice) { prop.mesh.userData.slice = slice; prop.mesh.visible &&= slice.shown > 0.02; } else delete prop.mesh.userData.slice;
  }

  private zoneOf([x, y, z]: Vec3): number {
    const { rooms } = this.options.home.plan;
    let best = OPEN_SKY, least = 0.35;
    rooms.forEach(({ indoor, box: { min, max } }, i) => { if (!indoor) return; const off = Math.max(min[0] - x, x - max[0], min[2] - z, z - max[2], (min[1] - 0.2 - y), y - max[1]); if (off < least) { least = off; best = i; } });
    return Math.min(best, OPEN_SKY);
  }

  /** Close by, somebody hides a good part of the room, which need not be shaded then: he is drawn first. Behind a wall he is hidden himself and waits for it. */
  private sort(delta: number): void {
    const { home, viewer } = this.options;
    if (!viewer || (this.sinceSort += delta) < BEFORE_WALLS.every) return;
    this.sinceSort = 0;
    const from: Vec3 = [viewer.x, viewer.y, viewer.z];
    for (const { body: { mesh }, figure } of this.persons.values()) {
      const first = !home.opened && mesh.visible && [0, 5].some((j) => { const [x, y, z] = figure.rig.place(j), way: Vec3 = [x - from[0], y - from[1], z - from[2]]; return Math.hypot(...way) < BEFORE_WALLS.within && !home.plan.occluders.some((o) => entry(o, from, way) < 1); });
      mesh.renderOrder = first ? BEFORE_WALLS.order : 0;
    }
  }

  /** Whoever stands in the sun throws a shadow, which has the shadow map drawn again while he moves. */
  private sun(delta: number, moves: boolean): void {
    const { home, lighting } = this.options, { lightDirection } = lighting.sky, toward: Vec3 = this.turned.copy(lightDirection.value).toArray() as [number, number, number];
    this.sinceShadow += delta;
    // Whoever stands and talks only sways. That his shadow follows a little later nobody sees, and a weak device gets most of its frames back.
    const strong = this.options.home.features.screenSpace, walks = [...this.persons.values()].some((p) => p.presence > 0 && (p.walker.moving || p.busy));
    if (this.sinceShadow < (strong ? SHADOW_EVERY.strong : SHADOW_EVERY.weak) * (walks ? 1 : strong ? 2 : 5) - 0.004) return;
    let any = false;
    const able = home.features.ambientOcclusion !== null && toward[1] > 0.02 && lighting.sun.intensity > 0;
    for (const { body: { mesh }, figure, prop, presence, faded } of this.persons.values()) {
      const lit = able && mesh.visible && presence * faded > 0.5 && [0, 5, 39].some((j) => { const from = figure.rig.place(j); return !home.plan.occluders.some((o) => entry(o, from, toward) < 60); });
      mesh.castShadow = lit; mesh.layers.enable(MOVING_LAYER); if (prop) { prop.mesh.castShadow = lit; prop.mesh.layers.enable(MOVING_LAYER); }
      any = any || lit;
    }
    if ((any && moves) || any !== this.sunned) { this.sinceShadow = 0; lighting.moveShadow(); }
    this.sunned = any;
  }

  clear(view: { eye: Vec3; ahead: Vec3; fov: number } | null): void { this.cone = view && { eye: view.eye, ahead: view.ahead, cos: Math.cos(view.fov / 2) }; this.owed = 2; }
  private inCone([x, y, z]: Vec3): boolean { const { eye, ahead, cos } = this.cone!, d = [x - eye[0], y - eye[1], z - eye[2]] as const, l = Math.hypot(...d); return l < 0.8 || (d[0] * ahead[0] + d[1] * ahead[1] + d[2] * ahead[2]) / l > cos - 0.06; }

  /** Leads the way with whoever is nearest to the visitor. */
  async lead(to: Vec3): Promise<void> {
    const visitor = this.options.visitor(), [first] = [...this.persons.values()].sort((a, b) => (visitor ? Math.hypot(a.walker.at[0] - visitor[0], a.walker.at[2] - visitor[2]) - Math.hypot(b.walker.at[0] - visitor[0], b.walker.at[2] - visitor[2]) : 0));
    await first?.walkTo(to);
  }
  /** Seconds that a line takes to say; the words themselves are for the page to show. */
  async say(being: string, line: string): Promise<void> {
    const person = this.persons.get(being), seconds = Math.min(12, 0.6 + line.length * 0.055);
    if (!person) return;
    person.says = seconds;
    await new Promise((done) => { setTimeout(done, seconds * 1000); });
  }
  opened(_view: HomeView | null): void { this.owed = 2; }

  dispose(): void {
    if (this.closed) return;
    this.closed = true;
    for (const id of [...this.persons.keys()]) this.remove(id);
    for (const id of [...this.things.keys()]) this.clearAway(id);
    this.scope.dispose();
  }
}
