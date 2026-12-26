import { lerp, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { between, jitter, pick } from '../parts/d/shapes';
import { blend, board, BRASS, cell, cloth, enamel, frame, front, IRON, LOOSE, num, outward, paper, patch, rubbed, RUBBER, screw, STEEL, str, TAU, texts, wood, words, dyed, hoop, many } from './make';

/** Clocks on a wall, no two alike, each with what `text` says under it on a strip of slate. They show `time` ([hour, minute]), each off by its own error in `text` where that begins with + or -. */
function clockWall(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, notes = texts(p.item.text, ['+4 min 10', '-11 min 0', '+0 min 40', '-2 min 30', '+7 min 5', '-0 min 50', '+19 min 0', '-3 min 15', '+1 min 20']), columns = Math.max(1, num(p.item.columns, Math.min(3, notes.length))), rows = Math.ceil(notes.length / columns), cw = w / columns, ch = h / rows, time = Array.isArray(p.item.time) ? p.item.time.map(Number) : [10, 9];
  const slates = words(p, 'chalk', notes, ['#2b2f33', '#e9e6dc'], 5.5 * columns / rows, { columns }), numbers = words(p, 'paint', ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], ['#f1ede0', '#1c1d20'], 1.33, { finish: 'gloss', columns: 4 }), ivory = dyed(p, 'gloss', '#f1ede0'), black = dyed(p, 'gloss', '#1c1d20');
  notes.forEach((note, i) => {
    const x = (i % columns + 0.5) * cw - w / 2, y = h - (Math.floor(i / columns) + 0.5) * ch + ch * 0.07, kind = (i + num(p.item.variant, 0)) % 9, r = Math.min(cw, ch) * [0.33, 0.27, 0.32, 0.27, 0.3, 0.32, 0.27, 0.31, 0.28][kind]!, off = /^([+-])\s*(\d+)\D*(\d+)?/.exec(note), minutes = time[0]! * 60 + (time[1] ?? 0) + (off ? (off[1] === '-' ? -1 : 1) * (Number(off[2]) + Number(off[3] ?? 0) / 60) : 0);
    const ringed = (surface: Surface, wide: number, deep: number, n = 48): void => outward(b, [x, y, zw], () => b.lathe(p.paint(surface), [0, 0, 0], [[r + wide, 0], [r + wide, deep * 0.6], [r + wide * 0.7, deep * 0.95], [r + wide * 0.3, deep], [r, deep * 0.8], [r - 0.002, deep * 0.55]], n, n < 12 ? 10 : 44));
    const deep = d * 0.8; let z = zw + deep * 0.5;
    if (kind === 0) ringed(enamel('#23262a'), 0.022, deep); // the black case of a platform
    else if (kind === 1) { board(p, wood('#6b4226', 'walnut'), [x - r - 0.03, y - r - 0.07, zw], [x + r + 0.03, y + r + 0.03, zw + deep * 0.45], 0.006); ringed(BRASS, 0.01, deep * 0.62); z = zw + deep * 0.46; b.box(dyed(p, 'gloss', '#2a221c'), [x - 0.034, y - r - 0.064, zw + deep * 0.45], [x + 0.034, y - r - 0.014, zw + deep * 0.46], LOOSE); b.cylinder(p.paint(BRASS), [x, y - r - 0.02, zw + deep * 0.47], [x + 0.008, y - r - 0.045, zw + deep * 0.47], 0.0012, { segments: 5 }); outward(b, [x + 0.009, y - r - 0.048, zw + deep * 0.465], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[0.012, 0], [0.01, 0.003], [0, 0.004]], 18)); }
    else if (kind === 2) ringed(wood('#8d5c34'), 0.03, deep * 0.8, 8); // eight-sided, from a schoolroom
    else if (kind === 3) { ringed(BRASS, 0.016, deep); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.5; screw(p, [x + Math.cos(a) * (r + 0.009), y + Math.sin(a) * (r + 0.009), zw + deep * 0.93], 0.004); } } // from a ship
    else if (kind === 4) { b.box(dyed(p, 'gloss', '#a8c0b4'), [x - r - 0.018, y - r - 0.018, zw], [x + r + 0.018, y + r + 0.018, zw + deep * 0.62], { bevel: 0.014 }); z = zw + deep * 0.62 + 0.0006; } // a kitchen's
    else if (kind === 5) { ringed({ finish: 'chrome' }, 0.008, deep * 0.55); }
    else if (kind === 6) { const n = 12; outward(b, [x, y, zw], () => b.prism(dyed(p, 'brass', '#a98a45'), many(n * 2, (k): Vec2 => { const a = k / (n * 2) * TAU, q = r + (k % 2 ? 0.008 : 0.055); return [Math.cos(a) * q, -Math.sin(a) * q]; }).reverse(), 0, deep * 0.3)); ringed(BRASS, 0.008, deep * 0.5); }
    else if (kind === 7) { ringed(enamel('#7c2a22'), 0.024, deep * 0.9); b.cylinder(dyed(p, 'gloss', '#7c2a22'), [x, y + r + 0.02, zw + deep * 0.4], [x, y + r + 0.05, zw + deep * 0.4], 0.012, { segments: 12 }); }
    else { board(p, wood('#caa46c', 'pine'), [x - r - 0.012, y - r - 0.045, zw], [x + r + 0.012, y + r * 0.8, zw + deep * 0.5]); outward(b, [0, 0, zw], () => b.prism(p.paint(wood('#b48b52', 'pine')), [[x - r - 0.035, -(y + r * 0.8)], [x, -(y + r + 0.058)], [x + r + 0.035, -(y + r * 0.8)]].reverse().map(([u, v]) => [u!, v!] as const), 0, deep * 0.62)); z = zw + deep * 0.5 + 0.0006; }
    outward(b, [x, y, z], () => b.lathe(ivory, [0, 0, 0], [[r, 0], [0, 0.0006]], 44));
    // Figures or strokes, then the hands.
    const at = (a: number, k: number, up: number): Vec3 => [x + Math.sin(a) * r * k, y + Math.cos(a) * r * k, z + up], plain = kind === 5 || kind === 0;
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; if (plain || kind === 4) b.place(at(a, 0.86, 0.0011), 0, () => b.quad(black, [-r * (k % 3 ? 0.012 : 0.026), -r * 0.08, 0], [r * (k % 3 ? 0.024 : 0.052), 0, 0], [0, r * 0.16, 0], { bake: false }), { roll: -k * 30 }); if (!plain) front(b, numbers, at(a, kind === 4 ? 0.64 : 0.78, 0.0012), r * 0.25, r * 0.25, cell(k, 4, 3)); }
    const hand = (turn: number, long: number, wide: number, up: number, brush = black): void => { b.place([x, y, z + up], 0, () => { b.polygon(brush, [[-wide, -r * 0.14, 0], [wide, -r * 0.14, 0], [wide * 0.8, r * long * 0.9, 0], [0, r * long, 0], [-wide * 0.8, r * long * 0.9, 0]], { bake: false }); }, { roll: -turn * 360 }); };
    hand(minutes / 720 % 1, 0.52, r * 0.032, 0.003); hand(minutes / 60 % 1, 0.8, r * 0.022, 0.0042); if (kind === 0 || kind === 7) hand(((minutes * 60) % 60) / 60, 0.84, r * 0.008, 0.0052, dyed(p, 'gloss', '#b3291d'));
    outward(b, [x, y, z + 0.002], () => b.lathe(kind === 3 ? p.paint(BRASS) : black, [0, 0, 0], [[r * 0.055, 0], [r * 0.05, 0.004], [0, 0.005]], 14));
    const sw = Math.min(cw * 0.8, 0.3), sh = sw / 5.5, sy = y - Math.min(cw, ch) * 0.5; b.box(dyed(p, 'slate', '#2b2f33'), [x - sw / 2 - 0.004, sy - sh / 2 - 0.004, zw], [x + sw / 2 + 0.004, sy + sh / 2 + 0.004, zw + 0.006], { bevel: 0.0015 }); front(b, slates, [x, sy, zw + 0.0064], sw, sh, cell(i, columns, rows));
  });
}

