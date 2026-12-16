// Small, deterministic paint passes. All dimensions here are texture pixels.
// No image loads, retained scratch canvases or renderer-specific shader hooks.
import type { Theme } from './workplace-model.js';

type Brush = CanvasRenderingContext2D;
export type Cladding = 'brick' | 'iron' | 'plaster' | 'timber' | 'panel';
export type Flooring = 'pavers' | 'boards' | 'checks';
const hex = (v: number) => '#' + v.toString(16).padStart(6,'0');
const tau = Math.PI*2;

function sequence(seed: number) {
  return () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);
}

function wash(c: Brush, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(x,y,w,h);
}

function glow(c: Brush, x: number, y: number, rx: number, ry: number, color: string) {
  c.save();
  c.translate(x,y);
  c.scale(rx,ry);
  const g = c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);
  g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle = g;
  c.fillRect(-1,-1,2,2);
  c.restore();
}

function flecks(c: Brush, w: number, h: number, n: number, size: number) {
  const rand = sequence(394);
  for (const col of ['#fff7da40','#38203428']) {
    c.fillStyle = col;
    for (let i=0;i<n;i++) c.fillRect(rand()*w,rand()*h,rand()*size+.4,rand()*size+.4);
  }
}

// Long sweeping growth rings, fine interrupted pores and a few eyes.
export function veneer(c: Brush, w: number, h: number) {
  const rand = sequence(657);
  wash(c,0,0,w,h,'#fffaf2');
  for (let j=0;j<5;j++) {
    const y = j*h/5, knot = (.13+.74*rand())*w;
    wash(c,0,y,w,h/5,j%2 ? '#852c0612' : '#7c240505');
    for (let i=-3;i<33;i++) {
      const v = (i+.5*rand())/30;
      c.strokeStyle = i%4 ? '#7334111c' : '#69240030';
      c.lineWidth = rand()*1.6+.45;
      c.beginPath();
      for (let x=0;x<=w;x+=4) {
        const u = (x-knot)/w;
        const bow = Math.sin(u*9+v*3)*.06 + Math.exp(-u*u*115)*(.54-v)*.49;
        c.lineTo(x,y+(v+bow)*h/5);
      }
      c.stroke();
    }
    if (j%2) glow(c,knot,y+h*.11,24,4,'#6a270360');
    wash(c,0,y,w,1,'#7f391428');
    wash(c,0,y+1,w,1,'#ffffffa3');
  }
  for(let i=0;i<3200;i++) wash(c,rand()*w,rand()*h,2+rand()*27,.95,i%2 ? '#7733141e' : '#ffffff83');
}

export function linen(c: Brush, w: number, h: number) {
  wash(c,0,0,w,h,'#fffdf6');
  for(let i=0;i<w;i+=4) {
    wash(c,i,0,1,h,'#392d4940');
    wash(c,0,i,w,1,'#60302a35');
    for(let j=0;j<h;j+=8) wash(c,i,j+i%8,3,2,'#21163035');
  }
  flecks(c,w,h,2300,2);
}

export function carpet(c: Brush,w: number,h: number,t: Theme,round: boolean) {
  wash(c,0,0,w,h,hex(t.rug));
  c.save();
  c.translate(w/2,h/2);
  const edge = (inset: number, line: number, color: string) => {
    c.strokeStyle = color;
    c.lineWidth = line;
    c.beginPath();
    if (round) c.arc(0,0,w/2-inset,0,tau);
    else c.rect(inset-w/2,inset-h/2,w-inset*2,h-inset*2);
    c.stroke();
  };
  for (const k of [7,22,66,74]) edge(k,k===22 ? 6 : 3,'#ffefcaad');
  const n = round ? 56 : 1;
  for(let i=0;i<n;i++) {
    c.save();
    c.rotate(i*tau/n);
    for(let side=0;side<(round ? 1 : 4);side++) {
      const length = side%2 ? h : w, depth = side%2 ? w : h;
      const count = round ? 1 : Math.floor((length-88)/38);
      for(let k=0;k<count;k++) {
        c.save();
        c.translate(((k+.5)/count-.5)*(length-88),44-depth/2);
        c.rotate(Math.PI/4);
        wash(c,-10,-10,20,20,(i+k)%2 ? '#ffdc8dbf' : '#fff6e0d8');
        wash(c,-5,-5,10,10,hex(t.rug));
        c.restore();
      }
      c.rotate(Math.PI/2);
    }
    c.restore();
  }
  c.restore();
  for(let i=0;i<w+h;i+=6) {
    c.strokeStyle = '#fff6d81a';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(i,0); c.lineTo(i-h,h); c.stroke();
  }
  for(let i=0;i<h;i+=3) wash(c,0,i,w,1,'#28193128');
  flecks(c,w,h,11000,2);
}

