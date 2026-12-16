// Original mute swan. Metres, +X towards the bill, origin on the waterline.
// A ring joins the dorsal and ventral contours, with a half-width and optional
// sideways offset. This lets the breast flow into the neck without a joint.
type Ring = [number, number, number, number, number, number?];

function loft(T: any, profiles: Ring[][], sides: number, tint: number) {
  const points: number[] = [], colors: number[] = [], indices: number[] = [];
  const light = new T.Color(tint), shade = new T.Color(0x91b2bd);
  for (const rings of profiles) {
    const steps = (rings.length - 1) * 3;
    for (let i = 0; i <= steps; i++) {
      const k = Math.floor(i / 3), u = i / 3 - k;
      const section = rings[k].map((b, j) => {
        const a = rings[Math.max(0, k - 1)][j], c = rings[Math.min(k + 1, rings.length - 1)][j];
        const d = rings[Math.min(k + 2, rings.length - 1)][j];
        return b + .5 * u * (c - a + u * (2*a - 5*b + 4*c - d + u * (3*(b - c) + d - a)));
      });
      const [bx, by, fx, fy, radius, offset = 0] = section;
      const start = points.length / 3;
      for (let j = 0; j < sides; j++) {
        const angle = j * 2 * Math.PI / sides, h = .5 + .5 * Math.cos(angle);
        const y = fy + h * (by - fy);
        points.push(fx + h * (bx - fx), y, offset + radius * Math.sin(angle));
        // Cool reflected light fades upwards from the wet belly.
        const shadow = .79 * Math.max(0, 1 - Math.max(0, y) / .21);
        colors.push(light.r + shadow * (shade.r - light.r), light.g + shadow * (shade.g - light.g),
          light.b + shadow * (shade.b - light.b));
        const a = start + j, b = start + (j + 1) % sides;
        if (i < steps) indices.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const breast: Ring[] = [
  [-.64,.206, -.64,.206,0], [-.59,.197, -.59,.151,.061],
  [-.49,.174, -.48,.057,.115], [-.36,.198, -.35,-.05,.178],
  [-.18,.236, -.17,-.111,.228], [.014,.254, .05,-.118,.247],
  [.149,.233, .258,-.082,.216], [.223,.211, .405,.008,.157],
  [.277,.23, .467,.108,.106],
];
const upright: Ring[] = [
  [.306,.3, .478,.226,.082], [.298,.383, .445,.353,.068],
  [.256,.495, .386,.477,.057], [.249,.603, .356,.596,.051],
  [.275,.72, .375,.68,.047], [.329,.806, .413,.73,.048],
  [.406,.85, .438,.755,.052], [.48,.862, .48,.755,.048],
  [.513,.814, .513,.814,0],
];
const reaching: Ring[] = [
  [.322,.299, .492,.206,.082], [.362,.39, .498,.335,.068],
  [.433,.497, .519,.411,.057], [.542,.547, .572,.44,.051],
  [.656,.546, .643,.444,.047], [.748,.51, .701,.416,.048],
  [.827,.457, .752,.379,.052], [.877,.39, .78,.347,.048],
  [.829,.331, .829,.331,0],
];

// Raised scapulars above a fan of longer, overlapping flight feathers.
function plumage(T: any) {
  const feathers: Ring[][] = [[
    [-.523,.321,-.523,.321,0,.124], [-.414,.312,-.39,.116,.066,.137],
    [-.232,.341,-.224,.055,.099,.149], [-.05,.328,-.05,.046,.108,.15],
    [.134,.269,.129,.063,.085,.153], [.234,.194,.235,.105,.054,.122],
    [.266,.153,.266,.153,0,.103],
  ]];
  for (let i = 0; i < 6; i++) {
    const x = -.578 + .044*i, y = .202 + .042*i, z = .083 + .009*i;
    const feather: Ring[] = [];
    for (let j = 0; j <= 6; j++) {
      const u = j / 6, arch = Math.sin(u * Math.PI);
      const cx = x + (.625 - i*.02)*u;
      const cy = y * (1-u) + (.077 + i*.026)*u - arch*(.047 - i*.012);
      const cz = z * (1-u) + .222*u + arch*(.083 - .004*i);
      const r = .049*arch;
      feather.push([cx,cy+r, cx,cy-r, r*.64, cz]);
    }
    feathers.push(feather);
  }
  return loft(T, feathers, 10, 0xf9f7ee);
}

function mesh(T: any, parent: any, geometry: any, material: any, name: string) {
  const part = new T.Mesh(geometry, material);
  part.name = name;
  parent.add(part);
  return part;
}

export function makePair(T: any) {
  const body = loft(T, [[...breast, ...upright]], 20, 0xfffaf0);
  const low = loft(T, [[...breast, ...reaching]], 20, 0xfffaf0);
  body.morphAttributes.position = [low.attributes.position];
  body.morphAttributes.normal = [low.attributes.normal];
  const wings = plumage(T);
  const sphere = new T.SphereGeometry(1, 20, 14);
  const down = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
  const ivory = new T.MeshStandardMaterial({ color: 0xfffaf0, roughness: .78 });
  const black = new T.MeshStandardMaterial({ color: 0x171a21, roughness: .52 });
  const eye = new T.MeshStandardMaterial({ color: 0x17110e, roughness: .19 });
  const highlight = new T.MeshBasicMaterial({ color: 0xfff6da });
  const vermilion = new T.MeshStandardMaterial({ color: 0xff651e, roughness: .41 });
  // The mandible flattens to a dark nail, with a shallow saddle at the bridge.
  const beak = loft(T, [[
    [.06,.028,.06,-.045,.031], [.086,.027,.086,-.049,.042],
    [.124,-.001,.124,-.05,.031], [.18,-.02,.18,-.054,.026],
    [.2,-.031,.2,-.05,.018], [.204,-.043,.204,-.043,0],
  ]], 14, 0xffffff);

  function bird(trailing: boolean) {
    const root = new T.Group(), head = new T.Group();
    root.name = trailing ? 'swan-follower' : 'swan-leader';
    root.scale.setScalar(trailing ? .926 : 1);
    const torso = mesh(T, root, body, down, 'Breast and neck');
    root.add(head);
    head.name = 'Swan head';
    function oval(mat: any, x: number, y: number, z: number, w: number, h: number, d: number, name: string) {
      const o = mesh(T, head, sphere, mat, name);
      o.position.set(x,y,z); o.scale.set(w,h,d);
      return o;
    }
    oval(ivory, 0,0,0, .103,.078,.072, 'Crown');
    oval(black, .082,-.006,0, .033,.05,.048, 'Bridge').rotation.z = -.28;
    mesh(T, head, beak, vermilion, 'Bill');
    oval(black, .104,.022,0, .028,trailing ? .022 : .031,.033, 'Knob');
    oval(black, .195,-.046,0, .013,.01,.018, 'Nail');
    oval(black, .145,-.049,0, .057,.006,.029, 'Gape');
    const folded = [-1,1].map(side => {
      const wing = mesh(T, root, wings, down, 'Folded wing');
      wing.scale.z = side;
      oval(black, .059,.004,.045*side, .046,.019,.017, 'Lores').rotation.y = side*.56;
      oval(eye, .023,.012,.07*side, .012,.011,.007, 'Eye');
      oval(highlight, .026,.016,.076*side, .003,.003,.002, 'Catchlight');
      oval(black, .131,-.014,.028*side, .011,.004,.004, 'Nostril').rotation.z = -.33;
      return wing;
    });
    function pose(s: number) {
      const phase = s * 2.84 + (trailing ? 1.96 : 0);
      // The second bird stretches out and lifts its head as it catches up.
      const dip = trailing ? .17 + .7 * Math.exp(-(((s - 3.93) / 1.21) ** 2))
        : .052 + .27 * Math.exp(-(((s - 2.62) / .9) ** 2));
      const reach = dip + .03*Math.sin(phase * .66);
      torso.morphTargetInfluences[0] = reach;
      head.position.set(.478 + .348*reach,.801 - .439*reach,0);
      head.rotation.set(0, .24*Math.sin(s*1.14 + (trailing ? .7 : 2.3)) - .1,
        -.33 - .47*reach + .093*Math.sin(phase*.83), 'YXZ');
      root.position.y = .007*Math.sin(phase);
      root.rotation.z = .013*Math.sin(phase - .9);
      root.rotation.x = .022*Math.sin(phase * .71);
      for (const wing of folded) {
        wing.rotation.x = wing.scale.z * ((trailing ? .12 : -.025) + .025*Math.sin(phase*.64));
      }
    }
    return { root, torso, head, pose };
  }
  return [bird(false), bird(true)];
}
