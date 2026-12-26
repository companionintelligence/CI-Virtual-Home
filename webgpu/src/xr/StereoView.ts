import { DirectRenderPipeline, type Camera, type Node, type NodeBuilder, type RenderTarget, type Scene, type WebGPURenderer } from 'three/webgpu';
import { Fn, output, renderOutput, toneMappingExposure, vec3, vec4 } from 'three/tsl';
import type { Disposable } from '../core/ResourceScope';

/** How bright, once exposed, what lies behind a see-through surface is taken to be: between a dark room and a garden in the sun. */
const BEHIND = 0.045;

/**
 * The light of a surface as it is shown. What adds its own to what lies behind it, such as the sky in a window or on water, can only be laid over a background that
 * is developed already. So it is worked out over a likely one, and hides the more of the real one the less room for light it leaves. For one pane that comes within
 * a few percent of developing both together, where three.js would develop its light as if it were a surface of its own and then thin it. Only through a stack of
 * panes, such as an open sliding door at night, what they mirror looks warmer than it is.
 */
const developed = Fn((builder: NodeBuilder) => {
  if (!builder.material!.premultipliedAlpha) return Object.assign(renderOutput(output), { premultipliedAlpha: false });
  const clear = output.a.oneMinus().max(0).toVar(), likely = vec3(BEHIND).div(toneMappingExposure as unknown as Node<'float'>).toVar(), room = (shown: Node<'vec3'>): Node<'float'> => shown.dot(vec3(0.2126, 0.7152, 0.0722)).oneMinus();
  const both = renderOutput(vec4(output.rgb.add(likely.mul(clear)), 1)).rgb.toVar(), behind = renderOutput(vec4(likely, 1)).rgb.toVar();
  const kept = clear.pow(0.35).mul(room(both).div(room(behind)).clamp(0, 1).pow(1.5)).toVar();
  return vec4(both.sub(behind.mul(kept)).max(0), kept.oneMinus());
});

/**
 * Draws a session once for each eye, straight into the headset's own picture. By itself three.js draws a larger picture of its own first and develops that in a pass
 * over the whole view: twice the memory traffic, which a tiled GPU can least afford, and all of it as fine as in the middle, since a headset thins out the rim only
 * of what goes into its own picture. Here every surface develops its own light.
 */
export class StereoView implements Disposable {
  private readonly pipeline: DirectRenderPipeline;

  constructor(private readonly renderer: WebGPURenderer) {
    this.pipeline = new DirectRenderPipeline(renderer, developed());
    this.pipeline.outputColorTransform = false;
  }

  /** Call instead of the renderer's own while a session is presented. */
  render(scene: Scene, camera: Camera): void {
    const { renderer } = this, target = renderer.getOutputRenderTarget() as (RenderTarget & { _hasExternalTextures?: boolean }) | null;
    // On WebGL three.js takes the number of samples from the page's own context, which has none: its picture is smoothed before it gets there.
    if (target?._hasExternalTextures && target.samples === 0 && !(renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend) target.samples = renderer.samples;
    this.pipeline.render(scene, camera);
  }

  dispose(): void { this.pipeline.dispose(); }
}

/** Gives a session to three.js, with a picture that is drawn into directly and has smooth edges. */
export async function handOver(renderer: WebGPURenderer, session: XRSession): Promise<void> {
  const { depth, samples } = renderer, webgpu = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend === true;
  // It would set a picture of its own aside in every frame only to have its rim thinned out.
  (renderer.xr as unknown as { foveateBoundTexture(): void }).foveateBoundTexture = () => { /* there is none */ };
  // It asks for samples only if the page itself is drawn directly, and on WebGPU gives them up for a depth buffer that the headset can read.
  Object.defineProperty(renderer, 'currentSamples', { value: samples, configurable: true });
  if (webgpu) renderer.depth = false;
  try { await renderer.xr.setSession(session); } finally { delete (renderer as { currentSamples?: number }).currentSamples; renderer.depth = depth; }
}
