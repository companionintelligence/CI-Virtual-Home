import type { Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { LOOSE, TAU, about, blend, times } from '../c/common';
import { silhouette } from '../c/vessels';
import { limb } from '../d/shapes';
import { CARD, LEAD, OAK, PALE, WALNUT, arc, bead, blocks, cut, hues, isFine, paperTree, pavilion, pedestal, rect, round, strip, type Make } from './models2';

const KRAFT: Surface = { finish: 'paper', color: '#b08a5e' }, TAPE: Surface = { finish: 'paper', color: '#e3d5ae' };
const circle = (r: number, n: number, y = 0): Vec3[] => round(0, 0, r, n).map(([u, v]): Vec3 => [u, v + y, 0]);

/** 1: a mill wheel over its tray. */
const mill: Make = (p) => {
  const { b } = p, hue = hues(p), top = 0.81, wood = p.paint(OAK), pale = p.paint(PALE), dark = p.paint(WALNUT), hub = 0.186, z = 0.044;
  pedestal(p, 0.46, top, 0.38, '#9a9c9a');
  b.place([0, top, -0.02], -24, () => {
    blocks(b, wood, [[0, 0, 0, 0.36, 0.012, 0.2]], { bevel: 0.002 });
    const zinc = hue('steel', '#8f979a'), w = 0.155, d = 0.062;
    b.sweep(zinc, [[-0.002, 0], [-0.002, 0.019], [0.002, 0.019], [0.002, 0]], [[w, 0.012, d], [w, 0.012, -d], [-w, 0.012, -d], [-w, 0.012, d]], { closed: true });
    b.quad(hue('gloss', '#5b6f72'), [-w, 0.024, d], [2 * w, 0, 0], [0, 0, -2 * d], LOOSE);
    for (const s of [-1, 1]) {
      blocks(b, wood, [[0, 0.012, s * 0.085, 0.024, hub + 0.012, 0.018]], { bevel: 0.0015, upright: true });
      for (const t of [-1, 1]) b.place([t * 0.012, 0.012, s * 0.085], 0, () => { cut(b, wood, t > 0 ? [[0, 0], [0.045, 0], [0, 0.07]] : [[0, 0], [0, 0.07], [-0.045, 0]], -0.005, 0.005); });
      b.place([0, hub, s * z], 0, () => {
        b.sweep(pale, [[-0.008, -0.005], [-0.008, 0.005], [0.008, 0.005], [0.008, -0.005]], circle(0.12, b.segments(24, 12)), { closed: true, up: [0, 0, 1] });
        for (let k = 0; k < 6; k++) b.place([0, 0, 0], 0, () => { b.box(pale, [-0.0055, 0.014, -0.004], [0.0055, 0.114, 0.004], { ...LOOSE, upright: true, skip: ['T', 'B'] }); }, { roll: k * 60 + 15 });
      });
    }
    b.place([0, hub, 0], 0, () => { for (let k = 0; k < 12; k++) b.place([0, 0, 0], 0, () => { b.box(k % 5 === 2 ? pale : wood, [-0.003, 0.104, -0.056], [0.003, 0.152, 0.056], LOOSE); }, { roll: k * 30 }); });
    b.cylinder(dark, [0, hub, -0.102], [0, hub, 0.102], 0.0075, { segments: 9, bevel: 0.0015 }); b.cylinder(dark, [0, hub, -0.052], [0, hub, 0.052], 0.02, { segments: 12, bevel: 0.002 });
  });
};

/** 2: a cinema's lobby in white card. */
const lobby: Make = (p) => {
  const { b } = p, hue = hues(p), y = 0.79, w = 0.27, h = 0.35, card = p.paint(CARD), board = hue('gloss', '#f0eee7'), gray = p.paint({ ...CARD, color: '#a7a8a4' }), lead = p.paint({ ...LEAD, color: '#4b4e52' }), back = -0.15;
  pedestal(p, 0.56, y, 0.36, '#dcd9d1', false);
  b.place([0, y, 0], 0, () => {
    blocks(b, p.paint({ ...CARD, color: '#d8d5cc' }), [[0, 0, 0, 2 * w, 0.006, 0.31]], { bevel: 0.001 }); blocks(b, card, [[0, 0.006, back, 2 * w, h, 0.006]], { bevel: 0.001 });
    for (const s of [-1, 1]) b.place([s * (w - 0.003), 0, 0], 90, () => { cut(b, card, s < 0 ? [[-0.12, 0.006], [0.147, 0.006], [0.147, h], [0.04, h], [-0.12, 0.17]] : [[-0.12, 0.006], [0.02, 0.006], [0.02, 0.13], [0.075, 0.13], [0.075, 0.006], [0.147, 0.006], [0.147, h], [0.04, h], [-0.12, 0.17]], -0.003, 0.003); });
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.098; blocks(b, gray, [[x, 0.042, back + 0.005, 0.08, 0.104, 0.005]], { skip: ['N'] }); b.quad(board, [x - 0.0355, 0.0465, back + 0.0082], [0.071, 0, 0], [0, 0.095, 0], LOOSE); }
    b.place([0, 0.25, back + 0.003], 0, () => {
      b.place([0, 0, 0], 0, () => { b.lathe(gray, [0, 0, 0], [[0.093, 0], [0.093, 0.011], [0.089, 0.013], [0.086, 0.009]], 32, 50); b.lathe(board, [0, 0, 0], [[0.087, 0.009], [0, 0.009]], 32); }, { pitch: 90 });
      for (let i = 0; i < 12; i++) b.place([0, 0, 0.0095], 0, () => { const l = i % 3 ? 0.008 : 0.014; b.quad(lead, [-0.0015, 0.081 - l, 0], [0.003, 0, 0], [0, l, 0], LOOSE); }, { roll: i * 30 });
      for (const [l, q, a] of [[0.066, 0.0045, -64], [0.044, 0.007, 52]] as const) b.place([0, 0, 0.0105], 0, () => { b.quad(lead, [-q / 2, -0.01, 0], [q, 0, 0], [0, l + 0.01, 0], LOOSE); }, { roll: a });
    });
    b.place([0.13, 0.006, 0.03], -16, () => { blocks(b, gray, [[0, 0, 0, 0.17, 0.056, 0.034]]); blocks(b, card, [[-0.057, 0.008, 0.017, 0.048, 0.04, 0.003], [0, 0.008, 0.017, 0.048, 0.04, 0.003], [0.057, 0.008, 0.017, 0.048, 0.04, 0.003], [0, 0.056, 0.003, 0.182, 0.005, 0.048]], { skip: [] }); blocks(b, card, [[-0.045, 0.061, 0, 0.026, 0.018, 0.018]]); });
    const posts = times(4, (i): Vec2 => [-0.2 + i * 0.062, 0.088 - i * 0.012]);
    posts.forEach(([x, z], i) => { b.cylinder(gray, [x, 0.006, z], [x, 0.046, z], 0.0022, { segments: 5, bevel: 0 }); b.cylinder(gray, [x, 0.006, z], [x, 0.009, z], 0.008, { segments: 8, bevel: 0 }); const q = posts[i + 1]; if (q) b.tube(lead, [[x, 0.042, z], [(x + q[0]) / 2, 0.028, (z + q[1]) / 2], [q[0], 0.042, q[1]]], 0.0012, { segments: 5, smooth: 2, caps: false }); });
  });
};

