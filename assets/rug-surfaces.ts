// Rugs are built by both the page and the registry. Resolve the actual pieces,
// including tassels and inlays, before placing the next covering on this storey.
export const isRug = (type: string) => /(?:^|-)rug$|^(?:bath-runner|bath-mat|door-mat|yoga-mat)$/.test(type);

type Point = { x: number; z: number };
type Face = { points: Point[]; y: number };

// Up-facing triangles wind clockwise in XZ. An edge with every other vertex
// outside (or on it) separates the triangles. Touching edges do not stack.
function separated(a: Point[], b: Point[]) {
  return a.some((v, i) => {
    const w = a[(i + 1) % 3];
    return b.every(p => (w.x - v.x) * (p.z - v.z) - (w.z - v.z) * (p.x - v.x) >= -1e-8);
  });
}

function topFaces(THREE, group): Face[] {
  const faces: Face[] = [];
  group.updateMatrixWorld(true);
  group.traverse(m => {
    if (!m.isMesh) return;
    const { index, attributes: { position: p } } = m.geometry;
    const vertex = i => new THREE.Vector3().fromBufferAttribute(p, index ? index.getX(i) : i).applyMatrix4(m.matrixWorld);
    for (let i = 0; i < (index ? index.count : p.count); i += 3) {
      const a = vertex(i), b = vertex(i + 1), c = vertex(i + 2);
      if (Math.abs(b.y - a.y) + Math.abs(c.y - a.y) > 1e-6) continue;
      if ((b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z) > 1e-8) faces.push({ points: [a, b, c], y: a.y });
    }
  });
  return faces;
}

/** Later coverings rest on the pile they actually overlap. Authored heights
 * already above it (including raised floors) are left alone. */
export function createRugStack(THREE) {
  const seen: Array<{ box: any; faces: Face[] }> = [];
  return (rug, type: string) => {
    inlay(THREE, rug, type);
    const faces = topFaces(THREE, rug), box = new THREE.Box3().setFromObject(rug);
    // An earlier covering might already rest above the new one. Compare in
    // plan so the third layer can find the second. Keep raised floors separate.
    const base = rug.position.y;
    let support = base;
    for (const prev of seen) {
      if (box.max.x <= prev.box.min.x || box.min.x >= prev.box.max.x ||
          box.max.z <= prev.box.min.z || box.min.z >= prev.box.max.z || box.max.y < prev.box.min.y - 1e-7) continue;
      for (const a of prev.faces) {
        if (a.y <= support + 1e-7) continue;
        if (faces.some(b => !separated(a.points, b.points) && !separated(b.points, a.points))) support = a.y;
      }
    }
    const rise = support - base;
    if (rise > 0) {
      rug.position.y = support;
      // Keep the original bottom for separating platforms in the next pass.
      for (const face of faces) face.y += rise;
    }
    seen.push({ box, faces });
  };
}

// A rug's border, centre and bands tile its top. Nested boxes or discs would
// leave another colour 1–2 mm underneath, even for a single rug.
function inlay(THREE, rug, type: string) {
  const pieces = rug.children;
  const replace = (m, geo) => { m.geometry.dispose(); m.geometry = geo; };
  if (type === 'area-rug' || type === 'door-mat') {
    // Turn each backing into a frame around the insert. Door mats have
    // rounded edges, so use the dimensions of their flat top faces.
    const bounds = pieces.map(m => {
      const p = m.geometry.attributes.position, box = new THREE.Box3();
      m.geometry.computeBoundingBox();
      for (let i = 0; i < p.count; i++) if (p.getY(i) >= m.geometry.boundingBox.max.y - 1e-7) box.expandByPoint(new THREE.Vector3().fromBufferAttribute(p, i));
      return box;
    });
    for (let i = 0; i < pieces.length; i++) {
      const m = pieces[i], geo = m.geometry, p = geo.attributes.position;
      const top = bounds[i].max.y, bottom = geo.boundingBox.min.y;
      const keep: number[] = [];
      for (let k = 0; k < geo.index.count; k += 3) {
        const tri = [geo.index.getX(k), geo.index.getX(k + 1), geo.index.getX(k + 2)];
        // The outer piece owns the entire backing, including on open lofts.
        if (i > 0 && tri.every(j => p.getY(j) <= bottom + 1e-7)) continue;
        if (i + 1 < pieces.length && tri.every(j => p.getY(j) >= top - 1e-7)) continue;
        keep.push(...tri);
      }
      geo.setIndex(keep); geo.clearGroups();
      if (i + 1 === pieces.length) break;
      const rect = ({ min, max }) => [[min.x, min.z], [max.x, min.z], [max.x, max.z], [min.x, max.z]].map(([x, z]) => new THREE.Vector2(x, z));
      const shape = new THREE.Shape(rect(bounds[i]));
      shape.holes.push(new THREE.Path(rect(bounds[i + 1])));
      const trim = new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2), m.material);
      trim.position.y = top; trim.receiveShadow = m.receiveShadow; m.add(trim);
    }
  } else if (type === 'runner-rug') {
    const [base, ...ends] = pieces, { width, height, depth } = base.geometry.parameters;
    const bands = ends.filter(m => m.geometry.parameters.height > height).sort((a, b) => a.position.z - b.position.z);
    let z = -depth / 2;
    for (const band of bands) {
      const half = band.geometry.parameters.depth / 2, end = band.position.z - half;
      if (end > z) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(width, height, end - z), base.material);
        strip.position.set(0, height / 2, (z + end) / 2); strip.receiveShadow = true; rug.add(strip);
      }
      z = band.position.z + half;
    }
    replace(base, new THREE.BoxGeometry(width, height, depth / 2 - z));
    base.position.z = (z + depth / 2) / 2;
  } else if (type === 'concentric-rug' || type === 'circular-rug') {
    for (let i = 0; i < pieces.length - 1; i++) {
      const m = pieces[i], { radiusTop: r, height: h, radialSegments: n } = m.geometry.parameters;
      const next = pieces[i + 1].geometry.parameters;
      replace(m, new THREE.CylinderGeometry(r, r, h, n, 1, true));
      const ring = new THREE.RingGeometry(next.outerRadius ?? next.radiusTop, r, n);
      const surface = geo => {
        const top = new THREE.Mesh(geo, m.material);
        top.rotation.x = -Math.PI / 2; top.position.y = h / 2; top.receiveShadow = true; m.add(top);
      };
      surface(ring);
      if (next.innerRadius) surface(new THREE.CircleGeometry(next.innerRadius, n));
    }
  }
}
