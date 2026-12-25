import type { MeshBuilder, Vec3, Zone } from '../../geometry/MeshBuilder';
import type { Side } from '../../schema/HomeSpec';
import { OUTWARD } from '../walls';
import { NEWELLED, buildRail, type RailLook } from './rails';

/** A part of an edge, as positions along it. */
export type Span = readonly [from: number, to: number];
/** An edge of a floor or of a hole in one, with the parts of it that need a railing. */
export interface RailEdge { side: Side; line: number; from: number; to: number; rails: Span[] }

export const less = (spans: readonly Span[], from: number, to: number): Span[] => spans.flatMap(([a, b]): Span[] => [[a, Math.min(b, from)], [Math.max(a, to), b]]).filter(([a, b]) => b - a > 1e-6);
export const acrossOf = (side: Side): boolean => side === 'N' || side === 'S';

export interface EdgeOptions {
  /** Metres the railings stand outside the edges; negative: inside. */ out: number;
  /** Things that already hold up an end that lies on them. */ posts?: readonly { x: number; z: number; r: number }[];
  /** Where walls are: a short railing between two of them, or beside one, needs no newel there. */ wall?: (x: number, z: number) => boolean;
  outdoors?: boolean;
}
/** Railings along edges, joined where these meet at a corner. */
export function railEdges(b: MeshBuilder, edges: readonly RailEdge[], look: RailLook, y: number, zoneAt: (x: number, z: number) => Zone, { out, posts = [], wall, outdoors = false }: EdgeOptions): void {
  const posted: Vec3[] = [], turns: [corner: Vec3, post: Vec3][] = [];
  for (const { side, line, from, to, rails } of edges) for (const [a, e] of rails) {
    const across = acrossOf(side), sign = across ? OUTWARD[side][2] : OUTWARD[side][0];
    const end = (t: number, corner: number, way: 1 | -1): { at: Vec3; post: boolean } => {
      const next = Math.abs(t - corner) < 0.02 ? edges.find((o) => acrossOf(o.side) !== across && Math.abs(o.line - corner) < 0.02 && o.rails.some(([p, q]) => Math.abs(p - line) < 0.02 || Math.abs(q - line) < 0.02)) : undefined;
      const outward = next ? (acrossOf(next.side) ? OUTWARD[next.side][2] : OUTWARD[next.side][0]) : 0, spot = (u: number): Vec3 => (across ? [u, y, line + sign * out] : [line + sign * out, y, u]), held = posts.find((p) => { const s = spot(t); return Math.hypot(p.x - s[0], p.z - s[2]) < p.r + 0.06 && Math.abs(across ? p.z - s[2] : p.x - s[0]) < Math.max(p.r, 0.07); });
      const beyond = spot(t + way * 0.12), dies = !held && !next && e - a < 0.9 && wall?.(beyond[0], beyond[2]) === true;
      // A post a hand's breadth to the side serves as well: the railing turns in to it, where a second one would stand against the first.
      const near = held || next || dies || !NEWELLED.has(look.style) ? undefined : posts.find((p) => { const s = spot(t); return Math.abs(across ? p.x - s[0] : p.z - s[2]) < 0.075 && Math.abs(across ? p.z - s[2] : p.x - s[0]) < 0.2; });
      const at = spot(held || near ? (across ? (held ?? near)!.x : (held ?? near)!.z) : next ? t + outward * out : dies ? t : t - way * 0.045), post = !held && !near && !dies && !posted.some((p) => Math.hypot(p[0] - at[0], p[2] - at[2]) < 0.05);
      if (post) posted.push(at);
      if (near) turns.push([at, [near.x, y, near.z]]);
      return { at, post };
    };
    const p = end(a, from, -1), q = end(e, to, 1), m = (a + e) / 2, inward = line - sign * 0.3, [x, z] = across ? [m, out > 0 ? line + sign * 0.3 : inward] : [out > 0 ? line + sign * 0.3 : inward, m];
    buildRail(b, zoneAt(x, z), look, { from: p.at, to: q.at, posts: [p.post, q.post], outdoors });
    for (const [corner, post] of turns.splice(0)) { const l = Math.hypot(post[0] - corner[0], post[2] - corner[2]), over = 0.034 / l; buildRail(b, zoneAt(x, z), look, { from: [corner[0] - (post[0] - corner[0]) * over, y, corner[2] - (post[2] - corner[2]) * over], to: post, posts: [false, false], outdoors }); }
  }
}
