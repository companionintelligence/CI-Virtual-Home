"""Aurora guest stories. All motion is keyed to seconds from the first frame."""

from contextlib import contextmanager
from math import cos, pi, sin, tau

import cairo

__all__ = ['draw']

_NIGHT, _BLUE, _ICE = '0d293c', '216083', 'a1e6ff'
_PAPER, _WHITE, _GOLD = 'fff2d9', 'fffffa', 'ffc267'
_SEA, _MINT, _PINK = '14726f', '93efd6', 'ff8979'


def _ease(t, a, b):
    x = max(0, min(1, (t-a)/(b-a)))
    return x*x*(3-2*x)


@contextmanager
def _at(g, x, y, angle=0, scale=1):
    g.c.save()
    try:
        g.c.translate(x, y)
        g.c.rotate(angle)
        g.c.scale(scale, scale)
        yield
    finally:
        g.c.restore()


def _type(g, s, x, y, size, color=_NIGHT):
    g.label(s, x, y, size, color, center=True)


def _poly(g, points, color, alpha=1):
    c = g.c
    c.move_to(*points[0])
    for pt in points[1:]:
        c.line_to(*pt)
    c.close_path()
    g.ink(color, alpha)
    c.fill()


def _arc(g, x, y, r, a, b, width, color, alpha=1):
    g.c.new_sub_path()
    g.c.arc(x, y, r, a, b)
    g.c.set_line_cap(cairo.LINE_CAP_ROUND)
    g.c.set_line_width(width)
    g.ink(color, alpha)
    g.c.stroke()


def _paper(g, x, y, w, h, color=_PAPER, r=9):
    for d, opacity in ((12, .14), (7, .25), (3, .35)):
        g.box(x+d*.35, y+d, w, h, r, '031728', opacity)
    g.box(x, y, w, h, r, color)
    g.line([(x+r, y+2), (x+w-r, y+2)], 3, _WHITE, .42)


def _check(g, x, y, size=1, color=_SEA):
    with _at(g, x, y, scale=size):
        g.line([(-16, 0), (-5, 11), (17, -13)], 8, color)


def _bowl(g, x, y, r, full=False):
    g.circle(x+2, y+5, r+1, _NIGHT, .43)
    g.circle(x, y, r, _WHITE)
    g.circle(x, y, r*.77, 'bfdadf')
    g.circle(x, y+2, r*.69, _GOLD if full else _PAPER)
    if full:
        for i in range(11):
            a = i*2.4
            g.circle(x+cos(a)*r*.47, y+sin(a)*r*.47, r*.09, _PAPER)
        g.line([(x-6, y+4), (x+4, y-5)], 6, _SEA)


def _juniper(g, t):
    pull = _ease(t, 1.85, 3.38)
    stamp = _ease(t, 5.15, 5.36)
    if pull:
        with _at(g, 500, 705, scale=.45+.55*pull):
            _paper(g, -385, -165, 770, 330, _SEA, 60)
            g.box(-375, -155, 750, 310, 52, _NIGHT, .27)
            for i in range(12):
                for side in (-1, 1):
                    place = _ease(t, 5.45+i*.11+(side+1)*.09, 5.87+i*.11+(side+1)*.09)
                    if place:
                        _bowl(g, -330+i*60, side*(120+48*(1-place)), 25*place)
            _type(g, 'Juniper', 159, -17, 49, _PAPER)
            if stamp:
                with _at(g, 160, 35, -.06, 1.28-.28*stamp):
                    _paper(g, -128, -30, 256, 60, _MINT, 7)
                    _check(g, -94, 0, .8)
                    _type(g, 'Confirmed', 23, 12, 34, _SEA)
    with _at(g, 500-155*pull, 683+22*pull+24*(1-_ease(t, 0, .32)),
             -.055*(1-pull), 1.25-.55*pull):
        _poly(g, [(-181, -100), (177, -100), (216, 86), (145, 86)], 'b99c77')
        _paper(g, -194, -100, 374, 200)
        g.line([(-163, 70), (148, 70)], 3, _GOLD)
        _type(g, 'Lena', -7, 41, 78)
        for d in (-1, 1):
            g.line([(0, -44), (d*55, -61)], 3, _SEA)
            for i in (1, 2, 3):
                with _at(g, d*14*i, -43-4*i, d*.65):
                    g.box(-5, -18, 10, 20, 5, _SEA)
        g.circle(0, -49, 8, _GOLD)


