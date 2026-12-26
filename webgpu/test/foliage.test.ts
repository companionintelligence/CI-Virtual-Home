import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { float, vec3 } from 'three/tsl';
import { type InstancedBufferGeometry, type LightsNode, Mesh, PerspectiveCamera, Texture, Vector3, type WebGPURenderer } from 'three/webgpu';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveFeatures } from '../src/core/features';
import { Cutaway } from '../src/rendering/tsl/cutaway';
import type { SkyUniforms } from '../src/rendering/tsl/skyNode';
import { galleries } from './fixtures/parts/galleries';
import { Aside, hides, hostOf, THINNED } from '../src/scene/foliage/aside';
import { DETAIL_LAYERS, FIRST_PICTURE, leafShare, PICTURES, pictureLayer } from '../src/scene/foliage/detail';
import { linear } from '../src/scene/foliage/color';
import { ATLAS, flatten, hueAt, huesOf, PICTURED, SHAPE_HEIGHT, SHAPE_WIDTH, sharpUpTo, SHEET_BYTES, SHEET_HEIGHT, SHEET_WIDTH, split, WOOD, type Rgb } from '../src/scene/foliage/impostorAtlas';
import { bladesOf, cellKey, chunksAt, grassMask, HANDOVER, hashF, hashU, KINDS, LEAST, LEAVING, patchiness, standsAt, sward, tilesOf, tufts, tuftsAt } from '../src/scene/foliage/lawn';
import { BLOOM, CARD, cardWord, CLUSTER_QUADS, CLUSTER_VERTICES, FIXED, LEAF, QuadMesh, readVertex, SKIN, type Clusters, type PlantVertex } from '../src/scene/foliage/meshlets';
import { extentOf, growModel, LEVELS, variantFor, type PlantModel } from '../src/scene/foliage/models';
import { climberOver, SOLID } from '../src/scene/foliage/climbing';
import { bears, flowering, hedgeAlong, HEDGE_STEP, LAWN_COLOR, mixFor, MIXES, plantOf, reachOf, settled, SPECIES, speciesFor, speciesInfo, type PlantKind, type SpeciesName } from '../src/scene/foliage/species';
import { isLight, PlantField } from '../src/scene/foliage/PlantField';
import { Walls } from '../src/scene/foliage/walls';
import { FoliageImpostorSystem, picturedIn, placeHeroes, PLANT_BUDGET } from '../src/scene/FoliageImpostorSystem';
import type { HomeMaterials } from '../src/scene/HomeMaterials';
import { coastalHillside } from '../src/scene/homes/coastalHillside';
import { planHome } from '../src/scene/homePlan';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { seeded } from '../src/scene/noise';
import { APART, OpenHome, piecesOf, ROOF_APART, type HomeView } from '../src/scene/OpenHome';
import type { GrassPatch, HomePlan, Plant } from '../src/scene/plan';
import { parseHomeSpec } from '../src/scene/schema/HomeSpec';
import { createGround } from '../src/scene/terrain';

vi.setConfig({ testTimeout: 180_000 });
afterEach(() => { vi.restoreAllMocks(); });

const folder = join(import.meta.dirname, '../public/homes'), specs = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => JSON.parse(readFileSync(join(folder, f), 'utf8')) as HouseSpec);
const plans = new Map<string, HomePlan>(), planOf = (id: string): HomePlan => plans.get(id) ?? plans.set(id, id === 'hillside' ? planHome(parseHomeSpec(coastalHillside), 1) : planHouse(specs.find((s) => s.id === id)!, { texelsPerMetre: 1 })).get(id)!;
const names = Object.keys(SPECIES) as SpeciesName[], homes = ['hillside', ...specs.map((s) => s.id)];
/** How richly plants grow on phones and headsets, and on a desktop. */
const LIGHT = resolveFeatures(0, { presenting: false, mobile: true }).treeLeaves / 9000, RICH = 1;
const verticesOf = ({ words, quads }: Clusters): PlantVertex[] => Array.from({ length: quads * 4 }, (_, i) => i).filter((i) => words[i * 4] !== 0).map((i) => readVertex(words, i));

