// Live indirect light, baked once from the current floor plan. R holds soft
// daylight from perimeter openings, G wall occlusion, B furniture occlusion,
// A the indoor mask. Direct sun still comes from the shadow map.
import { openingFrames } from './arch-plan.js';
import { perimeterEdges, unionBounds } from './house-geometry.js';
import { itemObb, sizeOf } from './room-geo.js';
import * as T from './vendor/three/three.module.min.js';

type Segment = { x: number; z: number; dx: number; dz: number; inv: number };
function segment([x,z]: number[], [x1,z1]: number[]): Segment {
  const dx = x1-x, dz = z1-z;
  return {x,z,dx,dz,inv:1/Math.max(.0001,dx*dx+dz*dz)};
}

// Intersect a straight path to the opening with the actual partition spans.
function crosses(x: number,z: number, dx: number,dz: number, s: Segment) {
  const det = dx*s.dz - dz*s.dx;
  if (Math.abs(det) < 1e-6) return false;
  const ax = s.x-x, az = s.z-z;
  const along = (ax*s.dz - az*s.dx)/det;
  const at = (ax*dz - az*dx)/det;
  return along > .001 && along < .995 && at > 0 && at < 1;
}

function partitionSpans(p: any): Segment[] {
  const line = segment(p.from, p.to);
  const len = 1/Math.sqrt(line.inv);
  const point = (d: number) => [line.x + d*line.dx/len, line.z + d*line.dz/len];
  const holes = (p.doors || []).slice();
  if (p.door != null) holes.push({at:p.door,w:p.doorW});
  const spans: Segment[] = [];
  let start = 0;
  for (const d of holes.sort((a,b) => a.at-b.at)) {
    const half = (d.w || p.doorW || .9)/2;
    if (d.at-half > start) spans.push(segment(point(start),point(d.at-half)));
    start = Math.max(start,d.at+half);
  }
  if (start < len) spans.push(segment(point(start),p.to));
  return spans;
}

const byte = (v: number) => Math.round(Math.max(0,Math.min(1,v))*255);
export function bakeDaylight(spec: any) {
  const levels = spec.levels.filter(l => l.footprint?.length);
  if (!levels.length) return;
  const b = unionBounds(levels.flatMap(l => l.footprint));
  const x0 = b.minX-1, z0 = b.minZ-1;
  const width = b.maxX-x0+1, depth = b.maxZ-z0+1;
  const nx = Math.min(196,Math.ceil(width*8)), nz = Math.min(196,Math.ceil(depth*8));
  // Each level has its own texture strip, including split-level plans.
  const bytes = new Uint8Array(nx*nz*4*levels.length);
  const floors = [];
  for (const [index,lv] of levels.entries()) {
    const y = lv.y || 0;
    floors.push(new T.Vector2(y,y+(lv.height || 2.8)));
    const edges = perimeterEdges(lv.footprint);
    const partitions = (lv.partitions||[]).filter(p=>p.from && p.to && p.style!=='glass').flatMap(partitionSpans);
    const walls = edges.map(e=>segment(e.a,e.b)).concat(partitions);
    const windows = openingFrames(lv,edges,spec).filter(w=>w.kind!=='garage' && (w.kind!=='door' || w.op.open || w.op._feature));
    const first = index*nx*nz;
    for (let j=0;j<nz;j++) for (let i=0;i<nx;i++) {
      const x=x0+width*(i+.5)/nx, z=z0+depth*(j+.5)/nz;
      if (!lv.footprint.some(r=>x>=r.x-.04 && x<=r.x+r.w+.04 && z>=r.z-.04 && z<=r.z+r.d+.04)) continue;
      let edge=1, energy=0;
      for (const w of walls) {
        const a=x-w.x,b=z-w.z,t=Math.max(0,Math.min(1,(a*w.dx+b*w.dz)*w.inv));
        edge=Math.min(edge,(a-t*w.dx)**2+(b-t*w.dz)**2);
      }
      for (const w of windows) {
        const dx=w.cx-x,dz=w.cz-z;
        const normal=dx*w.out[0]+dz*w.out[1];
        if (normal<=0 || normal>8) continue;
        const side=Math.max(0,Math.abs(dx*w.along[0]+dz*w.along[1])-w.w*.4);
        const d2=normal*normal+side*side;
        if (d2>64) continue;
        const source=Math.min(4,w.w*w.h*.82);
        const blocked=partitions.some(s=>crosses(x,z,dx,dz,s));
        energy+=source*(1-d2/64)*(blocked ? .07 : 1)/((1.5+d2)*(1+side*.45));
      }
      const k=4*(first+j*nx+i);
      bytes[k]=byte(1-Math.exp(-energy*1.45));
      bytes[k+1]=byte(Math.exp(-Math.sqrt(edge)*4.4));
      bytes[k+3]=255;
    }
    // Stamp oriented, feathered footprints, fading each toward the edge of
    // its own support. Never bake a second shadow for a wall hanging or rug.
    for (const room of lv.rooms||[]) for (const it of room.items||[]) {
      if ((it.y||0)>.08 || !/sofa|cupboard|chair|bench|bookcase|dresser|bed\b|table|couch|armoire|sideboard|vanity|cabinet|wardrobe|piano|desk|stand|stool|island|planter|loveseat|fridge|ottoman|shelving|chaise/.test(it.type)) continue;
      const o=itemObb(it), size=sizeOf(it.type,it);
      if (!o || !size || size.h<.24 || size.y0>.15) continue;
      const rad=Math.hypot(o.hw,o.hd)+.65, a=o.rot*Math.PI/180;
      const co=Math.cos(a),si=Math.sin(a);
      const ix=Math.max(0,Math.floor((o.cx-x0-rad)*nx/width)),jx=Math.min(nx,Math.ceil((o.cx-x0+rad)*nx/width));
      const iz=Math.max(0,Math.floor((o.cz-z0-rad)*nz/depth)),jz=Math.min(nz,Math.ceil((o.cz-z0+rad)*nz/depth));
      const gain = /table|chair|desk|bench|stool/.test(it.type) ? .48 : .87;
      for(let j=iz;j<jz;j++) for(let i=ix;i<jx;i++) {
        const x=x0+width*(i+.5)/nx-o.cx, z=z0+depth*(j+.5)/nz-o.cz;
        const dx=Math.max(0,Math.abs(co*x-si*z)-o.hw*.74), dz=Math.max(0,Math.abs(si*x+co*z)-o.hd*.74);
        const k=4*(first+j*nx+i)+2;
        bytes[k]=Math.max(bytes[k],byte(gain*Math.exp(-13*(dx*dx+dz*dz))));
      }
    }
  }
  return { bytes,nx,nz,floors,bounds:new T.Vector4(x0,z0,1/width,1/depth) };
}