def _packet(g, t):
    stack = _ease(t, 4.86, 5.96)
    for i, (name, color) in enumerate(zip(('Menu', 'Map', 'Seating'), (_GOLD, _ICE, _MINT))):
        land = _ease(t, i*.38, i*.38+.45)
        if not land:
            continue
        x = 495+(i-1)*(222-203*stack)
        y = 674+abs(i-1)*27*(1-stack)-32*(1-land)
        with _at(g, x, y, (i-1)*.12*(1-stack)-.1*(1-land), .86+.14*land):
            _paper(g, -136, -170, 272, 344, (_PAPER, 'eaf7ff', _WHITE)[i])
            tab = -94+i*88
            g.box(tab-37, 159, 74, 59, 10, color)
            _type(g, str(i+1), tab, 202, 35)
            _type(g, name, 0, -97, 43)
            g.line([(-82, -71), (82, -71)], 5, color)
            if i == 0:
                _bowl(g, 0, 20, 56, True)
                for x0 in (-75, 75):
                    g.line([(x0, -18), (x0, 66)], 7, _BLUE)
                g.box(65, -31, 20, 41, 10, _BLUE)
                for k in (-1, 1):
                    g.line([(-75+9*k, -30), (-75+9*k, -4), (-75, 2)], 5, _BLUE)
            elif i == 1:
                for k in range(3):
                    g.line([(-90, -20+k*65), (86, -40+k*65)], 13, 'c2dee6')
                g.line([(-83, 110), (-38, 39), (41, 29), (56, -3)], 9, _SEA)
                g.circle(56, -12, 22, _PINK)
                g.circle(56, -12, 9, _WHITE)
            else:
                for x0 in (-55, 55):
                    for y0 in (-2, 99):
                        g.circle(x0, y0, 29, _SEA)
                        for k in range(6):
                            g.circle(x0+40*cos(k*tau/6), y0+40*sin(k*tau/6), 7, _BLUE)
    clip = _ease(t, 5.89, 6.12)
    if clip:
        with _at(g, 495, 507-25*(1-clip)):
            _arc(g, 0, -13, 20, pi, tau, 6, _GOLD)
            _paper(g, -45, -10, 90, 40, _NIGHT, 5)
            g.line([(-29, 0), (29, 0)], 4, _GOLD)


def _risotto(g, t):
    double = _ease(t, 3.63, 4.5)
    for side in (-1, 1):
        for i in range(4):
            move = 1 if side < 0 else _ease(t, (.05, .49, 1.15, 1.71)[i],
                                            (.05, .49, 1.15, 1.71)[i]+.57)
            if move:
                with _at(g, 242+i*171, 680+side*(158+50*(1-move)), .12*(1-move), .72+.28*move):
                    _paper(g, -55, -39, 110, 78, _BLUE, 20)
                    g.box(-50, side*31-8, 100, 16, 8, _ICE)
    _paper(g, 152, 535, 692, 290, 'bd8053', 48)
    g.box(161, 541, 674, 271, 42, 'edb77e')
    for side in (-1, 1):
        for i in range(4):
            fill = _ease(t, 4.55+i*.29+(side+1)*.69, 4.92+i*.29+(side+1)*.69)
            if side < 0 or fill:
                _bowl(g, 242+i*171, 680+side*84, 43 if side < 0 else 43*fill, fill > .5)
    with _at(g, 498, 680, scale=1-.05*sin(pi*double)):
        _paper(g, -219, -42, 438, 84, _NIGHT, 18)
        _type(g, 'Risotto', -114, 14, 40, _WHITE)
        _type(g, '8 servings' if double > .5 else '4 servings', 79, 14, 39, _MINT)


