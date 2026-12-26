import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { planFlight } from '../navigation/flight';
import { lookingAt, turnTo, type Pose } from '../navigation/pose';
import { levelOf, sectionOf } from '../navigation/section';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomeCut, HomeView, HomeViewMode } from '../scene/OpenHome';
import { firstView } from '../scene/firstView';
import type { HomePlan, PlanRoom } from '../scene/plan';
import type { HomeSession } from './HomeSession';
import { faces, frontOf, lowest, openedFor, openTo, outlookOn, wholeAt } from './outlook';

/** Closed, as it stands in its street. */
export const WHOLE: HomeView = { mode: 'whole' };
/** The ways to look at a home: as it stands, its roof off, its floors apart, sliced, or from within. */
export type Look = HomeViewMode | 'walk';
/** A place that the plan of a home gives a name to. */
export type Place = NonNullable<HomePlan['views']>[number];

export interface ViewHooks { /** A story that runs has to wait: the visitor goes their own way, or even into a room. */ stray(inside: boolean): void; /** A room is too full to stand in. */ refused(room: PlanRoom): void }

/** A cut nobody has chosen the place of yet. From above one looks into rooms best a little over their middle. */
const halved = (axis: HomeCut['axis'], flip: boolean): HomeCut => ({ axis, at: axis === 'y' ? 0.55 : 0.5, flip });
const DEGREES = 180 / Math.PI;
/** The share of its time for which a home that comes together still stands apart. */
const APART = 0.36;
/** Seconds that the way in from the street may take at most, and one from room to room. */
const IN = 4.8, ACROSS = 6;
/** The share of what the page leaves free that stays empty around a closed home. */
const BARE = 0.05;

