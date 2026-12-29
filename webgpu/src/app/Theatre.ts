import { Vector3, type PerspectiveCamera } from 'three/webgpu';
import { hourOf, type Scene } from '../acts/act';
import type { Ask, Look, Seen } from '../acts/camera';
import type { Play, Spark } from '../acts/Play';
import type { Residents } from '../acts/residents';
import { loadShow, type Show } from '../acts/show';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { inDialog } from '../navigation/Keys';
import { lookingAt, turnTo, viewTan } from '../navigation/pose';
import { EYE } from '../navigation/visitor';
import type { Orb, OrbMaterials } from '../people/Orb';
import type { People } from '../people/People';
import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import type { TourPlayer } from '../player/TourPlayer';
import { h, icon } from '../ui/dom';
import { SceneView, type SceneButton, type Told } from '../ui/SceneView';
import type { StudioHUD } from '../ui/StudioHUD';
import type { PanelContent } from '../xr/panelLayout';
import { calm, type HomeSession } from './HomeSession';
import { WHOLE, type Views } from './Views';

export interface TheatreOptions {
  session: HomeSession; views: Views; camera: PerspectiveCamera; hud: StudioHUD; parent: HTMLElement; tour(): TourPlayer | null;
  /** Phones and headsets are asked for less. */ frugal: boolean;
  /** A scene has begun or ended. */ changed(): void;
}

/** Milliseconds that somebody stays in a home before its people are fetched. */
const STAYS = 3500;
/** Seconds that a picture stays at least, and of a move to one close by. */
const HOLDS = 3.2, EASES = 1.3;
/** Seconds between two looks at whether the one who speaks is still in the picture, and that a picture may miss him. */
const LOOKS = 0.6, MISSES = 1.2;
/** Pictures that a home needs after a cut until light and edges have settled. */
const SETTLES = 10;
/** Metres and radians within which the camera moves instead of cutting. */
const CLOSE = 1.1, TURNS = 0.45;
/** Hours that the light may be off from that of a scene. */
const LATE = 1.2;
const LAMP = 0.075;
/** Lamps with a shade that hides what is behind it. */
const HANGS = /pendant|dome|shade/;

/** The events of a scene on the window, for a headset's host with avatars of its own: see docs/ACTING.md. */
const INTERACTION = 'companion:roleplay', LEAVE = 'companion:roleplay-end';
type Code = typeof import('../acts/stage');

interface Stage { play: Play; scene: Scene; sparks: Map<string, Light>; look: Look | null; key: string; held: number; hour: number; led: boolean; free: string; host: boolean; about: readonly Aabb[]; looked: number }

