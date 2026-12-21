/** Bounds-preserving furniture bevel, adapted from the surface-study pilot.
 * Callers select individual meshes; this module never traverses a scene.
 */
export type BevelOptions = {
  /** Geometry-local metres; retains the original default and 4 mm cap. */
  radius?: number;
  /** Opt in to a physical radius in world metres, capped at 1/4 of world thickness.
   * Mutually exclusive with radius. Ancestor transforms are included. */
  worldRadius?: number;
};
export type BevelFaceProjection = {
  vertexStart: number;
  vertexCount: number;
  indexStart: number;
  indexCount: number;
  /** Original, geometry-local face normal, NOT the rounded shading normal. */
  normal: [number, number, number];
  /** Stable dominant axis for physical UV projection across this entire face. */
  axis: 0 | 1 | 2;
  sign: number;
};
export type SurfaceBevel = {
  version: 1;
  shape: 'box' | 'affine-box';
  radius: number;
  radiusSpace: 'local' | 'world';
  radiusWorld?: number;
  /** Symmetric world metric xx, xy, xz, yy, yz, zz; validates reused radii. */
  worldMetric?: number[];
  segments: number;
  trianglesBefore: number;
  trianglesAfter: number;
  containedInSource: true;
  faces: BevelFaceProjection[];
};
export type BevelReport = {
  changed: boolean;
  trianglesAdded: number;
  trianglesBefore: number;
  trianglesAfter: number;
  /** Effective radius in radiusSpace (local metres unless worldRadius was used). */
  radius: number;
  cacheHit: boolean;
  reason?: string;
  segments?: number;
  boundsDelta?: number;
  displacedVertices?: number;
  maxDisplacement?: number;
  uvChannels?: string[];
  radiusWorld?: number;
  radiusSpace?: 'local' | 'world';
  shape?: SurfaceBevel['shape'];
};

type V3 = [number, number, number];
type UVField = { origin: number[]; du: number[]; dv: number[] };
const FACES = [
  { a: 2, b: 1, fixed: 0, sign: 1, flip: true },
  { a: 2, b: 1, fixed: 0, sign: -1, flip: false },
  { a: 0, b: 2, fixed: 1, sign: 1, flip: true },
  { a: 0, b: 2, fixed: 1, sign: -1, flip: false },
  { a: 0, b: 1, fixed: 2, sign: 1, flip: false },
  { a: 0, b: 1, fixed: 2, sign: -1, flip: true },
];
type Face = { ids: number[]; corners: number[][]; group: number; first: number; uv: Record<string, UVField> };
type Frame = { edges: V3[]; inverse: V3[]; masks: number[]; size: V3; shape: SurfaceBevel['shape'] };
type Box = Frame & { min: V3; max: V3; faces: Face[]; uvNames: string[] };
type Replacement = { geometry: any; tag: SurfaceBevel; boundsDelta: number; displacedVertices: number; maxDisplacement: number };
// Keys are original geometries, never mesh/material identities. Static source
// edits invalidate the entry as well, including edits without needsUpdate.
const cache = new WeakMap<object, { stamp: unknown[]; box: Box; radii: Map<string, Replacement> }>();
const beveled = new WeakMap<object, SurfaceBevel>();
const MAX_REPLACEMENTS = 16;
const component = (attribute, i: number, c: number): number => c === 0 ? attribute.getX(i) : c === 1 ? attribute.getY(i) : attribute.getZ(i);
const triangleCount = geometry => (geometry?.index?.count ?? geometry?.attributes?.position?.count ?? 0) / 3;
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: number[], b: number[]): V3 => a.map((v, i) => v - b[i]) as V3;
const cross = (a: number[], b: number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: number[]): V3 => { const length = Math.hypot(...a); return a.map(v => v / length) as V3; };
// Matrices here are arrays of ROWS. Frame edges, separately, are columns.
const mul = (rows: V3[], v: number[]): V3 => rows.map(row => dot(row, v)) as V3;
const transposeMul = (rows: V3[], v: number[]): V3 => [0, 1, 2].map(i => rows.reduce((sum, row, j) => sum + row[i] * v[j], 0)) as V3;
const columnsMul = (columns: V3[], v: number[]): V3 => transposeMul(columns, v);
function inverseColumns(columns: V3[]): V3[] | undefined {
  const lengths = columns.map(column => Math.hypot(...column));
  if (lengths.some(v => !Number.isFinite(v) || v <= 0)) return;
  const [a, b, c] = columns.map(unit), bc = cross(b, c), det = dot(a, bc);
  if (!Number.isFinite(det) || det === 0) return;
  const inverse = [bc, cross(c, a), cross(a, b)].map((row, i) => row.map(v => v / det / lengths[i]) as V3);
  return inverse.flat().every(Number.isFinite) ? inverse : undefined;
}

