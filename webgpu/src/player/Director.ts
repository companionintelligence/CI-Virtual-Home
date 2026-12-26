import { secondsOf } from '../life/pace';
import type { Beat, Clip, Story } from './story';

/**
 * `ready`: the start card is up. `playing`: the tour moves on by itself. `paused`: it waits at a stop. `ended`: the end card is up.
 * `closed`: the visitor is on their own; the tour keeps its place.
 */
export type Phase = 'ready' | 'playing' | 'paused' | 'ended' | 'closed';
export interface TourState {
  phase: Phase;
  /** The stop it is at, or starts from. */ index: number;
  /** The camera has reached it, so its card can be read. */ arrived: boolean;
  /** The visitor looked away from what the stop shows. */ astray: boolean;
  /** Share of the stop's time that has passed. */ progress: number;
}
export type Change = Readonly<{ state: TourState; before: TourState }>;

/** Words a minute people read a card at, and seconds to find it and to take it in. */
const READING = 200, SETTLE = 2.2;
export const SPOKEN_GAP = 0.35;
const SPOKEN_REST = 0.9;
const words = (text: string | undefined): number => text?.split(/\s+/).filter(Boolean).length ?? 0;

/** Seconds a stop is shown for: as long as its words take to read, or to hear. */
export function secondsFor(beat: Beat, clips: Readonly<Record<string, Clip>> | null = null): number {
  if (beat.told) return secondsOf(beat.told);
  const main = clips?.[beat.id], reply = clips?.[`${beat.id}.say`], least = beat.seconds ?? 0;
  if (main) return Math.max(least, main.ms / 1000 + (reply ? SPOKEN_GAP + reply.ms / 1000 : 0) + SPOKEN_REST);
  const read = words(beat.title) + words(beat.body) + words(beat.quote?.text) + words(beat.note) + (beat.steps?.rows ?? []).reduce((n, row) => n + words(row), 0);
  return Math.max(least, 5, SETTLE + read / READING * 60);
}

/** Runs a tour: which stop it is at and when it goes on. It knows nothing of cameras, cards or sound, which follow its state. */
export class Director {
  private current: TourState;
  private told = 0;
  private seconds = 1;
  private readonly holds = new Set<string>();
  private readonly listeners = new Set<(change: Change) => void>();
  /** The stops of the way that was chosen; null for the whole tour. */
  private way: ReadonlySet<number> | null = null;

  /** With `calm` the tour opens paused, and moves on by itself only once the visitor has pressed play. */
  constructor(readonly story: Story, start: number | null = null, private readonly calm = false, private clips: Readonly<Record<string, Clip>> | null = null) {
    this.current = { phase: 'ready', index: this.clamped(start ?? 0), arrived: false, astray: false, progress: 0 };
    this.seconds = secondsFor(this.beat, this.clips);
  }

  get state(): Readonly<TourState> { return this.current; }
  get beat(): Beat { return this.story.beats[this.current.index]!; }
  /** Something the visitor opened keeps the tour where it is, although it is playing. */
  get held(): boolean { return this.holds.size > 0; }
  /** Seconds the current stop has been told for. */
  get elapsed(): number { return this.told; }
  /** The tour is under way, at a stop. */
  get running(): boolean { return this.current.phase === 'playing' || this.current.phase === 'paused'; }

  subscribe(listener: (change: Change) => void): () => void { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; }

  /** Keeps to some of the stops, such as those of one person; with null to all that are part of the tour. */
  follow(way: ReadonlySet<number> | null): void { this.way = way; }
  /** The stops on the way, in their order. */
  get stops(): number[] { return this.story.beats.flatMap((_, i) => (this.passes(i) ? [i] : [])); }
  private passes(i: number): boolean { return this.way ? this.way.has(i) : !this.story.beats[i]!.aside; }

