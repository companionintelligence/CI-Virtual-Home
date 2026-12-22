#!/usr/bin/env -S node --experimental-strip-types
// Isolated review only: reads an already compiled runtime; never builds a site.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { ROOT, serve, loadPlaywright, LAUNCH_ARGS, parseArgs, stubGoogleFonts } from './portal-lib.mts';
import {modelReviewSource,MODEL_REVIEW_MODULES} from './home-model-review-source.mts';

const args = parseArgs(process.argv.slice(2));
const task = path.resolve(args.task || '/tmp/ci-home-models-source-20261221');
assert(task.startsWith('/tmp/ci-home-models-'),'Use an isolated home-model review task directory');
const site = path.resolve(args.site || '/tmp/ci-homes-current-dev-site');
const out = path.resolve(args.out || path.join(task,args.smoke?'smoke':'audit'));
assert(out.startsWith(task+path.sep),'Keep audit output within the task directory');
const allowed = new Set(['task','site','out','run','smoke','capture-only','measure-only','types','homes','profiles','blocks','samples','warmup','loops','verify-instances']);
for (const key of Object.keys(args)) assert(allowed.has(key),`Unknown argument --${key}`);
if (!args.run && !args.smoke) {
  console.log('Explicit review launch: PORTAL_GL=default node --experimental-strip-types scripts/audit-home-sculta.mts --run [--types trestle-table] [--profiles desktop,mobile]. Reads existing runtime, generates isolated review captures/timings only. No website build.');
  process.exit(0);
}
assert.equal(process.env.PORTAL_GL,'default','Use the host GPU path explicitly: PORTAL_GL=default');
assert(fs.existsSync(path.join(site,'room-creator.html')),'An existing compiled site is required');
const authored = JSON.parse(fs.readFileSync(path.join(ROOT,'assets/models/home-sculta/manifest.json'),'utf8'));
const generatedFile=path.join(ROOT,'reference/design/home-sculta-pilot-2026-12-21/generated/manifest.json');
const generated = JSON.parse(fs.readFileSync(generatedFile,'utf8'));
const sha=(b:any)=>createHash('sha256').update(b).digest('hex');
const inputFiles=['room-creator.html','assets/featured-surfaces.js','assets/viewer-batch.js','assets/vendor/three/three.module.min.js'];
const fingerprints=()=>Object.fromEntries(inputFiles.map(file=>[file,sha(fs.readFileSync(path.join(site,file)))]));
const inputs=fingerprints();
const homes=(args.homes || 'lakecabin,mesamariposa').split(',');
assert(homes.every(id=>['lakecabin','mesamariposa','aurora','seraphine','studio-loft'].includes(id)));
const types=(args.types || (args.smoke?'trestle-table':authored.models.map(m=>m.type).join(','))).split(',');
assert(types.every(id=>authored.models.some(m=>m.type===id)));
const cases=homes.flatMap(home=>authored.models.filter(m=>types.includes(m.type)&&m.instances[home]?.length).flatMap(m=>Array.from({length:args['verify-instances']?m.instances[home].length:1},(_,instance)=>({home,type:m.type,instance,instanceCount:m.instances[home].length}))));
for (const entry of cases) assert(generated.models.some(m=>m.type===entry.type),`Missing generated candidate ${entry.type}`);
const allProfiles=[{id:'desktop',width:1440,height:900,dpr:1,cpuRate:1,mobile:false},{id:'mobile',width:390,height:844,dpr:2,cpuRate:4,mobile:true}];
const profileNames=(args.profiles || (args.smoke?'desktop':'desktop,mobile')).split(',');
assert(profileNames.every(id=>allProfiles.some(p=>p.id===id)));
const profiles=allProfiles.filter(p=>profileNames.includes(p.id));
const integer=(key:string,value:number,min:number,max:number)=>{const n=Number(args[key]??value);assert(Number.isInteger(n)&&n>=min&&n<=max,`Invalid --${key}`);return n;};
const options={blocks:integer('blocks',args.smoke?1:2,1,8),samples:integer('samples',args.smoke?3:24,2,200),warmup:integer('warmup',args.smoke?3:16,1,100),loops:integer('loops',args.smoke?1:3,1,10)};
const versions=['native','sculta'];
const report:any={generatedAt:new Date().toISOString(),status:'running',smoke:!!args.smoke,site,inputs,profiles,options,cases,
  method:{scope:'Isolated models with actual native house materials, canonical shader/texture enrichment and identical batching policy. This is not a full-home or physical-device performance test.',
    timing:'Sequential warmed balanced ABBA blocks. CPU submission, GPU elapsed timer queries and fenced wall-time proxy are separate; no inferred display FPS.',
    mobile:'390×844 CSS px, DPR2, touch and 4× host CPU emulation. Host GPU; not a physical phone.'},
  environment:{platform:process.platform,cpu:os.cpus()[0]?.model,loadAverage:os.loadavg(),launchArgs:LAUNCH_ARGS},captures:[],comparisons:[],performance:[],instanceChecks:[],failures:[],consoleErrors:[]};
