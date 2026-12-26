import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { House } from '../context';
import type { HouseSpec } from '../types';
import { blend } from '../surfaces';
import { boardSurface, lookOf, type WallLook } from './inside';
import type { Interior, Panel } from './interior';
import { trimOf, type Box2 } from './joinery';
import { CUT, Gaps, along, fromFloor, moulding, stretches, type Outline, type Stretch } from './mouldings';
import { schemeOf } from './scheme';

/** How far the frame of a panelled wall stands off it. */
const PROUD = 0.012;
const CHAIR: readonly Vec2[] = [[0, 0], [0.03, 0], [0.034, -0.004], [0.034, -0.014], [0.022, -0.024], [0.02, -0.044], [PROUD, -0.052]];
const LEDGE: readonly Vec2[] = [[0, 0.02], [0.038, 0.02], [0.04, 0.018], [0.04, 0.002], [0.038, 0], [0.016, 0], [0.016, -0.09], [0, -0.09]];
const TOP: readonly Vec2[] = [[0.016, 0], [0.016, -0.09], [0, -0.09]];
const BEAD: readonly Vec2[] = [[0, 0.004], [0.008, 0.004], [0.011, 0.001], [0.011, -0.012], [0, -0.012]];

/** A part of a stretch under one height: to the top of the band, or to the opening above it. */
interface Bay extends Stretch { top: number; whole: boolean }
/** Parts a stretch where openings hang down into its band. */
function bays(s: Stretch, top: number, outlines: readonly Outline[]): Bay[] {
  const low = outlines.filter((o) => o.foot < top - 1e-3 && o.top > s.y + 0.2 && o.span[1] > s.u0 && o.span[0] < s.u1), us = [...new Set([s.u0, s.u1, ...low.flatMap((o) => o.span).filter((u) => u > s.u0 && u < s.u1)])].sort((p, q) => p - q), out: Bay[] = [];
  for (let i = 0; i + 1 < us.length; i++) {
    const [u0, u1] = [us[i]!, us[i + 1]!], middle = (u0 + u1) / 2, end = Math.min(top, ...low.filter((o) => middle > o.span[0] && middle < o.span[1]).map((o) => o.foot)), last = out[out.length - 1];
    if (last && Math.abs(last.top - end) < 1e-3) { last.u1 = u1; last.to = u1 === s.u1 ? s.to : 'on'; } else out.push({ ...s, u0, u1, from: u0 === s.u0 ? s.from : 'on', to: u1 === s.u1 ? s.to : 'on', top: end, whole: end > top - 1e-3 });
  }
  return out;
}

const rect = ([x0, y0, x1, y1]: Box2, z: number): Vec3[] => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
/** Stiles and rails around sunk fields, over the skirting. */
function frame(b: MeshBuilder, brush: Brush, bay: Bay, foot: number): void {
  along(b, bay, (a, z, left, right) => {
    const x0 = a + CUT[left] * PROUD, x1 = z - CUT[right] * PROUD, y1 = bay.top - bay.y, stile = 0.08, n = Math.max(1, Math.round((x1 - x0 - stile) / 0.62)), w = (x1 - x0 - stile * (n + 1)) / n, low = foot + 0.05, high = y1 - (bay.whole ? 0.115 : 0.07);
    if (x1 - x0 < 0.01 || y1 - foot < 0.02) return;
    const fields = w > 0.1 && high - low > 0.12 ? Array.from({ length: n }, (_, i): Box2 => { const x = x0 + stile + i * (w + stile); return [x, low, x + w, high]; }) : [];
    b.polygon(brush, rect([x0, foot, x1, y1], PROUD), { upright: true, holes: fields.map((f) => rect(f, PROUD)) });
    for (const [p, q, r, s] of fields) {
      const outer = rect([p, q, r, s], PROUD), inner = rect([p + 0.014, q + 0.014, r - 0.014, s - 0.014], 0.0005);
      for (let k = 0; k < 4; k++) b.polygon(brush, [outer[k]!, outer[(k + 1) % 4]!, inner[(k + 1) % 4]!, inner[k]!]);
    }
    for (const [x, seen, way] of [[x0, left === 'cut', -1], [x1, right === 'cut', 1]] as const) if (seen) b.quad(brush, [x, foot, way < 0 ? 0 : PROUD], [0, 0, way < 0 ? PROUD : -PROUD], [0, y1 - foot, 0], { bake: false });
  });
}

/** Upright battens at even distances, broken by openings, under a rail. */
function battens(b: MeshBuilder, brush: Brush, s: Stretch, foot: number, top: number, outlines: readonly Outline[]): void {
  const n = Math.max(1, Math.round((s.u1 - s.u0) / 0.4)), turned = s.facing === 'N' || s.facing === 'E';
  along(b, s, () => {
    for (let i = 0; i < n; i++) {
      const u = s.u0 + (s.u1 - s.u0) * (i + 0.5) / n, x = turned ? -u : u;
      let from = foot;
      const stops = outlines.filter((o) => u > o.span[0] - 0.03 && u < o.span[1] + 0.03).sort((p, q) => p.foot - q.foot);
      for (const [low, high] of [...stops.map((o) => [o.foot - s.y, o.top - s.y] as const), [top, top] as const]) {
        const end = Math.min(low, top);
        if (end - from > 0.06) b.box(brush, [x - 0.025, from, 0], [x + 0.025, end, 0.014], { skip: ['N', 'T', 'B'], bevel: 0.002, upright: true, occlude: false });
        from = Math.max(from, high);
      }
    }
  });
}

