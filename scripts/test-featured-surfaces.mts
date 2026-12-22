// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';import {test} from 'node:test';
import * as T from '../assets/vendor/three/three.module.min.js';
import {applyFeaturedSurfaces,attachSurfaceDetail,featuredSurfacesEnabled,updateSurfaceDetail} from '../assets/featured-surfaces.ts';
import {createSurfaceNoiseLibrary} from '../assets/surface-noise.ts';import {worldUV,updateWorldUV} from '../assets/textures.js';import {bakeStatic,restoreStatic} from '../assets/viewer-batch.ts';
function home(material=new T.MeshStandardMaterial({color:0x8b6a42,roughness:.55})){
 const scene=new T.Scene(),root=new T.Group();root.name='Test writing desk';root.userData={generated:true,role:'item',itemType:'writing-desk'};scene.add(root);
 const mesh=new T.Mesh(new T.BoxGeometry(1,.05,.5),material);root.add(mesh);return{scene,root,mesh,material};
}
const renderer=()=>({capabilities:{getMaxAnisotropy:()=>4}});
function upgrade(h:any,id='aurora',search='?surfaceResolution=128'){
 return applyFeaturedSurfaces({THREE:T,scene:h.scene,roots:[h.root],renderer:renderer(),id,colors:{wood:0x8b6a42},search});
}
test('rollout is limited to the five featured IDs and has an explicit baseline switch',()=>{
 for(const id of ['aurora','lakecabin','seraphine','mesamariposa','studio-loft'])assert(featuredSurfacesEnabled(id));
 assert(!featuredSurfacesEnabled('aurora','?surfaces=0'));assert(!featuredSurfacesEnabled('cocoon','?surfaces=1'));
 const h=home(),g=h.mesh.geometry,m=h.material;assert.equal(upgrade(h,'cocoon').enabled,false);assert.equal(h.mesh.geometry,g);assert.equal(h.mesh.material,m);assert.equal(m.userData.surfaceNoise,undefined);
});
test('furniture gets a bounded bevel and matched PBR maps while preserving mean albedo, transforms and material identity',()=>{
 const h=home(),g=h.mesh.geometry,originalColor=h.material.color.clone(),uv=Array.from(g.attributes.uv.array),position=h.mesh.position.toArray();const report=upgrade(h);
 assert.equal(report.beveledMeshes,1);assert.equal(report.bevelTrianglesAdded,96);assert.equal(report.maxBevelBoundsDelta,0);assert.equal(report.normalMappedMeshes,1);
 assert.equal(h.mesh.material,h.material);for(const channel of ['r','g','b'])assert(Math.abs(h.material.color[channel]*h.material.userData.surfaceRecipe.albedoMeanLinear-originalColor[channel])<1e-6);assert.deepEqual(h.mesh.position.toArray(),position);assert.deepEqual(Array.from(g.attributes.uv.array),uv);
 assert(h.mesh.geometry.attributes.surfaceUv);assert.equal(report.byPreset['wood-grain'],1);assert.equal(report.oneDetailSamplePerFragment,true);
});
test('layering and cloning preserve authored PBR normal maps and world UV shader behavior',()=>{
 const lib=createSurfaceNoiseLibrary({THREE:T,resolution:128}),set=lib.get('brick',{microOnly:true});const material=new T.MeshStandardMaterial({normalMap:set.normalMap,roughness:.8});
 worldUV(T,material,{period:[.92,.6]});const macro=material.normalMap;attachSurfaceDetail(T,material,set);
 for(const m of [material,material.clone()]){assert.equal(m.normalMap,macro);assert(m.userData.worldUV);const shader:any={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};m.onBeforeCompile(shader,null);
  assert(shader.vertexShader.includes('uWuvPeriod'));assert(shader.vertexShader.includes('vSurfaceDetailUv'));assert(shader.fragmentShader.includes('surfaceTangentFrame'));assert(shader.fragmentShader.includes('surfaceDetail.a*uSurfaceDetailParams.y'));assert.equal(shader.uniforms.uSurfaceDetail.value,set.normalMap);
 }
 lib.dispose();
});
test('identical materials still batch after enrichment, and source UV attributes survive batching',()=>{
 const h=home();for(let i=1;i<4;i++){const m=new T.Mesh(h.mesh.geometry,h.material.clone());m.position.x=i*.2;h.root.add(m);}upgrade(h);
 const result=bakeStatic(T,h.scene);try{assert.equal(result.before,4);assert.equal(result.after,1);let found=false;h.scene.traverse(o=>{if(o.userData.batched)found=!!o.geometry.attributes.surfaceUv;});assert(found);}finally{restoreStatic();}
});
test('transparent and emissive surfaces keep their existing purpose, and missing normals are generated only where needed',()=>{
 const h=home(new T.MeshPhysicalMaterial({transparent:true,opacity:.5,transmission:.8})),g=h.mesh.geometry;const r=upgrade(h);assert.equal(r.normalMappedMeshes,0);assert.notEqual(h.mesh.geometry,g);assert.equal(h.mesh.geometry.userData.surfaceBevel.shape,'box');assert.equal(h.material.userData.surfaceNoise,undefined);assert.equal(h.material.transmission,.8);
 const k=home();k.mesh.geometry.deleteAttribute('normal');const q=upgrade(k);assert.equal(q.vertexNormalsAdded,1);assert(k.mesh.geometry.attributes.normal.array.every(Number.isFinite));
});
test('presets share a shader program while retaining different tiling uniforms',()=>{
 const lib=createSurfaceNoiseLibrary({THREE:T,resolution:128}),a=new T.MeshStandardMaterial(),b=new T.MeshStandardMaterial();attachSurfaceDetail(T,a,lib.get('plastic'));attachSurfaceDetail(T,b,lib.get('wood-grain'));
 assert.equal(a.customProgramCacheKey(),b.customProgramCacheKey());assert.notDeepEqual(a.userData.surfaceNoise.period,b.userData.surfaceNoise.period);
 const shader:any={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};a.onBeforeCompile(shader,null);assert(shader.vertexShader.includes('*uSurfaceDetailTransform.zw'));assert(shader.fragmentShader.includes('surfaceFade'));
 assert(updateSurfaceDetail(a,{scale:2,rotation:Math.PI/2}));assert(Math.abs(shader.uniforms.uSurfaceDetailTransform.value.x)<1e-9);assert.equal(shader.uniforms.uSurfaceDetailTransform.value.y,1);assert.equal(shader.uniforms.uSurfaceDetailTransform.value.z,1/(a.userData.surfaceNoise.period[0]*2));lib.dispose();
});
test('neighbourhood background keeps its original materials and geometry',()=>{
 const h=home();h.root.userData.world=true;const geometry=h.mesh.geometry;const r=upgrade(h);assert.equal(r.normalMappedMeshes,0);assert.equal(r.backgroundMeshesUnchanged,1);assert.equal(h.mesh.geometry,geometry);assert.equal(h.material.userData.surfaceNoise,undefined);
});
test('authored patterned colour and normal pairs stay aligned without an unrelated detail pattern',()=>{
 const texture=new T.DataTexture(new Uint8Array([220,190,160,255]),1,1),normal=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1),h=home(new T.MeshStandardMaterial({map:texture,normalMap:normal}));h.material.userData.surface='oak';worldUV(T,h.material,{period:[1.2,2.4]});const r=upgrade(h);
 assert.equal(h.material.map,texture);assert.equal(h.material.normalMap,normal);assert.equal(h.material.userData.surfaceNoise,undefined);assert.equal(r.alignedAuthoredMaterials,1);assert.equal(h.material.userData.surfaceRecipe.source,'authored-pbr');
});
test('coupled relief and roughness reuse one texel after cloning and share the colour mapping controls',()=>{
 const h=home();upgrade(h);
 for(const mat of [h.material,h.material.clone()]){
  const shader:any={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};mat.onBeforeCompile(shader,null);
  assert.equal(mat.userData.worldUV.packedNormalRoughness,true);
  assert.equal(shader.fragmentShader.split('texture2D( normalMap, vNormalMapUv )').length-1,1);
  assert(shader.fragmentShader.includes('roughness * coupledSurfaceTexel.a'));
  assert(shader.fragmentShader.includes('vec3 mapN = coupledSurfaceTexel.xyz'));
  assert(updateWorldUV(mat,{period:[.6,1.8],rotation:Math.PI/2}));
  assert.deepEqual(shader.uniforms.uWuvPeriod.value.toArray(),[.6,1.8]);
  assert(Math.abs(shader.uniforms.uWuvRot.value.y-1)<1e-9);
  for(const kind of ['vMapUv','vNormalMapUv','vRoughnessMapUv'])assert(shader.vertexShader.includes(kind+' = wuv'));
 }
});
test('explicit leather upholstery never receives wood grain from a brown furniture colour',()=>{
 const h=home();h.mesh.userData.surfaceRole='leather';const color=h.material.color.getHex();const r=upgrade(h);
 assert.equal(r.byPreset.leather,1);assert.equal(r.byPreset['wood-grain'],undefined);
 assert.equal(h.material.color.getHex(),color);assert.equal(h.material.map,null);assert.match(h.material.userData.surfaceNoise.kind,/\.leather\.normal$/);
});
test('authored site vegetation keeps its natural normals and instancing instead of receiving furniture grain',()=>{
 const h=home();h.root.userData={generated:true,role:'site',siteType:'grove'};h.mesh.name='Crown core';const geometry=h.mesh.geometry;
 const r=upgrade(h);assert.equal(r.materials,0);assert.equal(h.mesh.geometry,geometry);assert.equal(h.material.userData.surfaceNoise,undefined);assert(r.skipped['authored landscape vegetation']>0);
});
test('legacy hero desks and outdoor seating retain furniture coverage while garden-bed edging stays landscape',()=>{
 for(const [name,data,expected]of [
  ['Hero Desk',{role:'hero'},1],
  ['Outdoor Bench',{role:'site',siteType:'bench'},1],
  ['Garden Chair Patio Set',{role:'site'},1],
  ['Bed edging',{role:'site',siteType:'bed'},0],
  ['Raised Vegetable Garden Beds',{role:'site'},0],
  ['Pendant (dome) Pendants · Kitchen',{role:'hero'},0],
 ] as any[]){const h=home();h.root.name=name;h.root.userData=data;const r=upgrade(h);assert.equal(r.beveledMeshes,expected,name);assert.equal(r.furnitureFinish.eligibleMeshes,expected,name);}
 const cloth=home();cloth.mesh.geometry=new T.ConeGeometry(1.1,.36,8);cloth.mesh.userData.surfaceRole='cloth-sheet';const source=cloth.mesh.geometry;const r=upgrade(cloth);assert.equal(cloth.mesh.geometry.userData.surfaceBevel,undefined);assert.equal(source.attributes.position.count,cloth.mesh.geometry.attributes.position.count);assert.equal(r.byPreset['fabric-rough'],1);assert.equal(r.furnitureFinish.eligibleMeshes,0);assert.equal(r.furnitureFinish.exclusions['flexible fabric cover'],1);
});
