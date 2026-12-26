import type { Surface, Vec3 } from '../geometry/MeshBuilder';
import { columnSize } from '../house/features/columns';
import { buildHearth, type HearthStyle } from '../house/features/hearth';
import { buildPost } from '../house/features/posts';
import { blend, lightnessOf } from '../house/surfaces';
import type { Piece, PieceSet } from './kit';
import { stained } from './parts/a/joinery';

/** What a column is made of, going by its color and girth: timber in browns, brick where it is thick and red, concrete in bare grays, plaster or render in anything pale. */
function material({ item, palette }: Piece, size: number): Surface {
  const color = item.color ?? palette.trim, [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16)) as [number, number, number], light = lightnessOf(color);
  if (size > 0.4 && r > g * 1.5) return { finish: 'brick', color };
  if (Math.max(r, g, b) - Math.min(r, g, b) < 14 && light > 0.36 && light < 0.76) return { finish: 'concrete', color };
  const wood = stained(color);
  return wood.finish !== 'paintedWood' ? wood : size < 0.14 ? wood : { finish: item.outside === true ? 'stucco' : 'plaster', color };
}

function column(p: Piece): void {
  const { b, item, h, zone, palette } = p, size = columnSize(item), r = size / 2, style = item.style;
  if (item.built === true) return;
  if (style === 'colonial') { buildPost(b, zone, h, { style: 'round', size, surface: { finish: 'paintedWood', color: item.color ?? palette.trim } }); return; }
  if (style === 'steel' || (typeof item.r === 'number' && r < 0.09)) {
    // A round steel post on a flange.
    const metal = p.paint({ finish: 'blackMetal', color: item.color ?? '#26282b' }), n = 14;
    b.lathe(metal, [0, 0, 0], [[r * 2.1, 0], [r * 2.1, 0.012], [r * 1.25, 0.018], [r * 1.12, 0.05], [r, 0.06], [r, h - 0.03], [r * 1.18, h - 0.026], [r * 1.18, h]], n); b.lathe(metal, [0, h, 0], [[r * 1.18, 0], [0, 0.004]], n);
    if (typeof item.plate === 'number') {
      const half = item.plate / 2;
      b.box(metal, [-half, h - 0.01, -half], [half, h, half], { bevel: 0.002, bake: false, occlude: false });
      for (const turn of [0, 90, 180, 270]) b.place([0, h - 0.01, 0], turn, () => b.tube(metal, [[0, -0.16, r * 0.9], [0, -0.07, r + 0.03], [0, 0, half * 0.8]], 0.006, { segments: 6 }));
    }
    b.collider([-r, 0, -r], [r, h, r]); return;
  }
  const surface = material(p, size);
  if (h < 1.6) {
    // A pier in a garden wall, with a stone over it that sheds the rain.
    const body = p.paint(surface), cap = p.paint({ finish: 'honedStone', color: blend(surface.color ?? '#d8d0c0', '#b7ac98', 0.5) }), x = r + 0.045, ring = (half: number, y: number): Vec3[] => [[-half, y, half], [half, y, half], [half, y, -half], [-half, y, -half]], edge = ring(x, h - 0.035), top = ring(0.05, h + 0.035);
    b.box(body, [-r, 0, -r], [r, h - 0.085, r], { bevel: 0.012, skip: ['B', 'T'], upright: surface.finish !== 'brick' }); b.box(cap, [-x, h - 0.09, -x], [x, h - 0.035, x], { bevel: 0.006, skip: ['T'], occlude: false });
    edge.forEach((q, i) => { const k = (i + 1) % 4; b.polygon(cap, [q, edge[k]!, top[k]!, top[i]!], { bake: false }); }); b.polygon(cap, top, { bake: false });
    b.collider([-r, 0, -r], [r, h, r]); return;
  }
  buildPost(b, zone, h, { style: 'square', size, surface, plain: true });
  if (surface.finish === 'plaster' && size > 0.13) {
    const board = p.paint({ finish: 'paintedWood', color: palette.trim }), t = 0.012, high = 0.09, x = r + t;
    b.sweep(board, [[-t, 0], [-t, high], [-0.002, high], [0, high - 0.003], [0, 0]], [[-x, 0, x], [x, 0, x], [x, 0, -x], [-x, 0, -x]], { closed: true });
  }
}

/** Kinds of hearth that come with their own chimney breast. */
const MASSIVE = new Set<HearthStyle>(['stone', 'painted-brick', 'tv-breast']);
export const architecture: PieceSet = {
  column: { size: [0.3, 2.6, 0.3], solid: () => [], build: column },
  // In a house the hearth is built with its chimney; anywhere else it stands on its own.
  fireplace: {
    size: [1.6, 1.21, 0.4], solid: () => [], build: (p) => {
      if (p.item.built === true) return;
      const style = (typeof p.item.style === 'string' ? p.item.style : 'modern') as HearthStyle, top = (): number => p.ceiling;
      p.b.place([0, 0, -p.d / 2], 0, () => {
        const { fire } = buildHearth(p, { style, w: p.w, breast: MASSIVE.has(style) ? { d: 0.42, top } : null, plaster: { finish: 'plaster', color: p.palette.wall }, color: p.item.color });
        p.lamp([fire[0], fire[1], fire[2] + 0.12], 260);
      });
    },
  },
};
