import fs from 'node:fs';import path from 'node:path';
import {ROOT,serve,loadPlaywright,stubGoogleFonts,LAUNCH_ARGS} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20');
const srv=await serve(dir),pw=await loadPlaywright();const browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
const results=[];let variants=[];
try{
 for(const version of ['original','refined']){
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2,reducedMotion:'reduce'});await stubGoogleFonts(page,srv.origin);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(srv.url(`option-wide.html?core=${version}`));
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='yes'||document.documentElement.dataset.error,null,{timeout:90000});
  const error=await page.evaluate(()=>document.documentElement.dataset.error);if(error)throw Error(error);
  for(const [mode,width,height] of [['desktop',1440,900],['mobile',390,844]] as const){
   await page.setViewportSize({width,height});await page.waitForTimeout(300);
   await page.evaluate(async()=>{await (window as any).__review.goBeat(5);(window as any).__review.doc.activeElement?.blur();});
   const data=await page.evaluate(()=>{
    const win=(window as any).__review.win,THREE=win.__THREE,{scene,camera,renderer}=win.__houseDebug();
    const core=scene.getObjectByName('Companion Core (Hero)'),box=core.userData.core.box(),points=[];
    for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])points.push(new THREE.Vector3(x,y,z).project(camera));
    const x0=(Math.min(...points.map(p=>p.x))+1)/2*win.innerWidth,x1=(Math.max(...points.map(p=>p.x))+1)/2*win.innerWidth;
    const y0=(1-Math.max(...points.map(p=>p.y)))/2*win.innerHeight,y1=(1-Math.min(...points.map(p=>p.y)))/2*win.innerHeight;
    const margin=20,x=Math.max(0,Math.floor(x0-margin)),y=Math.max(0,Math.floor(y0-margin));
    return{refinement:win.__coreRefinementReport||[],calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,clip:{x,y,width:Math.min(win.innerWidth-x,Math.ceil(x1+margin-x)),height:Math.min(win.innerHeight-y,Math.ceil(y1+margin-y))},overflow:(window as any).__review.doc.documentElement.scrollWidth>win.innerWidth};
   });
   if(data.overflow||data.clip.width<=0||data.clip.height<=0)throw Error(JSON.stringify(data));
   if(version==='refined'&&(!data.refinement.length||data.refinement.some(r=>r.perforatedPanels!==3||r.sizeDelta.some(v=>v>0.00005||v<-.0035))))throw Error('Core dimensions changed '+JSON.stringify(data));
   await page.screenshot({path:path.join(dir,'renders',`core-${version}-${mode}.png`)});
   await page.screenshot({path:path.join(dir,'renders',`core-${version}-${mode}-detail.png`),clip:data.clip});
   results.push({version,mode,...data});console.log(version,mode,JSON.stringify({calls:data.calls,triangles:data.triangles,clip:data.clip,refinement:data.refinement}));
  }
  if(errors.length)throw Error(errors.join('\n'));await page.close();
 }
 const qa=await browser.newPage();await stubGoogleFonts(qa,srv.origin);await qa.goto(srv.url('option-wide.html?core=original'));await qa.waitForFunction(()=>document.documentElement.dataset.ready==='yes',null,{timeout:90000});
 variants=await qa.evaluate(async()=>{
  const {refineCores}=await import('./core-refinement.js');const win=(window as any).__review.win;const rows=[];
  for(const finish of ['chalk','charcoal'])for(const pose of ['prone','upright']){
   const core=win.__houseCoreFactory({finish,pose}),state=core.userData.core;
   const report=refineCores(win,core)[0];state.setPower(0);const poweredOff=state.power===0;
   state.setPower(1);state.spin(.4);state.tick(.1);
   const rotor=core.getObjectByName('fan rotor'),anchors=state.anchors();
   rows.push({...report,poweredOff,poweredOn:state.power===1,fanMoves:rotor.rotation.y>.4,anchorsFinite:[...anchors.inlet.toArray(),...anchors.io.toArray()].every(Number.isFinite)});
  }return rows;
 });
 if(variants.length!==4||variants.some(r=>r.sizeDelta.some(v=>v>.00005||v<-.0035)||!r.poweredOff||!r.poweredOn||!r.fanMoves||!r.anchorsFinite))throw Error('Core variant API regression '+JSON.stringify(variants));
 await qa.close();
 fs.writeFileSync(path.join(dir,'core-render-audit.json'),JSON.stringify({views:results,factoryVariants:variants},null,2)+'\n');
}finally{await browser.close();await srv.close();}
