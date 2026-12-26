import type { Disposable } from '../core/ResourceScope';
import { clipUrl, type Clip } from './story';

/** The part of Web Audio that it uses, so a test can stand in for it. */
export type Sound = Pick<AudioContext, 'currentTime' | 'state' | 'destination' | 'createBufferSource' | 'createGain' | 'decodeAudioData' | 'resume' | 'suspend' | 'close'>;

/**
 * Plays the recorded voice. Nothing is loaded and no sound exists until the visitor has asked for it. A recording that cannot be
 * played is reported once, and the tour goes on with its captions.
 */
export class Narrator implements Disposable {
  private context: Sound | null = null;
  private gain: GainNode | null = null;
  private source: AudioBufferSourceNode | null = null;
  private started = 0;
  private from = 0;
  private playing: Clip | null = null;
  private wanted: Clip | null = null;
  private failed = false;
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();

  constructor(private readonly onFail: () => void, private readonly open: () => Sound = () => new AudioContext(), private readonly load: (url: string) => Promise<ArrayBuffer> = async (url) => {
    const answer = await fetch(url);
    if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
    return answer.arrayBuffer();
  }) {}

  /** Whether the visitor has sound on. */
  get on(): boolean { return this.context !== null && !this.failed; }

  /** Call it from a click or a key: browsers let no page make a sound before one. */
  async enable(): Promise<void> {
    this.failed = false;
    if (!this.context) {
      this.context = this.open();
      this.gain = this.context.createGain();
      this.gain.connect(this.context.destination);
    }
    await this.context.resume();
  }
  disable(): void { this.stop(); const context = this.context; this.context = this.gain = null; this.buffers.clear(); void context?.close(); }

  /** Starts a recording, `offset` seconds in. */
  async play(clip: Clip, offset = 0): Promise<void> {
    this.stop();
    if (!this.on) return;
    this.wanted = clip;
    try {
      const buffer = await this.fetch(clip), { context, gain } = this;
      // Meanwhile the tour may have moved on.
      if (this.wanted !== clip || !context || !gain) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(gain);
      source.start(0, Math.min(offset, buffer.duration));
      this.source = source; this.playing = clip; this.from = offset; this.started = context.currentTime;
    } catch { if (this.wanted === clip) { this.wanted = null; if (!this.failed) { this.failed = true; this.onFail(); } } }
  }
  /** Loads the next recording ahead of time. */
  prepare(clip: Clip | undefined): void { if (clip && this.on) this.fetch(clip).catch(() => {}); }

  /** Seconds into the recording, or null when none is heard. */
  position(clip: Clip): number | null { return this.playing === clip && this.context ? this.from + this.context.currentTime - this.started : null; }
  pause(): void { if (this.context?.state === 'running') void this.context.suspend(); }
  resume(): void { if (this.context?.state === 'suspended') void this.context.resume(); }
  stop(): void { this.wanted = this.playing = null; try { this.source?.stop(); } catch { /* It had not started yet. */ } this.source?.disconnect(); this.source = null; }
  dispose(): void { this.disable(); }

  private fetch(clip: Clip): Promise<AudioBuffer> {
    let buffer = this.buffers.get(clip.file);
    if (!buffer) {
      const context = this.context!;
      buffer = this.load(clipUrl(clip)).then((bytes) => context.decodeAudioData(bytes));
      buffer.catch(() => this.buffers.delete(clip.file));
      this.buffers.set(clip.file, buffer);
      // A few minutes of sound are megabytes once decoded: only the last ones are kept.
      if (this.buffers.size > 4) this.buffers.delete(this.buffers.keys().next().value!);
    }
    return buffer;
  }
}

/** When each word of a text is spoken, as shares of its duration: from the recording where it says so, else by the words' length. */
export function wordTimes(text: string, clip: Clip | undefined): number[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (clip?.words?.length === words.length) return clip.words.map(([, start]) => start / clip.ms);
  const weights = words.map((w) => w.length + 2), all = weights.reduce((a, b) => a + b, 0) || 1;
  let sum = 0;
  return weights.map((w) => { const at = sum / all; sum += w; return at; });
}