function preflight(THREE, source): string | undefined {
  if (/^(Sphere|Torus|TorusKnot|Capsule)Geometry$/.test(source?.type)) return 'authored-curved-geometry';
  if (/^(Cylinder|Cone)Geometry$/.test(source?.type)) return 'unsupported-cylinder-rims';
  if (!source?.isBufferGeometry || !['BoxGeometry', 'BufferGeometry'].includes(source.type)) return 'unsupported-geometry';
  if (source.isInstancedBufferGeometry) return 'instanced-geometry';
  if (Object.values(source.morphAttributes).some((a: any) => a.length)) return 'morph-targets';
  const p = source.attributes.position;
  // Bound recognition and output cost: twelve triangles, six affine quads.
  // Subdivided, merged, tapered and already rounded meshes remain untouched.
  if (!p || p.itemSize !== 3 || p.count < 8 || p.count > 36 || triangleCount(source) !== 12) return 'unsupported-topology';
  const range = source.drawRange;
  if (range.start !== 0 || !(range.count >= 36)) return 'partial-draw-range';
  for (const [name, attribute] of Object.entries(source.attributes) as [string, any][]) {
    if (!['position', 'normal'].includes(name) && !/^uv\d*$/.test(name)) return 'unsupported-attributes';
    if (attribute.count !== p.count || attribute.itemSize !== (name === 'position' || name === 'normal' ? 3 : 2)) return 'unsupported-attributes';
    if ((!attribute.isBufferAttribute && !attribute.isInterleavedBufferAttribute) || attribute.isGLBufferAttribute) return 'unsupported-attributes';
    if (attribute.isInstancedBufferAttribute || attribute.data?.isInstancedInterleavedBuffer) return 'instanced-attributes';
    if ((attribute.data?.usage ?? attribute.usage) !== THREE.StaticDrawUsage) return 'dynamic-geometry';
  }
  if (source.index && (source.index.itemSize !== 1 || source.index.usage !== THREE.StaticDrawUsage)) return 'dynamic-geometry';
}

function sourceStamp(source): unknown[] {
  const stamp: unknown[] = [source.type, source.drawRange.start, source.drawRange.count, source.groups.length, source.index];
  for (const group of source.groups) stamp.push(group.start, group.count, group.materialIndex);
  if (source.index) {
    stamp.push(source.index.version);
    for (let i = 0; i < source.index.count; i++) stamp.push(source.index.getX(i));
  }
  for (const name of Object.keys(source.attributes).sort()) {
    const a = source.attributes[name];
    stamp.push(name, a, a.version ?? a.data?.version, a.normalized, a.count, a.itemSize);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) stamp.push(component(a, i, c));
  }
  return stamp;
}

