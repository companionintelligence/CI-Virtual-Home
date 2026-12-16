// A snapshot of Look around. The director owns the camera, seeking and teardown.
import { displayName } from '../home-names.js';
import { showcase } from '../showcase.js';
import type { HouseSpec, Level, Rect, Room } from '../spec/index.js';
import { levelAt, storeyOf } from '../ui/plan-inset.js';
import { el } from './popup.js';
import type { RuntimeStory } from './runtime.js';

type Point = { x: number; z: number };
type Stop = Point & { level: Level; room?: Room; name: string; index: number; priority: number };

function inside(b: Rect, x: number, z: number) {
  return x >= b.x && x <= b.x + b.w && z >= b.z && z <= b.z + b.d;
}

// Several chapters share a room, and one chapter can visit several rooms.
// Keep the gallery destination, then the current beat, then a film highlight.
function destinations(spec: HouseSpec, rs: RuntimeStory, beat: number, entry: Level, featured: number) {
  const stops = new Map<Room | string, Stop>();
  rs.beats.forEach((b, index) => {
    const chapter = rs.chapters.find(c => c.id === b.chapter);
    if (chapter?.kind === 'ftue' || chapter?.kind === 'outro') return;
    const frame = rs.track?.beats?.[b.id];
    const focus = b.frame?.focus ?? frame?.focus;
    if (!focus) return;
    const [x, y, z] = focus;
    const level = spec.levels.find(l => l.id === frame?.level)
      ?? (chapter?.kind === 'outside' ? entry : spec.levels[levelAt(spec.levels, y)]);
    const room = level.rooms?.find(r => inside(r.bounds, x, z));
    const key = chapter?.kind === 'outside' ? b.chapter : room ?? level.id + '/' + b.chapter;
    const priority = index === featured ? 3 : index === beat ? 2 : b.film ? 1 : 0;
    if ((stops.get(key)?.priority ?? -1) >= priority) return;
    const name = room?.name || chapter?.title || b.popup.title;
    stops.set(key, { level, room, name, index, priority, x, z });
  });
  // Number the whole home once. The demo is always 1, even when the visitor
  // opens the map upstairs or another beat in the same room is playing.
  const all = [...stops.values()];
  const demoLevel = all.find(s => s.index === featured)?.level;
  const order = (s: Stop) => s.index === featured ? -2 : s.level === demoLevel ? -1 : spec.levels.indexOf(s.level);
  return all.sort((a, b) => order(a) - order(b)).map((s, i) => ({ ...s, number: i + 1 }));
}

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, number | string> = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function drawPlan(level: Level, stops: ReturnType<typeof destinations>, eye: Point | null, rows: HTMLButtonElement[]) {
  const plan = svg('svg', { viewBox: '0 0 360 224', 'aria-hidden': 'true', focusable: 'false' });
  const rooms = level.rooms ?? [];
  const bounds = [...level.footprint, ...rooms.map(r => r.bounds)];
  // Include outside stops (the deck, pool, court) even when there is no room rectangle.
  const points: Point[] = [...stops, ...bounds, ...bounds.map(b => ({ x: b.x + b.w, z: b.z + b.d }))];
  // Allow for a camera standing just outside the house, as on the lake deck.
  // A distant fly view gets an edge marker instead of shrinking the whole plan.
  const nearby = eye && points.some(p => Math.hypot(p.x - eye.x, p.z - eye.z) < 10);
  if (nearby) points.push(eye);
  const xs = points.map(p => p.x), zs = points.map(p => p.z);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...zs), bottom = Math.max(...zs);
  const scale = Math.min(316 / Math.max(1, right - left), 180 / Math.max(1, bottom - top));
  const X = (x: number) => 180 + (x - (left + right) / 2) * scale;
  const Z = (z: number) => 112 + (z - (top + bottom) / 2) * scale;
  const rect = (b: Rect, cls: string) => svg('rect', {
    class: cls, x: X(b.x), y: Z(b.z), width: b.w * scale, height: b.d * scale,
  });
  for (const f of level.footprint) plan.append(rect(f, 'dm-floor'));
  for (const room of rooms) plan.append(rect(room.bounds, 'dm-room'));
  for (const { from, to } of level.partitions ?? []) {
    plan.append(svg('line', { x1: X(from[0]), y1: Z(from[1]), x2: X(to[0]), y2: Z(to[1]) }));
  }

  // The SVG is a second hit area for each named, keyboard-operable list button.
  // Draw all numbers above all room rectangles, including tiny exterior rooms.
  const dx = eye ? X(eye.x) - 180 : 0, dy = eye ? Z(eye.z) - 112 : 0;
  const k = Math.max(1, Math.abs(dx) / 170, Math.abs(dy) / 102);
  const cx = 180 + dx / k, cy = 112 + dy / k;
  const pins = svg('g');
  stops.forEach((stop, i) => {
    const row = rows[i];
    const b = stop.room?.bounds;
    let x = X(b ? b.x + b.w / 2 : stop.x), y = Z(b ? b.z + b.d / 2 : stop.z);
    if (eye && Math.hypot(x - cx, y - cy) < 18) {
      // Keep the camera exact and slide the number along the longer room axis.
      if (b && b.d > b.w) y = cy + (y < cy ? -18 : 18);
      else x = cx + (x < cx ? -18 : 18);
    }
    const pin = svg('g', { class: 'dm-pin', transform: `translate(${x} ${y})` });
    if (row.hasAttribute('aria-current')) pin.classList.add('dm-current');
    const number = svg('text', { y: 5.5, 'text-anchor': 'middle' });
    number.textContent = String(stop.number);
    pin.append(svg('circle', { r: 22, fill: 'transparent' }), svg('circle', { r: 14, class: 'dm-disc' }), number);
    pins.append(pin);
    const area = b && rect(b, 'dm-area');
    if (area) plan.append(area);
    const highlight = (on: boolean) => {
      for (const node of [area, pin, row]) node?.classList.toggle('dm-lit', on);
    };
    for (const node of [area, pin, row]) {
      if (!node) continue;
      node.addEventListener('pointerenter', () => highlight(true));
      node.addEventListener('pointerleave', () => highlight(false));
      if (node !== row) {
        const title = svg('title');
        title.textContent = stop.name;
        node.append(title);
        node.addEventListener('click', () => row.click());
      }
    }
    row.onfocus = () => highlight(true);
    row.onblur = () => highlight(false);
  });
  plan.append(pins);
  if (eye) {
    plan.append(svg('circle', { class: 'dm-eye', cx, cy, r: 6 }));
    if (k > 1) plan.classList.add('dm-offsite');
  }
  return plan;
}

