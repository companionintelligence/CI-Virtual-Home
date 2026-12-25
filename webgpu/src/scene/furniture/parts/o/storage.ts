import type { Brush, Surface, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { BLACK, EASED, IRON, LOOSE, PAPER, STEEL, TAU, bar, board, carton, front, painted, pick, sheets, timber, vary } from './common';
import { farBowl, glaze, jar, mug } from '../b/tableware';
import { archiveBox } from './devices';

/** A plan chest: wide shallow drawers for drawings and prints, each with two cup pulls and a label. */
function flatFile(p: Piece): void {
  const { b, w, h, d, item } = p, skin = p.paint(timber(p, { finish: 'oak', color: '#b98f62' })), z = d / 2 - 0.018, n = typeof item.drawers === 'number' ? item.drawers : Math.max(3, Math.round((h - 0.1) / 0.082)), step = (h - 0.1) / n;
  b.box(p.paint(IRON), [-w / 2 + 0.03, 0, -d / 2 + 0.03], [w / 2 - 0.03, 0.065, z - 0.03], { skip: ['T', 'B'] });
  b.box(skin, [-w / 2, 0.06, -d / 2], [w / 2, h - 0.026, z], EASED);
  board(b, p.paint(typeof item.top === 'string' ? painted(item.top) : timber(p, { finish: 'oak', color: '#b98f62' })), [0, 0.004], w + 0.024, d + 0.016, 0.006, h - 0.026, h, { corners: 2 });
  for (let i = 0; i < n; i++) {
    const y = 0.068 + i * step;
    front(p, skin, -w / 2 + 0.022, y, w / 2 - 0.022, y + step - 0.003, z, null, STEEL, { gap: 0.002 });
    for (const s of [-1, 1]) b.place([s * w * 0.28, y + step * 0.46, z + 0.018], 0, () => { b.grid(p.paint(STEEL), 6, 2, (u, v) => { const a = Math.PI * u, t = Math.PI / 2 * (1 - v), k = Math.pow(Math.sin(a), 0.6); return [-Math.cos(a) * 0.044, -0.01 + 0.026 * Math.cos(t) * k, 0.001 + 0.018 * Math.sin(t) * k]; }); });
    b.quad(p.paint(PAPER), [-0.045, y + step * 0.32, z + 0.0186], [0.09, 0, 0], [0, 0.022, 0], { bake: false });
  }
}

/** Fills one shelf, `w` wide, `h` clear and `d` deep, from its left end. */
type Load = 'boxes' | 'bins' | 'paper' | 'parts' | 'tins' | 'files' | 'jars' | 'mixed';
function stock(p: Piece, kind: Load, w: number, h: number, d: number): void {
  const { b, random, palette } = p, put = (x: number, build: () => void, turn = 2): void => b.place([x, 0, vary(random, 0, 0.01)], vary(random, 0, turn), build);
  for (let x = -w / 2 + 0.02; x < w / 2 - 0.06;) {
    const what = kind === 'mixed' ? pick(random, ['boxes', 'paper', 'tins', 'jars', 'boxes'] as const) : kind;
    if (random() < 0.08) { x += 0.12; continue; }
    if (what === 'boxes') { const bw = 0.24 + random() * 0.12, bh = Math.min(h - 0.03, 0.16 + random() * 0.16); if (x + bw > w / 2) break; put(x + bw / 2, () => (random() < 0.5 ? carton(p, bw, bh, d * 0.85) : archiveBox(p, bw, bh, d * 0.85, pick(random, ['#d9d6cc', '#8b9aa1', '#c7a57c'])))); x += bw + 0.02; }
    else if (what === 'bins') { const bw = 0.2, bh = Math.min(h - 0.04, 0.16); if (x + bw > w / 2) break; put(x + bw / 2, () => crate(p, bw, bh, d * 0.86, pick(random, ['#c8452f', '#27507a', '#e0a92f', '#5b6166']))); x += bw + 0.012; }
    else if (what === 'parts') { const bw = 0.11, bh = 0.1; if (x + bw > w / 2) break; put(x + bw / 2, () => crate(p, bw, bh, d * 0.8, pick(random, ['#27507a', '#27507a', '#e0a92f', '#c8452f'])), 0.5); x += bw + 0.005; }
    else if (what === 'paper') { const bw = 0.32; if (x + bw > w / 2) break; put(x + bw / 2, () => { let y = 0; const n = 2 + Math.floor(random() * 4); for (let i = 0; i < n && y < h - 0.08; i++) { const t = 0.045 + random() * 0.02; b.place([vary(random, 0, 0.006), y, 0], vary(random, 0, 1.5), () => b.box(p.paint({ finish: 'paper', color: pick(random, ['#efece2', '#efece2', '#d6c6a4', '#c9d3d6', palette.accent]) }), [-0.15, 0, -d * 0.42], [0.15, t, d * 0.42], { bevel: 0.0025, bake: false })); y += t; } }); x += bw + 0.03; }
    else if (what === 'tins') { const r = 0.055 + random() * 0.03, th = Math.min(h - 0.04, r * 2.1); if (x + r * 2 > w / 2) break; put(x + r, () => { b.lathe(p.paint(STEEL), [0, 0, 0], [[0, 0], [r, 0], [r, 0.006], [r - 0.002, 0.008], [r - 0.002, th - 0.008], [r, th - 0.006], [r, th], [r - 0.008, th], [r - 0.01, th - 0.006], [0, th - 0.006]], 16); b.lathe(p.paint({ finish: 'paper', color: pick(random, ['#c9583a', '#3f6b7a', '#e2b04a', '#e7e2d6', '#6c7a55']) }), [0, 0, 0], [[r - 0.001, 0.02], [r - 0.001, th - 0.02]], 16); }, 180); x += r * 2 + 0.012; }
    else if (what === 'files') { const t = 0.05 + random() * 0.02, fh = Math.min(h - 0.03, 0.31); if (x + t > w / 2) break; const color = pick(random, ['#2f3d46', '#7b2f2a', '#c9b48a', '#50654f', '#d8d2c4', palette.accent]); put(x + t / 2, () => { b.box(p.paint({ finish: 'linen', color }), [-t / 2, 0, -0.13], [t / 2, fh, 0.14], { bevel: 0.002, bake: false }); b.quad(p.paint(PAPER), [-t * 0.32, fh * 0.55, 0.1408], [t * 0.64, 0, 0], [0, fh * 0.25, 0], { bake: false }); }, 0.4); x += t + 0.003; }
    else { const r = 0.04 + random() * 0.015, jh = Math.min(h - 0.05, 0.13 + random() * 0.06); if (x + r * 2 > w / 2) break; put(x + r, () => { b.lathe(p.paint({ finish: 'gloss', color: pick(random, ['#8a5a33', '#d8c9a6', '#5c7156', '#b9b2a4']) }), [0, 0, 0], [[0, 0], [r, 0], [r, jh * 0.8], [r * 0.78, jh * 0.9], [r * 0.78, jh * 0.92]], 14); b.lathe(p.paint(STEEL), [0, jh * 0.9, 0], [[r * 0.82, 0], [r * 0.82, jh * 0.1], [0, jh * 0.1]], 14); }, 180); x += r * 2 + 0.015; }
  }
}
/** An open plastic crate with a rolled rim and a finger slot. */
export function crate(p: Piece, w: number, h: number, d: number, color: string, full = true): void {
  const { b } = p, skin = p.paint({ finish: 'plastic', color }), t = 0.004;
  for (const [x0, x1, z0, z1] of [[-w / 2, w / 2, d / 2 - t, d / 2], [-w / 2, w / 2, -d / 2, -d / 2 + t], [-w / 2, -w / 2 + t, -d / 2, d / 2], [w / 2 - t, w / 2, -d / 2, d / 2]] as const) b.box(skin, [x0, 0, z0], [x1, z0 > 0 ? h * 0.78 : h, z1], LOOSE);
  b.box(skin, [-w / 2, 0, -d / 2], [w / 2, t, d / 2], LOOSE); b.box(skin, [-w / 2 - 0.005, h * 0.78 - 0.01, d / 2 - 0.002], [w / 2 + 0.005, h * 0.78, d / 2 + 0.006], { ...LOOSE, bevel: 0.002 });
  b.quad(p.paint(PAPER), [-w * 0.25, h * 0.3, d / 2 + 0.0012], [w * 0.5, 0, 0], [0, h * 0.2, 0], { bake: false });
  if (full) b.grid(p.paint({ finish: 'gravel', color: pick(p.random, ['#8b8e90', '#a58b52', '#3f4346', '#b9b2a4']) }), 5, 5, (u, v) => [-w / 2 + t + (w - 2 * t) * u, h * 0.5 + 0.02 * Math.sin(u * 7 + v * 5), d / 2 - t - (d - 2 * t) * v]);
}

/** Bolted steel shelving with something on every shelf: `load` names what, or one kind per shelf from the bottom. */
function steelShelving(p: Piece): void {
  const { b, w, h, d, item, random } = p, metal = p.paint(item.color ? painted(item.color) : { finish: 'paint', color: '#6f7a7c' }), n = Math.max(2, typeof item.shelves === 'number' ? item.shelves : Math.round(h / 0.46)), loads = (Array.isArray(item.load) ? item.load : [item.load ?? 'mixed']) as Load[], decking = p.paint(item.deck === 'ply' ? { finish: 'plywood', color: '#d8c6a6' } : item.color ? painted(item.color) : { finish: 'paint', color: '#7d888a' });
  for (const e of [-1, 1]) for (const f of [-1, 1]) {
    const x = e * w / 2, z = f * d / 2;
    b.box(metal, [Math.min(x, x - e * 0.036), 0.008, Math.min(z, z - f * 0.002)], [Math.max(x, x - e * 0.036), h, Math.max(z, z - f * 0.002)], LOOSE); b.box(metal, [Math.min(x, x - e * 0.002), 0.008, Math.min(z, z - f * 0.036)], [Math.max(x, x - e * 0.002), h, Math.max(z, z - f * 0.036)], LOOSE);
    b.box(p.paint(BLACK), [x - e * 0.02 - 0.022, 0, z - f * 0.02 - 0.022], [x - e * 0.02 + 0.022, 0.01, z - f * 0.02 + 0.022], LOOSE);
    if (f > 0) for (let y = 0.08; y < h - 0.03; y += 0.075) b.quad(p.paint({ finish: 'plastic', color: '#2b2f31' }), [x - e * 0.018 - 0.004, y, z + 0.0012], [0.008, 0, 0], [0, 0.02, 0], { bake: false });
  }
  for (let i = 0; i < n; i++) {
    const y = 0.09 + i * (h - 0.11) / (n - 1), clear = i === n - 1 ? 0.34 : (h - 0.11) / (n - 1) - 0.04;
    b.box(decking, [-w / 2 + 0.003, y - 0.034, -d / 2 + 0.003], [w / 2 - 0.003, y, d / 2 - 0.003], { bevel: 0.0025 });
    if (i < n - 1 || random() < 0.8) b.place([0, y, 0], 0, () => stock(p, loads[i % loads.length]!, w - 0.1, clear, d - 0.05));
  }
  for (const s of [-1, 1]) bar(b, metal, [s * (w / 2 - 0.03), 0.15, -d / 2 + 0.004], [-s * (w / 2 - 0.03), h - 0.15, -d / 2 + 0.004], 0.003, 0.02);
}

/** A cantilever rack against a wall with boards and battens racked by length on its arms. */
function lumberRack(p: Piece): void {
  const { b, w, h, d, item, random } = p, metal = p.paint(item.color ? painted(item.color) : { finish: 'paint', color: '#b9532c' }), posts = Math.max(2, Math.round(w / 1.0) + 1), tiers = Math.max(2, Math.round((h - 0.3) / 0.55)), back = -d / 2 + 0.05;
  const woods: Surface[] = [{ finish: 'pine', color: '#d9b987' }, { finish: 'oak', color: '#b48a5a' }, { finish: 'walnut', color: '#6b4a30' }, { finish: 'pine', color: '#cfa977' }, { finish: 'cherry', color: '#a8623d' }];
  for (let i = 0; i < posts; i++) {
    const x = -w / 2 + 0.2 + i * (w - 0.4) / (posts - 1);
    b.box(metal, [x - 0.04, 0.006, back - 0.045], [x + 0.04, h, back + 0.045], { bevel: 0.004 }); b.box(metal, [x - 0.04, 0, back - 0.05], [x + 0.04, 0.07, d / 2 - 0.04], EASED);
    for (let t = 0; t < tiers; t++) { const y = 0.42 + t * (h - 0.55) / Math.max(1, tiers - 1); b.box(metal, [x - 0.022, y - 0.045, back + 0.04], [x + 0.022, y, d / 2 - 0.05], { ...LOOSE, bevel: 0.003 }); b.box(metal, [x - 0.022, y, d / 2 - 0.062], [x + 0.022, y + 0.04, d / 2 - 0.05], LOOSE); }
  }
  const pile = (y: number, room: number): void => {
    let z = back + 0.06; const wood = pick(random, woods);
    while (z < d / 2 - 0.09) {
      const bw = pick(random, [0.045, 0.07, 0.095, 0.14]), th = pick(random, [0.022, 0.034, 0.045]), layers = Math.min(Math.floor(room / th), 1 + Math.floor(random() * 4)), brush = p.paint(random() < 0.7 ? wood : pick(random, woods));
      if (z + bw > d / 2 - 0.065) break;
      for (let k = 0; k < layers; k++) { const l = w * (0.72 + random() * 0.3), at = vary(random, 0, w * 0.06); b.box(brush, [at - l / 2, y + k * (th + 0.001), z], [at + l / 2, y + k * (th + 0.001) + th, z + bw], { bevel: 0.0015, bake: false, occlude: false }); }
      z += bw + 0.008;
    }
    b.occluder([-w / 2 + 0.06, y, back + 0.08], [w / 2 - 0.06, y + 0.08, d / 2 - 0.08]);
  };
  pile(0.071, 0.24); for (let t = 0; t < tiers; t++) pile(0.421 + t * (h - 0.55) / Math.max(1, tiers - 1), 0.26);
}

/** A bin of rolled drawings and paper tubes. */
function tubeBin(p: Piece): void {
  const { b, w, h, d, random } = p, wire = p.paint(IRON), n = Math.round(w * d / 0.0085), tall = Math.min(0.5, h * 0.55);
  board(b, wire, [0, 0], w, d, 0.02, 0.012, 0.022, { corners: 2, bake: false });
  for (const y of [0.05, tall * 0.5, tall]) b.tube(wire, [[-w / 2, y, d / 2], [w / 2, y, d / 2], [w / 2, y, -d / 2], [-w / 2, y, -d / 2]], y === tall ? 0.006 : 0.003, { segments: 5, closed: true });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = -w / 2 + i * w / 3, z = -d / 2 + i * d / 3; b.tube(wire, [[x, 0.012, s * d / 2], [x, tall, s * d / 2]], 0.003, { segments: 4 }); if (i % 3 !== 0) b.tube(wire, [[s * w / 2, 0.012, z], [s * w / 2, tall, z]], 0.003, { segments: 4 }); }
  for (let i = 0; i < n; i++) {
    const r = 0.018 + random() * 0.02, long = h * (0.7 + random() * 0.32), x = vary(random, 0, w / 2 - 0.05), z = vary(random, 0, d / 2 - 0.05), a = random() * TAU, lean = 0.05, skin = p.paint(pick(random, [PAPER, PAPER, { finish: 'paper', color: '#c9a878' }, { finish: 'paper', color: '#9fb6c4' }] as Surface[]));
    const foot: Vec3 = [x * 0.7, 0.024, z * 0.7], head: Vec3 = [x + Math.cos(a) * lean, long, z + Math.sin(a) * lean];
    b.cylinder(skin, foot, head, r, { segments: 12, caps: false }); b.place(head, 0, () => { b.lathe(skin, [0, 0, 0], [[r, 0], [r * 0.72, 0.001], [r * 0.7, -0.05], [0, -0.06]], 12, 60); });
  }
}

