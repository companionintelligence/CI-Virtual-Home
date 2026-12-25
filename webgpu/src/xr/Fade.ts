import { Mesh, MeshBasicNodeMaterial, PlaneGeometry, type Node } from 'three/webgpu';
import { cameraProjectionMatrix, positionGeometry, uniform, vec3, vec4 } from 'three/tsl';
import { ResourceScope, type Disposable } from '../core/ResourceScope';

/**
 * Black over everything while the view jumps or a home is swapped. On a screen it is a sheet above the canvas, so no lens effect
 * draws over it and it keeps moving while the page is busy. In a headset it is a quad that fills both eyes and follows the frames.
 * Every `out` is matched by one `in`; it stays dark until the last of those who darkened it is done.
 */
export class Fade implements Disposable {
  /** What a headset sees; it belongs in the scene for as long as a session lasts. */
  readonly mesh: Mesh;
  /** Darkness on top of the fade, 0 to 1, for a head that is inside a wall. */
  shade = 0;
  private readonly scope = new ResourceScope();
  private readonly sheet = document.createElement('div');
  private readonly opacity = uniform(0);
  private immersive = false;
  private holds = 0;
  private level = 0;
  private goal = 0;
  private rate = 1;
  /** The level has been on display for a frame. */
  private shown = true;
  /** One more black frame before it lifts: whatever moved in between is never seen moving. */
  private held = false;
  private waiting: (() => void)[] = [];
  private timer = 0;

  constructor(overlay: HTMLElement) {
    this.sheet.setAttribute('aria-hidden', 'true');
    this.sheet.style.cssText = 'position:absolute;inset:0;background:var(--fade-color,#000);opacity:0;visibility:hidden;pointer-events:none';
    // Behind the controls, which stay in reach.
    overlay.prepend(this.sheet);
    const material = this.scope.own(new MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false }));
    material.name = 'fade';
    // A sheet a metre ahead of whichever eye is drawn, wide enough for any view. It has to ask for the camera: three.js draws eye by eye what does.
    material.vertexNode = cameraProjectionMatrix.mul(vec4(positionGeometry.xy.mul(50), -1, 1));
    material.colorNode = vec3(0) as unknown as Node<'vec3'>;
    material.opacityNode = this.opacity;
    this.mesh = new Mesh(this.scope.own(new PlaneGeometry(2, 2)), material);
    this.mesh.name = 'fade';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10_000;
    this.mesh.visible = false;
    this.scope.defer(() => { window.clearTimeout(this.timer); this.mesh.removeFromParent(); this.sheet.remove(); this.settle(); });
  }

  /** Whether nothing can be seen. */
  get dark(): boolean { return this.level >= 1; }
  get busy(): boolean { return this.holds > 0 || this.level > 0; }

  /** Resolves once black has been on display, so whatever happens next goes unseen. */
  out(seconds = 0.16): Promise<void> { this.holds++; return this.to(1, seconds); }
  /** Resolves once the picture is back, or at once when someone else still keeps it dark. */
  in(seconds = 0.22): Promise<void> { this.holds = Math.max(0, this.holds - 1); return this.holds > 0 ? Promise.resolve() : this.to(0, seconds); }

  /** Moves the fade between the screen and a headset, as dark as whoever holds it wants it. */
  setImmersive(immersive: boolean): void {
    if (immersive === this.immersive || this.scope.disposed) return;
    this.immersive = immersive;
    this.level = this.goal = this.holds > 0 ? 1 : 0;
    this.shade = 0;
    this.shown = !immersive;
    this.held = false;
    this.paint();
    window.clearTimeout(this.timer);
    this.cover(!immersive && this.goal === 1 ? 1 : 0, 0);
    this.settle();
  }

  /** Call once a frame, before drawing. */
  update(delta: number): void {
    if (!this.immersive) return;
    if (this.held) this.held = false;
    else if (this.level !== this.goal) {
      const step = this.rate * delta;
      this.level = this.goal > this.level ? Math.min(this.goal, this.level + step) : Math.max(this.goal, this.level - step);
      this.shown = false;
    } else if (!this.shown) { this.shown = true; this.settle(); }
    this.paint();
  }

  dispose(): void { this.scope.dispose(); }

  private to(goal: number, seconds: number): Promise<void> {
    if (this.scope.disposed) return Promise.resolve();
    const turned = goal !== this.goal;
    this.goal = goal;
    this.rate = 1 / Math.max(0.001, seconds);
    if (turned) { this.settle(); if (this.immersive) { this.shown = false; this.held = goal === 0; } }
    if (this.immersive) return this.level === goal && this.shown ? Promise.resolve() : new Promise((resolve) => { this.waiting.push(resolve); });
    if (!turned && this.waiting.length === 0) return Promise.resolve();
    return new Promise((resolve) => {
      this.waiting.push(resolve);
      if (!turned) return;
      this.level = goal;
      this.cover(goal, seconds);
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => { if (this.goal === 0) this.sheet.style.visibility = 'hidden'; this.settle(); }, seconds * 1000 + 40);
    });
  }

  private cover(opacity: number, seconds: number): void {
    const { style } = this.sheet;
    if (opacity > 0 || seconds > 0) style.visibility = 'visible';
    // Reading the opacity makes the browser start from it.
    void getComputedStyle(this.sheet).opacity;
    style.transition = seconds > 0 ? `opacity ${seconds}s linear` : 'none';
    style.opacity = String(opacity);
    if (opacity === 0 && seconds === 0) style.visibility = 'hidden';
  }

  private settle(): void { const waiting = this.waiting; this.waiting = []; for (const done of waiting) done(); }
  private paint(): void { const value = this.immersive ? Math.max(this.level, this.shade) : 0; this.opacity.value = value; this.mesh.visible = value > 0.002; }
}
