import type { Surface } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { ALLOY, BLACK, BRASS, EASED, IRON, LOOSE, PALE, RUBBER, SLATE, bar, board, book, castors, display, front, keyboard, mouse, mug, pad, painted, penCup, pick, post, sheets, timber, vary, type Handle } from './common';

/** Turned desk leg: a square block under the apron, then vase and ring down to a small foot. */
const TURNED = [[0, 0], [0.012, 0], [0.015, 0.012], [0.011, 0.03], [0.014, 0.05], [0.0215, 0.2], [0.0245, 0.36], [0.022, 0.44], [0.0155, 0.475], [0.022, 0.488], [0.022, 0.498], [0.015, 0.51], [0.0225, 0.535], [0.0225, 0.552]] as const;

function writingDesk(p: Piece): void {
  const { b, w, h, d, palette } = p, { style } = palette, wood = timber(p), body = p.paint(wood), steel = style === 'industrial' || style === 'modern', splayed = style === 'mid-century' || style === 'scandi' || style === 'tropical', turned = style === 'cottage' || style === 'mediterranean';
  const thick = steel ? 0.026 : 0.022, over = steel ? 0 : splayed ? 0.008 : 0.022, under = h - thick, tall = 0.098, x = w / 2 - over, z = d / 2 - over, drawers = w > 0.92 ? 2 : 1, handle: Handle = steel ? 'edge' : splayed ? 'bar' : turned ? 'knob' : 'cup';
  board(b, body, [0, 0], w, d, splayed ? 0.02 : 0.006, under, h, { ease: steel ? 0.0025 : 0.006 });
  if (steel) {
    // Square tube loops at the ends, a rail between them, and a slim drawer case hung inside.
    const metal = p.paint(IRON), s = 0.025;
    for (const e of [-1, 1]) {
      const at = e * (x - s / 2 - 0.02);
      for (const f of [-1, 1]) post(b, metal, [at, 0.004, f * (z - s / 2 - 0.02)], [at, under, f * (z - s / 2 - 0.02)], s);
      for (const y of [0.05, under - s]) b.box(metal, [at - s / 2, y, -z + s + 0.02], [at + s / 2, y + s, z - s - 0.02], { ...LOOSE, bevel: 0.002 });
    }
    b.box(metal, [-x + s + 0.02, under - s, -z + 0.02], [x - s - 0.02, under, -z + s + 0.02], { ...LOOSE, bevel: 0.002 });
    b.box(body, [-x + 0.07, under - 0.09, -z + 0.06], [x - 0.07, under, z - 0.03], { bevel: 0.002, skip: ['T', 'S'] });
    for (let i = 0; i < drawers; i++) { const a = -x + 0.07 + (2 * x - 0.14) * i / drawers, c = a + (2 * x - 0.14) / drawers; front(p, body, a, under - 0.09, c, under - 0.004, z - 0.048, 'edge', IRON, { at: 0.94 }); }
    b.occluder([-x, 0.05, -z + 0.02], [-x + 0.05, under, z - 0.02]); b.occluder([x - 0.05, 0.05, -z + 0.02], [x, under, z - 0.02]);
    return;
  }
  const s = splayed ? 0.036 : turned ? 0.05 : 0.052, lx = x - s / 2, lz = z - s / 2;
  // Aprons between the legs; the front one is the drawers' rail.
  b.box(body, [-lx + s / 2, under - tall, -z + 0.004], [lx - s / 2, under, -z + 0.022], { skip: ['T'] });
  for (const e of [-1, 1]) b.box(body, [e * (x - 0.013) - 0.009, under - tall, -lz + s / 2], [e * (x - 0.013) + 0.009, under, lz - s / 2], { skip: ['T'] });
  b.box(body, [-lx + s / 2, under - tall, z - 0.028], [lx - s / 2, under, z - 0.012], { skip: ['T'] });
  const from = -lx + s / 2 + 0.014, wide = (lx * 2 - s - 0.028 - (drawers - 1) * 0.022) / drawers;
  for (let i = 0; i < drawers; i++) { const a = from + i * (wide + 0.022); front(p, body, a, under - tall + 0.012, a + wide, under - 0.008, z - 0.012, handle, palette.metal, { out: 0.012, long: 0.1 }); }
  for (const e of [-1, 1]) for (const f of [-1, 1]) {
    if (splayed) {
      post(b, body, [e * lx, under - tall, f * lz], [e * lx, under, f * lz], s, s, 0.006);
      b.tube(body, [[e * lx, under - tall, f * lz], [e * (lx + 0.03), 0.05, f * (lz + 0.012)]], 0.0175, { segments: 10, taper: (t) => 1 - 0.38 * t, caps: false });
      b.tube(p.paint(BRASS), [[e * (lx + 0.0295), 0.062, f * (lz + 0.0115)], [e * (lx + 0.0322), 0, f * (lz + 0.013)]], 0.0122, { segments: 10, taper: (t) => 1 - 0.1 * t });
    } else if (turned) {
      const block = under - 0.552 * (under / 0.75);
      post(b, body, [e * lx, under - block, f * lz], [e * lx, under, f * lz], s, s, 0.004);
      b.lathe(body, [e * lx, 0, f * lz], TURNED.map(([r, y]) => [r, y / 0.552 * (under - block)]), 14, 60);
    } else post(b, body, [e * lx, 0, f * lz], [e * lx, under, f * lz], 0.034, s, 0.004);
  }
  b.occluder([-x, under - tall, -z], [x, under, z]);
}

