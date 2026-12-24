// Leaves for the photoreal homes: every faceted leaf cluster (site.ts: crowns, hedges, mounds, conifer boughs; world.ts: the street's
// crowns) keeps its place, size and tint, and trades its polyhedron for sprays of leaves on alpha-tested cards round a dark core.
// A cluster costs about the triangles it did. Drawn here on a canvas from a seed: no image from anywhere.
import { mulberry32 } from '../materials.js';

const BLOBS: Record<string, { cards: number; size: number; needle?: boolean; core: number }> = {
  'Leaves': { cards: 30, size: 1.05, core: .74 }, 'World · crowns': { cards: 15, size: 1.45, core: .80 }, 'Crown core': { cards: 0, size: 0, core: 1 }, 'Branch sprays': { cards: 9, size: 1.5, needle: true, core: .55 },
  'Plants (groundcover)': { cards: 60, size: 2.3, core: .8 }, 'Plants (daisy)': { cards: 60, size: 2.2, core: .8 }, 'Plants (bloom)': { cards: 60, size: 2.2, core: .8 }, 'Plants (hydrangea)': { cards: 190, size: 2.2, core: .84 },
  'Plants (shrub)': { cards: 190, size: 2.2, core: .84 }, 'Plants (spreading)': { cards: 220, size: 2.2, core: .84 }, 'Plants (columnar)': { cards: 420, size: 2.4, needle: true, core: .84 }, 'Plants (lavender)': { cards: 60, size: 2.2, needle: true, core: .8 }, 'Plants (sedum)': { cards: 50, size: 2.2, core: .85 },
};

function spray(THREE: any, needle: boolean, S: number) {
  const r = mulberry32(needle ? 77123 : 40961), make = () => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true })!; return x; }, col = make(), mask = make();
  col.fillStyle = '#7d8278'; col.fillRect(0, 0, S, S); mask.fillStyle = '#000'; mask.fillRect(0, 0, S, S);
  const both = (f: (x: CanvasRenderingContext2D, m: boolean) => void) => { f(col, false); f(mask, true); };
  const leaf = (x: number, y: number, a: number, l: number, w: number, shade: number, warm: number) => both((c, m) => {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w, -l * .25, w * .9, -l * .7, 0, -l); c.bezierCurveTo(-w * .9, -l * .7, -w, -l * .25, 0, 0);
    if (m) { c.fillStyle = '#fff'; c.fill(); } else {
      const v = (k: number) => { const s = Math.min(255, shade * k); return `rgb(${s * (1 + warm)},${s},${s * (1 - warm * 1.4)})`; }, g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, v(.86)); g.addColorStop(.48, v(1.02)); g.addColorStop(.52, v(.80)); g.addColorStop(1, v(.97));
      c.fillStyle = g; c.fill(); c.strokeStyle = v(1.18); c.lineWidth = Math.max(.6, l * .022); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -l * .94); c.stroke(); c.lineWidth *= .5; for (let k = 1; k < 6; k++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -l * k * .15); c.lineTo(s * w * .6, -l * (k * .15 + .12)); c.stroke(); }
    } c.restore(); });
  const twig = (x0: number, y0: number, x1: number, y1: number, w: number) => both((c, m) => { c.strokeStyle = m ? '#fff' : '#6a5a49'; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); });
  const u = S / 512;
  if (needle) for (let b = 0; b < 15; b++) {
    const t = b / 15, side = b % 2 ? 1 : -1, y = S * (.94 - t * .82), a = side * (1.0 - t * .75) * (.85 + r() * .3), l = S * (.42 - t * .26) * (.85 + r() * .3), x1 = S / 2 + Math.sin(a) * l, y1 = y - Math.cos(a) * l;
    if (!b) twig(S / 2, S, S / 2, S * .04, 5 * u); twig(S / 2, y, x1, y1, 2.4 * u);
    for (let k = 0; k < 46; k++) { const q = .06 + .94 * k / 46, s = k % 2 ? 1 : -1; leaf(S / 2 + (x1 - S / 2) * q, y + (y1 - y) * q, a + s * (.55 + r() * .35), (30 + 14 * r()) * u * (1.1 - q * .4), 3.2 * u, 128 + 95 * r(), .05 * r()); }
  } else for (let layer = 0; layer < 3; layer++) for (let b = 0; b < 8; b++) {
    // three layers of twigs from the middle, dark ones under: the spray has depth before any light falls on it
    const a = (b + r() * .7 + layer * .33) / 8 * Math.PI * 2, L = S * (.30 + .17 * r()) * (1 - layer * .16), x1 = S / 2 + Math.cos(a) * L, y1 = S / 2 + Math.sin(a) * L; twig(S / 2, S / 2, x1, y1, 2.6 * u);
    for (let k = 0; k < 7; k++) { const q = .22 + .78 * k / 6, s = k % 2 ? 1 : -1, l = (46 + 26 * r()) * u * (1.08 - .25 * q); leaf(S / 2 + (x1 - S / 2) * q, S / 2 + (y1 - S / 2) * q, a + Math.PI / 2 + (k === 6 ? 0 : s * (.6 + r() * .5)), l, l * (.30 + .1 * r()), (88 + layer * 40) * (.84 + .36 * r()), .10 * (r() - .3)); }
  }
  const A = col.getImageData(0, 0, S, S).data, B = mask.getImageData(0, 0, S, S).data, out = new Uint8Array(S * S * 4); for (let i = 0; i < out.length; i += 4) { out[i] = A[i]; out[i + 1] = A[i + 1]; out[i + 2] = A[i + 2]; out[i + 3] = B[i]; }
  // the middle stays solid: the dark core of a cluster is drawn from this one texel
  const mid = (S / 2 * S + S / 2) * 4; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const o = mid + (y * S + x) * 4; out[o] = out[o + 1] = out[o + 2] = 120; out[o + 3] = 255; }
  const t = new THREE.DataTexture(out, S, S, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.name = `photoreal.${needle ? 'needles' : 'leaves'}`; t.needsUpdate = true; return t;
}

