"""Lake Cabin, episodes 02–10. Frame-addressable Cairo inserts, in story seconds."""

from contextlib import contextmanager
from math import cos, exp, pi, sin, tau

import cairo


INK, FIR, SEA, MINT = '102e38', '205658', '32898c', 'a1ebd5'
MILK, PAPER, HONEY, RED = 'fffef1', 'ffefce', 'ffb449', 'e95436'
BARK, CEDAR, BRASS = '613525', 'b05a30', 'e69a4b'


def _ease(t, start, end):
    p = min(1, max(0, (t - start) / (end - start)))
    return p * p * (3 - 2 * p)


@contextmanager
def _at(g, x=0, y=0, scale=1, angle=0, alpha=1):
    c = g.c
    c.save()
    try:
        c.translate(x, y)
        c.rotate(angle)
        c.scale(scale, scale)
        if alpha < 1:
            c.push_group()
        try:
            yield
        finally:
            if alpha < 1:
                c.pop_group_to_source()
                c.paint_with_alpha(alpha)
    finally:
        c.restore()


def _wash(x, y, *colors):
    """A short run of evenly spaced pigments, centred on the local origin."""
    grad = cairo.LinearGradient(-x, -y, x, y)
    for i, color in enumerate(colors):
        grad.add_color_stop_rgb(i / (len(colors) - 1), *(n / 255 for n in bytes.fromhex(color)))
    return grad


def _finish(g, color, edge=None, width=3, alpha=1):
    if color:
        if isinstance(color, str):
            g.ink(color, alpha)
        else:
            g.c.set_source(color)
        g.c.fill_preserve()
    if edge:
        g.ink(edge, alpha)
        g.c.set_line_width(width)
        g.c.stroke()
    else:
        g.c.new_path()


def _shape(g, color, points, edge=None, width=3, alpha=1):
    """Line segments and cubic Bézier segments, closed only for filled shapes."""
    c = g.c
    c.move_to(*points[0])
    for p in points[1:]:
        if len(p) == 2:
            c.line_to(*p)
        else:
            c.curve_to(*p)
    if color:
        c.close_path()
    _finish(g, color, edge, width, alpha)


def _oval(g, x, y, w, h, color, edge=None, width=3, alpha=1):
    with _at(g, x, y):
        g.c.scale(w, h)
        g.c.arc(0, 0, 1, 0, tau)
    _finish(g, color, edge, width, alpha)


def _shadow(g, x, y, w, h, strength=.54):
    with _at(g, x, y):
        g.c.scale(w, h)
        shade = cairo.RadialGradient(0, 0, 0, 0, 0, 1)
        for pos, a in ((0, strength), (.56, strength * .65), (1, 0)):
            shade.add_color_stop_rgba(pos, .02, .06, .09, a)
        g.c.arc(0, 0, 1, 0, tau)
        _finish(g, shade)


def _star(g, x, y, r, color=HONEY):
    _shape(g, color, [(x, y-r), (x+r*.23, y-r*.24), (x+r*.78, y),
                      (x+r*.23, y+r*.24), (x, y+r), (x-r*.23, y+r*.24),
                      (x-r*.78, y), (x-r*.23, y-r*.24)])


def _sill(g, x, y, half):
    with _at(g, x, y):
        _shadow(g, 0, 27, half*1.08, 38)
        wood = _wash(half, 0, '93462b', 'e59b57', CEDAR, BARK)
        _shape(g, wood, [(-half, 0), (half, 0), (half-8, 27),
                         (half-30, 34), (20-half, 34), (6-half, 26)], BARK)
        _oval(g, 0, 0, half, 13, _wash(half, 0, BRASS, PAPER, BRASS), BARK)
        for v in (18, 25):
            _shape(g, None, [(37-half, v), (-60, v+6, 45, v-7, half-44, v)],
                   BARK, 2, .5)


def _duck(g, x, y, s, angle=0):
    """The same maple pull toy appears on the sill, in both prints and on the mobile."""
    with _at(g, x, y, s, angle):
        wood = _wash(38, 102, 'fff0ab', 'ffbe4d', 'd37827', '994326')
        _shape(g, RED, [(102, -63), (123, -50, 150, -59, 153, -48),
                        (156, -35, 133, -24, 102, -31)], BARK, 4)
        g.line([(121, -43), (147, -45)], 2.5, BARK, .7)
        body = [(-141, -28), (-106, 3, -56, -47, 9, -21),
                (33, -13, 46, -15, 33, -45), (9, -108, 93, -134, 118, -80),
                (137, -36, 98, -27, 109, 3), (130, 60, 57, 83, -20, 78),
                (-95, 74, -126, 49, -141, -28)]
        _shape(g, wood, body, BARK, 4)
        _shape(g, None, [(-132, -15), (-84, -2, -58, -45, 14, -12)],
               MILK, 5, .64)
        _shape(g, None, [(39, -61), (37, -93, 77, -114, 102, -89)], MILK, 6, .74)
        for k in range(3):
            _shape(g, None, [(-102+k*11, 38+9*k), (-28, 93, 98, 60+7*k, 96+k*3, 17)],
                   BARK, 1.8, .38)
        _shape(g, _wash(0, 56, 'ffd669', BRASS, CEDAR),
               [(-94, 4), (-42, 6, 8, -31, 35, 12),
                (56, 63, -65, 66, -94, 4)], 'a45121', 3)
        for k in range(3):
            _shape(g, None, [(-73+k*12, 15+8*k), (-43, 24+k*8, -6, -2+k*10, 12, 14+k*8)],
                   PAPER, 2, .7)
        g.circle(90, -66, 9, INK)
        g.circle(87, -69, 3, MILK)
        _oval(g, 73, -44, 13, 7, RED, alpha=.53)
        _shape(g, 'c5442d', [(37, -23), (56, -12, 88, -14, 106, -25),
                             (107, -12), (83, -1, 64, 1, 29, -10)], BARK, 2)
        for dx in (-65, 59):
            g.circle(dx, 74, 29, BARK)
            g.circle(dx, 73, 24, SEA)
            g.circle(dx, 73, 19, FIR)
            g.circle(dx, 73, 8, HONEY)
            g.circle(dx-2, 70, 3, PAPER)