describe('species', () => {
  it('knows every plant that the homes name', () => {
    const asked = new Set<string>(), missing = new Set<string>(), ask = (name: unknown, kind?: PlantKind): void => { if (typeof name !== 'string' || name === 'rock' || name === 'none') return; asked.add(name); if (!speciesFor(name, kind)) missing.add(`${kind ?? 'plant'} ${name}`); };
    const visit = (o: unknown): void => {
      if (Array.isArray(o)) { o.forEach(visit); return; }
      if (!o || typeof o !== 'object') return;
      const item = o as Record<string, unknown>, each = (list: unknown, kind?: PlantKind): void => { for (const name of Array.isArray(list) ? list : [list]) ask(name, kind); };
      if (item['type'] === 'tree' || item['type'] === 'grove' || item['type'] === 'planting') each(item['species'], 'tree');
      if (item['type'] === 'shrub') ask(item['form']);
      if (item['type'] === 'flowers') ask(item['kind'], 'flower');
      if (item['type'] === 'scatter') each(item['species']);
      if (item['type'] === 'climber') ask(item['species'], 'climber');
      if (item['type'] === 'pergola') ask(item['climber'], 'climber');
      if (item['type'] === 'bed' && item['plants'] !== undefined) expect(mixFor(String(item['plants'])), String(item['plants'])).not.toBeNull();
      const mix = item['mix'];
      if (typeof mix === 'string') expect(mixFor(mix), mix).not.toBeNull(); else if (mix && typeof mix === 'object') each((mix as { kinds?: unknown }).kinds);
      Object.values(item).forEach(visit);
    };
    visit(specs);
    expect([...missing]).toEqual([]);
    expect(asked.size).toBeGreaterThan(40);
    for (const name of ['olive', 'cypress', 'bush', 'dry-grass', 'cactus', 'palm', 'hedge', 'wisteria', 'vine', 'ivy']) expect(speciesFor(name), name).not.toBeNull();
    expect(speciesFor('columnar', 'tree')).toBe('cypress');
    expect(speciesFor('rose', 'climber')).toBe('climbing-rose');
    expect(speciesFor('toString')).toBeNull();
  });
  it('gives every species real sizes and colors, and mixes only species there are', () => {
    for (const name of names) { const { height, spread, leaf } = speciesInfo(name); expect(height, name).toBeGreaterThan(0.02); expect(height, name).toBeLessThan(16); expect(spread, name).toBeGreaterThan(0.05); expect(spread, name).toBeLessThan(14); expect(leaf, name).toMatch(/^#[0-9a-f]{6}$/i); }
    for (const [name, mix] of Object.entries(MIXES)) for (const layer of [mix.back, mix.mid, mix.front, mix.fill, mix.trees]) { expect(layer.length, name).toBeGreaterThan(0); for (const [species, weight] of layer) { expect(names, name).toContain(species); expect(weight).toBeGreaterThan(0); } }
    expect(LAWN_COLOR).toMatch(/^#[0-9a-f]{6}$/);
  });
  it('knows which colors a kind flowers in, and what to plant instead in others', () => {
    for (const name of Object.keys(SPECIES) as SpeciesName[]) for (const color of speciesInfo(name).bloom ?? []) expect(bears(name, color), `${name} in ${color}`).toBe(true);
    expect(['#7f94d8', '#c98aa3', '#f4f0e8'].map((color) => flowering('hydrangea', color))).toEqual(['hydrangea', 'hydrangea', 'hydrangea']);
    expect(['#e0893a', '#f2d45b', '#b8332a'].map((color) => flowering('hydrangea', color))).toEqual(['rhododendron', 'rhododendron', 'rhododendron']);
    expect(['#a98fe0', '#e8853a'].map((color) => flowering('zinnia', color))).toEqual(['daisy', 'zinnia']);
    expect([bears('delphinium', '#e0893a'), bears('zinnia', '#7f94d8'), bears('daisy', '#e0893a')]).toEqual([false, false, true]);
  });
  it('never squeezes or stretches a plant, whatever size a plan gives it', () => {
    for (const name of names) for (const height of [0.2, 0.5, 1, 2, 4, 9]) for (const spread of [undefined, 0.3, 0.8, 1.5, 3]) {
      const out = settled({ species: name, height, ...(spread === undefined ? {} : { spread }) }), info = speciesInfo(out.species), ratio = out.height / info.height / out.spread;
      expect(out.height, name).toBeGreaterThan(0);
      expect(out.height, name).toBeLessThanOrEqual(info.kind === 'climber' ? Infinity : height + 1e-9);
      if (info.kind !== 'hedge') { expect(ratio, `${name} ${height} ${spread}`).toBeLessThan(1.71); if (info.kind !== 'tree') expect(ratio, `${name} ${height} ${spread}`).toBeGreaterThan(1 / 1.71); }
    }
    expect(settled({ species: 'delphinium', height: 0.5 }).species).toBe('salvia');
    expect(settled({ species: 'yew', height: 4.5 }).species).toBe('cypress');
  });
  it('closes hedges and covers walls', () => {
    const open = hedgeAlong([[0, 0], [3.3, 0], [3.3, 2]], { height: 1.2, width: 0.6 }), ring = hedgeAlong([[0, 0], [3, 0], [3, 2], [0, 2], [0, 0]], { height: 1.2, width: 0.6 }), sections = open.filter((p) => p.species === 'hedge' && p.z === 0).map((p) => p.x).sort((a, b) => a - b);
    expect(open.filter((p) => p.species === 'hedge-end').length).toBe(2);
    expect(ring.filter((p) => p.species === 'hedge-end').length).toBe(0);
    expect(sections[0]).toBeLessThanOrEqual(HEDGE_STEP / 2 + 0.02);
    sections.slice(1).forEach((x, i) => { expect(x - sections[i]!).toBeLessThan(HEDGE_STEP + 0.03); });
  });
  it('covers a wall with climbers and leaves its windows open', () => {
    // The part of a section that its leaves close.
    const sides = (p: Plant): [number, number, number, number] => { const wide = (p.spread ?? 1) * SOLID / 2, tall = p.height * SOLID / 2, y = p.y! + p.height / 2; return [p.x - wide, p.x + wide, y - tall, y + tall]; };
    const cover = (open?: (x: number, y: number, z: number) => boolean): Plant[] => climberOver('ivy', [4, 1], [0, 1], { y: 0.5, height: 2.4, seed: 5, open }), wall = cover(), glass = [1.4, 2.6, 1.2, 2.2] as const, around = cover((x, y) => x < glass[0] || x > glass[1] || y < glass[2] || y > glass[3]);
    for (const p of [...wall, ...around]) {
      const [x0, x1, y0, y1] = sides(p), ratio = (x1 - x0) / (y1 - y0);
      expect(p.z).toBe(1);
      expect([x0 > -0.01, x1 < 4.01, y0 > 0.49, y1 < 2.91]).toEqual([true, true, true, true]);
      expect(Math.max(ratio, 1 / ratio)).toBeLessThan(1.41);
      // No section is squeezed: it comes out as large as it was laid.
      expect([settled(p).height, settled(p).spread! * speciesInfo('ivy').spread]).toEqual([expect.closeTo(p.height, 2), expect.closeTo(p.spread!, 2)]);
    }
    let bare = 0, cells = 0;
    for (let x = 0.05; x < 4; x += 0.1) for (let y = 0.55; y < 2.9; y += 0.1) { cells++; if (!wall.some((p) => { const [x0, x1, y0, y1] = sides(p); return x > x0 && x < x1 && y > y0 && y < y1; })) bare++; }
    expect(bare / cells).toBeLessThan(0.06);
    expect(around.length).toBeGreaterThan(5);
    expect(around.filter((p) => { const [x0, x1, y0, y1] = sides(p); return Math.min(x1, glass[1]) - Math.max(x0, glass[0]) > 0.01 && Math.min(y1, glass[3]) - Math.max(y0, glass[2]) > 0.01; })).toEqual([]);
  });
  it('knows how far the leaves of each kind reach', () => {
    for (const name of names) {
      const { kind, spread } = speciesInfo(name);
      if (kind === 'climber' || kind === 'hedge') continue;
      const far = Math.max(...[LIGHT, RICH].flatMap((rich) => [0, 1, 2].flatMap((variant) => growModel(name, variant, rich).levels.map((l) => verticesOf(l).reduce((most, { p }) => Math.max(most, Math.hypot(p[0], p[2])), 0))))) / (spread / 2);
      expect(far, name).toBeLessThan(reachOf(name));
      expect(far, name).toBeGreaterThan(reachOf(name) * 0.8);
    }
  });
  it('sizes a plant from what is asked, and varies the rest by the seed alone', () => {
    const one = plantOf('rose', { x: 1, z: 2 }, seeded(3)), same = plantOf('rose', { x: 1, z: 2 }, seeded(3)), other = plantOf('rose', { x: 1, z: 2 }, seeded(4));
    expect(same).toEqual(one);
    expect(other.turn).not.toBe(one.turn);
    expect(SPECIES.rose.bloom).toContain(one.bloom);
    expect(plantOf('oak', { x: 0, z: 0 }, seeded(1), { height: 7, radius: 2 }).height).toBe(7);
    expect(plantOf('oak', { x: 0, z: 0 }, seeded(1), { height: 7, radius: 2 }).spread).toBeCloseTo(4 / SPECIES.oak.spread);
  });
});

describe('models', () => {
  it('packs vertices without losing what matters', () => {
    const m = new QuadMesh(), random = seeded(9), given: PlantVertex[] = [];
    for (let i = 0; i < 400; i++) {
      const n = [random() * 2 - 1, random() * 2 - 1, random() * 2 - 1], l = Math.hypot(...n), v: PlantVertex = { p: [random() * 12 - 6, random() * 12 - 1, random() * 12 - 6], n: n.map((c) => c / l) as unknown as PlantVertex['n'], color: [random() * 3, random(), random() * 0.2], role: i % 2 ? LEAF : BLOOM, sway: random() * 0.2, shade: random(), gloss: random(), through: random(), u: random() * 2 - 1, v: random(), picture: -1 };
      given.push(v);
      m.vertex(...v.p, ...v.n, ...v.color, v.role, v.sway, v.shade, v.gloss, v.through, v.u, v.v);
    }
    const { words, clusters, quads } = m.finish();
    expect(quads).toBe(100);
    expect(clusters).toBe(Math.ceil(100 / CLUSTER_QUADS));
    given.forEach((v, i) => {
      const r = readVertex(words, i);
      for (let c = 0; c < 3; c++) { expect(Math.abs(r.p[c]! - v.p[c]!)).toBeLessThan(2e-4); expect(Math.abs(r.n[c]! - v.n[c]!)).toBeLessThan(0.02); expect(Math.abs(r.color[c]! - v.color[c]!)).toBeLessThan(0.03); }
      expect(r.role).toBe(v.role);
      expect(Math.abs(r.sway - v.sway)).toBeLessThan(5e-4);
      expect(Math.abs(r.gloss - v.gloss)).toBeLessThan(0.08);
      expect(Math.abs(r.u - v.u)).toBeLessThan(0.01);
    });
  });
  it('names each picture of a twig in the last byte of a card', () => {
    PICTURES.forEach((p, k) => { if (p === 'tuft') return; const words = new Uint32Array([1, 0, 0, cardWord(k, 0.6)]), v = readVertex(words, 0); expect(v.picture).toBe(k); expect(v.role).toBe(SKIN); expect(v.through * 7).toBeGreaterThanOrEqual(CARD - 1e-6); });
    const layers = new Set([...Object.values(DETAIL_LAYERS), ...PICTURES.flatMap((p) => [pictureLayer(p, false), pictureLayer(p, true)])]);
    expect(layers.size).toBe(FIRST_PICTURE + PICTURES.length * 2);
    expect(Math.max(...layers)).toBe(layers.size - 1);
    for (const p of PICTURES) if (p !== 'tuft') { /* One bare twig covers less of its picture than any leaf. */ expect(leafShare(p), p).toBeGreaterThan(p === 'bare' ? 0.02 : 0.03); expect(leafShare(p), p).toBeLessThanOrEqual(1); }
  });

  const grown = (name: SpeciesName): [string, PlantModel][] => [['light', growModel(name, 0, LIGHT)], ['rich', growModel(name, 0, RICH)], ['rich, second', growModel(name, 1, RICH)]];
  it.each(names)('grows %s whole at every level', (name) => {
    const info = speciesInfo(name), hedge = info.kind === 'hedge', wall = info.kind === 'climber';
    for (const [way, model] of grown(name)) {
      const all = model.levels.map(verticesOf), size = model.levels.map(({ words, quads }) => extentOf(words, quads)), told = `${name}, ${way}`;
      expect(model.pictures.size, told).toBeLessThanOrEqual(PICTURES.length);
      LEVELS.forEach((level) => {
        const { words, clusters, cards, quads, spheres } = model.levels[level]!, vertices = all[level]!, at = `${told}, level ${level}`;
        expect(words.length, at).toBe(clusters * CLUSTER_QUADS * 16);
        expect(cards, at).toBeLessThanOrEqual(clusters);
        expect(cards > 0, at).toBe(vertices.some((v) => v.picture >= 0));
        // Pictures have holes, so none may hide among the clusters that are drawn without them.
        for (let i = 0; i < (clusters - cards) * CLUSTER_QUADS * 4; i++) if (words[i * 4] !== 0 && readVertex(words, i).picture >= 0) throw new Error(`${at}: a card among solid quads`);
        for (const v of vertices) {
          if (!v.p.every(Number.isFinite) || Math.abs(Math.hypot(...v.n) - 1) > 1e-6) throw new Error(`${at}: a broken vertex at ${v.p.join()}`);
          // A clamped vertex would sit on the wall of the space models are stored in.
          if (Math.abs(v.p[0]) > 7.99 || Math.abs(v.p[2]) > 7.99 || v.p[1] > 13.99) throw new Error(`${at}: outgrows its space at ${v.p.join()}`);
        }
        for (let i = 0; i < clusters * CLUSTER_QUADS * 4; i++) {
          if (words[i * 4] === 0) continue;
          const { p } = readVertex(words, i), c = Math.floor(i / CLUSTER_QUADS / 4) * 4;
          if (Math.hypot(p[0] - spheres[c]!, p[1] - spheres[c + 1]!, p[2] - spheres[c + 2]!) > spheres[c + 3]! + 1e-3) throw new Error(`${at}: a vertex outside of its cluster's sphere`);
        }
        expect(quads, at).toBeGreaterThan(0);
        expect(size[level]!.height / size[0]!.height, at).toBeGreaterThan(level === 3 ? 0.6 : 0.7);
        expect(size[level]!.height / size[0]!.height, at).toBeLessThan(level === 3 ? 1.6 : 1.4);
        // The last few blades of a grass stand upright; the cards of a climber or a flower bed may reach out by one of them.
        expect(size[level]!.radius / size[0]!.radius, at).toBeGreaterThan(info.kind === 'grass' ? 0.35 : 0.55);
        expect(size[level]!.radius / size[0]!.radius, at).toBeLessThan(level === 3 ? 1.9 : wall ? 1.7 : 1.5);
      });
      // About as tall and wide as the table says, but for the few centimetres of what lies flat. Grasses arch over their neighbors.
      expect(size[0]!.height, told).toBeGreaterThan(model.height * 0.75 - 0.03);
      expect(size[0]!.height, told).toBeLessThan(model.height * 1.35);
      if (!hedge && !wall) { expect(size[0]!.radius * 2 / info.spread, told).toBeGreaterThan(0.65); expect(size[0]!.radius * 2 / info.spread, told).toBeLessThan(info.kind === 'grass' ? 2.5 : 1.7); }
      const quads = model.levels.map((l) => l.quads);
      quads.slice(1).forEach((q, i) => { expect(q, `${told}, level ${i + 1} of ${quads.join()}`).toBeLessThanOrEqual(quads[i]! * 1.02); });
      expect(quads[0], told).toBeLessThan(info.kind === 'tree' ? 24_000 : 10_000);
      expect(model.levels[3]!.clusters, told).toBeLessThanOrEqual(name === 'spruce' ? 28 : info.kind === 'tree' ? 24 : name === 'prickly-pear' ? 14 : 8);
    }
  });
  // Palms carry a head of fronds, which the wind may comb to one side, and a bough grows only one way.
  it('keeps the leaves of trees and shrubs on every side of the farther levels', () => {
    for (const name of names.filter((n) => ['tree', 'shrub'].includes(speciesInfo(n).kind) && !['agave', 'yucca', 'saguaro', 'prickly-pear', 'palm', 'wind-palm', 'oak-bough'].includes(n))) {
      const model = growModel(name, 0, RICH);
      for (const level of LEVELS) {
        const sides = new Set(verticesOf(model.levels[level]!).filter((v) => v.p[1] > model.height * 0.3).map((v) => Math.floor((Math.atan2(v.p[2], v.p[0]) / Math.PI + 1) * 3.999)));
        expect(sides.size, `${name}, level ${level}`).toBe(8);
      }
    }
  });
  it('gives the larger twigs of the farther levels more light, and leaves a small plant one cluster', () => {
    for (const name of names) {
      const { levels } = growModel(name, 0, RICH), info = speciesInfo(name);
      if (info.height < 0.7) expect(levels[3]!.clusters, name).toBe(1);
      // The leaflets of a palm are single blades up close.
      if (info.kind !== 'tree' || levels[0]!.cards === 0) continue;
      const light = levels.map(({ words, clusters, cards }) => { let sum = 0, n = 0; for (let i = (clusters - cards) * CLUSTER_VERTICES * 4; i < words.length; i += 4) if (words[i] !== 0) { sum += words[i + 3]! >>> 8 & 255; n++; } return sum / n; });
      light.slice(1).forEach((l, i) => { expect(l, `${name}, level ${i + 1} of ${light.map(Math.round).join()}`).toBeGreaterThan(light[0]! * (i === 0 ? 1.02 : 1.1)); });
    }
  });
  it('casts the shadow of a clipped plant from its body alone', () => {
    for (const name of names) {
      const { shade, levels } = growModel(name, 0, RICH), clipped = ['hedge', 'hedge-end', 'topiary-ball', 'topiary-cone', 'boxwood'].includes(name);
      expect(shade !== null, name).toBe(clipped);
      if (!shade) continue;
      expect(shade.quads, name).toBeLessThan(levels[0]!.quads / 4);
      expect(verticesOf(shade).some((v) => v.role === LEAF), name).toBe(false);
      expect(extentOf(shade.words, shade.quads).height, name).toBeGreaterThan(extentOf(levels[0]!.words, levels[0]!.quads).height * 0.85);
    }
  });
  it('grows the same plant from the same seed, and another variant otherwise', async () => {
    const first = growModel('maple', 0, LIGHT).levels.map((l) => l.words), other = growModel('maple', 1, LIGHT).levels[0]!.words;
    vi.resetModules();
    const again = await import('../src/scene/foliage/models');
    expect(again.growModel('maple', 0, LIGHT)).not.toBe(growModel('maple', 0, LIGHT));
    expect(again.growModel('maple', 0, LIGHT).levels.map((l) => l.words)).toEqual(first);
    expect(other).not.toEqual(first[0]);
  });
  it('takes a hedge of the height that is closest', () => {
    expect([0.5, 1.1, 2.6].map((h) => variantFor('hedge', h, 0, 2) % 3)).toEqual([0, 1, 2]);
    expect(variantFor('hedge', 2.4, 0.9, 2)).toBe(5);
    expect(variantFor('oak', 7, 0.999, 2)).toBe(1);
    expect(variantFor('oak', 7, 0, 2)).toBe(0);
  });
});

describe('pictures for the distance', () => {
  const pictures = join(import.meta.dirname, '../public/impostors'), files = (name: string) => [[`${name}.ktx2`, SHEET_WIDTH, SHEET_HEIGHT], [`${name}.normal.ktx2`, SHAPE_WIDTH, SHAPE_HEIGHT]] as const;
  it('are on disk for every species, in the layout that the shader reads', () => {
    expect(readdirSync(pictures).sort()).toEqual(PICTURED.flatMap((name) => files(name).map(([file]) => file)).sort());
    for (const name of PICTURED) {
      for (const [file, wide, high] of files(name)) {
        const bytes = readFileSync(join(pictures, file)), view = new DataView(bytes.buffer, bytes.byteOffset);
        expect([view.getUint32(20, true), view.getUint32(24, true)], file).toEqual([wide, high]);
        expect(view.getUint32(40, true), `${file}, mips`).toBe(Math.floor(Math.log2(wide)) + 1);
      }
      expect(sharpUpTo(name), name).toBeGreaterThan(60); expect(sharpUpTo(name), name).toBeLessThan(190);
    }
  });
  it('hold a direction as two numbers, and give it back', () => {
    for (let i = 0; i < 200; i++) {
      const y = 1 - 1.4 * i / 199, r = Math.sqrt(1 - y * y), n = [r * Math.cos(i * 2.4), y, r * Math.sin(i * 2.4)] as const, two = flatten(...n), [p, q] = two.map((v) => v * ATLAS.reach) as [number, number], far = p * p + q * q;
      expect(Math.max(...two.map(Math.abs))).toBeLessThanOrEqual(1);
      [2 * p, 1 - far, 2 * q].forEach((v, k) => { expect(v / (1 + far)).toBeCloseTo(n[k]!, 6); });
    }
  });
  it.each(homes)('take %s 400 kB to fetch at most, and little memory', (id) => {
    const plan = planOf(id), shown = picturedIn(plan), bytes = shown.flatMap(files).reduce((sum, [file]) => sum + statSync(join(pictures, file)).size, 0);
    expect(bytes).toBeLessThan(400_000);
    expect(shown.length * SHEET_BYTES).toBeLessThan(8 * 1024 * 1024);
    // Whatever a home may draw as a picture is among them.
    for (const plant of plan.plants) { const { species } = settled(plant); if ((PICTURED as readonly string[]).includes(species) && speciesInfo(species).kind === 'tree') expect(shown, species).toContain(species); }
    if (id === 'hillside') expect(shown).toEqual(expect.arrayContaining(['olive', 'cypress', 'viburnum']));
  }, 60_000);
  it('keep brightness and hue apart, and give the color back', () => {
    const luminance = (c: Rgb): number => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
    for (const name of PICTURED) {
      const info = speciesInfo(name), hues = huesOf(name, linear(info.leaf), linear(info.bloom?.[0] ?? '#ffffff'));
      for (const at of [0, 0.25, 0.5, 0.75, 1]) for (const bright of [0.3, 1, 1.6]) {
        const color = hueAt(hues, at).map((v) => v * bright) as unknown as Rgb, found = split(color, hues), back = hueAt(hues, found.at).map((v) => v * found.bright) as unknown as Rgb;
        expect(luminance(back), `${name} at ${at}, ${bright}`).toBeCloseTo(luminance(color), 6);
        back.forEach((v, k) => { expect(Math.abs(v - color[k]!), `${name} at ${at}, ${bright}`).toBeLessThan(0.12 * luminance(color)); });
      }
    }
    const pink = linear('#f3c6d4'), [, crown, fruit] = huesOf('cherry', linear('#4c6b2f'), pink);
    crown.forEach((v, k) => { expect(v / pink[k]!).toBeCloseTo(1, 0); });
    expect(crown[0] / crown[1]).toBeGreaterThan(pink[0] / pink[1]);
    // Among a cherry's blossoms are young leaves, between the leaves of an oak nothing.
    expect(fruit[1]).toBeGreaterThan(fruit[0]); expect(fruit[1]).toBeGreaterThan(fruit[2]);
    expect(huesOf('oak', linear('#4c6b2f'), pink)[2]).toEqual(huesOf('oak', linear('#4c6b2f'), pink)[1]);
    expect(huesOf('citrus', linear('#4c6b2f'), pink)[2]).toEqual(pink);
  });
  it('know the color of the wood that the models have', () => {
    for (const name of PICTURED) {
      const { words, quads } = growModel(name, 0, RICH).levels[0]!, sum = [0, 0, 0];
      let all = 0;
      for (let q = 0; q < quads; q++) {
        const [a, b, c, d] = [0, 1, 2, 3].map((k) => readVertex(words, q * 4 + k)) as [PlantVertex, PlantVertex, PlantVertex, PlantVertex];
        // The ribs and stalks of palm fronds do not take a leaf color either, and are green.
        if (a.role !== FIXED || (name.endsWith('palm') && a.p[1] > 2.8)) continue;
        const u = new Vector3(...c.p).sub(new Vector3(...a.p)), area = u.cross(new Vector3(...d.p).sub(new Vector3(...b.p))).length() / 2;
        all += area;
        for (const { color } of [a, b, c, d]) color.forEach((v, k) => { sum[k]! += v * area / 4; });
      }
      expect(all, name).toBeGreaterThan(0);
      linear(WOOD[name]).forEach((v, k) => { expect(Math.abs(v - sum[k]! / all), `${name}, channel ${k}`).toBeLessThan(0.03); });
    }
  });
});

describe('grass', () => {
  const square = (x: number, z: number, r: number): [number, number][] => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], patch = (o: Partial<GrassPatch> = {}): GrassPatch => ({ outline: square(0, 0, 4), holes: [], height: 0.04, density: 1, kind: 'lawn', ...o });
  it('hashes as the shader does', () => {
    // The shader holds the same steps; these values keep the two from drifting apart unseen.
    expect([0, 1, 2, 0xffffffff].map(hashU)).toEqual([0, 1753845952, 3507691905, 1734902346]);
    for (let i = 0; i < 500; i++) { expect(hashF(i)).toBeGreaterThanOrEqual(0); expect(hashF(i)).toBeLessThan(1); }
    expect(new Set(Array.from({ length: 4000 }, (_, i) => cellKey(i % 80 - 40, Math.floor(i / 80) - 25, 7))).size).toBeGreaterThan(3990);
    const values = Array.from({ length: 4000 }, (_, i) => patchiness(i % 63 * 0.7 - 20, Math.floor(i / 63) * 0.7 - 20)), mean = values.reduce((a, b) => a + b, 0) / values.length;
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...values)).toBeLessThanOrEqual(1);
    expect(mean).toBeGreaterThan(0.4); expect(mean).toBeLessThan(0.6);
  });
  it('covers a patch, leaves its holes free and keeps its height and kind', () => {
    const around = { x: 0, z: 0, reach: 48 }, mask = grassMask([patch({ holes: [square(1, 1, 0.8)] }), patch({ outline: square(9, 0, 2), kind: 'reed', height: 1.2, density: 0.6, y: 0.5 })], (x) => x * 0.1, 512, around);
    const at = (x: number, z: number): number[] => { const i = Math.floor((x - mask.x) / mask.texel), j = Math.floor((z - mask.z) / mask.texel); return [...mask.data.subarray((j * mask.w + i) * 4, (j * mask.w + i) * 4 + 4)]; };
    expect(at(-2, -2)[0]).toBeCloseTo(1, 2);
    expect(at(-2, -2)[1]).toBeCloseTo(-0.2, 2);
    expect(at(-2, -2)[2]).toBeCloseTo(0.04);
    expect(at(1, 1)[0]).toBe(0);
    expect(at(5.5, 0)[0]).toBe(0);
    expect(at(9, 0)[1]).toBeCloseTo(0.5);
    expect(Math.floor(at(9, 0)[3]!)).toBe(KINDS.reed);
    expect(at(9, 0)[3]! - KINDS.reed).toBeCloseTo(0.3, 2);
    const area = Array.from({ length: mask.w * mask.h }, (_, i) => mask.data[i * 4]!).reduce((a, b) => a + b, 0) * mask.texel ** 2;
    expect(area).toBeGreaterThan((64 - 2.56 + 16) * 0.97); expect(area).toBeLessThan((64 - 2.56 + 16) * 1.03);
    const tiles = tilesOf(mask, 1);
    expect(new Set(tiles.map((t) => `${t.x},${t.z}`)).size).toBe(tiles.length);
    for (const [x, z] of [[-4, -4], [3, 3], [0, 0], [7, -2], [10, 1]]) expect(tiles.some((t) => t.x === x && t.z === z), `${x},${z}`).toBe(true);
    expect(tiles.some((t) => t.x === 5)).toBe(false);
  });
  it('stands each blade by its tile and number alone, the first few spread over the whole tile and never in rows', () => {
    const s = { tile: 1.6 }, spots = Array.from({ length: 4096 }, (_, k) => standsAt(s, -3, 5, k, 11));
    for (const [x, z] of spots) { expect(x).toBeGreaterThanOrEqual(-4.8 - 1e-9); expect(x).toBeLessThanOrEqual(-3.2 + 1e-9); expect(z).toBeGreaterThanOrEqual(8 - 1e-9); expect(z).toBeLessThanOrEqual(9.6 + 1e-9); }
    for (const n of [64, 512, 4096]) { const cells = new Array<number>(16).fill(0); for (const [x, z] of spots.slice(0, n)) cells[Math.min(3, Math.floor((x + 4.8) / 0.4)) * 4 + Math.min(3, Math.floor((z - 8) / 0.4))]!++; for (const c of cells) { expect(c / n * 16, `first ${n}`).toBeGreaterThan(0.45); expect(c / n * 16, `first ${n}`).toBeLessThan(n < 100 ? 2 : 1.6); } }
    // In rows, the same few steps would lead from blade to blade again and again.
    const steps = new Map<string, number>(), first = spots.slice(0, 256);
    for (const [x, z] of first) { const near = first.filter((q) => q[0] !== x || q[1] !== z).sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0]!, key = `${Math.round((near[0] - x) * 100)},${Math.round((near[1] - z) * 100)}`; steps.set(key, (steps.get(key) ?? 0) + 1); }
    expect(Math.max(...steps.values())).toBeLessThan(26);
    expect(standsAt(s, -3, 5, 7, 11)).toEqual(spots[7]);
    expect(standsAt(s, -2, 5, 7, 11)[0] - 1.6).not.toBeCloseTo(spots[7]![0], 3);
  });
  it('thins out with distance and hands tall tufts over to their pictures without a gap', () => {
    for (const density of [0.45, 0.8, 1.6]) {
      const s = sward(density), t = tufts(density);
      let last = Infinity;
      for (let d = 0; d <= s.reach + 1; d += 0.25) { const n = chunksAt(s, d); expect(n).toBeLessThanOrEqual(last); expect(n * s.chunk).toBeLessThanOrEqual(bladesOf(s)); last = n; }
      expect(chunksAt(s, 0) * s.chunk).toBe(bladesOf(s));
      expect(last).toBe(0);
      expect(HANDOVER.cards[1]).toBeLessThanOrEqual(HANDOVER.blades[1]);
      expect(HANDOVER.cards[0]).toBeLessThan(HANDOVER.blades[0]);
      for (let d = 0; d < t.reach; d += 0.1) {
        const [blades, cards] = tuftsAt(t, t.full, d);
        expect(blades + cards, `${density} at ${d}`).toBeGreaterThan(0);
        // Cards are there before the first blade starts to go, blades until the last card has come.
        if (d >= t.near * HANDOVER.blades[0]) expect(cards * t.cards, `${density} at ${d}`).toBeGreaterThanOrEqual(t.count * Math.min(1, (t.reach - d) / (t.reach * (1 - LEAVING))));
        if (d < t.near * HANDOVER.cards[1]) expect(blades, `${density} at ${d}`).toBeGreaterThan(0);
      }
      expect(tuftsAt(t, t.full, t.reach)).toEqual([0, 0]);
      // A short budget brings the cards closer, and never leaves a tile bare.
      for (const short of [1, 0.5, LEAST]) for (let d = 0; d < t.reach; d += 0.1) { const [blades, cards] = tuftsAt(t, t.full * short, d), [all] = tuftsAt(t, t.full, d); expect(blades + cards, `${density} at ${d}`).toBeGreaterThan(0); expect(blades).toBeLessThanOrEqual(all); }
    }
  });
});

