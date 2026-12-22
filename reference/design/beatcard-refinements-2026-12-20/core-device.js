import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const root = document.documentElement;
const stage = document.querySelector('#core-stage');
const status = document.querySelector('#core-status');
const finishes = new Map([
  ['chalk', new URL('./models/core-chalk-prone.glb', import.meta.url).href],
  ['charcoal', new URL('./models/core-charcoal-prone.glb', import.meta.url).href],
]);
const viewDirections = new Map([
  ['perspective', new THREE.Vector3(-1.25, 0.95, -1.75).normalize()],
  ['top', new THREE.Vector3(0.12, 2.8, -0.6).normalize()],
  ['side', new THREE.Vector3(1, 0.12, 0).normalize()],
  ['button', new THREE.Vector3(-0.5, 0.35, -1).normalize()],
]);
const buttonNames = new Set([
  'power button recessed',
  'power bezel flush',
  'power status ring flush',
]);
const params = new URLSearchParams(location.search);
let requestedFinish = finishes.has(params.get('finish')) ? params.get('finish') : 'chalk';
let requestedView = viewDirections.has(params.get('view')) ? params.get('view') : 'perspective';
let currentFinish = null;
let asset = null;
let framing = null;
let loadingFinish = false;
let loadVersion = 0;
let captureVersion = 0;
let finishTask = Promise.resolve(null);
let renderFrame = 0;
let viewportWidth = 0;
let viewportHeight = 0;
let devicePixelRatio = 0;
let contextLost = false;

let scene, camera, renderer, controls, loader, floor, keyLight, fillLight;

// ready is a boolean. Both methods return promises that settle after two rendered
// animation frames; captures can await them, then inspect data-ready / data-error.
const api = window.__coreDevice = {
  ready: false,
  scene: null,
  camera: null,
  renderer: null,
  model: null,
  async setFinish(value) {
    if (!finishes.has(value)) throw new RangeError(`Unknown Core finish: ${value}`);
    finishTask = loadFinish(value);
    return finishTask;
  },
  async setView(value) {
    if (!viewDirections.has(value)) throw new RangeError(`Unknown Core view: ${value}`);
    requestedView = value;
    markBusy();
    updateToolbar();
    try {
      // A view selected during a finish load applies to the eventual winning load.
      while (loadingFinish) await finishTask;
      if (!asset) throw new Error('The Core model is not loaded.');
      applyView(requestedView);
      await settleForCapture();
      return api.model;
    } catch (error) {
      reportError(error);
      throw error;
    }
  },
};

function markBusy() {
  api.ready = false;
  captureVersion++;
  delete root.dataset.ready;
  delete root.dataset.error;
  stage.setAttribute('aria-busy', 'true');
  status.classList.add('core-sr-only');
  status.textContent = 'Loading Core.';
}

function reportError(error) {
  api.ready = false;
  captureVersion++;
  delete root.dataset.ready;
  root.dataset.error = error.message || String(error);
  stage.setAttribute('aria-busy', 'false');
  status.textContent = 'Unable to display Core. Select a finish or view to try again.';
  status.classList.remove('core-sr-only');
  console.error('Core viewer:', error);
}

function updateToolbar() {
  for (const button of document.querySelectorAll('[data-finish]')) {
    button.setAttribute('aria-pressed', String(button.dataset.finish === requestedFinish));
  }
  for (const button of document.querySelectorAll('[data-view]')) {
    button.setAttribute('aria-pressed', String(button.dataset.view === requestedView));
  }
}

function syncQuery() {
  const url = new URL(location.href);
  url.searchParams.set('finish', requestedFinish);
  url.searchParams.set('view', requestedView);
  history.replaceState(history.state, '', url);
}

function requestRender() {
  if (renderFrame || contextLost) return;
  renderFrame = requestAnimationFrame(() => {
    renderFrame = 0;
    controls.update(); // A damping change requests the next frame; idle stays idle.
    renderer.render(scene, camera);
  });
}

