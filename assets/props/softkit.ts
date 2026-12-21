// softkit — the soft-furnishing grammar (PLAN 5.3, SOFT stream). Bedding, cushions, drapes, towels, throws (and, for the
// later waves, leaves, pots and cut flowers) are built from a handful of merged, role-tinted, vertex-shaded meshes
// instead of a stack of boxes.
//
// THREE-free at import: every function takes `ctx.THREE` (so a Node test can hand it the vendored three and the page
// its own). The contract every softkit prop obeys (and the rule the baked and dress-kit props follow too):
//   • no `map` on any material, so kit.theme() restrains the colour once and themeItem's colorParam path keeps working
//     (the one exception is a quilt, which a builder asks for and which kit.theme() already leaves alone);
//   • one mesh per role colour, `material.color` is the house role (or `it.color`), and the per-vertex `color` attribute
//     is a NEUTRAL shade multiplier only (seam darkening, fold valleys, underside), never a hue — one constant, SHADE;
//   • fresh materials per create(), geometry is built per create() and never cached across houses;
//   • opaque everywhere, no exception (GTAO turns an alpha-cut card into a solid quad; a leaf is a closed lens). The wave-2 sheer curtain
//     was the one alpha in the grammar; it showed as a pale haze over window glass in the R24 frames and was removed in wave 3;
//   • no part thinner than 6 mm (a lens has a rim strip, not a collapsed edge), round bodies at least 16 segments;
//   • every random draw comes from ctx.rng (or a stream seeded by ONE draw from it), a fixed count per builder;
//   • no Math.random, Date or performance anywhere in this file (scripts/test-softkit.mts greps for them).
// Origin and facing follow the prop contract (assets/props/index.ts): floor centre, +z south, head of a bed at −z.

/** the neutral shade multipliers, in one place so the look can be retuned (and so a double-darkening against GTAO is one edit) */
export const SHADE = {
  seam: 0.88,        // a stitched seam, the join between two cushions
  under: 0.86,       // an underside, a hidden face
  fold: 0.80,        // the valley of a fold (curtain, towel, duvet skirt): 12-20% deep, never more
  crown: 1.0,        // the top of a puffed surface
  floor: 0.62,       // soil, the part of a leaf by the stem, the root of a pleat
  mattress: 0.93,    // the fitted sheet is a shade off the linen, so the pillows read against it
} as const;

