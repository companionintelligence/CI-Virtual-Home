import { css, gold, ink, milk, mix, Model, PI, teal, type Group } from './workplace-model.js';
import { carpet, cladding, paving, type Cladding, type Flooring } from './workplace-finish.js';

export const sides = [-1, 1];
export const height = 3.8;

export function shell(m: Model, finish: Cladding, floor: Flooring) {
  const { wall, trim, wood, floor: base } = m.theme;
  const slab = m.space(), back = m.space(0, 0, -3.8), west = m.space(-4.8, 0, 0, PI/2);
  m.foundation(slab);
  m.box(slab, mix(trim,ink,.47), 0,-.34,0, 9.66,.19,7.66,'slab');
  m.box(slab, trim, 0,-.216,0, 9.77,.16,7.77);
  m.box(slab, 0xf1bd70, 0,-.141,0, 9.8,.037,7.8,'brass');
  m.box(slab, base, 0,-.065,0, 9.79,.12,7.79);
  m.panel(slab,0,0,0,9.78,7.78,(c,w,h) => paving(c,w,h,m.theme,floor),'floor',1024);
  for (const [g, length] of [[back,9.8], [west,7.8]] as const) {
    m.box(g, wall, 0,height/2,0, length,height,.2);
    m.box(g, trim, 0,height,0, length+.03,.1,.27);
    m.box(g, trim, 0,.095,.126, length,.19,.06);
    m.panel(g,0,1.9,.103,length,3.8,(c,w,h) => cladding(c,w,h,m.theme,finish));
    m.box(g,mix(wood,milk,.13),0,3.86,0,length+.025,.038,.251,'wood');
    m.box(g,mix(trim,ink,.3),0,3.715,.119,length,.072,.068);
    m.box(g,0xf2bc72,0,.204,.145,length,.026,.051,'brass');
    if (finish === 'iron' || finish === 'timber') {
      for (let i = -length/2+.15; i < length/2; i+=.23) {
        m.box(g, mix(wall,ink,.16), i,1.91,.114, .055,3.55,.033);
      }
    }
    if (finish === 'panel' || finish === 'plaster') {
      m.box(g, trim, 0,.56,.132, length,1.12,.08);
      m.box(g, mix(trim,milk,.19), 0,1.13,.17, length,.075,.12);
      for (let x = -length/2+.09; x < length/2; x+=.68) m.box(g, trim, x,.55,.19, .067,1.08,.055);
      m.box(g, milk, 0,3.64,.133, length,.15,.09);
      m.box(g, milk, 0,3.71,.16, length,.09,.18);
    }
    for (const sign of sides) m.box(g, trim, sign*(length/2-.09),1.9,.035, .192,3.78,.31);
  }
  return { west, back, slab };
}

