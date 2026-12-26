import type { Aabb, MeshBuilder, Vec3 } from '../geometry/MeshBuilder';

/** A model of someone's own in the file of a home: a glTF file, and where it stands. */
export interface ModelSpec {
  /** Where its .glb or .gltf file is, as seen from the home's own file. */ url: string;
  /** The middle of its foot, [x, z]. */ at: readonly [number, number];
  /** Width, height and depth in metres. The model is fitted in there and keeps its proportions. */ size: Vec3;
  /** Degrees counter-clockwise from above; 0 faces south, 90 east. */ turn?: number | undefined;
  /** Metres of its base above the floor. */ y?: number | undefined;
  /** The id of the storey it stands on; the lowest one when left out. */ level?: string | undefined;
  /** Visitors walk around it unless this is false. */ solid?: boolean | undefined;
}

/** One that has found its place. */
export interface PlacedModel { url: string; /** The index of its room in `HomePlan.rooms`, or that of the open sky. */ zone: number; /** The middle of its base. */ at: Vec3; /** Degrees. */ turn: number; size: Vec3; /** Those among the plan's that belong to it. */ colliders: Aabb[] }

/** Nobody knows its shape while a home is planned, only that most furniture stands on legs: the share of its height that light passes under, and that of its width that stands back all around. */
const UNDER = 0.35, BACK = 0.08;

/** Keeps a place free for a model: people walk around it, and the floor and the wall it stands at lie in its shade. */
export function placeModel(b: MeshBuilder, { url, size, turn = 0, solid = true }: ModelSpec, at: Vec3, zone: number): PlacedModel {
  const [w, h, d] = size, from = b.colliders.length, x = w * (0.5 - BACK), z = d * (0.5 - BACK);
  b.place(at, turn, () => {
    b.occluder([-x, h * UNDER, -z], [x, h, z]);
    if (solid) b.collider([-w / 2, 0, -d / 2], [w / 2, h, d / 2]);
  });
  return { url, zone, at, turn, size: [w, h, d], colliders: b.colliders.slice(from) };
}