/** Takes the home and the camera together from one way of looking to another. The little house, the names under it, the list of rooms and the pins all go through here. */
export class Views implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly listeners = new Set<() => void>();
  /** The cut made last, and whether the visitor has chosen its place. */
  private sliced: HomeCut | null = null;
  private placed = false;
  /** On the way into a room through the open top: the home closes only behind the visitor. */
  private entering = false;
  /** On the way to where one goes on on foot. */
  private trip: Promise<boolean> | null = null;
  private joining = false;
  private covered = false;

  constructor(private readonly session: HomeSession, private readonly hooks: ViewHooks) {
    this.scope.defer(session.onView(() => this.changed()));
    this.scope.defer(session.nav.onMode(() => {
      // From within, or in a story, a home without its roof makes no sense.
      if (this.within && !this.entering && this.open) session.setView(WHOLE);
      this.changed();
    }));
  }

  /** The one chosen. A story has none, and Photo Mode only that of an opened home. */
  get look(): Look | null {
    const { nav, view } = this.session;
    return this.trip || (nav.mode === 'walk' && !this.entering) ? 'walk' : view.mode !== 'whole' || nav.mode === 'orbit' ? view.mode : null;
  }
  private get open(): boolean { return this.session.view.mode !== 'whole'; }
  private get within(): boolean { const { mode } = this.session.nav; return mode === 'walk' || mode === 'guided'; }
  /** The axis from the front of the home to its back. */
  get through(): 'x' | 'z' { const { place } = this.session; return place && Math.abs(Math.sin(frontOf(place.plan))) > 0.75 ? 'x' : 'z'; }
  /** The one made, or the first there would be: open to the front, where nothing stands before the home. */
  get cut(): HomeCut {
    const { session: { view, place }, sliced, through: axis } = this;
    return view.cut ?? sliced ?? halved(axis, place !== null && openTo(axis, frontOf(place.plan)));
  }

  onChange(listener: () => void): () => void { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; }

  choose(look: Look): void {
    if (look === 'walk') { this.walk(); return; }
    this.go({ mode: look, ...(look === 'cut' && { cut: this.cut }) });
  }
  /** Shows a storey and what is under it, without what is above. */
  storey(storey: number): void { this.go({ mode: 'dollhouse', storey }); }

  /** Moves the plane to where the visitor wants it. */
  /** `stepping` is for whoever moves the cut a little at a time. */
  slice(cut: HomeCut, stepping = false): void { const from = stepping ? this.cut : null; this.placed = true; this.divide(this.level({ ...cut, at: Math.min(1, Math.max(0, cut.at)) }, from)); }
  /** The other way through: along the front, across it, then by height; open to where one looks from. */
  turn(): void {
    const { axis } = this.cut, next = axis === 'z' ? 'x' : axis === 'x' ? 'y' : 'z';
    this.placed = false;
    this.divide(this.section(next, next !== 'y' && openTo(next, this.session.nav.view.yaw)));
  }
  /** The other half. From above there is none: it would be the roof. */
  flip(): void { const { axis, at, flip = false } = this.cut; if (axis !== 'y') this.divide(this.placed ? { axis, at, flip: !flip } : this.section(axis, !flip)); }

  /** Picks a room out while the others step back, in an opened home. */
  light(room: string | null): void {
    const { session } = this, { view } = session;
    if (view.mode !== 'whole' && (view.room ?? null) !== room) session.setView({ ...view, room });
  }

  /** The home is about to come together by itself. */
  get gathering(): boolean { return this.joining; }
  /** Once it has been `uncovered`, a home that stands with its floors apart comes together while the camera goes round to its front. What the visitor does first ends that. */
  async gather(seconds: number, uncovered: Promise<unknown>): Promise<void> {
    const { session } = this, { nav } = session, pause = seconds * APART;
    this.joining = true;
    this.changed();
    await uncovered;
    if (!this.joining) return;
    const undisturbed = await Promise.race([nav.frame({ azimuth: 0 }, seconds), new Promise<true>((done) => { window.setTimeout(() => done(true), pause * 1000); })]);
    if (!this.joining) return;
    this.joining = false;
    if (this.open) session.setView(WHOLE);
    if (undisturbed && nav.mode === 'orbit') void nav.frame({ azimuth: 0 }, seconds - pause);
  }

  /** Much of the picture is covered, as by the little house on a phone, or not any more: a closed home has its place in the rest of it. */
  cover(on: boolean): void {
    const { nav, place } = this.session;
    if (on === this.covered) return;
    this.covered = on;
    if (!place || this.open || nav.mode !== 'orbit') return;
    // Whoever has turned the home keeps their side of it.
    const { eye, target } = firstView(place.plan);
    void nav.frame(Math.abs(turnTo(lookingAt(eye, target).yaw, nav.view.yaw)) > 0.02 ? { margin: BARE } : this.standing);
  }
  /** How a closed home is seen. */
  private get standing(): { azimuth?: number; margin?: number } { return this.covered ? { azimuth: 0, margin: BARE } : {}; }

  /** A home has just been built opened: the camera is at once where it shows best, or `aside` of there, in degrees. */
  arrive(aside: number): void {
    const { session } = this, { cut } = session.view;
    if (cut) { this.placed = true; this.sliced = this.level(cut); if (this.sliced.at !== cut.at) session.setView({ mode: 'cut', cut: this.sliced }, true); }
    this.settle(true);
    this.face(true, 0, aside);
  }
  /** Another home takes the place of this one. */
  leave(): void { this.joining = this.placed = false; this.sliced = null; }

  /** In by the front door, or out of a story and on from there. */
  walk(): void {
    const { nav, place } = this.session, { site } = nav, door = nav.mode === 'orbit' && site ? site.arrival(place!.plan.viewpoint.eye) : null, room = door && site!.roomAt([door.x, door.y, door.z]);
    if (room && this.open) { this.enter(room.id).catch(console.error); return; }
    this.stray(true);
    if (door) this.stand(door).catch(console.error); else nav.setMode('walk');
  }

  /** Into a room: of an opened home from above, through its open top, and in a headset with one step from the table. */
  async enter(id: string): Promise<void> {
    const { session, hooks } = this, { nav, place } = session, room = place?.plan.rooms.find((r) => r.id === id), { site } = nav;
    if (!room || !site) return;
    this.stray(true);
    const view = site.within(room);
    if (!view) { hooks.refused(room); return; }
    if (session.immersive || (this.open && !this.within)) await this.dive(room, (inside) => nav.flyInto(room, inside)); else await this.stand(view);
  }

  /** Takes the camera to a view, inside or out, within `most` seconds: from above an opened home through its open top, and otherwise through the doors of a closed one. False when something else came first. */
  fly(eye: Vec3, target: Vec3, most: number): Promise<boolean> {
    const { session } = this, { nav, view: { mode } } = session, room = this.open && mode !== 'cut' && nav.mode === 'orbit' && !session.immersive ? nav.site!.roomAt(eye) : null;
    if (room) {
      return this.dive(room, async (inside) => {
        const off = nav.onMove(() => { if (nav.indoorness === 1) { off(); inside(); } });
        try { return await nav.flyTo(eye, target); } finally { off(); }
      });
    }
    if (this.open) session.setView(WHOLE);
    const flight = session.immersive ? null : planFlight(nav.site!.air, nav.view, lookingAt(eye, target));
    return nav.flyTo(eye, target, flight ? Math.min(most, flight.seconds) : 0);
  }

  /** To a place worth a picture; one goes on from there on foot where there is a floor. */
  async visit({ eye, target }: Pick<Place, 'eye' | 'target'>): Promise<void> {
    const { nav } = this.session;
    this.stray(true);
    if (await this.fly(eye, target, ACROSS) && nav.site?.footing(eye)) nav.setMode('walk');
  }

  dispose(): void { this.listeners.clear(); this.scope.dispose(); }

  private go(view: HomeView): void {
    const { session, within } = this, { nav, place } = session, anew = view.mode !== session.view.mode, { sliced } = this;
    this.stray(false);
    // A cut that was pulled out of the home begins anew.
    if (view.mode === 'whole' && sliced && Math.abs(sliced.at - wholeAt(sliced)) < 0.01) { this.sliced = halved(sliced.axis, sliced.flip === true); this.placed = false; }
    // From within the roof comes off over one's head.
    const { x, y, z } = nav.viewer, here = within && view.mode === 'dollhouse' && view.storey === undefined ? nav.site?.roomAt([x, y, z]) : null, storey = here ? place!.plan.storeys.findIndex((s) => s.levels.includes(here.level)) : -1;
    session.setView(storey < 0 ? view : { ...view, storey });
    this.settle();
    if (view.mode === 'whole') { if (within && !this.covered) nav.setMode('orbit'); else void nav.frame(this.standing); } else if (within) void nav.flyOut(); else this.face(anew);
  }

  /** Cuts the home there, and goes round it when the cut could not be seen from here. */
  private divide(cut: HomeCut): void {
    const { session } = this, { nav, view } = session, before = view.mode === 'cut' && nav.mode !== 'walk' ? view.cut : undefined;
    this.sliced = cut;
    if (!before) { this.go({ mode: 'cut', cut }); return; }
    session.setView({ mode: 'cut', cut });
    if (nav.traveling) return;
    if (cut.axis !== before.axis || !cut.flip !== !before.flip) this.face((cut.axis === 'y') !== (before.axis === 'y')); else if (!faces(cut, nav.view.yaw * DEGREES)) this.face(false);
  }
  /** Where a cut across an axis lets one look into rooms, and not at a wall between them. Only an opened home says how far it reaches. */
  private section(axis: HomeCut['axis'], flip: boolean): HomeCut {
    const { home, place } = this.session, open = home?.opened;
    if (!open) return halved(axis, flip);
    if (axis !== 'y') return sectionOf(place!.plan, open.bounds(), axis, flip);
    const [low, top] = open.span('y');
    return { axis, at: (levelOf(place!.plan, top) - low) / (top - low), flip: false };
  }
  /** A cut from above goes past what lies between two rooms. */
  private level(cut: HomeCut, from: HomeCut | null = null): HomeCut {
    const { home, place } = this.session, open = home?.opened;
    if (cut.axis !== 'y' || !open) return cut;
    const [low, top] = open.span('y'), metres = (at: number): number => low + (top - low) * at;
    return { ...cut, at: (levelOf(place!.plan, top, metres(cut.at), from && metres(from.at)) - low) / (top - low) };
  }
  /** Moves a cut that nobody has chosen the place of to a good one. */
  private settle(atOnce = false): void {
    const { session } = this, { cut } = this;
    if (session.view.mode !== 'cut' || this.placed) return;
    session.setView({ mode: 'cut', cut: this.sliced = this.section(cut.axis, cut.flip === true) }, atOnce);
  }
  /** Takes the camera to where the chosen view shows the home best. `anew`: at the slope made for it, and not the one at which one looks now. */
  private face(anew: boolean, seconds?: number, aside = 0): void {
    const { session: { nav, view, place } } = this, { plan, skyline } = place!, { direction, slope } = outlookOn(view, skyline, lowest(view, plan.storeys), nav.view.yaw * DEGREES + aside, anew ? undefined : -nav.view.pitch * DEGREES);
    void nav.frame({ azimuth: direction - frontOf(plan) * DEGREES, elevation: slope }, seconds);
  }

  /** Into a room from above. The roof comes back once the visitor is below the ceiling. */
  private async dive(room: PlanRoom, go: (inside: () => void) => Promise<boolean>): Promise<boolean> {
    const { session } = this, { opened } = session.home ?? {}, inside = (): void => { if (this.entering) { this.entering = false; session.setView(WHOLE); } };
    const first = opened ? openedFor(opened.shown, opened.top, opened.storeyOf(room), !opened.rooms().some((shown) => shown.room === room)) : null;
    if (first) session.setView(first);
    this.entering = true;
    try { return await go(inside); } finally {
      if (this.within) inside();
      this.entering = false;
      this.changed();
    }
  }

  private async stand({ x, y, z, yaw, pitch }: Pose): Promise<void> {
    const { nav } = this.session, trip = this.trip = this.fly([x, y, z], [x - Math.sin(yaw), y + Math.min(-0.06, Math.tan(pitch)), z - Math.cos(yaw)], nav.mode === 'orbit' ? IN : ACROSS);
    this.changed();
    const there = await trip;
    if (this.trip !== trip) return;
    this.trip = null;
    if (there) nav.setMode('walk'); else this.changed();
  }

  private stray(inside: boolean): void { this.joining = false; this.hooks.stray(inside); }
  private changed(): void { for (const listener of [...this.listeners]) listener(); }
}
