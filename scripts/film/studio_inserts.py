"""Warehouse Loft paper theatre. All poses are functions of episode seconds."""

import math
from contextlib import contextmanager
from functools import lru_cache
from random import Random

import cairo


INK = '101e37'
BLUE = '164ebe'
RED = 'f34324'
IVORY = 'fff2cf'
LINEN = 'b5dedc'
KRAFT = 'e9ac67'
GOLD = 'ffbc56'
TEAL = '086559'
WHITE = 'fffcf1'
SHADE = '130e1c'


def _ease(t, start, end):
    p = min(1, max(0, (t - start) / (end - start)))
    return p * p * (3 - 2 * p)


def _impact(t, when, duration=.38):
    """A short, damped recoil starting at contact."""
    u = (t - when) / duration
    return math.sin(2 * math.pi * u) * (1 - u) ** 2 if 0 < u < 1 else 0


@contextmanager
def _pose(g, x=0, y=0, angle=0, scale=1):
    c = g.c
    c.save()
    try:
        c.translate(x, y)
        c.rotate(angle)
        c.scale(scale, scale)
        yield
    finally:
        c.restore()


def _poly(g, color, *points, alpha=1):
    c = g.c
    c.move_to(*points[0])
    for p in points[1:]:
        c.line_to(*p)
    c.close_path()
    g.ink(color, alpha)
    c.fill()


def _wash(g, x, y, w, h, stops, horizontal=False):
    grad = cairo.LinearGradient(x, y, x + w if horizontal else x, y if horizontal else y + h)
    for u, color, opacity in stops:
        grad.add_color_stop_rgba(u, *(b / 255 for b in bytes.fromhex(color)), opacity)
    g.c.rectangle(x, y, w, h)
    g.c.set_source(grad)
    g.c.fill()


def _shadow(g, x, y, w, h, r=1, depth=1):
    for d, a in ((15, .045), (9, .08), (5, .13), (2, .27)):
        pad = d * depth
        g.box(x - .6 * pad + 5 * depth, y - .5 * pad + 9 * depth,
              w + 1.5 * pad, h + 1.6 * pad, r + pad, SHADE, a)


def _type(g, word, x, y, size, color=INK, align=.5, face='Lato Black'):
    c = g.c
    c.select_font_face(face)
    c.set_font_size(size)
    g.ink(color)
    c.move_to(x - align * c.text_extents(word).x_advance, y)
    c.show_text(word)
    c.new_path()


@lru_cache(maxsize=1)
def _tooth():
    """A small tile of ink skips and pulp fibres, locked to the sheet."""
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 108, 108)
    c = cairo.Context(s)
    rng = Random(819)
    for i in range(3400):
        x, y = rng.randrange(108), rng.randrange(108)
        v = i % 2
        c.set_source_rgba(v, v, v, rng.uniform(.035, .17))
        c.rectangle(x, y, rng.uniform(2, 5) if i < 90 else 1, 1)
        c.fill()
    pattern = cairo.SurfacePattern(s)
    pattern.set_extend(cairo.EXTEND_REPEAT)
    return pattern


def _finish(g, x, y, w, h):
    _wash(g, x, y, w, h, [(0, WHITE, .13), (.36, WHITE, 0), (.96, '60240c', .08),
                           (1, WHITE, .15)], horizontal=True)
    g.c.rectangle(x, y, w, h)
    g.c.set_source(_tooth())
    g.c.fill()
    g.line([(x, y), (x + w, y)], 1.6, WHITE, .74)


def _paper(g, x, y, w, h, color=IVORY, depth=1):
    if depth:
        _shadow(g, x, y, w, h, depth=depth)
    g.box(x, y + 2, w, h, 1, '9f704d')
    g.box(x, y, w, h, 1, color)


def _pin(g, x, y, size=1):
    with _pose(g, x, y, scale=size):
        g.circle(4, 8, 11, SHADE, .27)
        g.circle(1, 2, 11, '824828')
        g.circle(0, 0, 10, GOLD)
        g.circle(-3, -4, 4, WHITE, .88)


def _check(g, x, y, size, color=TEAL):
    if size <= 0:
        return
    g.circle(x, y + 3, size, SHADE, .24)
    g.circle(x, y, size, color)
    g.line([(x - .48 * size, y), (x - .12 * size, y + .36 * size),
            (x + .5 * size, y - .36 * size)], .19 * size, WHITE)


