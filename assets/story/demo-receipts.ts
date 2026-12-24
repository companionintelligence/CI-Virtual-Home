import type { Demo, DemoContext } from './demo-types.js';
import { el } from './popup.js';

// Fictional, in-memory records. Never persist or submit visitors' searches.
const receipts = [
  { date: '18 Oct 2026', title: 'Piano tuning', firm: 'Brightwater Piano Service', detail: 'Grand piano · Annual service', total: '$185' },
  { date: '12 Sep 2025', title: 'Piano tuning', firm: 'Wrenfield Piano Care', detail: 'Grand piano · Pitch correction', total: '$210' },
  { date: '03 Apr 2024', title: 'Piano tuning', firm: 'Wrenfield Piano Care', detail: 'Grand piano · Annual service', total: '$170' },
  { date: '21 May 2025', title: 'Bench repair', firm: 'Wrenfield Piano Care', detail: 'Piano bench · Hinge replacement', total: '$65' },
];
type Receipt = typeof receipts[number];

function paper(receipt?: Receipt) {
  const sheet = el('canvas');
  sheet.width = receipt ? 384 : 768;
  sheet.height = 512;
  const c = sheet.getContext('2d')!;
  c.fillStyle = receipt ? '#fffbee' : '#f6e6c7';
  c.fillRect(0, 0, sheet.width, sheet.height);
  c.fillStyle = '#2a2931';
  if (receipt) {
    c.font = 'bold 28px sans-serif';
    c.fillText('SAMPLE RECEIPT', 24, 60);
    c.fillRect(24, 92, 336, 3);
    c.font = '32px sans-serif';
    c.fillText(receipt.title, 24, 158);
    c.font = 'bold 48px sans-serif';
    c.fillText(receipt.date, 24, 242);
    c.strokeStyle = '#b34832';
    c.lineWidth = 5;
    c.beginPath(); c.ellipse(184, 228, 170, 49, -.06, 0, 2 * Math.PI); c.stroke();
    c.font = '22px sans-serif';
    c.fillText(receipt.firm, 24, 306);
    c.fillText(receipt.detail.split(' · ')[1], 24, 347);
    c.font = '20px sans-serif';
    c.fillText('FAMILY HUB · SAMPLE', 24, 389);
    c.fillRect(24, 416, 336, 2);
    c.font = '28px sans-serif';
    c.fillText('Paid  ' + receipt.total, 24, 467);
  } else {
    for (let page = 0; page < 2; page++) {
      const x = 30 + page * 384;
      for (let row = 0; row < 5; row++) {
        const y = 82 + row * 89;
        for (let i = 0; i < 5; i++) c.fillRect(x, y + i * 9, 324, 2);
        for (let i = 0; i < 3; i++) c.fillRect(x + 162 * i, y, 2, 37);
        for (let i = 0; i < 8; i++) {
          const cx = x + 20 + i * 40;
          const cy = y + 4.5 * ((row + i * 3 + page) % 9);
          c.beginPath(); c.ellipse(cx, cy, 8, 5, -.38, 0, 2 * Math.PI); c.fill();
          c.fillRect(cx + 6, cy - 30, 2, 29);
        }
      }
    }
    c.fillStyle = '#61422b50';
    c.fillRect(377, 0, 14, 512);
    c.fillStyle = '#a3402d';
    c.font = 'italic 72px serif';
    c.fillText('?', 676, 61);
  }
  return sheet;
}

