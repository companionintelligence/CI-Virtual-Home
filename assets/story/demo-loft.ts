import type { Demo, DemoContext } from './demo-types.js';
import { el } from './popup.js';

const papers = [
  { name: 'Ivory', base: '#fff2cd', detail: 'smooth, warm white paper' },
  { name: 'Kraft', base: '#dc995c', detail: 'brown paper with flecks of fibre' },
  { name: 'Linen', base: '#a9deda', detail: 'cool blue paper with a woven grain' },
] as const;
type Paper = typeof papers[number];
let pinned: Paper | undefined;
const ximena = papers[2];

// Original three-ink screen print of Hoist Yard. Keep the plates registered
// across all three proofs so the paper is the only thing that changes.
function proof(paper: Paper): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const c = canvas.getContext('2d')!;
  const red = '#ff4725', blue = '#1553cd', ink = '#101d3a';
  c.fillStyle = paper.base;
  c.fillRect(0, 0, 768, 512);
  c.save();
  c.beginPath();
  c.rect(28, 28, 712, 366);
  c.clip();
  c.fillStyle = red;
  c.beginPath();
  c.arc(527, 184, 152, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = blue;
  c.fill(new Path2D('M28 263 L196 180 335 250 439 199 585 267 740 174 V394 H28Z'));
  c.fillStyle = ink;
  c.fill(new Path2D('M28 296 V160 L144 94 V160 L260 94 V160 L376 94 V296Z'));
  c.fillRect(53, 34, 29, 138);
  c.fillRect(93, 64, 20, 90);
  c.fillStyle = paper.base;
  for (let x = 57; x < 376; x += 58) {
    c.beginPath();
    c.arc(x, 209, 17, Math.PI, 2 * Math.PI);
    c.lineTo(x + 17, 282);
    c.lineTo(x - 17, 282);
    c.fill();
  }
  c.fillRect(28, 296, 712, 98);
  for (let i = 0; i < 7; i++) {
    const y = 306 + i * 14, offset = i % 2 ? 29 : -9;
    c.fillStyle = blue;
    c.fillRect(28, y, 712, 10 - i);
    c.fillStyle = red;
    c.fillRect(410 + offset + i * 9, y, 221 - i * 21, 11 - i);
    c.fillStyle = ink;
    c.fillRect(28, y, 340 - i * 40 + offset, 11 - i);
  }
  c.restore();
  c.fillStyle = ink;
  c.font = '900 80px sans-serif';
  c.fillText('OPEN STUDIOS', 24, 480, 522);
  c.font = 'bold 23px sans-serif';
  c.fillText('6 HOIST YARD', 568, 477, 172);
  [red, blue, ink].forEach((colour, i) => {
    c.fillStyle = colour;
    c.fillRect(568 + i * 59, 422, 54, 20);
  });

  // Seeded grain, fibres and weave. A small repeating tile keeps preparation
  // off the render loop and avoids reading back the full canvas.
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const t = tile.getContext('2d')!;
  let seed = 619;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const grain = t.createImageData(128, 128);
  for (let i = 0; i < grain.data.length; i += 4) {
    const value = random() > 0.5 ? 255 : 0;
    grain.data.fill(value, i, i + 3);
    grain.data[i + 3] = random() * (paper.name === 'Ivory' ? 28 : 50);
  }
  t.putImageData(grain, 0, 0);
  if (paper.name === 'Kraft') {
    for (let i = 0; i < 240; i++) {
      const x = random() * 128, y = random() * 128;
      t.strokeStyle = random() < 0.6 ? '#48220d80' : '#ffe7af99';
      t.beginPath();
      t.moveTo(x, y);
      t.lineTo(x + random() * 8 - 4, y + random() * 8 - 4);
      t.stroke();
    }
  } else if (paper.name === 'Linen') {
    for (let i = 0; i < 128; i += 4) {
      t.fillStyle = '#12385042';
      t.fillRect(i, 0, 1, 128);
      t.fillStyle = '#ffffff52';
      t.fillRect(0, i, 128, 1);
    }
  }
  c.fillStyle = c.createPattern(tile, 'repeat')!;
  c.fillRect(0, 0, 768, 512);
  // Raking light along the lifted edge and four short pin shadows.
  const rim = c.createLinearGradient(0, 486, 0, 512);
  rim.addColorStop(0, 'transparent');
  rim.addColorStop(.65, '#4a331323');
  rim.addColorStop(1, '#ffffff55');
  c.fillStyle = rim;
  c.fillRect(0, 486, 768, 26);
  for (const x of [15, 753]) for (const y of [15, 497]) {
    const shade = c.createRadialGradient(x + 2, y + 3, 3, x + 3, y + 4, 12);
    shade.addColorStop(0, '#25180fb8');
    shade.addColorStop(1, '#25180f00');
    c.fillStyle = shade;
    c.fillRect(x - 10, y - 9, 26, 26);
  }
  return canvas;
}

// The stop owns the easel. The card can open and close independently.
type Print = { sample: (paper: Paper) => HTMLCanvasElement; show: (paper: Paper) => void };
const prints = new WeakMap<object, Print>();

