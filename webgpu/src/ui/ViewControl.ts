import type { Box3 } from 'three/webgpu';
import type { HomeSession } from '../app/HomeSession';
import { wholeAt } from '../app/outlook';
import type { Look, Views } from '../app/Views';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { Spring, homeTop, type HomeCut, type HomeView } from '../scene/OpenHome';
import type { HomePlan, PlanRoom } from '../scene/plan';
import { LIGHTING_PRESETS, type LightingPreset } from '../scene/SkyAndLightingSystem';
import { DAY, hourOf, onDome, shareAt, shareOf, type Dome } from './arc';
import { button, choice, h, icon, tapOrClick } from './dom';
import { cutAt, faceAt, littleFaces, littlePlan, placeOf, reachOf, skyAt, type Face, type LittlePlan, type LittlePose } from './littleHouse';
import { clock, floorNames, ownRooms, roomName, theFloor, type What } from './words';

const LOOKS: readonly { id: Look; name: string }[] = [{ id: 'whole', name: 'Outside' }, { id: 'dollhouse', name: 'Dollhouse' }, { id: 'floors', name: 'Floors' }, { id: 'cut', name: 'Cut' }, { id: 'walk', name: 'Walk' }];
const TICKS: readonly { id: LightingPreset; name: string }[] = [{ id: 'overcast-morning', name: 'Overcast morning' }, { id: 'bright-midday', name: 'Bright midday' }, { id: 'golden-hour', name: 'Golden hour' }, { id: 'blue-hour', name: 'Blue hour' }, { id: 'rainy-afternoon', name: 'Rainy afternoon' }];

/** Metres between the parted floors of the little house, how much farther its roof goes, and how high it rises while it fades. */
const APART = 2.9, LEAST_APART = 1.2, ROOF_APART = 0.8, AWAY = 5;
/** Height of a wall that makes way, and one above every wall. */
const STUB = 0.32, FULL = 3.4;
const FACING = 0.3;
/** Pixels: how wide the band of the day is, and how close to it a finger takes hold of the sun. */
const BAND = 7, HOLD = 20;
/** Pixels a pointer may move in a tap. */
const TAP = 6;
/** How far, as a share, floors are pulled apart until they part by themselves; and metres for a roof. */
const PULLED = 0.4;
/** Milliseconds between two pictures of the folded house while the camera moves. */
const LAZY = 240;

/** The little house as it stands and moves: with the springs of the big one, over shorter ways. */
class Model {
  readonly parts: { lift: Spring; shown: Spring }[];
  readonly cut = new Spring(1.1, 1.1, 9, 0.95);
  /** Pixels for a metre. */
  readonly scale = new Spring(1, 1, 9, 0.95);
  axis: HomeCut['axis'] = 'x';
  flip = false;
  /** How far the home itself reaches, known once it has been opened: some of its porches are not drawn. */
  reach: Box3 | null = null;
  private readonly walls = [0, 1, 2, 3].map(() => new Spring(FULL));
  private readonly focus = new Spring(0, 0, 9, 0.95);
  private room: string | null = null;
  private open = false;

  constructor(readonly house: LittlePlan) { this.parts = house.storeys.flatMap(() => [0, 1].map(() => ({ lift: new Spring(0), shown: new Spring(1, 1, 8, 0.95) }))); }

