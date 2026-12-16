import { gold, ink, milk, Model, PI, teal, type Group, type Theme } from './workplace-model.js';
import { bench, books, desk, drawers, pendant, plant, server, shell, sides, table, windowBay } from './workplace-kit.js';

function art(m: Model, g: Group, x: number, y: number, w: number, h: number, color: number, variant: number) {
  const poster = m.group(g,x,y,.203);
  m.box(poster,ink,0,0,-.014,w+.046,h+.046,.059);
  m.box(poster,milk,0,0,0,w,h,.068);
  m.box(poster,color,0,0,.04,w*.89,h*.92,.025);
  if (variant%2) {
    m.drum(poster,gold,0,h*.095,.063,w*.344,.018).rotation.x = PI/2;
    m.box(poster,ink,0,-h*.166,.082,w*.89,h*.229,.021);
    m.box(poster,ink,0,0,-.014,w+.046,h+.046,.059);
  m.box(poster,milk,0,-h*.358,.064,w*.631,.028,.019);
  } else {
    for (let i=0;i<3;i++) m.box(poster, i===1 ? milk : ink, (i-1)*w*.207,0,.064, w*.161,h*.642,.021).rotation.z = -.24;
  }
}

function blueprints(m: Model, g: Group, x: number, z: number, yaw: number) {
  const p = m.group(g,x,.879,z,yaw);
  m.box(p,0x326395,0,0,0, .976,.024,.695);
  for (const s of sides) {
    m.box(p,milk,.378*s,.016,0,.012,.01,.53);
    m.box(p,milk,0,.016,.259*s,.76,.01,.013);
    m.drum(p,milk,s*.49,.051,0,.067,.702).rotation.x = PI/2;
  }
  m.box(p,milk,.098,.016,-.064,.019,.01,.384);
  m.box(p,milk,-.14,.016,0,.466,.01,.015);
  for(let i=0;i<5;i++) m.box(p,milk,.24,.017,-.184+.046*i,.122,.011,.008);
  m.box(p,gold,-.172,.035,.224,.426,.026,.026).rotation.y=-.21;
}

function tubes(m: Model, g: Group, x: number, z: number) {
  m.drum(g,m.theme.trim,x,.302,z,.242,.604);
  for (let i=0; i<6; i++) {
    const a = i*PI/3;
    const p = m.group(g,x+.146*Math.sin(a),.55,z+.146*Math.cos(a),a);
    p.rotation.x = i*.043;
    const h = .45+.295*Math.cos(i*4);
    m.drum(p,i%3 ? milk : 0xe9bf87,0,h/2,0,.061,h);
    m.drum(p,0x997248,0,h+.003,0,.042,.008);
  }
}

function stripLight(m: Model, g: Group, x: number, span: number, depth: number) {
  for (const s of sides) m.box(g,ink,x+s*span*.43,3.64,depth/2,.056,.055,depth+.08);
  m.box(g,ink,x,3.62,depth,span,.126,.179);
  m.box(g,0xfff6cd,x,3.55,depth,span-.1,.039,.153,'lit');
  m.halo(g,x,3.48,depth+.11,span*1.22,.97);
  m.halo(g,x,2.98,.345,span*1.23,1.89);
}