// One tile for untextured furniture, including merged meshes without UVs.
// R contains curved wood fibres, G a woven thread pattern. Mips average to
// neutral grey so the fine detail disappears smoothly with distance.
function furnitureTile() {
  const side = 256, bytes = new Uint8Array(side*side*2);
  let seed = 137;
  const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296) - .5;
  const rows = Array.from({length:side},rand);
  const cols = Array.from({length:side},rand);
  const tau = Math.PI*2;
  for (let y=0; y<side; y++) for (let x=0; x<side; x++) {
    const s = x/side*tau, t = y/side*tau, k = 2*(y*side+x);
    const along = t + .048*Math.sin(s*2+t) + .013*Math.sin(s*5-t*3);
    const grain = rows[Math.floor(along/tau*side) & 255];
    bytes[k] = byte(.5+.15*Math.sin(13*along)+.09*Math.sin(37*along)+.45*grain+.14*rand());
    const thread = Math.sin(s*32)*Math.sin(t*32);
    bytes[k+1] = byte(.5+.18*thread+.2*(cols[x]+rows[y])+.38*rand());
  }
  const tile = new T.DataTexture(bytes,side,side,T.RGFormat);
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  tile.generateMipmaps = true;
  tile.minFilter = T.LinearMipmapLinearFilter;
  tile.magFilter = T.LinearFilter;
  tile.needsUpdate = true;
  return tile;
}

const surfaceDetail = /* glsl */`
  vec3 axis = abs(wn);
  vec2 plane = axis.y > max(axis.x,axis.z) ? wp.xz : (axis.x > axis.z ? wp.zy : wp.xy);
  vec2 grainUv = plane * mix(vec2(.65,1.4), vec2(3.), uCloth);
  vec2 grain = texture2D(uFibres, grainUv).rg - .5;
  float detail = mix(.56*grain.r, .46*grain.g, uCloth);
  reflectedLight.indirectDiffuse *= 1. + detail;
  reflectedLight.directDiffuse *= 1. + detail;
`;

