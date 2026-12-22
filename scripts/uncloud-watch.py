#!/usr/bin/env python3
"""Generate the offline Uncloud film library. Usage: python3 scripts/uncloud-watch.py OUTPUT_DIRECTORY"""
import argparse
import base64
import csv
import hashlib
import io
import zipfile
from html import escape
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SERIES = ROOT / "scripts/film/uncloud-series.json"
ALTERNATIVES = "https://hub.ci.computer/store?category=alternatives"
DESTINATIONS = {
    "Shop Core": "https://ci.computer/core",
    "Download Hub": "https://ci.computer/download",
    "Explore Server on a Stick": "https://ci.computer/store/p/server-on-a-stick",
}
HOMES = {
    "aurora": "Aurora",
    "lakecabin": "Lake Cabin",
    "mesamariposa": "Villa Mesa Mariposa",
    "studio-loft": "Warehouse Loft",
    "seraphine": "Seraphine",
}


def read_series(path):
    films = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(films, list):
        raise ValueError("Expected an array of films")
    remaining = {(h, n) for h in HOMES for n in range(1, 11)}
    for i, f in enumerate(films, 1):
        if not isinstance(f, dict):
            raise ValueError(f"Expected a film object at entry {i}")
        for key in ("house", "app", "name", "alternative", "hook", "payoff", "cta", "url"):
            if not isinstance(f.get(key), str) or not f[key].strip():
                raise ValueError(f"Missing {key} at entry {i}")
        if DESTINATIONS.get(f["cta"]) != f["url"]:
            raise ValueError(f"Invalid CTA or destination at entry {i}")
        if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9._-]*", f["app"]):
            raise ValueError(f"Invalid app slug at entry {i}")
        shots = f.get("shots")
        if not isinstance(shots, list) or not all(isinstance(shot, str) for shot in shots):
            raise ValueError(f"Invalid shots at entry {i}")
        slot = (f["house"], f.get("number"))
        if type(slot[1]) is not int or slot not in remaining:
            raise ValueError(f"Unknown or duplicate film slot {slot}")
        remaining.remove(slot)
    if remaining:
        raise ValueError(f"Missing {len(remaining)} films, starting with {min(remaining)}")
    # Lead with one film from each home. Filtering a home preserves its running order.
    return sorted(films, key=lambda film: film["number"])


def icon(path):
    return (f'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'
            f'<path d="{path}"/></svg>')


PLAY = icon("M7 4v16l13-8Z")
DOWN = icon("M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4")
OUT = icon("M5 19 19 5M6 5h13v13")


def stem(row):
    return "{house}-{number:02d}-{app}".format(**row)


def transcript(data):
    """Use the rendered English track, including only spoken cues."""
    blocks = data.decode("utf-8-sig").replace("\r\n", "\n").split("\n\n")
    return " ".join(" ".join(text.split()) for block in blocks if "-->" in block
                    for text in [block.partition("-->")[2].partition("\n")[2].strip()]
                    if text and not text.startswith("["))


def film_row(f, captions, verified):
    home, num, app = f["house"], f["number"], f["app"]
    key = stem(f)
    # file:// pages cannot reliably fetch sibling WebVTT tracks. Keep a copy
    # inline for playback and ship the original sidecar in each download.
    track = base64.b64encode(captions[key]).decode("ascii") if key in captions else ""
    name, alt, hook, payoff = (escape(f[k]) for k in ("name", "alternative", "hook", "payoff"))
    shots = escape(" ".join(f.get("shots", [])))
    speech = escape(transcript(captions.get(key, b"")))
    script = (f'<details><summary>Voiceover</summary><p>{speech}</p>'
              f'<a href="captions/{key}.vtt" download>Captions {DOWN}</a></details>') if speech else ""
    audit = '<small>Audit passed</small>' if verified else ''
    return f"""
<tr data-home="{home}" data-search="{app} {shots}" data-captions="{track}">
  <td class="art"><a class="watch" href="films/{key}.mp4" aria-label="Watch {name} in {HOMES[home]}, film {num}">
    <img src="posters/{key}.jpg" width="432" height="768" loading="lazy" alt="" onerror="this.hidden=true">
    <span class="play">{PLAY}</span>
  </a></td>
  <td class="place"><span>{num:02d}</span> <span>{HOMES[home]}</span></td>
  <th scope="row" class="name">{name}{audit}</th>
  <td class="alt"><span>Alternative to </span>{alt}</td>
  <td class="story"><strong>{hook}</strong> <span>{payoff}</span>{script}</td>
  <td class="store"><a class="cta" href="{escape(f['url'])}" target="_blank" rel="noopener noreferrer">
    <span>{escape(f['cta'])}</span> {OUT}</a>
    <a class="scene" href="https://homes.ci.computer/s/{app}" target="_blank" rel="noopener noreferrer">Try scene {OUT}</a>
    <a class="app" href="https://hub.ci.computer/store/{app}" target="_blank" rel="noopener noreferrer"
    aria-label="{name} on the Companion Hub store (online)">Hub store {OUT}</a>
    <a class="proof" href="proofs/{home}.jpg" target="_blank" rel="noopener"
       aria-label="{HOMES[home]} proof sheet">Proof sheet {OUT}</a></td>
</tr>"""