/** The plants and grass of a home as a renderer sees them, without one. */
function foliageOf(plan: HomePlan, tier: 0 | 1 | 2, mobile = false): { system: FoliageImpostorSystem; plants: PlantField; pass: { targets: string[] | null }; look(eye: readonly number[], at: readonly number[]): number } {
  let clock = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => clock);
  const pass: { targets: string[] | null } = { targets: null }, features = resolveFeatures(tier, { presenting: false, mobile }), lights = { getLights: () => [], isLightsNode: true } as unknown as LightsNode, atlas = { load: async () => undefined, pictures: () => ({ bright: new Texture(), normal: new Texture() }), dispose: () => undefined };
  const system = new FoliageImpostorSystem({ plan, features, ground: createGround(plan.ground), sky: { lightDirection: vec3(0.5, 0.6, 0.3) } as unknown as SkyUniforms, sunLux: float(1), lights, atlas, cutaway: new Cutaway() }), size: readonly [number, number] = mobile ? [1373, 618] : tier === 0 ? [844, 390] : [1920, 1080], info = { frame: 1 };
  const camera = new PerspectiveCamera(60, size[0] / size[1], 0.05, 4000), renderer = { info, getDrawingBufferSize: (v: { set(x: number, y: number): unknown }) => v.set(...size), getMRT: () => pass.targets && { has: (name: string) => pass.targets!.includes(name) } } as unknown as WebGPURenderer, { plants } = system as unknown as { plants: PlantField };
  return { system, plants, pass, look: (eye, at) => {
    camera.position.set(eye[0]!, eye[1]!, eye[2]!); camera.lookAt(new Vector3(at[0]!, at[1]!, at[2]!)); camera.updateProjectionMatrix();
    let most = 0;
    // Plants change their level over a few frames, with both versions there in between.
    for (let i = 0; i < 24; i++) { camera.rotation.y += 0.0005; camera.updateMatrixWorld(); clock += 16.7; info.frame++; plants.prepare(renderer, camera); const { plants: grown, grass } = system.triangles; most = Math.max(most, grown + grass); }
    return most;
  } };
}