/** A line of tape that divides a room: along the floor toward the wall, over a desk if `desk` = [from, to, height] says so (metres from the wall), and up the wall by `h`. Its door is drawn as on a plan, `door` metres from the wall, with a bicycle bell beside it. */
function tapeLine(p: Piece): void {
  const { b, h, d } = p, t = num(p.item.tape, 0.05), yellow = str(p.item.color, '#e2b71c'), tape = dyed(p, 'plastic', yellow), ink = dyed(p, 'plastic', '#1b1b1d'), zw = -d / 2, door = num(p.item.door, Math.min(1.5, d * 0.6)), leaf = 0.55, y = 0.0014, desk = Array.isArray(p.item.desk) ? p.item.desk.map(Number) as [number, number, number] : null;
  const strip = (from: Vec3, to: Vec3, across: Vec3): void => { b.quad(tape, from, across, [to[0] - from[0], to[1] - from[1], to[2] - from[2]], { bake: false }); };
  const floor = (z0: number, z1: number): void => { for (let z = z0; z < z1 - 0.01;) { const e = Math.min(z1, z + between(p, 0.7, 1.4)), k = jitter(p, 0.0012); strip([-t / 2 + k, y, e], [-t / 2 - k, y + 0.0002, z], [t, 0, 0]); z = e; } };
  const zd = zw + door; if (desk) { floor(zw + desk[1], Math.max(zw + desk[1], zd - leaf / 2)); } else floor(zw, zd - leaf / 2); floor(zd + leaf / 2, d / 2);
  // Up the front of the desk, over it, and on up the wall as far as the lamp.
  if (desk) { const [a, c, top] = desk; strip([-t / 2, top - 0.03, zw + c + 0.0012], [-t / 2, top + 0.001, zw + c + 0.0012], [t, 0, 0]); strip([-t / 2, top + 0.0014, zw + c], [-t / 2, top + 0.0014, zw + a], [t, 0, 0]); strip([-t / 2, top, zw + 0.0014], [-t / 2, h, zw + 0.0014], [t, 0, 0]); } else strip([-t / 2, 0, zw + 0.0014], [-t / 2, h, zw + 0.0014], [t, 0, 0]);
  // A corner that has been stuck down again and again, and the grey of socks along both edges.
  b.grid(tape, 4, 4, (u, v) => [(u - 0.5) * t, h - 0.001 + v * 0.016, zw + 0.0014 + 0.012 * v * v]); b.grid(tape, 4, 4, (u, v) => [(0.5 - u) * t, h - 0.001 + v * 0.016, zw + 0.001 + 0.012 * v * v]);
  for (let i = 0; i < 6; i++) rubbed(p, { finish: 'plastic', color: '#8f8052' }, [(p.random() < 0.5 ? -1 : 1) * t * 0.4, y + 0.0004, between(p, zd + leaf * 0.6, d / 2 - 0.1)], [t * 0.12, 0, 0], [0, 0, -between(p, 0.03, 0.09)], { ground: yellow });
  // The door: two jambs, a leaf standing open and the quarter circle it swings through, in black felt pen on its own sheet of tape.
  const pen = (from: Vec2, to: Vec2, wide = 0.006): void => { b.along([from[0], y + 0.0012, from[1]], [to[0], y + 0.0012, to[1]], (l) => b.box(ink, [-wide / 2, 0, -0.0003], [wide / 2, l, 0.0003], LOOSE)); };
  for (const e of [-1, 1]) { pen([-t * 0.75, zd + e * leaf / 2], [t * 0.75, zd + e * leaf / 2], 0.009); }
  pen([0, zd - leaf / 2], [leaf * 0.985, zd - leaf / 2 + 0.012]); pen([0, zd - leaf / 2 + 0.03], [leaf * 0.985, zd - leaf / 2 + 0.04]); pen([leaf * 0.985, zd - leaf / 2 + 0.012], [leaf * 0.985, zd - leaf / 2 + 0.04]);
  const arc = many(15, (i): Vec2 => { const a = i / 14 * Math.PI / 2; return [Math.cos(a) * leaf, zd - leaf / 2 + Math.sin(a) * leaf]; }); for (let i = 0; i < 14; i += 2) pen(arc[i]!, arc[i + 1]!, 0.004);
  const said = words(p, 'ink', texts(p.item.text, ['door']).join('\n'), [yellow, '#1b1b1d'], 2.6, { finish: 'plastic' }); patch(b, said, [t * 0.9, y + 0.0004, zd - leaf / 2 - 0.02], [0.13, 0, 0], [0, 0, -0.05]);
  if (p.item.bell === false) return;
  // The bell, on a block of wood stuck to the wall beside the tape.
  const by = Math.min(h - 0.15, 1.02), bx = t / 2 + 0.05; board(p, wood('#c49d68', 'pine'), [bx - 0.03, by - 0.03, zw], [bx + 0.03, by + 0.03, zw + 0.018]); outward(b, [bx, by, zw + 0.018], () => { b.cylinder(p.paint(STEEL), [0, 0, 0], [0, 0.012, 0], 0.007, { segments: 10 }); b.lathe(p.paint({ finish: 'chrome' }), [0, 0.01, 0], [[0.026, 0], [0.027, 0.002], [0.0265, 0.008], [0.02, 0.016], [0.009, 0.02], [0, 0.0205]], 30); }); b.tube(p.paint(IRON), [[bx + 0.02, by - 0.012, zw + 0.02], [bx + 0.036, by - 0.02, zw + 0.024], [bx + 0.048, by - 0.012, zw + 0.03]], 0.0032, { segments: 6, smooth: 2 });
}

