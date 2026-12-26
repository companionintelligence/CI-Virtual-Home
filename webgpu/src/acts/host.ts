import type { Site } from '../navigation/Site';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan, PlanItem, Staged } from '../scene/plan';
import type { Act, Scene, Step } from './act';
import { approach, type Approach } from './approach';

/** What a headset's host is told when a scene begins, so that an avatar of its own can walk there and take part. Nothing of it leaves the page. */
export interface Interaction {
  scene: string; beat: string; speaker: string; person?: string; job?: string; pair: [string, string];
  prop: string; prompt: string; action: string; reply: string; echo: string; apps: string[]; approach: Approach;
}
const said = (steps: readonly Step[]): Step[] => steps.flatMap((s) => (s.together ? said(s.together) : s.says !== undefined ? [s] : []));
/** A piece of the room to walk up to, where nothing was put for a story. */
const piece = ({ type, zone, at: [x, y, z], size: [w, h, d], turn }: PlanItem): Staged => { const a = turn * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), e = (w * c + d * s) / 2, f = (w * s + d * c) / 2; return { type, zone, box: { min: [x - e, y, z - f], max: [x + e, y + h, z + f] }, turn }; };
/** The first exchange of a scene in the form that hosts know. `room`: where it plays, for a scene with nothing staged of its own. `from`: where their avatar stands. Null where it cannot walk there. */
export function interaction(site: Site, plan: HomePlan, act: Act, scene: Scene, room: string, from?: Vec3): Interaction | null {
  const ask = scene.steps.at(-1)!, prompt = said(scene.steps).at(-1) ?? said(scene.steps)[0], [first] = ask.answers ?? [], lines = said(first?.steps ?? []), thing = Object.values(scene.things ?? {})[0], staged = plan.staged?.[scene.id] ?? Object.values(plan.staged ?? {}).flat().filter((i) => i.zone === room), item = staged.find((s) => s.type === thing?.print) ?? staged[0] ?? plan.items.filter((i) => i.zone === room && /table|counter|island|desk|sofa|bench/.test(i.type) && !/lamp/.test(i.type)).map(piece)[0];
  const lead = prompt?.who, partner = Object.keys(scene.start).find((id) => id !== lead);
  if (plan.id !== act.place || !item || !lead || !partner || !first) return null;
  const route = approach(site, plan, item, from), role = act.cast[lead]!;
  return route && { scene: act.place, beat: scene.id, speaker: role.name, person: lead, ...(role.role && { job: role.role }), pair: [role.name, act.cast[partner]!.name], prop: item.type, prompt: prompt!.says!, action: first.answer, reply: lines[0]?.says ?? '', echo: lines[1]?.says ?? '', apps: scene.app ? [scene.app] : [], approach: route };
}