export function tourMap(ctx: {
  api: any; root: HTMLElement; rs: any; beat: number; seek: (index: number) => void; close: () => void;
}): { dispose: () => void } {
  const { api, root, beat, seek, close } = ctx;
  const rs: RuntimeStory = ctx.rs;
  const spec: HouseSpec = api.house().spec;
  const entry = spec.levels.find(l => l.id === spec.entry?.level) ?? spec.levels[0];
  const demoId = showcase.find(h => h.id === spec.id || h.slug === rs.slug)?.beat;
  const featured = rs.beats.findIndex(b => b.id === demoId);
  const stops = destinations(spec, rs, beat, entry, featured);
  const demo = stops.find(s => s.index === featured);
  const current = rs.beats[beat];
  const camera = api.camera?.position;
  const active = camera ? spec.levels[storeyOf(spec, [camera.x, camera.y, camera.z])]
    : spec.levels.find(l => l.id === rs.track?.beats?.[current?.id]?.level) ?? entry;
  const focus = current?.frame?.focus;
  const eye = camera ? { x: camera.x, z: camera.z } : focus && { x: focus[0], z: focus[2] };
  const levels = spec.levels.filter(l => l === active || stops.some(s => s.level === l));
  // Touch browsers may leave focus on the page when the flybar button is tapped.
  const opener = root.querySelector('.st-map-btn') ?? document.activeElement;
  const dialog = el('dialog', 'demo-map');
  const home = displayName(spec);
  dialog.setAttribute('aria-label', 'Tour map of ' + home);
  const head = el('div', 'dm-head');
  const heading = el('div');
  heading.append(el('span', 'dm-home', home), el('h2', '', 'Tour map'));
  const exit = el('button', 'dm-close', '×');
  exit.type = 'button';
  exit.setAttribute('aria-label', 'Close tour map');
  exit.onclick = () => close();
  head.append(heading);
  const shortcut = el('button', 'dm-feature');
  if (demo) {
    shortcut.type = 'button';
    shortcut.append(el('span', 'dm-number', String(demo.number)), 'Demo');
    shortcut.setAttribute('aria-label', `1 Demo · ${demo.name} · ${demo.level.name}`);
    shortcut.onclick = () => seek(demo.index);
    head.append(shortcut);
  }
  exit.autofocus = true;
  head.append(exit);
  const floors = el('div', 'dm-floors');
  floors.setAttribute('role', 'group');
  floors.setAttribute('aria-label', 'Floors');
  const body = el('div', 'dm-body');
  const figure = el('div', 'dm-figure');
  const list = el('nav', 'dm-stops');
  body.append(figure, list);
  dialog.append(head, floors, body);

  const buttons = levels.map((level, i) => {
    const button = el('button', '', level.name?.replace(/ Plan$/, '') || 'Floor ' + (i + 1));
    button.type = 'button';
    if (level === active) button.setAttribute('aria-current', 'location');
    button.onclick = () => show(level);
    floors.append(button);
    return button;
  });

  function show(level: Level) {
    shortcut.hidden = demo?.level === level;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(levels[i] === level)));
    const visible = stops.filter(s => s.level === level);
    const rows = visible.map(({ index, name, number }) => {
      const row = el('button', 'dm-stop');
      row.type = 'button';
      row.dataset.beat = String(index);
      if (index === beat) row.setAttribute('aria-current', 'step');
      const text = el('span');
      text.append(el('strong', '', name));
      if (index === featured) text.append(el('span', 'dm-badge', 'Demo'));
      text.append(el('span', 'dm-title', rs.beats[index].popup.title));
      row.append(el('span', 'dm-number', String(number)), text);
      row.onclick = () => seek(index);
      return row;
    });
    const here = level === active && eye;
    const plan = drawPlan(level, visible, here || null, rows);
    figure.replaceChildren(plan);
    if (here) {
      const label = plan.classList.contains('dm-offsite') ? 'View outside plan' : camera ? 'You are here' : 'Current stop';
      figure.append(el('span', 'dm-key', label));
    }
    list.setAttribute('aria-label', buttons[levels.indexOf(level)].textContent + ' stops');
    list.replaceChildren(...rows);
    if (!rows.length) list.append(el('p', '', 'Choose another floor for tour stops.'));
    list.scrollTop = 0;
  }

  show(active);
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  };
  // Keep the viewer's pointer-up blur and fly shortcuts out of the modal.
  dialog.onpointerup = e => e.stopPropagation();
  dialog.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      const controls = dialog.querySelectorAll<HTMLButtonElement>('button:not([hidden])');
      const first = controls[0], last = controls[controls.length - 1];
      if (e.shiftKey && e.target === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && e.target === last) { e.preventDefault(); first.focus(); }
    }
    const i = buttons.indexOf(e.target as HTMLButtonElement);
    if (i >= 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const next = buttons[(i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
      next.focus();
      next.click();
    }
    if (list.contains(e.target as Node) && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const row = e.target as HTMLButtonElement;
      const next = e.key === 'ArrowDown' ? row.nextElementSibling : row.previousElementSibling;
      if (next instanceof HTMLButtonElement) next.focus();
    }
  };
  root.append(dialog);
  dialog.showModal();
  return { dispose() {
    if (!dialog.parentNode) return;
    dialog.close();
    dialog.remove();
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    // After a seek the flybar becomes inert. On phones Fly is in a closed menu,
    // so recover lost focus once the director has mounted the destination card.
    requestAnimationFrame(() => {
      if (!root.isConnected || root.dataset.fly !== '0') return;
      if (document.activeElement !== opener && document.activeElement !== document.body) return;
      const target = root.querySelector<HTMLElement>('.st-card:not([hidden]) .st-try') ?? root.querySelector<HTMLElement>('.vh-play');
      target?.focus({ preventScroll: true });
    });
  } };
}
