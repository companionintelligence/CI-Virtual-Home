import type { Tier } from './tiers';

export interface RenderCounts { drawCalls: number; triangles: number }

export interface PerformanceStats extends RenderCounts {
  fps: number;
  /** Median frame interval over the window, in milliseconds. */
  frameMs: number;
  /** 95th percentile interval: the stutter an average hides. */
  worstMs: number;
  tier: Tier;
}

const WINDOW = 90;
/** Fewer samples than this say nothing about what a frame costs. */
const ENOUGH = 3;
/** Longer gaps are a hidden tab, a shader compile or a debugger, not the GPU's speed. */
const MAX_INTERVAL_MS = 250;

/** The one source of frame timings: the overlay reads `stats` and QualityManager receives each full window's median. */
export class PerformanceMonitor {
  private readonly intervals: number[] = [];
  private readonly works: number[] = [];
  private readonly listeners = new Set<(medianMs: number, workMs: number | null) => void>();
  private cursor = 0;
  private sinceWindow = 0;
  private last: number | null = null;
  private counts: RenderCounts = { drawCalls: 0, triangles: 0 };
  tier: Tier = 0;

  /** Call once per frame, after every pass, with that frame's totals. */
  frame(now: number, counts: RenderCounts): void {
    this.counts = { drawCalls: counts.drawCalls, triangles: counts.triangles };
    const interval = this.last === null ? 0 : now - this.last;
    this.last = now;
    if (!(interval > 0) || interval > MAX_INTERVAL_MS) return;
    this.intervals[this.cursor] = interval;
    this.cursor = (this.cursor + 1) % WINDOW;
    if (++this.sinceWindow < WINDOW) return;
    this.sinceWindow = 0;
    const median = this.percentile(0.5), work = this.works.length < ENOUGH ? null : middle(this.works, 0.5);
    this.works.length = 0;
    for (const listener of [...this.listeners]) listener(median, work);
  }

  /** What a frame kept the page or the graphics card busy for, in milliseconds. A display that waits for its next picture, or a browser that spares the battery, makes intervals longer than that. */
  work(ms: number): void { this.works.push(ms); }

  get stats(): PerformanceStats {
    const frameMs = this.percentile(0.5);
    const mean = this.intervals.length > 0 ? this.intervals.reduce((a, b) => a + b, 0) / this.intervals.length : 0;
    return { ...this.counts, fps: mean > 0 ? 1000 / mean : 0, frameMs, worstMs: this.percentile(0.95), tier: this.tier };
  }

  /** Called with the median interval each time a full window of new frames has passed, and with the median work where it was measured. */
  onWindow(listener: (medianMs: number, workMs: number | null) => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  /** Forgets history, so a tier change is not judged by the frames before it. */
  reset(): void {
    this.intervals.length = this.works.length = 0;
    this.cursor = 0;
    this.sinceWindow = 0;
    this.last = null;
  }

  dispose(): void {
    this.listeners.clear();
    this.reset();
  }

  private percentile(p: number): number { return middle(this.intervals, p); }
}

function middle(values: readonly number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))]!;
}
