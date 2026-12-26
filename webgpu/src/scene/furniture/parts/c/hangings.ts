import type { Vec3 } from '../../../geometry/MeshBuilder';
import { blend, tone } from '../../../prints/color';
import type { Piece } from '../../kit';
import { about, between, pick } from './common';
import { chosen, framed, inks, stretched, subject, subjectOf } from './pictures';

/** Three panels, one picture across them or one each. */
export function triptych(p: Piece): void {
  const { w, h, d, item } = p, gap = 0.03, wide = (w - 2 * gap) / 3, name = subject(p), colors = inks(p), salt = p.random() * 9973, bare = !item.frame && p.random() < 0.6, frame = chosen(p);
  const across = !['animal', 'floral', 'botanical', 'line', 'lemons', 'geometric', 'sunburst', 'stone-balance'].includes(name) && !name.startsWith('story');
  for (let i = 0; i < 3; i++) {
    const place = { x: (i - 1) * (wide + gap), y: h / 2, w: wide, h, back: -d / 2 }, part = across ? `${name}@${i + 1}/3` : name, own = across ? salt : salt + i * 7;
    if (bare) stretched(p, place, part, colors, own); else framed(p, place, part, colors, own, { frame, mount: 0 });
  }
}

type Slot = readonly [number, number, number, number];
/** Arrangements by number of pictures, as left, bottom, right and top in twelfths and eighths. */
const LAYOUTS: Record<number, readonly (readonly Slot[])[]> = {
  3: [[[0, 0, 5.6, 8], [6, 4.2, 12, 8], [6, 0, 12, 3.8]], [[0, 0.8, 3.6, 7.2], [4, 0, 8, 8], [8.4, 0.8, 12, 7.2]], [[0, 0, 7, 8], [7.4, 0, 12, 3.8], [7.4, 4.2, 12, 8]]],
  4: [[[0, 1.6, 3.4, 6.8], [3.8, 0, 8.2, 3.8], [3.8, 4.2, 8.2, 8], [8.6, 1.2, 12, 6.4]], [[0, 0, 4.6, 8], [5, 4.2, 8.3, 8], [8.7, 4.2, 12, 8], [5, 0, 12, 3.8]], [[0, 0.7, 3.6, 7.3], [4, 0, 8, 8], [8.4, 4.3, 12, 7.6], [8.4, 0.6, 12, 3.9]]],
  5: [[[0, 0.8, 2.9, 7], [3.2, 0, 6.6, 4], [3.2, 4.3, 6.6, 7.6], [6.9, 0.6, 9.4, 7.6], [9.7, 1.6, 12, 6.4]], [[0, 4.2, 3.4, 8], [0, 0, 3.4, 3.8], [3.8, 0, 8.2, 8], [8.6, 4.2, 12, 8], [8.6, 0, 12, 3.8]]],
  6: [[[0, 4.2, 3.8, 8], [0, 0, 3.8, 3.8], [4.1, 3.2, 7.9, 8], [4.1, 0, 7.9, 2.8], [8.2, 4.2, 12, 8], [8.2, 0, 12, 3.8]]],
};
export function gallery(p: Piece): void {
  const { w, h, d, item } = p, listed = Array.isArray(item.motifs) ? item.motifs as unknown[] : typeof item.motifs === 'string' ? item.motifs.split(',') : item.motif !== undefined ? [item.motif] : [];
  const names = listed.map(subjectOf).filter((n): n is string => n !== null), fallback = pick(p, [['abstract', 'line', 'botanical', 'landscape'], ['tidal-lines', 'botanical-branch', 'colour-arches', 'sun-study'], ['geometric', 'line', 'abstract', 'motif-0']]);
  const all = names.length ? names : fallback, count = Math.min(6, Math.max(3, all.length)), layout = pick(p, LAYOUTS[count]!), colors = inks(p), salt = Math.floor(p.random() * 9000), first = chosen(p), second = chosen(p);
  layout.forEach(([x0, y0, x1, y1], i) => {
    const place = { x: ((x0 + x1) / 24 - 0.5) * w, y: (y0 + y1) / 16 * h, w: (x1 - x0) / 12 * w, h: (y1 - y0) / 8 * h, back: -d / 2 };
    framed(p, place, all[i % all.length]!, i % 2 ? [colors[0]!, colors[2]!, colors[1]!, colors[3]!, colors[4]!] : colors, salt + i * 13, { frame: i % 3 === 1 ? second : first, mount: pick(p, [0, 0.12, 0.16, 0.2]) });
  });
}

