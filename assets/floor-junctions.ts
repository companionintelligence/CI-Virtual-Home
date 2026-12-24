// The final tread and outside paving can project past the edge of a floor.
// Cut only the upward triangles that reach the slab. Work in world XZ so the
// same cut works on a turned stair and a curved or triangulated terrace.
type Rect = { x: number; z: number; w: number; d: number; edges?: ((p: Vertex) => number)[] };
type Vertex = { x: number; z: number; i: number };
type Polygon = Vertex[];

function outside(poly: Polygon, r: Rect, vertex): Polygon[] {
  if (poly.every(p => p.x <= r.x) || poly.every(p => p.x >= r.x + r.w) ||
      poly.every(p => p.z <= r.z) || poly.every(p => p.z >= r.z + r.d)) return [poly];
  const out: Polygon[] = [];
  let inside = poly;
  // Keep each outside piece. Only the inside remainder can be cut by the next edge.
  for (const distance of r.edges ?? [p => p.x - r.x, p => r.x + r.w - p.x, p => p.z - r.z, p => r.z + r.d - p.z]) {
    const a: Polygon = [], b: Polygon = [];
    let prev = inside[inside.length - 1], d = distance(prev);
    for (const p of inside) {
      const e = distance(p);
      if (d * e < 0) {
        const q = vertex(prev, p, d / (d - e));
        a.push(q); b.push(q);
      }
      if (e >= 0) a.push(p);
      if (e <= 0) b.push(p);
      prev = p; d = e;
    }
    if (b.length >= 3) out.push(b);
    if (a.length < 3) return [poly];
    inside = a;
  }
  return out;
}

function clipTop(THREE, mesh, rects: Rect[], y: number) {
  const geo = mesh.geometry, p = geo.attributes.position;
  const vertex = (i: number) => {
    const v = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld);
    return { x: v.x, y: v.y, z: v.z, i };
  };
  // Retain original vertices (and bounds), including every side and underside.
  // Interpolate UVs and normals along any new edge. Materials may be shared.
  const extra = new Map<any, number[]>();
  const split = (a: Vertex, b: Vertex, t: number) => {
    const i = p.count + (extra.get(p)?.length || 0) / 3;
    for (const attr of Object.values<any>(geo.attributes)) {
      if (!extra.has(attr)) extra.set(attr, []);
      const values = extra.get(attr);
      const read = (index, k) => index < attr.count ? attr.array[index * attr.itemSize + k] : values[(index - attr.count) * attr.itemSize + k];
      for (let k = 0; k < attr.itemSize; k++) values.push(read(a.i, k) * (1 - t) + read(b.i, k) * t);
    }
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, i };
  };
  const idx: number[] = [], groups = [];
  let changed = false;
  const source = geo.groups.length ? geo.groups : [{ start: 0, count: geo.index?.count ?? p.count, materialIndex: 0 }];
  for (const g of source) {
    const start = idx.length;
    for (let j = g.start; j < g.start + g.count; j += 3) {
      const tri = [j, j + 1, j + 2].map(k => vertex(geo.index ? geo.index.getX(k) : k));
      const [a, b, c] = tri;
      if (Math.abs(a.y - y) > 0.00051 || Math.abs(b.y - a.y) + Math.abs(c.y - a.y) > 1e-6 ||
          (b.z - a.z) * (c.x - a.x) <= (b.x - a.x) * (c.z - a.z)) {
        idx.push(a.i, b.i, c.i); continue;
      }
      let polys: Polygon[] = [tri];
      for (const r of rects) polys = polys.flatMap(poly => outside(poly, r, split));
      if (polys[0] !== tri) changed = true;
      for (const poly of polys) for (let k = 2; k < poly.length; k++) idx.push(poly[0].i, poly[k - 1].i, poly[k].i);
    }
    if (idx.length > start) groups.push({ ...g, start, count: idx.length - start });
  }
  if (!changed) return;
  const cut = new THREE.BufferGeometry();
  for (const [name, attr] of Object.entries<any>(geo.attributes)) {
    const data = new attr.array.constructor([...attr.array, ...(extra.get(attr) || [])]);
    cut.setAttribute(name, new THREE.BufferAttribute(data, attr.itemSize, attr.normalized));
  }
  cut.setIndex(idx); cut.groups = groups;
  mesh.geometry = cut;
}