def _yard(g, variant=0, paper=IVORY, blue=False):
    """Three cut-paper views of the same riverside yard, within a 184 × 224 plate."""
    sun = BLUE if blue else RED
    water = '207891' if blue else BLUE
    g.circle((32, -22, 0)[variant], -42, (59, 65, 76)[variant], sun)
    if variant == 0:
        # Chimneys, sawtooth weaving sheds and their reflected windows.
        g.box(-83, -97, 12, 96, 0, INK)
        g.box(-64, -81, 8, 80, 0, INK)
        for i in range(3):
            x = -92 + i * 39
            _poly(g, INK, (x, -28), (x + 40, -57), (x + 40, 42), (x, 42))
            g.box(x + 11, -6, 18, 57, 9, paper)
        _poly(g, water, (25, 21), (61, -2), (92, 12), (92, 40), (25, 40))
    elif variant == 1:
        # A quay crane with a suspended block.
        g.line([(1, 40), (36, -89), (71, 40)], 12, INK)
        g.line([(-82, -18), (38, -88), (81, -88)], 11, INK)
        g.line([(-69, -24), (-69, 14)], 3, INK)
        g.box(-78, 11, 18, 16, 0, INK)
        g.box(13, -47, 56, 28, 0, water)
        g.box(19, -42, 16, 12, 0, paper)
    else:
        # Viaduct and narrow blue shadows beneath its arches.
        g.box(-92, -18, 184, 59, 0, INK)
        g.box(-92, -30, 184, 6, 0, INK)
        for i in range(3):
            x = -84 + i * 62
            g.box(x, -8, 44, 72, 22, water)
            g.box(x + 7, -3, 37, 69, 18, paper)
    g.box(-92, 39, 184, 73, 0, paper)
    for i in range(7):
        y = 40 + 10 * i
        g.box(-92, y, 184, 8 - .68 * i, 0, water)
        g.box(-92, y, 65 - i * 8 + 8 * (i % 2), 7 - .65 * i, 0, INK)
        g.box(-5 + i * 4 + 9 * (i % 2), y, 78 - i * 8, 8 - .68 * i, 0, sun)


def _print(g, variant=0, paper=IVORY, blue=False, depth=1, edition=None):
    """Centred portrait proof, 220 × 288, with press marks in the lower margin."""
    _paper(g, -110, -144, 220, 288, paper, depth)
    _yard(g, variant, paper, blue)
    for i, ink in enumerate((BLUE if blue else RED, '207891' if blue else BLUE, INK)):
        g.box(-92 + i * 18, 120, 15, 7, 0, ink)
    if edition:
        _type(g, edition, 92, 132, 22, INK, 1, 'Lato Bold Italic')
    else:
        g.line([(50, 126), (75, 118), (64, 128), (91, 121)], 2, INK, .73)
    _finish(g, -110, -144, 220, 288)


def _pencil(g, x, y, angle, scale=1):
    with _pose(g, x, y, angle, scale):
        g.line([(18, 10), (208, 12)], 23, SHADE, .16)
        _poly(g, 'ecc08a', (0, 0), (43, -14), (43, 14))
        _poly(g, 'c18852', (0, 0), (43, 4), (43, 14))
        _poly(g, INK, (0, 0), (14, -4.5), (14, 4.5))
        for offset, color in ((-14, 'ffe499'), (-5, 'f5ac27'), (5, 'c76717')):
            g.box(42, offset, 145, 9.5, 0, color)
        g.box(198, -14, 27, 28, 6, 'e47861')
        for dx in (0, 8, 16):
            g.box(184 + dx, -15, 8, 30, 2, '958464')
            g.box(184 + dx, -11, 8, 9, 1, IVORY)
        g.box(45, -14, 6, 28, 0, INK)


