import { coreBand } from '../components/products.ts';
import { at, tour, type Ctx } from '../context.ts';
import { html, type Html } from '../html.ts';
import { closing, pageLd, titleOf, type Page } from '../components/layout.ts';
import { festivalAt, villageMap } from '../components/lantern.ts';
import { button, fictional, homeAlt, homePicture } from '../components/ui.ts';
import { officePicture } from '../components/office.ts';
import { homeById } from '../data/homes.ts';
import { actOf } from '../data/acts.ts';
import { offices } from '../data/directory.ts';
import { links } from '../data/links.ts';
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

const callers = [
  ['nell','Nell','Last Crumb','Plan a midnight delivery for the ferry crew.'],
  ['rose','Rose','Film studio','Compare two frames of film with the village archivist.'],
  ['felix','Felix','The Blue Oar','Sort the repair ticket from a private letter.'],
  ['hugo','Hugo','Glass Garden','Choose a light that will stand out across the water.'],
  ['nadia','Nadia','Tide & Sound','Find a level route around the flooded steps.'],
  ['liv','Liv','Broadcast yard','Ask the radio host to improvise an opening line.'],
] as const;
const tools = [
  ['Companion Hub',links.hub,'Nell needs help from the neighbours before she opens the Last Crumb bakery.'],
  ['Companion Scan',links.scan,'Rose has two views of the slipway. What changed between them?'],
  ['Companion Memory',links.memory,'Felix has a repair ticket and a private letter. Which one should he open?'],
  ['Companion Compass',links.compass,'Meet Nadia at Tide & Sound to plan a way around the flooded steps.'],
  ['OpenCompanion','https://opencompanion.org/?gallery=scenes','Meet other characters and step into their stories.'],
] as const;

export function villagePage(ctx:Ctx):Page {
  const path='village', name='Lantern Quay', title=titleOf(name);
  const description='Help Nell find a missing lantern before the last ferry arrives. Visit the boat shed, meet the neighbours and choose how the festival ends.';
  const body=html`<section class="quay-hero dark" aria-labelledby="quay-name"><div class="wrap">
    <div class="quay-welcome">
      <p class="eyebrow">The last ferry festival</p>
      <h1 class="display" id="quay-name">${name}</h1>
      <p class="quay-pitch">The whole village is waiting for the light on the pier. Grandad’s lantern is missing.</p>
      <p>Should Nell ask the family first or put the word out across the quay? The clues start at the market and lead all the way to Rose’s outdoor cinema.</p>
      <div class="actions">${button(festivalAt(ctx),'Join Nell in 3D',{icon:'cube'})}${button(at(ctx,'tour?harbour=village'),'Explore the harbour',{look:'link'})}</div>
      ${fictional()}
    </div>
    ${villageMap(ctx)}
  </div></section>
  <section class="quay-night section" aria-labelledby="night-title"><div class="wrap">
    <div><p class="eyebrow">Eight chapters · Six neighbours</p>
      <h2 class="title" id="night-title">What will the ferry see?</h2>
      <p class="lede">Your choices shape the light in the window, the route people take and the sound that carries over the water.</p>
      <p class="quay-note">This browser remembers your choices when storage is available. Choose a postcard ending to download a keepsake and copy an invitation.</p>
    </div>
    <ol>
      <li><h3>Two frames of film</h3><p>Rose spots a brass case by the slipway. In the next frame it’s under a blue awning. Ask Felix at the Blue Oar boat shed.</p></li>
      <li><h3>The tide turns</h3><p>At the Glass Garden, Hugo can make the light amber or sea green. Nadia needs to know where the crowd will stand when the water covers the steps.</p></li>
      <li><h3>Ten seconds on air</h3><p>Liv has a recording of the harbour bell and one of the children counting down. Choose what the ferry crew will hear.</p></li>
    </ol>
  </div></section>
  <section class="quay-cast section" aria-labelledby="cast-title" id="neighbours"><div class="wrap">
    <p class="eyebrow">A visit of your own</p>
    <h2 id="cast-title" class="title">Who would you like to meet?</h2>
    <p class="lede">Go straight to a neighbour’s workplace. Ask a question or pick a conversation starter.</p>
    <p class="quay-note">Written replies are available by default. Choose <strong>Use live AI</strong> to send your question, that neighbour’s notes, recent chat and story context to OpenCompanion. You can disconnect at any time.</p>
    <ul>${callers.map(([id,name,place,story])=>html`<li><p class="eyebrow">${place}</p><h3>${name}</h3><p>${story}</p>${button(at(ctx,'tour?harbour=village#meet-'+id),'Visit '+name,{look:'link'})}</li>`)}</ul>
  </div></section>
  ${neighbours(ctx)}
  <section class="quay-tools section" aria-labelledby="tools-title"><div class="wrap">
    <p class="eyebrow">From the story</p>
    <h2 id="tools-title" class="title">The real apps behind the festival</h2>
    <p class="lede">The village uses fictional clues. You can play without sharing a photograph, a scan or a family letter.</p>
    <ul>${tools.map(([label,url,line])=>html`<li>${button(url,label,{look:'link'})}<p>${line}</p></li>`)}</ul>
    <div class="actions">${button(festivalAt(ctx),'Join the festival')}${button(at(ctx,'tour?harbour=city'),'Visit the city harbour',{look:'link'})}</div>
  </div></section>
  ${coreBand(ctx, { title: 'A closer look at Companion Core', picture: 'chalk' })}
  ${closing({body:'Take a 3D tour, then explore the software the families use.'})}`;
  return {path,title,description,place:'',preview:PREVIEW,body,styles:['site/styles/village.css'],ld:pageLd(path,title,description,PREVIEW.src,name),
    fine:['fictional-family',...(OFFICES_PUBLIC?['fictional-company']:[])]};
}
