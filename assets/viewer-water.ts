// Live player only. Keep the kit's physical materials (including their worldUV,
// lights, shadows, fog and transparency). The lake and pond can share one.
const waterShader = /* glsl */`
  varying vec3 waterPosition;
  varying vec3 waterClip;
  uniform sampler2D waterMirror, waterEdge, waterWeather;
  uniform vec3 waterSun, waterZenith, waterHorizon, waterRim;
  uniform float waterLevel, waterPhase, waterClouds;
`;

const ripples = /* glsl */`
  // Cross two scales of the kit's tileable slope field. Stretch the shorter
  // waves along the wind, letting its own mip chain calm the distant water.
  vec2 slope = vec2(0.);
  #ifdef USE_NORMALMAP_TANGENTSPACE
  if ((nonPerturbedNormal * mat3(viewMatrix)).y > .9) {
    vec2 p = waterPosition.xz;
    vec2 swell = texture2D(normalMap, p * vec2(.113, .237) + waterPhase * vec2(.009,.018)).rg;
    vec2 chop = texture2D(normalMap, p * vec2(.29, -.83) + swell * .24
                          + waterPhase * vec2(-.018,.046)).rg;
    slope = (swell - .502) * vec2(2.4,4.) + (chop - .502) * vec2(1.5,-2.8);
    normal = normalize(normal + mat3(viewMatrix) * vec3(slope.x, 0., slope.y));
  }
  #endif
`;

const reflections = /* glsl */`
  // Leave vertical faces of older pool slabs alone.
  if ((nonPerturbedNormal * mat3(viewMatrix)).y > .9) {
    vec3 eye = normalize(cameraPosition - waterPosition);
    vec3 ray = reflect(-eye, normal * mat3(viewMatrix));
    float up = max(0., ray.y);
    float grazing = 1. - saturate(dot(normal, normalize(vViewPosition)));
    float fresnel = .13 + .68 * pow(grazing, 3.);
    vec3 reflected = mix(waterZenith, waterHorizon, exp(-5. * up));
    // Match viewer-sky's low cloud bank, also when the camera is moving.
    if (waterClouds > .5) {
      vec2 uv = ray.xz * (.135 / (up + .135)) + vec2(.31,.67);
      float cover = smoothstep(.08,.78,texture2D(waterWeather, uv).r);
      reflected = mix(reflected, waterRim, .48 * cover * smoothstep(.025,.21,up));
    }
    if (abs(waterPosition.y - waterLevel) < .008) {
      vec2 uv = .5 + vec2(.5,-.5) * waterClip.xy / waterClip.z;
      vec3 bend = mat3(viewMatrix) * vec3(slope.x, 0., slope.y);
      uv += vec2(bend.x, dot(slope, eye.xz)) * vec2(.12,.32);
      reflected = texture2D(waterMirror, clamp(uv,.001,.999)).rgb;
      fresnel = .25 + .66 * pow(grazing, 2.);
    }
    vec2 bank = waterPosition.xz / 48.;
    float edge = texture2D(waterEdge, bank + .5).r * (1. - smoothstep(.47,.5,max(abs(bank.x),abs(bank.y))));
    vec3 body = totalDiffuse * vec3(.64, .83, .89) + totalEmissiveRadiance;
    body *= 1. + 1.8 * slope.y + .36 * edge;
    outgoingLight = mix(body, reflected * vec3(.77,.92,.97), fresnel);
    float glint = pow(saturate(dot(ray,waterSun)), 340.);
    outgoingLight += reflectedLight.directSpecular + waterRim * (1.6 * glint
      + (.16 + edge * .28) * smoothstep(.036,.092,slope.y));
    outgoingLight *= 1. - .28 * edge * edge;
  }
`;