/** Heights of a desk that rises: its top for someone standing and for someone on a chair, and the shelf over its top. */
export const RISES = { standing: 1.1, sitting: 0.74, shelf: 0.58 };

/** Two telescoping columns on long feet, joined by a beam under the top. */
function liftFrame(p: Piece, w: number, d: number, under: number, metal: Surface): void {
  const { b } = p, brush = p.paint(metal), x = w / 2 - 0.24;
  for (const e of [-1, 1]) {
    board(b, brush, [e * x, 0], 0.08, d - 0.06, 0.02, 0.012, 0.038, { bake: false, corners: 3 });
    for (const f of [-1, 1]) b.cylinder(p.paint(RUBBER), [e * x, 0, f * (d / 2 - 0.07)], [e * x, 0.014, f * (d / 2 - 0.07)], 0.02, { segments: 8 });
    b.box(brush, [e * x - 0.04, 0.036, -0.03], [e * x + 0.04, under * 0.56, 0.03], { bevel: 0.006, bake: false });
    b.box(p.paint(ALLOY), [e * x - 0.034, under * 0.55, -0.025], [e * x + 0.034, under - 0.03, 0.025], { bevel: 0.006, bake: false });
    b.box(brush, [e * x - 0.035, under - 0.032, -d / 2 + 0.07], [e * x + 0.035, under, d / 2 - 0.07], { ...LOOSE, bevel: 0.003 });
  }
  b.box(brush, [-x, under - 0.05, -0.045], [x, under - 0.004, 0.03], { ...LOOSE, bevel: 0.003 });
}
/** A desk to stand at: screen under an open shelf, keyboard and mouse on a mat, the height switch under the front edge. */
function standingDesk(p: Piece): void {
  const { b, w, d, item, random } = p, top = item.h ?? RISES.standing, wood = timber(p), body = p.paint(wood), metal = p.paint(IRON), under = top - 0.026, shelf = Math.min(1.68, top + RISES.shelf), over = shelf - 0.024;
  board(b, body, [0, 0], w, d, 0.014, under, top, { ease: 0.004 });
  liftFrame(p, w, d, under, IRON);
  b.box(p.paint(BLACK), [w / 2 - 0.36, under - 0.018, d / 2 - 0.05], [w / 2 - 0.25, under, d / 2 - 0.012], { ...LOOSE, bevel: 0.004 });
  if (shelf - top > 0.4) {
    board(b, body, [0, -0.09], w - 0.02, 0.42, 0.01, over, shelf, { ease: 0.004 });
    for (const e of [-1, 1]) {
      const x = e * (w / 2 - 0.045);
      for (const z of [-0.27, 0.06]) post(b, metal, [x, top, z], [x, over, z], 0.022);
      b.box(metal, [x - 0.011, top, -0.27], [x + 0.011, top + 0.006, 0.06], LOOSE);
      bar(b, metal, [x, over - 0.011, -0.26], [x, over - 0.011, 0.05], 0.022);
    }
    bar(b, metal, [-w / 2 + 0.05, top + 0.12, -0.27], [w / 2 - 0.05, top + 0.12, -0.27], 0.02);
  }
  const x = -0.08, eye = Math.min(top + 0.31, over - 0.2);
  b.cylinder(metal, [x, top, -0.23], [x, eye + 0.02, -0.23], 0.016, { segments: 10 }); board(b, metal, [x, -0.23], 0.11, 0.09, 0.02, top, top + 0.012, { bake: false, corners: 2 });
  b.tube(metal, [[x, eye, -0.23], [x, eye, -0.12]], 0.014, { segments: 8 });
  b.place([x, eye, -0.08], 0, () => display(p, 0.62, 0.35), { pitch: -4 });
  board(b, p.paint({ finish: 'wool', color: '#4b4e50' }), [x + 0.04, 0.17], 0.72, 0.28, 0.02, top, top + 0.003, { ease: 0.001, corners: 2, bottom: false, bake: false });
  b.place([x - 0.04, top + 0.003, 0.17], vary(random, 0, 2), () => keyboard(p)); b.place([x + 0.27, top + 0.003, 0.18], vary(random, -8, 8), () => mouse(p));
  b.tube(p.paint(BLACK), [[x + 0.02, eye - 0.1, -0.235], [x + 0.06, top + 0.05, -0.27], [x + 0.03, top - 0.05, -0.31], [x + 0.18, under - 0.18, -0.2], [w / 2 - 0.26, under - 0.05, -0.05]], 0.0035, { segments: 5, smooth: 4 });
}

