import { BufferAttribute, BufferGeometry, DataTexture, DataUtils, DoubleSide, DynamicDrawUsage, Group, HalfFloatType, Mesh, NearestFilter, RGFormat, Vector2, Vector3, type LightsNode, type Material, type MeshStandardNodeMaterial, type Node, type NodeMaterial, type Object3D } from 'three/webgpu';
import { attribute, float, mix, mx_noise_float, normalWorldGeometry, positionWorld, select, smoothstep, texture, uniform, varying, vec2, vec3 } from 'three/tsl';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { MaterialLibrary } from '../rendering/materials/ArchitecturalMaterials';
import { beyond, TOLD, type EarthCut, type Opening } from './earthCut';

type F = Node<'float'>; type B = Node<'bool'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>;

/** Metres that turf and the dark earth under it go down, and how far their lower edges waver. */
const TURF = 0.05, TOPSOIL = 0.3, WAVER = 0.07, /** Deep enough for neither. */ BARE = 0.45;
/** Metres that the bottom of the cut runs on under the land around it. */
const DIP = 0.04;

/**
 * Draws the cut that an opened home needs in its hill: takes the earth out of the land, and puts in what shows there, down to the floor before the rooms. Land and cut
 * read the same map, so that one begins exactly where the other ends. It is there only while the home is open; the land is drawn without it otherwise.
 */
export class Pit implements Disposable {
  readonly group = new Group();
  private readonly scope = new ResourceScope();
  /** Metres of earth taken away, and the height of what is left. */
  private readonly map: DataTexture;
  private readonly data: Uint16Array;
  private readonly plane = uniform(new Vector3(...NOWHERE));
  /** The materials of the land with the cut in them, by those without. */
  private readonly cut = new Map<Material, Material>();
  private readonly whole = new Map<Mesh, Material>();
  private readonly floor: BufferGeometry;
  private readonly faces: BufferGeometry;
  /** Whether a place lies on the side of the plane that is gone, and whether its earth is. */
  private readonly past: B;
  private readonly there: B;
  private readonly height: F;
  /** The upright ends of the earth. */
  private readonly ends: Object3D;

  constructor(private readonly earth: EarthCut, private readonly land: Object3D, { library, lights }: { library: MaterialLibrary; lights: LightsNode }) {
    const { columns, rows, x0, z0, x1, z1, dx, dz } = earth, count = columns * rows;
    this.group.name = 'pit';
    this.group.visible = false;
    this.data = new Uint16Array(count * 2);
    this.map = this.scope.own(new DataTexture(this.data as Uint16Array<ArrayBuffer>, columns, rows, RGFormat, HalfFloatType));
    this.map.name = 'earth.cut';
    // Read without a sampler, and smoothed by hand below: the land of a country has all sixteen that a shader may have.
    this.map.minFilter = this.map.magFilter = NearestFilter;
    const p = positionWorld, corner = uniform(new Vector2(x0 - dx / 2, z0 - dz / 2)), span = uniform(new Vector2(columns * dx, rows * dz)), { plane } = this;
    const size = vec2(columns, rows), at = p.xz.sub(corner).div(span).mul(size).sub(0.5).toVar(), low = at.floor().toVar(), part = at.sub(low).toVar(), read = (x: number, z: number) => texture(this.map, low.add(vec2(x + 0.5, z + 0.5)).div(size) as unknown as V2).level(float(0)).xy;
    const here = mix(mix(read(0, 0), read(1, 0), part.x), mix(read(0, 1), read(1, 1), part.x), part.y).toVar(), around = p.x.greaterThan(x0).and(p.x.lessThan(x1)).and(p.z.greaterThan(z0)).and(p.z.lessThan(z1));
    this.past = p.x.mul(plane.x).add(p.z.mul(plane.y)).greaterThan(plane.z) as unknown as B;
    this.there = around.and(here.x.greaterThan(0)).and(this.past) as unknown as B;
    this.height = here.y as unknown as F;
    this.floor = this.sheet(count, (columns - 1) * (rows - 1) * 6);
    this.faces = this.sheet((columns + rows) * 12, (columns + rows) * 18);
    const place = this.floor.getAttribute('position') as BufferAttribute;
    for (let j = 0, i = 0; j < rows; j++) for (let k = 0; k < columns; k++, i++) { place.setX(i, x0 + k * dx); place.setZ(i, z0 + j * dz); }
    const floor = this.soil(library, lights), faces = this.soil(library, lights);
    // It is whole past its end, where it dips under the land: that way an upright side has no gap at its top.
    floor.maskNode = this.past as unknown as typeof floor.maskNode;
    for (const [name, geometry, material] of [['pit:floor', this.floor, floor], ['pit:faces', this.faces, faces]] as const) {
      const mesh = new Mesh(geometry, material);
      mesh.name = name;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.group.add(mesh);
    }
    this.ends = this.group.getObjectByName('pit:faces')!;
  }

