import type { Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { mirror } from '../parts/d/shapes';
import { bit, blend, board, BRASS, chain, cloth, cord, enamel, front, IRON, letters, LOOSE, many, num, outward, paint, paper, RUBBER, screw, STEEL, str, TAU, texts, wheel, wood, words } from './make';

/** A spot welder: a grey column on a foot, two copper arms like the beak of a stork, a pedal, and a rubber mat with the two places where somebody has stood for years. */
function spotWelder(p: Piece): void {
  const { b, w, h, d } = p, grey = enamel(str(p.item.color, '#7d878c')), copper = p.paint({ finish: 'copper' }), back = -d / 2, cw = w * 0.52, cd = d * 0.34, top = h * 0.98, arm = h * 0.7;
  board(p, IRON, [-w * 0.34, 0, back], [w * 0.34, 0.05, back + d * 0.52], 0.006); board(p, grey, [-cw / 2, 0.05, back + 0.02], [cw / 2, top, back + 0.02 + cd], 0.02, true);
  const f = back + 0.02 + cd; board(p, enamel('#3b4247'), [-cw * 0.4, h * 0.79, f - 0.01], [cw * 0.4, h * 0.93, f + 0.012], 0.004);
  outward(b, [-cw * 0.16, h * 0.86, f + 0.012], () => { b.cylinder(p.paint(paper('#f2efe4')), [0, 0, 0], [0, 0.006, 0], 0.036, { segments: 20 }); b.cylinder(p.paint(BRASS), [0, 0, 0], [0, 0.004, 0], 0.041, { segments: 20 }); });
  bit(p, IRON, [-cw * 0.165, h * 0.86, f + 0.0182], [-cw * 0.155, h * 0.886, f + 0.0192]); for (const [x, c] of [[0.1, '#c0392b'], [0.24, '#2f8f5b']] as const) outward(b, [cw * x, h * 0.86, f + 0.012], () => b.cylinder(p.paint(enamel(c)), [0, 0, 0], [0, 0.014, 0], 0.013, { segments: 12 }));
  // The beak: the upper arm hangs on its hinge, the lower one is fixed; both end in a tip as thin as a pencil.
  const tip = f + d * 0.3; board(p, IRON, [-0.045, arm + 0.02, f - 0.02], [0.045, arm + 0.14, f + 0.06], 0.006); board(p, IRON, [-0.045, arm - 0.24, f - 0.02], [0.045, arm - 0.13, f + 0.05], 0.006);
  b.tube(copper, [[0, arm + 0.08, f + 0.03], [0, arm + 0.085, f + d * 0.18], [0, arm + 0.05, tip]], 0.017, { smooth: 5 }); b.tube(copper, [[0, arm - 0.185, f + 0.03], [0, arm - 0.185, f + d * 0.18], [0, arm - 0.13, tip]], 0.017, { smooth: 5 });
  b.cylinder(copper, [0, arm + 0.06, tip], [0, arm - 0.015, tip], 0.012, { top: 0.0045, segments: 10 }); b.cylinder(copper, [0, arm - 0.14, tip], [0, arm - 0.03, tip], 0.012, { top: 0.0045, segments: 10 });
  for (const s of [-1, 1]) cord(p, [[s * 0.03, arm + 0.1, f], [s * 0.075, arm + 0.02, f + 0.05], [s * 0.07, arm - 0.12, f + 0.05], [s * 0.03, arm - 0.18, f]], 0.009, paint('#26292b'));
  board(p, STEEL, [-0.055, 0.05, f + 0.1], [0.055, 0.066, f + 0.24], 0.004); b.cylinder(p.paint(IRON), [0, 0.05, f - 0.01], [0, 0.056, f + 0.12], 0.012, { segments: 8 });
  // The mat, and on it two footprints worn down to grey.
  const z0 = f + 0.26, z1 = d / 2; if (z1 - z0 > 0.12) { board(p, RUBBER, [-w / 2, 0, z0 - 0.02], [w / 2, 0.012, z1], 0.004); for (const s of [-1, 1]) { const ring = Array.from({ length: 18 }, (_, i): Vec3 => { const a = i / 18 * Math.PI * 2, r = Math.cos(a) > 0 ? 1 : 0.86; return [s * w * 0.17 + Math.cos(a) * 0.045 * r + s * 0.006, 0.0126, (z0 + z1) / 2 - Math.sin(a) * Math.min(0.13, (z1 - z0) * 0.44)]; }); b.polygon(p.paint({ finish: 'rubber', color: '#6d6f6e' }), ring, { bake: false }); } }
}

/** The seat of a landau on two beer crates: buttoned leather, one seam open with horsehair coming out. */
function coachSeat(p: Piece): void {
  const { b, w, h, d } = p, red = str(p.item.color, '#5e1c1f'), hide = p.paint({ finish: 'leather', color: red }), dark = p.paint({ finish: 'leather', color: blend(red, '#160808', 0.5) }), seat = h * 0.46, base = seat - 0.17;
  for (const s of [-1, 1]) {
    const cx = s * w * 0.27, half = w * 0.19, z0 = -d * 0.36, z1 = d * 0.34, slat = wood(s < 0 ? '#a9793f' : '#9c7442', 'pine');
    for (const [a, c] of [[z0, z0 + 0.012], [z1 - 0.012, z1]] as const) for (let i = 0; i < 3; i++) { const y = 0.006 + i * (base - 0.012) / 3; board(p, slat, [cx - half, y, a], [cx + half, y + (base - 0.012) / 3 - 0.012, c], 0.002); }
    for (const x of [-1, 1]) board(p, slat, [cx + x * half - 0.007, 0, z0 + 0.012], [cx + x * half + 0.007, base, z1 - 0.012], 0.002, true);
  }
  board(p, wood('#3d2618', 'walnut'), [-w / 2 + 0.02, base, -d / 2 + 0.05], [w / 2 - 0.02, base + 0.04, d / 2 - 0.02], 0.008);
  const soft = (u: number): number => Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 8))), n = 6, dent = (u: number, v: number, rows: number): number => { const a = Math.cos(u * n * Math.PI * 2) * 0.5 + 0.5, c = Math.cos(v * rows * Math.PI * 2) * 0.5 + 0.5; return a * c; };
  // Seat and back swell between their buttons.
  const sit = (u: number, v: number): Vec3 => [(u - 0.5) * (w - 0.05), base + 0.04 + 0.13 * soft(u) * soft(v) - 0.02 * dent(u, v, 2) * soft(u) * soft(v), d / 2 - 0.02 - v * (d - 0.16)];
  const lean = (u: number, v: number): Vec3 => { const y = v * (h - base - 0.03), arch = 1 - 0.16 * Math.pow(2 * u - 1, 4); return [(u - 0.5) * (w - 0.03) * (1 - 0.04 * v), base + 0.03 + y * arch, -d / 2 + 0.05 + 0.11 * soft(u) * soft(v * 0.96 + 0.02) - 0.022 * dent(u, v, 2) - v * 0.045]; };
  b.grid(hide, 48, 18, sit); b.grid(hide, 48, 18, lean); b.grid(dark, 24, 6, (u, v) => { const q = lean(1 - u, v); return [q[0], q[1], Math.min(q[2] - 0.004, -d / 2 + 0.05 - v * 0.045)]; });
  const at = (face: typeof sit, u: number, v: number, off: Vec3): void => { const q = face(u, v); b.box(dark, [q[0] - 0.009, q[1] - 0.009 + off[1], q[2] - 0.009 + off[2]], [q[0] + 0.009, q[1] + 0.009 + off[1], q[2] + 0.009 + off[2]], { ...LOOSE, bevel: 0.006 }); };
  for (let i = 1; i < n; i++) { at(sit, i / n, 0.5, [0, 0.002, 0]); at(lean, i / n, 0.5, [0, 0, 0.002]); }
  b.tube(dark, Array.from({ length: 25 }, (_, i): Vec3 => { const q = lean(i / 24, 1); return [q[0], q[1] + 0.004, q[2] + 0.004]; }), 0.011, { segments: 6 }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) screw(p, [s * (w / 2 - 0.035), base + 0.02, d / 2 - 0.019 - i * 0], 0.006);
  const hair = p.paint({ finish: 'wool', color: '#8a7350' }); for (let i = 0; i < 9; i++) { const x = -w * 0.33 + i * 0.012, l = 0.02 + p.random() * 0.03; b.tube(hair, [[x, base + 0.07, d / 2 - 0.028], [x + (p.random() - 0.5) * 0.02, base + 0.075 + l * 0.4, d / 2 + 0.006], [x + (p.random() - 0.5) * 0.03, base + 0.05 + (p.random() - 0.4) * 0.05, d / 2 + 0.012]], 0.0016, { segments: 3 }); }
}

