"""Click, type and drag through the dashboards and product pages and print what happens: try_tools.py <base url> [slug ...]"""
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
        def hover(s, fx, fy=.5): q = g.locator(s); q.scroll_into_view_if_needed(); g.wait_for_timeout(300); r = q.bounding_box(); g.mouse.move(r['x'] + r['width'] * fx, r['y'] + r['height'] * fy)
        if want('tally'): go('tally'); print(t('h1'), '|', t('.hero')); print(t('#rows')); g.click('#months [data-i="0"]'); print('Dec', t('h1'), t('.hero')); print(t('#rows')); g.click('#plans [data-p=starter]'); print('starter', t('.hero'), '|', t('[data-bake=tiles]'), '|', g.locator('.mix i.dim').count(), 'dimmed'); print(t('#list')); hover('#line', .5, .5); print('tip', t('#tip')); g.mouse.click(*[v for v in (lambda r: (r['x'] + r['width'] * .97, r['y'] + r['height'] * .5))(g.locator('#line').bounding_box())]); print('clicked end', t('h1')); g.click('summary'); print('table rows', g.locator('#year tr').count(), t('#year tr:last-child')); g.click('#plans [data-p=all]'); g.locator('#ledger').screenshot(path=O + f'tally-{w}.png')
        print('page errors:', err)