const lighting = /* glsl */`
  vec3 wp = cameraPosition - vViewPosition * mat3(viewMatrix);
  vec3 wn = normal * mat3(viewMatrix);
  vec2 plan = (wp.xz - uPlan.xy) * uPlan.zw;
  vec4 field = vec4(0.);
  float level = 0.;
  float probeY = wp.y + wn.y*.06;
  if (min(plan.x,plan.y)>0. && max(plan.x,plan.y)<1.) {
    for (int i=0; i<LEVELS; ++i) {
      vec2 storey = uFloors[i];
      if (probeY > storey.x-.04 && probeY < storey.y+.04) {
        vec4 sampleLight = texture2D(uBounce, vec2(plan.x,(plan.y+float(i))/float(LEVELS)));
        if (sampleLight.a > field.a) {
          level = max(0.,wp.y-storey.x);
          field = sampleLight;
        }
      }
    }
  }
  float interior = field.a;
  float floorProximity = exp(-4.8*level);
  float blocked = .36*field.g*(.28+.72*abs(wn.y)) + .72*field.b*floorProximity;
  float skylight = field.r;
  vec3 indirect = mix(vec3(.86,.84,.82),vec3(.56,.54,.55) + vec3(1.03,1.22,1.44)*skylight, uDay);
  indirect *= 1. - blocked;
  indirect *= 1. - .22*floorProximity*(1.-abs(wn.y));
  reflectedLight.indirectDiffuse *= mix(vec3(1.),indirect,interior);
  reflectedLight.indirectSpecular *= mix(1.,.72+skylight*.7,interior);
  reflectedLight.directDiffuse *= 1. - .46*field.b*floorProximity;
  reflectedLight.directDiffuse *= mix(vec3(1.),vec3(1.13,1.04,.95),uDay*interior);
`;

// Patches live materials *after* batching so all objects in a merged mesh
// sample the same world-space light. No additions to the offline material kit.
export function daylight(scene: T.Scene, spec: any, colors: Record<string,number> = {}) {
  const data = bakeDaylight(spec);
  if (!data) return;
  const {nx,nz,bytes,floors,bounds} = data;
  const atlas = new T.DataTexture(bytes,nx,nz*floors.length);
  atlas.magFilter=atlas.minFilter=T.LinearFilter;
  atlas.needsUpdate=true;
  const uniforms = {uPlan:{value:bounds},uFloors:{value:floors},uBounce:{value:atlas},uDay:{value:1}};
  const saved = new Map<any,{compile:any;key:any}>();
  let tile: T.DataTexture | undefined, detailed = 0;
  for (const object of scene.children) {
    const ud=object.userData;
    if (!ud.generated || ud.world || ud.isRoof || ud.isHelper || ud.role==='site' || ud.role==='ground') continue;
    object.traverse((o:any)=>{
      if (!o.isMesh) return;
      for (const m of Array.isArray(o.material)?o.material:[o.material]) {
        if (!m?.isMeshStandardMaterial || m.transparent || m.userData.surface==='water' || saved.has(m)) continue;
        const compile = m.onBeforeCompile, key = m.customProgramCacheKey, original=key.call(m);
        const eligible = ud.role === 'item' && !ud.foliage && !m.map && m.metalness < .2 && m.roughness >= .5;
        const hex = eligible && m.color.getHex();
        const timber = eligible && (hex === colors.wood || /^role:wood/.test(m.name));
        const cloth = eligible && !timber && (hex === colors.fabric || hex === colors.fabric2 ||
          hex === colors.rug || /^role:(fabric|linen|rug)/.test(m.name) ||
          (m.roughness >= .86 && /sofa|bed|cushion|pillow|armchair|towel|rug|ottoman|curtain/.test(ud.itemType)));
        const detail = timber || cloth;
        if (detail) { tile ??= furnitureTile(); detailed++; }
        saved.set(m,{compile,key});
        m.customProgramCacheKey=()=>original+':bounce'+floors.length+(detail ? ':fibres' : '');
        m.onBeforeCompile=(shader:any,r:any)=>{
          compile.call(m,shader,r);
          Object.assign(shader.uniforms,uniforms);
          if (detail) {
            shader.uniforms.uFibres = { value:tile };
            shader.uniforms.uCloth = { value:cloth ? 1 : 0 };
            shader.fragmentShader = 'uniform sampler2D uFibres; uniform float uCloth;\n'+shader.fragmentShader;
          }
          shader.fragmentShader = '#define LEVELS '+floors.length+'\nuniform sampler2D uBounce; uniform vec4 uPlan; uniform vec2 uFloors[LEVELS]; uniform float uDay;\n' +
            shader.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n'+lighting+(detail ? surfaceDetail : ''));
        };
        m.needsUpdate=true;
      }
    });
  }
  return {
    count:saved.size, detailed,
    update(hour:string) { uniforms.uDay.value = hour === 'day' ? 1 : hour === 'golden' ? .6 : 0; },
    dispose() {
      for(const [m,{compile,key}] of saved){m.onBeforeCompile=compile;m.customProgramCacheKey=key;m.needsUpdate=true;}
      saved.clear();
      tile?.dispose();
      atlas.dispose();
    },
  };
}
