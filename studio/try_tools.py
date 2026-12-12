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
        if want('watchkeep'): go('watchkeep'); print(t('[data-bake=tiles]')); print(t('[data-bake=note]')); g.click('#range [data-r="30"]'); print('30d', t('[data-bake=tiles]'), '|', t('[data-bake=note]')); g.click('#chan [data-c=trading]'); print('trading', t('#week-sub'), '|', t('#chans')); hover('#heat', .95, .8); print('tip', t('#tip')); g.click('summary'); print('table', t('#htable tr:nth-child(6)')); [print('strict', v, t('#sout'), '|', t('[data-bake=score]')) for v in (1, 3, 5) if slide('#strict', v) is None]; slide('#strict', 3); [g.uncheck(f'.rules input[value={r}]') for r in ('links', 'invites', 'caps', 'mentions', 'repeats')]; print('no rules', t('[data-bake=score]')); g.check('.rules input[value=links]'); print('links only', t('[data-bake=score]'), '|', t('#msgs li:nth-child(7) .v')); g.locator('#week').screenshot(path=O + f'watchkeep-{w}.png')
        if want('headroom'): go('headroom'); print(t('h1'), '|', t('.state'), '|', t('#ifsay')); [print('out', v, t('h1'), '|', t('.state'), '|', t('#ifsay')) for v in (10, 20, 40) if slide('#out', v) is None]; slide('#out', 0); hover('#bsvg', .3, .5); print('btip', t('#btip')); g.click('#inc li:nth-child(2) button'); print('sel rect', g.locator('#bsvg rect').count()); g.click('#inc li:nth-child(2) button'); print('unsel', g.locator('#bsvg rect').count()); g.click('#reg [data-r=ap]'); g.click('#pc [data-p="99"]'); print(t('#latsub'), '|', t('#eps')); hover('#lsvg', .14, .5); print('ltip', t('#ltip')); g.click('#reg [data-r=eu]'); g.click('#pc [data-p="50"]'); print(t('#latsub')); g.locator('.budget').screenshot(path=O + f'headroom-{w}.png')
        print('page errors:', err)
