import { blend, css, tone } from './color';
import { pebble, wetLeaf } from './motifs';
import type { Point, Sheet } from './sheet';
import { ridge } from './styles';

type Painter = (s: Sheet) => void;

/** Points given in a creature's own frame: `size` long, facing right, or left when flipped. */
const placed = (x: number, y: number, size: number, flip = false, turn = 0) => (u: number, v: number): Point => { const p = flip ? -u : u; return [x + (p * Math.cos(turn) - v * Math.sin(turn)) * size, y + (p * Math.sin(turn) + v * Math.cos(turn)) * size]; };

const songbird: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, flip = s.random() < 0.5, k = 0.36, x = w * (flip ? 0.53 : 0.47), y = h * 0.46, P = placed(x, y, k, flip, flip ? 0.1 : -0.1), back = blend(a, dark, 0.22), breast = blend(a, '#f0b48a', 0.35), pale = blend(paper, c, 0.22), green = blend(b, '#6d8050', 0.55), wood = blend(dark, '#7b5a3f', 0.55);
  s.fill(tone(paper, 0.006)); s.wash(pebble(s, w * 0.5, h * 0.44, 0.4, { wild: 0.2, squash: 0.8 }), blend(paper, b, 0.28), { strength: 0.5, bleed: 0.07, rim: 0.06 });
  const perch = y + k * 0.66, twig: Point[] = [[-0.05, perch + 0.09], [w * 0.22, perch + 0.045], [w * 0.5, perch + 0.012], [w * 0.76, perch - 0.03], [w * 1.05, perch - 0.12]];
  s.pen([[w * 0.7, perch - 0.02], [w * 0.8, perch - 0.17], [w * 0.92, perch - 0.3]], 0.013, wood, { taper: 0.6 }); s.pen([[w * 0.25, perch + 0.04], [w * 0.16, perch + 0.19], [w * 0.05, perch + 0.27]], 0.0115, wood, { taper: 0.6 });
  s.brush(twig, 0.034, wood, { bristles: 14, dry: 0.1, streak: 0.1, taper: 0.1 }); s.pen(twig.map(([p, q]): Point => [p, q + 0.013]), 0.0065, blend(wood, dark, 0.6), { alpha: 0.7 });
  for (const [t, dx, dy, q, l] of [[0.06, 0, 0.07, -1.0, 0.19], [0.17, 0, 0.06, -2.0, 0.17], [0.12, 0.02, 0.23, 1.9, 0.18], [0.05, 0, 0.27, 2.7, 0.16], [0.84, 0, -0.06, 0.9, 0.18], [0.8, 0, -0.17, -2.5, 0.16], [0.92, 0, -0.3, -1.3, 0.18], [0.9, 0, -0.27, 0.2, 0.17], [0.95, 0, -0.09, -0.8, 0.14]] as const) wetLeaf(s, w * t + dx, perch + dy, q, l, l * 0.42, s.pick([green, blend(green, c, 0.35), blend(green, dark, 0.25)]), s.about(0.6));
  for (const [p, q] of [[0.32, 0.1], [0.34, 0.145], [0.66, -0.12], [0.63, -0.09]] as const) { const at: Point = [w * p, perch + q]; s.pen([[at[0] + 0.01, perch + (q > 0 ? 0.03 : -0.02)], at], 0.0032, wood); s.wash(s.round(...at, 0.0175), a, { strength: 0.92, layers: 6, bleed: 0.002, rim: 0.4 }); s.dot(at[0] - 0.006, at[1] - 0.006, 0.0038, '#fff7ea', 0.85); }
  for (let i = 0; i < 5; i++) s.brush([P(-0.4, 0.05 + i * 0.022), P(-0.86, 0.2 + i * 0.03), P(-1.24 + i * 0.03, 0.31 + i * 0.045)], 0.03, tone(back, i % 2 ? -0.05 : -0.1), { bristles: 8, dry: 0.1, streak: 0.06, taper: 0.4 });
  const body = [P(0.72, -0.44), P(0.64, -0.57), P(0.47, -0.655), P(0.26, -0.625), P(0.1, -0.5), P(-0.14, -0.35), P(-0.42, -0.14), P(-0.56, 0.04), P(-0.42, 0.22), P(-0.14, 0.345), P(0.16, 0.335), P(0.42, 0.18), P(0.57, -0.05), P(0.62, -0.26), P(0.69, -0.36)];
  s.wash(body, pale, { strength: 0.96, bleed: 0.004, rim: 0.35 });
  s.inside(body, () => {
    s.wash([P(0.8, -0.4), P(0.6, -0.4), P(0.42, -0.2), P(0.26, 0.05), P(0.3, 0.3), P(0.7, 0.1), P(0.8, -0.2)], breast, { strength: 0.85, bleed: 0.02, rim: 0.1 }); s.wash([P(0.5, -0.72), P(0.72, -0.55), P(0.5, -0.5), P(0.24, -0.34), P(-0.1, -0.1), P(-0.44, 0.16), P(-0.7, 0.05), P(-0.2, -0.5), P(0.2, -0.72)], back, { strength: 0.88, bleed: 0.014, rim: 0.15 });
    // Feathers lie back from the bill, over breast and belly.
    for (let i = 0; i < 520; i++) { const u = s.between(-0.6, 0.72), v = s.between(-0.68, 0.36), top = v < -0.06 - u * 0.62, l = s.between(0.03, 0.062), q = Math.PI - 0.5 + (v + 0.2) * 0.6, color = top ? tone(back, s.pick([-0.12, 0.1])) : u > 0.24 ? tone(breast, s.pick([-0.13, 0.09])) : tone(pale, s.pick([-0.17, 0.04])); s.pen([P(u, v), P(u + Math.cos(q) * l * 0.6, v + Math.sin(q) * l * 0.55), P(u + Math.cos(q) * l * 1.2, v + Math.sin(q) * l)], 0.0032, color, { alpha: 0.5 }); }
  });
  const wing = [P(0.24, -0.27), P(0.06, -0.33), P(-0.2, -0.22), P(-0.56, 0.02), P(-0.92, 0.27), P(-0.6, 0.24), P(-0.24, 0.2), P(0.06, 0.1), P(0.24, -0.07)], edge = blend(back, dark, 0.45); s.wash(wing, blend(back, dark, 0.2), { strength: 0.94, bleed: 0.004, rim: 0.4 });
  s.inside(wing, () => {
    for (let i = 0; i < 9; i++) { const t = i / 8; s.pen([P(0.02 - t * 0.12, -0.05 + t * 0.12), P(-0.36, 0.0 + t * 0.17), P(-0.93, 0.24 + t * 0.03)], 0.0135, i % 2 ? edge : tone(back, 0.03), { alpha: 0.8 }); s.pen([P(0.02 - t * 0.12, -0.065 + t * 0.12), P(-0.36, -0.018 + t * 0.17), P(-0.92, 0.225 + t * 0.03)], 0.0024, blend(back, paper, 0.6), { alpha: 0.75 }); }
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const u = 0.21 - row * 0.115 - i * 0.012, v = -0.29 + i * 0.05 + row * 0.022, o = s.round(...P(u, v), 0.018, { ry: 0.0135, turn: flip ? -0.5 : 0.5 }); s.shape(o, tone(back, row % 2 ? -0.06 : 0.05), 0.9); s.line(o, 0.0017, blend(back, paper, 0.55), 0.7, { closed: true }); }
  });
  s.shape([P(0.685, -0.475), P(0.79, -0.45), P(0.905, -0.4), P(0.8, -0.385), P(0.69, -0.375)], blend(dark, '#5b4a33', 0.4)); s.line([P(0.69, -0.42), P(0.89, -0.402)], 0.002, blend(dark, paper, 0.5));
  s.shape(s.round(...P(0.545, -0.475), 0.0185), blend(pale, paper, 0.5)); s.shape(s.round(...P(0.545, -0.475), 0.0142), '#17120f'); s.dot(...P(0.557, -0.488), 0.0042, '#ffffff');
  for (const [u, d] of [[0.02, -0.05], [0.16, 0.05]] as const) { const foot = P(u + d, 0.655); s.pen([P(u, 0.31), P(u + d * 0.2, 0.49), foot], 0.0068, blend(dark, '#8a5a3c', 0.5), { taper: 0.2 }); for (const t of [-0.028, 0, 0.028]) s.pen([foot, [foot[0] + t, foot[1] + 0.004], [foot[0] + t * 1.15, foot[1] + 0.028]], 0.0052, blend(dark, '#8a5a3c', 0.45)); }
  s.spatter(22, [a, green], 0.0028); s.surface = { tooth: 0.55, pigment: 0.8, impasto: 0 };
};