/** Portraits of everybody who ever came to the door, still in their coats: pencil on grey board, pinned edge to edge in rows; `gap` leaves the last places free. */
function portraitWall(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, cw = 0.174, ch = 0.236, columns = Math.max(1, Math.floor(w / cw)), rows = Math.max(1, Math.floor(h / ch)), n = columns * rows - num(p.item.gap, 3), pins = [BRASS, STEEL, enamel('#e0ddd2')], board = p.paint(paper('#94948f'));
  const seen = many(Math.min(4, Math.ceil(n / 12)), (k) => b.print(p.zone, { name: 'faces:4x3', colors: ['#b1b1b1', '#2e2e2e'], aspect: 4 * 0.165 / (3 * 0.225), seed: 101 + k * 37 + Math.floor(num(p.item.variant, 0)) }, 'paper'));
  for (let i = 0; i < n; i++) {
    const turn = Math.floor(i / 12), x = (i % columns + 0.5 - columns / 2) * cw + jitter(p, 0.0015), y = h - (Math.floor(i / columns) + 0.5) * ch + jitter(p, 0.002), pw = 0.165 * between(p, 0.98, 1.03), ph = 0.225 * between(p, 0.98, 1.03), [u0, v0, u1, v1] = cell((i * 7 + turn * 5) % 12, 4, 3);
    // Every other time round the same twelve look the other way.
    b.place([x, y + ph / 2 - 0.008, zw], 0, () => {
      b.box(board, [-pw / 2, 0.008 - ph, 0.0004], [pw / 2, 0.008, 0.0024], LOOSE); front(b, seen[turn % seen.length]!, [0, 0.008 - ph / 2, 0.0027], pw - 0.002, ph - 0.002, Math.floor(turn / seen.length) % 2 ? [u1, v0, u0, v1] : [u0, v0, u1, v1]);
      outward(b, [0, 0, 0.0026], () => b.lathe(p.paint(pick(p, pins)), [0, 0, 0], [[0.0046, 0], [0.004, 0.002], [0, 0.003]], 8));
    }, { roll: jitter(p, 0.7), pitch: -between(p, 0, 1.4) });
  }
}

