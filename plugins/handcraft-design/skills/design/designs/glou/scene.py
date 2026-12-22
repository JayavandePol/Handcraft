"""The set of Glou: four rooms of one colour, open at the front, that stand side by side.
Each picture ends in the middle of a wall, so the four join without a seam.
Labels first:  node labels.mjs <labels>    then  LABELS=<labels> python scene.py"""
import sys, os; from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parents[1] / 'scripts'))
from studio import *
OUT = HERE / 'img'; OUT.mkdir(exist_ok=True)
LABELS = Path(os.environ.get('LABELS', HERE / 'labels'))
W, H, D, T = .48, .30, .30, .006        # one room, and half a wall
R = .0265                                # a slim 250 ml can

def can(x, y, z=0, label='cherry', turn=0, lie=None, wet=False, plain=None, big=1.34):
    alu = bpy.data.materials.get('alu') or mat('alu', '#d9dadb', .24, 1)
    m = plain or mat('label', '#ffffff', .3, .25, coat=.5, image=LABELS / f'{label}.png')
    parts = [lathe([(R, .0095), (R, .1215)], (0, 0, 0), m, 160, uvz=(.0095, .1215)),
             lathe([(0, .006), (.016, .005), (.0195, .0005), (.0215, .0005), (.0245, .005), (R, .0095)], (0, 0, 0), alu),
             lathe([(R, .1215), (.0262, .1235), (.0232, .1295), (.0232, .1312), (.0243, .1322), (.0243, .1335), (.0232, .134), (.0222, .1335), (.0218, .1295), (.0208, .1285), (0, .1285)], (0, 0, 0), alu)]
    tab = box((.011, .020, .0012), (0, -.002, .1305), alu, .0005); parts.append(tab)
    if wet:
        w = mat('drop', '#ffffff', .02, glass=1, ior=1.33); rnd = random.Random(7)
        for _ in range(230):
            a, h, r = rnd.uniform(math.pi, 2 * math.pi), rnd.uniform(.014, .119), rnd.choice([.0005, .0007, .0007, .001, .0014])
            d = ball(r, (R * math.cos(a), R * math.sin(a), h), w, (1, 1, rnd.uniform(1, 1.35)), 16); parts.append(d)
    # the word faces u=.25, which is +y: turn it to the camera
    if lie is None: g = group(parts, (x, y, z), (0, 0, 180 + turn))
    else: g = group([group(parts, (0, 0, 0), (0, 0, turn))], (x, y, z + R * big), (90, 0, lie))
    g.scale = (big,) * 3
    return g

def fruit(r, at, m, dent=.12, long=1, nip=0, seg=128):
    """A round fruit: dent pulls the top in, long stretches it, nip gives a lemon its tips."""
    p = []
    for i in range(65):
        a = math.pi * i / 64; c = math.cos(a)
        z = -c * r * long; q = r * math.sin(a)
        if nip and abs(c) > .8: k = (abs(c) - .8) / .2; z += math.copysign(nip * r * k * k, -c); q *= 1 - .18 * k
        if not nip and c < -.72: z -= dent * r * ((-c - .72) / .28) ** 1.5
        p.append((max(q, 0), z))
    return lathe(p, at, m, seg)

def tilt(ob, x, y, z=0): ob.rotation_euler = tuple(map(math.radians, (x, y, z))); return ob

def arch(x, y, w, h, d, m):
    """A solid block with a round top."""
    n = 40; pts = [(-w / 2, 0)] + [(-w / 2 * math.cos(math.pi * i / n), h - w / 2 + w / 2 * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(w / 2, 0)]
    k = len(pts); v = [(px, 0, pz) for px, pz in pts] + [(px, d, pz) for px, pz in pts]
    return mesh('arch', v, [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, i + k, (i + 1) % k + k, (i + 1) % k) for i in range(k)], m, at=(x, y, 0))

