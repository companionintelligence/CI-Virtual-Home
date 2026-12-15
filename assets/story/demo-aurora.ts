import type { Demo, DemoContext } from './demo-types.js';

// A still for the TV, drawn once on opening. The sun and its reflection stay legible
// even when the whole screen is only a hundred pixels wide in the phone shot.
function sunset() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const g = canvas.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, 288);
  for (const [stop, colour] of [
    [0, '#14215c'], [.25, '#7966e4'], [.46, '#ff817b'], [.58, '#ffdb83'],
    [.59, '#ffa386'], [.8, '#586de7'], [1, '#132359'],
  ] as const) sky.addColorStop(stop, colour);
  g.fillStyle = sky;
  g.fillRect(0, 0, 512, 288);
  g.fillStyle = '#fff7cf';
  g.beginPath();
  g.arc(318, 121, 48, 0, 2 * Math.PI);
  g.fill();
  for (let i = 0; i < 16; i++) {
    const w = (16 - i) * (3 + Math.cos(i * 3));
    g.fillRect(318 - w / 2 + Math.sin(i * 2) * 11, 171 + i * 5, w, 3);
  }
  for (const [colour, line] of [
    ['#884e96', 'M0 174V99L68 138 151 79 178 111 190 105 267 161 319 139 359 149 447 90 512 134V174Z'],
    ['#3e367e', 'M0 190V125L81 73 133 132 162 117 250 166 278 175ZM512 187V92L365 173Z'],
    ['#161845', 'M0 216V111L85 169 107 161 183 194ZM512 242V107L465 160 432 149 347 201Z'],
    ['#090e2d', 'M0 288V153L98 225 225 246 284 288ZM512 288V181L434 225 360 239 305 288Z'],
  ]) {
    g.fillStyle = colour;
    g.fill(new Path2D(line));
  }
  return canvas;
}

function falloff() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d')!;
  const glow = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, '#fff');
  glow.addColorStop(.45, 'rgba(255,255,255,.44)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 128, 128);
  return canvas;
}

// Pull the inner edges to the centre while preserving the rod, outer edges and folds.
// Each row can have a different width where a panel is tied back.
function drawCurtains(mesh: any, restore: Array<() => void>) {
  const original = mesh.geometry;
  const cloth = original.clone();
  const p = cloth.attributes.position;
  const edge = new Map<number, number>();
  let outer = 0;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), x = Math.abs(p.getX(i));
    edge.set(y, Math.min(edge.get(y) ?? Infinity, x));
    outer = Math.max(outer, x);
  }
  const travel = Array.from({ length: p.count }, (_, i) => {
    const inner = edge.get(p.getY(i))!, x = p.getX(i);
    return -Math.sign(x) * inner * (outer - Math.abs(x)) / Math.max(.001, outer - inner);
  });
  mesh.geometry = cloth;
  restore.push(() => { mesh.geometry = original; cloth.dispose(); });
  return (amount: number) => {
    for (let i = 0; i < p.count; i++) p.setX(i, original.attributes.position.getX(i) + travel[i] * amount);
    p.needsUpdate = true;
  };
}

