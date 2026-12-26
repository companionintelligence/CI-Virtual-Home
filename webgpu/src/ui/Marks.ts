import { Ray, Vector3, type PerspectiveCamera } from 'three/webgpu';
import type { HomeSession } from '../app/HomeSession';
import type { Views } from '../app/Views';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomeCut, HomeView, OpenHome } from '../scene/OpenHome';
import type { HomePlan } from '../scene/plan';
import { choice, fill, h } from './dom';
import { arrange, type Box, type Form, type Label } from './labels';
import { ownRooms, roomName } from './words';

/** Something a story tells at a place in the home. */
export interface Moment { /** Its stop in the story. */ index: number; /** Whose it is, or what it is about. */ name: string; title: string; person: string | null; colour: number | null; at: Vec3; room: string | null; rank: number }
/** Someone whose moments can be picked out. */
export interface Someone { id: string; name: string }
export interface MarkOptions {
  parent: HTMLElement; session: HomeSession; views: Views; camera: PerspectiveCamera; /** Takes the gestures of the picture. */ picture: HTMLElement;
  /** What lies over the picture. */ cover: string;
  /** Someone wants to know more about a moment. `place` is where it is now, in pixels, or null when it is out of sight. */ tell(moment: Moment, place: () => [number, number] | null): void;
  /** A place beside the rooms was tapped. */ aside(): void;
  /** The names are gone, and one of them had the keyboard. */ left(): void;
}

interface Mark {
  id: string; element: HTMLButtonElement; room: string | null; moment: Moment | null; rank: number;
  w: number; h: number; x: number; y: number;
  /** Where it is in the home, or null when that part of it is not on show. */ at: Vector3 | null;
}

/** Milliseconds between two looks at which names have room while the picture moves. */
const EVERY = 120;
/** Pixels a pointer moves before a press on a name turns the home instead. */
const SLIP = 6, SLIP_TOUCH = 10;
/** Metres in front of a place outdoors in which a room does not hide it: it may stand at a wall. */
const CLOSE_BY = 0.5;
/** Metres beside a cut in which a room is still seen through it. */
const BESIDE = 0.3;

