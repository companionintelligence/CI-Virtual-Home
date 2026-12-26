import type { Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { ALLOY, BLACK, EASED, IRON, LOOSE, PALE, PAPER, RUBBER, SLATE, STEEL, TAU, board, castors, display, front, pick, sheets, timber, vary, wallpaper } from './common';

const LAMP_GREEN: Surface = { finish: 'gloss', color: '#5bd98a' }, LAMP_AMBER: Surface = { finish: 'gloss', color: '#ffb648' };
const light = (p: Piece, [x, y, z]: Vec3, color: Surface = LAMP_GREEN, w = 0.006, h = 0.004): void => p.b.quad(p.paint(color, 'led'), [x - w / 2, y - h / 2, z], [w, 0, 0], [0, h, 0], { bake: false });

/** An open notebook computer: thin lid on a long hinge, inset keys, a wide touchpad. */
function laptop(p: Piece): void {
  const { b, w, item } = p, d = w * 0.69, shell: Surface = item.color ? { finish: 'aluminium', color: item.color } : ALLOY, metal = p.paint(shell), y = 0.0145, z0 = 0.035;
  board(b, metal, [0, z0], w, d, 0.012, 0.0025, y, { ease: 0.002, corners: 3, bake: false }); b.occluder([-w / 2, 0, z0 - d / 2], [w / 2, y, z0 + d / 2]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.cylinder(p.paint(RUBBER), [x * w * 0.42, 0, z0 + z * d * 0.38], [x * w * 0.42, 0.003, z0 + z * d * 0.38], 0.006, { segments: 6, bevel: 0 });
  const kw = w * 0.88, kd = d * 0.44, top = z0 - d / 2 + 0.024;
  b.quad(p.paint({ finish: 'plastic', color: '#101113' }), [-kw / 2, y + 0.0004, top + kd], [kw, 0, 0], [0, 0, -kd], { bake: false });
  const across = b.quality > 0.7 ? 14 : 7, rows = 5, cap = p.paint({ finish: 'plastic', color: '#2a2c2f' });
  for (let r = 0; r < rows; r++) for (let i = 0; i < across; i++) {
    if (r === rows - 1 && i > across * 0.28 && i < across * 0.64) { if (i - 1 <= across * 0.28) b.quad(cap, [-kw / 2 + kw * i / across + 0.0012, y + 0.0014, top + kd - 0.0012], [kw * Math.floor(across * 0.36) / across - 0.0024, 0, 0], [0, 0, -kd / rows + 0.0024], { bake: false }); continue; }
    b.quad(cap, [-kw / 2 + kw * i / across + 0.0012, y + 0.0014, top + kd * (r + 1) / rows - 0.0012], [kw / across - 0.0024, 0, 0], [0, 0, -kd / rows + 0.0024], { bake: false });
  }
  const pad = p.paint(item.color ? { finish: 'gloss', color: item.color } : { finish: 'gloss', color: '#b9bdc0' });
  b.quad(pad, [-w * 0.2, y + 0.0006, z0 + d / 2 - 0.01], [w * 0.4, 0, 0], [0, 0, -d * 0.33], { bake: false });
  b.cylinder(p.paint(BLACK), [-w * 0.4, y, z0 - d / 2 + 0.006], [w * 0.4, y, z0 - d / 2 + 0.006], 0.005, { segments: 6, bevel: 0 });
  b.place([0, y, z0 - d / 2 + 0.004], 0, () => {
    b.place([0, d / 2, 0], 0, () => { b.place([0, 0, 0], 0, () => board(b, metal, [0, 0], w, d - 0.004, 0.012, -0.0055, 0, { ease: 0.0015, corners: 3, bake: false }), { pitch: 90 }); b.quad(p.paint({ finish: 'gloss', color: '#0a0b0d' }), [-w / 2 + 0.004, -d / 2 + 0.008, 0.0008], [w - 0.008, 0, 0], [0, d - 0.014, 0], { bake: false }); wallpaper(p, w - 0.022, d - 0.036, 0.0022, 0.002); });
  }, { pitch: -17 });
}

/** Two flat displays on one clamped post, toed in toward the chair. */
function dualArm(p: Piece): void {
  const { b, item, h, w } = p, metal = p.paint(item.color ? { finish: 'aluminium', color: item.color } : ALLOY), sw = w / 2 - 0.005, sh = Math.min(sw * 0.59, h - 0.13), eye = h - sh / 2, back = -0.085;
  board(b, metal, [0, back], 0.11, 0.09, 0.018, 0, 0.014, { bake: false, corners: 3 }); b.box(metal, [-0.03, -0.055, back - 0.05], [0.03, 0.004, back - 0.035], LOOSE); b.box(metal, [-0.03, -0.06, back - 0.05], [0.03, -0.052, back + 0.02], LOOSE);
  b.cylinder(metal, [0, 0.012, back], [0, eye + 0.05, back], 0.0165, { segments: 12 }); b.cylinder(p.paint(BLACK), [0, eye - 0.03, back], [0, eye + 0.03, back], 0.024, { segments: 12 });
  for (const s of [-1, 1]) {
    b.tube(metal, [[0, eye, back], [s * 0.11, eye, back - 0.03], [s * 0.235, eye, back + 0.055]], 0.013, { segments: 8 });
    b.cylinder(p.paint(BLACK), [s * 0.11, eye - 0.022, back - 0.03], [s * 0.11, eye + 0.022, back - 0.03], 0.02, { segments: 10 });
    b.place([s * (sw / 2 + 0.002) * 0.985, eye, 0.03], -s * 11, () => { display(p, sw, sh, { shell: BLACK, thick: 0.03 }); b.box(p.paint(BLACK), [-0.05, -0.05, -0.04], [0.05, 0.05, -0.028], { ...LOOSE, bevel: 0.004 }); });
    b.tube(p.paint(BLACK), [[s * 0.2, eye - 0.07, 0.0], [s * 0.1, eye - 0.13, back - 0.01], [s * 0.02, 0.1, back - 0.022], [s * 0.016, 0.004, back - 0.05]], 0.003, { segments: 5, smooth: 3 });
  }
  b.occluder([-w / 2, eye - sh / 2, -0.01], [w / 2, eye + sh / 2, 0.04]);
}

/** A desktop inkjet: paper standing in the rear feed, a printed sheet on the tray, a small panel on its shoulder. */
function printer(p: Piece): void {
  const { b, w, d } = p, shell = p.paint(p.own('plastic', '#dad9d4')), dark = p.paint(BLACK), half = w / 2, back = -d / 2 + 0.05, face = d / 2 - 0.15, top = 0.165;
  board(b, dark, [0, (back + face) / 2], w - 0.02, face - back - 0.01, 0.02, 0.004, 0.03, { bake: false, corners: 3 });
  board(b, shell, [0, (back + face) / 2], w, face - back, 0.028, 0.028, top, { ease: 0.007, corners: 4 }); b.occluder([-half, 0, back], [half, top, face]);
  board(b, dark, [-0.022, (back + face) / 2 - 0.02], w - 0.09, face - back - 0.1, 0.012, top - 0.001, top + 0.006, { ease: 0.002, corners: 3, bake: false }); board(b, shell, [-0.022, (back + face) / 2 - 0.02], w - 0.1, face - back - 0.11, 0.01, top + 0.005, top + 0.02, { ease: 0.004, corners: 3, bake: false });
  b.box(dark, [-half + 0.035, 0.045, face - 0.012], [half - 0.075, 0.098, face + 0.0015], { ...LOOSE, bevel: 0.002 });
  b.place([-0.02, 0.04, face - 0.004], 0, () => { board(b, shell, [0, 0.082], w - 0.15, 0.164, 0.012, 0, 0.007, { ease: 0.002, corners: 3, bake: false }); b.box(shell, [-(w - 0.15) / 2, 0.006, 0.156], [(w - 0.15) / 2, 0.018, 0.163], { ...LOOSE, bevel: 0.003 }); b.place([0.004, 0.0085, 0.08], 4, () => sheets(p, 0.21, 0.15, 2, { skew: 3 })); }, { pitch: 5 });
  b.place([0, top - 0.006, back + 0.036], 0, () => { b.box(dark, [-0.13, 0, -0.012], [0.13, 0.15, -0.004], { ...LOOSE, bevel: 0.003 }); b.box(p.paint(PAPER), [-0.105, 0.012, -0.003], [0.105, 0.152, 0.004], { ...LOOSE }); for (const s of [-1, 1]) b.box(dark, [s * 0.112 - 0.006, 0, -0.004], [s * 0.112 + 0.006, 0.06, 0.012], { ...LOOSE, bevel: 0.002 }); }, { pitch: -14 });
  b.place([half - 0.062, top + 0.002, face - 0.05], 0, () => { board(b, dark, [0, 0], 0.09, 0.07, 0.008, -0.004, 0.004, { bake: false, corners: 3 }); b.quad(p.paint({ finish: 'gloss', color: '#4d7f99' }, 'screen'), [-0.034, 0.0048, 0.012], [0.05, 0, 0], [0, 0, -0.036], { bake: false }); b.lathe(shell, [0.034, 0.004, 0.018], [[0.008, 0], [0.0075, 0.0025], [0, 0.003]], 10); });
  light(p, [half - 0.03, 0.12, face + 0.002], LAMP_GREEN, 0.012, 0.004);
}

/** Phones and a tablet propped on little stands, each with its lead, as on a test bench. */
function deviceStands(p: Piece): void {
  const { b, w, random } = p, n = Math.max(2, Math.round(w / 0.19)), metal = p.paint(ALLOY), views = Math.floor(random() * 4);
  for (let i = 0; i < n; i++) {
    const tablet = i === Math.floor(n / 2), pw = tablet ? 0.17 : 0.074, ph = tablet ? 0.24 : 0.155, x = -w / 2 + (i + 0.5) * w / n;
    b.place([x, 0, vary(random, 0, 0.015)], vary(random, 0, 7), () => {
      board(b, metal, [0, 0], 0.08, 0.09, 0.016, 0, 0.006, { bake: false, corners: 3 }); b.box(metal, [-0.012, 0.004, -0.034], [0.012, 0.09, -0.028], { ...LOOSE, bevel: 0.002 }); b.box(metal, [-0.036, 0.022, -0.026], [0.036, 0.027, 0.014], { ...LOOSE, bevel: 0.001 });
      b.place([0, 0.028, -0.002], 0, () => { b.place([0, ph / 2, 0], 0, () => { b.place([0, 0, 0], 0, () => board(b, p.paint(pick(random, [BLACK, SLATE, PALE])), [0, 0], pw, ph, tablet ? 0.012 : 0.01, -0.0085, 0, { ease: 0.002, corners: 3, bake: false }), { pitch: 90 }); wallpaper(p, pw - 0.008, ph - 0.012, 0.0014, 0, views + i); }); }, { pitch: -16 });
      b.tube(p.paint(PALE), [[0, 0.02, -0.005], [0, 0.008, -0.05], [0.03, 0.003, -0.1], [0.05, 0.003, -0.16]], 0.0021, { segments: 5, smooth: 3 });
    });
  }
}

/** One unit of rack equipment: `u` rack units high, its face at z. */
function unit(p: Piece, y: number, u: number, z: number, deep: number, kind: number): void {
  const { b, random } = p, h = u * 0.0445 - 0.002, half = 0.218, face = p.paint(kind === 1 ? PALE : BLACK), hole = p.paint({ finish: 'plastic', color: '#050506' });
  b.box(face, [-half, y, z - deep], [half, y + h, z], { bevel: 0.0015, bake: false });
  for (const s of [-1, 1]) { b.box(p.paint(IRON), [s > 0 ? half : -half - 0.022, y + 0.002, z - 0.004], [s > 0 ? half + 0.022 : -half, y + h - 0.002, z], { ...LOOSE }); }
  if (kind === 0) { // A network switch: two rows of ports with their lights.
    for (let i = 0; i < 12; i++) for (const r of [0, 1]) { const x = -0.13 + i * 0.0165 + Math.floor(i / 6) * 0.006; b.quad(hole, [x, y + 0.007 + r * 0.0155, z + 0.0006], [0.0128, 0, 0], [0, 0.0115, 0], { bake: false }); if (random() < 0.6) light(p, [x + 0.003, y + 0.0055 + r * 0.0325, z + 0.001], random() < 0.8 ? LAMP_GREEN : LAMP_AMBER, 0.003, 0.002); }
    b.quad(p.paint(ALLOY), [-0.205, y + 0.012, z + 0.0006], [0.05, 0, 0], [0, 0.012, 0], { bake: false });
  } else if (kind === 1) { // A patch panel.
    for (let i = 0; i < 24; i++) b.quad(hole, [-0.2 + i * 0.0165 + Math.floor(i / 6) * 0.006, y + 0.014, z + 0.0006], [0.0115, 0, 0], [0, 0.013, 0], { bake: false });
  } else if (kind === 2) { // Drive bays behind a row of sleds.
    const n = 8; for (let i = 0; i < n; i++) { const x = -0.2 + i * 0.05; b.box(p.paint(SLATE), [x, y + 0.006, z - 0.002], [x + 0.046, y + h - 0.006, z + 0.006], { ...LOOSE, bevel: 0.0015 }); light(p, [x + 0.006, y + h - 0.013, z + 0.0068], random() < 0.85 ? LAMP_GREEN : LAMP_AMBER, 0.004, 0.003); }
  } else { // A battery backup: louvres and a small readout.
    for (let i = 0; i < 9; i++) b.box(hole, [-0.2 + i * 0.022, y + 0.012, z - 0.002], [-0.19 + i * 0.022, y + h - 0.012, z + 0.0006], { ...LOOSE, skip: ['N', 'E', 'W', 'T', 'B'] });
    b.quad(p.paint({ finish: 'gloss', color: '#3c6a8c' }, 'screen'), [0.07, y + h * 0.3, z + 0.0008], [0.06, 0, 0], [0, h * 0.4, 0], { bake: false }); light(p, [0.16, y + h / 2, z + 0.001], LAMP_GREEN, 0.008, 0.004);
  }
}
/** Patch leads looping between two rows of ports. */
function leads(p: Piece, z: number, y0: number, y1: number, count: number, colors: readonly string[]): void {
  for (let i = 0; i < count; i++) { const x0 = -0.19 + p.random() * 0.37, x1 = -0.12 + p.random() * 0.2, bow = 0.03 + p.random() * 0.03; p.b.tube(p.paint({ finish: 'plastic', color: colors[i % colors.length]! }), [[x0, y0, z], [x0, y0, z + bow * 0.7], [(x0 + x1) / 2, (y0 + y1) / 2 - 0.02, z + bow], [x1, y1, z + bow * 0.7], [x1, y1, z]], 0.0026, { segments: 5, smooth: 2, caps: false }); }
}

/** An open steel rack for a small office: switch, patch panel and backup supply below, a clear shelf at `shelf` meters for the Core, labeled boxes above. */
function rackShelf(p: Piece): void {
  const { b, w, h, d, item, random } = p, shelf = typeof item.shelf === 'number' ? item.shelf : 0.9, metal = p.paint(IRON), z = d / 2, x = w / 2 - 0.02;
  for (const e of [-1, 1]) for (const f of [-1, 1]) {
    // Slotted angle uprights.
    b.box(metal, [e * x - 0.02, 0.01, f * (z - 0.0015) - 0.0015], [e * x + 0.02, h, f * (z - 0.0015) + 0.0015], { ...LOOSE }); b.box(metal, [e * (x + 0.0185) - 0.0015, 0.01, f > 0 ? z - 0.04 : -z], [e * (x + 0.0185) + 0.0015, h, f > 0 ? z : -z + 0.04], LOOSE);
    b.box(p.paint(RUBBER), [e * x - 0.022, 0, f * (z - 0.018) - 0.022], [e * x + 0.022, 0.012, f * (z - 0.018) + 0.022], LOOSE);
    for (let y = 0.1; y < h - 0.05; y += 0.1) b.quad(p.paint({ finish: 'plastic', color: '#070708' }), f > 0 ? [e * x - 0.004, y, z + 0.0006] : [e * x + 0.004, y, -z - 0.0006], [f * 0.008, 0, 0], [0, 0.022, 0], { bake: false });
  }
  const levels = [0.12, shelf - 0.32, shelf, shelf + 0.46, h - 0.03].filter((y, i, all) => i === 0 || y - all[i - 1]! > 0.2);
  for (const y of levels) { b.box(p.paint(y === shelf ? { finish: 'oak', color: '#b98f62' } : IRON), [-w / 2 + 0.004, y - (y === shelf ? 0.028 : 0.02), -z + 0.003], [w / 2 - 0.004, y, z - 0.003], EASED); }
  b.place([0, 0, 0], 0, () => {
    const face = z - 0.05; let y = 0.13;
    for (const [kind, u] of [[3, 3], [2, 2]] as const) { unit(p, y, u, face, d - 0.14, kind); y += u * 0.0445 + 0.004; }
    y = shelf - 0.32 + 0.004;
    unit(p, y, 1, face, d - 0.2, 0); unit(p, y + 0.05, 1, face, d - 0.25, 1); leads(p, face, y + 0.022, y + 0.07, 7, ['#3f6f9e', '#c9a13b', '#3f6f9e', '#b6b8b4', '#5f8f6a']);
    for (const s of [-1, 1]) { b.box(metal, [s * 0.242 - 0.004, 0.12, face - 0.02], [s * 0.242 + 0.004, shelf - 0.03, face - 0.004], LOOSE); }
  });
  let at = -w / 2 + 0.05;
  while (at < w / 2 - 0.2) { const bw = 0.24 + random() * 0.1, bh = 0.18 + random() * 0.12; if (at + bw > w / 2 - 0.04) break; b.place([at + bw / 2, shelf + 0.46, 0.01], vary(random, 0, 2), () => archiveBox(p, bw, bh, d - 0.12, pick(random, ['#d9d6cc', '#8b9aa1', '#c7a57c']))); at += bw + 0.025; }
  b.tube(p.paint(BLACK), [[-w / 2 + 0.12, shelf - 0.02, -z + 0.03], [-w / 2 + 0.07, shelf - 0.18, -z + 0.012], [-w / 2 + 0.09, 0.4, -z + 0.014], [-w / 2 + 0.06, 0.1, -z + 0.03]], 0.0042, { segments: 5, smooth: 3 });
}
/** A lidded archive box with a label. */
export function archiveBox(p: Piece, w: number, h: number, d: number, color: string): void {
  const { b } = p, skin = p.paint({ finish: 'paper', color });
  b.box(skin, [-w / 2 + 0.004, 0, -d / 2 + 0.004], [w / 2 - 0.004, h - 0.04, d / 2 - 0.004], { bevel: 0.002, skip: ['B', 'T'] }); b.box(skin, [-w / 2, h - 0.055, -d / 2], [w / 2, h, d / 2], { bevel: 0.003 });
  b.quad(p.paint(PAPER), [-w * 0.22, h * 0.26, d / 2 - 0.002], [w * 0.44, 0, 0], [0, h * 0.26, 0], { bake: false });
}

/** A tall equipment cabinet, open at the front, for a room with more machines. */
function serverCabinet(p: Piece): void {
  const { b, w, h, d } = p, shell = p.paint({ finish: 'blackMetal' }), z = d / 2, face = z - 0.05;
  castors(p, w, d, 0.06, 0.07);
  for (const e of [-1, 1]) b.box(shell, [e > 0 ? w / 2 - 0.03 : -w / 2, 0.06, -z], [e > 0 ? w / 2 : -w / 2 + 0.03, h, z - 0.02], EASED);
  b.box(shell, [-w / 2, h - 0.03, -z], [w / 2, h, z - 0.02], EASED); b.box(shell, [-w / 2, 0.06, -z], [w / 2, 0.1, z - 0.02], EASED); b.box(shell, [-w / 2 + 0.03, 0.1, -z], [w / 2 - 0.03, h - 0.03, -z + 0.02], { skip: ['N', 'E', 'W'] });
  let y = 0.12; const plan = [[3, 3], [2, 2], [2, 2], [2, 2], [1, 1], [0, 1], [0, 1], [1, 1], [2, 2], [3, 2]] as const;
  for (const [kind, u] of plan) { if (y + u * 0.0445 > h - 0.1) break; unit(p, y, u, face - 0.03, d * 0.6, kind); y += u * 0.0445 + 0.003; }
  leads(p, face - 0.03, 0.5, 0.62, 8, ['#3f6f9e', '#c9a13b', '#b6b8b4']);
  // The frame its door has been lifted off, with the hinge pins still in it.
  for (const [x0, x1, y0, y1] of [[-w / 2, -w / 2 + 0.04, 0.07, h], [w / 2 - 0.04, w / 2, 0.07, h], [-w / 2 + 0.04, w / 2 - 0.04, 0.07, 0.12], [-w / 2 + 0.04, w / 2 - 0.04, h - 0.05, h]] as const) b.box(shell, [x0, y0, z - 0.018], [x1, y1, z], { ...LOOSE, bevel: 0.002 });
  for (const y of [0.22, h * 0.5, h - 0.2]) b.cylinder(p.paint(ALLOY), [-w / 2 + 0.012, y - 0.025, z + 0.005], [-w / 2 + 0.012, y + 0.025, z + 0.005], 0.005, { segments: 8, bevel: 0 });
}

/** A cine reel whose axle runs along local Y: two stamped flanges with five openings, through which the film between them shows as far out as it is wound. */
function cineReel(p: Piece, r: number, wound: number): void {
  const { b } = p, metal = p.paint({ finish: 'aluminium', color: '#80868a' }), circle = (x: number, z: number, radius: number, n: number): Vec2[] => Array.from({ length: n }, (_, i): Vec2 => { const a = (i + 0.5) / n * TAU; return [x + Math.cos(a) * radius, z + Math.sin(a) * radius]; });
  const rim = circle(0, 0, r - 0.002, b.segments(32, 14)), holes = Array.from({ length: 5 }, (_, i) => circle(Math.cos(i / 5 * TAU) * r * 0.61, Math.sin(i / 5 * TAU) * r * 0.61, r * 0.23, b.segments(12, 7)));
  for (const s of [-1, 1]) { b.prism(metal, rim, s * 0.0095 - 0.001, s * 0.0095 + 0.001, { holes, bottom: true, bake: false }); b.lathe(metal, [0, s * 0.0095, 0], [[r - 0.003, -0.002], [r, -0.001], [r, 0.001], [r - 0.003, 0.002]], 32, 80); }
  b.lathe(p.paint({ finish: 'gloss', color: '#2b1c16' }), [0, 0, 0], [[0.02, -0.0078], [r * wound, -0.0078], [r * wound, 0.0078], [0.02, 0.0078]], 26);
  b.lathe(metal, [0, 0, 0], [[0, -0.02], [0.009, -0.019], [0.011, -0.012], [0.028, -0.0106], [0.028, 0.0106], [0.011, 0.012], [0.009, 0.019], [0, 0.02]], 12, 30);
}

/** A two-reel cine projector on a rolling cart, film cans on the shelf below. */
function filmProjector(p: Piece): void {
  const { b, h, w, d } = p, body = p.paint({ finish: 'paint', color: '#59645f' }), dark = p.paint(IRON), metal = p.paint(ALLOY), tin = p.paint({ finish: 'brushedSteel', color: '#747a7b' }), deck = 0.78, wood = p.paint(timber(p));
  castors(p, w, d, 0.09, 0.05);
  for (const e of [-1, 1]) for (const f of [-1, 1]) b.box(dark, [e * (w / 2 - 0.025) - 0.0125, 0.09, f * (d / 2 - 0.03) - 0.0125], [e * (w / 2 - 0.025) + 0.0125, deck - 0.03, f * (d / 2 - 0.03) + 0.0125], { ...LOOSE, bevel: 0.002 });
  for (const y of [0.24, deck]) board(b, wood, [0, 0], w, d, 0.012, y - 0.03, y, { corners: 2 });
  // Body, lamp house, lens barrel toward +Z, and the two arms with their reels.
  b.box(body, [-0.08, deck + 0.02, -0.17], [0.07, deck + 0.3, 0.13], { bevel: 0.014 }); b.box(body, [-0.1, deck + 0.1, -0.26], [0.09, deck + 0.28, -0.15], { bevel: 0.012 });
  for (let i = 0; i < 6; i++) b.box(dark, [-0.06 + i * 0.024, deck + 0.13, -0.2635], [-0.05 + i * 0.024, deck + 0.25, -0.26], { ...LOOSE, skip: ['S'] });
  for (const x of [-0.06, 0.05]) for (const z of [-0.14, 0.1]) b.cylinder(p.paint(RUBBER), [x, deck, z], [x, deck + 0.022, z], 0.012, { segments: 8 });
  b.cylinder(dark, [-0.005, deck + 0.2, 0.125], [-0.005, deck + 0.2, 0.2], 0.036, { segments: 18 }); b.cylinder(metal, [-0.005, deck + 0.2, 0.2], [-0.005, deck + 0.2, 0.235], 0.03, { segments: 18 }); b.place([-0.005, deck + 0.2, 0.236], 0, () => b.lathe(p.paint({ finish: 'gloss', color: '#23304a' }), [0, 0, 0], [[0.024, 0], [0.012, 0.004], [0, 0.005]], 16, 80), { pitch: 90 });
  const high = Math.min(h, deck + 0.74), up: Vec3 = [0.085, high - 0.18, 0.12], low: Vec3 = [0.085, deck + 0.52 * (high - deck), -0.26];
  for (const [c, r, wound, foot] of [[up, 0.175, 0.84, [0.03, deck + 0.29, 0.07]], [low, 0.165, 0.47, [0.03, deck + 0.29, -0.12]]] as const) { b.tube(body, [foot as unknown as Vec3, [0.045, c[1], c[2]]], 0.013, { segments: 8 }); b.cylinder(dark, [0.045, c[1], c[2]], [0.074, c[1], c[2]], 0.009, { segments: 8, bevel: 0 }); b.place([0.09, c[1], c[2]], 0, () => cineReel(p, r, wound), { roll: 90, pitch: vary(p.random, 0, 30) }); }
  b.tube(p.paint({ finish: 'gloss', color: '#241712' }), [[0.09, up[1], up[2] + 0.1], [0.085, deck + 0.34, 0.15], [0.075, deck + 0.2, 0.11]], 0.0022, { segments: 5, smooth: 3 });
  b.place([0.071, deck + 0.12, -0.02], 0, () => { for (let i = 0; i < 3; i++) b.lathe(metal, [0, 0, -0.06 + i * 0.06], [[0.013, 0], [0.012, 0.012], [0, 0.013]], 10); }, { roll: -90 });
  // Each can has a lid that reaches over its rim, a ring pressed into that, and a label.
  for (let i = 0; i < 3; i++) b.place([vary(p.random, -0.02, 0.01), 0.24 + i * 0.0312, vary(p.random, 0, 0.012)], vary(p.random, 0, 50), () => {
    b.lathe(tin, [0, 0, 0], [[0.176, 0], [0.178, 0.002], [0.178, 0.0165], [0.1812, 0.0168], [0.1812, 0.0288], [0.179, 0.031], [0.164, 0.031], [0.161, 0.0288], [0, 0.0288]], 30);
    b.box(p.paint(i === 1 ? { finish: 'paper', color: '#cfa94e' } : PAPER), [-0.058, 0.0287, 0.05], [0.058, 0.0296, 0.118], { ...LOOSE, skip: ['B'] });
  });
  b.occluder([-0.1, deck, -0.26], [0.09, deck + 0.3, 0.13]);
}

/** A screen for a wall: a wide panel showing a landscape, on a slim bracket. */
function wallScreen(p: Piece): void { const { b, w, h } = p; b.place([0, h / 2, 0.02], 0, () => display(p, w, h, { thick: 0.03 })); b.occluder([-w / 2, 0, -0.02], [w / 2, h, 0.02]); }

/** A filing cabinet: steel drawers with label slots and bar pulls. */
function filingCabinet(p: Piece): void {
  const { b, w, h, d, item } = p, n = typeof item.drawers === 'number' ? item.drawers : Math.max(2, Math.round(h / 0.34)), shell = p.paint(p.own('paint', '#6e7b7b')), z = d / 2 - 0.018, step = (h - 0.05) / n;
  b.box(p.paint(IRON), [-w / 2 + 0.02, 0, -d / 2 + 0.02], [w / 2 - 0.02, 0.04, z - 0.03], { skip: ['T', 'B'] }); b.box(shell, [-w / 2, 0.04, -d / 2], [w / 2, h, z], { bevel: 0.005 });
  for (let i = 0; i < n; i++) { const y = 0.045 + i * step; front(p, shell, -w / 2 + 0.012, y, w / 2 - 0.012, y + step - 0.004, z, 'cup', STEEL, { at: 0.72, long: 0.13 }); b.box(p.paint(STEEL), [-0.034, y + step * 0.42, z + 0.017], [0.034, y + step * 0.42 + 0.028, z + 0.02], LOOSE); b.quad(p.paint(PAPER), [-0.03, y + step * 0.42 + 0.004, z + 0.0208], [0.06, 0, 0], [0, 0.02, 0], { bake: false }); }
  b.place([w / 2 - 0.045, h - 0.022, z], 0, () => b.lathe(p.paint(STEEL), [0, 0, 0], [[0.008, 0], [0.007, 0.004], [0, 0.004]], 10), { pitch: 90 });
}
export const devices: PieceSet = {
  laptop: { size: [0.32, 0.21, 0.29], mount: 'top', build: laptop },
  'dual-monitor-arm': { size: [1.09, 0.45, 0.22], mount: 'top', build: dualArm },
  printer: { size: [0.44, 0.32, 0.48], mount: 'top', build: printer },
  'device-stands': { size: [0.7, 0.28, 0.2], mount: 'top', build: deviceStands },
  'rack-shelf': { size: [1.1, 1.95, 0.5], build: rackShelf },
  'server-cabinet': { size: [0.62, 1.4, 0.8], build: serverCabinet },
  'film-projector': { size: [0.5, 1.55, 0.62], build: filmProjector },
  'wall-screen': { size: [1.45, 0.83, 0.05], mount: 'wall', mountY: 1.15, build: wallScreen },
  'filing-cabinet': { size: [0.46, 1.32, 0.62], build: filingCabinet },
};
