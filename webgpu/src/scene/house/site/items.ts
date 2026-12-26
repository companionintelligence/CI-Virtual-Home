import type { Vec2 } from '../../geometry/MeshBuilder';
import type { SiteItem } from '../types';
import { gap, lengthOf, offsetLine, resample, slab, smoothLine, smoothLoop, tensionOf, turned, wobble, type Outline } from './shapes';

export type Item = SiteItem;
/** A number from a field the spec's types leave open. */
export const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

export const DEFAULT_SIZE: Readonly<Record<string, readonly [number, number]>> = { patio: [4, 3], driveway: [3.4, 6], deck: [4, 3], bed: [3, 1.2], turf: [6, 4], pond: [4, 3], terrace: [4, 3] };
/** The outline of an area item: its polygon, curved when it says so, or its rectangle or ellipse. */
export function outlineOf(item: Item, spacing = 0.25): Outline {
  if (item.poly && item.poly.length > 2) { const t = tensionOf(item.smooth); return t === null ? item.poly.map(([x, z]): Vec2 => [x, z]) : smoothLoop(item.poly, t, spacing); }
  const [w, d] = DEFAULT_SIZE[item.type] ?? [2, 2];
  return slab(item.at ?? [0, 0], item.w ?? w, item.d ?? d, item.rot ?? 0);
}

/** The middle line of a path, wall, fence or hedge. */
export function lineOf(item: Item, random?: () => number, spacing = 0.25): Outline {
  const raw = (item.path && item.path.length > 1 ? item.path : item.from && item.to ? [item.from, item.to] : []).map((p): Vec2 => [p[0]!, p[1]!]), t = tensionOf(item.smooth);
  const long = lengthOf(raw), ring = raw.length > 3 && gap(raw[0]!, raw[raw.length - 1]!) < 0.02;
  // A small ring needs its points close together to stay round.
  let line = t === null ? raw : ring ? smoothLoop(raw.slice(0, -1), t, Math.min(spacing, long / 40)) : smoothLine(raw, t, spacing);
  if (ring && t !== null) line = [...line, line[0]!];
  if (item.meander && random && line.length > 1) {
    line = resample(line, spacing);
    const sway = wobble(random, 5, 2), left = offsetLine(line, 1);
    let s = 0;
    const total = line.reduce((sum, p, i) => sum + (i > 0 ? gap(line[i - 1]!, p) : 0), 0);
    line = line.map((p, i): Vec2 => { if (i > 0) s += gap(line[i - 1]!, line[i]!); const k = item.meander! * sway(s) * Math.min(1, s / 1.2, (total - s) / 1.2); return [p[0] + (left[i]![0] - p[0]) * k, p[1] + (left[i]![1] - p[1]) * k]; });
  }
  return line;
}

/** Local plan points of an item, turned and moved to where it stands. */
export const placed = (item: Item, points: readonly Vec2[]): Outline => { const [x, z] = item.at ?? [0, 0]; return turned(points, item.rot ?? 0).map((p): Vec2 => [p[0] + x, p[1] + z]); };
