import { Vector3, type PerspectiveCamera } from 'three/webgpu';
import type { FrameContext } from '../core/Engine';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { calm, type Daytime, type HomeSession } from '../app/HomeSession';
import type { Views } from '../app/Views';
import { inDialog } from '../navigation/Keys';
import type { Command, Motion } from '../navigation/NavigationController';
import { lookingAt, turnTo, viewTan, type Pose } from '../navigation/pose';
import { captionAt, secondsOf } from '../life/pace';
import { TellCard } from '../life/TellCard';
import { planFlight } from '../navigation/flight';
import { firstView } from '../scene/firstView';
import type { Weather } from '../scene/SkyAndLightingSystem';
import type { Growth } from '../scene/foliage/crowns';
import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import { AFTER, SETUP } from '../scene/portals';
import type { Moment } from '../ui/Marks';
import type { StudioHUD } from '../ui/StudioHUD';
import type { PanelItem } from '../xr/panelLayout';
import { endCard, momentCard, startCard, stopCard } from './cards';
import { DEMOS, type Demo } from './demos/demo';
import { Director, SPOKEN_GAP, type Change } from './Director';
import { Narrator, wordTimes } from './Narrator';
import { aimOf, markOf, tellingPlaces, type StoryPlace } from './places';
import type { HalfOf, Mark, Rect } from './placement';
import type { Beat, Clip, Person, Place, Story, StoryIndex } from './story';
import { seenPoints } from './surface';
import { TourView } from './TourView';
import { buildingOf, composed, findView, fitted, Outside, type Framing, type StopView } from './views';

export interface TourOptions {
  story: Story; index: StoryIndex; places: readonly StoryPlace[]; /** The stop the address asks for. */ from: number | null;
  session: HomeSession; views: Views; camera: PerspectiveCamera; hud: StudioHUD; parent: HTMLElement;
  next: Place | null; nextHref: string | null;
  /** Has people act one of the stories out. */ watch?(): void;
  /** What is told about beside the opened home: a stop, or those of a person, the best first; none any more when it is empty. */ onMoment(stops: readonly number[]): void;
  /** The tour is at another stop, or has ended. */ onStop(beat: string | null): void;
}

/** Seconds a flight between two stops may take, and radians a visitor may look aside before the tour lets go of the camera. */
const LONGEST = 8, ASIDE = 0.2;
/** Milliseconds until the first of the people is shown beside the start card, and how long each of them is. */
const ROOF = 1500, MEET = 2100;
/** Metres between a room seen from its door and a thing in it, at least, for the camera to begin there; seconds it stays there, and that it takes to go up to the thing, for each metre and at most as a share of the stop. */
const STEP_BACK = 1.5, DWELL = 0.7, NEARER = { least: 4, metre: 3, share: 0.55 };
/** Hours between which the sun is up and a stop may ask for its own light. */
const DAY = [7.5, 16.4] as const;
/** Half pictures between what a stop is about and the bar or the sheet below it. */
const EDGE = 0.05;
const typing = (target: EventTarget | null): boolean => target instanceof Element && target.closest('input,textarea,select,[contenteditable]') !== null;
const pressable = (target: EventTarget | null): boolean => target instanceof Element && target.closest('button,a,summary') !== null;

/** Tells a story in a home: flies to each stop, puts its card beside it, reads it out when asked to, and waits for whoever wants to look around. */
export class TourPlayer implements Disposable {
  readonly director: Director;
  private readonly scope = new ResourceScope();
  private readonly view: TourView;
  private readonly narrator: Narrator;
  private readonly located = new Map<number, StopView | null>();
  private readonly seen = new WeakMap<StopView, readonly Vec3[]>();
  private building: Aabb | null = null;
  private surroundings: Outside | null = null;
  private visitCount = 0;
  private stop: { view: StopView; side: HalfOf; pose: Pose } | null = null;
  private demo: { demo: Demo; stage: HTMLElement } | null = null;
  /** The stop as the story tells it, while a demo looks elsewhere. */
  private own: TourPlayer['stop'] = null;
  private times: { main: number[]; reply: number[] } = { main: [], reply: [] };
  private replying = false;
  /** The moment whose card is up in an opened home, with its place in the picture and what the keyboard was on before. */
  private moment: { place: () => [number, number] | null; before: Element | null } | null = null;
  private told = false;
  /** The next of the people to be shown beside the start card. */
  private meeting = 0;
  private bared = false;
  /** The light that was there before a stop asked for its own. */
  private daylight: Daytime | null = null;
  /** The hour and the sky that were there before a life was told, whose scenes all have their own. */
  private skyBefore: { time: Daytime; sky: Weather } | null = null;
  /** The words of a stop of a life. */
  private telling: TellCard | null = null;
  /** What the Core came in lies about; it goes as soon as nobody sees it go. */
  private unpacking = false;
  private clearing = false;
  /** Where the camera set out from to the stop. */
  private from: Vec3 = [0, 0, 0];

