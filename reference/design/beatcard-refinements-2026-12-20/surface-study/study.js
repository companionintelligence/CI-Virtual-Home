import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {attachCoreFinish,DEFAULT_FINISH,finishParameters} from './core-microfinish.js';

const html=document.documentElement,stage=document.querySelector('#stage'),status=document.querySelector('#status'),query=new URLSearchParams(location.search);
const state={subject:query.get('subject')||'core',version:query.get('version')||'after',finish:query.get('finish')||'chalk',view:query.get('view')||'hero'};
let parameters={...DEFAULT_FINISH},model=null,current=null,scheduled=0,selection=0;
const cache=new Map(),loader=new GLTFLoader();
const scene=new THREE.Scene();scene.background=new THREE.Color(getComputedStyle(html).getPropertyValue('--background').trim());
const camera=new THREE.PerspectiveCamera(34,1,.001,100);camera.position.set(-.4,.3,-.6);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=true;
renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','Surface study: drag to orbit');stage.prepend(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=false;controls.minPolarAngle=.03;controls.maxPolarAngle=Math.PI/2-.03;controls.addEventListener('change',requestRender);
const environment=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),envTarget=pmrem.fromScene(environment,.06);scene.environment=envTarget.texture;scene.environmentIntensity=.65;environment.dispose();pmrem.dispose();
scene.add(new THREE.HemisphereLight(new THREE.Color(1,1,1),new THREE.Color(.65,.65,.65),.45));
const key=new THREE.DirectionalLight(new THREE.Color(1,1,1),2.6),fill=new THREE.DirectionalLight(new THREE.Color(1,1,1),.8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00008;scene.add(key,key.target,fill,fill.target);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const api=window.__surfaceStudy={ready:false,scene,camera,renderer,model:null,select,configure,setView,getMetrics};

function requestRender(){if(scheduled)return;scheduled=requestAnimationFrame(()=>{scheduled=0;renderer.render(scene,camera);});}
async function settled(){for(let i=0;i<2;i++)await new Promise(r=>requestAnimationFrame(r));renderer.render(scene,camera);api.ready=true;html.dataset.ready='yes';status.hidden=true;return getMetrics();}
function markBusy(){api.ready=false;delete html.dataset.ready;delete html.dataset.error;status.hidden=false;status.textContent='Loading the study…';}
function fail(error){api.ready=false;html.dataset.error=error.message||String(error);status.hidden=false;status.textContent=html.dataset.error;console.error(error);}
function corners(box){const a=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])a.push(new THREE.Vector3(x,y,z));return a;}
function fit(box,target,direction){const right=new THREE.Vector3().crossVectors(camera.up,direction).normalize(),up=new THREE.Vector3().crossVectors(direction,right).normalize(),v=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),h=v*camera.aspect;let d=.01;for(const p of corners(box)){p.sub(target);const z=p.dot(direction);d=Math.max(d,z+1.2*Math.abs(p.dot(right))/h,z+1.2*Math.abs(p.dot(up))/v);}return d;}
function prepare(root,subject){root.traverse(o=>{if(!o.isMesh)return;const interior=o.userData.coreSurface==='interior';o.castShadow=subject==='core'?!interior&&o.userData.coreShadowCast!==false:true;o.receiveShadow=!interior;if(o.material.alphaTest>0){o.material.alphaToCoverage=true;o.material.transparent=false;o.material.depthWrite=true;}});return root;}
async function asset(subject,finish){
 const id=subject==='core'?`core-${finish}`:subject;if(cache.has(id))return cache.get(id);
 const task=(async()=>{
  if(subject==='core'){
   const gltf=await loader.loadAsync(`../models/core-${finish}-prone.glb`),before=prepare(gltf.scene,subject);
   return{before,after:null,controller:null,bounds:new THREE.Box3().setFromObject(before,true),initialGenerationMs:0};
  }
  const [b,a]=await Promise.all([loader.loadAsync(`./models/${subject}-before.glb`),loader.loadAsync(`./models/${subject}-after.glb`)]);
  return{before:prepare(b.scene,subject),after:prepare(a.scene,subject),bounds:new THREE.Box3().setFromObject(b.scene,true)};
 })();cache.set(id,task);try{return await task;}catch(e){cache.delete(id);throw e;}
}
function sync(){
 for(const attr of ['subject','version','view','finish'])for(const el of document.querySelectorAll(`[data-${attr}]`))el.setAttribute('aria-pressed',String(el.dataset[attr]===state[attr]));
 document.querySelector('#finishes').hidden=state.subject!=='core';document.querySelector('#settings').hidden=state.subject!=='core';
 const url=new URL(location.href);for(const [k,v]of Object.entries(state))url.searchParams.set(k,v);history.replaceState(null,'',url);
}
function light(){const box=current.bounds,size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),span=size.length();
 key.position.copy(center).add(new THREE.Vector3(-span*2,span*3,-span*1.5));key.target.position.copy(center);fill.position.copy(center).add(new THREE.Vector3(span*2,span,span));fill.target.position.copy(center);
 const d=span*1.5;Object.assign(key.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:.001,far:span*10});key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=span*.0004;
 floor.position.set(center.x,box.min.y-.0001,center.z);floor.scale.setScalar(span*10);camera.far=Math.max(10,span*100);camera.updateProjectionMatrix();}
