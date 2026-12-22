import fs from 'node:fs';import path from 'node:path';
import {ROOT,serve,loadPlaywright,stubGoogleFonts,LAUNCH_ARGS} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20');fs.mkdirSync(path.join(dir,'renders'),{recursive:true});
const srv=await serve(dir);const pw=await loadPlaywright();const browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
const results:any[]=[];
try{
 for(const variant of ['compact','wide','inline']){
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2,reducedMotion:'reduce'});await stubGoogleFonts(page,srv.origin);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(srv.url(`option-${variant}.html`));
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='yes'||document.documentElement.dataset.error,null,{timeout:90000});
  const error=await page.evaluate(()=>document.documentElement.dataset.error);if(error)throw Error(error);
  for(const [mode,width,height] of [['desktop',1440,900],['mobile',390,844]] as const){
   await page.setViewportSize({width,height});await page.waitForTimeout(400);await page.evaluate(async()=>{await (window as any).__review.goBeat(5)});
   await page.evaluate(()=> (window as any).__review.doc.fonts.ready);
   await page.evaluate(()=> (window as any).__review.doc.activeElement?.blur());
   const state=await page.evaluate(()=>{
    const {doc,api}= (window as any).__review;const win=doc.defaultView;
    const card=doc.querySelector('.st-card');const rect=card.getBoundingClientRect();
    const visible=(e:any)=>!!e&&e.getClientRects().length&&win.getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden]');
    const fonts=new Set<string>();const walk=doc.createTreeWalker(card,NodeFilter.SHOW_TEXT);for(let n=walk.nextNode();n;n=walk.nextNode())if(n.textContent?.trim()&&visible(n.parentElement))fonts.add(win.getComputedStyle(n.parentElement).fontSize);
    const controls=[...doc.querySelectorAll('.vh button,.vh a,.st a,.st button')].filter(visible).map((e:any)=>({label:e.getAttribute('aria-label')||e.textContent.trim(),action:e.getAttribute('data-act'),href:e.getAttribute('href'),text:e.textContent.trim()}));
    const tops=[...card.querySelectorAll('.review-actions>*')].map((e:any)=>e.getBoundingClientRect().top);
    const footer=card.querySelector('.review-footer'),foot=footer?.querySelector('.st-foot'),price=footer?.querySelector('.st-hub-details');
    const footRect=foot?.getBoundingClientRect(),priceRect=price?.getBoundingClientRect();
    const footerLayout={isLast:card.lastElementChild===footer,footVisible:visible(foot),priceOnRight:!!footRect&&!!priceRect&&priceRect.left>=footRect.right+8,footText:foot?.textContent,foot:footRect?{x:footRect.x,y:footRect.y,w:footRect.width,h:footRect.height}:null,price:priceRect?{x:priceRect.x,y:priceRect.y,w:priceRect.width,h:priceRect.height}:null};
    return {beat:card.dataset.beat,storyState:api.state,title:card.querySelector('.st-title')?.textContent,vw:win.innerWidth,vh:win.innerHeight,card:{x:rect.x,y:rect.y,w:rect.width,h:rect.height},padding:win.getComputedStyle(card).padding,footerLayout,fonts:[...fonts],controls,buttonTops:tops,lookAroundVisible:visible(card.querySelector('.st-look')),priceVisible:visible(card.querySelector('.st-hub-details')),moreLabel:card.querySelector('.st-more-label')?.textContent,moreLabelVisible:visible(card.querySelector('.st-more-label')),agentReplyVisible:visible(card.querySelector('.st-say')),duplicateFictionBadgePresent:!!doc.querySelector('.vh-fiction'),footerDisclosureAccessible:foot?.getAttribute('aria-hidden')!=='true',houseMeta:doc.querySelector('.vh-meta')?.textContent,overflowX:doc.documentElement.scrollWidth>win.innerWidth,overflowY:doc.documentElement.scrollHeight>win.innerHeight,cardScrolls:card.scrollHeight>card.clientHeight};
   });
   if(state.duplicateFictionBadgePresent||!state.footerDisclosureAccessible||!state.footerLayout.isLast||!state.footerLayout.footVisible||!state.footerLayout.priceOnRight||state.overflowX||state.overflowY||state.fonts.length>3||state.houseMeta||!state.lookAroundVisible||!state.priceVisible||state.moreLabel!=='More'||!state.moreLabelVisible||!state.agentReplyVisible||Math.max(...state.buttonTops)-Math.min(...state.buttonTops)>1)throw Error(JSON.stringify({variant,mode,...state}));
   if(state.card.x<0||state.card.y<0||state.card.x+state.card.w>width+1||state.card.y+state.card.h>height+1)throw Error('Card outside viewport '+JSON.stringify({variant,mode,...state}));
   await page.screenshot({path:path.join(dir,'renders',`${variant}-${mode}.png`)});
   const frame=page.frames().find(f=>f.url().includes('room-creator'))!;
   await frame.locator('.st-more-btn').click();if(!await frame.locator('.st-more').isVisible())throw Error('More did not open');await page.screenshot({path:path.join(dir,'renders',`${variant}-${mode}-more.png`)});await frame.locator('.st-more-btn').click();
   await frame.locator('.st-hub-details summary').click();if(!await frame.locator('.st-hub-details[open]').isVisible())throw Error('Privacy disclosure failed');const privacyLayout=await page.evaluate(()=>{const{doc}=(window as any).__review;const card=doc.querySelector('.st-card'),foot=card.querySelector('.st-foot'),details=card.querySelector('.st-hub-details');return{footWidth:foot.getBoundingClientRect().width,priceWidth:details.getBoundingClientRect().width,overflow:card.scrollWidth>card.clientWidth+1};});
   if(privacyLayout.footWidth<80||Math.abs(privacyLayout.priceWidth-state.footerLayout.price!.w)>2||privacyLayout.overflow)throw Error('Expanded privacy footer layout '+JSON.stringify({variant,mode,...privacyLayout}));
   await page.screenshot({path:path.join(dir,'renders',`${variant}-${mode}-privacy.png`)});await frame.locator('.st-hub-details summary').click();
   if(mode==='mobile'){await frame.locator('[data-act="more"]').click();await page.screenshot({path:path.join(dir,'renders',`${variant}-mobile-controls.png`)});await frame.locator('[data-act="more"]').click();}
   await page.evaluate(()=>{(window as any).__review.doc.documentElement.classList.add('dark')});await page.screenshot({path:path.join(dir,'renders',`${variant}-${mode}-dark.png`)});await page.evaluate(()=>{(window as any).__review.doc.documentElement.classList.remove('dark')});
   results.push({variant,mode,...state,moreAndPrivacyWork:true});
   console.log(variant,mode,JSON.stringify({card:state.card,fonts:state.fonts,controls:state.controls.length}));
  }
  if(errors.length)throw Error(errors.join('\n'));await page.close();
 }
 fs.writeFileSync(path.join(dir,'render-audit.json'),JSON.stringify(results,null,2)+'\n');
}finally{await browser.close();await srv.close();}