function readFrame(points: V3[], min: V3, max: V3): Frame | string {
  const extent = sub(max, min);
  const edges: V3[] = extent.map((v, i) => [i === 0 ? v : 0, i === 1 ? v : 0, i === 2 ? v : 0]);
  const masks: number[] = [];
  for (const point of points) {
    let mask = 0;
    for (let c = 0; c < 3; c++) {
      if (Math.abs(point[c] - min[c]) <= extent[c] * 1e-6) continue;
      if (Math.abs(point[c] - max[c]) > extent[c] * 1e-6) { mask = -1; break; }
      mask |= 1 << c;
    }
    masks.push(mask);
  }
  if (masks.every(mask => mask >= 0)) {
    const inverse = inverseColumns(edges);
    return inverse ? { edges, inverse, masks, size: extent, shape: 'box' } : 'degenerate-box';
  }

  // Geometry labels, vertex order and face normals are not proof of a box.
  // Weld only coincident corners, then verify all eight affine corner sums.
  const corners: V3[] = [];
  for (const point of points) if (!corners.some(corner => point.every((v, i) => Math.abs(v - corner[i]) <= extent[i] * 1e-6))) corners.push(point);
  if (corners.length !== 8) return 'not-affine-box';
  corners.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const origin = corners[0], candidates = corners.slice(1).map(p => sub(p, origin)).sort((a, b) => dot(a, a) - dot(b, b));
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 7; c++) {
    const basis = [candidates[a], candidates[b], candidates[c]];
    const lengths = basis.map(e => Math.hypot(...e)) as V3;
    const determinant = dot(unit(basis[0]), cross(unit(basis[1]), unit(basis[2])));
    // Extremely acute/sheared frames are outside the bounded input contract.
    // Thin, mutually perpendicular boards are still allowed.
    if (!Number.isFinite(determinant) || Math.abs(determinant) < 1 / 16) continue;
    if (determinant < 0) { [basis[1], basis[2]] = [basis[2], basis[1]]; [lengths[1], lengths[2]] = [lengths[2], lengths[1]]; }
    const inverse = inverseColumns(basis);
    if (!inverse) continue;
    const cornerMasks = points.map(point => {
      const q = mul(inverse, sub(point, origin));
      if (q.some(v => Math.min(Math.abs(v), Math.abs(v - 1)) > 2e-5)) return -1;
      return q.reduce((mask, v, i) => mask | (v > 0.5 ? 1 << i : 0), 0);
    });
    if (cornerMasks.some(mask => mask < 0) || new Set(cornerMasks).size !== 8) continue;
    return { edges: basis, inverse, masks: cornerMasks, size: lengths, shape: 'affine-box' };
  }
  return 'not-affine-box';
}

