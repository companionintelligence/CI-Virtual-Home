#!/usr/bin/env python3
"""Build the 18 s Uncloud stereo masters, additive stems and WebVTT.

python3 scripts/film/mix-uncloud.py --out OUT [--scores SCORES] [--only frigate home-assistant]
Requires numpy, scipy and Node 22 for the villa recording. Uncached takes use scripts/voice/synth.py with the
project Kokoro environment (or --python and HF_HOME). No network or installs.
The cue sheet uses seconds from picture start, pan from -1 to +1. Optional
third line field is a spoken override. A gap between lines is a directed pause.
"""
import argparse
from functools import lru_cache
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import warnings

import numpy as np
from scipy import ndimage, signal
from scipy.io import wavfile

HERE = Path(__file__).resolve().parent
STORY = HERE.parents[1] / "content/story"
SYNTH = HERE.parent / "voice/synth.py"
REGISTRY = json.loads((STORY / "voices.json").read_text())
VOICE = REGISTRY["voices"]["v-warm-f"]
LEXICON = (STORY / "lexicon.json").read_bytes()
PHONES = {v["word"]: v["ph"] for v in json.loads(LEXICON)["entries"]}
PHONES.update(Luz="lˈuːs", Lena="lˈiːnə", Noor="nˈʊə", Ximena="hɪmˈɛnə", Mariposa="maɹipˈQsa",
              Abuela="abˈwɛlə", Hola="ˈQla", Buenas="bwˈɛnas", tardes="tˈɑːdɛs")
PILOTS = ["frigate", "home-assistant"]
RATE = 48000
FRAMES = RATE * 18
TAU = 2 * np.pi


def spoken(text):
    for name, ph in PHONES.items():
        text = re.sub(rf"\b{re.escape(name)}\b", lambda m: f"[{m[0]}](/{ph}/)", text,
                      flags=re.I)
    return text


def save_wav(path, samples, rate=RATE):
    # Publish only complete files, even with a parallel film build watching OUT.
    with tempfile.NamedTemporaryFile(dir=path.parent, suffix=".tmp", delete=False) as f:
        wavfile.write(f, rate, samples)
    os.chmod(f.name, 0o644)
    os.replace(f.name, path)