def embedded(path):
    return base64.b64encode((ROOT / path).read_bytes()).decode("ascii")


def page(films, *, seconds=18, captions=None, portable=False, table=False, verified=False):
    # The directory can be moved or opened with file://. Inline the small brand
    # assets and render real links in the HTML so no fetch or server is needed.
    logo = embedded("assets/brand/ci-logo-mark.svg")
    font = embedded("assets/fonts/manrope-latin-var.woff2")
    license_text = (ROOT / "assets/fonts/LICENSE-Manrope.txt").read_text(encoding="utf-8")
    choices = "".join(f'<option value="{h}">{name}</option>' for h, name in HOMES.items())
    def download(h, name):
        if portable:
            return ""
        return f'<a href="packs/{h}.zip" download aria-label="Download {name} ZIP">ZIP {DOWN}</a>'
    files = "".join(f"""
      <div><strong>{name}</strong>
        <a href="proofs/{h}.jpg" target="_blank" rel="noopener" aria-label="{name} proof sheet">Proof sheet {OUT}</a>
        {download(h, name)}
      </div>""" for h, name in HOMES.items())
    rows = "".join(film_row(f, captions or {}, verified) for f in films)
    csv_link = f'<a href="films.csv" download>Export table {DOWN}</a>' if verified else ''
    grid_view = "" if table else ' class="gallery"'
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="x-dns-prefetch-control" content="off">
<title>UnCloud your life · Companion Intelligence</title>
<style>
/* {license_text} */
@font-face{{font-family:Manrope;src:url(data:font/woff2;base64,{font}) format('woff2');font-weight:200 800;font-display:swap}}
{CSS}
</style>
</head>
<body>
<header>
  <div class="brand"><img width="34" height="34" alt="" src="data:image/svg+xml;base64,{logo}">Companion Intelligence</div>
  <details id="files">
    <summary>{DOWN} Proofs &amp; downloads</summary>
    <section aria-label="Downloads by home">
      {files}
      {csv_link}
      <a href="audit.json" target="_blank" rel="noopener">View audit.json {OUT}</a>
    </section>
  </details>
</header>
<main>
  <div class="intro">
    <div><h1>UnCloud <em>your life</em></h1>
      <p><span id="count" role="status">{len(films)} films · {len(HOMES)} homes</span><b>·</b>{seconds} seconds each</p>
      <a class="compare" href="{ALTERNATIVES}" target="_blank" rel="noopener noreferrer">Compare alternatives on Companion Hub {OUT}</a>
    </div>
    <button id="playAll" class="primary">{PLAY}<span>Play all</span></button>
  </div>
  <div class="tools">
    <label>{icon("M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5")}
      <input id="query" type="search" aria-label="Search films" placeholder="Search apps or services" autocomplete="off">
    </label>
    <select id="home" aria-label="Filter by home"><option value="">All homes</option>{choices}</select>
    <div class="views" role="group" aria-label="Library view">
      <button id="grid" aria-label="Gallery" title="Gallery" aria-pressed="{str(not table).lower()}">{icon("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z")}</button>
      <button id="list" aria-label="Table" title="Table" aria-pressed="{str(table).lower()}">{icon("M3 4h18v16H3zM3 9h18M3 14h18M9 4v16")}</button>
    </div>
  </div>
  <table id="library"{grid_view} aria-label="Uncloud films">
    <thead><tr><th>Watch</th><th>Home</th><th>App</th><th>Alternative to</th><th>Story</th><th>Links</th></tr></thead>
    <tbody>{rows}</tbody>
  </table>
  <div id="empty" hidden><h2>No films found</h2><button id="reset">Clear filters</button></div>
