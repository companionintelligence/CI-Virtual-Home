import { atLight, blend, css, lightness, tone, turned } from './color';
import { smoothed, type Point, type Sheet } from './sheet';

type Painter = (s: Sheet) => void;

/** A leaf's outline and the line of its midrib, from the stalk to the tip. */
export function leaf(x: number, y: number, angle: number, length: number, width: number, { bend = 0.35, belly = 0.8, steps = 10 }: { bend?: number; /** Under 1 puts its widest part near the stalk. */ belly?: number; steps?: number } = {}): { outline: Point[]; rib: Point[] } {
  const rib: Point[] = [[x, y]], left: Point[] = [], right: Point[] = [];
  let px = x, py = y;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps, a = angle + bend * (t - 0.3), r = width / 2 * Math.sin(Math.PI * t ** belly) ** 0.85;
    px += Math.cos(a) * length / steps; py += Math.sin(a) * length / steps;
    rib.push([px, py]);
    if (i < steps) { left.push([px + Math.sin(a) * r, py - Math.cos(a) * r]); right.push([px - Math.sin(a) * r, py + Math.cos(a) * r]); }
  }
  return { outline: [[x, y], ...left, [px, py], ...right.reverse()], rib };
}

/** A strip of land from side to side: its upper edge, and the closed shape below it. */
export function ridge(s: Sheet, base: number, rise: number, scale: number, salt: number): { edge: Point[]; land: Point[]; at: (x: number) => number } {
  const at = (x: number): number => base - rise * ((s.noise.fbm(x * scale + salt * 13.7, salt * 5.1, 3) - 0.5) * 2.4 + 0.35 * Math.sin(x * scale * 1.7 + salt * 2.1)), n = 26, edge = s.times(n, (_, t): Point => { const x = -0.06 + t * (s.w + 0.12); return [x, at(x)]; });
  return { edge, land: [...edge, [s.w + 0.06, s.h + 0.08], [-0.06, s.h + 0.08]], at };
}

const contourHills: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, n = 6, sun: Point = [w * s.pick([0.26, 0.7, 0.76]), h * s.between(0.24, 0.32)], r = 0.115;
  s.fill(s.fade([0, 0], [0, h * 0.7], tone(paper, 0.01), blend(paper, c, 0.42)));
  for (let i = 5; i > 0; i--) s.shape(s.round(...sun, r + i * 0.034, { wobble: 0.004 }), atLight(c, 0.93, 0.8), 0.13);
  s.layer(s.round(...sun, r, { wobble: 0.005 }), s.fade([sun[0], sun[1] - r], [sun[0], sun[1] + r], atLight(c, 0.88, 1.1), atLight(a, 0.74, 1.05)), 0.004);
  const ramp = [blend(paper, b, 0.34), blend(paper, b, 0.62), blend(b, a, 0.2), blend(b, a, 0.62), blend(a, dark, 0.34), blend(a, dark, 0.72)];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), { edge, land } = ridge(s, h * (0.47 + 0.42 * t), h * (0.075 + 0.05 * t), 1.5 - 0.5 * t, i + 1), color = ramp[i]!;
    s.layer(land, s.fade([0, h * (0.36 + 0.42 * t)], [0, h * (0.62 + 0.5 * t)], tone(color, 0.035), tone(color, -0.045)), 0.005 + 0.004 * t);
    // Contours follow the brow and spread out as they go down.
    s.inside(land, () => { for (let k = 1; k < 15; k++) s.line(edge.map(([x, y]): Point => [x, y + k * 0.0135 * (1 + k * 0.09) + 0.004 * Math.sin(x * 9 + k)]), 0.0019, lightness(color) > 0.6 ? tone(color, -0.16) : tone(color, 0.17), 0.62 - k * 0.03); });
  }
  s.surface = { tooth: 0.45, pigment: 0.3, impasto: 0 };
};

