import { CanvasTexture, Color, Euler, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicNodeMaterial, NoColorSpace, PlaneGeometry, SRGBColorSpace, Vector2, Vector3, type Node, type Object3D } from 'three/webgpu';
import { abs, float, fwidth, length, max, min, mix, smoothstep, texture, uniform, uv, vec2, vec3 } from 'three/tsl';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { approach, facing, turnTo } from '../navigation/pose';
import { displayed } from './display';
import { buttonAt, dialoguePitch, layoutDock, layoutPanel, type Measure, type PanelBoard, type Sheet } from './panelLayout';
import { PANEL_ORDER } from './visuals';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>;

export interface PanelColors { plate: string; line: string; text: string; muted: string; button: string; accent: string; onAccent: string }
const PANEL_COLORS: PanelColors = { plate: 'rgba(2,16,24,0.94)', line: 'rgba(163,186,191,0.32)', text: '#e8f2f4', muted: '#a3babf', button: '#143e48', accent: '#c5e8dc', onAccent: '#041620' };
/** Where a ray meets the panel. The id is null between the buttons. */
export interface PanelHit { point: Vector3; distance: number; id: string | null }
/** How far away something can hang in a direction before it is inside a wall, in metres. */
export type Reach = (yaw: number, pitch: number) => number;
/** The button that opens and closes the panel. */
export const MENU = 'xr:menu';

/** Canvas pixels for each degree: about one and a half times what a headset shows. */
const DENSITY = 32;
const DEGREE = Math.PI / 180;
/** Round corners, in degrees. */
const CORNER = 1.1;
/** How far below eye level the strip hangs, in degrees: at the lower edge of the view, and in front of a table. The panel hangs at ease before the eyes, but always above it. */
const AT_HAND = -27, LOW = -48, BESIDE = { pitch: -33, turn: -27 * DEGREE }, AT_EASE = -4, APART = 1.2;

/** A drawing that hangs in the room, as many degrees wide as it was laid out, however near it has to be. */
class Plate implements Disposable {
  readonly mesh: Mesh;
  sheet: Sheet | null = null;
  private readonly scope = new ResourceScope();
  private readonly canvas = document.createElement('canvas');
  private readonly context = this.canvas.getContext('2d')!;
  private image = new CanvasTexture(this.canvas);
  private readonly picture = texture(this.image);
  private readonly spot = uniform(new Vector2());
  private readonly half = uniform(new Vector2());
  private readonly size = uniform(new Vector2(1, 1));
  private readonly lit = uniform(0);
  private distance = 1;
  private yaw = 0;
  private readonly from = new Vector3();
  /** How far to the left of the wearer's front it hangs, in radians. */
  private turn = 0;
  private hung = false;
  private moving = false;

