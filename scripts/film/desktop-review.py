#!/usr/bin/env python3
"""Package the 50 primary Uncloud films for review from a local folder."""

import argparse
import base64
import csv
import json
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory


HOMES = {
    "aurora": "Aurora",
    "lakecabin": "Lake Cabin",
    "mesamariposa": "Villa Mesa Mariposa",
    "studio-loft": "Warehouse Loft",
    "seraphine": "Seraphine",
}

def inventory(source, social):
    """Use the series as an allowlist so other renders never enter the package."""
    stories = json.loads((source / "stories.json").read_text(encoding="utf-8"))
    slots = {(house, n) for house in HOMES for n in range(1, 11)}
    # Render the same app-specific post as the editorial book and Brand Studio.
    script = Path(__file__).with_name("uncloud-posts.mts")
    apps = set(json.loads(script.with_suffix(".json").read_text(encoding="utf-8")))
    drafts = json.loads(subprocess.check_output(
        ["node", "--experimental-strip-types", str(script)], input=json.dumps(stories), text=True))
    records = []
    for story in stories:
        house, number, app = story["house"], story["number"], story["app"]
        if type(number) is not int or (house, number) not in slots or app not in apps:
            raise ValueError(f"Unexpected or duplicate story: {house} / {number} / {app}")
        slots.remove((house, number))
        apps.remove(app)
        name, hook = story["name"].strip(), story["hook"].strip()
        cut = f"{house}-{number:02d}-{app}"
        if not name or not hook:
            raise ValueError(f"Missing name or hook for {cut}")
        for path in (social / "films" / f"{cut}.mp4", source / "captions" / f"{cut}.vtt"):
            if not path.is_file() or not path.stat().st_size:
                raise ValueError(f"Missing or empty file: {path}")

        base = f"{HOMES[house]}/{cut}"
        draft = drafts[app]
        url = draft["sceneUrl"]
        records.append(dict(
            video=base + ".mp4", cutId=cut, house=house, home=HOMES[house], number=number,
            app=app, name=name, url=url, store=f"https://hub.ci.computer/store/{app}", utm_content=cut,
            utm_url=f"{url}?utm_campaign=uncloud&utm_content={cut}",
            cta=story["cta"], product=story["url"],
            alternative=draft["alternative"], alternativesUrl=draft["alternativesUrl"],
            txt=base + ".txt", vtt=base + ".vtt", hook=hook, result=draft["result"],
        ))
    if slots or apps:
        raise ValueError(f"Expected 50 primary stories. Missing apps: {', '.join(sorted(apps))}")
    return sorted(records, key=lambda row: (list(HOMES).index(row["house"]), row["number"])), drafts


def data_url(path, mime):
    # Browsers can block file:// subtitle requests. Keep the original sidecars too.
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def generate(source, social, out):
    if out.resolve() in (source.resolve(), social.resolve()):
        raise ValueError("Choose a separate output folder")
    rows, drafts = inventory(source, social)
    out.mkdir(parents=True, exist_ok=True)
    # Stage all assets before replacing generated files, leaving unrelated files alone.
    with TemporaryDirectory(dir=out) as temp:
        stage = Path(temp)
        for home in HOMES.values():
            if (out / home).is_symlink():
                raise ValueError(f"Output home is a symlink: {out / home}")
            (stage / home).mkdir()
        with (stage / "manifest.tsv").open("w", encoding="utf-8", newline="") as stream:
            writer = csv.DictWriter(stream, fieldnames=list(rows[0]), dialect="excel-tab", lineterminator="\n")
            writer.writeheader()
            writer.writerows(rows)

        for row in rows:
            cut = row["cutId"]
            film = social / "films" / f"{cut}.mp4"
            before = film.stat()
            shutil.copy2(film, stage / row["video"])
            if (before.st_mtime_ns != film.stat().st_mtime_ns
                    or before.st_size != (stage / row["video"]).stat().st_size):
                raise ValueError(f"Film changed while copying: {film}")
            shutil.copy2(source / "captions" / f"{cut}.vtt", stage / row["vtt"])
            row["post"] = drafts[row["app"]]["post"]
            (stage / row["txt"]).write_text(row["post"], encoding="utf-8")
            row["track"] = data_url(stage / row["vtt"], "text/vtt")
            poster = source / "posters" / f"{cut}.jpg"
            row["poster"] = data_url(poster, "image/jpeg") if poster.is_file() else ""

        data = json.dumps(rows, ensure_ascii=False).replace("<", r"\u003c")
        (stage / "index.html").write_text(PAGE.replace("/* FILMS */", data), encoding="utf-8")
        for home in HOMES.values():
            (out / home).mkdir(exist_ok=True)
            for file in (stage / home).iterdir():
                file.replace(out / home / file.name)
        for name in ("manifest.tsv", "index.html"):
            (stage / name).replace(out / name)
    print(f"Ready: {len(rows)} films in {len(HOMES)} homes. Open {out / 'index.html'}")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--source", type=Path, required=True, help="Cinema folder with stories.json, captions/ and optional posters/")
    cli.add_argument("--social", type=Path, required=True, help="Folder containing the finished social MP4s under films/")
    cli.add_argument("--out", type=Path, required=True, help="Destination review folder")
    args = cli.parse_args()
    try:
        generate(args.source, args.social, args.out)
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
        cli.error(str(exc))