def _split(g, t):
    for i, color in enumerate((_ICE, _PINK, _MINT, _GOLD)):
        x = 227+183*i
        share = _ease(t, 5.66+i*.16, 6.28+i*.16)
        y = 737-125*(1-_ease(t, .72, 1.86))+8*sin(4*t+i)*(1-share)
        with _at(g, x, y, (i-1.5)*.065):
            _paper(g, -75, -87, 150, 226, color, 21)
            g.box(-75, -17, 150, 156, 18, _NIGHT, .14)
            _paper(g, -75, -88, 150, 117, color, 16)
            for dy in (-66, -53, 98, 111):
                g.line([(-72, dy), (72, dy)], 6, _WHITE, .8)
            if share:
                with _at(g, 0, 14-77*(1-share), scale=.65+.35*share):
                    g.circle(1, 7, 59, _NIGHT, .3)
                    g.circle(0, 0, 59, _NIGHT)
                    _type(g, '$20', 0, 14, 42, _WHITE)
    for i, (item, amount) in enumerate((('Food', '$64'), ('Drinks', '$16'))):
        drop = _ease(t, 1.69+i*.95, 2.21+i*.95)
        if drop:
            with _at(g, 355+287*i, 561-36*(1-drop), (2*i-1)*(.07+.15*(1-drop)),
                     .68+.32*drop):
                _paper(g, -119, -69, 238, 138, _WHITE, 4)
                for j in range(12):
                    x = -119+19.8*j
                    _poly(g, [(x, 68), (x+10, 78), (x+20, 68)], _WHITE)
                _type(g, item, 0, -19, 33, _BLUE)
                g.line([(-88, -6), (88, -6)], 2, _ICE)
                _type(g, amount, 0, 49, 53)


def _signup(g, t):
    with _at(g, 282, 675):
        g.circle(2, 9, 163, _NIGHT, .45)
        g.circle(0, 0, 163, _GOLD)
        g.circle(0, 0, 152, _NIGHT)
        g.circle(0, 0, 143, _PAPER)
        for k in range(12):
            with _at(g, 0, 0, k*pi/6):
                g.line([(0, -130), (0, -113)], 8, _BLUE)
        with _at(g, 0, 0, -.045+.005*t):
            g.line([(0, 0), (0, 72)], 14, _NIGHT)
        with _at(g, 0, 0, -.43+.42*_ease(t, 0, 8)):
            g.line([(0, 0), (0, -101)], 9, _NIGHT)
        with _at(g, 0, 0, int(t)*tau/60+2):
            g.line([(0, 21), (0, -109)], 4, _PINK)
        g.circle(0, 0, 12, _NIGHT)
    shake = sum(sin((t-a)*49)*max(0, 1-(t-a)*3) for a in (1.57, 1.87) if t>a)
    with _at(g, 680+10*shake, 675):
        _paper(g, -193, -151, 386, 302, _NIGHT, 29)
        if 3.6 <= t < 6.26:
            _type(g, '−   disabled', 0, -75, 39, _PINK)
            _type(g, '+   enabled', 0, -16, 39, _MINT)
            g.line([(-151, 15), (151, 15)], 3, _BLUE)
            state = 'Patch' if t < 4.42 else 'Reviewed' if t < 5.43 else 'Merged'
            _type(g, state, 0, 92, 44, _WHITE)
        else:
            g.circle(-113, -83, 19, _ICE)
            g.box(-146, -57, 66, 29, 14, _ICE)
            for dy, w in ((-86, 188), (-50, 137)):
                g.box(-44, dy, w, 12, 6, _WHITE, .78)
            press = _ease(t, 6.81, 6.91)-_ease(t, 6.91, 7.11)
            broken = t < 3.6 and (1.57 < t < 1.76 or t > 1.87)
            with _at(g, 0, 59, scale=1-.1*press):
                g.box(-150, -48, 300, 96, 21, _PINK if broken else _MINT if t>7.55 else _ICE)
                _type(g, 'Joined' if t > 7.55 else 'Sign up', 0, 15, 43)
                if broken:
                    _type(g, '!', 114, 15, 42)
                if t > 7.55:
                    _check(g, 111, 0)


