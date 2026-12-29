import { district } from '../harbour/layout';
import type { Harbour } from '../harbour/Harbour';
import { Engine } from '../core/Engine';
import type { TierStore } from '../core/QualityManager';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { Hours } from '../life/Hours';
import { Things } from '../life/Things';
import { TourPlayer } from '../player/TourPlayer';
import { loadStories, loadStory, placeAfter, placeOf, stopFor, type Place, type Story, type StoryIndex } from '../player/story';
import { needsOf } from '../scene/FoliageImpostorSystem';
import { Nursery } from '../scene/foliage/nursery';
import { HomePlanner, PartError, PlanCanceled, PlanError } from '../scene/HomePlanner';
import type { Unpacked } from '../light/mixer';
import type { ModelSet } from '../scene/models/load';
import type { HomePlan, PlanRoom } from '../scene/plan';
import type { HomeView } from '../scene/OpenHome';
import type { PlanRequest, Planned } from '../scene/planPlace';
import { Marks } from '../ui/Marks';
import { PRESETS, StudioHUD, type HudWay } from '../ui/StudioHUD';
import { h } from '../ui/dom';
import { floorIn, ownRooms, storeys, type What } from '../ui/words';
import type { PanelContent } from '../xr/panelLayout';
import { addressOf, linkTo, readAddress, type Address, type Here } from './address';
import { Company } from './Company';
import { Cover, readPosters, type Way } from './Cover';
import { fetchSpec, FileDrop, plainly, readSpec } from './files';
import { Headset } from './Headset';
import { calm, HomeSession } from './HomeSession';
import { Theatre } from './Theatre';
import { Views, WHOLE } from './Views';
import { isSlow, lightOf, receive, sendForLight, type Connection } from './light';

export interface Stage { /** Holds the canvas and takes its gestures. */ canvas: HTMLElement; /** Lies over it: the fade. */ overlay: HTMLElement; /** Holds the walking stick, above the controls. */ sticks: HTMLElement; /** Holds the controls and the cards. */ ui: HTMLElement; cover: HTMLElement }

/** What is on show: one of the site's homes or offices, the coastal residence, or a home someone brought. */
type Showing = { kind: 'home' | 'office'; id: string } | { kind: 'coastal' } | { kind: 'own'; source: unknown; name: string; from: string | null; /** What was dropped together with its file, by name. */ files: ReadonlyMap<string, File> };

const COASTAL = 'Coastal hillside residence';
/** An upright screen is too narrow for the view its plan opens with: from higher up the sea fills a fifth of the picture, behind the pool. */
const COASTAL_UPRIGHT: HomePlan['viewpoint'] = { eye: [-17, 5.5, 2.5], target: [0, -2.2, 21] };
/** Reading localStorage itself throws where storage is blocked. */
const storage = (): TierStore | null => { try { return window.localStorage; } catch { return null; } };
/** Whether this is the first home of a visit. */
const first = (): boolean => { try { const seen = sessionStorage.getItem('homes-seen') !== null; sessionStorage.setItem('homes-seen', '1'); return !seen; } catch { return false; } };
/** The first home stands with its floors apart, turned aside by this many degrees, and comes together in this many seconds. */
const ASIDE = -30, TOGETHER = 2.5;
/** Whether an address leads into a story, or to one stop of it. */
const leadsOn = ({ family, office, beat, member, app }: Address): boolean => [family, office, beat, member, app].some((id) => id !== null);
const tell = (message: string): void => { if (window.parent !== window) window.parent.postMessage({ type: message }, location.origin); };

/** The page: reads its address, builds what it asks for, and keeps the home, the controls and the story in step. */
export class App implements Disposable {
  private harbour?: Harbour;
  readonly engine: Engine;
  readonly session: HomeSession;
  hud: StudioHUD | null = null;
  tour: TourPlayer | null = null;
  headset: Headset | null = null;
  readonly views: Views;
  private readonly scope = new ResourceScope();
  private readonly planner: HomePlanner;
  private readonly nursery: Nursery;
  private marks: Marks | null = null;
  private company: Company | null = null;
  private theatre: Theatre | null = null;
  private showing: Showing = { kind: 'coastal' };
  private stories: StoryIndex | null = null;
  /** What a home adds that shows the life of its household. */
  private things: Things | null = null;
  private hours: Hours | null = null;
  private next: Place | null = null;
  private turn = 0;
  /** A home is on its way. The address names it already, with the story it was opened for. */
  private coming = true;
  /** The graphics device was taken back. Only the page opened anew can draw again. */
  private lost = false;
  /** What the address asks of a story that did not come. It stays there, so that the page opened anew asks for it again. */
  private missed: Address | null = null;
  /** Light worked out beforehand that is on its way, or waits for a quiet moment. */
  private sent: AbortController | null = null;
  private beat: string | null = null;
  /** The room the visit began in, for as long as the visitor has not left it. */
  private began: string | null = null;
  /** The visitor chose the hour, so the next home keeps it and a link carries it. */
  private chosen = false;

