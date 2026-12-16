import { deckTilt, deckYaw, mountSwans } from './lake-event.js';
import type { Demo, DemoContext } from './demo-types.js';

export { mountSwans };

function untilAbort(signal: AbortSignal, cleanup: () => void): Demo {
  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    signal.removeEventListener('abort', dispose);
    cleanup();
  }
  signal.addEventListener('abort', dispose, { once: true });
  return { dispose };
}

/** Mounted for the whole stop. The event controls have their own, shorter lifetime. */
export function lakeProp(ctx: DemoContext): Demo {
  const { api, signal, draw } = ctx;
  const { THREE, scene } = api;
  // The builder retains the placement groups even after the viewer batches their meshes.
  const placed = ctx.house?.anchors?.placed ?? api.house?.()?.anchors?.placed ?? scene.children;
  const scopes = placed.filter((o: any) => o.userData.itemType === 'telescope' && o.userData.room === 'Lake Deck');
  if (signal.aborted || scopes.length !== 1 || scene.getObjectByName('lake-deck-camera')) {
    return { dispose() {} };
  }

  const post = new THREE.Group();
  post.name = 'lake-deck-camera';
  scopes[0].getWorldPosition(post.position);
  // Clear the rockers and stand just inside the north edge of the unrailed deck.
  post.position.x += 0.82;
  post.position.z -= 1.25;
  const head = new THREE.Group();
  head.name = 'lake-deck-camera-head';
  head.position.y = 1.34;
  head.rotation.set(deckTilt, Math.PI - deckYaw, 0, 'YXZ'); // local +Z looks down across the lake
  post.add(head);

  const shell = new THREE.MeshStandardMaterial({ color: 0xf5f2e8, roughness: 0.44 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x202e37, roughness: 0.5 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xe4a148, metalness: 0.45, roughness: 0.32 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x147c90, roughness: 0.12, emissive: 0x062533 });
  const geometry = new THREE.CylinderGeometry(1, 1, 1, 24);
  function cylinder(parent: any, material: any, radius: number, length: number, offset: number) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(radius, length, radius);
    if (parent === head) {
      mesh.rotation.x = Math.PI / 2;
      mesh.position.z = offset;
    } else {
      mesh.position.y = offset;
    }
    parent.add(mesh);
  }
  cylinder(post, graphite, 0.135, 0.04, 0.02);
  cylinder(post, graphite, 0.033, 1.2, 0.64);
  cylinder(post, brass, 0.05, 0.07, 1.205);
  cylinder(head, shell, 0.119, 0.31, -0.025);
  cylinder(head, brass, 0.12, 0.024, 0.142);
  cylinder(head, graphite, 0.109, 0.026, 0.167);
  cylinder(head, shell, 0.062, 0.006, 0.183);
  cylinder(head, glass, 0.053, 0.009, 0.1905);
  cylinder(head, graphite, 0.024, 0.002, 0.196);
  scene.add(post);
  draw();

  return untilAbort(signal, () => {
    post.removeFromParent();
    geometry.dispose();
    for (const material of [shell, graphite, brass, glass]) material.dispose();
    draw();
  });
}

// The original title compositor reads this illustration from a detached
// document before a camera exists (scripts/film/uncloud-titles.mts).
const swan = `
  <path d="M-21 0H42M-9 3H27M-12 -3H7" stroke="#a1ded5" stroke-linecap="round"/>
  <path fill="#0e4b57" opacity=".6" d="M0 1Q19 10 39 1Z"/>
  <path fill="#fffdf5" d="M0 -14Q7 -11 13 -13Q22 -16 30 -8C26 -16 39 -20 36 -26
    Q35 -29 32 -25Q27 -23 29 -29C32 -35 43 -32 41 -24C40 -18 32 -14 37 -9
    Q43 -2 31 0H13Q5 -1 0 -14Z"/>
  <path fill="#d2e8e8" d="M5 -11Q12 -6 24 -10L19 -6L28 -7Q14 2 5 -11Z"/>
  <circle cx="32" cy="-29" r="1.1" fill="#102638"/>
  <path fill="#ffae46" d="M30 -27L24 -22L32 -24Z"/>`;