/** Pads from a counter where people try pens: loops, hellos and names, a frame for each; and in one corner of every other sheet `mark`, always in the same green. */
function padFrames(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, fw = h * 0.74, n = Math.max(1, Math.round(w / (fw + 0.08))), said = texts(p.item.text, ['Hello', 'hello hello', 'Marta', 'blue?', 'Good morning', 'Leo Leo Leo', 'yes this one', 'Hello again']), mark = str(p.item.mark, 'Today it rained');
  const sheets = words(p, 'ink+loops', many(n, (i) => said[i % said.length]!), ['#efeadb', '#27365e', '#26262b'], fw * n / h, { columns: n }), green = words(p, 'ink', mark, ['#efeadb', '#1f7a46'], 6);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * (w / n), iw = fw - 0.05, ih = h - 0.05; b.place([x, 0, 0], 0, () => {
      frame(p, wood(str(p.item.color, '#2f2a26'), 'walnut'), [0, h / 2, zw], iw, ih, { wide: 0.022, deep: 0.02 }); b.quad(p.paint(paper('#e3dfd2')), [-iw / 2, h / 2 - ih / 2, zw + 0.004], [iw, 0, 0], [0, ih, 0], { bake: false });
      const pw = iw - 0.045, ph = ih - 0.05; b.box(p.paint(paper('#efeadb')), [-pw / 2, h / 2 - ph / 2, zw + 0.004], [pw / 2, h / 2 + ph / 2, zw + 0.0065], LOOSE); front(b, sheets, [0, h / 2 + ph * 0.08, zw + 0.0068], pw * 0.96, ph * 0.76, cell(i, n, 1)); if (i % 2 === 0) front(b, green, [pw * 0.13, h / 2 - ph * 0.42, zw + 0.0068], pw * 0.66, pw * 0.11);
      // The gummed edge along the top, torn.
      b.box(p.paint(cloth('#8c3a2c')), [-pw / 2, h / 2 + ph / 2 - 0.006, zw + 0.0062], [pw / 2, h / 2 + ph / 2 + 0.0004, zw + 0.0078], LOOSE);
    }, { roll: jitter(p, 0.5) });
  }
}