/** A workshop bench: a thick beech top over banks of steel drawers, open in the middle, with a vise at its end. */
function drawerBench(p: Piece): void {
  const { b, w, h, d, item } = p, steel = p.paint(item.color ? painted(item.color) : painted(p.palette.accent)), wood = p.paint({ finish: 'oak', color: '#c39a66' }), dark = p.paint(IRON), z = d / 2 - 0.06, under = h - 0.045, bank = 0.62, banks = Math.max(1, Math.floor((w + 0.3) / 1.45));
  board(b, wood, [0, 0], w, d, 0.006, under, h, { ease: 0.004, corners: 2 });
  for (let i = 0; i < banks; i++) {
    const c = banks === 1 ? -w / 2 + 0.06 + bank / 2 : -w / 2 + 0.06 + bank / 2 + i * (w - 0.12 - bank) / (banks - 1);
    b.box(dark, [c - bank / 2 + 0.03, 0, -d / 2 + 0.08], [c + bank / 2 - 0.03, 0.08, z - 0.04], { skip: ['T', 'B'] }); b.box(steel, [c - bank / 2, 0.08, -d / 2 + 0.04], [c + bank / 2, under, z], { bevel: 0.004 });
    let y = 0.09; for (const share of [0.3, 0.24, 0.18, 0.15, 0.13]) { const to = y + (under - 0.1) * share; front(p, steel, c - bank / 2 + 0.014, y, c + bank / 2 - 0.014, to, z, 'edge', STEEL, { at: 0.88, long: 0.5, out: 0.014 }); y = to; }
  }
  const legs = banks === 1 ? [w / 2 - 0.08] : []; for (const x of legs) for (const s of [-1, 1]) b.box(dark, [x - 0.03, 0, s * (d / 2 - 0.09) - 0.03], [x + 0.03, under, s * (d / 2 - 0.09) + 0.03], EASED);
  bar(b, dark, [-w / 2 + 0.08, 0.3, -d / 2 + 0.06], [w / 2 - 0.08, 0.3, -d / 2 + 0.06], 0.03, 0.05);
  // The vise: two jaws, a screw and its sliding handle.
  if (item.vise !== false) b.place([w / 2 - 0.3, h, d / 2 - 0.12], 0, () => {
    const iron = p.paint({ finish: 'paint', color: '#3c5a6b' }); b.box(iron, [-0.07, 0, -0.1], [0.07, 0.05, 0.02], { bevel: 0.01 }); b.box(iron, [-0.075, 0.05, -0.07], [0.075, 0.13, -0.035], { bevel: 0.008 }); b.box(iron, [-0.075, 0.03, 0.045], [0.075, 0.13, 0.08], { bevel: 0.008 }); b.box(iron, [-0.035, 0.03, -0.03], [0.035, 0.075, 0.05], { bevel: 0.006 });
    for (const q of [-0.034, 0.038]) b.box(p.paint(STEEL), [-0.07, 0.1, q], [0.07, 0.129, q + 0.006], LOOSE); b.cylinder(p.paint(STEEL), [0, 0.055, 0.08], [0, 0.055, 0.16], 0.013, { segments: 10 }); b.cylinder(p.paint(STEEL), [-0.08, 0.03, 0.15], [0.08, 0.085, 0.15], 0.006, { segments: 8 });
  });
}