  /** Resolves once the first home is on screen. Rejects when this device cannot draw one; the page then says so itself. */
  static async open(stage: Stage): Promise<App> {
    const address = readAddress(location.search), posters = readPosters(), planner = new HomePlanner((place) => posters[place]?.code ?? []), nursery = new Nursery(), cover = new Cover(stage.cover, posters);
    document.documentElement.classList.toggle('embed', address.embed);
    const id = address.office ?? address.home, what = cover.whatOf(id, address.office ? 'office' : 'home');
    cover.show(id ?? (address.family ? null : 'coastal-hillside'), id || address.family || address.spec ? null : COASTAL, what);
    planner.warm(id ?? (address.family || address.spec ? null : 'coastal-hillside'));
    nursery.warm();
    // The stories do not hold up a home, and a home does not need them.
    const stories = loadStories().catch(() => null);
    let app: App;
    try {
      const engine = await Engine.create({ container: stage.canvas, forceWebGL: address.webgl, store: storage() });
      if (address.quality !== null) engine.quality.setManual(address.quality, false);
      const session = await HomeSession.create({ engine, element: stage.canvas, overlay: stage.overlay, sticks: stage.sticks, time: address.time ?? (id || address.family ? 'bright-midday' : 'golden-hour'), embed: address.embed });
      app = new App(stage, cover, planner, nursery, engine, session);
    } catch (error) {
      planner.dispose();
      nursery.dispose();
      tell('tour:failed');
      cover.fail(`This ${what} cannot be shown in 3D here`, `The page needs WebGPU or WebGL 2, which this browser does not offer or has turned off. The ${what} and its ${what === 'office' ? 'stories' : 'story'} can also be read.`, waysFor(cover, id, what));
      throw error;
    }
    app.stories = await stories;
    if (!app.lost) await app.follow(address);
    return app;
  }