/** The rear half of a cargo bike in a steel frame, its wheel on a drum set with real cobblestones. */
function cobbleDrum(p: Piece): void {
  const { b, w, h, d } = p, steel = p.paint(enamel('#4a5257')), r = 0.27, x0 = w * 0.12, y0 = r + 0.05, rw = Math.min(0.31, h * 0.29), wy = y0 + r + 0.035 + rw - 0.012, frameTone = p.paint(enamel(str(p.item.color, '#e8702a')));
  for (const s of [-1, 1]) { const z = s * (d / 2 - 0.03); board(p, enamel('#4a5257'), [-w / 2, 0, z - 0.03], [w / 2, 0.06, z + 0.03], 0.004); for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) board(p, enamel('#4a5257'), [x - 0.025, 0.06, z - 0.025], [x + 0.025, h * 0.8, z + 0.025], 0.003, true); board(p, enamel('#4a5257'), [-w / 2, h * 0.8 - 0.05, z - 0.02], [w / 2, h * 0.8, z + 0.02], 0.003); b.cylinder(steel, [x0, y0, z - s * 0.05], [x0, y0, z + s * 0.02], 0.05, { segments: 14 }); }
  for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) board(p, enamel('#4a5257'), [x - 0.025, 0, -d / 2 + 0.06], [x + 0.025, 0.05, d / 2 - 0.06], 0.004);
  // The drum and its stones.
  b.place([x0, y0, 0], 0, () => b.place([0, 0, 0], 0, () => {
    b.cylinder(p.paint(STEEL), [0, -0.17, 0], [0, 0.17, 0], r, { segments: 32 }); b.cylinder(steel, [0, -d / 2 + 0.04, 0], [0, d / 2 - 0.04, 0], 0.022, { segments: 10 });
    const stones = ['#77756f', '#8a877f', '#696a69', '#94907f'].map((c) => p.paint({ finish: 'honedStone', color: c })), n = b.quality > 0.7 ? 20 : 14; for (let i = 0; i < n; i++) for (const k of [-1, 0, 1]) { const a = (i + (k ? 0.5 : 0)) / n, q = r * Math.PI * 2 / n * 0.43; b.place([Math.cos(a * Math.PI * 2) * r, k * 0.11, Math.sin(a * Math.PI * 2) * r], -a * 360, () => b.box(stones[Math.floor(p.random() * 4)]!, [-0.01, -0.05, -q], [0.022 + p.random() * 0.012, 0.05, q], { bevel: 0.009 })); }
  }), { pitch: 90 });
  // The bike: wheel, stays, seat tube, saddle, motor.
  b.place([x0, wy, 0], 0, () => { wheel(p, rw - 0.03, { rim: 0.018, wide: 0.028, hub: 0.045, spokes: b.quality > 0.7 ? 16 : 8, surface: STEEL, spoke: 0.0022 }); b.lathe(p.paint(RUBBER), [0, 0, 0], Array.from({ length: 13 }, (_, i): [number, number] => { const a = i / 12 * Math.PI * 2; return [rw - 0.024 + Math.cos(a) * 0.024, Math.sin(a) * 0.024]; }), 36, 80); }, { pitch: 90 });
  const crank: Vec3 = [x0 - 0.42, wy - 0.02, 0], post: Vec3 = [x0 - 0.3, h - 0.09, 0], cut: Vec3 = [-w / 2 + 0.06, wy + 0.02, 0], up: Vec3 = [-w / 2 + 0.06, h * 0.8 - 0.02, 0];
  for (const s of [-1, 1]) { b.tube(frameTone, [[x0, wy, s * 0.06], [crank[0] + 0.05, crank[1], s * 0.04]], 0.011); b.tube(frameTone, [[x0, wy, s * 0.06], [post[0] - 0.025, h * 0.76, s * 0.022]], 0.009); }
  b.tube(frameTone, [crank, [post[0], h * 0.8, 0]], 0.019); b.tube(frameTone, [crank, cut], 0.026); b.tube(frameTone, [[post[0] - 0.022, h * 0.74, 0], up], 0.021); b.cylinder(p.paint(STEEL), [post[0], h * 0.79, 0], [post[0] + 0.006, h - 0.05, 0], 0.0135, { segments: 10 });
  outward(b, [crank[0], crank[1], -0.05], () => b.cylinder(p.paint(enamel('#2c3133')), [0, 0, 0], [0, 0.1, 0], 0.085, { segments: 22, bevel: 0.01 })); b.box(p.paint({ finish: 'leather', color: '#2a2320' }), [post[0] - 0.13, h - 0.055, -0.045], [post[0] + 0.12, h - 0.01, 0.045], { bevel: 0.018 }); b.box(p.paint({ finish: 'leather', color: '#2a2320' }), [post[0] + 0.02, h - 0.056, -0.085], [post[0] + 0.13, h - 0.008, 0.085], { bevel: 0.02 });
}

/** A rack in which wooden moulds stand on edge like loaves, each of them half a hull, waxed and golden. */
function mouldRack(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(1, Math.round(num(p.item.n, 6))), frameWood = wood('#8f6a42', 'pine'), pitch = (w - 0.08) / n, y = h * 0.24;
  for (const s of [-1, 1]) { for (const z of [-d / 2 + 0.025, d / 2 - 0.025]) board(p, frameWood, [s * (w / 2) - (s > 0 ? 0.045 : 0), 0, z - 0.025], [s * (w / 2) + (s > 0 ? 0 : 0.045), h * 0.72, z + 0.025], 0.003, true); }
  for (const z of [-d * 0.28, d * 0.28]) { board(p, frameWood, [-w / 2, y - 0.045, z - 0.03], [w / 2, y, z + 0.03], 0.003); } for (const z of [-d / 2 + 0.018, d / 2 - 0.018]) board(p, frameWood, [-w / 2, h * 0.66, z - 0.014], [w / 2, h * 0.72, z + 0.014], 0.003); for (const s of [-1, 1]) board(p, frameWood, [s > 0 ? w / 2 - 0.045 : -w / 2, y - 0.045, -d / 2 + 0.05], [s > 0 ? w / 2 : -w / 2 + 0.045, y, d / 2 - 0.05], 0.003);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.04 + pitch * (i + 0.5), tone = blend('#c98d45', '#e0b06a', p.random()), deep = pitch * 0.6, hh = (h - y) * (0.94 + p.random() * 0.06), half = d * 0.43, lean = (p.random() - 0.5) * 2.5;
    // Flat behind, round in front, blunt at the ends as a hull is.
    b.place([x, y, 0], 0, () => {
      board(p, wood(blend(tone, '#6b4726', 0.3)), [-deep * 0.62, 0, -half], [-deep * 0.4, hh, half], 0.004, true);
      const wax = p.paint({ finish: 'oak', color: tone, polish: 0.8 } as never); b.grid(wax, 14, 18, (u, v) => { const a = u * Math.PI, c = Math.cos(a), s = Math.sin(a), e = Math.min(1, 1.25 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * v - 1, 4)))); return [-deep * 0.4 + deep * 1.02 * Math.sqrt(s) * e, hh * (0.04 + 0.92 * v), c * half * 0.93 * (0.8 + 0.2 * e)]; });
    }, { roll: lean });
  }
}

/** A wall of small drawers, each with a brass knob and two labels: what is printed, and what is meant. */
function drawerWall(p: Piece): void {
  const { b, w, h, d } = p, columns = Math.round(num(p.item.columns, Math.max(4, Math.round(w / 0.13)))), rows = Math.round(num(p.item.rows, Math.max(4, Math.round(h / 0.107)))), base = 0.06, tone = str(p.item.color, '#9a7448'), t = 0.018, z = d / 2 - 0.02;
  board(p, wood(blend(tone, '#2c1c10', 0.25)), [-w / 2, 0, -d / 2], [w / 2, h, z - 0.012], 0.004, true); board(p, wood(tone), [-w / 2, h - t, -d / 2], [w / 2, h, d / 2 - 0.004], 0.003); board(p, wood(blend(tone, '#2c1c10', 0.35)), [-w / 2, 0, -d / 2], [w / 2, base - 0.01, d / 2 - 0.012], 0.003);
  const cw = (w - 0.02) / columns, ch = (h - t - base) / rows, woods = [0, 0.1, 0.2].map((k) => p.paint(wood(blend(tone, k > 0.1 ? '#5b3f22' : '#d9b27c', k)))), card = p.paint(paper('#efe8d2')), pencil = p.paint(paper('#d6d2c4')), ink = p.paint(paper('#4a4740')), brass = p.paint(BRASS), near = b.quality > 0.7, out = Math.floor(p.random() * columns * rows);
  for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) {
    const x = -w / 2 + 0.01 + cw * (i + 0.5), y = base + ch * (j + 0.5), pull = i * rows + j === out ? 0.0 : 0, zf = z + pull;
    b.box(woods[Math.floor(p.random() * 3)]!, [x - cw / 2 + 0.003, y - ch / 2 + 0.003, z - 0.014], [x + cw / 2 - 0.003, y + ch / 2 - 0.003, zf], { bevel: near ? 0.002 : 0, bake: false });
    b.quad(card, [x - cw * 0.3, y + ch * 0.12, zf + 0.0006], [cw * 0.6, 0, 0], [0, ch * 0.2, 0], { bake: false }); b.quad(pencil, [x - cw * 0.26, y - ch * 0.1, zf + 0.0006], [cw * 0.5, 0, 0], [0, ch * 0.16, 0], { bake: false });
    if (near) b.quad(ink, [x - cw * 0.24, y + ch * 0.2, zf + 0.001], [cw * (0.25 + p.random() * 0.2), 0, 0], [0, ch * 0.045, 0], { bake: false });
    b.box(brass, [x - 0.008, y - ch * 0.34, zf], [x + 0.008, y - ch * 0.34 + 0.013, zf + 0.014], { ...LOOSE, bevel: near ? 0.004 : 0 });
  }
}

