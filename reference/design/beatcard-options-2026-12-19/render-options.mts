import fs from 'node:fs';
import path from 'node:path';
import {ROOT,serve,loadPlaywright} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-options-2026-12-19');
fs.mkdirSync(path.join(dir,'renders'),{recursive:true});
const srv=await serve(dir);
const pw=await loadPlaywright();
const browser=await pw.chromium.launch({headless:true,args:['--no-sandbox']});
const canon=JSON.parse(fs.readFileSync(path.join(dir,'canon/tokens.json'),'utf8'));
const expectedDark=canon.dark.primary.hex;
const audit:any[]=[];
try {
 for(const option of ['floating','split','dock']){
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2,reducedMotion:'reduce'});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const [layout,width,height] of [['desktop',1440,900],['mobile',390,844]] as const){
   await page.setViewportSize({width,height});
   await page.goto(srv.url(`option-${option}.html`),{waitUntil:'networkidle'});
   await page.evaluate(()=>document.fonts.ready);
   const data=await page.evaluate(()=>{
    const box=(e:Element)=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};};
    const beat=document.querySelector('.beat')!;const sizes=new Set<string>();
    const w=document.createTreeWalker(document.querySelector('.stage')!,NodeFilter.SHOW_TEXT);
    for(let n=w.nextNode();n;n=w.nextNode())if(n.textContent?.trim()&&n.parentElement&&n.parentElement.getClientRects().length&&!n.parentElement.closest('[hidden]')) sizes.add(getComputedStyle(n.parentElement).fontSize);
    const tops=Array.from(document.querySelectorAll('.beat-actions>*')).map(e=>e.getBoundingClientRect().top);
    const names=['--primary','--card','--foreground','--type-title','--type-body','--type-label'];const css=getComputedStyle(document.documentElement);
    return {viewport:{width:innerWidth,height:innerHeight},stage:box(document.querySelector('.stage')!),card:box(beat),fontSizes:[...sizes],buttonTops:tops,horizontalOverflow:document.documentElement.scrollWidth>innerWidth,verticalOverflow:document.documentElement.scrollHeight>innerHeight,contentScrolls:beat.scrollHeight>beat.clientHeight, tokens:Object.fromEntries(names.map(n=>[n,css.getPropertyValue(n).trim()])),fontLoaded:document.fonts.check('500 17px Manrope'),detailsText:document.querySelector('.more-content')?.textContent};
   });
   if(data.horizontalOverflow||data.verticalOverflow||data.fontSizes.length>3||!data.fontLoaded||Math.abs(data.stage.h-height)>.5||Math.max(...data.buttonTops)-Math.min(...data.buttonTops)>.5)throw Error(JSON.stringify({option,layout,...data}));
   await page.screenshot({path:path.join(dir,'renders',`${option}-${layout}.png`),fullPage:false});
   await page.locator('[data-more]').click();
   const expanded=await page.locator('.more-content').isVisible();if(!expanded)throw Error('More failed');
   await page.screenshot({path:path.join(dir,'renders',`${option}-${layout}-more.png`)});
   await page.locator('[data-more]').click();
   await page.locator('[data-theme]').click();
   const dark=await page.evaluate(()=>({dark:document.documentElement.classList.contains('dark'),primary:getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()}));
   if(!dark.dark||dark.primary!==expectedDark)throw Error('Dark tokens not current '+JSON.stringify(dark));
   await page.screenshot({path:path.join(dir,'renders',`${option}-${layout}-dark.png`)});
   audit.push({option,layout,...data,moreOpens:expanded,dark});
  }
  if(errors.length)throw Error(errors.join('\n'));
  await page.close();
 }
 fs.writeFileSync(path.join(dir,'render-audit.json'),JSON.stringify(audit,null,2)+'\n');
 console.log(JSON.stringify(audit.map(x=>({option:x.option,layout:x.layout,fontSizes:x.fontSizes,scrolls:x.contentScrolls,card:x.card}))));
} finally {await browser.close();await srv.close();}