def _nap(g, t):
    with _at(g, 47, 20, 1, .09*sin(3.6*(t-7.28))):
        _oval(g, 10, 12, 109, 69, 'e1b68b', BARK)
        _oval(g, 9, 9, 101, 62, PAPER)
        with _at(g, -23, -13+2*sin(t*3), 1, -.19):
            g.circle(0, 0, 48, 'ffce98')
            _shape(g, '783f30', [(-47, -2), (-56, -58, 26, -73, 45, -18),
                                   (24, -31, 7, -13, -12, -26),
                                   (-20, -34, -40, -16, -47, -2)])
            for x in (-18, 17):
                _shape(g, None, [(x-8, 0), (x-6, 6, x+5, 7, x+8, 0)], BARK, 4)
                _oval(g, x*1.6, 14, 10, 6, 'ed8166', alpha=.67)
            _oval(g, -1, 20, 5, 4, BARK)
        _shape(g, MINT, [(-71, 31), (34, 37, 34, -62, 88, -29),
                         (130, 10, 100, 66, 65, 73), (-57, 63)], FIR)
        for x, y in ((71, -8), (45, 17), (87, 25)):
            _star(g, x, y, 10, SEA)
        _shape(g, _wash(0, 106, HONEY, CEDAR), [(-125, 26), (-30, 52, 77, 53, 134, 21),
                 (115, 125, -100, 143, -125, 26)], BARK, 4)
        for i in range(-3, 4):
            g.line([(i*28, 55), (i*25, 78-2*i*i)], 6, BARK, .48)
        _shape(g, None, [(-124, 85), (-64, 127, 63, 128, 134, 85)], BARK, 13)
        _shape(g, None, [(-124, 82), (-64, 124, 63, 125, 134, 82)], BRASS, 6)


def _print(g, t, nap):
    g.box(-222, -155, 450, 354, 9, INK, .3)
    g.box(-225, -165, 450, 354, 9, MILK)
    g.box(-206, -145, 412, 286, 4, '30626b' if nap else '8ec4b7')
    if nap:
        for i, (x, y) in enumerate([(-130, -78), (6, -112), (139, -89), (-62, -55)]):
            _star(g, x, y, 11+3*sin(i+t*3), PAPER)
        _duck(g, -134, 65, .44)
        _nap(g, t)
    else:
        g.circle(113, -65, 48, 'ffdf8d')
        g.box(-206, 71, 412, 70, 0, BRASS)
        _shadow(g, 0, 102, 160, 25)
        _duck(g, 0, -4, 1.03)
    g.box(-77, -181, 154, 43, 1, 'ffca72', .84)
    for x in range(-68, 76, 17):
        g.line([(x, -177), (x+7, -142)], 2, MILK, .53)


def _immich(g, t):
    album = _ease(t, 1.79, 3.27)
    turn = _ease(t, 5.62, 6.47)
    x = 500-235*album
    _sill(g, 500, 865, 244+86*album)
    _shadow(g, x, 864, 192-69*album, 22)
    s = 1.43-.56*album
    _duck(g, x, 865-103*s, s, -.12*exp(-3*t)*sin(t*12))
    if album:
        with _at(g, 682-70*turn, 677+25*turn, .64+.22*album, .37-.31*album+.09*turn, album):
            _print(g, t, False)
            g.box(-206, -145, 412, 286, 4, MILK, .44*exp(-10*abs(t-3.27)))
    if turn:
        with _at(g, 643+39*(1-turn), 712-55*sin(pi*turn), .62+.39*turn, .4-.47*turn,
                 _ease(t, 5.62, 5.91)):
            _print(g, t, True)


def _moon(g):
    _shape(g, _wash(29, 62, MILK, 'ffdb73', BRASS),
           [(21, -68), (-19, -52, -10, 33, 64, 19),
            (33, 105, -91, 69, -70, -20), (-60, -59, -19, -84, 21, -68)], BARK, 4)
    _shape(g, None, [(-55, -7), (-51, 2, -38, 2, -34, -7)], BARK, 5)
    _oval(g, -46, 12, 10, 6, RED, alpha=.55)
    _star(g, 33, -28, 24, HONEY)


def _note(g, x, y, s, a):
    with _at(g, x, y, s, .14, a):
        for dx in (0, 35):
            _oval(g, dx-9, -dx*.2, 15, 11, INK, MILK, 3)
            g.line([(dx+2, -4-dx*.2), (dx+2, -53-dx*.2)], 7, MILK)
        g.line([(2, -50), (37, -57)], 12, MILK)


def _navidrome(g, t):
    # Suspend three tracks at different depths. The moon stops on the front beat.
    play = _ease(t, 3.95, 4.78)
    phase = pi/2 - 5.08*(1-_ease(t, -.45, 4.04)) + .055*sin(t*2.3)*play
    with _at(g, 502, 477, 1, .028*sin(t*2.9)*exp(-t*.2)):
        for dx in (-249, 249):
            g.line([(0, 0), (dx, 112)], 6, BARK)
            g.line([(0, -2), (dx, 110)], 3, PAPER)
        g.circle(0, 0, 20, CEDAR)
        g.circle(-3, -4, 13, HONEY)
        _oval(g, 0, 116, 258, 36, None, BARK, 17)
        _oval(g, -1, 113, 258, 36, None, BRASS, 10)
        _oval(g, -2, 109, 257, 36, None, PAPER, 3)
        angles = (phase+i*tau/3 for i in range(3))
        anchors = [(sin(a), 242*cos(a), i) for i, a in enumerate(angles)]
        for depth, x, i in sorted(anchors):
            y = 116+depth*36
            length = 162+depth*41
            with _at(g, x, y, 1, (.16-.13*play)*sin(3.4*t+2*i)):
                g.line([(0, 0), (0, length-30)], 5, BARK)
                g.line([(-1, 0), (-1, length-30)], 2.6, PAPER)
                g.circle(0, 2, 10, CEDAR)
                g.circle(0, 37, 9, MINT)
                with _at(g, 0, length, .86+.16*depth):
                    if i == 0:
                        if play:
                            with _at(g, 0, 0, .78+.22*play, alpha=play):
                                g.circle(0, 0, 101, INK)
                                for r in (79, 86, 93, 98):
                                    _oval(g, 0, 0, r, r, None, SEA if r != 98 else HONEY, 2)
                                for a in (t*1.4, t*1.4+pi):
                                    g.c.arc(0, 0, 89, a, a+.45)
                                    _finish(g, None, MINT, 5)
                        _moon(g)
                    elif i == 1:
                        _duck(g, 0, 5, .58)
                    else:
                        _shape(g, _wash(32, 68, PAPER, MINT, SEA),
                               [(r*sin(j*pi/5), -r*cos(j*pi/5))
                                for j in range(10) for r in [76 if j%2 == 0 else 38]], FIR, 5)
                        _star(g, 0, -4, 24, MILK)
    if t > 5.39:
        for i in range(4):
            age = t-5.39-i*.52
            if age < 0:
                continue
            q = (age % 2.08)/2.08
            side = (-1)**i
            _note(g, 484+side*(112+175*q), 906-113*q+9*sin(9*q), .7+.19*sin(q*pi),
                  sin(q*pi)*play)


