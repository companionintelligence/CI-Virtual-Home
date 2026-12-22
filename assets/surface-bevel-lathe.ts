/** Inward, two-segment profile fillets for ONE evidenced dress-kit lathe part.
 * The input may be a merged role geometry; only descriptor.indexStart/count is
 * returned. Nothing in the source, descriptor, matrix or another part is edited.
 * No scene traversal, meshes, materials, or THREE dependency at import time.
 */
export type LatheDescriptor = {
  kind: string; source?: string; closed?: boolean; authoredRound?: boolean;
  indexStart: number; indexCount: number;
  params: { profile: number[][]; segments?: number; wall?: number; [key: string]: any };
  mapping: { type?: string; segments: number; rows: Array<number[] | { lo: number[]; hi: number[] }>; rowSides?: Array<{ lo: number[]; hi: number[] }> };
};
export type LatheBevelResult = {
  changed: boolean; geometry: any; report: any; tag?: any;
  /** Original descriptor OBJECTS, so a merged caller can use a Set by identity. */
  consumed: LatheDescriptor[];
  consumedIndexRanges: Array<{ indexStart: number; indexCount: number }>;
};
type V2 = [number, number];
type Row = { lo: number[]; hi: number[] };
type Corner = { radius: number; distance: number; points: V2[]; weights: V2[] };
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
const sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]);
const cross2 = (a: number[], b: number[]) => a[0] * b[1] - a[1] * b[0];
const length = (a: number[]) => Math.hypot(...a);
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const read = (a: any, id: number) => Array.from({ length: a.itemSize }, (_, i) => a.getComponent(id, i));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (v: number[]) => { const l = length(v); return l > 1e-20 ? v.map(x => x / l) : null; };
const triangleKey = (ids: number[]) => [...ids].sort((a, b) => a - b).join(',');
const samePoint = (a: number[], b: number[], eps = 1e-10) => length(sub(a, b)) <= eps;

function edgeDistance(p: number[], a: number[], b: number[]): number {
  const e = sub(b, a), t = clamp(dot(sub(p, a), e) / dot(e, e));
  return length(sub(p, mix(a, b, t)));
}
function inProfile(p: number[], polygon: number[][], eps: number): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[j], b = polygon[i];
    if (edgeDistance(p, a, b) <= eps) return true;
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
function selfIntersects(polygon: number[][], eps: number): boolean {
  const side = (a, b, c) => cross2(sub(b, a), sub(c, a));
  for (let i = 0; i < polygon.length; i++) for (let j = i + 2; j < polygon.length; j++) {
    if (i === 0 && j === polygon.length - 1) continue;
    const a = polygon[i], b = polygon[(i + 1) % polygon.length], c = polygon[j], d = polygon[(j + 1) % polygon.length];
    const x = [side(a, b, c), side(a, b, d), side(c, d, a), side(c, d, b)];
    if (x[0] * x[1] < -(eps ** 4) && x[2] * x[3] < -(eps ** 4)) return true;
    if (edgeDistance(a, c, d) <= eps || edgeDistance(b, c, d) <= eps || edgeDistance(c, a, b) <= eps || edgeDistance(d, a, b) <= eps) return true;
  }
  return false;
}

