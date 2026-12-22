"""Combine human visual findings with the captured player's stills and room inventories."""
import argparse
import csv
import hashlib
import json
import os
import shutil
from collections import Counter
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
REVIEW = ROOT / "reference/story/prop-review"
PIN = REVIEW / "reviewed.json"
LABELS = dict(M="Match", C="Context only", X="No cue", E="Recap")
GROUPS = {
    "both": "Both match", "one": "One matches", "context": "Context only",
    "partial": "Context in one", "missing": "No cue in either", "recap": "Recap",
}
PREVIEW = "https://codex-five-home-showcase.ci-virtual-home.pages.dev/room-creator?"


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


def require(condition, why):
    if not condition:
        raise ValueError(why)


def clock(t):
    return f"{int(t)//60}:{int(t)%60:02}"


def group(pair):
    if pair == "EE":
        return "recap"
    require("E" not in pair, f"Recap mismatch {pair}")
    if "M" in pair:
        return "both" if pair == "MM" else "one"
    return {"CC": "context", "XX": "missing"}.get(pair, "partial")


def space(spec, frame):
    """Describe where the camera aims, without claiming everything listed is visible."""
    role, box = frame["role"], frame["box"]
    x, y, z = frame["focus"] or [(box[i]+box[i+3])/2 for i in range(3)]
    if role not in {"garden", "driveway", "deck", "pool", "street", "front-door"}:
        for level in spec["levels"]:
            if not level["y"] <= y <= level["y"]+level["height"]:
                continue
            for room in level["rooms"]:
                q = room["bounds"]
                if q["x"] <= x <= q["x"]+q["w"] and q["z"] <= z <= q["z"]+q["d"]:
                    return room["name"], room.get("items", [])
    return ("Entrance" if role == "front-door" else "Exterior"), spec.get("site", [])


def inventory(items):
    counts = Counter(i["type"] + (f" ({i['motif']})" if "motif" in i else "") for i in items)
    return ", ".join(f"{item} ×{n}" if n > 1 else item for item, n in sorted(counts.items()))


def observations():
    found = {}
    with (REVIEW/"observations.tsv").open(encoding="utf8") as f:
        for r in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
            key = r["family"], r["beat"]
            require(key not in found and r["desktop"] in LABELS and r["mobile"] in LABELS
                    and r["prop"] and r["observation"] and None not in r, f"Bad finding {key}")
            found[key] = r
    return found


def fingerprint(paths):
    h = hashlib.sha256()
    for path in paths:
        h.update(path.name.encode())
        h.update(hashlib.sha256(path.read_bytes()).digest())
    return h.hexdigest()


def collect(base):
    findings = observations()
    rows, files = [], {}
    pins = {"viewer": fingerprint(sorted((DIST/"assets").rglob("*.js")) +
                                  [DIST/"portal/viewer.css"])}
    for family, entry in read(DIST/"story/manifest.json")["byFamily"].items():
        house = entry["house"]
        directory = base / family
        info = read(directory/"frames.json")
        files[f"frames/{family}/frames.json"] = directory/"frames.json"
        spec = read(DIST/entry["spec"])
        source = read(ROOT/f"content/families/{family}.json")["beats"]
        runtime = read(DIST/entry["story"])["beats"]
        require((family, house, entry["story"]) == (info["slug"], info["house"], info["story"]),
                f"Wrong capture or outdated story for {family}")
        inputs = [DIST/entry["story"], DIST/entry["spec"]]
        for i, (beat, src, frame) in enumerate(zip(runtime, source, info["results"], strict=True)):
            key = family, beat["id"]
            require(key in findings, f"Missing observation for {key}")
            row = findings.pop(key)
            require(beat["id"] == src["id"] == frame["id"] and beat["rest"] == frame["at"]
                    and frame["role"] == beat["frame"]["role"] and all(
                        frame[k] == src["popup"][k] == beat["popup"][k] for k in ["title", "body"]),
                    f"Stale frame or caption at {key}")
            room, items = space(spec, beat["frame"])
            row.update(house=house, name=spec["name"], number=i+1, title=frame["title"],
                       body=frame["body"], app=(beat.get("app") or {}).get("id", ""),
                       time=clock(frame["at"]), end=clock(beat["t1"]), role=frame["role"],
                       room=room, items=inventory(items), group=group(row["desktop"]+row["mobile"]),
                       url=PREVIEW+urlencode(dict(mode="view", house=house, family=family, beat=beat["id"])))
            for screen in ("wide", "phone"):
                view = frame[screen]
                require(view["beat"] == i and view["shown"] and view["title"] == frame["title"]
                        and view["file"] == f"{i+1:02}-{screen}.jpg", f"Bad {screen} capture at {key}")
                for field, name in [(screen, view["file"]), ("extra"+screen, f"235-{screen}.jpg")]:
                    if field != screen and not (key == ("iyer", "guest-match") and beat["rest"] <= 235 < beat["t1"]):
                        continue
                    path = directory/name
                    require(path.is_file() and path.stat().st_size > 1024, f"Missing or blank {path}")
                    row[field] = f"frames/{family}/{name}"
                    files[row[field]] = path
                    inputs.append(path)
            rows.append(row)
        pins[family] = fingerprint(inputs)
    require(not findings, f"Obsolete observations {list(findings)[:5]}")
    return rows, files, pins