export function paving(c: Brush,w: number,h: number,t: Theme,kind: Flooring) {
  const boards = kind==='boards', checks = kind==='checks';
  const dx = w/(boards ? 3 : checks ? 15 : 9), dy = h/(boards ? 22 : checks ? 12 : 7);
  const rand = sequence(412);
  wash(c,0,0,w,h,hex(t.floor));
  wash(c,0,0,w,h,'#32172573');
  const grain = document.createElement('canvas');
  if (boards) {
    grain.width = 512; grain.height = 256;
    veneer(grain.getContext('2d')!,512,256);
  }
  for(let j=0;j<h/dy;j++) for(let i=-1;i<w/dx;i++) {
    const x = (i+(boards ? (j*7%5)/5 : 0))*dx, y = j*dy;
    wash(c,x,y,dx-1,dy-1,checks && (i+j)%2 ? '#ffefdc' : hex(t.floor));
    c.globalAlpha = rand()*.135;
    wash(c,x,y,dx-1,dy-1,rand()<.52 ? '#582522' : '#fff6c6');
    c.globalAlpha = 1;
    if (boards) {
      c.globalCompositeOperation = 'multiply';
      c.drawImage(grain,0,(j+i+1)%5*51,512,51,x,y,dx,dy);
      c.globalCompositeOperation = 'source-over';
    }
    wash(c,x,y,dx-1,1.4,'#fffde148');
    wash(c,x,y,1.2,dy-1,'#fffde144');
    wash(c,x,y+dy-2,dx,1,'#42162b2b');
    if (checks) {
      c.save(); c.translate(x,y); c.rotate(Math.PI/4);
      wash(c,-6,-6,12,12,hex(t.trim));
      c.restore();
    }
  }
  flecks(c,w,h,boards ? 6000 : 18000,boards ? 1 : 2.1);
  // Soft daylight through the west glazing. Keep the spill inside the floor.
  c.save();
  c.transform(1,.38,0,1,0,0);
  const light = c.createLinearGradient(0,0,w*.77,0);
  light.addColorStop(0,'#ffffe900');
  light.addColorStop(.32,'#fff4c45c');
  light.addColorStop(1,'#ffcf8500');
  c.fillStyle = light;
  for(let j=0;j<7;j++) {
    const y = h*(.055+j*.124);
    c.fillRect(w*.06,y,w*.207,h*.113);
    c.fillRect(w*.277,y,w*.5,h*.113);
  }
  c.restore();
  const fall = c.createLinearGradient(0,0,0,h);
  fall.addColorStop(0,'#29132eb3'); fall.addColorStop(.28,'#41233b33'); fall.addColorStop(1,'#39132800');
  c.fillStyle = fall; c.fillRect(0,0,w,h);
  const west = c.createLinearGradient(0,0,w*.18,0);
  west.addColorStop(0,'#1f172da6'); west.addColorStop(1,'#26213200');
  c.fillStyle = west; c.fillRect(0,0,w,h);
}

export function cladding(c: Brush,w: number,h: number,t: Theme,kind: Cladding) {
  wash(c,0,0,w,h,hex(t.wall));
  const rand = sequence(900);
  if (kind==='brick') {
    wash(c,0,0,w,h,'#ffebc548');
    const d = h/20;
    for(let j=0;j<20;j++) for(let i=-1;i<w/(2*d);i++) {
      const x=(i*2+j%2)*d,y=j*d;
      wash(c,x,y,d*2-1.6,d-1.5,hex(t.wall));
      c.globalAlpha=rand()*.21;
      wash(c,x,y,d*2-1.6,d-1.5,rand()<.7 ? '#311327' : '#ffeeb7');
      c.globalAlpha=1;
      wash(c,x,y,d*2-1.6,1.8,'#fffbd22b');
      wash(c,x,y+d-3,d*2-1.6,2,'#2d102948');
    }
  }
  if (kind==='timber') {
    c.save(); c.translate(w,0); c.rotate(Math.PI/2);
    c.globalCompositeOperation='multiply';
    veneer(c,h,w);
    c.restore();
  }
  flecks(c,w,h,9000,1.6);
  const g = c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#26112891'); g.addColorStop(.18,'#ffffff00');
  g.addColorStop(.53,'#ffcb870a'); g.addColorStop(1,'#1a132ea8');
  c.fillStyle=g; c.fillRect(0,0,w,h);
  glow(c,w*.27,h*.34,w*.49,h*.64,'#ffe4ac42');
  for(const x of [0,w]) glow(c,x,h*.66,w*.19,h*1.18,'#24153588');
}
