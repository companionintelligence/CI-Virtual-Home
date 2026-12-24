// Isolated source evaluation against an existing runtime, never a website build.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {loadPlaywright,LAUNCH_ARGS,stubGoogleFonts,ROOT,parseArgs} from './portal-lib.mts';
const args=parseArgs(process.argv.slice(2)),base=String(args.origin||'http://127.0.0.1:8942');
const out=path.resolve(args.out||'/tmp/ci-home-models-fix-20261222/scenes');
assert(out.startsWith('/tmp/ci-home-models-'));
assert.equal(process.env.PORTAL_GL,'default');
fs.mkdirSync(out,{recursive:true});
const homes=String(args.homes||'lakecabin,mesamariposa').split(',');
const authored=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/models/home-sculta/manifest.json'),'utf8'));
const families:any=Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT,'content/story/casting.json'),'utf8')).families.map((f:any)=>[f.house,f.slug]));
const profiles=[{id:'desktop',width:1440,height:900,dpr:1,cpu:1},{id:'mobile',width:390,height:844,dpr:2,cpu:4}].filter(p=>!args.profiles||String(args.profiles).split(',').includes(p.id));
const report:any={status:'running',generatedAt:new Date().toISOString(),method:'Existing frozen runtime plus explicitly allowlisted source modules evaluated in memory. Actual viewer postprocessing; matched native/review states. Mobile is touch/DPR2/4× CPU emulation on the host GPU, not a physical phone.',homes:[],captures:[],failures:[],diagnostics:[]};
const save=()=>fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify(report,null,2)+'\n');
const summary=(x:number[])=>{const a=x.filter(Number.isFinite).sort((x,y)=>x-y);return {samples:a.length,median:a[Math.ceil(a.length*.5)-1]??null,p95:a[Math.ceil(a.length*.95)-1]??null};};
save();
const pw=await loadPlaywright(),browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
async function open(home:string,profile:any,version:string){
 const context=await browser.newContext({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:profile.dpr,isMobile:profile.id==='mobile',hasTouch:profile.id==='mobile',reducedMotion:'no-preference'});
 const page=await context.newPage();page.setDefaultTimeout(60000);
 page.on('pageerror',(e:any)=>report.diagnostics.push({home,profile:profile.id,version,kind:'pageerror',message:e.message}));
 page.on('console',(m:any)=>{if(m.type()==='error')report.diagnostics.push({home,profile:profile.id,version,kind:'console',message:m.text()});});
 page.on('response',(r:any)=>{if(r.status()>=400)report.diagnostics.push({home,profile:profile.id,version,kind:'http',url:r.url(),status:r.status()});});
 await stubGoogleFonts(page,base);
 const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:profile.cpu});
 const q=new URLSearchParams({mode:'view',house:home,family:families[home],play:'0',entry:'gallery',surfaceAudit:'1',surfaces:'1',homeModels:version==='native'?'native':'review',tod:'day'});
 await page.goto(base+'/room-creator?'+q,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>['ready','failed','no-webgl'].includes(document.documentElement.dataset.viewer||''),null,{timeout:120000});
 await page.waitForFunction(()=>!!(window as any).__houseViewer?.surfaceAudit&&!!(window as any).__houseStory&&document.documentElement.dataset.viewer==='ready',null,{timeout:120000});
 await page.evaluate(async()=>{await document.fonts.ready;(window as any).__houseViewer.surfaceAudit.freeze(true);});
 await page.waitForFunction(()=>document.querySelector('.vh[data-state="ready"]')&&!document.querySelector('.vh[data-presenting]'),null,{timeout:120000});
 await page.evaluate(async()=>{const w=window as any,a=w.__houseViewer.surfaceAudit;a.freeze(false);w.__houseStory.start('silent');await w.__houseStory.measure(0);a.freeze(true);});
 return {page,context,version};
}
async function snapshot(page:any,view:any,profile:any){
 return await page.evaluate(async({view,dpr}:any)=>{
  const w=window as any,api=w.__houseViewer.surfaceAudit;api.freeze(true);api.setPixelRatio(dpr);
  let t=view.t??.45;
  if(view.beat){const b=w.__houseStory.rs.beats.find((b:any)=>b.id===view.beat);if(!b)throw new Error('Missing beat '+view.beat);t=b.rest/w.__houseStory.rs.duration;}
  api.setView({shot:view.shot||'core-orbit',t});
  for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r));
  api.render();const {scene,house}=w.__houseDebug(),core=scene.getObjectByName('Companion Core (Hero)');
  const roots:any[]=[];scene.traverse((o:any)=>{if(o.userData?.homeSculta)roots.push({name:o.name,type:o.userData.itemType,room:o.userData.room,pose:o.matrixWorld.toArray(),model:o.userData.homeSculta});});
  const c=core?.userData.core,p=core?.userData.corePower;
  return {metrics:api.metrics(),models:roots,story:{slug:w.__houseStory.rs.slug,duration:w.__houseStory.rs.duration,beats:w.__houseStory.rs.beats.map((b:any)=>({id:b.id,rest:b.rest,frame:b.frame,focus:b.focus})),track:w.__houseStory.rs.track},
   core:c?{dimensions:[c.W,c.H,c.D],box:[...c.box().min.toArray(),...c.box().max.toArray()],anchors:Object.fromEntries(Object.entries(c.anchors()).map(([k,v]:any)=>[k,v.toArray()])),api:Object.keys(c).sort(),power:p?{faceZ:p.faceZ,recess:p.recessMetres,travel:p.travelMetres}:null}:null};
 },{view,dpr:profile.dpr});
}
async function measure(page:any){
 return await page.evaluate(async()=>{
  const w=window as any,api=w.__houseViewer.surfaceAudit,gl=w.__houseDebug().renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const next=()=>new Promise(r=>requestAnimationFrame(r)),cpu:number[]=[],gpu:number[]=[],queries:any[]=[],wall:number[]=[];let disjoint=false;
  for(let i=0;i<16;i++){await next();api.render();}gl.finish();
  try{
   for(let i=0;i<24;i++){await next();const q=ext?gl.createQuery():null;if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q);const t=performance.now();api.render();cpu.push(performance.now()-t);if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);queries.push(q);}gl.finish();wall.push(performance.now()-t);if(ext&&gl.getParameter(ext.GPU_DISJOINT_EXT))disjoint=true;}
   const until=performance.now()+5000;while(queries.some(q=>!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))&&performance.now()<until)await next();
   if(ext&&gl.getParameter(ext.GPU_DISJOINT_EXT))disjoint=true;
   for(const q of queries)if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);
   return {cpu,gpu:disjoint?[]:gpu,wall,disjoint,missing:queries.length-gpu.length,metrics:api.metrics()};
  }finally{for(const q of queries)gl.deleteQuery(q);}
 });
}
async function inspectInteractions(session:any,profile:any){
 const p=session.page;
 const count=await p.evaluate(()=>(window as any).__houseStory.rs.beats.length),beats=[];
 for(let i=0;i<count;i++){
  const b=await p.evaluate(async(i:number)=>{const w=window as any,a=w.__houseViewer.surfaceAudit;a.freeze(false);const r=await w.__houseStory.measure(i);a.freeze(true);a.render();return {id:w.__houseStory.rs.beats[i].id,...r};},i);
  assert.equal(b.hidden,false,'Story card hidden at '+b.id);assert.equal(b.visible,true,'Story card not visible at '+b.id);beats.push(b);
 }
 await p.evaluate(async()=>{const w=window as any,s=w.__houseStory,a=w.__houseViewer.surfaceAudit,i=s.rs.beats.findIndex((b:any)=>b.id==='ftue-plug-in');a.freeze(false);a.setView({shot:'story',t:s.rs.beats[i].rest/s.rs.duration});a.freeze(false);await s.measure(i);});
 const target=p.locator('#st-core-wake-target');await target.waitFor({state:'visible',timeout:30000});
 const before=await p.evaluate(()=>{const w=window as any,c=w.__houseDebug().scene.getObjectByName('Companion Core (Hero)'),r=c.getObjectByName('power status ring (flush)');return{power:c.userData.core.power,ring:r.material.emissiveIntensity};});
 if(profile.id==='mobile')await target.tap();else await target.click();
 await p.waitForFunction(()=>(window as any).__houseDebug().scene.getObjectByName('Companion Core (Hero)').userData.core.power===1,null,{timeout:30000});
 const after=await p.evaluate(()=>{const w=window as any,c=w.__houseDebug().scene.getObjectByName('Companion Core (Hero)'),r=c.getObjectByName('power status ring (flush)');w.__houseViewer.surfaceAudit.freeze(true);return{power:c.userData.core.power,ring:r.material.emissiveIntensity};});
 assert.equal(before.power,0);assert.equal(after.power,1);assert(after.ring>before.ring);
 const lid=await p.evaluate(()=>{const w=window as any,c=w.__houseDebug().scene.getObjectByName('Companion Core (Hero)'),s=c.userData.core,l=c.getObjectByName('service lid');const position=l.position.toArray();s.setOpen(1);const open=l.position.toArray();s.setOpen(0);return {before:position,open,after:l.position.toArray()};});
 assert.deepEqual(lid.before,lid.after);assert.notDeepEqual(lid.before,lid.open);
 return {beats,coreWake:{before,after,physicalClick:true},lid,pass:true};
}
async function layoutCaptures(session:any,home:string,profile:any){
 const p=session.page,result:any[]=[];
 await p.evaluate(()=>{const a=(window as any).__houseViewer.surfaceAudit;a.freeze(true);a.setView({shot:'core-orbit',t:.45});});
 const items:any[]=await p.evaluate(()=>{const w=window as any,{scene,house}=w.__houseDebug(),T=(window as any).__THREE;const a:any[]=[];scene.traverse((o:any)=>{if(!['wall-art','gallery-wall','framed-print','canvas-art','triptych','wall-hanging'].includes(o.userData?.itemType))return;const b=new T.Box3().setFromObject(o);a.push({id:o.id,type:o.userData.itemType,room:o.userData.room,at:o.position.toArray(),rot:o.rotation.y,bounds:[...b.min.toArray(),...b.max.toArray()]});});return a;});
 const shots:any[]=[...items.map((item,index)=>({name:'art-'+String(index+1).padStart(2,'0'),item})),...(home==='lakecabin'?[{name:'patio',eye:[10.4,2.9,-10.5],target:[6.7,1,-6.5],fov:profile.id==='mobile'?72:58},{name:'patio-front',eye:[6.5,3.2,-11],target:[6.5,1,-6.5],fov:profile.id==='mobile'?76:62},{name:'kitchen-curtains',eye:[-5.05,2,-1],target:[-5.05,2.15,-4.4],fov:profile.id==='mobile'?80:54},{name:'stair-art',eye:[.15,2.15,-.45],target:[2.1,2.25,1.4],fov:profile.id==='mobile'?82:65}]:[])];
 for(const s of shots){
  const state=await p.evaluate(async(s:any)=>{const w=window as any,{camera,scene}=w.__houseDebug(),T=w.__THREE;w.__houseViewer.surfaceAudit.freeze(true);
   let eye=s.eye,target=s.target;
   if(s.item){const b=s.item.bounds,centre=[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2],distance=Math.max(1.15,Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2])*1.9);eye=[centre[0]+Math.sin(s.item.rot)*distance,centre[1]+.05,centre[2]+Math.cos(s.item.rot)*distance];target=centre;}
   w.__houseViewer.surfaceAudit.setCamera({position:eye,target,fov:s.fov||62});
   return {eye,target,fov:camera.fov,item:s.item};
  },s);
  const file=`${profile.id}-${home}-${s.name}-${session.version}.png`;await canvasImage(p,file);
  result.push({home,profile:profile.id,version:session.version,file,...state});
 }
 return result;
}
async function canvasImage(page:any,file:string){const data=await page.evaluate(()=>{const w=window as any;w.__houseViewer.surfaceAudit.render();return w.__houseDebug().renderer.domElement.toDataURL('image/png');});fs.writeFileSync(path.join(out,file),Buffer.from(data.split(',')[1],'base64'));}
try{
 for(const profile of profiles)for(const home of homes){
  const sessions:any={};const row:any={home,profile:profile.id,profiles:profile,snapshots:{},performance:[],gates:[],interactions:null};
  report.homes.push(row);save();console.log(profile.id+'/'+home+': full-home source review');
  try{
   for(const version of ['native','sculta'])sessions[version]=await open(home,profile,version);
   const views=[{id:'core',shot:'core-orbit',t:.45},{id:'story',shot:'story',beat:home==='lakecabin'?'garden-heron':undefined,t:.6}];
   for(const view of views){
    const snap:any={};for(const version of ['native','sculta'])snap[version]=await snapshot(sessions[version].page,view,profile);
    assert.deepEqual(snap.native.metrics.camera,snap.sculta.metrics.camera,'Matched actual-viewer camera');assert.deepEqual(snap.native.story,snap.sculta.story,'Apps, story frames, stop anchors and path unchanged');assert.deepEqual(snap.native.core,snap.sculta.core,'Core geometry, controls and anchors unchanged');
    assert.equal(snap.sculta.metrics.report.homeSculta.errors.length,0,'No failed source replacements');assert.equal(snap.sculta.metrics.report.homeSculta.replaced.length,authored.models.reduce((n:number,m:any)=>n+(m.instances[home]?.length||0),0),'Every authored placement must be replaced in the actual home');
    row.snapshots[view.id]=snap;
    if(!args['capture-only']){
     const trials:any[]=[];for(const version of ['native','sculta','sculta','native']){await sessions[version].page.bringToFront();await snapshot(sessions[version].page,view,profile);trials.push({version,...await measure(sessions[version].page)});}
     const variants=Object.fromEntries(['native','sculta'].map(version=>{const t=trials.filter(t=>t.version===version);return[version,{gpuMs:summary(t.flatMap(t=>t.gpu)),cpuMs:summary(t.flatMap(t=>t.cpu)),wallMs:summary(t.flatMap(t=>t.wall)),metrics:t[0].metrics}];}));
     assert(trials.every(t=>!t.disjoint&&t.missing===0),'Valid GPU timers');row.performance.push({view:view.id,variants,trials});
    }
    for(const version of ['native','sculta']){const file=`${profile.id}-${home}-${view.id}-${version}.png`;await canvasImage(sessions[version].page,file);report.captures.push({home,profile:profile.id,view:view.id,version,file});}
    save();
   }
   if(!args['performance-only']){row.interactions=await inspectInteractions(sessions.sculta,profile);report.captures.push(...await layoutCaptures(sessions.sculta,home,profile));}
   row.gates.push({name:'matchedCamerasStoriesCore',pass:true},{name:'allReplacementsApplied',pass:true});row.pass=true;
  }catch(e:any){row.pass=false;report.failures.push({home,profile:profile.id,error:e.stack||String(e)});console.error(e);}finally{for(const s of Object.values<any>(sessions))await s.context.close();save();}
 }
 report.status=report.failures.length||report.diagnostics.length?'failed':'passed';save();
}finally{await browser.close();save();}
console.log(JSON.stringify({status:report.status,homes:report.homes.length,failures:report.failures,diagnostics:report.diagnostics,captures:report.captures.length,out}));
process.exitCode=report.status==='passed'?0:1;