export function windowBay(m: Model, g: Group, x: number, w: number, panes: number,
                          type: 'arch' | 'sash' | 'steel' | 'glass' = 'steel') {
  const { sky, wall, trim } = m.theme;
  const arch = type === 'arch', sash = type === 'sash', tall = type === 'glass';
  const h = tall ? 3.37 : 2.51, y = tall ? 1.88 : 2.13;
  const frame = sash ? milk : trim, z = .239;
  const bay = m.group(g, x,y,z);
  m.box(bay, mix(trim,ink,.55),0,0,-.058,w+.25,h+.26,.053);
  m.box(bay, frame, 0,0,0, w+.16,h+.16,.1);
  for (const s of sides) {
    m.box(bay,frame,s*(w/2+.032),0,.072,.074,h+.14,.085);
    m.box(bay,frame,0,s*(h/2+.031),.072,w+.14,.066,.085);
  }
  m.panel(bay, 0,0,.054, w,h, (c,width,hh) => {
    const grad = c.createLinearGradient(0,0,0,hh);
    grad.addColorStop(0,css(sky));
    grad.addColorStop(.65,'#fff8dc');
    grad.addColorStop(1,'#bce6da');
    c.fillStyle = grad;
    c.fillRect(0,0,width,hh);
    if (Math.abs(x) < 1) {
      c.fillStyle = '#fffce6';
      c.beginPath();
      c.arc(width*.67,hh*.37,hh*.13,0,2*PI);
      c.fill();
    }
    for (let k = 0; k < 2; k++) {
      c.fillStyle = k ? '#6f9fa542' : '#abc8d281';
      for (let i = 0; i < 15; i++) {
        const base = (k ? .83 : .65)+Math.sin(i*63.7+x+k)*.11;
        c.fillRect(i*width/15,base*hh,width/15+1,hh);
      }
    }
    // Hazy rooflines and trees behind a pair of diagonal glass reflections.
    for(let i=0;i<24;i++) {
      const u=width*i/23,v=hh*(.84+.052*Math.cos(i*1.73+x));
      c.fillStyle=i%2 ? '#55978e7d' : '#8cbb957f';
      c.beginPath(); c.arc(u,v,hh*(.046+.042*Math.sin(i*2)**2),0,PI*2); c.fill();
      c.fillStyle='#45747864'; c.fillRect(u-1,v,3,hh-v);
    }
    c.save();
    c.transform(1,0,-.42,1,0,0);
    c.fillStyle='#fffef12e';
    for(const u of [.28,.77,1.09]) {
      c.fillRect(width*u,0,width*.079,hh);
      c.fillRect(width*(u+.096),0,width*.022,hh);
    }
    c.restore();
    if (arch) {
      c.fillStyle = css(wall);
      c.strokeStyle = css(frame);
      c.lineWidth = width*.042;
      c.beginPath();
      c.moveTo(0,hh*.28);
      c.quadraticCurveTo(width/2,-hh*.23,width,hh*.28);
      c.lineTo(width,0);
      c.lineTo(0,0);
      c.closePath();
      c.fill();
      c.stroke();
    }
  }, 'window', w<2 ? 320 : 640);
  for (let i = 1; i < panes; i++) m.box(bay, frame, w*(i/panes-.5),0,.085, .044,h,.065);
  for (const k of tall ? [.29] : [-.2,.2]) m.box(bay, frame, 0,k*h,.09, w,.055,.075);
  m.box(bay, sash ? milk : m.theme.wood, 0,-h/2-.075,.08, w+.25,.12,.31,'wood');
  return bay;
}

export function pendant(m: Model, g: Group, x: number, length: number, color: number) {
  m.box(g, ink, x,3.68,length/2, .055,.055,length+.05);
  m.drum(g, ink, x,3.4,length, .022,.55);
  m.drum(g, gold, x,3.14,length, .092,.12);
  m.drum(g, color, x,2.99,length, .32,.24,'pot').rotation.x = PI;
  m.drum(g, 0xffedaa, x,2.865,length, .285,.022,'lit');
  m.ball(g, milk, x,2.84,length, .17);
  m.ring(g,gold,x,2.877,length,.329).rotation.x=PI/2;
  m.halo(g,x,2.849,length+.34,1.37,1.03);
  m.halo(g,x,.04,length,2.85,2.82,true);
}

export function plant(m: Model, g: Group, x: number, y: number, z: number, size: number, color = milk, flowers = false) {
  const p = m.group(g, x,y,z,Math.sin(3*x+6*y+z)*.57);
  p.scale.setScalar(size);
  m.shadow(p,0,0, .83,.83, .014);
  m.drum(p, color, 0,.2,0, .24,.4,'pot');
  m.drum(p, mix(color,ink,.35),0,.034,0,.184,.062);
  m.drum(p, gold,0,.35,0,.238,.027);
  m.drum(p, color, 0,.398,0, .258,.064);
  m.drum(p, 0x58372c, 0,.432,0, .218,.01);
  for (let i = 0; i < 11; i++) {
    const stem = m.group(p, 0,.43,0, 2.4*i);
    const h = .36+.19*Math.sin(i*2.9);
    const a = .28-.017*i;
    const blade = m.group(stem,a,h*.54,0);
    blade.rotation.set(0,i*.83,-.16-a*3.45,'ZYX');
    const span = h+.26;
    m.petal(blade,[0x14695a,0x89b83e,0x3a955c,0x309279][i%4],0,0,0,.205,span,.092);
    if (size>.88) m.petal(blade,0xb5cd6e,0,-.028,.043,.014,span*.77,.012);
    if (flowers) {
      m.beam(stem, 0x478149, [0,0,0], [a,h+.21,0], .025);
      const petal = [0xef3a57,0xff9f97,0xffc737,0xfff1ce][i%4];
      for (let j = 0; j < 5; j++) {
        const r = j*PI*.4;
        m.petal(stem,petal,a+.084*Math.cos(r),h+.21+.084*Math.sin(r),0,.132,.176,.102).rotation.z=r-PI/2;
      }
      m.petal(stem,gold,a,h+.21,.052,.115,.115,.086);
    }
  }
}