def record(out, python, scripts, voice):
    """One offline engine process per batch. Keep clean float takes for re-edits."""
    cache = out / "stems" / "_takes"
    cache.mkdir(parents=True, exist_ok=True)
    job = dict(lang="b", device="cpu", seed=0, threads=4, silenceDb=-48,
               leadKeepMs=80, tailKeepMs=150, modelRevision=REGISTRY["engine"]["modelRevision"])
    engine_key = SYNTH.read_bytes() + LEXICON + json.dumps(job, sort_keys=True).encode()
    todo = []
    for app, sheet in scripts.items():
        sheet["takes"] = []
        for idx, (at, caption, *override) in enumerate(sheet["lines"]):
            item = dict(id=f"{app}-{idx}", voice=voice["kokoro"], speed=voice["speed"],
                        text=spoken(override[0] if override else caption))
            # Moving an edit changes the mix, not the underlying recording.
            key = hashlib.sha256(engine_key + json.dumps(item).encode()).hexdigest()[:20]
            path = cache / f"{key}.wav"
            sheet["takes"].append(path)
            if not path.is_file() or not path.with_suffix(".json").is_file():
                todo.append((item, path))
    if not todo:
        return
    marker = python.parent.parent.parent / ".ready"
    lib = Path("/usr/lib/x86_64-linux-gnu/libespeak-ng.so.1")
    if marker.exists():
        lib = next((Path(s.split("=", 1)[1]) for s in marker.read_text().splitlines()
                    if s.startswith("espeak_lib=")), lib)
    job.update(espeakLib=str(lib) if lib.exists() else "", items=[i for i, _ in todo])
    with tempfile.TemporaryDirectory(dir=cache) as d:
        work = Path(d)
        (work / "job.json").write_text(json.dumps(job))
        subprocess.run([python, "-B", SYNTH, "--job", work / "job.json", "--out-dir", work],
                       check=True, env=dict(os.environ, PYTHONWARNINGS="ignore"))
        result = json.loads((work / "result.json").read_text())
        if result["engine"]["weightsSha256"] != REGISTRY["engine"]["weightsSha256"]:
            raise ValueError("Kokoro weights differ from content/story/voices.json")
        for item, path in todo:
            clip = result["clips"][item["id"]]
            if clip.get("error") or clip["clippedSamples"] or clip["rms"] < .01 or not clip["words"]:
                raise ValueError(f"Bad take {item}: {clip}")
            os.replace(clip.pop("wav"), path)
            path.with_suffix(".json").write_text(json.dumps(
                dict(engine=result["engine"], item=item, take=clip), ensure_ascii=False, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--scores", type=Path, help="default: OUT/scores")
    home = Path(os.environ.get("CI_VIDEO_KOKORO_HOME", "~/.cache/ci-video-kit/kokoro")).expanduser()
    parser.add_argument("--python", type=Path, default=home / "venv/bin/python")
    parser.add_argument("--only", nargs="+", help="app slugs, e.g. frigate home-assistant")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--record-only", action="store_true")
    edition = parser.add_mutually_exclusive_group()
    edition.add_argument("--music-effects", action="store_true",
                      help="Remix without voice or speech ducking under OUT/music-effects")
    edition.add_argument("--audition", action="store_true",
                         help="Compare the second narrator on Lake Cabin and Aurora in OUT/auditions")
    mode.add_argument("--verify-only", action="store_true",
                      help="check the files and meter WAV and 192 kb/s AAC with FFmpeg")
    args = parser.parse_args()
    scores = args.scores or args.out / "scores"
    series = json.loads((HERE / "uncloud-series.json").read_text())
    entries = {e["app"]: e for e in series}
    sheets = json.loads(Path(__file__).with_suffix(".json").read_text())
    selected = args.only or (PILOTS if args.audition else list(entries))
    if args.audition and set(selected) - set(PILOTS):
        parser.error("The second read is timed for the two pilots")
    if len(entries) != len(series) or set(selected) - (entries.keys() & sheets.keys()):
        parser.error(f"Check app slugs and cue sheet: {set(selected) - (entries.keys() & sheets.keys())}")
    target = args.out / ("music-effects" if args.music_effects else "auditions" if args.audition else "")
    voice = REGISTRY["voices"]["v-clear-f"] if args.audition else VOICE
    if args.music_effects and args.record_only:
        parser.error("--music-effects has no narration to record")
    if args.verify_only:
        for app in selected:
            verify(target, stem(entries[app]), sheets[app], voiced=not args.music_effects)
        return
    for folder in ("mixes", "captions", "stems"):
        (target / folder).mkdir(exist_ok=True, parents=True)
    for batch in (PILOTS, [a for a in selected if a not in PILOTS]):
        scripts = {app: sheets[app] for app in batch if app in selected}
        if not args.music_effects:
            record(target, args.python, scripts, voice)
        if not args.record_only:
            for app, sheet in scripts.items():
                mix(target, scores, entries[app], sheet, voiced=not args.music_effects, narrator=voice)


def db(level):
    return 10 ** (level / 20)


def ramp(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def timebase(seconds):
    return np.arange(round(RATE * seconds)) / RATE


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def level(x, peak):
    return x * (db(peak) / max(1e-9, np.abs(x).max()))


def bus():
    return np.zeros((FRAMES, 2), dtype=np.float32)


def place(track, x, at, pan=0):
    i = round(at * RATE)
    if x.ndim == 1:
        x = x[:, None] * np.sqrt([1 - pan, 1 + pan])
    track[i:i + len(x)] += x[:FRAMES-i]


def lufs(x):
    # BS.1770 K weighting at 48 kHz. 400 ms gates overlap by 75%.
    y = signal.sosfilt([[1.53512486, -2.69169619, 1.19839281, 1, -1.69065929, .73248077],
                        [1, -2, 1, 1, -1.990047455, .99007225]], x, axis=0)
    n = RATE // 10
    blocks = (y[:len(y)//n*n] ** 2).reshape(len(y)//n, -1).sum(1) / n
    power = np.convolve(blocks, [.25]*4, "valid")
    floor = 10 ** ((-70 + .691) / 10)
    active = power[power > floor]
    if not len(active):
        raise ValueError("Silent audio")
    return -.691 + 10 * np.log10(active[active > active.mean() * .1].mean())


def narration(sheet):
    voice = bus()
    duck = np.zeros(FRAMES)
    speech = []
    for (at, caption, *_), path in zip(sheet["lines"], sheet["takes"], strict=True):
        with warnings.catch_warnings():
            # libsndfile adds an optional PEAK chunk to the 32-bit float takes.
            warnings.filterwarnings("ignore", "Chunk .non-data. not understood", wavfile.WavFileWarning)
            rate, raw = wavfile.read(path)
        if rate != 24000 or raw.ndim != 1:
            raise ValueError(f"Expected mono Kokoro audio: {path}")
        end = at + len(raw) / rate
        # Only the campaign tag can run over the product shot. Keep the credits clear.
        deadline = 12 if caption == "UnCloud your life." and at >= 9 else 9
        if end > deadline or (speech and at < speech[-1][1]):
            raise ValueError(f"Retake needed at {at:.2f}–{end:.2f} for {caption} after {speech}")
        x = signal.sosfilt(signal.butter(2, 75, "highpass", fs=rate, output="sos"), raw)
        # Smooth syllable dynamics before upsampling. Do not time-stretch the read.
        rms = np.sqrt(np.maximum(0, ndimage.uniform_filter1d(x*x, round(rate*.065))))
        x /= np.maximum(1, rms/.055) ** .5
        x = signal.resample_poly(x, 2, 1)
        x[:240] *= ramp(timebase(.005) / .005)
        x[-960:] *= ramp(timebase(.02)[::-1] / .02)
        place(voice, x * db(-18.5 - lufs(x)), at)
        speech.append((at, end, caption))
        region = slice(max(0, round((at-.18)*RATE)), round((end+.34)*RATE))
        t = np.arange(region.start, region.stop) / RATE
        duck[region] = np.maximum(duck[region], ramp((t-at+.18)/.18) * ramp((end+.34-t)/.42))
    return voice, duck, speech


def webvtt(speech, sheet):
    def stamp(t):
        return f"00:00:{t:06.3f}"
    subtitles = ["WEBVTT"]
    if speech:
        subtitles.append("NOTE Synthetic narration generated locally with Kokoro-82M.")
    # Concurrent sound descriptions have their own lane, independent of the read.
    cues = [(a, b, f"[{s}]") for a, b, s in sheet.get("cc", [])]
    for i, (a, b, s) in enumerate(speech):
        deadline = 12 if a >= 9 else 9
        until = min(deadline, speech[i+1][0]) if i+1 < len(speech) else deadline
        if not a < b <= until:
            raise ValueError(f"Overlapping narration: {s} {a}..{b} until {until}")
        cues.append((a, min(until, max(b, a + len(s) / 16, a + 1.1)), s))
    for a, end, s in sorted(cues):
        text = s
        if len(s) > 34:
            gaps = [m.start() for m in re.finditer(" ", s)]
            split = min(gaps, key=lambda i: abs(i - len(s)/2) - 4*(s[i-1] in ",.!?"))
            text = s[:split] + "\n" + s[split+1:]
        subtitles.append(f"{stamp(a)} --> {stamp(end)}\n{text}")
    return "\n\n".join(subtitles) + "\n"


def room(house, rng):
    # Different room sizes and air bands. Centre the low end for mono playback.
    tone = bus()
    low, high, level_db = {
        "lakecabin": (90, 980, -43), "aurora": (72, 475, -46),
        "mesamariposa": (140, 1350, -45), "studio-loft": (85, 690, -45),
        "seraphine": (78, 510, -46)
    }[house]
    t = timebase(18)
    for pan, band in [(0, (low, low*1.8)), (-.8, (220, high)), (.8, (250, high))]:
        air = signal.sosfilt(signal.butter(2, band, "bandpass", fs=RATE, output="sos"),
                             rng.standard_normal(FRAMES))
        air *= 1 + .19*np.sin(TAU*t*rng.uniform(.21, .32)+pan)
        place(tone, air * db(level_db-4) / air.std(), 0, pan)
    tone *= (ramp(t/.05) * ramp((13-t)/4))[:, None]
    return tone


@lru_cache(maxsize=1)
def villa_recording():
    # Import exactly the 6 s sample the on-screen waveform represents.
    code = """import {recording} from './assets/story/demo-vinyl.ts';
              process.stdout.write(Buffer.from(recording().buffer));"""
    pcm = subprocess.check_output(["node", "--no-warnings", "--experimental-strip-types",
                                   "--input-type=module", "-e", code], cwd=HERE.parents[1])
    raw = np.frombuffer(pcm, dtype=np.float32)
    if len(raw) != 24000*6:
        raise ValueError("Check recording length in demo-vinyl.ts")
    return signal.resample_poly(raw, 2, 1) * db(-6)


def instrument(midi, duration, kind):
    t = timebase(duration)
    p = TAU * hz(midi) * t
    if kind == "lakecabin":
        body = np.sin(p) + .35*np.sin(2.72*p)*np.exp(-6*t) + .11*np.sin(4.81*p)*np.exp(-9*t)
    elif kind == "mesamariposa":
        body = np.sin(p + 1.2*np.exp(-4*t)*np.sin(2*p)) + .23*np.sin(2.002*p)
    else:
        bright = .33 if kind == "seraphine" else .13
        body = np.sin(p) + .56*np.sin(.998*p) + bright*np.sin(2.001*p) + bright*.5*np.sin(3.005*p)
    return body * ramp(t/.006) * np.exp(-4*t/duration) * ramp((duration-t)/.12)


class Foley:
    """Small physical gestures built from resonances, friction and impulses."""
    def __init__(self, rng, root, house):
        self.rng = rng
        self.root = root
        self.house = house
        self.track = bus()

    def noise(self, at, dur, band, peak, pan, attack=.15, texture=0):
        t = timebase(dur)
        n = signal.sosfilt(signal.butter(2, band, "bandpass", fs=RATE, output="sos"),
                           self.rng.standard_normal(len(t)))
        env = ramp(t/(dur*attack)) * ramp((dur-t)/(dur*(1-attack)))
        if texture:
            count = max(4, int(texture*dur))
            env *= np.interp(t, np.linspace(0, dur, count), self.rng.uniform(.1, 1, count))
        place(self.track, level(n * env, peak), at, pan)

    def impact(self, at, freq, dur, peak, pan, bend=.05):
        t = timebase(dur)
        p = TAU * freq * (t + bend * dur/24 * (1-np.exp(-24*t/dur)))
        x = np.sin(p) + .43*np.sin(2.38*p)*np.exp(-9*t/dur) + .23*np.sin(4.1*p)
        x *= ramp(t/.0007) * np.exp(-6*t/dur) * ramp((dur-t)/.01)
        place(self.track, level(x, peak), at, pan)

    def tap(self, at, pan, freq=480, peak=-21):
        self.impact(at, freq, .093, peak, pan, .55)
        self.noise(at, .035, (550, 5200), peak-2, pan, .05)

    def chord(self, at, pan, length=2.7, peak=-25):
        for i, degree in enumerate((-12, 0, 4, 7)):
            note = instrument(self.root+degree, length, self.house)
            place(self.track, level(note, peak-i*.9), at + i*.013, pan+(i-1.5)*.19)

    def water(self, at, pan, duration):
        self.noise(at, duration, (130, 880), -21, pan, .28, 15)
        self.noise(at+.04, duration*.78, (760, 4500), -23, pan, .39, 42)
        for i in range(20):
            d = self.rng.uniform(.02, duration*.85)
            self.impact(at+d, self.rng.uniform(420, 1950), self.rng.uniform(.035, .11),
                        self.rng.uniform(-36, -26), pan+self.rng.uniform(-.16,.16), -.65)

    def cue(self, at, kind, pan):
        tap, hit, noise = self.tap, self.impact, self.noise
        if kind == "dock":
            self.water(at, pan, 1.15)
            hit(at+.19, 155, .36, -20, pan)
            hit(at+.54, 213, .24, -24, pan+.1)
        elif kind == "wake":
            self.water(at, pan, 1.45)
        elif kind == "reeds":
            noise(at, .83, (1160, 5800), -27, pan, .44, 42)
        elif kind == "shutter":
            tap(at, pan, 845)
            tap(at+.065, pan, 267, -23)
        elif kind == "rewind":
            noise(at, .29, (470, 3100), -25, pan, .88)
            tap(at+.28, pan, 320, -27)
        elif kind == "save":
            for i, note in enumerate([7, 12]):
                place(self.track, level(instrument(self.root+note, 1.04, self.house), -26),
                      at+.34*i, (i-.5)*.55)
        elif kind == "popcorn":
            hit(at, 410, .153, -14, pan, 3.7)
            noise(at, .087, (980, 8300), -13, pan, .13)
            hit(at+.095, 1190, .26, -25, pan)
            hit(at+.18, 950, .12, -28, pan)
        elif kind == "tap":
            tap(at, pan)
        elif kind == "curtains":
            for side in [-1, 1]:
                noise(at, 2.02, (260, 2200), -23, side*.42, .38, 18)
                for d in np.linspace(.03, 1.66, 14):
                    pos = side*(.1+.32*d)
                    tap(at+d+self.rng.uniform(0, .041), pos, self.rng.uniform(660, 880), -31)
                tap(at+1.83, side*.65, 192, -23)
                noise(at+1.78, .39, (270, 1550), -31, side*.65)
        elif kind == "relay":
            tap(at, pan, 750, -24)
            hit(at+.041, 286, .098, -26, pan)
        elif kind == "film":
            self.chord(at, pan, 2.43, -26)
        elif kind in ("droplet", "rain", "stream", "pour", "paddle", "splash"):
            if kind == "rain":
                noise(at, 3.59, (900, 7400), -26, pan, .08, 26)
                for d in self.rng.uniform(0, 3.25, 60):
                    hit(at+d, self.rng.uniform(720, 2600), .06, -30, self.rng.uniform(-.7,.7), -.32)
            elif kind == "droplet":
                hit(at, 1280, .18, -18, pan, -.89)
                hit(at+.11, 835, .123, -26, pan, -.71)
            elif kind == "pour":
                noise(at, 1.6, (730, 4600), -21, pan, .41, 58)
                for d in np.linspace(.01, 1.43, 45):
                    hit(at+d, (420 + 390*d)*self.rng.uniform(.8,1.22), .094, -31, pan, -.59)
                hit(at+1.42, 1510, .27, -27, pan)
            else:
                self.water(at, pan, {"paddle":.9, "stream":2.27, "splash":1.06}[kind])
                if kind == "paddle":
                    hit(at+.075, 174, .205, -18, pan)
                    noise(at+.07, .38, (240, 2300), -17, pan)
                if kind == "splash":
                    noise(at+.02, .64, (360, 5700), -13, pan, .11, 53)
                    hit(at+.04, 116, .38, -16, pan, 1.24)
        elif kind in ("wood", "shelf", "chess", "pin", "door", "book"):
            f = {"wood":344, "shelf":176, "chess":580, "pin":884, "door":114, "book":157}[kind]
            tap(at, pan, f, -17)
            hit(at+.008, f*1.54, .23, -21, pan)
            if kind in ("book", "door", "shelf"):
                noise(at, .28, (130, 970), -22, pan, .07)
            if kind == "pin":
                hit(at+.013, 2420, .31, -26, pan)
        elif kind == "cradle":
            noise(at, .87, (150, 660), -28, pan, .5, 16)
            hit(at+.32, 319, .4, -33, pan, -.1)
        elif kind in ("mobile", "lullaby", "points", "bell", "phone", "piano"):
            notes = {"mobile":[7,12,16], "lullaby":[12,7,4,7,12], "points":[0,4,7,12],
                     "bell":[12], "phone":[7,12], "piano":[0]}[kind]
            interval = {"mobile":.23, "lullaby":.51, "points":.16}.get(kind,.18)
            duration = {"mobile":.73, "lullaby":1.31, "piano":1.68, "phone":.42}.get(kind,.86)
            for i, degree in enumerate(notes):
                # The last Seraphine episode recalls the very same key as the first.
                midi = 67 if kind == "piano" else self.root+degree
                x = instrument(midi, duration, "seraphine" if kind == "piano" else "lakecabin")
                place(self.track, level(x, -17 if kind == "piano" else -23),
                      at+i*interval, pan+(.1 if i%2 else -.1))
            if kind == "piano":
                tap(at+.43, pan, 163, -29)
        elif kind in ("ivory", "kraft", "linen", "card", "receipt", "peel"):
            lo, hi, dur, grain = {
                "ivory":(1700,8300,.215,58), "kraft":(305,1800,.49,47), "linen":(220,960,.69,101),
                "card":(670,3670,.31,38), "receipt":(1300,7150,.48,33), "peel":(900,4800,.8,72)
            }[kind]
            noise(at, dur, (lo, hi), -17, pan, .38, grain)
            tap(at+dur*.83, pan, 371 if kind == "card" else 555, -26)
        elif kind in ("album", "bag", "fold", "stack", "flutter", "crate"):
            count = {"album":3, "bag":7, "fold":2, "stack":5, "flutter":6, "crate":4}[kind]
            for i in range(count):
                t = at + i*({"fold":.27, "crate":.196}.get(kind,.097))
                side = pan+(.12 if i%2 else -.12)
                noise(t, self.rng.uniform(.15,.33), (536, self.rng.uniform(1900, 5900)),
                      -22 if kind != "flutter" else -28, side, .4, 56)
                if kind in ("stack", "crate"):
                    tap(t+.08, side, 270+i*32, -23)
            if kind == "fold":
                noise(at+.35, .39, (1550, 6900), -20, pan, .18, 23)
            if kind in ("album", "stack"):
                hit(at+.31, 216, .18, -22, pan)
        elif kind in ("pencil", "circle", "sign", "curve"):
            strokes = {"pencil":[.11,.18,.12,.22], "circle":[.49], "sign":[.2,.1,.27,.08],
                       "curve":[.35,.72,.35]}[kind]
            for i, length in enumerate(strokes):
                pos = pan+.19*(i-1)
                noise(at, length, (1400, 7400), -21, pos, .32, 76)
                noise(at, length, (620, 1410), -24, pos, .56, 46)
                at += length+.027
        elif kind in ("keys", "typing", "return", "laptop"):
            if kind == "laptop":
                noise(at, .31, (190, 940), -24, pan, .4, 24)
                tap(at+.24, pan, 154, -19)
            offsets = {"return":[0], "laptop":[.51], "keys":[0,.105,.247],
                       "typing":[0,.086,.25,.42,.51,.61,.78,.91,1.11]}[kind]
            for d in offsets:
                f = 253 if kind == "return" else self.rng.uniform(412, 657)
                tap(at+d, pan+self.rng.uniform(-.13,.13), f, -20)
                tap(at+d+.047, pan, f*1.5, -28)
        elif kind in ("clock", "dial", "counter"):
            steps = {"clock":5,"dial":7,"counter":17}[kind]
            for i in range(steps):
                delay = .5*i if kind == "clock" else i*.058+i**2*.0013
                tap(at+delay, pan, 765 if i%2 else 1190, -23 if kind == "clock" else -26)
        elif kind in ("stamp", "clip", "switch", "lock", "stop"):
            f = {"stamp":151, "clip":735, "switch":489, "lock":326, "stop":213}[kind]
            tap(at, pan, f, -18)
            tap(at+.068, pan, f*1.8, -24)
            if kind in ("clip", "lock"):
                hit(at+.069, 1674, .218, -24, pan)
        elif kind in ("plate", "glass", "bowl", "cup", "lid"):
            freq = {"plate":923, "glass":1544, "bowl":587, "cup":1163, "lid":698}[kind]
            tap(at, pan, freq*.28, -20)
            for i, ratio in enumerate((1,1.617,2.83)):
                hit(at+.013, freq*ratio, (.85 if kind == "glass" else .45)/(i+1),
                    -19-i*3, pan, 0)
            if kind == "lid":
                noise(at+.05, .91, (1300, 6400), -25, pan, .09)
        elif kind == "egg":
            tap(at, pan, 630, -17)
            for d in [0,.024,.067,.109]:
                noise(at+.038+d, .051, (1310, 8600), -19, pan, .06)
            hit(at+.235, 253, .138, -20, pan, -.81)
        elif kind in ("whisk", "chop"):
            for i in range(6):
                t = at + i*.168
                if kind == "chop":
                    tap(t+self.rng.uniform(0,.047), pan, self.rng.uniform(269,369), -19)
                else:
                    noise(t, .21, (620, 4100), -24, pan, .53, 51)
                    hit(t+.008, 1230, .17, -29, pan, 0)
        elif kind in ("chair", "rack", "basket"):
            noise(at, .59, (96, 810), -17, pan, .28, 38)
            hit(at+.09, self.rng.uniform(188, 294), .48, -24, pan, -.24)
            tap(at+.53, pan, 161, -22)
            if kind != "chair":
                for d in range(5):
                    tap(at+d*.106, pan, 834+d*14, -27)
        elif kind in ("split", "banquet", "frames"):
            for i in range({"split":4, "banquet":6, "frames":3}[kind]):
                t = at+i*(.128 if kind == "banquet" else .228)
                side = -.45 + i*(.17 if kind == "banquet" else .29)
                if kind == "banquet":
                    self.cue(t, "card", side)
                elif kind == "frames":
                    tap(t, side, 279+i*32, -20)
                    hit(t+.016, 1387, .204, -29, side)
                else:
                    hit(t, 1123+i*123, .19, -22, side, 0)
                    tap(t+.087, side, 890, -27)
        elif kind in ("roller", "projector", "printer"):
            count = {"roller":11, "projector":23, "printer":7}[kind]
            gap = {"roller":.102, "projector":.082, "printer":.117}[kind]
            noise(at, gap*count, (148, 750), -21, pan, .24, 30)
            for i in range(count):
                tap(at+gap*i, pan, 419 if i%2 else 245, -26)
            if kind == "printer":
                noise(at+.46, .45, (740, 4120), -23, pan, .72)
        elif kind in ("trim", "send"):
            noise(at, .37, (940, 4100), -19, pan, .71 if kind == "trim" else .32)
            if kind == "trim":
                tap(at+.31, pan, 480, -20)
        elif kind in ("original", "trimmed", "stereo"):
            start = 0 if kind == "original" else RATE
            duration = 3.96 if kind == "original" else 3.05
            x = villa_recording()[start:start+round(duration*RATE)].copy()
            x[-RATE//8:] *= ramp(timebase(.125)[::-1]/.125)
            place(self.track, x, at, pan)
            if kind == "stereo":
                for delay, side in ((.023,-.68),(.041,.68)):
                    place(self.track, x * ramp(timebase(duration)/.8) * db(-13), at+delay, side)
        elif kind == "vinyl":
            noise(at, 1.57, (260, 4700), -31, pan, .1)
            for d in self.rng.uniform(.04, 1.43, 19):
                noise(at+d, .01, (640, 6600), -29, pan, .13)
        else:
            raise ValueError(f"Unknown sound: {kind}")


def music(path, house, root, app, duck, rng):
    sr, raw = wavfile.read(path)
    if sr != RATE or raw.shape != (12*RATE, 2) or raw.dtype != np.int16:
        raise ValueError(f"Expected original 12 s 48 kHz stereo PCM score: {path}")
    score = bus()
    score[:len(raw)] = raw / 32768
    t = timebase(18)
    score *= (ramp((t-1)/.36) * db(-4 - 6*duck))[:, None]
    if app == "frigate":
        score *= db(-4*ramp((t-3.66)/.34)*ramp((5.67-t)/.57))[:, None]
    if app in ("audiomass", "mstream"):
        # Make space for the recorded phrase and avoid competing tonal centres.
        score *= db(-17*ramp((t-1)/.3)*ramp((9.07-t)/.61))[:, None]
    # Answer the final tonic of the source with a fifth and octave. Sustain
    # its harmony under the credit, without re-triggering the story percussion.
    tail = Foley(rng, root, house)
    for i, degree in enumerate([7, 12]):
        at = 10.96 + .52*i
        if house == "studio-loft":
            tail.tap(at, .35*i-.2, 384 + i*150, -24)
            tail.noise(at, .14, (680, 3900), -28, .35*i-.2)
        else:
            x = instrument(root+degree, 3.6, house)
            place(tail.track, level(x, -23+i), at, .35*i-.2)
    for i, degree in enumerate([-12, 0, 4, 7]):
        u = timebase(7.55)
        p = TAU * u * hz(root+degree)
        sustain = (np.sin(p) + .63*np.sin(p*1.002)) * ramp(u/1.52)
        place(tail.track, level(sustain, -29-i), 10.45, (i-1.5)*.27)
    score += tail.track * (ramp((18-t)/5.95) * db(-6*duck))[:, None]
    return score


def master(stems):
    # One linked gain curve keeps pan and stem balance intact. Look ahead
    # 6 ms, hold peaks, then release gently. Leave extra headroom for AAC.
    combined = sum(stems.values())
    peaks = ndimage.maximum_filter1d(np.abs(combined).max(axis=1), round(.052*RATE),
                                     origin=round(.019*RATE))
    gain = db(-16 - lufs(combined))
    for _ in range(3):
        protect = np.minimum(1, db(-3.0) / np.maximum(1e-6, peaks * gain))
        curve = ndimage.uniform_filter1d(protect, round(.011*RATE))[:, None] * gain
        measured = lufs(combined * curve)
        if abs(measured + 16) < .03:
            break
        gain *= db(-16 - measured)
    pcm = {k: np.rint(x * curve * 32768).astype(np.int32) for k, x in stems.items()}
    total = sum(pcm.values())
    if abs(measured + 16) > .2 or max(abs(x).max() for x in [*pcm.values(), total]) >= 32767:
        raise ValueError(f"Master out of spec: {measured:.2f} LUFS")
    return total.astype(np.int16), pcm, measured


def stem(entry):
    return "{house}-{number:02d}-{app}".format(**entry)


def mix(out, scores, entry, sheet, voiced=True, narrator=VOICE):
    house, number, app = entry["house"], entry["number"], entry["app"]
    name = stem(entry)
    rng = np.random.default_rng(int(hashlib.sha256(name.encode()).hexdigest()[:8], 16))
    # Match series-score.mts rather than transposing the supplied masters.
    offset = {"aurora": 2, "lakecabin": 5, "mesamariposa": 9, "studio-loft": 0, "seraphine": 7}
    root = 60 + (offset[house] + [0, 3, 7, 2, 5, 9, 4, 10, 1, 8][number-1]) % 12
    voice, duck, speech = narration(sheet) if voiced else (None, np.zeros(FRAMES), [])
    vtt = webvtt(speech, sheet)
    effects = Foley(rng, root, house)
    for cue in sheet["sounds"]:
        effects.cue(*cue)
    effects.track *= ramp((9-timebase(18))/.16)[:, None]
    score = music(scores / f"{name}.wav", house, root, app, duck, rng)
    stems = dict(foley=effects.track, room=room(house, rng), music=score)
    if voiced:
        stems = dict(narrator=voice, **stems)
    total, pcm, measured = master(stems)
    target = out / "stems" / name
    target.mkdir(exist_ok=True)
    for role, track in pcm.items():
        save_wav(target / f"{role}.wav", track.astype(np.int16))
    log = dict(programme=name, integratedLUFS=round(measured, 2), syntheticNarrator=narrator["kokoro"] if voiced else None,
               takes=[dict(file=f"../_takes/{path.name}", start=a, end=b, caption=s)
                      for path, (a, b, s) in zip(sheet.get("takes", []), speech)], sounds=sheet["sounds"])
    (target / "cues.json").write_text(json.dumps(log, ensure_ascii=False, indent=2) + "\n")
    (out / "captions" / f"{name}.vtt").write_text(vtt, encoding="utf8")
    save_wav(out / "mixes" / f"{name}.wav", total)
    status = f"final VO at {speech[-1][1]:.2f} s" if speech else "music and effects"
    print(f"{name}: {measured:.2f} LUFS, {status}", flush=True)


def meter(path, encode=False):
    """Independently measure delivered PCM or a round trip with the film's AAC settings."""
    ffmpeg = ["ffmpeg", "-nostdin", "-hide_banner", "-threads", "1", "-filter_threads", "1"]
    data = None
    if encode:
        data = subprocess.check_output([*ffmpeg, "-loglevel", "error", "-i", str(path),
                                        "-c:a", "aac", "-ar", "48000", "-b:a", "192k",
                                        "-f", "adts", "pipe:1"])
    result = subprocess.run([*ffmpeg, "-i", "pipe:0" if encode else str(path),
                             "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"],
                            input=data, capture_output=True, check=True)
    summary = result.stderr.decode().rsplit("Summary:", 1)[-1]
    loudness = float(re.search(r"\bI:\s*([-\d.]+) LUFS", summary)[1])
    peak = float(re.search(r"Peak:\s*([-\d.]+) dBFS", summary)[1])
    if abs(loudness+16) > .7 or peak > -1:
        raise ValueError(f"{path}, {encode=}: {summary}")
    return dict(lufs=loudness, truePeakDbtp=peak)


def verify(out, name, sheet, voiced=True):
    def read(path):
        rate, pcm = wavfile.read(path)
        if rate != RATE or pcm.dtype != np.int16 or pcm.shape != (FRAMES, 2) or not pcm.any():
            raise ValueError(f"Bad or empty PCM: {path}")
        return pcm.astype(np.int32)

    path = out / "mixes" / f"{name}.wav"
    folder = out / "stems" / name
    total = read(path)
    roles = ("foley", "room", "music") + (("narrator",) if voiced else ())
    tracks = {k: read(folder / f"{k}.wav") for k in roles}
    if not np.array_equal(sum(tracks.values()), total):
        raise ValueError(f"{name}: stems do not sum to master")
    if ((voiced and tracks["narrator"][12*RATE:].any()) or tracks["foley"][9*RATE:].any()
            or tracks["music"][:RATE].any() or total[-1].any()):
        raise ValueError(f"{name}: check story, score entrance or fade")
    if not tracks["music"][12*RATE:17*RATE].any() or np.abs(total[-RATE//2:]).max() >= 256:
        raise ValueError(f"{name}: check music under credits")
    log = json.loads((folder / "cues.json").read_text())
    speech = [(v["start"], v["end"], v["caption"]) for v in log["takes"]]
    if voiced and (not speech or speech[-1][2] != "UnCloud your life." or
                   not 9 <= speech[-1][0] < speech[-1][1] <= 12 or
                   any(end > 9 for _, end, _ in speech[:-1])):
        raise ValueError(f"{name}: expected story before 9 s and sign-off over the product")
    vtt = (out / "captions" / f"{name}.vtt").read_text()
    if ([(a, s) for a, b, s in speech] != ([(a, s) for a, s, *_ in sheet["lines"]] if voiced else [])
            or log["sounds"] != sheet["sounds"] or vtt != webvtt(speech, sheet)):
        raise ValueError(f"{name}: stale audio cue sheet or captions")
    report = dict(name=name, sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                  rate=RATE, frames=len(total), stemSumExact=True, voiceEnd=speech[-1][1] if voiced else None,
                  captions=vtt.count("-->"), wav=meter(path), aac192=meter(path, True))
    print(json.dumps(report), flush=True)


if __name__ == "__main__":
    main()
