import { Vector3, type Object3D } from 'three/webgpu';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { FloorMarker } from '../navigation/FloorMarker';
import type { PickListener } from '../navigation/NavigationController';
import { approach, clamp } from '../navigation/pose';
import type { Site } from '../navigation/Site';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { aim, blind, SnapTurn, type Aim } from './aim';
import type { Fade } from './Fade';
import type { Pointer } from './Pointers';
import type { Rig } from './Rig';
import { Beam } from './visuals';

const TURN = Math.PI / 6;
/** Seconds of fading out and back in. Turns are quick; someone who asked for less motion gets the same short blink for both. */
const GO = [0.12, 0.14] as const, SPIN = [0.05, 0.09] as const, CALM = [0.08, 0.08] as const;
/** How far the stick is pushed to aim, and let go to go. */
const PUSH = 0.6, REST = 0.3, ASIDE = 0.55;

export interface LocomotionOptions {
  rig: Rig; fade: Fade;
  /** The world, for the marker on the floor. */ scene: Object3D;
  /** The real room is in sight, which keeps its own floor and shows its own walls. */ passthrough: boolean;
  calm: boolean;
  pulse(pointer: Pointer, strength: number, ms: number): void;
  pick?: PickListener;
}

/** The ground of a bank that is too steep to be led to, under someone who walks up it on their own legs. Down one they stay as high as they were, as at the edge of a floor. */
function bank({ space: { relief } }: Site, x: number, z: number, y: number): number | null {
  const land = relief?.at(x, z);
  return land !== undefined && land > y && land < y + 1 ? land : null;
}

/** Moves the wearer of a headset: by pointing at the floor, by turns of 30 degrees, and never in sight. Every move happens on a black frame. */
export class LocomotionController implements Disposable {
  /** Off while the home is a model on the table. */
  enabled = true;
  site: Site | null = null;
  /** How often the wearer was moved so far. */
  jumps = 0;
  private readonly scope = new ResourceScope();
  private readonly beam = this.scope.own(new Beam());
  private readonly marker = this.scope.own(new FloorMarker());
  private readonly turns = new WeakMap<Pointer, SnapTurn>();
  /** Sticks that have to come back to rest before they aim again. */
  private readonly spent = new WeakSet<Pointer>();
  private aiming: { pointer: Pointer; stick: boolean; since: number; aim: Aim } | null = null;
  private move: Promise<boolean> | null = null;
  private shade = 0;

  constructor(private readonly options: LocomotionOptions) { options.rig.tools.add(this.beam.mesh); options.scene.add(this.marker.mesh); }

  /** The pointer that looks for a place to go. */
  get pointer(): Pointer | null { return this.aiming?.pointer ?? null; }
  /** Where letting go would lead, or null. */
  get target(): Vec3 | null { return this.aiming?.aim.place ?? null; }

  /** `now` is in seconds; `taken` tells which pointers are busy with the panel. */
  update(delta: number, now: number, pointers: readonly Pointer[], taken: (pointer: Pointer) => boolean): void {
    const { options: { rig, passthrough, fade }, site } = this;
    if (this.aiming && (!pointers.includes(this.aiming.pointer) || taken(this.aiming.pointer))) this.stop();
    if (this.enabled) for (const pointer of pointers) this.steer(pointer, now, taken(pointer));
    if (this.aiming) this.show(this.aim(this.aiming.pointer));
    if (!site || !this.enabled || passthrough) { this.shade = 0; return; }
    const { head, feet } = rig, floor = site.space.floorAt(head.x, head.z, feet[1]) ?? bank(site, head.x, head.z, feet[1]);
    // Up a step by one's own legs. The floor follows the feet as it would.
    if (!this.move && floor !== null && Math.abs(floor - feet[1]) > 0.002) rig.level(approach(feet[1], floor, 9, delta));
    this.shade = clamp(this.shade + (site.space.buried(head.x, head.y, head.z) || site.under([head.x, head.y, head.z]) ? delta / 0.4 : -delta / 0.25), 0, 1);
    fade.shade = this.shade * 0.94;
  }

  /** Starts to aim with a trigger or a pinch. */
  press(pointer: Pointer, now: number): void { if (this.enabled && this.site && !this.aiming && !this.move) this.aiming = { pointer, stick: false, since: now, aim: this.aim(pointer) }; }

