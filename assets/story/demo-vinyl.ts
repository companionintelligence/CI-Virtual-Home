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
  for (const at of [0.05, 0.55]) note(at, 84, 0.38, 0.028);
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

// The villa has room to the left of the deck on the dresser. Keep the jacket
// clear of the lid's swept volume, and off the smaller stand in the loft.
function jacketArt() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#ffedcd';
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = '#05766c';
  c.fillRect(18, 18, 476, 476);
  c.fillStyle = '#ffc250';
  c.beginPath(); c.arc(256, 235, 166, 0, turn); c.fill();
  c.fillStyle = '#ffedcd';
  c.beginPath(); c.arc(315, 156, 47, 0, turn); c.fill();
  c.fillStyle = '#122c39';
  c.fill(new Path2D('M18 343L160 191 320 328 425 253 494 310V494H18Z'));
  c.strokeStyle = '#ffedcd';
  c.lineWidth = 9;
  c.lineCap = c.lineJoin = 'round';
  // Hand-lettered "SIDE A".
  c.stroke(new Path2D('M174 380 C125 356 103 399 152 402 S170 459 121 429 M211 375L204 440 M251 373L243 442 C307 440 303 368 251 373 M351 376L317 376 309 440 346 440 M315 407L339 407 M382 440L412 376 427 440 M395 418L420 418'));
  return canvas;
}