/** A door taken off its rail, with every number that has ever left through it, crossed out in chalk, and a date at the foot. */
function chalkDoor(p: Piece): void {
  const { b, w, h, d } = p, n = Math.round(num(p.item.n, 212)), white = str(p.item.color, '#e4e2da'), planks = Math.max(3, Math.round(h / 0.24)), z = d / 2 - 0.012;
  board(p, IRON, [-w / 2, 0, -d / 2], [w / 2, h, z - 0.012], 0.002, true); for (let i = 0; i < planks; i++) board(p, enamel(blend(white, '#b9b6ab', i % 3 * 0.09)), [-w / 2 + 0.012, h * i / planks + 0.003, z - 0.014], [w / 2 - 0.012, h * (i + 1) / planks - 0.003, z], 0.003);
  // The numbers in rows as people wrote them, in blue chalk so that they can be read on white; a line through each one.
  const columns = Math.max(6, Math.round(Math.sqrt(n * (w - 0.2) / (h * 0.8) * 0.62))), rows = Math.ceil(n / columns), cw = (w - 0.2) / columns, ch = h * 0.8 / rows, chalk = '#3f5f86', y1 = h * 0.96;
  const lines = Array.from({ length: rows }, (_, j) => Array.from({ length: Math.min(columns, n - j * columns) }, (_, i) => String(j * columns + i + 1)));
  for (const [j, line] of lines.entries()) line.forEach((said, i) => {
    const x = -w / 2 + 0.1 + cw * (i + 0.5) + (p.random() - 0.5) * cw * 0.12, y = y1 - ch * (j + 0.5) + (p.random() - 0.5) * ch * 0.14, size = Math.min(ch * 0.52, cw * 0.3) * (0.92 + p.random() * 0.16);
    if (b.quality > 0.55) letters(p, { finish: 'plaster', color: chalk }, said, [x, y, z + 0.0012], size, { thick: 0.11 });
    const lean = (p.random() - 0.5) * size * 0.5, half = size * (0.4 + said.length * 0.32); b.polygon(p.paint({ finish: 'plaster', color: '#b4473a' }), [[x - half, y - lean - size * 0.05, z + 0.002], [x + half, y + lean - size * 0.05, z + 0.002], [x + half, y + lean + size * 0.05, z + 0.002], [x - half, y - lean + size * 0.05, z + 0.002]], { bake: false });
  });
  letters(p, { finish: 'plaster', color: chalk }, str(p.item.text, '3 July'), [0, h * 0.07, z + 0.0012], h * 0.05, { thick: 0.12 });
}

/** A round enamel sign on two chains that says one thing on one side and the opposite on the other. It hangs from the ceiling; the round itself is `w` wide. */
function hungSign(p: Piece): void {
  const { b, w, h } = p, foot = p.ceiling - h, [first, second] = [0, 1].map((i) => texts(p.item.text, ['Yes', 'No'])[i] ?? '') as [string, string], [one, two] = [str(p.item.color, '#2c7a4b'), str(p.item.back, '#b3312a')], r = w / 2, t = 0.006;
  b.place([0, foot + r, 0], num(p.item.turned, 0) ? 180 : 0, () => {
    for (const [s, tone, said] of [[1, one, first], [-1, two, second]] as const) b.place([0, 0, 0], s > 0 ? 0 : 180, () => {
      outward(b, [0, 0, 0], () => { b.lathe(p.paint(enamel(tone)), [0, 0, 0], [[r, 0], [r, t * 0.7], [r - 0.006, t], [0, t]], 40, 40); b.lathe(p.paint(enamel('#f1efe6')), [0, 0, 0], [[r - 0.018, t], [r - 0.019, t + 0.0009], [r - 0.03, t + 0.0009], [r - 0.031, t]], 40, 40); });
      letters(p, enamel('#f1efe6'), said, [0, 0, t + 0.0012], Math.min(w * 0.4, w * 0.95 / Math.max(2, said.length)), { thick: 0.17 });
    });
  });
  for (const s of [-1, 1]) { const x = s * r * 0.62, y = r + Math.sqrt(r * r - x * x) - 0.02; chain(p, [[x, foot + y, 0], [x, foot + h, 0]], 0.036); }
}

/** An iron stand for music, and on it what is read from it now: a sheet with staves, or a laptop. */
function musicStand(p: Piece): void {
  const { b, w, h, d } = p, iron = p.paint(IRON), desk = h * 0.8;
  b.cylinder(iron, [0, 0.12, 0], [0, desk, 0], 0.012, { segments: 10 }); outward(b, [0, desk * 0.66, 0.01], () => b.cylinder(p.paint(BRASS), [0, 0, 0], [0, 0.03, 0], 0.012, { segments: 10 }));
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + Math.PI / 6, r = Math.min(w, d) * 0.48; b.tube(iron, [[0, 0.3, 0], [Math.cos(a) * r * 0.5, 0.18, Math.sin(a) * r * 0.5], [Math.cos(a) * r, 0.008, Math.sin(a) * r]], 0.008, { smooth: 4 }); }
  b.place([0, desk, -0.02], 0, () => {
    const hh = h - desk + 0.015; for (const y of [0, 0.5, 1]) b.box(iron, [-w * 0.46, y * hh - 0.006, -0.008], [w * 0.46, y * hh + 0.006, 0], LOOSE); for (let i = 0; i <= 6; i++) b.box(iron, [-w * 0.46 + i * w * 0.92 / 6 - 0.004, 0, -0.006], [-w * 0.46 + i * w * 0.92 / 6 + 0.004, hh, -0.002], LOOSE);
    b.box(iron, [-w * 0.48, -0.012, -0.008], [w * 0.48, -0.004, 0.06], LOOSE); b.box(iron, [-w * 0.48, -0.012, 0.055], [w * 0.48, 0.012, 0.06], LOOSE);
    const sw = w * 0.42, sh = hh * 1.0; b.quad(p.paint(paper('#f3eedd')), [-w * 0.42, 0, 0.004], [sw, 0, 0], [0, sh, 0.004], { bake: false }); const ink = p.paint(paper('#3a362f')); for (let k = 0; k < 4; k++) for (let i = 0; i < 5; i++) b.quad(ink, [-w * 0.4, sh * (0.12 + k * 0.22) + i * 0.007, 0.0065], [sw * 0.9, 0, 0], [0, 0.0012, 0], { bake: false }); for (let i = 0; i < 14; i++) b.box(ink, [-w * 0.39 + (i % 7) * sw * 0.12, sh * (0.13 + Math.floor(i / 4) * 0.22) + p.random() * 0.02, 0.0066], [-w * 0.39 + (i % 7) * sw * 0.12 + 0.007, sh * (0.13 + Math.floor(i / 4) * 0.22) + 0.026, 0.0074], LOOSE);
    b.box(p.paint({ finish: 'brushedSteel', color: '#b9bcbf' }), [0.02, 0, 0.002], [w * 0.44, sh * 0.86, 0.012], { ...LOOSE, bevel: 0.003 }); b.quad(p.paint({ finish: 'gloss', color: '#1d2a33' }), [0.03, 0.01, 0.0125], [w * 0.44 - 0.04, 0, 0], [0, sh * 0.86 - 0.02, 0], { bake: false }); for (let i = 0; i < 7; i++) b.quad(p.paint({ finish: 'gloss', color: ['#8fd0b0', '#d9d4c3', '#e0a45c'][i % 3]! }), [0.038 + (i % 3) * 0.012, sh * 0.76 - i * sh * 0.1, 0.013], [w * (0.12 + p.random() * 0.16), 0, 0], [0, 0.004, 0], { bake: false });
  }, { pitch: -14 });
}