// A bay projects beyond the outline the lot was cut to. Its own floor is
// a convex shape, sometimes canted. Cut the actual polygon, not its box.
function joinBays(placed, floors) {
  for (const bay of placed) {
    if (bay.userData.role !== 'floor' || !bay.name.startsWith('Bay floor (')) continue;
    const floor = [...floors.keys()].find(o => o.position.y === bay.position.y);
    if (!floor) continue;
    const [top, skirt] = bay.children;
    const outline = top.geometry.parameters.shapes.getPoints();
    if (outline[0].equals(outline[outline.length - 1])) outline.pop();
    const xs = outline.map(p => p.x), zs = outline.map(p => p.y);
    const x = Math.min(...xs), z = Math.min(...zs);
    const sign = Math.sign(outline.reduce((s, a, i) => s + a.cross(outline[(i + 1) % outline.length]), 0));
    const edges = outline.map((a, i) => {
      const b = outline[(i + 1) % outline.length];
      return p => sign * ((b.x - a.x) * (p.z - a.y) - (b.y - a.y) * (p.x - a.x));
    });
    floors.get(floor).push({ x, z, w: Math.max(...xs) - x, d: Math.max(...zs) - z, edges });
    top.position.y = 0;
    if (skirt) {
      skirt.position.y = 0;
      // Extruded along local Z, then turned a quarter turn about X.
      const geo = skirt.geometry, n = geo.attributes.normal;
      const keep = [];
      for (let i = 0; i < n.count; i++) if (n.getZ(i) > -0.99) keep.push(i);
      geo.setIndex(keep); geo.clearGroups();
    }
  }
}

/** Run once after site construction and geometry/material enrichment: both cached variants must carry
 * every attribute their shared material requires. The level can be filtered out in the
 * editor, in which case its landing and the wall caps below must be whole. */
export function joinFloorSurfaces(THREE, placed) {
  const floors = new Map<any, Rect[]>();
  for (const o of placed) if (o.userData.role === 'floor' && o.userData.floorRects?.length) floors.set(o, [...o.userData.floorRects]);
  joinBays(placed, floors);
  const joins = new Map<any, any[]>();
  for (const o of placed) {
    const ud = o.userData;
    const lawn = ud.role === 'ground' && o.name.startsWith('Lot (');
    if (!(lawn || ud.role === 'wall' || ud.stair || ud.role === 'structure' && /^(Porch|Facade bands|Facade zones)\b/.test(o.name) ||
        ud.role === 'site' && /^(Deck|Terrace|Garden wall)\b/.test(o.name))) continue;
    // Wall bands are scaled for cutaway mode. Measure the full-height cap,
    // and restore the whole cap whenever the wall is cut down.
    const scale = o.scale.y;
    if (ud.role === 'wall') o.scale.y = 1;
    o.updateMatrixWorld(true);
    (ud.fullGroup || o).traverse(m => {
      if (!m.isMesh || m.isInstancedMesh) return;
      const geo = m.geometry;
      if (!geo.boundingBox) geo.computeBoundingBox();
      const b = geo.boundingBox.clone().applyMatrix4(m.matrixWorld);
      for (const [floor, patches] of floors) {
        const y = floor.position.y;
        // A floating stair's last tread stands 0.5 mm proud of its landing.
        if (Math.abs(b.max.y - y) > (ud.stair ? 0.00051 : 1e-5)) continue;
        const rects = patches.filter(r => (!lawn || r.edges) && r.x < b.max.x - 1e-6 && r.x + r.w > b.min.x + 1e-6 &&
          r.z < b.max.z - 1e-6 && r.z + r.d > b.min.z + 1e-6);
        if (!rects.length) continue;
        clipTop(THREE, m, rects, y);
        if (m.geometry !== geo) {
          if (!joins.has(floor)) joins.set(floor, []);
          joins.get(floor).push({ mesh: m, owner: o, original: geo, cut: m.geometry });
        }
        break;
      }
    });
    if (scale !== o.scale.y) { o.scale.y = scale; o.updateMatrixWorld(true); }
  }
  // ClearScene disposes the currently attached geometry. Release the other
  // variant too, even if the next scene is a preset without any storeys.
  for (const [floor, list] of joins) {
    const remove = () => {
      floor.removeEventListener('removed', remove);
      for (const { mesh, original, cut } of list) (mesh.geometry === cut ? original : cut).dispose();
      joins.delete(floor);
    };
    floor.addEventListener('removed', remove);
  }
  const sync = () => {
    for (const [floor, list] of joins) for (const { mesh, owner, original, cut } of list) {
      mesh.geometry = floor.visible && owner.scale.y === 1 ? cut : original;
    }
  };
  // Leave the cuts installed for the player, which shows full-height walls.
  // The editor calls sync before rendering its current cutaway / level filter.
  return sync;
}
