"""The harbour of Cleat: a scale model seen from straight above, and every boat on its own with its shadow.
All boats look to the east and the sun stands still, so a boat can be put down anywhere."""
import sys; from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parents[1] / 'scripts'))
from studio import *
OUT = HERE / 'img'; OUT.mkdir(exist_ok=True)
SUN = (.55, -.62, -.62)

# ---- the plan, in metres: x to the east, y to the north. index.html uses the same numbers ----
W, H, QUAY = 96, 60, 51.5
PIERS = [(50, 3.9, 9.5), (76, 5.2, 13)]            # x of the pier, width of a berth, length of a finger
TOP, LOW = 47.5, 8

def light(fill=1):
    sun(SUN, 4.6, '#fff0dc', 1.2); sky(.62 * fill, rgb('#cfe2f0'))

def hull(L, B, m, deck, top=1.0, full=.5, stern=.72):
    """A boat's body from above: L long, B wide. full is how far back the widest point lies, stern how wide it ends."""
    n = 48; half = []
    for i in range(n + 1):
        t = i / n                                    # 0 = stern, 1 = bow
        if t < full: w = stern + (1 - stern) * math.sin(math.pi / 2 * t / full)
        else: w = max(0, 1 - ((t - full) / (1 - full)) ** 2.3)
        half.append((t * L - L / 2, w * B / 2))
    ring = half + [(x, -y) for x, y in reversed(half)]
    k = len(ring); at = lambda s, z: [(x * (1 - (1 - s) * .35) , y * s, z) for x, y in ring]
    v = at(.78, 0) + at(1, top) + at(.955, top + .05) + at(.93, top - .06)
    mesh('hull', v, [(r * k + i, r * k + (i + 1) % k, (r + 1) * k + (i + 1) % k, (r + 1) * k + i) for r in range(3) for i in range(k)], m, True)
    mesh('deck', at(.94, top - .05), [tuple(range(k))], deck)
    return lambda x: next((b for a, b in half if a >= x), 0)