  /** `ink` is the color of what is written, `pitch` how far above eye level its middle hangs, and `slack` how far someone can look away before it follows, in degrees. */
  constructor(name: string, private readonly font: string, ink: string, private pitch: number, private readonly slack: number) {
    const material = this.scope.own(new MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false }));
    this.mesh = new Mesh(this.scope.own(new PlaneGeometry(1, 1)), material);
    this.mesh.name = material.name = name;
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = PANEL_ORDER;
    const at = vec2(uv().x, uv().y.oneMinus()).mul(this.size as unknown as V2), q = abs(at.sub(this.spot as unknown as V2)).sub((this.half as unknown as V2).sub(CORNER)).toVar() as unknown as V2;
    const edge = length(max(q, vec2(0))).add(min(max(q.x, q.y) as unknown as F, 0)).sub(CORNER).toVar() as unknown as F, inside = smoothstep(float(0), fwidth(edge), edge).oneMinus();
    // What a ray points at comes nearer to the color of the writing, and gets a line around it.
    const { r, g, b } = new Color(ink).getRGB(new Color(), SRGBColorSpace), line = smoothstep(float(0), fwidth(edge), abs(edge.sub(0.24)).sub(0.12)).oneMinus().mul(this.lit.mul(20).min(1));
    material.colorNode = displayed(mix((this.picture as unknown as Node<'vec4'>).rgb, vec3(r, g, b), max(inside.mul(this.lit), line)) as unknown as V3);
    material.opacityNode = (this.picture as unknown as Node<'vec4'>).a;
    this.scope.defer(() => { this.mesh.removeFromParent(); this.image.dispose(); });
  }

  readonly measure: Measure = (text, size, weight) => { this.context.font = this.type(size, weight); return this.context.measureText(text).width / DENSITY; };

  draw(sheet: Sheet, colors: PanelColors): void {
    const { canvas, context: c } = this, px = (degrees: number): number => degrees * DENSITY, w = Math.ceil(px(sheet.width)), h = Math.ceil(px(sheet.height));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      // A texture keeps the size it was first uploaded with.
      this.image.dispose();
      this.image = new CanvasTexture(canvas);
      this.image.colorSpace = NoColorSpace; this.image.minFilter = LinearMipmapLinearFilter; this.image.magFilter = LinearFilter; this.image.anisotropy = 8;
      this.picture.value = this.image;
    }
    this.sheet = sheet;
    this.size.value.set(sheet.width, sheet.height);
    c.clearRect(0, 0, w, h);
    const shape = (x: number, y: number, wide: number, high: number, r: number): void => { c.beginPath(); c.roundRect(px(x), px(y), px(wide), px(high), px(r)); };
    shape(0.05, 0.05, sheet.width - 0.1, sheet.height - 0.1, CORNER + 0.5);
    c.fillStyle = colors.plate; c.fill(); c.strokeStyle = colors.line; c.lineWidth = px(0.07); c.stroke();
    c.textBaseline = 'middle';
    for (const line of sheet.lines) { c.font = this.type(line.size, line.weight); c.textAlign = line.centered ? 'center' : 'left'; c.fillStyle = line.muted ? colors.muted : colors.text; c.fillText(line.text, px(line.x), px(line.y)); }
    c.textAlign = 'center';
    for (const { item, x, y, w: wide, h: high, size } of sheet.buttons) {
      c.globalAlpha = item.disabled ? 0.45 : 1;
      shape(x, y, wide, high, CORNER);
      c.fillStyle = item.active ? colors.accent : colors.button; c.fill();
      if (!item.active) { c.strokeStyle = colors.line; c.lineWidth = px(0.06); c.stroke(); }
      c.font = this.type(size, 600); c.fillStyle = item.active ? colors.onAccent : colors.text;
      c.fillText(item.label, px(x + wide / 2), px(y + high / 2 + size * 0.04), px(wide - 0.6));
      c.globalAlpha = 1;
    }
    this.image.needsUpdate = true;
    this.settle();
  }

  /** Lights the button something points at, more while it is pressed. */
  light(id: string | null, pressed: boolean): void {
    const button = id === null ? undefined : this.sheet?.buttons.find((b) => b.item.id === id);
    this.lit.value = button ? (pressed ? 0.3 : 0.14) : 0;
    if (button) { this.half.value.set(button.w / 2, button.h / 2); this.spot.value.set(button.x + button.w / 2, button.y + button.h / 2); }
  }

  /** Takes it down, to be hung in front of the wearer again. */
  unhang(pitch: number, turn = 0): void { this.hung = false; this.pitch = pitch; this.turn = turn; }

  /** Its upper edge, in degrees above eye level. */
  get top(): number { return this.pitch + (this.sheet?.height ?? 0) / 2; }
  /** Lifts it until all of it is above a height, in degrees. */
  raise(least: number, clearSpeaker = false): void {
    const height = this.sheet?.height ?? 0;
    const pitch = Math.max(least + height / 2, clearSpeaker ? dialoguePitch(height) : this.pitch);
    if (pitch !== this.pitch) { this.pitch = pitch; this.settle(); }
  }

  /** Lets it hang still while the wearer looks around, and brings it back in front once they have turned or walked away from it. */
  follow(delta: number, head: Vector3, front: number, reach: Reach): void {
    const heading = front + this.turn;
    if (!this.hung) { this.hung = true; this.moving = false; this.from.copy(head); this.yaw = heading; this.distance = reach(heading, this.pitch * DEGREE); this.settle(); return; }
    const away = Math.abs(turnTo(this.yaw, heading)) / DEGREE, off = Math.hypot(head.x - this.from.x, head.z - this.from.z), rise = Math.abs(head.y - this.from.y);
    if (away > this.slack || off > 0.45 || rise > 0.3) this.moving = true;
    if (!this.moving) return;
    this.yaw += turnTo(this.yaw, heading) * (1 - Math.exp(-5 * delta));
    for (const k of ['x', 'y', 'z'] as const) this.from[k] = approach(this.from[k], head[k], 5, delta);
    this.distance = approach(this.distance, reach(heading, this.pitch * DEGREE), 5, delta);
    if (away < 2 && off < 0.03 && rise < 0.03) this.moving = false;
    this.settle();
  }

  hit(origin: Vector3, direction: Vector3): PanelHit | null {
    const { mesh, sheet } = this;
    if (!mesh.visible || !sheet) return null;
    const normal = new Vector3(0, 0, 1).applyQuaternion(mesh.quaternion), fall = direction.dot(normal), distance = normal.dot(new Vector3().subVectors(mesh.position, origin)) / fall;
    // Only from the front, where it can be read.
    if (fall > -0.05 || !(distance > 0)) return null;
    const point = origin.clone().addScaledVector(direction, distance), local = point.clone().sub(mesh.position).applyQuaternion(mesh.quaternion.clone().invert()), unit = this.distance * DEGREE;
    const x = local.x / unit + sheet.width / 2, y = sheet.height / 2 - local.y / unit, near = 0.6;
    if (x < -near || x > sheet.width + near || y < -near || y > sheet.height + near) return null;
    return { point, distance, id: buttonAt(sheet, x, y)?.item.id ?? null };
  }

  dispose(): void { this.scope.dispose(); }

  private type(size: number, weight: number): string { return `${weight} ${(size * DENSITY).toFixed(1)}px ${this.font}`; }

  private settle(): void {
    const { mesh, sheet, distance, from, yaw } = this, pitch = this.pitch * DEGREE, d = facing(yaw, pitch), unit = distance * DEGREE;
    mesh.position.set(from.x + d[0] * distance, from.y + d[1] * distance, from.z + d[2] * distance);
    mesh.quaternion.setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'));
    if (sheet) mesh.scale.set(sheet.width * unit, sheet.height * unit, 1);
  }
}

