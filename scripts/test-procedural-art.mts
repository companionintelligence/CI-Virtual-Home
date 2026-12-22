// @check-house node-test
// @check-house quick
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { createProceduralArt, PROCEDURAL_ART_STYLES } from '../assets/props/procedural-art.ts';
import { classifySurface } from '../assets/featured-surfaces.ts';
const colors = { linen: 0xeee8dd, wood: 0x735442, fabric: 0x526f77, fabric2: 0xcab499, accent: 0xbb653e };
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const ctx = { THREE, colors, group: name => Object.assign(new THREE.Group(), { name }), hex: v => Number.parseInt(v.replace('#', ''), 16), mix };
const signatures = new Set<string>();
for (const artStyle of PROCEDURAL_ART_STYLES) test(`${artStyle} is unique, deterministic and texture-free within its frame`, () => {
  const piece = createProceduralArt({ artStyle, w: .74, h: .56, y: 1.8288 }, ctx), again = createProceduralArt({ artStyle, w: .74, h: .56, y: 1.8288 }, ctx);
  assert.equal(piece.children.length, 1);
  const mesh = piece.children[0], g = mesh.geometry;
  assert.equal(mesh.isMesh, true); assert.equal(g.groups.length, 0, 'one draw call');
  assert.equal(mesh.material.vertexColors, true);
  for (const [key, value] of Object.entries(mesh.material)) if (/map$/i.test(key)) assert.equal(value, null, key);
  assert.equal(classifySurface(mesh.material, mesh, colors).skip, 'texture-free vertex artwork');
  assert(g.attributes.position.count / 3 < 450, 'bounded triangle budget');
  for (const a of Object.values<any>(g.attributes)) assert(Array.from(a.array).every(Number.isFinite));
  const b = g.boundingBox;
  assert(b.min.x >= -.37001 && b.max.x <= .37001 && b.min.y >= -.28001 && b.max.y <= .28001);
  assert(b.min.z >= 0 && b.max.z < .05);
  assert.deepEqual(g.attributes.position.array, again.children[0].geometry.attributes.position.array);
  assert.deepEqual(g.attributes.color.array, again.children[0].geometry.attributes.color.array);
  const signature = JSON.stringify(Array.from(g.attributes.position.array)); assert(!signatures.has(signature), 'composition repeats another style'); signatures.add(signature);
});
