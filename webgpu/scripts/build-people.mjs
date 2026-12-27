// Prepares the figures that companions can take in the homes: node scripts/build-people.mjs [<body>...] [--from=<folder>] [--no-motions]
// Reads the twelve adults of Microsoft Rocketbox (MIT) and their motions from the company's avatar app beside this repository and writes public/people/. These twelve are part of the
// repository by the owner's decision of 25 December 2026, and no other figure is. Without them every companion is a light. Each body becomes one mesh with one material, 44 joints, 21 face shapes and two pictures, once in
// full size and once for phones and headsets; the motions of women and of men become one file each. The notice of their licence is in every file and in public/people/licence.txt.
// Needs ffmpeg. About 20 seconds a body.
import './help.mjs';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { MeshoptEncoder, readGlb, Writer } from './people/glb.mjs';
import { buildMotions } from './people/motions.mjs';
import { decode, encode, spread } from './people/pictures.mjs';
import { add, back, JOINTS, jointOf, nodesOf, PARENT, SHAPES, standing, times, turned, unit } from './people/rig.mjs';
import { shadeOf } from './people/shade.mjs';

const { positionals: asked, values: { from, 'no-motions': still } } = parseArgs({ allowPositionals: true, options: { from: { type: 'string', default: fileURLToPath(new URL('../../../companion-avatar', import.meta.url)) }, 'no-motions': { type: 'boolean', default: false } } });
const app = resolve(import.meta.dirname, '..'), out = join(app, 'public/people'), bodies = join(from, 'assets/avatars/rocketbox'), motions = join(from, 'assets/animations/rocketbox');
if (!existsSync(bodies)) throw new Error(`${bodies} is not there. Say with --from where the avatar app is.`);
mkdirSync(out, { recursive: true });

const NOTICE = 'Copyright (c) 2020 Microsoft. Microsoft Rocketbox, MIT License. Changed for the homes: joined, made smaller. Not affiliated with or endorsed by Microsoft. Full text: licence.txt';
/** Bodies by their name here. `held`: why one is not offered. */
const BODIES = Object.fromEntries([...['01', '02', '04', '07', '09', '13'].map((n) => [`rb-f${n}`, { file: `Female_Adult_${n}`, sex: 'f' }]), ...['01', '04', '05', '07', '09', '13'].map((n) => [`rb-m${n}`, { file: `Male_Adult_${n}`, sex: 'm', ...(n === '09' && { held: 'his shirt carries a drawn figure of unknown origin' }) }])]);

/** Texels of the full sheet, and where on it the skin and clothes of the body, the head, and the strands of hair and the lashes go. The second picture has half as many each way. */
const SHEET = [2048, 1024], CELLS = { body: [0, 0, 1024, 1024], head: [1024, 0, 1024, 688], hair: [1024, 688, 1024, 336] };
const QUALITY = { color: 90, detail: 84 };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = (x) => x - Math.floor(x);
const mix = (a, b, t) => a + (b - a) * t;