/** a small seeded stream (mulberry32): for the few builders that spend ONE draw of ctx.rng and then need many */
export function stream(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** one draw of ctx.rng, spent as the seed of a private stream */
export const splitRng = (rng: () => number) => stream(Math.floor(rng() * 4294967296));

export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** n+1 evenly spaced knots from −H to +H */
export const lin = (H: number, n: number) => Array.from({ length: n + 1 }, (_, i) => -H + (2 * H * i) / n);
/** n+1 evenly spaced values from 0 to 1 */
export const unit = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

/** Authoring provenance, not a bevel verdict for an entire merged mesh.
 * `indexStart`/`indexCount` address ENTRIES of geometry.index, in multiples of three.
 * Vertex IDs (including rings) address the actual welded position attribute. They remain
 * valid after envelope fitting/baked transforms; source parameters and source normals
 * describe the authoring space only. In particular, a strut/lathe/band is not a fillet.
 */
export interface SurfacePrimitive {
  version: 1;
  source: string;
  kind: 'rounded-box' | 'box' | 'strut' | 'rounded-surface' | 'lathe' | 'band' | 'sheet' | 'leaf' | 'triangles';
  indexStart: number;
  indexCount: number;
  authoredRound: boolean;
  closed: boolean;
  /** Nominal source-space fillet radius; zero where no edge arc was sampled. */
  radius?: number;
  curvatureEvidence?: string;
  params?: Record<string, any>;
  faces?: Array<{ face: string; indexStart: number; indexCount: number; vertexIds: number[]; sourceNormal: number[]; nu: number; nv: number; curved: boolean; sampledArc: boolean }>;
  /** Start and end ring IDs, in angular order, NOT contiguous vertex ranges. */
  rings?: [number[], number[]];
  radii?: [number, number];
  capped?: boolean;
  mapping?: Record<string, any>;
}

const kits = new WeakMap<object, any>();
/** the grammar for one THREE (built once per THREE: it holds functions only, no geometry, no material) */
export function softkit(THREE: any) {
  const hit = kits.get(THREE);
  if (hit) return hit;

  // Inspect already emitted points, never re-evaluate a wave/cloth callback (it may
  // consume the caller's stream). A bent grid is evidence of a soft surface; a flat
  // slab with smoothed vertex normals is not evidence of geometric rounding.
  const curvedGrid = (acc: any, ids: number[]) => {
    if (ids.length < 6) return false;
    const P = acc.pos, origin = ids[0] * 3;
    const delta = (id: number) => [P[id * 3] - P[origin], P[id * 3 + 1] - P[origin + 1], P[id * 3 + 2] - P[origin + 2]];
    let edge = [0, 0, 0], extent2 = 0;
    for (const id of ids) { const v = delta(id), l2 = v[0] ** 2 + v[1] ** 2 + v[2] ** 2; if (l2 > extent2) { edge = v; extent2 = l2; } }
    if (!extent2) return false;
    let normal = [0, 0, 0], area2 = 0;
    for (const id of ids) {
      const v = delta(id), n = [edge[1] * v[2] - edge[2] * v[1], edge[2] * v[0] - edge[0] * v[2], edge[0] * v[1] - edge[1] * v[0]], l2 = n[0] ** 2 + n[1] ** 2 + n[2] ** 2;
      if (l2 > area2) { normal = n; area2 = l2; }
    }
    if (area2 <= extent2 ** 2 * 1e-16) return false;
    const tolerance = Math.sqrt(area2) * (Math.sqrt(extent2) * 1e-7 + 1e-10);
    return ids.some(id => { const v = delta(id); return Math.abs(v[0] * normal[0] + v[1] * normal[1] + v[2] * normal[2]) > tolerance; });
  };

  // ---- the accumulator: welded positions + a neutral shade, indexed triangles ---------------------------------------------
  class Acc {
    pos: number[] = []; col: number[] = []; idx: number[] = []; map = new Map<string, number>();
    private surfacePrimitives: SurfacePrimitive[] = [];
    private primitiveDepth = 0;
    beginPrimitive() { return { indexStart: this.idx.length, outer: this.primitiveDepth++ === 0 }; }
    endPrimitive(span: { indexStart: number; outer: boolean }, info?: Omit<SurfacePrimitive, 'version' | 'indexStart' | 'indexCount'>) {
      this.primitiveDepth--;
      const indexCount = this.idx.length - span.indexStart;
      if (span.outer && indexCount && info) this.surfacePrimitives.push({ ...info, version: 1, indexStart: span.indexStart, indexCount });
    }
    isCurvedGrid(ids: number[]) { return curvedGrid(this, ids); }
    /** a vertex at (x, y, z) with shade s; a vertex within 0.05 mm of an earlier one IS that one (computeVertexNormals then smooths across the seam) */
    v(x: number, y: number, z: number, s = 1): number {
      const key = `${Math.round(x * 2e4)},${Math.round(y * 2e4)},${Math.round(z * 2e4)}`;
      const at = this.map.get(key);
      if (at !== undefined) { const c = this.col; c[at * 3] = c[at * 3 + 1] = c[at * 3 + 2] = Math.min(c[at * 3], s); return at; }
      const i = this.pos.length / 3; this.pos.push(x, y, z); this.col.push(s, s, s); this.map.set(key, i); return i;
    }
    /** a vertex that is never welded to another (two faces that meet at an edge but must not share its normal) */
    vRaw(x: number, y: number, z: number, s = 1): number { const i = this.pos.length / 3; this.pos.push(x, y, z); this.col.push(s, s, s); return i; }
    tri(a: number, b: number, c: number) { if (a !== b && b !== c && a !== c) this.idx.push(a, b, c); }
    get tris() { return this.idx.length / 3; }
    get verts() { return this.pos.length / 3; }
    /** a (nu+1) × (nv+1) grid of vertex ids as triangles, flipped as a whole so its mean normal agrees with `want` */
    grid(ids: number[], nu: number, nv: number, want: number[]) {
      const span = this.beginPrimitive();
      const p = (i: number) => [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]];
      const t: number[][] = [];
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = ids[j * (nu + 1) + i], b = ids[j * (nu + 1) + i + 1], c = ids[(j + 1) * (nu + 1) + i + 1], d = ids[(j + 1) * (nu + 1) + i];
        t.push([a, b, c], [a, c, d]);
      }
      let dot = 0;
      for (const [a, b, c] of t) {
        const A = p(a), B = p(b), C = p(c), u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        dot += (u[1] * v[2] - u[2] * v[1]) * want[0] + (u[2] * v[0] - u[0] * v[2]) * want[1] + (u[0] * v[1] - u[1] * v[0]) * want[2];
      }
      for (const [a, b, c] of t) dot >= 0 ? this.tri(a, b, c) : this.tri(a, c, b);
      const curved = span.outer && curvedGrid(this, ids);
      // A generic grid can also describe a hard polyhedron. Its nonplanarity alone
      // is not an authored-rounding claim; explicit cloth builders provide that.
      this.endPrimitive(span, span.outer ? { source: 'grid', kind: 'sheet', closed: false, authoredRound: false,
        mapping: { type: 'grid', vertexIds: ids.slice(), nu, nv, sourceNormal: want.slice(), nonplanar: curved } } : undefined);
    }
    /** the BufferGeometry: position, normal (smooth across welds), `color` (the neutral shade), and `uv` only when `uv(x,y,z)` is given (a quilt) */
    geometry(uv?: (x: number, y: number, z: number) => [number, number]) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
      if (uv) { const t: number[] = []; for (let i = 0; i < this.pos.length; i += 3) t.push(...uv(this.pos[i], this.pos[i + 1], this.pos[i + 2])); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); }
      g.setIndex(this.idx); g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
      // Snapshot at geometry creation, after any fitting. Unscoped hand-authored
      // triangles remain explicit unknown/sharp provenance, never guessed rounded.
      const records: SurfacePrimitive[] = [], gap = (indexStart: number, indexCount: number) => records.push({ version: 1, source: 'tri', kind: 'triangles', indexStart, indexCount, closed: false, authoredRound: false });
      let cursor = 0;
      for (const primitive of this.surfacePrimitives) {
        if (primitive.indexStart > cursor) gap(cursor, primitive.indexStart - cursor);
        records.push(primitive); cursor = primitive.indexStart + primitive.indexCount;
      }
      if (cursor < this.idx.length) gap(cursor, this.idx.length - cursor);
      g.userData.surfacePrimitives = JSON.parse(JSON.stringify(records));
      return g;
    }
    mesh(mat: any, { cast = true, receive = true, uv }: { cast?: boolean; receive?: boolean; uv?: (x: number, y: number, z: number) => [number, number] } = {}) {
      const m = new THREE.Mesh(this.geometry(uv), mat); m.castShadow = cast; m.receiveShadow = receive; return m;
    }
  }

  const V = new THREE.Vector3();

  // ---- a rounded box (cushion, mattress, duvet, throw, arm, pouf): optionally puffed, waved, shaded -----------------------
  // faces: which of py ny px nx pz nz to emit. kx/ky/kz: knot positions (−half..+half) on each axis, more knots = more folds.
  // wave(x,y,z,nx,ny,nz) → [dx,dy,dz] is a pure function of the point (so welded seams stay closed); shade(...) → multiplier.
  function shell(acc: any, o: any, source = 'shell') {
    const span = acc.beginPrimitive();
    const { cx = 0, cy = 0, cz = 0, w, h, d, r = 0.02, faces = ['py', 'ny', 'px', 'nx', 'pz', 'nz'], puff = 0, wave = null, shade = null, xf = null } = o;
    const hx = w / 2, hy = h / 2, hz = d / 2, rr = Math.min(r, hx * 0.95, hy * 0.95, hz * 0.95);
    const K = (H: number, k?: number[]) => k || [-H, -H + rr, 0, H - rr, H];
    const KX = K(hx, o.kx), KY = K(hy, o.ky), KZ = K(hz, o.kz);
    const faceRanges: NonNullable<SurfacePrimitive['faces']> = [];
    const proj = (qx: number, qy: number, qz: number) => {
      const ix = clamp(qx, -(hx - rr), hx - rr), iy = clamp(qy, -(hy - rr), hy - rr), iz = clamp(qz, -(hz - rr), hz - rr);
      let nx = qx - ix, ny = qy - iy, nz = qz - iz; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      return [ix + nx * rr, iy + ny * rr, iz + nz * rr, nx, ny, nz];
    };
    const emit = (face: string, U: number[], W: number[], q: (u: number, v: number) => number[], want: number[]) => {
      const indexStart = acc.idx.length;
      const ids: number[] = [];
      let flatSample = false, edgeSample = false, cornerSample = false;
      for (const b of W) for (const a of U) {
        const [qx, qy, qz] = q(a, b); let [x, y, z, nx, ny, nz] = proj(qx, qy, qz);
        const components = Number(Math.abs(nx) > 1e-9) + Number(Math.abs(ny) > 1e-9) + Number(Math.abs(nz) > 1e-9);
        flatSample ||= components === 1; edgeSample ||= components === 2; cornerSample ||= components === 3;
        if (puff && ny > 0.2) y += puff * Math.max(0, 1 - (x / hx) ** 2) * Math.max(0, 1 - (z / hz) ** 2) * ny;
        if (wave) { const dv = wave(x, y, z, nx, ny, nz); x += dv[0]; y += dv[1]; z += dv[2]; }
        const mx = Math.max(Math.abs(nx), Math.abs(ny), Math.abs(nz));
        const s = shade ? shade(x, y, z, nx, ny, nz) : 0.88 + 0.12 * smooth(0.62, 0.98, mx) - (ny < -0.5 ? 0.1 : 0);
        let X = cx + x, Y = cy + y, Z = cz + z;
        if (xf) { V.set(X, Y, Z).applyMatrix4(xf); X = V.x; Y = V.y; Z = V.z; }
        ids.push(acc.v(X, Y, Z, clamp(s, 0.3, 1)));
      }
      acc.grid(ids, U.length - 1, W.length - 1, want);
      faceRanges.push({ face, indexStart, indexCount: acc.idx.length - indexStart, vertexIds: ids, sourceNormal: want.slice(), nu: U.length - 1, nv: W.length - 1, curved: curvedGrid(acc, ids), sampledArc: rr > 0 && edgeSample && (flatSample || cornerSample) });
    };
    if (faces.includes('py')) emit('py', KX, KZ, (u, v) => [u, hy, v], [0, 1, 0]);
    if (faces.includes('ny')) emit('ny', KX, KZ, (u, v) => [u, -hy, v], [0, -1, 0]);
    if (faces.includes('px')) emit('px', KZ, KY, (u, v) => [hx, v, u], [1, 0, 0]);
    if (faces.includes('nx')) emit('nx', KZ, KY, (u, v) => [-hx, v, u], [-1, 0, 0]);
    if (faces.includes('pz')) emit('pz', KX, KY, (u, v) => [u, v, hz], [0, 0, 1]);
    if (faces.includes('nz')) emit('nz', KX, KY, (u, v) => [u, v, -hz], [0, 0, -1]);
    // Two knots on every axis only emit eight projected corners (slab): no
    // intermediate edge arc exists, even with a nonzero radius argument.
    const arcKnots = faceRanges.some(f => f.curved && f.sampledArc);
    const softCurve = !!(puff || wave) && faceRanges.some(f => f.curved);
    acc.endPrimitive(span, { source, kind: arcKnots ? 'rounded-box' : softCurve ? 'rounded-surface' : 'box',
      authoredRound: arcKnots || softCurve, radius: arcKnots ? rr : 0,
      ...(arcKnots || softCurve ? { curvatureEvidence: arcKnots ? 'sampled-rounded-box-projection' : 'nonplanar-soft-grid' } : {}),
      closed: ['py', 'ny', 'px', 'nx', 'pz', 'nz'].every(face => faces.includes(face)), faces: faceRanges,
      params: { center: [cx, cy, cz], size: [w, h, d], requestedRadius: r, kx: KX.slice(), ky: KY.slice(), kz: KZ.slice(), puff, waved: !!wave, transform: xf ? Array.from(xf.elements) : null } });
  }

  // ---- a pillow: the thickness vanishes at the seam, the corners pulled into ears, leaning by rotX ---------------------------
  // The top surface is a lens over the pillow's middle plane (its thickness vanishes at the seam); every vertex is clamped up to
  // `floorY` (the mattress) so a leaning pillow's low edge lies ON the mattress instead of sinking into it.
  function pillow(acc: any, o: any) {
    const span = acc.beginPrimitive();
    const { x = 0, y = 0, z = 0, w = 0.6, d = 0.4, t = 0.13, rotX = 0, rotY = 0, rotZ = 0, nu = 7, nv = 5, floorY = null, seamShade = 0.84 } = o;
    const m = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rotX, rotY, rotZ, 'YXZ')));
    const top: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = (i / nu) * 2 - 1, v = (j / nv) * 2 - 1;
      const ear = 1 + 0.035 * Math.pow(Math.abs(u * v), 3);
      const k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)) * Math.max(0, 1 - Math.pow(Math.abs(v), 2.6)), 0.5);
      const th = t * k, lx = (w / 2) * u * ear, lz = (d / 2) * v * ear;
      V.set(lx, th, lz).applyMatrix4(m);
      // the seam ring stands ON the mattress (a leaning pillow's raised edge is pulled down to it): there is no underside to leave a gap or to
      // paint a halo, and the pillow reads as a mound sitting on the bed
      const border = i === 0 || j === 0 || i === nu || j === nv;
      const yy = floorY === null ? V.y : border ? floorY + 0.002 : Math.max(V.y, floorY + 0.002);
      top.push(acc.v(V.x, yy, V.z, seamShade + (1 - seamShade) * k));
    }
    acc.grid(top, nu, nv, [0, 1, 0]);
    const curved = curvedGrid(acc, top);
    acc.endPrimitive(span, { source: 'pillow', kind: curved ? 'rounded-surface' : 'sheet', authoredRound: curved, closed: false,
      ...(curved ? { curvatureEvidence: 'nonplanar-pillow-lens' } : {}), mapping: { type: 'grid', vertexIds: top, nu, nv }, params: { w, d, t, floorY } });
    // No underside (and the border is on the floor): a down-facing face lying just over an up-facing one (a pillow on a mattress) is what GTAO's normal/depth pass reads as
    // a solid occluder, and it paints a black halo round the pillow (seen in the first cut). Open underneath, the pillow rests on its seam.
  }

  // ---- a cloth sheet over a (u, v) grid, optionally a closed lens (front and back joined by a rim strip) --------------------
  // pos(u,v) → [x,y,z] is the cloth's middle surface. th > 0 offsets the front and back by ±th/2 along the surface normal
  // (found from the grid itself); the border is pulled to rimK of the thickness and closed by a strip with its own normals,
  // because a border shared by two opposing sheets averages its normals to zero and renders black.
  function sheet(acc: any, o: any) {
    const span = acc.beginPrimitive();
    const { U, Vn, pos, shade, th = 0, want = [0, 0, 1], rimK = 0.4 } = o;
    const nu = U.length - 1, nv = Vn.length - 1;
    const P: number[][] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(pos(U[i], Vn[j]));
    const at = (i: number, j: number) => P[clamp(j, 0, nv) * (nu + 1) + clamp(i, 0, nu)];
    const front: number[] = [], back: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const [x, y, z] = at(i, j), s = shade ? shade(U[i], Vn[j], x, y, z) : 1;
      if (!th) { front.push(acc.v(x, y, z, s)); continue; }
      const a = at(i + 1, j), b = at(i - 1, j), c = at(i, j + 1), e = at(i, j - 1);
      const du = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dv = [c[0] - e[0], c[1] - e[1], c[2] - e[2]];
      let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map(q => q / l);
      if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) n = n.map(q => -q);
      const border = i === 0 || j === 0 || i === nu || j === nv, k = (border ? rimK : 1) * th / 2;
      front.push(acc.v(x + n[0] * k, y + n[1] * k, z + n[2] * k, s));
      back.push(acc.v(x - n[0] * k, y - n[1] * k, z - n[2] * k, s * 0.92));
    }
    acc.grid(front, nu, nv, want);
    const curved = curvedGrid(acc, front);
    const finish = () => acc.endPrimitive(span, { source: 'sheet', kind: 'sheet', authoredRound: curved, closed: !!th,
      ...(curved ? { curvatureEvidence: 'nonplanar-soft-grid' } : {}), mapping: { type: 'grid', front, back, nu, nv, u: U.slice(), v: Vn.slice() }, params: { thickness: th, rimK } });
    if (!th) { finish(); return; }
    acc.grid(back, nu, nv, [-want[0], -want[1], -want[2]]);
    // the rim strip, outward by the sheet's own centroid
    let cx = 0, cy = 0, cz = 0; for (const p of P) { cx += p[0]; cy += p[1]; cz += p[2]; }
    const C = [cx / P.length, cy / P.length, cz / P.length], Q = (i: number) => [acc.pos[i * 3], acc.pos[i * 3 + 1], acc.pos[i * 3 + 2]];
    const ring: number[][] = [];
    for (let i = 0; i < nu; i++) ring.push([i, 0, i + 1, 0]);
    for (let j = 0; j < nv; j++) ring.push([nu, j, nu, j + 1]);
    for (let i = nu; i > 0; i--) ring.push([i, nv, i - 1, nv]);
    for (let j = nv; j > 0; j--) ring.push([0, j, 0, j - 1]);
    const id = (i: number, j: number) => j * (nu + 1) + i;
    for (const [i0, j0, i1, j1] of ring) {
      const a0 = front[id(i0, j0)], a1 = front[id(i1, j1)], b0 = back[id(i0, j0)], b1 = back[id(i1, j1)];
      const A = Q(a0), B = Q(a1), D = Q(b1), m = [(A[0] + B[0]) / 2 - C[0], (A[1] + B[1]) / 2 - C[1], (A[2] + B[2]) / 2 - C[2]];
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] >= 0) { acc.tri(a0, a1, b1); acc.tri(a0, b1, b0); } else { acc.tri(a0, b1, a1); acc.tri(a0, b0, b1); }
    }
    finish();
  }

  // ---- a tapered n-sided strut between two points (a rod, a cane, a stile, a bracket): merged, capped -----------------------
  function strut(acc: any, a: number[], b: number[], r0: number, r1: number, sides = 8, s0 = 1, s1 = 1, cap = true) {
    const span = acc.beginPrimitive();
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize();
    const up = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const e1 = new THREE.Vector3().crossVectors(d, up).normalize(), e2 = new THREE.Vector3().crossVectors(d, e1).normalize();
    const r0i: number[] = [], r1i: number[] = [];
    for (let k = 0; k < sides; k++) {
      const ph = (k / sides) * Math.PI * 2, c = Math.cos(ph), s = Math.sin(ph);
      const p0 = A.clone().addScaledVector(e1, c * r0).addScaledVector(e2, s * r0), p1 = B.clone().addScaledVector(e1, c * r1).addScaledVector(e2, s * r1);
      r0i.push(acc.v(p0.x, p0.y, p0.z, s0)); r1i.push(acc.v(p1.x, p1.y, p1.z, s1));
    }
    // the ring runs counter-clockwise about d (e1 x e2 = d), so (k, k1, up) faces OUTWARD and the caps follow: a signed-volume test pins it
    for (let k = 0; k < sides; k++) {
      const k1 = (k + 1) % sides;
      acc.tri(r0i[k], r1i[k1], r1i[k]); acc.tri(r0i[k], r0i[k1], r1i[k1]);
    }
    if (cap) {
      const ca = acc.v(A.x, A.y, A.z, s0), cb = acc.v(B.x, B.y, B.z, s1);
      for (let k = 0; k < sides; k++) { const k1 = (k + 1) % sides; acc.tri(ca, r0i[k], r0i[k1]); acc.tri(cb, r1i[k1], r1i[k]); }
    }
    acc.endPrimitive(span, { source: 'strut', kind: 'strut', authoredRound: false, closed: !!cap, capped: !!cap,
      rings: [r0i, r1i], radii: [r0, r1], params: { a: a.slice(), b: b.slice(), sides } });
  }

  // ---- a plain box with square corners (hardware, brackets): 12 triangles, shared by the face normals through the weld ------
  function slab(acc: any, cx: number, cy: number, cz: number, w: number, h: number, d: number, s = 1) { shell(acc, { cx, cy, cz, w, h, d, r: 0.0005, kx: [-w / 2, w / 2], ky: [-h / 2, h / 2], kz: [-d / 2, d / 2], shade: () => s }, 'slab'); }

  // ---- a hoop of short flat band (a curtain ring seen on a rod): a 10-gon band `width` wide, axis along x -------------------
  function band(acc: any, cx: number, cy: number, cz: number, R: number, width: number, seg = 10, t = 0.004, s = 0.9) {
    const span = acc.beginPrimitive();
    const o: number[] = [], i2: number[] = [], o2: number[] = [], i3: number[] = [];
    for (let k = 0; k < seg; k++) {
      const ph = (k / seg) * Math.PI * 2, c = Math.cos(ph), sn = Math.sin(ph);
      o.push(acc.v(cx - width / 2, cy + c * (R + t), cz + sn * (R + t), s)); o2.push(acc.v(cx + width / 2, cy + c * (R + t), cz + sn * (R + t), s));
      i2.push(acc.v(cx - width / 2, cy + c * R, cz + sn * R, s * 0.8)); i3.push(acc.v(cx + width / 2, cy + c * R, cz + sn * R, s * 0.8));
    }
    for (let k = 0; k < seg; k++) {
      const k1 = (k + 1) % seg;
      acc.tri(o[k], o2[k1], o2[k]); acc.tri(o[k], o[k1], o2[k1]);          // outside
      acc.tri(i2[k], i3[k], i3[k1]); acc.tri(i2[k], i3[k1], i2[k1]);        // inside (opposite winding)
    }
    acc.endPrimitive(span, { source: 'band', kind: 'band', authoredRound: false, closed: false,
      mapping: { type: 'band-rings', outer: [o, o2], inner: [i2, i3] }, params: { center: [cx, cy, cz], R, width, seg, thickness: t } });
  }

  // ---- a closed lens leaf (later waves: plants): a real outline, a V fold, a droop; closed so GTAO sees the true silhouette ---
  function leaf(acc: any, o: any) {
    const span = acc.beginPrimitive();
    const { x = 0, y = 0, z = 0, a = 0, t = 0.3, L = 0.2, W = 0.1, droop = 0.6, fold = 0.18, th = 0.006, rows = 5, profile = (u: number) => Math.sin(Math.PI * Math.pow(u, 0.65)), roll = 0, tipS = 1, baseS = SHADE.floor, under = 0.72, edge = 0.92 } = o;   // under: the shade of the lower face (a leaf seen from below: a palm over eye height); edge: the shade of the two rim vertices
    const sa = Math.sin(a), ca = Math.cos(a), S = [ca, 0, -sa];
    let cx = x, cy = y, cz = z;
    const top: number[] = [], bot: number[] = [];
    for (let i = 0; i <= rows; i++) {
      const u = i / rows;
      if (i) { const mid = t + droop * Math.pow(u - 0.5 / rows, 1.15), st = Math.sin(mid), ct = Math.cos(mid); cx += sa * st * L / rows; cy += ct * L / rows; cz += ca * st * L / rows; }
      const ang = t + droop * Math.pow(u, 1.15), st = Math.sin(ang), ct = Math.cos(ang);
      const T = [sa * st, ct, ca * st], N = [T[1] * S[2] - T[2] * S[1], T[2] * S[0] - T[0] * S[2], T[0] * S[1] - T[1] * S[0]];
      const hw = (W / 2) * Math.max(0.0001, profile(u)), lift = fold * hw, s = baseS + (tipS - baseS) * u, rl = roll * hw, e = i === 0 || i === rows;
      const l = acc.v(cx - S[0] * hw + N[0] * (lift + rl), cy - S[1] * hw + N[1] * (lift + rl), cz - S[2] * hw + N[2] * (lift + rl), s * edge);
      const r = acc.v(cx + S[0] * hw + N[0] * (lift - rl), cy + S[1] * hw + N[1] * (lift - rl), cz + S[2] * hw + N[2] * (lift - rl), s * edge);
      const rt = acc.v(cx + N[0] * th / 2, cy + N[1] * th / 2, cz + N[2] * th / 2, Math.min(1, s * 1.1));
      const rb = e ? rt : acc.v(cx - N[0] * th / 2, cy - N[1] * th / 2, cz - N[2] * th / 2, s * under);
      // the rim is TWO vertices (same place), one for the top face and one for the lower: if they were welded, computeVertexNormals would average an upward and a downward face into a
      // sideways normal, a surface lit as if edge-on, and GTAO (which reads the normal) turned the whole rim black, from above and from below. A rim split keeps the geometry closed
      // to the eye (no gap) and gives each face its own smooth normal.
      const l2 = e ? l : acc.vRaw(cx - S[0] * hw + N[0] * (lift + rl), cy - S[1] * hw + N[1] * (lift + rl), cz - S[2] * hw + N[2] * (lift + rl), s * edge);
      const r2 = e ? r : acc.vRaw(cx + S[0] * hw + N[0] * (lift - rl), cy + S[1] * hw + N[1] * (lift - rl), cz + S[2] * hw + N[2] * (lift - rl), s * edge);
      top.push(l, rt, r); bot.push(l2, rb, r2);
    }
    acc.grid(top, 2, rows, [0, 1, 0]); acc.grid(bot, 2, rows, [0, -1, 0]);
    const curved = curvedGrid(acc, top) || curvedGrid(acc, bot);
    acc.endPrimitive(span, { source: 'leaf', kind: 'leaf', authoredRound: curved, closed: true,
      ...(curved ? { curvatureEvidence: 'nonplanar-leaf-lens' } : {}), mapping: { type: 'grid', front: top, back: bot, nu: 2, nv: rows }, params: { thickness: th, L, W } });
  }

  // ---- a lathe-turned pot or vase: profile of [r, y, shade], `seg` radial segments (at least 16 in the eye line) --------------
  // `bend(x, y, z) -> [x, y, z]` bends the turned shape afterwards (a slumped bean bag); `rib(phase, rowIndex)` is an extra shade multiplier round the
  // turn (stitched seams, a pouf's gores). The first row is a pole (r ~ 0): its vertices weld, so the cap needs no fan.
  function lathe(acc: any, prof: number[][], seg = 20, flute = 0, s = 1, bend: ((x: number, y: number, z: number) => number[]) | null = null, rib: ((ph: number, j: number) => number) | null = null) {
    const span = acc.beginPrimitive();
    const rows: number[][] = [];
    prof.forEach(([r, y, sh = 1], j) => {
      const row: number[] = [];
      for (let k = 0; k < seg; k++) {
        const ph = (k / seg) * Math.PI * 2, rr = r * (1 + flute * Math.cos(ph * 12));
        let x = Math.cos(ph) * rr, z = Math.sin(ph) * rr, yy = y;
        if (bend) { const m = bend(x, yy, z); x = m[0]; yy = m[1]; z = m[2]; }
        row.push(acc.v(x, yy, z, clamp(sh * s * (rib ? rib(ph, j) : 1), 0.3, 1)));
      }
      rows.push(row);
    });
    for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < seg; k++) {
      const k1 = (k + 1) % seg;
      acc.tri(rows[j][k], rows[j + 1][k1], rows[j][k1]); acc.tri(rows[j][k], rows[j + 1][k], rows[j + 1][k1]);
    }
    const first = rows[0] || [], last = rows[rows.length - 1] || [], pole = (row: number[]) => row.length > 0 && row.every(id => id === row[0]);
    acc.endPrimitive(span, { source: 'lathe', kind: 'lathe', authoredRound: false,
      closed: pole(first) && pole(last) || first.length > 0 && first.every((id, i) => id === last[i]),
      mapping: { type: 'lathe-rows', rows, segments: seg }, params: { profile: prof.map(row => row.slice()), flute, bent: !!bend } });
    return rows[rows.length - 1];
  }

  /** scale an accumulator's geometry about the vertical axis so no vertex stands more than `over` outside the box [x0,y0,z0,x1,y1,z1] (one-sided clamp) */
  function fitToEnvelope(acc: any, box: number[], over = 0.03) {
    const P = acc.pos;
    let mnx = Infinity, mxx = -Infinity, mnz = Infinity, mxz = -Infinity;
    for (let i = 0; i < P.length; i += 3) { mnx = Math.min(mnx, P[i]); mxx = Math.max(mxx, P[i]); mnz = Math.min(mnz, P[i + 2]); mxz = Math.max(mxz, P[i + 2]); }
    const fx = (v: number, lo: number, hi: number) => (v > hi + over ? (hi + over) / v : v < lo - over ? (lo - over) / v : 1);
    const sx = Math.min(fx(mxx, box[0], box[3]), mnx < 0 ? fx(mnx, box[0], box[3]) : 1), sz = Math.min(fx(mxz, box[2], box[5]), mnz < 0 ? fx(mnz, box[2], box[5]) : 1);
    if (sx < 1 || sz < 1) for (let i = 0; i < P.length; i += 3) { P[i] *= sx; P[i + 2] *= sz; }
    return { sx, sz };
  }

  const out = { Acc, shell, pillow, sheet, strut, slab, band, leaf, lathe, fitToEnvelope };
  kits.set(THREE, out);
  return out;
}