const botanicalBranch: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, flip = s.random() < 0.5, X = (x: number): number => w * (flip ? 1 - x : x), stem = smoothed([[X(0.2), h * 1.04], [X(0.31), h * 0.74], [X(0.47), h * 0.47], [X(0.68), h * 0.25], [X(0.87), h * 0.12]], 12), n = 13;
  s.wash(s.round(X(0.58), h * 0.46, 0.36, { ry: 0.31, wobble: 0.16 }), blend(paper, c, 0.42), { strength: 0.5, bleed: 0.06, rim: 0.1 });
  const greens = [b, blend(b, dark, 0.28), blend(b, c, 0.35), blend(b, a, 0.18)];
  const place = (t: number): { p: Point; a: number } => { const i = Math.min(stem.length - 2, Math.floor(t * (stem.length - 1))), p = stem[i]!, q = stem[i + 1]!; return { p, a: Math.atan2(q[1] - p[1], q[0] - p[0]) }; };
  const leaves = s.times(n, (i, t) => { const { p, a: dir } = place(0.17 + 0.82 * t), side = i % 2 ? 1 : -1, last = i === n - 1; return leaf(...p, last ? dir : dir + side * (0.95 - 0.35 * t) + s.about(0.12), (0.27 - 0.13 * t) * s.between(0.88, 1.12), (0.1 - 0.042 * t) * s.between(0.9, 1.1), { bend: -side * s.between(0.15, 0.55) }); });
  // The same leaves once more, pale and shifted, as if seen through the sheet.
  s.c.save(); s.c.translate(flip ? 0.06 : -0.06, 0.05); for (const l of leaves) s.shape(l.outline, blend(paper, b, 0.4), 0.3); s.c.restore();
  s.pen(stem, 0.0105, blend(dark, a, 0.3), { taper: 0.55 });
  for (const { outline, rib } of leaves) {
    const color = s.pick(greens), tip = rib[rib.length - 1]!, root = rib[0]!;
    s.wash(outline, color, { strength: 0.86, bleed: 0.007, rim: 0.4 });
    s.inside(outline, () => {
      s.shape(outline, s.fade(root, tip, css(tone(color, -0.1), 0.55), css(color, 0), css(blend(color, c, 0.6), 0.5)));
      const half = outline.slice(1, rib.length - 1);
      s.shape([...rib, ...[...half].reverse()], tone(color, 0.09), 0.3, true);
      for (let k = 2; k < rib.length - 1; k++) for (const side of [-1, 1]) { const q = rib[k]!, d = Math.atan2(q[1] - rib[k - 1]![1], q[0] - rib[k - 1]![0]) + side * 0.75; s.line([q, [q[0] + Math.cos(d) * 0.026, q[1] + Math.sin(d) * 0.026], [q[0] + Math.cos(d - side * 0.35) * 0.056, q[1] + Math.sin(d - side * 0.35) * 0.056]], 0.0013, tone(color, -0.17), 0.5); }
    });
    s.pen(rib, 0.0036, tone(color, -0.2), { alpha: 0.85, taper: 0.8 });
  }
  for (const t of [0.3, 0.52, 0.71]) {
    const { p, a: dir } = place(t);
    for (let k = 0; k < 4; k++) { const d = dir + (flip ? 1 : -1) * (0.7 + k * 0.28) + s.about(0.2), l = 0.06 + 0.022 * k + s.about(0.01), q: Point = [p[0] + Math.cos(d) * l, p[1] + Math.sin(d) * l], r = s.between(0.0095, 0.0135); s.pen([p, [(p[0] + q[0]) / 2 + 0.006, (p[1] + q[1]) / 2], q], 0.0024, blend(dark, a, 0.4)); s.wash(s.round(...q, r), a, { strength: 0.92, bleed: 0.002, layers: 6, rim: 0.4 }); s.dot(q[0] - r * 0.3, q[1] - r * 0.35, r * 0.22, '#fffaf0', 0.8); }
  }
  s.surface = { tooth: 0.55, pigment: 0.85, impasto: 0 };
};