for (const id of asked.length > 0 ? asked : Object.keys(BODIES)) if (!BODIES[id]) throw new Error(`There is no ${id}. There are ${Object.keys(BODIES).join(', ')}.`);
const index = existsSync(join(out, 'bodies.json')) ? JSON.parse(readFileSync(join(out, 'bodies.json'), 'utf8')) : { bodies: {}, motions: {} };
const said = {};
if (!still) for (const [sex, file, body] of [['f', 'rocketbox-anims-female.glb', 'rb-f01'], ['m', 'rocketbox-anims-male.glb', 'rb-m01']]) {
  const { bytes, clips, sitting } = buildMotions(readGlb(join(motions, file)), readGlb(join(bodies, `${BODIES[body].file}.mid.glb`)), NOTICE);
  writeFileSync(join(out, `rb-motions-${sex}.glb`), bytes);
  index.motions[sex] = { file: `rb-motions-${sex}.glb`, bytes: bytes.length };
  said[sex] = sitting;
  console.log(`rb-motions-${sex}.glb  ${(bytes.length / 1000).toFixed(0)} kB  ${clips.map((c) => `${c.name} ${(c.frames / c.fps).toFixed(1)}s`).join(', ')}`);
}
for (const id of asked.length > 0 ? asked : Object.keys(BODIES)) {
  const { file, sex, held } = BODIES[id], made = buildBody(readGlb(join(bodies, `${file}.mid.glb`)));
  index.bodies[id] = { sex, height: made.height, files: { full: `${id}.glb`, light: `${id}-light.glb` }, bytes: { full: made.full.length, light: made.light.length }, licence: 'Microsoft Rocketbox, MIT', ...(held && { held }) };
  writeFileSync(join(out, `${id}.glb`), made.full);
  writeFileSync(join(out, `${id}-light.glb`), made.light);
  console.log(`${id}  ${(made.full.length / 1000).toFixed(0)} kB, light ${(made.light.length / 1000).toFixed(0)} kB  (pictures ${made.pictures.map((n) => (n / 1000).toFixed(0)).join(' + ')} kB)  ${made.vertices} vertices, ${made.triangles} triangles, ${made.height} m`);
}
writeFileSync(join(out, 'bodies.json'), `${JSON.stringify(index, null, 1)}\n`);
const notice = readFileSync(join(from, 'NOTICE.md'), 'utf8'), text = /```\n(MIT License\n\nCopyright \(c\) 2020 Microsoft[\s\S]*?)```/.exec(notice)?.[1];
if (!text) throw new Error('The licence of the figures is not where it was in NOTICE.md');
writeFileSync(join(out, 'licence.txt'), `Figures and motions: Microsoft Rocketbox, converted to glTF by rocketbox-threejs, changed for this site.\nNot affiliated with or endorsed by Microsoft.\nhttps://github.com/microsoft/Microsoft-Rocketbox\n\n${text}`);