PAGE = r"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="x-dns-prefetch-control" content="off">
<title>UnCloud your life · Film review</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:dark;--bg:#091419;--raised:#13252c;--line:#294049;--dim:#a5bbc2;
      --mint:#91f2d7;--gap:clamp(22px,3vw,54px)}
body{margin:auto;max-width:1490px;padding:0 var(--gap);background:var(--bg);color:#f1f8fa;
     font:16px/1.5 system-ui,sans-serif}
button,a,input,select{font:inherit;color:inherit;min-height:44px;border-radius:10px}
button,a,.row,header,nav{display:flex;align-items:center;gap:10px}
button,a,select{cursor:pointer}
button,input,select{padding:9px 14px;border:1px solid var(--line);background:var(--raised)}
button,a{justify-content:center;text-decoration:none;font-size:14px;font-weight:650}
a{color:var(--mint)}
button:enabled:hover,select:hover{border-color:var(--mint)}
button:disabled{cursor:default;opacity:.45}
[inert]{opacity:.3}
a:hover{text-decoration:underline;text-underline-offset:4px}
:focus-visible{outline:3px solid #ffce85;outline-offset:2px}
svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
header{height:80px;border-bottom:1px solid var(--line);gap:20px}
.brand{font-size:21px;font-weight:740;letter-spacing:-.045em;margin-right:auto}
.brand svg{width:32px;height:32px;color:var(--mint)}
.muted,small{font-size:14px;color:var(--dim)}
#browse{display:none}
main{display:grid;grid-template-columns:minmax(245px,26%) min(31%,max(245px,40vh)) minmax(0,1fr);
     gap:var(--gap);align-items:start;padding:32px 0}
#library{grid-area:1/1;display:flex;flex-direction:column;gap:12px;height:calc(100vh - 144px);min-height:480px}
h2{font-size:20px;letter-spacing:-.025em;margin:0 auto 0 0}
label{position:relative}
label svg{position:absolute;left:14px;top:14px;color:var(--dim)}
input,select{width:100%}
input{padding-left:40px}
input::placeholder{color:var(--dim)}
#list{overflow:auto;min-height:0;scrollbar-color:#36505a transparent;padding:4px}
#list button{width:100%;justify-content:flex-start;text-align:left;border-color:transparent;
             padding:7px 10px;background:transparent;gap:14px;line-height:1.35;font-size:16px}
#list button+button{margin-top:4px}
#list button:hover{background:var(--raised)}
#list [aria-current=true]{background:#153335;border-color:#418277;color:var(--mint)}
#list img,.number{width:46px;height:57px;border-radius:5px;object-fit:cover;background:#071013}
.number{display:grid;place-items:center}
#list small{display:block;font-weight:450;margin-top:4px;font-size:13px}
#screen{scroll-margin:12px}
video{display:block;background:#04090a;width:100%;aspect-ratio:9/16;border-radius:15px;
      box-shadow:0 12px 38px #0005;object-fit:contain}
nav{justify-content:space-between;margin-top:16px}
nav button{width:46px;padding:0}
#position{font-variant-numeric:tabular-nums;letter-spacing:.08em;font-size:14px}
article{align-self:center;max-width:510px;padding:10px 0}
.eyebrow{font-weight:700;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--mint)}
h1{font-size:clamp(32px,3.5vw,56px);line-height:1.08;letter-spacing:-.055em;margin:9px 0 24px;overflow-wrap:anywhere}
#post{font-size:clamp(16px,1.28vw,19px);white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5;
      border-left:2px solid #39796f;padding-left:20px;color:#d5e3e7;margin-bottom:26px}