  private constructor(private readonly stage: Stage, private readonly cover: Cover, planner: HomePlanner, nursery: Nursery, engine: Engine, session: HomeSession) {
    this.engine = this.scope.own(engine);
    this.session = this.scope.own(session);
    this.planner = this.scope.own(planner);
    this.nursery = this.scope.own(nursery);
    this.views = this.scope.own(new Views(session, { stray: (inside) => this.tour?.stray(inside), refused: () => this.hud?.say('This room is too full to stand in.') }));
    this.scope.defer(engine.onError(() => {
      // A home that is on its way stops there, or it would take the card away and leave an empty picture.
      this.lost = true;
      this.turn++;
      this.sent?.abort();
      this.tour?.dispose();
      this.tour = null;
      tell('tour:failed');
      const { office, home } = readAddress(location.search);
      cover.fail('The picture stopped', 'The graphics device was taken back, which can happen when it is busy elsewhere.', waysFor(cover, office ?? home ?? this.id), { retry: () => location.reload() });
    }));
    engine.start();
    if (readAddress(location.search).embed) { this.watchView(); return; }
    const marks = this.marks = this.scope.own(new Marks({
      parent: stage.ui, session, views: this.views, camera: engine.camera, picture: stage.canvas, cover: '.hud-title, .hud-ways, .hud-dock, .toy, .toy-open, .panel, .tour-card[data-shown=true], .company-card > *',
      tell: (moment, place) => this.tour?.tell(moment.index, place), aside: () => this.tour?.untell(), left: () => this.hud?.focusRooms(),
    }));
    const hud = this.hud = this.scope.own(new StudioHUD({
      parent: stage.ui, engine, session, views: this.views, tone: 'agx', goToRoom: (room) => void this.views.enter(room), share: () => void this.share(), openFiles: (list) => void files.open(list), tour: () => this.tell(), scene: () => void this.theatre?.start(),
    }));
    cover.over(hud);
    const files = this.scope.own(new FileDrop(stage.ui, (text, others) => void this.build(text, null, others), (message) => { if (this.lost) return; if (cover.failed) cover.fail('This file cannot be opened', message, HOME_WAYS); else if (cover.up) this.explain('This file cannot be opened', message); else hud.say(message); }));
    const theatre = this.theatre = this.scope.own(new Theatre({ session, views: this.views, camera: engine.camera, hud, parent: stage.ui, tour: () => this.tour, frugal: this.frugal, changed: () => { this.company?.offstage(theatre.busy); this.write(); hud.fitted(); } }, readAddress(location.search).people));
    this.company = this.scope.own(new Company({ session, views: this.views, camera: engine.camera, hud, parent: stage.ui, picture: stage.canvas, tour: () => this.tour, fitted: () => marks.refit(), onDemo: () => this.write(), bodies: () => theatre.standing(), sculptor: async (being) => (await import('../people/Sculptor')).sculptor(() => theatre.company(), () => theatre.bodies)(being) }, readAddress(location.search).people));
    this.headset = this.scope.own(new Headset({
      engine, session, hud, panel: () => this.panel(), press: (id) => this.press(id), changed: (on) => { marks.refit(); if (on) this.tour?.again(); },
      restart: () => { const url = new URL(addressOf(this.here(), location.href)); url.searchParams.set('renderer', 'webgl'); location.assign(url.href); },
    }));
    this.scope.defer(() => { this.tour?.dispose(); this.tour = null; });
    // A quality chosen here counts for more than one that came with the address, also after a reload.
    this.scope.defer(engine.quality.subscribe(({ manual }) => {
      const url = new URL(location.href), asked = url.searchParams.get('q');
      if (asked === null || asked === String(manual)) return;
      url.searchParams.delete('q');
      history.replaceState(null, '', url.href);
    }));
    this.scope.defer(session.onLight((chosen) => { if (chosen) { this.chosen = true; this.write(); } }));
    hud.onFit.add(() => { session.nav.setInsets(hud.insets); marks.refit(); });
    let writing = 0;
    // While a knife goes through the home the address waits.
    this.scope.defer(this.views.onChange(() => { window.clearTimeout(writing); writing = window.setTimeout(() => this.write(), 400); }));
    this.scope.defer(() => window.clearTimeout(writing));
    this.scope.listen(window, 'popstate', () => void this.follow(readAddress(location.search)));
    // A way to another home is a link like any other, but the renderer stays.
    this.scope.listen(document, 'click', (event) => {
      const e = event as MouseEvent, way = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[data-home]') : null;
      if (!way || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      history.pushState(null, '', way.href);
      void this.follow(readAddress(location.search));
    });
    const where = window.setInterval(() => {
      if (document.hidden) return;
      const room = this.room();
      hud.setRoom(room);
      if (this.began !== null && this.began !== room) { this.began = null; this.write(); }
    }, 400);
    this.scope.defer(() => window.clearInterval(where));
  }

  get name(): string { const { showing } = this; return showing.kind === 'own' ? showing.name : showing.kind === 'coastal' ? (this.harbour ? 'Lantern Quay' : COASTAL) : this.cover.nameOf(showing.id) ?? this.stories?.places.find((p) => p.id === showing.id)?.name ?? COASTAL; }
  /** The home or office on show, when it is one of the site's. */
  get id(): string | null { return this.showing.kind === 'home' || this.showing.kind === 'office' ? this.showing.id : null; }

  dispose(): void { this.harbour?.dispose(); this.turn++; this.sent?.abort(); this.scope.dispose(); }

  /** Shows what an address asks for. */
  async follow(address: Address): Promise<void> {
    if (this.lost) { location.reload(); return; }
    if (address.spec) {
      this.coming = true;
      const turn = ++this.turn;
      let text: string;
      try { text = await fetchSpec(address.spec, location.href); } catch (error) {
        if (turn !== this.turn) return;
        this.leave();
        this.cover.fail('This home’s file could not be loaded', error instanceof Error ? error.message : String(error), HOME_WAYS);
        return;
      }
      if (turn === this.turn) await this.build(text, address.spec, new Map(), address);
      return;
    }
    const by = address.home ?? address.office ?? this.stories?.places.find((p) => p.story === address.family)?.id ?? null, place = by !== null && this.stories ? placeOf(this.stories, by) : undefined;
    const showing: Showing = by === null ? { kind: 'coastal' } : { kind: place ? (place.kind === 'office' ? 'office' : 'home') : this.cover.whatOf(by, address.office ? 'office' : 'home'), id: by };
    await this.load(showing, place, address);
  }

  /** Builds a home from the text of a file. What is on show stays there when the file has problems. */
  async build(text: string, from: string | null, files: ReadonlyMap<string, File> = new Map(), address: Address | null = null): Promise<void> {
    if (this.lost) return;
    const { cover, turn } = this;
    try {
      const source = readSpec(text), named = (source as { name?: unknown }).name, showing: Showing = { kind: 'own', source, name: typeof named === 'string' && named.trim() !== '' ? named.trim().slice(0, 80) : 'Your home', from, files };
      await this.load(showing, undefined, address);
      if (from === null && this.showing === showing) history.pushState(null, '', addressOf({}, location.href));
    } catch (error) {
      const problems = error instanceof PlanError ? error.problems.map(plainly) : [], message = error instanceof PlanError && problems.length > 0 ? 'Everything that has to change in its file:' : error instanceof Error ? error.message : String(error);
      // The home that was on its way under the cover was dropped for this one, so nothing else takes the cover away. What is no home at all has dropped nothing.
      if (cover.up && (cover.failed || turn !== this.turn)) cover.fail('This home cannot be built', message, HOME_WAYS, { problems });
      else this.explain('This home cannot be built', message, problems);
    }
  }

  /** Puts a home, an office or a file in place of what is on show. Whatever goes wrong before it can be seen ends on a card. */
  private async load(showing: Showing, place: Place | undefined, address: Address | null): Promise<void> {
    this.coming = true;
    const turn = ++this.turn, { cover } = this;
    try { await this.raise(showing, place, address, turn); } catch (error) {
      if (turn !== this.turn || error instanceof PlanCanceled) return;
      // Under the cover, the address goes on naming what was asked for.
      if (showing.kind === 'own') { this.coming = cover.up; throw error; }
      if (!cover.up) throw error;
      tell('tour:failed');
      const id = 'id' in showing ? showing.id : null, what = whatOf(showing), ways = waysFor(cover, id, what);
      if (!(error instanceof MissingHome || (error instanceof PlanError && error.missing))) {
        // What is wrong with its file is named here as well as for a file of a visitor: otherwise nobody learns why, a Core without a place for example.
        const problems = error instanceof PlanError ? error.problems.map(plainly) : [];
        console.error(error, ...problems);
        cover.fail(`This ${what} could not be opened`, error instanceof Error ? error.message : String(error), ways, { problems, retry: () => { if (error instanceof PartError) location.reload(); else void this.load(showing, place, address); } });
      } else if (place) cover.fail(`This ${what} is not open in 3D`, 'What happens in it can be read on its own page.', ways);
      else cover.fail(`There is no ${what} at this address`, `It may have moved. Every ${what} is listed on the ${what === 'office' ? 'offices' : 'front'} page.`, ways);
    }
  }

  /** The work of it, up to the home on screen. It stops without a word when something else is asked for on the way. */
  private async raise(showing: Showing, place: Place | undefined, address: Address | null, turn: number): Promise<void> {
    const quay = showing.kind === 'coastal' && !address?.embed ? district() : undefined;
    const { cover, session } = this, id = 'id' in showing ? showing.id : null, own = showing.kind === 'own', what = whatOf(showing), name = own ? showing.name : quay ? 'Lantern Quay' : showing.kind === 'coastal' ? COASTAL : place?.name ?? cover.nameOf(id!);
    // A file is checked before anything on show is taken away for it.
    if (!own) { this.planner.warm(id ?? 'coastal-hillside'); this.leave(); cover.show(id ?? 'coastal-hillside', name, what); cover.progress('Drawing the plan', 0.08); }
    const story = place && !readAddress(location.search).embed ? loadStory(place.story).catch(() => null) : Promise.resolve(null);
    const light = own || quay ? null : this.sendForLight(id ?? 'coastal-hillside');
    const planned = await this.planner.plan({ ...await this.request(showing), land: session.features.terrainDetail / 176 }, (sown) => { this.nursery.order(needsOf(sown, session.features)); });
    if (turn !== this.turn) return;
    if (own) { this.leave(); cover.show(null, name, what); }
    this.showing = showing;
    if (address && address.time !== null) { this.chosen = true; session.setTime(address.time, false); } else if (!this.chosen && !own) session.setTime(id ? 'bright-midday' : 'golden-hour', false);
    cover.progress('Building the rooms', 0.24);
    await painted();
    if (!quay && showing.kind === 'coastal' && innerHeight > innerWidth) planned.plan.viewpoint = COASTAL_UPRIGHT;
    const { plan } = planned;
    this.nursery.order(needsOf(plan, session.features));
    const [{ now, later }, models] = await Promise.all([light ? receive(light, (file) => this.planner.unpack(file, plan), this.frugal) : { now: null, later: null }, this.furnish(showing, plan), this.nursery.ready()]);
    if (turn !== this.turn) { models?.dispose(); return; }
    if (!later) this.sent?.abort();
    const room = session.immersive ? null : roomOf(plan, address), view = viewInto(plan, address?.view ?? WHOLE, room), within = room !== null && view.mode === 'whole';
    const fresh = first(), apart = !quay && fresh && !!address && !leadsOn(address) && view.mode === 'whole' && !within && !address.embed && !session.immersive && !calm();
    await session.show(planned, { light: lightOf(now, plan), models, view: apart ? { mode: 'floors' } : view, progress: (share) => { if (turn === this.turn) cover.progress(share < 0.36 ? 'Building the rooms' : 'Lighting the rooms', 0.24 + share * 0.76); } });
    const told = await story;
    if (turn !== this.turn) return;
    this.missed = !own && !told && (place || !this.stories) && address && leadsOn(address) ? address : null;
    this.introduce(planned, name ?? plan.name, place, told, within ? null : address);
    this.coming = false;
    // What the controls leave free of the picture is known only now. The home goes there before anyone sees it.
    this.hud?.fitted();
    const inside = within && await session.begin(room);
    if (turn !== this.turn) return;
    this.began = inside ? room!.id : null;
    if (quay && address?.people !== false) {
      const { Harbour } = await import('../harbour/Harbour');
      if (turn !== this.turn) return;
      this.harbour = new Harbour(session, this.engine, quay, this.hud?.toy);
      if (!within && view.mode === 'whole' && !session.immersive) this.harbour.arrive();
    }
    if (calm()) this.tour?.present();
    if (session.view.mode !== 'whole') this.views.arrive(apart ? ASIDE : 0);
    await painted();
    if (turn !== this.turn) return;
    if (room && !within) this.marks?.lead(room.id);
    document.documentElement.dataset.live = '';
    tell('tour:ready');
    if (later) void this.brighten(later, plan, this.sent!.signal);
    const lifted = cover.lift();
    this.harbour?.ready();
    this.tour?.greet();
    if (apart) void this.views.gather(TOGETHER, lifted);
    await lifted;
    if (turn === this.turn && own) this.review([...planned.problems.map(plainly), ...models?.problems ?? []], models?.note ?? null);
    if (turn === this.turn && !apart && !calm()) this.tour?.present(room !== null);
    if (turn === this.turn && (showing.kind === 'home' || showing.kind === 'office')) this.company?.arrive(id, showing.kind, told?.label ?? '', address?.demo ?? null);
    if (turn === this.turn) void this.theatre?.arrive(id, address?.scene ?? (address?.roleplay ? 'first' : null));
    // Whatever else an old link says leaves the address, so nobody passes it on.
    if (turn === this.turn && address) this.write();
  }

  /** Fetches the models that someone's home brought along. */
  private async furnish(showing: Showing, plan: HomePlan): Promise<ModelSet | null> {
    if (showing.kind !== 'own' || !plan.models?.length) return null;
    const { loadModels } = await import('../scene/models/load');
    return loadModels(plan, { renderer: this.engine.renderer, base: new URL(showing.from ?? '.', document.baseURI).href, light: this.frugal, ...(showing.from === null && { files: showing.files }) });
  }

  /** Asks for the light of a home while it is being planned. A picture inside another page does without it, and over a slow line it would come too late. */
  private sendForLight(id: string): Promise<Blob | null> {
    const { signal } = this.sent = new AbortController(), { connection } = navigator as { connection?: Connection };
    return this.hud && !isSlow(connection) ? sendForLight(id, { frugal: this.frugal, signal }) : Promise.resolve(null);
  }
  /** Phones and headsets are asked for less. */
  private get frugal(): boolean { const { mobile, headset } = this.engine.signals; return mobile || headset; }

  /** Light that came after the home was shown is put in when nobody is in the middle of something. */
  private async brighten(later: Promise<Unpacked | null>, plan: HomePlan, signal: AbortSignal): Promise<void> {
    const light = lightOf(await later, plan);
    while (light && !signal.aborted && !(this.calm && await this.session.setLight(light))) await new Promise((done) => { window.setTimeout(done, 300); });
  }
  /** The tour waits, no panel is open and nothing has moved for a moment. */
  private get calm(): boolean {
    const { session, tour, hud } = this;
    return !document.hidden && !session.immersive && session.quiet > 2 && !tour?.busy && !this.company?.busy && !this.theatre?.busy && !hud?.panels.active;
  }

  /** Sets the controls to a home that has just been built, and opens its story. */
  private introduce({ plan, places }: Planned, name: string, place: Place | undefined, story: Story | null, address: Address | null): void {
    const { hud, stories, session } = this;
    document.title = `${name} in 3D | Virtual Homes`;
    if (!hud) return;
    // The homes go round, so the one before is the one that this comes after.
    const next = this.next = stories ? placeAfter(stories, place?.id ?? null) : null, previous = stories?.places.find((p) => placeAfter(stories, p.id) === (place ?? next)), nextHref = next && this.wayTo(next);
    const way = (to: Place | null | undefined): HudWay | null => (to ? { name: to.name, href: this.wayTo(to), what: to.kind === 'office' ? 'office' : 'home' } : null);
    hud.setPlace({
      name, what: whatOf(this.showing), line: story ? (story.kind === 'family' ? `Home of ${story.title.replace(/^The /, 'the ')}.` : story.tagline) : null, label: story?.label ?? null, next: way(next), previous: way(previous),
      story: story && { href: story.page, label: story.kind === 'family' ? 'Read the family’s story' : 'About this office' }, small: story?.small ?? [], links: { ...LINKS, ...stories?.links },
    });
    hud.setHome(plan);
    if (story && stories) {
      const from = address ? stopFor(story, address) : null;
      this.tour = new TourPlayer({ watch: () => void this.theatre?.start(), story, index: stories, places, from, session, views: this.views, camera: this.engine.camera, hud, parent: this.stage.ui, next, nextHref, onStop: (beat) => { this.beat = beat; this.write(); }, onMoment: (stops) => this.marks?.hold(stops) });
      if (address && (address.family || address.office || from !== null)) this.tour.open(); else hud.setTour('Take the tour');
    } else {
      hud.setTour(null);
      if (this.missed) hud.say('The tour could not be loaded. Look around, or reload the page to try again.');
    }
    if (story?.life) {
      const { tour, engine: { camera }, stage: { ui: parent }, views } = this;
      this.things = new Things({ story, places, session, views, camera, hud, parent, stray: () => tour?.stray(true), tell: (index) => void tour?.start(false, index) });
      this.hours = new Hours({ story, places, session, camera, parent, shown: () => this.marks?.refit() });
    }
    const moments = this.tour?.moments ?? [];
    this.marks?.setHome(plan, moments, (story?.people ?? []).filter((p) => moments.some((m) => m.person === p.id)));
  }

  private leave(): void { this.harbour?.dispose(); this.harbour = undefined; this.sent?.abort(); this.company?.leave(); this.theatre?.leave(); this.views.leave(); this.things?.dispose(); this.hours?.dispose(); this.things = this.hours = null; this.tour?.dispose(); this.tour = null; this.beat = this.began = null; this.hud?.panels.close(); }

  /** The dock's tour button. */
  private tell(): void {
    const { tour } = this;
    if (tour?.director.state.phase === 'ready') tour.invite(); else tour?.resume();
  }

  private async request(showing: Showing): Promise<PlanRequest> {
    if (showing.kind === 'coastal') return { kind: 'coastal', source: readAddress(location.search).embed ? undefined : district(), options: {} };
    if (showing.kind === 'own') return { kind: 'custom', source: showing.source, options: {} };
    if (showing.kind === 'office') return { kind: 'office', source: showing.id, options: {} };
    const answer = await fetch(`homes/${showing.id}.json`);
    if (!answer.ok && answer.status !== 404) throw new Error(`The plan of this home could not be loaded (${answer.status}).`);
    // A development server answers an unknown address with a page.
    if (!answer.ok || !/json/.test(answer.headers.get('content-type') ?? '')) throw new MissingHome();
    return { kind: 'house', source: await answer.json(), options: {} };
  }

  // ---- in a headset ----

  private panel(): PanelContent {
    const { tour, session, next } = this, told = tour?.panel, things = this.things?.panel, plan = session.place?.plan, here = this.room(), level = plan?.rooms.find((r) => r.id === here)?.level;
    const floors = plan ? storeys(plan.rooms, ownRooms(plan), plan.storeys) : [], floor = floors.find((f) => f.rooms.some((r) => plan!.rooms.find((p) => p.id === r.id)?.level === level)) ?? floors[0];
    const content: PanelContent = {
      title: this.name,
      rows: [
        { title: 'Light', items: PRESETS.map(({ id, name }) => ({ id: `light:${id}`, label: name, active: session.time === id })) },
        ...(floor ? [{ title: `Rooms, ${floorIn(floor.name)}`, items: floor.rooms.slice(0, 9).map((r) => ({ id: `room:${r.id}`, label: r.name, active: r.id === here })) }] : []),
        ...(floors.length > 1 ? [{ title: 'Storeys', items: floors.map((f) => ({ id: `room:${f.rooms[0]!.id}`, label: f.name, active: f === floor })) }] : []),
        ...(things?.items.length ? [{ title: 'Things here', items: things.items }] : []),
        ...(next ? [{ items: [{ id: 'home:next', label: `Next: ${next.name}` }] }] : []),
      ],
      ...(things?.caption ?? told?.caption ? { caption: things?.caption ?? told!.caption! } : {}), ...(told ? { dock: told.items } : {}),
    };
    const more = this.company?.extend(content) ?? content;
    return this.harbour?.extend(more) ?? this.theatre?.extend(more) ?? more;
  }
  private press(id: string): void {
    if (this.harbour?.press(id)) return;
    const [kind, what = ''] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)], preset = PRESETS.find((p) => p.id === what);
    if (kind === 'scene') this.theatre?.press(id);
    else if (kind === 'tour') this.tour?.press(id);
    else if (kind === 'companion' || kind === 'company' || kind === 'app' || kind === 'try') this.company?.press(id);
    else if (kind === 'thing') this.things?.press(what);
    else if (kind === 'light' && preset) this.session.setTime(preset.id);
    else if (kind === 'room') void this.views.enter(what);
    else if (kind === 'home' && this.next) { history.pushState(null, '', this.wayTo(this.next)); void this.follow(readAddress(location.search)); }
  }

  // ---- ways through a home ----

  /** The room the visitor is in. */
  private room(): string | null {
    const { site, viewer: { x, y, z } } = this.session.nav;
    return site?.roomAt([x, y, z])?.id ?? null;
  }

  // ---- the address ----

  private here(): Here {
    const { showing, stories, tour, marks, missed } = this, { time, view } = this.session, place = this.id && stories ? placeOf(stories, this.id) : undefined, beat = this.beat ?? tour?.offered ?? null;
    return {
      home: showing.kind === 'home' ? showing.id : null, office: showing.kind === 'office' ? showing.id : null, family: place?.kind === 'family' && tour ? place.story : missed?.family ?? null, beat: beat ?? missed?.beat ?? null, member: missed?.member ?? null, app: missed?.app ?? null,
      time: this.chosen ? time : null, view: tour?.baring || this.views.gathering ? WHOLE : view, room: beat === null ? marks?.leading ?? this.began : null, spec: showing.kind === 'own' ? showing.from : null, demo: this.company?.trying ?? null, people: this.company?.welcome ?? true,
    };
  }
  /** Keeps the address bar at what is on show, so a reload or a copied address comes back to it. Without a picture nothing is, and what was is what "Try again" opens. */
  private write(): void { if (this.hud && !this.coming && !this.lost) history.replaceState(null, '', addressOf(this.here(), location.href)); }
  private wayTo(place: Place): string { return addressOf(place.kind === 'office' ? { office: place.id } : { home: place.id, family: place.story }, location.href); }

  private async share(): Promise<void> {
    const url = linkTo(this.here(), location.href), touch = window.matchMedia('(pointer: coarse)').matches;
    if (this.showing.kind === 'own' && !this.showing.from) { this.hud?.say('This home is only on your device, so there is no link to it.'); return; }
    if (touch && typeof navigator.share === 'function') { try { await navigator.share({ title: document.title, url }); return; } catch (error) { if (error instanceof DOMException && error.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); this.hud?.say('Link copied.'); } catch { this.hud?.say(url); }
  }

  // ---- what is wrong with a file ----

  /** Tells whoever wrote a home's file what of it is missing in the home that now stands. */
  private review(missing: readonly string[], note: string | null): void {
    if (!this.hud) return;
    if (note) this.hud.say(note);
    if (missing.length > 0) this.explain('Parts of this home are missing', 'The rest of it stands. This is what could not be built from its file:', missing);
  }

  private explain(title: string, message: string, problems: readonly string[] = []): void {
    const dialog = h('dialog', { class: 'glass problems', 'aria-labelledby': 'problems-title' }, h('h2', { id: 'problems-title' }, title), h('p', null, message), problems.length > 0 && h('ul', { class: 'cover-problems' }, ...problems.map((p) => h('li', null, p))),
      h('form', { method: 'dialog' }, h('button', { class: 'btn primary', autofocus: true }, h('span', null, 'Close'))));
    dialog.addEventListener('close', () => dialog.remove());
    this.stage.ui.append(dialog);
    dialog.showModal();
  }

  /** An embedded picture that is scrolled away costs nothing. */
  private watchView(): void {
    let seen = true, wanted = true;
    const run = (): void => { if (seen && wanted) this.engine.start(); else this.engine.stop(); };
    const observer = new IntersectionObserver((entries) => { seen = entries[entries.length - 1]!.isIntersecting; run(); });
    observer.observe(this.stage.canvas);
    this.scope.defer(() => observer.disconnect());
    // The page around it may know better.
    this.scope.listen(window, 'message', (event) => {
      const { origin, source, data } = event as MessageEvent<{ type?: string } | null>;
      if (origin !== location.origin || source !== window.parent || !/^tour:(pause|resume)$/.test(data?.type ?? '')) return;
      wanted = data!.type === 'tour:resume';
      run();
    });
  }
}

