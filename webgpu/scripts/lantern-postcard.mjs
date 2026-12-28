// Render a fixed frame from Rose’s film. The postcard never reads a player or a room.
// From webgpu/ run node scripts/lantern-postcard.mjs to update the public image.
import './help.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { chromium } from 'playwright';
const film = stripTypeScriptTypes(await readFile(new URL('../src/harbour/film.ts', import.meta.url), 'utf8'));
const browser = await chromium.launch({ executablePath: chromium.executablePath() });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, offline: true });
  await page.addScriptTag({ content: film.replaceAll('export function', 'function') });
  const data = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 1200;
    c.height = 630;
    const p = c.getContext('2d', { alpha: false });
    p.scale(2, 2);
    p.translate(-32, -3);
    project(p, 1.72, 0);
    p.setTransform(1, 0, 0, 1, 0, 0);
    const navy = '#103237',
      cream = '#fff3d2',
      sun = '#ffcf86';
    const wash = p.createLinearGradient(0, 0, 0, 282);
    wash.addColorStop(0, '#06252bea');
    wash.addColorStop(1, '#10323700');
    p.fillStyle = wash;
    p.fillRect(0, 0, 1200, 282);
    p.fillStyle = navy;
    p.fillRect(0, 528, 1200, 102);
    p.fillStyle = sun;
    p.fillRect(36, 528, 1128, 2);
    p.strokeStyle = '#ffe5ad9c';
    p.lineWidth = 2;
    p.strokeRect(19, 19, 1162, 592);
    p.fillStyle = cream;
    p.font = 'bold 102px Georgia, serif';
    p.textAlign = 'center';
    p.fillText('Lantern Quay', 600, 172);
    p.fillStyle = sun;
    p.font = 'bold 22px sans-serif';
    p.letterSpacing = '5px';
    p.fillText('THE LAST FERRY FESTIVAL', 600, 67);
    p.letterSpacing = '0px';
    p.fillStyle = cream;
    p.font = 'italic 30px Georgia, serif';
    p.textAlign = 'left';
    p.fillText('Can you find Nell’s lantern before nightfall?', 54, 580, 660);
    p.textAlign = 'right';
    p.fillStyle = sun;
    p.font = 'bold 22px sans-serif';
    p.fillText('Companion Intelligence', 1146, 566);
    p.font = '20px sans-serif';
    p.fillStyle = cream;
    p.fillText('ci.computer', 1146, 592);
    for (const flip of [false, true]) {
      p.save();
      if (flip) {
        p.translate(1200, 0);
        p.scale(-1, 1);
      }
      p.strokeStyle = navy;
      p.lineWidth = 3;
      p.beginPath();
      p.moveTo(20, 106);
      p.quadraticCurveTo(140, 50, 268, 20);
      p.stroke();
      for (let i = 0; i < 5; i++) {
        const x = 39 + i * 47,
          y = 106 - (x - 20) * 0.46 + (x - 20) ** 2 * 0.00045;
        const glow = p.createRadialGradient(x, y + 23, 2, x, y + 23, 46);
        glow.addColorStop(0, '#ffbb5ec9');
        glow.addColorStop(1, '#ffb35400');
        p.fillStyle = glow;
        p.fillRect(x - 46, y - 23, 92, 92);
        p.fillStyle = navy;
        p.fillRect(x - 1, y, 2, 9);
        p.fillRect(x - 9, y + 6, 18, 6);
        p.fillRect(x - 7, y + 30, 14, 6);
        p.fillStyle = i % 2 ? '#78e5be' : sun;
        p.beginPath();
        p.roundRect(x - 10, y + 11, 20, 20, 5);
        p.fill();
        p.fillStyle = cream;
        p.fillRect(x - 3, y + 12, 4, 17);
      }
      p.restore();
    }
    return c.toDataURL('image/jpeg', 0.95).split(',')[1];
  });
  await writeFile(new URL('../public/lantern-quay.jpg', import.meta.url), Buffer.from(data, 'base64'));
} finally {
  await browser.close();
}