/** Games in their boxes from floor to top, spines out, with why each of them failed written on its spine. `text`: the reasons, used in turn. */
function gameShelf(p: Piece): void {
  const { b, w, h, d } = p, oak = wood(str(p.item.color, '#b98f5e')), t = 0.022, levels = Math.max(2, Math.round(h / 0.34)), pitch = (h - t - 0.06) / levels, bays = Math.max(1, Math.round(w / 0.9)), iw = (w - t * (bays + 1)) / bays;
  const why = texts(p.item.text, ['Too long', 'Nobody won', 'Grandma won', 'Too many bears', 'The dog ate it', 'Rules: 41 pages', 'Everyone cried', 'Fun for one', 'Ends at once', 'Needs a lake', 'Too honest', 'Only on Sundays', 'It was chess', 'Dice too big', 'Glue', 'No idea']), hues = ['#7c3b32', '#2f5470', '#c2963e', '#4f6a4a', '#8a5a7c', '#d6cdb6', '#3a3d44', '#b5633a', '#6f8f98', '#a7a24e'], labels = words(p, 'paint', why, ['#efe8d3', '#2a2723'], 7 * 2 / Math.ceil(why.length / 2), { columns: 2 }), rows = Math.ceil(why.length / 2);
  for (let i = 0; i <= bays; i++) board(p, oak, [-w / 2 + i * (iw + t), 0, -d / 2], [-w / 2 + i * (iw + t) + t, h, d / 2], 0.003, true);
  b.quad(p.paint(oak), [-w / 2, 0, -d / 2 + 0.004], [w, 0, 0], [0, h, 0]); board(p, oak, [-w / 2 + t, 0, -d / 2 + 0.02], [w / 2 - t, 0.06, d / 2 - 0.02]);
  let count = 0; const all = num(p.item.n, 112);
  for (let k = 0; k <= levels; k++) for (let a = 0; a < bays; a++) {
    const x0 = -w / 2 + t + a * (iw + t), y = 0.06 + k * pitch; board(p, oak, [x0, y, -d / 2 + 0.004], [x0 + iw, y + t, d / 2 - 0.003]); if (k === levels) continue;
    // Boxes lie in piles, the largest below; each row ends where the next pile would not fit.
    for (let x = x0 + 0.006; ;) {
      const long = between(p, 0.36, 0.42), room = pitch - t - 0.012; if (x + long > x0 + iw - 0.004 || count >= all) break;
      let up = y + t; for (let q = 0; q < 7 && count < all; q++) {
        const thick = between(p, 0.046, 0.068); if (up + thick > y + t + room) break;
        const lw = long * between(p, 0.93, 1), deep = Math.min(d - 0.05, between(p, 0.2, 0.27)), color = hues[Math.floor(p.random() * hues.length)]!, z1 = d / 2 - 0.014 - p.random() * 0.012, xm = x + long / 2 + jitter(p, 0.003); count++;
        b.place([xm, up, 0], jitter(p, 1.4), () => {
          b.box(dyed(p, 'paper', blend(color, '#ffffff', 0.25)), [-lw / 2 + 0.002, 0, z1 - deep], [lw / 2 - 0.002, thick * 0.4, z1 - 0.002], LOOSE); b.box(p.paint({ finish: 'gloss', color }), [-lw / 2, thick * 0.22, z1 - deep - 0.002], [lw / 2, thick, z1], { bevel: 0.0015, occlude: false });
          const lh = Math.min(thick * 0.5, lw * 0.6 / 7); front(b, labels, [jitter(p, lw * 0.14), thick * 0.61, z1 + 0.0005], lh * 7, lh, cell((count * 5) % why.length, 2, rows));
        });
        up += thick + 0.0004;
      }
      x += long + 0.008;
    }
  }
}

