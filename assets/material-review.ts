// Local design review API. Only mounted with ?materialReview=1 on featured homes.
import { surfaceMaterials, surfaceDetailState, updateSurfaceDetail } from './featured-surfaces.js';
import { updateWorldUV } from './textures.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(16).padStart(8,'0');}
const pixels=new WeakMap<any,any>();
function imageData(THREE,t){
 if(!t?.image)return null;if(pixels.has(t))return pixels.get(t);
 const im=t.image;let out;
 if(im.data){const channels=t.format===THREE.RGFormat?2:t.format===THREE.RedFormat?1:4;out={data:im.data,width:im.width,height:im.height,channels};}
 else{try{const c=document.createElement('canvas'),k=Math.min(1,256/im.width,256/im.height);c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,c.width,c.height);out={...ctx.getImageData(0,0,c.width,c.height),channels:4};}catch{return null;}}
 pixels.set(t,out);return out;
}
function textureKey(THREE,t){if(!t)return'';const im=imageData(THREE,t);let samples='';if(im){const stride=Math.max(im.channels,Math.floor(im.data.length/32/im.channels)*im.channels);for(let i=0;i<im.data.length;i+=stride)samples+=`${im.data[i]},${im.data[i+Math.min(1,im.channels-1)]};`;}return hash((t.name||'')+JSON.stringify(t.userData?.coupledSurface||t.userData?.period||'')+samples);}
function roughMean(THREE,m){const im=imageData(THREE,m.roughnessMap);if(!im)return 1;let sum=0,n=0;const c=Math.min(1,im.channels-1),stride=Math.max(im.channels,Math.floor(im.data.length/256/im.channels)*im.channels);for(let i=c;i<im.data.length;i+=stride){sum+=im.data[i]/255;n++;}return n?sum/n:1;}
function texturePreview(THREE,t,mode,m){
 const im=imageData(THREE,t);if(!im)return null;const c=document.createElement('canvas'),k=Math.min(1,256/im.width,256/im.height);c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const ctx=c.getContext('2d'),o=ctx.createImageData(c.width,c.height),fromS=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4,toS=x=>x<=.0031308?12.92*x:1.055*Math.max(0,x)**(1/2.4)-.055;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const src=(Math.min(im.height-1,Math.floor((c.height-1-y)/k))*im.width+Math.min(im.width-1,Math.floor(x/k)))*im.channels,j=(y*c.width+x)*4;
  let rgb=[im.data[src],im.data[src+Math.min(1,im.channels-1)],im.data[src+Math.min(2,im.channels-1)]];
  if(mode==='roughness'){const v=clamp(rgb[1]/255*(m.roughness??1),0,1)*255;rgb=[v,v,v];}
  else if(mode==='color'&&m.color){rgb=rgb.map((v,i)=>255*toS((t.colorSpace===THREE.SRGBColorSpace?fromS(v/255):v/255)*[m.color.r,m.color.g,m.color.b][i]));}
  else if(mode==='normal'){const detail=surfaceDetailState(m),scale=m.normalMap?m.normalScale?.x??1:detail?.uniforms.uSurfaceDetailParams.value.x??1;const n=[(rgb[0]/255*2-1)*scale,(rgb[1]/255*2-1)*scale,rgb[2]/255*2-1],l=Math.hypot(...n)||1;rgb=n.map(v=>(v/l*.5+.5)*255);}
  o.data.set([...rgb.map(v=>clamp(Math.round(v),0,255)),255],j);
 }
 ctx.putImageData(o,0,0);return c.toDataURL('image/png');
}
function normalSource(m){
 if(m.normalMap)return m.userData?.surfaceRecipe?.source==='coupled-height'||m.normalMap.userData?.coupledSurface?'matched':'authored';
 return surfaceDetailState(m)?.set?.normalMap?'fine':'none';
}
function normalReason(m,preset){
 if(normalSource(m)!=='none')return null;
 if(m.transparent||m.transmission>0||m.opacity<.98)return 'Glass / transparency: surface grain is not applicable.';
 if(m.emissive?.getHex()&&m.emissiveIntensity>0)return 'Emitting light: surface grain is not applicable.';
 if(!m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial)return 'Screen / unlit display: surface grain is not applicable.';
 return /water|landscape|vegetation|display|light|glass/.test(preset)?`${preset}: no surface grain applied.`:'No normal layer is applied to this material.';
}
// Counts describe registered material uses, including the source meshes retained
// before batching. Only explicit coverage or real bevel metadata proves a bevel.
function coverage(g){
 const normals:any={total:g.items.length,applied:0,active:0,authored:0,matched:0,fine:0,none:0,additionalDetail:0,reasons:[]};
 const bevels:any={total:g.items.length,added:0,existingBeveled:0,existingRounded:0,sharp:0,unsupported:0,unknown:0,radiusWorldMin:null,radiusWorldMax:null,radiusWorldCount:0,reasons:[]};
 const normalReasons=new Map<string,number>(),bevelReasons=new Map<string,any>();
 for(const {material:m,item:it}of g.uses){
  const source=normalSource(m),detail=surfaceDetailState(m),strength=source==='fine'?detail.uniforms.uSurfaceDetailParams.value.x:m.normalScale?.x??1;
  normals[source]++;
  if(source!=='none'){normals.applied++;if(strength>0||m.normalMap&&detail?.uniforms.uSurfaceDetailParams.value.x>0)normals.active++;}
  else{const reason=normalReason(m,g.preset);normalReasons.set(reason,(normalReasons.get(reason)||0)+1);}
  if(m.normalMap&&detail?.set?.normalMap)normals.additionalDetail++;
  const info=it.geometryCoverage,tag=it.mesh?.userData?.surfaceBevel||it.mesh?.geometry?.userData?.surfaceBevel;
  const status=info?.bevel|| (tag?'existing-beveled':'unknown');
  const field=({added:'added','existing-rounded':'existingRounded','existing-beveled':'existingBeveled',sharp:'sharp',unsupported:'unsupported'})[status]||'unknown';
  bevels[field]++;
  const radius=info?.radiusWorld??tag?.radiusWorld;
  if(['added','existingBeveled','existingRounded'].includes(field)&&Number.isFinite(radius)&&radius>0){
   bevels.radiusWorldMin=Math.min(bevels.radiusWorldMin??radius,radius);bevels.radiusWorldMax=Math.max(bevels.radiusWorldMax??radius,radius);bevels.radiusWorldCount++;
  }
  const reason=info?.reason||(field==='unknown'?'Geometry coverage has not been reported.':field==='sharp'?'No bevel added.':field==='unsupported'?'Geometry is unsupported by the bevel pass.':null);
  if(reason){const key=JSON.stringify([status,reason]);const entry=bevelReasons.get(key)||{status,reason,count:0};entry.count++;bevelReasons.set(key,entry);}
 }
 normals.reasons=[...normalReasons].map(([reason,count])=>({reason,count}));bevels.reasons=[...bevelReasons.values()];
 return{normals,bevels};
}
export function createMaterialReview({THREE,scene,requestDraw,focus,inspectLight}:any){
 const groups=new Map<string,any>();
 let inspectionLighting=false,focusedBounds=null;
 for(const r of surfaceMaterials(scene)){
  const m=r.material;if(!m?.isMaterial)continue;
  const detail=surfaceDetailState(m),wuv=m.userData.worldUV,key=JSON.stringify([r.preset,m.type,m.color?.getHex(),m.roughness,m.metalness,m.opacity,textureKey(THREE,m.map),textureKey(THREE,m.normalMap),wuv]);
  const id=hash(key);m.userData.materialReviewKey=id;
  if(!groups.has(id)){
   const source=normalSource(m),hasDetail=!!detail?.set?.normalMap,mean=roughMean(THREE,m),defaults={normalStrength:m.normalMap?m.normalScale?.x??1:source==='fine'?detail.uniforms.uSurfaceDetailParams.value.x:0,roughness:clamp((m.roughness??1)*mean,0,1),textureScale:1,rotation:0,detailStrength:clamp(detail?.uniforms.uSurfaceDetailParams.value.x??0,0,1)};
   groups.set(id,{id,preset:r.preset,label:`${r.preset} · ${r.items[0]?.asset||m.type} · #${m.color?.getHexString()||'ffffff'}`,normalSource:source,normalReason:normalReason(m,r.preset),mats:new Set(),items:[],uses:[],defaults,controls:{...defaults},mean,basePeriod:wuv?.period?[...wuv.period]:null,baseRotation:wuv?.rotation||0,
    aligned:!!m.userData.corePerforation||!!m.normalMap&&!!m.map||!m.map,alignment:(m.userData.corePerforation?'Powder grain on the case; the vent cutout mask stays fixed':null)||m.userData.surfaceRecipe?.alignment||(m.normalMap&&m.map?'Authored colour and normal share the same UVs':detail?(m.map?'Decorative colour retained over independent fine grain':'Unpatterned colour with fine surface grain'):m.map?'Authored image retained; no added surface grain':'Material appearance retained; no patterned maps'),
    supports:{normalStrength:source!=='none',roughness:typeof m.roughness==='number',textureScale:!!wuv||hasDetail,rotation:!!wuv||hasDetail,detailStrength:!!m.normalMap&&hasDetail}});
  }
  const g=groups.get(id);g.mats.add(m);g.items.push(...r.items);g.uses.push(...r.items.map(item=>({material:m,item})));
 }
 function allMaterials(g){const set=new Set<any>(g.mats);scene.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){const id=m.userData?.materialReviewKey||m.userData?.__glassOrig?.userData?.materialReviewKey;if(id===g.id){m.userData.materialReviewKey=g.id;set.add(m);}}});return set;}
 function item(g){return{id:g.id,label:g.label,preset:g.preset,count:g.items.length,assets:[...new Set(g.items.map(x=>x.asset||x.mesh?.name||'unnamed part'))].slice(0,12),aligned:g.aligned,alignment:g.alignment,normalSource:g.normalSource,normalReason:g.normalReason,coverage:coverage(g),controls:{...g.controls},defaults:{...g.defaults},supports:{...g.supports}};}
 function get(id){const g=groups.get(id);if(!g)throw new RangeError('Unknown material');return g;}
 function update(id,patch){const g=get(id),bounds={normalStrength:[0,2],roughness:[0,1],textureScale:[.25,4],rotation:[-180,180],detailStrength:[0,1]};
  for(const [k,v]of Object.entries(patch)){if(!Object.hasOwn(bounds,k)||typeof v!=='number'||!Number.isFinite(v))throw new RangeError('Invalid material setting');if(g.supports[k]!==false)g.controls[k]=clamp(v,bounds[k][0],bounds[k][1]);}
  // v1 detail-only callers still control fine grain. An explicit primary value
  // wins, and the unused legacy field always stays in its original 0–1 range.
  if(g.normalSource==='fine'){
   if(!Object.hasOwn(patch,'normalStrength')&&Object.hasOwn(patch,'detailStrength'))g.controls.normalStrength=clamp(patch.detailStrength,0,1);
   g.controls.detailStrength=clamp(g.controls.normalStrength,0,1);
  }
  const v=g.controls;for(const m of allMaterials(g)){
   if(g.supports.normalStrength&&m.normalMap&&m.normalScale)m.normalScale.set(v.normalStrength,v.normalStrength);
   if(g.supports.roughness)m.roughness=v.roughness/Math.max(g.mean,.01);
   if(g.basePeriod)updateWorldUV(m,{period:g.basePeriod.map(x=>x*v.textureScale),rotation:g.baseRotation+v.rotation*Math.PI/180});
   updateSurfaceDetail(m,{strength:g.normalSource==='fine'?v.normalStrength:v.detailStrength,scale:v.textureScale,rotation:v.rotation*Math.PI/180});
  }requestDraw();return item(g);
 }
 return{ready:true,supportsInspectionLighting:typeof inspectLight==='function',inventory:()=>[...groups.values()].map(item).sort((a,b)=>a.preset.localeCompare(b.preset)||a.label.localeCompare(b.label)),update,
  setInspectionLighting(enabled){if(typeof enabled!=='boolean')throw new RangeError('Invalid inspection lighting setting');if(typeof inspectLight!=='function')return false;inspectionLighting=enabled;inspectLight(enabled,focusedBounds?.clone());requestDraw();return inspectionLighting;},
  reset(id){return update(id,get(id).defaults);},
  focus(id,options:any={}){const g=get(id),example=g.items.find(x=>!x.bounds?.isEmpty()&&x.mesh?.visible)||g.items[0];if(!example?.bounds)return false;focusedBounds=example.bounds.clone();if(options.detail===true){const detail=surfaceDetailState([...g.mats][0]);focus(focusedBounds.clone(),{detail:true,mesh:example.mesh,normalSource:g.normalSource,grainMetres:detail?.set?.parameters?.grainScale});}else focus(focusedBounds.clone());if(inspectionLighting)inspectLight(true,focusedBounds.clone());return true;},
  previews(id){const g=get(id),m=[...g.mats][0],detail=surfaceDetailState(m);return{color:texturePreview(THREE,m.map,'color',m),normal:texturePreview(THREE,m.normalMap||detail?.set.normalMap,'normal',m),roughness:texturePreview(THREE,m.roughnessMap||detail?.set.roughnessMap,'roughness',m),tint:'#'+(m.color?.getHexString()||'ffffff')};},
 };
}
