#!/usr/bin/env python3
"""Audit local Uncloud MP4s, writing audit.json and proofs/<house>.jpg.

python3 scripts/audit-uncloud-series.py [--partial] [--seconds 12|18] /absolute/output/root
Exit 0 for a clean audit, 1 for findings, 2 for setup/IO failure.
The 18s cut requires captions/<film>.vtt. Use --seconds 12 for legacy cuts.
The entire film is decoded. Only the story is compared for duplicates.
"""
import argparse
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from fractions import Fraction
from functools import partial
import hashlib
from itertools import combinations
import json
import os
from pathlib import Path
import re
import shutil
import statistics
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont


FPS, STORY, PRODUCT, CREDITS = 30, 9, 3, 6
CREATIVE = STORY + PRODUCT
EXTENDED = CREATIVE + CREDITS
COUNT, PER_HOUSE = 50, 10
W, H = 170, 302
CREATIVE_TIMES = (1, 3, 4.7, 5.8, 7.6, STORY + 1.6)
NAME = re.compile(r"(.+?)-(0[1-9]|10)-(.+)[.]mp4")
JOBS = min(4, max(1, (os.cpu_count() or 2) // 2))
# Review heuristics, not additional delivery specs. Luma is full-range 8-bit.
MIN_HOLD = FPS
LUFS_SPREAD = 4
FFMPEG = ["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-xerror",
          "-protocol_whitelist", "file,pipe", "-err_detect", "explode",
          "-threads", "2", "-filter_threads", "1"]


def issue(row, code, reason):
    row["anomalies"].append({"code": code, "reason": reason})


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def probe(path, row, seconds):
    result = subprocess.run([
        "ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe", "-show_entries",
        "format=format_name,duration:stream=index,codec_type,codec_name,width,height,"
        "avg_frame_rate,duration,channels,channel_layout,sample_rate,time_base,start_time:"
        "packet=stream_index,pts_time,duration_time", "-of", "json", str(path),
    ], capture_output=True, text=True, errors="replace")
    if result.returncode or result.stderr.strip():
        issue(row, "probe", result.stderr.strip()[:450] or "ffprobe failed")
    info = json.loads(result.stdout or "{}")
    fmt = row["format"] = info.get("format", {})
    if "mp4" not in fmt.get("format_name", "").split(","):
        issue(row, "container", "Expected an MP4 container")
    streams = info.get("streams", [])
    # A muxer may include the final AAC packet's padding in container duration.
    audio_rate = next((int(s["sample_rate"]) for s in streams if s.get("sample_rate")), 0)
    padding = 1024 / audio_rate if audio_rate else 0
    if not seconds - 0.001 <= float(fmt.get("duration", 0)) <= seconds + padding + 0.001:
        issue(row, "duration", f"Container duration {fmt.get('duration')}s, expected {seconds}s")

    for kind in ("video", "audio"):
        stream = next((s for s in streams if s["codec_type"] == kind), None)
        if not stream:
            issue(row, "missing_" + kind, f"No {kind} stream")
            continue
        row[kind] = stream
        stream["decoded"] = False
        hz = int(stream.get("sample_rate", 0))
        # AAC may have a partial access unit at the cut, at any sample rate.
        tolerance = 1024 / hz + 1e-5 if hz else 0.001
        duration = float(stream.get("duration", 0))
        if abs(duration - seconds) > tolerance:
            issue(row, kind + "_duration", f"{kind} duration {stream.get('duration')}s, expected {seconds}s")
        if abs(float(stream.get("start_time", 0))) > tolerance:
            issue(row, kind + "_start", f"{kind} starts at {stream['start_time']}s, expected 0s")
        packets = sorted((float(p["pts_time"]), float(p.get("duration_time", 0)))
                         for p in info.get("packets", [])
                         if p["stream_index"] == stream["index"] and "pts_time" in p)
        if kind == "video":
            if len(packets) != seconds * FPS:
                issue(row, "packets", f"Found {len(packets)} video timestamps, expected {seconds * FPS}")
            if stream.get("codec_name") != "h264":
                issue(row, "codec", f"Expected H.264, found {stream.get('codec_name')}")
            if (stream.get("width"), stream.get("height")) != (1080, 1920):
                issue(row, "size", f"Expected 1080x1920, found {stream.get('width')}x{stream.get('height')}")
            rate = stream.get("avg_frame_rate", "")
            if rate == "0/0" or not rate or Fraction(rate) != FPS:
                issue(row, "fps", f"Average frame rate {rate}, expected 30 fps")
            # Sort presentation times, since H.264 may contain B-frames.
            tick = float(Fraction(stream.get("time_base", "0")))
            for i, (pts, _) in enumerate(packets):
                if abs(pts - packets[0][0] - i / FPS) > max(1e-5, 0.51 * tick):
                    issue(row, "cadence", f"Frame {i} at {pts:.6f}s is off the 30 fps timeline")
                    break
        else:
            if (stream.get("codec_name") != "aac" or stream.get("channels") != 2 or hz != 48000
                    or stream.get("channel_layout", "stereo") not in ("stereo", "unknown")):
                issue(row, "audio_spec", f"Expected 48 kHz stereo AAC, found {stream.get('codec_name')}, {hz} Hz, {stream.get('channels')} channels")
            for (start, length), (end, _) in zip(packets, packets[1:]):
                if length and abs(end - start - length) > 0.001:
                    issue(row, "audio_gap", f"Discontinuous audio timestamps at {end:.3f}s")
                    break


def runs(mask):
    """Half-open runs of flagged frames."""
    edges = np.flatnonzero(np.diff(np.asarray([False, *mask, False], dtype=np.int8)))
    return [(int(a), int(b)) for a, b in edges.reshape(-1, 2)]


def interval(a, b):
    return {"start_s": round(a / FPS, 4), "end_s": round(b / FPS, 4), "frames": b - a}


def proof_times(seconds):
    return CREATIVE_TIMES + ((CREATIVE + 0.5, seconds - 0.5) if seconds > CREATIVE else ())


def video(path, row, pictures, features, seconds):
    stream = row["video"]
    targets = {round(t * FPS): t for t in proof_times(seconds)}
    story_hash = hashlib.sha256()
    blanks, dark, bright, holds = [], [], [], []
    ref, anchor, count = None, 0, 0
    cmd = [*FFMPEG, "-v", "error", "-i", str(path), "-map", f"0:{stream['index']}",
           "-vf", f"scale={W}:{H}:flags=area", "-fps_mode", "passthrough",
           "-threads", "1", "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1"]
    # Bound memory to a frame per worker plus the thumbnails and signatures.
    with tempfile.TemporaryFile() as log, subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=log) as proc:
        try:
            while True:
                raw = proc.stdout.read(W * H * 3)
                if len(raw) != W * H * 3:
                    if raw:
                        issue(row, "video_decode", "Incomplete raw frame")
                    break
                image = Image.frombytes("RGB", (W, H), raw)
                if count in targets:
                    pictures[targets[count]] = image
                if count < STORY * FPS:
                    story_hash.update(raw)
                    if count % 3 == 0:
                        features.append(np.asarray(image.resize((27, 48), Image.Resampling.BOX)))
                gray = np.asarray(image.convert("L"), dtype=np.int16)
                shadows = float((gray <= 2).mean())
                highlights = float((gray >= 253).mean())
                blanks.append(gray.std() < 1.5 or max(shadows, highlights) > 0.997)
                dark.append(shadows)
                bright.append(highlights)
                # Compare to the beginning of a hold so slow camera drift accumulates.
                if ref is None:
                    ref = gray
                else:
                    delta = np.abs(gray - ref)
                    if delta.mean() > 0.35 or (delta > 8).mean() > 0.002:
                        holds.append((anchor, count))
                        anchor, ref = count, gray
                count += 1
        finally:
            proc.stdout.close()
        rc = proc.wait()
        log.seek(0)
        message = log.read(512).decode(errors="replace").strip()
    stream["frames"] = count
    stream["decoded"] = not rc and not message and count == seconds * FPS
    if rc or message:
        issue(row, "video_decode", message or f"ffmpeg exited {rc}")
    if count != seconds * FPS:
        issue(row, "frames", f"Decoded {count} frames, expected {seconds * FPS}")
    if not count:
        return
    holds.append((anchor, count))
    stream["longest_hold_s"] = round(max(b - a for a, b in holds) / FPS, 4)
    stream["blank_intervals"] = [interval(a, b) for a, b in runs(blanks)]
    # A static slate may start at frame 360. A frozen product shot continuing
    # into that window still fails, as do blank or blown-out credits.
    stream["freezes"] = [interval(a, b) for a, b in holds if b - a >= MIN_HOLD
                         and (seconds == CREATIVE or a < CREATIVE * FPS)]
    for key, label in (("blank_intervals", "blank"), ("freezes", "freeze")):
        if stream[key]:
            first = stream[key][0]
            issue(row, label, f"{len(stream[key])} {label} interval(s), first {first['start_s']}–{first['end_s']}s")
    for label, values in (("black", dark), ("white", bright)):
        stream[label + "_rail_max_fraction"] = round(max(values), 5)
        for a, b in runs(np.asarray(values) > 0.85):
            if b - a >= FPS // 2:
                issue(row, "exposure", f"Over 85% of picture pinned to {label} at {a/FPS:.2f}–{b/FPS:.2f}s")
                break
    if count >= STORY * FPS:
        stream["story_sha256"] = story_hash.hexdigest()

def audio(path, row):
    stream = row["audio"]
    rate, channels = int(stream["sample_rate"]), int(stream["channels"])
    result = subprocess.run([
        *FFMPEG, "-v", "info", "-i", str(path), "-map", f"0:{stream['index']}",
        "-af", "ebur128=peak=true:framelog=verbose", "-f", "f32le", "pipe:1",
    ], capture_output=True)
    log = result.stderr.decode(errors="replace")
    if result.returncode:
        errors = [line for line in log.splitlines() if re.search("error|corrupt|invalid|failed", line, re.I)]
        issue(row, "audio_decode", " ".join(errors)[:450] or log[-300:] or f"ffmpeg exited {result.returncode}")
    pcm = np.frombuffer(result.stdout, dtype="<f4").reshape(-1, channels)
    stream["decoded_samples_per_channel"] = len(pcm)
    stream["decoded_seconds"] = round(len(pcm) / rate, 5)
    # Check the declared duration against the selected cut in probe(). The decoder can then
    # return the padded tail of its last packet, but should not lose samples.
    declared = float(stream.get("duration", 0))
    missing = round(declared * rate) - len(pcm)
    if missing > max(1, round(rate * 0.001)) or missing < -1024:
        issue(row, "audio_length", f"Decoded {len(pcm)/rate:.4f}s of audio vs {declared:.4f}s declared, allowing AAC padding")
    elif not result.returncode:
        stream["decoded"] = True
    if not len(pcm) or not np.isfinite(pcm).all():
        issue(row, "audio_samples", "No audio samples or non-finite PCM")
        return
    levels = np.abs(pcm)
    stream["peak_per_channel"] = [round(float(v), 6) for v in levels.max(axis=0)]
    stream["over_full_scale_samples"] = int((levels >= 1).sum())
    summary = log.rsplit("Summary:", 1)[-1]
    for key, pattern in (("lufs", r"\bI:\s*([\d.+-]+) LUFS"), ("true_peak_dbtp", r"\bPeak:\s*([\d.+-]+) dBFS")):
        match = re.search(pattern, summary)
        stream[key] = float(match.group(1)) if match else None
    if stream["over_full_scale_samples"] or (stream["true_peak_dbtp"] or 0) > 0:
        issue(row, "clipping", f"{stream['over_full_scale_samples']} samples at/over full scale, true peak {stream['true_peak_dbtp']} dBTP")
    if min(stream["peak_per_channel"]) < 0.0001:
        issue(row, "silence", "One or more channels are silent or effectively silent")
    else:
        # Ignore normal fades at either end. Check both channels for missing sound
        # inside the programme even if the overall loudness still looks healthy.
        block = rate // 10
        windows = levels[:len(levels) // block * block].reshape(-1, block, channels)
        silent = windows.max(axis=1) < 0.0001
        for channel in range(channels):
            for a, b in runs(silent[:, channel]):
                if b - a >= 10 and a > 0 and b < len(windows):
                    issue(row, "audio_dropout", f"Channel {channel + 1} silent at {a*block/rate:.2f}–{b*block/rate:.2f}s")
    if stream["lufs"] is None or (stream["true_peak_dbtp"] is None and levels.max() > 0):
        issue(row, "loudness", "Could not measure integrated LUFS or true peak")
    elif stream["lufs"] < -40 or stream["lufs"] > -6:
        issue(row, "loudness", f"Extreme integrated loudness {stream['lufs']} LUFS")


def cue_time(timestamp):
    if not re.fullmatch(r"(?:\d{2,}:)?[0-5]\d:[0-5]\d[.]\d{3}", timestamp):
        raise ValueError(f"Invalid WebVTT timestamp {timestamp!r}")
    hours, minutes, seconds = ("0:" + timestamp if timestamp.count(":") == 1 else timestamp).split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def captions(path, seconds):
    data = path.read_bytes()
    header, *blocks = re.split(r"\n[ \t]*\n+", data.decode("utf-8-sig").replace("\r\n", "\n").rstrip())
    if not re.fullmatch(r"WEBVTT(?:[ \t][^\n]*)?", header):
        raise ValueError("Missing WebVTT header or separator")
    count, previous = 0, 0
    for block in blocks:
        lines = block.splitlines()
        if not lines or re.match(r"^(NOTE|STYLE|REGION)(?:\s|$)", lines[0]):
            continue
        if "-->" not in lines[0]:  # Optional cue identifier.
            lines = lines[1:]
        if len(lines) < 2 or not "".join(lines[1:]).strip() or any("-->" in s for s in lines[1:]):
            raise ValueError(f"Missing or malformed WebVTT cue {count + 1}")
        timing = lines[0].split()
        if len(timing) < 3 or timing[1] != "-->":
            raise ValueError(f"Invalid WebVTT timing {lines[0]!r}")
        start, end = cue_time(timing[0]), cue_time(timing[2])
        if not previous <= start < end <= seconds:
            raise ValueError(f"Out-of-order or out-of-range WebVTT cue {lines[0]!r}")
        count += 1
        previous = start
    if not count:
        raise ValueError("No WebVTT cues")
    return {"file": f"captions/{path.name}", "sha256": hashlib.sha256(data).hexdigest(), "cues": count}


def inspect(path, seconds=EXTENDED):
    row = {"file": path.name, "anomalies": []}
    match = NAME.fullmatch(path.name)
    if match:
        house, number, slug = match.groups()
        row.update(house=house, number=int(number), slug=slug)
    else:
        issue(row, "filename", "Expected {house}-{01..10}-{slug}.mp4")
    pictures, features = {}, []
    try:
        row["bytes"] = path.stat().st_size
        row["sha256"] = digest(path)
        probe(path, row, seconds)
    except (OSError, ValueError, KeyError, ZeroDivisionError) as exc:
        issue(row, "read", str(exc))
    vtt = path.parent.parent / "captions" / (path.stem + ".vtt")
    if seconds > CREATIVE or vtt.exists():
        try:
            row["captions"] = captions(vtt, seconds)
        except (OSError, ValueError) as exc:
            issue(row, "captions", str(exc))
    for kind, function, args in (("video", video, (pictures, features, seconds)), ("audio", audio, ())):
        if kind in row:
            try:
                function(path, row, *args)
            except (OSError, ValueError, KeyError, ZeroDivisionError) as exc:
                issue(row, kind + "_decode", str(exc))
    return row, pictures, np.asarray(features) if "story_sha256" in row.get("video", {}) else None


def compare(results, report):
    houses = defaultdict(list)
    slots = defaultdict(list)
    levels = []
    for row, pictures, _ in results:
        if "house" in row:
            houses[row["house"]].append((row, pictures))
            slots[row["house"], row["number"]].append(row)
        sound = row.get("audio", {})
        if sound.get("decoded") and sound.get("lufs") is not None and sound["lufs"] > -70:
            levels.append((row, sound["lufs"]))
    if not results:
        issue(report, "empty", "No films/*.mp4 files found")
    if not report["partial"]:
        if len(results) != COUNT or len(houses) != COUNT // PER_HOUSE:
            issue(report, "inventory", f"Found {len(results)} files and {len(houses)} houses, expected 50 and 5")
        for house, group in sorted(houses.items()):
            missing = sorted(set(range(1, PER_HOUSE + 1)) - {row["number"] for row, _ in group})
            if missing:
                issue(report, "missing", f"{house} missing numbers {missing}")
    for (house, number), group in slots.items():
        if len(group) > 1:
            for row in group:
                issue(row, "slot", f"{len(group)} files claim {house}-{number:02d}")
    if levels:
        median = statistics.median(v for _, v in levels)
        report["median_lufs"] = round(median, 2)
        for row, v in levels:
            if abs(v - median) > LUFS_SPREAD:
                issue(row, "loudness_outlier", f"{v} LUFS vs series median {median:.1f} LUFS")

    # Whole-file equality, identical decoded stories, then aligned low-resolution
    # RGB comparisons to detect re-encodes. Repeated music alone is allowed.
    for (a, _, x), (b, _, y) in combinations(results, 2):
        if a.get("sha256") and a["sha256"] == b.get("sha256"):
            code, reason = "duplicate_file", "Identical file bytes"
        elif x is None or y is None:
            continue
        elif a["video"]["story_sha256"] == b["video"]["story_sha256"]:
            code, reason = "duplicate_story", f"Identical decoded story frames before {STORY}s"
        else:
            delta = np.abs(x.astype(np.int16) - y).mean(axis=(1, 2, 3))
            if delta.mean() > 2.0 or (delta <= 3).mean() < 0.95:
                continue
            code, reason = "near_duplicate", f"Near-identical story before {STORY}s, RGB mean difference {delta.mean():.2f}/255"
        issue(a, code, f"{reason} vs {b['file']}")
        issue(b, code, f"{reason} vs {a['file']}")
    return houses


def font(size, bold=False):
    try:
        return ImageFont.truetype("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf", size)
    except OSError:
        return ImageFont.load_default()


def proof(house, group, path, times):
    margin, gap, header, label = 18, 8, 80, 34
    width = 2 * margin + len(times) * W + (len(times) - 1) * gap
    height = header + len(group) * (H + label + gap) + margin
    sheet = Image.new("RGB", (width, height), "#10191f")
    draw = ImageDraw.Draw(sheet)
    title, regular, small = font(24, True), font(16, True), font(15)
    draw.text((margin, 14), "UNCLOUD   /   " + house, font=title, fill="#f0f6f5")
    for i, t in enumerate(times):
        left = margin + i * (W + gap)
        draw.text((left, 54), f"{t:.1f} s", font=regular, fill="#91e6d1")
    for j, (row, pictures) in enumerate(sorted(group, key=lambda pair: pair[0]["number"])):
        y = header + j * (H + label + gap)
        status = "REVIEW" if row["anomalies"] else "OK"
        draw.text((margin, y + 6), row["file"], font=regular, fill="white")
        draw.text((width - margin - 80, y + 6), status, font=regular,
                  fill="#ffab81" if row["anomalies"] else "#91e6d1")
        for i, t in enumerate(times):
            x, top = margin + i * (W + gap), y + label
            if t in pictures:
                sheet.paste(pictures[t], (x, top))
            else:
                draw.rectangle((x, top, x + W - 1, top + H - 1), fill="#24323c")
                draw.text((x + 19, top + H // 2), "Missing frame", font=small, fill="#ffab81")
    sheet.save(path, quality=94, subsampling=0)

def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("root", type=Path, help="Output directory containing films/")
    parser.add_argument("--partial", action="store_true", help="Allow any nonempty subset of the 50 slots")
    parser.add_argument("--seconds", type=int, choices=(CREATIVE, EXTENDED), default=EXTENDED,
                        help="Expected duration for every master (default 18, legacy 12)")
    args = parser.parse_args()
    root = args.root.resolve()
    films = root / "films"
    if not films.is_dir():
        parser.error(f"Missing film directory {films}")
    for tool in ("ffmpeg", "ffprobe"):
        if shutil.which(tool) is None:
            parser.error(f"{tool} required on PATH")
    paths = sorted(p for p in films.glob("*.mp4") if p.is_file())
    times = proof_times(args.seconds)
    report = {
        "partial": args.partial, "count": len(paths), "anomalies": [], "proofs": {},
        "checks": {
            "duration_s": args.seconds, "fps": FPS, "frames": args.seconds * FPS,
            "story_seconds": [0, STORY], "story_samples_per_second": 10,
            "product_seconds": [STORY, CREATIVE],
            "credits_seconds": [CREATIVE, args.seconds] if args.seconds > CREATIVE else None,
            "proof_times_s": times, "frame_size": [W, H],
            "freeze_frames": MIN_HOLD, "loudness_outlier_lu": LUFS_SPREAD,
            "extreme_lufs": [-40, -6],
        },
    }
    with ThreadPoolExecutor(max_workers=JOBS) as pool:
        results = list(pool.map(partial(inspect, seconds=args.seconds), paths))
    houses = compare(results, report)
    report["files"] = [row for row, _, _ in results]
    failed = [row for row in report["files"] if row["anomalies"]]
    proofs = root / "proofs"
    proofs.mkdir(exist_ok=True)
    for house, group in sorted(houses.items()):
        path = proofs / (house + ".jpg")
        proof(house, group, path, times)
        report["proofs"][house] = str(path.relative_to(root))
    report["ok"] = not failed and not report["anomalies"]
    report["flagged_files"] = len(failed)
    output = root / "audit.json"
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=root, delete=False) as tmp:
        json.dump(report, tmp, ensure_ascii=False, allow_nan=False, indent=2)
        tmp.write("\n")
    os.replace(tmp.name, output)
    print(f"{'PASS' if report['ok'] else 'REVIEW'}{' (partial)' if args.partial else ''}"
          f"  {len(paths)} films, {len(failed)} flagged, {len(houses)} sheets")
    for finding in report["anomalies"]:
        print("  " + finding["reason"])
    for row in failed[:8]:
        print(f"  {row['file']}  " + ", ".join(dict.fromkeys(f["code"] for f in row["anomalies"])))
    if len(failed) > 8:
        print(f"  ... and {len(failed) - 8} more")
    print(output)
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except OSError as error:
        print(f"Audit failed: {error}", file=sys.stderr)
        sys.exit(2)