/** The outline of something that fell, drawn on the floor in chalk, with a small numbered card beside it. */
function chalkOutline(p: Piece): void {
  const { b, w, d } = p, line = p.paint({ finish: 'plaster', color: str(p.item.color, '#f1eee4') }), r = Math.min(w, d) * 0.3, cx = -w * 0.12;
  const ring = (x: number, z: number, rx: number, rz: number, from: number, to: number): Vec3[] => Array.from({ length: 22 }, (_, i) => { const a = (from + (to - from) * i / 21) * Math.PI / 180, k = 1 + (p.random() - 0.5) * 0.03; return [x + Math.cos(a) * rx * k, 0.001, z - Math.sin(a) * rz * k]; });
  const draw = (path: Vec3[]): void => { for (let i = 0; i + 1 < path.length; i++) { const [a, c] = [path[i]!, path[i + 1]!], l = Math.hypot(c[0] - a[0], c[2] - a[2]) || 1, nx = -(c[2] - a[2]) / l * 0.004, nz = (c[0] - a[0]) / l * 0.004; b.polygon(line, [[a[0] - nx, 0.001, a[2] - nz], [a[0] + nx, 0.001, a[2] + nz], [c[0] + nx, 0.001, c[2] + nz], [c[0] - nx, 0.001, c[2] - nz]], { bake: false }); } };
  draw([[cx - r, 0.001, -r], [cx - r * 0.92, 0.001, r], [cx + r * 0.92, 0.001, r], [cx + r, 0.001, -r], [cx - r, 0.001, -r]]); draw(ring(cx + r * 0.95, 0, r * 0.62, r * 0.6, 88, -88)); draw(ring(cx + r * 0.95, 0, r * 0.36, r * 0.34, 84, -84));
  b.place([w * 0.36, 0, d * 0.2], -14, () => { const card = p.paint(paper('#f0c93a')); b.polygon(card, [[-0.035, 0, 0.025], [0.035, 0, 0.025], [0.035, 0.07, 0], [-0.035, 0.07, 0]], { bake: false }); b.polygon(card, [[0.035, 0, -0.025], [-0.035, 0, -0.025], [-0.035, 0.07, 0], [0.035, 0.07, 0]], { bake: false }); b.place([0, 0.035, 0.0135], 0, () => letters(p, paper('#26231c'), '1', [0, 0, 0], 0.04, { thick: 0.16 }), { pitch: -19.6 }); });
}

/** A ring of red rubber on a nail, with one place where it has stopped being round. */
function ringOnNail(p: Piece): void {
  const { b, w, h, d } = p, r = w * 0.44, y = h - 0.03 - r, z = -d / 2 + 0.018, n = 44;
  b.tube(p.paint({ finish: 'rubber', color: str(p.item.color, '#a8402c') }), Array.from({ length: n }, (_, i): Vec3 => { const a = i / n * Math.PI * 2, q = r * Math.min(1, 0.93 / Math.max(0.01, Math.cos(a - 5.3))); return [Math.cos(a) * q, y + Math.sin(a) * q, z]; }), 0.0055, { segments: 7, closed: true });
  outward(b, [0, y + r - 0.009, -d / 2], () => { b.cylinder(p.paint(IRON), [0, 0, 0], [0, 0.034, 0], 0.0022, { segments: 7 }); b.cylinder(p.paint(IRON), [0, 0.034, 0], [0, 0.036, 0], 0.005, { segments: 8 }); });
}

/** A long table whose top was once the side of a removal van: old varnish, bare where arms lie, and half a word along the front edge. */
function vanTable(p: Piece): void {
  const { b, w, h, d } = p, red = str(p.item.color, '#7c2f28'), t = 0.075, legs = Math.max(2, Math.round(w / 1.7) + 1), iron = p.paint(IRON);
  board(p, enamel(red), [-w / 2, h - t, -d / 2], [w / 2, h - 0.004, d / 2], 0.004); for (let i = 0; i < 5; i++) board(p, wood(blend('#a8703f', '#7a4a2b', i % 2 * 0.4 + p.random() * 0.2), 'cherry'), [-w / 2 + 0.006, h - 0.02, -d / 2 + 0.006 + i * (d - 0.012) / 5], [w / 2 - 0.006, h, -d / 2 + 0.006 + (i + 1) * (d - 0.012) / 5 - 0.0015], 0.0015);
  letters(p, enamel('#ecd9a8'), str(p.item.text, 'REMOV'), [w * 0.22, h - 0.02 - (t - 0.02) / 2, d / 2 + 0.0012], 0.046, { thick: 0.17 });
  for (let i = 0; i < legs; i++) { const x = -w / 2 + 0.22 + i * (w - 0.44) / (legs - 1); for (const s of [-1, 1]) b.tube(iron, [[x, h - t, s * d * 0.2], [x, 0.01, s * d * 0.38]], 0.017, { segments: 8 }); b.cylinder(iron, [x, h * 0.3, -d * 0.33], [x, h * 0.3, d * 0.33], 0.011, { segments: 7 }); board(p, IRON, [x - 0.025, h - t - 0.008, -d * 0.42], [x + 0.025, h - t, d * 0.42], 0.002); }
}

/** A freezer chest from a fair: two sliding lids of glass, and on its front twelve kinds of ices that the sun has nearly taken away. */
function icesChest(p: Piece): void {
  const { b, w, h, d } = p, white = enamel(str(p.item.color, '#eceeea')), steel = p.paint(STEEL), y = h - 0.07, z = d / 2;
  board(p, IRON, [-w / 2 + 0.03, 0, -d / 2 + 0.03], [w / 2 - 0.03, 0.07, z - 0.04], 0.004); board(p, white, [-w / 2, 0.06, -d / 2], [w / 2, y, z - 0.01], 0.02); for (const [a, c, e, f] of [[-w / 2, w / 2, -d / 2, -d / 2 + 0.05], [-w / 2, w / 2, z - 0.06, z - 0.01], [-w / 2, -w / 2 + 0.05, -d / 2 + 0.05, z - 0.06], [w / 2 - 0.05, w / 2, -d / 2 + 0.05, z - 0.06]] as const) b.box(steel, [a, y, e], [c, h - 0.012, f], { bevel: 0.006 });
  for (const s of [-1, 1]) { const x0 = s < 0 ? -w / 2 + 0.05 : -0.05, x1 = s < 0 ? 0.05 : w / 2 - 0.05, lift = h - 0.03 + (s > 0 ? 0.012 : 0); b.box(p.paint({ finish: 'gloss', color: '#c9dcdf' }), [x0, lift, -d / 2 + 0.05], [x1, lift + 0.008, z - 0.06], { bevel: 0.002 }); b.box(steel, [s < 0 ? x1 - 0.035 : x0 + 0.01, lift + 0.008, -0.09], [s < 0 ? x1 - 0.01 : x0 + 0.035, lift + 0.018, 0.09], { ...LOOSE, bevel: 0.003 }); }
  const tones = ['#c98a86', '#d9c48f', '#a9bfa0', '#9cb3c0', '#cfa9b8', '#b99c82'], face = z - 0.0088, cw = w * 0.86 / 6;
  b.quad(p.paint(paper('#dfe3dc')), [-w * 0.45, h * 0.24, face - 0.0006], [w * 0.9, 0, 0], [0, h * 0.5, 0], { bake: false });
  for (let i = 0; i < 12; i++) { const x = -w * 0.43 + cw * (i % 6 + 0.5), y0 = h * (i < 6 ? 0.52 : 0.28), tone = p.paint(paper(tones[(i * 5 + Math.floor(i / 6)) % 6]!)), r = 0.026; b.polygon(tone, Array.from({ length: 14 }, (_, k): Vec3 => { const a = Math.PI * k / 13; return [x + Math.cos(a) * r, y0 + 0.07 + Math.sin(a) * r * 1.1, face]; }).concat([[x - r, y0 + 0.02, face], [x + r, y0 + 0.02, face]]), { bake: false }); b.quad(p.paint(paper('#c3a97a')), [x - 0.006, y0, face], [0.012, 0, 0], [0, 0.021, 0], { bake: false }); }
  b.quad(p.paint(paper('#f3eccf')), [-w * 0.2, h * 0.79, face], [w * 0.4, 0, 0], [0, 0.07, 0], { bake: false }); letters(p, paper('#33302a'), str(p.item.text, 'Not for eating'), [0, h * 0.79 + 0.035, face + 0.001], 0.032, { thick: 0.12 });
}

