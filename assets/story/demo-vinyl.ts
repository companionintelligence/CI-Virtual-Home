import type { Demo, DemoContext } from './demo-types.js';

const RATE = 24000, LENGTH = 6, MIN_CUT = 0.5;
const turn = Math.PI * 2;
const percent = (seconds: number) => `${100 * seconds / LENGTH}%`;

// An original electric-piano phrase with two count-in taps to trim away.
// The waveform and the player share this PCM. Making it needs no audio context.
export function recording() {
  const pcm = new Float32Array(RATE * LENGTH);
  function note(at: number, midi: number, level: number, decay: number) {
    const step = turn * 440 * 2 ** ((midi - 69) / 12) / RATE;
    const start = Math.round(at * RATE);
    const n = Math.min(pcm.length - start, Math.ceil(6 * decay * RATE));
    for (let i = 0; i < n; i++) {
      const p = i * step, envelope = Math.exp(-i / (RATE * decay));
      pcm[start + i] += level * Math.min(1, i / 96) * envelope *
        (Math.sin(p) + 0.32 * envelope * Math.sin(2.01 * p) + 0.12 * Math.sin(3 * p));
    }
  }
  for (const at of [0.05, 0.55]) note(at, 84, 0.18, 0.028);
  const chords = [[41, 57, 60, 64], [45, 55, 60, 64], [38, 53, 60, 65], [43, 55, 59, 62], [36, 55, 59, 64]];
  chords.forEach((chord, bar) => chord.forEach((pitch, i) =>
    note(1 + bar + i * 0.018, pitch, i ? 0.075 : 0.19, 0.32)));
  [72, 76, 79, 76, 74, 69, 71, 74, 72].forEach((pitch, i) =>
    note(1 + i * 0.5 + (i % 2 ? 0.08 : 0), pitch, 0.16, 0.22));
  return pcm;
}

function waveform(pcm: Float32Array) {
  const bars = 96, stride = pcm.length / bars;
  let path = '';
  for (let bar = 0; bar < bars; bar++) {
    let peak = 0;
    for (let j = 0; j < stride; j++) peak = Math.max(peak, Math.abs(pcm[bar * stride + j]));
    const height = Math.max(1, Math.round(28 * Math.sqrt(peak)));
    path += `M${bar * 3 + 1.5} ${24 - height}v${2 * height}`;
  }
  return path;
}

export function mountRecord({ api, draw }: DemoContext) {
  const { THREE, scene } = api;
  const players: any[] = [];
  scene.traverse((o: any) => { if (o.userData.itemType === 'record-player') players.push(o); });
  if (players.length !== 1) return null;
  const player = players[0];
  // office.ts builds a 30 cm disc. Batching can merge cylinders, but preserves
  // the tagged player's local frame. Never rotate a batch containing the arm.
  const disc = player.children.find((o: any) => !o.userData.batched && o.geometry?.parameters?.radiusTop === 0.15);
  const art = document.createElement('canvas');
  art.width = art.height = 256;
  const pen = art.getContext('2d')!;
  pen.translate(128, 128);
  pen.fillStyle = '#101922';
  pen.fillRect(-128, -128, 256, 256);
  pen.strokeStyle = '#35414a';
  for (let r = 48; r < 128; r += 5) {
    pen.beginPath(); pen.arc(0, 0, r, 0, turn); pen.stroke();
  }
  // A two-tone sun label and a bright cue stripe legible in the phone shot.
  pen.fillStyle = '#ffc250';
  pen.beginPath(); pen.arc(0, 0, 43, 0, turn); pen.fill();
  pen.fillStyle = '#05766c';
  pen.beginPath(); pen.arc(0, 0, 43, 0, Math.PI); pen.fill();
  pen.fillStyle = '#fff2d1';
  pen.beginPath(); pen.arc(0, -21, 13, 0, turn); pen.fill();
  pen.fillRect(-6, -123, 12, 33);
  const map = new THREE.CanvasTexture(art);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map, toneMapped: false });
  const geometry = new THREE.RingGeometry(0.0045, 0.1485, 64, 9);
  geometry.rotateX(-Math.PI / 2);
  // Follow the raised paper label and leave the existing spindle visible.
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (Math.hypot(pos.getX(i), pos.getZ(i)) < 0.053) pos.setY(i, 0.002);
  }
  const face = new THREE.Mesh(geometry, material);
  face.name = 'Vinyl print';
  if (disc) {
    face.position.y = 0.0023;
    disc.add(face);
  } else {
    face.position.set(-0.04, 0.0763, 0.01);
    player.add(face);
  }
  const rotor = disc ?? face, rest = rotor.rotation.y;
  draw();
  return {
    spin(seconds: number) {
      rotor.rotation.y = rest - seconds * turn / 1.8; // clockwise at 33⅓ rpm
      draw();
    },
    dispose() {
      rotor.rotation.y = rest;
      face.removeFromParent();
      geometry.dispose(); material.dispose(); map.dispose();
      draw();
    },
  };
}

