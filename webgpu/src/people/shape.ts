import type { Object3D } from 'three/webgpu';
import type { Disposable } from '../core/ResourceScope';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { Held } from './Figure';
import type { Place } from './places';
import type { Being, Doing } from './types';

/** What a figure is to do right now. Whoever draws it finds the steps, the turn of the head and the rest. */
export interface Bearing {
  /** Where its feet are to be, on a floor: it walks there by itself, at its own pace. */ at: Readonly<Vec3>;
  /** Degrees it faces, 0 = south. */ turn: number;
  doing: Doing;
  /** What it has in its hands while it stands with somebody. */ holds?: Held | null;
  /** Where it is by its day, when nobody talks to it: it goes there by itself, sits down where one sits and does what it does there. */ place?: Place | null;
  /** Whom or what it looks at. */ look: Readonly<Vec3> | null;
  speaking: boolean;
  /** 0 when only its light is there, 1 when the figure is. */ presence: number;
  /** Less motion was asked for. */ still: boolean;
}
/** A companion with a body. */
export interface Figure extends Disposable {
  readonly group: Object3D;
  /** A different guide needs this slot before it can borrow a body. */
  readonly atCapacity?: boolean;
  /** Metres. */ readonly height: number;
  /** Where its light is worn while it has a body, over the feet: before the chest. */ readonly heart: Readonly<Vec3>;
  /** Where its feet are by now, and the degrees it faces. */ readonly feet: Readonly<Vec3>; readonly facing: number;
  /** Returns whether the picture changed. */ update(seconds: number, bearing: Bearing): boolean;
}
/** Makes a body for a companion; null where there is none for it. Without one, companions are lights and nothing offers a shape. */
export type Sculptor = (being: Being) => Promise<Figure | null>;