function cinema(m: Model) {
  const { west, back } = shell(m,'brick','boards');
  const { accent, second, trim } = m.theme;
  for (const x of [-2.36,0,2.36]) windowBay(m,west,x,1.91,3,'arch');
  const projection = m.group(back,-1.42,2.054,.281);
  m.box(projection,ink,0,0,0,4.32,2.58,.18);
  m.panel(projection,0,0,.094,4.08,2.32,(c,w,h) => {
    const sky = c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#ef697b');
    sky.addColorStop(1,'#ffdf83');
    c.fillStyle = sky;
    c.fillRect(0,0,w,h);
    c.fillStyle = '#fff3bf';
    c.beginPath();
    c.arc(w*.6,h*.46,h*.295,0,PI*2);
    c.fill();
    for (let i=0; i<3; i++) {
      c.fillStyle = ['#e36e53','#804261','#172d46'][i];
      c.beginPath();
      c.moveTo(0,h);
      for (let j=0;j<=10;j++) c.lineTo(w*j/10,h*(.52+i*.17+Math.sin(j*1.3+i*1.8)*.19));
      c.lineTo(w,h);
      c.fill();
    }
  },'window');
  for (const s of sides) {
    for (let j=0;j<5;j++) {
      const x = s*(2.11+j*.119);
      m.drum(projection,j%2 ? 0x9b1937 : accent,x,0,.079,.091,2.88,'cloth');
      m.drum(projection,gold,x,-.322,.079,.098,.079);
    }
    m.box(projection,gold,0,s*1.326,.06,4.29,.033,.06,'brass');
    m.halo(projection,0,s*1.245,.14,5.02,.664);
    for (let j=-8;j<=8;j++) m.box(projection,0xffe492,j*.255,s*1.247,.107,.073,.074,.036,'lit');
  }
  art(m,back,1.955,2.26,1.079,1.768,second,1);
  pendant(m,back,3.38,2.372,second);
  pendant(m,west,-2.37,1.06,trim);
  const g = m.station('studio',-1.06,-1.661,1.86);
  // Pair of upholstered screening seats and a two-reel projector cart.
  for (const x of [-1.87,-.873]) {
    m.shadow(g,x,.026,1.45,1.42);
    m.box(g,trim,x,.286,0,.91,.484,.953,'soft');
    m.box(g,accent,x,.529,-.092,.82,.245,.731,'cloth');
    m.box(g,accent,x,.808,.34,.921,.96,.274,'cloth').rotation.x = .104;
    m.box(g,0x991d35,x,.954,.492,.72,.538,.069,'cloth').rotation.x=.104;
    for(const s of sides) m.box(g,gold,x+s*.336,.94,.532,.022,.445,.025,'brass').rotation.x=.104;
    m.box(g,gold,x,.225,.482,.762,.029,.026,'brass');
    for (const s of sides) m.box(g,0x982336,x+s*.425,.627,-.095,.15,.41,.76,'soft');
  }
  bench(m,g,1.056,.824);
  m.box(g,trim,0,1.13,0,.802,.514,.512,'soft');
  for(let i=0;i<6;i++) m.box(g,ink,-.276+i*.059,1.117,.261,.033,.225,.013);
  m.drum(g,gold,.233,1.124,.266,.069,.029).rotation.x=PI/2;
  m.drum(g,ink,0,1.13,-.382,.192,.314).rotation.x = PI/2;
  for (const s of sides) {
    const r = m.group(g,s*.292,1.553,0);
    m.drum(r,ink,0,0,0,.281,.178).rotation.x = PI/2;
    m.ring(r,milk,0,0,.097,.253);
    for (let i=0;i<5;i++) m.drum(r,milk,.126*Math.cos(i*1.257),.126*Math.sin(i*1.257),.095,.052,.023).rotation.x = PI/2;
  }
  plant(m,g,1.658,0,-1.116,1.49,second);
  desk(m,-2.849,1.57,.35);
  const t = table(m,1.785,1.352,-.065,'long');
  const slate = m.group(t,.28,.883,.106,.24);
  m.box(slate,ink,0,0,0,.926,.039,.622);
  for (let i=-2;i<3;i++) m.box(slate,milk,i*.173,.027,-.222,.091,.018,.131).rotation.y = -.46;
  for (let i=0;i<2;i++) m.box(slate,milk,0,.026,.167*i,.768,.013,.019);
  m.drum(t,accent,-.61,1.024,-.213,.215,.314,'pot');
  for (let i=0;i<13;i++) m.ball(t,milk,-.61+.152*Math.cos(i*2.4),1.173+(i%3)*.042,-.213+.13*Math.sin(i*2.4),.121);
  server(m,3.597,-2.894,.035,'rack');
  plant(m,m.space(),4.135,0,2.593,1.24,trim);
}

function tools(m: Model, g: Group, x: number, width: number) {
  const p = m.group(g,x,2.074,.245);
  m.box(p,ink,0,0,0,width,1.518,.142);
  m.panel(p,0,0,.074,width-.09,1.427,(c,w,h) => {
    c.fillStyle = '#475660';
    c.fillRect(0,0,w,h);
    c.fillStyle = '#25303a';
    for (let i=8;i<w;i+=19) for(let j=8;j<h;j+=19) c.fillRect(i,j,5,5);
  });
  for (let i=0;i<7;i++) {
    const tool = m.group(p,width*(i-3)/8,.204,.123);
    if (i<3) {
      m.ring(tool,milk,0,.237,0,.114);
      m.box(tool,milk,0,-.123,0,.074,.534+i*.162,.05);
      m.box(tool,m.theme.accent,0,-.363-i*.093,0,.108,.32,.067,'soft');
    } else {
      m.box(tool,0xdf9b58,0,-.041,0,.07,.905,.072);
      m.box(tool,i%2 ? milk : gold,0,.298,0,.325,.152,.119,'soft');
    }
  }
}

