// Capture real tour stops with their overlays, using the same local player as portal:test.
// PORTAL_GL=egl node --experimental-strip-types scripts/audit-story-props.mts [family ...]
// Write only to the review directory. Set PROP_REVIEW_DIR and PROP_REVIEW_JOBS to override defaults.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, serve, stubGoogleFonts, loadPlaywright, LAUNCH_ARGS } from '../../../scripts/portal-lib.mts';
const dir = path.resolve(process.env.PROP_REVIEW_DIR || 'test/qa/story-props');
const read = (name:string) => JSON.parse(fs.readFileSync(path.join(ROOT,name),'utf8'));
const manifest = read('dist/story/manifest.json').byFamily;
const requested = process.argv.slice(2).filter(a=>a!=='--');
const queue = requested.length ? [...new Set(requested)] : Object.keys(manifest);
const jobs = Number(process.env.PROP_REVIEW_JOBS || 2);
if (!Number.isSafeInteger(jobs) || jobs < 1) throw Error('PROP_REVIEW_JOBS must be a positive integer');
for (const slug of queue) if (!Object.hasOwn(manifest,slug)) throw Error('Unknown family '+slug);
const failed:string[] = [];
const srv = await serve(path.join(ROOT,'dist'));
const pw = await loadPlaywright();
const browser = await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
const start = Date.now();
const log = (...s:any[])=>console.log(Math.round((Date.now()-start)/1000),...s);
async function review(slug:string) {
  const {house,story} = manifest[slug];
  const family = read('content/families/'+slug+'.json'), runtime = read('dist/'+story);
  if (runtime.beats.length!==family.beats.length) throw Error('Rebuild stale portal '+slug);
  const out = path.join(dir,slug);
  fs.mkdirSync(out,{recursive:true});
  const page = await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  try {
    page.on('pageerror',(err:Error)=>console.error(slug,err.message));
    await stubGoogleFonts(page,srv.origin);
    await page.goto(srv.url('room-creator?mode=view&house='+house+'&family='+slug),{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.documentElement.dataset.viewer==='ready'&&!!(window as any).__houseStory,null,{timeout:90000});
    await page.evaluate(()=>document.fonts.ready);
    await page.addStyleTag({content:'.st *{transition:none!important;animation:none!important}'});
    await page.locator('.st-start .st-actions .st-btn').last().click({timeout:10000});
    log(slug,'ready');
    const results:any[]=[];
    for (const [screen,width,height] of [['desktop',1280,720],['mobile',390,844]] as const) {
      await page.setViewportSize({width,height});
      await page.waitForTimeout(350);
      for (let i=0;i<family.beats.length;i++) {
        const b=family.beats[i], r=runtime.beats[i];
        if (r.id!==b.id||r.popup.title!==b.popup.title||r.popup.body!==b.popup.body) throw Error('Rebuild stale portal '+slug+'/'+b.id);
        const state=await page.evaluate(async (i:number)=>{
          const api=(window as any).__houseStory;
          await api.setMore(false);
          const m=await api.measure(i);
          return {beat:m.beat,card:m.card,subject:m.live,overlap:m.overlapLive,shown:m.visible&&!m.hidden,
            hasMore:m.hasMore,mode:m.mode,overlapBars:m.overlapBars,planned:m.planned,
            viewport:{width:innerWidth,height:innerHeight},
            horizontalOverflow:document.documentElement.scrollWidth>innerWidth,
            demoPins:document.querySelectorAll('.st-demo-pin').length,
            title:document.querySelector('.st-card:not([hidden]) .st-title')?.textContent};
        },i);
        if (state.beat!==i || !state.shown || state.title!==r.popup.title)
          throw Error('Wrong or hidden stop '+JSON.stringify({i,state}));
        const file=String(i+1).padStart(2,'0')+'-'+screen+'.jpg';
        await page.screenshot({path:path.join(out,file),type:'jpeg',quality:85,timeout:15000});
        results[i]??={id:b.id, title:b.popup.title,body:b.popup.body,at:r.rest,role:r.frame.role};
        results[i][screen]={...state,file};
        if (state.hasMore) {
          const before=await page.locator('.st-card').innerText();
          await page.locator('.st-more-btn').click();
          await page.waitForFunction(()=>!!document.querySelector('.st-card.st-open'));
          await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
          const after=await page.locator('.st-card').innerText();
          if(before===after)throw Error('Details did not change text '+slug+'/'+b.id);
          const more=String(i+1).padStart(2,'0')+'-'+screen+'-more.jpg';
          await page.screenshot({path:path.join(out,more),type:'jpeg',quality:85,timeout:15000});
          results[i][screen].details={file:more,textChanged:true,kind:'UI detail expansion; no scene-prop or app operation'};
          await page.locator('.st-more-btn').click();
        }
      }
      // Regression check for the reported painting at 3:55, near the end of the caption.
      if (slug==='iyer') {
        const id=await page.evaluate(async () => {
          const api=(window as any).__houseStory;
          (window as any).__houseViewer.control.seek(235/api.rs.duration);
          for (let i=0;i<6;i++) await new Promise(resolve=>requestAnimationFrame(resolve));
          return api.rs.beats[api.state.beat]?.id;
        });
        if (id==='guest-match') await page.screenshot({path:path.join(out,'235-'+screen+'.jpg'),type:'jpeg',quality:88});
      }
      log(slug,screen,results.length);
    }
    fs.writeFileSync(path.join(out,'frames.json'),JSON.stringify({slug,house,story,results},null,2)+'\n');
  } finally {await page.close();}
}
async function worker(){
  while(queue.length){
    const slug=queue.shift()!;
    try {await review(slug);}catch(err){console.error(slug,String(err).slice(0,490));failed.push(slug);}
  }
}
try {await Promise.all(Array.from({length:jobs},worker));}
finally {await browser.close();await srv.close();}
if(failed.length)throw Error('Failed to capture '+failed.join(', '));