/** Everything of a body in one mesh, on the joints that are kept. */
function buildBody(source) {
  const { json, read, picture } = source, rig = nodesOf(json), rest = standing(rig), joints = JOINTS.map((j) => rig.byName.get(j.source));
  if (joints.includes(undefined)) throw new Error(`no ${JOINTS[joints.indexOf(undefined)].source}`);
  /** The joint that takes over what hangs on one that is left out: the nearest above it. */
  const heir = (node) => { for (let n = node; n !== undefined; n = rig.parents.get(n)) { const i = joints.indexOf(n); if (i >= 0) return i; } return 0; };
  const parts = json.nodes.filter((n) => n.mesh !== undefined).flatMap((n) => json.meshes[n.mesh].primitives.map((p) => ({ p, skin: json.skins[n.skin], names: json.meshes[n.mesh].extras?.targetNames ?? [], material: json.materials[p.material] })));
  const v = { at: [], normal: [], uv: [], joints: [], weights: [], cell: [], shapes: Object.fromEntries(Object.keys(SHAPES).map((k) => [k, new Map()])) }, triangles = [];
  for (const { p, skin, names, material } of parts) {
    const { POSITION, NORMAL, TEXCOORD_0, JOINTS_0, WEIGHTS_0 } = p.attributes, [at, normal, uv, on, weight] = [POSITION, NORMAL, TEXCOORD_0, JOINTS_0, WEIGHTS_0].map(read), inverse = read(skin.inverseBindMatrices), first = v.at.length, cell = material.name.endsWith('_head') ? 'head' : material.name.endsWith('_opacity') ? 'hair' : 'body';
    const own = skin.joints.map((node, i) => ({ to: heir(node), m: matrixOf(rest[node], inverse.subarray(i * 16, i * 16 + 16)) }));
    for (let i = 0; i < at.length / 3; i++) {
      // Where it stands at rest: a source may keep its corners in a frame of their own, which its joints lead out of.
      const place = [0, 0, 0], facing = [0, 0, 0], sum = new Map();
      for (let k = 0; k < 4; k++) {
        const w = weight[i * 4 + k];
        if (w === 0) continue;
        const { to, m } = own[on[i * 4 + k]], x = at.subarray(i * 3, i * 3 + 3), n = normal.subarray(i * 3, i * 3 + 3);
        for (let c = 0; c < 3; c++) { place[c] += w * (m[c] * x[0] + m[4 + c] * x[1] + m[8 + c] * x[2] + m[12 + c]); facing[c] += w * (m[c] * n[0] + m[4 + c] * n[1] + m[8 + c] * n[2]); }
        sum.set(to, (sum.get(to) ?? 0) + w);
      }
      const kept = [...sum].sort((a, b) => b[1] - a[1]).slice(0, 4), all = kept.reduce((s, [, w]) => s + w, 0);
      v.at.push(place); v.normal.push(unit(facing)); v.uv.push([uv[i * 2], uv[i * 2 + 1]]); v.cell.push(cell);
      v.joints.push([0, 1, 2, 3].map((k) => kept[k]?.[0] ?? 0)); v.weights.push(wholes([0, 1, 2, 3].map((k) => (kept[k]?.[1] ?? 0) / all)));
    }
    const size = Math.hypot(own[0].m[0], own[0].m[1], own[0].m[2]);
    for (const [name, sources] of Object.entries(SHAPES)) for (const one of sources) {
      const t = p.targets?.[names.indexOf(one)];
      if (!t) continue;
      const by = read(t.POSITION);
      // All that a face can do hangs on the head, whose turn at rest is none in this frame.
      for (let i = 0; i < by.length / 3; i++) if (Math.hypot(by[i * 3], by[i * 3 + 1], by[i * 3 + 2]) * size > 2e-4) { const d = v.shapes[name].get(first + i) ?? [0, 0, 0]; for (let c = 0; c < 3; c++) d[c] += by[i * 3 + c] * size; v.shapes[name].set(first + i, d); }
    }
    for (const i of read(p.indices)) triangles.push(first + i);
  }
  const order = arrange(v, triangles), { at } = order, n = at.length;
  const materials = Object.fromEntries(parts.map(({ material }) => [material.name.split('_').pop(), material])), small = Object.fromEntries(['body', 'head'].map((k) => [k, decode(picture(materials[k].pbrMetallicRoughness.baseColorTexture.index), 256, 256)]));
  const shade = shadeOf(order, (cell, [x, y]) => { const to = (Math.min(255, Math.floor(wrap(y) * 256)) * 256 + Math.min(255, Math.floor(wrap(x) * 256))) * 4; return small[cell].data.subarray(to, to + 3); }), sheet = paint(order, materials, picture, shade), numbers = measures(order, rest, joints);
  const files = [1, 0.5].map((scale) => {
    const pictures = [encode(sheet.color, scale, QUALITY.color), encode(sheet.detail, scale, QUALITY.detail)];
    return { pictures, bytes: write(order, shade, pictures, rest, joints, numbers) };
  });
  return { full: files[0].bytes, light: files[1].bytes, pictures: files[0].pictures.map((p) => p.length), vertices: n, triangles: order.triangles.length / 3, height: numbers.height };
}

function matrixOf({ at, turn }, inverse) {
  const [x, y, z] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((axis) => turned(turn, axis)), a = [...x, 0, ...y, 0, ...z, 0, ...at, 1];
  return Array.from({ length: 16 }, (_, i) => { const c = i >> 2, r = i & 3; return a[r] * inverse[c * 4] + a[4 + r] * inverse[c * 4 + 1] + a[8 + r] * inverse[c * 4 + 2] + a[12 + r] * inverse[c * 4 + 3]; });
}
/** Shares as whole numbers that add up to 255. */
function wholes(shares) { const w = shares.map((s) => Math.round(s * 255)); w[0] += 255 - w.reduce((a, b) => a + b, 0); return w; }

