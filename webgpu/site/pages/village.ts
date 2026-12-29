import { coreBand } from '../components/products.ts';
import { at, tour, type Ctx } from '../context.ts';
import { html, type Html } from '../html.ts';
import { closing, pageLd, titleOf, type Page } from '../components/layout.ts';
import { festivalAt, villageMap } from '../components/lantern.ts';
import { icon } from '../components/icons.ts';
import { appLink, button, fictional, homeAlt, homePicture } from '../components/ui.ts';
import { jobs } from '../../src/harbour/uncloud.ts';
import { claim } from '../data/claims.ts';
import { officePicture } from '../components/office.ts';
import { homeById } from '../data/homes.ts';
import { actOf } from '../data/acts.ts';
import { offices } from '../data/directory.ts';
import { links } from '../data/links.ts';
import { personas } from '../../src/harbour/personas.ts';
const PREVIEW = {src:'lantern-quay.jpg', alt:'Lantern Quay at sunset. A ferry crosses the beam from the lighthouse.'};
import { OFFICES_PUBLIC } from '../data/status.ts';

const sizes = '(max-width: 640px) 100vw, (max-width: 1040px) 50vw, 318px';
function neighbours(ctx:Ctx):Html {
  return html`<section class="quay-neighbours section" aria-labelledby="also-title"><div class="wrap">
    <p class="eyebrow">Beyond the pier</p>
    <h2 id="also-title" class="title">From the coast to Dunmere</h2>
    <ul class="quay-cards">
      ${['modernhouse-nora','neweco'].map(id=>{
        const h=homeById.get(id)!;
        return html`<li>${homePicture(ctx,h,{sizes,alt:homeAlt(h)})}
          <div><p class="eyebrow">${h.name}</p><h3>${h.family.label}</h3>
          <p>${h.family.tagline}</p>
          <div class="quay-links">${button(at(ctx,'family/'+h.family.slug),'Meet the family',{look:'link',label:'Meet the family at '+h.name})}
          ${button(tour(ctx,{home:id,family:h.family.slug}),'Tour the home',{look:'secondary',small:true,label:'Tour the home of '+h.family.label})}</div></div></li>`;
      })}
      ${OFFICES_PUBLIC && ['startup-loft','agency-printworks'].map((id,i)=>{
        const o=offices.find(x=>x.id===id)!;
        return html`<li>${officePicture(ctx,o,sizes)}
          <div><p class="eyebrow">At work in Dunmere</p><h3>${o.name}</h3>
          <p>${i?'Follow the poster proofs from the wall to the plotter.':'Go behind the projector and meet the team working above the screening seats.'}</p>
          <div class="quay-links">${button(at(ctx,'workplace?space='+id),'Meet the team',{look:'link',label:'Meet the team at the '+o.name})}
          ${button(tour(ctx,{office:id,scene:actOf(id).scenes[0]?.id}),'Play a scene',{look:'secondary',small:true,label:'Play a scene at the '+o.name})}</div></div></li>`;
      })}
    </ul>
  </div></section>`;
}

const callers = {
  nell: ['Nell','Last Crumb'], hugo: ['Hugo','Glass Garden'], nadia: ['Nadia','Tide & Sound'],
  liv: ['Liv','Broadcast yard'], felix: ['Felix','The Blue Oar'], rose: ['Rose','Film studio'],
} as const satisfies Record<keyof typeof personas, readonly [string, string]>;
const residents = Object.keys(callers) as (keyof typeof callers)[];
const visit = (ctx:Ctx, id:keyof typeof callers) => at(ctx,'tour?harbour=village#meet-'+id);
function portrait(ctx:Ctx, id:keyof typeof callers):Html {
  return html`<img src="${at(ctx,'quay/'+id+'.webp')}" width="480" height="480" loading="lazy" decoding="async" alt="">`;
}
function castCard(ctx:Ctx, id:keyof typeof callers):Html {
  const [name,place] = callers[id], person = personas[id], job = jobs[id];
  return html`<li>
    <div class="quay-portrait"><div><p class="eyebrow">${place}</p><h3>${name}</h3><p>${person.role}</p></div>${portrait(ctx,id)}</div>
    <blockquote>“${person.quote}”</blockquote>
    <p>${person.motive}</p>
    <div class="quay-hear">
      <button type="button" hidden data-quay-voice="${at(ctx,'quay/'+id+'-quote.m4a')}" aria-pressed="false" aria-label="${'Hear '+name}">Hear ${name}</button>
      ${button(visit(ctx,id),'Visit '+name,{look:'link'})}
    </div>
    <span class="quay-voice-note" role="status"></span>
    <div class="quay-job">
      <div>${appLink(ctx,job.slug,job.app,'quay-app')}<span>Compare with ${job.service}</span></div>
      <p>${job.request}</p>
      ${button(at(ctx,'tour?harbour=village#uncloud-'+id),job.task,{icon:'cube',small:true})}
    </div>
  </li>`;
}
const tools = [
  ['Companion Hub',links.hub,'nell','Who needs the invitation? Help Nell decide whether to ask the family or the whole quay.'],
  ['Companion Scan',links.scan,'rose','Compare two views of the slipway with Rose. Find the brass case in each frame.'],
  ['Companion Memory',links.memory,'felix','Leave Felix a note, then use Sync to pick up the conversation on your other devices.'],
  ['Companion Compass',links.compass,'nadia','Walk down to Tide & Sound. Ask Nadia about a level route to the pier when the steps flood.'],
  ['OpenCompanion','https://opencompanion.org/?gallery=scenes','liv','Listen to Liv and Felix settle a debt from her first radio show. Decide who takes the microphone.'],
] as const;