export function mountRecord({ api, draw, house }: DemoContext) {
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
  for (let r = 48; r < 128; r += 3) {
    pen.strokeStyle = r % 15 ? '#303944' : '#65737c';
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
  const trim = new THREE.Group();
  trim.name = 'Turntable fittings';
  player.add(trim);
  const box = new THREE.BoxGeometry();
  const amber = new THREE.MeshStandardMaterial({
    color: 0xf2a04c, roughness: .2, transparent: true, opacity: .19, depthWrite: false,
  });
  const brass = new THREE.MeshStandardMaterial({ color: 0xedb163, metalness: .45, roughness: .28 });
  const parts = [box, amber, brass, geometry, material, map];
  function block(parent: any, finish: any, w: number, h: number, d: number, x: number, y: number, z: number) {
    const mesh = new THREE.Mesh(box, finish);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  // The tonearm and cartridge are already modelled on the deck. Two screw
  // heads locate the stylus without changing its pivot or contact height.
  for (const side of [-1, 1]) {
    block(trim, brass, .003, .001, .003, .032 + side * .004, .0915, .058 + side * .004);
  }
  if (house.id === 'mesamariposa') {
    const lid = new THREE.Group();
    lid.position.set(0, .061, -.174);
    lid.rotation.x = -1.45;
    trim.add(lid);
    block(lid, amber, .442, .003, .35, 0, .056, .175);
    for (const side of [-1, 1]) {
      block(trim, brass, .045, .012, .014, side * .145, .064, -.172);
      block(lid, amber, .003, .055, .35, side * .22, .0275, .175);
      block(lid, amber, .437, .055, .003, 0, .0275, .175 + side * .174);
    }
    const sleeve = new THREE.CanvasTexture(jacketArt());
    sleeve.colorSpace = THREE.SRGBColorSpace;
    const cover = new THREE.MeshBasicMaterial({ map: sleeve, toneMapped: false });
    parts.push(sleeve, cover);
    const jacket = block(trim, cover, .31, .31, .006, -.36, .155, -.072);
    jacket.rotation.set(-.08, .61, 0, 'YXZ');
  }
  draw();
  return {
    spin(seconds: number) {
      rotor.rotation.y = rest - seconds * turn / 1.8; // clockwise at 33⅓ rpm
      draw();
    },
    dispose() {
      rotor.rotation.y = rest;
      face.removeFromParent();
      trim.removeFromParent();
      for (const part of parts) part.dispose();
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
    <div class="vinyl-heading">Recording <span></span></div>
    <div class="vinyl-track">
      <svg aria-hidden="true" viewBox="0 0 288 48" preserveAspectRatio="none">
        <path d="${waveform(pcm)}" stroke="currentColor" stroke-width="2"/>
      </svg>
      <div class="vinyl-head" hidden></div>
      <div class="vinyl-in"><input type="range" aria-label="Trim start" min="0" step="0.1" value="0"></div>
      <div class="vinyl-out"><input type="range" aria-label="Trim end" max="${LENGTH}" step="0.1" value="${LENGTH}"></div>
    </div>
    <div class="vinyl-controls">
      <button type="button">Listen</button>
      <button type="button">Play muted</button>
      <button type="button">Cut two taps</button>
      <button type="button">Reset</button>
    </div>
    <div class="vinyl-note"></div>`;
  const [start, end] = panel.querySelectorAll('input');
  const [listen, silent, compare, reset] = panel.querySelectorAll('button');
  const times = panel.querySelector('.vinyl-heading span')!;
  const head = panel.querySelector<HTMLElement>('.vinyl-head')!;
  const note = panel.querySelector('.vinyl-note')!;
  const events = new AbortController();
  let audio: AudioContext | undefined, source: AudioBufferSourceNode | undefined;
  let muted = false, began = 0, spun = 0;
  let saved: [number, number] | undefined;

  function elapsed() {
    const now = source ? audio!.currentTime : performance.now() / 1000;
    return Math.min(now - began, end.valueAsNumber - start.valueAsNumber);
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
    listen.textContent = source ? 'Stop' : 'Listen';
    silent.textContent = muted ? 'Stop' : 'Play muted';
    compare.textContent = saved ? 'Use trim' : a || b !== LENGTH ? 'Use original' : 'Cut two taps';
    note.textContent = a === 1 ? 'Starts on the first chord.' : a === 0 && b === LENGTH
      ? 'Two taps, then the first chord at 1.0 s.' : `${(b - a).toFixed(1)} s selected · First chord at 1.0 s.`;
    head.hidden = !source && !muted;
    head.style.left = percent(a);
  }

  function stop() {
    if (!source && !muted) return;
    spun += elapsed();
    if (source) {
      source.onended = null;
      source.stop();
      source.disconnect();
      source = undefined;
    }
    muted = false;
    update();
  }

  function unavailable() {
    stop();
    note.textContent = 'Sound unavailable. Try Play muted.';
    status(note.textContent);
  }

  function toggle(silentOnly: boolean) {
    const playing = silentOnly ? muted : !!source;
    stop();
    if (playing) { status('Sample stopped.'); return; }
    if (silentOnly) {
      muted = true;
      began = performance.now() / 1000;
    } else {
      // Only Listen creates or resumes audio. Both versions use the same
      // gain, clock, recording and edge fades. The record itself never changes.
      try {
        const Audio = window.AudioContext || (window as any).webkitAudioContext;
        audio ??= new Audio();
        const player = audio.createBufferSource();
        const from = Math.round(start.valueAsNumber * RATE), to = Math.round(end.valueAsNumber * RATE);
        const buffer = audio.createBuffer(1, to - from, RATE);
        const samples = buffer.getChannelData(0);
        samples.set(pcm.subarray(from, to));
        const fade = RATE * .01;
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
      } catch { unavailable(); return; }
    }
    update();
    status(`Playing${muted ? ' muted' : ''} from ${start.value} to ${end.value} seconds.`);
  }

  function select(a: number, b: number) {
    // Restore both limits first, even if the previous cut was only 0.5 s.
    start.max = String(LENGTH);
    end.min = '0';
    start.valueAsNumber = a;
    end.valueAsNumber = b;
    update();
    status(note.textContent!);
  }
  const opts = { signal: events.signal };
  for (const input of [start, end]) {
    input.addEventListener('input', () => { stop(); saved = undefined; update(); }, opts);
    input.addEventListener('change', () => status(note.textContent!), opts);
  }
  listen.addEventListener('click', () => toggle(false), opts);
  silent.addEventListener('click', () => toggle(true), opts);
  compare.addEventListener('click', () => {
    stop();
    const cut = saved;
    saved = undefined;
    if (cut) select(...cut);
    else if (start.valueAsNumber || end.valueAsNumber !== LENGTH) {
      saved = [start.valueAsNumber, end.valueAsNumber];
      select(0, LENGTH);
    } else select(1, LENGTH);
  }, opts);
  reset.addEventListener('click', () => {
    stop();
    saved = undefined;
    spun = 0;
    record?.spin(0);
    select(0, LENGTH);
  }, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, opts);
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
    pause: stop,
    tick() {
      if (!source && !muted) return;
      const time = elapsed();
      if (muted && time >= end.valueAsNumber - start.valueAsNumber) {
        stop(); status('Muted preview finished.'); return;
      }
      head.style.left = percent(start.valueAsNumber + (reduced ? Math.floor(time * 2) / 2 : time));
      if (!reduced) record?.spin(spun + time);
    },
  };
}