def write(path, lines):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines)+"\n", encoding="utf8")


def markdown(rows, dest):
    totals = Counter(r["group"] for r in rows)
    lines = ["# Story prop review", "", "[Open the interactive review](index.html)", "",
             f"Reviewed {len(rows)} stops with captions visible at the settled camera position. "
             f"{totals['both']} of {len(rows)-totals['recap']} prop-dependent stops show a clear match on both screens.",
             "", "A match means at least one specific object supports the line. Context means the setting makes sense "
             "but the key detail is missing. No cue means even the setting or relevant action is unclear. "
             "General exterior recaps are counted separately. Caption text, chips and icons do not count as props.",
             "", "Each pair shows the local interactive player at 1280 × 720 and 390 × 844. "
             "A missing cue can be outside the frame or behind the caption. "
             "Stills do not verify motion, later events, separate app demos or exported videos. "
             "Preview links may change. The screenshots in this folder are the reviewed evidence.", "",
             "[Where to start](priorities.md)" + (" · [Villa at 3:55 on desktop](frames/iyer/235-wide.jpg) · "
             "[Villa at 3:55 on mobile](frames/iyer/235-phone.jpg)" if any("extrawide" in r for r in rows) else ""), "",
             "| Home | Stops | " + " | ".join(GROUPS.values()) + " |", "|---|---:|"+"---:|"*len(GROUPS)]
    for house in dict.fromkeys(r["house"] for r in rows):
        home = [r for r in rows if r["house"] == house]
        counts = Counter(r["group"] for r in home)
        name = home[0]["name"]
        lines.append(f"| [{name}](houses/{house}.md) | {len(home)} | " +
                     " | ".join(str(counts[k]) for k in GROUPS) + " |")
        notes = [f"# {name}", "", "[All homes](../README.md)", ""]
        for r in home:
            key = r["family"] + "/" + r["beat"]
            notes.extend([f"## {r['number']:02} · {r['time']} · {r['title']}", "", r["body"], "",
                          f"**Look for** {r['prop']}  ",
                          f"**Camera target** {r['room']} · `{r['role']}`  ",
                          f"**Desktop** {LABELS[r['desktop']]} · **Mobile** {LABELS[r['mobile']]}", "",
                          r["observation"], "",
                          f"[Compare](../index.html#{key}) · [Desktop](../{r['wide']}) · [Mobile](../{r['phone']}) · "
                          f"[Preview the stop]({r['url']})", ""])
            if "extrawide" in r:
                notes.extend([f"At 3:55 · [Desktop](../{r['extrawide']}) · [Mobile](../{r['extraphone']})", ""])
        write(dest/f"houses/{house}.md", notes)
    lines.append(f"| **Total** | {len(rows)} | " + " | ".join(str(totals[k]) for k in GROUPS) + " |")
    write(dest/"README.md", lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", type=Path, nargs="?", default=os.getenv("PROP_REVIEW_DIR", "test/qa/story-props"))
    parser.add_argument("dest", type=Path, nargs="?", default="test/qa/prop-review")
    parser.add_argument("--record-review", action="store_true", help="Accept manually reviewed captures for this build")
    args = parser.parse_args()
    rows, files, pins = collect(args.base)
    if args.record_review:
        write(PIN, [json.dumps(pins, indent=2, sort_keys=True)])
    old = read(PIN)
    changed = sorted(k for k in set(pins) | set(old) if pins.get(k) != old.get(k))
    require(not changed, f"Review changed frames before updating reviewed.json for {changed}")
    for name, path in files.items():
        out = args.dest/name
        out.parent.mkdir(exist_ok=True, parents=True)
        if path.resolve() != out.resolve():
            shutil.copyfile(path, out)
    markdown(rows, args.dest)
    template = (ROOT/"scripts/review/story-props.html.in").read_text(encoding="utf8")
    payload = json.dumps(dict(rows=rows, labels=LABELS, groups=GROUPS), ensure_ascii=False).replace("<", "\\u003c")
    write(args.dest/"index.html", [template.replace("/*REPORT*/", payload)])
    shutil.copyfile(REVIEW/"observations.tsv", args.dest/"observations.tsv")
    shutil.copyfile(REVIEW/"priorities.md", args.dest/"priorities.md")
    print(len(rows), "stops,", sum(k.endswith(".jpg") for k in files), "images.",
          Counter(r["group"] for r in rows))


if __name__ == "__main__":
    main()
