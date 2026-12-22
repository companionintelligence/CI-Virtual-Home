import type { DemoContext } from './demo-types.js';
import { stageAurora } from './demo-aurora-stage.js';

const DURATION = 5.5;

export function aurora(ctx: DemoContext) {
  const { api, body, signal, draw, status } = ctx;
  const { scene, camera, controls, THREE } = api;
  const room = scene.children.filter(o => o.userData.room === 'Living');
  const items = (type: string) => room.filter(o => o.userData.itemType === type);
  const tvs = items('tv-stand'), lamps = items('pendant-lamp');
  const panel = document.createElement('div');
  panel.className = 'demo-aurora';
  const restore: Array<() => void> = [];
  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    signal.removeEventListener('abort', dispose);
    for (const undo of restore.reverse()) undo();
    panel.remove();
    draw();
  }
  if (signal.aborted) return { dispose };
  signal.addEventListener('abort', dispose, { once: true });
  body.append(panel);
  if (tvs.length !== 1 || lamps.length !== 2) {
    panel.textContent = 'The living room lighting demo is unavailable.';
    status(panel.textContent);
    return { dispose };
  }

  panel.innerHTML = `
    <button type="button" aria-pressed="false" aria-label="Movie night">
      <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d="M14 4a12 12 0 1 0 14 15A11 11 0 0 1 14 4Z"/>
        <path d="m23 2 1.4 4.6L29 8l-4.6 1.4L23 14l-1.4-4.6L17 8l4.6-1.4Z"/>
      </svg>
      <span>Movie night<small></small></span>
      <i aria-hidden="true"></i>
    </button>
    <p>A preview of a Home Assistant movie-night routine on <a href="https://ci.computer/core">Companion Core</a>. Tap again to reset the preview.</p>`;
  const button = panel.querySelector('button')!;
  const state = button.querySelector('small')!;
  const tv = tvs[0];
  const before = {
    eye: camera.position.clone(), rotation: camera.quaternion.clone(), target: controls?.target.clone(),
    fov: camera.fov, filmOffset: camera.filmOffset,
  };
  restore.push(() => {
    camera.position.copy(before.eye);
    camera.quaternion.copy(before.rotation);
    controls?.target.copy(before.target);
    camera.fov = before.fov;
    camera.filmOffset = before.filmOffset;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });

  // Lock the shot across the tap, movement and payoff. Return fresh vectors
  // so an offline camera can interpolate its own cut without moving our lens.
  const at = (x: number, y: number, z: number) => tv.localToWorld(new THREE.Vector3(x, y, z));
  function view(_t: number) {
    return { eye: at(.295, 1.25, 3.96), target: at(0, .34, 0), fov: 63.8 };
  }
  const { eye } = view(0);
  let aim = at(0, .965, 0);
  const card = body.closest('.st-card');
  let aspect = 0, fov = 0, shift = 0;
  const observer = new ResizeObserver(() => { aspect = 0; });
  if (card) observer.observe(card);
  restore.push(() => observer.disconnect());
  function frame() {
    if (aspect !== camera.aspect) {
      // The director already shifts the phone picture above the demo sheet.
      // For side cards move the lens centre into the unobstructed area.
      aspect = camera.aspect;
      const rect = card?.getBoundingClientRect(), canvas = api.canvas?.getBoundingClientRect();
      const side = rect && canvas && rect.width < canvas.width * .58;
      const covered = side ? rect.width / canvas.width : 0;
      // Leave space for the playback strip below the bowl in landscape.
      const wide = side || aspect >= 1;
      aim = at(0, wide ? .705 : .965, 0);
      const half = Math.max(wide ? .42 : .255, .35 / (aspect * (1 - covered)));
      fov = Math.atan(half) * 360 / Math.PI;
      shift = covered * half * aspect * camera.getFilmWidth() * (side && rect.left < canvas.left + canvas.width / 2 ? -1 : 1);
    }
    if (camera.position.equals(eye) && camera.fov === fov && camera.filmOffset === shift) return;
    camera.position.copy(eye);
    camera.lookAt(aim);
    controls?.target.copy(aim);
    camera.fov = fov;
    camera.filmOffset = shift;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    draw();
  }

  const stage = stageAurora(THREE, room, tv, lamps, restore);
  let on = false, time = 0;
  function show(seconds: number) {
    time = seconds;
    stage(time);
    draw();
  }
  function label() {
    const text = !on ? 'Lights 100% · TV off' : time < 2.5 ? 'Closing curtains'
      : time < 4.23 ? 'Dimming lights' : 'Lights 10% · TV on';
    if (state.textContent !== text) state.textContent = text;
  }
  function toggle() {
    on = !on;
    button.setAttribute('aria-pressed', String(on));
    show(on && ctx.reduced ? DURATION : 0);
    label();
    status(!on ? 'Daylight. Curtains open, lights at full brightness. TV off.'
      : ctx.reduced ? 'Curtains closed, lights at 10%. TV on.'
      : 'Movie night started. Closing curtains, dimming lights and starting the film.');
  }
  button.addEventListener('click', toggle);
  restore.push(() => button.removeEventListener('click', toggle));
  frame();
  show(0);
  label();
  return {
    dispose, view,
    // The optional hold continues only the film and reflected light after the
    // last cue. Sampling the same time twice always produces the same frame.
    pose(progress: number, holdSeconds = 0) {
      if (!disposed) show(progress >= 1 ? DURATION + Math.max(0, holdSeconds) : DURATION * Math.max(0, progress));
    },
    tick(dt: number) {
      if (disposed) return;
      frame();
      if (!on || ctx.reduced || dt <= 0) return;
      const previous = time;
      show(time + dt);
      label();
      if (previous < DURATION && time >= DURATION) status('Curtains closed, lights at 10%. TV on.');
    },
  };
}
