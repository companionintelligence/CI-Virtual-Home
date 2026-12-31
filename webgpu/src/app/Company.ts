import type { PerspectiveCamera } from 'three/webgpu';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { Command } from '../navigation/NavigationController';
import { inDialog } from '../navigation/Keys';
import type { Companions, Memory, Talk } from '../people/Companions';
import type { Sculptor } from '../people/shape';
import type { AppDemo, AppEntry } from '../player/demos/xr/apps';
import { appOf, APPS, roomsFor } from '../player/demos/xr/apps';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { TourPlayer } from '../player/TourPlayer';
import { CompanionCard } from '../ui/CompanionCard';
import { h, icon } from '../ui/dom';
import type { StudioHUD } from '../ui/StudioHUD';
import type { PanelContent } from '../xr/panelLayout';
import type { HomeSession } from './HomeSession';
import type { Views } from './Views';

export interface CompanyOptions {
  session: HomeSession; views: Views; camera: PerspectiveCamera; hud: StudioHUD; parent: HTMLElement; picture: HTMLElement; tour(): TourPlayer | null;
  /** What covers the picture has changed. */ fitted(): void;
  /** Another demo runs, or none. */ onDemo(): void;
  /** Bodies, where there are any. */ sculptor?: Sculptor | null;
  /** The feet of the people who are at home. */ bodies?(): Iterable<Readonly<Vec3>>;
}

/** Milliseconds that somebody stays in a home before its companions are fetched. */
const STAYS = 5000;
const KEPT = 'homes-companions', MET = 'homes-companions-met';
const store = (): Storage | null => { try { return window.localStorage; } catch { return null; } };

