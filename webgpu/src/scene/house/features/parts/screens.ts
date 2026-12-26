import type { MeshBuilder, Surface, Zone } from '../../../geometry/MeshBuilder';
import type { House, HouseLevel } from '../../context';
import { WALL_OUT } from '../../metric';
import type { HoistBeam, Screen, WindowFrame } from '../../parts';
import { framed, isWood, LOOSE, mixed } from '../../site/parts/kit';
import { markOf } from '../../shell/outside';
import { blend, woodFinish } from '../../surfaces';
import { onWall, runAt, wallPoint, type WallRun } from '../../walls';

type Place = Pick<Screen | WindowFrame | HoistBeam, 'type' | 'level' | 'side' | 'at' | 'edge'>;
/** The wall a part hangs on, with the garden before it, and its own mark for the opened home. */
function wallOf(house: House, f: Place, y: number, h: number, w: number): { level: HouseLevel; run: WallRun; zone: Zone; foot: number } | null {
  const level = house.level(f.level), run = runAt(house.runs, level, f.side, f.at, f.edge);
  if (!run) { house.problem(`${f.type} at ${f.side} ${f.at}: no wall there`); return null; }
  const [x, , z] = wallPoint(run, f.at, 0, WALL_OUT + 0.6), foot = level.floor + y;
  house.b.part = markOf(house, f.side, run.line, [f.at - w / 2, f.at + w / 2], foot, foot + h);
  return { level, run, zone: house.yardAt(x, z), foot };
}

const STEEL: Surface = { finish: 'blackMetal', color: '#2b2f31' };
const surfaceOf = (color: string): Surface & { color: string } => (isWood(color) ? { finish: woodFinish(color), color } : { finish: 'paintedWood', color });

/** Laths on a frame, from its lower left corner at the back: x to the right, y up, z out of the wall. */
function lattice(b: MeshBuilder, zone: Zone, style: 'battens' | 'slats' | 'louvres', w: number, h: number, color: string, random: () => number): void {
  const lath = mixed(b, zone, surfaceOf(color), random, 0.06), back = b.batch(zone, isWood(color) ? { finish: woodFinish(color), color: blend(color, '#20160e', 0.18) } : framed(color));
  if (style === 'battens') {
    const n = Math.max(2, Math.round((w - 0.045) / 0.1));
    for (let k = 0, rows = Math.max(2, Math.round(h / 1.1) + 1); k < rows; k++) { const y = 0.1 + (h - 0.24) * k / (rows - 1); b.box(back, [0.01, y, 0], [w - 0.01, y + 0.045, 0.028], { ...LOOSE, bevel: 0.002 }); }
    for (let k = 0; k <= n; k++) { const x = (w - 0.045) * k / n; b.box(lath(), [x, 0, 0.028], [x + 0.045, h, 0.075], { ...LOOSE, bevel: 0.003, upright: true }); }
    return;
  }
  const posts = Math.max(1, Math.ceil(w / 1.3));
  for (let k = 0; k <= posts; k++) { const x = (w - 0.045) * k / posts; b.box(back, [x, 0, 0], [x + 0.045, h, style === 'louvres' ? 0.09 : 0.032], { ...LOOSE, bevel: 0.002, upright: true }); }
  if (style === 'slats') { for (let k = 0, n = Math.max(2, Math.round((h - 0.055) / 0.085)); k <= n; k++) { const y = (h - 0.055) * k / n; b.box(lath(), [-0.004, y, 0.032], [w + 0.004, y + 0.055, 0.054], { ...LOOSE, bevel: 0.003 }); } return; }
  for (const y of [0, h - 0.045]) b.box(back, [0, y, 0], [w, y + 0.045, 0.09], { ...LOOSE, bevel: 0.003 });
  for (let k = 1, n = Math.max(2, Math.round(h / 0.105)); k < n; k++) b.place([w / 2, h * k / n, 0.045], 0, () => b.box(lath(), [-w / 2 + 0.045, -0.006, -0.05], [w / 2 - 0.045, 0.006, 0.05], { ...LOOSE, bevel: 0.002 }), { pitch: 36 });
}