// Singular values of a complete affine map, including shear and reflection.
// Axis lengths alone would overstate a physical radius under a sheared parent.
function singularValues(columns: number[][]): number[] {
  const a = columns.map(u => columns.map(v => dot(u, v)));
  for (let sweep = 0; sweep < 18; sweep++) {
    let p = 0, q = 1;
    for (const [i, j] of [[0, 2], [1, 2]]) if (Math.abs(a[i][j]) > Math.abs(a[p][q])) { p = i; q = j; }
    if (Math.abs(a[p][q]) <= Math.max(...a.map((r, i) => Math.abs(r[i]))) * 1e-15) break;
    const angle = .5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(angle), s = Math.sin(angle);
    const app = a[p][p], aqq = a[q][q], apq = a[p][q];
    for (let k = 0; k < 3; k++) if (k !== p && k !== q) {
      const akp = a[k][p], akq = a[k][q];
      a[k][p] = a[p][k] = c * akp - s * akq;
      a[k][q] = a[q][k] = s * akp + c * akq;
    }
    a[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
    a[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
    a[p][q] = a[q][p] = 0;
  }
  return a.map((r, i) => Math.sqrt(Math.max(0, r[i]))).sort((a, b) => a - b);
}

function fitFrame(THREE: any, position: any, profile: number[][], rows: Row[], segments: number) {
  const maxR = Math.max(...profile.map(q => q[0])), minY = Math.min(...profile.map(q => q[1])), height = Math.max(...profile.map(q => q[1])) - minY;
  if (!(maxR > 0 && height > 0)) return null;
  const samples: Array<{ x: number[]; y: number[] }> = [];
  rows.forEach((row, k) => {
    for (const ring of row.lo === row.hi ? [row.lo] : [row.lo, row.hi]) ring.forEach((id, c) => {
      const t = (c === segments ? 0 : c) * Math.PI * 2 / segments;
      samples.push({ x: [profile[k][0] * Math.cos(t) / maxR, (profile[k][1] - minY) / height, profile[k][0] * Math.sin(t) / maxR], y: read(position, id) });
    });
  });
  const mean = (key: 'x' | 'y') => [0, 1, 2].map(i => samples.reduce((sum, s) => sum + s[key][i], 0) / samples.length);
  const mx = mean('x'), my = mean('y'), covariance = [0, 1, 2].map(() => [0, 0, 0]), rhs = [0, 1, 2].map(() => [0, 0, 0]);
  for (const s of samples) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    covariance[i][j] += (s.x[i] - mx[i]) * (s.x[j] - mx[j]);
    rhs[i][j] += (s.x[i] - mx[i]) * (s.y[j] - my[j]);
  }
  const inverse = new THREE.Matrix3().set(...covariance.flat());
  if (Math.abs(inverse.determinant()) < 1e-12) return null;
  inverse.invert();
  const columns = rhs.map((_, i) => [0, 1, 2].map(j => [0, 1, 2].reduce((s, k) => s + inverse.elements[k * 3 + i] * rhs[k][j], 0)));
  const origin = my.map((v, j) => v - columns.reduce((s, col, i) => s + col[j] * mx[i], 0) - columns[1][j] * minY / height);
  const basis = columns.map((v, i) => v.map(x => x / (i === 1 ? height : maxR)));
  const point = (q: number[]) => origin.map((v, i) => v + basis.reduce((s, col, j) => s + col[i] * q[j], 0));
  let residual = 0;
  for (const s of samples) residual = Math.max(residual, length(sub(s.y, point([s.x[0] * maxR, s.x[1] * height + minY, s.x[2] * maxR]))));
  const matrix = new THREE.Matrix4().set(basis[0][0], basis[1][0], basis[2][0], origin[0], basis[0][1], basis[1][1], basis[2][1], origin[1], basis[0][2], basis[1][2], basis[2][2], origin[2], 0, 0, 0, 1);
  return { basis, origin, matrix, residual, extent: Math.max(maxR * 2, height) * Math.max(...basis.map(length)) };
}

function makeCorner(profile: number[][], polygon: number[][], k: number, orientation: number, requestedRadius: number, wall?: number): Corner | null {
  const a = profile[k - 1].slice(0, 2), p = profile[k].slice(0, 2), b = profile[k + 1].slice(0, 2), incoming = sub(p, a), outgoing = sub(b, p), l0 = length(incoming), l1 = length(outgoing);
  const e0 = incoming.map(v => v / l0), e1 = outgoing.map(v => v / l1), turn = Math.acos(clamp(dot(e0, e1), -1, 1));
  if (!profile[k][2] || p[0] <= 1e-10 || cross2(e0, e1) * orientation <= 1e-8 || turn <= Math.PI / 4 + 1e-7 || turn >= Math.PI - 1e-5) return null;
  let thickness = Math.min(l0, l1);
  // Includes the opposite wall/floor, not just consecutive rim rows.
  for (let i = 0; i < polygon.length; i++) {
    const j = (i + 1) % polygon.length;
    if (samePoint(polygon[i], p) || samePoint(polygon[j], p)) continue;
    thickness = Math.min(thickness, edgeDistance(p, polygon[i], polygon[j]));
  }
  if (Number.isFinite(wall) && wall! > 0) thickness = Math.min(thickness, wall!);
  const tanHalf = Math.tan(turn / 2), radius = Math.min(requestedRadius, thickness / 4, Math.min(l0, l1) / (4 * tanHalf)), distance = radius * tanHalf;
  if (!(radius > 1e-10 && distance > 1e-10)) return null;
  const start = mix(p, a, distance / l0), end = mix(p, b, distance / l1);
  const inward = [-e0[1] * orientation, e0[0] * orientation], center = start.map((v, i) => v + inward[i] * radius), v0 = sub(start, center), v1 = sub(end, center);
  const midDirection = unit(v0.map((v, i) => v + v1[i]));
  if (!midDirection) return null;
  const middle = center.map((v, i) => v + midDirection[i] * radius);
  const aa = sub(a, p), bb = sub(b, p), denominator = cross2(aa, bb);
  const points = [start, middle, end] as V2[];
  const weights = points.map(q => [cross2(sub(q, p), bb) / denominator, cross2(aa, sub(q, p)) / denominator] as V2);
  if (points.some(q => !inProfile(q, polygon, 1e-10)) || weights.some(w => w.some(v => v < -1e-9) || w[0] + w[1] > 1 + 1e-9)) return null;
  return { radius, distance, points, weights };
}

/** Actual sampled source triangles, including rounded Kit.add coordinates.
 * A 2-D/profile check alone would miss an angular polygon or a hollow centre.
 */
function containmentTester(THREE: any, triangles: any[], tolerance: number) {
  const p = new THREE.Vector3(), closest = new THREE.Vector3(), ray = new THREE.Ray(), hit = new THREE.Vector3();
  const directions = [[.73317, .31331, .60371], [-.23119, .91129, .34113], [.57117, -.43319, .69731]].map(q => new THREE.Vector3(...q).normalize());
  function inside(point: any, direction: any): boolean {
    ray.set(point, direction);
    const hits: number[] = [];
    for (const t of triangles) if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) {
      const distance = hit.distanceTo(point);
      if (distance > tolerance / 4) hits.push(distance);
    }
    hits.sort((a, b) => a - b);
    let count = 0, previous = -Infinity;
    for (const t of hits) if (t - previous > Math.max(tolerance / 4, Math.abs(t) * 1e-12)) { previous = t; count++; }
    return count % 2 === 1;
  }
  return (point: number[]): number => {
    p.fromArray(point);
    // Boundary points (old rows especially) should not depend on ray parity.
    let nearest = Infinity;
    for (const t of triangles) {
      t.closestPointToPoint(p, closest); nearest = Math.min(nearest, closest.distanceToSquared(p));
      if (nearest <= tolerance * tolerance) return 0;
    }
    if (inside(p, directions[0])) return 0;
    if (inside(p, directions[1]) && inside(p, directions[2])) return 0;
    return Math.sqrt(nearest);
  };
}