/** A workplace bench desk: laminate or timber top on a steel frame, cable tray and a screen panel. `panel` colors the divider at its back. */
function officeDesk(p: Piece): void {
  const { b, w, d, h, item, random } = p, top = timber(p, { finish: 'plywood', color: '#d8c6a6' }), body = p.paint(top), high = h > 0.9, frame: Surface = item.frame === 'white' ? painted('#e4e4df') : IRON, metal = p.paint(frame), under = h - 0.025;
  board(b, body, [0, 0], w, d, 0.012, under, h, { ease: 0.002 });
  // The ply's edge shows its layers.
  if (top.finish === 'plywood') for (const s of [-1, 1]) b.quad(p.paint({ finish: 'plywood', color: '#8f6f49' }), s > 0 ? [-w / 2 + 0.014, h - 0.014, d / 2 + 0.0006] : [w / 2 - 0.014, h - 0.014, -d / 2 - 0.0006], [s * (w - 0.028), 0, 0], [0, 0.0025, 0], { bake: false });
  if (high || item.lift === true) liftFrame(p, w, d, under, frame);
  else for (const e of [-1, 1]) {
    const x = e * (w / 2 - 0.09), lean = 0.05;
    for (const f of [-1, 1]) post(b, metal, [x, 0.012, f * (d / 2 - 0.05)], [x, under - 0.03, f * (d / 2 - 0.05 - lean)], 0.034, 0.042, 0.004);
    b.box(metal, [x - 0.021, under - 0.034, -d / 2 + 0.06], [x + 0.021, under, d / 2 - 0.06], { ...LOOSE, bevel: 0.003 });
    for (const f of [-1, 1]) b.cylinder(p.paint(BLACK), [x, 0, f * (d / 2 - 0.05)], [x, 0.014, f * (d / 2 - 0.05)], 0.019, { segments: 8 });
  }
  b.box(metal, [-w / 2 + 0.12, under - 0.05, -0.02], [w / 2 - 0.12, under - 0.006, 0.02], { ...LOOSE, bevel: 0.002 });
  // Cable tray, a power strip in it, and the lead down to the floor.
  b.box(metal, [-w / 2 + 0.24, under - 0.13, -d / 2 + 0.06], [w / 2 - 0.24, under - 0.122, -d / 2 + 0.19], { ...LOOSE }); for (const z of [0.06, 0.187]) b.box(metal, [-w / 2 + 0.24, under - 0.13, -d / 2 + z], [w / 2 - 0.24, under - 0.07, -d / 2 + z + 0.003], LOOSE);
  b.box(p.paint(PALE), [-0.2, under - 0.122, -d / 2 + 0.09], [0.2, under - 0.08, -d / 2 + 0.145], { ...LOOSE, bevel: 0.004 });
  b.tube(p.paint(BLACK), [[-w / 2 + 0.3, under - 0.1, -d / 2 + 0.12], [-w / 2 + 0.16, under - 0.22, -d / 2 + 0.1], [-w / 2 + 0.14, 0.2, -d / 2 + 0.08], [-w / 2 + 0.1, 0.006, -d / 2 + 0.02]], 0.004, { segments: 5, smooth: 3 });
  b.cylinder(p.paint(BLACK), [w * 0.28, h - 0.002, -d / 2 + 0.09], [w * 0.28, h + 0.002, -d / 2 + 0.09], 0.03, { segments: 14, bevel: 0.001 });
  if (typeof item.panel === 'string') {
    const felt = p.paint({ finish: 'wool', color: item.panel });
    b.roundedBox(felt, [-w / 2 + 0.01, h - 0.16, -d / 2 - 0.012], [w / 2 - 0.01, h + 0.36, -d / 2 + 0.014], 0.012, { segments: 2 });
    for (let i = 0; i < 3; i++) if (random() < 0.8) b.place([-w * 0.3 + i * w * 0.26, h + 0.18 + random() * 0.06, -d / 2 + 0.017], 0, () => b.box(p.paint({ finish: 'paper', color: pick(random, ['#f3e27a', '#f2f0e9', '#f0b8a0', '#bcd9e6']) }), [-0.038, -0.038, 0], [0.038, 0.038, 0.002], { ...LOOSE, skip: ['N'] }), { roll: vary(random, 0, 5) });
  }
}

