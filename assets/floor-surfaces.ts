// The walking surface belongs to either the slab or one room. Use the same outline
// as the walls / lawn and the same opening loops as the upper slab extrusion.
// Splitting at the actual boundaries keeps narrow strips between rooms and voids.
import { perimeterEdges } from './house-geometry.js';
import { inR, mergeRects, slabOpenings } from './arch-plan.js';

type Rect = { x: number; z: number; w: number; d: number };
type Point = [number, number];

export function floorSurfaces(spec, lv, finishes: Map<any, any>, pits: Set<any>) {
  const fp: Rect[] = lv.footprint, ground = (lv.y || 0) <= 0.001;
  const edges = perimeterEdges(fp);
  const openings: Point[][] = slabOpenings(spec, lv) ?? (ground ? [] : (lv.voids || []).map(({ x, z, w, d }) =>
    [[x, z], [x + w, z], [x + w, z + d], [x, z + d]]));
  // At equal elevation the later room used to show through on top. A raised
  // platform always owns its footprint, even if a later flat room crosses it.
  const rooms = (lv.rooms || []).filter(r => r.bounds && !pits.has(r) && (finishes.has(r) || r.floorOffset > 0))
    .reverse().sort((a, b) => Math.max(0, b.floorOffset || 0) - Math.max(0, a.floorOffset || 0));
  const parts = new Map<any, Rect[]>();
  const slabs = (ground ? fp : [null]).map(() => ({ exposed: [] as Rect[], bottom: [] as Rect[], sides: [] as typeof edges }));
  // The raster outline can differ from the input footprint by up to half a cell.
  const slabAt = (x: number, z: number) => ground
    ? slabs[fp.findIndex(r => inR(x, z, r))] || slabs[fp.findIndex(r => inR(x, z, r, 0.051))]
    : slabs[0];
  if (ground) for (const e of edges) slabAt((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2).sides.push(e);

  const cuts = (a: number[]) => [...new Set(a)].sort((x, y) => x - y);
  const bounds: Rect[] = [...rooms.map(r => r.bounds), ...(ground ? fp : [])];
  const vertices = [...edges.flatMap(e => [e.a, e.b]), ...openings.flat()];
  const xs = cuts([...vertices.map(p => p[0]), ...bounds.flatMap(r => [r.x, r.x + r.w])]);
  const zs = cuts([...vertices.map(p => p[1]), ...bounds.flatMap(r => [r.z, r.z + r.d])]);
  for (let j = 1; j < zs.length; j++) {
    const z = (zs[j - 1] + zs[j]) / 2;
    // Crossings along this row alternate outside/inside, including courtyards
    // and detached wings. Openings are subtracted as a union.
    const crosses = (a: Point, b: Point) => (a[1] > z) !== (b[1] > z);
    const outline = edges.filter(e => crosses(e.a, e.b)).map(e => e.a[0]);
    const holes = openings.map(loop => loop.filter((p, k) => crosses(p, loop[(k + 1) % loop.length])).map(p => p[0]));
    for (let i = 1; i < xs.length; i++) {
      const x = (xs[i - 1] + xs[i]) / 2;
      const inside = (lines: number[]) => lines.filter(v => v > x).length % 2 === 1;
      if (!inside(outline) || holes.some(inside)) continue;
      const cell = { x: xs[i - 1], z: zs[j - 1], w: xs[i] - xs[i - 1], d: zs[j] - zs[j - 1] };
      if (cell.w < 1e-7 || cell.d < 1e-7) continue;
      const slab = slabAt(x, z);
      if (ground) slab.bottom.push(cell);
      const room = rooms.find(r => inR(x, z, r.bounds));
      if (!room) slab.exposed.push(cell);
      else {
        if (!parts.has(room)) parts.set(room, []);
        parts.get(room).push(cell);
      }
    }
  }
  for (const [room, cells] of parts) parts.set(room, mergeRects(cells));
  for (const slab of slabs) {
    slab.exposed = mergeRects(slab.exposed);
    slab.bottom = mergeRects(slab.bottom);
  }
  return { slabs, parts };
}

/** Keep the upper slab's sides and soffit intact. Only its upward cap is replaced.
 * Ground slabs share a bottom and rim as well, so rebuild those from the union. */
export function cutSlabTops(THREE, placed, y: number, { slabs, parts }: ReturnType<typeof floorSurfaces>) {
  // Structure builds this level's slabs immediately before the room finishes.
  const groups = placed.filter(o => o.userData.role === 'floor' && o.position.y === y && !o.userData.roomFinish).slice(-slabs.length);
  // Level visibility is shared by all its slab groups. Keep one copy of the
  // occupied area for joining stair landings and the decking built after us.
  if (groups.length) groups[0].userData.floorRects = mergeRects([
    ...slabs.flatMap(s => s.exposed),
    ...[...parts].filter(([room]) => !(room.floorOffset > 0)).flatMap(([, rects]) => rects)
  ]);
  groups.forEach((g, i) => {
    const mesh = g.children.find(m => m.isMesh && (m.geometry.type === 'BoxGeometry' || m.geometry.type === 'ExtrudeGeometry'));
    if (!mesh) return;
    const { exposed, bottom, sides } = slabs[i];
    const geo = mesh.geometry, pos: number[] = [];
    const quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (const { x, z, w, d } of exposed) quad([x, 0, z], [x, 0, z + d], [x + w, 0, z + d], [x + w, 0, z]);
    if (y <= 0.001) {
      const h = geo.parameters.height;
      for (const { x, z, w, d } of bottom) quad([x, -h, z], [x + w, -h, z], [x + w, -h, z + d], [x, -h, z + d]);
      for (const { a, b, side } of sides) {
        const [[x, z], [u, v]] = side === 'S' || side === 'W' ? [a, b] : [b, a];
        quad([x, -h, z], [u, -h, v], [u, 0, v], [x, 0, z]);
      }
    } else {
      const p = geo.attributes.position, n = geo.attributes.normal;
      for (let i = 0; i < p.count; i++) if (n.getY(i) < 0.99) pos.push(p.getX(i), p.getY(i), p.getZ(i));
    }
    // The kit maps the finish in world metres. Face-local UVs are unused.
    const shell = new THREE.BufferGeometry();
    shell.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    shell.translate(-g.position.x - mesh.position.x, -mesh.position.y, -g.position.z - mesh.position.z);
    shell.computeVertexNormals();
    mesh.geometry = shell;
    geo.dispose();
  });
}