function readBox(source): Box | string {
  const p = source.attributes.position, n = source.attributes.normal;
  const min: V3 = [Infinity, Infinity, Infinity], max: V3 = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.count; i++) for (let c = 0; c < 3; c++) {
    const v = component(p, i, c);
    if (!Number.isFinite(v)) return 'non-finite-geometry';
    min[c] = Math.min(min[c], v); max[c] = Math.max(max[c], v);
  }
  if (sub(max, min).some(v => !Number.isFinite(v) || v <= 0)) return 'degenerate-box';
  const frame = readFrame(Array.from({ length: p.count }, (_, i) => [component(p, i, 0), component(p, i, 1), component(p, i, 2)]), min, max);
  if (typeof frame === 'string') return frame;
  const { masks } = frame;
  const groups = Array(12).fill(-1);
  for (let g = 0; g < source.groups.length; g++) {
    const { start, count, materialIndex } = source.groups[g];
    if (!Number.isInteger(start) || !Number.isInteger(count) || start < 0 || count <= 0 ||
        start % 3 || count % 3 || start + count > 36 || !Number.isInteger(materialIndex) || materialIndex < 0) return 'unsupported-groups';
    for (let t = start / 3; t < (start + count) / 3; t++) {
      if (groups[t] !== -1) return 'overlapping-groups';
      groups[t] = g;
    }
  }
  if (source.groups.length && groups.some(g => g === -1)) return 'incomplete-groups';
  const faces: Face[] = FACES.map(() => ({ ids: [], corners: [], group: -1, first: Infinity, uv: {} }));
  const used = new Set<number>();
  for (let t = 0; t < 12; t++) {
    const ids = [0, 1, 2].map(c => source.index ? source.index.getX(t * 3 + c) : t * 3 + c);
    if (ids.some(i => !Number.isInteger(i) || i < 0 || i >= p.count)) return 'invalid-index';
    const corners = ids.map(i => masks[i]);
    if (new Set(corners).size !== 3) return 'degenerate-face';
    const f = FACES.findIndex(face => corners.every(mask => Boolean(mask & (1 << face.fixed)) === (face.sign > 0)));
    if (f < 0) return 'not-affine-box';
    const face = FACES[f], data = faces[f];
    const [a, b, c] = corners.map(mask => [Number(Boolean(mask & (1 << face.a))), Number(Boolean(mask & (1 << face.b)))]);
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (!(cross * (face.flip ? -1 : 1) > 0)) return 'inverted-face';
    if (data.corners.length && data.group !== groups[t]) return 'split-face-groups';
    data.group = groups[t]; data.first = Math.min(data.first, t); data.corners.push(corners);
    const normal = unit(frame.inverse[face.fixed]).map(v => v * face.sign);
    for (const id of ids) {
      used.add(id);
      if (!data.ids.includes(id)) data.ids.push(id);
      if (n && [0, 1, 2].some(axis => Math.abs(component(n, id, axis) - normal[axis]) > 2e-5 || !Number.isFinite(component(n, id, axis)))) return 'non-planar-normals';
    }
  }
  if (used.size !== p.count) return 'unused-vertices';
  const uvNames = Object.keys(source.attributes).filter(name => /^uv\d*$/.test(name));
  for (let f = 0; f < 6; f++) {
    const data = faces[f], { a, b } = FACES[f];
    if (data.corners.length !== 2 || new Set(data.corners.flat()).size !== 4) return 'incomplete-box';
    const shared = data.corners[0].filter(mask => data.corners[1].includes(mask));
    if (shared.length !== 2 || (shared[0] ^ shared[1]) !== ((1 << a) | (1 << b))) return 'overlapping-face';
    // Recover the affine field in normalized face coordinates, independent of
    // vertex order, diagonal, group order, UV rotation, mirroring or tiling.
    const corner = (u: number, v: number) => data.ids.find(id => Number(Boolean(masks[id] & (1 << a))) === u && Number(Boolean(masks[id] & (1 << b))) === v)!;
    for (const name of uvNames) {
      const attribute = source.attributes[name], origin = [attribute.getX(corner(0, 0)), attribute.getY(corner(0, 0))];
      const du = [0, 1].map(c => component(attribute, corner(1, 0), c) - origin[c]);
      const dv = [0, 1].map(c => component(attribute, corner(0, 1), c) - origin[c]);
      for (const id of data.ids) for (let c = 0; c < 2; c++) {
        const actual = component(attribute, id, c);
        const expected = origin[c] + Number(Boolean(masks[id] & (1 << a))) * du[c] + Number(Boolean(masks[id] & (1 << b))) * dv[c];
        if (!Number.isFinite(actual) || !Number.isFinite(expected) || Math.abs(actual - expected) > 1e-6) return 'non-affine-uv';
      }
      data.uv[name] = { origin, du, dv };
    }
  }
  return { ...frame, min, max, faces, uvNames };
}

type Metric = { rows: V3[]; inverse: V3[]; key: string; space: 'local' | 'world' };
const IDENTITY: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const LOCAL: Metric = { rows: IDENTITY, inverse: IDENTITY, key: 'local', space: 'local' };