/** One rubber glove, a left one, pinned to a board as others pin butterflies. */
function pinnedGlove(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2 + 0.014, yellow = p.paint({ finish: 'rubber', color: str(p.item.color, '#e8bf2c') }), k = h * 0.72, y0 = -k * 0.5 + h / 2;
  board(p, wood('#b98d5b', 'pine'), [-w / 2, 0, -d / 2], [w / 2, h, z], 0.003); b.quad(p.paint(paper('#efe9da')), [-w * 0.44, h * 0.04, z + 0.0006], [w * 0.88, 0, 0], [0, h * 0.92, 0], { bake: false });
  // The back of a left hand: the thumb points to the right.
  const flat = (from: Vec3, to: Vec3, r: number, end = r): void => { b.tube(yellow, [from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, from[2] + 0.004], to], r, { segments: 9, smooth: 3, taper: (t) => 1 + (end / r - 1) * t }); };
  const palm = k * 0.17, gz = z + 0.012; b.box(yellow, [-palm, y0 + k * 0.28, z + 0.002], [palm, y0 + k * 0.6, z + 0.024], { bevel: 0.01 }); b.box(yellow, [-palm * 0.82, y0, z + 0.002], [palm * 0.82, y0 + k * 0.32, z + 0.02], { bevel: 0.008 }); b.box(yellow, [-palm * 0.92, y0 - 0.004, z + 0.002], [palm * 0.92, y0 + 0.012, z + 0.023], { bevel: 0.005 });
  for (const [x, l, lean] of [[-0.75, 0.29, -0.04], [-0.26, 0.37, -0.01], [0.26, 0.4, 0.01], [0.74, 0.34, 0.04]] as const) flat([x * palm, y0 + k * 0.57, gz], [x * palm + lean * k, y0 + k * (0.57 + l), gz], palm * 0.235, palm * 0.19); flat([palm * 0.7, y0 + k * 0.36, gz], [palm * 1.75, y0 + k * 0.6, gz], palm * 0.27, palm * 0.21);
  for (const [x, y] of [[0, 0.45], [0, 0.1]] as const) b.box(p.paint(enamel('#b3312a')), [x - 0.004, y0 + k * y - 0.004, z + 0.02], [x + 0.004, y0 + k * y + 0.004, z + 0.034], { ...LOOSE, bevel: 0.003 });
}

/** Crates with lids in a row, two high at the back, each with a red sticker and a number in chalk, half under a tarpaulin. They are full of dry sand. */
function sandCrates(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(1, Math.round(num(p.item.n, Math.round(w / 0.62)))), cw = w / n, grey = str(p.item.color, '#8b9092'), ch = h * 0.47, rows = 2, cd = d / rows; let count = Math.round(num(p.item.first, 1));
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) for (let k = 0; k <= (r === 0 ? 1 : 0); k++) {
    if (k === 1 && i === n - 1 && n > 2) continue;
    const x = -w / 2 + cw * (i + 0.5) + (p.random() - 0.5) * 0.02, z = -d / 2 + cd * (r + 0.5), y = k * ch, tone = enamel(blend(grey, '#6f7476', p.random() * 0.3)), hw = cw * 0.46, hd = cd * 0.46;
    board(p, tone, [x - hw * 0.95, y, z - hd * 0.95], [x + hw * 0.95, y + ch * 0.86, z + hd * 0.95], 0.012); board(p, tone, [x - hw, y + ch * 0.84, z - hd], [x + hw, y + ch - 0.004, z + hd], 0.008); for (const s of [-1, 1]) bit(p, IRON, [x + s * hw * 0.55 - 0.02, y + ch * 0.68, z + hd * 0.95], [x + s * hw * 0.55 + 0.02, y + ch * 0.92, z + hd + 0.008]);
    const f = z + hd * 0.95 + 0.0012; b.quad(p.paint(paper('#c23a2c')), [x + hw * 0.2, y + ch * 0.3, f], [0.09, 0, 0], [0, 0.09, 0], { bake: false }); letters(p, { finish: 'plaster', color: '#efece2' }, String(count++), [x - hw * 0.35, y + ch * 0.4, f], 0.09, { thick: 0.11 });
  }
  // The tarpaulin lies over the upper row and hangs down behind and before it.
  const cover = p.paint(cloth(str(p.item.cover, '#51666a'), 'canvas')), at = (u: number, v: number): Vec3 => { const x = (u - 0.5) * w * 0.62 - w * 0.17, l = v * (cd + ch * 0.9 + 0.12), top = ch * 2 + 0.012, fold = 0.008 * Math.sin(u * 37) + 0.006 * Math.sin(u * 19 + 2); return l < 0.06 ? [x, top - 0.06 + l, -d / 2 + 0.004] : l < 0.06 + cd ? [x, top + 0.004 + fold * 0.4, -d / 2 + l - 0.06] : [x, Math.max(ch * 1.1, top - (l - 0.06 - cd)), -d / 2 + cd + 0.014 + Math.abs(fold)]; };
  b.grid(cover, 40, 16, (u, v) => at(1 - u, v)); b.grid(cover, 40, 16, (u, v) => { const q = at(u, v); return [q[0], q[1] - 0.003, q[2] - 0.002]; });
}

/** A carriage lamp of brass with four bevelled panes, a chimney and a ring to carry it by. */
function carriageLamp(p: Piece): void {
  const { b, w, h, d } = p, brass: ReturnType<typeof paint> = { finish: 'brass', color: str(p.item.color, '#a9813a') }, r = Math.min(w, d) * 0.36, y0 = h * 0.16, y1 = h * 0.6, gold = p.paint(brass);
  b.lathe(gold, [0, 0, 0], [[r * 0.7, 0], [r * 0.78, h * 0.02], [r * 0.3, h * 0.06], [r * 0.34, h * 0.1], [r * 1.15, y0 - 0.006], [r * 1.18, y0], [0, y0]], 24, 40);
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) b.box(gold, [sx * r - 0.005, y0, sz * r - 0.005], [sx * r + 0.005, y1, sz * r + 0.005], { bevel: 0.002 });
  const glass = p.paint({ finish: 'gloss', color: '#dfe6df' }, 'glass'); for (let i = 0; i < 4; i++) b.place([0, 0, 0], i * 90, () => b.quad(glass, [-r + 0.005, y0 + 0.004, r], [r * 2 - 0.01, 0, 0], [0, y1 - y0 - 0.008, 0], { bake: false }));
  b.cylinder(p.paint(paper('#f0e8cf')), [0, y0, 0], [0, y0 + (y1 - y0) * 0.55, 0], r * 0.22, { segments: 12 }); b.lathe(gold, [0, 0, 0], [[r * 1.5, y1 - 0.002], [r * 1.5, y1 + 0.006], [r * 1.34, y1 + 0.012], [r * 0.7, h * 0.72], [r * 0.52, h * 0.74], [r * 0.52, h * 0.8], [r * 0.74, h * 0.81], [r * 0.4, h * 0.87], [0, h * 0.88]], 26, 34);
  b.tube(gold, Array.from({ length: 20 }, (_, i): Vec3 => { const a = i / 20 * Math.PI * 2, q = h * 0.06; return [Math.cos(a) * q, h * 0.935 + Math.sin(a) * q, 0]; }), 0.003, { segments: 6, closed: true });
}

/** Tickets of a ghost train, torn and stuck together again, on a nail; they run down the wall into a basket. */
function ticketRoll(p: Piece): void {
  const { b, w, h, d } = p, back = -d / 2, pink = str(p.item.color, '#e6a58f'), n = 34, tw = Math.min(0.055, w * 0.2), basket = p.paint(wood('#a98452', 'pine')), top = h - 0.05;
  b.cylinder(p.paint(IRON), [0, top, back], [0, top, back + 0.06], 0.003, { segments: 6 }); b.place([0, top, back + 0.03], 0, () => b.place([0, 0, 0], 90, () => outward(b, [0, 0, -tw / 2], () => b.cylinder(p.paint(paper(pink)), [0, 0, 0], [0, tw, 0], 0.036, { segments: 20 }))));
  for (let i = 0; i < n; i++) { const y1 = top - 0.02 - i * (top - 0.17) / n, y0 = top - 0.02 - (i + 1) * (top - 0.17) / n + 0.0015, z = (y: number): number => back + 0.05 + 0.012 * Math.sin(y * 7) + (1 - y / top) * 0.05, x = 0.006 * Math.sin(i * 0.5); b.quad(p.paint(paper(blend(pink, '#f3ead2', i % 3 * 0.25))), [x - tw / 2, y0, z(y0)], [tw, 0, 0], [0, y1 - y0, z(y1) - z(y0)], { bake: false }); b.quad(p.paint(paper('#5b5548')), [x - tw * 0.36, (y0 + y1) / 2, z((y0 + y1) / 2) + 0.0008], [tw * (0.35 + p.random() * 0.35), 0, 0], [0, 0.0025, 0], { bake: false }); }
  const r = Math.min(w, d) * 0.44, cz = back + r + 0.02; for (let k = 0; k < 7; k++) b.tube(basket, Array.from({ length: 24 }, (_, i): Vec3 => { const a = i / 24 * Math.PI * 2, q = r * (0.8 + 0.2 * k / 6) + (i % 2 ? 0.003 : -0.003) * (k % 2 ? 1 : -1); return [Math.cos(a) * q, 0.012 + k * 0.034, cz + Math.sin(a) * q]; }), 0.013, { segments: 5, closed: true });
  b.cylinder(basket, [0, 0, cz], [0, 0.012, cz], r * 0.8, { segments: 20 }); for (let i = 0; i < 7; i++) { const a = p.random() * 6, q = r * 0.35; b.box(p.paint(paper(blend(pink, '#f3ead2', p.random() * 0.6))), [Math.cos(a) * q - 0.05, 0.14 + i * 0.008, cz + Math.sin(a) * q - 0.025], [Math.cos(a) * q + 0.05, 0.1405 + i * 0.008, cz + Math.sin(a) * q + 0.025], LOOSE); }
}