const heron: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, water = h * 0.84, x = w * 0.5, P = placed(x, h * 0.49, 0.5, s.random() < 0.5), slate = blend(blend(b, '#5d7382', 0.5), dark, 0.12), pale = blend(paper, slate, 0.24);
  s.fill(s.fade([0, 0], [0, h], tone(paper, 0.01), blend(paper, c, 0.22))); s.wash(s.round(x + w * 0.16, h * 0.32, 0.225, { wobble: 0.006 }), blend(a, '#f0b27c', 0.35), { strength: 0.72, bleed: 0.008, rim: 0.2 });
  for (let i = 0; i < 7; i++) s.brush([[w * s.between(-0.05, 0.3), h * (0.5 + i * 0.045)], [w * 0.5, h * (0.49 + i * 0.045)], [w * s.between(0.7, 1.05), h * (0.5 + i * 0.045)]], 0.03, blend(paper, b, 0.3), { bristles: 14, dry: 0.8, alpha: 0.2 });
  const reed = (rx: number, tall: number, lean: number, color: string, head: boolean): void => { const top: Point = [rx + lean, h - tall]; s.pen([[rx, h * 1.03], [rx + lean * 0.3, h - tall * 0.55], top], 0.0088, color, { taper: 0.85 }); if (head) { s.gouache([[top[0] - 0.0105, top[1]], [top[0] + 0.0105, top[1]], [top[0] + 0.0085, top[1] - 0.085], [top[0] - 0.0085, top[1] - 0.085]], blend(dark, a, 0.35), 1.57, { width: 0.012 }); s.line([[top[0], top[1] - 0.085], [top[0] + lean * 0.05, top[1] - 0.12]], 0.0028, color); } };
  for (let i = 0; i < 26 * w; i++) { const side = i % 2 ? 1 : 0; reed(w * (side ? s.between(0.7, 1.02) : s.between(-0.02, 0.27)), h * s.between(0.24, 0.62), s.about(0.12), blend(blend(b, '#77855a', 0.5), paper, s.between(0, 0.45)), s.random() < 0.3); }
  for (const [u, bend, foot] of [[-0.06, -0.035, -0.02], [0.05, 0.04, 0.075]] as const) s.pen([P(u, 0.12), P(u + bend, 0.4), P(foot, 0.735)], 0.0105, blend(dark, slate, 0.3), { taper: 0.25 });
  for (let i = 0; i < 9; i++) s.pen([P(-0.12 - i * 0.012, -0.02 + i * 0.012), P(-0.3, 0.1 + i * 0.012), P(-0.47 + i * 0.022, 0.21 + i * 0.012)], 0.016, i % 2 ? blend(slate, dark, 0.35) : slate, { taper: 0.8 });
  const body = [P(0.24, -0.15), P(0.12, -0.215), P(-0.06, -0.16), P(-0.24, -0.02), P(-0.38, 0.14), P(-0.2, 0.165), P(0.03, 0.155), P(0.19, 0.05)]; s.wash(body, slate, { strength: 0.95, bleed: 0.004, rim: 0.4 });
  s.inside(body, () => { for (let i = 0; i < 190; i++) { const u = s.between(-0.4, 0.26), v = s.between(-0.22, 0.17); s.pen([P(u, v), P(u - 0.045, v + 0.026), P(u - 0.09, v + 0.068)], 0.0072, s.pick([pale, blend(slate, dark, 0.4), slate, tone(slate, 0.08)]), { alpha: 0.6 }); } });
  const neck = [P(0.19, -0.05), P(0.265, -0.18), P(0.2, -0.33), P(0.1, -0.44), P(0.115, -0.585), P(0.2, -0.66)]; s.pen(neck, 0.06, pale, { taper: 0.25, uneven: 0.12 }); s.pen(neck.map(([p, q]): Point => [p + 0.008, q + 0.004]), 0.0092, blend(slate, dark, 0.45), { alpha: 0.75 });
  for (let i = 0; i < 8; i++) s.pen([P(0.21 - i * 0.012, -0.07 + i * 0.006), P(0.215 - i * 0.012, 0.04 + i * 0.01), P(0.18 - i * 0.017, 0.15 + i * 0.008)], 0.0062, i % 2 ? pale : tone(pale, 0.05), { taper: 0.9 });
  s.shape([P(0.12, -0.66), P(0.17, -0.715), P(0.25, -0.705), P(0.3, -0.675), P(0.26, -0.635), P(0.17, -0.615)], tone(pale, 0.03)); s.pen([P(0.27, -0.705), P(0.13, -0.7), P(-0.09, -0.6)], 0.0132, blend(dark, slate, 0.2), { taper: 0.9 }); s.pen([P(0.2, -0.69), P(0.04, -0.65), P(-0.05, -0.55)], 0.0062, blend(dark, slate, 0.2), { taper: 0.9 });
  s.shape([P(0.275, -0.695), P(0.54, -0.625), P(0.275, -0.642)], blend(a, '#d9a441', 0.55), 1, true); s.shape(s.round(...P(0.235, -0.675), 0.0085), '#e8c25a'); s.dot(...P(0.238, -0.675), 0.0046, '#17120f');
  for (let i = 0; i < 80 * w; i++) { const y = water + s.random() * (h - water), l = s.between(0.02, 0.1), near = i % 5 === 0; s.pen([-l, l].map((k): Point => [w * ((i * 0.618) % 1) + k, y + s.about(0.002)]), 0.0032, near ? tone(paper, 0.02) : blend(slate, paper, 0.35), { alpha: 0.65 }); }
  for (const u of [-0.02, 0.075]) { const [fx, fy] = P(u, 0.735); for (let i = 1; i < 4; i++) s.line(s.round(fx, fy, 0.022 * i, { ry: 0.0052 * i, wobble: 0.01 }), 0.0021, blend(slate, dark, 0.2), 0.6 - i * 0.12, { closed: true }); }
  s.surface = { tooth: 0.55, pigment: 0.8, impasto: 0 };
};

