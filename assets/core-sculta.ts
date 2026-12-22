// Build-time Sculta solids, attached to the existing Core without replacing its
// materials, vent textures, power controls, internals or native pose transforms.
import { CORE_SCULTA_DATA, CORE_SCULTA_VERSION } from './core-sculta-data.js';

const built = new WeakMap<any, any>();
const geometries = new WeakMap<any, any>();
const clamp = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
const ease = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };

export function coreLidPose(amount: number) {
  const open = clamp(amount), lift = ease((open - .35) / .65);
  // Release the sheet by 1.5 mm before rearward travel; the cover then clears
  // the fixed rear plate instead of dragging its underside through that lip.
  return { open, y: .0015 * ease(open / .08) + .1235 * lift, z: (-.04 * ease((open - .08) / .27) - .05 * lift) || 0 };
}

function array(encoded: string, Type: any) {
  const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  return new Type(bytes.buffer);
}

export function coreScultaGeometry(THREE: any, name: 'front' | 'lid') {
  let cache = geometries.get(THREE);
  if (!cache) { cache = new Map(); geometries.set(THREE, cache); }
  if (cache.has(name)) return cache.get(name);
  const source = CORE_SCULTA_DATA[name], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(array(source.positions, Float32Array), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(array(source.normals, Float32Array), 3));
  g.setIndex(new THREE.BufferAttribute(array(source.indices, Uint16Array), 1));
  const positions = g.attributes.position, normals = g.attributes.normal, uv = new Float32Array(positions.count * 2);
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
    if (name === 'front') { uv[i * 2] = x / .232 + .5; uv[i * 2 + 1] = y / .09 + .5; }
    else if (Math.abs(normals.getY(i)) >= Math.abs(normals.getX(i))) { uv[i * 2] = x / .232 + .5; uv[i * 2 + 1] = .5 - z / .205; }
    else { uv[i * 2] = z / .205 + .5; uv[i * 2 + 1] = y / .09; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.name = `Core ${name} — Sculta ${CORE_SCULTA_VERSION}`;
  g.userData.coreSculta = { part: name, version: CORE_SCULTA_VERSION, watertight: true, nonManifoldEdges: 0 };
  g.computeBoundingBox(); g.computeBoundingSphere(); cache.set(name, g);
  return g;
}

/** Keep the original coverage-map coordinates at every physical point. Only
 * the opaque border is replaced by the actual rolled/thickened lid rim. */
function ventField(THREE: any, mesh: any) {
  const old = mesh.geometry, { width, height } = old.parameters;
  const frame = mesh.material.userData.corePerforation?.frame || (Math.abs(width - .232) < 1e-8 && Math.abs(height - .205) < 1e-8
    ? { l: .014, r: .014, t: .014, b: .022 } : { l: .010, r: .010, t: .010, b: .010 });
  const innerW = width - frame.l - frame.r, innerH = height - frame.t - frame.b;
  const g = new THREE.PlaneGeometry(innerW, innerH);
  g.translate((frame.l - frame.r) / 2, (frame.b - frame.t) / 2, 0);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / width + .5, p.getY(i) / height + .5);
  g.userData.coreVentLayout = { width, height, frame: { ...frame } };
  mesh.geometry = g;
}

/** Called once after the established enclosure refinement and before surface
 * enrichment/batching. The existing factory's live state object stays intact. */
export function applyCoreSculta(THREE: any, core: any, panel: any, requestDraw?: () => void) {
  if (built.has(core)) return built.get(core);
  const state = core.userData.core, body = core.getObjectByName('chassis');
  if (!body || !panel || Math.abs(state.W - .232) > 1e-8 || Math.abs(state.H - .09) > 1e-8 || Math.abs(state.D - .205) > 1e-8) throw new Error('Sculta geometry requires the canonical Core dimensions');
  const fields = body.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry' &&
    (Math.abs(o.geometry.parameters.width - state.W) < 1e-8 && Math.abs(o.geometry.parameters.height - state.D) < 1e-8 ||
      Math.abs(o.geometry.parameters.width - state.D) < 1e-8 && Math.abs(o.geometry.parameters.height - state.H) < 1e-8));
  if (fields.length !== 3) throw new Error('Sculta lid requires the three original Core vent fields');
  const seams = body.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry' && !o.material.map &&
    (Math.abs(o.geometry.parameters.width - .0012) < 1e-8 || Math.abs(o.geometry.parameters.height - .0012) < 1e-8));
  if (seams.length !== 5) throw new Error('Sculta lid requires the five original seam strips');

  panel.geometry = coreScultaGeometry(THREE, 'front'); panel.name = 'Core front panel (Sculta)';
  const cover = new THREE.Group(); cover.name = 'service lid';
  cover.userData.coreServiceLid = true; body.add(cover);
  for (const face of fields) { ventField(THREE, face); cover.add(face); }
  for (const seam of seams) cover.add(seam);
  const rim = new THREE.Mesh(coreScultaGeometry(THREE, 'lid'), panel.material);
  rim.name = 'rolled lid rim (Sculta)'; rim.castShadow = true; rim.receiveShadow = true;
  rim.userData.coreSurface = 'shell'; rim.userData.coreShadowCast = true; cover.add(rim);

  // These are the same existing port objects/materials. Their dark faces and
  // inserts now sit behind the cut lip instead of floating over painted metal.
  let recessedPorts = 0;
  for (const port of body.children) if (port.isGroup && port !== cover && Math.abs(port.position.z - (state.D / 2 + .0008)) < 1e-8 && port.children.some(o => o.isMesh && (o.geometry.type === 'PlaneGeometry' || o.geometry.type === 'RingGeometry'))) {
    for (const face of port.children) face.position.z -= .00085;
    port.userData.corePortRecess = .00085; recessedPorts++;
  }
  if (recessedPorts !== 4) throw new Error('Sculta front requires the four original USB/audio ports');
  let open = 0;
  state.setOpen = (value: number) => {
    const pose = coreLidPose(value); open = pose.open;
    cover.position.set(0, pose.y, pose.z); cover.updateMatrixWorld(true); requestDraw?.();
  };
  Object.defineProperty(state, 'open', { get: () => open, enumerable: true });
  state.setOpen(0);
  const report = { version: CORE_SCULTA_VERSION, frontTriangles: CORE_SCULTA_DATA.front.triangles, lidTriangles: CORE_SCULTA_DATA.lid.triangles,
    textureBytesAdded: 0, materialsAdded: 0, ventMapsPreserved: fields.length, recessedPorts, serviceLid: true };
  core.userData.coreSculta = report; built.set(core, report);
  return report;
}
