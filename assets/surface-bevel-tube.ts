/** Static TubeGeometry end fillets. Independent of the box/compound bevel pass.
 * Only mesh.geometry is assigned, and only after every validation succeeds.
 */
export type TubeBevelOptions = { worldRadius: number };
type V3 = [number, number, number];
export type TubeCapProjection = {
  vertexStart: number; vertexCount: number; indexStart: number; indexCount: number;
  normal: V3; axis: 0 | 1 | 2; sign: number;
};
export type TubeSurfaceBevel = {
  version: 1; shape: 'tube-rims'; radius: number; radiusWorld: number; radiusSpace: 'world';
  worldMetric: number[]; segments: 2; trianglesBefore: number; trianglesAfter: number;
  /** An open source is NOT claimed to contain a volume. The terminal envelopes
   * are the convex hulls of each actual end ring and its adjacent body ring. */
  verifiedInsideCappedEnvelope: true;
  envelope: 'terminal-ring-convex-hulls';
  mapping: {
    kind: 'tube'; physicalAttribute: 'surfaceUv'; grainAlong: 'v';
    circumferenceAlong: 'u'; tubularSegments: number; radialSegments: number;
    bodyVertexCount: number; ringCenterDistances: number[]; ringCircumferences: number[];
    caps: TubeCapProjection[];
  };
  /** Duplicate positions across authored/new circumference and cap UV seams. */
  seams: Array<[number, number]>;
  faces: TubeCapProjection[];
  boundsDelta: number; outwardExpansionMax: number; inwardShrinkMax: number;
};
export type TubeBevelReport = {
  changed: boolean; trianglesAdded: number; trianglesBefore: number; trianglesAfter: number;
  radius: number; cacheHit: boolean; reason?: string; radiusWorld?: number;
  radiusSpace?: 'world'; shape?: 'tube-rims'; segments?: number;
  boundsDelta?: number; outwardExpansionMax?: number; inwardShrinkMax?: number;
  displacedVertices?: number; maxDisplacement?: number; uvChannels?: string[];
  verifiedInsideCappedEnvelope?: true;
};
type Metric = { rows: V3[]; inverse: V3[]; gram: number[]; key: string };
type Ring = { points: V3[]; center: V3; perimeter: number; distances: number[] };
type Tube = { n: number; m: number; uvNames: string[] };
type Replacement = { geometry: any; tag: TubeSurfaceBevel; displacedVertices: number; maxDisplacement: number };
const cache = new WeakMap<object, { stamp: unknown[]; tube: Tube; replacements: Map<string, Replacement> }>();
const beveled = new WeakSet<object>();
const LIMIT = 16, TOL = 1e-6;
const add = (a: number[], b: number[]): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: number[], b: number[]): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (v: number[], s: number): V3 => [v[0] * s, v[1] * s, v[2] * s];
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const length = (v: number[]) => Math.hypot(...v);
const unit = (v: number[]): V3 => scale(v, 1 / length(v));
const lerp = (a: number[], b: number[], t: number): V3 => add(scale(a, 1 - t), scale(b, t));
const mul = (rows: V3[], v: number[]): V3 => rows.map(row => dot(row, v)) as V3;
const transposeMul = (rows: V3[], v: number[]): V3 => [0, 1, 2].map(i => rows.reduce((s, row, j) => s + row[i] * v[j], 0)) as V3;
const read = (a, i: number): V3 => [a.getX(i), a.getY(i), a.getZ(i)];
const triangles = g => (g?.index?.count ?? g?.attributes?.position?.count ?? 0) / 3;
const component = (a, i: number, c: number) => a.getComponent ? a.getComponent(i, c) : c === 0 ? a.getX(i) : c === 1 ? a.getY(i) : a.getZ(i);

function worldMetric(THREE, mesh): Metric | undefined {
  // Private composition includes ancestor shear, manual matrices and fixed world
  // matrices, without dirtying any Object3D/matrix/bounds cache on failure.
  const chain: any[] = [], world = new THREE.Matrix4(), local = new THREE.Matrix4();
  for (let node = mesh; node; node = node.parent) chain.push(node);
  for (const node of chain.reverse()) {
    if (node.matrixWorldAutoUpdate === false) world.copy(node.matrixWorld);
    else world.multiply(node.matrixAutoUpdate ? local.compose(node.position, node.quaternion, node.scale) : node.matrix);
  }
  const e = world.elements;
  if (e.some(v => !Number.isFinite(v)) || e[3] !== 0 || e[7] !== 0 || e[11] !== 0 || e[15] !== 1) return;
  const rows: V3[] = [[e[0], e[4], e[8]], [e[1], e[5], e[9]], [e[2], e[6], e[10]]];
  const columns = [0, 1, 2].map(i => rows.map(row => row[i]) as V3);
  const det = dot(columns[0], cross(columns[1], columns[2]));
  const condition = Math.abs(det) / columns.reduce((s, c) => s * length(c), 1);
  if (!(condition > 1e-5) || !Number.isFinite(det)) return;
  const inverse = [cross(columns[1], columns[2]), cross(columns[2], columns[0]), cross(columns[0], columns[1])].map(v => scale(v, 1 / det));
  if (inverse.flat().some(v => !Number.isFinite(v))) return;
  const gram = [dot(columns[0], columns[0]), dot(columns[0], columns[1]), dot(columns[0], columns[2]), dot(columns[1], columns[1]), dot(columns[1], columns[2]), dot(columns[2], columns[2])];
  return { rows, inverse, gram, key: rows.flat().join(',') };
}