async function settleForCapture() {
  const version = ++captureVersion;
  for (let frame = 0; frame < 2; frame++) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    if (contextLost) throw new Error('The WebGL context was lost. Reload the viewer.');
    controls.update();
    renderer.render(scene, camera);
  }
  if (version !== captureVersion || loadingFinish || root.dataset.error) return;
  api.ready = true;
  root.dataset.ready = 'yes';
  stage.setAttribute('aria-busy', 'false');
  status.textContent = `Core ${currentFinish}. ${requestedView} view.`;
}

function boxCorners(box) {
  const corners = [];
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z));
    }
  }
  return corners;
}

// Fit all eight corners in camera space, including depth. Portrait screens get
// the same breathing room as desktop, using only the canvas above the toolbar.
function fitDistance(box, target, direction) {
  const right = new THREE.Vector3().crossVectors(camera.up, direction).normalize();
  const up = new THREE.Vector3().crossVectors(direction, right).normalize();
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const tanH = tanV * camera.aspect;
  let distance = camera.near * 4;
  for (const corner of boxCorners(box)) {
    const relative = corner.sub(target);
    const depth = relative.dot(direction);
    distance = Math.max(
      distance,
      depth + 1.2 * Math.abs(relative.dot(right)) / tanH,
      depth + 1.2 * Math.abs(relative.dot(up)) / tanV,
      depth + camera.near * 4,
    );
  }
  return distance;
}

function withoutDamping(change) {
  const damping = controls.enableDamping;
  controls.enableDamping = false;
  controls.update(); // Clear any orbit momentum before setting an exact camera.
  change();
  controls.update();
  controls.enableDamping = damping;
}

function applyView(value) {
  const target = asset.bounds.getCenter(new THREE.Vector3());
  const direction = viewDirections.get(value).clone();
  framing = asset.bounds.clone();
  if (value === 'button') {
    if (!asset.buttonBounds) throw new Error('The GLB has no named recessed power-button nodes.');
    asset.buttonBounds.getCenter(target);
    const buttonSize = asset.buttonBounds.getSize(new THREE.Vector3());
    const width = Math.max(buttonSize.x, buttonSize.y, buttonSize.z) * 3.4;
    framing.setFromCenterAndSize(target, new THREE.Vector3(width, width * 0.85, width * 0.7));
    // Approach the button from its outer corner, above the authored front (-Z).
    direction.x = target.x < asset.bounds.getCenter(new THREE.Vector3()).x ? -0.5 : 0.5;
    direction.normalize();
  }
  const distance = fitDistance(framing, target, direction);
  controls.maxDistance = Math.max(asset.span * 12, distance * 3);
  withoutDamping(() => {
    controls.target.copy(target);
    camera.position.copy(target).addScaledVector(direction, distance);
    camera.lookAt(target);
  });
  controls.saveState();
  updateToolbar();
  syncQuery();
  requestRender();
}

function resize() {
  const { width, height } = stage.getBoundingClientRect();
  if (width < 1 || height < 1) return;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  if (width === viewportWidth && height === viewportHeight && pixelRatio === devicePixelRatio) return;

  const target = controls.target.clone();
  const direction = camera.position.clone().sub(target).normalize();
  const oldFit = framing ? fitDistance(framing, target, direction) : 1;
  const oldDistance = camera.position.distanceTo(target);
  viewportWidth = width;
  viewportHeight = height;
  devicePixelRatio = pixelRatio;
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  if (asset && framing) {
    const newFit = fitDistance(framing, target, direction);
    const distance = Math.max(newFit, oldDistance * newFit / oldFit);
    controls.maxDistance = Math.max(asset.span * 12, distance * 3);
    withoutDamping(() => camera.position.copy(target).addScaledVector(direction, distance));
  }
  requestRender();
}

