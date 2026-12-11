"""Click, type and drag through the designs and print what happens: try.py <base url>

Read the output: it says what each control answered. Page errors are printed at the end of each run.
"""
from browser import *

B = sys.argv[1] + '/plugins/design/skills/design/designs/'
O = str(ROOT / '.look') + '/'; os.makedirs(O, exist_ok=True)

with sync_playwright() as p:
    b=p.chromium.launch(channel=CHANNEL, args=GPU)
    for w,h in((1440,900),(390,844)):
        pg=b.new_page(viewport={'width':w,'height':h}); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
        t=lambda s:pg.locator(s).first.inner_text()
        print('=====',w)
        pg.goto(B+'gazette/'); pg.wait_for_timeout(600); pg.locator('#puzzle input').first.click(); pg.keyboard.type('HEARTEMBERABUSERESINTRENX'); print('wrong:',t('#solved')); pg.keyboard.press('Backspace'); pg.keyboard.type('D'); print('right:',t('#solved')); pg.fill('#ad','Goat, stubborn. Come and see.'); pg.click('[data-way=box]'); print('ad:',t('#count'),t('#price'),pg.locator('#proof').get_attribute('class')); pg.click('#send'); print(t('#sent')); pg.locator('#form button').click(); print('empty form blocked:',t('#thanks')=='')
        print('h1 lines',pg.evaluate("(()=>{const h=document.querySelector('.lead h1'),r=document.createRange();r.selectNodeContents(h);return new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size})()"))
        pg.goto(B+'flightdeck/'); pg.wait_for_timeout(1500); row=lambda:pg.evaluate("[...document.querySelectorAll('#rows .row')].map(r=>[...r.children].map(f=>f.firstChild?.nodeType===3?f.firstChild.data:' ').join('')).join(' | ')"); pg.evaluate("const t=document.querySelector('#t');t.value=560;t.dispatchEvent(new Event('input'))"); pg.wait_for_timeout(1600); print(t('#clock'),row()); pg.screenshot(path=O+f'fd-{w}.jpg',type='jpeg'); pg.click('#play'); pg.wait_for_timeout(1400); print('playing',t('#clock'),t('#play')); pg.click('#play'); c=t('#clock'); pg.wait_for_timeout(700); print('stopped',c==t('#clock')); pg.locator('#docks button').nth(8).click(); print('9 docks',t('#sumprice'))
        pg.goto(B+'passbook/'); pg.wait_for_timeout(500); pg.evaluate("document.querySelector('#month').scrollIntoView({behavior:'instant'})"); pg.wait_for_timeout(900); print('sum',t('#sum') if w>900 else pg.locator('#sum').text_content(),t('#n') if 0 else pg.locator('#n').text_content()); pg.locator('#map [data-k=move]').click(); print('block:',t('#told'))
        pg.goto(B+'reactor/'); pg.wait_for_timeout(1500); pg.evaluate("const h=document.querySelector('#h');h.value=4000;h.dispatchEvent(new Event('input'))"); pg.wait_for_timeout(500); print(t('#homes'),t('#answer')); pg.locator('#field').screenshot(path=O+f're-{w}.jpg',type='jpeg')
        pg.goto(B+'whitecube/'); pg.wait_for_selector('[data-stage=live]',timeout=20000); pg.locator('#list button').nth(3).click(); pg.wait_for_timeout(2500); print('walk to:',t('#lt'),t('#ls')); pg.evaluate("scrollTo({top:0,behavior:'instant'})"); pg.wait_for_timeout(900); pg.screenshot(path=O+f'wc-{w}.jpg',type='jpeg')
        print('errors',er); pg.close()
    b.close()