function garage(m: Model) {
  const { west, back } = shell(m,'iron','pavers');
  const { accent, second } = m.theme;
  const door = m.group(west,-.008,1.638,.235);
  m.box(door,ink,0,0,0,5.484,3.28,.124);
  for (let i=0;i<8;i++) m.box(door,0xadbfc3,0,-1.416+i*.403,.086,5.27,.375,.119);
  const glass = windowBay(m,west,0,5.042,5);
  glass.scale.y = .321;
  glass.position.z = .421;
  m.drum(door,ink,0,1.786,0,.181,5.69).rotation.z = PI/2;
  stripLight(m,back,-1.92,4.616,1.118);
  tools(m,back,-2.244,3.972);
  const g = m.station('studio',-1.566,-1.497,1.64);
  drawers(m,g,-.653,-1.572,3.348,.891,.812,4,accent);
  m.box(g,m.theme.wood,-.653,.926,-1.572,3.58,.094,.94,'wood');
  for(const s of sides) {
    m.box(door,ink,s*2.596,0,.17,.068,3.2,.051);
    for(let i=0;i<7;i++) m.box(door,milk,s*2.496,-1.211+i*.402,.17,.23,.096,.024);
  }
  m.box(door,ink,0,-1.32,.217,.692,.086,.125,'slab');
  for (let i=0; i<3; i++) m.box(g,ink,-1.819+i*.326,1.123,-1.543,.261,.31,.415,'soft');
  // Long wheelbase, open crate, chain wheel and spokes.
  const bike = m.group(g,0,0,0,-.075);
  m.shadow(bike,0,0,4.535,1.5);
  for (const x of [-1.379,1.379]) {
    m.ring(bike,0x161e24,x,.534,0,.543);
    m.ring(bike,0xabb9c4,x,.534,0,.459);
    for (let i=0;i<8;i++) m.box(bike,0x939eab,x,.534,0,.014,.871,.018).rotation.z = i*PI/8;
    m.drum(bike,ink,x,.534,0,.095,.177).rotation.x = PI/2;
  }
  for (const [a,b,c,d] of [
    [-1.38,.534,-.88,1.161],[-1.38,.534,-.62,.39],[-.62,.39,-.94,1.326],
    [-.62,.39,-.072,1.05],[-.881,1.161,-.072,1.05],[-.18,.39,-.026,1.441],
    [-.62,.39,.87,.39],[.87,.39,1.265,.948],[1.265,.948,1.38,.534],
  ]) m.beam(bike,accent,[a,b,0],[c,d,0],.084);
  m.drum(bike,ink,-.62,.39,.076,.177,.075).rotation.x = PI/2;
  m.box(bike,ink,-.968,1.346,0,.417,.109,.253,'soft');
  m.box(bike,ink,-.034,1.485,0,.14,.078,.617);
  m.box(bike,second,.493,.734,0,.985,.515,.672,'soft');
  m.box(bike,ink,.493,.994,0,.894,.017,.57);
  m.box(bike,milk,.493,.753,.339,.515,.073,.012);
  // Leather cargo straps, hub caps, lamp and chain.
  for(const s of sides) {
    m.box(bike,0x95502f,.493+s*.341,.743,.342,.077,.487,.025);
    m.box(bike,gold,.493+s*.341,.833,.361,.094,.068,.014,'brass');
    m.drum(bike,accent,s*1.379,.534,.095,.065,.022).rotation.x=PI/2;
    m.beam(bike,ink,[-1.379,.534+s*.074,.117],[-.62,.39+s*.156,.117],.024);
  }
  m.ring(bike,milk,-.62,.39,.119,.119);
  m.ball(bike,0xffedab,1.29,1.012,0,.164);
  m.shadow(bike,-1.379,0,.92,.462);
  m.shadow(bike,1.379,0,.92,.462);
  for (let i=0; i<17; i++) m.box(g,i%2 ? ink : gold,-2.21+i*.277,.017,.578,.252,.014,.149).rotation.y = -.23;
  art(m,back,1.088,2.123,1.438,2.089,accent,0);
  desk(m,-2.801,1.794,.12,true);
  const t = table(m,1.81,1.212,.22,'work');
  m.box(t,0x265858,0,.872,0,1.564,.018,.972);
  for(let i=-6;i<=6;i++) m.box(t,0x519695,i*.116,.884,0,.009,.004,.911);
  for(let i=-4;i<=4;i++) m.box(t,0x519695,0,.884,i*.107,1.484,.004,.009);
  for (let i=0; i<5; i++) for(let j=0; j<3; j++) {
    m.drum(t,i%2 ? accent : second,-.305+i*.157,1.033,-.156+j*.16,.072,.31);
    m.drum(t,milk,-.305+i*.157,1.191,-.156+j*.16,.048,.014);
  }
  m.box(t,ink,1.117,1.081,.098,.529,.426,.725,'soft');
  m.box(t,0x9cfcd7,1.117,1.098,.462,.382,.188,.017,'lit');
  server(m,3.338,-2.929,-.03,'rack');
  plant(m,m.space(),4.06,0,-1.444,1.166,second);
}