function worldMetric(THREE, mesh): Metric | undefined {
  // Compose a private matrix: getWorldScale/updateWorldMatrix would mutate the
  // mesh and ancestors, and scale decomposition would discard parent shear.
  const chain: any[] = [];
  for (let node = mesh; node; node = node.parent) chain.push(node);
  const world = new THREE.Matrix4(), local = new THREE.Matrix4();
  for (const node of chain.reverse()) {
    if (node.matrixWorldAutoUpdate === false) world.copy(node.matrixWorld);
    else world.multiply(node.matrixAutoUpdate ? local.compose(node.position, node.quaternion, node.scale) : node.matrix);
  }
  const e = world.elements, columns: V3[] = [[e[0], e[1], e[2]], [e[4], e[5], e[6]], [e[8], e[9], e[10]]];
  if (e.some(v => !Number.isFinite(v)) || e[3] !== 0 || e[7] !== 0 || e[11] !== 0 || e[15] !== 1) return;
  const g = [dot(columns[0], columns[0]), dot(columns[0], columns[1]), dot(columns[0], columns[2]),
    dot(columns[1], columns[1]), dot(columns[1], columns[2]), dot(columns[2], columns[2])];
  if (g.some(v => !Number.isFinite(v)) || g[0] <= 0 || g[3] <= 0 || g[5] <= 0) return;
  // A^T A = M^T M. This Cholesky frame removes world rotation/reflection,
  // retaining nonuniform scale AND shear in both construction and cache keys.
  const magnitude = Math.max(g[0], g[3], g[5]);
  const gram = g.map((v, i) => [1, 2, 4].includes(i) && Math.abs(v) < magnitude * 1e-12 ? 0 : Number(v.toPrecision(12)));
  const [xx, xy, xz, yy, yz, zz] = gram;
  const a = Math.sqrt(xx), b = xy / a, c = xz / a, d = Math.sqrt(yy - b * b), f = (yz - b * c) / d, h = Math.sqrt(zz - c * c - f * f);
  const rows: V3[] = [[a, b, c], [0, d, f], [0, 0, h]];
  if (rows.flat().some(v => !Number.isFinite(v)) || d <= 0 || h <= 0) return;
  const inverse = inverseColumns([0, 1, 2].map(i => rows.map(row => row[i]) as V3));
  if (!inverse || inverse.flat().some(v => !Number.isFinite(v))) return;
  return { rows, inverse, key: `world:${gram.join(',')}`, space: 'world' };
}

function workingFrame(box: Box, metric: Metric) {
  const edges = box.edges.map(edge => mul(metric.rows, edge)), size = edges.map(edge => Math.hypot(...edge));
  const basis = edges.map(unit), inverse = inverseColumns(basis);
  if (!inverse || size.some(v => !Number.isFinite(v) || v <= 0) || Math.abs(dot(basis[0], cross(basis[1], basis[2]))) < 1 / 16) return;
  const planeNormals = inverse.map(unit), planeFactors = inverse.map(row => Math.hypot(...row));
  return { size, basis, planeNormals, planeFactors, thickness: Math.min(...size.map((v, i) => v / planeFactors[i])) };
}

type Sample = { signs: V3; offset: V3; original: V3 };
function samplePoint(sample: Sample, basis: V3[], core: number[], radius: number): V3 {
  return columnsMul(basis, core.map((v, i) => v * sample.signs[i])).map((v, i) => v + radius * sample.offset[i]) as V3;
}