/** Evidence for retaining a softkit body, not a certificate of beveled rims.
 * Its third profile column is SHADE. Inspect the actual (possibly bent/fitted)
 * rows and shared source topology instead of treating shade=1 as a hard edge.
 */
function softRowsTopology(source: any, d: any): boolean {
  const rows = d.mapping?.rows, segments = d.mapping?.segments, p = source.attributes.position;
  if (!Array.isArray(rows) || rows.length < 2 || rows.length > 64 || !Number.isInteger(segments) || segments < 6 || segments > 128 ||
      rows.some(row => !Array.isArray(row) || row.length !== segments || row.some(id => !Number.isInteger(id) || id < 0 || id >= p.count))) return false;
  const expected = new Map<string, number>();
  for (let j = 0; j < rows.length - 1; j++) for (let c = 0; c < segments; c++) {
    const next = (c + 1) % segments;
    for (const t of [[rows[j][c], rows[j + 1][next], rows[j][next]], [rows[j][c], rows[j + 1][c], rows[j + 1][next]]]) {
      if (new Set(t).size < 3) continue;
      const key = triangleKey(t); expected.set(key, (expected.get(key) ?? 0) + 1);
    }
  }
  for (let i = d.indexStart; i < d.indexStart + d.indexCount; i += 3) {
    const ids = [0, 1, 2].map(k => source.index.getX(i + k)), key = triangleKey(ids), count = expected.get(key);
    if (!count) return false; if (count === 1) expected.delete(key); else expected.set(key, count - 1);
  }
  return expected.size === 0;
}
function softProfileEvidence(THREE: any, source: any, d: any): any | null {
  const rows = d.mapping?.rows, segments = d.mapping?.segments, p = source.attributes.position;
  if (!softRowsTopology(source, d) || rows.length < 3) return null;
  let curvedColumns = 0, maxConsecutiveBends = 0, sharpTurnsDetected = 0;
  const turns: number[][] = [];
  for (let c = 0; c < segments; c++) {
    const column: number[] = []; let consecutive = 0, longest = 0;
    for (let j = 1; j < rows.length - 1; j++) {
      const a = read(p, rows[j - 1][c]), b = read(p, rows[j][c]), z = read(p, rows[j + 1][c]), u = unit(sub(b, a)), v = unit(sub(z, b));
      if (!u || !v || ![...a, ...b, ...z].every(Number.isFinite)) return null;
      const angle = Math.acos(clamp(dot(u, v), -1, 1)) * 180 / Math.PI;
      column.push(angle);
      if (angle > 85) sharpTurnsDetected++;
      consecutive = angle >= 2 && angle <= 85 ? consecutive + 1 : 0; longest = Math.max(longest, consecutive);
    }
    turns.push(column); if (longest >= 2) curvedColumns++; maxConsecutiveBends = Math.max(maxConsecutiveBends, longest);
  }
  // Shared actual IDs (including across the angular seam) prove there is no
  // duplicated hard-normal split between these profile rows. Smooth normals
  // alone, or a single cap/body right angle, would not pass this geometry test.
  const sharpProfileRows = Array.from({ length: rows.length - 2 }, (_, j) => j + 1).filter(j => turns.some(column => column[j - 1] > 85));
  const abruptProfileRows = Array.from({ length: rows.length - 2 }, (_, j) => j + 1).filter(j => turns.some(column => column[j - 1] > 45));
  return { type: 'sampled-shared-row-meridian-curvature', appliesTo: 'body-profile-only', profileColumn3: 'shade',
    rowCount: rows.length, radialSegments: segments, curvedColumns, maxConsecutiveBends, sharpTurnsDetected,
    hasSampledSoftCurvature: curvedColumns >= Math.ceil(segments * .75), sharpProfileRows, abruptProfileRows,
    sharedRowTopologyVerified: true, hardEdgeFlags: false, certifiesRimBevels: false,
    turnDegreesMin: Math.min(...turns.flat()), turnDegreesMax: Math.max(...turns.flat()) };
}

