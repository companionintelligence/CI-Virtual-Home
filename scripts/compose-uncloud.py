#!/usr/bin/env python3
"""Compose one series of local 3D plates, original scores and illustrated workflows."""
import argparse
import io
import json
import math
import shutil
import textwrap
from importlib import import_module
import subprocess as sp
import tempfile
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path

import cairo

ROOT = Path(__file__).resolve().parents[1]
FILM = ROOT / 'scripts/film'
WIDTH, HEIGHT, FPS = 1080, 1920, 30
HOMES = {
    'lakecabin': ('Lake Cabin', '89f6d5'),
    'aurora': ('Aurora', 'a1e6ff'),
    'mesamariposa': ('Villa Mesa Mariposa', 'ffcb90'),
    'studio-loft': ('Warehouse Loft', 'ffbba6'),
    'seraphine': ('Seraphine', 'dbcbff'),
}
MOTIFS = {'aurora':'aurora','lakecabin':'lake','mesamariposa':'villa',
          'studio-loft':'studio','seraphine':'seraphine'}
INK, WHITE, FADE = '071c26', 'fffefa', 'c1d4dc'
FF = ['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-y', '-filter_threads', '1']


# A shot may also appear as a thumbnail inside an animated demo.
DEMO_STILLS = {
    'immich': ('nursery-album', 'outro-street', 'nursery-lullaby'),
    'jellyfin': ('outro-street', 'garden-camera', 'living-couch'),
    'photoprism': ('garden-planter', 'outro-street', 'table-clearing'),
}


def depends_on(row, shots):
    product = 'core' if row['cta'] == 'Shop Core' else 'hub'
    return any(f"{row['house']}/{key}" in shots
               for key in (*row['shots'], *DEMO_STILLS.get(row['app'], ()), product))


def ease(t):
    x = max(0, min(1, t))
    return x*x*(3-2*x)


@lru_cache(None)
def rgb(color):
    return tuple(i/255 for i in bytes.fromhex(color))


@lru_cache(None)
def logo(file):
    png = sp.check_output(FF + ['-i', str(ROOT/file), '-frames:v', '1',
                                '-c:v', 'png', '-f', 'image2pipe', '-'])
    return cairo.ImageSurface.create_from_png(io.BytesIO(png))


@lru_cache(None)
def scrim():
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, WIDTH, HEIGHT)
    c = cairo.Context(surface)
    grad = cairo.LinearGradient(0, 0, 0, HEIGHT)
    for y, a in [(0, .94), (.145, .76), (.215, 0), (.49, 0), (.61, .62),
                 (.68, .89), (.84, .99), (1, 1)]:
        grad.add_color_stop_rgba(y, *rgb('04151f'), a)
    c.set_source(grad)
    c.paint()
    return surface


def wrap(text, width):
    return textwrap.wrap(text, width, break_long_words=False, break_on_hyphens=False)


@lru_cache(None)
def disclosures():
    return {d['id']: d['text'] for d in json.loads((ROOT/'content/story/claims.json').read_text())['disclosures']}


@lru_cache(None)
def record_peaks():
    code = """import {recording} from './assets/story/demo-vinyl.ts';
const pcm=recording();
console.log(JSON.stringify(Array.from({length:96},(_,i)=>
    Math.max(...pcm.slice(i*1500,(i+1)*1500).map(Math.abs)))));"""
    return json.loads(sp.check_output(['node','--experimental-strip-types','-e',code], cwd=ROOT))


def captions(path):
    cues = []
    for block in path.read_text().strip().split('\n\n'):
        if '-->' in block:
            times, text = block.split('\n',1)
            start, end = [float(part.split(':')[-1]) for part in times.split(' --> ')]
            lines = wrap(' '.join(text.split()), 39)
            deadline = 12 if start >= 9 and text == 'UnCloud your life.' else 9
            if len(lines)>2 or not 0<=start<end<=deadline:
                raise ValueError('Caption outside safe area or story: '+block)
            cues.append((start, end, lines))
    if not cues:
        raise ValueError('Empty narration: '+str(path))
    return cues