function preflight(THREE, source): Tube | string {
  if (!source?.isBufferGeometry || source.type !== 'TubeGeometry') return 'unsupported-geometry';
  const p = source.parameters, n = p?.tubularSegments, m = p?.radialSegments;
  if (p?.closed === true) return 'authored-closed-tube';
  if (p?.closed !== false || typeof p.path?.getPointAt !== 'function' || typeof p.path?.computeFrenetFrames !== 'function' || !(p.radius > 0) || !Number.isFinite(p.radius) ||
      !Number.isInteger(n) || n < 2 || n > 128 || !Number.isInteger(m) || m < 3 || m > 32) return 'unverified-tube-parameters';
  if (source.isInstancedBufferGeometry) return 'instanced-geometry';
  if (Object.values(source.morphAttributes).some((a: any) => a.length)) return 'morph-targets';
  const position = source.attributes.position, normal = source.attributes.normal;
  if (!position || !normal || position.itemSize !== 3 || normal.itemSize !== 3 || position.count !== (n + 1) * (m + 1) ||
      !source.index?.isBufferAttribute || source.index.isGLBufferAttribute || source.index.itemSize !== 1 || source.index.count !== n * m * 6) return 'unverified-tube-topology';
  if (source.drawRange.start !== 0 || source.drawRange.count < source.index.count) return 'partial-draw-range';
  for (const [name, a] of Object.entries(source.attributes) as [string, any][]) {
    if (!['position', 'normal'].includes(name) && !/^uv\d*$/.test(name)) return 'unsupported-attributes';
    if (a.count !== position.count || a.itemSize !== (name === 'normal' || name === 'position' ? 3 : 2) ||
        (!a.isBufferAttribute && !a.isInterleavedBufferAttribute) || a.isGLBufferAttribute || a.isFloat16BufferAttribute ||
        a.isInstancedBufferAttribute || a.data?.isInstancedInterleavedBuffer) return 'unsupported-attributes';
    if ((a.data?.usage ?? a.usage) !== THREE.StaticDrawUsage) return 'dynamic-geometry';
    if (['position', 'normal'].includes(name) && (a.normalized || !((a.array ?? a.data.array) instanceof Float32Array))) return 'unsupported-attributes';
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) if (!Number.isFinite(component(a, i, c))) return 'non-finite-geometry';
  }
  if (source.index.usage !== THREE.StaticDrawUsage) return 'dynamic-geometry';
  let cursor = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const a = i * (m + 1) + j, b = a + m + 1;
    for (const id of [a, b, a + 1, b, b + 1, a + 1]) if (source.index.getX(cursor++) !== id) return 'unverified-tube-topology';
  }
  const covered = new Uint8Array(n * m * 2);
  for (const g of source.groups) {
    if (!Number.isInteger(g.start) || !Number.isInteger(g.count) || g.start < 0 || g.count <= 0 || g.start % 3 || g.count % 3 ||
        g.start + g.count > source.index.count || !Number.isInteger(g.materialIndex) || g.materialIndex < 0) return 'unsupported-groups';
    for (let i = g.start / 3; i < (g.start + g.count) / 3; i++) if (covered[i]++) return 'overlapping-groups';
  }
  if (source.groups.length && covered.some(v => v !== 1)) return 'incomplete-groups';
  return { n, m, uvNames: Object.keys(source.attributes).filter(name => /^uv\d*$/.test(name)) };
}

function stamp(source): unknown[] {
  const p = source.parameters, values: unknown[] = [p.tubularSegments, p.radialSegments, p.radius, p.closed, source.drawRange.start, source.drawRange.count, source.groups.length];
  for (const g of source.groups) values.push(g.start, g.count, g.materialIndex);
  for (const name of ['index', ...Object.keys(source.attributes).sort()]) {
    const a = name === 'index' ? source.index : source.attributes[name];
    values.push(name, a, a.version ?? a.data?.version, a.normalized, a.count, a.itemSize, a.name, a.gpuType);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) values.push(component(a, i, c));
  }
  // Metadata is copied to the replacement: replacing it must invalidate reuse.
  values.push(JSON.stringify(source.userData), source.name);
  return values;
}

function readRings(source, tube: Tube, metric: Metric): Ring[] | string {
  const rings: Ring[] = [], { n, m } = tube, p = source.attributes.position, normals = source.attributes.normal;
  for (let i = 0; i <= n; i++) {
    const points = Array.from({ length: m }, (_, j) => mul(metric.rows, read(p, i * (m + 1) + j)));
    const center = scale(points.reduce(add, [0, 0, 0]), 1 / m);
    const a = scale(points.reduce((v, point, j) => add(v, scale(sub(point, center), Math.cos(j * 2 * Math.PI / m))), [0, 0, 0]), 2 / m);
    const b = scale(points.reduce((v, point, j) => add(v, scale(sub(point, center), Math.sin(j * 2 * Math.PI / m))), [0, 0, 0]), 2 / m);
    if (length(cross(a, b)) < 1e-12 || Math.min(length(a), length(b)) < 1e-7) return 'degenerate-tube-ring';
    const tolerance = Math.max(2e-7, Math.max(length(a), length(b)) * 2e-5);
    if (points.some((point, j) => length(sub(point, add(center, add(scale(a, Math.cos(j * 2 * Math.PI / m)), scale(b, Math.sin(j * 2 * Math.PI / m)))))) > tolerance)) return 'unverified-tube-ring';
    if (length(sub(points[0], mul(metric.rows, read(p, i * (m + 1) + m)))) > TOL ||
        length(sub(read(normals, i * (m + 1)), read(normals, i * (m + 1) + m))) > 2e-5) return 'open-circumference-seam';
    const distances = [0];
    for (let j = 0; j < m; j++) distances.push(distances[j] + length(sub(points[(j + 1) % m], points[j])));
    rings.push({ center, points, distances, perimeter: distances[m] });
  }
  for (let i = 0; i < normals.count; i++) if (Math.abs(length(read(normals, i)) - 1) > 2e-4) return 'unverified-tube-normals';
  // Frenet-frame twist can rotate the coincident end cross-sections; matching
  // vertex IDs is not a reliable test for a geometrically closed path.
  if (length(sub(rings[0].center, rings[n].center)) < TOL) return 'closed-tube-path';
  for (let i = 1; i <= n; i++) if (length(sub(rings[i].center, rings[i - 1].center)) < 1e-7) return 'degenerate-tube-band';
  // A label/parameters are not sufficient evidence; verify the authored winding.
  for (let i = 0; i < source.index.count; i += 3) {
    const ids = [0, 1, 2].map(j => source.index.getX(i + j)), points = ids.map(id => read(p, id));
    const face = cross(sub(points[1], points[0]), sub(points[2], points[0]));
    const average = ids.reduce((v, id) => add(v, read(normals, id)), [0, 0, 0]);
    if (!(dot(face, average) > 0)) return 'inverted-or-degenerate-tube';
  }
  return rings;
}

