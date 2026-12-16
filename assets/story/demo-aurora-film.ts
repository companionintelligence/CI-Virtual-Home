// Original, seekable short for the glass of the living-room TV. All motion is in
// seconds from the first frame, including the boat's wake and the light on the water.
export function auroraFilm(THREE: any) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const g = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  const gradient = (y: number, h: number, colors: string[]) => {
    const ramp = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((c, i) => ramp.addColorStop(i / (colors.length - 1), c));
    return ramp;
  };
  const sky = gradient(0, 220, ['#12104e', '#3049d4', '#42baf4', '#ffb594']);
  const sea = gradient(220, 140, ['#98eaff', '#147de0', '#0c196c']);
  const glass = gradient(0, 360, ['#1f2b48', '#0d1429', '#070d1d']);
  const sail = gradient(-125, 125, ['#ffef92', '#ff6034', '#c4213b']);
  function disc(x: number, y: number, r: number, color: string) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  function halo(x: number, y: number, radius: number, color: string) {
    const glow = g.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'transparent');
    g.fillStyle = glow;
    g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function reflection(open: number, left: number, right: number) {
    g.fillStyle = glass;
    g.fillRect(0, 0, 640, 360);
    // The diagonal band of window light shrinks down to its last glint.
    g.save();
    g.transform(1, 0, -.38, 1, 370, 0);
    g.fillStyle = gradient(0, 340, ['#bce0ff67', '#6ca2f016', '#86b5ff00']);
    for (const sign of [-1, 1]) g.fillRect(sign * 5, 0, sign * 114 * open, 340);
    g.restore();
    for (const [x, intensity] of [[111, left], [529, right]]) {
      g.globalAlpha = .76 * intensity;
      halo(x, 82, 112, '#ff95367a');
      g.fillStyle = '#a88062';
      g.fillRect(x - 2, 0, 4, 51);
      g.fillStyle = gradient(51, 48, ['#c56431', '#fff2a3']);
      g.beginPath();
      g.moveTo(x - 12, 51); g.lineTo(x + 12, 51);
      g.lineTo(x + 43, 98); g.lineTo(x - 43, 98);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  const far = new Path2D('M-70 240V152L42 119 93 158 168 82 274 176 304 152 413 204 527 113 577 134 690 65V240Z');
  const near = new Path2D('M-70 257V78L58 144 91 130 251 221 135 229 192 241Z M710 257V66L582 132 548 122 455 205 392 218 500 239Z');
  const hull = new Path2D('M-70 -7Q-12 1 74 -10L52 12H-52Z');
  const mainsail = new Path2D('M3 -139Q-36 -60 -64 -17Q-34 -22 3 -14Z');
  const jib = new Path2D('M13 -118L66 -21Q34 -29 13 -19Z');
  function sailboat(t: number) {
    const x = -90 + (t * 112 + 212) % 820, y = 278 + 5 * Math.sin(4 * t);
    g.save();
    g.translate(x, y);
    g.fillStyle = '#cbfaff';
    for (let i = 0; i < 9; ++i) {
      const dx = (i * 15 + t * 80) % 135;
      g.fillRect(-56 - dx, 8 + 3 * Math.sin(dx + t) + .09 * dx, 22 - dx * .12, 3);
    }
    g.rotate(.054 * Math.sin(t * 3));
    g.fillStyle = '#14133f';
    g.fill(hull);
    g.fillRect(3, -140, 4, 140);
    g.fillStyle = sail;
    g.fill(mainsail);
    g.fillStyle = '#fffad4';
    g.fill(jib);
    g.fillStyle = '#ff9058';
    for (let i = 0; i < 8; i++) {
      g.fillRect(-30 + 12 * Math.sin(i * 3 + t * 7), 19 + i * 7, 53 - i * 5, 4);
    }
    g.restore();
  }
  function play(t: number) {
    const x = 414 + 38 * Math.sin(t * .55), y = 114 - 14 * Math.sin(t * .7);
    g.fillStyle = sky;
    g.fillRect(0, 0, 640, 220);
    for (let i = 0; i < 34; i++) {
      disc((i * 137 + 640 - t * 6 % 640) % 640, (i * i * 3) % 87,
        1.4 + Math.sin(i + t * 3), '#fff');
    }
    halo(x, y, 140, '#ffda8a');
    disc(x, y, 58, '#fff6bb');
    g.save();
    g.translate(-22 * Math.sin(t * .5), 0);
    g.fillStyle = '#54489c';
    g.fill(far);
    g.restore();
    g.fillStyle = sea;
    g.fillRect(0, 220, 640, 140);
    for (let i = 0; i < 28; i++) {
      const w = (29 - i) * (2.9 + Math.cos(i * 3 + t * 5));
      g.fillStyle = i < 11 ? '#fff4a6' : '#8de8ff';
      g.fillRect(x - w / 2 + Math.sin(i * 2 + t * 4) * 16, 222 + i * 5, w, 3);
    }
    g.save();
    g.translate(-46 * Math.sin(t * .65), 0);
    g.fillStyle = '#141a61';
    g.fill(near);
    g.restore();
    sailboat(t);
  }

  return {
    texture,
    paint(open: number, left: number, right: number, power: number, seconds: number) {
      if (power < 1) reflection(open, left, right);
      if (power > 0) {
        g.globalAlpha = power;
        play(seconds);
        g.globalAlpha = 1;
      }
      texture.needsUpdate = true;
    },
  };
}
