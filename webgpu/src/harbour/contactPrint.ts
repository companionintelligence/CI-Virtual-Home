// Rose’s fictional film has one fixed viewpoint. Only the brass case and light change.
export function contactPrint(afternoon: boolean) {
  const sheet = document.createElement('canvas');
  sheet.className = 'quay-print';
  sheet.width = 672;
  sheet.height = 224;
  sheet.setAttribute('role', 'img');
  sheet.setAttribute(
    'aria-label',
    afternoon
      ? 'Later. Empty hook, brass case under the striped awning.'
      : 'Earlier. Empty hook, brass case on the slipway.'
  );
  const c = sheet.getContext('2d');
  if (!c) return sheet;
  c.scale(2, 2);
  const ink = '#14292e',
    ivory = '#ffe2b1';
  function rect(x: number, y: number, w: number, h: number, colour: string) {
    c!.fillStyle = colour;
    c!.fillRect(x, y, w, h);
  }
  function paint(path: string, colour: string) {
    c!.fillStyle = colour;
    c!.fill(new Path2D(path));
  }
  rect(0, 0, 336, 112, ink);
  rect(9, 0, 318, 67, afternoon ? '#ffba76' : '#acd9dd');
  disk(afternoon ? 165 : 96, afternoon ? 38 : 23, 15, '#fff1cc');
  paint('M9 32L24 36L53 28L77 40L88 37L103 44L130 34L148 43L174 38L199 45V60H9Z', '#6e9290');
  rect(9, 52, 318, 60, '#326668');
  for (let i = 0; i < 42; i++) rect(((i * 57) % 292) + 12, ((i * 13) % 52) + 53, (i % 6) + 5, 1, '#ffe1a050');
  paint('M200 20L289 6L327 21V86H200Z', '#864731');
  for (let x = 207; x < 325; x += 6) rect(x, 23, 1, 63, '#5d3b31');
  rect(221, 37, 82, 49, ink);
  for (let i = 0; i < 6; i++) rect(226 + i * 12, 43, 10, 11, i === 3 ? '#ffcd80' : '#68898c');
  for (let i = 0; i < 12; i++) {
    c.save();
    c.translate(203 + i * 10, 19);
    const fill = i % 2 ? ivory : '#256594';
    paint('M0 0H10L4 17Q-1 25-6 17Z', fill);
    c.restore();
  }
  paint('M9 77H327V97H9Z', '#a26e45');
  for (let i = 0; i < 14; i++) rect(9 + i * 23, 77, 1, 20, '#523a25');
  paint('M9 85H327V97H9ZM12 97H26V112H12ZM174 97H185V112H174ZM294 97H308V112H294Z', '#573e33');
  rect(9, 91, 318, 3, ink);
  rect(40, 10, 9, 95, ink);
  rect(29, 11, 61, 6, ink);
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.stroke(new Path2D('M78 16V29C93 42 69 46 73 34'));
  function disk(x: number, y: number, r: number, colour: string) {
    c!.beginPath();
    c!.arc(x, y, r, 0, Math.PI * 2);
    c!.fillStyle = colour;
    c!.fill();
  }
  const x = afternoon ? 261 : 131;
  disk(x, 70, 26, '#ffe79744');
  rect(x - 21, 62, 42, 20, ink);
  rect(x - 19, 64, 38, 15, '#d08727');
  rect(x - 19, 70, 38, 2, ink);
  for (const i of [-13, 11]) rect(x + i, 64, 3, 15, '#fff1b7');
  rect(x - 4, 69, 8, 6, ivory);
  c.lineWidth = 2;
  c.strokeRect(x - 7, 58, 14, 5);
  c.strokeStyle = '#ffeea5';
  c.stroke(new Path2D('M' + (x - 26) + ' 64v-12h10m32 0h10v12'));
  for (let y = 4; y < 112; y += 13) for (const edge of [2, 329]) rect(edge, y, 5, 7, '#c7b892');
  return sheet;
}