/** Wool woven on a wooden rod, its warp left long below in tassels that fall to a point. */
export function wallHanging(p: Piece): void {
  const { b, w, h, d, item, palette } = p, yarn = item.color ?? pick(p, ['#e9e1d1', '#ddd0ba', '#d9d4c9']), back = -d / 2, z = back + 0.017, rod = p.paint(palette.wood), wool = p.paint({ finish: 'wool', color: yarn });
  b.cylinder(rod, [-w / 2 - 0.04, h, z], [w / 2 + 0.04, h, z], 0.011, { segments: 10 });
  const cord = p.paint({ finish: 'cotton', color: tone(yarn, -0.08) }), peak = h + Math.min(0.16, w * 0.24); b.tube(cord, [[-w / 2 - 0.02, h + 0.012, z], [0, peak, back + 0.008], [w / 2 + 0.02, h + 0.012, z]], 0.0022, { segments: 5, caps: false }); b.cylinder(p.paint({ finish: 'brass' }), [0, peak - 0.004, back], [0, peak - 0.004, back + 0.014], 0.004, { segments: 8 });
  const woven = Math.min(0.32, h * 0.44), n = Math.max(8, Math.round(w / 0.036)), point = p.random() < 0.75 ? 1 : 0.35, colors = [blend(yarn, '#f1e9da', 0.35), palette.accent, blend(palette.accent, yarn, 0.5), blend(palette.wood.color ?? '#7d6147', yarn, 0.3)];
  // The cloth sags a little between its warps.
  const cloth = b.print(p.zone, { name: pick(p, ['rug-kilim', 'rug-flatweave', 'rug-stripe', 'rug-diamond']), colors, aspect: Math.round(w / woven * 100) / 100, seed: Math.floor(p.random() * 9973) }, 'cotton'), wave = p.random() * 6;
  const lie = (u: number, v: number): Vec3 => [(u - 0.5) * w, h - (1 - v) * woven, z + 0.012 - (1 - v) * 0.012 + Math.sin(u * 19 + wave) * 0.0016 * (1 - v)];
  b.grid(cloth, 10, 4, lie);
  b.grid(wool, 10, 1, (u, v) => { const a = v * Math.PI; return [(u - 0.5) * w, h + 0.012 - Math.cos(a) * 0.0008 + Math.sin(a) * 0.002, z - 0.012 + v * 0.024]; });
  const drop = h - woven;
  for (const [row, short] of [[0, 0.5], [1, 1]] as const) for (let i = 0; i < n; i++) {
    const t = (i + 0.5 + (row ? 0 : 0.5)) / n; if (t > 1) continue;
    const long = Math.max(0.05, drop * short * (1 - point * 0.62 * Math.abs(2 * t - 1)) * between(p, 0.96, 1)), x = (t - 0.5) * w, y = drop + (row ? 0 : 0.028), sway = about(p, 0.006), out = row ? 0.003 : 0.011, r = w / n * 0.36;
    b.tube(row ? wool : p.paint({ finish: 'wool', color: blend(yarn, colors[2]!, 0.35) }), [[x, y + 0.006, z + out], [x, y - 0.016, z + out], [x + sway * 0.4, y - long * 0.5, z + out + 0.001], [x + sway, y - long, z + out - 0.001]], r, { segments: 5, taper: (s) => (s < 0.2 ? 0.55 : s < 0.5 ? 0.72 : s < 0.9 ? 1 : 0.8) });
  }
  b.occluder([-w / 2, drop, back], [w / 2, h, z + 0.01]);
}
