/**
 * Isolated furniture pilot. Inject the native frame's THREE; this module has no
 * imports, UI, scene traversal at load time, or production integration.
 *
 * Name the existing source meshes first, then call bevelFurniture(THREE, root).
 * Options.parts is a name -> radius-in-metres map. Only those BoxGeometry meshes
 * are eligible. No mesh, material, transform, shadow flag or source geometry is
 * modified: a selected mesh receives a new geometry, keeping shared baselines safe.
 */
const DEFAULT_PARTS = Object.freeze({ tabletop: 0.003, 'chair-seat': 0.003, 'chair-back': 0.004 });
const FACES = [
  { a: 2, b: 1, fixed: 0, sign: 1, flip: true },
  { a: 2, b: 1, fixed: 0, sign: -1, flip: false },
  { a: 0, b: 2, fixed: 1, sign: 1, flip: true },
  { a: 0, b: 2, fixed: 1, sign: -1, flip: false },
  { a: 0, b: 1, fixed: 2, sign: 1, flip: false },
  { a: 0, b: 1, fixed: 2, sign: -1, flip: true },
];
const bounds = box => ({ min: box.min.toArray(), max: box.max.toArray(), size: box.getSize(box.min.clone()).toArray() });
const delta = (a, b) => Math.max(...a.min.map((v, i) => Math.abs(v - b.min[i])), ...a.max.map((v, i) => Math.abs(v - b.max[i])));

// Retain each BoxGeometry face's authored UV orientation, scale and offset. The
// cube samples (before rounding) retain the original 0..1 face footprint; the
// planar field remains aligned, with the small border continuing over the bevel.
function uvProjector(geometry, face, attribute) {
  const group = geometry.groups[face], p = geometry.attributes.position, index = geometry.index;
  const { a, b } = FACES[face], ids = [...new Set(Array.from({ length: group.count }, (_, i) => index ? index.getX(group.start + i) : group.start + i))];
  const coord = (id, axis) => p.getComponent(id, axis);
  const i0 = ids[0], ax = coord(i0, a), ay = coord(i0, b);
  let basis;
  for (const i1 of ids.slice(1)) {
    for (const i2 of ids.slice(2)) {
      const bx = coord(i1, a) - ax, by = coord(i1, b) - ay, cx = coord(i2, a) - ax, cy = coord(i2, b) - ay;
      const det = bx * cy - by * cx;
      if (Math.abs(det) > 1e-12) { basis = { i1, i2, bx, by, cx, cy, det }; break; }
    }
    if (basis) break;
  }
  if (!basis) throw Error('Cannot recover the original box face UV mapping');
  const { i1, i2, bx, by, cx, cy, det } = basis;
  const project = q => {
    const x = q[a] - ax, y = q[b] - ay, u = (x * cy - y * cx) / det, v = (bx * y - by * x) / det;
    return [0, 1].map(c => attribute.getComponent(i0, c) + u * (attribute.getComponent(i1, c) - attribute.getComponent(i0, c)) + v * (attribute.getComponent(i2, c) - attribute.getComponent(i0, c)));
  };
  for (const id of ids) {
    const actual = project([p.getX(id), p.getY(id), p.getZ(id)]);
    if (actual.some((v, c) => Math.abs(v - attribute.getComponent(id, c)) > 1e-6)) throw Error('Non-affine box UVs need an explicit transfer; refusing to replace them');
  }
  return project;
}

function roundedBox(THREE, source, requestedRadius) {
  if (!source.attributes.position || !source.attributes.normal || !source.attributes.uv || source.groups.length !== 6) throw Error('Expected an unmodified six-face BoxGeometry with normals and UVs');
  if (Object.values(source.morphAttributes).some(a => a.length)) throw Error('Morph targets are outside this pilot');
  const uvNames = Object.keys(source.attributes).filter(k => /^uv\d*$/.test(k));
  if (Object.keys(source.attributes).some(k => !['position', 'normal', ...uvNames].includes(k))) throw Error('Additional vertex attributes need an explicit transfer');
  source.computeBoundingBox();
  const center = source.boundingBox.getCenter(new THREE.Vector3()).toArray();
  const half = source.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.5).toArray();
  const r = Math.min(requestedRadius, ...half.map(h => h - 1e-4));
  if (!Number.isFinite(requestedRadius) || requestedRadius <= 0 || r <= 0) throw Error('Bevel radius must be positive and fit within the box');
  // assets/props/dress-kit.ts roundedBox, m=1: two segments per quarter
  // circle, 4x4 samples per face, 96 vertices and 108 indexed triangles.
  const samples = half.map(h => [-h, -(h - r), h - r, h]);
  const p = [], n = [], indices = [], uvs = Object.fromEntries(uvNames.map(k => [k, []]));
  let displacedVertices = 0, maxDisplacement = 0;
  const result = new THREE.BufferGeometry();
  FACES.forEach((face, f) => {
    const base = p.length / 3, start = indices.length;
    const project = Object.fromEntries(uvNames.map(k => [k, uvProjector(source, f, source.attributes[k])]));
    for (const a of samples[face.a]) for (const b of samples[face.b]) {
      const q = [0, 0, 0]; q[face.a] = a; q[face.b] = b; q[face.fixed] = face.sign * half[face.fixed];
      const inner = q.map((v, i) => Math.max(-(half[i] - r), Math.min(half[i] - r, v)));
      const normal = q.map((v, i) => v - inner[i]), length = Math.hypot(...normal);
      normal.forEach((v, i) => { normal[i] = v / length; });
      const rounded = inner.map((v, i) => v + normal[i] * r);
      const move = Math.hypot(...rounded.map((v, i) => v - q[i]));
      if (move > 1e-9) displacedVertices++;
      maxDisplacement = Math.max(maxDisplacement, move);
      p.push(...rounded.map((v, i) => v + center[i])); n.push(...normal);
      const sourcePoint = q.map((v, i) => v + center[i]);
      uvNames.forEach(k => uvs[k].push(...project[k](sourcePoint)));
    }
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const v00 = base + a * 4 + b, v01 = v00 + 1, v10 = v00 + 4, v11 = v10 + 1;
      if (face.flip) indices.push(v00, v11, v10, v00, v01, v11);
      else indices.push(v00, v10, v11, v00, v11, v01);
    }
    result.addGroup(start, indices.length - start, source.groups[f].materialIndex);
  });
  result.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  result.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  uvNames.forEach(k => result.setAttribute(k, new THREE.Float32BufferAttribute(uvs[k], 2)));
  result.setIndex(indices); result.computeBoundingBox(); result.computeBoundingSphere();
  result.name = 'Bounds-preserving box bevel (2 segments)';
  return { geometry: result, radius: r, displacedVertices, maxDisplacement };
}

