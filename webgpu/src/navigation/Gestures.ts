import { ResourceScope, type Disposable } from '../core/ResourceScope';

/** A thumb on the stick: where it went down on the page, and how far it has moved since. */
export interface Grip { x: number; y: number; dx: number; dy: number }

/** What pointers over the picture amount to. Distances are in pixels. */
export interface GestureHandlers {
  /** One finger or the main button. */
  drag(dx: number, dy: number): void;
  /** Two fingers, another button, or Shift. */
  slide(dx: number, dy: number): void;
  /** The first finger or button goes down, and the last one is lifted: with the speed of a drag in pixels a second, 0 when it had come to rest. */
  press(): void;
  release(vx: number, vy: number): void;
  /** Above 1 is closer: fingers moving apart, or the wheel. With the point between the fingers, or under the pointer. */
  zoom(factor: number, x: number, y: number): void;
  /** Where a mouse or a pen is while nothing is pressed, or null when it has left. */
  hover(at: { x: number; y: number } | null): void;
  /** A press that neither moved nor lasted. */
  tap(x: number, y: number, touch: boolean): void;
  /** Two quick taps of a finger in one place; the first was already told as a tap. */
  tapTwice(): void;
  /** The mouse while the page holds it. */
  look(dx: number, dy: number): void;
  /** A primary click aimed down the middle of a locked view. */
  aim?(): void;
  /** Whether a finger that goes down here, in shares of the picture, is for the stick. */
  grips(x: number, y: number): boolean;
  /** That finger moves, or is gone. */
  grip(grip: Grip | null): void;
}

interface Press { x: number; y: number; startX: number; startY: number; at: number; slides: boolean; touch: boolean; grip: boolean; /** It may still turn out to be a tap. */ still: boolean; /** Pixels a second of a drag, and when it last moved. */ vx: number; vy: number; moved: number }

/** Milliseconds a tap lasts at most, and until the second of two; and how far apart those may be, in pixels. */
const TAP = 400, TWICE = 320, APART = 40;
/** Milliseconds over which the speed of a drag is taken, and after which a finger that rests has none. */
const RECENT = 45, REST = 90;

/** Turns mouse, touch and pen into the same few gestures. */
export class Gestures implements Disposable {
  /** A finger has been used, so touch controls are worth showing. */
  touched = false;
  private readonly scope = new ResourceScope();
  private readonly presses = new Map<number, Press>();
  private tapped = { x: 0, y: 0, at: -Infinity };

