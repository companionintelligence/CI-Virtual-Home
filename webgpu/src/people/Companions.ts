import { Vector3, type PerspectiveCamera } from 'three/webgpu';
import { calm, type HomeSession } from '../app/HomeSession';
import type { FrameContext } from '../core/Engine';
import { ResourceScope } from '../core/ResourceScope';
import { viewTan } from '../navigation/pose';
import { OPEN_SKY } from '../rendering/tsl/zoneLighting';
import { floating } from '../rendering/tsl/steadyPicture';
import type { HomeView } from '../scene/OpenHome';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { PlanRoom } from '../scene/plan';
import { charactersOf } from './character';
import { dayIn, slotAt } from './Day';
import { EYE } from '../navigation/visitor';
import { before, Flight } from './Flight';
import { aimed, framed, LOOKED_AT, type Framed, type Room } from './framing';
import { Orb, OrbMaterials, RADIUS, unlit } from './Orb';
import type { OrbState } from './orbMotion';
import { wholeDay } from './lives';
import type { Bearing, Figure, Sculptor } from './shape';
import type { Place as OwnPlace } from './places';
import { fitting, hover, spotsOf, type Place, type Wish } from './Spots';
import type { Being, Doing, PeopleSystem, Slot } from './types';
import { storyChoice } from './storyChoices';
import { readingTime, type Ask, type CompanionWords, type Stop, type Words } from './words';

/** Something to press. */
export interface Act { id: string; label: string; /** What most will want next. */ first?: true }
/** What the page and the headset show of a conversation. */
export interface Talk {
  name: string; whose: string; hue: number;
  /** What it is said about: a place on the way. */ title: string | null; says: string;
  /** Where on its round it is, in words. */ step: string | null;
  asks: readonly Act[]; ways: readonly Act[];
  /** What has to be said with it, in small print. */ small: readonly string[];
  /** Fixed, published prompt only, independent of the visitor's replies. */
  guide?: { name: string; place: string; question: string; role: string };
  /** Where more about it can be read. */ link?: { href: string; label: string };
}
/** What stands over a companion's light in the picture. `greeting` while it says who it is. */
export interface Tag { id: string; name: string; doing: string; at: Vector3; greeting: string | null; /** Pixels do not matter to it: how large its light is, in metres. */ size: number }
/** What companions keep when their home is built again, with another picture quality say: whom they know, what they wear, and the conversation. */
export interface Memory {
  each: ReadonlyMap<string, Pick<Companion, 'greeted' | 'known' | 'shaped' | 'away' | 'heard'>>; greeted: number;
  choice?: 0 | 1;
  meeting: Pick<Meeting, 'phase' | 'says' | 'title' | 'stops' | 'index' | 'story'> & { id: string } | null;
}

export interface CompanionsOptions {
  /** Where one can be in this home, see `placesIn`. */ places: readonly OwnPlace[];
  session: HomeSession; camera: PerspectiveCamera; words: Words;
  /** The person a tour is telling about, and where; null while no tour runs. */ told(): { person: string | null; at: Vec3 | null } | null;
  /** The part of the picture that nothing lies over: its middle, from -1 to 1 to the right and up. */ free(): { x: number; y: number };
  sculptor?: Sculptor | null;
  /** Do not time out a guide while its visitor reviews a model request. */ reviewing?(): boolean;
  /** The feet of everybody who is here with a body: a light hangs beside them and not in them. */ bodies?(): Iterable<Readonly<Vec3>>;
  /** From before the home was built again. */ memory?: Memory | null;
}

/** Metres within which a companion notices somebody, and how long it looks at them. */
const NOTICES = 3, LOOKS = 4.5;
/** Seconds between two companions who say hello, so that a visitor is not greeted by a choir. */
const PAUSE = 14;
/** Metres from the middle of somebody's body to a light that hangs beside them. */
const BESIDE = 0.62;
/** Metres in front of the visitor at which it hangs to talk, nearer than which it never comes, and beyond which it comes after them. */
const TALKS = 1.45, SHY = 1, LEFT = 2.7;
/** Metres from which a companion is drawn in a home one stands in, and seconds without a word after which a conversation is over. */
const SIGHT = 16, SILENCE = 45;
/** Metres a second at which it comes when it is called. */
const CALLED = 1.7;
/** Seconds between two strolls of one companion, at least and at most, and metres it goes at most. */
const STROLLS = [22, 55] as const, NEARBY = 9;
/** Seconds after which nothing is worth moving for when the visitor does nothing. */
const RESTS = 9;
/** Metres in front of something at which a visitor stops who was led to it. */
const SHOWN_FROM = 1.7;
/** Metres of a way that are a walk nobody asked for: around the house to its garden, say. */
const TOO_LONG = 26;
/** Metres a visitor keeps from a figure that shows something. */
const APART = 1.35;
/** Metres behind a figure at which a visitor follows it, metres at which it waits for them and goes on again, and seconds between two looks at where it is by now. */
const TRAILS = 1.7, WAITS = 4.2, GOES_ON = 2.8, LOOKS_AGAIN = 0.35;
/** Seconds after which a figure that finds no way past somebody goes out, and comes up where it was going: it is light after all. */
const STUCK = 5, ASKS = 0.9;
/** Metres before the eyes that have to be free where one comes to talk, and metres from which a visitor hears what is told somewhere. */
const OPEN = 1.25, HEARS = 3.4, COMES = 4;
/** Places that are looked at for one stop at most, and how much each further down the list of wishes counts less. */
const CHOICE = 12, LESS = 0.06;
/** Where a stop is told in a home that has nothing it asks for. */
const ANYWHERE: Wish = { uses: ['living', 'kitchen', 'dining', 'work', 'hall', 'other'], things: ['desk', 'table', 'counter', 'shelf', 'window', 'plants'] };
/** Radius of a light in a home seen from outside as a model, and what it is worn as by a figure, in metres. */
const MODEL = 0.13, WORN = 0.024;
/** Seconds a light takes to become a figure. */
const BECOMES = 0.9;
const rad = Math.PI / 180, UP = new Vector3(0, 1, 0);

interface Companion {
  being: Being; words: CompanionWords; orb: Orb; hue: number; day: Slot[];
  /** Where it is by its day, where it has strolled to, and by which hour that was looked up. */ spot: Place | null; stroll: Place | null; by: Slot | null;
  flight: Flight | null; next: number; greeted: boolean; /** The visitor has talked with it. */ known: boolean; /** Seconds it goes on looking at the visitor, or saying something. */ looks: number; speaks: number; greeting: string | null;
  /** How often it has shown something. */ heard: number;
  /** It was sent away, and stays by the Core until it is called. */ away: boolean; /** Where its light is to be once it has faded out somewhere else. */ elsewhere: Vec3 | null;
  room: number; blend: number; figure: Figure | null; shaped: boolean; presence: number; feet: Vec3; turn: number; /** Where its body is to stand. */ stand: Vec3 | null; /** It waits for whom it leads. */ halts: boolean; /** Seconds that it has not come on, and whether it has asked to be let by. */ stuck: number; asked: boolean;
}
type Phase = 'talk' | 'leads' | 'there';
interface Meeting { story?: 'choose' | 'result'; who: Companion; phase: Phase; says: string; title: string | null; stops: Stop[]; index: number; /** Where it leads to, and where the visitor stops. */ goal: { /** What the visitor looks at there. */ at: Vec3; feet: Vec3; place: Place | null } | null; silent: number; waited: number; ready: boolean; /** The visitor goes along by themselves. */ along: boolean; /** Seconds until a visitor who follows a figure looks again where it is. */ again: number; /** They were set off after a figure. */ taken: boolean; /** What it says once it is here. */ then: string | null; resolve: (() => void) | null }

