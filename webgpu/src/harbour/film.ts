type Ink = CanvasRenderingContext2D;
const { sin, PI } = Math;
export function disk(c: Ink, x: number, y: number, r: number, colour: string) {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * PI);
  c.fill();
}

const captions = [
  'Two strangers on the quay',
  'A rustle, a pause, a tap',
  'The harbour answers',
  'Two sides of a record',
  'Before the last ferry',
  'The end',
];

// A two-colour print. The ferry pitches, its reflection scatters and the
// lighthouse sweeps across a succession of intertitles from the story.
export function project(c: Ink, seconds: number, step: number) {
  const black = '#282320',
    paper = '#f8dfac';
  const sky = c.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, '#766654');
  sky.addColorStop(1, paper);
  c.fillStyle = sky;
  c.fillRect(0, 0, 664, 210);
  disk(c, 427, 142, 44, '#fff5d2');
  for (let layer = 0; layer < 2; layer++) {
    c.fillStyle = layer ? '#796751' : '#ac936e';
    c.beginPath();
    c.moveTo(0, 210);
    for (let x = 0; x <= 666; x += 6) {
      const h = sin(x * 0.021 + layer) * 17 + sin(x * 0.08) * 4 + sin(x * 0.6) * 2;
      c.lineTo(x, 174 + layer * 22 + h - Math.abs(x - 380) * 0.09);
    }
    c.lineTo(666, 210);
    c.fill();
  }
  const lamp = 473 * sin(seconds * 0.65);
  const beam = c.createLinearGradient(120, 86, 120 + lamp, 86);
  beam.addColorStop(0, '#fff2bd70');
  beam.addColorStop(1, '#fff2bd00');
  c.fillStyle = beam;
  c.beginPath();
  c.moveTo(120, 86);
  c.lineTo(120 + lamp, 22);
  c.lineTo(120 + lamp, 145);
  c.fill();
  c.fillStyle = black;
  c.fill(
    new Path2D(
      'M0 158 L53 167 L77 160 L90 168 L98 167 L109 95 L102 94 L102 89 L110 89 L110 81 L104 81 L120 68 L136 81 L130 81 L130 89 L138 89 L138 94 L131 95 L143 176 L166 179 L173 185 L207 191 L217 201 L251 210 L0 210 Z'
    )
  );
  c.fillStyle = paper;
  c.fillRect(113, 81, 14, 8);
  for (let y = 112; y < 164; y += 22) c.fillRect(117, y, 6, 9);

  c.fillStyle = '#594d40';
  c.fillRect(0, 210, 664, 174);
  for (let i = 0; i < 135; i++) {
    const y = (i * 29) % 123,
      x = ((i * 131) % 664) + 6 * sin(seconds * 2 + i);
    c.fillStyle = Math.abs(x - 427) < 55 ? '#fee6b689' : '#d9c39c54';
    c.fillRect(x, 210 + y, 4 + y * 0.19, 1 + y * 0.007);
  }
  c.save();
  c.translate(760 - ((seconds * 22 + 432) % 866), 246 + sin(seconds * 2) * 2);
  c.rotate(0.02 * sin(seconds * 1.7));
  c.fillStyle = black;
  c.fill(
    new Path2D(
      'M-87 -21 L-45 -15 L-40 -29 L-28 -29 L-28 -39 L-15 -39 L-15 -45 L0 -45 L0 -39 L18 -39 L18 -53 L29 -53 L29 -29 L51 -29 L51 -16 L80 -16 L73 0 L-70 0 Z'
    )
  );
  c.fillRect(-8, -66, 2, 26);
  c.fillRect(-15, -56, 16, 2);
  c.fillStyle = paper;
  for (let x = -33; x < 48; x += 12) c.fillRect(x, -25, 7, 6);
  c.fillRect(-22, -36, 34, 5);
  c.fillRect(-71, 2, 196, 2);
  c.restore();

  const shade = c.createRadialGradient(332, 180, 85, 332, 180, 374);
  shade.addColorStop(0, '#271e1300');
  shade.addColorStop(1, '#271e13bf');
  c.fillStyle = shade;
  c.fillRect(0, 0, 664, 384);
  c.fillStyle = black;
  c.fillRect(0, 308, 664, 76);
  c.strokeStyle = paper;
  c.strokeRect(22, 317, 620, 54);
  c.textAlign = 'center';
  c.fillStyle = paper;
  c.font = 'italic 31px Georgia, serif';
  c.fillText(captions[Math.min(step, captions.length - 1)], 332, 354);
  for (const edge of [0, 649]) {
    c.fillStyle = black;
    c.fillRect(edge, 0, 15, 384);
    c.fillStyle = '#a78e6d';
    for (let y = 4; y < 384; y += 24) c.fillRect(edge + 4, y, 7, 10);
  }
}