function normalizeName(value = '') {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function prepareAsset(gltf) {
  const model = gltf.scene;
  model.updateWorldMatrix(true, true);
  const buttonBounds = new THREE.Box3();
  const materials = new Set();

  function visit(object, inheritedSurface, inheritedCast) {
    const surface = object.userData.coreSurface ?? inheritedSurface;
    const cast = object.userData.coreShadowCast ?? inheritedCast;
    if (object.isMesh) {
      object.castShadow = surface !== 'interior' && cast !== false;
      object.receiveShadow = surface !== 'interior';
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        materials.add(material);
      }
    }
    const nodeIndex = gltf.parser.associations.get(object)?.nodes;
    const authoredName = gltf.parser.json.nodes?.[nodeIndex]?.name;
    if ([authoredName, object.userData.name, object.name].some((name) => buttonNames.has(normalizeName(name)))) {
      buttonBounds.union(new THREE.Box3().setFromObject(object, true));
    }
    for (const child of object.children) visit(child, surface, cast);
  }
  visit(model);

  for (const material of materials) {
    const index = gltf.parser.associations.get(material)?.materials;
    const definition = gltf.parser.json.materials?.[index];
    if (definition?.alphaMode === 'MASK' || material.alphaTest > 0) {
      material.transparent = false;
      material.alphaToCoverage = true;
      material.depthTest = true;
      material.depthWrite = true;
      material.needsUpdate = true;
    }
    // Colours, textures, roughness, metalness and emission remain GLB-authored.
  }

  const bounds = new THREE.Box3().setFromObject(model, true);
  const size = bounds.getSize(new THREE.Vector3());
  const span = size.length();
  if (bounds.isEmpty() || !Number.isFinite(span) || span <= 0) throw new Error('The Core GLB has no finite device bounds.');
  return { gltf, model, bounds, span, buttonBounds: buttonBounds.isEmpty() ? null : buttonBounds };
}

function placeStudio() {
  const center = asset.bounds.getCenter(new THREE.Vector3());
  const span = asset.span;
  floor.position.set(center.x, asset.bounds.min.y - span * 0.0005, center.z);
  floor.scale.setScalar(span * 200);
  floor.visible = true;
  keyLight.position.copy(center).addScaledVector(new THREE.Vector3(-1.5, 2.8, -2), span);
  keyLight.target.position.copy(center);
  fillLight.position.copy(center).addScaledVector(new THREE.Vector3(2, 1.2, 1), span);
  fillLight.target.position.copy(center);
  const shadow = keyLight.shadow;
  Object.assign(shadow.camera, {
    left: -span, right: span, top: span, bottom: -span,
    near: 0.001, far: span * 8,
  });
  shadow.camera.updateProjectionMatrix();
  shadow.normalBias = span * 0.001;
  shadow.needsUpdate = true;
  camera.far = Math.max(10, span * 300);
  camera.updateProjectionMatrix();
  controls.minDistance = Math.max(0.006, span * 0.025);
}

// Deduplicate shared resources across every GLB scene. Discarded, out-of-order
// loads are disposed too, and the current device stays alive until replacement.
function disposeGLTF(gltf) {
  if (!gltf) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  const skeletons = new Set();
  const images = new Set();
  for (const model of gltf.scenes || [gltf.scene]) {
    model.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.skeleton) skeletons.add(object.skeleton);
      for (const material of [object.material, object.customDepthMaterial, object.customDistanceMaterial].flat()) {
        if (material) materials.add(material);
      }
    });
  }
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value?.isTexture) textures.add(value);
    }
  }
  for (const texture of textures) {
    const data = texture.source?.data;
    for (const image of Array.isArray(data) ? data : [data]) {
      if (image && typeof image.close === 'function') images.add(image);
    }
    texture.dispose();
  }
  for (const image of images) image.close();
  for (const material of materials) material.dispose();
  for (const geometry of geometries) geometry.dispose();
  for (const skeleton of skeletons) skeleton.dispose();
}