/** The companions of a home: where each is at this hour, whom they greet, what they say, and where they lead. */
export class Companions implements PeopleSystem {
  private readonly scope = new ResourceScope();
  private readonly materials: OrbMaterials;
  private readonly all: Companion[];
  private readonly spots: readonly Place[];
  private readonly core: Place | null;
  private readonly listeners = new Set<() => void>();
  private readonly space;
  private readonly rooms: readonly PlanRoom[];
  private meeting: Meeting | null = null;
  /** One fictional choice per visit. Kept through a quality change, never written to storage. */
  private choice?: 0 | 1;
  /** Whose light hangs by a story of a tour, and by which. */
  private toured: { who: Companion; key: string } | null = null;
  private view: HomeView | null = null;
  private cone: { eye: Vec3; ahead: Vec3; fov: number } | null = null;
  private hour = -1;
  private greeted = 0;
  private clock = 0;
  private moves = false;
  private lit = false;
  private last = new Vector3();
  private readonly spare = new Vector3();
  /** From where each place is seen, once it has been worked out. */
  private readonly views = new Map<Place, Framed | null>();
  private seed = 7;

  constructor(private readonly options: CompanionsOptions) {
    const { session, words } = options, home = session.home!, site = session.nav.site!, { plan } = home;
    this.space = site.space;
    this.rooms = plan.rooms;
    this.materials = this.scope.own(new OrbMaterials(home.materials.zones, session.features.ambientOcclusion !== null));
    this.spots = spotsOf(plan, options.places);
    this.core = this.spots.find((s) => s.thing === 'core') ?? null;
    const characters = charactersOf(words.companions.map((c) => c.name)), planned = words.companions.map((c, i) => ({ hours: wholeDay(c.day ?? [], words.kind, i, this.roomOf(c), (room) => this.roomOf({ room })) })), slots = dayIn(this.spots, planned);
    this.all = words.companions.map((w, i): Companion => {
      const orb = this.scope.own(new Orb(characters[i]!, this.materials));
      home.group.add(orb.group);
      home.probes.excluded.add(orb.group);
      this.scope.defer(() => { home.probes.excluded.delete(orb.group); });
      return { being: { id: w.name.toLowerCase(), role: 'companion', body: w.body ?? 'orb', day: slots[i]! }, words: w, orb, hue: characters[i]!.hue, day: slots[i]!, spot: null, stroll: null, by: null, flight: null, next: STROLLS[0] + i * 9, greeted: false, known: false, looks: 0, speaks: 0, greeting: null, away: false, heard: 0, elsewhere: null, room: OPEN_SKY, blend: 1, figure: null, shaped: false, presence: 0, stand: null, halts: false, stuck: 0, asked: false, ...options.memory?.each.get(w.name.toLowerCase()), feet: [0, 0, 0], turn: 0 };
    });
    const update = (context: FrameContext): boolean => this.update(context), living = (): boolean => this.moves;
    this.scope.defer(() => {
      for (const c of this.all) if (c.figure) home.probes.excluded.delete(c.figure.group);
    });
    session.animators.add(update);
    session.living.add(living);
    this.scope.defer(() => { session.animators.delete(update); session.living.delete(living); unlit(home.materials.zones); for (const f of floating) f.value.set(0, 0, 0, 0); session.wake(); });
    this.scope.defer(session.onView((v) => this.opened(v.mode === 'whole' ? null : v)));
    this.opened(session.view.mode === 'whole' ? null : session.view);
    // They are where they are when somebody comes, not on their way there.
    this.settle(true);
    if (options.memory) this.recall(options.memory);
  }

  /** What is to be kept when the home is built again. */
  get memory(): Memory {
    const { meeting } = this;
    return { choice: this.choice, each: new Map(this.all.map(({ being, greeted, known, shaped, away, heard }) => [being.id, { greeted, known, shaped, away, heard }])), greeted: this.greeted, meeting: meeting && { id: meeting.who.being.id, phase: meeting.phase, says: meeting.says, title: meeting.title, stops: meeting.stops, index: meeting.index, story: meeting.story } };
  }
  /** Goes on where it was before the home was built again: in the middle of a sentence, and in the shape it had. */
  private recall({ meeting, greeted, choice }: Memory): void {
    this.choice = choice;
    this.greeted = greeted > 0 ? 1e-3 : 0;
    for (const c of this.all) if (c.shaped) this.lend(c);
    const who = meeting && this.all.find((c) => c.being.id === meeting.id);
    if (!meeting || !who) return;
    const now = this.meeting = { ...blank(who), ...meeting, who };
    if (meeting.phase === 'talk') { this.put(who, this.before(who).toArray()); return; }
    // Where it led to, or was on its way to, it is at once.
    const stop = now.stops[now.index], found = stop && this.where(who, stop);
    if (!found) { now.phase = 'talk'; now.stops = []; now.title = null; this.put(who, this.before(who).toArray()); return; }
    now.goal = this.goalOf(who, found);
    this.put(who, hover(found.place));
    who.stand = [...found.place.at];
    if (meeting.phase === 'leads') this.follow(now); else { who.speaks = 0; this.watch(now); }
  }

  /** Something about a conversation or the companions has changed. */
  onChange(listener: () => void): () => void { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; }
  private tell(): void { for (const listener of [...this.listeners]) listener(); }

  /** Whom one is talking to, and what there is to say and to press. */
  get talk(): Talk | null {
    const { meeting, options: { words, session } } = this;
    if (!meeting) return null;
    const { who, phase, says, title, stops, index } = meeting, { name, person } = who.words, more = index + 1 < stops.length, many = stops.length > 1;
    const decision = phase === 'talk' && storyChoice(words.place);
    const entry: Act[] = decision ? [{ id: 'companion:story', label: this.choice === undefined ? 'Choose an ending' : 'Your ending', first: true }] : [];
    const base = {
      name, whose: words.kind === 'home' ? `${person.name}’s companion` : `The companion of ${person.name}`, hue: who.hue, title, says,
      small: [decision && !session.immersive ? 'Written beforehand. Using your model requires a separate request.' : words.scripted, ...(words.kind === 'home' && words.label ? [words.label] : [])],
    };
    if (decision && meeting.story) {
      const choosing = meeting.story === 'choose';
      return {
        ...base, step: null,
        asks: choosing ? decision.options.map(([label], i) => ({ id: `companion:pick-${i}`, label })) : [
          { id: 'companion:ending', label: `Follow ${this.all[0].words.name} to the original ending`, first: true },
          { id: 'companion:replay', label: 'Try another ending' },
          { id: 'companion:ask-decides', label: words.asks.decides },
        ],
        ways: [
          ...(choosing ? [{ id: 'companion:hint', label: says === decision.hint ? 'Repeat the question' : 'Give me a hint' }] : []),
          { id: 'companion:chat', label: 'Back to questions' },
        ],
      };
    }
    const going: Act[] = phase === 'leads' ? [...(meeting.along && !session.immersive ? [] : [{ id: 'companion:along', label: 'Take me there', first: true as const }]), { id: 'companion:stop', label: 'Stop here' }] : phase === 'there' ? [...(more ? [{ id: 'companion:next', label: 'Go on', first: true as const }] : []), { id: 'companion:talk', label: more ? 'Stop here' : 'Ask something' }] : [];
    return {
      ...(decision && { guide: { name, place: words.place, role: base.whose, question: decision.question } }),
      ...base, step: many && phase !== 'talk' ? `${index + 1} of ${stops.length}` : null,
      asks: phase === 'talk' ? [...entry, ...(['do', 'hears', 'never', 'decides', 'show'] as const).map((id) => ({ id: `companion:ask-${id}`, label: words.asks[id] }))] : going,
      ways: phase === 'talk' ? [{ id: 'companion:round', label: 'Show me around' }, ...(who.figure ? [{ id: 'companion:shape', label: who.shaped ? 'Show as a light' : 'Show avatar' }] : []), ...this.all.filter((c) => c !== who).slice(0, 2).map((c) => ({ id: `companion:meet-${c.being.id}`, label: `Call ${c.words.name}` })), { id: 'companion:away', label: 'That is all' }] : [],
    };
  }