/**
 * The controls of the page inside the headset: a strip at the lower edge of the view that is always at hand, and the whole panel on
 * demand. Everything is given in the metres of the real room, so it stays where it is while the wearer teleports.
 */
export class XRPanel implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly dock: Plate;
  private readonly board: Plate;
  private readonly colors: PanelColors;
  private content: PanelBoard = { title: '', rows: [] };
  private opened = false;
  private low = false;
  private key = '';

  constructor(parent: Object3D, colors: Partial<PanelColors> = {}, font = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif') {
    this.colors = { ...PANEL_COLORS, ...colors };
    this.dock = this.scope.own(new Plate('xr.dock', font, this.colors.text, AT_HAND, 34));
    this.board = this.scope.own(new Plate('xr.panel', font, this.colors.text, AT_EASE, 55));
    parent.add(this.dock.mesh, this.board.mesh);
  }

  get open(): boolean { return this.opened; }
  /** What it says now. */
  get shown(): PanelBoard { return this.content; }

  /** Makes room for a model on a table in front of the wearer. */
  duck(low: boolean): void { this.low = low; this.hang(); }
  private hang(): void {
    if (this.low && this.content.clearSpeaker) {
      // The miniature quay sits just below the horizon. Reserve space for
      // the larger AR controls without putting the transcript over the model.
      const height = this.opened ? this.board.sheet?.height ?? 0 : 0;
      const edge = dialoguePitch(height) - height / 2;
      this.dock.unhang(Math.min(-2, edge - APART - (this.dock.sheet?.height ?? 0) / 2));
    } else if (this.content.aside && !this.low) this.dock.unhang(BESIDE.pitch, BESIDE.turn);
    else this.dock.unhang(this.low ? LOW : AT_HAND);
  }

  toggle(open = !this.opened): void { this.opened = open; if (open) this.board.unhang(AT_EASE); }

  /** Draws what has changed. `target` is the least height of a button, in degrees. */
  offer(content: PanelBoard, target: number): void {
    const key = JSON.stringify([content, this.opened, target]);
    if (key === this.key) return;
    const changed = !!content.clearSpeaker !== !!this.content.clearSpeaker;
    const moved = changed || !!content.aside !== !!this.content.aside;
    if (changed) this.board.unhang(AT_EASE);
    this.key = key; this.content = content;
    const { dock, board, colors } = this;
    dock.draw(layoutDock([{ id: MENU, label: this.opened ? 'Close' : 'Menu' }, ...(content.dock ?? [])], content.caption, target, dock.measure), colors);
    if (this.opened) board.draw(layoutPanel(content, target, board.measure), colors);
    if (moved || (this.low && content.clearSpeaker)) this.hang();
    dock.mesh.visible = true; board.mesh.visible = this.opened;
  }

  /** Keeps it in front of the wearer. */
  update(delta: number, head: Vector3, heading: number, reach: Reach): void {
    this.dock.follow(delta, head, heading, reach);
    if (!this.opened) return;
    // The regular menu only moves up. A conversation keeps its lower edge
    // above the speaker even when the next set of replies needs fewer rows.
    this.board.raise(this.dock.top + APART, this.content.clearSpeaker);
    this.board.follow(delta, head, heading, reach);
  }

  /** What a ray in the room meets first. */
  hit(origin: Vector3, direction: Vector3): PanelHit | null {
    const hits = [this.dock.hit(origin, direction), this.board.hit(origin, direction)].filter((h) => h !== null);
    return hits.sort((a, b) => a.distance - b.distance)[0] ?? null;
  }

  light(id: string | null, pressed: boolean): void { this.dock.light(id, pressed); this.board.light(id, pressed); }

  dispose(): void { this.scope.dispose(); }
}