def _pancakes(g):
    _oval(g, 0, 40, 90, 26, MILK, FIR)
    for y in (27, 5, -17):
        _oval(g, 0, y+9, 74, 24, CEDAR, BARK)
        _oval(g, 0, y, 74, 24, HONEY, BARK)
        _oval(g, 0, y-1, 64, 19, 'df8230')
    _shape(g, '933e20', [(-51, -16), (-56, -36, 51, -34, 50, -15),
                         (46, 4, 23, -9, 25, 12), (27, 43, 8, 39, 10, 11),
                         (12, -9, -18, 12, -17, -5), (-23, -15)])
    _shape(g, 'fff28b', [(-29, -28), (1, -39), (26, -27), (1, -16)], PAPER)
    for x, y in ((-35, -39), (-17, -47), (32, -37)):
        g.circle(x, y, 11, INK)
        g.circle(x-3, y-4, 4, '7694b9')


def _mix_bag(g):
    _shape(g, _wash(128, 22, 'ffe4ae', MILK, PAPER, 'd69a62'),
           [(-108, -158), (105, -158), (130, -91), (126, 144),
            (103, 161), (-118, 161), (-129, 130), (-131, -96)], BARK, 4)
    _shape(g, BRASS, [(105, -138), (130, -91), (126, 144),
                      (103, 161), (90, 134), (97, -79)], alpha=.7)
    _shape(g, SEA, [(-127, 79), (96, 79), (92, 138), (-126, 135)])
    _shape(g, FIR, [(96, 79), (126, 67), (125, 128), (92, 138)])
    g.box(-118, -170, 236, 44, 6, CEDAR)
    g.box(-118, -170, 236, 35, 6, 'f4b361')
    g.line([(-110, -163), (110, -163)], 4, PAPER)
    for x in range(-109, 108, 12):
        g.line([(x, -155), (x, -143)], 2, CEDAR, .55)
    with _at(g, -12, -2, 1.07):
        _pancakes(g)
    for x in (-76, -12, 52):
        _star(g, x, 106, 14, PAPER)
    for i in (-1, 1):
        g.line([(-12+i*18, -95), (-12+i*58, -95)], 3, CEDAR)
    _star(g, -12, -95, 14, CEDAR)


def _syrup(g):
    _oval(g, 38, -48, 28, 30, None, BARK, 11)
    _oval(g, 38, -48, 28, 30, None, BRASS, 5)
    _shape(g, _wash(61, 0, 'a3391b', 'ee9033', 'ae431d', BARK),
           [(-21, -81), (21, -81), (19, -41, 57, -42, 60, 38),
            (64, 86, 58, 93, 0, 93), (-58, 93, -64, 86, -60, 38),
            (-56, -42, -17, -41, -21, -81)], BARK, 4)
    g.box(-28, -102, 56, 27, 5, FIR)
    for x in range(-20, 23, 8):
        g.line([(x, -97), (x, -82)], 2, MINT, .65)
    _shape(g, None, [(-28, -36), (-41, -25, -46, 0, -47, 29)], PAPER, 6, .79)
    g.circle(1, 25, 41, PAPER)
    with _at(g, 1, 25, .84):
        _shape(g, RED, [(0, -38), (8, -22), (18, -29), (13, -5), (30, -15),
                        (29, -6), (42, -7), (22, 14), (26, 21), (3, 17),
                        (3, 34), (-3, 34), (-3, 17), (-26, 21), (-22, 14),
                        (-42, -7), (-29, -6), (-30, -15), (-13, -5), (-18, -29), (-8, -22)])


def _pencil(g, x, y, angle, scale=1):
    with _at(g, x, y, scale, angle):
        _shape(g, 'ffcd83', [(0, 0), (34, -12), (34, 12)], BARK, 2)
        _shape(g, INK, [(0, 0), (12, -5), (12, 5)])
        g.box(32, -12, 121, 24, 2, 'de652e')
        g.box(32, -12, 121, 9, 1, HONEY)
        g.box(146, -12, 24, 24, 6, 'ff9574')
        g.box(141, -13, 14, 26, 2, FIR)
        g.box(141, -10, 14, 6, 1, MINT)