/** A post at which a bicycle charges: a slim steel column, a colored cap, a lamp and a loop of cable. */
function chargePost(p: Piece): void {
  const { b, w, h, d } = p, tone = str(p.item.color, '#e8702a'), cw = w * 0.42, cd = d * 0.6;
  board(p, IRON, [-w * 0.4, 0, -d / 2], [w * 0.4, 0.012, d / 2], 0.003); board(p, enamel('#e9e7df'), [-cw / 2, 0.012, -cd / 2], [cw / 2, h - 0.07, cd / 2], 0.012, true); board(p, enamel(tone), [-cw / 2 - 0.004, h - 0.07, -cd / 2 - 0.004], [cw / 2 + 0.004, h, cd / 2 + 0.004], 0.012);
  board(p, enamel('#2a2f32'), [-cw * 0.34, h * 0.76, cd / 2 - 0.004], [cw * 0.34, h * 0.86, cd / 2 + 0.004], 0.002); b.quad(p.paint({ finish: 'gloss', color: '#7fd09a' }), [-cw * 0.2, h * 0.8, cd / 2 + 0.0046], [cw * 0.4, 0, 0], [0, 0.008, 0], { bake: false });
  board(p, IRON, [-cw * 0.2, h * 0.6, cd / 2 - 0.004], [cw * 0.2, h * 0.66, cd / 2 + 0.03], 0.004); cord(p, Array.from({ length: 34 }, (_, i): Vec3 => { const a = i / 33 * Math.PI * 4 + Math.PI / 2, r = h * 0.12; return [Math.cos(a) * r * 0.62, h * 0.5 + Math.sin(a) * r, cd / 2 + 0.012 + i * 0.0009]; }), 0.007, RUBBER, 2);
}

/** Painted edges for a straight flight: a band along the front of each of its `n` steps, and with `text` a chip and its date in chalk on each. It is as high and as deep as the whole flight; the lowest step is at the front. */
function stepEdges(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(1, Math.round(num(p.item.n, 7))), tone = str(p.item.color, '#e8702a'), going = d / n, rise = h / n;
  for (let i = 0; i < n; i++) { const y = rise * (i + 1), z = d / 2 - going * i; for (let k = 0; k < 9; k++) { const x0 = -w / 2 + w * k / 9, worn = p.random(); b.quad(p.paint(paint(blend(tone, '#a39c90', worn > 0.7 ? 0.45 : worn * 0.25))), [x0, y + 0.0015, z], [w / 9, 0, 0], [0, 0, -0.05], { bake: false }); b.quad(p.paint(paint(blend(tone, '#a39c90', worn > 0.8 ? 0.5 : worn * 0.2))), [x0, y - 0.035, z + 0.002], [w / 9, 0, 0], [0, 0.0365, 0], { bake: false }); }
    // What this step has taken, and when.
    const said = texts(p.item.text, [])[i]; if (!said) continue;
    const x = (((i * 5) % 7) / 6 - 0.5) * w * 0.66, chip = p.paint({ finish: 'honedStone', color: '#5d5850' }), r = 0.05 + p.random() * 0.03, ring = Array.from({ length: 9 }, (_, k): Vec3 => { const a = Math.PI * k / 8, q = r * (0.75 + p.random() * 0.4); return [x + Math.cos(a) * q, y + 0.0024, z - Math.sin(a) * q * 0.8]; });
    b.polygon(chip, ring, { bake: false }); b.quad(chip, [x - r * 0.8, y - 0.03, z + 0.003], [r * 1.6, 0, 0], [0, 0.032, 0], { bake: false });
    b.place([x + 0.24, y + 0.0024, z - going * 0.5], (p.random() - 0.5) * 8, () => b.place([0, 0, 0], 0, () => letters(p, { finish: 'plaster', color: '#f2efe6' }, said, [0, 0, 0], 0.075, { thick: 0.12 }), { pitch: -90 }));
  }
}

/** A mark on a test track: a line of worn paint across it, and how far it is, to read as one rides toward it from the front. */
function trackMark(p: Piece): void {
  const { b, w, d } = p, tone = str(p.item.color, '#ece8dc'), ground = str(p.item.ground, '#8f908c'), n = 24, said = str(p.item.text, '5 m');
  for (let k = 0; k < n; k++) b.quad(p.paint(paint(blend(tone, ground, p.random() * 0.45))), [-w / 2 + w * k / n, 0.004, -d / 2 + 0.07], [w / n, 0, 0], [0, 0, -0.07], { bake: false });
  b.place([0, 0.008, d * 0.12], 0, () => b.place([0, 0, 0], 0, () => letters(p, paint(tone), said, [0, 0, 0], Math.min(d * 0.55, w * 1.1 / said.length), { thick: 0.13 }), { pitch: -90 }));
}