  constructor(private readonly element: HTMLElement, private readonly handlers: GestureHandlers) {
    const on = <K extends keyof HTMLElementEventMap>(type: K, handler: (event: HTMLElementEventMap[K]) => void, options?: AddEventListenerOptions): void => this.scope.listen(element, type, handler as (event: Event) => void, options);
    on('pointerdown', (e) => this.down(e));
    on('pointermove', (e) => this.move(e));
    on('pointerup', (e) => this.up(e, true));
    on('pointercancel', (e) => this.up(e, false));
    on('lostpointercapture', (e) => this.up(e, false));
    on('pointerleave', () => handlers.hover(null));
    on('wheel', (e) => this.wheel(e), { passive: false });
    on('contextmenu', (e) => e.preventDefault());
    // The middle button would start the browser's own scrolling.
    on('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });
    this.scope.defer(() => this.unlock());
  }

  get locked(): boolean { return document.pointerLockElement === this.element; }

  /** Takes the mouse pointer, so that moving it looks around. False where the browser does not allow it. */
  async lock(): Promise<boolean> {
    if (this.locked) return true;
    if (typeof this.element.requestPointerLock !== 'function') return false;
    try {
      // Older browsers return nothing and answer with an event only.
      const answer = this.element.requestPointerLock() as Promise<void> | undefined;
      if (answer) await answer;
      else await new Promise<void>((resolve, reject) => { document.addEventListener('pointerlockchange', () => resolve(), { once: true }); document.addEventListener('pointerlockerror', () => reject(new Error('refused')), { once: true }); });
      return this.locked;
    } catch { return false; }
  }

  unlock(): void { if (this.locked) document.exitPointerLock(); }

  dispose(): void { this.scope.dispose(); this.presses.clear(); }

  private down(e: PointerEvent): void {
    if (this.locked) { if (e.button === 0) this.handlers.aim?.(); return; }
    const touch = e.pointerType === 'touch', box = this.element.getBoundingClientRect(), all = [...this.presses.values()], others = all.filter((p) => !p.grip);
    if (touch) this.touched = true;
    const grip = touch && others.length === all.length && this.handlers.grips((e.clientX - box.left) / (box.width || 1), (e.clientY - box.top) / (box.height || 1));
    if (!grip) for (const p of others) p.still = false;
    if (!grip && others.length === 0) this.handlers.press();
    this.presses.set(e.pointerId, { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, at: e.timeStamp, slides: e.button !== 0 || e.shiftKey, touch, grip, still: e.button === 0 && (grip || others.length === 0), vx: 0, vy: 0, moved: e.timeStamp });
    // Capture fails for pointers that are already gone; the gesture then ends at the edge of the picture.
    try { this.element.setPointerCapture(e.pointerId); } catch { /* see above */ }
  }

  private move(e: PointerEvent): void {
    // Some systems report a jump when the pointer is taken or warped back to the middle.
    if (this.locked) { if (Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) this.handlers.look(e.movementX, e.movementY); return; }
    const press = this.presses.get(e.pointerId);
    if (!press) { if (this.presses.size === 0 && e.pointerType !== 'touch') this.handlers.hover(this.place(e.clientX, e.clientY)); return; }
    const { startX, startY } = press, dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (press.still && Math.hypot(e.clientX - startX, e.clientY - startY) < (press.touch ? 10 : 4)) return;
    press.still = false;
    const other = [...this.presses].find(([id, p]) => id !== e.pointerId && !p.grip)?.[1];
    if (press.grip) this.handlers.grip({ x: startX, y: startY, dx: e.clientX - startX, dy: e.clientY - startY });
    else if (other) {
      const before = Math.hypot(press.x - other.x, press.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y), middle = this.place((e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
      if (before > 20 && after > 20) this.handlers.zoom(after / before, middle.x, middle.y);
      this.handlers.slide(dx / 2, dy / 2);
      press.vx = press.vy = other.vx = other.vy = 0;
    } else if (press.slides) this.handlers.slide(dx, dy);
    else {
      const passed = Math.max(1, e.timeStamp - press.moved), k = 1 - Math.exp(-passed / RECENT);
      press.vx += (dx / passed * 1000 - press.vx) * k; press.vy += (dy / passed * 1000 - press.vy) * k;
      this.handlers.drag(dx, dy);
    }
    press.moved = e.timeStamp;
    press.x = e.clientX; press.y = e.clientY;
  }

  private up(e: PointerEvent, ended: boolean): void {
    const press = this.presses.get(e.pointerId);
    if (!press) return;
    this.presses.delete(e.pointerId);
    if (press.grip && !press.still) this.handlers.grip(null);
    if (!press.grip && ![...this.presses.values()].some((p) => !p.grip)) { const k = Math.max(0, 1 - (e.timeStamp - press.moved) / REST); this.handlers.release(press.vx * k, press.vy * k); }
    if (ended && !press.touch && this.presses.size === 0) this.handlers.hover(this.place(e.clientX, e.clientY));
    if (!ended || !press.still || e.timeStamp - press.at > TAP) return;
    const spot = this.place(e.clientX, e.clientY), { x, y, at } = this.tapped, twice = press.touch && press.at - at < TWICE && Math.hypot(e.clientX - x, e.clientY - y) < APART;
    this.tapped = { x: e.clientX, y: e.clientY, at: twice ? -Infinity : e.timeStamp };
    if (twice) this.handlers.tapTwice(); else this.handlers.tap(spot.x, spot.y, press.touch);
  }

  /** A point of the page as one of the picture. */
  private place(x: number, y: number): { x: number; y: number } { const { left, top } = this.element.getBoundingClientRect(); return { x: x - left, y: y - top }; }

  private wheel(e: WheelEvent): void {
    e.preventDefault();
    const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.element.clientHeight : 1), { x, y } = this.place(e.clientX, e.clientY);
    // A pinch on a trackpad arrives as a wheel with Ctrl held, in much smaller steps.
    this.handlers.zoom(Math.exp(-Math.min(240, Math.max(-240, pixels)) * (e.ctrlKey ? 0.01 : 0.0016)), x, y);
  }
}
