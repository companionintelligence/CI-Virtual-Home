// Pictures every plant of the atlas from every angle and returns the sheets as raw RGBA. Driven by scripts/bake-impostors.mjs.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, FloatType, HalfFloatType, Mesh, MeshBasicNodeMaterial, NearestFilter, OrthographicCamera, RedFormat, RenderTarget, Scene, Vector3, WebGPURenderer, type Node } from 'three/webgpu';
import { attribute, float, normalLocal, positionLocal, select, texture, uniform, vec2, vec3, vec4 } from 'three/tsl';
import { linear, srgbByte } from '../../src/scene/foliage/color';
import { BLOOMING, pictureLayer, PICTURES } from '../../src/scene/foliage/detail';
import { createDetailTexture } from '../../src/scene/foliage/detailTexture';
import { ATLAS, flatten, frameOf, huesOf, PICTURED, SHAPE_HEIGHT, SHAPE_WIDTH, SHEET_HEIGHT, SHEET_WIDTH, split, type Pictured } from '../../src/scene/foliage/impostorAtlas';
import { BLOOM, FIXED, readVertex } from '../../src/scene/foliage/meshlets';
import { growModel } from '../../src/scene/foliage/models';
import { speciesInfo } from '../../src/scene/foliage/species';

const OVERSAMPLE = 4, side = ATLAS.cell * OVERSAMPLE, renderer = new WebGPURenderer({ antialias: false });
await renderer.init();
renderer.setClearColor(new Color(0, 0, 0), 0);
const target = new RenderTarget(side, side, { type: FloatType, minFilter: NearestFilter, magFilter: NearestFilter }), scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
const colors = new MeshBasicNodeMaterial({ side: DoubleSide }), normals = new MeshBasicNodeMaterial({ side: DoubleSide }), depths = new MeshBasicNodeMaterial({ side: DoubleSide });
// Where a vertex lies in the picture of a twig, and which picture; -1 for plain leaves and bark.
const card = attribute<'vec3'>('card', 'vec3'), plain = card.z.lessThan(0), twig = (texture(createDetailTexture(PICTURES), card.xy) as unknown as { depth(layer: unknown): Node<'vec4'> }).depth(card.z.max(0).add(0.5).toInt());
/**
 * How much light finds its way to a spot of the crown: from `LIGHTS` directions over the sky a picture is taken of how far toward the light the plant
 * reaches, side by side in one target, and a spot is lit from those where nothing lies more than `THIN` metres in front of it.
 */
const LIGHTS = 16, ROW = 4, MAP = 1024, THIN = 0.07, ZERO = 8, reaches = new RenderTarget(ROW * MAP, ROW * MAP, { type: HalfFloatType, format: RedFormat, minFilter: NearestFilter, magFilter: NearestFilter });
const ways = Array.from({ length: LIGHTS }, (_, i) => { const y = 0.1 + 0.88 * (i + 0.5) / LIGHTS, r = Math.sqrt(1 - y * y), a = i * 2.399963, toward = new Vector3(Math.cos(a) * r, y, Math.sin(a) * r), side = new Vector3(0, 1, 0).cross(toward).normalize(); return { toward, side, up: toward.clone().cross(side) }; });
const center = uniform(0), span = uniform(1), facing = uniform(new Vector3()), spot = positionLocal.sub(vec3(0, center, 0)), axis = (v: Vector3) => spot.dot(vec3(v.x, v.y, v.z));
const lit = ways.reduce((sum, { toward, side, up }, i) => {
  const at = vec2(axis(side).div(span).mul(0.5).add(0.5 + i % ROW), float(0.5 + Math.floor(i / ROW)).sub(axis(up).div(span).mul(0.5))).div(ROW);
  return sum.add(texture(reaches.texture, at).r.sub(ZERO + THIN).lessThan(axis(toward)).select(1, 0)) as unknown as typeof sum;
}, float(0)).div(LIGHTS);
depths.outputNode = vec4(spot.dot(facing).add(ZERO), 0, 0, 1);
const paint = attribute<'vec2'>('paint', 'vec2');
colors.outputNode = vec4(paint.x.mul(select(plain, float(1), twig.r.mul(2))).mul(lit.pow(1.6).mul(1.6).add(0.03)), paint.y, 0, 1); normals.outputNode = vec4(normalLocal, 1);
colors.maskNode = normals.maskNode = depths.maskNode = plain.or(twig.a.greaterThan(0.5)) as unknown as NonNullable<typeof colors.maskNode>;
function light(mesh: Mesh, middle: number, radius: number): void {
  center.value = middle; span.value = radius; mesh.material = depths;
  Object.assign(camera, { left: -radius, right: radius, bottom: -radius, top: radius }).updateProjectionMatrix();
  renderer.setRenderTarget(reaches); renderer.clear(); renderer.autoClear = false; reaches.scissorTest = true;
  for (const [i, { toward, up }] of ways.entries()) {
    facing.value.copy(toward); camera.up.copy(up); camera.position.set(0, middle, 0).addScaledVector(toward, 40); camera.lookAt(0, middle, 0);
    for (const area of [reaches.viewport, reaches.scissor]) area.set(i % ROW * MAP, Math.floor(i / ROW) * MAP, MAP, MAP);
    renderer.render(scene, camera);
  }
  renderer.autoClear = true; camera.up.set(0, 1, 0);
}