with sync_playwright() as p:
    b=p.chromium.launch(channel=CHANNEL, args=GPU)
    pg=b.new_page(viewport={'width':1440,'height':900}); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); t=lambda s:pg.locator(s).first.inner_text()
    pg.goto(B+'bluenote/'); pg.wait_for_timeout(700); pg.click('#play'); pg.wait_for_timeout(1600); print(t('#play'),'animations',pg.evaluate("document.getAnimations().length")); pg.locator('.horn').click(); print('horn off',pg.locator('.horn').get_attribute('aria-pressed')); pg.wait_for_timeout(900); pg.screenshot(path=O+'bn.jpg',type='jpeg'); pg.click('#play'); print(t('#play')); pg.locator('.n3').click(); pg.wait_for_timeout(900); print(t('#night'),t('#seat'),t('#cost')); pg.locator('.table[data-i="9"]').click(force=True); print('taken stays',t('#seat')); pg.locator('.table[data-i="10"]').click(); print(t('#seat'),t('#cost')); pg.keyboard.press('ArrowRight'); print('key',t('#seat')); pg.click('#book'); print(t('#held'))
    pg.goto(B+'cabinet/'); pg.wait_for_timeout(600); pg.click('#go'); 
    for i in range(60):
        if not pg.evaluate("document.querySelector('#screen').classList.contains('playing')"): break
        pg.mouse.move(700+500*__import__('math').sin(i*.9),560+200*__import__('math').cos(i*.7)); pg.wait_for_timeout(170)
        if i==12: pg.screenshot(path=O+'cb.jpg',type='jpeg')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); print(t('#title'),'|',t('#hint'),'|',pg.locator('#table .you').count() and t('#table .you').replace('\n',' ')); pg.focus('#c'); pg.keyboard.press('Enter'); pg.keyboard.down('ArrowRight'); pg.wait_for_timeout(500); pg.keyboard.up('ArrowRight'); print('keys start the game',pg.evaluate("document.querySelector('#screen').classList.contains('playing')")); pg.evaluate("scrollTo({top:2000,behavior:'instant'})"); pg.wait_for_timeout(400); print('stops when out of view',not pg.evaluate("document.querySelector('#screen').classList.contains('playing')"))
    pg.goto(B+'orchard/'); pg.wait_for_selector('[data-stage=live]',timeout=30000); pg.wait_for_timeout(500); pg.locator('#pick button').nth(4).click(); pg.wait_for_timeout(1800); pg.screenshot(path=O+'or.jpg',type='jpeg'); print(t('#taste'),t('#when')); pg.locator('#rows button:not(:disabled)').nth(3).click(); print(t('#tree'),t('#about')); pg.click('#take'); print(t('#done')); pg.fill('#who','Bo'); pg.click('#take'); print(t('#done')); print(er); b.close()

with sync_playwright() as p:
    b=p.chromium.launch(channel=CHANNEL, args=GPU); pg=b.new_page(viewport={'width':1440,'height':900}); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); t=lambda s:pg.locator(s).first.inner_text()
    pg.goto(B+'assay/'); pg.wait_for_timeout(600); pg.locator('.tube').nth(7).click(); pg.wait_for_timeout(700); print(t('#head'),'|',t('#sub'),'|',t('#chead')); pg.screenshot(path=O+'as1.jpg',type='jpeg'); pg.locator('#crowd').screenshot(path=O+'as2.jpg',type='jpeg'); pg.locator('.opts input').nth(2).check(); pg.wait_for_timeout(700); print(t('#lineword')); pg.locator('#line').screenshot(path=O+'as3.jpg',type='jpeg'); pg.locator('#qs button').nth(1).click(); print(t('#note').replace('\n',' '))
    for i in range(1,12): pg.locator('.tube').nth(i).click(); print(' ',t('#head'),'/',t('#chead'))
    pg.goto(B+'selvedge/'); pg.wait_for_selector('#rail[data-stage=live]',timeout=30000); pg.locator('#pick [data-i="1"]').click(); pg.wait_for_timeout(1500); pg.screenshot(path=O+'se1.jpg',type='jpeg'); pg.evaluate("const l=document.querySelector('#len');l.value=35;l.dispatchEvent(new Event('input'))"); print(t('#fits'),t('#sum')); pg.locator('#cut').screenshot(path=O+'se2.jpg',type='jpeg'); pg.click('#add'); print(t('#done')); print(er); b.close()