// =================================================================================================================
// The role-material helper: a fresh MeshStandardMaterial per call, the colour a house role, the shade a vertex multiplier
// =================================================================================================================
export const softMat = (ctx: any, color: number, extra: any = {}) => ctx.std(color, { roughness: 0.92, vertexColors: true, ...extra });
/** add `acc` as a mesh when it holds anything; `role` is stamped on the mesh so a later pass (a quilt) can find it without comparing colours */
export function put(g: any, acc: any, mat: any, role?: string, opts: any = {}) {
  if (!acc.tris) return null;
  const m = acc.mesh(mat, opts); if (role) m.userData.role = role;
  g.add(m); return m;
}

// =================================================================================================================
// Bedding — the mattress, duvet, turn-down, throw and pillows of every bed (beds.ts bedding()), 2-3 meshes
// =================================================================================================================
/** The bed's linen, laid on a mattress base that sits at `y` (head at −z, centred at `z`). Same arguments and same return as the
 *  old beds.ts bedding(): the top of the pillows. Meshes: linen (mattress, sleeping pillows, turn-down lining), duvet (with the
 *  roll and the skirt), accent (throw, euro pillows, lumbar) — the last only when the bed has any. ONE ctx.rng draw (the seed of
 *  a private stream), whatever the bed. `quilt: [w, d]` gives the duvet planar UVs (the caller swaps in the pattern material). */
