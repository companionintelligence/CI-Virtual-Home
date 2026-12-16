"""Paper cutouts and tabletop stories for Villa Mesa Mariposa."""
from contextlib import contextmanager
from math import cos, sin, pi, tau

INK, CLAY, SEA, HONEY, CREAM = '16343a', 'c54127', '08796d', 'ffb948', 'fff3d9'


@contextmanager
def pose(g, x, y, tilt=0, scale=1):
    c = g.c
    c.save()
    c.translate(x, y)
    c.rotate(tilt)
    c.scale(scale, scale)
    yield
    c.restore()


def ease(t):
    x = max(0, min(1, t))
    return x*x*(3-2*x)


def ellipse(g, x, y, rx, ry, tint, alpha=1):
    with pose(g, x, y):
        g.c.scale(rx, ry)
        g.circle(0, 0, 1, tint, alpha)


def card(g, w, h, tint=CREAM):
    for i in range(8, 0, -1):
        g.box(-w/2-i, -h/2+11, w+2*i, h+i*2, 21, '160d08', .059)
    g.box(-w/2, -h/2, w, h, 15, tint)


def flower(g, x, y, t, color=CLAY):
    with pose(g, x, y, .09*sin(t)):
        for i in range(8):
            with pose(g, 0, 0, i*pi/4):
                ellipse(g, 0, -40, 17, 40, color)
        g.circle(0, 0, 23, HONEY)
        g.circle(-5, -6, 7, CREAM)


def butterfly(g, t):
    landed = ease((t-1)/1.5) - ease((t-7)/2)
    with pose(g, 513, 709, -.035):
        card(g, 390, 414)
        g.box(-174, -186, 348, 283, 9, 'fce2bb')
        g.label('Mariposa' if t>=4.1 else 'Butterfly', 0, 167, 57, INK, 326, 'Black', True)
    with pose(g, 510+150*(1-landed)*sin(2.5*t), 632+43*(1-landed)*cos(5*t),
              .16*sin(3*t)*(1-landed)):
        for direction in (-1, 1):
            with pose(g, 0, 0):
                g.c.scale(direction*(.6+.4*landed+.34*(1-landed)*sin(t*19)), 1)
                g.line([(0,-42),(22,-83),(45,-96)], 5, INK)
                g.circle(45,-96,6,INK)
                for x,y,angle,w,h in [(73,57,-.6,52,75),(93,-35,.93,68,117)]:
                    with pose(g,x,y,angle):
                        ellipse(g,0,0,w,h,INK)
                        ellipse(g,0,0,w-12,h-17,CLAY)
                        ellipse(g,0,-10,w*.53,h*.63,HONEY)
                        g.line([(0,-h+5),(0,h-3)],4,INK)
                        for j in range(-2,3):
                            g.circle(j*15,-h+8+j*j*3,4,CREAM)
        ellipse(g,0,2,11,74,INK)


def dinner(g,t):
    for i in range(3):
        appear=ease((t-[0,2.82,3.42][i])/.43)
        if not appear:
            continue
        with pose(g,429,747-i*26-130*(1-appear),0,.64+.36*appear):
            ellipse(g,0,19,224,110,INK,.67)
            ellipse(g,0,11,224,110,SEA)
            ellipse(g,0,0,224,110,CREAM)
            ellipse(g,0,0,169,81,HONEY)
            ellipse(g,0,0,163,75,'f7d8aa')
            for j in range(28):
                ellipse(g,197*cos(j*tau/28),94*sin(j*tau/28),6,4,CLAY)
    with pose(g,754,680,.032):
        g.box(-78,-121,156,288,30,INK,.4)
        level=178*ease((t-5.1)/1.18)
        if level:
            g.box(-68,150-level,136,level+6,min(level/2,18),'ffc55c')
            ellipse(g,0,150-level,68,14,'ffe998')
        for x in (-76,76):
            g.line([(x,-118),(x,135)],6,CREAM)
        g.line([(-54,-74),(-54,57)],8,CREAM,.78)
        ellipse(g,0,-118,80,17,'ffeece')
        ellipse(g,0,-118,74,12,'677f80')
        if 5.1<t<6.27:
            g.line([(26,-239),(23,146-level)],17,'ffce65')


def notes(g,t):
    menu=g.story['app']=='nextcloud'
    turn=ease((t-3.38)/.75)
    with pose(g,435,699,-.13):
        card(g,361,414,SEA)
        g.label('Menu' if menu else 'Guests',0,-82,61,CREAM,310,'Black',True)
        flower(g,-40,39,t,HONEY if menu else CLAY)
    with pose(g,633-68*turn,696-26*sin(turn*pi),.17-.22*turn):
        card(g,354,419)
        if menu:
            g.label('Menu 02' if turn>.5 else 'Menu 01',0,-116,54,INK,310,'Black',True)
            g.label('Vegan' if turn>.5 else 'Supper',0,-38,47,SEA,309,'Bold',True)
            for i,w in enumerate((210,143,192,121)):
                g.box(-118,18+34*i,w+36*turn,8,4,INK,.62)
        else:
            flower(g,0,-65,t)
            g.label('Desert' if t>=4 else 'Reading',0,83,51,INK,302,'Black',True)
            g.label('Bloom' if t>=5.6 else 'notes',0,143,54,SEA,306,'Black',True)


