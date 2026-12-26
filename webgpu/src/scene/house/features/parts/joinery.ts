import type { Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { makeBed } from '../../../furniture/parts/a/bedding';
import { pleats } from '../../../furniture/parts/a/cloth';
import { furnishShelf } from '../../../furniture/parts/a/fillers';
import { made } from '../../../furniture/parts/a/shape';
import type { Piece } from '../../../furniture/kit';
import type { House, HouseRoom } from '../../context';
import type { BoxBed, Cupboards } from '../../parts';
import { isWood, LOOSE } from '../../site/parts/kit';
import { blend, woodFinish } from '../../surfaces';
import type { Side } from '../../types';
import { crossing, wallBehind } from '../against';
import { cushions } from '../bench';
import { ceilingOver } from '../overhead';
import { pieceIn } from '../piece';

type Line = Pick<Cupboards | BoxBed, 'type' | 'level' | 'from' | 'to' | 'h' | 'd'>;
interface Stand { room: HouseRoom; back: Vec2; turn: number; w: number; h: number; ceiling: number }
/** Where something along a wall stands: its back on the face of the wall behind it, its ends at the walls it was drawn into. */
function standing(house: House, f: Line, d: number): Stand | null {
  const level = house.level(f.level), [ax, az] = f.from, [cx, cz] = f.to, long = Math.hypot(cx - ax, cz - az), mid: Vec2 = [(ax + cx) / 2, (az + cz) / 2], left: Vec2 = [(cz - az) / long, -(cx - ax) / long], faces = (way: Vec2): Side => (Math.abs(way[1]) > Math.abs(way[0]) ? (way[1] > 0 ? 'N' : 'S') : way[0] > 0 ? 'W' : 'E');
  // Along an outside wall it stands in the room, whichever way the line was drawn.
  const way: Vec2 = !wallBehind(house, level, mid, faces(left), 0.4) && wallBehind(house, level, mid, faces([-left[0], -left[1]]), 0.4) ? [-left[0], -left[1]] : left, along = Math.abs(way[1]) > Math.abs(way[0]), i = along ? 0 : 1, side = faces(way);
  const gap = wallBehind(house, level, mid, side, 0.4)?.gap ?? 0;
  let lo = Math.min(f.from[i], f.to[i]), hi = Math.max(f.from[i], f.to[i]);
  for (const [p, q] of crossing(house, level, along ? 'x' : 'z', mid[1 - i]! + way[1 - i]! * (d / 2 - gap))) { if (q > lo && p < lo + 0.2) lo = q; if (p < hi && q > hi - 0.2) hi = p; }
  const back: Vec2 = along ? [(lo + hi) / 2, mid[1] - way[1] * gap] : [mid[0] - way[0] * gap, (lo + hi) / 2], room = house.roomAt(level.id, back[0] + way[0] * (d + 0.15), back[1] + way[1] * (d + 0.15));
  if (!room || hi - lo < 0.5) { house.problem(`${f.type} at ${mid.map((v) => v.toFixed(1))}: ${room ? 'too short' : 'no room in front of it'}`); return null; }
  const ceiling = Math.min(...[-1, 0, 1].flatMap((k) => [0.05, d].map((q) => ceilingOver(house, room, ...((along ? [back[0] + k * ((hi - lo) / 2 - 0.05), back[1] + way[1] * q] : [back[0] + way[0] * q, back[1] + k * ((hi - lo) / 2 - 0.05)]) as [number, number]))))) - room.floor;
  return { room, back, turn: Math.atan2(way[0], way[1]) * 180 / Math.PI, w: hi - lo, h: Math.min(f.h ?? Infinity, ceiling), ceiling };
}
const boarded = (color: string): Surface => (isWood(color) ? { finish: woodFinish(color), color } : { finish: 'paintedWood', color });
const DARK: Surface = { finish: 'plastic', color: '#1c1916' };

/** A leaf with its front at z, a hair clear of its neighbours. */
function leaf(p: Piece, look: Cupboards['doors'], x0: number, y0: number, x1: number, y1: number, z: number, color: string): void {
  const { b } = p, face = p.paint(boarded(color)), gap = 0.002, t = 0.02, [a, c, e, g] = [x0 + gap, y0 + gap, x1 - gap, y1 - gap];
  if (look === 'framed') {
    const s = 0.075; b.box(face, [a, c, z - t], [e, g, z - 0.008], { ...LOOSE, upright: true });
    for (const [p0, q0, p1, q1] of [[a, c, a + s, g], [e - s, c, e, g], [a + s, c, e - s, c + s], [a + s, g - s, e - s, g]] as const) b.box(face, [p0, q0, z - 0.008], [p1, q1, z], { ...LOOSE, bevel: 0.002, upright: q1 - q0 > p1 - p0 });
  } else {
    b.box(face, [a, c, z - t], [e, g, z], { ...LOOSE, bevel: 0.0025, upright: true });
    if (look === 'reeded') for (let k = 0, n = Math.max(3, Math.round((e - a) / 0.028)); k < n; k++) { const x = a + (e - a) * (k + 0.5) / n; b.box(face, [x - 0.0095, c + 0.004, z - 0.001], [x + 0.0095, g - 0.004, z + 0.009], { ...LOOSE, bevel: 0.004, upright: true, skip: ['N'] }); }
  }
}

export function buildCupboards(house: House, f: Cupboards): void {
  const { d = 0.6, color = '#e6e1d6', doors = 'flat', door = 0.55, nook } = f, at = standing(house, f, d);
  if (!at) return;
  const { b } = house, { room, back, turn, w, h } = at, x = w / 2, plinth = 0.08, full = h > at.ceiling - 0.05, top = full ? h - 0.05 : h, p = pieceIn(house, room, `cupboards ${back}`, { w, h, d }, { type: 'wardrobe' }, at.ceiling);
  b.place([back[0], room.floor, back[1]], turn, () => {
    const body = p.paint(boarded(color)), dark = p.paint(DARK), brass = p.paint({ finish: 'brass', color: '#a88a52' }), z = d - 0.022;
    const carcass = (x0: number, x1: number, y0: number, y1: number): void => {
      if (x1 - x0 < 0.05 || y1 - y0 < 0.05) return;
      b.box(dark, [x0 + 0.004, y0 + 0.004, 0], [x1 - 0.004, y1 - 0.004, z - 0.004], { ...LOOSE, skip: ['N'] });
      const n = Math.max(1, Math.round((x1 - x0) / door)), each = (x1 - x0) / n, split = y0 < 0.3 && y1 > 2.35 ? Math.min(2.1, y1 - 0.42) : null;
      for (let k = 0; k < n; k++) for (const [a, c] of split ? [[y0, split], [split, y1]] as const : [[y0, y1]] as const) {
        leaf(p, doors, x0 + k * each, a, x0 + (k + 1) * each, c, d, color);
        // Pulls at hand height, in pairs that meet.
        const pull = x0 + (k % 2 ? k * each + 0.045 : (k + 1) * each - 0.045), y = a > 1.5 ? a + 0.07 : Math.min(1.0, (a + c) / 2);
        b.cylinder(brass, [pull, y - 0.07, d + 0.03], [pull, y + 0.07, d + 0.03], 0.006, { segments: 8 }); for (const s of [-0.05, 0.05]) b.cylinder(brass, [pull, y + s, d - 0.002], [pull, y + s, d + 0.03], 0.0045, { segments: 6 });
      }
    };
    // Its ends, where they stand free of a wall.
    for (const s of [-1, 1]) b.box(body, [s > 0 ? x : -x - 0.018, 0, 0], [s > 0 ? x + 0.018 : -x, top, d], { ...LOOSE, bevel: 0.002, upright: true });
    b.box(dark, [-x, 0, 0], [x, plinth, d - 0.06], { ...LOOSE, skip: ['B', 'T'] });
    if (full) b.box(body, [-x, top, 0], [x, h - 0.002, d - 0.012], { ...LOOSE, bevel: 0.002 }); else b.box(body, [-x, top - 0.02, 0], [x, top, d + 0.006], { ...LOOSE, bevel: 0.003 });
    const ends = full ? top : top - 0.02;
    if (!nook) carcass(-x, x, plinth, ends);
    else {
      const a = Math.max(-x, -x + nook.at - nook.w / 2), c = Math.min(x, a + nook.w), seat = nook.kind !== 'shelf', y0 = seat ? 0.42 : 0.9, y1 = seat ? Math.min(2.0, ends - 0.4) : 1.5;
      carcass(-x, a, plinth, ends); carcass(c, x, plinth, ends); carcass(a, c, plinth, y0 - 0.03); carcass(a, c, y1 + 0.03, ends);
      nookIn(p, a, c, y0, y1, d, boarded(isWood(color) ? color : '#b58d60'), seat, nook.color);
    }
    b.occluder([-x, 0, 0], [x, top, d - 0.01]); b.collider([-x, 0, 0], [x, top, d]);
  });
}
/** A lined opening in the doors, with a cushion to sit on or things on its shelf. */
function nookIn(p: Piece, a: number, c: number, y0: number, y1: number, d: number, wood: Surface, seat: boolean, color: string | undefined): void {
  const { b } = p, board = p.paint(wood), t = 0.03;
  b.box(board, [a, y0 - t, 0], [c, y0, d + 0.012], { ...LOOSE, bevel: 0.003 }); b.box(board, [a, y1, 0], [c, y1 + t, d + 0.004], { ...LOOSE, bevel: 0.003 });
  for (const [x0, x1] of [[a, a + t], [c - t, c]] as const) b.box(board, [x0, y0, 0], [x1, y1, d + 0.004], { ...LOOSE, bevel: 0.003, upright: true });
  b.box(board, [a + t, y0, 0], [c - t, y1, 0.012], { ...LOOSE, upright: true });
  if (seat) cushions({ ...p, palette: { ...p.palette, fabric: { finish: 'linen', color: color ?? '#8a5b45' } } }, [[a + t + 0.01, 0.02], [c - t - 0.01, 0.02], [c - t - 0.01, d - 0.01], [a + t + 0.01, d - 0.01]], y0);
  else made((k) => furnishShelf(k, p, { x0: a + t, x1: c - t, y0, y1, z0: 0.012, z1: d - 0.03 }, 'mixed'))(p);
  p.lamp([(a + c) / 2, y1 - 0.03, d * 0.45], 220);
}

const BED = 1.02;
export function buildBoxBed(house: House, f: BoxBed): void {
  const { d = BED + 0.08, color = '#c9a77c', fabric = '#7d8f86', curtain = true, head = 'left' } = f, at = standing(house, f, d);
  if (!at) return;
  const { b } = house, { room, back, turn, w } = at, h = Math.min(f.h ?? 2.3, at.ceiling), x = w / 2, p = pieceIn(house, room, `box bed ${back}`, { w, h, d }, { type: 'single-bed' }, at.ceiling), bed = Math.min(2.05, w - 0.08), base = 0.46;
  if (w < 1.7) house.problem(`box bed at ${f.from}: ${w.toFixed(2)} m is too short to lie in`);
  b.place([back[0], room.floor, back[1]], turn, () => {
    const wood = p.paint(boarded(color)), shade = p.paint(DARK), t = 0.03, open: readonly [number, number] = [-Math.min(x - 0.14, 0.85), Math.min(x - 0.14, 0.85)], sill = base + 0.2, crown = Math.min(h - 0.16, 1.98);
    // Lined inside with boards.
    for (const s of [-1, 1]) b.box(wood, [s > 0 ? x - t : -x, 0, 0], [s > 0 ? x : -x + t, h, d], { ...LOOSE, bevel: 0.002, upright: true });
    for (let k = 0, n = Math.round((h - base) / 0.14); k < n; k++) { const y = base + (h - base) * k / n; b.box(wood, [-x + t, y + 0.003, 0.004], [x - t, y + (h - base) / n - 0.003, 0.02], { ...LOOSE, bevel: 0.003 }); }
    b.box(shade, [-x + t, base, 0], [x - t, h, 0.006], LOOSE); b.box(wood, [-x + t, h - 0.03, 0], [x - t, h, d], LOOSE); b.box(wood, [-x + t, base - 0.03, 0.02], [x - t, base, d - 0.03], LOOSE);
    // The front, with its opening rounded at the upper corners.
    const r = 0.22, hole: Vec2[] = [[open[0], sill], [open[1], sill], ...Array.from({ length: 7 }, (_, k): Vec2 => { const a = k / 6 * Math.PI / 2; return [open[1] - r + r * Math.cos(a), crown - r + r * Math.sin(a)]; }), ...Array.from({ length: 7 }, (_, k): Vec2 => { const a = Math.PI / 2 + k / 6 * Math.PI / 2; return [open[0] + r + r * Math.cos(a), crown - r + r * Math.sin(a)]; })];
    const outline: Vec2[] = [[-x, base - 0.03], [x, base - 0.03], [x, h], [-x, h]], face = (z: number): Vec3[] => outline.map(([u, y]) => [u, y, z]);
    b.polygon(wood, face(d), { bake: false, upright: true, holes: [hole.map(([u, y]): Vec3 => [u, y, d]).reverse()] }); b.polygon(wood, face(d - t).reverse(), { bake: false, upright: true, holes: [hole.map(([u, y]): Vec3 => [u, y, d - t])] });
    hole.forEach(([u, y], k) => { const [v, q] = hole[(k + 1) % hole.length]!; if (Math.hypot(v - u, q - y) > 1e-4) b.quad(wood, [v, q, d], [u - v, y - q, 0], [0, 0, -t], { bake: false }); });
    b.box(wood, [open[0] - 0.05, sill - 0.012, d - t - 0.01], [open[1] + 0.05, sill + 0.016, d + 0.03], { ...LOOSE, bevel: 0.006 });
    if (h < at.ceiling - 0.04) b.box(wood, [-x - 0.03, h, 0], [x + 0.03, h + 0.035, d + 0.045], { ...LOOSE, bevel: 0.008 });
    // Drawers under it.
    b.box(shade, [-x, 0, 0.03], [x, 0.07, d - 0.05], LOOSE); b.box(shade, [-x + 0.01, 0.07, 0.03], [x - 0.01, base - 0.034, d - 0.022], LOOSE);
    const knob = p.paint({ finish: 'brass', color: '#a88a52' });
    for (let k = 0, n = Math.max(2, Math.round(w / 0.75)); k < n; k++) { const a = -x + w * k / n, c = a + w / n; leaf(p, 'framed', a, 0.072, c, base - 0.032, d, color); b.lathe(knob, [(a + c) / 2, 0.24, d], [[0.004, 0]], 6); b.cylinder(knob, [(a + c) / 2, 0.24, d - 0.002], [(a + c) / 2, 0.24, d + 0.026], 0.012, { segments: 10 }); }
    // A shelf at the foot with a few books, a lamp at the head.
    const s = head === 'left' ? -1 : 1;
    b.box(wood, [s > 0 ? -x + t : x - t - 0.62, 1.42, 0.02], [s > 0 ? -x + t + 0.62 : x - t, 1.44, 0.22], { ...LOOSE, bevel: 0.003 });
    const lamp = p.paint({ finish: 'brass', color: '#a88a52' }), lx = s * (x - t - 0.02); b.cylinder(lamp, [lx, 1.32, 0.32], [lx - s * 0.12, 1.36, 0.32], 0.008, { segments: 8 }); b.lathe(lamp, [lx - s * 0.13, 1.27, 0.32], [[0.055, 0], [0.05, 0.03], [0.024, 0.085], [0, 0.09]], 16); p.lamp([lx - s * 0.13, 1.25, 0.32], 160);
    made((k) => furnishShelf(k, p, { x0: s > 0 ? -x + t + 0.02 : x - t - 0.6, x1: s > 0 ? -x + t + 0.6 : x - t - 0.02, y0: 1.44, y1: 1.74, z0: 0.02, z1: 0.21 }, 'books'))(p);
    b.place([0, base, 0.03 + (d - t - 0.04) / 2], s < 0 ? 90 : -90, () => made((k) => makeBed(k, p, { w: Math.min(BED, d - t - 0.05) - 0.14, l: bed, y: 0, z: -bed / 2, side: 0.05, foot: 0.05, t: 0.17, cover: fabric, pillows: 'one' }))(p));
    if (curtain) made((k) => { const rail = d - t - 0.045, y1 = crown + 0.05, cloth = k.p.paint({ finish: 'linen', color: blend(fabric, '#efe8da', 0.55) }, 'thin'); k.b.cylinder(lamp, [open[0] - 0.08, y1, rail], [open[1] + 0.08, y1, rail], 0.008, { segments: 8 }); pleats(k, cloth, { x0: s < 0 ? open[1] - 0.26 : open[0] - 0.06, x1: s < 0 ? open[1] + 0.06 : open[0] + 0.26, y0: base + 0.2, y1: y1 - 0.01, z: rail, folds: 6, depth: 0.028, random: p.random }); })(p);
    b.occluder([-x, 0, 0], [x, base, d]); b.collider([-x, 0, 0], [x, h, d]);
  });
}
