// Composited at output resolution. All text fits inside portrait social safe areas.
export async function prepareTitles() {
  const u = (window as any).__uncloud;
  const { id, info, story, body, ease, labels, samples, wave } = u;
  const canvas = document.createElement('canvas');
  canvas.width = info.w; canvas.height = info.h;
  const g = canvas.getContext('2d')!;
  const load = async (url: string) => { const image = new Image(); image.src = url; await image.decode(); return image; };
  const logo = await load('./assets/brand/ci-logo-mark.svg');
  const face = new FontFace('Film', 'url(./assets/fonts/manrope-latin-var.woff2)', {weight:'300 800'});
  (document.fonts as FontFaceSet & {add(font: FontFace):void}).add(await face.load());
  const mint = '#82f6d4', white = '#fffef7', ink = '#071e28', glass = 'rgba(4,22,32,.93)';
  const rect = (x:number, y:number, width:number, height:number, fill:string, r=0) => {
    g.fillStyle = fill; g.beginPath(); g.roundRect(x,y,width,height,r); g.fill();
  };
  function line(s:string, x:number, y:number, size:number, color=white, weight=800, max=850) {
    g.font = weight + ' ' + size + 'px Film';
    if(g.measureText(s).width>max) throw Error('Caption exceeds safe area: ' + s);
    g.fillStyle=color; g.fillText(s,x,y);
  }
  function phrase(text:string, size:number, y:number) {
    g.font = '800 ' + size + 'px Film';
    const words = text.split(' '), span = (s: string[]) => g.measureText(s.join(' ')).width;
    let split = 0, best = Infinity;
    for (let i = 1; i < words.length; i++) {
      const width = Math.max(span(words.slice(0,i)),span(words.slice(i)));
      if(width < best) { best=width; split=i; }
    }
    const font = Math.min(size,Math.floor(size * 850 / best));
    line(words.slice(0,split).join(' '),82,y,font);
    line(words.slice(split).join(' '),82,y+font*1.14,font,mint);
  }
  // Rasterise the same original swans and shoreline used by the interactive camera.
  let background: HTMLImageElement, birds: HTMLImageElement;
  if (id==='lakecabin') {
    const svg = body.querySelector('svg'), group = svg.querySelector('[data-swans]');
    group.remove(); group.removeAttribute('transform'); group.querySelector('[data-tracking]').remove();
    const raster = (markup:string) => load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="376" viewBox="0 0 320 94">' + markup + '</svg>'));
    background = await raster('<rect width="320" height="94" fill="#fab780"/><rect y="45" width="320" height="49" fill="#206b78"/>' + svg.innerHTML);
    birds = await raster(group.outerHTML);
  }
  function action(t:number) {
    const y = 1110, x = 82, width=836;
    if(id === 'aurora') {
      rect(x,y,width,122,glass,28);
      const f = ease(2.5,3.75,t);
      line('Movie night',x+32,y+76,46);
      line(Math.round(100-90*f) + '%',x+500,y+76,46,mint);
      rect(x+660,y+27,140,68,f>.5?mint:'#99a4a7',34);
      rect(x+670+72*ease(2.5,2.82,t),y+37,48,48,ink,24);
    } else if(id==='lakecabin') {
      rect(x,y-80,width,272,glass,21);
      const f=ease(2,9.7,t), px=116+456*f;
      g.save(); g.beginPath(); g.roundRect(x+10,y-70,816,252,14);g.clip();
      g.drawImage(background,x+10,y-70,816,252);
      g.drawImage(birds,px,y-70,816,252);
      if(t>3.35) {
        g.lineWidth=5; g.strokeStyle=mint;
        g.strokeRect(px+2,y+56,110,112); g.strokeRect(px+140,y+38,90,105);
      }
      rect(x+27,y-55,285,50,glass,10);
      line(t>3.35?'2 birds detected':'Lake camera',x+45,y-19,32,white,700);
      g.restore();
    } else if(id==='mesamariposa') {
      rect(x,y-54,width,192,glass,24);
      const cut=ease(2.55,3.78,t);
      line('Trim start',x+25,y+2,39);
      line((cut).toFixed(1)+' s',x+674,y+2,39,mint);
      for(let k=0;k<wave.length;k++) {
        const h=Math.max(4,115*Math.sqrt(wave[k]));
        rect(x+34+k*8,y+67-h/2,5,h,k<16*cut?'#687f87':mint,2);
      }
      rect(x+29+128*cut,y+20,12,94,'#ffca5e',5);
      if(t>3.8)rect(x+34+128+128*Math.min(t-3.8,5),y+20,6,94,white,3);
    } else if(id==='studio-loft') {
      rect(x,y+8,width,116,glass,24);
      const active=t<4.5?0:t<6.5?1:2;
      samples.forEach((label:string,k:number)=>{
        const left=x+22+k*268;
        if(k===active)rect(left,y+23,253,86,white,15);
        rect(left+19,y+48,36,36,['#eddcab','#d08035','#7bc6c9'][k],18);
        line(label,left+73,y+81,43,k===active?ink:white);
      });
    } else {
      const typed = [2.5,2.66,2.77,3.05,3.19,3.43].filter(s=>t>=s).length;
      rect(x,y-30,width,239,glass,24);
      rect(x+18,y-12,width-36,77,white,15);
      g.strokeStyle=ink;g.lineWidth=5;g.beginPath();g.arc(x+66,y+22,14,0,Math.PI*2);g.stroke();
      g.beginPath();g.moveTo(x+77,y+33);g.lineTo(x+93,y+49);g.stroke();
      line('tuning'.slice(0,typed)+(typed<6?'|':''),x+112,y+43,44,ink);
      if (t>3.5) labels.forEach((s:string,i:number)=>{
        line('Piano tuning',x+38,y+125+i*58,39,i?white:mint,700);
        line(s,x+482,y+125+i*58,39,i?white:mint,700);
      });
    }
  }
  u.frame = (i:number) => {
    const t=i/info.fps;
    g.drawImage(u.draw(i),0,0);
    g.save();g.scale(info.w/1080,info.h/1920);
    const grad=g.createLinearGradient(0,0,0,1920);
    grad.addColorStop(0,'rgba(2,14,23,.9)');grad.addColorStop(.145,'rgba(2,14,23,.68)');grad.addColorStop(.27,'rgba(2,14,23,0)');
    grad.addColorStop(.49,'rgba(2,14,23,0)');grad.addColorStop(.71,'rgba(2,14,23,.86)');grad.addColorStop(.9,'#031923');
    g.fillStyle=grad;g.fillRect(0,0,1080,1920);
    if(t<2.5 || t>=9) {
      g.drawImage(logo,61,153,125,125);
      line(t<2.5?'UNCLOUD STORIES':'Companion Intelligence',188,231,45,white,800);
    } else {
      line(story.app,82,218,74);
      line('An alternative to ' + story.alternative,84,285,45,mint,700);
    }
    if(t<2.5) {
      g.translate(0,28*(1-ease(0,.42,t)));
      phrase(story.question,96,1320);
    } else if(t<9) {
      g.translate(0,32*(1-ease(2.5,2.84,t)));
      action(t);
      if(t<6.5) {
        line(story.action,82,1430,68);
        line(id==='studio-loft'?'Illustrated samples':'Interactive demo',84,1502,40,mint,700);
      } else phrase(id==='seraphine' ? 'Last tuned on '+ labels[0]+'.' : story.payoff,74,1417);
    } else {
      g.translate(0,26*(1-ease(9,9.4,t)));
      line('Companion Core',82,1315,92);
      line('Your own server at home.',83,1398,56,white,650);
      line('Get it at ci.computer',82,1522,64,mint);
    }
    g.restore();
    return canvas.toDataURL('image/jpeg', .965).split(',')[1];
  };
}