def record(g,t):
    if t<2.5:
        return  # The actual record player fills the opening.
    with pose(g,498,694,0,.5+.5*ease((t-2.5)/.5)):
        for side in [-1,1]:
            with pose(g,side*237,0,side*.06):
                card(g,155,323,'914125')
                for y,r in [(-82,36),(50,66)]:
                    g.circle(0,y,r,INK)
                    g.circle(0,y,r*(.55+.13*sin(t*14-y)),HONEY)
                    g.circle(0,y,r*.3,INK)
        with pose(g,0,0,t*2.34):
            g.circle(0,0,192,INK)
            for r in range(88,190,12):
                g.c.arc(0,0,r,.21,5.86)
                g.c.set_line_width(2)
                g.ink(CREAM,.38)
                g.c.stroke()
            g.circle(0,0,73,HONEY)
            g.c.arc(0,0,73,0,pi)
            g.ink(SEA)
            g.c.fill()
            g.circle(0,-34,20,CREAM)
            g.circle(0,0,9,INK)


def photos(g,t):
    for j in range(3):
        a = ease((t-[0,4.35,6.02][j])/.36)
        if j and not a:
            continue
        with pose(g,469+42*j+169*(1-a),680+12*j,-.15+.115*j,.85+.15*a):
            card(g,402,427)
            if g.stills:
                with pose(g,-181,-194):
                    g.c.rectangle(0,0,362,318)
                    g.c.clip()
                    g.mark(g.stills[j],0,-112,362)
            g.label(g.story['steps'][j],0,182,42,INK,337,'Heavy',True)


def vault(g,t):
    with pose(g,510,686,.11-.16*ease((t-.86)/1.63)):
        card(g,322,479,INK)
        g.box(-146,-215,292,421,22,CREAM)
        g.box(-50,-204,100,14,7,INK)
        for i in range(3):
            g.c.arc(0,-60,42+i*31,-.75*pi,-.25*pi)
            g.c.set_line_width(17)
            g.ink(SEA)
            g.c.stroke()
        g.circle(0,-60,10,SEA)
        g.label('Guest Wi-Fi',0,19,43,INK,270,'Black',True)
        g.box(-126,59,252,72,17,'f1d5a2')
        for i in range(int(8*ease((t-3)/1.08))):
            g.circle(-94+i*27,96,7,INK)
        if t>=5.28:
            g.line([(-22,158),(-6,176),(25,145)],10,SEA)


def herbs(g,t):
    for j,tint in enumerate((SEA,'376d3c')):
        with pose(g,355+j*316,736+j*13):
            for k in range(-2,3):
                angle=k*.42+.057*sin(2*t+j)
                with pose(g,0,6,angle):
                    g.line([(0,0),(0,-206+17*abs(k))],8,tint)
                    for i in range(3):
                        with pose(g,0,-97-46*i+12*abs(k),(-1)**(k+i)*.85):
                            ellipse(g,0,-31,22,48,tint)
                            g.line([(0,6),(0,-64)],3,'9acb6a')
            g.box(-98,-15,196,166,23,'a84525')
            g.box(-115,-25,230,41,12,'ed8557')
            g.label(['Mint','Basil'][j],0,97,43,CREAM,154,'Black',True)
            if (t<5.9)==(j==0):
                for k in range(4):
                    u=(1.27*t+k*.24)%1
                    ellipse(g,100+18*cos(k*7),-265+210*u,9,16,'8ce3fb',sin(pi*u))


def recipe(g,t):
    for j in range(2):
        a=ease((t-2.72)/.62)
        if j and not a:
            continue
        with pose(g,516+(j-.5)*341*a,682+23*j,.064*(1-2*j),1 if not j else a):
            card(g,319,396)
            g.label(('Abuela','Ravi')[j],0,-99,49,INK,275,'Black',True)
            flower(g,0,3,t)
            for i in range(2):
                g.box(-105,114+i*26,211-i*69,8,4,SEA)
    g.circle(514,872,49,SEA)
    g.c.arc(514,899,40,-.8*pi,-.2*pi)
    g.c.set_line_width(15)
    g.ink(CREAM)
    g.c.stroke()


MOTIFS={'libretranslate':butterfly,'homehub':dinner,'obsidian':notes,'nextcloud':notes,
        'mstream':record,'photoprism':photos,'vaultwarden':vault,'donetick':herbs,'jitsi':recipe}


def draw(g,t):
    with pose(g,0,6*sin(2*t)):
        MOTIFS[g.story['app']](g,t)
