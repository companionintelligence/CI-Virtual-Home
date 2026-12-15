import type { Demo, DemoContext } from './demo-types.js';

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
  head.rotation.set(0.15, Math.PI - 0.55, 0, 'YXZ'); // local +Z looks down across the lake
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

// Each still uses the same shoreline and two hand-drawn swans. No video, clock or camera access.
const swan = `
  <path d="M-21 0H42M-9 3H27M-12 -3H7" stroke="#a1ded5" stroke-linecap="round"/>
  <path fill="#0e4b57" opacity=".6" d="M0 1Q19 10 39 1Z"/>
  <path fill="#fffdf5" d="M0 -14Q7 -11 13 -13Q22 -16 30 -8C26 -16 39 -20 36 -26
    Q35 -29 32 -25Q27 -23 29 -29C32 -35 43 -32 41 -24C40 -18 32 -14 37 -9
    Q43 -2 31 0H13Q5 -1 0 -14Z"/>
  <path fill="#d2e8e8" d="M5 -11Q12 -6 24 -10L19 -6L28 -7Q14 2 5 -11Z"/>
  <circle cx="32" cy="-29" r="1.1" fill="#102638"/>
  <path fill="#ffae46" d="M30 -27L24 -22L32 -24Z"/>`;

const frames = [
  { time: '07:14:00', x: 43, caption: 'Two swans glide into view.' },
  { time: '07:14:03', x: 112, caption: 'Frigate detects two birds.' },
  { time: '07:14:06', x: 181, caption: 'Saved locally on Companion Core.' },
];

export function lake(ctx: DemoContext): Demo {
  const { body, signal, status } = ctx;
  if (signal.aborted) return { dispose() {} };
  const panel = document.createElement('div');
  panel.className = 'ci-demo-lake';
  panel.innerHTML = `
    <div class="ci-demo-lake-view">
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
      </svg>
      <div class="ci-demo-lake-overlay"><span>Frigate simulation</span><span data-time></span></div>
    </div>
    <div class="ci-demo-lake-caption"></div>
    <div class="ci-demo-lake-controls">
      <button type="button">Previous</button>
      <span data-step></span>
      <button type="button"></button>
    </div>`;
  const [previous, next] = panel.querySelectorAll('button');
  const swans = panel.querySelector('[data-swans]')!;
  const tracking = panel.querySelector('[data-tracking]')!;
  const time = panel.querySelector('[data-time]')!;
  const step = panel.querySelector('[data-step]')!;
  const caption = panel.querySelector('.ci-demo-lake-caption')!;
  let index = 0;
  function show(i: number) {
    index = i;
    const frame = frames[i];
    swans.setAttribute('transform', `translate(${frame.x} 0)`);
    tracking.setAttribute('visibility', i === 1 ? 'visible' : 'hidden');
    time.textContent = frame.time;
    caption.textContent = frame.caption;
    step.textContent = `${i + 1} of ${frames.length}`;
    previous.disabled = i === 0;
    next.textContent = i === frames.length - 1 ? 'Replay' : 'Next';
    status(`Frigate simulation, ${step.textContent}. ${frame.caption}`);
  }
  const back = () => {
    if (index === 1) next.focus({ preventScroll: true });
    if (index > 0) show(index - 1);
  };
  const advance = () => show((index + 1) % frames.length);
  previous.addEventListener('click', back);
  next.addEventListener('click', advance);
  body.append(panel);
  const demo = untilAbort(signal, () => {
    previous.removeEventListener('click', back);
    next.removeEventListener('click', advance);
    panel.remove();
  });
  show(0);
  return demo;
}