def _penpot(g, t):
    dock = _ease(t, 1.12, 2.15)
    phone = _ease(t, .98, 1.57)
    select = _ease(t, 3.88, 4.25)
    flight = _ease(t, 4.94, 5.85)
    land = _impact(t, 5.85, .68)
    x = 493 - 155 * dock
    y = 686 + 13 * _impact(t, 1.57)
    if phone:
        with _pose(g, x, y, -.09 * (1 - phone), .75 + .25 * phone):
            _shadow(g, -120, -214, 240, 428, 36)
            g.box(-121, -214, 242, 433, 39, '887665')
            g.box(-120, -214, 240, 428, 39, 'c0c2bd')
            g.box(-117, -212, 234, 424, 37, '091421')
            g.box(-106, -199, 212, 398, 29, 'f7e8d2')
            g.box(-34, -191, 68, 17, 9, INK)
            g.circle(20, -183, 4, '587788')
            g.box(-80, 95, 160, 55, 14, TEAL if flight == 1 else INK)
            _type(g, 'Added' if flight == 1 else ('Add' if select else 'Shop'),
                  0, 134, 33, WHITE)
            g.line([(-34, 184), (34, 184)], 6, INK)
            if flight:
                with _pose(g, 0, -40, scale=.72):
                    _print(g, depth=.45)
    # A folded wire shopping basket. The proof travels behind the front wires.
    arrive = _ease(t, 3.88, 4.83)
    bx, by = 678, 772 + 17 * land
    if arrive:
        with _pose(g, bx, by, scale=arrive):
            for color, width in ((INK, 17), (GOLD, 8)):
                g.line([(-128, -2), (-69, -125), (68, -125), (128, -2)], width, color)
            g.line([(-42, -125), (42, -125)], 22, INK)
            _poly(g, INK, (-150, -13), (150, -13), (115, 109), (-115, 109), alpha=.87)
    with _pose(g, x + (bx - x) * flight,
               690 - 44 * dock + (by - 34 - 646) * flight - 99 * math.sin(math.pi * flight)
               + 14 * _impact(t, .05),
               -.1 * (1 - dock) + .22 * math.sin(math.pi * flight) - .08 * flight,
               1.34 - .62 * dock + .08 * select + .03 * flight):
        _print(g)
    if arrive:
        with _pose(g, bx, by, scale=arrive):
            for color, width in ((INK, 14), (GOLD, 7)):
                for i in range(-4, 5):
                    g.line([(36 * i, -10), (28 * i, 107)], width, color)
                for h, w in ((-10, 154), (48, 130), (107, 114)):
                    g.line([(-w, h), (w, h)], width, color)
            g.line([(-149, -15), (149, -15)], 3, IVORY)
            _check(g, 101, -2, 40 * (_ease(t, 5.85, 6.14) + .18 * _impact(t, 7.52)))
    for when, cx, cy in ((3.88, x, y - 44), (4.94, x, y + 122), (7.52, bx + 101, by - 2)):
        u = _ease(t, when, when + .48)
        if 0 < u < 1:
            g.c.arc(cx, cy, 14 + 53 * u, 0, math.tau)
            g.c.set_line_width(7 - 4 * u)
            g.ink(RED, 1 - u)
            g.c.stroke()


def _inkscape(g, t):
    # Sample the same two cubics for graphite, the vector trace and its handles.
    nodes = [(-227, 57), (-156, 57), (-142, -68), (-43, -68),
             (56, -68), (48, 76), (210, 34)]
    path = []
    for start in (0, 3):
        for i in range(81):
            u = i / 80
            weights = ((1 - u)**3, 3 * u * (1 - u)**2, 3 * u*u * (1 - u), u**3)
            path.append(tuple(sum(p[k] * w for p, w in zip(nodes[start:start + 4], weights))
                              for k in (0, 1)))
    zoom = _ease(t, 2.84, 4.16)
    trace = _ease(t, 4.2, 5.95)
    pin = _ease(t, 5.94, 6.16)
    n = 6 + int(74 * _ease(t, 0, 1.43) + 81 * _ease(t, 1.64, 2.8))
    with _pose(g, 469 + 27 * zoom, 710 - 14 * zoom + 6 * _impact(t, 6.16),
               -.086 * (1 - zoom), .85 + .36 * zoom):
        _paper(g, -277, -160, 554, 320)
        for i in range(-9, 10):
            g.line([(i * 27, -142), (i * 27, 142)], 1, BLUE, .12)
        for i in range(-5, 6):
            g.line([(-255, i * 27), (255, i * 27)], 1, BLUE, .12)
        g.circle(85, -37, 80, RED, .13 + .87 * zoom)
        for i in range(4):
            graphite = [(x, y + math.sin(j * 4 + i) * 1.2 + i) for j, (x, y) in enumerate(path[:n + 1])]
            g.line(graphite, 1.7, INK, .56 * (1 - trace))
        if trace:
            m = int(trace * (len(path) - 1))
            _poly(g, BLUE, *path[:m + 1], (path[m][0], 100), (-227, 100), alpha=trace)
            g.line(path[:m + 1], 9, INK)
            g.circle(*path[m], 8, WHITE)
        if zoom:
            for a, b in ((0, 1), (3, 2), (3, 4), (6, 5)):
                x, y = nodes[a]
                dx, dy = nodes[b]
                end = x + (dx - x) * zoom, y + (dy - y) * zoom
                g.line([(x, y), end], 2.5, INK)
                g.circle(*end, 7 * zoom, INK)
                g.circle(*end, 4 * zoom, WHITE)
            for x, y in nodes[::3]:
                g.box(x - 10, y - 10, 20, 20, 2, INK, zoom)
                g.box(x - 6, y - 6, 12, 12, 1, WHITE, zoom)
        _finish(g, -277, -160, 554, 320)
        if pin:
            for x in (-253, 253):
                _pin(g, x, -137, pin + .3 * _impact(t, 6.16))
        lift = _ease(t, 2.75, 3.45)
        if lift < 1:
            x, y = path[n]
            _pencil(g, x + 26 * lift, y - 55 * lift, -.5 + .08 * math.sin(t * 6), 1 - lift)


