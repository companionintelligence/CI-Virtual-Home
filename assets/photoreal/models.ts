// The photoreal homes' furniture and joinery, authored in Sculta (assets/models/photoreal-sculta, cooked offline by
// scripts/photoreal/cook-models.mts) and swapped in for the kit's boxes before the home is batched. Live player only.
//
// A swap keeps the home's own material for each role, so a sofa stays the colour the home gave it, and keeps what is not furniture
// (the television, the bath's water, a pot). A size nobody authored is left as it was built. `?no=models` leaves them all.
import { addSurfaceTangents } from '../surface-tangents.js';

// literal specifiers: portal:build follows them, and a home loads only its own models
const MODELS: Record<string, () => Promise<any>> = {
  lakecabin: () => import('./models-lakecabin.js'),
  mesamariposa: () => import('./models-mesamariposa.js'),
};
export const loadModels = (house: string): Promise<Record<string, any[]> | null> => (MODELS[house] ? MODELS[house]().then(m => m.MODELS, () => null) : Promise.resolve(null));

const bytes = (s: string) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
function geometryOf(THREE: any, part: any) {
  const q = new Uint16Array(bytes(part.p)), o = new Int16Array(bytes(part.n)), t = new Int16Array(bytes(part.u)), n = q.length / 3;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2);
  for (let k = 0; k < n; k++) {
    for (let c = 0; c < 3; c++) P[k * 3 + c] = part.lo[c] + q[k * 3 + c] / 65535 * part.size[c];
    let x = o[k * 2] / 32767, z = o[k * 2 + 1] / 32767; const y = 1 - Math.abs(x) - Math.abs(z), f = Math.max(0, -y);
    x -= Math.sign(x) * f; z -= Math.sign(z) * f; const l = Math.hypot(x, y, z) || 1;
    N[k * 3] = x / l; N[k * 3 + 1] = y / l; N[k * 3 + 2] = z / l; U[k * 2] = t[k * 2] / 1e4; U[k * 2 + 1] = t[k * 2 + 1] / 1e4;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('surfaceUv', new THREE.BufferAttribute(U.slice(), 2));
  g.setIndex(new THREE.BufferAttribute(part.wide ? new Uint32Array(bytes(part.i)) : new Uint16Array(bytes(part.i)), 1));
  addSurfaceTangents(THREE, g);
  return g;
}

type Mesh = any;
interface Swap { id: string; give: Record<string, any>; gone: Mesh[]; at?: number[]; turn?: number[] }
const mm = (v: number) => Math.round(v * 1000);

