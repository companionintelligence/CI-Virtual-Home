// Old bookmarks should still reach the right 3D location. The path always comes
// from the build. Only named player parameters can cross a redirect.
import { at, tour, type Ctx } from '../context.ts';
import { homeByFamily, homeById } from '../data/homes.ts';
import { pathOf, scenesByMonth, shownLife } from '../data/lives.ts';
import { escape } from '../html.ts';

const playerKeys = [
  'family', 'member', 'beat', 'scene', 'app', 'room', 'view', 'storey', 'cut', 'demo',
  'shot', 't', 'tod', 'play', 'lighting', 'people', 'roleplay', 'embed', 'renderer', 'q',
  'entry', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
];
const literal = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003c');

type Anchor = [string, 'beat' | 'member', string];

interface Destination {
  home?: string;
  family?: string;
  office?: string;
  harbour?: 'village';
}

// The same script runs before the gallery starts and on the standalone
// compatibility pages. No redirect for ordinary gallery searches and filters.
function handoff(root: string, source: string, fixed: Destination = {}, anchors: Anchor[] = []): string {
  return `(function(){
  const q=new URLSearchParams(location.search), dest=new URLSearchParams(${literal(fixed)});
  const id=k=>/^[a-z0-9][a-z0-9-]{0,63}$/i.test(q.get(k)||'')?q.get(k):'';
  const source=${literal(source)}, root=${literal(root)};
  if(source==='workplace'){
    const office=id('space')||id('office');
    if(!office){location.replace(root+'?type=office');return}
    dest.set('office',office);
  }else if(source==='front'||source==='room-creator'){
    const harbour=q.get('harbour'), office=id('office'), home=id('home')||id('house');
    if(harbour==='village'||harbour==='city')dest.set('harbour',harbour);
    else if(office)dest.set('office',office);
    else if(home)dest.set('home',home);
    else {if(source==='room-creator')location.replace(root);return}
  }
  for(const key of ${literal(playerKeys)}){
    const value=q.get(key);
    if(value!==null&&!dest.has(key))dest.set(key,value);
  }
  const hash=location.hash||'';
  if(dest.has('office')&&!dest.has('beat')&&/^(?:desk|table|studio|server)$/.test(id('desk')))dest.set('beat',id('desk'));
  if(!dest.has('beat')&&!dest.has('member')){
    const a=${literal(anchors)}.find(([key])=>key===hash.slice(1));
    if(a)dest.set(a[1],a[2]);
    else if(source==='tour'&&!dest.has('harbour')&&/^#b-[a-z0-9][a-z0-9-]{0,63}$/i.test(hash))dest.set('beat',hash.slice(3));
  }
  const chapter=dest.has('harbour')&&/^#(?:festival(?:-(?:shed|charts|bakery|garden))?|(?:meet|uncloud)-(?:rose|liv|felix|hugo|nadia|nell))$/.test(hash);
  location.replace(root+'tour?'+dest.toString()+(chapter?hash:''));
})();`;
}

export const frontRedirect = handoff('./', 'front');

export function galleryRedirect(ctx: Ctx, route: string): string {
  const [folder, slug] = route.split('/');
  const gallery = at(ctx, '');
  let target = gallery, label = 'Open the gallery', script = '';
  let fixed: Destination | undefined;
  let anchors: Anchor[] = [];

  if (route === 'village') {
    fixed = { harbour: 'village' };
    target = at(ctx, 'tour?harbour=village');
  } else if (route === 'workplace') {
    target = at(ctx, '?type=office');
    label = 'Browse offices';
    script = handoff(gallery, route);
  } else if (route === 'room-creator') {
    script = handoff(gallery, route);
  } else if (route === 'county' || route === 'county-year') {
    target = at(ctx, 'map');
    label = 'Open the map';
  } else if (slug && (folder === 'family' || folder === 'company' || folder === 'homes')) {
    const life = folder !== 'homes' ? shownLife(slug) : undefined;
    const home = folder === 'homes' ? homeById.get(slug) : folder === 'family' ? homeByFamily.get(slug) : undefined;
    if (life && pathOf(slug) === route) {
      fixed = life.kind === 'company' ? { office: life.place } : { home: life.place, family: life.slug };
      anchors = life.people.map(p => [p.id, 'member', p.id]);
      // A month in the former calendar opens its first playable scene.
      for (const [month, scenes] of scenesByMonth(life)) anchors.push(['m-' + month.toLowerCase(), 'beat', scenes[0].id]);
    } else if (home) {
      fixed = folder === 'family' ? { home: home.id, family: home.family.slug } : { home: home.id };
      anchors = home.family.people.map(p => [p.id, 'member', p.id]);
    }
    if (fixed) target = tour(ctx, fixed);
  }

  const missing = route === '404';
  if (fixed) {
    label = 'Open the 3D tour';
    script = handoff(gallery, 'tour', fixed, anchors);
  } else if (!missing && !script) {
    script = `location.replace(${literal(target)});`;
  }
  const title = missing ? 'Page not found' : label;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Virtual Homes</title><meta name="robots" content="noindex, follow">
${script ? `<script data-cfasync="false">${script}</script>` : ''}</head>
<body><main>${missing ? '<h1>Page not found</h1>' : '<noscript><p>Enable JavaScript for the interactive 3D tour.</p></noscript>'}
<a href="${escape(target)}">${label}</a>${target !== gallery ? ` · <a href="${escape(gallery)}">Open the gallery</a>` : ''}</main></body></html>`;
}