describe('plants of a home that opens', () => {
  const open = (id: string) => {
    const plan = planOf(id), cutaway = new Cutaway(), plants = placeHeroes(plan, createGround(plan.ground)), home = new OpenHome(plan, [], { cutaway, get: () => ({}) } as unknown as HomeMaterials), aside = new Aside(plants, plan, cutaway), { x: x0, y: z0, z: x1, w: z1 } = cutaway.region.value;
    const eye = new Vector3((x0 + x1) / 2 + 14, 22, z1 + 24), show = (view: HomeView, from = eye): void => { home.show(view, true); home.update(0, from, true); aside.update(from, home.opened ? home : null, 0, true); };
    return { plan, cutaway, plants, home, aside, eye, show, inside: ({ x, z }: { x: number; z: number }) => x > x0 && x < x1 && z > z0 && z < z1 };
  };
  const untouched = ({ lift, there }: Aside): void => { expect(lift.every((v) => v === 0)).toBe(true); expect(there.every((v) => v === 1)).toBe(true); };

  it('go down with a building beside the lot that makes way, and take their shadows along', () => {
    const plan = planHouse(galleries), plants = placeHeroes(plan, createGround(plan.ground)), cutaway = new Cutaway(), home = new OpenHome(plan, [], { cutaway, get: () => ({}) } as unknown as HomeMaterials), aside = new Aside(plants, plan, cutaway), eye = new Vector3(-12, 24, 28);
    const up = plants.flatMap((p, i) => (hostOf(plan.neighbours!, p) >= 0 ? [i] : [])), show = (view: HomeView): void => { home.show(view, true); home.update(0, eye, true); aside.update(eye, home.opened ? home : null, 0, true); };
    expect(up.length).toBeGreaterThan(5);
    for (const i of up) expect(plants[i]!.hung).toBe(false);
    show({ mode: 'dollhouse' }); expect(home.cleared.length).toBeGreaterThan(0);
    for (const i of up) expect(aside.there[i]).toBe(home.cleared.includes(hostOf(plan.neighbours!, plants[i]!)) ? 0 : 1);
    show({ mode: 'whole' }); untouched(aside);
  });
  it('go with the storey or the roof they stand on, and come back', () => {
    for (const id of homes) {
      const { plan: { storeys }, plants, home, aside, show, inside } = open(id), last = storeys.length - 1, pieces = piecesOf(storeys);
      untouched(aside);
      show({ mode: 'floors' });
      plants.forEach((plant, i) => {
        const { storey, lid } = home.partAt(plant), away = inside(plant) ? (lid ? storey + 1 : storey) * APART + (lid && storey === last ? ROOF_APART : 0) : 0;
        expect(aside.lift[i], `${id}, ${plant.species} at ${plant.x} ${plant.y} ${plant.z}`).toBeCloseTo(away, 4);
        // Not one that stands clear above the ceilings stays down there.
        if (inside(plant) && plant.hung && plant.y > storeys[last]!.ceiling + 0.3 && speciesInfo(plant.species).kind !== 'climber') expect(aside.lift[i], id).toBeGreaterThan(0);
      });
      expect(pieces.length).toBe(storeys.length * 2);
      show({ mode: 'dollhouse' });
      plants.forEach((plant, i) => { if (inside(plant) && home.partAt(plant).lid) expect(aside.there[i], id).toBe(0); });
      show({ mode: 'whole' });
      expect(home.opened).toBe(false);
      untouched(aside);
      expect(aside.moving).toBe(false);
    }
  });
  it('leave with a roof that a meadow grows on', () => {
    const known = specs.find((s) => s.id === 'aurora')!;
    plans.set('meadow', planHouse({ ...known, roofs: known.roofs!.map((r, i) => (i === 7 ? { ...r, planted: 'meadow' as const } : r)) }, { texelsPerMetre: 1 }));
    const { plan, plants, home, aside, show } = open('meadow'), roof = plan.grass.filter(({ kind, y }) => kind !== 'lawn' && y !== undefined && y > plan.storeys[0]!.ceiling);
    expect(roof.length).toBeGreaterThan(0);
    show({ mode: 'floors' });
    for (const { y, outline: [corner] } of roof) { expect(aside.meadow!.above).toBeLessThan(y!); expect(aside.meadow!.lift).toBe(home.partAt({ x: corner![0], y: y!, z: corner![1] }).slice.lift); }
    for (const { y } of plan.grass) if (y === undefined || y < plan.storeys[0]!.ceiling - 1) expect(aside.meadow!.above).toBeGreaterThan((y ?? 0) + 0.5);
    expect(aside.meadow!.lift).toBeGreaterThan(APART);
    expect(plants.filter(({ y }, i) => y > 3.6 && aside.lift[i] === aside.meadow!.lift).length).toBeGreaterThan(50);
    show({ mode: 'dollhouse' });
    expect(aside.meadow!.there).toBe(0);
    show({ mode: 'whole' });
    expect(aside.meadow).toMatchObject({ lift: 0, there: 1 });
  });
  it('leave with the half that a plane cuts off, unless they grow in the ground', () => {
    let gone = 0;
    for (const id of homes) for (const axis of ['x', 'z'] as const) for (const flip of [false, true]) {
      const { plan, plants, home, cutaway, aside, show, inside } = open(id);
      show({ mode: 'cut', cut: { axis, at: 0.55, flip } });
      const { value: plane } = cutaway.plane;
      expect(cutaway.cutting.value).toBe(1);
      plants.forEach((plant, i) => {
        const past = plant.x * plane.x + plant.y * plane.y + plant.z * plane.z - plane.w, { kind } = speciesInfo(plant.species);
        if (inside(plant) && plant.hung && past > 0.15) { gone++; expect(aside.there[i], `${id}, ${plant.species}`).toBe(0); }
        // A hill before the rooms is cut away together with what grows on it, and the house next door goes with its front garden.
        else if (kind !== 'tree' && !home.uprooted(plant.x, plant.z) && !home.cleared.includes(hostOf(plan.neighbours ?? [], plant)) && (!plant.hung || past < -0.15 || !inside(plant))) expect(aside.there[i], `${id}, ${plant.species}`).toBe(1);
      });
    }
    expect(gone).toBeGreaterThan(100);
  });
  it('make way where trees stand before open rooms, over some frames, and only then', () => {
    const { plants, plan, home, aside, eye, show } = open('payorote'), before = (from: Vector3): number[] => { show({ mode: 'floors' }, from); return plants.flatMap((plant, i) => (aside.there[i]! < 1 && speciesInfo(plant.species).kind === 'tree' ? [i] : [])); };
    const { min, max } = plan.bounds, middle = new Vector3((min[0] + max[0]) / 2, 5, (min[2] + max[2]) / 2), trees = plants.flatMap((plant, i) => (speciesInfo(plant.species).kind === 'tree' && Math.hypot(plant.x - middle.x, plant.z - middle.z) > 6 ? [{ i, plant }] : []));
    expect(trees.length).toBeGreaterThan(1);
    for (const { i, plant } of trees) {
      // Seen past the tree it is in the way, seen from the other side it is not.
      const crown = new Vector3(plant.x, plant.y + plant.height * 0.6, plant.z), from = crown.clone().add(crown.clone().sub(middle).normalize().multiplyScalar(12)), across = middle.clone().multiplyScalar(2).sub(from).setY(from.y);
      expect(before(from), plant.species).toContain(i);
      expect(aside.there[i]).toBeCloseTo(THINNED, 5);
      expect(before(across), plant.species).not.toContain(i);
      // On its way it is never faster than a jump of a tenth in a frame, and it arrives.
      home.update(0, from, true); let last = aside.there[i]!, frames = 0;
      do { aside.update(from, home, 1 / 60); expect(Math.abs(aside.there[i]! - last)).toBeLessThan(0.1); last = aside.there[i]!; frames++; } while (aside.moving && frames < 200);
      expect(last).toBeCloseTo(THINNED, 5);
      expect(frames).toBeGreaterThan(10);
      // At rest nothing is worked out or sent anew.
      aside.update(from, home, 1 / 60);
      expect(aside.changed).toEqual([]);
    }
    show({ mode: 'whole' }, eye);
    untouched(aside);
  });
  it('see what hides what', () => {
    const min = new Vector3(-5, 0, -4), max = new Vector3(5, 6, 4), eye = new Vector3(0, 8, 30), at = (x: number, y: number, z: number, radius = 2): boolean => hides(eye, new Vector3(x, y, z), radius, min, max);
    expect(at(0, 5, 12)).toBe(true);
    expect(at(0, 5, -12)).toBe(false);
    expect(at(14, 5, 12)).toBe(false);
    expect(at(0, 30, 12)).toBe(false);
    expect(at(0, 5, 45)).toBe(false);
    expect(at(0, 8, 29.5)).toBe(true);
    // Right beside the home, level with it: before nothing.
    expect(at(12, 3, 0)).toBe(false);
  });
});