/** Tradesman's boxes, crates and cartons left in a corner. */
function cartonStack(p: Piece): void {
  const { b, w, h, d, random } = p; let y = 0;
  while (y < h - 0.12) { const n = y === 0 ? 2 : random() < 0.6 ? 2 : 1, bh = Math.min(h - y, 0.24 + random() * 0.14); for (let i = 0; i < n; i++) { const bw = w / 2 * (0.86 + random() * 0.1); b.place([n === 1 ? vary(random, 0, w * 0.12) : (i - 0.5) * w / 2, y, vary(random, 0, 0.02)], vary(random, 0, 5), () => carton(p, bw, bh, d * 0.9, pick(random, ['#b98c5e', '#c39a6c', '#a97c50']))); } y += bh; if (random() < 0.12) break; }
  b.occluder([-w * 0.3, 0, -d * 0.28], [w * 0.3, h * 0.55, d * 0.28]);
}

/** Reams, offcuts and proofs in low piles on a table; `w` by `d` is the area they cover. */
function paperPiles(p: Piece): void {
  const { b, w, d, random, palette } = p, colors = ['#efece2', '#e9dcc0', '#c8d6d8', '#e7b9a2', palette.accent, '#2f4a5a'], n = Math.max(2, Math.round(w / 0.36));
  for (let i = 0; i < n; i++) b.place([-w / 2 + (i + 0.5) * w / n, 0, vary(random, 0, d * 0.12)], vary(random, 0, 7), () => { const sw = 0.21 + random() * 0.09, sd = sw * 1.41, t = 0.012 + random() * 0.06; b.box(p.paint({ finish: 'paper', color: pick(random, colors) }), [-sw / 2, 0, -Math.min(sd, d * 0.9) / 2], [sw / 2, t, Math.min(sd, d * 0.9) / 2], { bevel: 0.001, bake: false }); b.place([0, t, 0], vary(random, 0, 5), () => sheets(p, sw * 0.98, Math.min(sd, d * 0.9) * 0.98, 2, { surface: { finish: 'paper', color: pick(random, colors) } })); });
}