const animal: Painter = (s) => { (s.seed % 5 < 3 ? songbird : heron)(s); };

/** Four long points and a small heart, as a child would want a star. */
function star(s: Sheet, x: number, y: number, r: number, color: string, points = 5): void {
  const o = s.about(0.3); s.shape(s.times(points * 2, (i): Point => { const q = o - Math.PI / 2 + i / points * Math.PI, k = i % 2 ? r * 0.45 : r; return [x + Math.cos(q) * k, y + Math.sin(q) * k]; }), color, 1, true);
}

const storyMoon: Painter = (s) => {
  const [paper, a, b, , dark] = s.inks, { w, h } = s, night = blend(blend(b, '#22355c', 0.72), dark, 0.18), glow = '#ffe9ad', x = w * 0.56, y = h * 0.39, r = 0.215;
  s.fill(s.fade([0, 0], [0, h], tone(night, -0.05), tone(night, 0.03), blend(night, a, 0.3)));
  for (let i = 0; i < 11; i++) s.wash(pebble(s, w * s.random(), h * s.random() * 0.8, s.between(0.15, 0.3), { wild: 0.4 }), tone(night, s.pick([0.07, -0.05, 0.1])), { strength: 0.32, bleed: 0.06, rim: 0.12, layers: 6 });
  for (let i = 0; i < 90 * w; i++) s.dot(w * s.random(), h * s.random() * 0.76, 0.0012 + s.random() ** 4 * 0.004, glow, s.between(0.35, 0.95));
  s.fill(s.glow([x, y], r * 0.5, 0.62, css(glow, 0.38), css(glow, 0.1), css(glow, 0)));
  // The lit limb runs from horn to horn, and the inner edge back.
  const horn = 0.92, limb = [...s.times(26, (_, t): Point => { const q = -horn - t * (2 * Math.PI - 2 * horn); return [x + Math.cos(q) * r, y + Math.sin(q) * r]; }), ...s.times(20, (_, t): Point => { const q = horn + 0.42 + t * (2 * Math.PI - 2 * horn - 0.84), ox = x + r * 0.42, or = r * 0.79; return [ox + Math.cos(q) * or, y + Math.sin(q) * or]; })];
  s.gouache(limb, '#f8e0a0', 0.8, { width: 0.035, streak: 0.04 }); s.inside(limb, () => { s.shape(s.round(x + r * 0.1, y, r * 0.98), css('#e3b768', 0.32)); for (let i = 0; i < 12; i++) s.dot(x - r * s.between(0.5, 0.95), y + s.about(r * 0.8), s.between(0.005, 0.014), '#e6c47c', 0.5); });
  s.pen([[x - r * 0.72, y - r * 0.12], [x - r * 0.62, y - r * 0.05], [x - r * 0.5, y - r * 0.1]], 0.0062, '#6a4a34'); s.pen([[x - r * 0.56, y + r * 0.3], [x - r * 0.47, y + r * 0.35], [x - r * 0.36, y + r * 0.27]], 0.0055, '#6a4a34'); s.dab(x - r * 0.68, y + r * 0.17, 0.042, 0.03, 0, blend(a, '#f3a58a', 0.5), 0.55);
  for (const [t, long, size] of [[0.1, 0.24, 0.036], [0.24, 0.41, 0.026], [0.84, 0.26, 0.032], [0.94, 0.45, 0.024], [0.37, 0.15, 0.021]] as const) { s.line([[w * t, -0.02], [w * t, h * long]], 0.0017, glow, 0.6); star(s, w * t, h * long + size * 0.9, size, glow); }
  const puff = (px: number, py: number, k: number, color: string): void => { s.layer([[px - k, py], [px - k * 0.92, py - k * 0.24], [px - k * 0.6, py - k * 0.3], [px - k * 0.42, py - k * 0.58], [px - k * 0.02, py - k * 0.62], [px + k * 0.24, py - k * 0.36], [px + k * 0.55, py - k * 0.42], [px + k * 0.82, py - k * 0.2], [px + k, py]], color, 0.006); };
  puff(x + 0.1, y + r * 1.22, 0.23, blend(paper, night, 0.2)); puff(w * 0.17, h * 0.63, 0.19, blend(paper, night, 0.4)); puff(w * 0.9, h * 0.66, 0.17, blend(paper, night, 0.36));
  const far = ridge(s, h * 0.82, 0.05, 1.6, 3), near = ridge(s, h * 0.9, 0.035, 1.3, 8); s.layer(far.land, blend(night, b, 0.45), 0.006);
  const house = (hx: number, k: number, lit: boolean): void => { const base = far.at(hx) + 0.012; s.layer([[hx - k, base], [hx - k, base - k * 1.1], [hx, base - k * 1.95], [hx + k, base - k * 1.1], [hx + k, base]], blend(night, dark, 0.4), 0.003, true); s.shape([[hx - k * 0.32, base - k * 0.3], [hx - k * 0.32, base - k * 0.92], [hx + k * 0.32, base - k * 0.92], [hx + k * 0.32, base - k * 0.3]], lit ? glow : blend(night, glow, 0.2), 1, true); }; house(w * 0.24, 0.037, true); house(w * 0.32, 0.028, false); house(w * 0.75, 0.033, true);
  s.layer(near.land, blend(night, dark, 0.5), 0.007); for (let i = 0; i < 9; i++) { const tx = w * (i + s.random()) / 9, k = s.between(0.05, 0.085), base = near.at(tx) + 0.01; s.layer([[tx, base - k * 1.75], [tx + k * 0.46, base], [tx - k * 0.46, base]], blend(blend(night, b, 0.3), dark, 0.35), 0.003, true); }
  s.surface = { tooth: 0.6, pigment: 0.6, impasto: 0.1 };
};