/** The cash window of a ghost train, saved from a fair: painted boards with a rounded head, six colored bulbs round a small window, a shutter pushed up as high as a sandwich. `text` is over it, `lit` false puts the bulbs out. */
function ghostHatch(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, board3 = str(p.item.color, '#7d2f2a'), cream = '#f0dfb4', gold = '#d9a441', said = texts(p.item.text, ['GHOST TRAIN', 'ONE RIDE']), arch = h * 0.17, foot = h - arch, face = z + 0.024;
  const outline = (inset: number, up = 0): (readonly [number, number])[] => { const x = w / 2 - inset, top = foot - inset * 0.4, rise = arch - inset * 0.6, n = 16; return [[-x, inset + up], [x, inset + up], ...Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [Math.cos(a) * x, top + Math.pow(Math.sin(a), 0.8) * rise] as const; })]; };
  outward(b, [0, 0, z], () => b.prism(p.paint(paint(board3)), outline(0).map(([x, y]): [number, number] => [x, -y]), 0, 0.024, { bottom: true }));
  for (let i = 1; i < 7; i++) b.box(p.paint(paper(blend(board3, '#1a0a08', 0.6))), [-w / 2 + w * i / 7 - 0.001, 0.02, face], [-w / 2 + w * i / 7 + 0.001, foot - 0.01, face + 0.0006], LOOSE);
  b.tube(p.paint(paint(cream)), outline(0.035).map(([x, y]): Vec3 => [x, y, face]), 0.007, { segments: 6, closed: true }); b.tube(p.paint(paint(gold)), outline(0.052).map(([x, y]): Vec3 => [x, y, face]), 0.0032, { segments: 5, closed: true });
  letters(p, paint(cream), said[0] ?? '', [0, h * 0.845, face + 0.001], Math.min(0.105, w * 1.05 / Math.max(6, (said[0] ?? '').length)), { thick: 0.2 }); if (said[1]) letters(p, paint(gold), said[1], [0, h * 0.745, face + 0.001], 0.055, { thick: 0.18 });
  // A box round the window, felt inside, a warm light behind.
  const x = 0.215, y0 = h * 0.255, y1 = h * 0.6, out = face + 0.085, trim = p.paint(paint(cream)), shut = y0 + (y1 - y0) * 0.5;
  b.quad(p.paint(cloth('#a3462f', 'wool'), 'shade'), [-x, y0, face + 0.002], [2 * x, 0, 0], [0, y1 - y0, 0], { bake: false }); for (const s of [-1, 1]) board(p, paint(cream), [s > 0 ? x : -x - 0.024, y0 - 0.02, face], [s > 0 ? x + 0.024 : -x, y1 + 0.024, out], 0.003, true); board(p, paint(cream), [-x, y1, face], [x, y1 + 0.024, out], 0.003);
  board(p, wood('#a87a48'), [-x - 0.045, y0 - 0.024, face], [x + 0.045, y0, out + 0.062], 0.006); for (const s of [-1, 1]) board(p, paint(gold), [s * (x - 0.01) - 0.011, y0 - 0.09, face], [s * (x - 0.01) + 0.011, y0 - 0.024, face + 0.075], 0.003, true);
  for (let i = 0; i < 3; i++) { const t0 = shut + (y1 - shut) * i / 3, t1 = shut + (y1 - shut) * (i + 1) / 3 - 0.0015; board(p, paint('#35564f'), [-x, t0, out - 0.03], [x, t1, out - 0.016], 0.002); } b.tube(p.paint(BRASS), [[-0.045, shut + 0.02, out - 0.016], [-0.04, shut + 0.02, out + 0.006], [0.04, shut + 0.02, out + 0.006], [0.045, shut + 0.02, out - 0.016]], 0.0042, { segments: 6, smooth: 2 }); b.box(trim, [-x, shut - 0.0035, out - 0.031], [x, shut, out - 0.015], LOOSE);
  // Somebody has pushed a sandwich through.
  if (p.item.sandwich !== false) b.place([0.03, y0, out + 0.006], 14, () => { b.lathe(p.paint({ finish: 'gloss', color: '#e9e6dc' }), [0, 0, 0], [[0.036, 0], [0.05, 0.003], [0.078, 0.011], [0.078, 0.013], [0.05, 0.006], [0, 0.006]], 24, 50); for (const [y, c, t] of [[0.007, '#c79a5e', 0.014], [0.021, '#8fae52', 0.004], [0.025, '#e8c65a', 0.005], [0.03, '#c79a5e', 0.014]] as const) flat(p, [0, y, 0], [[-0.055, 0.03], [0.055, 0.03], [0, -0.045]], t, c); });
  [[-0.31, 0.3, '#d63a2f'], [-0.31, 0.52, '#e0a12c'], [-0.13, 0.665, '#3f9a55'], [0.13, 0.665, '#3b78c4'], [0.31, 0.52, '#c0569c'], [0.31, 0.3, '#e06a2c']].forEach(([bx, by, color]) => outward(b, [Number(bx), Number(by) * h, face], () => { b.lathe(p.paint({ finish: 'gloss', color: '#e9e4d4' }), [0, 0, 0], [[0.026, 0], [0.025, 0.012], [0.017, 0.018], [0.0165, 0.03]], 16, 40); b.lathe(p.paint({ finish: 'gloss', color: String(color) }, p.item.lit === false ? 'surface' : 'led'), [0, 0, 0], [[0.0145, 0.03], [0.022, 0.044], [0.0275, 0.06], [0.0225, 0.079], [0.009, 0.088], [0, 0.0895]], 16); }));
}
/** A flat piece lying at `at`, `tall` high, with its outline seen from above. */
function flat(p: Piece, [x, y, z]: Vec3, outline: readonly (readonly [number, number])[], tall: number, color: string): void { p.b.place([x, y, z], 0, () => p.b.prism(p.paint({ finish: 'cork', color }), outline.map(([a, c]): [number, number] => [a, c]), 0, tall, { bottom: true })); }

/** A board with a peg for each of these people, a towel of one's own on it and the name over it; the first one is damp and hangs askew. */
function namedTowels(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, names = texts(p.item.text, ['Haldis', 'Teodor', 'Saoirse', 'Lior', 'Quentin']), n = names.length, colors = texts(p.item.colors, ['#3f5f86', '#8b8f8d', '#c9a24a', '#ece7da', '#a8432f']), step = w / n, bh = 0.09, y0 = h - bh;
  board(p, paint(str(p.item.color, '#e9e5da')), [-w / 2, y0, z], [w / 2, h, z + 0.018], 0.003);
  names.forEach((name, i) => {
    const x = -w / 2 + (i + 0.5) * step, tone = colors[i % colors.length]!, long = (y0 + 0.02) * (0.86 + 0.13 * p.random()), wide = step * (0.6 + 0.08 * p.random()), lean = i === 0 ? 0.02 : (p.random() - 0.5) * 0.012, towel = p.paint(cloth(tone, 'cotton'), 'thin'), stripe = p.paint(cloth(blend(tone, i % 2 ? '#26323c' : '#f3efe2', 0.55), 'cotton'), 'thin');
    front(b, words(p, 'paint', name, ['#e9e5da', '#26323c'], step * 0.9 / 0.048), [x, h - 0.027, z + 0.0186], step * 0.9, 0.048); outward(b, [x, y0 + 0.026, z + 0.018], () => b.lathe(p.paint(wood('#c9a06a', 'pine')), [0, 0, 0], [[0.007, 0], [0.0065, 0.03], [0.011, 0.036], [0.011, 0.043], [0, 0.047]], 12, 40));
    // It hangs by its loop: a point at the peg, folds that open downwards, two stripes near the hem.
    const at = (u: number, v: number): Vec3 => { const open = Math.pow(Math.min(1, 0.01 + Math.max(0, v) * 2.6), 0.55), a = (u - 0.5) * 2; return [x + a * wide / 2 * (0.16 + 0.84 * open) + lean * v, y0 + 0.022 - v * long - 0.02 * Math.abs(a) * (1 - open), z + 0.034 + (0.011 * Math.sin(u * 15 + i * 2) + 0.006 * Math.sin(u * 31 + i)) * (0.35 + 0.65 * open) + 0.006 * (1 - v)]; };
    const part = (brush: ReturnType<Piece['paint']>, from: number, to: number, rows: number): void => b.grid(brush, b.segments(18, 10), rows, (u, v) => at(1 - u, from + (to - from) * v)); part(towel, 0, 0.8, 9); part(stripe, 0.8, 0.835, 1); part(towel, 0.835, 0.87, 1); part(stripe, 0.87, 0.905, 1); part(towel, 0.905, 1, 1);
  });
}

/** A trough of stone on two piers of brick under a brass tap, for hands with resin on them: a bar of soap, a brush, and what will never come off again. */
function stoneTrough(p: Piece): void {
  const { b, w, h, d } = p, z0 = -d / 2, z1 = d / 2 - 0.004, y1 = h - 0.254, y0 = y1 - 0.252, rim = 0.055, rock = p.paint({ finish: 'honedStone', color: str(p.item.color, '#a7a49b') }), deep = y0 + 0.05;
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = y0 / 7; board(p, { finish: 'paintedWood', color: blend('#8a4a38', '#a8644c', p.random()) }, [s * w * 0.33 - 0.1, i * t + 0.004, z0 + 0.02], [s * w * 0.33 + 0.1, (i + 1) * t - 0.004, z1 - 0.06], 0.004); board(p, { finish: 'concrete', color: '#b9b2a4' }, [s * w * 0.33 - 0.097, i * t - 0.004, z0 + 0.023], [s * w * 0.33 + 0.097, i * t + 0.004, z1 - 0.063], 0.001); }
  for (const [x0, a0, x1, a1] of [[-w / 2, z0, w / 2, z0 + rim], [-w / 2, z1 - rim, w / 2, z1], [-w / 2, z0 + rim, -w / 2 + rim, z1 - rim], [w / 2 - rim, z0 + rim, w / 2, z1 - rim]] as const) b.box(rock, [x0, y0, a0], [x1, y1, a1], { bevel: 0.008 }); b.box(rock, [-w / 2 + rim, y0, z0 + rim], [w / 2 - rim, deep, z1 - rim], { bevel: 0.002 });
  b.cylinder(p.paint(BRASS), [0.06, deep, 0], [0.06, deep + 0.003, 0], 0.022, { segments: 16 });
  // Resin that ran over the front edge and set there.
  for (const [x, long] of [[-0.21, 0.09], [-0.17, 0.05], [0.12, 0.07], [0.24, 0.035]] as const) { const drop = p.paint({ finish: 'gloss', color: blend('#c99a3d', '#efe3bd', p.random() * 0.6) }); b.tube(drop, [[x * w / 0.8, y1 + 0.001, z1 - 0.02], [x * w / 0.8, y1 + 0.001, z1 - 0.003], [x * w / 0.8, y1 - 0.014, z1 + 0.0025], [x * w / 0.8, y1 - long, z1 + 0.002]], 0.004, { segments: 6, smooth: 3, taper: (t) => (t > 0.9 ? 1.35 : 0.8) }); }
  const ty = y1 + 0.2, brass = p.paint(BRASS); b.cylinder(brass, [0, ty, z0 - 0.0], [0, ty, z0 + 0.03], 0.024, { segments: 16 }); b.tube(brass, [[0, ty, z0 + 0.02], [0, ty + 0.005, z0 + 0.12], [0, ty - 0.004, z0 + 0.17], [0, ty - 0.045, z0 + 0.18]], 0.0105, { segments: 10, smooth: 4 }); b.cylinder(brass, [0, ty, z0 + 0.07], [0, ty + 0.05, z0 + 0.07], 0.009, { segments: 10 }); b.box(brass, [-0.034, ty + 0.045, z0 + 0.063], [0.034, ty + 0.056, z0 + 0.077], { ...LOOSE, bevel: 0.004 });
  b.box(p.paint({ finish: 'plastic', color: '#b7c98a' }), [w * 0.27, y1, z0 + 0.006], [w * 0.27 + 0.075, y1 + 0.026, z0 + 0.05], { ...LOOSE, bevel: 0.009 }); b.box(p.paint(wood('#c79a5e', 'pine')), [-w * 0.42, y1, z0 + 0.004], [-w * 0.42 + 0.13, y1 + 0.016, z0 + 0.052], { ...LOOSE, bevel: 0.006 }); b.box(p.paint(cloth('#e7dcc0', 'canvas')), [-w * 0.42 + 0.006, y1 + 0.016, z0 + 0.008], [-w * 0.42 + 0.124, y1 + 0.036, z0 + 0.048], LOOSE);
}