const colourArches: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, bands = [a, c, blend(b, paper, 0.12), blend(a, dark, 0.45), blend(c, paper, 0.45)], x0 = w * s.between(0.44, 0.56), foot = h * 0.93, wide = Math.min(w, h) * 0.082;
  s.wash(s.cut(w * 0.06, h * 0.07, w * 0.88, h * 0.86, 0.012), blend(paper, c, 0.14), { strength: 0.6, bleed: 0.012, rim: 0.12 });
  const arch = (x: number, r: number, top: number, color: string): void => {
    const turn = top + r, path: Point[] = [[x - r, foot + s.about(0.008)], [x - r + s.about(0.004), (foot + turn) / 2], ...s.times(13, (i): Point => { const q = Math.PI * (1 - i / 12); return [x + Math.cos(q) * r + s.about(0.002), turn - Math.sin(q) * r + s.about(0.002)]; }), [x + r + s.about(0.004), (foot + turn) / 2], [x + r, foot + s.about(0.008)]];
    s.brush(path, wide, color, { bristles: 34, dry: 0.12, streak: 0.035, alpha: 0.8, taper: 0.06 });
    s.brush(path, wide * 0.94, color, { bristles: 26, dry: 0.3, streak: 0.06, alpha: 0.55, taper: 0.08 });
  };
  bands.forEach((color, i) => { const r = 0.42 * h - i * (wide + 0.011) - wide / 2; if (r > wide * 0.5) arch(x0, r, h * 0.12 + i * (wide + 0.011) + wide / 2, color); });
  const side = s.random() < 0.5 ? -1 : 1, sx = x0 + side * w * 0.33, sr = 0.062;
  if (w > 1.15) s.layer(s.round(sx, h * 0.24, sr, { wobble: 0.01 }), atLight(c, 0.8, 1.15), 0.003);
  s.brush([[w * 0.06, foot + 0.012], [w * 0.4, foot + 0.018], [w * 0.94, foot + 0.01]], 0.02, dark, { bristles: 9, dry: 0.6, alpha: 0.7 });
  s.spatter(26, [a, dark], 0.0028);
  s.surface = { tooth: 0.5, pigment: 0.55, impasto: 0.35 };
};

const tidalLines: Painter = (s) => {
  const [paper, a, b, , dark] = s.inks, { w, h } = s, n = Math.round(34 * h), sun: Point = [w * s.pick([0.3, 0.66, 0.72]), h * 0.36], r = 0.2, salt = s.random() * 40;
  s.fill(tone(paper, 0.008));
  const disc = s.round(...sun, r, { wobble: 0.006 }), swell = (x: number, t: number): number => {
    const roll = s.noise.fbm(x * 1.15 + salt, t * 2.6 + salt, 2) - 0.5, near = Math.exp(-(((x - sun[0]) / 0.34) ** 2) - ((t * h - sun[1]) / 0.3) ** 2);
    return roll * 0.17 * (0.35 + t) + 0.02 * Math.sin(x * 7.5 + t * 9 + salt) * (0.3 + 0.7 * t) - near * 0.035 * Math.sin((x - sun[0]) * 5);
  };
  s.wash(disc, a, { strength: 0.9, bleed: 0.006, rim: 0.3 });
  const rows = s.times(n, (_, t) => ({ t, path: s.times(30, (_i, u): Point => { const x = w * (0.055 + 0.89 * u); return [x, h * (0.07 + 0.86 * t) + swell(x, t)]; }) }));
  rows.forEach(({ t, path }, i) => {
    const heavy = i % 7 === 3, color = i === Math.round(n * 0.62) ? a : blend(b, dark, Math.min(1, 0.15 + t * 0.95));
    s.pen(path, heavy ? 0.0086 : 0.0042 + 0.002 * t, color, { taper: 0.5, uneven: 0.45 });
  });
  // Where they cross the sun the lines are left as bare paper.
  s.inside(disc, () => { s.shape(disc, a, 1); for (const [i, { path }] of rows.entries()) s.pen(path, i % 7 === 3 ? 0.0092 : 0.005, tone(paper, 0.01), { taper: 0.1, uneven: 0.35 }); });
  s.surface = { tooth: 0.5, pigment: 0.6, impasto: 0 };
};