/** Names on an opened home: its rooms, and the moments of the people in them. Pointing at a room lights it and a tap goes in; a tap on a moment tells what happens there. */
export class Marks implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly root = h('div', { class: 'marks' });
  private readonly names = h('div', { class: 'marks-names', role: 'group', 'aria-label': 'Rooms and moments' });
  private readonly who = choice('Whose moments', 'segment', (id) => { this.person = id; this.who.check(id); this.follow(true); });
  private readonly filter = h('div', { class: 'marks-who glass' }, this.who.element);
  private marks: Mark[] = [];
  private own: ReadonlySet<string> = new Set();
  private forms: ReadonlyMap<string, Form> = new Map();
  private person = '';
  /** The one the keyboard comes to first, as long as it is on show. */
  private entry: Mark | null = null;
  /** In front of the others: the one pointed at, or else the one that is being told about, or else the room one came for. */
  private raised: Mark | null = null;
  private held: Mark | null = null;
  private led: { mark: Mark; view: HomeView } | null = null;
  private taken: Box[] | null = null;
  /** Pixels the mark of a moment takes: more for a finger. */
  private dot = 0;
  private sorted = 0;
  private later = 0;

  constructor(private readonly options: MarkOptions) {
    const { parent, session, picture, aside } = options, { root, names } = this;
    root.append(names, this.filter);
    parent.append(root);
    this.scope.defer(() => { window.clearTimeout(this.later); root.remove(); });
    this.scope.defer(session.onShape(() => this.follow()));
    this.scope.defer(options.views.onChange(() => {
      const { led } = this, { view } = session;
      if (led && (view.mode !== led.view.mode || view.storey !== led.view.storey || view.cut !== led.view.cut)) this.release();
      this.follow(true);
    }));
    this.scope.defer(session.nav.onRoom((room, how) => {
      if (how === 'tap') { if (!room) { this.release(); aside(); } else if (this.own.has(room.id)) this.enter(room.id); } else this.raise(this.marks.find((m) => !m.moment && m.room === room?.id) ?? null);
    }));
    names.addEventListener('pointerdown', (e) => this.press(e));
    names.addEventListener('wheel', (e) => { e.preventDefault(); picture.dispatchEvent(new WheelEvent('wheel', e)); }, { passive: false });
    names.addEventListener('keydown', (e) => this.key(e));
  }

  setHome(plan: HomePlan, moments: readonly Moment[], people: readonly Someone[]): void {
    const own = this.own = ownRooms(plan), rooms = plan.rooms.filter((r) => own.has(r.id)).map((r) => ({ r, area: (r.box.max[0] - r.box.min[0]) * (r.box.max[2] - r.box.min[2]) })), most = Math.max(...rooms.map(({ area }) => area));
    const mark = (id: string, room: string | null, moment: Moment | null, rank: number, element: HTMLButtonElement): Mark => ({ id, room, moment, rank, element, w: 0, h: 0, x: 0, y: 0, at: null });
    this.marks = [
      ...rooms.map(({ r, area }) => mark(`room:${r.id}`, r.id, null, area / most, h('button', { type: 'button', class: 'mark mark-room' }, h('span', null, roomName(r.name))))),
      ...moments.map((m) => mark(`moment:${m.index}`, m.room, m, m.rank, h('button', { type: 'button', class: 'mark mark-moment', 'aria-label': `${m.name}: ${m.title}`, style: m.colour && `--person:var(--chart-${m.colour})` }, h('i'), h('span', null, m.name)))),
    ];
    for (const m of this.marks) {
      const { element } = m;
      element.addEventListener('click', () => { if (m.moment) this.options.tell(m.moment, () => (m.at ? [m.x, m.y] : null)); else this.enter(m.room!); });
      element.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.raise(m); });
      element.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && document.activeElement !== element) this.raise(null); });
      // A mouse lights what it is over, not what was pressed last.
      element.addEventListener('focus', () => { this.stop(m); if (element.matches(':focus-visible')) this.raise(m); });
      element.addEventListener('blur', () => this.raise(null));
    }
    fill(this.names, ...this.marks.map((m) => m.element));
    this.raised = this.held = this.led = null;
    this.person = '';
    this.who.offer([{ id: '', name: 'Everyone' }, ...people]);
    this.who.check('');
    this.filter.hidden = people.length < 2;
    this.forms = new Map();
    this.stop(this.marks[0] ?? null);
    this.follow(true);
  }

  /** Keeps the first of some moments that can be seen in front, and its room lit, while it is told about; none lets go of it. */
  hold(stops: readonly number[]): void {
    const { open } = this, all = stops.flatMap((stop) => this.marks.filter((m) => m.moment?.index === stop));
    this.held = (open && all.find((m) => m.at && this.seen(open, m))) ?? all[0] ?? null;
    this.raise(null);
    this.follow(true);
  }

  /** Puts a room in front, if it can be seen. It stays there until the home is shown in another way or someone taps beside it. */
  lead(room: string): void {
    const { view } = this.options.session, mark = this.marks.find((m) => !m.moment && m.room === room);
    this.led = mark ? { mark, view } : null;
    this.follow(true);
    if (mark?.at) this.raise(null); else this.led = null;
  }
  /** The room that is in front since then. */
  get leading(): string | null { return this.led?.mark.room ?? null; }
  private release(): void { this.led = null; this.raise(null); }

  /** Something else lies over the picture now. */
  refit(): void { this.taken = null; this.follow(true); }

  dispose(): void { this.scope.dispose(); }

  /** The home, when names on it are of use: a headset has its own. */
  private get open(): OpenHome | null { const { session, views } = this.options, open = session.home?.opened; return open && open.mode !== 'whole' && session.nav.mode === 'orbit' && !views.gathering && !session.immersive ? open : null; }

  /** The start card is up. */
  private get invited(): boolean { return this.options.parent.dataset.tour === 'ready'; }

  private enter(room: string): void { this.options.views.enter(room).catch(console.error); }

  /** Goes along with the home and the camera. Which names have room is looked at less often, or with `anew` right away. */
  private follow(anew = false): void {
    const { open, root } = this, was = root.hasAttribute('data-on');
    root.toggleAttribute('data-on', open !== null);
    // After a press by hand the keys stay with the page: Space goes on with the tour.
    if (!open) { if (was && root.contains(document.activeElement) && document.activeElement!.matches(':focus-visible')) this.options.left(); return; }
    this.place(open);
    const wait = EVERY - (performance.now() - this.sorted);
    if (anew || !was || wait <= 0) this.sort(open);
    else this.later ||= window.setTimeout(() => { this.later = 0; if (this.open) { this.place(this.open); this.sort(this.open); } }, wait);
  }

  private place(open: OpenHome): void {
    // Beside the start card only the people are introduced.
    const { invited, options: { camera, picture: { clientWidth: w, clientHeight: height } } } = this, rooms = new Map(open.rooms().map((r) => [r.room.id, r.at])), kept = keeps(open), p = new Vector3();
    for (const m of this.marks) {
      const { moment, element } = m, room = m.room === null ? undefined : rooms.get(m.room);
      m.at = moment ? this.placeOf(moment, open, room !== undefined, kept) : room && (!invited || m === this.led?.mark) && (open.shown.mode !== 'cut' || this.beside(open, m.room!)) ? room : null;
      if (m.at) { p.copy(m.at).project(camera); if (p.z > 1 || p.z < -1) m.at = null; }
      element.hidden = !m.at;
      if (!m.at) continue;
      m.x = (p.x + 1) / 2 * w; m.y = (1 - p.y) / 2 * height;
      element.style.transform = `translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px)`;
    }
    this.order();
  }
  private placeOf({ at, room }: Moment, open: OpenHome, standing: boolean, kept: (at: Vector3) => boolean): Vector3 | null {
    const place = new Vector3(...at), { slice } = open.partAt(place);
    if ((room !== null && !standing) || slice.shown < 0.5 || !kept(place) || (room !== null && open.shown.mode === 'cut' && !this.beside(open, room))) return null;
    place.y += slice.lift;
    return place;
  }
  /** Whether one looks into a room through the cut. */
  private beside(open: OpenHome, id: string): boolean {
    const plan = this.options.session.place!.plan, room = plan.rooms.find((r) => r.id === id)!, [axis, plane] = planeOf(open);
    return room.box.min[axis] - BESIDE < plane && room.box.max[axis] + BESIDE > plane;
  }

  /** Chooses the names that have room, the largest rooms first. */
  private sort(open: OpenHome): void {
    const { marks, person, held, options: { picture } } = this;
    this.sorted = performance.now();
    if (!this.taken) { this.taken = this.covered(); this.dot = parseFloat(getComputedStyle(this.root).getPropertyValue('--dot')); }
    const { taken, dot } = this;
    for (const m of marks) if (m.w === 0 && !m.element.hidden) { m.w = m.element.offsetWidth; m.h = m.element.offsetHeight; }
    const led = this.led?.mark, labels = marks.filter((m) => m.at && (m === held || m === led || ((person === '' || !m.moment || m.moment.person === person) && this.seen(open, m)))).map((m): Label => ({ id: m.id, x: m.x, y: m.y, w: m.w, h: m.h, dot: m.moment ? dot : 0, rank: m.rank + (m === held ? 10 : m === led ? 5 : m.moment && person !== '' ? 2 : 0) }));
    this.forms = arrange(labels, { x0: 4, y0: 4, x1: picture.clientWidth - 4, y1: picture.clientHeight - 4 }, taken, this.forms);
    for (const m of marks) m.element.dataset.form = this.forms.get(m.id) ?? 'off';
  }
  /** Whether nothing of the home is in front of it. Behind another room it could not be tapped either. */
  private seen(open: OpenHome, { room, at }: Mark): boolean {
    const { viewer } = this.options.session.nav, way = at!.clone().sub(viewer), far = way.length(), ray = new Ray(viewer.clone(), way.normalize());
    return room === null ? open.pick(ray, far - CLOSE_BY) === null : open.pick(ray)?.id === room;
  }
  private covered(): Box[] {
    return [...this.options.parent.querySelectorAll(this.options.cover), this.filter].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => ({ x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }));
  }

  /** Brings a name to the front, whether it has room or not, and lights its room. */
  private raise(over: Mark | null): void {
    const mark = over ?? this.held ?? this.led?.mark ?? null;
    if (mark === this.raised) return;
    this.raised?.element.removeAttribute('data-raised');
    this.raised = mark;
    mark?.element.setAttribute('data-raised', '');
    this.options.views.light(mark?.room ?? null);
  }

  /** All names are one stop for the keyboard, and the arrow keys go through those on show. Under the start card, which leads to the same people, they are none. */
  private stop(mark: Mark | null): void { this.entry = mark; this.order(); }
  private order(): void {
    const { within, entry } = this, to = this.invited ? null : within.find((m) => m === entry) ?? within[0];
    for (const m of this.marks) { const at = m === to ? 0 : -1; if (m.element.tabIndex !== at) m.element.tabIndex = at; }
  }
  /** Those the keyboard gets to. */
  private get within(): Mark[] { return this.marks.filter((m) => !m.element.hidden && (m.moment === null || this.person === '' || m.moment.person === this.person)); }
  private key(event: KeyboardEvent): void {
    const list = this.within, at = list.findIndex((m) => m.element === event.target), step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? list.length - 1 : step === undefined || at < 0 ? -1 : (at + step + list.length) % list.length;
    if (to < 0) return;
    event.preventDefault(); event.stopPropagation();
    list[to]!.element.focus({ preventScroll: true });
  }

  /** A drag that begins on a name turns the home like any other. */
  private press(down: PointerEvent): void {
    const { picture } = this.options, slip = down.pointerType === 'touch' ? SLIP_TOUCH : SLIP;
    const listen = (act: 'addEventListener' | 'removeEventListener'): void => { window[act]('pointermove', move as EventListener); window[act]('pointerup', end as EventListener); window[act]('pointercancel', end as EventListener); };
    const end = (e: PointerEvent): void => { if (e.pointerId === down.pointerId) listen('removeEventListener'); };
    const move = (e: PointerEvent): void => {
      if (e.pointerId !== down.pointerId || Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < slip) return;
      listen('removeEventListener');
      this.raise(null);
      picture.dispatchEvent(new PointerEvent('pointerdown', down));
    };
    listen('addEventListener');
  }
}

const AXES = { x: 0, y: 1, z: 2 } as const;
/** The plane that cuts the home: its axis and its place on it. */
function planeOf(open: OpenHome): [0 | 1 | 2, number] {
  const { axis, at }: HomeCut = open.shown.cut ?? { axis: 'x', at: 0.5 }, { min, max } = open.bounds();
  return [AXES[axis], min[axis] + (max[axis] - min[axis]) * at];
}
/** Whether a place is on the side of the cut that still stands. */
function keeps(open: OpenHome): (at: Vector3) => boolean {
  if (open.shown.mode !== 'cut') return () => true;
  const [axis, plane] = planeOf(open), flip = open.shown.cut?.flip === true;
  return (at) => (flip ? at.getComponent(axis) >= plane : at.getComponent(axis) <= plane);
}