/** Whole sheets of patterned paper between the edges of a wall and of the openings in it, each stretched a little to fit. */
function paper(house: House, panel: Panel, color: string, spans: readonly (readonly [number, number])[], outlines: readonly Outline[]): void {
  const { b, palette } = house, { cell: { room }, facing, at, y0, y1 } = panel, { accent } = room.palette, tile = 0.72, name = ({ cottage: 'paper-botanical', craftsman: 'paper-botanical', tropical: 'paper-botanical', farmhouse: 'paper-stripe', 'mid-century': 'paper-grid', scandi: 'paper-dot' } as Record<string, string>)[palette.style.key] ?? 'paper-stripe';
  const brush = b.print(room.zone, { name, seed: 7, aspect: 0.7, colors: [color, blend(color, accent, 0.5), blend(color, '#6f7f66', 0.55), blend(color, '#b98a4a', 0.5)] }, 'paint');
  const holes = outlines.map((o) => ({ u0: o.span[0], u1: o.span[1], v0: Math.max(y0, o.foot), v1: Math.min(y1, o.top) }));
  const steps = (cuts: readonly number[], size: number): [number, number][] => [...new Set(cuts)].sort((p, q) => p - q).flatMap((c, i, all): [number, number][] => { const d = all[i + 1]; if (d === undefined || d - c < 0.02) return []; const n = Math.max(1, Math.round((d - c) / size)); return Array.from({ length: n }, (_, k): [number, number] => [c + (d - c) * k / n, c + (d - c) * (k + 1) / n]); });
  for (const [u0, u1] of spans) {
    const inside = holes.filter((h) => h.u1 > u0 && h.u0 < u1), columns = steps([u0, u1, ...inside.flatMap((h) => [Math.max(u0, h.u0), Math.min(u1, h.u1)])], tile), rows = steps([y0, y1, ...inside.flatMap((h) => [h.v0, h.v1])], tile / 0.7);
    along(b, { room, facing, at, u0, u1, y: 0, from: 'cut', to: 'cut', panel }, () => {
      for (const [p, q] of columns) for (const [r, s] of rows) {
        const u = (p + q) / 2, v = (r + s) / 2, x = facing === 'N' || facing === 'E' ? -q : p;
        if (!inside.some((h) => u > h.u0 && u < h.u1 && v > h.v0 && v < h.v1)) b.quad(brush, [x, r, 0.0008], [q - p, 0, 0], [0, s - r, 0]);
      }
    });
  }
}

/** Over a stair the walls of a storey go on, and what is on them as well. */
const overStair = (p: Panel): boolean => !p.cell.floored && !p.cell.over && !p.cell.door && (p.behind.kind === 'outer' || p.behind.kind === 'screen') && Math.abs(p.y0 - p.cell.room.floor) < 1e-3;

/** Panelled lower walls, battens, the edge of a band of tiles, and patterned paper. */
export function panelRooms(house: House, interior: Interior): void {
  const { b } = house, { base } = trimOf(house), { trim: { crown } } = schemeOf(house.spec as unknown as HouseSpec), gaps = new Gaps(house, interior), looks = new Map<Panel, WallLook>();
  for (const p of interior.panels()) if (fromFloor(p) || overStair(p)) { const look = lookOf(house, p); if (look.band > 0 || look.kind === 'board-and-batten' || look.kind === 'wallpaper') looks.set(p, look); }
  const of = (kind: WallLook['kind']): Panel[] => [...looks].filter(([, l]) => l.kind === kind).map(([p]) => p), look = (s: Stretch): WallLook => looks.get(s.panel)!, boards = (s: Stretch): Brush => b.batch(s.room.zone, boardSurface(look(s).lower));

  for (const s of stretches(of('wainscot'), (p) => p.y0, (p, y) => gaps.in(p, y, y + base.h + 0.05))) {
    const high = s.y + look(s).band, top = Math.min(high, s.panel.y1), brush = boards(s);
    for (const bay of bays(s, top, gaps.of(s.panel))) frame(b, brush, bay, base.h);
  }
  for (const s of stretches(of('wainscot').filter((p) => p.y1 > p.y0 + looks.get(p)!.band + 0.02), (p) => p.y0 + looks.get(p)!.band, (p, y) => gaps.in(p, y - 0.05, y))) moulding(b, boards(s), s, CHAIR);

  const top = (p: Panel): number => { const { band } = looks.get(p)!; return band > 0 && p.y0 + band < p.y1 ? p.y0 + band : p.y1 - (p.cell.lidded && !p.cell.room.spec.ceiling?.plain ? crown : 0); };
  for (const s of stretches(of('board-and-batten'), (p) => p.y0, (p, y) => gaps.in(p, y, y + base.h + 0.05))) battens(b, boards(s), s, base.h, top(s.panel) - s.y - 0.088, gaps.of(s.panel));
  for (const s of stretches(of('board-and-batten').filter((p) => p.cell.lidded || looks.get(p)!.band > 0), top, (p, y) => gaps.in(p, y - 0.09, y + 0.02))) moulding(b, boards(s), s, look(s).band > 0 ? LEDGE : TOP);

  for (const s of stretches(of('tile').filter((p) => p.y1 > p.y0 + looks.get(p)!.band + 0.02), (p) => p.y0 + looks.get(p)!.band, (p, y) => gaps.in(p, y - 0.012, y))) moulding(b, b.batch(s.room.zone, { finish: 'ceramic', color: look(s).lower ?? '#ecebe6' }), s, BEAD);

  for (const s of stretches(of('wallpaper'), (p) => p.y0, (p, y) => gaps.in(p, y, y + base.h))) paper(house, s.panel, look(s).color ?? '#e9e1d2', [[s.u0, s.u1]], gaps.of(s.panel));
}
