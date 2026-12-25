import { BoxGeometry, PlaneGeometry } from 'three/webgpu';
import { facing, headingOf } from '../../navigation/pose';
import type { Vec3 } from '../../scene/geometry/MeshBuilder';
import { seeded } from '../../scene/noise';
import { button, h } from '../../ui/dom';
import { frame, type DemoContext, type DemoMaker } from './demo';
import { Props } from './props';

export const PAPERS = [{ name: 'Ivory', base: '#fff2cd', detail: 'smooth, warm white paper' }, { name: 'Kraft', base: '#dc995c', detail: 'brown paper with flecks of fiber' }, { name: 'Linen', base: '#a9deda', detail: 'cool blue paper with a woven grain' }] as const;
export type Paper = (typeof PAPERS)[number];
/** The one Ximena chose. */
export const HERS: Paper = PAPERS[2];
export const verdict = (selected: Paper, pinned: Paper | null): string => (!pinned ? `${selected.name}: ${selected.detail}.` : pinned === HERS ? 'You both picked Linen.' : `You picked ${pinned.name}. Ximena picked Linen.`);

const W = 768, H = 512, RED = '#ff4725', BLUE = '#1553cd', INK = '#101d3a';
/** The same three inks on another paper, so that only the paper differs. */
function proof(paper: Paper): HTMLCanvasElement {
  const canvas = h('canvas', { width: W * 2, height: H * 2 }), c = canvas.getContext('2d')!, fill = (color: string, path: Path2D): void => { c.fillStyle = color; c.fill(path); };
  c.scale(2, 2);
  c.fillStyle = paper.base; c.fillRect(0, 0, W, H);
  c.save(); c.beginPath(); c.rect(28, 28, 712, 366); c.clip();
  const sun = new Path2D(); sun.arc(527, 184, 152, 0, Math.PI * 2); fill(RED, sun);
  fill(BLUE, new Path2D('M28 263 196 180 335 250 439 199 585 267 740 174V394H28Z'));
  fill(INK, new Path2D('M28 296V160L144 94V160L260 94V160L376 94V296ZM53 34h29v138h-29zM93 64h20v90h-20z'));
  c.fillStyle = paper.base;
  for (let x = 57; x < 376; x += 58) { c.beginPath(); c.arc(x, 209, 17, Math.PI, 2 * Math.PI); c.lineTo(x + 17, 282); c.lineTo(x - 17, 282); c.fill(); }
  c.fillRect(28, 296, 712, 98);
  for (let i = 0; i < 7; i++) { const y = 306 + i * 14, shift = i % 2 ? 29 : -9; c.fillStyle = BLUE; c.fillRect(28, y, 712, 10 - i); c.fillStyle = RED; c.fillRect(410 + shift + i * 9, y, 221 - i * 21, 11 - i); c.fillStyle = INK; c.fillRect(28, y, 340 - i * 40 + shift, 11 - i); }
  c.restore();
  c.fillStyle = INK; c.font = "800 78px Manrope, 'Manrope Fallback', sans-serif"; c.fillText('OPEN STUDIOS', 26, 480, 522);
  c.font = "700 23px Manrope, 'Manrope Fallback', sans-serif"; c.fillText('6 HOIST YARD', 568, 477, 172);
  [RED, BLUE, INK].forEach((color, i) => { c.fillStyle = color; c.fillRect(568 + i * 59, 422, 54, 20); });
  // Grain, fibers and weave, from a small tile.
  const tile = h('canvas', { width: 128, height: 128 }), t = tile.getContext('2d')!, random = seeded(619), grain = t.createImageData(128, 128);
  for (let i = 0; i < grain.data.length; i += 4) { grain.data.fill(random() > 0.5 ? 255 : 0, i, i + 3); grain.data[i + 3] = random() * (paper.name === 'Ivory' ? 20 : 38); }
  t.putImageData(grain, 0, 0);
  if (paper.name === 'Kraft') for (let i = 0; i < 240; i++) { const x = random() * 128, y = random() * 128; t.strokeStyle = random() < 0.6 ? '#48220d80' : '#ffe7af99'; t.beginPath(); t.moveTo(x, y); t.lineTo(x + random() * 8 - 4, y + random() * 8 - 4); t.stroke(); }
  if (paper.name === 'Linen') for (let i = 0; i < 128; i += 4) { t.fillStyle = '#12385042'; t.fillRect(i, 0, 1, 128); t.fillStyle = '#ffffff52'; t.fillRect(0, i, 128, 1); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = c.createPattern(tile, 'repeat')!; c.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

const PRINT = { width: 1.2, height: 0.8, middle: 1.16 };
/** A clear piece of floor in front of the camera, a few steps away. */
function spotFor({ session, stop: { eye, focus } }: DemoContext): { at: Vec3; yaw: number } {
  const { space } = session.nav.site!, floor = space.floorBelow(eye[0], eye[2], eye[1]) ?? 0, ahead = headingOf(focus[0] - eye[0], focus[2] - eye[2]);
  let best: Vec3 | null = null, least = Infinity;
  for (let far = 1.9; far < 4.2; far += 0.15) for (let turn = -0.6; turn <= 0.6; turn += 0.1) {
    const d = facing(ahead + turn), at: Vec3 = [eye[0] + d[0] * far, floor, eye[2] + d[2] * far], cost = Math.abs(far - 2.3) + Math.abs(turn) * 1.4;
    if (cost < least && !space.blocked(at[0], at[2], floor, 0.62) && !space.raycast([eye[0], floor + PRINT.middle, eye[2]], d, far)) { best = at; least = cost; }
  }
  const at = best ?? [focus[0], floor, focus[2]] as const;
  return { at, yaw: Math.atan2(eye[0] - at[0], eye[2] - at[2]) };
}

export const make: DemoMaker = (context) => {
  const { session, stop, look } = context, props = new Props(session, stop.place.zone), { at, yaw } = spotFor(context), { group } = props, { width, height, middle } = PRINT;
  group.position.set(...at);
  group.rotation.y = yaw + 0.16;
  const wood = props.finish('oak'), bar = (w: number, t: number, d: number, x: number, y: number, z: number, tilt: [number, number] = [0, 0]): void => { props.add(new BoxGeometry(w, t, d), wood, '#b98a55', [x, y, z]).rotation.set(tilt[0], 0, tilt[1]); };
  for (const side of [-1, 1]) bar(0.045, 1.72, 0.03, side * 0.26, 0.85, -0.07, [-0.1, side * 0.13]);
  bar(0.045, 1.66, 0.03, 0, 0.8, -0.34, [0.3, 0]);
  bar(0.86, 0.035, 0.09, 0, middle - height / 2 - 0.045, 0.005); bar(0.18, 0.045, 0.06, 0, middle + height / 2 + 0.035, -0.045); bar(0.5, 0.03, 0.025, 0, 0.34, -0.03);
  props.add(new BoxGeometry(width + 0.03, height + 0.03, 0.02), props.plain(0.8), '#efe9dc', [0, middle, -0.028]).rotation.x = -0.1;
  const maps = new Map(PAPERS.map((paper) => [paper, props.picture(proof(paper))])), sheet = props.plain(0.86, { map: maps.get(PAPERS[0])! });
  props.add(new PlaneGeometry(width, height), sheet, '#ffffff', [0, middle, -0.0155]).rotation.x = -0.1;
  props.moved();
  const center: Vec3 = [at[0], at[1] + middle, at[2]], half: Vec3 = [Math.abs(Math.cos(yaw)) * width / 2 + 0.05, height / 2 + 0.1, Math.abs(Math.sin(yaw)) * width / 2 + 0.05];
  look({ eye: [stop.eye[0], at[1] + 1.45, stop.eye[2]], focus: center, box: { min: [center[0] - half[0], center[1] - half[1], center[2] - half[2]], max: [center[0] + half[0], center[1] + half[1], center[2] + half[2]] }, place: stop.place, whole: false });

  let selected: Paper = PAPERS[0], pinned: Paper | null = null;
  const says = h('p', { class: 'demo-state', role: 'status' }), pin = button({ label: 'Pin', text: true, class: 'btn', press: () => { pinned = pinned === selected ? null : selected; tell(); } }), compare = button({ label: 'Ximena’s pick', text: true, press: () => { choose(selected === HERS && pinned && pinned !== HERS ? pinned : HERS); } });
  const samples = PAPERS.map((paper) => {
    const swatch = h('canvas', { width: 184, height: 92, 'aria-hidden': 'true' });
    swatch.getContext('2d')!.drawImage(maps.get(paper)!.image as HTMLCanvasElement, 612, 118, 368, 184, 0, 0, 184, 92);
    return h('button', { type: 'button', class: 'sample', 'aria-pressed': paper === selected, on: { click: () => choose(paper) } }, swatch, h('span', null, paper.name));
  });
  const card = frame(context, 'Illustrated paper samples', h('div', { class: 'samples', role: 'group', 'aria-label': 'Paper for the poster' }, ...samples), says, h('div', { class: 'demo-line wrap' }, pin, compare));
  const tell = (): void => {
    says.textContent = verdict(selected, pinned);
    pin.firstElementChild!.textContent = pinned === selected ? `Unpin ${selected.name}` : `Pin ${selected.name}`;
    compare.firstElementChild!.textContent = selected === HERS && pinned && pinned !== HERS ? 'My pick' : 'Ximena’s pick';
    if (pinned) card.done(verdict(selected, pinned)); else card.undone();
    says.hidden = pinned !== null;
  };
  const choose = (paper: Paper): void => {
    selected = paper;
    samples.forEach((b, i) => b.setAttribute('aria-pressed', String(PAPERS[i] === paper)));
    sheet.map = maps.get(paper)!;
    session.wake();
    tell();
  };
  tell();
  return { element: card.element, dispose: () => props.dispose() };
};