  /** Lets go of the trigger or the pinch: goes there, if one can stand there. */
  release(pointer: Pointer, now: number): void {
    const { aiming } = this;
    if (!aiming || aiming.stick || aiming.pointer !== pointer) return;
    // Fingers touch by accident; a look with a pinch is meant.
    if (pointer.kind === 'hand' && now - aiming.since < 0.12) { this.stop(); return; }
    const ray = this.ray(pointer), { rig: { head }, pick, fade } = this.options;
    if (pick && !fade.busy && !blind(this.site!, [head.x, head.y, head.z], ray.origin) && pick(ray.origin, ray.direction)) {
      this.stop();
      this.options.pulse(pointer, 0.25, 20);
    } else this.commit(this.aim(pointer, ray));
  }

  cancel(pointer: Pointer): void { if (this.aiming?.pointer === pointer) this.stop(); }

  /** Takes the wearer somewhere, after whatever move is under way. `meanwhile` is called while it is dark. */
  async goTo(feet: Vec3, heading?: number, meanwhile?: () => void): Promise<boolean> {
    while (this.move) await this.move;
    const { rig } = this.options;
    return this.blink(GO, () => { rig.place(feet, heading ?? rig.heading); meanwhile?.(); });
  }

  /** 1 is a turn to the left, -1 to the right. */
  async turn(way: number): Promise<boolean> { return this.move || this.options.fade.busy ? false : this.blink(SPIN, () => this.options.rig.turn(way * TURN)); }

  dispose(): void { this.scope.dispose(); }

  private steer(pointer: Pointer, now: number, taken: boolean): void {
    const { stick } = pointer;
    if (!stick) return;
    let turn = this.turns.get(pointer);
    if (!turn) this.turns.set(pointer, (turn = new SnapTurn()));
    const way = turn.read(stick.x, stick.y, now), { aiming } = this;
    if (Math.abs(stick.x) < REST && Math.abs(stick.y) < REST) this.spent.delete(pointer);
    if (aiming?.stick && aiming.pointer === pointer) { if (stick.y < REST) { this.spent.add(pointer); this.commit(aiming.aim); } return; }
    if (way !== 0 && !aiming) void this.turn(way);
    if (!aiming && !this.move && !taken && this.site && !this.spent.has(pointer) && stick.y > PUSH && Math.abs(stick.x) < ASIDE) this.aiming = { pointer, stick: true, since: now, aim: this.aim(pointer) };
  }

  private ray(pointer: Pointer): { origin: Vec3; direction: Vec3 } {
    const { rig } = this.options, { x, y, z } = rig.toWorld(pointer.origin.clone()), d = rig.directionToWorld(pointer.direction.clone());
    return { origin: [x, y, z], direction: [d.x, d.y, d.z] };
  }

  private aim(pointer: Pointer, { origin, direction } = this.ray(pointer)): Aim {
    const { head } = this.options.rig;
    return aim(this.site!, [head.x, head.y, head.z], origin, direction, pointer.kind === 'controller');
  }

  private show(now: Aim): void {
    const { aiming, options: { rig, pulse } } = this, valid = now.place !== null;
    if (valid !== (aiming!.aim.place !== null)) pulse(aiming!.pointer, 0.12, 10);
    aiming!.aim = now;
    this.beam.show(now.points.map(([x, y, z]) => rig.toRoom(new Vector3(x, y, z))), rig.local, { flows: true, valid });
    if (now.place) this.marker.show(now.place, true, { heading: rig.heading, lies: this.site!.space.lie(now.place, 0.7) });
    else if (now.end) this.marker.show(now.end, false, { size: 0.45, lies: Math.abs(now.end[1] - (this.site!.space.relief?.at(now.end[0], now.end[2]) ?? Infinity)) < 0.05 ? this.site!.space.lie(now.end, 0.45) : null });
    else this.marker.hide();
  }

  private commit({ place }: Aim): void {
    const { aiming, options: { pulse } } = this;
    this.stop();
    if (place && !this.options.fade.busy) { pulse(aiming!.pointer, 0.25, 20); void this.goTo(place); } else pulse(aiming!.pointer, 0.3, 40);
  }

  private stop(): void {
    if (this.aiming?.stick) this.spent.add(this.aiming.pointer);
    this.aiming = null;
    this.beam.hide(); this.marker.hide();
  }

  private blink(pace: readonly [number, number], change: () => void): Promise<boolean> {
    const { fade, calm } = this.options, [out, back] = calm ? CALM : pace;
    const move = (async () => {
      await fade.out(out);
      const goes = !this.scope.disposed;
      if (goes) { change(); this.jumps++; }
      this.move = null;
      void fade.in(back);
      return goes;
    })();
    this.move = move;
    return move;
  }
}