function museum(m: Model) {
  const { back, west } = shell(m,'iron','pavers');
  const { accent, second, trim } = m.theme;
  windowBay(m,west,-.146,6.69,5,'glass');
  // Contrasting exhibition panels with a continuous route across them.
  const board = m.group(back,-1.04,1.961,.22);
  m.box(board,trim,0,0,0,6.565,3.392,.11);
  m.panel(board,0,0,.065,6.415,3.237,(c,w,h) => {
    c.fillStyle = '#372d71';
    c.fillRect(0,0,w,h);
    for (let i=0; i<6; i++) {
      c.fillStyle = ['#6f6acc','#edafd0','#ffb24e'][i%3];
      c.fillRect(36+i*125,58+i%2*55,100,h);
      c.fillStyle = '#372d71';
      c.beginPath();
      c.arc(86+i*125,197+i%2*55,37,PI,0);
      c.fill();
      c.fillRect(49+i*125,196+i%2*55,74,220);
    }
    c.strokeStyle = '#ffffd4';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(0,270);
    c.bezierCurveTo(290,0,442,390,768,100);
    c.stroke();
  });
  const g = m.station('studio',-1.593,-1.951,1.91);
  m.anchors.studio.x -= .42;
  for (const [x,r,h] of [[-1.798,.572,.59], [-.49,.525,.945], [.744,.474,.679]]) {
    m.shadow(g,x,-.238,1.96,1.89);
    m.drum(g,milk,x,h/2,-.238,r,h);
    m.drum(g,second,x,h-.057,-.238,r+.013,.036);
  }
  // Bronze label plates and pools of light under the gallery track.
  m.box(back,trim,-2.09,3.62,.482,4.27,.087,.243);
  for(const [x,h,r] of [[-1.798,.59,.572],[-.49,.945,.525],[.744,.679,.474]]) {
    m.drum(g,trim,x,.065,-.238,r+.018,.128);
    m.box(g,trim,x,h*.54,r-.231,.312,.13,.052);
    m.box(g,gold,x,h*.54,r-.197,.252,.082,.022,'brass');
    m.shadow(g,x,-.238,r*2,r*2,h+.005);
    m.drum(g,trim,x,3.473,-1.352,.126,.265).rotation.x=-.32;
    m.drum(g,0xffedba,x,3.343,-1.308,.105,.02,'lit').rotation.x=-.32;
    m.halo(g,x,2.82,-1.531,1.543,2.21);
  }
  const column = m.group(g,-1.798,.591,-.238);
  for (let i=0; i<12; i++) m.drum(column,0xdac6ac,.214*Math.sin(i*PI/6),.756,.214*Math.cos(i*PI/6),.078,1.341);
  for (const s of sides) {
    m.box(column,milk,0,.759+s*.695,0,.775,.127,.775);
    m.drum(column,milk,0,.759+s*.556,0,.355,.16);
  }
  const urn = m.group(g,-.49,.945,-.238);
  m.drum(urn,0xc45136,0,.103,0,.217,.206);
  m.ball(urn,0xe86f44,0,.457,0,.694,.781,.694);
  m.drum(urn,trim,0,.498,0,.356,.113);
  for(const s of sides) m.drum(urn,gold,0,.498+.064*s,0,.357,.02);
  for(let i=0;i<16;i++) m.ball(urn,gold,.356*Math.cos(i*PI/8),.498,.356*Math.sin(i*PI/8),.048);
  m.drum(urn,0xe86f44,0,.842,0,.174,.236);
  m.drum(urn,gold,0,.967,0,.245,.076);
  m.drum(urn,ink,0,1.01,0,.151,.014);
  for (const s of sides) m.ring(urn,gold,s*.296,.67,0,.166);
  const sculpture = m.group(g,.744,.679,-.238);
  m.box(sculpture,ink,0,.116,0,.32,.231,.32);
  m.ring(sculpture,second,0,.546,0,.417).rotation.y = -.4;
  m.ball(sculpture,accent,0,.539,0,.359);
  const devices = m.group(g,1.922,0,-.428,.19);
  bench(m,devices,1.267,.66);
  for(let i=0; i<3; i++) {
    const phone = m.group(devices,(i-1)*.385,1.16,0);
    phone.rotation.x = -.332;
    m.box(phone,ink,0,0,0,.314,.56,.073,'soft');
    m.box(phone,[accent,second,teal][i],0,0,.041,.264,.467,.018,'lit');
    m.box(phone,milk,0,-.074,.055,.167,.041,.012,'lit');
  }
  desk(m,2.092,1.226,.286);
  const t = table(m,-2.121,1.376,.14,'round');
  m.box(t,trim,0,.917,0,.62,.095,.91,'slab').rotation.y = .48;
  m.box(t,accent,0,.972,0,.525,.028,.798,'lit').rotation.y = .48;
  m.ball(t,gold,0,.998,0,.393,.013,.393);
  server(m,3.542,-2.894,0,'rack');
  plant(m,m.space(),4.087,0,-.528,1.628,accent);
  plant(m,m.space(),-4.083,0,2.958,1.126,milk);
  pendant(m,west,-2.503,1.68,second);
}