/** What stands on a working desk: `screens` monitors on arms, or an open laptop, with keyboard, papers and a mug. Its base is the desk top. */
function deskSet(p: Piece): void {
  const { b, w, d, item, random } = p, screens = typeof item.screens === 'number' ? item.screens : 1, metal = p.paint(random() < 0.5 ? ALLOY : IRON), back = -d / 2 + 0.06, sw = screens > 1 ? 0.56 : 0.62, sh = sw * 0.565, eye = 0.2 + sh / 2, side = random() < 0.5 ? 1 : -1, busy = item.busy !== false;
  const lay = (x: number, z: number, build: () => void, turn = 0, y = 0): void => b.place([x, y, z], turn, build);
  if (screens > 0) {
    board(b, metal, [0, back], 0.16, 0.1, 0.02, 0, 0.012, { bake: false, corners: 2 }); b.cylinder(metal, [0, 0.01, back], [0, eye + 0.03, back], 0.017, { segments: 10 });
    for (let i = 0; i < Math.min(screens, 2); i++) {
      const s = screens > 1 ? i * 2 - 1 : 0, x = s * (sw / 2 + 0.008), toe = -s * 11, z = back + 0.13 + Math.abs(s) * 0.03;
      b.tube(metal, screens > 1 ? [[0, eye, back], [s * 0.1, eye, back - 0.02], [x * 0.96, eye, z - 0.045]] : [[0, eye, back], [0, eye, z - 0.03]], 0.0125, { segments: 7 });
      lay(x, z, () => display(p, sw, sh), toe, eye);
    }
    b.occluder([-sw * Math.min(screens, 2) / 2, eye - sh / 2, back + 0.1], [sw * Math.min(screens, 2) / 2, eye + sh / 2, back + 0.15]);
  }
  lay(-0.03, d / 2 - 0.14, () => keyboard(p, random() < 0.4 ? { body: ALLOY, keys: PALE } : {}), vary(random, 0, 2)); lay(0.26, d / 2 - 0.13, () => mouse(p, random() < 0.4 ? PALE : BLACK), vary(random, 0, 10));
  if (!busy) return;
  lay(side * (w / 2 - 0.12), d / 2 - 0.2 - random() * 0.08, () => mug(p, { finish: 'porcelain', color: pick(random, ['#efece4', p.palette.accent, '#3c4a55', '#d9b38a']) }), random() * 360);
  lay(-side * (w / 2 - 0.17), d / 2 - 0.2, () => { sheets(p, 0.21, 0.297, 3); b.place([0.01, 0.009, 0.02], 8, () => book(p, 0.148, 0.21, 0.014, pick(random, ['#2f3d46', '#a4553c', '#cdb58c', p.palette.accent]))); b.tube(p.paint({ finish: 'plastic', color: '#22252a' }), [[-0.05, 0.028, -0.05], [0.03, 0.028, 0.08]], 0.0042, { segments: 6 }); }, side * 9);
  lay(side * (w / 2 - 0.1), back + 0.05, () => penCup(p, pick(random, [SLATE, { finish: 'porcelain', color: '#e9e4d8' }, { finish: 'cork' }] as Surface[])), random() * 90);
  if (random() < 0.7) lay(-side * (w / 2 - 0.16), back + 0.1, () => { let y = 0; for (let i = 0; i < 3; i++) { const t = 0.018 + random() * 0.016; b.place([0, y, 0], vary(random, 0, 7), () => book(p, 0.16 + random() * 0.03, 0.225, t, pick(random, ['#8c4a3a', '#33505a', '#c9b48a', '#51604a', '#d8d2c4', p.palette.accent]))); y += t; } }, side * 6);
}