/** The people of a home: at home by the hour, and on stage when somebody wants to see a scene. */
export class Theatre implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly view: SceneView;
  private readonly lists = [h('div', { class: 'scenes' }), h('div', { class: 'scenes' })] as const;
  private show: Show | null = null;
  private people: Promise<People | null> | null = null;
  private here: People | null = null;
  private residents: Residents | null = null;
  private stage: Stage | null = null;
  private code: Code | null = null;
  private orbs: OrbMaterials | null = null;
  private wait = 0;
  private turn = 0;
  private owed = 0;
  private starting = false;
  private readonly seen = new Set<string>();
  private readonly spare = new Vector3();

  constructor(private readonly options: TheatreOptions, /** False where the address asks for a home without people. */ private readonly allowed: boolean) {
    const { session, parent, hud } = options, update = ({ delta }: { delta: number }): boolean => this.update(delta);
    this.view = this.scope.own(new SceneView(parent, (id) => this.press(id)));
    hud.panels.get('about')!.body.append(this.lists[0]); hud.panels.get('more')!.body.append(this.lists[1]);
    session.animators.add(update);
    this.scope.defer(() => { session.animators.delete(update); this.leave(); for (const list of this.lists) list.remove(); });
    // The home is built again: everybody comes back into the new one.
    this.scope.defer(session.onBuild(() => {
      if (!this.people && !this.stage) return;
      const scene = this.stage?.scene.id ?? null, place = this.stage?.play.place, paused = this.stage?.play.paused;
      this.empty();
      const { turn } = this;
      let covered = false;
      const back = session.settled.then(async () => {
        if (turn !== this.turn || !this.show) return;
        if (!scene) { void this.call(); return; }
        await this.play(scene, place, covered);
        if (paused && this.stage) { this.stage.play.paused = true; this.tell(); }
      });
      // The last picture of a scene stays until everybody is where he was.
      if (scene) covered = session.awaits(back);
    }));
    this.scope.listen(window, 'keydown', (e) => this.key(e as KeyboardEvent), { capture: true });
    this.scope.listen(window, 'resize', () => { if (this.stage) this.stage.key = ''; });
  }

  /** Somebody has come to a home of the site. `scene`: what the address asks to see, `first` for the first one there is. */
  async arrive(place: string | null, scene: string | null): Promise<void> {
    this.leave();
    if (place === null) return;
    const { turn } = this;
    this.show = await loadShow(place);
    if (turn !== this.turn || !this.show) { return; }
    this.offer();
    if (scene) { await this.play(scene === 'first' ? this.show.scenes[0]!.id : scene); return; }
    const stays = (): void => { this.wait = window.setTimeout(() => { if (turn !== this.turn) return; if (document.hidden) stays(); else void this.call(); }, STAYS); };
    if (this.allowed) stays();
  }
  leave(): void { this.options.hud.setScenes(false); this.seen.clear(); window.clearTimeout(this.wait); this.empty(); this.show = null; for (const list of this.lists) list.replaceChildren(); }
  private empty(): void {
    this.turn++;
    this.end(false);
    this.residents = null; this.here?.dispose(); this.here = null; this.people = null;
    this.orbs?.dispose(); this.orbs = null; this.view.mark(null, null, this.options.camera);
  }

  /** The scenes of this home, for a list and for the card that opens a tour. */
  get scenes(): readonly { id: string; title: string; when: string }[] { return this.show?.scenes ?? []; }
  /** What plays, for the address. */
  get playing(): string | null { return this.stage?.scene.id ?? null; }
  get busy(): boolean { return this.stage !== null || this.starting; }
  /** Those who live here keep their looks: no companion comes as one of them. */
  get bodies(): ReadonlySet<string> { return new Set(Object.values(this.show?.cast ?? {}).flatMap((r) => (r.body ? [r.body] : []))); }

  private offer(): void {
    const { show } = this;
    this.options.hud.setScenes(show !== null);
    for (const list of this.lists) list.replaceChildren(...(show?.scenes.length ? [h('h3', null, 'Watch a scene'), ...show.scenes.map((s) => h('button', { type: 'button', class: 'row', on: { click: () => { this.options.hud.panels.close(); void this.play(s.id); } } }, icon('play'), h('span', null, s.title), h('small', null, s.when)))] : []));
    this.options.changed();
  }

  // ---- the figures ----

  /** The figures of this home, fetched when they are first wanted. Null: their files are not there, and everything is told with pictures and words. */
  company(): Promise<People | null> {
    const { options: { session, frugal }, turn } = this;
    return this.people ??= (async () => {
      const { People } = this.code = await import('../acts/stage');
      await session.settled;
      const { home, lighting, nav } = session, at = new Vector3();
      if (turn !== this.turn || !home || !lighting || !nav.site) return null;
      const people = await People.create({ home, space: nav.site.space, lighting, folder: 'people/', most: frugal ? 3 : 5, light: frugal || session.immersive, visitor: () => this.visitor(at), eyes: () => (this.visitor(at) ? nav.viewer.toArray() as Vec3 : null), viewer: nav.viewer });
      if (turn !== this.turn) { people?.dispose(); return null; }
      this.here = people;
      return people;
    })().catch((error: unknown) => { console.error(error); return null; });
  }
  private async call(): Promise<void> {
    const { turn, show } = this, people = await this.company(), { session, frugal } = this.options;
    if (turn !== this.turn || !people || !show || this.stage || this.starting || this.residents) return;
    this.residents = new this.code!.Residents(people, session.home!.plan, show.residents, show.kind, frugal ? 2 : 4);
  }
  /** The visitor's feet while he is in the home at its size. */
  private visitor(at: Vector3): Vec3 | null {
    const { session: { nav, view, immersive } } = this.options;
    if (this.stage && !immersive) return null;
    at.copy(nav.viewer);
    return view.mode === 'whole' && nav.indoorness > 0.2 && (nav.mode === 'walk' || nav.mode === 'guided' || immersive) ? [at.x, at.y - EYE, at.z] : null;
  }

  /** Where the figures of this home are, for lights that hang beside them. */
  *standing(): Iterable<Readonly<Vec3>> { if (this.here) for (const p of this.here.persons.values()) if (p.presence > 0 && !p.lent) yield p.walker.at; }

  // ---- a scene ----

  /** The next one that was not seen here. */
  async start(): Promise<void> { const { show, seen } = this; if (show) await this.play((show.scenes.find((s) => !seen.has(s.id)) ?? show.scenes[0]!).id); }
  async play(id: string, /** Where it was before the home was built again. */ from?: Play['place'], /** Whether its last picture lies over the home until this has ended. */ covered = false): Promise<void> {
    const { show, options: { session, views, tour, changed, hud } } = this, scene = show?.scenes.find((s) => s.id === id) ?? show?.scenes[0];
    if (!show || !scene || this.starting) return;
    this.starting = true; this.seen.add(scene.id);
    const hour = this.stage?.hour ?? session.hour;
    try {
      this.end(false);
      window.clearTimeout(this.wait);
      const { turn } = this, dark = !session.immersive && !covered;
      changed(); hud.panels.close();
      const t = tour(); if (t && t.director.state.phase !== 'closed') t.director.close();
      // Words are there while the figures come.
      this.view.show(this.told(scene, null));
      if (session.view.mode !== 'whole') session.setView(WHOLE, true);
      const people = await this.company();
      if (turn !== this.turn) return;
      if (!session.home || !session.nav.site) return;
      if (!people) hud.say('The figures could not be loaded. Here is what is said.');
      const cast = Object.keys(scene.start).filter((who) => show.cast[who]!.body), feet = session.immersive ? this.visitor(this.spare) : null;
      // On a slow line one waits in the home, not in the dark.
      await Promise.all(cast.map((who) => people?.fetch(show.cast[who]!.body!).catch(() => undefined)));
      if (turn !== this.turn) return;
      if (dark) await session.fade.out();
      const { residents } = this;
      this.residents = null;
      await residents?.clear();
      if (turn !== this.turn) return;
      for (const p of [...people?.persons.keys() ?? []]) people!.remove(p);
      await Promise.all(cast.map((who) => people?.add({ id: who, body: show.cast[who]!.body! }).catch((error: unknown) => { console.error(error); hud.say('One of the figures could not be loaded. The scene goes on without it.'); })));
      if (turn !== this.turn || !session.home || !session.nav.site) return;
      if (Math.abs(session.hour - hourOf(scene.when)) > LATE) session.setTime(hourOf(scene.when), false);
      const code = this.code ??= await import('../acts/stage'), { plan } = session.home, stage = { plan, space: session.nav.site.space, places: people?.places ?? await code.placesIn(plan, session.nav.site.space) };
      let blocked = code.block(show, scene, stage);
      // In a headset nobody is moved while it plays, so the visitor is taken to a place first that is in nobody's way.
      if (session.immersive) {
        const seat = code.audience(blocked, stage, feet);
        if (seat) { if (!feet || Math.hypot(seat.at[0] - feet[0], seat.at[2] - feet[2]) > 0.3 || Math.abs(seat.at[1] - feet[1]) > 0.5) await session.nav.flyTo([seat.at[0], seat.at[1] + EYE, seat.at[2]], [seat.to[0], seat.at[1] + EYE, seat.to[2]]); } else if (session.nav.site.roomAt(session.nav.viewer.toArray() as Vec3)?.id !== blocked.room.id) await views.enter(blocked.room.id);
        blocked = code.block(show, scene, { ...stage, keep: seat?.at ?? this.visitor(this.spare) });
      }
      const sparks = this.light(scene);
      const play = new code.Play(blocked, { people: people ?? code.NOBODY, spark: (who) => sparks.get(who) ?? null, still: calm, print: (type) => code.pictureOf(plan, scene.id, type), changed: () => this.tell() });
      if (from) play.resume(from);
      this.stage = { play, scene, sparks, look: null, key: '', held: 99, hour, led: true, free: '', host: false, about: code.standing(plan), looked: 0 };
      this.tell();
      this.direct(0, true, true);
      const told = code.interaction(session.nav.site, plan, show, scene, blocked.room.id);
      if (told) { window.dispatchEvent(new CustomEvent(INTERACTION, { detail: told })); this.stage.host = true; }
      this.options.changed();
      session.wake();
      if (dark || covered) for (let i = 0; i < SETTLES; i++) await new Promise((next) => { window.setTimeout(next, 120); window.requestAnimationFrame(next); session.wake(); });
      if (dark) void session.fade.in(0.5);
    } catch (error) {
      console.error(error); this.end(); void session.fade.in();
    } finally { this.starting = false; if (!this.stage) { changed(); this.view.show(null); void session.fade.in(); if (!this.residents) void this.call(); } }
  }
  /** Ends what plays. The visitor stays where the camera is, on his feet. */
  end(back = true): void {
    const { stage, options: { session } } = this;
    if (!stage) return;
    this.stage = null;
    stage.play.leave();
    for (const spark of stage.sparks.values()) spark.dispose();
    if (stage.host) window.dispatchEvent(new CustomEvent(LEAVE, { detail: { scene: this.show?.place, beat: stage.scene.id } }));
    this.view.show(null); this.view.mark(null, null, this.options.camera);
    if (this.here) for (const id of [...this.here.persons.keys()]) this.here.remove(id);
    if (!back) return;
    if (Math.abs(session.hour - stage.hour) > 0.05) session.setTime(stage.hour, false);
    if (!session.immersive && session.nav.mode === 'guided') session.nav.setMode('walk');
    if (this.residents === null) void this.call();
    this.options.changed();
  }
  private light(scene: Scene): Map<string, Light> {
    const { Orb, OrbMaterials, charactersOf } = this.code!, { show, options: { session } } = this, ids = Object.keys(scene.start).filter((who) => show!.cast[who]!.light), home = session.home!, out = new Map<string, Light>();
    if (ids.length === 0) return out;
    this.orbs ??= new OrbMaterials(home.materials.zones, session.features.ambientOcclusion !== null);
    const characters = charactersOf(ids.map((id) => show!.cast[id]!.name));
    ids.forEach((id, i) => { const orb = new Orb(characters[i]!, this.orbs!); home.group.add(orb.group); home.probes.excluded.add(orb.group); out.set(id, new Light(orb, (at) => { const r = session.nav.site?.roomAt(at); return r ? home.plan.rooms.findIndex((o) => o.id === r.id) : 0; }, () => home.probes.excluded.delete(orb.group))); });
    return out;
  }

  // ---- frames ----

  private update(delta: number): boolean {
    const { stage, here, options: { session, camera } } = this, seconds = Math.min(delta, 0.1);
    if (!stage) {
      if (!here) return false;
      this.residents?.update(seconds, session.hour, this.visitor(this.spare));
      if (session.immersive || !this.residents?.line) this.view.mark(null, null, camera); else { const { line } = this.residents, p = here.persons.get(line.id); this.view.mark(line, p ? above(p.figure.eye) : null, camera, line.text); }
      // Whoever only breathes needs fewer pictures.
      if ((this.owed += delta) < 1 / Math.max(1, here.rate || 4) - 0.004) return false;
      const due = Math.min(this.owed, 0.25); this.owed = 0;
      return here.update({ delta: due } as Parameters<People['update']>[0]);
    }
    if (here) here.still = stage.play.paused;
    stage.play.update(seconds);
    for (const spark of stage.sparks.values()) spark.step(stage.play.paused ? 0 : seconds, calm());
    here?.update({ delta: seconds } as Parameters<People['update']>[0]);
    if (!session.immersive) {
      this.direct(seconds);
      const { line } = stage.play, at = line && !line.unseen && stage.play.phase !== 'over' ? stage.sparks.get(line.who)?.at ?? here?.persons.get(line.who)?.figure.eye ?? null : null;
      this.view.mark(line && { id: line.who, name: this.show!.cast[line.who]!.name }, at && (here?.persons.get(line!.who)?.presence ?? 1) > 0 ? above(at) : null, camera);
    }
    return !stage.play.paused;
  }

  /** The camera: it cuts when something else counts, and otherwise stays. */
  private direct(seconds: number, atOnce = false, /** Nobody was drawn yet: they are where they will be. */ fresh = false): void {
    const { stage, options: { session, camera } } = this, { nav } = session;
    if (!stage || !nav.site || session.immersive) return;
    stage.held += seconds;
    if (!atOnce && stage.led && nav.mode !== 'guided') { stage.led = false; this.tell(); }
    if (!stage.led) return;
    const { shot } = stage.play, free = this.view.free(), covered = [free.x, free.h].map((v) => v.toFixed(2)).join();
    if (!atOnce && nav.traveling) return;
    const same = covered === stage.free, missed = !atOnce && this.misses(stage, seconds, free);
    if (!atOnce && !missed && same && (shot.key === stage.key || stage.held < HOLDS)) return;
    const seenAt = (id: string): Seen[] => {
      const spark = stage.sparks.get(id); if (spark) return spark.orb.shown ? [{ eye: spark.goal, yaw: 0, floor: spark.goal[1], light: true }] : [];
      const p = this.here?.persons.get(id), mark = stage.play.goalOf(id) ?? (p && !fresh ? null : stage.play.markOf(id));
      if (mark) return [{ eye: [mark.at[0], mark.at[1] + (mark.sits ? 0.72 : (p?.figure.height ?? 1.75) * 0.92), mark.at[2]], yaw: mark.yaw, floor: mark.place?.approach[1] ?? mark.at[1], ...(p && !fresh && Math.hypot(mark.at[0] - p.walker.at[0], mark.at[2] - p.walker.at[2]) > 0.6 && { way: [[...p.walker.at], ...(nav.site!.space.path([...p.walker.at], mark.place?.approach ?? mark.at) ?? [mark.at])] as Vec3[] }) }];
      return p && p.presence > 0 ? [{ eye: p.figure.eye, yaw: stage.play.yawOf(id) ?? p.walker.yaw, floor: p.walker.at[1] }] : [];
    };
    const who = shot.who.flatMap(seenAt), all = [...stage.play.blocked.start.keys()].flatMap(seenAt), thing = shot.thing ? this.here?.things.get(shot.thing)?.prop.at ?? null : null;
    if (who.length === 0) return;
    const ask: Ask = { kind: shot.kind, who, thing: thing && Math.hypot(...thing) > 0 ? thing : null, all, free, lamps: session.home!.plan.luminaires.filter((l) => HANGS.test(l.kind)).map((l) => l.position) , about: stage.about }, look = this.code!.lookAt(nav.site, ask, { tan: viewTan(camera.aspect, 0.5, 0.42), aspect: camera.aspect }, stage.look);
    const other = stage.key !== shot.key;
    stage.key = shot.key; stage.free = covered;
    if (!look) return;
    const before = stage.look, near = before && Math.hypot(look.eye[0] - before.eye[0], look.eye[1] - before.eye[1], look.eye[2] - before.eye[2]) < CLOSE, a = before && lookingAt(before.eye, before.target), b = lookingAt(look.eye, look.target), turned = a ? Math.abs(turnTo(a.yaw, b.yaw)) + Math.abs(a.pitch - b.pitch) : 9;
    if (near && turned < 0.02) return;
    stage.look = look; if (other) stage.held = 0;
    if (before && (!near || turned >= TURNS || calm())) nav.cutTo(look.eye, look.target); else void nav.flyTo(look.eye, look.target, before && !atOnce ? EASES : 0);
  }

  /** Whether whoever speaks, and stands or sits already, is not to be seen: somebody walked before him, or he is outside of the picture. */
  private misses(stage: Stage, seconds: number, free: Ask['free']): boolean {
    const { options: { session: { nav }, camera }, here } = this, { line, phase } = stage.play, speaker = line && !line.unseen && phase !== 'over' ? here?.persons.get(line.who) : null;
    if ((stage.looked += seconds) < LOOKS || stage.held < MISSES || !here || !stage.look || !speaker || speaker.presence === 0 || speaker.walker.moving) return false;
    stage.looked = 0;
    const all = [...here.persons.values()].filter((p) => p.presence > 0).map((p): Seen => ({ eye: p.figure.eye, yaw: p.walker.yaw, floor: p.walker.at[1] })), own = all.find(({ eye }) => eye === speaker.figure.eye) ?? { eye: speaker.figure.eye, yaw: speaker.walker.yaw, floor: speaker.walker.at[1] };
    return !this.code!.shows(nav.site!, stage.look, own, { all: all.filter((o) => Math.hypot(o.eye[0] - own.eye[0], o.eye[2] - own.eye[2]) > 0.05), free, about: stage.about }, { tan: viewTan(camera.aspect, 0.5, 0.42), aspect: camera.aspect });
  }

  // ---- what is said and pressed ----

  private told(scene: Scene, play: Play | null): Told {
    const { cast, kind, apps = {}, scenes } = this.show!, line = play?.line ?? null, over = play?.phase === 'over', chosen = play?.phase === 'ends' ? play.blocked.endings[play.chosen!]!.answer : null, ask = scene.steps.at(-1)!, i = scenes.indexOf(scene), app = scene.app && apps[scene.app] ? { id: scene.app, ...apps[scene.app] } : null;
    return {
      title: scene.title, setting: scene.when, cast: Object.keys(scene.start).map((id) => cast[id]!.name), label: kind === 'office' ? 'Fictional company. Real software.' : 'Fictional family. Real software.',
      line: line && { who: line.who, name: cast[line.who]!.name, text: line.text, unseen: line.unseen }, ask: play?.phase === 'asks' ? { text: ask.ask!, answers: ask.answers!.map((a) => a.answer) } : null,
      end: over ? { outcome: play!.outcome ?? scene.outcome, app, service: scene.service ?? null, next: scenes.length > 1 ? scenes[(i + 1) % scenes.length]!.id : null } : null, paused: play?.paused ?? false, astray: this.stage ? !this.stage.led : false, chosen, on: play?.phase === 'plays' ? 'question' : play?.phase === 'ends' ? 'end' : null,
    };
  }
  private tell(): void { const { stage } = this; if (stage && !this.options.session.immersive) this.view.show(this.told(stage.scene, stage.play)); }
  press(id: string): void {
    const { stage } = this, [, what = '', which = ''] = id.split(':') as [string, string?, string?];
    if (what === 'play') { void this.play(which); return; }
    if (!stage) { if (what === 'close' && this.starting) this.giveUp(); return; }
    const { play } = stage;
    switch (what as SceneButton extends `scene:${infer W}` ? W : never) {
      case 'pause': play.paused = !play.paused; break;
      case 'step': play.next(); play.paused = false; break;
      case 'skip': play.skip(); break;
      case 'again': play.again(); stage.key = ''; stage.held = 99; break;
      case 'follow': stage.led = true; stage.look = null; stage.key = ''; this.direct(0, true); break;
      case 'close': this.end(); return;
      case 'next': { const { scenes } = this.show!; void this.play(scenes[(scenes.indexOf(stage.scene) + 1) % scenes.length]!.id); return; }
      default: if (what === 'answer') play.answer(Number(which));
    }
    this.tell(); this.options.session.wake();
  }
  /** What a headset shows of it: the words at hand, the answers under them, both to be pressed with the ray. */
  extend(content: PanelContent): PanelContent {
    const { stage, show } = this;
    if (!stage) return show?.scenes.length ? { ...content, rows: [...content.rows, { title: 'Watch a scene', items: show.scenes.slice(0, 4).map((s) => ({ id: `scene:play:${s.id}`, label: s.title })) }] } : content;
    const { line, ask, end, paused, chosen, on } = this.told(stage.scene, stage.play), caption = end ? end.outcome + (end.app ? ` ${end.app.name}${end.service ? `, alternative to ${end.service}` : ''}.` : '') : ask ? `${line ? `${line.name}: ${line.text} ` : ''}${ask.text}` : line ? `${line.name}${line.unseen ? ', from the next room' : ''}: ${line.text}` : chosen ? `You chose: ${chosen}` : `${stage.scene.title}. With ${new Intl.ListFormat('en-GB').format(this.told(stage.scene, null).cast)}.`;
    const dock = ask ? ask.answers.map((label, i) => ({ id: `scene:answer:${i}`, label, active: true })) : [...(end ? [{ id: 'scene:next', label: 'Next scene' }] : [{ id: 'scene:pause', label: paused ? 'Go on' : 'Pause' }, { id: 'scene:skip', label: on === 'end' ? 'To the end' : 'To the question' }]), ...(end ? [{ id: 'scene:again', label: 'The other way' }] : [])];
    return { ...content, caption, aside: true, dock: [...dock, { id: 'scene:close', label: 'Leave' }] };
  }
  /** Leaves a scene whose figures are still on their way. */
  private giveUp(): void { this.empty(); this.view.show(null); void this.options.session.fade.in(); this.options.changed(); }
  private key(e: KeyboardEvent): void {
    const { stage } = this;
    if (!stage && this.starting && e.key === 'Escape' && !e.defaultPrevented && !inDialog()) { e.preventDefault(); e.stopPropagation(); this.giveUp(); return; }
    if (!stage || e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || inDialog()) return;
    const own = e.target instanceof Element && e.target.closest('button, a, input, select, textarea'), id: SceneButton | null = e.key === 'Escape' ? 'scene:close' : /^[1-3]$/.test(e.key) && stage.play.phase === 'asks' ? `scene:answer:${Number(e.key) - 1}` : own ? null : e.key === ' ' && stage.play.phase !== 'asks' ? 'scene:pause' : e.key === 'ArrowRight' && stage.led ? 'scene:step' : null;
    if (!id) return;
    e.preventDefault(); e.stopPropagation(); this.press(id);
  }
  dispose(): void { this.scope.dispose(); }
}
const above = ([x, y, z]: Readonly<Vec3>): Vec3 => [x, y + 0.24, z];