/** The finest model, each vertex with how bright it is and where its hue lies, the shade between its leaves included: a picture gets no shadows of its own. */
function geometryOf(species: Pictured): BufferGeometry {
  const { words, quads } = growModel(species, 0, 1).levels[0]!, info = speciesInfo(species), leaf = linear(info.leaf), bloom = linear(info.bloom?.[0] ?? '#ffffff'), hues = huesOf(species, leaf, bloom), n = quads * 4, positions = new Float32Array(n * 3), facing = new Float32Array(n * 3), paint = new Float32Array(n * 2), cards = new Float32Array(n * 3).fill(-1), indices = new Uint32Array(quads * 6);
  for (let i = 0; i < n; i++) {
    const v = readVertex(words, i), picture = PICTURES[v.picture], own = v.role === FIXED ? [1, 1, 1] : v.role === BLOOM || (picture && BLOOMING.has(picture)) ? bloom : leaf, { at, bright } = split([v.color[0] * own[0]!, v.color[1] * own[1]!, v.color[2] * own[2]!], hues);
    positions.set(v.p, i * 3); facing.set(v.n, i * 3); paint.set([bright * (0.7 + 0.3 * v.shade), at], i * 2);
    if (picture) cards.set([v.u * 0.5 + 0.5, 1 - v.v, pictureLayer(picture, false)], i * 3);
  }
  for (let q = 0; q < quads; q++) indices.set([0, 1, 2, 0, 2, 3].map((k) => q * 4 + k), q * 6);
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(positions, 3)); g.setAttribute('normal', new BufferAttribute(facing, 3)); g.setAttribute('paint', new BufferAttribute(paint, 2)); g.setAttribute('card', new BufferAttribute(cards, 3)); g.setIndex(new BufferAttribute(indices, 1));
  return g;
}
const capture = async (mesh: Mesh, material: MeshBasicNodeMaterial): Promise<Float32Array> => { mesh.material = material; renderer.setRenderTarget(target); renderer.render(scene, camera); return await renderer.readRenderTargetPixelsAsync(target, 0, 0, side, side) as Float32Array; };

/** Averages blocks of samples into `cell` x `cell` texels of (brightness, hue, -, coverage, nx, ny, nz), then spreads them a little past the silhouette, beyond which all is alike: filtering and block compression would otherwise ring it with black. */
function shrink(color: Float32Array, normal: Float32Array, cell: number): Float64Array {
  const block = side / cell, stride = color.length / side, sums = new Float64Array(cell * cell * 7);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const i = y * stride + x * 4, o = (Math.floor(y / block) * cell + Math.floor(x / block)) * 7;
    if (color[i + 3]! < 0.5) continue;
    sums[o]! += color[i]!; sums[o + 1]! += color[i + 1]!; sums[o + 2]! += color[i + 2]!; sums[o + 3]! += 1; sums[o + 4]! += normal[i]!; sums[o + 5]! += normal[i + 1]!; sums[o + 6]! += normal[i + 2]!;
  }
  let filled = sums, covered = 0, brightness = 0;
  for (let o = 0; o < sums.length; o += 7) { covered += sums[o + 3]!; brightness += sums[o]!; }
  for (let pass = 0; pass < SPREAD; pass++) {
    const next = filled.slice();
    for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
      const o = (y * cell + x) * 7;
      if (filled[o + 3]! !== 0) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const p = ((y + dy) * cell + x + dx) * 7;
        if (x + dx < 0 || x + dx >= cell || y + dy < 0 || y + dy >= cell || filled[p + 3]! === 0) continue;
        const w = 1 / Math.abs(filled[p + 3]!);
        // A negative weight marks spread color, which counts for filtering but never as coverage.
        for (const k of [0, 1, 2, 4, 5, 6]) next[o + k]! += filled[p + k]! * w;
        next[o + 3]! -= 1;
      }
    }
    filled = next;
  }
  for (let o = 0; o < filled.length; o += 7) if (filled[o + 3]! === 0) filled.set([brightness / covered, 0.5, 0, 0, 0, 1, 0], o);
  return filled;
}
/** What a texel's brightness becomes, so that a picture is as bright and has as much contrast as its model has where both can be seen: measured side by side at three times of day. */
const LIKE: Readonly<Record<Pictured, number>> = { oak: 1.33, linden: 1.6, maple: 1.46, birch: 1.61, willow: 0.93, cherry: 1.5, 'weeping-cherry': 1.36, apple: 1.26, citrus: 1.05, olive: 1.03, cypress: 2.1, palm: 1.56, 'fan-palm': 1.15, spruce: 1.67, pine: 1.04, viburnum: 1.23, 'bare-oak': 1.3, 'bare-linden': 1.3, 'bare-birch': 1.3, 'bare-apple': 1.3, 'bare-viburnum': 1.3, 'wind-palm': 1.56, 'old-oak': 1.33 };
const lift = (species: Pictured, brightness: number): number => LIKE[species] * brightness ** 0.85;
/** Leaves of slightly different hues count as one, for the file's sake. */
const settle = (hue: number): number => { const off = hue - 0.5; return 0.5 + Math.sign(off) * 0.5 * Math.min(1, Math.max(0, (Math.abs(off) - 0.13) / 0.33)); };

