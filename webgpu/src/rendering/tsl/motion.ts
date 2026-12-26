import { Matrix4, VelocityNode, type Node, type NodeBuilder, type NodeFrame, type NodeMaterial, type SkinnedMesh } from 'three/webgpu';
import { nodeObject, positionPrevious, positionView, positionWorld, uniform, velocity, vec3, vec4 } from 'three/tsl';

type V3 = Node<'vec3'>; type M4 = Node<'mat4'>;

/**
 * How far a surface has moved in the picture since the last frame (xy, from -1 to 1 across it), and in metres toward the camera (z). Only plants and people bend: everything else moves as
 * a whole, so that where it was follows from where it is, and its vertices pass nothing on for this. That matters because an opened home's surfaces pass on nearly as much
 * as a graphics card allows.
 */
class MotionNode extends VelocityNode {
  static get type(): string { return 'MotionNode'; }
  /** Leads from where a thing is to where it was. */
  private readonly back = uniform(new Matrix4());

  constructor() { super(); (this as unknown as { nodeType: string }).nodeType = 'vec3'; }

  override update(frame: NodeFrame): boolean | undefined {
    // Passes that shift the camera by a part of a pixel say so there.
    this.projectionMatrix = velocity.projectionMatrix;
    const kept = super.update(frame);
    const before = this.previousModelWorldMatrix.value as Matrix4, now = frame.object!.matrixWorld, back = this.back.value;
    if (before.equals(now)) back.identity(); else back.copy(now).invert().premultiply(before);
    return kept;
  }

  override setup(builder: NodeBuilder): Node {
    const bends = (builder.material as NodeMaterial).positionNode !== null || (builder.object as Partial<SkinnedMesh>).isSkinnedMesh === true, view = this.previousCameraViewMatrix as unknown as M4;
    const was = (bends ? (this.previousModelWorldMatrix as unknown as M4).mul(vec4(positionPrevious, 1)) : (this.back as unknown as M4).mul(vec4(positionWorld, 1))) as unknown as Node<'vec4'>;
    const seen = view.mul(was).toVar() as unknown as Node<'vec4'>, here = (this.currentProjectionMatrix as unknown as M4).mul(vec4(positionView, 1)).toVar() as unknown as Node<'vec4'>, there = (this.previousProjectionMatrix as unknown as M4).mul(seen).toVar() as unknown as Node<'vec4'>;
    return vec3(here.xy.div(here.w).sub(there.xy.div(there.w)), positionView.z.sub(seen.z)) as unknown as Node;
  }
}

export const surfaceMotion = nodeObject(new MotionNode() as unknown as Node) as unknown as V3;
