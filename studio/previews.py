"""Take the picture of every full design: its first screen and one screen further down.

    npx serve .            (or any web server in the root of the repository)
    python studio/previews.py http://127.0.0.1:3000 [slug ...]

Needs: pip install playwright pillow, and Chrome.
"""
import io
from PIL import Image
from browser import *

DOWN = {'gazette': .66, 'flightdeck': .3, 'passbook': .4, 'reactor': .4, 'whitecube': .175, 'orchard': 1, 'bluenote': .5, 'cabinet': .42, 'selvedge': .47, 'assay': .33, 'tin': .3, 'switchboard': .45, 'mesa': .4, 'petal': .28, 'lido': .42, 'blackbox': .2, 'foghorn': .34, 'wheel': .62, 'heat': .24, 'lens': .5, 'shade': .42, 'crust': .2, 'roast': .2, 'contact': .28, 'crimp': .52, 'scoop': .12, 'curtain': .17, 'quiet': .2, 'swell': .1, 'linework': .08, 'reef': .3, 'fade': .25, 'vintage': .3, 'margin': .25, 'spoke': .35, 'bulb': .3, 'scale': .45, 'paw': .3, 'fetch': .25, 'cleaver': .3, 'bite': .2, 'plan': .3, 'nave': .3, 'stall': .2, 'last': .3, 'comb': .3, 'tally': .3, 'watchkeep': .3, 'headroom': .4, 'standup': .35, 'meter': .3, 'route': .3, 'glasshouse': .3, 'stockroom': .3, 'cohort': .3, 'pitch': .3, 'newsroom': .3, 'envelope': .3, 'smog': .3, 'helpdesk': .3, 'runs': .3, 'tollgate': .3, 'campfire': .3, 'relay': .3, 'pacer': .3, 'endpoint': .3, 'sweep': .3, 'calm': .3, 'splice': .3, 'sprout': .3, 'allclear': .3, 'docket': .3, 'crew': .3, 'brief': .3, 'rapport': .3, 'counter': .3, 'binder': .3, 'fieldset': .3}
base, *only = sys.argv[1:] or ['http://127.0.0.1:3000']

with sync_playwright() as p:
    b = p.chromium.launch(channel=CHANNEL, args=GPU)
    page = b.new_page(viewport={'width': 1440, 'height': 900})
    for slug in only or DOWN:
        page.goto(f'{base}/{DESIGNS.relative_to(ROOT).as_posix()}/{slug}/')
        try: page.wait_for_selector('[data-stage=live]', timeout=15000)
        except Exception: pass
        page.evaluate('document.fonts.ready'); page.wait_for_timeout(1800); shots = [page.screenshot()]
        page.evaluate('f => scrollTo({ top: f * (document.documentElement.scrollHeight - innerHeight), behavior: "instant" })', DOWN[slug]); page.wait_for_timeout(2200); shots.append(page.screenshot())
        out = Image.new('RGB', (1604, 500), '#fff')
        for i, s in enumerate(shots): out.paste(Image.open(io.BytesIO(s)).convert('RGB').resize((800, 500), Image.LANCZOS), (i * 804, 0))
        out.save(DESIGNS / slug / 'preview.webp', quality=82, method=6); print(slug, (DESIGNS / slug / 'preview.webp').stat().st_size // 1024, 'kB')
    b.close()
