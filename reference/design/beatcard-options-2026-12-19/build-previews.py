from pathlib import Path
import json,html
out=Path(__file__).resolve().parent
s=json.loads((out/'story.json').read_text());b=s['beat']
icons={
'back':'<path d="m14 6-6 6 6 6"/>',
'arrow':'<path d="M7 17 17 7M7 7h10v10"/>',
'more':'<path d="m6 9 6 6 6-6"/>',
'sun':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
'full':'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/>',
'play':'<path d="m9 5 10 7-10 7z"/>',
'previous':'<path d="m14 6-6 6 6 6"/>',
'next':'<path d="m10 6 6 6-6 6"/>'}
def icon(name):return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>'
e=html.escape
options=[('floating','Quiet card'),('split','Reading rail'),('dock','Story dock')]
base='https://homes.ci.computer/room-creator?mode=view&house=walkup-duplex&family=rademaker'
for i,(key,name) in enumerate(options,1):
 more=b['detail']
 text=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{name} · BeatCard review</title><link rel="stylesheet" href="canon/tokens.css"><link rel="stylesheet" href="canon/site-system.css"><link rel="stylesheet" href="common.css"><link rel="stylesheet" href="option-{key}.css"></head>
<body class="option-{key}"><main class="stage" aria-label="{name} story layout">
<picture class="scene"><source media="(max-width:899px)" srcset="assets/scene-mobile.png"><img src="assets/scene-desktop.png" alt="Companion Core on the desk in the Rademaker family’s home"></picture>
<header class="scene-header"><a class="home-label" href="index.html">{icon('back')}<span>Walk-up Duplex</span></a><div class="scene-tools"><button class="ci-btn ci-btn--ghost icon-button" data-theme title="Switch light or dark theme" aria-label="Switch light or dark theme">{icon('sun')}</button><button class="ci-btn ci-btn--ghost icon-button" data-fullscreen title="Fullscreen" aria-label="Enter fullscreen">{icon('full')}</button></div></header>
<article class="beat" aria-labelledby="beat-heading"><header class="beat-header"><div class="identity"><p class="eyebrow">Fernanda</p></div><div class="beat-actions"><a class="ci-btn ci-btn--primary app-link" href="https://hub.ci.computer/store/hermes" target="_blank" rel="noopener noreferrer">Hermes{icon('arrow')}</a><button class="ci-btn ci-btn--ghost icon-button more-toggle" data-more aria-expanded="false" aria-controls="story-context" aria-label="Show story context" title="More">{icon('more')}</button></div></header>
<div class="beat-copy"><h1 class="beat-title" id="beat-heading">{e(b['popup']['title'])}</h1><div class="narrative"><p class="body-copy">{e(b['popup']['body'])}</p><p class="story-note">{e(b['popup']['note'])}</p></div></div>
<section class="more-content" id="story-context" hidden><p><strong>Before</strong> {e(more['before'])}</p><p><strong>Now</strong> {e(more['after'])}</p><details><summary>Hub app $0 · Privacy &amp; costs</summary><p class="privacy-copy">Check the privacy label in the Hub listing for the data the app collects. Hardware, electricity and any connected services have their own costs.</p></details></section>
<footer class="beat-meta">Fictional family. Real software.</footer></article>
<nav class="transport" aria-label="Story navigation"><a class="ci-btn ci-btn--ghost icon-button" href="{base}&amp;beat=ftue-hello" target="_blank" rel="noopener noreferrer" aria-label="Play the interactive tour" title="Play the interactive tour">{icon('play')}</a><div class="timeline"><div class="timeline-label"><span>First run</span><span>06 / 27</span></div><div class="progress-track" role="progressbar" aria-label="Tour progress" aria-valuenow="6" aria-valuemin="1" aria-valuemax="27"><span></span></div></div><a class="ci-btn ci-btn--ghost icon-button" href="{base}&amp;beat=ftue-pick" target="_blank" rel="noopener noreferrer" aria-label="Previous tour stop">{icon('previous')}</a><a class="ci-btn ci-btn--ghost icon-button" href="{base}&amp;beat=living-session" target="_blank" rel="noopener noreferrer" aria-label="Next tour stop">{icon('next')}</a></nav>
</main><script src="preview.js"></script></body></html>'''
 (out/f'option-{key}.html').write_text(text)
print('Built three options with identical current copy, native CI button styles and shared markup.')