const storyWhale: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, sea = blend(b, '#3f7f95', 0.6), deep = blend(sea, '#17384f', 0.6), whale = blend(blend(b, '#3a5a78', 0.68), dark, 0.15), x = w * 0.46, y = h * 0.54, k = Math.min(0.62, w * 0.5), P = placed(x, y, k, false, -0.06);
  s.fill(s.fade([0, 0], [0, h * 0.65], blend(paper, sea, 0.3), blend(paper, c, 0.3))); s.shape(s.round(w * 0.8, h * 0.22, 0.095, { wobble: 0.005 }), blend(a, '#f4c069', 0.5)); for (let i = 0; i < 24; i++) { const q = i / 24 * 2 * Math.PI; s.pen([[w * 0.8 + Math.cos(q) * 0.118, h * 0.22 + Math.sin(q) * 0.118], [w * 0.8 + Math.cos(q) * (i % 2 ? 0.142 : 0.158), h * 0.22 + Math.sin(q) * (i % 2 ? 0.142 : 0.158)]], 0.0062, blend(a, '#f4c069', 0.5)); }
  const swell = (base: number, high: number, long: number, o: number): Point[] => { const n = Math.ceil((w + 0.2) / long) * 8; return [...s.times(n + 1, (i): Point => { const t = (i / 8 + o) % 1, p = -0.1 + i / 8 * long; return [p, base - high * (Math.sin(Math.PI * t) ** 1.6)]; }), [w + 0.1, h + 0.1], [-0.1, h + 0.1]]; }, wave = (base: number, high: number, long: number, o: number, color: string): void => { const land = swell(base, high, long, o); s.layer(land, color, 0.007); s.inside(land, () => { for (let i = 1; i < 4; i++) s.line(swell(base + i * 0.018, high * 0.92, long, o).slice(0, -2), 0.0028, tone(color, 0.1), 0.55 - i * 0.1); }); };
  wave(h * 0.61, 0.034, 0.21, 0.2, blend(sea, paper, 0.35));
  // Spout first, so its foot sits behind the back.
  for (const [dx, up, side] of [[0, 0.5, 0], [-0.045, 0.45, -1], [0.045, 0.45, 1], [-0.09, 0.36, -1], [0.09, 0.36, 1]] as const) s.pen([P(-0.32, -0.29), P(-0.32 + dx * 0.6, -0.29 - up * 0.72), P(-0.32 + dx * 2 + side * 0.05, -0.29 - up * 0.82), P(-0.32 + dx * 3 + side * 0.07, -0.29 - up * 0.55)], 0.0115, blend(sea, paper, 0.45), { taper: 0.5 }); for (let i = 0; i < 16; i++) s.dot(...P(-0.32 + s.about(0.34), -0.62 + s.about(0.2)), s.between(0.004, 0.0095), blend(sea, paper, 0.45), 0.9);
  const body = [P(-0.8, 0.02), P(-0.78, -0.16), P(-0.62, -0.28), P(-0.34, -0.315), P(0.02, -0.26), P(0.34, -0.13), P(0.58, -0.05), P(0.76, -0.17), P(0.8, -0.36), P(0.7, -0.45), P(0.84, -0.44), P(0.915, -0.36), P(1.0, -0.44), P(1.12, -0.43), P(1.02, -0.3), P(0.9, -0.12), P(0.7, 0.11), P(0.36, 0.25), P(-0.1, 0.3), P(-0.54, 0.24)];
  s.layer(body, whale, 0.009); s.inside(body, () => {
    s.gouache(body, whale, 0.1, { width: 0.05, streak: 0.045 }); const belly = [P(-0.84, 0.04), P(-0.5, 0.075), P(-0.1, 0.1), P(0.3, 0.06), P(0.6, 0.02), P(0.5, 0.4), P(-0.9, 0.4)]; s.gouache(belly, blend(paper, whale, 0.14), 0.1, { width: 0.04 }); for (let i = 0; i < 7; i++) s.pen([P(-0.8 + i * 0.02, 0.085 + i * 0.026), P(-0.35, 0.125 + i * 0.026), P(0.12 - i * 0.03, 0.115 + i * 0.026)], 0.0045, blend(whale, paper, 0.35)); s.pen([P(-0.84, 0.04), P(-0.64, 0.072), P(-0.46, 0.045), P(-0.4, 0.0)], 0.0072, blend(whale, dark, 0.6));
    for (let i = 0; i < 46; i++) s.dot(...P(s.between(-0.7, 0.55), s.between(-0.29, -0.09)), s.between(0.002, 0.0058), blend(whale, paper, 0.5), 0.7);
  });
  s.layer([P(-0.24, 0.12), P(-0.13, 0.1), P(-0.02, 0.24), P(0.02, 0.4), P(-0.1, 0.36), P(-0.22, 0.24)], tone(whale, -0.05), 0.005); s.shape(s.round(...P(-0.5, -0.035), 0.0135), '#14110f'); s.dot(...P(-0.507, -0.046), 0.0044, '#ffffff'); s.dab(...P(-0.44, 0.045), 0.045, 0.028, 0, blend(a, '#f3a58a', 0.5), 0.5);
  wave(h * 0.73, 0.042, 0.25, 0.55, sea);
  const bx = w * 0.84, by = h * 0.695, r = 0.075; s.layer([[bx - r, by - r * 0.35], [bx + r, by - r * 0.35], [bx + r * 0.62, by + r * 0.22], [bx - r * 0.62, by + r * 0.22]], a, 0.004); s.line([[bx, by - r * 0.35], [bx, by - r * 2.05]], 0.0042, blend(dark, '#6a4a34', 0.5)); s.layer([[bx + 0.004, by - r * 2], [bx + r * 0.95, by - r * 0.6], [bx + 0.004, by - r * 0.6]], tone(paper, 0.03), 0.003, true); s.layer([[bx - 0.004, by - r * 1.75], [bx - 0.004, by - r * 0.6], [bx - r * 0.72, by - r * 0.6]], blend(c, paper, 0.25), 0.003, true);
  wave(h * 0.83, 0.045, 0.29, 0.1, blend(sea, deep, 0.5)); wave(h * 0.93, 0.045, 0.33, 0.7, deep);
  for (const [px, py, q] of [[0.14, 0.17, 0.02], [0.24, 0.11, 0.016], [0.56, 0.13, 0.015]] as const) s.pen([[w * px - q, h * py - q * 0.3], [w * px - q * 0.4, h * py - q * 0.6], [w * px, h * py], [w * px + q * 0.4, h * py - q * 0.6], [w * px + q, h * py - q * 0.3]], 0.0036, blend(whale, dark, 0.4));
  s.surface = { tooth: 0.65, pigment: 0.4, impasto: 0.15 };
};