const SPREAD = 4, small = ATLAS.cell * ATLAS.normals, medium = ATLAS.cell * ATLAS.hues, below = SHEET_HEIGHT * ATLAS.normals, byte = (v: number): number => Math.round(Math.min(1, Math.max(0, v * 0.5 + 0.5)) * 255);
const base64 = (bytes: Uint8Array): string => { let text = ''; for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(text); };
const sheets: { name: string; srgb: boolean; width: number; height: number; data: string }[] = [];
const wanted = new URLSearchParams(location.search).get('only')?.split(',');
for (const species of PICTURED.filter((name) => !wanted || wanted.includes(name))) {
  const { across, up, middle } = frameOf(species), mesh = new Mesh(geometryOf(species), colors), bright = new Uint8Array(SHEET_WIDTH * SHEET_HEIGHT * 4), shape = new Uint8Array(SHAPE_WIDTH * SHAPE_HEIGHT * 4).fill(128);
  scene.clear();
  scene.add(mesh);
  light(mesh, middle, Math.hypot(across, up));
  camera.left = -across; camera.right = across; camera.bottom = -up; camera.top = up; camera.updateProjectionMatrix();
  for (const [t, tilt] of ATLAS.tilts.entries()) for (let h = 0; h < ATLAS.headings; h++) {
    const a = h / ATLAS.headings * Math.PI, e = tilt * Math.PI / 180;
    camera.position.set(Math.sin(a) * Math.cos(e) * 40, middle + Math.sin(e) * 40, Math.cos(a) * Math.cos(e) * 40); camera.lookAt(0, middle, 0);
    const c = await capture(mesh, colors), n = await capture(mesh, normals), fine = shrink(c, n, ATLAS.cell), rough = shrink(c, n, small), hues = shrink(c, n, medium);
    for (let y = 0; y < ATLAS.cell; y++) for (let x = 0; x < ATLAS.cell; x++) {
      const o = (y * ATLAS.cell + x) * 7, w = 1 / Math.max(1, Math.abs(fine[o + 3]!)), gray = srgbByte(Math.min(1, lift(species, fine[o]! * w) / ATLAS.brightest));
      bright.set([gray, gray, gray, Math.round(Math.max(0, fine[o + 3]!) / OVERSAMPLE ** 2 * 255)], ((t * ATLAS.cell + y) * SHEET_WIDTH + h * ATLAS.cell + x) * 4);
    }
    for (let y = 0; y < small; y++) for (let x = 0; x < small; x++) {
      const o = (y * small + x) * 7, l = Math.hypot(rough[o + 4]!, rough[o + 5]!, rough[o + 6]!) || 1, [p, q] = flatten(rough[o + 4]! / l, rough[o + 5]! / l, rough[o + 6]! / l);
      shape.set([byte(p), byte(p), byte(p), byte(q)], ((t * small + y) * SHAPE_WIDTH + h * small + x) * 4);
    }
    for (let y = 0; y < medium; y++) for (let x = 0; x < medium; x++) {
      const o = (y * medium + x) * 7, hue = Math.round(settle(hues[o + 1]! / Math.max(1, Math.abs(hues[o + 3]!))) * 255);
      shape.set([hue, hue, hue, 128], ((below + t * medium + y) * SHAPE_WIDTH + h * medium + x) * 4);
    }
  }
  mesh.geometry.dispose();
  sheets.push({ name: species, srgb: true, width: SHEET_WIDTH, height: SHEET_HEIGHT, data: base64(bright) }, { name: `${species}.normal`, srgb: false, width: SHAPE_WIDTH, height: SHAPE_HEIGHT, data: base64(shape) });
}
Object.assign(window, { ready: sheets });