/** The bare frame of a bicycle with its fork, on two pegs in the wall: lugs picked out in gold, tape on the top tube where a label was to go. */
function bicycleFrame(p: Piece): void {
  const { b, w, d } = p, z = d / 2 - 0.05, zw = -d / 2, k = w / 1.05, green = enamel(str(p.item.color, '#1f3d2c')), gold = dyed(p, 'gloss', '#c69a3c'), y = 0.06, at = (u: number, v: number, o = 0): Vec3 => [(u - 0.5) * k, y + v * k, z + o];
  const bb = at(0.42, 0.0), seat = at(0.29, 0.5), head = at(0.79, 0.52), low = at(0.815, 0.4), rear = at(0.0, 0.06), tube = (from: Vec3, to: Vec3, r: number): void => { b.tube(p.paint(green), [from, to], r, { segments: 14 }); };
  tube(bb, seat, 0.0145); tube(seat, lerp(head, low, 0.16), 0.0135); tube(bb, lerp(head, low, 0.86), 0.0155); tube(lerp(head, low, -0.12), lerp(head, low, 1.12), 0.018); b.cylinder(p.paint(green), [bb[0], bb[1], z - 0.034], [bb[0], bb[1], z + 0.034], 0.021, { segments: 20 }); b.cylinder(dyed(p, 'blackMetal', '#4b4a46'), [bb[0], bb[1], z - 0.0345], [bb[0], bb[1], z + 0.0345], 0.0165, { segments: 18, bevel: 0 });
  for (const s of [-1, 1]) { b.tube(p.paint(green), [[bb[0] - 0.015, bb[1] + 0.003, z + s * 0.018], [bb[0] - 0.09, bb[1] + 0.014, z + s * 0.03], [rear[0], rear[1], z + s * 0.06]], 0.0085, { segments: 9, smooth: 2, taper: (t) => 1 - 0.35 * t }); b.tube(p.paint(green), [[seat[0] - 0.006, seat[1] - 0.022, z + s * 0.015], [rear[0] + 0.004, rear[1] + 0.008, z + s * 0.06]], 0.0068, { segments: 8, taper: (t) => 1 - 0.25 * t }); outward(b, [rear[0] - 0.004, rear[1], z + s * 0.06 - 0.0025], () => b.prism(p.paint({ finish: 'chrome' }), [[-0.018, -0.02], [0.02, -0.018], [0.026, 0.006], [0.006, 0.02], [0.004, 0.006], [-0.018, 0.004]].map(([x, q]) => [x!, q!] as const).reverse(), 0, 0.005, { bottom: true, bake: false })); }
  for (const [q, dir, r] of [[seat, bb, 0.0165], [lerp(head, low, 0.16), seat, 0.0155], [lerp(head, low, 0.86), bb, 0.0175], [bb, seat, 0.0165], [bb, head, 0.0175]] as const) { const to = lerp(q, dir, 0.05 / Math.max(0.05, Math.hypot(dir[0] - q[0], dir[1] - q[1]))); b.tube(p.paint({ ...green, color: blend(String(green.color), '#000000', 0.25) }), [q, to], r, { segments: 14 }); b.tube(gold, [lerp(to, q, 0.03), to], r + 0.0007, { segments: 14 }); }
  // The fork, turned a little to one side; its blades rake forward.
  const crown = lerp(head, low, 1.16); b.box(p.paint(green), [crown[0] - 0.014, crown[1] - 0.012, z - 0.042], [crown[0] + 0.014, crown[1] + 0.008, z + 0.042], { bevel: 0.005 }); for (const s of [-1, 1]) b.tube(p.paint(green), [[crown[0], crown[1], z + s * 0.036], [crown[0] + 0.03, crown[1] - 0.16 * k, z + s * 0.044], [crown[0] + 0.062, crown[1] - 0.29 * k, z + s * 0.048], [crown[0] + 0.105, crown[1] - 0.355 * k, z + s * 0.049]], 0.0105, { segments: 10, smooth: 3, taper: (t) => 1 - 0.45 * t }); b.cylinder(p.paint({ finish: 'chrome' }), lerp(head, low, -0.12), lerp(head, low, -0.32), 0.0125, { segments: 14 });
  const mid = lerp(seat, head, 0.45); b.along(lerp(seat, head, 0.4), lerp(seat, head, 0.5), (l) => b.cylinder(p.paint(paper('#e2d6b4')), [0, 0, 0], [0, l, 0], 0.0143, { segments: 16, bevel: 0 })); b.place([mid[0], mid[1], mid[2] + 0.0148], 0, () => front(b, words(p, 'pencil', str(p.item.text, 'Customer'), ['#e2d6b4', '#3b3a3c'], 4), [0, 0, 0], 0.046, 0.0115), { roll: Math.atan2(head[1] - seat[1], head[0] - seat[0]) * 57.3 });
  for (const t of [0.12, 0.84]) { const q = lerp(seat, head, t), py = q[1] - 0.026; board(p, wood('#7a5534'), [q[0] - 0.03, py - 0.045, zw], [q[0] + 0.03, py + 0.045, zw + 0.018], 0.005); for (const e of [-1, 1]) screw(p, [q[0], py + e * 0.034, zw + 0.018], 0.004); b.tube(p.paint(wood('#a57a4c')), [[q[0], py, zw + 0.01], [q[0], py, z + 0.006], [q[0], py + 0.012, z + 0.03]], 0.0125, { segments: 12, smooth: 1 }); b.cylinder(p.paint(cloth('#8a8478', 'wool')), [q[0], py, z - 0.02], [q[0], py, z + 0.016], 0.0137, { segments: 12 }); }
}

