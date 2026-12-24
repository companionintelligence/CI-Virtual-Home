// A wake action in the existing beat card, plus a native touch-sized button
// over the model's real power ring. No canvas gestures or global CSS are owned
// here. A paused wake preview uses the native Core power setter at a fixed
// story clock; releasing it returns control to the authored shot immediately.
import type { Rect } from './place.js';
import type { CorePowerPreview } from '../core-enclosure.js';

export const CORE_WAKE_IDS = {
  prompt: 'st-core-wake-prompt', button: 'st-core-wake-button', target: 'st-core-wake-target',
} as const;
export const CORE_WAKE_LABELS = {
  desktop: 'Click the Core button', touch: 'Tap the Core button', target: 'Wake the Core', waking: 'Core waking', awake: 'Core awake',
};
export const CORE_WAKE_TARGET_SIZE = 44;
type WakeBeat = { id: string; emphasis?: { wake?: boolean }; t0: number; t1: number };

export const isCoreWakeBeat = (beat: WakeBeat): boolean => beat.id === 'ftue-plug-in' || !!beat.emphasis?.wake;

/** Settle the existing power ramp without rewinding the beat or starting play.
 * `power` is powerOf(track), exactly as used by driveCoresForShot. */
export function coreWakeTime(beat: WakeBeat, clock: number, duration: number, power: { at: number; ramp?: number }): number | null {
  if (!isCoreWakeBeat(beat) || !Number.isFinite(duration) || duration <= 0 || !Number.isFinite(clock) || clock < beat.t0 - .01 || !power || power.at < 0) return null;
  const press = power.at * duration, awake = (power.at + (power.ramp || .1)) * duration + .001;
  if (!Number.isFinite(awake) || press < beat.t0 - .01 || press >= beat.t1 || awake >= beat.t1 || clock >= beat.t1) return null;
  return Math.max(beat.t0, clock, awake);
}

/** The exact inputs driveCoresForShot sends to the native power setter. */
export function coreWakePowerAt(clock: number, duration: number, power: { at: number; ramp?: number }): { power: number; pressed: boolean } {
  const always = !power || power.at < 0, seconds = always ? clock + 30 : clock - power.at * duration;
  return { power: always ? 1 : Math.max(0, Math.min(1, (clock / duration - power.at) / (power.ramp || .1))),
    pressed: !always && seconds >= 0 && seconds < .3 };
}

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/** CSS pixels relative to the player. Uses the live projection, including its
 * phone view offset, and rejects back faces, clipped/hidden models and UI bars. */
export function projectCoreWakeTarget(THREE: any, ring: any, camera: any, viewport: Rect, bounds: { w: number; h: number }, blocked: Rect[] = []): Rect | null {
  if (!ring || viewport.w <= 0 || viewport.h <= 0) return null;
  for (let n = ring; n; n = n.parent) if (!n.visible) return null;
  if (ring.material?.visible === false) return null;
  ring.updateWorldMatrix(true, false); camera.updateWorldMatrix(true, false);
  const centre = ring.getWorldPosition(new THREE.Vector3());
  const eye = camera.getWorldPosition(new THREE.Vector3());
  const normal = new THREE.Vector3(0, 0, 1).transformDirection(ring.matrixWorld);
  if (normal.dot(eye.sub(centre)) <= 0) return null;
  const point = centre.clone().project(camera);
  if (![point.x, point.y, point.z].every(Number.isFinite) || point.z < -1 || point.z > 1) return null;
  const x = viewport.x + (point.x + 1) * viewport.w / 2, y = viewport.y + (1 - point.y) * viewport.h / 2;
  const radius = ring.geometry.parameters.outerRadius;
  const radii = [[radius, 0, 0], [0, radius, 0]].map(p => {
    const edge = new THREE.Vector3(...p).applyMatrix4(ring.matrixWorld).project(camera);
    return Math.hypot((edge.x - point.x) * viewport.w / 2, (edge.y - point.y) * viewport.h / 2);
  });
  const size = Math.max(CORE_WAKE_TARGET_SIZE, 2 * Math.max(...radii) + 8);
  const rect = { x: x - size / 2, y: y - size / 2, w: size, h: size };
  if (![rect.x, rect.y, size].every(Number.isFinite) || rect.x < 0 || rect.y < 0 || rect.x + size > bounds.w || rect.y + size > bounds.h || blocked.some(b => overlaps(rect, b))) return null;
  return rect;
}