  /** Those a visitor has before them, for the names over them. */
  tags(): Tag[] {
    const { session } = this.options;
    if (this.view || this.options.told() || !this.within) return [];
    return this.all.filter((c) => c.orb.visible > 0.5 && c.orb.group.visible && c.orb.group.position.distanceTo(session.nav.viewer) < 7 && this.sees(c.orb.group.position)).map((c) => ({ id: c.being.id, name: c.words.name, doing: this.doing(c), at: c.orb.group.position, greeting: c.greeting, size: c.orb.group.scale.x }));
  }
  private doing(c: Companion): string { const spot = c.stroll ?? c.spot; return c.flight || !spot ? 'on the move' : c.words.doing[spot.thing]; }
  /** What a newcomer is told of them. */
  get invitation(): Words['invite'] { return this.options.words.invite; }
  /** Who is there, for a list: each with where it is and what it does. */
  get present(): { id: string; name: string; whose: string; doing: string; room: string | null; hue: number }[] {
    return this.all.map((c) => ({ id: c.being.id, hue: c.hue, name: c.words.name, whose: c.words.person.name, doing: this.doing(c), room: (c.stroll ?? c.spot)?.room ?? null }));
  }
  /** Where a companion's light is. */
  whereabouts(id: string): Vector3 | null { const orb = this.all.find((c) => c.being.id === id)?.orb; return orb ? orb.group.visible ? orb.group.position : orb.at : null; }

  // ---- talking ----

  /** Begins to talk to one of them, or with null to the one that is closest. It comes to the visitor. */
  meet(id: string | null = null): boolean {
    const { viewer } = this.options.session.nav, known = this.meeting?.who, who = this.all.find((c) => c.being.id === id) ?? known ?? [...this.all].sort((a, b) => a.orb.at.distanceToSquared(viewer) - b.orb.at.distanceToSquared(viewer))[0];
    if (!who || !this.within) return false;
    if (known && known !== who) this.part();
    const called = who.away || who.known, { words } = this.options;
    who.away = false;
    who.greeting = null;
    // Whoever sits has to get up first.
    if (who.presence > 0) who.stuck = -STUCK;
    this.meeting = blank(who);
    // That it is software is said once, and stands under every card.
    const says = called ? who.words.back : `${who.words.greeting} ${words.self}`, far = who.shaped && !calm() && who.presence > 0.5 && Math.hypot(who.feet[0] - viewer.x, who.feet[2] - viewer.z) > COMES;
    // On foot from another room it is not here yet.
    if (far) this.meeting.then = says;
    this.speak(far ? words.coming : says);
    who.greeted = who.known = true;
    who.orb.motion.poke(calm());
    // Its card goes up first: it comes to where that leaves the picture free.
    this.tell();
    this.come(who);
    this.lend(who);
    return true;
  }
  // Serialize guide loans. A fast switch must not let two pending loads
  // compete for the last slot or install a late figure for a closed card.
  private lending = Promise.resolve();
  private lend(who: Companion): void {
    const { sculptor, session } = this.options;
    if (!sculptor || who.figure) return;
    const wanted = () => !this.scope.disposed && (this.meeting?.who === who || who.shaped);
    this.lending = this.lending.then(async () => {
      if (!wanted() || who.figure) return;
      if (this.meeting?.who === who) {
        // Keep residents in place. Prefer a guide that is already a light.
        const other = this.all.find((c) => !c.shaped && c.figure?.atCapacity)
          ?? this.all.find((c) => c.figure?.atCapacity);
        if (other?.figure) {
          session.home!.probes.excluded.delete(other.figure.group);
          this.scope.release(other.figure);
          other.figure = null;
          other.shaped = false;
          other.presence = 0;
          other.stand = null;
          other.halts = false;
        }
      }
      const figure = await sculptor(who.being);
      if (!figure) return;
      if (!wanted()) { figure.dispose(); return; }
      who.figure = this.scope.own(figure);
      figure.group.visible = false;
      session.home!.group.add(figure.group);
      session.home!.probes.excluded.add(figure.group);
      this.tell();
    }).catch(() => { who.shaped = false; });
  }

  /** A guide can offer either ending. The person who witnessed the original
   * takes over for the walk, so the first-person account stays in character. */
  private story(meeting: Meeting, action: string): void {
    const words = this.options.words, decision = storyChoice(words.place);
    if (!decision || meeting.phase !== 'talk') return;
    if (action === 'chat' && meeting.story) {
      meeting.story = undefined;
      meeting.title = null;
      this.speak(meeting.who.words.back);
    } else if (action === 'hint' && meeting.story === 'choose') {
      const repeat = meeting.says === decision.hint;
      meeting.title = repeat ? 'What would you do?' : 'A hint';
      this.speak(repeat ? decision.question : decision.hint);
    } else if (action === 'ending' && meeting.story === 'result') {
      const teller = this.all[0], original = teller.words.show[0];
      if (meeting.who !== teller && !this.meet(teller.being.id)) return;
      const telling = this.meeting!;
      telling.story = undefined;
      telling.then = null;
      this.set(telling, [original], words.shows);
      // A visitor can also hear it where they are if the path is blocked.
      if (telling.phase === 'talk') {
        telling.title = original.title;
        this.speak(original.line);
      }
    } else {
      if (action === 'pick-0' || action === 'pick-1') {
        if (meeting.story !== 'choose') return;
        this.choice = action === 'pick-0' ? 0 : 1;
      } else if (action !== 'story' && !(action === 'replay' && meeting.story === 'result')) return;
      const ending = this.choice !== undefined && action !== 'replay' ? decision.options[this.choice] : null;
      meeting.story = ending ? 'result' : 'choose';
      meeting.title = ending ? `Your ending · ${ending[0]}` : 'What would you do?';
      this.speak(ending ? ending[1] : decision.question);
    }
    this.tell();
  }

  /** Something was pressed, on the page or in a headset. */
  press(id: string): void {
    if (this.meeting) this.meeting.then = null;
    const { meeting } = this, what = id.replace(/^companion:/, '');
    if (what.startsWith('meet-')) { this.meet(what.slice(5)); return; }
    if (!meeting) return;
    const { who } = meeting, { words } = this.options;
    meeting.silent = 0;
    if (['story', 'hint', 'pick-0', 'pick-1', 'ending', 'replay', 'chat'].includes(what)) { this.story(meeting, what); return; }
    if (meeting.story) { meeting.story = undefined; meeting.title = null; }
    if (what === 'ask-show') this.set(meeting, [who.words.show[who.heard++ % who.words.show.length]!], words.shows);
    else if (what === 'round') this.set(meeting, who.words.round.stops, who.words.round.start);
    else if (what.startsWith('ask-')) { this.think(); this.speak(who.words.answers[what.slice(4) as Exclude<Ask, 'show'>].join(' ')); }
    else if (what === 'next') { meeting.index++; this.depart(meeting, words.next); }
    else if (what === 'along') this.follow(meeting, true);
    else if (what === 'stop' || what === 'talk') { meeting.phase = 'talk'; meeting.stops = []; meeting.title = null; meeting.goal = null; meeting.resolve?.(); this.speak(what === 'stop' ? words.waits : words.about); this.come(who); }
    else if (what === 'shape') { who.shaped = !who.shaped; this.speak(who.shaped ? words.shape.figure : words.shape.light); this.come(who, true); }
    else if (what === 'away') this.dismiss();
    this.tell();
  }

  /** Ends the conversation; the companion goes back to what it did. */
  part(): void {
    const { meeting } = this;
    if (!meeting) return;
    this.meeting = null;
    this.options.session.nav.regard(null);
    meeting.resolve?.();
    meeting.who.speaks = 0;
    this.go(meeting.who, meeting.who.spot);
    this.tell();
  }
  /** Sends it away: it says so, and stays by the Core until it is called. */
  private dismiss(): void {
    const { who } = this.meeting!;
    who.shaped = false;
    this.part();
    who.away = true;
    who.greeting = who.words.leaves;
    who.looks = who.speaks = readingTime(who.words.leaves);
    this.go(who, this.core ?? who.spot);
  }

