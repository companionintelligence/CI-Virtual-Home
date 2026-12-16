// Lake Cabin's north water plane (world.ts). All event geometry uses this
// plane as its local XZ datum. The existing lake material is shared by the pond.
export const lakeLevel = -.28;

// Mirror just the silhouette. Project the virtual image onto the surface
// along the eye ray, so it isn't clipped by the shallow lake floor.
export function reflections(T: any, pair: any[], clock: { value: number }) {
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { seconds: clock, level: { value: lakeLevel + .006 } },
    vertexShader: `
      #include <morphtarget_pars_vertex>
      uniform float level;
      varying float height;
      void main() {
        #include <begin_vertex>
        #include <morphtarget_vertex>
        vec3 p = (modelMatrix * vec4(transformed, 1.)).xyz;
        height = p.y - level;
        p.y = level - height;
        float eye = max(.01, cameraPosition.y - level);
        vec3 surface = mix(cameraPosition, p, eye / (eye + max(0., height)));
        gl_Position = projectionMatrix * viewMatrix * vec4(surface, 1.);
      }`,
    fragmentShader: `
      uniform float seconds;
      varying float height;
      void main() {
        if (height <= 0.) discard;
        float phase = height * 109. + .025 * gl_FragCoord.x;
        float wave = sin(phase - 2.4 * seconds + sin(phase * .38 + seconds));
        float glint = smoothstep(-.82,.55,wave);
        gl_FragColor = vec4(.61,.8,.82,(.08 + .29 * glint) * (1. - .82 * height));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  for (const bird of pair) {
    for (const part of [bird.torso, bird.head.getObjectByName('Crown')]) {
      const mirror = new T.Mesh(part.geometry, material);
      mirror.name = 'Broken reflection';
      mirror.morphTargetInfluences = part.morphTargetInfluences;
      mirror.renderOrder = 4;
      part.add(mirror);
    }
  }
}

// Two sets of diverging crests and smaller ripples in their lee. Distances
// are evaluated on the water in metres. Fade the field into the home's lake.
export function surface(T: any, root: any, clock: { value: number }) {
  const centers = [new T.Vector2(), new T.Vector2()];
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { seconds: clock, birds: { value: centers } },
    vertexShader: `
      varying vec2 lake;
      void main() {
        lake = vec2(position.x, -position.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform float seconds;
      uniform vec2 birds[2];
      varying vec2 lake;
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 u = fract(p);
        u = u*u*(3.-2.*u);
        vec4 h = fract(vec4(0.,1.,73.,74.)*.1031 + dot(i,vec2(.1031,.5263)));
        h *= h+33.33;
        h = fract(h*(h+h));
        return mix(mix(h.x,h.y,u.x), mix(h.z,h.w,u.x), u.y);
      }
      float wake(vec2 p, float ripple) {
        float age = .39 - p.x;
        float side = abs(p.y);
        float bow = sqrt(max(.0,age))*.32 + .12*age;
        float wave = side - bow + .026*ripple;
        float spread = max(.043, .047 + age*.014);
        float foam = exp(-pow(abs(wave)/spread,2.)) - .56*exp(-pow(abs(wave-.067)/spread,2.));
        float echo = sin(37.*wave + .95*ripple) * smoothstep(-.65,-.1,wave) * (1.-smoothstep(-.085,.0,wave));
        float tail = smoothstep(.0,.12,age) * (1.-smoothstep(.35,3.65,age));
        float eddy = .13*sin(31.*p.x + 2.*seconds + ripple)*exp(-side*6.)*smoothstep(.3,1.,age);
        return (foam + echo*.3 + eddy) * tail * (.65+.35*ripple);
      }
      void main() {
        vec2 p = lake;
        float band = noise(p*vec2(1.85,14.) + seconds*vec2(.18,-.32));
        float ripple = noise(p*vec2(5.,34.) + vec2(band,seconds*.56));
        float closeup = 1.-smoothstep(1.5,2.,seconds);
        float fine = noise(p*vec2(46.,92.) + vec2(band,seconds*.85));
        float facets = mix(mix(band,ripple,.38),fine,.38*closeup);
        vec3 color = mix(vec3(.016,.105,.128),vec3(.235,.405,.445),
                         smoothstep(-8.,23.,-p.y + 3.*facets));
        color += (.09*facets-.04)*vec3(.65,1.,1.);
        float sun = exp(-.55*pow(abs(1.18-p.x + band*.5),2.));
        // Small rings intersect the bow wave at the start of the pass.
        float radius = length(p-vec2(-3.11,-.36)) + .012*(fine-.5);
        float rings = radius - seconds*.31;
        float envelope = exp(-32.*rings*rings)*smoothstep(.0,.1,radius);
        color += vec3(.045,.063,.066)*sin(rings*98.)*envelope;
        sun += closeup*exp(-8.*pow(abs(p.y+.62+.11*band),2.));
        color += sun * closeup * vec3(1.,.74,.36) * (.34*smoothstep(.79,1.05,fine+.13*facets) + .032);
        color += sun * vec3(.97,.65,.29)*(.092 + .86*smoothstep(.72,.95,facets)*(1.-closeup));
        for (int i=0; i<2; i++) {
          vec2 q = p - birds[i];
          float light = wake(q,facets*2.-1.);
          color += vec3(.44,.59,.62) * light * (1.-.54*closeup);
          color *= 1.-.78*exp(-dot(q*q,vec2(5.,18.)));
        }
        float fade = 1.-smoothstep(.6,1.,length(p*vec2(.076,.046)));
        float edge = 1.-smoothstep(6.,10.,p.y);
        gl_FragColor = vec4(max(color,vec3(.002)),.89*edge*fade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const water = new T.Mesh(new T.PlaneGeometry(27,44), mat);
  water.name = 'Lake ripples and wakes';
  water.rotation.x = -Math.PI/2;
  water.position.y = .003;
  water.renderOrder = 3;
  root.add(water);
  return centers;
}

// Tapered blades and seed heads on the near bank, framing the first neck.
export function reeds(T: any, root: any) {
  const positions: number[] = [], colors: number[] = [];
  const stem = new T.CylinderGeometry(.013,.014,.134,8);
  const seed = new T.MeshStandardMaterial({ color: 0x7e492c, roughness: .91 });
  for (let i = 0; i < 32; i++) {
    const x = -.79 + .25*Math.sin(i*13.1), z = 11.1 + .22*Math.cos(i*11.3);
    const cattail = i%9 === 0;
    const h = cattail ? 1.25 + .18*Math.sin(i) : .82 + .39*Math.cos(i*3.7);
    const lean = cattail ? .048 : .22*Math.cos(i*4);
    const width = cattail ? .006 : .011 + .007*Math.sin(i);
    const green = new T.Color(i%3 ? 0x576b3a : 0x929444);
    for (let j = 0; j < 6; j++) {
      const a = j/6, b = (j+1)/6;
      for (const [u, side] of [[a,-1],[a,1],[b,1],[b,1],[b,-1],[a,-1]]) {
        positions.push(x + lean*u*u + side*width*(cattail ? .8 : 1-u*u), h*u-.01, z+.06*u*u);
        colors.push(green.r*(.5+u),green.g*(.5+u),green.b*(.5+u));
      }
    }
    if (cattail) {
      const m = new T.Mesh(stem, seed);
      m.position.set(x+lean,h+.035,z+.06);
      m.rotation.z = -lean*2;
      root.add(m);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  root.add(new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors:true, side:T.DoubleSide })));
}