class Graphics:
    def __init__(self, row, plate=None):
        self.story = row
        self.insert = (import_module('film.' + MOTIFS[row['house']] + '_inserts').draw
                       if row['number'] != 1 else None)
        self.cues = []
        self.home, self.accent = HOMES[row['house']]
        self.ci = logo('assets/brand/ci-logo-mark.svg')
        media = json.loads((ROOT/'content/story/app-media.json').read_text())['apps']
        icon = media.get(row['app'], {}).get('logo')
        self.app = logo(icon['file']) if icon else None
        self.stills = [logo(plate/(k+'.jpg')) for k in DEMO_STILLS.get(row['app'], ())] if plate else []

    def ink(self, fill, alpha=1):
        self.c.set_source_rgba(*rgb(fill), alpha)

    def box(self, x, y, w, h, r, color, alpha=1):
        c = self.c
        c.new_sub_path()
        for i, (px, py) in enumerate(((x+w-r, y+r), (x+w-r, y+h-r),
                                        (x+r, y+h-r), (x+r, y+r))):
            c.arc(px, py, r, (i-1)*math.pi/2, i*math.pi/2)
        c.close_path()
        self.ink(color, alpha)
        c.fill()

    def circle(self, x, y, r, color, alpha=1):
        self.c.arc(x, y, r, 0, 2*math.pi)
        self.ink(color, alpha)
        self.c.fill()

    def line(self, pts, width, color, alpha=1):
        self.c.set_line_width(width)
        self.c.set_line_cap(cairo.LINE_CAP_ROUND)
        self.c.set_line_join(cairo.LINE_JOIN_ROUND)
        self.c.move_to(*pts[0])
        for xy in pts[1:]:
            self.c.line_to(*xy)
        self.ink(color, alpha)
        self.c.stroke()

    def font(self, size, face='Heavy'):
        self.c.select_font_face('Lato ' + face)
        self.c.set_font_size(size)

    def label(self, value, x, y, size, color=WHITE, limit=860, face='Heavy', center=False):
        self.font(size, face)
        width = self.c.text_extents(value).x_advance
        if width > limit:
            size *= limit/width
            self.font(size, face)
            width = self.c.text_extents(value).x_advance
        if size < 29 or x + width*(.5 if center else 1) > 982:
            raise ValueError(f'{value}: {size:.2f}px at {x}, width {width}')
        self.ink(color)
        self.c.move_to(x-width/2 if center else x, y)
        self.c.show_text(value)

    def phrase(self, value, y, size):
        words = value.split()
        self.font(size)
        choices = [(' '.join(words[:i]), ' '.join(words[i:])) for i in range(1, len(words))]
        def width(line):
            return self.c.text_extents(line).x_advance
        first, last = min(choices, key=lambda p: max(map(width, p)))
        size = min(size, size*844/max(width(first), width(last)))
        for line, dy, tint in [(first, -1.1*size, WHITE), (last, 0, self.accent)]:
            self.label(line, 82, y+dy, size, tint, 850, 'Black')

    def mark(self, surface, x, y, size):
        c = self.c
        c.save()
        c.translate(x, y)
        c.scale(size/surface.get_width(), size/surface.get_height())
        c.set_source_surface(surface, 0, 0)
        c.paint()
        c.restore()

    def steps(self, t):
        r, c, mint = self.story, self.c, self.accent
        steps, kind = r['steps'], r['kind']
        phase = int(t >= 3.5) + int(t >= 5)
        p = ease((t-2.5)/4)
        self.box(74, 1010, 860, 390, 44, WHITE, .38)
        self.box(76, 1012, 856, 386, 42, INK, .98)
        self.label(r['subject'], 118, 1096, 52, WHITE, 576)
        self.label('DEMO', 765, 1091, 34, mint, 124, 'Black')
        self.line([(120, 1129), (885, 1129)], 3, WHITE, .2)
        self.line([(120, 1129), (120+765*p, 1129)], 4, mint)
        if kind == 'search':
            self.box(118, 1160, 766, 86, 27, WHITE, .13)
            query = steps[0][:int(len(steps[0])*ease((t-2.5)/.86))]
            c.arc(166, 1196, 16, 0, math.tau)
            self.ink(mint)
            c.set_line_width(5)
            c.stroke()
            self.line([(178, 1209), (194, 1225)], 6, mint)
            self.label(query + ('|' if phase == 0 else ''), 218, 1219, 48)
            if phase:
                self.label(steps[1], 120, 1336, 44, WHITE, 388)
            if phase == 2:
                self.label(steps[2], 530, 1336, 48, mint, 356)
        elif kind in ('music', 'edit'):
            for j in range(66):
                x = 127+j*11.45
                a = (.28+.65*math.sin(j*4)**2)*(.75+.23*math.cos(j*2+t*6))
                h = 58*a
                tint = mint if j < p*66 else FADE
                self.line([(x, 1221-h), (x, 1221+h)], 7, tint,
                          .13 if (j < 15 and kind == 'edit' and phase) else 1)
            self.line([(126+750*p, 1158), (126+750*p, 1284)], 5, WHITE)
            self.label(steps[phase], 120, 1348, 49, mint, 670)
            self.line([(835, 1311), (835, 1347)], 11, WHITE)
            self.line([(859, 1311), (859, 1347)], 11, WHITE)
        elif kind in ('message', 'money', 'tasks', 'toggle'):
            for i, s in enumerate(steps):
                y = 1189 + 77*i
                active = ease((t-[2.5, 3.5, 5][i])/.34)
                if kind == 'message':
                    if active:
                        pos = 119 if i != 1 else 303
                        self.box(pos, y-40, 575, 65, 29, mint if i == 1 else WHITE,
                                 .88 if i == 1 else .14)
                        self.label(s, pos+28, y+6, 42, INK if i == 1 else WHITE, 525)
                elif kind == 'money':
                    if active:
                        word, amount = s.split('   ') if '   ' in s else ('Per person', s.split()[0])
                        self.label(word, 119, y+7, 46, FADE)
                        self.label(amount, 663, y+7, 50, mint if i == 2 else WHITE, 216)
                else:
                    self.label(s, 120, y+7, 46, WHITE if active else FADE, 614)
                    if kind == 'toggle':
                        self.box(781, y-40, 98, 55, 27, mint, .23+.77*active)
                        self.circle(809+42*active, y-13, 20, INK if active else WHITE)
                    else:
                        self.circle(845, y-12, 27, mint, .21+.79*active)
                        if active:
                            self.line([(832, y-12), (841, y-3), (858, y-22)], 6, INK)
        else:
            for i, s in enumerate(steps):
                active = ease((t-[2.5, 3.5, 5][i])/.38)
                x = 232 + i*268
                tint = mint if active else FADE
                self.box(x-118, 1160, 236, 198, 23, tint, .06+.12*active)
                y = 1227 - 6*active
                if kind == 'schedule':
                    self.box(x-51, y-38, 102, 85, 13, tint)
                    for dx in [-25, 25]:
                        self.line([(x+dx, y-47), (x+dx, y-26)], 8, WHITE)
                    self.line([(x-50, y-13), (x+50, y-13)], 6, INK)
                    if active:
                        self.line([(x-20, y+14), (x-6, y+28), (x+23, y+1)], 9, INK)
                elif kind == 'chart':
                    values = {'solidtime':[4,2,6], 'mealie':[4,6,8],
                              'baserow':[20,17,3], 'tandoor':[2,4,6]}[r['app']]
                    h = 4+active*(94*values[i]/max(values))
                    self.box(x-36, y+45-h, 72, h, min(9,h/2), mint)
                elif kind == 'design':
                    if r['app'] == 'comfyui':
                        self.box(x-46, y-49, 92, 105, 4, ['fff2cd','dc995c','a9deda'][i])
                        self.circle(x, y, 32, 'cb311c')
                    elif r['app'] == 'tldraw':
                        for j in range(6 if i < 2 else 3):
                            self.box(x-67+j%3*47, y-43+j//3*49+(j%3-1)*(11 if i==1 else 0),
                                     39, 38 if i < 2 else 91, 5, tint)
                    elif r['app'] == 'penpot':
                        self.box(x-36, y-52, 72, 112, 11, tint)
                        for j in range(i+1):
                            self.box(x-24, y-34+j*23, 48, 16, 7, INK)
                    else:
                        self.circle(x, y, 24+i*9, tint)
                        self.line([(x-58, y+42), (x-7, y-38), (x+55, y+37)], 6, WHITE)
                elif self.stills:
                    c.save()
                    c.rectangle(x-79,y-51,158,107)
                    c.clip()
                    self.mark(self.stills[i],x-79,y-130,158)
                    self.box(x-79,y-51,158,107,0,INK,.5*(1-active))
                    c.restore()
                elif kind == 'photo':
                    self.box(x-78, y-48, 156, 105, 11, ['8cbfda','ffbe99','f6ad77'][i])
                    self.circle(x+34, y-22, 15, WHITE)
                    self.line([(x-64,y+25),(x-24,y-10),(x+10,y+20),(x+34,y+4),(x+63,y+26)],17,INK)
                else:
                    self.box(x-43, y-48, 86, 106, 9, tint)
                    for j in range(3):
                        self.line([(x-26, y-19+20*j), (x+22-8*j, y-19+20*j)], 6, INK)
                self.label(s, x, 1333, 40, tint, 211, center=True)

    def header(self, t):
        r, mint = self.story, self.accent
        self.label('Fictional family. Real software.', 76, 137, 37, WHITE, 820, 'Bold')
        if t < 2.4 or t >= 9:
            self.mark(self.ci, 51, 162, 130)
            self.label('UnCloud your life.',
                       176, 244, 49, WHITE, 760, 'Black')
        else:
            self.box(77, 181, 92, 92, 21, WHITE)
            if self.app:
                self.mark(self.app, 90, 194, 66)
            else:
                self.label(r['name'][0], 123, 250, 62, INK, center=True)
            self.label(r['name'], 197, 221, 56, WHITE, 748, 'Black')
            self.label('Alternative to ' + r['alternative'], 198, 277, 40, mint, 730)

    def captions(self, t):
        for begin, end, lines in self.cues:
            if begin <= t < end:
                for j, line in enumerate(lines):
                    y = (353 if lines[0].startswith('[') else 1556) - 58*(len(lines)-1-j)
                    self.font(42, 'Bold')
                    w = min(854, self.c.text_extents(line).x_advance)
                    self.box(512-w/2-16, y-44, w+32, 55, 8, '031319', .94)
                    self.label(line, 512, y, 42, WHITE, 854, 'Bold', center=True)

    def featured(self, t):
        r, mint = self.story, self.accent
        app = r['app']
        if app == 'frigate':
            self.box(77, 1076, 420, 70, 18, INK, .8)
            self.circle(116, 1111, 11, 'ff916c' if t < 7 else mint)
            self.label(('DECK   07:14:0' + str(int(t))) if t < 7 else 'SAVED   /   REPLAY', 147, 1126, 39, WHITE, 319)
        if app == 'home-assistant' and .68 <= t < 2.35:
            # Make the trigger legible on the dark TV even in the silent edit.
            # The switch lands on the same tap as the rail motor in the scene.
            alpha = ease((t-.68)/.24) * ease((2.35-t)/.28)
            switched = ease((t-1.46)/.16)
            self.c.push_group()
            self.box(361,704,358,89,45,'15343d')
            self.box(368,711,344,75,38,mint,switched)
            self.label('Movie night',397,763,41,INK if switched>.45 else WHITE,217,'Black')
            self.circle(650,748,32,INK)
            self.circle(650,748,14+switched*6,mint)
            if 1.5 <= t < 1.95:
                wave = ease((t-1.50)/.45)
                self.c.arc(650,748,27+wave*69,0,2*math.pi)
                self.c.set_line_width(6)
                self.ink(WHITE,1-wave)
                self.c.stroke()
            self.c.pop_group_to_source()
            self.c.paint_with_alpha(alpha)
        if t < 2.4:
            return
        if app == 'home-assistant' and t < 6.65:
            self.label('MOVIE NIGHT     /     DEMO', 79, 1210, 39, mint)
            for i, title in enumerate(('Curtains', 'Lights', 'Screen')):
                x = 80 + 296*i
                on = ease((t - [2.45,4.16,5.68][i])/.29)
                self.box(x,1256,270,92,27,INK,.9)
                self.circle(x+34,1302,15,mint,.2+.8*on)
                self.label(title,x+63,1318,43,WHITE,190)
        elif app == 'audiomass' and t < 6.65:
            self.box(76, 1066, 860, 312, 32, INK, .95)
            self.label('Audio edit   /   Demo', 118, 1139, 43, WHITE)
            trim = ease((t-3.4)/1.3)
            self.box(119,1171,129,119,9,'ff8772',.19*(1-trim))
            for j, peak in enumerate(record_peaks()):
                x = 123+8*j
                h = max(3, 63*math.sqrt(peak))
                self.line([(x,1230-h),(x,1230+h)],5,mint if j>=16 else 'ffae8b',
                          1-.88*trim if j<16 else 1)
            x = 119+129*trim
            self.line([(x,1165),(x,1295)],5,WHITE)
            self.label('Select count-in' if t<4.5 else 'Play from first chord',118,1340,38,mint)
        elif app == 'comfyui' and t < 6.65:
            self.label('PREPARED EXAMPLES',79,1158,37,mint)
            for j,paper in enumerate(r['steps']):
                x=80+290*j
                active = j == int(t>=3.6) + int(t>=5.2)
                self.box(x,1202,263,141,18,['fff2cd','dc995c','a9deda'][j],1 if active else .52)
                self.circle(x+44,1272,24,'d6321c')
                self.label(paper,x+83,1288,44,INK,152)
                if active:
                    self.box(x,1363,263,8,4,mint)
        elif app == 'paperless' and t < 6.65:
            self.box(76, 1020, 858, 360, 33, 'fff7e9', .98)
            self.label('Sample receipts',118,1090,46,INK)
            self.label('“'+'tuning'[:int(6*ease((t-2.4)/.8))]+'”',550,1090,46,'734488',321)
            for j,date in enumerate(('18 Oct 2026','12 Sep 2025')):
                if t < 3.4+.3*j:
                    continue
                y=1200+j*104
                if not j:
                    self.box(100,y-64,809*ease((t-4.3)/.45),86,0,'ffde89')
                self.label('Piano tuning',118,y,43,INK,365)
                self.label(date,547,y,52,INK,344)
        elif app=='frigate' and t < 6.65:
            self.label('CAMERA DEMO',80,1235,39,mint)
            self.label('Motion by the reeds' if t<4.8 else 'Two birds in frame',78,1338,78,WHITE,864,'Black')

    def product(self, t):
        r,mint = self.story,self.accent
        core,stick = r['cta']=='Shop Core',r['cta']=='Explore Server on a Stick'
        if stick:
            cutout=logo(FILM/'product/usb-open-stick.webp')
            self.c.save()
            self.c.translate(170+45*ease((t-9)/.7),942)
            self.c.rotate(-.13)
            self.c.scale(606/cutout.get_width(),606/cutout.get_width())
            self.c.set_source_surface(cutout,0,0)
            self.c.paint()
            self.c.restore()
        title, sub = ('Companion Core','Run it on your own server.') if core else (
            ('Server on a Stick','USB installer for a spare PC.') if stick else
            ('Companion Hub','Start on your own computer.'))
        self.label(title,77,1218,97,WHITE,864,'Black')
        self.label(sub,80,1300,53,FADE,860)
        self.box(77,1360,865,127,62,mint)
        self.label(r['cta'],119,1439,47,INK,485,'Black')
        self.label('ci.computer',622,1439,43,INK,237,'Black')
        self.line([(865,1434),(895,1404),(895,1427),(895,1404),(872,1404)],6,INK)
        self.label('Hub app $0 · Hardware and services may cost extra.', 79, 1556, 38, WHITE, 866, 'Bold')
        if r['tracking']:
            self.label('Hub lists usage tracking for ' + r['name'] + '.', 79, 314, 39, WHITE, 866, 'Bold')

    def credits(self):
        self.ink(INK)
        self.c.paint()
        self.mark(self.ci,46,121,148)
        self.label('Companion Intelligence',187,217,50,WHITE,738,'Black')
        self.label('Fictional family.',77,401,84,WHITE,850,'Black')
        self.label('Real software.',77,493,84,self.accent,850,'Black')
        y=591
        for key in ('scripted-scenes','stylised-art','synthetic-voice'):
            if key=='synthetic-voice' and self.story.get('edition')=='music-effects':
                continue
            if key=='stylised-art' and self.story['cta']!='Shop Core':
                continue
            self.box(80,y,76,5,2,self.accent)
            for line in wrap(disclosures()[key], 37):
                y+=60
                self.label(line,80,y,47,WHITE,865,'Bold')
            y+=67
        self.label('ci.computer',78,1610,53,self.accent)

    def paint(self, data, i):
        surface = cairo.ImageSurface.create_for_data(data, cairo.FORMAT_RGB24, WIDTH, HEIGHT)
        self.c = c = cairo.Context(surface)
        t, r, mint = i/FPS, self.story, self.accent
        if t >= 12:
            self.credits()
        else:
            c.set_source_surface(scrim(), 0, 0)
            c.paint()
            if self.insert and t < 9:
                c.save()
                self.insert(self,t)
                c.restore()
            self.header(t)
            c.save()
            if r['number']==1 and t<9:
                self.featured(t)
            if t < 2.4:
                c.translate(0, 33*(1-ease(t/.43)))
                self.label(f"{self.home}    /    {r['number']:02}", 80, 1210, 40, mint, 836)
                self.phrase(r['hook'], 1417, 90)
            elif t < 6.65:
                if r['number'] != 1:
                    c.translate(0, 43*(1-ease((t-2.4)/.32)))
                    self.steps(t)
            elif t < 9:
                c.translate(0, 27*(1-ease((t-6.65)/.32)))
                self.label(r['subject'].upper(),80,1200,40,mint)
                self.phrase(r['payoff'],1416,87)
            else:
                c.translate(0, 26*(1-ease((t-9)/.42)))
                self.product(t)
            c.restore()
            if t<9 and r.get('edition') != 'clean':
                self.captions(t)
        surface.flush()
        del self.c
        surface.finish()


