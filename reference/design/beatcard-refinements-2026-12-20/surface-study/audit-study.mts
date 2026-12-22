// Matched renders + balanced, fixed-resolution render cost. No inferred FPS.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';
import {ROOT,serve,loadPlaywright,LAUNCH_ARGS} from '../../../../scripts/portal-lib.mts';
const packet=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20'),dir=path.join(packet,'surface-study');fs.mkdirSync(path.join(dir,'renders'),{recursive:true});
const server=await serve(packet),pw=await loadPlaywright(),browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
const measureOnly=process.argv.includes('--measure-only');
const captures=[],cases=[],errors=[],profiles=[{id:'desktop',width:1440,height:900,dpr:1,cpuRate:1},{id:'mobile',width:390,height:844,dpr:2,cpuRate:4}];
try{
 for(const profile of profiles){
  const context=await browser.newContext({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:profile.dpr,isMobile:profile.id==='mobile',hasTouch:profile.id==='mobile',reducedMotion:'reduce'}),page=await context.newPage(),cdp=await context.newCDPSession(page);
  page.on('pageerror',e=>errors.push(`${profile.id}: ${e.message}`));page.on('console',m=>{if(m.type()==='error')errors.push(`${profile.id}: ${m.text()}`);});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:profile.cpuRate});await page.goto(server.url('surface-study/live.html?version=before'));await page.waitForFunction(()=>document.documentElement.dataset.ready==='yes'||document.documentElement.dataset.error,null,{timeout:60000});
  const error=await page.evaluate(()=>document.documentElement.dataset.error);if(error)throw Error(error);
  if(!measureOnly){for(const subject of ['core','table','chair'])for(const view of ['hero','detail']){
   const pair=[];
   for(const version of ['before','after']){
    const metrics=await page.evaluate(async patch=>{const a=window.__surfaceStudy;await a.select(patch);const values=[...a.camera.position.toArray(),...a.camera.quaternion.toArray(),...a.camera.matrixWorld.elements,...a.camera.projectionMatrix.elements];if(!values.every(Number.isFinite))throw Error('Nonfinite camera');return {...a.getMetrics(),camera:values,modelMatrix:a.model.matrixWorld.toArray()};},{subject,version,view,finish:'chalk'});
    const filename=`renders/${profile.id}-${subject}-${version}-${view}.png`;await page.screenshot({path:path.join(dir,filename)});pair.push(metrics);captures.push({profile:profile.id,subject,version,view,finish:'chalk',filename,width:profile.width*profile.dpr,height:profile.height*profile.dpr,metrics});
   }
   assert.deepEqual(pair[0].camera,pair[1].camera,`${profile.id}/${subject}/${view} camera mismatch`);assert.deepEqual(pair[0].modelMatrix,pair[1].modelMatrix);assert.equal(pair[0].drawCalls,pair[1].drawCalls);assert.equal(pair[0].materialCount,pair[1].materialCount);
  }
  for(const version of ['before','after']){
   await page.evaluate(async version=>{await window.__surfaceStudy.select({subject:'core',version,finish:'charcoal',view:'detail'});},version);
   const filename=`renders/${profile.id}-core-${version}-charcoal-detail.png`;await page.screenshot({path:path.join(dir,filename)});captures.push({profile:profile.id,subject:'core',version,view:'detail',finish:'charcoal',filename,width:profile.width*profile.dpr,height:profile.height*profile.dpr,metrics:await page.evaluate(()=>window.__surfaceStudy.getMetrics())});
  }
  console.log(`${profile.id}: captured matched renders`);}
  for(const subject of ['core','table','chair']){
   const result=await page.evaluate(async subject=>{
    const a=window.__surfaceStudy,gl=a.renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info'),next=()=>new Promise(r=>requestAnimationFrame(r)),loops=8,warmup=30,samples=60,rounds=[];
    const summary=v=>{if(!v.length)return null;const s=[...v].sort((a,b)=>a-b),at=p=>s[Math.min(s.length-1,Math.floor(p*s.length))];return{samples:s.length,median:at(.5),p95:at(.95),min:s[0],max:s.at(-1)};};
    for(const [round,version]of ['before','after','after','before'].entries()){
     await a.select({subject,version,view:'hero',finish:'chalk'});
     for(let i=0;i<warmup;i++){await next();a.renderer.render(a.scene,a.camera);}gl.finish();
     const cpu=[],queries=[],wall=[];
     for(let i=0;i<samples;i++){
      await next();const q=ext?gl.createQuery():null;if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
      const start=performance.now();for(let j=0;j<loops;j++)a.renderer.render(a.scene,a.camera);cpu.push((performance.now()-start)/loops);
      if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);queries.push(q);}else{gl.finish();wall.push((performance.now()-start)/loops);}
     }
     const deadline=performance.now()+4000;while(queries.some(q=>!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))&&performance.now()<deadline)await next();
     const disjoint=ext?Boolean(gl.getParameter(ext.GPU_DISJOINT_EXT)):false,gpu=queries.flatMap(q=>!disjoint&&gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)?[gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6/loops]:[]);for(const q of queries)gl.deleteQuery(q);
     rounds.push({round,version,cpu,gpu,wall,disjoint,metrics:a.getMetrics()});
    }
    const variants=Object.fromEntries(['before','after'].map(version=>{const r=rounds.filter(r=>r.version===version);return[version,{cpuMs:summary(r.flatMap(x=>x.cpu)),gpuMs:summary(r.flatMap(x=>x.gpu)),wallProxyMs:summary(r.flatMap(x=>x.wall)),metrics:r[0].metrics,rounds:r.map(x=>({round:x.round,cpuMs:summary(x.cpu),gpuMs:summary(x.gpu),wallProxyMs:summary(x.wall),disjoint:x.disjoint}))}];}));
    return{subject,variants,loopsPerSample:loops,warmupFrames:warmup,samplesPerTrial:samples,order:rounds.map(r=>r.version),timerQuery:Boolean(ext),gpu:{vendor:debug?gl.getParameter(debug.UNMASKED_VENDOR_WEBGL):gl.getParameter(gl.VENDOR),renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)},userAgent:navigator.userAgent};
   },subject);
   cases.push({profile,...result});console.log(profile.id,subject,JSON.stringify(Object.fromEntries(Object.entries(result.variants).map(([k,v])=>[k,{cpu:v.cpuMs.median,gpu:v.gpuMs?.median,wall:v.wallProxyMs?.median}]))));
  }
  await context.close();
 }
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(dir,'benchmark.json'),JSON.stringify({generatedAt:new Date().toISOString(),environment:{platform:process.platform,arch:process.arch,cpu:os.cpus()[0].model,logicalCpus:os.cpus().length,browser:browser.version(),launchArgs:LAUNCH_ARGS},scope:'Isolated asset studio; fixed resolution; dynamic shadows; no adaptive resolution or post effects. Mobile is viewport/touch emulation with 4x CPU throttling on host GPU, not a phone. GPU cost is not displayed FPS.',cases,errors},null,2)+'\n');
 if(!measureOnly)fs.writeFileSync(path.join(dir,'render-audit.json'),JSON.stringify({status:'passed',generatedAt:new Date().toISOString(),matchedCameraAndModelMatrices:true,finiteCameras:true,errors,captures},null,2)+'\n');
 console.log(`Passed: ${measureOnly?'retained existing renders':captures.length+' captures'}; ${cases.length} balanced performance comparisons.`);
}finally{await browser.close();await server.close();}
