// What the browser of a headset does and the emulator leaves out: the eyes are drawn into pictures of their own, through projection layers as on a Quest or
// through an opaque framebuffer, are scaled as the page asks, and end up side by side on the page. The page's own drawing state stays as it was.
import type { XRDevice } from 'iwer';

interface Picture { gl: WebGL2RenderingContext; framebuffer: WebGLFramebuffer; color: WebGLTexture; depth: WebGLTexture; width: number; height: number }
type Eye = 'left' | 'right' | 'none';
interface View { eye: Eye }
interface Proto<T> { prototype: T }
interface Page {
  XRWebGLLayer: Proto<{ context: WebGL2RenderingContext; framebuffer: WebGLFramebuffer | null; getViewport(view: View): { x: number; y: number; width: number; height: number } }> & (new (session: unknown, gl: WebGL2RenderingContext) => object);
  XRSession: Proto<{ requestAnimationFrame(callback: (time: number, frame: unknown) => void): number; updateRenderState(state: object): void }>;
  XRView: Proto<{ requestViewportScale(scale: number): void; eye: Eye }>;
  XRWebGLBinding: unknown;
}

export function completeHeadset(device: XRDevice, layers: boolean): { scale(eye: Eye): number } {
  device.frameClearEnabled = false;
  const page = globalThis as unknown as Page, { XRWebGLLayer, XRSession, XRView } = page, scales = new Map<Eye, number>();
  let picture: Picture | null = null;

  const paint = (gl: WebGL2RenderingContext): Picture => {
    if (picture && picture.gl === gl && picture.width === innerWidth && picture.height === innerHeight) return picture;
    const bound = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null, shown = gl.getParameter(gl.TEXTURE_BINDING_2D) as WebGLTexture | null, width = innerWidth, height = innerHeight;
    const sheet = (format: number): WebGLTexture => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height); return t; };
    const color = sheet(gl.RGBA8), depth = sheet(gl.DEPTH_COMPONENT24), framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, bound);
    gl.bindTexture(gl.TEXTURE_2D, shown);
    return (picture = { gl, framebuffer, color, depth, width, height });
  };
  const viewport = ({ eye }: View): { x: number; y: number; width: number; height: number } => {
    const wide = device.stereoEnabled ? innerWidth / 2 : innerWidth, scale = scales.get(eye) ?? 1;
    return { x: eye === 'right' ? innerWidth / 2 : 0, y: 0, width: eye === 'right' && !device.stereoEnabled ? 0 : Math.round(wide * scale), height: Math.round(innerHeight * scale) };
  };
  const compose = (): void => {
    if (!picture) return;
    const { gl, framebuffer, height } = picture, read = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING) as WebGLFramebuffer | null, draw = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING) as WebGLFramebuffer | null, scissor = gl.isEnabled(gl.SCISSOR_TEST);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, framebuffer); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    for (const eye of ['left', 'right'] as const) {
      const from = viewport({ eye }), wide = device.stereoEnabled ? innerWidth / 2 : innerWidth;
      if (from.width > 0) gl.blitFramebuffer(from.x, 0, from.x + from.width, from.height, from.x, 0, from.x + wide, height, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, read); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, draw);
    if (scissor) gl.enable(gl.SCISSOR_TEST);
  };

  const { requestAnimationFrame, updateRenderState } = XRSession.prototype;
  XRSession.prototype.requestAnimationFrame = function (callback) { return requestAnimationFrame.call(this, (time, frame) => { callback(time, frame); compose(); }); };
  XRView.prototype.requestViewportScale = function (scale) { scales.set(this.eye, scale); };
  XRWebGLLayer.prototype.getViewport = viewport;
  Object.defineProperty(XRWebGLLayer.prototype, 'framebuffer', { get(this: { context: WebGL2RenderingContext }) { return paint(this.context).framebuffer; } });
  if (layers) {
    page.XRWebGLBinding = class {
      constructor(private readonly session: unknown, private readonly gl: WebGL2RenderingContext) {}
      createProjectionLayer(): object { const { session, gl } = this; return { session, gl, textureWidth: innerWidth, textureHeight: innerHeight, ignoreDepthValues: false, fixedFoveation: 0 }; }
      getViewSubImage(_layer: object, view: View): object { const { color, depth } = paint(this.gl); return { colorTexture: color, depthStencilTexture: depth, viewport: viewport(view), imageIndex: 0 }; }
    };
    XRSession.prototype.updateRenderState = function (state) {
      const layer = (state as { layers?: { session: unknown; gl: WebGL2RenderingContext }[] }).layers?.[0];
      updateRenderState.call(this, layer ? { baseLayer: new XRWebGLLayer(layer.session, layer.gl) } : state);
    };
  }
  return { scale: (eye) => scales.get(eye) ?? 1 };
}