export function vinyl(ctx: DemoContext): Demo {
  const { body, signal, status, reduced } = ctx;
  if (signal.aborted) return { dispose() {} };
  const pcm = recording();
  const record = mountRecord(ctx);
  const panel = document.createElement('div');
  panel.className = 'demo-vinyl';
  panel.innerHTML = `
    <div class="vinyl-heading">Trim sample <span></span></div>
    <div class="vinyl-track">
      <svg aria-hidden="true" viewBox="0 0 288 48" preserveAspectRatio="none">
        <path d="${waveform(pcm)}" stroke="currentColor" stroke-width="2"/>
      </svg>
      <div class="vinyl-head" hidden></div>
      <div class="vinyl-in"><input type="range" aria-label="Trim start" min="0" step="0.1" value="0"></div>
      <div class="vinyl-out"><input type="range" aria-label="Trim end" max="${LENGTH}" step="0.1" value="${LENGTH}"></div>
    </div>
    <div class="vinyl-controls">
      <button type="button"><svg aria-hidden="true" viewBox="0 0 16 16"><path/></svg><span></span></button>
      <button type="button">Reset</button>
    </div>
    <div class="vinyl-note">AudioMass edits in your browser.</div>`;
  const [start, end] = panel.querySelectorAll('input');
  const [play, reset] = panel.querySelectorAll('button');
  const times = panel.querySelector('.vinyl-heading span')!;
  const head = panel.querySelector<HTMLElement>('.vinyl-head')!;
  const note = panel.querySelector('.vinyl-note')!;
  const caption = note.textContent;
  const events = new AbortController();
  let audio: AudioContext | undefined, source: AudioBufferSourceNode | undefined;
  let began = 0, spun = 0;

  // Follow the audio clock even if a frame is late. Keep the disc's angle
  // between previews until the visitor resets the sample.
  function elapsed() {
    return source && audio ? Math.min(audio.currentTime - began, source.buffer!.duration) : 0;
  }

  function update() {
    const a = start.valueAsNumber, b = end.valueAsNumber;
    start.max = (b - MIN_CUT).toFixed(1);
    end.min = (a + MIN_CUT).toFixed(1);
    for (const input of [start, end]) input.setAttribute('aria-valuetext', `${input.valueAsNumber.toFixed(1)} seconds`);
    times.textContent = `${a.toFixed(1)} – ${b.toFixed(1)} s`;
    panel.style.setProperty('--vinyl-start', percent(a));
    panel.style.setProperty('--vinyl-end', percent(b));
    panel.style.setProperty('--vinyl-mid', percent((a + b) / 2));
    panel.style.setProperty('--vinyl-gap', percent(MIN_CUT));
    play.querySelector('path')!.setAttribute('d', source ? 'M2 2H14V14H2Z' : 'M3 1L15 8L3 15Z');
    play.querySelector('span')!.textContent = source ? 'Stop' : `Play ${(b - a).toFixed(1)} s`;
    head.hidden = !source;
    head.style.left = percent(a);
  }

  function stop() {
    if (!source) return;
    spun += elapsed();
    source.onended = null;
    source.stop();
    source.disconnect();
    source = undefined;
    update();
  }

  function unavailable() {
    stop();
    note.textContent = 'Sound unavailable. You can still trim.';
    status(note.textContent);
  }

  function toggle() {
    if (source) { stop(); status('Sample stopped.'); return; }
    try {
      // Only this button creates or resumes audio, including on mobile Safari.
      const Audio = window.AudioContext || (window as any).webkitAudioContext;
      audio ??= new Audio();
      const player = audio.createBufferSource();
      const from = Math.round(start.valueAsNumber * RATE), to = Math.round(end.valueAsNumber * RATE);
      const buffer = audio.createBuffer(1, to - from, RATE);
      const samples = buffer.getChannelData(0);
      samples.set(pcm.subarray(from, to));
      // A short fade at both cut edges prevents clicks.
      const fade = RATE * 0.01;
      for (let i = 0; i < fade; i++) {
        samples[i] *= i / fade;
        samples[samples.length - 1 - i] *= i / fade;
      }
      player.buffer = buffer;
      player.connect(audio.destination);
      player.onended = () => { stop(); status('Sample finished.'); };
      void audio.resume().catch(() => { if (source === player) unavailable(); });
      began = audio.currentTime;
      player.start();
      source = player;
      update();
      note.textContent = caption;
      status(`Playing from ${start.value} to ${end.value} seconds.`);
    } catch { unavailable(); }
  }

  const opts = { signal: events.signal };
  for (const input of [start, end]) {
    input.addEventListener('input', () => { stop(); update(); }, opts);
    input.addEventListener('change', () => status(`Selection length ${(end.valueAsNumber - start.valueAsNumber).toFixed(1)} seconds.`), opts);
  }
  play.addEventListener('click', toggle, opts);
  reset.addEventListener('click', () => {
    stop();
    start.value = '0'; end.value = String(LENGTH);
    spun = 0;
    record?.spin(0);
    update();
    status('Full sample restored.');
  }, opts);
  update();
  body.append(panel);
  signal.addEventListener('abort', dispose, { once: true });
  function dispose() {
    if (events.signal.aborted) return;
    events.abort();
    signal.removeEventListener('abort', dispose);
    stop();
    void audio?.close().catch(() => {});
    record?.dispose();
    panel.remove();
  }
  return {
    dispose,
    tick() {
      if (!source) return;
      const time = elapsed();
      head.style.left = percent(start.valueAsNumber + time);
      if (!reduced) record?.spin(spun + time);
    },
  };
}
