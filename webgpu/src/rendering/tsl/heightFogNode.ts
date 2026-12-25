import { Color, Vector3, type Node, type NodeBuilder } from 'three/webgpu';
import { Fn, cameraPosition, exp, float, max, mix, output, positionWorld, pow, uniform, vec4 } from 'three/tsl';
import { windowFilm } from '../toneMapping';

export interface HeightFogSettings { density: number; falloff: number; baseHeight: number }

/** As much as the pictures can hold, whose numbers have 16 bits. */
export const UNLIMITED = 65_504;

/** Whether the surface being shaded is outdoors, 0 to 1. */
export const outdoorsOf = (builder: NodeBuilder): Node<'float'> => (builder.material?.userData as { outdoors?: Node<'float'> } | undefined)?.outdoors ?? (float(1) as unknown as Node<'float'>);

/** How the light of a surface is changed in rooms seen from outside. */
const raisedOf = (builder: NodeBuilder): ((light: Node<'vec3'>) => Node<'vec3'>) | undefined => (builder.material?.userData as { raised?: (light: Node<'vec3'>) => Node<'vec3'> } | undefined)?.raised;

/**
 * Closed-form exponential height fog, evaluated inside each material: one draw, no extra pass, correct in stereo.
 * Assign `node` to scene.fogNode. As the one thing every material passes through, it also holds back what is outdoors while the camera is
 * set for a room; a material whose surfaces may be indoors says which are not in `userData.outdoors`, a node from 0 to 1. And it draws nothing brighter than `brightest`.
 */
export class HeightFog {
  readonly density = uniform(0.004);
  readonly falloff = uniform(0.12);
  readonly baseHeight = uniform(0);
  readonly color = uniform(new Color(0.6, 0.7, 0.8));
  readonly sunColor = uniform(new Color(1, 0.8, 0.6));
  readonly sunDirection = uniform(new Vector3(0, 1, 0));
  /** 1 while the viewer is in a room, whose air is clear: nothing in there is hazed. */
  readonly indoors = uniform(0);
  /** The most light a surface may send out, for whoever cannot do with a glint of the sun. */
  readonly brightest = uniform(UNLIMITED);
  /** 0 hands the exterior haze over to a volumetric pass. */
  readonly amount = uniform(1);
  readonly node: Node;

  constructor(settings?: Partial<HeightFogSettings>) {
    if (settings) this.set(settings);
    const ray = positionWorld.sub(cameraPosition);
    const factor = Fn(() => {
      const distance = ray.length().toVar();
      const rise = ray.y.mul(this.falloff).toVar();
      // (1 - e^-x) / x tends to 1 as the ray becomes level; the select avoids dividing by zero there.
      const slope = rise.abs().greaterThan(1e-4).select(float(1).sub(exp(rise.negate().clamp(-40, 40))).div(rise), float(1));
      const start = exp(cameraPosition.y.sub(this.baseHeight).mul(this.falloff).negate().clamp(-10, 10));
      return float(1).sub(exp(this.density.mul(start).mul(slope).mul(distance).negate())).clamp(0, 1).mul(this.amount);
    })();
    const toSun = pow(max(ray.normalize().dot(this.sunDirection), 0), 8);
    this.node = Fn((builder: NodeBuilder) => {
      const outdoors = outdoorsOf(builder).toVar(), hazed = factor.mul(outdoors.oneMinus().mul(this.indoors).oneMinus());
      // The haze before a room is as bright as that before the lawn.
      const raised = raisedOf(builder), lit = raised ? raised(output.rgb as unknown as Node<'vec3'>) : output.rgb;
      return vec4(mix(lit, mix(this.color, this.sunColor, toSun), hazed).mul(mix(float(1), windowFilm, outdoors)).min(this.brightest), output.a);
    })() as unknown as Node;
  }

  set(settings: Partial<HeightFogSettings>): void {
    if (settings.density !== undefined) this.density.value = settings.density;
    if (settings.falloff !== undefined) this.falloff.value = settings.falloff;
    if (settings.baseHeight !== undefined) this.baseHeight.value = settings.baseHeight;
  }
}