// The music desk in props/office.ts leans back 0.25 radians. Both sheets
// sit on its lip, under the hinged lid. Only sample records reach the texture.
export function mountPiano({ api, draw, reduced }: DemoContext) {
  const { THREE, scene } = api;
  const piano = scene.getObjectByName('Grand Piano');
  if (!piano) return;
  const stand = new THREE.Group();
  stand.position.set(0, .974, .511);
  stand.rotation.x = -.25;
  piano.add(stand);
  const textures = new Map<Receipt | undefined, any>();
  function texture(receipt?: Receipt) {
    if (!textures.has(receipt)) {
      const map = new THREE.CanvasTexture(paper(receipt));
      map.colorSpace = THREE.SRGBColorSpace;
      textures.set(receipt, map);
    }
    return textures.get(receipt);
  }
  const page = new THREE.PlaneGeometry(1, 1);
  const score = new THREE.MeshBasicMaterial({ map: texture(), toneMapped: false, side: THREE.DoubleSide });
  const music = new THREE.Mesh(page, score);
  music.scale.set(.4, .267, 1);
  music.position.y = .134;
  stand.add(music);
  const stock = score.clone();
  const slip = new THREE.Mesh(page, stock);
  slip.scale.set(.16, .213, 1);
  slip.position.set(.078, .114, .004);
  slip.rotation.z = -.08;
  slip.visible = false;
  stand.add(slip);

  // A pair of quiet key strokes introduces the instrument. Use the existing
  // key faces only when they are still separate from the room's static batch.
  const keys = piano.getObjectByName('Piano fittings')?.getObjectByName('ceramic');
  const original = keys?.geometry;
  const pos = original?.attributes.position;
  const key: number[] = [];
  if (pos && !reduced) {
    const pitch = 1.34 / 52, centre = -.67 + 23.5 * pitch;
    for (let i = 0; i < pos.count; i++) if (Math.abs(pos.getX(i) - centre) < pitch / 2) key.push(i);
    if (key.length === 24) keys.geometry = original.clone();
    else key.length = 0;
  }
  draw();
  return {
    show(receipt?: Receipt) {
      if (receipt) stock.map = texture(receipt);
      slip.visible = !!receipt;
      draw();
    },
    press(amount: number) {
      if (!key.length) return;
      const a = Math.max(0, Math.min(1, amount)) * .057;
      const out = keys.geometry.attributes.position;
      for (const i of key) {
        const y = pos.getY(i) - .771, z = pos.getZ(i) - .824;
        out.setY(i, .771 + y * Math.cos(a) - z * Math.sin(a));
        out.setZ(i, .824 + z * Math.cos(a) + y * Math.sin(a));
      }
      out.needsUpdate = true;
      draw();
    },
    dispose() {
      if (key.length) { keys.geometry.dispose(); keys.geometry = original; }
      stand.removeFromParent();
      for (const item of [page, score, stock, ...textures.values()]) item.dispose();
      draw();
    },
  };
}

export function receiptsDemo(ctx: DemoContext): Demo {
  const { body, status, signal } = ctx;
  if (signal.aborted) return { dispose() {} };
  const piano = mountPiano(ctx);
  const panel = el('div', 'demo-receipts');
  const path = el('p', 'receipt-path', 'John’s phone · Family Hub → Paperless-ngx');
  const row = el('div', 'receipt-query');
  const input = el('input');
  input.type = 'search';
  input.placeholder = 'Search receipts';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('aria-label', 'Search sample receipts');
  const example = el('button', '', 'Try “tuning”');
  const bench = el('button', '', 'Bench');
  bench.setAttribute('aria-label', 'Search for bench');
  const clear = el('button', '', 'Clear');
  example.type = bench.type = clear.type = 'button';
  const results = el('div');
  const hint = el('p', '', 'Who last tuned Jean’s piano?');
  const options = el('div', 'receipt-options');
  options.append(bench, clear);
  row.append(input, example);
  panel.append(path, hint, row, results, options);
  body.append(panel);

  function search() {
    const terms = input.value.trim().toLowerCase().split(/\s+/);
    const matches = terms[0] ? receipts.filter(receipt => {
      const text = Object.values(receipt).join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    }) : [];
    results.replaceChildren();
    piano?.show(matches[0]);
    if (!terms[0]) { hint.textContent = 'Who last tuned Jean’s piano?'; status(''); return; }
    for (const receipt of matches) {
      const result = el('details');
      const title = el('summary');
      title.append(el('strong', '', receipt.title), el('span', 'receipt-firm', receipt.firm), el('time', '', receipt.date));
      result.append(title, el('p', '', receipt.firm + ' · ' + receipt.detail + ' · Paid ' + receipt.total));
      result.ontoggle = () => {
        if (!result.isConnected) return;
        if (result.open) {
          for (const other of results.querySelectorAll('details')) if (other !== result) other.open = false;
          piano?.show(receipt);
          status(receipt.title + ', ' + receipt.date + '. ' + receipt.firm + '.');
        } else if (!results.querySelector('details[open]')) piano?.show(matches[0]);
      };
      results.append(result);
    }
    const n = matches.length;
    hint.textContent = n ? n + (n === 1 ? ' sample receipt' : ' sample receipts') + ' · Latest first' : 'No matches. Try “tuning” or “bench”.';
    status(hint.textContent + (n ? '. Three tuner invoices are together on the family Core.' : ''));
  }
  input.oninput = search;
  example.onclick = () => { input.value = 'tuning'; search(); };
  bench.onclick = () => { input.value = 'bench'; search(); };
  clear.onclick = () => { input.value = ''; search(); input.focus(); };
  let time = 0;
  function dispose() {
    if (!panel.parentNode) return;
    signal.removeEventListener('abort', dispose);
    input.value = '';
    piano?.dispose();
    panel.remove();
  }
  signal.addEventListener('abort', dispose, { once: true });
  return {
    dispose,
    tick(dt) {
      if (ctx.reduced || time >= 1) return;
      time += dt;
      const t = time < .5 ? time : time - .5;
      piano?.press(t < .32 ? Math.sin(Math.PI * t / .32) : 0);
    },
  };
}