def _frame(g, size=1):
    """Mitred walnut rails around a 220 × 288 print."""
    for i in range(4):
        w, h = (110, 144) if i % 2 == 0 else (144, 110)
        b = 18 * size
        with _pose(g, angle=i * math.pi / 2):
            _poly(g, ('e5a45c', '94532e', '6a3422', 'c27a42')[i],
                  (-w - b, -h - b), (w + b, -h - b), (w, -h), (-w, -h))
            for f, color in ((.16, SHADE), (.28, WHITE), (.75, SHADE), (.92, WHITE)):
                d = b * f
                g.line([(-w - d, -h - d), (w + d, -h - d)], 1.7 * size, color, .38)


def _tldraw(g, t):
    fan = _ease(t, 1.57, 2.48)
    for j, when in enumerate((3.44, 4.32, 5.22)):
        side = j - 1
        snap = _ease(t, when - .1, when + .64)
        hang = _ease(t, 6.34 + .07 * j, 7.02)
        x = 500 + side * (38 + 109 * fan + (201 - 109 * fan) * snap)
        y = 682 + 46 * side * (1 - snap) + 13 * _impact(t, .04)
        y += (52 - 93 * (j % 2)) * fan * (1 - snap) - 47 * math.sin(math.pi * snap)
        y += 17 * hang + 9 * _impact(t, 7.02)
        tilt = (side * .19 + .08) * (1 - snap) + .03 * side * _impact(t, 7.02, .74)
        with _pose(g, x, y, tilt, 1.09 - .31 * fan + .09 * hang):
            if hang:
                g.line([(-86, -144), (0, -144 - 79 * hang), (86, -144)], 5, INK)
                _pin(g, 0, -144 - 79 * hang, hang)
                _shadow(g, -128, -162, 256, 324)
            _print(g, j, (IVORY, LINEN, KRAFT)[j], depth=1 - hang)
            if hang:
                _frame(g, hang)


def _stack(g, count, stock, step, blue=False):
    """Build up from the bottom sheet, with a little unevenness at the cut."""
    _shadow(g, -110, -144, 220, 288)
    for j in range(count - 1):
        x = -110 + 1.7 * math.sin(j * 23)
        g.box(x, -143 - step * j, 220, 288, 1, '7e7771')
        g.box(x, -145 - step * j, 220, 288, 1, stock)
    with _pose(g, 0, -step * (count - 1)):
        _print(g, paper=stock, blue=blue, depth=0)


def _baserow(g, t):
    # Transfer exactly seventeen sheets. The counter advances on each landing.
    turns = [_ease(t, 3.05 + .11 * i, 3.51 + .11 * i) for i in range(17)]
    held = 20 - sum(p > 0 for p in turns)
    sold = turns.count(1)
    split = _ease(t, 1.91, 2.57)
    away = _ease(t, 5.99, 6.47)
    x = 455 - 143 * split
    y = 746 + 14 * _impact(t, .01) + 8 * _impact(t, 2.57)
    if held > 3:
        with _pose(g, x, y, -.09, 1.04):
            _stack(g, held, LINEN, 5.2, True)
            if held == 20:
                with _pose(g, 0, -99):
                    _paper(g, -111, 45, 223, 73, WHITE, .28)
                    write = _ease(t, 1.4, 2.02)
                    with _pose(g):
                        g.c.rectangle(-84, 43, 169 * write, 75)
                        g.c.clip()
                        _type(g, '20 / 20', 0, 98, 47, INK, face='Lato Black Italic')
                    pencil = _ease(t, .82, 1.4) - _ease(t, 2.02, 2.5)
                    if pencil:
                        _pencil(g, -78 + 156 * write, 95 - 21 * abs(math.sin(21 * write)),
                                -.81, pencil)
    else:
        for j in range(3):
            when = 6.03 + .44 * (2 - j)
            fan = _ease(t, when, when + .52)
            px = x + (265 + 236 * j - x) * fan
            py = y - j * 5.2 - 52 * fan - 72 * math.sin(fan * math.pi)
            with _pose(g, px, py, -.09 + .14 * j * fan / 2, 1.04 - .13 * fan):
                _print(g, paper=LINEN, blue=True, edition=f'{j + 1:02} / 20')
    if split and away < 1:
        with _pose(g, 687, 722 + 80 * away, .092 + .36 * away, split * (1 - away)):
            if sold:
                _stack(g, sold, LINEN, 3.4, True)
            for j, u in enumerate(turns):
                if 0 < u < 1:
                    start_y = 58 - (19 - j) * 5.2
                    lift = math.sin(math.pi * u)
                    with _pose(g, -376 * (1 - u), start_y * (1 - u) - 3.4 * j * u - 49 * lift,
                               -.182 * (1 - u) + .21 * lift, 1.04 - .04 * u):
                        _print(g, paper=LINEN, blue=True, depth=.55)
            with _pose(g, 0, 33 - sold * 3, -.16, 1 + .18 * _impact(t, 2.57)):
                _paper(g, -134, -49, 268, 98, WHITE, .5)
                g.box(-127, -42, 254, 84, 3, 'b32c17')
                g.box(-122, -37, 244, 74, 1, WHITE)
                if t >= 2.57:
                    _type(g, (str(sold) + ' ' if sold else '') + 'SOLD', 0, 17, 49, 'b32c17')
                _finish(g, -134, -49, 268, 98)