</main>
<footer>Films play from this folder. Product and Hub store links require internet access.</footer>
<dialog aria-label="Film player">
  <div class="player">
    <video controls playsinline preload="none" aria-label="Selected film"></video>
    <div class="info">
      <div class="top"><span id="position"></span><button id="close" autofocus aria-label="Close player">{icon("M5 5l14 14M19 5 5 19")}</button></div>
      <p id="error" role="alert" hidden>This film couldn’t play. Check the MP4 in the films folder.</p>
      <div aria-live="polite">
        <p id="location"></p><h2 id="question"></h2><p id="answer"></p>
        <a id="cta" target="_blank" rel="noopener noreferrer"><span></span> {OUT}</a>
        <p id="alternative"></p>
        <a id="scene" target="_blank" rel="noopener noreferrer">Try the scene {OUT}</a>
      </div>
      <nav aria-label="Film controls">
        <button id="prev" aria-label="Previous film">{icon("M15 5l-7 7 7 7")}</button>
        <button id="next" aria-label="Next film">{icon("M9 5l7 7-7 7")}</button>
        <a id="save" download>{DOWN} MP4</a>
      </nav>
    </div>
  </div>
</dialog>
<script>{JS}</script>
</body>
</html>
"""


CSS = """
:root { color-scheme:dark; --ink:#f8faf5; --soft:#abc1c5; --mint:#82f6d4; --rule:#29434d;
  --panel:#102d39; --deep:#061921; font:500 16px/1.45 Manrope,system-ui,sans-serif; color:var(--ink);
  background:var(--deep); }
* { box-sizing:border-box }
[hidden] { display:none!important }
body { max-width:1550px; margin:auto; padding:0 clamp(18px,4vw,68px); overflow-wrap:anywhere }
h1,h2,p { margin:0 }
button,summary,a,.brand,label,.views,nav,.play { display:inline-flex; align-items:center; justify-content:center; gap:9px }
a { color:var(--mint); text-decoration:none }
a:hover { text-decoration:underline; text-underline-offset:4px }
a svg { width:16px; height:16px }
svg { flex:none }
button,input,select,summary { font:inherit; color:inherit }
button,select,summary,label,#save { border-radius:8px; background:var(--panel); min-height:46px;
  padding:0 15px; border:1px solid var(--rule); font-size:14px; font-weight:700 }
button,select,summary { cursor:pointer }
button:not(:disabled):hover,summary:hover,#save:hover { background:#204352 }
button:disabled { opacity:.38; cursor:default }
:focus-visible,label:focus-within { outline:3px solid var(--mint); outline-offset:3px }
input:focus-visible { outline:0 }
header,.intro,.tools,.top,#files section div { display:flex; align-items:center; justify-content:space-between; gap:15px }
header { padding:19px 0; border-bottom:1px solid var(--rule) }
.brand { font-weight:800; letter-spacing:-.03em; line-height:1.15 }
#files { position:relative; z-index:2 }
.intro .compare { font-size:14px; padding:8px 0; grid-column:1/-1; justify-content:start }
.name small { font-size:12px; display:block; margin-top:4px; color:var(--mint) }
.story summary { padding:0; border:0; color:var(--mint); min-height:36px }
.story summary::after { content:'+' }
.story details[open] summary::after { content:'−' }
.story details a, #scene { font-size:14px; min-height:36px }
summary { list-style:none; background:none }
summary::-webkit-details-marker { display:none }
#files section { position:absolute; top:calc(100% + 8px); right:0; background:var(--panel);
  width:min(460px,100vw - 36px); padding:8px 18px; border:1px solid var(--rule);
  border-radius:12px; box-shadow:0 18px 60px #0008; font-size:14px; max-height:70dvh; overflow:auto }
