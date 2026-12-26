import { Vector3, type PerspectiveCamera } from 'three/webgpu';
import type { HomeSession } from '../app/HomeSession';
import type { Views } from '../app/Views';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { aimOf, directedPlaces, markOf, type StoryPlace } from '../player/places';
import type { Story } from '../player/story';
import { composed, findView } from '../player/views';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { button, h, icon, type Child } from '../ui/dom';
import type { StudioHUD } from '../ui/StudioHUD';
import type { ThingToFind } from './told';

export interface ThingsOptions {
  story: Story; places: readonly StoryPlace[]; session: HomeSession; views: Views; camera: PerspectiveCamera; hud: StudioHUD; parent: HTMLElement;
  /** The visitor goes their own way: a tour that runs waits. */ stray(): void;
  /** Goes to a stop of the tour. */ tell(index: number): void;
}

/** Metres within which a thing says that it is one, and how many do at a time. */
const NEAR = 4.2, MOST = 3;
/** Metres of a thing at most that may be in front of its middle. */
const DEEP = 0.6;
/** Milliseconds between two looks at what is near. */
const EVERY = 160;
/** Seconds the camera takes to a thing at most. */
const LONGEST = 5;

interface Sign { thing: ThingToFind; place: StoryPlace; at: Vector3; element: HTMLButtonElement; near: boolean }