describe.each([['tier 0', 0, false, 118_000], ['a phone on tier 1', 1, true, 118_000], ['tier 1', 1, false, 340_000], ['tier 2', 2, false, 340_000]] as const)('everything that grows on %s', (_, tier, mobile, limit) => {
  it(`stays within ${limit} triangles in every home, from the street, the garden and above`, () => {
    expect(isLight(resolveFeatures(tier, { presenting: false, mobile })) ? PLANT_BUDGET.light.all : PLANT_BUDGET.full.all).toBe(limit);
    for (const id of homes) {
      const plan = planOf(id), { system, look } = foliageOf(plan, tier, mobile), ground = createGround(plan.ground), { min, max } = plan.bounds, x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, r = Math.max(max[0] - min[0], max[2] - min[2]) / 2 + 7;
      const views = [[plan.viewpoint.eye, plan.viewpoint.target], ...[0, 1, 2, 3].map((k) => { const a = (k + 0.5) * Math.PI / 2, ex = x + Math.sin(a) * r, ez = z + Math.cos(a) * r; return [[ex, ground(ex, ez) + (k === 3 ? 12 : 1.65), ez], [x, ground(x, z) + 1, z]] as const; })] as const;
      let draws = 0;
      system.group.traverse((o) => { if (o instanceof Mesh) draws++; });
      expect(draws, `${id}, draws`).toBeLessThan(40);
      views.forEach(([eye, at], i) => { const most = look(eye, at); expect(most, `${id}, view ${i}`).toBeGreaterThan(0); expect(most, `${id}, view ${i}`).toBeLessThanOrEqual(limit); });
      system.dispose();
    }
  });
});