def _dial(g, dawn, day):
    # The light sweeps across the enamel, inverting the hands and ticks with it.
    ink, paper = (INK, IVORY) if day else (IVORY, INK)
    g.circle(0, 0, 146, paper)
    with _pose(g):
        g.c.rectangle(-64, -108, 128, 69)
        g.c.clip()
        if day:
            g.circle(0, -10 - 52 * dawn, 32, RED)
        else:
            g.circle(0, -74 + 60 * dawn, 28, IVORY)
            g.circle(13, -85 + 60 * dawn, 27, INK)
    if day:
        g.line([(-44, -38), (44, -38)], 4, BLUE)
    for i in range(60):
        major = i % 5 == 0
        with _pose(g, angle=i * math.tau / 60):
            g.line([(0, -133), (0, -113 if major else -127)], 7 if major else 3, ink)
    for angle, length, weight in ((-2.65 + .55 * dawn, 78, 14), (-.4 + .4 * dawn, 99, 9)):
        with _pose(g, angle=angle):
            g.line([(0, 11), (0, -length)], weight, ink)


def _postiz(g, t):
    dawn = _ease(t, 1.67, 3.52)
    shift = _ease(t, 2.4, 3.58)
    queue = _ease(t, 6.10, 6.54)
    with _pose(g, 497 - 191 * shift, 714, -.05 * (1 - shift), 1.06 - .21 * shift):
        for sign in (-1, 1):
            g.line([(91 * sign, 111), (118 * sign, 184)], 24, INK)
            g.line([(91 * sign, 111), (117 * sign, 179)], 10, GOLD)
            with _pose(g, sign * 103, -140, sign * .55):
                g.box(-16, -8, 32, 55, 7, INK)
                g.circle(0, -43, 12, INK)
                g.c.arc(0, 8, 52, math.pi, math.tau)
                g.ink(RED)
                g.c.fill()
                g.line([(-53, 7), (53, 7)], 9, INK)
                g.line([(-28, -23), (-10, -32)], 6, IVORY, .72)
        for r, col in ((172, INK), (164, GOLD), (155, 'aa6030'), (148, INK)):
            g.circle(0, 0, r, col)
        if dawn < 1:
            _dial(g, dawn, False)
        if dawn:
            with _pose(g):
                g.c.rotate(.53)
                g.c.rectangle(-150, 150 - 300 * dawn, 300, 300)
                g.c.clip()
                g.c.rotate(-.53)
                _dial(g, dawn, True)
        ticks = sum(_ease(t, i + .05, i + .16) for i in range(9))
        with _pose(g, angle=1.31 + math.tau * ticks / 60):
            g.line([(0, 28), (0, -118)], 5, RED)
        _pin(g, 0, 0, 1.13)
    for j, (when, time) in enumerate(((3.57, '8 AM'), (4.39, '9 AM'), (5.22, '5 PM'))):
        pop = _ease(t, when - .21, when)
        if pop:
            with _pose(g, 675, 568 + 125 * j + 12 * _impact(t, when),
                       -.25 * (1 - pop) + (j - 1) * .039, pop):
                _paper(g, -154, -50, 308, 100, IVORY, .74)
                g.box(-154, -50, 15, 100, 0, (RED, BLUE, TEAL)[j])
                _type(g, time, -111, 20, 55, INK, 0)
                g.line([(83, 15), (115, -17), (86, -17), (115, -17), (115, 12)], 7, INK)
                _finish(g, -154, -50, 308, 100)
                _check(g, 99, -2, 34 * queue)


