import { PART, type Brush } from '../../geometry/MeshBuilder';
import { bottom, right, type HomeSpec, type RoomSpec } from '../../schema/HomeSpec';
import { OUTSIDE, SHADOW, type Build } from './kit';
import { downlight } from './roofs';
import { SLAB } from './walls';

/** Width of the gap a dropped ceiling leaves along the walls, how far back over the panel its hidden light lies, how far the panel hangs, and how thick it is. */
const GAP = 0.24, BACK = 0.1, DROP = 0.15, PANEL = 0.05;

/** A room's floor, its ceiling with a hidden light around it, and its lamps. */
export function buildRoom(h: Build, room: RoomSpec): void {
  const { b } = h, { x, w, d } = room.rect, z1 = bottom(room.rect), lid = b.batch(room.id, room.ceiling), wood = ['cedar', 'oak', 'whiteOak', 'walnut'].includes(room.ceiling.finish);
  b.quad(b.batch(room.id, room.floor, 'floor', false), [x, 0, z1], [w, 0, 0], [0, 0, -d]);
  underside(h, room);
  const { part } = b;
  b.part = PART.lid;
  hangCeiling(h, room, lid, wood);
  b.part = part;
}

function hangCeiling(h: Build, room: RoomSpec, lid: Brush, wood: boolean): void {
  const { b, spec } = h, { x, z, w, d } = room.rect, x1 = right(room.rect), z1 = bottom(room.rect), y = spec.ceilingHeight;
  let low = y;
  if (room.cove) {
    const white = b.batch(room.id, { finish: 'plaster' }), glow = b.batch(room.id, { finish: 'plaster' }, 'cove', false);
    low = y - DROP;
    b.box(lid, [x + GAP, low, z + GAP], [x1 - GAP, low + PANEL, z1 - GAP], { upright: wood && d > w, bevel: 0.002 });
    // The slab above brightens from the wall (v = 0) to the light that lies out of sight on the panel (v = 1), its corners mitred.
    const back = GAP + BACK, strip = (turn: number, half: number, deep: number): void => b.place([x + w / 2, y, z + d / 2], turn, () => b.polygon(glow, [[-half, 0, -deep], [half, 0, -deep], [half - back, 0, back - deep], [back - half, 0, back - deep]], { unitUv: true, bake: false }));
    for (const turn of [0, 180]) strip(turn, w / 2, d / 2);
    for (const turn of [90, 270]) strip(turn, d / 2, w / 2);
    b.quad(white, [x + back, y, z + back], [w - 2 * back, 0, 0], [0, 0, d - 2 * back], { bake: false });
    // Air comes out of slots beside the longest walls, black in boards and white-throated in plaster.
    const long = Math.min(2.4, w * 0.3), slot = b.batch(room.id, wood ? SHADOW : { ...SHADOW, color: '#9a938a' }, 'surface', false);
    if (w > 5) for (const sz of [z + GAP + 0.16, z1 - GAP - 0.186]) for (const t of [0.25, 0.75]) b.quad(slot, [x + w * t - long / 2, low - 0.0006, sz], [long, 0, 0], [0, 0, 0.026], { bake: false });
  } else b.quad(lid, [x, y, z], [w, 0, 0], [0, 0, d], { upright: wood && d > w });
  if (!room.downlights) return;
  const { columns, rows, lumens } = room.downlights;
  for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) downlight(h, room.id, [x + w * (i + 0.5) / columns, low - 0.001, z + d * (j + 0.5) / rows], lumens, wood);
}

/** The slab from below, which shows where the hill falls away: boarded, like the eaves. */
function underside({ b, spec }: Build, { rect: { x, z, w, d }, cantilever }: RoomSpec): void {
  const soffit = spec.roofs[0]!.soffit;
  b.quad(b.batch(OUTSIDE, cantilever ? soffit : { finish: 'concrete' }), [x - 0.15, -SLAB, z - 0.15], [w + 0.3, 0, 0], [0, 0, d + 0.3], { bake: cantilever, upright: d > w });
}
export type FireplaceSpec = HomeSpec['fireplaces'][number];