const storyBalloon: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, sky = blend(blend(b, '#86b3c6', 0.65), paper, 0.35), green = blend(b, '#8a9f62', 0.62), rope = blend(dark, '#6a4a34', 0.5);
  s.fill(s.fade([0, 0], [0, h * 0.8], sky, blend(sky, paper, 0.55), blend(paper, c, 0.4)));
  const puff = (px: number, py: number, k: number): void => { s.layer([[px - k, py], [px - k * 0.88, py - k * 0.26], [px - k * 0.55, py - k * 0.3], [px - k * 0.34, py - k * 0.55], [px + k * 0.06, py - k * 0.56], [px + k * 0.3, py - k * 0.32], [px + k * 0.66, py - k * 0.36], [px + k, py]], tone(paper, 0.035), 0.005); }; puff(w * 0.17, h * 0.28, 0.16); puff(w * 0.86, h * 0.2, 0.13); puff(w * 0.72, h * 0.6, 0.12); puff(w * 0.07, h * 0.62, 0.1);
  const balloon = (x: number, y: number, r: number, one: string, two: string, zig: boolean): void => {
    const R = (t: number): number => r * Math.sin(Math.PI * Math.min(1, 0.02 + t * 0.86)) ** 0.62 * (t > 0.62 ? 1 - (t - 0.62) * 0.92 : 1), Y = (t: number): number => y - r + t * r * 2.35, edge = (u: number, from = 0, to = 1): Point[] => s.times(17, (_, t): Point => { const q = from + (to - from) * t; return [x + Math.sin(u * Math.PI / 2) * R(q), Y(q)]; }), basket = y + r * 1.98;
    for (const u of [-0.9, -0.35, 0.35, 0.9]) s.line([[x + u * R(1) * 1.02, Y(1)], [x + u * r * 0.17, basket]], 0.0024, rope);
    s.layer([...edge(-1), ...edge(1).reverse()], one, 0.007); const gores = 8; for (let i = 0; i < gores; i++) { const u0 = -1 + 2 * i / gores, u1 = u0 + 2 / gores, gore = [...edge(u0), ...edge(u1).reverse()]; s.gouache(gore, i % 2 ? one : two, 1.57, { width: 0.022, streak: 0.03 }); s.line(edge(u0), 0.0016, tone(one, -0.14), 0.6); }
    s.inside([...edge(-1), ...edge(1).reverse()], () => { if (zig) { const band = (t: number, o: number): Point[] => s.times(25, (i, u): Point => { const v = u * 2 - 1, q = t + (i % 2 ? o : 0); return [x + Math.sin(v * Math.PI / 2) * R(q) * 1.02, Y(q)]; }); s.shape([...band(0.42, 0.06), ...band(0.56, 0.06).reverse()], tone(paper, 0.03), 0.96, true); s.shape([...band(0.465, 0.06), ...band(0.515, 0.06).reverse()], one, 1, true); } s.shape(s.round(x, y + r * 0.2, r * 1.6), s.glow([x - r * 0.45, y - r * 0.4], 0, r * 2, 'rgba(255,250,235,0.42)', 'rgba(255,250,235,0)', 'rgba(35,20,30,0.36)')); });
    s.layer([[x - r * 0.17, basket], [x + r * 0.17, basket], [x + r * 0.135, basket + r * 0.24], [x - r * 0.135, basket + r * 0.24]], blend('#a8743f', dark, 0.12), 0.004, true); for (let i = 1; i < 4; i++) s.line([[x - r * 0.16, basket + r * 0.06 * i], [x + r * 0.16, basket + r * 0.06 * i]], 0.0018, rope, 0.7); s.line([[x - r * 0.18, basket], [x + r * 0.18, basket]], 0.0062, rope);
  };
  const { land: far } = ridge(s, h * 0.8, 0.05, 1.7, 2), mid = ridge(s, h * 0.87, 0.045, 1.4, 6); s.layer(far, blend(green, sky, 0.42), 0.005); balloon(w * 0.82, h * 0.4, 0.085, b, blend(c, paper, 0.2), false); balloon(w * 0.21, h * 0.46, 0.065, blend(c, a, 0.25), tone(paper, 0.02), false); balloon(w * 0.5, h * 0.27, 0.185, a, blend(c, paper, 0.12), true);
  s.layer(mid.land, green, 0.006); s.inside(mid.land, () => { for (let i = 0; i < 7; i++) { const x = w * (i + 0.5) / 7 + s.about(0.05), plot: Point[] = [[x - 0.09, h * 0.99], [x - 0.05, h * 0.9], [x + 0.055, h * 0.895], [x + 0.08, h * 0.99]], color = s.pick([blend(c, green, 0.35), blend(green, dark, 0.15), blend(c, a, 0.2), tone(green, 0.06)]); s.gouache(plot, color, 0.1, { width: 0.03 }); for (let k = 0; k < 7; k++) s.line([[x - 0.045 + k * 0.016, h * 0.895], [x - 0.085 + k * 0.027, h * 0.995]], 0.0022, tone(color, -0.1), 0.6); } });
  for (let i = 0; i < 13; i++) { const x = w * (i + s.random()) / 13, y = mid.at(x) + s.between(0.008, 0.035), r = s.between(0.014, 0.024); s.line([[x, y], [x, y - r]], 0.0035, rope); s.shape(s.round(x, y - r * 1.7, r, { ry: r * 1.3, wobble: 0.08 }), blend(green, dark, s.between(0.2, 0.45))); }
  s.surface = { tooth: 0.6, pigment: 0.4, impasto: 0.2 };
};