def _grocy(g, t):
    shelf = _ease(t, 1.87, 2.45)
    list_in = _ease(t, 3.69, 4.27)
    x = 494-180*shelf
    _sill(g, 500, 880, 201+139*shelf)
    _shadow(g, x, 878, 175, 18)
    tilt = -.26*sin(pi*_ease(t, .04, 2.18)) + .04*sin(19*t)*exp(-2*abs(t-2.18))
    with _at(g, x, 708-43*abs(tilt), 1.07, tilt):
        _mix_bag(g)
    if list_in:
        with _at(g, 642+47*(1-list_in), 697, .81+.19*list_in, .067, list_in):
            g.box(-145, -183, 309, 394, 8, INK, .3)
            g.box(-154, -194, 308, 394, 8, 'e2b887')
            g.box(-154, -201, 308, 390, 8, MILK)
            for y in range(-154, 176, 42):
                g.line([(-150, y), (149, y)], 2, SEA, .2)
            for j in range(-3, 4):
                g.circle(40*j, -183, 7, BARK)
                g.line([(40*j, -185), (40*j, -213)], 6, BRASS)
            with _at(g, 28, -99, .82):
                _pancakes(g)
            g.box(-119, -119, 42, 42, 5, FIR)
            g.line([(-110, -101), (-101, -89), (-83, -110)], 7, MINT)
            g.box(-119, 41, 42, 42, 5, FIR)
            g.box(-114, 46, 32, 32, 2, MILK)
            with _at(g, 27, 60, .99, alpha=_ease(t, 4.17, 4.69)):
                _syrup(g)
            p = _ease(t, 5.45, 7.36)
            if p:
                a = -.96+tau*1.06*p
                points = [(25+(98+3*sin(v*3))*cos(v), 57+116*sin(v)-10*cos(v))
                          for v in [-.96+(a+.96)*i/72 for i in range(73)]]
                g.line(points, 7, RED)
                if t < 7.65:
                    with _at(g, *points[-1], alpha=1-_ease(t, 7.36, 7.65)):
                        _pencil(g, 0, 0, -1.06, .87)


def _egg(g, x, y, angle):
    with _at(g, x, y, 1, angle):
        _shape(g, _wash(39, 18, MILK, PAPER, 'd99761'),
               [(0, -58), (36, -58, 73, 55, 0, 55), (-73, 55, -36, -58, 0, -58)],
               BARK, 3)
        _oval(g, -15, -20, 6, 13, MILK, alpha=.85)
        for dx, dy in ((20, 23), (11, 31), (23, 11), (-18, 34), (9, -29)):
            g.circle(dx, dy, 2, CEDAR, .54)


def _crack(g, t):
    p = _ease(t, 0, .42)
    if t < .72:
        with _at(g, 0, -28*sin(p*pi), alpha=1-_ease(t, .34, .72)):
            for side in (-1, 1):
                with _at(g, side*55*p, 0, 1, side*.82*p):
                    _shape(g, _wash(0, 35, MILK, PAPER, BRASS),
                           [(0, -38), (side*71, -44, side*71, 44, 0, 38),
                            (7, 22), (-7, 5), (6, -12), (-5, -23)], BARK)
    fall = _ease(t, .02, .65)
    if 0 < fall < 1:
        _oval(g, 0, 18+159*fall, 13, 13+61*sin(fall*pi), MILK, alpha=.76)
    if fall:
        y = 205*fall-9*sin(pi*_ease(t, .65, .99))
        _oval(g, 0, y, 34, 31-10*fall, 'ffab12', 'e87c16')
        _oval(g, -12, y-8, 10, 6, MILK, alpha=.69)


def _tandoor(g, t):
    shift = _ease(t, 2.26, 3.35)
    _sill(g, 500, 889, 254+98*shift)
    with _at(g, 498-160*shift, 695+19*shift, 1-.1*shift, -.035*exp(-5*abs(t-2.61))*sin(19*(t-2.61))):
        _shadow(g, 0, 188, 185, 30)
        _oval(g, 0, 29, 208, 67, FIR, INK, 4)
        _oval(g, 0, 47, 189, 41, 'fff0b8')
        for x, tap in ((-72, .08), (72, .69)):
            with _at(g, x, -168):
                _crack(g, t-tap)
        _shape(g, _wash(174, 0, FIR, '65b9ae', SEA, INK),
               [(-210, 26), (-202, 122, -114, 197, 0, 193),
                (114, 197, 202, 122, 210, 26), (170, 102, -170, 102, -210, 26)], INK, 4)
        _oval(g, 0, 26, 209, 61, None, PAPER, 11)
        _oval(g, 0, 26, 208, 61, None, MILK, 4)
        for i in range(-5, 6):
            _star(g, 29*i, 132-1.65*i*i, 13, PAPER)
        _shape(g, None, [(-168, 95), (-106, 192, 97, 192, 168, 95)], MINT, 4)
    if shift:
        with _at(g, 699, 617, .8+.2*shift, alpha=shift):
            g.circle(0, 5, 101, INK)
            g.circle(0, 0, 98, BRASS)
            g.circle(0, 0, 90, PAPER)
            angle = -1.2+sum(.8*_ease(t, tap, tap+.18) for tap in (4.04, 4.51, 4.98, 5.45))
            for j in range(6):
                a = -2.0+.8*j
                g.circle(77*sin(a), -77*cos(a), 7, RED if a <= angle+.01 else CEDAR)
            g.circle(0, 0, 60, FIR)
            g.line([(0, 0), (47*sin(angle), -47*cos(angle))], 12, HONEY)
            g.circle(0, 0, 15, MINT)
        for j, tap in enumerate((5.94, 6.27, 6.60, 6.93)):
            p = _ease(t, tap-.36, tap)
            if p:
                x = 566+j*83
                _shadow(g, x, 885, 58, 12, .53*p)
                with _at(g, x, 832-89*(1-p)-10*sin(pi*_ease(t, tap, tap+.31)),
                         1, alpha=p):
                    _egg(g, 0, 0, (-1)**j*.17+.1*sin((t-tap)*17)*exp(-4*max(0, t-tap)))


def _pine(g, x, base, s, color=FIR):
    with _at(g, x, base, s):
        g.line([(0, 0), (0, -53)], 7, color)
        _shape(g, color, [(0, -107), (23, -61), (14, -63), (30, -36),
                          (19, -40), (37, -11), (0, -19), (-36, -11), (-20, -40),
                          (-30, -36), (-14, -63), (-23, -61)])
        _shape(g, MINT, [(0, -101), (-3, -36), (-24, -20), (-11, -46),
                         (-18, -44), (-8, -67), (-15, -65)], alpha=.26)


def _trace(g, points, p, color, width=7):
    pos = (len(points)-1)*p
    i = min(int(pos), len(points)-2)
    tip = tuple(a+(b-a)*(pos-i) for a, b in zip(points[i], points[i+1]))
    if p:
        path = points[:i+1]+[tip]
        g.line(path, width+4, MILK, .85)
        g.line(path, width, color)
    return tip


