import { Euler, Group, Quaternion, Vector3, type ArrayCamera, type Object3D } from 'three/webgpu';
import { headingOf } from '../navigation/pose';
import type { Vec3 } from '../scene/geometry/MeshBuilder';

/** How high the eyes are when a headset does not know where the floor is, in metres. */
const EYES = 1.6;

/**
 * The real room a headset is worn in, laid into the world of the home. Moving or turning it moves the wearer. At a scale above 1
 * the wearer is a giant and the home a model: the eyes move further in the world, while the world keeps its own metres, so light
 * and textures stay as they are.
 */
export class Rig {
  /** Carries the camera, whose pose three.js sets from the headset. */
  readonly group = new Group();
  /** Carries what is in the real room, in its metres: controllers, hands, the panel. */
  readonly tools = new Group();
  /** World position of the head, and which way it faces in the real room. */
  readonly head = new Vector3();
  readonly gaze = new Quaternion();
  /** Metres in the world for each metre in the real room. */
  scale = 1;
  /** Metres someone who sits is raised by. */
  lift = 0;
  /** The head in the real room. */
  readonly local = new Vector3();
  private readonly base: number;
  private yaw = 0;
  private floor = 0;

  constructor(private readonly camera: Object3D, knowsFloor: boolean) {
    this.base = knowsFloor ? 0 : EYES;
    this.group.name = 'xr.rig'; this.tools.name = 'xr.tools';
    this.group.add(camera);
  }

  /** Which way the head faces in the real room. */
  get facing(): number { return headingOfGaze(this.gaze); }
  /** Which way it faces in the home. */
  get heading(): number { return this.yaw + this.facing; }
  /** The floor under the wearer. */
  get feet(): Vec3 { return [this.head.x, this.floor, this.head.z]; }
  /** How high the head is above the real floor. */
  get height(): number { return this.local.y + this.base; }

  /** Takes over where the headset is in this frame. False while it does not know. */
  read(frame: XRFrame, space: XRReferenceSpace, eyes: ArrayCamera): boolean {
    const pose = frame.getViewerPose(space);
    if (!pose) return false;
    const { position: p, orientation: q } = pose.transform;
    this.local.set(p.x, p.y, p.z); this.gaze.set(q.x, q.y, q.z, q.w);
    if (this.scale !== 1) {
      pose.views.forEach((view, i) => {
        const eye = eyes.cameras[i];
        if (!eye) return;
        eye.matrix.fromArray(view.transform.matrix);
        for (const k of [12, 13, 14]) eye.matrix.elements[k]! *= this.scale;
        if (i === 0) eyes.matrix.copy(eye.matrix);
      });
    }
    this.apply();
    return true;
  }

  /** Puts the wearer's feet at a place, facing a heading. */
  place([x, y, z]: Vec3, heading: number): void {
    this.yaw = heading - this.facing;
    this.floor = y;
    const h = this.swing(this.local);
    this.group.position.set(x - h.x, 0, z - h.z);
    this.apply();
  }

  /** Turns the wearer on the spot, about their head. */
  turn(angle: number): void { const [x, , z] = this.feet; this.place([x, this.floor, z], this.heading + angle); }

  /** Lets the floor under the wearer rise or fall, for someone who walks up a real step's worth of virtual ones. */
  level(floor: number): void { this.floor = floor; this.apply(); }

  /** Sets the home as a model into the room: a point of the home is brought to a point of the room, turned by a yaw. */
  hold(point: Vec3, at: Vector3, yaw: number, scale: number): void {
    this.yaw = yaw; this.scale = scale; this.floor = point[1];
    const h = this.swing(at);
    this.group.position.set(point[0] - h.x, 0, point[2] - h.z);
    // The floor of the room is as far below the model as the model is above it.
    this.floor = point[1] - (at.y + this.base + this.lift) * scale;
    this.apply();
  }

  /** From the real room to the home, for points and for directions. */
  toWorld(point: Vector3): Vector3 { return point.applyMatrix4(this.tools.matrixWorld); }
  directionToWorld(direction: Vector3): Vector3 { return direction.applyQuaternion(this.group.quaternion); }
  toRoom(point: Vector3): Vector3 { return this.tools.worldToLocal(point); }

  release(): void { this.camera.removeFromParent(); this.group.removeFromParent(); this.tools.removeFromParent(); }

  /** A point of the real room, turned and scaled as in the home, from where the rig stands. */
  private swing(point: Vector3): Vector3 { return point.clone().multiplyScalar(this.scale).applyEuler(new Euler(0, this.yaw, 0)); }

  private apply(): void {
    const { group, tools } = this;
    group.position.y = this.floor + (this.base + this.lift) * this.scale;
    group.rotation.set(0, this.yaw, 0);
    tools.position.copy(group.position); tools.quaternion.copy(group.quaternion); tools.scale.setScalar(this.scale);
    group.updateMatrixWorld(); tools.updateMatrixWorld();
    this.head.copy(this.local).applyMatrix4(tools.matrixWorld);
  }
}

/** The heading of a head, also when it looks at the floor or the ceiling, where only the crown tells. */
export function headingOfGaze(gaze: Quaternion): number {
  const ahead = new Vector3(0, 0, -1).applyQuaternion(gaze);
  if (Math.abs(ahead.y) < 0.85) return headingOf(ahead.x, ahead.z);
  const crown = new Vector3(0, 1, 0).applyQuaternion(gaze).multiplyScalar(ahead.y > 0 ? -1 : 1);
  return headingOf(crown.x, crown.z);
}