def _hours(g, t):
    design = _ease(t, 3.18, 4.92)
    calls = _ease(t, 5.48, 7.44)
    with _at(g, 318, 704):
        g.circle(0, 10, 197, _NIGHT, .37)
        g.circle(0, 0, 197, _NIGHT)
        _arc(g, 0, 0, 160, 0, tau, 42, _BLUE)
        start = -pi/2
        for p, span, color in ((design, tau*2/3, _ICE), (calls, tau/3, _GOLD)):
            if p:
                _arc(g, 0, 0, 160, start, start+span*p, 42, color)
            start += span
        for i in range(6):
            with _at(g, 0, 0, i*tau/6):
                g.line([(0, -137), (0, -183)], 5, _NIGHT)
        angle = (-1.73*(1-_ease(t, 0, 3.18)) + tau*(2*design+calls)/3)
        with _at(g, 0, 0, angle):
            _poly(g, [(-7, 0), (-19, -175), (16, -175), (7, 0)], '000c17', .52*(1-calls))
            g.line([(0, 0), (0, -127)], 8, _WHITE, 1-calls)
        if calls == 1:
            _type(g, '6h', 0, 30, 91, _WHITE)
        else:
            g.circle(0, 0, 16, _GOLD)
    g.line([(738, 863), (835, 655), (695, 529)], 26, _NIGHT)
    g.line([(738, 863), (835, 655), (695, 529)], 11, _ICE)
    g.circle(835, 655, 19, _GOLD)
    _paper(g, 637, 853, 202, 35, _NIGHT, 16)
    with _at(g, 687, 534, .99-.28*_ease(t, 0, 3.18)):
        _poly(g, [(-75, 78), (75, 78), (109, 263), (-244, 312)], _GOLD, .18)
        g.circle(0, 83, 34, _PAPER)
        _poly(g, [(-40, -23), (40, -23), (85, 84), (-85, 84)], _BLUE)
        g.line([(-83, 84), (83, 84)], 10, _GOLD)
    for i, (p, s, color) in enumerate(((design, 'Design  4h', _ICE), (calls, 'Calls  2h', _GOLD))):
        if p:
            y = 687+i*93+18*(1-p)
            _paper(g, 554, y-45, 276, 77, color, 17)
            _type(g, s, 692, y+8, 39)


def _pool(g, t, rain=False):
    _paper(g, 121, 729, 758, 176, _BLUE, 47)
    g.box(130, 737, 740, 154, 43, '2e9cba')
    for i in range(7):
        g.line([(155+j*13, 752+20*i+5*sin(.6*j+t*3+i)) for j in range(54)], 3, _ICE, .38)
    if rain:
        for i in range(33):
            x = 167+(i*107)%662
            y = 755+i*37%121
            p = (t*1.7+i*.37)%1
            a = 1-_ease(t, 3, 5)
            if p < .64:
                dy = (p-.64)*425
                g.line([(x-dy*.14, y+dy), (x-dy*.14+5, y+dy-33)], 5, _WHITE, .9*a)
            else:
                with _at(g, x, y):
                    g.c.scale(1, .35)
                    _arc(g, 0, 0, 105*(p-.64), 0, tau, 5, _WHITE, a*(1-p)/.36)


def _calendars(g, t):
    _pool(g, t, True)
    for i, x in enumerate((315, 686)):
        arrive = _ease(t, .6+i*4.37, 1.43+i*4.37)
        if not arrive:
            continue
        flip = _ease(t, 4.02+i*1.95, 4.89+i*1.95)
        with _at(g, x+(1-i)*180*(1-_ease(t, 4.3, 5.4)), 637+72*(1-arrive),
                 scale=.65+.35*arrive):
            _paper(g, -157, -124, 314, 265, _WHITE, 21)
            g.box(-157, -124, 314, 75, 19, _NIGHT)
            g.box(-157, -73, 314, 23, 0, _NIGHT)
            for dx in (-92, 92):
                g.line([(dx, -143), (dx, -101)], 14, _GOLD)
            with _at(g, 0, -50):
                g.c.scale(1, max(.025, abs(1-2*flip)))
                g.box(-154, 0, 308, 186, 15, _MINT if flip>.5 else _PAPER)
                _type(g, 'Sunday' if flip>.5 else 'Saturday', 0, 65, 46)
                _type(g, '2 PM', 0, 148, 72, _SEA if flip>.5 else _BLUE)
            if flip == 1:
                _check(g, 0, -88, 1, _MINT)