fs.mkdirSync(out,{recursive:true});
const write=(name:string,value:any)=>fs.writeFileSync(path.join(out,name),typeof value==='string'?value:JSON.stringify(value,null,2)+'\n');
const save=()=>write('audit.json',report);
function summary(values:number[]){if(!values.length)return null;const a=[...values].sort((x,y)=>x-y);const at=(p:number)=>a[Math.min(a.length-1,Math.ceil(p*a.length)-1)];return {samples:a.length,median:at(.5),p95:at(.95),min:a[0],max:a.at(-1)};}
const aggregate=(trials:any[])=>Object.fromEntries(versions.map(version=>{const rows=trials.filter(t=>t.version===version);return [version,{cpuSubmissionMs:summary(rows.flatMap(t=>t.cpuSubmissionMs)),gpuElapsedMs:summary(rows.flatMap(t=>t.gpuMs)),fencedWallProxyMs:summary(rows.flatMap(t=>t.fencedWallProxyMs)),disjointTrials:rows.filter(t=>t.disjoint).length,missingGpuSamples:rows.reduce((n,t)=>n+t.missingGpuSamples,0),metrics:rows[0]?.metrics,trials:rows}];}));
const fail=(label:string,error:any)=>{report.failures.push({label,error:error?.stack || JSON.stringify(error)});console.error(label,error);save();};
const mime:Record<string,string>={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.glb':'model/gltf-binary','.svg':'image/svg+xml','.css':'text/css'};
let browser:any,server:any;
save();
try {
  server=await serve(ROOT);
  const pw=await loadPlaywright();browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});report.environment.browser=browser.version();
  for (const profile of profiles) {
    const context=await browser.newContext({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:profile.dpr,isMobile:profile.mobile,hasTouch:profile.mobile,reducedMotion:'reduce'});
    try {
      await context.route('**/__review-source/**',route=>{
        const rel=decodeURIComponent(new URL(route.request().url()).pathname).slice('/__review-source/'.length),ts=rel.replace(/\.js$/,'.ts');
        if(MODEL_REVIEW_MODULES.has(ts))return route.fulfill({status:200,contentType:'text/javascript',body:modelReviewSource(ts)});
        const folder=rel.startsWith('content/houses/')?ROOT:site,file=path.resolve(folder,rel);
        if(!file.startsWith(folder+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'not found'});
        return route.fulfill({status:200,contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
      });
      await context.route('**/__native-site/**',async route=>{
        const pathname=decodeURIComponent(new URL(route.request().url()).pathname).slice('/__native-site/'.length),file=path.resolve(site,pathname);
        if(!file.startsWith(site+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:'not found'});
        return route.fulfill({status:200,contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
      });
      const page=await context.newPage();page.setDefaultTimeout(60000);
      const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:profile.cpuRate});
      page.on('pageerror',e=>report.consoleErrors.push({profile:profile.id,error:e.message}));
      page.on('console',msg=>{if(msg.type()==='error')report.consoleErrors.push({profile:profile.id,error:msg.text()});});
      await stubGoogleFonts(page,server.origin);
      const url=new URL('reference/design/home-sculta-pilot-2026-12-21/studio.html',server.url());url.search=new URLSearchParams({site:'/__native-site/',capture:'1',dpr:String(profile.dpr),home:cases[0].home,type:cases[0].type}).toString();
      await page.goto(url.href,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>!!(window as any).__homeModelStudy || document.documentElement.dataset.error,null,{timeout:90000});
      const error=await page.evaluate(()=>document.documentElement.dataset.error);assert(!error,error);
      await page.evaluate(async()=>await (window as any).__homeModelStudy.ready);
      for (const entry of cases) {
        console.log(`${profile.id}/${entry.home}/${entry.type}: matched review`);
        try {
          const pair:any={};
          for (const version of versions) {
            const metrics=await page.evaluate(async selection=>{const api=(window as any).__homeModelStudy;await api.select(selection);api.renderAt(0);return api.metrics();},{...entry,version});
            pair[version]=metrics;
            assert.equal(metrics.bufferWidth,profile.width*profile.dpr,'Exact drawing buffer width');assert.equal(metrics.bufferHeight,profile.height*profile.dpr,'Exact drawing buffer height');
            if(!args['measure-only']&&!args['verify-instances']) {
              const file=`${profile.id}-${entry.home}-${entry.type}-${version}.png`;
              await page.locator('canvas').screenshot({path:path.join(out,file)});
              report.captures.push({...entry,profile:profile.id,version,file,metrics});
            }
          }
          const a=pair.native,b=pair.sculta;
          for(const m of [a,b]){assert.equal(m.nonfinite,0,'Finite geometry attributes');for(const flag of ['nativeMaterialIdentities','shaderIdentity','textureIdentity','noGlbStretch'])assert.equal(m.contracts[flag],true,`Canonical contract ${flag}`);assert.equal(m.batchPolicy.identicalForBothVersions,true);}
          assert.equal(b.contracts.sourceHashMatches,true,'Current source hash');
          assert.deepEqual(a.camera,b.camera,'Matched camera matrices and framing');
          const sort=(rows:any[])=>rows.map(r=>JSON.stringify(r)).sort();
          assert.deepEqual(sort(a.materialContracts),sort(b.materialContracts),'Exact native materials, uniforms, shader keys and textures');
          assert.deepEqual(sort(a.textures),sort(b.textures),'No extra or missing texture resources');
          const n=b.bounds.native,c=b.bounds.current,outward=Math.max(0,n[0]-c[0],n[1]-c[1],n[2]-c[2],c[3]-n[3],c[4]-n[4],c[5]-n[5]);
          assert(outward<=.005,`Candidate expands the native envelope by ${outward}m`);
          assert.equal(b.retention.unchanged,true,'Retained geometry/materials/transforms unchanged');
          if(entry.type==='barrel-chair')for(const part of b.storage||[])if(part.surfaceUvRange)assert(Math.max(...part.surfaceUvRange)<4,'Barrel physical grain must not stretch across skinny native cap triangles');
          if(b.retention.expected.length)assert(b.retention.retainedNativeMeshes>0,'Expected native bedding/foliage retained');
          const comparison={...entry,profile:profile.id,checks:{canonicalMaterials:true,textureIdentity:true,matchedCameras:true,finiteAttributes:true,exactSize:true,retainedNative:true,outwardExpansionM:outward},before:a,after:b};
          report.comparisons.push(comparison);save();
          if(!args['capture-only']&&!args['verify-instances']) {
            const order=Array.from({length:options.blocks},()=>['native','sculta','sculta','native']).flat(),trials=[];
            for (const [trial,version] of order.entries()) {
              await page.evaluate(async selection=>{await (window as any).__homeModelStudy.select(selection);},{...entry,version});
              const measured=await page.evaluate(async options=>{
                const api=(window as any).__homeModelStudy,renderer=api.renderer,gl=renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info');
                const next=()=>new Promise(resolve=>requestAnimationFrame(resolve)),cpuSubmissionMs=[],fencedWallProxyMs=[],gpuMs=[],queries=[];let disjoint=false;
                try {
                  for(let i=0;i<options.warmup;i++){await next();api.renderAt(0);}gl.finish();
                  for(let i=0;i<options.samples;i++){
                    await next();const query=ext?gl.createQuery():null;if(query)gl.beginQuery(ext.TIME_ELAPSED_EXT,query);
                    const start=performance.now();for(let j=0;j<options.loops;j++)api.renderAt(0);cpuSubmissionMs.push((performance.now()-start)/options.loops);
                    if(query){gl.endQuery(ext.TIME_ELAPSED_EXT);queries.push(query);}gl.finish();fencedWallProxyMs.push((performance.now()-start)/options.loops);
                    if(ext&&gl.getParameter(ext.GPU_DISJOINT_EXT))disjoint=true;
                  }
                  const deadline=performance.now()+4000;while(queries.some(q=>!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))&&performance.now()<deadline)await next();
                  if(ext&&gl.getParameter(ext.GPU_DISJOINT_EXT))disjoint=true;
                  if(!disjoint)for(const query of queries)if(gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE))gpuMs.push(gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6/options.loops);
                  return {cpuSubmissionMs,fencedWallProxyMs,gpuMs,disjoint,missingGpuSamples:queries.length-gpuMs.length,timerQuery:!!ext,gpu:{vendor:gl.getParameter(debug?debug.UNMASKED_VENDOR_WEBGL:gl.VENDOR),renderer:gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER)},metrics:api.metrics()};
                } finally {for(const q of queries)gl.deleteQuery(q);}
              },options);
              trials.push({trial,version,...measured});
            }
            report.performance.push({...entry,profile:profile.id,order,variants:aggregate(trials)});save();
          }
        } catch(error){fail(`${profile.id}/${entry.home}/${entry.type}`,error);}
      }
    } catch(error){fail(`${profile.id} setup`,error);}
    finally{await context.close();save();}
  }
  assert.deepEqual(fingerprints(),inputs,'Existing compiled website must remain unchanged');
  if(report.consoleErrors.length)fail('browser errors',report.consoleErrors);
} catch(error){fail('audit setup',error);}
finally {
  await browser?.close();await server?.close();report.status=report.failures.length?'failed':args.smoke?'smoke passed; not a performance verdict':'passed';report.finishedAt=new Date().toISOString();save();
  const cell=(x:any)=>x?`${x.median.toFixed(3)} / ${x.p95.toFixed(3)}`:'unavailable';
  const lines=['# Lake Cabin and Villa: Sculta review','',`Status: **${report.status}**`,'',report.method.scope,'',report.method.mobile,'','| Profile | Home | Model | CPU native median / p95 (ms) | CPU Sculta median / p95 (ms) | GPU native median / p95 (ms) | GPU Sculta median / p95 (ms) |','|---|---|---|---:|---:|---:|---:|'];
  for(const row of report.performance)lines.push(`| ${row.profile} | ${row.home} | ${row.type} | ${cell(row.variants.native.cpuSubmissionMs)} | ${cell(row.variants.sculta.cpuSubmissionMs)} | ${cell(row.variants.native.gpuElapsedMs)} | ${cell(row.variants.sculta.gpuElapsedMs)} |`);
  lines.push('','Raw trials, browser/GPU identity, material and geometry checks: [audit.json](audit.json).','');
  for(const profile of profiles)for(const entry of cases){const pair=versions.map(version=>report.captures.find(c=>c.home===entry.home&&c.type===entry.type&&c.profile===profile.id&&c.version===version));if(pair.every(Boolean))lines.push(`## ${profile.id} · ${entry.home} · ${entry.type}`,'','| Native | Sculta |','|---|---|',`| ![Native](${pair[0].file}) | ![Sculta](${pair[1].file}) |`,'');}
  if(report.failures.length)lines.push('## Failures','',...report.failures.map(f=>`- ${f.label}: ${f.error}`),'');
  write('Review.md',lines.join('\n')+'\n');
}
console.log(JSON.stringify({status:report.status,captures:report.captures.length,comparisons:report.comparisons.length,performanceCases:report.performance.length,failures:report.failures.length,out}));
process.exitCode=report.failures.length?1:0;