  /** `room`: pixels the picture has to the sides, up and down. */
  send({ mode, storey, cut, room = null }: HomeView, space: { side: number; up: number; down: number }): void {
    const { house, parts } = this, n = house.storeys.length, last = n - 1, top = mode === 'dollhouse' ? Math.min(storey ?? house.home, last) : last, high = house.top - house.ground;
    const flat = reachOf(house, house.top), scale = Math.min(space.side / flat.side, space.down / flat.down, space.up / flat.up), spare = (space.up / scale - flat.up) / 0.83, floors = house.storeys[last]!.lifted + 1, apart = Math.min(APART, Math.max(LEAST_APART, (spare - ROOF_APART) / floors));
    this.open = mode === 'dollhouse' || mode === 'floors';
    this.scale.target = mode === 'floors' ? Math.min(scale, space.up / reachOf(house, house.ground + high + apart * floors + ROOF_APART).up) : scale;
    if (this.scale.value === 1) this.scale.settle();
    parts.forEach(({ lift, shown }, i) => {
      const own = i >> 1, lid = i % 2 === 1, gone = mode === 'dollhouse' && (lid || own > top);
      lift.target = mode === 'floors' ? (house.storeys[own]!.lifted + (lid ? 1 : 0)) * apart + (lid && house.storeys[own]!.next < 0 ? ROOF_APART : 0) : gone ? AWAY + Math.max(0, own - top) : 0;
      shown.target = gone ? 0 : 1;
    });
    if (mode === 'cut' && cut) {
      const { axis, at, flip = false } = cut;
      if (axis !== this.axis || flip !== this.flip) { this.axis = axis; this.flip = flip; this.cut.value = 1.1; }
      this.cut.target = flip ? 1 - at : at;
    } else this.cut.target = 1.1;
    if (room) this.room = room;
    this.focus.target = room && mode !== 'whole' ? 1 : 0;
  }
  /** Metres at which a cut stands that lies a share of the way through the home. */
  plane(axis: HomeCut['axis'], share: number): number { const { house, reach } = this; return reach && axis !== 'y' ? reach.min[axis] + (reach.max[axis] - reach.min[axis]) * share : cutAt(house, axis, share); }
  /** `azimuth`: where it is seen from. Returns whether anything moves. */
  step(seconds: number, azimuth: number, atOnce: boolean): boolean {
    const s = Math.sin(azimuth) * 0.83, c = Math.cos(azimuth) * 0.83, springs = [...this.parts.flatMap(({ lift, shown }) => [lift, shown]), ...this.walls, this.focus, this.cut, this.scale];
    [c, s, -c, -s].forEach((facing, i) => { const wall = this.walls[i]!; wall.target = this.open && facing > FACING - (wall.target < FULL ? 0.12 : 0) ? STUB : FULL; });
    let moving = false;
    for (const spring of springs) { if (atOnce) spring.settle(); moving = spring.step(seconds) || moving; }
    return moving;
  }
  pose(azimuth: number, hour: number, overcast: number): LittlePose {
    const at = this.flip ? 1 - this.cut.value : this.cut.value, on = this.cut.value < 1.05;
    return {
      azimuth, hour, overcast, parts: this.parts.map(({ lift, shown }) => ({ lift: Math.max(0, lift.value), shown: Math.min(1, Math.max(0, shown.value)) })), walls: this.walls.map(({ value }) => (value > FULL - 0.02 ? Infinity : Math.max(0, value))),
      cut: on ? { axis: this.axis, at: this.plane(this.axis, at), flip: this.flip } : null, room: this.room, focus: Math.min(1, Math.max(0, this.focus.value)),
    };
  }
}

interface Hold { kind: 'sun' | 'knife' | 'house'; id: number; x: number; y: number; face: Face | null; moved: boolean }

/** The home as a toy under an arc of sky: whatever is done to it is done to the home. Beneath it the same ways to look, by name. On a phone it is a button until it is opened. */
export class ViewControl implements Disposable {
  readonly card: HTMLElement;
  readonly opener: HTMLButtonElement;
  private readonly scope = new ResourceScope();
  private readonly canvas = h('canvas', { class: 'toy-picture', 'aria-hidden': 'true' });
  private readonly small = h('canvas', { width: 1, height: 1, 'aria-hidden': 'true' });
  private readonly stage: HTMLElement;
  private readonly time = h('output', { class: 'toy-clock' });
  private readonly sun: HTMLElement;
  private readonly knife: HTMLElement;
  private readonly ticks = new Map<LightingPreset, HTMLButtonElement>();
  private readonly looks = choice('How the home is shown', 'segment toy-looks', (id) => this.views.choose(id as Look));
  private readonly floors = choice('Storey', 'segment toy-floors', (id) => this.views.storey(Number(id)));
  private readonly way = h('span', { class: 'toy-way' });
  private readonly slicing: HTMLElement;
  private readonly flipper: HTMLButtonElement;
  private readonly hint = h('p', { class: 'toy-hint' });
  private readonly session: HomeSession;
  private plan: HomePlan | null = null;
  private what: What = 'home';
  private own: ReadonlySet<string> = new Set();
  private model: Model | null = null;
  private faces: Face[] = [];
  private held: Hold | null = null;
  private over: Face | null = null;
  private room: PlanRoom | null = null;
  private dome: Dome = { x: 0, y: 0, rx: 1, ry: 1 };
  /** The stage, and how far down in it the middle of the ground is. */
  private size = { w: 0, h: 0, foot: 0 };
  private frame = 0;
  private late = 0;
  private last = 0;
  private wide = true;