function printworks(m: Model) {
  const { back, west } = shell(m,'brick','pavers');
  const { accent, second } = m.theme;
  windowBay(m,west,.035,6.09,6,'glass');
  stripLight(m,back,-1.964,3.572,1.51);
  // Pin-up wall, flat files and a roll-fed plotter.
  m.box(back,0xc1a083,-1.418,2.15,.164,5.95,2.374,.059);
  const colors = [accent,second,0x167bb7,0xfa553d,gold,teal];
  for (let i=0;i<6;i++) {
    const x = -3.804+i*.957;
    art(m,back,x,2.458,.863,1.398,colors[i],i);
    for (let j=0;j<3;j++) m.box(back,colors[(i+j+1)%6],x+(j-1)*.268,1.452,.243,.216,.378,.027);
  }
  const g = m.station('studio',-1.765,-2.062,1.42);
  drawers(m,g,-1.27,-.838,2.145,.969,1.025,6,milk);
  const plotter = m.group(g,.908,0,.197);
  bench(m,plotter,2.639,.856,.831,ink);
  m.box(plotter,milk,0,1.144,0,2.64,.578,.872,'soft');
  m.box(plotter,ink,0,1.078,.431,2.245,.225,.048);
  m.drum(plotter,milk,0,1.405,-.292,.154,2.265).rotation.z = PI/2;
  const sheet = m.group(plotter,0,.757,.714);
  sheet.rotation.x = -.655;
  m.box(sheet,milk,0,0,0,1.913,.835,.034);
  for(let i=0;i<6;i++) m.box(sheet,colors[i],(i-2.5)*.287,0,.022,.265,.673,.012);
  for(const s of sides) {
    m.box(sheet,ink,s*.881,0,.021,.012,.774,.008);
    m.drum(plotter,ink,s*1.144,1.405,-.292,.118,.06).rotation.z=PI/2;
  }
  for(let i=0;i<6;i++) {
    m.box(sheet,colors[i],-.756+i*.112,-.36,.022,.082,.032,.012);
    m.box(plotter,colors[i],-.8+i*.325,1.438,.206,.31,.016,.159);
    m.drum(back,gold,-3.804+i*.957,3.09,.286,.036,.032).rotation.x=PI/2;
  }
  m.box(back,0xffdf97,3.04,2.532,1.707,3.21,.033,.061,'lit');
  m.halo(back,3.04,2.439,1.714,3.61,.615);
  tubes(m,g,-2.342,.399);
  tubes(m,g,2.722,-.014);
  // Gallery ledge and steel guardrail over the storage bay.
  m.box(back,ink,3.04,2.642,.963,3.335,.186,1.832);
  m.box(back,gold,3.04,3.51,1.807,3.335,.066,.066);
  for(let i=0;i<9;i++) m.box(back,ink,1.462+i*.391,3.11,1.806,.041,.815,.041);
  for(let i=0;i<5;i++) {
    m.box(back,i%2 ? milk : 0xbf8450,1.864+i*.561,2.977,.787,.546,.48,.693);
    m.box(back,ink,1.864+i*.561,2.996,1.14,.192,.058,.019);
  }
  server(m,3.365,-2.828,0,'shelf');
  desk(m,-2.775,1.646,.26);
  const t = table(m,1.527,1.304,.146,'long');
  for(let i=0;i<6;i++) {
    const swatch = m.group(t,-.327,.88+.008*i,.21,.32*i-.86);
    m.box(swatch,colors[i],0,0,-.327,.231,.007,.868);
  }
  for(let i=0;i<3;i++) {
    const h = .287+.116*i;
    m.box(t,colors[i],.23+i*.343,.86+h/2,.182,.316,h,.315);
    m.box(t,milk,.23+i*.343,.871+h/2,.343,.218,.095,.015);
  }
  pendant(m,west,-2.291,1.416,accent);
  plant(m,m.space(),4.06,0,.151,1.441,second);
}

function practice(m: Model) {
  const { west, back } = shell(m,'plaster','boards');
  for(const x of [-2.45,0,2.45]) windowBay(m,west,x,1.59,3,'sash');
  const { trim, wood } = m.theme;
  for (const x of [-3.698,1.629]) {
    m.box(back,wood,x,1.804,.322,1.509,3.393,.453);
    for(let j=0;j<6;j++) {
      m.box(back,0x744e38,x,.391+j*.54,.628,1.606,.07,.45,'wood');
      books(m,back,x-.626,.431+j*.54,.633,(j%3)+8);
    }
    for(const s of sides) m.box(back,wood,x+s*.781,1.852,.641,.099,3.428,.531);
    m.box(back,milk,x,3.574,.493,1.807,.161,.814);
  }
  m.box(back,wood,-1.041,2.345,.237,3.239,1.982,.12,'wood');
  m.panel(back,-1.041,2.345,.301,3.041,1.814,(c,w,h) => {
    c.fillStyle = '#315d79';
    c.fillRect(0,0,w,h);
    c.strokeStyle = '#b1d5db';
    c.lineWidth = 1;
    for(let i=0; i<w; i+=24) { c.strokeRect(i,0,24,h); c.strokeRect(0,i,w,24); }
    c.strokeStyle = '#fff4dd';
    c.lineWidth = 4;
    c.strokeRect(76,181,609,186);
    for(let i=0;i<7;i++) c.strokeRect(108+i*83,218,44,109);
    c.beginPath();
    c.moveTo(38,181); c.lineTo(382,49); c.lineTo(727,181); c.closePath(); c.stroke();
  });
  const g = m.station('studio',-1.067,-2.093,1.701);
  drawers(m,g,0,0,3.139,.86,1.336,6,wood);
  m.box(g,milk,0,.918,0,3.216,.103,1.436);
  // Architectural maquette with recessed glazing, cantilevered floors and trees.
  m.box(g,0x8ea777,0,1.002,0,2.959,.084,1.213);
  for(let i=0;i<2;i++) {
    const x = i*.28-.14, y = 1.214+i*.389;
    m.box(g,0x527480,x,y,0,1.818,.354,.874);
    for(let j=0;j<7;j++) m.box(g,milk,x-.898+j*.298,y,.423,.069,.354,.116);
    m.box(g,milk,x,y+.187,0,2.126,.084,1.078);
    for(let j=-1;j<=1;j++) m.box(g,milk,x+.907,y,.275*j,.092,.354,.049);
    m.box(g,0xf5b870,x,y+.141,.481,2.038,.022,.044,'lit');
  }
  for(const s of sides) {
    m.drum(g,wood,s*1.292,1.241,0,.033,.431);
    m.ball(g,0x568863,s*1.292,1.461,0,.335,.483,.335);
  }
  // A recessed roof garden with a glazed stair lantern.
  m.box(g,0x77945c,.442,1.843,-.067,1.06,.051,.57,'slab');
  m.box(g,0x487580,-.446,1.918,-.117,.384,.211,.536);
  m.box(g,milk,-.446,2.034,-.117,.438,.034,.597);
  for(let i=0;i<6;i++) m.ball(g,0x42745a,.04+i*.161,1.917,-.251,.159,.181,.149);
  for(let i=0;i<4;i++) m.box(g,milk,-.43+i*.221,1.054,.549,.151,.025,.09);
  tubes(m,g,-1.938,.096);
  desk(m,-3.225,1.456,1.284,true);
  const t = table(m,1.265,1.048,-.07,'round');
  blueprints(m,t,.011,-.024,.353);
  server(m,3.543,-2.833,0,'shelf');
  pendant(m,back,1.172,2.043,trim);
  plant(m,m.space(),3.88,0,.484,1.901,0xb86539);
  plant(m,m.space(),-4.1,0,3.04,.995,trim);
}

