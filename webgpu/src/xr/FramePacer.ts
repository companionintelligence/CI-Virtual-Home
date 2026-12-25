/** How coarse the picture may get while frames come late, from the full picture on. */
export interface Pace {
  /** 0 to 1: how much coarser the rim of the view is drawn. */
  foveation: number;
  /** Share of the full resolution, each way. */
  viewport: number;
  /** How many times to bring closer what is far away. */
  detail: number;
}
/** What a headset offers. */
export interface PaceLimits { foveation: boolean; viewport: boolean; rates: readonly number[] }

/** Milliseconds: to settle at first, to judge by, to wait after a change, before trying one step up, and before asking for more frames. */
const WARM = 1000, WINDOW = 2000, SETTLE = 1000, CLEAN = 10_000, EAGER = 12_000;

/**
 * Keeps up with a headset's display. Late frames are felt, so the picture gives way first: its rim, then its resolution, then what
 * is far away, one step at a time. After ten calm seconds one step is taken back, once, because a hitch is no verdict. A headset
 * that can show 90 frames a second is asked to after twelve calm seconds, and asked back if they come late.
 */
export class FramePacer {
  readonly ladder: readonly Pace[];
  private step = 0;
  private last: number | null = null;
  private start = 0;
  private window = 0;
  private changed = -Infinity;
  private clean: number | null = null;
  private forgiven = false;
  private raised: 'no' | 'yes' | 'refused' = 'no';
  private readonly deltas: number[] = [];

  constructor({ foveation, viewport, rates }: PaceLimits, private rate: number) {
    const full: Pace = { foveation: foveation ? 0.66 : 0, viewport: 1, detail: 0 }, ladder = [full], down = (change: Partial<Pace>): void => { ladder.push({ ...ladder[ladder.length - 1]!, ...change }); };
    if (foveation) for (const f of [0.83, 1]) down({ foveation: f });
    if (viewport) for (const v of [0.85, 0.7, 0.6]) down({ viewport: v });
    for (const d of [1, 2]) down({ detail: d });
    this.ladder = ladder;
    if (rate >= 90 || !rates.includes(90)) this.raised = 'refused';
  }

  get pace(): Pace { return this.ladder[this.step]!; }

  /** Takes the time of a frame in milliseconds. Returns what to do about it: draw at the new `pace`, change the frame rate, or nothing. */
  frame(time: number, visible = true): 'pace' | 72 | 90 | null {
    const delta = this.last === null ? 0 : time - this.last;
    if (this.last === null) this.start = this.window = time;
    this.last = time;
    // Whatever covers the home, such as the headset's own menu, slows frames down too.
    if (!visible || time - this.start < WARM) { this.deltas.length = 0; this.window = time; return null; }
    if (delta > 0 && delta < 500) this.deltas.push(delta);
    if (time - this.window < WINDOW) return null;
    const deltas = this.deltas.splice(0).sort((a, b) => a - b), period = 1000 / this.rate;
    this.window = time;
    if (deltas.length < 20) return null;
    const late = deltas[deltas.length >> 1]! > 1.25 * period || deltas.filter((d) => d > 1.5 * period).length > deltas.length / 5;
    if (late) {
      this.clean = null;
      if (time - this.changed < SETTLE) return null;
      this.changed = time;
      if (this.raised === 'yes') { this.raised = 'refused'; return (this.rate = 72); }
      if (this.step === this.ladder.length - 1) return null;
      this.step++;
      return 'pace';
    }
    this.clean ??= time;
    if (this.step > 0 && !this.forgiven && time - this.clean >= CLEAN) { this.forgiven = true; this.clean = time; this.step--; return 'pace'; }
    if (this.step === 0 && this.raised === 'no' && time - this.clean >= EAGER) { this.raised = 'yes'; this.changed = time; return (this.rate = 90); }
    return null;
  }
}
