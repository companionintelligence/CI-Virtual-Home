import { CylinderGeometry, RingGeometry, type Mesh } from 'three/webgpu';
import { button, h } from '../../ui/dom';
import { frame, type DemoMaker } from './demo';
import { Props } from './props';

export const RATE = 24_000, SECONDS = 6;
/** Where the music starts, after two taps that count it in; and the shortest piece that can be kept. */
export const FIRST_CHORD = 1, SHORTEST = 0.5;
const BARS = 96, TURN = 2 * Math.PI, SPIN = 1.8;

/** A few bars of electric piano with two taps in front, as samples. */
export function recording(): Float32Array<ArrayBuffer> {
  const pcm = new Float32Array(RATE * SECONDS);
  const note = (at: number, midi: number, level: number, decay: number): void => {
    const step = TURN * 440 * 2 ** ((midi - 69) / 12) / RATE, start = Math.round(at * RATE), n = Math.min(pcm.length - start, Math.ceil(6 * decay * RATE));
    for (let i = 0; i < n; i++) { const p = i * step, fade = Math.exp(-i / (RATE * decay)); pcm[start + i]! += level * Math.min(1, i / 96) * fade * (Math.sin(p) + 0.32 * fade * Math.sin(2.01 * p) + 0.12 * Math.sin(3 * p)); }
  };
  for (const at of [0.05, 0.55]) note(at, 84, 0.38, 0.028);
  [[41, 57, 60, 64], [45, 55, 60, 64], [38, 53, 60, 65], [43, 55, 59, 62], [36, 55, 59, 64]].forEach((chord, bar) => chord.forEach((pitch, i) => note(FIRST_CHORD + bar + i * 0.018, pitch, i ? 0.075 : 0.19, 0.32)));
  [72, 76, 79, 76, 74, 69, 71, 74, 72].forEach((pitch, i) => note(FIRST_CHORD + i * 0.5 + (i % 2 ? 0.08 : 0), pitch, 0.16, 0.22));
  return pcm;
}
function waveform(pcm: Float32Array): string {
  const stride = pcm.length / BARS;
  return Array.from({ length: BARS }, (_, bar) => { let peak = 0; for (let j = 0; j < stride; j++) peak = Math.max(peak, Math.abs(pcm[bar * stride + j]!)); const tall = Math.max(1, Math.round(28 * Math.sqrt(peak))); return `M${bar * 3 + 1.5} ${24 - tall}v${2 * tall}`; }).join('');
}

/** What the two ends of a trim say about it. */
export const noteFor = (from: number, to: number): string => (from === FIRST_CHORD ? 'Starts on the first chord.' : from === 0 && to === SECONDS ? 'Two taps, then the first chord at 1.0 s.' : `${(to - from).toFixed(1)} s selected. First chord at 1.0 s.`);
/** Keeps the end that is being moved inside the recording and clear of the other one. */
export const held = (from: number, to: number, moved: 'from' | 'to'): [number, number] => (moved === 'from' ? [Math.max(0, Math.min(from, to - SHORTEST)), to] : [from, Math.min(SECONDS, Math.max(to, from + SHORTEST))]);

/** The label of a record of nobody's in particular: a sun over the sea. */
function label(): HTMLCanvasElement {
  const canvas = h('canvas', { width: 256, height: 256 }), pen = canvas.getContext('2d')!;
  const disc = (x: number, y: number, r: number, color: string, to = TURN): void => { pen.fillStyle = color; pen.beginPath(); pen.arc(x, y, r, 0, to); pen.fill(); };
  pen.translate(128, 128);
  disc(0, 0, 128, '#ffc250'); disc(0, 0, 128, '#05766c', Math.PI); disc(0, -62, 34, '#fff2d1');
  for (const [y, w] of [[26, 74], [52, 56], [78, 34]] as const) { pen.fillStyle = '#fff2d1'; pen.fillRect(-w, y, w * 2, 6); }
  return canvas;
}