/** 3: a ticket kiosk for children. */
const kiosk: Make = (p) => {
  const { b } = p, hue = hues(p), paint: Surface = { finish: 'paintedWood', color: '#3f7f84' }, teal = p.paint(paint), cream = hue('paintedWood', '#e4dcc6'), ply = hue('plywood', '#cfae7e'), w = 0.25, d = 0.2, h = 0.9, y0 = 0.5;
  const hole: Vec2[] = [[-0.15, y0], [0.15, y0], [0.15, 0.7], ...arc(0, 0.7, 0.15, 0, 180, b.segments(12, 6)).slice(1, -1).map(([x, y]): Vec2 => [x, 0.7 + (y - 0.7) * 0.66]), [-0.15, 0.7]];
  cut(b, teal, rect(-w, 0.03, w, h), d - 0.012, d, { holes: [hole], sides: ply });
  b.box(teal, [-w, 0.03, -d], [w, h, d - 0.012], { skip: ['S', 'T', 'B'] }); b.box(ply, [-w + 0.015, 0, -d + 0.015], [w - 0.015, 0.03, d - 0.015], { ...LOOSE, skip: ['T', 'B'] });
  // Inside: a back wall, two side walls and a counter, darker toward the roof.
  const lining = hue('paintedWood', '#b49a75'), dusk = { shade: (_: number, v: number): number => 0.42 - v * 0.3 }, [s0, s1, back] = [w - 0.012, 0.46, -d + 0.02];
  b.grid(lining, 1, 1, (u, v) => [(u * 2 - 1) * s0, s1 + v * (h - s1), back], dusk); for (const s of [-1, 1]) b.grid(lining, 1, 1, (u, v) => [s * s0, s1 + v * (h - s1), s * (0.5 - u) * 2 * (d - 0.02)], dusk);
  b.grid(ply, 1, 1, (u, v) => [(u * 2 - 1) * s0, s1, (0.5 - v) * 2 * (d - 0.012)], { shade: (_, v) => 0.62 - v * 0.3 });
  blocks(b, ply, [[0, y0 - 0.022, d + 0.012, 0.36, 0.02, 0.1]], { bevel: 0.003, skip: [] });
  for (const s of [-1, 1]) { b.place([s * 0.13, y0 - 0.022, d], 0, () => { b.place([0, 0, 0], 90, () => { cut(b, ply, [[0, 0], [0, -0.055], [-0.045, 0]], -0.006, 0.006); }); }); blocks(b, cream, [[s * (w - 0.012), 0.03, d, 0.03, h - 0.03, 0.012]], { bevel: 0.002 }); }
  blocks(b, cream, [[0, 0.09, d, 0.36, 0.012, 0.008], [0, 0.4, d, 0.36, 0.012, 0.008], [-0.174, 0.102, d, 0.012, 0.298, 0.008], [0.174, 0.102, d, 0.012, 0.298, 0.008]], { bevel: 0.001 });
  b.place([0, 0, -d], 180, () => { b.quad(hue('paintedWood', '#2f6266'), [-0.15, 0.05, 0.0008], [0.3, 0, 0], [0, 0.78, 0], LOOSE); b.quad(teal, [-0.146, 0.054, 0.0016], [0.292, 0, 0], [0, 0.772, 0], LOOSE); bead(b, hue('brass'), [0.12, 0.46, 0.0016], 0.014); });
  // The roof's stripes end in a hanging edge of rounded flaps.
  const red = hue('paintedWood', '#a52a20'), white = hue('paintedWood', '#e9e3d6'), eave = h + 0.012, peak = 1.1, X = 0.298, Z = 0.248, r = 0.035;
  for (let k = 0; k < 4; k++) b.place([0, 0, 0], k * 90, () => {
    const [a, c, n] = k % 2 ? [Z, X, 7] : [X, Z, 9];
    for (let i = 0; i < n; i++) {
      const x0 = -a + 2 * a * i / n, x1 = -a + 2 * a * (i + 1) / n, t = (x: number): number => x / a * r, brush = i % 2 ? white : red;
      b.polygon(brush, [[x0, eave, c], [x1, eave, c], [t(x1), peak, r], [t(x0), peak, r]], { bake: false });
      const flap = [...arc((x0 + x1) / 2, eave - 0.02, (x1 - x0) / 2, 180, 360, b.segments(4, 2)), [x1, eave], [x0, eave]].map(([x, y]): Vec3 => [x!, y!, c]);
      b.polygon(brush, flap, { bake: false }); b.polygon(brush, [...flap].reverse().map(([x, y, z]): Vec3 => [x, y, z - 0.004]), { bake: false });
    }
  });
  b.quad(cream, [-X, eave - 0.001, -Z], [2 * X, 0, 0], [0, 0, 2 * Z], LOOSE);
  b.cylinder(hue('brass'), [0, peak - 0.01, 0], [0, peak + 0.022, 0], 0.04, { segments: 14, top: 0.026, bevel: 0.002 }); b.ellipsoid(hue('gloss', '#f0a02c', 'led'), [0, peak + 0.052, 0], [0.036, 0.04, 0.036], { segments: 14 });
};

