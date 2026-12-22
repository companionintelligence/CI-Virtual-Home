// Preserve the already reviewed small goods when the art-only layout changes its host fingerprint.
// Replaying the reviewed room must neither regenerate nor move any small good.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { ROOT, houseIds } from './portal-lib.mts';
import { dressRooms } from '../assets/room-dress.js';
export function refreshArtDressAdjustments(ids = houseIds()) {
 const file = path.join(ROOT, 'content/dress-adjustments.json');
 const ledger = JSON.parse(fs.readFileSync(file, 'utf8'));
 let changed = 0;
 for (const id of ids) {
  const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/houses', id + '.json'), 'utf8'));
  const baked = new Map<any, any[]>();
  for (const lv of spec.levels || []) for (const room of lv.rooms || []) {
    baked.set(room, (room.items || []).filter(i => i.src === 'dress@1'));
    room.items = (room.items || []).filter(i => i.src !== 'dress@1');
  }
  const generated = dressRooms(spec);
  for (const lv of spec.levels || []) for (const room of lv.rooms || []) {
    const key = lv.id + '.' + (room.no ?? room.name), prior = ledger[id]?.[key];
    const items = generated.get(room)?.items || [];
    const input = createHash('sha256').update(JSON.stringify([room.bounds, room.items, items])).digest('hex').slice(0, 24);
    const reviewed = baked.get(room) || [], order: string[] = [], changes: Record<string, any> = {};
    if (!prior && JSON.stringify(reviewed) === JSON.stringify(items)) continue;
    for (const it of reviewed) {
      const slot = it.dk.slice(key.length + 1), { src, dk, ...props } = it;
      order.push(slot); changes[slot] = props;
    }
    const next = { ...prior, artLayout: 1, input, order, changes };
    if (JSON.stringify(next) !== JSON.stringify(prior)) { ledger[id] ||= {}; ledger[id][key] = next; changed++; }
  }
 }
 fs.writeFileSync(file, JSON.stringify(ledger, null, 2) + '\n');
 console.log(`Refreshed ${changed} reviewed room fingerprints; no scene objects changed`);
 return changed;
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) refreshArtDressAdjustments();