const stoneBalance: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, x0 = w * s.between(0.45, 0.55), n = 5, foot = h * 0.86;
  s.wash(s.round(x0 + w * s.pick([-0.17, 0.17]), h * 0.36, 0.22, { wobble: 0.03 }), blend(paper, c, 0.55), { strength: 0.62, bleed: 0.02, rim: 0.12 });
  for (let i = 0; i < 7; i++) s.brush([[w * s.between(0.02, 0.2), foot + 0.012 + i * 0.016], [w * 0.5, foot + 0.016 + i * 0.015 + s.about(0.004)], [w * s.between(0.8, 0.98), foot + 0.012 + i * 0.016]], 0.014 + s.random() * 0.012, blend(paper, b, 0.35 + 0.35 * s.random()), { bristles: 9, dry: 0.7, alpha: 0.5 });
  const shades = [blend(dark, paper, 0.34), a, blend(b, paper, 0.25), blend(c, paper, 0.1), blend(dark, b, 0.4)];
  let top = foot + 0.012;
  for (let i = 0; i < n; i++) {
    const k = 1 - i / n, rx = (0.09 + 0.13 * k) * s.between(0.86, 1.14), ry = rx * s.between(0.36, 0.56), x = x0 + s.about(0.035) * (i ? 1 : 0), y = top - ry * 0.95, turn = s.about(0.09), color = shades[(i + s.seed) % shades.length]!, body = s.round(x, y, rx, { ry, wobble: 0.05, turn });
    s.shape(s.round(x, top + 0.004, rx * 0.62, { ry: 0.012 }), dark, 0.35);
    s.wash(body, color, { strength: 0.94, bleed: 0.004, rim: 0.25 });
    s.inside(body, () => {
      s.shape(body, s.glow([x - rx * 0.35, y - ry * 0.55], rx * 0.08, rx * 1.35, css(tone(color, 0.17), 0.85), css(tone(color, 0.03), 0.35), css(tone(color, -0.17), 0.8)));
      for (let q = 0; q < 90; q++) { const u = s.random() * 6.3, d = Math.sqrt(s.random()); s.dot(x + Math.cos(u) * rx * d, y + Math.sin(u) * ry * d, s.between(0.0006, 0.0026), s.random() < 0.6 ? tone(color, -0.2) : tone(color, 0.2), 0.42); }
      if (i % 2 === 0) { const o = s.about(0.4) * ry; for (const [d, wide] of [[0, 0.0052], [0.016, 0.0022]] as const) s.pen([[x - rx * 1.05, y + o + d], [x - rx * 0.3, y + o - 0.012 + d], [x + rx * 0.4, y + o + 0.007 + d], [x + rx * 1.05, y + o - 0.01 + d]], wide, tone(color, 0.25), { alpha: 0.75, uneven: 0.8 }); }
    });
    top = y - ry * 0.93;
  }
  s.inside([[0, foot], [w, foot], [w, h], [0, h]], () => { s.wash(s.round(x0, foot + 0.045, 0.2, { ry: 0.035, wobble: 0.05 }), blend(dark, b, 0.3), { strength: 0.35, bleed: 0.02, rim: 0 }); }, true);
  s.surface = { tooth: 0.55, pigment: 0.8, impasto: 0 };
};

const sunStudy: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, m = 0.075, x0 = w * 0.5, y0 = h * 0.47, r = 0.155, sea = h * 0.7, block = s.cut(m, m, w - 2 * m, h - 2 * m, 0.006);
  const sky = lightness(paper) > 0.55 ? blend(blend(paper, b, 0.72), dark, 0.12) : blend(paper, b, 0.5);
  s.fill(paper);
  s.shape(block, sky, 1, true);
  const wedge = (x: number, y: number, angle: number, from: number, to: number, wide: number, color: string): void => {
    const p = (q: number, off: number): Point => [x + Math.cos(angle) * q - Math.sin(angle) * off, y + Math.sin(angle) * q + Math.cos(angle) * off];
    s.shape([p(from, 0), p(from + (to - from) * 0.25, wide * 0.5), p(to * 0.96, wide * 0.42), p(to, 0), p(to * 0.97, -wide * 0.42), p(from + (to - from) * 0.25, -wide * 0.5)], color, 0.95);
  };
  s.inside(block, () => {
    for (let k = 0; k < 9; k++) {
      const n = 22 + k * 7, near = r + 0.026 + k * 0.066;
      for (let i = 0; i < n; i++) wedge(x0, y0, (i + (k % 2) * 0.5) / n * 2 * Math.PI + s.about(0.012), near + s.about(0.006), near + 0.056 + s.about(0.011), 0.0105 + k * 0.0012, blend(blend(c, paper, 0.18), a, Math.min(1, k / 8 + s.random() * 0.2)));
    }
    s.shape(s.round(x0, y0, r, { wobble: 0.007 }), a);
    for (let i = 0; i < 40; i++) { const q = s.random() * 6.3, d = Math.sqrt(s.random()) * r * 0.86; wedge(x0 + Math.cos(q) * d, y0 + Math.sin(q) * d, 0.35 + s.about(0.2), 0, s.between(0.012, 0.03), 0.0032, blend(a, paper, 0.55)); }
    s.shape([[0, sea + s.about(0.004)], [w * 0.5, sea], [w, sea + s.about(0.004)], [w, h], [0, h]], blend(b, dark, 0.62), 1, true);
    // The water is what the gouge left standing.
    for (let y = sea + 0.012, k = 0; y < h - m; y += 0.0135 + k * 0.0007, k++) for (let x = m - 0.05 + s.random() * 0.05; x < w - m;) {
      const long = s.between(0.03, 0.12), under = Math.abs(x + long / 2 - x0) < r * (0.55 + k * 0.03) + s.about(0.05);
      wedge(x, y + s.about(0.0025), s.about(0.02), 0, long, 0.0058, under ? blend(c, a, s.random() * 0.6) : blend(paper, b, 0.45)); x += long + s.between(0.012, 0.05);
    }
  }, true);
  s.surface = { tooth: 0.5, pigment: 0.95, impasto: 0.12 };
};

