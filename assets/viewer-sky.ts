// The live player's backdrop. Bake the weather once, independently of the house, camera
// and hour. Its two horizontal light gradients let the very same banks catch the light
// from a new bearing without re-baking, even when switching houses mid-bake.
//
// Each texel is a column of the low cloud deck (R), its exposure to light from the
// +X and +Z sides (GB, signed), and an independent high veil (A). All four wrap.
const weatherWGSL = /* wgsl */`
@group(0) @binding(0) var<storage, read_write> columns: array<vec2f>;
@group(0) @binding(1) var<storage, read_write> weather: array<u32>;

fn hash(q: vec2u) -> f32 {
  var h = (q.x * 0x8da6b343u) ^ (q.y * 0xd8163841u);
  h = (h ^ (h >> 16u)) * 0x7feb352du;
  return f32((h ^ (h >> 15u)) & 65535u) / 65535.0 - 0.5;
}
fn noise(uv: vec2f, cells: u32) -> f32 {
  let p = uv * f32(cells);
  let i = vec2u(floor(p));
  let mask = vec2u(cells - 1u);
  let t = smoothstep(vec2f(0), vec2f(1), fract(p));
  return mix(mix(hash(i & mask), hash((i + vec2u(1,0)) & mask), t.x),
             mix(hash((i + vec2u(0,1)) & mask), hash((i + vec2u(1,1)) & mask), t.x), t.y);
}
@compute @workgroup_size(8, 8)
fn form(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
  let size = groups.x * 8u;
  let uv = (vec2f(id.xy) + 0.5) / f32(size);
  let p = uv + 1.0 + 0.074 * vec2f(noise(uv, 8u), noise(uv.yx, 16u))
                   + 0.016 * vec2f(noise(uv.yx, 32u), noise(uv, 64u));
  let body = noise(p, 8u) + 0.55 * noise(p, 16u) + 0.31 * noise(p, 32u)
           + 0.18 * noise(p, 64u) + 0.11 * noise(p, 128u) + 0.065 * noise(p, 256u)
           + 0.035 * noise(p, 512u);
  let w = uv + 1.0 + 0.055 * vec2f(noise(uv, 4u), noise(uv.yx, 8u));
  let veil = noise(w, 8u) + 0.64 * noise(w, 32u) + 0.36 * noise(w, 64u) + 0.22 * noise(w, 128u);
  columns[id.y * size + id.x] = vec2f(smoothstep(-0.10, 0.43, body), smoothstep(0.02, 0.64, veil));
}

fn height(p: vec2u, size: u32) -> f32 {
  let q = p & vec2u(size - 1u);
  return columns[q.y * size + q.x].x;
}
// Integrate the light blocked by neighbours from the fine scalloped edge out to
// the scale of a whole billow. Store the opposing differences for relighting.
fn exposure(p: vec2u, size: u32, axis: vec2u) -> f32 {
  var light = 0.5;
  for (var r = 1u; r <= 32u; r *= 2u) {
    let d = axis * r;
    light += 0.19 * (height(p - d, size) - height(p + d, size));
  }
  return light;
}
@compute @workgroup_size(8, 8)
fn light(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
  let size = groups.x * 8u;
  let i = id.y * size + id.x;
  let c = columns[i];
  weather[i] = pack4x8unorm(vec4f(c.x, exposure(id.xy, size, vec2u(1,0)),
                                exposure(id.xy, size, vec2u(0,1)), c.y));
}`;

type Weather = { bytes: Uint8Array; size: number; backend: 'webgpu' | 'cpu' };