  /** Follows the home. Returns whether anything changed. `changed`: the cut has been worked out anew. */
  show(opening: Opening | null, changed: boolean): boolean {
    const open = opening !== null, turned = this.group.visible !== open;
    this.group.visible = open;
    this.swap(open);
    if (!open) this.plane.value.set(...NOWHERE);
    if (!open || !(changed || turned)) return turned;
    const { plane } = opening, sign = plane?.flip ? -1 : 1;
    if (!plane || plane.axis === 'y') this.plane.value.set(0, 0, -1); else this.plane.value.set(plane.axis === 'x' ? sign : 0, plane.axis === 'z' ? sign : 0, plane.at * sign);
    this.fill(); this.face(opening);
    return true;
  }

  dispose(): void { this.swap(false); this.group.clear(); this.scope.dispose(); }

  /** Mows the lawn where its ground is gone. Its materials belong to this home alone and keep that; while the home is closed no ground is. */
  mow(plants: Object3D): void {
    plants.traverse((object) => {
      const material = (object as Mesh).material as NodeMaterial | undefined;
      if (!material?.name.startsWith('grass.') || material.userData.mown) return;
      const { maskNode } = material, stays = this.there.not();
      material.userData.mown = true;
      material.maskNode = (maskNode ? (maskNode as unknown as B).and(stays) : stays) as unknown as NodeMaterial['maskNode'];
      material.needsUpdate = true;
    });
  }

  /** Gives the land its materials with or without the cut. The sides of its plate come later than the rest. */
  private swap(open: boolean): void {
    if (!open) { for (const [mesh, material] of this.whole) mesh.material = material; this.whole.clear(); return; }
    this.land.traverse((object) => {
      const mesh = object as Mesh;
      // Nothing is dug past the edge of the lot.
      if (!mesh.isMesh || !mesh.name.startsWith('terrain:') || mesh.name === 'terrain:beyond' || this.whole.has(mesh)) return;
      const material = mesh.material as Material;
      let own = this.cut.get(material);
      if (!own) {
        own = this.scope.own((material as MeshStandardNodeMaterial).clone());
        // A clone gets a copy of these as plain data, in which the nodes of a shader are lost.
        own.userData = material.userData;
        // The land goes wherever earth is gone; of an upright side only what stands over the cut.
        (own as NodeMaterial).maskNode = (mesh.name === 'terrain:sides' ? this.there.and(positionWorld.y.greaterThan(this.height)) : this.there).not() as unknown as NodeMaterial['maskNode'];
        this.cut.set(material, own);
      }
      this.whole.set(mesh, material);
      mesh.material = own;
    });
  }

  private sheet(corners: number, most: number): BufferGeometry {
    const geometry = this.scope.own(new BufferGeometry());
    for (const [name, size] of [['position', 3], ['deep', 1]] as const) { const own = new BufferAttribute(new Float32Array(corners * size), size); own.setUsage(DynamicDrawUsage); geometry.setAttribute(name, own); }
    const index = new BufferAttribute(new Uint32Array(most), 1);
    index.setUsage(DynamicDrawUsage);
    geometry.setIndex(index);
    geometry.setDrawRange(0, 0);
    return geometry;
  }

  /** The bottom of the cut and its slopes. */
  private fill(): void {
    const { earth: { columns, rows, taken, left, tops, open }, data, floor } = this, place = floor.getAttribute('position') as BufferAttribute, deep = floor.getAttribute('deep') as BufferAttribute, index = floor.index!, into = index.array as Uint32Array;
    const shown = (i: number): boolean => taken[i]! > 0 || open[i]! > 0;
    for (let i = 0; i < taken.length; i++) {
      data[i * 2] = DataUtils.toHalfFloat(open[i] ? 1 : taken[i]! / TOLD); data[i * 2 + 1] = DataUtils.toHalfFloat(left[i]!);
      // Under the rooms nothing ever grew, however little earth was taken there.
      place.array[i * 3 + 1] = shown(i) ? left[i]! : tops[i]! - DIP; deep.array[i] = Math.max(taken[i]! >= TOLD || open[i] ? BARE : 0, tops[i]! - left[i]!);
    }
    let n = 0;
    for (let j = 0; j + 1 < rows; j++) for (let k = 0; k + 1 < columns; k++) {
      const a = j * columns + k, b = a + 1, c = a + columns, d = c + 1;
      if (!shown(a) && !shown(b) && !shown(c) && !shown(d)) continue;
      // Two slopes meet in a valley: the crease runs along whichever diagonal lies lower.
      if (left[a]! + left[d]! < left[b]! + left[c]!) { into[n++] = a; into[n++] = c; into[n++] = d; into[n++] = a; into[n++] = d; into[n++] = b; } else { into[n++] = a; into[n++] = c; into[n++] = b; into[n++] = b; into[n++] = c; into[n++] = d; }
    }
    floor.setDrawRange(0, n);
    this.map.needsUpdate = place.needsUpdate = deep.needsUpdate = index.needsUpdate = true;
  }

