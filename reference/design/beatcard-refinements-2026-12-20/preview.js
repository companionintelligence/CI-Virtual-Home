import {refineCores} from './core-refinement.js';
const frame=document.querySelector('iframe');
const variant=document.documentElement.dataset.variant;
const params=new URLSearchParams(location.search);
let revision=0;
const wait=async(test,timeout=90000)=>{const start=Date.now();while(!test()){if(Date.now()-start>timeout)throw Error('Scene did not become ready');await new Promise(r=>setTimeout(r,50));}};
const sheet=(doc,name)=>new Promise((resolve,reject)=>{const link=doc.createElement('link');link.rel='stylesheet';link.href=new URL(name,location.href).href;link.onload=resolve;link.onerror=reject;doc.head.append(link);});
frame.addEventListener('load',async()=>{
 if(frame.contentWindow.location.href==='about:blank')return;
 const current=++revision;
 try{
  const win=frame.contentWindow,doc=win.document;
  await wait(()=>doc.documentElement.dataset.viewer==='ready'&&win.__houseStory);
  if(current!==revision)return;
  doc.documentElement.dataset.review=variant;
  if(params.get('theme')==='dark')doc.documentElement.classList.add('dark');
  await sheet(doc,'canon/tokens.css');await sheet(doc,'canon/site-system.css');await sheet(doc,'live.css');await sheet(doc,`variant-${variant}.css`);
  const decorate=()=>{
   doc.querySelector('.vh-fiction')?.remove();
   const meta=doc.querySelector('.vh-meta');if(meta){meta.hidden=true;meta.setAttribute('aria-hidden','true');if(meta.textContent)meta.textContent='';}
   const card=doc.querySelector('.st-card'),head=card?.querySelector('.st-head');
   if(!head||head.dataset.reviewed)return;
   head.dataset.reviewed='yes';
   if(params.get('core')!=='original')refineCores(win);
   const actions=doc.createElement('div');actions.className='review-actions';
   const primary=card.querySelector('.st-row .st-chip-app .st-chip-link');
   if(primary){const li=primary.closest('li');primary.classList.add('review-app','ci-btn','ci-btn--primary','ci-btn--header');actions.append(primary);li?.remove();}
   for(const button of head.querySelectorAll('.st-look,.st-more-btn'))actions.append(button);
   head.append(actions);
   // Gallery entry removes the tour's comparison chip. Restore the authored
   // comparison from the same runtime beat so the review retains that context.
   const beat=win.__houseStory?.rs.beats.find(b=>b.id===card.dataset.beat);
   const comparisons=(beat?.popup.chips||[]).filter(t=>/^(replaces|alternative to) /i.test(t)).map(t=>t.replace(/^replaces /i,'alternative to '));
   if(!comparisons.length&&beat?.app?.replaces?.length)comparisons.push('alternative to '+beat.app.replaces.join(', '));
   if(comparisons.length&&!card.querySelector('.st-compare')){
    let row=card.querySelector('.st-row');
    if(!row){row=doc.createElement('div');row.className='st-row';card.insertBefore(row,card.querySelector('.st-hub-details'));}
    let chips=row.querySelector('.st-chips');
    if(!chips){chips=doc.createElement('ul');chips.className='st-chips';row.append(chips);}
    for(const text of comparisons){
     const chip=doc.createElement('li');chip.className='st-chip st-chip-replaces';
     const link=doc.createElement('a');link.className='st-compare';link.href='https://hub.ci.computer/store?category=alternatives';link.target='_blank';link.rel='noopener noreferrer';link.textContent=text;
     chip.append(link);chips.append(chip);
    }
   }
   for(const row of card.querySelectorAll('.st-row'))if(!row.querySelector('a,button'))row.remove();
   const foot=card.querySelector('.st-foot'),details=card.querySelector('.st-hub-details');
   if(foot&&details){
    foot.removeAttribute('aria-hidden');
    const text=foot.textContent,phrase='Real software.';
    if(text.endsWith(phrase)){
     const real=doc.createElement('span');real.className='review-real';real.textContent=phrase;
     foot.replaceChildren(doc.createTextNode(text.slice(0,-phrase.length)),real);
    }
    const footer=doc.createElement('div');footer.className='review-footer';
    footer.append(foot,details);card.append(footer);
   }
  };
  const observer=new MutationObserver(decorate);observer.observe(doc.querySelector('.vh'),{childList:true,subtree:true});decorate();
  const start=doc.querySelector('.st-start .st-actions .st-btn:last-child');if(start&&!start.closest('[hidden]'))start.click();
  await doc.fonts.ready;
  const api=win.__houseStory;
  const requested=params.get('beat')||'ftue-hello';
  const index=api.rs.beats.findIndex(b=>b.id===requested);
  api.goBeat(index>=0?index:5);
  await api.measure(index>=0?index:5);
  const beat=api.rs.beats[index>=0?index:5];
  if(!api.state.step&&beat.sayAt!=null)win.__houseViewer.control.seek(Math.min(beat.t1-.3,beat.sayAt+1)/api.rs.duration);
  await new Promise(r=>win.requestAnimationFrame(()=>win.requestAnimationFrame(r)));
  decorate();
  window.__review={variant,win,doc,api,observer,ready:true,async goBeat(index){api.goBeat(index);await api.measure(index);const b=api.rs.beats[index];if(!api.state.step&&b.sayAt!=null)win.__houseViewer.control.seek(Math.min(b.t1-.3,b.sayAt+1)/api.rs.duration);await new Promise(r=>win.requestAnimationFrame(()=>win.requestAnimationFrame(r)));decorate();}};
  document.documentElement.dataset.ready='yes';
 }catch(error){document.querySelector('.loading').textContent=error.message;document.documentElement.dataset.error=error.message;}
});

const sceneUrl=new URL('site/room-creator.html',location.href);
for(const [key,value] of Object.entries({mode:'view',house:'walkup-duplex',family:'rademaker',entry:'gallery',beat:params.get('beat')||'ftue-hello'}))sceneUrl.searchParams.set(key,value);
frame.src=sceneUrl.href;