/** Corners in the order that a graphics card likes, with those that a face moves first. */
function arrange(v, triangles) {
  const [remap, count] = MeshoptEncoder.reorderMesh(Uint32Array.from(triangles), true, true), of = new Uint32Array(count), indices = Uint32Array.from(triangles);
  // reorderMesh sorts the triangles in place only for the caller's array, so they are sorted here by where their first corner went.
  remap.forEach((to, i) => { if (to !== 0xffffffff) of[to] = i; });
  const moved = new Set(Object.values(v.shapes).flatMap((s) => [...s.keys()])), sorted = [...of].filter((i) => moved.has(i)), lively = sorted.length;
  sorted.push(...[...of].filter((i) => !moved.has(i)));
  const place = new Map(sorted.map((i, k) => [i, k])), pick = (list) => sorted.map((i) => list[i]), faces = [];
  for (let i = 0; i < indices.length; i += 3) faces.push([0, 1, 2].map((k) => place.get(indices[i + k])));
  faces.sort((a, b) => Math.min(...a) - Math.min(...b));
  return { at: pick(v.at), normal: pick(v.normal), uv: pick(v.uv), joints: pick(v.joints), weights: pick(v.weights), cell: pick(v.cell), lively, triangles: Uint32Array.from(faces.flat()), shapes: Object.fromEntries(Object.entries(v.shapes).map(([k, s]) => [k, [...s].map(([i, d]) => [place.get(i), d]).sort((a, b) => a[0] - b[0])])) };
}

/** Lays the pictures of a body on two sheets. The first holds its colors; the second the slope of its surface in red and green and its roughness in blue, or for strands of hair how much of them is there. */
function paint({ at, uv, cell, triangles, joints, weights }, materials, picture, shade) {
  const [width, height] = SHEET, wide = width / 2, high = height / 2, color = new Uint8Array(width * height * 3), detail = new Uint8Array(wide * high * 3), used = new Uint8Array(width * height), usedHalf = new Uint8Array(wide * high);
  /** What each texel is part of: skin, eyes and shoes, from the corners around it. */
  const kinds = new Float32Array(wide * high * 3), foot = [jointOf('footL'), jointOf('footR'), jointOf('toeL'), jointOf('toeR')];
  const shoe = at.map(([, y], i) => (y < 0.16 && cell[i] === 'body' ? joints[i].reduce((s, j, k) => s + (foot.includes(j) ? weights[i][k] / 255 : 0), 0) : 0));
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.subarray(i, i + 3), [x0, y0, w, h] = CELLS[cell[a]], p = [a, b, c].map((k) => [(x0 + uv[k][0] * w) / 2, (y0 + uv[k][1] * h) / 2]);
    raster(p, wide, high, (texel, s, t) => { usedHalf[texel] = 1; [shade.skin, shade.eye, shoe].forEach((of, k) => { kinds[texel * 3 + k] = of[a] * (1 - s - t) + of[b] * s + of[c] * t; }); });
  }
  for (const [name, [x0, y0, w, h]] of Object.entries(CELLS)) {
    const material = materials[{ body: 'body', head: 'head', hair: 'opacity' }[name]];
    if (!material) continue;
    const { baseColorTexture, metallicRoughnessTexture } = material.pbrMetallicRoughness, own = decode(picture(baseColorTexture.index), w, h).data, slope = name !== 'hair' && decode(picture(material.normalTexture.index), w / 2, h / 2).data, rough = name !== 'hair' && decode(picture(metallicRoughnessTexture.index), w / 2, h / 2).data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, to = (y0 + y) * width + x0 + x;
      for (let c = 0; c < 3; c++) color[to * 3 + c] = own[i * 4 + c];
      used[to] = name === 'hair' ? (own[i * 4 + 3] > 48 ? 1 : 0) : usedHalf[(to % width >> 1) + (Math.floor(to / width) >> 1) * wide];
    }
    const cover = name === 'hair' && decode(picture(baseColorTexture.index), w / 2, h / 2).data;
    let mean = 0, count = 0;
    if (rough) for (let i = 0; i < rough.length / 4; i++) { const to = (y0 / 2 + Math.floor(i / (w / 2))) * wide + x0 / 2 + i % (w / 2); if (usedHalf[to] && kinds[to * 3] > 0.5) { mean += rough[i * 4 + 1]; count++; } }
    mean /= Math.max(1, count);
    for (let y = 0; y < h / 2; y++) for (let x = 0; x < w / 2; x++) {
      const i = (y * w / 2 + x) * 4, to = ((y0 / 2 + y) * wide + x0 / 2 + x) * 3;
      if (cover) { detail[to] = detail[to + 1] = detail[to + 2] = cover[i + 3]; continue; }
      const [skin, eye, sole] = kinds.subarray(to, to + 3);
      detail[to] = slope[i]; detail[to + 1] = slope[i + 1];
      // The source is as dull as chalk everywhere. Its differences are true, so they are kept, around what skin, leather and cloth have.
      const cloth = Math.min(0.96, Math.max(0.72, rough[i + 1] / 255)), flesh = Math.min(0.75, Math.max(0.34, 0.5 + (rough[i + 1] - mean) / 255 * 2.2)), leather = 0.46 + (rough[i + 1] / 255 - 0.85) * 1.2;
      detail[to + 2] = Math.round(255 * mix(mix(mix(cloth, leather, smooth(0.4, 0.7, sole)), flesh, skin), 0.12, eye));
    }
  }
  spread(color, width, height, used);
  const [hx, hy, hw, hh] = CELLS.hair.map((n) => n / 2), usedDetail = Uint8Array.from(usedHalf);
  for (let y = hy; y < hy + hh; y++) for (let x = hx; x < hx + hw; x++) usedDetail[y * wide + x] = 1;
  spread(detail, wide, high, usedDetail);
  return { color: { width, height, data: color }, detail: { width: wide, height: high, data: detail } };
}

