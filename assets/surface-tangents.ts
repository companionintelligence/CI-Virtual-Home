// Cached geometry work, not fragment work. UV0 and topology stay untouched.
// The private attribute avoids changing how authored normal maps are interpreted.
export function addSurfaceTangents(THREE: any, geometry: any) {
  if (geometry.attributes.surfaceTangent) return { bytes: 0, fallbackVertices: 0 };
  const p = geometry.attributes.position, n = geometry.attributes.normal, uv = geometry.attributes.surfaceUv;
  if (!p || !n || !uv) throw new Error('Surface tangents require positions, normals and physical UVs');
  const count = p.count, u = new Float64Array(count * 3), v = new Float64Array(count * 3);
  const index = geometry.index, total = index?.count ?? count;
  for (let i = 0; i + 2 < total; i += 3) {
    const a = index ? index.getX(i) : i, b = index ? index.getX(i + 1) : i + 1, c = index ? index.getX(i + 2) : i + 2;
    const s1 = uv.getX(b) - uv.getX(a), s2 = uv.getX(c) - uv.getX(a), t1 = uv.getY(b) - uv.getY(a), t2 = uv.getY(c) - uv.getY(a), det = s1 * t2 - s2 * t1;
    if (Math.abs(det) < 1e-16) continue;
    for (let k = 0; k < 3; k++) {
      const e1 = p.getComponent(b, k) - p.getComponent(a, k), e2 = p.getComponent(c, k) - p.getComponent(a, k);
      const du = (t2 * e1 - t1 * e2) / det, dv = (s1 * e2 - s2 * e1) / det;
      for (const id of [a, b, c]) { u[id * 3 + k] += du; v[id * 3 + k] += dv; }
    }
  }
  const tangent = new Float32Array(count * 4), normal = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), cross = new THREE.Vector3();
  let fallbackVertices = 0;
  for (let i = 0; i < count; i++) {
    normal.fromBufferAttribute(n, i).normalize(); t.fromArray(u, i * 3); b.fromArray(v, i * 3);
    t.addScaledVector(normal, -t.dot(normal));
    if (t.lengthSq() < 1e-20 || !Number.isFinite(t.lengthSq())) {
      tangent[i * 4 + 3] = 0; fallbackVertices++; continue;
    }
    t.normalize(); t.toArray(tangent, i * 4);
    tangent[i * 4 + 3] = cross.crossVectors(normal, t).dot(b) < 0 ? -1 : 1;
  }
  geometry.setAttribute('surfaceTangent', new THREE.BufferAttribute(tangent, 4));
  return { bytes: tangent.byteLength, fallbackVertices };
}
