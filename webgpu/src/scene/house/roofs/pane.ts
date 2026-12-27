import type { Brush, Face, MeshBuilder, Surface, Zone } from '../../geometry/MeshBuilder';
import { BEHIND, glaze } from '../site/windows';
import { GLASS } from '../shell/windows';

/** Paint of the boards around a window and of its sashes; the room behind it, or what stands behind the glass where there is none. */
export interface PaneLook { zone: Zone; trim: Surface; sash: Surface; room?: Zone; back?: Surface; /** Behind it lies a room that nobody enters; a number of its own, 0 to 1. */ lived?: number; /** Panes across and up. */ grid?: readonly [number, number]; /** Width of the boards around it; 0 for none. */ casing?: number; /** Windows side by side in it, with posts between them; default 1. */ lights?: number }

/** Four bars around an opening from x0 to x1 and y0 to y1. */
export function frame(b: MeshBuilder, brush: Brush, x0: number, y0: number, x1: number, y1: number, bar: number, z0: number, z1: number, skip: readonly Face[] = []): void {
  const options = { occlude: false, bake: false, bevel: 0.002, skip } as const;
  b.box(brush, [x0, y0, z0], [x0 + bar, y1, z1], { ...options, upright: true }); b.box(brush, [x1 - bar, y0, z0], [x1, y1, z1], { ...options, upright: true });
  b.box(brush, [x0 + bar, y0, z0], [x1 - bar, y0 + bar, z1], options); b.box(brush, [x0 + bar, y1 - bar, z0], [x1 - bar, y1, z1], options);
}

/** A small window in a wall whose face is at z 0: the opening runs from -w/2 to w/2 and from y0 up by h. */
export function pane(b: MeshBuilder, w: number, y0: number, h: number, { zone, trim, sash, room, back, lived, grid: [cols, rows] = [1, 1], casing = 0.085, lights = 1 }: PaneLook): void {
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
  const bar = 0.045, glass = -deep + 0.02, post = lights > 1 ? 0.09 : 0, wide = (w - post * (lights - 1)) / lights;
  for (let k = 0; k < lights; k++) {
    const x0 = -x + k * (wide + post), x1 = x0 + wide;
    // Its sides end where the bars of the sash begin: inside of those they would take light from nowhere. In the room it laps over their rounded edges.
    if (k > 0) { b.box(boards, [x0 - post, y0, -deep + 0.02], [x0, y1, 0.012], { ...options, upright: true, skip: ['T', 'B', 'N'], bevel: 0.003 }); b.box(b.batch(room ?? zone, sash), [x0 - post - 0.004, y0, -deep - 0.012], [x0 + 0.004, y1, -deep], { ...options, upright: true, skip: ['T', 'B', 'S'] }); }
    // In front of the glass the sash has the light of the street, behind it that of the room.
    for (const [brush, z0, z1, hidden] of (room ? [[b.batch(room, sash), 0, 0.02, ['S']], [bars, 0.02, 0.045, ['N']]] : [[bars, 0, 0.045, []]]) as [Brush, number, number, Face[]][]) {
      frame(b, brush, x0, y0, x1, y1, bar, -deep + z0, -deep + z1, hidden);
      const from = -deep + Math.max(z0, 0.008), to = -deep + Math.min(z1, 0.036);
      for (let i = 1; i < cols; i++) { const c = x0 + wide * i / cols; b.box(brush, [c - 0.013, y0 + bar, from], [c + 0.013, y1 - bar, to], { ...options, upright: true, skip: ['T', 'B', ...hidden] }); }
      for (let j = 1; j < rows; j++) { const c = y0 + h * j / rows; b.box(brush, [x0 + bar, c - 0.013, from], [x1 - bar, c + 0.013, to], { ...options, skip: ['E', 'W', ...hidden] }); }
    }
    // Between posts the glass goes on into the sash, or light slips past its edge.
    const edge = lights > 1 ? 0.004 : bar;
    if (lived === undefined) b.quad(b.batch(zone, GLASS, 'glass', false), [x0 + edge, y0 + edge, glass], [wide - 2 * edge, 0, 0], [0, h - 2 * edge, 0], { bake: false });
  }
  if (lived !== undefined) glaze(b, b.batch(zone, { finish: 'gloss', color: sash.color ?? '#e9e6de' }, 'window', false), [-x, y0, -deep - 0.02], [w, 0, 0], [0, h, 0], { columns: lights, rows: 1, seed: lived, behind: BEHIND.near });
  // A drawn blind: it glows when the lamps are on.
  if (back) b.quad(b.batch(zone, back, 'shade', false), [-x, y0, -deep - 0.05], [w, 0, 0], [0, h, 0], { bake: false });
}
