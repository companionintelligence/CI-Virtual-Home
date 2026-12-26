import type { Brush, Face, MeshBuilder, Surface, Zone } from '../../geometry/MeshBuilder';
import { GLASS } from '../shell/windows';

/** Paint of the boards around a window and of its sashes; the room behind it, or what stands behind the glass where there is none. */
export interface PaneLook { zone: Zone; trim: Surface; sash: Surface; room?: Zone; back?: Surface; /** Panes across and up. */ grid?: readonly [number, number]; /** Width of the boards around it; 0 for none. */ casing?: number }

/** Four bars around an opening from x0 to x1 and y0 to y1. */
export function frame(b: MeshBuilder, brush: Brush, x0: number, y0: number, x1: number, y1: number, bar: number, z0: number, z1: number, skip: readonly Face[] = []): void {
  const options = { occlude: false, bake: false, bevel: 0.002, skip } as const;
  b.box(brush, [x0, y0, z0], [x0 + bar, y1, z1], { ...options, upright: true }); b.box(brush, [x1 - bar, y0, z0], [x1, y1, z1], { ...options, upright: true });
  b.box(brush, [x0 + bar, y0, z0], [x1 - bar, y0 + bar, z1], options); b.box(brush, [x0 + bar, y1 - bar, z0], [x1 - bar, y1, z1], options);
}

/** A small window in a wall whose face is at z 0: the opening runs from -w/2 to w/2 and from y0 up by h. */
export function pane(b: MeshBuilder, w: number, y0: number, h: number, { zone, trim, sash, room, back, grid: [cols, rows] = [1, 1], casing = 0.085 }: PaneLook): void {
  const boards = b.batch(zone, trim), bars = b.batch(zone, sash), x = w / 2, y1 = y0 + h, deep = 0.075, options = { occlude: false, bake: false } as const;
  if (casing > 0) {
    for (const s of [-1, 1]) b.box(boards, [s < 0 ? -x - casing : x, y0, 0], [s < 0 ? -x : x + casing, y1, 0.024], { ...options, upright: true, skip: ['N'], bevel: 0.003 });
    b.box(boards, [-x - casing - 0.015, y1, 0], [x + casing + 0.015, y1 + casing * 1.15, 0.028], { ...options, skip: ['N'], bevel: 0.003 });
    b.box(boards, [-x - casing - 0.03, y1 + casing * 1.15, 0], [x + casing + 0.03, y1 + casing * 1.15 + 0.022, 0.05], { ...options, skip: ['N'], bevel: 0.003 });
    b.box(boards, [-x - casing - 0.02, y0 - 0.045, 0], [x + casing + 0.02, y0, 0.065], { ...options, skip: ['N'], bevel: 0.004 });
  }
  // The sides of the opening back to the sash.
  b.quad(boards, [-x, y0, 0], [0, 0, -deep], [0, h, 0], { bake: false }); b.quad(boards, [x, y0, -deep], [0, 0, deep], [0, h, 0], { bake: false });
  b.quad(boards, [-x, y1, -deep], [w, 0, 0], [0, 0, deep], { bake: false }); b.quad(boards, [-x, y0, 0], [w, 0, 0], [0, 0, -deep], { bake: false });
  const bar = 0.045, glass = -deep + 0.02;
  // In front of the glass the sash has the light of the street, behind it that of the room.
  for (const [brush, z0, z1, hidden] of (room ? [[b.batch(room, sash), 0, 0.02, ['S']], [bars, 0.02, 0.045, ['N']]] : [[bars, 0, 0.045, []]]) as [Brush, number, number, Face[]][]) {
    frame(b, brush, -x, y0, x, y1, bar, -deep + z0, -deep + z1, hidden);
    const from = -deep + Math.max(z0, 0.008), to = -deep + Math.min(z1, 0.036);
    for (let i = 1; i < cols; i++) { const c = -x + w * i / cols; b.box(brush, [c - 0.013, y0 + bar, from], [c + 0.013, y1 - bar, to], { ...options, upright: true, skip: ['T', 'B', ...hidden] }); }
    for (let j = 1; j < rows; j++) { const c = y0 + h * j / rows; b.box(brush, [-x + bar, c - 0.013, from], [x - bar, c + 0.013, to], { ...options, skip: ['E', 'W', ...hidden] }); }
  }
  b.quad(b.batch(zone, GLASS, 'glass', false), [-x + bar, y0 + bar, glass], [w - 2 * bar, 0, 0], [0, h - 2 * bar, 0], { bake: false });
  // A drawn blind: it glows when the lamps are on.
  if (back) b.quad(b.batch(zone, back, 'shade', false), [-x, y0, -deep - 0.05], [w, 0, 0], [0, h, 0], { bake: false });
}