// The film player can sample the exact same material and curtain poses by frame number.
export function aurora(ctx: DemoContext): Demo & { pose?: (progress: number) => void } {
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
    <p>This simulates a Home Assistant scene running locally on <a href="https://ci.computer/core">Companion Core</a>.</p>`;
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

  // From just above the sofa, line up the centre of the two shades with the TV.
  // Leave the director's phone view offset intact. Shift the lens away from a side card.
  const eye = tv.localToWorld(new THREE.Vector3(.495, 1.21, 4.38));
  const aim = tv.localToWorld(new THREE.Vector3(0, 1.015, 0));
  const card = body.closest('.st-card');
  let aspect = 0, fov = 0, shift = 0;
  // The host lays out the card after open and again on rotation.
  const observer = new ResizeObserver(() => { aspect = 0; });
  if (card) observer.observe(card);
  restore.push(() => observer.disconnect());
  function frame() {
    if (aspect !== camera.aspect) {
      aspect = camera.aspect;
      const rect = card?.getBoundingClientRect(), view = api.canvas?.getBoundingClientRect();
      const side = rect && view && rect.width < view.width * .58;
      const covered = side ? rect.width / view.width : 0;
      const half = Math.max(.236, .39 / (aspect * (1 - covered)));
      fov = Math.atan(half) * 360 / Math.PI;
      shift = covered * half * aspect * camera.getFilmWidth() * (side && rect.left < view.left + view.width / 2 ? -1 : 1);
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

  // Daylight has no visible fixture lights. Keep the renderer's light count constant
  // and give only this room a cooler, lower fill. Batches can share their materials
  // with other rooms, so leave the originals (and their maps) owned by the viewer.
  const effects: Array<(level: number) => void> = [];
  const night = new THREE.Color(.07, .085, .19);
  // Local UVs run from the wide mouth up to the cord on the cone shades.
  const shade = new THREE.DataTexture(new Uint8Array([
    255, 200, 116, 255, 255, 112, 26, 255, 212, 66, 12, 255, 92, 24, 5, 255,
  ]), 1, 4);
  shade.magFilter = THREE.LinearFilter;
  shade.needsUpdate = true;
  restore.push(() => shade.dispose());
  for (const item of room) item.traverse((mesh: any) => {
    if (mesh.userData.fixtureLight) {
      const intensity = mesh.intensity;
      effects.push(t => { mesh.intensity = intensity * (1 - .9 * t); });
      restore.push(() => { mesh.intensity = intensity; });
    }
    if (!mesh.isMesh || !mesh.material?.color) return;
    const source = mesh.material;
    const lit = lamps.includes(item) && mesh.userData.fixture === 'lamp';
    const mat = mesh.material = source.clone();
    const dim = source.color.clone().multiply(night);
    const cone = lit && mesh.geometry.type === 'CylinderGeometry';
    if (cone) {
      mat.emissive.setHex(0xffffff);
      mat.emissiveMap = shade;
    }
    effects.push(t => {
      mat.color.copy(source.color).lerp(dim, t);
      if (lit) mat.emissiveIntensity = (cone ? 1.65 : 6) * (1 - .9 * t);
      if (mat.envMapIntensity != null) mat.envMapIntensity = source.envMapIntensity * (1 - .9 * t);
    });
    restore.push(() => { mesh.material = source; mat.dispose(); });
    if (mesh.userData.role === 'drape') effects.push(drawCurtains(mesh, restore));
  });

  const still = new THREE.CanvasTexture(sunset()), soft = new THREE.CanvasTexture(falloff());
  still.colorSpace = THREE.SRGBColorSpace;
  restore.push(() => { still.dispose(); soft.dispose(); });
  function plane(parent: any, w: number, h: number, x: number, y: number, z: number, color: number, map = soft) {
    const mat = new THREE.MeshBasicMaterial({
      map, color, transparent: true, depthWrite: false,
      blending: map === soft ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    parent.add(m);
    restore.push(() => { m.removeFromParent(); m.geometry.dispose(); mat.dispose(); });
    return m;
  }
  // The window trim and baseboards share the exterior wall batch. Shade only
  // the living room side, between its wall and the backs of the curtains.
  const wall = plane(tv, 8.6, 3, -.3, 1.5, -.245, 0x12162d, null);
  // Glass face of the Aurora stand (props/office.ts). Keep its bezel and receiver.
  const picture = plane(tv, .88, .484, 0, .812, .002, 0xffffff, still);
  const spill = plane(tv, 2.75, 1.62, 0, .812, -.105, 0x558cff);
  const sunsetGlow = plane(tv, 1.65, 1.1, .12, .91, -.10, 0xfb738c);
  effects.push(t => {
    wall.material.opacity = .83 * t;
    picture.material.opacity = t;
    spill.material.opacity = .92 * t;
    sunsetGlow.material.opacity = .55 * t;
  });
  for (const lamp of lamps) {
    const glow = plane(lamp, .98, .87, 0, 1.255, .018, 0xffb450);
    effects.push(t => { glow.material.opacity = .58 * (1 - .82 * t); });
  }
  for (const table of items('coffee-table')) {
    const pool = plane(table, 1.3, .75, 0, .402, 0, 0xffb253);
    pool.rotation.x = -Math.PI / 2;
    effects.push(t => { pool.material.opacity = .4 - .16 * t; });
  }
  for (const candles of items('candle-set')) {
    const firelight = plane(candles, .6, .35, 0, .2, .095, 0xff9440);
    effects.push(t => { firelight.material.opacity = .08 + .2 * t; });
  }

  let on = false, progress = 0;
  function update() {
    const t = progress * progress * (3 - 2 * progress);
    for (const effect of effects) effect(t);
    draw();
  }
  function setMode(active: boolean) {
    on = active;
    button.setAttribute('aria-pressed', String(on));
    state.textContent = on ? 'Lights 10% · TV on' : 'Lights 100% · TV off';
    if (ctx.reduced) progress = Number(on);
    update();
  }
  function toggle() {
    setMode(!on);
    status(on ? 'Movie night. Pendants dimmed to 10%. TV on.' : 'Pendants at full brightness. TV off.');
  }
  button.addEventListener('click', toggle);
  restore.push(() => button.removeEventListener('click', toggle));
  frame();
  setMode(false);
  return {
    dispose,
    pose(level) { progress = Math.max(0, Math.min(1, level)); update(); },
    tick(dt) {
      if (disposed) return;
      frame();
      if (progress === Number(on)) return;
      progress = Math.max(0, Math.min(1, progress + (on ? dt : -dt) / .85));
      update();
    },
  };
}
