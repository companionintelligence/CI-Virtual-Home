import type { Vec3 } from '../../../scene/geometry/MeshBuilder';

/** Something in the landscape around a home that has a name. They come with the landscapes: a home's file lists them, invented like the place itself. */
export interface Landmark { id: string; name: string; kind: 'hill' | 'lake' | 'town' | 'wood' | 'island' | 'landmark'; /** Its top, or the middle of a lake or a town, in the home's own metres. */ at: Vec3; /** How far it is said to be, in metres, where the landscape is drawn closer than it would be. */ metres?: number; /** One sentence for its card. */ about: string }
/** One of them as a compass has it. */
export interface Bearing { mark: Landmark; /** Degrees from north, clockwise. */ degrees: number; way: string; /** "1.2 km". */ far: string; /** Degrees over the horizon. */ rise: number }

const WAYS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'] as const;
/** Said wherever they are shown. */
export const SIMULATED = 'Places are simulated.';

/** Where the landmarks are from a place, clockwise from north. North is -Z, as for the sun; `north` turns it, in degrees. */
export function bearings(marks: readonly Landmark[], [x, y, z]: Vec3, north = 0): Bearing[] {
  return marks.map((mark) => {
    const dx = mark.at[0] - x, dz = mark.at[2] - z, flat = Math.hypot(dx, dz), degrees = ((Math.atan2(dx, -dz) * 180 / Math.PI - north) % 360 + 360) % 360, metres = mark.metres ?? flat;
    return { mark, degrees, way: WAYS[Math.round(degrees / 45) % 8]!, far: metres < 950 ? `${Math.max(10, Math.round(metres / 10) * 10)} m` : `${(metres / 1000).toFixed(metres < 9950 ? 1 : 0)} km`, rise: Math.atan2(mark.at[1] - y, flat) * 180 / Math.PI };
  }).sort((a, b) => a.degrees - b.degrees);
}

/** Labels that would lie over each other are raised above one another, the nearest lowest, as far as `most` rows. Those left over are not shown. Angles and widths in degrees. */
export function stacked(list: readonly Bearing[], wide: (b: Bearing) => number, most = 4): Map<string, number> {
  const rows: { from: number; to: number }[][] = [], out = new Map<string, number>();
  for (const b of [...list].sort((p, q) => (p.mark.metres ?? 0) - (q.mark.metres ?? 0) || p.degrees - q.degrees)) {
    const half = wide(b) / 2, meets = (o: { from: number; to: number }): boolean => [-360, 0, 360].some((t) => b.degrees - half + t < o.to && b.degrees + half + t > o.from), row = Array.from({ length: most }, (_, i) => i).find((i) => !(rows[i] ?? []).some(meets));
    if (row === undefined) continue;
    (rows[row] ??= []).push({ from: b.degrees - half, to: b.degrees + half });
    out.set(b.mark.id, row);
  }
  return out;
}