export function applyModels(THREE: any, scene: any, models: Record<string, any[]>) {
  const made = new Map<string, any[]>(), report = { swapped: 0, triangles: 0, missing: [] as string[] };
  const own = (color: string, metalness: number, roughness: number, name: string) => { const m = new THREE.MeshStandardMaterial({ color, metalness, roughness }); m.name = name; return m; };
  const brass = own('#a98445', 1, .30, 'photoreal brass'), glaze = own('#efece4', 0, .10, 'photoreal glaze'), iron = own('#3a3733', .85, .42, 'photoreal iron');
  const box = (root: any, m: Mesh) => { m.updateWorldMatrix(true, false); return new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(root.matrixWorld.clone().invert().multiply(m.matrixWorld)); };
  const role = (all: Mesh[], r: string) => all.filter(m => m.userData.role === r);
  const pillow = (root: any, m: Mesh): Swap => { const b = box(root, m), c = b.getCenter(new THREE.Vector3()); return { id: 'pillow', give: { fabric: m.material }, gone: [m], at: [c.x, c.y, c.z], turn: [-.30, c.x > 0 ? -.28 : .28, .10] }; };

  // what each kind of furniture becomes: the model, the home's material for each of its roles, and the meshes it stands in for
  const seating = (root: any, all: Mesh[]): Swap[] => {
    const [frame] = role(all, 'upholstery'), [cushion] = role(all, 'cushion'), [legs] = role(all, 'legs'), [throwPillow] = role(all, 'pillow'); if (!frame || !cushion || !legs) return [];
    const w = box(root, frame).getSize(new THREE.Vector3()).x;
    return [{ id: `sofa-${mm(w)}`, give: { frame: frame.material, seat: cushion.material, seat_welt: cushion.material, back: cushion.material, wood: legs.material }, gone: [frame, cushion, legs] }, ...(throwPillow ? [pillow(root, throwPillow)] : [])];
  };
  const RULES: Record<string, (root: any, all: Mesh[]) => Swap[]> = {
    sofa: seating, loveseat: seating,
    'chesterfield-sofa': (root, all) => { const last = all[all.length - 1], hide = all[0].material, seat = all.find(m => m.userData.surfaceRole === 'leather' && m.material !== hide)?.material || hide, feet = all.find(m => m.geometry.type === 'SphereGeometry');
      return [{ id: 'chesterfield', give: { leather_back: hide, leather_arms: hide, leather_frame: hide, leather_seat: seat, leather_welt: seat, metal_nails: brass, wood: feet.material }, gone: all.filter(m => m !== last) }, pillow(root, last)]; },
    'coffee-table': (_, all) => (all.length === 5 ? [{ id: 'coffee-table', give: { top: all[0].material, wood: all[1].material }, gone: all }] : []),
    'lowboy-dresser': (_, all) => [{ id: 'lowboy-dresser', give: { wood: all[0].material, wood_front: all[1].material, metal: brass }, gone: all }],
    armoire: (_, all) => (all.length > 9 ? [{ id: 'armoire', give: { paint: all[4].material, paint_front: all[6].material, paint_panel: all[9].material, metal: brass }, gone: all }] : []),
    'tv-stand': (_, all) => { const set = new Set([all[0].material, all[4].material, all[7].material]); return [{ id: 'tv-stand', give: { metal: all[0].material, wood: all[4].material, wood_front: all[7].material }, gone: all.filter(m => set.has(m.material)) }]; },
    'clawfoot-tub': (root, all) => { const water = all.find(m => m.material.roughness < .1), metal = all.find(m => m.material.metalness > .5); return [{ id: 'clawfoot-tub', give: { ceramic: glaze, metal: metal?.material || iron }, gone: all.filter(m => m !== water && box(root, m).max.y < .72) }]; },
    'fiddle-leaf': (_, all) => [{ id: 'fiddle-leaf', give: { wood: all[2].material, leaf_a: all[3].material, leaf_b: all[3].material, leaf_c: all[3].material }, gone: all.slice(2) }],
  };
  const doorSwap = (root: any, all: Mesh[]): Swap[] => {
    const d = root.userData.door, side = d.hinge === 'right' ? -1 : 1, handle = all.find(m => m.geometry.type === 'CylinderGeometry'), out: Swap[] = [];
    if (handle) out.push({ id: 'door-handle', give: { metal: brass }, gone: [handle], at: [side * (d.w - .062), box(root, handle).getCenter(new THREE.Vector3()).y, 0], turn: [0, side < 0 ? Math.PI : 0, 0] });
    const leaf = all.filter(m => m !== handle);
    if ((d.leaf === 'single' || d.leaf === 'double') && leaf[0]?.geometry.type === 'BoxGeometry') out.push({ id: `door-${mm(d.w)}x${mm(d.h)}`, give: { paint: leaf[0].material, paint_panel: leaf[0].material }, gone: leaf, turn: [0, side < 0 ? Math.PI : 0, 0] });
    return out;
  };

  const jobs: [any, Swap[]][] = [];
  scene.updateMatrixWorld(true);
  scene.traverse((o: any) => {
    if (o.userData.core) return;
    const rule = o.userData.door ? doorSwap : !o.parent?.userData.itemType && RULES[o.userData.itemType]; if (!rule) return;
    const all: Mesh[] = []; o.traverse((m: any) => { if (m.isMesh && !m.isInstancedMesh) all.push(m); }); if (!all.length) return;
    try { jobs.push([o, rule(o, all)]); } catch { report.missing.push(String(o.userData.itemType || 'door')); }
  });
  for (const [root, swaps] of jobs) for (const s of swaps) {
    if (!models[s.id]) { report.missing.push(s.id); continue; }
    if (!made.has(s.id)) made.set(s.id, models[s.id].map(p => ({ role: p.role, geometry: geometryOf(THREE, p) })));
    const first = s.gone[0], group = new THREE.Group(); group.name = `Sculta ${s.id}`;
    if (s.at) group.position.fromArray(s.at); if (s.turn) group.rotation.set(s.turn[0], s.turn[1], s.turn[2], 'YXZ');
    for (const p of made.get(s.id)!) {
      const material = s.give[p.role] || first.material;
      // some of the kit's cloth multiplies in a vertex colour; without the attribute it reads as black
      if (material.vertexColors && !p.geometry.attributes.color) p.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.geometry.attributes.position.count * 3).fill(1), 3));
      const mesh = new THREE.Mesh(p.geometry, material);
      mesh.name = `Sculta ${s.id} ${p.role}`; mesh.castShadow = mesh.receiveShadow = true; mesh.layers.mask = first.layers.mask; group.add(mesh); report.triangles += p.geometry.index.count / 3;
    }
    for (const m of s.gone) m.removeFromParent();
    root.add(group); report.swapped++;
  }
  scene.updateMatrixWorld(true);
  return report;
}