function florist(m: Model) {
  const { back, west } = shell(m,'panel','checks');
  const { accent, second, trim, wood } = m.theme;
  windowBay(m,west,0,6.58,4,'glass');
  for(let i=0; i<17; i++) {
    const x = (i-8)*.401, color = i%2 ? milk : trim;
    m.box(west,color,x,3.464,.631,.402,.085,1.035).rotation.x = .355;
    m.box(west,color,x,3.181,1.109,.4,.287,.093,'soft');
    m.drum(west,color,x,3.072,1.105,.2,.09).rotation.x = PI/2;
  }
  const g = m.station('studio',-1.681,-1.49,1.842);
  m.anchors.studio.x -= .86;
  for(const x of [-1.465,1.579]) {
    for(let j=0;j<3;j++) {
      m.box(g,wood,x,.418+j*.893,-1.681,1.478,.101,.559,'wood');
      for(const s of sides) m.beam(g,trim,[x+s*.531,.126+j*.893,-1.903],[x+s*.531,.37+j*.893,-1.496],.045);
      for(const s of sides) plant(m,g,x+s*.341,.47+j*.893,-1.714,.696,j%2 ? milk : second,j===1 || s===1);
    }
  }
  const wreath = m.group(g,0,2.271,-1.803);
  m.ring(wreath,trim,0,0,0,.946);
  m.ring(wreath,gold,0,0,.015,.738);
  for(const s of sides) {
    m.box(wreath,accent,s*.119,-1.068,.139,.12,.529,.036,'cloth').rotation.z=s*.33;
    m.ball(wreath,accent,s*.146,-.837,.188,.322,.183,.134).rotation.z=.32*s;
  }
  m.ball(wreath,gold,0,-.842,.232,.157);
  for(let i=0;i<24;i++) {
    const sprig = m.group(wreath);
    sprig.rotation.z = i*PI/12;
    m.ball(sprig,i%2 ? 0x91ad57 : 0x24624a,.886,0,.03,.22,.488,.211).rotation.z = -.63;
    if (i%3) m.ball(sprig,i%2 ? accent : milk,.862,.076,.139,.213);
  }
  bench(m,g,3.132,1.079);
  plant(m,g,-.847,.86,0,1.094,trim,true);
  for(let i=0;i<4;i++) {
    m.drum(g,[accent,second,trim,milk][i],.168+i*.244,.966,-.056,.121,.211);
    m.drum(g,ink,.168+i*.244,1.076,-.056,.051,.014);
  }
  for(let i=0;i<3;i++) plant(m,g,-2.244+i*.704,0,.636,1.01-i*.126, i%2 ? trim : milk,true);
  server(m,3.278,-2.839,0,'desk');
  art(m,back,3.219,2.604,1.529,1.389,accent,1);
  desk(m,-2.754,1.89,.13,true);
  const t = table(m,1.771,1.069,-.32,'round');
  m.anchors.table.y = 1.786;
  plant(m,t,0,.866,0,.84,milk,true);
  pendant(m,back,1.519,1.876,trim);
  plant(m,m.space(),3.832,0,-.893,1.627,second,true);
  plant(m,m.space(),4.058,0,.299,1.068,accent,true);
}

