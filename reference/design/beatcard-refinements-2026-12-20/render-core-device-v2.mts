import fs from 'node:fs';import path from 'node:path';
import {ROOT,serve,loadPlaywright,LAUNCH_ARGS} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20');
const srv=await serve(dir),pw=await loadPlaywright(),browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
const rows=[];
try{
 for(const [mode,width,height] of [['desktop',1440,1000],['mobile',390,844]] as const){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:mode==='mobile',hasTouch:mode==='mobile'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(srv.url('core-device.html'));
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='yes'||document.documentElement.dataset.error,null,{timeout:60000});
  const error=await page.evaluate(()=>document.documentElement.dataset.error);if(error)throw Error(error);
  for(const finish of ['chalk','charcoal']){
   await page.evaluate(async finish=>{await (window as any).__coreDevice.setFinish(finish)},finish);
   for(const view of ['perspective','top','side','button']){
    await page.evaluate(async view=>{await (window as any).__coreDevice.setView(view)},view);
    const data=await page.evaluate(async view=>{
     const THREE=await import('three');const {model,camera,renderer}=(window as any).__coreDevice;
     const canvas=renderer.domElement.getBoundingClientRect(),box=new THREE.Box3().setFromObject(model,true);
     let shotBox=box;
     if(view==='button'){
      const part=model.getObjectByName('power_bezel_flush')||model.getObjectByName('power bezel (flush)')||model.getObjectByProperty('name','power_bezel_flush');
      const named=[];model.traverse(o=>{if(/power.*bezel/i.test(o.name))named.push(o)});
      shotBox=new THREE.Box3().setFromObject(part||named[0],true).expandByScalar(.007);
     }
     const points=[];for(const x of [shotBox.min.x,shotBox.max.x])for(const y of [shotBox.min.y,shotBox.max.y])for(const z of [shotBox.min.z,shotBox.max.z])points.push(new THREE.Vector3(x,y,z).project(camera));
     const left=(Math.min(...points.map(p=>p.x))+1)/2*canvas.width+canvas.x,right=(Math.max(...points.map(p=>p.x))+1)/2*canvas.width+canvas.x;
     const top=(1-Math.max(...points.map(p=>p.y)))/2*canvas.height+canvas.y,bottom=(1-Math.min(...points.map(p=>p.y)))/2*canvas.height+canvas.y;
     const margin=view==='button'?20:48,x=Math.max(0,Math.floor(left-margin)),y=Math.max(0,Math.floor(top-margin));
     let internalCasters=0,masks=0;model.traverse(o=>{if(!o.isMesh)return;if(o.userData.coreSurface==='interior'&&o.castShadow)internalCasters++;if(o.material.alphaTest>0){masks++;if(o.material.transparent||!o.material.depthWrite)throw Error('Panel depth regression');}});
     return {canvas:{x:canvas.x,y:canvas.y,w:canvas.width,h:canvas.height},subject:{left,right,top,bottom},clip:{x,y,width:Math.min(innerWidth-x,Math.ceil(right+margin-x)),height:Math.min(canvas.bottom-y,Math.ceil(bottom+margin-y))},internalCasters,masks,ready:(window as any).__coreDevice.ready,overflow:document.documentElement.scrollWidth>innerWidth};
    },view);
    if(!data.ready||data.overflow||data.internalCasters||data.masks!==3||data.clip.width<=0||data.clip.height<=0)throw Error(JSON.stringify({mode,finish,view,...data}));
    if(view!=='button'&&(data.subject.left<data.canvas.x-1||data.subject.right>data.canvas.x+data.canvas.w+1||data.subject.top<data.canvas.y-1||data.subject.bottom>data.canvas.y+data.canvas.h+1))throw Error('Core cropped '+JSON.stringify({mode,finish,view,...data}));
    await page.screenshot({path:path.join(dir,'renders',`core-v2-${finish}-${view}-${mode}.png`),clip:data.clip});
    rows.push({mode,finish,view,...data});
   }
  }
  await page.evaluate(async()=>{await (window as any).__coreDevice.setView('perspective')});
  const before=await page.evaluate(()=>(window as any).__coreDevice.camera.position.toArray());
  await page.locator('canvas').focus();await page.keyboard.press('ArrowRight');await page.waitForTimeout(80);
  const after=await page.evaluate(()=>(window as any).__coreDevice.camera.position.toArray());
  if(before.every((v,i)=>Math.abs(v-after[i])<1e-5))throw Error('Orbit control did not move');
  if(errors.length)throw Error(errors.join('\n'));
  await page.close();console.log(mode,'8 Core-only renders, orbit and panel/shadow checks passed.');
 }
 fs.writeFileSync(path.join(dir,'core-device-render-audit-v2.json'),JSON.stringify(rows,null,2)+'\n');
}finally{await browser.close();await srv.close();}