  constructor(private readonly options: TourOptions) {
    const { story, from, session, parent, hud } = options;
    this.director = new Director(story, from, calm());
    this.narrator = this.scope.own(new Narrator(() => { hud.say('Narration could not load. Captions are on.'); this.view.setSound(false); this.director.setClips(null); }));
    this.view = this.scope.own(new TourView(parent, story, hud.panels, {
      toggle: () => this.toggle(), next: () => this.director.next(), back: () => this.director.back(), goTo: (i) => this.director.goTo(i), leave: () => this.director.close(), sound: () => void this.setSound(!this.narrator.on),
      fit: () => { const { arrived, astray } = this.director.state; if (this.director.running && arrived && !astray && !session.nav.traveling) this.place(); },
    }));
    this.scope.defer(this.director.subscribe((change) => this.follow(change)));
    this.scope.defer(session.nav.onMove((motion) => this.moved(motion)));
    this.scope.defer(session.nav.onMode((mode) => { if (mode !== 'guided') this.director.stray(); if (mode !== 'orbit') this.untell(); }));
    this.scope.defer(session.onView(({ mode }) => { if (mode === 'whole') this.untell(); }));
    this.scope.defer(session.onShape(() => this.retell()));
    // What a demo put into the home belongs to its light and to its walls.
    this.scope.defer(session.onLight(() => this.closeDemo()));
    this.scope.defer(session.onBuild(() => this.closeDemo()));
    this.scope.defer(session.nav.onCommand((command) => this.command(command)));
    const animate = (context: FrameContext): boolean => this.tick(context);
    session.animators.add(animate);
    this.scope.defer(() => { session.animators.delete(animate); });
    // Before the keys that walk: with a tour on, the arrows turn its pages.
    this.scope.listen(window, 'keydown', (event) => this.key(event as KeyboardEvent), { capture: true });
    this.scope.listen(document, 'visibilitychange', () => { if (document.hidden) this.director.pause(); });
    let resizing = 0;
    this.scope.listen(window, 'resize', () => { window.clearTimeout(resizing); resizing = window.setTimeout(() => { if (this.director.running && !this.demo) this.view.suit(); this.recompose(); }, 160); });
    this.scope.defer(() => window.clearTimeout(resizing));
    // Whoever does something has seen enough of the people.
    for (const type of ['pointerdown', 'keydown', 'wheel']) this.scope.listen(window, type, () => { if (this.meeting) this.meet(null); }, { capture: true, passive: true });
    this.scope.defer(() => { this.visitCount++; window.clearTimeout(this.meeting); this.closeDemo(false); this.hint(null, 'off'); hud.setTour(null); this.lightFor(null); session.home?.unpack(false); });
  }

  /** Puts up the start card. */
  open(): void {
    const { story, from, hud } = this.options;
    this.hint(startCard(story, from === null ? null : story.beats[from]!, {
      start: (sound) => { this.keepTo(null); void this.start(sound); }, startWith: (person) => { this.keepTo(story.life ? person : null); void this.start(false, story.life ? this.director.stops[0] : this.partOf(person)); }, meet: (person) => this.meet(person), look: () => this.director.close(), ...(this.options.watch && { watch: this.options.watch }),
    }), 'ready');
    hud.setTour(null);
  }
  /** Puts it up for someone who asked for it. */
  invite(): void { this.open(); this.present(); this.view.focus(); }
  /** The home can be seen now, and the start card beside it. */
  greet(): void { if (this.inviting) this.view.greet(); }
  /** The start card is up. */
  private get inviting(): boolean { return this.options.parent.dataset.tour === 'ready'; }
  /** The roof is off for the start card alone, and not because someone wanted to see that. */
  get baring(): boolean { return this.inviting && this.bared; }
  /** The stop that the start card offers to go on from. */
  get offered(): string | null { const { from, story } = this.options; return this.inviting && from !== null ? story.beats[from]!.id : null; }

  /** Takes the roof off beside the start card. The home shows where the stop is that the address asks for, or, unless there is something else to `see`, where its people are, one after the other. */
  present(see = false): void {
    const { from, session, story: { people = [] }, onMoment } = this.options;
    if (!this.inviting || session.immersive) return;
    if (session.view.mode === 'whole') { this.bared = true; session.setView({ mode: 'dollhouse' }); }
    void session.nav.frame({}, calm() ? 0 : undefined);
    if (from !== null) onMoment([from]);
    else if (!see && !calm() && people.length > 0) this.meetLater(people, 0, ROOF);
  }
  private meetLater(people: readonly Person[], i: number, wait: number): void { this.meeting = window.setTimeout(() => { this.meet(people[i] ?? null); if (i < people.length) this.meetLater(people, i + 1, MEET); }, wait); }
  /** Shows where in the home someone is. */
  private meet(person: Person | null): void {
    window.clearTimeout(this.meeting);
    this.meeting = 0;
    if (!this.inviting) return;
    this.view.meet(person?.id ?? null);
    this.options.onMoment(person ? [this.partOf(person), ...this.options.story.beats.flatMap((b, i) => (b.person === person.id ? [i] : []))] : []);
  }

