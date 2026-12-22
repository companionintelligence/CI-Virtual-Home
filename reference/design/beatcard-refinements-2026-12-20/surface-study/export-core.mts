// Export the default coating as portable glTF and verify it survives loading.
// The parametric source remains core-microfinish.js; baseline assets stay intact.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {ROOT,serve,loadPlaywright,LAUNCH_ARGS} from '../../../../scripts/portal-lib.mts';
const packet=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20'),dir=path.join(packet,'surface-study');
const server=await serve(packet),pw=await loadPlaywright(),browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});const variants=[],errors=[];
try{
 const page=await browser.newPage({viewport:{width:1000,height:760}});page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(server.url('surface-study/live.html?version=before'));await page.waitForFunction(()=>document.documentElement.dataset.ready==='yes'||document.documentElement.dataset.error,null,{timeout:60000});
 for(const finish of ['chalk','charcoal']){
  const result=await page.evaluate(async finish=>{
   const THREE=await import('three'),{GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');
   const {finishPixels,DEFAULT_FINISH}=await import('./core-microfinish.js'),a=window.__surfaceStudy;
   const snapshot=root=>{const meshes=[];root.traverse(o=>{if(!o.isMesh)return;meshes.push({name:o.name,surface:o.userData.coreSurface,g:o.geometry,m:o.material,positions:Array.from(o.geometry.attributes.position.array),uv:Array.from(o.geometry.attributes.uv?.array||[]),matrix:o.matrix.toArray(),cast:o.castShadow,receive:o.receiveShadow});});return{meshes,bounds:new THREE.Box3().setFromObject(root,true).toArray?.()||[...new THREE.Box3().setFromObject(root,true).min.toArray(),...new THREE.Box3().setFromObject(root,true).max.toArray()]};};
   await a.select({subject:'core',version:'before',finish,view:'hero'});const before=snapshot(a.model),beforeMetrics=a.getMetrics();
   await a.select({version:'after'});const after=snapshot(a.model),afterMetrics=a.getMetrics();
   const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);let uv0Unchanged=true,positionsUnchanged=true,transformsUnchanged=true,shadowFlagsUnchanged=true,maskUnchanged=true,paintOnly=true;
   after.meshes.forEach((o,i)=>{const b=before.meshes[i];uv0Unchanged&&=same(o.uv,b.uv);positionsUnchanged&&=same(o.positions,b.positions);transformsUnchanged&&=same(o.matrix,b.matrix);shadowFlagsUnchanged&&=o.cast===b.cast&&o.receive===b.receive;
    if(o.surface==='shell'){maskUnchanged&&=o.m.map===b.m.map&&o.m.alphaTest===b.m.alphaTest&&o.m.depthWrite===b.m.depthWrite&&o.m.transparent===b.m.transparent;paintOnly&&=!!o.g.attributes.uv1&&o.m.normalMap.channel===1&&o.m.roughnessMap.channel===1&&o.m.normalMap.colorSpace===THREE.NoColorSpace;}else paintOnly&&=o.m===b.m&&o.g===b.g;
   });
   const original=a.model,base=afterMetrics.coating.baseRoughness,first=finishPixels(DEFAULT_FINISH,base),again=finishPixels(DEFAULT_FINISH,base),changed=finishPixels({...DEFAULT_FINISH,seed:1730},base),flat=finishPixels({...DEFAULT_FINISH,heightMicrons:0,roughnessVariation:0},base);
   const deterministic=same(first.normal,again.normal)&&same(first.roughness,again.roughness),seedChanges=first.normal.some((v,i)=>v!==changed.normal[i]);
   const flatNormal=Array.from(flat.normal).every((v,i)=>v===[128,128,255,255][i%4]),flatRoughness=Array.from(flat.roughness).every((v,i)=>v===[255,Math.round(base*255),255,255][i%4]);
   await a.configure({normalStrength:.5});const uniformOnly=[];a.model.traverse(o=>{if(o.userData.coreSurface==='shell'&&o.isMesh)uniformOnly.push(o.material.normalScale.x===.5&&o.material.normalMap.image.data===first.normal);});await a.configure(DEFAULT_FINISH);
   // r169's metal/rough combiner requires a canvas image, and emits channel
   // instead of glTF texCoord. Adapt only the export clone, leaving live maps intact.
   const exportRoot=original.clone(true),exportMaterials=new Map(),exportTextures=new Map();
   function exportTexture(t){if(exportTextures.has(t))return exportTextures.get(t);const canvas=document.createElement('canvas');canvas.width=t.image.width;canvas.height=t.image.height;canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(t.image.data),canvas.width,canvas.height),0,0);const q=new THREE.CanvasTexture(canvas);for(const k of ['channel','colorSpace','flipY','wrapS','wrapT','minFilter','magFilter','generateMipmaps','anisotropy'])q[k]=t[k];q.repeat.copy(t.repeat);q.offset.copy(t.offset);q.name=t.name;q.needsUpdate=true;exportTextures.set(t,q);return q;}
   exportRoot.traverse(o=>{if(!o.isMesh||o.userData.coreSurface!=='shell')return;const m=o.material;if(!exportMaterials.has(m)){const q=m.clone();q.normalMap=exportTexture(m.normalMap);q.roughnessMap=exportTexture(m.roughnessMap);exportMaterials.set(m,q);}o.material=exportMaterials.get(m);});
   const exporter=new GLTFExporter();exporter.register(()=>({writeMaterial(material,def){const tex=def.pbrMetallicRoughness?.metallicRoughnessTexture;if(tex){tex.texCoord=material.roughnessMap?.channel??material.metalnessMap?.channel??0;delete tex.channel;}}}));
   const buffer=await exporter.parseAsync(exportRoot,{binary:true,onlyVisible:true});for(const m of exportMaterials.values())m.dispose();for(const t of exportTextures.values())t.dispose();const bytes=new Uint8Array(buffer);let b64='';for(let i=0;i<bytes.length;i+=32768)b64+=String.fromCharCode(...bytes.subarray(i,i+32768));
   return{b64:btoa(b64),audit:{finish,before:beforeMetrics,after:afterMetrics,boundsUnchanged:same(before.bounds,after.bounds),positionsUnchanged,uv0Unchanged,transformsUnchanged,shadowFlagsUnchanged,maskUnchanged,paintOnly,deterministic,seedChanges,flatNormal,flatRoughness,normalStrengthUniformOnly:uniformOnly.every(Boolean)}};
  },finish);
  const filename=`core-${finish}-after.glb`;fs.writeFileSync(path.join(dir,'models',filename),Buffer.from(result.b64,'base64'));
  const reload=await page.evaluate(async filename=>{
   const THREE=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');const gltf=await new GLTFLoader().loadAsync(`./models/${filename}`);const box=new THREE.Box3().setFromObject(gltf.scene,true);let meshes=0,shells=0,interiors=0,masks=0,coated=0;const textures=new Set();
   gltf.scene.traverse(o=>{if(!o.isMesh)return;meshes++;if(o.userData.coreSurface==='interior')interiors++;if(o.userData.coreSurface==='shell'){shells++;const m=o.material;if(m.alphaTest>.0&&!m.transparent&&m.depthWrite)masks++;if(m.normalMap&&m.roughnessMap&&m.normalMap.channel===1&&m.roughnessMap.channel===1&&o.geometry.attributes.uv1)coated++;for(const t of [m.normalMap,m.roughnessMap])if(t)textures.add(t);}});
   return{meshes,shells,interiors,masks,coated,maps:[...textures].map(t=>({channel:t.channel,width:t.image.width,height:t.image.height,repeat:t.repeat.toArray(),colorSpace:t.colorSpace,wrapS:t.wrapS,wrapT:t.wrapT})),bounds:[...box.min.toArray(),...box.max.toArray()]};
  },filename);
  const checks=['boundsUnchanged','positionsUnchanged','uv0Unchanged','transformsUnchanged','shadowFlagsUnchanged','maskUnchanged','paintOnly','deterministic','seedChanges','flatNormal','flatRoughness','normalStrengthUniformOnly'];for(const k of checks)assert.equal(result.audit[k],true,`${finish}: ${k}`);
  assert.equal(reload.coated,6);assert.equal(reload.masks,3);assert.equal(reload.interiors,48);assert.equal(result.audit.after.triangles,result.audit.before.triangles);assert.equal(result.audit.after.materialCount,result.audit.before.materialCount);
  variants.push({...result.audit,filename,bytes:fs.statSync(path.join(dir,'models',filename)).size,reload});console.log(`${finish}: coating/geometry/mask/shadow checks and GLB reload passed; ${variants.at(-1).bytes} bytes`);
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'core-audit.json'),JSON.stringify({status:'passed',scope:'Isolated Core coating pilot; no production rollout',variants,errors},null,2)+'\n');
}finally{await browser.close();await server.close();}
