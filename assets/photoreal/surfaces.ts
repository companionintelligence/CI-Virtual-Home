// High-resolution surfaces for the photoreal homes, drawn on the GPU while the home loads: nothing to download, no image from
// anywhere (the repository's rule: textures are procedural). Each finish of the kit (textures.ts names its maps `<kind>.map` and
// keeps their period in metres) gets one shared pair of maps in place of its own three: colour, and normal + roughness (alpha).
// A pair is neutral; a material's colour is scaled so its mean stays exactly what the spec asked for. Seeded hashes only.
import { updateWorldUV } from '../textures.js';
import { surfaceDetailState } from '../featured-surfaces.js';

const KINDS = ['oak', 'wood-grain', 'timber', 'deck', 'siding', 'paint', 'stucco', 'tile', 'hextile', 'terracotta', 'stone', 'concrete', 'carpet', 'asphalt-shingle',
  'clay-tile', 'lawn', 'sand', 'litter', 'asphalt', 'membrane', 'standing-seam', 'fabric-rough', 'fabric-smooth', 'leather', 'grit'];
// texels across the map's width on a desktop; a phone or a small GPU draws half
const WIDTH: Record<string, number> = { oak: 1024, 'wood-grain': 1024, lawn: 1536, sand: 1024, paint: 1024, 'fabric-rough': 768, 'fabric-smooth': 768, leather: 768, membrane: 512, litter: 1024, 'standing-seam': 512, grit: 512 };
const WOOD_PERIOD = [.5, 2];