export function books(m: Model, g: Group, x: number, y: number, z: number, n: number) {
  const colors = [m.theme.second, milk, m.theme.accent, ink, gold, teal];
  for (let i = 0; i < n; i++) {
    const h = .32 + .11*Math.cos(i*5+x);
    m.box(g, colors[(i+Math.floor(y*8))%6], x+i*.125,y+h/2,z, .116,h,.28);
    m.box(g, gold,x+i*.125,y+.055,z+.141,.104,.014,.008,'brass');
    m.box(g, milk, x+i*.125,y+h*.69,z+.143, .07,.049,.012);
  }
}

export function drawers(m: Model, g: Group, x: number, z: number, w: number, h: number, d: number, n: number, color: number) {
  m.shadow(g,x,z,w*1.34,d*1.56);
  m.box(g, ink, x,h/2,z, w,h,d,'soft');
  const step = (h-.08)/n;
  for (let i = 0; i < n; i++) {
    const y = .06+(i+.5)*step;
    m.box(g, color, x,y,z+d/2, w-.035,step-.024,.053,color===m.theme.wood ? 'wood' : 'box');
    m.box(g, ink, x,y+.13*step,z+d/2+.03, w*.4,.037,.055);
    m.box(g, gold, x,y+.13*step,z+d/2+.063,w*.34,.023,.024,'brass');
  }
}

function chair(m: Model, parent: Group, x: number, z: number, yaw: number, color: number, style: 'task' | 'seat' | 'stool') {
  const g = m.group(parent, x,0,z, yaw);
  m.shadow(g, 0,0, 1.05,.93);
  if (style === 'task') {
    m.drum(g, ink, 0,.28,0, .055,.4);
    for (let i = 0; i < 5; i++) {
      const foot = m.group(g,0,0,0, i*2*PI/5);
      m.box(foot, ink, .16,.12,0, .34,.055,.065);
      m.ball(foot, ink, .31,.06,0, .105);
    }
    for (const s of sides) {
      m.box(g, ink, s*.293,.586,.041, .046,.15,.058);
      m.box(g, ink, s*.31,.67,0, .067,.06,.35,'soft');
    }
  } else {
    for (const s of sides) for (const t of sides) m.beam(g, ink, [s*.24,.015,t*.215], [s*.167,.46,t*.14], .05);
  }
  if (style === 'stool') {
    m.drum(g, color, 0,.495,0, .295,.1,'cloth');
    m.drum(g, gold,0,.441,0,.282,.025);
    m.ring(g, ink, 0,.176,0, .27).rotation.x = PI/2;
  } else {
    const task = style === 'task';
    m.box(g, color, 0,.495,0, .65,.135,.58,'cloth');
    m.box(g, ink, 0,.63,.277, .1,.39,.055);
    m.box(g, color, 0,task ? .92 : .81,.29, .642,task ? .62 : .36,.145,'cloth').rotation.x = .13;
    m.box(g,mix(color,ink,.35),0,.443,0,.64,.065,.57,'soft');
    m.box(g,mix(color,milk,.22),0,task ? 1.14 : .927,.39,.526,.016,.014);
    if (task) m.box(g, ink, 0,.89,.371, .46,.073,.043,'soft');
  }
}