def _map(g, t, old=False):
    folds = [(-285, -150), (-95, -182), (95, -145), (285, -179),
             (285, 145), (95, 179), (-95, 142), (-285, 179)]
    _shape(g, INK, [(x+5, y+12) for x, y in folds], alpha=.45)
    _shape(g, PAPER, folds, MILK, 5)
    _shape(g, 'caddad', [(-282, -147), (-96, -179), (-51, -170),
                         (-37, -68, -178, -92, -182, -40),
                         (-214, 16, -251, -23, -282, -9)])
    _shape(g, 'bbd6a7', [(54, 166), (81, 93, 193, 136, 188, 66),
                         (184, 20, 247, 36, 282, -29), (282, 143), (95, 176)])
    for j in range(4):
        _shape(g, None, [(-280, 32+j*11), (-112, 60+j*17, -250, -99+j*17, -60+j*11, -124)],
               FIR, 1.8, .32)
        _shape(g, None, [(126+j*11, 167-j*2), (72+j*11, 46-j*11, 227, 99-j*11, 278, -55-j*9)],
               FIR, 1.8, .32)
    for x, y, s in [(-225, -53, .61), (-168, -76, .73), (-132, -55, .38),
                    (155, 119, .48), (209, 105, .68), (245, 70, .43)]:
        _pine(g, x, y, s)
    # Use one river centreline and the same endpoints in both saved versions.
    river = [(13, -136), (55, -32, -56, 27, 20, 146)]
    _shape(g, None, river, SEA, 40)
    _shape(g, None, river, '7ecfcc', 32)
    for j in range(7):
        f = ((j+t*.9) % 7)/7
        x = (1-f)**3*13 + 165*f*(1-f)**2 - 168*f*f*(1-f) + 20*f**3
        y = -136*(1-f)**3-96*f*(1-f)**2+81*f*f*(1-f)+146*f**3
        g.line([(x-4, y-7), (x+1, y+7)], 4, MILK, sin(pi*f))
    fix = _ease(t, 3.22, 4.04) if not old else 0
    loss = _ease(t, 1.44, 2.49) if not old else 0
    for k in (-1, 1):
        with _at(g, -7+18*k, 36+loss*(45+28*k), 1, k*1.35*loss, 1-loss):
            for j in (-1, 1):
                g.line([(-19, j*11), (19, j*11)], 5, BARK)
            for j in range(-12, 19, 10):
                g.box(j-4, -17, 8, 34, 1, CEDAR)
    if fix:
        with _at(g, 24, -86, alpha=fix):
            g.box(-43, -18, 86, 36, 4, BARK)
            for j in range(-37, 40, 11):
                g.box(j-4, -17, 9, 34, 1, BRASS)
    start = [(-232, 111), (-180, 85), (-154, 28), (-107, 10), (-75, 36)]
    end = [(87, -11), (137, -22), (171, -79), (228, -96)]
    lead = _ease(t, -.07, 1.39)
    tip = _trace(g, start, lead, FIR)
    _trace(g, end, 1, FIR)
    if not fix:
        with _at(g, alpha=1-.66*loss):
            _trace(g, [start[-1], (-7, 36), (54, 34), end[0]], 1, CEDAR)
    if loss and fix < 1:
        with _at(g, -7, 36, .6+.4*loss, alpha=loss*(1-fix)):
            for k in (-1, 1):
                g.line([(-21, k*21), (21, -k*21)], 18, MILK)
                g.line([(-21, k*21), (21, -k*21)], 10, RED)
    if fix:
        p = _ease(t, 4.04, 5.67)
        tip = _trace(g, [start[-1], (-79, -24), (-47, -64), (-21, -86),
                         (64, -86), (93, -65), end[0]], p, RED, 10)
    for x, y in (start[0], end[-1]):
        g.circle(x, y, 16, MILK)
        g.circle(x, y, 12, RED)
        g.circle(x, y, 5, PAPER)
    _shape(g, BARK, [folds[i] for i in (1, 2, 5, 6)], alpha=.10)
    for i in (1, 2):
        g.line([folds[i], folds[7-i]], 3, MILK, .85)
    if not old and (t < 1.59 or 4.04 < t < 5.9):
        a = 1-_ease(t, 1.33, 1.59) if t < 1.59 else _ease(t, 4.04, 4.24)*(1-_ease(t, 5.67, 5.9))
        with _at(g, *tip, alpha=a):
            _pencil(g, 0, 0, -.55, .95)


def _gitea(g, t):
    both = _ease(t, 6.02, 6.94)
    _shadow(g, 500, 885-39*both, 375, 59)
    if both:
        with _at(g, 503-185*both, 694-23*both-44*sin(pi*both),
                 .74-.09*both, -.42+.32*both, both):
            _map(g, t, True)
    with _at(g, 502+139*both, 703+46*both, 1.11-.36*both,
             -.05+.09*both+.023*sin(11*t)*exp(-3*abs(t-7.4))):
        _map(g, t)


def _waves(g, x, y, size, t, dark=SEA):
    with _at(g, x, y, size):
        _shadow(g, 0, 0, 262, 23)
        for i in range(3):
            f = (t*.59+i/3) % 1
            w = 139+134*f
            _oval(g, 0, 8*f, w, 13+21*f, None, dark, 8, sin(pi*f)*.9)
            _oval(g, 0, 8*f-2, w, 13+21*f, None, MILK, 3.5, sin(pi*f)*.94)


def _boat(g, fold=1):
    """Creases are shared by the printed sheet, the sketch and the home movie."""
    h = 57*fold
    peak = -73-44*fold
    side = 174+26*(1-fold)
    _shape(g, _wash(0, 99, MILK, 'f5cea2'), [(-side, -27), (0, peak),
           (side, -27), (114, 55), (-114, 55)], INK, 4)
    _shape(g, 'c39064', [(-side, -27), (side, -27), (0, 38)])
    _shape(g, MILK, [(-114, 54), (0, peak), (115, 54)], BARK, 2)
    _shape(g, 'd3bc9f', [(0, peak), (0, 54), (114, 54)])
    _shape(g, _wash(35, 60, PAPER, MILK, 'f2c78e'),
           [(-side, -27), (0, -23+h), (side, -27), (114, 55), (-114, 55)], INK, 4)
    _shape(g, 'd9b694', [(0, -23+h), (side, -27), (114, 55), (0, 55)])
    _shape(g, RED, [(-side+10, -13), (0, -10+h), (side-10, -13),
                    (side-20, 0), (0, 2+h*.87), (-side+20, 0)])
    g.line([(0, -23+h), (0, 53)], 2, MILK)
    g.line([(-side+3, -27), (0, -23+h), (side-3, -27)], 4, MILK)