/** cards scattered over a cluster's own surface, each a spray of leaves, round the cluster itself drawn small and dark */
function leafy(THREE: any, geo: any, cards: number, size: number, coreK: number, seed: number) {
  const src = geo.index ? geo.toNonIndexed() : geo, p = src.attributes.position.array, vc = src.attributes.color?.array, n = p.length / 9, r = mulberry32(seed), acc = new Float32Array(n); let total = 0;
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3(), mid = new THREE.Vector3(), q = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) { A.fromArray(p, i * 9); B.fromArray(p, i * 9 + 3); C.fromArray(p, i * 9 + 6); N.subVectors(B, A).cross(U.subVectors(C, A)); total += N.length() / 2; acc[i] = total; }
  const edge = Math.sqrt(total / n);   // a facet's own size: a merged bush of many clusters gets leaves to the cluster's scale, not the bush's
  for (let i = 0; i < n; i++) {
    A.fromArray(p, i * 9); B.fromArray(p, i * 9 + 3); C.fromArray(p, i * 9 + 6); N.subVectors(B, A).cross(U.subVectors(C, A)).normalize(); const inset = coreK >= 1 ? 0 : edge * (1 - coreK) * 2.2;
    for (let k = 0; k < 3; k++) { const o = (i * 3 + k) * 3, s = coreK >= 1 ? 1 : .42; pos.push(p[o] - N.x * inset, p[o + 1] - N.y * inset, p[o + 2] - N.z * inset); nor.push(N.x, N.y, N.z); uv.push(.5, .5); col.push(...(vc ? [vc[o] * s, vc[o + 1] * s, vc[o + 2] * s] : [s, s, s])); }
  }
  for (let c = 0; c < cards; c++) {
    const at = (c + r()) / cards * total; let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (acc[m] < at) lo = m + 1; else hi = m; }
    A.fromArray(p, lo * 9); B.fromArray(p, lo * 9 + 3); C.fromArray(p, lo * 9 + 6); N.subVectors(B, A).cross(U.subVectors(C, A)).normalize(); let a = r(), b = r(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    mid.copy(A).addScaledVector(U.subVectors(B, A), a).addScaledVector(U.subVectors(C, A), b);
    // the card leans half out of the surface, spun at random; its light comes from the cluster's own outward direction
    T.set(r() - .5, r() - .5, r() - .5).addScaledVector(N, .55).normalize(); U.set(r() - .5, r() - .5, r() - .5).cross(T).normalize(); const s = edge * size * (.8 + .5 * r()), shade = .86 + .3 * r(), o = lo * 9, tone = vc ? [vc[o] * shade, vc[o + 1] * shade, vc[o + 2] * shade] : [shade, shade, shade];
    const quad = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (const [x, y] of quad) { q.copy(mid).addScaledVector(U, x * s).addScaledVector(T, y * s + s * .25); pos.push(q.x, q.y, q.z); const m = q.clone().sub(mid).multiplyScalar(.55 / s).add(N).addScaledVector(up, .25).normalize(); nor.push(m.x, m.y, m.z); uv.push(x * .5 + .5, y * .5 + .5); col.push(...tone); }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v, w] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]] as any[]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, w)); return g;
}