type End = { ring: Ring; inner: Ring; row: number; innerRow: number; capNormal: V3; inward: V3[]; generators: V3[]; angles: number[]; radiusLimit: number };
function endFrame(rings: Ring[], row: number, innerRow: number): End | string {
  const ring = rings[row], inner = rings[innerRow], m = ring.points.length;
  let capNormal = unit(cross(sub(ring.points[1], ring.points[0]), sub(ring.points[2], ring.points[0])));
  if (dot(capNormal, sub(inner.center, ring.center)) > 0) capNormal = scale(capNormal, -1);
  const edgeNormals = ring.points.map((p, j) => {
    let normal = unit(cross(capNormal, sub(ring.points[(j + 1) % m], p)));
    if (dot(normal, sub(ring.center, p)) < 0) normal = scale(normal, -1);
    return normal;
  });
  if (ring.points.some(p => Math.abs(dot(capNormal, sub(p, ring.center))) > TOL)) return 'non-planar-tube-end';
  const generators: V3[] = [], inward: V3[] = [], angles: number[] = [];
  let radiusLimit = Infinity;
  for (let j = 0; j < m; j++) {
    const p = ring.points[j], generator = sub(inner.points[j], p), direction = unit(generator);
    const radialIn = unit(add(edgeNormals[(j + m - 1) % m], edgeNormals[j]));
    const angle = Math.acos(Math.max(-1, Math.min(1, dot(direction, radialIn))));
    if (!(angle > 0.35 && angle < Math.PI - 0.35) || dot(capNormal, direction) >= -0.1) return 'unsafe-tube-end-angle';
    // Tangency distance is r*cot(angle/2). Keep it in the terminal quarter
    // band and well inside the cap polygon, even on oblique/elliptical ends.
    const tangentFactor = Math.tan(angle / 2);
    radiusLimit = Math.min(radiusLimit, length(generator) * 0.25 * tangentFactor);
    for (let k = 0; k < m; k++) {
      const distance = dot(edgeNormals[k], sub(p, ring.points[k]));
      if (distance < -TOL) return 'non-convex-tube-end';
      const rate = dot(edgeNormals[k], radialIn);
      if (rate < -1e-8) radiusLimit = Math.min(radiusLimit, Math.max(0, distance) / -rate * 0.25 * tangentFactor);
      const inradius = dot(edgeNormals[k], sub(ring.center, ring.points[k]));
      radiusLimit = Math.min(radiusLimit, inradius * 0.25);
    }
    generators.push(direction); inward.push(radialIn); angles.push(angle);
  }
  return { ring, inner, row, innerRow, capNormal, generators, inward, angles, radiusLimit };
}

/** Supporting planes of the actual finite end-band hull. No regenerated path,
 * assumed circular radius or invented source-volume containment is used. */
function hullPlanes(points: V3[]): Array<{ normal: V3; offset: number }> {
  const planes: Array<{ normal: V3; offset: number }> = [];
  for (let a = 0; a < points.length - 2; a++) for (let b = a + 1; b < points.length - 1; b++) for (let c = b + 1; c < points.length; c++) {
    let normal = cross(sub(points[b], points[a]), sub(points[c], points[a]));
    if (length(normal) < 1e-12) continue;
    normal = unit(normal);
    let offset = dot(normal, points[a]);
    const distances = points.map(p => dot(normal, p) - offset);
    if (distances.some(d => d > 1e-8)) {
      if (distances.some(d => d < -1e-8)) continue;
      normal = scale(normal, -1); offset = -offset;
    }
    if (!planes.some(p => dot(p.normal, normal) > 1 - 1e-10 && Math.abs(p.offset - offset) < 1e-8)) planes.push({ normal, offset });
  }
  return planes;
}

