import { Vector3 } from 'three/webgpu';
import { ResourceScope, type Disposable } from '../core/ResourceScope';

export type PointerKind = 'controller' | 'hand' | 'pinch' | 'gaze' | 'screen';

/** Something that points: a controller, a hand, a look with a pinch of the fingers, the head alone, or a finger on a phone. */
export interface Pointer {
  readonly kind: PointerKind;
  /** Its ray in the real room. */
  readonly origin: Vector3;
  readonly direction: Vector3;
  /** Null for the head, which points when nothing else does. */
  readonly source: XRInputSource | null;
  /** The ray is up to date. */
  tracked: boolean;
  /** The trigger or the pinch is held. */
  pressed: boolean;
  /** The thumbstick, to the right and forward from -1 to 1, or null without one. */
  stick: { x: number; y: number } | null;
}

/** What someone did with a pointer. A `cancel` is a press that led nowhere: the hand was lost, or the system took over. A grip is closed with `squeeze` and opened with `loosen`. */
export interface Act { type: 'press' | 'release' | 'cancel' | 'squeeze' | 'loosen' | 'menu'; pointer: Pointer }

interface Known extends Pointer { clicked: boolean; squeezed: boolean; waited: number; seen: number; buttons: boolean[] }

const KINDS: Record<XRTargetRayMode, PointerKind> = { 'tracked-pointer': 'controller', gaze: 'gaze', screen: 'screen', 'transient-pointer': 'pinch' };
/** Seconds a ray outlives a short loss of tracking. */
const BLINK = 0.15;
const DEAD = 0.12;

/**
 * The input sources of a session, told apart by the object itself, because places in the browser's list change hands when a
 * controller is put down for a hand. Works with any number of them, from none.
 */
export class Pointers implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly known = new Map<XRInputSource, Known>();
  private acts: Act[] = [];

  constructor(private readonly session: XRSession, private readonly space: () => XRReferenceSpace | null) {
    const on = (type: string, handler: (event: XRInputSourceEvent) => void): void => this.scope.listen(session, type, handler as unknown as (event: Event) => void);
    on('selectstart', (e) => { const p = this.meet(e.inputSource, e.frame); if (!p.pressed) { p.pressed = true; this.acts.push({ type: 'press', pointer: p }); } });
    // Sent before the end of every press that was not broken off.
    on('select', (e) => { const p = this.meet(e.inputSource, e.frame); p.clicked = true; p.waited = 0; });
    on('selectend', (e) => { const p = this.meet(e.inputSource, e.frame); this.end(p, p.clicked); p.clicked = false; });
    on('squeezestart', (e) => { const p = this.meet(e.inputSource, e.frame); if (!p.squeezed) { p.squeezed = true; this.acts.push({ type: 'squeeze', pointer: p }); } });
    on('squeezeend', (e) => this.loosen(this.meet(e.inputSource, e.frame)));
    this.scope.listen(session, 'inputsourceschange', (e) => { for (const source of (e as XRInputSourcesChangeEvent).removed) { const p = this.known.get(source); if (p) { this.end(p, p.clicked); this.loosen(p); this.known.delete(source); } } });
    this.scope.listen(session, 'visibilitychange', () => { if (session.visibilityState !== 'visible') for (const p of this.known.values()) this.lose(p); });
  }

  get all(): Pointer[] { return [...this.known.values()]; }

  /** Reads where everything points in this frame, and hands out what was done since the last one, in order. `now` is in seconds. */
  update(frame: XRFrame, now: number): Act[] {
    if (this.session.visibilityState === 'visible') for (const source of this.session.inputSources) {
      const p = this.meet(source, frame, now);
      if (now - p.seen > BLINK) { p.tracked = false; this.lose(p); }
      // A few devices report the whole press as one event.
      if (p.clicked && !p.pressed && ++p.waited > 2) { p.clicked = false; this.acts.push({ type: 'press', pointer: p }, { type: 'release', pointer: p }); }
      const pad = source.gamepad;
      if (!pad || p.kind !== 'controller') continue;
      // Sticks come after touchpads; a pad counts while it is pressed.
      const [x = 0, y = 0] = pad.axes.length >= 4 ? pad.axes.slice(2, 4) : pad.buttons[2]?.pressed ? pad.axes : [], far = Math.hypot(x, y), k = far > DEAD ? Math.min(1, (far - DEAD) / (1 - DEAD)) / far : 0;
      p.stick = pad.axes.length >= 2 ? { x: x * k, y: -y * k } : null;
      const down = pad.buttons.map((b) => b.pressed);
      if ((down[4] && !p.buttons[4]) || (down[5] && !p.buttons[5])) this.acts.push({ type: 'menu', pointer: p });
      p.buttons = down;
    }
    const acts = this.acts;
    this.acts = [];
    return acts;
  }

  /** A short buzz in the hand, where there is a motor for it. */
  pulse(pointer: Pointer, strength: number, ms: number): void {
    const pad = pointer.source?.gamepad;
    void pad?.hapticActuators?.[0]?.pulse(strength, ms)?.catch(() => { /* not every controller has one */ });
  }

  dispose(): void { this.scope.dispose(); this.known.clear(); this.acts = []; }

  private end(p: Known, clicked: boolean): void { if (p.pressed) { p.pressed = false; this.acts.push({ type: clicked ? 'release' : 'cancel', pointer: p }); } }
  private loosen(p: Known): void { if (p.squeezed) { p.squeezed = false; this.acts.push({ type: 'loosen', pointer: p }); } }
  private lose(p: Known): void { this.end(p, false); this.loosen(p); }

  private meet(source: XRInputSource, frame: XRFrame, now?: number): Known {
    let p = this.known.get(source);
    if (!p) {
      p = { kind: source.hand ? 'hand' : KINDS[source.targetRayMode], origin: new Vector3(), direction: new Vector3(0, 0, -1), source, tracked: false, pressed: false, stick: null, clicked: false, squeezed: false, waited: 0, seen: -Infinity, buttons: [] };
      this.known.set(source, p);
    }
    const space = this.space(), pose = space && frame.getPose(source.targetRaySpace, space);
    if (pose) {
      const { position: o, matrix: m } = pose.transform;
      p.origin.set(o.x, o.y, o.z); p.direction.set(-m[8]!, -m[9]!, -m[10]!).normalize();
      p.tracked = true;
      if (now !== undefined) p.seen = now;
    }
    if (p.seen === -Infinity && now !== undefined) p.seen = now;
    return p;
  }
}