export function layBedding(g: any, ctx: any, o: any) {
  const { THREE, colors, mix } = ctx, K = softkit(THREE), { Acc, shell, pillow } = K;
  const { w, d, y, z = 0, duvet, thick = 0.2, pillowD = 0.4, cover = 0.58, quilt = null } = o;
  const pillows = o.pillows ?? (w > 1.2 ? 2 : 1);
  const r = splitRng(ctx.rng);
  const kid = thick < 0.18;
  const linenA = new K.Acc(), duvetA = new Acc(), altA = new Acc();
  const matTop = y + thick, zh = z - d / 2, zf = z + d / 2;
  const loft = 0.046, drop = Math.min(0.17, thick - 0.025);
  // ---- the mattress and its fitted sheet
  const rM = Math.min(0.05, thick / 2.2);
  shell(linenA, { cy: y + thick / 2, cz: z, w, h: thick, d, r: rM, faces: ['py', 'px', 'nx', 'pz', 'nz'], kx: lin(w / 2, 4), kz: lin(d / 2, 4), ky: [-thick / 2, -thick / 2 + rM, thick / 2 - rM, thick / 2],
    shade: (x: number, yy: number, zz: number, nx: number, ny: number) => SHADE.mattress * (0.93 + 0.07 * smooth(-thick / 2, thick / 2, yy)) * (ny > 0.5 ? 1 : 0.94) });
  // Build the turn-down and duvet as successive rows of ONE surface. The two
  // colours meet on a shared edge. No buried roll or lining under the crown.
  const euro = w > 1.4 && pillows > 1 && (o.headboard ?? Infinity) >= matTop + 0.50, front = euro || o.pair;
  const reserve = (euro ? 0.245 : 0.06) + (front ? 0.17 : 0) + Math.min(0.35, pillowD);
  const half = w / 2, cl = Math.min(d - reserve, d * (cover + r() * 0.05) + 0.02), headEdge = zf - cl;
  const W2 = w + 0.016, ph = r() * 6.28, channels = Math.max(3, Math.min(6, Math.round(w / 0.3)));
  const throwOn = r() < 0.6 && !kid, altCol = duvet === colors.accent ? colors.fabric2 : colors.accent;
  const tph = r() * 6.28, skew = throwOn ? (r() - 0.5) * 0.055 : 0;
  const longSide = throwOn && r() < 0.5 ? 1 : -1;
  const longDrop = throwOn ? drop * (0.78 + r() * 0.2) : 0, shortDrop = throwOn ? drop * (0.25 + r() * 0.28) : 0;
  const xs = [-half - 0.008, ...lin(half - 0.028, 2 * channels), half + 0.008];
  type Row = number[][]; // x, y, z, shade
  const strip = (a: any, first: Row, last: Row, normal: number[]) => {
    const span = a.beginPrimitive();
    const ids = [...first, ...last].map(([x, y, z, shade]) => a.v(x, y, z, shade));
    a.grid(ids, first.length - 1, 1, normal);
    // A strip is explicitly cloth, whereas Acc.grid itself has no material intent.
    // The two rows may be flat (a hem) or nonplanar (folded crown/skirt).
    const curved = a.isCurvedGrid(ids);
    a.endPrimitive(span, { source: 'bedding-strip', kind: 'sheet', closed: false, authoredRound: curved,
      ...(curved ? { curvatureEvidence: 'nonplanar-soft-grid' } : {}), mapping: { type: 'grid', vertexIds: ids, nu: first.length - 1, nv: 1, sourceNormal: normal.slice() } });
  };
  const up = [0, 1, 0], flap = Math.min(0.18, cl * 0.18), runner = Math.min(0.36, cl * 0.32);
  // The runner uses the same knots and diagonals as the crown, including its
  // skew. Rotating a separate rectangular sheet cuts through the sides.
  const start = zf - 0.09 - runner;
  // z, loft, runner fraction (if present)
  const rows = [
    [headEdge, 0.003], [headEdge + 0.012, 0.047], [headEdge + 0.04, 0.062],
    [headEdge + flap, 0.061], [headEdge + flap + 0.028, 0.066], [headEdge + flap + 0.065, 0.049],
    [(headEdge + flap + 0.065 + start) / 2, 0.056],
    [start, 0.054, 0], [start + 0.16 * runner, 0.054, 0.16], [start + 0.84 * runner, 0.051, 0.84],
    [start + runner, 0.05, 1], [zf - 0.028, 0.043], [zf + 0.008, 0.019],
  ];
  const top = rows.map(([zz, h, v], j) => xs.map((x, i) => {
    const edge = i === 0 || i === xs.length - 1, end = j === rows.length - 1;
    const z = zz + (v === undefined ? 0 : x * skew);
    const ridge = Math.cos(Math.PI * (i - 1 - channels));
    const wave = 0.004 * ridge + 0.003 * Math.sin(x * 12 + z * 13 + ph);
    const height = !j ? h : edge || end ? 0.019 : h + wave * (j <= 4 ? 0.45 : 1)
      + 0.004 * (1 - (x / half) ** 2);
    return [x, matTop + height, z, edge || end ? 0.9 : 0.96 + 0.035 * ridge];
  }));
  for (let j = 1; j < top.length; j++) strip(j <= 3 ? linenA : duvetA, top[j - 1], top[j], up);

  // Fit the skirt outside the mattress, with a single shared corner at each
  // foot post. Keep the hem above the deck even on the low nursery frames.
  const hem = ([x, , z]: number[]) => {
    const ripple = Math.sin(z * 15 + x * 13 + ph);
    return [x + (Math.abs(x) > half ? Math.sign(x) * 0.003 * ripple : 0),
      matTop - drop + 0.005 * ripple, z + (z > zf ? 0.003 * ripple : 0), 0.8 + 0.08 * ripple];
  };
  const foot = top[top.length - 1];
  strip(duvetA, foot, foot.map(hem), [0, 0, 1]);
  for (const s of [-1, 1]) {
    const edge = top.map(row => row[s < 0 ? 0 : xs.length - 1]);
    strip(duvetA, edge, edge.map(hem), [s, 0, 0]);
  }
  if (throwOn) {
    const cloth: Row[] = [];
    rows.forEach(([, , v], j) => {
      if (v === undefined) return;
      cloth.push(top[j].map(([x, y, z], i) => {
        const side = i === 0 ? -1 : i === xs.length - 1 ? 1 : 0;
        const crease = Math.sin(x * 15 + v * 3 + tph);
        return [x + side * 0.009, y + 0.009 + 0.003 * crease, z, (v === 0 || v === 1 ? 0.87 : 0.96) + 0.04 * crease];
      }));
    });
    for (let j = 1; j < cloth.length; j++) strip(altA, cloth[j - 1], cloth[j], up);
    for (const s of [-1, 1]) {
      const edge = cloth.map(row => row[s < 0 ? 0 : xs.length - 1]);
      strip(altA, edge, edge.map(([x, , z]) => {
        const ripple = Math.sin(z * 20 + tph);
        return [x + s * 0.002 * ripple, matTop - (s === longSide ? longDrop : shortDrop) + 0.006 * ripple, z, 0.81 + 0.06 * ripple];
      }), [s, 0, 0]);
    }
  }
  // Each row owns a depth interval on the uncovered mattress. Leave room
  // for the ears and yaw of the sleeping pillows even on the shortest double.
  const yawJ = (r() - 0.5) * 0.04, euroJ = [r(), r()], lumJ = [r(), r()];
  const back = zh + (euro ? 0.245 : 0.06), end = headEdge - (front ? 0.17 : 0.01);
  const pw = Math.min(0.62, w / pillows - 0.1), pd = Math.min(pillowD, (end - back - 0.02) / 1.035);
  for (let i = 0; i < pillows; i++) {
    pillow(linenA, { x: (i - (pillows - 1) / 2) * w / pillows, y: matTop + 0.018, z: (back + end) / 2,
      w: pw, d: pd, t: kid ? 0.11 : 0.14, rotX: 0.17, rotY: yawJ * (i % 2 ? -1 : 1), floorY: matTop });
  }
  if (euro) {
    // Shear the upright shams back, keeping the whole bottom seam on the
    // sheet. A rigidly rotated box digs its rear edge through the mattress.
    for (const s of [-1, 1]) {
      const lean = 0.15 + 0.03 * euroJ[(s + 1) / 2];
      shell(altA, { cx: s * w / 4, cy: matTop + 0.25, cz: zh + 0.125, w: 0.56, h: 0.5, d: 0.12, r: 0.05,
        faces: ['py', 'px', 'nx', 'pz', 'nz'], kx: [-0.28, -0.23, 0, 0.23, 0.28], kz: [-0.06, 0, 0.06],
        wave: (x: number, y: number, z: number, _nx: number, ny: number) => {
          const bulge = 0.019 * (1 - (x / 0.28) ** 2) * (1 - (y / 0.25) ** 2);
          const droop = 0.04 * smooth(0.45, 1, Math.abs(x) / 0.28) * smooth(0.05, 0.25, y);
          return [0, ny < -0.2 ? -0.248 - y : -droop, -lean * y + Math.sign(z) * bulge];
        } });
    }
  }
  if (front) {
    // The headboard bed's contrasting pair takes the lumbar's place.
    for (const s of o.pair ? [-1, 1] : [0]) {
      pillow(s && s === o.pair ? linenA : altA, { x: s ? s * w / 4 : (lumJ[0] - 0.5) * 0.065,
        y: matTop + 0.012, z: headEdge - 0.085, w: s ? Math.min(0.41, w / 2 - 0.07) : 0.5,
        d: 0.14, t: 0.108, rotY: (lumJ[1] - 0.5) * 0.05, nu: 6, nv: 4, floorY: matTop });
    }
  }
  // the quilt's planar UVs, UNFOLDED over the edge: a plain top-down projection gave every vertex of a side or foot skirt the same u (or v), so the plaid smeared into long streaks
  // down the skirt and the rounded edge read as an odd striped tube (lakecabin master bedroom SE). Past the start of the rounded edge a vertex is mapped by its distance ALONG the cloth
  // (how far out it has gone plus how far it hangs), so the pattern runs on over the edge and down the skirt; where that distance would pass the duvet's own half width it is
  // reflected back (the plaid is symmetric, so the fold does not show)
  const crown = matTop + loft, edgeX = W2 / 2 - 0.05, edgeZ = zf - 0.05;
  const uv = quilt ? (x: number, y: number, zz: number): [number, number] => {
    const drop = Math.max(0, crown - 0.012 - y), ax = Math.abs(x);
    let tx = Math.min(ax, edgeX) + (ax > edgeX + 1e-6 ? ax - edgeX + drop : 0), tz = Math.min(zz, edgeZ) + (zz > edgeZ + 1e-6 ? zz - edgeZ + drop : 0);
    if (tx > W2 / 2) tx = W2 - tx;
    if (tz > zf) tz = 2 * zf - tz;
    return [(Math.sign(x) * tx + W2 / 2) / W2, (tz - (zf - cl)) / cl];
  } : undefined;
  put(g, linenA, softMat(ctx, colors.linen, { roughness: 0.95 }), 'linen');
  put(g, duvetA, softMat(ctx, duvet, { roughness: 0.88 }), 'duvet', { uv });
  put(g, altA, softMat(ctx, altCol, { roughness: 0.93 }), 'throw');
  return matTop + 0.11 + pillowD * 0.22;
}