/** Bricks laid with gaps, on the ground or on a steel angle. */
function hitAndMiss(b: MeshBuilder, zone: Zone, w: number, h: number, color: string, random: () => number): void {
  const LONG = 0.215, OPEN = 0.095, THICK = 0.103, COURSE = 0.075, brick = mixed(b, zone, { finish: 'clay', color }, random, 0.14), mortar = b.batch(zone, { finish: 'stucco', color: '#b9b0a2' }, 'surface', false), pitch = LONG + OPEN, rows = Math.max(2, Math.round(h / COURSE));
  for (let r = 0; r < rows; r++) for (let x = r % 2 ? -pitch / 2 : 0; x < w - 0.03; x += pitch) {
    const p = Math.max(0, x), q = Math.min(w, x + LONG), y = r * COURSE;
    if (q - p < 0.05) continue;
    b.box(brick(), [p, y, 0], [q, y + COURSE - 0.009, THICK], { ...LOOSE, bevel: 0.003 });
    // Mortar only where one brick lies on the next.
    for (const [m, n] of [[p, Math.min(q, p + (LONG - OPEN) / 2)], [Math.max(p, q - (LONG - OPEN) / 2), q]] as const) if (r + 1 < rows) b.box(mortar, [m + 0.004, y + COURSE - 0.0095, 0.006], [n - 0.004, y + COURSE + 0.0005, THICK - 0.006], { ...LOOSE, skip: ['T', 'B'] });
  }
}

export function buildScreen(house: House, f: Screen): void {
  const { b } = house, { style = 'battens', w, y = 0, h, sliding } = f, on = wallOf(house, f, y, h, w), color = f.color ?? (style === 'brick' ? '#a5644a' : '#a97f55'), gap = f.gap ?? (sliding ? 0.06 : 0.05), random = house.random(`screen ${f.level} ${f.side} ${f.at} ${y}`);
  if (!on) return;
  onWall(b, on.run, f.at, on.foot, WALL_OUT + gap, () => {
    const steel = b.batch(on.zone, STEEL);
    if (style === 'brick') { b.place([-w / 2, 0, 0], 0, () => hitAndMiss(b, on.zone, w, h, color, random)); b.box(steel, [-w / 2, -0.012, -gap], [w / 2, -0.001, 0.09], LOOSE); return; }
    if (!sliding) {
      b.place([-w / 2, 0, 0], 0, () => lattice(b, on.zone, style, w, h, color, random));
      // Feet that hold it clear of the wall.
      for (const x of [-w / 2 + 0.12, w / 2 - 0.12]) for (const v of [0.14, h - 0.16]) b.box(steel, [x - 0.02, v, -gap - 0.004], [x + 0.02, v + 0.03, 0.01], LOOSE);
      return;
    }
    // A rail over it with a lid against the rain, a guide under it, and hangers with wheels.
    b.box(steel, [-w / 2, h + 0.03, -0.004], [w / 2, h + 0.09, 0.05], { ...LOOSE, bevel: 0.003 }); b.box(steel, [-w / 2 - 0.01, h + 0.09, -gap], [w / 2 + 0.01, h + 0.098, 0.1], LOOSE); b.box(steel, [-w / 2, -0.045, 0.006], [w / 2, -0.015, 0.05], { ...LOOSE, bevel: 0.002 });
    for (let k = 0, n = Math.max(1, Math.round(w / 1.2)); k <= n; k++) { const x = -w / 2 + 0.05 + (w - 0.1) * k / n; for (const v of [h + 0.05, -0.04]) b.box(steel, [x - 0.02, v, -gap - 0.002], [x + 0.02, v + 0.02, 0.01], LOOSE); }
    for (const at of sliding.at) {
      if (Math.abs(at) + sliding.w / 2 > w / 2 + 0.02) house.problem(`screen at ${f.side} ${f.at}: a leaf at ${at} runs off its rail`);
      b.place([at - sliding.w / 2, 0.01, 0], 0, () => { lattice(b, on.zone, style, sliding.w, h, color, random); for (const x of [0.16, sliding.w - 0.16]) b.box(steel, [x - 0.018, h - 0.1, 0.05], [x + 0.018, h + 0.06, 0.058], LOOSE); });
    }
  });
}