class MissingHome extends Error {}
/** Where this page sends a visitor. The stories bring the first four along as well. */
export const LINKS = { site: 'https://ci.computer', core: 'https://ci.computer/core', download: 'https://ci.computer/download', docs: 'https://docs.ci.computer/docs/apps-available/first-party-apps', privacy: 'https://ci.computer/privacy-policy', terms: 'https://ci.computer/terms-of-service' };
const HOME_WAYS: readonly Way[] = [{ href: 'tour', label: 'Open the coastal home' }, { href: './', label: 'All homes' }];

const whatOf = ({ kind }: Showing): What => (kind === 'office' ? 'office' : 'home');

function waysFor(cover: Cover, id: string | null, what = cover.whatOf(id)): Way[] {
  const story = id === null ? null : cover.storyOf(id), office = what === 'office';
  return [...(story ? [{ href: story, label: office ? 'About this office' : 'Read the family’s story' }] : office ? [{ href: 'workplace', label: 'All offices' }] : []), ...(id !== null && !office && cover.nameOf(id) ? [{ href: `homes/${id}`, label: 'See the home’s page' }] : []), { href: './', label: 'All homes' }];
}

/** The room an address leads to. One that the family does not live in is no place to go, and a stop of a story says more than a room. */
function roomOf(plan: HomePlan, address: Address | null): PlanRoom | null {
  if (!address?.room || address.embed || [address.beat, address.member, address.app].some((id) => id !== null)) return null;
  return ownRooms(plan).has(address.room) ? plan.rooms.find((r) => r.id === address.room)! : null;
}
/** The way to look at a home with a room in front: from above one sees into the storey on top. */
const viewInto = ({ storeys }: HomePlan, view: HomeView, room: PlanRoom | null): HomeView => (room && view.mode === 'dollhouse' ? { ...view, storey: storeys.findIndex((s) => s.levels.includes(room.level)) } : view);

/** Resolves once the browser has shown the page as it is now. */
const painted = (): Promise<void> => new Promise((done) => { requestAnimationFrame(() => { window.setTimeout(done, 0); }); });
