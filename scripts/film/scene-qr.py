#!/usr/bin/env python3
"""Replace only the six-second disclosure slates of the 50 primary Uncloud films.

Requires ffmpeg (libx264 and librsvg), ffprobe, Lato and an isolated Python
environment with Pillow, qrcode and zxing-cpp. Run from any directory with
    python scripts/film/scene-qr.py --source /path/to/cinema --out /path/to/social
"""
import argparse
import io
import json
import re
import subprocess
import tempfile
import textwrap
from concurrent.futures import ThreadPoolExecutor
from fractions import Fraction
from functools import cache
from pathlib import Path

import qrcode
import zxingcpp
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SERIES = Path(__file__).with_name("uncloud-series.json")
FPS, CUT, HOLD = 30, 12, 6
SIZE = (1080, 1920)
INK, WHITE = "#071c26", "#fffefa"
ACCENTS = {
    "aurora": "#a1e6ff", "lakecabin": "#89f6d5", "mesamariposa": "#ffcb90",
    "studio-loft": "#ffbba6", "seraphine": "#dbcbff",
}
FF = ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-filter_threads", "1", "-threads", "2"]


@cache
def logo():
    png = subprocess.check_output([
        *FF, "-width", "296", "-height", "296", "-i", ROOT / "assets/brand/ci-logo-mark.svg",
        "-frames:v", "1", "-c:v", "png", "-f", "image2pipe", "pipe:1",
    ])
    return Image.open(io.BytesIO(png)).resize((148, 148), Image.Resampling.LANCZOS)


@cache
def claims():
    data = json.loads((ROOT / "content/story/claims.json").read_text(encoding="utf-8"))
    return {d["id"]: d["text"] for d in data["disclosures"]}


def slate(row, url, disclosures):
    accent = ACCENTS[row["house"]]
    frame = Image.new("RGB", SIZE, INK)
    draw = ImageDraw.Draw(frame)

    def label(text, y, size, color=WHITE, face="Black", x=80, right=946):
        font = ImageFont.truetype(f"Lato-{face}.ttf", size)
        bounds = draw.textbbox((x, y), text, font=font, anchor="ls")
        if bounds[2] > right or bounds[3] > 1610:
            raise ValueError(f"Outside slate safe area: {text!r} at {bounds}")
        draw.text((x, y), text, font=font, fill=color, anchor="ls")

    frame.paste(logo(), (46, 121), logo())
    label("UnCloud your life.", 217, 64, x=187)
    label(row["name"], 357, 52, accent, "Heavy", right=496)
    label("Scan to", 476, 84, right=496)
    label("explore", 566, 84, right=496)
    label("this scene.", 656, 84, accent, right=496)

    # Fixed 33-module symbol, integral pixels and four white modules on every side.
    qr = qrcode.QRCode(version=4, error_correction=qrcode.constants.ERROR_CORRECT_Q,
                       box_size=10, border=4)
    qr.add_data(url, optimize=0)
    qr.make(fit=False)
    frame.paste(qr.make_image().convert("RGB"), (530, 300))
    label(url.removeprefix("https://"), 810, 50, accent, "Heavy")
    draw.line((80, 875, 940, 875), fill="#39505a", width=3)

    label("Fictional family.", 983, 60)
    label("Real software.", 983, 60, accent, x=534)
    y = 1032
    for key in disclosures:
        draw.rounded_rectangle((80, y, 156, y + 4), 2, fill=accent)
        # Keep complete sentences together where they fit, including the voice note.
        width = {"scripted-scenes": 42, "stylised-art": 40, "synthetic-voice": 37}[key]
        for sentence in re.split(r"(?<=\.) ", claims()[key]):
            for line in textwrap.wrap(sentence, width, break_on_hyphens=False):
                y += 56
                label(line, y, 47, face="Bold")
        y += 55
    return frame


def probe(path):
    """Keep codec configuration, timestamps, AAC priming and encoded packet hashes."""
    info = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_data_hash", "sha256", "-show_entries",
        "stream=index,codec_name,width,height,time_base,extradata_hash,start_pts,duration_ts:"
        "packet=stream_index,pts,dts,duration,flags,data_hash:packet_side_data=skip_samples,discard_padding",
        "-of", "json", path,
    ]))
    streams = info["streams"]
    packets = info["packets"]
    video = [p for p in packets if p["stream_index"] == 0]
    audio = [p for p in packets if p["stream_index"] == 1]
    return streams, video, audio


def check_video(stream, packets, seconds):
    tick = Fraction(1, FPS) / Fraction(stream["time_base"])
    if (stream["codec_name"] != "h264" or (stream["width"], stream["height"]) != SIZE
            or stream["start_pts"] != 0 or stream["duration_ts"] != seconds * FPS * tick
            or sorted(p["pts"] for p in packets) != [i * tick for i in range(seconds * FPS)]):
        raise ValueError(f"Expected {seconds}s of 1080x1920 H.264 at 30 fps")
    if seconds > CUT:
        first = packets[CUT * FPS]
        if "K" not in first["flags"] or first["pts"] != CUT * FPS * tick:
            raise ValueError("Missing independent cut at 12 seconds")