// =================================================================================================================
// Curtains — a pair of drawn panels on a rod (soft.ts 'curtains'), 2-3 meshes
// =================================================================================================================
/** the envelope the old 19-box curtain had and the composer's MEASURED box is built from: x to w/2 + 0.052, z 0..0.13, y 0.02..h + 0.052 */
export const CURTAIN = { zRod: 0.09, zFront: 0.13, hem: 0.02, finial: 0.022 } as const;

/** Two panels (pinch-pleat 55%, wave 30%, ring-top 15%; flared hem; a tie-back 25%) on a rod with brackets and finials, (no sheer layer: removed in wave 3, see the header).
 *  Meshes: drape (the two lens panels, material.color = it.color or fabric2), hardware (rod, rings, brackets, finials: the metal role). ONE ctx.rng draw. */
export function hangCurtains(ctx: any, it: any) {
  const { THREE, std, group, colors, hex } = ctx, K = softkit(THREE), { Acc, sheet, strut, band } = K;
  const w = it.w || 2.0, h = it.h || 2.4, g = group('Curtains');
  const r = splitRng(ctx.rng);
  const kindR = r(), tieR = r(), _spare = r(), ph = r() * 6.28;   // (_spare: the draw the removed sheer used, kept so every other choice of a seed is what it was)
  const style = kindR < 0.55 ? 'pinch' : kindR < 0.85 ? 'wave' : 'ring', tie = tieR < 0.25;
  const { zRod, zFront, hem, finial } = CURTAIN, ry = h + 0.03, TH = 0.014;
  // ---- hardware: rod, finials, brackets (and rings for the ring-top), one metal mesh
  const hard = new Acc();
  strut(hard, [-(w / 2 + 0.03), ry, zRod], [w / 2 + 0.03, ry, zRod], 0.012, 0.012, 10);
  for (const s of [-1, 1]) {
    strut(hard, [s * (w / 2 + 0.03) - finial, ry, zRod], [s * (w / 2 + 0.03) + finial, ry, zRod], finial, finial, 8);
    strut(hard, [s * (w / 2 - 0.12), ry, 0], [s * (w / 2 - 0.12), ry, zRod], 0.009, 0.009, 6);
  }
  // ---- two panels drawn to the sides: the fold pitch widens with the panel so a wide curtain stays at six folds a side
  const pw = Math.min(0.32 * w, 0.75), pitch = Math.max(0.115, pw / 6), n = Math.max(4, Math.round(pw / pitch)), nc = n * (style === 'pinch' ? 4 : 3);
  const A = Math.min(0.03, (pw / n) * 0.3), zc = zFront - TH / 2 - A;
  const top = ry - 0.012, rows = tie ? [0, 0.1, 0.4, 0.8, 0.94, 1] : [0, 0.07, 0.5, 0.93, 1];
  const panel = new Acc();
  for (const s of [-1, 1]) {
    const xo = s * (w / 2), xi = s * (w / 2 - pw);
    sheet(panel, {
      U: Array.from({ length: nc + 1 }, (_, i) => i / nc), Vn: rows, th: TH, want: [0, 0, 1], rimK: 0.5,
      pos: (u: number, v: number) => {
        const headBand = smooth(0.86, 0.93, v), flare = 1 - smooth(0, 0.08, v);
        const amp = A * (0.72 + 0.28 * headBand + 0.22 * flare);
        const phase = Math.PI * 2 * n * u + (style === 'wave' ? ph * 0.0 : 0);
        const f = Math.cos(phase), sharp = style === 'pinch' ? Math.sign(f) * Math.pow(Math.abs(f), 1 - 0.35 * headBand) : f;
        // a tie-back gathers the panel toward the wall at a third of its height and lets it flare below
        const gather = tie ? 1 - 0.26 * Math.exp(-(((v - 0.4) / 0.13) ** 2)) : 1;
        const x = xo + (xi - xo) * u * gather;
        return [x, hem + (top - hem) * v, zc + amp * sharp];
      },
      shade: (u: number, v: number, _x: number, _y: number, z: number) => {
        const fold = 0.82 + 0.18 * (((z - zc) / A) * 0.5 + 0.5), tieBand = tie ? 1 - 0.12 * Math.exp(-(((v - 0.4) / 0.025) ** 2)) : 1;
        return clamp(fold * tieBand * (0.93 + 0.07 * smooth(0, 0.3, v)), 0.55, 1);
      },
    });
  }
  if (style === 'ring') for (const s of [-1, 1]) for (let i = 0; i < 5; i++) band(hard, s * (w / 2 - (0.03 + (pw - 0.06) * (i / 4))), ry, zRod, 0.016, 0.01, 6);
  const drape = panel.mesh(std(it.color ? hex(it.color) : colors.fabric2, { roughness: 0.95, vertexColors: true }), { cast: true, receive: true });
  drape.userData.role = 'drape'; g.add(drape);
  const rod = hard.mesh(std(colors.metal, { metalness: 0.8, roughness: 0.3, vertexColors: true }), { cast: true, receive: false });
  rod.userData.role = 'hardware'; g.add(rod);
  return g;
}

