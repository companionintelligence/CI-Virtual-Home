// Original arcade illustration for the guest-room TV. One mipmapped texture
// on the existing glass face, with no external assets or per-frame uploads.
export function racingDisplay(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const c = canvas.getContext('2d')!;
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  function shape(color: string | CanvasGradient, ...points: number[]) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  }
  const sky = c.createLinearGradient(0, 0, 0, 275);
  sky.addColorStop(0, '#282067');
  sky.addColorStop(.45, '#cc437c');
  sky.addColorStop(1, '#ffb959');
  c.fillStyle = sky;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#ffe794';
  c.beginPath();
  c.arc(648, 167, 112, 0, Math.PI * 2);
  c.fill();
  for (let y = 132; y < 256; y += 24) rect('#ff9260', 535, y, 225, (y - 80) / 15);
  shape('#94416d', 0, 97, 260, 182, 384, 124, 592, 233, 685, 217, 827, 136, 1024, 211, 1024, 321, 0, 321);
  shape('#493063', 0, 105, 119, 97, 168, 175, 335, 211, 383, 192, 511, 250, 808, 229, 915, 99, 1024, 91, 1024, 576, 0, 576);
  const asphalt = c.createLinearGradient(0, 255, 0, 576);
  asphalt.addColorStop(0, '#845377');
  asphalt.addColorStop(1, '#191938');
  shape(asphalt, 505, 249, 594, 249, 1150, 576, -140, 576);
  const white = '#fcffed', teal = '#68ffde', ink = '#12152e';
  for (const side of [-1, 1]) {
    // Dashed lane markings, alternating kerbs and chevrons converge on the pass.
    const x = (t: number, spread: number) => 550 - 38 * t + side * (44 + 610 * t) * spread;
    for (let i = 1; i <= 9; i++) {
      const a = ((i - 1) / 9) ** 2, b = (i / 9) ** 2, y = 249 + 327 * a, end = 249 + 327 * b;
      shape(i % 2 ? white : '#ff425c', x(a,1), y, x(a,1.1), y, x(b,1.1), end, x(b,1), end);
      if (i % 2) shape(white, x(a,.36), y, x(a,.4), y, x(b,.4), end, x(b,.36), end);
    }
    for (const d of [0, 1, 2]) {
      c.save();
      c.translate(542 + side * (188 + d * 116), 251 + d * 12);
      c.scale(side * (1 + d * .5), 1 + d * .5);
      rect(ink, -32, -32, 64, 64);
      shape(teal, -20, 0, 0, -22, 19, -22, -1, 0, 19, 22, 0, 22);
      c.restore();
    }
  }
  // Rear view of the player's car.
  c.fillStyle = '#101129';
  c.beginPath();
  c.ellipse(512, 505, 181, 24, 0, 0, 2 * Math.PI);
  c.fill();
  for (const x of [371, 600]) rect(ink, x, 438, 53, 74);
  shape('#ffac31', 355, 417, 402, 390, 444, 330, 580, 330, 622, 390, 669, 417, 657, 480, 367, 480);
  shape('#272349', 418, 392, 453, 343, 571, 343, 606, 392);
  shape('#71508a', 425, 384, 454, 346, 512, 346, 466, 384);
  rect('#ec5038', 358, 415, 308, 55);
  rect(ink, 368, 433, 288, 42);
  for (const x of [380, 557]) {
    rect('#ff395a', x, 440, 87, 23);
    rect('#ffe7aa', x + 5, 443, 77, 8);
  }
  rect(white, 490, 447, 44, 15);
  rect(ink, 335, 388, 354, 16);
  rect(teal, 335, 385, 354, 5);
  // Large HUD marks stay legible on a phone.
  rect(ink, 24, 22, 280, 68);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++)
    if ((i + j) % 2 === 0) rect(white, 36 + i * 12, 32 + j * 12, 12, 12);
  c.fillStyle = white;
  c.font = 'bold 46px sans-serif';
  c.fillText('LAP 2/3', 99, 73);
  for (let i = 0; i < 9; i++) rect(i < 6 ? teal : ink, 748 + i * 28, 36, 21, 24);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