def boat(kind):
    white, teak = mat('white', '#f3f1ea', .3, coat=.4), mat('teak', '#c08a52', .6, bump=.1, scale=3, vary=.18, stretch=(.6, 14, 1))
    glass, dark, alu = mat('glass', '#14232b', .08, coat=1), mat('dark', '#1b2326', .7), mat('alu', '#d5d8d8', .35, .8)
    def rig(L, x, z, cover, h):
        curve([(x, 0, z), (x, 0, z + h)], .085, alu); curve([(x, 0, z + 1.2), (x - L * .42, 0, z + 1.1)], .07, alu)
        if cover: o = ball(.5, (x - L * .21, 0, z + 1.25), cover, (L * .4, .42, .5))
        for s in (-1, 1): curve([(x, 0, z + h * .72), (x, s * 1.35, z)], .018, alu)
        curve([(x, 0, z + h), (L / 2 - .2, 0, z)], .022, alu); curve([(x, 0, z + h), (-L / 2 + .1, 0, z)], .018, alu)
    if kind == 'yacht':
        hull(11.4, 3.5, white, teak, full=.42); c = mat('cover', '#23446b', .9)
        box((4.6, 2.0, .55), (.6, 0, 1.2), white, .25); box((2.9, 2.06, .2), (.8, 0, 1.28), glass, .06)
        box((2.7, 1.5, .1), (-3.4, 0, .98), dark, .05); box((2.5, .4, .3), (-3.4, .95, 1.1), teak, .04); box((2.5, .4, .3), (-3.4, -.95, 1.1), teak, .04)
        ob = lathe([(.42, 0), (.46, 0), (.46, .05), (.42, .05), (.42, 0)], (-4.2, 0, 1.5), alu); rig(11.4, 1.1, 1.4, c, 11); box((.7, .7, .06), (3.3, 0, 1.0), glass, .03)
    if kind == 'sloop':
        w = mat('wood', '#7c3a1c', .25, coat=.8, bump=.05, scale=3, vary=.25, stretch=(.5, 12, 1)); hull(7.2, 2.3, w, teak, .7, .45, .55)
        box((2.1, 1.25, .4), (.7, 0, .85), w, .12); box((1.2, 1.3, .14), (.75, 0, .9), glass, .04); box((2.2, 1.1, .1), (-1.7, 0, .7), mat('c2', '#b99a74', .8), .04)
        rig(7.2, 1.6, .9, mat('red', '#a8432a', .9), 7.5)
    if kind == 'cruiser':
        hull(13.2, 4.3, white, mat('gel', '#e8e4da', .5), 1.4, .45, .9)
        box((6.4, 3.0, .9), (-.2, 0, 1.8), white, .35); box((1.5, 2.7, .5), (2.75, 0, 1.85), glass, .3, 0); box((4.2, 3.06, .35), (-.4, 0, 1.95), glass, .08); box((4.4, 2.6, .16), (-.7, 0, 2.35), white, .12)
        box((1.8, 3.2, .1), (-5.0, 0, 1.38), teak, .04); box((2.6, 1.7, .12), (4.6, 0, 1.45), mat('pad', '#cdbb9d', .85), .1); box((.9, 1.4, .1), (.2, 0, 2.46), dark, .06)
    if kind == 'fisher':
        o = mat('orange', '#ee5a2b', .4, coat=.4); hull(9.4, 3.4, o, mat('grey', '#9fa7a4', .7), 1.1, .5, .8)
        box((2.1, 2.1, 1.7), (1.3, 0, 2), white, .12); box((.5, 1.9, .5), (2.2, 0, 2.3), glass, .08); box((2.3, 2.3, .1), (1.3, 0, 2.9), mat('roof', '#f7f4ec', .4), .05)
        box((2.4, 1.7, .5), (-2.3, 0, 1.2), mat('crate', '#2b5d63', .7), .06); box((2.0, 1.3, .1), (-2.3, 0, 1.46), dark, .03); curve([(-.2, -.9, 1.2), (-.2, -.9, 4)], .06, dark); curve([(-.2, .9, 1.2), (-.2, .9, 4)], .06, dark); curve([(-.2, -.9, 4), (-.2, .9, 4)], .06, dark)
    if kind == 'barge':
        k = mat('black', '#1f2b2c', .4, coat=.3); hull(12.6, 4.0, k, teak, .9, .5, .7)
        box((4.4, 2.5, .6), (-.6, 0, 1.2), mat('green', '#2f5a48', .5), .08); box((2.2, 2.54, .2), (-.6, 0, 1.3), glass, .03); box((2.4, 1.9, .1), (-4.2, 0, .9), dark, .05)
        rig(12.6, 2.2, 1.2, mat('tan', '#9c4a2a', .95), 11)
        for s in (-1, 1): box((2.0, .16, .5), (.8, s * 2.02, 1.0), mat('lee', '#8c5a30', .5), .06)
    if kind == 'launch':
        hull(6, 2.15, mat('navy', '#1f3a5a', .25, coat=.8), teak, .7, .5, .85)
        box((3.4, 1.45, .1), (-.7, 0, .72), mat('sole', '#d8c7a8', .8), .04); 
        for x in (-2.0, -.5): box((.55, 1.5, .28), (x, 0, .86), mat('seat', '#efe6d4', .8), .1)
        box((.14, 1.5, .5), (.75, 0, 1.0), glass, .03); box((.6, .5, .5), (-2.85, 0, .9), dark, .1)

SIZE = {'yacht': (11.4, 3.5), 'sloop': (7.2, 2.3), 'cruiser': (13.2, 4.3), 'fisher': (9.4, 3.4), 'barge': (12.6, 4.0), 'launch': (6, 2.15)}

def sprite(kind):
    """24 by 12 metres around the boat, 40 pixels a metre; the ground only catches the shadow."""
    start(960, 480, samples=96, clear=True, exposure=-.35); light(); boat(kind)
    g = box((60, 60, .1), (0, 0, -.05), mat('g', '#808080', 1), 0); g.is_shadow_catcher = True
    camera((0, 0, 60), (0, .0001, 0), ortho=24)