  /** `moved` runs when the card has opened or closed. */
  constructor(private readonly views: Views, session: HomeSession, private readonly moved: () => void) {
    this.session = session;
    this.sun = h('div', { class: 'toy-sun', role: 'slider', tabindex: 0, 'aria-label': 'Hour of the day', 'aria-valuemin': DAY.from, 'aria-valuemax': DAY.to });
    this.sun.innerHTML = '<svg viewBox="0 0 44 44" aria-hidden="true"><g class="toy-day"><path d="M22 4v5M22 35v5M4 22h5M35 22h5M9.300 9.300l3.500 3.500M31.200 31.200l3.500 3.500M9.300 34.700l3.500-3.500M31.200 12.800l3.500-3.500"/><circle cx="22" cy="22" r="10"/></g><g class="toy-night"><circle cx="22" cy="22" r="13"/><path d="M25.500 12.900a9.700 9.700 0 1 0 5.700 13.600 8.600 8.600 0 0 1-5.700-13.600z"/></g></svg>';
    this.knife = h('div', { class: 'toy-knife', role: 'slider', tabindex: 0, 'aria-label': 'Where the home is cut', 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', null, icon('knife')));
    this.stage = h('div', { class: 'toy-stage' }, this.canvas, this.time,
      ...TICKS.map(({ id, name }) => { const b = h('button', { type: 'button', class: 'toy-tick', 'aria-label': name, title: name, 'aria-pressed': 'false', on: { click: () => session.setTime(id) } }); this.ticks.set(id, b); return b; }), this.sun, this.knife,
      button({ icon: 'more', label: 'Fold away', class: 'tool toy-fold', press: () => this.fold(false) }));
    this.slicing = h('div', { class: 'toy-slicing' }, this.way, button({ icon: 'turn', label: 'Turn', text: true, press: () => views.turn() }), this.flipper = button({ icon: 'flip', label: 'Flip', text: true, press: () => views.flip() }));
    this.card = h('section', { class: 'toy glass', 'aria-label': 'The home and its sky' }, this.stage, h('div', { class: 'toy-row' }, this.floors.element, this.slicing, this.hint), this.looks.element);
    this.opener = h('button', { type: 'button', class: 'toy-open glass', 'aria-label': 'Views and time of day', title: 'Views and time of day', 'aria-expanded': 'false', on: { click: () => this.fold(!this.open) } }, this.small);
    this.scope.defer(() => { cancelAnimationFrame(this.frame); window.clearTimeout(this.late); this.card.remove(); this.opener.remove(); });

    this.stage.addEventListener('pointerdown', (e) => this.take(e));
    this.stage.addEventListener('pointermove', (e) => this.drag(e));
    for (const type of ['pointerup', 'pointercancel'] as const) this.stage.addEventListener(type, (e) => this.drop(e, type === 'pointerup'));
    this.stage.addEventListener('pointerleave', () => this.point(null));
    this.sun.addEventListener('keydown', (e) => this.keys(e, session.hour, DAY.from, DAY.to, 0.25, 1, (v) => session.setTime(v)));
    this.knife.addEventListener('keydown', (e) => this.keys(e, views.look === 'cut' ? views.cut.at : wholeAt(views.cut), 0, 1, 0.02, 0.1, (at) => this.slice(at, true)));
    const observer = new ResizeObserver(() => this.fit());
    observer.observe(this.stage);
    this.scope.defer(() => observer.disconnect());
    this.scope.defer(session.onLight(() => this.showTime()));
    this.scope.defer(views.onChange(() => this.show()));
    this.scope.defer(session.nav.onMove(() => this.turned()));
    const screen = window.matchMedia('(min-width: 768px) and (min-height: 501px)'), wide = (): void => { this.wide = screen.matches; this.fold(this.wide); };
    this.scope.listen(screen, 'change', wide);
    wide();
    this.showTime();
  }

  get open(): boolean { return !this.card.hidden; }

  /** Opens the card, or folds it into its button. */
  fold(open: boolean): void {
    const inside = this.card.contains(document.activeElement);
    this.card.hidden = !open;
    this.opener.hidden = open && this.wide;
    this.opener.setAttribute('aria-expanded', String(open));
    if (open && !this.wide) this.focus();
    if (!open && inside) this.opener.focus({ preventScroll: true });
    this.moved();
    this.fit();
    this.views.cover(open && !this.wide);
  }
  /** Gives the keyboard to what folds it away. */
  focus(): void { this.stage.querySelector<HTMLElement>('.toy-fold')?.focus({ preventScroll: true }); }
  /** Closes it where it lies over the home. Returns whether it did. */
  close(): boolean { if (this.wide || !this.open) return false; this.fold(false); return true; }

  setHome(plan: HomePlan, what: What): void {
    const names = floorNames(plan.storeys);
    for (const [element, label] of [[this.card, `The ${what} and its sky`], [this.looks.element, `How the ${what} is shown`], [this.knife, `Where the ${what} is cut`]] as const) element.setAttribute('aria-label', label);
    this.plan = plan;
    this.what = what;
    this.own = ownRooms(plan);
    this.model = new Model(littlePlan(plan));
    this.looks.offer(LOOKS.filter(({ id }) => id !== 'floors' || plan.storeys.length > 1));
    // The floors of neighbours in the same block are not on show.
    this.floors.offer(names.map(({ name, short }, i) => ({ id: String(i), name, short, disabled: plan.storeys[i]!.empty === true })));
    this.fit();
    this.show();
    this.model.step(0, this.azimuth, true);
  }
  /** The room the visitor is in. */
  setRoom(id: string | null): void {
    const room = this.plan?.rooms.find((r) => r.id === id) ?? null;
    if (room === this.room) return;
    this.room = room;
    if (this.views.look === 'walk') this.show();
  }

  dispose(): void { this.scope.dispose(); }

  // ---- what it shows ----

  private get azimuth(): number { return this.session.nav.view.yaw; }
  /** The one a room is on; for someone outside, that of the front door. */
  private storeyOf(room: PlanRoom | null): number {
    const { storeys } = this.plan!, i = room ? storeys.findIndex((s) => s.levels.includes(room.level)) : this.model!.house.door?.storey ?? -1;
    return i < 0 || storeys[i]!.empty ? homeTop(storeys) : i;
  }

  /** Goes along with the home. */
  private show(): void {
    const { model, plan, views, session } = this;
    if (!model || !plan) return;
    model.reach = session.home?.opened?.bounds() ?? model.reach;
    const { look } = views, { view } = session, several = plan.storeys.filter((s) => !s.empty).length > 1, walk = look === 'walk';
    // From within it is a map: the storey one is on, seen from above.
    model.send(walk ? { mode: 'dollhouse', storey: this.storeyOf(this.room) } : view, { side: this.dome.rx - 16, up: this.size.foot - this.dome.y + this.dome.ry - 24, down: this.size.h - this.size.foot - 2 });
    this.looks.check(look);
    this.floors.check(look === 'dollhouse' ? String(view.storey ?? homeTop(plan.storeys)) : null);
    this.floors.element.hidden = !(several && (look === 'dollhouse' || look === 'floors'));
    this.slicing.hidden = look !== 'cut'; this.flipper.hidden = views.cut.axis === 'y';
    this.hint.hidden = !this.floors.element.hidden || !this.slicing.hidden;
    const { axis } = views.cut, way = this.way.textContent = axis === 'y' ? 'From above' : axis === views.through ? 'From the front' : 'From the side', at = Math.round(views.cut.at * 100);
    this.knife.setAttribute('aria-valuenow', String(look === 'cut' ? at : wholeAt(views.cut) * 100));
    this.knife.setAttribute('aria-valuetext', look === 'cut' ? `${way}, ${at} percent` : 'Not cut');
    this.say();
    this.ask();
  }
  private say(): void {
    const { look } = this.views, offer = this.over && this.offer(this.over);
    this.hint.textContent = offer ? offer.text : look === 'walk' ? (this.room ? `You are in: ${roomName(this.room.name)}` : 'You are outside') : `${tapOrClick()} ${look === 'dollhouse' ? 'a room to go in' : 'the roof, a floor or the door'}`;
  }

  private showTime(): void {
    const { hour, time } = this.session, text = clock(hour);
    this.time.textContent = text;
    this.sun.setAttribute('aria-valuenow', String(Math.round(hour * 100) / 100));
    this.sun.setAttribute('aria-valuetext', text);
    this.sun.dataset.night = String(skyAt(hour).height < -2);
    for (const [id, b] of this.ticks) b.setAttribute('aria-pressed', String(id === time));
    this.ask();
  }

  private fit(): void {
    const { clientWidth: w, clientHeight: height } = this.stage;
    if (w > 0) {
      const y = height - Math.min(58, height * 0.27), dpr = Math.min(2, window.devicePixelRatio);
      this.size = { w, h: height, foot: y - (y - 22) * 0.15 };
      this.dome = { x: w / 2, y, rx: Math.min(w / 2 - 22, (y - 22) * 1.15), ry: y - 22 };
      this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(height * dpr);
      for (const { id } of TICKS) { const [x, up] = onDome(this.dome, shareOf(LIGHTING_PRESETS[id].weather.hour)), b = this.ticks.get(id)!; b.style.translate = `${x - 22}px ${up - 22}px`; b.style.setProperty('--turn', `${(shareOf(LIGHTING_PRESETS[id].weather.hour) - 0.5) * 180}deg`); }
    }
    this.show();
  }

  private turned(): void {
    if (this.session.immersive) return;
    if (this.open) this.ask();
    else if (!this.late) this.late = window.setTimeout(() => { this.late = 0; this.ask(); }, LAZY);
  }
  private ask(): void { this.frame ||= requestAnimationFrame((now) => this.tick(now)); }
  private tick(now: number): void {
    const { model } = this, seconds = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.frame = 0;
    this.last = now;
    if (!model) return;
    const moving = model.step(seconds, this.azimuth, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (this.open) this.draw(model);
    if (!this.opener.hidden) this.sketch(model);
    if (moving) this.ask();
  }

  // ---- drawing ----

  private get overcast(): number { return this.session.lighting?.overcast ?? 0; }

  private draw(model: Model): void {
    const { canvas, size: { w, h: height, foot }, dome, session: { hour } } = this, g = canvas.getContext('2d')!, dpr = canvas.width / w, sky = skyAt(hour, this.overcast), { x, y, rx, ry } = dome;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, height);
    const within = BAND / 2 + 5, shade = g.createLinearGradient(0, y - ry, 0, y);
    shade.addColorStop(0, sky.top); shade.addColorStop(1, sky.horizon);
    g.beginPath(); g.ellipse(x, y, rx - within, ry - within, 0, Math.PI, 0); g.closePath();
    g.fillStyle = shade; g.fill();
    if (sky.night > 0.4) for (let i = 0; i < 26; i++) { const a = i * 2.399, r = Math.sqrt((i + 0.6) / 27) * 0.94, sx = x + Math.cos(a) * r * (rx - within), sy = y - Math.abs(Math.sin(a)) * r * (ry - within); g.globalAlpha = (sky.night - 0.4) / 0.6 * (i % 3 ? 0.5 : 0.95) * (1 - this.overcast); g.fillStyle = '#fff'; g.fillRect(sx, sy, i % 3 ? 1 : 1.6, i % 3 ? 1 : 1.6); }
    g.globalAlpha = 1;
    // The day from dawn to night, in the colors the sky has at its hours.
    g.lineWidth = BAND; g.lineCap = 'butt';
    for (let i = 0; i < BANDS.length; i++) { g.strokeStyle = BANDS[i]!; g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI * (1 + i / BANDS.length), Math.PI * (1 + Math.min(1, (i + 1.25) / BANDS.length))); g.stroke(); }

    const { house, scale: { value: k } } = model, pose = model.pose(this.azimuth, hour, this.overcast);
    this.faces = littleFaces(house, pose);
    this.fill(g, this.faces, x, foot, k);
    if (this.over) { g.fillStyle = 'rgb(255 255 255 / .26)'; g.beginPath(); for (const face of this.faces) if (this.same(face)) trace(g, face.points, x, foot, k); g.fill(); }
    this.place(g, model, pose, x, foot, k);
    if (this.views.look === 'walk') this.mark(g, model, x, foot, k);
    const [sx, sy] = onDome(dome, shareOf(hour));
    this.sun.style.translate = `${(sx - 22).toFixed(1)}px ${(sy - 22).toFixed(1)}px`;
  }

  /** The folded house: the same one in a window of sky. */
  private sketch(model: Model): void {
    const { small, session: { hour } } = this, w = small.clientWidth, height = small.clientHeight, dpr = Math.min(2, window.devicePixelRatio);
    if (w === 0) return;
    if (small.width !== Math.round(w * dpr)) { small.width = Math.round(w * dpr); small.height = Math.round(height * dpr); }
    const g = small.getContext('2d')!, sky = skyAt(hour, this.overcast), shade = g.createLinearGradient(0, 0, 0, height), faces = littleFaces(model.house, model.pose(this.azimuth, hour, this.overcast)), { side, up, down } = reachOf(model.house, Math.max(...faces.map((f) => -f.points[1]!)) / 0.83 + model.house.ground), k = Math.min((w / 2 - 2) / side, (height - 5) / (up + down));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    shade.addColorStop(0, sky.top); shade.addColorStop(1, sky.horizon);
    g.fillStyle = shade; g.fillRect(0, 0, w, height);
    this.fill(g, faces, w / 2, height - 2 - down * k, k);
  }

  private fill(g: CanvasRenderingContext2D, faces: readonly Face[], x: number, y: number, k: number): void {
    g.lineJoin = 'round'; g.lineWidth = 0.7;
    for (let i = 0; i < faces.length;) {
      const { fill, shown } = faces[i]!;
      g.beginPath();
      // Faces of one look are one, so shadows that lie on each other do not darken twice.
      do trace(g, faces[i++]!.points, x, y, k); while (i < faces.length && faces[i]!.fill === fill && faces[i]!.shown === shown);
      g.globalAlpha = shown; g.fillStyle = fill; g.fill();
      if (shown === 1) { g.strokeStyle = fill; g.stroke(); }
    }
    g.globalAlpha = 1;
  }

  /** The knife: at rest beside the house, or at the edge of the plane it cuts along. */
  private place(g: CanvasRenderingContext2D, model: Model, { cut }: LittlePose, x: number, y: number, k: number): void {
    const { house } = model, axis = this.views.cut.axis, on = this.views.look === 'cut', at = on ? this.views.cut.at : null, [px, py] = this.along(model, axis, at);
    if (cut) {
      const { lot, ground, top } = house, a = 1.6, [x0, x1, z0, z1] = [lot.x0 + a, lot.x1 - a, lot.z0 + a, lot.z1 - a], corners = cut.axis === 'x' ? [[cut.at, ground, z0], [cut.at, ground, z1], [cut.at, top + 1, z1], [cut.at, top + 1, z0]] : cut.axis === 'z' ? [[x0, ground, cut.at], [x1, ground, cut.at], [x1, top + 1, cut.at], [x0, top + 1, cut.at]] : [[x0, cut.at, z0], [x1, cut.at, z0], [x1, cut.at, z1], [x0, cut.at, z1]];
      g.beginPath();
      trace(g, corners.flatMap(([cx, cy, cz]) => placeOf(house, this.azimuth, [cx!, cy!, cz!])), x, y, k);
      g.fillStyle = 'rgb(10 99 88 / .1)'; g.fill();
      g.strokeStyle = 'rgb(10 99 88 / .7)'; g.lineWidth = 1.2; g.stroke();
    }
    this.knife.style.translate = `${(x + px * k - 22).toFixed(1)}px ${(y + py * k - 22).toFixed(1)}px`;
    this.knife.dataset.on = String(on);
  }
  /** On paper, where the knife is for a place of the cut; null where it rests, at the end from which it would cut something off. */
  private along(model: Model, axis: HomeCut['axis'], share: number | null): [number, number] {
    const { house } = model, { lot, ground, top } = house, a = this.azimuth, place = (x: number, y: number, z: number): [number, number] => placeOf(house, a, [Math.min(lot.x1, Math.max(lot.x0, x)), y, Math.min(lot.z1, Math.max(lot.z0, z))]), at = share === null ? null : model.plane(axis, share), low = wholeAt(this.views.cut) === 0;
    if (axis === 'y') { const corner = ([[lot.x0, lot.z0], [lot.x1, lot.z0], [lot.x1, lot.z1], [lot.x0, lot.z1]] as const).map(([x, z]) => ({ x, z, at: place(x, ground, z)[0] })).reduce((p, q) => (q.at > p.at ? q : p)); return place(corner.x, at ?? (low ? ground : top + 1.5), corner.z); }
    return axis === 'x' ? place(at ?? (low ? lot.x0 : lot.x1), ground, Math.cos(a) > 0 ? lot.z1 : lot.z0) : place(Math.sin(a) > 0 ? lot.x1 : lot.x0, ground, at ?? (low ? lot.z0 : lot.z1));
  }

  /** Where the visitor stands, and which way they look: up, for the map turns with them. */
  private mark(g: CanvasRenderingContext2D, model: Model, x: number, y: number, k: number): void {
    const { nav: { viewer: v } } = this.session, floor = this.room?.box.min[1] ?? model.house.ground, [px, py] = placeOf(model.house, this.azimuth, [v.x, floor, v.z]), inside = (at: number, most: number): number => Math.min(most - 12, Math.max(12, at)), cx = inside(x + px * k, this.size.w), cy = inside(y + py * k, this.size.h), beam = g.createRadialGradient(cx, cy, 4, cx, cy, 30);
    beam.addColorStop(0, 'rgb(10 99 88 / .55)'); beam.addColorStop(1, 'rgb(10 99 88 / 0)');
    g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 30, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); g.closePath(); g.fillStyle = beam; g.fill();
    g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fillStyle = '#0a6358'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke();
  }