  say(being: string, line: string): Promise<void> {
    const c = this.all.find((a) => a.being.id === being);
    if (!c) return Promise.resolve();
    c.greeting = line;
    c.looks = c.speaks = readingTime(line);
    this.tell();
    return new Promise((done) => { window.setTimeout(done, c.speaks * 1000); });
  }
  /** Leads to a place on the floor. Resolves when it is there, or when something else came first. */
  lead(to: Vec3): Promise<void> {
    if (!this.meeting && !this.meet()) return Promise.resolve();
    const meeting = this.meeting!;
    return new Promise((done) => { meeting.resolve = () => { meeting.resolve = null; done(); }; this.toward(meeting, null, [to[0], to[1] + 1.2, to[2]], '', to); });
  }
  clear(view: { eye: Vec3; ahead: Vec3; fov: number } | null): void { this.cone = view; }
  /** A scene is played: none of them is to be seen until it is over. */
  offstage = false;
  /** Whether a light would be in a picture that is to be kept clear. */
  private hinders({ x, y, z }: Vector3): boolean {
    const { cone } = this;
    if (!cone) return false;
    const { eye, ahead, fov } = cone, way = this.spare.set(x - eye[0], y - eye[1], z - eye[2]), far = way.length() * Math.hypot(...ahead);
    return far > 0 && (way.x * ahead[0] + way.y * ahead[1] + way.z * ahead[2]) / far > Math.cos(fov * rad / 2);
  }
  /** Whether nothing stands between the visitor and a place. */
  private sees(at: Vector3): boolean {
    const { viewer } = this.options.session.nav, way = this.spare.copy(at).sub(viewer), far = way.length();
    if (far < 0.4) return true;
    way.divideScalar(far);
    return (this.space.raycast([viewer.x, viewer.y, viewer.z], [way.x, way.y, way.z], far)?.distance ?? Infinity) > far - 0.35;
  }
  opened(view: HomeView | null): void {
    this.view = view;
    if (view) this.part();
    this.settle(true);
  }

  private speak(text: string): void { const { meeting } = this; if (!meeting) return; meeting.says = text; meeting.silent = 0; meeting.who.speaks = readingTime(text); }
  /** A moment in which it looks for the words. */
  private think(): void { this.meeting!.who.next = 0.5; }

  // ---- showing the way ----

  private set(meeting: Meeting, stops: readonly Stop[], first: string | null): void { meeting.stops = [...stops]; meeting.index = 0; this.depart(meeting, first); }
  private depart(meeting: Meeting, first: string | null = null): void {
    const stop = meeting.stops[meeting.index];
    // Asked to go on after the last place: that was all.
    if (!stop) { meeting.phase = 'talk'; meeting.title = null; this.tell(); return; }
    const found = this.where(meeting.who, stop);
    meeting.title = stop.title;
    if (found ? this.toward(meeting, found, null, first ?? '') : stop.core && this.core && this.toward(meeting, null, hover(this.core), first ?? '')) return;
    // A place that this home has moved out of reach is passed by.
    if (meeting.index + 1 < meeting.stops.length) { meeting.index++; this.depart(meeting, first); return; }
    meeting.phase = 'talk'; meeting.stops = []; meeting.title = null;
    this.speak(this.options.words.lost);
  }
  /** Where a stop is told: of the places that would do, one that both can walk to and that is seen well from somewhere. */
  private where(who: Companion, { core, uses = [], things = [] }: Stop): Framed | null {
    const own = this.roomOf(who.words), taken = new Set(this.all.filter((o) => o !== who).map((o) => (o.stroll ?? o.spot)?.id)), last = this.meeting?.goal?.place, from = this.under(who.orb.at), feet = this.under(this.options.session.nav.viewer), wish = { uses, things };
    const list = core ? this.spots.filter((s) => s.thing === 'core') : [...new Set([...fitting(this.spots, own === null ? wish : { room: own, ...wish }), ...fitting(this.spots, ANYWHERE)])].filter((s) => s.kind === 'stand' && s.thing !== 'core' && s !== last && !taken.has(s.id) && (own !== s.room || things.length === 0 || things.includes(s.thing) || ANYWHERE.things!.includes(s.thing)));
    let best: Framed | null = null, most = 0;
    for (const [i, place] of list.slice(0, CHOICE).entries()) {
      if (best && most > 1 - i * LESS) break;
      const seen = this.seenFrom(place), worth = (seen?.worth ?? 0) - i * LESS;
      if (seen && (worth > most || !best) && from && feet && this.space.path(from, place.approach) && this.space.path(feet, seen.feet)) { best = seen; most = worth; }
    }
    return best;
  }
  private seenFrom(place: Place): Framed | null {
    let seen = this.views.get(place);
    if (seen === undefined) this.views.set(place, seen = framed(place, this.space, (at) => this.zoneAt(new Vector3(...at)) === place.zone));
    return seen;
  }
  /** Works out one more view while people talk, so that nobody waits for it when they set off. */
  private warm(): void { const next = this.spots.find((s) => s.kind === 'stand' && !this.views.has(s)); if (next) this.seenFrom(next); }
  private goalOf(who: Companion, { place, feet }: Framed): NonNullable<Meeting['goal']> { const [x, , z] = place.at; return { at: who.shaped ? [x, place.approach[1] + LOOKED_AT, z] : hover(place), feet, place }; }