def _lake(g, t, old=False):
    """Two banks bracket the same sunset in the sketches, TV and journal."""
    sky = _wash(0, 125, 'efa270' if old else '6abfce', 'ffe1aa', MILK)
    _shape(g, sky, [(-252, -132), (252, -132), (252, 22), (-252, 22)])
    g.circle(87, -51, 53, 'fff3b1')
    for i in range(2):
        with _at(g, -75+i*42+6*sin(t*.5), -79-18*i, .77-i*.23):
            _shape(g, None, [(-20, -6), (-10, -6, -4, -4, 0, 3),
                             (3, -4, 11, -8, 20, -9)], INK, 4)
    _shape(g, '719b91' if not old else 'b77c59',
           [(-252, -52), (-131, -64), (-45, -23), (16, -50),
            (68, -15), (194, -71), (252, -65), (252, 16), (-252, 16)])
    _shape(g, _wash(0, 116, 'f7d798' if old else MINT, '6dbabb', FIR),
           [(-252, 6), (252, 6), (252, 135), (-252, 135)])
    for side in (-1, 1):
        with _at(g, 0, 0):
            g.c.scale(side, 1)
            _shape(g, FIR, [(66, 7), (148, -1, 172, -40, 252, -42), (252, 17)])
            for j in range(8):
                _pine(g, 108+j*21, 7-j*4, .19+.065*j+.15*sin(j*13+side), FIR)
    for j in range(24):
        x = (j*113 % 462)-231 + 8*sin(2*t+j)
        y = 19+(j*37 % 109)
        g.line([(x-13, y), (x+14, y)], 2.6, MILK, .51)
    for j in range(10):
        y = 13+j*11
        x = 87+11*sin(t*2+j*17)
        g.line([(x-29+j*2, y), (x+32-j*2, y)], 5, 'ffe492', .7-.05*j)


def _reeds(g, progress):
    for j in range(6):
        x = 26*sin(j*7)
        y = 102-16*j
        g.line([(x-119+j*9, y), (x+119-j*9, y)], 3, SEA, .64)
    for i, (x, top, lean) in enumerate([(-97, -76, -24), (61, -67, 34), (-7, -88, -22),
                                        (-52, -32, 13), (35, -101, 22), (117, -18, 20)]):
        p = _ease(progress, (i-3)/3, (i-2)/3)
        if not p:
            break
        with _at(g, x, 78, 1, lean/200):
            _shape(g, FIR, [(0, 0), (-42, -29, -36, -74, -57, -98),
                            (-9, -59, -26, -50, 0, 0)])
            _shape(g, SEA, [(0, 0), (28, -56, 54, -73, 58, -73),
                            (26, -56, 43, -16, 0, 0)])
            y = (top-78)*p
            g.line([(0, 0), (0, y)], 5, FIR)
            g.line([(0, y), (0, y+44*p)], 15, BARK)
            g.line([(-4, y), (-4, y+38*p)], 4, BRASS)
            if p < 1:
                _pencil(g, 0, y, -.32, 1)


def _sketch(g, j):
    g.box(-159, -128, 318, 256, 6, (MILK, 'f1ce95', PAPER)[j])
    if j == 0:
        with _at(g, 0, 0, .57):
            _lake(g, 0)
        g.line([(-143, 98), (-54, 98)], 6, SEA)
    elif j == 1:
        with _at(g, -6, 4, .84):
            _reeds(g, 1)
    else:
        _oval(g, 0, 62, 137, 15, None, SEA, 5)
        with _at(g, 0, 19, .77, -.07):
            _boat(g)


def _syncthing(g, t):
    close = _ease(t, 2.68, 3.64)
    _shadow(g, 500, 895, 363, 31)
    if close < 1:
        with _at(g, 489-133*close, 696+33*close, 1.29-.52*close, -.126-.23*close, 1-close):
            g.box(-201, -139, 421, 306, 9, BARK)
            g.box(-202, -144, 416, 301, 7, 'deac73')
            g.box(-202, -152, 416, 300, 5, MILK)
            for j in range(-4, 5):
                g.circle(-179, j*30, 6, BARK)
                g.line([(-211, j*30), (-179, j*30)], 5, BRASS)
            _reeds(g, min(1, .032+t*.411))
    if close:
        with _at(g, 502, 704+54*(1-close), .81+.19*close, alpha=close):
            g.box(-337, -185, 674, 357, 29, INK)
            g.box(-335, -189, 670, 357, 28, 'bdd7d6')
            g.box(-329, -183, 658, 350, 25, INK)
            g.box(-310, -159, 620, 306, 12, '225154')
            g.circle(0, -171, 4, MINT)
            g.box(-376, 166, 752, 15, 6, PAPER)
            _shape(g, '779d9e', [(-375, 178), (375, 178), (361, 199), (-361, 199)], INK)
            g.box(-65, 166, 130, 11, 5, '779d9e')
            for j, cue in enumerate((4.07, 5.23, 6.54)):
                x = (j-1)*197
                p = _ease(t, cue-.43, cue)
                g.box(x-88, -92, 176, 143, 6, INK, .53)
                if p:
                    y = -20-109*(1-p)-8*sin(pi*_ease(t, cue, cue+.32))
                    with _at(g, x+45*(1-p), y, .55+.09*sin(p*pi), .31*(1-p), p):
                        _sketch(g, j)
                    with _at(g, x, 97, alpha=_ease(t, cue, cue+.22)):
                        g.circle(0, 0, 19, MINT)
                        g.line([(-9, -1), (-2, 6), (10, -7)], 5, FIR)


def _drop(g, x, y, size):
    with _at(g, x, y, size):
        _shape(g, _wash(11, 12, MILK, 'a3ede8', SEA, MINT),
               [(0, -26), (1, -17, 16, -5, 16, 4), (16, 26, -16, 26, -16, 4),
                (-16, -5, -1, -17, 0, -26)], FIR, 1.8)
        _oval(g, -6, 2, 4, 7, MILK)


