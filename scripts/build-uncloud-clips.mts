// Run after reviewing the full-resolution MP4s. Only these five small files ship with the gallery.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { showcase } from '../assets/showcase.ts';
import { ROOT } from './portal-lib.mts';
const { values } = parseArgs({ options: { from: { type: 'string' }, house: { type: 'string' }, series: { type: 'boolean' } } });
if (!values.from) throw Error('Pass --from <directory with the reviewed MP4s>');
const dir = path.join(ROOT, 'portal', 'uncloud');
mkdirSync(dir, { recursive: true });
const series = values.series
  ? JSON.parse(readFileSync(new URL('./film/uncloud-series.json', import.meta.url), 'utf8'))
  : [];
const ids = values.house?.split(',') ?? showcase.map(h => h.id);
for (const id of ids) {
  if (!showcase.some(h => h.id === id)) throw Error('Unknown home ' + id);
  const source = values.series
    ? path.resolve(values.from, 'films', id + '-01-' + series.find(row => row.house === id && row.number === 1).app + '.mp4')
    : path.resolve(values.from, id + '.mp4');
  const target = path.join(dir, id + '.mp4');
  const temp = target + '.partial.mp4';
  execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', '-i', source, '-map', '0:v:0', '-map', '0:a:0',
    '-vf', 'scale=540:960:flags=lanczos', '-c:v', 'libx264', '-threads', '3', '-preset', 'slow', '-crf', '23',
    '-maxrate', '1200k', '-bufsize', '1800k', '-pix_fmt', 'yuv420p', '-g', '30',
    '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '-map_metadata', '-1', temp]);
  const { streams, format } = JSON.parse(execFileSync('ffprobe', ['-v','error','-show_streams','-show_format','-of','json', temp], { encoding:'utf8' }));
  const [video, sound] = streams;
  if (video.codec_name !== 'h264' || video.width !== 540 || video.height !== 960 || +video.nb_frames !== 360 ||
      +video.duration !== 12 || sound.codec_name !== 'aac' || sound.channels !== 2 || format.size > 2200000)
    throw Error('Invalid gallery video ' + temp);
  renameSync(temp, target);
  console.log(id, format.size, 'bytes');
}