#files section div { border-bottom:1px solid var(--rule); padding:4px 0 }
#files strong { flex:1 }
#files a,.store a { min-height:44px; gap:5px; font-weight:700 }
.intro { padding:clamp(22px,3.5vw,54px) 0 30px }
h1 { font-size:clamp(44px,5.5vw,80px); line-height:1; letter-spacing:-.065em; font-weight:800 }
em { color:var(--mint); font-style:normal }
.intro p { color:var(--soft); margin-top:14px }
.intro b { margin:0 8px; color:var(--mint) }
.primary,.primary:not(:disabled):hover { background:var(--mint); color:var(--deep); border:0;
  font-weight:800; padding:0 23px; font-size:16px; min-height:50px }
.primary:hover { filter:brightness(1.12) }
.primary svg,.play svg { fill:currentColor }
.tools { position:sticky; top:0; z-index:1; background:var(--deep); padding:10px 0; margin:-10px 0 12px; gap:10px }
html { scroll-padding-top:76px }
label { width:min(390px,40%); justify-content:start; color:var(--soft) }
input { width:100%; min-width:0; height:44px; color:var(--ink); border:0; background:none; font-weight:500 }
input::placeholder { color:var(--soft); opacity:1 }
select { max-width:100%; min-width:0 }
.views { margin-left:auto; gap:0; border:1px solid var(--rule); border-radius:8px }
.views button { background:none; border:none; border-radius:7px; min-height:44px; width:46px; color:var(--soft) }
.views [aria-pressed=true],.views button:hover { background:var(--panel); color:var(--mint) }
table { width:100%; border-collapse:collapse; font-size:15px; text-align:left }
td,th { padding:12px 15px 12px 0; border-bottom:1px solid var(--rule) }
thead { color:var(--soft); font-size:13px }
.place span:first-child { font:600 13px ui-monospace,monospace; color:var(--mint); margin-right:5px }
.alt span { display:none }
.story { width:34%; color:var(--soft) }
.story strong { display:block; color:var(--ink) }
.store { font-size:14px; padding-right:0 }
.watch { position:relative; display:grid; place-items:center; width:58px; aspect-ratio:9/16;
  background:linear-gradient(155deg,#214b57,#10303a); border-radius:7px; overflow:hidden }
.watch img { position:absolute; width:100%; height:100%; object-fit:cover }
.play { position:absolute; background:#021720cc; border:1px solid #fffa; color:white;
  border-radius:50%; width:32px; height:32px }
.play svg { width:18px; height:18px }
.watch:hover .play,.watch:focus-visible .play { background:var(--mint); border-color:var(--mint); color:var(--deep) }
.store :is(.app,.proof,.scene) { display:flex; width:max-content; min-height:35px; color:var(--soft) }
.gallery,.gallery tr { display:block }
.gallery thead,.gallery .story,.gallery .name small,.gallery .store :is(.app,.proof,.scene) { display:none }
.gallery tbody { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:26px clamp(12px,1.5vw,24px) }
.gallery td,.gallery th { padding:0; border:0; display:block }
.gallery .watch { width:100%; border-radius:12px }
.gallery .play { width:44px; height:44px; bottom:12px; left:12px }
.gallery .place,#location { color:var(--mint); font-weight:750; font-size:13px; margin-top:14px }
.gallery .name { margin-top:5px; font-size:clamp(18px,1.6vw,25px); font-weight:800; letter-spacing:-.035em }
.gallery .alt,.gallery .alt span { display:inline; color:var(--soft); font-size:14px }
.gallery .store a { color:var(--ink); font-size:13px }
#empty { padding:60px 0; text-align:center }
#reset { margin-top:16px }
footer { margin-top:32px; padding:24px 0; border-top:1px solid var(--rule); color:var(--soft); font-size:14px }
button, a, summary { -webkit-tap-highlight-color:transparent }
body:has(dialog[open]) { overflow:hidden }
dialog { color:inherit; padding:0; border:1px solid var(--rule); border-radius:16px; background:var(--deep);
  width:min(900px,100vw - 24px); max-width:none; max-height:calc(100dvh - 24px); overscroll-behavior:contain }
dialog::backdrop { background:#010b11e8 }
.player { display:grid; grid-template-columns:min(46%,48dvh) 1fr }
video { width:100%; height:100%; aspect-ratio:9/16; background:#010a0f; object-fit:contain; min-height:0 }
.info { display:flex; flex-direction:column; justify-content:space-between; gap:20px; padding:clamp(18px,3vw,40px); min-width:0 }
.top,#answer,#alternative { color:var(--soft) }
.top { font-size:14px; font-weight:700 }
.top button,nav button { min-width:46px; padding:0 }
h2 { font-size:clamp(25px,3vw,42px); letter-spacing:-.04em; line-height:1.14; margin:10px 0 }
#cta { margin-top:16px; font-weight:750; min-height:44px }
#alternative { font-size:14px }
#error { color:#ffc9aa }
nav { justify-content:start }
#save { margin-left:auto }
@media (max-width:1100px) { .gallery tbody { grid-template-columns:repeat(4,minmax(0,1fr)) } }
@media (max-width:860px) {
  .gallery tbody { grid-template-columns:repeat(3,minmax(0,1fr)) }
  table:not(.gallery),table:not(.gallery) tbody { display:block }
  table:not(.gallery) thead { display:none }
  table:not(.gallery) tr { display:grid; grid-template-columns:82px 1fr; gap:4px 15px; padding:16px 0; border-top:1px solid var(--rule) }
  table:not(.gallery) :is(td,th) { padding:0; border:0; width:auto }
  table:not(.gallery) .art { grid-row:1/6 }
  table:not(.gallery) .watch { width:100% }
  table:not(.gallery) .name { font-size:20px }
  .alt span { display:inline }
  .story { font-size:14px }
  .store .cta { display:flex; width:fit-content }
  .store :is(.app,.proof,.scene) { display:inline-flex; margin-right:12px; min-height:44px }
  .intro .compare { grid-row:3 }
}
@media (max-width:660px) {
  header { padding:14px 0; gap:8px }
  .brand { max-width:132px; font-size:14px; gap:7px }
  summary { font-size:13px; padding:0 9px; gap:6px; text-align:left; line-height:1.2 }
  #files section { padding:6px 11px; font-size:13px }
  #files section div { gap:9px }
  .intro { display:grid; grid-template-columns:1fr auto; gap:14px; padding-bottom:18px }
  .intro > div { display:contents }
  h1 { grid-column:1/-1; font-size:clamp(36px,10.8vw,48px) }
  .intro p { font-size:14px; margin:0 }
  #count { display:block }
  .intro b { display:none }
  .primary { min-height:44px; padding:0 14px; font-size:14px }
  html { scroll-padding-top:130px }
  .tools { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:10px; margin-bottom:6px }
  label { grid-column:1/-1; width:100% }
  input { font-size:16px }
  select { padding-inline:8px }
  .gallery tbody { grid-template-columns:repeat(2,minmax(0,1fr)); row-gap:16px }
  .gallery .place { font-size:12px; margin-top:9px }
  .gallery .alt,.gallery .alt span { font-size:13px }
  .gallery .play { width:36px; height:36px; bottom:8px; left:8px }
}
@media (max-width:660px) and (orientation:portrait) {
  .player { display:flex; flex-direction:column }
  video { height:54dvh; flex:none }
  .info { padding:16px; gap:12px }
  .top { position:absolute; top:8px; right:8px }
  #position { display:none }
  #location { margin:0 46px 0 0 }
  #cta { margin:0 }
  h2 { font-size:23px }
}
@media (max-height:680px) and (orientation:portrait) {
  video { height:48dvh }
  .info { gap:6px; padding:10px 12px; font-size:14px }
  h2 { font-size:20px; margin:5px 0 }
}
@media (max-height:520px) and (orientation:landscape) {
  .player { grid-template-columns:52dvh 1fr }
  video { position:sticky; top:0; height:calc(100dvh - 26px) }
  .info { padding:10px 16px; gap:5px; font-size:14px }
  #location,#cta,h2 { margin:0 }
  h2 { font-size:20px }
}
@media (prefers-reduced-motion:no-preference) {
  .watch img,.play { transition:transform .22s ease,background-color .22s ease }
  .watch:hover img { transform:scale(1.025) }
}
"""

JS = r"""
const $ = selector => document.querySelector(selector);
const table = $('#library'), query = $('#query'), home = $('#home'), files = $('#files');
const rows = Array.from(table.tBodies[0].rows);
const dialog = $('dialog'), video = $('video'), playAll = $('#playAll');
let matches, current, continuous;

function filter() {
  const words = query.value.trim().toLowerCase().split(/\s+/);
  matches = rows.filter(row => {
    const text = [row.dataset.home, row.dataset.search, row.textContent].join(' ').toLowerCase();
    row.hidden = (home.value && row.dataset.home !== home.value) || !words.every(word => text.includes(word));
    return !row.hidden;
  });
  const n = matches.length;
  if (!words[0] && !home.value) $('#count').textContent = total;
  else $('#count').textContent = n + ' of ' + rows.length + ' films';
  $('#empty').hidden = n > 0;
  playAll.disabled = !n;
  playAll.querySelector('span').textContent = n === 1 ? 'Play' : 'Play all';
}
const total = $('#count').textContent;
query.oninput = home.onchange = filter;
$('#reset').onclick = () => { query.value = home.value = ''; filter(); query.focus(); };
filter();
for (const button of document.querySelectorAll('.views button')) {
  button.onclick = () => {
    table.classList.toggle('gallery', button.id === 'grid');
    for (const other of button.parentElement.children) other.setAttribute('aria-pressed', other === button);
  };
}
if (location.hash === '#table') $('#list').click();
document.addEventListener('click', e => { if (!files.contains(e.target)) files.open = false; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && files.open) { files.open = false; files.querySelector('summary').focus(); }
});

function show(index, playThrough) {
  const row = matches[index];
  if (!row) return;
  current = index;
  continuous = playThrough;
  const text = selector => row.querySelector(selector).textContent;
  $('#position').textContent = 'Film ' + (index + 1) + ' of ' + matches.length;
  $('#location').textContent = text('.place');
  $('#question').textContent = text('.story strong');
  $('#answer').textContent = text('.story span');
  $('#alternative').textContent = text('.alt');
  $('#cta span').textContent = text('.cta span');
  $('#cta').href = row.querySelector('.cta').href;
  $('#scene').href = row.querySelector('.scene').href;
  $('#prev').disabled = index === 0;
  $('#next').disabled = index === matches.length - 1;
  $('#error').hidden = true;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  video.setAttribute('aria-label', row.querySelector('.name').firstChild.textContent + ' · ' + text('.place'));
  video.poster = row.querySelector('img').src;
  video.replaceChildren();
  if (row.dataset.captions) {
    const track = document.createElement('track');
    track.kind = 'captions';
    track.label = 'English';
    track.srclang = 'en';
    track.src = 'data:text/vtt;base64,' + row.dataset.captions;
    video.append(track);
  }
  video.src = $('#save').href = row.querySelector('.watch').href;
  video.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
}
table.onclick = e => {
  const link = e.target.closest('.watch');
  if (!link || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !dialog.showModal) return;
  e.preventDefault();
  show(matches.indexOf(link.closest('tr')), false);
};
playAll.onclick = () => show(0, true);
$('#prev').onclick = () => show(current - 1, continuous);
$('#next').onclick = () => show(current + 1, continuous);
video.onended = () => { if (continuous) show(current + 1, true); };
video.onerror = () => { if (dialog.open && video.error) $('#error').hidden = false; };
$('#close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
dialog.onclose = () => {
  video.pause();
  video.replaceChildren();
  video.removeAttribute('src');
  video.removeAttribute('poster');
  video.load();
};
"""


def library_assets(output, films, report):
    # Earlier audits covered only 12s movies and had no duration_s field.
    seconds = report.get("checks", {}).get("duration_s", 12) if report else 18
    if seconds not in (12, 18):
        raise ValueError("Expected a 12s or 18s audit")
    captions = {}
    for row in films:
        key = stem(row)
        track = output / "captions" / (key + ".vtt")
        if track.is_file():
            captions[key] = track.read_bytes()
    return seconds, captions


def pack(output, films):
    """Check the entire inventory before replacing any packs or review pages."""
    report = json.loads((output / "audit.json").read_text())
    if (report.get("ok") is not True or report.get("partial") is not False
            or report.get("anomalies") or report.get("flagged_files")
            or report.get("count") != len(films) or len(report.get("files", [])) != len(films)):
        raise ValueError("Run a complete, clean audit before creating review packs")
    seconds, captions = library_assets(output, films, report)
    audited = {item["file"]: item for item in report["files"]}
    for row in films:
        key = stem(row)
        movie = output / "films" / (key + ".mp4")
        item = audited.get(movie.name, {})
        if (item.get("anomalies") or item.get("video", {}).get("frames") != seconds * 30
                or hashlib.sha256(movie.read_bytes()).hexdigest() != item.get("sha256")):
            raise ValueError(f"Missing or changed since audit: {movie.name}")
        if seconds == 18 or key in captions or "captions" in item:
            track = item.get("captions", {})
            if (key not in captions or track.get("file") != f"captions/{key}.vtt"
                    or hashlib.sha256(captions[key]).hexdigest() != track.get("sha256")):
                raise ValueError(f"Missing or changed since audit: captions/{key}.vtt")
        if not (output / "posters" / (key + ".jpg")).is_file():
            raise ValueError(f"Missing poster for {key}")
    for h in HOMES:
        if not (output / "proofs" / (h + ".jpg")).is_file():
            raise ValueError(f"Missing proof for {h}")

    def add_episode(z, row, portable=False):
        key = stem(row)
        name = key + ".mp4"
        z.write(output / "films" / name, "films/" + name if portable else name)
        if key in captions:
            z.writestr(f"captions/{key}.vtt", captions[key])
        if portable:
            z.write(output / "posters" / (key + ".jpg"), f"posters/{key}.jpg")

    packs = output / "packs"
    packs.mkdir(exist_ok=True)
    for h in HOMES:
        with zipfile.ZipFile(packs / f"{h}.zip", "w") as z:
            for row in films:
                if row["house"] == h:
                    add_episode(z, row)
            z.write(output / "proofs" / f"{h}.jpg", f"{h}.jpg")
    (output / "stories.json").write_text(json.dumps(films, indent=2, ensure_ascii=False))
    sheet = io.StringIO()
    writer = csv.writer(sheet)
    writer.writerow(["Home", "Film", "App", "Alternative to", "Hook", "Result", "Voiceover", "Audit",
                     "Seconds", "LUFS", "Video", "Captions", "Scene", "Hub listing", "Alternatives", "Product"])
    for row in films:
        app, key = row["app"], stem(row)
        item = audited[key + ".mp4"]
        writer.writerow([HOMES[row["house"]], row["number"], row["name"], row["alternative"], row["hook"],
                         row["payoff"], transcript(captions.get(key, b"")), "Passed", seconds,
                         item.get("audio", {}).get("lufs", ""), f"films/{key}.mp4",
                         f"captions/{key}.vtt" if key in captions else "", f"https://homes.ci.computer/s/{app}",
                         f"https://hub.ci.computer/store/{app}", ALTERNATIVES, row["url"]])
    (output / "films.csv").write_bytes(sheet.getvalue().encode("utf-8-sig"))
    with zipfile.ZipFile(output / "uncloud-50.zip", "w") as z:
        z.writestr("index.html", page(films, portable=True, seconds=seconds, captions=captions, verified=True))
        z.writestr("table.html", page(films, portable=True, table=True, seconds=seconds, captions=captions, verified=True))
        for name in ["stories.json", "audit.json", "films.csv"]:
            z.write(output / name, name)
        for row in films:
            add_episode(z, row, portable=True)
        for h in HOMES:
            name = f"proofs/{h}.jpg"
            z.write(output / name, name)
    return seconds, captions


def main():
    parser = argparse.ArgumentParser(description="Write an offline Uncloud gallery and film table.")
    parser.add_argument("output", type=Path, metavar="OUTPUT_DIRECTORY")
    parser.add_argument("--pack", action="store_true", help="Make per-home ZIPs and the offline library")
    args = parser.parse_args()
    try:
        films = read_series(SERIES)
        if args.pack:
            seconds, captions = pack(args.output, films)
        else:
            audit = args.output / "audit.json"
            report = json.loads(audit.read_text()) if audit.is_file() else None
            seconds, captions = library_assets(args.output, films, report)
        args.output.mkdir(parents=True, exist_ok=True)
        target = args.output / "index.html"
        for name in ("index", "table"):
            html = page(films, seconds=seconds, captions=captions, table=name == "table", verified=args.pack)
            (args.output / (name + ".html")).write_text(html, encoding="utf-8")
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    print(f"{target} ({len(films)} films)")


if __name__ == "__main__":
    main()
