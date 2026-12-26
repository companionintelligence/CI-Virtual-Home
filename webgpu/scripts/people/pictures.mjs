// Pictures of a body: read, laid together on one sheet, and written small. Uses ffmpeg, as scripts/look.mjs does.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const work = mkdtempSync(join(tmpdir(), 'people-'));
process.on('exit', () => rmSync(work, { recursive: true, force: true }));
const ffmpeg = (args, input) => { const { status, stdout, stderr } = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { input, maxBuffer: 1 << 28 }); if (status !== 0) throw new Error(`ffmpeg: ${stderr}`); return stdout; };

/** A picture as numbers, red green blue alpha, in this size. */
export function decode(bytes, width, height) {
  const file = join(work, 'in.webp');
  writeFileSync(file, bytes);
  return { width, height, data: new Uint8Array(ffmpeg(['-i', file, '-vf', `scale=${width}:${height}:flags=area`, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'])) };
}
/** Red green blue numbers as a WebP file, `scale` times as large. */
export function encode({ width, height, data }, scale, quality) {
  const file = join(work, 'out.webp');
  ffmpeg(['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${width}x${height}`, '-i', '-', ...(scale === 1 ? [] : ['-vf', `scale=${width * scale}:${height * scale}:flags=area`]), '-frames:v', '1', '-c:v', 'libwebp', '-quality', String(quality), '-compression_level', '6', file], Buffer.from(data.buffer, data.byteOffset, data.byteLength));
  return new Uint8Array(readFileSync(file));
}

/** Colors spread into what no part of the body uses, so that smaller versions of the picture take nothing from there. `used` says which texels count. */
export function spread(data, width, height, used, rounds = 24) {
  const known = Uint8Array.from(used);
  for (let round = 0; round < rounds; round++) {
    const next = [];
    for (let i = 0; i < width * height; i++) {
      if (known[i]) continue;
      const x = i % width, sum = [0, 0, 0];
      let n = 0;
      for (const j of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) if (j >= 0 && j < width * height && known[j]) { for (let c = 0; c < 3; c++) sum[c] += data[j * 3 + c]; n++; }
      if (n > 0) next.push([i, sum.map((v) => v / n)]);
    }
    if (next.length === 0) break;
    for (const [i, color] of next) { data.set(color, i * 3); known[i] = 1; }
  }
  // The rest takes one quiet color, which costs nothing in the file.
  let n = 0; const mean = [0, 0, 0];
  for (let i = 0; i < width * height; i++) if (used[i]) { n++; for (let c = 0; c < 3; c++) mean[c] += data[i * 3 + c]; }
  for (let i = 0; i < width * height; i++) if (!known[i]) for (let c = 0; c < 3; c++) data[i * 3 + c] = mean[c] / Math.max(1, n);
}