def splice(source, dest, frame):
    streams, video, audio = probe(source)
    check_video(streams[0], video, CUT + HOLD)
    if len(streams) != 2 or streams[1]["codec_name"] != "aac" or not audio:
        raise ValueError("Expected one video track and one AAC track")

    with tempfile.TemporaryDirectory(dir=dest.parent) as work:
        work = Path(work)
        # Use the same x264 settings as compose-uncloud.py. One MP4 sample
        # description must decode both halves without replacing the original SPS/PPS.
        card = work / "card.mp4"
        subprocess.run([
            *FF, "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(FPS),
            "-i", "pipe:0", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,"
            f"tpad=stop_mode=clone:stop={HOLD * FPS - 1}",
            "-c:v", "libx264", "-threads", "4", "-preset", "veryfast", "-crf", "17",
            "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709", card,
        ], input=frame.tobytes(), check=True)
        config, frames, _ = probe(card)
        check_video(config[0], frames, HOLD)
        for field in ("time_base", "extradata_hash"):
            if config[0][field] != streams[0][field]:
                raise ValueError(f"Incompatible H.264 {field} for stream copy")

        # Count packets instead of cutting by DTS, which leads PTS for B-frames.
        subprocess.run([
            *FF, "-i", source, "-map", "0:v:0", "-c", "copy", "-frames:v", str(CUT * FPS),
            work / "opening.mp4",
        ], check=True)
        listing = work / "parts.txt"
        listing.write_text("file opening.mp4\nfile card.mp4\n", encoding="ascii")
        subprocess.run([
            *FF, "-f", "concat", "-auto_convert", "0", "-i", listing, "-i", source,
            "-map", "0:v:0", "-map", "1:a:0", "-map_metadata", "1", "-c", "copy",
            "-movflags", "+faststart", dest,
        ], check=True)

    output, joined, soundtrack = probe(dest)
    check_video(output[0], joined, CUT + HOLD)
    if output != streams or joined[:CUT * FPS] != video[:CUT * FPS] or soundtrack != audio:
        raise ValueError("Stream settings, creative packets or soundtrack changed")


def audit_qr(path, url):
    """Decode every frame of the finished slate, using a phone-sized full picture."""
    width, height = 360, 640
    cmd = [
        *FF, "-ss", str(CUT), "-i", path, "-an", "-vf", f"scale={width}:{height}:flags=area",
        "-fps_mode", "passthrough", "-pix_fmt", "gray", "-threads", "1", "-f", "rawvideo", "pipe:1",
    ]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as proc:
        for i in range(HOLD * FPS):
            pixels = proc.stdout.read(width * height)
            image = Image.frombytes("L", (width, height), pixels)
            codes = zxingcpp.read_barcodes(image, formats=zxingcpp.BarcodeFormat.QRCode)
            decoded = [code.text for code in codes]
            if decoded != [url]:
                raise ValueError(f"Frame {CUT * FPS + i}: decoded {decoded}, expected {url}")
        if proc.stdout.read(1) or proc.wait():
            raise ValueError("Unexpected slate duration or decoding error")
    return decoded[0]


def produce(row, source, stage):
    stem = "{house}-{number:02d}-{app}".format(**row)
    movie = source / "films" / f"{stem}.mp4"
    captions = source / "captions" / f"{stem}.vtt"
    dest = stage / movie.name
    url = f"https://homes.ci.computer/s/{row['app']}"
    try:
        vtt = captions.read_text(encoding="utf-8")
        if not re.search(r"^NOTE Synthetic narration\b", vtt, re.M) or "-->" not in vtt:
            raise ValueError(f"Expected primary narrated captions in {captions}")
        disclosures = ["scripted-scenes", "synthetic-voice"]
        if row["cta"] == "Shop Core":
            disclosures.insert(1, "stylised-art")
        splice(movie, dest, slate(row, url, disclosures))
        decoded = audit_qr(dest, url)
    except Exception as exc:
        raise RuntimeError(f"{movie.name}: {exc}") from exc
    return {
        "file": f"films/{movie.name}", "app": row["app"], "url": url, "decoded": decoded,
        "visible_url": url.removeprefix("https://"), "disclosures": disclosures,
        "qr_frames_passed": HOLD * FPS, "creative_packets_identical": True,
        "audio_packets_identical": True, "ok": True,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    source, out = args.source.resolve(), args.out.resolve()
    if (source / "films").resolve() == (out / "films").resolve():
        parser.error("Choose a separate output directory to preserve the originals")
    rows = json.loads(SERIES.read_text(encoding="utf-8"))
    if len(rows) != 50 or len({row["app"] for row in rows}) != 50:
        parser.error("Expected 50 distinct primary apps")
    if not all(re.fullmatch(r"[a-z0-9-]+", row["app"]) and row["house"] in ACCENTS for row in rows):
        parser.error("Invalid app slug or house in uncloud-series.json")

    out.mkdir(parents=True, exist_ok=True)
    # Only replace the deliverables once the whole batch has passed.
    with tempfile.TemporaryDirectory(dir=out, prefix=".scene-qr-") as work:
        stage = Path(work)
        with ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(lambda row: produce(row, source, stage), rows))
        report = {
            "ok": True, "count": len(results), "fps": FPS, "slate_start_s": CUT,
            "slate_duration_s": HOLD, "decoder": "zxing-cpp", "decode_size": [360, 640],
            "qr_frames_passed": sum(r["qr_frames_passed"] for r in results),
            "disclosures": {key: claims()[key] for key in ("scripted-scenes", "stylised-art", "synthetic-voice")},
            "films": results,
        }
        qa = stage / "qr-qa.json"
        qa.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        (out / "films").mkdir(exist_ok=True)
        for result in results:
            target = out / result["file"]
            (stage / target.name).replace(target)
        qa.replace(out / qa.name)
    print(f"{len(results)} films passed, {report['qr_frames_passed']} QR frames decoded. {out / qa.name}")


if __name__ == "__main__":
    main()