export function bevelLathe(THREE: any, sourceGeometry: any, descriptor: LatheDescriptor, worldMatrix: any, { worldRadius = .003 }: { worldRadius?: number } = {}): LatheBevelResult {
  const source = sourceGeometry, position = source?.attributes?.position;
  const before = Number.isInteger(descriptor?.indexCount) ? descriptor.indexCount / 3 : 0;
  let pendingSoftSharpRows: number[] = [], softCurvatureEvidence: any = null;
  const skip = (reason: string, extra: any = {}): LatheBevelResult => ({ changed: false, geometry: source, consumed: [], consumedIndexRanges: [], report: { changed: false, reason, trianglesBefore: before, trianglesAfter: before, trianglesAdded: 0, radius: 0, radiusWorld: 0, radiusWorldMin: 0, outwardExpansionMax: 0, inwardShrinkMax: 0, cacheHit: false,
    ...(pendingSoftSharpRows.length ? { retainedCurvature: false, remainingSharpProfileRows: pendingSoftSharpRows, curvatureEvidence: softCurvatureEvidence } : {}), ...extra } });
  if (!source?.isBufferGeometry || !source.index || !position || position.itemSize !== 3) return skip('lathe-indexed-geometry-required');
  if (!['lathe', 'vessel', 'cylinder'].includes(descriptor?.kind) && !['lathe', 'vessel', 'cylinder'].includes(descriptor?.source || '')) return skip('not-lathe-descriptor');
  if (!Number.isFinite(worldRadius) || worldRadius <= 0) return skip('invalid-world-radius');
  const world = worldMatrix?.clone?.();
  if (!world?.isMatrix4 || !world.elements.every(Number.isFinite) || world.elements[3] !== 0 || world.elements[7] !== 0 || world.elements[11] !== 0 || world.elements[15] !== 1 || Math.abs(world.determinant()) < 1e-18) return skip('invalid-world-transform');
  if (source.isInstancedBufferGeometry || Object.values<any>(source.morphAttributes || {}).some(a => a.length)) return skip('lathe-dynamic-geometry');
  const { indexStart: first, indexCount: entries } = descriptor, rawRows = descriptor.mapping?.rowSides ?? descriptor.mapping?.rows, segments = descriptor.mapping?.segments;
  let profile = descriptor.params?.profile;
  let rows: Row[] = Array.isArray(rawRows) ? rawRows.map(row => Array.isArray(row) ? { lo: row.slice(0, segments + 1), hi: row.length === segments + 1 ? row.slice() : row.slice(segments + 1) } : row) : [];
  let geometricSoftSupport = false;
  if (!Number.isInteger(first) || !Number.isInteger(entries) || first < 0 || entries <= 0 || first % 3 || entries % 3 || first + entries > source.index.count || entries > 24576) return skip('invalid-lathe-range');
  if (source.drawRange.start > first || source.drawRange.start + source.drawRange.count < first + entries) return skip('partial-lathe-draw-range');
  if (descriptor.mapping?.type === 'lathe-rows') {
    const curvatureEvidence = softProfileEvidence(THREE, source, descriptor);
    softCurvatureEvidence = curvatureEvidence;
    if (curvatureEvidence?.hasSampledSoftCurvature && !curvatureEvidence.sharpProfileRows.length) return skip('no-convex-sharp-lathe-corners', { retainedCurvature: true, retainedSoftBody: true, remainingSharpProfileRows: [], curvatureEvidence });
    pendingSoftSharpRows = curvatureEvidence && !curvatureEvidence.hasSampledSoftCurvature && profile?.length <= 4 ? curvatureEvidence.abruptProfileRows : curvatureEvidence?.sharpProfileRows ?? [];
    // A short straight-sided support has geometric cap/body corners even though
    // softkit calls its third column SHADE. This is not a softness inference:
    // exact row/triangle evidence and the affine fit below bound this path.
    // Smooth rows are retained byte-for-byte even in a longer curved profile.
    if (!pendingSoftSharpRows.length || !Array.isArray(profile) || profile.length < 3 || profile.length > 64 || descriptor.params.bent || descriptor.params.flute ||
        profile.some(q => !Array.isArray(q) || q.length < 2 || !q.slice(0, 2).every(Number.isFinite))) return skip(pendingSoftSharpRows.length ? 'soft-profile-sharp-joins-remain' : 'lathe-hard-edge-evidence-required', { retainedCurvature: false });
    geometricSoftSupport = true;
    profile = profile.map((q, i) => [q[0], q[1], pendingSoftSharpRows.includes(i) ? 1 : 0]);
    rows = descriptor.mapping.rows.map((row: number[]) => { const ring = [...row, row[0]]; return { lo: ring, hi: ring }; });
  }
  if (descriptor.authoredRound === true) return skip('authored-rounded-lathe');
  if (!geometricSoftSupport && (descriptor.mapping?.type && descriptor.mapping.type !== 'lathe-profile' || descriptor.params?.profileColumns && descriptor.params.profileColumns[2] !== 'hard')) return skip('lathe-hard-edge-evidence-required');
  if (!Array.isArray(profile) || profile.length < 3 || profile.length > 64 || !Array.isArray(rows) || rows.length !== profile.length || !Number.isInteger(segments) || segments < 6 || segments > 128) return skip('invalid-lathe-profile');
  for (let k = 0; k < profile.length; k++) {
    if (!Array.isArray(profile[k]) || profile[k].length < 2 || !profile[k].slice(0, 2).every(Number.isFinite) || profile[k][0] < 0 || k && samePoint(profile[k - 1].slice(0, 2), profile[k].slice(0, 2))) return skip('invalid-lathe-profile');
    for (const side of ['lo', 'hi']) if (!Array.isArray(rows[k]?.[side]) || rows[k][side].length !== segments + 1 || rows[k][side].some(id => !Number.isInteger(id) || id < 0 || id >= position.count)) return skip('invalid-lathe-row-mapping');
  }
  const closedAtAxis = profile[0][0] <= 1e-10 && profile.at(-1)![0] <= 1e-10, closedAtSeam = samePoint(profile[0].slice(0, 2), profile.at(-1)!.slice(0, 2));
  const sourceWasOpen = descriptor.closed === false || !closedAtAxis && !closedAtSeam;
  if (sourceWasOpen && !geometricSoftSupport) return skip('open-lathe-profile');
  const polygon = profile.slice(0, closedAtSeam ? -1 : undefined).map(q => q.slice(0, 2));
  const scale = Math.max(...polygon.flat().map(Math.abs), 1e-6), area = polygon.reduce((s, p, i) => s + cross2(p, polygon[(i + 1) % polygon.length]), 0) / 2;
  if (Math.abs(area) < scale * scale * 1e-10 || selfIntersects(polygon, scale * 1e-10)) return skip('invalid-lathe-material-profile');
  for (const [name, a] of Object.entries<any>(source.attributes)) {
    if ((!a.isBufferAttribute && !a.isInterleavedBufferAttribute) || a.isInstancedBufferAttribute || a.data?.isInstancedInterleavedBuffer || a.isGLBufferAttribute || a.count !== position.count || a.itemSize < 1 || a.itemSize > 4 || (a.usage ?? a.data?.usage) !== THREE.StaticDrawUsage || name === 'normal' && a.itemSize !== 3) return skip('unsupported-lathe-attributes');
  }
  const fit = fitFrame(THREE, position, profile, rows, segments);
  if (!fit || !Number.isFinite(fit.residual) || fit.residual > Math.max(1.3e-5, fit.extent * 3e-6)) return skip('lathe-affine-fit', { fitResidualMax: Number.isFinite(fit?.residual) ? fit!.residual : 0 });
  const full = world.clone().multiply(fit.matrix), e = full.elements, singular = singularValues([[e[0], e[1], e[2]], [e[4], e[5], e[6]], [e[8], e[9], e[10]]]);
  if (!singular.every(Number.isFinite) || singular[0] < 1e-10 || singular[2] / singular[0] > 1e4) return skip('lathe-ill-conditioned-transform');
  // One canonical circle becomes an ellipse under an anisometric transform.
  // Use the maximum singular value to NEVER exceed the requested world radius;
  // report both extrema instead of labelling that ellipse an exact world circle.
  const corners = new Map<number, Corner>();
  for (let k = 1; k < profile.length - 1; k++) {
    const corner = makeCorner(profile, polygon, k, Math.sign(area), worldRadius / singular[2], descriptor.params.wall);
    if (corner) corners.set(k, corner);
  }
  if (!corners.size) return skip('no-convex-sharp-lathe-corners');
  const we = world.elements, worldMaxScale = singularValues([[we[0], we[1], we[2]], [we[4], we[5], we[6]], [we[8], we[9], we[10]]])[2];
  // Kit.add rounds each coordinate to 1e-5. Its formerly planar angular quads
  // can consequently be very slightly folded. Only NEW fillet vertices receive
  // this bounded inset; original body points and their triangulation stay put.
  // The final check still uses the actual sampled solid, never the fitted hull.
  const quantizationInsetWorld = Math.min(Math.max(0, fit.residual - fit.extent * 1e-7) * worldMaxScale * 2, Math.min(...[...corners.values()].map(c => c.radius)) * singular[0] * .01);
  const fullNormal = new THREE.Matrix3().getNormalMatrix(full), inverseWorldLinear = new THREE.Matrix3().setFromMatrix4(world.clone().invert());

  const bandTriangles: any[][] = Array.from({ length: profile.length - 1 }, () => []), expected = new Map<string, { ids: number[]; band: number }>();
  for (let k = 0; k < profile.length - 1; k++) for (let c = 0; c < segments; c++) {
    const a = rows[k].hi, b = rows[k + 1].lo;
    const ts = geometricSoftSupport ? [[a[c], b[c + 1], a[c + 1]], [a[c], b[c], b[c + 1]]].filter(t => new Set(t).size === 3) : profile[k][0] <= 1e-10 ? profile[k + 1][0] <= 1e-10 ? [] : [[a[c], b[c], b[c + 1]]] : profile[k + 1][0] <= 1e-10 ? [[a[c], b[c], a[c + 1]]] : [[a[c], b[c], a[c + 1]], [a[c + 1], b[c], b[c + 1]]];
    for (const ids of ts) { const key = triangleKey(ids); if (expected.has(key)) return skip('ambiguous-lathe-topology'); expected.set(key, { ids, band: k }); }
  }
  if (expected.size * 3 !== entries) return skip('lathe-topology-mismatch');
  let winding = 0;
  const sourceIds = new Set<number>(), sourceTriangles: any[] = [], vector = new THREE.Vector3();
  for (let i = first; i < first + entries; i += 3) {
    const ids = [0, 1, 2].map(j => source.index.getX(i + j)), found = expected.get(triangleKey(ids));
    if (!found) return skip('lathe-topology-mismatch');
    expected.delete(triangleKey(ids));
    const offset = found.ids.indexOf(ids[0]), parity = found.ids[(offset + 1) % 3] === ids[1] ? 1 : -1;
    if (winding && parity !== winding) return skip('inconsistent-lathe-winding'); winding = parity;
    const matches = source.groups.filter(g => i >= g.start && i + 3 <= g.start + g.count);
    if (source.groups.length && matches.length !== 1) return skip('invalid-lathe-groups');
    const material = matches[0]?.materialIndex ?? 0;
    bandTriangles[found.band].push({ ids, material }); ids.forEach(id => sourceIds.add(id));
    const vs = ids.map(id => new THREE.Vector3().fromBufferAttribute(position, id).applyMatrix4(world));
    if (vs.some(v => !v.toArray().every(Number.isFinite))) return skip('non-finite-lathe-geometry');
    sourceTriangles.push(new THREE.Triangle(...vs));
  }
  for (const ts of bandTriangles) if (new Set(ts.map(t => t.material)).size > 1) return skip('lathe-band-material-seam');
  for (const a of Object.values<any>(source.attributes)) for (const id of sourceIds) if (!read(a, id).every(Number.isFinite)) return skip('non-finite-lathe-attributes');
  let analysisClosureTriangles = 0;
  if (sourceWasOpen) {
    // Analysis ONLY: close the 2-D straight-sideband envelope from its last
    // row to its first. These triangles are NEVER added to output geometry.
    // This tests the cut against the original profile envelope while keeping
    // both visible opening loops (including a tiny axial gap) exactly intact.
    const a = rows.at(-1)!.hi, b = rows[0].lo;
    for (let c = 0; c < segments; c++) for (const ids of [[a[c], b[c], a[c + 1]], [a[c + 1], b[c], b[c + 1]]]) {
      if (new Set(ids).size < 3) continue;
      const vs = ids.map(id => new THREE.Vector3().fromBufferAttribute(position, id).applyMatrix4(world));
      sourceTriangles.push(new THREE.Triangle(...vs)); analysisClosureTriangles++;
    }
  }

  const values: Record<string, number[]> = Object.fromEntries(Object.keys(source.attributes).map(name => [name, []]));
  if (!values.normal) values.normal = [];
  const generatedUv = !values.surfaceUv; if (generatedUv) values.surfaceUv = [];
  const indices: number[] = [], groups: any[] = [], originalIds: number[] = [], kept = new Map<number, number>(), mappings: any[] = [], outputRows: Row[] = [];
  const path: number[][] = profile.map(() => Array(segments + 1).fill(0)), uvU = Array(segments + 1).fill(0);
  for (let k = 1; k < profile.length; k++) for (let c = 0; c <= segments; c++) {
    const a = vector.fromBufferAttribute(position, rows[k - 1].hi[c]).applyMatrix4(world).clone(), b = vector.fromBufferAttribute(position, rows[k].lo[c]).applyMatrix4(world);
    path[k][c] = path[k - 1][c] + a.distanceTo(b);
  }
  const widest = profile.reduce((best, q, k) => q[0] > profile[best][0] ? k : best, 0);
  for (let c = 1; c <= segments; c++) {
    const a = vector.fromBufferAttribute(position, rows[widest].lo[c - 1]).applyMatrix4(world).clone(), b = vector.fromBufferAttribute(position, rows[widest].lo[c]).applyMatrix4(world);
    uvU[c] = uvU[c - 1] + a.distanceTo(b);
  }
  const fittedNormal = new THREE.Matrix3().getNormalMatrix(fit.matrix);
  function fallbackNormal(band: number, c: number): number[] {
    const d = sub(profile[band + 1], profile[band]), t = (c === segments ? 0 : c) * Math.PI * 2 / segments;
    return vector.set(d[1] * Math.cos(t), -d[0], d[1] * Math.sin(t)).applyMatrix3(fittedNormal).normalize().toArray();
  }
  function sample(name: string, band: number, t: number, c: number): number[] {
    if (!source.attributes[name]) return fallbackNormal(band, c);
    return mix(read(source.attributes[name], rows[band].hi[c]), read(source.attributes[name], rows[band + 1].lo[c]), t);
  }
  function emitOriginal(ring: number[], k: number, side: string): number[] {
    const ids = ring.map((id, c) => {
      const seamCopy = generatedUv && c === segments && ring[0] === id;
      if (kept.has(id) && !seamCopy) return kept.get(id)!;
      const out = originalIds.length; if (!seamCopy) kept.set(id, out); originalIds.push(id);
      for (const name of Object.keys(values)) {
        if (name === 'surfaceUv' && generatedUv) values[name].push(uvU[c], path[k][c]);
        else values[name].push(...(source.attributes[name] ? read(source.attributes[name], id) : fallbackNormal(Math.min(k, profile.length - 2), c)));
      }
      return out;
    });
    mappings.push({ vertices: ids, kind: 'source', profileRow: k, side, profilePoint: profile[k].slice(0, 2) }); return ids;
  }
  function emitFillet(k: number, pointIndex: number, side: 'incoming' | 'outgoing'): number[] {
    const corner = corners.get(k)!, weights = corner.weights[pointIndex], a = weights[0], b = weights[1];
    const band = side === 'incoming' ? k - 1 : k, origin = profile[band].slice(0, 2), d = sub(profile[band + 1].slice(0, 2), origin), t = clamp(dot(sub(corner.points[pointIndex], origin), d) / dot(d, d));
    const ids = Array.from({ length: segments + 1 }, (_, c) => {
      const id = originalIds.length; originalIds.push(-1);
      const prev = read(position, rows[k - 1].hi[c]), p = read(position, rows[k].lo[c]), next = read(position, rows[k + 1].lo[c]);
      const point = p.map((v, j) => v + a * (prev[j] - v) + b * (next[j] - v));
      if (quantizationInsetWorld > 0) {
        const e0 = sub(profile[k].slice(0, 2), profile[k - 1].slice(0, 2)), e1 = sub(profile[k + 1].slice(0, 2), profile[k].slice(0, 2));
        const q0 = unit([e0[1], -e0[0]])!, q1 = unit([e1[1], -e1[0]])!, q = pointIndex === 0 ? q0 : pointIndex === 2 ? q1 : unit(mix(q0, q1, .5))!;
        const angle = (c === segments ? 0 : c) * Math.PI * 2 / segments;
        const inset = vector.set(q[0] * Math.cos(angle), q[1], q[0] * Math.sin(angle)).applyMatrix3(fullNormal).normalize().multiplyScalar(-quantizationInsetWorld * Math.sign(area)).applyMatrix3(inverseWorldLinear).toArray();
        for (let j = 0; j < 3; j++) point[j] += inset[j];
      }
      values.position.push(...point);
      const n0 = geometricSoftSupport ? fallbackNormal(k - 1, c) : sample('normal', k - 1, clamp(1 - a), c), n1 = geometricSoftSupport ? fallbackNormal(k, c) : sample('normal', k, clamp(b), c), normal = unit(pointIndex === 0 ? n0 : pointIndex === 2 ? n1 : mix(n0, n1, .5));
      if (!normal) throw new Error('Degenerate lathe normal'); values.normal.push(...normal);
      for (const name of Object.keys(values)) if (!['position', 'normal'].includes(name)) {
        if (name === 'surfaceUv' && generatedUv) {
          const v = pointIndex === 0 ? path[k][c] - a * (path[k][c] - path[k - 1][c]) : pointIndex === 2 ? path[k][c] + b * (path[k + 1][c] - path[k][c]) : path[k][c];
          values[name].push(uvU[c], v);
        } else values[name].push(...sample(name, band, t, c));
      }
      return id;
    });
    mappings.push({ vertices: ids, kind: 'fillet', profileRow: k, side, profilePoint: corner.points[pointIndex], sourceProfileSegment: band, sourceT: t }); return ids;
  }
  function triangle(a: number, b: number, c: number, material: number, original = false) {
    if (!original && winding < 0) [b, c] = [c, b]; indices.push(a, b, c);
    const last = groups.at(-1); if (last?.materialIndex === material) last.count += 3; else groups.push({ start: indices.length - 3, count: 3, materialIndex: material });
  }
  function strip(a: number[], b: number[], r0: number, r1: number, material: number) {
    if (r0 <= 1e-10 && r1 <= 1e-10) return;
    for (let c = 0; c < segments; c++) {
      if (r0 <= 1e-10) triangle(a[c], b[c], b[c + 1], material);
      else if (r1 <= 1e-10) triangle(a[c], b[c], a[c + 1], material);
      else { triangle(a[c], b[c], a[c + 1], material); triangle(a[c + 1], b[c], b[c + 1], material); }
    }
  }
  try {
    for (let k = 0; k < profile.length; k++) {
      const corner = corners.get(k);
      if (!corner) outputRows.push({ lo: emitOriginal(rows[k].lo, k, 'lo'), hi: emitOriginal(rows[k].hi, k, 'hi') });
      else {
        const start = emitFillet(k, 0, 'incoming'), midLo = emitFillet(k, 1, 'incoming'), midHi = emitFillet(k, 1, 'outgoing'), end = emitFillet(k, 2, 'outgoing');
        strip(start, midLo, corner.points[0][0], corner.points[1][0], bandTriangles[k - 1][0]?.material ?? 0);
        strip(midHi, end, corner.points[1][0], corner.points[2][0], bandTriangles[k][0]?.material ?? 0);
        outputRows.push({ lo: start, hi: end });
      }
    }
  } catch { return skip('degenerate-lathe-normal'); }
  for (let k = 0; k < profile.length - 1; k++) {
    if (!corners.has(k) && !corners.has(k + 1)) for (const t of bandTriangles[k]) triangle(...t.ids.map(id => kept.get(id)) as [number, number, number], t.material, true);
    else strip(outputRows[k].hi, outputRows[k + 1].lo, corners.get(k)?.points[2][0] ?? profile[k][0], corners.get(k + 1)?.points[0][0] ?? profile[k + 1][0], bandTriangles[k][0]?.material ?? 0);
  }
  if (originalIds.length > 24576 || indices.length / 3 > before + corners.size * 4 * segments) return skip('lathe-output-budget');
  const geometry = new THREE.BufferGeometry();
  for (const [name, array] of Object.entries(values)) {
    if (!array.every(Number.isFinite)) return skip('non-finite-lathe-output');
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(array, source.attributes[name]?.itemSize ?? (name === 'normal' ? 3 : 2)));
  }
  geometry.setIndex(indices); if (source.groups.length) groups.forEach(g => geometry.addGroup(g.start, g.count, g.materialIndex));
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  const oldBox = new THREE.Box3(), newBox = new THREE.Box3(), oldLocal = new THREE.Box3();
  for (const id of sourceIds) { vector.fromBufferAttribute(position, id); oldLocal.expandByPoint(vector); oldBox.expandByPoint(vector.clone().applyMatrix4(world)); }
  const next = geometry.attributes.position, worldPositions: number[][] = [];
  for (let i = 0; i < next.count; i++) { vector.fromBufferAttribute(next, i).applyMatrix4(world); newBox.expandByPoint(vector); worldPositions.push(vector.toArray()); }
  let boundsDelta = 0, boundsDeltaWorld = 0, inwardShrinkMax = 0, outwardBoundsExpansionMax = 0;
  for (const side of ['min', 'max']) for (let c = 0; c < 3; c++) {
    const delta = newBox[side].getComponent(c) - oldBox[side].getComponent(c);
    boundsDeltaWorld = Math.max(boundsDeltaWorld, Math.abs(delta));
    boundsDelta = Math.max(boundsDelta, Math.abs(geometry.boundingBox[side].getComponent(c) - oldLocal[side].getComponent(c)));
    inwardShrinkMax = Math.max(inwardShrinkMax, delta * (side === 'min' ? 1 : -1));
    outwardBoundsExpansionMax = Math.max(outwardBoundsExpansionMax, delta * (side === 'min' ? -1 : 1));
  }
  const tolerance = Math.min(1e-6, worldRadius * .001), testContainment = containmentTester(THREE, sourceTriangles, tolerance);
  let outwardExpansionMax = outwardBoundsExpansionMax, sourceContainmentSamples = 0;
  function check(q: number[]) { sourceContainmentSamples++; outwardExpansionMax = Math.max(outwardExpansionMax, testContainment(q)); }
  for (let i = 0; i < next.count; i++) if (originalIds[i] < 0) check(worldPositions[i]);
  let degenerate = false;
  for (let i = 0; i < indices.length; i += 3) {
    const ids = indices.slice(i, i + 3), [a, b, c] = ids.map(id => worldPositions[id]);
    const area = new THREE.Vector3().fromArray(sub(b, a)).cross(vector.fromArray(sub(c, a))).length();
    if (area <= 1e-20) { degenerate = true; break; }
    if (ids.every(id => originalIds[id] >= 0)) continue;
    // Interior + all three edge midpoints: not just vertices of a hollow lip.
    check(a.map((v, j) => (v + b[j] + c[j]) / 3)); check(mix(a, b, .5)); check(mix(b, c, .5)); check(mix(c, a, .5));
  }
  if (degenerate || outwardExpansionMax > tolerance) return skip(degenerate ? 'degenerate-lathe-output' : 'lathe-source-containment', { outwardExpansionMax, outwardBoundsExpansionMax, sourceContainmentSamples, containedInSource: false, fitResidualMax: fit.residual });
  const radii = [...corners.values()].map(c => c.radius), radiusMin = Math.min(...radii) * singular[0] - quantizationInsetWorld, radiusMax = Math.max(...radii) * singular[2], anisometric = singular[2] / singular[0] > 1 + 1e-5;
  const report: any = {
    changed: true, shape: 'lathe-profile', segments: 2, radiusSpace: 'world', radius: radiusMax, radiusWorld: radiusMax, radiusWorldMin: radiusMin, radiusWorldMax: radiusMax, requestedRadiusWorld: worldRadius,
    radiusApproximation: anisometric ? 'affine-profile-conservative' : 'circular-profile', worldScaleSingularValues: singular,
    trianglesBefore: before, trianglesAfter: indices.length / 3, trianglesAdded: indices.length / 3 - before,
    containedInSource: true, sourceContainmentTolerance: tolerance, sourceContainmentSamples, sourcePointsRetained: kept.size, outwardExpansionMax, outwardBoundsExpansionMax, inwardShrinkMax, boundsDelta, boundsDeltaWorld,
    sourceWasOpen, sourceSolidCertified: !sourceWasOpen, containmentBasis: sourceWasOpen ? 'source-straight-sideband-envelope' : 'source-closed-solid', analysisClosureTriangles,
    sourceBoundariesPreserved: true, hardCornerEvidence: geometricSoftSupport ? 'verified-straight-row-geometry' : 'authored-hard-profile-flags',
    ...(geometricSoftSupport ? { retainedCurvature: false, retainedSoftBody: !!softCurvatureEvidence?.hasSampledSoftCurvature, curvatureEvidence: softCurvatureEvidence,
      remainingSharpProfileRows: pendingSoftSharpRows.filter(k => !corners.has(k)), complete: pendingSoftSharpRows.every(k => corners.has(k)) } : {}),
    fitResidualMax: fit.residual, quantizationInsetWorld, cornersBeveled: [...corners.keys()], cacheHit: false,
    profileCorners: [...corners].map(([profileIndex, c]) => ({ profileIndex, profileRadius: c.radius, tangentDistance: c.distance, radiusWorldMin: c.radius * singular[0] - quantizationInsetWorld, radiusWorldMax: c.radius * singular[2] })),
  };
  const tag = { version: 1, ...report, sourceRange: { indexStart: first, indexCount: entries }, sourceVertexIds: originalIds, latheFrame: { origin: fit.origin, basis: fit.basis }, latheRings: mappings,
    textureCoordinates: { attribute: 'surfaceUv', generated: generatedUv, units: generatedUv ? 'world-metres' : 'source', mapping: 'original-profile-path-and-angular-polygon', uv0Preserved: !!source.attributes.uv }, faces: [] };
  geometry.userData = { surfaceBevel: tag };
  return { changed: true, geometry, report, tag, consumed: [descriptor], consumedIndexRanges: [{ indexStart: first, indexCount: entries }] };
}
