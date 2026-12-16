"""Run with python3 -B scripts/test-uncloud-delivery.py. No encoded media or archives required."""
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import MagicMock, patch

import numpy as np


def load(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(name + ".py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


audit = load("audit-uncloud-series")
watch = load("uncloud-watch")
review = load("review-uncloud")
VTT = b"WEBVTT\n\n1\n00:00:00.200 --> 00:00:02.500\nA wake.\n\n00:12.000 --> 00:18.000\nCredits.\n"


def codes(row):
    return {error["code"] for error in row["anomalies"]}


class AuditTests(unittest.TestCase):
    def decode(self, seconds=18, count=None, freeze=360, blank=False, story=0, product=0):
        # Simulate ffmpeg's raw output, retaining a full 30 fps timeline.
        pixels = np.arange(27 * 48 * 3, dtype=np.uint8) % 100 + 40
        frames = []
        for i in range(count or seconds * 30):
            t = min(i, freeze)
            delta = story if t < 270 else product
            frames.append(bytes(pixels.size) if blank and i >= 360 else (pixels + t % 20 + delta).tobytes())
        row = {"file": "fixture.mp4", "video": {"index": 0}, "anomalies": []}
        pictures, features = {}, []
        with patch.multiple(audit, W=27, H=48), patch.object(audit.subprocess, "Popen") as popen:
            proc = popen.return_value.__enter__.return_value
            proc.stdout = io.BytesIO(b"".join(frames))
            proc.wait.return_value = 0
            audit.video(Path(row["file"]), row, pictures, features, seconds)
        return row, pictures, np.asarray(features)

    def test_static_slate_and_legacy(self):
        for seconds in (12, 18):
            row, pictures, features = self.decode(seconds)
            self.assertEqual(row["anomalies"], [])
            self.assertEqual(row["video"]["frames"], seconds * 30)
            self.assertTrue(row["video"]["decoded"])
            self.assertEqual(len(features), 90)
            self.assertEqual(list(pictures), list(audit.proof_times(seconds)))
            self.assertEqual([t for t in pictures if t >= 12], [12.5, 17.5] if seconds == 18 else [])

    def test_bad_cuts(self):
        for start in (120, 270, 330, 359):
            self.assertIn("freeze", codes(self.decode(freeze=start)[0]))
        self.assertIn("freeze", codes(self.decode(12, freeze=330)[0]))
        self.assertTrue({"blank", "exposure"} <= codes(self.decode(blank=True)[0]))
        for count in (360, 539, 541):
            row = self.decode(count=count)[0]
            self.assertIn("frames", codes(row))
            self.assertFalse(row["video"]["decoded"])

    def test_story_comparison_excludes_product_and_credits(self):
        first, same, similar, other = self.decode(), self.decode(12, product=30), self.decode(story=1), self.decode(story=30)
        audit.compare([first, same, similar, other], {"partial": True})
        self.assertIn("duplicate_story", codes(same[0]))
        self.assertIn("near_duplicate", codes(similar[0]))
        self.assertFalse(codes(other[0]))

    def test_probe_timestamps_and_aac_padding(self):
        metadata = {
            "format": {"format_name": "mp4", "duration": 18.01},
            "streams": [
                dict(index=0, codec_type="video", codec_name="h264", duration=18, width=1080,
                     height=1920, avg_frame_rate="30/1", time_base="1/15360"),
                dict(index=1, codec_type="audio", codec_name="aac", channels=2, sample_rate="48000", duration=18.01),
            ],
            "packets": [dict(stream_index=0, pts_time=i / 30) for i in range(540)],
        }

        def probe():
            row = {"anomalies": []}
            with patch.object(audit.subprocess, "run") as run:
                run.return_value = MagicMock(returncode=0, stderr="", stdout=json.dumps(metadata))
                audit.probe(Path("fixture.mp4"), row, 18)
            return codes(row)

        self.assertFalse(probe())
        metadata["packets"][420]["pts_time"] += .005
        metadata["streams"][1].update(duration=12, sample_rate="44100")
        metadata["format"]["duration"] = metadata["streams"][0]["duration"] = 17
        self.assertEqual(probe(), {"duration", "video_duration", "cadence", "audio_duration", "audio_spec"})

    def test_captions(self):
        track = MagicMock(name="sidecar")
        track.read_bytes.return_value = VTT
        self.assertEqual(audit.captions(track, 18)["cues"], 2)
        for bad in (b"WEBVTT\n", VTT[3:], VTT.replace(b"18.000", b"18.001"), VTT.replace(b"12.000", b"19.000")):
            track.read_bytes.return_value = bad
            with self.assertRaises(ValueError):
                audit.captions(track, 18)

    def test_extended_audit_requires_matching_sidecar(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(audit, "probe"):
            root = Path(tmp)
            (root / "films").mkdir()
            movie = root / "films" / "lakecabin-01-frigate.mp4"
            movie.touch()
            self.assertEqual(codes(audit.inspect(movie)[0]), {"captions"})
            self.assertFalse(codes(audit.inspect(movie, seconds=12)[0]))
            (root / "captions").mkdir()
            track = root / "captions" / (movie.stem + ".vtt")
            track.write_bytes(VTT)
            self.assertEqual(audit.inspect(movie)[0]["captions"], {
                "file": "captions/lakecabin-01-frigate.vtt",
                "sha256": hashlib.sha256(VTT).hexdigest(), "cues": 2,
            })


class LibraryTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.films = watch.read_series(watch.SERIES)

    def test_exact_destinations(self):
        path = self.root / "series.json"
        for label, url in watch.DESTINATIONS.items():
            row = self.films[0]
            row.update(cta=label, url=url)
            path.write_text(json.dumps(self.films))
            watch.read_series(path)
            for bad in (url + "/", url + "?x", url.replace("https:", "http:"), url.replace("ci.", "example."),
                        next(u for u in watch.DESTINATIONS.values() if u != url), ""):
                row["url"] = bad
                path.write_text(json.dumps(self.films))
                with self.assertRaises(ValueError):
                    watch.read_series(path)

    def test_review_inventory(self):
        records = review.catalog(self.films)
        self.assertEqual([r["app"] for r in records[:2]], ["frigate", "home-assistant"])
        self.assertEqual({r["house"] for r in records[:5]}, set(review.HOMES))
        with patch.dict(self.films[0], {"alternative": "Unlisted comparison"}):
            with self.assertRaisesRegex(ValueError, "catalog pairing"):
                review.catalog(self.films)
        self.inventory()
        stale = self.root / "films" / (records[0]["key"] + ".mp4")
        stale.write_bytes(b"edited")
        with self.assertRaisesRegex(ValueError, "Changed since audit"):
            review.versions(self.root, records)

    def test_campaign_narration(self):
        sheets = json.loads((watch.SERIES.parent / 'mix-uncloud.json').read_text())
        self.assertEqual(len(sheets), 50)
        for film in self.films:
            with self.subTest(app=film['app']):
                lines = sheets[film['app']]['lines']
                self.assertEqual(len(lines), 4)
                self.assertEqual(lines[-1][1], 'UnCloud your life.')
                self.assertTrue(0 <= lines[0][0] < lines[1][0] < lines[2][0] < 9 <= lines[3][0] < 12)
                read = ' '.join(line[1] for line in lines[:-1])
                for word in [film['name'], film['alternative']]:
                    self.assertIn(word, read)

    def test_voiceover_omits_concurrent_sound_cues(self):
        vtt = (b'WEBVTT\n\nNOTE Synthetic narration.\n\n'
               b'00:00:00.500 --> 00:00:02.000\nWho woke the\ncamera?\n\n'
               b'00:00:00.900 --> 00:00:01.500\n[Water laps]\n\n'
               b'00:00:09.490 --> 00:00:11.025\nUnCloud your life.\n')
        self.assertEqual(watch.transcript(vtt), 'Who woke the camera? UnCloud your life.')

    def inventory(self, legacy=False):
        for folder in ("films", "posters", "proofs", "captions"):
            (self.root / folder).mkdir()
        files = []
        for row in self.films:
            key = watch.stem(row)
            movie = self.root / "films" / (key + ".mp4")
            movie.write_bytes(key.encode())  # Unique hash fixtures, no media.
            (self.root / "posters" / (key + ".jpg")).touch()
            (self.root / "proofs" / (row["house"] + ".jpg")).touch()
            item = dict(file=movie.name, sha256=hashlib.sha256(key.encode()).hexdigest(),
                        video={"frames": 360 if legacy else 540}, anomalies=[])
            if not legacy:
                path = self.root / "captions" / (key + ".vtt")
                path.write_bytes(VTT)
                item["captions"] = audit.captions(path, 18)
            files.append(item)
        report = dict(ok=True, partial=False, count=50, files=files, flagged_files=0, anomalies=[],
                      checks={} if legacy else {"duration_s": 18})
        (self.root / "audit.json").write_text(json.dumps(report))
        return report

    def test_archives(self):
        self.inventory()
        (self.root / "captions" / "unrelated.vtt").write_bytes(VTT)
        archives = {}

        def archive(path, mode):
            z = MagicMock()
            archives[path.name] = z.__enter__.return_value
            return z

        with patch.object(watch.zipfile, "ZipFile", side_effect=archive):
            seconds, tracks = watch.pack(self.root, self.films)
        self.assertEqual(seconds, 18)
        self.assertEqual(len(tracks), 50)
        for group in [*watch.HOMES, "uncloud-50"]:
            z = archives[group + ".zip"]
            names = {call.args[0] for call in z.writestr.call_args_list if call.args[0].endswith(".vtt")}
            self.assertEqual(names, {f"captions/{watch.stem(r)}.vtt" for r in self.films
                                     if group == "uncloud-50" or group == r["house"]})
        html = watch.page(self.films, seconds=seconds, captions=tracks)
        self.assertIn("18 seconds each", html)
        self.assertEqual(html.count('data-captions="V0VCVlRU'), 50)

    def test_legacy_archive(self):
        self.inventory(legacy=True)
        with patch.object(watch.zipfile, "ZipFile"):
            self.assertEqual(watch.pack(self.root, self.films), (12, {}))

    def test_preflight_before_any_archive(self):
        report = self.inventory()
        target = self.root / "audit.json"
        row = report["files"][-1]
        with patch.object(watch.zipfile, "ZipFile") as archive:
            for obj, key, bad in [(report, "partial", True), (report, "ok", False), (report, "flagged_files", 1),
                                  (row, "sha256", "stale"),
                                  (row["video"], "frames", 360), (row["captions"], "sha256", "stale")]:
                with patch.dict(obj, {key: bad}):
                    target.write_text(json.dumps(report))
                    with self.assertRaises(ValueError):
                        watch.pack(self.root, self.films)
            target.write_text(json.dumps(report))
            (self.root / row["captions"]["file"]).unlink()
            with self.assertRaises(ValueError):
                watch.pack(self.root, self.films)
            archive.assert_not_called()


class ShotDependencies(unittest.TestCase):
    def test_reframing_includes_stills_and_uses_home_specific_keys(self):
        compose = load("compose-uncloud")
        rows = json.loads((compose.FILM / 'uncloud-series.json').read_text())
        def affected(*keys):
            return {r['app'] for r in rows if compose.depends_on(r, set(keys))}
        self.assertEqual(affected('lakecabin/outro-street'), {'immich', 'jellyfin', 'adventurelog'})
        self.assertEqual(affected('mesamariposa/outro-street'), {'photoprism', 'jitsi'})
        self.assertEqual(affected('studio-loft/shelf-playbook'), {'baserow', 'docuseal'})
        self.assertEqual(affected('aurora/feature'), {'home-assistant'})


if __name__ == "__main__":
    unittest.main()