  /** The visitor goes their own way: a tour that runs waits for them. Into a room the start card does not come along. */
  stray(inside: boolean): void { if (this.inviting && inside) this.director.close(); else this.director.stray(); }

  /** Puts up a card beside the whole home, or takes it away, and has the home make room for it. */
  private hint(card: HTMLElement | null, kind: 'ready' | 'moment' | 'off'): void {
    const { view, options: { hud, onMoment } } = this;
    this.moment = null;
    onMoment([]);
    view.put(card, kind);
    if (card) view.reveal();
    hud.fitted();
  }

  /** The story is being told, or something in it tried out. */
  get busy(): boolean { return this.director.state.phase === 'playing' || this.director.held; }

  /** The tour's button in the dock: starts it, or goes on with it. */
  resume(): void {
    if (this.director.state.phase === 'ready') { void this.start(false); return; }
    this.director.play();
    this.view.focusBar();
  }

  async start(sound: boolean, index = this.director.state.index): Promise<void> {
    // The context has to be made right here, in the click.
    if (sound) await this.setSound(true);
    this.director.start(index);
    this.view.focusBar();
  }
  private toggle(): void { this.closeDemo(); this.view.closeMore(); this.director.toggle(); }
  /** Takes the visitor to the stop once more, as after they have put a headset on. */
  again(): void { const { phase, index, astray } = this.director.state; if ((phase === 'playing' || phase === 'paused') && !astray) void this.visit(index); }

  /** What a headset shows of the tour: the words of the stop, and what there is to press. */
  get panel(): { caption: string | null; items: PanelItem[] } {
    const { director, options: { story } } = this, { phase, arrived, astray } = director.state;
    if (!director.running) return { caption: null, items: [{ id: 'tour:play', label: phase === 'ended' ? 'Play the tour again' : phase === 'closed' ? 'Continue the tour' : 'Start the tour' }] };
    if (astray) return { caption: null, items: [{ id: 'tour:play', label: 'Back to the tour' }] };
    const { title, body, quote } = director.beat, stop = /[.?!]$/.test(title) ? ' ' : '. ';
    return { caption: arrived ? `${title}${stop}${body}${quote ? ` ${quote.by}: “${quote.text}”` : ''}` : story.title, items: [{ id: 'tour:back', label: 'Back' }, phase === 'playing' ? { id: 'tour:pause', label: 'Pause' } : { id: 'tour:play', label: 'Play' }, { id: 'tour:next', label: 'Next' }] };
  }
  press(id: string): void {
    const { director } = this;
    if (id === 'tour:play') this.resume(); else if (id === 'tour:pause') director.pause(); else if (id === 'tour:next') director.next(); else if (id === 'tour:back') director.back();
  }

  /** The stops of the people, or of an office, each at its place in the home. The Core has one of its own. */
  get moments(): Moment[] {
    const { story } = this.options, seen = new Set<string>();
    return story.beats.flatMap((beat, index): Moment[] => {
      const person = story.people?.find((p) => p.id === beat.person), chapter = story.chapters.find((c) => c.id === beat.chapter)!, place = this.placesOf(beat)[0], whose = beat.wakes ? 'Companion Core' : person && chapter.kind !== 'setup' ? person.name : story.kind === 'office' ? chapter.title : null;
      if (!place || whose === null) return [];
      // Everyone is to be found somewhere: the first of each counts more.
      const first = !seen.has(whose);
      seen.add(whose);
      return [{ index, name: whose, title: beat.title, person: beat.wakes ? null : person?.id ?? null, colour: beat.wakes ? null : person?.colour ?? null, at: aimOf(place).focus, room: place.outdoors ? null : place.zone, rank: (beat.wakes ? 0.9 : first ? 0.7 : 0.4) - index * 0.001 }];
    });
  }

  /** Where a scene is, whether anybody lives it or not: what it is about, and the room. */
  whereIs(id: string): { at: Vec3; room: string | null } | null {
    const beat = this.options.story.beats.find((b) => b.id === id), place = beat && this.placesOf(beat)[0];
    return place ? { at: aimOf(place).focus, room: place.outdoors ? null : place.zone } : null;
  }

  /** Tells what happens at a place of the opened home, beside it. The tour goes there only when asked to. */
  tell(index: number, place: () => [number, number] | null): void {
    const { view, options: { story, hud, onMoment } } = this, before = document.activeElement;
    hud.close();
    this.hint(momentCard(story, story.beats[index]!, () => void this.start(false, index), () => this.untell()), 'moment');
    this.offer();
    this.moment = { place, before };
    onMoment([index]);
    view.focus();
    this.retell();
  }
  /** Takes the card of a moment away. Returns whether one was up. */
  untell(): boolean {
    const { moment, view } = this, back = view.focused ? moment?.before : null;
    if (!moment) return false;
    this.hint(null, 'off');
    if (back instanceof HTMLElement) back.focus({ preventScroll: true });
    return true;
  }
  /** What the dock says while the tour waits. */
  private offer(): void { const { phase, index } = this.director.state; this.options.hud.setTour(this.director.running ? 'Back to the tour' : phase !== 'ready' && index > 0 ? 'Continue the tour' : 'Take the tour'); }
  /** The home or the camera has moved under the card of a moment. */
  private retell(): void { const at = this.moment?.place(); if (at) this.view.point(...at); }