function roundedBox(THREE, source, box: Box, frame: ReturnType<typeof workingFrame>, metric: Metric, radius: number): Replacement | string | undefined {
  if (!frame) return;
  const { size, basis, planeNormals, planeFactors } = frame, half = size.map(v => v / 2);
  const inset = planeFactors.map(v => v * radius), core = half.map((h, i) => h - inset[i]);
  if (half.some((h, i) => !(core[i] > 0 && core[i] < h))) return;
  const center = box.min.map((v, i) => (v + box.max[i]) / 2);
  const localBasis = basis.map(edge => mul(metric.inverse, edge));
  const knots = half.map((h, i) => [-h, -core[i], core[i], h]);
  const positions: number[] = [], normals: number[] = [], indices: number[] = [];
  const samples: Sample[] = [], projections: BevelFaceProjection[] = [];
  const uvs: Record<string, number[]> = Object.fromEntries(box.uvNames.map(name => [name, []]));
  const geometry = new THREE.BufferGeometry();
  let displacedVertices = 0, maxDisplacement = 0, previousGroup = -1;
  // Keep authored group order/count, including a single group spanning faces.
  const order = FACES.map((_, i) => i).sort((a, b) => box.faces[a].group - box.faces[b].group || box.faces[a].first - box.faces[b].first);
  for (const f of order) {
    const face = FACES[f], data = box.faces[f], base = samples.length, start = indices.length;
    const projectionNormal = unit(box.inverse[face.fixed]).map(v => v * face.sign) as V3;
    const axis = [0, 1, 2].reduce((a, b) => Math.abs(projectionNormal[b]) > Math.abs(projectionNormal[a]) ? b : a) as 0 | 1 | 2;
    projections.push({ vertexStart: base, vertexCount: 16, indexStart: start, indexCount: 54, normal: projectionNormal, axis, sign: Math.sign(projectionNormal[axis]) });
    for (let ai = 0; ai < 4; ai++) for (let bi = 0; bi < 4; bi++) {
      const a = knots[face.a][ai], b = knots[face.b][bi];
      const q: V3 = [0, 0, 0]; q[face.a] = a; q[face.b] = b; q[face.fixed] = face.sign * half[face.fixed];
      const weights: V3 = [0, 0, 0]; weights[face.fixed] = face.sign;
      if (ai === 0 || ai === 3) weights[face.a] = Math.sign(a);
      if (bi === 0 || bi === 3) weights[face.b] = Math.sign(b);
      const normal = unit(columnsMul(planeNormals, weights));
      samples.push({ signs: q.map(Math.sign) as V3, offset: mul(metric.inverse, normal), original: columnsMul(localBasis, q) });
      // Convert working-space analytic normals back with A^T, never A^-1.
      normals.push(...unit(transposeMul(metric.rows, normal)));
      // Sample BEFORE rounding, retaining the face's full original UV footprint.
      const u = (a + half[face.a]) / size[face.a], v = (b + half[face.b]) / size[face.b];
      for (const name of box.uvNames) {
        const field = data.uv[name];
        uvs[name].push(...field.origin.map((value, c) => value + u * field.du[c] + v * field.dv[c]));
      }
    }
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const v00 = base + a * 4 + b, v01 = v00 + 1, v10 = v00 + 4, v11 = v10 + 1;
      if (face.flip) indices.push(v00, v11, v10, v00, v01, v11);
      else indices.push(v00, v10, v11, v00, v11, v01);
    }
    if (data.group !== -1) {
      const previous = geometry.groups[geometry.groups.length - 1];
      if (previous && previousGroup === data.group) previous.count += indices.length - start;
      else geometry.addGroup(start, indices.length - start, source.groups[data.group].materialIndex);
      previousGroup = data.group;
    }
  }

  // Never inflate the core to recover affine AABBs: that pushes broad faces
  // outside the source convex volume. Keep the true erosion + sphere offset,
  // and explicitly skip if the unchanged bounds tolerance cannot also hold.
  const extent = sub(box.max, box.min);
  for (const sample of samples) {
    const rounded = samplePoint(sample, localBasis, core, radius), move = Math.hypot(...sub(rounded, sample.original));
    if (move > 0) displacedVertices++;
    maxDisplacement = Math.max(maxDisplacement, move);
    positions.push(...rounded.map((v, i) => v + center[i]));
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  for (const name of box.uvNames) geometry.setAttribute(name, new THREE.Float32BufferAttribute(uvs[name], 2));
  geometry.setIndex(indices); geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  geometry.name = source.name;
  const tag: SurfaceBevel = { version: 1, shape: box.shape, radius, radiusSpace: metric.space,
    ...(metric.space === 'world' ? { radiusWorld: radius, worldMetric: metric.key.slice(6).split(',').map(Number) } : {}), segments: 2, trianglesBefore: 12, trianglesAfter: 108, containedInSource: true, faces: projections };
  geometry.userData = { ...source.userData, surfaceBevel: tag };
  const bounds = geometry.boundingBox, p = geometry.attributes.position, n = geometry.attributes.normal;
  const boundsDelta = Math.max(...box.min.map((v, c) => Math.abs(bounds.min.getComponent(c) - v)), ...box.max.map((v, c) => Math.abs(bounds.max.getComponent(c) - v)));
  if (!Number.isFinite(boundsDelta)) return;
  if (!Number.isFinite(geometry.boundingSphere.radius) || Object.values(geometry.attributes).some((a: any) => !a.array.every(Number.isFinite))) return;
  if (extent.some((size, c) => Math.max(Math.abs(bounds.min.getComponent(c) - box.min[c]), Math.abs(bounds.max.getComponent(c) - box.max[c])) > size * 1e-6))
    return box.shape === 'affine-box' ? 'affine-bounds-volume-conflict' : undefined;
  for (let i = 0; i < p.count; i++) {
    const q = mul(box.inverse, sub([p.getX(i), p.getY(i), p.getZ(i)], center));
    // Float32 transfer tolerance only; no fitting or expanded source planes.
    if (q.some(v => !Number.isFinite(v) || Math.abs(v) > 0.5 + 1e-6)) return 'convex-volume-limit';
  }
  // Float32 rounding can collapse a tiny bevel at a large coordinate offset.
  // Check facing in the construction metric: after extreme nonuniform scale,
  // local analytic normals need not be acute to coarse local triangle chords.
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), normal = new THREE.Vector3(), average = new THREE.Vector3();
  let quality = true;
  for (let i = 0; i < indices.length; i += 3) {
    a.fromBufferAttribute(p, indices[i]); b.fromBufferAttribute(p, indices[i + 1]); c.fromBufferAttribute(p, indices[i + 2]);
    normal.fromBufferAttribute(n, indices[i]);
    a.fromArray(mul(metric.rows, a.toArray())); b.fromArray(mul(metric.rows, b.toArray())); c.fromArray(mul(metric.rows, c.toArray()));
    normal.fromArray(transposeMul(metric.inverse, normal.toArray()));
    const faceNormal = b.sub(a).cross(c.sub(a));
    if (!(faceNormal.dot(normal) > 0)) return;
    average.set(0, 0, 0);
    for (let k = 0; k < 3; k++) {
      normal.fromBufferAttribute(n, indices[i + k]);
      average.add(normal.fromArray(transposeMul(metric.inverse, normal.toArray())).normalize());
    }
    // Don't silently accept badly faceted acute corners just because they are
    // mathematically nondegenerate. More segments need a separate output budget.
    if (faceNormal.normalize().dot(average.normalize()) <= 0.5) quality = false;
  }
  if (!quality) return 'bevel-quality-limit';
  return { geometry, tag, boundsDelta, displacedVertices, maxDisplacement };
}

