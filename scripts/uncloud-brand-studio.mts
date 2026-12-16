// The series audit covers films/<house>-<NN>-<app>.mp4. Never glob a render
// directory for variants, gallery encodes or alternate openings.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { showcase } from '../assets/showcase.ts';
import { SERVER_ON_A_STICK_URL } from './check-campaign-homes.mts';
import type { VideoExportItem } from './export-brand-studio.mts';
import { postFor } from './film/uncloud-posts.mts';

interface Episode {
  house: string;
  number: number;
  app: string;
  name: string;
  alternative: string;
  hook: string;
  payoff: string;
  caption?: string;
  audioVersion?: string;
  cta: string;
  url: string;
}

interface AuditedFilm {
  file: string;
  house: string;
  number: number;
  slug: string;
  sha256: string;
  bytes: number;
  anomalies: unknown[];
  format: { duration: string };
  captions: { file: string; sha256: string; cues: number };
  video: {
    decoded: boolean; codec_name: string; width: number; height: number;
    duration: string; avg_frame_rate: string; frames: number;
  };
  audio: { decoded: boolean; codec_name: string; channels: number; sample_rate: string; duration: string };
}

interface SeriesAudit {
  ok: boolean;
  partial: boolean;
  count: number;
  flagged_files: number;
  anomalies: unknown[];
  checks: { duration_s: number; fps: number; frames: number; credits_seconds: number[] };
  files: AuditedFilm[];
}

const seconds = 12 + 6; // Creative edit and readable credits
const clean = (issues: unknown) => Array.isArray(issues) && issues.length === 0;
const digest = (data: Buffer) => createHash('sha256').update(data).digest('hex');
const relative = (root: string, file: string) => path.relative(root, file).split(path.sep).join('/');
// Keep these pairs in sync with the offline library in uncloud-watch.py.
const destinations = new Map([
  ['Shop Core', 'https://ci.computer/core'],
  ['Download Hub', 'https://ci.computer/download'],
  ['Explore Server on a Stick', SERVER_ON_A_STICK_URL],
]);