// WebGPU types aren't in the project's DOM lib. Keep access local and optional.
// Three r169 is a WebGL renderer, so cross APIs once, asynchronously, then release
// the entire compute device. No canvas, animation loop, or retained GPUBuffer.
async function computeWeather(gpu: any, signal: AbortSignal): Promise<Weather> {
  const adapter = await gpu.requestAdapter();
  if (!adapter || signal.aborted) throw new Error('No sky adapter');
  const device = await adapter.requestDevice();
  const cancel = () => device.destroy();
  signal.addEventListener('abort', cancel, { once: true });
  try {
    signal.throwIfAborted();
    const size = 1024, length = size * size * 4;
    const usage = (window as any).GPUBufferUsage;
    const module = device.createShaderModule({ label: 'Viewer cloud deck', code: weatherWGSL });
    const pipelines = await Promise.all(['form', 'light'].map(entryPoint =>
      device.createComputePipelineAsync({ layout: 'auto', compute: { module, entryPoint } })));
    signal.throwIfAborted();
    device.pushErrorScope('validation');
    device.pushErrorScope('out-of-memory');
    const columns = device.createBuffer({ size: length * 2, usage: usage.STORAGE });
    const packed = device.createBuffer({ size: length, usage: usage.STORAGE | usage.COPY_SRC });
    const staging = device.createBuffer({ size: length, usage: usage.COPY_DST | usage.MAP_READ });
    const encoder = device.createCommandEncoder();
    for (const [i, pipeline] of pipelines.entries()) {
      const buffers = i === 0 ? [columns] : [columns, packed];
      const group = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: buffers.map((buffer, binding) => ({ binding, resource: { buffer } })),
      });
      const pass = encoder.beginComputePass();
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, group);
      pass.dispatchWorkgroups(size / 8, size / 8);
      pass.end();
    }
    encoder.copyBufferToBuffer(packed, 0, staging, 0, length);
    device.queue.submit([encoder.finish()]);
    const errors = await Promise.all([device.popErrorScope(), device.popErrorScope()]);
    if (errors.some(Boolean)) throw new Error('Sky compute failed');
    await staging.mapAsync((window as any).GPUMapMode.READ);
    const bytes = new Uint8Array(staging.getMappedRange()).slice();
    staging.unmap();
    return { bytes, size, backend: 'webgpu' };
  } finally {
    signal.removeEventListener('abort', cancel);
    device.destroy();
  }
}

// Lower-resolution twin for WebGL2 alone. Precompute the lattice once, omit the
// sub-texel octave and yield between short strips, including on busy phones.
async function cpuWeather(signal: AbortSignal): Promise<Weather> {
  const size = 512, mask = size - 1;
  const bytes = new Uint8Array(size * size * 4);
  const lattice = new Float32Array(256 * 256);
  for (let i = 0; i < lattice.length; i++) {
    let h = Math.imul(i & 255, 0x8da6b343) ^ Math.imul(i >> 8, 0xd8163841);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    lattice[i] = ((h ^ (h >>> 15)) & 65535) / 65535 - 0.5;
  }
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const byte = (t: number) => Math.round(255 * Math.max(0, Math.min(1, t)));
  const noise = (u: number, v: number, n: number) => {
    const x = u * n, y = v * n, i = x | 0, j = y | 0, m = n - 1;
    const a = i & m, b = (i + 1) & m, c = (j & m) << 8, d = ((j + 1) & m) << 8;
    const s = smooth(x - i), t = smooth(y - j);
    return (lattice[a + c] * (1 - s) + lattice[b + c] * s) * (1 - t)
         + (lattice[a + d] * (1 - s) + lattice[b + d] * s) * t;
  };
  const height = (x: number, y: number) => bytes[((y & mask) * size + (x & mask)) * 4];
  let deadline = performance.now() + 4;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < size; y++) {
      if (performance.now() >= deadline) {
        await new Promise<void>(resolve => setTimeout(resolve, 0));
        if (signal.aborted) throw new Error('Sky disposed');
        deadline = performance.now() + 4;
      }
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4;
        if (pass === 0) {
          const u = (x + 0.5) / size, v = (y + 0.5) / size;
          const a = u + 1 + 0.074 * noise(u, v, 8) + 0.016 * noise(v, u, 32);
          const b = v + 1 + 0.074 * noise(v, u, 16) + 0.016 * noise(u, v, 64);
          const body = noise(a, b, 8) + 0.55 * noise(a, b, 16) + 0.31 * noise(a, b, 32)
                     + 0.18 * noise(a, b, 64) + 0.11 * noise(a, b, 128) + 0.065 * noise(a, b, 256);
          const s = u + 1 + 0.055 * noise(u, v, 4), t = v + 1 + 0.055 * noise(v, u, 8);
          const veil = noise(s, t, 8) + 0.64 * noise(s, t, 32) + 0.36 * noise(s, t, 64) + 0.22 * noise(s, t, 128);
          bytes[i] = byte(smooth(Math.min(1, Math.max(0, (body + 0.10) / 0.53))));
          bytes[i + 3] = byte(smooth(Math.min(1, Math.max(0, (veil - 0.02) / 0.62))));
        } else {
          let dx = 0, dz = 0;
          for (let r = 1; r <= 16; r *= 2) {
            dx += height(x - r, y) - height(x + r, y);
            dz += height(x, y - r) - height(x, y + r);
          }
          bytes[i + 1] = byte(0.5 + 0.19 * dx / 255);
          bytes[i + 2] = byte(0.5 + 0.19 * dz / 255);
        }
      }
    }
  }
  return { bytes, size, backend: 'cpu' };
}

