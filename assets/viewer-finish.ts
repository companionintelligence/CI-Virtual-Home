// Real-time finish for the live perspective and orthographic cameras. One geometry
// pass. The half-resolution gather reuses its depth for contact shadows and its
// HDR highlights for light spill. No second draw of the house or normal buffer.
import * as T from './vendor/three/three.module.min.js';

const vertexShader = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }
`;
const gather = /* glsl */`
  varying vec2 vUv;
  uniform sampler2D zBuffer, picture;
  uniform mat4 unproject;
  uniform vec2 px;
  uniform float focal, ortho, threshold;
  vec3 point(vec2 uv) {
    // Sample depth and reconstruct the ray at the same pixel centre, even
    // on half-pixel boundaries or an odd-sized drawing buffer.
    uv = (floor(uv / px) + .5) * px;
    float z = texture2D(zBuffer, uv).r;
    vec4 p = unproject * vec4(uv * 2. - 1., z * 2. - 1., 1.);
    return p.xyz / p.w;
  }
  void main() {
    vec2 center = (floor(vUv / px) + .5) * px;
    vec3 p = point(center);
    vec3 dx = point(center + vec2(px.x,0.)) - p, dy = point(center + vec2(0.,px.y)) - p;
    vec3 a = p - point(center - vec2(px.x,0.)), b = p - point(center - vec2(0.,px.y));
    // Derivatives would cast a dark fringe where a chair meets a distant wall.
    vec3 n = cross(abs(dx.z) < abs(a.z) ? dx : a, abs(dy.z) < abs(b.z) ? dy : b);
    n *= inversesqrt(max(dot(n,n), 1.e-19));
    float worldPixel = mix(-p.z, 1., ortho) / focal;
    float radius = mix(.46, .62, ortho);
    float pixels = min(radius / worldPixel, 74.);
    float spin = 6.28318 * fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 dir = vec2(cos(spin),sin(spin));
    float occ = 0.;
    vec3 glow = vec3(0.);
    for (int i = 0; i < TAPS; ++i) {
      float t = (float(i)+.6) / float(TAPS);
      vec2 sampleUv = center + dir * px * (1.5 + pixels * t * t);
      vec3 delta = point(sampleUv) - p;
      float d2 = dot(delta,delta);
      float horizon = (dot(n,delta) - .0015 - worldPixel * .25) * inversesqrt(.000015 + d2);
      occ += max(horizon - .068, 0.) * (1. - smoothstep(.0, radius * radius, d2));
      #ifndef OFFICE
        vec3 c = texture2D(picture, vUv + dir * (1.+t*16.) * px).rgb;
        float peak = max(c.r, max(c.g,c.b));
        glow += min(c,vec3(4.)) * smoothstep(threshold,threshold*2.,peak);
      #endif
      dir = mat2(-.73737,.67549,-.67549,-.73737) * dir;
    }
    gl_FragColor = vec4(glow / float(TAPS), clamp(occ * (2.45/float(TAPS)), 0., .65));
  }