const NOISE = /* glsl */`
precision highp float; precision highp int;
uvec2 pcg(uvec2 v) { v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v; }
vec2 h2(vec2 i) { return vec2(pcg(uvec2(ivec2(i) + 70000))) / 4294967295.; }
float h1(float a, float b) { return h2(vec2(a, b)).x; }
float gn(vec2 p, vec2 per) {                                 // gradient noise, about -1..1, repeating every \`per\` cells
  vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.); vec4 g;
  for (int k = 0; k < 4; k++) { vec2 o = vec2(k & 1, k >> 1); float a = h2(mod(i + o, per)).x * 6.2831853; g[k] = dot(vec2(cos(a), sin(a)), f - o); }
  return mix(mix(g.x, g.y, u.x), mix(g.z, g.w, u.x), u.y) * 1.55;
}
float fb(vec2 p, vec2 per, int oct) { float s = 0., a = .5; for (int k = 0; k < oct; k++) { s += a * gn(p + float(k) * 7., per); p *= 2.; per *= 2.; a *= .5; } return s; }
vec2 cell(vec2 p, vec2 per) {                                // nearest and second nearest of one jittered point a cell
  vec2 i = floor(p), f = p - i; float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), r = o + h2(mod(i + o, per) + 500.) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else b = min(b, d); } return sqrt(vec2(a, b));
}`;
const DRAW = /* glsl */`
uniform vec2 P; in vec2 vUv; layout(location = 0) out vec4 oTone; layout(location = 1) out vec4 oRough;
vec3 C = vec3(1.); float H = 0., R = .6;                     // relative colour, height in millimetres, roughness
const vec2 FREE = vec2(8192.);
// wood: q in metres, x across the grain; \`o\` moves a board to its own part of the tree; per > 0 makes it repeat
// (a furniture board is seen from arm's length, so its pores are as fine as they are in a tree)
#if KIND == 1
  #define PORES .62 * smoothstep(.10, .75, N(900., 70.))
  #define RINGS 13. + wander * 3.4
#else
  #define RINGS 22. + wander * 1.9
  #define PORES smoothstep(.12, .62, N(560., 26.))
#endif
void wood(vec2 q, vec2 o, vec2 per, float heart, float figure) {
  #define N(fx, fy) gn(q * vec2(fx, fy) + o, per.x > 0. ? per * vec2(fx, fy) : FREE)
  float wander = N(4., .5) * 1.1 + N(12., 2.) * .22, u = (q.x - heart) / .05;
  float rr = per.x > 0. ? q.x / per.x * RINGS : sqrt(u * u + .4 + .9 * abs(N(2., 1.))) * 2.6 + wander * 1.3 + q.y * (h2(o).x - .5) * 1.8;
  float g = fract(rr), late = smoothstep(.15, .93, g) * (1. - smoothstep(.93, 1., g));
  float fibre = N(420., 7.), pore = PORES * (1. - .55 * late), broad = N(16., 1.), silk = N(120., 3.);
  float d = figure * (.42 * late + .34 * pore + .1 * fibre + .11 * silk) - .10 * broad;
  C *= mix(vec3(1.), vec3(.60, .44, .30), clamp(d, -.25, 1.));
  H -= .05 * pore + .02 * late - .012 * fibre; R += .14 * pore - .04 * late + .03 * silk;
}
// boards along v: column width w, about \`len\` long, staggered. Returns the distance to the nearest edge; id and local place out
float boards(vec2 p, float w, float n, out vec2 id, out vec2 q) {
  float c = floor(p.x / w), off = h1(c, 3.) * P.y, y = mod(p.y + off, P.y), L = P.y / n; float k = floor(y / L);
  float a = k * L + (h1(c * 31. + k, 5.) - .5) * L * .5, b = (k + 1.) * L + (h1(c * 31. + mod(k + 1., n), 5.) - .5) * L * .5;
  if (y < a) { b = a; k -= 1.; a = k * L + (h1(c * 31. + mod(k, n), 5.) - .5) * L * .5; } else if (y > b) { a = b; k += 1.; b = (k + 1.) * L + (h1(c * 31. + mod(k + 1., n), 5.) - .5) * L * .5; }
  id = vec2(c, mod(k, n)); q = vec2(p.x - c * w, y - a); return min(min(q.x, w - q.x), min(y - a, b - y));
}
vec3 dye(vec2 id, float value, float hue) { vec2 r = h2(id * 13. + 91.) - .5; return vec3(1. + value * r.x * 2.) * vec3(1. + hue * r.y, 1., 1. - hue * r.y * 1.3); }
void main() {
  vec2 p = vUv * P, id, q; float e, s;
#if KIND == 0                                                // oak floor, 0.18 m boards
  e = boards(p, P.x / 8., 2., id, q); C = dye(id, .17, .10); R = .40; wood(q, h2(id + 7.) * 900., vec2(0.), .09 + (h1(id.x, id.y + 40.) - .5) * .3, .62);
  s = smoothstep(.0004, .0016, e); C *= mix(.22, 1., s); H += -1.4 * (1. - smoothstep(0., .0022, e)) + .05 * gn(p * 9., P * 9.); R = mix(.9, R, s);
#elif KIND == 1                                              // furniture timber
  R = .44; wood(p, vec2(0.), P, 0., .34); H *= .3; R = mix(.44, R, .35);   // varnished: the grain is seen through the finish, not felt
  C *= 1. + .05 * gn(p * vec2(2., 1.), P * vec2(2., 1.));
#elif KIND == 2                                              // vertical timber boards, 0.15 m
  { float w = P.x / 12., c = floor(p.x / w); id = vec2(c, 0.); q = vec2(p.x - c * w, p.y); e = min(q.x, w - q.x); C = dye(id, .14, .10); R = .55; wood(vec2(p.x, p.y), vec2(0.), P, 0., .7); s = smoothstep(0., .005, e); C *= mix(.35, 1., s); H -= 5. * (1. - s); }
#elif KIND == 3                                              // deck
  e = boards(p, P.x / 8., 1., id, q); C = dye(id, .16, .05); R = .72; wood(q, h2(id + 3.) * 900., vec2(0.), (h1(id.x, 9.) - .3) * .2, .85);
  C = mix(C, vec3(dot(C, vec3(.3333))), .35) * (1. + .1 * fb(p * vec2(20., 1.25), P * vec2(20., 1.25), 3)); s = smoothstep(.0028, .0046, e); C *= mix(.06, 1., s); H += .7 * sin(q.x * 860.) * s * .25 - 9. * (1. - s);
#elif KIND == 4                                              // lap siding, 0.2 m courses: brushed paint over sawn board
  { float b = P.y / 6., k = floor(p.y / b), ly = p.y - k * b, x = mod(p.x + h1(k, 2.) * P.x, P.x); C = dye(vec2(k, 3.), .035, .01); float g = gn(vec2(p.x * 3., p.y * 210.) + vec2(0., k * 11.), P * vec2(3., 210.)), g2 = fb(vec2(p.x * 8., p.y * 70.), P * vec2(8., 70.), 3);
    C *= 1. + .035 * g + .05 * g2 - .05 * smoothstep(.3, 0., ly / b) * (.5 + .5 * g2); s = smoothstep(b - .012, b - .002, ly); C *= 1. - .62 * s; float j = 1. - smoothstep(.0006, .002, min(x, P.x - x)); C *= 1. - .6 * j; H = 11. * (1. - ly / b) + .11 * g + .16 * g2 - 1.5 * j - 3. * s; R = .56 + .06 * g2; }
#elif KIND == 5                                              // rolled wall paint over plaster
  { float peel = fb(p * 190., P * 190., 2), wave = fb(p * 3., P * 3., 4); C *= 1. + .012 * peel + .022 * wave; H = .075 * peel + .55 * wave; R = .66 + .05 * wave - .05 * peel; }
#elif KIND == 6                                              // hand-trowelled stucco
  { float a = fb(p * 7. + .35 * vec2(gn(p * 5., P * 5.), gn(p * 5. + 40., P * 5.)), P * 7., 5), sand = fb(p * 230., P * 230., 2), ridge = 1. - abs(gn(p * vec2(9., 14.) + a * 1.6, P * vec2(9., 14.))); ridge = pow(ridge, 7.);
    C *= 1. + .07 * a + .035 * sand - .03 * ridge; H = 1.6 * a + .5 * ridge + .28 * sand; R = .88; }
#elif KIND == 7 || KIND == 9                                 // fired tile: 2 x 2 glazed (or stone-look) tiles, 4 x 4 terracotta
  { float n = KIND == 7 ? 2. : 4., size = P.x / n; id = floor(p / size); q = p - id * size; vec2 w = vec2(gn(p * 26. / P * floor(P + 1.), 26. * floor(P + 1.)), gn(p * 26. / P * floor(P + 1.) + 9., 26. * floor(P + 1.))); float gw = KIND == 7 ? min(.0016, size * .008) : .003;
    vec2 d = min(q, size - q); e = min(d.x, d.y) - gw - (KIND == 9 ? .0011 * (1. + w.x) : 0.); float r = KIND == 7 ? .0016 : .004; s = smoothstep(0., r * .45, e);
    vec2 f = max(vec2(3.), floor(P * 5.)) / P, o = h2(id + 21.) * 60.; float cl = fb(p * f + .6 * fb(p * f, f * P, 2), f * P, 5), vein = 1. - smoothstep(0., .07, abs(fb(p * f * vec2(1., 2.), f * P * vec2(1., 2.), 4) + .02)); vec2 t = h2(id + 60.) - .5;
    if (KIND == 7) { C = dye(id, .045, .02) * mix(vec3(1.), vec3(.86, .82, .76), clamp(.5 + cl * 1.3, 0., 1.) * .5) * (1. - .09 * vein); R = .20 + .10 * clamp(.5 + cl, 0., 1.); }
    else { C = dye(id, .16, .16) * (1. + .22 * cl) * mix(vec3(1.), vec3(1.08, .94, .84), clamp(cl * 2., -1., 1.)); R = .52 + .16 * cl; }
    H = 1.2 * smoothstep(0., r, e) + dot(q / size - .5, t) * (KIND == 7 ? .35 : 1.4) + (KIND == 7 ? .05 : .4) * cl; C = mix(vec3(KIND == 7 ? .74 : 1.05) * (1. + .1 * fb(p * floor(200. * P) / P, floor(200. * P), 2)), C, s); R = mix(.92, R, s); }
#elif KIND == 8                                              // hexagonal tile, eight a period
  { float fl = P.y / 2., a = fl / 1.7320508; vec2 B = vec2(3. * a, fl), g1 = floor(p / B + .5), c1 = p - g1 * B, g2 = floor(p / B), c2 = p - (g2 + .5) * B; bool first = dot(c1, c1) < dot(c2, c2); q = first ? c1 : c2; id = first ? mod(g1, 2.) : mod(g2, 2.) + 4.; vec2 d = abs(q);
    e = fl * .5 - max(d.y, d.y * .5 + d.x * .8660254) - .0016; s = smoothstep(0., .0008, e); vec2 f = floor(P * 9. + 2.) / P; float cl = fb(p * f, f * P, 4); C = dye(id, .10, .06) * (1. + .13 * cl); R = .30 + .1 * cl; H = 1.1 * smoothstep(0., .002, e) + dot(q / fl, h2(id + 9.) - .5) * .5 + .08 * cl; C = mix(vec3(.80), C, s); R = mix(.92, R, s); }
#elif KIND == 10                                             // coursed stone, 0.3 m rows
  { float b = P.y / 4., k = floor(p.y / b), ly = p.y - k * b, n = 4., L = P.x / n, x = mod(p.x + h1(k, 17.) * P.x, P.x), c = floor(x / L), a = c * L + (h1(k, c) - .5) * L * .55, z = (c + 1.) * L + (h1(k, mod(c + 1., n)) - .5) * L * .55; if (x < a) { z = a; c -= 1.; a = c * L + (h1(k, mod(c, n)) - .5) * L * .55; } else if (x > z) { a = z; c += 1.; z = (c + 1.) * L + (h1(k, mod(c + 1., n)) - .5) * L * .55; }
    id = vec2(mod(c, n), k); float rough = fb(p * vec2(10., 15.), P * vec2(10., 15.), 6), grit = fb(p * 130., P * 130., 2); e = min(min(x - a, z - x), min(ly, b - ly)) - .005 - .004 * gn(p * 30., P * 30.); s = smoothstep(0., .004, e);
    C = dye(id, .20, .12) * (1. + .34 * rough + .10 * grit); H = 9. * smoothstep(0., .02, e) + 7. * rough + .5 * grit; C = mix(vec3(.92, .9, .87) * (1. + .15 * grit), C, s); R = .86; }
#elif KIND == 11                                             // troweled concrete
  { vec2 f = floor(P * 2. + 1.) / P; float cl = fb(p * f + .5 * gn(p * f, f * P), f * P, 6), g = fb(p * f * 60., f * P * 60., 2); vec2 v = cell(p * f * 12., f * P * 12.); float pit = (1. - smoothstep(.04, .10, v.x)) * step(.7, h2(floor(p * f * 12.)).x); C *= 1. + .24 * cl + .05 * g - .3 * pit; H = .5 * cl + .07 * g - .9 * pit; R = .58 + .2 * cl + .08 * g; }
#elif KIND == 12                                             // cut-pile carpet
  { vec2 v = cell(p * 210., P * 210.); float cl = fb(p * 5., P * 5., 4), t = fb(p * 60., P * 60., 2); C *= (1.12 - .55 * v.x) * (1. + .10 * cl + .12 * t); H = 2.6 * (1. - v.x) + 1.2 * cl + .8 * t; R = .97; }
#elif KIND == 13                                             // laminated asphalt shingle
  { float b = P.y / 8., k = floor(p.y / b), ly = p.y - k * b, n = 7., x = mod(p.x + h1(k, 7.) * P.x, P.x), c = floor(x / P.x * n), d = x - c * P.x / n, w = P.x / n; vec2 r = h2(vec2(c, k) + 30.); float up = step(ly / b, .35 + .45 * r.y) * step(.35, r.x), g = h2(floor(vUv * vec2(1024., 732.))).x, m = fb(p * vec2(5., 5.) / P * floor(P + 1.), 5. * floor(P + 1.), 4);
    C = dye(vec2(c, k), .13, .05) * (.72 + .56 * g) * (1. + .12 * m) * mix(1., .82, up); float gap = 1. - smoothstep(.002, .005, min(d, w - d)); s = smoothstep(b - .012, b - .001, ly); C *= (1. - .5 * gap * step(r.x, .8)) * (1. - .6 * s); H = 7. * (1. - ly / b) + 2.4 * (1. - up) + .5 * g - 3. * gap; R = .93; }
#elif KIND == 14                                             // clay barrel tile
  { float tw = P.x / 4., co = P.y / 4., c = floor(p.x / tw), k = floor(p.y / co); q = p - vec2(c * tw, k * co); vec2 r = h2(vec2(c, k) + 80.); float arch = sqrt(max(0., 1. - pow(abs(q.x / tw * 2. - 1.), 2.))), cl = fb(p * vec2(12.5, 10.) , P * vec2(12.5, 10.), 5); s = smoothstep(co - .035, co - .002, q.y);
    C = dye(vec2(c, k), .24, .20) * (1. + .26 * cl) * (.30 + .70 * arch) * (1. - .5 * s); H = 52. * arch + 14. * (1. - q.y / co) + (r.x - .5) * 6. + .8 * cl; R = .78; }
#elif KIND == 15                                             // mown grass seen from standing height
  { float cl = fb(p, P, 5), t = 0., top = 0.; for (int k = 0; k < 5; k++) { float a = float(k) * 1.2566 + .3; vec2 f = vec2(k % 2 == 0 ? 90. : 24., k % 2 == 0 ? 24. : 90.) * (1. + .15 * float(k)); f = floor(f); float b = gn(p * f + float(k) * 13. + cl, P * f); top = max(top, b); t += b; } float clump = fb(p * 9., P * 9., 3);
    C = mix(vec3(.62, .72, .50), vec3(1.25, 1.22, .92), clamp(top * 1.05, 0., 1.)) * (1. + .30 * cl + .30 * clump); C = mix(C, vec3(1.45, 1.25, .95), clamp(cl * .9 - .12, 0., .4)); H = 14. * top + 9. * clump; R = .92; }
#elif KIND == 16                                             // raked sand and gravel
  { float d = fb(p * .5, P * .5, 5), g = fb(p * 90., P * 90., 2); vec2 v = cell(p * 46., P * 46.); float peb = (1. - smoothstep(.10, .34, v.x)) * step(.72, h2(mod(floor(p * 46.), P * 46.)).y); C *= (1. + .16 * d + .16 * g) * mix(1., .76 + .5 * h1(floor(p.x * 46.), floor(p.y * 46.)), peb); H = 9. * d + 1.3 * g + 3.4 * peb; R = .95; }
#elif KIND == 17                                             // leaf litter
  { float d = fb(p, P, 5); vec2 v = cell(p * vec2(26., 30.) + .4 * gn(p * 20., P * 20.), P * vec2(26., 30.)); vec2 r = h2(floor(p * vec2(26., 30.))); C = mix(vec3(.6, .5, .4), vec3(1.4, 1.1, .75), r.x) * (1.05 - .6 * v.x) * (1. + .3 * d); H = 9. * (1. - v.x) + 8. * d; R = .93; }
#elif KIND == 18                                             // road asphalt
  { vec2 v = cell(p * 85., P * 85.); float d = fb(p, P, 5), g = h2(mod(floor(p * 85.), P * 85.)).x; C *= (.72 + .6 * g * (1. - v.x)) * (1. + .16 * d); H = 2.6 * (1. - v.x) + 1.5 * d; R = .9; }
#elif KIND == 19                                             // roof membrane
  { float d = fb(p, P, 5), l = 1. - smoothstep(.012, .02, abs(mod(p.x, 2.) - 1.)); C *= (1. + .13 * d) * (1. - .15 * l); H = 1.2 * d + 1.5 * l; R = .74 + .1 * d; }
#elif KIND == 20                                             // standing-seam metal
  { float w = P.x / 2., x = mod(p.x, w), l = 1. - smoothstep(.005, .013, min(x, w - x)), o = fb(p * vec2(4. / P.x, 1.), vec2(4., P.y), 4), g = gn(p * vec2(400. / P.x * .9, 4.), vec2(360., 8.)); C *= 1. + .05 * o + .02 * g; H = 24. * l + .8 * o; R = .42 + .10 * o; }
#elif KIND == 21 || KIND == 22                               // woven upholstery (basket weave), and plain cotton
  { vec2 T = KIND == 21 ? vec2(72.) : vec2(140.), c = vUv * T, i = floor(c), f = fract(c) - .5; vec2 wob = .13 * vec2(gn(vUv * T * vec2(.25, 1.), T * vec2(.25, 1.)), gn(vUv * T * vec2(1., .25) + 9., T * vec2(1., .25))); f += wob; bool over = mod(KIND == 21 ? floor(i.x / 2.) + floor(i.y / 2.) : i.x + i.y, 2.) < 1.;
    float across = over ? f.x : f.y, along = over ? f.y : f.x, id2 = over ? i.x : i.y, round_ = sqrt(max(0., 1. - pow(min(1., abs(across) * 2.05), 2.))), dome = KIND == 21 ? 1. : 1. - along * along * 2.; float tw = sin((along * 1.2 + across * 2.4) * 9.), slub = gn(vec2(id2, along + (over ? i.y : i.x)) * vec2(1., .18) * 1., FREE);
    H = (KIND == 21 ? .55 : .2) * (round_ * dome * (over ? 1. : .82) + .10 * tw * round_); C *= (.52 + .52 * round_ * (over ? 1. : .9)) * (1. + .16 * slub) * (1. + .05 * tw); R = .92 - .1 * round_; }
#elif KIND == 23                                             // leather grain
  { vec2 a = cell(vUv * 90., vec2(90.)), b = cell(vUv * 200. + 3., vec2(200.)); float cr = smoothstep(0., .22, a.y - a.x), c2 = smoothstep(0., .3, b.y - b.x), d = fb(vUv * 6., vec2(6.), 4); H = .16 * cr + .05 * c2 + .3 * d; C *= (.80 + .2 * cr) * (1. + .10 * d); R = .46 + .14 * (1. - cr) + .1 * d; }
#else                                                        // the fine unevenness of a painted, moulded or powder-coated thing
  { float a = fb(vUv * 48., vec2(48.), 3), b = fb(vUv * 5., vec2(5.), 3); H = .02 * a + .03 * b; R = .5 + .12 * b + .07 * a; C *= 1. + .02 * b; }
#endif
  oTone = vec4(max(C, 0.) * .5, H); oRough = vec4(clamp(R, .06, 1.));
}`;