/** A frog on its lily pad at sunset, in gouache; `label` adds a strip of bare paper with four brushed letters. */
const frog = (label: boolean): Painter => (s) => {
  const { w, h } = s, k = h / (label ? 1.2 : 1), paper = '#fff3d7', ink = '#102f36', moss = '#218356', leafGreen = '#a9d63b', gold = '#ffca48', cream = '#fff5ab', coral = '#ff7064', P = (x: number, y: number): Point => [w / 2 + x * k, y * k], m = 0.042, foot = label ? 0.985 : 1 - m / k, side = w / 2 / k - m / k, O = (x: number, y: number, rx: number, ry: number, turn = 0): Point[] => s.round(...P(x, y), rx * k, { ry: ry * k, turn, wobble: 0.015 });
  const paint = (outline: Point[], color: string, angle = 0.4, width = 0.032): void => { s.gouache(outline, color, angle, { width, streak: 0.045 }); }, rim = (outline: Point[], width = 0.0088): void => { s.pen([...outline, outline[0]!], width * k, ink, { taper: 0.1, uneven: 0.55 }); };
  s.fill(paper); s.inside(s.cut(w / 2 - side * k, m, side * 2 * k, foot * k - m, 0.005), () => {
    for (let i = 0; i < 9; i++) paint([P(-2, i * 0.062 - 0.01), P(2, i * 0.062 + s.about(0.01)), P(2, i * 0.062 + 0.08), P(-2, i * 0.062 + 0.08)], blend('#ff7461', '#ffdda2', i / 8), 0.02, 0.045); paint(O(0, 0.396, 0.34, 0.34), gold, 0.7, 0.05);
    s.shape([P(-2, 0.53), P(2, 0.53), P(2, 1.3), P(-2, 1.3)], '#139eac', 1, true); for (let i = 0; i < 9; i++) paint([P(-2, 0.53 + i * 0.056), P(2, 0.53 + i * 0.056), P(2, 0.6 + i * 0.056), P(-2, 0.6 + i * 0.056)], blend('#139eac', '#173562', i / 8), 0.01, 0.045);
    for (let i = 0; i < 110; i++) { const x = s.between(-1, 1), y = 0.545 + s.random() ** 1.2 * 0.45; s.pen([P(x - s.between(0.015, 0.06), y), P(x, y + s.about(0.004)), P(x + s.between(0.015, 0.06), y)], 0.0065, Math.abs(x) < 0.34 && s.random() < 0.55 ? gold : '#78ddd2', { alpha: 0.8 }); }
    for (const o of [-1, 1]) { for (let i = 0; i < 11; i++) { const x = o * (0.33 + i * 0.035 + s.about(0.02)), t = s.between(0.14, 0.4); s.pen([P(x, 0.56), P(x + o * 0.012, 0.56 - t * 0.6), P(x + s.about(0.09), 0.56 - t)], 0.0145, s.pick([moss, '#3f9a52', '#14614a']), { taper: 0.85 }); } for (const [x, y] of [[0.39, 0.363], [0.475, 0.31], [0.56, 0.39]] as const) { s.pen([P(o * x, 0.56), P(o * x + o * 0.01, y)], 0.008, moss); paint(O(o * x + o * 0.01, y, 0.02, 0.068), blend(coral, '#7a2f2a', 0.35), 1.5, 0.014); } }
    paint(O(0, 0.8, 0.45, 0.088), '#14614a'); const pad = [...s.times(38, (_, t): Point => { const q = 0.2 + t * (2 * Math.PI - 0.34); return P(Math.cos(q) * 0.441, 0.777 + Math.sin(q) * 0.085); }), P(0.1, 0.785)]; paint(pad, '#69c777', 0.1); for (let i = 0; i < 13; i++) { const q = 0.35 + i / 13 * 5.9; s.pen([P(0.1, 0.785), P(0.1 + (Math.cos(q) * 0.441 - 0.1) * 0.6, 0.785 + (Math.sin(q) * 0.085 - 0.008) * 0.6), P(Math.cos(q) * 0.42, 0.777 + Math.sin(q) * 0.08)], 0.005, moss, { alpha: 0.7 }); } rim(pad, 0.006);
    for (const [q, color] of [[-1.25, coral], [1.25, coral], [-0.85, blend(coral, paper, 0.3)], [0.85, blend(coral, paper, 0.3)], [-0.42, blend(coral, paper, 0.55)], [0.42, blend(coral, paper, 0.55)], [0, paper]] as const) { const [x, y] = [-0.358, 0.79], l = 0.115, p = (d: number, o: number): Point => P(x + Math.sin(q) * d - Math.cos(q) * o, y - Math.cos(q) * d - Math.sin(q) * o), petal = [p(0, 0), p(l * 0.45, 0.026), p(l, 0), p(l * 0.45, -0.026)]; paint(petal, color, q, 0.016); rim(petal, 0.004); } paint(O(-0.358, 0.782, 0.028, 0.016), gold);
    // Haunches, body, arms, then the head over them.
    for (const o of [-1, 1]) { const haunch = O(o * 0.262, 0.632, 0.088, 0.118, o * 0.42); paint(haunch, moss); s.inside(haunch, () => { paint(O(o * 0.285, 0.575, 0.04, 0.03), leafGreen); }); rim(haunch); for (let i = -1; i < 2; i++) { const toe = O(o * (0.31 + i * 0.045), 0.748 - Math.abs(i) * 0.008, 0.026, 0.016); paint(toe, moss); rim(toe, 0.005); } }
    const body = O(0, 0.62, 0.2, 0.128); paint(body, cream); s.inside(body, () => { paint(O(0, 0.76, 0.22, 0.07), gold); for (let i = 0; i < 5; i++) s.pen([P(-0.1, 0.6 + i * 0.024), P(0, 0.61 + i * 0.024), P(0.1, 0.6 + i * 0.024)], 0.0042, blend(gold, '#b98a2c', 0.5), { alpha: 0.6 }); });
    for (const o of [-1, 1]) { const arm = O(o * 0.146, 0.62, 0.043, 0.143, o * 0.06); paint(arm, leafGreen, 1.4); rim(arm); for (let i = -1; i < 2; i++) { const toe = O(o * 0.159 + i * 0.046, 0.756 - Math.abs(i) * 0.014, 0.022, 0.029, i * 0.4); paint(toe, leafGreen); rim(toe, 0.005); } }
    const head = [...s.times(24, (_, t): Point => { const q = -0.35 + t * (Math.PI + 0.7); return P(Math.cos(q) * 0.32, 0.424 + Math.sin(q) * 0.166); }), P(-0.272, 0.315), P(-0.245, 0.215), P(-0.165, 0.168), P(-0.085, 0.215), P(0, 0.266), P(0.085, 0.215), P(0.165, 0.168), P(0.245, 0.215), P(0.272, 0.315)]; paint(head, leafGreen, 0.2, 0.04);
    s.inside(head, () => { for (const o of [-1, 1]) { paint(O(o * 0.335, 0.4, 0.06, 0.17), '#5db535', 1.4); paint(O(o * 0.224, 0.433, 0.05, 0.03), coral); paint(O(o * 0.064, 0.309, 0.019, 0.013), moss, 0, 0.012); paint(O(o * 0.12, 0.335, 0.011, 0.008), moss, 0, 0.012); } paint([P(-0.33, 0.62), P(-0.24, 0.495), P(-0.12, 0.52), P(0, 0.533), P(0.12, 0.52), P(0.24, 0.495), P(0.33, 0.62)], cream); }); rim(head, 0.0105);
    s.pen([P(-0.19, 0.42), P(-0.11, 0.473), P(0, 0.497), P(0.11, 0.473), P(0.19, 0.42)], 0.0165 * k, ink, { taper: 0.4 });
    for (const o of [-1, 1]) { s.shape(O(o * 0.048, 0.375, 0.008, 0.012), ink); s.shape(O(o * 0.165, 0.286, 0.083, 0.083), ink); paint(O(o * 0.165, 0.286, 0.072, 0.072), cream); s.shape(O(o * 0.165, 0.288, 0.05, 0.052), ink); s.shape(O(o * 0.165 - 0.016, 0.262, 0.017, 0.018), paper); s.shape(O(o * 0.165 + 0.022, 0.303, 0.008, 0.008), paper); }
  });
  if (label) {
    const cell = Math.min(w / 6, 0.15), left = w / 2 - cell * 2, stroke = (i: number, ...xy: number[]): void => { s.pen(Array.from({ length: xy.length / 2 }, (_, j): Point => [left + (i + xy[j * 2]!) * cell + s.about(0.002), (1.018 + xy[j * 2 + 1]! * 0.12) * k]), 0.0215, ink, { taper: 0.25, uneven: 0.5 }); };
    stroke(0, 0.2, 0, 0.18, 0.5, 0.2, 1); stroke(0, 0.18, 0.03, 0.55, 0.0, 0.76, 0.24, 0.55, 0.5, 0.22, 0.52); stroke(0, 0.4, 0.51, 0.62, 0.78, 0.82, 1); for (const i of [1, 3]) { stroke(i, 0.16, 1, 0.34, 0.45, 0.5, 0); stroke(i, 0.5, 0, 0.68, 0.5, 0.84, 1); stroke(i, 0.29, 0.64, 0.5, 0.62, 0.72, 0.65); } stroke(2, 0.18, 1, 0.17, 0.5, 0.18, 0); stroke(2, 0.18, 0, 0.5, 0.52, 0.8, 1); stroke(2, 0.8, 1, 0.82, 0.5, 0.8, 0);
  }
  s.surface = { tooth: 0.55, pigment: 0.35, impasto: 0.4 };
};

export const STORIES: Record<string, Painter> = { animal, 'story-moon': storyMoon, 'story-whale': storyWhale, 'story-balloon': storyBalloon, 'story-frog': frog(false), 'story-frog-rana': frog(true) };