  dispose(): void { this.scope.dispose(); }

  /** In a life one can go through the year of one person alone: every scene they are in, and what they say to their companion. With null it is the walk through the whole home. */
  private keepTo(person: Person | null): void {
    const { beats, life } = this.options.story;
    if (!life) return;
    this.director.follow(person && new Set(beats.flatMap((b, i) => (b.told?.kind === 'object' || b.told?.people?.includes(person.name) ? [i] : []))));
    this.view.follow(this.director.stops);
  }
  private partOf(person: Person): number { return Math.max(0, this.options.story.beats.findIndex((b) => b.id === person.start)); }

  private async setSound(on: boolean): Promise<void> {
    const { clips } = this.options.story;
    if (!clips) return;
    if (on) { try { await this.narrator.enable(); } catch { this.options.hud.say('Narration could not load. Captions are on.'); return; } } else { this.narrator.disable(); this.view.light(null); }
    this.view.setSound(on);
    this.director.setClips(on ? clips : null);
    if (on && this.director.state.arrived) this.speak();
  }

  // ---- following the director ----

  private follow({ state, before }: Change): void {
    const { story, onStop } = this.options, running = this.director.running, ran = before.phase === 'playing' || before.phase === 'paused';
    this.view.show(state, this.director);
    if (state.astray && !before.astray) this.letGo();
    if (running && !state.arrived && (state.index !== before.index || before.arrived || before.astray || !ran)) void this.visit(state.index);
    if (running && (state.index !== before.index || !ran)) onStop(story.beats[state.index]!.id);
    if (state.phase !== before.phase) {
      if (state.phase === 'playing') this.narrator.resume(); else if (state.phase === 'paused') this.narrator.pause();
      if (state.phase === 'ended') this.finish();
      if (state.phase === 'closed') {
        this.letGo();
        this.offer();
        this.lightFor(null);
        this.clearing = this.unpacking;
        onStop(null);
        if (!ran) this.options.session.nav.setMode('orbit');
      }
    }
  }

  /** The camera is the visitor's; the tour waits where it is. */
  private letGo(): void {
    const held = this.view.focused;
    this.visitCount++;
    this.narrator.stop();
    this.closeDemo(false);
    this.view.closeMore();
    this.hint(null, 'off');
    this.offer();
    // Its card and its bar are gone, and the button that goes on with it has come.
    if (held) this.options.hud.focusTour();
    if (!this.told && this.director.running) { this.told = true; this.options.hud.hint('Look around. The tour waits for you.'); }
  }

  private finish(): void {
    const { story, index, next, nextHref, hud, onStop } = this.options;
    this.visitCount++;
    this.narrator.stop();
    this.closeDemo(false);
    this.lightFor(null);
    this.clearing = this.unpacking;
    onStop(null);
    hud.setTour(null);
    this.view.put(endCard(story, index.links, next, nextHref, { again: () => void this.start(false, 0), look: () => this.director.close() }), 'ended');
    this.view.reveal();
    this.view.focus();
    const closing = story.clips?.closing;
    if (closing) void this.narrator.play(closing);
    this.frameHome();
  }

  /** The whole home, beside the card or above it. */
  private frameHome(seconds?: number): void {
    const { session: { nav, place }, views } = this.options, { eye, target } = this.framed(this.overview(firstView(place!.plan)), 'left');
    void (seconds === undefined ? views.fly(eye, target, LONGEST) : nav.flyTo(eye, target, seconds));
  }

  private async visit(index: number): Promise<void> {
    const visit = ++this.visitCount, { story, session: { nav }, views, hud } = this.options, beat = story.beats[index]!;
    this.closeDemo(false);
    this.narrator.stop();
    this.meet(null);
    this.moment = null;
    this.options.onMoment([]);
    hud.setTour(null);
    this.lightFor(beat);
    this.unpack(beat);
    this.telling = null;
    this.view.put(this.cardFor(beat), 'on');
    this.view.light(null);
    this.view.wake(false);
    const view = this.locate(index), side = this.sideFor(view, beat), { eye, target } = this.framed(view, side);
    this.stop = { view, side, pose: lookingAt(eye, target) };
    this.from = this.options.camera.position.toArray();
    this.narrator.prepare(story.clips?.[beat.id]);
    // In a life the hour and the title are up on the way. A room is seen first, and then the thing in it.
    // An upright screen shows so little to the left and right that the way there is bare wall: it goes straight to the thing, and the words begin once that can be seen.
    const narrow = this.options.camera.aspect < 1, room = beat.told && !narrow ? this.roomFirst(view, index) : null, near = beat.told !== undefined && !narrow && !room;
    if (beat.told) this.view.reveal();
    // Within a room the words go on while the camera does.
    if (near && this.beside(eye, target)) { this.beginStop(visit, index, beat); void this.goNearer(visit, eye, target, beat, 0); return; }
    const arrived = await views.fly(room?.eye ?? eye, room?.target ?? target, LONGEST);
    if (visit !== this.visitCount || !this.director.running || (!arrived && nav.mode !== 'guided' && !this.options.session.immersive)) return;
    this.beginStop(visit, index, beat);
    if (room) void this.goNearer(visit, eye, target, beat, DWELL);
  }