function joinery(m: Model) {
  const { west, back } = shell(m,'iron','pavers');
  const { accent, second, wood } = m.theme;
  windowBay(m,west,-1.894,3.059,3);
  // Lumber rack, including boards of different lengths on steel cantilevers.
  const rack = m.group(west,1.684,0,.17);
  for(const s of sides) m.box(rack,second,s*1.134,1.725,.11,.103,3.45,.162);
  for(let i=0; i<5; i++) {
    const y = .342+i*.646;
    for(const s of sides) m.box(rack,accent,s*1.134,y,.375,.109,.103,.808);
    for(let j=0;j<3;j++) m.box(rack,[wood,0xc87e44,0xeeb975][(i+j)%3],.02,y+.138+j*.155,.428,2.701+.305*Math.cos(i+j),.142,.454,'wood');
  }
  tools(m,back,-.829,3.892);
  stripLight(m,back,-.91,4.236,1.046);
  const g = m.station('studio',-1.079,-1.723,1.44);
  for(const s of sides) {
    const horse = m.group(g,s*1.342,0,0);
    m.shadow(horse,0,0,1.658,1.942);
    for(const t of sides) for(const u of sides) m.beam(horse,accent,[u*.182,0,t*.613],[u*.182,.88,t*.119],.109);
    m.box(horse,ink,0,.391,0,.542,.11,.871);
  }
  m.box(g,wood,0,.984,0,3.968,.224,1.306,'wood');
  for(let j=0;j<14;j++) {
    m.drum(g,0x81452a,-1.673+j*.245,1.109,.536,.038,.011);
    m.box(g,0xb16a39,-1.671+j*.245,.996,.656,.094,.114,.017);
  }
  m.box(g,ink,-.16,1.116,-.557,2.746,.029,.095);
  for(let i=0;i<28;i++) m.box(g,milk,-1.456+i*.097,1.134,-.552,.013,.009,i%5 ? .035 : .074);
  for(let i=0;i<4;i++) m.box(g,i%2 ? 0xc57542 : 0xefbd78,-.194,1.129,(i-1.5)*.207,2.772,.058,.191,'wood');
  m.box(g,second,1.484,1.041,.643,.48,.393,.191);
  m.drum(g,ink,1.484,1.014,.837,.058,.403).rotation.x = PI/2;
  m.drum(g,milk,1.484,1.014,1,.022,.53).rotation.z = .77;
  // Assembled sash leaning against the workshop wall.
  const sash = m.group(g,2.862,1.357,-1.286);
  sash.rotation.x = -.17;
  for(let i=-1;i<=1;i++) {
    m.box(sash,wood,i*.564,0,0,.095,2.756,.152);
    m.box(sash,wood,0,i*1.324,0,1.204,.113,.164);
  }
  for(let i=0;i<5;i++) {
    const h = 2.42+.424*Math.cos(i);
    m.box(g,wood,-2.796+i*.194,h/2,-1.179,.172,h,.205).rotation.z = -.18;
  }
  server(m,3.446,-2.864,.015,'rack');
  desk(m,-2.796,1.735,.121,true);
  const t = table(m,1.646,1.364,-.035,'work');
  blueprints(m,t,-.084,.085,-.154);
  m.ball(t,accent,.98,.981,.187,.536,.356,.486);
  m.drum(t,accent,.98,.91,.237,.306,.044);
  const stack = m.space(4.05,0,.846,PI/2);
  m.shadow(stack,0,0,4.21,1.465);
  for(let i=0;i<4;i++) {
    const p = m.group(stack,0,.072+i*.152,0,i%2 ? 0 : PI/2);
    for(let j=-1;j<=1;j++) m.box(p,i%2 ? wood : 0xc98143,0,0,j*(i%2 ? .274 : 1.081),i%2 ? 2.681 : .786,.137,.216,'wood');
  }
}