  // ---- what a hand does ----

  private at({ clientX, clientY }: PointerEvent): [number, number] { const { left, top } = this.stage.getBoundingClientRect(); return [clientX - left, clientY - top]; }
  private faceUnder([x, y]: [number, number]): Face | null { const k = this.model?.scale.value ?? 1; return faceAt(this.faces, (x - this.dome.x) / k, (y - this.size.foot) / k); }
  private same(face: Face): boolean { const { over } = this; return !!over && over.part === face.part && over.storey === face.storey && (over.part !== 'storey' || !this.model?.house.storeys[over.storey] || this.views.look !== 'dollhouse' || over.room === face.room); }

  /** What a tap on a part does, with the words for it. */
  private offer({ part, storey, room }: Face): { text: string; act(): void } | null {
    const { views, plan } = this, { look } = views, storeys = plan!.storeys, open = storeys[storey] && !storeys[storey]!.empty, name = open && theFloor(floorNames(storeys)[storey]!.name);
    const show = (text: string, act: () => void): { text: string; act(): void } => ({ text, act });
    if (part === 'door') return look === 'walk' ? null : show('Walk in', () => views.walk());
    if (part === 'ground' || part === 'tree') return look === 'whole' ? null : show(look === 'walk' ? 'Go outside' : `Close the ${this.what}`, () => views.choose('whole'));
    if (part === 'roof') return show('Lift the roof', () => views.choose('dollhouse'));
    if (part === 'storey' && (look === 'dollhouse' || look === 'walk')) {
      const inside = room && this.own.has(room) && plan!.rooms.find((r) => r.id === room);
      if (inside) return show(`Go to: ${roomName(inside.name)}`, () => { views.enter(inside.id).catch(console.error); });
      return look === 'dollhouse' && name && storey !== (this.session.view.storey ?? homeTop(storeys)) ? show(`Open ${name}`, () => views.storey(storey)) : null;
    }
    if (part === 'storey' && look === 'floors') return name ? show(`Open ${name}`, () => views.storey(storey)) : null;
    return part === 'storey' ? (storeys.length > 1 ? show('Lift the floors apart', () => views.choose('floors')) : show('Lift the roof', () => views.choose('dollhouse'))) : null;
  }