// =================================================================================================================
// Towels — a towel hung over a bar (the three rails in bathroom.ts), 1 mesh each
// =================================================================================================================
/** A towel draped over a horizontal bar of radius `rb` running along x at (y = by, z = zb): a back leaf, the arc over the bar and a front leaf with a
 *  belly, as one closed lens (12 mm), a woven border band at both hems (a shade, not a texture) and a ripple at the hem. The hems are at fixed
 *  heights (by − L2 and by − L1): variation is in the cloth, never in the box. Adds to `acc`; the caller owns the material (a towel role colour).
 *  `cx` is the towel's centre along x, `tw` its width. `rows` and `cols` size the grid (a rail's towel: 5 x 8). */
export function drapeTowel(THREE: any, acc: any, o: any) {
  const K = softkit(THREE);
  const { cx = 0, by, zb, rb, tw, L1, L2, belly = 0.01, ph = 0, th = 0.012, cols = 6, taper = null } = o;   // taper(d): width multiplier by the cloth's distance d (0..1) from the bar, a robe's shoulders
  const Ra = rb + 0.017, arc = Math.PI * Ra, tot = L2 + arc + L1;
  const prof = (v: number): [number, number, number] => {
    const s = v * tot;
    if (s < L2) return [by - (L2 - s), zb - Ra, 0.9];
    if (s < L2 + arc) { const phi = Math.PI - ((s - L2) / arc) * Math.PI; return [by + Math.sin(phi) * Ra, zb + Math.cos(phi) * Ra, 0.97]; }
    const t = (s - L2 - arc) / L1;
    return [by - t * L1, zb + Ra + belly * Math.sin(Math.PI * Math.min(1, t * 1.1)), 1];
  };
  const a1 = L2 / tot, a2 = (L2 + arc) / tot;
  const Vn = [0, 0.05, a1 * 0.6, a1 + (a2 - a1) * 0.1, (a1 + a2) / 2, a2 - (a2 - a1) * 0.1, a2 + (1 - a2) * 0.3, 0.93, 1];
  K.sheet(acc, {
    U: Array.from({ length: cols + 1 }, (_, i) => i / cols), Vn, th, want: [0, 0, 1], rimK: 0.5,
    pos: (u: number, v: number) => {
      const [y, z] = prof(v), hemW = (1 - smooth(0, 0.12, v)) + smooth(0.88, 1, v);
      const sv = v * tot, dist = sv < L2 ? (L2 + arc / 2 - sv) / (L2 + arc / 2) : sv > L2 + arc ? (sv - L2 - arc / 2) / (L1 + arc / 2) : 0;
      return [cx + (u - 0.5) * tw * (taper ? taper(Math.min(1, dist)) : 1), y, z + (v > a2 ? 0.004 * Math.sin(u * 11 + ph) * (0.3 + hemW) : 0)];
    },
    shade: (u: number, v: number) => { const [, , base] = prof(v); const band = (v > 0.9 && v < 0.955) || (v > 0.03 && v < 0.075) ? 0.8 : 1; return base * band * (0.95 + 0.05 * Math.sin(u * 23)); },
  });
}
