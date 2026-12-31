// Coordinates are in marker pixels. A moving label can only use space next to
// its own building. Existing names and all other touch targets have priority.
interface Box { x: number; y: number; width: number; height: number }
export interface Pin { building: Box; name: Box }

export function placeLabels(pins: Pin[], width: number, height: number) {
  const edge = 6;
  const fits = (b: Box) => b.x >= edge && b.y >= edge && b.x + b.width <= width - edge && b.y + b.height <= height - edge;
  const overlaps = (a: Box, b: Box) => a.x < b.x + b.width + 2 && a.x + a.width + 2 > b.x &&
    a.y < b.y + b.height + 2 && a.y + a.height + 2 > b.y;
  const occupied = pins.map(p => p.building);
  const slots = pins.map(({ building: b, name }) => {
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    if (x < 0 || x > width || y < 0 || y > height) return null;
    if (!fits(name)) return undefined;
    occupied.push(name);
    return name;
  });
  return slots.map((slot, i) => {
    if (slot !== undefined) return slot;
    const { building: b, name } = pins[i];
    const x = Math.max(edge, Math.min(width - edge - name.width, b.x + (b.width - name.width) / 2));
    const y = b.y + (b.height - name.height) / 2;
    const candidates = [
      { ...name, x, y: b.y + b.height },
      { ...name, x, y: b.y - name.height },
      { ...name, x: b.x + b.width, y },
      { ...name, x: b.x - name.width, y },
    ];
    const free = candidates.find(c => fits(c) && !occupied.some(o => o !== b && overlaps(c, o)));
    if (free) occupied.push(free);
    return free ?? null;
  });
}