def _invoice(g, t):
    separate = _ease(t, .61, 1.51)
    shift = _ease(t, 2.02, 2.87)
    add = _ease(t, 4.39, 5.14)
    total = _ease(t, 5.68, 6.12)
    # Lift the moulding off its print, then tuck the print behind the till slip.
    with _pose(g, 483 - 132 * separate - 70 * shift, 685 - 17 * separate,
               -.11 * separate, 1.16 - .14 * separate):
        _print(g)
    with _pose(g, 483 + 140 * separate - 266 * shift,
               685 + 26 * separate + 21 * shift + 10 * _impact(t, .03),
               .13 * separate + .06 * _impact(t, 1.51), 1.16 - .14 * separate):
        for sign in (-1, 1):
            g.line([(118 * sign + 6, -150), (118 * sign + 6, 158)], 23, SHADE, .24)
            g.line([(-120, 153 * sign + 7), (128, 153 * sign + 7)], 23, SHADE, .24)
        _frame(g)
    if not shift:
        return
    with _pose(g, 668, 699 + 18 * _impact(t, 2.87) + 8 * _impact(t, 7.33),
               .16 * (1 - shift) + .033, shift):
        _paper(g, -177, -205, 354, 405, WHITE)
        for i in range(18):
            x = -177 + i * 354 / 18
            _poly(g, WHITE, (x, 199), (x + 9.83, 211), (x + 19.67, 199))
        _type(g, 'HOIST YARD', 0, -141, 41)
        for y in (-111, 32):
            for x in range(-150, 146, 17):
                g.line([(x, y), (x + 8, y)], 2, INK, .64)
        _type(g, 'Prints', -148, -61, 37, INK, 0)
        _type(g, '$180', 148, -61, 38, INK, 1)
        if add:
            _type(g, 'Frames', -148, -5, 37, INK, 0)
            _type(g, '$60'[:math.ceil(3 * add)], 148, -5, 38, 'bd351e', 1)
        _type(g, 'Total', -148, 97, 38, INK, 0)
        _type(g, '$240' if total > .42 else '$180', 148, 98,
              52 + 8 * math.sin(math.pi * total), TEAL if total > .42 else INK, 1)
        for i in range(43):
            g.box(-144 + 5 * i, 136, 1 + (i * 17 % 4), 34, 0, INK)
        _finish(g, -177, -205, 354, 405)
        _check(g, 113, 149, 36 * (_ease(t, 7.21, 7.33) + .24 * _impact(t, 7.33)))


def _roller(g, turns):
    """A hand press with a moving registration stripe on the rubber drum."""
    for side in (-1, 1):
        x = side * 151
        g.box(x - 20, -93, 40, 180, 13, INK)
        g.box(x - 17, -87, 26, 153, 9, TEAL)
        _pin(g, x - 4, -65, .8)
        g.box(x - 36, -11, 72, 24, 5, GOLD)
        g.circle(x, 0, 22, INK)
        g.circle(x, 0, 15, GOLD)
        with _pose(g, x, 0, turns):
            g.line([(-8, 0), (8, 0)], 4, INK)
    g.box(-130, -28, 260, 81, 5, SHADE, .33)
    g.box(-134, -38, 268, 76, 7, INK)
    for i in range(9):
        a = turns + i * math.tau / 9
        if math.cos(a) > 0:
            y = 35 * math.sin(a)
            g.line([(-125, y), (-113, y)], 6 * math.cos(a), GOLD)
    _wash(g, -133, -37, 266, 74, [(0, WHITE, .05), (.23, WHITE, .49),
                                    (.45, WHITE, .07), (.92, SHADE, .64), (1, WHITE, .22)])
    for x in (-134, 125):
        _wash(g, x, -38, 9, 76, [(0, GOLD, .8), (.22, WHITE, 1), (1, 'ac562a', 1)])


def _kit(g, t):
    # The nib follows the written strokes, including the separate dot over the i.
    if t < 4.49:
        return
    strokes = [
        [(-65, 18), (-52, -28), (-44, -40), (-42, -28), (-49, -6), (-59, 19)],
        [(-24, -32), (-58, -3), (-45, -9), (-42, 0), (-35, 17), (-28, 18),
         (-16, 7), (-11, -8), (-19, 14), (-14, 18), (1, 6), (21, -34),
         (5, 9), (8, 17), (17, 14), (34, 1), (40, 6), (66, -5)],
        [(-13, -14), (49, -22)], [(-7, -21), (-6, -23)],
    ]
    u = _ease(t, 4.88, 6.03) * sum(len(p) - 1 for p in strokes)
    for path in strokes:
        n = len(path) - 1
        if u >= n:
            g.line(path, 5, BLUE)
            u -= n
            continue
        i = int(u)
        x, y = (a + (b - a) * (u - i) for a, b in zip(path[i], path[i + 1]))
        g.line(path[:i + 1] + [(x, y)], 5, BLUE)
        pen = _ease(t, 4.49, 4.88) - _ease(t, 5.88, 6.03)
        if pen:
            with _pose(g, x, y, -1.02, pen):
                _poly(g, GOLD, (0, 0), (35, -11), (35, 11))
                g.line([(0, 0), (18, 0)], 3, INK)
                g.box(34, -13, 145, 26, 9, INK)
                g.box(51, -13, 6, 26, 0, GOLD)
                g.line([(124, -5), (167, -5)], 5, GOLD)
        break


