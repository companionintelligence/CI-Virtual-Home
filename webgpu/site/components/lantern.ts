// A storybook map, drawn in the page. The four entrances are real links even with scripts off.
import type { Ctx } from '../context.ts';
import { at } from '../context.ts';
import { html } from '../html.ts';
import type { Html } from '../html.ts';
import { button } from './ui.ts';
import { jobs } from '../../src/harbour/uncloud.ts';

export const festivalAt = (ctx: Ctx, lane = ''): string => at(ctx, 'tour?harbour=village#festival' + (lane ? '-' + lane : ''));
const lanes = [
  ['bakery', 'Bakery', 26, 39], ['charts', 'Chart room', 67, 33],
  ['shed', 'Boat shed', 20, 73], ['garden', 'Garden', 78, 73],
] as const;

export function invitation(ctx: Ctx): Html {
  return html`<section class="quay-invite dark" aria-labelledby="quay-title"><div class="wrap">
    <svg width="66" height="84" viewBox="0 0 66 84" aria-hidden="true" fill="none" stroke="#f8cf88" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="33" cy="47" r="30" fill="#f5ae54" fill-opacity=".12" stroke="none"/>
      <path d="M20 27C9 2 57 2 46 27M11 33l17-10h10l17 10ZM18 33l3 34h24l3-34M15 72h36M7 21l5 4m43 0 5-4M3 48h7m46 0h7"/>
      <path d="M33 60q-12-2-5-13l4-8c1 8 11 10 5 19Z" fill="#ffcf77"/>
    </svg>
    <div><h2 class="title" id="quay-title">Would you give an agent the whole album?</h2>
    <p>Rose keeps her family photos in ${jobs.rose.app}. Help her write a festival poster from a sketch of the pier. See what changes when you add the ferry time.</p></div>
    <div class="quay-doors">${button(at(ctx, 'tour?harbour=village#uncloud-rose'), 'Try it with Rose', {icon:'cube'})}
    <a href="${at(ctx, 'village')}">Meet Lantern Quay</a></div></div></section>`;
}

const pine = (x: number, y: number, size: number): Html => html`<g transform="translate(${x} ${y}) scale(${size})">
  <path d="M-2 0V-30h4V0" fill="#322c31"/><path d="M0-76l-14 32h6l-13 23h8l-13 16h52L13-21h8L8-44h6Z" fill="#123c3b"/>
  <path d="M0-76v70h-26l13-15h-8l13-23h-6Z" fill="#206057"/></g>`;

function cottage(x:number, y:number, size:number, wall:string, roof:string, shop=false): Html {
  return html`<g transform="translate(${x} ${y}) scale(${size})">
    <path d="M-63 2l80 15 75-14-48-16Z" fill="#052b35" opacity=".37"/>
    <path d="M-55 0v-61H55V0Z" fill="${wall}"/><path d="M55 0v-61l17-38 13 36v52Z" fill="#795345"/>
    <path d="M-40-98h12v24h-12z" fill="#be7760"/><path d="M-65-56l26-43H72L57-56Z" fill="${roof}"/>
    <path d="M-65-56H58L73-99 89-56" fill="none" stroke="#162f36" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-50-76H62M-59-64H58M-43-88H67" fill="none" stroke="#fff" opacity=".16"/>
    <path fill="#233d44" d="M-11 0v-36h22V0Z"/>
    ${[-35,35].map(u=>html`<g transform="translate(${u} -22)">
      <rect x="-13" y="-15" width="26" height="30" rx="1" fill="#ffcf77" stroke="#484448" stroke-width="3"/>
      <path d="M0-14v28M-12 0h24" stroke="#715444" stroke-width="2"/></g>`)}
    ${shop && html`<path d="M-55-50H55l7 17H-62Z" fill="#ffe7ba"/>
      ${[-50,-30,-10,10,30,50].map(u=>html`<path d="M${u}-50v18" stroke="#c54c39" stroke-width="10"/>`)}`}
  </g>`;
}

