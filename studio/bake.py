"""Put what a script draws at the start into the HTML as well, so the page is complete without script.

    bake.py <base url> <design> <id> [id ...]
"""
import re
from browser import *

base, slug, *ids = sys.argv[1:]; f = DESIGNS / slug / 'index.html'
with sync_playwright() as p:
    b=p.chromium.launch(channel=CHANNEL); g=b.new_page(); g.goto(f'{base}/plugins/handcraft-design/skills/design/designs/{slug}/'); g.wait_for_timeout(800)
    s=open(f,encoding='utf-8').read()
    for i in ids:
        h=g.evaluate(f"document.getElementById('{i}').innerHTML"); s,n=re.subn(r'(<(\w+)[^>]*\bid="'+i+r'"[^>]*>)</\2>',lambda m:m[1]+h+f'</{m[2]}>',s,count=1); print(i,n,len(h))
    open(f,'w',encoding='utf-8',newline='\n').write(s); b.close()
