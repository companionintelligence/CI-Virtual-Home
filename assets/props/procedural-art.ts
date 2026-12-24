// Ten reusable print compositions, made entirely from coloured triangles.
// One mesh/material per framed piece: no canvas, image, texture, light or animation.
export const PROCEDURAL_ART_STYLES = ['contour-hills', 'botanical-branch', 'colour-arches', 'tidal-lines', 'stone-balance',
  'sun-study', 'paper-cut', 'city-blocks', 'orbital', 'woven-grid'] as const;
export type ProceduralArtStyle = typeof PROCEDURAL_ART_STYLES[number];
const materials = new WeakMap<any, any>();
type Point = [number, number];

export function createProceduralArt(it: any, { THREE, group, colors, hex, mix }: any) {
  const w = it.w || .8, h = it.h || .6, cy = it.y === undefined ? 1.5 : 0;
  const style = PROCEDURAL_ART_STYLES.includes(it.artStyle) ? it.artStyle : PROCEDURAL_ART_STYLES[0];
  const positions: number[] = [], pigments: number[] = [];
  const paper = mix(colors.linen, 0xfffaf0, .72), ink = mix(colors.wood, 0x152028, .74);
  const palette = [paper, colors.accent, mix(colors.fabric, paper, .12), mix(colors.fabric2, paper, .08), mix(colors.wood, paper, .28), ink];
  const colour = (c: number) => new THREE.Color(c).toArray();
  const tri = (a, b, c, tone) => { positions.push(...a, ...b, ...c); const rgb = colour(tone); pigments.push(...rgb, ...rgb, ...rgb); };
  const quad = (a, b, c, d, tone) => { tri(a, b, c, tone); tri(a, c, d, tone); };
  const frame = it.frame ? hex(it.frame) : mix(colors.wood, ink, .18);
  // A shallow frame with a 4 mm chamfer, all in the same coloured mesh.
  const z0 = 0, z1 = .024, z2 = .028, inset = .004, border = Math.min(.028, w * .045, h * .045);
  const corners = (x, y, z) => [[-x, cy - y, z], [x, cy - y, z], [x, cy + y, z], [-x, cy + y, z]];
  const back = corners(w / 2, h / 2, z0), edge = corners(w / 2, h / 2, z1), front = corners(w / 2 - inset, h / 2 - inset, z2), inner = corners(w / 2 - border, h / 2 - border, z2);
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; quad(back[k], back[n], edge[n], edge[k], frame); quad(edge[k], edge[n], front[n], front[k], frame); quad(front[k], front[n], inner[n], inner[k], frame); }
  quad(back[3], back[2], back[1], back[0], frame);
  const cw = w - border * 2, ch = h - border * 2;
  // Coordinates below are a unit print. Clip ink to its paper before triangulating.
  const clip = (points: Point[]) => {
    let p = points;
    for (const [axis, bound, sign] of [[0, .035, 1], [0, .965, -1], [1, .035, 1], [1, .965, -1]]) {
      const out: Point[] = []; if (!p.length) break;
      let a = p[p.length - 1], da = (a[axis] - bound) * sign;
      for (const b of p) { const db = (b[axis] - bound) * sign; if ((da < 0) !== (db < 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } if (db >= 0) out.push(b); a = b; da = db; }
      p = out;
    }
    return p;
  };
  let layer = 0;
  const polygon = (points: Point[], tone: number) => {
    const pts = clip(points); if (pts.length < 3) return;
    const contour = pts.map(p => new THREE.Vector2(...p));
    const triangles = THREE.ShapeUtils.triangulateShape(contour, []), z = z2 + .0008 + layer++ * .00008;
    const vertex = (p: Point) => [(p[0] - .5) * cw, cy + (p[1] - .5) * ch, z];
    for (const [a, b, c] of triangles) tri(vertex(pts[a]), vertex(pts[b]), vertex(pts[c]), tone);
  };
  const rect = (x, y, width, height, tone) => polygon([[x, y], [x + width, y], [x + width, y + height], [x, y + height]], tone);
  const ellipse = (x, y, rx, ry, tone, angle = 0) => polygon(Array.from({ length: 24 }, (_, i) => {
    const a = i * Math.PI / 12, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
    return [x + u * Math.cos(angle) - v * Math.sin(angle), y + u * Math.sin(angle) + v * Math.cos(angle)] as Point;
  }), tone);
  const stroke = (points: Point[], width: number, tone: number) => {
    for (let i = 1; i < points.length; i++) { const a = points[i - 1], b = points[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (!l) continue;
      const x = -dy / l * width / 2, y = dx / l * width / 2;
      polygon([[a[0] + x, a[1] + y], [a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y]], tone);
    }
  };
  // The paper is inset below every ink layer, avoiding coplanar overlaps.
  quad([-.5 * cw, cy - .5 * ch, z2 + .0004], [.5 * cw, cy - .5 * ch, z2 + .0004], [.5 * cw, cy + .5 * ch, z2 + .0004], [-.5 * cw, cy + .5 * ch, z2 + .0004], paper);
  const p = palette;
  if (style === 'contour-hills') {
    ellipse(.72, .74, .12, .12, p[1]);
    for (let j = 2; j >= 0; j--) polygon([[0, 0], [1, 0], ...Array.from({ length: 17 }, (_, i) => [1 - i / 16, .26 + j * .135 + Math.sin(i / 16 * Math.PI * 1.5 + j) * .065] as Point)], p[4 - j]);
  } else if (style === 'botanical-branch') {
    stroke([[.45, .13], [.5, .48], [.58, .87]], .014, p[5]);
    for (let i = 0; i < 6; i++) { const y = .27 + i * .095, side = i % 2 ? 1 : -1, x = .46 + i * .016;
      polygon([[x, y], [x + side * .2, y + .035], [x + side * .25, y + .17], [x + side * .06, y + .14]], p[i % 2 ? 1 : 3]);
    }
  } else if (style === 'colour-arches') {
    for (let j = 0; j < 4; j++) { const r = .4 - j * .085; polygon([[.5 - r, .12], [.5 + r, .12], ...Array.from({ length: 17 }, (_, k) => [.5 + Math.cos(k / 16 * Math.PI) * r, .5 + Math.sin(k / 16 * Math.PI) * r] as Point)], p[(j + 1) % 5]); }
  } else if (style === 'tidal-lines') {
    for (let j = 0; j < 7; j++) stroke(Array.from({ length: 19 }, (_, i) => [.1 + i / 18 * .8, .17 + j * .105 + Math.sin(i / 18 * Math.PI * 2 + j * .5) * .035] as Point), j === 3 ? .023 : .011, p[j % 3 + 1]);
  } else if (style === 'stone-balance') {
    rect(.15, .13, .7, .012, p[5]); ellipse(.5, .24, .25, .095, p[4]); ellipse(.56, .43, .18, .12, p[2], -.2); ellipse(.47, .67, .125, .12, p[1], .3);
  } else if (style === 'sun-study') {
    ellipse(.5, .54, .19, .22, p[1]);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; stroke([[.5 + Math.cos(a) * .27, .54 + Math.sin(a) * .3], [.5 + Math.cos(a) * .34, .54 + Math.sin(a) * .38]], .009, p[4]); }
    rect(.15, .13, .7, .035, p[5]);
  } else if (style === 'paper-cut') {
    polygon([[.13, .15], [.52, .15], [.35, .61], [.12, .75]], p[2]); polygon([[.55, .14], [.87, .3], [.77, .79], [.5, .58]], p[1]); ellipse(.6, .78, .14, .11, p[4]); rect(.12, .82, .2, .025, p[5]);
  } else if (style === 'city-blocks') {
    for (let i = 0; i < 6; i++) rect(.1 + i * .135, .17, .105, [.25, .48, .36, .62, .4, .28][i], p[i % 4 + 1]);
    ellipse(.23, .78, .06, .065, p[1]); rect(.08, .13, .84, .018, p[5]);
  } else if (style === 'orbital') {
    for (let j = 0; j < 3; j++) stroke(Array.from({ length: 33 }, (_, k) => { const a = k / 32 * Math.PI * 2, x = Math.cos(a) * (.32 - j * .03), y = Math.sin(a) * (.22 - j * .035), r = j * .65; return [.5 + x * Math.cos(r) - y * Math.sin(r), .5 + x * Math.sin(r) + y * Math.cos(r)] as Point; }), .009, p[j + 2]);
    ellipse(.64, .68, .075, .085, p[1]); ellipse(.33, .36, .025, .03, p[5]);
  } else {
    for (let j = 0; j < 6; j++) { rect(.14 + j * .125, .13, .028, .74, p[j % 2 ? 1 : 4]); rect(.12, .15 + j * .126, .76, .025, p[j % 2 ? 3 : 2]); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(pigments, 3)); geometry.computeVertexNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  let material = materials.get(THREE);
  if (!material) { material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .92, metalness: 0 }); material.name = 'Paper and pigment (vertex colours)'; material.userData.explicit = true; material.userData.proceduralArt = true; materials.set(THREE, material); }
  const mesh = new THREE.Mesh(geometry, material); mesh.name = `Print: ${style}`; mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.proceduralArt = true;
  const g = group('Procedural Wall Art'); g.userData.artStyle = style; g.add(mesh); return g;
}
