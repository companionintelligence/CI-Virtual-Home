// Audit source mounts and independently match every new print to its built-world bounds.
// node --experimental-strip-types scripts/audit-wall-art.mts [--house id,id] [--out /tmp/art-audit.json]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import * as T from '../assets/vendor/three/three.module.min.js';
import { createProceduralArt } from '../assets/props/procedural-art.ts';
import { ART_SOURCE, ART_TYPES, ART_TOP, artIssues, artVertical } from './wall-art-layout.mts';
import { ROOT, houseIds } from './portal-lib.mts';
const { values } = parseArgs({ options: { house: { type: 'string' }, out: { type: 'string' } } });
const ctx = { THREE: T, group: n => Object.assign(new T.Group(), { name: n }), colors: { linen: 0xeee8dd, wood: 0x735442, fabric: 0x526f77, fabric2: 0xcab499, accent: 0xbb653e }, hex: c => parseInt(c.replace('#', ''), 16), mix: (a,b,t) => new T.Color(a).lerp(new T.Color(b),t).getHex() };
const report: any = { homes: [], failures: [] };
for (const id of values.house?.split(',') || houseIds()) {
  const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/houses', id + '.json'), 'utf8'));
  const world = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/houses', id + '.plan.json'), 'utf8')).shots.world;
  const row: any = { house: id, checked: 0, newPrints: 0, matchedBuiltPrints: 0, trianglesAdded: 0, geometryBytesAdded: 0, textureBytesAdded: 0, pieces: [] };
  const styles = new Set();
  for (const lv of spec.levels) for (const room of lv.rooms || []) for (const it of (room.items || []).filter(i => ART_TYPES.has(i.type))) {
    const issues = artIssues(spec, lv, room, it, lv.rooms.flatMap(r => r.items || []));
    if (Math.abs(artVertical(it)[1] - (room.floorOffset || 0) - ART_TOP) > .002) issues.push('top edge is not six feet above the room floor');
    row.checked++;
    const piece: any = { level: lv.id, room: room.name, type: it.type, style: it.artStyle || it.motif, at: it.at, y: it.y, vertical: artVertical(it), issues };
    if (it.src === ART_SOURCE) {
      row.newPrints++;
      if (styles.has(it.artStyle)) issues.push('duplicate print style in home'); styles.add(it.artStyle);
      const g = createProceduralArt(it, ctx); g.rotation.y = (it.rot || 0) * Math.PI / 180;
      const floor = world.levels.find(l => l.id === lv.id).y;
      g.position.set(it.at[0], floor + it.y, it.at[1]); g.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(g), expected = [...b.min.toArray(), ...b.max.toArray()];
      let nearest = Infinity, closest = null;
      world.names.forEach((name, i) => { if (name !== 'wall-art') return; const box = world.boxes.slice(i * 6, i * 6 + 6), error = Math.max(...expected.map((v,k) => Math.abs(v - box[k]))); if (error < nearest) { nearest = error; closest = box; } });
      piece.expectedBounds = expected; piece.closestBuiltBounds = closest;
      piece.builtBoundsError = nearest;
      if (nearest < .003) row.matchedBuiltPrints++; else issues.push('new print absent or displaced in actual built world');
      const mesh = g.children[0], geometry = mesh.geometry;
      row.trianglesAdded += geometry.attributes.position.count / 3;
      row.geometryBytesAdded += Object.values<any>(geometry.attributes).reduce((n, a) => n + a.array.byteLength, 0);
      for (const [key, value] of Object.entries(mesh.material)) if (/map$/i.test(key) && value) issues.push(`unexpected texture: ${key}`);
      geometry.dispose();
    }
    if (issues.length) report.failures.push({ house: id, ...piece });
    row.pieces.push(piece);
  }
  if (row.newPrints < 3 || row.newPrints > 10) report.failures.push({ house: id, error: 'new piece count outside 3–10' });
  report.homes.push(row);
}
report.summary = { homes: report.homes.length, wallArtGroups: report.homes.reduce((n,r)=>n+r.checked,0), newPrints: report.homes.reduce((n,r)=>n+r.newPrints,0), builtMatches: report.homes.reduce((n,r)=>n+r.matchedBuiltPrints,0), failures: report.failures.length };
if (values.out) fs.writeFileSync(values.out, JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.summary));
if(report.failures.length)console.error(JSON.stringify(report.failures.slice(0,8),null,2));
process.exitCode=report.failures.length?1:0;