function courtyard(m: Model) {
  const { west, back } = shell(m,'timber','pavers');
  const { trim, accent, wood } = m.theme;
  windowBay(m,west,.026,6.881,4,'glass');
  windowBay(m,back,-2.019,4.894,3,'glass');
  const garden = m.space(-3.743,0,0);
  m.box(garden,0xbcb4a0,0,.217,0,1.26,.434,6.67);
  m.box(garden,0x76442e,0,.44,0,1.09,.025,6.501);
  for(const s of sides) m.box(garden,trim,.685,1.873,s*3.238,.137,3.754,.142);
  m.box(garden,trim,.685,3.676,0,.184,.162,6.723);
  for(let i=0;i<12;i++) m.box(garden,wood,0,3.77,-3.198+i*.576,1.942,.151,.157,'wood');
  m.shadow(garden,0,0,2.346,8.106);
  m.box(garden,trim,.616,.123,0,.074,.15,6.682);
  m.box(garden,wood,.613,.441,0,6.684,.071,.156,'wood').rotation.y=PI/2;
  for(let i=0;i<11;i++) {
    const z = -3.168+i*.576, y = 3.43+.142*Math.cos(i*PI/2.5);
    m.beam(garden,trim,[.731,y,z],[.731,3.43+.142*Math.cos((i+1)*PI/2.5),z+.576],.018);
    m.drum(garden,trim,.731,y-.028,z,.048,.123);
    m.drum(garden,0xffe598,.731,y-.135,z,.076,.132,'lit');
    m.halo(garden,.81,y-.145,z,.74,.71);
  }
  for(let i=0; i<9; i++) {
    plant(m,garden,.193,.176,-2.691+i*.67,.776,trim);
    if (i%3===0) {
      const tree = m.group(garden,-.047,.41,-2.627+i*.773);
      m.drum(tree,0x83582f,0,.962,0,.113,1.924);
      for(let j=0;j<8;j++) {
        const a = j*2.4;
        m.ball(tree,[0x47803e,0x8ebf39,0x50974d][j%3],.346*Math.cos(a),1.568+j*.129,.326*Math.sin(a),.97,1.038,.939);
      }
    }
  }
  const g = m.station('studio',-.946,-1.989,1.66);
  bench(m,g,3.217,1.276);
  for(let i=0;i<3;i++) {
    const tray = m.group(g,(i-1)*1.013,.862,0);
    m.box(tray,0xb16e47,0,.123,0,.947,.246,1.038,'soft');
    m.box(tray,0x744727,0,.249,0,.886,.02,.958);
    for(const s of sides) for(const t of sides) plant(m,tray,s*.217,.069,t*.228,.426+.19*i,0x744727);
    m.box(tray,trim,.294,.586,.368,.036,.669,.038);
    m.box(tray,milk,.294,.868,.368,.242,.161,.092);
    m.box(tray,accent,.294,.876,.419,.153,.079,.023,'lit');
  }
  const monitor = m.group(back,1.403,2.043,.21);
  m.box(monitor,ink,0,0,0,1.62,2.224,.136);
  m.panel(monitor,0,0,.074,1.512,2.102,(c,w,h) => {
    c.fillStyle = '#154946';
    c.fillRect(0,0,w,h);
    c.fillStyle='#72dfbb30';
    for(let i=0;i<w;i+=64) c.fillRect(i,0,3,h);
    for(let i=0;i<h;i+=64) c.fillRect(0,i,w,3);
    for (let i=0;i<3;i++) {
      c.strokeStyle = ['#82f6d4','#ffbe49','#b6ee82'][i];
      c.lineWidth = 17;
      c.beginPath();
      for(let j=0;j<26;j++) c.lineTo(64+j*25, h*(.163+i*.319)+83*Math.sin(j*.311+i)*Math.cos(j*.216));
      c.stroke();
    }
  });
  server(m,3.514,-2.788,0,'shelf');
  desk(m,-1.489,1.658,.036);
  const t = table(m,2.414,1.007,-.122,'round');
  plant(m,t,0,.86,0,.532,milk);
  plant(m,m.space(),4.044,0,-.854,1.395,accent);
}

type Room = Theme & { build: (m: Model) => void };
const rooms: Record<string, Room> = {
  'startup-loft': {
    build: cinema, description: 'Brick cinema loft with a projector, red screening seats and arched windows',
    wall: 0xac5c41, trim: 0x243843, floor: 0xba7950, wood: 0xedb271,
    accent: 0xda3545, second: 0xf5ae2b, rug: 0x196567, sky: 0xffb678,
  },
  'garage-lab': {
    build: garage, description: 'Converted garage with a cargo bike and battery testing bench',
    wall: 0x697f89, trim: 0x1d3a51, floor: 0xa4ada9, wood: 0xe6b471,
    accent: 0xf55822, second: 0xf8ba20, rug: 0x214760, sky: 0x87c6ed,
  },
  'dev-shop-unit': {
    build: museum, description: 'Museum guide studio with gallery plinths, exhibits and a mobile device lab',
    wall: 0x948ab6, trim: 0x33265a, floor: 0xd3c6b5, wood: 0xf2ddbe,
    accent: 0x7461d7, second: 0xffa52a, rug: 0x7469bd, sky: 0xb3bffa,
  },
  'agency-printworks': {
    build: printworks, description: 'Print studio with a wall of poster proofs, a plotter and packaging samples',
    wall: 0x494050, trim: 0x172737, floor: 0xc7b9ab, wood: 0xf1cf9b,
    accent: 0xf53779, second: 0x15c3b4, rug: 0x324677, sky: 0x8ae5ef,
  },
  'practice-townhouse': {
    build: practice, description: 'Townhouse architecture practice with drawing cabinets and a scale model',
    wall: 0xf2dfbf, trim: 0x31635e, floor: 0xaa7147, wood: 0x9a5531,
    accent: 0x137777, second: 0xcd7731, rug: 0x993748, sky: 0x9ac4e3,
  },
  'shop-backoffice': {
    build: florist, description: 'Florist’s workroom with a striped awning, bouquets and a wedding wreath',
    wall: 0xffdeca, trim: 0x277758, floor: 0xc1a79a, wood: 0xf0bd80,
    accent: 0xf3657a, second: 0xeb9258, rug: 0x74a68a, sky: 0xffcf99,
  },
  'contractor-yard': {
    build: joinery, description: 'Joinery workshop with lumber racks, a timber sash and a carpenter’s bench',
    wall: 0x3e636b, trim: 0x1e3742, floor: 0x948979, wood: 0xe0a469,
    accent: 0xffad04, second: 0x227990, rug: 0x334e55, sky: 0x9fcfdf,
  },
  'hub-courtyard': {
    build: courtyard, description: 'Garden sensor lab with an indoor grove, soil probes and a timber pergola',
    wall: 0xc9905b, trim: 0x174b46, floor: 0xb9bfa8, wood: 0xe7b37b,
    accent: 0x169775, second: 0xf8ac37, rug: 0x4d7361, sky: 0x83dbe1,
  },
};

export function roomFor(office: string) {
  return Object.hasOwn(rooms,office) ? rooms[office] : rooms['startup-loft'];
}
