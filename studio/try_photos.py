"""Click, type and drag through the photo-led designs and print what happens: try_photos.py <base url> [slug ...]"""
from browser import *

B = sys.argv[1] + '/plugins/design/skills/design/designs/'
ONLY = sys.argv[2:]; want = lambda s: not ONLY or s in ONLY
O = str(ROOT / '.look') + '/'; os.makedirs(O, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(channel=CHANNEL, args=GPU)
    for w, h in ((1440, 900), (390, 844)):
        g = b.new_page(viewport={'width': w, 'height': h}); err = []; g.on('pageerror', lambda e: err.append(str(e)))
        t = lambda s: g.inner_text(s).replace('\n', ' | ')
        def go(s): g.goto(B + s + '/'); g.wait_for_load_state('networkidle'); print(f'\n{w} {s}')
        def slide(s, v): g.eval_on_selector(s, f'e => {{ e.value = {v}; e.dispatchEvent(new Event("input", {{ bubbles: true }})) }}')
        if want('petal'): go('petal'); g.check('[name=w][value="1"]', force=True); print(t('#bunch')); g.wait_for_timeout(700); g.locator('#pick').screenshot(path=O + f'petal-pick-{w}.png'); g.fill('#text', 'Happy birthday, old man'); g.fill('#from', 'All of us'); print(t('#ttext'), '/', t('#tfrom')); g.click('#form button'); print(t('#err')); g.fill('#code', '1012 AB'); g.click('#form button'); print(t('#err'))
        if want('lido'): go('lido'); g.click('.lane >> nth=2'); print(t('#say')); slide('#hour', 20); g.click('.lane >> nth=0'); print(t('#say')); slide('#hour', 21); g.click('.lane >> nth=3'); print(t('#say')); g.click('#pause'); print(t('#pause')); g.click('#book'); print(t('#say')); g.locator('#lanes').screenshot(path=O + f'lido-lanes-{w}.png')
        if want('blackbox'): go('blackbox'); g.click('.night >> nth=2'); [g.click('#more') for _ in range(9)]; print(t('#say')); g.click('.night >> nth=0'); g.click('#less'); print(t('#say')); print('sold out disabled:', g.is_disabled('.night >> nth=1')); slide('#beam', 70); g.locator('#lamp').scroll_into_view_if_needed(); g.wait_for_timeout(400); g.locator('#lamp').screenshot(path=O + f'lamp-{w}.png')
        if want('foghorn'): go('foghorn'); g.click('.floor >> nth=5'); g.wait_for_timeout(600); print(t('#told'), t('#lv')); g.select_option('#nights', '3'); print(t('#sum')); g.click('#form .btn'); print(t('#sum')); g.locator('#rooms').screenshot(path=O + f'rooms-{w}.png')
        if want('wheel'): go('wheel'); [(g.click(f'.dot >> nth={i}'), print(t('#gname'), '/', t('#gtemp'))) for i in range(4)]; g.wait_for_timeout(600); g.locator('#glaze').screenshot(path=O + f'glaze-{w}.png'); g.click('.g >> nth=2'); print(t('#say')); print('full disabled:', g.is_disabled('.g >> nth=1')); g.click('#go'); print(t('#say'))
        if want('heat'): go('heat'); g.locator('#hit').scroll_into_view_if_needed(); g.click('#hit'); g.click('#hit'); print(t('#word')); g.click('#hit'); g.wait_for_selector('#start[data-s=go]', timeout=8000); g.click('#hit'); print(t('#word'), t('#tip')); slide('#sl', 21); print(t('.track .me')); slide('#sl', 50); print(t('.track .me'), t('#min'))
        if want('lens'): go('lens'); g.mouse.move(w * .3, 300); g.wait_for_timeout(200); g.screenshot(path=O + f'glass-{w}.png'); slide('#str', 9); print(t('#dio'), t('#note')); g.locator('#chart').screenshot(path=O + f'chart-{w}.png'); [(g.click(f'#shapes button >> nth={i}'), print(t('#fn'), '/', t('#fp'))) for i in range(4)]; g.click('#go'); print(t('#said')); g.click('#when button >> nth=3'); print(t('#said'))
        if want('shade'): go('shade'); slide('#t', 8); print(t('#clock'), t('#five')); g.click('#room button >> nth=0'); g.click('#room button >> nth=3'); print(t('#say')); g.click('#room button >> nth=0'); print(t('#say')); g.click('#go'); print(t('#say'))
        if want('crust'): go('crust'); slide('#at', 0); print(t('#clock'), t('#say')); slide('#at', 16); print(t('#clock'), t('#say')); [g.click('[data-k="0"][data-d="1"]') for _ in range(9)]; g.click('[data-k="4"][data-d="1"]'); print(t('#say')); [g.click('[data-k="0"][data-d="-1"]') for _ in range(9)]; print(t('#say')); g.click('#go'); print(t('#say')); g.locator('#oven').screenshot(path=O + f'crust-oven-{w}.png')
        if want('roast'): go('roast'); slide('#t', 0); print(t('#tag'), '/', t('#pick'), '/', t('#sum'), 'disabled:', g.is_disabled('#go')); slide('#t', 135); print(t('#tag')); bx = g.locator('#field').bounding_box(); g.mouse.move(bx['x'] + bx['width'] * .7, bx['y'] + 200); g.mouse.down(); g.mouse.move(bx['x'] + bx['width'] * .2, bx['y'] + 220, steps=5); g.mouse.up(); print('dragged:', t('#stage'), t('#when')); g.screenshot(path=O + f'roast-drag-{w}.png'); slide('#t', 90); g.click('.bean >> nth=1'); print('kenya disabled:', g.is_disabled('.bean >> nth=3')); g.check('[name=g][value="Ground for espresso"]', force=True); g.click('.size button >> nth=1'); print(t('#sum')); g.click('#go'); print(t('#sum'))
        print('page errors:', err)
    b.close()