/** Replace one verified static twelve-triangle box (including affine boxes).
 * Output is bounded to 96 vertices / 108 triangles, two segments per edge.
 * radius uses geometry-local metres: default 1–3 mm by thickness, capped at 4 mm and one
 * quarter of the thinnest dimension (so very thin parts get sub-mm bevels).
 * worldRadius instead constructs an isotropic WORLD-metre fillet using the
 * complete ancestor metric, capped only at 1/4 of physical face separation.
 * All UV/uvN channels must be affine per face. Unsupported input is a no-op
 * with a reason. Meshes, materials, transforms and source geometries are never
 * mutated except for assigning mesh.geometry; shared geometries are not disposed.
 * Local AABBs (and their transformed world bounding boxes) are retained. Exact
 * vertex-derived world AABBs under arbitrary rotation are not guaranteed unchanged.
 * Output stays inside the source convex volume. Affine boxes whose inward
 * rounding cannot retain the AABB are skipped as affine-bounds-volume-conflict;
 * bounds tolerance is unchanged and no broad faces are pushed outward.
 * geometry.userData.surfaceBevel contains the report tag and stable per-face
 * projection normals/axes for CPU physical UV mapping; no extra GPU attributes.
 * Do not animate scale after a world-radius replacement without starting again
 * from the original geometry. Curves, cloth, compounds and tangents are untouched.
 */
