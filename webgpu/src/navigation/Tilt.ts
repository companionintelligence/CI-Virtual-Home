import { Euler, Quaternion, Vector3 } from 'three/webgpu';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { headingOf, turnTo } from './pose';

const DEGREE = Math.PI / 180;
/** From lying on its back to standing upright, which is how a phone is looked through. */
const UPRIGHT = new Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), OUT = new Vector3(0, 0, 1);
/** Seconds a phone has to answer in. Laptops have the interface but nothing behind it. */
const PATIENCE = 1;

/** Which way someone looks through a phone, in radians, from what it reports and how far its picture is turned, in degrees. */
export function gazeThrough(alpha: number, beta: number, gamma: number, screen: number): { yaw: number; pitch: number } {
  const q = new Quaternion().setFromEuler(new Euler(beta * DEGREE, alpha * DEGREE, -gamma * DEGREE, 'YXZ')).multiply(UPRIGHT).multiply(new Quaternion().setFromAxisAngle(OUT, -screen * DEGREE)), d = new Vector3(0, 0, -1).applyQuaternion(q);
  return { yaw: headingOf(d.x, d.z), pitch: Math.asin(Math.min(1, Math.max(-1, d.y))) };
}

/** Looking around by turning the phone. It passes on by how much the phone was turned, so a finger can still move the view as well. */
export class Tilt implements Disposable {
  private scope: ResourceScope | null = null;
  private last: { yaw: number; pitch: number } | null = null;

  constructor(private readonly turn: (yaw: number, pitch: number) => void) {}

  static get available(): boolean { return typeof DeviceOrientationEvent !== 'undefined' && window.matchMedia('(pointer: coarse)').matches; }
  get on(): boolean { return this.scope !== null; }

  /** Call straight from a tap, as some phones ask their owner then. False when they say no, or there is nothing to feel a turn with. */
  async start(): Promise<boolean> {
    if (this.on) return true;
    const ask = (DeviceOrientationEvent as unknown as { requestPermission?(): Promise<PermissionState> }).requestPermission;
    if (ask && (await ask.call(DeviceOrientationEvent).catch(() => 'denied')) !== 'granted') return false;
    if (this.on) return true;
    const scope = this.scope = new ResourceScope();
    this.last = null;
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => { if (this.scope === scope && !this.last) this.stop(); resolve(this.scope === scope); }, PATIENCE * 1000);
      scope.defer(() => { window.clearTimeout(timer); resolve(false); });
      scope.listen(window, 'deviceorientation', (e) => {
        const { alpha, beta, gamma } = e as DeviceOrientationEvent;
        if (alpha === null || beta === null || gamma === null) return;
        this.feel(gazeThrough(alpha, beta, gamma, screen.orientation?.angle ?? 0));
        resolve(true);
      });
      // The numbers jump when the picture turns; the next ones are the new start.
      if (screen.orientation) scope.listen(screen.orientation, 'change', () => { this.last = null; });
    });
  }

  stop(): void { const { scope } = this; this.scope = null; this.last = null; scope?.dispose(); }
  dispose(): void { this.stop(); }

  private feel(now: { yaw: number; pitch: number }): void {
    const was = this.last ?? now, yaw = turnTo(was.yaw, now.yaw), pitch = now.pitch - was.pitch;
    // Smaller than the tremble of a hand.
    if (this.last && Math.abs(yaw) + Math.abs(pitch) < 0.0008) return;
    this.last = now;
    // Straight up or down there is no heading.
    this.turn(Math.abs(now.pitch) < 1.4 ? yaw : 0, pitch);
  }
}