  private point(face: Face | null): void {
    const over = face && this.offer(face) ? face : null, { over: before } = this;
    if (before?.part === over?.part && before?.storey === over?.storey && before?.room === over?.room) return;
    this.over = over;
    this.stage.classList.toggle('pointing', over !== null);
    if (this.views.look === 'dollhouse' || this.views.look === 'floors') this.views.light(over?.room ?? null);
    this.say();
    this.ask();
  }

  private take(event: PointerEvent): void {
    if (event.button !== 0 || this.held || !(event.target instanceof Element) || event.target.closest('button')) return;
    const at = this.at(event), { dome } = this, [rx, ry] = onDome(dome, shareAt(dome, ...at)), near = event.target.closest('.toy-knife') ? 'knife' : event.target.closest('.toy-sun') || (Math.hypot(at[0] - rx, at[1] - ry) < HOLD && at[1] < dome.y) ? 'sun' : 'house';
    this.held = { kind: near, id: event.pointerId, x: at[0], y: at[1], face: near === 'house' ? this.faceUnder(at) : null, moved: false };
    this.stage.setPointerCapture(event.pointerId);
    if (near === 'sun') { this.sun.focus({ preventScroll: true }); this.shine(at); } else if (near === 'knife') this.knife.focus({ preventScroll: true });
    event.preventDefault();
  }
  private drag(event: PointerEvent): void {
    const { held, model } = this, at = this.at(event);
    if (!held || held.id !== event.pointerId) { if (!held && event.pointerType === 'mouse') this.point(event.target instanceof Element && event.target.closest('button, .toy-sun, .toy-knife') ? null : this.faceUnder(at)); return; }
    held.moved ||= Math.hypot(at[0] - held.x, at[1] - held.y) > TAP;
    if (held.kind === 'sun') this.shine(at);
    else if (held.kind === 'knife' && held.moved && model) this.slice(this.shareOf(model, at));
    else if (held.kind === 'house' && held.moved && model) this.pull(model, held, at);
  }
  private drop(event: PointerEvent, done: boolean): void {
    const { held } = this;
    if (!held || held.id !== event.pointerId) return;
    this.held = null;
    if (held.kind === 'knife') { if (!held.moved && done) { if (this.views.look === 'cut') this.views.flip(); else this.views.choose('cut'); } else if (this.views.look === 'cut' && Math.abs(this.views.cut.at - wholeAt(this.views.cut)) < 0.005) this.views.choose('whole'); }
    else if (held.kind === 'house' && done && !held.moved && held.face) this.offer(held.face)?.act();
    this.show();
  }
  private shine(at: [number, number]): void { this.session.setTime(Math.round(hourOf(shareAt(this.dome, ...at)) * 60) / 60); }
  private slice(at: number, stepping = false): void { this.views.slice({ ...this.views.cut, at }, stepping); }
  /** How far through the home a finger is that moves the knife. */
  private shareOf(model: Model, [px, py]: [number, number]): number {
    const { cut, cut: { axis } } = this.views, k = model.scale.value, [ax, ay] = this.along(model, axis, 0), [bx, by] = this.along(model, axis, 1), x = (px - this.dome.x) / k - ax, y = (py - this.size.foot) / k - ay, dx = bx - ax, dy = by - ay, long = dx * dx + dy * dy;
    return long < 0.5 ? cut.at : Math.min(cut.flip ? 0.98 : 1, Math.max(cut.flip ? 0 : 0.02, (x * dx + y * dy) / long));
  }
  /** Lifts the roof or parts the floors along with the finger, until they go by themselves. */
  private pull(model: Model, held: Hold, [, y]: [number, number]): void {
    const { look } = this.views, part = held.face?.part, up = (held.y - y) / model.scale.value, n = model.house.storeys.length;
    if (part !== 'roof' && part !== 'storey' || (look !== 'whole' && look !== 'floors')) return;
    const roof = part === 'roof' || n === 1, full = roof ? AWAY : APART, share = Math.min(1, Math.max(0, look === 'whole' ? up / full : 1 + up / full));
    if (look === 'whole' && share > PULLED) { this.held = null; this.views.choose(roof ? 'dollhouse' : 'floors'); return; }
    if (look === 'floors' && share < 1 - PULLED) { this.held = null; this.views.choose('whole'); return; }
    model.parts.forEach(({ lift }, i) => { const own = i >> 1, lid = i % 2 === 1; lift.value = roof && look === 'whole' ? (lid && own === n - 1 ? share * AWAY : 0) : ((model.house.storeys[own]!.lifted + (lid ? 1 : 0)) * APART + (lid && model.house.storeys[own]!.next < 0 ? ROOF_APART : 0)) * share; });
    this.ask();
  }

  private keys(event: KeyboardEvent, now: number, from: number, to: number, step: number, leap: number, set: (value: number) => void): void {
    const by = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: leap, PageDown: -leap }[event.key], value = event.key === 'Home' ? from : event.key === 'End' ? to : by === undefined ? null : now + by;
    if (value === null) return;
    event.preventDefault(); event.stopPropagation();
    set(Math.min(to, Math.max(from, value)));
  }
}

const trace = (g: CanvasRenderingContext2D, p: readonly number[], x: number, y: number, k: number): void => { g.moveTo(x + p[0]! * k, y + p[1]! * k); for (let i = 2; i < p.length; i += 2) g.lineTo(x + p[i]! * k, y + p[i + 1]! * k); g.closePath(); };
/** Colors of the band, from dawn to night. */
const BANDS: readonly string[] = Array.from({ length: 72 }, (_, i) => { const { top, horizon } = skyAt(hourOf((i + 0.5) / 72)), a = parseInt(top.slice(1), 16), b = parseInt(horizon.slice(1), 16), mid = (shift: number): number => Math.round((a >> shift & 255) * 0.35 + (b >> shift & 255) * 0.65); return `rgb(${mid(16)} ${mid(8)} ${mid(0)})`; });