/** Small serializable audit; drawCalls means primary-pass material submissions. */
export function furnitureMetrics(THREE, root) {
  const materials = new Set(), geometries = new Set(), parts = [];
  let triangles = 0, vertices = 0, drawCalls = 0, finite = true, maxNormalError = 0, mixedAxisNormals = 0;
  root.updateWorldMatrix(true, true);
  root.traverse(mesh => {
    if (!mesh.isMesh) return;
    const g = mesh.geometry, p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    const count = (g.index?.count ?? p.count) / 3;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach(m => materials.add(m)); geometries.add(g);
    triangles += count; vertices += p.count;
    const calls = Array.isArray(mesh.material) ? g.groups.filter(group => mats[group.materialIndex]?.visible).length : Number(mesh.material.visible);
    drawCalls += calls;
    if (!n || n.count !== p.count) finite = false;
    for (let i = 0; i < p.count; i++) {
      const values = [p.getX(i), p.getY(i), p.getZ(i), n?.getX(i), n?.getY(i), n?.getZ(i)];
      finite &&= values.every(Number.isFinite);
      if (n) {
        maxNormalError = Math.max(maxNormalError, Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1));
        if ([n.getX(i), n.getY(i), n.getZ(i)].filter(v => Math.abs(v) > 1e-5).length > 1) mixedAxisNormals++;
      }
      if (uv) finite &&= Number.isFinite(uv.getX(i)) && Number.isFinite(uv.getY(i));
    }
    g.computeBoundingBox();
    parts.push({ name: mesh.name, geometry: g.type, triangles: count, vertices: p.count, drawCalls: calls,
      bounds: bounds(g.boundingBox), uvCount: uv?.count ?? 0,
      castShadow: mesh.castShadow, receiveShadow: mesh.receiveShadow,
      position: mesh.position.toArray(), quaternion: mesh.quaternion.toArray(), scale: mesh.scale.toArray(),
      materialIndices: mats.map(m => [...materials].indexOf(m)),
    });
  });
  return { meshes: parts.length, materials: materials.size, geometries: geometries.size, triangles, vertices, drawCalls,
    bounds: bounds(new THREE.Box3().setFromObject(root, true)), normals: { finite, maxLengthError: maxNormalError, mixedAxisVertices: mixedAxisNormals }, parts };
}

/** Replace only explicitly named BoxGeometry parts. The operation is synchronous
 * and await-safe; callers may use either bevelFurniture(...) or await it. */
export function bevelFurniture(THREE, root, { parts = DEFAULT_PARTS, tolerance = 1e-5 } = {}) {
  if (!root?.isObject3D) throw Error('Expected an existing furniture Object3D');
  const before = furnitureMetrics(THREE, root), pending = [], skipped = [];
  root.traverse(mesh => {
    if (!mesh.isMesh || !Object.hasOwn(parts, mesh.name)) return;
    if (mesh.geometry.type !== 'BoxGeometry') { skipped.push({ name: mesh.name, reason: 'Only original BoxGeometry is eligible' }); return; }
    const original = mesh.geometry, replacement = roundedBox(THREE, original, parts[mesh.name]);
    const boundsDelta = delta(bounds(original.boundingBox), bounds(replacement.geometry.boundingBox));
    if (boundsDelta > tolerance) throw Error(`${mesh.name}: local bounds changed by ${boundsDelta} m`);
    pending.push({ mesh, original, ...replacement, boundsDelta });
  });
  // Do not dispose original geometries: a baseline or another source instance can
  // still own them. Only commit after all candidates have passed validation.
  for (const part of pending) part.mesh.geometry = part.geometry;
  const after = furnitureMetrics(THREE, root);
  if (!after.normals.finite || after.normals.maxLengthError > 1e-6 || before.meshes !== after.meshes || before.materials !== after.materials || before.drawCalls !== after.drawCalls) {
    for (const part of pending) { part.mesh.geometry = part.original; part.geometry.dispose(); }
    throw Error('Furniture bevel failed the geometry or resource invariants');
  }
  return { algorithm: 'dress-kit roundedBox cube projection, m=1', segments: 2, tolerance,
    before, after, maxBoundsDelta: delta(before.bounds, after.bounds), skipped,
    parts: pending.map(({ mesh, radius, displacedVertices, maxDisplacement, boundsDelta }) => ({ name: mesh.name, radius, trianglesBefore: 12, trianglesAfter: 108, displacedVertices, maxDisplacement, boundsDelta,
      uvTransfer: 'Original per-face affine UVs sampled on the unrounded cube; same orientation, scale and footprint' })),
  };
}