`;
const finish = /* glsl */`
  varying vec2 vUv;
  uniform sampler2D zBuffer, picture, light;
  uniform vec2 px, clipRange;
  uniform float bloom, contrast, occlusion;
  float eye(vec2 uv) {
    float z = texture2D(zBuffer,uv).r;
    #ifdef OFFICE
      return mix(clipRange.x,clipRange.y,z);
    #else
      return clipRange.x * clipRange.y / mix(clipRange.y,clipRange.x,z);
    #endif
  }
  void main() {
    vec4 base = texture2D(picture,vUv);
    float z = eye(vUv);
    float sum = 0., weight = 0.;
    vec3 spill = vec3(0.);
    for(int y=-1; y<=1; ++y) for(int x=-1; x<=1; ++x) {
      vec2 o = vec2(float(x),float(y));
      vec2 uv = vUv + 2.6 * px * o;
      vec4 s = texture2D(light,uv);
      float w = 1. / (1. + dot(o,o) * .6 + 24. * abs(eye(uv)-z));
      sum += s.a * w;
      weight += w;
      spill += s.rgb;
    }
    float ao = sum / weight;
    vec3 c = max(base.rgb, vec3(0.));
    #ifdef OFFICE
      // The transparent render target already contains premultiplied linear
      // colour. Unassociate before sRGB conversion, then composite onto CSS.
      c /= max(.001,base.a);
    #else
      float l = dot(c,vec3(.2126,.7152,.0722));
      c = max(mix(vec3(l),c,1.045),vec3(0.));
      c = c * pow(max(c/.27,vec3(.001)),vec3(contrast));
      c += spill * (bloom / 9.);
      vec2 off = (vUv-.5) * 2.;
      c *= 1. - .135 * smoothstep(.14,1.69,dot(off,off));
    #endif
    // Cool skylight remains in shadow. Let bright emitting surfaces shine through.
    c *= 1. - occlusion * ao * vec3(1.,.97,.90) / (1. + c*.55);
    gl_FragColor = vec4(c,base.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #ifdef OFFICE
      gl_FragColor.rgb *= base.a;
    #endif
  }
`;

// Select from *supported* sample counts. Some WebGL2 drivers allow float
// textures but only single-sample floating point attachments.
export function createFinish(renderer: T.WebGLRenderer, office = false) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const small = matchMedia('(pointer: coarse)').matches || (navigator as any).deviceMemory <= 4;
  const available = office || renderer.extensions.has('EXT_color_buffer_float');
  if (!available || (navigator as any).deviceMemory <= 2) return;
  const color = office ? gl.RGBA8 : gl.RGBA16F;
  const support = (format: number): number[] => Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) || []);
  const depthSamples = support(gl.DEPTH_COMPONENT24);
  const samples = support(color).find(s => s <= 4 && depthSamples.includes(s)) || 0;
  const target = new T.WebGLRenderTarget(1,1,{
    type: office ? T.UnsignedByteType : T.HalfFloatType, samples:small ? 0 : samples,
    depthTexture: new T.DepthTexture(1,1,T.UnsignedIntType),
  });
  const light = new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const uniforms = {
    zBuffer:{value:target.depthTexture},picture:{value:target.texture},light:{value:light.texture},
    px:{value:new T.Vector2()},clipRange:{value:new T.Vector2()},unproject:{value:new T.Matrix4()},
    focal:{value:1},ortho:{value:office ? 1 : 0},threshold:{value:1.25},
    bloom:{value:.14},occlusion:{value:office ? .9 : 1.24},contrast:{value:.075},
  };
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const pass = (fragmentShader: string) => new T.ShaderMaterial({
    uniforms, vertexShader, fragmentShader, depthTest:false, depthWrite:false,
    defines:{ TAPS:small ? 8 : 16, ...(office ? {OFFICE:1} : {}) },
  });
  const first = pass(gather), last = pass(finish);
  const quad = new T.Mesh(geo,first);
  quad.frustumCulled = false;
  const lens = new T.Camera();
  const size = new T.Vector2();
  let failed = false;
  function release() { target.dispose(); light.dispose(); first.dispose(); last.dispose(); geo.dispose(); }
  return {
    dispose:release,
    // Three keys each material program by the output target. Prewarm the
    // linear variant used for the first frame and restore state before polling.
    compile(scene: T.Scene, camera: T.Camera) {
      if (failed || renderer.xr.isPresenting || renderer.getRenderTarget()) return;
      try {
        renderer.setRenderTarget(target);
        return renderer.compileAsync(scene, camera);
      } finally {
        renderer.setRenderTarget(null);
      }
    },
    draw(scene: T.Scene, camera: T.Camera, hour: string) {
      if (failed || renderer.xr.isPresenting || renderer.getRenderTarget()) return false;
      renderer.getDrawingBufferSize(size);
      if (size.x<2 || size.y<2) return false;
      const budget = small ? 1250000 : 3150000;
      const k = Math.min(1,Math.sqrt(budget/(size.x*size.y)));
      const w = Math.round(size.x*k), h = Math.round(size.y*k);
      const dim = hour === 'dusk' || hour === 'night';
      try {
        target.setSize(w,h);
        light.setSize(Math.ceil(w/2), Math.ceil(h/2));
        uniforms.px.value.set(1/w,1/h);
        uniforms.clipRange.value.set(camera.near,camera.far);
        uniforms.unproject.value.copy(camera.projectionMatrixInverse);
        uniforms.focal.value = h*.5*camera.projectionMatrix.elements[5];
        uniforms.bloom.value = dim ? .24 : .115;
        uniforms.contrast.value = dim ? .025 : .095;
        uniforms.threshold.value = dim ? .85 : 1.38;
        renderer.setRenderTarget(target);
        renderer.render(scene,camera);
        renderer.setRenderTarget(light);
        quad.material = first;
        renderer.render(quad,lens);
        renderer.setRenderTarget(null);
        quad.material = last;
        renderer.render(quad,lens);
        return true;
      } catch (error) {
        renderer.setRenderTarget(null);
        failed = true;
        release();
        console.warn('Using direct rendering',error);
        return false;
      }
    },
  };
}
