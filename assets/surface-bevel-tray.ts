/** Two-segment convex horizontal rim fillets for ONE closed dress-kit tray.
 * Keeps the hollow floor/wall join and the existing rounded plan. No hull,
 * new meshes/materials, scene traversal, or source mutation. All fillet math is
 * in world metres, including placement reflection, nonuniform scale and shear.
 */
export type TrayBevelResult = { changed: boolean; geometry: any; report: any; tag?: any; consumed: any[]; consumedIndexRanges: Array<{ indexStart: number; indexCount: number }> };
type Region = 'outer' | 'inner' | 'rim' | 'floor' | 'bottom';
const names: Region[] = ['outer', 'inner', 'rim', 'floor', 'bottom'];
const read = (a, id) => Array.from({ length: a.itemSize }, (_, c) => a.getComponent(id, c));
const key = (ids: number[]) => [...ids].sort((a, b) => a - b).join(',');
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));

function plan(hw: number, hd: number, radius: number, segments: number): number[][] {
  const points: number[][] = [], centres = [[hw - radius, hd - radius], [-hw + radius, hd - radius], [-hw + radius, -hd + radius], [hw - radius, -hd + radius]];
  centres.forEach(([x, z], q) => { for (let c = 0; c <= segments; c++) { const a = (q + c / segments) * Math.PI / 2; points.push([x + radius * Math.cos(a), z + radius * Math.sin(a)]); } });
  return points;
}

function circle(THREE, a, p, b, requestedRadius, cap): any {
  const u = a.clone().sub(p), v = b.clone().sub(p), l0 = u.length(), l1 = v.length();
  if (!(l0 > 0 && l1 > 0)) return null;
  u.divideScalar(l0); v.divideScalar(l1);
  const angle = Math.acos(clamp(u.dot(v), -1, 1));
  if (angle < 1e-5 || angle > Math.PI - 1e-5) return null;
  const tanHalf = Math.tan(angle / 2), radius = Math.min(requestedRadius, cap, Math.min(l0, l1) / 4, Math.min(l0, l1) * tanHalf / 4), distance = radius / tanHalf;
  const centre = u.clone().add(v).normalize().multiplyScalar(radius / Math.sin(angle / 2)).add(p);
  const start = u.multiplyScalar(distance).add(p), end = v.multiplyScalar(distance).add(p);
  const middle = start.clone().add(end).addScaledVector(centre, -2).normalize().multiplyScalar(radius).add(centre);
  return { centre, radius, distance, points: [start, middle, end] };
}

function insideTester(THREE, triangles, tolerance) {
  const p = new THREE.Vector3(), closest = new THREE.Vector3(), ray = new THREE.Ray(), hit = new THREE.Vector3();
  const directions = [[.73317, .31331, .60371], [-.23119, .91129, .34113], [.57117, -.43319, .69731]].map(q => new THREE.Vector3(...q).normalize());
  function parity(direction) {
    ray.set(p, direction); const hits: number[] = [];
    for (const t of triangles) if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) { const d = hit.distanceTo(p); if (d > tolerance / 4) hits.push(d); }
    hits.sort((a, b) => a - b); let count = 0, previous = -Infinity;
    for (const d of hits) if (d - previous > Math.max(tolerance / 4, Math.abs(d) * 1e-12)) { previous = d; count++; }
    return count % 2 === 1;
  }
  return point => {
    p.copy(point); let nearest = Infinity;
    for (const t of triangles) { t.closestPointToPoint(p, closest); nearest = Math.min(nearest, closest.distanceToSquared(p)); if (nearest <= tolerance * tolerance) return 0; }
    return parity(directions[0]) || parity(directions[1]) && parity(directions[2]) ? 0 : Math.sqrt(nearest);
  };
}

