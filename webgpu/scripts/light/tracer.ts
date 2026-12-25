import { enter, layOut } from './rays';
import type { Tree } from './tree';

/** What a triangle is to a ray. `THIN` and `CLOTH`, a lampshade, have two faces; the light of `CHARTED` ones lies in the atlas. */
export const THIN = 1, CLOTH = 2, MIRROR = 4, LAND = 8, CHARTED = 16;
/** Numbers per triangle: a corner and two edges. */
export const TRIANGLE = 9;

/** All lists follow the order of their tree. Those of `packs`, `panes` and `crowns` hold the first number of four things, then the second, and so on. */
export interface Obstacles {
  /** Everything solid. */ solid: Tree; packs: Float32Array; flags: Uint8Array; /** Share of rays that slip through, of 255. */ loose: Uint8Array; /** The lamp a triangle belongs to, or -1. */ owner: Int16Array;
  clear: Tree; panes: Float32Array; /** Share of light that each pane lets through. */ through: Float32Array;
  /** Crowns of plants, as ellipsoids: middle, 1 / radii, how dense, and their point as a whole number. */ plants: Tree; crowns: Float32Array;
}

export const obstacleLists = ({ solid, packs, flags, loose, owner, clear, panes, through, plants, crowns }: Obstacles): Parameters<typeof layOut>[0] => ({ nodes: solid.nodes, packs, flags, loose, owner, paneNodes: clear.nodes, panes, through, crownNodes: plants.nodes, crowns });

/** Casts single rays through a home. */
export class Tracer {
  private readonly kernel: ReturnType<typeof enter>;

  constructor(things: Obstacles) { this.kernel = enter(layOut(obstacleLists(things))); }

  /** What the last ray met: how far off, which triangle, or -1, and whether it was met from behind. */
  get distance(): number { return this.kernel.distance.value as number; }
  get triangle(): number { return this.kernel.triangle.value as number; }
  get back(): boolean { return this.kernel.back.value !== 0; }

  /** Finds the nearest solid thing within `reach`. `salt` decides which thin leaves the ray slips through. */
  nearest(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, reach: number, salt: number): boolean { return this.kernel.nearest(ox, oy, oz, dx, dy, dz, reach, salt) !== 0; }
  /** Share of light that panes and crowns let through on the way. */
  pass(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, reach: number): number { return this.kernel.pass(ox, oy, oz, dx, dy, dz, reach, -1); }
}
