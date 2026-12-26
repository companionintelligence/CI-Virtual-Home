import { blend, tone } from './color';
import type { Point, Sheet } from './sheet';

/** A comb out of a hive: honey under wax along the top, a belt of pollen, brood in the middle and open cells at the edge, with the bees that sit on it. Its cells are 5.4 mm wide when the sheet is 0.26 m high. */
export function comb(s: Sheet): void {
  const step = 0.0208, row = step * 0.866, r = step * 0.55, wax = '#c08a3a', cx = s.w * s.between(0.42, 0.58), cy = s.h * 0.68;
  s.fill('#8f5f22');
  for (let j = 0; j * row < s.h + row; j++) for (let i = 0; i * step < s.w + step; i++) {
    const x = i * step + (j % 2) * step / 2, y = j * row, far = Math.hypot((x - cx) / (s.w * 0.36), (y - cy) / (s.h * 0.46)) + s.about(0.07), hex = (k: number, dy = 0): Point[] => Array.from({ length: 6 }, (_, q): Point => { const a = (q + 0.5) / 6 * Math.PI * 2; return [x + Math.cos(a) * r * k, y + dy + Math.sin(a) * r * k]; });
    if (far < 0.8) { const open = s.random() < 0.05; s.shape(hex(0.94), open ? '#4a2c12' : tone('#b0803f', s.about(0.05)), 1, true); if (open) s.dot(x, y + r * 0.1, r * 0.45, '#d9c9a4'); else s.dot(x, y - r * 0.15, r * 0.4, '#c79a58', 0.6); }
    else if (far < 1.02) { s.shape(hex(0.94), '#4a2c12', 1, true); s.shape(hex(0.78), s.pick(['#d98a1e', '#e3b03a', '#b5531f', '#8f7a2c', '#e08f2a']), 0.95, true); }
    else if (y < s.h * 0.4 + s.about(0.1)) { s.shape(hex(1), tone('#ddb468', s.about(0.05)), 1, true); s.dot(x - r * 0.1, y - r * 0.2, r * 0.5, '#efd59a', 0.5); }
    else { s.shape(hex(0.94), '#4d2d0f', 1, true); s.shape(hex(0.62, r * 0.12), blend('#c9781a', '#4d2d0f', s.random() * 0.7), 0.9, true); s.dot(x - r * 0.15, y - r * 0.05, r * 0.16, '#f3d58c', 0.8); }
    s.line(hex(1), step * 0.09, wax, 0.55, { closed: true, sharp: true });
  }
  for (let i = 0; i < 230; i++) {
    const a = s.random() * Math.PI * 2, q = Math.sqrt(s.random()) * 1.15, x = cx + Math.cos(a) * q * s.w * 0.4, y = cy - 0.04 + Math.sin(a) * q * s.h * 0.5, h = s.random() * Math.PI * 2, u = Math.cos(h), v = Math.sin(h), k = 0.023, at = (l: number, w: number): Point => [x + (u * l - v * w) * k, y + (v * l + u * w) * k];
    s.shape([at(1.05, 0), at(0.7, 0.4), at(0, 0.42), at(-0.9, 0.36), at(-1.25, 0), at(-0.9, -0.36), at(0, -0.42), at(0.7, -0.4)], '#1c1008', 0.35);
    s.shape([at(0.1, 0), at(-0.2, 0.33), at(-0.8, 0.3), at(-1.2, 0), at(-0.8, -0.3), at(-0.2, -0.33)], '#6b4218'); for (const l of [-0.35, -0.65, -0.92]) s.line([at(l, 0.3), at(l, -0.3)], k * 0.11, '#c98f3c', 0.9);
    s.shape([at(0.55, 0), at(0.3, 0.3), at(0, 0.26), at(-0.1, 0), at(0, -0.26), at(0.3, -0.3)], '#a97a3c'); s.shape([at(0.85, 0), at(0.7, 0.24), at(0.52, 0), at(0.7, -0.24)], '#2a190d');
    for (const e of [-1, 1]) s.shape([at(0.15, e * 0.1), at(-0.3, e * 0.5), at(-0.95, e * 0.42), at(-0.5, e * 0.12)], '#e8dcc0', 0.42);
  }
  s.surface = { tooth: 0.05, pigment: 0.2, impasto: 0.5 };
}

/** A cut through the ground of a field, as tall as it is deep: turf, dark soil with roots and burrows, a line of stones, clay below. */
export function earth(s: Sheet): void {
  const { w, h } = s, edge = (y: number, reach: number): Point[] => s.times(14, (_, t): Point => [t * w * 1.04 - w * 0.02, y * h + s.about(reach) * h]), below = (line: Point[], color: string): void => s.shape([...line, [w * 1.03, h * 1.03], [-w * 0.03, h * 1.03]], color);
  s.fill('#3a2a1c'); below(edge(0.34, 0.03), '#5a3f28'); below(edge(0.46, 0.015), '#a59a86'); below(edge(0.56, 0.02), '#7d5a37'); below(edge(0.8, 0.03), '#a3794a');
  for (let i = 0; i < 2600; i++) { const y = s.random(), dark = y < 0.36; s.dot(s.random() * w, y * h, s.between(0.001, 0.006), s.pick(dark ? ['#241910', '#4d3826', '#2e2116', '#6a5238'] : y > 0.47 && y < 0.55 ? ['#b3a994', '#978c78', '#a09480'] : y < 0.58 ? ['#4a331f', '#6d4d31', '#3f2b1b', '#8a6a48'] : ['#6b4a2c', '#b48b5b', '#8c6439', '#c49b6a']), 0.7); }
  for (let i = 0; i < 46; i++) { const y = i < 30 ? s.between(0.5, 0.64) : s.between(0.2, 0.96), r = s.between(0.007, 0.03) * (i < 30 ? 1.2 : 0.8), at: Point = [s.random() * w, y * h]; s.shape(s.round(at[0], at[1] + r * 0.25, r * 1.08, { ry: r * 0.8, wobble: 0.1 }), '#22180f', 0.5); const c = s.pick(['#8d8a80', '#a59c8a', '#6f6c66', '#b9a98d']); s.shape(s.round(at[0], at[1], r, { ry: r * 0.72, wobble: 0.14 }), c); }
  for (let i = 0; i < 70; i++) { let x = s.random() * w, y = 0; const deep = s.between(0.06, 0.2) + Math.pow(s.random(), 4) * 0.35, path: Point[] = [[x, 0]]; while (y < deep) { x += s.about(0.03); y += 0.03; path.push([x, y * h]); } s.pen(path, s.between(0.0016, 0.005), s.pick(['#c9b48a', '#a58e66', '#8a7450']), { taper: 0.8, alpha: 0.8 }); }
  // Burrows, and the ones that dug them.
  for (let i = 0; i < 5; i++) { let x = s.random() * w, y = s.between(0.06, 0.3), a = s.between(0.6, 2.4); const path: Point[] = s.times(12, () => { x += Math.cos(a) * 0.045; y += Math.max(0.004, Math.sin(a)) * 0.04; a += s.about(1.3); return [x, y * h]; }); s.line(path, 0.015, '#1b120b', 0.8); if (i % 2 === 0) { const worm = path.slice(4, 9); s.line(worm, 0.0125, '#b56d5f'); s.line(worm.slice(1, 3), 0.0135, '#cf8a78'); } }
  s.surface = { tooth: 0.7, pigment: 0.6, impasto: 0.4 };
}