  /** The upright ends of the earth: along the plane that cuts the home, and along the edge of the lot, past which nothing is dug. */
  private face(opening: Opening): void {
    const { earth, faces } = this, { x0, z0, x1, z1, columns, rows, dx, dz } = earth, { plane } = opening, place = faces.getAttribute('position') as BufferAttribute, deep = faces.getAttribute('deep') as BufferAttribute, index = faces.index!;
    let v = 0, n = 0;
    /** From one place to the next along a line, seen from `side` metres off it where the earth is gone. */
    const wall = (x: number, z: number, way: 'x' | 'z', side: number): void => {
      const steps = way === 'x' ? columns : rows, first = v;
      for (let i = 0; i < steps; i++) {
        const px = way === 'x' ? x0 + i * dx : x, pz = way === 'z' ? z0 + i * dz : z, qx = way === 'x' ? px : px + side, qz = way === 'z' ? pz : pz + side, high = earth.at(px, pz, CLOSED), cut = beyond(opening, qx, qz) ? earth.floor(qx, qz, opening) : null;
        // Under the rooms stands the home itself.
        const low = !cut || cut.inside ? high : Math.min(high, cut.y);
        for (const y of [low, high]) { place.setXYZ(v, px, y, pz); deep.setX(v, high - y); v++; }
      }
      for (let i = 0; i + 1 < steps; i++) { const a = first + i * 2; if (deep.getX(a) <= 0 && deep.getX(a + 2) <= 0) continue; for (const k of [a, a + 2, a + 1, a + 1, a + 2, a + 3]) index.setX(n++, k); }
    };
    if (plane && plane.axis !== 'y') {
      const side = plane.flip ? -1e-3 : 1e-3;
      if (plane.axis === 'x' && plane.at > x0 && plane.at < x1) wall(plane.at, 0, 'z', side); else if (plane.axis === 'z' && plane.at > z0 && plane.at < z1) wall(0, plane.at, 'x', side);
    }
    wall(x0, 0, 'z', 1e-3); wall(x1, 0, 'z', -1e-3); wall(0, z0, 'x', 1e-3); wall(0, z1, 'x', -1e-3);
    faces.setDrawRange(0, n);
    // A home whose earth ends nowhere upright has none of them, and a browser warns of a drawing without a triangle.
    this.ends.visible = n > 0;
    place.needsUpdate = deep.needsUpdate = index.needsUpdate = true;
  }

  /** Cut earth: a line of roots, dark topsoil, and under it lighter ground in uneven beds. */
  private soil(library: MaterialLibrary, lights: LightsNode): MeshStandardNodeMaterial {
    const earth = this.scope.own(library.surface('soil')), p = positionWorld, noise = (metres: number, seed: number): F => mx_noise_float(vec3(p.x.add(seed), p.y.mul(2.2), p.z).div(metres)) as unknown as F;
    earth.name = 'earth.pit';
    earth.lightsNode = lights;
    earth.flatShading = true;
    earth.side = DoubleSide;
    earth.normalNode = null;
    earth.roughnessNode = float(0.96);
    const deep = varying(attribute<'float'>('deep', 'float')).add(noise(0.6, 3).mul(WAVER)).toVar(), flat = vec2(p.x, p.z) as unknown as V2, upright = vec2(p.x.add(p.z), p.y.mul(-1)) as unknown as V2;
    const grain = library.albedo('soil', select(normalWorldGeometry.y.abs().greaterThan(0.6), flat, upright) as unknown as V2), beds = noise(1.9, 11).mul(0.5).add(p.y.mul(3.1).add(noise(3, 7).mul(2)).sin().mul(0.5)).toVar();
    const under = mix(vec3(2.5, 2.35, 2.05), vec3(3.3, 3.0, 2.5), smoothstep(-0.5, 0.6, beds)), tone = mix(vec3(1.05, 1, 0.95), under, smoothstep(TOPSOIL - 0.06, TOPSOIL + 0.08, deep));
    earth.colorNode = grain.mul(mix(vec3(1.0, 1.25, 0.7), tone, smoothstep(TURF * 0.4, TURF, deep))).mul(noise(0.16, 23).mul(0.22).add(1)) as unknown as V3;
    return earth;
  }
}
/** A plane past which nothing lies. */
const NOWHERE = [0, 0, 1] as const;
/** Nothing is open: the ground as it lies. */
const CLOSED: Opening = { sides: [0, 0, 0, 0], top: -1 };
