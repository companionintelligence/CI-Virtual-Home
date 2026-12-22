import { esc, LINKS } from './portal-pages.mts';
import { officeFinePrint } from './office/fine-print.mts';
import { type Directory, listing, priceLine, costNote } from '../assets/story/app-stories.ts';
import { hubAlternatives, compareLabel } from '../assets/story/uncloud.ts';
import { SIGNOFF } from '../assets/story/types.ts';
import { stations } from './store-scenes.mts';

export function placesNav(active: 'Homes' | 'Offices' | 'Apps') {
  return `<nav class="places-nav" aria-label="Explore">${[['Homes','./'],['Offices','./workplace'],['Apps','./apps']].map(([label,url]) =>
    `<a href="${url}"${label === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;
}

export function directoryPage(data: Directory, office: boolean, site: string) {
  const page = office ? 'workplace' : 'apps';
  const title = office ? 'Explore the offices' : 'Find an app story';
  const description = office ? 'Explore fictional workplaces in 3D. Choose a workstation to see how a team uses Companion Hub apps.' :
    'Compare Hub apps with familiar cloud services. Try an example in a 3D room and check costs and privacy before you install.';
  const nav = placesNav(office ? 'Offices' : 'Apps');
  const options = (work:boolean) => data.places.filter(p=>p.work===work).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');
  const disclosure = `<details class="directory-note"><summary>About these stories</summary>
    <p>Fictional families and companies. Real software. Each example shows a scripted task. Features can differ from the services named.</p>
    <p>Prices and privacy labels come from the <a href="https://hub.ci.computer/store">Companion Hub store</a>, checked ${esc(data.checked)}. ${costNote} Some apps use external providers. Review the listing and your settings before you use real data.</p>
    ${officeFinePrint('company-footer',{agents:true}).html}
    <p><a href="./app-links.tsv" download>Download all story and store links (TSV)</a></p>
    <a href="${LINKS.core}">Buy Companion Core</a> · <a href="${LINKS.download}">Download Companion Hub</a> · <a href="${LINKS.docs}">Docs</a> · <a href="${LINKS.privacy}">Privacy</a> · <a href="${LINKS.terms}">Terms</a>
    </details>`;
  return `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · Companion Intelligence</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${esc(new URL(page,site).href)}">
  <meta property="og:title" content="${title} · Companion Intelligence">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${esc(new URL('portal/hero.jpg',site).href)}">
  <link rel="icon" href="./assets/brand/ci-logo-mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./portal/homes.css">
  <link rel="stylesheet" href="./portal/demo-library.css">
  <link rel="stylesheet" href="./portal/directory.css">
  <script src="./portal/campaign.js" defer data-cfasync="false"></script>
  <!-- directory-map -->
  <script type="module" src="./portal/directory.js" data-cfasync="false"></script>
</head>
<body class="${page}-page">
<header class="gallery-header"><a class="gallery-brand" href="./" aria-label="Companion homes"><img src="./assets/brand/ci-logo-mark.svg" alt="" width="32" height="32"><span>Companion <span class="brand-divider">/</span> ${office?'Offices':'Apps'}</span></a>${nav}</header>
${office ? `<main class="work-stage">
  <div id="work-view"></div>
  <div class="work-panel">
    <h1 class="sr-only">${title}</h1>
    <label class="work-label" for="space">Fictional workplace · 3D</label>
    <select id="space" aria-label="Choose an office">${options(true)}</select>
    <div id="stations" aria-label="Workstations" role="group">${Object.entries(stations).map(([k,s])=>`<button type="button" data-station="${k}">${s}</button>`).join('')}</div>
    <div id="work-card"></div>
    <div class="work-more"><button id="work-share" type="button">Copy scene link</button><a id="work-all" href="./apps">All stories</a></div>
    <p class="work-fine">Fictional company. Real software. Scripted example.</p>
    ${disclosure}
  </div>
</main>` : `<main class="directory">
  <p class="kicker">Companion Hub</p>
  <h1>${esc(SIGNOFF)}</h1>
  <p class="deck">Which subscription would you like to drop? Search for a service you use. Try the task in a home or office, then check the app’s price and privacy label.</p>
  <a class="app-compare" href="${esc(hubAlternatives)}">${esc(compareLabel)} on Companion Hub</a>
  <form id="filters" role="search">
    <input type="search" id="search" aria-label="Search by app, task or service" placeholder="Try Google Photos, Slack or invoices" autocomplete="off">
    <select id="place" aria-label="Choose a home or office"><option value="">All places</option><optgroup label="Homes">${options(false)}</optgroup><optgroup label="Offices">${options(true)}</optgroup></select>
    <select id="scope" aria-label="Filter stories"><option value="">All stories</option><option value="alternatives">Cloud alternatives</option><option value="films">Video stories</option><option value="homes">At home</option><option value="work">At work</option></select>
  </form>
  <div class="toolbar"><output id="results" aria-live="polite"></output><button type="reset" form="filters">Clear filters</button></div>
  <p class="pricing-note">${priceLine} refers to the listing price on ${esc(data.checked)}. ${costNote}</p>
  <div id="app-grid"></div>
  <button type="button" id="more" hidden>Show more stories</button>
  ${disclosure}
  </main>`}
<noscript><p>3D stories need JavaScript. Open a listing in the Companion Hub store.</p>
<ul>${data.stories.filter(a=>!office||!a.family).map(a=>`<li><a href="${listing(a.id)}">${esc(a.name)}</a> · ${esc(a.hook)}</li>`).join('')}</ul></noscript>
</body></html>`;
}