export function createFoliage(THREE: any, scene: any, { small = false } = {}) {
  const tex: any = {}, geos = new Map<string, any>(), was: any[] = [], mats = new Map<any, any>(), report = { meshes: 0, clusters: 0, trisBefore: 0, trisAfter: 0 }; let seed = 1;
  scene.traverse((o: any) => {
    const kind = o.isInstancedMesh && BLOBS[o.name]; if (!kind || !o.material?.isMeshStandardMaterial) return;
    const key = `${o.geometry.uuid}:${o.name}`, per = (g: any) => (g.index ? g.index.count : g.attributes.position.count) / 3; let g = geos.get(key);
    if (!g) { let src = o.geometry; if (o.name === 'World · crowns' || o.name === 'Crown core') src = new THREE.IcosahedronGeometry(1, o.name === 'Crown core' ? 1 : 0); g = leafy(THREE, src, Math.round(kind.cards * (small ? .6 : 1)), kind.size * (small ? 1.25 : 1) * (o.name === 'World · crowns' ? .55 : 1), kind.core, seed++); geos.set(key, g); }
    report.meshes++; report.clusters += o.count; report.trisBefore += per(o.geometry) * o.count; report.trisAfter += per(g) * o.count; was.push({ o, geometry: o.geometry }); o.geometry = g; o.boundingSphere = o.boundingBox = null;
    const m = o.material; if (mats.has(m)) return; const n = kind.needle ? 'needle' : 'broad', core = o.name === 'Crown core';
    mats.set(m, { map: m.map, alphaTest: m.alphaTest, alphaToCoverage: m.alphaToCoverage, side: m.side, flatShading: m.flatShading, vertexColors: m.vertexColors, roughness: m.roughness, onBeforeCompile: m.onBeforeCompile, customProgramCacheKey: m.customProgramCacheKey, color: m.color.clone() });
    m.flatShading = false; m.vertexColors = true; m.roughness = .72; if (!core) { m.map = tex[n] ||= spray(THREE, !!kind.needle, small ? 256 : 512); m.alphaTest = .42; m.alphaToCoverage = true; m.side = THREE.DoubleSide; m.color.multiplyScalar(2.5); }
    m.customProgramCacheKey = () => `pr-leaf${core ? 'c' : ''}`;
    m.onBeforeCompile = (s: any) => { s.fragmentShader = s.fragmentShader
      // a leaf card is lit as part of its cluster, whichever face is seen; the light that comes through a leaf warms its far side
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <alphatest_fragment>', core ? '#include <alphatest_fragment>' : 'vec2 leafPx = vMapUv * vec2(textureSize(map, 0)); float leafLod = max(0., .5 * log2(max(dot(dFdx(leafPx), dFdx(leafPx)), dot(dFdy(leafPx), dFdy(leafPx))))); diffuseColor.a *= 1. + leafLod * .28;\n#include <alphatest_fragment>')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\nreflectedLight.directDiffuse += ${core ? '0.' : '1.'} * diffuseColor.rgb * vec3(1.05, 1., .45) * directionalLights[0].color * pow(max(0., dot(normalize(vViewPosition), -directionalLights[0].direction)), 2.) * .06;\n#endif`); };
    m.needsUpdate = true;
  });
  return { report, dispose() { for (const { o, geometry } of was) { o.geometry = geometry; o.boundingSphere = o.boundingBox = null; } for (const [m, s] of mats) { const { color, ...rest } = s; Object.assign(m, rest); m.color.copy(color); m.needsUpdate = true; } for (const g of geos.values()) g.dispose(); for (const t of Object.values(tex) as any[]) t.dispose(); } };
}