export function createSurfaces(THREE: any, renderer: any, roots: any[], { small = false } = {}) {
  const gl = renderer.getContext(), max = renderer.capabilities.getMaxAnisotropy(), targets: any[] = [], sets = new Map<string, any>(), t0 = performance.now();
  if (!gl.getExtension('EXT_color_buffer_float')) return null;             // the scratch height needs a float target
  const VERT = 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), scene = new THREE.Scene(), cam = new THREE.Camera(), trash: any[] = [quad.geometry];
  quad.frustumCulled = false; scene.add(quad);
  const mat = (fragmentShader: string, uniforms: any) => { const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false }); trash.push(m); return m; };
  const pass = (m: any, rt: any) => { quad.material = m; renderer.setRenderTarget(rt); renderer.render(scene, cam); };
  const ALB = mat('precision highp float; uniform sampler2D tone; in vec2 vUv; out vec4 o; void main() { o = vec4(textureLod(tone, vUv, 0.).rgb, 1.); }', { tone: { value: null } });
  const NRM = mat(`precision highp float; uniform sampler2D tone, rough; uniform vec2 px, mm; in vec2 vUv; out vec4 o; float h(vec2 d) { return textureLod(tone, vUv + d * px, 0.).a; }
    void main() { vec2 s = vec2(h(vec2(1., 0.)) - h(vec2(-1., 0.)), h(vec2(0., 1.)) - h(vec2(0., -1.))) / (2. * mm); s /= max(1., length(s) / 2.5); o = vec4(normalize(vec3(-s, 1.)) * .5 + .5, textureLod(rough, vUv, 0.).r); }`, { tone: { value: null }, rough: { value: null }, px: { value: new THREE.Vector2() }, mm: { value: new THREE.Vector2() } });
  const old = { target: renderer.getRenderTarget(), auto: renderer.autoClear, shadow: renderer.shadowMap.enabled, tm: renderer.toneMapping }; renderer.autoClear = false; renderer.shadowMap.enabled = false; renderer.toneMapping = THREE.NoToneMapping;

  const waiting: (() => void)[] = [];
  function make(kind: string, period: number[]) {
    const key = `${kind}:${period.map(v => v.toFixed(3))}`; if (sets.has(key)) return sets.get(key);
    const W = (WIDTH[kind] || 1024) / (small ? 2 : 1), Hh = Math.min(renderer.capabilities.maxTextureSize, Math.round(W * period[1] / period[0] / (kind === 'wood-grain' ? 2 : 1)));   // (along the grain a board has less to say)
    const opts = { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping };
    const scratch = new THREE.WebGLRenderTarget(W, Hh, { ...opts, count: 2, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const out = (srgb: boolean) => { const rt = new THREE.WebGLRenderTarget(W, Hh, { ...opts, colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: Math.min(small ? 4 : 16, max) }); rt.texture.name = `photoreal.${kind}`; rt.texture.userData.period = period; targets.push(rt); return rt; };
    const draw = mat(`#define KIND ${KINDS.indexOf(kind)}\n${NOISE}${DRAW}`, { P: { value: new THREE.Vector2(...period) } }), map = out(true), nr = out(false);
    const set: any = { kind, period, map: map.texture, nr: nr.texture, mean: [.5, .5, .5], rough: .5, size: W * Hh * 8 * 4 / 3 }; sets.set(key, set);
    quad.material = draw; renderer.setRenderTarget(scratch); renderer.compile(scene, cam);   // sent to the driver now, drawn once every finish has been: it links them side by side
    waiting.push(() => {
    pass(draw, scratch);
    ALB.uniforms.tone.value = NRM.uniforms.tone.value = scratch.textures[0]; NRM.uniforms.rough.value = scratch.textures[1];
    NRM.uniforms.px.value.set(1 / W, 1 / Hh); NRM.uniforms.mm.value.set(period[0] * 1e3 / W, period[1] * 1e3 / Hh);
    pass(ALB, map); pass(NRM, nr); scratch.dispose();
    });
    return set;
  }

  // ---- which materials wear which kit finish, and the mean colour each was given
  const means = new Map<any, number[]>(), lin = (v: number) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, table = Float32Array.from({ length: 256 }, (_, i) => lin(i / 255));
  const meanOf = (t: any) => { const s = t.source; if (means.has(s)) return means.get(s)!; const d = t.image.data, m = [0, 0, 0]; let n = 0; const step = 4 * Math.max(1, Math.floor(d.length / 4 / 16384) | 1); for (let i = 0; i < d.length; i += step, n++) for (let c = 0; c < 3; c++) m[c] += table[d[i + c]]; const r = m.map(v => v / n); means.set(s, r); return r; };
  const mapped: any[] = [], detailed: any[] = [], seen = new Set<any>();
  for (const root of roots) root.traverse((o: any) => { if (!o.isMesh) return; for (const m of [].concat(o.material) as any[]) {
    if (!m?.isMeshStandardMaterial || seen.has(m)) continue; seen.add(m);
    const kind = m.map?.name?.replace('surface-coupled-v1.', '').replace(/\.map$/, ''), wuv = m.userData.worldUV;
    if (wuv && m.map?.image?.data && KINDS.includes(kind)) { const furniture = m.map.name.startsWith('surface-coupled') && kind === 'wood-grain', layout = furniture ? WOOD_PERIOD : m.map.userData.period; if (layout) mapped.push({ m, set: make(kind, layout), was: { map: m.map, normalMap: m.normalMap, roughnessMap: m.roughnessMap, color: m.color.clone(), roughness: m.roughness, scale: m.normalScale.clone(), period: [...wuv.period] }, mean: meanOf(m.map), furniture }); }
    const d = surfaceDetailState(m), k = d && String(m.userData.surfaceNoise?.kind || '');
    if (d && !m.map) { const want = /fabric-rough/.test(k) ? 'fabric-rough' : /fabric/.test(k) ? 'fabric-smooth' : /leather/.test(k) ? 'leather' : /paint|plastic|powder|ceramic/.test(k) ? 'grit' : ''; if (want) detailed.push({ m, d, set: make(want, want === 'grit' ? [.4, .4] : want === 'leather' ? [.16, .16] : [.18, .18]), was: { tex: d.uniforms.uSurfaceDetail.value, t: d.uniforms.uSurfaceDetailTransform.value.clone(), p: d.uniforms.uSurfaceDetailParams.value.clone() } }); }
  } });

  for (const draw of waiting) draw();
  // every map's mean, read back once: the top of its mip chain
  const all = [...sets.values()], strip = new THREE.WebGLRenderTarget(all.length * 2, 1, { depthBuffer: false }), px = new Uint8Array(all.length * 8);
  const TOP = mat('precision highp float; uniform sampler2D t; out vec4 o; void main() { o = textureLod(t, vec2(.5), 20.); }', { t: { value: null } }); strip.scissorTest = true;
  all.forEach((s, i) => [s.map, s.nr].forEach((t, k) => { strip.scissor.set(i * 2 + k, 0, 1, 1); TOP.uniforms.t.value = t; pass(TOP, strip); }));
  if (all.length) renderer.readRenderTargetPixels(strip, 0, 0, all.length * 2, 1, px);
  all.forEach((s, i) => { s.mean = [0, 1, 2].map(c => Math.max(.02, px[i * 8 + c] / 255)); s.rough = Math.max(.1, px[i * 8 + 7] / 255); });
  strip.dispose(); renderer.setRenderTarget(old.target); renderer.autoClear = old.auto; renderer.shadowMap.enabled = old.shadow; renderer.toneMapping = old.tm; trash.forEach(t => t.dispose());

  for (const { m, set, was, mean, furniture } of mapped) {
    m.map = set.map; m.normalMap = set.nr; m.roughnessMap = null; m.normalScale.set(1, 1); m.userData.packedRoughness = !m.userData.worldUV.packedNormalRoughness;
    // furniture keeps the roughness its maker gave it; a wall or a floor takes the finish's own
    m.roughness = furniture ? was.roughness / set.rough * .92 : 1; m.color.setRGB(...[0, 1, 2].map(c => was.color.getComponent?.(c) ?? was.color.toArray()[c]).map((v, c) => v * mean[c] / set.mean[c]) as [number, number, number]);
    if (furniture) updateWorldUV(m, { period: WOOD_PERIOD }); m.needsUpdate = true;
  }
  for (const { d, set } of detailed) { const u = d.uniforms, t = u.uSurfaceDetailTransform.value, p = u.uSurfaceDetailParams.value; u.uSurfaceDetail.value = set.nr; u.uSurfaceDetailTransform.value.set(t.x, t.y, 1 / set.period[0], 1 / set.period[1]); u.uSurfaceDetailParams.value.set(set.kind === 'grit' ? .5 : .9, 1 / set.rough, Math.max(p.z, 9), Math.max(p.w, 4)); }
  return {
    report: { finishes: all.length, materials: mapped.length, detailed: detailed.length, mb: Math.round(all.reduce((a, s) => a + s.size, 0) / 1e6), ms: Math.round(performance.now() - t0) },
    dispose() {
      for (const { m, was, furniture } of mapped) { m.map = was.map; m.normalMap = was.normalMap; m.roughnessMap = was.roughnessMap; m.color.copy(was.color); m.roughness = was.roughness; m.normalScale.copy(was.scale); delete m.userData.packedRoughness; if (furniture) updateWorldUV(m, { period: was.period }); m.needsUpdate = true; }
      for (const { d, was } of detailed) { d.uniforms.uSurfaceDetail.value = was.tex; d.uniforms.uSurfaceDetailTransform.value.copy(was.t); d.uniforms.uSurfaceDetailParams.value.copy(was.p); }
      targets.forEach(t => t.dispose());
    },
  };
}