/** A meeting table: a wide top with softened corners on two leaning trestles, and a power flap down the middle. */
function conferenceTable(p: Piece): void {
  const { b, w, d, h } = p, wood = p.paint(timber(p)), metal = p.paint(IRON), under = h - 0.03, x = w / 2 - Math.min(0.55, w * 0.2);
  board(b, wood, [0, 0], w, d, Math.min(d / 2 - 0.02, typeof p.item.corner === 'number' ? p.item.corner : 0.09), under, h, { ease: 0.005, corners: 7 });
  for (const e of [-1, 1]) {
    for (const f of [-1, 1]) post(b, metal, [e * x, 0.01, f * d * 0.33], [e * (x - 0.05), under - 0.03, f * d * 0.2], 0.05, 0.05, 0.005);
    b.box(metal, [e * (x - 0.05) - 0.03, under - 0.034, -d * 0.33], [e * (x - 0.05) + 0.03, under, d * 0.33], { ...LOOSE, bevel: 0.003 });
    for (const f of [-1, 1]) b.cylinder(p.paint(BLACK), [e * x, 0, f * d * 0.33], [e * x, 0.012, f * d * 0.33], 0.024, { segments: 10 });
    b.occluder([e * x - 0.05, 0, -d * 0.33], [e * x + 0.05, under, d * 0.33]);
  }
  b.box(metal, [-x + 0.06, under - 0.05, -0.025], [x - 0.06, under - 0.004, 0.025], { ...LOOSE, bevel: 0.003 });
  if (w > 1.9) { board(b, p.paint(ALLOY), [0, 0], 0.32, 0.11, 0.008, h - 0.001, h + 0.003, { ease: 0.001, corners: 2, bottom: false, bake: false }); b.box(p.paint(BLACK), [-0.13, h + 0.003, -0.003], [0.13, h + 0.0035, 0.003], { ...LOOSE, skip: ['B'] }); }
}

/** Papers, notebooks and cups left around a meeting table; `w` by `d` is the table. */
function meetingSet(p: Piece): void {
  const { b, w, d, random } = p, places = Math.max(2, Math.round(w / 0.75)), seats = [-1, 1].flatMap((s) => Array.from({ length: places }, (_, i) => ({ s, i, k: random() }))).sort((q, o) => q.k - o.k);
  for (const { s, i } of seats.slice(0, Math.max(3, Math.round(places * 1.25)))) b.place([-w / 2 + (i + 0.5) * w / places + vary(random, 0, 0.05), 0, s * (d / 2 - 0.2)], s > 0 ? vary(random, 0, 9) : 180 + vary(random, 0, 9), () => {
    if (random() < 0.55) { book(p, 0.148, 0.21, 0.013, pick(random, ['#2f3d46', '#a4553c', '#cdb58c', p.palette.accent])); b.tube(p.paint({ finish: 'plastic', color: '#24272c' }), [[0.1, 0.004, -0.06], [0.11, 0.004, 0.08]], 0.004, { segments: 6 }); } else sheets(p, 0.21, 0.297, 3);
    if (random() < 0.6) b.place([0.17, 0, -0.07], random() * 360, () => mug(p, { finish: 'porcelain', color: pick(random, ['#efece4', '#3c4a55', p.palette.accent]) }));
  });
}

