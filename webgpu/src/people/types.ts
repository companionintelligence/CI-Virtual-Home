import type { FrameContext } from '../core/Engine';
import type { Disposable } from '../core/ResourceScope';
import type { HomeView } from '../scene/OpenHome';
import type { Vec3 } from '../scene/geometry/MeshBuilder';

/** Somewhere one can be in a home: worked out from the plan, never written down as numbers. `turn` is in degrees and says where one faces; `approach` is on the floor, where the way there ends. */
export interface Spot { id: string; kind: 'seat' | 'stand' | 'lie'; at: Vec3; turn: number; approach: Vec3; height: number; hands?: Vec3; room: string; item: string }
export type Doing = 'idle' | 'read' | 'cook' | 'type' | 'drink' | 'phone' | 'talk' | 'water-plants' | 'look-out' | 'show';
/** Hours of the day. */
export interface Slot { from: number; to: number; spot: string; doing: Doing; with?: string; line?: string }
export interface Being { id: string; role: 'companion' | 'member'; body: string; height?: number; day: Slot[] }
export interface PeopleSystem extends Disposable {
  /** Whether the picture changed. */
  update(context: FrameContext): boolean;
  /** Stories: leave this cone. */
  clear(view: { eye: Vec3; ahead: Vec3; fov: number } | null): void;
  /** The companion shows the way. */
  lead(to: Vec3): Promise<void>;
  say(being: string, line: string): Promise<void>;
  /** Dollhouse and table model. */
  opened(view: HomeView | null): void;
}
