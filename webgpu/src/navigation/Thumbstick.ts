import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { Grip } from './Gestures';

/** How far the thumb moves it, in pixels, and the share of that in which nothing happens yet. */
const REACH = 56, DEAD = 0.14;
const STYLE = `
.nav-stick{position:absolute;left:calc(22px + env(safe-area-inset-left));bottom:calc(var(--nav-stick-bottom,26px) + env(safe-area-inset-bottom));width:${REACH * 2}px;height:${REACH * 2}px;border-radius:50%;pointer-events:none;
background:var(--nav-stick-base,rgba(18,18,16,.34));border:1.5px solid var(--nav-stick-line,rgba(255,255,255,.5));opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}
.nav-stick[data-shown=true]{opacity:.6;visibility:visible}
.nav-stick[data-held=true]{opacity:1;transition:none}
.nav-stick i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:var(--nav-stick-knob,rgba(255,255,255,.88));box-shadow:0 2px 10px rgba(0,0,0,.3)}
@media (prefers-reduced-motion:reduce){.nav-stick{transition:none}}
`;

/**
 * The walking stick for thumbs. It rests in the lower left corner to show that it is there, and comes to wherever a thumb goes down.
 * Its look and place can be set with the custom properties --nav-stick-base, -line, -knob and -bottom.
 */
export class Thumbstick implements Disposable {
  /** Each -1 to 1. */
  right = 0;
  forward = 0;
  private readonly scope = new ResourceScope();
  private readonly base = document.createElement('div');
  private readonly knob = document.createElement('i');

  constructor(private readonly parent: HTMLElement) {
    const style = document.createElement('style');
    style.textContent = STYLE;
    this.base.className = 'nav-stick';
    // Keys and taps do the same for those who cannot use it.
    this.base.setAttribute('aria-hidden', 'true');
    this.base.append(this.knob);
    document.head.append(style);
    parent.append(this.base);
    this.scope.defer(() => { style.remove(); this.base.remove(); });
  }

  get shown(): boolean { return this.base.dataset.shown === 'true'; }
  set shown(shown: boolean) {
    if (shown === this.shown) return;
    this.base.dataset.shown = String(shown);
    if (!shown) this.follow(null);
  }

  /** Goes with a thumb, or back to its corner. */
  follow(grip: Grip | null): void {
    const { base: { style, dataset }, knob } = this, held = grip !== null && this.shown;
    dataset.held = String(held);
    if (!grip || !held) { this.right = this.forward = 0; style.left = style.top = style.bottom = ''; knob.style.transform = ''; return; }
    const box = this.parent.getBoundingClientRect(), { x, y, dx, dy } = grip, far = Math.hypot(dx, dy), k = far > REACH ? REACH / far : 1;
    style.left = `${x - box.left - REACH}px`; style.top = `${y - box.top - REACH}px`; style.bottom = 'auto';
    knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    const push = Math.max(0, Math.min(1, far / REACH) - DEAD) / (1 - DEAD), ease = far > 0 ? push * (0.45 + 0.55 * push) / far : 0;
    this.right = dx * ease; this.forward = -dy * ease;
  }

  dispose(): void { this.scope.dispose(); }
}