/** Names every texel whose middle lies in a triangle, or close beside it. */
function raster([a, b, c], width, height, put) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), low = (k) => Math.floor(Math.min(a[k], b[k], c[k]) - 1), high = (k) => Math.ceil(Math.max(a[k], b[k], c[k]) + 1), slack = 0.8 * Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])) / Math.max(1e-6, Math.abs(area));
  if (Math.abs(area) < 1e-6) return;
  for (let y = Math.max(0, low(1)); y < Math.min(height, high(1)); y++) for (let x = Math.max(0, low(0)); x < Math.min(width, high(0)); x++) {
    const px = x + 0.5 - a[0], py = y + 0.5 - a[1], s = (px * (c[1] - a[1]) - (c[0] - a[0]) * py) / area, t = ((b[0] - a[0]) * py - px * (b[1] - a[1])) / area;
    if (s > -slack && t > -slack && s + t < 1 + slack) put(y * width + x, Math.min(1, Math.max(0, s)), Math.min(1, Math.max(0, t)));
  }
}

/** What moving needs to know about a body, in metres. */
function measures({ at, joints, weights }, rest, nodes) {
  const place = (name) => rest[nodes[jointOf(name)]].at, bound = (i, names) => joints[i].reduce((s, j, k) => s + (names.includes(JOINTS[j].name) ? weights[i][k] / 255 : 0), 0), round = (x) => Math.round(x * 1e4) / 1e4;
  let height = 0, sole = Infinity, heel = 0, tip = 0;
  at.forEach(([, y, z], i) => { height = Math.max(height, y); if (bound(i, ['footL', 'toeL']) > 0.6) { sole = Math.min(sole, y); heel = Math.min(heel, z - place('footL')[2]); tip = Math.max(tip, z - place('footL')[2]); } });
  return { height: Math.round(height * 100) / 100, /** From the ankle down to the ground, back to the heel, and on to the tip of the shoe. */ ankle: round(place('footL')[1] - sole), heel: round(heel), tip: round(tip), eyes: round(place('eyeL')[1] - sole), ground: round(sole) };
}