describe('walls before plants', () => {
  type Box = [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number];
  const box = (...[x0, x1, y0, y1, z0, z1]: Box) => ({ min: [x0, y0, z0] as [number, number, number], max: [x1, y1, z1] as [number, number, number] });
  /** A wall across the view 4 m ahead, with a window 1.2 m wide in the middle of it, in the pieces that a home is built of. */
  const wall = [box(-5, -0.6, 0, 2.7, 4, 4.15), box(0.6, 5, 0, 2.7, 4, 4.15), box(-0.6, 0.6, 0, 0.9, 4, 4.15), box(-0.6, 0.6, 2.1, 2.7, 4, 4.15)], eye = { x: 0, y: 1.6, z: 0 };
  const hidden = (solid: Box[], x: number, foot: number, z: number, radius: number, tall: number, from = eye): boolean => { const walls = new Walls(solid.map((b) => box(...b)), 1); walls.stand(from); return walls.hide(0, x, foot, z, radius, tall); };
  const pieces = wall.map(({ min, max }): Box => [min[0], max[0], min[1], max[1], min[2], max[2]]);

  it('hide what stands behind them, and nothing that shows through a window, over them or beside them', () => {
    expect(hidden(pieces, 3, 0, 7, 0.5, 1.2)).toBe(true);
    // Below the sill, behind two pieces at once, and behind a seam between them.
    expect(hidden(pieces, 0, 0, 5, 0.4, 0.4)).toBe(true);
    expect(hidden(pieces, 0.95, 0, 5, 0.5, 0.5)).toBe(true);
    expect(hidden(pieces, 0, 0, 7, 0.5, 1.8)).toBe(false);
    expect(hidden(pieces, 1.4, 0, 7, 0.5, 1.8)).toBe(false);
    expect(hidden(pieces, 3, 0, 12, 2, 9)).toBe(false);
    expect(hidden(pieces, 7.5, 0, 6, 0.5, 1)).toBe(false);
    // Before the wall, on it, and around the viewer.
    expect(hidden(pieces, 3, 0, 3, 0.4, 1)).toBe(false);
    expect(hidden(pieces, 3, 0, 4, 0.5, 2)).toBe(false);
    expect(hidden(pieces, 0.2, 0, 0.2, 1, 2)).toBe(false);
    expect(hidden([], 3, 0, 7, 0.5, 1.2)).toBe(false);
  });

  it('let a plant show through a narrow gap, and forget it as the viewer goes on', () => {
    const gap = (width: number): Box[] => [[-5, 0, 0, 2.7, 4, 4.15], [width, 5, 0, 2.7, 4, 4.15]];
    expect(hidden(gap(0), 0, 0, 9, 0.8, 1.5)).toBe(true);
    expect(hidden(gap(0.05), 0, 0, 9, 0.8, 1.5)).toBe(false);
    const walls = new Walls(gap(0.3).map((b) => box(...b)), 1), at = (x: number): boolean => { walls.stand({ x, y: 1.6, z: 0 }); return walls.hide(0, 0, 0, 9, 0.3, 1.5); };
    expect(at(0.2)).toBe(false);
    for (let x = 0.2; x < 3; x += 0.05) at(x);
    expect(at(3)).toBe(true);
    for (let x = 3; x > 0.2; x -= 0.05) at(x);
    expect(at(0.2)).toBe(false);
  });

  it('hide most of a garden from indoors, and nothing that lines of sight get to', () => {
    let asked = 0, away = 0;
    for (const id of homes) {
      const plan = planOf(id), ground = createGround(plan.ground), walls = new Walls(plan.occluders, plan.plants.length), { min, max } = plan.bounds, x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, r = Math.max(max[0] - min[0], max[2] - min[2]) * 0.6 + 6, rooms = plan.rooms.filter((room) => room.indoor);
      const blocked = (from: readonly number[], to: readonly number[]): boolean => plan.occluders.some((b) => { let t0 = 0, t1 = 1; for (let k = 0; k < 3 && t0 <= t1; k++) { const d = to[k]! - from[k]!, a = (b.min[k]! - from[k]!) / d, c = (b.max[k]! - from[k]!) / d; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); } return t0 <= t1; });
      const eyes = [...[0, 0.5, 0.99].map((share) => ({ indoor: true, from: rooms[Math.floor(rooms.length * share)]!.capture })), ...[0, 1, 2].map((k) => ({ indoor: false, from: [x + Math.sin(k * 2.1 + 0.4) * r, 1.7 + k * 3, z + Math.cos(k * 2.1 + 0.4) * r] }))];
      for (const { indoor, from } of eyes) {
        walls.stand({ x: from[0]!, y: from[1]!, z: from[2]! });
        plan.plants.forEach((p, i) => {
          const { spread, height } = settled(p), foot = p.y ?? ground(p.x, p.z), wide = spread / 2, dx = p.x - from[0]!, dz = p.z - from[2]!, flat = Math.hypot(dx, dz), hides = walls.hide(i, p.x, foot, p.z, wide, height);
          if (indoor) { asked++; if (hides) away++; }
          // A gap that is wider and higher than this many radians would have been found.
          if (!hides || Math.min(2 * wide, height) / flat / 4 < 0.008) return;
          const open = Array.from({ length: 25 }, (_, k) => { const side = (k % 5 / 2 - 1) * wide * 0.96 / flat; return !blocked(from, [p.x + dz * side, foot + height * (0.02 + 0.24 * Math.floor(k / 5)), p.z - dx * side]); });
          for (let k = 0; k < 20; k++) if (k % 5 < 4 && open[k] && open[k + 1] && open[k + 5] && open[k + 6]) throw new Error(`${id}: ${p.species} ${i} shows from ${from.map((v) => v.toFixed(1)).join(', ')}`);
        });
      }
    }
    expect(away / asked).toBeGreaterThan(0.6);
  });

  it('hide plants only while the home is closed', () => {
    const plan = planOf('seraphine'), { plants, look, system } = foliageOf(plan, 0), room = plan.rooms.find((r) => r.indoor && r.level === 0)!, drawn = (): number => { look(room.capture, [room.capture[0] + 1, room.capture[1], room.capture[2] + 0.2]); return (plants as unknown as { order: number[] }).order.length; };
    const closed = drawn();
    plants.enclose(false);
    const open = drawn();
    plants.enclose(true);
    expect(closed).toBeLessThan(open * 0.7);
    expect(drawn()).toBe(closed);
    system.dispose();
  });
});

describe('the pass that finds the ambient occlusion', () => {
  it('leaves out plants on tier 1 and draws them on tier 2, whose passes all need them', () => {
    for (const [tier, left] of [[1, true], [2, false]] as const) {
      const plan = planOf('aurora'), { system, look, pass } = foliageOf(plan, tier), counts = (): number => { let n = 0; system.group.traverse((o) => { if (o instanceof Mesh && /^plants(\.masked)?$/.test(o.name)) n += (o.geometry as InstancedBufferGeometry).instanceCount; }); return n; };
      look(plan.viewpoint.eye, plan.viewpoint.target);
      const all = counts();
      expect(all).toBeGreaterThan(0);
      pass.targets = ['output'];
      look(plan.viewpoint.eye, plan.viewpoint.target);
      expect(counts() === 0, `tier ${tier}`).toBe(left);
      pass.targets = ['output', 'emissive'];
      look(plan.viewpoint.eye, plan.viewpoint.target);
      expect(counts()).toBeGreaterThan(0);
      system.dispose();
    }
  });
});