def stem(row):
    return "{house}-{number:02d}-{app}".format(**row)


def produce(job):
    root, r = job
    name = stem(r)
    plate = root/'stages'/r['house']
    gfx = Graphics(r, plate)
    dest_root = root/r.get('edition','')
    audio_root = dest_root if r.get('edition') in ('music-effects','auditions') else root
    vtt = audio_root/'captions'/(name+'.vtt')
    gfx.cues = captions(vtt)
    product = 'core' if r['cta']=='Shop Core' else 'hub'
    with tempfile.TemporaryDirectory(dir=root) as tmp:
        tmp = Path(tmp)
        listing = tmp/'shots.txt'
        listing.write_text(''.join("file '" + str(plate/(shot+'.mp4')).replace("'", "'\\''") + "'\n"
                                   for shot in [*r['shots'], product]))
        target = tmp/'film.mp4'
        decode = FF + ['-threads', '2', '-f', 'concat', '-safe', '0', '-i', str(listing),
                       '-vf', 'scale=in_color_matrix=bt709:in_range=tv,format=bgra',
                       '-fps_mode', 'passthrough', '-c:v', 'rawvideo', '-threads', '1',
                       '-f', 'rawvideo', 'pipe:1']
        encode = FF + ['-f', 'rawvideo', '-pixel_format', 'bgra', '-s', '1080x1920',
                       '-r', '30', '-i', 'pipe:0', '-i', str(audio_root/'mixes'/(name+'.wav')),
                       '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,tpad=stop_mode=clone:stop=179',
                       '-c:v', 'libx264', '-threads', '4', '-preset', 'veryfast', '-crf', '17',
                       '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709',
                       '-c:a', 'aac', '-ar', '48000', '-b:a', '192k', '-movflags', '+faststart',
                       '-metadata', 'title=UnCloud your life | ' + r['hook'],
                       '-metadata', 'artist=Companion Intelligence', str(target)]
        frame = bytearray(WIDTH*HEIGHT*4)
        with sp.Popen(decode, stdout=sp.PIPE) as source, sp.Popen(encode, stdin=sp.PIPE) as dest:
            try:
                for i in range(FPS*12):
                    if source.stdout.readinto(frame) != len(frame):
                        raise RuntimeError(f'{name} short plate at frame {i}')
                    gfx.paint(frame, i)
                    dest.stdin.write(frame)
                # The end card is drawn once. Clone after conversion, avoiding
                # another 1.5 GB of identical raw pixels per encode.
                gfx.paint(frame, FPS*12)
                dest.stdin.write(frame)
                if source.stdout.read(1):
                    raise RuntimeError(f'{name} plate too long')
            finally:
                source.stdout.close()
                dest.stdin.close()
        if source.returncode or dest.returncode:
            raise RuntimeError('Encode failed ' + name)
        sp.run(FF + ['-ss', '1', '-threads', '1', '-i', str(target), '-frames:v', '1',
                     '-vf', 'scale=432:768', '-q:v', '2', str(dest_root/'posters'/(name+'.jpg'))], check=True)
        if dest_root != audio_root:
            shutil.copyfile(vtt, dest_root/'captions'/vtt.name)
        target.replace(dest_root/'films'/(name+'.mp4'))
    print(name, flush=True)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('output', type=Path)
    p.add_argument('--house', help='Comma-separated house IDs')
    p.add_argument('--apps', help='Comma-separated app IDs')
    p.add_argument('--changed-shots', help='Comma-separated house/shot pairs, including demo stills')
    p.add_argument('--list-apps', action='store_true', help='Print matching app IDs without rendering')
    p.add_argument('--jobs', type=int, default=4)
    p.add_argument('--check', action='store_true', help='Exercise text and motion layouts only')
    edition = p.add_mutually_exclusive_group()
    edition.add_argument('--alternate',action='store_true',help='Opening copy test for each flagship, in variants/')
    edition.add_argument('--clean',action='store_true',help='Keep narration but supply captions only as sidecars, in clean/')
    edition.add_argument('--music-effects',action='store_true',help='Use music-effects/ audio and sound cues, without narration')
    edition.add_argument('--audition',action='store_true',help='Second pilot narrator in auditions/')
    opts = p.parse_args()
    root = opts.output.resolve()
    rows = json.loads((FILM/'uncloud-series.json').read_text())
    cameras = json.loads((FILM/'uncloud-shots.json').read_text())
    apps = {a['id']: a for a in json.loads((ROOT/'content/story/catalog-apps.json').read_text())['apps']}
    listings = {a['id']: a for a in json.loads((ROOT/'content/story/hub-listings.json').read_text())['apps']}
    if len(rows) != 50 or len({r['app'] for r in rows}) != len(rows):
        raise SystemExit('Expected 50 distinct apps')
    for field in ['hook','payoff','subject']:
        if len({str(r[field]) for r in rows}) != len(rows):
            raise SystemExit('Duplicate '+field)
    if {(r['house'], r['number']) for r in rows} != {(h, i) for h in HOMES for i in range(1, 11)}:
        raise SystemExit('Missing or duplicate home or episode')
    for r in rows:
        app = apps[r['app']]
        listing = listings[r['app']]
        if (listing['name'] != r['name'] or r['alternative'] not in listing['alternatives']
                or (listing['price'], listing['currency'], listing['model']) != (0, 'USD', 'free')
                or listing['tracking'] not in ([], ['usage_data'])):
            raise SystemExit('Update price, comparison or tracking copy for ' + r['app'])
        r['tracking'] = listing['tracking']
        if (app['name'] != r['name'] or r['alternative'] not in app['replaces']
                or not app['inLiveStore'] or app['storySafe'] not in ('yes','with-caveat')):
            raise SystemExit('Check catalog for ' + r['app'])
        offer = {'Shop Core':'core', 'Download Hub':'download',
                 'Explore Server on a Stick':'store/p/server-on-a-stick'}[r['cta']]
        if r['url']!='https://ci.computer/'+offer:
            raise SystemExit('CTA mismatch '+r['app'])
        if r['number']==1:
            if r['shots']!=['feature'] or not r['alternate']:
                raise SystemExit('Missing hero treatment '+r['app'])
        elif len(r['shots'])!=2 or len(set(r['shots'])) != 2 or not set(r['shots']) <= set(cameras[r['house']]):
            raise SystemExit('Invalid camera pair ' + r['app'])
    changed = set(opts.changed_shots.split(',')) if opts.changed_shots else set()
    valid = {f'{home}/{key}' for home, keys in cameras.items() for key in [*keys, 'core', 'hub', 'feature']}
    if changed - valid:
        p.error('Unknown shots: ' + ', '.join(sorted(changed - valid)))
    selected = [r for r in rows if (not opts.house or r['house'] in opts.house.split(','))
                and (not opts.apps or r['app'] in opts.apps.split(','))
                and (not changed or depends_on(r, changed))]
    folder = 'variants' if opts.alternate else 'clean' if opts.clean else 'music-effects' if opts.music_effects else ''
    if opts.alternate:
        selected=[dict(r,hook=r['alternate']) for r in selected if r['number']==1]
    if opts.audition:
        folder='auditions'
        selected=[r for r in selected if r['app'] in ('frigate','home-assistant')]
    selected=[dict(r,edition=folder) for r in selected]
    if not selected:
        raise SystemExit('No matching episodes')
    if opts.check:
        pixels = bytearray(WIDTH*HEIGHT*4)
        for r in selected:
            gfx = Graphics(r)
            vtt=(root/folder if opts.music_effects or opts.audition else root)/'captions'/(stem(r)+'.vtt')
            if vtt.exists():
                gfx.cues=captions(vtt)
            for i in [0, 37, 52, 79, 98, 127, 169, 201, 260, 288, 360]:
                gfx.paint(pixels, i)
        print('Verified', len(selected), 'layouts and catalog pairings')
        return
    if opts.list_apps:
        print(','.join(r['app'] for r in selected))
        return
    for subdir in ['films','posters','captions']:
        (root/folder/subdir).mkdir(parents=True,exist_ok=True)
    jobs = [(root,r) for r in selected]
    if opts.jobs==1:
        for job in jobs:
            produce(job)
    else:
        with ProcessPoolExecutor(opts.jobs) as pool:
            list(pool.map(produce, jobs))


if __name__ == '__main__':
    main()
