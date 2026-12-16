import * as THREE from './vendor/three/three.module.min.js';
import { css, ink, milk, Model, stations, type Station, type Theme } from './workplace-model.js';
import { roomFor } from './workplace-rooms.js';
import { createFinish } from './viewer-finish.js';
import { mountImmersive } from './immersive.js';

const paths = {
  desk: 'M3 4h18v12H3z M12 16v4 M7 20h10',
  table: 'M3 8h18v5H3z M5 13v6 M19 13v6 M8 8V5h8v3',
  studio: 'M4 20l1-5L16 4a3 3 0 0 1 4 4L9 19z M14 6l4 4 M5 15l4 4',
  server: 'M3 4h18v6H3z M3 14h18v6H3z M7 7h1 M7 17h1',
  left: 'M6 9a8 8 0 1 1 0 7 M6 4v5h5',
  right: 'M18 9a8 8 0 1 0 0 7 M18 4v5h-5',
  plus: 'M5 12h14 M12 5v14',
  minus: 'M5 12h14',
  reset: 'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5 M9 9h6v6H9z',
};
type Icon = keyof typeof paths;
type Point = { x: number; y: number };
const labels: Record<Station, string> = { desk: 'Desk', table: 'Team table', studio: 'Workshop', server: 'Server' };

const styles = `
.ci-workplace {
  position:relative; isolation:isolate; width:100%; height:100%; overflow:hidden;
  background:radial-gradient(ellipse at var(--center),#fffdf6 0%,#edf6f1 55%,#dbeae7 100%);
  color:#0a222e; font-family:Manrope,system-ui,sans-serif; pointer-events:auto;
}
.ci-workplace canvas { position:absolute; inset:0; width:100%; height:100%; display:block; touch-action:none; cursor:grab; }
.ci-workplace canvas:active { cursor:grabbing; }
.ci-workplace button {
  appearance:none; font:inherit; color:inherit; cursor:pointer; box-sizing:border-box; touch-action:manipulation;
  display:flex; gap:6px; align-items:center; justify-content:center; border:0; padding:0; background:none;
  -webkit-tap-highlight-color:transparent; min-width:0;
}
.ci-workplace button:focus-visible { outline:3px solid #005a6d; outline-offset:3px; box-shadow:0 0 0 3px white; }
.ci-workplace svg { width:18px; height:18px; fill:none; stroke:currentColor; stroke-width:1.9; stroke-linecap:round; stroke-linejoin:round; }
.ci-workplace .wp-pin {
  position:absolute; top:0; left:0; height:36px; padding:0 12px; border-radius:11px; white-space:nowrap;
  border:1px solid #15374422; background:#fffffc; font-size:13px; font-weight:750; line-height:1;
  box-shadow:0 3px 9px #12233729,0 1px 2px #12233730;
}
.ci-workplace .wp-pin svg { width:16px; height:16px; }
.ci-workplace .wp-pin::before { position:absolute; content:""; inset:-5px 0; }
.ci-workplace .wp-pin[aria-pressed=true] { background:#092e38; color:#fff; border-color:#90ffdb; }
.ci-workplace .wp-pin[aria-pressed=true] svg { color:#82f6d4; }
.ci-workplace .wp-leader {
  position:absolute; top:0; left:0; transform-origin:0 50%; pointer-events:none; height:2px;
  color:white; background:currentColor; filter:drop-shadow(0 1px 2px #071b2e88);
}
.ci-workplace .wp-leader::after {
  position:absolute; content:""; right:-5px; top:-4px; width:10px; height:10px;
  box-sizing:border-box; border:2px solid white; border-radius:100%; background:#0a363d;
}
.ci-workplace .wp-current { color:#82f6d4; }
.ci-workplace .wp-current::after { background:#82f6d4; box-shadow:0 0 0 5px #82f6d450; border-color:#043939; }
.ci-workplace .wp-tools {
  position:absolute; display:flex; border-radius:14px; background:#fffffc; border:1px solid #143c4921;
  box-shadow:0 3px 10px #192f3510;
}
.ci-workplace .wp-tools button { width:44px; height:44px; border-radius:13px; }
.ci-workplace .wp-tools[hidden], .ci-workplace .wp-leader[hidden] { display:none; }
.ci-workplace .wp-tools button:disabled { opacity:.32; cursor:default; }
.ci-workplace .wp-vr { position:absolute; right:16px; top:12px; min-height:40px; border-radius:12px; padding:0 12px; background:#143541; color:white; font-size:14px; font-weight:700; }
.ci-workplace.wp-small .wp-pin { font-size:12px; padding:0 9px; gap:4px; height:34px; }
.ci-workplace.wp-small .wp-pin svg { width:14px; height:14px; }
.ci-workplace.wp-small .wp-tools button { height:40px; width:42px; }
@media (hover:hover) {
  .ci-workplace .wp-tools button:enabled:hover, .ci-workplace .wp-pin[aria-pressed=false]:hover { background:#bff7e6; }
  .ci-workplace .wp-pin[aria-pressed=true]:hover { background:#085261; }
}
@media (prefers-reduced-motion:no-preference) {
  .ci-workplace button { transition:background-color .14s,color .14s; }
}
@media (forced-colors:active) {
  .ci-workplace .wp-pin[aria-pressed=true] { outline:3px solid Highlight; }
}
`;

