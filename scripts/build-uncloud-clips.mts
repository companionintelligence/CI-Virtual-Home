// Run after reviewing the full-resolution MP4s. Only these five small files ship with the gallery.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { showcase } from '../assets/showcase.ts';
import { ROOT } from './portal-lib.mts';

const MAX_BYTES = 2_200_000;
const AUDIO_KBPS = 96;
const FPS = 30;

function probe(file: string) {
  return JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], { encoding: 'utf8' }));
}

// The container can include the padding from the last AAC packet. Picture
// duration and frame count must match exactly, including after transcoding.
export function checkVideo({ streams, format }, expectedSeconds?: number) {
  const video = streams.find(s => s.codec_type === 'video');
  const sound = streams.find(s => s.codec_type === 'audio');
  const seconds = Number(video?.duration);
  const [num, den] = String(video?.avg_frame_rate).split('/').map(Number);
  const tolerance = 1024 / 48_000 + 0.001;
  if (![12, 18].includes(seconds) || +video.nb_frames !== seconds * FPS || num / den !== FPS ||
      video.codec_name !== 'h264' || sound?.codec_name !== 'aac' || sound.channels !== 2 ||
      +sound.sample_rate !== 48_000 || !(Math.abs(+sound.duration - seconds) <= tolerance) ||
      !(+format.duration >= seconds && +format.duration <= seconds + tolerance))
    throw Error('Expected 12s or 18s of 30 fps H.264 and matching 48 kHz stereo AAC');
  if (expectedSeconds !== undefined && (seconds !== expectedSeconds || video.width !== 540 || video.height !== 960 ||
      !(+format.size > 0 && +format.size <= MAX_BYTES)))
    throw Error('Gallery copy must preserve duration and fit 540x960 and 2.2 MB');
  return seconds;
}

function buildClip(source: string, target: string) {
  const seconds = checkVideo(probe(source));
  const temp = target + '.' + process.pid + '.partial.mp4';
  // Preserve the original peak rate for motion when the static slate is cheap.
  // On overflow, budget for audio, 1.5s of VBV headroom and 5% mux overhead.
  const fallback = Math.floor((MAX_BYTES * 8 / 1000 * 0.95 - AUDIO_KBPS * seconds) / (seconds + 1.5));
  try {
    for (const rate of [1200, fallback]) {
      execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-xerror', '-y', '-i', source, '-map', '0:v:0', '-map', '0:a:0',
        '-vf', 'scale=540:960:flags=lanczos', '-fps_mode', 'passthrough', '-c:v', 'libx264', '-threads', '3', '-preset', 'slow', '-crf', '23',
        '-maxrate', rate + 'k', '-bufsize', Math.floor(rate * 1.5) + 'k', '-pix_fmt', 'yuv420p', '-g', String(FPS),
        '-c:a', 'aac', '-b:a', AUDIO_KBPS + 'k', '-movflags', '+faststart', '-map_metadata', '-1', temp]);
      if (statSync(temp).size <= MAX_BYTES) break;
    }
    const copy = probe(temp);
    checkVideo(copy, seconds);
    renameSync(temp, target);
    console.log(path.basename(target), copy.format.size, 'bytes');
  } finally {
    rmSync(temp, { force: true });
  }
}

function main() {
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
    buildClip(source, path.join(dir, id + '.mp4'));
  }
}

if (process.argv[1] === import.meta.filename) main();