def _rsvp(g, t):
    # A note travels along the two links while the prep board stays in view.
    _paper(g, 267, 799, 466, 100, 'cf8951', 39)
    for i in range(8):
        x = 314+41*i
        g.circle(x, 848+7*sin(i*5), 30, _PINK if i<4 else _SEA)
        g.circle(x, 848+7*sin(i*5), 19, _GOLD if i<4 else _MINT)
    chop = max(0, 1-min(abs(t-.07), abs(t-2.92))*3)
    with _at(g, 593, 800-30*(1-chop), -.13*(1-chop)):
        _poly(g, [(-176, -17), (8, -17), (8, 34), (-126, 34)], _WHITE)
        g.box(0, -17, 132, 34, 12, _NIGHT)
        g.circle(101, 0, 6, _GOLD)
    for i, (a, b) in enumerate(((1.51, 3.57), (4.25, 6.04))):
        x = 258+242*i
        p = _ease(t, a, b)
        g.line([(x, 630), (x+242, 630)], 15, _NIGHT)
        g.line([(x, 630), (x+242*p, 630)], 7, _MINT)
        if 0 < p < 1:
            g.circle(x+242*p, 630, 15, _GOLD)
    for i, (x, a) in enumerate(((258, 1.51), (500, 3.57), (742, 6.04))):
        p = _ease(t, a, a+.51)
        with _at(g, x, 630-11*sin(pi*p)):
            _paper(g, -102, -116, 204, 232, _PAPER if p else _NIGHT, 29)
            color = _SEA if p else _ICE
            if i == 1:
                for j in range(2+(p>.5)):
                    y = -70+j*39
                    g.circle(-54, y, 9, color)
                    g.line([(-26, y), (58, y)], 10, color)
            else:
                g.box(-68, -74, 136, 95, 10, color)
                g.line([(-61, -65), (0, -16), (61, -65)], 7, _PAPER if p else _BLUE)
                if p:
                    g.circle(48, 7, 29, _GOLD)
                    _check(g, 48, 7, .8, _NIGHT)
            _type(g, ('RSVP', 'Guest +1' if p else 'Guests', 'Cook')[i], 0, 84, 37, color)


def _votes(g, t):
    _pool(g, t)
    last = _ease(t, 5.93, 6.46)
    for i, (day, count) in enumerate((('Fri', 3), ('Sat', 5), ('Sun', 5))):
        x = 265+235*i
        rise = _ease(t, 1.72+i*.7, 2.34+i*.7)
        y = 735-32*count*rise-(46*last if i==2 else 0)
        with _at(g, x, y, .022*sin(t*3+i)):
            _paper(g, -99, -76, 198, 894-y, _NIGHT, 27)
            _type(g, day, 0, -16, 44, _ICE)
            _type(g, str(round(count*rise)+(i==2 and last>.65)), 0, 61, 72, _WHITE)
            for j in range(round(count*rise)):
                g.box(-65, 74+j*26, 130, 17, 8, _ICE)
            if i==2 and last:
                g.box(-65, 204, 130, 17, 8, _GOLD)
                if last==1:
                    g.circle(74, -48, 33, _GOLD)
                    _check(g, 74, -48, 1, _NIGHT)


_SCENES = {2: _juniper, 3: _packet, 4: _risotto, 5: _split, 6: _signup,
           7: _hours, 8: _calendars, 9: _rsvp, 10: _votes}


def draw(g, t):
    """Draw the illustrated action, leaving the pilot and end card untouched."""
    scene = _SCENES.get(g.story['number'])
    if scene and 0 <= t < 9:
        with _at(g, 0, 0):
            scene(g, t)