function button(icon: Icon, label: string, action: () => void, signal: AbortSignal) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', label);
  btn.title = label;
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const path = document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',paths[icon]);
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.append(path);
  btn.append(svg);
  btn.addEventListener('click',action,{ signal });
  return btn;
}

const clamp = THREE.MathUtils.clamp;

// A small interactive overhead plan also works after a lost graphics context.
function drawPlan(canvas: HTMLCanvasElement, theme: Theme, w: number, h: number, deskOnRight: boolean) {
  const c = canvas.getContext('2d');
  if (!c) return;
  canvas.width = 2*w;
  canvas.height = 2*h;
  c.scale(w/250,h/200);
  function block(x: number,y: number,width: number,height: number,color: number,r = 5) {
    c!.fillStyle = css(color);
    c!.beginPath();
    c!.roundRect(x,y,width,height,r);
    c!.fill();
  }
  block(0,0,500,400,theme.trim,15);
  block(9,9,482,382,theme.floor,11);
  block(24,22,257,148,theme.wood);
  block(46,40,77,90,milk);
  for(let i=0;i<4;i++) block(136+i*28,45,23,59,[theme.second,theme.accent,ink,milk][i]);
  block(340,22,120,148,ink);
  for(let i=0;i<5;i++) {
    block(351,33+i*26,98,19,0x4a6069);
    block(430,39+i*26,8,8,0x82f6d4);
  }
  if (deskOnRight) c.transform(-1,0,0,1,500,0);
  block(24,225,175,90,theme.wood);
  block(68,233,96,12,ink);
  block(75,329,68,45,theme.accent,12);
  block(253,211,218,161,theme.rug,30);
  for(const x of [301,395]) for(const y of [215,333]) block(x,y,36,32,theme.second,9);
  block(270,249,182,81,milk,21);
}