function makeReplacement(THREE, source, tube: Tube, metric: Metric, rings: Ring[], ends: End[], radius: number): Replacement | string {
  const { n, m, uvNames } = tube, stride = m + 1, bodyCount = source.attributes.position.count;
  const p: V3[] = Array.from({ length: bodyCount }, (_, i) => read(source.attributes.position, i));
  const normals: V3[] = Array.from({ length: bodyCount }, (_, i) => read(source.attributes.normal, i));
  const uvs: Record<string, number[][]> = Object.fromEntries(uvNames.map(name => [name, Array.from({ length: bodyCount }, (_, i) => [source.attributes[name].getX(i), source.attributes[name].getY(i)])]));
  const centers = [0];
  for (let i = 1; i <= n; i++) centers.push(centers[i - 1] + length(sub(rings[i].center, rings[i - 1].center)));
  const physical: number[][] = rings.flatMap((ring, i) => Array.from({ length: stride }, (_, j) => [ring.distances[j], centers[i]]));
  const capUVBounds = Object.fromEntries(uvNames.map(name => {
    const values = uvs[name], lo = [0, 1].map(c => Math.min(...values.map(uv => uv[c]))), hi = [0, 1].map(c => Math.max(...values.map(uv => uv[c])));
    return [name, { lo, hi }];
  }));
  const indices: number[] = Array.from(source.index.array), groups = source.groups.map(g => ({ ...g }));
  const seams: Array<[number, number]> = Array.from({ length: n + 1 }, (_, i) => [i * stride, i * stride + m]);
  const faces: TubeCapProjection[] = [];
  let displacedVertices = 0, maxDisplacement = 0, envelopeExpansion = 0;
  const append = (point: V3, normal: V3, channels: Record<string, number[]>, uv: number[]) => {
    const id = p.length; p.push(mul(metric.inverse, point)); normals.push(unit(transposeMul(metric.rows, normal)));
    for (const name of uvNames) uvs[name].push(channels[name]);
    physical.push(uv); return id;
  };
  const emit = (a: number, b: number, c: number, materialIndex: number | undefined) => {
    const face = cross(sub(p[b], p[a]), sub(p[c], p[a])), average = add(add(normals[a], normals[b]), normals[c]);
    if (dot(face, average) < 0) [b, c] = [c, b];
    const start = indices.length; indices.push(a, b, c);
    if (materialIndex !== undefined) {
      const last = groups[groups.length - 1];
      // Keep every original group record intact, even at the append boundary.
      if (last && last.start >= source.index.count && last.materialIndex === materialIndex && last.start + last.count === start) last.count += 3;
      else groups.push({ start, count: 3, materialIndex });
    }
  };
  for (const end of ends) {
    const arcs = end.ring.points.map((point, j) => {
      const g = end.generators[j], r = end.inward[j], alpha = end.angles[j];
      const distance = radius / Math.tan(alpha / 2), center = add(point, scale(add(g, r), radius / Math.sin(alpha)));
      const a = add(point, scale(g, distance)), b = add(point, scale(r, distance));
      const start = unit(sub(a, center)), finish = unit(sub(b, center)), angle = Math.PI - alpha;
      const tangent = scale(sub(finish, scale(start, Math.cos(angle))), 1 / Math.sin(angle));
      return { a, b, center, start, tangent, angle, distance,
        fraction: distance / length(sub(end.inner.points[j], point)) };
    });
    const layers = [0, 0.5, 1].map(t => arcs.map(arc => t === 0 ? arc.a : t === 1 ? arc.b : add(arc.center, scale(add(scale(arc.start, Math.cos(arc.angle * t)), scale(arc.tangent, Math.sin(arc.angle * t))), radius))));
    const layerIds: number[][] = [];
    const hull = hullPlanes([...end.ring.points, ...end.inner.points]);
    if (hull.length < 4) return 'degenerate-terminal-envelope';
    for (let layer = 0; layer < 3; layer++) {
      const ids: number[] = [], distances = [0];
      for (let j = 0; j < m; j++) distances.push(distances[j] + length(sub(layers[layer][(j + 1) % m], layers[layer][j])));
      for (let j = 0; j <= m; j++) {
        const k = j % m, point = layers[layer][k], arc = arcs[k], t = layer / 2;
        const around = sub(layers[layer][(k + 1) % m], layers[layer][(k + m - 1) % m]);
        const direction = add(scale(arc.start, -Math.sin(arc.angle * t)), scale(arc.tangent, Math.cos(arc.angle * t)));
        const outward = add(scale(arc.start, Math.cos(arc.angle * t)), scale(arc.tangent, Math.sin(arc.angle * t)));
        let normal = unit(cross(around, direction));
        if (dot(normal, outward) < 0) normal = scale(normal, -1);
        if (layer === 2) normal = end.capNormal;
        const channels = Object.fromEntries(uvNames.map(name => {
          const attribute = source.attributes[name];
          const old = [attribute.getX(end.row * stride + j), attribute.getY(end.row * stride + j)];
          const inner = [attribute.getX(end.innerRow * stride + j), attribute.getY(end.innerRow * stride + j)];
          return [name, old.map((v, c) => v + (inner[c] - v) * arc.fraction * (1 - t))];
        }));
        const v = centers[end.row] + (end.row === 0 ? 1 : -1) * (arc.fraction * Math.abs(centers[end.innerRow] - centers[end.row]) - radius * arc.angle * t);
        let id: number;
        if (layer === 0) {
          id = end.row * stride + j;
          maxDisplacement = Math.max(maxDisplacement, length(sub(point, mul(metric.rows, p[id])))); displacedVertices++;
          p[id] = mul(metric.inverse, point); normals[id] = unit(transposeMul(metric.rows, normal)); physical[id] = [distances[j], v];
          for (const name of uvNames) uvs[name][id] = channels[name];
        } else id = append(point, normal, channels, [distances[j], v]);
        ids.push(id);
        for (const plane of hull) envelopeExpansion = Math.max(envelopeExpansion, dot(plane.normal, point) - plane.offset);
      }
      layerIds.push(ids);
      if (layer) seams.push([ids[0], ids[m]]);
    }
    const materialFor = j => {
      if (!source.groups.length) return undefined;
      const offset = (end.row === 0 ? 0 : (n - 1) * m * 6) + j * 6;
      const a = source.groups.find(g => offset >= g.start && offset < g.start + g.count);
      const b = source.groups.find(g => offset + 3 >= g.start && offset + 3 < g.start + g.count);
      return a.materialIndex === b.materialIndex ? a.materialIndex : -1;
    };
    for (let layer = 0; layer < 2; layer++) for (let j = 0; j < m; j++) {
      const material = materialFor(j);
      if (material === -1) return 'split-tube-side-groups';
      const a = layerIds[layer][j], b = layerIds[layer][j + 1], c = layerIds[layer + 1][j], d = layerIds[layer + 1][j + 1];
      emit(a, c, b, material); emit(c, d, b, material);
    }
    // A separate planar UV island shares positions/normals at the cap seam.
    // Every authored UV channel receives the same cap layout convention, while
    // its original side values (including rotations/tiling/mirroring) survive.
    const capPoints = layers[2], center = scale(capPoints.reduce(add, [0, 0, 0]), 1 / m);
    const u = unit(sub(capPoints[0], center)), v = unit(cross(end.capNormal, u));
    const capRadius = Math.max(...capPoints.map(point => length(sub(point, center))));
    const capStart = p.length, indexStart = indices.length;
    const capChannels = point => Object.fromEntries(uvNames.map(name => {
      const { lo, hi } = capUVBounds[name];
      const xy = [dot(sub(point, center), u), dot(sub(point, center), v)];
      return [name, xy.map((value, c) => (lo[c] + hi[c]) / 2 + value / (2 * capRadius) * (hi[c] - lo[c]))];
    }));
    for (let j = 0; j < m; j++) {
      const point = capPoints[j], id = append(point, end.capNormal, capChannels(point), [dot(sub(point, center), u), dot(sub(point, center), v)]);
      seams.push([layerIds[2][j], id]);
    }
    const centerId = append(center, end.capNormal, capChannels(center), [0, 0]);
    for (let j = 0; j < m; j++) emit(centerId, capStart + j, capStart + (j + 1) % m, materialFor(j));
    const normal = unit(transposeMul(metric.rows, end.capNormal));
    const axis = [0, 1, 2].reduce((a, b) => Math.abs(normal[b]) > Math.abs(normal[a]) ? b : a) as 0 | 1 | 2;
    faces.push({ vertexStart: capStart, vertexCount: m + 1, indexStart, indexCount: m * 3, normal, axis, sign: Math.sign(normal[axis]) });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.name = source.name;
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals.flat(), 3));
  for (const name of uvNames) {
    const a = source.attributes[name], ArrayType = (a.array ?? a.data.array).constructor;
    const attribute = new THREE.BufferAttribute(new ArrayType(p.length * 2), 2, a.normalized);
    attribute.name = a.name; if (a.gpuType !== undefined) attribute.gpuType = a.gpuType;
    for (let i = 0; i < p.length; i++) attribute.setXY(i, ...uvs[name][i]);
    geometry.setAttribute(name, attribute);
  }
  geometry.setAttribute('surfaceUv', new THREE.Float32BufferAttribute(physical.flat(), 2));
  geometry.setIndex(indices); geometry.groups = groups;
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  if (Object.values(geometry.attributes).some((a: any) => !a.array.every(Number.isFinite)) || !Number.isFinite(geometry.boundingSphere.radius)) return 'precision-limit';
  const out = geometry.attributes.position, normal = geometry.attributes.normal;
  // Include Float32 transfer in the envelope check, not just analytic points.
  for (const end of ends) {
    const hull = hullPlanes([...end.ring.points, ...end.inner.points]);
    const ids = [...Array.from({ length: stride }, (_, j) => end.row * stride + j)];
    // Appended vertices for an end are contiguous, including its cap island.
    const start = bodyCount + (end.row === 0 ? 0 : 3 * m + 3);
    for (let id = start; id < start + 3 * m + 3; id++) ids.push(id);
    for (const id of ids) for (const plane of hull) envelopeExpansion = Math.max(envelopeExpansion, dot(plane.normal, mul(metric.rows, read(out, id))) - plane.offset);
  }
  if (envelopeExpansion > TOL) return 'capped-envelope-limit';
  const box = points => {
    const min: V3 = [Infinity, Infinity, Infinity], max: V3 = [-Infinity, -Infinity, -Infinity];
    for (const point of points) for (let c = 0; c < 3; c++) { min[c] = Math.min(min[c], point[c]); max[c] = Math.max(max[c], point[c]); }
    return { min, max };
  };
  const before = box(rings.flatMap(r => r.points)), after = box(Array.from({ length: out.count }, (_, i) => mul(metric.rows, read(out, i))));
  const outwardExpansionMax = Math.max(0, envelopeExpansion, ...before.min.map((v, c) => v - after.min[c]), ...before.max.map((v, c) => after.max[c] - v));
  const inwardShrinkMax = Math.max(0, ...before.min.map((v, c) => after.min[c] - v), ...before.max.map((v, c) => v - after.max[c]));
  if (outwardExpansionMax > TOL || inwardShrinkMax > radius + TOL) return 'tube-bounds-limit';
  for (let i = 0; i < indices.length; i += 3) {
    const ids = indices.slice(i, i + 3), points = ids.map(id => read(out, id));
    const face = cross(sub(points[1], points[0]), sub(points[2], points[0]));
    const average = ids.reduce((sum, id) => add(sum, read(normal, id)), [0, 0, 0]);
    if (!(dot(face, average) > 0) || length(face) < 1e-16) return 'precision-or-winding-limit';
  }
  const tag: TubeSurfaceBevel = {
    version: 1, shape: 'tube-rims', radius, radiusWorld: radius, radiusSpace: 'world', worldMetric: metric.gram,
    segments: 2, trianglesBefore: triangles(source), trianglesAfter: indices.length / 3,
    verifiedInsideCappedEnvelope: true, envelope: 'terminal-ring-convex-hulls',
    mapping: { kind: 'tube', physicalAttribute: 'surfaceUv', grainAlong: 'v', circumferenceAlong: 'u', tubularSegments: n, radialSegments: m,
      bodyVertexCount: bodyCount, ringCenterDistances: centers, ringCircumferences: rings.map(r => r.perimeter), caps: faces },
    faces, seams, boundsDelta: Math.max(outwardExpansionMax, inwardShrinkMax), outwardExpansionMax, inwardShrinkMax,
  };
  geometry.userData = { ...source.userData, surfaceBevel: tag };
  return { geometry, tag, displacedVertices, maxDisplacement };
}

