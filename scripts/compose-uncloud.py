#!/usr/bin/env python3
"""Compose one series of local 3D plates, original scores and illustrated workflows."""
import argparse
import io
import json
import math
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
INK, WHITE, FADE = '071c26', 'fffefa', 'c1d4dc'
FF = ['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-y', '-filter_threads', '1']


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
    for y, a in [(0, .94), (.125, .68), (.24, 0), (.46, 0), (.59, .5),
                 (.68, .89), (.84, .99), (1, 1)]:
        grad.add_color_stop_rgba(y, *rgb('04151f'), a)
    c.set_source(grad)
    c.paint()
    return surface


class Graphics:
    def __init__(self, row, plate=None):
        self.story = row
        self.home, self.accent = HOMES[row['house']]
        self.ci = logo('assets/brand/ci-logo-mark.svg')
        media = json.loads((ROOT/'content/story/app-media.json').read_text())['apps']
        icon = media.get(row['app'], {}).get('logo')
        self.app = logo(icon['file']) if icon else None
        self.stills = []
        if plate and row['app'] in ('immich', 'jellyfin', 'photoprism'):
            keys = (['nursery-album','outro-street','nursery-lullaby'] if row['app']=='immich'
                    else ['outro-street','garden-camera','living-couch'])
            if row['app']=='photoprism':
                keys = ['garden-planter','outro-street','table-clearing']
            self.stills = [logo(plate/(k+'.jpg')) for k in keys]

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

    def heading(self, t):
        r = self.story
        if 2.5 <= t < 9:
            self.box(82, 154, 116, 116, 30, WHITE)
            if self.app:
                self.mark(self.app, 98, 170, 84)
            else:
                self.label(r['name'][0], 140, 239, 79, INK, center=True)
            self.label(r['name'], 224, 207, 67, WHITE, 718, 'Black')
            self.label('Alternative to ' + r['alternative'], 226, 268, 44, self.accent, 706)
        else:
            self.mark(self.ci, 49, 116, 153)
            self.label('UNCLOUD STORIES' if t < 9 else 'Companion Intelligence',
                       193, 214, 48, WHITE, 740, 'Black')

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
        if r['app'] == 'frigate':
            self.box(117, 1159, 767, 202, 22, '16545f')
            self.circle(804, 1210, 32, 'ffc690')
            for j in range(12):
                dx = 170 + (66*j + 22*t) % 633
                yy = 1231 + j*10
                self.line([(dx, yy),(dx+49, yy)], 4, mint, .48)
            for offset, lift in ((0, 0), (155, -29)):
                x = 193+offset+343*p
                y = 1326+lift+3*math.sin(t*5)
                c.save()
                c.translate(x, y)
                c.move_to(-33,-39)
                c.curve_to(9,-5, 34,-57, 65,-16)
                c.curve_to(48,6, -14,10,-33,-39)
                self.ink(WHITE)
                c.fill()
                c.move_to(55,-17)
                c.curve_to(77,-33, 38,-60, 56,-75)
                self.ink(WHITE)
                c.set_line_width(15)
                c.stroke()
                self.circle(61,-76,12,WHITE)
                self.circle(66,-79,2.8,INK)
                self.line([(72,-74),(82,-72)],6,'ffb75e')
                if phase:
                    c.rectangle(-42,-99,136,111)
                    c.set_line_width(3)
                    self.ink('b6ff9a')
                    c.stroke()
                c.restore()
            self.label(steps[phase], 143, 1206, 38, WHITE, 376)
        elif kind == 'search':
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

    def paint(self, data, i):
        surface = cairo.ImageSurface.create_for_data(data, cairo.FORMAT_RGB24, WIDTH, HEIGHT)
        self.c = c = cairo.Context(surface)
        t, r, mint = i/FPS, self.story, self.accent
        c.set_source_surface(scrim(), 0, 0)
        c.paint()
        self.heading(t)
        if t < 2.5:
            c.translate(0, 38*(1-ease(t/.43)))
            self.label(f"{self.home}    /    {r['number']:02}", 83, 1180, 45, WHITE, 808)
            self.box(84, 1220, 100+140*ease(t/.7), 8, 4, mint)
            self.phrase(r['hook'], 1476, 104)
        elif t < 6.5:
            c.translate(0, 60*(1-ease((t-2.5)/.32)))
            self.steps(t)
            self.label('Companion Hub', 85, 1486, 44, mint)
        elif t < 9:
            c.translate(0, 34*(1-ease((t-6.5)/.35)))
            self.label(r['subject'].upper(), 84, 1215, 42, WHITE)
            self.phrase(r['payoff'], 1474, 92)
        else:
            c.translate(0, 44*(1-ease((t-9)/.45)))
            core = r['number'] % 2 == 1
            self.label('Companion Core', 80, 1241, 96, WHITE, 856, 'Black')
            self.label('Your own server at home.', 84, 1329, 57, FADE)
            self.box(80, 1386, 850, 123, 61, mint)
            self.label('Shop Core' if core else 'Download Hub', 131, 1465, 49, INK, 359, 'Black')
            self.label('ci.computer', 540, 1465, 49, INK, 280, 'Black')
            self.line([(824,1463),(857,1430),(858,1454),(858,1430),(833,1430)], 7, INK)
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
    with tempfile.TemporaryDirectory(dir=root) as tmp:
        tmp = Path(tmp)
        listing = tmp/'shots.txt'
        listing.write_text(''.join("file '" + str(plate/(shot+'.mp4')).replace("'", "'\\''") + "'\n"
                                   for shot in [*r['shots'], 'core']))
        target = tmp/'film.mp4'
        decode = FF + ['-threads', '2', '-f', 'concat', '-safe', '0', '-i', str(listing),
                       '-vf', 'scale=in_color_matrix=bt709:in_range=tv,format=bgra',
                       '-fps_mode', 'passthrough', '-c:v', 'rawvideo', '-threads', '1',
                       '-f', 'rawvideo', 'pipe:1']
        encode = FF + ['-f', 'rawvideo', '-pixel_format', 'bgra', '-s', '1080x1920',
                       '-r', '30', '-i', 'pipe:0', '-i', str(root/'scores'/(name+'.wav')),
                       '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
                       '-c:v', 'libx264', '-threads', '4', '-preset', 'veryfast', '-crf', '17',
                       '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709',
                       '-c:a', 'aac', '-ar', '48000', '-b:a', '192k', '-movflags', '+faststart',
                       '-metadata', 'title=Uncloud Stories | ' + r['hook'],
                       '-metadata', 'artist=Companion Intelligence', str(target)]
        frame = bytearray(WIDTH*HEIGHT*4)
        with sp.Popen(decode, stdout=sp.PIPE) as source, sp.Popen(encode, stdin=sp.PIPE) as dest:
            try:
                for i in range(FPS*12):
                    if source.stdout.readinto(frame) != len(frame):
                        raise RuntimeError(f'{name} short plate at frame {i}')
                    gfx.paint(frame, i)
                    dest.stdin.write(frame)
                if source.stdout.read(1):
                    raise RuntimeError(f'{name} plate too long')
            finally:
                source.stdout.close()
                dest.stdin.close()
        if source.returncode or dest.returncode:
            raise RuntimeError('Encode failed ' + name)
        sp.run(FF + ['-ss', '1', '-threads', '1', '-i', str(target), '-frames:v', '1',
                     '-vf', 'scale=432:768', '-q:v', '2', str(root/'posters'/(name+'.jpg'))], check=True)
        target.replace(root/'films'/(name+'.mp4'))
    print(name, flush=True)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('output', type=Path)
    p.add_argument('--house', help='Comma-separated house IDs')
    p.add_argument('--apps', help='Comma-separated app IDs')
    p.add_argument('--jobs', type=int, default=4)
    p.add_argument('--check', action='store_true', help='Exercise text and motion layouts only')
    opts = p.parse_args()
    root = opts.output.resolve()
    rows = json.loads((FILM/'uncloud-series.json').read_text())
    cameras = json.loads((FILM/'uncloud-shots.json').read_text())
    apps = {a['id']: a for a in json.loads((ROOT/'content/story/catalog-apps.json').read_text())['apps']}
    if len(rows) != 50 or len({r['app'] for r in rows}) != len(rows):
        raise SystemExit('Expected 50 distinct apps')
    for field in ['hook','payoff','subject','shots']:
        if len({str(r[field]) for r in rows}) != len(rows):
            raise SystemExit('Duplicate '+field)
    if {(r['house'], r['number']) for r in rows} != {(h, i) for h in HOMES for i in range(1, 11)}:
        raise SystemExit('Missing or duplicate home or episode')
    for r in rows:
        app = apps[r['app']]
        if app['name'] != r['name'] or r['alternative'] not in app['replaces']:
            raise SystemExit('Check catalog for ' + r['app'])
        if len(set(r['shots'])) != 2 or not set(r['shots']) <= set(cameras[r['house']]):
            raise SystemExit('Invalid camera pair ' + r['app'])
    selected = [r for r in rows if (not opts.house or r['house'] in opts.house.split(','))
                and (not opts.apps or r['app'] in opts.apps.split(','))]
    if not selected:
        raise SystemExit('No matching episodes')
    if opts.check:
        pixels = bytearray(WIDTH*HEIGHT*4)
        for r in selected:
            gfx = Graphics(r)
            for i in [0, 82, 127, 169, 201, 288]:
                gfx.paint(pixels, i)
        print('Verified', len(selected), 'layouts and catalog pairings')
        return
    for folder in ['films','posters']:
        (root/folder).mkdir(parents=True,exist_ok=True)
    with ProcessPoolExecutor(opts.jobs) as pool:
        list(pool.map(produce, [(root,r) for r in selected]))


if __name__ == '__main__':
    main()
