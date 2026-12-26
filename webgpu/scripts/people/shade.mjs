// What the light of a room cannot know about a body: how deep each corner lies between folds, collar and chin, and whether it is skin, hair or an eye.
import { JOINTS } from './rig.mjs';

/** Metres that a thing keeps light off its neighbours, and the directions that are looked in. */
const REACH = 0.3, LOOKS = 96;
/** Unit vectors around the normal, each as likely as the light from there counts. */
const AROUND = Array.from({ length: LOOKS }, (_, i) => { const u = (i + 0.5) / LOOKS, a = i * 2.399963, r = Math.sqrt(u); return [r * Math.cos(a), Math.sqrt(1 - u), r * Math.sin(a)]; });

/** Boxes within boxes around triangles. */
function tree(at, triangles) {
  const faces = Array.from({ length: triangles.length / 3 }, (_, i) => { const [a, b, c] = [0, 1, 2].map((k) => at[triangles[i * 3 + k]]); return { a, b, c, min: a.map((v, k) => Math.min(v, b[k], c[k])), max: a.map((v, k) => Math.max(v, b[k], c[k])) }; });
  const part = (list) => {
    const min = [0, 1, 2].map((k) => Math.min(...list.map((f) => f.min[k]))), max = [0, 1, 2].map((k) => Math.max(...list.map((f) => f.max[k])));
    if (list.length <= 6) return { min, max, list };
    const k = [0, 1, 2].reduce((m, i) => (max[i] - min[i] > max[m] - min[m] ? i : m), 0), sorted = [...list].sort((p, q) => p.min[k] + p.max[k] - q.min[k] - q.max[k]), half = sorted.length >> 1;
    return { min, max, sides: [part(sorted.slice(0, half)), part(sorted.slice(half))] };
  };
  return part(faces);
}
/** Metres along a ray to the first triangle, or `far`. */
function first(node, o, d, far) {
  let near = 1e-3, end = far;
  for (let k = 0; k < 3; k++) { const p = (node.min[k] - o[k]) / d[k], q = (node.max[k] - o[k]) / d[k]; near = Math.max(near, Math.min(p, q)); end = Math.min(end, Math.max(p, q)); }
  if (near > end) return far;
  if (node.sides) return first(node.sides[1], o, d, first(node.sides[0], o, d, far));
  for (const { a, b, c } of node.list) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], p = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], det = e[0] * p[0] + e[1] * p[1] + e[2] * p[2];
    if (Math.abs(det) < 1e-12) continue;
    const t = [o[0] - a[0], o[1] - a[1], o[2] - a[2]], u = (t[0] * p[0] + t[1] * p[1] + t[2] * p[2]) / det, q = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det, away = (f[0] * q[0] + f[1] * q[1] + f[2] * q[2]) / det;
    if (u >= 0 && v >= 0 && u + v <= 1 && away > 2e-3 && away < far) far = away;
  }
  return far;
}

/** For every corner of a body, from 0 to 1. Arms stand out to the sides at rest, so nothing here depends on how somebody holds them. */
export function shadeOf({ at, normal, uv, cell, joints, weights, triangles }, colorOf) {
  const solid = []; for (let i = 0; i < triangles.length; i += 3) if (cell[triangles[i]] !== 'hair') solid.push(...triangles.subarray(i, i + 3));
  const root = tree(at, solid), known = new Map();
  const ao = at.map((p, i) => {
    const n = normal[i], key = [...p, ...n].map((v) => v.toFixed(3)).join();
    if (known.has(key)) return known.get(key);
    const side = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = [n[1] * side[2] - n[2] * side[1], n[2] * side[0] - n[0] * side[2], n[0] * side[1] - n[1] * side[0]], l = Math.hypot(...u), a = u.map((v) => v / l), b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], from = p.map((v, k) => v + n[k] * 0.002);
    let open = 0;
    for (const [x, y, z] of AROUND) { const d = [0, 1, 2].map((k) => a[k] * x + n[k] * y + b[k] * z || 1e-9), away = first(root, from, d, REACH); open += (away / REACH) ** 0.6; }
    known.set(key, open / LOOKS);
    return open / LOOKS;
  });
  const bound = (i, names) => joints[i].reduce((s, j, k) => s + (names.test(JOINTS[j].name) ? weights[i][k] / 255 : 0), 0);
  const eye = at.map((_, i) => (cell[i] === 'head' && bound(i, /^eye/) > 0.6 ? 1 : 0)), hair = at.map((_, i) => (cell[i] === 'hair' ? 1 : 0));
  // Skin is what has the color of the cheeks and the nose. Hands and faces can have it anywhere, sleeves and trousers of the same color cannot.
  const middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1], color = at.map((_, i) => (cell[i] === 'hair' ? null : colorOf(cell[i], uv[i]))), face = at.flatMap((p, i) => (cell[i] === 'head' && !eye[i] && normal[i][2] > 0.55 && bound(i, /^head$/) > 0.9 ? [i] : [])), low = Math.min(...face.map((i) => at[i][1])), high = Math.max(...face.map((i) => at[i][1]));
  const tone = (c) => { const sum = c[0] + c[1] + c[2] + 1; return [c[0] / sum, c[1] / sum, sum / 3]; }, cheeks = face.filter((i) => { const t = (at[i][1] - low) / (high - low); return t > 0.35 && t < 0.6; }).map((i) => tone(color[i])), own = [0, 1, 2].map((k) => middle(cheeks.map((c) => c[k])));
  /** How much brightness changes close by: strands of fair hair have the color of skin, but not its calm. */
  const streaks = at.map((_, i) => { if (cell[i] !== 'head' || face.includes(i)) return 0; const near = [-3, -2, -1, 0, 1, 2, 3].flatMap((x) => [-1, 0, 1].map((y) => { const c = colorOf('head', [uv[i][0] + x / 256, uv[i][1] + y / 256]); return c[0] + c[1] + c[2]; })), mean = near.reduce((a, b) => a + b, 0) / near.length; return Math.sqrt(near.reduce((a, b) => a + (b - mean) ** 2, 0) / near.length) / (mean + 1); });
  const like = (c) => { const t = tone(c), off = Math.hypot((t[0] - own[0]) / 0.075, (t[1] - own[1]) / 0.05), dark = t[2] / own[2]; return Math.min(1, Math.max(0, 1.6 - off)) * Math.min(1, Math.max(0, (dark - 0.28) / 0.22)); };
  const skin = at.map((_, i) => { if (!color[i] || eye[i]) return 0; const hand = bound(i, /^(hand|thumb|index|middle|ring|little)/); return Math.max(like(color[i]) * (cell[i] === 'head' ? Math.min(1, Math.max(0, 2.2 - streaks[i] / 0.05)) : bound(i, /^(hand|thumb|index|middle|ring|little|fore|arm|neck|shin|foot)/)), hand > 0.6 && at[i][1] > 0.5 ? like(color[i]) ** 0.4 : 0); });
  return { ao, eye, hair, skin };
}