/** Close and round the two ends of a verified static, open TubeGeometry.
 * Original indices/body rings, normals and every UV/uvN channel are retained;
 * only the terminal ring of each short end band moves to the side tangency.
 * Two circular arc segments meet a flat cap. Oblique ends use the angle between
 * the actual side ruling and cap plane (a quarter-circle on orthogonal ends).
 * Radius is measured in world metres through the complete ancestor transform.
 * Unsafe/degenerate inputs are explicit no-ops. Complete closed paths are left
 * alone. Added triangles = 10*radialSegments; vertices = 6*radialSegments+6.
 * Mapping metadata + surfaceUv run grain along the actual tube, not its AABB.
 * Start again from the source if scale is animated after this static operation.
 */
export function bevelTube(THREE, mesh, { worldRadius }: TubeBevelOptions = {} as TubeBevelOptions): TubeBevelReport {
  const source = mesh?.geometry, before = triangles(source);
  const skip = (reason: string): TubeBevelReport => ({ changed: false, trianglesAdded: 0, trianglesBefore: before, trianglesAfter: before, radius: 0, cacheHit: false, reason });
  if (!mesh?.isMesh) return skip('not-mesh');
  if (mesh.isInstancedMesh || mesh.isBatchedMesh) return skip('instanced-mesh');
  if (mesh.isSkinnedMesh) return skip('skinned-mesh');
  if (mesh.morphTargetInfluences?.length) return skip('morph-targets');
  if (beveled.has(source) || source?.userData?.surfaceBevel) return skip('already-beveled');
  if (!Number.isFinite(worldRadius) || worldRadius <= 0) return skip('invalid-world-radius');
  const checked = preflight(THREE, source);
  if (typeof checked === 'string') return skip(checked);
  const metric = worldMetric(THREE, mesh);
  if (!metric) return skip('invalid-world-transform');
  let sourceStamp: unknown[];
  try { sourceStamp = stamp(source); } catch { return skip('unsupported-user-data'); }
  let entry = cache.get(source);
  if (!entry || sourceStamp.length !== entry.stamp.length || sourceStamp.some((v, i) => v !== entry.stamp[i])) {
    entry = { stamp: sourceStamp, tube: checked, replacements: new Map() }; cache.set(source, entry);
  }
  const key = `${metric.key}:${worldRadius}`;
  let replacement = entry.replacements.get(key);
  const cacheHit = Boolean(replacement);
  if (!replacement) {
    const rings = readRings(source, checked, metric);
    if (typeof rings === 'string') return skip(rings);
    const ends = [endFrame(rings, 0, 1), endFrame(rings, checked.n, checked.n - 1)];
    const failure = ends.find(end => typeof end === 'string');
    if (failure) return skip(failure as string);
    const radius = Math.min(worldRadius, ...(ends as End[]).map(end => end.radiusLimit));
    if (!Number.isFinite(radius) || radius < 1e-7) return skip('precision-limit');
    const result = makeReplacement(THREE, source, checked, metric, rings, ends as End[], radius);
    if (typeof result === 'string') return skip(result);
    replacement = result;
    if (entry.replacements.size >= LIMIT) entry.replacements.delete(entry.replacements.keys().next().value!);
    entry.replacements.set(key, replacement); beveled.add(replacement.geometry);
  }
  mesh.geometry = replacement.geometry;
  const tag = replacement.tag;
  return { changed: true, trianglesAdded: tag.trianglesAfter - before, trianglesBefore: before, trianglesAfter: tag.trianglesAfter,
    radius: tag.radius, radiusWorld: tag.radiusWorld, radiusSpace: 'world', shape: 'tube-rims', segments: 2, cacheHit,
    boundsDelta: tag.boundsDelta, outwardExpansionMax: tag.outwardExpansionMax, inwardShrinkMax: tag.inwardShrinkMax,
    displacedVertices: replacement.displacedVertices, maxDisplacement: replacement.maxDisplacement,
    uvChannels: checked.uvNames, verifiedInsideCappedEnvelope: true };
}

export type StrutIndexRange = { indexStart: number; indexCount: number };
export type StrutChainResult = {
  changed: boolean; geometry?: any; reason?: string; cacheHit: boolean;
  /** Exact caller descriptor identities, sorted by original indexStart. */
  consumed: any[];
  /** Index ENTRIES in the original geometry, not triangle or vertex numbers.
   * Consume terminal capped struts too: their internal caps must disappear. */
  consumedIndexRanges: StrutIndexRange[];
  chains: number; trianglesBefore: number; trianglesAfter: number; trianglesAdded: number;
  radiusWorld?: number; boundsDelta?: number; outwardExpansionMax?: number;
  boundsDeltaWorld?: number; inwardShrinkMax?: number;
  report?: { changed: true; shape: 'strut-chain'; segments: 2; radiusWorld: number; radiusWorldMin: number;
    trianglesBefore: number; trianglesAfter: number; trianglesAdded: number; chains: number;
    boundsDelta: number; boundsDeltaWorld: number; outwardExpansionMax: number; inwardShrinkMax: number;
    verifiedInsideChainBounds: true };
};
const chainCache = new WeakMap<object, { stamp: string; variants: Map<string, StrutChainResult> }>();

