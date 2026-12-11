"""Save what a 3D stage draws at the top of the page: still.py <url> <#stage> <out.webp> <width> <height>"""
import base64
from browser import *

url,sel,out,w,h=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
with sync_playwright() as p:
    b=p.chromium.launch(channel=CHANNEL, args=GPU); pg=b.new_page(viewport={'width':w,'height':h}); pg.goto(url); pg.wait_for_selector(sel+'[data-stage="live"]',timeout=30000); pg.wait_for_timeout(1200)
    d=pg.evaluate("(s)=>{const st=document.querySelector(s).stage; st.seek(0); return st.renderer.domElement.toDataURL('image/webp',.86)}",sel)
    open(out,'wb').write(base64.b64decode(d.split(',')[1])); b.close()