  /** Where a stop of a life begins: with the whole room, seen from where one comes in, or a few steps away in the garden. Null for somebody who is in that room already, or has a headset on. */
  private roomFirst(view: StopView, index: number): { eye: Vec3; target: Vec3 } | null {
    const { session, story } = this.options, { nav, place } = session, { zone, outdoors } = view.place, { eye, focus } = view, last = story.beats[index - 1] && this.located.get(index - 1);
    if (session.immersive || calm() || view.whole || view.place.type === 'room') return null;
    const near = (p: Vec3): number => Math.hypot(nav.view.x - p[0], nav.view.y - p[1], nav.view.z - p[2]);
    if (last && last.place.zone === zone && near(focus) < 9 && nav.mode === 'guided' && (zone !== null || near(eye) < 5)) return null;
    const { x, y } = this.view.room('left'), { aspect } = this.options.camera, lens: Framing = { tan: viewTan(aspect, 0.5, 0.42), aspect };
    let from: Vec3 | null = null;
    if (outdoors || zone === null) { from = [focus[0] + (eye[0] - focus[0]) * 2.4, eye[1] + 0.5, focus[2] + (eye[2] - focus[2]) * 2.4]; if (!this.outside.open(from, focus)) from = null; } else {
      const room = place!.plan.rooms.find((r) => r.id === zone), at = room && nav.site!.within(room);
      if (at) from = [at.x, at.y, at.z];
    }
    if (!from || Math.hypot(from[0] - eye[0], from[2] - eye[2]) < STEP_BACK || !planFlight(nav.site!.air, lookingAt(from, focus), lookingAt(eye, focus))) return null;
    return { eye: from, target: composed({ eye: from, focus }, lens, x, y * 0.6) };
  }
  /** Goes up to the thing slowly, while its first words are read. */
  private async goNearer(visit: number, eye: Vec3, target: Vec3, { told }: Beat, dwell: number): Promise<void> {
    if (dwell > 0) await new Promise((done) => { window.setTimeout(done, dwell * 1000); });
    const { nav } = this.options.session, going = (): boolean => visit === this.visitCount && this.director.running && !this.director.state.astray;
    if (!going() || nav.mode !== 'guided') return;
    const far = Math.hypot(nav.view.x - eye[0], nav.view.y - eye[1], nav.view.z - eye[2]), seconds = Math.min(told ? secondsOf(told) * NEARER.share : Infinity, Math.max(NEARER.least, far * NEARER.metre));
    if (await (this.beside(eye, target) ? nav.flyTo(eye, target, far < 0.05 ? 0 : seconds) : this.options.views.fly(eye, target, LONGEST)) && going()) this.place();
  }
  /** Whether the camera is in the same room as a place already, with a straight way there. */
  private beside(eye: Vec3, target: Vec3): boolean {
    const { nav, immersive, view } = this.options.session, { site } = nav;
    return !immersive && !calm() && view.mode === 'whole' && nav.mode === 'guided' && !!site && Math.hypot(nav.view.x - eye[0], nav.view.y - eye[1], nav.view.z - eye[2]) < 9
      && site.roomAt([nav.view.x, nav.view.y, nav.view.z])?.id === site.roomAt(eye)?.id && planFlight(site.air, nav.view, lookingAt(eye, target)) !== null;
  }

  private beginStop(visit: number, index: number, beat: Beat): void {
    const { story } = this.options;
    this.place();
    // Who stops at every stop reads all of it there.
    if (this.telling && this.director.state.phase === 'paused') this.telling.read(true);
    this.view.reveal();
    this.view.announce(beat);
    this.view.wake(beat.wakes === true);
    this.director.arrive();
    this.speak();
    // The next view is worked out while this one is being read.
    window.setTimeout(() => { if (visit === this.visitCount && index + 1 < story.beats.length) { const next = this.locate(index + 1); if (this.view.layout === 'card') this.pointsOf(next); } }, 700);
  }

  private cardFor(beat: Beat): HTMLElement {
    if (beat.told) {
      this.telling = new TellCard(this.options.story, beat, { access: this.options.index.access, read: (open) => { this.director.hold('more', open); this.sync(); requestAnimationFrame(() => this.refit()); } });
      this.telling.show(0);
      return this.telling.element;
    }
    return stopCard(this.options.story, beat, {
      links: this.options.index.links, access: this.options.index.access, activity: () => void this.openDemo(beat),
      // The tour waits while someone reads on, and the card may have grown.
      more: (open) => { this.director.hold('more', open); this.sync(); requestAnimationFrame(() => this.refit()); },
    });
  }

  // ---- where a stop is seen from ----