def _docuseal(g, t):
    stop = _ease(t, 0, 1.25)
    send = _ease(t, 1.89, 2.57)
    run = _ease(t, 7.13, 8.65)
    feed = 33 * stop + 250 * run
    with _pose(g, 496 - 180 * send, 760 - 135 * run + 6 * _impact(t, 1.25), -.065):
        _shadow(g, -170, -100, 340, 207, 14)
        g.box(-170, -104, 340, 204, 13, INK)
        g.box(-163, -99, 326, 190, 9, '367d76')
        g.box(-138, -92, 276, 171, 4, '07303a')
        with _pose(g, 0, feed - 130):
            _paper(g, -110, -144, 220, 288, IVORY, .33)
            # Blank paper above the nip. The printed face emerges only after approval.
            with _pose(g):
                g.c.rectangle(-110, 130 - feed, 220, 302)
                g.c.clip()
                if run:
                    _yard(g)
            _finish(g, -110, -144, 220, 288)
        _roller(g, feed / 35)
    if send:
        with _pose(g, 685, 686 + 13 * _impact(t, 2.57) + 9 * _impact(t, 6.16),
                   .19 - .13 * send, send):
            _paper(g, -147, -186, 294, 372, WHITE)
            _type(g, 'PROOF', 0, -120, 43)
            with _pose(g, 0, -20, scale=.55):
                _print(g, depth=.7)
            g.line([(-117, 138), (112, 138)], 2, INK, .56)
            with _pose(g, -23, 113):
                _kit(g, t)
            _finish(g, -147, -186, 294, 372)
            _pin(g, 0, -170)
            _check(g, 87, 104, 36 * (_ease(t, 6.05, 6.16) + .24 * _impact(t, 6.16)))


def _vinyl(g, t):
    g.circle(3, 8, 159, SHADE, .3)
    g.circle(0, 0, 159, '090c16')
    for radius in range(59, 156, 4):
        g.c.arc(0, 0, radius, 0, math.tau)
        g.c.set_line_width(1.6)
        g.ink('827ea0', .38 if radius % 5 else .68)
        g.c.stroke()
    for a in (-1.07, 2.07):
        a += .087 * math.sin(t * 3)
        for width, alpha in ((.35, .05), (.19, .09), (.06, .14)):
            g.c.move_to(0, 0)
            g.c.arc(0, 0, 155, a - width, a + width)
            g.c.close_path()
            g.ink(WHITE, alpha)
            g.c.fill()
    with _pose(g, angle=(t - 7.15) * 3.49):
        g.circle(0, 0, 54, GOLD)
        g.c.arc(0, 0, 54, 0, math.pi)
        g.ink(RED)
        g.c.fill()
        g.line([(-19, -28), (19, -28)], 5, INK)
        g.circle(0, 0, 8, SHADE)


def _jazz(g):
    _paper(g, -168, -168, 336, 336, IVORY)
    g.box(-154, -154, 308, 308, 0, INK)
    _type(g, 'JAZZ', -141, -52, 108, IVORY, 0)
    g.circle(73, 33, 72, RED)
    # A brass bell and three valves.
    with _pose(g, -4, 32, -.29):
        _poly(g, GOLD, (-96, -5), (31, -5), (94, -39), (94, 49), (31, 8), (-96, 8))
        g.line([(-86, -2), (-86, 23), (12, 23), (12, 5)], 10, GOLD)
        for x in (-56, -35, -14):
            g.line([(x, -19), (x, 31)], 8, IVORY)
            g.line([(x - 6, -21), (x + 6, -21)], 5, WHITE)
        g.line([(94, -39), (94, 49)], 7, IVORY)
    for i in range(4):
        g.box(-136, 93 + i * 13, 102 - i * 8, 8, 0, BLUE)
    _type(g, '1968', 139, 139, 70, IVORY, 1)
    _finish(g, -168, -168, 336, 336)