def room(name):
    wall, deep, pale = {'orange': ('#f58a4b', '#e4572a', '#ffc79c'), 'cherry': ('#e8566a', '#b81a38', '#ffb3b8'), 'lemon': ('#f7d648', '#e3a914', '#fff0a3'), 'plum': ('#8f76cf', '#54379b', '#cdbdf5')}[name]
    start(1920, 1200, samples=96, exposure=-.6 if name == 'lemon' else -.85, look='AgX - Medium High Contrast')
    p, q, l = mat('wall', wall, .85, bump=.05, scale=90), mat('deep', deep, .75, bump=.05, scale=90), mat('pale', pale, .8, bump=.05, scale=90)
    box((W, D, .02), (0, D / 2, -.01 ), p, 0); box((W, .02, H), (0, D + .01, H / 2), p, 0); box((W, D, .02), (0, D / 2, H + .01), p, 0)
    for s in (-1, 1): box((T, D, H), (s * (W / 2 - T / 2), D / 2, H / 2), p, 0)
    if name == 'orange':
        sk = mat('skin', '#ee6a1f', .42, bump=.22, scale=520, sss=.15, coat=.1, vary=.08)
        arch(.055, .21, .18, .27, .09, q)
        box((.15, .09, .026), (.055, .125, .013), l, .002); can(.055, .125, .026, 'orange', turn=-14, wet=True)
        fruit(.041, (-.075, .135, .041), sk); fruit(.036, (-.155, .185, .036), sk)
        half = lathe([(0, -.04)] + [(.04 * math.sin(math.pi / 2 * i / 32), -.04 * math.cos(math.pi / 2 * i / 32)) for i in range(33)], (0, 0, 0), sk)
        cut = mat('cut', '#ffffff', .25, image=LABELS / 'cut-orange.png', coat=.5)
        n = 96; disc = mesh('d', [(.04 * math.cos(6.28319 * i / n), .04 * math.sin(6.28319 * i / n), 0) for i in range(n)], [tuple(range(n))], cut, uv=lambda po, vi: (.5 + .5 * math.cos(6.28319 * vi / n), .5 + .5 * math.sin(6.28319 * vi / n)))
        group([half, disc], (.165, .105, .0365), (68, 0, -16))
        box((.10, .06, .012), (-.17, .06, .006), l, .002, turn=12)
    if name == 'cherry':
        sk, st = mat('skin', '#8f0d22', .12, coat=1, sss=.1, vary=.2, scale=20), mat('stem', '#5d6b26', .5)
        lathe([(0, 0), (.095, 0), (.095, .03), (0, .03)], (.055, .13, 0), l, 160, crisp=True); lathe([(0, .03), (.065, .03), (.065, .05), (0, .05)], (.055, .13, 0), q, 160, crisp=True)
        can(.055, .13, .05, 'cherry', turn=-10, wet=True)
        for x, y, r in ((-.115, .15, .046), (-.045, .215, .04)): fruit(r, (x, y, r), sk, dent=-.22)
        curve([(-.115, .15, .083), (-.112, .152, .13), (-.085, .17, .19), (-.03, .19, .235)], .0021, st); curve([(-.045, .215, .072), (-.045, .213, .12), (-.045, .2, .18), (-.03, .19, .235)], .0021, st)
        box((.012, .008, .006), (-.03, .19, .236), st, .002)
        for x, y, r in ((.17, .085, .014), (.196, .11, .014), (-.18, .07, .014)): fruit(r, (x, y, r), sk, dent=-.22); curve([(x, y, 2 * r - .003), (x + .004, y, 2 * r + .016), (x + .014, y + .01, 2 * r + .03)], .0008, st)
        ring = lathe([(.075, 0), (.095, 0), (.095, .03), (.075, .03), (.075, 0)], (.055, .275, .17), q, 160, crisp=True); tilt(ring, 90, 0)
    if name == 'lemon':
        sk = mat('skin', '#f2c40f', .36, bump=.22, scale=460, sss=.15, coat=.15)
        for i in range(5): box((.16, .045, .024 * (i + 1)), (-.135, .115 + .036 * i, .012 * (i + 1)), l if i % 2 else q, .0015)
        lathe([(0, 0), (.058, 0), (.058, .022), (0, .022)], (.055, .11, 0), l, 160, crisp=True); can(.055, .11, .022, 'lemon', turn=-12, wet=True)
        for x, y, z, r, a in ((-.135, .118, .024, .025, 24), (-.12, .19, .072, .028, -28), (.165, .085, 0, .032, 25)): tilt(fruit(r, (x, y, z + r * .98), sk, long=1.12, nip=.4), 0, 80, a)
        can(.165, .22, 0, 'lemon', turn=60, lie=72)
        lathe([(0, 0), (.062, 0), (.062, .004), (0, .004)], (.12, .296, .185), l, 160, crisp=True).rotation_euler[0] = math.radians(90)
    if name == 'plum':
        sk = mat('skin', '#3a1c56', .5, sheen=.22, coat=.2, vary=.35, scale=16)
        arch(-.09, .24, .11, .20, .06, q); arch(.055, .21, .125, .27, .09, l); arch(.19, .24, .10, .15, .06, q)
        box((.30, .10, .018), (.055, .125, .009), q, .002); can(.055, .12, .018, 'plum', turn=-14, wet=True)
        for x, y, z, r in ((-.055, .125, .018, .03), (-.145, .105, 0, .033), (.15, .115, .018, .026), (-.112, .065, 0, .022)): tilt(fruit(r, (x, y, z + r), sk, long=1.06), 18, 24)
    sky(.35, rgb(pale))
    area((.0, -.45, .52), (0, .16, .06), (.5, .35), 5.2, '#fff6ea')
    area((-.5, -.75, .55), (.03, .14, .06), .05, 13, '#fff1de')          # small and hard: the crisp shadow
    area((.42, -.35, .12), (.055, .12, .08), (.05, .4), 1.6, '#ffffff')    # a strip that draws the edge of the can
    lens = 50; camera((0, -lens * W / 36, H / 2), (0, 1, H / 2), lens, fstop=5.6 * .4, focus=(0, .11, H / 2))

def bare(shade):
    """The can alone, straight on, for turning in the page. White label = the shading, black label = only the shine."""
    start(420, 1050, samples=96, clear=True, look='None').view_settings.view_transform = 'Standard'
    can(0, 0, 0, big=1, plain=mat('blank', '#ffffff' if shade else '#000000', .3, 0, coat=.5))
    sky(.22); area((-.3, -.5, .3), (0, 0, .07), (.15, .5), 1.5); area((.35, -.3, .12), (0, 0, .07), (.06, .5), 1.1); area((0, -.6, .5), (0, 0, .07), .4, .6)
    camera((0, -1, .067), (0, 0, .067), ortho=.1375)

if __name__ == '__main__':
    for n in ('orange', 'cherry', 'lemon', 'plum'):
        if not ONLY or n in ONLY: room(n); shoot(str(OUT / f'{n}.webp'), 86, grade=(1.1, 1.14, .6) if n == 'lemon' else None)
    for n in ('white', 'black'):
        if not ONLY or n in ONLY: bare(n == 'white'); shoot(str(OUT / f'can-{n}.webp'), 90)