const titleArt = `
      <svg viewBox="0 0 320 94" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <circle cx="213" cy="29" r="13" fill="#fff3c4"/>
        <path fill="#8d9ea1" d="M0 20L72 12L119 32L155 23L204 41L264 19L320 28V49H0Z"/>
        <path fill="#517e82" d="M0 33L65 23L114 36L132 32L202 46L252 34L282 23L320 29V49H0Z"/>
        <path fill="#205960" d="M0 17L33 32L39 18L43 33L49 24L53 37L77 39L82 27L86 41L93 34L97 42L168 48H0Z
          M226 48L254 43L260 36L263 42L285 35L291 23L294 30L302 10L310 29L320 23V48Z"/>
        <path stroke="#ffe4a2" stroke-linecap="round" opacity=".8" d="M196 48h32m-26 3h30m-39 4h27m-12 5h18m-31 7h21m-11 7h15m-17 8h9"/>
        <path stroke="#96d1c9" opacity=".6" d="M25 54h38m-3 6h40m-18 12h18m11 -15h36m9 -6h22m-94 37h44m39 -8h21m59 -26h36m-36 14h54m-27 15h31"/>
        <g data-swans>
          <g transform="translate(55 74) scale(.8)">${swan}</g>
          <g transform="translate(0 85)">${swan}</g>
          <path data-tracking fill="none" stroke="#bcff95" stroke-width="2"
            d="M-4 57v-8h8M38 49h8v8M-4 81v8h8M38 89h8v-8M52 50v-7h7M84 43h8v7M59 78h-7v-6M84 78h8v-7"/>
        </g>
        <path fill="#103f48" d="M0 94V56L9 84L11 49L17 85L31 69L21 94Z
          M320 94H294L283 68L300 86L299 55L306 80L318 43L314 82L320 67Z"/>
      </svg>`;

const stops = [
  { at: 2.45, caption: 'A bird clears the reeds.' },
  { at: 5.6, caption: 'Frigate detects two birds.' },
  // The final timestamp and caption are in the demo outcome, including its live announcement.
  { at: 7, caption: '' },
];

