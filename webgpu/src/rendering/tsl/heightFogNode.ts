import { Color, Vector3, type Node, type NodeBuilder } from 'three/webgpu';
import { Fn, cameraPosition, exp, float, max, mix, output, positionWorld, pow, uniform, vec3, vec4 } from 'three/tsl';
import { windowLight } from '../toneMapping';

export interface HeightFogSettings { density: number; falloff: number; baseHeight: number; /** Share of the mist between the houses that there is, against open country. */ mist: number }

/** As much as the pictures can hold, whose numbers have 16 bits. */
export const UNLIMITED = 65_504;

/** What a metre of air takes from red, green and blue: the air itself, most of all from blue, and what floats in it at a haze of 1. What it takes it fills up with its own light: a hill turns blue three kilometres off and pale at eight. */
const CLEAR = [0.000012, 0.000034, 0.0001] as const, DUST = [0.000028, 0.00004, 0.000048] as const;
/** Metres from which on that tells. */
const TELLS = 150;
/** Metres after which the mist that lies between houses and trees thins out. It gives a garden depth; if it went on it would hide every hill. */
export const MIST = 900;
/** What `metres` of air leave of red, green and blue. The same as the shader has it. */
export const airLeaves = (metres: number, haze: number): [number, number, number] => CLEAR.map((c, i) => Math.exp(-(c + DUST[i]! * haze) * metres * metres / (metres + TELLS))) as [number, number, number];

/** Whether the surface being shaded is outdoors, 0 to 1. */
export const outdoorsOf = (builder: NodeBuilder): Node<'float'> => (builder.material?.userData as { outdoors?: Node<'float'> } | undefined)?.outdoors ?? (float(1) as unknown as Node<'float'>);

/** How the light of a surface is changed in rooms seen from outside. */
const raisedOf = (builder: NodeBuilder): ((light: Node<'vec3'>) => Node<'vec3'>) | undefined => (builder.material?.userData as { raised?: (light: Node<'vec3'>) => Node<'vec3'> } | undefined)?.raised;

/**
 * Closed-form exponential height fog, evaluated inside each material: one draw, no extra pass, correct in stereo.
 * Assign `node` to scene.fogNode. As the one thing every material passes through, it also holds back what is outdoors while the camera is
 * set for a room; what is drawn nearer than it lies says how far off it really is, in metres, in `userData.far`; a material whose surfaces may be indoors says which are not in `userData.outdoors`, a node from 0 to 1. And it draws nothing brighter than `brightest`.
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
  /** What the air takes per metre, see `CLEAR`. */
  readonly air = uniform(new Vector3(...CLEAR));
  /** See `HeightFogSettings`. */
  readonly mist = uniform(1);
  /** 0 hands the exterior haze over to a volumetric pass. */
  readonly amount = uniform(1);
  readonly node: Node;

  constructor(settings?: Partial<HeightFogSettings>) {
    if (settings) this.set(settings);
    const ray = positionWorld.sub(cameraPosition);
    const factor = Fn(() => {
      const distance = ray.length().toVar();
      const rise = ray.y.mul(this.falloff).add(distance.div(MIST)).toVar();
      // (1 - e^-x) / x tends to 1 as the ray becomes level; the select avoids dividing by zero there.
      const slope = rise.abs().greaterThan(1e-4).select(float(1).sub(exp(rise.negate().clamp(-40, 40))).div(rise), float(1));
      const start = exp(cameraPosition.y.sub(this.baseHeight).mul(this.falloff).negate().clamp(-10, 10));
      return float(1).sub(exp(this.density.mul(this.mist).mul(start).mul(slope).mul(distance).negate())).clamp(0, 1).mul(this.amount);
    })();
    const toSun = pow(max(ray.normalize().dot(this.sunDirection), 0), 8);
    this.node = Fn((builder: NodeBuilder) => {
      const outdoors = outdoorsOf(builder).toVar(), between = outdoors.oneMinus().mul(this.indoors).oneMinus().toVar(), hazed = factor.mul(between);
      // The haze before a room is as bright as that before the lawn.
      const raised = raisedOf(builder), lit = raised ? raised(output.rgb as unknown as Node<'vec3'>) : output.rgb;
      const far = ((builder.material?.userData as { far?: Node<'float'> } | undefined)?.far ?? ray.length()).toVar(), left = exp((this.air as unknown as Node<'vec3'>).mul(far.mul(far).div(far.add(TELLS))).negate()).mul(hazed.oneMinus());
      const seen = mix(mix(this.color, this.sunColor, toSun), lit, mix(vec3(1), left, between)).toVar() as unknown as Node<'vec3'>;
      return vec4(mix(seen, seen.mul(windowLight), outdoors).min(this.brightest), output.a);
    })() as unknown as Node;
  }

  /** Clear air and what floats in it. */
  setAir(haze: number): void { this.air.value.set(CLEAR[0] + DUST[0] * haze, CLEAR[1] + DUST[1] * haze, CLEAR[2] + DUST[2] * haze); }

  set(settings: Partial<HeightFogSettings>): void {
    if (settings.density !== undefined) this.density.value = settings.density;
    if (settings.mist !== undefined) this.mist.value = settings.mist;
    if (settings.falloff !== undefined) this.falloff.value = settings.falloff;
    if (settings.baseHeight !== undefined) this.baseHeight.value = settings.baseHeight;
  }
}