#post::first-line{color:white;font-weight:650}
.actions{flex-wrap:wrap}
.actions button{flex:auto;min-height:48px}
#copyPost{background:var(--mint);border-color:transparent;color:#07251f}
#copyPost:hover{background:#b4ffea}
.destinations{display:flex;flex-wrap:wrap;gap:0 18px}
#scene,#store,#alternatives{justify-content:flex-start;width:fit-content;margin:5px 0 16px}
footer{border-top:1px solid var(--line);padding-top:14px;gap:20px;flex-wrap:wrap}
footer small{margin-right:auto}
footer a{font-size:13px;color:#d5e3e7;gap:5px}
footer svg{width:15px}
#status:not(:empty){position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#e1fff6;
                     padding:12px 24px;box-shadow:0 3px 30px #0007;border-radius:12px;color:#073329;font-weight:650}
dialog{background:var(--raised);color:white;border:1px solid var(--line);border-radius:16px;width:min(90%,480px)}
dialog::backdrop{background:#000a}
textarea{font:inherit;width:100%;margin:12px 0}
#error{color:#ffca93}
[hidden]{display:none!important}
@media(max-width:960px){
  main{grid-template-columns:min(42%,40vh) minmax(0,1fr)}
  #library{grid-area:auto;grid-column:1/-1;height:auto;min-height:0;border-top:1px solid var(--line);
           padding-top:20px;scroll-margin:8px}
  #list{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:4px;max-height:66vh}
  #list button+button{margin:0}
  #browse{display:flex}
  header .muted{display:none}
}
@media(max-width:670px){
  body{--gap:16px}
  header{height:64px;gap:14px}
  .brand{font-size:17px;gap:6px}
  .brand svg{width:23px}
  header a{font-size:13px;gap:4px}
  header a span{display:none}
  main{grid-template-columns:100%;padding:18px 0}
  #screen{width:100%;max-width:min(100%,max(210px,32vh));margin:auto}
  nav{margin-top:10px}
  article{width:100%;margin:auto}
  h1{margin:5px 0 16px}
  #post{padding-left:14px;margin-bottom:20px}
  .actions button{padding:9px}
}
</style>
</head>
<body>
<svg style="display:none" aria-hidden="true">
  <symbol id="down" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></symbol>
  <symbol id="copy" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/></symbol>
</svg>
<header>
  <div class="brand row">
    <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14"/>
      <path fill="currentColor" d="M13 10v12l9-6Z"/></svg>UnCloud your life
  </div>
  <span class="muted">50 films · 5 homes</span>
  <a id="browse" href="#library">Browse films</a>
  <a href="manifest.tsv" download aria-label="Download TSV manifest"><svg><use href="#down"/></svg><span>Manifest</span> TSV</a>
</header>
<main>
  <section id="screen" aria-label="Film player">
    <video playsinline controls preload="metadata"><track kind="captions" srclang="en" label="English"></video>
    <p id="error" hidden>Playback unavailable. Open the MP4 from the files below.</p>
    <nav aria-label="Film navigation">
      <button id="prev" aria-label="Previous film"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <span id="position"></span>
      <button id="next" aria-label="Next film"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    </nav>
  </section>
  <article aria-labelledby="name">
    <div class="eyebrow" id="home"></div>
    <h1 id="name" aria-live="polite"></h1>
    <div id="post" aria-label="Post text"></div>
    <div class="row actions">
      <button id="copyPost"><svg><use href="#copy"/></svg>Copy post text</button>
      <button id="copyLink"><svg viewBox="0 0 24 24"><path d="M10 14l4-4M8 11l-3 3a4 4 0 0 0 6 6l3-3M16 13l3-3a4 4 0 0 0-6-6l-3 3"/></svg>Copy link</button>
    </div>
    <div class="destinations"><a id="scene" target="_blank" rel="noopener noreferrer">Open scene
      <svg viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12"/></svg></a>
    <a id="alternatives" target="_blank" rel="noopener noreferrer">Compare alternatives ↗</a>
    <a id="store" target="_blank" rel="noopener noreferrer">View in Hub store
      <svg viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12"/></svg></a></div>
    <footer class="row">
      <small>Local files</small>
      <a id="mp4" download><svg><use href="#down"/></svg>MP4</a>
      <a id="txt" download><svg><use href="#down"/></svg>TXT</a>
      <a id="vtt" download><svg><use href="#down"/></svg>VTT</a>
    </footer>
  </article>
  <aside id="library" aria-label="Film library">
    <div class="row"><h2>Film library</h2><output class="muted" id="count"></output></div>
    <label>
      <svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" aria-label="Search films" placeholder="Search apps, services or stories" autocomplete="off">
    </label>
    <select aria-label="Filter by home"><option value="">All homes</option></select>
    <div id="list"></div>
    <div id="empty" hidden>No matching films.<p><button id="reset">Clear filters</button></p></div>
  </aside>
</main>
<div id="status" role="status"></div>
<dialog aria-label="Copy manually">
  Select and copy the text below.
  <textarea readonly rows="9" aria-label="Text to copy"></textarea>
  <form method="dialog"><button>Done</button></form>
</dialog>
<script>
const films = /* FILMS */;
const $ = s => document.querySelector(s);
const video = $('video'), list = $('#list'), search = $('input'), home = $('select');
const number = n => String(n).padStart(2,'0');
let current, matches, timer;
for (const name of new Set(films.map(f => f.home))) home.add(new Option(name, name));
for (const f of films) {
  const button = document.createElement('button');
  if (f.poster) {
    const img = new Image();
    img.alt = '';
    img.src = f.poster;
    button.append(img);
  } else {
    const badge = document.createElement('span');
    badge.className = 'number';
    badge.textContent = number(f.number);
    button.append(badge);
  }
  const label = document.createElement('span'), detail = document.createElement('small');
  detail.textContent = f.home + ' · ' + f.alternative;
  label.append(f.name, detail);
  button.append(label);
  button.onclick = () => {
    show(f);
    if (matchMedia('(max-width:960px)').matches) {
      video.focus({preventScroll:true});
      $('#screen').scrollIntoView();
    }
  };
  f.button = button;
  f.search = [f.name, f.alternative, f.home, f.cutId, f.hook, f.result].join(' ').toLowerCase().split(/[^\p{L}\p{N}]+/u);
  list.append(button);
}

video.onerror = () => { $('#error').hidden = false; };
function show(f) {
  $('#position').textContent = number(matches.indexOf(f) + 1) + ' / ' + number(matches.length);
  if (current === f) return;
  if (current) current.button.removeAttribute('aria-current');
  current = f;
  f.button.setAttribute('aria-current','true');
  $('#home').textContent = f.home + '  /  Film ' + number(f.number);
  $('#name').textContent = f.name;
  $('#post').textContent = f.post;
  $('#scene').href = f.url;
  $('#store').href = f.store;
  $('#alternatives').href = f.alternativesUrl;
  $('#mp4').href = f.video;
  $('#txt').href = f.txt;
  $('#vtt').href = f.vtt;
  $('#error').hidden = true;
  video.pause();
  video.setAttribute('aria-label', f.name + ' · ' + f.hook);
  if (f.poster) video.poster = f.poster;
  else video.removeAttribute('poster');
  $('track').src = f.track;
  video.src = f.video;
}

function filter() {
  const terms = search.value.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  matches = films.filter(f => {
    const visible = (!home.value || home.value === f.home) && terms.every(t => f.search.some(w => w.startsWith(t)));
    f.button.hidden = !visible;
    return visible;
  });
  $('#count').textContent = matches.length + (matches.length === 1 ? ' film' : ' films');
  $('#empty').hidden = !!matches.length;
  $('article').inert = video.inert = !matches.length;
  $('#prev').disabled = $('#next').disabled = matches.length < 2;
  if (!matches.length) {
    video.pause();
    $('#position').textContent = 'No matches';
    return;
  }
  show(matches.includes(current) ? current : matches[0]);
  list.scrollTop = 0;
}
function step(delta) {
  show(matches[(matches.indexOf(current) + delta + matches.length) % matches.length]);
  if (!matchMedia('(max-width:960px)').matches) current.button.scrollIntoView({block:'nearest'});
}
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
search.oninput = home.onchange = filter;
$('#reset').onclick = () => { search.value = home.value = ''; filter(); search.focus(); };
filter();

async function copy(value, message) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    // Some local file viewers permit only selection-based copying.
    const box = $('dialog'), field = $('textarea');
    field.value = value;
    box.showModal();
    field.focus();
    field.select();
    try {
      if (!document.execCommand('copy')) return;
    } catch { return; }
    box.close();
  }
  clearTimeout(timer);
  $('#status').textContent = message;
  timer = setTimeout(() => { $('#status').textContent = ''; }, 1800);
}
$('#copyPost').onclick = () => copy(current.post, 'Post text copied');
$('#copyLink').onclick = () => copy(current.url, 'Scene link copied');
</script>
</body>
</html>
"""

if __name__ == "__main__":
    main()
