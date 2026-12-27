import { placeModel } from '../models/placing';
import { PLAN_LIMITS } from '../plan';
import { contains, type House } from './context';

/** Metres that a terrace may lie above the floor of a storey and still belong to it. */
const STEP = 0.3;

/** Finds a floor for the models that the home's file brought along: that of their room, or outdoors the highest terrace or deck there, or else the lot. */
export function placeModels(house: House): void {
  const { spec, levels, zones, walkable, b } = house;
  (spec.models ?? []).forEach((model, i) => {
    const { at: [x, z], y = 0 } = model, level = model.level === undefined ? [...levels].sort((p, q) => Math.abs(p.floor) - Math.abs(q.floor))[0]! : levels.find((l) => l.id === model.level);
    if (!level) { house.problem(`models.${i}: there is no storey "${model.level}"; this home has ${levels.map((l) => l.id).join(', ')}`); return; }
    const outdoors = walkable.filter((w) => !w.rise && w.y <= level.floor + STEP && contains(w.rect, x, z)).map((w) => w.y), floor = house.roomAt(level.id, x, z)?.floor ?? (house.covers(level.id, x, z) ? level.floor : Math.max(house.landAt(x, z), ...outdoors));
    const zone = zones.findIndex((r) => r.id === house.zoneAt(level.id, x, z));
    house.models.push(placeModel(b, model, [x, floor + y, z], zone < 0 ? PLAN_LIMITS.zones : zone));
  });
}