/** The things of a life that stand in the home: a quiet ring on one that is near, its words from close by, and a list of all of them. */
export class Things implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly root = h('div', { class: 'things', role: 'group', 'aria-label': 'Things near you' });
  private readonly card = h('div', { class: 'thing-card', 'data-shown': 'false' });
  private readonly signs: Sign[];
  private open: Sign | null = null;
  private before: Element | null = null;
  private looked = 0;

  constructor(private readonly options: ThingsOptions) {
    const { story, places, session, hud, parent } = options, { root, card } = this;
    this.signs = story.life!.things.flatMap((thing): Sign[] => {
      const place = directedPlaces(places, thing.place)[0];
      if (!place) return [];
      const { min, max } = markOf(place), element = h('button', { type: 'button', class: 'thing', hidden: true, 'aria-label': `Look at: ${thing.name}`, on: { click: () => this.show(sign) } }, h('i'), h('span', null, thing.name));
      const sign: Sign = { thing, place, element, near: false, at: new Vector3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2) };
      return [sign];
    });
    root.append(...this.signs.map((s) => s.element));
    parent.append(root, card);
    this.scope.defer(() => { root.remove(); card.remove(); hud.setThings(null); });
    hud.setThings(this.list());
    const animate = (): boolean => { this.follow(); return false; };
    session.animators.add(animate);
    this.scope.defer(() => { session.animators.delete(animate); });
    this.scope.listen(window, 'keydown', (event) => {
      const e = event as KeyboardEvent;
      if (e.key !== 'Escape' || !this.open || hud.panels.active) return;
      e.preventDefault(); e.stopImmediatePropagation();
      this.close();
    }, { capture: true });
  }

  /** What a headset lists of the room one is in, and what it says of the one that was chosen. */
  get panel(): { caption: string | null; items: { id: string; label: string; active: boolean }[] } {
    const { nav } = this.options.session, { x, y, z } = nav.viewer, here = nav.site?.roomAt([x, y, z])?.id ?? null, { open } = this;
    return { caption: open && `${open.thing.name}. ${open.thing.what} ${open.thing.why}`, items: this.signs.filter((s) => (s.place.zone ?? null) === here).slice(0, 6).map((s) => ({ id: `thing:${s.thing.id}`, label: s.thing.name, active: s === open })) };
  }
  press(id: string): void { const sign = this.signs.find((s) => s.thing.id === id); if (sign === this.open) this.close(); else if (sign) this.show(sign); }

  private list(): Child[] {
    const rooms = new Map<string, Sign[]>();
    for (const s of this.signs) rooms.set(s.thing.room, [...rooms.get(s.thing.room) ?? [], s]);
    return [...rooms].flatMap(([room, signs]) => [h('h3', null, room), h('ul', null, ...signs.map((s) => h('li', null, h('button', { type: 'button', class: 'room', on: { click: () => { this.options.hud.panels.close(); this.show(s); } } }, s.thing.name))))]);
  }

  private show(sign: Sign): void {
    const { story, session, views, hud, camera, tell } = this.options, { nav, home } = session, { thing, place } = sign;
    if (!nav.site || !home) return;
    this.options.stray();
    this.before = document.activeElement;
    this.open = sign;
    const scenes = story.beats.flatMap((b, i) => (b.told?.kind === 'scene' && b.anchor.role === thing.id ? [{ b, i }] : [])), id = `thing-${thing.id}`;
    this.card.replaceChildren(h('article', { class: 'card glass', role: 'dialog', 'aria-labelledby': id },
      h('header', { class: 'told-head' }, h('div', null, h('p', { class: 'told-when' }, thing.room), h('h2', { id, tabindex: -1 }, thing.name)), button({ icon: 'close', label: 'Close', class: 'tool', press: () => this.close() })),
      h('div', { class: 'card-scroll' }, h('p', { class: 'thing-what' }, thing.what), h('p', null, thing.why), h('p', { class: 'thing-use' }, thing.use),
        scenes.length > 0 && h('div', { class: 'thing-scenes' }, h('h3', null, scenes.length > 1 ? 'What happened here' : 'It happened here'), ...scenes.map(({ b, i }) => h('button', { type: 'button', class: 'row', on: { click: () => { this.close(false); tell(i); } } }, icon('play'), h('span', null, b.title, b.told!.when && h('small', null, b.told!.when))))))));
    this.card.dataset.shown = 'true';
    this.card.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
    hud.fitted();
    const view = findView(nav.site, place, { framing: 'close', ...(thing.at && { at: thing.at }) }, home.ground);
    if (!view) return;
    // Beside the card, or over it on a phone.
    const wide = window.matchMedia('(min-width: 768px), (max-height: 500px)').matches, { aspect } = camera, lens = { tan: Math.tan(camera.fov * Math.PI / 360), aspect };
    void views.fly(view.eye, composed({ eye: view.eye, focus: aimOf(place).focus as Vec3 }, lens, wide ? -0.24 : 0, wide ? 0 : 0.36), LONGEST);
  }
  private close(refocus = true): void {
    if (!this.open) return;
    const { before, card, open } = this, inside = card.contains(document.activeElement);
    this.open = null;
    card.dataset.shown = 'false';
    card.replaceChildren();
    if (refocus && inside) { const to = before instanceof HTMLElement && before.offsetParent ? before : open.element; to.focus({ preventScroll: true }); }
    this.looked = 0;
  }

  /** Whether somebody looks around in the home by themselves. */
  private get free(): boolean {
    const { session, parent } = this.options, { tour, photo } = parent.dataset;
    return session.view.mode === 'whole' && session.nav.mode !== 'orbit' && !session.immersive && photo === undefined && tour !== 'on' && tour !== 'ready' && tour !== 'ended';
  }
  private follow(): void {
    const { options: { session: { nav }, camera, parent }, signs, root } = this, now = performance.now();
    // The tour goes on, or somebody opens the home: the words belong to where one stood.
    if (this.open && !this.options.session.immersive && (parent.dataset.tour === 'on' || nav.mode === 'orbit')) this.close(false);
    const free = this.free && !this.open;
    root.toggleAttribute('data-on', free);
    if (!free) { for (const s of signs) s.element.hidden = true; this.looked = 0; return; }
    const { clientWidth: w, clientHeight: height } = root, p = new Vector3(), seen: { s: Sign; x: number; y: number; off: number }[] = [];
    if (now - this.looked > EVERY) { this.looked = now; this.look(); }
    for (const s of signs) {
      if (s.near) p.copy(s.at).project(camera);
      const off = Math.hypot(p.x, p.y), on = s.near && p.z < 1 && Math.abs(p.x) < 0.94 && Math.abs(p.y) < 0.84;
      if (on) seen.push({ s, x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * height, off }); else if (document.activeElement !== s.element) s.element.hidden = true;
    }
    seen.sort((a, b) => a.off - b.off);
    seen.forEach(({ s: { element }, x, y }, i) => {
      element.hidden = i >= MOST && document.activeElement !== element;
      element.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      // The one that is looked at says its name.
      element.toggleAttribute('data-named', i === 0 && seen[0]!.off < 0.45);
      element.toggleAttribute('data-left', x > w - 180);
    });
  }
  /** Which things are near, with nothing in front of them. */
  private look(): void {
    const { nav } = this.options.session, { site, viewer: v } = nav, eye: Vec3 = [v.x, v.y, v.z], ahead = this.options.camera.getWorldDirection(new Vector3());
    for (const s of this.signs) {
      const to: Vec3 = [s.at.x - v.x, s.at.y - v.y, s.at.z - v.z], far = Math.hypot(...to);
      // What a ring lies on may be in front of its middle.
      const { min, max } = markOf(s.place), deep = Math.min(Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2 + 0.25, DEEP);
      s.near = far < NEAR && far > 0.3 && s.at.clone().sub(v).dot(ahead) > 0 && !!site && (far <= deep || site.space.raycast(eye, [to[0] / far, to[1] / far, to[2] / far], far - deep) === null);
    }
  }

  dispose(): void { this.scope.dispose(); }
}
