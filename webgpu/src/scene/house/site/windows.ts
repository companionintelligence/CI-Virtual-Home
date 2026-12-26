import type { Brush, MeshBuilder, Vec3 } from '../../geometry/MeshBuilder';

/** What lies behind the window of a house next door. */
export const BEHIND = { home: 0, office: 1, shop: 2, roof: 3, car: 4, /** Rooms wall to wall with the home's, whose lamps are no brighter than its own. */ near: 5 } as const;
export interface WindowLook {
  /** Panes side by side, up to 15. For a shop the number of its windows, each of one pane. */ columns: number; /** 1: one sash. 2: two, one over the other. 3: a low light over a tall one. */ rows: 1 | 2 | 3;
  /** It lies flat on a wall without a hole, and its outer `TRIM` metres are the frame around the opening. */ flat?: boolean; behind?: (typeof BEHIND)[keyof typeof BEHIND]; /** 0 to 1: which rooms are lit, their colors, curtains and furniture follow from it. */ seed: number;
}
/** Lamps of offices burn alike in windows whose seeds, as whole numbers up to 1023, share their quotient by this. So do those of a shop, where the remainder is the window's place from the left. */
export const LIT_TOGETHER = 8;
/** The windows of one shop look into one room: metres of the posts between them, and how far under the panes its floor lies. */
export const SHOP = { post: 0.16, sill: 0.42 } as const;
/** Metres of a flat window that are the frame around it. */
export const TRIM = 0.1;
/** Corners at 0, 0 hold two whole even numbers, those across from them one more in each: so a corner tells where in its window it is, and which window that is. */
export const windowCode = (w: number, h: number, { columns, rows, flat = false, behind = BEHIND.home, seed }: WindowLook): readonly [number, number] => [
  2 * (Math.floor(seed * 1023.99) | Math.min(15, Math.max(1, Math.round(columns))) << 10 | rows << 14 | (flat ? 1 : 0) << 16 | behind << 17),
  2 * (Math.min(1023, Math.round(w * 100)) | Math.min(1023, Math.round(h * 100)) << 10),
];

/** Sets a window with its lower left corner at `origin`; its edges run right and up as seen from outside. `brush` is a batch of the kind `window` in the color of the joinery. */
export function glaze(b: MeshBuilder, { batch, tint }: Brush, origin: Vec3, du: Vec3, dv: Vec3, look: WindowLook): void {
  const size = (v: Vec3): number => Math.hypot(...v), w = size(du), h = size(dv), [u, v] = windowCode(w, h, look);
  const normal: Vec3 = [(du[1] * dv[2] - du[2] * dv[1]) / (w * h), (du[2] * dv[0] - du[0] * dv[2]) / (w * h), (du[0] * dv[1] - du[1] * dv[0]) / (w * h)], n = b.directionToWorld(normal), t = b.directionToWorld([du[0] / w, du[1] / w, du[2] / w]);
  const ids = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([s, r]) => { const p = b.toWorld([origin[0] + du[0] * s + dv[0] * r, origin[1] + du[1] * s + dv[1] * r, origin[2] + du[2] * s + dv[2] * r]); return batch.vertex(p[0], p[1], p[2], n[0], n[1], n[2], t[0], t[1], t[2], 1, u + s, v + r, tint, 0, s, r); }) as [number, number, number, number];
  batch.triangle(ids[0], ids[1], ids[2]); batch.triangle(ids[0], ids[2], ids[3]);
}

/** The same for a sheet that bends: `rows` of points, column by column from the left and each from its foot up, as seen from outside. */
export function glazeSheet(b: MeshBuilder, { batch, tint }: Brush, columns: readonly (readonly Vec3[])[], look: WindowLook): void {
  const m = columns.length - 1, k = columns[0]!.length - 1, long = (p: Vec3, q: Vec3): number => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), middle = columns[m >> 1]!, [u, v] = windowCode(long(columns[0]![0]!, columns[m]![0]!), long(middle[0]!, middle[k]!), look), span = columns[0]!.map((_, r) => long(columns[0]![0]!, columns[0]![r]!) / Math.max(1e-3, long(columns[0]![0]!, columns[0]![k]!)));
  // The shader tells windows apart by whole numbers this large, which leaves eighths for places between the corners.
  const eighth = (t: number): number => Math.round(t * 8) / 8, foot = columns.map((c) => long(columns[0]![0]!, c[0]!) / Math.max(1e-3, long(columns[0]![0]!, columns[m]![0]!)));
  const ids = columns.map((column, c) => column.map((q, r) => {
    const left = columns[Math.max(0, c - 1)]![r]!, right = columns[Math.min(m, c + 1)]![r]!, low = column[Math.max(0, r - 1)]!, high = column[Math.min(k, r + 1)]!, du = [right[0] - left[0], right[1] - left[1], right[2] - left[2]] as const, dv = [high[0] - low[0], high[1] - low[1], high[2] - low[2]] as const;
    const across: Vec3 = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]], l = Math.hypot(...across) || 1, w = Math.hypot(...du) || 1, n = b.directionToWorld([across[0] / l, across[1] / l, across[2] / l]), t = b.directionToWorld([du[0] / w, du[1] / w, du[2] / w]), p = b.toWorld(q);
    return batch.vertex(p[0], p[1], p[2], n[0], n[1], n[2], t[0], t[1], t[2], 1, u + eighth(foot[c]!), v + eighth(span[r]!), tint, 0, 0, 0);
  }));
  for (let c = 0; c < m; c++) for (let r = 0; r < k; r++) { batch.triangle(ids[c]![r]!, ids[c + 1]![r]!, ids[c + 1]![r + 1]!); batch.triangle(ids[c]![r]!, ids[c + 1]![r + 1]!, ids[c]![r + 1]!); }
}