const paperCut: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, grounds = [blend(paper, c, 0.55), blend(paper, b, 0.5), a, blend(b, dark, 0.35), blend(paper, a, 0.3), atLight(c, 0.8)], columns = w > 1.15 ? 3 : 2, rows = 2;
  // Fingers around a spine, the way scissors find them.
  const frond = (x: number, y: number, angle: number, long: number, wide: number, lobes: number): Point[] => {
    const spine = (t: number): { p: Point; d: number } => { const d = angle + 0.35 * Math.sin(t * 3.1 + x * 9); return { p: [x + Math.cos(d) * long * t, y + Math.sin(d) * long * t], d }; }, edge = (sign: number): Point[] => s.times(lobes * 6 + 1, (_, t): Point => { const { p, d } = spine(t), r = wide * (0.16 + 0.84 * Math.abs(Math.sin(Math.PI * t * lobes)) ** 0.7) * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.1)) ** 0.6, back = r * 0.35; return [p[0] - Math.sin(d) * r * sign + Math.cos(d) * back, p[1] + Math.cos(d) * r * sign + Math.sin(d) * back]; });
    return [...edge(1), ...edge(-1).reverse()];
  };
  s.fill(paper);
  const cells: Point[] = [], cw = w / columns, ch = h / rows;
  for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) { s.layer(s.cut(i * cw - 0.012, j * ch - 0.012, cw + 0.02, ch + 0.02, 0.012), grounds[(i * 2 + j * 3 + s.seed) % grounds.length]!, 0.0035); cells.push([(i + 0.5) * cw, (j + 0.5) * ch]); }
  const inks = [dark, a, tone(paper, 0.02), blend(b, dark, 0.15), atLight(c, 0.78, 1.2)];
  cells.forEach(([x, y], i) => {
    const ground = grounds[(Math.floor(i / rows) * 2 + i % rows * 3 + s.seed) % grounds.length]!, color = s.strongest(ground, ...inks.filter((_, k) => (k + i) % 3 !== 0)), up = -Math.PI / 2 + s.about(0.7), size = Math.min(cw, ch);
    s.layer(frond(x - Math.cos(up) * size * 0.42, y - Math.sin(up) * size * 0.42, up, size * 0.88, size * s.between(0.24, 0.33), s.pick([3, 4, 5])), color, 0.009);
    if (i % 2) s.layer(s.round(x + size * 0.3 * s.pick([-1, 1]), y + size * 0.3, size * 0.085, { wobble: 0.03 }), inks[(i + 1) % inks.length]!, 0.006);
  });
  s.layer(frond(w * 0.5 + s.about(0.05), h * 0.86, -Math.PI / 2 + s.about(0.25), h * 0.76, h * 0.17, 4), s.pick([tone(paper, 0.03), dark]), 0.014);
  s.surface = { tooth: 0.6, pigment: 0.4, impasto: 0 };
};