export function villageMap(ctx:Ctx):Html {
  return html`<figure class="quay-map">
    <div class="quay-scene">
      <svg viewBox="0 0 740 520" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="quay-sky" x2="0" y2="1"><stop stop-color="#122841"/><stop offset=".27" stop-color="#704d65"/><stop offset=".6" stop-color="#ee995e"/></linearGradient>
          <linearGradient id="quay-sea" x2="0" y2="1"><stop stop-color="#337979"/><stop offset="1" stop-color="#062c40"/></linearGradient>
          <radialGradient id="quay-glow"><stop stop-color="#ffd28c" stop-opacity=".7"/><stop offset="1" stop-color="#f5ac58" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="740" height="520" fill="url(#quay-sky)"/>
        ${Array.from({length:37},(_,i)=>html`<circle cx="${(i*137+34)%740}" cy="${(i*i*31+14)%113}" r="${i%3===0?1.8:1.1}" fill="#ffe6b5"/>`)}
        <circle cx="615" cy="76" r="95" fill="url(#quay-glow)"/><circle cx="615" cy="76" r="34" fill="#ffe7b3"/>
        <path fill="#353950" d="M0 126q96-72 179-27t190 9q70-60 203 4L740 62v240H0Z"/>
        <path fill="#204e50" d="M0 124q93-54 217 1t240-4q102-11 155 23t128-16v198H0Z"/>
        <path fill="#47705d" d="M0 185q162-58 300-18t340 0l100 20v170H0Z"/>
        ${[20,90,157,269,329,357,403,533,666,709].map((x,i)=>pine(x,160+i%3*11,.63+i%4*.2))}
        <path fill="#ba9b70" d="M0 207l215-34 174 40 115-64 236 88v115l-176-49-168-22-204 85L0 355Z"/>
        <path d="M-14 294Q83 174 209 228T441 226Q571 135 759 324M346 250l-12 57" fill="none" stroke="#eed1a0" stroke-width="15"/>
        ${cottage(173,162,1,'#d3915c','#8c3e39',true)}
        ${cottage(298,159,.62,'#bd7764','#71404a')}
        ${cottage(470,146,.84,'#bc7359','#31516f')}
        ${[401,437,513,557].map((x,i)=>pine(x,190-i%2*17,.46+i*.09))}
        ${[55,638,697].map((x,i)=>pine(x,253+i*13,1.5))}
        <path d="M0 336l235 4 62-68h150l38 68 255-13v201H0Z" fill="url(#quay-sea)"/>
        <path d="M0 329l234 4 57-67h163l36 67 250-13" fill="none" stroke="#765744" stroke-width="13"/>
        <path d="M0 326l234 4 57-67h163l36 67 250-13" fill="none" stroke="#f4c287" stroke-width="4"/>
        ${cottage(117,319,1.13,'#ba7656','#29607a')}
        <g transform="translate(513 297)">
          <path d="M0 0v-64l27-50h89l23 47v54l-22 13Z" fill="#387367" stroke="#153b3d" stroke-width="6"/>
          <path d="M6-70l23-40h79L93-70Z" fill="#80afad"/>
          <path d="M7-60h104v55H7z" fill="#f7cf84"/>
          ${[14,46,71,101].map(x=>html`<path d="M${x}-6q-20-30 1-24 7-28 8-5 13-6 2 29Z" fill="#347263"/>`)}
          <path d="M30-5v-58l20-47m9 105v-58l16-47m9 105v-58l12-47M4-42h110M21-91h91" stroke="#224746" stroke-width="4" fill="none"/>
        </g>
        <path d="M326 263l-24 141h53l8-141" fill="#af7956"/>
        ${Array.from({length:10},(_,i)=>html`<path d="M${326-2.4*i} ${270+14*i}h${37+i*1.7}" stroke="#72493d" stroke-width="2"/>`)}
        <path d="M238 290V173m232 110V165M238 174q106 93 232-9" stroke="#303339" fill="none" stroke-width="4"/>
        ${Array.from({length:11},(_,i)=>{const t=i/10,x=238+212*t+20*t*t,y=179+186*t-195*t*t;return html`<g class="quay-light"><circle cx="${x}" cy="${y}" r="26" fill="url(#quay-glow)"/><circle cx="${x}" cy="${y}" r="4.5" fill="#ffe297"/></g>`;})}
        ${Array.from({length:66},(_,i)=>html`<path d="M${(i*71)%740} ${392+(i*37)%135}h${12+(i*17)%56}" stroke="${i%3?'#77babb':'#ffc76e'}" stroke-width="${2+i%3}" opacity="${.18+.09*(i%5)}" stroke-linecap="round"/>`)}
        <g transform="translate(456 449)"><g class="quay-ferry">
          <path d="M-41-20v-25h79v25M-24-45v-17h32v17" fill="#efd6a8"/><path d="M-83-27H81L57 0H-61Z" fill="#102339"/>
          <path d="M-69-12H66" stroke="#d2714d" stroke-width="6"/>
          ${[-28,-9,10,29].map(x=>html`<rect x="${x-5}" y="-40" width="10" height="9" fill="#e49a43"/>`)}
          <path d="M19-46v-36" stroke="#d5e9d5" stroke-width="3"/><path d="M19-82l25 6-25 6Z" fill="#f27153"/>
          <path d="M-41-47h84M-24-64h36" stroke="#132e38" stroke-width="4"/>
        </g></g>
      </svg>
      ${lanes.map(([id,label,x,y])=>html`<a style="left:${x}%;top:${y}%" href="${festivalAt(ctx,id)}" data-campaign aria-label="Walk to the ${label.toLowerCase()}">${label}</a>`)}
    </div>
    <figcaption>Pick a place to walk there. The festival story begins at the market.</figcaption>
  </figure>`;
}
