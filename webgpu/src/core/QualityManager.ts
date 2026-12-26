import type { Detection } from './detect';
import { isTier, lowerTier, type Tier } from './tiers';

export type TierSource = 'xr' | 'manual' | 'auto';
export interface QualityState {
  tier: Tier; source: TierSource; reason: string; manual: Tier | null; detected: Tier; renderScale: number;
  /** Every other frame is left out: an even 30 a second looks smoother than an uneven 40. */ halfRate: boolean;
}

export interface TierStore { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }

const STORAGE_KEY = 'ci-home.quality';
/** A window is slow past this multiple of the target, and steady below the lower one. */
const SLOW_RATIO = 1.25;
const STEADY_RATIO = 1.08;
const SLOW_WINDOWS = 2;
const SCALE_STEP = 0.1;
const MIN_SCALE = 0.7;
/** Steady windows before trying a higher resolution; doubled every time the try fails, so it cannot oscillate. */
const FIRST_RETRY = 6;
const MAX_RETRY = 96;
/** A lower resolution has to buy at least this much speed. */
const WORTHWHILE = 1.1;
/** Work that takes less than this share of the target would be in time: the frames are held back by the browser, or by a phone that saves its battery. */
const FITS = 0.8;
/** From this multiple of the target on, frames come at half rate or slower as it is. */
const HALVED = 1.8;

/**
 * Owns the active tier. XR presentation always wins, because a stereo frame that is late makes people ill; then the user's
 * choice; then detection. Slow frames first lower the render resolution, then the tier, and only in automatic mode the tier.
 * Resolution climbs back when frames hold steady; the tier does not. When less resolution brings nothing, because something else is
 * the limit, it is given back, and what is left is to draw every other frame.
 */
export class QualityManager {
  private readonly listeners = new Set<(state: QualityState) => void>();
  private manual: Tier | null;
  private presenting = false;
  private ceiling: Tier = 2;
  private slowWindows = 0;
  private steadyWindows = 0;
  private retryAfter = FIRST_RETRY;
  private raisedLastWindow = false;
  private renderScale = 1;
  /** The last lowering, until the next window shows what it was worth. */
  private lowered: { from: number; ms: number } | null = null;
  private futile = false;
  private halfRate = false;
  private current: QualityState;

  constructor(private readonly detection: Detection, private readonly store: TierStore | null = null, private readonly targetFrameMs = 1000 / 60) {
    this.manual = this.readStored();
    this.current = this.resolve();
  }

  get state(): Readonly<QualityState> { return this.current; }
  get tier(): Tier { return this.current.tier; }

  /** null returns to automatic selection, and forgets any earlier slowdown. A tier that came with the address holds for this visit only: `remember` false. */
  setManual(tier: Tier | null, remember = true): void {
    this.manual = tier;
    if (tier === null) this.ceiling = 2;
    this.startOver();
    if (remember) this.writeStored(tier);
    this.apply();
  }

  /** The canvas changed so much that what was learned about speed no longer holds. */
  startOver(): void {
    this.renderScale = 1;
    this.steadyWindows = this.slowWindows = 0;
    this.retryAfter = FIRST_RETRY;
    this.lowered = null;
    this.futile = this.halfRate = false;
  }

  setPresenting(presenting: boolean): void {
    if (this.presenting === presenting) return;
    this.presenting = presenting;
    this.apply();
  }

  /** Feed the median frame interval of each window from PerformanceMonitor, and what a frame costs where that is known. XR resolution is fixed for the whole session. */
  recordWindow(medianMs: number, workMs: number | null = null): void {
    if (this.presenting || this.halfRate || !(medianMs > 0)) return;
    const raised = this.raisedLastWindow, lowered = this.lowered, fits = workMs !== null && workMs < this.targetFrameMs * FITS;
    this.raisedLastWindow = false;
    this.lowered = null;
    if (medianMs > this.targetFrameMs * SLOW_RATIO && !fits) {
      this.steadyWindows = 0;
      if (raised) {
        this.retryAfter = Math.min(this.retryAfter * 2, MAX_RETRY);
        this.setScale(this.renderScale - SCALE_STEP);
        return;
      }
      if (lowered && lowered.ms / medianMs < WORTHWHILE) {
        this.futile = true;
        this.setScale(lowered.from);
        return;
      }
      if (++this.slowWindows < SLOW_WINDOWS) return;
      this.slowWindows = 0;
      if (!this.futile && this.renderScale > MIN_SCALE + 1e-6) {
        const from = this.renderScale;
        this.setScale(from - SCALE_STEP);
        this.lowered = { from, ms: medianMs };
      } else if (this.current.source === 'auto' && this.current.tier > 0) {
        this.ceiling = (this.current.tier - 1) as Tier;
        this.startOver();
        this.apply();
      } else if (medianMs < this.targetFrameMs * HALVED) {
        this.halfRate = true;
        this.apply();
      }
      return;
    }
    this.slowWindows = 0;
    this.steadyWindows = fits || medianMs <= this.targetFrameMs * STEADY_RATIO ? this.steadyWindows + 1 : 0;
    if (this.renderScale >= 1 || this.futile || this.steadyWindows < this.retryAfter) return;
    this.raisedLastWindow = true;
    this.setScale(this.renderScale + SCALE_STEP);
  }

  subscribe(listener: (state: QualityState) => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  dispose(): void {
    this.listeners.clear();
  }

  private setScale(scale: number): void {
    this.renderScale = Math.round(Math.min(1, Math.max(MIN_SCALE, scale)) * 100) / 100;
    this.steadyWindows = 0;
    this.apply();
  }

  private resolve(): QualityState {
    const base = { manual: this.manual, detected: this.detection.tier, renderScale: this.presenting ? 1 : this.renderScale, halfRate: this.halfRate && !this.presenting };
    if (this.presenting) return { ...base, tier: 0, source: 'xr', reason: 'WebXR session' };
    if (this.manual !== null) return { ...base, tier: this.manual, source: 'manual', reason: 'chosen by the user' };
    const tier = lowerTier(this.detection.tier, this.ceiling);
    return { ...base, tier, source: 'auto', reason: tier < this.detection.tier ? 'lowered to hold the frame rate' : this.detection.reason };
  }

  private apply(): void {
    this.slowWindows = 0;
    const before = this.current;
    const next = this.resolve();
    this.current = next;
    if (before.tier === next.tier && before.source === next.source && before.reason === next.reason && before.manual === next.manual && before.renderScale === next.renderScale && before.halfRate === next.halfRate) return;
    for (const listener of [...this.listeners]) listener(next);
  }

  // Storage throws in private windows and sandboxed frames; the choice then lasts for the page only.
  private readStored(): Tier | null {
    try {
      const raw = this.store?.getItem(STORAGE_KEY) ?? null;
      const value = raw === null ? null : Number(raw);
      return isTier(value) ? value : null;
    } catch { return null; }
  }

  private writeStored(tier: Tier | null): void {
    try {
      if (tier === null) this.store?.removeItem(STORAGE_KEY);
      else this.store?.setItem(STORAGE_KEY, String(tier));
    } catch { /* see readStored */ }
  }
}