def _linkwarden(g, t):
    pull = _ease(t, 1.75, 2.87)
    restore = _ease(t, 4.79, 5.63)
    lift = _ease(t, 5.83, 6.58)
    slide = _ease(t, 6.28, 7.35)
    cx = 488 - 176 * pull
    cy = 719 + 12 * _impact(t, .04)
    if lift < 1:
        with _pose(g, cx, cy + 109 * lift, -.058, 1 - lift):
            for i, color in enumerate((TEAL, KRAFT, BLUE, IVORY, RED)):
                with _pose(g, (2 - i) * 7, -36 + i * 9, .04 * (i - 2)):
                    _paper(g, -145, -142, 290, 284, color, .36)
                    g.box(-130, -131, 112, 5, 0, WHITE, .65)
    x = 488 + 162 * pull - 245 * lift
    y = 706 - 48 * pull - 34 * math.sin(math.pi * pull) + 45 * lift
    with _pose(g, x, y, .088 - .16 * lift, .78 + .22 * lift):
        if slide:
            with _pose(g, 231 * slide, 0):
                _vinyl(g, t)
        _jazz(g)
        if restore < 1:
            # Peel the missing page off the saved cover, starting at the foot.
            with _pose(g):
                height = 306 * (1 - restore)
                g.c.rectangle(-154, -154, 308, height)
                g.c.clip()
                _paper(g, -154, -154, 308, 308, WHITE, 0)
                _type(g, '404', 0, -42, 108, 'af331d')
                _type(g, 'Page missing', 0, 17, 39)
                for i, w in enumerate((232, 202, 222, 103)):
                    g.box(-116, 48 + i * 20, w, 7, 0, INK, .27)
                _finish(g, -154, -154, 308, 308)
                g.box(-154, height - 164, 308, 10, 0, KRAFT)
        if restore:
            _poly(g, RED, (104, -168), (139, -168), (139, -113), (122, -125), (104, -113))
    if lift < 1:
        with _pose(g, cx, cy + 109 * lift, -.058, 1 - lift):
            _shadow(g, -174, -6, 348, 165)
            for i in range(3):
                sy = -16 + i * 56
                g.box(-172, sy, 344, 55, 3, '81442b')
                g.box(-172, sy, 344, 49, 3, 'c3773f')
                _finish(g, -172, sy, 344, 49)
                for side in (-1, 1):
                    _pin(g, side * 154, sy + 24, .56)
            g.box(-65, -6, 130, 23, 11, SHADE)
            _paper(g, -80, 55, 160, 61, IVORY, .34)
            _type(g, 'LP', 0, 102, 46)


def _ghost(g, t):
    open_up = _ease(t, 1.73, 2.66)
    preview = _ease(t, 2.94, 3.78)
    type_in = _ease(t, 4.26, 5.76)
    slip = _ease(t, 6.14, 6.95)
    seal = _ease(t, 6.82, 7.43)
    send = _ease(t, 7.43, 8.38)
    with _pose(g, 470 - 191 * open_up, 735 + 16 * _impact(t, .04), -.11,
               1.13 - .26 * open_up):
        _stack(g, 12, IVORY, 6)
        g.box(-112, -31, 224, 48, 1, KRAFT)
        _finish(g, -112, -31, 224, 48)
        g.line([(-111, -6), (112, -9)], 3, IVORY)
        g.circle(0, -7, 18, RED)
        g.circle(-4, -12, 8, WHITE, .3)
    if not open_up:
        return
    with _pose(g, 638 + 28 * send, 778 - 116 * send + 9 * _impact(t, 7.43),
               .043 - .23 * send, open_up):
        _shadow(g, -186, -104, 372, 208)
        g.box(-186, -104, 372, 208, 3, INK)
        _poly(g, BLUE, (-186, -104), (0, -241 + 275 * seal), (186, -104))
        if preview > 0 and slip < 1:
            with _pose(g):
                g.c.rectangle(-175, -311, 350, 405)
                g.c.clip()
                with _pose(g, 0, 140 - 299 * (preview - slip)):
                    _paper(g, -156, -131, 312, 262, WHITE, .6)
                    _type(g, 'NEW EDITION', 0, -82, 34)
                    with _pose(g, -83, -6, scale=.43):
                        _print(g, depth=.4)
                    for i, width in enumerate((157, 141, 153, 94)):
                        g.box(-17, -52 + i * 17, width, 7, 0, INK, .55)
                    _type(g, 'Members'[:int(7 * type_in)], -17, 49, 33, TEAL, 0)
                    _finish(g, -156, -131, 312, 262)
        _poly(g, '4478ce', (-186, -104), (0, 32), (186, -104), (186, 104), (-186, 104))
        _poly(g, BLUE, (-186, 104), (-8, -14), (8, -14), (186, 104))
        if seal:
            _poly(g, '295cb1', (-186, -104), (0, -241 + 275 * seal), (186, -104))
            g.line([(-185, -104), (0, -241 + 275 * seal), (185, -104)], 4, IVORY)
        _finish(g, -186, -104, 372, 208)
        if 0 < send < 1:
            for i in range(3):
                length = (81 + 22 * i) * math.sin(math.pi * send)
                g.line([(-201 - length, 43 * i - 43), (-201, 43 * i - 43)], 6, IVORY)
        _check(g, 0, 27, 38 * _ease(t, 7.31, 7.48), RED)


_INSERTS = {
    'penpot': _penpot,
    'inkscape': _inkscape,
    'tldraw': _tldraw,
    'baserow': _baserow,
    'postiz': _postiz,
    'invoice-ninja': _invoice,
    'docuseal': _docuseal,
    'linkwarden': _linkwarden,
    'ghost': _ghost,
}


def draw(g, t):
    """Paint a loft insert on the compositor's existing 1080 × 1920 context."""
    insert = _INSERTS.get(g.story['app'])
    if insert is None or not 0 <= t < 9:
        return
    with _pose(g):
        g.c.new_path()
        g.c.rectangle(95, 440, 815, 515)
        g.c.clip()
        insert(g, t)