/** Two boards on steel brackets for a small kitchen: crockery and dry goods on them, mugs on hooks under the lower one. */
function crockeryShelf(p: Piece): void {
  const { b, w, h, d, random } = p, back = -d / 2, wood = p.paint(timber(p, { finish: 'oak', color: '#b98f62' })), iron = p.paint(IRON), clays = ['#efece4', '#8fa3a0', '#c9875f', '#e3d6bd', '#4e5f68'].map((c) => p.paint(glaze(c))), clay = (i: number): Brush => clays[i % clays.length]!, tops = [0.15, 0.15 + (h - 0.15) * 0.56], reach = w / 2 - 0.05;
  for (const top of tops) {
    board(b, wood, [0, 0.004], w, d - 0.008, 0.006, top - 0.026, top, { corners: 2 });
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - 0.15);
      b.box(iron, [x - 0.014, top - 0.03, back + 0.002], [x + 0.014, top - 0.026, d / 2 - 0.025], LOOSE); b.box(iron, [x - 0.014, top - 0.125, back], [x + 0.014, top - 0.026, back + 0.004], LOOSE);
      bar(b, iron, [x, top - 0.115, back + 0.004], [x, top - 0.031, back + 0.1], 0.012, 0.004);
    }
  }
  /** Fills a board from its left end, leaving out what no longer fits. */
  const fill = (things: readonly (readonly [wide: number, set: (x: number) => void])[]): void => { let x = -reach; for (const [wide, set] of things) { if (x + wide > reach) continue; set(x + wide / 2); x += wide + 0.018 + random() * 0.02; } };
  const plates = (y: number, r: number, count: number, i: number) => (x: number): void => { const rim: [number, number][] = [[r * 0.56, 0], [r, 0.016]]; for (let k = 1; k < count; k++) rim.push([r * 0.97, 0.0145 + k * 0.007], [r, 0.016 + k * 0.007]); const top = 0.016 + (count - 1) * 0.007; b.lathe(clay(i), [x, y, 0.004], [...rim, [r * 0.96, top + 0.0015], [r * 0.64, top - 0.008], [0, top - 0.009]], 18, 40); };
  const bowls = (y: number, r: number, count: number, i: number) => (x: number): void => farBowl(b, clay(i), [x, y, vary(random, 0, 0.008)], r, r * 0.62, count);
  const jars = (y: number, tall: number, i: number) => (x: number): void => jar(b, p.paint({ finish: 'gloss', color: ['#a5764a', '#d9c49a', '#6d4a33', '#c2b59b'][i % 4]! }), p.paint(STEEL), [x, y, vary(random, 0, 0.01)], 0.044, tall, 13);
  const cups = (y: number, i: number) => (x: number): void => mug(b, clay(i), [x - 0.012, y, vary(random, 0.01, 0.015)], 0.039, 0.085, vary(random, 20, 50));
  const [low, high] = tops as [number, number];
  fill([[0.21, plates(low, 0.103, 7, 0)], [0.17, plates(low, 0.083, 6, 3)], [0.15, bowls(low, 0.075, 4, 1)], [0.13, bowls(low, 0.064, 3, 2)], [0.1, cups(low, 4)], [0.1, cups(low, 0)], [0.1, cups(low, 1)], [0.1, cups(low, 3)]]);
  fill([[0.09, jars(high, 0.17, 0)], [0.09, jars(high, 0.14, 1)], [0.09, jars(high, 0.17, 2)], [0.09, jars(high, 0.12, 3)], [0.15, bowls(high, 0.075, 2, 3)], [0.21, plates(high, 0.1, 3, 1)], [0.13, bowls(high, 0.062, 2, 0)], [0.09, jars(high, 0.15, 1)], [0.1, cups(high, 2)]]);
  // They hang by their handles from the lower board.
  const n = Math.max(2, Math.floor((w - 0.5) / 0.16));
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.16;
    b.tube(iron, [[x, low - 0.026, 0.02], [x, low - 0.04, 0.02], [x + 0.011, low - 0.048, 0.02], [x + 0.021, low - 0.04, 0.02]], 0.0019, { segments: 5, smooth: 2, caps: false });
    b.place([x + 0.014, low - 0.046, 0.02], vary(random, 90, 25), () => mug(b, clay(i * 2 + 1), [-0.053, -0.039, 0], 0.036, 0.078), { roll: vary(random, 90, 8) });
  }
}

export const storage: PieceSet = {
  'flat-file': { size: [1.25, 0.92, 0.86], build: flatFile },
  'steel-shelving': { size: [1.2, 2.0, 0.45], build: steelShelving },
  'lumber-rack': { size: [3.2, 2.5, 0.8], build: lumberRack },
  'tube-bin': { size: [0.42, 0.95, 0.42], build: tubeBin },
  'drawer-bench': { size: [2.4, 0.92, 0.72], build: drawerBench },
  'carton-stack': { size: [0.95, 0.95, 0.5], build: cartonStack },
  'paper-piles': { size: [1.2, 0.1, 0.5], mount: 'top', build: paperPiles },
  'crockery-shelf': { size: [1.1, 0.68, 0.24], mount: 'wall', mountY: 1.36, build: crockeryShelf },
};