/** Replace complete connected strut chains as ONE sweep per chain. Descriptors
 * must include the capped terminal struts, not just the open internal segments.
 * Eight radial sides and exactly the original piecewise-linear centre path:
 * no spline overshoot, interior caps, separate end beads or visible joint cuts.
 * Cross sections are circular, conservatively inscribed in the source polygons.
 * meshMatrix is the full mesh-to-world matrix. Circular local source rings are
 * required; arbitrary affine mesh transforms, including reflections, are safe.
 * Returns a detached part + consumed ranges; never assigns or mutates a source.
 */
export function bevelStrutChain(THREE, geometry, descriptors: any[], meshMatrix, { worldRadius }: TubeBevelOptions): StrutChainResult {
  const skip = (reason: string): StrutChainResult => ({ changed: false, reason, cacheHit: false, consumed: [], consumedIndexRanges: [], chains: 0, trianglesBefore: 0, trianglesAfter: 0, trianglesAdded: 0 });
  if (!geometry?.isBufferGeometry || !geometry.index?.isBufferAttribute || !geometry.attributes.position ||
      !Array.isArray(descriptors) || descriptors.length < 2 || descriptors.length > 64) return skip('unverified-strut-chain');
  if (!Number.isFinite(worldRadius) || worldRadius <= 0) return skip('invalid-world-radius');
  if (geometry.isInstancedBufferGeometry || Object.values(geometry.morphAttributes).some((a: any) => a.length)) return skip('unsupported-chain-geometry');
  if (geometry.attributes.position.count > 100000 || geometry.index.usage !== THREE.StaticDrawUsage) return skip('chain-size-or-usage-limit');
  if (geometry.drawRange.start !== 0 || geometry.drawRange.count < geometry.index.count) return skip('partial-draw-range');
  const matrix = meshMatrix ?? new THREE.Matrix4();
  const metric = worldMetric(THREE, { matrixAutoUpdate: false, matrix });
  if (!metric) return skip('invalid-world-transform');
  const attributes = Object.entries(geometry.attributes) as [string, any][];
  const position = geometry.attributes.position;
  for (const [name, a] of attributes) {
    if (!['position', 'normal', 'color'].includes(name) && !/^uv\d*$/.test(name)) return skip('unsupported-attributes');
    if (a.count !== position.count || a.itemSize !== (/^uv/.test(name) ? 2 : 3) ||
        (!a.isBufferAttribute && !a.isInterleavedBufferAttribute) || a.isInstancedBufferAttribute || a.isGLBufferAttribute || a.isFloat16BufferAttribute ||
        (a.usage ?? a.data?.usage) !== THREE.StaticDrawUsage) return skip('unsupported-attributes');
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) if (!Number.isFinite(component(a, i, c))) return skip('non-finite-geometry');
  }
  let sourceStamp: string;
  try { sourceStamp = JSON.stringify([descriptors, geometry.groups, attributes.map(([name, a]) => [name, a.normalized, a.itemSize, Array.from({ length: a.count * a.itemSize }, (_, k) => component(a, Math.floor(k / a.itemSize), k % a.itemSize))]), Array.from(geometry.index.array)]); }
  catch { return skip('unsupported-chain-metadata'); }
  let cached = chainCache.get(geometry);
  if (!cached || cached.stamp !== sourceStamp) { cached = { stamp: sourceStamp, variants: new Map() }; chainCache.set(geometry, cached); }
  const key = `${metric.key}:${worldRadius}`, hit = cached.variants.get(key);
  if (hit) return { ...hit, cacheHit: true, consumed: [...descriptors].sort((a, b) => a.indexStart - b.indexStart), consumedIndexRanges: hit.consumedIndexRanges.map(r => ({ ...r })) };
  type Node = { center: V3; rings: number[][]; links: number[] };
  const nodes: Node[] = [], edges: Array<{ descriptor: any; a: number; b: number }> = [], consumed: StrutIndexRange[] = [];
  const touched = new Set<number>();
  for (const d of descriptors) {
    if (d?.version !== 1 || d.kind !== 'strut' || d.source !== 'strut' || !Array.isArray(d.rings) || d.rings.length !== 2 ||
        !Number.isInteger(d.indexStart) || !Number.isInteger(d.indexCount) || d.indexStart < 0 || d.indexStart % 3 || d.indexCount <= 0 || d.indexCount % 3 || d.indexStart + d.indexCount > geometry.index.count) return skip('unverified-strut-descriptor');
    const used = new Set<number>();
    for (let k = d.indexStart; k < d.indexStart + d.indexCount; k++) {
      if (touched.has(k)) return skip('overlapping-chain-ranges'); touched.add(k);
      const id = geometry.index.getX(k); if (!Number.isInteger(id) || id < 0 || id >= position.count) return skip('unverified-strut-descriptor'); used.add(id);
    }
    const endpoints: number[] = [];
    for (const ring of d.rings) {
      if (!Array.isArray(ring) || ring.length < 3 || ring.length > 16 || new Set(ring).size !== ring.length || ring.some(id => !Number.isInteger(id) || !used.has(id) || id < 0 || id >= position.count)) return skip('unverified-strut-ring');
      const center = scale(ring.map(id => read(position, id)).reduce(add, [0, 0, 0]), 1 / ring.length);
      let node = nodes.findIndex(n => length(sub(n.center, center)) < 1e-6);
      if (node < 0) { node = nodes.length; nodes.push({ center, rings: [], links: [] }); }
      nodes[node].rings.push(ring.slice()); nodes[node].links.push(edges.length); endpoints.push(node);
    }
    if (endpoints[0] === endpoints[1]) return skip('degenerate-chain-segment');
    edges.push({ descriptor: d, a: endpoints[0], b: endpoints[1] }); consumed.push({ indexStart: d.indexStart, indexCount: d.indexCount });
  }
  if (nodes.some(n => n.links.length > 2)) return skip('branched-strut-chain');
  const paths: number[][] = [], visited = new Set<number>();
  for (let start = 0; start < nodes.length; start++) {
    if (nodes[start].links.length !== 1 || visited.has(nodes[start].links[0])) continue;
    const path = [start]; let at = start;
    while (true) {
      const edgeId = nodes[at].links.find(id => !visited.has(id)); if (edgeId === undefined) break;
      visited.add(edgeId); const edge = edges[edgeId]; at = edge.a === at ? edge.b : edge.a; path.push(at);
    }
    if (path.length < 3 || path.length > 33) return skip('chain-size-limit');
    if (!edges[nodes[path[0]].links[0]].descriptor.capped || !edges[nodes[path[path.length - 1]].links[0]].descriptor.capped) return skip('chain-requires-terminal-struts');
    paths.push(path);
  }
  if (visited.size !== edges.length || !paths.length || paths.length > 8) return skip('closed-or-unverified-chain');
  const uvNames = attributes.filter(([name]) => /^uv\d*$/.test(name)).map(([name]) => name);
  const boxes = points => {
    const min: V3 = [Infinity, Infinity, Infinity], max: V3 = [-Infinity, -Infinity, -Infinity];
    for (const p of points) for (let c = 0; c < 3; c++) { min[c] = Math.min(min[c], p[c]); max[c] = Math.max(max[c], p[c]); }
    return { min, max };
  };
  const parts: any[] = [], chainInfo: any[] = [];
  for (const path of paths) {
    const pathEdges = new Set(path.flatMap(id => nodes[id].links));
    const sourceIds = new Set<number>();
    for (const edge of pathEdges) { const d = edges[edge].descriptor; for (let k = d.indexStart; k < d.indexStart + d.indexCount; k++) sourceIds.add(geometry.index.getX(k)); }
    const sourcePoints = [...sourceIds].map(id => read(position, id)), localBounds = boxes(sourcePoints), worldBounds = boxes(sourcePoints.map(p => mul(metric.rows, p)));
    let previousU: V3 | undefined;
    const frames = path.map((id, i) => {
      const node = nodes[id], center = node.center;
      const tangent = unit(sub(nodes[path[Math.min(path.length - 1, i + 1)]].center, nodes[path[Math.max(0, i - 1)]].center));
      const sourceRing = node.rings[0], first = previousU ?? sub(read(position, sourceRing[0]), center);
      const u = unit(sub(first, scale(tangent, dot(first, tangent)))), v = unit(cross(u, tangent));
      previousU = u;
      let radius = Infinity;
      for (const ring of node.rings) {
        const points = ring.map(id => sub(read(position, id), center)), radii = points.map(length), mean = radii.reduce((a, b) => a + b, 0) / radii.length;
        if (radii.some(r => Math.abs(r - mean) > mean * 1e-4 + 1e-7)) return undefined;
        const normal = unit(cross(points[0], points[1]));
        if (points.some(p => Math.abs(dot(normal, p)) > 1e-6)) return undefined;
        if (points.some((p, j) => dot(cross(p, points[(j + 1) % points.length]), normal) <= 0)) return undefined;
        for (let j = 0; j < points.length; j++) radius = Math.min(radius, length(cross(points[j], points[(j + 1) % points.length])) / length(sub(points[(j + 1) % points.length], points[j])));
      }
      radius *= 1 - 1e-6;
      for (let j = 0; j < 8; j++) {
        const direction = add(scale(u, Math.cos(j * Math.PI / 4)), scale(v, Math.sin(j * Math.PI / 4)));
        for (const [bounds, c, d] of [[localBounds, center, direction], [worldBounds, mul(metric.rows, center), mul(metric.rows, direction)]] as any[]) for (let axis = 0; axis < 3; axis++) {
          if (Math.abs(d[axis]) > 1e-12) radius = Math.min(radius, (d[axis] > 0 ? bounds.max[axis] - c[axis] : bounds.min[axis] - c[axis]) / d[axis]);
        }
      }
      return { center, tangent, u, v, radius, sourceRings: node.rings };
    });
    if (frames.some(f => !f || !Number.isFinite(f.radius) || f.radius < 1e-6 || f.u.some(v => !Number.isFinite(v)))) return skip('non-circular-or-unsafe-chain');
    const f = frames as NonNullable<typeof frames[number]>[];
    // At most 30 degrees per joint: this helper joins gentle runners, not
    // arbitrary elbows, sharp corners, closed loops or branching hardware.
    for (let i = 1; i < f.length; i++) if (dot(f[i - 1].tangent, f[i].tangent) < Math.cos(Math.PI / 6)) return skip('chain-turn-limit');
    const sample = (name: string, node: number, point: V3): number[] => {
      const a = geometry.attributes[name], frame = f[node];
      const fields = frame.sourceRings.map(ring => {
        const points = ring.map(id => sub(read(position, id), frame.center)), normal = unit(cross(points[0], points[1]));
        const u = unit(points[0]), v = unit(cross(normal, u)), q = sub(point, frame.center);
        const x = dot(q, u), y = dot(q, v), angle = (Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2);
        const phase = angle / (Math.PI * 2) * ring.length, k = Math.min(ring.length - 1, Math.floor(phase));
        const b = points[k], c = points[(k + 1) % ring.length], bx = dot(b, u), by = dot(b, v), cx = dot(c, u), cy = dot(c, v), det = bx * cy - by * cx;
        const w0 = (x * cy - y * cx) / det, w1 = (bx * y - by * x) / det;
        return Array.from({ length: a.itemSize }, (_, axis) => {
          const mean = ring.reduce((sum, id) => sum + component(a, id, axis), 0) / ring.length;
          return mean * (1 - w0 - w1) + component(a, ring[k], axis) * w0 + component(a, ring[(k + 1) % ring.length], axis) * w1;
        });
      });
      return fields[0].map((_, c) => fields.reduce((s, field) => s + field[c], 0) / fields.length);
    };
    const temp = new THREE.BufferGeometry(), p: number[] = [], normals: number[] = [], uv = Object.fromEntries(uvNames.map(name => [name, [] as number[]])), index: number[] = [];
    f.forEach((frame, i) => {
      for (let j = 0; j <= 8; j++) {
        const angle = (j % 8) * Math.PI / 4, normal = add(scale(frame.u, Math.cos(angle)), scale(frame.v, Math.sin(angle))), point = add(frame.center, scale(normal, frame.radius));
        p.push(...point); normals.push(...normal); for (const name of uvNames) uv[name].push(...sample(name, i, point));
      }
      if (i) for (let j = 0; j < 8; j++) { const a = (i - 1) * 9 + j, b = a + 9; index.push(a, b, a + 1, b, b + 1, a + 1); }
    });
    temp.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); temp.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    for (const name of uvNames) temp.setAttribute(name, new THREE.Float32BufferAttribute(uv[name], 2)); temp.setIndex(index);
    const tube: Tube = { n: f.length - 1, m: 8, uvNames }, rings = readRings(temp, tube, metric);
    if (typeof rings === 'string') return skip(rings);
    const ends = [endFrame(rings, 0, 1), endFrame(rings, tube.n, tube.n - 1)];
    if (ends.some(e => typeof e === 'string')) return skip('unsafe-chain-end');
    const radius = Math.min(worldRadius, ...(ends as End[]).map(e => e.radiusLimit));
    const replacement = makeReplacement(THREE, temp, tube, metric, rings, ends as End[], radius);
    if (typeof replacement === 'string') return skip(replacement);
    const out = replacement.geometry, outP = out.attributes.position;
    if (geometry.attributes.color) {
      const values: number[] = [];
      for (let id = 0; id < outP.count; id++) {
        const point = read(outP, id); let best = Infinity, segment = 0, fraction = 0;
        for (let i = 0; i < f.length - 1; i++) { const edge = sub(f[i + 1].center, f[i].center), t = Math.max(0, Math.min(1, dot(sub(point, f[i].center), edge) / dot(edge, edge))), distance = length(sub(point, lerp(f[i].center, f[i + 1].center, t)));
          if (distance < best) { best = distance; segment = i; fraction = t; } }
        const a = sample('color', segment, point), b = sample('color', segment + 1, point); values.push(...a.map((v, c) => v * (1 - fraction) + b[c] * fraction));
      }
      out.setAttribute('color', new THREE.Float32BufferAttribute(values, 3));
    }
    const actual = Array.from({ length: outP.count }, (_, i) => read(outP, i)), lb = boxes(actual), wb = boxes(actual.map(p => mul(metric.rows, p)));
    const expansion = Math.max(0, ...localBounds.min.map((v, c) => v - lb.min[c]), ...localBounds.max.map((v, c) => lb.max[c] - v), ...worldBounds.min.map((v, c) => v - wb.min[c]), ...worldBounds.max.map((v, c) => wb.max[c] - v));
    const shrinkLocal = Math.max(0, ...localBounds.min.map((v, c) => lb.min[c] - v), ...localBounds.max.map((v, c) => v - lb.max[c]));
    const shrinkWorld = Math.max(0, ...worldBounds.min.map((v, c) => wb.min[c] - v), ...worldBounds.max.map((v, c) => v - wb.max[c]));
    if (expansion > 1e-6) return skip('chain-bounds-limit');
    let materialIndex = 0;
    if (geometry.groups.length) {
      const materials = new Set<number>();
      for (const edge of pathEdges) { const d = edges[edge].descriptor; for (let k = d.indexStart; k < d.indexStart + d.indexCount; k += 3) { const g = geometry.groups.find(g => k >= g.start && k + 2 < g.start + g.count); if (!g) return skip('incomplete-groups'); materials.add(g.materialIndex); } }
      if (materials.size !== 1) return skip('mixed-chain-materials'); materialIndex = [...materials][0];
    }
    parts.push(out); chainInfo.push({ materialIndex, sourcePathCenters: f.map(frame => frame.center), sweepRadiiLocal: f.map(frame => frame.radius),
      mapping: replacement.tag.mapping, faces: replacement.tag.faces, seams: replacement.tag.seams, radiusWorld: radius,
      outwardExpansionMax: expansion, inwardShrinkLocalMax: shrinkLocal, inwardShrinkMax: shrinkWorld,
      sourceBounds: localBounds, sourceBoundsWorldLinear: worldBounds });
  }
  const out = new THREE.BufferGeometry(), names = Object.keys(parts[0].attributes), data = Object.fromEntries(names.map(name => [name, [] as number[]])), index: number[] = [], info: any[] = [];
  let offset = 0;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i], start = index.length, count = part.attributes.position.count;
    for (const name of names) data[name].push(...part.attributes[name].array);
    for (const id of part.index.array) index.push(id + offset);
    if (geometry.groups.length) out.addGroup(start, part.index.count, chainInfo[i].materialIndex);
    const faces = chainInfo[i].faces.map(face => ({ ...face, vertexStart: face.vertexStart + offset, indexStart: face.indexStart + start }));
    info.push({ ...chainInfo[i], vertexStart: offset, vertexCount: count, indexStart: start, indexCount: part.index.count,
      faces, mapping: { ...chainInfo[i].mapping, caps: faces }, seams: chainInfo[i].seams.map(([a, b]) => [a + offset, b + offset]) });
    offset += count;
  }
  for (const name of names) out.setAttribute(name, new THREE.Float32BufferAttribute(data[name], parts[0].attributes[name].itemSize));
  out.setIndex(index); out.computeBoundingBox(); out.computeBoundingSphere(); out.name = `${geometry.name || 'struts'} continuous runners`;
  if (Object.values(out.attributes).some((a: any) => !a.array.every(Number.isFinite))) return skip('chain-output-safety');
  consumed.sort((a, b) => a.indexStart - b.indexStart);
  const before = consumed.reduce((s, r) => s + r.indexCount / 3, 0), after = index.length / 3, radius = Math.min(...info.map(c => c.radiusWorld));
  out.userData.surfaceBevel = { version: 1, shape: 'strut-chain', segments: 2, radius, radiusWorld: radius, radiusSpace: 'world', worldMetric: metric.gram,
    verifiedInsideChainBounds: true, envelope: 'inscribed-source-ring-sweep', radialSegments: 8, chains: info,
    mapping: { kind: 'strut-chain', physicalAttribute: 'surfaceUv', grainAlong: 'v', chains: info.map(c => ({ ...c.mapping, vertexStart: c.vertexStart, vertexCount: c.vertexCount })) },
    physicalUvRanges: [{ vertexStart: 0, vertexCount: offset }],
    faces: info.flatMap(c => c.faces), seams: info.flatMap(c => c.seams), consumedIndexRanges: consumed.map(r => ({ ...r })), trianglesBefore: before, trianglesAfter: after,
    outwardExpansionMax: Math.max(...info.map(c => c.outwardExpansionMax)), inwardShrinkMax: Math.max(...info.map(c => c.inwardShrinkMax)) };
  const result: StrutChainResult = { changed: true, geometry: out, consumed: [...descriptors].sort((a, b) => a.indexStart - b.indexStart), consumedIndexRanges: consumed, cacheHit: false, chains: paths.length,
    trianglesBefore: before, trianglesAfter: after, trianglesAdded: after - before, radiusWorld: radius,
    boundsDelta: Math.max(...info.map(c => Math.max(c.outwardExpansionMax, c.inwardShrinkLocalMax))),
    boundsDeltaWorld: Math.max(...info.map(c => Math.max(c.outwardExpansionMax, c.inwardShrinkMax))),
    inwardShrinkMax: Math.max(...info.map(c => c.inwardShrinkMax)), outwardExpansionMax: Math.max(...info.map(c => c.outwardExpansionMax)) };
  result.report = { changed: true, shape: 'strut-chain', segments: 2, radiusWorld: Math.max(...info.map(c => c.radiusWorld)), radiusWorldMin: radius,
    trianglesBefore: before, trianglesAfter: after, trianglesAdded: after - before, chains: paths.length,
    boundsDelta: result.boundsDelta!, boundsDeltaWorld: result.boundsDeltaWorld!, outwardExpansionMax: result.outwardExpansionMax!, inwardShrinkMax: result.inwardShrinkMax!, verifiedInsideChainBounds: true };
  if (cached.variants.size >= LIMIT) cached.variants.delete(cached.variants.keys().next().value!); cached.variants.set(key, result);
  return { ...result, consumedIndexRanges: consumed.map(r => ({ ...r })) };
}