def harbour():
    start(2400, 1500, samples=96, exposure=-.35, bounces=5); light()
    cx, cy = W / 2, H / 2
    m = mat('water', '#2b6b6d', .16, bump=.55, scale=1.15, vary=.16, stretch=(1, 1.9, 1)); box((W + 30, H + 30, .1), (cx, cy, -.05), m, 0)
    area((-30, 90, 60), (cx, cy, 0), (60, 60), 30000, '#dff1f2')
    stone, cap, grass = mat('stone', '#cdbfa9', .85, bump=.2, scale=2, vary=.08), mat('cap', '#a99a84', .8, bump=.1, scale=4), mat('grass', '#7f9160', .95, bump=.5, scale=6, vary=.2)
    wood, dark = mat('wood', '#c7a98a', .75, bump=.12, scale=2.2, vary=.16, stretch=(1, 1, 1)), mat('dark', '#4d4238', .8)
    box((W + 30, 24, 1.6), (cx, QUAY + 12, .8), stone, 0); box((W + 30, .8, 1.75), (cx, QUAY + .4, .875), cap, .05)
    box((W + 30, 10, 1.7), (cx, QUAY + 9.6, .87), grass, 0)
    rnd = random.Random(4)
    for x in range(-2, 100, 6): lathe([(0, 1.7), (.22, 1.7), (.18, 2.0), (.3, 2.12), (.3, 2.2), (0, 2.22)], (x + .7, QUAY + .5, 0), dark, 24)
    def pier(x0, x1, y0, y1, along):
        """Planks with a gap, on two beams."""
        n = int((y1 - y0 if along == 'y' else x1 - x0) / .42)
        for i in range(n):
            t = (i + .5) / n; s = ((x1 - x0) - .02, (y1 - y0) / n - .05, .12) if along == 'y' else ((x1 - x0) / n - .05, (y1 - y0) - .02, .12)
            box(s, ((x0 + x1) / 2, y0 + t * (y1 - y0), .75 + rnd.uniform(-.008, .008)) if along == 'y' else (x0 + t * (x1 - x0), (y0 + y1) / 2, .75), wood, 0)
        box((x1 - x0 - .1, y1 - y0 - .1, .3), ((x0 + x1) / 2, (y0 + y1) / 2, .5), dark, 0)
    for px, w, l in PIERS:
        pier(px - 1.1, px + 1.1, LOW - 1, QUAY + .1, 'y')
        n = int((TOP - LOW) / w)
        for i in range(n + 1):
            y = TOP - i * w
            for s in (-1, 1):
                a, b = sorted((px + s * 1.1, px + s * (1.1 + l * .8))); pier(a, b, y - .32, y + .32, 'x')
                lathe([(.2, 0), (.2, 2.1), (0, 2.2)], (px + s * (1.1 + l * .8 + .25), y, 0), dark, 20)
        for i in range(0, n, 2): lathe([(.14, .8), (.14, 1.8), (.2, 1.85), (.2, 2), (0, 2.05)], (px + .85, TOP - (i + .5) * w, 0), mat('post', '#f4f1e8', .5), 20)
    # on the quay: the harbour office, a boat shed, a crane that is only a rail, trees
    def house(x, y, a, b, h, col, turn=0):
        wall, roof = mat('w', '#efe8da', .8), mat('r', col, .75, bump=.25, scale=7, vary=.1, stretch=(9, .4, 1))
        ps = [box((a, b, h), (0, 0, h / 2), wall, .02), mesh('roof', [(-a / 2 - .3, -b / 2 - .3, h), (a / 2 + .3, -b / 2 - .3, h), (a / 2 + .3, 0, h + b * .42), (-a / 2 - .3, 0, h + b * .42), (a / 2 + .3, b / 2 + .3, h), (-a / 2 - .3, b / 2 + .3, h)], [(0, 1, 2, 3), (3, 2, 4, 5), (0, 3, 5), (1, 4, 2)], roof)]
        group(ps, (x, y, 1.6), (0, 0, turn))
    house(58, 56.4, 9, 5, 3, '#e0592f'); house(66.6, 56.6, 5, 4.2, 2.6, '#e0592f'); house(86, 57, 11, 5.2, 4, '#5b6b6e'); house(33, 57.4, 7, 4.4, 2.8, '#5b6b6e', 4)
    leaf = [mat(f'leaf{i}', c, .9, bump=.9, scale=5, vary=.25) for i, c in enumerate(('#5d7a43', '#74904f', '#49683f'))]
    for x, y, r in ((3, 57, 1.7), (8, 58.4, 1.4), (13.5, 57.2, 1.9), (19, 58.5, 1.5), (24, 57, 1.7), (42, 58, 1.6), (47, 57, 1.35), (74, 58, 1.7), (78, 56.6, 1.2), (94, 57.5, 1.6)):
        lf = leaf[rnd.randrange(3)]
        for _ in range(16): a, d = rnd.uniform(0, 6.283), r * rnd.uniform(0, .72); ball(r * rnd.uniform(.32, .55), (x + d * math.cos(a), y + d * math.sin(a), 3.6 + (r - d) * .9), lf, seg=20)
    for x in (28, 38.5, 53, 71): box((1.8, .5, .45), (x, QUAY + 1.9, 1.85), wood, .03)
    camera((cx, cy, 80), (cx, cy + .0001, 0), ortho=W)

if __name__ == '__main__':
    for k in SIZE:
        if not ONLY or k in ONLY: sprite(k); shoot(str(OUT / f'{k}.webp'), 88)
    if not ONLY or 'harbour' in ONLY: harbour(); shoot(str(OUT / 'harbour.webp'), 84)