def _open_webui(g, t):
    print_out = _ease(t, 3.63, 4.55)
    first = _ease(t, 4.94, 5.63)
    second = _ease(t, 5.9, 6.55)
    if print_out < 1:
        with _at(g, 502, 694, 1-.22*print_out, alpha=1-print_out):
            # Small round window, with beads of rain joining the running drop.
            g.circle(0, 0, 206, BARK)
            g.circle(0, -3, 201, BRASS)
            g.circle(0, -3, 190, PAPER)
            g.c.arc(0, -3, 184, 0, tau)
            g.c.clip()
            g.c.scale(1.47, 1.47)
            _lake(g, t)
            g.box(-145, -146, 290, 292, 0, '498698', .52)
            for j in range(21):
                x = -125+(j*83)%250
                y = -155+(j*71+t*(17+j%5*6))%310
                g.line([(x, y-18), (x, y)], 2, MILK, .4)
                _drop(g, x, y, .22+.16*(j%3))
            y = -87+76*_ease(t, .01, 1.79)+91*_ease(t, 1.89, 3.31)
            g.line([(-16, -114), (-16, y)], 10, MILK, .25)
            _drop(g, -16, y, 1.12+.39*_ease(t, 1.7, 1.9))
    if 3.32 < t < 5.63:
        with _at(g, 502, 560-45*first, alpha=_ease(t, 3.32, 3.65)*(1-first)):
            g.box(-253, -55, 506, 120, 25, INK)
            g.box(-252, -59, 504, 100, 24, 'afd3c9')
            g.box(-221, -2, 442, 36, 9, FIR)
            g.circle(209, -27, 9, SEA)
            for j in range(3):
                g.circle(-209+j*25, -27, 6, FIR)
    if print_out and first < 1:
        with _at(g, 502, 577+129*print_out+34*first, 1, .038*sin(pi*print_out)):
            g.c.rectangle(-218, -129*print_out, 436, 258*print_out)
            g.c.clip()
            g.c.translate(0, -129*(1-print_out))
            w, h = 199, 127-24*first
            _shape(g, PAPER, [(-w, -h+first*120), (-w*(1-first), -h), (w*(1-first), -h),
                              (w, -h+120*first), (w-80*first, h-62*first),
                              (-w+80*first, h-62*first)], BARK)
            for side in (-1, 1):
                _shape(g, MILK, [(0, -h), (w*side, -h+120*first),
                                 (w*side*(1-first), -h+120*first)])
            with _at(g, 0, -12, .71, alpha=1-_ease(t, 4.94, 5.25)):
                _boat(g)
                for x in (-17, 0, 17):
                    g.circle(x, 101, 4, SEA)
    if first:
        bob = sin((t-6.55)*3.34)
        x = 502+42*second*sin(t-6.55)
        y = 717+45*second+7*second*bob
        _waves(g, x, y+76, 1.2*first, t)
        with _at(g, x, y, 1.02+.43*second, .078*second*bob, _ease(t, 5.22, 5.5)):
            _boat(g, second)
        if 7.14 < t < 7.61:
            _drop(g, 755, 501+338*_ease(t, 7.14, 7.61), .94)
        if t >= 7.61:
            q = _ease(t, 7.61, 8.48)
            _oval(g, 755, 839, 1+124*q, 1+29*q, None, MILK, 5, 1-q)
            for k in (-1, 0, 1):
                g.circle(755+66*k*q, 839-(76-31*abs(k))*sin(q*pi), 7, MINT, 1-q)


def _canoe(g, x, y, s):
    with _at(g, x, y, s):
        _shape(g, _wash(0, 32, 'f98943', RED, '923523'),
               [(-162, -38), (-110, -10, 98, -10, 162, -38),
                (124, 46, -124, 46, -162, -38)], BARK, 5)
        _shape(g, None, [(-159, -38), (-110, -10, 98, -10, 159, -38)], PAPER, 7)
        with _at(g, 0, -14, 1, -.46):
            g.line([(-55, 0), (78, 0)], 10, BARK)
            g.line([(-102, 0), (-53, 0)], 24, BRASS)
            g.line([(-102, -6), (-52, -6)], 5, PAPER)


def _jellyfin(g, t):
    now = _ease(t, 4.89, 5.51)
    start = _ease(t, 1.55, 1.91)
    with _at(g, 503, 690, 1.04+.19*now):
        if now < 1:
            with _at(g, alpha=1-now):
                _shadow(g, 0, 193, 318, 21)
                for k in (-1, 1):
                    g.line([(202*k, 143), (233*k, 194)], 20, BARK)
                g.box(-305, -176, 610, 360, 39, BARK)
                g.box(-305, -185, 610, 359, 39, BRASS)
                g.box(-299, -179, 598, 347, 35, CEDAR)
                g.box(-281, -160, 562, 309, 26, INK)
                for k in (-1, 1):
                    for i in range(6):
                        g.box(266*k-5, -102+i*37, 10, 18, 3, FIR)
        # Keep the far shore pinned while the projector gate gives way to the present.
        rx, ry = 247+3*now, 128+2*now
        with _at(g):
            with _at(g):
                g.c.scale(rx, ry)
                r = .12+.88*now
                for i, (dx, dy) in enumerate(((1, -1), (1, 1), (-1, 1), (-1, -1))):
                    g.c.arc(dx*(1-r), dy*(1-r), r, (i-1)*pi/2, i*pi/2)
                g.c.close_path()
            g.ink(PAPER)
            g.c.set_line_width(7)
            g.c.stroke_preserve()
            g.c.clip()
            if now < 1:
                _lake(g, t, True)
            if now:
                with _at(g, alpha=now):
                    _lake(g, t)
            x = -109+_ease(t, 1.57, 7.87)*213
            if now < 1:
                with _at(g, alpha=1-now):
                    _waves(g, x-7, 80, .59, t)
                    _canoe(g, x, 57+3*sin(t*3), .79)
                g.box(-252, -135, 504, 270, 0, PAPER, (.07+.06*sin(77*t))*(1-now))
                if 2.14 < t < 4.89:
                    for i in range(2):
                        g.line([(-175+i*361+sin(t*72), -128), (-177+i*361, 128)],
                               1.4, PAPER, .25+.23*sin(59*t))
            if start < 1:
                g.box(-252, -135, 504, 270, 0, INK, .32*(1-start))
                g.circle(0, 0, 46, INK, .82*(1-start))
                _shape(g, MILK, [(-12, -24), (24, 0), (-12, 24)], alpha=1-start)
            if now:
                with _at(g, x, 61+4*sin(t*3), .36+.21*(1-now), .08*sin(t*3), now):
                    _waves(g, -15, 57, 1, t)
                    _boat(g)