export function buildWindowFrame(house: House, f: WindowFrame): void {
  const { b } = house, { w, y = 0.8, h, depth = 0.3, material = 'metal', color = material === 'timber' ? '#a97f55' : material === 'stone' ? '#cfc6b4' : '#2f3437' } = f, on = wallOf(house, f, y, h, w);
  if (!on) return;
  const surface: Surface = material === 'timber' ? { finish: woodFinish(color), color } : material === 'stone' ? { finish: 'honedStone', color } : { finish: 'aluminium', color }, t = material === 'metal' ? 0.022 : material === 'timber' ? 0.045 : 0.11, x = w / 2;
  onWall(b, on.run, f.at, on.foot, WALL_OUT, () => {
    const board = b.batch(on.zone, surface), edge = material === 'metal' ? 0.002 : 0.006;
    // Head and sill reach over the sides; the sill falls a little to the front.
    b.box(board, [-x - t, h, -0.02], [x + t, h + t, depth], { bevel: edge, bake: false }); b.box(board, [-x - t, -t, -0.02], [x + t, 0, depth], { bevel: edge, bake: false });
    for (const s of [-1, 1]) b.box(board, [s > 0 ? x : -x - t, 0, -0.02], [s > 0 ? x + t : -x, h, depth], { bevel: edge, bake: false, skip: ['T', 'B'], upright: true });
    if (material === 'metal') b.box(board, [-x - t - 0.004, h + t, depth - 0.02], [x + t + 0.004, h + t + 0.012, depth + 0.012], LOOSE);
    if (f.panel) between(house, on, f, x, h);
  });
}
/** Covers what of the wall shows inside a frame, around the windows it holds. */
function between(house: House, on: { run: WallRun; foot: number; zone: Zone }, f: WindowFrame, x: number, h: number): void {
  const { b } = house, flip = f.side === 'S' || f.side === 'W' ? 1 : -1, held = house.holes.filter((o) => o.run === on.run && Math.abs(o.at - f.at) < x && o.head > on.foot + 0.05 && o.sill < on.foot + h - 0.05).map((o) => ({ x0: (o.at - f.at) * flip - o.w / 2, x1: (o.at - f.at) * flip + o.w / 2, y0: Math.max(0, o.sill - on.foot), y1: Math.min(h, o.head - on.foot) })).sort((p, q) => p.x0 - q.x0), brush = b.batch(on.zone, surfaceOf(f.panel!)), z = 0.02;
  if (held.length === 0) { house.problem(`window frame at ${f.side} ${f.at}: no window in it`); return; }
  const board = (x0: number, y0: number, x1: number, y1: number): void => { if (x1 - x0 > 0.012 && y1 - y0 > 0.012) b.box(brush, [x0, y0, -0.004], [x1, y1, z], { ...LOOSE, bevel: 0.002 }); };
  let from = -x;
  for (const o of held) { board(from, 0, o.x0, h); board(o.x0, 0, o.x1, o.y0); board(o.x0, o.y1, o.x1, h); from = o.x1; }
  board(from, 0, x, h);
}

export function buildHoist(house: House, f: HoistBeam): void {
  const { b } = house, { y, out = 1.15, color = '#d08a2c' } = f, on = wallOf(house, f, y, 0.3, 0.2);
  if (!on) return;
  onWall(b, on.run, f.at, on.foot, WALL_OUT, () => {
    const paint = b.batch(on.zone, framed(color)), steel = b.batch(on.zone, STEEL), bright = b.batch(on.zone, { finish: 'brushedSteel', color: '#9aa0a2' });
    for (const v of [0, 0.168]) b.box(paint, [-0.055, v, -0.02], [0.055, v + 0.012, out], { ...LOOSE, bevel: 0.002 });
    b.box(paint, [-0.005, 0.012, -0.02], [0.005, 0.168, out - 0.004], LOOSE); b.box(steel, [-0.12, -0.05, -0.004], [0.12, 0.23, 0.014], { ...LOOSE, bevel: 0.003 });
    for (const [px, py] of [[-0.09, -0.02], [0.09, -0.02], [-0.09, 0.2], [0.09, 0.2]] as const) b.cylinder(steel, [px, py, 0.012], [px, py, 0.026], 0.012, { segments: 6 });
    // The trolley on the lower flange, its block, a loop of chain and the hook.
    const z = out - 0.24;
    for (const s of [-1, 1]) { b.box(steel, [s * 0.07 - 0.005, -0.09, z - 0.07], [s * 0.07 + 0.005, 0.07, z + 0.07], { ...LOOSE, bevel: 0.002 }); for (const q of [-0.04, 0.04]) b.cylinder(bright, [s * 0.03, 0.03, z + q], [s * 0.066, 0.03, z + q], 0.02, { segments: 12 }); }
    b.box(paint, [-0.06, -0.27, z - 0.055], [0.06, -0.07, z + 0.055], { ...LOOSE, bevel: 0.012 });
    const chain = (x: number, from: number, to: number): void => { const n = Math.round((from - to) / 0.032); for (let k = 0; k < n; k++) b.place([x, from - (from - to) * (k + 0.5) / n, z], k % 2 ? 90 : 0, () => b.box(bright, [-0.008, -0.02, -0.0025], [0.008, 0.02, 0.0025], LOOSE)); };
    chain(0, -0.27, -0.72); chain(0.045, -0.27, -1.3); chain(0.075, -0.27, -1.3);
    b.box(steel, [-0.024, -0.79, z - 0.02], [0.024, -0.71, z + 0.02], { ...LOOSE, bevel: 0.006 }); b.tube(steel, [[0, -0.78, z], [0, -0.83, z], [0.035, -0.87, z], [0.03, -0.92, z], [-0.012, -0.93, z], [-0.036, -0.895, z]], 0.01, { segments: 8, smooth: 3 });
  });
}