const styles = `
.st-core-wake-prompt { margin-block:.6em; }
.st-core-wake-button { display:flex; align-items:center; justify-content:center; gap:.5em; min-height:44px; max-width:100%; padding:.45em .65em; border:1px solid var(--primary); border-radius:var(--st-r-ctl); background:var(--primary); color:var(--primary-foreground); font:inherit; font-weight:600; text-align:start; white-space:normal; overflow-wrap:anywhere; cursor:pointer; pointer-events:auto; touch-action:manipulation; }
.st-core-wake-button svg { flex:none; width:1em; height:1em; }
.st-core-wake-button[aria-disabled="true"] { cursor:default; }
.st-core-wake-target { position:absolute; z-index:0; min-width:44px; min-height:44px; padding:0; border:0; border-radius:50%; background:transparent; cursor:pointer; pointer-events:auto; touch-action:manipulation; }
.st-core-wake-target[hidden] { display:none!important; }
.st-core-wake-target:hover { box-shadow:0 0 0 2px var(--primary); }
.st-core-wake-button:focus-visible, .st-core-wake-target:focus-visible { outline:3px solid var(--ring); outline-offset:3px; }
`;

type WakeOptions = {
  THREE: any; ring: any; camera: any; canvas: HTMLCanvasElement;
  root: HTMLElement; host: HTMLElement; card: HTMLElement;
  /** Pause in place and return its clock; null when the beat is no longer current. */
  activate(): number | null;
  preview(): CorePowerPreview;
  requestDraw(): void;
  complete(): void;
  reduced: boolean;
  rampMs: number;
  now?(): number;
  changed(): void;
  returnFocus(): void;
  labels?: typeof CORE_WAKE_LABELS;
};

export class CoreWakeInteraction {
  readonly prompt: HTMLElement;
  readonly button: HTMLButtonElement;
  readonly target: HTMLButtonElement;
  private style: HTMLStyleElement;
  private label: HTMLElement;
  private active = false;
  private awake = false;
  private disposed = false;
  private clock: number | null = null;
  private preview: CorePowerPreview | null = null;
  private wakeStart: number | null = null;
  private labels: typeof CORE_WAKE_LABELS;
  private instruction: string;
  private options: WakeOptions;

  constructor(options: WakeOptions) {
    this.options = options;
    const { card, host, root } = options, doc = root.ownerDocument;
    this.labels = options.labels || CORE_WAKE_LABELS;
    this.instruction = doc.defaultView?.matchMedia?.('(pointer: coarse)').matches ? this.labels.touch : this.labels.desktop;
    this.style = doc.createElement('style'); this.style.textContent = styles; host.append(this.style);
    this.prompt = doc.createElement('div'); this.prompt.id = CORE_WAKE_IDS.prompt; this.prompt.className = 'st-core-wake-prompt';
    this.button = doc.createElement('button'); this.button.id = CORE_WAKE_IDS.button; this.button.className = 'st-core-wake-button'; this.button.type = 'button';
    this.button.dataset.act = 'core-wake';
    this.button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M12 2v10M6.3 5.7a9 9 0 1 0 11.4 0"/></svg>';
    this.label = doc.createElement('span'); this.label.textContent = this.instruction; this.button.append(this.label);
    this.prompt.append(this.button);
    // Keep the action discoverable before a long narration in a phone sheet.
    // It participates in BeatCard.measure/put without changing popup.ts.
    const head = card.querySelector('.st-head');
    if (head) head.after(this.prompt); else card.prepend(this.prompt);
    this.target = doc.createElement('button'); this.target.id = CORE_WAKE_IDS.target; this.target.className = 'st-core-wake-target'; this.target.type = 'button';
    this.target.dataset.act = 'core-wake'; this.target.tabIndex = -1;
    this.target.setAttribute('aria-label', this.labels.target);
    this.target.setAttribute('aria-describedby', this.button.id);
    this.target.hidden = true; host.append(this.target);
    this.button.addEventListener('click', this.activate);
    this.target.addEventListener('click', this.activate);
  }

