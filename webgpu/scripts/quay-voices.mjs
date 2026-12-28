// Record the public character lines locally, with a separate Kokoro voice for each neighbour.
// Run node --experimental-strip-types scripts/quay-voices.mjs [--check|--levels]. Recording uses Python with
// Kokoro 0.9.4, its local English weights and ffmpeg. The browser only receives the requested AAC clip.
import './help.mjs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { personas } from '../src/harbour/personas.ts';

const voices = {
  nell: ['af_heart', 1.04], rose: ['bf_emma', .96], felix: ['am_michael', .96],
  hugo: ['bm_george', .94], nadia: ['bf_isabella', 1.02], liv: ['af_bella', 1.07],
};
const lines = [];
for (const [host, p] of Object.entries(personas)) {
  for (const [take, speaker, words] of [
    ['quote', host, p.quote], ['aside', host, p.aside], ['reply', p.confidant, p.reply],
    ['0', host, p.outcomes[0]], ['1', host, p.outcomes[1]],
  ]) {
    const [voice, speed] = voices[speaker];
    lines.push({ file: 'public/quay/' + host + '-' + take + '.m4a', words, voice, speed });
  }
}
const manifest = 'scripts/quay-voices.json';
const trackFile = 'src/harbour/voiceLevels.json';
const digest = data => createHash('sha256').update(data).digest('hex');
const check = process.argv.includes('--check');
const levelsOnly = process.argv.includes('--levels');
if (!check && !levelsOnly) {
  await mkdir('public/quay', { recursive: true });
  const run = spawnSync(process.env.PYTHON ?? 'python3', ['-c', String.raw`
import sys, json, subprocess
from kokoro import KPipeline
voices = {}
for entry in json.loads(sys.argv[1]):
    voice, speed = entry['voice'], entry['speed']
    lang = voice[0]
    if lang not in voices:
        voices[lang] = KPipeline(lang_code=lang, device='cpu')
    parts = []
    for result in voices[lang](entry['words'], voice=voice, speed=speed):
        audio = result.audio
        if hasattr(audio, 'detach'):
            audio = audio.detach().cpu().numpy()
        parts.append(audio.astype('<f4').tobytes())
    assert len(parts) == 1 and len(parts[0]) > 48000, entry['file']
    subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-f','f32le','-ar','24000','-ac','1','-i','-',
                    '-af','loudnorm=I=-18:TP=-2:LRA=9','-ar','24000','-c:a','aac','-b:a','64k',
                    '-movflags','+faststart',entry['file']], input=parts[0], check=True)
`, JSON.stringify(lines)], {
    env: { ...process.env, HF_HUB_OFFLINE:'1' }, stdio:['ignore','inherit','inherit'],
  });
  if (run.error || run.status !== 0) throw run.error ?? Error('Kokoro could not finish the recordings');
}
// Sample the finished clip, including AAC priming and the pauses at each end.
// Map a 40 ms window from -52 dBFS (closed) to -22 dBFS (full expression).
function activity(file) {
  const pcm = spawnSync('ffmpeg', ['-nostdin','-loglevel','error','-i',file,
    '-ar','24000','-ac','1','-f','s16le','pipe:1']);
  if (pcm.error || pcm.status !== 0) throw pcm.error ?? Error('Could not decode '+file);
  const data = pcm.stdout;
  let digits = '';
  for (let start=0; start<data.length; start+=1920) {
    const end = Math.min(data.length,start+1920);
    let energy=0;
    for (let i=start; i<end; i+=2) energy += (data.readInt16LE(i)/32768)**2;
    const db = 10*Math.log10(2*energy/(end-start));
    digits += Math.max(0,Math.min(9,Math.round((db+52)*.3)));
  }
  if (!/[6-9]/.test(digits)) throw Error('Silent take '+file);
  return digits;
}
const records = {};
const levels = check ? JSON.parse(await readFile(trackFile,'utf8')) : {};
for (const entry of lines) {
  const bytes = await readFile(entry.file);
  if (bytes.toString('ascii',4,8) !== 'ftyp' || bytes.length < 4000) throw Error(entry.file);
  const key = entry.file.slice('public/quay/'.length,-4);
  if (!check) levels[key] = activity(entry.file);
  records[entry.file] = [digest(JSON.stringify(entry)), digest(bytes), digest(levels[key])];
}
if (levelsOnly && !check) {
  const previous = JSON.parse(await readFile(manifest,'utf8'));
  for (const [file, [text, audio]] of Object.entries(records)) {
    if (previous[file]?.[0] !== text || previous[file]?.[1] !== audio) throw Error('Re-record '+file);
  }
}
const data = JSON.stringify(records,null,2) + '\n';
if (!check) {
  await writeFile(trackFile, JSON.stringify(levels,null,2)+'\n');
  await writeFile(manifest,data);
} else if (data !== await readFile(manifest,'utf8')) throw Error('Record the changed Lantern Quay lines');
console.log(lines.length + ' public voice clips verified');