function write({ at, normal, uv, cell, joints, weights, lively, triangles, shapes }, { ao, skin, eye, hair }, pictures, rest, nodes, numbers) {
  const w = new Writer(), n = at.length, reach = Math.max(...at.flat().map(Math.abs)), step = reach / 32767, short = (x) => Math.round(Math.min(1, Math.max(-1, x / reach)) * 32767), byte = (x) => Math.round(Math.min(1, Math.max(0, x)) * 255);
  const place = new Int16Array(n * 4), facing = new Int8Array(n * 4), sheet = new Uint16Array(n * 2), on = new Uint8Array(n * 4), share = new Uint8Array(n * 4), shade = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const [x0, y0, wide, high] = CELLS[cell[i]];
    place.set(at[i].map(short), i * 4); facing.set(normal[i].map((x) => Math.round(x * 127)), i * 4); on.set(joints[i], i * 4); share.set(weights[i], i * 4);
    sheet.set([(x0 + uv[i][0] * wide) / SHEET[0], (y0 + uv[i][1] * high) / SHEET[1]].map((x) => Math.round(Math.min(1, Math.max(0, x)) * 65535)), i * 2);
    shade.set([ao[i], skin[i], hair[i], eye[i]].map(byte), i * 4);
  }
  const box = (k) => [Math.min(...at.map((p) => p[k])), Math.max(...at.map((p) => p[k]))].map(short), ends = [0, 1, 2].map(box);
  const attributes = {
    POSITION: w.accessor(w.packed(place, n, 8), 5122, 'VEC3', n, { normalized: true, min: ends.map((e) => e[0]), max: ends.map((e) => e[1]) }), NORMAL: w.accessor(w.packed(facing, n, 4), 5120, 'VEC3', n, { normalized: true }), TEXCOORD_0: w.accessor(w.packed(sheet, n, 4), 5123, 'VEC2', n, { normalized: true }),
    JOINTS_0: w.accessor(w.packed(on, n, 4), 5121, 'VEC4', n), WEIGHTS_0: w.accessor(w.packed(share, n, 4), 5121, 'VEC4', n, { normalized: true }), _SHADE: w.accessor(w.packed(shade, n, 4), 5121, 'VEC4', n, { normalized: true }),
  };
  const indices = w.accessor(w.packed(Uint16Array.from(triangles), triangles.length, 2, 'TRIANGLES'), 5123, 'SCALAR', triangles.length);
  // The joints lead out of the frame of whole numbers that the corners are kept in.
  const inverse = new Float32Array(nodes.flatMap((node) => { const { at: p, turn } = rest[node], q = back(turn), [x, y, z] = [[reach, 0, 0], [0, reach, 0], [0, 0, reach]].map((axis) => turned(q, axis)); return [...x, 0, ...y, 0, ...z, 0, ...turned(q, p.map((v) => -v)), 1]; }));
  const bind = w.accessor(w.raw(new Uint8Array(inverse.buffer)), 5126, 'MAT4', nodes.length);
  const names = Object.keys(shapes), all = names.flatMap((k) => shapes[k]), by = new Int16Array(all.length * 4);
  all.forEach(([, d], i) => by.set(d.map((x) => Math.round(x / step)), i * 4));
  const counts = names.map((k) => shapes[k].length), shaped = { names, counts, places: w.packed(Uint32Array.from(all.map(([i]) => i)), all.length, 4, 'INDICES'), moves: w.packed(by, all.length, 8) };
  const images = pictures.map((p) => ({ mimeType: 'image/webp', bufferView: w.raw(p) }));
  const placed = JOINTS.map(({ name }, i) => { const up = PARENT[i], own = rest[nodes[i]]; if (up < 0) return { name, translation: own.at, rotation: own.turn }; const { at: p, turn } = rest[nodes[up]], q = back(turn); return { name, translation: turned(q, add(own.at, p.map((v) => -v))), rotation: times(q, own.turn) }; });
  placed.forEach((node, i) => { const children = PARENT.flatMap((p, k) => (p === i ? [k] : [])); if (children.length > 0) node.children = children; });
  return w.file({
    asset: { version: '2.0', generator: 'scripts/build-people.mjs', copyright: NOTICE }, extensionsUsed: ['KHR_mesh_quantization', 'EXT_texture_webp'], extensionsRequired: ['KHR_mesh_quantization', 'EXT_texture_webp'],
    scene: 0, scenes: [{ nodes: [0, JOINTS.length] }], nodes: [...placed, { name: 'body', mesh: 0, skin: 0 }], skins: [{ joints: JOINTS.map((_, i) => i), inverseBindMatrices: bind }],
    meshes: [{ primitives: [{ attributes, indices, material: 0 }] }], materials: [{ name: 'body', doubleSided: true, pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 0.8 } }],
    textures: [{ sampler: 0, extensions: { EXT_texture_webp: { source: 0 } } }, { sampler: 0, extensions: { EXT_texture_webp: { source: 1 } } }], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }], images,
    extras: { ...numbers, reach, lively, shapes: shaped, detail: 1 },
  });
}