function required(value: string, field: string, cut: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${cut}: missing ${field}`);
  return value.trim();
}

function checkStreams({ file, format, video, audio }: AuditedFilm): void {
  // ffprobe reports rates as fractions and AAC may end in a padded packet.
  const [frames, interval] = String(video?.avg_frame_rate).split('/').map(Number);
  const duration = Number(format?.duration);
  const padding = 1024 / 48000;
  if (!(duration >= seconds - .001 && duration <= seconds + padding + .001) ||
      video?.decoded !== true || video.codec_name !== 'h264' || video.width !== 1080 || video.height !== 1920 ||
      frames / interval !== 30 || video.frames !== seconds * 30 || Number(video.duration) !== seconds ||
      audio?.decoded !== true || audio.codec_name !== 'aac' || audio.channels !== 2 || Number(audio.sample_rate) !== 48000 ||
      !(Math.abs(Number(audio.duration) - seconds) <= padding + 1e-5)) {
    throw new Error(`${file}: expected an audited ${seconds}s 1080x1920 30fps H.264 master with 48 kHz stereo AAC`);
  }
}

export function discoverUncloud(root: string, directory: string, allowPartial = false): VideoExportItem[] {
  const audit: SeriesAudit = JSON.parse(fs.readFileSync(path.join(directory, 'audit.json'), 'utf8'));
  if (audit?.ok !== true || typeof audit.partial !== 'boolean' || audit.flagged_files !== 0 || !clean(audit.anomalies) ||
      !Array.isArray(audit.files) || !audit.files.length || audit.count !== audit.files.length) {
    throw new Error('Expected a clean Uncloud audit.json with a matching file count');
  }
  if (audit.partial && !allowPartial) throw new Error('Partial Uncloud audit. Use --allow-partial for a pilot dry run only.');
  const checks = audit.checks;
  if (checks?.duration_s !== seconds || checks.fps !== 30 || checks.frames !== seconds * 30 ||
      checks.credits_seconds?.length !== 2 || checks.credits_seconds[0] !== 12 || checks.credits_seconds[1] !== seconds) {
    throw new Error('Expected an 18s Uncloud audit with 6s of credits');
  }

  const source = fs.readFileSync(path.join(root, 'scripts/film/uncloud-series.json'));
  const seriesSha256 = digest(source);
  const episodes: Episode[] = JSON.parse(source.toString());
  const slots = new Map<string, Episode>();
  for (const episode of episodes) {
    const { house, number, app } = episode;
    const slot = `${house}-${String(number).padStart(2, '0')}`;
    if (!showcase.some(h => h.id === house) || !Number.isInteger(number) || number < 1 || number > 10 ||
        typeof app !== 'string' || !/^[a-z0-9][a-z0-9._-]*$/i.test(app)) throw new Error(`Invalid Uncloud episode ${slot}-${app}`);
    if (slots.has(slot)) throw new Error(`Duplicate Uncloud episode ID: ${slot}`);
    slots.set(slot, episode);
  }
  if (!audit.partial && (audit.count !== slots.size || slots.size !== showcase.length * 10)) {
    throw new Error('A complete Uncloud audit must cover all 50 episodes');
  }

  const ids = new Set<string>();
  const hashes = new Set<string>();
  return audit.files.map(row => {
    const slot = `${row.house}-${String(row.number).padStart(2, '0')}`;
    const episode = slots.get(slot);
    const home = showcase.find(h => h.id === row.house);
    if (!episode || !home || row.number !== episode.number || row.slug !== episode.app ||
        row.file !== `${slot}-${episode.app}.mp4` || !clean(row.anomalies)) {
      throw new Error(`Unexpected or flagged Uncloud master: ${row.file}`);
    }
    const cutId = `${slot}-${episode.app}`;
    if (ids.has(cutId)) throw new Error(`Duplicate Uncloud cut ID: ${cutId}`);
    if (hashes.has(row.sha256)) throw new Error(`Duplicate Uncloud master: ${row.file}`);
    ids.add(cutId);
    hashes.add(row.sha256);
    checkStreams(row);
    const filePath = path.join(directory, 'films', row.file);
    const bytes = fs.readFileSync(filePath);
    const sha256 = digest(bytes);
    if (!bytes.length || bytes.length !== row.bytes || sha256 !== row.sha256) {
      throw new Error(`${row.file}: master changed since audit`);
    }
    const track = row.captions;
    if (track?.file !== `captions/${cutId}.vtt` || !Number.isInteger(track.cues) || track.cues < 1) {
      throw new Error(`${cutId}: missing or mismatched audited captions`);
    }
    const trackPath = path.join(directory, track.file);
    const vtt = fs.readFileSync(trackPath);
    if (digest(vtt) !== track.sha256) throw new Error(`${track.file}: captions changed since audit`);
    const syntheticNarration = /^NOTE Synthetic narration\b/m.test(vtt.toString());
    const cta = required(episode.cta, 'cta', cutId);
    const url = required(episode.url, 'url', cutId);
    if (destinations.get(cta) !== url) throw new Error(`${cutId}: mismatched CTA and campaign URL: ${cta} / ${url}`);
    return {
      key: `${cutId}|${row.file}|${sha256}`,
      filePath, fileName: row.file, relativePath: relative(root, filePath),
      sha256, bytes: bytes.length, cutId, family: home.slug, house: home.id,
      member: '', name: required(episode.name, 'name', cutId), aspect: '9x16',
      width: row.video.width, height: row.video.height, durationS: seconds, lighting: '',
      // The existing audit hashes the muxed master. Pin the mix to those
      // exact bytes when the editor hasn't supplied a separate version.
      audio: required(episode.audioVersion ?? `master-sha256:${sha256}`, 'audioVersion', cutId),
      hook: required(episode.hook, 'hook', cutId),
      captions: [required(episode.caption ?? episode.payoff, 'caption', cutId)],
      cta, campaignLinks: [url],
      warnings: [], uncloud: {
        partial: audit.partial, seriesSha256, syntheticNarration,
        ...postFor(episode, syntheticNarration),
        storeUrl: 'https://hub.ci.computer/store/' + encodeURIComponent(episode.app),
        captionTrack: { relativePath: relative(root, trackPath), sha256: track.sha256, cues: track.cues },
      },
    };
  });
}