async function loadFinish(value) {
  const version = ++loadVersion;
  loadingFinish = true;
  requestedFinish = value;
  markBusy();
  updateToolbar();
  let incoming = null;
  try {
    if (currentFinish !== value || !asset) {
      incoming = await loader.loadAsync(finishes.get(value));
      if (version !== loadVersion) {
        disposeGLTF(incoming);
        return null;
      }
      const next = prepareAsset(incoming);
      const previous = asset;
      asset = next;
      api.model = next.model;
      scene.add(next.model);
      if (previous) scene.remove(previous.model);
      incoming = null; // Ownership has transferred to the active asset.
      disposeGLTF(previous?.gltf);
      currentFinish = value;
    }
    loadingFinish = false;
    placeStudio();
    resize();
    applyView(requestedView);
    await settleForCapture();
    return version === loadVersion ? api.model : null;
  } catch (error) {
    disposeGLTF(incoming);
    if (version !== loadVersion) return null;
    loadingFinish = false;
    reportError(error);
    throw error;
  }
}

function initialize() {
  scene = new THREE.Scene();
  scene.name = 'Core product studio';
  scene.background = new THREE.Color(getComputedStyle(root).getPropertyValue('--core-studio-background').trim());
  camera = new THREE.PerspectiveCamera(34, 1, 0.001, 100);
  camera.position.set(-0.45, 0.35, -0.65);
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D Core device');
  renderer.domElement.setAttribute('aria-describedby', 'core-instructions');
  stage.prepend(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.autoRotate = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.75;
  controls.minPolarAngle = 0.025;
  controls.maxPolarAngle = Math.PI / 2 - 0.025;
  controls.touches.TWO = THREE.TOUCH.DOLLY_ROTATE;
  controls.addEventListener('change', requestRender);
  renderer.domElement.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const offset = camera.position.clone().sub(controls.target);
    const orbit = new THREE.Spherical().setFromVector3(offset);
    if (event.key === 'ArrowLeft') orbit.theta -= 0.08;
    if (event.key === 'ArrowRight') orbit.theta += 0.08;
    if (event.key === 'ArrowUp') orbit.phi -= 0.08;
    if (event.key === 'ArrowDown') orbit.phi += 0.08;
    orbit.phi = THREE.MathUtils.clamp(orbit.phi, controls.minPolarAngle, controls.maxPolarAngle);
    withoutDamping(() => camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(orbit)));
    requestRender();
  });

  const white = new THREE.Color().setScalar(1);
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  try {
    scene.environment = pmrem.fromScene(environment, 0.06).texture;
  } finally {
    environment.dispose();
    pmrem.dispose();
  }
  // The room is used only for reflections; its geometry is never in this scene.
  scene.environmentIntensity = 0.65;
  scene.add(new THREE.HemisphereLight(white, new THREE.Color().setScalar(0.7), 0.45));
  keyLight = new THREE.DirectionalLight(white, 2.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.bias = -0.00008;
  fillLight = new THREE.DirectionalLight(white, 0.8);
  scene.add(keyLight, keyLight.target, fillLight, fillLight.target);
  floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.name = 'Studio shadow catcher';
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.material.depthWrite = false;
  floor.visible = false;
  scene.add(floor);

  loader = new GLTFLoader();
  Object.assign(api, { scene, camera, renderer });
  for (const button of document.querySelectorAll('[data-finish]')) {
    button.addEventListener('click', () => { void api.setFinish(button.dataset.finish).catch(() => {}); });
  }
  for (const button of document.querySelectorAll('[data-view]')) {
    button.addEventListener('click', () => { void api.setView(button.dataset.view).catch(() => {}); });
  }
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    contextLost = true;
    reportError(new Error('The WebGL context was lost. Reload the viewer.'));
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => { location.reload(); });
  new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize);
  updateToolbar();
  resize();
}

try {
  initialize();
  // Wait for local type metrics so the toolbar's final height is excluded from framing.
  await document.fonts.ready;
  await api.setFinish(requestedFinish);
} catch (error) {
  if (!root.dataset.error) reportError(error);
}