/** Half a mask with two filters, on a nail by its straps. */
function hungMask(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, rubber = p.paint({ finish: 'rubber', color: '#3a4046' }), y = h * 0.3, out = z + d * 0.5; outward(b, [0, h - 0.012, z], () => b.lathe(p.paint(STEEL), [0, 0, 0], [[0.0025, 0], [0.0025, 0.045], [0.006, 0.046], [0.006, 0.05], [0, 0.051]], 10, 40));
  b.grid(rubber, b.segments(18, 12), b.segments(12, 8), (u, v) => { const a = (u - 0.5) * Math.PI, e = (v - 0.45) * Math.PI * 0.9; return [Math.sin(a) * w * 0.3 * Math.cos(e) * (1 + 0.15 * (1 - v)), y + Math.sin(e) * h * 0.24, z + 0.006 + Math.max(0, Math.cos(a) * Math.cos(e)) * d * 0.62]; }); b.tube(rubber, many(26, (i): Vec3 => { const a = i / 26 * TAU; return [Math.sin(a) * w * 0.31, y + Math.cos(a) * h * 0.235, z + 0.008]; }), 0.0055, { segments: 6, closed: true });
  mirror((s) => { b.place([s * w * 0.25, y - h * 0.045, out], s * 48, () => outward(b, [0, 0, 0], () => { b.lathe(p.paint({ finish: 'plastic', color: '#cfd2cf' }), [0, 0, 0], [[w * 0.115, 0], [w * 0.15, 0.006], [w * 0.15, 0.022], [w * 0.13, 0.027], [w * 0.13, 0.024]], 20, 40); b.lathe(p.paint({ finish: 'plastic', color: '#b0567c' }), [0, 0, 0], [[w * 0.131, 0.0235], [0, 0.0245]], 20); })); cord(p, [[s * w * 0.3, y + h * 0.06, z + 0.012], [s * w * 0.27, h * 0.7, z + 0.014], [s * w * 0.05, h - 0.03, z + 0.022], [0, h - 0.008, z + 0.024]], 0.0032, cloth('#d9d6cc', 'cotton')); cord(p, [[s * w * 0.31, y - h * 0.04, z + 0.01], [s * w * 0.42, y - h * 0.2, z + 0.012], [s * w * 0.16, h * 0.02, z + 0.016], [0, h * 0.035, z + 0.018]], 0.003, cloth('#d9d6cc', 'cotton')); });
  b.lathe(p.paint({ finish: 'plastic', color: '#22262a' }), [0, y - h * 0.09, z + d * 0.6], [[0, -0.014], [0.014, -0.012], [0.016, 0], [0.012, 0.01], [0, 0.012]], 14);
}

/** A hand of papier-mâché from a ghost train that stands on its wrist and holds a small case upright: the palm behind it, four fingers bent over its upper edge, the thumb in front. */
function paperHand(p: Piece): void {
  const { b, w } = p, skin = p.paint(paper(str(p.item.color, '#c8cfa8'))), dark = p.paint(paper('#8b9670')), nail = p.paint(enamel('#4c2f3a')), hold = num(p.item.holds, 0.236), thick = num(p.item.thick, 0.09), back = -thick / 2 - 0.022, top = hold + 0.012, front0 = thick / 2 + 0.016;
  board(p, cloth('#7d2f2a', 'wool'), [-w / 2, 0, -p.d / 2], [w / 2, 0.004, p.d / 2], 0.001); b.lathe(p.paint(cloth('#2b2a33', 'cotton')), [0, 0.004, back - 0.004], [[0.052, 0], [0.05, 0.02], [0.043, 0.035], [0.04, 0.036]], b.segments(20, 12)); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.place([Math.sin(a) * 0.05, 0.006, back - 0.004 + Math.cos(a) * 0.05], a * 360 / TAU, () => b.box(p.paint(paper('#e9e4d2')), [-0.011, 0, -0.001], [0.011, 0.024, 0.0022], { ...LOOSE, bevel: 0.001 }), { pitch: 14 }); }
  const limb = (path: Vec3[], r: number, end: number): void => { b.tube(skin, path, r, { segments: b.segments(10, 7), smooth: 4, taper: (t) => (1 + (end / r - 1) * t) * (1 + 0.1 * Math.cos(t * TAU * 3)) }); };
  limb([[0, 0.02, back], [0, 0.06, back - 0.002], [0, hold * 0.42, back - 0.003]], 0.031, 0.04); b.grid(skin, b.segments(20, 12), b.segments(10, 6), (u, v) => { const a = u * TAU, e = (v - 0.5) * Math.PI * 0.97, k = Math.cos(e); return [Math.sin(a) * 0.057 * Math.pow(k, 0.6), hold * 0.55 + Math.sin(e) * hold * 0.27, back - 0.004 + Math.cos(a) * 0.021 * Math.pow(k, 0.7)]; }, { closed: true });
  for (const [x, up, far, s] of [[-0.05, -0.016, 0.02, 0.86], [-0.018, 0.012, 0.03, 1], [0.016, 0.016, 0.034, 1.02], [0.048, 0, 0.026, 0.94]] as const) { const spreadX = x * 1.28, y = top + up * 0.6; limb([[x, hold * 0.7, back - 0.004], [spreadX, y - 0.02, back - 0.006], [spreadX, y + 0.012, back + 0.02], [spreadX, y + 0.013, front0 - 0.03], [spreadX, y + 0.0042, front0 - 0.0088], [spreadX, y - 0.02, front0], [spreadX, y - far - 0.02, front0 + 0.001]], 0.0125 * s, 0.0085 * s); b.box(nail, [spreadX - 0.0062 * s, y - far - 0.036, front0 + 0.004], [spreadX + 0.0062 * s, y - far - 0.008, front0 + 0.0105], { ...LOOSE, bevel: 0.003 }); }
  const side = num(p.item.wide, 0.205) / 2 + 0.014; limb([[0.03, hold * 0.4, back - 0.002], [side * 0.72, hold * 0.44, back + 0.002], [side, hold * 0.47, back + 0.03], [side + 0.002, hold * 0.49, front0 - 0.018], [side - 0.018, hold * 0.5, front0 + 0.002], [side - 0.052, hold * 0.515, front0 + 0.003]], 0.0145, 0.01); b.box(nail, [side - 0.078, hold * 0.515 - 0.007, front0 + 0.007], [side - 0.048, hold * 0.515 + 0.007, front0 + 0.013], { ...LOOSE, bevel: 0.003 });
  // Strips of paper that show where it was glued.
  for (const [x, y, roll] of [[-0.02, 0.36, 20], [0.024, 0.5, -34], [-0.012, 0.66, 62]] as const) b.place([x, hold * y, back - 0.0265], 180, () => front(b, dark, [0, 0, 0], 0.05, 0.012), { roll });
}

export const kinds = { 'named-towels': namedTowels, 'stone-trough': stoneTrough, 'hung-mask': hungMask, 'paper-hand': paperHand, 'track-mark': trackMark, 'sand-crates': sandCrates, 'carriage-lamp': carriageLamp, 'ticket-roll': ticketRoll, 'charge-post': chargePost, 'step-edges': stepEdges, 'ices-chest': icesChest, 'pinned-glove': pinnedGlove, 'van-table': vanTable, 'ring-on-nail': ringOnNail, 'spot-welder': spotWelder, 'coach-seat': coachSeat, 'cobble-drum': cobbleDrum, 'mould-rack': mouldRack, 'drawer-wall': drawerWall, 'chalk-door': chalkDoor, 'hung-sign': hungSign, 'music-stand': musicStand, 'chalk-outline': chalkOutline, 'ghost-hatch': ghostHatch };