/** The unfinished guitar whose back is a front door, `k` times as large as life: its foot at 0, its back toward -z, its top `GUITAR` in front of that. */
const GUITAR = 0.095;
export function guitarOf(p: Piece, k: number, red = '#4a3022'): void {
  const { b } = p, deep = GUITAR, pale = p.paint(wood('#dcbf8f', 'pine')), door = p.paint(wood(red, 'walnut')), side = p.paint(wood('#8d5a34', 'walnut'));
  const body: readonly Vec2[] = [[0, 0], [0.09, 0.004], [0.155, 0.035], [0.187, 0.1], [0.178, 0.17], [0.137, 0.225], [0.12, 0.262], [0.128, 0.31], [0.143, 0.355], [0.132, 0.415], [0.09, 0.462], [0.04, 0.478], [0, 0.48]], half = body.flatMap((q, i) => (i + 1 < body.length ? many(3, (j): Vec2 => { const g = (o: number): Vec2 => { const n = i + o; return n < 0 ? [-body[-n]![0], body[-n]![1]] : n >= body.length ? [-body[2 * body.length - 2 - n]![0], body[2 * body.length - 2 - n]![1]] : body[n]!; }, t = j / 3, [a, c, e, f] = [g(-1), g(0), g(1), g(2)]; return [0, 1].map((m) => 0.5 * (2 * c[m]! + (e[m]! - a[m]!) * t + (2 * a[m]! - 5 * c[m]! + 4 * e[m]! - f[m]!) * t * t + (3 * c[m]! - a[m]! - 3 * e[m]! + f[m]!) * Math.pow(t, 3))) as unknown as Vec2; }) : [q])), ring = [...half, ...half.slice(1, -1).reverse().map(([x, y]): Vec2 => [-x, y])];
  const scaled = ring.map(([x, y]): Vec2 => [x * k, -y * k]); outward(b, [0, 0, 0], () => { b.prism(side, scaled, 0.002, deep - 0.002, { top: false }); b.prism(pale, scaled, deep - 0.004, deep, { sides: pale }); });
  // The back: three boards of the door, with the lock's plate and the hole a key went through.
  const boards = [-0.2, -0.062, 0.066, 0.2]; for (let i = 0; i < 3; i++) { const x0 = boards[i]! * k + 0.0002, x1 = boards[i + 1]! * k - 0.0002, clip = clipX(ring.map(([x, y]): Vec2 => [x * k, y * k]), x0, x1); outward(b, [0, 0, 0], () => b.prism(i === 1 ? p.paint(wood(blend(red, '#ffffff', 0.05), 'walnut')) : door, clip.map(([x, y]) => [x, -y] as const), -0.0025, 0.0025, { bottom: true })); }
  b.place([0, 0, -0.0026], 180, () => {
    const kx = 0.032 * k, ky = 0.2 * k, brass = dyed(p, 'brass', '#9d7f3c'); outward(b, [kx, ky, 0], () => b.prism(brass, [[-0.017, -0.05], [0.017, -0.05], [0.017, 0.05], [-0.017, 0.05]].map(([x, q]) => [x!, q!] as const), 0, 0.0016)); for (const e of [-1, 1]) screw(p, [kx, ky + e * 0.041, 0.0016], 0.0035);
    const dark = dyed(p, 'velvet', '#0b0a09'); outward(b, [kx, ky + 0.006, 0.0019], () => b.lathe(dark, [0, 0, 0], [[0.0062, 0], [0, 0]], 16)); b.polygon(dark, [[kx - 0.0026, ky + 0.004, 0.002], [kx - 0.005, ky - 0.017, 0.002], [kx + 0.005, ky - 0.017, 0.002], [kx + 0.0026, ky + 0.004, 0.002]], { bake: false });
    rubbed(p, wood('#b48a5c'), [kx + 0.045 * k, ky + 0.01, 0.0003], [0.02, 0, 0], [0, 0.034, 0], { ground: red }); for (const y of [0.09, 0.225, 0.36]) b.box(p.paint(wood(blend(red, '#c79a66', 0.45), 'walnut')), [-0.112 * k, (y - 0.024) * k, -0.001], [-0.08 * k, (y + 0.024) * k, 0.0003], LOOSE); // where its hinges were let in
  });
  // The top is still white wood with a pencil line where the bridge will be; the neck has no frets yet.
  outward(b, [0, 0.315 * k, deep + 0.0002], () => { b.lathe(dyed(p, 'velvet', '#17120e'), [0, 0, 0], [[0.048 * k, 0], [0, 0]], 34); }); for (const r of [0.052, 0.058]) hoop(b, p.paint(wood(r > 0.055 ? '#5a3521' : '#a86f3f', 'walnut')), [0, 0.315 * k, deep], r * k, 0.0012, 2, 36);
  for (const y of [0.13, 0.15]) b.box(dyed(p, 'paper', '#6b6660'), [-0.09 * k, y * k, deep], [0.09 * k, y * k + 0.0006, deep + 0.0004], LOOSE);
  b.box(p.paint(wood('#7d4f2e', 'walnut')), [-0.026 * k, 0.45 * k, deep - 0.012], [0.026 * k, 0.8 * k, deep + 0.004], { bevel: 0.009 }); b.box(p.paint(wood('#3b2519', 'walnut')), [-0.026 * k, 0.4 * k, deep + 0.002], [0.026 * k, 0.795 * k, deep + 0.008], { bevel: 0.001 });
  outward(b, [0, 0, deep - 0.014], () => b.prism(p.paint(wood('#7d4f2e', 'walnut')), [[24, 795], [36, 820], [34, 940], [12, 955], [-12, 955], [-34, 940], [-36, 820], [-24, 795]].map(([x, y]) => [x! * k / 1000, -y! * k / 1000] as const), 0, 0.015, { bottom: true })); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) outward(b, [s * 0.022 * k, (0.838 + i * 0.036) * k, deep + 0.0012], () => b.lathe(dyed(p, 'velvet', '#17120e'), [0, 0, 0], [[0.0045, 0], [0, 0]], 12));
  // A clamp that still holds the glue at the waist.
  const cx = 0.122 * k; b.box(p.paint(IRON), [cx + 0.012, 0.255 * k, -0.02], [cx + 0.022, 0.275 * k, deep + 0.03], { bevel: 0.002 }); b.box(p.paint(IRON), [cx - 0.03, 0.258 * k, -0.02], [cx + 0.014, 0.272 * k, -0.01], LOOSE); b.box(p.paint(IRON), [cx - 0.03, 0.258 * k, deep + 0.018], [cx + 0.014, 0.272 * k, deep + 0.03], LOOSE); b.cylinder(p.paint(STEEL), [cx - 0.018, 0.265 * k, deep + 0.004], [cx - 0.018, 0.265 * k, deep + 0.06], 0.0042, { segments: 8 }); b.cylinder(p.paint(wood('#c09258')), [cx - 0.018, 0.265 * k, deep + 0.055], [cx - 0.018, 0.265 * k, deep + 0.1], 0.0105, { segments: 12 }); for (const z of [-0.01, deep]) b.box(p.paint(wood('#dcc090', 'pine')), [cx - 0.032, 0.253 * k, z], [cx - 0.004, 0.277 * k, z + (z < 0 ? 0.0075 : 0.005)], LOOSE);
}

