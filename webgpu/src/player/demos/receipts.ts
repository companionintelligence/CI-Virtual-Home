import { Group, PlaneGeometry } from 'three/webgpu';
import { facing, headingOf } from '../../navigation/pose';
import type { Vec3 } from '../../scene/geometry/MeshBuilder';
import { button, fill, h } from '../../ui/dom';
import { frame, type DemoMaker } from './demo';
import { Props } from './props';

export interface Receipt { date: string; title: string; firm: string; detail: string; total: string }
/** Made up, and kept nowhere but here. */
export const RECEIPTS: readonly Receipt[] = [
  { date: '18 Oct 2026', title: 'Piano tuning', firm: 'Brightwater Piano Service', detail: 'Grand piano · Annual service', total: '$185' }, { date: '12 Sep 2025', title: 'Piano tuning', firm: 'Wrenfield Piano Care', detail: 'Grand piano · Pitch correction', total: '$210' },
  { date: '21 May 2025', title: 'Bench repair', firm: 'Wrenfield Piano Care', detail: 'Piano bench · Hinge replacement', total: '$65' }, { date: '03 Apr 2024', title: 'Piano tuning', firm: 'Wrenfield Piano Care', detail: 'Grand piano · Annual service', total: '$170' },
];
/** Receipts that hold every word of a search, latest first; none for an empty one. */
export function search(words: string): readonly Receipt[] {
  const terms = words.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return terms.length === 0 ? [] : RECEIPTS.filter((r) => { const text = Object.values(r).join(' ').toLowerCase(); return terms.every((t) => text.includes(t)); });
}

/** A paper receipt as it was filed. */
function slip({ date, title, firm, detail, total }: Receipt): HTMLCanvasElement {
  const canvas = h('canvas', { width: 768, height: 1024 }), c = canvas.getContext('2d')!, write = (text: string, y: number, size: number, weight = 500): void => { c.fillStyle = '#2a2931'; c.font = `${weight} ${size}px Manrope, 'Manrope Fallback', sans-serif`; c.fillText(text, 48, y, 672); };
  c.fillStyle = '#fffbee'; c.fillRect(0, 0, 768, 1024);
  write('SAMPLE RECEIPT', 118, 54, 700); c.fillRect(48, 176, 672, 5);
  write(title, 306, 64); write(date, 476, 96, 700);
  c.strokeStyle = '#b34832'; c.lineWidth = 9; c.beginPath(); c.ellipse(368, 446, 340, 96, -0.06, 0, 2 * Math.PI); c.stroke();
  write(firm, 610, 44); write(detail.split(' · ')[1]!, 690, 44); c.fillRect(48, 830, 672, 4); write(`Paid ${total}`, 936, 58, 700);
  return canvas;
}

export const make: DemoMaker = (context) => {
  const { session, stop, look } = context, { place } = stop, props = new Props(session, place.zone), piano = session.home!.plan.items.find((i) => i.type === 'grand-piano' && i.zone === place.zone), papers = new Map<Receipt, ReturnType<Props['plain']>>();
  let show: (receipt: Receipt | undefined) => void = () => {};
  if (piano && place.type === piano.type) {
    // On the music desk, beside the score.
    const desk = new Group(), turn = piano.turn * Math.PI / 180, [x, y, z] = piano.at;
    props.group.position.set(x, y, z);
    props.group.rotation.y = turn;
    desk.position.set(0, 0.89, 0.4);
    desk.rotation.x = -20 * Math.PI / 180;
    props.group.add(desk);
    const sheet = props.add(new PlaneGeometry(0.17, 0.227), props.plain(0.9), '#ffffff', [0.245, 0.129, 0.007], desk);
    sheet.rotation.z = -0.05;
    sheet.visible = false;
    show = (receipt) => {
      if (receipt) { if (!papers.has(receipt)) papers.set(receipt, props.plain(0.9, { map: props.picture(slip(receipt)) })); sheet.material = papers.get(receipt)!; }
      sheet.visible = receipt !== undefined;
      session.wake();
    };
    const c = Math.cos(turn), s = Math.sin(turn), focus: Vec3 = [x + 0.1 * c + 0.36 * s, y + 1.02, z - 0.1 * s + 0.36 * c], front = headingOf(s, c), { space } = session.nav.site!;
    // From where the pianist sits, or over a shoulder.
    for (const [side, far] of [[0.35, 1.25], [-0.35, 1.25], [0.75, 1.2], [-0.75, 1.2], [0, 1.4], [0.35, 1.7], [-0.35, 1.7]] as const) {
      const d = facing(front + side), eye: Vec3 = [focus[0] + d[0] * far, y + 1.42, focus[2] + d[2] * far];
      if (space.blocked(eye[0], eye[2], eye[1], 0.2) || space.raycast(eye, [-d[0], 0, -d[2]], far - 0.4)) continue;
      look({ eye, focus, box: { min: [focus[0] - 0.42, focus[1] - 0.16, focus[2] - 0.42], max: [focus[0] + 0.42, focus[1] + 0.18, focus[2] + 0.42] }, place, whole: false });
      break;
    }
  }

  const input = h('input', { type: 'search', class: 'field', placeholder: 'Search receipts', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search', 'aria-label': 'Search the sample receipts' }), hint = h('p', { class: 'demo-state', role: 'status' }), results = h('div', { class: 'results' });
  const example = (words: string, label = words): HTMLButtonElement => button({ label, text: true, press: () => { input.value = words; find(); } });
  const card = frame(context, 'Sample receipts', h('div', { class: 'demo-line' }, input), h('div', { class: 'demo-line wrap' }, example('tuning', 'Search for “tuning”'), example('bench', '“bench”')), hint, results);
  const find = (): void => {
    const matches = search(input.value), n = matches.length;
    fill(results, ...matches.map((r) => {
      const item = h('details', { class: 'receipt' }, h('summary', null, h('span', null, h('b', null, r.title), h('span', null, r.firm)), h('time', null, r.date)), h('p', null, `${r.detail} · Paid ${r.total}`));
      item.addEventListener('toggle', () => {
        if (!item.isConnected) return;
        if (item.open) { for (const other of results.querySelectorAll('details')) if (other !== item) other.open = false; show(r); } else if (!results.querySelector('details[open]')) show(matches[0]);
      });
      return item;
    }));
    show(matches[0]);
    hint.textContent = !input.value.trim() ? 'Nothing you type here leaves this page.' : n > 0 ? `${n} sample ${n === 1 ? 'receipt' : 'receipts'}, latest first` : 'No matches. Try “tuning” or “bench”.';
    if (matches.some((r) => r === RECEIPTS[0])) card.done(); else card.undone();
  };
  input.addEventListener('input', find);
  find();
  return { element: card.element, dispose: () => { input.value = ''; props.dispose(); } };
};
