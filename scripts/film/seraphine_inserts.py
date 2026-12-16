"""Seraphine 02–10. Illustrated objects in local story time."""
from contextlib import contextmanager
from math import cos, sin, pi, tau

import cairo


INK, PLUM, VIOLET, LILAC = '191933', '43305d', '74519b', 'dcccff'
PAPER, IVORY, GOLD, ROSE = 'f4dfbb', 'fff8e8', 'ffbf53', 'dc5261'
TEAL, MINT, GREEN = '16626c', '96e4da', '24634b'


def draw(g, t):
    """Draw a deterministic frame, leaving compositor state intact."""
    app = g.story['app']
    if app == 'paperless':
        return
    c = g.c
    box, dot, line = g.box, g.circle, g.line

    def progress(a, b):
        p = max(0, min(1, (t-a)/(b-a)))
        return p*p*(3-2*p)

    @contextmanager
    def pose(x=0, y=0, scale=1, angle=0):
        c.save()
        try:
            c.translate(x, y)
            c.rotate(angle)
            c.scale(scale, scale)
            yield
        finally:
            c.restore()

    def text(s, x, y, size, color=INK, width=600):
        g.label(s, x, y, size, color, width, 'Heavy', True)

    def polygon(color, *pts):
        c.move_to(*pts[0])
        for pt in pts[1:]:
            c.line_to(*pt)
        c.close_path()
        g.ink(color)
        c.fill()

    def oval(x, y, rx, ry, color, alpha=1):
        with pose(x, y):
            c.scale(rx, ry)
            dot(0, 0, 1, color, alpha)

    def ring(x, y, r, w, color, amount=1, start=-pi/2):
        c.new_sub_path()
        c.arc(x, y, r, start, start+tau*amount)
        c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.set_line_width(w)
        g.ink(color)
        c.stroke()

    def card(x, y, w, h, color=IVORY, r=10):
        for i in (3, 7, 12):
            box(x-i, y, w+2*i, h+2*i, r+i, INK, .13)
        box(x, y+6, w, h, r, INK)
        box(x, y, w, h, r, color)
        box(x+5, y+4, w-10, 4, 2, IVORY, .42)

    def ribbon(x, y, w, h, color=ROSE):
        polygon(color, (x-w/2, y), (x+w/2, y), (x+w/2, y+h),
                (x, y+h-w*.32), (x-w/2, y+h))

    def tick(x, y, p):
        if p:
            with pose(x, y, p+.18*sin(pi*p)):
                dot(0, 0, 31, TEAL)
                line([(-15, 0), (-4, 11), (16, -12)], 8, IVORY)

    def book(w, h):
        card(-w-12, -h-10, 2*w+24, 2*h+25, PLUM, 13)
        for side in (-1, 1):
            x = -w if side < 0 else 0
            for i, color in enumerate(('bc996d', PAPER, IVORY)):
                box(x, -h-5*i+10, w, h*2, 7, color)
            for i in range(1, 23):
                box(side*i-1, -h+4, 2, 2*h-9, 0, PLUM, .17*(1-i/23))

    def staff(x, y, w, pulse=0):
        for i in range(5):
            line([(x, y+i*14), (x+w, y+i*14)], 2, PLUM, .8)
        for i, n in enumerate((4, 2, 3, 0, 1, 5, 4, 2)):
            u, v = x+25+(w-50)*i/7, y+7*n+8
            with pose(u, v, 1+pulse*.32 if i == 2 else 1):
                ink = VIOLET if i == 2 and pulse else INK
                line([(10, 0), (10, -44)], 4, ink)
                with pose(angle=-.35):
                    oval(0, 0, 12, 8, ink)

    with pose(502, 695):
        if app == 'homebox':
            open_record = progress(2.96, 4.02)
            slide = progress(4.98, 5.94)
            with pose(-146*open_record, -24*open_record, 1-.33*open_record):
                polygon(INK, (-82, 148), (82, 148), (107, 195), (-107, 195))
                box(-156, 192, 312, 16, 7, PLUM)
                box(-149, 193, 297, 4, 2, LILAC)
                card(-342, -205, 684, 380, '10111f', 15)
                box(-328, -191, 656, 350, 5, '202138')
                with pose():
                    c.rectangle(-328, -191, 656, 350)
                    c.clip()
                    # Sunlit mullions drift in the dark glass.
                    c.translate(32*sin(.56*t), 0)
                    c.transform(cairo.Matrix(1, -.14, -.26, 1, 0, 0))
                    for j in range(4):
                        box(-251+103*j, -206, 93, 235, 0, LILAC, .23)
                        box(-251+103*j, 39, 93, 106, 0, LILAC, .14)
                    box(-381, 90, 586, 91, 32, INK)
                    line([(232, 125), (232, -59)], 8, PAPER, .6)
                    polygon('ad876b', (193, -116), (271, -116), (296, -39), (169, -39))
                dot(300, 167, 4, ROSE if t < 1.65 else MINT)
            if open_record:
                with pose(188, -21+37*(1-open_record), open_record, -.08*(1-slide)):
                    card(-175, -170, 350, 340, LILAC)
                    text('Television', 0, -88, 52)
                    for i, w in enumerate((217, 261, 154)):
                        box(-131, -53+i*32, w, 9, 4, VIOLET, .46)
                    if slide:
                        with pose(0, 110-40*(1-slide), slide, .035):
                            card(-191, -112, 382, 224)
                            text('Warranty', 0, -46, 42, PLUM)
                            text('2028', 0, 54, 107)
                            p = progress(6.8, 7.48)
                            if p:
                                line([(-132+264*i*p/30, 76-7*sin(i*p*.08)+sin(i*p))
                                      for i in range(31)], 8, ROSE)

        elif app == 'habitica':
            load = progress(2.82, 4.84)
            check = progress(5.52, 5.91)
            reward = progress(6.19, 7.32)
            with pose(-185*load, -8*sin(pi*load), 1-.27*load):
                dot(0, 10, 220, INK, .38)
                dot(0, 0, 218, PLUM)
                ring(0, 0, 183, 27, VIOLET)
                ring(0, 0, 183, 27, MINT, .68+.32*check)
                if reward:
                    with pose(0, 52*(1-reward)-38*sin(pi*reward), .7+.3*reward):
                        polygon(GOLD, *((r*sin(i*pi/5), -42-r*cos(i*pi/5))
                                        for i in range(10) for r in [76 if i%2 == 0 else 39]))
                        text('+ XP', 0, 84, 72, IVORY)
            task = progress(3.35, 4.24)
            if task:
                with pose(191, 123, task):
                    card(-184, -55, 368, 110)
                    ring(-133, 0, 25, 5, VIOLET)
                    tick(-133, 0, check)
                    text('Dishwasher', 38, 14, 41, INK, 243)
            with pose(185*load, -80*load-40*sin(pi*load)+6*sin(pi*progress(1.6, 2)),
                      1-.38*load):
                c.scale(1, 1-.25*load)
                for r, color in ((225, PAPER), (219, IVORY), (164, PAPER), (154, 'faedda')):
                    dot(0, 0, r, color)
                ring(0, 0, 205, 5, VIOLET)
                ring(0, 0, 195, 2, GOLD)
                ring(0, 0, 154, 6, IVORY, .37, .36)
                for x, y, r in ((51, 43, 6), (72, 30, 4), (-63, -21, 5), (24, 84, 3)):
                    dot(x, y, r, 'ae6838')

        elif app == 'bookstack':
            manual = progress(3.08, 4.32)
            if manual:
                with pose(scale=manual):
                    book(332, 192)
                    text('Pool timer', -167, -72, 49)
                    for i, w in enumerate((238, 215, 154)):
                        box(-282, -35+26*i, w, 7, 3, PLUM, .37)
                    ribbon(-242, 67, 78, 123, TEAL)
                    text('4', -242, 137, 55, IVORY)
            with pose(164*manual, 0, 1-.34*manual):
                for r, color in ((216, INK), (206, LILAC), (197, PLUM), (146, IVORY)):
                    dot(0, 0, r, color)
                for i in range(48):
                    with pose(angle=tau*i/48):
                        line([(0, -184), (0, -157 if i%4 == 0 else -174)],
                             6 if i%4 == 0 else 3, GOLD if i%4 == 0 else IVORY)
                ring(0, 0, 130, 5, PAPER)
                angle = -.94+.39*progress(0, .5)+.16*progress(1.64, 1.9)+1.44*progress(7.42, 7.86)
                with pose(angle=angle):
                    polygon(ROSE, (-20, -115), (0, -151), (20, -115))
                    box(-29, -104, 58, 208, 24, TEAL)
                    box(-20, -94, 9, 185, 4, MINT)
                    dot(0, 0, 18, GOLD)

            for start in (4.32, 5.56):
                p = progress(start, start+.74)
                if 0 < p < 1:
                    # Lift a thin leaf across the binding, with a moving crease.
                    lift = sin(pi*p)
                    edge = 323*cos(pi*p)
                    with pose():
                        c.move_to(0, -187)
                        c.line_to(edge, -187-30*lift)
                        c.line_to(edge, 177-30*lift)
                        c.line_to(0, 177)
                        c.close_path()
                        g.ink(PAPER, lift)
                        c.fill()
                        line([(edge, -187-30*lift), (edge, 177-30*lift)], 5, PLUM, lift*.32)

        elif app == 'booklore':
            find = progress(4.29, 5.55)
            settle = progress(6.58, 7.08)
            card(-376, 165, 752, 32, '95614a', 7)
            box(-369, 167, 738, 6, 3, PAPER)
            for side in (-1, 1):
                with pose(318*side, 0):
                    for j, color in enumerate((PLUM, VIOLET, TEAL)):
                        x = -57+j*39
                        h = 267+47*(j%2)
                        box(x, 165-h, 37, h, 5, color)
                        for y in (188-h, 203-h, 129):
                            box(x+3, y, 31, 5, 1, GOLD)
            for i in range(2):
                if i and not find:
                    continue
                p = find if i else 1
                lift = (1-settle)*i
                with pose(-124+248*i, -6-41*lift-10*sin(pi*progress(1.5, 2.2))*(1-i),
                          p*(1+.09*lift), -.085*sin(pi*p)):
                    card(-112, -165, 224, 330, TEAL if i else PLUM, 6)
                    box(-102, -161, 6, 319, 3, IVORY, .21)
                    dot(6, -109, 29, GOLD)
                    text(str(i+1), 6, -97, 36)
                    if i:
                        text('Glass', 5, -20, 50, IVORY)
                        text('Lake', 5, 30, 50, IVORY)
                    else:
                        ring(0, -7, 37, 9, IVORY)
                        line([(27, 20), (57, 50)], 10, IVORY)
                    polygon(MINT if i else LILAC, (-91, 93), (-49, 53), (0, 91),
                            (40, 61), (99, 93))
                    for j in range(5):
                        w = 87-13*j
                        line([(-w, 101+9*j), (w, 101+9*j)], 4, GOLD if j == 1 else PAPER)

        elif app == 'audiobookshelf':
            play = progress(2.55, 3.53)
            pool = progress(6.28, 7.31)
            with pose(0, -43*pool, 1-.15*pool):
                book(300, 167)
                if play:
                    with pose(scale=play):
                        text('Chapter 6', 0, -75, 61)
                        text('12:0'+str(max(0, int(t-5.63))), 0, 8, 64, TEAL)
                for side in (-1, 1):
                    for j in range(10):
                        x = side*150
                        w = (103-12*(j%3))*(1-play)
                        if w > 1:
                            line([(x-w, -119+j*27), (x+w, -119+j*27)], 6, PLUM, .34)
                x = -167+91*play+max(0, t-5.63)*5
                if play:
                    line([(-242, 87), (242, 87)], 10, PAPER, play)
                    line([(-242, 87), (x, 87)], 10, TEAL, play)
                    for i in range(43):
                        h = (11+15*sin(i*1.2)**2)*(1+.45*sin(i+t*7)*progress(5.6, 6))
                        line([(-231+i*11, 62), (-231+i*11, 62-h)], 5, TEAL, play)
                ribbon(x, -177+231*play+15*sin(pi*progress(1.5, 2.12)), 61-21*play, 379-318*play)
            if pool:
                for j in range(3):
                    line([(i*8-300, 152+29*j+10*sin(i*.36-3*t+j))
                          for i in range(76)], 13, MINT if j != 1 else TEAL, pool)

        elif app == 'karakeep':
            light = progress(1.65, 1.92)
            link = progress(2.73, 3.65)*(1-progress(5.89, 6.56))
            align = progress(.16, 1.59)-.39*link
            with pose(0, -42*link, 1-.22*link):
                # A brass task lamp and a paper disc on a stick.
                box(-336, 177, 224, 37, 15, INK)
                box(-329, 176, 210, 10, 5, GOLD)
                for w, color in ((34, INK), (18, GOLD)):
                    line([(-225, 179), (-319, -49), (-122, -112)], w, color)
                dot(-319, -49, 29, PLUM)
                dot(-319, -49, 12, GOLD)
                polygon(PLUM, (-149, -139), (-98, -163), (35, -156), (-130, 45))
                for i in range(11):
                    dot(0, -33, 136+8*i, GOLD, .065*light)
                dot(0, -33, 132, GOLD)
                dot(0, -33, 121, IVORY, light)
                with pose(223*(1-align)+31*progress(7, 8.35), -33+43*(1-align)):
                    line([(0, 0), (54, 231)], 14, PAPER)
                    dot(0, 0, 112, INK)
                    dot(-3, -5, 107, PLUM)
                    for x, y, r in ((42, -43, 24), (11, -67, 9), (-46, 38, 17)):
                        dot(x, y, r, VIOLET, .42)
            if link:
                with pose(0, 151, link):
                    card(-269, -70, 538, 140)
                    text('Astronomy', 0, -12, 43, VIOLET)
                    text('Eclipse', 0, 45, 47)
                    ribbon(206, -70, 54, 73+20*progress(4.6, 4.91))

        elif app == 'memos':
            pull = progress(1.42, 3.16)
            dill = progress(5.38, 6.62)
            with pose(-71*pull, 0, 1-.15*pull, -.045):
                book(317, 190)
                dot(-161, -36, 104, PAPER)
                dot(-161, -36, 91, 'd37836')
                ring(-161, -36, 62, 7, IVORY, .71, .31)
                for i in range(5):
                    oval(-186+i*12, -33+13*sin(i*4), 12, 6, GREEN)
                for i in range(3):
                    box(-267, 101+19*i, 212-i*25, 6, 2, PLUM, .4)
                for i in range(10):
                    box(48, -138+i*29, 223-16*(i%3), 6, 3, PLUM, .35)
            with pose(200-111*pull, -12, .8+.2*pull, .09-.17*pull):
                with pose():
                    c.rectangle(-218, -211, 438, 52+372*pull)
                    c.clip()
                    card(-202, -204, 404, 406, 'ffe178', 3)
                    box(-201, -202, 402, 51, 1, 'efbc4d')
                    for i in range(3):
                        line([(-175, -45+i*97), (170, -45+i*97)], 2, PLUM, .22)
                    text('Roast garlic', 0, -61, 52)
                    text('Lemon', -50, 33, 54)
                    oval(115, 11, 42, 28, 'f1ae12')
                    oval(111, 6, 31, 19, 'fff459')
                    oval(143, -15, 19, 7, GREEN)
                    if dill:
                        with pose():
                            c.rectangle(-170, 55, 296*dill, 92)
                            c.clip()
                            c.transform(cairo.Matrix(1, 0, -.18, 1, 0, 0))
                            text('Dill', -39, 130, 79, GREEN)
                    polygon('e8b746', (145, 202), (202, 145), (145, 145))
            sprig = progress(6.64, 7.44)
            if sprig:
                with pose(235, 166, sprig, .41+.07*sin(5*t)):
                    line([(0, 9), (0, -134)], 6, GREEN)
                    for side in (-1, 1):
                        for i in range(3):
                            with pose(0, -19-39*i, 1-.14*i, side*.69):
                                line([(0, 0), (0, -83)], 4, GREEN)
                                for j in range(6):
                                    line([(-20, -55-7*j), (0, -17-7*j), (19, -54-7*j)], 3, GREEN)

        elif app == 'miniflux':
            feed = progress(2.56, 3.54)*(1-progress(6.18, 7.29))
            save = progress(4.45, 5.46)

            def chess():
                for i in range(8):
                    for j in range(8):
                        box(-160+i*40, -160+j*40, 40, 40, 0, PAPER if (i+j)%2 else VIOLET)
                c.select_font_face('DejaVu Sans')
                c.set_font_size(39)
                for i, j, piece in [(5, 0, '♚'), (6, 1, '♟'), (7, 1, '♟'), (3, 3, '♛'),
                                    (2, 1, '♜'), (4, 6, '♚'), (3, 5, '♟')]:
                    g.ink(INK if j < 3 else IVORY)
                    c.move_to(-158+i*40, -126+j*40)
                    c.show_text(piece)

            with pose(-211*feed, -13*sin(pi*progress(1.52, 2.23)), 1-.28*feed):
                dot(0, 8, 229, INK, .36)
                dot(0, 0, 224, IVORY)
                ring(0, 0, 208, 4, GOLD)
                ring(184, 0, 58, 35, PAPER)
                ring(184, -6, 58, 27, IVORY)
                dot(0, 7, 181, PAPER)
                dot(0, 0, 173, IVORY)
                dot(0, 0, 154, '50271e')
                with pose(angle=-.28+.06*sin(3*t)):
                    c.arc(0, 0, 147, 0, tau)
                    c.clip()
                    c.push_group()
                    chess()
                    c.pop_group_to_source()
                    c.paint_with_alpha(.67*(1-progress(6.05, 7.23)))
                ring(0, 0, 141, 6, PAPER, .24, 3.28)
                for i in range(3):
                    p = progress(6.1+.28*i, 7.39+.28*i)
                    if 0 < p < 1:
                        ring(0, 0, 12+116*p, 5*(1-p), GOLD)
            if feed:
                with pose(154, 0, feed, .035):
                    card(-213, -213, 426, 426)
                    text('Sunday puzzle', -28, -142, 40, INK, 292)
                    with pose(0, 40, .92):
                        chess()
                    ribbon(165, -213, 56, 54+80*save, ROSE if save else LILAC)
                    tick(165, -144, save)

        elif app == 'baikal':
            turn = progress(1.77, 2.82)
            with pose(0, -64*turn, 1-.21*turn, -.045*(1-turn)):
                book(339, 188)
                for side in (-1, 1):
                    for i in range(3):
                        pulse = sum(sin(pi*progress(a, a+.44)) for a in (.02, .61, 7.54))
                        staff(side*170-133, -133+108*i, 266, pulse)
            if turn:
                for i in range(2):
                    p = progress(4.23+i*1.03, 5.27+i*.76)
                    chime = progress(5.36+i*.74, 5.88+i*.74)
                    with pose((i*2-1)*181, 57-12*sin(pi*chime), turn):
                        card(-161, -142, 322, 284)
                        box(-161, -142, 322, 83, 10, PLUM if not i else TEAL)
                        for x in (-110, 110):
                            box(x-8, -161, 16, 45, 7, GOLD)
                        text('Friday', 0, -83, 43, IVORY)
                        with pose():
                            c.rectangle(-147, -49, 294, 98)
                            c.clip()
                            for j in range(2):
                                text(f'{5+j*2} PM', 0, 29+(j-p)*113, 73)
                        text('Recital', -23, 105, 41, PLUM)
                        tick(95, 90, chime)
