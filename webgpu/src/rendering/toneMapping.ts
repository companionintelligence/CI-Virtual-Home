import { ACESFilmicToneMapping, CustomToneMapping, type Node, type ToneMapping, type WebGPURenderer } from 'three/webgpu';
import { Color, Vector2 } from 'three/webgpu';
import { Fn, agxToneMapping, dot, log2, mix, pow, step, uniform, vec3 } from 'three/tsl';
import { LIGHT_SCALE } from '../core/photometry';

export type ToneMappingName = 'agx' | 'aces';

/** Camera white balance as channel gains; set from ExposureController. */
export const whiteBalance = uniform(new Color(1, 1, 1));
/** How bright everything outdoors is drawn while the camera is set for a darker room (see ExposureController.film). 1 while probes are captured. */
export const windowFilm = uniform(1);
/** And its color (see ExposureController.filmWhite). White while probes are captured. */
export const windowWhite = uniform(new Color(1, 1, 1));
/** What light from outdoors is multiplied by in the picture. */
export const windowLight = windowWhite.mul(windowFilm) as unknown as Node<'vec3'>;
/** 1 while the viewer is in a room by day: the farther from its windows a pale wall is, the darker it is shown (see DEPTH in zoneLighting.ts). 0 outside, at night and while probes are captured. */
export const roomDepth = uniform(0);
/** Takes the film off the windows, or only what it holds back and not its color, and returns what puts it on again. */
export function withoutFilm(color = true): () => void {
  const film = windowFilm.value, depth = roomDepth.value, white = windowWhite.value.clone();
  windowFilm.value = 1; roomDepth.value = 0;
  if (color) windowWhite.value.setRGB(1, 1, 1);
  return () => { windowFilm.value = film; roomDepth.value = depth; windowWhite.value.copy(white); };
}
/** Light of open shade in scene units, and how far deeper shade is made up for (see core/shade): not at all by night and while probes are captured. */
export const openShade = uniform(new Vector2(1, 0));
/** 1 where rooms far brighter than the viewer's are held back (see ExposureController.heldBack), 0 while probes are captured. */
export const roomsHeld = uniform(1);
/** 1 while the picture shows the light that is there. In an opened home every room is drawn with a camera setting of its own (see `Cutaway.glow`), and what mirrored that picture would have it applied twice, more with every frame. */
export const trueLight = uniform(1);
/** 0 by day and in lit rooms, 1 in the open after dark, when what is dim is seen without much color: leaves and flowers turn gray and blue, and only what a lamp lights keeps its own. */
export const nightEyes = uniform(0);
/** Nits where colors begin to fade after dark and where they are gone, the color of what is left, how far it goes, and how much more of the dark such eyes make out. */
const FADES = 3, GONE = 0.06, DIM = [0.74, 0.97, 1.3] as const, FADED = 0.8, MADE_OUT = 1.5;

/** The gray that keeps its place in the picture, and how far others move away from it: the dark ones less, or a dim room would sink into black. */
const MIDDLE = 0.42, APART = { light: 0.8, dark: 0.35 };
/**
 * AgX with a photographic look. Plain AgX is a neutral, low-contrast base meant to be graded; the grade lives in the tone
 * mapper itself so that XR, which skips every post pass, shows the same picture.
 */
const agxPhotographic = Fn(([color, exposure]: [Node<'vec3'>, Node<'float'>]) => {
  const level = dot(color, vec3(0.2126, 0.7152, 0.0722)).toVar(), faded = log2(level.div(LIGHT_SCALE).max(1e-4)).sub(Math.log2(FADES)).div(Math.log2(GONE / FADES)).clamp(0, 1).mul(nightEyes).mul(FADED);
  const seen = mix(color, vec3(...DIM).mul(level.mul(MADE_OUT)), faded);
  const base = (agxToneMapping(seen.mul(whiteBalance), exposure.mul(1.42)) as unknown as Node<'vec3'>).toVar(), contrasted = pow(base.max(0), vec3(1.36)).toVar();
  // AgX leaves little between the pale walls of a sunny room: light and dark move apart around a middle gray, and both ends stay where they are.
  const apart = contrasted.add(contrasted.mul(contrasted.oneMinus()).mul(contrasted.sub(MIDDLE)).mul(mix(APART.dark, APART.light, step(vec3(MIDDLE), contrasted) as unknown as Node<'vec3'>))).toVar();
  return mix(vec3(dot(apart, vec3(0.2126, 0.7152, 0.0722))), apart, 1.05).clamp(0, 1);
});

export function installToneMapping(renderer: WebGPURenderer): void {
  (renderer.library as unknown as { addToneMapping(fn: unknown, id: ToneMapping): void }).addToneMapping(agxPhotographic, CustomToneMapping);
}
export const toneMappingFor = (name: ToneMappingName): ToneMapping => (name === 'agx' ? CustomToneMapping : ACESFilmicToneMapping);
