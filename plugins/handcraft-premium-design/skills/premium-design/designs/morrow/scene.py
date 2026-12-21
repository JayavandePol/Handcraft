"""The room of Morrow. One camera, one render per light source: the page adds them up."""
import sys; from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parents[1] / 'scripts'))
from studio import *
OUT = HERE / 'img'; OUT.mkdir(exist_ok=True)

GLOW = '#ffbd82'

def room(on, wide, close=None):
    if close: start(1000, 1250, samples=96, exposure=-.1 if 'day' in on else .75)
    else: start(*((2000, 1125) if wide else (900, 1800)), samples=48)
    H = 3.4 if wide else 5.8
    plaster = mat('plaster', '#cfc3b4', .92, bump=.25, scale=7, vary=.05)
    floor = mat('floor', '#8d7a66', .42, bump=.08, scale=5, vary=.12)
    walnut = mat('walnut', '#4a2c1c', .38, bump=.12, scale=9, vary=.35, stretch=(.35, 6, 6), coat=.15)
    brass = mat('brass', '#b08d57', .28, 1)
    steel = mat('steel', '#c9c6c0', .3, 1)
    wool = mat('wool', '#7a2f22', .95, bump=.9, scale=220, sheen=.6, vary=.15)
    cream = mat('cream', '#e6dccb', .8, bump=.3, scale=120)
    stone = mat('stone', '#33423a', .35, bump=.06, scale=12, vary=.4)
    # the shell: back wall at y=0, a deep reveal on the right, a skirting line
    box((9, .2, H), (0, .1, H / 2), plaster, 0); box((9, 9, .1), (0, -4.4, -.05), floor, 0)
    box((.2, 9, H), (3.7, -4.4, H / 2), plaster, 0); box((9, 9, .1), (0, -4.4, H + .05), plaster, 0)
    # left wall with a tall window in it: the sun comes through here
    box((.2, 1.1, H), (-3.6, -.55, H / 2), plaster, 0); box((.2, 6, H), (-3.6, -6.0, H / 2), plaster, 0)
    box((.2, 2, .35), (-3.6, -2.05, .175), plaster, 0); box((.2, 2, H - 3), (-3.6, -2.05, (H + 3) / 2), plaster, 0)
    for y in (-1.75, -2.4): box((.05, .05, 2.7), (-3.58, y, 1.7), walnut, 0)
    box((.05, 2, .05), (-3.58, -2.05, 2.1), walnut, 0)
    # the long low sideboard
    S = 0 if wide else -.05
    box((2.7, .46, .42), (.55 + S, -.32, .43), walnut, .006)
    for x in (-.35, .55, 1.45): box((.004, .01, .40), (x + S, -.552, .43), mat('gap', '#120a06', .9), 0)
    for x in (-.65, 1.75): box((.05, .36, .22), (x + S, -.32, .11), walnut, .004)
    for i, (w, h, c) in enumerate([(.30, .035, '#b5492c'), (.27, .028, '#e3d6bf'), (.24, .04, '#2f3b46')]):
        box((w, .21, h), (1.42 + S + i * .012, -.33, .64 + [.0175, .049, .083][i]), mat(f'book{i}', c, .7), .002, turn=[4, -5, 9][i])
    lathe(smooth([(.05, 0), (.055, .003), (.085, .06), (.09, .12), (.06, .19), (.026, .23), (.024, .30), (.031, .31), (.026, .31), (.02, .3)]), (1.42 + S, -.33, .743), stone)
    # lounge chair: three wool rolls in a bent steel tube
    X, Y = (2.15, -1.55) if wide else (.62, -1.95)
    for sx in (-.36, .36):
        curve([(sx, -.42, .02), (sx, -.42, .3), (sx, -.40, .42), (sx, .1, .30), (sx, .32, .34), (sx, .46, .9), (sx, .5, .98), (sx, .56, .9), (sx, .6, .02), (sx, .3, .012), (sx, -.42, .012)], .013, steel, (X, Y, 0)).rotation_euler[2] = math.radians(-28)
    def roll(y, z, r):
        o = lathe([(0, -.35), (r * .8, -.35), (r * .96, -.335), (r, -.3), (r, .3), (r * .96, .335), (r * .8, .35), (0, .35)], (0, 0, 0), wool, 96)
        o.rotation_euler = (0, math.pi / 2, 0)
        a = math.radians(-28); group([o], (X - math.sin(a) * y, Y + math.cos(a) * y, z), (0, 0, -28))
    roll(-.27, .47, .125); roll(-.02, .43, .125); roll(.22, .42, .12); roll(.36, .64, .115); roll(.43, .87, .11)
    # a round rug
    lathe([(0, .012), (1.42, .012), (1.45, .006), (1.45, 0)], (.9 if wide else .1, -1.9, 0), cream)
    # ---- the three lamps ----
    def opal(name, k):
        lit = name in on
        return mat('opal_' + name, '#f3ece0', .22, coat=.3, emit=k if lit else 0, emit_color=GLOW, edge=.45)
    # Cap: a glass mushroom on the sideboard
    base = (-.28 if wide else -.42, -.34, .64)
    lathe(smooth([(.10, 0), (.105, .008), (.10, .018), (.045, .05), (.034, .12), (.036, .24), (.05, .29)]), base, opal('cap', .7))
    lathe(smooth([(0, .43), (.07, .427), (.13, .405), (.175, .362), (.195, .31), (.198, .285), (.192, .28), (.186, .29), (.165, .35), (.12, .39), (0, .415)]), base, opal('cap', 3.2))
    # Moon: a big globe on a thin pole
    mx, my = (-1.75 if wide else -1.04), -.95
    lathe([(0, 0), (.16, 0), (.165, .006), (.165, .022), (.16, .028), (.012, .03), (.012, 1.36), (.05, 1.365), (.055, 1.40), (0, 1.41)], (mx, my, 0), brass)
    ball(.235, (mx, my, 1.60), opal('moon', 4))
    # Brim: a wide shallow hat that hangs low over the chair
    bx, by, bz = (1.62, -1.35, 1.80) if wide else (.52, -1.3, 1.95)
    lathe([(.03, .10), (.05, .095), (.10, .06), (.40, .005), (.405, 0), (.40, -.002), (.10, .052), (.05, .085), (.03, .088)], (bx, by, bz), mat('brim', '#b9502f', .42, coat=.3))
    curve([(0, 0, .1), (0, 0, 1), (0, 0, 3.9)], .003, mat('cord', '#1d1916', .7), (bx, by, bz))
    ball(.052, (bx, by, bz + .03), opal('brim', 16))
    # ---- light ----
    if 'day' in on: sun((.82, .42, -.42), 5.2, '#ffe9cf', .5); area((-4.6, -2.05, 2.2), (0, -1, 1.2), (2.2, 2.6), 230, '#d6e4ff'); area((0, -8, 2.8), (0, 0, 1), 5, 230, '#f4ece3')
    if 'gold' in on: sun((.86, .30, -.17), 5.0, '#ff8a45', .7); area((-4.6, -2.05, 1.8), (0, -1, 1.2), (2.2, 2.4), 60, '#ffb48a'); area((0, -8, 2.8), (0, 0, 1), 5, 34, '#d39a92')
    if 'dusk' in on: area((-4.4, -2.05, 1.9), (0, -1, .9), (2.2, 2.6), 62, '#3f64b4'); area((0, -8, 2.8), (0, 0, 1), 5, 16, '#46609c')
    if 'cap' in on: bulb((base[0], base[1], base[2] + .33), 9, GLOW, .05)
    if 'moon' in on: bulb((mx, my, 1.60), 0, GLOW)
    if 'brim' in on:
        l = bulb((bx, by, bz - .035), 26, GLOW, .05)
    if close: camera(*CLOSE[close])
    elif wide: camera((.15, -7.2, 1.28), (.15, 0, 1.28), 36)
    else: camera((-.05, -7.2, 2.0), (-.05, 0, 2.0), 40)

CLOSE = {  # from, to, lens, f-stop
    'moon': ((-.85, -3.5, 1.5), (-1.72, -.9, 1.42), 62, .6), 'cap': ((-.95, -1.75, 1.02), (-.25, -.32, .77), 50, .6), 'brim': ((.55, -4.1, 1.42), (1.80, -1.42, 1.28), 50, .8)}
PEAK = {'day': 2.2, 'gold': 2.2, 'dusk': .5, 'cap': 5, 'moon': 5, 'brim': 5}
if __name__ == '__main__':
    for size in ('w', 't'):
        for name in PEAK:
            key = f'{name}-{size}'
            if ONLY and key not in ONLY and name not in ONLY and size not in ONLY: continue
            room([name], size == 'w'); shoot(str(OUT / f'{key}.webp'), 91, linear=PEAK[name])
    for name in CLOSE:      # each lamp from close by, off in the afternoon and on in the evening
        if not ONLY or 'close' in ONLY:
            room(['day'], True, name); shoot(str(OUT / f'{name}-off.webp'), 84)
            room(['dusk', name], True, name); shoot(str(OUT / f'{name}-on.webp'), 84)