export function bench(m: Model, g: Group, width: number, depth: number, top = .86, wood = m.theme.wood, legs = ink) {
  m.shadow(g, 0,0, width*1.46,depth*1.76);
  m.box(g, wood, 0,top-.065,0, width,.13,depth,wood===ink ? 'slab' : 'wood');
  m.box(g,mix(wood,ink,.53),0,top-.147,0,width-.146,.044,depth-.132,'slab');
  for (const x of sides) for(const z of sides) {
    const a=x*(width/2-.18), b=z*(depth/2-.14);
    m.shadow(g,a,b,.45,.39);
    m.box(g,gold,a,.069,b,.098,.043,.098,'brass');
  }
  for (const x of sides) {
    for (const z of sides) m.box(g, legs, x*(width/2-.18),top/2-.05,z*(depth/2-.14), .09,top-.1,.09);
    m.box(g, legs, x*(width/2-.18),.105,0, .09,.072,depth-.23);
  }
}

export function mug(m: Model, g: Group, x: number, y: number, z: number, color: number) {
  m.shadow(g,x,z,.36,.35,y+.007);
  m.drum(g, color, x,y+.105,z, .094,.21);
  m.drum(g, 0x593526, x,y+.212,z, .074,.005);
  m.ring(g, color, x+.094,y+.123,z, .063);
}

function display(m: Model, g: Group, x: number, y: number, z: number, angle: number, chart: boolean) {
  const screen = m.group(g, x,y,z, angle);
  m.shadow(screen,0,0,.85,.51,.008);
  m.box(screen, ink, 0,.025,0, .43,.05,.27,'slab');
  m.box(screen, ink, 0,.19,0, .075,.36,.065);
  m.box(screen, 0x162330, 0,.49,0, 1.06,.66,.074,'slab');
  m.box(screen, chart ? 0xdef1e6 : 0x274766, 0,.49,.04, .976,.572,.015,'lit');
  if (chart) {
    m.box(screen, m.theme.accent, -.31,.49,.05, .343,.57,.012,'lit');
    m.drum(screen, gold, -.19,.52,.063, .2,.018,'lit').rotation.x = PI/2;
    m.box(screen, m.theme.second, -.032,.41,.077, .262,.236,.012,'lit');
    for (let i=0; i<4; i++) m.box(screen, ink, .285,.66-i*.07,.065, .23,.024,.012,'lit');
  } else {
    for (let i=0; i<6; i++) {
      const w = .26+.23*Math.cos(i*1.9);
      m.box(screen, [0x82f6d4,0x76c7ff,0xffb96e][i%3], -.4+w*.5+.13*(i%2),.68-i*.071,.055, w,.029,.01,'lit');
    }
  }
}

export function desk(m: Model, x: number, z: number, yaw: number, single = false) {
  const g = m.station('desk', x,z, 1.69, yaw);
  const { accent, second } = m.theme;
  bench(m,g,3.16,1.15);
  drawers(m,g,-1.03,.015,.64,.732,.92,3, milk);
  display(m,g, single ? 0 : -.525,.86,-.249,.16,false);
  if (!single) display(m,g,.548,.86,-.222,-.18,true);
  else books(m,g,-1.15,.86,-.263,4);
  m.box(g, mix(m.theme.rug,ink,.51),.17,.865,.224,1.5,.01,.546,'slab');
  m.box(g, ink, 0,.89,.217, .735,.038,.258,'slab');
  for (let i=0;i<3;i++) for (let j=0;j<10;j++) {
    m.box(g,0x80949f,(j-4.5)*.064,.911,.15+i*.055,.051,.008,.039);
  }
  m.box(g,0x80949f,0,.911,.312,.26,.008,.031);
  m.ball(g, ink, .57,.901,.222, .128,.085,.191);
  m.box(g, second, -.996,.891,.25, .46,.053,.36).rotation.y = -.21;
  mug(m,g,1.044,.86,.265,accent);
  plant(m,g,1.292,.86,-.22,.46,milk);
  // Counterbalanced task lamp.
  m.drum(g, ink, -1.353,.895,-.04,.143,.07);
  m.beam(g, ink, [-1.353,.93,-.04],[-1.49,1.45,-.04],.043);
  m.beam(g, ink, [-1.49,1.45,-.04],[-1.21,1.75,.02],.043);
  m.drum(g, second, -1.166,1.677,.02,.161,.196,'pot').rotation.z = PI+.45;
  m.ball(g,gold,-1.49,1.45,-.04,.092);
  m.drum(g,0xffedb3,-1.12,1.587,.02,.146,.014,'lit').rotation.z=.45;
  m.halo(g,-1.05,.868,.097,1.23,.92,true);
  chair(m,g, .05,.965,.21,accent,'task');
}