  private locate(index: number): StopView {
    const known = this.located.get(index);
    if (known) return known;
    const { story, session: { nav, home, place } } = this.options, beat = story.beats[index]!, last = this.located.get(index - 1), ground = home!.ground;
    let view: StopView | null = null;
    for (const at of this.placesOf(beat)) if ((view = findView(nav.site!, at, beat.camera, ground, last?.place.box === at.box ? last.eye : null, this.outside))) break;
    view ??= this.overview(firstView(place!.plan));
    this.located.set(index, view);
    return view;
  }

  private placesOf(beat: Beat): StoryPlace[] { const { places, index: { roles }, session } = this.options; return tellingPlaces(places, roles, beat, session.place?.plan.staged); }

  /** Has the sun go where a stop wants it, and back where it was after that. A visitor who has chosen the evening keeps it. */
  private lightFor(beat: Beat | null): void {
    const { session } = this.options, { daylight } = this, hour = beat?.hour, sky = beat?.told?.sky;
    if (sky && session.lighting) { this.skyBefore ??= { time: session.time, sky: session.lighting.now }; session.setSky(sky); return; }
    if (this.skyBefore && !beat?.told) {
      const { time, sky: before } = this.skyBefore;
      this.skyBefore = null;
      if (typeof time === 'number') session.setSky(before); else session.setTime(time, false, true);
    }
    if (hour && daylight === null && session.hour > DAY[0] && session.hour < DAY[1]) { this.daylight = session.time; session.setTime(hour, false, true); }
    if (hour || daylight === null) return;
    this.daylight = null;
    if (session.time === 'golden-hour') session.setTime(daylight, false, true);
  }