export function bevelTray(THREE: any, source: any, descriptor: any, worldMatrix: any, { worldRadius = .003 }: { worldRadius?: number } = {}): TrayBevelResult {
  const before = Number.isInteger(descriptor?.indexCount) ? descriptor.indexCount / 3 : 0;
  const skip = (reason, extra: any = {}): TrayBevelResult => ({ changed: false, geometry: source, consumed: [], consumedIndexRanges: [], report: { changed: false, reason, trianglesBefore: before, trianglesAfter: before, trianglesAdded: 0, radiusWorld: 0, radiusWorldMin: 0, outwardExpansionMax: 0, inwardShrinkMax: 0, cacheHit: false, ...extra } });
  if (!source?.isBufferGeometry || !source.index || source.attributes?.position?.itemSize !== 3) return skip('tray-indexed-geometry-required');
  if (descriptor?.kind !== 'tray-shell' || descriptor.closed !== true) return skip('not-closed-tray-descriptor');
  if (!Number.isFinite(worldRadius) || worldRadius <= 0) return skip('invalid-world-radius');
  if (source.isInstancedBufferGeometry || Object.values<any>(source.morphAttributes || {}).some(a => a.length)) return skip('dynamic-tray-geometry');
  const { indexStart: first, indexCount: entries } = descriptor, p = source.attributes.position;
  if (!Number.isInteger(first) || !Number.isInteger(entries) || first < 0 || entries <= 0 || first % 3 || entries % 3 || first + entries > source.index.count || entries > 24576) return skip('invalid-tray-range');
  if (source.drawRange.start > first || source.drawRange.start + source.drawRange.count < first + entries) return skip('partial-tray-draw-range');
  for (const [name, a] of Object.entries<any>(source.attributes)) if ((!a.isBufferAttribute && !a.isInterleavedBufferAttribute) || a.isGLBufferAttribute || a.isInstancedBufferAttribute || a.data?.isInstancedInterleavedBuffer || a.count !== p.count || a.itemSize < 1 || a.itemSize > 4 || (a.usage ?? a.data?.usage) !== THREE.StaticDrawUsage || name === 'normal' && a.itemSize !== 3) return skip('unsupported-tray-attributes');
  const params = descriptor.params || {}, { w, d, rim, wall, floor, cr, segments } = params;
  if (![w, d, rim, wall, floor, cr].every(Number.isFinite) || !(w > 2 * wall && d > 2 * wall && floor > 0 && rim > 0 && wall > 0 && cr > 0) || !Number.isInteger(segments) || segments < 1 || segments > 16) return skip('invalid-tray-parameters');
  const world = worldMatrix?.clone?.(), placement = new THREE.Matrix4();
  if (!world?.isMatrix4 || !world.elements.every(Number.isFinite) || Math.abs(world.determinant()) < 1e-18 || [3, 7, 11].some(i => world.elements[i] !== 0) || world.elements[15] !== 1) return skip('invalid-world-transform');
  if (!Array.isArray(descriptor.placementMatrix) || descriptor.placementMatrix.length !== 16 || !descriptor.placementMatrix.every(Number.isFinite)) return skip('tray-placement-evidence-required');
  placement.fromArray(descriptor.placementMatrix);
  if (Math.abs(placement.determinant()) < 1e-18 || [3, 7, 11].some(i => placement.elements[i] !== 0) || placement.elements[15] !== 1) return skip('invalid-tray-placement');
  const inversePlacement = placement.clone().invert(), full = world.clone().multiply(placement), inverseWorld = world.clone().invert(), sourceNormalToWorld = new THREE.Matrix3().getNormalMatrix(world), worldNormalToSource = new THREE.Matrix3().setFromMatrix4(world).transpose();
  const outer = plan(w / 2, d / 2, cr, segments), inner = plan(w / 2 - wall, d / 2 - wall, Math.max(cr - wall, .004), segments), count = outer.length, height = floor + rim;
  if (before !== count * 8) return skip('tray-topology-budget');
  const canonical = new Map<number, any>(), sourceIds = new Set<number>(), regions: Record<string, any> = Object.fromEntries(names.map(name => [name, { ids: new Set<number>(), triangles: [], material: 0 }]));
  const vector = new THREE.Vector3(), localTolerance = Math.max(1.4e-5 * Math.max(...inversePlacement.elements.slice(0, 12).map(Math.abs)), Math.max(w, d, height) * 3e-6);
  if (!Number.isFinite(localTolerance) || localTolerance > Math.min(wall, floor, rim) * .05) return skip('tray-fit-precision');
  for (let i = first; i < first + entries; i += 3) {
    const ids = [0, 1, 2].map(j => source.index.getX(i + j));
    if (ids.some(id => !Number.isInteger(id) || id < 0 || id >= p.count)) return skip('invalid-tray-index');
    for (const id of ids) if (!canonical.has(id)) {
      const q = new THREE.Vector3().fromBufferAttribute(p, id).applyMatrix4(inversePlacement); if (!q.toArray().every(Number.isFinite)) return skip('non-finite-tray-source'); canonical.set(id, q); sourceIds.add(id);
    }
    const points = ids.map(id => canonical.get(id)), at = y => points.every(q => Math.abs(q.y - y) <= localTolerance);
    let region: Region;
    if (at(0)) region = 'bottom'; else if (at(height)) region = 'rim'; else if (at(floor)) region = 'floor';
    else region = points.some(q => Math.abs(q.y) <= localTolerance) ? 'outer' : 'inner';
    const matches = source.groups.filter(g => i >= g.start && i + 3 <= g.start + g.count);
    if (source.groups.length && matches.length !== 1) return skip('invalid-tray-groups');
    const material = matches[0]?.materialIndex ?? 0, r = regions[region];
    if (r.triangles.length && r.material !== material) return skip('tray-region-material-seam'); r.material = material;
    const actual = ids.map(id => new THREE.Vector3().fromBufferAttribute(p, id).applyMatrix4(world));
    r.triangles.push({ ids, triangle: new THREE.Triangle(...actual) }); ids.forEach(id => r.ids.add(id));
  }
  for (const a of Object.values<any>(source.attributes)) for (const id of sourceIds) if (!read(a, id).every(Number.isFinite)) return skip('non-finite-tray-attributes');
  let residualWorldMax = 0;
  function match(region: Region, x, y, z): number {
    const q = new THREE.Vector3(x, y, z); let nearest = Infinity, found = -1, ambiguous = false;
    for (const id of regions[region].ids) {
      const distance = canonical.get(id).distanceToSquared(q);
      if (distance < nearest - 1e-20) { nearest = distance; found = id; ambiguous = false; }
      else if (Math.abs(distance - nearest) <= 1e-20) ambiguous = true;
    }
    if (nearest > localTolerance * localTolerance || found < 0 || ambiguous) throw new Error('tray-source-ring-evidence');
    const actual = vector.fromBufferAttribute(p, found).applyMatrix4(world), expected = q.applyMatrix4(full);
    residualWorldMax = Math.max(residualWorldMax, actual.distanceTo(expected)); return found;
  }
  let ob: number[], ot: number[], it: number[], ib: number[], ro: number[], ri: number[], fb: number[], bb: number[], fc: number, bc: number;
  try {
    ob = outer.map(([x, z]) => match('outer', x, 0, z)); ot = outer.map(([x, z]) => match('outer', x, height, z));
    ib = inner.map(([x, z]) => match('inner', x, floor, z)); it = inner.map(([x, z]) => match('inner', x, height, z));
    ro = outer.map(([x, z]) => match('rim', x, height, z)); ri = inner.map(([x, z]) => match('rim', x, height, z));
    fb = inner.map(([x, z]) => match('floor', x, floor, z)); bb = outer.map(([x, z]) => match('bottom', x, 0, z));
    fc = match('floor', 0, floor, 0); bc = match('bottom', 0, 0, 0);
  } catch { return skip('tray-source-ring-evidence'); }
  // Verify every original triangle against the matched source face rings.
  // Params/placement are hypotheses; they do not license a replacement hull.
  const expected = new Map<string, { ids: number[]; region: Region }>();
  function expect(ids: number[], region: Region) { const k = key(ids); if (expected.has(k)) throw new Error('ambiguous tray topology'); expected.set(k, { ids, region }); }
  for (let c = 0; c < count; c++) {
    const n = (c + 1) % count;
    expect([ob[c], ot[c], ot[n]], 'outer'); expect([ob[c], ot[n], ob[n]], 'outer');
    expect([ib[c], it[n], it[c]], 'inner'); expect([ib[c], ib[n], it[n]], 'inner');
    expect([ro[c], ro[n], ri[c]], 'rim'); expect([ri[c], ro[n], ri[n]], 'rim');
    expect([fc, fb[n], fb[c]], 'floor'); expect([bc, bb[c], bb[n]], 'bottom');
  }
  let winding = 0;
  for (const region of names) for (const t of regions[region].triangles) {
    const found = expected.get(key(t.ids)); if (!found || found.region !== region) return skip('tray-topology-mismatch'); expected.delete(key(t.ids));
    const offset = found.ids.indexOf(t.ids[0]), sign = found.ids[(offset + 1) % 3] === t.ids[1] ? 1 : -1;
    if (winding && sign !== winding) return skip('inconsistent-tray-winding'); winding = sign;
  }
  if (expected.size) return skip('tray-topology-mismatch');
  const point = id => new THREE.Vector3().fromBufferAttribute(p, id).applyMatrix4(world), polygonOuter = ob.map(point), polygonInner = it.map(point);
  let wallClearance = Infinity;
  for (let c = 0; c < count; c++) for (let j = 0; j < count; j++) {
    const line = new THREE.Line3(point(it[j]), point(it[(j + 1) % count]));
    wallClearance = Math.min(wallClearance, point(ot[c]).distanceTo(line.closestPointToPoint(point(ot[c]), true, vector)));
  }
  const floorNormal = new THREE.Vector3(0, 1, 0).applyMatrix3(new THREE.Matrix3().getNormalMatrix(full)).normalize();
  const floorThickness = Math.abs(point(fc).sub(point(bc)).dot(floorNormal)), cap = Math.min(wallClearance, floorThickness) / 4;
  if (!(cap > 1e-9)) return skip('degenerate-tray-wall');
  const curves: Record<string, any[]> = { bottomOuter: [], topOuter: [], topInner: [] };
  for (let c = 0; c < count; c++) {
    const bottom = point(ob[c]), outside = point(ot[c]), inside = point(it[c]), lowInside = point(ib[c]), delta = inside.clone().sub(outside);
    curves.bottomOuter.push(circle(THREE, bottom.clone().add(delta), bottom, outside, worldRadius, cap));
    curves.topOuter.push(circle(THREE, bottom, outside, inside, worldRadius, cap));
    curves.topInner.push(circle(THREE, outside, inside, lowInside, worldRadius, cap));
  }
  const allCurves: any[] = Object.values(curves).flat(); if (allCurves.some(c => !c || !Number.isFinite(c.radius) || c.radius <= 1e-9)) return skip('degenerate-tray-profile');
  const quantizationInsetWorld = Math.min(residualWorldMax * 2, Math.min(...allCurves.map(c => c.radius)) * .01);
  for (const curve of allCurves) { curve.radius -= quantizationInsetWorld; curve.points = curve.points.map(q => q.clone().sub(curve.centre).normalize().multiplyScalar(curve.radius).add(curve.centre)); }

  const values: Record<string, number[]> = Object.fromEntries(Object.keys(source.attributes).map(name => [name, []]));
  if (!values.normal) values.normal = [];
  const generatedUv = !values.surfaceUv; if (generatedUv) values.surfaceUv = [];
  const indices: number[] = [], groups: any[] = [], sourceVertexIds: number[] = [], kept = new Map<number, number>(), rings: any[] = [], faces: any[] = [];
  const planeU = new THREE.Vector3(full.elements[0], full.elements[1], full.elements[2]).normalize(), planeV = planeU.clone().cross(floorNormal).normalize(), axis = new THREE.Vector3(full.elements[4], full.elements[5], full.elements[6]).normalize();
  const perimeter = [polygonOuter, polygonInner].map(loop => { const out = [0]; for (let c = 1; c <= count; c++) out.push(out[c - 1] + loop[c - 1].distanceTo(loop[c % count])); return out; });
  function physicalUv(region: Region, q, c): number[] {
    return region === 'outer' || region === 'inner' ? [perimeter[region === 'outer' ? 0 : 1][c], q.clone().sub(point(bc)).dot(axis)] : [q.dot(planeU), q.dot(planeV)];
  }
  const closest = new THREE.Vector3(), weights = new THREE.Vector3();
  function sample(region: Region, q): Record<string, number[]> {
    let selected: any = null, distance = Infinity, bary: number[] = [];
    for (const t of regions[region].triangles) {
      t.triangle.closestPointToPoint(q, closest); const d = closest.distanceToSquared(q);
      if (d < distance) { selected = t; distance = d; t.triangle.getBarycoord(closest, weights); bary = weights.toArray(); }
    }
    const result: Record<string, number[]> = {};
    for (const [name, a] of Object.entries<any>(source.attributes)) if (name !== 'position' && name !== 'normal') result[name] = Array.from({ length: a.itemSize }, (_, c) => selected.ids.reduce((s, id, i) => s + a.getComponent(id, c) * bary[i], 0));
    const a = source.attributes.normal;
    result.normal = a ? [0, 1, 2].map(c => selected.ids.reduce((s, id, i) => s + a.getComponent(id, c) * bary[i], 0)) : regions[region].triangles[0].triangle.getNormal(vector).applyMatrix3(worldNormalToSource).toArray();
    return result;
  }
  function emitOriginal(id: number, region: Region, c = 0): number {
    if (kept.has(id)) return kept.get(id)!;
    const out = sourceVertexIds.length; kept.set(id, out); sourceVertexIds.push(id);
    for (const name of Object.keys(values)) values[name].push(...(name === 'surfaceUv' && generatedUv ? physicalUv(region, point(id), c) : source.attributes[name] ? read(source.attributes[name], id) : sample(region, point(id)).normal));
    return out;
  }
  function emit(q, attributes, normal, region: Region, c): number {
    const id = sourceVertexIds.length; sourceVertexIds.push(-1);
    values.position.push(...q.clone().applyMatrix4(inverseWorld).toArray());
    values.normal.push(...normal.clone().applyMatrix3(worldNormalToSource).normalize().toArray());
    for (const name of Object.keys(values)) if (name !== 'position' && name !== 'normal') values[name].push(...(name === 'surfaceUv' && generatedUv ? physicalUv(region, q, c) : attributes[name]));
    return id;
  }
  function triangle(a, b, c, region: Region, original = false) {
    if (!original && winding < 0) [b, c] = [c, b]; indices.push(a, b, c);
    const material = regions[region].material, last = groups.at(-1); if (last?.materialIndex === material) last.count += 3; else groups.push({ start: indices.length - 3, count: 3, materialIndex: material });
  }
  function strip(a: number[], b: number[], region: Region) { for (let c = 0; c < count; c++) { const n = c + 1; triangle(a[c], b[c], a[n], region); triangle(a[n], b[c], b[n], region); } }
  function fillet(name: string, previous: Region, next: Region): { start: number[]; end: number[] } {
    const edge = curves[name], emitted: number[][] = [];
    for (const [part, region] of [[0, previous], [1, previous], [1, next], [2, next]] as Array<[number, Region]>) {
      const ids: number[] = [];
      for (let c = 0; c <= count; c++) {
        const curve = edge[c % count], q = curve.points[part], a0 = sample(previous, curve.points[0]), a1 = sample(next, curve.points[2]), a = sample(region, q);
        const n0 = new THREE.Vector3().fromArray(a0.normal).applyMatrix3(sourceNormalToWorld).normalize(), n1 = new THREE.Vector3().fromArray(a1.normal).applyMatrix3(sourceNormalToWorld).normalize();
        const n = part === 0 ? n0 : part === 2 ? n1 : n0.add(n1).normalize();
        ids.push(emit(q, a, n, region, c));
      }
      rings.push({ edge: name, profilePoint: part, sourceFace: region, vertices: ids }); emitted.push(ids);
    }
    strip(emitted[0], emitted[1], previous); strip(emitted[2], emitted[3], next);
    return { start: emitted[0], end: emitted[3] };
  }
  const low = fillet('bottomOuter', 'bottom', 'outer'), high = fillet('topOuter', 'outer', 'rim'), lip = fillet('topInner', 'rim', 'inner');
  strip(low.end, high.start, 'outer'); strip(high.end, lip.start, 'rim');
  const innerFloor = ib.concat(ib[0]).map((id, c) => emitOriginal(id, 'inner', c)); strip(lip.end, innerFloor, 'inner');
  const bottomCentre = emitOriginal(bc, 'bottom'); for (let c = 0; c < count; c++) triangle(bottomCentre, low.start[c], low.start[c + 1], 'bottom');
  for (const t of regions.floor.triangles) triangle(...t.ids.map(id => emitOriginal(id, 'floor')) as [number, number, number], 'floor', true);
  if (indices.length / 3 !== before + count * 12 || sourceVertexIds.length > count * 15 + 16) return skip('tray-output-budget');
  const geometry = new THREE.BufferGeometry();
  for (const [name, array] of Object.entries(values)) {
    if (!array.every(Number.isFinite)) return skip('non-finite-tray-output');
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(array, source.attributes[name]?.itemSize ?? (name === 'normal' ? 3 : 2)));
  }
  geometry.setIndex(indices); if (source.groups.length) groups.forEach(g => geometry.addGroup(g.start, g.count, g.materialIndex));
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  const oldBox = new THREE.Box3(), oldLocal = new THREE.Box3(), newBox = new THREE.Box3(), worldPoints: any[] = [];
  for (const id of sourceIds) { oldBox.expandByPoint(point(id)); oldLocal.expandByPoint(vector.fromBufferAttribute(p, id)); }
  for (let i = 0; i < geometry.attributes.position.count; i++) { const q = new THREE.Vector3().fromBufferAttribute(geometry.attributes.position, i).applyMatrix4(world); newBox.expandByPoint(q); worldPoints.push(q); }
  let outwardBoundsExpansionMax = 0, inwardShrinkMax = 0, boundsDelta = 0, boundsDeltaWorld = 0;
  for (const side of ['min', 'max']) for (let c = 0; c < 3; c++) {
    const delta = newBox[side].getComponent(c) - oldBox[side].getComponent(c);
    outwardBoundsExpansionMax = Math.max(outwardBoundsExpansionMax, delta * (side === 'min' ? -1 : 1)); inwardShrinkMax = Math.max(inwardShrinkMax, delta * (side === 'min' ? 1 : -1));
    boundsDeltaWorld = Math.max(boundsDeltaWorld, Math.abs(delta)); boundsDelta = Math.max(boundsDelta, Math.abs(geometry.boundingBox[side].getComponent(c) - oldLocal[side].getComponent(c)));
  }
  const tolerance = Math.min(1e-6, worldRadius * .001), contains = insideTester(THREE, names.flatMap(name => regions[name].triangles.map(t => t.triangle)), tolerance);
  let outwardExpansionMax = outwardBoundsExpansionMax, sourceContainmentSamples = 0;
  function check(q) { sourceContainmentSamples++; outwardExpansionMax = Math.max(outwardExpansionMax, contains(q)); }
  for (let i = 0; i < worldPoints.length; i++) if (sourceVertexIds[i] < 0) check(worldPoints[i]);
  for (let i = 0; i < indices.length; i += 3) {
    const ids = indices.slice(i, i + 3), [a, b, c] = ids.map(id => worldPoints[id]);
    if (b.clone().sub(a).cross(c.clone().sub(a)).length() < 1e-20) return skip('degenerate-tray-output');
    if (ids.every(id => sourceVertexIds[id] >= 0)) continue;
    check(a.clone().add(b).add(c).multiplyScalar(1 / 3)); check(a.clone().add(b).multiplyScalar(.5)); check(b.clone().add(c).multiplyScalar(.5)); check(c.clone().add(a).multiplyScalar(.5));
  }
  if (outwardExpansionMax > tolerance) return skip('tray-source-containment', { outwardExpansionMax, sourceContainmentSamples, containedInSource: false });
  const radiusMin = Math.min(...allCurves.map(c => c.radius)), radiusMax = Math.max(...allCurves.map(c => c.radius));
  const report = { changed: true, shape: 'tray-rims', segments: 2, radiusSpace: 'world', radius: radiusMax, radiusWorld: radiusMax, radiusWorldMin: radiusMin, radiusWorldMax: radiusMax, requestedRadiusWorld: worldRadius,
    radiusApproximation: 'sampled-plan-corner-profile', trianglesBefore: before, trianglesAfter: indices.length / 3, trianglesAdded: indices.length / 3 - before,
    containedInSource: true, containmentBasis: 'actual-source-closed-solid', sourceContainmentTolerance: tolerance, sourceContainmentSamples, outwardExpansionMax, outwardBoundsExpansionMax, inwardShrinkMax, boundsDelta, boundsDeltaWorld,
    quantizationInsetWorld, fitResidualWorldMax: residualWorldMax, wallClearanceWorld: wallClearance, floorThicknessWorld: floorThickness, convexRingsBeveled: 3, concaveFloorJoinPreserved: true,
    sourceRimWindingCorrected: true, provenance: 'descriptor-params-placement-and-verified-source-rings', cacheHit: false };
  const tag = { version: 1, ...report, sourceRange: { indexStart: first, indexCount: entries }, sourceVertexIds, trayRings: rings, faces,
    textureCoordinates: { attribute: 'surfaceUv', generated: generatedUv, mapping: 'source-face-projection', uv0Preserved: !!source.attributes.uv },
    profileCircles: Object.entries(curves).flatMap(([edge, cs]) => cs.map((c, column) => ({ edge, column, centreLocal: c.centre.clone().applyMatrix4(inverseWorld).toArray(), radiusWorld: c.radius }))) };
  geometry.userData = { surfaceBevel: tag };
  return { changed: true, geometry, report, tag, consumed: [descriptor], consumedIndexRanges: [{ indexStart: first, indexCount: entries }] };
}
