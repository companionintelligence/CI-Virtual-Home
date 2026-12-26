import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { MoveKind } from '../../../living/marks';
import { lightnessOf } from '../../../house/surfaces';
import type { Piece } from '../../kit';
import { INK, LOOSE, outOfWall, timber, times } from './common';

/** Marks and hands on a dial facing +Y, twelve toward -Z, at `y`. */
function face(p: Piece, r: number, y: number, marks: Brush, hands: Brush, accent: Brush): void {
  const { b } = p, minutes = Math.floor(p.random() * 12) * 5 + Math.floor(p.random() * 5), hours = Math.floor(p.random() * 12) + minutes / 60, seconds = Math.floor(p.random() * 60), thin = Math.max(0.001, r * 0.011);
  for (let i = 0; i < 12; i++) b.place([0, y, 0], -i * 30, () => { const major = i % 3 === 0, long = r * (major ? 0.15 : 0.09), wide = Math.max(0.002, r * (major ? 0.034 : 0.02)); b.box(marks, [-wide / 2, 0, -r * 0.93], [wide / 2, 0.0012, -r * 0.93 + long], { ...LOOSE, skip: ['B'] }); });
  const hand = (kind: MoveKind, turn: number, long: number, tail: number, wide: number, lift: number, brush: Brush): void => { b.turning(kind, [0, y, 0], [0, -1, 0], () => b.place([0, y + lift, 0], -turn, () => b.prism(brush, [[-wide * 0.32, tail], [wide * 0.32, tail], [wide / 2, 0], [wide * 0.28, -long], [-wide * 0.28, -long], [-wide / 2, 0]], 0, 0.0018, { bake: false })), turn); };
  hand('hour', hours * 30, r * 0.52, r * 0.12, Math.max(0.005, r * 0.062), 0.003, hands);
  hand('minute', minutes * 6, r * 0.79, r * 0.14, Math.max(0.004, r * 0.044), 0.0055, hands);
  hand('second', seconds * 6, r * 0.82, r * 0.2, Math.max(0.002, r * 0.015), 0.008, accent);
  b.lathe(hands, [0, y, 0], [[r * 0.036, 0], [r * 0.036, 0.0095], [r * 0.026, 0.0112], [0, 0.0115]], 12, 40);
  b.lathe(accent, [0, y + 0.0112, 0], [[r * 0.016, 0], [r * 0.013, thin * 1.2], [0, thin * 1.4]], 8, 60);
}

export function wallClock(p: Piece): void {
  const { b, w, h, d, item, palette } = p, r = Math.min(w, h) / 2, deep = Math.min(d, 0.05), kind = Math.floor(p.random() * 3), rim: Surface = item.color ? timber(item.color) : kind === 0 ? palette.wood : palette.metal, dark = !item.color && palette.style === 'industrial' && kind === 1;
  const dial = p.paint({ finish: 'paper', color: dark ? '#26282b' : '#f3efe6' }), marks = p.paint(dark ? { finish: 'paper', color: '#ece7da' } : INK), bar = Math.max(0.01, r * (kind === 0 ? 0.13 : 0.07));
  outOfWall(b, [0, h / 2, -d / 2], () => {
    const g = r - bar, z = deep - 0.014, e = 0.0025;
    b.lathe(p.paint(rim), [0, 0, 0], [[r - 0.004, 0], [r, 0.006], [r, deep - 0.01], [r - bar * 0.25, deep - e], [r - bar * 0.5, deep], [g + e, deep - e], [g, deep - 2 * e], [g, z - 0.002]], Math.round(32 + r * 60), 40);
    b.lathe(dial, [0, 0, 0], [[g + 0.001, z], [0, z]], Math.round(32 + r * 60));
    face(p, g, z, marks, marks, p.paint({ finish: 'plastic', color: palette.accent }));
  });
  b.occluder([-r * 0.86, h / 2 - r * 0.86, -d / 2], [r * 0.86, h / 2 + r * 0.86, -d / 2 + deep * 0.8]);
}

/** A mantel clock: an arched wooden case on a plinth, its dial behind a brass bezel. */
export function tableClock(p: Piece): void {
  const { b, w, h, d, item, palette } = p, wood = p.paint(item.color ? timber(item.color) : palette.wood), brass = p.paint(palette.metal.finish === 'chrome' || palette.metal.finish === 'brushedSteel' ? { finish: 'brushedSteel' } : { finish: 'brass' }), kind = Math.floor(p.random() * 3);
  const base = 0.022, bw = w * 0.86, bh = h - base - 0.006, deep = d * 0.8, top = bh - bw / 2, n = b.segments(18, 8), dark = lightnessOf(item.color ?? '#6a4d36') < 0.2;
  b.box(wood, [-w / 2, 0.006, -d / 2], [w / 2, 0.006 + base, d / 2], { bevel: 0.004, bake: false });
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.lathe(brass, [x * (w / 2 - 0.018), 0, z * (d / 2 - 0.014)], [[0.007, 0], [0.0085, 0.003], [0.006, 0.0065]], 10);
  // The case: a rounded arch, flat, or stepped shoulders.
  const arc = (r: number, cy: number): Vec2[] => times(n + 1, (_, t): Vec2 => [Math.cos(t * Math.PI) * r, cy + Math.sin(t * Math.PI) * r]);
  const outline: Vec2[] = kind === 1 ? [[-bw / 2, 0], [bw / 2, 0], [bw / 2, bh * 0.52], [bw / 2 - 0.014, bh * 0.52 + 0.008], ...arc(bw / 2 - 0.014, bh - bw / 2 + 0.014)] : [[-bw / 2, 0], [bw / 2, 0], ...arc(bw / 2, top)];
  b.place([0, 0.006 + base, 0], 0, () => {
    const ring = (o: readonly Vec2[], z: number): Vec3[] => o.map(([x, y]) => [x, y, z]), e = 0.004, small = outline.map(([x, y]): Vec2 => { const cy = Math.max(0, Math.min(top, y)), l = Math.hypot(x, y - cy) || 1; return [x - x / l * e, Math.max(0, y - (y - cy) / l * e)]; });
    b.polygon(wood, ring(small, deep / 2), { bake: false }); b.polygon(wood, ring(small, -deep / 2).reverse(), { bake: false });
    for (const [a, c, y0, y1] of [[outline, outline, -deep / 2 + e, deep / 2 - e], [outline, small, deep / 2 - e, deep / 2], [small, outline, -deep / 2, -deep / 2 + e]] as const) {
      const m = a.length, front = ring(c, y1), rear = ring(a, y0), quads: [number, number, number][] = [];
      for (let i = 1; i < m; i++) { const j = (i + 1) % m; quads.push([i, m + i, m + j], [i, m + j, j]); }
      b.mesh(wood, [...front, ...rear], quads, 35);
    }
    const r = Math.min(bw * 0.41, 0.075), cy = Math.min(top + 0.002, bh - bw / 2);
    outOfWall(b, [0, cy, deep / 2], () => {
      b.lathe(brass, [0, 0, 0], [[r, 0], [r, 0.004], [r - 0.0025, 0.0065], [r - 0.006, 0.0065], [r - 0.0085, 0.003]], 32, 50);
      b.lathe(p.paint({ finish: 'gloss', color: '#f1ecdf' }), [0, 0, 0], [[r - 0.008, 0.0028], [0, 0.0028]], 32);
      face(p, r - 0.01, 0.0028, p.paint(INK), p.paint(dark ? { finish: 'blackMetal' } : INK), brass);
    });
  });
  b.occluder([-bw / 2, 0, -deep / 2], [bw / 2, h * 0.86, deep / 2]);
}