  /** Puts the parcel at the door and the box beside the Core, for the stops that tell how it came. */
  private unpack(beat: Beat): void {
    const { story, session } = this.options, came = session.place?.plan.staged?.[beat.id]?.some((s) => s.passing) ?? false;
    if (came) this.unpacking = true;
    this.clearing = this.unpacking && !came && story.chapters.find((c) => c.id === beat.chapter)?.kind !== 'setup';
  }
  /** Clears them away once they are out of the picture, or half way to the next stop, when all of the picture moves. */
  private tidy(): void {
    const { session, camera } = this.options, { eye } = this.stop?.view ?? {}, far = (from: Vec3): number => Math.hypot(camera.position.x - from[0], camera.position.y - from[1], camera.position.z - from[2]);
    if (this.clearing && ((this.director.running && !this.director.state.astray && eye && far(eye) <= far(this.from)) || !Object.values(session.place?.plan.staged ?? {}).flat().some(({ passing, box: { min, max } }) => passing && this.inPicture([(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], camera)))) this.clearing = this.unpacking = false;
    if (session.home?.unpack(this.unpacking)) session.wake();
  }
  private inPicture(at: Vec3, camera: PerspectiveCamera): boolean { const { x, y, z } = this.point.set(...at).project(camera); return Math.abs(x) < 1.1 && Math.abs(y) < 1.1 && z > -1 && z < 1; }

  private get outside(): Outside { const { session: { home, place } } = this.options; return this.surroundings ??= new Outside(place!.plan, home!.ground); }

  /** The card goes over the half of the picture with less to see: the nearer wall. */
  private sideFor({ eye, focus, whole }: StopView, beat: Beat): HalfOf {
    if (beat.camera.side) return beat.camera.side;
    const space = this.options.session.nav.site!.space, dx = focus[0] - eye[0], dz = focus[2] - eye[2], run = Math.hypot(dx, dz) || 1, depth = (turn: number): number => [0.35, 0.6, 0.85].reduce((sum, t) => { const c = Math.cos(t * turn), s = Math.sin(t * turn); return sum + (space.raycast(eye, [(dx * c - dz * s) / run, 0, (dx * s + dz * c) / run], 12)?.distance ?? 12); }, 0);
    return whole || depth(-1) <= depth(1) ? 'left' : 'right';
  }

  private overview({ eye, target }: { eye: Vec3; target: Vec3 }): StopView {
    const { box } = this.options.session.nav.site!;
    return { eye, focus: target, box, whole: true, place: { type: 'street', zone: null, room: null, level: 0, outdoors: true, box, facing: null } };
  }

  /** Where the camera goes for a view, and what it is turned to, so that the card has room. */
  private framed(view: StopView, side: HalfOf): { eye: Vec3; target: Vec3 } {
    const { aspect } = this.options.camera, room = this.view.room(side), lens: Framing = { tan: viewTan(aspect, 0.5, 0.42), aspect };
    if (!view.whole) return { eye: view.eye, target: composed(view, lens, room.x, room.y, { box: markOf(view.place), low: room.y - room.h + EDGE }) };
    // A room may reach behind a card at its side, but has to be seen above one that is below. A home is shown whole.
    const { nav, place } = this.options.session, site = nav.site!, home = view.place.type === 'street', k = room.beside && !home ? 0.6 : 1;
    const at = home ? fitted({ ...view, box: this.building ??= buildingOf(site, place!.plan) }, lens, { w: room.w, h: room.h }, (most) => this.outside.behind(view.eye, view.focus, most)) : view;
    return { eye: at.eye, target: composed(at, lens, room.x * k, room.y * (home ? 1 : 0.8)) };
  }

  /** The window has another shape: the same stop, composed for it. */
  private recompose(): void {
    const { stop, options: { session: { nav }, views } } = this, { phase, arrived, astray } = this.director.state;
    if ((phase === 'ready' || phase === 'ended') && nav.mode === 'guided') { this.frameHome(0.35); return; }
    if (!stop || (phase !== 'playing' && phase !== 'paused') || !arrived || astray || nav.mode !== 'guided') return;
    const { eye, target } = this.framed(stop.view, stop.side), near = Math.hypot(nav.view.x - eye[0], nav.view.y - eye[1], nav.view.z - eye[2]) < 0.05;
    stop.pose = lookingAt(eye, target);
    void (near ? nav.flyTo(eye, target, 0.35) : views.fly(eye, target, LONGEST)).then(() => { if (this.stop === stop) this.place(); });
  }

  /** The card is larger or smaller: beside its subject it only moves over, but a sheet pushes the picture up. */
  private refit(): void { if (this.view.layout === 'card') this.place(); else this.recompose(); }

  private place(): void {
    const { stop } = this;
    if (!stop || this.view.layout !== 'card') { this.view.arrange(null); return; }
    // A line across the picture would run through what a demo is showing.
    this.view.arrange(this.rectOf(stop.view.whole ? around(stop.view.focus) : stop.view.box), stop.side, stop.view.whole || this.own ? null : this.markFor(stop.view));
  }
  private markFor(view: StopView): Mark | null {
    const mark = this.rectOf(markOf(view.place)), points = this.pointsOf(view).flatMap((at): [number, number][] => { const p = this.project(at); return p ? [[p.x, p.y]] : []; });
    return mark && { ...mark, points };
  }
  /** Where the line to what a stop is about may end: at something that is really seen of it. */
  private pointsOf(view: StopView): readonly Vec3[] {
    let points = this.seen.get(view);
    if (!points) { const { min, max } = markOf(view.place), at = (g: Growth): boolean => g.x > min[0] - 0.3 && g.x < max[0] + 0.3 && g.z > min[2] - 0.3 && g.z < max[2] + 0.3; this.seen.set(view, points = view.whole ? [] : seenPoints(this.options.session.place!.plan, markOf(view.place), view.eye, view.place.outdoors ? this.outside.growth.filter((g) => !at(g)) : [], this.unpacking && !this.clearing ? AFTER : SETUP)); }
    return points;
  }
  private rectOf({ min, max }: Aabb): Rect | null {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      const p = this.project([i & 1 ? max[0] : min[0], i & 2 ? max[1] : min[1], i & 4 ? max[2] : min[2]]);
      if (!p) return { x: 0, y: 0, ...this.view.window };
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  private readonly point = new Vector3();
  private project([x, y, z]: Vec3): { x: number; y: number } | null {
    const p = this.point.set(x, y, z).project(this.options.camera), { w, h } = this.view.window;
    return p.z > 1 || p.z < -1 ? null : { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h };
  }

  /** Looking a little to the side is part of listening; turning away is going one's own way. */
  private moved(motion: Motion): void {
    const { stop, director: { state } } = this, { nav } = this.options.session;
    if (motion !== 'steered' || !stop || !this.director.running || !state.arrived || state.astray) return;
    if (Math.abs(turnTo(stop.pose.yaw, nav.view.yaw)) + Math.abs(nav.view.pitch - stop.pose.pitch) > ASIDE && !this.demo) this.director.stray(); else this.place();
  }

  // ---- telling ----

  private tick(context: FrameContext): boolean {
    const spoken = this.spoken();
    this.tidy();
    this.director.update(context.delta, spoken);
    if (this.telling && this.director.state.arrived && this.director.state.phase === 'playing') this.telling.show(captionAt(this.director.beat.told!, this.director.elapsed));
    return this.demo?.demo.update?.(context) ?? false;
  }
  private get clips(): { main: Clip; reply: Clip | undefined } | null {
    const { clips } = this.options.story, main = clips?.[this.director.beat.id];
    return main && this.narrator.on ? { main, reply: clips?.[`${this.director.beat.id}.say`] } : null;
  }
  private speak(): void {
    const { clips } = this, { beat, held } = this.director;
    if (!clips || !this.director.state.arrived) return;
    this.replying = false;
    this.times = { main: wordTimes(beat.body, clips.main), reply: wordTimes(beat.quote?.text ?? '', clips.reply) };
    void this.narrator.play(clips.main).then(() => { if (this.director.state.phase !== 'playing' || held) this.narrator.pause(); });
  }
  /** Seconds told of the stop, from the recordings; null when none is heard. Lights the words on the way. */
  private spoken(): number | null {
    const { clips, times } = this;
    if (!clips || !this.director.state.arrived) return null;
    const main = clips.main.ms / 1000, at = this.replying && clips.reply ? this.narrator.position(clips.reply) : this.narrator.position(clips.main);
    if (at === null) return null;
    if (this.replying) { this.view.light(times.main.length + times.reply.findLastIndex((t) => t <= at * 1000 / clips.reply!.ms)); return main + SPOKEN_GAP + at; }
    this.view.light(times.main.findLastIndex((t) => t <= at / main));
    if (clips.reply && at >= main + SPOKEN_GAP) { this.replying = true; void this.narrator.play(clips.reply); }
    return at;
  }
  private sync(): void { if (this.director.held) this.narrator.pause(); else if (this.director.state.phase === 'playing') this.narrator.resume(); this.view.show(this.director.state, this.director); }

  // ---- things to try ----

  private async openDemo(beat: Beat): Promise<void> {
    const { activity } = beat, { stop, options: { session, index, parent, hud } } = this, visit = this.visitCount;
    if (!activity || !stop) return;
    this.director.hold('demo', true);
    this.sync();
    try {
      const { make } = await DEMOS[activity.id]();
      // What a demo adds takes its light from the room, so the sun has to stand still.
      while (session.lighting?.traveling && visit === this.visitCount) await new Promise((done) => { window.setTimeout(done, 100); });
      if (visit !== this.visitCount) return;
      const stage = document.createElement('div');
      stage.className = 'demo-stage';
      parent.prepend(stage);
      const demo = make({ activity, stop: stop.view, session, links: index.links, stage, project: (p) => this.project(p), leave: () => this.closeDemo(),
        // Once the card is there, whose size decides where in the picture things go.
        look: (at) => queueMicrotask(() => { if (visit === this.visitCount) void this.turnTo(at); }) });
      this.demo = { demo, stage };
      this.view.put(demo.element, 'on');
      this.refit();
      this.view.reveal();
      this.view.focus();
      session.wake();
    } catch (error) { console.warn(error); this.director.hold('demo', false); this.sync(); hud.say('This could not be opened. The tour goes on.'); }
  }
  private async turnTo(view: StopView): Promise<void> {
    const { stop } = this;
    if (!stop || !this.demo) return;
    this.own ??= stop;
    const { eye, target } = this.framed(view, stop.side), now = this.stop = { view, side: stop.side, pose: lookingAt(eye, target) };
    this.view.arrange(null);
    await this.options.views.fly(eye, target, LONGEST);
    if (this.stop === now) this.place();
  }
  /** Puts back what a demo changed, and with `card` the words of the stop as well. Returns whether one was open. */
  private closeDemo(card = true): boolean {
    const { demo } = this;
    if (!demo) return false;
    this.demo = null;
    this.stop = this.own ?? this.stop;
    this.own = null;
    demo.demo.dispose();
    demo.stage.remove();
    this.options.session.wake();
    this.director.hold('demo', false);
    if (card) {
      this.view.put(this.cardFor(this.director.beat), 'on');
      this.view.reveal();
      this.view.focusBar();
      this.sync();
      // It may have taken the camera to a place of its own.
      this.recompose();
    }
    return true;
  }

  // ---- keys and buttons ----

  /** The buttons of a gamepad. Returns whether the tour has dealt with one. */
  private command(command: Command): boolean {
    const { director, options: { hud } } = this, on = director.running && !director.state.astray;
    if (command === 'play') { if (on) this.toggle(); else this.resume(); return true; }
    if (command === 'back') return hud.close() || this.untell() || this.closeDemo() || this.view.closeMore();
    if (!on || command === 'light') return false;
    if (command === 'next') director.next(); else director.back();
    return true;
  }

  private key(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || inDialog()) return;
    const { director, view, options: { story, hud } } = this, { phase, astray } = director.state, on = director.running && !astray;
    const take = (act: () => void): void => { event.preventDefault(); event.stopPropagation(); act(); };
    if (event.key === 'Escape') {
      if (hud.close() || this.untell() || this.closeDemo() || view.closeMore()) take(() => {});
      else if (on || phase === 'ready' || phase === 'ended') take(() => director.close());
      return;
    }
    if (typing(event.target) || event.repeat) return;
    if (event.key === ' ' && !pressable(event.target)) { if (phase === 'ready') take(() => void this.start(false)); else if (on) take(() => this.toggle()); else if (astray || phase === 'closed') take(() => this.resume()); return; }
    if (!on) return;
    const digit = Number(event.key);
    if (event.key === 'ArrowRight') take(() => (event.shiftKey ? director.skip(1) : director.next()));
    else if (event.key === 'ArrowLeft') take(() => (event.shiftKey ? director.skip(-1) : director.back()));
    else if (event.key === 'c' || event.key === 'C') take(() => view.toggleChapters());
    else if ((event.key === 'm' || event.key === 'M') && story.clips) take(() => void this.setSound(!this.narrator.on));
    else if (digit >= 1 && digit <= Math.min(9, story.chapters.length)) { const first = story.beats.findIndex((b) => b.chapter === story.chapters[digit - 1]!.id); if (first >= 0) take(() => director.goTo(first)); }
  }
}

const around = ([x, y, z]: Vec3): Aabb => ({ min: [x - 0.3, y - 0.3, z - 0.3], max: [x + 0.3, y + 0.3, z + 0.3] });
