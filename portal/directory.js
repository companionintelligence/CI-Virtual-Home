import { directory, element, shortPath, storeLink, priceLine, comparison, storyControls } from '../assets/story/app-stories.js';

const get = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
function change(params, push = false) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history[push ? 'pushState' : 'replaceState'](null, '', url);
}

function browse({ stories, places }) {
  const search = get('search'), place = get('place'), scope = get('scope');
  const all = get('app-grid'), more = get('more');
  const byId = new Map(places.map(p => [p.id,p]));
  const folded = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const matches = stories.map(s => folded([s.id,s.name,s.room,s.action,s.hook,s.outcome,
    byId.get(s.place).name,...s.alternatives,...s.categories].join(' ')));
  const featured = ['immich','home-assistant','penpot','jitsi','vaultwarden','paperless','navidrome','forgejo','nextcloud'];
  const choose = (sel, value) => { sel.value = value || ''; if (sel.selectedIndex < 0) sel.selectedIndex = 0; };
  choose(place,query.get('place'));
  choose(scope,query.get('scope'));
  search.value = history.state?.search || query.get('q') || '';
  let filtered = [], shown = 0;
  function entry(app) {
    const p = byId.get(app.place);
    const card = element('article','app-card');
    card.dataset.app = app.id;
    const go = element('a','app-open');
    go.href = shortPath(app.id);
    const tag = element('div','app-site');
    tag.append(element('span','',p.name),element('span','', app.room));
    const badge = element('div','app-badge',app.name.slice(0,2).toUpperCase());
    badge.setAttribute('aria-hidden','true');
    badge.style.setProperty('--tone', String([...app.id].reduce((s,c)=>s*3+c.charCodeAt(0),0) % 360));
    if (app.logo) {
      const icon = element('img','');
      icon.width = icon.height = 50;
      icon.alt = '';
      icon.loading = 'lazy';
      icon.onerror = () => { badge.textContent = app.name.slice(0,2).toUpperCase(); };
      icon.src = './' + app.logo;
      badge.replaceChildren(icon);
    }
    const heading = element('div','app-title');
    const words = element('div','');
    words.append(element('h2','',app.name));
    if (comparison(app)) words.append(element('p','',comparison(app)));
    heading.append(badge,words);
    go.append(tag,heading,element('p','app-teaser',app.hook),element('span','app-start',app.film ? 'Try the video story →' : 'Try in 3D →'));
    if (app.tracking.length) go.append(element('span','label-flag','Hub privacy label · Tracking listed'));
    if (!app.data) go.append(element('span','label-flag','Check privacy with the developer'));
    const meta = element('footer','app-meta');
    meta.append(element('span','app-price',priceLine),storeLink(app));
    card.append(go,meta);
    return card;
  }
  function batch(focus = false) {
    const next = filtered.slice(shown,shown+24).map(entry);
    all.append(...next);
    shown += next.length;
    more.hidden = shown >= filtered.length;
    if (focus) next[0]?.querySelector('a').focus();
  }
  function filter() {
    const q = folded(search.value);
    const parts = q.split(/\s+/);
    const at = app => {
      if (q && folded(app.name) === q) return -3;
      if (q && folded(app.id) === q) return -2;
      if (q && app.alternatives.some(a => folded(a).includes(q))) return -1;
      const rank = featured.indexOf(app.id);
      return rank < 0 ? 100 : rank;
    };
    filtered = stories.filter((s,i) => {
      if (place.value && s.place !== place.value) return false;
      if (scope.value === 'alternatives' && !s.alternatives.length) return false;
      if (scope.value === 'films' && !s.film) return false;
      if (scope.value === 'homes' && !s.family) return false;
      if (scope.value === 'work' && s.family) return false;
      return parts.every(word => matches[i].includes(word));
    }).sort((a,b)=>at(a)-at(b));
    // Keep search terms in this tab, out of share links and referrers.
    change({ q: '', scope: scope.value, place: place.value });
    history.replaceState({search: search.value},'');
    get('results').textContent = filtered.length + (filtered.length===1 ? ' story' : ' stories');
    all.replaceChildren();
    shown = 0;
    batch();
    if (!filtered.length) all.append(element('p','empty','No matches. Try a shorter name or clear the filters.'));
  }
  get('filters').addEventListener('submit', e => { e.preventDefault(); filter(); });
  get('filters').addEventListener('reset', () => requestAnimationFrame(filter));
  for (const control of [search, place, scope]) control.addEventListener('input',filter);
  more.onclick = () => batch(true);
  filter();
}

async function workplace({ stories, checked }) {
  const select = get('space'), panel = get('work-card'), host = get('work-view');
  const rows = stories.filter(a=>!a.family);
  const stations = [...get('stations').querySelectorAll('button')];
  let current, dispose, renderer;
  const at = (id,beat) => rows.filter(s=>s.place===id && (!beat || s.beat===beat));
  const start = id => at(id).find(s=>s.alternatives.length && !s.deprecated) || at(id)[0];
  const fromUrl = () => {
    const q = new URLSearchParams(location.search);
    return rows.find(s=>s.id===q.get('app') && s.place===q.get('space')) || start(q.get('space')) || start(select.options[0].value);
  };
  function render(row, push) {
    const update = current?.place !== row.place || !dispose;
    current = row;
    change({space: row.place,app: row.id},push);
    select.value = row.place;
    for (const btn of stations) {
      btn.disabled = !at(row.place,btn.dataset.station).length;
      btn.setAttribute('aria-pressed', String(btn.dataset.station===row.beat));
    }
    document.title = row.name + ' · ' + select.selectedOptions[0].textContent + ' · Companion';
    const group = at(row.place,row.beat);
    const name = element('select','work-app');
    name.setAttribute('aria-label','Choose a story at this station');
    for (const app of group) name.add(new Option(app.name,app.id));
    name.value = row.id;
    name.onchange = () => { render(group.find(a=>a.id===name.value),true); panel.querySelector('select').focus(); };
    panel.replaceChildren(name,storyControls(row,checked));
    get('work-all').href = './apps?place='+row.place;
    get('work-share').textContent = 'Copy scene link';
    panel.parentElement.scrollTop = 0;
    if (renderer) {
      if (update || !dispose?.select) {
        dispose?.();
        dispose = renderer(host,row.place,row.beat,switchStation);
      } else dispose.select(row.beat);
    }
  }
  function switchStation(key) {
    const group = at(current.place,key);
    if (!group.length) return;
    const next = group[(group.indexOf(current)+1) % group.length];
    if (next !== current) render(next,true);
  }
  select.onchange = () => render(start(select.value),true);
  stations.forEach(btn=>btn.onclick=()=>switchStation(btn.dataset.station));
  get('work-share').onclick = async e => {
    const url = new URL(shortPath(current.id),location.href).href;
    try { await navigator.clipboard.writeText(url); e.target.textContent='Copied'; }
    catch { window.prompt('Copy the scene link',url); }
  };
  addEventListener('popstate',()=>render(fromUrl(),false));
  render(fromUrl(),false);
  try {
    renderer = (await import('../assets/workplace.js')).mountWorkplace;
    render(current,false);
  } catch {
    renderer = null;
    host.replaceChildren(element('p','work-offline','The 3D view could not load. Use the station buttons to explore the stories.'));
  }
}

directory().then(data=>get('space') ? workplace(data) : browse(data)).catch(()=>{
  const a = element('a','empty','Stories could not load. Visit the Companion Hub store');
  a.href='https://hub.ci.computer/store';
  (get('work-card')||get('app-grid')).replaceChildren(a);
});