def _paddle(g, t):
    _waves(g, 0, 0, .35, t)
    _shape(g, RED, [(-96, 0), (-51, -44, 52, -44, 96, 0),
                    (52, 44, -51, 44, -96, 0)], BARK, 4)
    _shape(g, BARK, [(-77, 0), (-39, -30, 40, -30, 77, 0),
                     (40, 30, -39, 30, -77, 0)], BRASS)
    for x in (-37, 37):
        g.line([(x, -18), (x, 18)], 8, BRASS)
    with _at(g, 0, 0, 1, .86+.56*sin(t*4.36)):
        g.line([(0, -58), (0, 58)], 6, PAPER)
        for side in (-1, 1):
            g.line([(0, 48*side), (0, 74*side)], 15, HONEY)
            g.line([(-3, 48*side), (-3, 74*side)], 3, PAPER)


def _shore(g):
    coast = [(-293, -33), (-202, -72, -124, 48, -33, -42),
             (38, -109, 73, -107, 100, -70), (143, -14, 232, -4, 193, -92),
             (237, -113, 261, -76, 293, -64)]
    _shape(g, _wash(0, 123, SEA, '7aceca', FIR), coast+[(293, 145), (-293, 145)])
    _shape(g, None, coast, MILK, 10)
    for x, y, s in [(-253, -56, .58), (-202, -40, .89), (-141, -27, .49),
                    (-83, -40, .77), (115, -87, .44), (155, -53, .75), (252, -98, .4)]:
        _pine(g, x, y, s)
    for i in range(14):
        x, y = (83*i)%515-260, 26+(53*i)%107
        g.line([(x, y), (x+24, y)], 3, MILK, .53)
    for x in (-151, -122):
        g.line([(x, -25), (x, 38)], 7, BARK)
    for j in range(6):
        g.box(-158, -30+11*j, 44, 9, 2, BRASS)
    for x in (-151, -122):
        g.circle(x, 29, 4, BARK)


def _adventurelog(g, t):
    book = _ease(t, 2.97, 3.77)
    page = _ease(t, 4.76, 5.43)
    with _at(g, 499, 703, 1.06-.05*book, -.06+.09*book):
        _shadow(g, 0, 174, 342, 41)
        if book:
            with _at(g, alpha=book):
                g.box(-334, -186, 668, 394, 18, INK)
                g.box(-331, -190, 662, 390, 16, FIR)
                g.box(-316, -179, 632, 364, 12, BRASS)
                g.box(-316, -183, 632, 360, 11, MILK)
                _shape(g, RED, [(245, 145), (284, 145), (284, 218),
                                (265, 202), (245, 218)])
        g.box(-297, -148, 594, 297, 4, 'd2e3b9')
        _shore(g)
        if book < 1:
            with _at(g, -164+98*_ease(t, 0, 3.37), 83-15*sin(t*1.67),
                     1, -.16+.12*cos(t*1.8), 1-book):
                _paddle(g, t)
        if book:
            with _at(g, alpha=book):
                g.box(-6, -180, 12, 357, 2, BARK, .13)
                g.line([(0, -180), (0, 177)], 3, BARK, .33)
                route = [(-260, 113), (-198, 78), (-139, 60), (-77, 78),
                         (-8, 58), (47, 15), (110, 17), (172, -4)]
                p = (2*_ease(t, 3.67, 4.48)+5*_ease(t, 5.15, 6.23))/7
                x, y = _trace(g, route, p, RED, 8)
                g.circle(-260, 113, 12, MILK)
                g.circle(-260, 113, 8, RED)
                _waves(g, x, y, .24, t)
                g.circle(x, y, 10, MILK)
                if 0 < page < 1:
                    edge = 311*cos(pi*page)
                    lift = 27*sin(pi*page)
                    _shape(g, MILK, [(0, -181), (edge, -181-lift), (edge, 175-lift),
                                    (0, 175)], BRASS, 2, .92*sin(pi*page))
        pin = _ease(t, 5.89, 6.23)
        if pin:
            with _at(g, 172, -4-60*(1-pin)-7*sin(pi*_ease(t, 6.23, 6.59)),
                     .69+.31*pin, alpha=pin):
                _shape(g, RED, [(0, 0), (-9, -23, -45, -45, -45, -77),
                                (-45, -137, 45, -137, 45, -77),
                                (45, -45, 9, -23, 0, 0)], MILK, 5)
                g.circle(0, -78, 33, PAPER)
                _pine(g, 0, -54, .49)


_SCENES = {
    'immich': _immich, 'navidrome': _navidrome, 'grocy': _grocy,
    'tandoor': _tandoor, 'gitea': _gitea, 'syncthing': _syncthing,
    'open-webui': _open_webui, 'jellyfin': _jellyfin, 'adventurelog': _adventurelog,
}


def draw(g, t):
    """Paint the current Lake Cabin insert without changing the compositor state."""
    scene = _SCENES.get(g.story.get('app'))
    if not scene or g.story.get('house', 'lakecabin') != 'lakecabin' or not 0 <= t < 9:
        return
    c = g.c
    # Cairo save/restore excludes the path. Keep the caller's pending strokes intact.
    path = c.copy_path()
    c.new_path()
    try:
        with _at(g):
            c.rectangle(95, 450, 815, 510)
            c.clip()
            c.set_line_join(cairo.LINE_JOIN_ROUND)
            c.set_line_cap(cairo.LINE_CAP_ROUND)
            c.set_dash([])
            scene(g, t)
    finally:
        c.new_path()
        c.append_path(path)