export function lake(ctx: DemoContext): Demo {
  const { api, body, root, signal, draw, status, reduced } = ctx;
  if (signal.aborted) return { dispose() {} };
  const { camera, controls, canvas, THREE: T } = api;
  const panel = document.createElement('div');
  if (!camera) {
    panel.innerHTML = titleArt;
    body.append(panel);
    return untilAbort(signal, () => panel.remove());
  }

  panel.className = 'ci-demo-lake';
  panel.innerHTML = `
    <div class="ci-demo-lake-view" style="height:32px;background:var(--vh-hover)">
      <div class="ci-demo-lake-overlay"><span>Frigate simulation</span><span data-time></span></div>
    </div>
    <div class="ci-demo-lake-caption"></div>
    ${reduced ? '' : `<div style="display:flex;align-items:center;gap:10px">
      <button type="button" data-play style="min-width:72px">Play</button>
      <input type="range" aria-label="Scrub the deck camera event" min="1.5" max="7" step="0.01" value="2.45"
        style="flex:1;min-width:44px;height:44px;cursor:pointer;accent-color:var(--primary)">
    </div>`}
    <div class="ci-demo-lake-controls">
      <button type="button" data-back>Previous</button>
      <span data-step></span>
      <button type="button" data-next>Next</button>
    </div>`;
  body.append(panel);
  const previous = panel.querySelector<HTMLButtonElement>('[data-back]')!;
  const next = panel.querySelector<HTMLButtonElement>('[data-next]')!;
  const play = panel.querySelector<HTMLButtonElement>('[data-play]');
  const scrub = panel.querySelector('input');
  const time = panel.querySelector('[data-time]')!;
  const step = panel.querySelector('[data-step]')!;
  const caption = panel.querySelector<HTMLElement>('.ci-demo-lake-caption')!;
  const timestamp = panel.querySelector<HTMLElement>('.ci-demo-lake-view')!;
  const before = {
    eye: camera.position.clone(), rotation: camera.quaternion.clone(), target: controls?.target.clone(),
    fov: camera.fov, view: camera.view && { ...camera.view },
  };
  const birds = mountSwans(ctx);
  const card = body.closest('.st-card');
  const screen = canvas ?? root;
  const markers = ['swan-leader', 'swan-follower'].map(name => {
    const outline = document.createElement('div');
    outline.setAttribute('aria-hidden', 'true');
    outline.dataset.tracking = name;
    outline.style.cssText = 'position:absolute;pointer-events:none;filter:drop-shadow(0 1px 1px #163e41)';
    outline.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none">
      <path d="M2 12V2H12 M88 2H98V12 M98 58V68H88 M12 68H2V58" fill="none"
        stroke="#a6ffdc" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    </svg>`;
    root.append(outline);
    return { outline, bird: api.scene.getObjectByName(name) };
  });

  // The camera remains at the lens. Recenter the crop in the visible part
  // of the player after the side card or phone sheet takes its final size.
  let at = stops[0].at, playing = false, index = -1, disposed = false;
  const point = new T.Vector3();
  function frame() {
    if (disposed) return;
    const rect = screen.getBoundingClientRect(), cover = card?.getBoundingClientRect();
    const { width, height } = rect;
    if (!width || !height) return;
    let left = 0, right = width, top = 0, bottom = height;
    if (cover?.width && cover.height) {
      if (cover.width < .58*width) {
        if (cover.left < rect.left + width/2) left = cover.right - rect.left;
        else right = cover.left - rect.left;
      } else if (cover.top < rect.top + height*.25) {
        top = cover.bottom - rect.top;
        bottom -= Math.min(96, height*.14);
      } else {
        bottom = cover.top - rect.top;
        top += Math.min(68, height*.12);
      }
    }
    const shot = birds.view(at/9);
    const half = Math.tan(shot.fov * Math.PI/360);
    // Match the horizontal coverage of the portrait shot and leave at
    // least 1.87 m of vertical room at the crossing on very short screens.
    const scale = Math.max(half * 9/16 * height / Math.max(1, right-left), .05 * height / Math.max(1, bottom-top));
    camera.fov = Math.atan(scale) * 360/Math.PI;
    camera.position.copy(shot.eye);
    shot.target.y += .56;
    camera.lookAt(shot.target);
    controls?.target.copy(shot.target);
    camera.setViewOffset(width,height,(width-left-right)/2,(height-top-bottom)/2,width,height);
    camera.updateMatrixWorld();
    for (const { outline, bird } of markers) {
      outline.hidden = at < stops[1].at;
      if (outline.hidden) continue;
      bird.getWorldPosition(point);
      const unit = height * bird.scale.x / (2*scale*shot.eye.distanceTo(point));
      point.project(camera);
      const x = (1+point.x)*width/2, y = (1-point.y)*height/2;
      outline.style.left = (x-.68*unit) + 'px';
      outline.style.top = (y-.94*unit) + 'px';
      outline.style.width = (1.46*unit) + 'px';
      outline.style.height = (1.01*unit) + 'px';
    }
    draw();
  }
  const resize = new ResizeObserver(frame);
  resize.observe(screen);
  if (card) resize.observe(card);

  function show(s: number) {
    at = s;
    birds.pose(s/9);
    frame();
    const stamp = '07:14:0' + Math.floor(s);
    time.textContent = stamp;
    if (scrub) {
      scrub.value = String(s);
      scrub.setAttribute('aria-valuetext', s.toFixed(2) + ' seconds into the deck camera event');
    }
    const i = s >= stops[2].at ? 2 : s >= stops[1].at ? 1 : 0;
    if (i === index) return;
    index = i;
    const label = stops[i].caption;
    step.textContent = (i + 1) + ' of 3';
    caption.textContent = label;
    caption.hidden = !label;
    timestamp.hidden = !label;
    previous.disabled = i === 0;
    next.textContent = i === 2 ? 'Replay' : 'Next';
    status(`Frigate simulation, ${step.textContent}. ${label}`.trim());
  }

  function run(active: boolean) {
    playing = active && !reduced;
    if (play) play.textContent = playing ? 'Pause' : 'Play';
  }
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  previous.addEventListener('click', () => {
    run(false);
    if (index === 1) next.focus({ preventScroll:true });
    show(stops[index-1].at);
  }, options);
  next.addEventListener('click', () => {
    run(index === 2);
    show(stops[(index+1)%3].at);
  }, options);
  play?.addEventListener('click', () => {
    if (index === 2) show(stops[0].at);
    run(!playing);
  }, options);
  scrub?.addEventListener('input', () => {
    run(false);
    show(scrub.valueAsNumber);
  }, options);
  show(at);
  const demo = untilAbort(signal, () => {
    disposed = true;
    listeners.abort();
    resize.disconnect();
    for (const { outline } of markers) outline.remove();
    birds.dispose();
    panel.remove();
    camera.position.copy(before.eye);
    camera.quaternion.copy(before.rotation);
    controls?.target.copy(before.target);
    camera.fov = before.fov;
    camera.view = before.view;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    draw();
  });
  if (!reduced) demo.tick = dt => {
    if (disposed || !playing) return;
    show(Math.min(at+dt,stops[2].at));
    if (at === stops[2].at) run(false);
  };
  return demo;
}