/** Keeps company in a home: fetches its companions once somebody stays, shows what they say, and runs the demos of the company's own apps. */
export class Company implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly card: CompanionCard;
  private readonly layer = h('div', { class: 'app-layer' });
  /** Where the demos are found: with what is told about the home, and on a small screen under More as well. */
  private readonly apps = [h('div', { class: 'more-apps' }), h('div', { class: 'more-apps' })] as const;
  private readonly box: HTMLInputElement;
  private here: { place: string; kind: 'home' | 'office'; label: string } | null = null;
  private companions: Companions | null = null;
  private demo: { entry: AppEntry; run: AppDemo } | null = null;
  private coming: Promise<void> | null = null;
  private wait = 0;
  /** A newcomer is told once in a home that somebody is there to talk to, and never again once they have talked. */
  private invited = false;
  private turn = 0;
  private on: boolean;
  /** The keyboard asked for it last, so the card takes it. */
  private byKey = false;

  constructor(private readonly options: CompanyOptions, private readonly allowed: boolean) {
    const { parent, hud, session, camera, picture } = options;
    this.on = allowed && store()?.getItem(KEPT) !== 'off';
    parent.append(this.layer);
    this.card = this.scope.own(new CompanionCard(parent, { press: (id) => this.press(id), close: () => this.close(), meet: (id) => { this.press(`companion:meet-${id}`); } }));
    this.scope.defer(() => { this.leave(); this.layer.remove(); for (const list of this.apps) list.remove(); });
    this.box = h('input', { type: 'checkbox', role: 'switch', on: { change: () => this.setOn(this.box.checked) } });
    this.box.checked = this.on;
    hud.panels.get('picture')!.body.prepend(h('h3', null, 'Company'), h('label', { class: 'switch' }, h('span', null, 'Companions'), this.box));
    hud.panels.get('about')!.body.append(this.apps[0]);
    // Put the existing conversation action within reach after the invitation closes.
    hud.panels.get('more')!.body.prepend(this.apps[1]);
    hud.company.addEventListener('click', () => void this.call());
    this.scope.listen(window, 'pagehide', () => this.card.closeAI());
    this.scope.listen(document, 'visibilitychange', () => { if (document.hidden) this.card.closeAI(); });
    this.scope.listen(window, 'keydown', (e) => this.key(e as KeyboardEvent), { capture: true });
    this.scope.defer(session.nav.onCommand((command) => this.command(command)));
    // What is written over the picture goes with it, frame by frame.
    const place = (): boolean => {
      if (session.immersive && this.card.reviewing) this.card.closeAI();
      if (this.demo && this.options.tour()?.director.running) this.stop();
      if (this.companions && !session.immersive) {
        camera.updateMatrixWorld();
        this.card.place(this.demo && this.demo.entry.id !== 'avatar' ? [] : this.companions.tags(), camera, picture.clientWidth, picture.clientHeight);
      }
      return false;
    };
    session.animators.add(place);
    this.scope.defer(() => { session.animators.delete(place); });
    // The home is about to be built again: they go with it, and come back into the new one.
    this.scope.defer(session.onBuild(() => { if (!this.companions && !this.coming && !this.demo) return; const again = this.demo?.entry.id ?? null, memory = this.companions?.memory ?? null; this.empty(memory?.meeting != null); if (this.here) void session.settled.then(() => this.fetch(again, memory)).then(() => this.show()); }));
  }

  /** Somebody has come to a home of the site. `demo` is what its address asks to try. */
  arrive(place: string | null, kind: 'home' | 'office', label: string, demo: string | null): void {
    this.leave();
    if (place === null) return;
    this.here = { place, kind, label };
    this.offer();
    if (appOf(demo)?.load) void this.fetch(demo);
    else if (this.on) { const turn = this.turn, stays = (): void => { this.wait = window.setTimeout(() => { if (turn === this.turn) { if (document.hidden) stays(); else void this.fetch(null); } }, STAYS); }; stays(); }
  }
  leave(): void { window.clearTimeout(this.wait); this.here = null; this.invited = false; this.empty(); for (const list of this.apps) list.replaceChildren(); }

  /** The demo that runs, for the address. */
  get trying(): string | null { return this.demo?.entry.id ?? null; }
  /** False when the address switched companions off. */
  get welcome(): boolean { return this.allowed; }
  /** Somebody talks with one of them, or tries something. */
  get busy(): boolean { return this.talk !== null; }
  private get talk(): Talk | null { return this.demo?.run.talk ?? this.companions?.talk ?? null; }

  // ---- in a headset ----

  /** What a headset shows of it, before everything else. */
  extend(content: PanelContent): PanelContent {
    const { talk, companions } = this, others = companions?.present ?? [], items = (acts: Talk['asks']) => acts.map(({ id, label, first }) => ({ id, label, active: first === true }));
    // Keep the guide within reach. Closing the conversation restores the room controls.
    if (talk) return { ...content, caption: `${talk.name}: ${talk.says}${talk.small[0] ? ` (${talk.small[0]})` : ''}`, dock: [...items(talk.asks), { id: 'company:close', label: 'Close' }], rows: [{ title: `${talk.name}, ${talk.whose}`, items: items([...talk.asks, ...talk.ways]) }] };
    return { ...content, rows: [...content.rows, ...(others.length ? [{ title: 'Companions', items: others.map((o) => ({ id: `companion:meet-${o.id}`, label: o.name })) }] : []), ...(this.here ? [{ title: 'Try in this room', items: this.offers().map((a) => ({ id: `app:${a.id}`, label: a.title })) }] : [])] };
  }

  press(id: string): void {
    this.card.closeAI();
    if (id === 'company:close') this.close();
    else if (id.startsWith('app:')) void this.start(id.slice(4));
    else if (this.demo) { if (id === 'try:again') void this.start(this.demo.entry.id); else this.demo.run.press(id); this.show(); }
    else this.companions?.press(id);
  }
  close(): boolean {
    if (this.demo) { this.stop(); return true; }
    if (!this.companions?.talk) return false;
    this.companions.part();
    return true;
  }

  private setOn(on: boolean): void {
    this.on = on;
    try { store()?.setItem(KEPT, on ? 'on' : 'off'); } catch { /* It holds for this visit. */ }
    window.clearTimeout(this.wait);
    if (!on) { this.stop(); this.empty(); this.offer(); } else if (this.here) void this.fetch(null).then(() => this.offer());
  }

  /** The dock's button, or the key: a word with whoever is closest. From outside one comes in to them first. */
  private async call(): Promise<void> {
    const { options: { session, views, hud } } = this;
    if (this.companions?.talk) { this.close(); return; }
    if (!this.companions) await this.fetch(null);
    const { companions } = this, tour = this.options.tour();
    if (!companions) { hud.say('Companions are switched off. The switch is under Picture and quality.'); return; }
    if (tour?.director.running) tour.director.close();
    if (!companions.meet()) {
      const room = companions.present.find((c) => c.room !== null)?.room;
      if (!room) return;
      await views.enter(room);
      if (this.companions !== companions || !companions.meet()) return;
    }
    if (session.immersive) return;
    this.show(true);
  }
  /** Tells a newcomer that somebody is there, in one line that can be put away. */
  private invite(): void {
    const { companions, options: { session, tour } } = this;
    if (this.invited || !companions || session.immersive || store()?.getItem(MET) || tour()?.director.running || this.talk) return;
    this.invited = true;
    this.card.invite(companions.invitation, companions.present.map((c) => c.hue), () => void this.call());
  }

  // ---- fetching ----

  private async fetch(demo: string | null, memory: Memory | null = null): Promise<void> {
    if (this.coming) await this.coming;
    if (this.on && !this.companions && this.here) await (this.coming = this.load(memory).finally(() => { this.coming = null; }));
    if (demo) await this.start(demo); else this.invite();
  }
  private async load(memory: Memory | null): Promise<void> {
    const { here, turn, options: { session, camera, hud, tour, sculptor = null, bodies } } = this;
    if (!here) return;
    try {
      const [{ Companions }, { loadWords }, { placesIn }] = await Promise.all([import('../people/Companions'), import('../people/words'), import('../people/places')]), words = await loadWords(here.place);
      await session.settled;
      const places = words && session.home && session.nav.site ? await placesIn(session.home.plan, session.nav.site.space) : [];
      if (turn !== this.turn || !words || !session.home || this.companions) return;
      const player = tour(), moments = player?.moments ?? [], companions = this.companions = new Companions({
        places, session, camera, words, sculptor, memory, reviewing: () => this.card.reviewing, free: () => this.card.free(),
        ...(bodies && { bodies }), told: () => { const t = tour(); if (!t?.director.running || t.director.state.astray) return null; const m = moments.find((o) => o.index === t.director.state.index); return { person: m?.person ?? null, at: m?.at ?? null }; },
      });
      companions.offstage = this.off;
      companions.onChange(() => this.show());
      hud.company.hidden = false;
    } catch (error) { console.error(error); }
  }
  /** A scene is played, and its own light is the only one in it. */
  offstage(on: boolean): void { this.off = on; if (this.companions) this.companions.offstage = on; if (on) this.close(); }
  private off = false;
  /** `talking`: its card stays, as the conversation goes on in a moment. */
  private empty(talking = false): void {
    this.card.closeAI();
    this.turn++;
    this.stop(false);
    this.companions?.dispose();
    this.companions = null;
    this.options.hud.company.hidden = true;
    if (!talking) this.card.show(null);
    this.card.invite(null);
    this.card.place([], this.options.camera, 1, 1);
  }

  /** Shows what there is to say now. */
  private show(focus = false): void {
    const { options: { session, fitted }, card } = this, was = card.open, talk = session.immersive ? null : this.talk;
    if (talk) { card.invite(null); try { store()?.setItem(MET, '1'); } catch { /* It is asked again next time. */ } }
    card.show(talk, focus || (this.byKey && !was));
    this.byKey = false;
    if (was !== card.open) fitted();
  }

  // ---- the company's own apps ----

  private offers(): AppEntry[] { const { here, options: { session } } = this, plan = session.place?.plan; return here && plan ? APPS.filter((a) => a.load && (a.id !== 'avatar' || this.on) && roomsFor(a, plan, here.kind).length > 0) : []; }
  /** Rows under More, where one finds them who looks for something to do. */
  private offer(): void {
    const all = this.offers();
    // Preserve the catalogue order in About. On a phone the dock has no talk button.
    const mobile = all.filter(a => a.id === 'avatar').concat(all.filter(a => a.id !== 'avatar'));
    for (const [index, list] of this.apps.entries()) list.replaceChildren(...(all.length ? [h('h3', null, 'Try an app here'), ...(index === 1 ? mobile : all).map((a) => h('button', { type: 'button', class: 'row', on: { click: () => { this.options.hud.panels.close(); void this.start(a.id); } } }, icon(a.id === 'scan' ? 'ar' : 'companion'), h('span', null, a.title, h('small', null, a.app))))] : []));
  }

  private async start(id: string): Promise<void> {
    const { options: { session, views, camera, tour }, here } = this, entry = appOf(id), plan = session.place?.plan;
    if (!entry?.load || !here || !plan) return;
    this.stop(false);
    if (id === 'avatar' && this.on && !this.companions) await this.fetch(null);
    const { turn } = this, rooms = roomsFor(entry, plan, here.kind), now = session.nav.site?.roomAt([session.nav.viewer.x, session.nav.viewer.y, session.nav.viewer.z])?.id, room = now && session.view.mode === 'whole' && rooms.includes(now) ? now : rooms[0];
    if (!room) return;
    const { start } = await entry.load(), t = tour();
    if (t?.director.running || t?.director.state.phase === 'ready') t.director.close();
    if (room !== now || session.view.mode !== 'whole' || session.nav.mode !== 'walk') await views.enter(room);
    if (turn !== this.turn || !session.home) return;
    this.companions?.part();
    this.demo = { entry, run: start({ session, views, camera, layer: this.layer, room, label: here.label, companions: this.companions, changed: () => this.show() }) };
    this.options.parent.dataset.app = id;
    this.show(true);
    this.options.onDemo();
  }
  private stop(tell = true): void {
    const { demo } = this;
    if (!demo) return;
    this.demo = null;
    demo.run.dispose();
    this.layer.replaceChildren();
    delete this.options.parent.dataset.app;
    if (tell) { this.show(); this.options.onDemo(); }
  }

  // ---- keys and gamepad ----

  private key(e: KeyboardEvent): void {
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || inDialog() || this.options.parent.inert || this.options.parent.dataset.photo !== undefined) return;
    if (e.key === 'Escape') { if (!this.options.hud.panels.active && this.close()) { e.preventDefault(); e.stopPropagation(); } return; }
    if (e.key.toLowerCase() !== 't' || (e.target instanceof Element && e.target.closest('input:not([type=checkbox], [type=range]), textarea, select, [contenteditable]')) || !this.here) return;
    e.preventDefault();
    this.byKey = true;
    void this.call();
  }
  private command(command: Command): boolean {
    if (command === 'talk') { if (!this.here) return false; this.byKey = true; void this.call(); return true; }
    if (!this.card.open) return command === 'up' || command === 'down';
    if (command === 'back') return this.close();
    if (command === 'up' || command === 'down') { this.card.step(command === 'up' ? -1 : 1); return true; }
    return command === 'play' && this.card.choose();
  }

  dispose(): void { this.scope.dispose(); }
}