// Linear colours for the upper atmosphere, the underside of a cumulus and
// its sunlit rim. The horizon and ground always belong to environment.ts.
const palettes = {
  day:    [0x417fb9, 0xadc6dd, 0xfff8e9, 1.65, 0.28],
  golden: [0x536fa0, 0xa4909e, 0xffcb94, 1.65, 0.68],
  dusk:   [0x364c80, 0x796986, 0xff9774, 1.10, 0.82],
  night:  [0x0a1937, 0x263351, 0x516791, 0.58, 0.10],
};
type Light = { preset: keyof typeof palettes; sky: string[]; sun: number[] };

const fragmentShader = /* glsl */`
  varying vec3 ray;
  uniform sampler2D weather;
  uniform vec3 sun, horizon, ground, topColor, zenith, shade, rim;
  uniform float glow, night, warmth;

  // Stereographic star field. Keep points off the cell boundaries, integrate
  // over the pixel footprint and dim them behind both cloud layers.
  float stars(vec2 p) {
    p *= 118.0;
    vec3 h = fract(floor(p).xyx * vec3(0.1031, 0.1030, 0.0973));
    h += dot(h, h.yxz + 33.33);
    h = fract((h.xxy + h.yzz) * h.zyx);
    vec2 delta = fract(p) - 0.18 - 0.64 * h.xy;
    float radius = 0.042 + 0.039 * h.z;
    float pixel = length(fwidth(p)) * 0.36;
    float area = radius * radius + pixel * pixel;
    return smoothstep(0.92, 1.0, h.z) * exp(-dot(delta, delta) / area) * radius * radius / area;
  }

  vec3 atmosphere(vec3 d) {
    float y = max(d.y, 0.0);
    float alignment = max(dot(sun, d), 0.0);
    float aureole = pow(alignment, 7.0);
    float core = pow(alignment, 180.0);
    float haze = exp(-y * mix(7.3, 3.6, max(warmth, night * 0.46)));
    vec3 clearSky = mix(zenith, horizon, haze);
    // A cool shoulder above the last apricot light, deeper opposite the sun.
    clearSky += vec3(0.0, 0.058, 0.145) * (1.0 - warmth) * (1.0 - night) * (1.0 - y);
    clearSky += rim * glow * (0.52 * aureole + 1.3 * core + 3.0 * pow(alignment, 9000.0));

    // Look through successive heights of a gently curved deck. The low level
    // gives a fairly flat base, only the tallest columns reach the last sample.
    vec2 plane = d.xz * (0.135 / (y + 0.135));
    vec2 uv = plane + vec2(0.31, 0.67);
    vec3 low = texture2D(weather, uv).rgb;
    vec3 mid = texture2D(weather, uv + plane * 0.065).rgb;
    vec3 high = texture2D(weather, uv + plane * 0.14).rgb;
    vec3 mass = vec3(smoothstep(0.08, 0.78, low.r), smoothstep(0.31, 0.86, mid.r),
                     smoothstep(0.62, 1.0, high.r));
    vec3 weight = mass * vec3(1.0, 1.0 - mass.x, (1.0 - mass.x) * (1.0 - mass.y));
    float cover = weight.x + weight.y + weight.z;
    vec2 slopes = (low.gb - 0.5) * weight.x + (mid.gb - 0.5) * weight.y + (high.gb - 0.5) * weight.z;
    float exposed = dot(slopes, normalize(sun.xz));
    float light = 0.34 + 0.64 * (weight.y + weight.z) + exposed * 0.85
                + 0.43 * (1.0 - low.r) + 0.21 * aureole;
    light = smoothstep(0.04, 1.09, light);
    vec3 cloud = mix(shade, rim, light) + rim * aureole * (0.42 + 0.85 * (1.0 - cover));

    // Wind-sheared cirrus run obliquely across the lower banks.
    vec2 wind = mat2(0.94, -0.34, 0.34, 0.94) * plane;
    float veil = texture2D(weather, wind * vec2(0.48, 2.35) + vec2(0.53, 0.27)).a;
    vec3 sky = mix(clearSky, rim, veil * (0.28 + 0.15 * warmth));
    if (night > 0.5) {
      sky += vec3(0.58, 0.73, 1.0) * stars(d.xz / (1.0 + y)) * (1.0 - veil) * smoothstep(0.04, 0.34, y);
    }
    float opacity = cover * smoothstep(0.025, 0.21, y) * mix(0.92, 0.48, night);
    return mix(sky, cloud, opacity);
  }

  void main() {
    vec3 d = normalize(ray);
    float lat = asin(clamp(d.y, -1.0, 1.0)) * 0.6366198;
    // r169 applies fog *after* tone mapping and output conversion. Its fogColor
    // follows the target colour space, the two custom fog colours stay linear.
    vec3 hor = linearToOutputTexel(vec4(horizon, 1.0)).rgb;
    if (lat <= 0.0) {
      gl_FragColor = vec4(mix(hor, ground, smoothstep(0.0, 0.18, -lat)), 1.0);
      return;
    }
    gl_FragColor = vec4(atmosphere(d), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 fog = mix(hor, topColor, pow(lat, 0.6));
    gl_FragColor.rgb = mix(fog, gl_FragColor.rgb, smoothstep(0.0, 0.072, lat));
  }`;