  /** Begins at a stop, or at the one the address asked for. */
  start(index = this.current.index): void { this.enter(index, this.calm ? 'paused' : 'playing'); }
  play(): void {
    const { phase, index } = this.current;
    if (phase === 'ended') this.enter(0, 'playing');
    else if (phase === 'ready' || phase === 'closed') this.enter(index, 'playing');
    else if (phase === 'paused') { if (this.current.astray) { this.told = 0; this.set({ phase: 'playing', astray: false, arrived: false, progress: 0 }); } else this.set({ phase: 'playing' }); }
  }
  pause(): void { if (this.current.phase === 'playing') this.set({ phase: 'paused' }); }
  toggle(): void { if (this.current.phase === 'playing') this.pause(); else this.play(); }

  /** Goes to a stop, playing on if it was. */
  goTo(index: number): void { this.enter(index, this.current.phase === 'paused' ? 'paused' : 'playing'); }
  next(): void { const at = this.ahead(1); if (at === null) this.end(); else this.goTo(at); }
  back(): void {
    if (this.current.phase === 'ended') { this.goTo(this.current.index); return; }
    this.goTo(this.ahead(-1) ?? this.current.index);
  }
  /** The first stop of the next chapter, or of this one and then the one before. */
  skip(chapters: 1 | -1): void {
    const { beats } = this.story, here = this.beat.chapter, first = beats.findIndex((b) => b.chapter === here);
    if (chapters > 0) { const at = beats.findIndex((b, i) => i > this.current.index && b.chapter !== here); if (at < 0) this.end(); else this.goTo(at); return; }
    if (this.current.index > first) { this.goTo(first); return; }
    const before = beats[first - 1]?.chapter;
    this.goTo(before === undefined ? 0 : beats.findIndex((b) => b.chapter === before));
  }
  end(): void { this.holds.clear(); this.set({ phase: 'ended', arrived: false, astray: false, progress: 1 }); }
  /** The visitor goes their own way. */
  close(): void { this.holds.clear(); this.set({ phase: 'closed', arrived: false, astray: false }); }

  /** The camera reached the stop. */
  arrive(): void { if (this.running && !this.current.arrived) this.set({ arrived: true }); }
  /** The visitor took the camera elsewhere. The tour waits for them. */
  stray(): void { if (this.running && !this.current.astray) this.set({ phase: 'paused', astray: true }); }
  /** Something open on the card keeps the tour from moving on, until it is let go. */
  hold(reason: string, on: boolean): void { if (on) this.holds.add(reason); else this.holds.delete(reason); }

  /** The narrator's recordings set the pace while they are heard. */
  setClips(clips: Readonly<Record<string, Clip>> | null): void { this.clips = clips; this.seconds = secondsFor(this.beat, clips); }

  /** Moves time on. `spoken` is how far the narrator is, in seconds, when one is heard. */
  update(delta: number, spoken: number | null = null): void {
    if (this.current.phase !== 'playing' || !this.current.arrived || this.held) return;
    this.told = spoken === null ? this.told + delta : Math.max(this.told, spoken);
    const progress = Math.min(1, this.told / this.seconds);
    if (progress >= 1) this.next();
    else this.set({ progress });
  }

  private enter(index: number, phase: 'playing' | 'paused'): void {
    this.holds.clear();
    this.told = 0;
    const at = this.clamped(index);
    this.seconds = secondsFor(this.story.beats[at]!, this.clips);
    this.set({ phase, index: at, arrived: false, astray: false, progress: 0 }, true);
  }
  /** The next stop that is part of the tour, passing by those that are only listed. */
  private ahead(step: 1 | -1): number | null {
    const { beats } = this.story;
    for (let i = this.current.index + step; i >= 0 && i < beats.length; i += step) if (this.passes(i)) return i;
    return null;
  }
  private clamped(index: number): number { return Math.min(this.story.beats.length - 1, Math.max(0, Math.round(index))); }
  private set(next: Partial<TourState>, always = false): void {
    const before = this.current, state = { ...before, ...next };
    if (!always && (Object.keys(state) as (keyof TourState)[]).every((k) => state[k] === before[k])) return;
    this.current = state;
    for (const listener of [...this.listeners]) listener({ state, before });
  }
}