export const make: DemoMaker = (context) => {
  const { session, stop: { place, box } } = context, pcm = recording(), props = new Props(session, place.zone), still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let disc: Mesh | null = null;
  if (place.type === 'record-player') {
    const at = [(box.min[0] + box.max[0]) / 2, box.max[1] + 0.004, (box.min[2] + box.max[2]) / 2] as const;
    disc = props.add(new CylinderGeometry(0.149, 0.149, 0.003, 72), props.plain(0.32), '#0c0d0f', at);
    disc.add(props.add(new RingGeometry(0.004, 0.05, 48).rotateX(-Math.PI / 2).translate(0, 0.0022, 0), props.plain(0.7, { map: props.picture(label()) })));
  }

  let from = 0, to = SECONDS, kept: [number, number] | null = null, audio: AudioContext | null = null, source: AudioBufferSourceNode | null = null, silent = false, began = 0, spun = 0;
  const start = h('input', { type: 'range', class: 'range', min: 0, max: SECONDS, step: 0.1, value: 0, 'aria-label': 'Trim start' }), end = h('input', { type: 'range', class: 'range', min: 0, max: SECONDS, step: 0.1, value: SECONDS, 'aria-label': 'Trim end' });
  const head = h('i', { class: 'wave-head', hidden: true }), times = h('b', null), note = h('p', { class: 'demo-state', role: 'status' }), wave = h('div', { class: 'wave' });
  wave.innerHTML = `<svg viewBox="0 0 ${BARS * 3} 48" preserveAspectRatio="none" aria-hidden="true"><path d="${waveform(pcm)}" stroke="currentColor" stroke-width="2"/></svg><i class="wave-cut"></i><i class="wave-cut"></i>`;
  const cuts = wave.querySelectorAll<HTMLElement>('.wave-cut');
  wave.append(head, start, end);
  const listen = button({ label: 'Listen', text: true, class: 'btn primary', press: () => toggle(false) }), mute = button({ label: 'Play muted', text: true, press: () => toggle(true) });
  const compare = button({ label: 'Cut two taps', text: true, press: () => { halt(); if (kept) { const [a, b] = kept; kept = null; select(a, b); } else if (from > 0 || to < SECONDS) { kept = [from, to]; select(0, SECONDS); } else select(FIRST_CHORD, SECONDS); } });
  const card = frame(context, 'Sample recording', h('div', { class: 'demo-line' }, h('span', { class: 'demo-count' }, 'Selection'), times), wave, note, h('div', { class: 'demo-line wrap' }, listen, mute, compare, button({ label: 'Reset', text: true, press: () => { halt(); kept = null; spun = 0; select(0, SECONDS); } })));

  const playing = (): boolean => source !== null || silent;
  const elapsed = (): number => Math.min((source ? audio!.currentTime : performance.now() / 1000) - began, to - from);
  const text = (b: HTMLButtonElement, words: string): void => { b.firstElementChild!.textContent = words; };
  const paint = (): void => {
    start.valueAsNumber = from; end.valueAsNumber = to;
    for (const input of [start, end]) input.setAttribute('aria-valuetext', `${input.valueAsNumber.toFixed(1)} seconds`);
    cuts[0]!.style.width = `${from / SECONDS * 100}%`; cuts[1]!.style.width = `${(1 - to / SECONDS) * 100}%`;
    times.textContent = `${from.toFixed(1)} to ${to.toFixed(1)} s`;
    note.textContent = noteFor(from, to);
    text(listen, source ? 'Stop' : 'Listen'); text(mute, silent ? 'Stop' : 'Play muted'); text(compare, kept ? 'Use trim' : from > 0 || to < SECONDS ? 'Use original' : 'Cut two taps');
    head.hidden = !playing();
    if (from === FIRST_CHORD) card.done();
  };
  const select = (a: number, b: number): void => { from = a; to = b; paint(); };
  const halt = (): void => {
    if (!playing()) return;
    spun += elapsed();
    if (source) { source.onended = null; source.stop(); source.disconnect(); source = null; }
    silent = false;
    paint();
  };
  const toggle = (quiet: boolean): void => {
    const same = quiet ? silent : source !== null;
    halt();
    if (same) return;
    if (quiet) { silent = true; began = performance.now() / 1000; paint(); session.wake(); return; }
    try {
      // Sound starts here and nowhere else.
      audio ??= new AudioContext();
      const player = audio.createBufferSource(), a = Math.round(from * RATE), b = Math.round(to * RATE), buffer = audio.createBuffer(1, b - a, RATE), samples = buffer.getChannelData(0), fade = RATE * 0.01;
      samples.set(pcm.subarray(a, b));
      for (let i = 0; i < fade; i++) { samples[i]! *= i / fade; samples[samples.length - 1 - i]! *= i / fade; }
      player.buffer = buffer;
      player.connect(audio.destination);
      player.onended = halt;
      void audio.resume();
      began = audio.currentTime;
      player.start();
      source = player;
      paint();
      session.wake();
    } catch { halt(); note.textContent = 'Sound is not available here. Try Play muted.'; }
  };
  const move = (moved: 'from' | 'to') => (): void => { halt(); kept = null; select(...held(start.valueAsNumber, end.valueAsNumber, moved)); };
  start.addEventListener('input', move('from'));
  end.addEventListener('input', move('to'));
  const hidden = (): void => { if (document.hidden) halt(); };
  document.addEventListener('visibilitychange', hidden);
  paint();

  return {
    element: card.element,
    update: () => {
      if (!playing()) return false;
      const time = elapsed();
      if (silent && time >= to - from) { halt(); return false; }
      head.style.left = `${(from + time) / SECONDS * 100}%`;
      if (!disc || still) return false;
      disc.rotation.y = -(spun + time) * TURN / SPIN;
      return true;
    },
    dispose: () => { document.removeEventListener('visibilitychange', hidden); halt(); void audio?.close(); props.dispose(); },
  };
};