const cityBlocks: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, ground = h * 0.88;
  s.fill(s.fade([0, 0], [0, h], tone(paper, 0.012), blend(paper, c, 0.3)));
  const sun: Point = [w * s.pick([0.22, 0.78]), h * 0.27];
  s.shape(s.round(...sun, 0.115, { wobble: 0.006 }), atLight(a, 0.72, 1.1));
  const front = [a, b, c, blend(a, dark, 0.4), blend(paper, c, 0.35), blend(b, dark, 0.35), blend(paper, a, 0.35)];
  const house = (x: number, wide: number, tall: number, color: string, near: number): void => {
    const y = ground - tall, line = near > 0.5 ? dark : blend(dark, paper, 0.45), roof = s.pick(near > 0.5 ? ['flat', 'gable', 'step', 'arch', 'shed'] : ['flat', 'step', 'spire']), off = 0.0035;
    const top: Point[] = roof === 'gable' ? [[x, y], [x + wide / 2, y - wide * 0.42], [x + wide, y]] : roof === 'shed' ? [[x, y - wide * 0.22], [x + wide, y]] : roof === 'step' ? [[x, y], [x + wide * 0.24, y], [x + wide * 0.24, y - 0.045], [x + wide * 0.72, y - 0.045], [x + wide * 0.72, y], [x + wide, y]]
      : roof === 'spire' ? [[x, y], [x + wide * 0.42, y], [x + wide * 0.5, y - 0.11], [x + wide * 0.58, y], [x + wide, y]] : roof === 'arch' ? [[x, y], ...s.times(9, (_, t): Point => [x + wide * (0.5 - 0.5 * Math.cos(Math.PI * t)), y - Math.sin(Math.PI * t) * wide * 0.3]), [x + wide, y]] : [[x, y], [x + wide, y]], body: Point[] = [...top, [x + wide, ground], [x, ground]];
    // Printed in two runs that never quite line up.
    s.c.save(); s.c.translate(off, -off * 0.7); s.shape(body, color, 1, true); s.inside(body, () => { s.shape([[x + wide * 0.68, 0], [x + wide * 1.1, 0], [x + wide * 1.1, h], [x + wide * 0.68, h]], tone(color, -0.07), 0.8, true); }, true); s.c.restore();
    if (near > 0.2) s.line(body, 0.0028, line, 0.85, { closed: true, sharp: true });
    const cols = Math.max(1, Math.round(wide / 0.052)), rows = Math.max(1, Math.floor((tall - 0.03) / 0.058)), step = wide / cols, pane = Math.min(0.026, step * 0.52), kind = s.pick([0, 1, 2]);
    if (near > 0.2) for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (s.random() < 0.13) continue;
      const wx = x + step * (i + 0.5) - pane / 2 + s.about(0.0015), wy = y + 0.022 + j * 0.058, tallPane = kind === 1 ? 0.034 : pane * 1.15, lit = s.random() < 0.28;
      s.shape(kind === 2 ? [[wx, wy + tallPane], [wx, wy + pane * 0.5], ...s.times(5, (_, t): Point => [wx + pane * (0.5 - 0.5 * Math.cos(Math.PI * t)), wy + pane * 0.5 - Math.sin(Math.PI * t) * pane * 0.5]), [wx + pane, wy + tallPane]] : [[wx, wy], [wx + pane, wy], [wx + pane, wy + tallPane], [wx, wy + tallPane]], lit ? atLight(c, 0.88, 1.2) : lightness(color) > 0.55 ? blend(dark, color, 0.25) : blend(paper, color, 0.2), 0.95, true);
    }
  };
  for (const [near, count, low, high] of [[0, 11, 0.36, 0.6], [0.4, 8, 0.26, 0.48], [1, 7, 0.13, 0.34]] as const) {
    let x = -0.03;
    while (x < w) { const wide = w / count * s.between(0.72, 1.28); house(x, wide, h * s.between(low, high), near === 0 ? blend(paper, b, 0.3 + s.random() * 0.12) : near < 1 ? blend(paper, s.pick(front), 0.62) : s.pick(front), near); x += wide + (near === 1 ? s.pick([0, 0.006, 0.03]) : 0.002); }
    if (near < 1) s.shape([[0, ground - h * 0.16], [w, ground - h * 0.16], [w, ground], [0, ground]], s.fade([0, ground - h * 0.16], [0, ground], css(paper, 0), css(paper, 0.55)), 1, true);
  }
  s.shape([[-0.02, ground], [w + 0.02, ground - 0.002], [w + 0.02, h + 0.02], [-0.02, h + 0.02]], blend(dark, b, 0.2), 1, true);
  for (let i = 0; i < 6; i++) { const x = w * (0.08 + 0.17 * i) + s.about(0.05), r = s.between(0.03, 0.05), y = ground - r * 1.5; s.line([[x, ground + 0.004], [x, y]], 0.005, dark); s.shape(s.round(x + 0.003, y - r * 0.3, r, { ry: r * 1.25, wobble: 0.12 }), blend(b, dark, 0.18 + 0.3 * s.random())); s.line(s.round(x, y - r * 0.3, r, { ry: r * 1.25, wobble: 0.12 }), 0.0022, dark, 0.7, { closed: true }); }
  s.surface = { tooth: 0.5, pigment: 0.7, impasto: 0 };
};