// A single small shore mask for the lot. EdgesGeometry drops the interior
// diagonals of triangulated pools, even on a winding organic pond.
function shore(THREE: any, meshes: any[]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 512, 512);
  ctx.setTransform(512 / 48, 0, 0, 512 / 48, 256, 256);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const mesh of meshes) {
    const edges = new THREE.EdgesGeometry(mesh.geometry).applyMatrix4(mesh.matrixWorld);
    const p = edges.attributes.position;
    for (let i = 0; i < p.count; i += 2) {
      ctx.moveTo(p.getX(i), p.getZ(i));
      ctx.lineTo(p.getX(i + 1), p.getZ(i + 1));
    }
    edges.dispose();
  }
  for (const [width, color] of [[.66, '#333'], [.34, '#888'], [.12, '#fff']] as const) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  return texture;
}

export function createViewerWater(THREE: any, renderer: any, scene: any) {
  const u = {
    waterMirror: { value: null }, waterEdge: { value: null }, waterWeather: { value: null },
    waterSun: { value: new THREE.Vector3() }, waterZenith: { value: new THREE.Color() },
    waterHorizon: { value: new THREE.Color() }, waterRim: { value: new THREE.Color() },
    waterLevel: { value: -1000 }, waterPhase: { value: 0 }, waterClouds: { value: 0 },
  };
  const undo: (() => void)[] = [];
  const planes: { mesh: any; box: any; size: number }[] = [];
  const mirror = new THREE.PerspectiveCamera();
  mirror.matrixAutoUpdate = false;
  const frustum = new THREE.Frustum(), vp = new THREE.Matrix4();
  const lastView = new THREE.Matrix4();
  let target: any, lastLight: any, lastPlane: any, lastHQ: boolean, tick = 0;
  let failed = false;

  function dispose() {
    for (const restore of undo) restore();
    undo.length = planes.length = 0;
    target?.dispose();
    u.waterEdge.value?.dispose();
    target = lastPlane = lastLight = null;
    failed = false;
    u.waterMirror.value = u.waterEdge.value = u.waterWeather.value = null;
    u.waterLevel.value = -1000;
    tick = u.waterPhase.value = 0;
  }

  function prepare(_house: any) {
    dispose();
    const materials = new Set<any>();
    scene.traverse((mesh: any) => {
      if (!mesh.isMesh) return;
      const water = (m: any) => m?.isMeshStandardMaterial && m.userData.surface === 'water';
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (!list.some(water)) return;
      for (const m of list) if (water(m)) materials.add(m);
      mesh.updateWorldMatrix(true, false);
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      const box = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
      planes.push({ mesh, box, size: box.min.distanceToSquared(box.max) });
    });
    if (!planes.length) return;
    u.waterEdge.value = shore(THREE, planes.map(p => p.mesh));
    for (const m of materials) {
      const compile = m.onBeforeCompile, key = m.customProgramCacheKey;
      const original = key.call(m);
      m.customProgramCacheKey = () => original + ':viewer-water';
      m.onBeforeCompile = (shader: any, gl: any) => {
        compile.call(m, shader, gl);
        Object.assign(shader.uniforms, u);
        shader.vertexShader = 'varying vec3 waterPosition, waterClip;\n' + shader.vertexShader
          .replace('#include <project_vertex>', `#include <project_vertex>
            waterPosition = cameraPosition + mvPosition.xyz * mat3(viewMatrix);
            waterClip = gl_Position.xyw;`);
        shader.fragmentShader = waterShader + shader.fragmentShader
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + ripples)
          .replace('#include <opaque_fragment>', reflections + '\n#include <opaque_fragment>');
      };
      m.needsUpdate = true;
      undo.push(() => {
        m.onBeforeCompile = compile;
        m.customProgramCacheKey = key;
        m.needsUpdate = true;
      });
    }
    // Prefer the pond / pool beside the house over the much larger open water.
    planes.sort((a, b) => a.size - b.size);
  }

  function capture(camera: any, level: number) {
    // Reflect world Y and camera up together (proper rotation, inverted screen Y).
    mirror.layers.mask = camera.layers.mask;
    const e = mirror.matrix.copy(camera.matrixWorld).elements;
    e[1] *= -1; e[9] *= -1; e[4] *= -1; e[6] *= -1; e[13] = 2 * level - e[13];
    mirror.updateMatrixWorld(true);
    // Oblique near plane clips out the lake floor without a second variant of
    // every house shader. The sky triangle still lands at the far depth.
    const projection = mirror.projectionMatrix.copy(camera.projectionMatrix);
    const p = projection.elements;
    p[9] *= -1;
    const plane = new THREE.Vector4(e[1], e[5], e[9], e[13] - level - .002);
    const corner = new THREE.Vector4(Math.sign(plane.x), Math.sign(plane.y), 1, 1)
      .applyMatrix4(mirror.projectionMatrixInverse.copy(projection).invert());
    if (plane.dot(corner) <= 0) return false;
    plane.multiplyScalar(2 / plane.dot(corner));
    p[2] = plane.x; p[6] = plane.y; p[10] = plane.z + 1; p[14] = plane.w;
    mirror.projectionMatrixInverse.copy(projection).invert();

    if (!target) {
      const portrait = camera.aspect < 1;
      target = new THREE.WebGLRenderTarget(portrait ? 256 : 448, portrait ? 384 : 320);
    }
    const saved = renderer.getRenderTarget(), shadows = renderer.shadowMap;
    const auto = shadows.autoUpdate, needs = shadows.needsUpdate;
    const hidden = planes.filter(({ mesh }) => mesh.visible);
    try {
      for (const { mesh } of hidden) mesh.visible = false;
      shadows.autoUpdate = shadows.needsUpdate = false;
      renderer.setRenderTarget(target);
      renderer.render(scene, mirror);
    } finally {
      renderer.setRenderTarget(saved);
      shadows.autoUpdate = auto;
      shadows.needsUpdate = needs;
      for (const { mesh } of hidden) mesh.visible = true;
    }
    u.waterMirror.value = target.texture;
    return true;
  }

  function update(camera: any, moving: boolean, hq: boolean) {
    if (!planes.length) return;
    const light = (window as any).__houseLighting;
    const sky = scene.children.find((o: any) => o.name === 'viewer: sky')?.material.uniforms;
    u.waterWeather.value = sky?.weather.value ?? null;
    u.waterClouds.value = sky ? 1 : 0;
    u.waterSun.value.fromArray(light?.sun ?? [0, 1, 0]);
    u.waterZenith.value.set(sky?.zenith.value ?? light?.sky[0] ?? 0x417fb9);
    u.waterHorizon.value.set(light?.sky[1] ?? 0xdae5e4);
    u.waterRim.value.set(sky?.rim.value ?? u.waterHorizon.value);
    const now = performance.now();
    if (moving && tick) u.waterPhase.value += Math.min(.08, (now - tick) / 1000);
    tick = now;
    u.waterLevel.value = -1000;
    // Wait for the sky bake before paying for a reflection. The swan demo
    // animates independently of playback and supplies its own broken mirror.
    if (moving || !sky || failed || !camera.isPerspectiveCamera || renderer.xr.isPresenting ||
        renderer.getRenderTarget() || (navigator as any).deviceMemory <= 2 ||
        scene.children.some((o: any) => o.name === 'lake-swan-event')) return;
    camera.updateWorldMatrix(true, false);
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(vp);
    const plane = planes.find(({ mesh, box }) => {
      if (box.max.y >= camera.position.y || !frustum.intersectsBox(box)) return false;
      for (let o = mesh; o; o = o.parent) if (!o.visible) return false;
      return true;
    });
    if (!plane) return;
    if (plane !== lastPlane || lastLight !== light || lastHQ !== hq || !vp.equals(lastView)) {
      try {
        if (!capture(camera, plane.box.max.y)) return;
      } catch (error) {
        failed = true;
        console.warn('Using sky reflections only', error);
        return;
      }
      lastView.copy(vp);
      lastLight = light;
      lastPlane = plane;
      lastHQ = hq;
    }
    u.waterLevel.value = plane.box.max.y;
  }

  return { prepare, update, dispose };
}
