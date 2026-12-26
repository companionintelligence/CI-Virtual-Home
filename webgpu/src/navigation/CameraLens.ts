import type { PerspectiveCamera } from 'three/webgpu';
import type { Lens } from './framing';
import { approach, photoTan, smoothstep, viewTan, type Pose } from './pose';
import { TILT } from './subject';

/** What the page covers of the picture, in CSS pixels from each edge. */
export interface Insets { top: number; right: number; bottom: number; left: number }
/** The part of the window that becomes the picture in Photo Mode: its middle, from -1 to 1, and its share of the width and of the height. */
export interface Finder { x: number; y: number; wide: number; high: number }
const WINDOW: Finder = { x: 0, y: 0, wide: 1, high: 1 };
/** An opened home is photographed through 40 mm instead of 24, from as far away as one looks at it. */
const LONG = 24 / 40;

/** Half the height of the picture as a tangent and half its width, each at least. An opened home is seen through a longer lens from further away, the way one looks at a model. */
const LENSES: Record<'home' | 'opened' | 'rooms' | 'story', readonly [number, number]> = { home: [0.414, 0.4], opened: [0.3, 0.29], rooms: [0.6, 0.44], story: [0.5, 0.42] };
export type Subject = keyof typeof LENSES | 'photo';
/** The least share of the picture that counts as free, however much the page covers. */
const LEAST = 0.25;
const GLIDING = ['tan', 'x', 'y'] as const;

/** The lens of the camera. It can be moved behind the picture: to put a home into the part the page leaves free, and in Photo Mode to look up and down while the camera stays level. */
export class CameraLens {
  /** What the camera shows now, and what it will once it has come to rest. */
  readonly now: Lens = { tan: 0, aspect: 0, x: 0, y: 0, wide: 1, high: 1 };
  readonly rest: Lens = { ...this.now };
  private insets: Insets | null = null;
  /** The middle of what the page leaves free. */
  private middle: readonly [number, number] = [0, 0];
  /** The page has said anew what it covers. */
  private told = false;
  private subject: Subject = 'home';
  /** What becomes the picture in Photo Mode. */
  finder = WINDOW;
  /** Photo Mode has the lens for an opened home, which is looked down at like a model. */
  long = false;
  /** 1 while the camera is level and the lens does the looking up and down, which keeps upright things upright. */
  private upright = 0;

  constructor(private readonly camera: PerspectiveCamera, private readonly element: Pick<HTMLElement, 'clientWidth' | 'clientHeight'>) {}

  /** The next choice counts at once. */
  reset(): void { this.now.aspect = 0; }
  cover(insets: Insets): void { this.insets = { ...insets }; this.told = true; }

  /** Decides what to show. `framed`: the home belongs in the free part of the picture. A resized window or a turned phone gets its lens at once. Returns whether another part of the same window has become free. */
  choose(subject: Subject, framed: boolean): boolean {
    const { camera: { aspect }, now, rest, element, insets, told } = this, fresh = now.aspect !== aspect, wide = rest.wide, high = rest.high;
    if (insets && (fresh || told)) {
      const { top, right, bottom, left } = insets, w = element.clientWidth || 1, h = element.clientHeight || 1;
      rest.wide = Math.max(LEAST, 1 - (left + right) / w); rest.high = Math.max(LEAST, 1 - (top + bottom) / h);
      this.middle = [(left - right) / w, (bottom - top) / h];
    }
    this.told = false;
    this.subject = subject;
    rest.aspect = aspect;
    if (subject === 'photo') { const { finder } = this; rest.tan = this.film / finder.high; rest.x = finder.x; rest.y = finder.y; }
    else { rest.tan = viewTan(aspect, ...LENSES[subject]); [rest.x, rest.y] = framed ? this.middle : [0, 0]; }
    now.wide = rest.wide; now.high = rest.high;
    if (fresh) Object.assign(now, rest);
    return !fresh && (rest.wide !== wide || rest.high !== high);
  }

  /** Half the height of the picture that Photo Mode takes, as a tangent. */
  get film(): number { const { camera: { aspect }, finder: { wide, high } } = this; return photoTan(aspect * wide / high) * (this.long ? LONG : 1); }

  /** The picture that Photo Mode takes, by itself. */
  get picture(): Lens { const { film, camera: { aspect }, finder: { wide, high } } = this; return { tan: film, aspect: aspect * wide / high, x: 0, y: 0, wide: 1, high: 1 }; }

  /** The picture there will be of another subject, with the part of it that the page leaves free. */
  of(subject: Exclude<Subject, 'photo'>): Lens { const { rest: { wide, high }, middle: [x, y], camera: { aspect } } = this; return { tan: viewTan(aspect, ...LENSES[subject]), aspect, x, y, wide, high }; }

  /** Goes there by itself. */
  ease(delta: number): void { const { now, rest } = this; for (const k of GLIDING) now[k] = Math.abs(now[k] - rest[k]) < 1e-5 ? rest[k] : approach(now[k], rest[k], 5, delta); }
  /** Is a share of the way there from another lens. */
  blend(from: Lens, share: number): void { const { now, rest } = this; for (const k of GLIDING) now[k] = from[k] + (rest[k] - from[k]) * share; }

  /** Sets the camera to a view. */
  place({ x, y, z, yaw, pitch }: Pose, delta: number): void {
    // On foot it does so for a glance down at the things of a room; whoever looks further up or down turns the head.
    const { camera, now, subject } = this, upright = this.upright = approach(this.upright, subject === 'photo' ? (this.long ? 0 : 1) : subject === 'rooms' ? 1 - smoothstep(TILT, 0.55, Math.abs(pitch)) : 0, 6, delta);
    camera.position.set(x, y, z);
    camera.rotation.set(pitch * (1 - upright), yaw, 0, 'YXZ');
    camera.fov = Math.atan(now.tan) * 360 / Math.PI;
    camera.updateProjectionMatrix();
    const across = -now.x, up = Math.tan(pitch * upright) / now.tan - now.y;
    if (Math.abs(across) + Math.abs(up) > 1e-5) {
      camera.projectionMatrix.elements[8] = across; camera.projectionMatrix.elements[9] = up;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    camera.updateMatrixWorld();
  }

  /** Numbers that differ when the picture does. */
  get state(): readonly number[] { const { now: { tan, x, y }, upright } = this; return [tan, x, y, upright]; }
}