export function villagePage(ctx:Ctx):Page {
  const path='village', name='Lantern Quay', title=titleOf(name);
  const description='Help Nell find a missing lantern before the last ferry arrives. Visit the boat shed, meet the neighbours and choose how the festival ends.';
  const body=html`<section class="quay-hero dark" aria-labelledby="quay-name"><div class="wrap">
    <div class="quay-welcome">
      <p class="eyebrow">The last ferry festival</p>
      <h1 class="display" id="quay-name">${name}</h1>
      <p class="quay-pitch">The whole village is waiting for the light on the pier. Grandad’s lantern is missing.</p>
      <p>Follow the clues with six neighbours. Help them use open software and decide which details to give a personal AI.</p>
      <div class="actions">${button(festivalAt(ctx),'Join Nell in 3D',{icon:'cube'})}${button(at(ctx,'tour?harbour=village'),'Explore the harbour',{look:'link'})}</div>
      <a class="quay-sampler" href="#neighbours"><span>${residents.slice(0,3).map(id=>portrait(ctx,id))}</span>Hear the neighbours</a>
      ${fictional()}
    </div>
    ${villageMap(ctx)}
  </div></section>
  <section class="quay-night section" aria-labelledby="night-title"><div class="wrap">
    <div><p class="eyebrow">Eight chapters · Six neighbours</p>
      <h2 class="title" id="night-title">What will the ferry see?</h2>
      <p class="lede">Your choices shape the light in the window, the route people take and the sound that carries over the water.</p>
      <div class="quay-trailer">${button(at(ctx,'quay/lantern-quay.mp4'),'Watch the cast · 32s',{look:'secondary',icon:'play',campaign:false})}</div>
      <p class="quay-note">Play as a guest on this device or connect your Companion Memory. Open Sync on another device to return to the same chapter, conversations and friendships. Connect before entering XR.</p>
      <div class="actions">${button(at(ctx,'tour?harbour=village#sync'),'Continue with Memory',{look:'secondary'})}</div>
      <p class="quay-note">Choose a postcard ending to download a keepsake and copy an invitation.</p>
    </div>
    <ol>
      <li><h3>Two frames of film</h3><p>Rose spots a brass case by the slipway. In the next frame it’s under a blue awning. Ask Felix at the Blue Oar boat shed.</p></li>
      <li><h3>The tide turns</h3><p>At the Glass Garden, Hugo can make the light amber or sea green. Nadia needs to know where the crowd will stand when the water covers the steps.</p></li>
      <li><h3>Ten seconds on air</h3><p>Liv has a recording of the harbour bell and one of the children counting down. Choose what the ferry crew will hear.</p></li>
    </ol>
  </div></section>
  <dialog class="quay-screen" aria-label="Lantern Quay cast preview">
    <button type="button" class="player-close" data-close aria-label="Close">${icon('close')}</button>
    <video controls playsinline preload="none" width="1280" height="720" aria-label="Six neighbours introduce themselves with captions"><track kind="captions" label="English" srclang="en" src="${at(ctx,'quay/trailer.vtt')}"></video>
    <div>${button(festivalAt(ctx),'Start the story in 3D',{icon:'cube'})}
    <button type="button" data-close>Back to the guide</button></div>
  </dialog>
  <section class="quay-cast section" aria-labelledby="cast-title" id="neighbours"><div class="wrap">
    <p class="eyebrow">${claim('signoff')}</p>
    <h2 id="cast-title" class="title">What would you let an agent read?</h2>
    <p class="lede">Pick a neighbour and try their task in 3D. Compare two drafts using fictional details. You can try both without connecting an account or opening your files.</p>
    <div class="actions">${button(links.alternatives,'Compare open alternatives',{look:'link'})}</div>
    <p class="quay-note">The voices are synthetic. For spoken chat replies, select <strong>Play voice</strong> to download a voice pack from OpenCompanion. Your device reads the reply aloud. Each scene has captions. You can forget a choice in the resident’s Memories.</p>
    <ul>${residents.map(id=>castCard(ctx,id))}</ul>
    <p class="quay-note">Written replies are available by default. In a chat, <strong>Choose my AI</strong> connects to your Ollama model or a compatible gateway. It gets the current question and a public character description. <strong>Use live AI</strong> sends your question, that neighbour’s notes, recent chat and story context to OpenCompanion. Check your provider’s settings before sharing personal details.</p>
  </div></section>
  <section class="quay-tools section" aria-labelledby="tools-title"><div class="wrap">
    <p class="eyebrow">Companion Intelligence</p>
    <h2 id="tools-title" class="title">From the quay to your home</h2>
    <p class="lede">Try an idea in the village, then explore the real app. The scenes use fictional clues. Your photos, scans and family letters can stay at home.</p>
    <ul>${tools.map(([label,url,id,line])=>html`<li>${button(url,label,{look:'link'})}<p>${line}</p>
      ${button(id==='nell'?festivalAt(ctx):visit(ctx,id),'Join '+callers[id][0],{look:'secondary',small:true})}</li>`)}</ul>
    <div class="actions">${button(festivalAt(ctx),'Join the festival')}${button(at(ctx,'tour?harbour=city'),'Visit the city harbour',{look:'link'})}</div>
  </div></section>
  ${neighbours(ctx)}
  ${coreBand(ctx, { title: 'A closer look at Companion Core', picture: 'chalk' })}
  ${closing({body:'Take a 3D tour, then explore the software the families use.'})}`;
  return {path,title,description,place:'village',preview:PREVIEW,body,styles:['site/styles/village.css'],ld:pageLd(path,title,description,PREVIEW.src,name),
    fine:['fictional-family',...(OFFICES_PUBLIC?['fictional-company']:[])]};
}