export function mountWorkplace(host: HTMLElement, office: string, station: string,
                               onSelect: (station: string) => void) {
  const room = roomFor(office);
  const root = document.createElement('div');
  root.className = 'ci-workplace';
  root.setAttribute('role','group');
  root.setAttribute('aria-label',room.description + '. Choose a station.');
  const style = document.createElement('style');
  style.textContent = styles;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  const lifetime = new AbortController();
  const { signal } = lifetime;
  let selected = stations.find(id => station === id) ?? 'desk';
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,100);
  const ray = new THREE.Raycaster();
  let model: Model | undefined, renderer: THREE.WebGLRenderer | undefined;
  let finish: ReturnType<typeof createFinish>, vr: ReturnType<typeof mountImmersive>;
  let plan: HTMLCanvasElement | undefined;
  let yaw = .608, pitch = .551, zoom = 1;
  let frame = 0;
  let view = { yaw, pitch, zoom }, lastTick = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0;
  let left = 0, bottom = 0, centerX = 0;
  const pointers = new Map<number, Point>();
  const tools = document.createElement('div');
  tools.className = 'wp-tools';
  tools.setAttribute('role','group');
  tools.setAttribute('aria-label','View controls. Drag to orbit, pinch or scroll to zoom. Arrow keys rotate, plus and minus zoom, Home resets.');
  root.append(style,canvas);

  const pins = stations.map(id => {
    const label = labels[id];
    const pin = button(id,label,() => choose(id),signal);
    pin.className = 'wp-pin';
    pin.append(label);
    const line = document.createElement('span');
    line.className = 'wp-leader';
    line.setAttribute('aria-hidden','true');
    return { id, pin, line };
  });
  function mark() {
    for (const { id,pin,line } of pins) {
      pin.setAttribute('aria-pressed',String(id === selected));
      line.classList.toggle('wp-current',id === selected);
    }
  }
  mark();
  function select(key: string) {
    const id = stations.find(s => s === key);
    if (!id || signal.aborted || selected === id) return;
    selected = id;
    mark();
  }
  function choose(id: Station) {
    select(id);
    onSelect(id);
  }

  function schedule() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(render);
  }
  function move(dx = 0, dy = 0, factor = 1) {
    yaw = clamp(yaw + dx,.13,1.427);
    pitch = clamp(pitch + dy,.35,1.128);
    zoom = clamp(zoom*factor,.76,2.06);
    schedule();
  }
  function reset() {
    yaw = .608;
    pitch = .551;
    zoom = 1;
    schedule();
  }
  const turnLeft = button('left','Rotate left',() => move(-.21),signal);
  const turnRight = button('right','Rotate right',() => move(.21),signal);
  const minus = button('minus','Zoom out',() => move(0,0,1/1.18),signal);
  const plus = button('plus','Zoom in',() => move(0,0,1.18),signal);
  tools.append(turnLeft,turnRight,button('reset','Reset view',reset,signal),minus,plus);
  root.append(...pins.map(p=>p.line),...pins.map(p=>p.pin),tools);
  host.append(root);

  function layout(anchors: Record<Station,Point>) {
    const sizes = pins.map(({pin}) => [pin.offsetWidth,pin.offsetHeight]);
    const placed: {x:number; y:number; w:number; h:number}[] = [];
    if (!tools.hidden) {
      placed.push({ x:tools.offsetLeft+tools.offsetWidth/2, y:tools.offsetTop+tools.offsetHeight/2,
        w:tools.offsetWidth, h:tools.offsetHeight });
    }
    for (const [index,{id,pin,line}] of pins.entries()) {
      const [w,h] = sizes[index], anchor = anchors[id];
      const x = clamp(anchor.x,left+9,width-9), y = clamp(anchor.y,9,bottom-9);
      const cx = clamp(x,left+w/2+7,width-w/2-7);
      const gap = plan ? 0 : Math.max(29,Math.min(49,bottom*.088));
      // Keep all four controls operable even when foreshortening aligns two stations.
      const options = [0,-1,1,-2,2,-3,3].map(i => clamp(y-gap+i*(h+12),h/2+6,bottom-h/2-6));
      const cy = options.find(candidate => placed.every(p =>
        Math.abs(p.x-cx) > (p.w+w)/2+5 || Math.abs(p.y-candidate) >= (p.h+h)/2+10
      )) ?? options[0];
      placed.push({x:cx,y:cy,w,h});
      pin.style.transform = 'translate('+Math.round(cx-w/2)+'px,'+Math.round(cy-h/2)+'px)';
      line.hidden = !!plan || Math.abs(y-cy) < h/2;
      line.style.width = Math.hypot(x-cx,y-cy)+'px';
      line.style.transform = 'translate('+cx+'px,'+cy+'px) rotate('+Math.atan2(y-cy,x-cx)+'rad)';
    }
  }

  function render() {
    frame = 0;
    if (!width || !height || signal.aborted || vr?.active) return;
    const cx = centerX, cy = bottom/2;
    // Fit against the nearer edge so the panel never covers the default view.
    const w = 2*(cx-left), h = bottom;
    if (plan) {
      const pw = Math.min(w*.93,h*1.13), ph = pw*.8;
      Object.assign(plan.style,{ left:cx-pw/2+'px', top:cy-ph/2+'px', width:pw+'px', height:ph+'px' });
      const deskOnRight = office === 'dev-shop-unit';
      drawPlan(plan,room,pw,ph,deskOnRight);
      const direction = deskOnRight ? -1 : 1;
      layout({
        desk:{x:cx-direction*pw*.274,y:cy+ph*.18}, studio:{x:cx-pw*.196,y:cy-ph*.252},
        server:{x:cx+pw*.3,y:cy-ph*.252}, table:{x:cx+direction*pw*.224,y:cy+ph*.223},
      });
      return;
    }
    if (!model || !renderer) return;
    // Fit the rotated slab and both cutaway walls in the part of the viewport
    // left clear by the surrounding navigation and reading panel.
    // Follow repeated button and wheel inputs continuously. Touch and
    // pointer drags stay attached to the finger without inertial lag.
    const now = performance.now();
    const dt = lastTick ? Math.min(50, now-lastTick) : 16;
    const k = pointers.size || reducedMotion.matches ? 1 : 1-Math.exp(-dt/88);
    view.yaw += k*(yaw-view.yaw);
    view.pitch += k*(pitch-view.pitch);
    view.zoom += k*(zoom-view.zoom);
    if (Math.hypot(yaw-view.yaw, pitch-view.pitch, zoom-view.zoom) > .0005) {
      lastTick = now;
      schedule();
    } else {
      view = { yaw, pitch, zoom };
      lastTick = 0;
    }
    const sx = Math.sin(view.yaw), sz = Math.cos(view.yaw);
    const sy = Math.sin(view.pitch), horizontal = Math.cos(view.pitch);
    const span = 9.84*sz+7.84*sx;
    const rise = (9.84*sx+7.84*sz)*sy+4.37*horizontal;
    const scale = view.zoom*Math.min((w-24)/span,(h-20)/rise);
    camera.position.set(24*sx*horizontal,1.68+24*sy,24*sz*horizontal);
    camera.lookAt(0,1.68,0);
    camera.left = -cx/scale;
    camera.right = (width-cx)/scale;
    camera.top = cy/scale;
    camera.bottom = -(height-cy)/scale;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    try {
      if (!finish?.draw(model.scene,camera,'day')) renderer.render(model.scene,camera);
    } catch {
      fallback();
      return;
    }
    const anchors = {} as Record<Station,Point>;
    for(const id of stations) {
      const p = model.anchors[id].clone().project(camera);
      anchors[id] = {x:(p.x+1)*width/2, y:(1-p.y)*height/2};
    }
    layout(anchors);
    turnLeft.disabled = yaw <= .13;
    turnRight.disabled = yaw >= 1.427;
    minus.disabled = zoom <= .76;
    plus.disabled = zoom >= 2.06;
  }

  function resize() {
    if (vr?.active) return;
    width = root.clientWidth;
    height = root.clientHeight;
    const landscape = height < 470 && width > height;
    const mobile = width <= 800 && !landscape;
    left = mobile ? 0 : landscape ? 6 + .44*width : 20 + Math.min(355,.4*width);
    const available = width-left;
    // Ease the room toward the page center as space opens beside the panel.
    // With the panel below the model, the full screen stays centered.
    const shift = Math.min(left*.3, Math.max(0,available-480)*.09);
    centerX = left+available/2-shift;
    const small = available < 605 || height < 550;
    const edge = mobile ? Math.floor(height*.54) : height;
    bottom = Math.max(65,edge-(plan ? 0 : small ? 50 : 12));
    root.classList.toggle('wp-small',small);
    root.style.setProperty('--center', centerX+'px '+bottom/2+'px');
    tools.style.top = edge - (small ? 47 : 61)+'px';
    tools.style.left = small ? centerX - 106+'px' : width-241+'px';
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3400000/Math.max(1,width*height)));
    renderer?.setDrawingBufferSize(width,height,ratio);
    schedule();
  }

  function release() {
    vr?.dispose();
    vr = undefined;
    finish?.dispose();
    finish = undefined;
    model?.dispose();
    model = undefined;
    renderer?.dispose();
    if (renderer && !renderer.getContext().isContextLost()) renderer.forceContextLoss();
    renderer = undefined;
  }

  function fallback() {
    if (signal.aborted || plan) return;
    pointers.clear();
    plan = document.createElement('canvas');
    plan.setAttribute('role','img');
    plan.setAttribute('aria-label','Overhead station map. The 3D view is unavailable.');
    plan.style.pointerEvents = 'none';
    canvas.replaceWith(plan);
    tools.hidden = true;
    release();
    resize();
  }

  root.addEventListener('keydown', event => {
    if (plan || event.altKey || event.ctrlKey || event.metaKey) return;
    switch(event.key) {
      case 'ArrowLeft': move(-.16); break;
      case 'ArrowRight': move(.16); break;
      case 'ArrowUp': move(0,.1); break;
      case 'ArrowDown': move(0,-.1); break;
      case '+': case '=': move(0,0,1.18); break;
      case '-': move(0,0,1/1.18); break;
      case 'Home': reset(); break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
  },{signal});

  let start: Point | undefined;
  const coords = (e: PointerEvent) => ({ x:e.clientX, y:e.clientY });
  const distance = (a: Point,b: Point) => Math.hypot(a.x-b.x,a.y-b.y);
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    if (lastTick) ({yaw, pitch, zoom} = view);
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,coords(e));
    start = pointers.size === 1 ? coords(e) : undefined;
  },{signal});
  canvas.addEventListener('pointermove', e => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    const p = coords(e);
    if (start && distance(start,p) < 6) return;
    start = undefined;
    pointers.set(e.pointerId,p);
    if (pointers.size === 2) {
      const other = [...pointers.values()].find(q => q!==p)!;
      move(0,0,Math.max(4,distance(p,other))/Math.max(4,distance(old,other)));
    } else if (pointers.size === 1) {
      move((old.x-p.x)*.006,(p.y-old.y)*.006);
    }
  },{signal});
  canvas.addEventListener('pointerup', e => {
    if (!pointers.delete(e.pointerId) || !start || !model || distance(start,coords(e)) >= 6) return;
    start = undefined;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1, y:1-2*(e.clientY-r.top)/r.height},camera);
    const hit = ray.intersectObjects(model.targets,false)[0];
    const id = hit?.object.userData.stations[hit.instanceId];
    if (id) choose(id);
  },{signal});
  for(const name of ['pointercancel','lostpointercapture'] as const) {
    canvas.addEventListener(name, e => { pointers.delete(e.pointerId); },{signal});
  }
  canvas.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    move(0,0,Math.exp(clamp(-e.deltaY*(e.deltaMode ? .04 : .0015),-.4,.4)));
  },{passive:false,signal});

  try {
    const gl = canvas.getContext('webgl2',{alpha:true,antialias:true});
    if (!gl) fallback();
    else {
      renderer = new THREE.WebGLRenderer({ canvas, context:gl, alpha:true, antialias:true });
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      model = new Model(room);
      room.build(model);
      model.finish();
      if (!new URLSearchParams(location.search).get('no')?.split(',').includes('finish')) finish = createFinish(renderer,true);
      vr = mountImmersive({ host:root, camera, renderer, scene:model.scene, mode:'office', className:'wp-vr',
        onChange(active) { if (!active) resize(); } });
      canvas.addEventListener('webglcontextlost',fallback,{signal});
    }
  } catch {
    fallback();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(root);
  window.addEventListener('resize',resize,{signal});
  resize();
  function dispose() {
    if (signal.aborted) return;
    lifetime.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    pointers.clear();
    release();
    root.remove();
  }
  return Object.assign(dispose, { select });
}