/** A companion's light in a scene. */
class Light implements Spark, Disposable {
  goal: Vec3 = [0, 0, 0];
  private from: Vec3 = [0, 0, 0];
  private left = 0;
  private long = 1;
  private speaks = 0;
  constructor(readonly orb: Orb, private readonly zone: (at: Vec3) => number, private readonly gone: () => void) { orb.radius = LAMP; }
  get at(): Vec3 { return this.orb.at.toArray() as Vec3; }
  put(at: Vec3): void { this.goal = at; this.left = 0; this.orb.at.set(...at); this.orb.zone = this.zone(at); }
  go(to: Vec3, seconds: number): void { this.from = this.at; this.goal = to; this.left = this.long = Math.max(0.3, seconds); }
  speak(seconds: number): void { this.speaks = seconds; }
  show(on: boolean): void { this.orb.shown = on; }
  step(seconds: number, still: boolean): void {
    const { orb, from, goal } = this;
    this.speaks = Math.max(0, this.speaks - seconds);
    if (this.left > 0) { this.left = Math.max(0, this.left - seconds); const t = 1 - this.left / this.long, k = t * t * (3 - 2 * t); orb.at.set(from[0] + (goal[0] - from[0]) * k, from[1] + (goal[1] - from[1]) * k, from[2] + (goal[2] - from[2]) * k); orb.zone = this.zone(this.at); }
    orb.state = this.speaks > 0 ? 'speaking' : this.left > 0 ? 'leading' : 'listening';
    orb.step(seconds, { settled: false, still });
  }
  dispose(): void { this.gone(); this.orb.dispose(); }
}