const orbital: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, night = s.seed % 3 !== 0, ground = night ? atLight(blend(dark, b, 0.35), 0.25, 1) : paper, line = night ? blend(paper, c, 0.25) : blend(dark, b, 0.25), x0 = w * s.between(0.42, 0.58), y0 = h * s.between(0.47, 0.55), tilt = s.between(-0.55, -0.25), r = 0.135;
  s.fill(s.glow([x0, y0], 0.05, 0.85, tone(ground, night ? 0.055 : 0.01), ground, tone(ground, night ? -0.035 : -0.02)));
  if (night) for (let i = 0; i < 150; i++) s.dot(s.random() * w, s.random() * h, 0.0007 + s.random() ** 5 * 0.0032, paper, s.between(0.35, 0.95));
  const orbit = (rx: number, ry: number, turn: number, from = 0, to = 1): Point[] => s.times(73, (_, t): Point => { const q = (from + (to - from) * t) * 2 * Math.PI, u = Math.cos(q) * rx, v = Math.sin(q) * ry; return [x0 + u * Math.cos(turn) - v * Math.sin(turn), y0 + u * Math.sin(turn) + v * Math.cos(turn)]; });
  const rings = s.times(8, (i) => ({ rx: 0.235 + i * 0.068, ry: 0.078 + i * 0.031, turn: tilt + (i % 3 - 1) * 0.045 }));
  const planet = (x: number, y: number, size: number, color: string, banded: boolean): void => {
    const body = s.round(x, y, size, { wobble: 0.002, points: 48 });
    s.shape(body, color);
    s.inside(body, () => {
      if (banded) for (let k = -6; k < 7; k++) { const q = y + k * size * 0.17; s.pen([[x - size * 1.1, q + size * 0.36], [x - size * 0.3, q + s.about(size * 0.04)], [x + size * 0.3, q - size * 0.12 + s.about(size * 0.04)], [x + size * 1.1, q - size * 0.42]], size * s.between(0.05, 0.16), k % 3 ? tone(color, k % 2 ? 0.09 : -0.08) : blend(color, c, 0.55), { alpha: 0.75, taper: 0, uneven: 0.7 }); }
      // Shade built from dots, thicker toward the far side.
      const dots = Math.round(1500 * (size / r) ** 2);
      for (let k = 0; k < dots; k++) { const q = s.random() * 6.3, d = Math.sqrt(s.random()), u = Math.cos(q) * d, v = Math.sin(q) * d; if (u * 0.72 + v * 0.7 > s.random() * 1.5 - 0.42) s.dot(x + u * size, y + v * size, 0.0014, atLight(dark, 0.2), 0.6); }
      s.shape(body, s.glow([x - size * 0.4, y - size * 0.45], 0, size * 1.1, css('#fffaf0', 0.36), css('#fffaf0', 0)));
    });
  };
  for (const { rx, ry, turn } of rings) s.line(orbit(rx, ry, turn, 0.5, 1), 0.0021, line, 0.75);
  planet(x0, y0, r, a, true);
  for (const [i, { rx, ry, turn }] of rings.entries()) {
    s.line(orbit(rx, ry, turn, 0, 0.5), i === 2 ? 0.0052 : 0.0021, i === 2 ? c : line, 0.9);
    if (i % 2 || i === 4) { const at = orbit(rx, ry, turn)[Math.floor(s.random() * 72)]!; if (Math.hypot(at[0] - x0, at[1] - y0) > r * 1.25 && at[0] > 0.04 && at[0] < w - 0.04) planet(at[0], at[1], s.between(0.017, 0.042), s.pick([c, b, blend(a, paper, 0.4), turned(c, 40)]), false); }
  }
  s.line(s.round(w * 0.5, h * 0.5, Math.min(w, h) * 0.46, { ry: h * 0.46, wobble: 0 }), 0.0016, line, 0.35, { closed: true });
  s.surface = { tooth: 0.45, pigment: 0.5, impasto: 0 };
};