export function bevelMesh(THREE, mesh, { radius: requestedRadius, worldRadius }: BevelOptions = {}): BevelReport {
  const source = mesh?.geometry, before = triangleCount(source);
  const skip = (reason: string): BevelReport => ({ changed: false, trianglesAdded: 0, trianglesBefore: before, trianglesAfter: before, radius: 0, cacheHit: false, reason });
  if (!mesh?.isMesh) return skip('not-mesh');
  if (mesh.isInstancedMesh || mesh.isBatchedMesh) return skip('instanced-mesh');
  if (mesh.isSkinnedMesh) return skip('skinned-mesh');
  if (mesh.morphTargetInfluences?.length) return skip('morph-targets');
  if (source && beveled.has(source)) {
    const tag = beveled.get(source)!;
    return { ...skip('already-beveled'), radius: tag.radius, radiusWorld: tag.radiusWorld, radiusSpace: tag.radiusSpace, shape: tag.shape };
  }
  if (requestedRadius !== undefined && (!Number.isFinite(requestedRadius) || requestedRadius <= 0)) return skip('invalid-radius');
  if (worldRadius !== undefined && (!Number.isFinite(worldRadius) || worldRadius <= 0)) return skip('invalid-world-radius');
  if (worldRadius !== undefined && requestedRadius !== undefined) return skip('ambiguous-radius');
  const reason = preflight(THREE, source);
  if (reason) return skip(reason);
  const stamp = sourceStamp(source);
  let entry = cache.get(source);
  if (!entry || stamp.length !== entry.stamp.length || stamp.some((v, i) => v !== entry.stamp[i])) {
    const box = readBox(source);
    if (typeof box === 'string') return skip(box);
    entry = { stamp, box, radii: new Map() }; cache.set(source, entry);
  }
  const metric = worldRadius === undefined ? LOCAL : worldMetric(THREE, mesh);
  if (!metric) return skip('invalid-world-transform');
  const frame = workingFrame(entry.box, metric);
  if (!frame) return skip('ill-conditioned-box');
  const thickness = frame.thickness;
  const radius = worldRadius === undefined ? Math.min(requestedRadius ?? Math.min(0.003, Math.max(0.001, thickness * 0.06)), 0.004, thickness / 4) : Math.min(worldRadius, thickness / 4);
  const key = `${metric.key}:${radius}`;
  let replacement = entry.radii.get(key);
  const cacheHit = Boolean(replacement);
  if (!replacement) {
    const result = roundedBox(THREE, source, entry.box, frame, metric, radius);
    if (typeof result === 'string') return skip(result);
    if (!result) return skip('precision-limit');
    replacement = result;
    // Bound cache growth when callers use many sizes/scales. Eviction doesn't
    // dispose geometry: another mesh may still be rendering a replacement.
    if (entry.radii.size >= MAX_REPLACEMENTS) entry.radii.delete(entry.radii.keys().next().value!);
    entry.radii.set(key, replacement); beveled.set(replacement.geometry, replacement.tag);
  }
  mesh.geometry = replacement.geometry;
  return { changed: true, trianglesAdded: 108 - before, trianglesBefore: before, trianglesAfter: 108,
    radius, radiusSpace: metric.space, ...(metric.space === 'world' ? { radiusWorld: radius } : {}), shape: entry.box.shape,
    cacheHit, segments: 2, boundsDelta: replacement.boundsDelta,
    displacedVertices: replacement.displacedVertices, maxDisplacement: replacement.maxDisplacement,
    uvChannels: [...entry.box.uvNames] };
}