  /** Sets off: to a place that was found for a stop, or else to a thing, or a point on the floor. */
  private toward(meeting: Meeting, found: Framed | null, thing: Vec3 | null, says: string, floor: Vec3 | null = null): boolean {
    const { session } = this.options, { nav } = session, { who } = meeting, from = this.under(who.orb.at);
    if (!from) return false;
    let way: Vec3[], end: Vec3, at: Vec3, goal: NonNullable<Meeting['goal']>;
    if (found) {
      const past = this.space.path(from, found.place.approach);
      if (!past?.length) return false;
      end = [...found.place.at]; at = hover(found.place); goal = this.goalOf(who, found);
      way = this.walks(who) || Math.hypot(end[0] - past.at(-1)![0], end[2] - past.at(-1)![2]) < 0.02 ? past : [...past, end];
    } else {
      const [x, y, z] = thing!, led = this.walks(who), below = this.space.floorBelow(x, z, y) ?? y - 1, inside = this.zoneAt(new Vector3(x, y, z)), here = (p: Readonly<Vec3>): boolean => this.zoneAt(new Vector3(p[0], p[1] + 1.2, p[2])) === inside, near = floor ?? this.reach([x, y, z], below, from, here), past = near ? this.space.path(from, near) : null;
      if (!near || !past || past.length === 0) return false;
      // First where the visitor sees it from, in its room, and then where a figure hides it least.
      const route = past.length > 1 ? past : [from, near], feet = before(route, [x, y, z], SHOWN_FROM, here) ?? before(route, [x, y, z], SHOWN_FROM * 0.65, here) ?? before(route, [x, y, z], SHOWN_FROM) ?? near;
      end = (led && this.beside([x, y, z], below, from, feet, here)) || near; way = end === near ? past : this.space.path(from, end) ?? past;
      // It hangs beside the thing and a little over it, on the side one comes from, never in it.
      const dx = end[0] - x, dz = end[2] - z, off = Math.hypot(dx, dz) || 1;
      at = [x + dx / off * Math.min(0.28, off), Math.min(end[1] + 1.75, Math.max(end[1] + 0.9, y + 0.32)), z + dz / off * Math.min(0.28, off)]; goal = { at: [x, y, z], feet, place: null };
    }
    meeting.phase = 'leads';
    meeting.goal = goal;
    meeting.ready = false;
    meeting.waited = 0;
    if (says) this.speak(says); else meeting.says = '';
    const skips = long(way) > TOO_LONG;
    if (calm() || skips) { who.flight = null; who.elsewhere = at; who.stand = end; } else this.fly(who, way, at);
    if (skips && !calm() && !session.immersive && nav.mode === 'walk') { this.carry(meeting); return true; }
    // On a screen the visitor goes along, until they steer or look for something themselves.
    this.follow(meeting);
    return true;
  }
  /** What the picture has room for beside the card. */
  private get room(): Room { const { camera, free, session } = this.options; return { ...(session.immersive ? { x: 0, y: 0 } : free()), tan: 1 / (camera.projectionMatrix.elements[5] || 1), aspect: camera.aspect }; }
  /** Where to look to have a point in the free part of the picture. */
  private aim(at: Vec3, from: Readonly<Vec3>): Vec3 { return aimed([from[0], from[1] + EYE, from[2]], at, this.room); }
  /** Keeps the visitor's eyes on whom they talk to, wherever nothing stands between them. Whoever looks elsewhere is left to it. */
  private watch(meeting: Meeting): void {
    const { nav } = this.options.session, { who } = meeting;
    if (this.options.session.immersive || calm()) return;
    nav.regard(() => {
      if (this.meeting !== meeting || who.orb.visible < 0.3) return null;
      const body = who.presence > 0.5, at: Vec3 = body ? [who.feet[0], who.feet[1] + LOOKED_AT, who.feet[2]] : who.orb.at.toArray(), { x, y, z } = nav.viewer;
      return Math.hypot(at[0] - x, at[2] - z) > 0.5 && (this.sees(new Vector3(...at)) || (body && this.sees(new Vector3(at[0], at[1] + 0.35, at[2])))) ? aimed([x, y, z], at, this.room) : null;
    });
  }
  /** The floor by a thing, on its own side of a wall where there is some. */
  private reach([x, , z]: Vec3, floor: number, from: Vec3, fits: (p: Readonly<Vec3>) => boolean): Vec3 | null {
    const { grid } = this.space, plain = grid.nearest([x, floor, z], 2.4, from);
    if (!plain || fits(plain)) return plain;
    for (const away of [0.5, 0.9, 1.4, 2]) for (let i = 0; i < 12; i++) { const at = grid.nearest([x + Math.sin(i * Math.PI / 6) * away, floor, z + Math.cos(i * Math.PI / 6) * away], 0.4, from); if (at && fits(at)) return at; }
    return plain;
  }
  /** Where a figure stands that shows a thing: of the places around it, the one that hides least of it from the visitor, and that leaves them room. */
  private beside(thing: Vec3, floor: number, from: Vec3, eye: Vec3, fits: (p: Readonly<Vec3>) => boolean): Vec3 | null {
    const toward = Math.atan2(eye[0] - thing[0], eye[2] - thing[2]);
    let best: Vec3 | null = null, most = 0;
    for (let i = 1; i < 16; i++) for (const away of [1.05, 1.5]) {
      const a = toward + i * Math.PI / 8, at = this.space.grid.nearest([thing[0] + Math.sin(a) * away, floor, thing[2] + Math.cos(a) * away], 0.4, from);
      if (!at || !fits(at) || Math.hypot(at[0] - thing[0], at[2] - thing[2]) < 0.6) continue;
      const x = at[0] - eye[0], z = at[2] - eye[2], far = Math.hypot(x, z), off = Math.abs(Math.atan2(Math.sin(toward) * z - Math.cos(toward) * x, -Math.sin(toward) * x - Math.cos(toward) * z));
      // Within a third of the picture to the side it is seen together with the thing.
      const fit = Math.min(off, 0.5) - Math.max(0, off - 0.6) - Math.max(0, APART - far);
      if (fit > most) { most = fit; best = at; }
    }
    return best;
  }
  /** The visitor walks behind a figure, a few steps at a time, until they steer. */
  private trail(meeting: Meeting, dt: number): void {
    const { who, goal } = meeting, { nav } = this.options.session;
    // Whoever steers goes their own way, and may ask to be taken along again.
    if (meeting.taken && !nav.led) { meeting.along = meeting.taken = false; this.tell(); return; }
    meeting.again -= dt;
    if (!goal || meeting.again > 0 || !this.walks(who) || nav.mode !== 'walk' || calm()) return;
    meeting.again = LOOKS_AGAIN;
    const { flight } = who;
    // Not before it has made room, unless it waits already.
    if (flight && ((flight.come < TRAILS && !who.halts) || this.near(who.feet, TRAILS * 0.75))) return;
    const to = flight ? flight.trail(TRAILS) : goal.feet;
    if (!this.near(to, 0.25)) meeting.taken = nav.walkTo(to, flight ? null : this.aim(goal.at, goal.feet));
  }
  /** Carries the visitor to where the thing is seen from, without a walk. */
  private carry(meeting: Meeting): void {
    const { goal } = meeting, { session } = this.options, { nav } = session;
    if (!goal) return;
    meeting.along = true;
    void nav.flyTo([goal.feet[0], goal.feet[1] + EYE, goal.feet[2]], session.immersive ? goal.at : this.aim(goal.at, goal.feet)).then((there) => { if (there && !session.immersive) { nav.setMode('walk'); this.watch(meeting); } });
  }
  /** Takes the visitor along; in a headset only when they have asked for it, and then without a way that would make them dizzy. */
  private follow(meeting: Meeting, asked = false): void {
    const { goal } = meeting, { session } = this.options, { nav } = session;
    if (!goal) return;
    if (session.immersive || nav.mode !== 'walk') { if (asked) this.carry(meeting); meeting.along = false; return; }
    if (calm()) { const [x, y, z] = goal.feet, at = this.aim(goal.at, goal.feet); nav.stand({ feet: [x, y, z], yaw: Math.atan2(x - at[0], z - at[2]), pitch: Math.atan2(at[1] - y - EYE, 3) }); meeting.along = true; return; }
    this.watch(meeting);
    // A figure is not walked into: one follows when it has gone a few steps.
    if (this.walks(meeting.who)) { meeting.along = true; meeting.taken = false; meeting.again = 0; return; }
    meeting.along = nav.walkTo(goal.feet, this.aim(goal.at, goal.feet)) || this.near(goal.feet, 0.6);
  }
  /** How far the visitor is behind the light that leads them; 0 when they are ahead of it, and when they stand where they are led to: one may see a thing from farther off than the light is that still flies to it. */
  private behind({ goal }: Meeting, [x, , z]: Vec3): number | null { const { nav: { viewer: v }, immersive } = this.options.session; return goal && (immersive || this.near(goal.feet, 0.6) || Math.hypot(v.x - goal.at[0], v.z - goal.at[2]) < Math.hypot(x - goal.at[0], z - goal.at[2]) ? 0 : Math.hypot(v.x - x, v.z - z)); }
  private near([x, , z]: Vec3, metres: number): boolean { const { viewer } = this.options.session.nav; return Math.hypot(viewer.x - x, viewer.z - z) < metres; }

  /** It has come to where it led. */
  private arrive(meeting: Meeting): void {
    const stop = meeting.stops[meeting.index], last = meeting.index + 1 >= meeting.stops.length;
    meeting.phase = 'there';
    meeting.who.orb.motion.poke(calm());
    if (stop) this.speak(last && meeting.stops.length > 1 ? `${stop.line}\n${meeting.who.words.round.end}` : stop.line);
    meeting.resolve?.();
    this.tell();
  }

  // ---- being somewhere ----

