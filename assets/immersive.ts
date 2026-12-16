import * as THREE from './vendor/three/three.module.min.js';

type Options = {
  host: HTMLElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.Camera;
  mode: 'home' | 'office';
  className?: string;
  onChange?: (active: boolean) => void;
};

type Session = EventTarget & { end(): Promise<void> };
type System = EventTarget & {
  isSessionSupported(mode: string): Promise<boolean>;
  requestSession(mode: string, options: { requiredFeatures: string[] }): Promise<Session>;
};

function yaw(q: THREE.Quaternion) {
  return new THREE.Euler().setFromQuaternion(q, 'YXZ').y;
}

// Three writes the tracked pose and stereo projection into its camera. Keep
// that camera on a detached, fixed rig, leaving the desktop view intact.
function makeView({ camera, scene, mode, renderer }: Options) {
  const rig = new THREE.Group();
  const view = new THREE.PerspectiveCamera(70, 1, .05, Math.max(160, camera.far));
  rig.add(view);
  const heading = yaw(camera.getWorldQuaternion(new THREE.Quaternion()));
  const eye = camera.getWorldPosition(new THREE.Vector3());
  if (mode === 'office') {
    // Fit the entire cutaway, including the corners at any orbit angle, in
    // a 1.1 m diameter sphere. Scale tracking (including IPD), preserving
    // the model's transforms, lights, baked shadows and picking coordinates.
    const bounds = new THREE.Box3().setFromObject(scene);
    const scale = bounds.getSize(new THREE.Vector3()).length() / 1.1;
    rig.scale.setScalar(scale);
    bounds.getCenter(eye);
    eye.addScaledVector(new THREE.Vector3(1.25 * Math.sin(heading), .36, 1.25 * Math.cos(heading)), scale);
  }

  let placed = false;
  return (frame: any) => {
    const pose = frame.getViewerPose(renderer.xr.getReferenceSpace());
    if (!pose) return;
    if (!placed) {
      // The reference origin needn't be under the headset. Map the first
      // measured eye (including its height) to the shot once. Homes use m.
      const { position, orientation } = pose.transform;
      rig.rotation.y = heading - yaw(new THREE.Quaternion().copy(orientation));
      const offset = new THREE.Vector3().copy(position).multiply(rig.scale).applyQuaternion(rig.quaternion);
      rig.position.copy(eye).sub(offset);
      rig.updateMatrixWorld(true);
      placed = true;
    }
    renderer.render(scene, view);
  };
}

/** The host owns its normal RAF. Suspend desktop rendering and resizes while
 * active, including negotiation, and invalidate the desktop view on return. */
export function mountImmersive(options: Options) {
  const { host, renderer, className, onChange } = options;
  const xr = renderer?.xr;
  const win = host.ownerDocument.defaultView;
  const system = (win?.navigator as Navigator & { xr?: System })?.xr;
  if (!win?.isSecureContext || !system?.isSessionSupported || !system.requestSession ||
      !xr?.setSession || !xr.setAnimationLoop || !xr.getReferenceSpace || !renderer.setAnimationLoop) {
    return { active: false, exit() {}, dispose() {} };
  }

  const button = host.ownerDocument.createElement('button');
  button.type = 'button';
  button.textContent = 'Enter VR';
  if (className) button.className = className;
  else button.style.cssText = 'width:auto;white-space:nowrap;padding:0 12px;min-height:40px;border:0;border-radius:12px;background:#143541;color:white;font:600 14px system-ui;cursor:pointer';

  let disposed = false, probe = 0;
  type Visit = { session?: Session; ready?: boolean; closing: boolean; enabled: boolean };
  let current: Visit | undefined;

  async function check() {
    const id = ++probe;
    let supported = false;
    try { supported = await system.isSessionSupported('immersive-vr'); } catch { /* permission policy */ }
    if (disposed || current || id !== probe) return;
    if (!supported) button.remove();
    else if (!button.parentNode) host.append(button);
  }

  function restore(visit: Visit) {
    if (current !== visit) return;
    if (visit.session) {
      // r169 restarts a window RAF on sessionend, even for hosts using
      // their own RAF. Stop it after Three has restored the framebuffer.
      renderer.setAnimationLoop(null);
      xr.enabled = visit.enabled;
    }
    current = undefined;
    button.disabled = false;
    button.textContent = 'Enter VR';
    if (!disposed) {
      onChange?.(false);
      void check();
    }
  }

  async function end(visit: Visit) {
    try { await visit.session!.end(); }
    catch {
      if (current !== visit) return;
      if (!xr.isPresenting) restore(visit);
      else {
        visit.closing = false;
        button.disabled = false;
      }
    }
  }

  function exit() {
    if (!current || current.closing) return;
    current.closing = true;
    button.disabled = true;
    if (current.ready) void end(current);
  }

  async function click(event: MouseEvent) {
    if (disposed || !event.isTrusted || button.disabled) return;
    if (current) return exit();
    if (xr.isPresenting) return;
    const visit: Visit = { closing: false, enabled: xr.enabled };
    current = visit;
    button.disabled = true;
    button.title = '';
    try {
      const draw = makeView(options);
      onChange?.(true);
      if (visit.closing) return restore(visit);
      const session = await system.requestSession('immersive-vr', { requiredFeatures: ['local-floor'] });
      if (visit.closing) {
        restore(visit);
        await session.end();
        return;
      }
      visit.session = session;
      xr.enabled = true;
      // r169 registers its end listener synchronously. Register ours second
      // and defer a requested exit until the manager finishes binding.
      let setup: Promise<void>;
      try { setup = xr.setSession(session); }
      finally { session.addEventListener('end', () => restore(visit), { once: true }); }
      await setup;
      if (current !== visit) return;
      visit.ready = true;
      if (visit.closing) return void end(visit);
      // Only the manager's XR clock. renderer.setAnimationLoop(fn) also
      // starts a window RAF when installed after sessionstart in r169.
      xr.setAnimationLoop((_time: number, frame: any) => {
        if (current !== visit || visit.closing) return;
        try { draw(frame); } catch { exit(); }
      });
      button.textContent = 'Exit VR';
      button.disabled = false;
    } catch {
      if (current !== visit) return;
      button.title = 'VR could not start. Try again.';
      if (visit.session) {
        visit.closing = true;
        void end(visit);
      } else restore(visit);
    }
  }

  button.addEventListener('click', click);
  win.addEventListener('pagehide', exit);
  renderer.domElement?.addEventListener('webglcontextlost', exit);
  system.addEventListener?.('devicechange', check);
  void check();
  return {
    get active() { return !!current; },
    exit,
    dispose() {
      disposed = true;
      win.removeEventListener('pagehide', exit);
      renderer.domElement?.removeEventListener('webglcontextlost', exit);
      system.removeEventListener?.('devicechange', check);
      button.removeEventListener('click', click);
      button.remove();
      exit();
    },
  };
}
