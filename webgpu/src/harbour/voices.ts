import { withDeadline } from './deadline';
import type { Resident } from '@opencompanion/harbour';
import type { PhononTTS } from 'phonon-tts';

// Reuse OpenCompanion's English checkpoint and the cast's established presets.
// Only static files are downloaded. The worker synthesizes each reply in this tab.
export const presets = {
  rose: 'Freya', nell: 'Zoey', liv: 'Lottie', felix: 'Spencer', hugo: 'Hugh', nadia: 'Delia',
} as const satisfies Record<Resident, string>;

const root = 'https://opencompanion.org/assets/cast-31m-a924866/';
const parts = [
  '2irX2YDd74FeGFyAyazth94N0oIqaVJTgMEKeCqzbB0=',
  '3R2sav+pUJJW9Q7R2uI++hn8KAUvhuSnG0ZxduCnblY=',
  'OGYVpuhThEcoNiZLl16URwPvW17jwjFPmYJmXwrgXgs=',
  'yCsNhZUtxCelZD4ea3oeTYwr2BdODzWw0WyQU91ohyI=',
];

export async function loadSpeech(signal: AbortSignal) {
  const [{ PhononTTS }, blobs] = await Promise.all([
    import('phonon-tts'),
    Promise.all(parts.map(async (hash, i) => {
      const response = await fetch(root + 'part-' + i + '.bin', {
        credentials: 'omit', integrity: 'sha256-' + hash, signal, referrerPolicy: 'no-referrer',
      });
      if (!response.ok) throw Error('Voice pack unavailable');
      return response.blob();
    })),
  ]);
  signal.throwIfAborted();
  const weights = URL.createObjectURL(new Blob(blobs));
  try {
    const engine = await PhononTTS.load({
      lang: 'en', threads: 1, cache: false, voices: [],
      model: {
        weights: { q8: weights },
        config: root + 'config.json',
        tokenizer: root + 'tokenizer.json',
        voices: Object.fromEntries(Object.values(presets).map(name => [name, root + name + '.safetensors'])),
      },
    });
    if (signal.aborted) engine.dispose();
    signal.throwIfAborted();
    return engine;
  } finally {
    URL.revokeObjectURL(weights);
  }
}

// Same 40 ms timing as the recorded scenes. Never store PCM or generated tracks.
export function activity(samples: Float32Array, rate: number) {
  const size = Math.max(1, Math.round(rate * .04));
  let track = '';
  for (let start = 0; start < samples.length; start += size) {
    let sum = 0;
    const end = Math.min(start + size, samples.length);
    for (let i = start; i < end; i++) sum += samples[i] ** 2;
    const db = 10 * Math.log10(sum / (end - start));
    track += Math.max(0, Math.min(9, Math.round((db + 52) * .3)));
  }
  return track;
}

type Engine = Pick<PhononTTS,'synth'|'sampleRate'|'dispose'>;
export class ResidentVoice {
  private context?: AudioContext;
  private pack?: AbortController;
  private loading?: Promise<Engine>;
  private current?: AbortController;
  private playing?: AudioBufferSourceNode;
  private system?: SpeechSynthesisUtterance;

  constructor(
    private status: (message: string) => void,
    private perform: (id: Resident, text: string, duration?: number, activity?: string) => void,
    private rest: () => void,
    private load: (signal: AbortSignal) => Promise<Engine> = loadSpeech
  ) {}

  // Unlock output in the same user gesture that enables the download.
  enable() {
    if (!this.context && typeof AudioContext !== 'undefined') {
      try { this.context = new AudioContext(); } catch { /* Try the system voice below. */ }
    }
    if (this.context?.state === 'suspended') void this.context.resume().catch(() => {});
  }

  async speak(id: Resident, text: string) {
    this.stop();
    const turn = this.current = new AbortController();
    const signal = turn.signal;
    try {
      const ctx = this.context;
      if (!ctx) throw Error('No Web Audio');
      this.status(this.loading ? 'Preparing voice…' : 'Loading voice pack…');
      if (!this.loading) {
        const pack = this.pack = new AbortController();
        this.loading = withDeadline(pack.signal, 60000, signal => this.load(signal)).catch(error => {
          pack.abort();
          if (this.pack === pack) this.loading = undefined;
          throw error;
        });
      }
      const engine = await this.loading;
      signal.throwIfAborted();
      this.status('Preparing voice…');
      const pcm = await withDeadline(signal, 30000, request => engine.synth(text, {
        voice: presets[id], temperature: .4, signal: request,
      }));
      signal.throwIfAborted();
      const track = activity(pcm, engine.sampleRate);
      if (!/[1-9]/.test(track) || ctx.state !== 'running') throw Error('No speech output');
      const buffer = ctx.createBuffer(1, pcm.length, engine.sampleRate);
      buffer.getChannelData(0).set(pcm);
      const node = this.playing = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(ctx.destination);
      node.onended = () => { if (turn === this.current) this.stop(); };
      node.start();
      this.status('Speaking on this device');
      this.perform(id, text, buffer.duration, track);
    } catch {
      if (signal.aborted) return;
      // Never hand a reply containing a visitor's note to a remote OS voice.
      const voices = typeof speechSynthesis === 'undefined' ? [] :
        speechSynthesis.getVoices().filter(v => v.localService && /^en\b/i.test(v.lang));
      if (voices.length && typeof SpeechSynthesisUtterance !== 'undefined') {
        const i = Object.keys(presets).indexOf(id);
        const fallback = this.system = new SpeechSynthesisUtterance(text);
        fallback.voice = voices[i % voices.length];
        fallback.pitch = [1.03, 1.08, 1.15, .9, .83, .98][i];
        fallback.rate = [.97, 1.06, 1.12, .93, .9, 1.02][i];
        fallback.onend = () => { if (turn === this.current) this.stop(); };
        fallback.onerror = () => { if (turn === this.current) this.status('Audio unavailable · Captions only'); };
        this.status('Using a local device voice');
        this.perform(id, text);
        speechSynthesis.speak(fallback);
      } else {
        this.status('Audio unavailable · Captions only');
        this.perform(id, text);
      }
    }
  }

  stop() {
    this.current?.abort();
    this.current = undefined;
    if (this.playing) {
      this.playing.onended = null;
      this.playing.stop();
      this.playing.disconnect();
      this.playing = undefined;
    }
    if (this.system) {
      speechSynthesis.cancel();
      this.system = undefined;
    }
    this.rest();
    this.status('');
  }
  dispose() {
    this.stop();
    this.pack?.abort();
    this.pack = undefined;
    void this.loading?.then(engine => engine.dispose(), () => {});
    this.loading = undefined;
    void this.context?.close().catch(() => {});
    this.context = undefined;
  }
}