  private roomOf({ room, level }: Pick<CompanionWords, 'room' | 'level'>): string | null {
    if (room === null) return null;
    const plain = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), all = this.options.session.place!.plan.rooms.filter((r) => plain(r.name) === plain(room)), storey = Number(level?.replace(/\D/g, ''));
    return (all.find((r) => r.level === storey) ?? all[0])?.id ?? null;
  }
  /** The visitor stands in the home, at its size. */
  private get within(): boolean { const { session } = this.options, { nav } = session; return !this.view && nav.indoorness > 0.2 && (nav.mode === 'walk' || nav.mode === 'guided' || (session.immersive && nav.site?.footing([nav.viewer.x, nav.viewer.y, nav.viewer.z]) != null)); }
  private under(at: Vector3): Vec3 | null {
    const y = this.space.floorBelow(at.x, at.z, at.y);
    if (y === null) return null;
    // Never on the other side of a wall or a window.
    const zone = this.zoneAt(at), here = (p: Readonly<Vec3>): boolean => this.zoneAt(this.spare.set(p[0], p[1] + 1.2, p[2])) === zone, near = this.space.grid.nearest([at.x, y, at.z], 1.5);
    return near && !here(near) ? this.reach([at.x, at.y, at.z], y, near, here) : near;
  }

  /** Looks up where everybody is at this hour. `atOnce`: nobody sees them go there. */
  private settle(atOnce = false): void {
    const { hour } = this.options.session;
    this.hour = hour;
    for (const c of this.all) {
      const slot = slotAt(c.day, hour);
      if (slot === c.by && !atOnce) continue;
      c.by = slot;
      c.spot = this.spots.find((s) => s.id === slot?.spot) ?? this.core;
      c.stroll = null;
      if (this.meeting?.who === c || this.toured?.who === c || (c.away && !atOnce)) continue;
      const spot = c.away ? this.core : c.spot;
      if (!spot) continue;
      c.flight = null;
      if (atOnce && c.orb.visible === 0) this.put(c, this.over(spot)); else c.elsewhere = this.over(spot);
    }
  }
  /** Where a light hangs at a spot. Those by the Core float beside each other. */
  private over(spot: Place): Vec3 {
    const [x, y, z] = hover(spot);
    if (spot.thing !== 'core') return [x, y, z];
    const i = this.placing++ % Math.max(1, this.all.length), a = spot.turn * rad, off = (i - (this.all.length - 1) / 2) * 0.17;
    return [x + Math.cos(a) * off, y + (i % 2) * 0.05, z - Math.sin(a) * off];
  }
  private placing = 0;
  private put(c: Companion, at: Vec3): void { c.orb.at.set(...at); c.elsewhere = null; const room = this.zoneAt(c.orb.at); c.room = c.orb.zone = room; c.orb.next = null; c.blend = 1; }
  private zoneAt(at: Vector3): number { const room = this.options.session.nav.site?.roomAt([at.x, at.y, at.z]); return room ? this.rooms.findIndex((r) => r.id === room.id) : OPEN_SKY; }

  /** Sends one to a spot: through the rooms, or, where that would take long or nobody is to see it move, by going out here and coming up there. */
  private go(c: Companion, spot: Place | null): void {
    if (!spot) return;
    const from = this.under(c.orb.at), at = this.over(spot), way = from && !calm() && !this.view ? this.space.path(from, spot.approach) : null;
    if (way && way.length > 1 && long(way) < 14) this.fly(c, way, at); else { c.flight = null; c.elsewhere = at; }
  }
  private fly(c: Companion, way: readonly Vec3[], to: Vec3, pace?: number): void { c.elsewhere = null; c.flight = new Flight(way.length > 1 ? way : [way[0]!, way[0]!], c.orb.at.toArray(), to, pace); }

  /** Comes to the visitor to talk. */
  private come(c: Companion, requested = false): void {
    const at = this.before(c), from = this.under(c.orb.at), end = this.under(at), far = c.orb.at.distanceTo(at);
    c.stand = null;
    if (this.meeting?.who === c && (c.shaped || this.turned)) this.watch(this.meeting);
    if (calm()) {
      c.flight = null;
      c.elsewhere = at.toArray();
      // No tracking under reduced motion. On an explicit avatar request, frame
      // the face once above the panel, without moving the visitor or an XR view.
      const { session } = this.options, { nav } = session;
      if (requested && c.shaped && end && !session.immersive && nav.mode === 'walk') {
        const feet = nav.standing()?.feet;
        if (feet) {
          const look = this.aim([end[0], end[1] + (c.figure?.height ?? 1.7) * 0.85, end[2]], feet);
          nav.stand({ feet, yaw: Math.atan2(feet[0] - look[0], feet[2] - look[2]), pitch: Math.atan2(look[1] - feet[1] - EYE, 3) });
        }
      }
      return;
    }
    const way = from && end && far > 2 ? this.space.path(from, end) : null;
    if (way && way.length > 1 && long(way) < 9 && this.sees(c.orb.at)) this.fly(c, way, at.toArray(), CALLED);
    else if (far > 2.4) { c.flight = null; c.elsewhere = at.toArray(); }
    else this.fly(c, [from ?? at.toArray(), end ?? at.toArray()], at.toArray(), CALLED);
  }
  /** Where it hangs to talk: before the visitor, in the part of the picture that nothing lies over, and in the free. */
  private before(c: Companion): Vector3 {
    const { session, camera, free } = this.options, { viewer, view } = session.nav, tan = viewTan(camera.aspect, camera.projectionMatrix.elements[5]! > 0 ? 1 / camera.projectionMatrix.elements[5]! : 0.6, 0), { x, y } = session.immersive ? { x: 0.35, y: -0.18 } : free();
    const ahead = session.immersive ? camera.getWorldDirection(new Vector3()).setY(0).normalize() : new Vector3(-Math.sin(view.yaw), 0, -Math.cos(view.yaw)), side = new Vector3(-ahead.z, 0, ahead.x), real = 1 / (camera.projectionMatrix.elements[5] || 1 / tan);
    const far = c.shaped ? TALKS + 0.35 : TALKS, zone = this.zoneAt(viewer), eye = viewer.toArray(), up = session.immersive ? y : Math.tan(Math.max(-0.35, Math.min(0.25, view.pitch))) + y * real, straight = ahead.clone().addScaledVector(side, x * real * (session.immersive ? 1 : camera.aspect)).normalize();
    // Before a wall, a window or a cupboard there is no room to stand together: then it comes to where there is, and the visitor's eyes go with it.
    let best: { way: Vector3; reach: number; off: number } | null = null, most = -Infinity;
    for (const off of session.immersive ? [0] : [0, 40, -40, 80, -80, 120, -120, 180]) {
      const way = straight.clone().applyAxisAngle(UP, off * rad), room = (this.space.raycast(eye, [way.x, 0, way.z], far + 0.5)?.distance ?? Infinity) - 0.28, reach = Math.max(0.55, Math.min(far, room)), at = this.spare.copy(viewer).addScaledVector(way, reach), y = this.space.floorBelow(at.x, at.z, viewer.y), stands = y !== null && this.space.canStand(at.x, at.z, y) && Math.abs(y - viewer.y + EYE) < 0.4;
      const worth = Math.min(reach, OPEN) * 2 - Math.abs(off) / 180 * 0.6 - (this.zoneAt(at) === zone ? 0 : 3) - (c.shaped && !stands ? 1.5 : 0);
      if (worth > most) { most = worth; best = { way, reach, off }; }
      if (off === 0 && worth >= OPEN * 2) break;
    }
    const { way, reach, off } = best!, at = viewer.clone().addScaledVector(way, reach);
    this.turned = off !== 0;
    if (!c.shaped) at.y += up * reach;
    return at;
  }
  /** It came to a side of the visitor, as there was no room before them. */
  private turned = false;

  /** Now and then one goes to look at something else nearby. */
  private wander(c: Companion): void {
    c.next = STROLLS[0] + this.random() * (STROLLS[1] - STROLLS[0]);
    const { spot } = c;
    if (!spot || spot.thing === 'core' || c.away) return;
    if (c.stroll) { c.stroll = null; this.go(c, spot); return; }
    const taken = new Set(this.all.flatMap((o) => [o.spot?.id, o.stroll?.id])), near = this.spots.filter((s) => s.room === spot.room && !taken.has(s.id) && s.thing !== 'core' && Math.abs(s.at[1] - spot.at[1]) < 1 && Math.hypot(s.at[0] - spot.at[0], s.at[2] - spot.at[2]) < NEARBY);
    const to = near[Math.floor(this.random() * near.length)];
    if (!to) return;
    c.stroll = to;
    this.go(c, to);
  }
  private random(): number { this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff; return this.seed / 0x7fffffff; }

  // ---- frames ----

  update({ delta }: FrameContext): boolean {
    const { options: { session, camera }, all, meeting, last } = this, { nav, home } = session, { viewer } = nav, still = calm(), told = this.options.told(), dt = Math.min(delta, 0.1);
    if (!home) return false;
    this.clock += dt;
    if (Math.abs(session.hour - this.hour) > 0.02) this.settle();
    if (told && meeting) this.part();
    this.attendTour(told);
    const within = this.within, moved = last.distanceToSquared(viewer) > 1e-6, lull = session.quiet > RESTS && !this.meeting;
    last.copy(viewer);
    // A place it leads to may lie before the door; whoever is on foot is not left alone there.
    if (meeting && !within && !nav.traveling && !((nav.mode === 'walk' || nav.mode === 'guided') && !this.view)) this.part();
    if (this.meeting) { this.attend(this.meeting, dt, moved); if (this.meeting?.phase === 'talk') this.warm(); }
    // The nearest are drawn; whom a visitor talks to always is.
    const near = [...all].sort((a, b) => this.weight(a, told) - this.weight(b, told)), most = this.view ? all.length : session.features.people;
    let acting = false, stirs = false, light: Companion | null = null, closest = Infinity;
    near.forEach((c, i) => {
      const { orb } = c, talks = this.meeting?.who === c, open = this.view ? this.piece(c) : null, far = orb.at.distanceTo(viewer);
      orb.shown = !this.offstage && c.elsewhere === null && i < most && (this.view ? open!.shown > 0.5 : talks || (within ? far < SIGHT : nav.mode !== 'orbit')) && (!told || (told.person === c.words.person.id && told.at !== null)) && (talks || !this.hinders(orb.at));
      if (c.elsewhere && orb.visible === 0 && c.presence === 0) { this.put(c, c.elsewhere); stirs = true; }
      const flew = c.flight !== null;
      if (c.flight && !this.walks(c) && !this.forms(c)) { c.flight.step(dt, talks && this.meeting!.phase === 'leads' ? this.behind(this.meeting!, c.flight.floor) : null); orb.at.set(...c.flight.at); if (c.flight.done) c.flight = null; }
      if (!talks) this.live(c, dt, far, within && !told && nav.mode === 'walk', lull);
      this.enter(c, dt);
      c.looks = Math.max(0, c.looks - dt); c.speaks = Math.max(0, c.speaks - dt);
      if (c.greeting && c.looks === 0) { c.greeting = null; this.tell(); }
      orb.state = this.stateOf(c, talks);
      orb.radius = this.view && c.presence === 0 ? MODEL : c.presence > 0 ? RADIUS + (WORN - RADIUS) * c.presence : RADIUS;
      const settled = this.view !== null || (!talks && lull) || (told !== null && session.quiet > 3) || (talks && c.speaks === 0 && session.quiet > RESTS * 2);
      orb.off.set(0, open?.lift ?? 0, 0);
      if (!open && !c.shaped) this.yields(c);
      if (!open && !talks && within && far < SHY) this.aside(c, viewer, far);
      const body = this.embody(c, dt, talks, viewer, still);
      const changed = orb.step(dt, { settled, still });
      // Speech and flight take every frame; what only breathes is content with fewer.
      // A figure behind a wall does not keep the picture awake: nobody would see what it does.
      if ((changed && (flew || c.speaks > 0 || c.looks > 0 || orb.visible < 1)) || (body && (talks || this.inSight(c)))) acting = true; else if (changed || (c.presence > 0 && (talks || this.inSight(c)))) stirs = true;
      if (orb.group.visible && !this.view && far < closest) { closest = far; light = c; }
    });
    const { zones } = home.materials;
    if (light && !this.view) { (light as Companion).orb.light(zones); this.lit = true; } else if (this.lit) { unlit(zones); this.lit = false; }
    if (session.features.screenSpace) this.track(camera, near);
    this.moves = stirs || acting;
    return acting;
  }

  /** Tells the temporal pass where lights float, as nothing else says that they move. */
  private track(camera: PerspectiveCamera, near: readonly Companion[]): void {
    const { spare } = this, tan = 1 / camera.projectionMatrix.elements[5]!;
    floating.forEach((f, i) => {
      const c = near[i], group = c?.orb.group;
      if (!group?.visible) { f.value.set(0, 0, 0, 0); return; }
      const far = -spare.copy(group.position).applyMatrix4(camera.matrixWorldInverse).z;
      if (far < 0.1) { f.value.set(0, 0, 0, 0); return; }
      spare.applyMatrix4(camera.projectionMatrix);
      f.value.set(spare.x * 0.5 + 0.5, 0.5 - spare.y * 0.5, group.scale.x / (2 * tan * far), this.moves ? 1 : 0);
    });
  }

  /** In a tour the light of whoever is told about hangs by what is told, and goes back to its day after the tour. */
  private attendTour(told: { person: string | null; at: Vec3 | null } | null): void {
    const c = told?.at ? this.all.find((o) => o.words.person.id === told.person) : undefined, key = c ? told!.at!.join() : told ? this.toured?.key ?? null : null;
    if (key === (this.toured?.key ?? null)) return;
    if (c) {
      const [x, y, z] = told!.at!, floor = this.space.floorBelow(x, z, y) ?? y - 1, by = this.space.grid.nearest([x, floor, z], 2.4) ?? [x, floor, z], off = Math.hypot(by[0] - x, by[2] - z) || 1, aside = Math.min(0.3, off);
      if (this.toured && this.toured.who !== c) this.settleOne(this.toured.who);
      this.toured = { who: c, key: key! };
      c.flight = null; c.stroll = null;
      c.elsewhere = [x + (by[0] - x) / off * aside, Math.min(floor + 1.8, y + 0.3), z + (by[2] - z) / off * aside];
    } else { this.settleOne(this.toured!.who); this.toured = null; }
  }
  private settleOne(c: Companion): void { c.elsewhere = null; this.go(c, c.spot); }

  private weight(c: Companion, told: { person: string | null } | null): number { return told?.person === c.words.person.id || this.meeting?.who === c ? -1 : c.orb.at.distanceTo(this.options.session.nav.viewer); }
  private piece({ orb: { at } }: Companion): { lift: number; shown: number } { const open = this.options.session.home?.opened; return open ? open.partAt(at).slice : { lift: 0, shown: 1 }; }
  private stateOf(c: Companion, talks: boolean): OrbState {
    if (this.options.told()) return 'listening';
    if (c.speaks > 0) return talks && c.next > 0 && c.next <= 0.5 ? 'thinking' : 'speaking';
    if (talks) return this.meeting!.phase === 'leads' ? 'leading' : this.meeting!.phase === 'there' ? 'pleased' : 'listening';
    return c.away ? 'quiet' : c.looks > 0 ? 'listening' : c.flight ? 'leading' : 'resting';
  }

  /** What one does that nobody talks to. */
  private live(c: Companion, dt: number, far: number, meets: boolean, lull: boolean): void {
    if (c.flight || c.elsewhere) return;
    if (!lull && !this.view && !calm()) { c.next -= dt; if (c.next <= 0 && c.looks === 0) this.wander(c); }
    // Noticed once, greeted in one short sentence, and then left in peace.
    if (!meets || c.greeted || c.away || this.meeting || far > NOTICES || this.clock - this.greeted < PAUSE && this.greeted > 0 || !this.faced(c.orb.at, far) || !this.sees(c.orb.at)) return;
    c.greeted = true;
    this.greeted = this.clock;
    c.greeting = c.words.greeting;
    c.speaks = readingTime(c.greeting);
    c.looks = c.speaks + LOOKS * 0.5;
    c.orb.motion.poke(calm());
    this.tell();
  }
  /** Hangs beside whoever stands or sits where it is, over their shoulder. */
  private yields(c: Companion): void {
    const { at, off } = c.orb;
    for (const [x, y, z] of this.options.bodies?.() ?? []) {
      const dx = at.x + off.x - x, dz = at.z + off.z - z, flat = Math.hypot(dx, dz), by = BESIDE - flat;
      if (by <= 0 || at.y < y || at.y > y + 2) continue;
      const [ux, uz] = flat > 0.05 ? [dx / flat, dz / flat] : [1, 0], free = (sx: number, sz: number): number => (this.space.raycast(at.toArray(), [sx, 0, sz], 1)?.distance ?? 1) - 0.1, [sx, sz] = free(ux, uz) >= by ? [ux, uz] : free(-uz, ux) > free(uz, -ux) ? [-uz, ux] : [uz, -ux];
      off.x += sx * by; off.z += sz * by;
    }
  }
  /** Whether the visitor looks its way: nobody is greeted behind their back. */
  private faced(at: Vector3, far: number): boolean { const { camera } = this.options, ahead = camera.getWorldDirection(new Vector3()), way = this.spare.copy(at).sub(this.options.session.nav.viewer); return far < 0.5 || way.dot(ahead) / far > 0.72; }
  /** Makes room for a visitor who comes closer than one would to a person. */
  private aside(c: Companion, viewer: Vector3, far: number): void {
    const { at } = c.orb, dx = at.x - viewer.x, dz = at.z - viewer.z, flat = Math.hypot(dx, dz) || 1, by = Math.min(SHY - far, (this.space.raycast(at.toArray(), [dx / flat, 0, dz / flat], 1)?.distance ?? 1) - 0.1);
    if (by > 0) c.orb.off.set(dx / flat * by, 0, dz / flat * by);
  }
  /** Keeps to the light of the room it is in; in a doorway to that of both. */
  private enter(c: Companion, dt: number): void {
    const { orb } = c, room = this.zoneAt(orb.at);
    if (room !== c.room) { orb.zone = c.room; c.room = room; c.blend = 0; }
    c.blend = Math.min(1, c.blend + dt / 0.4);
    if (c.blend < 1) orb.next = { zone: c.room, share: c.blend }; else { orb.zone = c.room; orb.next = null; }
  }

  private attend(meeting: Meeting, dt: number, moved: boolean): void {
    const { who, phase, goal } = meeting, { session } = this.options, { nav } = session, { viewer } = nav, far = Math.hypot(who.orb.at.x - viewer.x, who.orb.at.z - viewer.z);
    if (who.next > 0 && who.speaks > 0) who.next = Math.max(0, who.next - dt);
    if (phase === 'leads' && goal) {
      if (meeting.along && !nav.traveling) this.trail(meeting, dt);
      if (!who.flight && !who.elsewhere && who.orb.visible > 0.9) {
        // On the way it said that it goes ahead; there it tells what there is, once one has come.
        meeting.waited += dt;
        if (this.near(goal.feet, 0.5) || (far < HEARS && !(((meeting.along && nav.led && nav.walking) || nav.traveling) && meeting.waited < 30) && this.sees(who.orb.group.position))) { if (!moved || meeting.waited > 1) this.arrive(meeting); }
        else if (meeting.waited > 6 && !meeting.ready && !(meeting.along && nav.led)) { meeting.ready = true; meeting.along = false; this.speak(this.options.words.waits); this.tell(); }
        if (meeting.waited > SILENCE * 2) this.part();
      } else if (meeting.along && who.flight && this.behind(meeting, who.orb.at.toArray())! > 4.5) { meeting.along = false; this.tell(); }
      return;
    }
    if (meeting.then && far < 3) { const says = meeting.then; meeting.then = null; this.speak(says); this.tell(); }
    meeting.silent = who.speaks > 0 || this.options.reviewing?.() ? 0 : meeting.silent + dt;
    if (meeting.silent > SILENCE) { this.part(); return; }
    // Whoever walks on takes it along; whoever leaves the room for good has said enough.
    if (phase === 'talk' && !who.flight && !who.elsewhere && far > LEFT && !moved) { if (far > 9) this.part(); else this.come(who); }
    if (phase === 'there' && far > 7) this.part();
  }

  /** Whether its figure can be seen by the visitor: its head or its chest. In the opened home, and while it is taking shape, it always counts as seen. */
  private inSight(c: Companion): boolean {
    return this.view !== null || c.presence < 1 || [1.6, 1.1].some((up) => this.sees(new Vector3(c.feet[0], c.feet[1] + up, c.feet[2])));
  }

  /** The body of one that has taken a shape: it stands where its light hung, and wears that before its chest. */
  private embody(c: Companion, dt: number, talks: boolean, viewer: Vector3, still: boolean): boolean {
    const { figure } = c, told = this.options.told() !== null, wanted = c.shaped && !c.elsewhere && (talks || (!told && c.orb.shown)) ? 1 : 0;
    if (!figure || (wanted === 0 && c.presence === 0)) return false;
    c.presence = still ? wanted : Math.min(1, Math.max(0, c.presence + Math.sign(wanted - c.presence) * dt / BECOMES));
    const leads = this.walks(c), way = c.flight;
    if (way) c.stand = this.forms(c) ? [...way.floor] : way.end; else if (!c.stand) c.stand = this.under(c.orb.at) ?? c.feet;
    if (leads && talks && this.meeting!.phase === 'leads') { const far = this.behind(this.meeting!, c.feet) ?? 0; c.halts = far > (c.halts ? GOES_ON : WAITS); } else c.halts = false;
    // Whom nobody talks to lives its day: it goes to where that has it, and does there what one does.
    const own = talks || wanted === 0 ? null : c.stroll ?? c.spot, slot = c.stroll ? null : c.by;
    const goes: Vec3 = c.halts || c.elsewhere ? [...figure.feet] : c.stand;
    c.turn = own ? own.turn : Math.atan2(viewer.x - goes[0], viewer.z - goes[2]) / rad;
    figure.group.visible = c.presence > 0;
    const holds = talks && this.meeting!.phase === 'there' ? this.meeting!.stops[this.meeting!.index]?.holds ?? null : null, before = c.feet, bearing: Bearing = { at: goes, turn: c.turn, holds, doing: talks && c.speaks > 0 ? holds ? 'show' : 'talk' : own ? slot?.doing ?? 'idle' : ('idle' satisfies Doing), place: own?.own ?? null, look: talks || c.looks > 0 ? [viewer.x, viewer.y, viewer.z] : null, speaking: c.speaks > 0, presence: c.presence, still }, changed = figure.update(dt, bearing);
    c.feet = [...figure.feet];
    if (leads && way) {
      c.stuck = c.halts || own || Math.hypot(c.feet[0] - before[0], c.feet[2] - before[2]) > 1e-4 ? 0 : c.stuck + dt;
      way.carry(c.feet);
      c.orb.at.set(...way.at);
      if (way.done || (own && Math.hypot(c.feet[0] - own.at[0], c.feet[2] - own.at[2]) < 0.6) || c.stuck > STUCK) { c.flight = null; c.stuck = 0; if (own) c.orb.at.set(...way.to); else if (!way.done) c.elsewhere = [...way.to]; }
    }
    if (c.presence === 0 && !c.elsewhere) c.stand = null;
    if (c.stuck > ASKS && !c.asked && talks) { c.asked = true; this.speak(this.options.words.pass); this.tell(); }
    if (c.stuck === 0) c.asked = false;
    // Its light goes to where it is worn, and out from there again.
    const a = figure.facing * rad, [hx, hy, hz] = figure.heart, p = c.presence * c.presence * (3 - 2 * c.presence), { at, off } = c.orb;
    off.lerp(this.spare.set(c.feet[0] + Math.sin(a) * hz + Math.cos(a) * hx - at.x, c.feet[1] + hy + (this.view ? off.y : 0) - at.y, c.feet[2] + Math.cos(a) * hz - Math.sin(a) * hx - at.z), p);
    return changed || (c.presence > 0 && c.presence < 1);
  }

  /** Whether its body carries the light, and not the light itself its way. */
  private walks(c: Companion): boolean { return c.shaped && c.presence === 1 && c.figure !== null; }

  /** Whether it is to lead somebody and its body is still coming up: the light waits for it. */
  private forms(c: Companion): boolean { return c.shaped && c.presence < 1 && c.figure !== null && this.meeting?.who === c && this.meeting.phase === 'leads'; }

  dispose(): void { this.meeting?.resolve?.(); this.meeting = null; this.listeners.clear(); this.scope.dispose(); }
}

const long = (way: readonly Vec3[]): number => way.reduce((sum, p, i) => (i === 0 ? 0 : sum + Math.hypot(p[0] - way[i - 1]![0], p[1] - way[i - 1]![1], p[2] - way[i - 1]![2])), 0);
/** A conversation that begins. */
const blank = (who: Companion): Meeting => ({ who, phase: 'talk', says: '', title: null, stops: [], index: 0, goal: null, silent: 0, waited: 0, ready: false, along: false, again: 0, taken: false, then: null, resolve: null });