/** 4: a lighthouse of cardboard and cards with questions. */
const lighthouse: Make = (p) => {
  const { b, random } = p, hue = hues(p), red = hue('paper', '#a82b21'), white = hue('paper', '#e8e2d4'), yellow = hue('paper', '#e2b13a'), dark = hue('paper', '#3b3a3c'), gray = hue('paper', '#8b8d8f'), z0 = -0.09, y0 = 0.085, n = 22;
  b.place([0, 0, z0], 0, () => {
    const rim = isFine(b) ? 13 : 8, rings = [[0.215, 0, 0.16], [0.18, 0.04, 0.24], [0.12, 0.092, 0.2], [0.075, 0.088, 0.1]] as const, points = rings.flatMap(([r, y, wild]) => times(rim, (i): Vec3 => { const a = (i + random() * 0.5) / rim * TAU, q = r * (1 + (random() - 0.5) * wild); return [Math.cos(a) * q * 1.1, y > 0 ? y * (1 + (random() - 0.5) * 0.4) : 0, -Math.sin(a) * q * 0.82]; }));
    b.mesh(gray, points, times(3, (k) => times(rim, (i): [number, number, number][] => { const a = k * rim + i, c = k * rim + (i + 1) % rim; return [[a, c, c + rim], [a, c + rim, a + rim]]; }).flat()).flat(), 8);
    const radius = (t: number): number => 0.074 - 0.03 * t, high = 0.31;
    for (let i = 0; i < 5; i++) b.lathe(i % 2 ? white : red, [0, y0, 0], [[radius(i / 5), high * i / 5], [radius((i + 1) / 5), high * (i + 1) / 5]], n);
    b.lathe(dark, [0, y0 + high, 0], [[0.044, 0], [0.062, 0.004], [0.062, 0.01], [0, 0.01]], n, 40);
    b.lathe(yellow, [0, y0 + high + 0.01, 0], [[0.034, 0], [0.034, 0.06]], 16); b.lathe(red, [0, y0 + high + 0.07, 0], [[0, 0], [0.045, 0], [0.004, 0.04], [0, 0.041]], 16, 30); b.cylinder(dark, [0, y0 + high + 0.108, 0], [0, y0 + high + 0.128, 0], 0.004, { segments: 6, bevel: 0 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = Math.cos(a), s = Math.sin(a); b.cylinder(dark, [c * 0.0345, y0 + high + 0.01, s * 0.0345], [c * 0.0345, y0 + high + 0.07, s * 0.0345], 0.0022, { segments: 5, bevel: 0, caps: false }); if (isFine(b)) b.cylinder(dark, [c * 0.059, y0 + high + 0.01, s * 0.059], [c * 0.059, y0 + high + 0.034, s * 0.059], 0.0014, { segments: 5, bevel: 0, caps: false }); }
    b.tube(dark, round(0, 0, 0.059, b.segments(16, 9)).map(([x, z]): Vec3 => [x, y0 + high + 0.034, z]), 0.0016, { segments: 5, closed: true });
    b.polygon(dark, [[-0.016, y0 + 0.004, 0.0755], [0.016, y0 + 0.004, 0.0755], ...arc(0, y0 + 0.04, 0.016, 0, 180, 5).map(([x, y]): Vec3 => [x, y, 0.0755 - (y - y0) * 0.09])], { bake: false });
    for (const [t, a] of [[0.44, -14], [0.72, 12]] as const) b.place([0, y0 + high * t, 0], a, () => { b.quad(dark, [-0.008, 0, radius(t) + 0.0012], [0.016, 0, 0], [0, 0.022, -0.002], LOOSE); });
  });
  for (const [i, color] of ['#5b8bb0', '#d9a43c', '#c2604c', '#7ba06a', '#a58bb8'].entries()) b.place([(i - 2) * 0.088, 0.001 + i * 0.0016, 0.158 + Math.abs(i - 2) * -0.012], (2 - i) * 13, () => {
    blocks(b, hue('paper', color), [[0, 0, 0, 0.092, 0.0014, 0.132]]);
    const ink = hue('paper', '#2f2d2c'); strip(b, ink, [[-0.017, -0.024], [-0.008, -0.04], [0.011, -0.039], [0.017, -0.022], [0.004, -0.004], [0, 0.014]], (t) => 0.0048 + 0.002 * Math.sin(t * 7 + i), 0.0018, 2); b.polygon(ink, round(0.001, -0.031, 0.0042, 7).map(([x, z]): Vec3 => [x, 0.0018, -z]), { bake: false });
  });
};

/** 5: a corner bookcase tried out in cardboard. */
const bookcase: Make = (p) => {
  const { b } = p, kraft = p.paint(KRAFT), edge = p.paint({ ...KRAFT, color: '#8c6a45' }), tape = p.paint(TAPE), long = 0.385, h = 1.18, t = 0.007, r = 0.34;
  b.place([0, 0, -0.2], -45, () => {
    // The corner stands at the origin, its panels along +x and +z.
    b.box(kraft, [0, 0, -t], [long, h, 0], { skip: ['B'] }); b.box(p.paint({ ...KRAFT, color: '#a98357' }), [-t, 0, -t], [0, h, long], { skip: ['B'] });
    for (let i = 0; i < 4; i++) {
      const y = 0.1 + i * 0.29, q = r - i * 0.012, outline: Vec2[] = [[0, 0], ...arc(0, 0, q, 0, 90, b.segments(12, 6))];
      b.prism(kraft, outline, y, y + t, { sides: edge, bottom: true, bake: false });
      // On either wall one strip along the joint and two torn ones pressed across it.
      for (const turned of [false, true]) for (const [u, wide, l] of [[0.04, 0.235, 0.013], [0.085, 0.024, 0.052], [0.215, 0.024, 0.046]] as const) {
        const a = u + about(p, 0.014), s = turned ? -1 : 1, on = l > 0.02 ? 0.0005 : 0, at = (along: number, out: number, up: number): Vec3 => (turned ? [out, up, along] : [along, up, out]), put = (one: Vec3, two: Vec3, three: Vec3, four: Vec3): void => { b.polygon(tape, s > 0 ? [one, two, three, four] : [four, three, two, one], { bake: false }); }, skew = about(p, 0.004), lie = y + t + 0.0006 + on, wall = 0.0008 + on;
        put(at(a, l, lie), at(a + wide, l + skew, lie), at(a + wide, 0.0006, lie), at(a, 0.0006, lie)); put(at(a, wall, y + t), at(a + wide, wall, y + t), at(a + wide - skew, wall, y + t + l + skew), at(a + skew, wall, y + t + l));
      }
    }
    for (const y of [0.24, 0.62, 1.0]) for (const s of [0, 1]) b.polygon(tape, s ? [[0.0008, y, 0.045], [0.0008, y, 0], [0.0008, y + 0.024, 0], [0.0008, y + 0.024, 0.045]] : [[0, y, 0.0008], [0.045, y, 0.0008], [0.045, y + 0.024, 0.0008], [0, y + 0.024, 0.0008]], { bake: false });
  });
};

/** 6: a heron on one leg. */
const heron: Make = (p) => {
  const { b } = p, hue = hues(p), metal = hue('bronze', '#6f5a3c'), y = 0.046, side: Vec3 = [0, 0, 1], stop = (x: number, h: number, wide: number, deep = wide, z = 0): { at: Vec3; wide: number; deep: number } => ({ at: [x, h, z], wide, deep });
  b.lathe(hue('honedStone', '#3c3e41'), [0, 0, 0], [[0.154, 0], [0.156, 0.04], [0.151, y], [0, y]], 30, 40);
  b.place([-0.03, 0, 0], 200, () => {
    limb(b, metal, [stop(-0.2, 0.452, 0.012, 0.006), stop(-0.12, 0.5, 0.036, 0.03), stop(-0.01, 0.55, 0.052, 0.058), stop(0.066, 0.61, 0.036, 0.042), stop(0.092, 0.668, 0.019, 0.021)], { side, segments: 11 });
    limb(b, metal, [stop(0.09, 0.655, 0.019, 0.021), stop(0.106, 0.715, 0.014), stop(0.08, 0.775, 0.012), stop(0.048, 0.825, 0.0115), stop(0.052, 0.885, 0.012), stop(0.092, 0.922, 0.016, 0.017), stop(0.128, 0.921, 0.013, 0.012)], { side, segments: 9 });
    b.cylinder(metal, [0.13, 0.922, 0], [0.262, 0.903, 0], 0.0095, { segments: 7, top: 0.0012, bevel: 0, caps: false }); b.tube(metal, [[0.098, 0.936, 0], [0.05, 0.938, 0], [-0.012, 0.912, 0]], 0.004, { segments: 5, smooth: 2, taper: (t) => 1 - t * 0.7 });
    for (const s of [-1, 1]) { limb(b, metal, [stop(0.045, 0.588, 0.008, 0.03, s * 0.043), stop(-0.05, 0.545, 0.011, 0.042, s * 0.05), stop(-0.13, 0.495, 0.007, 0.026, s * 0.036), stop(-0.215, 0.435, 0.003, 0.006, s * 0.014)], { side, segments: 8 }); b.ellipsoid(metal, [0.105, 0.928, s * 0.0145], [0.0032, 0.0032, 0.0022], { segments: 6 }); }
    b.tube(metal, [[-0.004, y, 0.006], [-0.008, 0.16, 0.006], [-0.02, 0.27, 0.006], [-0.01, 0.4, 0.008], [-0.006, 0.52, 0.01]], 0.0068, { segments: 7, taper: (t) => (Math.abs(t - 0.5) < 0.05 ? 1.35 : 0.9 + t * t * 1.5) });
    for (const a of [-32, 0, 32, 180]) b.place([-0.004, y + 0.0045, 0.006], a + 90, () => { b.tube(metal, [[0, 0.004, 0], [0, 0.001, 0.03], [0, 0, a === 180 ? 0.036 : 0.062]], 0.0045, { segments: 5, taper: (t) => 1 - t * 0.5 }); });
    b.tube(metal, [[0.0, 0.52, -0.014], [0.045, 0.42, -0.016], [0.058, 0.392, -0.016], [-0.045, 0.35, -0.014], [-0.07, 0.322, -0.013]], 0.0066, { segments: 6, taper: (t) => 1.6 - t * 0.9 });
    for (const s of [-1, 0, 1]) b.tube(metal, [[-0.066, 0.326, -0.013], [-0.09, 0.3, -0.013 + s * 0.008], [-0.092, 0.268, -0.013 + s * 0.012]], 0.0036, { segments: 5, taper: (t) => 1 - t * 0.5 });
  });
  b.place([0.13, 0, 0.225], -14, () => {
    blocks(b, p.paint(WALNUT), [[0, 0, 0, 0.09, 0.018, 0.026]], { bevel: 0.002 });
    b.place([0, 0.012, 0.001], 0, () => { blocks(b, hue('paper', '#ece8dd'), [[0, 0, 0, 0.112, 0.074, 0.0014]]); for (const [v, w, h] of [[0.044, 0.08, 0.0085], [0.028, 0.06, 0.003]] as const) b.quad(p.paint(LEAD), [-0.044, v, 0.0011], [w, 0, 0], [0, h, 0], LOOSE); }, { pitch: -14 });
  });
};

/** 7: six urns from one kiln. */
const urns: Make = (p) => {
  const { b } = p, hue = hues(p), color = p.item.color ?? '#2a4796', clay = hue('ceramic', '#b98a63'), deep = hue('plaster', blend(color, '#000000', 0.82));
  // The glaze ran thick on some and thin on others, down to the bare clay of the foot.
  const glazes = [0.3, 0.42, 0.52].map((k) => hue('porcelain', blend(color, '#1b2436', k))), curve = silhouette([[0.052, 0.034], [0.07, 0.13], [0.086, 0.25], [0.08, 0.33], [0.047, 0.385], [0.039, 0.42], [0.053, 0.448]]), rows = 6;
  const body: Vec2[] = [...Array.from({ length: rows + 1 }, (_, i) => curve(i / rows)), [0.048, 0.452], [0.034, 0.41]];
  for (let i = 0; i < 6; i++) b.place([(i % 3 - 1) * 0.194 + about(p, 0.004), 0, (i < 3 ? -0.13 : 0.135) + about(p, 0.005)], 30 + about(p, 24), () => {
    const n = i > 2 ? 15 : 14, glaze = glazes[(i * 2) % 3]!;
    b.lathe(clay, [0, 0, 0], [[0.044, 0], [0.0535, 0.036]], n, 70); b.lathe(glaze, [0, 0, 0], body, n, 75); b.lathe(deep, [0, 0, 0], [[0.034, 0.41], [0, 0.4]], n);
    for (const s of [0, 180]) b.place([0, 0, 0], s, () => { b.tube(glaze, [[0.036, 0.419, 0], [0.072, 0.421, 0], [0.091, 0.383, 0], [0.078, 0.327, 0]], 0.0078, { segments: 4, smooth: 2, caps: false, taper: (t) => 1.12 - 0.3 * Math.sin(t * Math.PI) }); });
    b.occluder([-0.06, 0, -0.06], [0.06, 0.33, 0.06]);
  });
  const x = 0.024, z = 0.232; b.tube(hue('cotton', '#cdbf9f'), [[-0.02, 0.41, 0.178], [x - 0.004, 0.385, 0.2], [x, 0.34, z - 0.005]], 0.0013, { segments: 5, caps: false });
  b.place([x, 0.345, z], 6, () => { cut(b, hue('paper', '#9a7449'), [[-0.026, -0.085], [0.026, -0.085], [0.026, -0.014], [0.014, 0], [-0.014, 0], [-0.026, -0.014]], 0, 0.0016); }, { pitch: 8, roll: 6 });
};

/** 8: water runs from a clay bowl into a glass that tells the time. */
const waterClock: Make = (p) => {
  const { b } = p, hue = hues(p), top = 0.76, clay = hue('plaster', '#b06a42'), wood = p.paint(OAK), glass = hue('gloss', '#c4d6d2', 'glass'), water = hue('gloss', '#6d98a0'), lead = p.paint({ ...LEAD, color: '#43474b' }), r = 0.05, h = 0.23, y = 0.026, fill = 0.115;
  pedestal(p, 0.42, top, 0.36, '#9c9d9a');
  b.place([0, top, -0.015], 0, () => {
    blocks(b, wood, [[0, 0, 0, 0.27, 0.018, 0.2]], { bevel: 0.002 }); blocks(b, wood, [[0, 0.018, -0.075, 0.03, 0.3, 0.02]], { bevel: 0.0015, upright: true }); blocks(b, wood, [[0, 0.018, 0.02, 0.13, 0.008, 0.13]], { bevel: 0.0015 });
    b.place([0, 0.31, 0.012], 0, () => { b.sweep(wood, [[-0.012, -0.005], [-0.012, 0.005], [0.006, 0.005], [0.006, -0.005]], round(0, 0, 0.062, b.segments(16, 8)).map(([x, z]): Vec3 => [x, 0, -z]), { closed: true }); blocks(b, wood, [[0, -0.005, -0.078, 0.03, 0.01, 0.03]], { skip: [] }); });
    b.lathe(clay, [0, 0.29, 0.012], [[0, 0], [0.026, 0.002], [0.052, 0.018], [0.08, 0.052], [0.098, 0.108], [0.104, 0.112], [0.1, 0.117], [0.092, 0.112], [0.075, 0.07]], 26, 40);
    b.lathe(water, [0, 0.29, 0.012], [[0.09, 0.098], [0, 0.098]], 24);
    b.cylinder(clay, [0, 0.303, 0.045], [0, 0.291, 0.066], 0.0095, { segments: 8, top: 0.0065, bevel: 0.001 }); b.cylinder(water, [0, y + fill, 0.064], [0, 0.291, 0.064], 0.0014, { segments: 5, bevel: 0, caps: false });
    b.lathe(water, [0, y, 0.03], [[0, 0.004], [r - 0.004, 0.004], [r - 0.004, fill], [0, fill]], 20, 30); b.lathe(glass, [0, y, 0.03], [[0, 0], [r, 0], [r, h], [r - 0.003, h], [r - 0.003, fill]], 24, 40); b.tube(hue('gloss', '#a9c2bd'), round(0, 0, r - 0.0015, b.segments(20, 10)).map(([x, z]): Vec3 => [x, y + h, 0.03 + z]), 0.0018, { segments: 5, closed: true });
    for (let i = 0; i < 9; i++) { const a = i % 3 ? 0.24 : 0.42; b.grid(lead, 2, 1, (u, v) => [Math.sin((u - 0.5) * a) * (r + 0.0007), y + 0.025 + i * 0.022 + v * 0.0026, 0.03 + Math.cos((u - 0.5) * a) * (r + 0.0007)]); }
  });
};

/** 9: a pavilion on a sculptor's stand. */
const stand: Make = (p) => {
  const { b } = p, hue = hues(p), wood = p.paint(OAK), pale = p.paint(PALE), top = 0.86;
  for (let i = 0; i < 3; i++) b.place([0, 0, 0], i * 120 + 60, () => { b.along([0, 0.0022, 0.215], [0, top - 0.06, 0.075], (l) => { b.box(wood, [-0.015, 0, -0.012], [0.015, l, 0.012], { ...LOOSE, bevel: 0.0025, upright: true }); }); b.box(wood, [-0.011, 0.33, 0], [0.011, 0.352, 0.15], { ...LOOSE }); });
  b.prism(wood, times(6, (i): Vec2 => { const a = (Math.floor(i / 2) / 3 + (i % 2 ? 0.055 : -0.055)) * TAU + Math.PI / 6 + TAU / 6; return [Math.cos(a) * 0.115, Math.sin(a) * 0.115]; }), top - 0.075, top - 0.05, { bake: false, bottom: true });
  b.cylinder(hue('steel'), [0, top - 0.055, 0], [0, top - 0.018, 0], 0.03, { segments: 16, bevel: 0.002 });
  b.lathe(pale, [0, top - 0.022, 0], [[0, 0], [0.196, 0], [0.2, 0.004], [0.2, 0.018], [0.196, 0.022], [0, 0.022]], 34, 40);
  b.place([-0.035, top, -0.015], 10, () => { pavilion(p, 0.122, 0.17); }); paperTree(p, [0.135, top, 0.055], 0.125);
};

export const floorModels: readonly Make[] = [mill, lobby, kiosk, lighthouse, bookcase, heron, urns, waterClock, stand];