/** A guitar without strings on a stand, seen from behind or in front: its back is a front door's boards, with the marks of three hinges filled and the keyhole still open. `front` true turns the unfinished top to the room. */
function doorGuitar(p: Piece): void {
  const { b, w, h, d } = p, turned = p.item.front === true, k = (h - 0.06) / 0.98;
  // A stand of two bent rods, then the guitar leaning in it.
  for (const s of [-1, 1]) b.tube(p.paint(IRON), [[s * w * 0.4, 0.006, d * 0.42], [s * w * 0.3, 0.05, d * 0.12], [s * 0.05, 0.42 * k, -d * 0.24], [0, 0.62 * k, -d * 0.36]], 0.006, { segments: 8, smooth: 3 }); b.tube(p.paint(IRON), [[0, 0.62 * k, -d * 0.36], [0, 0.006, -d * 0.48]], 0.006, { segments: 8 }); for (const s of [-1, 1]) b.tube(p.paint(RUBBER), [[s * w * 0.31, 0.058, d * 0.13], [s * w * 0.24, 0.062, d * 0.3], [s * w * 0.24, 0.085, d * 0.34]], 0.0085, { segments: 8, smooth: 2 });
  b.place([0, 0.068, d * 0.12], 0, () => b.place([0, 0, turned ? 0 : GUITAR], turned ? 0 : 180, () => guitarOf(p, k, str(p.item.color, '#4a3022'))), { pitch: -9 });
}
/** The part of an outline between two upright lines. */
function clipX(ring: readonly Vec2[], x0: number, x1: number): Vec2[] {
  const cut = (list: readonly Vec2[], x: number, keep: 1 | -1): Vec2[] => list.flatMap((q, i) => { const r = list[(i + 1) % list.length]!, a = (q[0] - x) * keep, c = (r[0] - x) * keep, out: Vec2[] = a >= 0 ? [q] : []; if (a * c < 0) { const t = a / (a - c); out.push([x, q[1] + (r[1] - q[1]) * t]); } return out; });
  return cut(cut(ring, x0, 1), x1, -1);
}

export const kinds = { 'clock-wall': clockWall, 'tape-line': tapeLine, 'portrait-wall': portraitWall, 'pad-frames': padFrames, 'game-shelf': gameShelf, 'frame-on-pegs': bicycleFrame, 'door-guitar': doorGuitar };