const wovenGrid: Painter = (s) => {
  const [paper, a, b, c, dark] = s.inks, { w, h } = s, widths = (total: number, n: number): [number, number][] => { const raw = s.times(n, () => s.between(0.7, 1.35)), k = total / raw.reduce((p, q) => p + q, 0); let at = 0; return raw.map((v): [number, number] => { const from = at; at += v * k; return [from + 0.006, at - 0.006]; }); };
  const across = widths(w + 0.08, Math.round(w * 7)).map(([p, q]): [number, number] => [p - 0.04, q - 0.04]), down = widths(h + 0.08, Math.round(h * 7)).map(([p, q]): [number, number] => [p - 0.04, q - 0.04]);
  const warp = [blend(paper, c, 0.45), tone(paper, 0.015), a, blend(paper, b, 0.5), blend(c, paper, 0.15)], weft = [b, blend(paper, a, 0.25), blend(dark, b, 0.25), c, tone(paper, -0.03)];
  s.fill(blend(dark, b, 0.2));
  // Each strip has its own fibers, running its length.
  const strip = (x: number, y: number, sw: number, sh: number, color: string, upright: boolean, lift: number): void => {
    const box = s.cut(x, y, sw, sh, 0.0022);
    s.layer(box, color, lift, true);
    s.inside(box, () => { const n = Math.round((upright ? sw : sh) / 0.0042); for (let i = 0; i < n; i++) { const q = (i + s.random()) / n, d = s.about(0.003); s.line(upright ? [[x + q * sw, y], [x + q * sw + d, y + sh]] : [[x, y + q * sh], [x + sw, y + q * sh + d]], 0.0016, tone(color, s.about(0.13)), 0.5); } }, true);
  };
  across.forEach(([x0, x1], i) => { strip(x0, -0.05, x1 - x0, h + 0.1, warp[i % warp.length]!, true, 0.005); });
  down.forEach(([y0, y1], j) => {
    const color = weft[(j + s.seed) % weft.length]!;
    across.forEach(([x0, x1], i) => {
      if ((i + j) % 2) return;
      const left = across[i - 1]?.[1] ?? x0 - 0.09, right = across[i + 1]?.[0] ?? x1 + 0.09;
      strip(left, y0, right - left, y1 - y0, color, false, 0.006);
      // It dives under its neighbors.
      for (const [from, to] of [[left, left + 0.026], [right, right - 0.026]] as const) s.shape([[from, y0], [to, y0], [to, y1], [from, y1]], s.fade([from, 0], [to, 0], 'rgba(20,12,8,0.42)', 'rgba(20,12,8,0)'), 1, true);
      s.shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], s.fade([x0, 0], [x1, 0], 'rgba(255,250,240,0)', 'rgba(255,250,240,0.13)', 'rgba(255,250,240,0)'), 1, true);
    });
  });
  s.surface = { tooth: 0.7, pigment: 0.3, impasto: 0 };
};

export const STYLES: Record<string, Painter> = {
  'contour-hills': contourHills, 'botanical-branch': botanicalBranch, 'colour-arches': colourArches, 'tidal-lines': tidalLines, 'stone-balance': stoneBalance, 'sun-study': sunStudy, 'paper-cut': paperCut, 'city-blocks': cityBlocks, orbital, 'woven-grid': wovenGrid,
};