function makeSky(THREE: any, field: Weather) {
  const texture = new THREE.DataTexture(field.bytes, field.size, field.size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  const color = () => ({ value: new THREE.Color() });
  const uniforms = {
    weather: { value: texture }, sun: { value: new THREE.Vector3() },
    horizon: color(), topColor: color(), ground: color(), zenith: color(), shade: color(), rim: color(),
    glow: { value: 0 }, night: { value: 0 }, warmth: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    name: 'Viewer sky', uniforms, depthWrite: false, fragmentShader,
    vertexShader: /* glsl */`
      varying vec3 ray;
      void main() {
        // Include the optical offset of each eye's asymmetric VR frustum.
        vec2 xy = uv + projectionMatrix[2].xy;
        vec3 view = vec3(xy.x / projectionMatrix[0][0], xy.y / projectionMatrix[1][1], -1.0);
        ray = view * mat3(viewMatrix);
        gl_Position = vec4(uv, 1.0, 1.0);
      }`,
  });
  // Far-depth triangle, drawn after opaque surfaces. Only the sky shader expands
  // it: in the HQ composer's override-material normal pass it has zero area.
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([-1, -1, 3, -1, -1, 3], 2));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'viewer: sky';
  mesh.frustumCulled = false;
  mesh.renderOrder = 10000;
  let last: Light | undefined;
  return {
    mesh, backend: field.backend,
    relight(l: Light) {
      if (l === last) return;
      last = l;
      const [zenith, shade, rim, gain, glow] = palettes[l.preset];
      uniforms.sun.value.fromArray(l.sun);
      uniforms.topColor.value.set(l.sky[0]);
      uniforms.horizon.value.set(l.sky[1]);
      uniforms.ground.value.set(l.sky[2]);
      uniforms.zenith.value.setHex(zenith);
      uniforms.shade.value.setHex(shade);
      uniforms.rim.value.setHex(rim).multiplyScalar(gain);
      uniforms.glow.value = glow;
      uniforms.night.value = l.preset === 'night' ? 1 : 0;
      uniforms.warmth.value = l.preset === 'dusk' ? 1 : l.preset === 'golden' ? 0.72 : 0;
    },
    dispose() { texture.dispose(); material.dispose(); geometry.dispose(); },
  };
}

/** Bracket api.render(hq) with apply() and restore() in finally. Leave every
 * other render, including external stills, on the original background. */
export function createViewerSky(THREE: any, scene: any, invalidate: () => void) {
  let sky: ReturnType<typeof makeSky> | undefined;
  let saved: any;
  let started = false;
  const lifetime = new AbortController();
  const signal = lifetime.signal;

  async function bake() {
    if (signal.aborted) return;
    let field: Weather | undefined;
    const attempt = new AbortController();
    const stop = () => attempt.abort();
    signal.addEventListener('abort', stop);
    let timer: number | undefined;
    try {
      const gpu = (navigator as any).gpu;
      if (gpu) {
        field = await Promise.race([
          computeWeather(gpu, attempt.signal),
          new Promise<undefined>(resolve => { timer = window.setTimeout(() => resolve(undefined), 4000); }),
        ]);
      }
    } catch {
      // Unsupported, blocked, lost device or invalid pipeline: use the CPU deck.
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
      stop();
    }
    if (signal.aborted) return;
    field ??= await cpuWeather(signal);
    if (signal.aborted) return;
    sky = makeSky(THREE, field);
    invalidate();
  }

  function restore() {
    if (!saved || !sky) return;
    scene.remove(sky.mesh);
    if (scene.background === null) scene.background = saved;
    saved = undefined;
  }
  return {
    get backend() { return sky?.backend; },
    apply() {
      if (signal.aborted || saved || scene.background?.mapping !== THREE.EquirectangularReflectionMapping) return;
      if (!started) {
        started = true;
        setTimeout(() => bake().catch(() => { /* keep the built-in sky */ }), 0);
      }
      const light: Light = (window as any).__houseLighting;
      if (!sky || !light || !palettes[light.preset]) return;
      sky.relight(light);
      saved = scene.background;
      scene.background = null;
      scene.add(sky.mesh);
    },
    restore,
    dispose() {
      lifetime.abort();
      restore();
      sky?.dispose();
      sky = undefined;
    },
  };
}