  private activate = (event: Event): void => {
    event.stopPropagation();
    if (this.disposed || !this.active || this.awake) return;
    const clock = this.options.activate();
    if (clock === null) return;
    this.awake = true;
    this.clock = clock;
    this.preview ||= this.options.preview();
    this.preview.set(0, !this.options.reduced);
    this.wakeStart = this.now();
    this.label.textContent = this.labels.waking;
    this.prompt.dataset.state = 'waking';
    this.button.setAttribute('aria-disabled', 'true');
    if (this.target === this.options.root.ownerDocument.activeElement) this.button.focus({ preventScroll: true });
    this.target.hidden = true;
    if (this.options.reduced) this.advanceWake();
    this.options.requestDraw();
    this.options.changed();
  };

  private now(): number { return this.options.now?.() ?? performance.now(); }
  private advanceWake(): void {
    if (this.wakeStart === null || !this.preview) return;
    const elapsed = Math.max(0, this.now() - this.wakeStart);
    const power = this.options.reduced ? 1 : Math.min(1, elapsed / Math.max(1, this.options.rampMs));
    this.preview.set(power, !this.options.reduced && elapsed < 300);
    this.options.requestDraw();
    if (power >= 1) {
      this.wakeStart = null;
      this.label.textContent = this.labels.awake;
      this.prompt.dataset.state = 'awake';
      this.options.complete(); this.options.changed();
    }
  }

  /** No timer or power preview survives a seek, Play or a beat change. */
  reset(): void {
    if (this.disposed) return;
    const changed = this.awake;
    if (this.preview) { this.preview.release(); this.preview = null; this.options.requestDraw(); }
    this.wakeStart = null;
    this.awake = false; this.clock = null; this.active = false; this.target.hidden = true;
    this.prompt.dataset.state = 'authored';
    this.label.textContent = this.instruction;
    this.button.removeAttribute('aria-disabled');
    if (changed) this.options.changed();
  }

  tick(on: boolean, clock: number, blocked: Rect[], seeking = false, playing = false): void {
    if (this.disposed) return;
    // Any movement of a paused clock is a seek, including forward seeks
    // within the same beat. Playback never arms the paused off-state.
    if (!on || seeking || (playing && this.preview) || (!playing && this.clock !== null && Math.abs(clock - this.clock) > .0001)) this.reset();
    this.clock = clock; this.active = on && !seeking;
    this.target.hidden = true;
    if (!this.active) return;
    if (!playing && !this.preview) {
      this.preview = this.options.preview(); this.preview.set(0);
      this.prompt.dataset.state = 'waiting'; this.options.requestDraw();
    }
    this.advanceWake();
    if (this.awake) return;
    const { root, canvas, THREE, ring, camera } = this.options;
    const r = root.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    const rect = projectCoreWakeTarget(THREE, ring, camera, { x: c.left - r.left, y: c.top - r.top, w: c.width, h: c.height }, { w: r.width, h: r.height }, blocked);
    if (!rect) return;
    Object.assign(this.target.style, { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px` });
    this.target.hidden = false;
  }

  dispose(): void {
    if (this.disposed) return;
    const focus = this.options.root.ownerDocument.activeElement;
    if (focus === this.button || focus === this.target) this.options.returnFocus();
    if (this.preview) { this.preview.release(); this.preview = null; this.options.requestDraw(); }
    this.wakeStart = null;
    this.disposed = true; this.active = false;
    this.button.removeEventListener('click', this.activate); this.target.removeEventListener('click', this.activate);
    this.prompt.remove(); this.target.remove(); this.style.remove();
  }
}