function onExit(signal: AbortSignal, cleanup: () => void): Demo {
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

export function loftProp(ctx: DemoContext): Demo {
  const { THREE, scene } = ctx.api;
  if (ctx.signal.aborted || prints.has(scene)) return { dispose() {} };
  const easel = new THREE.Group();
  easel.name = 'loft-print-easel';
  // In the gap between the ottoman and the stair, facing the loft-wall pose.
  easel.position.set(-6.1, 0, 4.42);
  easel.rotation.y = 2.49;
  const cube = new THREE.BoxGeometry();
  const oak = new THREE.MeshStandardMaterial({ color: 0xb77943, roughness: 0.8 });
  const frame = new THREE.MeshStandardMaterial({ color: 0x242128 });
  function bar(material: any, w: number, h: number, d: number, x: number, y: number, z: number) {
    const mesh = new THREE.Mesh(cube, material);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    easel.add(mesh);
    return mesh;
  }
  for (const side of [-1, 1]) bar(oak, 0.06, 1.48, 0.06, side * 0.29, 0.73, -0.06).rotation.z = side * 0.15;
  bar(oak, 0.06, 1.54, 0.06, 0, 0.73, -0.32).rotation.x = 0.31;
  bar(oak, 0.08, 1.34, 0.06, 0, 1.03, -0.06);
  bar(oak, 1.05, 0.055, 0.15, 0, 0.4825, 0);
  bar(oak, 0.24, 0.05, 0.13, 0, 1.575, 0);
  bar(frame, 1.53, 1.04, 0.06, 0, 1.03, 0);

  const maps = new Map<Paper, any>();
  function texture(paper: Paper) {
    if (!maps.has(paper)) {
      const map = new THREE.CanvasTexture(proof(paper));
      map.colorSpace = THREE.SRGBColorSpace;
      maps.set(paper, map);
    }
    return maps.get(paper);
  }
  const pinHead = new THREE.SphereGeometry(.014, 16, 10);
  const gold = new THREE.MeshStandardMaterial({ color: 0xf0b554, metalness: .5, roughness: .32 });
  for (const x of [-.706, .706]) for (const y of [-.461, .461]) {
    const pin = new THREE.Mesh(pinHead, gold);
    pin.position.set(x, 1.03 + y, .041);
    pin.scale.z = .7;
    easel.add(pin);
  }
  const face = new THREE.PlaneGeometry(1.47, .98, 24, 16);
  const positions = face.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i) / .735, y = positions.getY(i) / .49;
    positions.setZ(i, .015 * (1 - x * x) * Math.max(0, -y) ** 6);
  }
  const material = new THREE.MeshBasicMaterial({ map: texture(papers[0]), toneMapped: false });
  const poster = new THREE.Mesh(face, material);
  poster.name = 'loft-print';
  poster.position.set(0, 1.03, 0.034);
  easel.add(poster);
  const print: Print = {
    sample: paper => texture(paper).image,
    show(paper) {
      if (prints.get(scene) !== print) return;
      const map = texture(paper);
      if (material.map === map) return;
      material.map = map;
      ctx.draw();
    },
  };
  prints.set(scene, print);
  scene.add(easel);
  ctx.draw();

  return onExit(ctx.signal, () => {
    prints.delete(scene);
    scene.remove(easel);
    for (const map of maps.values()) map.dispose();
    maps.clear();
    for (const part of [cube, oak, frame, face, material, pinHead, gold]) part.dispose();
    ctx.draw();
  });
}

export function loft(ctx: DemoContext): Demo {
  if (ctx.signal.aborted) return { dispose() {} };
  const print = prints.get(ctx.api.scene);
  const panel = el('div', 'ci-demo-loft', 'Illustrated paper samples · Same artwork');
  // The three buttons double as the renderer's indexed paper controls.
  // Keep the visitor's favourites separate from that ordered set.
  const comparison = el('div', 'loft-comparison');
  const pin = el('button');
  const compare = el('button');
  pin.type = compare.type = 'button';
  const description = el('p');
  description.id = 'loft-stock';
  comparison.append(pin, compare, description);
  let selected: Paper = papers[0];
  function describe() {
    pin.textContent = pinned === selected ? 'Unpin ' + selected.name : 'Pin ' + selected.name;
    compare.textContent = selected === ximena && pinned && pinned !== ximena ? 'My pick' : 'Ximena’s pick';
    description.textContent = pinned
      ? (pinned === ximena ? 'You both picked Linen.' : `You picked ${pinned.name}. Ximena picked Linen.`)
      : `${selected.name} · ${selected.detail}`;
  }
  const choices = document.createElement('div');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Paper for the Open Studios print');
  choices.setAttribute('aria-describedby', description.id);
  function select(paper: Paper) {
    selected = paper;
    panel.dataset.choice = paper.name;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(paper === papers[i])));
    print?.show(paper);
    describe();
    ctx.status(`${paper.name} selected, ${paper.detail}.`);
  }
  const buttons = papers.map(paper => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(paper === papers[0]));
    const crop = document.createElement('canvas');
    crop.width = 184;
    crop.height = 92;
    crop.setAttribute('aria-hidden', 'true');
    crop.getContext('2d')!.drawImage(print?.sample(paper) ?? proof(paper), 306, 59, 184, 92, 0, 0, 184, 92);
    button.append(crop, paper.name);
    button.onclick = () => select(paper);
    button.onkeydown = e => {
      const i = papers.indexOf(paper);
      const next = { ArrowLeft: (i + 2) % 3, ArrowRight: (i + 1) % 3, Home: 0, End: 2 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      buttons[next].focus();
      select(papers[next]);
    };
    choices.append(button);
    return button;
  });
  pin.onclick = () => {
    pinned = pinned === selected ? undefined : selected;
    panel.dataset.choice = selected.name;
    describe();
    ctx.status(pinned ? description.textContent : 'Pin removed.');
  };
  compare.onclick = () => select(selected === ximena && pinned ? pinned : ximena);
  describe();
  panel.append(choices);
  ctx.body.append(panel, comparison);
  return onExit(ctx.signal, () => {
    for (const button of [...buttons, pin, compare]) button.onclick = button.onkeydown = null;
    panel.remove();
    comparison.remove();
    print?.show(papers[0]);
  });
}