function frame(){
 if(!current)return;let box=current.bounds.clone(),target=box.getCenter(new THREE.Vector3());
 let direction=new THREE.Vector3(-1.25,.95,state.subject==='chair'?1.75:-1.75).normalize();
 if(state.view==='detail'){
  if(state.subject==='core'){
   const named=[];model.traverse(o=>{if(/power.*bezel/i.test(o.name))named.push(o)});
   const pos=named[0]?.getWorldPosition(new THREE.Vector3());target=pos?pos.add(new THREE.Vector3(.047,-.02,0)):target;
   box=new THREE.Box3().setFromCenterAndSize(target,new THREE.Vector3(.075,.05,.035));direction=new THREE.Vector3(-.4,.28,-1).normalize();
  }else if(state.subject==='table'){
   target.set(box.min.x+.018,box.max.y-.012,box.min.z+.018);box.setFromCenterAndSize(target,new THREE.Vector3(.22,.14,.20));direction.set(-1,.7,-1.8).normalize();
  }else{
   let seat=null;model.traverse(o=>{if(o.isMesh&&/seat/i.test(o.name))seat=o;});
   const sb=seat?new THREE.Box3().setFromObject(seat,true):current.bounds;
   target.set(sb.min.x+.012,seat?sb.max.y-.005:.46,sb.max.z-.012);box.setFromCenterAndSize(target,new THREE.Vector3(.18,.13,.16));direction.set(-1,.7,1.8).normalize();
  }
 }
 const d=fit(box,target,direction);controls.target.copy(target);camera.position.copy(target).addScaledVector(direction,d);camera.lookAt(target);controls.minDistance=.012;controls.maxDistance=Math.max(d*8,current.bounds.getSize(new THREE.Vector3()).length()*8);controls.update();
}
function resize(){const r=stage.getBoundingClientRect();if(r.width<1||r.height<1)return;const dpr=Number(query.get('dpr'))||Math.min(window.devicePixelRatio||1,2);renderer.setPixelRatio(dpr);renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();frame();requestRender();}
async function select(patch={}){
 const n={...state,...patch};if(!['core','table','chair'].includes(n.subject)||!['before','after'].includes(n.version)||!['chalk','charcoal'].includes(n.finish)||!['hero','detail'].includes(n.view))throw new RangeError('Invalid study selection.');
 const rev=++selection;markBusy();Object.assign(state,n);sync();
 const next=await asset(state.subject,state.finish);if(rev!==selection)return;
 if(state.subject==='core'&&state.version==='after'&&!next.after){next.after=next.before.clone(true);next.controller=attachCoreFinish(THREE,next.after,parameters,renderer.capabilities.getMaxAnisotropy());next.initialGenerationMs=next.controller.metrics().generationMs;}
 if(model)scene.remove(model);current=next;model=next[state.version];scene.add(model);api.model=model;
 if(next.controller&&state.version==='after')next.controller.configure(parameters);
 light();resize();frame();return settled();
}
async function setView(view){return select({view});}
async function configure(patch={}){
 parameters=finishParameters({...parameters,...patch});for(const input of document.querySelectorAll('.fields input'))input.value=parameters[input.name];
 if(current?.controller)current.controller.configure(parameters);requestRender();return settled();
}
function textureBytes(t){if(!t.image?.width||!t.image?.height)return 0;let w=t.image.width,h=t.image.height,total=0;while(w>=1&&h>=1){total+=w*h*4;if(!t.generateMipmaps||w===1&&h===1)break;w=Math.max(1,Math.floor(w/2));h=Math.max(1,Math.floor(h/2));}return total;}
function getMetrics(){
 const materials=new Set(),textures=new Set(),geometries=new Set();let triangles=0,meshCount=0,geometryBytes=0,interiorCasters=0,maskedPanels=0,coatedShells=0;
 model?.traverse(o=>{if(!o.isMesh||!o.visible)return;meshCount++;const g=o.geometry;triangles+=(g.index?g.index.count:g.attributes.position.count)/3;
  if(!geometries.has(g)){geometries.add(g);if(g.index)geometryBytes+=g.index.array.byteLength;for(const a of Object.values(g.attributes))geometryBytes+=a.array.byteLength;}
  for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}
  if(o.userData.coreSurface==='interior'&&o.castShadow)interiorCasters++;
  if(o.userData.coreSurface==='shell'&&o.material.alphaTest>.0)maskedPanels++;
  if(o.userData.coreSurface==='shell'&&o.material.normalMap&&o.material.roughnessMap)coatedShells++;
 });
 const buffer=renderer.getDrawingBufferSize(new THREE.Vector2());
 return{...state,meshCount,materialCount:materials.size,triangles,textureCount:textures.size,textureBytes:[...textures].reduce((n,t)=>n+textureBytes(t),0),geometryBytes,interiorCasters,maskedPanels,coatedShells,textureGenerationMs:current?.initialGenerationMs||0,coating:state.version==='after'?current?.controller?.metrics()||null:null,drawCalls:renderer.info.render.calls,renderTriangles:renderer.info.render.triangles,pixelRatio:renderer.getPixelRatio(),bufferWidth:buffer.x,bufferHeight:buffer.y};
}
for(const attr of ['subject','version','view','finish'])for(const el of document.querySelectorAll(`[data-${attr}]`))el.addEventListener('click',()=>select({[attr]:el.dataset[attr]}).catch(fail));
for(const input of document.querySelectorAll('.fields input'))input.addEventListener('change',()=>configure({[input.name]:Number(input.value)}).catch(fail));
document.querySelector('#measure').addEventListener('click',async()=>{
 const output=document.querySelector('#measure-result');output.textContent='Measuring this browser at a fixed resolution…';
 try{const old={...state},rows=[];for(const version of ['before','after','after','before']){await select({version,view:'hero'});const times=[],gl=renderer.getContext();for(let i=0;i<35;i++){await new Promise(r=>requestAnimationFrame(r));const start=performance.now();renderer.render(scene,camera);gl.finish();if(i>=10)times.push(performance.now()-start);}times.sort((a,b)=>a-b);rows.push({version,median:times[Math.floor(times.length/2)]});}await select(old);const summary={};for(const version of ['before','after']){const a=rows.filter(r=>r.version===version).map(r=>r.median);summary[version]=Math.round((a[0]+a[1])/2*100)/100;}output.textContent=`Render + GPU fence, ms (browser wall-time proxy):\nBefore: ${summary.before}\nAfter: ${summary.after}\nMeasured on this device; includes the fence, not displayed FPS.`;}catch(e){output.textContent=e.message;}
});
new ResizeObserver(resize).observe(stage);window.addEventListener('resize',resize);
window.addEventListener('pagehide',()=>{controls.dispose();envTarget.dispose();renderer.dispose();});
await document.fonts.ready;try{resize();await select(state);}catch(e){fail(e);}