export function table(m: Model, x: number, z: number, yaw: number, kind: 'round' | 'long' | 'work') {
  const g = m.station('table',x,z,1.19,yaw);
  const { accent, second, wood, rug } = m.theme;
  const round = kind === 'round', work = kind === 'work';
  if (round) {
    m.drum(g,rug,0,.01,0,1.868,.02);
    m.panel(g,0,.025,0,3.72,3.72,(c,w,h) => carpet(c,w,h,m.theme,true),'round',512);
    m.shadow(g,0,0,3.1,3.1);
    m.drum(g,ink,0,.08,0,.53,.093);
    m.drum(g,ink,0,.45,0,.169,.78);
    m.drum(g,gold,0,.702,0,1.055,.065);
    m.drum(g,wood,0,.799,0,1.119,.132,'wood');
    for (let i=0; i<5; i++) {
      const a = i*2*PI/5;
      chair(m,g, Math.sin(a)*1.31,Math.cos(a)*1.31,a, i%2 ? accent : second,'seat');
    }
  } else {
    if (!work) {
      m.box(g,rug,0,.01,0, 3.89,.019,3.28,'slab');
      m.panel(g,0,.023,0,3.847,3.23,(c,w,h) => carpet(c,w,h,m.theme,false),'floor',512);
    }
    bench(m,g,3.08,1.426);
    for (const s of sides) for (const t of sides) {
      chair(m,g,s*.793,t*1.047,t>0 ? -.08*s : PI+.08*s, t>0 ? accent : second, work ? 'stool' : 'seat');
    }
  }
  mug(m,g,-.71,.865,.348,second);
  mug(m,g,.68,.865,-.329,milk);
  return g;
}

export function server(m: Model, x: number, z: number, angle: number, kind: 'shelf' | 'desk' | 'rack') {
  const { trim, wood, accent } = m.theme;
  const g = m.station('server',x,z,1.68,angle);
  const rack = kind === 'rack';
  if (kind === 'desk') {
    bench(m,g,2.28,.928);
    m.box(g, milk, -.54,1.056,0, .865,.381,.635,'soft');
    m.box(g, ink, -.54,1.03,.318, .676,.103,.03);
    m.box(g, 0xfff9ee, -.54,1.002,.48, .589,.019,.32);
    m.box(g, 0xfff9ee, -.54,1.345,-.159, .624,.34,.024).rotation.x = -.18;
  } else {
    m.shadow(g,0,0,2.86,1.65);
    for (const s of sides) for (const t of sides) m.box(g,trim,s*.811,1.24,t*.381,.072,2.48,.072);
    for (const y of [.15,.81,1.86,2.44]) m.box(g,wood,0,y,0,1.712,.095,.82,'wood');
    books(m,g,-.61,1.91,0,6);
    m.box(g, accent,.431,2.109,0,.543,.392,.562,'soft');
    m.box(g, milk,.431,2.109,.287,.214,.09,.015);
    if (rack) {
      for (let i=0; i<3; i++) {
        m.box(g, ink,0,.3+i*.165,0,1.44,.145,.677,'slab');
        for (let j=0;j<6;j++) m.box(g, j%3 ? 0x82f6d4 : gold,.25+j*.067,.312+i*.165,.345,.027,.029,.014,'lit');
      }
    } else books(m,g,-.63,.2,0,10);
  }
  const core = m.group(g,kind === 'desk' ? .476 : .055,.86,.012);
  m.box(core,0x15252e,0,.373,0,.844,.74,.654,'soft');
  m.box(core,0x113344,0,.377,.328,.723,.606,.014,'soft');
  m.shadow(core,0,0,1.31,.85,.007);
  m.ring(core,0x82f6d4,0,.377,.348,.194,true);
  m.drum(core,milk,0,.377,.352,.049,.016,'lit').rotation.x = PI/2;
  for (let i=0;i<6;i++) m.box(core,0x68828a,.42,.356,-.17+i*.063,.01,.364,.024);
}