/** The front desk: a counter to lean on over a lower work top, timber slats across its face. */
function receptionDesk(p: Piece): void {
  const { b, w, d, h, item } = p, wood = timber(p), body = p.paint(wood), dark = p.paint(typeof item.panel === 'string' ? painted(item.panel) : { finish: 'paintedWood', color: '#33383a' }), stone = p.paint({ finish: 'honedStone', color: '#d9d5cb' }), z = d / 2, high = h - 0.03, work = 0.74;
  // Plinth, carcass, and slats standing proud of the dark board behind them.
  for (const [x0, z0, z1] of [[-w / 2 + 0.03, z - 0.18, z - 0.05], [w / 2 - 0.48, -z + 0.16, z - 0.2]] as const) b.box(p.paint(IRON), [x0, 0, z0], [w / 2 - 0.05, 0.07, z1], { skip: ['T', 'B'] });
  b.box(dark, [-w / 2, 0.07, z - 0.2], [w / 2, high, z - 0.024], { bevel: 0.002 });
  for (const s of [-1, 1]) b.box(body, [s > 0 ? w / 2 - 0.03 : -w / 2, 0, -z + 0.06], [s > 0 ? w / 2 : -w / 2 + 0.03, work, z - 0.2], EASED);
  const count = Math.round(w / 0.048), pitch = w / count;
  for (let i = 0; i < count; i++) b.box(body, [-w / 2 + i * pitch + 0.007, 0.075, z - 0.024], [-w / 2 + (i + 1) * pitch - 0.007, high - 0.004, z - 0.004], { ...LOOSE, bevel: 0.003, skip: ['N'], upright: true });
  b.box(stone, [-w / 2 - 0.015, high, z - 0.32], [w / 2 + 0.015, h, z + 0.012], { bevel: 0.003 });
  b.box(p.paint({ finish: 'plywood', color: '#d8c6a6' }), [-w / 2 + 0.03, work - 0.025, -z], [w / 2 - 0.03, work, z - 0.2], EASED);
  b.box(body, [w / 2 - 0.5, 0.07, -z + 0.12], [w / 2 - 0.06, work - 0.025, z - 0.2], { bevel: 0.002, skip: ['N'] });
  b.place([0, 0, 0], 180, () => { for (let i = 0; i < 3; i++) front(p, body, -w / 2 + 0.06, 0.09 + i * 0.205, -w / 2 + 0.5, 0.29 + i * 0.205, z - 0.12, 'bar'); });
  b.place([-w * 0.14, work, -0.03], 180, () => { b.cylinder(p.paint(ALLOY), [0, 0, -0.04], [0, 0.27, -0.026], 0.014, { segments: 8 }); board(b, p.paint(ALLOY), [0, -0.04], 0.2, 0.15, 0.02, 0, 0.008, { bake: false, corners: 2 }); b.place([0, 0.3, 0], 0, () => display(p, 0.5, 0.29), { pitch: -5 }); b.place([0, 0, 0.17], 0, () => keyboard(p, { w: 0.36 })); b.place([0.25, 0, 0.17], 4, () => mouse(p)); });
}

/** Two rows of low drawers on castors to slide under a desk. */
function pedestal(p: Piece): void {
  const { b, w, d, h } = p, shell = p.paint(p.own('paint', '#e2e1db')), y = 0.055;
  castors(p, w, d, y);
  b.box(shell, [-w / 2, y, -d / 2], [w / 2, h, d / 2 - 0.018], { bevel: 0.004 });
  let from = y + 0.004;
  for (const share of [0.46, 0.3, 0.24]) { const to = from + (h - y - 0.008) * share; front(p, shell, -w / 2 + 0.002, from, w / 2 - 0.002, to, d / 2 - 0.018, 'edge', IRON, { at: 0.94, long: 0.2 }); from = to; }
  if (p.item.cushion === true) pad(b, p.paint({ finish: 'wool', color: p.palette.accent }), [0, h + 0.022, 0], [w, 0.05, d], { corner: 7 });
}

export const desks: PieceSet = {
  'writing-desk': { size: [1.2, 0.75, 0.6], build: writingDesk },
  'standing-desk': { size: [1.4, 1.68, 0.7], build: standingDesk },
  'office-desk': { size: [1.6, 0.74, 0.8], build: officeDesk },
  'desk-set': { size: [1.3, 0.5, 0.62], mount: 'top', build: deskSet },
  'conference-table': { size: [2.8, 0.74, 1.2], build: conferenceTable },
  'meeting-set': { size: [2.6, 0.1, 1.1], mount: 'top', build: meetingSet },
  'reception-desk': { size: [2.2, 1.08, 0.8], build: receptionDesk },
  'desk-pedestal': { size: [0.42, 0.56, 0.56], build: pedestal },
};
